/** A LIGHT'S SHAFT FALLS ON THE BANK'S TOP (waterLightArt.ts drawLight `lands`, openWaterPiece.ts landsIn; READ-2 in 6-9, 12-23): it ended in a straight line across the earth, at the water's height. */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OpenWaterPiece } from './pieces/openWaterPiece.ts';
import { drawBands } from './openWaterArt.ts';
import { setSkyHour } from './skyHours.ts';
import type { Land } from './waterLightArt.ts';

const row = { x0: 1000, x1: 2000, y: 1100, bed: 1360 }, solid = (x: number, w: number, y: number, height = 1500 - y) => ({ type: 'solid', x, width: w, y, height });
const platforms = [solid(2150, 200, 988), solid(2000, 150, 1034), solid(700, 300, 1034), solid(1000, 1000, 1360), solid(1300, 120, 1000, 130), solid(1990, 200, 500, 80)];
const lands = (x: number, half: number, hour: string | null = 'w6copper'): Land[] => {
  setSkyHour(hour);
  try { return [...(OpenWaterPiece.prototype as unknown as { landsIn(r: object, x: number, h: number): Land[] }).landsIn.call(Object.assign(Object.create(OpenWaterPiece.prototype), { platforms, lands: [] }), row, x, half)]; } finally { setSkyHour(null); }
};

test('the banks it reaches past the water, left to right, each to its own top; not the bed, not a root in the water, not a ledge up in the air', () => {
  assert.deepEqual(lands(1900, 300), [{ a: 2000, b: 2150, y: 1034 }, { a: 2150, b: 2200, y: 988 }]);
  assert.deepEqual(lands(1050, 100), [{ a: 950, b: 1000, y: 1034 }]);
});
test('a light all over the water has none, and a stage with no hour of its own is as ever', () => {
  assert.deepEqual(lands(1500, 200), []);
  assert.deepEqual(lands(1900, 300, null), []);
});
test('a picture in bands stops at its foot, and nothing of it is squeezed', () => {
  const l: number[][] = [], ctx = { drawImage: (_: unknown, ...a: number[]) => l.push(a) } as unknown as CanvasRenderingContext2D, pic = { width: 200, height: 400 } as HTMLCanvasElement;
  drawBands(ctx, pic, 0, 100, 0, 400, () => 1, -50, 50, 250);
  assert.ok(l.length >= 3);
  for (const [, sy, , sh, , y, , h] of l) { assert.ok(y + h <= 250); assert.ok(Math.abs(sh - h) < 1e-9 && Math.abs(sy - y) < 1e-9); }
  assert.equal(Math.max(...l.map((q) => q[5] + q[7])), 250);
});
