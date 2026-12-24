/**
 * WHAT HANGS IN WORLD 5 HANGS BY SILK (ENG-W5E's thread, the lead's one rule: nothing hangs on nothing): a thread at each end of a floor, on up out of
 * sight, tied round it. One drawing for 5-4's boughs and 5-3's cookies.
 */
export function drawHungSilk(ctx: CanvasRenderingContext2D, p: { x: number; y: number; width: number; height: number }, up: number) {
  ctx.save();
  ctx.lineCap = 'round';
  for (const [col, lw] of [['rgba(58, 44, 84, 0.42)', 3.6], ['rgba(250, 246, 255, 0.8)', 1.9]] as const) {
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.beginPath();
    for (const x of [p.x + 13, p.x + p.width - 13]) {
      ctx.moveTo(x, up);
      ctx.lineTo(x, p.y + 2);
      // (three turns round the bark)
      for (const d of [-4, 0, 4]) { ctx.moveTo(x + d - 1, p.y); ctx.lineTo(x + d + 1, p.y + p.height); }
    }
    ctx.stroke();
  }
  ctx.restore();
}
