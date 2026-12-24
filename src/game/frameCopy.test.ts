/** ONE FRAME KEPT AT THE SIZE IT IS DRAWN (frameCopy.ts): the copy is near the drawn size and never under it, made once a size, none where the frame is
 *  drawn near its own; and a bough (protoArt.ts drawBranchArt) goes through it (planted: the sheet itself, RED). */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { devicePx, frameCopy } from './frameCopy.ts';

/** a canvas that counts: what was drawn into the copies */
function counting<T>(fn: (made: Array<{ width: number; height: number }>) => T): T {
  const doc = globalThis.document as unknown as { createElement: (n: string) => unknown };
  const was = doc.createElement, made: Array<{ width: number; height: number }> = [];
  doc.createElement = () => { const c = { width: 0, height: 0, getContext: () => ({ drawImage() {} }) }; made.push(c); return c; };
  try { return fn(made); } finally { doc.createElement = was; }
}
const F = { x: 100, y: 40, w: 900, h: 200 };

test('drawn small: a copy at least the drawn size and never more than 2.5 times it; made once a size; the same sheet and frame share it', () => counting((made) => {
  const sheet = {} as unknown as CanvasImageSource;
  for (const n of [0.06, 0.1, 0.15, 0.2, 0.27, 0.33, 0.4, 0.49]) {
    const s = frameCopy(sheet, F, n);
    assert.notEqual(s.img, sheet, `${n}`);
    assert.ok(s.h >= F.h * n && s.w >= F.w * n, `${n}: ${s.w}x${s.h} is smaller than it is drawn`);
    assert.ok(s.h <= F.h * n * 2.5 + 1, `${n}: ${s.h} for ${F.h * n}`);
    assert.deepEqual([s.x, s.y], [0, 0]);
  }
  const before = made.length;
  assert.equal(frameCopy(sheet, F, 0.33).img, frameCopy(sheet, F, 0.33).img);
  assert.equal(made.length, before, 'no second copy of a size');
  frameCopy(sheet, { ...F, x: 0 }, 0.33);
  assert.equal(made.length, before + 1, 'another frame has its own');
}));

test('drawn near its own size, or with no size to go by: the frame itself, nothing made', () => counting((made) => {
  const sheet = {} as unknown as CanvasImageSource;
  for (const n of [0.5, 0.8, 1, 3, 0, NaN]) assert.deepEqual(frameCopy(sheet, F, n), { img: sheet, ...F });
  assert.equal(made.length, 0);
}));

test('the size a world px has on the phone: the canvas\'s own scale, turned or not; 1 where it cannot be asked', () => {
  const at = (a: number, b: number) => ({ getTransform: () => ({ a, b }) }) as unknown as CanvasRenderingContext2D;
  assert.equal(devicePx(at(2, 0)), 2);
  assert.ok(Math.abs(devicePx(at(0, 1.5)) - 1.5) < 1e-9);
  assert.equal(devicePx({} as CanvasRenderingContext2D), 1);
});

test('a bough is drawn through it, never from the sheet', () => {
  const src = fs.readFileSync(new URL('./protoArt.ts', import.meta.url), 'utf8');
  const fn = src.slice(src.indexOf('export function drawBranchArt'), src.indexOf('const PERCH_TUCK'));
  const loops = [...fn.matchAll(/for \(const c of branchSlices[\s\S]*?ctx\.drawImage\((\w+(?:\.\w+)?)/g)].map((m) => m[1]);
  assert.deepEqual(loops, ['s.img']);
});
