/**
 * THE HAND HOLDS WHAT HE DUG (World 7; reference/design/v2/w7-carvings/README.md, "The hall falls where he dug", rule 3 HOLD). He dug a picture square by square, and
 * the real hall is solid where he did not. In it he walks the floors, climbs the walls, goes round the corners and creeps under the roofs, on any side of any
 * dug square. Pure rules, on World 6's Claw's numbers (clawRoot.ts): the engine feeds them once a frame and applies what they say.
 *
 * ONE IDEA: his HAND is a point on the EDGE, the line where rock meets the air he dug, and it runs along that line. A corner of the edge depends only on the four
 * squares that meet there, so there are few kinds of corner (dugHall.test.ts plays each one, both ways round).
 */
import { CLAW } from './clawRoot.ts';
import { HANG_DROP, HAND_REACH } from './rope.ts';

/** a square of the picture out in the hall (px) */
export const BAY = { w: 320, h: 140 } as const;
export const DUG = {
  /** his body's middle this far out from a wall he holds (px) */
  body: 26,
  /** climbing a wall, up and down (px/s) */
  climb: 150,
  /**
   * HE SLIDES DOWN HIS OWN SHAFT (the lead, 12-23: the way down quicker, not shorter): thumb down held on a wall with more than `after` px of it under him (a square and a half), he climbs for `hold`
   * (s), then lets himself slide, faster by `gain` (px/s²) up to `v` (px/s), and slower again as its end comes near (`ease`: px/s for each px left), so he is at the foot as if he had climbed
   */
  slide: { after: 210, hold: 0.25, gain: 900, v: 460, ease: 5 },
  /** round a corner of rock: onto a wall, under a roof, up on a floor (s) */
  turn: 0.3,
  /** pushed at a wall for this long (s) he looks down over his shoulder, his head round in `turnHead` (s) */
  look: 1, turnHead: 0.25,
  /** on a floor, a wall this near his middle can be taken (px); in the air, this near */
  near: 40,
  reach: 34,
  /** thumb down this near a floor's end takes him over it, onto the wall below (px) */
  lip: 44,
  /** walked off the end of a floor with this many rows and more of his own digging below it, he catches his own wall */
  deep: 3,
  /** a thumb that steers him toward the rock this near a wall's foot takes him round it, as down does (px) */
  foot: 30,
  /** the thumb that took him down a wall and round its foot under the roof, held on this long there, lets him go (s): he wants down, and round the corner is not down (READ-1) */
  down: 0.6,
  /** up held this long at a wall's top takes him up on it: a flick is over sooner, and is a jump (s) */
  flick: 0.2,
  /** he walked off and hangs there with the thumb still held the way he went: this long to see where he is, then he lets go and drops (s) */
  hang: 0.5,
  /** his hand this far under the top of a wall: up he goes, onto it (px) */
  top: 14,
  /** and this far under a roof, his thumb away from the wall: up to it, and along it (px) */
  corner: 26,
} as const;

/** a dig laid as a hall: `x0` its left side, `y` its floor (the top of row 1), rows of '.' dug and '#' rock. Row 0 is the hall's own air, all of it open */
export interface DugHall { x0: number; y: number; rows: readonly string[]; falls?: DugFalls; /** a hall that falls: the stage's blocks it may use, by id (laid with it) */ blocks?: readonly number[]; /** the petals that lie in its rock, by id (DugFalls.finds, then .seeds), and last its prize */ finds?: readonly number[]; /** the wall right behind his carving, by id (SHUT, ENG-W7DIG), and the one at the hall's far side, for good */ shut?: readonly [number, number]; /** the blocks for the lumps of what fell, by id (dugLumps.ts, ENG-W7DIG) */ lumps?: readonly number[]; /** where they lie now: their two sides, their top and their row */ lies?: ReadonlyArray<{ x0: number; x1: number; y: number; r: number }>; /** the row whose way out is open through its right side (DugFalls.door), once it has fallen */ out?: number; /** what fell and lies there (rock, as `rows` says; it only looks its part) */ rubble?: readonly Dug[] }
/** a hall that still stands, `cols` across and `deep` rows under its air */
export const wholeHall = (cols: number, deep: number): string[] => ['.'.repeat(cols), ...Array.from({ length: deep }, () => '#'.repeat(cols))];
/**
 * THE HALL THAT FALLS WHERE HE DUG (7-6, the same page): it stands whole till he steps out on the sill; then all holds still for a breath, and every square he dug falls out at
 * once. `squares`: whole squares of his picture in the order he hollowed them, each once (pictures/picture.ts Square, ENG-W7DIG's list), or none yet:
 * then the picture hands them over when it is done (DugHallPiece.give) and it stands till then; `rock`, what the picture would not let him dig. A floor square of plain earth with a hollow right under it is THIN: it cracks,
 * and goes a breath after he treads on it; what `stands` on a bay goes with it. The floor under the sill is rock always. `door`: the square the way on begins in: as the hall falls a low
 * way opens from it through whatever is left of the hall to its right, and out at that height
 */
export interface Dug { readonly x: number; readonly y: number }
/**
 * THE CARVING IS THE ONLY WAY ON (READ-1 ran past both pictures on a held thumb; the lead, 12-23; ENG-W7DIG): a hall that is `shut` has a sheer wall in its first bay, right behind the picture, `at` px from
 * the hall's side, `wide`, and `high` over its floor, far over any leap. It stands so near that whoever only holds right comes to rest against it in reach of the carving, and goes in. It goes as the hall falls. A second one, at the hall's far side, stays for good: over the hall is no way past what he dug, after it either
 */
