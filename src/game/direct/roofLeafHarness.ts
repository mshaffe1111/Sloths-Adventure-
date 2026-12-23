/**
 * THE ROOF LEAF on two toy rows (ENG-W6LEAF; roofLeaf.ts): `?fixture=roofleaf`, `?fixture=pulltogether` (or after a #), in a DEV build and in Matt's test-link
 * build; the shipped game has none of it. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its ids. On 6-1's own look, under the dark.
 *
 *   6-81 'leaf'   a vine over solid ground: hang, and noon falls on the pool beside it, turtles in it; over gray from a light leaf's vine to the next, a miss is
 *                 a swim; a heavy one from solid ground, seen to shut; then one heavy leaf over gray
 *   6-82 'pull'   the exam, four heavy leaves in a chain, each vine lower than the last, one root half way; then the last leaf sticks, and everybody comes
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import type { RoofLeafRow } from '../roofLeaf.ts';
import { ROOF_MOMENTS } from '../roofLeaf.ts';

export const ROOF_TOY = '6-81', PULL_TOY = '6-82';
/** STAND-INS (the words are the lead's) */
export const LEAF_WORDS = {
  leaf: { name: 'A Leaf As Big As A House', description: 'Hang on. Look down.' },
  pull: { name: 'Pull Together', description: 'Hang on. They are coming.' },
  first: 'Flick up and hang on that pale vine!',
  open: 'I can see the bottom! They were there in the dark!',
  leap: 'Flick to the next vine, and keep your thumb up: the leaf carries you!',
  heavy: 'This one is heavy. Let go, and it shuts behind you!',
  low: 'Each one hangs lower. Go with the light!',
  stuck: 'It is stuck! Hang on! Pull!',
} as const;
const LAND = 770, TOP = LAND + 14, BED = TOP + 260;
/** a vine whose foot he takes from the floor at LAND: its foot this far over it */
const FOOT = LAND - 92;

