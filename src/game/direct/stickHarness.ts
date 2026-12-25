/**
 * PEPPER AIR IN GRAY (9-1; ENG-W6LEAF; stick.ts, pieces/stickPiece.ts; reference/design/v2/w9-picks.md): `window.__play('9-91')` or `?fixture=bounce`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. `bounceToyLayout`: the bounce alone on cool ground (is it a joy, and is there more to do than hold?). `pepperLayout`: the whole
 * sketch: the stand of sticks, one hot stretch, the high step, the bellies, then no shade in sight and soft earth, then the wall, then the basin.
 */
import { BELLY } from '../stick.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const BOUNCE_TOY = '9-91';
const Y = 900;
const f = (x0: number, x1: number, up = 0): Floor => ({ x0, x1, y: Y - up, style: 'moss_stone' }), thin = (x0: number, x1: number, up: number): Floor => ({ x0, x1, y: Y - up, style: 'moss_stone', thin: 24 });
export function bounceToyLayout(_s: Setting): DirectLayout {
  return {
    width: 4300, height: 1200, spawn: { x: 140, floor: Y }, exit: { x: 4100, floor: Y }, gray: true, stick: { soft: [], hot: [] },
    beats: [{
      name: 'the bounce', x0: 0, x1: 4300,
      // a flat; three steps a bounce takes; a high one only a deep bounce takes; stones to come down on; a gap to clear; a high shelf
      floors: [f(0, 1200), f(1200, 1420, 90), f(1420, 1640, 180), f(1640, 1960), thin(1960 + 60, 2200, 215), f(1960, 2400), f(2520, 2570, 20), f(2700, 2750, 20), f(2880, 2930, 20), f(3060, 4300), thin(3300, 3420, 210), thin(3480, 3600, 390)],
      petals: [{ x: 420, floor: Y - 100, n: 4, apart: 100 }, { x: 2060, floor: Y - 215, n: 2, apart: 60 }, { x: 3510, floor: Y - 390, n: 2, apart: 50 }],
    }],
  };
}

/** the sketch's places, along the way */
export const PEPPER = {
  y: Y, spawn: 130, stand: 430,
  hot1: [900, 1480], stand2: 1740, /** only a deep bounce gets up here */ step: [1840, 2060, 205],
  /** three on their backs over hot ground; only a belly throws him as high as the rock behind them, and there is the last stand */
  hot2: [2060, 3120], bellies: [2340, 2680, 3010], rest: [3120, 3480, 250], stand3: 3300,
  /** no shade in sight: hot all the way, soft earth in three places, a wall at its end */
  hot3: [3480, 6040], beds: [[4300, 4560], [5110, 5250], [5660, 6040]], belly4: 4860,
  wall: 350, top: [6040, 6900], basin: 6420, exit: 6780,
} as const;
export function pepperLayout(_s: Setting): DirectLayout {
  const T = PEPPER, strip = (q: readonly [number, number] | readonly number[], y = Y) => ({ x0: q[0], x1: q[1], y }), W = T.top[1], up = Y - T.wall;
  return {
    width: W, height: Y + 300, spawn: { x: T.spawn, floor: Y }, exit: { x: T.exit, floor: up }, gray: true,
    stick: {
      hot: [strip(T.hot1), strip(T.hot2), strip(T.hot3)], soft: T.beds.map((q) => strip(q)), stands: [{ x: T.stand, y: Y }, { x: T.stand2, y: Y }, { x: T.stand3, y: Y - T.rest[2] }],
      bellies: [...T.bellies, T.belly4].map((x) => ({ x, y: Y })), basin: { x: T.basin, y: up },
    },
    beats: [
      { name: 'the stand', x0: 0, x1: T.hot2[0], floors: [f(0, T.step[0]), f(T.step[0], T.step[1], T.step[2])], petals: [{ x: 560, floor: Y - 100, n: 3, apart: 90 }, { x: 1000, floor: Y - 110, n: 4, apart: 100 }, { x: 1950, floor: Y - T.step[2] - 60, n: 1, apart: 0 }] },
      { name: 'the bellies', x0: T.hot2[0], x1: T.hot3[0], floors: [f(T.hot2[0], T.rest[0]), f(T.rest[0], T.rest[1], T.rest[2])], petals: T.bellies.map((x) => ({ x: x + 150, floor: Y - BELLY.h - 250, n: 2, apart: 50 })) },
      { name: 'no shade', x0: T.hot3[0], x1: T.hot3[1], floors: [f(T.hot3[0], T.hot3[1])], petals: [{ x: 5300, floor: Y - 110, n: 3, apart: 90 }] },
      { name: 'the basin', x0: T.top[0], x1: W, floors: [f(T.top[0], W, T.wall)] },
    ],
  };
}
