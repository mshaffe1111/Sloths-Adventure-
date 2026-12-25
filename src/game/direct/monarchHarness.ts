/**
 * HOW NEAR DO YOU LET HER COME? GRAY (8-10's round one; monarch.ts, pieces/monarchPiece.ts; DIRECT-65): `window.__play('8-70')`, `?fixture=monarch`, or its own page (tools/testlink/build.py
 * --toy w810); in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts).
 *   ROUND TWO, `monarchTwoLayout` ('8-71', `?fixture=monarch2`): a drop, three places over it, two flowers to each; what lies between them is only there in the dream (8-2's piece, dream.ts).
 *   ROUND ONE: one long floor of branches between two trunks; over it a bough in three parts, and over that one more. Up to the first by three steps in each gap, and down again through it. A perch every 105 px
 *   or so along their undersides.
 */
import type { DreamRow } from '../dream.ts';
import type { MonarchRow } from '../monarch.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const MONARCH_TOY = '8-70';
const F = 1400, W = 2960, THICK = 24, /** the lower bough's top, and the upper one's */ A = F - 236, B = A - 236;
/** the gaps in the lower bough, each with three low steps going up outward, each as long as a running hop: from the middle he takes them hop, hop, hop, with one thumb (played by finger: at 86 and at 130 px long he flew over them) */
const GAPS = [[480, 1080], [1880, 2480]] as const, STEPS = [[6, 206, 59], [198, 402, 118], [394, 596, 177]] as const;
const boughs: MonarchRow['boughs'] = [
  ...([[60, 480], [1080, 1880], [2480, 2900]] as const).map(([x0, x1]) => ({ x0, x1, y: A, thick: THICK, row: 0 })),
  { x0: 60, x1: 2900, y: B, thick: THICK, row: 1 },
  ...GAPS.flatMap(([x0, x1], k) => STEPS.map(([p, q, up]) => ({ x0: k ? x0 + p : x1 - q, x1: k ? x0 + q : x1 - p, y: F - up, thick: 18, row: 2 }))),
];
const every = (x0: number, x1: number, y: number, row: number) => { const n = Math.round((x1 - x0) / 105); return Array.from({ length: n }, (_, i) => ({ x: Math.round(x0 + ((i + 0.5) * (x1 - x0)) / n), y, row })); };
/** (the upper ones over the lower bough, and over the last step beside it, from where he reaches her too; over the rest of a gap nobody would) */
const perches = [...every(60, 480, A + THICK, 0), ...every(1080, 1880, A + THICK, 0), ...every(2480, 2900, A + THICK, 0), ...every(60, 690, B + THICK, 1), ...every(1080, 1880, B + THICK, 1), ...every(2270, 2900, B + THICK, 1)];
export const WOOD_ROW: MonarchRow = { from: 0, x0: 60, x1: 2900, floor: F, start: 1480, boughs, perches };

export function monarchLayout(_s: Setting): DirectLayout {
  const block = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}) });
  return {
    width: W, height: F + 420, spawn: { x: WOOD_ROW.start, floor: F }, exit: { x: W - 20, floor: 100 }, gray: 'night', ownLight: true,
    beats: [{ name: 'come here', x0: 0, x1: W, floors: [block(0, W, F), block(0, 60, 100, F - 100), block(2900, W, 100, F - 100), ...boughs.map((q) => block(q.x0, q.x1, q.y, q.thick))], monarch: WOOD_ROW }],
  };
}

