/** the sleepwalkers' rule (sleepwalk.ts; 8-7's gray toy; ENG-W6HERD), with no engine: the bridge, the wall, a fall, a bunch that waits, and the last one */
import assert from 'node:assert/strict';
import test from 'node:test';
import { BRIDGE, Sleepwalk, WALK, type Him, type SleepRow } from './sleepwalk.ts';

const DT = 1 / 30, away: Him = { x: -999, y: -999, vx: 0, vy: 0, grounded: false }, hang: Him = { x: 250, y: 6, vx: 0, vy: 90, grounded: false };
const box = (x0: number, x1: number) => ({ x0, x1, y: 0, bottom: 40 });
const row = (more: Partial<SleepRow> = {}): SleepRow => ({ boxes: [box(0, 200), box(300, 600)], gaps: [{ x0: 200, x1: 300, y: 0 }], dens: [{ x: 100, y: 0, dir: 1, n: 3 }], nest: { x: 500, y: 0 }, enough: 3, ...more });
const run = (r: Sleepwalk, secs: number, him: Him) => { for (let t = 0; t < secs; t += DT) r.step(DT, him); };
const count = (r: Sleepwalk, what: string) => r.log.filter((e) => e.what === what).length;

test('he hangs in the gap: all three walk over him to bed, and nobody falls', () => {
  const r = new Sleepwalk(row()); assert.equal(r.into(hang), 0); r.take(0, hang); run(r, 7, away);
  assert.equal(count(r, 'falls'), 0); assert.equal(r.crossed[0], 3); assert.equal(r.home, 3); assert.ok(r.done);
});
test('nobody there: it wavers at the edge, backs off and sits down, however long; he hangs there, and it gets up and crosses', () => {
  const r = new Sleepwalk(row({ dens: [{ x: 100, y: 0, dir: 1, n: 1 }], enough: 1 })), edge = 100 / WALK.speed[0];
  run(r, edge + BRIDGE.teeter[0] - 0.1, away); assert.equal(count(r, 'falls'), 0); assert.ok(r.walkers[0].teeters);
  run(r, 0.6, away); assert.equal(r.walkers[0].how, 'sits'); assert.ok(r.walkers[0].x < 200);
  run(r, 30, away); assert.equal(count(r, 'sits'), 1); assert.ok(r.want(away)!.waits);
  r.take(0, hang); run(r, 6, hang); assert.equal(count(r, 'back'), 1); assert.equal(count(r, 'falls'), 0); assert.ok(r.done);
});
test('he lets go: whoever is nearly over hops to the edge, whoever is not falls', () => {
  for (const [far, falls] of [[BRIDGE.safe + 0.05, 0], [0.4, 1]] as const) {
    const r = new Sleepwalk(row({ dens: [{ x: 100, y: 0, dir: 1, n: 1 }], enough: 1 })); r.take(0, hang);
    while (r.walkers[0].x < 200 + 100 * far) r.step(DT, away);
    r.leave(); run(r, 1, away); assert.equal(count(r, 'falls'), falls);
  }
});
test('he stands in the way: they turn. He runs by: they do not', () => {
  const at = (vx: number) => { const r = new Sleepwalk(row({ gaps: [], boxes: [box(0, 600)], dens: [{ x: 100, y: 0, dir: 1, n: 1 }] })); run(r, 2, { x: 250, y: 0, vx, vy: 0, grounded: true }); return r; };
  assert.equal(at(0).walkers[0].dir, -1); assert.equal(count(at(0), 'bump'), 1); assert.equal(at(200).walkers[0].dir, 1);
});
test('a bunch stays one: the first holds on at the top peg till the one that fell has caught up', () => {
  const r = new Sleepwalk(row({ boxes: [box(0, 200), box(300, 600), { x0: 300, x1: 600, y: -150, bottom: -130 }], ladders: [{ x: 400, y0: 0, y1: -150, dir: 1 }], dens: [{ x: 100, y: 0, dir: 1, n: 2 }], nest: { x: 560, y: -150 }, enough: 2 }));
  r.take(0, hang); while (r.walkers[0].x < 200 + 100 * (BRIDGE.safe + 0.05)) r.step(DT, away); r.leave(); let held = 0;
  // (the one that fell is taken up to it: not a step does the first go on without it)
  for (let t = 0; t < 14 && r.walkers[1].how !== 'climbs'; t += DT) { r.step(DT, away); if (r.walkers[0].nap) held += DT; assert.equal(r.walkers[0].rung, 0); }
  assert.equal(count(r, 'falls'), 1); assert.ok(held > 0.4); run(r, 8, away); assert.equal(r.home, 2);
});
test('all in bed: one more comes, by herself, and it is over when she is in bed too', () => {
  const r = new Sleepwalk(row({ last: { x: 100, y: 0, dir: 1, n: 1 } })); let over = 0; let set = false; const go = (secs: number) => { for (let t = 0; t < secs; t += DT) { r.step(DT, away); if (r.rides) { over += DT; set = true; } else if (set) { set = false; assert.ok(r.eighth!.how === 'home' && r.eighth!.t > WALK.settled, 'without a break, till she has settled'); } } }; r.take(0, hang); go(7);
  assert.equal(r.home, 3); assert.ok(r.eighth); assert.ok(!r.done); go(5); assert.ok(r.done); assert.ok(over > 2, `she counts in her sleep on her way over him: ${over.toFixed(1)} s`); assert.equal(r.rides, null);
});
test('they walk into him and into one another: the whole line turns about, though he is gone after the first', () => {
  const r = new Sleepwalk(row({ gaps: [], boxes: [box(0, 600)] })), at: Him = { x: 250, y: 0, vx: 0, vy: 0, grounded: true };
  while (!count(r, 'bump')) r.step(DT, at); run(r, 0.25, away); assert.ok(r.piles.length && r.walkers.filter((w) => w.turn > 0).length === 2, 'the first two stand there still'); run(r, 1.5, away);
  assert.equal(count(r, 'bump'), 3); assert.ok(r.walkers[2].x < r.walkers[1].x && r.walkers[1].x < r.walkers[0].x, 'the hindmost leads, nose to tail'); assert.deepEqual(r.walkers.map((w) => w.dir), [-1, -1, -1]);
});
test('a bough that ends in the air: turned past the pegs they find them on the way back; nobody there, and they sit down before the end till he stands there', () => {
  const bough = row({ gaps: [], boxes: [box(0, 400), { x0: 0, x1: 600, y: -150, bottom: -130 }], ladders: [{ x: 280, y0: 0, y1: -150, dir: 1, from: -1 }], nest: { x: 560, y: -150 } });
  const kept = new Sleepwalk(bough); run(kept, 12, { x: 370, y: 0, vx: 0, vy: 0, grounded: true }); assert.equal(count(kept, 'falls'), 0); assert.ok(kept.walkers.every((w) => w.rung === 1 || w.how === 'home' || w.how === 'climbs'));
  const alone = new Sleepwalk(bough); run(alone, 30, away); assert.equal(count(alone, 'falls'), 0); assert.ok(alone.walkers.every((w) => w.how === 'sits')); assert.equal(new Set(alone.walkers.map((w) => w.x)).size, 3, 'one behind the other');
  run(alone, 12, { x: 376, y: 0, vx: 0, vy: 0, grounded: true }); assert.equal(count(alone, 'falls'), 0); assert.ok(alone.walkers.every((w) => w.rung === 1 || w.how === 'home' || w.how === 'climbs'));
});
test('one of three falls while the others are over: it is taken up to them, and never comes alone', () => {
  const r = new Sleepwalk(row({ boxes: [box(0, 200), box(300, 600), { x0: 300, x1: 600, y: -150, bottom: -130 }], ladders: [{ x: 400, y0: 0, y1: -150, dir: 1 }], nest: { x: 560, y: -150 } }));
  r.take(0, hang); while (r.walkers[1].x < 200 + 100 * (BRIDGE.safe + 0.02)) r.step(DT, away); r.leave(); run(r, 25, away);
  assert.equal(count(r, 'falls'), 1); assert.equal(count(r, 'back'), 0); assert.equal(r.home, 3);
});
test('one fell, one sits at the edge, one is asleep on the pegs: he is told where to go, and it is down to the two', () => {
  const r = new Sleepwalk(row({ boxes: [box(0, 200), box(300, 600), { x0: 300, x1: 600, y: -150, bottom: -130 }], ladders: [{ x: 400, y0: 0, y1: -150, dir: 1 }], nest: { x: 560, y: -150 } }));
  r.take(0, hang); while (r.walkers[0].x < 200 + 100 * (BRIDGE.safe + 0.02)) r.step(DT, away); r.leave(); const up: Him = { x: 500, y: -150, vx: 0, vy: 0, grounded: true };
  for (let t = 0; t < 20 && r.idle < 1.5; t += DT) r.step(DT, up);
  assert.ok(r.idle >= 1.5); run(r, 5, up); assert.ok(r.walkers[0].nap); const q = r.want(up)!; assert.equal(q.gap, 0); assert.deepEqual(r.walkers.map((w) => w.how), ['climbs', 'floats', 'sits'], 'the second was on him and he let go of it; the third had not stepped on him yet'); assert.equal(q.who, r.walkers[1]); assert.ok(q.waits);
  r.take(0, hang); r.step(DT, hang); assert.equal(r.idle, 0, 'he is there: nobody is told anything');
});
test('two bunches from both sides meet on him, go back to their places and sleep on, for as long as he only hangs there', () => {
  const both = row({ boxes: [box(0, 200), box(300, 500), { x0: -20, x1: 0, y: -200, bottom: 40 }, { x0: 500, x1: 520, y: -200, bottom: 40 }], dens: [{ x: 130, y: 0, dir: 1, n: 3, waits: true }, { x: 370, y: 0, dir: -1, n: 4, waits: true }], meets: [0], nest: { x: 2000, y: 0 }, enough: 7,
    ladders: [{ x: 340, y0: 0, y1: -400, dir: 1, from: 1, over: true }, { x: 160, y0: 0, y1: -400, dir: -1, from: -1, over: true }] });
  const r = new Sleepwalk(both); run(r, 3, away); assert.ok(r.walkers.every((w) => w.how === 'in'), 'nobody sets out before he hangs there');
  r.take(0, hang); let most = 0; for (let t = 0; t < 4; t += DT) { r.step(DT, hang); most = Math.max(most, r.over().length); }
  assert.ok(most >= 6); assert.ok(r.log.some((e) => e.what === 'bump' && e.n === 2)); assert.equal(r.crossed[0], 0); assert.equal(count(r, 'falls'), 0);
  run(r, 12, hang); assert.equal(r.crossed[0], 0); assert.equal(count(r, 'falls'), 0);
});
test('he stands beside one of the two rows, on either side: it answers, turns to the wall and comes second, and all seven get over him', () => {
  for (const x of [415, 560]) {
    const r = new Sleepwalk({ boxes: [box(0, 270), box(386, 656), { x0: 0, x1: 656, y: -400, bottom: -380 }, { x0: -20, x1: 0, y: -600, bottom: 40 }, { x0: 656, x1: 676, y: -600, bottom: 40 }], gaps: [{ x0: 270, x1: 386, y: 0 }], dens: [{ x: 206, y: 0, dir: 1, n: 3, waits: true }, { x: 450, y: 0, dir: -1, n: 4, waits: true }], meets: [0], nest: { x: 2000, y: 0 }, enough: 7,
      ladders: [{ x: 426, y0: 0, y1: -400, dir: 1, from: 1, over: true }, { x: 230, y0: 0, y1: -400, dir: -1, from: -1, over: true }] }), mid: Him = { x: 328, y: 6, vx: 0, vy: 90, grounded: false };
    r.met = 1; run(r, 0.4, away); run(r, 2, { x, y: 0, vx: 0, vy: 0, grounded: true }); assert.deepEqual(r.walkers.map((w) => w.dir), [1, 1, 1, 1, 1, 1, 1]);
    run(r, 0.5, { x: 440, y: 0, vx: -285, vy: 0, grounded: true }); assert.equal(r.walkers[4].dir, 1, 'he runs back through them and undoes nothing');
    r.take(0, mid); run(r, 9, mid); assert.equal(r.crossed[0], 7); assert.equal(count(r, 'falls'), 0); assert.ok(!r.log.some((e) => e.what === 'bump' && e.n === 2), 'they never met');
  }
});
test('he stands in their bed: they bump into him, turn at the edge and come again, and nobody falls', () => {
  const r = new Sleepwalk(row({ boxes: [box(0, 200), box(300, 420)], nest: { x: 370, y: 0 } })); r.take(0, hang); while (r.crossed[0] < 3) r.step(DT, hang); r.leave();
  run(r, 12, { x: 370, y: 0, vx: 0, vy: 0, grounded: true }); assert.ok(count(r, 'bump') > 3); run(r, 8, away); assert.equal(count(r, 'falls'), 0); assert.equal(r.home, 3);
});
test('a gap takes him only from above: hopping by under it, he goes on', () => {
  const r = new Sleepwalk(row()); r.step(DT, { x: 250, y: 150, vx: 0, vy: 0, grounded: true }); r.step(DT, { x: 250, y: 60, vx: -285, vy: -10, grounded: false });
  assert.equal(r.into({ x: 240, y: 62, vx: -285, vy: 40, grounded: false }), -1); r.step(DT, { x: 250, y: -20, vx: 0, vy: 0, grounded: false }); assert.equal(r.into(hang), 0);
});
