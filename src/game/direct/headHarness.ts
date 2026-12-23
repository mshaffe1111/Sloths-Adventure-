/**
 * THE HEAD, 7-4's heart as a gray toy (ENG-W7HEAD; headRoll.ts, pieces/headPiece.ts, direct/lay.ts Beat.heads): `window.__play('7-89')` or `?fixture=head`, DEV only; in no
 * world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. One shaft, 620 px across, whole on an upright phone; nine floors down.
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { HEAD, type HeadRow } from '../headRoll.ts';

export const HEAD_TOY = '7-89';
const X0 = 300, X1 = 920, GAP = 200, L = X0 + GAP, R = X1 - GAP, Y0 = 620;
/** the floors' tops, top to bottom, and where each one is open. THE FORK is under the fourth: at full tilt he falls along the left wall to the
 *  low road; who has leaned back right in time, and comes to the edge slower, comes down on the high one, `high`, 280 px down, and goes off its end into the gong. Both go on through the same hole */
export const DOWN = (() => {
  const y = [Y0]; for (const d of [390, 390, 390, 600, 390, 390, 390, 400]) y.push(y[y.length - 1] + d);
  return { x0: X0, x1: X1, y, open: ['right', 'left', 'right', 'left', 'right', 'left', 'right', 'left', 'none'] as const, high: { x0: X0 + 136, x1: R, y: y[3] + 280 }, edge: L + 50 };
})();
const low = (f: number) => ({ y0: f - 2 * HEAD.r - 66, y1: f - 2 * HEAD.r - 12 }), high = (f: number) => ({ y0: f - 2 * HEAD.r - 120, y1: f - 2 * HEAD.r - 60 });
export function headToyLayout(_s: Setting): DirectLayout {
  const { y, open, high: road } = DOWN, last = y.length - 1, style = 'moss_stone' as const, H = y[last] + 420, thin = 60;
  const floor = (n: number): Floor[] => { const one = (x0: number, x1: number): Floor => ({ x0, x1, y: y[n], thin: n === last ? 400 : thin, style }), o = open[n]; return o === 'right' ? [one(X0, R)] : o === 'left' ? [one(n === 3 ? DOWN.edge : L, X1)] : [one(X0, X1)]; };
  const pot = (x: number, n: number) => ({ x, floor: y[n], kind: 'pot' as const }), wall = (x: number, n: number) => ({ x, floor: y[n], kind: 'wall' as const }), up = (x: number) => ({ x, floor: road.y, kind: 'pot' as const });
  const head: HeadRow = {
    x: 500, floor: y[0], x0: X0, x1: X1,
    beams: [{ x: 610, ...low(y[2]) }, { x: 700, ...high(y[3]) }, { x: 700, ...low(y[7]) }],
    crumbs: [pot(610, 0), pot(650, 0), wall(690, 1), pot(560, 2), up(590), up(630), up(670), wall(560, 4), pot(760, 5), pot(720, 5), wall(520, 6), pot(500, last), pot(540, last), pot(580, last)],
    gongs: [{ x: X1 - 26, y: road.y + 70 }],
  };
  return {
    width: X1 + 300, height: H, spawn: { x: 345, floor: y[0] - 190 }, exit: { x: X1 - 34, floor: y[last] }, gray: true,
    beats: [{
      name: 'the way down', x0: 0, x1: X1 + 300, floors: [{ x0: 0, x1: X0, y: 40, thin: H - 40, style }, { x0: X1, x1: X1 + 300, y: 40, thin: H - 40, style }, { x0: X0, x1: X0 + 100, y: y[0] - 190, thin: 40, style }, ...y.flatMap((_, n) => floor(n)), { x0: road.x0, x1: road.x1, y: road.y, thin, style }],
      flags: [], heads: [head],
    }],
  };
}
