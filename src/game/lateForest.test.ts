/**
 * A FOREST THAT COMES WHILE HE PLAYS (ENG-LIGHT, 12-25; DIRECT-63's find; scenery.ts lateCut). It faded in from its full-size pictures, and the first draw of each unpacked it: three in one frame,
 * 215 to 290 ms. Now the plain sky stays while the strips are cut to size, a slice a frame; then the forest is there under a plain sky that fades. In a browser: 7-5 and 3-2, the backdrop's files
 * held back till he plays.
 *   npx tsx --test src/game/lateForest.test.ts
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

/** pictures whose files come when the test says */
class Pic {
  static all: Pic[] = [];
  complete = false; naturalWidth = 0; naturalHeight = 0; width = 0; height = 0; src = ''; decoding = '';
  constructor() { Pic.all.push(this); }
  decode(): Promise<void> { return new Promise(() => {}); }
  addEventListener(): void {}
  in(): void { this.complete = true; this.width = this.naturalWidth = 3520; this.height = this.naturalHeight = 1736; }
}
const G = globalThis as unknown as Record<string, unknown>;
class Canvas {}
G.Image = Pic; G.HTMLImageElement = Pic; G.HTMLCanvasElement = Canvas;
/** each stamp: what, into which canvas, how see-through */
let stamps: Array<{ src: unknown; into: unknown; a: number }> = [];
const canvas = (w = 1, h = 1) => {
  const cv = Object.assign(new Canvas() as Record<string, unknown>, { width: w, height: h, style: {}, addEventListener() {} }) as Record<string, unknown>, st: Record<string, unknown> = { canvas: cv, globalAlpha: 1, globalCompositeOperation: 'source-over', imageSmoothingQuality: 'high' }, kept: Array<Record<string, unknown>> = [];
  let m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
  const own: Record<string, unknown> = {
    save: () => void kept.push({ ...st, m }), restore: () => { const q = kept.pop(); if (q) { m = q.m as typeof m; Object.assign(st, q); } },
    getTransform: () => ({ ...m }), setTransform: (a: number, b: number, c: number, d: number, e: number, f: number) => void (m = { a, b, c, d, e, f }),
    drawImage: (src: unknown) => void stamps.push({ src, into: cv, a: st.globalAlpha as number }),
    getImageData: (_x: number, _y: number, W: number, H: number) => ({ width: W, height: H, data: new Uint8ClampedArray(W * H * 4) }), createImageData: (W: number, H: number) => ({ width: W, height: H, data: new Uint8ClampedArray(W * H * 4) }),
    createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), createPattern: () => ({}), measureText: () => ({ width: 10 }),
  };
  const g = new Proxy(own, { get: (t, k) => t[k as string] ?? st[k as string] ?? (() => {}), set: (_t, k, v) => ((st[k as string] = v), true) });
  cv.getContext = () => g;
  return { cv, g: g as unknown as CanvasRenderingContext2D };
};
(G.document as Record<string, unknown>).createElement = () => canvas().cv;
const { renderScenery, unseenFrame, warmScenery } = await import('./scenery.ts'), { FADE_IN_MS, setBackdropStage, setStripFiles, standNow } = await import('./paintedBackdrops.ts');
const names = ['w1', 'w2', 'w3', 'w4'], parts = ['far', 'mid', 'near', 'sky'];
setStripFiles(Object.fromEntries(names.flatMap((s) => parts.map((p) => [`../assets/backdrops/${s}-${p}.webp`, `/${s}-${p}.webp`]))));

const VW = 1168, VH = 540, main = canvas(1688, 780);
/** one frame of world `w`; what it stamped: full-size pictures on the screen, and pictures at all (each is unpacked by its first draw) */
const frame = (w: number, play: boolean) => {
  main.g.setTransform(1688 / VW, 0, 0, 1688 / VW, 0, 0); stamps = [];
  renderScenery(main.g, w, 700, 460, VW, VH, 10, false, VH, play);
  const full = stamps.filter((q) => q.into === main.cv && q.src instanceof Pic).length, strips = stamps.filter((q) => q.into === main.cv && (q.src as { width?: number }).width! > 300 && !(q.src instanceof Pic)).length;
  return { full, strips, pics: new Set(stamps.filter((q) => q.src instanceof Pic).map((q) => q.src)).size };
};
/** the world's files come in, and its set stands */
const come = (w: number) => { Pic.all.filter((p) => p.src.includes(`/w${w}-`)).forEach((p) => p.in()); assert.ok(standNow(`w${w}`), 'its files are in, and it stands'); };

