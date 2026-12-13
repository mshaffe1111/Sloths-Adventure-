/**
 * THE DRIFTING FEATHER and THE FALLS PANELS on one toy row (ENG-42A P1 and P5; 4-2 The Falls in World 4's mix; pieces/featherPiece.ts,
 * direct/lay.ts Beat.feathers, storyStage.ts 'falls.*'): `window.__play('4-84')`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's look), at the toy's place (mini 9: the leaf).
 *
 *   A 'the low path'  as he sets off, a feather lets go high over the gap's near edge and drifts down along the leaf's line onto the far
 *                     ledge, where he will land
 *   B 'the gap'       too wide for any jump, over a soft moss hollow (a vine back up): the leaf crosses it, to where the feather lies,
 *                     and there the falls' first panel ('falls.feather': the narrator's line, the lead's ruling 12-12)
 *   C 'the far ledge' the Sovereign's panel ('falls.sovereign'), a sky-tall fall behind; the shrine
 *
 * Read by featherRow.test.ts (the real engine, both settings) and tools/inspect/fallsBots.ts.
 */
import type { DirectLayout, Setting } from './lay.ts';
import { LEAF_TEACH } from './leafHarness.ts';

export const FEATHER_TOY = '4-84';
export const FEATHER_ROW = {
  width: 3400, spawn: 160, exit: 3100,
  near: 700, far: 760, hollow: 1010,
  /** the gap (its near and far edges) and the vine back up out of its hollow */
  edge: 1300, farEdge: 1660, vineIn: 30,
  /** the feather: let go as he passes `let`, from `up` px over the near floor at the near edge, landing `land` px past the far edge */
  let: 220, up: 330, land: 90,
  /** the narrator's panel this far past where the feather lies: he stands beside it, not on it */
  beside: 130,
  /** the Sovereign's panel on the far ledge (the narrator's is where the feather lies) */
  sovereignAt: 2300,
  /** the fall behind the far ledge */
  fall0: 2550, fall1: 2850,
} as const;

export function featherToyLayout(_setting: Setting): DirectLayout {
  const T = FEATHER_ROW;
  return {
    width: T.width, height: 1300, spawn: { x: T.spawn, floor: T.near }, exit: { x: T.exit, floor: T.far },
    beats: [
      {
        name: 'A the low path', x0: 0, x1: T.edge,
        floors: [{ x0: 0, x1: T.edge, y: T.near, style: 'moss_stone' }],
        says: [{ x: T.spawn + 140, text: LEAF_TEACH, teach: true }],
        feathers: [{ x: T.let, from: { x: T.edge, y: T.near - T.up }, to: { x: T.farEdge + T.land, floor: T.far } }],
      },
      {
        name: 'B the gap', x0: T.edge, x1: T.farEdge,
        floors: [{ x0: T.edge, x1: T.farEdge, y: T.hollow, style: 'moss_stone' }],
        climbs: [{ x: T.edge + T.vineIn, top: T.near, bottom: T.hollow }],
      },
      {
        name: 'C the far ledge', x0: T.farEdge, x1: T.width,
        floors: [{ x0: T.farEdge, x1: T.width, y: T.far, style: 'moss_stone' }],
        flags: [{ x: T.farEdge + 260, floor: T.far }],
        // (the narrator's line where the feather lies, he beside it: the lead's ruling 12-12; the Sovereign's further on)
        panels: [{ id: 'falls.feather', x: T.farEdge + T.land + T.beside, floor: T.far }, { id: 'falls.sovereign', x: T.sovereignAt, floor: T.far }],
        cascades: [{ x0: T.fall0, x1: T.fall1, top: 0, floor: T.far }],
      },
    ],
  };
}
