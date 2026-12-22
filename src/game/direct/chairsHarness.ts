/**
 * THE POLITE CHAIRS on toy rows (ENG-W5C; 5-2's pieces; w5Chairs.ts, run by w5ChairsPlay.ts, laid by lay.ts Beat.chairs / Beat.dining /
 * Beat.cushions): DEV only, in no world's list. Toy HARNESSES (generalitycheck.ts exempts *Harness.ts): they name their ids. On World 5's
 * own config (5-1's look). `window.__play('5-60')` or `?fixture=chair`:
 *
 *   5-60 `chair`    one chair beside a long flat: walk by and it bows, dawdle and it creeps up; then one on the road, its seat toward him
 *   5-61 `chairs`   three in a row, one beat; then a sparkling stump on a chair's stretch (still and looking, both at once)
 *   5-62 `dining`   the dining room: tabletops and wooden backs at three heights, a soft seat between two backs, petals along the backs
 *   5-63 `cushion`  a cushion bounce over a teaching pool, one over a pond with a chair waiting on the far bank, the napkin's card
 *   5-64 `ladder`   a ledge out of reach and one chair: let it follow him there, and its wooden back is the step
 *
 * Read by w5Chairs*.test.ts and tools/engine/w5ctoybar.ts.
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { DINING } from '../w5Chairs.ts';

export const CHAIR_TOY = '5-60', CHAIRS_TOY = '5-61', DINING_TOY = '5-62', CUSHION_TOY = '5-63', LADDER_TOY = '5-64', CARRY_TOY = '5-65', LIP_TOY = '5-66';
const F = 900;
const bark = (x0: number, x1: number, y = F): Floor => ({ x0, x1, y, style: 'moss_stone' });

export const CHAIR_ROW = { width: 4400, spawn: 160, exit: 4150, walk: { x0: 900, x1: 2100, at: 1100 }, road: { x0: 2800, x1: 3500, at: 3150 } } as const;
export function chairToyLayout(_s: Setting): DirectLayout {
  const T = CHAIR_ROW;
  return {
    width: T.width, height: 1300, spawn: { x: T.spawn, floor: F }, exit: { x: T.exit, floor: F },
    beats: [
      { name: 'A one chair', x0: 0, x1: 2300, floors: [bark(0, 2300)], chairs: [{ x0: T.walk.x0, x1: T.walk.x1, floor: F, at: [T.walk.at], id: 'one' }] },
      { name: 'B on the road', x0: 2300, x1: 3700, floors: [bark(2300, 3700)], flags: [{ x: 2450, floor: F }], chairs: [{ x0: T.road.x0, x1: T.road.x1, floor: F, at: [T.road.at], lane: 'left', id: 'road' }] },
      { name: 'C home', x0: 3700, x1: T.width, floors: [bark(3700, T.width)] },
    ],
  };
}

export const CHAIRS_ROW = { width: 5000, spawn: 160, exit: 4750, three: { x0: 800, x1: 2500, at: [1300, 1450, 1600] }, stump: { x0: 3000, x1: 4200, at: 3120, x: 3700 } } as const;
export function chairsToyLayout(_s: Setting): DirectLayout {
  const T = CHAIRS_ROW;
  return {
    width: T.width, height: 1300, spawn: { x: T.spawn, floor: F }, exit: { x: T.exit, floor: F },
    beats: [
      { name: 'A three in a row', x0: 0, x1: 2700, floors: [bark(0, 2700)], chairs: [{ x0: T.three.x0, x1: T.three.x1, floor: F, at: [...T.three.at], id: 'three' }] },
      { name: 'B the stump and the chair', x0: 2700, x1: 4400, floors: [bark(2700, 4400)], flags: [{ x: 2800, floor: F }], chairs: [{ x0: T.stump.x0, x1: T.stump.x1, floor: F, at: [T.stump.at], id: 'stump' }], stumps: [{ x: T.stump.x, floor: F }] },
      { name: 'C home', x0: 4400, x1: T.width, floors: [bark(4400, T.width)] },
    ],
  };
}

const B = DINING.backW, Q = DINING.seatW;
/** two wooden backs with a trap seat between them, the first back's middle at x */
const pair = (x: number, t1: 1 | 2 | 3, t2: 1 | 2 | 3) => [{ kind: 'back', x, floor: F, tier: t1 }, { kind: 'seat', x: x + (B + Q) / 2, floor: F }, { kind: 'back', x: x + B + Q, floor: F, tier: t2 }] as const;
export const DINING_ROW = { width: 3600, spawn: 160, exit: 3350, tables: [[800, 1080, 1], [1420, 1660, 2], [1940, 2280, 1]] as const, pairs: [[1160, 2, 2], [1740, 3, 3], [2380, 2, 1]] as const } as const;
export function diningToyLayout(_s: Setting): DirectLayout {
  const T = DINING_ROW;
  return {
    width: T.width, height: 1300, spawn: { x: T.spawn, floor: F }, exit: { x: T.exit, floor: F },
    beats: [
      {
        name: 'A the dining room', x0: 0, x1: 2700, floors: [bark(0, 2700)],
        dining: [...T.tables.map(([x0, x1, tier]) => ({ kind: 'table' as const, x0, x1, floor: F, tier })), ...T.pairs.flatMap(([x, a, b]) => [...pair(x, a, b)])],
        petals: T.pairs.map(([x, a]) => ({ x, floor: F - DINING.tops[a - 1], n: 2, apart: B + Q })),
      },
      { name: 'B home', x0: 2700, x1: T.width, floors: [bark(2700, T.width)], flags: [{ x: 2850, floor: F }] },
    ],
  };
}

