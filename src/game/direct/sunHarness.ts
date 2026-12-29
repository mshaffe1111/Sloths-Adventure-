/**
 * UP OR ON?, a gray toy (8-1; ENG-W5T; sunLeaves.ts, pieces/sunPiece.ts, direct/lay.ts Beat.sun): `window.__play('8-81')` or `?fixture=sun`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id.
 *   'first'  the one thing alone: one fork, twice, 20 seconds
 *   'all'    from the first fork to the feather
 *   'level'  8-1 as its page has it (reference/design/v2/w8-1-level.md): the way in before it, in gray
 */
import type { Climb, DirectLayout, Floor, Setting } from './lay.ts';
import { SUN, type LeafRow, type SunRow, type SunTree } from '../sunLeaves.ts';

export const SUN_TOY = '8-81';
export const SUN_WORDS = { name: 'As the Light Goes', description: 'Up or on?' } as const;
/** the same, on World 8's real pictures (the look, and what it costs) */
export const SUN_PAINT_TOY = '8-82';
export type SunToy = 'first' | 'all' | 'level';
const FLOOR = 4700;
type Steps = ReadonlyArray<readonly [number, number, /** its width, if not the usual (px) */ number?, /** it holds so much longer (s) */ number?]>;
/** one tree's question: its leaves from its bough on [how far along, how much higher], the low way and the high one; how long the low way's first leaf has its light when the shadow sets off (s) */
interface Fork { /** a flag so far along from its tree (px) */ flag?: number; /** the shadow is first seen here (SunTree.wakes) */ wakes?: true; /** the next tree is the far end of the same bough */ whole?: true; /** THE HOLLOW: a great trunk he goes into, up inside it and out at the top; the shadow waits at the door (SunTree.rest) */ hollow?: true; /** a ledge so far along and so far up, that only the fling off a folding leaf gets to: the find */ find?: readonly [number, number]; on: Steps; up: Steps; /** and where the two ways are one again */ both?: Steps; /** no petals; 'first': one, on the low way's first leaf */ bare?: true | 'first'; /** this one of its low leaves has none (no screen shows more than six petals, and held sideways he sees 1350 px) */ skip?: number; /** this one of its high leaves has a petal: going up pays too (READ-1) */ high?: number; /** a petal hangs free beside the vine [so far along, so far up] */ air?: readonly [number, number]; /** ground under all of it, so far down (px): the lesson, where a fall costs nothing */ ground?: number; /** (SunTree.throws) and a trunk stands where its ground ends, under the next bough */ throws?: true; /** on Easy these leaves stand in its wide leap */ easy?: Steps; /** on Easy its light lasts so much longer (s) */ breath?: number; /** on Easy its leaves shake so much longer (s): whoever waits for the shake and is thrown on comes down on one that is folding already */ slow?: number; next: readonly [number, number]; light: number; v?: number; lean?: number; trunk?: { ahead: number; wide: number; stays?: true }; /** a vine: how far along, from so much over the bough to so much */ vine?: readonly [number, number, number]; /** its bough is so much longer on the near side: a run, and a breath (px) */ run?: number; /** (SunTree.comes) */ comes?: true; /** (what it is for) */ is: string }
/** where the first ground is long, it goes up a low bank here (px): one hop, or he walks 1,300 px with nothing to do (wayPace.ts) */
const STEP = { x: 950, up: 56 } as const;
/** a vine hangs so far beyond the end of the treetop that holds it (px) */
const HANGS = 14;
/** Easy: the shadow comes at this share of its pace */
const EASY_V = 0.8;
/** and up the golden tree a leaf holds him so much longer after it has begun to shake (s) */
const EASY_HOLDS = 0.3;
function grove(forks: readonly Fork[], end?: { kept: Steps; /** the last bough goes so far, and the sun lies so far along it (px) */ bough: number; sun: number; /** and beyond the last leaf there is ground */ land: number; /** the way out (OUT) */ out?: true }, s: Setting = 'normal', F: number = FLOOR, /** the first bough's middle: the ground from where he starts goes 75 px beyond it */ start = 420): { layout: DirectLayout; row: SunRow } {
  const trees: SunTree[] = [], leaves: LeafRow[] = [], floors: Floor[] = [], climbs: Climb[] = [], air: Array<{ x: number; y: number }> = [], flags: Array<{ x: number; floor: number }> = [];
  let x = start, y = F, nook: SunRow['nook'], find: SunRow['find'];
  for (const f of forks) {
    x += f.run ?? 0;
    const v = f.v ?? SUN.v, lean = f.lean ?? SUN.lean, first = f.on[0] ?? f.up[0] ?? [0, 0];
    trees.push({ x, y, edge: x + first[0] - v * (f.light + (s === 'easy' ? f.breath ?? 0 : 0)) + lean * first[1], ...(f.v || s === 'easy' ? { v: s === 'easy' ? v * EASY_V : v } : {}), ...(f.comes ? { comes: true as const } : {}), ...(f.wakes ? { wakes: true as const } : {}), ...(f.hollow ? { rest: true as const } : {}), ...(f.throws ? { throws: true as const } : {}), ...(f.ground ? { ground: y + f.ground } : {}), ...(f.lean ? { lean, close: true as const } : {}), ...(f.trunk ? { trunk: f.trunk } : {}), ...(f.vine ? { vine: { x: x + f.vine[0], top: y - f.vine[1], bottom: y - f.vine[2] } } : {}) });
    if (f.flag !== undefined) flags.push({ x: x + f.flag, floor: y });
    if (f.air) air.push({ x: x + f.air[0], y: y - f.air[1] });
    f.on.forEach(([dx, up, w], i) => leaves.push({ x: x + dx, y: y - up, ...(w ? { w } : {}), way: 'on', of: trees.length - 1, ...((f.bare && !(f.bare === 'first' && !i)) || f.skip === i ? {} : { petal: true as const }) }));
    if (f.hollow) { trees[trees.length - 1].ledges = f.up.map(([dx, up]) => ({ x: x + dx, y: y - up })); f.up.forEach(([dx, up]) => floors.push({ x0: x + dx - 60, x1: x + dx + 60, y: y - up, thin: 26 })); }
    else f.up.forEach(([dx, up, w, holds], i) => leaves.push({ x: x + dx, y: y - up, ...(w ? { w } : {}), ...(holds ? { holds } : {}), way: 'up', of: trees.length - 1, ...(f.high === i ? { petal: true as const } : {}) }));
    if (s === 'easy') f.easy?.forEach(([dx, up]) => leaves.push({ x: x + dx, y: y - up, way: 'up', of: trees.length - 1 }));
    if (f.ground) floors.push({ x0: trees.length > 1 ? x + 35 : x + 75, x1: x + f.next[0] + (f.throws ? 34 : SUN.past), y: y + f.ground, style: 'moss_stone' });
    // (no way down between the bank and the ground: a trunk under the bank's end)
    if (f.ground && trees.length > 1) floors.push({ x0: x + 35, x1: x + 69, y: y + 26, thin: Math.min(49, f.ground - 26) });
    if (f.ground && f.throws) floors.push({ x0: x + f.next[0], x1: x + f.next[0] + 34, y: y - f.next[1] + LID, thin: f.next[1] + f.ground - LID });
    f.both?.forEach(([dx, up, w, holds]) => leaves.push({ x: x + dx, y: y - up, ...(w ? { w } : {}), ...(holds ? { holds } : {}), of: trees.length - 1 }));
    // (the vine hangs over the end of a small treetop, which is what holds it: heldUp.ts, and the lead, 12-26)
    if (f.vine) { climbs.push({ x: x + f.vine[0], top: y - f.vine[1], bottom: y - f.vine[2] }); floors.push({ x0: x + f.vine[0] - HANGS - 150, x1: x + f.vine[0] - HANGS, y: y - f.vine[1], thin: 26 }); }
    if (f.find) { find = { x: x + f.find[0], y: y - f.find[1], tree: trees.length - 1 }; floors.push({ x0: find.x - 75, x1: find.x + 75, y: find.y, thin: 26 }); }
    if (f.hollow) { // (its floor, the wall on the far side, and the patch of sun in the room at the top)
      floors.push({ x0: x + 75, x1: x + HOLLOW.wide, y, thin: 26 }, { x0: x + HOLLOW.wide, x1: x + HOLLOW.wide + 34, y: y - f.next[1] + LID, thin: f.next[1] + 26 - LID });
      nook = { x: x + HOLLOW.patch, y: y - f.next[1], tree: trees.length - 1, room: { x0: x - 40, x1: x + f.next[0] + HOLLOW.room - 30, y0: y - f.next[1] - 260, y1: y + 26 } };
    }
    x += f.next[0]; y -= f.next[1];
  }
  // (up the golden tree a leaf shakes longer yet on Easy)
  if (s === 'easy') leaves.forEach((l) => { const more = l.of === undefined ? 0 : trees[l.of].lean ? EASY_HOLDS : forks[l.of].slow ?? 0; if (more) l.holds = (l.holds ?? 0) + more; });
  trees.push({ x, y, edge: end ? x - 200 : x + 40 });
  end?.kept.forEach(([dx, up], i) => leaves.push({ x: x + dx, y: y - up, kept: true, ...(end.out && KEPT_PETALS.includes(i) ? { petal: true as const } : {}) }));
  const X = x + (end?.land ?? 0), out = end?.out ? { boughs: OUT.boughs.map(([a, b, up]) => ({ x0: X + a, x1: X + b, y: y - up })), low: OUT.low.map(([a, b, up]) => ({ x0: X + a, x1: X + b, y: y - up })), steps: OUT.steps.map(([a, b, up]) => ({ x0: X + a, x1: X + b, y: y - up })), door: { x: X + OUT.door[0], y: y - OUT.door[1] } } : undefined;
  if (out) OUT.leaves.forEach(([dx, up], i) => leaves.push({ x: X + dx, y: y - up, lamp: true, ...(OUT.petals.includes(i) ? { petal: true as const } : {}) }));
  const last = trees.length - 1, width = out ? out.door.x + OUT.past : X + 700;
  trees.forEach((t, i) => { if (!forks[i]?.whole) floors.push(i && i < last ? { x0: forks[i - 1].whole ? trees[i - 1].x - 75 : t.x - 75 - (forks[i].run ?? 0), x1: t.x + 75, y: t.y, thin: 26 } : i ? { x0: t.x - 75, x1: end ? t.x + end.bough : width, y: t.y, thin: 26 } : { x0: start > STEP.x ? STEP.x : 0, x1: t.x + 75, y: t.y, style: 'moss_stone' }); });
  if (start > STEP.x) floors.unshift({ x0: 0, x1: STEP.x, y: F + STEP.up, style: 'moss_stone' });
  if (out) { floors.push(...[...out.low, ...out.boughs].map((b): Floor => ({ ...b, thin: 26 })), ...out.steps.map((b): Floor => ({ ...b, thin: 96 })), /* (the trunk under the first bough) */ { x0: out.boughs[0].x0, x1: out.boughs[0].x0 + 34, y: out.boughs[0].y + LID, thin: out.low[0].y - out.boughs[0].y - LID }, /* (and a trunk at the end of each low one) */ ...out.low.map((b, i): Floor => ({ x0: b.x1 - 34, x1: b.x1, y: out.boughs[i + 1].y + LID, thin: b.y - out.boughs[i + 1].y - LID }))); }
  else if (end) floors.push({ x0: X, x1: width, y, thin: 26 });
  const row: SunRow = { floor: F, trees, leaves, ...(nook ? { nook } : {}), ...(find ? { find } : {}), ...(air.length ? { air } : {}), ...(end ? { last: { x: x + end.sun, land: X, ...(out ? { out, lights: OUT.lights.map(([dx, up]) => ({ x: X + dx, y: y - up })) } : {}) } } : {}) };
  return { row, layout: { width, height: F + 900, spawn: { x: 300, floor: start > STEP.x ? F + STEP.up : F }, exit: { x: out?.door.x ?? width - 120, floor: out?.door.y ?? y }, gray: true, beats: [{ name: 'up or on', x0: 0, x1: width, floors, sun: row, ...(climbs.length ? { climbs } : {}), ...(flags.length ? { flags } : {}) }] } };
}
// (a tree is never farther than 700 from the next: upright he sees both ways and where they end from the bough. The high way is the hard one: wide leaps with air under them, and it ends)
const BOTH: Fork = { is: 'there is time for both', light: 1.4, skip: 1, on: [[185, 0], [345, 10], [485, 0]], up: [[110, 150], [330, 290]], next: [645, 0] };
const SHUTS: Fork = { is: 'the low way is shutting already: its first leaf is shut and the second folds while he still stands on the bank', light: -0.45, comes: true, skip: 1, high: 1, on: [[185, -30], [345, -60], [500, -30]], up: [[120, 150, 150], [300, 270, 150], [490, 240, 150]], next: [690, 0] };
// (its first leaf lies open in the sun, and folds as he gets there. Ground under it: he falls a step, walks on, and has seen it)
const LESSON: Fork = { is: 'low can be shut: over ground, where it costs nothing', light: 0.25, ground: 95, skip: 1, on: [[185, 0], [345, 0], [500, 0]], up: [[110, 150], [330, 290]], next: [645, 0] };
// (a leaf beside its bough's end is no more than 14 px over it: he walks on to it. Higher, he walked in under it and fell: the level check's slot, 12-25)
export const FORKS: readonly Fork[] = [
  LESSON, SHUTS, BOTH,
  { is: 'low is quick and has the light; the high way has a leap as wide as he can go, over nothing', light: 0.8, slow: 0.6, skip: 1, high: 1, on: [[185, 0], [345, 10], [505, 0]], up: [[110, 150], [415, 230]], easy: [[262, 200]], next: [690, 0] },
  { is: 'the next tree is high, and the low way nearly gone', light: -0.1, slow: 0.6, comes: true, skip: 2, high: 1, on: [[185, 0], [345, 20], [490, 50]], up: [[110, 92, 150, 0.5], [320, 232]], next: [640, 210] },
  { is: 'a great trunk before the sun: hold on to the vine till the light comes', light: 2.9, slow: 0.6, high: 1, run: 560, air: [462, 290], trunk: { ahead: 420, wide: 260 }, vine: [370, 520, -30], on: [[185, 0], [565, 0, 160]], up: [[110, 150], [575, 290, 160]], next: [730, 0] },
  { is: 'down: low is a drop, and quick', light: 0.6, slow: 0.9, skip: 1, high: 1, on: [[200, -110], [380, -140]], up: [[130, 130], [430, 200]], easy: [[280, 170]], next: [600, 0] },
  { is: 'the trunk once more, the hill close behind it', light: 2.1, slow: 0.6, high: 1, run: 420, trunk: { ahead: 240, wide: 220 }, vine: [370, 520, -30], on: [[185, 0], [565, 0, 160]], up: [[110, 150], [580, 300, 160]], next: [750, 130] },
  { is: 'a crown over the way: the treetops lie dark already, low is gold: on', light: 0.9, slow: 0.6, skip: 1, trunk: { ahead: 430, wide: 800, stays: true }, on: [[185, 0], [345, 10]], up: [[120, 180], [330, 290]], next: [530, 0] },
  { is: 'the low way is a trap: up', light: -0.35, slow: 0.6, skip: 2, high: 1, breath: 0.6, comes: true, on: [[185, 0], [345, 0], [490, 10]], up: [[120, 90, 150, 0.8], [325, 225, 150]], next: [640, 120] },
  // (every step a child must make: the next leaf's near edge is within 50 px or so of straight up, for a thumb that leans late: READ-1 measured 28 to 56 px after 0.3 s. Only the leap he may choose is wide)
  // the sun is nearly gone: its last light lies flat and rises. No petals, no way but up; and where he can't leap so high, the shadow lifts him
  { is: 'the climb', light: 1.1, lean: 6, v: 850, on: [], up: [[60, 92, 150], [150, 225, 150], [50, 362, 150], [150, 505, 150]], next: [80, 645] },
  { is: 'still up or on, two ladders at once: right, two steps and a petal, going dark, and it throws him; left, three steps, gold', light: 0.85, lean: 6, v: 800, bare: 'first', on: [[130, 14], [135, 244]], up: [[-185, 105], [-225, 215], [-140, 320]], easy: [[-100, 80]], both: [[40, 392], [130, 525], [45, 655]], next: [90, 790] },
  { is: 'quicker', light: 0.7, lean: 6, v: 850, on: [], up: [[90, 145], [185, 360, 112, 0.5], [85, 495], [185, 710, 112, 0.5]], next: [90, 845] }, // (who is thrown on to its second leaf, or its fourth, has the time to see where he is: 0.5 s more, 12-26)
  { is: 'near the top, two ladders once more, the other way round', light: 0.8, lean: 6, v: 800, bare: 'first', on: [[-125, 14], [-95, 244]], up: [[190, 105], [210, 215], [145, 320, 112, 0.6]], easy: [[105, 85]], both: [[20, 397, 112, 0.6], [60, 605], [150, 735]], next: [282, 950] }, // (who stays on its second high leaf is thrown on to these two: they hold 0.6 s longer, or both were shut as he came down; ENG-BOTS2, 12-26)
];
/** THE WAY OUT, from the ground beyond the last leaf on [from, to, how much higher] (px): he brings the light. Its first shut leaf hangs over solid ground and is the only way up; then two flights of shut leaves, each over
 *  a long low bough: a fall costs the walk back. From the first low bough only that leaf gets him up, from the second one hop back to the bough before it */
