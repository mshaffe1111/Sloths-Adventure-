/**
 * STAND-TO-FIND on one toy row (ENG-W5A; patience.ts kind 'stump', run by w5Play.ts; laid by lay.ts Beat.stumps): `window.__play('5-82')`,
 * DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. On World 5's own config (5-1's
 * look; its goal is the exit, so no petal here is ever needed).
 *
 *   A 'the first stump'  bare bark and a stump with a sparkle on the path: Dot's line; stand by it a moment and its petal pops out
 *   B 'up a step'        a hop up onto a bark ledge, and a stump on it
 *   C 'past the soft'    a soft bed to walk over (never stop on it), then bark and a stump just past it
 *   D 'home'             bark to the exit
 *
 * Read by stumpRow.test.ts (every bot, both settings; the skill planted off: RED) and w5Stump.test.ts.
 */
import type { DirectLayout, Setting } from './lay.ts';

export const STUMP_TOY = '5-82';
export const STUMP_ROW = {
  width: 3800, height: 1300, spawn: 160, exit: 3550,
  low: 900, high: 840,
  /** the stumps: on the path, up the step, past the soft bed */
  stumps: [700, 1750, 2450] as const,
  /** where the step up is, the soft bed, and the bark after it */
  step: 1500, soft: { x0: 2000, x1: 2300 }, home: 2800,
} as const;

export function stumpToyLayout(_setting: Setting): DirectLayout {
  const T = STUMP_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: T.low }, exit: { x: T.exit, floor: T.high },
    beats: [
      {
        name: 'A the first stump', x0: 0, x1: 1100,
        floors: [{ x0: 0, x1: 1100, y: T.low, style: 'moss_stone' }],
        stumps: [{ x: T.stumps[0], floor: T.low, id: 'first' }],
      },
      {
        name: 'B up a step', x0: 1100, x1: T.soft.x0,
        floors: [{ x0: 1100, x1: T.step, y: T.low, style: 'moss_stone' }, { x0: T.step, x1: T.soft.x0, y: T.high, style: 'moss_stone' }],
        flags: [{ x: 1200, floor: T.low }],
        stumps: [{ x: T.stumps[1], floor: T.high, id: 'step' }],
      },
      {
        name: 'C past the soft', x0: T.soft.x0, x1: T.home,
        floors: [{ x0: T.soft.x0, x1: T.soft.x1, y: T.high, style: 'moss_stone', soft: true }, { x0: T.soft.x1, x1: T.home, y: T.high, style: 'moss_stone' }],
        stumps: [{ x: T.stumps[2], floor: T.high, id: 'soft' }],
      },
      {
        name: 'D home', x0: T.home, x1: T.width,
        floors: [{ x0: T.home, x1: T.width, y: T.high, style: 'moss_stone' }],
        flags: [{ x: T.home + 50, floor: T.high }],
      },
    ],
  };
}
