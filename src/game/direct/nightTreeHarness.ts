/**
 * THE TREE THAT WON'T GO TO BED, a gray toy (8-8; ENG-W6LIGHTS; nightTree.ts, pieces/nightTreePiece.ts, direct/lay.ts Beat.nightTree): `window.__play('8-88')` or `?fixture=night-tree`, DEV only; in
 * no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. No goal, no end: everybody in bed, he too, and it is another night.
 *   'two'    two animals and three hollows (the lead)      'three'  three tayras, four hollows: they fill, and shut      'all'  the seven, in their order, and eight hollows (SCOUT-W7)
 *   'first'  a small tree with two animals; he sleeps, and wakes at the foot of the great one with the seven (the lead)
 */
import type { DirectLayout, Setting } from './lay.ts';
import type { NightTreeRow } from '../nightTree.ts';
import type { TipRow } from '../tiptoe.ts';

export const NIGHT_TREE_TOY = '8-88';
export const NIGHT_TREE_WORDS = { name: 'They Should Be in Bed', description: 'One tree, one screen, and nobody sleeps.' } as const;
/** he does nothing about the one who only pretends */
export const NIGHT_TREE_SLY = 'She only pretends. Look at her, and walk!';
export type TreeToy = 'two' | 'three' | 'all' | 'first' | 'light3' | 'light7' | 'quiet' | 'nest' | 'crown' | 'w88' | 'tiptoe';
const F = 1200, X = 700, W = 560;
const boughs = [{ up: 1, x0: 0, x1: 290 }, { up: 1, x0: 410, x1: W }, { up: 2, x0: 0, x1: 150 }, { up: 2, x0: 270, x1: W }, { up: 3, x0: 0, x1: 225 }, { up: 3, x0: 335, x1: W }], log = { x: 180, w: 84, over: 96 };
const ends = (...h: Array<[number, -1 | 1]>) => h.map(([up, end]) => ({ up, end }));
const SMALL = 500, BIG = X + SMALL + 1500;
/** LIGHT SLEEPERS: eight to put to bed. Two friends first, by themselves, before anybody sleeps; later two again, and one of them the harpy with wings, whom only her friend's yawn puts down (nightTree.ts, TWO FRIENDS); a hollow each, one for two friends, and one over; each one in bed takes an end of a bough, and which are left he has chosen himself by the beds he filled. The last is the quickest */
const QUIET: NightTreeRow = { x: X, w: W, floor: F, light: true, boughs, log: { ...log, bumps: 2 }, hollows: ends([3, -1], [3, 1], [2, -1], [2, 1], [1, -1], [1, 1], [0, 1]), every: 12, about: 2,
  beasts: [{ kind: 'tayra', hollow: 0 }, { kind: 'tayra', hollow: 0, twin: true }, { kind: 'ocelot', hollow: 1 }, { kind: 'tayra', hollow: 0 }, { kind: 'harpy', hollow: 0, wings: true, twin: true }, { kind: 'ocelot', hollow: 0 }, { kind: 'harpy', hollow: 1 }, { kind: 'tayra', hollow: 0, quick: 1.5 }] };
/** From BOTH lower boughs he can get up, the upper gap being wider than the lower by more than his body on each side: the right one was covered whole by the bough over it, and he hopped under one who lay up
 *  there for 40 s and more, his head on that bough (READ-1, cold, 12-24). Taken away, it left nowhere to bump the upper right one from. So too the first tree of the level (nightTreeLayout) */
/** THE CROWN: two storeys, three hunters, and the babies' nest in the gap of the upper one (cradle.ts), where all three stroll: he may bump them in the middle of their boughs, or rock the nest. The harpy last */
const CROWN: NightTreeRow = { x: X, w: 540, floor: F, light: true, boughs: [{ up: 1, x0: 0, x1: 220 }, { up: 1, x0: 320, x1: 540 }, { up: 2, x0: 0, x1: 160 }, { up: 2, x0: 380, x1: 540 }], hollows: ends([2, 1], [2, -1], [1, -1], [0, 1]), every: 12, about: 2, nest: { x: 270, up: 2 },
  beasts: [{ kind: 'tayra', hollow: 0 }, { kind: 'ocelot', hollow: 1 }, { kind: 'harpy', hollow: 0, wings: true }] };
