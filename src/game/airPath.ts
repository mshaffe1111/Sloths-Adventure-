/**
 * Is there air for him to get from a take-off to a landing? (ENG-SPIRE3: the level check's leaps off a climbing vine and its drops off a
 * ledge tested no wall between: on 4-9 it credited a pocket under a ring's ledge, closed by a full-height wall on one side and a buttress
 * on the other, by a leap off a vine through the wall and by drops through the ledge over it.)
 *
 * A necessary condition only, never a flight: it refuses a way on only when no path of air joins the two, so it can never take away a
 * way the game has. The air is cut in rows of his feet's height, from the highest any take-off from there rises (`rise`) down to the
 * lowest of the take-off and the landing. In a row:
 *  - a wall (a solid 50 px tall or more, engine.ts "Solid ground blocks") stops his body wherever its body and his overlap: from its top
 *    down (on its top exactly he stands on it);
 *  - he is never further from the take-off than the furthest any of his moves carries him to that height (`reach(dy)`, dy = take-off
 *    height minus the row's, the check's own reach functions): that bounds the air to the ways a real flight could go.
 * Between rows he may rise through anything that is not a wall (a ledge is passed from under it, engine.ts lands him only falling), and
 * he falls past a row's ledge only beside it: a ledge's top under him catches him (the take-off's own piece too). Nothing that moves,
 * crumbles or bounces is counted as a lid (the check counts it neither way: always the generous side).
 */
import type { Platform } from './types.ts';
import { blockBeside } from './physics.ts';

/** a take-off: he stands anywhere on x0..x1 at y0 (a ledge), or holds a climb at x0..x1 anywhere from y0 down to y1 (a vine) */
export interface AirStart { x0: number; x1: number; y0: number; y1: number }

export interface AirWorld {
  /** solid pieces 50 px tall or more that stand where they are: walls to him beside them */
  walls: readonly Platform[];
  /** pieces that stand where they are and hold him when he falls onto their tops (solid ones of any height) */
  lids: readonly Platform[];
  /** his body's half width and height, and how far past a piece's end his middle may be and still land on it */
  half: number;
  land: number;
  height: number;
  /** the strip he is kept inside */
  lo: number;
  hi: number;
}

const ROW = 16;
const NONE: readonly Platform[] = [];

/** the furthest he gets from the take-off at a height dy over it (negative: under it), -1: never that high */
export type ReachAt = (dy: number) => number;

/**
 * Every landing a take-off has air to (`from`; `rise`: how far over the take-off's top, y0, his feet go; `reach`: how far from the take-off
 * he can be at each height), flooded once down to `bottom`: the answer for a piece is whether he can come onto its top from the air (or
 * along its own height). A piece whose top is under `bottom` is not answered (false); ask again with a deeper bottom.
 */
