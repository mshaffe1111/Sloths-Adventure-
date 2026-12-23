/**
 * THE FERN BRIDGE ROUND A SPIRE (ENG-SPIREFOOT 2, job 2): 4-3's painting is one short arch, stretched to its gap; over 4-9's 480 to 700 px it
 * stood twice his height, blurred, fringed red and cut off square at both ends (Matt on the live 4-9, 12-22: the bridges "not drawn right").
 * Here the same painting is a deck of any length at its own size (tools/art/spire/fern-deck.py: w4-49/fern-deck.webp): its root, as many
 * lengths of leaf as fit, its tip; its bark lies on the floor line he walks and both ends rest on the stone. It unrolls from its root.
 * Drawn in flat world px through the projecting context (spireCtx.ts lays it round); one picture a length, baked once.
 */
import { canvas, drop, pic, type Pic } from './bake.ts';

/** the painting's parts (its own px): the root, the length that repeats (its first `over` px lie over the part before it), the tip; the row
 *  he walks on; how many of its px a world px is; and how far each end reaches past the bridge onto the stone (world px) */
export const FERN = { root: 178, tile: [182, 160], over: 40, tip: [346, 110], deck: 94, h: 116, px: 1.7, rest: 26, unroll: 0.35 } as const;

let im: HTMLImageElement | null = null, started = false;
export function warmSpireFern(): void {
  if (started || typeof Image === 'undefined') return;
  started = true;
  const i = new Image();
  i.onload = () => { im = i; };
  i.src = new URL('../../assets/w4-49/fern-deck.webp', import.meta.url).href;
}
const bakes = new Map<number, Pic>();
export function spireFernRelease(): void {
  for (const p of bakes.values()) drop(p);
  bakes.clear();
}

/** where the parts of a deck `len` px long (the painting's px) lie: the lengths of leaf between root and tip, a little closer or wider so a
 *  whole number fits */
export function fernParts(len: number): { n: number; step: number } {
  const mid = len - FERN.root - FERN.tip[1], n = Math.max(0, Math.round(mid / (FERN.tile[1] - FERN.over)));
  return { n, step: n ? mid / n : 0 };
}
function deck(w: number): Pic | null {
  const had = bakes.get(w);
  if (had || !im) return had ?? null;
  const F = FERN, len = Math.round(w * F.px), cv = canvas(len, F.h), g = cv.getContext('2d')!, { n, step } = fernParts(len), k = n ? step / (F.tile[1] - F.over) : 1;
  g.imageSmoothingQuality = 'high';
  g.drawImage(im, 0, 0, F.root, F.h, 0, 0, F.root, F.h);
  for (let i = 0; i < n; i++) g.drawImage(im, F.tile[0], 0, F.tile[1], F.h, F.root + i * step - F.over * k, 0, F.tile[1] * k + 0.5, F.h);
  g.drawImage(im, F.tip[0], 0, F.tip[1], F.h, len - F.tip[1], 0, F.tip[1], F.h);
  const p = pic(cv);
  bakes.set(w, p);
  return p;
}

/** the bridge over (x, w) at floor y, unrolling the way `d` it grows, `since` s after it was filled; false until the painting is in */
export function drawSpireFern(ctx: CanvasRenderingContext2D, x: number, w: number, y: number, d: number, since: number): boolean {
  warmSpireFern();
  const F = FERN, all = w + 2 * F.rest, p = deck(all);
  if (!p) return false;
  const u = Math.min(1, Math.max(0.12, since / F.unroll)), show = all * u, top = y - F.deck / F.px, h = F.h / F.px;
  ctx.save();
  ctx.imageSmoothingQuality = 'low'; // (at near its own size: PERFORMANCE-RULES §2.8)
  if (d < 0) { ctx.translate(2 * x + w, 0); ctx.scale(-1, 1); }
  ctx.drawImage(p, 0, 0, p.width * u, p.height, x - F.rest, top, show, h);
  ctx.restore();
  return true;
}
