/**
 * THE SPRAY LIFT on one toy row (ENG-42A P3; 4-2 The Falls in World 4's mix: "spray at a fall's foot lifts a held leaf to the highest
 * ledge"; pieces/fallsPiece.ts, direct/lay.ts Beat.sprays and Beat.cascades): `window.__play('4-86')`, DEV only; in no world's list. A toy
 * HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's look), at the toy's place in the game
 * (mini 9: the leaf is his and a stage may need it).
 *
 *   A 'the low path'  a floor to the fall's foot
 *   B 'the foot'      a sky-tall fall lands in a soft moss basin under the low path; spray rises off it, past the high ledge. He steps off
 *                     with the leaf open, the spray lifts him, and he drifts onto the high ledge. A miss: the basin's moss and a vine back up
 *   C 'the high ledge' far over the low path (past any jump): only the spray gets him there. The shrine is on it
 *
 * Read by sprayRow.test.ts (the level check, a real flight on both settings) and tools/inspect/fallsBots.ts.
 */
import type { DirectLayout, Setting } from './lay.ts';
import { LEAF_TEACH } from './leafHarness.ts';

export const SPRAY_TOY = '4-86';
/** where everything stands (x, and the floors' y): the tests, the bots and the stills read them here */
export const SPRAY_ROW = {
  width: 2800, spawn: 160, exit: 2500,
  low: 800, high: 420, basin: 1050,
  /** the basin under the fall (x0..x1), the spray in it (its near side `in` past the basin's near wall, its far side at the far wall) */
  basin0: 1100, basin1: 1400, sprayIn: 50,
  /** the spray's top this far over the high ledge (its lift's margin: he hovers LIFT_HOVER under it, levelCheck.ts) */
  over: 140,
  /** the fall over the basin: from the sky, a little wider than the spray */
  fall0: 1080, fall1: 1420,
  /** the vine back up out of the basin (in from its near wall) */
  vineIn: 24,
} as const;

export function sprayToyLayout(_setting: Setting): DirectLayout {
  const T = SPRAY_ROW;
  return {
    width: T.width, height: 1300, spawn: { x: T.spawn, floor: T.low }, exit: { x: T.exit, floor: T.high },
    beats: [
      { name: 'A the low path', x0: 0, x1: T.basin0, floors: [{ x0: 0, x1: T.basin0, y: T.low, style: 'moss_stone' }], says: [{ x: T.spawn + 140, text: LEAF_TEACH, teach: true }] },
      {
        name: 'B the foot', x0: T.basin0, x1: T.basin1,
        floors: [{ x0: T.basin0, x1: T.basin1, y: T.basin, style: 'moss_stone' }],
        climbs: [{ x: T.basin0 + T.vineIn, top: T.low, bottom: T.basin }],
        cascades: [{ x0: T.fall0, x1: T.fall1, top: 0, floor: T.basin }],
        sprays: [{ x0: T.basin0 + T.sprayIn, x1: T.basin1, top: T.high - T.over, floor: T.basin }],
      },
      {
        name: 'C the high ledge', x0: T.basin1, x1: T.width,
        floors: [{ x0: T.basin1, x1: T.width, y: T.high, style: 'moss_stone' }],
        flags: [{ x: T.basin1 + 160, floor: T.high }],
      },
    ],
  };
}
