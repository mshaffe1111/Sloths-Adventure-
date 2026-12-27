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
  /** the world's print (airWorld): one id for every world whose walls, lids, pieces (each one's place and size, in order), body and strip
   *  are the same numbers. Unset: none (every flood is gathered and keyed whole, airFrom) */
  id?: number;
  /** a FALL is asked (wayBack.ts, ENG-W6HERD): under his take-off he only goes down. Ask it without `id` and cache: they know nothing of it */
  falls?: true;
}

const ROW = 16;
/** the quick keys a FloodCache holds (each ~100 characters, and its long key's string shared with the flood's own entry) */
export const AIR_ALIAS_KEEP = 4096;
const NONE: readonly Platform[] = [];

/**
 * Items by x (ENG-AIRFAST: the air test looked at every wall, lid and piece of the stage on every flood and every room question; a stage
 * has hundreds, a flood's strip a dozen). Every item whose x span meets x0..x1 is handed out (and perhaps a few beside it): a caller that
 * tests each one as before gets the same answer as when it tested them all.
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
  /** the indices (into items) of every item whose x span meets x0..x1, each once, in `into` (cleared first); `sorted`: in the items' order */
  near(x0: number, x1: number, into: number[], sorted: boolean): number[] {
    into.length = 0;
    const c0 = Math.floor(x0 / CELL), c1 = Math.floor(x1 / CELL);
    if (!(c1 >= c0) || c1 - c0 > 4096) { for (let i = 0; i < this.items.length; i++) into.push(i); return into; }
    if (++this.turn === 0xffffffff) { this.stamp.fill(0); this.turn = 1; }
    const t = this.turn;
    for (let c = c0; c <= c1; c++) {
      const at = this.cells.get(c);
      if (at) for (const i of at) if (this.stamp[i] !== t) { this.stamp[i] = t; into.push(i); }
    }
    for (const i of this.wide) into.push(i);
    // (a short list: sorted in place by insertion)
    if (sorted) for (let a = 1; a < into.length; a++) {
      const v = into[a];
      let b = a - 1;
      while (b >= 0 && into[b] > v) { into[b + 1] = into[b]; b--; }
      into[b + 1] = v;
    }
    return into;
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
/** scratch lists (a flood's setup never runs inside another's) */
const IDX: number[] = [], TOPS: number[] = [], CUT_A: number[] = [], CUT_B: number[] = [];

/** is any wall's body inside the box x0..x1, y0..y1 (open)? (every wall asked, or only those near by x: the same answer) */
export function wallIn(world: AirWorld, x0: number, x1: number, y0: number, y1: number): boolean {
  const near = world.near;
  const hit = (c: Platform) => c.x < x1 && c.x + c.width > x0 && c.y < y1 && c.y + c.height > y0;
  if (!near || near.walls.items !== world.walls) return world.walls.some(hit);
  return near.walls.some(x0 - 1, x1 + 1, hit);
}

/** a world with its pieces by x (`pieces`: what airFrom is handed as its pieces; the same array, or it looks at all of them) */
export function airWorld(world: Omit<AirWorld, 'near' | 'id'>, pieces: readonly Platform[]): AirWorld {
  return { ...world, near: { walls: new Near(world.walls), lids: new Near(world.lids), pieces: new Near(pieces) }, id: worldId(airPrint(world, pieces)) };
}

/**
 * ENG-LOADFAST: everything a flood reads of its world, as one string: his body, the strip, and every wall's, lid's and piece's place and
 * size in order (numbers print exactly: the shortest form that reads back the same double). Two worlds with one print hand every flood the
 * same walls, lids and tops (gather reads nothing else of them), so a take-off asked again in it is the same flood (airFrom's `quick`).
 */
export function airPrint(world: Omit<AirWorld, 'near' | 'id'>, pieces: readonly Platform[]): string {
  let k = `${world.half},${world.height},${world.land},${world.lo},${world.hi}|`;
  for (const c of world.walls) k += `${c.x},${c.y},${c.width},${c.height};`;
  k += '|';
  for (const c of world.lids) k += `${c.x},${c.y},${c.width},${c.height};`;
  k += '|';
  for (const c of pieces) k += `${c.x},${c.y},${c.width},${c.height};`;
  return k;
}
/** the last AIR_PRINT_KEEP worlds' prints and their ids, the most recently used last (an id is never handed out twice: a print dropped
 *  and seen again gets a new one, and the quick keys of the old one are never asked again) */
const PRINTS = new Map<string, number>();
export const AIR_PRINT_KEEP = 16;
let printNext = 0;
function worldId(print: string): number {
  let id = PRINTS.get(print);
  if (id !== undefined) { PRINTS.delete(print); PRINTS.set(print, id); return id; }
  while (PRINTS.size >= AIR_PRINT_KEEP) PRINTS.delete(PRINTS.keys().next().value as string);
  PRINTS.set(print, (id = ++printNext));
  return id;
}
/** how many prints are kept and their characters (levelCheckAirReach.test.ts: the bound) */
export const airPrintsHeld = (): { prints: number; chars: number } => {
  let chars = 0;
  for (const k of PRINTS.keys()) chars += k.length;
  return { prints: PRINTS.size, chars };
};

/**
 * ENG-AIRQUICK: is there a plain way from a ledge to a landing, one the flood below finds too? Nearly every question a check asks is a yes
 * (1-1: 99.7%), and a flood is dear (gathered, keyed and walked: it made 1-1's build half as long again). This looks for a way of straight
 * pieces and answers true only when every piece of it is a step the flood takes, so a true here IS the flood's yes; a false says nothing
 * (ask airFrom). airQuick.test.ts holds the two together.
 *
 * The way: straight up from a place on the ledge to a row, across on that row, straight down (or on up) to the landing's top; or, for a
 * landing under the ledge, down past the ledge's end to the last row over the landing, across, and down onto it. In the flood's terms:
 *  - a column or a stretch is STRIP wide or more, inside the strip he is kept in and inside his reach at the way's highest row. Reach never
 *    grows with height (airBound.ts: a flight at one height goes on to every lower one, at least as far), so every row's window holds it;
 *  - no wall stands beside him (blockBeside) on any height of a column, or anywhere along a stretch on its row, so on each row the piece
 *    lies in one free span, and each row's span meets the next one's;
 *  - going down, no lid's top lies in the column from its first row to just over its last (going up only a wall stops him);
 *  - it goes across only on rows the flood has: the take-off's own height, and the steps of ROW from the top;
 *  - the landing's top is a row (it lies in the flood's window), and the last column comes onto it within `land` of the piece.
 */
export function plainWay(from: AirStart, p: Platform, world: AirWorld, rise: number, reach: ReachAt): boolean {
  const near = world.near, y0 = from.y0, top = y0 - rise, py = p.y, half = world.half;
  if (!near || from.y1 !== y0 || py < top || !(from.x1 - from.x0 > STRIP)) return false;
  const r0 = reach(0);
  if (!(r0 >= 0) || !(p.x < Math.min(world.hi, from.x1 + r0) && p.x + p.width > Math.max(world.lo, from.x0 - r0))) return false;
  const t0 = p.x - world.land, t1 = p.x + p.width + world.land;
  // the walls that could stand beside him on any of it: those near by x whose tops are over the way's lowest row
  const low = Math.max(y0, py), x0 = Math.min(from.x0, t0) - 2 * half, x1 = Math.max(from.x1, t1) + 2 * half;
  const W = WAY;
  W.n = 0;
  W.height = world.height;
  W.from = from; W.p = p; W.world = world; W.top = top; W.reach = reach;
  const idx = near.walls.near(x0 - half - 1, x1 + half + 1, WAY_IDX, false), items = near.walls.items;
  for (let q = 0; q < idx.length; q++) {
    const c = items[idx[q]];
    if (!(low > c.y + 6)) continue;
    const n = W.n++;
    W.a[n] = c.x - half; W.b[n] = c.x + c.width + half; W.over[n] = c.y + 6; W.under[n] = c.y + c.height;
  }
  const dir = p.x + p.width / 2 >= (from.x0 + from.x1) / 2 ? 1 : -1;
  if (py <= y0) return onto(dir, t0, t1, y0, py);
  // a landing under him: by its side away from the ledge first, past the ledge's end; then round the ledge's ends to under it
  return onto(dir, t0, t1, y0, py) || onto(-dir, t0, t1, y0, py) || round(dir, t0, t1, y0, py) || round(-dir, t0, t1, y0, py);
}
/** the narrowest column or stretch a way is made of (any width at all is a way to the flood), and a hair clear of an edge */
const STRIP = 0.5, HAIR = 0.1;
const WAY_IDX: number[] = [];
/** the question being asked (plainWay never runs inside itself) */
const WAY = {
  n: 0, a: [] as number[], b: [] as number[], over: [] as number[], under: [] as number[], height: 0, top: 0,
  from: null as unknown as AirStart, p: null as unknown as Platform, world: null as unknown as AirWorld, reach: null as unknown as ReachAt,
};
/** no wall beside him on any row from y0 down to y1, anywhere in x0..x1 */
function clear(x0: number, x1: number, y0: number, y1: number): boolean {
  const W = WAY;
  for (let q = 0; q < W.n; q++) if (y1 > W.over[q] && y0 - W.height < W.under[q] && W.a[q] < x1 && W.b[q] > x0) return false;
  return true;
}
/** no lid's top in x0..x1 from y0 to just over y1 */
function lidless(x0: number, x1: number, y0: number, y1: number): boolean {
  const lids = WAY.world.near!.lids, idx = lids.near(x0 - 1, x1 + 1, WAY_IDX, false), items = lids.items;
  for (let q = 0; q < idx.length; q++) { const c = items[idx[q]]; if (c.y >= y0 && c.y < y1 && c.x < x1 && c.x + c.width > x0) return false; }
  return true;
}
/** the flood's lowest step no lower than y (NaN: none, or one whose rounding hangs on a float's last bits) */
function stepOver(y: number): number {
  const top = WAY.top;
  for (let k = Math.floor((y - top) / ROW) + 1; k >= 0; k--) {
    const s = top + ROW * k, g = Math.round(s);
    if (g > y) continue;
    return g < top || Math.abs(s - Math.floor(s) - 0.5) < 1e-6 ? NaN : g;
  }
  return NaN;
}
/** the row he crosses on from a place on the ledge (its left end `e`) to a column at `s`, no wall in the way of the climb to it: the
 *  ledge's own, or the first step over the walls between (NaN: none) */
function crossing(e: number, s: number, y0: number): number {
  const W = WAY, x0 = Math.min(e, s), x1 = Math.max(e, s) + STRIP;
  if (x0 < W.world.lo || x1 > W.world.hi) return NaN;
  let y = y0;
  for (let k = 0; k < 6; k++) {
    let over = Infinity;
    for (let q = 0; q < W.n; q++) if (y > W.over[q] && y - W.height < W.under[q] && W.a[q] < x1 && W.b[q] > x0 && W.over[q] < over) over = W.over[q];
    if (over === Infinity) return clear(e, e + STRIP, y, y0) ? y : NaN;
    y = stepOver(over);
    if (!(y >= W.top)) return NaN;
  }
  return NaN;
}
/** may he be at a column `s` on a row y, and on every lower one? */
function within(s: number, y: number, y0: number): boolean {
  const W = WAY, r = W.reach(y0 - y);
  return r >= 0 && s >= W.from.x0 - r + HAIR && s + STRIP <= W.from.x1 + r - HAIR;
}
/** where he leaves the ledge for a column at `s`: over against it, a body's width in from there, the ledge's middle */
function leave(k: number, s: number): number {
  const f = WAY.from, last = f.x1 - STRIP, half = WAY.world.half;
  const e = Math.max(f.x0, Math.min(last, s));
  if (k === 0) return e;
  if (k === 1) return e > (f.x0 + last) / 2 ? Math.max(f.x0, e - half - 1) : Math.min(last, e + half + 1);
  return (f.x0 + last) / 2;
}
/** up, across, and down (or on up) to the landing, coming at it the way `dir` */
function onto(dir: number, t0: number, t1: number, y0: number, py: number): boolean {
  const W = WAY, f = W.from, p = W.p, half = W.world.half, drop = py > y0;
  let was = NaN;
  for (let k = 0; k < 5; k++) {
    // the column: beside the landing's near end, a body's width in over it, its middle, and its far end the same
    let s = k === 0 ? t0 + HAIR : k === 1 ? p.x + half + 1 : k === 2 ? p.x + (p.width - STRIP) / 2 : k === 3 ? p.x + p.width - half - 1 - STRIP : t1 - HAIR - STRIP;
    if (dir < 0) s = t0 + t1 - STRIP - s;
    // (going down it is past the ledge's own end, and half his body past its face if it is a wall)
    if (drop) s = dir > 0 ? Math.max(s, f.x1 + half + HAIR) : Math.min(s, f.x0 - half - HAIR - STRIP);
    if (s === was || !(s < t1 && s + STRIP > t0)) continue;
    was = s;
    for (let j = 0; j < 3; j++) {
      const y = crossing(leave(j, s), s, y0);
      if (!(y <= y0)) continue;
      if (within(s, Math.min(y, py), y0) && clear(s, s + STRIP, Math.min(y, py), Math.max(y, py)) && (py <= y || lidless(s, s + STRIP, y, py))) return true;
      break;
    }
  }
  return false;
}
/** past the ledge's end, down to the last step over the landing, across under the ledge, and down onto it */
function round(dir: number, t0: number, t1: number, y0: number, py: number): boolean {
  const W = WAY, f = W.from, p = W.p, half = W.world.half;
  const s = dir > 0 ? f.x1 + half + HAIR : f.x0 - half - HAIR - STRIP;
  let last = stepOver(py);
  if (last === py) last = stepOver(py - 1);
  if (!(last > y0 && last < py)) return false;
  for (let j = 0; j < 3; j++) {
    const y = crossing(leave(j, s), s, y0);
    if (!(y <= y0)) continue;
    if (!within(s, y, y0) || !clear(s, s + STRIP, y, last) || !lidless(s, s + STRIP, y, last)) return false;
    for (let k = 0; k < 3; k++) {
      const u = k === 0 ? Math.max(t0 + HAIR, Math.min(t1 - HAIR - STRIP, s)) : k === 1 ? (dir > 0 ? p.x + p.width - half - 1 - STRIP : p.x + half + 1) : p.x + (p.width - STRIP) / 2;
      const a = Math.min(s, u), b = Math.max(s, u) + STRIP;
      if (u < t1 && u + STRIP > t0 && a >= W.world.lo && b <= W.world.hi && within(u, y, y0) && clear(a, b, last, last) && clear(u, u + STRIP, last, py)
        && lidless(u, u + STRIP, last, py)) return true;
    }
    return false;
  }
  return false;
}

/** the furthest he gets from the take-off at a height dy over it (negative: under it), -1: never that high */
export type ReachAt = (dy: number) => number;

/**
 * Every landing a take-off has air to (`from`; `rise`: how far over the take-off's top, y0, his feet go; `reach`: how far from the take-off
 * he can be at each height), flooded once down to `bottom`: the answer for a piece is whether he can come onto its top from the air (or
 * along its own height). A piece whose top is under `bottom` is not answered (false); ask again with a deeper bottom.
 */
export function airFrom(from: AirStart, world: AirWorld, rise: number, reach: ReachAt, bottom: number, pieces: readonly Platform[],
  cache?: { floods: FloodCache; reachId: string }): (p: Platform) => boolean {
  bottom = Math.max(bottom, from.y1);
  const far = Math.max(reach(0), reach(from.y0 - bottom), 0);
  const X0 = Math.max(world.lo, from.x0 - far);
  const X1 = Math.min(world.hi, from.x1 + far);
  if (X1 <= X0) return () => false;
  const top = from.y0 - rise;
  // ENG-LOADFAST: a take-off asked again in a world with the same print (the next check of the same platforms: 1-1 Easy's 8 checks see
  // two) is handed its kept flood by a short key, with no gather and no long key: the same world, reach, take-off, top and bottom make
  // the same window and the same gather, so the long key it was kept by is the one gather would make again
  const quick = cache && world.id !== undefined && world.near?.pieces.items === pieces
    ? `${world.id}|${cache.reachId}|${from.x0},${from.x1},${from.y0},${from.y1}|${top},${bottom}` : undefined;
  if (quick !== undefined) {
    const kept = cache!.floods.quick(quick);
    if (kept) return (p) => kept.lands(p);
  }
  const g = gather(from, world, top, bottom, X0, X1, pieces);
  if (!cache) {
    const flood = new Flood(from, world.half, world.height, world.land, top, bottom, X0, X1, reach, g.walls, g.lids, g.tops);
    flood.falls = !!world.falls; // (ENG-W6HERD)
    return (p) => flood.lands(p);
  }
  // ENG-AIRFAST2: the same flood is asked again by the next check (1-1's Easy load floods 1,088 times, 136 of them different): one is
  // kept by everything it reads, so a check asks the one already flooded (a flood answers the same whatever was asked of it before)
  const key = floodKey(cache.reachId, from, world, top, bottom, X0, X1, g);
  let flood = cache.floods.take(key);
  if (!flood) {
    // (its walls and lids copied: a kept flood reads them after this check, and a later check may move a piece)
    const copy = (c: Platform) => ({ x: c.x, y: c.y, width: c.width, height: c.height }) as Platform;
    flood = new Flood({ x0: from.x0, x1: from.x1, y0: from.y0, y1: from.y1 }, world.half, world.height, world.land, top, bottom, X0, X1, reach,
      g.walls.map(copy), g.lids.map(copy), g.tops);
    cache.floods.put(key, flood);
  }
  if (quick !== undefined) cache.floods.alias(quick, key);
  const f = flood;
  return (p) => f.lands(p);
}

/**
 * Floods kept by everything a flood reads (airFrom's `cache`): the take-off, the window, top and bottom, his body, the walls and lids it
 * keeps (each one's place and size, in order), every top in its strip, and the reach (`reachId`, which the owner keeps to one reach
 * function per id). Bounded by their rows (a flood's memory grows with its rows: a tall stage's floods hold several hundred each): at
 * most `rows` rows kept, the least recently asked dropped first.
 */
export class FloodCache {
  private readonly m = new Map<string, Flood>();
  /** quick keys (airFrom: world print id, reach, take-off, top, bottom) to the long key their flood is kept by, at most `aliases`, the
   *  oldest dropped; and each kept flood's quick keys, dropped with it (a quick key never holds a long key its flood is not kept by) */
  private readonly q = new Map<string, string>();
  private readonly back = new Map<string, string[]>();
  private held = 0;
  constructor(readonly rows: number, readonly aliases = AIR_ALIAS_KEEP) {}
  get size(): number { return this.m.size; }
  /** the quick keys it holds */
  get aliasCount(): number { return this.q.size; }
  /** @internal quick keys whose flood is no longer kept (levelCheckAirReach.test.ts: none, ever) */
  deadAliases(): number { let n = 0; for (const k of this.q.values()) if (!this.m.has(k)) n++; return n; }
  /** how many floods were handed back by a quick key (levelCheckAirReach.test.ts) */
  quickHits = 0;
  /** @internal the flood a quick key was kept for, if it is still kept */
  quick(qk: string): Flood | undefined {
    const k = this.q.get(qk);
    const f = k === undefined ? undefined : this.take(k);
    if (f) this.quickHits++;
    return f;
  }
  /** @internal */
  alias(qk: string, key: string): void {
    if (this.q.has(qk) || !this.m.has(key)) return;
    while (this.q.size >= this.aliases) this.q.delete(this.q.keys().next().value as string);
    this.q.set(qk, key);
    const b = this.back.get(key);
    if (b) b.push(qk); else this.back.set(key, [qk]);
  }
  /** the rows its floods hold */
  get heldRows(): number { return this.held; }
  /** @internal */
  take(key: string): Flood | undefined {
    const f = this.m.get(key);
    if (f) { this.m.delete(key); this.m.set(key, f); }
    return f;
  }
  /** @internal */
  put(key: string, f: Flood): void {
    while (this.m.size && this.held + f.rowCount > this.rows) {
      const k = this.m.keys().next().value as string;
      this.held -= this.m.get(k)!.rowCount;
      this.m.delete(k);
      // (its quick keys go with it; one dropped already by the count bound, or since pointed elsewhere, is left as it is)
      for (const qk of this.back.get(k) ?? []) if (this.q.get(qk) === k) this.q.delete(qk);
      this.back.delete(k);
    }
    if (f.rowCount > this.rows) return;
    this.m.set(key, f);
    this.held += f.rowCount;
  }
}

/** everything a flood reads, as one string (FloodCache): numbers print exactly (the shortest form that reads back the same double) */
function floodKey(reachId: string, from: AirStart, world: AirWorld, top: number, bottom: number, X0: number, X1: number, g: Gathered): string {
  let k = `${reachId}|${from.x0},${from.x1},${from.y0},${from.y1}|${world.half},${world.height},${world.land}|${top},${bottom},${X0},${X1}|`;
  for (const c of g.walls) k += `${c.x},${c.y},${c.width},${c.height};`;
  k += '|';
  for (const c of g.lids) k += `${c.x},${c.y},${c.width};`;
  k += '|';
  for (let q = 0; q < g.tops.length; q++) k += `${g.tops[q]};`;
  return k;
}

interface Gathered { walls: Platform[]; lids: Platform[]; tops: Float64Array }
/**
 * What a flood is made of: the walls in its strip (with his body beside them), the lids in it, and every top that matters there (the
 * take-off's, each piece's, each lid's and wall's), sorted. Only what lies in the strip is looked at: each is then tested exactly as
 * before, so the lists are the same, in the same order.
 */
function gather(from: AirStart, world: AirWorld, top: number, bottom: number, X0: number, X1: number, pieces: readonly Platform[]): Gathered {
  const near = world.near, half = world.half, height = world.height;
  // (a climb's own body already inside a wall is no wall to him: the engine stops him only coming at a face from outside it, engine.ts
  // fromLeft / fromRight, so he leaves a vine on a trunk at any height)
  const climb = from.y1 > from.y0;
  const walls: Platform[] = [];
  const wIdx = near && near.walls.items === world.walls ? near.walls.near(X0 - half - 1, X1 + half + 1, IDX, true) : null;
  for (let q = 0, m = wIdx ? wIdx.length : world.walls.length; q < m; q++) {
    const c = world.walls[wIdx ? wIdx[q] : q];
    if (c.x < X1 + half && c.x + c.width > X0 - half && c.y < bottom && c.y + c.height > top - height
      && !(climb && c.x < from.x1 && c.x + c.width > from.x0 && c.y < from.y1 && c.y + c.height > from.y0 - height)) walls.push(c);
  }
  const lids: Platform[] = [];
  const lIdx = near && near.lids.items === world.lids ? near.lids.near(X0 - 1, X1 + 1, IDX, true) : null;
  for (let q = 0, m = lIdx ? lIdx.length : world.lids.length; q < m; q++) {
    const p = world.lids[lIdx ? lIdx[q] : q];
    if (p.x < X1 && p.x + p.width > X0 && p.y >= top && p.y <= bottom) lids.push(p);
  }
  const tops = TOPS;
  tops.length = 0;
  if (from.y0 >= top && from.y0 <= bottom) tops.push(from.y0);
  if (from.y1 >= top && from.y1 <= bottom) tops.push(from.y1);
  const pIdx = near && near.pieces.items === pieces ? near.pieces.near(X0 - 1, X1 + 1, IDX, false) : null;
  for (let q = 0, m = pIdx ? pIdx.length : pieces.length; q < m; q++) {
    const p = pieces[pIdx ? pIdx[q] : q];
    if (p.x < X1 && p.x + p.width > X0 && p.y >= top && p.y <= bottom) tops.push(p.y);
  }
  for (const p of lids) tops.push(p.y);
  for (const c of walls) if (c.y >= top && c.y <= bottom) tops.push(c.y);
  // (sorted as numbers natively: every top is a number in top..bottom, none NaN)
  const sorted = new Float64Array(tops.length);
  for (let q = 0; q < tops.length; q++) sorted[q] = tops[q];
  return { walls, lids, tops: sorted.sort() };
}

/**
 * One take-off's air (airFrom). The air is cut in rows (a step apart, and every top that matters exactly); each row's free spans are the
 * window less the walls beside him there; the flood joins spans up (through anything but a wall) and down (not through a top he stands
 * on). ENG-AIRFAST: a row's spans are made the first time the flood comes to it, and the flood goes on only until the landing asked is
 * proved: the reached set only grows, to the same end whatever the order, so a landing is answered yes only from what the whole flood
 * also reaches, and no only once it has been everywhere.
 */
class Flood {
  private readonly walls: Platform[];
  private readonly rows: number[] = [];
  private readonly n: number;
  /** its rows (FloodCache's measure) */
  get rowCount(): number { return this.n; }
  /** the rows each wall stands beside: wallLo[w] .. wallHi[w] - 1; each row's lids (those whose top is its height), in the lids' order */
  private readonly wallLo: number[] = [];
  private readonly wallHi: number[] = [];
  private readonly lidAt: Array<Platform[] | undefined>;
  /** row k's spans are first[k] .. first[k] + count[k] - 1 (first -1: not made yet); span f's ends sp[2f], sp[2f + 1] */
  private readonly first: number[];
  private readonly count: number[];
  private readonly sp: number[] = [];
  private readonly reached: number[] = [];
  /** where he comes down into each row from the one over it (the air he falls through there, before that row's own tops catch him),
   *  as pairs a0, b0, a1, b1, ... */
  private readonly comes: Array<number[] | undefined>;
  private readonly stack: number[] = [];
  private readonly open: number[] = [];
  private readonly open2: number[] = [];
  /** the landing being asked, while the flood goes on for it: its row and x, and whether the flood has come onto it yet */
  private askK = -1;
  private askX0 = 0;
  private askX1 = 0;
  private landed = false;
  /** under the take-off he only goes down (AirWorld `falls`, ENG-W6HERD) */
  falls = false;

  constructor(private readonly from: AirStart, private readonly half: number, private readonly height: number, private readonly land: number,
    top: number, bottom: number, private readonly X0: number, private readonly X1: number, private readonly reach: ReachAt,
    walls: Platform[], lids: readonly Platform[], sorted: Float64Array) {
    this.walls = walls;
    // the rows: a step apart, and every top that matters exactly (gather: sorted), from top to bottom, each height once (the tops merged
    // into the steps, which come in order)
    const m = sorted.length;
    const rows = this.rows;
    let j = 0, last = NaN;
    for (let y = top; y < bottom; y += ROW) {
      const g = Math.round(y);
      if (!(g >= top && g <= bottom)) continue;
      while (j < m && sorted[j] < g) { if (sorted[j] !== last) rows.push((last = sorted[j])); j++; }
      if (g !== last) rows.push((last = g));
    }
    for (; j < m; j++) if (sorted[j] !== last) rows.push((last = sorted[j]));
    // (the steps never fall: Math.round of a rising y; a top equal to a step is the same row)
    const n = (this.n = rows.length);
    this.lidAt = new Array(n);
    for (const p of lids) { const k = this.rowAt(p.y); const at = this.lidAt[k]; if (at) at.push(p); else this.lidAt[k] = [p]; }
    // the rows each wall stands beside him on (from a wall's top down; on its top exactly he stands on it): the rows are sorted, and
    // blockBeside holds on one run of them, from the first row more than 6 px under its top to the last his height overlaps its body
    for (let w = 0; w < walls.length; w++) {
      const c = walls[w];
      const over = c.y + 6;
      let a = 0, b = n;
      while (a < b) { const m = (a + b) >> 1; if (rows[m] > over) b = m; else a = m + 1; }
      const lo = a;
      b = n;
      while (a < b) { const m = (a + b) >> 1; if (rows[m] > c.y && blockBeside(rows[m], height, c)) a = m + 1; else b = m; }
      this.wallLo.push(lo);
      this.wallHi.push(a);
    }
    this.first = new Array(n).fill(-1);
    this.count = new Array(n).fill(0);
    this.comes = new Array(n);
    // start: the spans of every take-off row that hold the take-off's own x
    const sp = this.sp;
    for (let k = 0; k < n; k++) {
      if (rows[k] < from.y0 || rows[k] > from.y1) continue;
      const f0 = this.spans(k);
      for (let f = f0; f < f0 + this.count[k]; f++) if (sp[2 * f] < from.x1 && sp[2 * f + 1] > from.x0) this.visit(k, f);
    }
  }

  /** the row at height y exactly (-1: none) */
  private rowAt(y: number): number {
    const rows = this.rows, n = this.n;
    let a = 0, b = n;
    while (a < b) { const m = (a + b) >> 1; if (rows[m] < y) a = m + 1; else b = m; }
    return a < n && rows[a] === y ? a : -1;
  }

  /** row k's free spans, made the first time: the window (on the climb's own rows at least the climb) less the walls beside him there */
  private spans(k: number): number {
    const first = this.first;
    if (first[k] >= 0) return first[k];
    const sp = this.sp, from = this.from;
    const at0 = (first[k] = sp.length >> 1);
    const y = this.rows[k];
    const r = Math.max(this.reach(from.y0 - y), y >= from.y0 && y <= from.y1 ? 0 : -1);
    if (r < 0) return at0;
    const a = Math.max(this.X0, from.x0 - r), b = Math.min(this.X1, from.x1 + r);
    if (!(b > a)) return at0;
    // (the walls beside him on this row, in the walls' order)
    const walls = this.walls, wallLo = this.wallLo, wallHi = this.wallHi;
    let w = 0;
    while (w < walls.length && !(k >= wallLo[w] && k < wallHi[w])) w++;
    if (w === walls.length) { sp.push(a, b); this.reached.push(0); this.count[k] = 1; return at0; }
    let cur = CUT_A, next = CUT_B;
    cur.length = 0;
    cur.push(a, b);
    const half = this.half;
    for (; w < walls.length; w++) {
      if (!(k >= wallLo[w] && k < wallHi[w])) continue;
      const c = walls[w];
      cutFlat(cur, c.x - half, c.x + c.width + half, next);
      const t = cur; cur = next; next = t;
      if (!cur.length) break;
    }
    for (let q = 0; q < cur.length; q += 2) { sp.push(cur[q], cur[q + 1]); this.reached.push(0); }
    this.count[k] = cur.length >> 1;
    return at0;
  }

  private visit(k: number, f: number): void {
    if (this.reached[f]) return;
    this.reached[f] = 1;
    this.stack.push(k, f);
    if (k === this.askK && this.sp[2 * f] < this.askX1 && this.sp[2 * f + 1] > this.askX0) this.landed = true;
  }

  /** one span on from the stack: the flood's own step */
  private step(): void {
    const stack = this.stack, sp = this.sp, n = this.n;
    const f = stack.pop()!, k = stack.pop()!;
    const s0 = sp[2 * f], s1 = sp[2 * f + 1];
    // up: through anything but a wall
    if (k > 0 && !(this.falls && this.rows[k] > this.from.y0)) {
      const g0 = this.spans(k - 1);
      for (let g = g0, gn = g0 + this.count[k - 1]; g < gn; g++) if (sp[2 * g] < s1 && sp[2 * g + 1] > s0) this.visit(k - 1, g);
    }
    // down: not through a top he stands on (a lid at this row's height); a lid whose top is the next row's catches him there
    if (k + 1 < n) {
      // (rows hold every lid's top exactly, so the next row's lids are the only ones between the two)
      const lidsHere = this.lidAt[k], lidsNext = this.lidAt[k + 1];
      const g0 = this.spans(k + 1);
      for (let g = g0, gn = g0 + this.count[k + 1]; g < gn; g++) {
        const a = Math.max(s0, sp[2 * g]), b = Math.min(s1, sp[2 * g + 1]);
        if (!(b > a)) continue;
        if (!lidsHere && !lidsNext) {
          this.comeDown(k + 1, a, b);
          this.visit(k + 1, g);
          continue;
        }
        let cur = this.open, next = this.open2;
        cur.length = 0;
        cur.push(a, b);
        if (lidsHere) for (const p of lidsHere) { cutFlat(cur, p.x, p.x + p.width, next); const t = cur; cur = next; next = t; if (!cur.length) break; }
        if (!cur.length) continue;
        for (let q = 0; q < cur.length; q += 2) this.comeDown(k + 1, cur[q], cur[q + 1]);
        if (lidsNext) for (const p of lidsNext) { cutFlat(cur, p.x, p.x + p.width, next); const t = cur; cur = next; next = t; if (!cur.length) break; }
        if (!cur.length) continue;
        this.visit(k + 1, g);
      }
    }
  }

  private comeDown(k: number, a: number, b: number): void {
    let c = this.comes[k];
    if (!c) this.comes[k] = c = [];
    c.push(a, b);
    if (k === this.askK && a < this.askX1 && b > this.askX0) this.landed = true;
  }

  lands(p: Platform): boolean {
    const k = this.rowAt(p.y);
    if (k < 0) return false;
    // (he lands on it with any of his body over it, and a foot that misses its edge by a little lands too: engine.ts, LAND_HALF)
    const x0 = p.x - this.land, x1 = p.x + p.width + this.land;
    // what the flood has found so far proves a landing (it only grows); if not, the flood goes on until it does or has been everywhere
    const c = this.comes[k];
    if (c) for (let q = 0; q < c.length; q += 2) if (c[q] < x1 && c[q + 1] > x0) return true;
    const sp = this.sp, f0 = this.first[k];
    if (f0 >= 0) for (let f = f0; f < f0 + this.count[k]; f++) if (this.reached[f] && sp[2 * f] < x1 && sp[2 * f + 1] > x0) return true;
    this.askK = k;
    this.askX0 = x0;
    this.askX1 = x1;
    this.landed = false;
    while (!this.landed && this.stack.length) this.step();
    this.askK = -1;
    return this.landed;
  }
}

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
  const wIdx = near && near.walls.items === world.walls ? near.walls.near(p.x - world.half - 1, p.x + p.width + world.half + 1, IDX, false) : null;
  for (let q = 0, m = wIdx ? wIdx.length : world.walls.length; q < m; q++) {
    const c = world.walls[wIdx ? wIdx[q] : q];
    if (c === p || !(p.y > c.y && blockBeside(p.y, world.height, c))) continue;
    open = cut(open, c.x - world.half, c.x + c.width + world.half);
    if (!open.length) return false;
  }
  const lIdx = near && near.lids.items === world.lids ? near.lids.near(p.x - 1, p.x + p.width + 1, IDX, false) : null;
  for (let k = 0, m = lIdx ? lIdx.length : world.lids.length; k < m; k++) {
    const q = world.lids[lIdx ? lIdx[k] : k];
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
