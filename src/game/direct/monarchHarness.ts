/**
 * HOW NEAR DO YOU LET HER COME? GRAY (8-10's round one; monarch.ts, pieces/monarchPiece.ts; DIRECT-65): `window.__play('8-70')`, `?fixture=monarch`, or its own page (tools/testlink/build.py
 * --toy w810); in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts).
 *   ROUND TWO, `monarchTwoLayout` ('8-71', `?fixture=monarch2`): a drop, four flowers over it, a stump under each; what lies between them is only there in the dream (8-2's piece, dream.ts).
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

/** round two: his flowers, 620 px apart, too far to hop; the limb over each that she hangs from, a little to the right of it */
export const MONARCH_TWO = '8-71';
const Y = 1400, FLOWERS = [420, 1040, 1660, 2280] as const, W2 = 2760, LIMB = 24, limb = (x: number) => [x - 30, Y - 256, 230, LIMB] as const;
const PADS: DreamRow['dream'] = [
  /* (under a flower he only passes, long enough to come down on from it, whichever way he goes) */
  ...FLOWERS.map((x) => [x - 140, Y + 30, 280] as const),
  /* between two of them one bough, 100 px of hole on each side: a running hop lands on it from the left and from the right (at 70 and 95 px long hands flew over them). Level; up; down */
  [658, Y + 20, 144], [1278, Y - 30, 144], [1898, Y + 72, 144],
];
const TWO: DreamRow = {
  both: [[0, 100, 60, 2400], [W2 - 60, 100, 60, 2400], ...FLOWERS.map(limb)],
  awake: [[60, Y, 460], [950, Y, 200], [1570, Y, 200], [2190, Y, 510]],
  dream: PADS,
  blooms: FLOWERS.map((x) => ({ x, y: Y - 160 })),
  mist: Y + 420,
};
export const TWO_ROW: MonarchRow = {
  from: 3, flowers: true, x0: 60, x1: W2 - 60, floor: Y, start: 300,
  boughs: [...TWO.awake.map(([x, y, w]) => ({ x0: x, x1: x + w, y, thick: 30, row: 0 })), ...FLOWERS.map(limb).map(([x, y, w]) => ({ x0: x, x1: x + w, y, thick: LIMB, row: 1 }))],
  perches: FLOWERS.map((x) => ({ x: x + 110, y: Y - 256 + LIMB, row: 0 })),
};
export function monarchTwoLayout(_s: Setting): DirectLayout {
  return { width: W2, height: Y + 700, spawn: { x: TWO_ROW.start, floor: Y }, exit: { x: W2 - 30, floor: 100 }, gray: 'night', ownLight: true, beats: [{ name: 'the way over is only there for a sleeper', x0: 0, x1: W2, floors: [], dreams: TWO, monarch: TWO_ROW }] };
}
