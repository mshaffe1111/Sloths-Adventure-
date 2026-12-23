/**
 * THE HEAD, 7-4's heart as a gray toy (ENG-W7HEAD; headRoll.ts, pieces/headPiece.ts, direct/lay.ts Beat.heads): `window.__play('7-94')` or `?fixture=head`, DEV only; in no
 * world's list. A toy HARNESS (generalitycheck.ts exempts *Harness.ts): it names its id. What all three ideas for 7-4 share: he lands on it asleep, eleven floors down, four
 * bars to hop, lamps along each open way. (The door stands further right than the ride ever swings: the engine ends the run just past it.)
 */
import type { DirectLayout, Floor, Setting } from './lay.ts';
import { HEAD, type HeadFloor, type HeadRow } from '../headRoll.ts';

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
