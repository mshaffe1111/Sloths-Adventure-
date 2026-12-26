/**
 * pieces/threadSights — WHAT THERE IS TO SEE ON THE WAY UP (World 9's 9-8; ENG-W5D; behindHimPiece.ts calls it): a window in the tower's back wall, and through it, far up and small, a corner of the
 * cloth that hangs at the end; and the small light that goes the way round before him, once, when he does not find it. Code-drawn, for the gray toy and till the pictures are in; in the painted level the window is threadPaint.ts's paintWindow.
 */
export const SIGHT = { w: 150, h: 170, sill: 60 } as const;

/** the window, its middle at x on this floor; `t`: the game's time */
export function drawWindow(ctx: CanvasRenderingContext2D, x: number, floor: number, t: number) {
  const { w, h } = SIGHT, y1 = floor - SIGHT.sill, y0 = y1 - h, arch = () => { ctx.beginPath(); ctx.moveTo(x - w / 2, y1); ctx.lineTo(x - w / 2, y0 + w / 2); ctx.arc(x, y0 + w / 2, w / 2, Math.PI, 0); ctx.lineTo(x + w / 2, y1); ctx.closePath(); };
  ctx.save();
  arch(); ctx.save(); ctx.clip();
  const sky = ctx.createLinearGradient(0, y0, 0, y1); sky.addColorStop(0, '#1b2036'); sky.addColorStop(1, '#46405a'); ctx.fillStyle = sky; ctx.fillRect(x - w / 2, y0, w, h);
  ctx.fillStyle = '#d9dcf0'; for (const [a, b, r] of [[-48, 40, 1.4], [-20, 22, 1], [-58, 84, 1], [8, 66, 1.2], [-34, 112, 0.9]] as const) { ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 1.7 + a); ctx.beginPath(); ctx.arc(x + a, y0 + b, r, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
  // (the rock the tower leans on, and on top of it the cloth on its pole)
  ctx.fillStyle = '#23222c'; ctx.beginPath(); ctx.moveTo(x + 4, y1); ctx.lineTo(x + 14, y0 + 78); ctx.lineTo(x + w / 2, y0 + 70); ctx.lineTo(x + w / 2, y1); ctx.fill();
  const px = x + 26, py = y0 + 74, wave = Math.sin(t * 1.6) * 2.2;
  ctx.strokeStyle = '#0f0f14'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px, py - 42); ctx.moveTo(px - 5, py - 39); ctx.lineTo(x + w / 2, py - 39); ctx.stroke();
  ctx.fillStyle = '#d8d0bd'; ctx.beginPath(); ctx.moveTo(px + 3, py - 38); ctx.lineTo(x + w / 2 + 4, py - 38); ctx.lineTo(x + w / 2 + 4, py - 4); ctx.quadraticCurveTo(px + 24 + wave, py + 1, px + 4 + wave, py - 5); ctx.quadraticCurveTo(px + 1 + wave, py - 20, px + 3, py - 38); ctx.fill();
  ctx.strokeStyle = '#a99f88'; ctx.lineWidth = 1; ctx.stroke();
  ctx.restore();
  arch(); ctx.strokeStyle = '#17171c'; ctx.lineWidth = 12; ctx.stroke(); ctx.strokeStyle = '#8b8b98'; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = '#17171c'; ctx.fillRect(x - w / 2 - 12, y1 - 3, w + 24, 12); ctx.fillStyle = '#c3c3cf'; ctx.fillRect(x - w / 2 - 9, y1 - 1, w + 18, 6);
  ctx.restore();
}
