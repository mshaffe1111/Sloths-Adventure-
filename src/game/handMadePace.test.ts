/**
 * WHAT A HAND-MADE LEVEL OWES, the part that must be PLAYED (handMade.test.ts has the rest; ENG-W6MUD, the lead's ruling of 12-23: "a level laid by hand
 * may never ask less than a rolled one"). From World 6 on, where the rolled lists asked it of every roll, on both settings, off a real run of the quickest bot
 * (tools/inspect/wayPace.ts):
 *   two minutes   he needs 120 s or more
 *                 (a level of riddles, tools/inspect/riddles.ts: a hand that knows every answer may be quicker; there the typical player's 120 s count, in every one of eight runs, and the quick one needs 90; the lead's ruling, 12-28, for 9-2)
 *   no empty way  never over 4 s with nothing to do, and never over a fifth of the level (stretches over 2 s; 3 on Easy)
 * and a first meeting: an animal no earlier level has shown is spoken of before he comes to it. The row says so itself: Say.meets
 * A red here names the place. It is the level's to cure, never this file's
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { DIRECT_LEVELS } from './direct/registry.ts';
import type { DirectLayout, Say } from './direct/lay.ts';
import { generateStage, type GeneratedStage } from './stageGenerator.ts';
import { generateAllLevels } from './worldsData.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { withFixtureConfig } from './realPlay.ts';
import { TIDE_TOYS } from './direct/tideHarness.ts';
import { RESTS, PACE, paceFaults, paceFaultsOf, paceOf, quietOf, RUNS, timeOf, Watch, watched, type Pace } from '../../tools/inspect/wayPace.ts';
import { RIDDLE_QUICK, RIDDLES } from '../../tools/inspect/riddles.ts';
import { guardedLevels, WAY_HANDS } from '../../tools/inspect/wayHands.ts';

const ALL = generateAllLevels().filter((l) => !l.secret), MINE = ALL.filter((l) => l.worldIndex >= 6 && DIRECT_LEVELS[l.id]), SETTINGS = ['normal', 'easy'] as const;
/** (a guardian's fight was never held to two minutes, in no world: nobody is made to fight on for the clock's sake) */
const guardian = (l: { objectiveType: string }): boolean => l.objectiveType === 'boss_lair';

const typicalFaults = (runs: ReadonlyArray<{ out: boolean; time: number }>): string[] => runs.flatMap((q, k) => (!q.out ? [`run ${k + 1}: the typical player never comes to the door`] : q.time < PACE.least ? [`run ${k + 1}: ${q.time.toFixed(0)} s for the typical player: ${PACE.least} or more`] : []));
for (const id of Object.keys(RIDDLES)) for (const s of SETTINGS) test(`${id} ${s}, a level of riddles: two minutes or more for the typical player, seeds 1 to ${RUNS}; 90 s or more for the quick one, who knows them all`, () => {
  assert.ok(RIDDLES[id].length > 40, 'the list says why'); assert.deepEqual(typicalFaults(Array.from({ length: RUNS }, (_, k) => timeOf(id, s, 'typical', k + 1))), []);
  for (const k of [1, 2, 3]) { const q = timeOf(id, s, 'quick', k); assert.ok(q.out && q.time >= RIDDLE_QUICK, `quick, seed ${k}: ${q.time.toFixed(0)} s`); }
});
test('planted: riddles: one typical run under two minutes is red, and one that never comes home; and only a level its own hand plays is on that list', () => {
  const run = (time: number, out = true) => ({ out, time }); assert.deepEqual(typicalFaults([run(121), run(180)]), []); assert.equal(typicalFaults([run(121), run(119)]).length, 1); assert.equal(typicalFaults([run(300, false)]).length, 1);
  for (const id of Object.keys(RIDDLES)) assert.ok(WAY_HANDS[id] && DIRECT_LEVELS[id], id);
});

