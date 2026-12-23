/** Nothing in World 6 ends on a straight cut (ENG-W6HERD, for DIRECT-61): its climbing trunk's two ends, and the sand at a shelf and under it. */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { barkOf, marksOf, W6_MARKS, W6_TRUNK } from './w6TrunkArt.ts';
import { sandClear, UNDER_FROM, WATER_FRAMES } from './openWaterArt.ts';
import { bedsOf, fitBeds } from './pieces/openWaterPiece.ts';

test('the trunk\'s bark: an odd number of lengths at any height, so the last meets the foot as it is painted, and none pulled past recognising', () => {
  const one = W6_TRUNK.foot - W6_TRUNK.cap;
  for (let room = one * 0.5; room < one * 20; room += 7) {
    const { n, h } = barkOf(room, one);
    assert.equal(n % 2, 1, `${n} lengths over ${room}`);
    assert.ok(Math.abs(n * h - room) < 1e-6 && h > one * 0.49 && h < one * 2.01, `${n} x ${h} over ${room}`);
  }
});

test('the claw marks: up the whole climb, never far apart, none in the break or the roots, and the same trunk always wears the same ones', () => {
  for (const under of [false, true]) for (let tall = 200; tall < 2400; tall += 37) {
    const top = 500, bottom = top + tall, m = marksOf(1050, top, bottom, under), ys = m.map((q) => q.y).sort((a, b) => a - b);
    assert.deepEqual(marksOf(1050, top, bottom, under), m);
    assert.ok(ys[0] - top <= 90 && bottom - ys[ys.length - 1] <= 90, `${tall} tall: from ${ys[0] - top} under its top to ${bottom - ys[ys.length - 1]} over its foot`);
    assert.ok(ys[0] - W6_MARKS.h / 2 > top && ys[ys.length - 1] + W6_MARKS.h / 2 < bottom - 40);
    for (let i = 1; i < ys.length; i++) assert.ok(ys[i] - ys[i - 1] > W6_MARKS.h && ys[i] - ys[i - 1] < 150, `${tall} tall: ${ys[i] - ys[i - 1]} apart`);
  }
});

test('no end of a sand bed is cut from the middle of a stone, and one is always near enough to reach past', () => {
  assert.ok(sandClear(UNDER_FROM));
  let run = 0;
  for (let x = 0; x < WATER_FRAMES.sand.w * 2; x++) { run = sandClear(x) ? 0 : run + 1; assert.ok(run < 40, `stones all the way from ${x - run} to ${x}`); }
});

test('a knee-deep shelf at a bank over a deep pool: its sand runs in against the bank and thins out, and the pool\'s bed runs in under the shelf\'s side; both ways round', () => {
  type B = { x0: number; x1: number; y: number; w0: number; w1: number; endL?: string; endR?: string; bare?: boolean; top?: number };
  const solid = (x: number, y: number, width: number, height: number, bed = false) => ({ x, y, width, height, type: 'solid', style: 'moss_stone', ...(bed ? { bed } : {}) });
  for (const back of [false, true]) {
    const put = (x: number, w: number) => (back ? 3000 - x - w : x);
    const platforms = [solid(put(0, 660), 100, 660, 900), solid(put(660, 64), 628, 64, 272, true), solid(put(660, 1340), 850, 1340, 90, true), solid(put(2000, 1000), 100, 1000, 900)];
    const row = { kind: 'clear', x0: put(660, 1340), x1: put(660, 1340) + 1340, y: 600, bed: 850 } as never;
    const all = bedsOf(row, platforms as never) as B[];
    fitBeds(row, all as never, platforms as never);
    const beds = all.filter((b) => b.top === undefined && !b.bare);
    const shelf = beds.find((b) => b.y === 628)!, deep = beds.find((b) => b.y === 850)!;
    assert.ok(shelf && deep, 'both beds');
    const [bankEnd, openEnd, underEnd] = back ? [shelf.endR, shelf.endL, deep.endR] : [shelf.endL, shelf.endR, deep.endL];
    assert.equal(openEnd, 'open');
    assert.equal(bankEnd, 'under', 'the shelf\'s sand ends on a cut against its bank');
    assert.equal(underEnd, 'under', 'the pool\'s bed ends on a cut under the shelf');
    assert.ok((back ? shelf.x1 - shelf.w1 : shelf.w0 - shelf.x0) >= 40, 'the shelf\'s tongue');
    assert.ok((back ? deep.x1 - deep.w1 : deep.w0 - deep.x0) >= 60, 'the pool\'s bed under it');
  }
});