export const CUSHION_ROW = { width: 5000, spawn: 160, exit: 4750, water: 990, pool: { x0: 900, x1: 1280 }, pond: { x0: 2000, x1: 2380 }, up: 30, far: { x0: 2700, x1: 3300, at: 3000 }, card: { x0: 3900, x1: 4300, at: 4200 }, words: 'The cakes are fresh.' } as const;
export function cushionToyLayout(_s: Setting): DirectLayout {
  const T = CUSHION_ROW;
  const mid = (g: { x0: number; x1: number }) => (g.x0 + g.x1) / 2;
  return {
    width: T.width, height: 1300, spawn: { x: T.spawn, floor: F }, exit: { x: T.exit, floor: F }, waterY: T.water,
    beats: [
      { name: 'A the bank', x0: 0, x1: T.pool.x0, floors: [bark(0, T.pool.x0)] },
      { name: 'B the teaching pool', x0: T.pool.x0, x1: T.pool.x1, cushions: [{ x: mid(T.pool), y: F + T.up }], softWater: [{ x0: T.pool.x0, x1: T.pool.x1, back: { x: T.pool.x0 - 80, floor: F } }] },
      { name: 'C between', x0: T.pool.x1, x1: T.pond.x0, floors: [bark(T.pool.x1, T.pond.x0)], flags: [{ x: 1750, floor: F }] },
      { name: 'D the pond', x0: T.pond.x0, x1: T.pond.x1, cushions: [{ x: mid(T.pond), y: F + T.up }] },
      { name: 'E one waiting', x0: T.pond.x1, x1: 3600, floors: [bark(T.pond.x1, 3600)], chairs: [{ x0: T.far.x0, x1: T.far.x1, floor: F, at: [T.far.at], id: 'far' }] },
      { name: 'F the napkin', x0: 3600, x1: T.width, floors: [bark(3600, T.width)], flags: [{ x: 3650, floor: F }], chairs: [{ x0: T.card.x0, x1: T.card.x1, floor: F, at: [T.card.at], card: T.words, id: 'napkin' }] },
    ],
  };
}

export const LADDER_ROW = { width: 3400, spawn: 160, exit: 3150, face: 2000, up: { normal: 220, easy: 170 }, x0: 900, at: 1100, say: 'Don\'t look at it. Let it come.', thanks: 'Thank you. I\'ll stand.' } as const;
export function ladderToyLayout(s: Setting, up: number = LADDER_ROW.up[s], at: number = LADDER_ROW.at): DirectLayout {
  const T = LADDER_ROW, top = 1100 - up;
  return {
    width: T.width, height: 1500, spawn: { x: T.spawn, floor: 1100 }, exit: { x: T.exit, floor: top },
    beats: [
      {
        name: 'A bring a chair', x0: 0, x1: T.face, floors: [bark(0, T.face, 1100)], flags: [{ x: 500, floor: 1100 }],
        chairs: [{ x0: T.x0, x1: T.face - 64, floor: 1100, at: [at], ladder: { x: T.face, floor: top, say: T.say, thanks: T.thanks }, id: 'ladder' }],
      },
      { name: 'B home', x0: T.face, x1: T.width, floors: [bark(T.face, T.width, top)], flags: [{ x: T.face + 300, floor: top }] },
    ],
  };
}

/** the chair that carries him back: a long stretch, its chair far from where it catches him */
export const CARRY_ROW = { width: 3600, spawn: 160, exit: 3350, x0: 900, x1: 2500, at: 1100 } as const;
export function carryToyLayout(_s: Setting): DirectLayout {
  const T = CARRY_ROW;
  return {
    width: T.width, height: 1300, spawn: { x: T.spawn, floor: F }, exit: { x: T.exit, floor: F },
    beats: [
      { name: 'A it takes him back', x0: 0, x1: 2700, floors: [bark(0, 2700)], flags: [{ x: 500, floor: F }], chairs: [{ x0: T.x0, x1: T.x1, floor: F, at: [T.at], carry: true, id: 'carry' }] },
      { name: 'B home', x0: 2700, x1: T.width, floors: [bark(2700, T.width)] },
    ],
  };
}

/** bring a chair (5-64's ledge), and a second chair up on the ledge that only his eyes keep from the edge; `gap`: how far its front starts from it */
export const LIP_ROW = { gap: 110, x1: 2600 } as const;
export function lipToyLayout(s: Setting, gap: number = LIP_ROW.gap, at?: number): DirectLayout {
  const l = ladderToyLayout(s, undefined, at), T = LADDER_ROW, top = 1100 - T.up[s];
  return { ...l, beats: l.beats.map((b, i) => (i ? { ...b, flags: [{ x: 2800, floor: top }], chairs: [{ x0: T.face, x1: LIP_ROW.x1, floor: top, at: [T.face + 39 + gap], lane: 'left' as const, lip: true as const, id: 'lip' }] } : b)) };
}
