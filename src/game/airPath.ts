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
  /** the walls, lids and pieces by x (airWorld): a question about one strip of the stage looks only at what lies in it. Unset: every
   *  piece is looked at, the same answers */
  near?: { walls: Near<Platform>; lids: Near<Platform>; pieces: Near<Platform> };
}

const ROW = 16;
const NONE: readonly Platform[] = [];

/**
 * Items by x (ENG-AIRFAST: the air test looked at every wall, lid and piece of the stage on every flood and every room question; a stage
 * has hundreds, a flood's strip a dozen). `find(x0, x1)` gives every item whose x span meets x0..x1 (and perhaps a few beside it), in the
 * items' own order: a caller that tests each one as before gets the same answer as when it tested them all.
 */
export class Near<T extends { x: number; width: number }> {
  private readonly cells = new Map<number, number[]>();
  /** items laid too wide (or oddly) for the cells: always handed out */
  private readonly wide: number[] = [];
  private readonly stamp: Uint32Array;
  private turn = 0;
  constructor(readonly items: readonly T[]) {
    this.stamp = new Uint32Array(items.length);
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const c0 = Math.floor(it.x / CELL), c1 = Math.floor((it.x + it.width) / CELL);
      if (!(c1 >= c0) || c1 - c0 > 64 || !Number.isFinite(c0) || !Number.isFinite(c1)) { this.wide.push(i); continue; }
      for (let c = c0; c <= c1; c++) {
        const at = this.cells.get(c);
        if (at) at.push(i); else this.cells.set(c, [i]);
      }
    }
  }
  find(x0: number, x1: number): T[] {
    const c0 = Math.floor(x0 / CELL), c1 = Math.floor(x1 / CELL);
    if (!(c1 >= c0) || c1 - c0 > 4096) return this.items.slice();
    if (++this.turn === 0xffffffff) { this.stamp.fill(0); this.turn = 1; }
    const t = this.turn, idx: number[] = [];
    for (let c = c0; c <= c1; c++) {
      const at = this.cells.get(c);
      if (at) for (const i of at) if (this.stamp[i] !== t) { this.stamp[i] = t; idx.push(i); }
    }
    for (const i of this.wide) idx.push(i);
    idx.sort((a, b) => a - b);
    const out: T[] = new Array(idx.length);
    for (let k = 0; k < idx.length; k++) out[k] = this.items[idx[k]];
    return out;
  }
  /** every item whose x span meets x0..x1 (and perhaps a few beside it), each once, in no set order: for a caller to whom order is nothing */
  each(x0: number, x1: number, fn: (item: T) => void): void {
    const c0 = Math.floor(x0 / CELL), c1 = Math.floor(x1 / CELL);
    if (!(c1 >= c0) || c1 - c0 > 4096) { for (const it of this.items) fn(it); return; }
    if (++this.turn === 0xffffffff) { this.stamp.fill(0); this.turn = 1; }
    const t = this.turn;
    for (let c = c0; c <= c1; c++) {
      const at = this.cells.get(c);
      if (at) for (const i of at) if (this.stamp[i] !== t) { this.stamp[i] = t; fn(this.items[i]); }
    }
    for (const i of this.wide) fn(this.items[i]);
  }
  /** is any item whose x span meets x0..x1 one `test` holds for? (the same as asking every item: one beside the strip is never it) */
  some(x0: number, x1: number, test: (item: T) => boolean): boolean {
    const c0 = Math.floor(x0 / CELL), c1 = Math.floor(x1 / CELL);
    if (!(c1 >= c0) || c1 - c0 > 4096) return this.items.some(test);
    for (let c = c0; c <= c1; c++) {
      const at = this.cells.get(c);
      if (at) for (const i of at) if (test(this.items[i])) return true;
    }
    for (const i of this.wide) if (test(this.items[i])) return true;
    return false;
  }
}
const CELL = 256;

