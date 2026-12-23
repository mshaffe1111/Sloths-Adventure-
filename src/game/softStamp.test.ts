/** Soft light is stretched once and stamped after (softStamp.ts, ENG-LIGHT 12-22): when it is made again, and where it lands. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CUT_KEEP, setBackdropHidden } from './backdropOpen.ts';
import { dropSoft, stampSoft } from './softStamp.ts';

interface Cv { width: number; height: number; drew: number[][]; getContext(): unknown }
const made: Cv[] = [];
const canvas = (k = 2): Cv & { k: number } => {
  const cv = { width: 300, height: 150, drew: [] as number[][], k, getContext: () => ctx };
  const ctx = { imageSmoothingQuality: 'high', drawImage: (s: Cv, ...a: number[]) => void cv.drew.push([s === small ? 0 : 1, ...a]), getTransform: () => ({ a: cv.k, b: 0, c: 0, d: cv.k, e: 0, f: 0 }), setTransform() {}, save() {}, restore() {}, isContextLost: () => false };
  made.push(cv);
  return cv;
};
(globalThis as Record<string, unknown>).document = { createElement: () => canvas() };
const small = { width: 50, height: 100 } as unknown as Cv;
const src = small as unknown as HTMLCanvasElement;
const screen = (k = 2) => { dropSoft(); made.length = 0; const cv = canvas(k); return { cv, ctx: cv.getContext() as CanvasRenderingContext2D }; };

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

test('one that changes every frame (the camera zooms) is stretched as before, and kept again once it stands', () => {
  const s = screen();
  for (let i = 0; i < 20; i++) { s.cv.k = 2 + i * 0.01; stampSoft(s.ctx, 'lamp', 'warm', src, 10, 10, 340, 340); }
  assert.equal(made[1].drew.length, 1);
  assert.equal(s.cv.drew.filter((d) => d[0] === 0).length, 19);
  for (let i = 0; i < 5; i++) stampSoft(s.ctx, 'lamp', 'warm', src, 10, 10, 340, 340);
  assert.equal(made[1].drew.length, 2);
  assert.ok(s.cv.drew.slice(-5).every((d) => d[0] === 1));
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
