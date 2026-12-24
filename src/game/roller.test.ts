/** HE LEANS, AND THE ROW GOES (roller.ts, pieces/rollerPiece.ts, direct/leanHarness.ts; ENG-W6HERD): the rule, played on the real engine. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { sound } from './audio.ts';
import './headlessDom.ts';
import { DT, type Pad, type RealPlay } from './realPlay.ts';
import { CATCH_ROOMS, catchToyLayout, LEAN_ROW as T, leanToyLayout, roomX } from './direct/leanHarness.ts';
import { CATCH, EDGE, LEAN, lies, lookNow, NAP, napNow, napTime, NOSE, noseNow, STIR, slopeAt, givesNow, leanBreath, leanFace, newRollerRun, rollerFaults, rollerLook, runView, SHORT, type RollerRow } from './roller.ts';
import { breathNow } from './faceStone.ts';
import { chairToy } from './direct/chairsToy.ts';
import { HAND_77, HEAVY_ROOMS } from './direct/heavyHarness.ts';
import { BIG_ROOM, BRINK_ROOMS, BRINK_TOY, brinkRooms, RUN_ROOM, SLOPE_ROOM as SLOPE, STACK_ROOM as STACK } from './direct/brinkHarness.ts';
import type { BrinkRoom } from './direct/brinkLay.ts';
import { ARMS_77, ROOMS_77 } from './direct/rooms77.ts';
import { armsFloor } from './stoneArms.ts';
import { playBrink } from '../../tools/difficulty/brinkHand.ts';
import { lain, pushed, stuckIn, type Lain } from '../../tools/difficulty/brinkMap.ts';
import type { RollerPiece } from './pieces/rollerPiece.ts';
import { leanSim, playCatch, playLean } from '../../tools/difficulty/leanHand.ts';
import { sayLean } from './leanWatch.ts';

const R: Pad = { right: true };
const run = (sim: RealPlay, pad: Pad, until: () => boolean, cap = 20) => { const t0 = sim.t; while (!until() && sim.t - t0 < cap) sim.frame(pad); assert.ok(until(), `not within ${cap} s (he is at ${Math.round(sim.p.x)}, ${Math.round(sim.p.y)})`); return sim.t - t0; };
const put = (sim: RealPlay, x: number, y: number) => { Object.assign(sim.p, { x, y, vx: 0, vy: 0, grounded: true }); };
/** the picture ends 2 px before x: nothing from there on is on the screen (the headless camera stands still) */
const unseen = (sim: RealPlay, x: number) => { const c = (sim.e as unknown as { camera: { x: number; viewportWidth: number } }).camera; c.x = x - 2 - c.viewportWidth; };

