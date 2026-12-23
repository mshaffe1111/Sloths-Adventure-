/**
 * THE V on a toy row (ENG-W6A; theV.ts): `?fixture=the-v` (or after a #), in a DEV build and in Matt's test-link build; the shipped game has none of
 * it. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its ids. On 6-1's own look. In 6-2's order (w6-plan.md):
 *
 *   6-70 'the-v'   A he strolls along under a high dry root: his spear stops under it; then a low wet one, half of it over mud
 *                  B a fruit hangs by a long low road: knock it in, and the road is his until the burp
 *                  C two marked roots to hang under (clawRoot.ts): the first clear of him, the second not: creep between pokes; still, it falls an inch short
 *                  D he is cross: two in a row (never on Easy)
 *                  E a light on the gray to swim in: he paces its edge; on the far bank he gives the fruit back
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { TOES, V_MOMENTS } from '../theV.ts';
import { CLAW_THICK } from '../clawRoot.ts';

export const V_TOY = '6-70';
/** STAND-INS (the words are the lead's) */
export const V_WORDS = {
  v: { name: 'Somebody Under', description: 'Who is that? He is very polite.' },
  stops: 'He stops when we stop. Hello?',
  dry: 'Dry bark! He can\'t reach up here.',
  wet: 'Wet bark! He can reach. Watch for rings!',
  mud: 'Mud! He can\'t get in there.',
  fruit: 'I think he is hungry. Knock it in!',
  burp: 'He burped! He is coming back!',
  hang: 'Rings under you? Hang still!',
  short: 'An inch short! Ha!',
  cross: 'He is cross. Two in a row!',
  light: 'He won\'t come in the light.',
  gives: 'He said excuse me. Why is that worse?',
} as const;
const LAND = 770, TOP = LAND + 14, BED = TOP + 260;
/** his reach, a low root, a dry one, and his hands under a marked root clear of him and under one that is not, over the water (px) */
export const V_AT = { reach: 52, low: 20, dry: 70, clear: 52 + TOES.down + 8, hang: 52 + TOES.down - 6 } as const;

