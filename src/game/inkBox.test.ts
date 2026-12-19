/**
 * A GROUND SQUARE is drawn only where its paint can be (ENG-FALLDRAW, 12-19: 4-42 upright, drawImageScreens over 7.5 at x 2350; the
 * ground's squares were drawn whole, a full screen a frame, over a view the ground covers a fifth of). inkBox.ts trackInk watches a bake's
 * draws and keeps the box they can reach, never smaller than what they paint: every case here is a draw and the box it must hold, or a
 * box it must stay inside. protoArt.ts squarePart then draws that part of a square, on the square's own mapping. RED on 50a044d00 (no
 * inkBox.ts, no squarePart: a square was always drawn whole).
 */
import './headlessDom.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { trackInk, type InkBox } from './inkBox.ts';
import { squarePart } from './protoArt.ts';

/** a canvas context that keeps its transform and state as a real one does, and paints nothing */
class FakeCtx {
  canvas = { width: 200, height: 100 };
  shadowBlur = 0; shadowOffsetX = 0; shadowOffsetY = 0; filter = 'none';
  lineWidth = 1; lineJoin = 'round'; miterLimit = 10;
  m = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
  stack: Array<typeof this.m> = [];
  calls: string[] = [];
  getTransform() { return { ...this.m }; }
  setTransform(a: number, b: number, c: number, d: number, e: number, f: number) { this.m = { a, b, c, d, e, f }; }
  translate(x: number, y: number) { this.m = { ...this.m, e: this.m.e + this.m.a * x + this.m.c * y, f: this.m.f + this.m.b * x + this.m.d * y }; }
  scale(x: number, y: number) { this.m = { ...this.m, a: this.m.a * x, b: this.m.b * x, c: this.m.c * y, d: this.m.d * y }; }
  save() { this.stack.push(this.m); }
  restore() { this.m = this.stack.pop() ?? this.m; }
  beginPath() {} moveTo() {} lineTo() {} rect() {} arc() {} ellipse() {} closePath() {} quadraticCurveTo() {} bezierCurveTo() {}
  clip() {} fill() {} stroke() {} fillRect() {} strokeRect() {} fillText() {} putImageData() {}
  drawImage() { this.calls.push('drawImage'); }
}
const bake = (draw: (g: CanvasRenderingContext2D, f: FakeCtx) => void): InkBox | null => {
  const f = new FakeCtx();
  const g = f as unknown as CanvasRenderingContext2D;
  const t = trackInk(g);
  draw(g, f);
  return t.stop();
};
/** `a` holds `b` */
const holds = (a: InkBox | null, b: InkBox) => !!a && a.x0 <= b.x0 && a.y0 <= b.y0 && a.x1 >= b.x1 && a.y1 >= b.y1;
const inside = (a: InkBox | null, b: InkBox) => !!a && a.x0 >= b.x0 && a.y0 >= b.y0 && a.x1 <= b.x1 && a.y1 <= b.y1;

test('a bake that draws nothing has no ink, and the context is given back as it was', () => {
  const f = new FakeCtx();
  const g = f as unknown as CanvasRenderingContext2D;
  const t = trackInk(g);
  assert.notEqual(Object.getOwnPropertyNames(f).indexOf('drawImage'), -1, 'watched while baking');
  assert.equal(t.stop(), null);
  assert.equal(Object.getOwnPropertyNames(f).indexOf('drawImage'), -1, 'the watch is taken off');
  g.drawImage({} as CanvasImageSource, 0, 0);
  assert.deepEqual(f.calls, ['drawImage'], 'and draws reach the context');
});

