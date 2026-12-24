/**
 * STAY IN THE SUN, a gray toy (8-1; ENG-W5T; sunLeaves.ts, pieces/sunPiece.ts, direct/lay.ts Beat.sun): `window.__play('8-81')` or `?fixture=sun`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id.
 *   'first'  the one thing alone: a bough, the patch, the leaves, 20 seconds
 */
import type { DirectLayout, Setting } from './lay.ts';
import { STOREY, type LeafRow, type SunRow } from '../sunLeaves.ts';

export const SUN_TOY = '8-81';
export const SUN_WORDS = { name: 'As the Light Goes', description: 'Stay in the sun!' } as const;
export type SunToy = 'first';
const F = 1900;
/** leaves one after another from here: [how far to the next one's middle, how much higher than the bough] */
const trail = (x0: number, steps: ReadonlyArray<readonly [number, number]>): LeafRow[] => { let x = x0; return steps.map(([dx, up]) => ({ x: (x += dx), y: F - up })); };
export function sunFirst(): { layout: DirectLayout; row: SunRow } {
  const U = STOREY, leaves = trail(470, [
    // along: nothing to it yet
    [150, 0], [150, 20], [160, 30], [160, 10],
    // UP: his jumps are too low. It trembles under him, he leaps in fright, and he is there
    [130, U + 10], [170, U + 30], [170, U],
    // and up again, twice running
    [130, 2 * U], [160, 2 * U + 20], [130, 3 * U + 10], [170, 3 * U + 30],
    // down over a drop, along, and up to the end
    [220, 2 * U + 60], [180, 2 * U + 20], [180, 2 * U + 40], [130, 3 * U + 30], [150, 4 * U + 20], [170, 4 * U]]);
  const last = leaves[leaves.length - 1], end = last.x + 190, top = last.y, width = end + 700;
  // (the sun goes over the leaves, its middle a little above each)
  const road = [{ x: 400, y: F - 60 }, ...leaves.filter((l, i) => i > 1 && (i === leaves.length - 1 || Math.abs(leaves[i + 1].y - l.y) > 60 || Math.abs(leaves[i - 1].y - l.y) > 60)).map((l) => ({ x: l.x, y: l.y - 60 })), { x: end + 180, y: top - 60 }];
  const row: SunRow = { road, leaves, flags: [{ x: 300, y: F, s: 0 }] };
  return { row, layout: {
    width, height: F + 900, spawn: { x: 300, floor: F }, exit: { x: width - 120, floor: top }, gray: true,
    beats: [{ name: 'the last sun', x0: 0, x1: width, floors: [{ x0: 0, x1: 520, y: F, style: 'moss_stone' }, { x0: end - 60, x1: width, y: top, style: 'moss_stone' }], sun: row }],
  } };
}
export const sunLayout = (_what: SunToy = 'first'): DirectLayout => sunFirst().layout;
export const sunToyLayout = (_s: Setting): DirectLayout => sunLayout();
