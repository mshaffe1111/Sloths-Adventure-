// npx tsx --test src/game/glow.test.ts
/**
 * glow.ts: a glow is baked in halving sizes and drawn from the copy nearest its size on the screen, so no glow is squeezed from a
 * large sheet into a few pixels every frame (PERFORMANCE-RULES.md §8.1) and none is ever drawn larger than it was painted.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { glowCopies, glowPic, glowScale, glowScaleNow, glowView, pickGlow } from './glow.ts';

test('the copies halve from the largest down to 4 px, are made once a colour, and glowPic is still the largest', () => {
  for (const top of [64, 128]) {
    const c = glowCopies('#7dffe0', 'orb', top);
    assert.deepEqual(c.map((q) => q.width), top === 64 ? [64, 32, 16, 8, 4] : [128, 64, 32, 16, 8, 4]);
    assert.ok(c.every((q) => q.width === q.height));
    assert.equal(glowCopies('#7dffe0', 'orb', top), c, 'the same copies every time (nothing is made per frame)');
  }
  assert.equal(glowPic('#7dffe0'), glowCopies('#7dffe0', 'orb', 64)[0]);
  assert.notEqual(glowCopies('#7dffe0', 'fly')[0], glowCopies('#7dffe0', 'orb')[0], 'a shape has its own copies');
});

test('pickGlow: the smallest copy still at least as big as the glow on the screen: never drawn larger than painted, never shrunk to less than half; size unknown, the largest', () => {
  const copies = glowCopies('#ff7a1a', 'orb', 128);
  let checked = 0;
  for (let across = 0.5; across <= 300; across += 0.5) {
    const w = pickGlow(copies, across).width;
    if (across <= 128) assert.ok(w >= across, `${across} px across is drawn from ${w} px: enlarged`);
    else assert.equal(w, 128, 'past the largest copy, the largest (as it always was)');
    if (across >= 4) assert.ok(w < 2 * across || w === 128 && across > 64, `${across} px across is drawn from ${w} px: shrunk over 2x`);
    assert.ok(w / across <= 2.5 || across < 1.6, `${across} px across from ${w} px is over the 2.5x limit`);
    checked++;
  }
  assert.equal(checked, 600);
  for (const unknown of [0, -3, NaN]) assert.equal(pickGlow(copies, unknown).width, 128);
});

test('glowScale: the scale the engine gave for ITS canvas while it draws the world; any other canvas, or after it is done, unknown (0)', () => {
  const a = {} as CanvasRenderingContext2D, b = {} as CanvasRenderingContext2D;
  assert.equal(glowScale(a), 0);
  glowView(a, 1.44);
  assert.equal(glowScale(a), 1.44);
  assert.equal(glowScale(b), 0, 'a bake canvas is not the view: its glows come from the largest copy');
  glowView(a, NaN);
  assert.equal(glowScale(a), 0);
  glowView(a, 2);
  glowView(null);
  assert.equal(glowScale(a), 0);
});

test("glowScaleNow: the engine's word where it gave one; else the canvas's own transform (a scale, turned or not); no transform to read, unknown", () => {
  let reads = 0;
  const own = { getTransform: () => (reads++, { a: 1.2, b: 0.9, c: -0.9, d: 1.2, e: 40, f: 7 }) } as unknown as CanvasRenderingContext2D;
  assert.equal(glowScaleNow(own), 1.5);
  assert.equal(reads, 1);
  glowView(own, 2.22);
  assert.equal(glowScaleNow(own), 2.22, "the engine's word, and the transform is not read");
  assert.equal(reads, 1);
  glowView(null);
  assert.equal(glowScaleNow({} as CanvasRenderingContext2D), 0);
});
