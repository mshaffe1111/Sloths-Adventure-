/**
 * LET GO TO FALL, HOLD TO FLY, a toy (8-6; ENG-SWIM; swoop.ts, pieces/swoopPiece.ts, direct/lay.ts Beat.swoop), gray treetops under World 8's own night: `window.__play('8-60')` or
 * `?fixture=swoop`; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 *   'whole'  8-60: two empty waves, a family to land beside, sleepers in the dips, a lit window by the highest crown, and the long way down behind the second shadow
 *   'six'    8-62, the flying alone: six empty waves, no two alike in a row        'on'  8-61, the same six four times        'land'  8-63, landing alone: a family, a bough that throws him, a family
 */
import type { DirectLayout, Setting } from './lay.ts';
import { crestsOf, type SwoopRow, type Wave } from '../swoop.ts';

export const SWOOP_TOY = '8-60', SWOOP_ON_TOY = '8-61', SWOOP_SIX_TOY = '8-62', SWOOP_LAND_TOY = '8-63';
export const SWOOP_WORDS = { name: 'Glide by Moonlight', description: 'Let go to fall. Hold to fly.' } as const;
export type SwoopWay = 'whole' | 'six' | 'on' | 'land';
const Y = 900, X = 420;
/** THE FLYING ALONE, six waves: middling, narrow and shallow, wide and deep, two shallow ones in a row, wide and deep again */
const SIX: readonly Wave[] = [
  { air: 520, deep: 500, up: -40, crown: { flat: [60, 50] } }, { air: 390, deep: 370, up: -50, crown: { flat: [44, 70] } }, { air: 600, deep: 620, up: 20, crown: { flat: [80, 46] } },
  { air: 400, deep: 380, up: -50, crown: { flat: [50, 60] } }, { air: 380, deep: 350, up: -40, crown: { flat: [40, 84] } }, { air: 590, deep: 640, up: 40, crown: { flat: [70, 60] } },
];
/** a family at the far end and room to come down before it; the bough throws him up to the high crowns */
const FAMILY: Wave = { air: 560, deep: 560, up: 0, crown: { flat: [130, 280], land: true, sleepers: [160, 206, 250], spring: 480 } };
const HIGH: Wave = { air: 540, deep: 460, up: 220, crown: { flat: [60, 50] } };
const WHOLE: readonly Wave[] = [
  SIX[0], SIX[1], FAMILY, HIGH,
  // sleepers at the bottom of the dips: up again over their heads. The last crown here is the highest of all, and a window is lit
  { air: 480, deep: 560, up: 10, nest: [-20, 24], basin: 80, crown: { flat: [50, 64] } }, { air: 390, deep: 370, up: -40, crown: { flat: [46, 54] } },
  { air: 520, deep: 610, up: 60, nest: [0], basin: 80, crown: { flat: [76, 60] } },
  // a bed between two families
  { air: 420, deep: 440, up: -140, crown: { flat: [170, 300], land: true, sleepers: [-140, -94, 168, 214, 260], spring: 480 } }, { ...HIGH, up: 120 },
  // the second shadow: a long one, two short ones
  { air: 590, deep: 620, up: 10, crown: { flat: [70, 50] } }, { air: 390, deep: 370, up: -50, crown: { flat: [44, 60] } }, { air: 400, deep: 350, up: -40, crown: { flat: [60, 48] } },
  // the longest fall, one low bough, nine asleep, room for one
  { air: 540, deep: 460, up: -540, crown: { flat: [200, 390], land: true, sleepers: [-172, -124, -76, 128, 174, 220, 266, 312, 358] } },
];
const ROWS: Readonly<Record<SwoopWay, readonly Wave[]>> = { whole: WHOLE, six: SIX, on: [SIX, SIX, SIX, SIX].flat(), land: [FAMILY, HIGH, { ...FAMILY, air: 520, deep: 520, up: -40 }] };
export const swoopRow = (what: SwoopWay = 'six'): SwoopRow => ({ x: X, y: Y, waves: ROWS[what], ...(what === 'whole' ? { shadow: 9, hill: 60 } : {}) });
export function swoopToyLayout(_s: Setting, what: SwoopWay = 'whole'): DirectLayout {
  const row = swoopRow(what), c = crestsOf(row), end = c[c.length - 1], low = Math.max(...c.map((q) => q.y)), width = end.x + end.flat[1] + 1100;
  return {
    width, height: low + 1500, spawn: { x: X - 30, floor: Y }, exit: { x: end.x + end.flat[1] + 320, floor: end.y },
    ...(row.hill ? { endsSelf: true as const } : {}),
    beats: [{ name: 'over the treetops', x0: 0, x1: width, floors: [{ x0: 0, x1: X + 20, y: Y, style: 'moss_stone' }, { x0: end.x - end.flat[0] + 8, x1: width, y: end.y, style: 'moss_stone' }], swoop: row }],
  };
}
