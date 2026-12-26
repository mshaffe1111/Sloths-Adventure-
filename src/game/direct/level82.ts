/**
 * 8-2 "Night Blooms" (World 8; DIRECT-65; the lead's yes of 12-25, 11:56 AM: reference/qa-reports/DIRECT-82/PAGE.md), in paint (pictures/dreamArt.ts).
 * One idea: LET GO, AND THERE'S A BRANCH WHERE THERE WAS NONE, told by one friend: a tapir who follows him in every dream and lies wherever he wakes. No hearts are lost here, only time.
 *
 *   1 THE FIRST FLOWER    awake, up a few easy boughs through the crown. Dot sits by the first flower, a feather short. He takes hold, he yawns, and a second later so does she
 *   2 THE HEART, FIRST    the first doors, the tapir in the trunk, the gap, the ledge with no flower by it (dreamHarness.ts, as W8-PITCH-2 played it)
 *     THE WALK            from bough to bough over the mist, asleep and awake once, before the tree asks it upward
 *   3 THE TREE TWICE      up: awake its boughs end at a flower, asleep they go on from there, and awake again. Where he wakes it sleeps on the bough under him, as if it had always lain there. No fruit: it follows HIM
 *                         and then ITS BACK IS THE BRIDGE: the boughs end on the one side, the way on is on the other. Asleep a mango hangs before the trunk, its nose goes up, it stays there; and awake it lies there (two turns
 *                         more were nothing new: W8-PITCH-2; the lead, 12-25)
 *   4 THE HEART, SECOND   two fruits and one tapir, past one twice, the leaps from its back
 *   5 THE LAST SLEEPER    up himself, to his own eyelid
 *   6 AWAKE               the door, and it lies before it, in the way, as at the very beginning. It opens one eye, shuffles over for him, and sleeps on: the one time it moves awake. Beside the door two huge eyes open: 8-3
 */
import { TAPIR, type Bloom, type Bough, type DreamRow } from '../dream.ts';
import { PETAL_UP, type DirectLayout, type DirectLevel, type Setting } from './lay.ts';
import { eased, moved, ROAD } from './dreamHarness.ts';

/** 3. the tree, in the first half's own px: its foot is the ledge. FLIGHTS times: awake up two boughs, to a flower; asleep up three, to the next; and he wakes on its back, a flight higher. Then the last step, up to where the second half begins */
/** and before it THE WALK (12-26: a sure hand came through in 114 s, and two minutes is the least a level may be; the lead: the hops ask one thing with what he knows by then): from bough to bough over the mist. Awake
 *  they end; asleep they go on from there, and awake again. Under each of its two flowers there is something in either world: who lets go once more never falls. Where he wakes there is room for the tapir */
