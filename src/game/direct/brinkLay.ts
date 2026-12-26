/**
 * A ROOM WITH EDGES, LAID (ENG-W6HERD; roller.ts RollerRow.edges): one call that turns a room's plain numbers into a beat's own rows, its left end at `X`, its lowest floor at
 * `F`. For a level (`layRoom(ROOMS_77[0], x, floor)`, its floors, climbs and rollers into the beat) and for the toy (brinkHarness.ts). What lies before its left end and after
 * its wall is the level's: a floor at `enter` and at `out`. He has left a room 100 px before its left end (it lies as it began again), so nothing of the road should send him
 * back and forth there.
 */
import { ARMS } from '../stoneArms.ts';
import { HEAD, type NextTable, type RollerRow } from '../roller.ts';
import type { Climb, Floor } from './lay.ts';

/** BIG ONES ONLY, for him to stand on (7-7's rest: DIRECT-62): no little one, no hollow, no wall; nobody laughs at him, wherever they lie. He has it as it was by leaving it on the left for a breath (then they laugh, as everywhere) */
export interface BigRoom {
  n: string;
  w: number;
  /** x0, x1, up, and how thick (a ledge; unset: earth) */
  floors: ReadonlyArray<readonly [number, number, number] | readonly [number, number, number, number]>;
  /** the middle of its cell, and the height it lies on */
  stones: ReadonlyArray<{ id: string; mid: number; up: number; size: number; little?: true }>;
  /** the ways up: x, the ledge it goes to, bottom */
  vines?: ReadonlyArray<readonly [number, number, number]>;
  /** how high the floor lies at the way in, and at the way out */
  enter: number;
  out: number;
}
export interface BrinkRoom extends BigRoom {
  /** one lean a floor: the little one rolls on by himself (roller.ts edges.runs) */
  runs?: true;
  /** the hollow's middle, up */
  hollow: readonly [number, number];
  /** every arrangement it can still be done from (roller.ts lies) */
  keeps?: readonly string[];
  /** from each of them, the stone that is next and which way (roller.ts NextTable) */
  next?: NextTable;
  /** the floor that is the great stone hand: x, up (its picture is 400 x 160) */
  hand?: readonly [number, number];
  /** x0, x1, up at x0, up at x1: walked on, and the little one gets away on it */
  slope?: readonly [number, number, number, number];
  /** after its wall: a long way down, `long` px, `down` px, then `flat` px to the arms (stoneArms.ts). Its way out is then the wall beside them, at `down` under this floor */
  arms?: { long: number; down: number; flat: number; word: string };
}
/** a slope is a fine stair of thin floors under his feet (px a step): a thick one has sides, he stuck on them going up */
const STEP = 8;
/** the wall at its far end: how wide, and how far over the highest ledge of its room. He comes 84 over a ledge at the top of its vine, and 200 more with a double jump on Easy: at 290 over
 *  the floor he went over it in every room but the last (DIRECT-62, 12-23) */
export const WALL = { w: 56, over: 360 } as const;
/** how high a room's wall stands over the floor it stands on */
export const wallH = (r: BigRoom): number => Math.max(r.enter, ...r.floors.map((f) => f[2]), ...(r.vines ?? []).map((v) => v[1])) - r.out + WALL.over;
export function layRoom(r: BigRoom & Partial<BrinkRoom>, X: number, F: number, style: Floor['style'] = 'moss_stone'): { floors: Floor[]; climbs: Climb[]; rollers: RollerRow[]; x1: number } {
  const floors: Floor[] = [], lay = (x0: number, x1: number, up: number, thin?: number) => floors.push({ x0, x1, y: F - up, style, ...(thin ? { thin } : {}) });
  for (const [a, b, up, thick] of r.floors) {
    // (the end of the floor a slope goes down from is thin: roller.ts HEAD)
    const [head, foot] = r.slope && !thick ? [b === r.slope[0] && r.slope[2] > r.slope[3], a === r.slope[1] && r.slope[3] > r.slope[2]] : [false, false], x0 = foot ? a + HEAD : a, x1 = head ? b - HEAD : b;
    if (foot) lay(X + a, X + x0, up, 24);
    lay(X + x0, X + x1, up, thick);
    if (head) lay(X + x1, X + b, up, 24);
  }
  if (r.slope) { const [a, b, u0, u1] = r.slope, n = Math.ceil((b - a) / STEP); for (let k = 0; k < n; k++) lay(X + a + ((b - a) * k) / n, X + a + ((b - a) * (k + 1)) / n, u0 + ((u1 - u0) * (k + 0.5)) / n, 24); }
  const climbs = (r.vines ?? []).map(([x, top, bottom]) => ({ x: X + x, top: F - top, bottom: F - bottom }));
  const row: RollerRow = {
    way: 1, holes: [], stones: r.stones.map((s) => ({ id: s.id, x: X + s.mid - s.size / 2, floor: F - s.up, size: s.size, ...(s.little ? { little: true as const } : {}) })),
    ...(r.hollow ? { hollow: { x: X + r.hollow[0], floor: F - r.hollow[1], of: r.stones.find((s) => s.little)?.id ?? '' }, gate: { x: X + r.w, w: WALL.w, h: wallH(r), floor: F - r.out } } : {}),
    edges: {
      bounds: [X, X + r.w], cell: 80, base: F, view: [F - Math.max(...r.floors.map((f) => f[2])) - 90, F], ...(climbs.length ? { vines: climbs } : {}), ...(r.keeps ? { keeps: r.keeps } : {}), ...(r.next ? { next: r.next } : {}), ...(r.runs ? { runs: true as const } : {}), ...(r.hand ? { hand: { x: X + r.hand[0], y: F - r.hand[1] } } : {}),
      ...(r.slope ? { slope: { x0: X + r.slope[0], x1: X + r.slope[1], y0: F - r.slope[2], y1: F - r.slope[3] } } : {}),
    },
  };
  if (!r.arms) return { floors, climbs, rollers: [row], x1: X + r.w };
  const { long, down, flat } = r.arms, a = X + r.w + 90, b = a + long, x = b + flat, foot = r.out - down, STAIR = 16, n = Math.ceil(long / STAIR), gate = { x: x + ARMS.gate, w: WALL.w, h: ARMS.right.h + WALL.over, floor: F - foot };
  lay(X + r.w, a - HEAD, r.out); lay(a - HEAD, a, r.out, 24);
  for (let k = 0; k < n; k++) lay(a + (long * k) / n, a + (long * (k + 1)) / n, r.out - (down * (k + 0.5)) / n, 24);
  lay(b, gate.x + WALL.w, foot);
  row.edges!.arms = { word: r.arms.word, way: { x0: a, x1: b, y0: F - r.out, y1: F - foot }, x, floor: F - foot, gate };
  return { floors, climbs, rollers: [row], x1: gate.x + WALL.w };
}
