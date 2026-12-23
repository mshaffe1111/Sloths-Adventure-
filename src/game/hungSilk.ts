/**
 * WHAT HANGS IN WORLD 5 HANGS BY SILK (ENG-W5E's thread, the lead's one rule: nothing hangs on nothing): a thread at each end of a floor, on up out of
 * sight, tied round it. One drawing for 5-4's boughs and 5-3's cookies.
 */
/**
 * WHERE A THREAD ENDS on a stage whose rooms or storeys stand over one another (5-9, 5-7): at the first floor over it, however far; with none, it runs on up out of the
 * picture like any other. (It used to thin out into the air at its own room's top, and the thing hung on nothing: the lead, 12-23.) Each thread asks for
 * itself, so none is drawn through a floor that lies over half of the thing. No rooms: nothing is over it, and it runs on up
 */
let floorOver: ((x: number, y: number) => number) | null = null;
/** `f`: the underside of the first floor over (x, y), -Infinity for none; null on a stage with no rooms */
export const setSilkCeiling = (f: typeof floorOver): void => { floorOver = f; };
export const silkEnd = (x: number, y: number, up: number): number => Math.max(up, floorOver?.(x, y) ?? -Infinity);
/** a thread's two strokes: its shade, and the pale line on it */
const SILK = [['rgba(58, 44, 84, 0.42)', 3.6], ['rgba(250, 246, 255, 0.8)', 1.9]] as const;
/** the threads alone, down to `y` at each x in `xs`, for a thing with its own ties (the butlers' limbs, w5RudeLook.ts) */
export function drawSilkThreads(ctx: CanvasRenderingContext2D, xs: readonly number[], y: number, up: number): void {
  if (!xs.length) return;
  ctx.save();
  ctx.lineCap = 'round';
  for (const [col, lw] of SILK) {
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.beginPath();
    for (const x of xs) { ctx.moveTo(x, silkEnd(x, y, up)); ctx.lineTo(x, y); }
    ctx.stroke();
  }
  ctx.restore();
}
export function drawHungSilk(ctx: CanvasRenderingContext2D, p: { x: number; y: number; width: number; height: number }, up: number) {
  ctx.save();
  ctx.lineCap = 'round';
  for (const [col, lw] of SILK) {
    ctx.strokeStyle = col;
    ctx.lineWidth = lw;
    ctx.beginPath();
    for (const x of [p.x + 13, p.x + p.width - 13]) {
      ctx.moveTo(x, silkEnd(x, p.y, up));
      ctx.lineTo(x, p.y + 2);
      // (three turns round the bark)
      for (const d of [-4, 0, 4]) { ctx.moveTo(x + d - 1, p.y); ctx.lineTo(x + d + 1, p.y + p.height); }
    }
    ctx.stroke();
  }
  ctx.restore();
}
