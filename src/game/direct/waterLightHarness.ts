/**
 * LIGHT CLEARS GRAY WATER on a toy row (ENG-W6A; waterLight.ts): `?fixture=waterlight` (or after a #), in a DEV build and in Matt's test-link build;
 * the shipped game has none of it. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its ids. On 6-1's own look.
 *
 *   6-64 'light'   a leaf stands open in the roof: under it the gray is clear, to swim to a root; a clear pool runs on into the gray, a light
 *                  across from it, a second of dark between; a firefly crosses wide gray and he swims under it; a leaf opens and shuts, a root half way
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const LIGHT_TOY = '6-64';
/** STAND-INS (the words are the lead's) */
export const LIGHT_WORDS = {
  light: { name: 'A Light On It', description: 'Swim where the light falls.' },
  first: 'Look! I can see the bottom under the light!',
  dark: "Rings! Quick, back to the light!",
  fly: 'Stay under the firefly!',
  leaf: 'It shuts. Wait till it opens, then swim!',
} as const;
const LAND = 770, TOP = LAND + 14, BED = TOP + 260;

export const lightRow = (setting: Setting) => {
  const hop = setting === 'easy' ? 74 : 84;
  const a = { x0: 640, x1: 1310 + hop, light: 880, r: 235, root: [1130, 1310] as const };
  const b0 = a.x1 + 460, b = { clear: [b0, b0 + 560] as const, gray: [b0 + 560, b0 + 1210] as const, light: b0 + 885, r: 185 };
  const c0 = b.gray[1] + 460, c = { x0: c0, x1: c0 + 1500, from: c0 + 170, to: c0 + 1330, r: 170 };
  const d0 = c.x1 + 460, d = { x0: d0, x1: d0 + 1000, lights: [d0 + 210, d0 + 790] as const, r: 260, root: [d0 + 410, d0 + 590] as const };
  return { a, b, c, d, hop, width: d.x1 + 900 };
};
export function lightToyLayout(setting: Setting): DirectLayout {
  const T = lightRow(setting), land = (x0: number, x1: number): Floor => ({ x0, x1, y: LAND }), bed = (x0: number, x1: number): Floor => ({ x0, x1, y: BED });
  const dip = (x: number, n: number, every: number, down: number): Array<[number, number]> => Array.from({ length: n }, (_, i) => [Math.round(x + i * every), Math.round(TOP + 20 + down * Math.sin((i / (n - 1)) * Math.PI))]);
  return {
    width: T.width, height: 1400, spawn: { x: 170, floor: LAND }, exit: { x: T.width - 340, floor: LAND },
    beats: [
      {
        name: 'A a leaf stands open', x0: 0, x1: T.a.x1, floors: [land(0, T.a.x0), bed(T.a.x0, T.a.x1)], flags: [{ x: 420, floor: LAND }],
        water: [{ kind: 'gray', x0: T.a.x0, x1: T.a.x1, y: TOP, bed: BED, roots: [{ x0: T.a.root[0], x1: T.a.root[1], up: 22 }], lights: [{ x: T.a.light, r: T.a.r }], petals: dip(T.a.light - 150, 4, 100, 110) }],
        says: [{ x: T.a.x0 - 200, text: LIGHT_WORDS.first, story: 'Pokey' }],
      },
      {
        name: 'B clear runs into gray', x0: T.a.x1, x1: T.b.gray[1], floors: [land(T.a.x1, T.b.clear[0]), bed(T.b.clear[0], T.b.gray[1])], flags: [{ x: T.a.x1 + 200, floor: LAND }],
        water: [{ kind: 'clear', x0: T.b.clear[0], x1: T.b.clear[1], y: TOP, bed: BED, fish: 3 }, { kind: 'gray', x0: T.b.gray[0], x1: T.b.gray[1], y: TOP, bed: BED, lights: [{ x: T.b.light, r: T.b.r }] }],
        says: [{ x: T.b.gray[0] - 60, text: LIGHT_WORDS.dark, teach: true, warn: true, passX: T.b.gray[1] + 40 }],
      },
      {
        name: 'C under the firefly', x0: T.b.gray[1], x1: T.c.x1, floors: [land(T.b.gray[1], T.c.x0), bed(T.c.x0, T.c.x1)], flags: [{ x: T.b.gray[1] + 200, floor: LAND }],
        water: [{ kind: 'gray', x0: T.c.x0, x1: T.c.x1, y: TOP, bed: BED, lights: [{ x: T.c.from, to: T.c.to, r: T.c.r, secs: 13, wait: 2.4 }] }],
        says: [{ x: T.c.x0 - 200, text: LIGHT_WORDS.fly, teach: true, passX: T.c.x1 + 40 }],
      },
      {
        name: 'D it opens and shuts', x0: T.c.x1, x1: T.width, floors: [land(T.c.x1, T.d.x0), bed(T.d.x0, T.d.x1), land(T.d.x1, T.width)], flags: [{ x: T.c.x1 + 200, floor: LAND }],
        water: [{ kind: 'gray', x0: T.d.x0, x1: T.d.x1, y: TOP, bed: BED, roots: [{ x0: T.d.root[0], x1: T.d.root[1], up: 22 }], lights: T.d.lights.map((x) => ({ x, r: T.d.r, open: 4, shut: 2 })) }],
        says: [{ x: T.d.x0 - 200, text: LIGHT_WORDS.leaf, teach: true, warn: true, passX: T.d.x1 + 40 }],
      },
    ],
  };
}
export const LIGHT_TOYS: Array<readonly [string, (s: Setting) => DirectLayout]> = [[LIGHT_TOY, lightToyLayout]];
