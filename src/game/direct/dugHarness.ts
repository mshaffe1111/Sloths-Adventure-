/**
 * THE HALL HE DUG, a gray toy (ENG-W6LIGHTS; dugHall.ts, pieces/dugHallPiece.ts, direct/lay.ts Beat.dug): `window.__play('7-82')` or `?fixture=dug`, DEV only; in no
 * world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. One fixed dig, no words: 7-6's deep carving as its page's neat road leaves
 * it (SCOUT-W7, deep_check.py): shafts, two dead ends, a long roof, and the lock's shaft up to the little room by the face. The way out is over the far bank.
 */
import type { DirectLayout, Setting } from './lay.ts';
import { BAY } from '../dugHall.ts';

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
