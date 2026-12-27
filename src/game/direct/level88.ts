/**
 * 8-8 "LIGHT SLEEPERS" (World 8; design SCOUT-W7's, the rules nightTree.ts, tiptoe.ts, cradle.ts, pretender.ts; ENG-W6LIGHTS): the whole tree is up, and he puts it to bed. Three trees, a screen each,
 * and three doors between the second and the third. In play the tree is played by its piece (pieces/nightTreePiece.ts); here is only what stands where. Nobody is hurt and no heart is lost in it.
 *   THE SMALL TREE    two, one after the other. They knock on his head before he has thought of anything: bump, and roll
 *   THE MIDDLE ONE    two pairs of friends, a cat between them, everybody a light sleeper; one of them only pretends. The photo album is in the fern at its foot
 *   THE THREE DOORS   a little one on his back, on tiptoe
 *   THE CROWN         three and the nest. When they are all in bed there is one bed over
 * A flag at the foot of the second tree and of the third, where he wakes: who puts the phone away comes back to that tree, and those before it are asleep (nightTreePiece.ts respawn).
 * It has no door: he sleeps, a while of nothing but that, and it is over (endsSelf). Easy is the same trees; what is kinder there is the rules' own.
 */
import { TREE, type NightTreeRow } from '../nightTree.ts';
import type { TipRow } from '../tiptoe.ts';
import type { DirectLayout, DirectLevel, Setting } from './lay.ts';

/** he does nothing about the one who only pretends to sleep: said once, and once more. What to DO; and from then on it works from every bough (pretender.ts; DIRECT-57, cold, 12-25) */
export const SLY_88 = "She's pretending. Look at her, and walk!";
/** the first of two friends is on her back: who goes with whom */
export const TWINS_88 = 'Same cap, same bed.';
/** as he comes to the last tree; the end answers it: she sits over his bed (the lead's yes, 12-25) */
export const WHO_88 = 'And who puts you to bed, Pokey?';
/** who only stands and watches: once, after so long in the small tree (s) with nobody in bed yet; the first one asleep, and it is never said, or goes (waitLine.ts; SCOUT-W6, the lead, 12-26: he heard nothing for 75 s) */
export const HOP_88 = 'Hop under them!', HOP_AFTER: Readonly<Record<Setting, number>> = { normal: 40, easy: 25 };
/** the find of this level: the photo album, crouched for beside a fern */
export const FIND_88 = 'w8_book';
/** (nobody walks from tree to tree: they stand so near that a flag is never 2,300 px from the last, and so far that none is seen from the next, sideways on a 21:9 phone) */
export const F = 1200, X = 500, W = 560;
export const boughs = [{ up: 1, x0: 0, x1: 290 }, { up: 1, x0: 410, x1: W }, { up: 2, x0: 0, x1: 150 }, { up: 2, x0: 270, x1: W }, { up: 3, x0: 0, x1: 225 }, { up: 3, x0: 335, x1: W }], log = { x: 180, w: 84, over: 96 };
export const ends = (...h: Array<[number, -1 | 1]>) => h.map(([up, end]) => ({ up, end }));
export const SMALL = 500, BIG = X + SMALL + 800;
/** LIGHT SLEEPERS: eight to put to bed. Two friends first, by themselves, before anybody sleeps; later two again, and one of them the harpy with wings, whom only her friend's yawn puts down (nightTree.ts, TWO FRIENDS); a hollow each, one for two friends, and one over; each one in bed takes an end of a bough, and which are left he has chosen himself by the beds he filled. The last is the quickest */
export const QUIET: NightTreeRow = { x: X, w: W, floor: F, light: true, boughs, log: { ...log, bumps: 2 }, hollows: ends([3, -1], [3, 1], [2, -1], [2, 1], [1, -1], [1, 1], [0, 1]), every: 12, about: 2,
  beasts: [{ kind: 'tayra', hollow: 0 }, { kind: 'tayra', hollow: 0, twin: true }, { kind: 'ocelot', hollow: 1 }, { kind: 'tayra', hollow: 0 }, { kind: 'harpy', hollow: 0, wings: true, twin: true }, { kind: 'ocelot', hollow: 0 }, { kind: 'harpy', hollow: 1 }, { kind: 'tayra', hollow: 0, quick: 1.5 }] };
/** From BOTH lower boughs he can get up, the upper gap being wider than the lower by more than his body on each side: the right one was covered whole by the bough over it, and he hopped under one who lay up
 *  there for 40 s and more, his head on that bough (READ-1, cold, 12-24). Taken away, it left nowhere to bump the upper right one from. So too the first tree of the level (nightTreeLayout) */
