/**
 * THE SIDE FALL'S SPRAY under a moss lip on one toy row (ENG-47A piece 5; 4-7 "Off the Edge" in World 4's mix: "a side fall's spray
 * pushes a glide", 4-2's spray: pieces/fallsPiece.ts, direct/lay.ts Beat.sprays, reused as it is): `window.__play('4-42')`, DEV only; in
 * no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's look).
 *
 *   A 'the top'        a floor; its right end tips over into the moss
 *   B 'the slide'      one run down into a foot and up a short ramp to its LIP, over the gap
 *   C 'the fall'       a fall beside the gap pours into a basin far below; its spray rises past the high ledge. Thrown off the lip with
 *                      the leaf open, he drifts into the spray, it lifts him, and he comes down on the high ledge (higher than the lip:
 *                      the leaf alone only falls). A miss lands in the basin: a jump there with the leaf held rides the spray up too
 *   D 'the high ledge' the shrine
 */
import type { DirectLayout, Setting } from './lay.ts';
import type { MossRun } from '../mossSlide.ts';
import { LEAF_TEACH } from './leafHarness.ts';

export const MOSS_SPRAY_TOY = '4-42';

export const MOSS_SPRAY_ROW = {
  /** (a long top floor: Dot's lesson of the leaf is read well before the lip, as 4-2 taught it before 4-7) */
  width: 4100, height: 1600, spawn: 160,
  top: 500, start: 900,
  foot: { x: 1800, y: 900 }, lip: { x: 1950, y: 860 },
  /** the basin (x0..x1, its floor), the fall over it, the spray in it (its top this far over the high ledge) */
  basin0: 2100, basin1: 2600, basin: 1400, sprayIn: 40, over: 140,
  /** the high ledge, higher than the lip */
  high: 760, high0: 2600,
  exit: 3800,
} as const;

export const mossSprayToyRun = (): MossRun => {
  const T = MOSS_SPRAY_ROW;
  return { pts: [{ x: T.start, y: T.top }, T.foot, T.lip], ends: ['ground', 'lip'] };
};

export function mossSprayToyLayout(_setting: Setting): DirectLayout {
  const T = MOSS_SPRAY_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.top }, exit: { x: T.exit, floor: T.high },
    beats: [
      { name: 'A the top', x0: 0, x1: T.start, floors: [{ x0: 0, x1: T.start, y: T.top, style: 'moss_stone' }], says: [{ x: T.spawn + 60, text: LEAF_TEACH, teach: true }] },
      { name: 'B the slide', x0: T.start, x1: T.lip.x, moss: [mossSprayToyRun()] },
      {
        name: 'C the fall', x0: T.lip.x, x1: T.high0,
        floors: [{ x0: T.basin0, x1: T.basin1, y: T.basin, style: 'moss_stone' }],
        cascades: [{ x0: T.basin0 - 20, x1: T.basin1, top: 0, floor: T.basin }],
        sprays: [{ x0: T.basin0 + T.sprayIn, x1: T.basin1, top: T.high - T.over, floor: T.basin }],
      },
      { name: 'D the high ledge', x0: T.high0, x1: T.width, floors: [{ x0: T.high0, x1: T.width, y: T.high, style: 'moss_stone' }], flags: [{ x: T.high0 + 160, floor: T.high }] },
    ],
  };
}
