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
import { build79, HALL1, HALL2, HALL3, HALL4, HALL6, HALL7, HALL8, PLACE } from './level79.ts';

export { HALL1, HALL2, HALL3, HALL4, HALL6, HALL7, HALL8, PLACE };

export const HALL3_TOY = '7-63', HALL6_TOY = '7-66', HALL7_TOY = '7-67', HALL8_TOY = '7-68', HALL1_TOY = '7-61', HALL2_TOY = '7-62', HALL4_TOY = '7-64', HALLS_TOY = '7-60', BROW_TOY = '7-69';
/** the whole level, 7-9, by an id of its own till it is in the registry */
export const LEVEL_79_TOY = '7-59';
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
/** ALL OF IT, as the level lays it (level79.ts) */
export const hallsToyLayout = (s: Setting): DirectLayout => build79(s);
/** the halls the page plays, in their order (toy/HallToyApp.tsx) */
export const HALL_TOYS: ReadonlyArray<{ id: string; name: string; lay: (s: Setting) => DirectLayout }> = [{ id: LEVEL_79_TOY, name: 'All', lay: build79 }, { id: HALL1_TOY, name: 'Hall 1', lay: hall1ToyLayout }, { id: HALL2_TOY, name: 'Hall 2', lay: hall2ToyLayout }, { id: HALL3_TOY, name: 'Hall 3', lay: hall3ToyLayout }, { id: HALL4_TOY, name: 'Hall 4', lay: hall4ToyLayout }, { id: HALL6_TOY, name: 'Hall 6', lay: hall6ToyLayout }, { id: HALL7_TOY, name: 'Hall 7', lay: hall7ToyLayout }, { id: HALL8_TOY, name: 'Hall 8', lay: hall8ToyLayout }, { id: BROW_TOY, name: 'The brow', lay: browToyLayout }];