export const SHUT = { at: 290, wide: 30, high: 720 } as const;
export interface DugFalls { /** a wall behind the carving till it has fallen (SHUT) */ shut?: true; squares?: readonly Dug[]; rock?: readonly Dug[]; door: { c: number; r: number }; stands?: ReadonlyArray<DugStand | null>; /** so many seeds lie in its picture: each one he dug up is a petal in the hall, where it lay (PictureLook.found); one he left is not there */ seeds?: number; /** the story find (finds.ts id) that lies in its picture among them, once (dig.ts `r`): dug up it lies in the hall where it lay, as itself (plainFindArt.ts); left there, nobody ever sees it */ prize?: string; /** where they lie in it, by square (the level check digs to them: dugView.ts) */ seedsAt?: readonly Dug[]; prizeAt?: Dug; /** so many petals lie in the rock: when it has fallen they are on his crusts and in his rooms (dugFinds.ts, ENG-W7DIG) */ finds?: number; /** a floor between two of his own tunnels is thin as the hall's floor is: he can ride it down */ cracks?: boolean }
export type DugStand = 'petal' | 'heart';
/** the column of the sill he steps out on */
export const SILL = 0;
export const FALLS = {
  /** the temple's breath: from his step on the sill to the fall, and from his tread on a thin bay to its going (s) */
  breath: { normal: 2, easy: 2.5 },
  /** IT FALLS IN THE CARVING, at the size he dug it, and the picture opens over him: from his last square till his hands are his (s), the first time and after that; on Easy
   *  that much longer. The picture's own share of it is before the hall has it (pictureRun.ts FRAME.handed); of the rest: his lines crack till `crack`, the shafts go one
   *  after another from the first he dug till `gone`, and from `open` on the view goes in and it opens: of that, till `dive` it grows, and from `window` on the stage is seen through it */
  still: { first: 3, after: 2, easy: 1.5 }, crack: 0.2, gone: 0.52, open: 0.7, dive: 0.75, window: 0.6,
  /** a square's fall in the carving, till it is gone (s), and out in the hall */
  slab: 0.6, drop: 0.95,
  /** one he rode down breaks up under him this long after it has landed (s) */
  breaks: 0.3,
  /** he comes out where he went down: this far from the edge of his first shaft (px) */
  beside: 100,
  /** a thumb that came down while it fell stops him this far short of that edge (px) */
  brink: 16,
  /** and so long (s): a thumb held on takes him over then */
  lip: 0.9,
  /** this near an edge he dug, facing it, the view sinks to show where he would land (px) */
  near: 230,
} as const;
/** a square of rock's name, for the thin ones: in the hall's floor its column, and so on down */
export const thinKey = (h: DugHall, c: number, r: number): number => c + (r - 1) * dugCols(h);
export const thinAt = (h: DugHall, k: number): { c: number; r: number } => ({ c: k % dugCols(h), r: 1 + Math.floor(k / dugCols(h)) });
/** the squares that are thin in this hall (thinKey): earth, air right over and a hollow right under, not the sill, not rock, not over the way out or under it (its own stone
 *  holds that up). In the hall's floor; `cracks`: on every row, so that a floor between two of his own tunnels goes too */
export const thinOf = (h: DugHall): number[] => {
  const out: number[] = [], f = h.falls;
  for (let r = 1; r < (f?.cracks ? h.rows.length - 1 : 2); r++) for (let c = 0; c < dugCols(h); c++) {
    if ((r === 1 && c === SILL) || !rockAt(h, c, r) || rockAt(h, c, r - 1) || rockAt(h, c, r + 1)) continue;
    if (h.out !== undefined && (r === h.out - 1 || r === h.out + 1) && c > f!.door.c) continue;
    if ((f?.rock ?? []).some((q) => q.x === c && q.y === r)) continue;
    out.push(thinKey(h, c, r));
  }
  return out;
};
/** the same hall with these squares gone */
export const without = (h: DugHall, thin: readonly number[]): DugHall => ({ ...h, rows: h.rows.map((q, r) => (r ? [...q].map((s, c) => (thin.includes(thinKey(h, c, r)) ? '.' : s)).join('') : q)) });
/** the first shaft he dug down from the hall's floor, as seen from the sill: its column (the bay before it is whole, or it were the first), -1: none */
export const firstShaft = (h: DugHall): number => h.rows[1].indexOf('.');
/** the hall as his dig leaves it, all that joins the hall; and never without a road: if there is none, the door's own column is opened down to it, and `opened` says so */
export function fallen(h: DugHall): { hall: DugHall; opened: boolean; why: string } {
  const f = h.falls!, n = dugCols(h), his = f.squares ?? [], make = (sq: readonly Dug[]) => { const g: DugHall = { ...h, rows: hallOf(sq.filter((q) => !(q.x === SILL && q.y === 1)), n, h.rows.length) }, seen = airFrom(g); return { ...g, rows: g.rows.map((q, r) => [...q].map((s, c) => (s === '.' && !seen.has(r * n + c) ? '#' : s)).join('')) }; };
  // (the way on: plain, not his)
  const way = (g: DugHall): DugHall => ({ ...g, out: f.door.r, rows: g.rows.map((q, r) => (r === f.door.r ? q.slice(0, f.door.c + 1) + '.'.repeat(n - f.door.c - 1) : q)) });
  // (what he must get to is the way OUT, before the thin floor goes and after. Not the door's own square: with thin bays gone at both sides of it, it can hang in a lump that
  //  stands free, the way still open to him from its other end)
  const ok = (g: DugHall) => { if (rockAt(g, f.door.c, f.door.r)) return 'the door is not in his dig'; const w = way(g), end = { c: n, r: f.door.r }; return dugRoad(w, end) || dugRoad(without(w, thinOf(w)), end); };
  const hall = make(his), why = ok(hall);
  // (what fell lies at the foot of his great rooms, where that leaves him every road he had)
  if (!why) { const g = way(hall), end = { c: n, r: f.door.r }; return { hall: heap(g, (k) => !dugRoad(k, end) && !dugRoad(without(k, thinOf(k)), end)), opened: false, why }; }
  return { hall: way(make([...his, ...Array.from({ length: f.door.r }, (_, r) => ({ x: f.door.c, y: r + 1 }))])), opened: true, why };
}
/**
 * WHAT FELL LIES AT THE BOTTOM (the lead, 12-23): a child who digs everything gets steps, not one great empty room. Where HEAP.wide columns and more stand open side by side,
 * HEAP.tall rows and more, the stone lies in a heap at their foot, a row high at its two sides and a row more each column in, never nearer the roof than HEAP.head rows
 * and never in the way out. A shaft, and his tunnels, stay as he dug them; and a column's stone lies there only if every road he had is still there (`ok`)
 */