for (const l of MINE) for (const s of SETTINGS) test(`${l.id} ${s}: ${guardian(l) ? 'a guardian, as long as it is' : l.id in RIDDLES ? 'a level of riddles, its two minutes asked above' : 'two minutes or more for the quick player'}, and never over 4 s with nothing to do`, () => {
  // (from World 7 on a level a bot plays is read over several seeds: no single lucky one decides, the lead 12-24)
  if (l.worldIndex >= 7 && !WAY_HANDS[l.id] && !guardian(l)) assert.deepEqual(paceFaultsOf(Array.from({ length: RUNS }, (_, k) => paceOf(l.id, s, k + 1)), s), []);
  else assert.deepEqual(paceFaults(paceOf(l.id, s), s, guardian(l) || l.id in RIDDLES, RESTS[l.id]), []);
});
test('A REST THAT IS MEANT, one row by the lead\'s word: it spares that one stretch, between its two x\'s and no longer than it says; a longer one, one that begins before it or goes on after it, any other in the same level, and a second row are red', () => {
  assert.deepEqual(Object.entries(RESTS).map(([id, r]) => [id, r.x0, r.x1, r.s]), [['9-9', 14590, 16120, 6]], 'no level gets a row without the lead\'s word'); const r = RESTS['9-9']; assert.ok(r.why.length > 60, 'the row says why');
  const f = (x0: number, x1: number, s: number, rest = true) => paceFaults({ bot: 'x', end: 'shrine', rescues: 0, time: 130, quiet: [{ x0, x1, y: 0, t0: 1, s }] }, 'normal', false, rest ? r : undefined).length;
  assert.deepEqual([f(14594, 16113, 5.8), f(14594, 16113, 6)], [0, 0]); assert.deepEqual([f(14594, 16113, 6.1), f(14500, 16113, 5.8), f(14594, 16200, 5.8), f(7694, 8950, 5.2), f(14594, 16113, 5.8, false)], [1, 1, 1, 1, 1]);
  assert.equal(PACE.quiet, 4);
});

// THE GUARDIANS OF THE WORLDS BEFORE (the lead, 12-30): the same 4 s for each of them, in the real level by the hand that knows him; the clock asks nothing of a fight
for (const l of ALL.filter((q) => q.worldIndex < 6 && guardedLevels().includes(q.id))) for (const s of SETTINGS) test(`${l.id} ${s}: a guardian, as long as it is, and never over 4 s with nothing to do`, () => { assert.deepEqual(paceFaults(paceOf(l.id, s), s, true), []); });
test('no guardian laid by hand goes unasked: each has a hand that plays him, the shared one or his own', () => { assert.deepEqual(ALL.filter((l) => guardian(l) && DIRECT_LEVELS[l.id] && !WAY_HANDS[l.id]).map((l) => l.id), []); });

