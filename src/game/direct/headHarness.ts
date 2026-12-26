/**
 * THE HEAD, 7-4's heart as a gray toy (ENG-W7HEAD; headRoll.ts, pieces/headPiece.ts, direct/lay.ts Beat.heads): `window.__play('7-94')` or `?fixture=head`, DEV only; in no
 * world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. What all three ideas for 7-4 share: he lands on it asleep, eleven floors down, four
 * bars to hop, lamps along each open way. (The door stands further right than the ride ever swings: the engine ends the run just past it.)
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { HEAD, shutOf, TWO, type HeadFloor, type HeadRow } from '../headRoll.ts';

export const HEAD_TOY = '7-94';
const Y0 = 620, X0 = 1000, H = 345;
/** which end of each floor is open, and where a bar hangs (DIRECT-52's page, its first ones) */
const WAYS: ReadonlyArray<readonly [1 | -1, number?]> = [[1], [1], [-1], [-1], [1, 170], [-1], [1], [1, 150], [-1, 180], [-1], [1, 160]];
export const HEAD_ROW: HeadRow = (() => {
  const path: HeadFloor[] = []; let x = X0;
  WAYS.forEach(([way, bar], k) => { path.push({ x, y: Y0 + k * H, way, ...(bar ? { bar } : {}) }); x += way * (HEAD.open + HEAD.past); });
  return { shut: true, path, end: { x, y: Y0 + WAYS.length * H } };
})();
/** `roll`: how fast it goes (7-4's three rides: 150, 170, 190) */
export function headToyLayout(_s: Setting, roll?: number): DirectLayout {
  const { path, end } = HEAD_ROW, style = 'moss_stone' as const, W = 2400, tall = end.y + 420;
  const floors: Floor[] = path.map((f) => { const a = f.x - f.way * (HEAD.shut + HEAD.r + 30), b = f.x + f.way * (HEAD.open - 6); return { x0: Math.min(a, b), x1: Math.max(a, b), y: f.y, thin: HEAD.slab, style }; });
  return {
    width: W, height: tall, spawn: { x: X0 - 100, floor: Y0 - 190 }, exit: { x: Math.max(...path.map((f) => f.x)) + HEAD.open + 260, floor: end.y }, gray: true,
    beats: [{ name: 'the ride', x0: 0, x1: W, floors: [{ x0: X0 - 304, x1: X0 - 274, y: Y0 - 620, thin: 620 + HEAD.slab, style }, { x0: X0 - 150, x1: X0 - 62, y: Y0 - 190, thin: 26, style }, ...floors, { x0: 0, x1: W, y: end.y, thin: 420, style }], heads: [{ ...HEAD_ROW, ...(roll ? { roll } : {}) }] }],
  };
}

/**
 * THE TWO OF THEM (Matt's pick for 7-4, "Two heads, one sloth"; SCOUT-W7's page), two gray toys:
 *   `window.__play('7-41')` or `?fixture=heads`       the ride with both: he starts on one, floor 3 is the meeting, floor 6 has a wall for the one before him, floor 9 is the landing with the two beds
 *   `window.__play('7-42')` or `?fixture=heads-hard`  the hard place alone: both on the move, and the face that wants both beds at the same time
 */
