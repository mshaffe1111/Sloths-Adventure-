/**
 * THE WORDS OVER HIM ON A TURNING SPIRE (4-9; DIRECT-64): the spire has its own drawing (engine.ts renderSpire) and drew none of them, so "CHECKPOINT!" and the rest were never seen
 * there. They are drawn as on a flat stage, as large, where their place is seen round the spire, and not when it is round the back.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { RealPlay } from './realPlay.ts';
import { circ, type SpireSpec } from './spire/spire.ts';

for (const k of ['HTMLCanvasElement', 'HTMLImageElement', 'OffscreenCanvas', 'ImageBitmap']) (globalThis as Record<string, unknown>)[k] ??= class {};
interface Eng { spire: SpireSpec; camera: { x: number; y: number; viewportWidth: number; viewportHeight: number }; player: { x: number; y: number }; floatingTexts: unknown[]; addFloatingText(t: string, x: number, y: number, c: string, life?: number): void; renderSpire(c: unknown, dpr: number, world: unknown, s: SpireSpec): void; drawPopups(c: unknown): void }
/** a context that draws nothing and writes down each word drawn: its letters, its font, and where on the canvas */
function writer(): { ctx: CanvasRenderingContext2D; words: Array<{ text: string; font: string; x: number; y: number }> } {
  const words: Array<{ text: string; font: string; x: number; y: number }> = [], own: Record<string, unknown> = { font: '', globalAlpha: 1 }, kept: Array<[number, number, number, number]> = [];
  let at: [number, number, number, number] = [0, 0, 1, 1];
  const grad = { addColorStop: () => {} };
  const does: Record<string, (...a: never[]) => unknown> = {
    save: () => { kept.push([...at]); }, restore: () => { at = kept.pop() ?? [0, 0, 1, 1]; },
    translate: (x: number, y: number) => { at = [at[0] + x * at[2], at[1] + y * at[3], at[2], at[3]]; }, scale: (x: number, y: number) => { at = [at[0], at[1], at[2] * x, at[3] * y]; },
    measureText: (s: string) => ({ width: s.length * 8 }), getTransform: () => ({ a: at[2], b: 0, c: 0, d: at[3], e: at[0], f: at[1] }),
    createLinearGradient: () => grad, createRadialGradient: () => grad, createPattern: () => null,
    fillText: (text: string, x: number, y: number) => { words.push({ text, font: String(own.font), x: at[0] + x * at[2], y: at[1] + y * at[3] }); },
  };
  const ctx = new Proxy(own, { get: (o, k: string) => does[k] ?? (k in o ? o[k] : () => undefined), set: (o, k: string, v) => { o[k] = v; return true; } });
  return { ctx: ctx as unknown as CanvasRenderingContext2D, words };
}
/** 4-9 with him at the middle of the view, and one word laid so far round from him */
function seen(view: [number, number], dx: number): ReturnType<typeof writer>['words'] {
  const e = new RealPlay('4-9', 1).e as unknown as Eng, p = e.player, w = writer();
  delete (e as unknown as Record<string, unknown>).addFloatingText;
  Object.assign(e.camera, { viewportWidth: view[0], viewportHeight: view[1], x: p.x - view[0] / 2, y: p.y - view[1] / 2 });
  e.floatingTexts.length = 0;
  e.addFloatingText('CHECKPOINT!', p.x + dx, p.y - 90, '#fde047');
  e.renderSpire(w.ctx, 1, { id: 4 }, e.spire);
  return w.words.filter((q) => q.text === 'CHECKPOINT!');
}
const VIEWS: Array<[number, number]> = [[440, 952], [1168, 540]];

test('a word over him is drawn on the spire, over him, as large as on a flat stage', () => {
  for (const v of VIEWS) {
    const [q, ...more] = seen(v, 0);
    assert.ok(q, `${v}: no word drawn`);
    assert.equal(more.length, 0);
    assert.match(q.font, /^bold 15px /);
    assert.ok(Math.abs(q.x - v[0] / 2) < 1 && Math.abs(q.y - (v[1] / 2 - 90)) < 1, `${v}: at ${q.x}, ${q.y}`);
  }
});

test('a word a quarter of the way to the side stands where that place is seen; one round the back is not drawn', () => {
  const e = new RealPlay('4-9', 1).e as unknown as Eng, r = e.spire.r, v = VIEWS[1];
  const [q] = seen(v, r / 2);
  assert.ok(Math.abs(q.x - v[0] / 2 - (r + e.spire.depth) * Math.sin(0.5)) < 1, `at ${q.x - v[0] / 2} from the middle`);
  assert.equal(seen(v, circ(e.spire) / 2).length, 0);
});
