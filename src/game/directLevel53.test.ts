/**
 * 5-3 "Not One Crumb" (direct/level53.ts): the level as laid; the lead's words verbatim, each in one place; the design's order, the turn twice
 * and the accident before it; from the second third a fall costs, on Normal only; every cookie and every break flown in the real engine; the snail beside the
 * sugar; the shape of the ground (no corridor); Easy never harder; the game's own checks on both settings.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { stageSpec } from './stagePlan.ts';
import { STAGE_LINES } from './pokeyJournal.ts';
import { STAGE_CLUES } from '../components/stageClue.ts';
import { DOT_HINTS, findForStage } from './finds.ts';
import { DOT_LINES } from './dotLinesData.ts';
import { W5_DOT_LINES } from './w5Lines.ts';
import { layDirect, type Beat, type DirectLayout, type Setting } from './direct/lay.ts';
import { CARD_53, LEVEL_53, LINE_IDS_53, LINES_53 } from './direct/level53.ts';
import { validateStage } from './levelCheck.ts';
import { withGoals } from './goals.ts';
import { easyStage } from './easyMode.ts';
import { pickupCheck } from './petalPass.ts';
import { setDifficulty } from './difficulty.ts';
import { RealPlay } from './realPlay.ts';
import { COOKIE, FEAST_TEACH, SNIFF } from './w5Feast.ts';

const SETTINGS: Setting[] = ['normal', 'easy'];
const cfg = () => ({ ...generateAllLevels().find((l) => l.id === '5-3')!, unlocked: true });
const L = (s: Setting): DirectLayout => LEVEL_53.layouts[0][s];
const all = <K extends keyof Beat>(s: Setting, k: K) => L(s).beats.flatMap((b) => (b[k] as unknown[] | undefined) ?? []) as NonNullable<Beat[K]> extends Array<infer T> ? T[] : never;
/** the ground: tablecloth and cake (a beat's `cloths` holds 5-6's long cloths too, by another shape: lay.ts Beat.cloths) */
type Cloth = { x0: number; x1: number; y: number; cake?: true };
const groundOf = (b: Beat): Cloth[] => (b.cloths ?? []).flatMap((c) => ('y' in c ? [c] : []));
const cloths = (s: Setting): Cloth[] => L(s).beats.flatMap(groundOf);
const beat = (s: Setting, name: string): Beat => { const b = L(s).beats.find((q) => q.name.startsWith(name)); assert.ok(b, `no beat '${name}'`); return b; };
const played = <T>(s: Setting, f: () => T): T => { setDifficulty(s); try { return f(); } finally { setDifficulty('normal'); } };

/** the lead's words for 5-3, verbatim (briefs-1222/direct-53.txt and his answers of 12-22): the one place a test holds them */
const WORDS = {
  tree: "Don't eat. That one's going to hurt.",
  view: "It's a whole country of cake.",
  beetle: 'They just had one. Just one.',
  break: 'Wait. What if you let it break?',
  fly: "Do that again! No, don't! Do it!",
  end: 'Not one crumb.',
  endDot: "There's icing on your nose.",
} as const;
const WAY = 'Somebody baked all night for this. Nobody came.';

test('the registry: 5-3 is its hand-made file on both settings, the same stage on every build; its row, journal, clue and card as the lead gave them', () => {
  for (const s of SETTINGS) {
    const st = generateStage(cfg(), s);
    assert.equal(st.direct, true, `${s}: 5-3 is not the direct level`);
    assert.equal(JSON.stringify(st), JSON.stringify(layDirect(cfg(), L(s), s)), `${s}: the loader changed what the file placed`);
    assert.equal(withGoals(st).config.targetCount, 1, `${s}: the shrine alone opens the exit`);
    assert.deepEqual(all(s, 'tables').map((t) => t.card), ['For the traveller. Do help yourself.']);
    assert.deepEqual(all(s, 'carvings').map((c) => c.warn), ['eat']);
  }
  assert.equal(CARD_53, 'For the traveller. Do help yourself.');
  assert.deepEqual([stageSpec(5, 3)?.type, stageSpec(5, 3)?.name, stageSpec(5, 3)?.desc], ['sprint', 'Not One Crumb', 'The feast is as big as a forest. Not one crumb.']);
  assert.equal(STAGE_LINES['5-3'], 'I did not eat one crumb. I would like that written down.');
  assert.deepEqual([STAGE_CLUES['5-3'].title, STAGE_CLUES['5-3'].text], ['A Napkin, Blown Away', 'A list in neat writing: flour, sugar, one guest.']);
});

