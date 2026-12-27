/**
 * sentryHall — THE GALLERY of the stone sentries (sentryMan.ts), only to be seen: low arches in the back wall over a hole they go round, in which they trot along under him while he
 * leaps. Its paint is hallStone.ts's; gray and code-drawn only till the picture is in. Nothing here is a floor or a wall, and nothing asks a rule of it: when they come out of the wall is sentryMan's, as ever.
 */
import { drawLineBack, SHAFT, type LineBack } from './courtWall.ts';
import { hallNiche, hallNicheLit, loadHall } from './hallStone.ts';
import { drawSentryMan } from './sentryArt.ts';
import type { Man, SentryWay } from './sentryMan.ts';
import type { Platform } from './types.ts';

type G = CanvasRenderingContext2D;
export const GALLERY = {
  /** an arch is so high over their floor, its sill so high, and at the most so wide; so much wall at its either side (px) */
  high: 94, sill: 8, wide: 124, wall: 11,
  /** the hole begins this far in from a doorway's middle (px); a gap under so much has none */
  in: 48, least: 60,
  /** its lamp is lit while one of them is this near its middle (px), and goes out over so much more */
  lit: 78, dims: 70,
} as const;
export interface Arch { x: number; w: number; floor: number }
/** the arches of a way: between the pillars that stand in its hole */
export function archesOf(w: SentryWay, solids: readonly Platform[]): Arch[] {
  const x0 = w.x0 + GALLERY.in, x1 = w.x1 - GALLERY.in, out: Arch[] = [];
  const pillars = solids.filter((p) => p.type !== 'moving' && p.type !== 'drift' && p.x < x1 && p.x + p.width > x0 && p.y < w.floor - GALLERY.sill - 2 && p.y + p.height > w.floor - GALLERY.high).map((p) => [p.x, p.x + p.width]).sort((a, b) => a[0] - b[0]);
  let at = x0; for (const [a, b] of [...pillars, [x1, x1]]) {
    if (a - at >= GALLERY.least) { const n = Math.max(1, Math.round((a - at) / 160)), each = (a - at) / n; for (let i = 0; i < n; i++) out.push({ x: at + each * (i + 0.5), w: Math.min(GALLERY.wide, each - 2 * GALLERY.wall), floor: w.floor }); }
    at = Math.max(at, b);
  }
  return out;
}
/** one arch's outline, `grow` px round it */
function arch(g: G, a: Arch, grow: number) {
  const w = a.w / 2 + grow, y = a.floor - GALLERY.sill + grow, top = a.floor - GALLERY.high - grow, r = Math.min(w, 34);
  g.moveTo(a.x - w, y); g.lineTo(a.x - w, top + r); g.quadraticCurveTo(a.x - w, top, a.x - w + r, top); g.lineTo(a.x + w - r, top); g.quadraticCurveTo(a.x + w, top, a.x + w, top + r); g.lineTo(a.x + w, y); g.closePath();
}
/** how bright an arch is, by whoever is near it (0..1) */
export const litBy = (a: Arch, men: readonly number[]): number => men.reduce((m, x) => Math.max(m, Math.min(1, Math.max(0, 1 - (Math.abs(x - a.x) - GALLERY.lit) / GALLERY.dims))), 0);

/** THE WALL IT RUNS IN, behind everything: the last of the hall's back wall, stones gone from its top, in the noon's own haze: nothing to stand on (courtWall.ts LineBack). (With a foot at the floor's height it lay over a hole like a bridge, 12-24) */
const WALL = { over: 132, under: 150, past: 74, air: 'rgba(196, 180, 136, 0.5)' } as const;
export const galleryWall = (w: SentryWay): LineBack => ({ x: w.x0 - WALL.past, y: w.floor - WALL.over, w: w.x1 - w.x0 + 2 * WALL.past, h: WALL.over + WALL.under, seed: Math.round(w.x0), air: WALL.air, worn: 0.07, gone: true, dark: WALL.over - 26 });
/** the same old wall round a window over the floor at `floor`, its middle at x: it hangs in no air */
export const windowWall = (x: number, floor: number): LineBack => ({ x: x - 176, y: floor - 306, w: 352, h: 316, seed: Math.round(x), air: WALL.air, worn: 0.1, gone: true });
/** ... and under it the hole he may fall into is dark all the way down. Both behind the ground and every post that stands in it */
export function drawGalleryWall(g: G, w: SentryWay, back: LineBack, foot: number): void {
  if (!drawLineBack(g, back)) return; const y = w.floor + WALL.under - 1; if (foot > y) { g.fillStyle = SHAFT; g.fillRect(back.x, y, back.w, foot - y); }
}

/** the gallery, and whoever is in the wall there; `men`: those inside this way */
export function drawGallery(g: G, arches: readonly Arch[], men: readonly Man[], t: number, from: number, to: number): void {
  const seen = arches.filter((a) => a.x + a.w > from && a.x - a.w < to); if (!seen.length) return;
  const at = men.map((m) => m.way?.at ?? m.x);
  if (loadHall()) for (const a of seen) { hallNiche(g, a.x, a.floor, a.w); const k = litBy(a, at); if (k > 0.02) hallNicheLit(g, a.x, a.floor, a.w, k); }
  else {
  g.fillStyle = '#26262b'; g.beginPath(); for (const a of seen) arch(g, a, 7); g.fill();
  g.fillStyle = '#8f8f98'; g.beginPath(); for (const a of seen) arch(g, a, 4.5); g.fill();
  g.fillStyle = '#34343b'; g.beginPath(); for (const a of seen) arch(g, a, 0); g.fill();
  for (const a of seen) { const k = litBy(a, at); if (k > 0.02) { g.globalAlpha = k; g.fillStyle = '#e8cf8c'; g.beginPath(); arch(g, a, 0); g.fill(); g.globalAlpha = 1; } }
  }
  const here = men.filter((_, i) => seen.some((a) => Math.abs(at[i] - a.x) < a.w / 2 + 40)); if (!here.length) return;
  g.save(); g.beginPath(); for (const a of seen) arch(g, a, 0); g.clip();
  for (const m of here) drawSentryMan(g, { ...m, phase: 'awake', x: m.way!.at ?? m.x, face: m.way!.face ?? m.way!.dir, goes: !!m.way!.trots, dust: 0, gift: null, moss: 0, eyes: 1 }, t);
  g.restore();
}
