/**
 * w9Paint: WORLD 9'S GROUND AND 9-1'S THINGS IN PAINT (ART-W6, 12-25; the lead's yes to the four grounds, 3:53 PM ET; made by reference/art/w9-pepper). Two sheets: `ground` for every level of
 * World 9 (hot, soft earth, shade, crust in three states, lava), `pepper` for 9-1. Told apart without their color: hot is pale and broken in plates with curled edges, and the air over it trembles;
 * shade is only darkness on the same stone, in the outline of a crown, and things grow in it; crust is black and flat; lava has no crack and runs.
 */
import { trackAtlas } from './atlasLoader.ts';
import { W9_PAINT } from './w9PaintData.ts';

type G = CanvasRenderingContext2D;
export type W9Name = keyof typeof W9_PAINT;
type Sheet = 'ground' | 'pepper' | 'sleeper' | 'pool';
const DOTS = 3, URL_OF: Record<Sheet, () => string> = { ground: () => new URL('../assets/w9/w9-ground.webp', import.meta.url).href, pepper: () => new URL('../assets/w9/w9-pepper.webp', import.meta.url).href, sleeper: () => new URL('../assets/w9/w9-sleeper.webp', import.meta.url).href, pool: () => new URL('../assets/w9/w9-pool.webp', import.meta.url).href };
const ims: Partial<Record<Sheet, HTMLImageElement>> = {}, there: Record<Sheet, boolean> = { ground: false, pepper: false, sleeper: false, pool: false };
/** asks for the sheet; true once it is here */
export function loadW9(s: Sheet): boolean {
  if (!ims[s] && typeof Image !== 'undefined') { const im = (ims[s] = new Image()); trackAtlas(im, URL_OF[s](), () => { there[s] = true; }, () => { delete ims[s]; }, () => { delete ims[s]; there[s] = false; }); }
  return there[s];
}
/** the stage on is painted, not a gray toy (said by its pieces as they start): then what World 9's pieces draw is these pictures, as soon as they are in; till then, and in gray, their plain ones */
let painted = false;
export const wearW9 = (paint: boolean) => { painted = paint; };
export const inW9 = (s: Sheet): boolean => painted && loadW9(s);
/** a picture with its left upper corner at x, y, `w` x `h` (as it was painted, if not said); of it only what lies from `u` on, `du` wide, and from the top `dv` down (px of the world) */
export function stampW9(g: G, n: W9Name, x: number, y: number, w?: number, h?: number, u = 0, du?: number, dv?: number): void {
  const [s, sx, sy, sw, sh] = W9_PAINT[n], k = n === 'lava' || s === 'pool' ? 2 : DOTS, cw = du ?? sw / k - u, ch = dv ?? sh / k;
  g.drawImage(ims[s]!, sx + u * k, sy, cw * k, ch * k, x, y, w ?? cw, h ?? ch);
}
/** a strip that repeats, from x0 to x1: its pattern lies in the world, not on the strip's start */
function strip(g: G, n: W9Name, period: number, x0: number, x1: number, y: number, v0: number, v1: number) {
  for (let q = Math.floor(Math.max(x0, v0) / period) * period; q < Math.min(x1, v1); q += period) { const a = Math.max(x0, q), b = Math.min(x1, q + period); if (b > a) stampW9(g, n, a, y, undefined, undefined, a - q, b - a); }
}
const END = 30, HOT = 240;
/** where the pattern's beginning and its end meet with the least seam, for a stretch between the two broken ends of 40, 50 ... 200 (px of the world; measured on w9-ground.webp: every pair of columns, the nearest in color) */
const MEET = [31, 8, 42, 10, 28, 18, 21, 87, 96, 117, 60, 106, 106, 95, 123, 145, 103] as const;
/** hot ground this long between its ends: so much of the pattern's beginning, then its end; 0: long enough to be drawn whole */
export const hotCut = (long: number): number => (long >= 205 ? 0 : Math.min(long, MEET[Math.max(0, Math.min(MEET.length - 1, Math.round((long - 40) / 10)))]));
/** hot ground from x0 to x1, the ground's line at y; its two ends break off in plates. `v0`, `v1`: what is seen of it */
export function drawHotW9(g: G, x0: number, x1: number, y: number, v0 = x0, v1 = x1): boolean {
  if (!loadW9('ground')) return false; const n = Math.max(1, Math.round((x1 - x0 - 2 * END) / HOT)), long = (x1 - x0 - 2 * END) / n; if (long < 40) { strip(g, 'hot', HOT, x0, x1, y - 8, v0, v1); return true; }
  // (too narrow for a whole pattern: cut out of it, never squeezed: pressed to a fifth it stood there in teeth. DIRECT-53 and the lead, 12-30)
  const c = hotCut(long); if (c && n === 1) { const a = x0 + END; if (a < v1 && a + long > v0) { stampW9(g, 'hot', a, y - 8, c + 0.5, undefined, 0, c); stampW9(g, 'hot', a + c, y - 8, long - c + 0.5, undefined, HOT - (long - c), long - c); } } else
  // (whole patterns between its ends, a little drawn out or in, so that end and strip meet as they were painted)
  for (let i = 0; i < n; i++) { const a = x0 + END + i * long; if (a < v1 && a + long > v0) stampW9(g, 'hot', a, y - 8, long + 0.5); }
  if (x0 + END > v0) stampW9(g, 'hot-l', x0, y - 8, END + 0.5); if (x1 - END < v1) stampW9(g, 'hot-r', x1 - END, y - 8); return true;
}
/** the air over it, one place: `u` 0..1 how far it has gone up */
export function drawTrembleW9(g: G, x: number, y: number, u: number, t: number): void { const a = g.globalAlpha; g.globalAlpha = a * 0.8 * Math.sin(u * Math.PI); stampW9(g, 'wave', x - 12 + 2 * Math.sin(t * 3 + x), y - 62 - 26 * u, 24, 54); g.globalAlpha = a; }
export function drawEarthW9(g: G, x0: number, x1: number, y: number, v0 = x0, v1 = x1): boolean {
  if (!loadW9('ground')) return false; const n = Math.max(1, Math.round((x1 - x0 - 36) / 120)), long = (x1 - x0 - 36) / n; if (long < 30) { strip(g, 'earth', 120, x0, x1, y - 8, v0, v1); return true; }
  for (let i = 0; i < n; i++) { const a = x0 + 18 + i * long; if (a < v1 && a + long > v0) stampW9(g, 'earth', a, y - 8, long + 0.5); } stampW9(g, 'earth-l', x0, y - 8, 18.5); stampW9(g, 'earth-r', x1 - 18, y - 8); return true;
}
/** a shade so wide, its middle at x, on the ground at y; what lives in the cool of it comes up with `alive` (0..1) */
export function drawShadeW9(g: G, x: number, y: number, w: number, alive = 1): boolean {
  if (!loadW9('ground')) return false; stampW9(g, 'shade', x - w / 2, y - 6, w, 40); if (alive <= 0 || w < 90) return true;
  const k = Math.min(1, w / 190); for (const [d, f] of [[-0.3, 1], [0.29, -1]] as const) { const h = 30 * k * alive; g.save(); g.translate(x + d * w, y + 3 * k); g.scale(f, 1); stampW9(g, 'alive', -46 * k, -h, 92 * k, h, 0); g.restore(); }
  return true;
}
/** lava from x0 to x1, `deep` px of it, its top at y: it runs, slowly, and so does what is under its skin, a little slower */
export function drawLavaW9(g: G, x0: number, x1: number, y: number, deep: number, t: number, v0 = x0, v1 = x1): boolean {
  if (!loadW9('ground')) return false; const L = 240, off = (t * 14) % L, d = Math.min(130, deep + 6), a0 = Math.max(x0, v0), b0 = Math.min(x1, v1);
  for (let q = Math.floor((a0 - off) / L) * L + off; q < b0; q += L) { const a = Math.max(a0, q), b = Math.min(b0, q + L); if (b > a) stampW9(g, 'lava', a, y - 6, b - a + 0.7, undefined, a - q, b - a, d); } // (a little over the next one: edge to edge, a thin upright line stood where the strip meets itself)
  for (let k = Math.ceil(a0 / 74); k * 74 < b0; k++) { const u = (t * 0.32 + k * 0.618) % 1, r = 12 * Math.min(1, u * 3) * (u > 0.94 ? 1.25 : 1), at = y + 12 + ((k * 37) % 26) - 10 * u; if (at + r < y + deep) { const a = g.globalAlpha; g.globalAlpha = a * (u > 0.94 ? (1 - u) / 0.06 : 1); stampW9(g, 'bubble', k * 74 - r / 2 + 6 * u, at - r / 2, r, r); g.globalAlpha = a; } }
  return true;
}
/** a slab of crust so wide, its left end at x, his feet at y; whole, cracked, or in two halves that go apart and tip (`u` 0..1) */
export function drawCrustW9(g: G, x: number, y: number, w: number, state: 'whole' | 'cracked' | 'broken', u = 0): boolean {
  if (!loadW9('ground')) return false; const k = w / 112, up = 5 * k;
  if (state !== 'broken') { stampW9(g, state === 'whole' ? 'crust' : 'crust-cracked', x, y - up, w, (state === 'whole' ? 28.3 : 23.7) * k); return true; }
  for (const s of [-1, 1] as const) { g.save(); g.translate(x + w / 2 + s * (w / 4 + 7 * u), y - up + 14 * k + 26 * u * u); g.rotate(s * 0.34 * u); stampW9(g, s < 0 ? 'crust-broken-l' : 'crust-broken-r', -27 * k, -14 * k, (s < 0 ? 54 : 56) * k, 29 * k); g.restore(); } return true;
}
type Belly = 'jag-belly' | 'jag-full' | 'jag-flat';
/** the belly's line as each of its three pictures was painted: its height over the ground, a point each `step` px from `from` on (measured from the sheets) */
const LINE = { from: 54, step: 6, 'jag-flat': [18, 18, 33.7, 40, 45, 49.3, 51.3, 47.7, 42.3, 37.3, 35.3, 36.3, 35.7, 36.7, 38.3, 42, 47, 50.3, 51, 48.3, 43, 35.7, 26.3, 26.3], 'jag-belly': [18, 18, 33, 40, 45.3, 50.7, 54.7, 57.3, 59.3, 60.3, 60.7, 61.3, 59.7, 59.3, 59.3, 57.3, 57, 55.3, 51, 47, 41.7, 35.3, 26.7, 26.7], 'jag-full': [27.7, 27.7, 41.7, 50.3, 57, 63, 68.3, 71.7, 74.7, 77.3, 78, 79.3, 79.3, 78, 76, 74.3, 71.7, 68.7, 64.7, 59, 52, 44.3, 34.3, 34.3] } as const;
const SOFT = { w: 138, up: 110, k: 2 } as const;
let softPic: HTMLCanvasElement | null = null;
/** the belly as it is now: one picture of it, or two that go over into each other (`to`, so far as `u` says) WITHIN ONE LINE, which lies between their two: laid each at its own height, the one stood over the other like
 *  a glass bell. `f`: a little higher or lower as a whole; `dent`: it gives where he lands and swells beside it. Laid slice by slice into a picture of its own, each slice from one whole pixel of it to another, and
 *  shown as ONE picture: laid straight on the screen the slices' edges fell between its pixels and stood there as a comb of pale lines (the lead, 12-27) */