/** is any wall's body inside the box x0..x1, y0..y1 (open)? (every wall asked, or only those near by x: the same answer) */
export function wallIn(world: AirWorld, x0: number, x1: number, y0: number, y1: number): boolean {
  const near = world.near;
  if (!near || near.walls.items !== world.walls) return world.walls.some((c) => c.x < x1 && c.x + c.width > x0 && c.y < y1 && c.y + c.height > y0);
  return near.walls.some(x0 - 1, x1 + 1, (c) => c.x < x1 && c.x + c.width > x0 && c.y < y1 && c.y + c.height > y0);
}

/** a world with its pieces by x (`pieces`: what airFrom is handed as its pieces; the same array, or it looks at all of them) */
export function airWorld(world: Omit<AirWorld, 'near'>, pieces: readonly Platform[]): AirWorld {
  return { ...world, near: { walls: new Near(world.walls), lids: new Near(world.lids), pieces: new Near(pieces) } };
}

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
  const near = world.near;
  // (only what lies in the strip is looked at: each is then tested exactly as before, so the lists are the same, in the same order)
  const wallsIn = near && near.walls.items === world.walls ? near.walls.find(X0 - world.half - 1, X1 + world.half + 1) : world.walls;
  const lidsIn = near && near.lids.items === world.lids ? near.lids.find(X0 - 1, X1 + 1) : world.lids;
  // (a climb's own body already inside a wall is no wall to him: the engine stops him only coming at a face from outside it, engine.ts
  // fromLeft / fromRight, so he leaves a vine on a trunk at any height)
  const climb = from.y1 > from.y0;
  const walls = wallsIn.filter((c) => c.x < X1 + world.half && c.x + c.width > X0 - world.half && c.y < bottom && c.y + c.height > top - world.height
    && !(climb && c.x < from.x1 && c.x + c.width > from.x0 && c.y < from.y1 && c.y + c.height > from.y0 - world.height));
  const lids = lidsIn.filter((p) => p.x < X1 && p.x + p.width > X0 && p.y >= top && p.y <= bottom);
  // the rows: a step apart, and every top that matters exactly (the take-off's, each piece's, each lid's and wall's), from top to bottom,
  // each height once
  const ys: number[] = [];
  const add = (y: number) => { if (y >= top && y <= bottom) ys.push(y); };
  add(from.y0);
  add(from.y1);
  for (let y = top; y < bottom; y += ROW) add(Math.round(y));
  const onPiece = (p: Platform) => { if (p.x < X1 && p.x + p.width > X0) add(p.y); };
  if (near && near.pieces.items === pieces) near.pieces.each(X0 - 1, X1 + 1, onPiece); else for (const p of pieces) onPiece(p);
  const lidAt = new Map<number, Platform[]>();
  for (const p of lids) {
    add(p.y);
    const at = lidAt.get(p.y);
    if (at) at.push(p); else lidAt.set(p.y, [p]);
  }
  for (const c of walls) add(c.y);
  ys.sort((a, b) => a - b);
  let n = 0;
  for (let q = 0; q < ys.length; q++) if (q === 0 || ys[q] !== ys[q - 1]) ys[n++] = ys[q];
  ys.length = n;
  const rows = ys;
  // the walls beside him on each row (from a wall's top down; on its top exactly he stands on it), each wall handed only the rows it
  // stands beside (the rows are sorted, and blockBeside holds on one run of them), in the walls' order
  const cutsAt: Array<number[] | undefined> = new Array(n);
  for (let w = 0; w < walls.length; w++) {
    const c = walls[w];
    const over = c.y + 6;
    let a = 0, b = n;
    while (a < b) { const m = (a + b) >> 1; if (rows[m] > over) b = m; else a = m + 1; }
    for (let k = a; k < n; k++) {
      const y = rows[k];
      if (!(y > c.y && blockBeside(y, world.height, c))) break;
      const at = cutsAt[k];
      if (at) at.push(w); else cutsAt[k] = [w];
    }
  }
  // each row's free spans: the window (on the climb's own rows at least the climb) less the walls beside him there. All rows' spans in
  // one flat list, as pairs, each row's made the first time the flood comes to it (ENG-AIRFAST: a landing is mostly proved long before
  // the flood has been everywhere): row k's are spans first[k] .. first[k] + count[k] - 1, span f's ends sp[2f], sp[2f + 1]
  let most = n;
  for (let k = 0; k < n; k++) most += cutsAt[k]?.length ?? 0;
  const first = new Int32Array(n).fill(-1), count = new Int32Array(n);
  const sp: number[] = [];
  const spans = (k: number): number => {
    if (first[k] >= 0) return first[k];
    const at0 = (first[k] = sp.length >> 1);
    const y = rows[k];
    const r = Math.max(reach(from.y0 - y), y >= from.y0 && y <= from.y1 ? 0 : -1);
    if (r < 0) return at0;
    const a = Math.max(X0, from.x0 - r), b = Math.min(X1, from.x1 + r);
    if (!(b > a)) return at0;
    const at = cutsAt[k];
    if (!at) { sp.push(a, b); count[k] = 1; return at0; }
    let cur = CUT_A, next = CUT_B;
    cur.length = 0;
    cur.push(a, b);
    for (const w of at) {
      const c = walls[w];
      cutFlat(cur, c.x - world.half, c.x + c.width + world.half, next);
      const t = cur; cur = next; next = t;
      if (!cur.length) break;
    }
    for (let q = 0; q < cur.length; q++) sp.push(cur[q]);
    count[k] = cur.length >> 1;
    return at0;
  };
  const reached = new Uint8Array(most);
  // (where he comes down into each row from the one over it: the air he falls through there, before that row's own tops catch him; as
  // pairs a0, b0, a1, b1, ...)
  const comes: Array<number[] | undefined> = new Array(n);
  const stack: number[] = [];
  // (the landing being asked, while the flood goes on for it: its row and x, and whether the flood has come onto it yet)
  let askK = -1, askX0 = 0, askX1 = 0, landed = false;
  const visit = (k: number, f: number) => {
    if (reached[f]) return;
    reached[f] = 1;
    stack.push(k, f);
    if (k === askK && sp[2 * f] < askX1 && sp[2 * f + 1] > askX0) landed = true;
  };
  // start: the spans of every take-off row that hold the take-off's own x
  for (let k = 0; k < n; k++) {
    if (rows[k] < from.y0 || rows[k] > from.y1) continue;
    const f0 = spans(k);
    for (let f = f0; f < f0 + count[k]; f++) if (sp[2 * f] < from.x1 && sp[2 * f + 1] > from.x0) visit(k, f);
  }
  const open: number[] = [], open2: number[] = [];
  /** one span on from the stack: the flood's own step (the reached set grows the same whatever the order, to the same end) */
  const step = () => {
    const f = stack.pop()!, k = stack.pop()!;
    const s0 = sp[2 * f], s1 = sp[2 * f + 1];
    // up: through anything but a wall
    if (k > 0) {
      const g0 = spans(k - 1);
      for (let g = g0; g < g0 + count[k - 1]; g++) if (sp[2 * g] < s1 && sp[2 * g + 1] > s0) visit(k - 1, g);
    }
    // down: not through a top he stands on (a lid at this row's height); a lid whose top is the next row's catches him there
    if (k + 1 < n) {
      // (rows hold every lid's top exactly, so the next row's lids are the only ones between the two)
      const lidsHere = lidAt.get(rows[k]) ?? NONE, lidsNext = lidAt.get(rows[k + 1]) ?? NONE;
      const g0 = spans(k + 1);
      for (let g = g0; g < g0 + count[k + 1]; g++) {
        const a = Math.max(s0, sp[2 * g]), b = Math.min(s1, sp[2 * g + 1]);
        if (!(b > a)) continue;
        let cur = open, next = open2;
        cur.length = 0;
        cur.push(a, b);
        for (const p of lidsHere) { cutFlat(cur, p.x, p.x + p.width, next); const t = cur; cur = next; next = t; if (!cur.length) break; }
        if (!cur.length) continue;
        let c = comes[k + 1];
        if (!c) comes[k + 1] = c = [];
        for (let q = 0; q < cur.length; q += 2) {
          c.push(cur[q], cur[q + 1]);
          if (k + 1 === askK && cur[q] < askX1 && cur[q + 1] > askX0) landed = true;
        }
        for (const p of lidsNext) { cutFlat(cur, p.x, p.x + p.width, next); const t = cur; cur = next; next = t; if (!cur.length) break; }
        if (!cur.length) continue;
        visit(k + 1, g);
      }
    }
  };
  return (p: Platform): boolean => {
    // (its row: the one at its top's height exactly, if any)
    let a = 0, b = n;
    while (a < b) { const m = (a + b) >> 1; if (rows[m] < p.y) a = m + 1; else b = m; }
    if (!(a < n && rows[a] === p.y)) return false;
    const k = a;
    // (he lands on it with any of his body over it, and a foot that misses its edge by a little lands too: engine.ts, LAND_HALF)
    const x0 = p.x - world.land, x1 = p.x + p.width + world.land;
    // what the flood has found so far proves a landing (it only grows); if not, the flood goes on until it does or has been everywhere
    const c = comes[k];
    if (c) for (let q = 0; q < c.length; q += 2) if (c[q] < x1 && c[q + 1] > x0) return true;
    if (first[k] >= 0) for (let f = first[k]; f < first[k] + count[k]; f++) if (reached[f] && sp[2 * f] < x1 && sp[2 * f + 1] > x0) return true;
    askK = k; askX0 = x0; askX1 = x1; landed = false;
    while (!landed && stack.length) step();
    askK = -1;
    return landed;
  };
}