test('planted: several runs: one lucky long one saves nothing, one short one alone costs nothing, and an empty stretch in any of them is named', () => {
  const run = (time: number, more: Partial<Pace> = {}): Pace => ({ bot: 'expert', end: 'shrine', rescues: 0, time, quiet: [], ...more }), of = (...t: number[]) => paceFaultsOf(t.map((q) => run(q)), 'normal');
  assert.deepEqual(of(121, 121, 122, 122, 123, 123, 124, 124), []);
  assert.deepEqual(of(119, 122, 122, 122, 123, 123, 124, 124), [], 'the fastest quarter is 120.5');
  assert.equal(of(138, 117, 117, 118, 118, 118, 118, 119).length, 2, 'the middle and the fastest quarter');
  assert.match(of(112, 113, 121, 122, 123, 123, 124, 138).join(), /^112\.5 s for the fastest quarter of 8 runs/);
  assert.match(paceFaultsOf([run(130), run(130, { quiet: [{ x0: 0, x1: 9, y: 0, t0: 3, s: 5 }] })], 'normal').join(), /^run 2: nothing to do for 5 s/);
  assert.match(paceFaultsOf([run(130), run(130, { end: 'cap' })], 'normal').join(), /^run 2: the quick player's run ends cap/);
});

/** the animals of a level nobody has met: each must have its line, on the way to the first of its kind */
function meetFaults(st: Pick<GeneratedStage, 'enemies' | 'spawnX'>, says: readonly Say[], known: ReadonlySet<string>): string[] {
  return [...new Set(st.enemies.map((e) => e.type as string))].filter((k) => !known.has(k)).flatMap((k) => {
    // (the first of its kind on his way: the nearest to where he comes in)
    const near = st.enemies.filter((e) => e.type === k).sort((a, b) => Math.abs(a.x - st.spawnX) - Math.abs(b.x - st.spawnX))[0], line = says.find((q) => q.meets === k), far = (x: number) => Math.abs(x - st.spawnX);
    if (!line) return [`the ${k} at x ${Math.round(near.x)} is new, and no line says so (Say.meets: '${k}')`];
    return far(line.x) < far(near.x) - 150 ? [] : [`the ${k}'s line at x ${line.x} comes too late: the first stands at x ${Math.round(near.x)}`];
  });
}
test('a first meeting: an animal no earlier level has shown has its line before he comes to it', () => {
  const bad: string[] = [], known = new Set<string>(), last = MINE.length ? ALL.indexOf(MINE[MINE.length - 1]) : -1;
  for (const l of ALL.slice(0, last + 1)) {
    const st = generateStage({ ...l, unlocked: true }, 'normal');
    if (MINE.includes(l)) bad.push(...meetFaults(st, DIRECT_LEVELS[l.id].layouts[0].normal.beats.flatMap((b) => b.says ?? []), known).map((f) => `${l.id}: ${f}`));
    for (const e of st.enemies) known.add(e.type);
  }
  assert.deepEqual(bad, []);
});

test('planted: a guardian of 68 s is no fault, and any other level of 68 s is; 5 s with nothing to do are one for both', () => {
  const q: Pace = { bot: 'expert', end: 'shrine', rescues: 0, time: 68, quiet: [] }, idle: Pace = { ...q, quiet: [{ x0: 0, x1: 9, y: 0, t0: 3, s: 5 }] };
  assert.deepEqual([paceFaults(q, 'normal', true), paceFaults(q, 'normal').length, paceFaults(idle, 'normal', true).length], [[], 1, 1]);
});

test('planted: a new animal with no line, and one whose line comes late', () => {
  const st = { spawnX: 100, enemies: [{ type: 'frog', x: 2000 }, { type: 'snake', x: 900 }] } as unknown as GeneratedStage, say = (x: number): Say[] => [{ x, text: 'Look.', meets: 'frog' }], known = new Set(['snake']);
  assert.deepEqual([meetFaults(st, [], known).length, meetFaults(st, say(1900), known).length, meetFaults(st, say(1500), known).length, meetFaults(st, [], new Set()).length], [1, 1, 0, 2]);
});

test('planted: a short level of one long bare floor, played: too short, and nothing to do, with the place named', () => {
  const id = TIDE_TOYS[0][0], bare: DirectLayout = { width: 4200, height: 900, spawn: { x: 200, floor: 600 }, exit: { x: 4000, floor: 600 }, beats: [{ name: 'bare', x0: 0, x1: 4200, floors: [{ x0: 0, x1: 4200, y: 600 }] }] };
  DIRECT_LEVELS[id] = { id, layouts: [{ normal: bare, easy: bare }] };
  try {
    const f = withFixtureConfig(threadFixtureLevel(id), () => paceFaults(paceOf(id, 'normal'), 'normal'));
    assert.match(f[0] ?? '', /s for a quick player: 120 or more/);
    assert.match(f[1] ?? '', /nothing to do for \d+(\.\d)? s, from x \d+ to \d+/);
  } finally { delete DIRECT_LEVELS[id]; }
});

test('planted: what is counted: 4.1 s of nothing is red and 3.9 is not; many short ones are too much of a level; a run that never came home says nothing', () => {
  const steps = (gaps: number[], all: number) => { const out: Array<{ t: number; x: number; y: number; on: boolean }> = []; let t = 0; for (const g of gaps) { for (let k = 0; k <= g * 30; k++) out.push({ t: t + k / 30, x: (t + k / 30) * 300, y: 0, on: false }); t += g + 1 / 30; out.push({ t, x: t * 300, y: 0, on: true }); t += 1; } while (t < all) { out.push({ t, x: t * 300, y: 0, on: true }); t += 1 / 30; } return out; };
  const pace = (gaps: number[], more: Partial<Pace> = {}): Pace => ({ bot: 'expert', end: 'shrine', rescues: 0, time: 130, quiet: quietOf(steps(gaps, 130)), ...more });
  assert.deepEqual([paceFaults(pace([4.1]), 'normal').length, paceFaults(pace([3.9]), 'normal').length], [1, 0]);
  assert.deepEqual([paceFaults(pace(Array(9).fill(3)), 'normal').length, paceFaults(pace(Array(8).fill(3)), 'normal').length], [1, 0]);
  assert.equal(paceFaults(pace([], { end: 'cap' }), 'normal').length, 1);
  assert.equal(paceFaults(pace([], { time: PACE.least - 1 }), 'normal').length, 1);
});

test('planted: holding still while the ears are up is doing; the walk before them, the free time after and another place are not', () => {
  const at = (phase: string, x: number, more: object = {}, clock = NaN) => watched([{ kind: 'basket', rows: [{ row: { x0: 100, x1: 900, ...more }, phase, clock }] } as never], x);
  assert.deepEqual([at('ears', 500), at('look', 500), at('free', 500), at('look', 950), at('free', 500, { sweep: {} }, 1), at('free', 500, { sweep: {} })], [true, true, false, false, true, false]);
});

/** he comes by a deed, stands from 1 s on (or `from`) for `rest` s, and does his next; `shows(t)`: the boxes a piece tells Dot of then. The stretches of nothing that leaves */
function rests(rest: number, shows: (t: number) => Array<[number, number]>, how: { from?: number; walks?: boolean; also?: (t: number) => Array<[number, number]> } = {}): number[] {
  const w = new Watch(), view = { x0: 0, y0: 0, x1: 844, y1: 390 }, steps: Array<{ t: number; x: number; y: number; on: boolean }> = [], DT = 1 / 30, from = how.from ?? 1;
  let t = 0;
  const piece = (f: (t: number) => Array<[number, number]>) => ({ kind: 'any', guideDangers: (out: Array<{ x0: number; y0: number; x1: number; y1: number }>) => { for (const [x, y] of f(t)) out.push({ x0: x - 44, y0: y - 60, x1: x + 44, y1: y + 20 }); } });
  const pieces = [piece(shows), ...(how.also ? [piece(how.also)] : [])];
  for (let k = 0; k * DT < from + rest + 1; k++) {
    t = k * DT;
    const deed = t < from || t >= from + rest;
    if (deed) w.deed();
    steps.push({ t, x: 400, y: 200, on: w.step(pieces, 400, t, DT, !how.walks, view) || deed });
  }
  return quietOf(steps, 0.2).map((q) => Math.round(q.s * 2) / 2);
}
test('planted: he waits while a thing shows itself in his picture: 2 s of it is busy, 9 s is 5 s of nothing (the lead, 12-23)', () => {
  const near = (from: number, to: number) => (t: number): Array<[number, number]> => (t >= from && t < to ? [[500, 300]] : []);
  assert.deepEqual(rests(2, near(1, 3)), []);
  assert.deepEqual(rests(9, near(1, 10)), [5]);
});
test('planted: it is no softer than that: out of his picture, on the walk, always there, turn about, or nothing on the clock at all', () => {
  const near = (from: number, to: number, x = 500) => (t: number): Array<[number, number]> => (t >= from && t < to ? [[x, 300]] : []);
  assert.deepEqual(rests(3, near(1, 4, 1000)), [3], 'out of his picture');
  assert.deepEqual(rests(3, near(1, 4), { walks: true }), [3], 'he walks on by it');
  assert.deepEqual(rests(3, () => []), [3], 'nothing shows itself');
  // (there long before he stood: it does not show itself now)
  assert.deepEqual(rests(3, near(0, 99), { from: 6 }), [3], 'always there');
  assert.deepEqual(rests(12, near(1, 4), { also: near(4, 13, 300) }), [8], 'two things that take turns give him 4 s in all');
});