export const vRow = (setting: Setting) => {
  const g = setting === 'easy' ? 70 : 82, bank = 400;
  // A: the high dry root, then the low one, its right half over mud
  const a0 = 760, dry = [a0 + g, a0 + g + 460] as const, half = [dry[1] + g, dry[1] + g + 330] as const, a1 = half[1] + g;
  // B: the fruit by the lip, then one long low road and a short one
  const b0 = a1 + bank, road = [b0 + g, b0 + g + 560] as const, road2 = [road[1] + g, road[1] + g + 260] as const, b1 = road2[1] + g;
  // C: a low root, a marked root clear of him, a low root, one that is not, a low root
  const c0 = b1 + bank, on0 = [c0 + g, c0 + g + 170] as const, high = [on0[1] - 50, on0[1] + 300] as const, on = [high[1] - 50, high[1] + 150] as const, hang = [on[1] - 50, on[1] + 420] as const, offR = [hang[1] - 50, hang[1] + 150] as const, c1 = offR[1] + g;
  // D: three low roots, he is cross
  const d0 = c1 + bank, d = [0, 1, 2].map((i) => [d0 + g + i * (190 + g), d0 + g + i * (190 + g) + 190] as const), d1 = d[2][1] + g;
  // E: a light to swim in, between two low roots
  const e0 = d1 + bank, eOn = [e0 + g, e0 + g + 170] as const, light = eOn[1] + 280, eOff = [light + 280, light + 450] as const, e1 = eOff[1] + g;
  return { g, a: [a0, a1] as const, dry, half, mud: [half[0] + 170, half[1]] as const, b: [b0, b1] as const, road, road2, fruit: b0 + g / 2, c: [c0, c1] as const, on0, high, on, hang, off: offR, d: [d0, d1] as const, crossRoots: d, e: [e0, e1] as const, eOn, eOff, light, lightR: 270, width: e1 + 900 };
};
export function vToyLayout(setting: Setting): DirectLayout {
  const T = vRow(setting), ground = (x0: number, x1: number): Floor => ({ x0, x1, y: LAND }), bed = (x0: number, x1: number): Floor => ({ x0, x1, y: BED });
  const gray = (s: readonly [number, number], roots: ReadonlyArray<readonly [number, number]>, up: readonly number[] = []) => ({ kind: 'gray' as const, x0: s[0], x1: s[1], y: TOP, bed: BED, roots: roots.map(([x0, x1], i) => ({ x0, x1, up: up[i] ?? V_AT.low })) });
  const reach = V_AT.reach;
  return {
    width: T.width, height: 1400, spawn: { x: 170, floor: LAND }, exit: { x: T.width - 340, floor: LAND },
    beats: [
      {
        name: 'A dry bark, wet bark, mud', x0: 0, x1: T.a[1], floors: [ground(0, T.a[0])], flags: [{ x: 420, floor: LAND }],
        water: [gray(T.a, [T.dry, T.half], [V_AT.dry])],
        theV: [{ x0: T.a[0], x1: T.a[1], reach, mud: [{ x0: T.mud[0], x1: T.mud[1] }] }],
        says: [
          { x: T.a[0] + 60, text: V_WORDS.stops, teach: true, on: V_MOMENTS.stops, passX: T.dry[1] },
          { x: T.dry[0], text: V_WORDS.dry, teach: true, on: V_MOMENTS.dry, passX: T.dry[1] },
          { x: T.half[0] - 40, text: V_WORDS.wet, teach: true, warn: true, passX: T.a[1] + 40 },
          { x: T.mud[0], text: V_WORDS.mud, teach: true, on: V_MOMENTS.mud, passX: T.a[1] + 40 },
        ],
      },
      {
        name: 'B feed him', x0: T.a[1], x1: T.b[1], floors: [ground(T.a[1], T.b[0])], flags: [{ x: T.a[1] + 180, floor: LAND }],
        water: [gray(T.b, [T.road, T.road2])],
        theV: [{ x0: T.b[0], x1: T.b[1], reach, eat: 6, fruit: [{ x: T.fruit, up: 62 }] }],
        says: [{ x: T.b[0] - 190, text: V_WORDS.fruit, teach: true, passX: T.road[0] + 200 }, { x: T.b[0], text: V_WORDS.burp, teach: true, warn: true, on: V_MOMENTS.burp, passX: T.b[1] + 40 }],
      },
      {
        name: 'C an inch short', x0: T.b[1], x1: T.c[1], floors: [ground(T.b[1], T.c[0])], flags: [{ x: T.b[1] + 180, floor: LAND }],
        water: [gray(T.c, [T.on0, T.on, T.off])],
        clawRoots: ([[T.high, V_AT.clear], [T.hang, V_AT.hang]] as const).map(([[x0, x1], up]) => ({ x0, x1, y: TOP - up - CLAW_THICK, roll: true as const, catch: true as const, trunk: { x0: x0 + 150, x1: x0 + 240 } })),
        theV: [{ x0: T.c[0], x1: T.c[1], reach }],
        says: [{ x: T.on[0] + 60, text: V_WORDS.hang, teach: true, warn: true, passX: T.off[0] + 60 }, { x: T.on[0], text: V_WORDS.short, teach: true, on: V_MOMENTS.short, passX: T.c[1] + 40 }],
      },
      {
        name: 'D cross', x0: T.c[1], x1: T.d[1], floors: [ground(T.c[1], T.d[0])], flags: [{ x: T.c[1] + 180, floor: LAND }],
        water: [gray(T.d, T.crossRoots)], theV: [{ x0: T.d[0], x1: T.d[1], reach, cross: [T.d[0], T.d[1]] }],
        ...(setting === 'easy' ? {} : { says: [{ x: T.d[0] - 60, text: V_WORDS.cross, teach: true, warn: true, passX: T.d[1] + 40 }] }),
      },
      {
        name: 'E he won\'t come in', x0: T.d[1], x1: T.width, floors: [ground(T.d[1], T.e[0]), bed(T.e[0], T.e[1]), ground(T.e[1], T.width)], flags: [{ x: T.d[1] + 180, floor: LAND }],
        water: [{ ...gray(T.e, [T.eOn, T.eOff]), lights: [{ x: T.light, r: T.lightR }] }], theV: [{ x0: T.e[0], x1: T.e[1], reach, gives: { x: T.e[1] + 34, floor: LAND, ahead: 150 } }],
        says: [{ x: T.eOn[0], text: V_WORDS.light, teach: true, on: V_MOMENTS.lit, passX: T.e[1] + 10 }, { x: T.eOff[0], text: V_WORDS.gives, teach: true, on: V_MOMENTS.gives, passX: T.width - 400 }],
      },
    ],
  };
}
export const V_TOYS: Array<readonly [string, (s: Setting) => DirectLayout]> = [[V_TOY, vToyLayout]];
