/** 8-7's first half (sleepGround.ts; a gray toy, ENG-W6HERD), with no engine: turned they trot home, they wait at a gap till he hangs there, a fall costs its time, and the stump */
import assert from 'node:assert/strict';
import test from 'node:test';
import { GroundWalk } from './sleepGround.ts';
import type { Him, SleepRow, Stray } from './sleepwalk.ts';

const DT = 1 / 30, away: Him = { x: -9999, y: 0, vx: 0, vy: 0, grounded: true }, hang: Him = { x: 458, y: 6, vx: 0, vy: 90, grounded: false };
const box = (x0: number, x1: number) => ({ x0, x1, y: 0, bottom: 500 }), at = (x: number, vx = 0): Him => ({ x, y: 0, vx, vy: 0, grounded: true });
const land = (...strays: Stray[]): SleepRow => ({ boxes: [box(0, 400), box(516, 1400)], gaps: [{ x0: 400, x1: 516, y: 0 }], dens: [], nest: { x: 100, y: 0 }, enough: strays.length, ground: { home: { x: 100, y: 0 }, strays } });
const run = (r: GroundWalk, secs: number, him: Him) => { for (let t = 0; t < secs; t += DT) r.step(DT, him); }, count = (r: GroundWalk, what: string) => r.log.filter((e) => e.what === what).length;

