/**
 * ROCKS ACROSS A SLOPE on one toy row (ENG-47A piece 4; 4-7 "Off the Edge" in World 4's mix: "rocks drop across a slope ahead, a shadow
 * first; jump it or leaf over"; slideRocks.ts, pieces/mossPiece.ts, direct/lay.ts Beat.slideRocks): `window.__play('4-41')`, DEV only; in
 * no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's look).
 *
 *   A 'the top'      a floor; its right end tips over into the moss
 *   B 'the rocks'    one run: a steep slope, then a gentler one, a level run-out onto the floor; a rock over each slope, set off by him as
 *                    he comes: its shadow on the moss, the fall, the rock lying across the slope; he jumps it (a touch: a heart, and on)
 *   C 'the floor'    the shrine
 *
 * Easy: the same rocks (slideRocks.ts softens them: a longer shadow, a slower fall, a longer lie before he arrives).
 */
import type { DirectLayout, Setting } from './lay.ts';
import type { MossRun } from '../mossSlide.ts';

export const ROCKS_TOY = '4-41';

export const ROCKS_ROW = {
  width: 4300, height: 1800, spawn: 160,
  top: 500, start: 400,
  bend: { x: 1900, y: 1160 }, flat: { x: 2800, y: 1410 }, end: 3200, floor: 1410,
  /** the rocks: one over the steep slope, one over the gentler one (each far enough down that its warning, fall and lead fit: lay.ts,
   *  slideRocks.ts slideRockFaults) */
  rocks: [1750, 2600],
  exit: 3900,
} as const;

export const rocksToyRun = (): MossRun => {
  const T = ROCKS_ROW;
  return { pts: [{ x: T.start, y: T.top }, T.bend, T.flat, { x: T.end, y: T.floor }], ends: ['ground', 'ground'] };
};

export function rocksToyLayout(_setting: Setting): DirectLayout {
  const T = ROCKS_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.top }, exit: { x: T.exit, floor: T.floor },
    beats: [
      { name: 'A the top', x0: 0, x1: T.start, floors: [{ x0: 0, x1: T.start, y: T.top, style: 'moss_stone' }] },
      { name: 'B the rocks', x0: T.start, x1: T.end, moss: [rocksToyRun()], slideRocks: T.rocks.map((x) => ({ x })) },
      { name: 'C the floor', x0: T.end, x1: T.width, floors: [{ x0: T.end, x1: T.width, y: T.floor, style: 'moss_stone' }], flags: [{ x: T.end + 160, floor: T.floor }] },
    ],
  };
}
