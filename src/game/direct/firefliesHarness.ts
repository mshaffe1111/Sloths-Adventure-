/**
 * FIREFLIES AND THE POD-LANTERNS on toy rows (ENG-W6LIGHTS; fireflies.ts): `?fixture=fireflies` (or after a #), in a DEV build and in Matt's
 * test-link build; the shipped game has none of it. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its ids. On 6-6's own look.
 *
 *   6-79 'the gray toy'  NO WORDS AT ALL: two bunches over dry ground; a pod-lantern at the lip of gray too wide to jump; a second, a root half way;
 *                        a third hung back from the lip, so he has to look round for it; then LET GO: roots a firefly fits through and a sloth
 *                        does not, a climb round in the dark, one small warm circle under him, and he drops
 *   6-80 'the rest'      a bunch over water: he swims under it; one low on the water: he dives; Flicker's lantern on a pod boat across a wide pool,
 *                        three bunches on its way that take a step each off its circle; then Flicker first, root by root, over gray; then the gap
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const GLOW_TOY = '6-79', REST_TOY = '6-80';
/** the card's name only: the toy itself says nothing */
export const GLOW_WORDS = { gray: { name: 'A Gray Toy', description: '' }, rest: { name: 'The Rest of It', description: '' } } as const;

const LAND = 770, TOP = LAND + 14, BED = TOP + 260;
/** how high over the ground a bunch he walks into hangs, and a pod */
const BUNCH = LAND - 58, POD = LAND - 96;

export const GLOW_ROW = {
  dry: [900, 1400],
  /** each pool: its ends, its light (middle, half), its pod, where he stands for it */
  one: { x0: 1900, x1: 2720, light: 2310, r: 440, pod: 1932, stand: [1690, 1896] as const },
  two: { x0: 3280, x1: 4180, light: 3730, r: 480, pod: 3312, stand: [3110, 3276] as const, root: [3660, 3800] as const },
  three: { x0: 5080, x1: 5900, light: 5490, r: 440, pod: 4952, stand: [4830, 5076] as const },
  four: { x0: 6800, x1: 7370, light: 7040, r: 265, pod: 6860, stand: [6572, 6690] as const, bars: [6700, 6732] as const, shelf: [6440, 6880] as const, vine: 6420, high: LAND - 300, curtain: [7160, 7192] as const },
  width: 8250,
} as const;

