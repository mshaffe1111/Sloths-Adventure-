/**
 * dugPaint — THE HALL HE DUG, IN EARTH AND STONE (ENG-W6MUD; hall76.webp, how it is made: reference/art/w7-carve/hall.py): what pieces/dugHallPiece.ts asks for by name. Earth lies where he did not dig, the
 * same as on his board; behind what he dug stands the old hall's wall, in the dark; what he can stand on is a course of flat lit stones, everywhere the same. Earth and wall run on by whole squares, so a
 * hall that changes needs nothing laid anew. In a frame it is stamps alone: no clip, gradient or filter. It knows no rule: which square is rock stays the piece's.
 */
import AT from '../assets/w7/hall76.json' with { type: 'json' };
import { CarvedSheet } from './carvedSheet.ts';
import { BAY } from './dugHall.ts';
import type { LumpLook } from './dugLumps.ts';

export const HALL_URL = new URL('../assets/w7/hall76.webp', import.meta.url).href;
export type HallPart = keyof typeof AT;
export const HALL = new CarvedSheet<HallPart>(HALL_URL, AT as unknown as Record<HallPart, readonly number[]>, 1, ['earth', 'lip', 'side', 'under', 'shut', 'lintel', 'heap0', 'heap1', 'roof0', 'roof1', 'roof2', 'roofCrack', 'roofDown', 'fallen', 'lump_tile', 'lump_hat', 'lump_root']);
type G = CanvasRenderingContext2D;
interface Box { x0: number; y0: number; x1: number; y1: number }
/** how many px of the game one picture of it covers before it begins again */
const RUNS = { earth: [2 * BAY.w, 4 * BAY.h], back: [BAY.w, 2 * BAY.h] } as const;

/** a picture that runs on into itself, over x, y, w, h, counted from the hall's own corner (ox, oy); only what is in the view */
export function runOn(g: G, n: 'earth' | 'back', x: number, y: number, w: number, h: number, ox: number, oy: number, v: Box) {
  const p = HALL.part(n); if (!p) return;
  const [W, H] = RUNS[n], kx = p.c.width / W, ky = p.c.height / H, x0 = Math.max(x, v.x0), y0 = Math.max(y, v.y0), x1 = Math.min(x + w, v.x1), y1 = Math.min(y + h, v.y1);
  // (the soil lies like bricks, each row half a picture on: groundPaint.ts)
  for (let Y = oy + Math.floor((y0 - oy) / H) * H; Y < y1; Y += H) for (let o = ox + (n === 'earth' && Math.round((Y - oy) / H) % 2 ? W / 2 : 0), X = o + Math.floor((x0 - o) / W) * W; X < x1; X += W) {
    const a = Math.max(x0, X), b = Math.max(y0, Y), c = Math.min(x1, X + W), d = Math.min(y1, Y + H);
    if (c > a && d > b) g.drawImage(p.c, (a - X) * kx, (b - Y) * ky, (c - a) * kx, (d - b) * ky, a, b, c - a, d - b);
  }
}
/** the ground beside the hall ends in a ragged edge, as at a cliff: the hall's earth goes on over it and fades into it, so wide (px) */
export const JOIN = { wide: 96, whole: 0.42, under: 14, /** beside deep ground, over what the ground's painter set into the soil there (half a statue looked out) */ deep: 200 } as const;
const strips = new Map<string, { c: HTMLCanvasElement; at: string }>();
/** ... from x (the hall's own edge) outward, y to y + h; laid once for each side, and anew with the earth. `of` 'back': the old wall behind him, which ends in the open air so */
export function joinOn(g: G, side: 'l' | 'r', x: number, y: number, h: number, ox: number, oy: number, v: Box, of: 'earth' | 'back' = 'earth', w: number = JOIN.wide) {
  const p = HALL.part(of); if (!p || typeof document === 'undefined') return;
  const [W, row] = RUNS[of], H = 2 * row, kx = p.c.width / W, ky = p.c.height / row, left = side === 'r' ? x : x - w; if (left > v.x1 || left + w < v.x0) return;
  const at = `${HALL.epoch} ${HALL.dyed} ${(((left - ox) % W) + W) % W}`, id = of + side + w; let q = strips.get(id);
  if (!q || q.at !== at) {
    const c = q?.c ?? document.createElement('canvas'), s = c.getContext('2d'); if (!s) return; c.width = Math.round(w * kx); c.height = 2 * p.c.height;
    for (const k of [0, 1]) {
      const h = p.c.height, from = ((((left - ox - (of === 'earth' ? (k * W) / 2 : 0)) % W) + W) % W) * kx, first = Math.min(c.width, p.c.width - from);
      s.drawImage(p.c, from, 0, first, h, 0, k * h, first, h); if (first < c.width) s.drawImage(p.c, 0, 0, c.width - first, h, first, k * h, c.width - first, h);
    }
    const f = s.createLinearGradient(side === 'r' ? 0 : c.width, 0, side === 'r' ? c.width : 0, 0); f.addColorStop(0, '#000'); f.addColorStop(of === 'earth' ? JOIN.whole : 0, '#000'); f.addColorStop(1, 'rgba(0, 0, 0, 0)');
    s.globalCompositeOperation = 'destination-in'; s.fillStyle = f; s.fillRect(0, 0, c.width, c.height); s.globalCompositeOperation = 'source-over';
    strips.set(id, (q = { c, at }));
  }
  const y0 = Math.max(y, v.y0), y1 = Math.min(y + h, v.y1);
  for (let Y = oy + Math.floor((y0 - oy) / H) * H; Y < y1; Y += H) { const a = Math.max(y0, Y), b = Math.min(y1, Y + H); if (b > a) g.drawImage(q.c, 0, (a - Y) * ky, q.c.width, (b - a) * ky, left, a, w, b - a); }
}
/** a part laid over a box of any size (light, a falling square's rim) */
export function over(g: G, n: HallPart, x: number, y: number, w: number, h: number, a = 1) {
  const p = HALL.part(n); if (!p || w <= 0 || h <= 0) return;
  const was = g.globalAlpha; g.globalAlpha = was * a; g.drawImage(p.c, x, y, w, h); g.globalAlpha = was;
}
/** where a shaft is open to the sky the old wall's first course is broken, under the road's height, so that one looks into an opening: that course (so high, px) of the square whose corner is X, y */
export const CROWN = 68;
export const crown = (g: G, X: number, y: number) => HALL.put(g, 'crown', X, y);
/** the way out, w wide: the old wall behind it is gone, softly, while there is still rock over it, over so much of its end (px, or half of it); and daylight comes in over it, brightest where the wall begins to go,
 *  and dies away outward and upward with it. Both once went on into the open: a pale box, cut with a ruler above and where the rock ended (ENG-W6LEAF's eye, 12-24) */
