/**
 * 7-9 "THE GOLEM'S HALL" (World 7; DIRECT-54's plan, reference/qa-reports/DIRECT-79/PLAN.md with the lead's rulings of 12-23), laid whole by DIRECT-59: seven halls and the brow.
 * One idea: HOLD HANDS. A piece of the great sleeper goes when all four are on it, Pokey and three stone sentries who walk where he was, a moment late. Air under it: it goes down and
 * feels for a hand. No hand: back up. Floor under it: it stands up. No heart is ever lost here: a wrong ride costs its own few seconds. The hardest level for the head, a gentle one for the thumb.
 *
 *   HALL 1   three on guard, awake. He walks past; their moss goes up, and they fall in behind him, late and in step. The door out wants all four
 *   HALL 2   an arm, then a foot: hands come out of the pillars. A hole he can hop and they can't
 *   HALL 3   one piece with floor under it: it stands up with all four. The way out is over the way in
 *   HALL 4   three in a row and one hand, on the far wall: the far one first
 *   HALL 6   down with one, hand in hand; up again with the next; down with the third, twice
 *   HALL 7   the door is right over his head, and the way up begins with going down
 *   HALL 8   six pieces: it begins like 6 the other way round, and then the old answer runs out. With the last ride he lies there hand in hand from wall to wall
 *   THE BROW the biggest piece of all lies across the hall and tips: he has to be level. Part by part he comes together, and opens his eyes (brow.ts). The level ends there, by itself
 *
 * (Hall 5 of the plan is out, ruled 12-23.) Nobody says a word till the end. Easy is the same halls; what is kinder there is the pieces' own (hall.ts, brow.ts). Not in the registry yet:
 * played as 7-59 (hallHarness.ts). `gray`: the hall and the golem are gray stand-ins till his stone is painted; the sentries are the real ones.
 */
import type { HallRow } from '../hall.ts';
import type { DirectLayout, Setting } from './lay.ts';

/** three on guard, awake, looking at the door he comes in by; he passes them, their moss goes up, and they fall in behind him, late and in step. The door out wants all four */
export const HALL1: HallRow = { floors: 1, cols: [[], [], [], []], solid: [[0, 0], [1, 0], [2, 0], [3, 0]], in: [-1, 0], out: [1, 0], big: true, four: true, guard: [400, 350, 300], petals: [[560, -138], [690, -138], [800, -138]] };
/** an arm, then a foot: hands come out of the pillars. Beyond the second a hole he can hop and they can't, with two petals over the far side: that is how he learns the line can be cut */
export const HALL2: HallRow = { floors: 3, cols: [[], [0], [1], []], solid: [[0, 0], [3, 2]], inner: [[1, -1, 1], [2, 1, 2]], part: [[3, 1, 96, 190]], in: [-1, 0], out: [1, 2], big: true, petal: ['down'], petals: [[790, 60], [830, 60]] };
/** three in a row and one hand, on the far wall: the far one first. Where one went down the floor shuts, and a stair behind the wall leads back up. No petal over the first: it is the wrong one */
export const HALL4: HallRow = { floors: 2, cols: [[0], [0], [0]], solid: [], hands: ['R1'], in: [-1, 0], out: [-1, 1], petal: ['down'], lid: true, stair: 1, order: [2, 1, 0] };
export const HALL3: HallRow = { floors: 3, cols: [[], [1]], solid: [[0, 0], [0, 1], [0, 2], [1, 2]], in: [-1, 1], out: [-1, 0], petal: ['up'] };
export const HALL6: HallRow = { floors: 4, cols: [[0], [1], [0]], solid: [[1, 2], [1, 3], [0, 2]], hands: ['R1', 'R2', 'R3'], in: [-1, 0], out: [1, 3], open: true, petal: ['down', 'up'], again: [[2, 1], [2, 2]] };
/** the way out is over his head, and the way up begins with going down */
export const HALL7: HallRow = { floors: 4, cols: [[1], [2], [1]], solid: [[0, 0], [1, 0], [0, 3], [1, 3], [2, 2]], in: [-1, 1], out: [-1, 0], open: true, petal: ['down', 'up'] };
/** six pieces: it begins like 6 the other way round, and then the old answer runs out; with the last ride he lies there hand in hand from wall to wall */
export const HALL8: HallRow = { floors: 4, cols: [[0, 2], [1, 3], [0, 2]], solid: [[1, 2]], hands: ['L1', 'L2', 'L3', 'R1', 'R3'], in: [1, 0], out: [1, 3], open: true, petal: ['down', 'up'], again: [[0, 1]] };
/** the hall's left wall and top floor ; he starts this far outside its door; its passages */
export const PLACE = { x: 700, y: 760, before: 230, pass: [560, 420] } as const;
/** hall by hall, a door apart: far enough that no hall is ever seen from the next (px) */
export const ROW = [HALL1, HALL2, HALL3, HALL4, HALL6, HALL7, HALL8] as const, APART = 2400;
export function build79(_s: Setting): DirectLayout {
  const P = PLACE, at = (k: number) => P.x + k * APART, n = ROW.length;
  return {
    width: at(n) + 1600, height: P.y + 2300, spawn: { x: P.x - P.before, floor: P.y }, exit: { x: at(n), floor: P.y }, gray: 'night', endsSelf: true,
    beats: [...ROW.map((r, k) => ({ name: `hall ${k + 1}`, x0: k ? at(k) - 700 : 0, x1: at(k) + APART - 700, floors: [], golemHalls: [{ ...r, x: at(k), y: P.y, pass: k ? [200, 200] as const : [P.pass[0], 200] as const }] })), { name: 'the brow', x0: at(n) - 700, x1: at(n) + 1600, floors: [], golemBrow: { x: at(n), y: P.y } }],
  };
}
