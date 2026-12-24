/**
 * THE LEAN WITH EDGES, `7-72`, `?fixture=brink` (ENG-W6HERD; roller.ts RollerRow.edges): 7-7's own rooms, drawn by DIRECT-54, side by side on one gray toy. You can push and
 * you can't pull, so every push is a promise. DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id.
 * A room is plain numbers: x from its left end, `up` over its lowest floor.
 */
import type { RollerRow } from '../roller.ts';
import { layRoom, type BigRoom, type BrinkRoom } from './brinkLay.ts';
import { ARMS_77, ROOMS_77, SLOPE_77 } from './rooms77.ts';
import type { Climb, DirectLayout, Floor, Setting } from './lay.ts';

export const BRINK_TOY = '7-72';
const F = 1000, IN = 160;
/** rooms side by side, he at the door of `from` */
export function brinkRooms(rooms: ReadonlyArray<BigRoom & Partial<BrinkRoom>>, from = 0): DirectLayout {
  const xs = rooms.map((_, i) => rooms.slice(0, i).reduce((x, r) => x + r.w + IN, IN)), tail = rooms[rooms.length - 1], down = tail.arms?.down ?? 0;
  let end = 0;
  const floors: Floor[] = [], rollers: RollerRow[] = [], climbs: Climb[] = [], lay = (x0: number, x1: number, up: number) => floors.push({ x0, x1, y: F - up, style: 'moss_stone' });
  rooms.forEach((r, i) => {
    const X = xs[i], q = layRoom(r, X, F);
    lay(X - IN + (i ? 60 : 0), X, r.enter);
    floors.push(...q.floors); climbs.push(...q.climbs); rollers.push(...q.rollers);
    lay(q.x1, q.x1 + 60, r.out - (r.arms?.down ?? 0)); end = q.x1;
  });
  lay(end + 60, end + 460, -down);
  return { width: end + 460, height: 1400, spawn: { x: xs[from] - 60, floor: F - rooms[from].enter }, exit: { x: end + 260, floor: F + down }, gray: true, beats: [{ name: 'he leans', x0: 0, x1: end + 460, floors, climbs, rollers }] };
}

/** ENG-W6HERD's own, for the tests: two big ones off a ledge, one on the other, level with it, and the little one over their backs, down on the far side into its hollow */
export const STACK_ROOM: BrinkRoom = { n: 'stack', w: 800, floors: [[0, 480, 160], [480, 800, 0]], stones: [{ id: 'little', mid: 40, up: 160, size: 52, little: true }, { id: 'two', mid: 200, up: 160, size: 80 }, { id: 'one', mid: 360, up: 160, size: 80 }], hollow: [600, 0], enter: 160, out: 0 };
export const SLOPE_ROOM = SLOPE_77;
/** the little one's run (SCOUT-W7's numbers for 7-7's room 4): one lean a floor, every edge leads home */
export const RUN_ROOM: BrinkRoom = { n: 'run', w: 720, runs: true, floors: [[0, 720, 0], [160, 320, 240, 40], [320, 560, 480, 40]], stones: [{ id: 'little', mid: 440, up: 480, size: 52, little: true }], hollow: [40, 0], vines: [[136, 240, 0], [296, 480, 240]], enter: 0, out: 0,
  keeps: ['L440,480', 'L280,240', 'L120,0', 'L360,0', 'L600,0', 'L40,0'], next: { 'L440,480': ['L440,480', -1], 'L280,240': ['L280,240', 1], 'L120,0': ['L120,0', -1], 'L360,0': ['L360,0', -1], 'L600,0': ['L600,0', -1] } };
/** one big one and nothing to bring home (7-7's rest: DIRECT-62's numbers): over to the shelf, and he gets up there by its back. The shelf
 *  lies higher than his double jump from the ground (180, Easy 200: DIRECT-62 measured it), or nobody needs the stone */
export const BIG_ROOM: BigRoom = { n: 'rest', w: 640, floors: [[0, 640, 0], [0, 80, 230, 40]], stones: [{ id: 'big1', mid: 360, up: 0, size: 80 }], enter: 0, out: 0 };
/** the toy: DIRECT-54's rooms, and the slope before the last */
export const BRINK_ROOMS: readonly BrinkRoom[] = [...ROOMS_77, SLOPE_ROOM];
/** the page's: the slope goes on to the arms */
export const TOY_ROOMS: readonly BrinkRoom[] = [...ROOMS_77, RUN_ROOM, ARMS_77];
export const brinkToyLayout = (_s: Setting, from = 0): DirectLayout => brinkRooms(TOY_ROOMS, from);
