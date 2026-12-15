/**
 * THE BOTS' PATIENCE on one toy row (ENG-43A P5; tools/inspect/firsttimer.ts STILL_SKILL; patience.ts): all three kinds and both shapes
 * of bud, each one the only way on: `window.__play('4-32')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts
 * *Harness.ts): it names its id. On World 4's own config (4-1's look).
 *
 *   A 'the frond'      a gap no jump crosses: a curled frond at its edge unrolls the bridge
 *   B 'the bud'        a face no jump climbs: a bud at its foot lifts him up it
 *   C 'the mist'       a gap with ledges hidden in ONE band of mist over it (its row's area: lay.ts PatienceRow.area): standing on the spot
 *                      settles it, and they show
 *   D 'the great bud'  the shrine is held shut until the great bud before it opens
 *
 * Read by stillRow.test.ts (every bot, both settings; the skill planted off: RED).
 */
import type { DirectLayout, Setting } from './lay.ts';

export const STILL_TOY = '4-32';
export const STILL_ROW = {
  width: 5000, height: 1300, spawn: 160, exit: 4750,
  low: 900, high: 660,
  /** the frond's gap */
  edge: 900, gap: 600,
  /** the bud at the face */
  pad0: 1880, face: 2000,
  /** the mist: its stand, the end of the high floor, its two hidden ledges, the far floor */
  mist0: 2800, end: 3000, hid: [3060, 3320] as const, hidW: 180, far: 3580,
  /** its band (lay.ts PatienceRow.area): this far over and under the hidden ledges' tops, and this far in from the gap's ends */
  band: { over: 150, under: 100, in: 40 },
  shut: 'The big bud is closed over the way. Maybe if we wait with it?',
} as const;

export function stillToyLayout(setting: Setting): DirectLayout {
  const T = STILL_ROW;
  const easy = setting === 'easy';
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.low }, exit: { x: T.exit, floor: T.high },
    beats: [
      {
        name: 'A the frond', x0: 0, x1: T.edge + T.gap,
        floors: [{ x0: 0, x1: T.edge, y: T.low, style: 'moss_stone' }],
        patience: [{ id: 'frond', kind: 'frond', x0: T.edge - 120, x1: T.edge, floor: T.low, fill: easy ? 2 : 3, span: T.gap }],
      },
      {
        name: 'B the bud', x0: T.edge + T.gap, x1: T.face,
        floors: [{ x0: T.edge + T.gap, x1: T.face, y: T.low, style: 'moss_stone' }],
        flags: [{ x: T.edge + T.gap + 200, floor: T.low }],
        patience: [{ id: 'bud', kind: 'bud', x0: T.pad0, x1: T.face, floor: T.low, fill: easy ? 1.5 : 2.5, rise: T.low - T.high }],
      },
      {
        name: 'C the mist', x0: T.face, x1: T.far,
        floors: [{ x0: T.face, x1: T.end, y: T.high, style: 'moss_stone' }, { x0: T.end, x1: T.far, y: T.low + 300, style: 'moss_stone' }],
        // (one band of mist over the gap, as 4-3 lays it: a puff over each hidden ledge would give them away; lay.ts PatienceRow.area)
        patience: [{
          id: 'mist', kind: 'mist', x0: T.mist0, x1: T.mist0 + 120, floor: T.high, fill: easy ? 1.5 : 2.5, hides: T.hid.map((x) => ({ x0: x, x1: x + T.hidW, y: T.high })),
          area: { top: T.high - T.band.over, bottom: T.high + T.band.under, x0: T.end + T.band.in, x1: T.far - T.band.in }, view: { x: (T.end + T.far) / 2, y: T.high },
        }],
        // (a slip lands on the floor under the ledges; a vine from the first hidden ledge climbs back up to it)
        climbs: [{ x: T.hid[0] + T.hidW / 2, top: T.high, bottom: T.low + 300 }],
      },
      {
        name: 'D the great bud', x0: T.far, x1: T.width,
        floors: [{ x0: T.far, x1: T.width, y: T.high, style: 'moss_stone' }],
        flags: [{ x: T.far + 200, floor: T.high }],
        patience: [{ id: 'great', kind: 'bud', x0: T.exit - 130, x1: T.exit - 20, floor: T.high, fill: easy ? 2 : 3, exit: true, say: T.shut }],
      },
    ],
  };
}
