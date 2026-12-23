/**
 * THE GOLEM'S HALLS, GRAY (7-9; hall.ts, pieces/hallPiece.ts): `window.__play('7-93')` or `?fixture=hall3`, DEV only; in no world's list. A toy HARNESS (generalitycheck.ts exempts
 * *Harness.ts): it names its ids. The rows are SCOUT-W7's page's (design/v2/w7-halls-page, b87c687f1), as DIRECT-54 plans them.
 *
 *   HALL 3   he comes in on the middle floor with the three at his heels. One piece, floor under it: it stands up with all four. The way out is over the way in
 *   HALL 6   four floors, three pieces: down with one, hand in hand; up again with the next; and down with the third, twice
 */
import { wide, type HallPlace, type HallRow } from '../hall.ts';
import type { DirectLayout, Setting } from './lay.ts';

export const HALL3_TOY = '7-93', HALL6_TOY = '7-92';
export const HALL3: HallRow = { floors: 3, cols: [[], [1]], solid: [[0, 0], [0, 1], [0, 2], [1, 2]], in: [-1, 1], out: [-1, 0], petal: ['up'] };
export const HALL6: HallRow = { floors: 4, cols: [[0], [1], [0]], solid: [[1, 2], [1, 3], [0, 2]], hands: ['R1', 'R2', 'R3'], in: [-1, 0], out: [1, 3], open: true, petal: ['down', 'up'], again: [[2, 1], [2, 2]] };
/** the hall's left wall and top floor in the toy; he starts this far outside its door; its passages */
export const PLACE = { x: 700, y: 760, before: 230, pass: [560, 420] } as const;
const P = PLACE;
export function hallToy(row: HallRow): DirectLayout {
  const place: HallPlace = { ...row, x: P.x, y: P.y, pass: P.pass }, W = wide(row), door = ([d, f]: readonly [number, number], far: number) => ({ x: d < 0 ? P.x - far : P.x + W + far, floor: P.y + f * 200 });
  return { width: P.x + W + 700, height: P.y + row.floors * 200 + 400, spawn: door(row.in, P.before), exit: door(row.out, 260), gray: 'night', beats: [{ name: 'the hall', x0: 0, x1: P.x + W + 700, floors: [], golemHalls: [place] }] };
}
export const hall3ToyLayout = (_s: Setting): DirectLayout => hallToy(HALL3);
export const hall6ToyLayout = (_s: Setting): DirectLayout => hallToy(HALL6);
/** the halls the page plays, in their order (toy/HallToyApp.tsx) */
export const HALL_TOYS: ReadonlyArray<{ id: string; name: string; lay: (s: Setting) => DirectLayout }> = [{ id: HALL3_TOY, name: 'Hall 3', lay: hall3ToyLayout }, { id: HALL6_TOY, name: 'Hall 6', lay: hall6ToyLayout }];
