/**
 * gaitPaintRecorder — (tests only) a canvas that remembers WHERE it was painted on, through every save, restore, translate, scale,
 * rotate and transform: the world box of every path filled or stroked (a stroke's own width, an ellipse's and an arc's radius and a
 * curve's control points counted: never less than what shows; `paths` counts them) and of every picture drawn (its four corners), and for a picture the
 * whole map from its own pixels to the world, so a test can ask where a painted point (the giant's nose tip) landed. With it the
 * painted giant's pictures are stand-in objects of their real sizes (giantArt.ts paintGiantForTest): the drawer paints exactly as on
 * the page, and nothing is loaded.
 */
import { paintGiantForTest, type GiantPic } from './giantArt.ts';
import { GIANT_BODY, GIANT_LEGS, GIANT_LIE, PRINT_ART, RING_ART, WALL_ART } from './giantArtData.ts';

type M = [number, number, number, number, number, number];
const mul = (m: M, n: M): M => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const apply = (m: M, x: number, y: number) => ({ x: m[0] * x + m[2] * y + m[4], y: m[1] * x + m[3] * y + m[5] });

/** a picture as drawn: its address, its world box, how strong, and where any of its own pixels landed */
export interface PaintedPic { url: string; x0: number; x1: number; y0: number; y1: number; alpha: number; at(px: number, py: number): { x: number; y: number } }

/** every picture of the painted giant's set, by address, with its real size */
const SIZES = new Map<string, { w: number; h: number }>([
  ...Object.values(GIANT_BODY.frames).map((f) => [f.url, { w: GIANT_BODY.w, h: GIANT_BODY.h }] as const),
  [GIANT_LIE.url, { w: GIANT_LIE.w, h: GIANT_LIE.h }],
  ...GIANT_LEGS.map((g) => [g.url, { w: g.w, h: g.h }] as const),
  [WALL_ART.whole.url, { w: WALL_ART.whole.w, h: WALL_ART.whole.h }],
  [WALL_ART.broken.url, { w: WALL_ART.broken.w, h: WALL_ART.broken.h }],
  [RING_ART.url, { w: RING_ART.w, h: RING_ART.h }],
  [PRINT_ART.url, { w: PRINT_ART.w, h: PRINT_ART.h }],
]);

/** the drawer paints with stand-in picture objects of the real sizes (true), or with none and nothing is drawn (false) */
export function paintGiantInTests(on = true): void {
  paintGiantForTest(on ? (url) => { const s = SIZES.get(url); return s ? ({ width: s.w, height: s.h, url } as unknown as GiantPic) : null; } : null);
}

export function paintRecorder() {
  const R = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity, paints: 0, paths: 0, alpha: 1, pics: [] as PaintedPic[] };
  let m: M = [1, 0, 0, 1, 0, 0];
  let p0 = Infinity, p1 = -Infinity, q0 = Infinity, q1 = -Infinity;
  const stack: Array<{ m: M; a: number }> = [];
  const scale = () => Math.max(Math.hypot(m[0], m[1]), Math.hypot(m[2], m[3]));
  const see = (x: number, y: number, r = 0) => {
    const w = apply(m, x, y), g = r * scale();
    p0 = Math.min(p0, w.x - g); p1 = Math.max(p1, w.x + g); q0 = Math.min(q0, w.y - g); q1 = Math.max(q1, w.y + g);
  };
  const put = (grow: number) => {
    if (p0 > p1) return;
    R.x0 = Math.min(R.x0, p0 - grow); R.x1 = Math.max(R.x1, p1 + grow); R.y0 = Math.min(R.y0, q0 - grow); R.y1 = Math.max(R.y1, q1 + grow);
    R.paints++; R.paths++; R.alpha = Math.min(R.alpha, ctx.globalAlpha);
  };
  const ctx = {
    lineWidth: 1, lineCap: '', lineJoin: '', fillStyle: '', strokeStyle: '', globalAlpha: 1, globalCompositeOperation: 'source-over',
    save() { stack.push({ m: [...m] as M, a: ctx.globalAlpha }); },
    restore() { const s = stack.pop(); if (s) { m = s.m; ctx.globalAlpha = s.a; } },
    translate(x: number, y: number) { m = mul(m, [1, 0, 0, 1, x, y]); },
    scale(x: number, y: number) { m = mul(m, [x, 0, 0, y, 0, 0]); },
    rotate(a: number) { const c = Math.cos(a), s = Math.sin(a); m = mul(m, [c, s, -s, c, 0, 0]); },
    transform(a: number, b: number, c: number, d: number, e: number, f: number) { m = mul(m, [a, b, c, d, e, f]); },
    beginPath() { p0 = Infinity; p1 = -Infinity; q0 = Infinity; q1 = -Infinity; },
    moveTo(x: number, y: number) { see(x, y); }, lineTo(x: number, y: number) { see(x, y); },
    quadraticCurveTo(cx: number, cy: number, x: number, y: number) { see(cx, cy); see(x, y); },
    bezierCurveTo(ax: number, ay: number, bx: number, by: number, x: number, y: number) { see(ax, ay); see(bx, by); see(x, y); },
    ellipse(x: number, y: number, rx: number, ry: number) { see(x, y, Math.max(rx, ry)); },
    arc(x: number, y: number, r: number) { see(x, y, r); },
    fill() { put(0); }, stroke() { put((ctx.lineWidth / 2) * scale()); },
    drawImage(pic: { url?: string; width: number; height: number }, ...a: number[]) {
      const [sx, sy, sw, sh, dx, dy, dw, dh] = a.length >= 8 ? a : a.length >= 4 ? [0, 0, pic.width, pic.height, a[0], a[1], a[2], a[3]] : [0, 0, pic.width, pic.height, a[0], a[1], pic.width, pic.height];
      const at0 = [...m] as M;
      const at = (px: number, py: number) => apply(at0, dx + ((px - sx) * dw) / sw, dy + ((py - sy) * dh) / sh);
      const c = [at(sx, sy), at(sx + sw, sy), at(sx, sy + sh), at(sx + sw, sy + sh)];
      const box = { x0: Math.min(...c.map((q) => q.x)), x1: Math.max(...c.map((q) => q.x)), y0: Math.min(...c.map((q) => q.y)), y1: Math.max(...c.map((q) => q.y)) };
      R.x0 = Math.min(R.x0, box.x0); R.x1 = Math.max(R.x1, box.x1); R.y0 = Math.min(R.y0, box.y0); R.y1 = Math.max(R.y1, box.y1);
      R.paints++; R.alpha = Math.min(R.alpha, ctx.globalAlpha);
      R.pics.push({ url: pic.url ?? '', ...box, alpha: ctx.globalAlpha, at });
    },
  };
  return {
    R,
    ctx: ctx as unknown as CanvasRenderingContext2D,
    clear() { R.x0 = Infinity; R.x1 = -Infinity; R.y0 = Infinity; R.y1 = -Infinity; R.paints = 0; R.paths = 0; R.alpha = 1; R.pics = []; m = [1, 0, 0, 1, 0, 0]; stack.length = 0; },
  };
}
