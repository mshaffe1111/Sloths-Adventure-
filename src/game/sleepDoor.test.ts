/** the bridge is a door (sleepwalk.ts DOOR; 8-7's gray toy, "The bridge as a door"; ENG-W6HERD): he lets go when the last of these is as good as over, and before the first of those steps on him */
import assert from 'node:assert/strict';
import test from 'node:test';
import { sleepLayout } from './direct/sleepwalkHarness.ts';
import { DOOR, Sleepwalk, type Him } from './sleepwalk.ts';

const DT = 1 / 30, row = sleepLayout('door').sleepwalk!, G = row.gaps[0], hang: Him = { x: (G.x0 + G.x1) / 2, y: G.y + 6, vx: 0, vy: 90, grounded: false }, air: Him = { x: hang.x, y: G.y - 30, vx: 0, vy: 0, grounded: false };
const count = (r: Sleepwalk, what: string) => r.log.filter((e) => e.what === what).length, hop = (r: Sleepwalk) => { r.leave(); for (let t = 0; t < 0.5; t += DT) r.step(DT, air); r.take(0, hang); };
/** he lets go so long after the moment has come, each time */
const play = (easy: boolean, late: number, secs = 60) => { const r = new Sleepwalk(row, easy); r.take(0, hang); let since = -1; for (let t = 0; t < secs && !r.done; t += DT) { r.step(DT, hang); since = r.now() ? (since < 0 ? 0 : since + DT) : -1; if (since >= late) { hop(r); since = -1; } } return r; };

test('he lets go in time, twice: all seven get over, nobody falls, no noses', () => {
  for (const easy of [false, true]) for (const late of [0, 0.3, DOOR.window[easy ? 1 : 0] - 0.15]) { const r = play(easy, late); assert.ok(r.done, `${easy} ${late}`); assert.equal(count(r, 'falls'), 0); assert.equal(r.noses, 0, `${easy} ${late}`); assert.equal(r.shuts, 2); assert.ok(r.t < 24); }
});
test('the moment is as long as it is meant to be', () => {
  for (const easy of [false, true]) { const r = new Sleepwalk(row, easy); r.take(0, hang); let long = 0; while (!r.noses && r.t < 20) { r.step(DT, hang); if (r.now()) long += DT; } assert.equal(r.noses, 1); assert.ok(Math.abs(long - DOOR.window[easy ? 1 : 0]) < 0.12, `${easy}: ${long.toFixed(2)} s`); }
});
test('he never lets go: they bump, sit down at their edges, and try again, soon and for ever; nobody falls, and it does not go by itself', () => {
  const r = new Sleepwalk(row), at: number[] = []; r.take(0, hang); let n = 0; while (r.t < 60) { r.step(DT, hang); if (r.noses > n) { n = r.noses; at.push(r.t); } } assert.ok(!r.done); assert.equal(count(r, 'falls'), 0); assert.ok(at.length >= 8); assert.ok(at.slice(1).every((t, i) => t - at[i] < 6), at.map((t) => t.toFixed(1)).join(' '));
  assert.ok(r.home <= 1); 
});
test('he lets go too early: the last of them falls, comes back on a leaf, and it goes on', () => {
  const r = new Sleepwalk(row); r.take(0, hang); const last = r.walkers[1]; while (last.x < G.x0 + 0.2 * (G.x1 - G.x0)) r.step(DT, hang); hop(r); assert.equal(count(r, 'falls'), 1); let since = -1;
  for (let t = 0; t < 60 && !r.done; t += DT) { r.step(DT, hang); since = r.now() ? since + DT : -1; if (since > 0.2) { hop(r); since = -1; } } assert.ok(r.done); assert.equal(count(r, 'falls'), 1);
});
test('turning a row is no way round it: he touches one, it turns to the wall, and gets up all the same when its turn comes', () => {
  const r = new Sleepwalk(row), w = r.walkers.filter((q) => q.den === 1), by: Him = { x: w[0].x - 22, y: G.y, vx: 0, vy: 0, grounded: true }; r.met = 1; for (let t = 0; t < 2; t += DT) r.step(DT, by); assert.ok(w.every((q) => q.dir > 0), 'turned'); r.take(0, hang); while (!r.noses && r.t < 20) r.step(DT, hang); assert.equal(r.noses, 1);
});
test('they keep their order, however often they bump: the small one stays the last', () => {
  const r = new Sleepwalk(row); r.take(0, hang); let seen = 0; for (let t = 0; t < 40; t += DT) { r.step(DT, hang); for (const den of [0, 1]) { const own = r.walkers.filter((w) => w.den === den && w.across < w.rung); if (own.length > 1 && own.every((w) => w.how === 'sits' && w.t > 0.5)) { seen++; assert.ok(own.every((w, i) => !i || (own[i - 1].x - w.x) * w.back.dir > 10)); } } } assert.ok(seen > 10);
});
