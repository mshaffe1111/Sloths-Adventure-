/**
 * THE COURT'S WALL, THREE CLIMBS on one toy row (ENG-W6MUD; courtWall.ts, pieces/courtPiece.ts, direct/lay.ts Beat.courts): `window.__play('7-85')` or
 * `?fixture=court`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. Gray, on World 7's config.
 *
 *   1 'they stay'           the court. The first crossing hangs at his height beside the wall; he fills five chairs, steps out, one breath, and they slide out
 *                           in his order, up to the terrace 360 over the court. The court's floor is under him
 *   2 'each goes'           the same five, his same order, over a channel: a breath after he treads on one it goes. A drop there puts him
 *                         back on the ledge he left, no heart
 *   3 'the next but one'    ten: his order twice (the second carving's when there is one), a sill between, only the first two out, and every chair calls the next but one
 *
 * With `lists` the carving is left out and the wall is told that order as he comes near: the tests', the bots' and the stills'
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import type { Square } from '../pictures/picture.ts';
import type { CourtWay } from '../courtWall.ts';

export const COURT_TOY = '7-85';
export const COURT_WORDS = { name: 'Ten Chairs', description: 'First one in, first one up.' } as const;
const F = 2100;
export const COURT_TOY_ROW = {
  height: 2700, width: 3700, spawn: 360, carving: 620, step: 20, walls: [900, 1700, 2600],
  /** each wall's doorstep: the court's, then a post in the channel at the height of the terrace before it */
  floors: [F - 20, F - 380, F - 740], terrace: 40, exit: 3420,
} as const;
export const squaresOf = (cols: readonly number[]): Square[] => cols.map((c) => ({ x: c * 2, y: 0 }));

export function courtToyLayout(s: Setting, lists?: readonly (readonly number[])[]): DirectLayout {
  const T = COURT_TOY_ROW, [A, B, C] = T.walls, [a, b, c] = T.floors, land = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}) });
  const stand = (n: number) => (lists ? { stand: Array.from({ length: n }, (_, k) => squaresOf(lists[Math.min(k, lists.length - 1)])) } : {}), top = c - 720, wall = (id: string, x: number, floor: number, way: CourtWay, order: number[]) => ({ id, x, floor, way, lists: order, ...stand(order.length) });
  /** the way on from a wall's last sill: a ledge out of the rock behind it, then the rock, and a post in the channel for the next wall's doorstep */
  const on = (x: number, y: number, to: number) => [land(x + 50, x + 220, y, T.terrace), land(x + 220, to, y)];
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: F }, exit: { x: T.exit, floor: top }, gray: true, fall: 'rest',
    beats: [
      {
        name: '1 they stay', x0: 0, x1: A + 220,
        floors: [land(0, A + 220, F), land(A - 50, A + 50, a, 20), ...on(A, a - 360, B - 190)],
        flags: [{ x: T.carving - 170, floor: F }],
        ...(lists ? {} : { pictures: [{ x: T.carving, floor: F, kind: s === 'easy' ? 'cross-easy' : 'cross', seed: 1 }] }),
        courts: [wall('first', A, a, 'stay', [0])],
      },
      {
        name: '2 each goes', x0: A + 220, x1: B + 220,
        floors: [land(B - 50, B + 50, b), ...on(B, b - 360, C - 190)],
        flags: [{ x: B - 260, floor: b }],
        courts: [wall('second', B, b, 'leave', [0])],
      },
      {
        name: '3 the next but one', x0: B + 220, x1: T.width,
        floors: [land(C - 50, C + 50, c), ...on(C, top, T.width)],
        flags: [{ x: C - 260, floor: c }],
        courts: [wall('last', C, c, 'call', [0, 0])],
      },
    ],
  };
}