export const leafRow = (setting: Setting) => {
  const g = setting === 'easy' ? 260 : 275;
  // A: he hangs over the bank, noon falls on the pool past it
  const a = { vine: 760, x0: 860, x1: 1500 };
  // B: two light leaves over gray, glide between
  const b0 = a.x1 + 520, b = { x0: b0, v1: b0 + 40, v2: b0 + 40 + g, x1: b0 + 40 + g + 330 };
  // C: a heavy one over the bank
  const c = { vine: b.x1 + 520, x0: b.x1 + 620, x1: b.x1 + 1180 };
  // D: one heavy leaf over gray, wide
  const d0 = c.x1 + 520, d = { x0: d0, v: d0 + 40, x1: d0 + 40 + 560 };
  return { g, a, b, c, d, width: d.x1 + 900 };
};
const land = (x0: number, x1: number): Floor => ({ x0, x1, y: LAND }), bed = (x0: number, x1: number): Floor => ({ x0, x1, y: BED });
export function roofToyLayout(setting: Setting): DirectLayout {
  const T = leafRow(setting), { a, b, c, d } = T, top = FOOT - 270;
  const v = (x: number, down = 0): RoofLeafRow['vine'] => ({ x, top: top + down, foot: FOOT + down });
  const pool = (x: number, n: number, every: number): Array<[number, number]> => Array.from({ length: n }, (_, i) => [Math.round(x + i * every), Math.round(TOP + 30 + 90 * Math.sin((i / (n - 1)) * Math.PI))]);
  return {
    width: T.width, height: 1400, spawn: { x: 170, floor: LAND }, exit: { x: T.width - 340, floor: LAND },
    beats: [
      {
        name: 'A hang, and noon falls in', x0: 0, x1: a.x1, floors: [land(0, a.x0), bed(a.x0, a.x1)], flags: [{ x: 420, floor: LAND }], dark: [{ x0: 0, x1: T.width, floor: LAND }],
        water: [{ kind: 'gray', x0: a.x0, x1: a.x1, y: TOP, bed: BED, roots: [{ x0: a.x0 + 130, x1: a.x0 + 290, up: 22 }], petals: pool(a.x0 + 350, 3, 60) }],
        roofLeaves: [{ vine: v(a.vine), light: { x: a.x0 + 320, r: 340 }, kind: 'light' }],
        inDark: [{ who: 'turtle', x: a.x0 + 176, y: TOP - 22 }, { who: 'heron', x: a.x0 + 262, y: TOP - 22, left: true }],
        says: [{ x: a.vine - 260, text: LEAF_WORDS.first, teach: true, passX: a.vine + 20, unless: ROOF_MOMENTS.open }, { x: a.vine - 260, text: LEAF_WORDS.open, on: ROOF_MOMENTS.open }],
      },
      {
        name: 'B from light to light', x0: a.x1, x1: b.x1, floors: [land(a.x1, b.x0), bed(b.x0, b.x1)], flags: [{ x: a.x1 + 200, floor: LAND }],
        water: [{ kind: 'gray', x0: b.x0, x1: b.x1, y: TOP, bed: BED }],
        roofLeaves: [{ vine: v(b.v1), light: { x: b.v1 + 150, r: 190 }, kind: 'light', id: 'first' }, { vine: v(b.v2, 50), light: { x: b.v2 + 150, r: 190 }, kind: 'light' }],
        inDark: [{ who: 'heron', x: b.x1 - 70, y: TOP + 6, left: true }],
        says: [{ x: b.x0 - 220, text: LEAF_WORDS.leap, teach: true, passX: b.x1 + 20, unless: `${ROOF_MOMENTS.flew}:first` }],
      },
      {
        name: 'C a heavy one, from the bank', x0: b.x1, x1: c.x1, floors: [land(b.x1, c.x0), bed(c.x0, c.x1)], flags: [{ x: b.x1 + 200, floor: LAND }],
        water: [{ kind: 'gray', x0: c.x0, x1: c.x1, y: TOP, bed: BED, roots: [{ x0: c.x0 + 210, x1: c.x0 + 350, up: 22 }] }],
        roofLeaves: [{ vine: v(c.vine), light: { x: c.x0 + 280, r: 300 }, kind: 'heavy' }],
        inDark: [{ who: 'turtle', x: c.x0 + 280, y: TOP - 22 }],
        says: [{ x: c.vine - 240, text: LEAF_WORDS.heavy, teach: true, passX: c.x0 + 120, unless: ROOF_MOMENTS.shut }],
      },
      {
        name: 'D let go, and the light goes with you', x0: c.x1, x1: T.width, floors: [land(c.x1, d.x0), bed(d.x0, d.x1), land(d.x1, T.width)], flags: [{ x: c.x1 + 200, floor: LAND }],
        water: [{ kind: 'gray', x0: d.x0, x1: d.x1, y: TOP, bed: BED }],
        roofLeaves: [{ vine: v(d.v), light: { x: d.v + 270, r: 300 }, kind: 'heavy' }],
      },
    ],
  };
}