export const HEAP = { wide: 3, tall: 4, head: 3, most: 3 } as const;
export function heap(h: DugHall, ok: (h: DugHall) => boolean): DugHall {
  const n = dugCols(h), d = h.falls!.door, R = h.rows.length;
  // (each column's tallest open stretch under the hall's floor)
  const runs = Array.from({ length: n }, (_, c) => { let best = { a: 0, b: -1 }; for (let r = 1; r < R; r++) { if (rockAt(h, c, r)) continue; let e = r; while (e + 1 < R && !rockAt(h, c, e + 1)) e++; if (e - r > best.b - best.a) best = { a: r, b: e }; r = e; } return best; });
  const tall = (c: number) => runs[c].b - runs[c].a + 1 >= HEAP.tall, joins = (c: number) => tall(c) && tall(c + 1) && Math.min(runs[c].b, runs[c + 1].b) - Math.max(runs[c].a, runs[c + 1].a) + 1 >= HEAP.tall - 1;
  const lay = (rubble: readonly Dug[]): DugHall => { const at = new Set(rubble.map((q) => q.y * n + q.x)); return { ...h, rubble, rows: h.rows.map((q, r) => [...q].map((s, c) => (at.has(r * n + c) ? '#' : s)).join('')) }; };
  let rubble: Dug[] = [];
  for (let c = 0; c < n; c++) {
    if (!tall(c)) continue;
    let e = c; while (e + 1 < n && joins(e)) e++;
    // (from its middle out: the tallest first)
    if (e - c + 1 >= HEAP.wide) for (const k of Array.from({ length: e - c + 1 }, (_, i) => c + i).sort((p, q) => Math.abs(p - (c + e) / 2) - Math.abs(q - (c + e) / 2))) {
      const { a, b } = runs[k];
      for (let high = Math.min(HEAP.most, b - a + 1 - HEAP.head, Math.min(k - c, e - k) + 1); high > 0; high--) {
        const pile = Array.from({ length: high }, (_, i) => ({ x: k, y: b - i })), next = [...rubble, ...pile];
        if (pile.some((q) => q.y === d.r && q.x >= d.c) || !ok(lay(next))) continue;
        rubble = next;
        break;
      }
    }
    c = e;
  }
  return rubble.length ? lay(rubble) : h;
}
/**
 * THE LAW OF THE HOLE (the lead, 12-23): sideways a deep leap can't be seen to its end, so nothing under the hall's floor may hurt him, there is always a floor, and no fall in there costs him a heart, however deep. Whatever a level
 * lays in there, but for things to pick up, is refused, in words: anything of the stage with a place of its own in it, whatever kind it is and whoever adds it later. `own`: the hall's own blocks
 */
export function holeFaults(h: DugHall, stage: object, own: readonly number[] = h.blocks ?? []): string[] {
  const x0 = h.x0, x1 = leftOf(h, dugCols(h)), y0 = h.y + 4, y1 = topOf(h, h.rows.length) - 1, out: string[] = [], seen = new Set<object>(), num = (q: unknown): q is number => typeof q === 'number' && Number.isFinite(q);
  const look = (o: unknown, path: string, deep: number) => {
    if (!o || typeof o !== 'object' || seen.has(o) || deep > 5) return;
    seen.add(o);
    if (Array.isArray(o)) { o.forEach((q) => look(q, path, deep + 1)); return; }
    const q = o as Record<string, unknown>, a = [q.x, q.x0].find(num), t = [q.y, q.y0, q.top, q.floor].find(num);
    if (a !== undefined && t !== undefined) {
      const w = [q.x1, num(q.width) ? a + q.width : undefined, num(q.w) ? a + q.w : undefined].find(num) ?? a, f = [q.y1, q.bottom, num(q.height) ? t + q.height : undefined, num(q.h) ? t + q.h : undefined].find(num) ?? t;
      if (Math.max(a, w) > x0 && Math.min(a, w) < x1 && Math.max(t, f) > y0 && Math.min(t, f) < y1 && !own.includes(q.id as number)) out.push(`the dug hall: nothing may stand under its floor but what he can pick up (${path} at ${Math.round(a)}, ${Math.round(t)}): a leap in there is not seen to its end`);
    }
    for (const [k, v] of Object.entries(q)) if (v && typeof v === 'object') look(v, `${path}.${k}`, deep + 1);
  };
  for (const [k, v] of Object.entries(stage)) if (v && typeof v === 'object' && k !== 'collectibles' && k !== 'dug' && k !== 'config') look(v, k, 0);
  const water = (stage as { waterY?: number }).waterY;
  if (num(water) && water < y1) out.push(`the dug hall: the water that costs a life (y ${Math.round(water)}) stands over its foot (${Math.round(y1)})`);
  return out;
}
export const dugCols = (h: DugHall): number => h.rows[0].length;
/** does this picture hang over the hall's floor: then it falls where he dug in that one (ENG-W7DIG) */
export const dugOver = (h: DugHall, w: { x: number; floor: number }): boolean => Math.abs(w.floor - h.y) < 1 && w.x > h.x0 && w.x < h.x0 + dugCols(h) * BAY.w;
/** is square (c, r) rock? Over row 0 all is air; round the picture, at its sides and under it, all is rock */
export const rockAt = (h: DugHall, c: number, r: number): boolean => r <= 0 ? false : r >= h.rows.length || c < 0 || (c >= dugCols(h) ? r !== h.out : h.rows[r][c] !== '.');
export const leftOf = (h: DugHall, c: number): number => h.x0 + c * BAY.w;
export const topOf = (h: DugHall, r: number): number => h.y + (r - 1) * BAY.h;
export const colAt = (h: DugHall, x: number): number => Math.floor((x - h.x0) / BAY.w);
export const rowAt = (h: DugHall, y: number): number => Math.floor((y - h.y) / BAY.h) + 1;