export const MOUTH = { wall: 130, light: 170 } as const;
export const mouth = (w: number, n: keyof typeof MOUTH) => Math.min(MOUTH[n], Math.round(w * 0.55));
export function dawn(g: G, x: number, y: number, w: number, h: number) {
  const q = HALL.part('spill'), k = h / 70; if (!q || w <= 0) return;
  // (one picture both ways from its brightest: of two there was a line between them)
  const m = mouth(w, 'light'), X = x + w - m; g.drawImage(q.c, X, y + q.y * k, m, q.h * k); g.save(); g.translate(X, 0); g.scale(-1, 1); g.drawImage(q.c, 0, y + q.y * k, w - m, q.h * k); g.restore();
}
/** stones and roots from a rock's underside over x, w wide: the row ends with a whole stone at the right, where it comes out into the open; what is cut lies at the left, behind the wall's own stones */
export function underside(g: G, x: number, y: number, w: number) {
  const p = HALL.part('under'); if (!p) return;
  for (let b = w; b > 0; b -= p.w) { const a = Math.max(0, b - p.w), k = p.c.width / p.w, cut = p.w - (b - a); g.drawImage(p.c, cut * k, 0, (b - a) * k, p.c.height, x + a + p.x, y + p.y, b - a, p.h); }
}
/** the sides of one open square: `floor` under it, `roof` over it, a wall at its `left` and `right`. A roof first, then the walls, then the floor he stands on, over both */
export function sides(g: G, X: number, Y: number, open: { floor: boolean; roof: boolean; left: boolean; right: boolean }) {
  if (open.roof) HALL.put(g, 'under', X, Y);
  if (open.left) HALL.put(g, 'side', X, Y, true);
  if (open.right) HALL.put(g, 'side', X + BAY.w, Y);
  if (open.floor) HALL.put(g, 'lip', X, Y + BAY.h);
}
/** the marks of his claws in an open square's roof and walls; bright on the way that leads out */
export function claws(g: G, X: number, Y: number, at: 'roof' | 'left' | 'right', lit: boolean) {
  if (at === 'roof') for (const x of [62, 168, 262]) HALL.put(g, lit ? 'clawLit' : 'clawOld', X + x, Y - 20, false, 0.9, lit ? 0.95 : 0.7);
  else for (const y of [48, 104]) HALL.put(g, lit ? 'markLit' : 'markOld', at === 'left' ? X - 26 : X + BAY.w + 26, Y + y, at === 'left', 0.9, lit ? 0.95 : 0.7);
}
/** the wall right behind his carving, from floor to roof */
export function shutWall(g: G, x: number, y: number, w: number, h: number, v: Box) {
  const p = HALL.part('shut'); if (!p) return;
  const k = p.c.height / p.h, wide = (p.w * w) / 30, left = x + (p.x * w) / 30;
  for (let b = y + h; b > y; b -= p.h) { const top = Math.max(y, b - p.h, v.y0 - 40), foot = Math.min(b, v.y1 + 40); if (foot > top) g.drawImage(p.c, 0, (top - (b - p.h)) * k, p.c.width, (foot - top) * k, left, top, wide, foot - top); }
}
export const heap = (g: G, X: number, Y: number, k: number) => HALL.put(g, k % 2 ? 'heap1' : 'heap0', X, Y, k % 4 > 1);
export const lump = (g: G, look: LumpLook, x: number, y: number) => HALL.put(g, `lump_${look}`, x, y);

