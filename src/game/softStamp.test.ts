/** Soft light is stretched once and stamped after (softStamp.ts, ENG-LIGHT 12-22): when it is made again, and where it lands. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CUT_KEEP, setBackdropHidden } from './backdropOpen.ts';
import { dropSoft, stampSoft } from './softStamp.ts';

interface Cv { width: number; height: number; drew: number[][]; smooth: boolean[]; getContext(): unknown }
const made: Cv[] = [];
const canvas = (k = 2): Cv & { k: number } => {
  const cv = { width: 300, height: 150, drew: [] as number[][], smooth: [] as boolean[], k, getContext: () => ctx }, held: boolean[] = [];
  const ctx = { imageSmoothingEnabled: true, imageSmoothingQuality: 'high', drawImage: (s: Cv, ...a: number[]) => { cv.drew.push([s === small ? 0 : 1, ...a]); cv.smooth.push(ctx.imageSmoothingEnabled); }, getTransform: () => ({ a: cv.k, b: 0, c: 0, d: cv.k, e: 0, f: 0 }), setTransform() {}, save() { held.push(ctx.imageSmoothingEnabled); }, restore() { ctx.imageSmoothingEnabled = held.pop()!; }, isContextLost: () => false };
  made.push(cv);
  return cv;
};
(globalThis as Record<string, unknown>).document = { createElement: () => canvas() };
const small = { width: 50, height: 100 } as unknown as Cv;
const src = small as unknown as HTMLCanvasElement;
const screen = (k = 2) => { dropSoft(); made.length = 0; const cv = canvas(k); return { cv, smooth: cv.smooth, ctx: cv.getContext() as CanvasRenderingContext2D }; };

test('stretched once into the screen\'s own pixels, then stamped one to one, for as long as it stays as it is', () => {
  const s = screen();
  for (let i = 0; i < 30; i++) stampSoft(s.ctx, 'wash', 'dusk', src, 0, 0, 390, 844);
  assert.equal(made.length, 2);
  assert.deepEqual(made[1].drew, [[0, 0, 0, 50, 100, 0, 0, 780, 1688]]);
  assert.equal(s.cv.drew.length, 30);
  assert.ok(s.cv.drew.every((d) => d.join() === '1,0,0,780,1688,0,0,780,1688'), 'never resized on the screen');
  stampSoft(s.ctx, 'wash', 'moon', src, 0, 0, 390, 844);
  assert.equal(made[1].drew.length, 2, 'a new picture on it: made again at once');
  assert.equal(made.length, 2, 'in the same canvas');
});

test('one that only changes size (the camera zooms) is stamped from the one kept, each pixel the nearest, and made at the new size once that stands', () => {
  const s = screen();
  for (let i = 0; i < 20; i++) { s.cv.k = 2 + i * 0.01; stampSoft(s.ctx, 'lamp', 'warm', src, 10, 10, 340, 340); }
  assert.equal(made[1].drew.length, 1, 'never made for a frame that passes');
  assert.equal(s.cv.drew.filter((d) => d[0] === 0).length, 0, 'never stretched over the screen');
  assert.deepEqual(s.cv.drew.at(-1), [1, 0, 0, 680, 680, 22, 22, 745, 745], 'the whole of it, over the place and size asked for');
  assert.equal(s.smooth.filter((v) => !v).length, 19, 'plain-sampled while its size is another');
  for (let i = 0; i < 20; i++) stampSoft(s.ctx, 'lamp', 'warm', src, 10, 10, 340, 340);
  assert.equal(made[1].drew.length, 2, 'the size stands: made at it, once');
  assert.deepEqual(s.cv.drew.at(-1), [1, 0, 0, 745, 745, 22, 22, 745, 745]);
  assert.equal(s.smooth.at(-1), true);
  // (up to 1.25 times its size it stands for the light; past that it is made again, and that one serves on)
  const at = 745 / 340;
  s.cv.k = at * 1.24;
  stampSoft(s.ctx, 'lamp', 'warm', src, 10, 10, 340, 340);
  assert.equal(made[1].drew.length, 2);
  s.cv.k = at * 1.26;
  stampSoft(s.ctx, 'lamp', 'warm', src, 10, 10, 340, 340);
  assert.equal(made[1].drew.length, 3);
  assert.equal(s.smooth.at(-1), true, 'at its own size again');
});

test('several that come to a stand together are made one at a time, not in one frame', () => {
  const s = screen(), names = ['far', 'mid', 'near'], frame = () => { const n = made.slice(1).reduce((a, c) => a + c.drew.length, 0); for (const q of names) stampSoft(s.ctx, q, 'foot', src, 0, 0, 390, 180); return made.slice(1).reduce((a, c) => a + c.drew.length, 0) - n; };
  frame();
  s.cv.k = 2.02;
  const each = Array.from({ length: 60 }, frame);
  assert.equal(each.reduce((a, b) => a + b, 0), 3, 'all three made in the end');
  assert.ok(Math.max(...each) <= 1, each.join());
});

test('a new picture on it every frame is stretched, as before: never made for one stamp', () => {
  const s = screen();
  for (let i = 0; i < 20; i++) stampSoft(s.ctx, 'sun', `t${i}`, src, 0, 0, 390, 500);
  assert.equal(made[1].drew.length, 1);
  assert.equal(s.cv.drew.filter((d) => d[0] === 0).length, 19);
});

test('a part of it: the same place and the same pixels as the whole would give there; no screen to ask, as before', () => {
  const s = screen();
  stampSoft(s.ctx, 'foot', '1', src, 5, 20, 100, 40, 10, 0.25, 0.75);
  assert.deepEqual(s.cv.drew, [[1, 50, 0, 100, 20, 60, 40, 100, 20]]);
  stampSoft(s.ctx, 'foot', '1', src, 5, 20, 100, 40, 0);
  assert.equal(s.cv.drew.length, 1, 'nothing of it: nothing drawn');
  const bare = canvas(), c = bare.getContext() as Record<string, unknown>;
  delete c.getTransform;
  stampSoft(c as unknown as CanvasRenderingContext2D, 'foot', '1', src, 5, 20, 100, 40, 10, 0.25, 0.75);
  assert.deepEqual(bare.drew, [[0, 12.5, 0, 25, 25, 30, 20, 50, 10]]);
  assert.equal(c.imageSmoothingQuality, 'high', 'the context is left as it was');
});

test('behind a solid trunk nothing of it is drawn, and what is open meets with no gap and no pixel twice', () => {
  const s = screen(), at = (y: number, x: number) => s.cv.drew.filter((d) => x >= d[5] && x < d[5] + d[7] && y >= d[6] && y < d[6] + d[8]).length;
  setBackdropHidden({ l: 100, r: 250, t: 0, f: 300, w: 390, h: 844 });
  try { stampSoft(s.ctx, 'pool', 'a', src, 40, 60, 300, 380); } finally { setBackdropHidden(null); }
  for (let y = 0; y < 1000; y += 7) for (let x = 0; x < 780; x += 5) {
    const inside = x >= 80 && x < 680 && y >= 120 && y < 880, under = x >= 200 + CUT_KEEP && x < 500 - CUT_KEEP && y < 600 - CUT_KEEP;
    assert.equal(at(y, x), inside && !under ? 1 : 0, `${x},${y}`);
  }
});
