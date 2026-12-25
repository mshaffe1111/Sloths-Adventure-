/**
 * nightWood: 8-5'S LEAF ROOF, FERNS, AND THE HUNTERS' NET WITH ITS BOW, IN PAINT (ART-W6, 12-25; made by reference/art/w8-moth/nightwood.py). One sheet; three dots are one px of the world,
 * two for `deep`. What moves and where it stands is the pieces' own (mothMeetPiece.ts, mothQuietPiece.ts): these only stamp.
 */
import { trackAtlas } from './atlasLoader.ts';

type G = CanvasRenderingContext2D;
const AT = {
  deep: [0, 0, 480, 480],
  roof: [0, 484, 720, 372],
  bunch: [724, 484, 252, 372],
  net: [0, 860, 288, 312],
  fern: [292, 860, 390, 288],
  bow: [686, 860, 276, 186],
  'roof-thin': [0, 1176, 720, 180],
} as const satisfies Record<string, readonly [number, number, number, number]>;
let im: HTMLImageElement | null = null, there = false;
export function loadNightWood(): boolean {
  if (!im && typeof Image !== 'undefined') { im = new Image(); trackAtlas(im, new URL('../assets/w8/nightwood.webp', import.meta.url).href, () => { there = true; }, () => { im = null; }, () => { im = null; there = false; }); }
  return there;
}
const dots = (n: keyof typeof AT) => (n === 'deep' ? 2 : 3);
function stamp(g: G, n: keyof typeof AT, x: number, y: number, u = 0, du?: number, v = 0, dv?: number) { const [sx, sy, w, h] = AT[n], k = dots(n), cw = du ?? w / k - u, ch = dv ?? h / k - v; g.drawImage(im!, sx + u * k, sy + v * k, cw * k, ch * k, x, y, cw + 0.4, ch); }
const PERIOD = 240, LINE = 22;
/** the leaf roof from x0 to x1, its line (what he walks on, what is over his head) at y; round `thin.x`, so far to each side, it lets the light through */
export function drawLeafRoof(g: G, x0: number, x1: number, y: number, thin: { x: number; half: number } | null, t: number): void {
  const run = (n: 'roof' | 'roof-thin', a: number, b: number) => { for (let q = Math.floor(a / PERIOD) * PERIOD; q < b; q += PERIOD) { const c = Math.max(a, q), d = Math.min(b, q + PERIOD); if (d > c) stamp(g, n, c, y - LINE + 0.8 * Math.sin(t * 1.1 + q), c - q, d - c); } };
  if (!thin) { run('roof', x0, x1); return; }
  const l = thin.x - thin.half, r = thin.x + thin.half; // (the bunches at its two sides hang outside it: he stands in the thin place and is seen)
  if (l > x0) run('roof', x0, Math.min(l, x1)); if (r < x1) run('roof', Math.max(r, x0), x1); if (r > x0 && l < x1) run('roof-thin', Math.max(l, x0), Math.min(r, x1));
  for (const [x, s] of [[l - 10, 1], [r + 10, -1]] as const) if (x > x0 - 60 && x < x1 + 60) { g.save(); g.translate(x, y - LINE); g.scale(s, 1); g.rotate(0.02 * Math.sin(t * 1.3 + x)); stamp(g, 'bunch', -42, 0); g.restore(); }
}
/** leaf under leaf below it, from `y0` down to y1, darker and darker */
export function drawLeafDeep(g: G, x0: number, x1: number, y0: number, y1: number, roof: number): void {
  for (let q = Math.floor(x0 / PERIOD) * PERIOD; q < x1; q += PERIOD) for (let k = Math.floor((y0 - roof) / PERIOD); roof + k * PERIOD < y1; k++) { const c = Math.max(x0, q), d = Math.min(x1, q + PERIOD), a = Math.max(y0, roof + k * PERIOD), b = Math.min(y1, roof + (k + 1) * PERIOD); if (d > c && b > a) stamp(g, 'deep', c, a, c - q, d - c, a - roof - k * PERIOD, b - a); }
  const f = g.createLinearGradient(0, roof + 60, 0, roof + 520); f.addColorStop(0, 'rgba(8,16,38,0)'); f.addColorStop(1, 'rgba(8,16,38,.9)'); g.fillStyle = f; g.fillRect(x0, y0, x1 - x0, y1 - y0);
}
/** a fern, its foot at x, y; `lean`: the wind in it */
export function drawNightFern(g: G, x: number, y: number, big: number, lean: number, flip = false): void { g.save(); g.translate(x, y); g.transform(flip ? -big : big, 0, -lean, big, 0, 0); stamp(g, 'fern', -65, -94); g.restore(); }
/** the net, its string tied on at 0, 0, and the bow it is tied shut with */
export function drawBowNet(g: G): void { stamp(g, 'net', -48, 0); stamp(g, 'bow', -46, -3); }