test("the words, verbatim, each held in one place; the pieces' three lessons and three sniffs are the lead's; the old 5-3's lines are gone", () => {
  const rows = [...DOT_LINES, ...W5_DOT_LINES];
  for (const k of Object.keys(WORDS) as Array<keyof typeof WORDS>) {
    assert.deepEqual(rows.filter((r) => r[4] === WORDS[k] || r[5] === WORDS[k]).map((r) => [r[0], r[1], r[5]]), [[LINE_IDS_53[k], '5-3', WORDS[k]]], WORDS[k]);
    assert.equal(LINES_53[k], WORDS[k]);
  }
  assert.deepEqual(rows.filter((r) => r[0] === 'way.5-3').map((r) => [r[4], r[5]]), [[WAY, WAY]]);
  assert.ok(!rows.some((r) => r[1] === '5-3' && /orchid|shut|closing/i.test(`${r[4]} ${r[5]}`)), 'a line of the old closing orchids is left');
  assert.deepEqual({ ...FEAST_TEACH }, {
    jelly: 'Jelly! Land on it and bounce.', cookie: "Cookies crack. Don't stand about.", shell: 'Shells, yes. Cream, no.',
    sniff1: 'Pokey. No.', sniff2: 'I was only smelling it.', sniff3: 'No smelling either.',
  });
  for (const s of SETTINGS) {
    assert.deepEqual(all(s, 'says').map((q) => [q.text, q.story]), [[WORDS.tree, 'Pokey'], [WORDS.view, 'Dot'], [WORDS.beetle, 'Dot'], [WORDS.end, 'Pokey'], [WORDS.endDot, 'Dot']], s);
    // (LET IT BREAK's two are the first drop's alone: the second is his own idea)
    assert.deepEqual(all(s, 'cookieDrops').map((d) => [d.hint, d.fly]), [[WORDS.break, WORDS.fly], [undefined, undefined], [undefined, undefined]], s);
  }
});

test("the design's order; a sniff before each new thing and none on the platter; the first jelly, cookie and shell where a miss is free", () => {
  for (const s of SETTINGS) {
    const j = all(s, 'jellies'), c = all(s, 'cookies'), b = all(s, 'beetles'), d = all(s, 'cookieDrops'), k = all(s, 'cream'), q = all(s, 'sniffs');
    const way = [all(s, 'carvings')[0].x, all(s, 'tables')[0].x, q[0].x, beat(s, '2b').cubes![0].x, j[0].x0, q[1].x, c[0].x0, q[2].x, b[0].x, k[0].x0, all(s, 'stumps')[0].x, d[0].x0, d[1].x0, d[2].x0, all(s, 'icing')[0].pts[0].x, all(s, 'ribbons')[0].x, L(s).exit.x];
    for (let i = 1; i < way.length; i++) assert.ok(way[i] > way[i - 1], `${s}: place ${i} at ${way[i]} is not past ${way[i - 1]}`);
    assert.equal(q.length, 3);
    assert.ok(q.length <= SNIFF.most && q.every((z) => z.x < d[0].x0), `${s}: a sniff at the turn or on the platter`);
    assert.equal(j[0].n, 2, 'the first bridge is the shortest');
    // (the turn, twice: the second ledge is the first cliff's top, and the second cliff the highest cake on the way there)
    assert.equal(d[1].y, d[0].cliff);
    assert.ok(d[1].x0 - d[0].x1 <= 500 && d[1].cliff < d[0].cliff && d[1].cliff === Math.min(...cloths(s).filter((z) => z.x0 <= d[1].x1).map((z) => z.y)), s);
  }
});