test('a draw is held whole, under the transform it is drawn in, and the box stays near it', () => {
  const b = bake((g) => g.drawImage({} as CanvasImageSource, 0, 0, 10, 10, 30, 20, 40, 30));
  assert.ok(holds(b, { x0: 30, y0: 20, x1: 70, y1: 50 }), JSON.stringify(b));
  assert.ok(inside(b, { x0: 24, y0: 14, x1: 76, y1: 56 }), JSON.stringify(b));
  const s = bake((g) => { g.setTransform(2, 0, 0, 2, -40, -10); g.fillRect(30, 10, 20, 15); });
  assert.ok(holds(s, { x0: 20, y0: 10, x1: 60, y1: 40 }), JSON.stringify(s));
  assert.ok(inside(s, { x0: 14, y0: 4, x1: 66, y1: 46 }), JSON.stringify(s));
  // (a transform changed between draws, and given back by restore: each draw under its own)
  const m = bake((g) => { g.fillRect(0, 0, 10, 10); g.save(); g.translate(100, 50); g.fillRect(0, 0, 10, 10); g.restore(); g.fillRect(20, 0, 10, 10); });
  assert.ok(holds(m, { x0: 0, y0: 0, x1: 110, y1: 60 }) && inside(m, { x0: -6, y0: -6, x1: 116, y1: 66 }), JSON.stringify(m));
  const n = bake((g) => { g.save(); g.translate(100, 50); g.fillRect(0, 0, 10, 10); g.restore(); g.fillRect(20, 0, 10, 10); });
  assert.ok(holds(n, { x0: 20, y0: 0, x1: 110, y1: 60 }), `the restore's transform: ${JSON.stringify(n)}`);
  const sc = bake((g) => { g.fillRect(0, 0, 10, 10); g.save(); g.translate(20, 10); g.scale(3, 2); g.fillRect(0, 0, 10, 10); g.restore(); g.fillRect(0, 80, 5, 5); });
  assert.ok(holds(sc, { x0: 0, y0: 0, x1: 50, y1: 85 }) && inside(sc, { x0: -6, y0: -6, x1: 56, y1: 91 }), `a scale after a draw: ${JSON.stringify(sc)}`);
  // (a path: its points as they were drawn, a curve by its control points; a stroke by its width)
  const p = bake((g) => { g.beginPath(); g.moveTo(10, 10); g.bezierCurveTo(10, 80, 60, 80, 60, 10); g.fill(); });
  assert.ok(holds(p, { x0: 10, y0: 10, x1: 60, y1: 80 }), JSON.stringify(p));
  const k = bake((g) => { g.lineWidth = 8; g.beginPath(); g.moveTo(50, 50); g.lineTo(100, 50); g.stroke(); });
  assert.ok(holds(k, { x0: 46, y0: 46, x1: 104, y1: 54 }), JSON.stringify(k));
});

test('a clip cuts the box, and is let go on restore', () => {
  const c = bake((g) => { g.save(); g.beginPath(); g.rect(0, 0, 50, 40); g.clip(); g.fillRect(0, 0, 200, 100); g.restore(); });
  assert.ok(holds(c, { x0: 0, y0: 0, x1: 50, y1: 40 }) && inside(c, { x0: 0, y0: 0, x1: 56, y1: 46 }), JSON.stringify(c));
  const r = bake((g) => { g.save(); g.beginPath(); g.rect(0, 0, 50, 40); g.clip(); g.restore(); g.fillRect(100, 60, 20, 20); });
  assert.ok(holds(r, { x0: 100, y0: 60, x1: 120, y1: 80 }), `the clip outlives its restore: ${JSON.stringify(r)}`);
});

test('a draw whose reach is not known fills its whole clip: a shadow, a filter, text, a Path2D', () => {
  const all = { x0: 0, y0: 0, x1: 200, y1: 100 };
  for (const [name, d] of [
    ['shadow', (g: CanvasRenderingContext2D) => { g.shadowBlur = 6; g.fillRect(10, 10, 4, 4); }],
    ['filter', (g: CanvasRenderingContext2D) => { g.filter = 'blur(4px)'; g.fillRect(10, 10, 4, 4); }],
    ['text', (g: CanvasRenderingContext2D) => g.fillText('x', 10, 10)],
    ['Path2D', (g: CanvasRenderingContext2D) => g.fill({} as Path2D)],
  ] as const) assert.ok(holds(bake(d), all), `${name}: ${JSON.stringify(bake(d))}`);
});