const ONE: Readonly<Record<'two' | 'three' | 'all', NightTreeRow>> = {
  two: { again: true, x: X, w: W, floor: F, boughs, log: { ...log, bumps: 1 }, hollows: ends([3, -1], [3, 1], [0, 1]), every: 9, about: 2, beasts: [{ kind: 'tayra', hollow: 0 }, { kind: 'ocelot', hollow: 1 }] },
  three: { again: true, x: X, w: W, floor: F, boughs, log: { ...log, bumps: 1 }, hollows: ends([3, -1], [3, 1], [1, -1], [0, 1]), every: 12, about: 2, beasts: [{ kind: 'tayra', hollow: 0 }, { kind: 'tayra', hollow: 1 }, { kind: 'tayra', hollow: 0 }] },
  all: { again: true, x: X, w: W, floor: F, boughs, log: { ...log, bumps: 3 }, hollows: ends([3, -1], [3, 1], [2, -1], [2, 1], [1, -1], [1, 1], [0, -1], [0, 1]), every: 14, about: 3,
    beasts: [{ kind: 'tayra', hollow: 0 }, { kind: 'tayra', hollow: 1 }, { kind: 'ocelot', hollow: 0 }, { kind: 'tayra', hollow: 1 }, { kind: 'ocelot', hollow: 0 }, { kind: 'harpy', hollow: 1 }, { kind: 'harpy', hollow: 0, quick: 1.4 }] },
};
export const TREES: Readonly<Record<Exclude<TreeToy, 'w88' | 'tiptoe'>, NightTreeRow>> = {
  ...ONE,
  first: { x: X, w: SMALL, floor: F, boughs: [{ up: 1, x0: 0, x1: 250 }, { up: 1, x0: 370, x1: SMALL }, { up: 2, x0: 0, x1: 150 }, { up: 2, x0: 270, x1: SMALL }], log: { x: 130, w: 84, over: 96, bumps: 1 }, hollows: ends([2, -1], [2, 1], [0, 1]), every: 9, about: 2,
    beasts: [{ kind: 'tayra', hollow: 0 }, { kind: 'ocelot', hollow: 1 }], next: { ...ONE.all, again: undefined, x: BIG } },
  // (the cradle alone: one hunter, and the nest in the gap she walks beside)
  nest: { x: X, w: SMALL, floor: F, boughs: [{ up: 1, x0: 0, x1: 250 }, { up: 1, x0: 370, x1: SMALL }, { up: 2, x0: 0, x1: 170 }, { up: 2, x0: 290, x1: SMALL }], hollows: ends([2, 1], [0, 1]), beasts: [{ kind: 'ocelot', hollow: 0 }], nest: { x: 230, up: 2 }, light: true },
  crown: CROWN,
  light3: { ...ONE.three, light: true }, light7: { ...ONE.all, light: true, again: undefined }, quiet: QUIET,
};
/** the three doors, from x0: a tayra; two friends, the second's ear late; the bird, half out, and he goes under her (tiptoe.ts) */
const doors = (x0: number): TipRow => ({ x0, x1: x0 + 470, y: F, babe: 92, nest: 52, doors: [{ at: 336, who: ['tayra'] }, { at: 340, who: ['ocelot', 'ocelot'] }, { at: 316, who: ['harpy'], over: true }] });
/** THE LEVEL (12-24, READ-1 and DIRECT-64 cold; the lead): a small tree with two, where they knock on his head first; the middle one with two pairs of friends and a cat between them (three singles at its end were once too often); the three doors, with one
 *  more to carry; and the crown, whose nest answers only his push */
/** (its beds are where a bough has no way up: the lowest right one and the left one over it are covered whole. With those two gone he had hopped there for nothing) */
const FIVE: NightTreeRow = { ...QUIET, sly: 2, beasts: QUIET.beasts.slice(0, 5), hollows: ends([3, -1], [2, -1], [1, 1], [0, 1]) }, VIA = BIG + W + 1200, LAST = VIA + 470 + 1500;
const LEVEL: NightTreeRow = { ...TREES.first, w: 520, boughs: [{ up: 1, x0: 0, x1: 210 }, { up: 1, x0: 310, x1: 520 }, { up: 2, x0: 0, x1: 150 }, { up: 2, x0: 370, x1: 520 }], gives: 2, knocks: true, next: { ...FIVE, x: BIG, via: doors(VIA), next: { ...CROWN, x: LAST } } };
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
