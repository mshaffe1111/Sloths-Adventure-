/** he holds the door for the slow one (sleepwalk.ts DOOR; 8-7's gray toy, "The slow one"; ENG-W6HERD) */
import assert from 'node:assert/strict';
import test from 'node:test';
import { sleepLayout } from './direct/sleepwalkHarness.ts';
import { DOOR, Sleepwalk, type Him } from './sleepwalk.ts';

const DT = 1 / 30, row = sleepLayout('door').sleepwalk!, G = row.gaps[0], hang: Him = { x: (G.x0 + G.x1) / 2, y: G.y + 6, vx: 0, vy: 90, grounded: false }, air: Him = { x: hang.x, y: G.y - 30, vx: 0, vy: 0, grounded: false };
const count = (r: Sleepwalk, what: string) => r.log.filter((e) => e.what === what).length, share = (r: Sleepwalk) => (r.walkers[2].x - G.x0) / (G.x1 - G.x0), start = (easy = false) => { const r = new Sleepwalk(row, easy); r.take(0, hang); return r; };
const flick = (r: Sleepwalk) => { r.leave(); for (let t = 0; t < 0.45; t += DT) r.step(DT, air); r.take(0, hang); }, on = (r: Sleepwalk, secs: number, stop: () => boolean = () => false) => { for (let t = 0; t < secs && !stop(); t += DT) r.step(DT, hang); };

test('the quick ones are over and up before the row gets up; it lags from its first step, yawns, and meets the first of the row nearly over him', () => {
  for (const easy of [false, true]) {
    const r = start(easy), [a, b, small, ...four] = r.walkers; let up = -1, lag = 0; for (let t = 0; t < 12 && !r.noses; t += DT) { r.step(DT, hang); if (up < 0 && four.some((w) => w.how === 'walks')) { up = r.t; assert.ok([a, b].every((w) => w.across === w.rung && (w.how === 'climbs' || w.how === 'home'))); } lag = Math.max(lag, b.x - small.x); }
    assert.ok(up > 0); assert.equal(r.noses, 1); assert.equal(count(r, 'yawns'), 1); assert.ok(lag > 80, `${lag}`); assert.ok(share(r) > 0.5 && share(r) < 0.95, `${share(r)}`);
  }
});
test('he only hangs on: noses, back, and again, soon and for ever; nobody falls, and it never gets over by itself', () => {
  const r = start(), at: number[] = []; let n = 0; on(r, 60, () => { if (r.noses > n) { n = r.noses; at.push(r.t); } return false; }); assert.ok(at.length >= 7, `${at.length}`); assert.ok(at.slice(1).every((t, i) => t - at[i] < 8), at.map((t) => t.toFixed(1)).join(' ')); assert.equal(count(r, 'falls'), 0); assert.ok(r.walkers[2].across < r.walkers[2].rung); assert.ok(!r.done);
});
test('a flick before the noses have met: nobody falls, nothing is solved, and they meet all the same', () => {
  for (let at = 0.4; at < 5.6; at += 0.3) { const r = start(); on(r, at, () => r.noses > 0); if (r.noses) break; flick(r); assert.equal(r.shuts, 0); assert.equal(count(r, 'falls'), 0, `at ${at.toFixed(1)}`); on(r, 14, () => r.noses > 0); assert.equal(r.noses, 1, `at ${at.toFixed(1)}`); assert.ok(r.walkers[2].across < r.walkers[2].rung); }
});
test('they stand nose to nose, and he lets go, sooner or later: it slips over, the row steps back, nobody falls, and all seven are in bed soon', () => {
  for (const easy of [false, true]) for (const late of [0, 0.5, 1, DOOR.nose[easy ? 1 : 0] - 0.2]) { const r = start(easy); on(r, 14, () => r.noses > 0); on(r, late); r.leave(); assert.equal(r.shuts, 1, `${late}`); assert.ok(r.slipped); for (let t = 0; t < 0.45; t += DT) r.step(DT, air); r.take(0, hang); on(r, 14, () => r.done); assert.ok(r.done, `${easy} ${late}`); assert.equal(count(r, 'falls'), 0); assert.ok(r.t < 22); }
});
test('later he may let go before they bump: from when it is far enough over; sooner than that it falls, and in 3 s it sits at its edge again', () => {
  for (const easy of [false, true]) {
    const good = start(easy); on(good, 14, () => good.noses > 0); on(good, 14, () => good.now() && !good.walkers.some((w) => w.turn > 0)); assert.equal(good.noses, 1); flick(good); assert.equal(good.shuts, 1); on(good, 14, () => good.done); assert.ok(good.done);
    const soon = start(easy); on(soon, 14, () => soon.noses > 0); on(soon, 3.4); on(soon, 9, () => soon.walkers[2].how === 'walks' && soon.walkers[2].dir > 0 && share(soon) > 0.15); assert.ok(share(soon) < DOOR.safe[easy ? 1 : 0]); const t0 = soon.t; flick(soon); assert.equal(count(soon, 'falls'), 1); on(soon, 9, () => soon.walkers[2].how === 'sits'); assert.ok(soon.t - t0 < 3, `${(soon.t - t0).toFixed(1)} s`);
  }
});
test('nobody is ever inside anybody', () => {
  const r = start(); let least = 99, who = ''; const look = () => { const on_ = r.walkers.filter((w) => Math.abs(w.y - G.y) < 24 && w.how !== 'home'); on_.forEach((a, i) => on_.slice(i + 1).forEach((b) => { const d = Math.hypot(a.x - b.x, (a.y - b.y) * 1.5); if (d < least) { least = d; who = `${r.t.toFixed(1)} s: ${r.walkers.indexOf(a)} ${a.how} ${a.x.toFixed(0)}, ${r.walkers.indexOf(b)} ${b.how} ${b.x.toFixed(0)}`; } })); return false; };
  on(r, 14, () => { look(); return r.noses > 1; }); on(r, 1, look); r.leave(); for (let t = 0; t < 0.45; t += DT) { r.step(DT, air); look(); } r.take(0, hang); on(r, 14, () => { look(); return r.done; }); assert.ok(r.done); assert.ok(least > 13, `${least.toFixed(1)} px at ${who}`);
});
