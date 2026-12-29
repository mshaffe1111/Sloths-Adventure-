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
export function drawLeafRoof(g: G, x0: number, x1: number, y: number, thin: { x: number; half: number } | null, t: number, /** how far he is out: down in the wood the thin place is a hole (drawHole) */ out = 1): void {
  const run = (n: 'roof' | 'roof-thin', a: number, b: number) => { for (let q = Math.floor(a / PERIOD) * PERIOD; q < b; q += PERIOD) { const c = Math.max(a, q), d = Math.min(b, q + PERIOD); if (d > c) stamp(g, n, c, y - LINE + 0.8 * Math.sin(t * 1.1 + q), c - q, d - c); } };
  if (!thin) { run('roof', x0, x1); return; }
  const l = thin.x - thin.half, r = thin.x + thin.half; // (the bunches at its two sides hang outside it: he stands in the thin place and is seen)
  if (l > x0) run('roof', x0, Math.min(l, x1)); if (r < x1) run('roof', Math.max(r, x0), x1); if (r > x0 && l < x1 && out > 0) { const a = g.globalAlpha; g.globalAlpha = a * out; run('roof-thin', Math.max(l, x0), Math.min(r, x1)); g.globalAlpha = a; }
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

/**
 * IN THE WOOD (the lead, 12-26: "a black empty sky over a straight leaf strip"; ART-W6, reference/art/w8-moth/inwood.py): behind him its trunks in blue mist, over him its crown, on up into the dark, bunches and lianas out of it, and in it
 * one hole with the night in it: the only stars he sees from down there. Two pictures: `back` one dot for 1.35 px, `in` two dots a px. `a`: how much of it is there (he bursts out, and it goes)
 */
const IN = { crown: [0, 0, 1280, 700], hole: [0, 704, 680, 540], rays: [0, 1248, 680, 540], rope: [684, 1248, 96, 380], hang2: [784, 1248, 240, 320], hang0: [1028, 1248, 192, 256], lit: [0, 1792, 480, 248], loop: [484, 1792, 380, 240], hang1: [868, 1792, 152, 184], leaf0: [1024, 1792, 68, 36], leaf1: [1096, 1792, 68, 36] } as const satisfies Record<string, readonly [number, number, number, number]>;
const inside: { im: HTMLImageElement | null; there: boolean }[] = [{ im: null, there: false }, { im: null, there: false }], URLS = [() => new URL('../assets/w8/wood-back.webp', import.meta.url).href, () => new URL('../assets/w8/wood-in.webp', import.meta.url).href] as const;
export function loadInWood(): boolean {
  inside.forEach((q, i) => { if (!q.im && typeof Image !== 'undefined') { const m = (q.im = new Image()); trackAtlas(m, URLS[i](), () => { q.there = true; }, () => { q.im = null; }, () => { q.im = null; q.there = false; }); } });
  return inside[0].there && inside[1].there;
}
const put = (g: G, n: keyof typeof IN, x: number, y: number, u = 0, du?: number, lap = 0.4) => { const [sx, sy, w, h] = IN[n], cw = du ?? w / 2 - u; g.drawImage(inside[1].im!, sx + u * 2, sy, cw * 2, h, x, y, cw + (du ? lap : 0), h / 2); };
const BACK = { k: 1.35, foot: 512, lies: 0.35 } as const;
/** the trunks, their feet on `floor`; they lie further off than the ground he walks on (`cam`: the view's left) */
export function drawWoodBack(g: G, x0: number, x1: number, floor: number, cam: number, a: number): void {
  const m = inside[0].im!, w = m.naturalWidth * BACK.k, h = m.naturalHeight * BACK.k, off = cam * BACK.lies, y = floor + 10 - BACK.foot * BACK.k, was = g.globalAlpha; g.globalAlpha = was * a; g.fillStyle = '#040a18'; g.fillRect(x0, y - 640, x1 - x0, 640); // (on up behind the crown: or, as the wood goes, its upper edge crossed the sky)
  for (let q = Math.floor((x0 - off) / w) * w + off; q < x1; q += w) { const c = Math.max(x0, q), d = Math.min(x1, q + w); if (d > c) g.drawImage(m, (c - q) / BACK.k, 0, (d - c) / BACK.k, m.naturalHeight, c, y, d - c, h); }
  g.globalAlpha = was;
}
/** its crown, over the roof's line at y, up to `top`; in the thin place it does not hang so low: he stands there in the light, and nothing lies over his face */
export function drawCrown(g: G, x0: number, x1: number, y: number, top: number, a: number, thin: { x: number; half: number }): void {
  const w = IN.crown[2] / 2, h = IN.crown[3] / 2, y0 = y + 46 - h, was = g.globalAlpha; g.globalAlpha = was * a; if (top < y0) { g.fillStyle = '#050b1c'; g.fillRect(x0, top, x1 - x0, y0 - top + 1); }
  const l = thin.x - thin.half + 22, r = thin.x + thin.half - 22, [sx, sy] = IN.crown;
  for (const [p0, p1, high] of [[x0, Math.min(l, x1), h], [Math.max(l, x0), Math.min(r, x1), h - 62], [Math.max(r, x0), x1, h]] as const) for (let q = Math.floor(p0 / w) * w; q < p1; q += w) { const c = Math.max(p0, q), d = Math.min(p1, q + w); if (d > c) g.drawImage(inside[1].im!, sx + (c - q) * 2, sy, (d - c + 1) * 2, high * 2, c, y0, d - c + 1, high); }
  g.globalAlpha = was;
}
export interface Hang { x: number; what: 'hang0' | 'hang1' | 'hang2' | 'loop' | 'rope'; k: number }
/** what hangs out of it, each where it always hangs, never where the ground is too near under it nor in the light; `room`: from the roof down to the ground there */
export function hangsOf(x0: number, x1: number, light: number, room: (x: number) => number): Hang[] {
  const out: Hang[] = [], ALL = ['hang2', 'loop', 'hang0', 'rope', 'hang1'] as const; let x = x0 + 60;
  for (let i = 0; x < x1; i++) { const h = Math.abs(Math.sin(i * 12.9898 + 4) * 43758.5) % 1, what = ALL[i % 5], k = 0.8 + 0.35 * h, w = (IN[what][2] / 2) * k, l = (IN[what][3] / 2) * k; if (Math.abs(x + w / 2 - light) > 150 + w / 2 && l + 34 < Math.min(room(x), room(x + w)) * 0.62) out.push({ x: x + w / 2, what, k }); x += w * 0.7 + 50 + 90 * h; }
  return out;
}
export function drawHangs(g: G, hangs: readonly Hang[], x0: number, x1: number, y: number, t: number, a: number): void {
  const was = g.globalAlpha; g.globalAlpha = was * a;
  for (const q of hangs) { const w = IN[q.what][2] / 2; if (q.x + w < x0 || q.x - w > x1) continue; g.save(); g.translate(q.x, y + 34); g.transform(q.k, 0, 0.03 * Math.sin(t * 0.9 + q.x), q.k, 0, 0); put(g, q.what, -w / 2, 0); g.restore(); }
  g.globalAlpha = was;
}
/** the thin place: a hole in the leaves with the night in it; `rays`: what falls through it on to the step (it lies behind him) */
export function drawHole(g: G, x: number, y: number, a: number, what: 'hole' | 'rays' = 'hole'): void { const was = g.globalAlpha; g.globalAlpha = was * a; put(g, what, x - 170, y - (what === 'hole' ? 170 : 150)); g.globalAlpha = was; } // (the hole and its arch well over his head: their leaves cut its top to points, the lead, 12-26)
/** her light goes by over the leaves: they stand before it, bright between them, most where she is */
export function drawLitLeaves(g: G, x: number, y: number, half: number, a: number, t: number): void {
  const was = g.globalAlpha, n = 16, w = (2 * half) / n;
  for (let i = 0; i < n; i++) { const c = x - half + i * w, k = 1 - Math.abs(c + w / 2 - x) / half, q = ((c % PERIOD) + PERIOD) % PERIOD; g.globalAlpha = was * a * k * k; if (g.globalAlpha < 0.01) continue; const top = y - LINE + 0.8 * Math.sin(t * 1.1 + Math.floor(c / PERIOD) * PERIOD); put(g, 'lit', c, top, q, Math.min(w, PERIOD - q), 0); if (q + w > PERIOD) put(g, 'lit', c + PERIOD - q, top, 0, q + w - PERIOD, 0); }
  g.globalAlpha = was;
}
/** leaves that fly up out of the crown at x, y, `u` s ago: he bursts out */
export function drawPuff(g: G, x: number, y: number, u: number): void {
  const was = g.globalAlpha; g.globalAlpha = was * Math.min(1, u * 14) * Math.min(1, (0.9 - u) / 0.35);
  for (let i = 0; i < 14; i++) { const h = Math.abs(Math.sin(i * 78.233 + 1) * 43758.5) % 1, a = -Math.PI * (0.1 + 0.8 * ((i * 5) % 14) / 13), s = 170 + 150 * h; g.save(); g.translate(x + (h - 0.5) * 60 + Math.cos(a) * s * u, y + 10 + 26 * (h - 0.5) + Math.sin(a) * s * u * 1.5 + 420 * u * u); g.rotate(i * 1.7 + u * (i % 2 ? 7 : -6)); g.scale(0.75 + 0.45 * h, (0.75 + 0.45 * h) * (0.55 + 0.45 * Math.cos(u * 9 + i))); put(g, i % 3 ? 'leaf0' : 'leaf1', -17, -9); g.restore(); }
  g.globalAlpha = was;
}
