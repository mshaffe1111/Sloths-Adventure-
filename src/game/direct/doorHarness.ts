/**
 * THE DOOR, 3-7's pieces half B on one toy row (ENG-37B): `?fixture=door` or `window.__play('3-85')`, DEV only; in no world's list.
 * A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. Laid only with the lay rows a level uses (direct/lay.ts):
 *
 *   A 'the wander hall'  open floor to pace (the lost watch's ground: lostWatch.ts, layout row `places`); a low hum from the right
 *                        (humPoint.ts, layout row `hum`), silent at the start, louder toward the river
 *   B 'the door'         the river's MOUTH, painted (beat row `riverDoors`; doorArt.ts), and the TUNNEL behind it in the glowworms' dark:
 *                        a line of sleeping glowworms on the tunnel wall's row of specks, all inside one stop's reach from the lip
 *                        (zones.ts GLOW_REACH: 1050 ahead, 240 up), so a stop at the door wakes the line, nearest first. Never a gate:
 *                        the tunnel's floor is the hall's, walked in the dark as well as in the light
 *   C 'the river'        the glowing river, painted, behind the ground; the exit
 *
 * The places' words are TEST WORDS (the toy only: 3-7's own words are the level's, DIRECT-37). Read by lostWatch.test.ts, humPoint.test.ts,
 * riverDoor.test.ts, tools/inspect/doorBots.ts (the bots and the wanderer), tools/engine/doorshoot.mjs (the stills) and drawcheck.
 */
import type { DirectLayout, Setting } from './lay.ts';
import { TUNNEL } from '../doorArt.ts';

export const DOOR_TOY = '3-85';
/** the toy's floor (y) and where each piece stands (x): the tests and the stills read them here */
export const DOOR = {
  y: 770, width: 4600, height: 1000, spawn: 160, exit: 4300,
  /** the mouth's middle: the lip he stops at to wake the line (the dark starts here) */
  mouth: 1650,
  /** the tunnel wall runs from the mouth to here; the dark ends here and the river room begins */
  tunnel: 2800,
  /** the sleeping line on the wall's specks: its first and last x and its step (the last within GLOW_REACH.ahead of the lip) */
  line: { x0: 1760, x1: 2660, step: 100 },
  river: 3600,
  hum: { x: 3000, y: 700 },
} as const;
/** the glowworms' row: on the tunnel wall's painted specks (doorArt.ts TUNNEL.speckUp over the floor) */
export const DOOR_LINE_Y = DOOR.y - TUNNEL.speckUp;
export const doorLineXs = (): number[] => {
  const out: number[] = [];
  for (let x = DOOR.line.x0; x <= DOOR.line.x1; x += DOOR.line.step) out.push(x);
  return out;
};

/** the places' words (TEST WORDS, the toy only: the level's words are Matt's, decided by the lead for 3-7) */
export const DOOR_TOY_SAYS = {
  arch: 'Test words: the humming is past that big arch.',
  archFly: 'Test words: this way, to the arch!',
  river: 'Test words: down the tunnel, toward the glow.',
} as const;

export function doorToyLayout(_setting: Setting): DirectLayout {
  const T = DOOR, y = T.y;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: y }, exit: { x: T.exit, floor: y },
    hum: { ...T.hum },
    places: [
      { x: T.mouth, y: y - 70, say: DOOR_TOY_SAYS.arch, fly: DOOR_TOY_SAYS.archFly },
      { x: T.tunnel + 200, y: y - 70, say: DOOR_TOY_SAYS.river },
    ],
    beats: [
      {
        name: 'A the wander hall', x0: 0, x1: T.mouth,
        floors: [{ x0: 0, x1: T.width, y, style: 'moss_stone' }],
      },
      {
        name: 'B the door', x0: T.mouth, x1: T.tunnel,
        riverDoors: [{ x: T.mouth, floor: y, tunnel: T.tunnel, river: T.river }],
        dark: [{ x0: T.mouth, x1: T.tunnel, floor: y, glows: doorLineXs().map((x) => ({ x, y: DOOR_LINE_Y })) }],
      },
      { name: 'C the river', x0: T.tunnel, x1: T.width },
    ],
  };
}
