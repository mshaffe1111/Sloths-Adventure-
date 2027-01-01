/** THE FLYING GRIT IS DRAWN FROM SMALL COPIES (w4Grit.ts smallFor; ENG-W6LEAF, 12-31): never from a picture over 2.5 times too big for it, never from one too small, and a copy is made once */
import './headlessDom.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';

let canvases = 0;
class Pic { onload: null | (() => void) = null; onerror: null | (() => void) = null; complete = true; naturalWidth = 1024; naturalHeight = 146; url = ''; decode() { return Promise.resolve(); } get src() { return this.url; } set src(v: string) { this.url = v; queueMicrotask(() => this.onload?.()); } }
Object.assign(globalThis, { Image: Pic, HTMLImageElement: Pic });
const plain = () => new Proxy({} as Record<string, unknown>, { get: (o, k) => (k in o ? o[k as string] : () => undefined), set: (o, k, v) => { o[k as string] = v; return true; } });
(document as unknown as { createElement: unknown }).createElement = () => { canvases++; const g = plain(); return { width: 0, height: 0, getContext: () => g, addEventListener() {} }; };
const { drawGritBit, w4GritReady } = await import('./w4Grit.ts');

test('a bit of any size, on any phone and at any zoom, comes from a picture at most 2.5 times too big for it, and no copy is too small; the copies are made once', async () => {
  w4GritReady(); await new Promise((r) => setTimeout(r, 5)); assert.ok(w4GritReady());
  let scale = 1; const drawn: Array<{ by: number; small: boolean }> = [];
  const ctx = Object.assign(plain(), { globalAlpha: 1, getTransform: () => ({ a: scale, b: 0 }), drawImage: (im: unknown, _x: number, _y: number, w: number, _h: number, _dx: number, _dy: number, dw: number) => drawn.push({ by: w / (dw * scale), small: !(im instanceof Pic) && (im as { width: number }).width !== 1024 }) }) as unknown as CanvasRenderingContext2D;
  for (const s of [1, 1.6, 2, 3, 3.6]) { scale = s; for (let i = 0; i < 40; i++) drawGritBit(ctx, 0.01, 0, 0, 9, 0, 1); drawn.length = 0;
    for (let size = 5; size <= 24; size++) for (let c = 0; c < 40; c++) assert.ok(drawGritBit(ctx, c * 0.0251, 0, 0, size, 1, 1, c % 2 ? '#7a4a2a' : undefined));
    const worst = Math.max(...drawn.map((d) => d.by)), least = Math.min(...drawn.filter((d) => d.small).map((d) => d.by)); assert.ok(worst <= 2.5, `scale ${s}: ${worst.toFixed(2)}`); assert.ok(least >= 1.1, `scale ${s}: a copy too small, ${least.toFixed(2)}`); }
  const made = canvases; for (let c = 0; c < 400; c++) drawGritBit(ctx, c * 0.0251, 0, 0, 7, 1, 1, '#7a4a2a'); assert.equal(canvases, made);
});