export const pullRow = (setting: Setting) => {
  const easy = setting === 'easy', g = easy ? 275 : 300, drop = 63, x0 = 1000;
  // the bank stands high, the chain goes down from it to the water
  const BANK = LAND - 140, vines = [0, 1, 2, 3].map((i) => ({ x: x0 - 60 + i * g, foot: BANK - 92 + i * drop })), rootX = vines[2].x - 40;
  const x1 = vines[3].x + g + 60, last0 = x1 + 520, last = { x0: last0, vine: last0 + 346, x1: last0 + 850 };
  // (the last water, by the door: the one leaf that stays shut, its vine out of his reach)
  const pool = { x0: last.x1 + 330, x1: last.x1 + 890 };
  return { g, x0, BANK, vines, root: [rootX, rootX + 130] as const, x1, last, pool, width: pool.x1 + 700 };
};
export function pullToyLayout(setting: Setting): DirectLayout {
  const T = pullRow(setting), R = T.g + 10;
  return {
    width: T.width, height: 1400, spawn: { x: 170, floor: LAND }, exit: { x: T.width - 340, floor: LAND },
    beats: [
      {
        name: 'A four in a chain', x0: 0, x1: T.x1, floors: [land(0, T.x0 - 540), { x0: T.x0 - 540, x1: T.x0 - 380, y: LAND - 70 }, { x0: T.x0 - 380, x1: T.x0 - 130, y: T.BANK }, { x0: T.x0 - 130, x1: T.x0 - 74, y: LAND - 70 }, land(T.x0 - 74, T.x0), bed(T.x0, T.x1)], flags: [{ x: 300, floor: LAND }, { x: T.x0 - 300, floor: T.BANK }], dark: [{ x0: 0, x1: T.width, floor: LAND }],
        water: [{ kind: 'gray', x0: T.x0, x1: T.x1, y: TOP, bed: BED, roots: [{ x0: T.root[0], x1: T.root[1], up: 22 }] }],
        roofLeaves: T.vines.map((q, i) => ({ vine: { x: q.x, top: q.foot - 290, foot: q.foot }, light: { x: q.x + T.g / 2, r: R, last: i === 0 ? T.x0 : i === 3 ? T.x1 : T.root[0] + 65 }, kind: 'heavy' as const })),
        inDark: [{ who: 'turtle', x: T.root[0] + 65, y: TOP - 22 }],
        says: [{ x: T.x0 - 330, text: LEAF_WORDS.low, teach: true, passX: T.vines[1].x, unless: ROOF_MOMENTS.flew }],
      },
      {
        name: 'B pull together', x0: T.x1, x1: T.last.x1, floors: [land(T.x1, T.last.x0), bed(T.last.x0, T.last.x1)], flags: [{ x: T.x1 + 200, floor: LAND }],
        water: [{ kind: 'gray', x0: T.last.x0, x1: T.last.x1, y: TOP, bed: BED, roots: [{ x0: T.last.x0 + 84, x1: T.last.x0 + 298, up: 22 }] }],
        roofLeaves: [{ vine: { x: T.last.vine, top: FOOT - 290, foot: FOOT - 8 }, light: { x: T.last.x0 + 430, r: 520, last: T.last.x0 + 150 }, kind: 'stuck', pull: ['firefly', 'heron', 'turtle', 'calf', 'manatee'] }],
        says: [{ x: T.x1 + 100, text: LEAF_WORDS.stuck, on: ROOF_MOMENTS.stuck }],
      },
      {
        name: 'C all but one', x0: T.last.x1, x1: T.width, floors: [land(T.last.x1, T.pool.x0), bed(T.pool.x0, T.pool.x1), land(T.pool.x1, T.width)], flags: [{ x: T.last.x1 + 190, floor: LAND }],
        inDark: [{ who: 'otterBasket', x: T.last.x1 + 34, y: LAND, left: true }, { who: 'otter', x: T.last.x1 + 92, y: LAND }],
        water: [{ kind: 'gray', x0: T.pool.x0, x1: T.pool.x1, y: TOP, bed: BED, roots: [{ x0: T.pool.x0 + 130, x1: T.pool.x0 + 250, up: 22 }, { x0: T.pool.x0 + 340, x1: T.pool.x0 + 460, up: 22 }] }],
        roofLeaves: [{ vine: { x: T.pool.x0 + 190, top: FOOT - 330, foot: FOOT - 110 }, light: { x: T.pool.x0 + 330, r: 210 }, kind: 'shut', id: 'one' }],
      },
    ],
  };
}
export const ROOF_TOYS: Array<readonly [string, (s: Setting) => DirectLayout]> = [[ROOF_TOY, roofToyLayout], [PULL_TOY, pullToyLayout]];
