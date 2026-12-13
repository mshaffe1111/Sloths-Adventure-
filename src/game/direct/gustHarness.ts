/**
 * THE FIRST GUST on one toy row (ENG-42A P4; 4-2 The Falls in World 4's mix: "the first gust, a tailwind, taught on flat moss: the chimes
 * swing first, no gap yet"; direct/lay.ts Beat.gusts, zones.ts windPush, w4Kit.ts chimeLean): `window.__play('4-87')`, DEV only; in no
 * world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 4's own config (4-1's look).
 * One long flat of moss, no gap: a chime post where the lane starts, and a tailwind down the lane on its cycle (the chimes swing and ring
 * first, then the gust pushes him along). A flag past it.
 * Read by gustRow.test.ts (the real engine, both settings) and tools/inspect/fallsBots.ts.
 */
import type { DirectLayout, Setting } from './lay.ts';

export const GUST_TOY = '4-87';
export const GUST_ROW = { floor: 700, width: 2800, spawn: 160, chime: 760, lane0: 800, lane1: 1900, flag: 2100, exit: 2500 } as const;

export function gustToyLayout(_setting: Setting): DirectLayout {
  const T = GUST_ROW;
  return {
    width: T.width, height: 1100, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.floor },
    beats: [{
      name: 'A the first gust', x0: 0, x1: T.width,
      floors: [{ x0: 0, x1: T.width, y: T.floor, style: 'moss_stone' }],
      gusts: [{ x0: T.lane0, x1: T.lane1, floor: T.floor, dir: 1, chimes: [T.chime] }],
      flags: [{ x: T.flag, floor: T.floor }],
    }],
  };
}
