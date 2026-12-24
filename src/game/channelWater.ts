/**
 * channelWater — THE GREEN WATER IN AN OLD CHANNEL (ENG-W6MUD; 7-3's way down over the water; the picture and how it is cut: reference/art/w7-channel/channel.py). It costs a heart, so it looks like
 * every water that does since World 6: choppy, torn at its crest, dead leaves riding it one way; in the green of the water in 7-2's wall. A look for a row of open water (openWater.ts OpenWaterRow.look):
 * the row's edges, its top and what it does to him are the row's own and stay as they are. `back` lies behind the columns; `front` over all that stands in it, and over him once he is in: it closes with
 * the depth, so a column goes down into it and no bed shows. False while the picture is not in yet: then the row's old look is drawn. In a frame it is stamps alone: no clip, gradient or filter.
 */
import { trackAtlas } from './atlasLoader.ts';
import { carvedPart } from './carvedStone.ts';
import AT from '../assets/w7/channel.json' with { type: 'json' };

export const CHANNEL_URL = new URL('../assets/w7/channel.webp', import.meta.url).href;
/** one wave is this wide (px); how fast it runs (px a second), before and behind what stands in it alike: it is one water */
export const CHANNEL_LOOK = { wave: 236, run: 30, /** the far edge of its top over the row's own top (px) */ over: 5, leaf: 62, /** a clump of leaves every so far */ leaves: 430 } as const;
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
interface Row { x0: number; x1: number; y: number; drains?: readonly number[] }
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
/** THE FAR SIDE, so that it says water where the water itself is under the picture (from the flag he sees none of it, held sideways): an old wall in deep shade that goes down into it, its top a ruin's, broken and
 *  unlit, so nobody takes it for a ledge; green water falling out of its drains; the light that comes up off the water, brighter the nearer. `wall` how high it stands over the water: 80 px and more under the seats of the chairs before it
 *  (the lead, 12-24: a block between two chairs is jumped on); `gloom` where the air of the drop begins over it, so no ground is seen behind the chairs; `drain` its mouth's height;
 *  the water in the air falls so fast (px a second); the light's lines: how high over the water, how strong */
export const CHANNEL_FAR = { wall: 418, gloom: 520, drain: 411, fall: 250, light: [[96, 0.6], [178, 0.46], [262, 0.36], [330, 0.28]], apart: 330 } as const;
function farSide(g: CanvasRenderingContext2D, r: Row, v: View, t: number, a: number, b: number) {
  const F = CHANNEL_FAR, w = carvedPart('far'), d = carvedPart('drain'), f = carvedPart('fall'), l = carvedPart('glint'), m = carvedPart('gloom'); if (!w || !d || !f || !l || !m || v.y1 < r.y - F.gloom) return;
  for (const [p, top] of [[m, r.y - F.gloom], [w, r.y - F.wall + w.y]] as const) {
    const h = Math.min(p.h, v.y1 - top), k = p.c.width / p.w; if (h <= 0) continue;
    for (let x = Math.floor((a - r.x0) / p.w) * p.w + r.x0; x < b; x += p.w) { const x0 = Math.max(a, x), x1 = Math.min(b, x + p.w); if (x1 > x0) g.drawImage(p.c, (x0 - x) * k, 0, (x1 - x0) * k, h * k, x0, top, x1 - x0, h); }
  }
  const was = g.globalAlpha;
  F.light.forEach(([up, strong], i) => {
    const y = r.y - up; if (y > v.y1) return;
    for (let q = Math.floor((a - r.x0) / F.apart) - 1, x; (x = r.x0 + (q + (i % 2) * 0.5) * F.apart + 26 * Math.sin(t * 0.5 + i * 1.7 + q)) < b; q++) if (x > a && x + l.w < b) { g.globalAlpha = was * strong * (0.62 + 0.38 * Math.sin(t * 1.5 + q * 2.1 + i)); g.drawImage(l.c, x, y, l.w, l.h); }
  });
  g.globalAlpha = was;
  for (const x of r.drains ?? []) {
    if (x + 60 < v.x0 || x - 60 > v.x1) continue;
    const y = r.y - F.drain, lip = y + 52, foot = Math.min(r.y + 6, v.y1), run = (t * F.fall) % f.h, m = f.c.height / f.h;
    g.drawImage(d.c, x + d.x, y + d.y, d.w, d.h);
    for (let q = lip - f.h + run; q < foot; q += f.h) { const y0 = Math.max(lip, q), y1 = Math.min(foot, q + f.h); if (y1 > y0) g.drawImage(f.c, 0, (y0 - q) * m, f.c.width, (y1 - y0) * m, x + f.x, y0, f.w, y1 - y0); }
  }
}
/** behind the columns, and on in under both banks' faces (`under` px) */
export function drawChannelBack(g: CanvasRenderingContext2D, r: Row, v: View, t: number, under: number): boolean {
  if (!loadChannel()) return false;
  const L = CHANNEL_LOOK, a = Math.max(v.x0, r.x0 - under), b = Math.min(v.x1, r.x1 + under); if (b <= a) return true;
  farSide(g, r, v, t, a, Math.min(b, r.x1)); waves(g, 'back', a, b, r.y, t, v.y1);
  // (the leaves ride behind the columns too: over the far half of its top)
  const c = cuts.get('leaves')!, h = (L.leaf * c.height) / c.width, run = (t * L.run) % L.leaves;
  for (let k = Math.floor((a - run) / L.leaves) - 1, x; (x = k * L.leaves + run + 90 * (k & 1)) < b; k++) if (x > a - 1 && x + L.leaf < b + 1) g.drawImage(c, x, r.y - h * 0.42 + Math.sin(t * 2.1 + k * 1.9) * 1.6, L.leaf, h);
  const m = carvedPart('foam'); if (m) for (const x of r.drains ?? []) if (x + 70 > v.x0 && x - 70 < v.x1 && r.y - 40 < v.y1) { const s = 1 + 0.05 * Math.sin(t * 9 + x); g.drawImage(m.c, x + m.x * s, r.y + 6 + m.y * s, m.w * s, m.h * s); }
  return true;
}
/** over all that stands in it, from bank to bank: its two ends are the banks' own sides, and those are sharp */
export function drawChannelFront(g: CanvasRenderingContext2D, r: Row, v: View, t: number): boolean {
  if (!loadChannel()) return false;
  waves(g, 'front', Math.max(v.x0, r.x0), Math.min(v.x1, r.x1), r.y, t, v.y1); return true;
}
