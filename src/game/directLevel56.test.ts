/**
 * 5-6 "No Tea, Thank You" (direct/level56.ts): the level as laid; the lead's words verbatim, each in one place; the design's order; no straight
 * running; where a miss costs, and that it is fair; a ledge that needs Dot or the flower is past his best jump, played in the real engine with the
 * piece taken away; the turn played as the player finds it (a peek, a duck back, and the late pour falls on the flower); Easy never harder; the game's
 * own checks on both settings.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { STAGE_CLUES } from '../components/stageClue.ts';
import { DOT_HINTS, findStage } from './finds.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { W5_DOT_LINES } from './w5Lines.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { DRY, LEVEL_56, LINE_IDS_56, LINES_56, MARKS_56, NEED, Y56 } from './direct/level56.ts';
import { validateStage } from './levelCheck.ts';
import { withGoals } from './goals.ts';
import { easyStage } from './easyMode.ts';
import { pickupCheck } from './petalPass.ts';
import { setDifficulty } from './difficulty.ts';
import { RealPlay } from './realPlay.ts';
import { HALF, newPourer, POUR, RUDE_LINES, stepPourer, THIRST, type Pourer } from './w5Rude.ts';
import { dueLine, laidThings, START_AFTER_MS } from './wayside.ts';
import type { RudePlay } from './w5RudePlay.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '5-6')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_56.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
const played = <T>(s: Setting, f: () => T): T => { setDifficulty(s); try { return f(); } finally { setDifficulty('normal'); } };
const rude = (sim: RealPlay) => (sim.e as unknown as { w5: { rude: RudePlay } }).w5.rude;

/** the lead's words for 5-6, verbatim (reference/handoffs/briefs-1222/direct-56.txt): the one place a test holds them */
const WORDS = {
  tree: "Be rude. I'm not very good at that.",
  tea: 'Tea, sir? It is always warm.',
  teaPokey: 'It smells lovely.',
  pull: 'Sorry! Not sorry. Sorry!',
  teaDot: "EXCUSE ME! He's BUSY!",
  flower: 'That one looks thirsty.',
  flowerDot: 'He pours wherever you are, Pokey.',
  tag: 'It has my name on it.',
  no: 'No tea. Thank you.',
  noDot: "That was the rudest thing you've ever said.",
} as const;
type Word = keyof typeof WORDS;
const WHO: Record<Word, string> = { tree: 'Pokey', tea: 'Butler', teaPokey: 'Pokey', teaDot: 'Dot', pull: 'Dot', flower: 'Pokey', flowerDot: 'Dot', tag: 'Pokey', no: 'Pokey', noDot: 'Dot' };