export const HEADS_TOY = '7-41', HEADS_HARD = '7-42';
type Down = { way: 1 | -1; bar?: number; roll?: number; land?: { beds: readonly [number, number]; rest: number; eyes?: true } };
/** a path straight down from (x, y): each floor's landing under the one before's open end; a landing's beds and middle from where they come down on it (px) */
function pathOf(x: number, y: number, rows: readonly Down[]): Pick<HeadRow, 'path' | 'end'> {
  const path: HeadFloor[] = []; rows.forEach((r, k) => { path.push({ x, y: y + k * H, way: r.way, ...(r.bar ? { bar: r.bar } : {}), ...(r.roll ? { roll: r.roll } : {}), ...(r.land ? { land: { ...r.land, beds: [x + r.land.beds[0], x + r.land.beds[1]], rest: x + r.land.rest } } : {}) }); x += r.land ? r.land.rest : r.way * (HEAD.open + HEAD.past); });
  return { path, end: { x, y: y + rows.length * H } };
}
export const HEADS_ROW: HeadRow = (() => {
  const q = pathOf(1700, Y0, [{ way: 1 }, { way: 1 }, { way: -1 }, { way: -1 }, { way: -1, bar: 170 }, { way: 1 }, { way: -1 }, { way: 1 }, { way: 1, land: { beds: [-250, 250], rest: 0 } }]);
  return { ...q, shut: true, hollow: q.path[0].x - 190, second: { k: 2, at: 150 }, homes: [q.end.x - 330, q.end.x + 330] };
})();
/** `even`: both beds as far from the middle they come down in: "both at the same time", without "who goes first" (the lead's second choice) */
export const hardRow = (even = false, open?: readonly [number, number]): HeadRow => {
  const q = pathOf(1500, Y0, [{ way: 1, roll: 190 }, { way: 1, bar: 180 }, { way: 1 }, { way: 1, land: even ? { beds: [-280, 280], rest: 0, eyes: true } : { beds: [-420, 140], rest: -210, eyes: true } }]);
  if (open) q.path[3].land!.open = open;
  return { ...q, shut: true, second: { k: 0, at: 150 }, homes: [q.end.x - 330, q.end.x + 330] };
};
/** the floors, the holes and the vines a row of heads needs */
export function headsLayout(row: HeadRow, flags: readonly number[]): DirectLayout {
  const { path, end } = row, style = 'moss_stone' as const, X = path.map((f) => f.x), x0 = path[0].x, W = Math.max(...X, end.x + 500) + 700, tall = end.y + 420, floors: Floor[] = [], climbs: Array<{ x: number; top: number; bottom: number }> = [];
  // (a wall from floor to floor; on the side the floor over it opens to, higher than he leaps from up there)
  const wall = (x: number, k: number, s: number) => { const o = path[k - 1], top = o.way === s ? o.y - 250 : o.y + HEAD.slab; floors.push({ x0: x - 15, x1: x + 15, y: top, thin: path[k].y - top + HEAD.slab, style }); };
  path.forEach((f, k) => {
    const n = path[k + 1] ?? end;
    if (f.land) { const lo = Math.min(...f.land.beds) - 94, hi = Math.max(...f.land.beds) + 94, h = TWO.hole / 2; floors.push({ x0: lo, x1: f.land.rest - h, y: f.y, thin: HEAD.slab, style }, { x0: f.land.rest + h, x1: hi, y: f.y, thin: HEAD.slab, style }); wall(lo - 15, k, -1); wall(hi + 15, k, 1); return; }
    const a = f.x - f.way * (shutOf(f) + HEAD.r + 30), b = f.x + f.way * (HEAD.open - 6); floors.push({ x0: Math.min(a, b), x1: Math.max(a, b), y: f.y, thin: HEAD.slab, style }); if (k) wall(a - f.way * 15, k, -f.way); climbs.push({ x: f.x + f.way * (HEAD.open + 16), top: f.y, bottom: n.y - 20 });
  });
  return {
    width: W, height: tall, spawn: { x: x0 - 100, floor: Y0 - 190 }, exit: { x: W - 160, floor: end.y }, gray: true,
    beats: [{ name: 'the two of them', x0: 0, x1: W, floors: [{ x0: x0 - 304, x1: x0 - 274, y: Y0 - 620, thin: 620 + HEAD.slab, style }, { x0: x0 - 150, x1: x0 - 62, y: Y0 - 190, thin: 26, style }, ...floors, { x0: 0, x1: W, y: end.y, thin: 420, style }], climbs, flags: flags.map((k) => ({ x: path[k].x, floor: path[k].y })), heads: [row] }],
  };
}
export const headsToyLayout = (_s: Setting): DirectLayout => headsLayout(HEADS_ROW, [8]);
export const headsHardLayout = (_s: Setting, even = false, open?: readonly [number, number]): DirectLayout => headsLayout(hardRow(even, open), [2]);
/** 7-4's own floors 1 to 13 (DIRECT-58's table, 12-23), for a count: the meeting on the fourth; from the seventh on a wall for the one in front. `shut7`: how near the closed end of the seventh stands */
export const houseRow = (shut7?: number): HeadRow => {
  const q = pathOf(1700, Y0, [{ way: 1 }, { way: -1 }, { way: 1 }, { way: 1 }, { way: 1, bar: 170 }, { way: 1 }, { way: -1 }, { way: 1, bar: 160 }, { way: -1 }, { way: 1 }, { way: -1, bar: 170 }, { way: 1, bar: 150 }, { way: 1, land: { beds: [-250, 250], rest: 0 } }]);
  if (shut7) q.path[6].shut = shut7;
  return { ...q, shut: true, second: { k: 3, at: 150 }, homes: [q.end.x - 330, q.end.x + 330] };
};
export const headsHouseLayout = (_s: Setting, shut7?: number): DirectLayout => headsLayout(houseRow(shut7), [12]);