test('the breath of a row is the world\'s one breath the first time, and a shorter one once he has woken that stone; Easy is never shorter', () => {
  assert.deepEqual([leanBreath(false, 0), leanBreath(true, 0)], [breathNow(false), breathNow(true)]);
  assert.deepEqual([leanBreath(false, 1), leanBreath(true, 3)], [0.9, 1.2]); // (the lead's ruling, 12-23)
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
  assert.deepEqual(piece.log.filter((e) => e.what === 'go').map((e) => e.s), [2, 0.9]); assert.equal(r.face, 'yawn');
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

// ── SHOVE AND CATCH (SCOUT-W7's rooms) ──
const F = T.floor, at = (n: string) => CATCH_ROOMS.findIndex((r) => r.n === n);
/** at that room's door */
function room(n: string, s: 'normal' | 'easy' = 'normal') {
  const i = at(n), t = leanSim(s, true, i), X = roomX(i), [little, big] = t.piece.stones.filter((q) => q.row === i);
  for (let k = 0; k < 4; k++) t.sim.frame({});
  const shove = (q = little, d: 1 | -1 = 1) => { put(t.sim, d > 0 ? q.r.x - 21 : q.r.x + q.s.size + 21, q.r.y + q.s.size); run(t.sim, d > 0 ? R : { left: true }, () => q.r.phase === 'think', 2); };
  return { ...t, i, X, little, big, r: little.r, way: t.piece.ways[i], gate: t.sim.platforms.find((q) => q.id === t.piece.rows[i].gateId)!, shove };
}
const still = (sim: RealPlay, q: { r: { phase: string } }, cap = 12) => run(sim, {}, () => q.r.phase === 'sleep' || q.r.phase === 'in', cap);

for (const s of ['normal', 'easy'] as const) test(`${s}: one shove and he may go: a whole breath, every time, then it rolls by itself, slower on moss`, () => {
  const { sim, r, X, shove } = room('2', s), breath = breathNow(s === 'easy');
  for (const n of [1, 2]) {
    shove(); const t0 = sim.t, x = r.x;
    run(sim, { left: true }, () => r.phase === 'roll', 4);
    assert.ok(Math.abs(sim.t - t0 - breath) < 0.1, `shove ${n}: ${(sim.t - t0).toFixed(2)} s`); assert.equal(r.x, x);
    put(sim, r.x + 52 + 130, F); let fast = 0; run(sim, {}, () => { fast = Math.max(fast, r.v); return r.phase === 'sleep'; }, 3);
    assert.ok(fast > 100 && fast <= CATCH.speed[s]); assert.ok(r.x < X + 460);
  }
  const m = room('7', s); m.shove(); put(m.sim, m.X + 380, F); let fast = 0; run(m.sim, {}, () => { fast = Math.max(fast, m.r.v); return m.r.phase === 'sleep'; }, 9);
  assert.equal(fast, CATCH.moss[s]);
});

test('brushing past it does not set it off; caught, it lies against him: pressing into it to hop back over does not either, a long shove back does', () => {
  const { sim, piece, r, X, shove } = room('2');
  put(sim, r.x - 60, F); run(sim, R, () => r.hold > CATCH.shove * 0.6, 1); for (let k = 0; k < 40; k++) sim.frame({});
  assert.equal(r.phase, 'sleep');
  shove(); put(sim, X + 432, F); still(sim, { r });
  const t = run(sim, { left: true }, () => r.phase === 'think', 3);
  assert.ok(t > 0.7 && t < 1, `${t.toFixed(2)} s`); assert.equal(r.dir, -1);
  assert.equal(piece.log.filter((e) => e.what === 'lean').length, 2);
});

test('he stands in its way anywhere: it stops at his feet, never moves him, and sleeps on; he hops, it rolls on under him; he stands on it, it takes him along', () => {
  for (const x of [240, 350, 432, 455]) {
    const { sim, piece, r, little, X, shove } = room('2'), stand = X + x;
    shove(); put(sim, stand, F); still(sim, little);
    assert.equal(sim.p.x, stand, 'it never moved him'); assert.ok(Math.abs(stand - 19 - r.x - 52) < 1, `at his feet (${(stand - 19 - r.x - 52).toFixed(1)})`);
    assert.equal(piece.log.at(-1)!.what, 'caught');
  }
  const { sim, r, shove } = room('7');
  shove(); run(sim, {}, () => r.phase === 'roll', 4);
  put(sim, r.x + 52 + 90, F); const x = sim.p.x;
  run(sim, {}, () => x - 19 - r.x - 52 < 12, 3);
  sim.frame({ press: true, jump: true });
  run(sim, { jump: true }, () => sim.p.grounded || r.x > x, 3);
  assert.equal(r.phase, 'roll', 'it rolled on under him');
  put(sim, r.x + 26, r.y); run(sim, {}, () => sim.p.grounded, 1); sim.frame({}); const on = sim.p.x - r.x;
  for (let k = 0; k < 15; k++) sim.frame({});
  assert.ok(r.phase === 'roll' && Math.abs(sim.p.x - r.x - on) < 3, `he rides it (${(sim.p.x - r.x - on).toFixed(1)})`);
});

test('room 1: down the step, a wall stops it in the hollow, nobody catches it; a breath later the wall sinks', () => {
  const { sim, piece, little, r, X, way, gate, shove } = room('1');
  shove(); still(sim, little);
  assert.ok(Math.abs(r.x + 52 - X - 560) < 0.6); assert.equal(way.k, 0); assert.ok(!piece.log.some((e) => e.what === 'wake'));
  const t = run(sim, {}, () => way.k > 0, 4); assert.ok(Math.abs(t - breathNow(false)) < 0.15, `${t.toFixed(2)} s`);
  run(sim, {}, () => !!gate.broken, 3);
});

test('room 2: the hollow does not hold it. Too late: into the hole, it laughs, and is back in under 5 s where it lay before that shove; a row lost, no more', () => {
  const { sim, piece, r, X, way, little, shove } = room('2');
  // (shoved a second time from further on: it is not its first place it goes back to)
  shove(); put(sim, X + 260, F); still(sim, little); const lay = r.x; assert.equal(way.t, 0, 'not in the hollow: the wall stays');
  shove(); put(sim, lay - 60, F); run(sim, {}, () => r.phase === 'wake', 9); assert.ok(r.y > F - 40, 'in the hole');
  const t = run(sim, {}, () => r.phase === 'sleep', 6);
  assert.ok(t < 5, `${t.toFixed(1)} s`); assert.ok(Math.abs(r.x - lay) < 1); assert.equal(piece.log.filter((e) => e.what === 'laugh').length, 1);
  shove(); put(sim, X + 432, F); still(sim, little); run(sim, {}, () => way.k >= 1, 4);
});

for (const s of ['normal', 'easy'] as const) test(`room 5, ${s}: the big one back against the step is a floor, level; he stands on it, and the little one stops at his feet on the brink. Without him it rolls over its back and laughs`, () => {
  const { sim, little, big, r, X, way, shove } = room('5', s);
  shove(big, -1); still(sim, big); assert.equal(big.r.x, X + 320); assert.equal(big.r.y, F - 80);
  for (let k = 0; k < 30 * 6; k++) sim.frame({}); assert.equal(big.r.phase, 'sleep', 'it lies well there: it does not laugh');
  shove(); put(sim, X + 60, F - 80); run(sim, {}, () => r.phase === 'wake', 12); assert.ok(r.x > X + 400, 'over the back and down'); still(sim, little);
  assert.ok(Math.abs(r.x - X - 94) < 1);
  shove(); put(sim, X + 348, F - 80); still(sim, little);
  assert.ok(sim.p.grounded && Math.abs(sim.p.y - F + 80) < 1 && Math.abs(sim.p.x - X - 348) < 1, 'he stands on its back, he does not slip');
  run(sim, {}, () => way.k >= 1, 5);
});

test('a big one where it is no use to anybody laughs and goes back: on Easy at once, on Normal after 4 s, so that he can see it alone', () => {
  for (const s of ['normal', 'easy'] as const) {
    const { sim, big, shove } = room('5', s), x = big.r.x;
    shove(big, 1); still(sim, big); const t = run(sim, {}, () => big.r.phase === 'wake', 6);
    assert.ok(Math.abs(t - CATCH.lost[s]) < 0.2, `${s}: ${t.toFixed(1)} s`); still(sim, big); assert.ok(Math.abs(big.r.x - x) < 1);
  }
});

test('two at once: in time, the little one rolls over the big one\'s back; too late, it lies in the hole, and the big one waits on the brink, never on top of it', () => {
  const { sim, little, big, r, X, way, shove } = room('7');
  shove(); run(sim, {}, () => r.phase === 'roll', 4); put(sim, X + 380, F); shove(big);
  put(sim, X + 676, F); run(sim, {}, () => big.r.phase === 'in', 5); assert.equal(big.r.y, F); assert.equal(r.phase, 'roll', 'both on their way');
  still(sim, little); assert.equal(r.y, F - 52); run(sim, {}, () => way.k >= 1, 4);
  const b = room('7'); b.big.r.x = b.X + 200; b.r.x = b.X + 330; for (let k = 0; k < 3; k++) b.sim.frame({});
  b.shove(b.little); b.shove(b.big); put(b.sim, b.X + 60, F); run(b.sim, {}, () => b.r.phase === 'laugh', 9);
  let over = 0; run(b.sim, {}, () => { if (b.r.y > F - 40 && b.big.r.x + 40 > b.X + 480 && b.big.r.phase !== 'roll' && b.big.r.y > F - 78) over++; return b.r.phase === 'sleep'; }, 9);
  assert.equal(over, 0);
});

test('a hundred plays of the catch, on time and too late, reach the way out, never through a stone', () => {
  for (const s of ['normal', 'easy'] as const) for (const who of ['sure', 'child'] as const) for (let k = 1; k <= 25; k++) {
    const q = playCatch(s, who, k, k % 2 === 1);
    assert.ok(q.done, `${s} ${who} ${k}: ${q.say.lines.join(' / ')}`); assert.equal(q.inStone, 0); if (k % 2 === 1) assert.ok(q.say.laughs >= 1);
  }
});

test('a catch room laid wrong is refused, in words', () => {
  const beat = catchToyLayout('normal').beats[0], good = beat.rollers![at('5')], c = good.catch!, says = (row: RollerRow, want: RegExp) => assert.match(rollerFaults(row, beat.floors!).join('; '), want);
  for (const row of beat.rollers!) assert.deepEqual(rollerFaults(row, beat.floors!), []);
  says({ ...good, catch: { ...c, of: 'big' } }, /not a little one/);
  says({ ...good, catch: { ...c, bounds: [c.bounds[0] + 200, c.bounds[1]] } }, /do not lie in it/);
  says({ ...good, catch: { ...c, rest: [{ of: 'little', x: 0 }] } }, /no big one/);
  says({ ...good, hollow: { x: 2110, of: 'little' } }, /leaned or caught, not both/);
  says({ ...good, catch: undefined }, /no hollow/);
});

// ── THE LEAN WITH EDGES (DIRECT-54's rooms) ──
const big = (id: string, mid: number, up: number) => ({ id, mid, up, size: 80 }), tiny = (mid: number, up: number) => ({ id: 'little', mid, up, size: 52, little: true as const });
/** one room, he at its door; `at`: a stone's middle and the height it lies on; `lean`: his shoulder to a stone from its other side till `done` */
function brink(r: BrinkRoom, s: 'normal' | 'easy' = 'normal') {
  const sim = chairToy(BRINK_TOY, () => brinkRooms([r]), s), piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'roller') as unknown as RollerPiece, E = piece.rows[0].edges!, X = E.bounds[0];
  const of = (id: string) => piece.stones.find((q) => q.s.id === id)!, at = (id: string) => { const { s: t, r: q } = of(id); return [Math.round(q.x + t.size / 2 - X), Math.round(F - q.y - t.size)]; };
  for (let k = 0; k < 4; k++) sim.frame({});
  const lean = (id: string, d: 1 | -1, done: () => boolean, cap = 12) => { const q = of(id); put(sim, d > 0 ? q.r.x - 21 : q.r.x + q.s.size + 21, q.r.y + q.s.size); run(sim, d > 0 ? R : { left: true }, done, cap); };
  const rest = () => run(sim, {}, () => piece.stones.every((q) => q.r.phase === 'sleep' || q.r.phase === 'in'), 8), all = () => lies(E, piece.stones);
  /** off the edge, and down */
  const off = (id: string, d: 1 | -1) => { lean(id, d, () => of(id).r.phase === 'tip' || of(id).r.phase === 'in'); rest(); };
  return { sim, piece, E, X, of, at, lean, off, rest, all };
}

test('off an edge it drops square into the next cell, level, asleep; the next one lies on its back; he stands on it; the little one rolls over both and down into its hollow', () => {
  const { sim, piece, X, at, lean, off, of } = brink(STACK);
  off('one', 1); assert.deepEqual(at('one'), [520, 0]);
  put(sim, X + 520, F - 80); for (let k = 0; k < 20; k++) sim.frame({}); assert.ok(sim.p.grounded && Math.abs(sim.p.y - F + 80) < 1, 'he stands on it');
  off('two', 1); assert.deepEqual(at('two'), [520, 80]);
  lean('little', 1, () => of('little').r.phase === 'in'); assert.deepEqual(at('little'), [600, 0]);
  run(sim, {}, () => piece.ways[0].k >= 1, 4); assert.ok(!piece.log.some((e) => e.what === 'wake'));
});

test('he lets go: it settles in the middle of the nearest cell, on or back, and he is never left inside it', () => {
  for (const [from, to] of [[22, 200], [36, 200], [47, 280], [70, 280], [84, 280]]) {
    const { sim, X, at, lean, of, rest } = brink(STACK), q = of('two'); of('one').r.x = X + 640; // (out of its way)
    lean('two', 1, () => q.r.x + 40 - X > 200 + from - 12); run(sim, {}, () => { assert.ok(sim.p.x + 19 <= q.plat!.x + 1.5, `${from}: ${(sim.p.x + 19 - q.plat!.x).toFixed(1)} px in it`); return q.r.phase === 'sleep'; }, 4); rest();
    assert.ok(at('two')[0] === to || Math.abs(from - 40) < 14, `let go ${from} px on: ${at('two')}`); assert.equal((at('two')[0] - 40) % 80, 0);
  }
});

test('one with another on its back does not move, and nobody leans one back into the ledge', () => {
  const { sim, at, lean, off, of } = brink(STACK); off('one', 1); off('two', 1);
  const said: string[] = [], was = sound.stoneSays; sound.stoneSays = (q) => { said.push(q); };
  try { lean('one', -1, () => of('one').r.phase === 'no', 2); run(sim, { left: true }, () => of('one').r.phase === 'no' && of('one').r.t > 0.3, 1); } finally { sound.stoneSays = was; }
  assert.deepEqual(said, ['no'], 'a tiny grumble, once'); assert.deepEqual(at('one'), [520, 0]);
  // (from the free side too, were there floor to go to)
  const b = brink({ ...STACK, floors: [[0, 480, 160], [480, 960, 0]], w: 960 }); b.off('one', 1); b.off('two', 1); b.of('one').plat!.lean!.push = 1; b.sim.frame({}); assert.equal(b.of('one').r.phase, 'no');
});

test('it never drops on him: he stands where it would land, and it says no at the brink; he walks in under one that falls, and he is out in front of it', () => {
  const { sim, X, at, lean, of } = brink(STACK), q = of('one'); lean('one', 1, () => q.r.phase === 'roll' && q.r.x - X > 420);
  // (it is on its way: he is put down below, and it is leaned on as before)
  for (let k = 0; k < 60 && q.r.phase !== 'no' && q.r.phase !== 'sleep'; k++) { put(sim, X + 520, F); q.plat!.lean!.push = 1; sim.frame({}); }
  assert.equal(at('one')[1], 160); run(sim, {}, () => q.r.phase === 'sleep', 3); assert.deepEqual(at('one'), [440, 160]);
  const b = brink(STACK), z = b.of('one'); b.lean('one', 1, () => z.r.phase === 'fall');
  put(b.sim, b.X + 545, F); run(b.sim, { left: true }, () => z.r.phase === 'sleep', 3);
  assert.ok(b.sim.p.x - 19 >= z.r.x + 80 - 2, `he is in front of it (${Math.round(b.sim.p.x - z.r.x)})`);
});

test('a gap narrower than it holds it up; a hole of its own size takes it, and it lies level in it, a floor', () => {
  const gap = (w: number): BrinkRoom => ({ n: 'gap', w: 800, floors: [[0, 320, 80], [320, 320 + w, 0], [320 + w, 800, 80]], stones: [big('b', 200, 80), tiny(40, 80)], hollow: [680, 80], enter: 80, out: 80 });
  const a = brink(gap(50)); a.lean('b', 1, () => { assert.ok(!['tip', 'fall'].includes(a.of('b').r.phase), 'it rolls on over, it never tips'); return a.at('b')[0] > 400; }); assert.equal(a.at('b')[1], 80);
  const b = brink(gap(80)); b.off('b', 1); assert.deepEqual(b.at('b'), [360, 0]);
  b.lean('little', 1, () => b.of('little').r.phase === 'in'); assert.deepEqual(b.at('little'), [680, 80]);
});

for (const s of ['normal', 'easy'] as const) for (const room of ROOMS_77) test(`room ${room.n}, ${s}: the right rows, one after another, from every one of which it can still be done; the wall opens, and nobody laughs`, () => {
  const { sim, piece, E, at, off, all } = brink(room, s);
  assert.ok(E.keeps!.includes(all()));
  for (const w of room.way) {
    const id = piece.stones.find((q) => at(q.s.id)[0] === w.mid && at(q.s.id)[1] === w.up && !!q.s.little === (w.stone === 'little'))?.s.id;
    assert.ok(id, `no ${w.stone} one at ${w.mid}, ${w.up}: ${all()}`); off(id, w.to);
    if (piece.stones.find((q) => q.s.little)!.r.phase !== 'in') assert.ok(E.keeps!.includes(all()), `after ${w.stone} ${w.mid},${w.up}: ${all()}`);
  }
  run(sim, {}, () => piece.ways[0].k >= 1, 4); assert.ok(!piece.log.some((e) => e.what === 'wake'));
});

for (const s of ['normal', 'easy'] as const) test(`${s}: a push that spoils the room is undone, that push alone: the stone laughs and is back where it lay before it, in under 5 s`, () => {
  const { sim, piece, at, off, lean, rest, of } = brink(ROOMS_77[1], s);
  lean('little', 1, () => at('little')[0] > 190); rest(); assert.deepEqual(at('little'), [200, 240]);
  off('little', 1); assert.deepEqual(at('little'), [360, -80]);
  const wait = run(sim, {}, () => of('little').r.phase === 'wake', 6), breath = s === 'easy' ? 2.5 : 2; assert.ok(Math.abs(wait + 0.2 - breath) < 0.3, `${wait.toFixed(1)} s`); assert.equal(of('big1').r.phase, 'sleep');
  const t = run(sim, {}, () => of('little').r.phase === 'sleep', 6); assert.ok(t < 5, `${t.toFixed(1)} s`);
  assert.deepEqual(at('little'), [200, 240], 'not all the way back'); assert.equal(piece.log.filter((e) => e.what === 'laugh').length, 1);
});

test('on foot, up its vines, by three hands: every room to its open wall; and twelve pushes at random leave the stones where the rules say, or put back, that push alone; nobody is ever inside a stone', () => {
  for (const room of BRINK_ROOMS) for (const s of ['normal', 'easy'] as const) for (const [k, who] of (['sure', 'child'] as const).entries()) {
    const q = playBrink(room, s, who, k + 1); assert.ok(q.done, `room ${room.n}, ${s}, ${who}: ${q.log.join('; ')}`); assert.equal(q.inStone, 0);
    if (room.slope) continue;
    const w = playBrink(room, s, who, k + 5, 12); assert.ok(w.done, `room ${room.n}, ${s}, ${who}, at random: ${w.log.slice(-3).join('; ')}`); assert.equal(w.inStone, 0);
  }
});

test('in no arrangement of any room, wherever he stands in it, is he stuck: it can still be done from there', () => {
  for (const room of ROOMS_77) { const q = stuckIn(room); assert.ok(q.seen > (room.runs ? 50 : 80), `room ${room.n}: ${q.seen}`) /* (one that runs by itself comes to lie in five places, not in eleven) */; assert.deepEqual(q.stuck, []); }
  // (planted: its vine gone, room 6 can't be done; the check sees it)
  assert.ok(stuckIn({ ...ROOMS_77[5], vines: [] }).stuck.length > 0);
});

test('off a vine beside a ledge a leap toward it lands on it, not over it: thumb to the side and a flick up, high or low on the vine, held or let go after; away from it a leap is a leap', () => {
  for (const s of ['normal', 'easy'] as const) for (const room of ROOMS_77) for (const [vx, ledge] of room.vines!) for (const below of [4, 30, 60, 85]) for (const hold of [0.05, 0.4, 1.2]) {
    const { sim, X } = brink(room, s), f = room.floors.find((q) => q[3] && q[2] === ledge && (Math.abs(q[0] - vx) < 40 || Math.abs(q[1] - vx) < 40))!, d = f[0] > vx ? 1 : -1, at = `room ${room.n}, ${s}, vine ${vx}, ${below} px under, held ${hold} s`;
    // (a stone at the ledge's end: he comes off on to its back; from low down he has to keep his thumb on it)
    const from = sim.vines.find((q) => Math.abs(q.x - X - vx) < 1)!.topY, block = from < F - ledge - 10; if (block && below > 10 && hold < 0.3) continue;
    Object.assign(sim.p, { x: X + vx, y: from + below, vx: 0, vy: 0, grounded: false, climbing: true }); sim.frame({ up: below > 20 }); assert.ok(sim.p.climbing, at);
    const side = d > 0 ? { right: true } : { left: true }; sim.frame({ ...side, press: true, jump: true }); let t = 0;
    for (; t < 3 && !(sim.p.grounded && t > 0.1) && !(sim.p.climbing && t > 0.1); t += 1 / 30) sim.frame(t < hold ? { ...side, jump: t < 0.2 } : {});
    const top = F - sim.p.y, on = (sim.p.x - X - vx) * d;
    // (or he catches the next vine, up from there)
    if (sim.p.climbing) { assert.ok(on > 30 && on < 60, at); continue; }
    assert.ok(top >= ledge - 1 && top <= ledge + 81 && on > 12 && on < (hold > 0.3 ? 135 : 125), `${at}: he comes down at ${Math.round(sim.p.x - X)}, ${Math.round(top)}`);
  }
  // (a big one on the ledge's end, and he is too low to leap on to it: the flick takes him on up, never under the ledge)
  for (const s of ['normal', 'easy'] as const) for (const up of [150, 180, 205, 225]) {
    const { sim, X } = brink(ROOMS_77[5], s); Object.assign(sim.p, { x: X + 424, y: F - up, vx: 0, vy: 0, grounded: false, climbing: true }); sim.frame({ up: true }); sim.frame({ left: true, press: true, jump: true });
    for (let k = 0; k < 8; k++) sim.frame({ left: true }); assert.ok(sim.p.climbing && F - sim.p.y > up + 20 || F - sim.p.y > 300, `${s}, from ${up}: ${Math.round(sim.p.x - X)}, ${Math.round(F - sim.p.y)}`);
    for (let k = 0; k < 120 && !(sim.p.grounded && !sim.p.climbing); k++) sim.frame(sim.p.climbing ? { up: true } : {}); assert.equal(Math.round(F - sim.p.y), 320);
  }
  const { sim, X } = brink(ROOMS_77[0]); Object.assign(sim.p, { x: X + 136, y: F - 200, vx: 0, vy: 0, grounded: false, climbing: true }); sim.frame({}); sim.frame({ left: true, press: true, jump: true }); assert.ok(sim.p.vx < -300);
});

test('a vine ends on a stone that lies across its foot, and comes off on to the back of one that lies at its ledge\'s end', () => {
  const { sim, X, E, off, of } = brink(ROOMS_77[5]), v = () => sim.vines.find((q) => Math.abs(q.x - X - 424) < 1)!;
  assert.deepEqual([F - v().topY, F - v().bottomY], [320, 81]); assert.equal(E.vines!.length, 1);
  off('big2', -1); assert.deepEqual([F - v().topY, F - v().bottomY], [320, 0]);
  off('big1', 1); assert.deepEqual([F - v().topY, F - v().bottomY], [240, 81]); assert.equal(of('big1').r.phase, 'sleep');
});

test('let go a little short of its hollow, it settles into it, and is home', () => {
  const { sim, piece, X, of, off } = brink(ROOMS_77[0]), r = of('little').r; off('little', -1);
  put(sim, r.x + 52 + 21, F); run(sim, { left: true }, () => r.x + 26 - X < 74, 6); run(sim, {}, () => r.phase === 'in', 3); run(sim, {}, () => piece.ways[0].k >= 1, 4);
  // (however it comes to lie there: said no at the wall beside it, let go right over it)
  for (const phase of ['no', 'bed'] as const) { const b = brink(ROOMS_77[0]), q = b.of('little').r; Object.assign(q, { x: b.X + 14, y: F - 52, phase, t: 1, slack: 1, from: { x: b.X + 14, y: F - 52 }, to: b.X + 14 }); run(b.sim, {}, () => q.phase === 'in', 1); }
});

test('home: it turns over once, breathes in, and the wall goes down on its one long breath out, all of it and no sooner; it sinks, and he on it with it; then its bubble', () => {
  for (const s of ['normal', 'easy'] as const) {
    const { sim, piece, X, of, off } = brink(ROOMS_77[0], s), q = of('little'), way = piece.ways[0]; off('little', -1);
    put(sim, q.r.x + 52 + 21, F); run(sim, { left: true }, () => q.r.phase === 'in', 6);
    run(sim, {}, () => { assert.equal(way.k, 0); return q.r.t > NAP.turn + NAP.in - 0.05; }, 3); assert.ok(napNow(q.r.t).turn > 6.2, 'over, once');
    put(sim, q.r.x + 26, q.plat!.y); let last = 0;
    const out = run(sim, {}, () => { assert.ok(way.k >= last && Math.abs(way.k - napNow(q.r.t).gone) < 0.01, 'the wall is its breath'); last = way.k; if (sim.p.grounded) assert.ok(Math.abs(sim.p.y - q.plat!.y) < 1.5, `he is ${(sim.p.y - q.plat!.y).toFixed(1)} px off it`); return way.k >= 1; }, 4);
    assert.ok(Math.abs(out - NAP.out) < 0.15, `${out}`); assert.ok(sim.p.grounded && Math.abs(q.plat!.y - q.r.y - LEAN.hollow - NAP.sinks) < 0.1 && Math.abs(sim.p.x - X - 40) < 4);
    run(sim, {}, () => napNow(q.r.t).bubble > 0.9, 4);
    put(sim, X + 160, F); run(sim, { left: true }, () => sim.p.x < X - 10, 2); assert.equal(q.r.phase, 'in', 'it is no wall any more: he goes by');
  }
});

for (const s of ['normal', 'easy'] as const) test(`${s}: the right one stirs: after ${s === 'easy' ? 'one wrong push' : 'two wrong pushes'} from one place the stone that is next opens an eye toward its edge; pushed, another pushed or the room changed, it is shut and the count begins again`, () => {
  const { sim, piece, E, of, off, lean, rest, all } = brink(ROOMS_77[1], s), o = piece.stir[0], wrong = () => { lean('little', 1, () => of('little').r.phase === 'tip'); run(sim, {}, () => of('little').r.phase === 'laugh', 9); assert.equal(o.who, undefined); rest(); for (let k = 0; k < 6; k++) sim.frame({}); };
  assert.deepEqual(STIR.after, { normal: 2, easy: 1 }); // (the lead's ruling, 12-23)
  // (one cell on is another place: it is wrong from there)
  lean('little', 1, () => of('little').r.x - E.bounds[0] > 90 + 60); rest(); lean('little', 1, () => of('little').r.x - E.bounds[0] > 170 + 60); rest(); assert.equal(all(), 'L280,240 S440,0');
  for (let n = 1; n <= STIR.after[s]; n++) { assert.equal(o.who, undefined, 'not yet'); wrong(); assert.equal(o.wrong, n); }
  assert.equal(o.who, of('big1')); assert.equal(o.to, -1);
  // (he leans on it, and lets go: awake, and then it stirs again; on the other one, it is shut)
  lean('big1', -1, () => of('big1').r.phase === 'think'); sim.frame({}); assert.equal(o.who, undefined); rest(); for (let k = 0; k < 30; k++) sim.frame({}); assert.equal(o.who, of('big1'));
  // (the right push: somewhere new, and he has the count to himself again)
  off('big1', -1); for (let k = 0; k < 6; k++) sim.frame({}); assert.equal(o.who, undefined); assert.equal(o.wrong, 0);
});

test('from every place of every room there is one that is next, it lies there, and following it gets the little one home', () => {
  for (const room of ROOMS_77) for (const from of room.keeps!) {
    let at: Lain[] = from.split(' ').map((q) => { const [mid, up] = q.slice(1).split(',').map(Number); return { mid, up, size: q[0] === 'L' ? 52 : 80 }; }), n = 0;
    const L = () => at.findIndex((q) => q.size === 52), home = () => at[L()].mid === room.hollow[0] && at[L()].up === room.hollow[1];
    for (; !home() && n < 12; n++) {
      const key = lain(at, L()), next = room.next![key]; assert.ok(next, `room ${room.n}: nothing for ${key}`);
      const i = at.findIndex((q, k) => `${k === L() ? 'L' : 'S'}${q.mid},${q.up}` === next[0]), q = pushed({ ...room, stones: at.map((z, k) => ({ id: `${k}`, ...z, ...(k === L() ? { little: true as const } : {}) })) }, at, i, next[1]);
      assert.ok(q && !q.undone, `room ${room.n}, ${key}: ${next}`); at = q.stones;
    }
    assert.ok(home(), `room ${room.n} from ${from}`);
  }
});

test('it comes to rest right against the end wall as he lets go: the room is judged all the same', () => {
  const { sim, of, E, all } = brink({ ...ROOMS_77[5], stones: [ROOMS_77[5].stones[0], ROOMS_77[5].stones[1], { ...ROOMS_77[5].stones[2], mid: 520 }] }), r = of('big2').r, q = of('big2');
  put(sim, q.r.x - 21, F); run(sim, R, () => r.phase === 'roll' && E.bounds[1] - r.x - 80 < 8, 9); run(sim, {}, () => r.phase === 'sleep', 3);
  assert.ok(!E.keeps!.includes(all())); run(sim, {}, () => r.phase === 'wake', 2.4); run(sim, {}, () => r.phase === 'sleep', 5); assert.ok(E.keeps!.includes(all()));
});

for (const s of ['normal', 'easy'] as const) test(`${s}: the laugh is whole only the first time in a room: from the second wrong push on under 4 s from the push till it lies where it lay; out of the room and in again, whole`, () => {
  const { sim, piece, X, of, lean } = brink(ROOMS_77[1], s), r = of('little').r, breath = s === 'easy' ? 2.5 : 2;
  /** the little one into the hole before the big one is in it: s from the edge, to the laugh, home */
  const wrong = () => { lean('little', 1, () => r.phase === 'tip'); const t = sim.t, n = piece.log.length, lay = r.last.x; run(sim, {}, () => r.phase === 'sleep', 3); const lies = run(sim, {}, () => r.phase === 'wake', 5); run(sim, {}, () => r.phase === 'laugh', 2); const laughs = run(sim, {}, () => r.phase === 'home', 3); run(sim, {}, () => r.phase === 'sleep', 3); assert.ok(Math.abs(r.x - lay) < 1); assert.equal(piece.log.slice(n).filter((q) => q.what === 'laugh').length, 1); return { all: sim.t - t, lies, laughs }; };
  const a = wrong(), b = wrong(), c = wrong();
  assert.ok(Math.abs(a.lies - breath) < 0.1 && Math.abs(a.laughs - LEAN.laugh) < 0.1, JSON.stringify(a)); for (const q of [b, c]) { assert.ok(Math.abs(q.lies - breath / 2) < 0.1 && Math.abs(q.laughs - SHORT.laugh) < 0.1, JSON.stringify(q)); assert.ok(q.all < 4 && q.all < a.all - 1.5, JSON.stringify([a, q])); }
  put(sim, X - 150, F); unseen(sim, X); for (let k = 0; k < 30 * 9; k++) sim.frame({}); const d = wrong(); assert.ok(Math.abs(d.laughs - LEAN.laugh) < 0.1 && Math.abs(d.lies - breath) < 0.1, `in again: ${JSON.stringify(d)}`);
});

test('he can\'t wait for the laugh and leans on another one: it laughs now', () => {
  const { sim, off, lean, of } = brink(ROOMS_77[1]); off('little', 1); assert.ok(of('little').r.lost > 1.5);
  lean('big1', -1, () => of('big1').r.phase === 'think'); run(sim, { left: true }, () => of('little').r.phase === 'wake', 0.3);
});

test('nor on the same one again: it laughs, it is not pushed a second time, and both ways it is back where it lay before that one push; his thumb still on it from the push is no new lean', () => {
  const { sim, at, of, rest, E, all, lean } = brink(ROOMS_77[2]); lean('little', 1, () => at('little')[0] > 590); rest(); const r = of('little').r; assert.ok(r.lost > 1 && !E.keeps!.includes(all()), all());
  for (let k = 0; k < 12; k++) sim.frame({}); run(sim, R, () => r.phase === 'wake', 0.6); rest(); assert.deepEqual(at('little'), [520, 240]);
  const b = brink(ROOMS_77[2]); b.lean('little', 1, () => b.of('little').r.phase === 'bed' || b.of('little').r.phase === 'sleep' && b.at('little')[0] === 600); let held = 0;
  run(b.sim, R, () => { if (b.of('little').r.lost > 0) held++; return held > 30; }, 6); assert.equal(b.of('little').r.phase, 'sleep', 'the thumb he never lifted');
});

for (const s of ['normal', 'easy'] as const) test(`${s}: he asks for it again himself: out by the door he came in, and he stays out for one breath: the whole room is as it was. Not before that, however often he is carried out; not in the doorway, not while nothing is out of its place, never once it is done`, () => {
  const breath = s === 'easy' ? 2.5 : 2, { sim, piece, X, at, lean, off, of } = brink(STACK, s), out = () => put(sim, X - 130, F - 160), cam = (sim.e as unknown as { camera: { x: number; viewportWidth: number } }).camera,
    // (out there none of the room is on the screen: the next test has the picture)
    hold = (x: number, sec: number) => { for (let k = 0; k < Math.round(sec * 30); k++) { sim.p.x = x; cam.x = X - cam.viewportWidth - (x < X - 100 ? 2 : -200); sim.frame({}); } }, asleep = () => piece.stones.every((q) => q.r.phase === 'sleep');
  out(); hold(X - 130, 4); assert.ok(asleep());
  off('one', 1); off('two', 1); const lay = [at('one'), at('two')];
  put(sim, X - 70, F - 160); hold(X - 70, 4); assert.ok(asleep(), 'in the doorway, where a vine may hang');
  // (carried out by a thumb still down, and back at once, or nearly a breath later: three times, and all his work is there)
  for (const sec of [0.3, breath - 0.2, breath - 0.2]) { out(); hold(X - 130, sec); assert.ok(asleep(), `${sec} s out: too soon`); hold(X - 60, 0.1); }
  assert.deepEqual([at('one'), at('two')], lay);
  out(); hold(X - 130, breath + 0.1); assert.ok(of('one').r.phase === 'wake' && of('two').r.phase === 'wake', 'a whole breath: he asks for it'); run(sim, {}, asleep, 7); assert.deepEqual([at('one'), at('two')], [[360, 160], [200, 160]]);
  // (further than the next room off, it is the same)
  off('one', 1); put(sim, X + 40, F - 160); hold(X - 150, breath + 0.1); assert.equal(of('one').r.phase, 'wake'); run(sim, {}, asleep, 7);
  off('one', 1); off('two', 1); lean('little', 1, () => of('little').r.phase === 'in'); out(); hold(X - 130, breath + 1); assert.equal(of('one').r.phase, 'sleep');
});

/** he leans on q from d's back side for `sec` s: when it answered (s; NaN: never): it stirs, thinks, says no, opens an eye, shakes; and how long he had his shoulder to it */
const leansOn = (sim: RealPlay, piece: RollerPiece, q: RollerPiece['stones'][number], d: 1 | -1, sec = 1) => {
  const ph = q.r.phase, l0 = piece.log.length, p = sim.p, n0 = piece.lookOf(q).near; let t = NaN, touch = 0;
  for (let k = 0; k < sec * 30; k++) { sim.frame(d > 0 ? R : { left: true }); const side = d > 0 ? q.plat!.x - 19 : q.plat!.x + q.s.size + 19; if (Math.abs(p.x - side) < 3 && p.pushing) touch++; const l = piece.lookOf(q); if (!(t >= 0) && (q.r.phase !== ph || piece.log.length > l0 || Math.abs(l.rock) > 0.02 || Math.abs(l.near - n0) > 0.3)) t = (k + 1) / 30; }
  return { t, touch };
};
for (const s of ['normal', 'easy'] as const) test(`${s}: whichever stone he leans on, wherever it lies and from either side, it answers within half a second: in every room of 7-7, every arrangement; one that sleeps in its hollow too, till it is no wall any more (the way back from the giant: 5 s of nothing, DIRECT-62)`, () => {
  let n = 0;
  for (const room of HEAVY_ROOMS as ReadonlyArray<BrinkRoom & { keeps?: readonly string[] }>) {
    const cells = room.floors.flatMap((f) => { const out: string[] = []; for (let m = f[0] + 40; m < f[1]; m += 80) out.push(`${room.stones[0].little ? 'L' : 'S'}${m},${f[2]}`); return out; });
    for (const lay of new Set([room.stones.map((q) => `${q.little ? 'L' : 'S'}${q.mid},${q.up}`).join(' '), ...(room.keeps ?? cells)])) { const words = lay.split(' '), H = room.hollow, home = !!H && words.includes(`L${H[0]},${H[1] ?? 0}`);
      for (const age of home ? [0.9, 1.5] : [9]) for (let i = 0; i < words.length; i++) for (const d of [1, -1] as const) {
        const { sim, piece, X } = brink(room, s), F = piece.rows[0].edges!.base, big = piece.stones.filter((q) => !q.s.little), who = words.map((w) => { const [m, u] = w.slice(1).split(',').map(Number), q = w[0] === 'L' ? piece.stones.find((z) => z.s.little)! : big.shift()!; Object.assign(q.r, { x: X + m - q.s.size / 2, y: F - u - q.s.size, last: { x: X + m - q.s.size / 2, floor: F - u }, phase: home && w[0] === 'L' ? 'in' : 'sleep', t: age, dir: 1 }); return q; });
        const q = who[i], up = F - q.r.y - q.s.size, x = (d > 0 ? q.r.x : q.r.x + q.s.size) - d * 21, solid = sim.platforms.filter((z) => !z.broken && z.type === 'solid' && z !== q.plat);
        // (only where he can stand beside it)
        if (!solid.some((z) => Math.abs(z.y - F + up) < 6 && x > z.x - 10 && x < z.x + z.width + 10) || solid.some((z) => z.y < F - up - 8 && z.y + z.height > F - up - 50 && x + 19 > z.x + 3 && x - 19 < z.x + z.width - 3)) continue;
        put(sim, x, F - up); for (let k = 0; k < 4; k++) sim.frame({}); const a = leansOn(sim, piece, q, d, 0.7), say = `room ${room.n}, ${lay}, ${words[i]} ${d > 0 ? 'from the left' : 'from the right'}${home ? `, ${age} s home` : ''}`; assert.ok(a.touch > 10, `${say}: he is not at it`); assert.ok(a.t <= 0.5, `${say}: ${a.t}`); n++;
      } }
  }
  assert.ok(n > 150, `${n} looked at`);
});
for (const s of ['normal', 'easy'] as const) test(`${s}: up a slope it can't go: leaned on from below it says no at once, there where it lies, and never thinks about it (2 s of thinking, one frame of rolling, and again, for ever); from above it goes. And who runs by himself and waits at Pokey's feet opens his eyes to him`, () => {
  for (const gone of [false, true]) for (const at of gone ? [-900, -640, -500, -333, -290] : [260, 300, 400, 455, 600, 690]) for (const d of [-1, 1] as const) {
    const { sim, piece, X } = brink(ARMS_77, s), E = piece.rows[0].edges!, a = E.arms!, q = piece.stones[0], r = q.r, fy = (x: number) => (gone ? armsFloor(a, x, true) : slopeAt(E.slope!, x)), m = gone ? a.x + at : X + at, say = `${gone ? 'the way down' : 'the slope'} ${at}, ${d}`; if (gone) piece.ways[0].k = 1;
    Object.assign(r, { x: m - 26, y: fy(m) - 52, gone, phase: 'sleep', t: 5, last: { x: m - 26, floor: fy(m) } }); put(sim, m - d * 47, fy(m - d * 47));
    if (d > 0) { run(sim, R, () => r.loose, 0.5); continue; }
    const l = leansOn(sim, piece, q, -1, 4); assert.ok(l.t <= 0.5, `${say}: ${l.t}`); assert.ok(!piece.log.some((k) => k.what === 'lean' || k.what === 'go'), say); for (let k = 0; k < 12; k++) sim.frame({}); assert.ok(Math.abs(r.x + 26 - m) < 1 && r.phase === 'sleep', `${say}: ${r.x + 26 - m} ${r.phase}`); assert.equal(piece.log.filter((k) => k.what === 'no').length, 1, 'once to one shove');
  }
  const { sim, piece, X } = brink(RUN_ROOM, s), q = piece.stones[0], r = q.r, F1 = piece.rows[0].edges!.base; for (const d of [1, -1] as const) for (const pad of [{}, d > 0 ? R : { left: true }] as Pad[]) {
    Object.assign(r, { x: X + 400, y: F1 - 52, phase: 'roll', dir: -d, v: 0, turned: true, waits: undefined, rolled: r.rolled + 31 }); put(sim, X + 426 - d * 47, F1); let shut = 0; for (let k = 0; k < 45; k++) { sim.frame(pad); if (piece.lookOf(q).near < 0.8) shut++; } assert.ok(shut <= 12, `he waits with his eyes shut ${shut} frames of 45`); assert.ok(Math.abs(q.face) < 0.1, `his face is upright as he looks, ${q.face}`);
  }
});

for (const s of ['normal', 'easy'] as const) test(`${s}: a room never takes itself back while any of it is in the picture: Pokey a long way out by its door, ten seconds, and nothing moves; all of it off the screen for a breath, and it is as it was (READ-1 thought she had remembered wrongly)`, () => {
  for (const room of ROOMS_77) {
    const { sim, X, off, all, piece } = brink(room, s), w = room.way[0], id = room.stones.find((q) => q.mid === w.mid && q.up === w.up)!.id, cam = (sim.e as unknown as { camera: { x: number; viewportWidth: number } }).camera; off(id, w.to); run(sim, {}, () => piece.stones.every((q) => q.r.phase === 'sleep' || q.r.phase === 'in'), 9); const lay = all(), breath = s === 'easy' ? 2.5 : 2;
    if (piece.ways[0].k || piece.ways[0].t) continue;
    const hold = (out: number, right: number, sec: number) => { for (let k = 0; k < Math.round(sec * 30); k++) { Object.assign(sim.p, { x: X - out, y: F - 160, vx: 0, vy: 0 }); cam.x = X + right - cam.viewportWidth; sim.frame({}); } };
    hold(101, 200, 10); assert.deepEqual(all(), lay, `room ${room.n}: 100 px out`); hold(400, 2, 10); assert.deepEqual(all(), lay, `room ${room.n}: its last strip in the picture`);
    hold(400, -2, breath - 0.2); assert.ok(!piece.stones.some((q) => q.r.phase === 'wake'), `room ${room.n}: not yet a breath`); hold(400, 2, 0.1); hold(400, -2, breath - 0.2); assert.ok(!piece.stones.some((q) => q.r.phase === 'wake'), `room ${room.n}: seen again, the breath begins again`); hold(400, -2, 0.4); assert.ok(piece.stones.some((q) => q.r.phase === 'wake'), `room ${room.n}: off the screen for a breath`);
  }
});

for (const s of ['normal', 'easy'] as const) test(`${s}: a thumb still down off a ledge and out of the door, and he turns round: in no room is his work gone`, () => {
  for (const room of ROOMS_77) {
    const { sim, X, off, all, piece } = brink(room, s), w = room.way[0], id = room.stones.find((q) => q.mid === w.mid && q.up === w.up)!.id; off(id, w.to); const lay = all();
    put(sim, X + 20, F); run(sim, { left: true }, () => sim.p.x < X - 125, 3); for (let k = 0; k < 14; k++) sim.frame({ left: true }); run(sim, R, () => sim.p.x > X - 40, 3); for (let k = 0; k < 60; k++) sim.frame({});
    assert.equal(all(), lay, `room ${room.n}`); assert.ok(!piece.log.some((e) => e.what === 'laugh'));
  }
});

test('on a slope it gets away from his hands: he runs down past it and stands behind the hollow, and it sleeps there; not there, and it laughs at once', () => {
  for (const s of ['normal', 'easy'] as const) {
    const { sim, piece, X, lean, of, at } = brink(SLOPE, s), r = of('little').r;
    lean('little', 1, () => r.loose); const x = sim.p.x; run(sim, {}, () => r.x > X + 420, 4); assert.ok(sim.p.x - x < 60 && r.v <= EDGE.slide[s], 'it goes alone');
    assert.ok(Math.abs(r.y + 52 - slopeAt(piece.rows[0].edges!.slope!, r.x + 26)) < 2, 'on the slope');
    run(sim, {}, () => r.phase === 'wake', 6); run(sim, {}, () => r.phase === 'sleep', 6); assert.deepEqual(at('little'), [120, 160]);
    lean('little', 1, () => r.loose);
    sim.frame({ right: true, press: true, jump: true }); let air = 0;
    run(sim, { right: true, jump: true }, () => sim.p.grounded, 3); run(sim, R, () => { if (!sim.p.grounded) air++; return sim.p.x > X + 806; }, 4); assert.equal(air, 0, 'his feet stay on the slope');
    run(sim, {}, () => r.phase === 'in', 5); run(sim, {}, () => piece.ways[0].k >= 1, 4);
  }
});

for (const s of ['normal', 'easy'] as const) test(`${s}: it gets away from his hands, and he is flat on his nose, half a second, and on his feet again; a hop, and he is up at once; at the arms, never`, () => {
  assert.deepEqual([noseNow(-1), noseNow(0), noseNow(0.3), noseNow(NOSE.up)], [0, 0, 1, 0]);
  const play = (hop: boolean) => {
    const sim = chairToy(BRINK_TOY, () => brinkRooms([SLOPE]), s), piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'roller') as unknown as RollerPiece, X = piece.rows[0].edges!.bounds[0], r = piece.stones[0].r;
    put(sim, X + 60, piece.rows[0].edges!.base - 160); run(sim, R, () => r.phase === 'roll', 4); assert.ok(!(piece.nose.t >= 0)); run(sim, R, () => r.loose, 4); assert.equal(piece.nose.t, 0);
    const t0 = sim.t, x0 = sim.p.x; let low = 0; while (piece.nose.t >= 0 && sim.t - t0 < 2) { sim.frame(hop && sim.t - t0 > 0.25 ? { right: true, jump: true, press: sim.t - t0 < 0.3 } : R); low = Math.max(low, noseNow(piece.nose.t)); }
    return { took: sim.t - t0, far: sim.p.x - x0, low };
  };
  const lies = play(false), hops = play(true);
  assert.equal(lies.low, 1); assert.ok(Math.abs(lies.took - NOSE.up) < 0.06, `${lies.took}`); assert.ok(lies.far > 0 && lies.far < 60, `he slides: ${lies.far} px`); assert.ok(hops.took < 0.4, `${hops.took}`);
});

