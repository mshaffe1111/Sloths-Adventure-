/**
 * THE MIST ROOM READS AS A ROOM, NOT A WHITE SCREEN (ENG-MIST; the lead's look at DIRECT-43's stills of 4-3's mist room, 12-15: while the
 * ledges are hidden he stood arms-up in a flat white screen, the mist over his own rock and the whole backdrop; shown, upright, 1.5 of the
 * 5 ledges were on screen).
 *
 * On a toy room shaped as 4-3's (its stand at the end of a floor, the band 20 px past it, from the world's top to its foot, five hidden
 * ledges 220 wide and 80 apart with a turn up, the far floor 80 past the last), laid by the game's own builder (direct/lay.ts) and played
 * by the real engine (RealPlay, the World 4 runtime W4Play):
 *   1  HIDDEN (W4Play.drawBack, the real draw calls, rasterized by this file's small software canvas: SoftCanvas, alpha-composited RGB):
 *      a  the rock he stands on and the near cliff under it are plainly visible: the mist over them is under 0.12 thick;
 *      b  every hidden ledge stays unreadable: the mist over every pixel of each is 0.85 thick or more;
 *      c  the backdrop's big shapes show faintly through the mist over open air: a band of the backdrop keeps a fifth or more of its
 *         contrast somewhere over the gap, so the screen is no flat white;
 *      d  no straight mist edge: down the band's near end, the mist never steps by more than 0.06 between two pixels side by side, and
 *         the place where it is half thick moves 12 px or more up the screen (a soft, uneven edge, never a ruled line).
 *   2  SHOWN (the real camera, updateCamera, at a phone's size upright 390x844 and sideways 844x390): standing on the spot until the
 *      mist settles, he is in the view at EVERY frame (the lead, 12-15: he still has control while it is framed), and at some moment the
 *      view holds the next three hidden ledges (each at least 3/4 of it across the view), or, where three and him do not fit at the
 *      readable cap (bossCamera.ts GIANT_FRAME.max), as many of them as fit with him at the view's near edge; then, while he still
 *      stands, after MIST_LOOK's hold and ease back, the view is exactly the same stand's view with no mist look (no trace: the lead's
 *      ruling 12-17, ENG-MISTREST; the at-rest look included), and at no frame does it jump: 40 px sideways a frame at most
 *      (cameraTurn.test.ts's standard, QA `camjump`), after any eased widening's own move.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { layDirect, type DirectLayout } from './direct/lay.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import * as w4PlayMod from './w4Play.ts';
import { W4Play } from './w4Play.ts';
import { GameEngine } from './engine.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { STILL_TOY } from './direct/stillHarness.ts';
import { GIANT_FRAME } from './bossCamera.ts';
import { HERO_KEEP } from './cameraFollow.ts';
import type { PatienceSpot, PatienceState } from './patience.ts';
import type { Platform } from './types.ts';

// ---------------------------------------------------------------------------------------------------------------------------------------
// a small software canvas: fillRect, paths of arcs, ellipses and rects, linear and radial gradients, globalAlpha, translate and scale, and
// drawImage of another SoftCanvas; RGB, source-over. Enough for W4Play's mist draw, and every call it does not know is counted (`missed`)
// ---------------------------------------------------------------------------------------------------------------------------------------
type RGBA = [number, number, number, number];
const parseColor = (s: string): RGBA => {
  const m = /rgba?\(([^)]+)\)/.exec(s);
  if (m) {
    const p = m[1].split(',').map((q) => parseFloat(q));
    return [p[0], p[1], p[2], p[3] ?? 1];
  }
  if (s[0] === '#') {
    const h = s.length === 4 ? s.slice(1).split('').map((c) => c + c).join('') : s.slice(1, 7);
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 1];
  }
  return [0, 0, 0, 1];
};
class Grad {
  stops: Array<[number, RGBA]> = [];
  constructor(readonly kind: 'lin' | 'rad', readonly a: number[]) {}
  addColorStop(o: number, c: string) { this.stops.push([o, parseColor(c)]); this.stops.sort((p, q) => p[0] - q[0]); }
  at(x: number, y: number): RGBA {
    let u: number;
    if (this.kind === 'lin') {
      const [x0, y0, x1, y1] = this.a;
      const dx = x1 - x0, dy = y1 - y0;
      u = ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy || 1);
    } else {
      const [cx, cy, r0, , , r1] = this.a;
      u = (Math.hypot(x - cx, y - cy) - r0) / (r1 - r0 || 1);
    }
    const s = this.stops;
    if (!s.length) return [0, 0, 0, 0];
    if (u <= s[0][0]) return s[0][1];
    if (u >= s[s.length - 1][0]) return s[s.length - 1][1];
    for (let k = 1; k < s.length; k++) {
      if (u <= s[k][0]) {
        const [o0, c0] = s[k - 1], [o1, c1] = s[k];
        const w = (u - o0) / (o1 - o0 || 1);
        return [0, 1, 2, 3].map((i) => c0[i] + (c1[i] - c0[i]) * w) as RGBA;
      }
    }
    return s[s.length - 1][1];
  }
}
type M = [number, number, number, number, number, number];
type Shape = { kind: 'ellipse'; cx: number; cy: number; rx: number; ry: number; m: M } | { kind: 'rect'; x: number; y: number; w: number; h: number; m: M };
export class SoftCanvas {
  px: Float32Array = new Float32Array(0);
  private w = 0;
  private h = 0;
  /** where the canvas's pixel (0,0) is in the world it draws, and how many world px a pixel is (1 for an image) */
  ox = 0;
  oy = 0;
  missed: string[] = [];
  /** how many pixels the draws have blended (each draw's box on this canvas, clipped to it): the cost a canvas pays per pixel */
  blended = 0;
  private st = { alpha: 1, fill: '#000' as string | Grad, m: [1, 0, 0, 1, 0, 0] as M };
  private stack: Array<typeof this.st> = [];
  private path: Shape[] = [];
  get width() { return this.w; }
  set width(v: number) { this.w = v; this.px = new Float32Array(this.w * this.h * 4); }
  get height() { return this.h; }
  set height(v: number) { this.h = v; this.px = new Float32Array(this.w * this.h * 4); }
  style = {};
  getContext() { return this.ctx; }
  readonly ctx: CanvasRenderingContext2D = new Proxy(this as unknown as Record<string, unknown>, {
    get: (t, k) => {
      if (k in t) { const v = t[k as string]; return typeof v === 'function' ? (v as (...a: unknown[]) => unknown).bind(this) : v; }
      if (k === 'canvas') return this;
      // (a state field: kept, never drawn with)
      return (...a: unknown[]) => { this.missed.push(String(k)); return a.length ? undefined : 0; };
    },
    set: (t, k, v) => {
      if (k === 'globalAlpha') this.st.alpha = v as number;
      else if (k === 'fillStyle') this.st.fill = v as string | Grad;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  save() { this.stack.push({ ...this.st, m: [...this.st.m] as M }); }
  restore() { const s = this.stack.pop(); if (s) this.st = s; }
  translate(x: number, y: number) { const m = this.st.m; m[4] += m[0] * x + m[2] * y; m[5] += m[1] * x + m[3] * y; }
  scale(x: number, y: number) { const m = this.st.m; m[0] *= x; m[1] *= x; m[2] *= y; m[3] *= y; }
  setTransform(a: number, b: number, c: number, d: number, e: number, f: number) { this.st.m = [a, b, c, d, e, f]; }
  /** the transform from local px to this canvas's pixels (as a canvas's own getTransform: device pixels) */
  getTransform() { const m = this.st.m; return { a: m[0], b: m[1], c: m[2], d: m[3], e: m[4] - this.ox, f: m[5] - this.oy }; }
  createLinearGradient(...a: number[]) { return new Grad('lin', a); }
  createRadialGradient(...a: number[]) { return new Grad('rad', a); }
  beginPath() { this.path = []; }
  closePath() {}
  arc(cx: number, cy: number, r: number) { this.path.push({ kind: 'ellipse', cx, cy, rx: r, ry: r, m: [...this.st.m] as M }); }
  ellipse(cx: number, cy: number, rx: number, ry: number) { this.path.push({ kind: 'ellipse', cx, cy, rx, ry, m: [...this.st.m] as M }); }
  rect(x: number, y: number, w: number, h: number) { this.path.push({ kind: 'rect', x, y, w, h, m: [...this.st.m] as M }); }
  /** the canvas's pixel box a local box covers under transform m (no rotation is used by the mist) */
  private box(m: M, x: number, y: number, w: number, h: number) {
    const ax = m[0] * x + m[4], ay = m[3] * y + m[5], bx = m[0] * (x + w) + m[4], by = m[3] * (y + h) + m[5];
    const fx0 = Math.min(ax, bx) - this.ox, fy0 = Math.min(ay, by) - this.oy, fx1 = Math.max(ax, bx) - this.ox, fy1 = Math.max(ay, by) - this.oy;
    return [Math.max(0, Math.floor(fx0)), Math.max(0, Math.floor(fy0)), Math.min(this.w, Math.ceil(fx1)), Math.min(this.h, Math.ceil(fy1)), fx0, fy0, fx1, fy1];
  }
  /** how much of pixel (X, Y) a box's float edges cover (a canvas antialiases a box's edges so) */
  private cover(X: number, Y: number, b: number[]) {
    return Math.max(0, Math.min(X + 1, b[6]) - Math.max(X, b[4])) * Math.max(0, Math.min(Y + 1, b[7]) - Math.max(Y, b[5]));
  }
  private put(i: number, c: RGBA, a: number) {
    const k = i * 4, al = Math.max(0, Math.min(1, c[3] * a));
    if (al <= 0) return;
    const p = this.px;
    for (let q = 0; q < 3; q++) p[k + q] = c[q] * al + p[k + q] * (1 - al);
    p[k + 3] = al + p[k + 3] * (1 - al);
  }
  /** the local point of a canvas pixel's centre under m */
  private local(m: M, X: number, Y: number) { return [(X + 0.5 + this.ox - m[4]) / m[0], (Y + 0.5 + this.oy - m[5]) / m[3]]; }
  private colorAt(x: number, y: number): RGBA { const f = this.st.fill; return typeof f === 'string' ? parseColor(f) : f.at(x, y); }
  fillRect(x: number, y: number, w: number, h: number) {
    const m = this.st.m;
    const b = this.box(m, x, y, w, h);
    const [X0, Y0, X1, Y1] = b;
    this.blended += Math.max(0, X1 - X0) * Math.max(0, Y1 - Y0);
    const solid = typeof this.st.fill === 'string' ? parseColor(this.st.fill) : null;
    for (let Y = Y0; Y < Y1; Y++) for (let X = X0; X < X1; X++) {
      const [lx, ly] = this.local(m, X, Y);
      this.put(Y * this.w + X, solid ?? this.colorAt(lx, ly), this.st.alpha * this.cover(X, Y, b));
    }
  }
  fill() {
    for (const s of this.path) {
      const m = s.m;
      const [X0, Y0, X1, Y1] = s.kind === 'rect' ? this.box(m, s.x, s.y, s.w, s.h) : this.box(m, s.cx - s.rx, s.cy - s.ry, 2 * s.rx, 2 * s.ry);
      for (let Y = Y0; Y < Y1; Y++) for (let X = X0; X < X1; X++) {
        const [lx, ly] = this.local(m, X, Y);
        if (s.kind === 'ellipse' && ((lx - s.cx) / s.rx) ** 2 + ((ly - s.cy) / s.ry) ** 2 > 1) continue;
        this.put(Y * this.w + X, this.colorAt(lx, ly), this.st.alpha);
      }
    }
  }
  drawImage(img: unknown, ...a: number[]) {
    if (!(img instanceof SoftCanvas)) { this.missed.push('drawImage(not a canvas)'); return; }
    const [sx, sy, sw, sh, dx, dy, dw, dh] = a.length >= 8 ? a : a.length >= 4 ? [0, 0, img.w, img.h, a[0], a[1], a[2], a[3]] : [0, 0, img.w, img.h, a[0], a[1], img.w, img.h];
    const m = this.st.m;
    const b = this.box(m, dx, dy, dw, dh);
    const [X0, Y0, X1, Y1] = b;
    this.blended += Math.max(0, X1 - X0) * Math.max(0, Y1 - Y0);
    for (let Y = Y0; Y < Y1; Y++) for (let X = X0; X < X1; X++) {
      const [lx, ly] = this.local(m, X, Y);
      // (bilinear, as a phone's smoothing draws it)
      const fx = sx + ((lx - dx) / dw) * sw - 0.5, fy = sy + ((ly - dy) / dh) * sh - 0.5;
      const ix = Math.floor(fx), iy = Math.floor(fy), wx = fx - ix, wy = fy - iy;
      const c: RGBA = [0, 0, 0, 0];
      for (const [qx, qy, wq] of [[ix, iy, (1 - wx) * (1 - wy)], [ix + 1, iy, wx * (1 - wy)], [ix, iy + 1, (1 - wx) * wy], [ix + 1, iy + 1, wx * wy]] as const) {
        const cx = Math.max(0, Math.min(img.w - 1, qx)), cy = Math.max(0, Math.min(img.h - 1, qy));
        const k = (cy * img.w + cx) * 4, al = img.px[k + 3];
        // (premultiplied while blending, so a feathered rim never darkens)
        for (let q = 0; q < 3; q++) c[q] += img.px[k + q] * wq;
        c[3] += al * wq;
      }
      if (c[3] <= 0) continue;
      this.put(Y * this.w + X, [c[0] / c[3], c[1] / c[3], c[2] / c[3], c[3]], this.st.alpha * this.cover(X, Y, b));
    }
  }
  /** a pixel's colour, at world (x, y) */
  /** device px per world px, and the world's (wx0, wy0) at pixel (0,0) (drawRoom sets them) */
  k = 1;
  wx0 = 0;
  wy0 = 0;
  rgb(x: number, y: number): RGBA {
    const k = (Math.floor((y - this.wy0) * this.k) * this.w + Math.floor((x - this.wx0) * this.k)) * 4;
    return [this.px[k], this.px[k + 1], this.px[k + 2], this.px[k + 3]];
  }
}
// (every canvas the draw makes for itself, its puffs and glows, is a SoftCanvas, so what it paints there is what it draws with)
(globalThis as unknown as { document: { createElement: (t: string) => unknown } }).document.createElement = () => new SoftCanvas();

// ---------------------------------------------------------------------------------------------------------------------------------------
// the room: 4-3's mist room, its numbers (level43.ts room 4 on t-direct-43 9e79a707c), on the 4-32 toy's world
// ---------------------------------------------------------------------------------------------------------------------------------------
const U = 1000, STAND = 120;
export const ROOM = {
  width: 4200, height: 2000, spawn: 300, edge: 1500, far: 3080, exit: 3900,
  hid: [[1580, 1800, U], [1880, 2100, U], [2180, 2400, U - 50], [2480, 2700, U - 50], [2780, 3000, U]] as ReadonlyArray<readonly [number, number, number]>,
} as const;
const R = ROOM;
const roomLayout = (): DirectLayout => ({
  width: R.width, height: R.height, spawn: { x: R.spawn, floor: U }, exit: { x: R.exit, floor: U }, waterY: U + 880,
  beats: [
    { name: 'the walk', x0: 0, x1: 900, floors: [{ x0: 0, x1: 900, y: U, style: 'moss_stone' }] },
    {
      name: 'the mist', x0: 900, x1: R.far,
      floors: [{ x0: 900, x1: R.edge, y: U, style: 'moss_stone' }],
      softWater: [{ x0: R.edge, x1: R.far, back: { x: R.edge - STAND / 2, floor: U } }],
      patience: [{
        id: 'r4', kind: 'mist', x0: R.edge - STAND, x1: R.edge, floor: U, fill: 3.5,
        hides: R.hid.map(([x0, x1, y]) => ({ x0, x1, y })),
        area: { top: 0, bottom: R.height, x0: R.edge + 20, x1: R.far - 20 }, view: { x: (R.edge + R.far) / 2, y: U - 60 },
      }],
    },
    {
      name: 'the far floor', x0: R.far, x1: R.width,
      floors: [{ x0: R.far, x1: R.width, y: U, style: 'moss_stone' }],
      flags: [{ x: R.far + 200, floor: U }],
    },
  ],
});

type Laid = { platforms: Platform[]; vines: never[]; proto: { w4: { patience: PatienceSpot[] } } };
const lay = () => layDirect(threadFixtureLevel(STILL_TOY), roomLayout(), 'normal') as unknown as Laid;
const hiddenIds = (st: Laid) => st.proto.w4.patience.find((q) => q.kind === 'mist')!.hides!;

/** the room drawn as the engine draws it at a view (world px): a backdrop of big shapes (tall light and dark columns 160 wide, the
 *  painted rocks' scale), every floor and ledge as a dark rock body 90 deep, then W4Play's own drawBack (the mist bank, its puffs, the
 *  settle glow); `level` how far the mist has settled (0 hidden, 1 shown) */
function drawRoom(view: { x0: number; x1: number; y0: number; y1: number }, level: number, t = 3.7) {
  const st = lay();
  const w = new W4Play(st.proto.w4 as never, st.platforms, st.vines);
  const i = st.proto.w4.patience.findIndex((q) => q.kind === 'mist');
  (w as unknown as { patience: PatienceState[] }).patience[i] = { ...(w as unknown as { patience: PatienceState[] }).patience[i], level };
  const c = new SoftCanvas();
  c.width = Math.round((view.x1 - view.x0) * K);
  c.height = Math.round((view.y1 - view.y0) * K);
  c.k = K;
  c.wx0 = view.x0;
  c.wy0 = view.y0;
  const ctx = c.ctx;
  // (world px to the phone's device px: the engine's own transform, at an upright 390-wide phone's scale)
  ctx.setTransform(K, 0, 0, K, -view.x0 * K, -view.y0 * K);
  for (let x = Math.floor(view.x0 / 160) * 160; x < view.x1; x += 160) {
    ctx.fillStyle = Math.round(x / 160) % 2 ? '#3f6b5a' : '#a9c4b5';
    ctx.fillRect(x, view.y0, 160, view.y1 - view.y0);
  }
  ctx.fillStyle = '#2b2b30';
  for (const p of st.platforms) if (p.y < view.y1 && p.y > view.y0 - 100) ctx.fillRect(p.x, p.y, p.width, 90);
  c.missed.length = 0;
  c.blended = 0;
  w.drawBack(ctx, t, view, [], st.platforms);
  return { c, st, w };
}
/** how thick the mist is over a world pixel: how far its colour has gone from what lay under it toward the mist's own (0..1), read
 *  against the same room drawn with no mist at all */
const lum = (c: RGBA) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
function thickness(c: SoftCanvas, bare: SoftCanvas, x: number, y: number): number {
  const a = lum(c.rgb(x, y)), b = lum(bare.rgb(x, y));
  // (the mist's colour is about 223,231,238: its lum ~229)
  return Math.max(0, Math.min(1, (a - b) / (229 - b || 1)));
}
function bareRoom(view: { x0: number; x1: number; y0: number; y1: number }) {
  const st = lay();
  const c = new SoftCanvas();
  c.width = Math.round((view.x1 - view.x0) * K);
  c.height = Math.round((view.y1 - view.y0) * K);
  c.k = K;
  c.wx0 = view.x0;
  c.wy0 = view.y0;
  const ctx = c.ctx;
  // (world px to the phone's device px: the engine's own transform, at an upright 390-wide phone's scale)
  ctx.setTransform(K, 0, 0, K, -view.x0 * K, -view.y0 * K);
  for (let x = Math.floor(view.x0 / 160) * 160; x < view.x1; x += 160) {
    ctx.fillStyle = Math.round(x / 160) % 2 ? '#3f6b5a' : '#a9c4b5';
    ctx.fillRect(x, view.y0, 160, view.y1 - view.y0);
  }
  ctx.fillStyle = '#2b2b30';
  for (const p of st.platforms) if (p.y < view.y1 && p.y > view.y0 - 100) ctx.fillRect(p.x, p.y, p.width, 90);
  return c;
}

/** device px per world px on an upright 390 x 844 phone at 2x (440 world px across: cameraFollow.ts PORTRAIT_VIEW_W): never a whole
 *  number, so a join between two fills falls inside a pixel, as on the phone */
const K = (390 / 440) * 2;
// the upright view on the stand, as the engine places it (440 world px across, him a third in), and a little taller than the screen
const VIEW = { x0: R.edge - 300, x1: R.edge + 1600, y0: U - 600, y1: U + 400 };

/** the room hidden, drawn once for the four checks */
let drawn: { c: SoftCanvas; st: Laid; bare: SoftCanvas } | null = null;
const hidden = () => {
  if (!drawn) { const { c, st } = drawRoom(VIEW, 0); drawn = { c, st, bare: bareRoom(VIEW) }; }
  return drawn;
};

test('1 hidden: every call the mist draw makes is one the software canvas draws', () => {
  assert.deepEqual([...new Set(hidden().c.missed)], []);
});

test('1a hidden: the rock he stands on and the near cliff under it are plainly visible', () => {
  const { c, bare } = hidden();
  let worst = 0, at = '';
  for (let x = R.edge - STAND; x < R.edge; x += 2) for (let y = U + 20; y < U + 90; y += 3) {
    const k = thickness(c, bare, x, y);
    if (k > worst) { worst = k; at = `${x},${y}`; }
  }
  assert.ok(worst < 0.12, `(a) the mist over his own rock is ${worst.toFixed(2)} thick at ${at} (wanted under 0.12: plainly visible)`);
});

test('1b hidden: every hidden ledge stays unreadable', () => {
  const { c, st, bare } = hidden();
  const ids = new Set(hiddenIds(st));
  const ledges = st.platforms.filter((p) => ids.has(p.id));
  assert.equal(ledges.length, 5);
  for (const p of ledges) {
    let thin = 1, where = '';
    for (let x = p.x; x < p.x + p.width; x += 2) for (let y = p.y; y < p.y + 90; y += 3) {
      const k = thickness(c, bare, x, y);
      if (k < thin) { thin = k; where = `${x},${y}`; }
    }
    assert.ok(thin >= 0.85, `(b) the hidden ledge at ${p.x} shows through: the mist is only ${thin.toFixed(2)} thick at ${where}`);
  }
});

test("1c hidden: the backdrop's big shapes show faintly through the mist over open air (no flat white screen)", () => {
  const { c, bare } = hidden();
  // (the contrast between a light column and the dark one beside it, 350 px over the ledges' tops, against the same pair with no mist)
  let best = 0;
  for (let x = R.edge + 120; x + 160 < R.far - 100; x += 160) {
    const y = U - 350;
    const d = Math.abs(lum(c.rgb(x + 40, y)) - lum(c.rgb(x + 200, y))), d0 = Math.abs(lum(bare.rgb(x + 40, y)) - lum(bare.rgb(x + 200, y)));
    best = Math.max(best, d / d0);
  }
  assert.ok(best >= 0.2, `(c) the backdrop keeps only ${(best * 100).toFixed(0)}% of its contrast through the mist over the gap (a flat white screen; wanted 20% or more)`);
});

test("1d hidden: no straight mist edge: the band's near end is soft and uneven", () => {
  const { c, bare } = hidden();
  let step = 0, stepAt = '';
  const halves: number[] = [];
  for (let y = U - 500; y < U + 300; y += 10) {
    // (half of the row's own thickness well inside the band: a ramp the same in every row is a ruled edge, however soft)
    const full = thickness(c, bare, R.hid[0][0] + 40, y);
    let prev = thickness(c, bare, R.edge - 40, y), half = NaN;
    // (every device pixel across: a seam is one pixel wide)
    // (across the soft end and on past where the drifting puffs fade in, 500 px)
    for (let x = R.edge - 40 + 1 / K; x < R.edge + 500; x += 1 / K) {
      const k = thickness(c, bare, x, y);
      // (only where the backdrop does not change under it: a column's own edge is the backdrop's, not the mist's)
      if (Math.floor(x / 160) === Math.floor((x - 1 / K) / 160) && Math.abs(k - prev) > step) { step = Math.abs(k - prev); stepAt = `${x},${y}`; }
      if (Number.isNaN(half) && k >= 0.5 * full) half = Math.round(x);
      prev = k;
    }
    if (!Number.isNaN(half)) halves.push(half);
  }
  assert.ok(step <= 0.06, `(d) the mist steps by ${step.toFixed(2)} between two pixels at ${stepAt}: a hard edge`);
  assert.ok(halves.length > 10 && Math.max(...halves) - Math.min(...halves) >= 12, `(d) the band's edge is a ruled line: its half-thick x runs ${Math.min(...halves)}..${Math.max(...halves)} up the screen`);
});

test("1e hidden: the near edge billows: no straight run over 40 px up the screen, and its fade runs across the gap from his ground", () => {
  const { c, bare } = hidden();
  // (where the mist is half as thick as it is just past the first ledge, every 4 px up the screen, to a tenth of a world px)
  const rows: Array<{ y: number; half: number }> = [];
  for (let y = U - 500; y < U + 300; y += 4) {
    const full = thickness(c, bare, R.hid[0][0] + 40, y);
    if (full < 0.2) continue;
    let half = NaN;
    for (let x = R.edge; x < R.hid[0][0] + 20; x += 1 / K) if (thickness(c, bare, x, y) >= 0.5 * full) { half = x; break; }
    if (!Number.isNaN(half)) rows.push({ y, half });
  }
  assert.ok(rows.length > 100, `(e) only ${rows.length} rows read`);
  // (a straight edge: 40 px or more of rows whose half-thick x moves under 3 px)
  let run = '';
  for (let i = 0; i < rows.length && !run; i++) {
    const win = rows.filter((q) => q.y >= rows[i].y && q.y <= rows[i].y + 44);
    if (win.length < 11 || win[win.length - 1].y - win[0].y < 40) continue;
    const xs = win.map((q) => q.half);
    if (Math.max(...xs) - Math.min(...xs) < 3) run = `y ${rows[i].y}..${rows[i].y + 44} at x ${Math.min(...xs).toFixed(1)}..${Math.max(...xs).toFixed(1)}`;
  }
  assert.equal(run, '', '(e) a straight run of the near edge');
  // (the fade across the gap: the half-thick line sits, on average, in the first 60% of the clear air from his ground to the first
  //  ledge, never bunched in its last 30 px)
  const gap = R.hid[0][0] - R.edge, mean = rows.reduce((t, q) => t + q.half, 0) / rows.length;
  assert.ok(mean <= R.edge + 0.6 * gap && mean < R.hid[0][0] - 30, `(e) the fade is bunched at the ledge: half-thick on average at ${mean.toFixed(0)} (ground ${R.edge}, ledge ${R.hid[0][0]})`);
});

/** the most the view may move sideways in one 30 fps frame (world px: cameraTurn.test.ts STEP, QA `camjump`) */
const STEP = 40;
/** the mist's look at the run ahead: its hold and its ease back (w4Play.ts MIST_LOOK; read so, the file runs on a base without it too) */
const LOOK = (w4PlayMod as { MIST_LOOK?: { hold: number; back: number } }).MIST_LOOK ?? { hold: 0, back: 0 };

type Eng = {
  camera: { x: number; y: number; viewportWidth: number; viewportHeight: number };
  player: { x: number; y: number; grounded: boolean };
  updateCamera: () => void; viewCssW: number; viewCssH: number; introT: number; zoom: number; applyZoom(): void;
};

/**
 * the view at 14 s on the stand, standing still, the same frames and input as test 2's (walk on, stand), with the mist's look ON or OFF
 * (off: the World 4 kit's look gives no mist look; anything else it looks at is as it was). The lead's ruling (12-17, ENG-MISTREST): the
 * at-rest look is the game's rule everywhere, and the mist look leaves NO trace once its hold and ease back are over: from then on the view
 * is exactly the one the same stand gives with no mist
 */
function standView(w: number, h: number, mist: boolean): { x: number; vw: number } {
  setDifficulty('normal');
  const was = DIRECT_LEVELS[STILL_TOY];
  DIRECT_LEVELS[STILL_TOY] = { id: STILL_TOY, layouts: [{ normal: roomLayout(), easy: roomLayout() }] };
  try {
    const r = withFixtureConfig(threadFixtureLevel(STILL_TOY), () => new RealPlay(STILL_TOY, 1));
    const e = r.e as unknown as Eng;
    e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e);
    e.viewCssW = w;
    e.viewCssH = h;
    e.introT = 99;
    e.applyZoom();
    if (!mist) {
      const kit = (r.e as unknown as { w4: { look: (x: number, y: number) => { mist?: boolean } | null } }).w4;
      const look = kit.look.bind(kit);
      kit.look = (x, y) => { const l = look(x, y); return l?.mist ? null : l; };
    }
    r.stand(R.edge - STAND - 200, U);
    for (let i = 0; i < 30; i++) r.frame();
    for (let i = 0; i < 200 && e.player.x < R.edge - STAND / 2; i++) r.frame({ right: true });
    for (let i = 0; i <= 30 * 14; i++) r.frame();
    return { x: e.camera.x, vw: e.camera.viewportWidth };
  } finally {
    DIRECT_LEVELS[STILL_TOY] = was;
  }
}

for (const [w, h] of [[390, 844], [844, 390]] as const) {
  test(`2 shown, ${w}x${h}: standing until the mist settles, he stays in view and the view holds the next ledges that fit with him, then comes back to him`, () => {
    setDifficulty('normal');
    const was = DIRECT_LEVELS[STILL_TOY];
    DIRECT_LEVELS[STILL_TOY] = { id: STILL_TOY, layouts: [{ normal: roomLayout(), easy: roomLayout() }] };
    try {
      const r = withFixtureConfig(threadFixtureLevel(STILL_TOY), () => new RealPlay(STILL_TOY, 1));
      const e = r.e as unknown as Eng;
      e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e);
      e.viewCssW = w;
      e.viewCssH = h;
      e.introT = 99;
      e.applyZoom();
      // (he walks onto the stand and stands on it)
      r.stand(R.edge - STAND - 200, U);
      for (let i = 0; i < 30; i++) r.frame();
      for (let i = 0; i < 200 && e.player.x < R.edge - STAND / 2; i++) r.frame({ right: true });
      let shown = 0, framed = false;
      const seen = (k: number) => {
        const [x0, x1] = R.hid[k];
        const v0 = e.camera.x, v1 = e.camera.x + e.camera.viewportWidth;
        return Math.max(0, Math.min(x1, v1) - Math.max(x0, v0)) / (x1 - x0);
      };
      // every frame, standing 12 s and then walking to the stand's end: the view never jumps. It moves at most STEP px sideways in one
      // frame (the camera's own standard, cameraTurn.test.ts: QA 2026-10-28 `camjump`), judged after any eased widening's own move (frameWide
      // opens and closes about him, keeping his place on the screen)
      // (how many of the next three fit with him at the near edge of the widest readable view: 3/4 of each ledge inside it)
      const usual = e.camera.viewportWidth, far = e.player.x - HERO_KEEP - GIANT_FRAME.padX + usual * GIANT_FRAME.max;
      const need = [0, 1, 2].filter((k) => R.hid[k][0] + 0.75 * (R.hid[k][1] - R.hid[k][0]) <= far - 1).length;
      let best = '', cut = '', lost = '', late = { x: NaN, vw: NaN };
      for (let i = 0; i < 30 * 18; i++) {
        const was = e.camera.x, wide = e.camera.viewportWidth;
        r.frame(i < 30 * 15 ? undefined : { right: e.player.x < R.edge - 10 });
        const px = e.player.x, vw = e.camera.viewportWidth;
        const from = px - (px - was) * (vw / wide);
        const moved = Math.abs(e.camera.x - from);
        if (!cut && moved > STEP) cut = `at ${(i / 30).toFixed(1)} s the view moved ${moved.toFixed(0)} px in one frame`;
        const n = [0, 1, 2].filter((k) => seen(k) >= 0.75).length;
        if (n > shown) { shown = n; best = `at ${(i / 30).toFixed(1)} s: view ${Math.round(e.camera.x)}..${Math.round(e.camera.x + vw)}`; }
        if (n >= need) framed = true;
        // (his body, 20 px each side of his middle, in the view at every frame)
        if (!lost && (px - 20 < e.camera.x || px + 20 > e.camera.x + vw)) lost = `at ${(i / 30).toFixed(1)} s he is at ${Math.round(px)}, the view ${Math.round(e.camera.x)}..${Math.round(e.camera.x + vw)}`;
        // (still standing, well after the hold and the ease back: how wide the view is)
        if (i === 30 * 14) late = { x: e.camera.x, vw };
      }
      assert.ok(need >= 2, `${w}x${h}: the room proves nothing (only ${need} of the next ledges can fit)`);
      assert.equal(lost, '', `${w}x${h}: he left the view`);
      assert.ok(framed, `${w}x${h}: the view never held the next ${need} ledges that fit with him (at most ${shown}, ${best}; ledges ${R.hid.slice(0, 3).map((q) => `${q[0]}..${q[1]}`).join(', ')})`);
      assert.equal(cut, '', `${w}x${h}: the view jumped`);
      // (NO TRACE once it is over, the lead's ruling 12-17: still standing at 14 s, the view is exactly the same stand's view with the mist's
      //  look off, the same frames and input (standView), the at-rest look included, never a fixed "usual" width: until ENG-MISTREST this
      //  read the width as he stepped on, mid-ease of an earlier widening, and missed that the at-rest look never came back. The mist is
      //  fully shown about 4 s in, then the hold and the ease back, then the widening's own ease; 14 s is well past them all)
      assert.ok(4 + LOOK.hold + LOOK.back + 3 <= 14, 'the hold is longer than the test waits');
      const off = standView(w, h, false);
      assert.ok(Math.abs(late.vw - off.vw) < 1 && Math.abs(late.x - off.x) < 1,
        `${w}x${h}: still standing at 14 s, the view is ${Math.round(late.x)}..${Math.round(late.x + late.vw)} (${late.vw.toFixed(0)} wide); with no mist look the same stand shows ${Math.round(off.x)}..${Math.round(off.x + off.vw)} (${off.vw.toFixed(0)} wide)`);
      // (and the run with it on is the test's own run: standView with the look on lands on the same view, so the two are like with like)
      const on = standView(w, h, true);
      assert.ok(Math.abs(on.vw - late.vw) < 1 && Math.abs(on.x - late.x) < 1, `${w}x${h}: standView does not replay the test's own run (${Math.round(on.x)} vs ${Math.round(late.x)})`);
    } finally {
      DIRECT_LEVELS[STILL_TOY] = was;
    }
  });
}

test("1f the mist's cost: over a view wholly inside the bank (upright, on the second hidden ledge), it blends at most 1.6 screens", () => {
  // (the cause of 4-3's mist room's frame, ENG-MIST job 2: a drifting puff for every 170 x 64 cell, 300 x 92 each, blended about four
  //  screens of puffs over the screen of wash, and in rows where the bank is thin each showed at a tenth)
  const view = { x0: R.hid[1][0] - 100, x1: R.hid[1][0] + 340, y0: U - 500, y1: U + 452 };
  const { c } = drawRoom(view, 0);
  const screens = c.blended / (c.width * c.height);
  console.log(`# blended ${screens.toFixed(2)} screens`);
  assert.ok(screens <= 1.6, `(f) the mist draw blended ${screens.toFixed(2)} screens of area (wanted 1.6 or under)`);
});
