/**
 * WHAT HANGS IN WORLD 5 HANGS BY SILK (ENG-W5E's thread, the lead's one rule: nothing hangs on nothing): a thread at each end of a floor, on up out of
 * sight, tied round it. One drawing for 5-4's boughs and 5-3's cookies.
 */
/**
 * WHERE A THREAD ENDS on a stage whose rooms stand over one another (5-9): at the floor over it, or, with none in its own room, it thins out into the air at the
 * room's top. It went on 900 to 1,400 px up, as under an open sky, and ruled white lines through every room above. No rooms: as it was
 */
let ceiling: ((x: number, y: number) => { top: number; loose: boolean }) | null = null;
export const setSilkCeiling = (f: typeof ceiling): void => { ceiling = f; };
export const silkEnd = (x: number, y: number, up: number): { top: number; loose: boolean } => {
  const c = ceiling?.(x, y);
  return c && c.top > up ? c : { top: up, loose: false };
};
/** where a thread is still whole: a loose one thins out over the last of it (silkTips) */
const TIP = 28, TIPS = [0.62, 0.36, 0.16] as const;
export const silkWhole = (end: { top: number; loose: boolean }): number => (end.loose ? end.top + TIP * TIPS.length : end.top);
/** a loose thread's end, thinning out in three short strokes in the colour and width the thread was just drawn in (no gradient: none is made in a frame) */
export function silkTips(ctx: CanvasRenderingContext2D, xs: readonly number[], end: { top: number; loose: boolean }): void {
  if (!end.loose) return;
  const was = ctx.globalAlpha;
  TIPS.forEach((a, k) => {
    const y = silkWhole(end) - k * TIP;
    ctx.globalAlpha = was * a;
    ctx.beginPath();
    for (const x of xs) { ctx.moveTo(x, y); ctx.lineTo(x, y - TIP); }
    ctx.stroke();
  });
  ctx.globalAlpha = was;
}
/** a thread's two strokes: its shade, and the pale line on it */
const SILK = [['rgba(58, 44, 84, 0.42)', 3.6], ['rgba(250, 246, 255, 0.8)', 1.9]] as const;
/** the threads alone, down to `y` at each x in `xs`, for a thing with its own ties (the butlers' limbs, w5RudeLook.ts); `mid`: that thing's middle */
export function drawSilkThreads(ctx: CanvasRenderingContext2D, xs: readonly number[], y: number, up: number, mid: number): void {
  if (!xs.length) return;
  const end = silkEnd(mid, y, up);
  ctx.save();
  ctx.lineCap = 'round';
  for (const [col, lw] of SILK) {
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.beginPath();
    for (const x of xs) { ctx.moveTo(x, silkWhole(end)); ctx.lineTo(x, y); }
    ctx.stroke();
    silkTips(ctx, xs, end);
  }
  ctx.restore();
}
export function drawHungSilk(ctx: CanvasRenderingContext2D, p: { x: number; y: number; width: number; height: number }, up: number) {
  const end = silkEnd(p.x + p.width / 2, p.y, up);
  ctx.save();
  ctx.lineCap = 'round';
  for (const [col, lw] of SILK) {
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.beginPath();
    for (const x of [p.x + 13, p.x + p.width - 13]) {
      ctx.moveTo(x, silkWhole(end));
      ctx.lineTo(x, p.y + 2);
      // (three turns round the bark)
      for (const d of [-4, 0, 4]) { ctx.moveTo(x + d - 1, p.y); ctx.lineTo(x + d + 1, p.y + p.height); }
    }
    ctx.stroke();
    silkTips(ctx, [p.x + 13, p.x + p.width - 13], end);
  }
  ctx.restore();
}
