/**
 * THE HALL HE DUG, a gray toy (ENG-W6LIGHTS; dugHall.ts, pieces/dugHallPiece.ts, direct/lay.ts Beat.dug): `window.__play('7-82')` or `?fixture=dug`, DEV only; in no
 * world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. One fixed dig, no words: 7-6's deep carving as its page's neat road leaves
 * it (SCOUT-W7, deep_check.py): shafts, two dead ends, a long roof, and the lock's shaft up to the little room by the face. The way out is over the far bank.
 */
import type { DirectLayout, Setting } from './lay.ts';
import { fallsOf } from '../dugFrom.ts';
import { BAY, topOf, wholeHall, type Dug, type DugFalls } from '../dugHall.ts';

export const DUG_TOY = '7-82';
export const DUG_WORDS = { name: 'What He Dug', description: 'He has dug it. Now he is in it.' } as const;
export const NEAT_DIG = [
  '.........',
  '###..####',
  '##...##.#',
  '##...##.#',
  '#..#.##..',
  '####..#.#',
  '####..#.#',
  '####.....',
  '#########',
] as const;
export const DUG_ROW = { x0: 900, y: 1000, spawn: 300, after: 1100 } as const;
export function dugLayout(rows: readonly string[]): DirectLayout {
  const T = DUG_ROW, w = rows[0].length * BAY.w, x1 = T.x0 + w, width = x1 + T.after, foot = T.y + rows.length * BAY.h;
  return {
    width, height: foot + 300, spawn: { x: T.spawn, floor: T.y }, exit: { x: width - 340, floor: T.y },
    beats: [{
      name: 'the hall he dug', x0: 0, x1: width,
      floors: [{ x0: 0, x1: T.x0, y: T.y, style: 'moss_stone' }, { x0: x1, x1: width, y: T.y, style: 'moss_stone' }],
      flags: [{ x: T.x0 - 200, floor: T.y }],
      dug: { x0: T.x0, y: T.y, rows },
    }],
  };
}
export const dugToyLayout = (_s: Setting): DirectLayout => dugLayout(NEAT_DIG);

// ───────────── the hall that falls
export const FALLEN_TOY = '7-83';
export const FALLEN_WORDS = { name: 'What Falls Out Here', description: 'He dug it in there. Look out here.' } as const;
const sq = (list: ReadonlyArray<readonly [number, number]>): Dug[] => list.map(([x, y]) => ({ x, y }));
/** 7-6's first carving dug along the road it teaches (first_dig.py ROAD, in his order), the two rooms with the sleepers gone, and the hollow the stone left */
export const FIRST_FALLS: DugFalls = {
  squares: sq([[3, 1], [3, 2], [3, 3], [3, 4], [3, 5], [3, 6], [2, 6], [1, 6], [4, 6], [5, 6], [6, 6], [7, 6], [4, 5], [4, 4], [4, 3], [5, 4], [5, 3], [5, 2], [5, 1]]),
  rock: sq([[8, 6]]), door: { c: 7, r: 6 },
};
/** its deep carving dug the neat way (deep_check.py, NEAT_DIG), with what stands on that hall: petals on B C D E G, a heart on F */
export const DEEP_FALLS: DugFalls = {
  squares: NEAT_DIG.flatMap((q, y) => (y ? [...q].flatMap((s, x) => (s === '.' ? [{ x, y }] : [])) : [])), rock: sq([[7, 1], [8, 1], [6, 2], [8, 2], [6, 3], [6, 4], [6, 5], [2, 6], [6, 6], [0, 8], [8, 8]]), door: { c: 7, r: 2 },
  stands: [null, 'petal', 'petal', 'petal', 'petal', 'heart', 'petal', null, null],
};
/** a hall nine by eight that falls so: he comes to it from the left, and the door's way comes out at its right, under the rock there */
export function fallLayout(falls: DugFalls): DirectLayout {
  const L = dugLayout(wholeHall(9, 8)), h = { x0: DUG_ROW.x0, y: DUG_ROW.y, rows: wholeHall(9, 8), falls }, x1 = h.x0 + 9 * BAY.w, over = topOf(h, falls.door.r), foot = topOf(h, falls.door.r + 1);
  return { ...L, exit: { x: L.width - 340, floor: foot }, beats: L.beats.map((b) => ({ ...b, flags: [{ x: DUG_ROW.x0 - 90, floor: DUG_ROW.y }], dug: h,
    floors: [b.floors![0], { x0: x1, x1: L.width, y: h.y, thin: over - h.y, style: 'moss_stone' as const }, { x0: x1, x1: L.width, y: foot, style: 'moss_stone' as const }] })) };
}
export const fallenToyLayout = (_s: Setting): DirectLayout => fallLayout(FIRST_FALLS);
/** the third hall: the deep carving's, petals and a heart standing on it, the door up a rise */
export const DEEP_TOY = '7-84';
export const DEEP_WORDS = { name: 'What Stood On It', description: 'Dig under a petal, lose the petal.' } as const;
export const deepToyLayout = (_s: Setting): DirectLayout => fallLayout(DEEP_FALLS);

// ───────────── dig, then walk what you dug: the real carving (pictures/dig.ts) on the sill of its own hall, and nothing in it but what he digs (dugFrom.ts)
export const JOIN_TOY = '7-85';
export const JOIN_WORDS = { name: 'What You Dug', description: 'Dig. Then walk what you dug.' } as const;
export const JOIN_STANDS: Readonly<Record<string, DugFalls['stands']>> = { 'dig-deep': DEEP_FALLS.stands };
export function joinLayout(kind = 'dig', seed = 1): DirectLayout {
  const L = fallLayout(fallsOf(kind, JOIN_STANDS[kind]));
  return { ...L, gray: true, beats: L.beats.map((b) => ({ ...b, flags: [{ x: DUG_ROW.x0 - 300, floor: DUG_ROW.y }], pictures: [{ x: DUG_ROW.x0 + BAY.w / 2, floor: DUG_ROW.y, kind, seed, hall: true as const }] })) };
}
export const joinToyLayout = (_s: Setting): DirectLayout => joinLayout();
