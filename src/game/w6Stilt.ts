/**
 * w6Stilt — WORLD 6'S LASHED STILTS, one post from the deck it holds down to its foot (the lead, 12-23: "bridges ain't drawn right": a short picture stacked, a
 * step at every joint, the rope and the foot cut off square, the front post over the stand before it). The paint is the stilt deck's own (assets/w6/ledges.webp).
 *
 *   - ITS HEAD is the painted one, whole: the lashing right under the planks, the shaft, and the rope hanging, which ends in a bound, frayed tip;
 *   - ITS SHAFT runs on from there in the same paint walked down, up and down again, turning at a new place each time: where it turns, line meets line, so no
 *     joint shows, at any height;
 *   - ITS FOOT stands behind the ground, or goes down into the water: fainter as it goes, gone before it ends, the water broken round it.
 * All baked, in the level's hour (skyHours.ts). No stage id, seed or x of its own.
 */
import { cachedBake } from './columnDress.ts';
import { layHour, skyHour, skyHourKey } from './skyHours.ts';

/** in the sheet (px): each post's left edge; the head's rows; the rows its shaft is walked over; the shaft's middle and the width a post is measured by */
export const STILT = { at: [40, 420], top: 466, end: 728, turn: [626, 660, 694, 728], mid: 45, w: 62, wide: 130, /** the shaft alone: its columns */ shaft: [10, 75], /** the rope is cut at this row */ rope: 706, tile: 900 } as const;
/** how far under water a foot is gone (world px), and how plain it still is just under the top of the gray, and of clear water */
export const FOOT = { gray: 130, plain: 0.6, clear: 0.86 } as const;
type V = 0 | 1;
/** the walk of the shaft's rows, down from the head's last one: [row, rows, upward?] a stretch; it comes back to where it began, so it runs on into itself */
export function shaftWalk(v: V): ReadonlyArray<readonly [number, number, boolean]> {
  const rnd = (n: number) => { const s = Math.sin(n * 12.9898 + v * 78.233) * 43758.5453; return s - Math.floor(s); }, [a, b, c, end] = STILT.turn;
  const out: Array<readonly [number, number, boolean]> = [];
  let at: number = end, all = 0;
  for (let i = 0; all < STILT.tile; i++) {
    const hi = Math.round(a + rnd(i * 2 + 1) * (b - a)), next = Math.round(c + rnd(i * 2 + 2) * (end - c)), lo = all + (at - hi) + (next - hi) >= STILT.tile ? end : next;
    out.push([hi, at - hi, true], [hi, lo - hi, false]);
    all += at - hi + lo - hi;
    at = lo;
  }
  return out;
}
const WALKS = [shaftWalk(0), shaftWalk(1)] as const;
const LONG = WALKS.map((w) => w.reduce((n, q) => n + q[1], 0));
const HEAD = STILT.end - STILT.top;

