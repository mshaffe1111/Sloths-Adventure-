/**
 * THE LEAN WITH EDGES, `7-72`, `?fixture=brink` (ENG-W6HERD; roller.ts RollerRow.edges): 7-7's own rooms, drawn by DIRECT-54, side by side on one gray toy. You can push and
 * you can't pull, so every push is a promise. DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 * A room is plain numbers: x from its left end, `up` over its lowest floor.
 */
import type { RollerRow } from '../roller.ts';
import { layRoom, type BrinkRoom } from './brinkLay.ts';
import { ROOMS_77, SLOPE_77 } from './rooms77.ts';
import type { Climb, DirectLayout, Floor, Setting } from './lay.ts';

export const BRINK_TOY = '7-72';
const F = 1000, IN = 160;
/** rooms side by side, he at the door of `from` */
export function brinkRooms(rooms: readonly BrinkRoom[], from = 0): DirectLayout {
  const xs = rooms.map((_, i) => rooms.slice(0, i).reduce((x, r) => x + r.w + IN, IN)), end = xs[xs.length - 1] + rooms[rooms.length - 1].w;
  const floors: Floor[] = [], rollers: RollerRow[] = [], climbs: Climb[] = [], lay = (x0: number, x1: number, up: number) => floors.push({ x0, x1, y: F - up, style: 'moss_stone' });
  rooms.forEach((r, i) => {
    const X = xs[i], q = layRoom(r, X, F);
    lay(X - IN + (i ? 60 : 0), X, r.enter);
    floors.push(...q.floors); climbs.push(...q.climbs); rollers.push(...q.rollers);
    lay(q.x1, q.x1 + 60, r.out);
  });
  lay(end + 60, end + 460, 0);
  return { width: end + 460, height: 1400, spawn: { x: xs[from] - 60, floor: F - rooms[from].enter }, exit: { x: end + 260, floor: F }, gray: true, beats: [{ name: 'he leans', x0: 0, x1: end + 460, floors, climbs, rollers }] };
}

/** ENG-W6HERD's own, for the tests: two big ones off a ledge, one on the other, level with it, and the little one over their backs, down on the far side into its hollow */
export const STACK_ROOM: BrinkRoom = { n: 'stack', w: 800, floors: [[0, 480, 160], [480, 800, 0]], stones: [{ id: 'little', mid: 40, up: 160, size: 52, little: true }, { id: 'two', mid: 200, up: 160, size: 80 }, { id: 'one', mid: 360, up: 160, size: 80 }], hollow: [600, 0], enter: 160, out: 0 };
export const SLOPE_ROOM = SLOPE_77;
/** the toy: DIRECT-54's rooms, and the slope before the last */
export const BRINK_ROOMS: readonly BrinkRoom[] = [...ROOMS_77, SLOPE_ROOM];
export const brinkToyLayout = (_s: Setting, from = 0): DirectLayout => brinkRooms(BRINK_ROOMS, from);
