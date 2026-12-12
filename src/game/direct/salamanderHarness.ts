/**
 * THE SALAMANDER'S WALK, 3-9's blind cave salamander on one toy row (ENG-39B B3; lead.ts, direct/lay.ts Beat.leads and Beat.spores):
 * `window.__play('3-78')`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 *
 *   A 'the ledge'   the flag; the salamander waits on the floor ahead, listening
 *   B 'the walk'    it hears him and follows at its own pace (110 px/s); a spore puff over the way: in its cloud it dozes until the cloud
 *                   is gone; a step down on the way (it follows him down a step). Get 300 px ahead of it (Easy 450) and it turns back
 *   C 'the crack'   its home crack in the rock: it slips in and the crack's light comes on; the exit past it
 *
 * Read by salamanderWalk.test.ts (the real engine, both settings) and tools/inspect/wantBots.ts (castBots' bots on it).
 */
import type { DirectLayout, Setting } from './lay.ts';

export const SALAMANDER_TOY = '3-78';
/** where everything stands: the tests, the bots and the stills read them here */
export const SALAMANDER_ROW = {
  floor: 580, low: 610, width: 3600, spawn: 140, flag: 400, waits: 900, spores: [1500, 1700] as const, step: 2000, home: 2900, exit: 3300,
} as const;

export function salamanderToyLayout(_setting: Setting): DirectLayout {
  const T = SALAMANDER_ROW;
  return {
    width: T.width, height: 1000, spawn: { x: T.spawn, floor: T.floor }, exit: { x: T.exit, floor: T.low },
    beats: [
      { name: 'A the ledge', x0: 0, x1: T.waits - 100, floors: [{ x0: 0, x1: T.step, y: T.floor }], flags: [{ x: T.flag, floor: T.floor }] },
      {
        name: 'B the walk', x0: T.waits - 100, x1: T.home - 200,
        leads: [{ id: 'salamander', x: T.waits, floor: T.floor, home: T.home }],
        spores: [{ x0: T.spores[0], x1: T.spores[1], floor: T.floor, period: 9, warn: 1.5, active: 3 }],
        floors: [{ x0: T.step, x1: T.width, y: T.low }],
      },
      { name: 'C the crack', x0: T.home - 200, x1: T.width },
    ],
  };
}
