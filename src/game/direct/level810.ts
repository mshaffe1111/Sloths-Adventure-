/**
 * 8-10, the Night-Wing Monarch, World 8's guardian: HOW NEAR DO YOU LET HER COME? (DIRECT-65's three rounds, reference/design/v2/w8-boss.md and w8-picks.md; in paint, DIRECT-62.) Nobody is beaten in it:
 * she wants to stay awake, and he helps her by falling asleep. The rule is monarch.ts, the third round's monarchRound.ts, run by pieces/monarchPiece.ts and, from round to round, pieces/monarchNights.ts,
 * which says when it is won (StagePiece host `wins`). Three woods stand side by side, each with its trunks for walls: she carries him from the one to the next, and the view never goes past the one he is in.
 *   ROUND ONE: one long floor of branches between two trunks; over it a bough in three parts, and over that one more. Up to the first by three steps in each gap, and down again through it. A perch every 105 px
 *   or so along their undersides.
 *   ROUND TWO: a drop, three places over it, two flowers to each; what lies between them is only there in the dream (8-2's piece, dream.ts).
 *   ROUND THREE: her round, three perches.
 */
import type { DreamRow } from '../dream.ts';
import { roomOf, type MonarchRow } from '../monarch.ts';
import type { DirectLayout, DirectLevel, Floor, Setting } from './lay.ts';

export const F = 1400, W = 2960; const THICK = 24, /** the lower bough's top, and the upper one's */ A = F - 236, B = A - 236;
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

/** round two: three places she hangs at, 920 px apart, each between two flowers over one bough; from place to place it is too far to hop */
export const Y = 1400, PLACES = [440, 1360, 2280] as const, BY = 150, FLOWERS = PLACES.flatMap((x) => [x - BY, x + BY]), W2 = 2660, LIMB = 24, limb = (x: number) => [x - 115, Y - 256, 230, LIMB] as const;
/** the stairs up out of the long road, under the outer half of each flower's bough: up through it, and he stands under the flower. `x` the flower, `s` its side of her */
const under = (x: number, s: number): DreamRow['dream'] => ([[262, 74], [184, -28], [108, 74]] as const).map(([up, out]) => [x + s * out - 62, Y + up, 124] as const);
const PADS: DreamRow['dream'] = [
  /* (under each flower, long enough to come down on from it; between the two of one place 120 px of hole, right under her) */
  ...PLACES.flatMap((x) => [[x - 290, Y + 30, 230], [x + 60, Y + 30, 230]] as const),
  /* TWO ROADS from place to place. The short one: the first time one bough, 100 px of hole on each side (a running hop lands on it from the left and from the right); then a leap of 210 px (a running hop is 200: he has to use the
     last of the bough, or hop twice). It leads to the near flower. The long one is far under all of it: down, on past her, and up a stair behind her back. Who misses the leap lands on it: that costs him seconds, and nothing else */
  [730 + 98, Y + 20, 144], [1650 + 212, Y - 26, 130], [60, Y + 340, W2 - 120], ...PLACES.flatMap((x) => [...under(x - BY, -1), ...under(x + BY, 1)]),
];
export const TWO: DreamRow = {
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

/** ROUND THREE (monarchRound.ts): her round, three perches, in her order: right, from the floor; up in the middle, from the top of the stair; left, under the lower bough, from the floor: down to it through the hole at the
 *  wood's left end. From each the one after the next is easily reached in time, and the next one hardly */
export const W3 = 1700; const boughs3: MonarchRow['boughs'] = [
  { x0: 260, x1: 620, y: A, thick: THICK, row: 0 }, { x0: 1280, x1: 1640, y: A, thick: THICK, row: 0 }, { x0: 260, x1: 900, y: B, thick: THICK, row: 1 },
  ...([[626, 826, 177], [818, 1018, 118], [1010, 1210, 59]] as const).map(([x0, x1, up]) => ({ x0, x1, y: F - up, thick: 18, row: 2 })),
];
export const ROUND_ROW: MonarchRow = {
  from: 6, x0: 60, x1: 1640, floor: F, start: 1240, boughs: boughs3,
  perches: [{ x: 1440, y: A + THICK, row: 0 }, { x: 710, y: B + THICK, row: 1 }, { x: 400, y: A + THICK, row: 0 }],
  round: { normal: [0, 1, 2], easy: [0, 1, 2] },
};

// ── the three of them as one level ──
/** the ground and the trunks of a wood with a floor: `R` its row, `w` how wide it is */
const block = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}) });
export const wood = (R: MonarchRow, w: number, dx = 0, dy = 0): Floor[] => [block(dx, dx + w, F + dy), block(dx, dx + 60, 100 + dy, F - 100), block(dx + w - 60, dx + w, 100 + dy, F - 100), ...R.boughs.map((q) => block(q.x0 + dx, q.x1 + dx, q.y + dy, q.thick))];
/** the same row somewhere else: no rule, no distance and no time is another */
const row = (R: MonarchRow, dx: number, dy: number): MonarchRow => ({
  ...R, painted: true, x0: R.x0 + dx, x1: R.x1 + dx, start: R.start + dx, floor: R.floor + dy, boughs: R.boughs.map((q) => ({ ...q, x0: q.x0 + dx, x1: q.x1 + dx, y: q.y + dy })), perches: R.perches.map((q) => ({ ...q, x: q.x + dx, y: q.y + dy })),
});
const dream = (R: DreamRow, dx: number, w: number): DreamRow => {
  const by = (l: DreamRow['both']): DreamRow['both'] => l.map(([x, y, ...q]) => [x + dx, y, ...q] as const);
  return { ...R, painted: true, both: by(R.both), awake: by(R.awake), dream: by(R.dream), blooms: R.blooms.map((q) => ({ ...q, x: q.x + dx })), within: [dx, dx + w], /* (an old tree behind each place she hangs at) */ trunks: PLACES.map((x) => [x + dx - 80, Y - 256 + LIMB - 1100, 160, 2400] as const) };
};
/** so far from one wood to the next: none is ever seen from another */
const APART = 740, X2 = W + APART, X3 = X2 + W2 + APART;
/** (as deep as the second, whose mist lies deepest: the floors of the other two stand that much lower, so that as much is seen under them as ever) */
const HIGH = Y + 920, DOWN = HIGH - F - 420;
export function layout810(_s: Setting): DirectLayout {
  const all = X3 + W3;
  return {
    width: all + 200, height: HIGH, spawn: { x: WOOD_ROW.start, floor: F + DOWN }, exit: { x: all + 100, floor: 100 }, ownLight: true, room: roomOf(row(WOOD_ROW, 0, DOWN)),
    beats: [
      { name: 'come here', x0: 0, x1: W, floors: wood(WOOD_ROW, W, 0, DOWN), monarch: row(WOOD_ROW, 0, DOWN) },
      { name: 'the way over is only there for a sleeper', x0: X2, x1: X2 + W2, floors: [], dreams: dream(TWO, X2, W2), monarch: row(TWO_ROW, X2, 0) },
      { name: 'be there first', x0: X3, x1: X3 + W3, floors: [...wood(ROUND_ROW, W3, X3, DOWN), block(all + 20, all + 180, 100, 24)], /* (the last: under the shrine nobody sees, behind the wood's far trunk: heldUp.test.ts) */ monarch: row(ROUND_ROW, X3, DOWN) },
    ],
  };
}

export const LEVEL_810: DirectLevel = { id: '8-10', layouts: [{ normal: layout810('normal'), easy: layout810('easy') }] };
