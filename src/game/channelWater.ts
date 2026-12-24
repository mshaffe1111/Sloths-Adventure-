/**
 * channelWater — THE GREEN WATER IN AN OLD CHANNEL (ENG-W6MUD; 7-3's way down over the water; the picture and how it is cut: reference/art/w7-channel/channel.py). It costs a heart, so it looks like
 * every water that does since World 6: choppy, torn at its crest, dead leaves riding it one way; in the green of the water in 7-2's wall. A look for a row of open water (openWater.ts OpenWaterRow.look):
 * the row's edges, its top and what it does to him are the row's own and stay as they are. `back` lies behind the columns; `front` over all that stands in it, and over him once he is in: it closes with
 * the depth, so a column goes down into it and no bed shows. False while the picture is not in yet: then the row's old look is drawn. In a frame it is stamps alone: no clip, gradient or filter.
 */
import { trackAtlas } from './atlasLoader.ts';
import AT from '../assets/w7/channel.json' with { type: 'json' };

export const CHANNEL_URL = new URL('../assets/w7/channel.webp', import.meta.url).href;
/** one wave is this wide (px); how fast it runs (px a second), before and behind what stands in it alike: it is one water; how far its front melts into the bank's face (px), in how many steps */
export const CHANNEL_LOOK = { wave: 236, run: 30, melt: 40, steps: 5, /** the far edge of its top over the row's own top (px) */ over: 5, leaf: 62, /** a clump of leaves every so far */ leaves: 430 } as const;
type Part = 'back' | 'front' | 'leaves';
const PARTS = AT as unknown as Record<Part, readonly number[]> & { line: number; deep: readonly number[] };
const K = CHANNEL_LOOK.wave / PARTS.back[2], TALL = PARTS.back[3] * K, UP = PARTS.line * K + CHANNEL_LOOK.over, DEEP = `rgb(${PARTS.deep.join(', ')})`;
const cuts = new Map<Part, HTMLCanvasElement>();
let im: HTMLImageElement | null = null, there = false;
/** asked by every draw too: whatever let it go, it comes back. Each part is cut out once: the sheet is never read in a frame */
export function loadChannel(): boolean {
  if (im || typeof Image === 'undefined') return there;
  const img = (im = new Image());
  trackAtlas(img, CHANNEL_URL, () => {
    for (const n of ['back', 'front', 'leaves'] as const) { const p = PARTS[n], c = document.createElement('canvas'); c.width = p[2]; c.height = p[3]; c.getContext('2d')?.drawImage(img, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]); cuts.set(n, c); }
    there = true;
  }, () => { im = null; }, () => { im = null; there = false; cuts.clear(); });
  return there;
}
interface Row { x0: number; x1: number; y: number }
interface View { x0: number; x1: number; y0: number; y1: number }
/** the wave `n` from a to b, run `t` seconds; only its rows down to the view's foot */
function waves(g: CanvasRenderingContext2D, n: 'back' | 'front', a: number, b: number, y: number, t: number, foot: number) {
  const c = cuts.get(n)!, W = CHANNEL_LOOK.wave, top = y - UP, h = Math.min(TALL, foot - top), run = (t * CHANNEL_LOOK.run) % W;
  if (h <= 0 || b <= a) return;
  for (let x = Math.floor((a - run) / W) * W + run; x < b; x += W) {
    const x0 = Math.max(a, x), x1 = Math.min(b, x + W + 0.6); if (x1 <= x0) continue;
    const s = (x0 - x) / K; g.drawImage(c, s, 0, Math.min(c.width - s, (x1 - x0) / K), h / K, x0, top, x1 - x0, h);
  }
  if (foot > top + TALL - 1) { g.fillStyle = DEEP; g.fillRect(a, top + TALL - 1, b - a, foot - top - TALL + 1); }
}
/** behind the columns, and on in under both banks' faces (`under` px) */
export function drawChannelBack(g: CanvasRenderingContext2D, r: Row, v: View, t: number, under: number): boolean {
  if (!loadChannel()) return false;
  const L = CHANNEL_LOOK, a = Math.max(v.x0, r.x0 - under), b = Math.min(v.x1, r.x1 + under); waves(g, 'back', a, b, r.y, t, v.y1);
  // (the leaves ride behind the columns too: over the far half of its top)
  const c = cuts.get('leaves')!, h = (L.leaf * c.height) / c.width, run = (t * L.run) % L.leaves;
  for (let k = Math.floor((a - run) / L.leaves) - 1, x; (x = k * L.leaves + run + 90 * (k & 1)) < b; k++) if (x > a - 1 && x + L.leaf < b + 1) g.drawImage(c, x, r.y - h * 0.42 + Math.sin(t * 2.1 + k * 1.9) * 1.6, L.leaf, h);
  return true;
}
/** over all that stands in it; at each end it melts into the bank's face, or stops clean at the side of what stands there (`stands`: their two sides, px) */
export function drawChannelFront(g: CanvasRenderingContext2D, r: Row, v: View, t: number, stands: ReadonlyArray<readonly [number, number]> = []): boolean {
  if (!loadChannel()) return false;
  const { melt, steps } = CHANNEL_LOOK, was = g.globalAlpha; let a = r.x0 + melt, b = r.x1 - melt;
  for (const [q0, q1] of stands) { if (q0 > r.x0 && q0 < a) a = q0; if (q1 < r.x1 && q1 > b) b = q1; }
  waves(g, 'front', Math.max(v.x0, a), Math.min(v.x1, b), r.y, t, v.y1);
  for (let i = 0; i < steps; i++) {
    g.globalAlpha = (was * (i + 0.7)) / steps; const l = (a - r.x0) / steps, q = (r.x1 - b) / steps;
    if (r.x0 + i * l < v.x1 && r.x0 + (i + 1) * l > v.x0) waves(g, 'front', r.x0 + i * l, r.x0 + (i + 1) * l, r.y, t, v.y1);
    if (r.x1 - (i + 1) * q < v.x1 && r.x1 - i * q > v.x0) waves(g, 'front', r.x1 - (i + 1) * q, r.x1 - i * q, r.y, t, v.y1);
  }
  g.globalAlpha = was; return true;
}
/** the sides of the chairs' walls that stand in this water */
export const standsIn = (r: Row, walls: ReadonlyArray<{ x: number; wide: number }>): Array<readonly [number, number]> => walls.filter((w) => w.x > r.x0 && w.x + w.wide < r.x1).map((w) => [w.x, w.x + w.wide] as const);