/** the squares he dug as rows */
export function hallOf(squares: readonly Dug[], cols: number, rows: number): string[] {
  const g = Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, () => (r === 0 ? '.' : '#')));
  for (const { x, y } of squares) if (y >= 0 && y < rows && x >= 0 && x < cols) g[y][x] = '.';
  return g.map((q) => q.join(''));
}
/** what is wrong with a hall, in words: [] is good */
export function dugFaults(h: DugHall): string[] {
  const out: string[] = [], n = h.rows[0]?.length ?? 0;
  if (h.rows.length < 2 || n < 1) return ['the dug hall: a row of air and one of rock at the least'];
  if (h.rows.some((q) => q.length !== n || /[^.#]/.test(q))) out.push("the dug hall: rows of the same length, '.' dug and '#' rock");
  if (h.rows[0].includes('#')) out.push("the dug hall: row 0 is the hall's own air, all of it open");
  const f = h.falls;
  if (f) {
    if (h.rows.slice(1).some((q) => q.includes('.'))) out.push('the dug hall: one that falls stands whole till it does (wholeHall)');
    if (f.door.r < 1 || f.door.r >= h.rows.length || f.door.c < 0 || f.door.c >= n) out.push(`the dug hall: no square at the door's ${f.door.c}, ${f.door.r}`);
    if (f.stands && f.stands.length !== n) out.push(`the dug hall: ${f.stands.length} things for ${n} bays (null for none)`);
    if ((f.finds ?? 0) < 0 || (f.finds ?? 0) > 6) out.push(`the dug hall: ${f.finds} petals in its rock: six at most`);
    if ((f.seeds ?? 0) < 0 || (f.seeds ?? 0) > 6) out.push(`the dug hall: ${f.seeds} seeds in its picture: six at most`);
    if (f.stands?.[SILL]) out.push('the dug hall: nothing stands on the sill, he steps out there');
    if (!out.length && f.squares) { const g = fallen(h); if (g.opened) out.push(`the dug hall: its first dig leaves no road: ${g.why}`); }
  }
  // (he digs from the hall in: a hollow nobody could have dug is a mistake in the row)
  const seen = airFrom(h);
  h.rows.forEach((q, r) => [...q].forEach((s, c) => { if (s === '.' && !seen.has(r * n + c)) out.push(`the dug hall: the hollow at column ${c}, row ${r} is joined to nothing he dug from`); }));
  return out;
}
/** every dug square joined to the hall, side to side */
export function airFrom(h: DugHall): Set<number> {
  const n = dugCols(h), seen = new Set<number>(Array.from({ length: n }, (_, c) => c)), todo = [...seen];
  while (todo.length) { const q = todo.pop()!, c = q % n, r = (q - c) / n; for (const [a, b] of [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]] as const) if (a >= 0 && a < n && b >= 0 && b < h.rows.length && !rockAt(h, a, b) && !seen.has(b * n + a)) { seen.add(b * n + a); todo.push(b * n + a); } }
  return seen;
}
/** its rock as solid blocks: runs of a row, joined down where the row under has the same, so no wall and no floor has a seam in it */
export function dugBlocks(h: DugHall): Array<{ x: number; y: number; w: number; h: number }> {
  const out: Array<{ c0: number; c1: number; r0: number; r1: number }> = [], n = dugCols(h);
  for (let r = 1; r < h.rows.length; r++) for (let c = 0; c < n; c++) {
    if (!rockAt(h, c, r)) continue;
    let e = c; while (e + 1 < n && rockAt(h, e + 1, r)) e++;
    const over = out.find((q) => q.r1 === r - 1 && q.c0 === c && q.c1 === e);
    if (over) over.r1 = r; else out.push({ c0: c, c1: e, r0: r, r1: r });
    c = e;
  }
  return out.map((q) => ({ x: leftOf(h, q.c0), y: topOf(h, q.r0), w: (q.c1 - q.c0 + 1) * BAY.w, h: (q.r1 - q.r0 + 1) * BAY.h }));
}

/** how he holds it: under a roof, or a wall on his side `d`. `hx`, `hy`: his hand, on the edge. `turn`: going round a corner of rock, u of the way */
export interface DugHold {
  on: 'roof' | 'wall'; d: -1 | 1; hx: number; hy: number;
  turn?: { u: number; from: { x: number; y: number }; to: { x: number; y: number }; bow: { x: number; y: number }; then: 'roof' | 'wall' | 'floor'; d: -1 | 1; hx: number; hy: number };
  /** the thumb that brought him has been off it (a roof is let go of by a fresh one) */
  fresh: boolean;
  /** how long up has been held (s) */
  up?: number;
  /** how fast he slides down it now (px/s), and how long down has been held on it (s) */
  slide?: number;
  down?: number;
  /** a thumb that pushes at the wall he holds moves nothing; after DUG.look of it he looks back over his shoulder and down (s: how long it has; how far his head has turned, 0..1) */
  press?: number;
  look?: number;
  /** how long down has been held on under a roof by the thumb that brought him (s) */
  under?: number;
  /** up held at a wall's top took him under its roof, and on it this way, to the end that leads up: for as long as up is held, the thumb leaning into that wall or not */
  out?: -1 | 1;
  /** a jump pressed as he turned on to it, and the way it leaned: his as soon as he holds */
  leap?: -1 | 0 | 1;
  /** the thumb that walked him off is still down, away from the wall: for so long since he has hold (s); undefined once it has been anything else */
  kept?: number;
  /** he slipped into this hold and has not climbed from it: thumb down lets go at once, where on any other wall it climbs down (the lead, 12-23) */
  slip?: boolean;
}
export interface DugPad { x: -1 | 0 | 1; y: -1 | 0 | 1; jump: boolean; lean: -1 | 0 | 1 }
/** is there still rock where his hand is, or is coming to (a floor square can go from under it) */
export const holdsOn = (h: DugHall, s: DugHold): boolean => {
  const q = s.turn ? { on: s.turn.then, d: s.turn.d, hx: s.turn.hx, hy: s.turn.hy } : s;
  return q.on === 'roof' ? rockAt(h, colAt(h, q.hx), rowAt(h, q.hy + 1) - 1) : rockAt(h, colAt(h, q.hx + q.d), rowAt(h, q.hy + 0.01));
};
/** where his feet are; `off`: what let him go: up on a floor (or down on one), let go, a leap */
export interface DugPlace { x: number; y: number; vx: number; vy: number; off: null | 'floor' | 'drop' | 'leap'; /** a leap pressed before he held: the way it leaned */ lean?: -1 | 0 | 1 }

const feet = (q: Pick<DugHold, 'on' | 'd' | 'hx' | 'hy'>) => ({ x: q.on === 'roof' ? q.hx : q.hx - q.d * DUG.body, y: q.hy + HANG_DROP });
/** the wall's face at column c's side d */
const face = (h: DugHall, c: number, d: -1 | 1): number => leftOf(h, d > 0 ? c + 1 : c);

/** he goes round a corner: `bow`: how far out of the straight way his body swings */
function round(s: DugHold, then: 'roof' | 'wall' | 'floor', d: -1 | 1, hx: number, hy: number, to: { x: number; y: number }, bow: { x: number; y: number }) { s.turn = { u: 0, from: feet(s), to, bow, then, d, hx, hy }; }

/**
 * can he take hold from here? His feet at (x, y), were at `from`. `up`: the thumb asks for a hold (a flick up, or held up); on a floor by a wall he
 * takes the wall; at a floor's end, thumb down, he goes over it. In the air a wall he steers into takes him, and a roof his hands come up to
 */
export function dugGrab(h: DugHall, x: number, y: number, from: { x: number; y: number }, pad: { x: -1 | 0 | 1; up: boolean; down: number; grounded: boolean }): DugHold | null {
  const c = colAt(h, x);
  if (x < leftOf(h, 0) - DUG.near || x > leftOf(h, dugCols(h)) + DUG.near) return null;
  if (pad.grounded) {
    const r = rowAt(h, y - 2);
    // (over the end of the floor he stands on, onto its side)
    // (his middle may be past it already: he stands on it by his heels)
    for (const d of [-1, 1] as const) if (pad.down >= CLAW.press) {
      const f = [c, c - d].find((k) => rockAt(h, k, r + 1) && !rockAt(h, k, r) && Math.abs(face(h, k, d) - x) <= DUG.lip);
      if (f === undefined || rockAt(h, f + d, r + 1) || rockAt(h, f + d, r)) continue;
      const s: DugHold = { on: 'wall', d: -d as -1 | 1, hx: face(h, f, d), hy: topOf(h, r + 1) + DUG.top + 4, fresh: false };
      s.turn = { u: 0, from: { x, y }, to: feet(s), bow: { x: d * CLAW.out, y: 0 }, then: 'wall', d: s.d, hx: s.hx, hy: s.hy };
      return s;
    }
    if (!pad.up) return null;
    for (const d of [-1, 1] as const) if (rockAt(h, c + d, r) && Math.abs(face(h, c, d) - x) <= DUG.near && pad.x !== -d) {
      return { on: 'wall', d, hx: face(h, c, d), hy: Math.max(topOf(h, r), y - HANG_DROP - 6), fresh: true };
    }
    return null;
  }
  const hy = y - HANG_DROP, hr = rowAt(h, y - HAND_REACH);
  for (const d of [-1, 1] as const) if (pad.x === d && rockAt(h, c + d, hr) && !rockAt(h, c, hr) && Math.abs(face(h, c, d) - x) <= DUG.reach) {
    // (his hands under the rock's foot or over its head are brought onto it)
    const lo = topOf(h, hr), hand = Math.max(lo + (rockAt(h, c + d, hr - 1) || rockAt(h, c, hr - 1) ? 0 : DUG.top + 2), Math.min(lo + BAY.h, hy));
    if (!rockAt(h, c, rowAt(h, hand + HANG_DROP - 2))) return { on: 'wall', d, hx: face(h, c, d), hy: hand, fresh: true };
  }
  // (a roof: his hands came up to it, and the thumb is up)
  if (pad.up && c < dugCols(h)) {
    const a = from.y - HAND_REACH, b = y - HAND_REACH, r = rowAt(h, y - 20), roof = topOf(h, r);
    // (hopping on he is not reaching for the roof, though his thumb is up: straight up, he is. READ-1 stuck to every tunnel he hopped in)
    if (pad.x) return null;
    if (rockAt(h, c, r - 1) && !rockAt(h, c, r) && Math.min(a, b) <= roof + CLAW.under && Math.max(a, b) >= roof - CLAW.over) return { on: 'roof', d: 1, hx: clampRoof(h, c, r, x), hy: roof, fresh: true };
  }
  return null;
}
/** HE WALKED OFF A DEEP EDGE OF HIS OWN, last on the floor at (x, y), going `d`: the wall under it, to catch (null: none, or not deep). The engine lets him take it once the time a late
 *  jump is forgiven has run out (dugMove), so whoever meant to jump has jumped */
export function dugCatch(h: DugHall, x: number, y: number, d: -1 | 1): DugHold | null {
  const r = rowAt(h, y - 2), c = colAt(h, x), e = [c, c - d].find((k) => rockAt(h, k, r + 1) && !rockAt(h, k, r));
  if (e === undefined || Math.abs(face(h, e, d) - x) > DUG.lip) return null;
  for (let i = 0; i <= DUG.deep; i++) if (rockAt(h, e + d, r + i)) return null;
  return { on: 'wall', d: -d as -1 | 1, hx: face(h, e, d), hy: topOf(h, r + 1) + DUG.top + 4, fresh: true, kept: 0, slip: true };
}
/** he takes it from where he is: over to it, turning round */
export function dugTurnTo(s: DugHold, x: number, y: number): DugHold {
  s.turn = { u: 0, from: { x, y }, to: feet(s), bow: { x: 0, y: 0 }, then: 'wall', d: s.d, hx: s.hx, hy: s.hy };
  return s;
}
/** on a roof in square (c, r): his hand no nearer to a wall beside it than his body's room */
const clampRoof = (h: DugHall, c: number, r: number, x: number): number =>
  Math.max(leftOf(h, c) + (rockAt(h, c - 1, r) ? DUG.body : 0), Math.min(leftOf(h, c + 1) - (rockAt(h, c + 1, r) ? DUG.body : 0), x));

/** how fast he goes down this wall now, thumb down held (DUG.slide) */
function slides(h: DugHall, s: DugHold, c: number, r: number, dt: number): number {
  const S = DUG.slide;
  // (its end: a floor under his feet, or the rock's own foot)
  let k = r; while (rockAt(h, c + s.d, k + 1) && !rockAt(h, c, k + 1)) k++;
  const left = topOf(h, k + 1) - (rockAt(h, c, k + 1) ? HANG_DROP : 0) - s.hy;
  s.down = (s.down ?? 0) + dt;
  if (s.slide === undefined && (left < S.after || s.down < S.hold)) return DUG.climb;
  s.slide = Math.max(DUG.climb, Math.min(S.v, (s.slide ?? DUG.climb) + S.gain * dt, DUG.climb + S.ease * left));
  return s.slide;
}
/** hanging at x under the roof of row r in column c: the way to its nearest end with open shaft over it (up round the corner), 0: neither end has one */
function upFrom(h: DugHall, c: number, r: number, x: number): -1 | 0 | 1 {
  let best: -1 | 0 | 1 = 0, far = Infinity;
  for (const d of [-1, 1] as const) for (let k = c; k >= 0 && k < dugCols(h) && !rockAt(h, k, r); k += d) if (!rockAt(h, k, r - 1)) { const at = Math.abs((d < 0 ? leftOf(h, k + 1) : leftOf(h, k)) - x); if (at < far) { far = at; best = d; } break; }
  return best;
}
/** he hangs from a roof one end of which leads up: there up is a way to go, held or fresh, as on the wall he came from, and to a thumb it is one climb (engine.ts onVine; READ-1, 12-24) */
export const roofLeadsUp = (h: DugHall, s: DugHold): boolean => s.on === 'roof' && upFrom(h, colAt(h, s.hx), rowAt(h, s.hy + 1), s.hx) !== 0;
/** one frame of holding on: changes `s`, says where his feet are and whether he left it */
export function dugStep(h: DugHall, s: DugHold, pad: DugPad, dt: number): DugPlace {
  if (pad.y !== 1) s.fresh = true;
  s.up = pad.y < 0 ? (s.up ?? 0) + dt : 0;
  if (s.turn && pad.jump) s.leap = pad.lean;
  if (pad.x !== -s.d || pad.y || pad.jump) s.kept = undefined;
  const was = s.turn ? null : feet(s), at = (off: DugPlace['off'] = null): DugPlace => { const p = feet(s); return { ...p, vx: was ? (p.x - was.x) / dt : 0, vy: was ? (p.y - was.y) / dt : 0, off }; };
  if (s.turn) {
    s.slide = s.down = s.under = undefined;
    s.press = s.look = 0;
    const q = s.turn;
    q.u = Math.min(1, q.u + dt / DUG.turn);
    const k = q.u * q.u * (3 - 2 * q.u), b = Math.sin(q.u * Math.PI);
    if (q.u < 1) return { x: q.from.x + (q.to.x - q.from.x) * k + q.bow.x * b, y: q.from.y + (q.to.y - q.from.y) * k + q.bow.y * b, vx: 0, vy: 0, off: null };
    s.turn = undefined;
    if (q.then === 'floor') return { ...q.to, vx: 0, vy: 0, off: 'floor' };
    Object.assign(s, { on: q.then, d: q.d, hx: q.hx, hy: q.hy });
    return at();
  }
  if (s.on === 'roof') {
    const r = rowAt(h, s.hy + 1);
    s.under = pad.y === 1 ? (s.under ?? 0) + dt : undefined;
    if (s.under !== undefined && (s.fresh || s.under >= DUG.down)) return at('drop');
    // (a jump off a roof is only letting go of it: up there is nothing to leap to, and READ-1 pressed it and nothing came)
    if (pad.jump) return at('drop');
    // (up held: to the nearest end of this roof that leads up, and round it. ENG-W6MUD climbed past a pocket of his own, took its roof, and "up" did nothing for 12 s)
    if (pad.y >= 0) s.out = undefined;
    if (pad.y < 0 && (!pad.x || pad.x === -(s.out ?? 0))) { const d = s.out ?? upFrom(h, colAt(h, s.hx), r, s.hx); if (d) pad = { ...pad, x: d, y: 0 }; }
    if (!pad.x) return at();
    const c = colAt(h, s.hx - pad.x * 0.01), X = face(h, c, pad.x), nx = s.hx + pad.x * CLAW.speed * dt;
    // (out by the way out: the roof over that is the level's own, how long nobody here knows. The hall's ends with the hall, and there he lets go: DIRECT-58, ENG-W7DIG)
    if (pad.x > 0 && nx >= leftOf(h, dugCols(h))) return at('drop');
    if (rockAt(h, c + pad.x, r)) {
      // INNER corner: roof into wall. His hand comes to the corner, and the wall is his
      if ((X - pad.x * DUG.body - nx) * pad.x <= 0) Object.assign(s, { on: 'wall', d: pad.x, hx: X, hy: s.hy });
      else s.hx = nx;
      return at();
    }
    if ((X - nx) * pad.x > 0 || rockAt(h, c + pad.x, r - 1)) { s.hx = nx; return at(); }
    // OUTER corner: the roof's rock ends: round it, onto its side
    s.hx = X;
    const d = -pad.x as -1 | 1, hy = s.hy - 4;
    round(s, 'wall', d, X, hy, { x: X - d * DUG.body, y: hy + HANG_DROP }, { x: 0, y: 0 }); // (his hand stays on the corner: swung out, he hung from nothing)
    return at();
  }
  const c = colAt(h, s.hx - s.d), wall = rowAt(h, s.hy + 0.01), early = s.leap;
  s.leap = s.out = undefined;
  if (early !== undefined && early !== s.d) return { ...at('leap'), lean: early };
  if (pad.jump && pad.lean !== s.d) return at('leap');
  // (a jump that leans into the wall is only up, but under a roof that leads up nowhere there is no up: there it lets him off, away from the wall)
  if (pad.jump && rockAt(h, c, wall - 1) && s.hy - topOf(h, wall) <= DUG.corner && !upFrom(h, c, wall, s.hx - s.d * DUG.body)) return { ...at('leap'), lean: -s.d as -1 | 1 };
  if (pad.y < 0) s.slip = undefined;
  if (s.slip && pad.y > 0) return at('drop');
  if (s.kept !== undefined && (s.kept += dt) >= DUG.hang) return at('drop');
  // (at a wall's top under a roof, the thumb away from the wall: on along the roof. So with up held as well, and from a little lower, up the last of it first: a finger let go of up some px too soon hung in that
  //  corner for good, "left" doing nothing; ENG-W6MUD's film of 7-6, 12-24)
  const under0 = pad.x === -s.d && pad.y <= 0 && rockAt(h, c, wall - 1) ? s.hy - topOf(h, wall) : Infinity;
  if (under0 <= 6) {
    Object.assign(s, { on: 'roof', hx: s.hx - s.d * DUG.body, hy: topOf(h, wall) });
    return at();
  }
  if (under0 <= DUG.corner) pad = { ...pad, x: 0, y: -1 };
  // (steered toward the rock at its foot, where there is room under it: round it)
  if (pad.x === s.d && !pad.y) { const r = rowAt(h, s.hy + 0.01); if (!rockAt(h, c + s.d, r + 1) && !rockAt(h, c, r + 1) && topOf(h, r + 1) - s.hy < DUG.foot) pad = { ...pad, y: 1 }; }
  if (pad.y !== 1) s.slide = s.down = undefined;
  // (holding on is always safe: a push at the wall is only a look down; the lead, 12-23)
  s.press = pad.x === s.d && !pad.y ? (s.press ?? 0) + dt : 0;
  s.look = pad.y ? 0 : Math.max(0, Math.min(1, (s.look ?? 0) + (s.press >= DUG.look ? dt : -dt) / DUG.turnHead));
  if (!pad.y) return at();
  const ny = s.hy + (pad.y < 0 ? -DUG.climb : slides(h, s, c, wall, dt)) * dt;
  if (pad.y < 0) {
    const top = topOf(h, wall);
    if (rockAt(h, c, wall - 1)) { // INNER: a roof over him
      s.hy = Math.max(top, ny);
      // (and up goes on: along it, to the end of it that leads up. In that corner up, right, up and right, and a jump that leaned right were all dead: DIRECT-64 found him there twice in 144 runs of 7-6. The lead, 12-24:
      //  of the three natural thumbs, the way the road goes, up and a flick up, one always moves him)
      const x = s.hx - s.d * DUG.body, d = s.hy > top ? 0 : upFrom(h, c, wall, x);
      if (d) Object.assign(s, { on: 'roof', hx: x, hy: top, out: d });
      return at();
    }
    if (rockAt(h, c + s.d, wall - 1)) { s.hy = ny; return at(); } // (the wall goes on)
    s.hy = ny;
    if (ny > top + DUG.top) return at();
    if (s.up < DUG.flick) { s.hy = top + DUG.top; return at(); }
    // OUTER: the wall's head: up on it
    round(s, 'floor', s.d, s.hx, top, { x: s.hx + s.d * (DUG.body - 4), y: top }, { x: 0, y: -10 });
    return at();
  }
  // (down: a floor under his feet)
  const under = rowAt(h, ny + HANG_DROP - 0.01), row = rowAt(h, ny + 0.01);
  if (rockAt(h, c, under)) { s.hy = topOf(h, under) - HANG_DROP; return at('floor'); }
  if (rockAt(h, c + s.d, row)) { s.hy = ny; return at(); }
  // OUTER: the wall's foot: round it, under its rock
  const roof = topOf(h, row), hx = s.hx + s.d * 6;
  s.hy = roof;
  round(s, 'roof', s.d, hx, roof, { x: hx, y: roof + HANG_DROP }, { x: 0, y: 0 });
  return at();
}

// ───────────── the edge as a map, and the check that a dig leaves a road
/** a side of a dug square he can be on: its floor, a wall of it, its roof */
export type DugSide = 'F' | 'L' | 'R' | 'C';
export interface DugNode { c: number; r: number; s: DugSide }
/** what the hand may do, for a check of the check: all of it, unless said */
export interface DugCan { wall: boolean; roof: boolean; inner: boolean; outer: boolean }
const ALL: DugCan = { wall: true, roof: true, inner: true, outer: true };
export const nodeKey = (q: DugNode): string => `${q.c},${q.r},${q.s}`;
/** (in the hall's own row the banks at its two sides count: up out of a shaft at the picture's edge he stands on one; so does the first of the way out) */
const open = (h: DugHall, c: number, r: number) => r === 0 ? c >= -1 && c <= dugCols(h) : c >= 0 && c < dugCols(h) + (r === h.out ? 1 : 0) && r > 0 && !rockAt(h, c, r);
/** the sides of square (c, r) he can be on */
export function sidesOf(h: DugHall, c: number, r: number, can: DugCan = ALL): DugNode[] {
  const out: DugNode[] = [];
  if (!open(h, c, r)) return out;
  if (rockAt(h, c, r + 1)) out.push({ c, r, s: 'F' });
  if (r > 0 && can.wall) { if (rockAt(h, c - 1, r)) out.push({ c, r, s: 'L' }); if (rockAt(h, c + 1, r)) out.push({ c, r, s: 'R' }); }
  if (r > 0 && can.roof && c < dugCols(h) && rockAt(h, c, r - 1)) out.push({ c, r, s: 'C' });
  return out;
}
/** along the edge from one side to the next, by hand and foot: never a drop */
export function alongFrom(h: DugHall, q: DugNode, can: DugCan = ALL): DugNode[] {
  const out: DugNode[] = [], has = (c: number, r: number, s: DugSide) => { const n = sidesOf(h, c, r, can).find((k) => k.s === s); if (n) out.push(n); };
  const { c, r, s } = q, level = s === 'F' || s === 'C';
  if (can.inner) for (const t of (level ? ['L', 'R'] : ['F', 'C']) as DugSide[]) has(c, r, t);
  if (level) for (const d of [-1, 1]) { if (!open(h, c + d, r)) continue; const v = r + (s === 'F' ? 1 : -1); if (rockAt(h, c + d, v)) has(c + d, r, s); else if (can.outer) has(c + d, v, d > 0 ? 'L' : 'R'); }
  else for (const d of [-1, 1]) { if (!open(h, c, r + d)) continue; const w = c + (s === 'L' ? -1 : 1); if (rockAt(h, w, r + d)) has(c, r + d, s); else if (can.outer) has(w, r + d, d < 0 ? 'F' : 'C'); }
  return out;
}
/** where he lands if he lets go there */
export function dropFrom(h: DugHall, q: DugNode): DugNode | null { let r = q.r; while (!rockAt(h, q.c, r + 1)) r++; return q.s === 'F' ? null : { c: q.c, r, s: 'F' }; }
/** everywhere he can get to from there */
export function reachFrom(h: DugHall, from: DugNode, can: DugCan = ALL): Map<string, DugNode> {
  const seen = new Map([[nodeKey(from), from]]), todo = [from];
  while (todo.length) { const q = todo.pop()!, d = dropFrom(h, q); for (const n of [...alongFrom(h, q, can), ...(d ? [d] : [])]) if (!seen.has(nodeKey(n))) { seen.set(nodeKey(n), n); todo.push(n); } }
  return seen;
}
/** DOES THIS DIG LEAVE A ROAD: from every side of every square he can ever be on, can he get back to the sill, where his carving hangs, and to the door's square? '' yes; else from where not. For
 *  his own dig, the moment he steps out */
export function dugRoad(h: DugHall, door?: { c: number; r: number }, can: DugCan = ALL): string {
  // (every place is asked by asking the other way round: who can reach the hall, who can reach the door)
  const all: DugNode[] = [], back = new Map<string, DugNode[]>(), n = dugCols(h);
  for (let r = 0; r < h.rows.length; r++) for (let c = -1; c <= n; c++) all.push(...sidesOf(h, c, r, can));
  for (const q of all) { const d = dropFrom(h, q); for (const t of [...alongFrom(h, q, can), ...(d ? [d] : [])]) (back.get(nodeKey(t)) ?? back.set(nodeKey(t), []).get(nodeKey(t))!).push(q); }
  const who = (goal: DugNode[]) => { const seen = new Set(goal.map(nodeKey)), todo = [...goal]; while (todo.length) for (const q of back.get(nodeKey(todo.pop()!)) ?? []) if (!seen.has(nodeKey(q))) { seen.add(nodeKey(q)); todo.push(q); } return seen; };
  const hall = who(all.filter((q) => q.r === 0 && q.c === SILL)), out = door && !rockAt(h, door.c, door.r) ? who(all.filter((q) => q.c === door.c && q.r === door.r)) : null;
  for (const q of all) {
    if (!hall.has(nodeKey(q))) return `no way back to the sill from ${nodeKey(q)}`;
    if (out && !out.has(nodeKey(q))) return `no way to the door from ${nodeKey(q)}`;
  }
  return '';
}
/** the moments a line may wait on, the same for every hall of a level (kept once they have come, so a line that waits goes at the first): it is about to fall, it has, a bay went under him, the road had to be opened (never, says the check) */
export const DUG_MOMENTS = { breath: 'dug:breath', fell: 'dug:fell', bay: 'dug:bay', opened: 'dug:opened' } as const;
