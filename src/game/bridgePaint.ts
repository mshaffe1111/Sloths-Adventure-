/**
 * bridgePaint: POKEY AS THE BRIDGE OF 8-9 (ART-W6, 12-25; the pictures: reference/art/w8-bridge). He hangs from the night flower by both paws and does the splits: a foot on each bank, as long as
 * the hole is wide. So he has his two arms and two legs and no more. With the flower, its stem and the little ones' moss pillow, one sheet; three dots of it are one px of the world.
 */
import { trackAtlas } from './atlasLoader.ts';

/** where each lies in the sheet (x, y, w, h), and its own corner (px of the world, seen from its point: his seat's middle on the road, the flower's cup, the pillow's middle on the road) */
export const BRIDGE = {
  'flower-open': [0, 0, 306, 236, -51.0, -17.0],
  'flower-half': [310, 0, 216, 233, -36.0, -17.0],
  'him-open': [530, 0, 255, 228, -42.4, -85.9],
  'him-half': [0, 240, 255, 228, -42.4, -85.9],
  'him-shut': [259, 240, 255, 228, -42.4, -85.9],
  stem: [518, 240, 36, 180, -6.0, 0.0],
  leg: [0, 472, 396, 78, 0.0, -13.0],
  pillow: [400, 472, 250, 68, -41.67, -22.0],
} as const satisfies Record<string, readonly [number, number, number, number, number, number]>;
const DOTS = 3; let im: HTMLImageElement | null = null, there = false;
export function loadBridge(): boolean {
  if (!im && typeof Image !== 'undefined') { im = new Image(); trackAtlas(im, new URL('../assets/w8/slate-bridge.webp', import.meta.url).href, () => { there = true; }, () => { im = null; }, () => { im = null; there = false; }); }
  return there;
}
function put(g: CanvasRenderingContext2D, n: keyof typeof BRIDGE, x: number, y: number) { const [sx, sy, w, h, l, t] = BRIDGE[n]; g.drawImage(im!, sx, sy, w, h, x + l, y + t, w / DOTS, h / DOTS); }
/** the flower, its cup at x, y; `open`: somebody hangs from it; `lean`: how far it swings (rad) */
export function drawNightFlower(g: CanvasRenderingContext2D, x: number, y: number, open: boolean, lean = 0): boolean { if (!loadBridge()) return false; g.save(); g.translate(x, y); g.rotate(lean); put(g, open ? 'flower-open' : 'flower-half', 0, 0); g.restore(); return true; }
/** its stem, from x0 high up at `top` down to the cup at x, y: straight, and over its last `soft` px it follows the flower */
export function drawNightStem(g: CanvasRenderingContext2D, x0: number, top: number, x: number, y: number, soft = 420): boolean {
  if (!loadBridge()) return false; const [sx, sy, w, h] = BRIDGE.stem, step = h / DOTS, at = (v: number) => x0 + (x - x0) * Math.max(0, 1 - (y - v) / soft) ** 2;
  for (let v = y - 10; v > top; v -= step) { const a = at(v - step), b = at(v); g.save(); g.transform(1, 0, (b - a) / step, 1, a, v - step); g.drawImage(im!, sx, sy, w, h, -w / DOTS / 2, 0, w / DOTS, step + 0.5); g.restore(); }
  return true;
}
export function drawMossPillow(g: CanvasRenderingContext2D, x: number, y: number): boolean { if (!loadBridge()) return false; put(g, 'pillow', x, y); return true; }
/** a leg from his hip to the bank, along a line that sags; `way` 1 to the right. The thigh and the foot keep their shape, only the plain piece between them grows with the hole */
function leg(g: CanvasRenderingContext2D, hx: number, hy: number, fx: number, fy: number, sag: number, way: 1 | -1) {
  const [sx, sy, w, h] = BRIDGE.leg, long = Math.abs(fx - hx), wide = w / DOTS, foot = Math.min(18, long / 3), N = 30, low = Math.max(hy, fy) + sag, y = (u: number) => (1 - u) ** 2 * hy + 2 * u * (1 - u) * low + u * u * fy;
  const src = (d: number) => (d > long - foot ? wide - (long - d) : (d / (long - foot)) * (wide - foot));
  g.save(); g.translate(hx, 0); g.scale(way, 1);
  for (let i = 0; i < N; i++) { const a = (i / N) * long, b = ((i + 1) / N) * long, y0 = y(a / long), y1 = y(b / long), s0 = src(a) * DOTS, s1 = src(b) * DOTS; g.save(); g.transform(1, (y1 - y0) / (b - a), 0, 1, a, y0); g.drawImage(im!, sx + s0, sy, Math.max(1, s1 - s0), h, 0, -h / DOTS / 2, b - a + (i < N - 1 ? 0.6 : 0), h / DOTS); g.restore(); }
  g.restore();
}
/** him, whole: x, y his place (y: the road, and a little under it as he nods off), `hole` its two edges, `floor` the road; `sleepy` 0..1: his eyes */
export function drawBridge(g: CanvasRenderingContext2D, x: number, y: number, hole: readonly [number, number], floor: number, sleepy: number): boolean {
  if (!loadBridge()) return false; const hip = y - 21, on = floor - 5, sag = (hole[1] - hole[0]) / 14; leg(g, x - 6, hip, hole[0] - 15, on, sag, -1); leg(g, x + 6, hip, hole[1] + 15, on, sag, 1);
  put(g, sleepy > 0.6 ? 'him-shut' : sleepy > 0.15 ? 'him-half' : 'him-open', x, y); return true;
}