test('the registry: 5-6 is its hand-made file on both settings, the same stage on every build; its row, journal, clue and hint as the lead gave them', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 5-6 is not the direct level`);
    assert.equal(JSON.stringify(st), JSON.stringify(layDirect(cfg(), L(s), s)), `${s}: the loader changed what the file placed`);
    assert.equal(JSON.stringify(generateStage(cfg(), s)), JSON.stringify(st), `${s}: two builds differ`);
    assert.equal(withGoals(st).config.targetCount, 1, s);
  }
  assert.deepEqual([stageSpec(5, 6)?.type, stageSpec(5, 6)?.name, stageSpec(5, 6)?.desc], ['sprint', 'No Tea, Thank You', "Nobody can offer you tea if you're under the table."]);
  assert.equal(STAGE_LINES['5-6'], 'I said no thank you to a butler. My ears were hot for an hour.');
  assert.deepEqual(STAGE_CLUES['5-6'], { title: 'A Tag With His Name', text: 'MR. POKEY, TABLE 1. The ink is old and dry.' });
  assert.equal(findStage(5, 'pocket'), 6);
  assert.equal(DOT_HINTS.w5_pocket, 'No Tea, Thank You. My pin! It rolled under a tablecloth.');
});

test("the words, verbatim, each held in one place, laid in road order by their speaker; the old 5-6's line is gone", () => {
  const rows = [...DOT_LINES, ...W5_DOT_LINES];
  for (const k of Object.keys(WORDS) as Word[]) {
    assert.deepEqual(rows.filter((r) => r[4] === WORDS[k] || r[5] === WORDS[k]).map((r) => [r[0], r[1], r[5]]), [[LINE_IDS_56[k], '5-6', WORDS[k]]], `'${WORDS[k]}'`);
    assert.equal(LINES_56[k], WORDS[k]);
  }
  assert.ok(!rows.some((r) => r[1] === '5-6' && !(Object.values(LINE_IDS_56) as string[]).includes(r[0])), 'an old 5-6 line is still there');
  assert.deepEqual([RUDE_LINES.cloth, RUDE_LINES.tug, RUDE_LINES.pour], ['Slide down and creep under the cloth.', "Stand by the ribbon. I'll do it.", 'He pours, then he rests. Go then.']);
  // (the lead, 12-23: the first tea that burns is taught before it can burn him, in these words, a warning on every help setting)
  const STEAM = 'Steaming tea burns! Wait under the table.';
  assert.deepEqual(rows.filter((r) => r[5] === STEAM).map((r) => [r[0], r[1]]), [[LINE_IDS_56.hot, '5-6']]);
  const lessons: string[] = [RUDE_LINES.cloth, RUDE_LINES.pour, STEAM];
  for (const s of SETTINGS) {
    assert.deepEqual(all(s, 'says').filter((q) => !lessons.includes(q.text)).map((q) => [q.text, q.story]), (Object.keys(WORDS) as Word[]).map((k) => [WORDS[k], WHO[k]]), s);
    // (the two lessons the level is about are its own lines, so they are never crowded out; each well before its thing)
    const M = MARKS_56[s], x = (t: string) => all(s, 'says').filter((q) => q.text === t).map((q) => q.x);
    assert.equal(x(RUDE_LINES.cloth).length, 1); assert.equal(x(RUDE_LINES.pour).length, 1);
    assert.ok(M.pourers[0].x0 - x(RUDE_LINES.pour)[0] >= 450, `${s}: a lesson too close to its thing`);
    // (the lead, 12-23: "Slide down and creep under the cloth" only on the cloth's own floor, the cloth in view: said over the dip before it, "slide down" read as "drop into the hole")
    const tell = x(RUDE_LINES.cloth)[0], own = LEVEL_56.layouts[0][s].beats.flatMap((b) => b.floors ?? []).filter((q) => q.y === M.cloths[0].y && q.x0 <= M.cloths[0].x0 && q.x1 >= M.cloths[0].x1);
    assert.ok(own.length === 1 && tell >= own[0].x0 && M.cloths[0].x0 - tell >= 280 && M.cloths[0].x0 - tell <= 500, `${s}: the cloth's lesson at ${tell}, its floor from ${own[0]?.x0}, the cloth from ${M.cloths[0].x0}`);
    // (the lead, 12-23: the pour's word as he comes out to the first flower, not 9 s later. And "I am." is out: it answered a line said 12 to 27 s before)
    assert.ok(Math.abs(M.flowers[0].x - x(WORDS.flowerDot)[0]) <= 260, `${s}: the flower's word comes too late`);
    const steam = all(s, 'says').filter((q) => q.text === STEAM), burns = Math.min(...all(s, 'butlers2').flatMap((b) => ('hot' in b && b.hot ? ['x0' in b ? b.x0 : b.x] : [])));
    const table = M.cloths.find((q) => q.x1 > burns)!;
    assert.deepEqual(steam.map((q) => q.warn), [true], s);
    assert.ok(Number.isFinite(burns) && Math.min(burns, table.x0) - steam[0].x >= 350, `${s}: the steam's line at ${steam[0].x}, the first hot tea from ${burns}, its table from ${table.x0}`);
  }
});