const OUT = {
  low: [[0, 1354, 0], [1354, 2344, 220]], boughs: [[540, 740, 235], [1320, 1560, 350], [2310, 3180, 530]],
  /** NOBODY WALKS BACK (the lead, 12-26; SCOUT-W6 ran on under everything to a wall, and the leaf opened 900 px behind them): under the first bough stands a trunk, and he stops there with its leaf over his head; and each low
   *  bough goes up in two steps to the trunk at its end, where the last leaf of the flight hangs over him who fell or never went up, and opens as his lights come. The bough itself stays out of his own reach there */
  steps: [[980, 1130, 70], [1130, 1320, 140], [1945, 2100, 272], [2100, 2310, 325]],
  leaves: [[470, 120], [885, 245], [1068, 265], [1250, 285], [1710, 358], [1886, 400], [2062, 440], [2240, 470]], /** these of its leaves have a petal: it is there when the lights have opened the leaf */ petals: [0, 2, 4, 6] as readonly number[], lights: [[260, 90], [650, 330], [1400, 450], [1510, 480], [2480, 630]], door: [2780, 530],
  /** the ground goes on so far beyond the door: he and what is said there stand on the screen */ past: 400,
} as const;
/** a trunk under a bough goes up into its wood, so near its top (px): lower, he slipped in between the two and fell behind it */
const LID = 6;
/** the hollow trunk (px from its door): how wide it is inside, where the patch lies, how long the room at the top is */
const HOLLOW = { wide: 470, patch: 410, room: 250 } as const;
const REST: Fork = { is: 'a hollow trunk: the shadow waits at the door', light: 0.4, hollow: true, on: [], up: [[300, 120], [120, 235]], next: [350, 330] };
/* (12-26: where the low way is shut as he comes, the first leaf of the high one is one plain hop up, not two: whoever does as Dot says comes there late, with the shadow at his heels, and lost a try in three) */
/** THE WAY IN: evening, all of it gold, no shadow anywhere yet. He may take every way there is, and learns by it that a leaf carries him, that there are two ways, and to climb a vine, before anything comes after him.
 *  At the end of a long bough he looks back once: there it is */
