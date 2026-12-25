/** TWO WORLDS ON ONE TREE (8-2's toy; dream.ts, pieces/dreamPiece.ts), on the real engine. */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { count, DREAM, letGo, petals, under } from './dream.ts';
import { chairToy } from './direct/chairsToy.ts';
import { DREAM_TOY, dreamLayout, type DreamWay } from './direct/dreamHarness.ts';
import type { DreamPiece } from './pieces/dreamPiece.ts';
import type { Pad } from './realPlay.ts';

function toy(way: DreamWay, setting: 'normal' | 'easy' = 'normal') {
  const sim = chairToy(DREAM_TOY, (s) => dreamLayout(s, way), setting), h = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'dream') as unknown as DreamPiece;
  return { sim, h, run: (secs: number, pad: Pad = {}) => { for (let i = 0; i < secs * 30; i++) sim.frame(pad); } };
}
test('both thumbs off: 2 s at the very first flower, 1.2 s from the second on; a thumb back, and it all goes back in 0.2 s; the flower shuts round him as he takes hold, then opens and stands open, long before any words', () => {
  assert.deepEqual([0, 1, 2, 5].map((n) => letGo(n)), [2, 1.2, 1.2, 1.2]);
  let c = 1.9;
  for (let i = 0; i < 6; i++) c = count(c, false, 2, 1 / 30);
  assert.ok(c < 0.01, `${c}`);
  const A = DREAM.asks, shut = A.closes + A.shut; let last = 0; assert.ok(petals(A.closes + 0.05) < 0.01 && petals(shut - 0.05) < 0.01);
  for (let t = shut; t < 12; t += 0.05) { assert.ok(petals(t) >= last && petals(t) <= 1); last = petals(t); }
  assert.ok(petals(shut + A.opens + 0.01) > 0.999 && shut + A.opens < A.words / 2);
  assert.equal(under([[0, 100, 50], [0, 60, 50], [90, 20, 50]], 20, 30), 60);
});
test('the first flower: nobody touches the glass, and he is asleep on a bough that was a line; a thumb on the glass, and he hangs; a flick does not lose him there', () => {
  const t = toy('door');
  t.run(1.5);
  assert.equal(t.h.world, 'awake');
  t.run(0.5, { right: true });
  assert.equal(t.h.off, 0);
  t.run(0.1, { press: true, jump: true });
  assert.ok(t.h.hangs, 'a flick lost him the first flower');
  t.run(3);
  assert.equal(t.h.world, 'dream');
  assert.ok(t.sim.p.grounded && t.h.falls === 0 && Math.abs(t.sim.p.y - 740) < 2, `${t.sim.p.y}`);
});
test('he falls: back on the last bough he stood on, in the same world', () => {
  const t = toy('door');
  t.run(3);
  t.run(1.1, { left: true });
  for (let i = 0; i < 90 && !t.h.falls; i++) t.sim.frame({ left: true });
  assert.equal(t.h.falls, 1);
  // (the thumb that ran him off does not run him off again: it has to let go first)
  t.run(2, { left: true });
  assert.ok(t.h.falls === 1 && t.sim.p.grounded, `${t.h.falls}`);
  const x = t.sim.p.x;
  t.run(0.1);
  t.run(0.3, { right: true });
  assert.ok(t.sim.p.x > x + 10, 'a fresh thumb moves him');
  assert.ok(t.h.world === 'dream' && t.sim.p.grounded && t.sim.p.y === 740, `${t.h.world} ${t.sim.p.y}`);
});
test('the tapir lies in the only way; asleep it is up and he goes by; he wakes, and it lies under him: rock', () => {
  const t = toy('road'), rock = () => t.sim.platforms.find((q) => q.id === t.h.row.tapirId)!;
  assert.ok(!rock().broken);
  t.h.doors = 2;
  t.sim.stand(2150, 1590);
  t.h.hangs = { i: 2, t: 0, bend: 0 };
  t.run(2);
  assert.ok(t.h.world === 'dream' && rock().broken);
  t.run(3, { right: true });
  assert.ok(t.sim.p.x > 2500, `it is still in his way, ${t.sim.p.x}`);
  t.h.hangs = { i: 3, t: 0, bend: 0 };
  t.run(3);
  assert.equal(t.h.world, 'awake');
  assert.ok(!rock().broken && Math.abs(rock().x + rock().width / 2 - 3372) < 1 && t.sim.p.grounded && t.sim.p.y === rock().y, `${rock().x} ${rock().y}, he at ${t.sim.p.y}`);
});
test('the flower he has just woken from leaves him alone till he has stood on something other than the tapir under it', () => {
  const t = toy('road'), i = 3, q = t.h.row.blooms[i];
  t.h.doors = 2;
  t.sim.stand(2150, 1590);
  t.h.hangs = { i: 2, t: 0, bend: 0 };
  t.run(2);
  Object.assign(t.h.tapir!, { x: q.x, y: q.y + 200 });
  t.sim.stand(3230, 1560);
  t.h.hangs = { i, t: 0, bend: 0 };
  t.run(2.5);
  assert.ok(t.h.world === 'awake' && t.sim.p.grounded && Math.abs(t.sim.p.x - q.x) < 20);
  t.run(0.35, { press: true, jump: true });
  assert.equal(t.h.hangs, null, 'it took his first hop off the tapir');
});
test('the fruit: the tapir stays there and eats, and lies there when he wakes at another flower; on Easy the flower over the hole is not there', () => {
  const t = toy('road'), f = t.h.row.fruit!, rock = t.sim.platforms.find((q) => q.id === t.h.row.tapirId)!, R = t.h.row.blooms.findIndex((q) => q.x === 5790);
  t.h.doors = 2;
  t.sim.stand(2150, 1590);
  t.h.hangs = { i: 2, t: 0, bend: 0 };
  t.run(2);
  t.sim.stand(f.x, 1660);
  Object.assign(t.h.tapir!, { x: f.x - 200, y: f.y });
  t.run(1.5);
  assert.ok(t.h.eats);
  t.h.hangs = { i: R, t: 0, bend: 0 };
  t.run(2);
  assert.ok(t.h.world === 'awake' && Math.abs(rock.x + rock.width / 2 - f.x) < 1 && rock.y + rock.height === 1540, `${rock.x} ${rock.y}`);
  assert.equal(toy('road', 'easy').h.row.blooms.length, t.h.row.blooms.length - 2);
});
test('up on his own eyelid it opens, and he is awake by the door; the door is nowhere in a dream', () => {
  const t = toy('hill'), exit = () => (t.sim.stage as { exitTotemX: number }).exitTotemX;
  assert.ok(exit() > 1e5, 'a door before the last dream');
  const door = t.h.row.blooms[0].x + 400, world = (): string => t.h.world;
  t.run(3);
  assert.ok(world() === 'hill' && exit() > 1e5);
  const l = t.h.row.hill!.lid;
  t.sim.stand(l[0] + l[2] / 2, l[1]);
  t.run(4);
  assert.ok(world() === 'awake' && exit() === door && t.sim.p.grounded, `${t.h.world} ${exit()}`);
});
test('no pit: from the twig under the wrong flower, the tapir far off, he hops back up to the ledge; Easy has neither the flower nor the twig', () => {
  const t = toy('road'), twig = t.h.row.awake.find((q) => q[0] === 4030)!, ledge = t.h.row.awake.find((q) => q[0] === 3500)!;
  t.h.doors = 5;
  t.h.hangs = null;
  const up = (y: number, x: number) => {
    for (let k = 0; k < 6 && !(t.sim.p.grounded && Math.abs(t.sim.p.y - y) < 2); k++) for (let f = 0; f < 45; f++) t.sim.frame({ left: t.sim.p.x > x, press: f === 2 || f === 13, jump: (f >= 2 && f < 12) || (f >= 13 && f < 30) });
    assert.ok(t.sim.p.grounded && Math.abs(t.sim.p.y - y) < 2, `at ${t.sim.p.x.toFixed(0)}, ${t.sim.p.y.toFixed(0)}, not up at ${y}`);
  };
  t.sim.stand(4060, twig[1]);
  up(1685, 3972);
  up(ledge[1], 3890);
  assert.ok(!toy('road', 'easy').h.row.awake.some((q) => q[0] === 3934 || q[0] === 4030 || q[0] === 6465));
});
test('let go over nothing: he falls, and hangs on that flower again as he came to it, and a flick takes him off it', () => {
  const t = toy('road'), q = t.h.row.blooms[1];
  const world = (): string => t.h.world;
  t.h.doors = 2;
  t.sim.stand(q.x + 60, 1590);
  t.h['last'] = 1;
  t.h.hangs = { i: 1, t: 0, bend: 0 };
  t.run(1.3);
  assert.equal(world(), 'dream');
  for (let i = 0; i < 90 && !t.h.falls; i++) t.sim.frame({});
  assert.ok(t.h.falls === 1 && world() === 'awake' && t.h.hangs?.i === 1);
  t.run(0.3, { right: true });
  t.run(0.1, { right: true, press: true, jump: true });
  t.run(0.8);
  assert.ok(t.sim.p.grounded && world() === 'awake' && !t.h.hangs, `${t.sim.p.x} ${t.sim.p.y}`);
});
