/**
 * 5-6 "No Tea, Thank You" (direct/level56.ts): the level as laid; the lead's words verbatim, each in one place; the design's order; under and over the
 * tables as the two roads; nothing on it costs a heart; a ledge that needs Dot or the flower is past his best jump, played in the real engine with the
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
import { LEVEL_56, LINE_IDS_56, LINES_56, MARKS_56, NEED, Y56 } from './direct/level56.ts';
import { validateStage } from './levelCheck.ts';
import { withGoals } from './goals.ts';
import { easyStage } from './easyMode.ts';
import { pickupCheck } from './petalPass.ts';
import { setDifficulty } from './difficulty.ts';
import { RealPlay } from './realPlay.ts';
import { RUDE_LINES, THIRST } from './w5Rude.ts';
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
  treeDot: 'I am.',
  tea: 'Tea, sir? It is always warm.',
  teaPokey: 'It smells lovely.',
  teaDot: "EXCUSE ME! He's BUSY!",
  pull: 'Sorry! Not sorry. Sorry!',
  flower: 'That one looks thirsty.',
  flowerDot: 'He pours wherever you are, Pokey.',
  tag: 'It has my name on it.',
  no: 'No tea. Thank you.',
  noDot: "That was the rudest thing you've ever said.",
} as const;
type Word = keyof typeof WORDS;
const WHO: Record<Word, string> = { tree: 'Pokey', treeDot: 'Dot', tea: 'Butler', teaPokey: 'Pokey', teaDot: 'Dot', pull: 'Dot', flower: 'Pokey', flowerDot: 'Dot', tag: 'Pokey', no: 'Pokey', noDot: 'Dot' };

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
  for (const s of SETTINGS) assert.deepEqual(all(s, 'says').map((q) => [q.text, q.story]), (Object.keys(WORDS) as Word[]).map((k) => [WORDS[k], WHO[k]]), s);
});

/** the roads at x: the floors there, and a cloth he may go under or over */
const floorsAt = (s: Setting, x: number) => all(s, 'floors').filter((q) => x >= q.x0 && x < q.x1);
const roadY = (s: Setting, x: number) => Math.max(...floorsAt(s, x).map((q) => q.y));

test("the ground (the lead, 12-22): never flat with one road for more than 900 px, 60% of the way or less with one road; the tables are the low road", () => {
  for (const s of SETTINGS) {
    const M = MARKS_56[s];
    const two = (x: number) => floorsAt(s, x).length > 1 || M.cloths.some((c) => x > c.x0 && x < c.x1) || M.two.some((q) => x > q[0] && x < q[1]) || (x > M.rides[1].x0 && x < M.rides[1].x1);
    let one = 0, run = 0, last = NaN;
    for (let x = 0; x < M.exit.x; x += 10) {
      if (two(x)) { run = 0; last = NaN; continue; }
      one += 10;
      const y = roadY(s, x);
      run = y === last ? run + 10 : 0;
      last = y;
      assert.ok(run <= 900, `${s}: flat with one road for ${run} px, up to x ${x}`);
    }
    // (Easy's cloths under a butler are shorter: a shorter creep, and so a little more plain road)
    assert.ok(one <= (s === 'normal' ? 0.605 : 0.62) * M.exit.x, `${s}: ${((one / M.exit.x) * 100).toFixed(1)}% with one road`);
    const flags = [{ x: L(s).spawn.x }, ...M.flags, M.exit];
    for (let i = 1; i < flags.length; i++) assert.ok(flags[i].x - flags[i - 1].x <= 2300, `${s}: ${flags[i].x - flags[i - 1].x} px without a flag, up to ${flags[i].x}`);
    const petals = all(s, 'petals').reduce((n, p) => n + p.n, 0);
    assert.ok(petals >= 90 && petals <= 130, `${s}: ${petals} petals`);
  }
});

