/**
 * OPEN WATER on three toy rows (ENG-SWIM; World 6's foundation piece, openWater.ts): `?fixture=swim`, `?fixture=clear-gray`,
 * `?fixture=mud` (or after a #, as a shared link passes it on), in a DEV build and in Matt's test-link build; the shipped game has none of
 * them and ignores the word. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its ids. On 6-1's own look.
 *
 *   6-60 'the gift'   a knee-deep pool, one step more, and he is the best swimmer in the mangrove: a long swim under root arches, petals in
 *                     curves (down, up, over in a leap), a deep place, a low root to climb onto, a bank to shake himself dry on
 *   6-61 'two waters' clear beside gray: a short clear pool, a root, gray to jump, a clear pool again, gray under two roots
 *   6-62 'mud'        a clear pool that goes gray behind him, roots to climb out onto all along it, then gray to cross on the last ones
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { WATER_SHAKE } from '../openWater.ts';

export const SWIM_TOY = '6-60';
export const TWO_WATERS_TOY = '6-61';
export const MUD_TOY = '6-62';

/**
 * the toys' words, STAND-INS, all here (the words are the lead's): the card's name and what to do; the water's three lessons, one at a time,
 * each where it is first of use; what clear and gray are; the mud
 */
export const SWIM_WORDS = {
  gift: { name: 'The Gift', description: 'Swim to the far bank.' },
  two: { name: 'Two Waters', description: 'Swim the clear. Hop the gray.' },
  mud: { name: 'Gray Coming', description: 'Swim ahead of the gray.' },
  swim: 'Hold your thumb the way you want to swim.',
  dive: 'Slide down to dive. Let go and you float up.',
  leap: 'Flick up to leap right out!',
  clear: 'I can see the bottom. I can swim!',
  gray: "Can't see the bottom. Somebody's in it. Hop over!",
  shaken: 'Hey! I was dry!',
  muddy: 'The gray is coming! Swim, or climb out on a root.',
} as const;

const LAND = 770;
/** the water's top under the bank: a low step in, and out */
const TOP = LAND + 14;
/** the shelf he wades on: knee deep; and the deep bed */
const SHELF = TOP + 28;
/** a root arch standing in the water (6-8's painted one), each foot on a sandbar of its own: he swims through under its crown */
const ARCH = { w: 470, foot: 170, bar: 62, down: 112 } as const;
const arch = (x: number, flip = false) => ({ n: 'root-arch' as const, x, b: TOP + ARCH.down + 8, w: ARCH.w, flip });
const bars = (x: number): Floor[] => [-1, 1].map((d) => ({ x0: x + d * ARCH.foot - ARCH.bar, x1: x + d * ARCH.foot + ARCH.bar, y: TOP + ARCH.down }));

/** a petal curve: points along a sine under (and over) the water, `every` px of x apart, from the water's top down by `d(x)` */
const curve = (x0: number, n: number, every: number, d: (u: number) => number): Array<[number, number]> => Array.from({ length: n }, (_, i) => [x0 + i * every, Math.round(TOP + d(i / (n - 1)))]);

export const SWIM_ROW = {
  width: 7400, height: 1500, bed: TOP + 330, shelf: [560, 900], deep: [900, 5740], far: 5740,
  /** the root arches (their middles), and the roots he can climb onto or swim under: the first across his way, the second a place to rest */
  arches: [2120, 4560], roots: [{ x0: 2860, x1: 3080, up: 18 }, { x0: 3960, x1: 4110, up: 22 }],
} as const;

