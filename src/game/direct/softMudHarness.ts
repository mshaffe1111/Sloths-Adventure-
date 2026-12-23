/**
 * SOFT MUD on a toy row (ENG-W6MUD; softMud.ts): `?fixture=softmud` (or after a #), in a DEV build and in Matt's test-link build; the shipped game has
 * none of it. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its ids. On 6-1's own look.
 *
 *   6-90 'soft mud'   a wall of it under a rock, a petal showing in it: push, and keep on; a mound, somebody cross in it; a plug in the floor: stand
 *                     on it and hold down; a wall with a packed lunch; and past a flag a wall with a spoon, then gray to hop: a miss, and the hole
 *                     he dug is still there
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { NEAR } from '../dotPlace.ts';
import { mudDigging, mudFound, mudOpen } from '../softMud.ts';

export const SOFT_MUD_TOY = '6-90';
/** STAND-INS (the words are the lead's) */
export const SOFT_MUD_WORDS = {
  mud: { name: 'Soft Mud', description: 'Round and wet? Push!' },
  push: "That's mud, not a wall. Dig!",
  down: 'Soft under you. Hold down and dig!',
  crab: 'Somebody was in there.',
  lunch: 'Somebody hid their lunch!',
} as const;

const LAND = 770, LOW = 1120, HIGH = 1500;
/** the toy's places: what the tests and the stills stand him at */
export const SOFT_MUD_ROW = {
  land: LAND, low: LOW, width: 5400,
  first: { x0: 800, x1: 900, top: 610 }, mound: { x0: 1420, x1: 1540, top: 684 }, plug: { x0: 2470, x1: 2590, under: 840 },
  lunch: { x0: 3500, x1: 3590, top: 960 }, spoon: { x0: 4120, x1: 4210, top: 960 }, gray: { x0: 4560, x1: 4624 }, table: { x: 4420, floor: LOW, top: 0 },
} as const;
/** a rock over a way: its foot is the roof of the hole */
const rock = (x0: number, x1: number, y: number, foot: number): Floor => ({ x0, x1, y, thin: foot - y });

export function softMudToyLayout(_setting: Setting): DirectLayout {
  const T = SOFT_MUD_ROW, TOP = LOW + 14;
  return {
    deeds: true, width: T.width, height: HIGH, spawn: { x: 170, floor: LAND }, exit: { x: 5080, floor: LOW },
    beats: [
      {
        name: 'A the wall', x0: 0, x1: 1200, floors: [{ x0: 0, x1: 2200, y: LAND }, rock(720, 1000, 330, T.first.top)], flags: [{ x: 420, floor: LAND }],
        dot: [{ x0: 0, x1: 1200, near: NEAR.feet }], prints: [{ x0: 0, x1: T.width }],
        digs: [{ id: 'first', kind: 'wall', ...pick(T.first), floor: LAND, holds: 'petal' }],
        says: [{ x: T.first.x0 - 480, beforeX: T.first.x0, passX: T.first.x1 + 30, text: SOFT_MUD_WORDS.push, teach: true, warn: true, unless: mudDigging('first') }],
      },
      {
        name: 'B the mound', x0: 1200, x1: 2000, floors: [],
        digs: [{ id: 'cross', kind: 'mound', ...pick(T.mound), floor: LAND, holds: 'crab' }],
        says: [{ x: T.mound.x0 - 60, text: SOFT_MUD_WORDS.crab, story: 'Pokey', on: mudOpen('cross') }],
      },
      {
        name: 'C the plug', x0: 2000, x1: 3200,
        floors: [rock(2200, T.plug.x0, LAND, T.plug.under), rock(T.plug.x1, 2900, LAND, T.plug.under), rock(2900, 3120, 380, T.plug.under), { x0: 2200, x1: T.gray.x0, y: LOW }],
        flags: [{ x: 2100, floor: LAND }],
        digs: [{ id: 'floor', kind: 'plug', x0: T.plug.x0, x1: T.plug.x1, top: LAND, floor: T.plug.under }],
        says: [{ x: T.plug.x0 - 420, beforeX: T.plug.x1, passX: T.plug.x1 + 160, text: SOFT_MUD_WORDS.down, teach: true, warn: true, unless: mudDigging('floor') }],
      },
      {
        name: 'D the lunch', x0: 3200, x1: 3800, floors: [rock(3440, 3680, 700, T.lunch.top)],
        digs: [{ id: 'lunch', kind: 'wall', ...pick(T.lunch), floor: LOW, holds: 'lunch' }],
        says: [{ x: T.lunch.x0 - 80, text: SOFT_MUD_WORDS.lunch, story: 'Pokey', on: mudFound('lunch') }],
      },
      {
        name: 'E still open', x0: 3800, x1: T.width, floors: [rock(4060, 4280, 700, T.spoon.top), { x0: T.gray.x1, x1: T.width, y: LOW }], flags: [{ x: 3900, floor: LOW }],
        digs: [{ id: 'spoon', kind: 'wall', ...pick(T.spoon), floor: LOW, holds: 'spoon', lies: T.table }],
        water: [{ kind: 'gray', x0: T.gray.x0, x1: T.gray.x1, y: TOP, bed: TOP + 240 }],
      },
    ],
  };
}
const pick = (q: { x0: number; x1: number; top: number }) => ({ x0: q.x0, x1: q.x1, top: q.top });
export const SOFT_MUD_TOYS: Array<readonly [string, (s: Setting) => DirectLayout]> = [[SOFT_MUD_TOY, softMudToyLayout]];
