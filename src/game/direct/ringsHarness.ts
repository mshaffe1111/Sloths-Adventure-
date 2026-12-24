/**
 * RINGS, THEN UP on a toy row (ENG-W6A; ringsUp.ts): `?fixture=rings` (or after a #), in a DEV build and in Matt's test-link build; the shipped
 * game has none of it. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its ids. On 6-1's own look.
 *
 *   6-63 'rings'   a big fish jumps in the one gap ahead: watch it from the bank, then hop; otters take turns in the gaps between low roots; a
 *                  spear comes up where he stands, on wide roots (room to step aside, and to land long); then an otter and a spear, turn about
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import type { OpenWaterRow } from '../openWater.ts';
import { RINGS_SEEN } from '../ringsUp.ts';

export const RINGS_TOY = '6-63';
/** STAND-INS (the words are the lead's) */
export const RINGS_WORDS = {
  rings: { name: 'Rings, Then Up', description: 'Look at the water first.' },
  first: 'Rings in the water. Wait and look!',
  seen: 'Rings first. Then somebody. Now hop!',
  him: 'Rings under you? Move!',
} as const;
const LAND = 770, TOP = LAND + 14, BED = TOP + 260, UP = 20;

/** gray from x with low roots in it: `n` roots `w` wide, gaps `g`, a gap at each end. What a level writes, spelled out by a loop */
const knees = (x: number, n: number, w: number, g: number): { x1: number; row: OpenWaterRow; gaps: number[] } => {
  const roots = Array.from({ length: n }, (_, i) => ({ x0: x + g + i * (w + g), x1: x + (i + 1) * (w + g), up: UP })), x1 = x + n * (w + g) + g;
  return { x1, row: { kind: 'gray', x0: x, x1, y: TOP, bed: BED, roots }, gaps: Array.from({ length: n + 1 }, (_, i) => Math.round(x + g / 2 + i * (w + g))) };
};
export const ringsRow = (setting: Setting) => {
  const easy = setting === 'easy', g = easy ? 74 : 86;
  const a = 760, bankB = a + g, b = knees(bankB + 440, 3, 130, g), c = knees(b.x1 + 440, 2, 250, g), d = knees(c.x1 + 460, 4, 150, g);
  return { g, first: [a, a + g] as const, b, c, d, bankB, bankC: b.x1, bankD: c.x1, end: d.x1, width: d.x1 + 900 };
};
export function ringsToyLayout(setting: Setting): DirectLayout {
  const T = ringsRow(setting), ground = (x0: number, x1: number): Floor => ({ x0, x1, y: LAND });
  return {
    width: T.width, height: 1400, spawn: { x: 170, floor: LAND }, exit: { x: T.width - 340, floor: LAND },
    beats: [
      {
        name: 'A the fish', x0: 0, x1: T.first[1], floors: [ground(0, T.first[0])], flags: [{ x: 420, floor: LAND }],
        water: [{ kind: 'gray', x0: T.first[0], x1: T.first[1], y: TOP, bed: BED }],
        rings: [{ at: T.first[0] + T.g / 2, up: 'fish' }],
        says: [{ x: T.first[0] - 230, text: RINGS_WORDS.first, teach: true, warn: true, passX: T.first[1] + 40 }, { x: T.first[0] - 230, text: RINGS_WORDS.seen, teach: true, on: RINGS_SEEN, passX: T.first[1] + 60 }],
      },
      {
        name: 'B the otters take turns', x0: T.first[1], x1: T.bankC, floors: [ground(T.first[1], T.b.row.x0)], flags: [{ x: T.first[1] + 200, floor: LAND }],
        water: [T.b.row], rings: [{ at: T.b.gaps, up: 'otter', every: 3.6 }],
      },
      {
        name: 'C under him', x0: T.bankC, x1: T.bankD, floors: [ground(T.bankC, T.c.row.x0)], flags: [{ x: T.bankC + 200, floor: LAND }],
        water: [T.c.row], rings: [{ at: 'him', x0: T.c.row.x0, x1: T.c.row.x1, up: 'spear', every: 3.2 }],
        says: [{ x: T.c.row.x0 - 200, text: RINGS_WORDS.him, teach: true, warn: true, passX: T.c.row.x1 + 40 }],
      },
      {
        name: 'D turn and turn about', x0: T.bankD, x1: T.width, floors: [ground(T.bankD, T.d.row.x0), ground(T.end, T.width)], flags: [{ x: T.bankD + 220, floor: LAND }],
        water: [T.d.row], rings: [{ at: [T.d.gaps[1], T.d.gaps[3]], up: 'otter', every: 3.4 }, { at: [T.d.gaps[2], T.d.gaps[4]], up: 'spear', every: 3.8 }],
      },
    ],
  };
}
export const RINGS_TOYS: Array<readonly [string, (s: Setting) => DirectLayout]> = [[RINGS_TOY, ringsToyLayout]];