test('no straight running (Matt, 12-22; HARDER.txt): from one thing he must do to the next never more than 700 px; a flag at most 2300 px on; a petal trail', () => {
  for (const s of SETTINGS) {
    const M = MARKS_56[s];
    // (what he must do: a gap, a cloth, a pour, a drawer, a butler in the way, a ride, a flower)
    const asks: Array<[number, number]> = [...M.gaps, ...M.cloths.map((c): [number, number] => [c.x0, c.x1]), ...M.pourers.map((c): [number, number] => [c.x0, c.x1]), ...M.drawers.map((d): [number, number] => [d.x - 60, d.x + 200]),
      ...M.cups.map((c): [number, number] => [c.x - 60, c.x + 60]), ...M.rides.map((r): [number, number] => [r.x0, r.x1]), ...M.flowers.map((f): [number, number] => [f.x - 40, f.x + 90]), [M.exit.x, M.exit.x]];
    let at = L(s).spawn.x;
    for (const [a, z] of asks.sort((p, q) => p[0] - q[0])) {
      // (the walk out past the last butler, a named rest: her last line needs 1200 px before the door, the lead 12-22)
      assert.ok(a - at <= (a === M.exit.x ? 1300 : 700), `${s}: ${a - at} px of plain road, up to x ${a}`);
      at = Math.max(at, z);
    }
    assert.ok(M.exit.x - M.cups[2].x >= 1200, `${s}: ${M.exit.x - M.cups[2].x} px from the last butler to the door`);
    const flags = [{ x: L(s).spawn.x }, ...M.flags, M.exit];
    for (let i = 1; i < flags.length; i++) assert.ok(flags[i].x - flags[i - 1].x <= 2300, `${s}: ${flags[i].x - flags[i - 1].x} px without a flag, up to ${flags[i].x}`);
    const petals = all(s, 'petals').reduce((n, p) => n + p.n, 0);
    assert.ok(petals >= 90 && petals <= 130, `${s}: ${petals} petals`);
  }
});

test('where a miss costs: no creature, no wind; every gap in the ground is a ride or a broken-bough run, all past the first third, each with its flag close before it; open water on Normal, a pool back to the bank on Easy; the crux in the last third, its flag at the door', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s) as unknown as { enemies: unknown[]; zones?: unknown[]; proto: { w4?: unknown; cast?: unknown } };
    assert.equal(st.enemies.length, 0);
    assert.equal((st.zones ?? []).length, 0);
    assert.ok(!st.proto.w4 && !st.proto.cast);
    const M = MARKS_56[s];
    const wet = [...M.rides.map((r): [number, number] => [r.x0, r.x1]), ...[M.boughs, M.last].map((g): [number, number] => [g[0][0], g[g.length - 1][1]])].sort((a, b) => a[0] - b[0]);
    // (the raft hung on silk, 7c, is one whole floor from bank to ledge: no gap in it to fall through. The boughs over the mist hang on silk too, and are hops: none is over 300 px)
    const ground = all(s, 'floors').filter((q) => !q.thin || (q.hung && q.x1 - q.x0 > 400)).sort((a, b) => a.x0 - b.x0);
    const gaps: Array<[number, number]> = [];
    for (let i = 1, x = ground[0].x1; i < ground.length; i++) { if (ground[i].x0 > x) gaps.push([x, ground[i].x0]); x = Math.max(x, ground[i].x1); }
    assert.deepEqual(gaps, wet);
    assert.deepEqual(all(s, 'softWater').map((w) => [w.x0, w.x1]), s === 'easy' ? wet : [], `${s}: the water`);
    for (const [a] of wet) {
      assert.ok(a > M.exit.x / 3, `${s}: open water at ${a}, in the first third`);
      assert.ok(M.flags.some((f) => f.x < a && a - f.x < 300), `${s}: no flag close before the water at ${a}`);
    }
    assert.deepEqual(all(s, 'trolleys').map((t) => [t.rail, t.x0 + 92, t.x1 - 92]), M.rides.map((r) => ['only', r.x0, r.x1]));
    for (const q of all(s, 'floors')) assert.ok(q.y < Y56.water, `${s}: a floor at ${q.y}`);
    assert.ok(M.crux[0] > (M.exit.x * 2) / 3 && M.flags.some((f) => f.x < M.crux[0] && M.crux[0] - f.x < 400), `${s}: the crux at ${M.crux[0]}`);
    // (no two hops of the run the same length, and the widest is never onto or off the bough that crumbles)
    const w = M.boughs.map(([a, b]) => b - a), wide = w.indexOf(Math.max(...w)), crumble = all(s, 'floors').find((q) => q.crumble);
    if (s === 'normal') { assert.equal(new Set(w).size, w.length); assert.ok(crumble && crumble.x0 !== M.boughs[wide][1] && crumble.x1 !== M.boughs[wide][0]); } else assert.ok(!crumble);
  }
});

