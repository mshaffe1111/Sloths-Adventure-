/**
 * emberPaint: 9-4'S FIRE IN PAINT (ART-W6, 12-25; reference/art/w9-ember): the coal and its flame, the lamps of World 9's black stone, their wicks, the doorstep with its mat, and soft light. On a
 * stage that is not gray emberArt.ts and the two pieces with lamps draw these, in the same places; till the sheet is in, their plain shapes. One sheet: three dots are one px of the world, one for the light.
 */
import { trackAtlas } from './atlasLoader.ts';

type G = CanvasRenderingContext2D;
const AT = {
  step: [0, 0, 660, 234],
  beam: [664, 0, 180, 200],
  shaft: [848, 0, 42, 180],
  stand0: [894, 0, 120, 168],
  stand1: [1018, 0, 120, 168],
  stand2: [0, 238, 120, 168],
  flame0: [124, 238, 252, 144],
  flame1: [380, 238, 252, 144],
  flame2: [636, 238, 252, 144],
  flame3: [892, 238, 252, 144],
  glow: [0, 410, 128, 128],
  coal: [132, 410, 120, 120],
  'coal-hot': [256, 410, 120, 120],
  knot: [380, 410, 66, 90],
  bowl: [450, 410, 162, 78],
  'bowl-lit': [616, 410, 162, 78],
  rope: [782, 410, 30, 72],
  foot: [816, 410, 120, 48],
  patch: [940, 410, 180, 36],
} as const satisfies Record<string, readonly [number, number, number, number]>;
type Name = keyof typeof AT;
const LIGHT: ReadonlySet<Name> = new Set<Name>(['glow', 'beam', 'patch']);
let im: HTMLImageElement | null = null, there = false, painted = false;
function load(): boolean {
  if (!im && typeof Image !== 'undefined') { im = new Image(); trackAtlas(im, new URL('../assets/w9/w9-ember.webp', import.meta.url).href, () => { there = true; }, () => { im = null; }, () => { im = null; there = false; }); }
  return there;
}
/** (said by its pieces as a stage starts) */
export const wearEmber = (paint: boolean): void => { painted = paint; if (paint) load(); };
export const inEmber = (): boolean => painted && load();
function stamp(g: G, n: Name, x: number, y: number, w?: number, h?: number, dv?: number) { const [sx, sy, sw, sh] = AT[n], k = LIGHT.has(n) ? 1 : 3, ch = dv ?? sh / k; g.drawImage(im!, sx, sy, sw, ch * k, x, y, w ?? sw / k, h ?? ch); }