function belly(g: G, m: Belly, to: Belly, u: number, f: number, dent: number, /** he rolls: without its first px, whose lower corner stood out behind his haunch */ rolls = 0): void {
  const { w: W, up, k: K } = SOFT, MX = 124, GR = 122, { from, step } = LINE;
  if (!softPic) { softPic = document.createElement('canvas'); softPic.width = W * K; softPic.height = up * K; }
  const c = softPic.getContext('2d')!; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W * K, up * K); c.imageSmoothingQuality = 'high';
  const give = (q: number) => (dent < 0.6 ? 1 : 1 - (dent * Math.exp(-((q / 27) ** 2)) - dent * 0.3 * Math.exp(-(((Math.abs(q) - 50) / 15) ** 2))) / 60);
  const two = u > 0 && u < 1;
  for (const o of two ? [m, to] : [u > 0 ? to : m]) {
    if (two && o === to) c.globalAlpha = u * u * (3 - 2 * u);
    const high = (i: number) => (f * give(from + i * step - MX) * (LINE[m][i] + (LINE[to][i] - LINE[m][i]) * u)) / LINE[o][i];
    // (each slice leans as the line does there, so that its edge meets the next one's)
    for (let i = rolls ? 3 : 0; i < W / step; i++) { const a = i * step, f0 = high(i), f1 = high(i + 1), l0 = LINE[o][i]; c.setTransform(K, (-l0 * K * (f1 - f0)) / step, 0, K, a * K, up * K); stampW9(c as unknown as G, o, 0, -GR * f0, step, GR * f0, from + a, step, GR); }
  }
  g.drawImage(softPic, from - MX, -up, W, up);
}
let backPic: HTMLCanvasElement | null = null;
/** his back where he lies on it: painted flat, for nobody sees it. As he rolls it is in sight, a ruler's cut with no line (READ-2, 12-27): there it is closed, a shallow round of his own fur with his own ink. `round`: how far it stands out, 0 to 1 */
function closedBack(g: G, round: number): void {
  const W = 134, H = 13, K = 3, X = 69, MX = 124;
  if (!backPic) {
    backPic = document.createElement('canvas'); backPic.width = W * K; backPic.height = H * K; const c = backPic.getContext('2d')!; c.scale(K, K);
    const line = () => { c.beginPath(); c.moveTo(0, -1); c.bezierCurveTo(10, 7, 34, 11, 66, 11); c.bezierCurveTo(100, 11, 124, 7, 134, -1); };
    // (his fur goes on over the cut as in a mirror)
    c.save(); line(); c.closePath(); c.clip(); c.scale(1, -1); stampW9(c as unknown as G, 'jag-flat', -X, -121.5); stampW9(c as unknown as G, 'jag-bare', -X, -121.5); c.restore();
    line(); c.strokeStyle = '#2b1d16'; c.lineWidth = 1.7; c.lineCap = 'round'; c.stroke();
  }
  g.drawImage(backPic, X - MX, -0.8, W, H * round);
}
/** one of the big ones, flat on his back, his belly's middle at x, on the ground at y; `way` 1: his head to the right. `k`: how full his belly is now (1: as he lies, he breathes a little), `dent`: how far it gives
 *  in its middle under him who lands on it (px). His back, then the belly alone, then his near legs before it: three pictures, one place */
