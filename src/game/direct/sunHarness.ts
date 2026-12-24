/**
 * UP OR ON?, a gray toy (8-1; ENG-W5T; sunLeaves.ts, pieces/sunPiece.ts, direct/lay.ts Beat.sun): `window.__play('8-81')` or `?fixture=sun`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id.
 *   'first'  the one thing alone: one fork, twice, 20 seconds
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { SUN, type LeafRow, type SunRow, type SunTree } from '../sunLeaves.ts';

export const SUN_TOY = '8-81';
export const SUN_WORDS = { name: 'As the Light Goes', description: 'Up or on?' } as const;
export type SunToy = 'first';
const F = 1900;
/** one tree's question: its leaves from its bough on [how far along, how much higher], the low way and the high one; how long the low way's first leaf has its light when the shadow sets off (s) */
interface Fork { on: ReadonlyArray<readonly [number, number]>; up: ReadonlyArray<readonly [number, number]>; next: readonly [number, number]; light: number; v?: number; lean?: number; bare?: true }
function grove(forks: readonly Fork[]): { layout: DirectLayout; row: SunRow } {
  const trees: SunTree[] = [], leaves: LeafRow[] = [], floors: Floor[] = [];
  let x = 420, y = F, foot = -Infinity;
  for (const f of forks) {
    const v = f.v ?? SUN.v, lean = f.lean ?? SUN.lean, first = f.on[0] ?? f.up[0];
    foot = Math.max(foot, x + first[0] - v * f.light + lean * (F - (y - first[1])));
    trees.push({ x, y, foot, ...(f.v ? { v } : {}), ...(f.lean ? { lean } : {}) });
    f.on.forEach(([dx, up]) => leaves.push({ x: x + dx, y: y - up, way: 'on', ...(f.bare ? {} : { petal: true as const }) }));
    f.up.forEach(([dx, up]) => leaves.push({ x: x + dx, y: y - up, way: 'up' }));
    x += f.next[0]; y -= f.next[1];
  }
  trees.push({ x, y, foot: foot + 4000 });
  trees.forEach((t, i) => floors.push(i ? i < trees.length - 1 ? { x0: t.x - 75, x1: t.x + 75, y: t.y, thin: 26 } : { x0: t.x - 75, x1: t.x + 700, y: t.y, style: 'moss_stone' } : { x0: 0, x1: t.x + 75, y: t.y, style: 'moss_stone' }));
  const width = x + 700, row: SunRow = { floor: F, trees, leaves };
  return { row, layout: { width, height: F + 900, spawn: { x: 300, floor: F }, exit: { x: width - 120, floor: y }, gray: true, beats: [{ name: 'up or on', x0: 0, x1: width, floors, sun: row }] } };
}
export const sunFirst = () => grove([
  // the first time there is time for both
  { light: 1.6, on: [[185, 0], [345, 10], [505, 0]], up: [[110, 150], [260, 290], [430, 300], [590, 290]], next: [700, 0] },
  // the second time the low way is shutting already
  { light: 0, on: [[185, 0], [345, -10], [505, 0], [665, 0]], up: [[110, 150], [250, 290], [420, 310], [590, 300], [750, 280]], next: [860, 0] },
]);
export const sunLayout = (_what: SunToy = 'first'): DirectLayout => sunFirst().layout;
export const sunToyLayout = (_s: Setting): DirectLayout => sunLayout();
