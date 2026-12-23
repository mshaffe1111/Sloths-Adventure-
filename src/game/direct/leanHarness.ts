/**
 * HE LEANS, AND THE ROW GOES (ENG-W6HERD for the lead, 12-23; roller.ts, pieces/rollerPiece.ts, direct/lay.ts Beat.rollers): 7-7's one question on one gray
 * toy: does a breath a row feel like leaning, or like waiting? `window.__play('7-85')` or `?fixture=lean`, DEV only; in no world's list. A toy HARNESS
 * (generalitycheck.ts exempts *Harness.ts): it names its id. On World 7's own config, drawn flat gray. No words, no fall that costs him, no clock.
 *
 *   row 1  the little one, along the level and off a small ledge, on to its bed. It does not wake
 *   row 2  the room (a gap in the floor, all in view): he hops over it to the big one, and leans that into the gap: a roller can be a floor
 *   row 3  the little one, over the big one's back, to its hollow (a fourth row, if he lets go on the way). The wall goes down
 *   The rows are long (4 to 5 s) so that he rolls a stone about twice as long as he leans on it asleep: a breath a row is only worth a long row.
 *   and the first mistake: the little one leaned on first bumps into the big one, or falls in the gap. It wakes, laughs, and trundles back to its bed
 */
import type { RollerRow } from '../roller.ts';
import type { DirectLayout, Setting } from './lay.ts';

export const LEAN_TOY = '7-85';
const F = 1000;
export const LEAN_ROW = {
  width: 2560, height: 1400, spawn: 160, floor: F,
  /** the level he starts on: how high over the room, and where it ends */
  ledge: 60, edge: 1130,
  /** its bed is 135 px off the ledge: running off it he lands BEHIND it (at 62 he went out over its head, and hardly ever got behind it) */
  little: { x: 340, size: 52, bed: 1265 }, big: { x: 1385, size: 80 },
  gap: { x0: 1526, x1: 1610 }, hollow: 2110, gate: { x: 2200, w: 26, h: 290 }, exit: 2390,
} as const;

/**
 * SHOVE AND CATCH, `7-86`, `?fixture=catch`: rooms of SCOUT-W7's plan (reference/qa-reports/PLAN-77, on t-w7-scout) side by side, each with a wall that goes down when
 * its little one sleeps in the hollow. x from the room's left end, `up` over F:
 *
 *   1  he rolls             one shove, he goes by himself, down a step, and a wall stops him: nobody has to catch him
 *   2  be there             the hollow does not hold him, and behind it is an open hole: the first catch
 *   5  on his back          the hollow is on the brink: he shoves a big one back against the step and stands on it to catch
 *   7a two at once, small   moss: the little one is already on his way to an open hole; the big one asleep before it has to be in it first. A wall stops him (or he does)
 *   7  two at once          THE HEART: the same, and then run on and be there
 */