export function glowToyLayout(_setting: Setting): DirectLayout {
  const T = GLOW_ROW, land = (x0: number, x1: number): Floor => ({ x0, x1, y: LAND }), bed = (p: { x0: number; x1: number }): Floor => ({ x0: p.x0, x1: p.x1, y: BED });
  const step = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, thin: 18, style: 'branch' });
  const wall = (x: readonly [number, number], y: number, foot: number): Floor => ({ x0: x[0], x1: x[1], y, thin: foot - y, style: 'log' });
  return {
    width: T.width, height: 1400, spawn: { x: 170, floor: LAND }, exit: { x: T.width - 340, floor: LAND },
    beats: [
      {
        name: 'A brush through them', x0: 0, x1: T.one.x0 - 300, floors: [land(0, T.one.x0)], flags: [{ x: 420, floor: LAND }],
        nights: [{ night: 0.3 }], fireflies: { bunches: T.dry.map((x) => ({ x, y: BUNCH })) },
      },
      {
        name: 'B1 the first pod', x0: T.one.x0 - 300, x1: T.one.x1 + 240, floors: [bed(T.one), land(T.one.x1, T.two.x0)],
        water: [{ kind: 'gray', x0: T.one.x0, x1: T.one.x1, y: TOP, bed: BED, lights: [{ id: 'one', x: T.one.light, r: T.one.r, from: 'none' }] }],
        nights: [{ night: 0.34 }], fireflies: { lanterns: [{ x: T.one.pod, y: POD, light: 'one', stand: T.one.stand }] },
      },
      {
        name: 'B2 the second', x0: T.one.x1 + 240, x1: T.two.x1 + 240, floors: [bed(T.two), land(T.two.x1, T.three.x0)], flags: [{ x: T.one.x1 + 260, floor: LAND }],
        water: [{ kind: 'gray', x0: T.two.x0, x1: T.two.x1, y: TOP, bed: BED, roots: [{ x0: T.two.root[0], x1: T.two.root[1], up: 22 }], lights: [{ id: 'two', x: T.two.light, r: T.two.r, from: 'none' }] }],
        nights: [{ night: 0.38 }], fireflies: { lanterns: [{ x: T.two.pod, y: POD, light: 'two', stand: T.two.stand }] },
      },
      {
        name: 'B3 the third, back from the lip', x0: T.two.x1 + 240, x1: T.three.x1 + 160, floors: [bed(T.three), land(T.three.x1, T.four.bars[0])], flags: [{ x: T.two.x1 + 260, floor: LAND }],
        water: [{ kind: 'gray', x0: T.three.x0, x1: T.three.x1, y: TOP, bed: BED, lights: [{ id: 'three', x: T.three.light, r: T.three.r, from: 'none' }] }],
        nights: [{ night: 0.4 }], fireflies: { lanterns: [{ x: T.three.pod, y: LAND - 142, light: 'three', stand: T.three.stand }] },
      },
      {
        name: 'C let go', x0: T.three.x1 + 160, x1: T.width,
        floors: [
          bed(T.four), land(T.four.bars[1], T.four.x0), land(T.four.x1, T.width), 
          { ...step(T.four.shelf[0], T.four.shelf[1], T.four.high), thin: 34 }, { x0: T.four.bars[0], x1: T.four.bars[1], y: T.four.high + 34 }, wall(T.four.curtain, 0, TOP - 74),
        ],
        climbs: [{ x: T.four.vine, top: T.four.high, bottom: LAND }], flags: [{ x: T.three.x1 + 90, floor: LAND }],
        water: [{ kind: 'gray', x0: T.four.x0, x1: T.four.x1, y: TOP, bed: BED, lights: [{ id: 'four', x: T.four.light, r: T.four.r, from: 'none' }] }],
        nights: [{ night: 0.42 }], fireflies: { lanterns: [{ x: T.four.pod, y: POD, light: 'four', stand: T.four.stand }], bars: [{ x0: T.four.bars[0], x1: T.four.bars[1] }] },
      },
    ],
  };
}