/** round two: three places she hangs at, 920 px apart, each between two flowers over one bough; from place to place it is too far to hop */
export const MONARCH_TWO = '8-71';
const Y = 1400, PLACES = [440, 1360, 2280] as const, BY = 150, FLOWERS = PLACES.flatMap((x) => [x - BY, x + BY]), W2 = 2660, LIMB = 24, limb = (x: number) => [x - 115, Y - 256, 230, LIMB] as const;
/** the stairs up out of the long road, under the outer half of each flower's bough: up through it, and he stands under the flower. `x` the flower, `s` its side of her */
const under = (x: number, s: number): DreamRow['dream'] => ([[262, 74], [184, -28], [108, 74]] as const).map(([up, out]) => [x + s * out - 62, Y + up, 124] as const);
const PADS: DreamRow['dream'] = [
  /* (under each flower, long enough to come down on from it; between the two of one place 120 px of hole, right under her) */
  ...PLACES.flatMap((x) => [[x - 290, Y + 30, 230], [x + 60, Y + 30, 230]] as const),
  /* TWO ROADS from place to place. The short one: the first time one bough, 100 px of hole on each side (a running hop lands on it from the left and from the right); then a leap of 210 px (a running hop is 200: he has to use the
     last of the bough, or hop twice). It leads to the near flower. The long one is far under all of it: down, on past her, and up a stair behind her back. Who misses the leap lands on it: that costs him seconds, and nothing else */
  [730 + 98, Y + 20, 144], [1650 + 212, Y - 26, 130], [60, Y + 340, W2 - 120], ...PLACES.flatMap((x) => [...under(x - BY, -1), ...under(x + BY, 1)]),
];
const TWO: DreamRow = {
  both: [[0, 100, 60, 2400], [W2 - 60, 100, 60, 2400], ...PLACES.map(limb)],
  awake: [[60, Y, PLACES[0] + 195], [PLACES[1] - 255, Y, 510], [PLACES[2] - 255, Y, W2 - 60 - PLACES[2] + 255]],
  dream: PADS, bare: true, opens: 0,
  blooms: FLOWERS.map((x) => ({ x, y: Y - 160 })),
  mist: Y + 640,
};
export const TWO_ROW: MonarchRow = {
  from: 3, flowers: 2, x0: 60, x1: W2 - 60, floor: Y, start: FLOWERS[0],
  boughs: [...TWO.awake.map(([x, y, w]) => ({ x0: x, x1: x + w, y, thick: 30, row: 0 })), ...PLACES.map(limb).map(([x, y, w]) => ({ x0: x, x1: x + w, y, thick: LIMB, row: 1 }))],
  perches: PLACES.map((x) => ({ x, y: Y - 256 + LIMB, row: 0 })),
};
export function monarchTwoLayout(_s: Setting): DirectLayout {
  return { width: W2, height: Y + 920, spawn: { x: TWO_ROW.start, floor: Y }, exit: { x: W2 - 30, floor: 100 }, gray: 'night', ownLight: true, beats: [{ name: 'the way over is only there for a sleeper', x0: 0, x1: W2, floors: [], dreams: TWO, monarch: TWO_ROW }] };
}

/** ROUND THREE (monarchRound.ts): her round, three perches, in her order: right, from the floor; up in the middle, from the top of the stair; left, under the lower bough, from the floor: down to it through the hole at the
 *  wood's left end. From each the one after the next is easily reached in time, and the next one hardly */
export const MONARCH_THREE = '8-72';
const W3 = 1700, boughs3: MonarchRow['boughs'] = [
  { x0: 260, x1: 620, y: A, thick: THICK, row: 0 }, { x0: 1280, x1: 1640, y: A, thick: THICK, row: 0 }, { x0: 260, x1: 900, y: B, thick: THICK, row: 1 },
  ...([[626, 826, 177], [818, 1018, 118], [1010, 1210, 59]] as const).map(([x0, x1, up]) => ({ x0, x1, y: F - up, thick: 18, row: 2 })),
];
export const ROUND_ROW: MonarchRow = {
  from: 6, x0: 60, x1: 1640, floor: F, start: 1240, boughs: boughs3,
  perches: [{ x: 1440, y: A + THICK, row: 0 }, { x: 710, y: B + THICK, row: 1 }, { x: 400, y: A + THICK, row: 0 }],
  round: { normal: [0, 1, 2], easy: [0, 1, 2] },
};
export function monarchThreeLayout(_s: Setting): DirectLayout {
  const block = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}) });
  return {
    width: W3, height: F + 420, spawn: { x: ROUND_ROW.start, floor: F }, exit: { x: W3 - 20, floor: 100 }, gray: 'night', ownLight: true,
    beats: [{ name: 'be there first', x0: 0, x1: W3, floors: [block(0, W3, F), block(0, 60, 100, F - 100), block(1640, W3, 100, F - 100), ...boughs3.map((q) => block(q.x0, q.x1, q.y, q.thick))], monarch: ROUND_ROW }],
  };
}
/** THE SAME ROUND IN PAINT (DIRECT-62): its rows only told so, and an old tree behind each place she hangs at in round two. No rule, place or time is another */
export const monarchPainted = (L: DirectLayout): DirectLayout => ({ ...L, beats: L.beats.map((b) => ({ ...b, ...(b.monarch ? { monarch: { ...b.monarch, painted: true } } : {}), ...(b.dreams ? { dreams: { ...b.dreams, painted: true, trunks: (b.monarch?.perches ?? []).map((q) => [q.x - 80, q.y - 1100, 160, 2400] as const) } } : {}) })) });
