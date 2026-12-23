/**
 * THE TREE THAT WON'T GO TO BED, a gray toy (8-8; ENG-W6LIGHTS; nightTree.ts, pieces/nightTreePiece.ts, direct/lay.ts Beat.nightTree): `window.__play('8-88')` or `?fixture=night-tree`, DEV only; in
 * no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. No goal, no end: everybody in bed, he too, and it is another night.
 *   'two'    two animals and three hollows (the lead)      'three'  three tayras, four hollows: they fill, and shut      'all'  the seven, in their order, and eight hollows (SCOUT-W7)
 */
import type { DirectLayout, Setting } from './lay.ts';
import type { NightTreeRow } from '../nightTree.ts';

export const NIGHT_TREE_TOY = '8-88';
export const NIGHT_TREE_WORDS = { name: 'They Should Be in Bed', description: 'One tree, one screen, and nobody sleeps.' } as const;
export type TreeToy = 'two' | 'three' | 'all';
const F = 1200, X = 700, W = 560;
const boughs = [{ up: 1, x0: 0, x1: 290 }, { up: 1, x0: 410, x1: W }, { up: 2, x0: 0, x1: 150 }, { up: 2, x0: 270, x1: W }, { up: 3, x0: 0, x1: 225 }, { up: 3, x0: 335, x1: W }], log = { x: 180, w: 84, over: 96 };
const ends = (...h: Array<[number, -1 | 1]>) => h.map(([up, end]) => ({ up, end }));
export const TREES: Readonly<Record<TreeToy, NightTreeRow>> = {
  two: { x: X, w: W, floor: F, boughs, log: { ...log, bumps: 1 }, hollows: ends([3, -1], [3, 1], [0, 1]), every: 9, about: 2, beasts: [{ kind: 'tayra', hollow: 0 }, { kind: 'ocelot', hollow: 1 }] },
  three: { x: X, w: W, floor: F, boughs, log: { ...log, bumps: 1 }, hollows: ends([3, -1], [3, 1], [1, -1], [0, 1]), every: 12, about: 2, beasts: [{ kind: 'tayra', hollow: 0 }, { kind: 'tayra', hollow: 1 }, { kind: 'tayra', hollow: 0 }] },
  all: { x: X, w: W, floor: F, boughs, log: { ...log, bumps: 3 }, hollows: ends([3, -1], [3, 1], [2, -1], [2, 1], [1, -1], [1, 1], [0, -1], [0, 1]), every: 14, about: 3,
    beasts: [{ kind: 'tayra', hollow: 0 }, { kind: 'tayra', hollow: 1 }, { kind: 'ocelot', hollow: 0 }, { kind: 'tayra', hollow: 1 }, { kind: 'ocelot', hollow: 0 }, { kind: 'harpy', hollow: 1 }, { kind: 'harpy', hollow: 0, quick: 1.4 }] },
};
export function nightTreeLayout(what: TreeToy = 'two', tree: NightTreeRow = TREES[what]): DirectLayout {
  return {
    width: 2 * X + W, height: F + 900, spawn: { x: X + 420, floor: F }, exit: { x: 2 * X + W - 60, floor: F }, gray: true,
    beats: [{ name: 'one tree', x0: 0, x1: 2 * X + W, floors: [{ x0: 0, x1: 2 * X + W, y: F, style: 'moss_stone' }], nightTree: tree }],
  };
}
export const nightTreeToyLayout = (_s: Setting): DirectLayout => nightTreeLayout();
