/**
 * HOT GROUND WITH SHADE (ENG-W9HEAT for the lead, 12-25; heatGround.ts, pieces/heatPiece.ts, lay.ts Beat.hot and Beat.cools): about 40 s of gray ground to play with it. `window.__play('9-90')` or
 * `?fixture=w9heat`, DEV only, in no world's list; as one page: python3 tools/testlink/build.py --toy w9heat. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 *
 *   1  one hot strip, cool ground before and after: what hot is
 *   2  from shade to shade: a leaf, a rock, a leaf
 *   3  a cloud that goes there and back over ground too long to run: wait for it, and walk in it
 *   4  a puddle, up on a step
 *   5  over a hop: hot steps up, a leaf half way
 *   6  a wing goes over, and is gone: go with it, or run
 *   7  the long one, everything: leaf, cloud, puddle
 */
import type { CoolRow, HotRow } from '../heatGround.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const HEAT_TOY = '9-90';
const F = 1000, UP = F - 70, TOP = F - 140;
export const HEAT_TOY_ROW: { floors: Floor[]; hot: HotRow[]; cools: CoolRow[]; petals: Array<{ x: number; floor: number; n: number }>; exit: number; width: number } = {
  floors: [
    { x0: 0, x1: 3300, y: F, style: 'moss_stone' }, { x0: 3300, x1: 4340, y: UP, style: 'moss_stone' }, { x0: 4340, x1: 5600, y: TOP, style: 'moss_stone' },
    { x0: 5600, x1: 6300, y: UP, style: 'moss_stone' }, { x0: 6300, x1: 8900, y: F, style: 'moss_stone' },
  ],
  hot: [
    { x0: 560, x1: 880, y: F }, { x0: 1120, x1: 2380, y: F }, { x0: 2600, x1: 3120, y: F }, { x0: 3440, x1: 4200, y: UP }, { x0: 4500, x1: 5250, y: TOP },
    { x0: 5700, x1: 6040, y: UP }, { x0: 6460, x1: 8420, y: F },
  ],
  cools: [
    { kind: 'leaf', x: 1530, w: 160, y: F }, { kind: 'rock', x: 1990, w: 150, y: F },
    { kind: 'cloud', x: 2690, w: 180, y: F, goes: { to: 3030, s: 3, rest: 1.4, back: true } },
    { kind: 'puddle', x: 3830, w: 130, y: UP },
    { kind: 'leaf', x: 4890, w: 150, y: TOP },
    { kind: 'wing', x: 5722, w: 240, y: UP, goes: { to: 6180, s: 3, rest: 2.2 } },
    { kind: 'leaf', x: 6860, w: 150, y: F }, { kind: 'cloud', x: 7030, w: 180, y: F, goes: { to: 7370, s: 3, rest: 1.2, back: true } }, { kind: 'rock', x: 7540, w: 150, y: F }, { kind: 'puddle', x: 8010, w: 140, y: F },
  ],
  petals: [[640, F], [800, F], [1300, F], [1750, F], [2230, F], [2760, F], [2860, F], [2960, F], [3620, UP], [4050, UP], [4660, TOP], [5110, TOP], [5780, UP], [5870, UP], [5960, UP], [6640, F], [7100, F], [7200, F], [7300, F], [7780, F], [8250, F]].map(([x, floor]) => ({ x, floor, n: 1 })),
  exit: 8720, width: 8900,
};
export function heatToyLayout(_s: Setting): DirectLayout {
  const T = HEAT_TOY_ROW;
  return {
    width: T.width, height: F + 260, spawn: { x: 160, floor: F }, exit: { x: T.exit, floor: F }, gray: true,
    beats: [{
      name: 'hot ground', x0: 0, x1: T.width, floors: T.floors, hot: T.hot, cools: T.cools, petals: T.petals,
      flags: [{ x: 2490, floor: F }, { x: 4400, floor: TOP }, { x: 6380, floor: F }],
    }],
  };
}
