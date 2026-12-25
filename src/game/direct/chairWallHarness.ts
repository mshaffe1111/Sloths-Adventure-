/**
 * THE WALL OF CHAIRS, a gray toy (7-3; ENG-W6LIGHTS; chairWall.ts, pieces/chairWallPiece.ts, direct/lay.ts Beat.chairWalls): `window.__play('7-85')` or `?fixture=chair-wall`, DEV only; in no
 * world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. DIRECT-54's beats 3 to 5 in gray blocks: the court with the first carving and its wall beside it; five
 * chairs, five animals, his order; they wake one by one, a petal shakes loose under each, and he climbs them to the terrace, 480 up. Then one chair alone over a gap, and the way out.
 *   'climb'  that                'down'  the same five down again after the gap, last one in, first one down; each goes a breath after he treads
 *   'last'   both carvings, then ten chairs up two flights, a sill right across between them, asking each time who sat down next; and from the tenth on to the eleventh, that nobody sits on
 *   'own'    that, and the eleventh is his: he sits, all ten look at him, a breath, and down it goes with him to the door (DIRECT-61, the lead 12-23). The door stands in a doorway: from no other chair
 *           does he get in there
 *   'channel' the first climb, and then the way down over water (DIRECT-61, reference/qa-reports/DIRECT-61/7-3/PAGE.md: every x and y is from there): from the terrace over two chairs alone straight on
 *           to the top one of the wall, down it, to the bank; a miss is a heart, and he is back at the flag on the terrace
 *   'road'   7-3 as one road, all of it (DIRECT-54, reference/qa-reports/DIRECT-73/ONE-ROAD.md: every x and y is from there)
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { CHAIR, ledgeUp, type ChairMode, type ChairWallRow } from '../chairWall.ts';

export const CHAIR_WALL_TOY = '7-85';
export type ChairToy = 'climb' | 'down' | 'last' | 'own' | 'road' | 'channel';
export const CHAIR_WALL_WORDS = { name: 'Whose Chairs These Are', description: 'He sat them down. Now he climbs them.' } as const;
const F = 1400, W = CHAIR.cols * CHAIR.col;
export const COURT = { floor: F, spawn: 200, carving: 560, second: 260, wall: 720, terrace: F - ledgeUp(1), gap: 200 } as const;
const slab = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style: 'moss_stone', ...(thin ? { thin } : {}) });

/** the last wall at x, all that goes with it: the sill right across and on under the eleventh, the eleventh, the ledge with the door. (The eleventh 165 on from the last
 *  column and 131 over the tenth, the ledge 112 past it and 40 over it: measured, so that nobody gets from the ninth to the eleventh, nor from the tenth to the ledge, on Easy either) */
const x9 = (x: number) => ({ eleventh: { x: x + 390, y: F - 1011 }, door: F - 1051, floors: [slab(x, x + 580, F - ledgeUp(1), 24), slab(x + 544, x + 980, F - 1051, 40)] });
/** the same with the eleventh his own: 311 down to a ledge 700 over the ground, that begins where the chair ends, under a wall: the only way in is off that chair */
export const OWN = { down: 311, ledge: 700, room: 1000, wall: [284, 348], mass: 432, top: 1250 } as const;
/** (DIRECT-61's shaft: his chair is its plug. A wall on its left, as high as its seat; on its right the rock, too high for him; at the shaft's foot the room with the door) */
const own9 = (x: number) => ({ eleventh: { x: x + 390, y: F - 1011 }, door: F - OWN.ledge, floors: [slab(x, x + 580, F - ledgeUp(1), 24), slab(x + OWN.wall[0], x + OWN.wall[1], F - 1011, 1011 - ledgeUp(1)), slab(x + OWN.mass, x + 980, F - OWN.ledge, OWN.ledge - ledgeUp(1)), slab(x + OWN.mass, x + 980, F - OWN.top, OWN.top - OWN.room)] });

