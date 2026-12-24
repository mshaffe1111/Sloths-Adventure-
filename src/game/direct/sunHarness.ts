/**
 * UP OR ON?, a gray toy (8-1; ENG-W5T; sunLeaves.ts, pieces/sunPiece.ts, direct/lay.ts Beat.sun): `window.__play('8-81')` or `?fixture=sun`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id.
 *   'first'  the one thing alone: one fork, twice, 20 seconds
 *   'all'    from the first fork to the feather
 */
import type { Climb, DirectLayout, Floor, Setting } from './lay.ts';
import { SUN, type LeafRow, type SunRow, type SunTree } from '../sunLeaves.ts';

export const SUN_TOY = '8-81';
export const SUN_WORDS = { name: 'As the Light Goes', description: 'Up or on?' } as const;
export type SunToy = 'first' | 'all';
const F = 4700;
type Steps = ReadonlyArray<readonly [number, number]>;
/** one tree's question: its leaves from its bough on [how far along, how much higher], the low way and the high one; how long the low way's first leaf has its light when the shadow sets off (s) */
interface Fork { on: Steps; up: Steps; /** and where the two ways are one again */ both?: Steps; /** no petals */ bare?: true; /** ground under all of it, so far down (px): the lesson, where a fall costs nothing */ ground?: number; /** on Easy these leaves stand in its wide leap */ easy?: Steps; next: readonly [number, number]; light: number; v?: number; lean?: number; trunk?: { ahead: number; wide: number }; /** a vine: how far along, from so much over the bough to so much */ vine?: readonly [number, number, number]; /** its bough is so much longer on the near side: a run, and a breath (px) */ run?: number; /** (what it is for) */ is: string }
/** Easy: the shadow comes at this share of its pace */
const EASY_V = 0.8;
function grove(forks: readonly Fork[], end?: { kept: Steps; door: number }, s: Setting = 'normal'): { layout: DirectLayout; row: SunRow } {
  const trees: SunTree[] = [], leaves: LeafRow[] = [], floors: Floor[] = [], climbs: Climb[] = [];
  let x = 420, y = F;
  for (const f of forks) {
    x += f.run ?? 0;
    const v = f.v ?? SUN.v, lean = f.lean ?? SUN.lean, first = f.on[0] ?? f.up[0];
    trees.push({ x, y, edge: x + first[0] - v * f.light + lean * first[1], ...(f.v || s === 'easy' ? { v: s === 'easy' ? v * EASY_V : v } : {}), ...(f.ground ? { ground: y + f.ground } : {}), ...(f.lean ? { lean } : {}), ...(f.trunk ? { trunk: f.trunk } : {}), ...(f.vine ? { vine: { x: x + f.vine[0], top: y - f.vine[1], bottom: y - f.vine[2] } } : {}) });
    f.on.forEach(([dx, up]) => leaves.push({ x: x + dx, y: y - up, way: 'on', of: trees.length - 1, ...(f.bare ? {} : { petal: true as const }) }));
    f.up.forEach(([dx, up]) => leaves.push({ x: x + dx, y: y - up, way: 'up', of: trees.length - 1 }));
    if (s === 'easy') f.easy?.forEach(([dx, up]) => leaves.push({ x: x + dx, y: y - up, way: 'up', of: trees.length - 1 }));
    if (f.ground) floors.push({ x0: x + 75, x1: x + f.next[0] + 75, y: y + f.ground, style: 'moss_stone' });
    f.both?.forEach(([dx, up]) => leaves.push({ x: x + dx, y: y - up, of: trees.length - 1 }));
    if (f.vine) climbs.push({ x: x + f.vine[0], top: y - f.vine[1], bottom: y - f.vine[2] });
    x += f.next[0]; y -= f.next[1];
  }
  trees.push({ x, y, edge: end ? x - 200 : x + 40 });
  end?.kept.forEach(([dx, up]) => leaves.push({ x: x + dx, y: y - up, kept: true }));
  const last = trees.length - 1, width = x + (end?.door ?? 600) + 160;
  trees.forEach((t, i) => floors.push(i && i < last ? { x0: t.x - 75 - (forks[i].run ?? 0), x1: t.x + 75, y: t.y, thin: 26 } : i ? { x0: t.x - 75, x1: width, y: t.y, thin: 40 } : { x0: 0, x1: t.x + 75, y: t.y, style: 'moss_stone' }));
  const row: SunRow = { floor: F, trees, leaves };
  return { row, layout: { width, height: F + 900, spawn: { x: 300, floor: F }, exit: { x: width - 120, floor: y }, gray: true, beats: [{ name: 'up or on', x0: 0, x1: width, floors, sun: row, ...(climbs.length ? { climbs } : {}) }] } };
}
// (a tree is never farther than 700 from the next: upright he sees both ways and where they end from the bough. The high way is the hard one: wide leaps with air under them, and it ends)
const BOTH: Fork = { is: 'there is time for both', light: 1.4, on: [[185, 0], [345, 10], [485, 0]], up: [[110, 150], [330, 290]], next: [645, 0] };
const SHUTS: Fork = { is: 'the low way is shutting already', light: 0.1, on: [[185, 0], [345, -10], [500, 0]], up: [[100, 135], [280, 265], [470, 240]], next: [690, 0] };
// (its first leaf lies open in the sun, and folds as he gets there. Ground under it: he falls a step, walks on, and has seen it)
const LESSON: Fork = { is: 'low can be shut: over ground, where it costs nothing', light: 0.25, ground: 95, on: [[185, 0], [345, 0], [500, 0]], up: [[110, 150], [330, 290]], next: [645, 0] };
export const FORKS: readonly Fork[] = [
  LESSON, SHUTS, BOTH,
  { is: 'low is quick and has the light; the high way has a leap as wide as he can go, over nothing', light: 0.8, on: [[185, 0], [345, 10], [505, 0]], up: [[110, 150], [415, 230]], easy: [[262, 200]], next: [690, 0] },
  { is: 'the next tree is high, and the low way nearly gone', light: -0.1, on: [[185, 0], [345, 20], [490, 50]], up: [[110, 150], [330, 290]], next: [640, 210] },
  { is: 'a great trunk before the sun: hold on to the vine till the light comes', light: 2.9, run: 560, trunk: { ahead: 420, wide: 260 }, vine: [350, 520, -30], on: [[185, 0], [505, 0]], up: [[110, 150], [230, 290], [510, 290]], next: [680, 0] },
  { is: 'down: low is a drop, and quick', light: 0.6, on: [[200, -110], [380, -140]], up: [[130, 130], [430, 200]], easy: [[280, 170]], next: [600, 0] },
  { is: 'the trunk once more, the hill close behind it', light: 2.1, run: 420, trunk: { ahead: 240, wide: 220 }, vine: [350, 520, -30], on: [[185, 0], [505, 0]], up: [[110, 150], [230, 290], [530, 310]], next: [700, 130] },
  { is: 'the low way is a trap: up', light: -0.5, on: [[185, 0], [345, 0], [490, 10]], up: [[120, 150], [350, 290]], next: [640, 120] },
  // the sun is nearly gone: its last light lies flat and rises. No petals, no way but up; and where he can't leap so high, the shadow lifts him
  { is: 'the climb', light: 1, lean: 6, v: 1000, on: [], up: [[60, 145], [150, 280], [50, 415], [150, 550]], next: [80, 690] },
  { is: 'still up or on: the near leaf goes dark as he looks, and throws him if he dares; the far one is gold, over a wide leap', light: 0.2, lean: 6, v: 1100, bare: true, on: [[135, 20]], up: [[270, 150]], easy: [[165, 100]], both: [[150, 265], [60, 500], [160, 635]], next: [80, 775] },
  { is: 'quicker', light: 0.3, lean: 6, v: 1250, on: [], up: [[90, 150], [200, 385], [80, 530], [190, 765]], next: [80, 905] },
  { is: 'the shadow lifts him from leaf to leaf', light: 0.1, lean: 6, v: 1400, on: [], up: [[120, 60], [170, 295], [110, 530], [180, 765]], next: [260, 1000] },
];
export const sunFirst = () => grove([BOTH, { ...SHUTS, light: -0.4 }]);
export const sunAll = (s: Setting = 'normal') => grove(FORKS, { kept: [[430, 170], [640, 200], [850, 170], [1060, 205], [1270, 175]], door: 1800 }, s);
export const sunLayout = (what: SunToy = 'all', s: Setting = 'normal'): DirectLayout => (what === 'first' ? sunFirst() : sunAll(s)).layout;
export const sunToyLayout = (s: Setting): DirectLayout => sunLayout('all', s);
