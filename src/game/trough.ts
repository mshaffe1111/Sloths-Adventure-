/**
 * trough — A CHANNEL IN THE AIR (World 6, ENG-W6A; the lead for 6-7, 12-23: "pools end in the air with no wall, and the bed of a raised pool lies on nothing"). `troughs` in a level's
 * beat (direct/lay.ts): two walls, a floor and clear water in it, all from one row, in old planks, standing on lashed posts down to the ground. What hangs into it or stands in it is the
 * level's to lay, like any floor. A floor and walls like any other to him. Drawing: troughArt.ts, run by pieces/troughPiece.ts. Pure. No stage id, world number or x of its own.
 */
import type { OpenWaterRow } from './openWater.ts';
import type { StiltDecor } from './w6StiltArt.ts';
import type { Platform } from './types.ts';

export interface TroughRow { /** the water, wall to wall */ x0: number; x1: number; /** the rim he climbs out over: the walls' top */ y: number }
export const TROUGH = { /** a wall, and the floor, this thick */ thick: 30, /** the rim to the floor he swims over */ deep: 200, /** the water this far under the rim */ low: 16, /** its posts stand this far apart at the most, and this far in from its ends */ post: 300, in: 46,
  /** the narrowest there is a picture for */ least: 260 } as const;

/** its two walls and its floor (direct/lay.ts Floor) */
export function troughFloors(t: TroughRow): Array<{ x0: number; x1: number; y: number; thin: number; trough: true }> {
  const all = TROUGH.deep + TROUGH.thick, wall = (x0: number) => ({ x0, x1: x0 + TROUGH.thick, y: t.y, thin: all, trough: true as const });
  return [wall(t.x0 - TROUGH.thick), { x0: t.x0, x1: t.x1, y: t.y + TROUGH.deep, thin: TROUGH.thick, trough: true }, wall(t.x1)];
}
export const troughWater = (t: TroughRow): OpenWaterRow => ({ kind: 'clear', x0: t.x0, x1: t.x1, y: t.y + TROUGH.low, bed: t.y + TROUGH.deep, trough: true });
/** the posts under it, each down to the first ground under it, `foot` the world's; two and two are braced */
export function troughPosts(t: TroughRow, platforms: readonly Platform[], foot: number): StiltDecor[] {
  const a = t.x0 + TROUGH.in, b = t.x1 - TROUGH.in, n = Math.max(1, Math.ceil((b - a) / TROUGH.post)), top = t.y + TROUGH.deep + TROUGH.thick - 6, out: StiltDecor[] = [], feet: number[] = [];
  for (let k = 0; k <= n; k++) {
    const x = a + ((b - a) * k) / n, down = Math.min(foot, ...platforms.filter((q) => q.type === 'solid' && !q.mud && !q.broken && q.height >= 50 && x >= q.x && x <= q.x + q.width && q.y > top - 4).map((q) => q.y));
    feet.push(down);
    if (k % 2 && Math.min(down, feet[k - 1]) - top > 110) { const x1 = a + ((b - a) * (k - 1)) / n; out.push({ n: 'brace', x, b: top + 12, w: 15, to: [x1, Math.min(top + 200, feet[k - 1], down) - 14] }); }
    out.push({ n: 'stilt', x, b: top, foot: down + 8, w: 26, v: (k % 2) as 0 | 1 });
  }
  return out;
}
/** what is wrong with a row, in words; null: nothing (direct/lay.ts throws it) */
export function troughFault(t: TroughRow, all: readonly TroughRow[]): string | null {
  if (t.x1 - t.x0 < TROUGH.least) return `a trough ${Math.round(t.x1 - t.x0)} px long: ${TROUGH.least} or more`;
  const q = all.find((o) => o !== t && o.x0 - TROUGH.thick < t.x1 + TROUGH.thick && o.x1 + TROUGH.thick > t.x0 - TROUGH.thick && Math.abs(o.y - t.y) < TROUGH.deep + TROUGH.thick);
  return q ? `the trough at x ${t.x0} and the one at x ${q.x0} lie in one another` : null;
}