test('running down a slope, creeping or running up it, his feet never leave it; a jump off it is a jump', () => {
  for (const [from, pad] of [[200, R], [735, { left: true }]] as const) {
    const { sim, X, of } = brink(SLOPE); of('little').r.x = X + 2000; put(sim, X + from, F - (from < 300 ? 160 : 0)); let on = 0;
    for (let k = 0; k < 80; k++) { sim.frame(pad); const x = sim.p.x - X; if (x > 235 && x < 725) { on++; assert.ok(sim.p.grounded, `in the air at ${Math.round(x)}`); assert.ok(Math.abs(sim.p.y - slopeAt(brink(SLOPE).E.slope!, sim.p.x)) < 4); } }
    assert.ok(on > 40);
  }
  // (a thumb that comes and goes: slower, and never stuck)
  for (const n of [2, 3, 4]) {
    const { sim, X, of } = brink(SLOPE); of('little').r.x = X + 2000; put(sim, X + 200, F - 160);
    for (let k = 0; k < 400 * n && sim.p.x < X + 740; k++) { sim.frame(k % n ? {} : R); assert.ok(sim.p.grounded); } assert.ok(sim.p.x > X + 700, `one frame in ${n}: stuck at ${Math.round(sim.p.x - X)}`);
    const m = brink(SLOPE); m.of('little').r.x = m.X + 2000; put(m.sim, m.X + 200, F - 160);
    for (let k = 0; k < 400 * n && m.sim.p.x < m.X + 740; k++) { m.sim.frame(k % (n + 1) ? R : {}); assert.ok(m.sim.p.grounded); } assert.ok(m.sim.p.x > m.X + 700, `all but one frame in ${n + 1}`);
  }
  const { sim, X } = brink(SLOPE); put(sim, X + 480, F - 80); for (let k = 0; k < 3; k++) sim.frame({}); sim.frame({ press: true, jump: true }); let top = 0; for (let k = 0; k < 12; k++) { sim.frame({ jump: true }); top = Math.max(top, F - 80 - sim.p.y); } assert.ok(top > 85, `${top}`);
});