export function drawJaguarBack(g: G, x: number, y: number, way: 1 | -1, k: number, dent: number, /** how full of air he is, 0 to 1 (one who breathes: 9-1's sleepers); undefined: he only lies there */ air?: number, snug = false, /** he rolls (0 to 1: how far round his back is in sight): his shadow stays on the ground */ rolls = 0, /** somebody has just come down on him: he laughs, his eye pressed shut (jag-oof: his front end with another face) */ oof = false): void {
  const W = 262, MX = 124, GR = 122, S = inW9('sleeper'); g.save(); g.translate(x, y); g.scale(way, 1); if (S && !rolls) stampW9(g, 'jag-shade', -MX, -7); if (S && rolls) closedBack(g, rolls); if (S && oof) { stampW9(g, 'jag-bare', -MX, -GR, 560 / 3, 128, 0, 560 / 3); stampW9(g, 'jag-oof', -MX + 560 / 3 - 0.2, -GR); } else stampW9(g, S ? 'jag-bare' : 'jag-back', -MX, -GR);
  // (full to bursting, or sunk in between his haunch and his ribs: two pictures of the same belly, and the plain one between them. They go over into each other as he breathes)
  if (!S || air === undefined) { if (dent < 0.6 && !rolls) stampW9(g, 'jag-belly', -MX, -GR * k, W, GR * k, 0, W, GR); else belly(g, 'jag-belly', 'jag-belly', 0, k, dent, rolls); }
  else if (air < 0.5) belly(g, 'jag-flat', 'jag-belly', air * 2, 1, dent, rolls);
  else belly(g, 'jag-belly', 'jag-full', air * 2 - 1, 1 + 0.012 * Math.sin(performance.now() / 90) * (air > 0.98 ? 1 : 0), dent, rolls);
  stampW9(g, 'jag-legs', -MX, -GR + dent * 0.12); if (S && snug && !oof) stampW9(g, 'jag-snug', EYE.x - 26, EYE.y - 26); g.restore();
}
/** where his eye is in those pictures (px from the middle of his belly, and the ground) */
const EYE = { x: 115.2, y: -43.8 } as const;
/** one eye open, half: who goes there. False: that picture is not in */
export function drawJaguarEye(g: G, x: number, y: number, way: 1 | -1, size: number): boolean { if (!inW9('sleeper')) return false; g.save(); g.translate(x, y); g.scale(way * size, size); stampW9(g, 'jag-eye', EYE.x - 13, EYE.y - 12); g.restore(); return true; }
