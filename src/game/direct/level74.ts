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

/** where the hall's beat ends and the ride's begins (px) */
const START_74 = 4300;
/** `ride0`: he starts on the ledge over the first head, without the slide (for the tests and the page's switch) */
export function level74Layout(s: Setting, ride0 = false): DirectLayout {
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
  // (for now: the first landing, open to the right, and the door right of all the ride: the engine ends the run for whoever passes it, at any height)
  const end = { x, y: H.y + FLOORS_74.length * FLOORS }, right = Math.max(...floors.map((f) => f.x1)) + 200;
  floors.push(stone(end.x - H.closed - 200, right + 400, end.y, 300), stone(end.x - H.closed - 200, end.x - H.closed - 230, end.y - room, room));
  // (the ledge under the chute's mouth: his flag after the slide; one step on and he is over the head)
  floors.push(stone(H.x - H.closed, H.x - 62, H.y - H.ledge, 26));
  const width = right + 400, height = end.y + 300;
  const ride: Omit<Beat, 'name' | 'x0' | 'x1'> = { floors, climbs, heads: [{ shut: true, path, end, roll: HEAD.roll }], flags: [{ x: end.x + 200, floor: end.y }] };
  MARKS_74[s] = { path, end, vines: climbs };
  // HIS SLIDE, whole: the hall at the very places of the old 7-4's (w7Slide.ts buildSlideStage), so its light and its falling picture need no new numbers; the piece that breaks is the row's own
  const G = 580, S = { x0: 3300, x1: 3700, y: G }, block = (x0: number, x1: number, up: number) => stone(x0, x1, G - up, 90 + up), hop = [990, 1895, 2680];
  const hall: Omit<Beat, 'name' | 'x0' | 'x1'> = {
    floors: [block(0, 900, 0), block(900, 1080, 70), block(1080, 1800, 0), block(1800, 1990, 90), block(1990, 2600, 0), block(2600, 2760, 70), block(2760, S.x0, 0), block(S.x1, S.x1 + 400, 0)],
    petals: [...[400, 480, 560, 640, 720].map((px) => ({ x: px, floor: G, n: 1 })), ...hop.map((px) => ({ x: px, floor: G - 130, n: 1 }))],
    slide: { breaks: S, out: { x: H.x - H.closed, y: H.y - 400 }, flag: { x: H.x - H.closed + 42, floor: H.y - H.ledge } },
  };
  return { width, height, spawn: ride0 ? { x: H.x - 230, floor: H.y - H.ledge } : { x: 220, floor: G }, exit: { x: right, floor: end.y }, gray: true, beats: [{ name: 'the hall and his slide', x0: 0, x1: START_74, ...hall }, { name: 'the ride, floors 1 to 12', x0: START_74, x1: width, ...ride }] };
}
