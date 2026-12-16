/**
 * TWO ROADS AT A LIP on one toy row (ENG-47A piece 2; 4-7 "Off the Edge" in World 4's mix: "jump at the lip for the high line (petals,
 * the find); no jump takes the low road, always safe, never a pit"; mossSlide.ts MossRun.lips, mossReach.ts lipFaults):
 * `window.__play('4-96')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 *
 *   A 'the top'        a floor; its right end tips over into the moss
 *   B 'the lip'        one run: a long slope, a short flatter run-out to an inner LIP (the fork: a crest on the way down, so no valley
 *                      before it), then a steep slope down and out onto the floor below
 *   C 'the high road'  a thin ledge over the slope past the lip, its petals on it: only a jump at the lip reaches it; off its far end he
 *                      drops back onto the moss
 *   D 'the low road'   riding on with nothing pressed, the lip throws him a little and he comes down on the same slope, on to the floor
 *                      and the shrine; never a pit
 *
 * Easy: the same shape, the high ledge reaching nearer the lip (a wider landing: Easy is slower off it).
 */
import type { DirectLayout, Setting } from './lay.ts';
import type { MossRun } from '../mossSlide.ts';

export const ROADS_TOY = '4-96';

export const ROADS_ROW = {
  width: 3800, height: 1600, spawn: 160,
  top: 500, start: 400,
  /** the long slope's foot (the run-out's start) and the lip */
  dip: { x: 1100, y: 850 }, lip: { x: 1300, y: 870 },
  /** the steep slope on past the lip, its foot, and the floor it runs out onto */
  slope: { x: 1900, y: 1230 }, foot: { x: 2400, y: 1330 }, end: 2700, floor: 1330,
  /** the high ledge (a thin shelf) and its near end on each setting; its petals */
  high: 800, high0: { normal: 1460, easy: 1420 }, high1: 2000, petals: 4,
  exit: 3500,
} as const;

/** the run as laid: its joint 2 is the lip */
export const roadsToyRun = (): MossRun => {
  const T = ROADS_ROW;
  return { pts: [{ x: T.start, y: T.top }, T.dip, T.lip, T.slope, T.foot, { x: T.end, y: T.floor }], ends: ['ground', 'ground'], lips: [2] };
};

export function roadsToyLayout(setting: Setting): DirectLayout {
  const T = ROADS_ROW;
  const h0 = T.high0[setting];
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.top }, exit: { x: T.exit, floor: T.floor },
    beats: [
      { name: 'A the top', x0: 0, x1: T.start, floors: [{ x0: 0, x1: T.start, y: T.top, style: 'moss_stone' }] },
      {
        name: 'B the lip', x0: T.start, x1: T.end, moss: [roadsToyRun()],
        floors: [{ x0: h0, x1: T.high1, y: T.high, style: 'moss_stone', thin: 24 }],
        petals: [{ x: h0 + 80, floor: T.high, n: T.petals, apart: 70 }],
      },
      { name: 'D the low road', x0: T.end, x1: T.width, floors: [{ x0: T.end, x1: T.width, y: T.floor, style: 'moss_stone' }], flags: [{ x: T.end + 160, floor: T.floor }] },
    ],
  };
}