test('the accident before the turn: a child who stands about on a cookie at 4f is thrown up off the jelly, higher than the cookie was, with no heart lost', () => {
  for (const s of SETTINGS) played(s, () => {
    for (const c of beat(s, '4f').cookies!) {
      const sim = new RealPlay('5-3', 1);
      sim.stand(c.x0 + COOKIE.w / 2, c.y);
      let fell = false, top = Infinity;
      for (let i = 0; i < 30 * 6; i++) { sim.frame(); if (sim.p.y > c.y + 60) fell = true; if (fell) top = Math.min(top, sim.p.y); }
      assert.ok(fell, `${s}: the cookie at ${c.x0} held`);
      assert.ok(top < c.y - 40, `${s}: thrown only to ${Math.round(top)}, the cookie lay at ${c.y}`);
      assert.equal(sim.p.hp, sim.p.maxHp);
    }
  });
});

test('LET IT BREAK, each of the three: he stands still, it breaks, he is thrown over the cliff with no press at all; steered away he is back on the ledge, never a heart', () => {
  for (const s of SETTINGS) played(s, () => {
    for (const d of all(s, 'cookieDrops')) {
      const sim = new RealPlay('5-3', 1);
      sim.stand(d.x0 + 73, d.y);
      let over = false;
      for (let i = 0; i < 30 * 5 && !over; i++) { sim.frame(); over = sim.p.grounded && Math.abs(sim.p.y - d.cliff) < 3 && sim.p.x > d.x1 - 20; }
      assert.ok(over, `${s}: the break at ${d.x0} left him at ${Math.round(sim.p.x)}, ${Math.round(sim.p.y)}`);
      assert.equal(sim.p.hp, sim.p.maxHp);
    }
  });
});

/** his best try over a cliff with the cookie and the jelly gone: off the ledge, a second jump `d2` frames later, the leaf held open after it */
function overWithout(s: Setting, d: { x0: number; x1: number; y: number; cliff: number }, back: number, d2: number): boolean {
  const sim = new RealPlay('5-3', 1);
  for (const q of sim.platforms) if (q.x >= d.x0 - 1 && q.x + q.width <= d.x1 + 1 && (q.type === 'fragile' || q.type === 'bouncy')) { q.y = 99999; q.broken = true; }
  sim.stand(d.x0 - back, d.y);
  for (let i = 0; i < 8; i++) sim.frame({ right: true });
  let air = 0;
  for (let i = 0; i < 30 * 5; i++) {
    const press = air === 0 || air === d2;
    sim.frame({ right: true, press, jump: true, up: press });
    air++;
    if (sim.p.x > d.x1 && sim.p.y <= d.cliff + 4) return true;
    if (sim.p.grounded && air > 20) return false;
  }
  return false;
}
test('the turn cannot be skipped: with the cookie and the jelly gone, no jump, second jump and held leaf from the ledge gets him over any of the three cliffs, on both settings', () => {
  for (const s of SETTINGS) played(s, () => {
    for (const d of all(s, 'cookieDrops')) for (const back of [60, 90, 120, 150]) for (const d2 of [6, 9, 11, 14, 18]) assert.ok(!overWithout(s, d, back, d2), `${s}: over the cliff at ${d.x1} from ${back} back, second jump at frame ${d2}`);
  });
});

