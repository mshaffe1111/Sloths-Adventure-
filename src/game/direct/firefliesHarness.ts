/**
 * FIREFLIES AND THE POD-LANTERNS on toy rows (ENG-W6LIGHTS; fireflies.ts): `?fixture=fireflies` (or after a #), in a DEV build and in Matt's
 * test-link build; the shipped game has none of it. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its ids. On 6-6's own look.
 *
 *   6-79 'the gray toy'  NO WORDS AT ALL: two bunches over dry ground; a pod-lantern at the lip of gray too wide to jump; a second, a root half way;
 *                        a third hung well back from the lip, so he has to choose to stop by it; then LET GO: roots a firefly fits through and a sloth
 *                        does not, a climb round in the dark, one small warm circle under him, and he drops
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const GLOW_TOY = '6-79';
/** the card's name only: the toy itself says nothing */
export const GLOW_WORDS = { gray: { name: 'A Gray Toy', description: '' } } as const;

const LAND = 770, TOP = LAND + 14, BED = TOP + 260;
/** how high over the ground a bunch he walks into hangs, and a pod */
const BUNCH = LAND - 58, POD = LAND - 124;

export const GLOW_ROW = {
  dry: [900, 1400],
  /** each pool: its ends, its light (middle, half), its pod, where he stands for it */
  one: { x0: 1900, x1: 2720, light: 2310, r: 400, pod: 1932, stand: [1780, 1896] as const },
  two: { x0: 3280, x1: 4180, light: 3730, r: 440, pod: 3312, stand: [3160, 3276] as const, root: [3660, 3800] as const },
  three: { x0: 5080, x1: 5900, light: 5490, r: 400, pod: 4760, stand: [4650, 4870] as const },
  four: { x0: 6500, x1: 7070, light: 6800, r: 235, pod: 6640, stand: [6330, 6460] as const, bars: [6468, 6500] as const, shelf: [6390, 6600] as const, high: 330, curtain: [6860, 6892] as const },
  width: 7900,
} as const;

export function glowToyLayout(_setting: Setting): DirectLayout {
  const T = GLOW_ROW, land = (x0: number, x1: number): Floor => ({ x0, x1, y: LAND }), bed = (p: { x0: number; x1: number }): Floor => ({ x0: p.x0, x1: p.x1, y: BED });
  const step = (x0: number, x1: number, y: number): Floor => ({ x0, x1, y, thin: 26, style: 'branch' });
  const wall = (x: readonly [number, number], y: number, foot: number): Floor => ({ x0: x[0], x1: x[1], y, thin: foot - y, style: 'log' });
  return {
    width: T.width, height: 1400, spawn: { x: 170, floor: LAND }, exit: { x: T.width - 340, floor: LAND },
    beats: [
      {
        name: 'A brush through them', x0: 0, x1: T.one.x0 - 300, floors: [land(0, T.one.x0)], flags: [{ x: 420, floor: LAND }],
        fireflies: { night: 0.3, bunches: T.dry.map((x) => ({ x, y: BUNCH })) },
      },
      {
        name: 'B1 the first pod', x0: T.one.x0 - 300, x1: T.one.x1 + 240, floors: [bed(T.one), land(T.one.x1, T.two.x0)],
        water: [{ kind: 'gray', x0: T.one.x0, x1: T.one.x1, y: TOP, bed: BED, lights: [{ id: 'one', x: T.one.light, r: T.one.r, from: 'firefly' }] }],
        fireflies: { night: 0.34, lanterns: [{ x: T.one.pod, y: POD, light: 'one', stand: T.one.stand }] },
      },
      {
        name: 'B2 the second', x0: T.one.x1 + 240, x1: T.two.x1 + 240, floors: [bed(T.two), land(T.two.x1, T.three.x0)], flags: [{ x: T.one.x1 + 260, floor: LAND }],
        water: [{ kind: 'gray', x0: T.two.x0, x1: T.two.x1, y: TOP, bed: BED, roots: [{ x0: T.two.root[0], x1: T.two.root[1], up: 22 }], lights: [{ id: 'two', x: T.two.light, r: T.two.r, from: 'firefly' }] }],
        fireflies: { night: 0.38, lanterns: [{ x: T.two.pod, y: POD, light: 'two', stand: T.two.stand }] },
      },
      {
        name: 'B3 the third, back from the lip', x0: T.two.x1 + 240, x1: T.three.x1 + 160, floors: [bed(T.three), land(T.three.x1, T.four.x0)], flags: [{ x: T.two.x1 + 260, floor: LAND }],
        water: [{ kind: 'gray', x0: T.three.x0, x1: T.three.x1, y: TOP, bed: BED, lights: [{ id: 'three', x: T.three.light, r: T.three.r, from: 'firefly' }] }],
        fireflies: { night: 0.4, lanterns: [{ x: T.three.pod, y: POD, light: 'three', stand: T.three.stand }] },
      },
      {
        name: 'C let go', x0: T.three.x1 + 160, x1: T.width,
        floors: [
          bed(T.four), land(T.four.x1, T.width), step(6220, 6330, LAND - 112), step(6070, 6180, LAND - 222), step(6220, 6330, LAND - 330),
          { ...step(T.four.shelf[0], T.four.shelf[1], T.four.high), thin: 34 }, wall(T.four.bars, T.four.high + 34, LAND), wall(T.four.curtain, 0, TOP - 74),
        ],
        flags: [{ x: T.three.x1 + 90, floor: LAND }],
        water: [{ kind: 'gray', x0: T.four.x0, x1: T.four.x1, y: TOP, bed: BED, lights: [{ id: 'four', x: T.four.light, r: T.four.r, from: 'firefly' }] }],
        fireflies: { night: 0.42, lanterns: [{ x: T.four.pod, y: POD, light: 'four', stand: T.four.stand }] },
      },
    ],
  };
}
export const GLOW_TOYS: Array<readonly [string, (s: Setting) => DirectLayout]> = [[GLOW_TOY, glowToyLayout]];
