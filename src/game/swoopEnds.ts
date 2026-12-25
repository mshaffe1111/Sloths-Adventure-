/**
 * swoopEnds — THE WAY ON TO THE FLIGHT AND OFF IT AGAIN (8-6, ENG-SWIM; the level page, parts 1 and 11), gray. Before it his legs are his own: one great leaf grows at the brink, he takes it by its
 * stalk, and the first step down is over solid ground. After it he lays the leaf over the smallest one, who had none, goes in at the great trunk's foot and comes out at the foot of the wood; in the dark
 * behind him twelve pairs of orange eyes, walking the way he walks (so the monkeys get to 8-9). One picture, no stop.
 */
import { SKETCH } from './swoopArt.ts';
import { drawCanopy } from './swoopRig.ts';

export const ENDS = {
  /** he takes the leaf: looks up at it, and the picture opens to the flight's width (s) */
  takes: 0.9,
  /** the thumb he ran in with is waited for this long at most (s) */
  waits: 2.4,
  /** he lays it over the smallest one: it goes over, comes down, and he looks a moment (s) */
  over: 0.9,
  settles: 0.5,
  looks: 0.9,
  /** in at the trunk: dark, through, light again (s) */
  dark: 0.45,
  still: 0.2,
  light: 0.5,
  /** the eyes: how many, how fast they go (px/s), one pair so far behind the other (px), and when the first comes out from behind the great trunk (s) */
  eyes: 12,
  walk: 96,
  apart: 46,
  from: 0.5,
} as const;
/** how dark it is on the way through, `t` s after he has laid the leaf (0 to 1) */
export const darkAt = (t: number): number => { const E = ENDS; return t < E.dark ? t / E.dark : t < E.dark + E.still ? 1 : Math.max(0, 1 - (t - E.dark - E.still) / E.light); };

/** the great leaf at the brink, on its stalk, its foot at (x, y) */
export function drawGrowingLeaf(ctx: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round';
  for (const [w, c] of [[9, '#2c3a1c'], [5, '#7f9c4a']] as const) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(0, 4); ctx.quadraticCurveTo(-6, -50, 2, -92); ctx.stroke(); }
  ctx.translate(2, -58); ctx.rotate(0.05 * Math.sin(t * 1.6)); drawCanopy(ctx, 0.92 + 0.04 * Math.sin(t * 1.3), 1.5); ctx.restore();
}
/** on its way from his hand at (x0, y0) to the small one whose feet are at (x1, y1), `u` 0 to 1, and lying on it up to its chin, breathing with it */
export function drawLaidLeaf(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, u: number, t: number): void {
  const k = u * u * (3 - 2 * u), x = x0 + (x1 - x0) * k, y = y0 + (y1 + 30 - y0) * k - 46 * 4 * k * (1 - k), br = u >= 1 ? 0.02 * Math.sin(t * 1.7) : 0;
  ctx.save(); if (k > 0.5) { ctx.beginPath(); ctx.rect(x1 - 200, y1 - 400, 400, 402); ctx.clip(); }
  ctx.translate(x, y); ctx.rotate(0.12 * (1 - k)); ctx.scale(0.86 - 0.44 * k, 0.86 - (0.26 - br) * k); drawCanopy(ctx, 0.05 + 0.95 * Math.min(1, u * 1.6), 1.5 * (1 - k)); ctx.restore();
}
/** THE FOOT OF THE WOOD: the great trunk he has come out of, others behind it, and between them in the dark the eyes. `since` s that he is down */
export function drawFoot(ctx: CanvasRenderingContext2D, x: number, y: number, v: { x: number; y: number; w: number; h: number }, since: number): void {
  if (x - 900 > v.x + v.w || x + 2200 < v.x) return;
  const top = v.y - 30;
  for (const [dx, w] of [[-560, 120], [-300, 84], [330, 96], [610, 130], [980, 90]] as const) { ctx.fillStyle = SKETCH.far; ctx.beginPath(); ctx.moveTo(x + dx - w * 0.8, y + 6); ctx.quadraticCurveTo(x + dx - w * 0.5, y - 90, x + dx - w * 0.42, top); ctx.lineTo(x + dx + w * 0.42, top); ctx.quadraticCurveTo(x + dx + w * 0.5, y - 90, x + dx + w * 0.8, y + 6); ctx.fill(); }
  // (they come out from behind the great trunk, one pair behind the other, at their own steps, and go the way he will go; now and then a pair is shut)
  for (let i = 0; i < ENDS.eyes; i++) {
    const at = x + 60 + ENDS.walk * (since - ENDS.from) - i * ENDS.apart, step = at * 0.09 + i * 1.7, h = 34 + ((i * 7) % 5) * 9, ey = y - h - Math.abs(Math.sin(step)) * 5, shut = (since * 0.6 + i * 0.37) % 1.9 < 0.09;
    if (at < x || at < v.x - 20 || at > v.x + v.w + 20) continue;
    ctx.save(); ctx.fillStyle = '#ff9d2e'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(at + s * 7.5, ey, 5, shut ? 0.8 : 5.4, 0, 0, 7); ctx.fill(); }
    if (!shut) { ctx.fillStyle = '#1a1208'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(at + s * 7.5 + 1.6, ey, 2, 0, 7); ctx.fill(); } }
    ctx.restore();
  }
  // the great trunk, and the way out of it
  ctx.fillStyle = SKETCH.trunk; ctx.beginPath(); ctx.moveTo(x - 250, y + 6); ctx.quadraticCurveTo(x - 160, y - 130, x - 150, y - 460); ctx.lineTo(x - 150, top); ctx.lineTo(x + 110, top); ctx.lineTo(x + 110, y - 460); ctx.quadraticCurveTo(x + 120, y - 130, x + 210, y + 6); ctx.fill();
  ctx.fillStyle = '#1d1d22'; ctx.beginPath(); ctx.moveTo(x - 62, y + 6); ctx.bezierCurveTo(x - 66, y - 120, x - 40, y - 168, x - 10, y - 170); ctx.bezierCurveTo(x + 26, y - 168, x + 50, y - 120, x + 46, y + 6); ctx.fill();
}