/** his best leap at a wall or a gap: a run, the jump at `x`, the second `gapF` frames later, the leaf held; where he first lands */
function leap(sim: RealPlay, from: { x: number; y: number }, x: number, gapF: number, max = 150): { x: number; y: number } {
  sim.stand(from.x, from.y);
  let air = -1;
  for (let i = 0; i < max; i++) {
    const p = sim.p;
    if (air < 0 && p.x >= x && p.grounded) air = 0;
    const press = air === 0 || air === gapF;
    sim.frame({ right: true, press, jump: air >= 0 });
    if (air >= 0) air++;
    if (air > 6 && sim.p.grounded) break;
  }
  return { x: sim.p.x, y: sim.p.y };
}
/** the same with the trolley kept away every frame */
function leapWith(sim: RealPlay, from: { x: number; y: number }, x: number, gapF: number, away: () => void, at: (x: number, y: number) => void): { x: number; y: number } {
  const f = sim.frame.bind(sim);
  sim.frame = ((pad?: Parameters<typeof f>[0]) => { away(); const r = f(pad); at(sim.p.x, sim.p.y); return r; }) as typeof sim.frame;
  return leap(sim, from, x, gapF);
}
const TRIES = Array.from({ length: 11 }, (_, i) => 6 + i * 2);

test("a ledge that needs Dot or the flower: with the drawer in, the cloth gone or the flower drooping, his best double jump with the leaf never reaches it, both settings", () => {
  for (const s of SETTINGS) played(s, () => {
    const M = MARKS_56[s];
    const walls = [...M.drawers.map((d) => ({ y: d.y, from: d.x - 120, x: d.x + 48 })), ...M.flowers.map((f) => ({ y: f.y, from: f.x - 110, x: f.x - 10 }))];
    for (const w of walls) for (const off of [0, 30, 60, 90]) for (const g of TRIES) {
      const sim = new RealPlay('5-6', 1);
      const end = leap(sim, { x: w.from, y: w.y }, w.x + off, g, 70);
      assert.ok(end.y > w.y - 200, `${s}: up the ledge at ${w.x} by himself (from +${off}, second jump ${g} frames on): ${JSON.stringify(end)}`);
    }
    assert.ok(NEED.tug > 211 && NEED.flower > 211);
  });
});

test('no ledge can be leapt from a tablecloth: from the TOP of the cloth before it (72 px up), every take-off, second jump and leaf, both settings; and the flower stands close enough to its ledge to throw him up it (LOOK-AGAIN, 12-22: every second grown-up skipped it)', () => {
  for (const s of SETTINGS) {
    const M = MARKS_56[s], ground = all(s, 'floors').filter((q) => !q.thin);
    played(s, () => {
      const tried: string[] = [];
      for (const c of M.cloths) {
        const led = ground.filter((q) => q.x0 > c.x1 && q.x0 - c.x1 < 700 && q.y < c.y - 200).sort((a, b) => a.x0 - b.x0)[0];
        if (!led || ground.some((q) => q.x0 >= c.x1 && q.x0 < led.x0 && q.y < c.y)) continue;
        tried.push(c.id);
        for (const off of [90, 50, 25, 10, 3]) for (let gap = 6; gap <= 24; gap += 3) {
          const at = leap(new RealPlay('5-6', 1), { x: Math.max(c.x0 + 20, c.x1 - off - 190), y: c.y - 72 }, c.x1 - off, gap, 170);
          assert.ok(!(at.x > led.x0 - 25 && at.y < c.y - 180), `${s}: from the cloth ${c.id}, ${off} px before its end, the second jump ${gap} frames on: up on the ledge at ${led.x0}`);
        }
      }
      assert.ok(['flowercloth', 'flower2cloth', 'long2'].every((q) => tried.includes(q)), `${s}: tried ${tried}`);
      for (const f of M.flowers) {
        const led = ground.filter((q) => q.x0 > f.x).sort((a, b) => a.x0 - b.x0)[0];
        assert.ok(led.x0 - f.x <= 115, `${s}: the flower at ${f.x} stands ${led.x0 - f.x} px from its ledge`);
      }
    });
  }
});

