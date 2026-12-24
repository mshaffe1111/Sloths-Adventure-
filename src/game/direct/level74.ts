/**
 * 7-4 "THE WAY UP", Two heads, one sloth, IN GRAY (DIRECT-58; Matt's pick: Super Mario Land). The design: SCOUT-W7's (reference/design/v2/w7-4-two-heads on t-w7-scout, b8993b69d), as the
 * lead ruled it on 12-23. Not in World 7's list yet: `window.__play('7-54')` or `?fixture=level74`, DEV only.
 *
 * HERE SO FAR: floors 1 to 12 ridden on ONE head (headRoll.ts), down to the first landing. Still to come: his slide before it, the second head from floor 7 on, the landing's two beds,
 * floors 14 to 18, the two bodies.
 *
 * ONE STOREY is FLOORS px: a floor, its closed end (a wall), its open end, and past that the outer wall of the storey, so that whoever leaves the road lands on the floor below and nowhere
 * else. UNDER EVERY OPENING HANGS A VINE, behind where the heads come down: wherever a head can come down, he can climb up again. All px from a floor's middle, `way` its open side.
 */
import type { Beat, Climb, DirectLayout, Floor, Setting } from './lay.ts';
import { HEAD, type HeadFloor } from '../headRoll.ts';

export const LEVEL_74 = '7-54';
export const WORDS_74 = { name: 'The Way Up', description: 'It says THE WAY UP. It goes down.' } as const;
const FLOORS = 345, STEP = HEAD.open + HEAD.past;
export const HOUSE_74 = {
  x: 5510, y: 700, ledge: 190,
  /** a floor's two ends, its closed wall's far side, where its vine hangs, its storey's outer wall */
  closed: HEAD.shut + HEAD.r + 30, open: HEAD.open - 6, wall: 30, vine: STEP + 90, outer: STEP + HEAD.shut + HEAD.r + 30,
  /** the vine reaches so far over the floor he climbs back to */
  over: 78,
} as const;
/** each floor: its open side, and a bar over the way there (px along it). The rule (DIRECT-52): no floor without a question: a bar on it, or the next one goes the other way. No bar before the fourth */
export const FLOORS_74: ReadonlyArray<readonly [way: 1 | -1, bar?: number]> = [
  [1], [-1], [1], [-1, 170], [-1], [1, 160],
  [1], [1, 170], [1], [-1], [1], [-1, 150],
];

const stone = (x0: number, x1: number, y: number, thin: number): Floor => ({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), y, thin, style: 'moss_stone' });

export interface Marks74 { path: HeadFloor[]; end: { x: number; y: number }; vines: Climb[] }
export const MARKS_74 = {} as Record<Setting, Marks74>;

export function level74Layout(s: Setting): DirectLayout {
  const H = HOUSE_74, path: HeadFloor[] = [], floors: Floor[] = [], climbs: Climb[] = [], slab = HEAD.slab, room = FLOORS - slab;
  let x: number = H.x;
  FLOORS_74.forEach(([way, bar], k) => {
    const y = H.y + k * FLOORS;
    path.push({ x, y, way, ...(bar ? { bar } : {}) });
    floors.push(stone(x - way * H.closed, x + way * H.open, y, slab));
    // (the first floor's walls go up past the ledge he comes from)
    const top = k ? room : room + 400;
    floors.push(stone(x - way * H.closed, x - way * (H.closed + H.wall), y - top, top + slab), stone(x + way * H.outer, x + way * (H.outer + H.wall), y - top, top + slab));
    climbs.push({ x: x + way * H.vine, top: y - H.over, bottom: y + FLOORS - 8 });
    x += way * STEP;
  });
  // the landing: both ends shut
  const end = { x, y: H.y + FLOORS_74.length * FLOORS }, last = path.at(-1)!, side = last.way, L = H.closed + 60, far = last.x + side * H.outer;
  floors.push(stone(end.x - side * L, end.x + side * L, end.y, 300));
  for (const d of [side, -side]) floors.push(stone(end.x + d * L, end.x + d * (L + H.wall), end.y - room, room + slab));
  void far;
  // (the ledge under the chute's mouth: his flag after the slide; one step on and he is over the head)
  floors.push(stone(H.x - H.closed, H.x - 62, H.y - H.ledge, 26));
  const xs = floors.flatMap((f) => [f.x0, f.x1]), width = Math.max(...xs) + 500, height = end.y + 300;
  const ride: Omit<Beat, 'name' | 'x0' | 'x1'> = { floors, climbs, heads: [{ shut: true, path, end, roll: HEAD.roll }], flags: [{ x: end.x - side * 200, floor: end.y }] };
  MARKS_74[s] = { path, end, vines: climbs };
  return { width, height, spawn: { x: H.x - 230, floor: H.y - H.ledge }, exit: { x: end.x + side * 240, floor: end.y }, gray: true, beats: [{ name: 'the ride, floors 1 to 12', x0: 0, x1: width, ...ride }] };
}
