/**
 * PEPPER AIR IN GRAY (9-1; ENG-W6LEAF; stick.ts, pieces/stickPiece.ts; reference/design/v2/w9-picks.md): `window.__play('9-91')` or `?fixture=bounce`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. `bounceToyLayout`: the bounce alone on cool ground (is it a joy, and is there more to do than hold?). `pepperLayout`: the whole
 * sketch: the stand of sticks, one hot stretch, the high step, the bellies, then no shade in sight and soft earth, then the wall, then the basin.
 */
import { BELLY, type BellyRow } from '../stick.ts';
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

/** the sketch's ground, high enough for the peak */
const G = 1700;
/** the sketch's places, along the way (`up`: px over the ground) */
export const PEPPER = {
  y: G, spawn: 130, stand: 430,
  /** wider than a double jump (313) */
  hot1: [900, 1240], stand2: 1530, /** only a deep bounce gets up here */ step: [1580, 1800, 196],
  /** three on their backs over hot ground; the first two are not where a plain bounce comes down: he steers to them, or burns stick. Only a belly throws him as high as the rock behind them */
  hot2: [1800, 2860], bellies: [2080, 2330, /** hard by the rock: who is stopped by it comes down on this one */ 2790], rest: [2860, 3220, 250], stand3: 3040, /** and one at its foot: down there with none in his hands he could not get back up */ stand4: 3270,
  /** NO SHADE IN SIGHT: hot all the way, soft earth in three places (Easy: four), a wall at its end. Past the second hang petals: no jump, no tree and no plain bounce gets that high, a stick pushed in does, a half worn one too */
  hot3: [3320, 5500], beds: [[3800, 3940], [4500, 4640], [5230, 5500]], easyBed: [4800, 4920], belly4: 4230, petals: 4970, high: 150,
  /** the wall wants a tall tree */
  wall: 350, top: [5500, 5760], stand5: 5620,
  /** two shelves, a belly on each hard by the rock, and he is on the peak */
  shelves: [[5760, 6000, 350, 5930], [6000, 6250, 610, 6180]], peak: [6250, 6600, 870], stand6: 6420,
  /** and down: each belly lies lower than the last, each fall is longer, each bounce too, and each lies a little short of where he comes down who only holds on; the last one is into the basin */
  steps: [[6600, 6960, 520, 6790], [6960, 7300, 400, 7060], [7300, 7680, 280, 7395], [7680, 8100, 160, 7770]], /** a cub beside the third: half the size, a small bounce, no difference in the way */ cub: 7590,
  /** the top of each of those flights, his feet: petals hang there */ tops: [[6949, 933], [7228, 855], [7572, 771], [7954, 680]], low: [8100, 8930, 40], basin: 8290, /** (clear of the tree his stick becomes on the basin's far side, 8526 and up to 236 wide) */ exit: 8790,
} as const;
export function pepperLayout(s: Setting): DirectLayout {
  const T = PEPPER, strip = (q: readonly number[], up = 0) => ({ x0: q[0], x1: q[1], y: G - up }), g = (x0: number, x1: number, up = 0): Floor => ({ x0, x1, y: G - up, style: 'moss_stone' });
  const W = T.low[1], beds = s === 'easy' ? [T.beds[0], T.beds[1], T.easyBed, T.beds[2]] : T.beds, flat = [...T.bellies, T.belly4].map((x) => ({ x, y: G })), high = [...T.shelves, ...T.steps].map((q): BellyRow => ({ x: q[3], y: G - q[2] }));
  high.splice(high.length - 1, 0, { x: T.cub, y: G - T.steps[2][2], size: 0.5 });
  return {
    width: W, height: G + 300, spawn: { x: T.spawn, floor: G }, exit: { x: T.exit, floor: G - T.low[2] }, gray: true,
    stick: {
      soft: beds.map((q) => strip(q)), bellies: [...flat, ...high], basin: { x: T.basin, y: G - T.low[2] },
      stands: [{ x: T.stand, y: G }, { x: T.stand2, y: G }, { x: T.stand3, y: G - T.rest[2] }, { x: T.stand4, y: G }, { x: T.stand5, y: G - T.wall }, { x: T.stand6, y: G - T.peak[2] }],
      // (at the last earth before the wall he is shown the wall, while he can still choose)
      look: { x0: T.beds[1][0], x1: T.easyBed[1] + 60, to: [T.top[0] - 90, G - T.wall / 2 - 20] },
    },
    beats: [
      { name: 'the stand', x0: 0, x1: T.hot2[0], floors: [g(0, T.step[0]), g(T.step[0], T.step[1], T.step[2])], hot: [strip(T.hot1)], petals: [{ x: 560, floor: G - 100, n: 3, apart: 90 }, { x: 960, floor: G - 110, n: 3, apart: 90 }, { x: 1690, floor: G - T.step[2] - 60, n: 1, apart: 0 }] },
      { name: 'the bellies', x0: T.hot2[0], x1: T.hot3[0], floors: [g(T.hot2[0], T.rest[0]), g(T.rest[0], T.rest[1], T.rest[2])], hot: [strip(T.hot2)], petals: T.bellies.map((x) => ({ x: x + 150, floor: G - BELLY.h - 250, n: 2, apart: 50 })) },
      { name: 'no shade', x0: T.hot3[0], x1: T.hot3[1], floors: [g(T.rest[1], T.hot3[1])], hot: [strip(T.hot3)], petals: [{ x: T.petals, floor: G - T.high, n: 3, apart: 45 }] },
      { name: 'up', x0: T.top[0], x1: T.peak[1], floors: [g(T.top[0], T.top[1], T.wall), ...T.shelves.map((q) => g(q[0], q[1], q[2])), g(T.peak[0], T.peak[1], T.peak[2])], hot: T.shelves.map((q) => strip(q, q[2])) },
      { name: 'down', x0: T.peak[1], x1: W, floors: [...T.steps.map((q) => g(q[0], q[1], q[2])), g(T.low[0], W, T.low[2])], hot: T.steps.map((q) => strip(q, q[2])), petals: T.tops.map((q) => ({ x: q[0] - 45, floor: G - q[1], n: 3, apart: 45 })) },
    ],
  };
}
/** ... and in World 9's paint: the pink dawn, its black columns, ART-W6's stick, trees and hot plates (w9Paint.ts) */
export const pepperPaintLayout = (s: Setting): DirectLayout => { const { gray: _gray, ...l } = pepperLayout(s); return { ...l, lean: true as const }; };
