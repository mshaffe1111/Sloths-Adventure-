/**
 * THE FLOOR NOTCHES on one toy row (ENG-48A P6; 4-8 "Her Cliff, Floor by Floor" in World 4's mix: "each stair has its number carved in the
 * rock, I to V, no HUD: you always know how far"): `window.__play('4-65')`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's look).
 * Five floors stepped up the cliff, each a run ending in a short climb up the rock to the next, its numeral beside the climb's foot; the
 * shrine on the top floor. Read by notchRow.test.ts and tools/inspect/bots48.ts.
 */
import type { DirectLayout, Setting } from './lay.ts';

export const NOTCH_TOY = '4-65';
/** each floor's run (px), each climb's rise (px), the first floor's y; a stair's climb stands this far in from its floor's end, and its
 *  notch is carved on the rock this far past the climb */
export const NOTCH_ROW = { run: 600, rise: 280, floor0: 1700, climbIn: 30, carve: 60, width: 3600, height: 1900 } as const;

export function notchToyLayout(_setting: Setting): DirectLayout {
  const T = NOTCH_ROW;
  const floors = [], climbs = [], notches = [];
  for (let i = 0; i <= 5; i++) {
    const x0 = i * T.run, x1 = i === 5 ? T.width : (i + 1) * T.run, y = T.floor0 - i * T.rise;
    floors.push({ x0, x1, y, style: 'moss_stone' as const });
    if (i < 5) {
      climbs.push({ x: x1 - T.climbIn, top: y - T.rise, bottom: y });
      notches.push({ x: x1 + T.carve, floor: y, n: (i + 1) as 1 | 2 | 3 | 4 | 5 });
    }
  }
  return {
    width: T.width, height: T.height, spawn: { x: 120, floor: T.floor0 }, exit: { x: T.width - 300, floor: T.floor0 - 5 * T.rise },
    beats: [{ name: 'A five floors, five notches', x0: 0, x1: T.width, floors, climbs, notches }],
  };
}
