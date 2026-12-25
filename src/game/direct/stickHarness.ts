/**
 * PEPPER AIR IN GRAY (9-1; ENG-W6LEAF; stick.ts, pieces/stickPiece.ts; reference/design/v2/w9-picks.md): `window.__play('9-91')` or `?fixture=bounce`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. `bounceToyLayout`: the bounce alone on cool ground (is it a joy, and is there more to do than hold?). `pepperLayout`: the whole
 * sketch: the stand of sticks, one hot stretch, the high step, the bellies, then no shade in sight and soft earth, then the wall, then the basin.
 */
import { BELLY } from '../stick.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const BOUNCE_TOY = '9-91';
/** the same in its paint (ART-W6; pepperPaintLayout): a number of its own, so the gray one stays gray */
export const PEPPER_PAINT_TOY = '9-92';
const Y = 900;
const f = (x0: number, x1: number, up = 0): Floor => ({ x0, x1, y: Y - up, style: 'moss_stone' }), thin = (x0: number, x1: number, up: number): Floor => ({ x0, x1, y: Y - up, style: 'moss_stone', thin: 24 });
export function bounceToyLayout(_s: Setting): DirectLayout {
  return {
    width: 4300, height: 1200, spawn: { x: 140, floor: Y }, exit: { x: 4100, floor: Y }, gray: true, stick: { soft: [] },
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
  /** wider than a double jump (313) */
  hot1: [900, 1240], stand2: 1530, /** only a deep bounce gets up here */ step: [1580, 1800, 196],
  /** three on their backs over hot ground; the first two are not where a plain bounce comes down: he steers to them, or burns stick. Only a belly throws him as high as the rock behind them, and there is the last stand */
  hot2: [1800, 2860], bellies: [2080, 2330, /** hard by the rock: who is stopped by it comes down on this one */ 2790], rest: [2860, 3220, 250], stand3: 3040, /** and one at its foot: down there with none in his hands he could not get back up */ stand4: 3270,
  /** no shade in sight: hot all the way, soft earth every few bounces, a wall at its end */
  hot3: [3320, 5570], beds: [[3640, 3770], [4090, 4210], [4530, 4660], [4900, 5030], [5310, 5570]], belly4: 4370,
  wall: 350, top: [5570, 6430], basin: 5950, exit: 6310,
} as const;
export function pepperLayout(_s: Setting): DirectLayout {
  const T = PEPPER, strip = (q: readonly number[], y = Y) => ({ x0: q[0], x1: q[1], y }), W = T.top[1], up = Y - T.wall, bellies = [...T.bellies, T.belly4];
  return {
    width: W, height: Y + 300, spawn: { x: T.spawn, floor: Y }, exit: { x: T.exit, floor: up }, gray: true,
    stick: {
      soft: T.beds.map((q) => strip(q)), stands: [{ x: T.stand, y: Y }, { x: T.stand2, y: Y }, { x: T.stand3, y: Y - T.rest[2] }, { x: T.stand4, y: Y }], bellies: bellies.map((x) => ({ x, y: Y })), basin: { x: T.basin, y: up },
      // (at the last earth before the wall he is shown the wall, while he can still choose)
      look: { x0: T.beds[2][0], x1: T.beds[3][1] + 60, to: [T.top[0] - 90, Y - T.wall / 2 - 20] },
    },
    beats: [
      { name: 'the stand', x0: 0, x1: T.hot2[0], floors: [f(0, T.step[0]), f(T.step[0], T.step[1], T.step[2])], hot: [strip(T.hot1)], petals: [{ x: 560, floor: Y - 100, n: 3, apart: 90 }, { x: 960, floor: Y - 110, n: 3, apart: 90 }, { x: 1690, floor: Y - T.step[2] - 60, n: 1, apart: 0 }] },
      { name: 'the bellies', x0: T.hot2[0], x1: T.hot3[0], floors: [f(T.hot2[0], T.rest[0]), f(T.rest[0], T.rest[1], T.rest[2])], hot: [strip(T.hot2)], cools: bellies.map((x) => ({ kind: 'earth' as const, x, w: BELLY.w, y: Y })), petals: T.bellies.map((x) => ({ x: x + 150, floor: Y - BELLY.h - 250, n: 2, apart: 50 })) },
      { name: 'no shade', x0: T.hot3[0], x1: T.hot3[1], floors: [f(T.rest[1], T.hot3[1])], hot: [strip(T.hot3)], cools: T.beds.map((q) => ({ kind: 'earth' as const, x: (q[0] + q[1]) / 2, w: q[1] - q[0], y: Y })), petals: [{ x: 5080, floor: Y - 110, n: 3, apart: 80 }] },
      { name: 'the basin', x0: T.top[0], x1: W, floors: [f(T.top[0], W, T.wall)] },
    ],
  };
}
/** ... and in World 9's paint: the pink dawn, its black columns, ART-W6's stick, trees and hot plates (w9Paint.ts) */
export const pepperPaintLayout = (s: Setting): DirectLayout => { const { gray: _gray, ...l } = pepperLayout(s); return { ...l, lean: true as const }; };
