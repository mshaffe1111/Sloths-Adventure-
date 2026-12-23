/**
 * TWO IN ONE BASKET on toy rows (ENG-W6BASKET; basketRow.ts): `?fixture=lunch`, `?fixture=queue` (or after a #), in a DEV build and in Matt's test-link
 * build; the shipped game has none of it. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its ids. On 6-1's own look.
 *
 *   6-77 'basket'   a basket on a dock: step in, shuffle, bump down a ledge; one sleepy otter looks; two look by turns; then out, over a gap and into the
 *                   next one between two looks; another basket shuffles by, the other way
 *   6-78 'queue'    two wide stumps over gray and the otter who sits on one (6-1's: wide, for the toy is about him and not about hops); then the line of rafts, the spear eating its near end, and the lid that breaks
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { BASKET_CAUGHT, BASKET_IN, BASKET_LOOKED, SITTER_SEEN } from '../basketRow.ts';

export const LUNCH_TOY = '6-77', QUEUE_TOY = '6-78';
/** STAND-INS (the words are the lead's) */
export const BASKET_WORDS = {
  basket: { name: 'Two In One Basket', description: 'Be lunch. Be very still.' },
  queue: { name: 'The Lunch Line', description: 'Shuffle back before the spear!' },
  into: 'Into the basket! Quick!', walk: 'Shuffle along. Flick up to hop out.', still: 'My cheeks puff? Be STILL!', phew: 'He thinks we are lunch.', caught: 'He put us back. Wait till I puff!',
  out: 'Nobody looking? Hop out, over, and in again!', sat: 'He is sitting on your stump.', off: "This one's off.", line: 'It eats the front one. Shuffle along the line!',
} as const;
const LAND = 770, TOP = 812, BED = TOP + 260;

export const basketRow = (setting: Setting) => {
  const g = setting === 'easy' ? 96 : 112;
  // A the lesson: a dock, one sleepy otter; B two of them, a ledge down; C the gap, out and in again; the other basket
  const a = { x0: 760, x1: 1480, basket: 640, otter: [940, 1180, 1420] as const };
  const b = { x0: 2140, x1: 3080, basket: 2020, ledge: 2560, otters: [2300, 2620, 2930] as const };
  const c0 = 3760, gap = c0 + 420, c = { x0: c0, x1: c0 + 1160, basket: c0 - 120, gap: [gap, gap + g] as const, next: gap + g + 90, otters: [c0 + 150, c0 + 370, c0 + 700, c0 + 880, c0 + 1060] as const, low: LAND + 40 };
  return { g, a, b, c, width: c.x1 + 900 };
};
export function lunchToyLayout(setting: Setting): DirectLayout {
  const T = basketRow(setting), low = T.c.low, ground = (x0: number, x1: number, y = LAND): Floor => ({ x0, x1, y });
  return {
    width: T.width, height: 1400, spawn: { x: 170, floor: LAND }, exit: { x: T.width - 340, floor: low },
    beats: [
      {
        name: 'A the sleepy one', x0: 0, x1: 1800, floors: [ground(0, 1800)], flags: [{ x: 420, floor: LAND }],
        lunch: [{ x0: T.a.x0, x1: T.a.x1, floor: LAND, at: [T.a.basket], otters: T.a.otter.map((x, i) => (i === 0 ? { x, sleepy: true as const } : { x })) }],
        says: [
          { x: T.a.basket - 190, text: BASKET_WORDS.into, teach: true, does: 'hide', passX: T.a.x0 }, { x: T.a.basket - 60, text: BASKET_WORDS.still, teach: true, warn: true, does: 'still', on: BASKET_IN, passX: T.a.x1 + 40 },
          { x: T.a.basket - 60, text: BASKET_WORDS.phew, story: 'Pokey', on: BASKET_LOOKED, passX: T.a.x0 + 330 }, { x: T.a.basket - 60, text: BASKET_WORDS.caught, teach: true, on: BASKET_CAUGHT, passX: T.a.x1 + 40 },
        ],
      },
      {
        name: 'B two by turns', x0: 1800, x1: 3400, floors: [ground(1800, T.b.ledge), ground(T.b.ledge, 3400, low)], flags: [{ x: 1880, floor: LAND }],
        lunch: [{ x0: T.b.x0, x1: T.b.x1, floor: LAND, at: [T.b.basket], otters: T.b.otters.map((x) => ({ x, floor: x > T.b.ledge ? low : LAND })) }],
      },
      {
        name: 'C out and in again', x0: 3400, x1: T.width, floors: [ground(3400, T.c.gap[0], low), ground(T.c.gap[1], T.width, low)], flags: [{ x: 3480, floor: low }],
        water: [{ kind: 'gray', x0: T.c.gap[0], x1: T.c.gap[1], y: low + 42, bed: BED }],
        lunch: [{ x0: T.c.x0, x1: T.c.x1, floor: low, at: [T.c.basket, T.c.next], otters: T.c.otters.map((x) => ({ x })), passer: [T.c.x1 + 60, T.c.next + 210] }],
        says: [{ x: T.c.gap[0] - 210, text: BASKET_WORDS.out, teach: true, warn: true, does: 'over', passX: T.c.gap[1] + 20 }],
      },
    ],
  };
}