/** a coal, as drawEmber (emberArt.ts) has it: `k` 0..1 how gladly it burns, `sq` squashed on the ground */
export function paintEmber(g: G, x: number, y: number, r: number, vx: number, vy: number, t: number, k: number, sq: number): void {
  const v = Math.hypot(vx, vy), a = v > 30 ? Math.atan2(-vy, -vx) : -Math.PI / 2, z = r / 17, long = (0.62 + Math.min(0.75, v / 420)) * (0.8 + 0.35 * k), f = `flame${Math.floor(t * 13) % 4}` as Name;
  const al = g.globalAlpha, op = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; g.globalAlpha = al * (0.34 + 0.22 * k); stamp(g, 'glow', x - 62 * z, y - 62 * z, 124 * z, 124 * z); g.globalCompositeOperation = op; g.globalAlpha = al;
  g.save(); g.translate(x, y); g.save(); g.rotate(a + 0.06 * Math.sin(t * 17)); g.scale(z * long, z * 0.95); stamp(g, f, -22, -24); g.restore();
  g.scale((2 - sq) * z, sq * z); g.rotate((x / (r * 2.4)) % (Math.PI * 2)); stamp(g, 'coal', -20, -20); const hot = Math.max(0, Math.min(1, (k - 0.45) * 1.8)) * (0.85 + 0.15 * Math.sin(t * 9)); if (hot > 0) { g.globalAlpha = al * hot; stamp(g, 'coal-hot', -20, -20); } g.restore();
}
/** light at x, y, soft to its edge */
export function paintGlow(g: G, x: number, y: number, r: number, k: number): void { if (k <= 0) return; const a = g.globalAlpha, op = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * Math.min(1, k) * 0.8; stamp(g, 'glow', x - r * 1.25, y - r * 1.25, r * 2.5, r * 2.5); g.globalAlpha = a; g.globalCompositeOperation = op; }
/** a lamp: its shaft from the bowl at y down to the road at `floor`; `wide`: its bowl; `lit` 0..1 */
export function paintLamp(g: G, x: number, y: number, floor: number, wide: number, lit: number, t: number): void {
  const z = wide / 54; for (let q = y + 18 * z; q < floor - 10; q += 60) stamp(g, 'shaft', x - 7, q, 14, Math.min(60.4, floor - 9 - q), Math.min(60, floor - 9 - q)); stamp(g, 'foot', x - 20, floor - 13.6);
  stamp(g, 'bowl', x - 27 * z, y - 6 * z, 54 * z, 26 * z);
  if (lit > 0) { const a = g.globalAlpha; g.globalAlpha = a * lit; stamp(g, 'bowl-lit', x - 27 * z, y - 6 * z, 54 * z, 26 * z); g.globalAlpha = a; const s = z * (0.82 + 0.05 * Math.sin(t * 7 + x)) * lit; stamp(g, `stand${Math.floor(t * 9 + x) % 3}` as Name, x - 20 * s, y + 2 * z - 53 * s, 40 * s, 56 * s); }
}
/** its wick: from x, y0 down to `end` (the knot and its fringe end there), blown `dx` to the side at its foot; `burns`: its end is on fire (the coal at it is the caller's) */
export function paintWick(g: G, x: number, y0: number, end: number, dx: number, burns: boolean): void {
  const long = end - y0 - (burns ? 0 : 20); if (long <= 0) return;
  g.save(); g.translate(x, y0); g.transform(1, 0, dx / long, 1, 0, 0); for (let q = 0; q < long; q += 24) stamp(g, 'rope', -5, q, 10, Math.min(24.3, long - q), Math.min(24, long - q)); if (!burns) stamp(g, 'knot', -11, long - 5); g.restore();
}
/** the doorstep with its mat, its middle at x, on the road at y */
export function paintStep(g: G, x: number, y: number): void { stamp(g, 'step', x - 110, y - 8); }
/** the look from high above: from `top` down on x, on the ground at y; `half`: half the patch */
export function paintLook(g: G, x: number, y: number, top: number, lean: number, half: number, k: number): void { const a = g.globalAlpha, op = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * k; g.save(); g.transform(1, 0, -lean / Math.max(1, y - top), 1, x, y); stamp(g, 'beam', -90 * (half / 74), top - y, 180 * (half / 74), y - top); g.restore(); stamp(g, 'patch', x - 90 * (half / 80), y - 15, 180 * (half / 80), 36); g.globalAlpha = a; g.globalCompositeOperation = op; }
/**
 * THE NIGHT PAST THE LIGHT (the lead, 12-25: "night, not nothing"): from `e` on it grows deeper over a long way, a deep red-brown, never quite shut: the hills and the road stand in it as outlines. Nothing in it is as
 * light as a coal. `posts`: the lamps that stand in it, as outlines a little lighter than the night, the first plainest: there is more road
 */
const NIGHT = '19, 7, 11', STEPS = [[0, 0], [0.12, 0.2], [0.3, 0.6], [0.5, 0.78], [0.75, 0.88], [1, 0.91]] as const, LONG = 300;
export function paintNight(g: G, e: number, x1: number, y0: number, y1: number, posts: ReadonlyArray<{ x: number; y: number; floor: number }>): void {
  const x0 = e - 30, gr = g.createLinearGradient(x0, 0, x0 + LONG, 0); for (const [q, a] of STEPS) gr.addColorStop(q, `rgba(${NIGHT}, ${a})`);
  g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.fillStyle = 'rgb(74, 32, 33)'; const al = g.globalAlpha;
  posts.forEach((p, i) => { if (p.x < e + 60 || p.x > x1 + 40) return; g.globalAlpha = al * (0.62 - Math.min(0.3, i * 0.1)); g.beginPath(); g.moveTo(p.x - 24, p.y); g.lineTo(p.x + 24, p.y); g.lineTo(p.x + 12, p.y + 17); g.lineTo(p.x + 4, p.y + 17); g.lineTo(p.x + 4, p.floor - 7); g.lineTo(p.x + 17, p.floor - 7); g.lineTo(p.x + 17, p.floor); g.lineTo(p.x - 17, p.floor); g.lineTo(p.x - 17, p.floor - 7); g.lineTo(p.x - 4, p.floor - 7); g.lineTo(p.x - 4, p.y + 17); g.lineTo(p.x - 12, p.y + 17); g.closePath(); g.fill(); });
  g.globalAlpha = al;
}
