/** WHERE A LIT GRAY ENDS AT A BANK (openWaterArt.ts drawPatchEnds, drawBedEnds, murkLeft; the lead, 12-23 on 6-9): its bright top, its water over the bed and the parted murk go on in to the rock,
 *  as far as the light does; with no light there nothing is laid. */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { drawPatchEnds, murkLeft, underBank } from './openWaterArt.ts';
import { setSkyHour } from './skyHours.ts';

const row = { kind: 'gray' as const, x0: 1000, x1: 2000, y: 1100, bed: 1360 }, view = { x0: 0, x1: 4000, y0: 0, y1: 2000 };
const laid = (lamps: Array<{ x: number; r: number }>, x: number, dir: 1 | -1): Array<[number, number, number]> => {
  const l: Array<[number, number, number]> = [], ctx = new Proxy({ globalAlpha: 1 } as Record<string, unknown>, { get: (o, p) => (p === 'drawImage' ? (...a: number[]) => l.push([a[5], a[5] + a[7], o.globalAlpha as number]) : p in o ? o[p as string] : () => undefined), set: (o, p, v) => { o[p as string] = v; return true; } }) as unknown as CanvasRenderingContext2D;
  setSkyHour('w6roof');
  try { drawPatchEnds(ctx, row, lamps, x, dir, 54, 0, view); } finally { setSkyHour(null); }
  return l;
};
test('a light that reaches past the end has its top go on from there, whole at the end and thinning out to where it ends or the rock is', () => {
  for (const [x, dir, lamp] of [[2000, 1, { x: 1800, r: 270 }], [1000, -1, { x: 1200, r: 270 }], [2000, 1, { x: 2000, r: 300 }]] as const) {
    const l = laid([lamp], x, dir), a = Math.min(...l.map((q) => q[0])), b = Math.max(...l.map((q) => q[1]));
    assert.ok(l.length > 0 && Math.abs((dir > 0 ? a : b) - x) < 1, `from the water's own end: ${a} ${b}`);
    assert.ok(b - a <= 84.01);
    const near = l.filter((q) => (dir > 0 ? q[0] - x : x - q[1]) < 2);
    assert.ok(near.some((q) => q[2] > 0.9), 'whole where it takes over');
  }
});
test('no light there: nothing', () => { assert.equal(laid([{ x: 1500, r: 200 }], 2000, 1).length, 0); assert.equal(laid([], 2000, 1).length, 0); });
test('the murk is gone in the middle of a light and whole past its side, evenly between', () => {
  const lamp = [{ x: 0, r: 200 }];
  assert.equal(murkLeft(lamp, 0), 0);
  assert.equal(murkLeft(lamp, 200), 1);
  for (let x = 0; x < 200; x += 6) assert.ok(murkLeft(lamp, x + 6) >= murkLeft(lamp, x) && murkLeft(lamp, x + 6) - murkLeft(lamp, x) < 0.17);
  assert.equal(underBank(), 70);
});