test('in play the plain sky stays while the strips are cut, no frame unpacks more than one strip and its sky, none is ever drawn at its full size, and then the forest comes in under a sky that fades', async () => {
  setBackdropStage('1-2');
  for (let i = 0; i < 5; i++) assert.deepEqual(frame(1, true), { full: 0, strips: 0, pics: 0 }, 'on its way: a plain sky');
  come(1);
  const seen: Array<ReturnType<typeof frame>> = [];
  while (!seen.at(-1)?.strips && seen.length < 200) seen.push(frame(1, true));
  assert.ok(seen.length >= 12 && seen.length <= 40, `the forest is there after ${seen.length} frames`);
  assert.ok(seen.every((q) => q.full === 0), 'never at its full size on the screen');
  assert.ok(seen.every((q) => q.pics <= 2), `one strip a frame at most, and its sky: ${seen.map((q) => q.pics)}`);
  // (the frame it is there, the sky over it is whole; then less of it each time, and none after FADE_IN_MS)
  const over = () => { const last = stamps.filter((q) => q.into === main.cv && (q.src as { width?: number }).width === 4).at(-1); return last ? last.a : 0; };
  const a: number[] = [over()];
  for (let i = 0; i < 8; i++) { await new Promise((r) => setTimeout(r, 45)); assert.equal(frame(1, true).full, 0); a.push(over()); }
  assert.ok(a[0] > 0.8, `${a}`); assert.ok(a.every((v, i) => !i || v < a[i - 1] || v === 0), `${a}`); assert.equal(a.at(-1), 0);
});

test('what is no play (the map, a menu) has it at once, as ever; and so has the title card, whenever it cuts them', () => {
  setBackdropStage('3-2');
  assert.equal(frame(3, false).strips, 0); come(3);
  const now = frame(3, false); assert.ok(now.full + now.strips > 0, 'the very next picture shows it');
  setBackdropStage('4-2');
  frame(4, true); come(4); frame(4, true);
  assert.equal(warmScenery(4, 700, 460, VW, VH, 1688 / VW), true, 'the title card cuts all of it, though a frame under it had begun');
  const q = frame(4, true); assert.ok(q.full + q.strips > 0, `and the next frame shows it: ${JSON.stringify(q)}`);
});

test('a frame nobody sees, under the title card, draws no strip at its full size (each was unpacked for it); any other frame before they are cut does, and once they are cut both show the forest', async () => {
  setBackdropStage('2-2'); frame(2, false); come(2);
  const hidden = () => { let q = frame(2, false); unseenFrame(() => { q = frame(2, false); }); return q; };
  assert.ok(frame(2, false).full > 0, 'a menu shows it from its full-size pictures');
  assert.equal(hidden().full, 0);
  assert.throws(() => unseenFrame(() => { throw new Error('a frame that cannot draw yet'); }), /cannot draw/);
  assert.ok(frame(2, false).full > 0, 'one that failed leaves nothing behind');
  warmScenery(2, 700, 460, VW, VH, 1688 / VW);
  await new Promise((r) => setTimeout(r, FADE_IN_MS + 20)); // (whole: while it fades in over the plain sky it is its full-size pictures)
  for (const q of [hidden(), frame(2, false)]) { assert.equal(q.full, 0); assert.ok(q.strips > 0); }
});

test('it is wired: every frame the stage draws before its strips are cut is one nobody sees, and none after', () => {
  const src = readFileSync(new URL('./stageReady.ts', import.meta.url), 'utf8'), cut = src.indexOf('fitScenery(cfg.worldIndex, engine);'), body = src.indexOf('const early = () => unseenFrame(frame);');
  assert.ok(body > 0 && cut > body);
  const before = src.slice(body + 40, cut), after = src.slice(cut);
  assert.equal(before.match(/\bearly\b/g)?.length, 2); assert.ok(!/\bframe\(\);|picturesIn\(frame/.test(before)); assert.ok(!/\bearly\b/.test(after)); assert.ok(/\bframe\(\);/.test(after));
});
