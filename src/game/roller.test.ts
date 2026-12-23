/** HE LEANS, AND THE ROW GOES (roller.ts, pieces/rollerPiece.ts, direct/leanHarness.ts; ENG-W6HERD): the rule, played on the real engine. */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { DT, type Pad, type RealPlay } from './realPlay.ts';
import { LEAN_ROW as T, leanToyLayout } from './direct/leanHarness.ts';
import { LEAN, givesNow, leanBreath, leanFace, newRollerRun, rollerFaults, rollerLook, type RollerRow } from './roller.ts';
import { breathNow } from './faceStone.ts';
import { leanSim, playLean } from '../../tools/difficulty/leanHand.ts';
import { sayLean } from './leanWatch.ts';

const R: Pad = { right: true };
const run = (sim: RealPlay, pad: Pad, until: () => boolean, cap = 20) => { const t0 = sim.t; while (!until() && sim.t - t0 < cap) sim.frame(pad); assert.ok(until(), `not within ${cap} s (he is at ${Math.round(sim.p.x)}, ${Math.round(sim.p.y)})`); return sim.t - t0; };
const put = (sim: RealPlay, x: number, y: number) => { Object.assign(sim.p, { x, y, vx: 0, vy: 0, grounded: true }); };

test('the breath of a row is the world\'s one breath the first time, and a shorter one once he has woken that stone; Easy is never shorter', () => {
  assert.deepEqual([leanBreath(false, 0), leanBreath(true, 0)], [breathNow(false), breathNow(true)]);
  assert.deepEqual([leanBreath(false, 1), leanBreath(true, 3)], [1.2, 1.5]);
  // (three looks in turn for stones he has not met, a yawn for one he has)
  assert.deepEqual([0, 1, 2, 3].map((k) => leanFace(0, k)), ['him', 'other', 'hard', 'him']); assert.equal(leanFace(1, 0), 'yawn');
});

for (const s of ['normal', 'easy'] as const) test(`${s}: it answers on the next frame, goes one breath later, and rolls on for as long as he leans, with no second breath`, () => {
  const { sim, piece } = leanSim(s), [little] = piece.stones, r = little.r;
  run(sim, R, () => r.phase !== 'sleep');
  assert.equal(r.phase, 'think');
  run(sim, R, () => rollerLook(r).near > 0.9, 0.2);
  assert.ok(sim.p.pushing, 'his shoulder is to it');
  let fore = 0, back = 0, last = givesNow(r);
  const took = run(sim, R, () => { const g = givesNow(r); if (g > last + 0.05) fore++; else if (g < last - 0.05) back++; last = g; return r.phase === 'roll'; });
  assert.ok(Math.abs(took + 0.2 - leanBreath(s === 'easy', 0)) < 0.25, `it went ${took.toFixed(2)} s on`);
  assert.ok(fore > 3 && back > 1, 'it gives under him and shoves him back');
  const x = r.x;
  run(sim, R, () => r.phase === 'fall');
  assert.ok(r.x - x > 300 && piece.log.filter((e) => e.what === 'lean').length === 1, 'one row, one breath');
  assert.ok(Math.abs(sim.p.x + 19 - r.x) < 12 || sim.p.grounded, 'he went along with it');
});

test('he lets go before it goes: it settles back, and the next push is a new breath from its start; a slip of the thumb is neither', () => {
  const { sim, piece } = leanSim('normal'), r = piece.stones[0].r;
  run(sim, R, () => r.phase === 'think' && r.t > 1);
  run(sim, {}, () => r.slack > LEAN.slack * 0.7);
  sim.frame(R); sim.frame(R);
  assert.equal(r.phase, 'think'); assert.ok(r.t > 1 && r.t < 1.2, 'a slip: the breath waited, and goes on');
  // (late in its breath it still does not go by itself)
  run(sim, R, () => r.t > 1.9);
  run(sim, {}, () => r.phase !== 'think', 1);
  assert.equal(r.phase, 'sleep');
  assert.equal(piece.log.at(-1)!.what, 'let');
  run(sim, R, () => r.phase === 'think');
  assert.ok(r.t < 0.1);
});

