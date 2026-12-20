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
/** a landing: the top of a piece, x0..x1 at y */
export interface AirLand { x0: number; x1: number; y: number }

export interface AirWorld {
  /** solid pieces 50 px tall or more that stand where they are: walls to him beside them */
  walls: readonly Platform[];
  /** pieces that stand where they are and hold him when he falls onto their tops (solid ones of any height) */
  lids: readonly Platform[];
  /** his body's half width and height */
  half: number;
  height: number;
  /** the strip he is kept inside */
  lo: number;
  hi: number;
}

const ROW = 8;

/** the furthest he gets from the take-off at a height dy over it (negative: under it), -1: never that high */
export type ReachAt = (dy: number) => number;

/**
 * does some path of air join `from` to the top of `to` (the piece `land`, never a lid to itself)? `rise` is how far over the take-off's
 * top (y0) his feet can go; `reach` bounds how far from the take-off he can be at each height.
 */
export function airJoins(from: AirStart, to: AirLand, land: Platform | undefined, world: AirWorld, rise: number, reach: ReachAt): boolean {
  const top = from.y0 - rise;
  const bottom = Math.max(from.y1, to.y);
  // (the widest window any row allows bounds the box; a row's own window narrows it)
  const far = Math.max(reach(0), reach(from.y0 - bottom), reach(from.y0 - to.y), 0);
  const X0 = Math.max(world.lo, Math.min(from.x0, to.x0) - far);
  const X1 = Math.min(world.hi, Math.max(from.x1, to.x1) + far);
  if (X1 <= X0) return false;
  // (a climb's own body already inside a wall is no wall to him: the engine stops him only coming at a face from outside it, engine.ts
  // fromLeft / fromRight, so he leaves a vine on a trunk at any height)
  const climb = from.y1 > from.y0;
  const walls = world.walls.filter((c) => c !== land && c.x < X1 + world.half && c.x + c.width > X0 - world.half && c.y < bottom && c.y + c.height > top - world.height
    && !(climb && c.x < from.x1 && c.x + c.width > from.x0 && c.y < from.y1 && c.y + c.height > from.y0 - world.height));
  const lids = world.lids.filter((p) => p !== land && p.x < X1 && p.x + p.width > X0 && p.y >= top && p.y <= bottom);
  // the rows: a step apart, and every top that matters exactly (the take-off's, the landing's, each lid's and wall's)
  const ys = new Set<number>([from.y0, from.y1, to.y]);
  for (let y = top; y < bottom; y += ROW) ys.add(Math.round(y));
  for (const p of lids) ys.add(p.y);
  for (const c of walls) if (c.y >= top && c.y <= bottom) ys.add(c.y);
  const rows = [...ys].filter((y) => y >= top && y <= bottom).sort((a, b) => a - b);
  // each row's free spans: the window (on the climb's own rows at least the climb) less the walls beside him there (from a wall's top
  // down; on its top exactly he stands on it)
  const free: Array<Array<[number, number]>> = rows.map((y) => {
    const r = Math.max(reach(from.y0 - y), y >= from.y0 && y <= from.y1 ? 0 : -1);
    if (r < 0) return [];
    let spans: Array<[number, number]> = [[Math.max(X0, from.x0 - r), Math.min(X1, from.x1 + r)]];
    if (!(spans[0][1] > spans[0][0])) return [];
    for (const c of walls) {
      if (!(y > c.y && blockBeside(y, world.height, c))) continue;
      const a = c.x - world.half, b = c.x + c.width + world.half;
      const next: Array<[number, number]> = [];
      for (const [s0, s1] of spans) {
        if (b <= s0 || a >= s1) { next.push([s0, s1]); continue; }
        if (a > s0) next.push([s0, a]);
        if (b < s1) next.push([b, s1]);
      }
      spans = next;
      if (!spans.length) break;
    }
    return spans;
  });
  const idx = (k: number, i: number) => k * 4096 + i;
  const seen = new Set<number>();
  const queue: Array<[number, number]> = [];
  const landK = rows.indexOf(to.y);
  const hits = (k: number, s: [number, number]) => k === landK && s[0] < to.x1 && s[1] > to.x0;
  // start: the spans of every take-off row that hold the take-off's own x
  for (let k = 0; k < rows.length; k++) {
    if (rows[k] < from.y0 || rows[k] > from.y1) continue;
    free[k].forEach((s, i) => {
      if (s[0] < from.x1 && s[1] > from.x0 && !seen.has(idx(k, i))) { seen.add(idx(k, i)); queue.push([k, i]); }
    });
  }
  // (a span that lies over the landing and is joined to the take-off in its own row: he walks or hops along it)
  while (queue.length) {
    const [k, i] = queue.pop()!;
    const s = free[k][i];
    if (hits(k, s)) return true;
    // up: through anything but a wall
    if (k > 0) free[k - 1].forEach((t, j) => {
      if (t[0] < s[1] && t[1] > s[0] && !seen.has(idx(k - 1, j))) { seen.add(idx(k - 1, j)); queue.push([k - 1, j]); }
    });
    // down: beside every lid whose top lies between the two rows (it catches him over its top)
    if (k + 1 < rows.length) {
      const y0 = rows[k], y1 = rows[k + 1];
      const caught = lids.filter((p) => p.y >= y0 && p.y <= y1);
      free[k + 1].forEach((t, j) => {
        if (seen.has(idx(k + 1, j))) return;
        let open: Array<[number, number]> = [[Math.max(s[0], t[0]), Math.min(s[1], t[1])]];
        if (!(open[0][1] > open[0][0])) return;
        for (const p of caught) {
          const next: Array<[number, number]> = [];
          for (const [o0, o1] of open) {
            if (p.x + p.width <= o0 || p.x >= o1) { next.push([o0, o1]); continue; }
            if (p.x > o0) next.push([o0, p.x]);
            if (p.x + p.width < o1) next.push([p.x + p.width, o1]);
          }
          open = next;
          if (!open.length) return;
        }
        seen.add(idx(k + 1, j));
        queue.push([k + 1, j]);
      });
    }
  }
  return false;
}