export const REST_ROW = {
  one: { x0: 760, x1: 2060, lights: [1060, 1760], r: 320, root: [1370, 1470] as const },
  /** the wide pool: the pod boat's way, and the bunches on it: over him, low, over him */
  wide: { x0: 2560, x1: 4760, from: 2720, to: 4600, r: 190, stand: [2430, 2548] as const, over: [3200, 4300], low: 3860, /** a root in the boat's road, a flag on it */ root: [3480, 3600] as const },
  roots: { x0: 5260, first: 5400, w: 170, every: 290, n: 5, x1: 6860 },
  /** a bunch that drifts over clear water with its light */
  drift: { x0: 7000, x1: 8100, from: 7190, to: 7910, r: 190 },
  settle: [8350, 8950] as const, width: 9450,
} as const;
export function restToyLayout(_setting: Setting): DirectLayout {
  const T = REST_ROW, land = (x0: number, x1: number): Floor => ({ x0, x1, y: LAND }), bed = (p: { x0: number; x1: number }): Floor => ({ x0: p.x0, x1: p.x1, y: BED });
  const roots = Array.from({ length: T.roots.n }, (_, i) => ({ x0: T.roots.first + i * T.roots.every, x1: T.roots.first + i * T.roots.every + T.roots.w, up: 26 }));
  return {
    width: T.width, height: 1400, spawn: { x: 170, floor: LAND }, exit: { x: T.width - 260, floor: LAND },
    beats: [
      {
        name: 'A under them', x0: 0, x1: T.one.x1 + 120, floors: [land(0, T.one.x0), bed(T.one), land(T.one.x1, T.wide.x0)], flags: [{ x: 420, floor: LAND }],
        water: [{ kind: 'gray', x0: T.one.x0, x1: T.one.x1, y: TOP, bed: BED, roots: [{ x0: T.one.root[0], x1: T.one.root[1], up: 22 }], lights: T.one.lights.map((x, i) => ({ id: `under${i}`, x, r: T.one.r, from: 'none' as const })) }],
        nights: [{ night: 0.32 }], fireflies: { bunches: [{ x: T.one.lights[0], y: TOP - 104, light: 'under0' }, { x: T.one.lights[1], y: TOP - 34, light: 'under1' }] },
      },
      {
        name: 'B the pod boat', x0: T.one.x1 + 120, x1: T.wide.x1 + 120, floors: [bed(T.wide), land(T.wide.x1, T.roots.x0)], flags: [{ x: T.one.x1 + 140, floor: LAND }, { x: (T.wide.root[0] + T.wide.root[1]) / 2, floor: TOP - 22 }],
        water: [{ kind: 'gray', x0: T.wide.x0, x1: T.wide.x1, y: TOP, bed: BED, roots: [{ x0: T.wide.root[0], x1: T.wide.root[1], up: 22 }], lights: [{ id: 'boat', x: T.wide.from, to: T.wide.to, secs: (T.wide.to - T.wide.from) / 98, r: T.wide.r, from: 'none' }] }],
        nights: [{ night: 0.4 }], fireflies: {
          lanterns: [{ x: T.wide.from, y: TOP - 66, light: 'boat', stand: T.wide.stand }],
          bunches: [...T.wide.over.map((x) => ({ x, y: TOP - 140, dims: 'boat' })), { x: T.wide.low, y: TOP - 30, dims: 'boat' }],
        },
      },
      {
        name: 'C Flicker first', x0: T.wide.x1 + 120, x1: T.roots.x1 + 60, floors: [land(T.roots.x1, T.drift.x0), bed(T.drift), land(T.drift.x1, T.width)], flags: [{ x: T.wide.x1 + 140, floor: LAND }],
        water: [{ kind: 'gray', x0: T.roots.x0, x1: T.roots.x1, y: TOP, bed: BED, roots }],
        nights: [{ night: 0.5 }], fireflies: { guides: [{ x0: T.roots.x0 - 120, stops: [...roots.map((q) => ({ x: (q.x0 + q.x1) / 2, y: TOP - 26 - 104 })), { x: T.roots.x1 + 60, y: LAND - 110 }] }] },
      },
      {
        name: 'C2 they drift, and the clear water with them', x0: T.roots.x1 + 60, x1: T.drift.x1, flags: [{ x: T.roots.x1 + 80, floor: LAND }],
        water: [{ kind: 'gray', x0: T.drift.x0, x1: T.drift.x1, y: TOP, bed: BED, lights: [{ id: 'drift', x: T.drift.from, to: T.drift.to, r: T.drift.r, secs: (T.drift.to - T.drift.from) / 98, from: 'none' }] }],
        nights: [{ night: 0.44 }], fireflies: { bunches: [{ x: T.drift.from, y: TOP - 110, light: 'drift' }] },
      },
      { name: 'D the gap', x0: T.drift.x1, x1: T.width, flags: [{ x: T.drift.x1 + 100, floor: LAND }], nights: [{ night: 0.42 }], fireflies: { settle: { x0: T.settle[0], x1: T.settle[1] } } },
    ],
  };
}
export const GLOW_TOYS: Array<readonly [string, (s: Setting) => DirectLayout]> = [[GLOW_TOY, glowToyLayout], [REST_TOY, restToyLayout]];
