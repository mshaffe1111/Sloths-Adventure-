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
/** a thread's colour (`rgb`, at `a`), thinning out over its last 110 px where nothing holds it */
export function silkInk(ctx: CanvasRenderingContext2D, rgb: string, a: number, end: { top: number; loose: boolean }): string | CanvasGradient {
  if (!end.loose) return `rgba(${rgb}, ${a})`;
  const g = ctx.createLinearGradient(0, end.top, 0, end.top + 110);
  g.addColorStop(0, `rgba(${rgb}, 0)`);
  g.addColorStop(1, `rgba(${rgb}, ${a})`);
  return g;
}
export function drawHungSilk(ctx: CanvasRenderingContext2D, p: { x: number; y: number; width: number; height: number }, up: number) {
  const end = silkEnd(p.x + p.width / 2, p.y, up);
  ctx.save();
  ctx.lineCap = 'round';
  for (const [col, lw] of [[silkInk(ctx, '58, 44, 84', 0.42, end), 3.6], [silkInk(ctx, '250, 246, 255', 0.8, end), 1.9]] as const) {
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.beginPath();
    for (const x of [p.x + 13, p.x + p.width - 13]) {
      ctx.moveTo(x, end.top);
      ctx.lineTo(x, p.y + 2);
      // (three turns round the bark)
      for (const d of [-4, 0, 4]) { ctx.moveTo(x + d - 1, p.y); ctx.lineTo(x + d + 1, p.y + p.height); }
    }
    ctx.stroke();
  }
  ctx.restore();
}