export const queueRow = (setting: Setting) => {
  const g = setting === 'easy' ? 60 : 66, s0 = 740, w = 260, roots = Array.from({ length: 2 }, (_, i) => ({ x0: s0 + g + i * (w + g), x1: s0 + (i + 1) * (w + g), up: 34 })), s1 = s0 + 2 * (w + g) + g;
  const dock = s1 + 640, pitch = 140, n = 7, q = { x0: dock, x1: dock + n * pitch, pitch, floor: LAND + 22 };
  return { g, s0, s1, roots, sit: { from: s0 + g + w + g / 2, stump: roots[1].x0 + 80 }, dock, q, basket: dock - 120, x0: dock - 10, x1: q.x1 + 420, breaks: q.x1 + 230, width: q.x1 + 1300 };
};
export function queueToyLayout(setting: Setting): DirectLayout {
  const T = queueRow(setting), low = T.q.floor;
  // (three on posts behind the line, two on the far bank)
  const otters = [...[0.9, 3.3, 5.7].map((k) => ({ x: Math.round(T.q.x0 + k * T.q.pitch), post: 62 })), { x: T.q.x1 + 90 }, { x: T.q.x1 + 330 }];
  return {
    width: T.width, height: 1400, spawn: { x: 170, floor: LAND }, exit: { x: T.width - 340, floor: low },
    beats: [
      {
        name: 'A the one who sits', x0: 0, x1: T.s1, floors: [{ x0: 0, x1: T.s0, y: LAND }], flags: [{ x: 420, floor: LAND }],
        water: [{ kind: 'gray', x0: T.s0, x1: T.s1, y: TOP, bed: BED, roots: T.roots }], sits: [T.sit],
        says: [{ x: T.s0 - 40, text: BASKET_WORDS.sat, story: 'Dot', on: SITTER_SEEN, passX: T.s1 + 40 }],
      },
      {
        name: 'B the lunch line', x0: T.s1, x1: T.width, floors: [{ x0: T.s1, x1: T.dock, y: LAND }, { x0: T.q.x1, x1: T.width, y: low }], flags: [{ x: T.s1 + 200, floor: LAND }],
        water: [{ kind: 'gray', x0: T.dock, x1: T.q.x1, y: TOP, bed: BED }],
        lunch: [{ x0: T.x0, x1: T.x1, floor: low, at: [[T.basket, LAND]], otters, queue: T.q, breaks: T.breaks, caughtSay: BASKET_WORDS.off }],
        says: [{ x: T.basket - 190, text: BASKET_WORDS.line, teach: true, warn: true, does: 'line', passX: T.q.x1 }],
      },
    ],
  };
}
export const LUNCH_TOYS: Array<readonly [string, (s: Setting) => DirectLayout]> = [[LUNCH_TOY, lunchToyLayout], [QUEUE_TOY, queueToyLayout]];