export const CATCH_TOY = '7-86';
interface Room { n: string; w: number; floors: ReadonlyArray<readonly [number, number, number]>; little: readonly [number, number]; big?: number; bigWay?: -1; hole?: readonly [number, number]; of?: string; hollow: readonly [number, number]; /** his place to catch it (none: a wall does) */ stand?: number; rest?: number; /** moss from the room's left end to here */ moss?: number; out: number }
export const CATCH_ROOMS: readonly Room[] = [
  { n: '1', w: 640, floors: [[0, 240, 80], [240, 560, 0], [560, 640, 80]], little: [120, 80], hollow: [520, 0], out: 80 },
  { n: '2', w: 640, floors: [[0, 480, 0], [560, 640, 0]], little: [120, 0], hole: [480, 560], hollow: [360, 0], stand: 432, out: 0 },
  { n: '5', w: 640, floors: [[0, 320, 80], [320, 640, 0]], little: [120, 80], big: 520, bigWay: -1, hollow: [280, 80], stand: 348, rest: 320, out: 0 },
  { n: '7a', w: 640, floors: [[0, 480, 0], [564, 640, 0]], little: [40, 0], big: 440, hole: [480, 564], of: 'big', hollow: [600, 0], stand: 621, moss: 480, out: 0 },
  // (the moss ends at the hole: the work is done, so he comes on quicker. 90 px more moss gave a child 0.4 s more at the hole, and a quick hand over 4 s of standing)
  { n: '7', w: 724, floors: [[0, 480, 0], [564, 724, 0]], little: [40, 0], big: 440, hole: [480, 564], of: 'big', hollow: [604, 0], stand: 676, moss: 480, out: 0 },
];
/** the way into a room (px), and where each room's left end lies */
const IN = 160;
export const roomX = (i: number): number => CATCH_ROOMS.slice(0, i).reduce((x, r) => x + r.w + IN, IN);
/** `from`: he starts at that room's door (its place in CATCH_ROOMS) */
export function catchToyLayout(_s: Setting, from = 0): DirectLayout {
  const little = 52, big = 80, last = CATCH_ROOMS.length - 1, end = roomX(last) + CATCH_ROOMS[last].w;
  const inAt = (r: Room) => r.floors[0][2], floors: Array<{ x0: number; x1: number; y: number; style: 'moss_stone' }> = [], rollers: RollerRow[] = [];
  const lay = (x0: number, x1: number, up: number) => floors.push({ x0, x1, y: F - up, style: 'moss_stone' });
  for (const [i, r] of CATCH_ROOMS.entries()) {
    const X = roomX(i);
    // (in: level with the room before to its wall's far side, then with this one)
    lay(X - IN + (i ? 60 : 0), X, inAt(r));
    for (const [a, b, up] of r.floors) lay(X + a, X + b, up);
    if (r.hole) lay(X + r.hole[0], X + r.hole[1], -big);
    lay(X + r.w, X + r.w + 60, r.out);
    rollers.push({
      way: 1,
      stones: [{ id: 'little', x: X + r.little[0] - little / 2, floor: F - r.little[1], size: little, little: true }, ...(r.big === undefined ? [] : [{ id: 'big', x: X + r.big - big / 2, floor: F, size: big, ...(r.bigWay ? { way: r.bigWay } : {}) }])],
      holes: r.hole ? [{ x0: X + r.hole[0], x1: X + r.hole[1], top: F, foot: F + big, ...(r.of ? { of: r.of } : {}) }] : [],
      catch: { of: 'little', hollow: { x: X + r.hollow[0], floor: F - r.hollow[1] }, gate: { x: X + r.w, w: 26, h: 290, floor: F - r.out }, bounds: [X, X + r.w], ...(r.rest === undefined ? {} : { rest: [{ of: 'big', x: X + r.rest }] }), ...(r.moss ? { moss: [[X, X + r.moss] as const] } : {}) },
    });
  }
  lay(end + 60, end + 460, 0);
  return { width: end + 460, height: 1400, spawn: { x: roomX(from) - 60, floor: F - inAt(CATCH_ROOMS[from]) }, exit: { x: end + 260, floor: F }, gray: true, beats: [{ name: 'he shoves, and catches', x0: 0, x1: end + 460, floors, rollers }] };
}

export function leanToyLayout(_s: Setting): DirectLayout {
  const T = LEAN_ROW, up = F - T.ledge;
  return {
    width: T.width, height: T.height, spawn: { x: T.spawn, floor: up }, exit: { x: T.exit, floor: F }, gray: true,
    beats: [{
      name: 'he leans', x0: 0, x1: T.width,
      floors: [
        { x0: 0, x1: T.edge, y: up, style: 'moss_stone' },
        { x0: T.edge, x1: T.gap.x0, y: F, style: 'moss_stone' },
        { x0: T.gap.x0, x1: T.gap.x1, y: F + T.big.size, style: 'moss_stone' },
        { x0: T.gap.x1, x1: T.width, y: F, style: 'moss_stone' },
      ],
      rollers: [{
        way: 1,
        stones: [
          { id: 'little', x: T.little.x, floor: up, size: T.little.size, little: true, bed: { x: T.little.bed, floor: F } },
          { id: 'big', x: T.big.x, floor: F, size: T.big.size },
        ],
        holes: [{ x0: T.gap.x0, x1: T.gap.x1, top: F, foot: F + T.big.size, of: 'big' }],
        hollow: { x: T.hollow, of: 'little' },
        gate: { x: T.gate.x, w: T.gate.w, h: T.gate.h, floor: F },
      }],
    }],
  };
}
