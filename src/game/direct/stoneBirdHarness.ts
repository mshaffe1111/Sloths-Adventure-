/**
 * THE SMALL STONE BIRDS, a toy (ENG-W6LEAF; stoneBird.ts, pieces/stoneBirdPiece.ts, direct/lay.ts Beat.birds), DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. Along the ground, left to right: one on the path that sits down on the wall afterwards; three sills with one
 * at the far end of each, their petals his if he goes at once.
 *   `window.__play('7-97')` or `?fixture=stone-birds`
 */
import type { DirectLayout, Setting } from './lay.ts';

export const BIRD_TOY = '7-97';
export const BIRD_ROW = { ground: 1200, first: 560, wall: [860, 980, 900], sills: [[1160, 1420, 1110], [1560, 1820, 1040], [1960, 2220, 1110]], end: 2900 } as const;
export const birdToyLayout = (_s: Setting): DirectLayout => {
  const T = BIRD_ROW, style = 'moss_stone' as const;
  return {
    width: T.end, height: T.ground + 260, spawn: { x: 160, floor: T.ground }, exit: { x: T.end - 180, floor: T.ground },
    beats: [{
      name: 'the birds', x0: 0, x1: T.end,
      floors: [{ x0: 0, x1: T.end, y: T.ground, style }, { x0: T.wall[0], x1: T.wall[1], y: T.wall[2], style, thin: 60 }, ...T.sills.map(([x0, x1, y]) => ({ x0, x1, y, style, thin: 26 }))],
      birds: [
        { x: T.first, y: T.ground, on: { x0: T.first - 260, x1: T.first + 40, y: T.ground }, sits: { x: T.wall[0] + 60, y: T.wall[2] } },
        ...T.sills.map(([x0, x1, y]) => ({ x: x1 - 34, y, on: { x0, x1, y } })),
      ],
    }],
  };
};
