/**
 * THE TREE THAT WON'T GO TO BED, a gray toy (8-8; ENG-W6LIGHTS; nightTree.ts, pieces/nightTreePiece.ts, direct/lay.ts Beat.nightTree): `window.__play('8-88')` or `?fixture=night-tree`, DEV only; in
 * no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. No goal, no end: everybody in bed, he too, and it is another night.
 *   'two'    two animals and three hollows (the lead)      'three'  three tayras, four hollows: they fill, and shut      'all'  the seven, in their order, and eight hollows (SCOUT-W7)
 *   'first'  a small tree with two animals; he sleeps, and wakes at the foot of the great one with the seven (the lead)
 */
import type { DirectLayout, Setting } from './lay.ts';
import type { NightTreeRow } from '../nightTree.ts';
import { BIG, boughs, CROWN, doors, ends, F, LEVEL, log, QUIET, SLY_88, SMALL, SMALL_88, TWINS_88, W, X } from './level88.ts';

export const NIGHT_TREE_TOY = '8-88';
export const NIGHT_TREE_WORDS = { name: 'They Should Be in Bed', description: 'One tree, one screen, and nobody sleeps.' } as const;
/** he does nothing about the one who only pretends */
export const NIGHT_TREE_SLY = SLY_88, NIGHT_TREE_TWINS = TWINS_88;
export type TreeToy = 'two' | 'three' | 'all' | 'first' | 'light3' | 'light7' | 'quiet' | 'nest' | 'crown' | 'w88' | 'tiptoe';
const ONE: Readonly<Record<'two' | 'three' | 'all', NightTreeRow>> = {
  two: { again: true, x: X, w: W, floor: F, boughs, log: { ...log, bumps: 1 }, hollows: ends([3, -1], [3, 1], [0, 1]), every: 9, about: 2, beasts: [{ kind: 'tayra', hollow: 0 }, { kind: 'ocelot', hollow: 1 }] },
  three: { again: true, x: X, w: W, floor: F, boughs, log: { ...log, bumps: 1 }, hollows: ends([3, -1], [3, 1], [1, -1], [0, 1]), every: 12, about: 2, beasts: [{ kind: 'tayra', hollow: 0 }, { kind: 'tayra', hollow: 1 }, { kind: 'tayra', hollow: 0 }] },
  all: { again: true, x: X, w: W, floor: F, boughs, log: { ...log, bumps: 3 }, hollows: ends([3, -1], [3, 1], [2, -1], [2, 1], [1, -1], [1, 1], [0, -1], [0, 1]), every: 14, about: 3,
    beasts: [{ kind: 'tayra', hollow: 0 }, { kind: 'tayra', hollow: 1 }, { kind: 'ocelot', hollow: 0 }, { kind: 'tayra', hollow: 1 }, { kind: 'ocelot', hollow: 0 }, { kind: 'harpy', hollow: 1 }, { kind: 'harpy', hollow: 0, quick: 1.4 }] },
};
export const TREES: Readonly<Record<Exclude<TreeToy, 'w88' | 'tiptoe'>, NightTreeRow>> = {
  ...ONE,
  first: { ...SMALL_88, next: { ...ONE.all, again: undefined, x: BIG } },
  // (the cradle alone: one hunter, and the nest in the gap she walks beside)
  nest: { x: X, w: SMALL, floor: F, boughs: [{ up: 1, x0: 0, x1: 250 }, { up: 1, x0: 370, x1: SMALL }, { up: 2, x0: 0, x1: 170 }, { up: 2, x0: 290, x1: SMALL }], hollows: ends([2, 1], [0, 1]), beasts: [{ kind: 'ocelot', hollow: 0 }], nest: { x: 230, up: 2 }, light: true },
  crown: CROWN,
  light3: { ...ONE.three, light: true }, light7: { ...ONE.all, light: true, again: undefined }, quiet: QUIET,
};
export function nightTreeLayout(what: TreeToy = 'two', tree: NightTreeRow = what === 'w88' ? LEVEL : TREES[what === 'tiptoe' ? 'two' : what]): DirectLayout {
  if (what === 'tiptoe') return tiptoeLayout();
  const sly = [tree, tree.next, tree.next?.next].find((q) => q?.sly !== undefined), last = tree.next?.next ?? tree.next ?? tree, width = last.x + last.w + X;
  return {
    width, height: F + 900, spawn: { x: X + tree.w * 0.75, floor: F }, exit: { x: width - 60, floor: F }, gray: true,
    beats: [{ name: 'one tree', x0: 0, x1: width, floors: [{ x0: 0, x1: width, y: F, style: 'moss_stone' }], nightTree: tree, ...(sly ? { says: [{ x: sly.x - 40, text: NIGHT_TREE_SLY, story: 'Dot' as const, on: 'tree:sly', passX: sly.x + sly.w + 400 }] } : {}) }],
  };
}
export const nightTreeToyLayout = (_s: Setting): DirectLayout => nightTreeLayout();
/** THREE DOORS by themselves (12-24) */
export function tiptoeLayout(): DirectLayout {
  const x0 = 900, width = 2300;
  return { width, height: F + 900, spawn: { x: x0 + 26, floor: F }, exit: { x: width - 60, floor: F }, gray: true, beats: [{ name: 'three doors', x0: 0, x1: width, floors: [{ x0: 0, x1: width, y: F, style: 'moss_stone' }], tiptoe: doors(x0) }] };
}
