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
const F = 2900;
type Steps = ReadonlyArray<readonly [number, number]>;
/** one tree's question: its leaves from its bough on [how far along, how much higher], the low way and the high one; how long the low way's first leaf has its light when the shadow sets off (s) */
interface Fork { on: Steps; up: Steps; next: readonly [number, number]; light: number; v?: number; lean?: number; trunk?: { ahead: number; wide: number }; /** a vine: how far along, from so much over the bough to so much */ vine?: readonly [number, number, number]; /** its bough is so much longer on the near side: a run, and a breath (px) */ run?: number; /** (what it is for) */ is: string }
function grove(forks: readonly Fork[], end?: { kept: Steps; door: number }): { layout: DirectLayout; row: SunRow } {
  const trees: SunTree[] = [], leaves: LeafRow[] = [], floors: Floor[] = [], climbs: Climb[] = [];
  let x = 420, y = F;
  for (const f of forks) {
    x += f.run ?? 0;
    const v = f.v ?? SUN.v, lean = f.lean ?? SUN.lean, first = f.on[0] ?? f.up[0];
    trees.push({ x, y, edge: x + first[0] - v * f.light + lean * first[1], ...(f.v ? { v } : {}), ...(f.lean ? { lean } : {}), ...(f.trunk ? { trunk: f.trunk } : {}), ...(f.vine ? { vine: { x: x + f.vine[0], top: y - f.vine[1], bottom: y - f.vine[2] } } : {}) });
    f.on.forEach(([dx, up]) => leaves.push({ x: x + dx, y: y - up, way: 'on', of: trees.length - 1, petal: true }));
    f.up.forEach(([dx, up]) => leaves.push({ x: x + dx, y: y - up, way: 'up', of: trees.length - 1 }));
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
const BOTH: Fork = { is: 'there is time for both', light: 1.6, on: [[185, 0], [345, 10], [505, 0]], up: [[110, 150], [260, 290], [430, 300], [590, 290]], next: [700, 0] };
const SHUTS: Fork = { is: 'the low way is shutting already', light: 0, on: [[185, 0], [345, -10], [505, 0], [665, 0]], up: [[110, 150], [250, 290], [420, 310], [590, 300], [750, 280]], next: [860, 0] };
export const FORKS: readonly Fork[] = [
  BOTH, SHUTS,
  { is: 'the next tree is high: the low way has its climb at the end', light: 0.6, on: [[185, 0], [345, 20], [500, 40]], up: [[110, 150], [260, 280], [430, 300]], next: [610, 210] },
  { is: 'the high way ends: who went up comes down on what is left of the low one', light: 0.5, on: [[185, 0], [345, 10], [505, 0], [665, 0]], up: [[120, 150], [270, 280]], next: [850, 0] },
  { is: 'a great trunk before the sun: hold on to the vine till the light comes', light: 2.9, run: 560, trunk: { ahead: 420, wide: 260 }, vine: [350, 520, -30], on: [[185, 0], [505, 0], [665, 0]], up: [[110, 150], [230, 290], [510, 290], [680, 280]], next: [850, 0] },
  { is: 'and once more, the low way shutting behind it', light: 2.1, run: 420, trunk: { ahead: 240, wide: 220 }, vine: [350, 520, -30], on: [[185, 0], [505, 0], [665, 20], [820, 20]], up: [[110, 150], [230, 290], [510, 300], [670, 310], [830, 310]], next: [980, 130] },
  { is: 'down: low is a drop, and quick', light: 0.3, on: [[200, -110], [380, -160], [560, -130]], up: [[150, 110], [320, 170], [500, 150], [660, 60]], next: [760, 0] },
  // the sun is nearly gone: the edge lies flat and rises
  { is: 'the climb: on under the next bough, or straight up', light: 0.7, lean: 5, v: 900, on: [[180, 20], [330, 50]], up: [[70, 150]], next: [300, 270] },
  { is: 'quicker', light: 0.4, lean: 5, v: 1100, on: [[180, 20], [330, 60]], up: [[70, 150]], next: [300, 280] },
  { is: 'quicker', light: 0.2, lean: 5, v: 1300, on: [[180, 20], [330, 60]], up: [[80, 160]], next: [310, 290] },
  // no way but up: the shadow itself throws him
  { is: 'the shadow lifts him from leaf to leaf', light: 0.6, lean: 6, v: 1200, on: [], up: [[120, 60], [170, 295], [110, 530], [180, 765]], next: [260, 1000] },
];
export const sunFirst = () => grove([BOTH, SHUTS]);
export const sunAll = () => grove(FORKS, { kept: [[430, 170], [640, 200], [850, 170], [1060, 205], [1270, 175]], door: 1800 });
export const sunLayout = (what: SunToy = 'all'): DirectLayout => (what === 'first' ? sunFirst() : sunAll()).layout;
export const sunToyLayout = (_s: Setting): DirectLayout => sunLayout();