test('nothing on it costs a heart: no creature, no wind, no rock; every gap in the ground is a teaching pool, its trolley over it; no floor under the water line', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s) as unknown as { enemies: unknown[]; zones?: unknown[]; proto: { w4?: unknown; cast?: unknown } };
    assert.equal(st.enemies.length, 0);
    assert.equal((st.zones ?? []).length, 0);
    assert.ok(!st.proto.w4 && !st.proto.cast);
    const M = MARKS_56[s];
    const ground = all(s, 'floors').filter((q) => !q.thin).sort((a, b) => a.x0 - b.x0);
    const gaps: Array<[number, number]> = [];
    for (let i = 1, x = ground[0].x1; i < ground.length; i++) { if (ground[i].x0 > x) gaps.push([x, ground[i].x0]); x = Math.max(x, ground[i].x1); }
    assert.deepEqual(gaps, M.rides.map((r) => [r.x0, r.x1]));
    assert.deepEqual(all(s, 'softWater').map((w) => [w.x0, w.x1]), gaps);
    assert.deepEqual(all(s, 'trolleys').map((t) => [t.rail, t.x0 + 92, t.x1 - 92]), gaps.map((g) => [true, ...g]));
    for (const q of all(s, 'floors')) assert.ok(q.y < Y56.water, `${s}: a floor at ${q.y}`);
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

test("the first ride IS the way (the lead, 12-22: red while his glide can cross it): with the trolley away, his best double jump with the leaf from the lip never lands on the far bank, both settings", () => {
  for (const s of SETTINGS) played(s, () => {
    const g = MARKS_56[s].rides[0];
    const over: string[] = [];
    let far = 0;
    // (a full run first; from before the lip to past it, the second jump from early to the last of his fall)
    for (const lip of [-20, 0, 12]) for (const k of Array.from({ length: 16 }, (_, i) => 8 + i * 4)) {
      const sim = new RealPlay('5-6', 1);
      const w5 = (sim.e as unknown as { w5: { trolleyView: ReadonlyArray<{ tr: { body?: number } }> } }).w5;
      const body = sim.platforms.find((q) => q.id === w5.trolleyView[0].tr.body)!;
      const end = leapWith(sim, { x: g.x0 - 330, y: g.y }, g.x0 + lip, k, () => { body.y = -9000; }, (x, y) => { if (y <= g.y) far = Math.max(far, x - g.x0); });
      if (end.x >= g.x1 - 20 && Math.abs(end.y - g.y) < 4) over.push(`from +${lip}, second jump ${k} frames on`);
    }
    assert.deepEqual(over, [], `${s}: the gap is ${g.x1 - g.x0} px`);
    assert.ok(far > 520 && far < g.x1 - g.x0 - 19, `${s}: his best flight is ${far.toFixed(0)} px over a gap of ${g.x1 - g.x0}`);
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
      if (rude(sim).dozing) dozed++;
    }
    assert.ok(r().thirsty[0].up >= 0, `${s}: it never stood (${r().thirsty[0].drunk} pours)`);
    assert.deepEqual([peeks, dozed], [THIRST.need[s === 'easy' ? 1 : 0], 0], `${s}: peeks, frames poured on`);
    assert.ok(hid > 10, `${s}: he was never under the cloth (${hid} frames)`);
  });
});

test('Easy is never harder: no cloth or pour longer, no more to hop, a heart by every flag, every other number the same', () => {
  const N = MARKS_56.normal, E = MARKS_56.easy;
  N.cloths.forEach((c, i) => assert.ok(E.cloths[i].x1 - E.cloths[i].x0 <= c.x1 - c.x0, c.id));
  N.pourers.forEach((c, i) => assert.ok(E.pourers[i].x1 - E.pourers[i].x0 <= c.x1 - c.x0));
  assert.ok(all('easy', 'props').length < all('normal', 'props').length);
  assert.deepEqual(E.flags, N.flags);
  assert.equal(all('easy', 'hearts').length, E.flags.length);
  assert.deepEqual([E.rides, E.drawers, E.cups, E.flowers, E.exit], [N.rides, N.drawers, N.cups, N.flowers, N.exit]);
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
