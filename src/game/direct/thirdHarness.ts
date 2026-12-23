/**
 * THE GREEN WATER WALL, its first third as a gray toy (7-2, DIRECT-52; the climb of reference/qa-reports/DIRECT-72/water, storeys 1 to 6): `window.__play('7-92')` or `?fixture=climb-third`,
 * DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. Matt has not picked the level's idea, so this is no level: one piece of wall to hold.
 * In front three stones with faces beside the water; behind the wall a stair of heavy beams, solid from below, in by a door on every floor; on the sixth floor the nose.
 */
import type { Beat, DirectLayout, Floor, Setting } from './lay.ts';
import type { StonePlace } from '../climbStones.ts';

export const THIRD_TOY = '7-92';
export const THIRD_WORDS = { name: 'Beside the Green Water', description: 'He sits down beside three stones, and they go up with him.' } as const;
/** the shaft, the wall behind it, the stair's room; the plank at the end of a stair, the foothold half way up each rise, a doorway; how thick a floor and a beam are (px) */
export const THIRD = { shaft: 420, wall: 26, room: 540, plank: 72, peg: 44, door: 132, floor: 20, beam: 16, sleepy: 0.8, margin: 300, foot: 220, head: 420 } as const;
type At = readonly [number, number];
const FIVE: readonly At[] = [[300, 82], [378, 165], [300, 248], [378, 330], [300, 412]];
/** each storey: how high, the stones [middle from the shaft's left side, px over its floor], how many beams its stair has, the petals over which stones, and on which beam's far end one lies */
export interface Storey { h: number; stones: readonly At[]; beams: number; petals: readonly number[]; far: readonly number[]; nose?: { x: number; over: number; up: number } }
export const STOREYS: readonly Storey[] = [
  { h: 330, stones: [[300, 82], [378, 165], [300, 248]], beams: 1, petals: [], far: [] },
  { h: 330, stones: [[378, 82], [300, 165], [378, 248]], beams: 1, petals: [1], far: [0] },
  { h: 495, stones: FIVE, beams: 3, petals: [3], far: [2] },
  { h: 495, stones: FIVE, beams: 3, petals: [2, 4], far: [0, 2] },
  { h: 495, stones: [[378, 82], [300, 165], [378, 248], [300, 330], [378, 412]], beams: 3, petals: [1, 4], far: [1] },
  { h: 420, stones: [], beams: 0, petals: [], far: [], nose: { x: 210, over: 70, up: 490 } },
];
export interface BeamAt { x0: number; x1: number; y: number }
/** where everything stands, in the world's px: the floors' heights from the foot up, the stones' places in their one order, the beams, the footholds */
export function thirdPlaces(): { x0: number; wall: number; stair: number; ys: number[]; places: StonePlace[]; beams: Array<BeamAt & { k: number; i: number }>; pegs: Array<{ x: number; y: number }> } {
  const T = THIRD, stair = T.margin, wall = stair + T.room, x0 = wall + T.wall, ys = [STOREYS.reduce((a, s) => a + s.h, 0) + T.head];
  const places: StonePlace[] = [], beams: Array<BeamAt & { k: number; i: number }> = [], pegs: Array<{ x: number; y: number }> = [];
  STOREYS.forEach((s, k) => {
    const y = ys[k];
    places.push(...s.stones.map(([x, h]) => ({ x: x0 + x, y: y - h })));
    // (each beam leaves a gap at one end, by turns: he walks the whole width for every rise. In every gap, half way, a foothold)
    for (let i = 0; i < s.beams; i++) beams.push({ k, i, x0: stair + (i % 2 ? 0 : T.plank), x1: wall - (i % 2 ? T.plank : 0), y: Math.round(y - ((i + 1) * s.h) / (s.beams + 1)) });
    if (s.beams) for (let i = 0; i <= s.beams; i++) pegs.push({ x: i % 2 ? wall - T.peg / 2 : stair + T.peg / 2, y: Math.round(y - ((i + 0.5) * s.h) / (s.beams + 1)) });
    ys.push(y - s.h);
  });
  return { x0, wall, stair, ys, places, beams, pegs };
}
export function thirdToyLayout(_s: Setting): DirectLayout {
  const T = THIRD, P = thirdPlaces(), base = P.ys[0], top = P.ys[P.ys.length - 1], right = P.x0 + T.shaft, width = right + 460, style = 'moss_stone' as const;
  const slab = (x0: number, x1: number, y: number, thin?: number): Floor => ({ x0, x1, y, style, ...(thin ? { thin } : {}) }), floors: Floor[] = [slab(0, right, base), slab(right, width, top), slab(0, P.stair, top - 260, base - top + 260)];
  const solid: BeamAt[] = P.beams.map(({ x0, x1, y }) => ({ x0, x1, y })), petals: NonNullable<Beat['petals']> = [];
  STOREYS.forEach((s, k) => {
    const y = P.ys[k], up = P.ys[k + 1], stairs = s.beams > 0;
    // the floor over it: before the wall a thin one, he comes up through it; over the stair it holds his head, but for the plank at the near end
    floors.push(slab(P.x0, right, up, T.floor));
    if (stairs) { solid.push({ x0: P.stair, x1: P.wall - T.plank, y: up }); floors.push(slab(P.wall - T.plank, P.x0, up, T.floor)); }
    // the wall: open as a door at the floor and, from the second beam on, as a window over every other beam
    const open = [...(k <= STOREYS.length ? [y - T.door] : [])], sills = P.beams.filter((b) => b.k === k && b.i && b.i % 2 === 0).map((b) => b.y);
    let from = open[0];
    for (const sill of [...sills, up]) { if (from - sill > T.beam) { floors.push(slab(P.wall, P.x0, sill, from - sill)); solid.push({ x0: P.wall, x1: P.x0, y: from - T.beam }); } from = sill - T.door; }
    s.petals.forEach((i) => { const [x, h] = s.stones[i]; petals.push({ x: P.x0 + x, floor: y - h, n: 1 }); });
    // (a stone bird's place: till its art is there, only the petal it sleeps on)
    P.beams.filter((b) => b.k === k && s.far.includes(b.i)).forEach((b) => petals.push({ x: b.i % 2 ? b.x0 + 48 : b.x1 - 48, floor: b.y, n: 1 }));
    if (s.nose) petals.push(...[210, 280, 350].map((h) => ({ x: P.x0 + s.nose!.x, floor: y - h, n: 1 })));
  });
  floors.push(...P.pegs.map((q) => slab(q.x - T.peg / 2, q.x + T.peg / 2, q.y, 14)));
  // TILL THE BEAM PIECE IS THERE (ENG-W6LIGHTS): plain floors, which his head goes up through
  floors.push(...solid.filter((q) => q.x1 - q.x0 > 100).map((q) => slab(q.x0, q.x1, q.y, T.beam)));
  return {
    width, height: base + T.foot, spawn: { x: P.x0 + 210, floor: base }, exit: { x: right + 300, floor: top },
    beats: [{
      name: 'beside the green water', x0: 0, x1: width, floors, petals,
      climbStones: [{ x0: P.x0, x1: right, stones: [0, 1, 2].map((i) => ({ places: P.places.filter((_, n) => n % 3 === i), ...(i === 2 ? { sleepy: T.sleepy } : {}) })) }],
      // the green water comes out of the nose and runs down the whole shaft
      wallWater: [{ x0: P.x0 + 182, x1: P.x0 + 238, top: P.ys[STOREYS.length - 1] - 40, bottom: base, foot: 'pool', stone: [182 + T.wall + T.room, 182] }],
      noses: STOREYS.flatMap((s, k) => (s.nose ? [{ x: P.x0 + s.nose.x, y: P.ys[k] - s.nose.over, rise: s.nose.up - s.nose.over }] : [])),
    }],
  };
}