export function airFrom(from: AirStart, world: AirWorld, rise: number, reach: ReachAt, bottom: number, pieces: readonly Platform[]): (p: Platform) => boolean {
  const top = from.y0 - rise;
  bottom = Math.max(bottom, from.y1);
  const far = Math.max(reach(0), reach(from.y0 - bottom), 0);
  const X0 = Math.max(world.lo, from.x0 - far);
  const X1 = Math.min(world.hi, from.x1 + far);
  if (X1 <= X0) return () => false;
  // (a climb's own body already inside a wall is no wall to him: the engine stops him only coming at a face from outside it, engine.ts
  // fromLeft / fromRight, so he leaves a vine on a trunk at any height)
  const climb = from.y1 > from.y0;
  const walls = world.walls.filter((c) => c.x < X1 + world.half && c.x + c.width > X0 - world.half && c.y < bottom && c.y + c.height > top - world.height
    && !(climb && c.x < from.x1 && c.x + c.width > from.x0 && c.y < from.y1 && c.y + c.height > from.y0 - world.height));
  const lids = world.lids.filter((p) => p.x < X1 && p.x + p.width > X0 && p.y >= top && p.y <= bottom);
  // the rows: a step apart, and every top that matters exactly (the take-off's, each piece's, each lid's and wall's)
  const ys = new Set<number>([from.y0, from.y1]);
  for (let y = top; y < bottom; y += ROW) ys.add(Math.round(y));
  for (const p of pieces) if (p.x < X1 && p.x + p.width > X0) ys.add(p.y);
  const lidAt = new Map<number, Platform[]>();
  for (const p of lids) {
    ys.add(p.y);
    const at = lidAt.get(p.y);
    if (at) at.push(p); else lidAt.set(p.y, [p]);
  }
  for (const c of walls) ys.add(c.y);
  const rows = [...ys].filter((y) => y >= top && y <= bottom).sort((a, b) => a - b);
  const rowOf = new Map(rows.map((y, k) => [y, k]));
  // each row's free spans: the window (on the climb's own rows at least the climb) less the walls beside him there (from a wall's top
  // down; on its top exactly he stands on it)
  const free: Array<Array<[number, number]>> = rows.map((y) => {
    const r = Math.max(reach(from.y0 - y), y >= from.y0 && y <= from.y1 ? 0 : -1);
    if (r < 0) return [];
    let spans: Array<[number, number]> = [[Math.max(X0, from.x0 - r), Math.min(X1, from.x1 + r)]];
    if (!(spans[0][1] > spans[0][0])) return [];
    for (const c of walls) {
      if (!(y > c.y && blockBeside(y, world.height, c))) continue;
      spans = cut(spans, c.x - world.half, c.x + c.width + world.half);
      if (!spans.length) break;
    }
    return spans;
  });
  const reached = rows.map((_, k) => new Uint8Array(free[k].length));
  // (where he comes down into each row from the one over it: the air he falls through there, before that row's own tops catch him)
  const comes: Array<Array<[number, number]>> = rows.map(() => []);
  const queue: Array<[number, number]> = [];
  const visit = (k: number, i: number) => { if (!reached[k][i]) { reached[k][i] = 1; queue.push([k, i]); } };
  // start: the spans of every take-off row that hold the take-off's own x
  for (let k = 0; k < rows.length; k++) {
    if (rows[k] < from.y0 || rows[k] > from.y1) continue;
    free[k].forEach((s, i) => { if (s[0] < from.x1 && s[1] > from.x0) visit(k, i); });
  }
  while (queue.length) {
    const [k, i] = queue.pop()!;
    const s = free[k][i];
    // up: through anything but a wall
    if (k > 0) free[k - 1].forEach((t, j) => { if (t[0] < s[1] && t[1] > s[0]) visit(k - 1, j); });
    // down: not through a top he stands on (a lid at this row's height); a lid whose top is the next row's catches him there
    if (k + 1 < rows.length) {
      const y0 = rows[k], y1 = rows[k + 1];
      free[k + 1].forEach((t, j) => {
        let open: Array<[number, number]> = [[Math.max(s[0], t[0]), Math.min(s[1], t[1])]];
        if (!(open[0][1] > open[0][0])) return;
        // (rows hold every lid's top exactly, so the next row's lids are the only ones between the two)
        for (const p of lidAt.get(y0) ?? NONE) { open = cut(open, p.x, p.x + p.width); if (!open.length) return; }
        comes[k + 1].push(...open);
        for (const p of lidAt.get(y1) ?? NONE) { open = cut(open, p.x, p.x + p.width); if (!open.length) return; }
        visit(k + 1, j);
      });
    }
  }
  return (p: Platform): boolean => {
    const k = rowOf.get(p.y);
    if (k === undefined) return false;
    // (he lands on it with any of his body over it, and a foot that misses its edge by a little lands too: engine.ts, LAND_HALF)
    const x0 = p.x - world.land, x1 = p.x + p.width + world.land;
    if (comes[k].some(([a, b]) => a < x1 && b > x0)) return true;
    return free[k].some((s, i) => reached[k][i] && s[0] < x1 && s[1] > x0);
  };
}

/**
 * is there room for him to stand anywhere on top of `p` (his height clear over some part of it: no wall's body there, no other top within
 * his height over it)? A piece with none (a pit's lip laid under the ground's end, a log inside a bank) is buried: no air reaches it,
 * and whether it is stood on is not this file's question (the level check keeps what it said of it before).
 */
export function roomOn(p: Platform, world: AirWorld): boolean {
  let open: Array<[number, number]> = [[p.x, p.x + p.width]];
  for (const c of world.walls) {
    if (c === p || !(p.y > c.y && blockBeside(p.y, world.height, c))) continue;
    open = cut(open, c.x - world.half, c.x + c.width + world.half);
    if (!open.length) return false;
  }
  for (const q of world.lids) {
    if (q === p || !(q.y < p.y && q.y > p.y - world.height)) continue;
    open = cut(open, q.x, q.x + q.width);
    if (!open.length) return false;
  }
  return true;
}

/** spans less x0..x1 */
function cut(spans: Array<[number, number]>, x0: number, x1: number): Array<[number, number]> {
  const next: Array<[number, number]> = [];
  for (const [s0, s1] of spans) {
    if (x1 <= s0 || x0 >= s1) { next.push([s0, s1]); continue; }
    if (x0 > s0) next.push([s0, x0]);
    if (x1 < s1) next.push([x1, s1]);
  }
  return next;
}