test('nobody jumps over a wall that stands: a restless one who jumps twice, and holds on and glides, off ledges, vines, stones and their backs, in every room; and never into a stone, and the stones lie where the rules say (DIRECT-62: the walls were 290 high, every room but the last could be skipped)', () => {
  for (const room of [HAND_77, ...BRINK_ROOMS, RUN_ROOM]) for (const s of ['normal', 'easy'] as const) for (const seed of [1, 2]) {
    const sim = chairToy(BRINK_TOY, () => brinkRooms([room]), s), piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'roller') as unknown as RollerPiece, E = piece.rows[0].edges!, [X, end] = E.bounds, say = `room ${room.n}, ${s}, ${seed}`, p = sim.p;
    let r = seed * 7919 + 13, d = 1, hold = 0, again = 0, inside = 0, top = 0, k = 0, glides = 0, glided: [number, number] | undefined; const rnd = () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0) / 4294967296;
    for (; k < 60 / DT && !piece.ways[0].k; k++) {
      if (p.x < X - 60) d = 1; else if (p.x > end - 30 && rnd() < 0.05 || rnd() < 0.012) d = -d;
      const free = p.grounded || p.climbing, jump = free ? rnd() < 0.05 : again > 0 && --again === 0; if (jump) { hold = rnd() < 0.3 ? 60 : 5 + Math.floor(rnd() * 14); if (free) again = 6 + Math.floor(rnd() * 20); }
      sim.frame({ ...(d > 0 ? { right: true } : { left: true }), ...(p.climbing && rnd() < 0.97 ? { up: true, left: false, right: false } : {}), ...(hold-- > 0 ? { jump: true } : {}), ...(jump ? { press: true } : {}) });
      if (!p.grounded && !p.climbing && Math.abs(p.vy - (glided?.[1] ?? NaN)) < 1 && p.vy > 0) glides++; glided = [k, p.vy];
      top = Math.max(top, E.base - p.y); assert.ok(p.x < end + 26, `${say}: over the wall after ${sim.t.toFixed(1)} s, at ${Math.round(E.base - p.y)}`);
      // (one that lies there. One in mid-fall, or on its way home, is no wall to him, and a vine hangs before them)
      const deep = !p.climbing && piece.stones.some((q) => (q.r.phase === 'sleep' || q.r.phase === 'think') && !q.plat!.broken && q.plat!.height >= 50 && p.y > q.r.y + 8 && p.y - p.height + 14 < q.r.y + q.s.size && p.x + 19 > q.plat!.x + 8 && p.x - 19 < q.plat!.x + q.s.size - 8); inside = deep ? inside + 1 : 0; assert.ok(inside < 4, `${say}: in a stone at ${sim.t.toFixed(1)} s, ${Math.round(p.x - X)},${Math.round(E.base - p.y)}`);
    }
    assert.ok(glides > 20 || k < 300, `${say}: he never glided`);
    const wall = piece.rows[0].gate!; assert.ok(top + 30 < E.base - wall.floor + wall.h, `${say}: he came ${Math.round(top)} high, the wall is ${wall.h}`);
    // (he stops: whatever is still wrong is put right)
    if (!piece.ways[0].k && room.keeps) { p.x = X - 60; p.y = E.base - room.enter; run(sim, {}, () => piece.stones.every((q) => q.r.phase === 'sleep' && !(q.r.lost >= 0)) || piece.ways[0].k > 0, 20); assert.ok(piece.ways[0].k > 0 || room.keeps.includes(lies(E, piece.stones)), `${say}: ${lies(E, piece.stones)}`); }
  }
});

