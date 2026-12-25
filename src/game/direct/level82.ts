/**
 * 8-2 "Night Blooms" (World 8; DIRECT-65; the lead's yes of 12-25, 11:56 AM: reference/qa-reports/DIRECT-82/PAGE.md), IN GRAY.
 * One idea: LET GO, AND THERE'S A BRANCH WHERE THERE WAS NONE, told by one friend: a tapir who follows him in every dream and lies wherever he wakes. No hearts are lost here, only time.
 *
 *   1 THE FIRST FLOWER    awake, up a few easy boughs through the crown. Dot sits by the first flower, a feather short. He takes hold, he yawns, and a second later so does she
 *   2 THE HEART, FIRST    the first doors, the tapir in the trunk, the gap, the ledge with no flower by it (dreamHarness.ts, as W8-PITCH-2 played it)
 *   3 THE TREE TWICE      up: awake its boughs end at a flower, asleep they go on from there, and awake again. Where he wakes it sleeps on the bough under him, as if it had always lain there. No fruit: it follows HIM
 *   4 THE HEART, SECOND   two fruits and one tapir, past one twice, the leaps from its back
 *   5 THE LAST SLEEPER    up himself, to his own eyelid
 *   6 AWAKE               the door, and it lies before it, in the way, as at the very beginning. It opens one eye, shuffles over for him, and sleeps on: the one time it moves awake. Beside the door two huge eyes open: 8-3
 */
import { TAPIR, type Bloom, type Bough, type DreamRow } from '../dream.ts';
import type { DirectLayout, Setting } from './lay.ts';
import { eased, moved, ROAD } from './dreamHarness.ts';

/** 3. the tree, in the first half's own px: its foot is the ledge. FLIGHTS times: awake up two boughs, to a flower; asleep up three, to the next; and he wakes on its back, a flight higher. Then the last step, up to where the second half begins */
const FOOT: Bough = [6645, 400, 695, 1800], FLIGHTS = 4, RISE = 598, LAST = 92, /** the crown over the tree: a stretch under the stars, nothing asked; and it lies far enough behind to be led past the first of the two fruits */ CROWN = 420;
const TREE = Array.from({ length: FLIGHTS }, (_, k) => {
  // (he goes round the trunk: one turn ends on its right, the next on its left; the last on the right, where the crown is)
  const y = FOOT[1] - k * RISE, right = (FLIGHTS - 1 - k) % 2 === 0, L = 6870, R = 7180, far = right ? L : R, here = right ? R : L, m = right ? 1 : -1;
  return {
    awake: [/* (one flick up off its back; who flicks twice there does not fly off) */ [far, y - 84, 155], [here, y - 205, 155], /* (has it lain down on that one, and he fell: up here, and on to its back) */ [far + 20, y - 216, 110], /* (where he wakes: as wide as it) */ [right ? here - 130 : here - 20, y - RISE + TAPIR.h, 290]] as Bough[],
    dream: [[here, y - 280, 155], [far, y - 396, 155], [here, y - 512, 155]] as Bough[],
    blooms: [{ x: here + 78 + 6 * m, y: y - 422 }, { x: here + 68, y: y - 722 }] as Bloom[],
  };
});
/** the heart is cut in two after the ledge with no flower by it (its own x, ROAD's): how far the one half and the other lie from where the toy has them (px). Between them the tree goes up `up` */
export const CUT = 6700, FIRST = { dx: 2700, dy: 900 + FLIGHTS * RISE + LAST } as const, UP = FLIGHTS * RISE + LAST, SECOND = { dx: FIRST.dx + 695 + CROWN, dy: FIRST.dy - UP } as const;
const part = (r: DreamRow, late: boolean): DreamRow => { const on = (x: number) => (x >= CUT - 60) === late, b = (q: Bough) => on(q[0]); return { ...r, both: r.both.filter(b), awake: r.awake.filter(b), dream: r.dream.filter(b), blooms: r.blooms.filter((q) => on(q.x)), fruits: r.fruits!.filter((q) => on(q.x)) }; };
/** 1. in the first half's own px: the forest's floor, that rises with the boughs over it (who falls loses a step or two, never the way), the boughs up, and the trunk the toy began on */
const BEFORE: readonly Bough[] = [[-2700, 1330, 1010, 900], [-1690, 1230, 680, 1000], [-1010, 1130, 570, 1100], [-440, 1030, 500, 1200], [-2130, 1235, 200], [-1860, 1140, 180], [-1600, 1040, 200], [-1300, 1110, 190], [-1020, 1010, 180], [-740, 915, 170], [-450, 860, 190], [-190, 855, 170], [60, 700, 540, 1530]];
export function level82Layout(s: Setting): DirectLayout {
  const R: DreamRow = { ...ROAD, both: ROAD.both.slice(1) }, a = part(R, false), z = part(R, true);
  const one = moved({ ...a, hill: undefined, finds: undefined, restless: undefined, awake: [...BEFORE, ...a.awake.filter((q) => q[0] !== 60), FOOT, ...TREE.flatMap((q) => q.awake)], dream: [...a.dream, ...TREE.flatMap((q) => q.dream)], blooms: [...a.blooms, ...TREE.flatMap((q) => q.blooms)] }, FIRST.dx, FIRST.dy), two = moved({ ...z, tapir: undefined }, SECOND.dx, SECOND.dy);
  const all: DreamRow = {
    dot: { x: FIRST.dx + 800, y: FIRST.dy + 552, at: 0 }, doze: { x: two.hill!.wakes[0] + 600, y: two.hill!.wakes[1], to: two.hill!.wakes[0] + 930, eyes: [two.hill!.wakes[0] + 700, two.hill!.wakes[1] - 320] },
    ...one, both: [...one.both, ...two.both], awake: [...one.awake, [FOOT[0] + SECOND.dx - CROWN, FOOT[1] + SECOND.dy, CROWN, UP + 1700], ...two.awake.map((q): Bough => (q[0] === FOOT[0] + SECOND.dx ? [q[0], q[1], q[2], UP + 1700] : q)) /* (its rock goes all the way down beside the tree) */, /* (room for it beside the door) */ [two.hill!.wakes[0] + 550, two.hill!.wakes[1], 700, 1800]], dream: [...one.dream, ...two.dream], blooms: [...one.blooms, ...two.blooms], fruits: [...one.fruits!, ...two.fruits!], finds: two.finds, restless: two.restless, hill: two.hill,
    painted: true, nooks: [0, 1, 2].map((k) => [FOOT[0] + SECOND.dx - CROWN + 300, FOOT[1] + SECOND.dy + 420 + 900 * k] as const),
    trunks: [[FIRST.dx + 6990, FIRST.dy + FOOT[1] - UP - 700, 220, UP + 3000]], mist: one.mist, deep: 640, opens: undefined,
  };
  const r = s === 'easy' ? eased(all) : all, end = r.hill!.wakes, width = end[0] + 1250;
  return { width, height: 1330 + FIRST.dy + 500, spawn: { x: 180, floor: 1330 + FIRST.dy }, exit: { x: end[0] + 690, floor: end[1] }, gray: 'night', beats: [{ name: 'night blooms', x0: 0, x1: width, floors: [], dreams: r }] };
}
