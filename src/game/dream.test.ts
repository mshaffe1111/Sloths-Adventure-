/** TWO WORLDS ON ONE TREE (8-2's toy; dream.ts, pieces/dreamPiece.ts), on the real engine. */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { count, DREAM, letGo, lyingAt, petals, TAPIR, under } from './dream.ts';
import { dreamWalk } from './dreamPlays.ts';
import { helpAllows } from './dotGuideHelp.ts';
import { FADE_K, GUIDE, GuideQueue, TIPS_GAP_MS, type GuideLine } from './dotGuide.ts';
import { engineGuideLine } from './dotLines.ts';
import { BRIDGE_AT, FIRST, LEDGE, level82Layout, SECOND, WALK_AT } from './direct/level82.ts';
import { chairToy } from './direct/chairsToy.ts';
import { DREAM_TOY, dreamLayout, type DreamWay } from './direct/dreamHarness.ts';
import { LOST, type DreamPiece } from './pieces/dreamPiece.ts';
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
test('awake nobody gets over the sleeping tapir in the trunk: from both sides, at a run, a hop, a double hop, hop after hop; and his head is never in the rock', () => {
  for (const side of [1, -1]) for (const flicks of [[], [8], [8, 18], [8, 40, 72, 104], [8, 19, 60, 71, 112, 123]]) for (const from of [40, 90, 150]) {
    const t = toy('road'), T = { x: 2440, y: 1590 }, roof = 1440, W = t.h as unknown as { set(host: unknown, w: string): void };
    t.h.hangs = null; t.h.doors = 5; t.h.may = () => false;
    Object.assign(t.h.tapir!, T); W.set(t.sim.e, 'awake');
    t.sim.stand(T.x - side * (88 + from), side > 0 ? 1590 : from > 71 ? 1800 : 1590);
    for (let i = 0; i < 180; i++) {
      t.sim.frame({ ...(side > 0 ? { right: true } : { left: true }), press: flicks.includes(i), jump: flicks.some((k) => i >= k && i < k + 9) });
      const p = t.sim.p, what = `${side} ${flicks} ${from}: ${p.x.toFixed(0)} ${p.y.toFixed(0)}`;
      assert.ok((p.x - T.x) * side < 0, `over it: ${what}`);
      if (p.x > 2280 - 19 && p.x < 2530 + 19 && p.y > roof) assert.ok(p.y - 60 > roof, `his head in the rock: ${what}`);
    }
  }
});
test('in the pit before the high wall without his step: two flicks up to the flower over it, he sleeps, it comes, and he wakes with it under him', () => {
  const t = toy('road'), W = t.h as unknown as { set(host: unknown, w: string): void; met: boolean }, i = t.h.row.blooms.findIndex((q) => q.x === 3372);
  const world = (): string => t.h.world, hung = (): number | undefined => t.h.hangs?.i;
  t.h.hangs = null; t.h.doors = 5; W.met = true; Object.assign(t.h.tapir!, { x: 2440, y: 1590 }); W.set(t.sim.e, 'awake');
  t.sim.stand(3372, 1800); t.run(0.3);
  for (let f = 0; f < 40 && hung() === undefined; f++) t.sim.frame({ press: f === 0 || f === 10, jump: f < 9 || (f >= 10 && f < 20) });
  assert.equal(hung(), i);
  t.run(3.5); /* (asleep, his hands open; on the bough under it) */
  assert.equal(world(), 'dream');
  t.run(2.5); t.h.hangs = { i, t: 0, bend: 0 }; t.run(1.4);
  assert.ok(world() === 'awake' && Math.abs(t.h.tapir!.x - 3372) < 60, `${world()} ${t.h.tapir!.x}`);
});
test('between the tapir and the high wall there is no pocket: he runs right off its back, and stands at its end', () => {
  const t = toy('road'), W = t.h as unknown as { set(host: unknown, w: string): void };
  t.h.hangs = null; t.h.doors = 5; t.h.may = () => false; Object.assign(t.h.tapir!, { x: 3372, y: 1800 }); W.set(t.sim.e, 'awake');
  t.sim.stand(3372, 1800 - TAPIR.h);
  for (let i = 0; i < 60; i++) { t.sim.frame({ right: true }); assert.ok(t.sim.p.y < 1800 - TAPIR.h + 8, `${t.sim.p.x} ${t.sim.p.y}`); }
  for (let f = 0; f < 45; f++) t.sim.frame({ right: true, press: f === 0 || f === 10, jump: f < 9 || (f >= 10 && f < 20) });
  assert.ok(t.sim.p.y <= 1560 && t.sim.p.x > 3500, `from its end he does not get up: ${t.sim.p.x} ${t.sim.p.y}`);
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
  const t = toy('road'), f = t.h.row.fruits![0], rock = t.sim.platforms.find((q) => q.id === t.h.row.tapirId)!, R = t.h.row.blooms.findIndex((q) => q.x === 5790);
  t.h.doors = 2;
  t.sim.stand(2150, 1590);
  t.h.hangs = { i: 2, t: 0, bend: 0 };
  t.run(2);
  t.sim.stand(f.x, 1660);
  Object.assign(t.h.tapir!, { x: f.x - 200, y: f.y });
  t.run(1.5);
  assert.equal(t.h.eats, 0);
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
test('before the first flower: whoever falls has a bough an easy double jump over him, and is up again soon', () => {
  const list = level82Layout('normal').beats[0].dreams!.awake.filter((q) => q[0] + q[2] <= FIRST.dx + 600), floors = list.filter((q) => (q[3] ?? 0) > 500).slice(0, -1), boughs = list.filter((q) => !q[3]);
  assert.equal(floors.length, 4); for (const f of floors) assert.ok(boughs.some((q) => q[0] < f[0] + f[2] && q[0] + q[2] > f[0] && f[1] - q[1] <= 135), `from the floor at ${f[1]} nothing is within an easy double jump`);
  for (const x of [2480, 2600, 2740]) { let put = false; const q = dreamWalk({ late: 0.5, off: 30, loose: true, seed: 9 }, 'normal', 15, 'level', (_t, _H, p) => { if (!put) { put = true; Object.assign(p, { x, y: floors[3][1] }); } }); assert.ok(q.log.some((o) => o.what === 'hangs awake' && o.at === 0), `from ${x} he is not at the flower in 15 s`); }
});
test('who misses his eyelid from the last step lands halfway down, and gets up again from there', () => {
  const B = toy('hill').h.row.hill!.boughs, last = B[B.length - 1], arm = B[9], next = B[7], end = last[0] + last[2];
  // (runs off its edge; or flicks once, too soon)
  for (const [x, flick] of [[end - 45, false], [last[0] + last[2] * 0.3, true], [end - 5, false]] as const) {
    const t = toy('hill'); t.run(3); t.sim.stand(x, last[1]);
    let air = false;
    for (let i = 0; i < 90 && !(air && t.sim.p.grounded); i++) { t.sim.frame({ right: true, press: flick && i === 0, jump: flick && i < 9 }); if (t.sim.p.y > last[1] + 40) air = true; }
    assert.ok(t.sim.p.grounded && Math.abs(t.sim.p.y - arm[1]) < 30, `from ${x}: ${t.sim.p.x.toFixed(0)} ${t.sim.p.y.toFixed(0)}`);
    t.sim.stand(arm[0] + 60, t.sim.p.y);
    for (let i = 0; i < 60 && !(i > 12 && t.sim.p.grounded); i++) t.sim.frame({ left: t.sim.p.x > next[0] + next[2] - 40, right: t.sim.p.x < next[0] + 40, press: i === 0 || i === 10, jump: i < 9 || (i >= 10 && i < 20) });
    assert.ok(t.sim.p.grounded && Math.abs(t.sim.p.y - next[1]) < 25, `not up again: ${t.sim.p.x.toFixed(0)} ${t.sim.p.y.toFixed(0)}`);
  }
});
test('no pit: from the twig under the wrong flower, the tapir far off, he hops back up to the ledge; Easy has neither the flower nor the twig', () => {
  const t = toy('road'), twig = t.h.row.awake.find((q) => q[0] === 3995)!, ledge = t.h.row.awake.find((q) => q[0] === 3500)!;
  t.h.doors = 5;
  t.h.hangs = null;
  const up = (y: number, x: number) => {
    for (let k = 0; k < 6 && !(t.sim.p.grounded && Math.abs(t.sim.p.y - y) < 2); k++) for (let f = 0; f < 45; f++) t.sim.frame({ left: t.sim.p.x > x, press: f === 2 || f === 13, jump: (f >= 2 && f < 12) || (f >= 13 && f < 30) });
    assert.ok(t.sim.p.grounded && Math.abs(t.sim.p.y - y) < 2, `at ${t.sim.p.x.toFixed(0)}, ${t.sim.p.y.toFixed(0)}, not up at ${y}`);
  };
  t.sim.stand(4060, twig[1]);
  up(1685, 3972);
  up(ledge[1], 3890);
  assert.ok(!toy('road', 'easy').h.row.awake.some((q) => q[0] === 3934 || q[0] === 3995 || q[0] === 6465));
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
  assert.ok(t.h.hangs, 'a flick within half a second threw him off');
  t.run(0.3, { right: true }); /* (0.6 s and more: one rule with 8-10, the lead 12-24) */
  t.run(0.1, { right: true, press: true, jump: true });
  t.run(0.8);
  assert.ok(t.sim.p.grounded && world() === 'awake' && !t.h.hangs, `${t.sim.p.x} ${t.sim.p.y}`);
});

/** asleep in the new half, on his feet at (x, y), it beside him */
const asleep = (x: number, y: number, tx: number, ty: number, setting: 'normal' | 'easy' = 'normal') => {
  const t = toy('road', setting), W = t.h as unknown as { set(host: unknown, w: string): void; met: boolean };
  t.h.hangs = null; t.h.doors = 5; W.set(t.sim.e, 'dream'); W.met = true;
  Object.assign(t.h.tapir!, { x: tx, y: ty });
  t.sim.stand(x, y);
  return t;
};
test('fruit is better than he is: led by one it stops, its nose goes up, and 0.6 s later it goes there and stays; not led, it does not smell it', () => {
  const t = asleep(6650, 1340, 6560, 1340), at = () => t.h.log.map((q) => q.what);
  for (let i = 0; i < 90 && !t.h.scent; i++) t.run(1 / 30);
  assert.equal(t.h.scent?.i, 1);
  const x = t.h.tapir!.x;
  t.run(TAPIR.sniffs - 0.1);
  assert.ok(t.h.eats === null && Math.abs(t.h.tapir!.x - x) < 90, 'it went before it was seen to smell it');
  t.run(0.2);
  assert.equal(t.h.eats, 1);
  t.sim.stand(7700, 1470); t.run(3);
  assert.ok(t.h.eats === 1 && Math.abs(t.h.tapir!.x - (t.h.row.fruits![1].x - 92)) < 30 && at().includes('tapir smells'), 'it left the fruit for him');
  const u = asleep(7350, 1330, 6560, 1340);
  u.run(0.4);
  assert.ok(u.h.scent === null && u.h.eats === null, 'he was far off, and it went by itself');
});
test('of the two fruits the one he stands beside wins, from wherever it comes', () => {
  for (const [x, y, i] of [[6780, 1340, 1], [6860, 1340, 1], [7080, 1340, 1], [7300, 1330, 2], [7420, 1330, 2], [7560, 1390, 2]] as const) for (const from of [6155, 6500, 6900]) {
    const t = asleep(x, y, from, 1500); for (let k = 0; k < 200 && t.h.eats === null; k++) t.run(1 / 30);
    assert.equal(t.h.eats, i, `he at ${x}, it from ${from}`);
  }
});
test('he looks first, up to a second and a half, and then runs to the far one: it is still his to choose', () => {
  for (const looks of [0, 0.5, 1, 1.5]) {
    const t = asleep(7080, 1340, 6150, 1540); t.run(looks);
    for (let k = 0; k < 90 && t.sim.p.x < 7405; k++) t.sim.frame({ right: true, press: Math.abs(t.sim.p.x - 7150) < 5, jump: t.sim.p.x > 7145 && t.sim.p.x < 7230 });
    let eats: number | null = null; for (let k = 0; k < 150; k++) { t.run(1 / 30); eats = t.h.eats; }
    assert.equal(eats, 2, `he looked for ${looks} s; he is at ${t.sim.p.x.toFixed(0)} ${t.sim.p.y.toFixed(0)}`);
  }
});
test('two fruits, one tapir: who stands and waits gets the near one, the way over dry; who goes on, up to 0.6 s late, and waits beyond the far one has led it past, to the find', () => {
  for (const set of ['normal', 'easy'] as const) for (const [fork, late, i] of [['waits', 0.3, 1], ['find', 0.15, 2], ['find', 0.6, 2]] as const) {
    const q = dreamWalk({ late, off: 10, fork, seed: 31 }, set, 140), first = q.log.find((o) => o.what === 'tapir smells' && (o.at === 1 || o.at === 2));
    assert.ok(q.won && first?.at === i && q.finds === (i === 2 ? 1 : 0), `${set} ${fork} ${late}: ${first?.at}, finds ${q.finds}`);
  }
  // (both are what he sees there)
  const f = toy('road').h.row, b = f.blooms.find((q) => q.sees)!; assert.ok(f.fruits!.slice(1, 3).every((q) => q.x > b.sees![0] && q.x < b.sees![1]));
});
test('down in the hollow the flower takes who hops up to it, and lets him by who drops in', () => {
  const t = toy('road'), i = t.h.row.blooms.findIndex((q) => q.low), W = t.h as unknown as { set(host: unknown, w: string): void }; t.h.hangs = null; t.h.doors = 5; Object.assign(t.h.tapir!, { x: 7420, y: 1540 }); W.set(t.sim.e, 'awake');
  for (const x of [7060, 7100, 7130]) { t.sim.stand(x, 1300); for (let k = 0; k < 45; k++) { t.sim.frame({ right: t.sim.p.x < 7300 }); assert.equal(t.h.hangs, null); } assert.equal(t.sim.p.y, t.sim.p.x < 7332 ? 1540 : 1432); }
  t.sim.stand(7230, 1540); t.run(0.1); for (let k = 0; k < 40 && !t.h.hangs; k++) t.sim.frame({ press: k === 0, jump: k < 10 });
  assert.equal((t.h.hangs as { i: number } | null)?.i, i);
});
test('standing still never costs him the way he has chosen: half a second to three on every bough, over the one fruit and under the other, and it stays with him', () => {
  for (const lingers of [0.5, 0.7, 1.2, 2, 3]) {
    const q = dreamWalk({ late: 0.3, off: 10, past: 'high', seed: 19, lingers }, 'normal', 300);
    assert.ok(q.won && !q.log.some((o) => o.what === 'tapir smells' && o.at > 2), `${lingers} s: ${q.won}, ${q.log.filter((o) => o.what === 'tapir smells').map((o) => o.at)}`);
  }
});
test('it does not eat for ever: 4 s, it looks up, licks, and comes, the fruit gone for that dream; one that makes it his step it leaves only if he stands and waits', () => {
  const t = asleep(8650, 1520, 8560, 1510), says = (w: string) => t.h.log.some((q) => q.what === w);
  t.run(0.8); assert.equal(t.h.eats, 3);
  t.sim.stand(9100, 1170); t.run(TAPIR.eats - 0.3); assert.ok(t.h.eats === 3 && t.h.licks === 0);
  t.run(0.6); assert.ok(t.h.licks > 0 && t.h.eats === 3);
  t.run(TAPIR.licks + 2.5); assert.ok(says('tapir comes') && t.h.eats === null && t.h.gone.has(3) && Math.hypot(t.h.tapir!.x - t.sim.p.x, t.h.tapir!.y - t.sim.p.y) < 260, `${t.h.tapir!.x} ${t.sim.p.x}`);
  // (his step: he goes to a flower, and hangs there as long as he likes; or he stands and waits)
  const goes = asleep(6650, 1340, 6560, 1340), i = goes.h.row.blooms.findIndex((q) => q.x === 7080); goes.run(1.2); assert.equal(goes.h.eats, 1);
  goes.h.hangs = { i, t: 0, bend: 0 }; for (let k = 0; k < 6; k++) { goes.run(0.3); goes.h.hangs!.t = 0; goes.h.off = 0; } goes.run(4, { right: true }); assert.equal(goes.h.eats, 1);
  const waits = asleep(6780, 1340, 6700, 1340); waits.run(8); assert.ok(waits.h.eats === null && waits.h.gone.has(1));
});
test('on the giant: whatever hop he makes, to whichever side, he loses no more than three places, and up on his back no more than one', () => {
  const t = toy('hill'); t.run(3); const B = t.h.row.hill!.boughs.map((q) => [...q]);
  B.forEach((q, k) => { if (!k) return; const [bx, by, bw] = q as unknown as [number, number, number]; for (const f of [0.1, 0.5, 0.9]) for (const two of [false, true]) for (const d of [-1, 1]) {
    t.sim.stand(bx + bw * f, by); t.h.lid = -1; let air = false;
    for (let i = 0; i < 110 && !(air && t.sim.p.grounded); i++) { t.sim.frame({ left: d < 0, right: d > 0, press: i === 0 || (two && i === 10), jump: i < 9 || (two && i >= 10 && i < 19) }); if (!t.sim.p.grounded) air = true; }
    const down = t.sim.p.y - by; assert.ok(down < 260 && (by > 900 || d > 0 || down < 175 || k === 8), `from place ${k}, ${d > 0 ? 'right' : 'left'}, ${two ? 2 : 1}: ${down.toFixed(0)} down`);
  } });
});
test('a fruit it has slept by is eaten, for one dream; by the one after it has grown again', () => {
  const t = asleep(8650, 1520, 8560, 1510), sleepAt = (i: number) => { t.h.hangs = { i, t: 0, bend: 0 }; t.run(1.2); };
  t.run(1.2);
  assert.equal(t.h.eats, 3);
  const i = t.h.row.blooms.findIndex((q) => q.x === 9310);
  sleepAt(i); assert.equal(t.h.world, 'awake');
  assert.ok(Math.abs(t.h.tapir!.x - t.h.row.fruits![3].x) < 5, 'it does not sleep by its fruit');
  sleepAt(i); assert.equal(t.h.world, 'dream');
  assert.ok(t.h.eats === null && t.h.gone.has(3));
  sleepAt(i); assert.equal(t.h.world, 'awake');
  assert.ok(Math.abs(t.h.tapir!.x - 9310) < 5, 'it did not come after him');
  sleepAt(i); assert.equal(t.h.gone.size, 0);
});
test('it turns over: awake only, from the hollow on; the ear 0.8 s before; the while is new with each landing; and it is never on top of him', () => {
  const at = (x: number, y: number, on: 'awake' | 'dream' = 'awake') => { const t = toy('road'), W = t.h as unknown as { set(host: unknown, w: string): void }; t.h.hangs = null; t.h.doors = 5; Object.assign(t.h.tapir!, { x, y }); W.set(t.sim.e, on); t.sim.stand(x, y - TAPIR.h); return t; };
  const threw = (t: ReturnType<typeof at>) => t.h.log.some((q) => q.what === 'tapir turns over');
  const old = at(4890, 1770); old.run(5); assert.ok(!threw(old), 'before the hollow it turned over');
  const t = at(7810, 1540);
  t.run(TAPIR.stands - 0.2); assert.ok(!threw(t) && t.h.back > TAPIR.stands - TAPIR.warns);
  // (the last of it: it curls up, and lifts him on the ball)
  assert.ok(!threw(t) && t.h.curl > 0 && t.sim.p.grounded && Math.abs(t.sim.p.y - (1540 - TAPIR.h - 10 * t.h.curl)) < 2.5, `not lifted: ${t.h.curl} ${t.sim.p.y}`);
  t.run(0.4); assert.ok(threw(t));
  t.run(TAPIR.turns + 0.4); assert.ok(t.sim.p.grounded && t.sim.p.y === 1540, 'it unrolled on to him, and he is up on it again');
  t.run(1); assert.ok(t.h.falls === 0 && t.sim.p.grounded && !(Math.abs(t.sim.p.x - 7810) < TAPIR.w / 2 && t.sim.p.y > 1540 - TAPIR.h + 6), 'he stands in it');
  // (running along it, it does not throw him: the clock stands while he runs)
  { const r = at(7810, 1540); r.run(TAPIR.stands - 0.15); for (let i = 0; i < 14; i++) r.sim.frame({ right: true }); assert.ok(!threw(r), 'thrown as he ran'); }
  const u = at(7810, 1540);
  for (let i = 0; i < 6; i++) { u.run(1); u.run(1 / 30, { press: true, jump: true }); u.run(0.25, { jump: true }); u.run(0.7); }
  assert.ok(!threw(u), 'he kept moving, and was thrown');
  const d = at(7810, 1540, 'dream'); d.run(4); assert.ok(!threw(d));
});
test('woken by a low flower with it under him, he is on its back, and not in its belly', () => {
  const t = asleep(5700, 1680, 5790, 1640), i = t.h.row.blooms.findIndex((q) => q.x === 5790);
  t.h.hangs = { i, t: 0, bend: 0 }; t.h.gone.add(0); t.run(2);
  assert.ok(t.h.world === 'awake' && Math.abs(t.sim.p.y - (1540 - TAPIR.h)) < 3, `${t.sim.p.y}`);
});
test('the whole road, by a hand that answers: either fruit, either way past the next, Normal and Easy; 75 to 110 s for one that knows it; it can be got past the next fruits, and it can go to them', () => {
  for (const [fork, past] of [['waits', 'high'], ['find', 'low']] as const) {
    const q = dreamWalk({ late: 0.15, off: 10, fork, past, seed: 11 });
    assert.ok(q.won && q.t > 75 && q.t < 110, `${fork} ${past}: ${q.won} ${q.t.toFixed(0)} s`);
    assert.equal(q.log.some((o) => o.what === 'tapir smells' && o.at > 2), past === 'low');
    assert.equal(q.finds, fork === 'find' ? 1 : 0);
    const e = dreamWalk({ late: 0.5, off: 30, loose: true, fork, past, seed: 77 }, 'easy');
    assert.ok(e.won && e.t < 130, `Easy ${fork} ${past}: ${e.won} ${e.t.toFixed(0)} s`);
  }
});
test('no dead end: who runs, hops and lets go as it comes for a while, anywhere, finds on; who always waits till it throws him, too', () => {
  for (const [k, from] of [20, 40, 47, 55, 64, 72, 60, 68].entries()) {
    const r = dreamWalk({ late: 0.3, off: 15, loose: true, seed: 13 + k * 71, fork: k % 2 ? 'find' : 'waits', past: k % 4 < 2 ? 'high' : 'low', lost: [from, from + 15] }, k % 3 === 2 ? 'easy' : 'normal', 240);
    assert.ok(r.won, `lost from ${from} s on: ${r.t.toFixed(0)}`);
  }
  // (and from each twig under a fruit there is a way back up)
  for (const x of [8750, 10310]) { const t = asleep(x, 1540, 5000, 1700); (t.h as unknown as { set(host: unknown, w: string): void }).set(t.sim.e, 'awake'); t.sim.stand(x, 1540); for (let i = 0; i < 400 && t.sim.p.y > 1305; i++) t.sim.frame({ left: true, press: i % 40 === 2 || i % 40 === 13, jump: i % 40 >= 2 && i % 40 < 30 }); assert.ok(t.sim.p.grounded && Math.abs(t.sim.p.y - 1300) < 6, `from ${x}: ${t.sim.p.x.toFixed(0)} ${t.sim.p.y.toFixed(0)}`); }
  // (thrown, he is not in the flower over it; and after a few times it lies long enough for him)
  { const t = toy('road'), W = t.h as unknown as { set(host: unknown, w: string): void }; t.h.hangs = null; t.h.doors = 5; Object.assign(t.h.tapir!, { x: 9310, y: 1540 }); W.set(t.sim.e, 'awake'); t.sim.stand(9300, 1540 - TAPIR.h); t.run(3.2); assert.ok(t.h.log.some((q) => q.what === 'tapir turns over') && !t.h.log.some((q) => q.what.startsWith('hangs') && q.at > 0), 'thrown into the flower'); }
  assert.ok(dreamWalk({ late: 0.35, off: 15, loose: true, seed: 5, pauses: 2.5 }, 'normal', 240).won);
});

/** 8-2 itself (direct/level82.ts): the heart, and what is round it */
const level = (setting: 'normal' | 'easy' = 'normal') => {
  const sim = chairToy(DREAM_TOY, (s) => level82Layout(s), setting), h = (sim.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'dream') as unknown as DreamPiece;
  return { sim, h, exit: () => (sim.stage as { exitTotemX: number }).exitTotemX, run: (secs: number, pad: Pad = {}) => { for (let i = 0; i < secs * 30; i++) sim.frame(pad); } };
};
/** the walk before the tree: how long it is (px) */
const WALKS = WALK_AT[1] - WALK_AT[0];
const asleepAt = (x: number, y: number) => { const t = level(); t.h.hangs = null; t.h.doors = 9; Object.assign(t.h as unknown as { met: boolean }, { met: true }); Object.assign(t.h.tapir!, { x: x - 150, y }); (t.h as unknown as { set(host: unknown, w: string): void }).set(t.sim.e, 'dream'); t.sim.stand(x, y); return t; };
test('8-2 whole, by a hand that knows it: two minutes, a little more or less; up the tree it follows him, and lies under him wherever he wakes', () => {
  for (const [fork, past] of [['waits', 'high'], ['find', 'low']] as const) {
    const q = dreamWalk({ late: 0.15, off: 10, fork, past, seed: 77 }, 'normal', 260, 'level');
    assert.ok(q.won && q.t > 112 && q.t < 150, `${fork}: ${q.won} ${q.t.toFixed(0)}`); assert.equal(q.finds, fork === 'find' ? 1 : 0);
    const B = level().h.row.blooms, first = q.log.findIndex((o) => o.what === 'awake' && B[o.at]?.y < B[7].y - 300), up = q.log.slice(first).filter((o) => o.what === 'awake').slice(0, 4).map((o) => o.at);
    for (const i of up.slice(0, 2)) { const lies = q.log.find((o, k) => o.what === 'tapir lies' && q.log[k + 1]?.what === 'awake' && q.log[k + 1].at === i)!; assert.ok(Math.abs(lies.at - B[i].x) < 60, `at flower ${i} it lies ${lies.at - B[i].x} px off`); }
    // (and the last time not under him but where its fruit hung, before the trunk: between him and the way on)
    const over = q.log.find((o) => o.what === 'tapir lies' && Math.abs(o.at - (BRIDGE_AT[0] + 145)) < 30); assert.ok(over && q.log.some((o) => o.what === 'tapir smells' && o.at === 6 && o.t < over.t), 'it did not lie down where its fruit was');
  }
  assert.ok(dreamWalk({ late: 0.5, off: 30, loose: true, seed: 77 }, 'easy', 300, 'level').won);
});
test('8-2, no dead end: who is lost for a while on the way up to the first flower, or on the tree, finds on', () => {
  for (const [k, from] of [2, 6, 52, 60, 70].entries()) { const r = dreamWalk({ late: 0.3, off: 15, loose: true, seed: 13 + k * 71, fork: k % 2 ? 'find' : 'waits', lost: [from, from + 12] }, k % 2 ? 'easy' : 'normal', 330, 'level'); assert.ok(r.won, `lost from ${from} s on: ${r.t.toFixed(0)}`); }
});
test('the very end: it lies before the door, a rock till he comes; it looks at him, makes room, once, and only then is there a door; he cannot walk by it', () => {
  const t = level(), D = t.h.row.doze!, W = t.h as unknown as { set(host: unknown, w: string): void; woke: boolean }, q = () => t.sim.platforms.find((o) => o.id === t.h.row.tapirId)!;
  t.h.hangs = null; W.woke = true; Object.assign(t.h.tapir!, { x: D.x, y: D.y }); W.set(t.sim.e, 'awake');
  t.sim.stand(D.x - 500, D.y); t.run(2); assert.ok(t.h.room < 0 && t.exit() > 1e5 && Math.abs(q().x + TAPIR.w / 2 - D.x) < 1);
  let last = 0, opened = 0; for (let i = 0; i < 240 && !opened; i++) { t.sim.frame({ right: true }); const x = t.h.tapir!.x; assert.ok(x >= last - 0.01); last = x; if (t.exit() < 1e5) { opened = t.sim.p.x; assert.ok(t.h.room >= TAPIR.looks + TAPIR.eyes, 'the eyes have not looked and shut yet'); } }
  assert.ok(opened > 0 && opened < t.exit() - 30, `the door opened with him at ${opened}, it stands at ${t.exit()}`);
  t.run(3); assert.ok(Math.abs(t.h.tapir!.x - D.to) < 1); assert.equal(t.h.log.filter((o) => o.what === 'tapir opens one eye').length, 1);
});
test('the door says nothing: nobody talks over the eyes in the tree (quietDoor, not the bird\'s alone); with the switch off the world says its line; and nobody comes past the door', () => {
  const said = (quiet: boolean) => {
    const t = level(), D = t.h.row.doze!, W = t.h as unknown as { set(host: unknown, w: string): void; woke: boolean }, e = t.sim.e as unknown as { addFloatingText: (...a: unknown[]) => void; currentStage: { quietDoor?: true; shrineQuiet?: true } }, heard: string[] = [], was = e.addFloatingText.bind(e);
    assert.equal(e.currentStage.quietDoor, true); assert.equal(e.currentStage.shrineQuiet, undefined, 'he is still told to reach the shrine'); if (!quiet) delete e.currentStage.quietDoor;
    e.addFloatingText = (...a) => { heard.push(String(a[0])); was(...a); };
    t.h.hangs = null; W.woke = true; Object.assign(t.h.tapir!, { x: D.x, y: D.y }); W.set(t.sim.e, 'awake'); t.sim.stand(D.to + 60, D.y); t.run(0.1); assert.ok(t.sim.p.x <= t.h.row.doze!.to - 200, `past the door: ${t.sim.p.x}`);
    t.sim.stand(D.x - 300, D.y); t.run(8, { right: true }); return heard;
  };
  assert.deepEqual(said(true), []); assert.equal(said(false).length, 1);
});
test('the mango before the trunk: the tapir smells it only once HE is on the bough beside it, so he sees that he led it there', () => {
  const t = asleepAt(9640 + WALKS, 1722); t.run(6); assert.ok(!t.h.log.some((o) => o.what === 'tapir smells'), 'it went for the fruit by itself');
  t.sim.stand(9950 + WALKS, 1606); t.run(2); assert.ok(t.h.log.some((o) => o.what === 'tapir smells' && o.at === 6), 'he is beside the fruit, and it does not smell it');
});
test('only who is lost is told: by the first flower, awake, and asleep, one line each, once; a hand that finds its way hears none, and the toy says none', () => {
  type W = { set(host: unknown, w: string): void; guided: boolean; hung: Set<number>; step(dt: number, host: unknown): void };
  const t = level(), W = t.h as unknown as W, B = t.h.row.blooms, said: string[] = [], e = t.sim.e as unknown as { guide: (...a: unknown[]) => void }; e.guide = (text, _s, o) => {
    said.push(String(text)); const l = engineGuideLine(String(text), '8-2', o as Parameters<typeof engineGuideLine>[2]); assert.ok(l && helpAllows(l, 'reminders', new Set()) && helpAllows(l, 'teach', new Set()), `not said on Tips, the setting a child has: ${l?.key}`); assert.ok(!helpAllows(l, 'quiet', new Set()));
  };
  t.h.hangs = null; t.sim.stand(3100, 3498); t.run(20); assert.deepEqual(said, [], 'the toy has no guide');
  W.guided = true; t.sim.stand(700, 4128); t.run(20); assert.deepEqual(said, [], 'he is not at the flower yet');
  t.sim.stand(3100, 3498); t.run(11); assert.deepEqual(said, []); t.run(2); assert.deepEqual(said, [LOST.says.first]);
  W.hung.add(0); (W as unknown as { lost: number }).lost = 0; t.run(29); assert.equal(said.length, 1); t.run(2); assert.deepEqual(said.slice(1), [LOST.says.awake]); t.run(40); assert.equal(said.length, 2, 'once');
  // (what still waits its turn as he gets on is taken back: "Sleep on it." came up over him asleep)
  const shut: string[] = [], cb = (t.sim.e as unknown as { callbacks: { onGuide?: (...a: unknown[]) => void } }).callbacks, was = cb.onGuide; cb.onGuide = (...a) => { const o = a[3] as { closes?: string } | undefined; if (o?.closes) shut.push(o.closes); was?.(...a); };
  t.run(1); assert.deepEqual(shut, []); W.set(t.sim.e, 'dream'); t.run(0.1); assert.deepEqual(shut, [LOST.about]); W.set(t.sim.e, 'awake'); t.run(0.1); assert.equal(shut.length, 1, 'nothing waits any more');
  const u = asleepAt(9640 + WALKS, 1722), heard: string[] = []; (u.sim.e as unknown as { guide: (...a: unknown[]) => void }).guide = (text) => { heard.push(String(text)); }; Object.assign(u.h as unknown as W, { guided: true }); (u.h as unknown as W).hung.add(0); u.run(31); assert.deepEqual(heard, [LOST.says.dream]); assert.ok(B.length > 1);
  for (const s of Object.values(LOST.says)) assert.ok(s.split(' ').length <= 12);
});
test('a child stuck at the first flower is helped before any joke: her line does not wait out the 30 s between two lines on Tips, and a joke that waits stays behind it', () => {
  const joke: GuideLine = { key: 'story:joke', text: "My saved joke's gone. It had a bird in it.", kind: 'story', who: 'Dot', source: 'story', waitMs: 60000 }, line = (now: boolean): GuideLine => { const l = engineGuideLine(LOST.says.first, '8-2', { lost: { key: 'struggle:lost:dream:first', now: true } })!; return now ? l : { ...l, soon: undefined, failed: undefined, help: undefined }; }; // (before: no help went ahead of anything. Since 0.10.27 all help for who has failed does, GuideLine.failed)
  // (when the help came up, s after the stage began: the joke sent at `jokeAt`, the help at `helpAt`; `tapAt`: he taps the joke away)
  const at = (now: boolean, jokeAt: number, helpAt: number, tapAt = Infinity): [number, number] => { const q = new GuideQueue(true, TIPS_GAP_MS), up: Record<string, number> = {}; q.fadeK = FADE_K; q.readDone = true; q.seesScreen = true; const seen = new Set<number>();
    for (let ms = 0; ms < 60000; ms += 33) { if (Math.floor(ms / 33) === Math.floor((jokeAt * 1000) / 33)) q.push(joke, ms); if (Math.floor(ms / 33) === Math.floor((helpAt * 1000) / 33)) q.push(line(now), ms); if (ms >= tapAt * 1000 && q.cur?.line.key === 'story:joke') q.tap(ms); const c = q.tick(ms, { danger: false, moveCount: () => 0, px: 3000 }); if (c) { up[c.line.key] ??= ms / 1000; if (!seen.has(c.n) && ms - c.startedAt >= GUIDE.flyMs) { seen.add(c.n); q.onScreen(ms); } } q.drain(); }
    return [up['struggle:lost:dream:first'] ?? Infinity, up['story:joke'] ?? Infinity]; };
  assert.ok(at(true, 4, 14, 10)[0] < 15, `after the joke: ${at(true, 4, 14, 10)}`); assert.ok(at(false, 4, 14, 10)[0] > 30, `what it was like before: ${at(false, 4, 14, 10)}`);
  assert.ok(at(true, 4, 14)[0] < 16, `the joke still up, and read: ${at(true, 4, 14)}`); const both = at(true, 14, 14); assert.ok(both[0] < 16 && both[1] > both[0], `asked for together: ${both}`);
});
test('set off as it rolls, he always has ground under him: at every place it can lie, from either end of its back', () => {
  const L = level82Layout('normal').beats[0].dreams!; let n = 0;
  for (const q of L.awake) {
    if (q[2] < 270 || q[0] < (L.restless ?? 0)) continue;
    for (const f of [0, 1]) for (const on of [-1, 1]) {
      const t = level(), x = f ? q[0] + q[2] - TAPIR.nose : q[0] + TAPIR.nose; Object.assign(t.h.tapir!, { x, y: q[1], face: f ? 1 : -1 }); t.h.hangs = null; t.h.doors = 9; (t.h as unknown as { set(host: unknown, w: string): void }).set(t.sim.e, 'awake');
      if (Math.abs(t.h.tapir!.y - q[1]) > 2) continue;
      t.sim.stand(t.h.tapir!.x + on * 60, q[1] - TAPIR.h); t.run(2.2); if (!t.h.log.some((o) => o.what === 'tapir turns over')) continue; n++;
      t.run(1.6); assert.ok(t.sim.p.grounded && t.sim.p.y < q[1] + 262 && t.h.falls === 0, `thrown off at ${q[0]}, ${on}: ${t.sim.p.x.toFixed(0)} ${t.sim.p.y.toFixed(0)} of ${q[1]}`);
    }
  }
  assert.ok(n >= 12, `${n} places tried`);
});
test('the bridge: over its back he gets to the other side of the tree, and from the bare stump of a branch he does not; from there he gets back up to where he woke', () => {
  const t = level(), W = t.h as unknown as { set(host: unknown, w: string): void; free: number }, [bx, by, bw] = BRIDGE_AT, top = SECOND.dy + 400, tries = (tapir: boolean, x: number, y: number, right: boolean, at: number) => {
    let n = 0, all = 0;
    for (const from of [0, 20, 40]) for (const next of [8, 11, 14, 17]) {
      t.h.hangs = null; t.h.doors = 9; Object.assign(t.h.tapir!, tapir ? { x: bx + bw / 2, y: by, vx: 0, vy: 0 } : { x: 3000, y: 4000 }); W.set(t.sim.e, 'awake'); t.sim.stand(right ? x - from : x + from, y); W.free = 9;
      for (let i = 0; i < 60 && !(i > 8 && (t.sim.p.grounded || t.h.hangs)); i++) t.sim.frame({ right, left: !right && t.sim.p.x > LEDGE[0] + 110, press: i === 1 || i === 1 + next, jump: (i >= 1 && i < 9) || (i >= 1 + next && i < 10 + next) });
      all++; if (t.h.hangs ? !right /* (or the flower over it has him) */ : t.sim.p.grounded && Math.abs(t.sim.p.y - at) < 4) n++;
    }
    return n / all;
  };
  assert.equal(tries(false, bx + bw - 5, by, true, top), 0, 'the way on is there without it');
  assert.ok(tries(true, bx + bw / 2 + 70, by - TAPIR.h, true, top) > 0.8);
  assert.ok(tries(false, bx + 60, by, false, LEDGE[1]) > 0.8, 'he sits on the stump for ever');
});
test('who has fallen back down the tree does not wait for it in vain: it leaves its fruit up there and comes; by the fruit itself it stays', () => {
  const t = level(), F = t.h.row.fruits!, i = F.findIndex((f) => Math.abs(f.x - BRIDGE_AT[0] - 145) < 2), W = t.h as unknown as { set(host: unknown, w: string): void; met: boolean }, low = t.h.row.blooms.findIndex((q) => Math.abs(q.x - (6942 + WALKS + FIRST.dx)) < 30 && q.y > F[i].y + 900);
  W.met = true; t.h.doors = 9; W.set(t.sim.e, 'dream'); t.sim.stand(F[i].x, F[i].y); t.h.eats = i; Object.assign(t.h.tapir!, { x: F[i].x - 92, y: F[i].y + 84 });
  const near = t.h.row.blooms.findIndex((q) => q.x === 6938 + WALKS + FIRST.dx && Math.abs(q.y - F[i].y) < 260); t.h.hangs = { i: near, t: 0, bend: 0 }; for (let k = 0; k < 10; k++) { t.run(0.3); t.h.hangs!.t = 0; t.h.off = 0; } assert.equal(t.h.eats, i);
  t.h.hangs = { i: low, t: 0, bend: 0 }; for (let k = 0; k < 10; k++) { t.run(0.3); t.h.hangs!.t = 0; t.h.off = 0; } assert.ok(t.h.eats === null && Math.abs(t.h.tapir!.y - t.h.row.blooms[low].y) < 500, `it is still up there: ${t.h.tapir!.y} ${t.h.row.blooms[low].y}`);
});
test('set back, he is never made to wake over nothing for ever: at every flower, letting go again and again, he is on his feet in the end', () => {
  const n = level().h.row.blooms.length;
  for (let i = 0; i < n; i++) for (const w of ['awake', 'dream'] as const) {
    const t = level(), W = t.h as unknown as { set(host: unknown, w: string): void; last: number; stood: unknown }; if (t.h.row.blooms[i].beetle) continue;
    t.h.doors = 5; W.set(t.sim.e, w); W.last = i; W.stood = null; t.h.hangs = { i, t: 0, bend: 0 }; let feet = false;
    for (let k = 0; k < 30 * 14 && !feet; k++) { t.sim.frame({}); feet = t.sim.p.grounded && !t.h.hangs; }
    assert.ok(feet, `flower ${i}, ${w}: he falls for ever (${t.h.falls} falls)`);
  }
});
test('8-2, who does what he was taught once more never falls: out of any flower he may come by in either world, he lets go and lands, and at the first two one hop has him in it again', () => {
  for (const setting of ['normal', 'easy'] as const) for (const k of [0, 1, 10, 11]) for (const w of ['awake', 'dream'] as const) {
    const t = level(setting), H = t.h as unknown as { set(host: unknown, w: string): void; met: boolean; last: number }, f = t.h.row.blooms[k]; t.h.doors = 5; H.met = true; Object.assign(t.h.tapir!, { x: f.x - 700, y: f.y + 200 }); H.set(t.sim.e, w); H.last = k; t.h.hangs = { i: k, t: 0, bend: 0 };
    for (let i = 0; i < 240 && (t.h.hangs || !t.sim.p.grounded); i++) t.sim.frame({}); assert.ok(t.h.falls === 0 && t.sim.p.grounded && Math.abs(t.sim.p.x - f.x) < 60 && t.h.world !== w, `flower ${k}, hung in ${w}, ${setting}: falls ${t.h.falls}, x ${Math.round(t.sim.p.x)}, ${t.h.world}`);
    if (k > 1) continue; t.sim.frame({ press: true, jump: true, up: true }); for (let i = 0; i < 30 && !t.h.hangs; i++) t.sim.frame({ jump: i < 9 }); assert.equal((t.h.hangs as { i: number } | null)?.i, k, `flower ${k} from ${t.h.world}, ${setting}: one hop, and he is not in it`);
  }
});
test('a second flick so soon after the one that brought him into a flower does nothing: 0.6 s after it on Normal, 1.1 s on Easy; later it takes him off, as ever', () => {
  for (const [setting, early, late] of [['normal', 0.6, 1], ['easy', 1.1, 1.4]] as const) for (const again of [early, late]) {
    const t = level(setting), f = t.h.row.blooms[4], glass = (t.sim.e as unknown as { input: { touchesDown: number } }).input; t.h.hangs = null; t.h.doors = 4; (t.h as unknown as { set(host: unknown, w: string): void }).set(t.sim.e, 'awake'); glass.touchesDown = 1; t.sim.stand(f.x - 90, 3458); t.run(1.4);
    t.sim.frame({ right: true, press: true, jump: true, up: true }); let i = 1; for (; i < again * 30; i++) t.sim.frame({ right: !t.h.hangs, jump: i < 9 });
    assert.equal((t.h.hangs as { i: number } | null)?.i, 4, `${setting}: he is in it`); t.sim.frame({ press: true, jump: true, up: true }); t.sim.frame({ jump: true }); assert.equal(!!t.h.hangs, again === early, `${setting}, ${again} s after the first`);
  }
});
test('READ-2, 12-26: awake he comes to its back first, its nose lies the way he goes on; it does not turn about as he wakes; and where it has no room under his flower it goes off to its bed while he still hangs there', () => {
  for (const k of [1, 3, 6, 8, 11, 12, 13, 15]) {
    const t = level(), H = t.h as unknown as { set(host: unknown, w: string): void; met: boolean; last: number }, f = t.h.row.blooms[k], T = t.h.tapir!; t.h.doors = 5; H.met = true; Object.assign(T, { x: f.x - 300, y: f.y + 150 }); H.set(t.sim.e, 'dream'); H.last = k; t.h.hangs = { i: k, t: 0, bend: 0 };
    let was = 0, asleep = 0; for (let i = 0; i < 150 && !asleep; i++) { was = T.face; t.sim.frame({}); if (t.h.world === 'awake') asleep = T.face; }
    assert.ok(asleep, `flower ${k}: he wakes`); assert.equal(was, asleep, `flower ${k}: it turned about as he woke`); assert.equal(asleep, lyingAt([...t.h.row.awake, ...t.h.row.both], T.x, T.y, 1), `flower ${k}: its nose lies to the left, and there is room to the right`);
  }
  const t = level(), H = t.h as unknown as { set(host: unknown, w: string): void; met: boolean; last: number }, k = t.h.row.blooms.findIndex((q) => q.decoy && q.x > 9000), f = t.h.row.blooms[k], T = t.h.tapir!; t.h.doors = 5; H.met = true; Object.assign(T, { x: f.x - 60, y: f.y + 140 }); H.set(t.sim.e, 'dream'); H.last = k; t.h.hangs = { i: k, t: 0, bend: 0 };
  let at = 0; for (let i = 0; i < 150 && t.h.world === 'dream'; i++) { at = T.x; t.sim.frame({}); } assert.ok(f.x - at > 130 && T.x < at, `it hung about by him till he woke: ${Math.round(at)}, and lay at ${Math.round(T.x)}`);
});
test('READ-2, 12-26: woken on to its back he hops straight up, and the flower has him again, the first time, at every flower where it lies right under it', () => {
  for (const k of [2, 7, 8, 11]) {
    const t = level(), H = t.h as unknown as { set(host: unknown, w: string): void; met: boolean; last: number }, f = t.h.row.blooms[k], T = t.h.tapir!; t.h.doors = 5; H.met = true; Object.assign(T, { x: f.x, y: f.y + 200 }); H.set(t.sim.e, 'dream'); H.last = k; t.h.hangs = { i: k, t: 0, bend: 0 };
    for (let i = 0; i < 240 && (t.h.hangs || !t.sim.p.grounded); i++) t.sim.frame({}); assert.ok(t.h.world === 'awake' && Math.abs(T.x - f.x) < 60, `flower ${k}: it lies under him`); t.run(0.6);
    t.sim.frame({ press: true, jump: true, up: true }); for (let i = 0; i < 45 && !t.h.hangs; i++) t.sim.frame({ jump: i < 9 }); assert.equal((t.h.hangs as { i: number } | null)?.i, k, `flower ${k}: he hops up, and it is dead`);
  }
});
test('8-2, its petals, its bell and its flags: each petal in one world only; the bell is on the way; never more than two screens without a petal, but in the last dream', () => {
  const t = level(), T = (t.h as unknown as { things: { petals: Array<{ it: { x: number; y: number; hidden?: boolean; collected: boolean }; in: string }>; bell?: { collected: boolean }; flags: Array<{ closed?: boolean; reached: boolean }> } }).things, W = t.h as unknown as { set(host: unknown, w: string): void };
  assert.ok(T.petals.length === t.h.row.petals!.length && T.petals.length >= 18 && T.bell && T.flags.length === 10);
  for (const w of ['dream', 'awake'] as const) { W.set(t.sim.e, w); assert.ok(T.petals.every((q) => !!q.it.hidden === (q.in !== w)) && T.flags.every((f) => !!f.closed === (w !== 'awake'))); }
  const xs = T.petals.map((q) => q.it.x).sort((a, b) => a - b); xs.forEach((x, i) => { if (i) assert.ok(x - xs[i - 1] < 1680, `${xs[i - 1]} to ${x}`); });
  let P = T, got = 0; for (const [fork, past] of [['waits', 'high'], ['find', 'low']] as const) { const q = dreamWalk({ late: 0.15, off: 10, fork, past, seed: 11 }, 'normal', 260, 'level', (_t, H) => { P = (H as unknown as { things: typeof T }).things; }); assert.ok(q.won && P.bell!.collected && P.flags.every((f) => f.reached), 'he went by the bell or a flag'); got = Math.max(got, P.petals.filter((o) => o.it.collected).length); }
  assert.ok(got >= 11 && got < T.petals.length, `${got} petals lie on his way`);
});
test('the first flower: he yawns with both hands in it, and till his yawn is widest a thumb lifted opens nothing; at no other flower', () => {
  const t = level(), p = t.sim.p as unknown as { yawns?: number }; t.sim.stand(3390, 3498); t.h.hangs = { i: 0, t: 0, bend: 0 }; t.run(1); assert.ok(p.yawns! > 0.2 && t.h.off === 0);
  t.run(0.5); assert.ok(t.h.off > 0); t.run(3); assert.ok(t.h.world === 'dream' && p.yawns === undefined);
  t.h.hangs = { i: 1, t: 0, bend: 0 }; t.run(0.8); assert.equal(p.yawns, undefined);
});