test("a ground square is drawn over its ink box alone, on the whole square's own mapping", () => {
  const cv = { width: 520, height: 520 };
  const s = 2;
  const whole = squarePart(cv, undefined, s, 3, 5)!;
  assert.deepEqual([whole.dx, whole.dy, whole.dw, whole.dh], [768, 1280, 256, 256], 'no box known: the whole square');
  assert.equal(squarePart(cv, null, s, 3, 5), null, 'nothing painted: nothing drawn');
  assert.equal(squarePart(cv, { x0: 0, y0: 0, x1: 3, y1: 520 }, s, 3, 5), null, 'paint only in its pad: nothing drawn');
  const q = squarePart(cv, { x0: 100, y0: 300, x1: 700, y1: 700 }, s, 3, 5)!;
  // (every source pixel lands where the whole square put it)
  const map = (sx: number, sy: number) => [whole.dx + ((sx - whole.sx) * whole.dw) / whole.sw, whole.dy + ((sy - whole.sy) * whole.dh) / whole.sh];
  assert.deepEqual([q.dx, q.dy], map(q.sx, q.sy));
  assert.deepEqual([q.dx + q.dw, q.dy + q.dh], map(q.sx + q.sw, q.sy + q.sh));
  assert.deepEqual([q.sx, q.sy, q.sx + q.sw, q.sy + q.sh], [100, 300, whole.sx + whole.sw, whole.sy + whole.sh], 'cut to the box and the square');
  assert.ok(q.sw * q.sh < whole.sw * whole.sh / 2);
});

test("a shadow or filter set on the context's own setters is followed, and a restore takes it back", () => {
  /** shadow and filter as accessors on the prototype, as a browser's context has them */
  class AccCtx extends FakeCtx {
    constructor() { super(); for (const k of ['shadowBlur', 'shadowOffsetX', 'shadowOffsetY', 'filter']) delete (this as Record<string, unknown>)[k]; }
  }
  Object.defineProperty(AccCtx.prototype, 'shadowBlur', { configurable: true, get(this: { blurV?: number }) { return this.blurV ?? 0; }, set(this: { blurV?: number }, v: number) { this.blurV = v; } });
  for (const k of ['shadowOffsetX', 'shadowOffsetY']) Object.defineProperty(AccCtx.prototype, k, { configurable: true, get(this: Record<string, number>) { return this['_' + k] ?? 0; }, set(this: Record<string, number>, v: number) { this['_' + k] = v; } });
  Object.defineProperty(AccCtx.prototype, 'filter', { configurable: true, get(this: { filterV?: string }) { return this.filterV ?? 'none'; }, set(this: { filterV?: string }, v: string) { this.filterV = v; } });
  // (the saved state for the accessors above: kept on the instance)
  AccCtx.prototype.save = function (this: FakeCtx & { blurV?: number; filterV?: string; acc?: Array<[number, string]> }) { FakeCtx.prototype.save.call(this); (this.acc ??= []).push([this.blurV ?? 0, this.filterV ?? 'none']); };
  AccCtx.prototype.restore = function (this: FakeCtx & { blurV?: number; filterV?: string; acc?: Array<[number, string]> }) { FakeCtx.prototype.restore.call(this); const s = this.acc?.pop(); if (s) [this.blurV, this.filterV] = s; };
  const run = (draw: (g: CanvasRenderingContext2D) => void) => {
    const f = new AccCtx();
    const g = f as unknown as CanvasRenderingContext2D;
    const t = trackInk(g);
    draw(g);
    const b = t.stop();
    assert.equal(Object.getOwnPropertyDescriptor(f, 'shadowBlur'), undefined, 'the watch on the setter is taken off');
    return b;
  };
  const all = { x0: 0, y0: 0, x1: 200, y1: 100 };
  assert.ok(holds(run((g) => { g.shadowBlur = 6; g.fillRect(10, 10, 4, 4); }), all), 'a shadow set: the whole clip');
  assert.ok(holds(run((g) => { g.filter = 'blur(3px)'; g.fillRect(10, 10, 4, 4); }), all), 'a filter set: the whole clip');
  assert.ok(holds(run((g) => { g.shadowOffsetY = 5; g.fillRect(10, 10, 4, 4); }), all), 'a shadow offset set: the whole clip');
  const back = run((g) => { g.save(); g.shadowBlur = 6; g.restore(); g.fillRect(10, 10, 4, 4); });
  assert.ok(holds(back, { x0: 10, y0: 10, x1: 14, y1: 14 }) && inside(back, { x0: 4, y0: 4, x1: 20, y1: 20 }), `the restore took the shadow back: ${JSON.stringify(back)}`);
});