export function swimToyLayout(_setting: Setting): DirectLayout {
  const T = SWIM_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: 170, floor: LAND }, exit: { x: 7060, floor: LAND },
    beats: [
      {
        name: 'A the edge', x0: 0, x1: T.deep[0],
        floors: [{ x0: 0, x1: T.shelf[0], y: LAND }, { x0: T.shelf[0], x1: T.shelf[1], y: SHELF }],
        petals: [{ x: 330, floor: LAND, n: 1 }],
        says: [{ x: 230, text: SWIM_WORDS.swim, teach: true, does: 'swim' }],
      },
      {
        name: 'B the gift', x0: T.deep[0], x1: T.far,
        says: [{ x: 1170, text: SWIM_WORDS.dive, teach: true, does: 'dive', passX: 2100 }, { x: 2150, text: SWIM_WORDS.leap, teach: true, does: 'leap', passX: 3300 }],
        floors: [{ x0: T.deep[0], x1: T.far, y: T.bed }, ...T.arches.flatMap(bars)],
        water: [{
          kind: 'clear', x0: T.shelf[0], x1: T.far, y: TOP, bed: T.bed, fish: 9, roots: [...T.roots],
          dress: [arch(T.arches[0]), arch(T.arches[1], true), { n: 'cattails', x: 606, b: SHELF + 4, w: 78 }, { n: 'cattails', x: 5690, b: TOP + 60, w: 96, flip: true }],
          petals: [
            // along the top, brushed by a thumb that only holds on; then close together, down off the top and up again: a line to follow
            ...curve(1120, 3, 130, () => 6),
            ...([[1466, 18], [1534, 52], [1602, 98], [1676, 138], [1756, 150], [1836, 128], [1904, 82], [1970, 34]] as const).map(([x, d]): [number, number] => [x, TOP + d]),
            // through the arch, down into the hollow between its feet and up again
            ...curve(2035, 3, 85, (u) => 90 + 100 * Math.sin(u * Math.PI)),
            // out and over: a leap
            ...curve(2420, 4, 100, (u) => 10 - 150 * Math.sin(u * Math.PI)),
            // under the first root
            ...curve(2850, 3, 120, (u) => 120 + 30 * Math.sin(u * Math.PI)),
            // the deep place, down to the sand
            ...curve(3260, 6, 110, (u) => 30 + 220 * Math.sin(u * Math.PI)),
            // the second arch, then two leaps in a row
            ...curve(4475, 3, 85, (u) => 60 + 90 * Math.sin(u * Math.PI)),
            ...curve(4880, 4, 95, (u) => 10 - 150 * Math.sin(u * Math.PI)),
            ...curve(5270, 4, 95, (u) => 10 - 150 * Math.sin(u * Math.PI)),
          ],
        }],
      },
      {
        name: 'C the bank', x0: T.far, x1: T.width,
        // (once, as he shakes himself dry beside her)
        says: [{ x: T.far, text: SWIM_WORDS.shaken, story: 'Dot', on: WATER_SHAKE }],
        floors: [{ x0: T.far, x1: T.width, y: LAND }],
        flags: [{ x: T.far + 230, floor: LAND }],
      },
    ],
  };
}

/** how far the roots before the first two strips stand over the ones past them (px): a hop DOWN, so a thumb a moment late, or one that only runs on, still lands */
const STEP_DOWN = 40;
/**
 * clear, gray, clear, gray, gray. GRAY IS MET FOR THE FIRST TIME HERE, one thing at a time (ENG-W6A; the first laying's 100 to 112 px level gaps
 * cost the bots 79 lives in 108 runs): a wide root before each, room to stop, see it and hop from rest; the first strip so narrow, and down a
 * step, that running straight on lands past it; the second wider, still down a step; the last a level hop. Narrower on Easy
 */