/** THE CROWN: two storeys, three hunters, and the babies' nest in the gap of the upper one (cradle.ts), where all three stroll: he may bump them in the middle of their boughs, or rock the nest. The harpy last */
export const CROWN: NightTreeRow = { x: X, w: 540, floor: F, light: true, boughs: [{ up: 1, x0: 0, x1: 220 }, { up: 1, x0: 320, x1: 540 }, { up: 2, x0: 0, x1: 160 }, { up: 2, x0: 380, x1: 540 }], hollows: ends([2, 1], [2, -1], [1, -1], [0, 1]), every: 12, about: 2, nest: { x: 270, up: 2 },
  beasts: [{ kind: 'tayra', hollow: 0 }, { kind: 'ocelot', hollow: 1 }, { kind: 'harpy', hollow: 0, wings: true }] };
/** the small tree */
export const SMALL_88: NightTreeRow = { x: X, w: SMALL, floor: F, boughs: [{ up: 1, x0: 0, x1: 250 }, { up: 1, x0: 370, x1: SMALL }, { up: 2, x0: 0, x1: 150 }, { up: 2, x0: 270, x1: SMALL }], log: { x: 130, w: 84, over: 96, bumps: 1 }, hollows: ends([2, -1], [2, 1], [0, 1]), every: 9, about: 2,
    beasts: [{ kind: 'tayra', hollow: 0 }, { kind: 'ocelot', hollow: 1 }] };
/** the three doors, from x0: a tayra; two friends, the second's ear late; the bird, half out, and he goes under her (tiptoe.ts) */
export const doors = (x0: number): TipRow => ({ x0, x1: x0 + 470, y: F, babe: 92, nest: 52, doors: [{ at: 336, who: ['tayra'] }, { at: 340, who: ['ocelot', 'ocelot'] }, { at: 316, who: ['harpy'], over: true }] });
/** THE LEVEL (12-24, READ-1 and DIRECT-64 cold; the lead): a small tree with two, where they knock on his head first; the middle one with two pairs of friends and a cat between them (three singles at its end were once too often); the three doors, with one
 *  more to carry; and the crown, whose nest answers only his push */
/** (its beds are where a bough has no way up: the lowest right one and the left one over it are covered whole. With those two gone he had hopped there for nothing) */
const FIVE: NightTreeRow = { ...QUIET, sly: 2, beasts: QUIET.beasts.slice(0, 5), hollows: ends([3, -1], [2, -1], [1, 1], [0, 1]) }, VIA = BIG + W + 600, LAST = VIA + 470 + 600;
export const LEVEL: NightTreeRow = { ...SMALL_88, w: 520, boughs: [{ up: 1, x0: 0, x1: 210 }, { up: 1, x0: 310, x1: 520 }, { up: 2, x0: 0, x1: 150 }, { up: 2, x0: 370, x1: 520 }], gives: 2, knocks: true, next: { ...FIVE, x: BIG, via: doors(VIA), next: { ...CROWN, x: LAST } } };
/** the fern is at the foot of the middle tree, left of the log: so far in from its edge (px) */
const FERN = 70;
export function level88Layout(s: Setting): DirectLayout {
  const width = LAST + CROWN.w + X;
  return {
    width, height: F + 900, spawn: { x: X + LEVEL.w * 0.75, floor: F }, exit: { x: width - 60, floor: F }, endsSelf: true, ownLight: true, flagsMet: true, /* (where nobody travels no flag is further than another: they count in the order he meets them) */
    beats: [{ name: 'one tree', x0: 0, x1: width, floors: [{ x0: 0, x1: width, y: F, style: 'moss_stone' }], nightTree: LEVEL, flags: [BIG + W, LAST + CROWN.w].map((x) => ({ x: x - TREE.half - 60, floor: F, own: true as const })), finds: [{ id: FIND_88, x: BIG + FERN, floor: F }], says: [{ x: X - 40, beforeX: X + LEVEL.w + 40, text: HOP_88, story: 'Dot' as const, after: HOP_AFTER[s], unless: 'tree:tucked', passX: X + LEVEL.w + 400 }, ...([['tree:twins', TWINS_88, BIG, W], ['tree:sly', SLY_88, BIG, W], ['tree:sly:again', SLY_88, BIG, W], ['tree:last', WHO_88, LAST, CROWN.w]] as const).map(([on, text, x, w]) => ({ x: x - 40, text, story: 'Dot' as const, on, passX: x + w + 400 }))] }],
  };
}
export const LEVEL_88: DirectLevel = { id: '8-8', layouts: [{ normal: level88Layout('normal'), easy: level88Layout('easy') }] };
