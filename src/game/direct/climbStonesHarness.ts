/**
 * THREE STONES THAT CLIMB WITH HIM, a shaft (ENG-W6LEAF; climbStones.ts, pieces/climbStonesPiece.ts, direct/lay.ts Beat.climbStones), DEV only; in no world's
 * list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its ids. Drawn gray. The storeys are DIRECT-52's own (DIRECT-72/water/index.html; their 385 is 378 here: 84 wide, it stood 7 px in the wall): a
 * shaft 420 wide, plain ledges up its left side that stay (the long way), the three stones' places on its right, 82 px from one to the next, a whole floor
 * over each storey. Place n belongs to stone n % 3, counted through the whole wall, so each stone's next place is three up. The third stone is sleepy.
 *   `window.__play('7-88')` or `?fixture=climb-stones`   one storey
 *   `window.__play('7-89')` or `?fixture=climb-three`    three storeys
 *   `window.__play('7-91')` or `?fixture=climb-fourteen` their fourteenth storey: the stone with three teeth at 82, a nose at 70 that throws him to 490 (at 530 he flew over the stone at 512 too, and could leave out the one that is meant to catch him: DIRECT-52, 4:46 PM), that
 *                            stone's next place at 430, two stones over it, the floor at 677. Held sideways the view opens till it holds both its places
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { STONE, type StonePlace } from '../climbStones.ts';

export const CLIMB_TOY = '7-88', CLIMB_THREE = '7-89', CLIMB_FOURTEEN = '7-91';
const zig = (n: number, rise: number, a = 50, b = 165) => Array.from({ length: n }, (_, i) => [i % 2 ? b : a, Math.round((i + 1) * rise)] as const);
const FIVE = [[300, 82], [378, 165], [300, 248], [378, 330], [300, 412]] as const;
/** a storey: how high, the stones' places and the long way (px from the shaft's left wall, px over the storey's floor) */
const STOREYS = {
  one: [{ h: 495, R: FIVE, L: zig(10, 45) }],
  three: [{ h: 330, R: [[300, 82], [378, 165], [300, 248]], L: zig(6, 47) }, { h: 330, R: [[378, 82], [300, 165], [378, 248]], L: zig(6, 47) }, { h: 495, R: FIVE, L: zig(10, 45) }],
} as const;
export type ClimbToy = keyof typeof STOREYS;
export const CLIMB_ROW = { left: 240, wide: 420, foot: 200, sleepy: 0.8 } as const;
/** the toy's floors, lowest first (the last is the top), its stones' places in their one order, and the plain ledges */
export function climbPlaces(what: ClimbToy): { floors: number[]; places: StonePlace[]; plain: StonePlace[] } {
  const S = STOREYS[what], base = S.reduce((a, s) => a + s.h, 0) + 420, floors = [base], places: StonePlace[] = [], plain: StonePlace[] = [];
  for (const s of S) {
    const y = floors[floors.length - 1], at = ([x, h]: readonly [number, number]) => ({ x: CLIMB_ROW.left + x, y: y - h });
    places.push(...(s.R as ReadonlyArray<readonly [number, number]>).map(at)); plain.push(...s.L.map(at));
    floors.push(y - s.h);
  }
  return { floors, places, plain };
}
export function climbToyLayout(_s: Setting, what: ClimbToy = 'one'): DirectLayout {
  const T = CLIMB_ROW, P = climbPlaces(what), right = T.left + T.wide, base = P.floors[0], top = P.floors[P.floors.length - 1], half = STONE.w / 2, width = right + 460;
  const thin = (y: number): Floor => ({ x0: T.left, x1: right, y, style: 'moss_stone', thin: 30 });
  return {
    width, height: base + T.foot, spawn: { x: T.left + 210, floor: base }, exit: { x: right + 300, floor: top }, gray: true,
    beats: [{
      name: 'the shaft', x0: 0, x1: width,
      floors: [
        { x0: 0, x1: T.left, y: top - 300, style: 'moss_stone' }, { x0: T.left, x1: right, y: base, style: 'moss_stone' }, { x0: right, x1: width, y: top, style: 'moss_stone' },
        ...P.floors.slice(1).map(thin), ...P.plain.map((q): Floor => ({ x0: q.x - half, x1: q.x + half, y: q.y, style: 'moss_stone', thin: 22 })),
      ],
      climbStones: [{ x0: T.left, x1: right, stones: [0, 1, 2].map((i) => ({ places: P.places.filter((_, n) => n % 3 === i), ...(i === 2 ? { sleepy: T.sleepy } : {}) })) }],
    }],
  };
}

/** the fourteenth storey's floor (y) */
export const FOURTEEN = 1200;
export const fourteenLayout = (_s?: Setting): DirectLayout => ({
  width: 1120, height: FOURTEEN + 200, spawn: { x: 300, floor: FOURTEEN }, exit: { x: 960, floor: FOURTEEN - 677 }, gray: true,
  beats: [{
    name: 'the fourteenth', x0: 0, x1: 1120,
    floors: [{ x0: 0, x1: 240, y: 0, style: 'moss_stone' }, { x0: 240, x1: 660, y: FOURTEEN, style: 'moss_stone' }, { x0: 660, x1: 1120, y: FOURTEEN - 677, style: 'moss_stone' }, { x0: 240, x1: 660, y: FOURTEEN - 677, style: 'moss_stone', thin: 30 }],
    noses: [{ x: 500, y: FOURTEEN - 70, rise: 420, small: 0.7 }],
    climbStones: [{ x0: 240, x1: 660, stones: [{ places: [{ x: 540, y: FOURTEEN - 595 }], sleepy: 0.8 }, { places: [{ x: 618, y: FOURTEEN - 512 }] }, { places: [{ x: 618, y: FOURTEEN - 82 }, { x: 540, y: FOURTEEN - 430 }, { x: 400, y: FOURTEEN - 800 }] }] }],
  }],
});

/** a fork: one storey with its three, and left of them one that stays home, a petal over it, and the second of the three its right one (`window.__play('7-99')`, `?fixture=climb-fork`) */
export const CLIMB_FORK = '7-99', FORK_HOME = { x: 120, up: 190 } as const;
export const forkLayout = (s: Setting): DirectLayout => {
  const L = climbToyLayout(s, 'one'), P = climbPlaces('one'), T = CLIMB_ROW, base = P.floors[0], b = L.beats[0], row = b.climbStones![0];
  // (no plain ledges here: what holds him is a stone or the floor)
  const at = { x: T.left + FORK_HOME.x, y: base - FORK_HOME.up };
  return { ...L, beats: [{ ...b, floors: b.floors!.filter((f) => f.x1 - f.x0 > STONE.w + 1), petals: [{ x: at.x, floor: at.y - 60, n: 1 }], climbStones: [{ ...row, stones: [...row.stones, { places: [at], home: true, rival: { stone: 1, place: 0 } }] }] }] };
};
