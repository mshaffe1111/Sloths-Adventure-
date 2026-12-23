/**
 * THREE WHEELS, ANY ORDER, on a toy row (ENG-W6TIDE; wheels.ts, tide.ts, thornBed.ts): `?fixture=mill` (or after a #), in a DEV build and in Matt's
 * test-link build; the shipped game has none of it. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its ids. On 6-1's own look.
 *
 *   6-74 'mill'   a middle bank and three arms, each with a wheel at its end, each passable from the first moment, the hard way:
 *     up the left    ledges, to the HIGH wheel. It fills the cellar: hops over thorns become a swim
 *     down below     a cellar, thorns in its gaps, to the CELLAR wheel. It fills the reeds: long leaps become hops from raft to raft
 *     to the right   long leaps from post to post over the reeds, to the REED wheel. It starts the buckets: the climb becomes a ride
 *   each wheel clears a third of the gray pool at the end; clear to its bed he dives under its wall to the door
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const MILL_TOY = '6-74';
/** STAND-INS (the words are the lead's) */
export const MILL_WORDS = {
  mill: { name: 'Three Wheels', description: 'Turn all three. Any order.' },
  start: 'Three wheels. Which one first?',
  me: 'Oh. It was me.',
  pool: 'Still gray at the bottom. A wheel is missing.',
  dive: 'Clear to the bottom! Dive under!',
} as const;
export const MILL_WHEELS = ['high', 'cellar', 'reed'] as const;
export const MILL = {
  width: 6000, height: 2050, hub: 1200, spawn: 2150,
  slot: [1380, 1500], high: 620, highWheel: 1090,
  cellar: { x0: 1520, x1: 2860, floor: 1560, roof: 1350, bed: 1710, mark: 1380, wheel: 1592 },
  reeds: { x0: 3160, x1: 4060, bed: 1470, wheel: 4180 },
  pool: { x0: 4320, x1: 4800, bed: 1680, wall: 4540 }, tank: [5326, 5516, 1300],
} as const;
export function millToyLayout(setting: Setting): DirectLayout {
  const T = MILL, C = T.cellar, R = T.reeds, P = T.pool, H = T.hub, easy = setting === 'easy', gap = easy ? 86 : 100;
  // (the cellar: a pedestal for its wheel over the water's mark, three steps down, then stands with thorns between them)
  const pits = [1880, 2090, 2300], ends = [1770, ...pits.flatMap((x) => [x, x + gap]), 2760];
  const stands: Floor[] = [0, 2, 4, 6].map((i) => ({ x0: ends[i], x1: ends[i + 1], y: C.floor }));
  const ledges: Floor[] = Array.from({ length: 7 }, (_, i) => ({ x0: i % 2 ? 1770 : 1530, x1: (i % 2 ? 1770 : 1530) + (easy ? 210 : 190), y: H - 84 * (i + 1), thin: 30, boards: true as const }));
  const posts = [3350, 3610, 3870], pw = easy ? 90 : 70;
  const stair = (x: number, k: number, d: number): Floor => ({ x0: x, x1: x + 100, y: H + d * (k + 1) });
  return {
    deeds: true, width: T.width, height: T.height, spawn: { x: T.spawn, floor: H }, exit: { x: T.width - 200, floor: T.high },
    beats: [
      {
        name: 'A up the left', x0: 0, x1: 1500,
        floors: [{ x0: 900, x1: T.slot[0], y: T.high }, { x0: T.slot[0], x1: T.slot[1], y: H + 90 }, ...ledges],
        wheels: [{ id: 'high', x: T.highWheel, floor: T.high, pipe: [[T.highWheel + 20, T.high + 70], [T.highWheel + 20, 1500], [1460, 1500]], shows: { x: 2000, y: 1460 } }],
        buckets: [{ id: 'mill', wheel: 'reed', x: (T.slot[0] + T.slot[1]) / 2, w: 108, bottom: H + 86, top: T.high - 150 }],
      },
      {
        name: 'B the middle, and the cellar under it', x0: 1500, x1: 3060,
        floors: [
          { x0: 1500, x1: 1520, y: H }, { x0: 1520, x1: 1730, y: H, thin: 48, boards: true }, { x0: 1730, x1: 2660, y: H, thin: C.roof - H }, { x0: 2760, x1: 2950, y: H, thin: 28, boards: true },
          { x0: 1520, x1: 1670, y: C.mark + 30 }, { x0: 1670, x1: 1720, y: C.mark + 80 }, { x0: 1720, x1: 1770, y: C.mark + 130 }, ...stands,
          ...pits.map((x) => ({ x0: x, x1: x + gap, y: C.bed })),
          { x0: 2760, x1: 2860, y: H + 262 }, { x0: 2860, x1: 2960, y: H + 170 }, { x0: 2960, x1: 3060, y: H + 85 },
        ],
        flags: [{ x: 2300, floor: H }],
        thorns: pits.map((x) => ({ x0: x, x1: x + gap, floor: C.bed })),
        wheels: [{ id: 'cellar', x: C.wheel, floor: C.mark + 30, pipe: [[C.wheel, C.mark + 90], [C.wheel, 1800], [3500, 1800], [3500, R.bed + 40]], shows: { x: 3600, y: H + 60 }, then: { x: P.wall - 70, y: H + 150 } }],
        tides: [{ id: 'cellar', x0: C.x0, x1: C.x1, bed: C.bed, from: 'dry', fish: 3, moves: [{ when: { wheel: 'high' }, to: C.mark }] }],
        says: [{ x: T.spawn, text: MILL_WORDS.start, story: 'Pokey' }],
      },
      {
        name: 'C the reeds', x0: 3060, x1: P.x0,
        floors: [
          { x0: 3060, x1: R.x0, y: H }, { x0: R.x0 + 200, x1: R.x1 - 200, y: R.bed }, ...[0, 1].flatMap((k) => [stair(R.x0 + k * 100, k, 90), stair(R.x1 - (k + 1) * 100, k, 90)]),
          ...posts.map((x) => ({ x0: x, x1: x + pw, y: H, thin: 30, boards: true as const })), { x0: R.x1, x1: P.x0, y: H },
        ],
        wheels: [{ id: 'reed', x: R.wheel, floor: H, pipe: [[R.wheel, H + 80], [R.wheel, 1900], [1440, 1900], [1440, H + 140]], shows: { x: 1440, y: 980 } }],
        tides: [{
          id: 'reeds', x0: R.x0, x1: R.x1, bed: R.bed, from: 'dry', fish: 3, moves: [{ when: { wheel: 'cellar' }, to: H + 16, gush: { x: R.x0, y: H + 130, dir: 1 } }],
          floats: [{ kind: 'raft', x: 3440, w: 120, on: R.bed }, { kind: 'raft', x: 3700, w: 120, on: R.bed }],
        }],
      },
      {
        name: 'D the pool that clears by thirds', x0: P.x0, x1: 5300,
        floors: [{ x0: P.x0, x1: P.x1, y: P.bed }, { x0: P.wall, x1: P.wall + 100, y: H - 200, thin: P.bed - 130 - (H - 200) }, { x0: P.x1, x1: 5300, y: H }],
        flags: [{ x: R.x1 + 60, floor: H }],
        tides: [{
          id: 'pool', x0: P.x0, x1: P.x1, bed: P.bed, from: H + 16, gray: true, fish: 3,
          moves: [{ when: { wheels: [...MILL_WHEELS], n: 1 }, clear: H + 170 }, { when: { wheels: [...MILL_WHEELS], n: 2 }, clear: H + 320 }, { when: { wheels: [...MILL_WHEELS], n: 3 }, clear: 'bed' }],
        }],
        says: [{ x: R.wheel + 60, text: MILL_WORDS.dive, teach: true, warn: true, does: 'dive', on: 'tide:pool:2:rest', passX: P.x1 + 20 }],
      },
      {
        name: 'E the raft in its tank', x0: 5300, x1: T.width,
        floors: [{ x0: 5300, x1: T.tank[1] + 26, y: T.tank[2] }, { x0: T.tank[1] + 26, x1: T.width, y: T.high }],
        flags: [{ x: 5120, floor: H }],
        tanks: [{ id: 'lock', wheel: 'reed', x0: T.tank[0], x1: T.tank[1], low: H, high: T.high, door: -1 }],
      },
    ],
  };
}
export const MILL_TOYS: Array<readonly [string, (s: Setting) => DirectLayout]> = [[MILL_TOY, millToyLayout]];
