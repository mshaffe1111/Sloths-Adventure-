/** WHICH FILTER A PICTURE IS DRAWN WITH (plainDraw.ts, ENG-LIGHT 12-23): plain at its own size or enlarged, the finest where it is shrunk. */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterFor, noteScale, WATER_PLAIN } from './plainDraw.ts';
import { drawDarkTops } from './darkTops.ts';
import { drawCanopy, drawRoof } from './roofLeafArt.ts';

const at = (a: number, b = 0) => noteScale({ getTransform: () => ({ a, b }) } as unknown as CanvasRenderingContext2D);

test('enlarged or near its size: plain; shrunk: fine, or a reed\'s tip comes out jagged', () => {
  at(1.77);
  assert.equal(filterFor(320, 640), 'low', 'an arch, enlarged three and a half times');
  assert.equal(filterFor(2, 1), 'low', 'water baked at two px a world px');
  assert.equal(filterFor(400, 90), 'high', 'a reed bed shrunk');
  at(3);
  assert.equal(filterFor(400, 90), 'high');
  at(1.3);
  assert.equal(filterFor(2, 1), 'high');
  assert.equal(filterFor(2, 1, WATER_PLAIN), 'low', 'the water of a view that stands off');
  at(1);
  assert.equal(filterFor(2, 1, WATER_PLAIN), 'high', 'a small screen shrinks that water by half');
  at(0, 2);
  assert.equal(filterFor(2, 1), 'low', 'a turned one is read by its length');
  noteScale({} as CanvasRenderingContext2D);
  assert.equal(filterFor(2, 1), 'low', 'no scale to read: as it was');
});

test('whoever asks for it puts the frame\'s own filter back', () => {
  const ctx = { globalAlpha: 1, imageSmoothingQuality: 'high', save() {}, restore() {}, translate() {}, scale() {}, rotate() {}, drawImage() {} } as unknown as CanvasRenderingContext2D;
  drawDarkTops(ctx, [{ x: 0, y: 100, width: 300, height: 200, type: 'solid' }], { x: 0, y: 0, w: 390, h: 844 }, () => 0.2, 1);
  drawCanopy(ctx, 0, 300, 200, 0);
  drawRoof(ctx, 100, 200, 90, 0.5, 1);
  assert.equal(ctx.imageSmoothingQuality, 'high');
});
