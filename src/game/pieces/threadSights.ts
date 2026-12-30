/**
 * pieces/threadSights — WHAT THERE IS TO SEE ON THE WAY UP (World 9's 9-8; ENG-W5D; behindHimPiece.ts calls it): a window in the tower's back wall, and through it, far up and small, a corner of the
 * cloth that hangs at the end; and the small light that goes the way round before him, once, when he does not find it. Code-drawn, for the gray toy and till the pictures are in; in the painted level the window is threadPaint.ts's paintWindow.
 */
import { paintWindow, windowCloth } from '../threadPaint.ts';
import { BIRDS, sew } from '../threadPicture.ts';

export const SIGHT = { w: 150, h: 170, sill: 60 } as const;

const PLAIN = sew([]), HERS = PLAIN.map((s, i) => (s.under ? i : -1)).filter((i) => i >= 0)[BIRDS];
/** as much of the picture as is sewn by now (0..1 of the bird; the small one beside her is a secret to the end), in a box */
function stitches(ctx: CanvasRenderingContext2D, box: { x: number; y: number; w: number; h: number }, sewn: number) {
  const n = Math.floor(sewn * HERS); if (n < 2) return;
  ctx.lineCap = ctx.lineJoin = 'round'; ctx.beginPath(); for (let i = 0; i < n; i++) { const x = box.x + (PLAIN[i].x / 100) * box.w, y = box.y + (PLAIN[i].y / 100) * box.h; if (PLAIN[i].under) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
  ctx.strokeStyle = '#17573f'; ctx.lineWidth = 2.6; ctx.stroke(); ctx.strokeStyle = '#36a57a'; ctx.lineWidth = 1.5; ctx.stroke();
}
/** a window and what is seen through it, with so much of the picture sewn (0..1); in the tower's paint, or gray */
export function drawSight(ctx: CanvasRenderingContext2D, w: { x: number; floor: number; near?: number }, t: number, sewn: number, painted: boolean) {
  if (!painted || !paintWindow(ctx, w.x, w.floor - SIGHT.sill, t, (g, box) => stitches(g, box, sewn), w.near)) drawWindow(ctx, w.x, w.floor, t, sewn, w.near ?? 1);
}
/** the window, its middle at x on this floor; `t`: the game's time */
function drawWindow(ctx: CanvasRenderingContext2D, x: number, floor: number, t: number, sewn: number, near: number) {
  const { w, h } = SIGHT, y1 = floor - SIGHT.sill, y0 = y1 - h, arch = () => { ctx.beginPath(); ctx.moveTo(x - w / 2, y1); ctx.lineTo(x - w / 2, y0 + w / 2); ctx.arc(x, y0 + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w / 2, y1); ctx.closePath(); };
  ctx.save();
  arch(); ctx.save(); ctx.clip();
  const sky = ctx.createLinearGradient(0, y0, 0, y1); sky.addColorStop(0, '#1b2036'); sky.addColorStop(1, '#46405a'); ctx.fillStyle = sky; ctx.fillRect(x - w / 2, y0, w, h);
  ctx.fillStyle = '#d9dcf0'; for (const [a, b, r] of [[-48, 40, 1.4], [-20, 22, 1], [-58, 84, 1], [8, 66, 1.2], [-34, 112, 0.9]] as const) { ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 1.7 + a); ctx.beginPath(); ctx.arc(x + a, y0 + b, r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
  // (the rock the tower leans on, and on top of it the cloth on its two poles)
  const { X, Y, W, h: H } = windowCloth(x, y1, near);
  ctx.fillStyle = '#23222c'; ctx.beginPath(); ctx.moveTo(X - 26, y1); ctx.lineTo(X - 12, Y + 3); ctx.lineTo(x + w / 2, Y); ctx.lineTo(x + w / 2, y1); ctx.fill();
  ctx.strokeStyle = '#0f0f14'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X - 3, Y); ctx.lineTo(X - 3, Y - H - 7); ctx.moveTo(X + W + 3, Y); ctx.lineTo(X + W + 3, Y - H - 7); ctx.moveTo(X - 6, Y - H - 5); ctx.lineTo(X + W + 6, Y - H - 5); ctx.stroke();
  ctx.fillStyle = '#d8d0bd'; ctx.fillRect(X, Y - H - 4, W, H); ctx.strokeStyle = '#a99f88'; ctx.lineWidth = 1; ctx.strokeRect(X, Y - H - 4, W, H);
  stitches(ctx, { x: X + 4, y: Y - H, w: W - 8, h: H - 8 }, sewn);
  ctx.restore();
  arch(); ctx.strokeStyle = '#17171c'; ctx.lineWidth = 12; ctx.stroke(); ctx.strokeStyle = '#8b8b98'; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = '#17171c'; ctx.fillRect(x - w / 2 - 12, y1 - 3, w + 24, 12); ctx.fillStyle = '#c3c3cf'; ctx.fillRect(x - w / 2 - 9, y1 - 1, w + 18, 6);
  ctx.restore();
}