/** scratch lists for cutFlat (airFrom is never re-entered) */
const CUT_A: number[] = [], CUT_B: number[] = [];

/** `from` (spans as pairs) less x0..x1, into `to` (cleared first): cut's own rule, pair for pair */
function cutFlat(from: readonly number[], x0: number, x1: number, to: number[]): void {
  to.length = 0;
  for (let q = 0; q < from.length; q += 2) {
    const s0 = from[q], s1 = from[q + 1];
    if (x1 <= s0 || x0 >= s1) { to.push(s0, s1); continue; }
    if (x0 > s0) to.push(s0, x0);
    if (x1 < s1) to.push(x1, s1);
  }
}

/**
 * is there room for him to stand anywhere on top of `p` (his height clear over some part of it: no wall's body there, no other top within
 * his height over it)? A piece with none (a pit's lip laid under the ground's end, a log inside a bank) is buried: no air reaches it,
 * and whether it is stood on is not this file's question (the level check keeps what it said of it before).
 */
export function roomOn(p: Platform, world: AirWorld): boolean {
  let open: Array<[number, number]> = [[p.x, p.x + p.width]];
  // (a wall or a top beside its x cuts nothing: only those over it are looked at, airWorld)
  const near = world.near;
  const walls = near && near.walls.items === world.walls ? near.walls.find(p.x - world.half - 1, p.x + p.width + world.half + 1) : world.walls;
  const lids = near && near.lids.items === world.lids ? near.lids.find(p.x - 1, p.x + p.width + 1) : world.lids;
  for (const c of walls) {
    if (c === p || !(p.y > c.y && blockBeside(p.y, world.height, c))) continue;
    open = cut(open, c.x - world.half, c.x + c.width + world.half);
    if (!open.length) return false;
  }
  for (const q of lids) {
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