/** where the light finds a way through a crust: along it (0..1), how wide; the first four can be seen before he comes (pieces/crustArt.ts) */
const RENTS: ReadonlyArray<readonly [number, number]> = [[0.11, 5], [0.34, 3.5], [0.67, 6], [0.77, 3.5], [0.23, 7], [0.47, 9], [0.57, 4], [0.89, 7], [0.4, 4]];
const SLICES = 16;
/** A THIN CRUST OF EARTH, its left and top at x, y: it sags under him, and light comes through it, more and more, until it goes. `u` how much of its time is gone, `under` how far its light falls below it (px) */
export function crust(g: G, x: number, y: number, w: number, h: number, u: number, t: number, under = 0): boolean {
  const c = HALL.part('crust'), l = HALL.part('loose'), r = HALL.part('ray'), o = HALL.part('rent'); if (!c || !l || !r || !o) return false;
  const was = g.globalAlpha, dip = 2 + 6 * u, bend = (a: number) => 4 * a * (1 - a), X = x + (u ? Math.sin(t * 55) * 1.5 * u : 0), k = c.c.height / c.h, belly = 1 + 0.5 * u;
  g.drawImage(l.c, X, y + 22, w, Math.max(1, h - 22) * (l.h / 108));
  for (let i = 0; i < SLICES; i++) { const a = i / SLICES, d = dip * bend(a + 0.5 / SLICES), tall = c.h * (1 + (belly - 1) * bend(a + 0.5 / SLICES)); g.drawImage(c.c, a * c.c.width, 0, c.c.width / SLICES, c.h * k, X + a * w, y + c.y + d, w / SLICES + 0.6, tall); }
  RENTS.forEach(([a, s], i) => {
    const v = i < 4 ? 0.12 + 0.88 * u : Math.max(0, (u - 0.12 * (i - 3)) / (1 - 0.12 * (i - 3))); if (v <= 0) return;
    const m = X + w * a, top = y + 9 + dip * bend(a), size = (s * (0.35 + 1.15 * v)) / 8, wide = s * (4 + 5 * v), long = h + under - (top - y);
    g.globalAlpha = was * (0.12 + 0.6 * v); g.drawImage(r.c, m - wide / 2, top, wide, long);
    g.globalAlpha = was * (0.55 + 0.45 * v); g.drawImage(o.c, m + o.x * size, top + 4 + o.y * 0.7, o.w * size, o.h * (0.62 + 0.3 * v));
  });
  if (u > 0 && under > 0) for (let i = 0; i < 9; i++) { const q = (t * 1.3 + i * 0.37) % 1; if (q <= u * 1.4) { g.globalAlpha = was * (1 - q * 0.5); g.drawImage(l.c, 40 + i * 30, 60, 14, 12, x + w * (0.08 + ((i * 29) % 84) / 100), y + h + 4 + under * q * q, 9 + (i % 3) * 2, 8); } }
  g.globalAlpha = was; return true;
}