test("a table with Dot's ribbon is never leapt onto from the floor before it: every take-off, second jump and leaf (12-23: off the raised bridge everybody landed on its cloth, and she never pulled)", () => {
  for (const s of SETTINGS) {
    const M = MARKS_56[s], floors = all(s, 'floors').filter((q) => !q.thin || q.limb);
    played(s, () => {
      const tied = all(s, 'tugs').flatMap((g) => (g.kind === 'cloth' ? [M.cloths.find((c) => c.id === g.cloth)!] : []));
      assert.equal(tied.length, 2);
      for (const c of tied) {
        const from = floors.filter((q) => q.x1 <= c.x0 && q.y < c.y).sort((a, b) => b.x1 - a.x1)[0];
        for (const off of [60, 25, 3]) for (let gap = 6; gap <= 30; gap += 3) {
          const at = leap(new RealPlay('5-6', 1), { x: Math.max(from.x0 + 20, from.x1 - off - 190), y: from.y }, from.x1 - off, gap, 170);
          assert.ok(!(at.x > c.x0 - 20 && at.y < c.y - 50), `${s}: ${off} px before the end of the floor at ${from.x1}, the second jump ${gap} frames on: on the cloth ${c.id} at ${Math.round(at.x)}`);
        }
      }
    });
  }
});

test("a ride IS the way (the lead, 12-22): with the trolley away, his best double jump with the leaf from the lip never lands on the far bank, both settings", () => {
  for (const s of SETTINGS) played(s, () => {
    for (const [n, g] of MARKS_56[s].rides.entries()) {
    const over: string[] = [];
    let far = 0;
    // (a full run first; from before the lip to past it, the second jump from early to the last of his fall)
    for (const lip of [-20, 0, 12]) for (const k of Array.from({ length: 16 }, (_, i) => 8 + i * 4)) {
      const sim = new RealPlay('5-6', 1);
      const w5 = (sim.e as unknown as { w5: { trolleyView: ReadonlyArray<{ tr: { body?: number } }> } }).w5;
      const body = sim.platforms.find((q) => q.id === w5.trolleyView[n].tr.body)!;
      const end = leapWith(sim, { x: g.x0 - 265, y: g.y }, g.x0 + lip, k, () => { body.y = -9000; }, (x, y) => { if (y <= g.y) far = Math.max(far, x - g.x0); });
      if (end.x >= g.x1 - 20 && Math.abs(end.y - g.y) < 4) over.push(`from +${lip}, second jump ${k} frames on`);
    }
    assert.deepEqual(over, [], `${s}: the gap is ${g.x1 - g.x0} px`);
    assert.ok(far > 520 && far < g.x1 - g.x0 - 19, `${s}: his best flight is ${far.toFixed(0)} px over a gap of ${g.x1 - g.x0}`);
    }
  });
});

test('... and nobody throws him over it either: unshielded, leaping into the hot tea halfway, at every moment of the butler\'s round, pressing jump once more as it hits him: a heart is gone and he falls; both settings', () => {
  for (const s of SETTINGS) played(s, () => {
    let hits = 0;
    for (const [n, g] of MARKS_56[s].rides.entries()) for (const lip of [0, 12]) for (let k = 12; k <= 52; k += 8) for (const wait of n ? [0, 15, 30, 45, 60, 75, 90] : [0]) for (const more of [false, true]) {
      const sim = new RealPlay('5-6', 1), body = sim.platforms.find((q) => q.id === (sim.e as unknown as { w5: { trolleyView: ReadonlyArray<{ tr: { body?: number } }> } }).w5.trolleyView[n].tr.body)!;
      sim.safe = false; sim.stand(g.x0 - 265, g.y); for (let i = 0; i < wait; i++) sim.frame({});
      const hp = sim.p.hp; let up = -1, hit = -1;
      for (let f = 0; f < 400; f++) {
        body.y = -9000; if (up < 0 && sim.p.x >= g.x0 + lip) up = f;
        const second = up >= 0 && f === up + k, third = more && hit >= 0 && f === hit + 2;
        sim.frame({ right: true, press: up === f || second || third, jump: up >= 0 && (f < up + k - 2 || f >= up + k) && !(more && f === hit + 1) });
        if (hit < 0 && sim.p.hp < hp) { hit = f; hits++; }
        if (up >= 0 && f > up + 4 && sim.p.grounded || sim.p.y > g.y + 60) break;
      }
      assert.ok(!(sim.p.x >= g.x1 - 20 && Math.abs(sim.p.y - g.y) < 6), `${s}, ride ${n + 1}: over, from +${lip}, second jump ${k} frames on, after ${wait} frames${hit >= 0 ? `, hit${more ? ' and pressed again' : ''}` : ''}`);
    }
    assert.ok(s === 'easy' || hits > 30, `${hits} hits`);
  });
});

