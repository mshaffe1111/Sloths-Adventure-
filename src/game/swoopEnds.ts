/**
 * swoopEnds — THE WAY ON TO THE FLIGHT AND OFF IT AGAIN (8-6, ENG-SWIM; the level page, parts 1 and 11), gray. Before it his legs are his own: one great leaf grows at the brink, he takes it by its
 * stalk, and the first step down is over solid ground. After it he lays the leaf over the smallest one, who had none, goes in at the great trunk's foot and comes out at the foot of the wood; in the dark
 * behind him twelve pairs of orange eyes, walking the way he walks (so the monkeys get to 8-9). One picture, no stop.
 */
import { SKETCH } from './swoopArt.ts';
import { footReady, paintFootBack, paintFootTree } from './swoopFoot.ts';
import { drawCanopy } from './swoopRig.ts';
import { paintFresh, sleepersReady } from './swoopSleepers.ts';

export const ENDS = {
  /** he takes the leaf: looks up at it, and the picture opens to the flight's width (s) */
  takes: 0.9,
  /** he takes it as soon as he is under it, this far before the stalk (px), and steps up to that */
  under: 78,
  /** the thumb he ran in with still lies there, though it never stirs: so long after he took the leaf it is a hold (s) */
  means: 1.3,
  /** HE LAYS IT OVER THE SMALLEST ONE, slowly: it opens in his paw, goes over, and from this share on sinks down on it; it settles, and he looks a moment (s) */
  over: 2.4,
  sinks: 0.66,
  settles: 0.3,
  /** and the picture comes in to him in this long (s) */
  near: 1.2,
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
/** A LEAF FOR A BLANKET, up to the chin, on somebody asleep whose feet are at (x, y), and going up and down with him; awake he has thrown it off: it lies at his feet */
export function drawCover(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, awake = false, /** the great leaf's own bright green, or a duller one */ bright = false, /** in paint: the leaf itself (the gray toy: the drawn one) */ size = false): void {
  if (bright && size && sleepersReady()) return paintFresh(ctx, x, y, t);
  const br = awake ? 0 : Math.sin(t * 1.7 + x * 0.05), h = awake ? 9 : 20 * (1 - 0.05 * br), w = awake ? 38 : 31 * (1 + 0.03 * br);
  ctx.save(); ctx.translate(x, y + 6); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // (over the ball of him: high in the middle, the hem in bights on the leaves, the stalk to one side)
  ctx.beginPath(); ctx.moveTo(-w, 0); ctx.bezierCurveTo(-w * 0.96, -h * 0.7, -w * 0.62, -h, -w * 0.42, -h); ctx.quadraticCurveTo(0, -h * 0.8, w * 0.42, -h); ctx.bezierCurveTo(w * 0.62, -h, w * 0.96, -h * 0.7, w * 1.12, -1);
  for (let i = 0; i < 4; i++) { const a = w * (1 - i / 2), b = w * (1 - (i + 1) / 2); ctx.quadraticCurveTo((a + b) / 2, 5, b, 0); }
  ctx.closePath(); ctx.fillStyle = bright ? '#5fae3f' : '#5d7a52'; ctx.fill(); ctx.strokeStyle = bright ? '#1b3a1d' : '#2b3a2c'; ctx.lineWidth = 2.6; ctx.stroke();
  ctx.strokeStyle = bright ? 'rgba(214,240,150,0.85)' : 'rgba(190,210,170,0.55)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(-w * 0.86, -h * 0.28); ctx.quadraticCurveTo(0, -h * 0.62, w * 0.98, -h * 0.16);
  for (const u of [-0.45, 0, 0.45]) { ctx.moveTo(w * u, -h * 0.46); ctx.lineTo(w * (u + 0.2), -h * 0.06); } ctx.stroke();
  ctx.restore();
}
/** THE GIVING: from his paw at (x0, y0) to the small one whose feet are at (x1, y1), `u` 0 to 1. It opens over his head, goes across, hangs a moment over the little one, and comes down on it as slowly as he
 *  did himself; down, it is a blanket like everybody's, only brighter */
export function drawLaidLeaf(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, u: number, t: number, /** how small it is, beside the others */ size = 0.7): void {
  const ease = (a: number, b: number) => { const q = Math.max(0, Math.min(1, (u - a) / (b - a))); return q * q * (3 - 2 * q); };
  const up = ease(0, 0.22), over = ease(0.16, ENDS.sinks), down = ease(ENDS.sinks, 1), lies = Math.max(0, Math.min(1, (u - 0.9) / 0.1));
  if (lies < 1) {
    // (its rim is 70 px over his paw: down on the ball of the little one, not under it)
    const x = x0 + (x1 - x0) * over, y = y0 - 26 * up + (y1 - 52 - (y0 - 26)) * over + 78 * down, k = 0.86 - 0.42 * down;
    ctx.save(); ctx.globalAlpha *= 1 - lies; ctx.beginPath(); ctx.rect(x1 - 400, y1 - 600, 800, 606); ctx.clip();
    ctx.translate(x, y); ctx.rotate(0.12 * (1 - up) + 0.09 * Math.sin(u * 15) * (1 - down) * up); ctx.scale(k, k); drawCanopy(ctx, 0.05 + 0.95 * up, 1.5, 0, 0, 1 - ease(0.13, 0.26)); ctx.restore(); // (its stems go up into it as it leaves his paws: they hung there as a V with nobody at their ends)
  }
  if (lies > 0) { ctx.save(); ctx.globalAlpha *= lies; ctx.translate(x1, y1); ctx.scale(size, size); ctx.translate(-x1, -y1); drawCover(ctx, x1, y1, t, false, true, size > 0.8); ctx.restore(); }
}
/** THE FOOT OF THE WOOD: the great trunk he has come out of, others behind it, and between them in the dark the eyes. `since` s that he is down */
export function drawFoot(ctx: CanvasRenderingContext2D, x: number, y: number, v: { x: number; y: number; w: number; h: number }, since: number, /** the gray toy */ flat = true): void {
  if (x - 900 > v.x + v.w || x + 2200 < v.x) return;
  const top = v.y - 30;
  const paint = !flat && footReady(); if (paint) paintFootBack(ctx, x, y, v);
  if (!paint) for (const [dx, w] of [[-560, 120], [-300, 84], [330, 96], [610, 130], [980, 90]] as const) { ctx.fillStyle = SKETCH.far; ctx.beginPath(); ctx.moveTo(x + dx - w * 0.8, y + 6); ctx.quadraticCurveTo(x + dx - w * 0.5, y - 90, x + dx - w * 0.42, top); ctx.lineTo(x + dx + w * 0.42, top); ctx.quadraticCurveTo(x + dx + w * 0.5, y - 90, x + dx + w * 0.8, y + 6); ctx.fill(); }
  // (they come out from behind the great trunk, one pair behind the other, at their own steps, and go the way he will go; now and then a pair is shut)
  for (let i = 0; i < ENDS.eyes; i++) {
    const at = x + 60 + ENDS.walk * (since - ENDS.from) - i * ENDS.apart, step = at * 0.09 + i * 1.7, h = 34 + ((i * 7) % 5) * 9, ey = y - h - Math.abs(Math.sin(step)) * 5, shut = (since * 0.6 + i * 0.37) % 1.9 < 0.09;
    if (at < x || at < v.x - 20 || at > v.x + v.w + 20) continue;
    ctx.save(); ctx.fillStyle = '#ff9d2e'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(at + s * 7.5, ey, 5, shut ? 0.8 : 5.4, 0, 0, 7); ctx.fill(); }
    if (!shut) { ctx.fillStyle = '#1a1208'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(at + s * 7.5 + 1.6, ey, 2, 0, 7); ctx.fill(); } }
    ctx.restore();
  }
  // the great trunk, and the way out of it
  if (paint) return paintFootTree(ctx, x, y, v);
  ctx.fillStyle = SKETCH.trunk; ctx.beginPath(); ctx.moveTo(x - 250, y + 6); ctx.quadraticCurveTo(x - 160, y - 130, x - 150, y - 460); ctx.lineTo(x - 150, top); ctx.lineTo(x + 110, top); ctx.lineTo(x + 110, y - 460); ctx.quadraticCurveTo(x + 120, y - 130, x + 210, y + 6); ctx.fill();
  ctx.fillStyle = '#1d1d22'; ctx.beginPath(); ctx.moveTo(x - 62, y + 6); ctx.bezierCurveTo(x - 66, y - 120, x - 40, y - 168, x - 10, y - 170); ctx.bezierCurveTo(x + 26, y - 168, x + 50, y - 120, x + 46, y + 6); ctx.fill();
}
