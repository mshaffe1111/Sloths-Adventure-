/**
 * A BANK'S SHADED END IS KEPT, NEVER LENT (groundPaint.ts shadeEnd; ENG-STEPFOOT, 12-22). An end lies on two to six of the ground's squares,
 * and the last few shaded are kept for the next square instead of shaded afresh. Every end is still drawn with its own shade: the same piece
 * at another place, height, side or depth of earth, or with another soft side, never shows another's. World 5's soft side against a wall too.
 */
import './headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';

/** a canvas that remembers what is on it: every call since it was last painted over whole */
interface Cv { id: number; width: number; height: number; on: string; getContext(): unknown }
let ids = 0;
function canvas(): Cv {
  const state: Record<string, unknown> = { globalAlpha: 1, globalCompositeOperation: 'source-over', fillStyle: '#000' }, saved: Array<Record<string, unknown>> = [];
  // (a gradient is its own numbers; a canvas drawn is what is on it)
  const say = (a: unknown): string => (a && typeof a === 'object' ? ('g' in a ? String((a as { g: string }).g) : 'on' in a ? `<${(a as Cv).on || `cv${(a as Cv).width}x${(a as Cv).height}`}>` : 'data' in a ? `px${(a as { data: Uint8ClampedArray }).data.reduce((h, v) => (h * 31 + v) | 0, 7)}` : 'img') : typeof a === 'number' ? a.toFixed(3) : String(a));
  const cv: Cv = { id: ids++, width: 300, height: 150, on: '', getContext: () => ctx };
  const ctx: unknown = new Proxy(state, {
    get: (o, k: string) => {
      if (k in o) return o[k];
      if (k === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
      if (k === 'isContextLost') return () => false;
      if (k === 'save') return () => void saved.push({ ...o });
      if (k === 'restore') return () => void Object.assign(o, saved.pop());
      if (k === 'createImageData' || k === 'getImageData') return (...a: number[]) => { const [w, h] = a.slice(-2); return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4).fill(200) }; };
      if (k.startsWith('create')) return (...a: number[]) => { const gr = { g: `${k}(${a.map((v) => v.toFixed(3)).join()})`, addColorStop(at: number, col: string) { gr.g += `${at}${col}`; } }; return gr; };
      return (...a: unknown[]) => { if (o.globalCompositeOperation === 'copy') cv.on = ''; cv.on += `${k}(${a.map(say).join()})${k.startsWith('fill') ? say(o.fillStyle) : ''}${String(o.globalAlpha)}${String(o.globalCompositeOperation)};`; };
    },
    set: (o, k: string, v) => { o[k] = v; return true; },
  });
  return cv;
}
const g = globalThis as unknown as Record<string, unknown>;
g.document = { createElement: canvas, addEventListener() {}, documentElement: { dataset: {}, style: {} } };
class Img { onload: (() => void) | null = null; complete = true; naturalWidth = 2000; naturalHeight = 2000; width = 2000; height = 2000; #src = ''; get src() { return this.#src; } set src(v: string) { this.#src = v; setTimeout(() => this.onload?.(), 0); } decode() { return Promise.resolve(); } addEventListener(k: string, f: () => void) { if (k === 'load') setTimeout(f, 0); } }
g.Image = Img;
const { drawEnd, warmGround } = await import('./groundPaint.ts');

/** the end drawn on a screen: what was on the canvas laid there */
function shown(w: number, a: End): { on: string; id: number } {
  let got: Cv | null = null;
  const screen = new Proxy({} as Record<string, unknown>, { get: (o, k: string) => (k in o ? o[k] : (...q: unknown[]) => { if (k === 'drawImage') got = q[0] as Cv; }), set: (o, k: string, v) => { o[k] = v; return true; } });
  drawEnd(screen as unknown as CanvasRenderingContext2D, w, a.x, a.y, a.right, a.cut, a.fade, a.depth, undefined, a.room);
  assert.ok(got, 'an end is drawn');
  return { on: (got as Cv).on, id: (got as Cv).id };
}
interface End { x: number; y: number; right: boolean; depth: [number, number]; cut?: number; fade?: number; room?: number }

for (const w of [2, 5]) test(`world ${w}: each end is drawn with its own shade, whatever was drawn before it, and one drawn again soon is not shaded again`, async () => {
  for (let i = 0; i < 50 && !warmGround(w); i++) await new Promise((r) => setTimeout(r, 2));
  assert.ok(warmGround(w), 'the sheet is in');
  // (the same picture for all of them: their x lies in one frame's turn)
  const base: End = { x: 1000, y: 700, right: true, depth: [400, 1200], room: w === 5 ? Infinity : undefined };
  const ends: End[] = [base, { ...base, x: 1000 + 21000 }, { ...base, y: 720 }, { ...base, right: false }, { ...base, depth: [400, 1300] }, { ...base, depth: [300, 1200] }, ...(w === 5 ? [{ ...base, room: 80 }, { ...base, room: 128 }, { ...base, cut: 745, fade: 0 }] : [])];
  // (each alone, with nothing of its own kept: shaded afresh, since more others than are kept come between)
  const own = ends.map((e) => { for (let i = 0; i < 6; i++) shown(w, { ...base, x: 50000 + i * 700, y: 100 + i }); return shown(w, e).on; });
  assert.equal(new Set(own).size, ends.length, 'no two of them look the same: a mix-up would show');
  // (then in every order a run could bring them: dice, the same each time)
  let s = 11;
  for (let i = 0; i < 600; i++) { s = (s * 48271) % 2147483647; const k = s % ends.length; assert.equal(shown(w, ends[k]).on === own[k], true, `end ${k} drawn with another's shade at turn ${i}`); }
  const a = shown(w, ends[0]), b = shown(w, ends[1]), c = shown(w, ends[0]);
  assert.equal(a.id, c.id, 'kept for the next square');
  assert.notEqual(a.id, b.id);
});
