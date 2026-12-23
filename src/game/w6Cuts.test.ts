/** Nothing in World 6 ends on a straight cut (ENG-W6HERD, for DIRECT-61): its climbing trunk's two ends, and the sand at a shelf and under it. */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { barkOf, marksOf, W6_MARKS, W6_TRUNK } from './w6TrunkArt.ts';
import { sandClear, UNDER_FROM, WATER_FRAMES } from './openWaterArt.ts';
import { bedsOf, fitBeds } from './pieces/openWaterPiece.ts';
import { drawMurk, murkBehind, murkShut } from './tideArt.ts';
import { bankOpen, groundBanks } from './protoArt.ts';
import { setSkyHour } from './skyHours.ts';
import type { Platform } from './types.ts';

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

test('a bed under what hangs over it, beside a low step of its own ground, drifts in against the step like any other: it began on a cut (6-4, ENG-W6A); both ways round', () => {
  type B = { x0: number; x1: number; y: number; w0: number; w1: number; endL?: string; endR?: string; bare?: boolean };
  const at: Array<[number, number, number, number]> = [[0, 1526, 700, 174], [700, 1255, 40, 445], [740, 1345, 55, 355], [795, 1390, 1021, 310], [796, 1208, 120, 90], [916, 1130, 600, 130]], W = 1900;
  for (const back of [false, true]) {
    const platforms = at.map(([x, y, width, height], id) => ({ id, x: back ? W - x - width : x, y, width, height, type: 'solid', style: 'log' }));
    const row = { kind: 'clear', x0: back ? W - 1816 : 0, x1: back ? W : 1816, y: 820, bed: 1560 } as never, all = bedsOf(row, platforms as never) as B[];
    fitBeds(row, all as never, platforms as never);
    const b = all.filter((q) => q.y === 1390 && !q.bare);
    assert.equal(b.length, 1, 'one run of sand on that floor');
    assert.equal(back ? b[0].endR : b[0].endL, 'under', 'it ends on a cut against the step');
    assert.ok((back ? b[0].x1 - (W - 795) : 795 - b[0].x0) >= 60, 'and has room to thin out');
  }
});

test('gray under the clear part of a water: behind the ground it runs on in under each bank\'s face, before him it never leaves the water, and over the bed the ground\'s own top stands clear of it', () => {
  const g = globalThis as Record<string, unknown>, was = g.document, soft = { addColorStop: () => undefined };
  const inner = new Proxy({}, { get: (_o, k: string) => (k.startsWith('create') ? () => soft : () => undefined), set: () => true });
  g.document = { createElement: () => ({ getContext: () => inner, width: 0, height: 0 }) };
  try {
    const r = { x0: 1000, x1: 1700 }, view = { x0: 0, x1: 3000, y0: 0, y1: 3000 }, bed = 1980, clear = 1680;
    const drawn = (f: typeof drawMurk): Array<[number, number, number, number]> => {
      const out: Array<[number, number, number, number]> = [];
      f({ set fillStyle(_v: string) { /* any */ }, fillRect: (x: number, y: number, w: number, h: number) => out.push([x, x + w, y, y + h]), drawImage: (...a: number[]) => out.push([a[5], a[5] + a[7], a[6], a[6] + a[8]]) } as never, r, clear, bed, 0, view);
      return out;
    };
    const front = drawn(drawMurk), behind = drawn(murkBehind), low = (q: Array<[number, number, number, number]>, x: number) => Math.max(...q.filter((o) => o[0] <= x && o[1] >= x).map((o) => o[3]));
    assert.ok(front.length && front.every((o) => o[0] >= r.x0 && o[1] <= r.x1), 'before him: over the water alone, never over a bank');
    assert.ok(behind.some((o) => o[0] <= r.x0 - 60) && behind.some((o) => o[1] >= r.x1 + 60), 'behind: in under both faces');
    assert.ok(low(front, 1300) <= bed + 1, 'before him it is gone at the bed');
    for (const x of [r.x0 - 40, 1300, r.x1 + 40]) assert.ok(low(behind, x) > bed, 'and behind, it goes down past it');
    assert.ok(murkShut(clear) < bed - 24, 'no sand is drawn there');
  } finally { g.document = was; }
});

test('a step with something hanging clear over its end has an open end there, its own painted one (6-4: its band ran on past it and stopped on a cut, half a stump with it); hanging down to it, closed; and in a level with no hour of its own as it was', () => {
  const at = (hang: number) => {
    const b = [[150, 1345, 55, 355], [205, 1390, 1021, 310], [206, 1208, 120, hang]].map(([x, y, width, height], id) => ({ id, x, y, width, height, type: 'solid', style: 'log' })) as never as Platform[], banks = groundBanks(b);
    return bankOpen(banks.find((p) => p.y === 1345)!, banks)!.open.right;
  };
  try {
    setSkyHour('w6copper');
    assert.equal(at(90), true, 'clear over it');
    assert.equal(at(136), false, 'down to a hand over it');
    assert.equal(at(400), false, 'past it, a wall beside it');
    setSkyHour(null);
    assert.equal(at(90), false, 'the worlds with no hour');
  } finally { setSkyHour(null); }
});