const HALF = 6645, WALK = 2590, WALKS = {
  awake: [[HALF, 400, 170], [HALF + 295, 305, 150], [HALF + 585, 400, 170], /* (under the flower, awake) */ [HALF + 810, 506, 160], /* (where he wakes) */ [HALF + 1665, 496, 310], [HALF + 2080, 400, 150], [HALF + 2330, 385, 165]] as Bough[],
  dream: [[HALF + 790, 440, 300], [HALF + 1180, 370, 200], [HALF + 1510, 400, 170], /* (under the flower, asleep) */ [HALF + 1730, 506, 160]] as Bough[],
  blooms: [{ x: HALF + 890, y: 258 }, { x: HALF + 1810, y: 258 }] as Bloom[],
};
const FOOT: Bough = [HALF + WALK, 400, 695, 1800], FLIGHTS = 2, RISE = 598, /** the crown over the tree: a stretch under the stars, nothing asked; and it lies far enough behind to be led past the first of the two fruits */ CROWN = 420;
const TREE = Array.from({ length: FLIGHTS }, (_, k) => {
  // (he goes round the trunk: one turn ends on its right, the next on its left; the last on the right, where the crown is)
  const y = FOOT[1] - k * RISE, right = (FLIGHTS - 1 - k) % 2 === 0, L = 6870 + WALK, R = 7180 + WALK, far = right ? L : R, here = right ? R : L, m = right ? 1 : -1;
  return {
    awake: [/* (one flick up off its back; who flicks twice there does not fly off) */ [far, y - 84, 155], [here, y - 205, 155], /* (has it lain down on that one, and he fell: up here, and on to its back) */ [far + 20, y - 216, 110], /* (where he wakes: as wide as it) */ [right ? here - 130 : here - 20, y - RISE + TAPIR.h, 290]] as Bough[],
    dream: [[here, y - 280, 155], [far, y - 396, 155], [here, y - 512, 155]] as Bough[],
    blooms: [{ x: here + 78 + 6 * m, y: y - 422 }, { x: here + 68, y: y - 722 }] as Bloom[],
  };
});
/** ITS BACK IS THE BRIDGE: one flight more, on the left; and where he wakes the way on is the crown, on the right. Between them, before the trunk, a stump of a branch, too low to get up from; over it hung what it dreams of */
const OVER = FLIGHTS * RISE, AT = FOOT[1] - OVER, BED = AT - 474, WAKE = AT - RISE, TOP = WAKE - 104, STUMP = 7005 + WALK, LEFT = 6870 + WALK, RIGHT = 7180 + WALK;
const BRIDGE = {
  awake: [[RIGHT, AT - 84, 155], [LEFT, AT - 205, 155], [RIGHT + 20, AT - 216, 110], /* (where he wakes) */ [LEFT, WAKE, 155], /* (its bed) */ [STUMP, BED, 290]] as Bough[],
  dream: [[LEFT, AT - 280, 155], [RIGHT, AT - 396, 155], [LEFT, AT - 512, 155]] as Bough[],
  blooms: [{ x: LEFT + 72, y: AT - 422 }, { x: LEFT + 68, y: AT - 722 }] as Bloom[], fruit: { x: STUMP + 145, y: AT - 520, step: true as const, /* (from the bough beside it, not from the one he comes from) */ shown: 235 },
};
/** the heart is cut in two after the ledge with no flower by it (its own x, ROAD's): how far the one half and the other lie from where the toy has them (px). Between them the tree goes up `up` */
export const CUT = 6700, /** the walk before the tree, the level's own px */ WALK_AT = [HALF + 2700, HALF + WALK + 2700] as const, FIRST = { dx: 2700, dy: 900 + FOOT[1] - TOP } as const, UP = FOOT[1] - TOP, /** where the bridge begins: his feet, in the level's own px */ LEDGE = [LEFT + 2700, WAKE + 900 + FOOT[1] - TOP] as const, SECOND = { dx: FIRST.dx + WALK + 695 + CROWN, dy: FIRST.dy - UP } as const;
/** the stump of a branch it lies on, in the level's own px */
export const BRIDGE_AT = [STUMP + FIRST.dx, BED + FIRST.dy, 290] as const;
const part = (r: DreamRow, late: boolean): DreamRow => { const on = (x: number) => (x >= CUT - 60) === late, b = (q: Bough) => on(q[0]); return { ...r, both: r.both.filter(b), awake: r.awake.filter(b), dream: r.dream.filter(b), blooms: r.blooms.filter((q) => on(q.x)), fruits: r.fruits!.filter((q) => on(q.x)) }; };
/** 1. in the first half's own px: the forest's floor, that rises with the boughs over it (who falls loses a step or two, never the way), the boughs up, and the trunk the toy began on */
const BEFORE: readonly Bough[] = [[-2700, 1330, 1010, 900], [-1690, 1230, 680, 1000], [-1010, 1130, 570, 1100], [-440, 1030, 500, 1200], [-2130, 1235, 200], [-1860, 1140, 180], [-1600, 1040, 200], [-1300, 1110, 190], [-1020, 1010, 180], [-740, 915, 170], /* (who fell beside the last ones gets back up here with an easy double jump: from this floor it was 170 px, and a slow hand missed it for minutes) */ [-450, 902, 190], [-190, 855, 170], [60, 700, 540, 1530]];
/** PETALS (Matt's rule of 10-30: no more than two screens without one), in the level's own px, each in one world only: most on the arc of a hop he makes anyway; a few lie where only one of two ways goes, or up on the high shelf.
 *  None in the last dream: there he looks at himself */
const PETALS: ReadonlyArray<readonly [number, number, 'awake' | 'dream']> = [
  [658, 3925, 'awake'], [1375, 3705, 'awake'], [2745, 3465, 'awake'], [3643, 3405, 'dream'], [4618, 3300, 'awake'], [5590, 3325, 'dream'], [6240, 3370, 'awake'], [7030, 3305, 'dream'], [8300, 3385, 'dream'], [9715, 3010, 'awake'], [10645, 3045, 'dream'], [11830, 3010, 'awake'],
  [12385, 2612, 'dream'], [12405, 2342, 'awake'], [12580, 1220, 'awake'], [13740, 975, 'awake'], [13650, 1250, 'dream'], [15110, 1100, 'dream'], [15920, 1220, 'awake'], [16787, 1090, 'dream'], [17478, 1370, 'dream'], [17900, 1220, 'awake'],
];
/** the pink bell with World 8's note, on the way up to the first flower, before anything asks for him */
const BELL = { id: 'w8_note', x: 1770, floor: 3808 } as const;
/** flags, all awake, never more than 2,300 px apart (levels.test.ts), each where he comes by awake. Nobody loses a life here; they say how far he is, and he comes back to them another day */
const FLAGS = [[2290, 3700], [4500, 3428], [6300, 3458], [7950, 3438], [10005, 3198], [12030, 3198], [12770, 1300], [14400, 1300], [16050, 1300], [18070, 1300]].map(([x, floor]) => ({ x, floor, own: true as const }));
/** UNDER THE FIRST TWO FLOWERS, in the world he comes back to (12-26; ENG-BOTS2's child thumb: who lets go again in the flower he has just come out of, as he was told, fell into the mist twice at each). In the
 *  level's own px: a low bough, from which one hop has him in the flower again, and nothing else is in reach but the ledge he came from. Low enough that the flower catches him before it, as he walks off the end */