test('one hop short over a hole: the wall at its far edge, or the stone that lies there, is still a wall; and up through a thin ledge from below, the stone on it stops him (he walked on through all three)', () => {
  // (DIRECT-54's own room 4, before it was the little one's run: the one with a hole at the wall's foot)
  const HOLE: (typeof BRINK_ROOMS)[number] = { n: 'hole', w: 640, floors: [[560, 640, -80], [0, 560, 0], [80, 320, 240, 40], [320, 560, 480, 40]], stones: [{ id: 'little', mid: 440, up: 480, size: 52, little: true }], hollow: [200, 0], vines: [[56, 240, 0], [296, 480, 240]], enter: 0, out: 0 };
  const at = (n: number, s: 'normal' | 'easy') => { const sim = chairToy(BRINK_TOY, () => brinkRooms([n === 3 ? HOLE : BRINK_ROOMS[n]]), s), piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'roller') as unknown as RollerPiece, [X, end] = piece.rows[0].edges!.bounds; return { sim, piece, X, end, F: piece.rows[0].edges!.base }; };
  for (const s of ['normal', 'easy'] as const) {
    // (HOLE: it ends at the wall's foot; room 2: at the big one)
    // (he comes down short of the edge, from a ledge or a vine: the landing help draws him in over it, 4 px too far, for one frame)
    for (const [n, edge] of [[3, 640], [1, 400]]) for (let x = 24; x < 62; x += 3) for (let up = 12; up < 60; up += 6) for (const vy of [250, 600, 950]) {
      const { sim, X, F } = at(n, s); sim.frame({}); put(sim, X + edge - x, F - up); Object.assign(sim.p, { grounded: false, vx: 285, vy });
      for (let k = 0; k < 14; k++) { sim.frame(R); assert.ok(sim.p.x <= X + edge - 19 + 5, `room ${n + 1}, ${s}, ${x} short, ${up} up, ${vy}: he is at ${Math.round(sim.p.x - X)},${Math.round(F - sim.p.y)}`); }
    }
    // (down over its shoulder, a few px past its side: he slid down inside its face, and stood in it)
    for (const d of [-1, 1]) for (let x = 28; x < 45; x += 2) for (const vy of [200, 600]) for (const pad of [{}, { right: true }, { left: true }]) {
      const { sim, piece } = at(0, s), q = piece.stones[0]; sim.frame({}); put(sim, q.r.x + 26 + d * x, q.r.y - 70); Object.assign(sim.p, { grounded: false, vy });
      for (let k = 0; k < 30; k++) sim.frame(pad); const p = sim.p, off = Math.abs(p.x - q.r.x - 26); assert.ok(q.r.phase !== 'sleep' || p.y <= q.r.y + 2 || off >= 26 + 19 - 3 || p.y > q.r.y + 60, `${s}: ${d * x} off its middle, ${vy}, ${JSON.stringify(pad)}: he stands in it, ${off.toFixed(0)}`);
    }
    // (room 1: the little one on the ledge over him)
    for (let x = 250; x < 470; x += 10) for (const d of [-1, 0, 1]) for (const again of [8, 12, 16]) {
      const { sim, piece, X } = at(0, s), q = piece.stones[0]; put(sim, X + x, 1000 - 60); sim.p.grounded = false;
      for (let k = 0; k < 40; k++) { sim.frame({ jump: k < again + 14 && k !== again - 1, press: k === 0 || k === again, ...(d < 0 ? { left: true } : d > 0 ? { right: true } : {}) }); const p = sim.p; assert.ok(!(Math.abs(p.x - q.r.x - 26) < 26 + 19 - 6 && p.y > q.r.y + 8 && p.y - p.height + 14 < q.r.y + 52), `room 1, ${s}, from ${x}: in the stone, ${Math.round(p.x - X)},${Math.round(1000 - p.y)}`); }
    }
  }
});

