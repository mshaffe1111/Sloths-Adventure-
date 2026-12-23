/** HE LEANS, AND THE ROW GOES (roller.ts, pieces/rollerPiece.ts, direct/leanHarness.ts; ENG-W6HERD): the rule, played on the real engine. */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { DT, type Pad, type RealPlay } from './realPlay.ts';
import { CATCH_ROOMS, catchToyLayout, LEAN_ROW as T, leanToyLayout, roomX } from './direct/leanHarness.ts';
import { CATCH, LEAN, givesNow, leanBreath, leanFace, newRollerRun, rollerFaults, rollerLook, type RollerRow } from './roller.ts';
import { breathNow } from './faceStone.ts';
import { leanSim, playCatch, playLean } from '../../tools/difficulty/leanHand.ts';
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