test('let go at any moment of the breath: he is never left inside it, and it is still a wall to him', () => {
  for (let k = 1; k < 20; k++) {
    const { sim, piece } = leanSim('normal'), q = piece.stones[0], r = q.r, breath = leanBreath(false, 0);
    run(sim, R, () => r.phase === 'think' && r.t > (breath * k) / 20);
    for (let n = 0; n < 24; n++) { sim.frame({}); assert.ok(sim.p.x + 19 <= q.plat!.x + 1.5, `${breath} s, let go at ${(k * 5)}%: ${(sim.p.x + 19 - q.plat!.x).toFixed(1)} px in it`); }
    run(sim, R, () => r.phase === 'roll', 4);
  }
});

test('rolling, he lets go: it settles, and going on costs a new breath, the shorter one', () => {
  const { sim, piece } = leanSim('normal'), r = piece.stones[0].r;
  run(sim, R, () => r.phase === 'roll' && r.t > 0.6);
  const x = r.x;
  run(sim, {}, () => r.phase === 'sleep', 2);
  assert.ok(r.x - x < 60, `it rolled on ${Math.round(r.x - x)} px`);
  run(sim, R, () => r.phase === 'roll', 3);
  assert.deepEqual(piece.log.filter((e) => e.what === 'go').map((e) => e.s), [2, 1.2]); assert.equal(r.face, 'yawn');
});

test('he can\'t pull, a hop off is a hop over, and he may stand on its head: it sleeps on', () => {
  const { sim, piece } = leanSim('normal'), r = piece.stones[0].r, x = r.x;
  put(sim, x - 20, T.floor - T.ledge);
  run(sim, { left: true }, () => sim.p.x < x - 90);
  assert.equal(r.x, x);
  put(sim, x + 26, r.y - 4);
  for (let k = 0; k < 40; k++) sim.frame({});
  assert.equal(r.phase, 'sleep'); assert.equal(r.x, x); assert.ok(Math.abs(sim.p.y - r.y) < 1, 'he stands on its head');
});

test('off the ledge it falls to its bed and does not wake; from then that is its home', () => {
  const { sim, piece } = leanSim('normal'), r = piece.stones[0].r;
  run(sim, R, () => r.phase === 'bed');
  assert.ok(!piece.log.some((e) => e.what === 'wake'));
  run(sim, {}, () => r.phase === 'sleep');
  assert.equal(Math.round(r.x), T.little.bed); assert.equal(r.home.x, T.little.bed);
});

test('the first mistake, both ways round: against the big one, and into the gap: it wakes, laughs, and is home again, wherever he stands', () => {
  for (const gap of [false, true]) for (const stand of ['behind', 'in its bed', 'past it']) {
    const { sim, piece } = leanSim('normal'), [little, big] = piece.stones, r = little.r;
    run(sim, R, () => r.phase === 'bed'); run(sim, {}, () => r.phase === 'sleep');
    if (gap) { big.r.x = 300; big.plat!.x = 300; }
    put(sim, T.little.bed - 22, T.floor);
    run(sim, R, () => r.phase === 'wake', 15);
    if (gap) assert.ok(r.y + little.s.size > T.floor + 40, 'it lies in the gap');
    put(sim, stand === 'behind' ? T.little.bed - 60 : stand === 'in its bed' ? T.little.bed + 26 : T.little.bed + 85, T.floor);
    run(sim, {}, () => r.phase === 'sleep', 8);
    assert.ok(piece.log.some((e) => e.what === 'laugh'));
    assert.equal(Math.round(r.x), T.little.bed); assert.equal(r.y, T.floor - little.s.size);
    assert.ok(Math.abs(sim.p.x - r.x - little.s.size / 2) > little.s.size / 2 + 15, `${stand}: he is not inside it (${Math.round(sim.p.x)})`);
  }
});

test('the big one pushed back where he can\'t get behind it goes home too: nothing he can do leaves the room undone', () => {
  const { sim, piece } = leanSim('normal'), [little, big] = piece.stones;
  run(sim, R, () => little.r.phase === 'bed'); run(sim, {}, () => little.r.phase === 'sleep');
  put(sim, T.big.x + T.big.size + 22, T.floor);
  run(sim, { left: true }, () => big.r.phase === 'wake', 6);
  run(sim, {}, () => big.r.phase === 'sleep', 8);
  assert.equal(Math.round(big.r.x), T.big.x);
});