export function chairWallLayout(s: Setting, what: ChairToy = 'climb', mode?: ChairMode, seed = 1): DirectLayout {
  const T = COURT, easy = s === 'easy', first = easy ? 'cross-easy' : 'cross', water = easy ? 'cross-water-easy' : 'cross-water', edge = T.wall + W - 66, T1 = 1160;
  const one = { x: T.carving, floor: F, kind: first, id: 'first', seed, keeps: true as const }, wall: ChairWallRow = { x: T.wall, floor: F, from: ['first'], mode: mode ?? 'stays', shows: true };
  if (what === 'last' || what === 'own') {
    const his = what === 'own';
    // (both carvings on the court, the wall ten high beside the second)
    const x = 1060, width = 2300, nine = his ? own9(x) : x9(x);
    return {
      width, height: 1800, spawn: { x: T.spawn, floor: F }, exit: { x: x + 700, floor: nine.door }, gray: true,
      beats: [{
        name: 'the last climb', x0: 0, x1: width, flags: [{ x: 380, floor: F }],
        floors: [slab(0, width, F), ...nine.floors],
        pictures: [one, { x: 900, floor: F, kind: water, id: 'second', seed, keeps: true }],
        chairWalls: [{ x, floor: F, from: ['first', 'second'], mode: mode ?? 'asks', shows: true, beyond: nine.eleventh }], loneChairs: [{ ...nine.eleventh, animal: null, ...(his ? { down: OWN.down } : {}) }],
      }],
    };
  }
  if (what === 'road') {
    const T0 = T.terrace, x = 2920;
    return {
      width: 4000, height: 1800, spawn: { x: T.spawn, floor: F }, exit: { x: 3620, floor: x9(x).door }, gray: true,
      beats: [{
        name: 'one road', x0: 0, x1: 4000, flags: [{ x: 740, floor: F }, { x: 2600, floor: F }],
        floors: [slab(0, 4000, F), slab(1244, 1600, T0, 40), slab(1800, 2100, T0, 40), slab(2455, 2545, F - 38, 16), ...x9(x).floors],
        fallenChairs: [{ x: 480, floor: F, animal: 9 }],
        pictures: [{ ...one, x: 900 }, { x: 2760, floor: F, kind: water, id: 'second', seed, keeps: true }],
        chairWalls: [
          { x: 1060, floor: F, from: ['first'], mode: 'stays', shows: true },
          { x: 2120, floor: F, from: ['first'], mode: 'goes', way: 'down', petals: true },
          { x, floor: F, from: ['first', 'second'], mode: mode ?? 'asks', shows: true, beyond: x9(x).eleventh },
        ],
        loneChairs: [{ x: 1700, y: T0, animal: 5 }, { ...x9(x).eleventh, animal: null }],
      }],
    };
  }
  if (what === 'channel') {
    const T0 = T.terrace, bank = 2352, to = 1600;
    return {
      width: 3000, height: 1800, spawn: { x: T.spawn, floor: F }, exit: { x: 2800, floor: F }, gray: true,
      beats: [{
        name: 'the channel', x0: 0, x1: 3000, flags: [{ x: 740, floor: F }, { x: 1470, floor: T0 }],
        floors: [slab(0, to, F), slab(1244, to, T0, 40), slab(bank, 3000, F)],
        water: [{ kind: 'gray', x0: to, x1: bank, y: F + 40, bed: 1700 }],
        pictures: [{ ...one, x: 900 }],
        chairWalls: [{ x: 1060, floor: F, from: ['first'], mode: 'stays', shows: true }, { x: 2085, floor: F, from: ['first'], mode: mode ?? 'goes', way: 'down', petals: true }],
        loneChairs: [{ x: 1780, y: T0, animal: 5 }, { x: 2010, y: T0 + 20, animal: 6 }],
      }],
    };
  }
  const g0 = T1 + 240, g1 = g0 + T.gap, far = g1 + (what === 'down' ? 420 : 560), foot = far + 20, width = what === 'down' ? foot + W + 760 : far + 200;
  return {
    width, height: 1800, spawn: { x: T.spawn, floor: F }, exit: what === 'down' ? { x: foot + W + 460, floor: F } : { x: far - 160, floor: T.terrace }, gray: true,
    beats: [{
      name: 'the court and the first climb', x0: 0, x1: width, flags: [{ x: 380, floor: F }],
      // (the court runs on under all of it: whoever falls walks back to the wall)
      floors: [slab(0, width, F), slab(edge, g0, T.terrace, 40), slab(g1, far, T.terrace, 40)],
      pictures: [one],
      chairWalls: [wall, ...(what === 'down' ? [{ x: foot, floor: F, from: ['first'], mode: mode ?? 'goes', way: 'down', petals: true } as const] : [])],
      loneChairs: [{ x: (g0 + g1) / 2, y: T.terrace, animal: 5 }],
    }],
  };
}
export const chairWallToyLayout = (s: Setting): DirectLayout => chairWallLayout(s, 'road');