test('he is between it and the wall as it comes to rest there: no room for him, it lifts him on to its back; he was put through the wall', () => {
  for (const s of ['normal', 'easy'] as const) for (let off = 24; off < 60; off += 4) {
    const sim = chairToy(BRINK_TOY, () => brinkRooms([{ ...BRINK_ROOMS[0], floors: [[0, 640, 0]], stones: [{ id: 'little', mid: 520, up: 0, size: 52, little: true }], keeps: undefined, next: undefined }]), s), piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'roller') as unknown as RollerPiece, [X, end] = piece.rows[0].edges!.bounds, r = piece.stones[0].r;
    put(sim, X + 460, 1000); run(sim, R, () => r.x + 26 - X > 566, 9); put(sim, Math.min(end - 19, r.x + 26 + off), 1000);
    for (let k = 0; k < 60; k++) { sim.frame({}); assert.ok(sim.p.x <= end - 19 + 0.5, `${s}, ${off}: he is at ${Math.round(sim.p.x - X)}`); }
    const p = sim.p; assert.ok(p.y <= r.y + 2 || Math.abs(p.x - r.x - 26) >= 26 + 19 - 6, `${s}, ${off}: he is left in it, ${Math.round(p.x - r.x - 26)}, ${Math.round(1000 - p.y)}`);
  }
});

