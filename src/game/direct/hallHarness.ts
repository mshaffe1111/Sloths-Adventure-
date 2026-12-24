/**
 * THE GOLEM'S HALLS, GRAY (7-9; hall.ts, pieces/hallPiece.ts): `window.__play('7-60')` or `?fixture=halls`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts
 * *Harness.ts): it names its ids. The rows are SCOUT-W7's page's (design/v2/w7-halls-page, b87c687f1), as DIRECT-54 plans them.
 *
 *   HALL 3   he comes in on the middle floor with the three at his heels. One piece, floor under it: it stands up with all four. The way out is over the way in
 *   HALL 6   four floors, three pieces: down with one, hand in hand; up again with the next; and down with the third, twice
 *   HALLS 7, 8  the rows say it
 */
import { wide, type HallPlace, type HallRow } from '../hall.ts';
import type { DirectLayout, Setting } from './lay.ts';

export const HALL3_TOY = '7-63', HALL6_TOY = '7-66', HALL7_TOY = '7-67', HALL8_TOY = '7-68', HALL1_TOY = '7-61', HALL2_TOY = '7-62', HALL4_TOY = '7-64', HALLS_TOY = '7-60', BROW_TOY = '7-69';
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
/** the hall's left wall and top floor in the toy; he starts this far outside its door; its passages */
export const PLACE = { x: 700, y: 760, before: 230, pass: [560, 420] } as const;
const P = PLACE;
export function hallToy(row: HallRow): DirectLayout {
  const place: HallPlace = { ...row, x: P.x, y: P.y, pass: P.pass }, W = wide(row), door = ([d, f]: readonly [number, number], far: number) => ({ x: d < 0 ? P.x - far : P.x + W + far, floor: P.y + f * 200 });
  return { width: P.x + W + 700, height: P.y + row.floors * 200 + 400, spawn: door(row.in, P.before), exit: door(row.out, row.four ? 190 : 30), gray: 'night', beats: [{ name: 'the hall', x0: 0, x1: P.x + W + 700, floors: [], golemHalls: [place] }] };
}
export const hall3ToyLayout = (_s: Setting): DirectLayout => hallToy(HALL3);
export const hall7ToyLayout = (_s: Setting): DirectLayout => hallToy(HALL7);
export const hall8ToyLayout = (_s: Setting): DirectLayout => hallToy(HALL8);
export const hall6ToyLayout = (_s: Setting): DirectLayout => hallToy(HALL6);
export const hall1ToyLayout = (_s: Setting): DirectLayout => hallToy(HALL1);
export const hall2ToyLayout = (_s: Setting): DirectLayout => hallToy(HALL2);
export const hall4ToyLayout = (_s: Setting): DirectLayout => hallToy(HALL4);
/** THE BROW, alone: he stands on the ledge before it */
export const browToyLayout = (_s: Setting): DirectLayout => ({ width: 2400, height: 3300, spawn: { x: 915, floor: 1000 }, exit: { x: 1200, floor: 1000 }, gray: 'night', endsSelf: true, beats: [{ name: 'the brow', x0: 0, x1: 2400, floors: [], golemBrow: { x: 1200, y: 1000 } }] });
/** ALL OF IT, one after the other: through each door into the next, and the brow */
export const ROW = [HALL1, HALL2, HALL3, HALL4, HALL6, HALL7, HALL8] as const, APART = 2400;
export function hallsToyLayout(_s: Setting): DirectLayout {
  const at = (k: number) => P.x + k * APART, n = ROW.length;
  return {
    width: at(n) + 1600, height: P.y + 2300, spawn: { x: P.x - P.before, floor: P.y }, exit: { x: at(n), floor: P.y }, gray: 'night', endsSelf: true,
    beats: [...ROW.map((r, k) => ({ name: `hall ${k + 1}`, x0: k ? at(k) - 700 : 0, x1: at(k) + APART - 700, floors: [], golemHalls: [{ ...r, x: at(k), y: P.y, pass: k ? [200, 200] as const : [P.pass[0], 200] as const }] })), { name: 'the brow', x0: at(n) - 700, x1: at(n) + 1600, floors: [], golemBrow: { x: at(n), y: P.y } }],
  };
}
/** the halls the page plays, in their order (toy/HallToyApp.tsx) */
export const HALL_TOYS: ReadonlyArray<{ id: string; name: string; lay: (s: Setting) => DirectLayout }> = [{ id: HALLS_TOY, name: 'All', lay: hallsToyLayout }, { id: HALL1_TOY, name: 'Hall 1', lay: hall1ToyLayout }, { id: HALL2_TOY, name: 'Hall 2', lay: hall2ToyLayout }, { id: HALL3_TOY, name: 'Hall 3', lay: hall3ToyLayout }, { id: HALL4_TOY, name: 'Hall 4', lay: hall4ToyLayout }, { id: HALL6_TOY, name: 'Hall 6', lay: hall6ToyLayout }, { id: HALL7_TOY, name: 'Hall 7', lay: hall7ToyLayout }, { id: HALL8_TOY, name: 'Hall 8', lay: hall8ToyLayout }, { id: BROW_TOY, name: 'The brow', lay: browToyLayout }];
