/**
 * crackArt — a cracked tile: its paint is askStone.ts's; code-drawn and gray, the toy's look, only till the picture is in. Told from plain stone by shape: a pale slab with a dark crack right through it,
 * and light showing at both its ends, where a plain floor has none. As it goes the crack opens, it shivers and grit falls from under it.
 */
import { askPuff, askTile } from './askStone.ts';
import { CRACK } from './crackTile.ts';

const INK = '#26262b', EDGE = '#5b5b63', BODY = '#c2b9a4', TOP = '#e4dcc8', PALE = '#fffbe8';
export interface CrackLook { /** 0 whole .. 1 letting go */ going: number; t: number; seed: number; ledge?: 'left' | 'right'; loose: boolean }

/** its top's left at (x, y), `w` wide */
export function drawCrack(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, q: CrackLook) {
  const h = CRACK.h, k = q.going, dx = k ? Math.sin(q.t * 74) * (0.8 + 2.2 * k) : 0, dy = k * 3, l = x + dx + 3, wide = w - 6;
  if (askTile(ctx, x + dx, y + dy, w, k, q.seed, q.ledge, y, q.t, k > 0 ? 6 : 0)) return;
  y += dy;
  // (a ledge's bracket: the wall holds it at one side)
  if (q.ledge) {
    const s = q.ledge === 'left' ? 1 : -1, e = q.ledge === 'left' ? x : x + w;
    ctx.fillStyle = EDGE;
    ctx.beginPath(); ctx.moveTo(e, y - dy + h - 2); ctx.lineTo(e + s * 34, y - dy + h - 2); ctx.lineTo(e, y - dy + h + 30); ctx.fill();
  }
  ctx.fillStyle = INK; ctx.fillRect(l, y, wide, h);
  ctx.fillStyle = BODY; ctx.fillRect(l + 2, y + 2, wide - 4, h - 4);
  ctx.fillStyle = TOP; ctx.fillRect(l + 2, y, wide - 4, 5);
  // (the cracks: one right through by the middle, a short one each side; they open as it goes)
  ctx.strokeStyle = INK;
  ctx.lineJoin = 'round';
  const line = (at: number, lean: number, deep: number, thick: number) => {
    ctx.lineWidth = thick;
    ctx.beginPath();
    ctx.moveTo(l + wide * at, y);
    ctx.lineTo(l + wide * at + 7 * lean, y + h * 0.35 * deep);
    ctx.lineTo(l + wide * at - 4 * lean, y + h * 0.6 * deep);
    ctx.lineTo(l + wide * at + 5 * lean, y + h * deep);
    ctx.stroke();
  };
  line(0.46, 1, 1, 3 + 3 * k);
  line(0.2, -1, 0.75, 2 + 1.5 * k);
  line(0.76, 1, 0.8, 2 + 1.5 * k);
  if (k > 0) {
    ctx.fillStyle = EDGE;
    for (let i = 0; i < 6; i++) {
      const u = (q.t * 1.9 + i * 0.37 + q.seed * 0.13) % 1, s = 3 + (i % 3);
      ctx.fillRect(l + wide * ((i * 0.173 + 0.08) % 1), y + h + u * u * 74, s, s);
    }
  } else if (!q.loose) {
    // (light at its two ends: nothing holds it there)
    ctx.fillStyle = PALE;
    if (q.ledge !== 'left') ctx.fillRect(x, y, 2, h);
    if (q.ledge !== 'right') ctx.fillRect(x + w - 2, y, 2, h);
  }
}
/** the dust it throws up at both ends as it lands */
export function drawCrackDust(ctx: CanvasRenderingContext2D, x: number, foot: number, w: number, u: number) {
  const g = ctx.globalAlpha;
  ctx.globalAlpha = g * 0.7 * (1 - u);
  ctx.fillStyle = '#b4b4bc';
  for (let i = 0; i < 8; i++) {
    const d = i % 2 ? 1 : -1, r = 7 + 8 * u + (i % 3) * 3;
    if (askPuff(ctx, (d > 0 ? x + w : x) + d * u * (18 + i * 7), foot - 5 - u * (6 + (i * 7) % 20), r)) continue;
    ctx.beginPath();
    ctx.arc((d > 0 ? x + w : x) + d * u * (18 + i * 7), foot - 5 - u * (6 + (i * 7) % 20), r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = g;
}