test('it butts against its stone till he touches it; then it trots to the gap and sleeps there till he hangs in it, and on home', () => {
  const r = new GroundWalk(land({ x: 900, y: 0, does: 'butts' })); run(r, 5, away); assert.equal(r.walkers[0].how, 'lost');
  run(r, 0.2, at(880)); assert.equal(r.found, 1); run(r, 8, away); assert.equal(r.walkers[0].how, 'waits'); assert.ok(r.walkers[0].x >= 516); assert.equal(count(r, 'falls'), 0);
  r.take(0, hang); run(r, 6, hang); assert.equal(r.home, 1); assert.ok(!r.done, 'he is not home yet'); r.leave(); run(r, 0.2, at(200)); assert.ok(r.done);
});
test('it makes for the water, wavers there, turns and comes again: it never steps in, found or not; and wherever he touches it, it turns for home', () => {
  const edge: SleepRow = { ...land({ x: 900, y: 0, does: 'strays' }), boxes: [box(0, 400), box(516, 1100)] };
  const r = new GroundWalk(edge); run(r, 0.1, at(700)); let far = 0, turns = 0, d = 1; for (let t = 0; t < 30; t += DT) { r.step(DT, at(600)); const w = r.walkers[0]; far = Math.max(far, w.x); if (w.dir !== d) { turns++; d = w.dir; } } assert.equal(count(r, 'falls'), 0); assert.ok(far > 1080 && far <= 1100); assert.ok(turns >= 4); assert.equal(r.found, 0);
  for (const [from, vx] of [[-10, 285], [30, 0], [10, -285]] as const) { const q = new GroundWalk(edge); run(q, 1.5, at(700)); run(q, 0.1, at(q.walkers[0].x + from, vx)); assert.equal(q.found, 1); run(q, 8, away); assert.equal(q.walkers[0].how, 'waits'); assert.equal(count(q, 'falls'), 0); }
});
test('he lets go with one on him: it falls, comes back on a leaf to the side it came from, and waits again', () => {
  const r = new GroundWalk(land({ x: 700, y: 0, does: 'butts' })); run(r, 0.2, at(690)); run(r, 4, away); r.take(0, hang); while (r.walkers[0].how !== 'walks' || r.walkers[0].x > 500) r.step(DT, hang); r.leave(); run(r, 4, away);
  assert.equal(count(r, 'falls'), 1); assert.equal(r.walkers[0].how, 'waits'); assert.ok(r.walkers[0].x > 516);
});
test('on its way home it cannot pass the stump: round it goes, once, till he turns it again', () => {
  const r = new GroundWalk(land({ x: 800, y: 0, does: 'rounds', r: 58 }, { x: 1100, y: 0, does: 'butts', falls: 0 })); run(r, 0.2, at(1090)); run(r, 6, away);
  assert.equal(r.walkers[1].how, 'lost'); assert.ok(Math.abs(r.walkers[1].x - 800) <= 58.1); assert.equal(r.found, 1); run(r, 6, at(800)); assert.equal(r.found, 2); run(r, 6, away); assert.deepEqual(r.walkers.map((w) => w.how), ['waits', 'waits']);
});
test('at the last gap the last of them lies down on him: there it sleeps till he rolls over homeward with it; the others just cross', () => {
  const row = land({ x: 700, y: 0, does: 'butts' }, { x: 900, y: 0, does: 'butts' }); row.ground!.dozes = 0;
  const start = () => { const r = new GroundWalk(row); run(r, 0.2, at(690)); run(r, 0.2, at(890)); run(r, 4, away); r.take(0, hang); run(r, 12, hang); assert.equal(r.home, 1); assert.equal(r.dozer, r.walkers[1]); assert.equal(count(r, 'dozes'), 1); assert.equal(count(r, 'falls'), 0); return r; };
  const r = start(); r.tip(-1); r.leave(); assert.equal(r.rolls, r.walkers[1], 'he holds it'); run(r, 5, at(300)); /* (he has come down on the home side) */ assert.equal(r.home, 2); assert.equal(count(r, 'falls'), 0);
  // (he lets go of it, or rolls the wrong way: a leaf, and this time it walks across)
  const q = start(); q.tip(1); q.leave(); run(q, 4, away); assert.equal(count(q, 'falls'), 1); assert.equal(q.walkers[1].how, 'waits'); q.take(0, hang); run(q, 6, hang); assert.equal(q.home, 2); assert.equal(count(q, 'dozes'), 1);
});
test('one he has not found goes over him the wrong way; he lets go of it: a leaf brings it back, and he can turn it on its leaf', () => {
  const odd: SleepRow = { ...land({ x: 300, y: 0, does: 'strays', near: 700 }) }, r = new GroundWalk(odd); r.take(0, hang); while (r.walkers[0].x < 460) r.step(DT, hang); assert.equal(count(r, 'falls'), 0); r.leave(); run(r, 0.2, away); assert.equal(count(r, 'falls'), 1);
  while (r.walkers[0].how !== 'floats') r.step(DT, away); run(r, 2.2, at(300)); assert.equal(r.found, 1); assert.equal(count(r, 'falls'), 1);
});
test('so many are with him: one that falls off him, or goes round the stump again, is not', () => {
  const r = new GroundWalk(land({ x: 700, y: 0, does: 'butts' }, { x: 900, y: 0, does: 'butts' })); run(r, 0.2, at(690)); assert.equal(r.with, 1); run(r, 0.2, at(890)); assert.equal(r.with, 2); run(r, 4, away); r.take(0, hang); while (r.over().length < 1 || r.over()[0].x > 480) r.step(DT, hang); r.leave(); run(r, 0.1, away); assert.ok(r.with < 2); run(r, 5, away); assert.equal(r.with, 2);
});
test('one he let go of before he had found it: it is as lost as before, and stands where the leaf set it down till he is near; then it walks to the edge, and does not step in', () => {
  const r = new GroundWalk(land({ x: 300, y: 0, does: 'strays', near: 260 })); r.take(0, hang); while (r.walkers[0].x < 460) r.step(DT, hang); r.leave(); run(r, 3.2, at(900)); assert.equal(count(r, 'falls'), 1); assert.equal(r.walkers[0].how, 'lost'); assert.equal(r.found, 0);
  run(r, 20, at(900)); assert.equal(r.walkers[0].x, 300, 'he is far off: it waits'); run(r, 0.6, at(520)); assert.ok(r.walkers[0].x > 310, 'he is near: it goes'); run(r, 15, at(520)); assert.equal(count(r, 'falls'), 1); assert.ok(r.walkers[0].x <= 400);
});