/** the drops with nothing under them: every hole in the ground (cloths, cake, slides), left to right */
function holes(s: Setting, runs = false): Array<{ x0: number; x1: number }> {
  const ground = [...cloths(s), ...all(s, 'floors').filter((q) => !q.thin), ...all(s, 'icing').map((m) => ({ x0: m.pts[0].x, x1: m.pts[m.pts.length - 1].x }))].sort((a, b) => a.x0 - b.x0);
  const out: Array<{ x0: number; x1: number }> = [];
  let x = 0;
  for (const q of ground) { if (q.x0 > x) out.push({ x0: x, x1: q.x0 }); x = Math.max(x, q.x1); }
  assert.equal(x, L(s).width);
  // (the cookie run is its own piece, its fairness ENG-W5D's: feastFaults; its lengths are not a jump's)
  return runs ? out : out.filter((h) => !all(s, 'cookies').some((c) => c.drop && c.x0 > h.x0 && c.x0 < h.x1));
}
test('harder as it goes (the lead, 12-22): Normal has no real drop in the first third, twenty or more after it, no two in one beat alike; Easy has a floor under every one', () => {
  assert.deepEqual(holes('easy', true), []);
  const h = holes('normal');
  assert.equal(holes('normal', true).length, h.length + 2, "two cookie runs over nothing: after the turn, and the crux's");
  assert.ok(h.length >= 20, `${h.length} drops`);
  assert.ok(h[0].x0 > L('normal').width / 3 - 400, `the first drop at ${h[0].x0}`);
  // (each inside his reach with room: one jump flies 163 px, two 292; a wider one asks for the second jump and is never near its end)
  for (const q of h) { const w = q.x1 - q.x0; assert.ok(w <= 125 || (w >= 185 && w <= 215), `a drop of ${w} px at ${q.x0}`); }
  for (const b of L('normal').beats) { const w = h.filter((q) => q.x0 >= b.x0 && q.x1 <= b.x1).map((q) => q.x1 - q.x0); assert.equal(new Set(w).size, w.length, `${b.name}: ${w.join(', ')}`); }
  for (const s of SETTINGS) assert.equal((generateStage(cfg(), s) as unknown as { enemies: unknown[] }).enemies.length, 0, 'nobody on the table hurts him: only the drops do');
});

test("every drop's far side stands level with the near one or over it (one lying lower reads as a step down: he walks off it)", () => {
  const tops = [...cloths('normal'), ...all('normal', 'floors').filter((q) => !q.thin)];
  const near = (x: number, side: 'x0' | 'x1') => Math.min(...tops.filter((q) => Math.abs(q[side] - x) < 1).map((q) => q.y));
  const shell = (x: number) => all('normal', 'beetles').some((b) => Math.abs(b.x - x) <= 66); // (a shell on its own cake: he stands 64 px over it)
  for (const h of holes('normal')) {
    const from = near(h.x0, 'x1') - (shell(h.x0) ? 64 : 0), to = near(h.x1, 'x0') - (shell(h.x1) ? 64 : 0);
    assert.ok(to <= from + 30, `the drop at ${h.x0}: from ${from} to ${to}`);
  }
});


test('a place, not a corridor: no floor longer than 900 px without a second road; four places or more with two roads; the snail on the flat by the first sugar hill', () => {
  for (const s of SETTINGS) {
    const two = L(s).beats.filter((b) => (b.floors ?? []).some((q) => q.thin) || /four cookies|on the way|cookies over jelly/.test(b.name));
    assert.ok(two.length >= 4, `${s}: ${two.length} places with two roads`);
    for (const b of L(s).beats.filter((q) => !two.includes(q))) for (const c of groundOf(b)) assert.ok(c.x1 - c.x0 <= 900, `${s}: ${b.name}: ${c.x1 - c.x0} px on one height`);
    const f = all(s, 'finds');
    assert.deepEqual(f.map((q) => q.id), ['w5_snail']);
    assert.ok(groundOf(beat(s, '2d')).some((c) => c.y === f[0].floor) && beat(s, '2d').cubes!.length === 3, `${s}: not on the flat by the sugar`);
  }
  assert.equal(findForStage(5, 3)?.id, 'w5_snail');
  assert.equal(findForStage(5, 9), null);
  assert.equal(DOT_HINTS.w5_snail, "Not One Crumb. He's by the sugar. Just looking, he says.");
});

