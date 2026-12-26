/**
 * TWO IN ONE BASKET on toy rows (ENG-W6BASKET; basketRow.ts): `?fixture=lunch`, `?fixture=queue` (or after a #), in a DEV build and in Matt's test-link
 * build; the shipped game has none of it. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its ids. On 6-1's own look.
 *
 *   6-77 'basket'   a basket on a dock: step in, shuffle, bump down a ledge; one sleepy otter looks; two look by turns; then out, over a gap and into the
 *                   next one between two looks; another basket shuffles by, the other way
 *   6-78 'queue'    two wide stumps over gray and the otter who sits on one (6-1's: wide, for the toy is about him and not about hops); then the line of rafts, the spear eating its near end, and the lid that breaks
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { BASKET_CAUGHT, BASKET_IN, BASKET_LOOKED, BASKET_ROLLED, SITTER_SEEN } from '../basketRow.ts';

export const LUNCH_TOY = '6-77', QUEUE_TOY = '6-78', CRUX_TOY = '6-85', TRICKS_TOY = '6-86';
/** STAND-INS (the words are the lead's) */
export const BASKET_WORDS = {
  tricks: { name: 'Baskets With Tricks', description: 'Not the same again' },
  basket: { name: 'Two In One Basket', description: 'Be lunch. Be very still.' },
  queue: { name: 'The Lunch Line', description: 'Shuffle back before the spear!' },
  crux: { name: 'The Front One', description: 'It eats the one ahead. Go up!' },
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
        lunch: [{ x0: T.c.x0, x1: T.c.x1, floor: low, at: [T.c.basket, T.c.next], otters: T.c.otters.map((x) => ({ x })), passer: [T.c.x1 + 60, T.c.next + 210], blind: true }],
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
/** the crux of 6-5 (DIRECT-65, the lead): the spear takes the front basket, the one ahead, and the line carries him to it; the way on is up, over a bough */
export const cruxRow = (_setting: Setting) => {
  const dock = 900, pitch = 130, n = 8, q = { x0: dock, x1: dock + n * pitch, pitch, floor: LAND + 22, eats: 'far' as const };
  const bough = { x0: q.x0 + 4.4 * pitch, x1: q.x1 - 160, up: 146 };
  return { q, bough, basket: dock - 110, over: Math.round(bough.x0) + 90, next: q.x1 + 110, breaks: q.x1 + 420, x1: q.x1 + 560, width: q.x1 + 1400 };
};
export function cruxToyLayout(setting: Setting): DirectLayout {
  const T = cruxRow(setting), low = T.q.floor;
  return {
    width: T.width, height: 1400, spawn: { x: 170, floor: LAND }, exit: { x: T.width - 340, floor: low },
    beats: [{
      name: 'the front one', x0: 0, x1: T.width, flags: [{ x: 420, floor: LAND }],
      floors: [{ x0: 0, x1: T.q.x0, y: LAND }, { x0: T.q.x1, x1: T.width, y: low }, { x0: T.bough.x0, x1: T.bough.x1, y: low - T.bough.up, thin: 26, style: 'branch', hung: 'board' }],
      water: [{ kind: 'gray', x0: T.q.x0, x1: T.q.x1, y: TOP, bed: BED }],
      lunch: [{ x0: T.q.x0 - 10, x1: T.x1, floor: low, at: [[T.basket, LAND], [T.over, low - T.bough.up], [T.next, low]], queue: T.q, breaks: T.breaks, otters: [...[1.2, 3.9, 6.7].map((k) => ({ x: Math.round(T.q.x0 + k * T.q.pitch), post: 62 })), { x: T.q.x1 + 170 }, { x: T.q.x1 + 440 }] }],
    }],
  };
}
/** 6-86 'tricks': not the same hide again. A: one light that shines one way; B: two of them that cross and part; C: the raft that drifts; D: the roll down a stair to an otter's nose, and from there on she cannot look; E: somebody hides his lunch in it */
export const tricksRow = (_setting: Setting) => {
  const a = { x0: 760, x1: 1420, otters: [1100] as const }, b = { x0: 2080, x1: 3080, otters: [2420, 2770] as const };
  const x0 = b.x1 + 760, c = { x0, x1: x0 + 960, otters: [x0 + 330, x0 + 640] as const, floor: LAND };
  const lip = c.x1 + 700, step = 116, down = [36, 74, 110, 146], stop = lip + down.length * step + 90, d = { hill: c.x1 + 260, up: 176, lip, step, down, stop, otters: [lip + 170, lip + 420, stop + 145] as const, x0: lip - 20, x1: stop + 60 };
  const w = stop + 900, g = { x0: w, x1: w + 360, basket: w - 90, otters: [w + 250, w] as const };
  // F: the one light over pillars in gray; G: somebody asleep, a petal on his nose
  const f0 = g.x1 + 500, m = f0 + 270, f = { x0: f0, x1: m + 270, otter: m, tops: [[m - 212, m - 112, 0], [m - 60, m + 60, 0], [m + 116, m + 210, 34]] as const }, nap = f.x1 + 620;
  return { a, b, c, reach: 260, hold: 1.5, d, e: g, f, nap, width: nap + 700 };
};
export function tricksToyLayout(setting: Setting): DirectLayout {
  const T = tricksRow(setting);
  return {
    width: T.width, height: 1400, spawn: { x: 170, floor: LAND }, exit: { x: T.width - 340, floor: LAND },
    beats: [
      { name: 'A one light', x0: 0, x1: 1700, floors: [{ x0: 0, x1: 1700, y: LAND }], flags: [{ x: 420, floor: LAND }], lunch: [{ x0: T.a.x0, x1: T.a.x1, floor: LAND, otters: T.a.otters.map((x) => ({ x })), at: [], sweep: { reach: T.reach, hold: T.hold } }] },
      { name: 'B two lights', x0: 1700, x1: T.b.x1 + 260, floors: [{ x0: 1700, x1: T.b.x1 + 260, y: LAND }], flags: [{ x: 1800, floor: LAND }], lunch: [{ x0: T.b.x0, x1: T.b.x1, floor: LAND, otters: T.b.otters.map((x) => ({ x })), at: [], sweep: { reach: T.reach, hold: T.hold, first: [-1, 1], late: [0, 0.5] } }] },
      {
        name: 'C the raft', x0: T.b.x1 + 260, x1: T.d.hill, floors: [{ x0: T.b.x1 + 260, x1: T.c.x0, y: LAND }, { x0: T.c.x1, x1: T.d.hill, y: LAND }], flags: [{ x: T.b.x1 + 400, floor: LAND }],
        water: [{ kind: 'gray', x0: T.c.x0, x1: T.c.x1, y: LAND + 28, bed: BED }],
        lunch: [{ x0: T.c.x0 + 130, x1: T.c.otters[1] + 200, floor: LAND, at: [], otters: T.c.otters.map((x) => ({ x, post: 62 })), drift: { x0: T.c.x0, x1: T.c.x1, floor: LAND } }],
      },
      {
        name: 'D the roll', x0: T.d.hill, x1: T.d.stop + 420, flags: [{ x: T.d.stop + 300, floor: LAND }],
        floors: [{ x0: T.d.hill, x1: T.d.hill + 150, y: LAND - 88 }, { x0: T.d.hill + 150, x1: T.d.lip, y: LAND - T.d.up }, ...T.d.down.map((q, i) => ({ x0: T.d.lip + i * T.d.step, x1: T.d.lip + (i + 1) * T.d.step, y: LAND - T.d.up + q })), { x0: T.d.lip + T.d.down.length * T.d.step, x1: T.d.stop + 420, y: LAND }],
        lunch: [{ x0: T.d.x0, x1: T.d.x1, floor: LAND - 80, at: [[T.d.lip - 130, LAND - T.d.up]], otters: [{ x: T.d.otters[0], floor: LAND - T.d.up + T.d.down[1] }, { x: T.d.otters[1], floor: LAND - T.d.up + T.d.down[3] }, { x: T.d.otters[2], floor: LAND }], roll: { from: T.d.lip, to: T.d.stop, otter: 2 }, blind: BASKET_ROLLED }],
      },
      { name: 'E somebody\'s lunch', x0: T.d.stop + 420, x1: T.f.x0, floors: [{ x0: T.d.stop + 420, x1: T.f.x0, y: LAND }], flags: [{ x: T.d.stop + 520, floor: LAND }], lunch: [{ x0: T.e.x0, x1: T.e.x1, floor: LAND, at: [T.e.basket], otters: T.e.otters.map((x) => ({ x })), gift: 0 }] },
      {
        name: 'F the light on pillars', x0: T.f.x0, x1: T.f.x1, water: [{ kind: 'gray', x0: T.f.x0, x1: T.f.x1, y: LAND + 84, bed: BED }], flags: [{ x: T.f.x0 - 120, floor: LAND }],
        floors: T.f.tops.map(([x0, x1, up]) => ({ x0, x1, y: LAND - up })), lunch: [{ x0: T.f.otter - 300, x1: T.f.otter + 268, floor: LAND, at: [], otters: [{ x: T.f.otter }], sweep: { reach: T.reach, hold: T.hold } }],
      },
      { name: 'G asleep', x0: T.f.x1, x1: T.width, floors: [{ x0: T.f.x1, x1: T.width, y: LAND }], flags: [{ x: T.f.x1 + 80, floor: LAND }], naps: [{ x: T.nap, floor: LAND, petal: true }] },
    ],
  };
}
export const LUNCH_TOYS: Array<readonly [string, (s: Setting) => DirectLayout]> = [[LUNCH_TOY, lunchToyLayout], [QUEUE_TOY, queueToyLayout], [CRUX_TOY, cruxToyLayout], [TRICKS_TOY, tricksToyLayout], ['6-87', (s) => dashToyLayout(s)]];

/** 6-87 'dash': THE LONG RUN: a basket, a lip, two small roots over gray, and the next basket 680 px on (Easy: one more on the middle root) */
export const DASH_TOY = '6-87';
export const DASH_AT = { lip: 1000, next: 1680, first: 760, mid: 1360 } as const;
export function dashToyLayout(setting: Setting): DirectLayout {
  const D = DASH_AT, tops = [[1100, 1200, 0], [1304, 1420, 0]] as const;
  return {
    width: 2900, height: 1400, spawn: { x: 170, floor: LAND }, exit: { x: 2600, floor: LAND },
    beats: [{
      name: 'the long run', x0: 0, x1: 2900, floors: [{ x0: 0, x1: D.lip, y: LAND }, ...tops.map(([x0, x1, up]) => ({ x0, x1, y: LAND - up })), { x0: 1520, x1: 2900, y: LAND }], flags: [{ x: 420, floor: LAND }],
      water: [{ kind: 'gray', x0: D.lip, x1: 1520, y: LAND + 84, bed: BED }],
      lunch: [{ x0: D.first + 40, x1: 2200, floor: LAND, ...(setting === 'easy' ? {} : { free: 2.2 }), dash: true, at: [D.first, ...(setting === 'easy' ? [D.mid] : []), D.next], otters: [{ x: 900 }, { x: 1150 }, { x: 1540 }, { x: 1900 }, { x: 2050 }] }],
    }],
  };
}
