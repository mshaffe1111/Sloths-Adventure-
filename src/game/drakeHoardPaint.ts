/**
 * drakeHoardPaint: 9-10, WHAT HE HIDES BEHIND AND WHAT HE LIVES BY (ART-W6, 12-30; reference/art/w9-drake: stack.py, lava.py, pack.py): twelve flat things of his hoard, each 18 high, that lie on one another in any order; the lava,
 * cut through, with its crust; and the shore of black rock on both sides of it. Each is false till its picture is in: then what was there before is drawn.
 */
import { cachedLinearGradient } from './gradCache.ts';
import { trackAtlas } from './atlasLoader.ts';
import { DRAKE_DOTS, DRAKE_PAINT, LAVA_DOTS } from './drakeHoardData.ts';
type G = CanvasRenderingContext2D; type Name = keyof typeof DRAKE_PAINT;
export const DRAKE_HOARD_SHEET = new URL('../assets/w9/w9-drake.webp', import.meta.url).href; let im: HTMLImageElement | null = null, here = false, glow: HTMLCanvasElement | null = null;
export function loadHoard(): boolean { if (!im && typeof Image !== 'undefined') { const i = (im = new Image()); trackAtlas(i, DRAKE_HOARD_SHEET, () => { here = i.naturalWidth > 100; }, () => { im = null; }, () => { im = null; here = false; }); } return here && !!im; }
function stamp(g: G, n: Name, x: number, y: number, kx = 1, ky = kx): void { const [sx, sy, sw, sh, ax, ay] = DRAKE_PAINT[n]; g.drawImage(im!, sx, sy, sw, sh, x - ax * kx, y - ay * ky, (sw / DRAKE_DOTS) * kx, (sh / DRAKE_DOTS) * ky); }
const STACK = ['box', 'brown', 'plates', 'flag', 'blue', 'drawer', 'pan', 'green', 'cushion', 'frame', 'blanket', 'crate'] as const satisfies readonly Name[];
/** thing `k` of the pile, its middle at x, y, turned by `a`: the same `k` is always the same thing, also as it flies */
export function hoardThing(g: G, k: number, x: number, y: number, a = 0): boolean { if (!loadHoard()) return false; const n = STACK[((k % 12) + 12) % 12]; if (!a) { stamp(g, n, x, y); return true; } g.save(); g.translate(x, y); g.rotate(a); stamp(g, n, 0, 0); g.restore(); return true; }
/** the lava between x0 and x1, its line of light at y, `deep` to see; `floor`: where the ground beside it ends, there its two shores begin. It runs, slowly */
const DULL = [[0, 'rgba(70, 14, 14, .82)'], [0.35, 'rgba(78, 16, 12, .6)'], [1, 'rgba(84, 18, 12, 0)']] as const;
/** a shore of black rock at x, its lava to the right of it (`way` 1) or to the left (-1), so much of its width (0..1) */
export function hoardShore(g: G, x: number, floor: number, way: 1 | -1, k: number): void { if (k < 0.02 || !loadHoard()) return; g.save(); g.translate(x, floor); g.scale(way, 1); stamp(g, way > 0 ? 'shore0' : 'shore1', 0, 0, Math.min(1, k), 1); g.restore(); }
export function hoardLava(g: G, x0: number, x1: number, y: number, deep: number, floor: number, t: number, /** which of its two sides is a shore: where two of them meet there is none */ side: 'both' | 'left' | 'right' | 'none' = 'both', /** (ENG-W5F) how dull its uppermost hand's breadth is (0..1): so the golden light round a stone has something dark behind it (SCOUT-W7, 12-30) */ dull = 0): boolean {
  if (!loadHoard()) return false; const [sx, sy, sw, sh, , ay] = DRAKE_PAINT.lava, W = sw / LAVA_DOTS, H = sh / LAVA_DOTS, off = (t * 9) % W, top = y - ay + 1.4 * Math.sin(t * 1.7);
  g.save(); g.beginPath(); g.rect(x0, y - 16, x1 - x0, deep + 16); g.clip(); for (let x = Math.floor((x0 - off) / W) * W + off; x < x1; x += W) g.drawImage(im!, sx, sy, sw, sh, x, top, W + 0.6, H); if (deep > H - ay - 2) { g.fillStyle = '#0e0a0c'; g.fillRect(x0, top + H - 1, x1 - x0, deep); }
  // (what is just under its top breathes: brighter and darker, slowly, in two places that drift against each other; it goes out downward)
  if (!glow) { const c = document.createElement('canvas'); c.width = sw / 3; c.height = 32; const q = c.getContext('2d')!; q.drawImage(im!, sx, sy + ay * LAVA_DOTS, sw, 72 * LAVA_DOTS, 0, 0, c.width, 32); q.globalCompositeOperation = 'destination-in'; const f = q.createLinearGradient(0, 0, 0, 32); f.addColorStop(0, '#000'); f.addColorStop(0.35, '#000'); f.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = f; q.fillRect(0, 0, c.width, 32); glow = c; }
  g.globalCompositeOperation = 'lighter'; for (const [v, p] of [[11, 0], [-7, 2.1]] as const) { g.globalAlpha = 0.10 + 0.07 * Math.sin(t * 1.3 + p); const u = (((t * v + p * 90) % W) + W) % W; for (let x = Math.floor((x0 - u) / W) * W + u; x < x1; x += W) g.drawImage(glow, x, y, W, 72); }
  if (dull > 0) { g.globalCompositeOperation = 'source-over'; g.globalAlpha = dull; g.translate(0, y); g.fillStyle = cachedLinearGradient(g, 0, 0, 0, 110, DULL); g.fillRect(x0, -1, x1 - x0, 111); } g.restore();
  // (as far into it as there is room for: a narrow gap has narrow shores)
  if (side === 'none') return true; const k = Math.min(1, (x1 - x0) / (side === 'both' ? 150 : 90)); if (side !== 'right') stamp(g, 'shore0', x0, floor, k, 1); if (side === 'left') return true; g.save(); g.translate(x1, floor); g.scale(-1, 1); stamp(g, 'shore1', 0, 0, k, 1); g.restore(); return true;
}