test('the turn, played as he finds it: he stands by the flower till the butler tips, ducks back under the cloth, and the late pour falls on the flower; as many peeks as it needs, and it stands; not once is he poured on', () => {
  for (const s of SETTINGS) played(s, () => {
    const M = MARKS_56[s], f = M.flowers[0], c = M.cloths.find((q) => q.id === 'flowercloth')!;
    const sim = new RealPlay('5-6', 1);
    sim.safe = false;
    sim.stand(f.x - 4, f.y);
    const r = () => rude(sim).view, k = M.pourers.findIndex((q) => q.x0 < f.x && q.x1 > f.x);
    let dozed = 0, peeks = 0, away = false, hid = 0;
    for (let i = 0; i < 30 * 40 && r().thirsty[0].up < 0; i++) {
      const p = sim.p, ph = r().pourers[k].phase;
      if (ph === 'tip' && !away && Math.abs(r().pourers[k].x - f.x) <= THIRST.reach) { away = true; peeks++; }
      if (ph === 'rest') away = false;
      sim.frame(away ? (p.x > c.x1 - 20 ? { left: true, down: p.x < c.x1 + 100 } : {}) : p.x < f.x - 6 ? { right: true } : {});
      if (away && r().under >= 0) hid++;
      if (rude(sim).dozing || sim.p.hp < sim.p.maxHp) dozed++;
    }
    assert.ok(r().thirsty[0].up >= 0, `${s}: it never stood (${r().thirsty[0].drunk} pours)`);
    assert.deepEqual([peeks, dozed], [THIRST.need[s === 'easy' ? 1 : 0], 0], `${s}: peeks, frames poured on`);
    assert.ok(hid > 10, `${s}: he was never under the cloth (${hid} frames)`);
  });
});

test('between two butlers there is a place to stand (the lead, 12-23): their spouts never come nearer to each other than DRY, so he and a step fit between, and a pour from either never reaches him there; both settings', () => {
  for (const s of SETTINGS) {
    let pairs = 0;
    for (const b of LEVEL_56.layouts[0][s].beats) {
      const p = (b.butlers2 ?? []).flatMap((q) => (q.kind === 'pour' ? [q] : [])).sort((a, c) => a.x0 - c.x0);
      for (let i = 1; i < p.length; i++) {
        pairs++;
        const dry = p[i].x0 - p[i - 1].x1 - 2 * (POUR.half + POUR.body);
        assert.ok(p[i].x0 - p[i - 1].x1 >= DRY && dry >= 2 * HALF + 30, `${s} ${b.name}: ${dry} px dry between ${p[i - 1].x1} and ${p[i].x0}`);
      }
    }
    assert.ok(pairs >= 4, `${s}: ${pairs} pairs read`);
  }
});

