/**
 * THE BUD and THE GREAT BUD on one toy row (ENG-43A P2; 4-3 Not in a Hurry in World 4's mix; patience.ts 'bud', direct/lay.ts
 * Beat.patience): `window.__play('4-30')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names
 * its id. On World 4's own config (4-1's look).
 *
 *   A 'the low floor'   he walks to the foot of a face too tall for any jump; a closed bud grows at its foot
 *   B 'the bud'         he stands still on its pad: it opens, then lifts him one storey, level with the high floor (moving stops it
 *                       where it is; it never sinks)
 *   C 'the high floor'  on to the shrine, held shut by the great bud before it: he stands before it, it opens (under 4 s at Normal), in
 *
 * Read by budRow.test.ts (the real engine, both settings).
 */
import type { DirectLayout, Setting } from './lay.ts';

export const BUD_TOY = '4-30';
export const BUD_ROW = {
  width: 2700, height: 1300, spawn: 160, exit: 2480,
  /** the low floor and the high one (a face of `low - high` between them, more than a second jump rises) */
  low: 900, high: 660,
  /** where the high floor starts (the face), and the bud's pad just before it */
  face: 1100, pad0: 970,
  /** the great bud's stand, just before the shrine */
  great0: 2340, great1: 2460,
  /** Dot's words at the great bud (the toy's: the level's are the lead's) */
  shut: 'The big bud is closed over the way. Maybe if we wait with it?',
} as const;

export function budToyLayout(setting: Setting): DirectLayout {
  const T = BUD_ROW;
  const easy = setting === 'easy';
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.low }, exit: { x: T.exit, floor: T.high },
    beats: [
      {
        name: 'A the low floor', x0: 0, x1: T.pad0,
        floors: [{ x0: 0, x1: T.face, y: T.low, style: 'moss_stone' }],
      },
      {
        name: 'B the bud', x0: T.pad0, x1: T.face,
        patience: [{ id: 'bud', kind: 'bud', x0: T.pad0, x1: T.face, floor: T.low, fill: easy ? 1.5 : 2.5, rise: T.low - T.high }],
      },
      {
        name: 'C the high floor', x0: T.face, x1: T.width,
        floors: [{ x0: T.face, x1: T.width, y: T.high, style: 'moss_stone' }],
        flags: [{ x: T.face + 200, floor: T.high }],
        patience: [{ id: 'great', kind: 'bud', x0: T.great0, x1: T.great1, floor: T.high, fill: easy ? 2 : 3, exit: true, say: T.shut }],
      },
    ],
  };
}