/** a thin post is cut at half the paint's size: near what it is drawn at, never shrunk far on the way to the screen */
type Cut = 1 | 0.5;
export const stiltCut = (k: number): Cut => (k < 0.4 ? 0.5 : 1);
const bakes = new Map<string, HTMLCanvasElement>();
let bakedIn = '';
const canvas = (w: number, h: number, q: Cut, paint: (g: CanvasRenderingContext2D) => void): HTMLCanvasElement | null => {
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.ceil(w * q)); cv.height = Math.max(1, Math.ceil(h * q));
  const g = cv.getContext('2d');
  if (!g) return null;
  g.scale(q, q);
  paint(g);
  return cv;
};
const inHour = (g: CanvasRenderingContext2D) => { const hour = skyHour(); if (!hour) return; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); layHour(g, hour.wood, 0, 0, g.canvas.width, g.canvas.height); g.restore(); };
/** a rope's end: bound twice, and four strands let go. `x` its middle where it is cut (`y`), `dx` how it hangs there, px across for each down */
function tip(g: CanvasRenderingContext2D, x: number, y: number, dx: number) {
  g.lineCap = 'round';
  for (const [col, w] of [['#1d1a19', 4.6], ['#8d857b', 2.2]] as const) for (const [a, b, n] of [[-6, -9, 13], [-2, -1.5, 17], [2, 4, 16], [6, 10, 11]]) {
    g.strokeStyle = col; g.lineWidth = w;
    g.beginPath(); g.moveTo(x + a, y - 1); g.quadraticCurveTo(x + a + dx * n * 0.5, y + n * 0.5, x + b + dx * n, y + n); g.stroke();
  }
  for (const [col, w] of [['#1d1a19', 6.4], ['#a59a8a', 3.2]] as const) for (const u of [-6, -1]) {
    g.strokeStyle = col; g.lineWidth = w;
    g.beginPath(); g.moveTo(x - 8 + u * dx, y + u + 1.5); g.lineTo(x + 8 + u * dx, y + u - 1.5); g.stroke();
  }
}
/** the head: as painted, its rope ended */
const head = (img: HTMLImageElement, v: V, q: Cut) => cachedBake(bakes, `head${v}:${q}`, () => canvas(STILT.wide, HEAD, q, (g) => {
  g.drawImage(img, STILT.at[v], STILT.top, STILT.wide, HEAD, 0, 0, STILT.wide, HEAD);
  const y = STILT.rope - STILT.top;
  g.clearRect(STILT.shaft[1] + 2, y, STILT.wide, HEAD - y);
  tip(g, v ? 99 : 101.5, y, 0.22);
  inHour(g);
}));
const SW = STILT.shaft[1] - STILT.shaft[0];
/** a long stretch of shaft */
const shaft = (img: HTMLImageElement, v: V, q: Cut) => cachedBake(bakes, `shaft${v}:${q}`, () => canvas(SW, LONG[v], q, (g) => {
  let y = 0;
  for (const [row, n, up] of WALKS[v]) {
    g.save();
    if (up) { g.translate(0, y + n); g.scale(1, -1); } else g.translate(0, y);
    g.drawImage(img, STILT.at[v] + STILT.shaft[0], row, SW, n, 0, 0, SW, n);
    g.restore();
    y += n;
  }
  inHour(g);
}));
/** the post from `a` to `b` sheet px down from its top, laid with (0, 0) at its middle and its top; `k` a sheet px */
function stretch(g: CanvasRenderingContext2D, img: HTMLImageElement, v: V, a: number, b: number, k: number, q: Cut) {
  const h = head(img, v, q), s = shaft(img, v, q);
  if (!h || !s) return;
  if (a < HEAD) { const n = Math.min(b, HEAD) - a; if (n > 0) g.drawImage(h, 0, a * q, STILT.wide * q, n * q, -STILT.mid * k, a * k, STILT.wide * k, n * k); }
  for (let y = Math.max(a, HEAD); y < b - 0.01;) {
    const at = (y - HEAD) % LONG[v], n = Math.min(LONG[v] - at, b - y);
    g.drawImage(s, 0, at * q, SW * q, n * q, (STILT.shaft[0] - STILT.mid) * k, y * k, SW * k, n * k);
    y += n;
  }
}
/** the water it stands in: its top, how deep the post is seen in it (gray or clear), and whether that top moves */
export interface StiltWater { y: number; deep: number; gray: boolean; moves: boolean }
export interface Stilt { x: number; /** the underside of the planks it is lashed to */ top: number; /** where it ends: on the ground, or in the water it stands in */ foot: number; w: number; v: V; flip?: boolean; /** its foot is in the grass of a floor: blades stand before the last of it (TURF px), no sawn edge on the turf */ turf?: true }
/** the share of itself a foot still is, `u` of the way down what is seen of it */
export const footPlain = (gray: boolean, u: number): number => (gray ? FOOT.plain * (1 - u) * (1 - u * 0.35) : FOOT.clear);
const footBake = (img: HTMLImageElement, v: V, from: number, n: number, u0: number, u1: number, gray: boolean, q: Cut) => cachedBake(bakes, `foot${v}:${from}:${n}:${gray}:${u0.toFixed(2)}:${u1.toFixed(2)}:${q}`, () => canvas(STILT.wide, n, q, (g) => {
  g.save(); g.translate(STILT.mid, -from); stretch(g, img, v, from, from + n, 1, q); g.restore();
  g.globalCompositeOperation = 'destination-in';
  const f = g.createLinearGradient(0, 0, 0, n);
  for (const u of [0, 0.25, 0.5, 0.75, 1]) f.addColorStop(u, `rgba(0,0,0,${footPlain(gray, u0 + (u1 - u0) * u)})`);
  g.fillStyle = f; g.fillRect(0, 0, STILT.wide, n);
}));
/** how high the blades before a foot in the grass stand (px of the world), from under the foot it is laid to */
export const TURF = 14;
/** the blades cut out of a foot `n` sheet px high and `wide` wide, from its left: each its middle, half its width and how high it goes (a share of n). Pure */
export function blades(wide: number, seed: number): Array<{ x: number; half: number; up: number }> {
  const out: Array<{ x: number; half: number; up: number }> = [];
  for (let x = 0, i = 0; x < wide; i++) { const r = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453, u = r - Math.floor(r), half = 7 + 5 * u; out.push({ x: x + half, half: half + 2, up: 0.45 + 0.55 * ((u * 7.3) % 1) }); x += half * 1.7; }
  return out;
}
const turfFoot = (img: HTMLImageElement, v: V, from: number, n: number, q: Cut) => cachedBake(bakes, `turf${v}:${from}:${n}:${q}`, () => canvas(STILT.wide, n, q, (g) => {
  g.save(); g.translate(STILT.mid, -from); stretch(g, img, v, from, from + n, 1, q); g.restore();
  g.globalCompositeOperation = 'destination-out';
  for (const b of blades(STILT.wide, from)) { g.beginPath(); g.moveTo(b.x - b.half, n + 1); g.quadraticCurveTo(b.x - b.half * 0.3, n * (1 - b.up * 0.5), b.x + b.half * 0.35, n * (1 - b.up)); g.quadraticCurveTo(b.x + b.half * 0.5, n * (1 - b.up * 0.4), b.x + b.half, n + 1); g.fill(); }
  g.fillRect(0, n * 0.62, STILT.wide, n); // (no needle of wood left between two blades)
}));
/** the gray's top broken round it: the near side of a ring, and a fainter one outside it */
const collar = (q: Cut) => cachedBake(bakes, `collar${q}`, () => canvas(200, 48, q, (g) => {
  g.lineCap = 'round';
  for (const [rx, ry, a, w] of [[46, 11, 0.95, 5], [82, 20, 0.45, 3.4]]) {
    g.strokeStyle = `rgba(236,241,242,${a})`; g.lineWidth = w;
    g.beginPath(); g.ellipse(100, 12, rx, ry, 0, Math.PI * 0.04, Math.PI * 0.96); g.stroke();
  }
}));
/** the stretch of a post seen under water, from where to where (world y), or none. The water may stand over the very planks it is lashed to: then all of it is under */
export function underWater(p: Stilt, water: StiltWater): [number, number] | null {
  const from = Math.max(water.y, p.top), to = Math.min(p.foot, water.y + water.deep);
  return to > from + 1 ? [from, to] : null;
}
const BANDS = 6;
export function drawStilt(ctx: CanvasRenderingContext2D, img: HTMLImageElement, p: Stilt, view: { x0: number; x1: number; y0: number; y1: number }, water?: StiltWater): void {
  if (bakedIn !== skyHourKey()) { bakedIn = skyHourKey(); bakes.clear(); }
  const k = p.w / STILT.w, q = stiltCut(k), wet = water && p.foot > water.y ? water : undefined, dry = wet ? wet.y : p.foot;
  const [in0, low] = (wet && underWater(p, wet)) ?? [dry, dry];
  if (p.x + STILT.wide * k < view.x0 || p.x - STILT.wide * k > view.x1 || p.top > view.y1 || low < view.y0) return;
  ctx.save();
  ctx.translate(p.x, p.top);
  if (p.flip) ctx.scale(-1, 1);
  const grass = p.turf && !wet && p.foot - p.top > TURF * 2 ? TURF : 0;
  const a = Math.max(0, (view.y0 - 20 - p.top) / k), b = Math.min((dry - grass - p.top) / k, (view.y1 + 20 - p.top) / k);
  if (b > a) stretch(ctx, img, p.v, a, b, k, q);
  if (grass && p.foot - grass < view.y1 + 4) { const from = Math.round((p.foot - grass - p.top) / k), n = Math.round(grass / k), f = turfFoot(img, p.v, from, n, q); if (f) ctx.drawImage(f, -STILT.mid * k, p.foot - grass - p.top, STILT.wide * k, grass); }
  if (wet && in0 < view.y1 + 4 && low > in0) {
    const from = Math.round((in0 - p.top) / k), n = Math.round((low - in0) / k), was = ctx.globalAlpha, u = (y: number) => (y - wet.y) / wet.deep, u0 = u(in0), u1 = u(low);
    if (wet.moves) for (let i = 0; i < BANDS; i++) { ctx.globalAlpha = was * footPlain(wet.gray, u0 + ((u1 - u0) * (i + 0.5)) / BANDS); stretch(ctx, img, p.v, from + (n * i) / BANDS, from + (n * (i + 1)) / BANDS, k, q); }
    else { const f = footBake(img, p.v, from, n, u0, u1, wet.gray, q); if (f) ctx.drawImage(f, -STILT.mid * k, in0 - p.top, STILT.wide * k, n * k); }
    ctx.globalAlpha = was;
    const c = wet.gray && dry > p.top ? collar(q) : null;
    if (c) ctx.drawImage(c, -100 * k, dry - p.top - 12 * k, 200 * k, 48 * k);
  }
  ctx.restore();
}

