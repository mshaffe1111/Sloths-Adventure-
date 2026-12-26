/**
 * THE DRY BOUGH: a bough that will break, told by its shape before he stands on it (the lead, 12-22: World 5's crumbling boughs were the
 * same painted log as its solid ones). Pale dry wood, no moss, two clear cracks, one splintered end, and its two broken halves: one small
 * sheet made by tools/art/w5/dry_bough.py from World 1's painted log, for a world that borrows that log (protoArt.ts drawBranchArt). A
 * world in SHOWS_BREAK whose own kit has a painted creaking piece shows that one from the start instead. Loaded with a stage that lays one
 * (stageManifest.ts 'dry-bough').
 */
import { trackAtlas } from './atlasLoader.ts';
import type { Platform } from './types.ts';

export const DRY_BOUGH_URL = new URL('../assets/w5/dry-bough.webp', import.meta.url).href;
/** where each picture sits in the sheet (printed by tools/art/w5/dry_bough.py) */
export const DRY_FRAMES = {
  bough: { x: 4, y: 4, w: 625, h: 178 },
  snapL: { x: 4, y: 186, w: 285, h: 209 },
  snapR: { x: 293, y: 186, w: 297, h: 204 },
} as const;
export type DryFrame = keyof typeof DRY_FRAMES;

/** the worlds whose breaking pieces show it from the start. World 5 alone for now: Worlds 6 to 10 have their own painted cracked piece and
 *  each joins this set when it is rebuilt (the lead, 12-22: no live stage changes its look in a World 5 release) */
export const SHOWS_BREAK: ReadonlySet<number> = new Set([5]);
/** a thin piece that breaks under him and is drawn as a bough (not a World 7 tile, and not a cookie or a doily, which draw themselves) */
export const breaks = (p: { type?: string; crumbleAfter?: number; art?: unknown; height?: number }): boolean => p.type === 'fragile' && p.crumbleAfter === undefined && !p.art && (p.height ?? 0) < 50;

let img: HTMLImageElement | null = null;
let ready = false;
/** whether the sheet has loaded (starts the load) */
export function dryBoughReady(): boolean {
  if (!img && typeof Image !== 'undefined') {
    const im = new Image();
    img = im;
    trackAtlas(im, DRY_BOUGH_URL, () => { ready = true; }, () => { img = null; }, () => { img = null; ready = false; });
  }
  return ready && !!img;
}
export const dryBough = (n: DryFrame): { img: HTMLImageElement; f: { x: number; y: number; w: number; h: number } } | null => (dryBoughReady() ? { img: img!, f: DRY_FRAMES[n] } : null);

/** how long the crumbs of a landing fall (s), how many, and where along the bough they come off (its cracks and its splintered end) */
export const CRUMBS = { s: 0.75, n: 7, from: [0.34, 0.5, 0.55, 0.73, 0.76, 0.93, 0.44] } as const;
/** the crumbs that drop off the bough's underside from the moment he lands on it (`since` seconds ago): small chips of its own wood */
export function drawCrumbs(ctx: CanvasRenderingContext2D, p: Platform, since: number, under: number) {
  if (since < 0 || since > CRUMBS.s) return;
  ctx.save();
  for (let i = 0; i < CRUMBS.n; i++) {
    const s = since - i * 0.03;
    if (s <= 0) continue;
    const h = Math.abs(Math.sin(p.id * 12.9 + i * 78.2)), r = 2 + 2.4 * h;
    const x = p.x + p.width * CRUMBS.from[i] + (h - 0.5) * 34 * s, y = p.y + under + 60 * h * s + 420 * s * s;
    ctx.globalAlpha = Math.max(0, Math.min(1, (CRUMBS.s - since) / 0.25));
    ctx.fillStyle = '#3a2a24';
    ctx.fillRect(x - r - 1, y - r * 0.7 - 1, 2 * r + 2, 1.4 * r + 2);
    ctx.fillStyle = i % 2 ? '#d9c39c' : '#b99a74';
    ctx.fillRect(x - r, y - r * 0.7, 2 * r, 1.4 * r);
  }
  ctx.restore();
}
