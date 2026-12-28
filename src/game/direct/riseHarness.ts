/**
 * EVERY HOLE LETS THE HEAT IN, gray (9-2, Ice Climber; ENG-W5G, 12-25; riseHeat.ts, pieces/risePiece.ts, lay.ts Beat.rises). `window.__play('9-92')` or `?fixture=w92`, DEV only, in no world's list; as one
 * page: python3 tools/testlink/build.py --toy w92. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 */
import { RISE, riseYs, type RiseRow } from '../riseHeat.ts';
import type { DirectLayout, Floor, Setting } from './lay.ts';

export const RISE_TOY = '9-92';
/** the same in its paint, as far as it is painted (ART-W6; toy/RisePaintToyApp.tsx) */
export const risePaintLayout = (way: string, s: Setting): DirectLayout => { const L = riseLayout(way, s); return { ...L, gray: undefined, lean: true as const, bareAir: true as const, beats: L.beats.map((b) => ({ ...b, floors: b.floors!.map((q) => (q.thin === 60 ? { ...q, x0: q.x0 - 60, thin: RISE.thick } /* (the balcony hangs: any deeper and it is painted as ground, black all the way down beside the shaft; it reaches under the tall rock) */ : q.thin === 760 ? { ...q, thin: 700, kit: true as const } : q.thin === 45 || q.thin === 90 ? { ...q, kit: true as const } /* (rock and stairs stand on it: risePaint.ts paintBalcony) */ : q.x1 - q.x0 === WALL ? { ...q, kit: true as const } /* (the shaft's own walls: the piece draws them) */ : q)) })) }; };
/** the shaft stands free, a chimney in the sky: how thick its two walls are, how far they go up over its last floor (px); sideways the view is so tall (ENG-W5D's room.land) */
const X = 700, WALL = 44, SILL = 90, RIM = 236, FOOT = 400, LAND = 430;
/** the shafts: each floor from the lowest up */
const L = (cells = 'ttt') => ({ up: RISE.low, cells }), H = (cells = 'ttt') => ({ up: RISE.high, cells });
export const RISE_CATS: Readonly<Record<string, readonly number[]>> = { all: [8, 11], level: [8] };
/** the walls; and the ways in which his first answer is behind him */
const WALLS: Readonly<Record<string, RiseRow['walls']>> = { down: [{ f: 1, c: 1 }], level: [{ f: 29, c: 1 }] }, LATER = ['ask', 'down', 'two', 'quick', 'friend', 'copy', 'chick', 'rest', 'last', 'grows', 'mirror', 'seat'], MORE: Readonly<Record<string, Partial<RiseRow>>> = { quick: { heals: 1 }, grows: { heals: 1 }, friend: { friend: { f: 2, c: 2 } }, last: { heals: 1, fire: true as const }, chick: { chick: { f: 2, c: 2 } }, rest: { rest: 3 }, level: { heals: 25, rest: 23, windows: [6, 13, 31, 40], chick: { f: 33, c: 2 }, seat: 37, friend: { f: 39, c: 2 }, fire: true as const }, seat: { heals: 1, seat: 3 } };
export const RISE_WAYS: Readonly<Record<string, RiseRow['floors']>> = {
  // the whole of it, four chimneys, and each asks one new thing (the lead, 12-25): make a line; make it THERE (the roof is thin in one place); somebody sits in it; and the last, both at once, under a floor too thick
  all: [L(), L(), H(), L(), L(), H('ppt'), L(), L(), H(), L(), L(), H('kpp')],
  // THE WHOLE LEVEL (LEVEL.md), each stretch one new question
  level: [
    L(), L(), H(), /* 1 a line */ L(), L(), H('ppt'), /* 2 there */ L(), L(), H(), /* 3 the ocelot, a cork */
    L('tpp'), L('ptt'), L(), H('ppt'), /* 4 which two */ L(), L(), H('hpp'), /* 5 where? ask */ L(), L(), H('mmm'), /* A he copies me, the wrong way round */
    L(), L('tpp'), L('tpp'), H('mmm'), /* A2 and no middle: his line at one side, and the floor left over makes the one up there open it */
    L('ppp'), /* 6 the rest: out, and in again over it; from here crust grows back */ L('pbt'), L('ttp'), L(), H('tpp'), /* 7 quick: crust grows back, and one place in the middle breathes */ L('tot'), L(), H('ppt'), /* 8 down to go up */
    L(), L(), H('npp'), /* B who needs it first */ L(), L('tpp'), H('mmm'), /* C he keeps it open: he copies me, and the ocelot sits down in it */ L(), L(), H('ppf'), /* 9 who can */ L('pbt'), L('ttp'), L(), H('qpp'), /* 10 all of it, and out */
  ],
  // stretch 10, by itself: all of it, and at stake
  last: [L('pbt'), L('ttp'), L(), H('qpp')],
  // A, by itself: he copies me, the wrong way round
  copy: [L(), L(), H('mmm')],
  // A2, by itself: the mirror with no middle
  mirror: [L(), L('tpp'), L('tpp'), H('mmm')],
  // C, by itself: he copies me, and the ocelot sits down in it and keeps it open
  seat: [L(), L('tpp'), H('mmm')],
  // B, by itself: who needs it first
  chick: [L(), L(), H('npp')],
  // stretch 6, by itself, with a chimney before and after
  rest: [L(), L(), H(), L('ppp'), L(), L(), H()],
  // stretch 4, by itself: three low floors, the lowest thin only on the wrong side: the line starts one floor up
  two: [L('tpp'), L('ptt'), L(), H('ppt')],
  // stretch 7, by itself: crust grows back
  quick: [L('pbt'), L('ttp'), L(), H('tpp')],
  // (crust that grows back and nothing else: the tests')
  grows: [L(), L(), H('ptp')],
  // stretch 9, by itself: the roof is too thick for him; the ocelot sits right under the place
  friend: [L(), L(), H('ppf')],
  // stretch 5, by itself: no place in the roof looks thin; the answer to his puff comes down through the one that is
  ask: [L(), L(), H('pph')],
  // stretch 8, by itself: a wall cuts the lowest storey in two, he on the left; the roof is thin on the right; the way there is down through an old gap
  down: [L('tot'), L(), H('ppt')],
  // step 1: two low, one too high, and out
  one: [{ up: RISE.low, cells: 'ttt' }, { up: RISE.low, cells: 'ttt' }, { up: RISE.high, cells: 'ttt' }],
};
export function riseLayout(way = 'all', _s: Setting = 'normal'): DirectLayout {
  const floors = RISE_WAYS[way], high = floors.reduce((a, f) => a + f.up, 0), G = high + 560 /* (so much sky over the last floor that the last words stand over the door, upright too: with 60 less they went beside it, over the ocelot's face) */, row: RiseRow = { x: X, y: G, floors, ...(RISE_CATS[way] ? { cats: RISE_CATS[way] } : {}), ...(WALLS[way] ? { walls: WALLS[way] } : {}), ...(LATER.includes(way) ? { later: true as const } : {}), ...MORE[way] }, ys = riseYs(row), top = ys[ys.length - 1], w = floors[0].cells.length * RISE.w, right = X + w, width = right + X;
  const rest = row.rest;
  const slab = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}) });
  return {
    width, height: G + FOOT, spawn: { x: X + 60, floor: G }, exit: { x: right - 58, floor: top }, gray: true, room: { x0: X, x1: right, land: LAND, ...(rest === undefined ? {} : { far: w / 2 + 190 }) },
    beats: [{
      name: 'the shaft', x0: 0, x1: width,
      floors: [slab(0, width, G), slab(right, right + WALL, top - RIM, G - top + RIM), ...(rest === undefined ? [slab(X - WALL, X, top - RIM, G - top + RIM)]
        // (the wall open over the landing, a sill that reaches out over it (any flick off the top step, going, gets in: before, only from the last third of it), and open again over it; out there a balcony, two stairs, a flag, and a tree so tall that nobody goes past it)
        : [slab(X - WALL, X, top - RIM, ys[rest + 2] + RISE.thick - top + RIM), slab(X - WALL - SILL, X, ys[rest + 1], RISE.thick), slab(X - WALL, X, ys[rest], G - ys[rest]), slab(X - 340, X - WALL, ys[rest], 60), slab(X - 200, X - 140, ys[rest] - 45, 45), slab(X - 340, X - 200, ys[rest] - 90, 90), slab(X - 400, X - 340, ys[rest] - 700, 760)])],
      ...(rest === undefined ? {} : { flags: [{ x: X - 92, floor: ys[rest] }] }),
      rises: [row],
    }],
  };
}
