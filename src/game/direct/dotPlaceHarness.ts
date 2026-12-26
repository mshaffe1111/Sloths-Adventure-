/**
 * DOT'S PLACE AND THE JACKFRUIT on a toy row (ENG-W6MUD; dotPlace.ts, jackfruit.ts): `?fixture=dotplace` (or after a #), in a DEV build and in Matt's
 * test-link build; the shipped game has none of it. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its ids. On 6-1's own look.
 *
 *   6-91 'dot's place'   nine feet back; at his ear, a springy root with a jackfruit on it; she goes first, root by root over gray, and on the last
 *                        one she does not fly on; then she is gone; and the jackfruit comes down. The lunch bell, far off: near the start, with the
 *                        birds gone quiet, and again after the fruit. Then a pool: she keeps dry over him, flies over a low root (at tall rock, dotPlace.test.ts, she waits). And by the
 *                        door she sits, asleep; he comes up to her and she wakes
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { DOT_WAKES, NEAR } from '../dotPlace.ts';
import { BELL_RANG } from '../lunchBell.ts';
import { JACK_DOWN, JACK_UP } from '../jackfruit.ts';

export const DOT_PLACE_TOY = '6-91';
/** STAND-INS (the words are the lead's) */
export const DOT_PLACE_WORDS = {
  dot: { name: 'Nine Feet', description: 'Jump to Dot.' },
  up: "It isn't coming down.",
  first: 'Follow me! Root to root!',
  woke: "I wasn't asleep.",
} as const;
const LAND = 770, TOP = LAND + 14;
export const dotPlaceRow = (setting: Setting, rockUp = 22) => {
  const g = setting === 'easy' ? 76 : 90, w = 150, x0 = 2300, ups = [22, 54, 30, 62, 26];
  const roots = ups.map((up, i) => ({ x0: x0 + g + i * (w + g), x1: x0 + (i + 1) * (w + g), up }));
  const x1 = roots[roots.length - 1].x1 + g;
  return { g, roots, gray: { x0, x1 }, ear: 1000, jackUp: 1500, first: 2060, spots: [...roots.map((r) => ({ x: r.x0 + w / 2, floor: TOP - r.up })), { x: x1 + 90, floor: LAND }], gone: x1 + 420, jackDown: x1 + 1000,
    pool: { x0: x1 + 1900, x1: x1 + 3100 }, rock: { x0: x1 + 2420, x1: x1 + 2640, up: rockUp, foot: TOP + 60 }, seat: { x: x1 + 3640, floor: LAND - 150 }, width: x1 + 4200 };
};
/** `rockUp`: how far the root in the pool stands over the water (dotPlace.test.ts lays a tall one, that she waits at) */
export function dotPlaceToyLayout(setting: Setting, rockUp = 22): DirectLayout {
  const tall = rockUp > 30, T = dotPlaceRow(setting, rockUp), ground = (x0: number, x1: number): Floor => ({ x0, x1, y: LAND });
  return {
    width: T.width, height: 1400, spawn: { x: 170, floor: LAND }, exit: { x: T.width - 320, floor: LAND },
    beats: [
      {
        name: 'A nine feet', x0: 0, x1: T.ear, floors: [ground(0, T.gray.x0), { x0: 620, x1: 800, y: LAND - 84, style: 'log', thin: 30 }],
        dot: [{ x0: 0, x1: T.ear, near: NEAR.feet }], bell: { x: 420, side: 1, birds: true },
      },
      {
        name: 'B at his ear', x0: T.ear, x1: T.first, floors: [],
        dot: [{ x0: T.ear, x1: T.first, near: NEAR.ear }],
        jackfruit: [{ x: T.jackUp, floor: LAND, way: 'up' }],
        says: [{ x: T.jackUp - 40, text: DOT_PLACE_WORDS.up, on: JACK_UP, passX: T.jackUp + 420 }],
      },
      {
        name: 'C she goes first', x0: T.first, x1: T.gone, floors: [ground(T.gray.x1, T.pool.x0)], flags: [{ x: T.first + 60, floor: LAND }],
        water: [{ kind: 'gray', x0: T.gray.x0, x1: T.gray.x1, y: TOP, bed: TOP + 240, roots: T.roots }],
        dot: [{ x0: T.first, x1: T.gone, first: [{ x: T.gray.x0 - 40, floor: LAND }, ...T.spots] }],
      },
      {
        name: 'D gone, and it comes down', x0: T.gone, x1: T.pool.x0 - 360, floors: [], flags: [{ x: T.gone + 200, floor: LAND }],
        dot: [{ x0: T.gone, x1: T.pool.x0 - 360, near: 'gone' }],
        jackfruit: [{ x: T.jackDown, floor: LAND, way: 'down' }], bell: { x: T.jackDown - 300, on: JACK_DOWN, after: 1.5 },
      },
      {
        name: 'E over the water', x0: T.pool.x0 - 360, x1: T.pool.x1 + 60, floors: [{ x0: T.pool.x0, x1: T.pool.x1, y: TOP + 280 }, ground(T.pool.x1, T.width), ...(tall ? [{ x0: T.rock.x0, x1: T.rock.x1, y: TOP - T.rock.up, thin: T.rock.foot - TOP + T.rock.up }] : [])],
        flags: [{ x: T.pool.x0 - 200, floor: LAND }],
        water: [{ kind: 'clear', x0: T.pool.x0, x1: T.pool.x1, y: TOP, bed: TOP + 280, ...(tall ? {} : { roots: [{ x0: T.rock.x0, x1: T.rock.x1, up: T.rock.up }] }) }],
        dot: [{ x0: T.pool.x0 - 360, x1: T.pool.x1 + 60, near: NEAR.ear }],
      },
      {
        name: 'F asleep by the door', x0: T.pool.x1 + 60, x1: T.width, floors: [{ x0: T.seat.x - 80, x1: T.seat.x + 80, y: T.seat.floor, style: 'log', thin: 30 }],
        dot: [{ x0: T.pool.x1 + 60, x1: T.width, sits: T.seat, sleeps: BELL_RANG }],
        says: [{ x: T.pool.x1 + 60, text: DOT_PLACE_WORDS.woke, story: 'Dot', on: DOT_WAKES }],
      },
    ],
  };
}
export const DOT_PLACE_TOYS: Array<readonly [string, (s: Setting) => DirectLayout]> = [[DOT_PLACE_TOY, dotPlaceToyLayout]];