test('flags: at most 2,300 px apart, never on soft or on a piece, the last within 2,000 of the shrine; a trail of 90 to 130 petals', () => {
  for (const s of SETTINGS) {
    let prev = 0;
    for (const q of all(s, 'flags')) { assert.ok(q.x - prev <= 2300, `${s}: ${prev} -> ${q.x}`); prev = q.x; assert.ok(!all(s, 'cream').some((c) => q.x > c.x0 - 60 && q.x < c.x1 + 60), `${s}: the flag at ${q.x} by cream`); }
    assert.ok(L(s).exit.x - prev < 2000);
    const n = all(s, 'petals').reduce((t, p) => t + p.n, 0);
    assert.ok(n >= 90 && n <= 130, `${s}: ${n} petals`);
  }
});

test('Easy is never harder: the same road, flags, sugar, jellies, breaks, stump and words; shorter cream, narrower gaps, a heart by every flag', () => {
  assert.deepEqual([L('easy').width, L('easy').exit], [L('normal').width, L('normal').exit]);
  for (const k of ['flags', 'climbs', 'stumps', 'jellies', 'cookieDrops', 'sniffs', 'says', 'icing', 'ribbons', 'finds', 'floors'] as const) assert.deepEqual(all('easy', k), all('normal', k), k);
  const n = all('normal', 'cream'), e = all('easy', 'cream');
  assert.equal(e.length, n.length);
  n.forEach((c, i) => assert.ok(e[i].x0 >= c.x0 && e[i].x1 <= c.x1));
  // (HARDER on Easy too, the lead 12-22: every drop is a dip he can miss, deep enough to cost a climb, and a lump of sugar at its far foot
  //  to climb out by; the same number of shells, none moved by more than a shell's half)
  const cl = all('easy', 'cloths') as Array<{ x0: number; x1: number; y: number }>;
  const dips = cl.filter((q) => cl.some((z) => z.x1 === q.x0 && q.y - z.y >= 150 && q.y - z.y < 200));
  assert.ok(dips.length >= 25, `${dips.length} dips on Easy`);
  for (const q of dips) if (q.x1 - q.x0 <= 140) assert.ok(all('easy', 'cubes').some((z) => z.floor === q.y && z.x > q.x0 && z.x < q.x1), `no way out of the dip at ${q.x0}`);
  const nb = all('normal', 'beetles'), eb = all('easy', 'beetles');
  assert.equal(eb.length, nb.length);
  nb.forEach((b, i) => assert.ok(Math.abs(b.x - eb[i].x) <= 60, `the shell at ${b.x}: Easy's at ${eb[i].x}`));
  const gaps = (s: Setting) => { const c = all(s, 'cookies'); return c.slice(1).map((q, i) => q.x0 - c[i].x0 - COOKIE.w); };
  const ng = gaps('normal'), eg = gaps('easy');
  assert.equal(eg.length, ng.length);
  ng.forEach((g, i) => { if (g <= COOKIE.most) assert.ok(eg[i] <= g, `cookie gap ${i}: Easy ${eg[i]}, Normal ${g}`); });
  for (const f of all('easy', 'flags')) assert.ok(all('easy', 'hearts').some((h) => h.floor === f.floor && Math.abs(h.x - f.x) <= 100), `a heart by the flag at ${f.x}`);
});

test("the game's own checks pass on both settings: the level check, and every petal kept by the petal rules", () => {
  for (const s of SETTINGS) {
    let st = withGoals(generateStage(cfg(), s));
    if (s === 'easy') st = easyStage(st);
    const v = validateStage(st as never) as { ok: boolean; errors: string[] };
    assert.ok(v.ok, `${s}: ${v.errors.slice(0, 3).join('; ')}`);
    assert.deepEqual(pickupCheck(st), [], s);
  }
});
