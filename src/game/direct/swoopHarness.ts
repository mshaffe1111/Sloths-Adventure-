/**
 * LET GO TO FALL, HOLD TO FLY, a toy (8-6; ENG-SWIM; swoop.ts, pieces/swoopPiece.ts, direct/lay.ts Beat.swoop), gray treetops under World 8's own night: `window.__play('8-60')` or
 * `?fixture=swoop`; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 *   'whole'  8-60: two empty waves, a family to land beside, sleepers in the dips, a lit window by the highest crown, and the long way down behind the second shadow
 *   'six'    8-62, the flying alone: six empty waves, no two alike in a row        'on'  8-61, the same six four times        'land'  8-63, landing alone: a family, a bough that throws him, a family
 */
import type { DirectLayout, Setting } from './lay.ts';
import { crestsOf, type SwoopRow, type Wave } from '../swoop.ts';

export const SWOOP_TOY = '8-60', SWOOP_ON_TOY = '8-61', SWOOP_SIX_TOY = '8-62', SWOOP_LAND_TOY = '8-63', SWOOP_PAINT_TOY = '8-64', SWOOP_BREATH_TOY = '8-65';
export const SWOOP_WORDS = { name: 'Glide by Moonlight', description: 'Let go to fall. Hold to fly.' } as const;
export type SwoopWay = 'whole' | 'six' | 'on' | 'land' | 'painted' | 'breath';
/** (he starts so far along that the painted moon, which drifts slowly back past him, stands behind him upright for most of the flight) */
const Y = 900, X = 3000;
/** THE FLYING ALONE, six waves: middling, shallow, wide and deep, two narrow shallow ones in a row, wide and deep again. Their sizes were searched for: of 289 steady beats 44 get over them (reference/qa-reports/ENG-SWIM/8-6/hands.txt) */
const SIX: readonly Wave[] = [
  { air: 500, deep: 490, up: -40, crown: { flat: [70, 60] } }, { air: 450, deep: 340, up: -60, crown: { flat: [70, 60] } }, { air: 620, deep: 630, up: 30, crown: { flat: [60, 90] } },
  { air: 360, deep: 340, up: -30, crown: { flat: [60, 90] } }, { air: 400, deep: 370, up: -60, crown: { flat: [70, 40] } }, { air: 590, deep: 610, up: 10, crown: { flat: [90, 90] } },
];
/** a family at the far end and room to come down before it; the bough throws him up to the high crowns */
const FAMILY: Wave = { air: 560, deep: 500, up: 0, crown: { flat: [130, 280], land: true, sleepers: [160, 206, 250], spring: 480 } };
const HIGH: Wave = { air: 540, deep: 460, up: 220, crown: { flat: [60, 50] } };
/** THE THREE TREES THAT BREATHE (the lead, 12-24). The first lifts him, and only a dive from up there gets him on: who floats comes down short, and the wind takes him back for nothing. The second has a
 *  crown behind it that no swoop reaches. The third has two good answers: let go early he gets on; from the very top he comes up on the dead top over the valley, and there is the find */
const TREES: readonly Wave[] = [
  { air: 500, deep: 490, up: -20, crown: { flat: [110, 80], breath: 400 } }, { air: 600, deep: 540, up: 120, crown: { flat: [80, 60] } },
  { air: 450, deep: 400, up: -50, crown: { flat: [110, 80], breath: 400 } }, { air: 600, deep: 380, up: 270, crown: { flat: [110, 60], breath: 400 } },
  { air: 600, deep: 450, up: 120, crown: { flat: [110, 130], mast: [-230, 270] } },
];
const WHOLE: readonly Wave[] = [
  { ...SIX[0], deep: 450 }, { ...SIX[1], air: 470 }, FAMILY, HIGH,
  // sleepers at the bottom of the dips: up again over their heads. By the first crown the bough throws him to a window is lit
  { air: 420, deep: 345, up: -20, nest: [-20, 24], basin: 80, crown: { flat: [50, 64] } }, { air: 440, deep: 460, up: -40, crown: { flat: [46, 54] } },
  { air: 440, deep: 360, up: -20, nest: [0], basin: 80, crown: { flat: [76, 60] } },
  // up on a warm breath, three times
  ...TREES,
  // a bed between two families
  { air: 420, deep: 360, up: -130, crown: { flat: [170, 300], land: true, sleepers: [-140, -94, 168, 214, 260], spring: 480 } }, { ...HIGH, up: 120 },
  // the second shadow: a long one, two short ones
  { air: 590, deep: 500, up: 10, crown: { flat: [70, 50] } }, { air: 390, deep: 370, up: -50, crown: { flat: [44, 60] } }, { air: 400, deep: 350, up: -40, crown: { flat: [90, 70], land: true, rest: true, spring: 35 } },
  // the longest fall, one low bough, nine asleep, room for one
  { air: 145, deep: 30, up: -470, crown: { flat: [150, 436], land: true, sleepers: [-124, -76, 128, 174, 220, 266, 312, 358, 404] } },
];
const ROWS: Readonly<Record<SwoopWay, readonly Wave[]>> = { whole: WHOLE, painted: WHOLE, breath: [{ air: 470, deep: 450, up: -40, crown: { flat: [70, 60] } }, ...TREES, { air: 460, deep: 440, up: -60, crown: { flat: [90, 90] } }], six: SIX, on: [SIX, SIX, SIX, SIX].flat(), land: [FAMILY, HIGH, { ...FAMILY, air: 520, deep: 520, up: -40 }] };
export const swoopRow = (what: SwoopWay = 'six'): SwoopRow => ({ x: X, y: Y, waves: ROWS[what], ...(what === 'whole' || what === 'painted' ? { shadow: 9 + TREES.length, window: 4, hill: 60 } : {}) });
export function swoopToyLayout(_s: Setting, what: SwoopWay = 'whole'): DirectLayout {
  const row = swoopRow(what), c = crestsOf(row), end = c[c.length - 1], low = Math.max(...c.map((q) => q.y)), width = end.x + end.flat[1] + 1100;
  return {
    width, height: low + 1500, spawn: { x: X - 30, floor: Y }, exit: { x: end.x + end.flat[1] + 320, floor: end.y },
    ...(row.hill ? { endsSelf: true as const } : {}),
    // (A PLAIN GRAY SKETCH: nothing goes to Matt with a stand-in on a painted ground; 'painted' is the workshop's)
    ...(what === 'painted' ? {} : { gray: 'night' as const }),
    beats: [{ name: 'over the treetops', x0: 0, x1: width, floors: [{ x0: 0, x1: X + 20, y: Y, style: 'moss_stone' }, { x0: end.x - end.flat[0] + 8, x1: width, y: end.y, style: 'moss_stone' }], swoop: row }],
  };
}
