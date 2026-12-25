/** A GREAT STILL PICTURE KEPT IN SQUARES (heldPicture.ts): every px of the view is laid once each frame, by a square or drawn as ever; few squares are made a frame; at rest nothing is painted. */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { drawHeld, dropHeld, HELD, type See } from './heldPicture.ts';
import { setLean } from './lean.ts';

const W = 390, H = 844;
type Cv = { width: number; height: number; getContext: () => unknown; addEventListener: () => void };
/** a canvas that counts, px by px, how often it was laid over */
function screen() {
  let m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }, clip: [number, number, number, number] = [0, 0, W, H], path: [number, number, number, number] = [0, 0, W, H];
  const px = new Uint8Array(W * H), kept: Array<[typeof m, typeof clip]> = [];
  const lay = (x0: number, y0: number, x1: number, y1: number) => { for (const v of [x0, y0, x1, y1]) assert.ok(Math.abs(v - Math.round(v)) < 1e-6, `an edge between two px: ${v}`); for (let y = Math.max(clip[1], Math.round(y0)); y < Math.min(clip[3], Math.round(y1)); y++) for (let x = Math.max(clip[0], Math.round(x0)); x < Math.min(clip[2], Math.round(x1)); x++) px[y * W + x]++; };
  const g = {
    imageSmoothingQuality: 'low', getTransform: () => m, setTransform: (a: number, b: number, c: number, d: number, e: number, f: number) => { m = { a, b, c, d, e, f }; }, save: () => { kept.push([m, clip]); }, restore: () => { [m, clip] = kept.pop()!; },
    beginPath() {}, rect: (x: number, y: number, w: number, h: number) => { path = [x * m.a + m.e, y * m.d + m.f, (x + w) * m.a + m.e, (y + h) * m.d + m.f]; }, clip: () => { const q = path.map(Math.round); clip = [Math.max(0, q[0]), Math.max(0, q[1]), Math.min(W, q[2]), Math.min(H, q[3])]; },
    drawImage: (c: Cv, x: number, y: number, w = c.width, h = c.height) => lay(x * m.a + m.e, y * m.d + m.f, (x + w) * m.a + m.e, (y + h) * m.d + m.f), /** the painter's part of it: it must reach past the cut on every side that is not the view's own, or a rounding shows what is behind */
    whole: (p: See, v: See) => { if (p !== v) assert.ok(p.x0 * m.a + m.e < clip[0] - 1 && p.x1 * m.a + m.e > clip[2] + 1 && p.y0 * m.d + m.f < clip[1] - 1 && p.y1 * m.d + m.f > clip[3] + 1, 'painted past its cut'); lay(...clip); },
  };
  return { g, px };
}

test('at rest it is laid from its squares alone; till they are there, and while the view opens, every px is laid once all the same, and no frame makes more than its few', () => {
  const was = document.createElement; let made = 0;
  (document as { createElement: unknown }).createElement = (): Cv => { made++; return { width: 0, height: 0, addEventListener() {}, getContext: () => ({ setTransform() {}, imageSmoothingQuality: 'low' }) }; };
  setLean(true); dropHeld();
  try {
    const of = {}, frame = (k: number, x: number, y: number) => {
      const { g, px } = screen(), see: See = { x0: x, x1: x + W / k, y0: y, y1: y + H / k }, before = made; let painted = 0;
      g.setTransform(k, 0, 0, k, -Math.round(x * k), -Math.round(y * k));
      assert.ok(drawHeld(g as unknown as CanvasRenderingContext2D, of, see, (to, part) => { if (to === (g as unknown)) { painted++; g.whole(part, see); } return true; }));
      assert.ok(px.every((n) => n === 1), `every px once at size ${k}: ${px.filter((n) => n !== 1).length} are not`);
      assert.ok(made - before <= HELD.aFrame, `${made - before} squares in one frame`);
      return painted;
    };
    for (let i = 0; i < 40; i++) frame(1.1, 5000, 7000);
    assert.equal(frame(1.1, 5000, 7000), 0, 'at rest nothing is painted');
    for (let i = 0; i < 60; i++) frame(1.1, 5000 + i * 7.3, 7000 + i * 11.1);
    for (let i = 0; i <= 50; i++) frame(1.1 - i * 0.012, 5400, 7600);
    for (let i = 0; i < 60; i++) frame(0.5, 5400, 7600);
    assert.equal(frame(0.5, 5400, 7600), 0, 'and at rest again at the new size');
    // (a sheet on its way: nothing is kept, and the answer is the painter's)
    dropHeld(); const { g } = screen(); for (let i = 0; i < 8; i++) assert.equal(drawHeld(g as unknown as CanvasRenderingContext2D, {}, { x0: 0, x1: W, y0: 0, y1: H }, () => false), false);
    // (a stage not drawn lean: painted, and no square made)
    setLean(false); const n = made; let live = 0; for (let i = 0; i < 9; i++) drawHeld(g as unknown as CanvasRenderingContext2D, of, { x0: 0, x1: W, y0: 0, y1: H }, () => { live++; return true; }); assert.deepEqual([live, made], [9, n]);
  } finally { setLean(false); dropHeld(); (document as { createElement: unknown }).createElement = was; }
});