for (const s of ['normal', 'easy'] as const) test(`${s}: the little one's run: one lean a floor and he rolls on without him, over the edge, lies where he falls; three leans and he is home; there he looks up, 0.8 s, before the long breath; both are in the picture`, () => {
  const sim = chairToy(BRINK_TOY, () => brinkRooms([RUN_ROOM]), s), piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'roller') as unknown as RollerPiece, r = piece.stones[0].r, st = piece.stones[0].s, E = piece.rows[0].edges!, X = E.bounds[0], at = () => lies(E, piece.stones);
  const lean = (x: number, up: number, d: number) => { put(sim, X + x, E.base - up); run(sim, d > 0 ? { right: true } : { left: true }, () => r.phase === 'roll', 4); run(sim, {}, () => r.phase === 'sleep' || r.phase === 'in', 9); };
  // (his way, and off the top the other way: every edge leads home)
  lean(490, 480, -1); assert.equal(at(), 'L280,240'); lean(230, 240, 1); assert.equal(at(), 'L360,0'); lean(410, 0, -1); assert.equal(r.phase, 'in'); assert.equal(at(), 'L40,0');
  const wall = run(sim, {}, () => piece.ways[0].k > 0, 5), down = run(sim, {}, () => piece.ways[0].k >= 1, 5); assert.ok(Math.abs(wall - NAP.turn - NAP.looks - NAP.in) < 0.1, `${wall}`); assert.ok(Math.abs(down - NAP.out) < 0.1);
  assert.deepEqual([0.4, 1.2, 1.6].map((t) => Math.round(lookNow(t))), [0, 1, 0]); assert.deepEqual([napTime(0.5, true), napTime(1.2, true), napTime(2, true), napTime(1.2, false)], [0.5, NAP.turn, 2 - NAP.looks, 1.2]);
  const v = runView(r, st, sim.p, X + 80, 640, [E.view[0], E.view[1]]); assert.ok(v.x0 < r.x && v.x1 > sim.p.x + 19 && v.x1 - v.x0 === 640, 'he looks up, and both are in the picture'); assert.ok(v.y0 > E.base - 300, 'and it has come down with them');
  const b = chairToy(BRINK_TOY, () => brinkRooms([RUN_ROOM]), s), q = (b.e.pieces as Array<{ kind: string }>).find((z) => z.kind === 'roller') as unknown as RollerPiece, z = q.stones[0].r;
  put(b, X + 390, E.base - 480); run(b, R, () => z.phase === 'roll', 4); run(b, {}, () => z.phase === 'sleep', 9); assert.equal(lies(E, q.stones), 'L600,0');
  // (Pokey stands in his way: he waits against his feet, and is off again as Pokey hops out of it; never through him)
  put(b, X + 650, E.base); run(b, { left: true }, () => z.phase === 'roll', 4); put(b, X + 300, E.base); for (let k = 0; k < 90; k++) b.frame({}); assert.equal(z.phase, 'roll'); assert.ok(Math.abs(z.x - b.p.x - 19) < 3, `${z.x - b.p.x}`); const x = z.x; for (let k = 0; k < 12; k++) b.frame({}); assert.equal(z.x, x);
  put(b, X + 500, E.base); run(b, {}, () => z.phase === 'in', 5);
  // (leaned the wrong way on the ground: the far wall turns him round, once, and he rolls home past where he lay, waiting at Pokey's feet till Pokey is out of his way. Nobody laughs)
  const e = chairToy(BRINK_TOY, () => brinkRooms([RUN_ROOM]), s), ep = (e.e.pieces as Array<{ kind: string }>).find((k) => k.kind === 'roller') as unknown as RollerPiece, er = ep.stones[0].r;
  put(e, X + 390, E.base - 480); run(e, R, () => er.phase === 'roll', 4); run(e, {}, () => er.phase === 'sleep', 9); put(e, X + 550, E.base); run(e, R, () => er.phase === 'roll', 4); run(e, {}, () => ep.log.some((k) => k.what === 'turn'), 4); assert.ok(er.x + 52 > X + 718);
  for (let k = 0; k < 75; k++) e.frame({}); assert.equal(er.phase, 'roll'); assert.ok(Math.abs(er.x - e.p.x - 19) < 3, 'at his feet'); put(e, X + 600, E.base - 200); e.p.grounded = false; run(e, {}, () => er.phase === 'in', 9); assert.equal(lies(E, ep.stones), 'L40,0');
  assert.deepEqual(ep.log.filter((k) => k.what === 'turn' || k.what === 'laugh').map((k) => k.what), ['turn']);
  assert.deepEqual(pushed(RUN_ROOM, [{ mid: 360, up: 0, size: 52 }], 0, 1), { stones: [{ mid: 40, up: 0, size: 52 }], won: true, undone: false });
  // (under the edge he is about to fall from: he waits up there)
  const c = chairToy(BRINK_TOY, () => brinkRooms([RUN_ROOM]), s), w = (c.e.pieces as Array<{ kind: string }>).find((k) => k.kind === 'roller') as unknown as RollerPiece, u = w.stones[0].r;
  put(c, X + 490, E.base - 480); run(c, { left: true }, () => u.phase === 'roll', 4); put(c, X + 280, E.base - 240); for (let k = 0; k < 90; k++) c.frame({}); assert.ok(Math.abs(E.base - u.y - 52 - 480) < 1, 'he fell on him'); put(c, X + 180, E.base - 240); run(c, {}, () => u.phase === 'sleep', 5); assert.equal(lies(E, w.stones), 'L280,240');
});