test('one who stands against a table\'s end is never poured on (the lead, 12-23: "Wait under the table", said Dot, and touching it was burnt): every table end in every butler\'s way, both settings, from any moment of his count; planted, without the ends: he is', () => {
  for (const s of SETTINGS) {
    setDifficulty(s);
    const st = generateStage(generateAllLevels().find((q) => q.id === '5-6')!) as unknown as { proto: { w5: { rude: { pourers: Pourer[] } } } };
    let ends = 0, planted = 0;
    const stood = (b: Pourer, x: number, start: number) => { let q = newPourer({ ...b, start }), hits = 0; for (let t = 0; t < 12; t += 1 / 30) { const r = stepPourer(b, q, { x, feet: b.y, grounded: true, easy: s === 'easy' }, 1 / 30); q = r.s; hits += +r.hit; } return hits; };
    for (const b of st.proto.w5.rude.pourers.filter((q) => !q.rail)) for (const [at, out] of b.ends ?? []) for (const off of [HALF, HALF + 8, HALF + 16]) for (const start of [0, 1, 2, 3]) {
      ends++;
      assert.equal(stood(b, at + out * off, start), 0, `${s}: the butler over ${b.x0}..${b.x1} pours on one ${off} px from the table's end at ${at}`);
      planted += +(stood({ ...b, ends: undefined }, at + out * off, start) > 0);
    }
    assert.ok(ends >= 60 && planted >= 20, `${s}: ${ends} read, ${planted} poured on without the rule`);
  }
  setDifficulty('normal');
});

test('no word of a fern: the pin lies under a tablecloth (READ-2, 12-23)', () => {
  const probe = { world: 5, mini: 6, ratio: 0, playedMs: START_AFTER_MS, shownL: false, shownH: false, fernOpen: true, shownF: false };
  assert.equal(dueLine(probe)?.flag, 'F', 'planted: with no cloth laid it is said');
  assert.deepEqual(laidThings({ rude: { cloths: [1] } }), ['cloth']);
  assert.notEqual(dueLine({ ...probe, things: ['cloth'] })?.flag, 'F');
});

test('Easy is never harder: no cloth, dash, gap or pour longer, a heart by every flag, the same beats in the same order', () => {
  const N = MARKS_56.normal, E = MARKS_56.easy, w = (q: { x0: number; x1: number }) => q.x1 - q.x0;
  N.cloths.forEach((c, i) => assert.ok(w(E.cloths[i]) <= w(c), c.id));
  N.pourers.forEach((c, i) => assert.ok(w(E.pourers[i]) <= w(c)));
  for (const [a, b] of [['pair', 'pair2'], ['peek', 'peek2'], ['long', 'long2']]) {
    const d = (m: typeof N) => m.cloths.find((q) => q.id === b)!.x0 - m.cloths.find((q) => q.id === a)!.x1;
    assert.ok(d(E) < d(N), `the dash from ${a}: ${d(E)} on Easy, ${d(N)} on Normal`);
  }
  N.gaps.forEach((g, i) => assert.ok(E.gaps[i][1] - E.gaps[i][0] <= g[1] - g[0], `gap ${i}`));
  assert.equal(all('easy', 'hearts').length, E.flags.length + all('normal', 'hearts').length);
  assert.deepEqual(E.at.map((q) => q.name), N.at.map((q) => q.name));
});

test("the game's own checks: every petal, flag and the way on, both settings; the pin lies under the second cloth, near its far end, and creeping its length finds it", () => {
  for (const s of SETTINGS) played(s, () => {
    const st = generateStage(cfg(), s), v = validateStage(s === 'easy' ? easyStage(st) : st);
    assert.ok(v.ok, `${s}: ${v.errors.join('; ')}`);
    assert.deepEqual(pickupCheck(st), [], s);
    const M = MARKS_56[s], c = M.cloths[1];
    assert.ok(M.pin.x > c.x1 - 60 && M.pin.x < c.x1);
    const sim = new RealPlay('5-6', 1);
    const pin = () => sim.collectibles.find((q) => (q as { findId?: string }).findId === 'w5_pocket')!;
    sim.stand(c.x0 - 40, c.y);
    let half = false;
    for (let i = 0; i < 30 * 12 && !pin().collected; i++) { sim.frame({ right: true, down: true }); if (sim.p.x < (c.x0 + c.x1) / 2) half = pin().collected; }
    assert.ok(pin().collected && !half, `${s}: the pin at ${M.pin.x}, he at ${sim.p.x.toFixed(0)}`);
  });
});
