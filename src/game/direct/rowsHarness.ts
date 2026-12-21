/**
 * ROWS FOR WHAT EXISTS on toy rows (ENG-W5B; 5-1's pieces World 5 already had, each now laid by a level-maker row: lay.ts Beat.carvings,
 * Beat.tables, Beat.firefly, Beat.blooms), DEV only, in no world's list. Toy HARNESSES (generalitycheck.ts exempts *Harness.ts): they
 * name their ids. On World 5's own config (5-1's look).
 *
 * 5-87 (`window.__play('5-87')` or `?fixture=rows`):
 *   A 'the first tree' the firefly's one pass at the screen's left edge as he sets off; Meeca's carving (DON'T SIT, as the player cut it);
 *                      the set table, its card saying this row's line
 *   B 'home'           a flag and bark to the exit
 * 5-88 (`window.__play('5-88')` or `?fixture=pond`): a pond (a gap over the stage's water) with a bounce bloom in it, then home.
 *   The bots do not cross it (ENG-W5B found: no bot skill aims a bounce off a bloom over water); kept apart so 5-87 stays clean.
 *
 * Read by rowsRow.test.ts.
 */
import type { DirectLayout, Setting } from './lay.ts';

export const ROWS_TOY = '5-87';
export const POND_TOY = '5-88';
export const ROWS_ROW = {
  width: 2600, height: 1300, spawn: 160, exit: 2350,
  floor: 900, water: 990,
  firefly: 260, carving: 640, table: 1120,
  card: 'For the traveller.',
  /** the pond toy: the pond (a gap over the water) and the bloom in it */
  pond: { x0: 900, x1: 1280 },
  bloom: { x: 1090, y: 930 },
} as const;

export function rowsToyLayout(_setting: Setting): DirectLayout {
  const T = ROWS_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.floor },
    beats: [
      {
        name: 'A the first tree', x0: 0, x1: 1500,
        floors: [{ x0: 0, x1: 1500, y: T.floor, style: 'moss_stone' }],
        firefly: { x: T.firefly },
        carvings: [{ x: T.carving, floor: T.floor, warn: 'sit' }],
        tables: [{ x: T.table, floor: T.floor, card: T.card }],
      },
      { name: 'B home', x0: 1500, x1: T.width, floors: [{ x0: 1500, x1: T.width, y: T.floor, style: 'moss_stone' }], flags: [{ x: 1650, floor: T.floor }] },
    ],
  };
}

export function pondToyLayout(_setting: Setting): DirectLayout {
  const T = ROWS_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.floor },
    waterY: T.water,
    beats: [
      { name: 'A the bank', x0: 0, x1: T.pond.x0, floors: [{ x0: 0, x1: T.pond.x0, y: T.floor, style: 'moss_stone' }] },
      { name: 'B the pond', x0: T.pond.x0, x1: T.pond.x1, blooms: [{ x: T.bloom.x, y: T.bloom.y }] },
      { name: 'C home', x0: T.pond.x1, x1: T.width, floors: [{ x0: T.pond.x1, x1: T.width, y: T.floor, style: 'moss_stone' }], flags: [{ x: T.pond.x1 + 150, floor: T.floor }] },
    ],
  };
}