export const RETURNS = { awake: [3310, 3606, 160], dream: [4030, 3576, 160] } as const;
export function level82Layout(s: Setting): DirectLayout {
  const R: DreamRow = { ...ROAD, both: ROAD.both.slice(1) }, a = part(R, false), z = part(R, true);
  const one = moved({ ...a, hill: undefined, finds: undefined, restless: undefined, awake: [...BEFORE, ...a.awake.filter((q) => q[0] !== 60), ...WALKS.awake, FOOT, ...TREE.flatMap((q) => q.awake), ...BRIDGE.awake], dream: [...a.dream, ...WALKS.dream, ...TREE.flatMap((q) => q.dream), ...BRIDGE.dream], blooms: [...a.blooms, ...WALKS.blooms, ...TREE.flatMap((q) => q.blooms), ...BRIDGE.blooms] }, FIRST.dx, FIRST.dy), two = moved({ ...z, tapir: undefined }, SECOND.dx, SECOND.dy);
  const all: DreamRow = {
    dot: { x: FIRST.dx + 800, y: FIRST.dy + 552, at: 0 }, doze: { x: two.hill!.wakes[0] + 600, y: two.hill!.wakes[1], to: two.hill!.wakes[0] + 930, eyes: [two.hill!.wakes[0] + 700, two.hill!.wakes[1] - 320] },
    ...one, both: [...one.both, ...two.both], awake: [...one.awake, RETURNS.awake, [HALF + SECOND.dx - CROWN, FOOT[1] + SECOND.dy, CROWN, UP + 1700], ...two.awake.map((q): Bough => (q[0] === HALF + SECOND.dx ? [q[0], q[1], q[2], UP + 1700] : q)) /* (its rock goes all the way down beside the tree) */, /* (room for it beside the door) */ [two.hill!.wakes[0] + 550, two.hill!.wakes[1], 700, 1800]], dream: [...one.dream, RETURNS.dream, ...two.dream], blooms: [...one.blooms, ...two.blooms], fruits: [...one.fruits!, ...two.fruits!, { ...BRIDGE.fruit, x: BRIDGE.fruit.x + FIRST.dx, y: BRIDGE.fruit.y + FIRST.dy }], finds: two.finds, restless: two.restless, hill: two.hill,
    painted: true, petals: PETALS, nooks: [0, 1].map((k) => [HALF + SECOND.dx - CROWN + 300, FOOT[1] + SECOND.dy + 420 + 900 * k] as const),
    trunks: [[FIRST.dx + WALK + 6990, FIRST.dy + FOOT[1] - UP - 700, 220, UP + 3000]], mist: one.mist, deep: 640, opens: undefined,
  };
  const r = s === 'easy' ? eased(all) : all, end = r.hill!.wakes, width = end[0] + 1250;
  return { width, height: 1330 + FIRST.dy + 500, spawn: { x: 180, floor: 1330 + FIRST.dy }, exit: { x: end[0] + 690, floor: end[1] }, gray: 'night', lean: true, ownLight: true, quietDoor: true, beats: [{ name: 'night blooms', x0: 0, x1: width, floors: [], dreams: r, petals: PETALS.map(([x, y]) => ({ x, floor: y + PETAL_UP, n: 1 })), finds: [BELL], flags: FLAGS }] };
}
/** 8-2 in the game (world8.ts). Its piece paints the whole view in both worlds, so nothing of World 8's own sky, leaves or haze is laid under it or over it (ownLight; and drawn lean: ENG-LIGHT measured both, 12-25) */
const placed = (s: Setting): DirectLayout => ({ ...level82Layout(s), gray: undefined });
export const LEVEL_82: DirectLevel = { id: '8-2', layouts: [{ normal: placed('normal'), easy: placed('easy') }] };
