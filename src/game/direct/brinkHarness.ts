/**
 * THE LEAN WITH EDGES, `7-72`, `?fixture=brink` (ENG-W6HERD; roller.ts RollerRow.edges): 7-7's own rooms, drawn by DIRECT-54, side by side on one gray toy. You can push and
 * you can't pull, so every push is a promise. DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 * A room is plain numbers: x from its left end, `up` over its lowest floor.
 */
import { HEAD, type NextTable, type RollerRow } from '../roller.ts';
import { ROOMS_77 } from './rooms77.ts';
import type { Climb, DirectLayout, Floor, Setting } from './lay.ts';

export const BRINK_TOY = '7-72';
const F = 1000, IN = 160;
export interface BrinkRoom {
  n: string;
  w: number;
  /** x0, x1, up, and how thick (a ledge; unset: earth) */
  floors: ReadonlyArray<readonly [number, number, number] | readonly [number, number, number, number]>;
  /** the middle of its cell, and the height it lies on */
  stones: ReadonlyArray<{ id: string; mid: number; up: number; size: number; little?: true }>;
  /** the hollow's middle, up */
  hollow: readonly [number, number];
  /** every arrangement it can still be done from (roller.ts lies) */
  keeps?: readonly string[];
  /** from each of them, the stone that is next and which way (roller.ts NextTable) */
  next?: NextTable;
  /** the ways up: x, the ledge it goes to, bottom */
  vines?: ReadonlyArray<readonly [number, number, number]>;
  /** x0, x1, up at x0, up at x1: walked on, and the little one gets away on it */
  slope?: readonly [number, number, number, number];
  /** how high the floor lies at the way in, and at the way out */
  enter: number;
  out: number;
}
/** a slope is a fine stair of thin floors under his feet (px a step): a thick one has sides, he stuck on them going up */
const STEP = 8;
/** rooms side by side, he at the door of `from` */
export function brinkRooms(rooms: readonly BrinkRoom[], from = 0): DirectLayout {
  const xs = rooms.map((_, i) => rooms.slice(0, i).reduce((x, r) => x + r.w + IN, IN)), end = xs[xs.length - 1] + rooms[rooms.length - 1].w;
  const floors: Floor[] = [], rollers: RollerRow[] = [], climbs: Climb[] = [], lay = (x0: number, x1: number, up: number, thin?: number) => floors.push({ x0, x1, y: F - up, style: 'moss_stone', ...(thin ? { thin } : {}) });
  rooms.forEach((r, i) => {
    const X = xs[i];
    lay(X - IN + (i ? 60 : 0), X, r.enter);
    for (const [a, b, up, thick] of r.floors) {
      // (the end of the floor a slope goes down from is thin: roller.ts HEAD)
      const [head, foot] = r.slope && !thick ? [b === r.slope[0] && r.slope[2] > r.slope[3], a === r.slope[1] && r.slope[3] > r.slope[2]] : [false, false], x0 = foot ? a + HEAD : a, x1 = head ? b - HEAD : b;
      if (foot) lay(X + a, X + x0, up, 24);
      lay(X + x0, X + x1, up, thick);
      if (head) lay(X + x1, X + b, up, 24);
    }
    if (r.slope) { const [a, b, u0, u1] = r.slope, n = Math.ceil((b - a) / STEP); for (let k = 0; k < n; k++) lay(X + a + ((b - a) * k) / n, X + a + ((b - a) * (k + 1)) / n, u0 + ((u1 - u0) * (k + 0.5)) / n, 24); }
    lay(X + r.w, X + r.w + 60, r.out);
    const vines = (r.vines ?? []).map(([x, top, bottom]) => ({ x: X + x, top: F - top, bottom: F - bottom }));
    climbs.push(...vines);
    rollers.push({
      way: 1, holes: [], stones: r.stones.map((s) => ({ id: s.id, x: X + s.mid - s.size / 2, floor: F - s.up, size: s.size, ...(s.little ? { little: true as const } : {}) })),
      hollow: { x: X + r.hollow[0], floor: F - r.hollow[1], of: r.stones.find((s) => s.little)!.id }, gate: { x: X + r.w, w: 26, h: 290, floor: F - r.out },
      edges: {
        bounds: [X, X + r.w], cell: 80, base: F, view: [F - Math.max(...r.floors.map((f) => f[2])) - 90, F], ...(vines.length ? { vines } : {}), ...(r.keeps ? { keeps: r.keeps } : {}), ...(r.next ? { next: r.next } : {}),
        ...(r.slope ? { slope: { x0: X + r.slope[0], x1: X + r.slope[1], y0: F - r.slope[2], y1: F - r.slope[3] } } : {}),
      },
    });
  });
  lay(end + 60, end + 460, 0);
  return { width: end + 460, height: 1400, spawn: { x: xs[from] - 60, floor: F - rooms[from].enter }, exit: { x: end + 260, floor: F }, gray: true, beats: [{ name: 'he leans', x0: 0, x1: end + 460, floors, climbs, rollers }] };
}

/** ENG-W6HERD's own, for the tests: two big ones off a ledge, one on the other, level with it, and the little one over their backs, down on the far side into its hollow */
export const STACK_ROOM: BrinkRoom = { n: 'stack', w: 800, floors: [[0, 480, 160], [480, 800, 0]], stones: [{ id: 'little', mid: 40, up: 160, size: 52, little: true }, { id: 'two', mid: 200, up: 160, size: 80 }, { id: 'one', mid: 360, up: 160, size: 80 }], hollow: [600, 0], enter: 160, out: 0 };
/** THE SLOPE, the level's one catch: it gets away from his hands, and he has to be ahead of it */
export const SLOPE_ROOM: BrinkRoom = { n: 'slope', w: 960, floors: [[0, 240, 160], [720, 960, 0]], slope: [240, 720, 160, 0], stones: [{ id: 'little', mid: 120, up: 160, size: 52, little: true }], hollow: [760, 0], enter: 160, out: 0 };
/** the toy: DIRECT-54's rooms, and the slope before the last */
export const BRINK_ROOMS: readonly BrinkRoom[] = [...ROOMS_77, SLOPE_ROOM];
export const brinkToyLayout = (_s: Setting, from = 0): DirectLayout => brinkRooms(BRINK_ROOMS, from);