for (const s of ['normal', 'easy'] as const) test(`${s}: where he runs by himself, his wait at Pokey's feet always ends, wherever Pokey stands and whatever the thumb does: a breath, and he hops over him and rolls on (both waited for ever, 113 of 240 plays: ENG-BOTS2)`, () => {
  const breath = s === 'easy' ? 2.5 : 2, pads: Array<[string, (t: number, dx: number) => Pad]> = [['no thumb', () => ({})], ['a thumb against him', () => ({ right: true })], ['a thumb away', () => ({ left: true })], ['to and fro', (t) => (Math.floor(t * 3) % 2 ? { right: true } : { left: true })], ['ducking', () => ({ down: true })], ['leaning on him wherever he goes', (_t, dx) => (dx > 0 ? { right: true } : { left: true })], ['backing off before him', (_t, dx) => (dx > 0 ? { left: true } : { right: true })]];
  const inside = (p: { x: number; y: number }, r: { x: number; y: number }) => Math.abs(p.x - r.x - 26) < 26 + 19 - 5 && p.y > r.y + 8 && p.y < r.y + 60;
  // (on the ground: he comes back from the far wall; Pokey anywhere on his way, the hollow and the left end too)
  for (const [what, pad] of pads) for (const at of [560, 470, 380, 250, 120, 66, 40, 22]) {
    const sim = chairToy(BRINK_TOY, () => brinkRooms([RUN_ROOM]), s), piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'roller') as unknown as RollerPiece, r = piece.stones[0].r, E = piece.rows[0].edges!, X = E.bounds[0], say = `${what}, Pokey at ${at}`;
    put(sim, X + 390, E.base - 480); run(sim, R, () => r.phase === 'roll', 4); run(sim, {}, () => r.phase === 'sleep', 9); put(sim, X + 550, E.base); run(sim, R, () => r.phase === 'roll', 4); run(sim, {}, () => piece.log.some((k) => k.what === 'turn'), 4); put(sim, X + at, E.base);
    let held = 0, most = 0, deep = 0, stands = 0; const t0 = sim.t, x0 = sim.p.x; while ((r.phase as string) !== 'in' && sim.t - t0 < 25) { sim.frame(pad(sim.t, r.x + 26 - sim.p.x)); held = r.phase === 'roll' && r.v === 0 ? held + DT : 0; most = Math.max(most, held); deep = (r.phase === 'roll' || r.phase === 'in') && inside(sim.p, r) ? deep + 1 : 0; assert.ok(deep < 8, `${say}: Pokey is in him`); if (r.phase === 'home' && r.x === r.home.x) stands++; }
    assert.ok(stands < 2, `${say}: he lands, and Pokey is still where he lands, ${stands} frames`);
    assert.equal(r.phase as string, 'in', `${say}: not home after 25 s, he ${r.phase} at ${Math.round(r.x + 26 - X)}, Pokey at ${Math.round(sim.p.x - X)}`); assert.ok(most <= breath + 0.1, `${say}: he waited ${most.toFixed(1)} s`); assert.ok(!piece.log.some((k) => k.what === 'laugh'), say);
    if (what === 'no thumb' && at >= 120) { assert.ok(most > breath - 0.1, `${say}: a whole breath, ${most.toFixed(2)}`); assert.ok(Math.abs(sim.p.x - x0) < 1, `${say}: Pokey is not moved`); }
    assert.ok((pad(0, 1).left || pad(0, -1).left || sim.p.x > X - 60) && sim.p.x < E.bounds[1] - 18, `${say}: Pokey at ${Math.round(sim.p.x - X)}`);
  }
  // (up on the ledges: Pokey in his way there, or under the edge he has to fall from)
  for (const [what, pad] of pads) for (const [from, up, d, px, py, land] of [[490, 480, -1, 370, 480, 'L280,240'], [490, 480, -1, 335, 480, 'L280,240'], [490, 480, -1, 280, 240, 'L280,240'], [230, 240, 1, 312, 240, 'L360,0'], [230, 240, 1, 360, 0, 'L360,0'], [390, 480, 1, 520, 480, 'L600,0']] as const) {
    const sim = chairToy(BRINK_TOY, () => brinkRooms([RUN_ROOM]), s), piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'roller') as unknown as RollerPiece, r = piece.stones[0].r, E = piece.rows[0].edges!, X = E.bounds[0], say = `${what}, from ${from},${up}, Pokey at ${px},${py}`;
    if (up === 240) { put(sim, X + 490, E.base - 480); run(sim, { left: true }, () => r.phase === 'roll', 4); run(sim, {}, () => r.phase === 'sleep', 9); }
    put(sim, X + from, E.base - up); run(sim, d > 0 ? R : { left: true }, () => r.phase === 'roll', 4); put(sim, X + px, E.base - py);
    const t0 = sim.t; let near = 0, most = 0, back = 0, x = r.x; while (!(r.phase === 'sleep' || r.phase === 'in') && sim.t - t0 < 20) { sim.frame(pad(sim.t, r.x + 26 - sim.p.x)); near = r.phase === 'roll' && Math.abs(r.x - x) < 1 ? near + DT : 0; most = Math.max(most, near); if (r.phase === 'roll') back = Math.max(back, (x - r.x) * r.dir); x = r.x; }
    assert.ok(most <= breath + 0.4, `${say}: he waited ${most.toFixed(1)} s`); assert.ok(back < 0.5, `${say}: he twitches as he waits, ${back.toFixed(1)} px`); if (what === 'no thumb' && px !== 520) assert.ok(most > breath - 0.25, `${say}: a whole breath, ${most.toFixed(2)}`); assert.ok((r.phase as string) === 'sleep' || (r.phase as string) === 'in', `${say}: still ${r.phase} after 20 s`); if (what === 'no thumb') assert.equal(lies(E, piece.stones), land, say);
  }
});

test('caught half way down it sleeps against his feet, and is off again when he steps aside', () => {
  const { sim, X, lean, of } = brink(SLOPE), r = of('little').r, slope = SLOPE.slope!;
  lean('little', 1, () => r.loose); put(sim, X + 500, F - (slope[2] + ((slope[3] - slope[2]) * (500 - slope[0])) / (slope[1] - slope[0])));
  run(sim, {}, () => r.phase === 'sleep', 4); const x = r.x; for (let k = 0; k < 40; k++) sim.frame({}); assert.equal(r.x, x);
  put(sim, X + 100, F - 160); run(sim, {}, () => r.x > x + 60, 3);
});

for (const s of ['normal', 'easy'] as const) test(`${s}: big ones only (7-7's rest): he leans it to the shelf and gets up by its back; nobody laughs at him wherever it lies; no wall, no hollow; out on the left for a breath, it lies as it did; without it he can't get up`, () => {
  const sim = chairToy(BRINK_TOY, () => brinkRooms([BIG_ROOM]), s), piece = (sim.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'roller') as unknown as RollerPiece, X = piece.rows[0].edges!.bounds[0], F = piece.rows[0].edges!.base, big = piece.stones[0], mid = () => Math.round(big.r.x + 40 - X), up = () => Math.round(F - sim.p.y);
  const rest = (n = 60) => { for (let k = 0; k < n; k++) sim.frame({}); }, leap = (again: number) => { for (let k = 0; k < 70; k++) sim.frame({ jump: k < again + 14 && k !== again - 1, press: k === 0 || k === again, left: k > 12 && sim.p.x > X + 40 }); };
  assert.equal(piece.rows[0].hollow, undefined); assert.equal(piece.rows[0].gateId, undefined);
  for (const again of [8, 10, 12, 14, 16, 18]) { put(sim, X + 120, F); leap(again); assert.equal(up(), 0, `from the floor he does not get up there, jumping twice (${again})`); }
  // (the whole width of the room, both ways: to its right end, and back to the shelf)
  put(sim, X + 290, F); run(sim, R, () => mid() > 590, 14); rest(); assert.equal(mid(), 600);
  put(sim, X + 290, F); rest(5); assert.ok(piece.log.every((q) => q.what !== 'laugh'));
  put(sim, X - 160, F); unseen(sim, X); run(sim, {}, () => mid() === 360 && big.r.phase === 'sleep', 8); // (he left, and it lies as it did)
  put(sim, X + 430, F); run(sim, { left: true }, () => mid() < 124, 14); rest(90); assert.equal(mid(), 120); assert.equal(big.r.phase, 'sleep'); rest(120); assert.equal(piece.log.filter((q) => q.what === 'laugh').length, 1, 'only as it went back, when he had left');
  put(sim, X + 130, F - 80); rest(6); leap(11); assert.equal(up(), 230, 'by its back');
});

test('a room with edges laid wrong is refused, in words', () => {
  const bad = (r: BrinkRoom, want: RegExp) => { const b = brinkRooms([r]).beats[0]; assert.match(rollerFaults(b.rollers![0], b.floors!).join('; '), want); };
  for (const r of [STACK, ...BRINK_ROOMS]) { const b = brinkRooms([r]).beats[0]; assert.deepEqual(rollerFaults(b.rollers![0], b.floors!), []); }
  bad({ ...STACK, keeps: ['L40,160 S200,160 S440,160'] }, /it would laugh at once/);
  bad({ ...STACK, stones: [tiny(40, 160), big('b', 210, 160)] }, /not lie in the middle of a cell/);
  const low = ROOMS_77[5]; bad({ ...low, floors: low.floors.map((f) => (f[3] ? [f[0], f[1], 130, 40] as const : f)), stones: low.stones.map((q) => (q.up === 240 ? { ...q, up: 130 } : q)), keeps: undefined }, /no room for him behind it/);
  bad({ ...SLOPE, slope: [200, 720, 200, 0] }, /no floor at its top/);
  { const b = brinkRooms([SLOPE]).beats[0]; assert.match(rollerFaults(b.rollers![0], b.floors!.map((f) => ({ ...f, thin: undefined }))).join('; '), /must be thin/); }
  // (big ones only: nothing that belongs to a little one)
  const only = (more: object) => ({ ...BIG_ROOM, ...more }) as BrinkRoom, faults = (r: BrinkRoom, more: Partial<RollerRow> = {}) => { const b = brinkRooms([r]).beats[0]; return rollerFaults({ ...b.rollers![0], ...more }, b.floors!).join('; '); };
  assert.equal(faults(only({})), ''); assert.match(faults(only({ stones: [tiny(360, 0)] })), /a little one: it has a hollow/); assert.match(faults(only({ keeps: ['S360,0'] })), /big ones only/); assert.match(faults(only({}), { gate: { x: 900, w: 26, floor: 1000, h: 290 } }), /big ones only/);
});
