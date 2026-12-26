/**
 * THE STONES WITH A LETTER as a toy (slabRow.ts; ENG-W7SENTRY; DIRECT-63's first beat of 7-5): `window.__play('7-77')` or `?fixture=slab`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. One hall, 2,150 px: F, L, O, O, R, 430 px apart, and a broken edge to hop every 700. `gray` false: World 7's own floor.
 */
import type { DirectLayout, Setting } from './lay.ts';

export const SLAB_TOY = '7-77';
const F = 800;
export const HALL5 = { floor: F, first: 415, apart: 430, word: 'FLOOR', edges: [[1020, 1090], [1880, 1950]] as const, width: 2900 } as const;
export function slabToyLayout(_s: Setting, gray = true): DirectLayout {
  const A = HALL5, style = 'moss_stone' as const, e = [0, ...A.edges.flat(), A.width];
  return {
    width: A.width, height: 1300, spawn: { x: 140, floor: F }, exit: { x: 2650, floor: F }, ...(gray ? { gray: true as const } : {}),
    beats: [{ name: 'he spells it with his feet', x0: 0, x1: A.width, floors: [0, 2, 4].map((i) => ({ x0: e[i], x1: e[i + 1], y: F, style })), slabs: [...A.word].map((letter, i) => ({ x: A.first + i * A.apart, floor: F, letter })) }],
  };
}
