/**
 * THE SMALL STONE BIRDS, a toy (ENG-W6LEAF; stoneBird.ts, pieces/stoneBirdPiece.ts, direct/lay.ts Beat.birds), DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. Along the ground, left to right: one on the path that sits down on the wall afterwards; three sills with one
 * at the far end of each, their petals his if he goes at once; and the great bird at the end, the level's door (greatBird.ts).
 *   `window.__play('7-97')` or `?fixture=stone-birds`
 *   `window.__play('7-98')` or `?fixture=great-bird`   on top of a wall 3,200 px tall: he walks under the great bird, and it flies him down along the wall and up again
 */
import type { DirectLayout, Setting } from './lay.ts';

export const BIRD_TOY = '7-97', GREAT_BIRD_TOY = '7-98';
export const BIRD_ROW = { ground: 1200, first: 560, wall: [860, 980, 900], sills: [[1160, 1420, 1110], [1560, 1820, 1040], [1960, 2220, 1110]], end: 2900, great: { x: 2600 } } as const;
export const birdToyLayout = (_s: Setting): DirectLayout => {
  const T = BIRD_ROW, style = 'moss_stone' as const;
  return {
    width: T.end, height: T.ground + 260, spawn: { x: 160, floor: T.ground }, exit: { x: T.great.x, floor: T.ground },
    beats: [{
      name: 'the birds', x0: 0, x1: T.end,
      floors: [{ x0: 0, x1: T.end, y: T.ground, style }, { x0: T.wall[0], x1: T.wall[1], y: T.wall[2], style, thin: 60 }, ...T.sills.map(([x0, x1, y]) => ({ x0, x1, y, style, thin: 26 }))],
      greatBird: { x: T.great.x, floor: T.ground, rise: 560 },
      birds: [
        { x: T.first, y: T.ground, on: { x0: T.first - 260, x1: T.first + 40, y: T.ground }, sits: { x: T.wall[0] + 60, y: T.wall[2] } },
        ...T.sills.map(([x0, x1, y]) => ({ x: x1 - 34, y, on: { x0, x1, y } })),
      ],
    }],
  };
};

/** the wall: its top, its foot, its outer face (x), the gate on it */
export const GREAT_ROW = { top: 1000, foot: 4200, face: 1500, gate: 1900, width: 2400 } as const;
export const greatBirdLayout = (_s: Setting): DirectLayout => {
  const T = GREAT_ROW, style = 'moss_stone' as const;
  return {
    width: T.width, height: T.foot + 260, spawn: { x: 1620, floor: T.top }, exit: { x: T.gate, floor: T.top },
    beats: [{
      name: 'the great bird', x0: 0, x1: T.width,
      floors: [{ x0: 0, x1: T.face, y: T.foot, style }, { x0: T.face, x1: T.width, y: T.top, style }, ...[1500, 2050, 2600, 3150, 3700].map((y, i) => ({ x0: T.face - 150 + (i % 2) * 40, x1: T.face, y, style, thin: 26 }))],
      petals: [1500, 2050, 2600, 3150, 3700].map((y, i) => ({ x: T.face - 80 + (i % 2) * 20, floor: y, n: 1 })),
      greatBird: { x: T.gate, floor: T.top, way: [{ x: 1500, y: 640, t: 0.9 }, { x: 900, y: 1500, t: 1.6 }, { x: 760, y: 3300, t: 2.4 }, { x: 1100, y: 3760, t: 3 }, { x: 1400, y: 3200, t: 3.8 }, { x: 1420, y: 1300, t: 6.4 }, { x: 1500, y: 420, t: 7.8 }] },
    }],
  };
};
