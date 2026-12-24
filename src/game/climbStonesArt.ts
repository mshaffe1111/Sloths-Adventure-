/**
 * climbStonesArt — the stones that climb with him, as the engine has them now (climbStones.ts, ENG-W6LEAF), given to ART-W6's drawing of them (stoneFacesArt.ts): the round one, the
 * square one, the sleepy one, and the cross one that stays home, each with its own shape, and a hole of that shape where it comes out next.
 */
import { STONE, nextShown, wallBreath, outNow, stoneFace, type Stone, type StoneRun } from './climbStones.ts';
import { at, bake } from './greatStoneBirdArt.ts';
import { loadStonePaint } from './stonePaint.ts';
import { drawClimbStone, drawStonePlace, warmStoneFaces } from './stoneFacesArt.ts';

type G = CanvasRenderingContext2D;
/** its look: by its place in the row; the one that stays home is the cross one wherever it stands in it */
export const markOf = (l: Pick<Stone, 'home'>, i: number): number => (l.home ? 3 : i % 3);
/** a huff out of its cheek */
const puff = () => bake('stoneHuff', -16, -12, 32, 24, (g) => { g.fillStyle = '#e4e6da'; g.strokeStyle = 'rgba(23, 25, 26, 0.7)'; g.lineWidth = 2; g.beginPath(); g.arc(-8, 2, 5, 0, 7); g.arc(0, -2, 7, 0, 7); g.arc(8, 2, 4.5, 0, 7); g.stroke(); g.fill(); });
export const askStones = loadStonePaint;
export function warmStones(): void { warmStoneFaces(); puff(); }

/** a row's stone of another width: the drawing is 84 wide */
const wide = (ctx: G, l: Stone, x: number, draw: () => void) => { const k = (l.w ?? STONE.w) / STONE.w; if (k === 1) { draw(); return; } ctx.save(); ctx.translate(x, 0); ctx.scale(k, 1); ctx.translate(-x, 0); draw(); ctx.restore(); };
/** the eyes in the wall, where stone `i` comes out next */
export function drawNextEyes(ctx: G, l: Stone, r: StoneRun, i: number, him: { x: number; y: number }): void {
  const p = nextShown(l, r);
  if (!p) return;
  const look = stoneFace(l, r), B = wallBreath(r);
  wide(ctx, l, p.x, () => drawStonePlace(ctx, markOf(l, i), p.x, p.y, { open: look.open, yawn: look.yawn, start: look.start, near: B.near, chest: B.chest }, him));
}
/** the ledge as it is now: out of the wall behind him it grows toward us, and back into it it shrinks */
export function drawStone(ctx: G, l: Stone, r: StoneRun, i: number, him: { x: number; y: number }): void {
  askStones();
  const k = outNow(r), p = l.places[r.at], look = stoneFace(l, r);
  if (k <= 0.02) return;
  wide(ctx, l, p.x, () => drawClimbStone(ctx, markOf(l, i), p.x, p.y, { out: k, open: look.open, shiver: look.shiver, yawn: look.yawn, t: r.t + r.stir, ...(l.sly && r.mood !== 'cross' ? { sly: r.mood ?? 'asleep' } : {}) }, him));
  // (the cross one huffs out of both cheeks as he lands)
  const u = l.home && r.phase === 'breath' ? r.t / 0.7 : 1;
  if (u < 1) { const a = ctx.globalAlpha; ctx.globalAlpha = a * (1 - u) * 0.95; for (const d of [-1, 1]) at(ctx, puff(), p.x + d * ((l.w ?? STONE.w) / 2 + 4 + 24 * Math.sqrt(u)), p.y + 22 - 8 * u, 0, d * (0.5 + 0.6 * u), 0.5 + 0.6 * u); ctx.globalAlpha = a; }
}