const FAR = 15;
/** the first ground runs on, plain, 1,300 px from where he starts (300), and a step more: safeStart.test.ts, for whoever just runs */
const START = 1530;
/** these of the leaves that open one after the other in the last light have a petal */
const KEPT_PETALS: readonly number[] = [0, 3];
const WAY_IN: readonly Fork[] = [
  { is: 'two leaves over ground', light: FAR + 8 /* (he starts far before its bough: none to be seen there either) */, ground: 95, on: [[190, 0], [355, 20]], up: [], next: [530, 40] },
  { is: 'a stair of leaves', light: FAR, skip: 1, on: [[180, 60], [330, 130], [480, 190]], up: [], next: [650, 230] },
  { is: 'low or high, and gold both ways', light: FAR, skip: 1, high: 1, on: [[185, -20], [345, -30], [505, -10]], up: [[110, 150], [290, 290], [470, 290]], next: [690, 40] },
  { is: 'a vine up to the roof of the wood', light: FAR, vine: [205, 520, -30], on: [[345, 215], [495, 255]], up: [], next: [660, 300] },
];
/** the leaf as a springboard, where it costs nothing: over ground, the only way on, and it trembles long. He leaps too early, falls a step, and while he tries again it folds under him, and up he goes */
const THROW: Fork = { is: 'the throw: one leaf, and the next bough too high for his own leap', light: 1, comes: true, ground: 75, throws: true, on: [], up: [[205, 0, 150, 1]], next: [430, 210] };
/** the climb is this one of them */
const CLIMB = FORKS.findIndex((f) => f.is === 'the climb');
// (TWO FLAGS, the lead 12-25: past the place where he looks back, his eyes free again; and out of the hollow, clear of the quiet place's light, before the climb. A run the phone cut off goes on there: SunPiece.restored)
const LEVEL: readonly Fork[] = [...WAY_IN, { is: 'a long bough: he looks back, and there it is, and what he ran over folds behind him', light: 0.75, wakes: true, whole: true, flag: 420, on: [], up: [], next: [700, 0] }, { ...LESSON, comes: true }, ...FORKS.slice(1, CLIMB).flatMap((f) => (f === BOTH ? [f, THROW] : [f])).map((f) => (f.up.length === 2 && f.is.startsWith('low is quick') ? { ...f, find: [565, 455] as const } : f)), REST, { ...FORKS[CLIMB], run: HOLLOW.room, comes: true, flag: -20 }, ...FORKS.slice(CLIMB + 1)];
/** the forks of the level that are the way in */
export const WAY_IN_TREES = WAY_IN.length;
export const sunFirst = () => grove([BOTH, { ...SHUTS, light: -0.4 }]);
export const sunAll = (s: Setting = 'normal') => grove(FORKS, END, s);
const END = { bough: 440, sun: 350, /* (one running hop apart, from edge to leaf: whoever never lifts the thumb comes down on each; SCOUT-W6, 12-26) */ kept: [[610, 10], [835, 40], [1060, 20], [1285, 50], [1510, 25]] as Steps, land: 1620 };
export const sunLevel = (s: Setting = 'normal') => grove(LEVEL, { ...END, out: true }, s, FLOOR + 1290, START);
export const sunLayout = (what: SunToy = 'all', s: Setting = 'normal'): DirectLayout => (what === 'first' ? sunFirst() : what === 'level' ? sunLevel(s) : sunAll(s)).layout;
export const sunToyLayout = (s: Setting): DirectLayout => sunLayout('all', s);
/** he runs a long way after the sun: the great rock goes by, then the far one, then the sun stands before him, then the towers; and the rock is long gone */
export const SUN_TRAVEL = { far: 0.165, mid: 0.3, near: 0.5 } as const;
export const sunPaintLayout = (s: Setting, what: SunToy = 'level'): DirectLayout => { const { gray: _gray, ...l } = sunLayout(what, s); return { ...l, travel: SUN_TRAVEL, beats: l.beats.map((b) => ({ ...b, floors: b.floors?.map((f) => ({ ...f, kit: true as const })), ...(b.climbs ? { climbs: b.climbs.map((c) => ({ ...c, hung: c.x - HANGS })) } : {}) })) }; };
