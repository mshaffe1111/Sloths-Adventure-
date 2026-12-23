/**
 * THREE NIGHT BLOOMS on one toy row (ENG-W8SLEEP; sleepBloom.ts, pieces/sleepPiece.ts, direct/lay.ts Beat.nightBlooms): `window.__play('1-97')` or
 * `?fixture=sleep`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 1's own
 * config, but late enough by its number that he HAS THE LEAF (skills.ts), drawn flat and dark (pieces/grayPiece.ts 'night'). The way over is
 * fireflies: awake they part round him; asleep they settle in rows, and hold. A miss is a soft drop and a step back up.
 *
 *   1 'the gap'      a bloom 60 px from the edge, a gap 900 across, far side level: over his leaf from every place he can stand
 *   2 'the same'     the same again, 200 px after the bridge: does he KNOW now
 *   3 'up'           a wall 400 high, a bloom at its foot; the lights become a stair. Something walks to and fro beside it, harmless
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const SLEEP_TOY = '1-97';
const F = 1000;
export const SLEEP_ROW = { width: 4440, height: 1500, spawn: 260, floor: F, gap: 900, drop: 245, step: [75, 82], one: 840, edge1: 900, two: 2000, edge2: 2060, three: 3560, wall: 3660, up: 400, exit: 4100, walk: [3140, 3480], line: 'Shh. Hands off. Let him sleep.' } as const;
const T = SLEEP_ROW;
const solid = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, style: 'moss_stone' });
/** a gap from x: its floor under it, and two steps at the near side, the way back up, a plain jump each */
const hollow = (x: number): Floor[] => [solid(x, x + T.step[0], F + T.step[1]), solid(x + T.step[0], x + 2 * T.step[0], F + 2 * T.step[1]), solid(x + 2 * T.step[0], x + T.gap, F + T.drop)];
/** five boughs, 150 wide with 25 between */
const bridge = (x: number) => [0, 1, 2, 3, 4].map((k) => ({ x: x + 100 + 175 * k, y: F, w: 150 }));

export function sleepToyLayout(_s: Setting): DirectLayout {
  const far1 = T.edge1 + T.gap, far2 = T.edge2 + T.gap;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: F }, exit: { x: T.exit, floor: F - T.up }, gray: 'night',
    beats: [
      { name: '1 the gap', x0: 0, x1: far1, floors: [solid(0, T.edge1, F), ...hollow(T.edge1)], nightBlooms: [{ x: T.one, floor: F, wakes: bridge(T.edge1), light: { x: far1 + 22, y: F - 96 }, line: T.line }] },
      { name: '2 the same', x0: far1, x1: far2, floors: [solid(far1, T.edge2, F), ...hollow(T.edge2)], nightBlooms: [{ x: T.two, floor: F, wakes: bridge(T.edge2), light: { x: far2 + 22, y: F - 96 } }] },
      {
        name: '3 up', x0: far2, x1: T.width, floors: [solid(far2, T.wall, F), solid(T.wall, T.width, F - T.up)],
        nightBlooms: [{ x: T.three, floor: F, wakes: [[-56, 82], [-148, 164], [-56, 246], [-148, 328], [-50, 392]].map(([dx, up]) => ({ x: T.wall + dx, y: F - up })), light: { x: T.wall + 40, y: F - T.up - 96 }, walker: { x0: T.walk[0], x1: T.walk[1] } }],
      },
    ],
  };
}