export const twoRow = (setting: Setting) => {
  const g = setting === 'easy' ? [62, 70, 76] : [66, 82, 92];
  const at = [600, 760, 290, g[0], 270, 880, 270, g[1], 260, g[2]];
  const x: number[] = [];
  at.reduce((a, w) => (x.push(a), a + w), 0);
  const end = at.reduce((a, w) => a + w, 0), span = (k: number): [number, number] => [x[k], x[k] + at[k]];
  return { width: end + 760, height: 1400, bed: TOP + 260, first: span(1), rootA: span(2), grayA: span(3), rootB: span(4), second: span(5), rootC: span(6), grayB: span(7), rootD: span(8), grayC: span(9), exit: end + 460 };
};
export function twoWatersToyLayout(setting: Setting): DirectLayout {
  const T = twoRow(setting);
  const high = LAND - STEP_DOWN;
  const clear = ([a, b]: readonly [number, number], fish: number, petals: Array<[number, number]>) => ({ kind: 'clear' as const, x0: a, x1: b, y: TOP, bed: T.bed, fish, petals });
  const gray = ([a, b]: readonly [number, number]) => ({ kind: 'gray' as const, x0: a, x1: b, y: TOP, bed: T.bed });
  const ground = ([a, b]: readonly [number, number], y: number = LAND): Floor => ({ x0: a, x1: b, y });
  const bed = ([a, b]: readonly [number, number]): Floor => ({ x0: a, x1: b, y: T.bed });
  return {
    width: T.width, height: T.height, spawn: { x: 170, floor: LAND }, exit: { x: T.exit, floor: LAND },
    beats: [
      { name: 'A clear', x0: 0, x1: T.rootA[1], says: [{ x: T.first[0] - 110, text: SWIM_WORDS.clear, story: 'Pokey' }], floors: [ground([0, T.first[0]]), bed(T.first), ground(T.rootA, high)], water: [clear(T.first, 4, curve(760, 4, 150, (u) => 6 + 110 * Math.sin(u * Math.PI)))], flags: [{ x: T.rootA[0] + 90, floor: high }] },
      { name: 'B gray', x0: T.rootA[1], x1: T.rootB[1], says: [{ x: T.rootA[0] + 30, text: SWIM_WORDS.gray, teach: true, warn: true }], floors: [ground(T.rootB)], water: [gray(T.grayA)] },
      { name: 'C clear again', x0: T.second[0], x1: T.rootC[1], floors: [bed(T.second), ground(T.rootC, high)], water: [clear(T.second, 4, curve(T.second[0] + 130, 4, 160, (u) => 20 - 150 * Math.sin(u * Math.PI)))], flags: [{ x: T.rootC[0] + 80, floor: high }] },
      { name: 'D gray, twice', x0: T.rootC[1], x1: T.width, floors: [ground(T.rootD), ground([T.grayC[1], T.width])], water: [gray(T.grayB), gray(T.grayC)] },
    ],
  };
}

export const MUD_ROW = { width: 5200, height: 1400, bed: TOP + 260, pool: [600, 4000], roots: [[1420, 1600], [1820, 2000], [2220, 2380], [2600, 2760], [2980, 3140], [3360, 3520], [3740, 3880]], at: 980 } as const;
export function mudToyLayout(_setting: Setting): DirectLayout {
  const T = MUD_ROW;
  return {
    width: T.width, height: T.height, spawn: { x: 170, floor: LAND }, exit: { x: 4800, floor: LAND },
    beats: [
      { name: 'A clear', x0: 0, x1: T.pool[0], floors: [{ x0: 0, x1: T.pool[0], y: LAND }], flags: [{ x: 440, floor: LAND }] },
      {
        name: 'B the mud comes', x0: T.pool[0], x1: T.pool[1],
        says: [{ x: T.at + 60, text: SWIM_WORDS.muddy, teach: true, warn: true }],
        floors: [{ x0: T.pool[0], x1: T.pool[1], y: T.bed }],
        water: [{
          kind: 'clear', x0: T.pool[0], x1: T.pool[1], y: TOP, bed: T.bed, fish: 6, mud: { from: 'left', at: T.at }, roots: T.roots.map(([x0, x1]) => ({ x0, x1, up: 22 })),
          petals: [...curve(780, 3, 150, () => 6), ...curve(1660, 2, 100, () => 90), ...curve(2060, 2, 100, () => 90), ...curve(2440, 2, 100, () => -110), ...curve(2820, 2, 100, () => -110), ...curve(3200, 2, 100, () => -110)],
        }],
      },
      { name: 'C the bank', x0: T.pool[1], x1: T.width, floors: [{ x0: T.pool[1], x1: T.width, y: LAND }], flags: [{ x: T.pool[1] + 200, floor: LAND }] },
    ],
  };
}

export const SWIM_TOYS: Array<readonly [string, (s: Setting) => DirectLayout]> = [[SWIM_TOY, swimToyLayout], [TWO_WATERS_TOY, twoWatersToyLayout], [MUD_TOY, mudToyLayout]];