/** THE OLD ROPE by itself, as long as a level wants it: the strand that hangs from the head, set upright and run on. Its twist is back where it began after `n` rows, so no joint shows.
 *  `at`: its middle at `row`, px from the post's left edge, and how far it leans a row; `w` how thick it is painted */
export const OLD_ROPE = { row: 667, n: 41, at: 93.3, lean: 0.2142, w: 17, wide: 24, times: 8, /** its end, under the cut */ tip: 18 } as const;
const strand = (img: HTMLImageElement, q: Cut) => cachedBake(bakes, `rope:${q}`, () => canvas(OLD_ROPE.wide, OLD_ROPE.n * OLD_ROPE.times, q, (g) => {
  const R = OLD_ROPE;
  for (let y = 0; y < R.n * R.times; y++) g.drawImage(img, STILT.at[0] + R.at + R.lean * (y % R.n) - R.wide / 2, R.row + (y % R.n), R.wide, 1, 0, y, R.wide, 1);
  inHour(g);
}));
const ropeEnd = (q: Cut) => cachedBake(bakes, `tip:${q}`, () => canvas(40, 34, q, (g) => { tip(g, 20, 12, 0); inHour(g); }));
/** from `top` straight down to `b`, `w` thick; `loose`: it ends there, bound and frayed, else something holds it. Laid from its foot up, so its twist stands still as the picture moves */
export function drawOldRope(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, top: number, b: number, w: number, loose: boolean): void {
  if (bakedIn !== skyHourKey()) { bakedIn = skyHourKey(); bakes.clear(); }
  const R = OLD_ROPE, k = w / R.w, q = stiltCut(k), s = strand(img, q), long = R.n * R.times, foot = loose ? b - R.tip * k : b;
  if (!s) return;
  for (let y = foot; y > top + 0.01; y -= long * k) {
    const h = Math.min(long * k, y - top), n = h / k;
    ctx.drawImage(s, 0, (long - n) * q, R.wide * q, n * q, x - (R.wide / 2) * k, y - h, R.wide * k, h);
  }
  const e = loose ? ropeEnd(q) : null;
  if (e) ctx.drawImage(e, x - 20 * k, foot - 12 * k, 40 * k, 34 * k);
}
/** the same rope along a line that bends (a broken one, swinging): straight lengths, each turned its way, the twist running on through them, its end bound and frayed */
export function drawOldRopeAlong(ctx: CanvasRenderingContext2D, img: HTMLImageElement, line: ReadonlyArray<readonly [number, number]>, w: number): void {
  if (bakedIn !== skyHourKey()) { bakedIn = skyHourKey(); bakes.clear(); }
  const R = OLD_ROPE, k = w / R.w, q = stiltCut(k), s = strand(img, q), e = ropeEnd(q);
  if (!s || !e) return;
  let at = 0;
  for (let i = 1; i < line.length; i++) {
    const [x, y] = line[i - 1], [x1, y1] = line[i], long = Math.hypot(x1 - x, y1 - y), n = long / k;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(y1 - y, x1 - x) - Math.PI / 2);
    // (a hair over the next one: no gap opens on the outside of a bend)
    const over = i < line.length - 1 ? 1.5 : 0;
    ctx.drawImage(s, 0, at * q, R.wide * q, (n + over / k) * q, (-R.wide / 2) * k, 0, R.wide * k, long + over);
    if (i === line.length - 1) ctx.drawImage(e, -20 * k, long - 12 * k, 40 * k, 34 * k);
    ctx.restore();
    at = (at + n) % (R.n * (R.times - 4));
  }
}
