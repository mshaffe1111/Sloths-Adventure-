/**
 * SOFT GROUND on one toy row (ENG-W5A; World 5's rule, w5Kit.ts SOFT, run by w5Play.ts): `window.__play('5-81')`, DEV only; in no world's
 * list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 5's own config (5-1's look).
 *
 *   A 'bark'          bare ground: stand as long as he likes
 *   B 'the bed'       a soft bed on the path, the same height: walking over it droops his eyes (Dot's line), stepping off wakes him
 *   C 'bark again'    a hop up onto a bark ledge
 *   D 'soft at a gap' a soft bed that ends at a small gap: stop on it to aim and he sits; the wiggle frees him, back the way he came
 *   E 'home'          bark to the exit
 *
 * Read by softRow.test.ts (every bot, both settings; the skill planted off: RED).
 */
import type { DirectLayout, Setting } from './lay.ts';

export const SOFT_TOY = '5-81';
export const SOFT_ROW = {
  width: 4200, height: 1300, spawn: 160, exit: 3950,
  low: 900, high: 840,
  /** the first soft bed (on the path, the same height as the bark either side) */
  bed: { x0: 800, x1: 1150 },
  /** the bark ledge a hop up, its soft bed, and the gap after it */
  ledge: 1700, soft: { x0: 2100, x1: 2500 }, gap: 160,
} as const;

export function softToyLayout(_setting: Setting): DirectLayout {
  const T = SOFT_ROW;
  const far = T.soft.x1 + T.gap;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.low }, exit: { x: T.exit, floor: T.high },
    beats: [
      { name: 'A bark', x0: 0, x1: T.bed.x0, floors: [{ x0: 0, x1: T.bed.x0, y: T.low, style: 'moss_stone' }] },
      { name: 'B the bed', x0: T.bed.x0, x1: T.bed.x1, floors: [{ x0: T.bed.x0, x1: T.bed.x1, y: T.low, style: 'moss_stone', soft: true }] },
      {
        name: 'C bark again', x0: T.bed.x1, x1: T.soft.x0,
        floors: [{ x0: T.bed.x1, x1: T.ledge, y: T.low, style: 'moss_stone' }, { x0: T.ledge, x1: T.soft.x0, y: T.high, style: 'moss_stone' }],
        flags: [{ x: T.bed.x1 + 200, floor: T.low }],
      },
      { name: 'D soft at a gap', x0: T.soft.x0, x1: far, floors: [{ x0: T.soft.x0, x1: T.soft.x1, y: T.high, style: 'moss_stone', soft: true }] },
      { name: 'E home', x0: far, x1: T.width, floors: [{ x0: far, x1: T.width, y: T.high, style: 'moss_stone' }], flags: [{ x: far + 200, floor: T.high }] },
    ],
  };
}