test('the big one in the gap is a floor, level, for him and for the little one; the little one in its hollow opens the way', () => {
  const { sim, piece } = leanSim('normal'), [little, big] = piece.stones, gate = sim.platforms.find((q) => q.id === piece.rows[0].gateId)!;
  run(sim, R, () => little.r.phase === 'bed'); run(sim, {}, () => little.r.phase === 'sleep');
  put(sim, T.big.x - 22, T.floor);
  run(sim, R, () => big.r.phase === 'in', 6);
  assert.equal(big.r.y, T.floor);
  put(sim, T.little.bed - 22, T.floor);
  run(sim, R, () => little.r.x > T.gap.x1, 6);
  assert.equal(little.r.phase, 'roll', 'straight over its back'); assert.equal(little.r.y, T.floor - little.s.size);
  run(sim, R, () => little.r.phase === 'in', 6);
  assert.equal(little.r.x + little.s.size / 2, T.hollow);
  run(sim, {}, () => !!gate.broken, 3);
});

test('a hundred hands\' plays reach the way out, right first time or not, and never through a stone', () => {
  for (const s of ['normal', 'easy'] as const) for (const who of ['sure', 'child'] as const) for (let k = 1; k <= 25; k++) {
    const q = playLean(s, who, k, k % 2 === 1);
    assert.ok(q.done, `${s} ${who} ${k}: ${q.say.lines.join(' / ')}`);
    assert.equal(q.inStone, 0); if (k % 2 === 1) assert.ok(q.say.laughs >= 1);
    assert.ok(q.say.rows >= 3 && q.say.rows <= 9, `${q.say.rows} rows`);
  }
});

test('the look: asleep both eyes are lines; one eye, the one on his side, opens; by the time it goes both are shut again; laughing, both lift', () => {
  const row = leanToyLayout('normal').beats[0].rollers![0], r = newRollerRun(row.stones[0]);
  assert.deepEqual([rollerLook(r).near, rollerLook(r).far], [0, 0]);
  Object.assign(r, { phase: 'think', breath: 2, t: 0.5 }); assert.ok(rollerLook(r).near > 0.95 && rollerLook(r).far === 0);
  r.t = 1.99; assert.ok(rollerLook(r).near < 0.05);
  Object.assign(r, { phase: 'laugh', t: 0.3 }); assert.equal(rollerLook(r).laugh, 1);
});

test('a room laid wrong is refused, in words', () => {
  const beat = leanToyLayout('normal').beats[0], good = beat.rollers![0], says = (row: RollerRow, want: RegExp) => assert.match(rollerFaults(row, beat.floors!).join('; '), want);
  assert.deepEqual(rollerFaults(good, beat.floors!), []);
  const [a, b] = good.stones;
  says({ ...good, stones: [{ ...a, size: 44 }, b] }, /no wall to him/);
  says({ ...good, stones: [a, { ...b, x: 1090 }] }, /no floor laid/);
  says({ ...good, stones: [{ ...a, bed: { x: T.edge + 20, floor: T.floor } }, b] }, /no room for him behind it/);
  says({ ...good, stones: [a, { ...b, id: 'little' }] }, /two have that name/);
  says({ ...good, holes: [{ ...good.holes[0], x1: good.holes[0].x0 + 120 }] }, /2 to 10 more/);
  says({ ...good, holes: [{ ...good.holes[0], foot: T.floor + 50 }] }, /would not lie level/);
  says({ ...good, hollow: { x: 1400, of: 'big' } }, /not a little one/);
});

test('the play written down says how long his shoulder was to a still stone', () => {
  const { sim, piece } = leanSim('normal'), r = piece.stones[0].r;
  run(sim, R, () => r.phase === 'roll' && r.t > 1);
  const w = sayLean(piece, null);
  assert.equal(w.rows, 1); assert.ok(Math.abs(w.still - 2) < 0.1, `${w.still}`); assert.ok(Math.abs(w.rolling - 1) < 3 * DT + 0.05, `${w.rolling}`);
});
