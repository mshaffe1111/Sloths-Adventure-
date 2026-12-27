/**
 * THE GOLEM'S HALL (7-9; BurgerTime): the floors of a hall are pieces of him, and three stone sentries walk after Pokey, a breath behind. When ALL FOUR are on a piece it goes:
 *   air under it     down a floor. There it feels for a hand beside it, the wall's or another piece's. A hand: it stays, and is floor. None: it closes on air, twice, and carries everybody
 *                    back up; nothing is lost
 *   floor under it   it stands up on its fingers, a floor, with everybody on it, lies down there and pulls them in
 * ONE RULE, ALWAYS (the lead, 7:26 PM, after a first cold play): he stands on it, one breath, it goes; never a jump, and never while he only walks over it (READ-2). A piece he walks on to goes as soon as he stands and all four are on; one he is set
 * down on, or that has just carried them, once he has stood still on it for a breath, its fingers lifting one after another. A hop ("again!") only spares him the breath. The rule and the numbers are DIRECT-54's plan (qa-reports/DIRECT-79) and SCOUT-W7's gray page
 * (design/v2/w7-halls-page, b87c687f1), held against that page for every place halls 3, 6 and 8 can be in: hall.test.ts. Pure: no canvas, no engine, no stage. pieces/hallPiece.ts runs it.
 * All x and y are the hall's own: x 0 at its left wall, floor f at y f * HALL.floor.
 */
import type { Platform } from './types.ts';

export const HALL = {
  /** a piece is this wide and thick, a ledge between two this wide, floors this far apart (px) */
  piece: 190, ledge: 22, thick: 44, floor: 200,
  /** all four on it for this long and it goes (s); set down on it, or carried by it a moment ago: he stands still for one breath, which hall 1 teaches, from hall 2 on for a quick one (the lead, 9:50 PM: his thumb was off for half the level); and for a long one where it would
   *  only take them back: a child who thinks for 2 to 5 s before he moves was carried to and fro while he thought (ENG-BOTS2: 28 rides in hall 7, which needs 3) (s) */
  counts: 0.35, breath: 1.2, quick: 0.5, think: 6,
  /** on a ride the three copy his hop, one after the other: the first so long after him, each so long after the one before, so long and so high (s, s, s, px) */
  copy: { after: 0.16, each: 0.13, long: 0.42, high: 30 },
  /** he stands near a piece's end and there is no room behind him for all three: after this long those without go round to his other side (the lead, 5:38 PM: nobody should have to guess a pixel) (s) */
  round: 1,
  /** THE RIGHT ONE STIRS (the lead, 5:14 PM): after this many wrong rides from the same place the piece that is next lifts one finger, this long, every so often (s). No word, no arrow */
  stirs: { after: 2, easy: 1, up: 0.9, every: 2.4 },
  /** the three: how fast (px/s), how far behind (s), shoulder to shoulder, and shoved up when one lacks a little (px) */
  march: 190, lag: 0.5, gap: 32, tight: 22,
  /** he stands on a piece already: the last so many px to him they run, so fast (px, px/s) */
  run: { last: 100, pace: 340 },
  /** on the way down: its pull and its pace; up: the shove before, its pull and its pace: slow enough for the four petals of a ride (px/s2, px/s, s) */
  down: { pull: 620, pace: 190 }, home: { pull: 900, pace: 300 }, up: { shove: 0.75, pull: 420, pace: 155 },
  /** feeling for a hand: held after; or both hands closed on air, twice, before it goes back (s) */
  held: 0.5, missed: 1.35, stuck: 1.3,
  /** he and the three keep this far from its ends while it rides (px) */
  rim: 40, theirs: 12,
  /** pushed up against the wall he stands on the ledge, a foot from the piece: he counts as on it this far off its end; as it goes he is brought in this fast (px, px/s) */
  reach: 10, brought: 240,
  /** the floors' depth in the engine (physics.ts WALL_H: a wall from the side); his height: his head stops at a floor over him; and under a hole he goes no higher than this, a hand short
   *  of its lip (px) */
  deep: 50, tall: 84, hop: 158,
} as const;
const { piece: PW, ledge: LW, floor: FH } = HALL;

export interface HallRow {
  /** how many floors */
  floors: number;
  /** by column, left to right: the floors its pieces lie on */
  cols: readonly (readonly number[])[];
  /** plain floor, [column, floor] */
  solid: ReadonlyArray<readonly [number, number]>;
  /** where a wall holds out a hand: L or R, and the floor */
  hands?: readonly string[];
  /** the door in and the door out: the side (-1 left) and the floor */
  in: readonly [-1 | 1, number];
  out: readonly [-1 | 1, number];
  /** a petal hangs over the piece he comes in on from the start, for the hop that sets off the first ride */
  open?: true;
  /** a petal floats across on the ride: down, up; and after a landing at [column, floor] one hangs there, so the hop for it is the "again!" */
  petal?: readonly ('down' | 'up')[];
  again?: ReadonlyArray<readonly [number, number]>;
  /** hands held out by a pillar inside: [column, side of it, floor] */
  inner?: ReadonlyArray<readonly [number, -1 | 1, number]>;
  /** a piece of plain floor inside a column: [column, floor, from, to] (px in it) */
  part?: ReadonlyArray<readonly [number, number, number, number]>;
  /** petals that hang free in it from the start: [x, y] */
  petals?: ReadonlyArray<readonly [number, number]>;
  /** the three are here before him: they stand on a piece, awake, looking at the door he comes in by; he steps on, they lift their moss, and are with him: their x, the first in line first */
  guard?: readonly [number, number, number];
  /** the picture is the usual size and goes with him (it is wider than a view, or simple) */
  big?: true;
  /** where a piece went down, the floor over it shuts */
  lid?: true;
  /** a stair behind the wall on this side, from the lowest floor back up to the top one, while a piece is left up there to ride */
  stair?: -1 | 1;
  /** the order its pieces go down in, where only one will do (a hall whose floors shut) */
  order?: readonly number[];
}
export interface Piece {
  id: number; c: number; g: number;
  /** how far off its floor (px, down) */
  y: number;
  /** who is on it, and since when all four are, and for how long they must be (s) */
  n: number; t: number; need: number;
  armed: boolean;
  /** [left, right]: a hand it holds since it came down */
  hold: [boolean, boolean] | null;
  /** seconds since it landed; its reach and its grip on the way (0..1); its fingers up over the edge, or down as legs (0..1 each) */
  glow: number; reach: number; grab: [number, number]; up: number[]; legs: number[];
  /** it stirs: one finger lifts (0..1) */
  stir: number;
}
export interface Sentry { i: number; x: number; f: -1 | 1; /** he does not start before (s) */ wait: number; goes: boolean; /** 0 ahead, 1 down over the edge, 2 at Pokey */ look: 0 | 1 | 2; lookT: number; /** he goes round behind Pokey to this side of him (0: no) */ round: -1 | 0 | 1; /** his moss is lifted: how long still (s) */ moss: number; /** he copies a hop of Pokey's: since it left the ground (s; below 0: not yet; past HALL.copy.long: over) */ hop: number }
export type RideKind = 'down' | 'back' | 'up' | 'stuck';
export interface Would { kind: RideKind; ps: Piece[]; hs: Array<[boolean, boolean]> }
export interface Ride extends Would { q: Piece; ph: 'down' | 'feel' | 'home' | 'up' | 'stuck'; t: number; v: number; /** what its legs stand on (y) */ base: number }
export interface HallRun { t: number; /** the floor they are on */ g: number; pieces: Piece[]; three: Sentry[]; ride: Ride | null; /** where he was */ log: Array<[number, number]>; rides: Array<{ c: number; kind: RideKind }>; /** the column of the piece he comes in over, while it waits for him; and he has been on it */ first: number | null; was: boolean; /** the places he was in, ride by ride, and how often he chose wrong in each */ places: string[]; wrong: Record<string, number>; /** rides left to the door from here */ left: number; /** how long he has stood on a piece (s) */ short: number; /** the guard: 0 till he has passed them, then how long ago (s); Infinity: they are with him */ met: number; /** the middle one lifts his moss too early, alone: since when (s); 0: not yet */ early: number; /** they have been counting for so long, one finger after another (s) */ counts: number; /** the column of the piece that stirs, and since when (s) */ stirs: number | null; stirT: number }

export const wide = (r: HallRow): number => r.cols.length * (PW + LW) + LW;
export const left = (k: number): number => LW + k * (PW + LW);
export const isSolid = (r: HallRow, k: number, f: number): boolean => r.solid.some((q) => q[0] === k && q[1] === f);
/** the column at x, -1 on a ledge or outside */
export const colAt = (r: HallRow, x: number): number => { const k = Math.floor((x - LW) / (PW + LW)); return k >= 0 && k < r.cols.length && x < left(k) + PW ? k : -1; };
const partAt = (r: HallRow, k: number, f: number, x: number): boolean => !!r.part?.some((q) => q[0] === k && q[1] === f && x >= left(k) + q[2] && x <= left(k) + q[3]);
const at = (ps: readonly Piece[], k: number, f: number): Piece | undefined => ps.find((q) => q.c === k && q.g === f);
export const pieceUnder = (r: HallRow, s: HallRun, x: number): Piece | null => { const k = colAt(r, x); return k < 0 ? null : at(s.pieces, k, s.g) ?? null; };
/** the piece HE is on: a foot past its end still is (HALL.reach) */
export const hisPiece = (r: HallRow, s: HallRun, x: number): Piece | null => pieceUnder(r, s, x) ?? (colAt(r, x) < 0 ? pieceUnder(r, s, x - HALL.reach) ?? pieceUnder(r, s, x + HALL.reach) : null);
/** how high the way is at x on the floor they are on; null: nothing there */
export function wayAt(r: HallRow, s: HallRun, x: number): number | null {
  const k = colAt(r, x);
  if (k < 0) return s.g * FH;
  const q = at(s.pieces, k, s.g);
  return q ? q.g * FH + q.y : isSolid(r, k, s.g) || partAt(r, k, s.g, x) ? s.g * FH : null;
}

/** the floor under HIS feet at x: a foot past an edge still stands (11 px in the engine, a few more with Easy's landing help) */
export const hisWay = (r: HallRow, s: HallRun, x: number): number | null => (s.ride ? s.ride.q.g * FH + s.ride.q.y : wayAt(r, s, x) ?? wayAt(r, s, x - 18) ?? wayAt(r, s, x + 18));
/** how high he can be over their floor at x (px): under a floor his head stops at it */
export function headroom(r: HallRow, s: HallRun, x: number): number {
  if (s.g === 0) return Infinity;
  const over = (v: number) => { const k = colAt(r, v); return k < 0 || isSolid(r, k, s.g - 1) || !!at(s.pieces, k, s.g - 1); };
  return over(x - 15) || over(x + 15) ? FH - HALL.thick - HALL.tall : HALL.hop;
}

/** THE RULE: what a piece would do now, which pieces move with it, and which hands each would find */
export function would(r: HallRow, ps: readonly Piece[], q: Piece): Would {
  let go = [q], want = q.g + 1, falls = true;
  for (;;) {
    if (want >= r.floors || isSolid(r, q.c, want)) { falls = false; break; }
    const u = at(ps, q.c, want);
    if (!u) break;
    go.push(u); want++;
  }
  if (falls) {
    const there = (k: number, f: number) => ps.some((u) => u.c === k && (go.includes(u) ? u.g + 1 : u.g) === f), wall = (d: number, f: number) => !!r.hands?.includes((d < 0 ? 'L' : 'R') + f);
    const hand = (p: Piece, d: -1 | 1) => { const k = p.c + d; if (r.inner?.some((h) => h[0] === p.c && h[1] === d && h[2] === p.g + 1)) return true; return k < 0 || k >= r.cols.length ? wall(d, p.g + 1) : there(k, p.g + 1); };
    const hs = go.map((p): [boolean, boolean] => [hand(p, -1), hand(p, 1)]);
    return { kind: hs.every((h) => h[0] || h[1]) ? 'down' : 'back', ps: go, hs };
  }
  go = [q]; want = q.g - 1;
  for (;;) {
    if (want < 0 || isSolid(r, q.c, want)) return { kind: 'stuck', ps: [q], hs: [] };
    const u = at(ps, q.c, want);
    if (!u) break;
    go.push(u); want--;
  }
  return { kind: 'up', ps: go, hs: [] };
}
/** the columns he can walk between on floor g from x: [first, last + 1] of a run with no hole in it (0, or the number of columns: he can walk out at that side) */
export function walkRun(r: HallRow, ps: readonly Piece[], g: number, x: number): [number, number] {
  const has = (k: number) => isSolid(r, k, g) || !!at(ps, k, g), k = colAt(r, x), from = k >= 0 && has(k) ? k : Math.max(0, Math.min(r.cols.length, Math.round((x - LW / 2) / (PW + LW))));
  let a = from, b = from;
  while (a > 0 && has(a - 1)) a--;
  while (b < r.cols.length && has(b)) b++;
  return [a, b];
}
/** the shortest way out from here: the column of the piece to go on next (null: the way to the door is open), and how many rides it is; null: there is no way */
export function wayOut(r: HallRow, ps0: readonly Piece[], g0: number, x0: number): { next: number | null; rides: number } | null {
  if (r.order) {
    // (its floors shut and a stair leads back up: the first in the order that still lies on the top floor)
    const still = r.order.filter((c) => at(ps0, c, r.in[1]));
    return { next: g0 === r.in[1] ? still[0] ?? null : null, rides: still.length };
  }
  const seen = new Set<string>(), todo: Array<{ ps: readonly Piece[]; g: number; x: number; first: number | null; rides: number }> = [{ ps: ps0, g: g0, x: x0, first: null, rides: 0 }];
  for (let i = 0; i < todo.length; i++) {
    const { ps, g, x, first, rides } = todo[i], [a, b] = walkRun(r, ps, g, x), key = `${placeKey(ps, g)} ${a}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (g === r.out[1] && (r.out[0] < 0 ? a === 0 : b === r.cols.length)) return { next: first, rides };
    for (const q of ps) if (q.g === g && q.c >= a && q.c < b) {
      const w = would(r, ps, q), by = w.kind === 'down' ? 1 : w.kind === 'up' ? -1 : 0;
      if (by) todo.push({ ps: ps.map((o) => (w.ps.includes(o) ? { ...o, g: o.g + by } : o)), g: g + by, x: left(q.c) + PW / 2, first: first ?? q.c, rides: rides + 1 });
    }
  }
  return null;
}
const x0 = (q: Piece): number => left(q.c) + PW / 2;
/** the hall as it lies: its pieces' places, and the floor they are on */
export const placeKey = (ps: readonly Piece[], g: number): string => `${ps.map((q) => `${q.c}${q.g}`).sort().join()} ${g}`;
/** what lies under a piece for its fingers to stand on (y) */
export function footOf(r: HallRow, ps: readonly Piece[], q: Piece): number {
  for (let f = q.g + 1; f < r.floors; f++) if (isSolid(r, q.c, f) || at(ps, q.c, f)) return f * FH;
  // (under the lowest floor: down into the dark)
  return (r.floors - 1) * FH + HALL.thick + 160;
}

/** he comes in: at x, with the three at his heels, or (`atDoor`) just coming through the door behind him */
export function newHall(r: HallRow, heX: number, atDoor = false): HallRun {
  let id = 0;
  const d = r.in[0], g = r.guard;
  // (the piece inside the door he comes in by waits for a breath of his: he has not chosen it)
  const c = d < 0 ? 0 : r.cols.length - 1, first = r.cols[c].includes(r.in[1]) ? c : null;
  return {
    t: 0, g: r.in[1], ride: null, log: [], rides: [], first, was: false, places: [], wrong: {}, left: 0, short: 0, met: r.guard ? 0 : Infinity, early: 0, counts: 0, stirs: null, stirT: 0,
    pieces: r.cols.flatMap((a, c) => a.map((g): Piece => ({ id: id++, c, g, y: 0, n: 0, t: 0, need: HALL.counts, armed: true, hold: null, glow: 9, reach: 0, grab: [0, 0], up: [0, 0, 0, 0], legs: [0, 0, 0, 0], stir: 0 }))),
    // (at his heels, one behind the other on the side of the door they came in by)
    three: [0, 1, 2].map((i): Sentry => ({ i, x: g ? g[i] : atDoor ? (d < 0 ? 0 : wide(r)) + d * (26 + i * 34) : heX + d * (58 + i * 34), f: (g ? d : -d) as -1 | 1, wait: 0.1 + i * 0.17, moss: 0, hop: 9, goes: false, look: 0, lookT: 0, round: 0 })),
  };
}
export interface HallIn { x: number; /** his feet are on the floor the hall has them on */ stands: boolean; /** a thumb moves him */ moves: boolean; /** he has just left the ground by a hop */ hops: boolean; easy?: boolean; /** he is down on a lower floor, without them */ alone?: boolean; /** the stage's goal card is up: it lies over the three of hall 1, who wait till it is gone (the lead, 9:42 PM) */ card?: boolean }
export type HallEvent = 'early' | 'moss' | 'in line' | 'on' | 'goes' | 'lands' | 'holds' | 'misses' | 'looks' | 'home' | 'legs' | 'top' | 'stuck';
const near = (v: number, to: number, by: number): number => v + Math.sign(to - v) * Math.min(by, Math.abs(to - v));

/** one step; `keep` is where he is kept on a piece that rides (its ends, for the runner to hold him between), or null */
export function stepHall(r: HallRow, s: HallRun, dt: number, i: HallIn): HallEvent[] {
  const out: HallEvent[] = [];
  s.t += dt;
  const his = i.alone ? null : hisPiece(r, s, i.x);
  if (i.hops && his && !s.ride) his.armed = true;
  if (s.first !== null) {
    const on = his?.c === s.first;
    if ((on && i.hops) || (s.was && !on && i.stands)) s.first = null; else if (on && i.stands) s.was = true;
  }
  // (they see where he WAS)
  if (!s.places.length) { s.places.push(placeKey(s.pieces, s.g)); s.left = wayOut(r, s.pieces, s.g, i.x)?.rides ?? 99; }
  s.log.push([s.t, i.x]);
  while (s.log.length > 1 && s.log[1][0] <= s.t - HALL.lag) s.log.shift();
  for (const q of s.three) { q.moss = Math.max(0, q.moss - dt); q.hop += dt; }
  if (i.hops && s.ride) [...s.three].sort((a, b) => Math.abs(a.x - i.x) - Math.abs(b.x - i.x)).forEach((q, k) => { if (q.hop > HALL.copy.long) q.hop = -HALL.copy.after - k * HALL.copy.each; });
  if (s.met < Infinity && !i.card) { s.counts += dt; guard(r, s, dt, i, out); }
  else if (s.met < Infinity) s.counts = 0;
  else walkThree(r, s, dt, i, s.log[0][1]);
  if (s.ride) ride(r, s, dt, out);
  stir(r, s, dt, i);
  const still = !s.ride && i.stands && !i.moves && s.three.every((q) => !q.goes && !(q.wait > 0));
  for (const q of s.pieces) {
    const mine = q.g === s.g, busy = !!s.ride?.ps.includes(q), all = mine ? s.three.filter((z) => colAt(r, z.x) === q.c).length + (his === q ? 1 : 0) : 0;
    // (hall 1: one finger after another, once the card is gone; he is the last)
    const n = Math.min(all, s.met < Infinity ? Math.floor(s.counts / GUARD.each) : 4);
    if (n > q.n && !busy) out.push('on');
    q.n = n; q.glow += dt;
    if (n < 4) q.armed = true;
    const set = q.c === s.first || !q.armed;
    const w = busy ? s.ride!.kind : would(r, s.pieces, q).kind, stands = w === 'up' || w === 'stuck', last = s.rides[s.rides.length - 1];
    if (!busy) q.need = !set ? HALL.counts : q.armed || (last?.c === q.c && last.kind === w && w !== 'stuck' && w !== 'back') ? (r.guard ? HALL.breath : HALL.quick) : HALL.think;
    // (a finger for each who is on it; and through a breath one after another, so he sees it coming)
    const f = busy || !set ? n : n === 4 ? Math.min(4, Math.floor((q.t / q.need) * 4.6)) : 0;
    for (let k = 0; k < 4; k++) {
      q.up[k] += ((!stands && k < f ? 1 : 0) - q.up[k]) * Math.min(1, dt * 11);
      q.legs[k] += ((stands && (k < f || busy) ? 1 : 0) - q.legs[k]) * Math.min(1, dt * (stands ? 9 : 4.5));
    }
    // (one that can't go waits till he stands, or it would hold him up as he walks over it)
    if (!s.ride && n === 4 && s.met === Infinity && !s.three.some((z) => z.round) && i.stands && !i.moves && (still || w !== 'stuck')) {
      q.t += dt;
      if (q.t > q.need) {
        const k = would(r, s.pieces, q);
        s.ride = { q, ...k, ph: k.kind === 'back' ? 'down' : k.kind, t: 0, v: 0, base: footOf(r, s.pieces, q) };
        q.t = 0; q.armed = false; s.first = null;
        for (const p of k.ps) p.hold = null;
        out.push(k.kind === 'stuck' ? 'stuck' : k.kind === 'up' ? 'legs' : 'goes');
      }
    } else if (n < 4 || set || i.moves) q.t = 0;
  }
  return out;
}
/** which piece stirs now: only one he could walk to and stand on from where he is, and not while he is on it (its fingers count him then) */
function stir(r: HallRow, s: HallRun, dt: number, i: HallIn) {
  const S = HALL.stirs;
  if (!s.ride && i.stands && (s.wrong[placeKey(s.pieces, s.g)] ?? 0) >= (i.easy ? S.easy : S.after)) {
    const k = wayOut(r, s.pieces, s.g, i.x)?.next ?? null, to = k !== null && hisPiece(r, s, i.x)?.c !== k ? k : null;
    if (to !== s.stirs) { s.stirs = to; s.stirT = 0; }
  } else if (s.ride) s.stirs = null;
  s.stirT += dt;
  const on = s.stirT % S.every < S.up;
  for (const q of s.pieces) q.stir += ((!s.ride && q.c === s.stirs && q.g === s.g && on ? 1 : 0) - q.stir) * Math.min(1, dt * 8);
}
/** the ends he is kept between while a piece rides (x), or null */
export const rideEnds = (s: HallRun): [number, number] | null => (s.ride ? [left(s.ride.q.c) + HALL.rim, left(s.ride.q.c) + PW - HALL.rim] : null);

/** hall 1: he steps on to the piece they stand on; a moment; three mosses go up; and from then on they go where he goes */
function guard(r: HallRow, s: HallRun, dt: number, i: HallIn, out: HallEvent[]) {
  const d = r.in[0], was = s.met, on = i.stands && !i.alone && hisPiece(r, s, i.x)?.c === colAt(r, r.guard![0]);
  // (the joke of the three begins here: he comes near, and the middle one lifts his moss, too early and alone. The other two look at him. Down again, as if nothing had been)
  const [, he] = s.three, gone = s.early;
  if (gone > 0 || -d * i.x > Math.min(...r.guard!.map((x) => -d * x)) - GUARD.near) s.early += dt;
  if (!gone && s.early) { he.moss = GUARD.lifts; out.push('early'); }
  if (!was) for (const q of s.three) if (q !== he) q.f = s.early > 0.25 && s.early < GUARD.stare ? (he.x < q.x ? -1 : 1) : d;
  if (was > 0 || on) s.met += dt;
  if (was <= GUARD.moss && s.met > GUARD.moss) { for (const q of s.three) if (q !== he) q.moss = GUARD.lifts; out.push('moss'); }
  // (and now that all three should, he is late)
  if (was <= GUARD.moss + GUARD.late && s.met > GUARD.moss + GUARD.late) he.moss = GUARD.lifts;
  if (s.met > GUARD.go) { s.met = Infinity; s.log = [[s.t, i.x]]; out.push('in line'); }
}
export const GUARD = { each: 0.3, near: 130, stare: 1.5, late: 0.35, moss: 0.45, lifts: 0.9, go: 1.15 } as const;
/** how high a sentry's hop has him now (px) */
export const hopOf = (q: Sentry): number => (q.hop > 0 && q.hop < HALL.copy.long ? 4 * HALL.copy.high * (q.hop / HALL.copy.long) * (1 - q.hop / HALL.copy.long) : 0);
/** THE EYES of a way out: how many of the four can WALK to it from where they are. It opens to all four: nobody is left behind (the lead, 8:47 PM: over the holes by himself he cheered while
 *  his friends stood on the far side).  `f`: the floor he is on */
export function eyesOf(r: HallRow, s: HallRun, x: number, f: number): number {
  if (s.ride) return 0;
  const walks = (v: number, g: number) => { if (g !== r.out[1]) return false; const [a, b] = walkRun(r, s.pieces, g, v); return r.out[0] < 0 ? a === 0 : b === r.cols.length; };
  return (walks(x, f) ? 1 : 0) + s.three.filter((q) => walks(q.x, s.g)).length;
}
/** those with no room behind him on the piece he stands on go round to his other side */
function goRound(r: HallRow, s: HallRun, dt: number, i: HallIn) {
  const pk = !i.moves && i.stands && !s.ride && !i.alone ? hisPiece(r, s, i.x) : null;
  if (!pk) { s.short = 0; for (const q of s.three) q.round = 0; return; }
  // (counted from when HE stands, not from when they have come: hall 4's long way took 4.3 s. Only those go for whom there is no room, and never over a hole)
  if ((s.short += dt) > HALL.round) {
    const run = String(walkRun(r, s.pieces, s.g, i.x));
    for (const side of [-1, 1] as const) {
      const room = side < 0 ? i.x - left(pk.c) : left(pk.c) + PW - i.x, fit = room - 13 >= HALL.tight * 3 ? 3 : Math.max(0, Math.floor((room - 5) / HALL.gap));
      s.three.filter((q) => !(q.wait > 0) && !q.round && side * (q.x - i.x) > 0).sort((a, b) => side * (a.x - b.x))
        .forEach((q, k) => { if (k >= fit && colAt(r, q.x) !== pk.c && String(walkRun(r, s.pieces, s.g, q.x)) === run) q.round = -side as -1 | 1; });
    }
  }
  // (beside where he will stand once it goes: it brings him in from its very end)
  const his = Math.max(left(pk.c) + HALL.rim, Math.min(left(pk.c) + PW - HALL.rim, i.x));
  for (const side of [-1, 1] as const) {
    const go = s.three.filter((q) => q.round === side).sort((a, b) => side * (b.x - a.x)), there = s.three.filter((q) => !q.round && side * (q.x - i.x) > 0).length, [a, b] = theirEnds(pk.c);
    go.forEach((q, k) => {
      const to = Math.max(a, Math.min(b, his + side * HALL.gap * (there + k + 1)));
      q.f = side; q.goes = true; q.x = near(q.x, to, HALL.march * dt);
      if (q.x === to) { q.round = 0; q.goes = false; q.f = -side as -1 | 1; }
    });
  }
}
const theirEnds = (c: number): [number, number] => [left(c) + HALL.theirs, left(c) + PW - HALL.theirs];
/** they go to where he was and stop one behind the other; never over an edge, never a hop, and nobody waits for them but the piece */
function walkThree(r: HallRow, s: HallRun, dt: number, i: HallIn, seen: number) {
  const W = wide(r);
  for (const q of s.three) {
    q.wait = Math.max(0, q.wait - dt); q.goes = false;
    if (q.lookT > 0) q.lookT -= dt; else if (!s.ride) q.look = 0;
    if (q.look === 2) q.f = i.x < q.x ? -1 : 1;
    // (one at the very end of a piece that goes steps in)
    if (s.ride) { const [a, b] = theirEnds(s.ride.q.c), to = Math.max(a, Math.min(b, q.x)); if (to !== q.x) { q.x = near(q.x, to, HALL.march * dt); q.goes = true; } }
  }
  goRound(r, s, dt, i);
  for (const side of [-1, 1] as const) {
    const line = s.three.filter((q) => !(q.wait > 0) && !q.round && (q.x < seen ? -1 : 1) === side).sort((a, b) => side * (a.x - b.x));
    // (he stands on a piece and the last one lacks a little: they shove up)
    const pk = i.moves || s.ride || i.alone ? null : hisPiece(r, s, i.x), room = pk ? (side < 0 ? i.x - left(pk.c) : left(pk.c) + PW - i.x) - 13 : 0, gap = pk && room >= HALL.tight * 3 && room < HALL.gap * 3 ? room / 3 : HALL.gap;
    let edge = seen;
    for (const [k, q] of line.entries()) {
      const m = edge + side * gap - q.x;
      // (an edge he can't cross: he looks at Pokey)
      if (!s.ride && Math.abs(i.x - q.x) > 70 && (wayAt(r, s, q.x - side * 18) === null || wayAt(r, s, q.x - side * (LW + 20)) === null)) q.look = 2;
      // (one step a step: not one who has just stepped in. He stands on a piece: right to their places, or 4 px short each adds up and the last stands beside it)
      if (!q.goes && Math.abs(m) > (pk ? 1 : 4) && Math.sign(m) === -side) {
        let n = q.x - side * Math.min((pk && Math.abs(i.x + side * gap * (k + 1) - q.x) < HALL.run.last ? HALL.run.pace : HALL.march) * dt, Math.abs(m));
        if (s.ride) { const [a, b] = theirEnds(s.ride.q.c); n = Math.max(Math.min(a, q.x), Math.min(Math.max(b, q.x), n)); }
        q.f = -side as -1 | 1;
        const foot = n - side * 12, clear = colAt(r, foot) < 0 && n > LW + 20 && n < W - LW - 20 && wayAt(r, s, n - side * (LW + 16)) === null ? null : wayAt(r, s, n - side * 10);
        if (clear !== null && Math.abs(n - q.x) > 0.01) { q.x = n; q.goes = true; }
      }
      edge = side < 0 ? Math.min(edge, q.x) : Math.max(edge, q.x);
    }
  }
}

function ride(r: HallRow, s: HallRun, dt: number, out: HallEvent[]) {
  const R = s.ride!, q = R.q;
  R.t += dt;
  const end = () => {
    s.rides.push({ c: q.c, kind: R.kind }); s.ride = null;
    // (a wrong one came back, or he took it straight back. It counts in the place he chose it in: of a ride and its way back that is the one that took them further from the door)
    const now = placeKey(s.pieces, s.g), was = s.places[s.places.length - 1], left = wayOut(r, s.pieces, s.g, x0(q))?.rides ?? 99;
    const at = now === was ? now : now === s.places[s.places.length - 2] ? (left > s.left ? was : now) : null;
    if (at) s.wrong[at] = (s.wrong[at] ?? 0) + 1;
    // (a pair is counted once: down again after it is a new try)
    s.places = at ? [now] : [was, now]; s.left = left; s.stirs = null;
  };
  if (R.ph === 'down') {
    R.v = Math.min(HALL.down.pace, R.v + HALL.down.pull * dt);
    q.y = Math.min(FH, q.y + R.v * dt);
    // (one it lands on goes along, ahead of it)
    R.ps.forEach((p, k) => { if (k && (R.ps[k - 1].y >= FH - HALL.thick - 2 || p.y > 0)) p.y = Math.min(FH, Math.max(1, p.y) + 300 * dt); });
    for (const p of R.ps) p.reach = Math.max(0, Math.min(1, (p.y / FH) * 1.5 - 0.4));
    if (R.ps.every((p) => p.y >= FH)) { R.ph = 'feel'; R.t = 0; out.push('lands'); }
  } else if (R.ph === 'feel') {
    const u = R.t, air = u < 0.35 ? u / 0.35 : u < 0.6 ? 1 - (u - 0.35) * 4 : u < 0.95 ? (u - 0.6) / 0.35 : Math.max(0, 1 - (u - 0.95) * 4);
    R.ps.forEach((p, k) => { p.grab = R.hs[k].map((h) => (h ? Math.min(1, u * 4) : air)) as [number, number]; });
    if (R.kind === 'down' && u > HALL.held) {
      if (r.lid) for (const p of R.ps) (r.solid as Array<readonly [number, number]>).push([p.c, p.g]);
      R.ps.forEach((p, k) => { p.g++; p.y = 0; p.reach = 0; p.glow = 0; p.hold = R.hs[k]; });
      s.g++; out.push('holds'); end();
    } else if (R.kind === 'back') {
      if (u > 0.4 && s.three[0].look !== 1) { for (const z of s.three) z.look = 1; out.push('misses'); }
      if (u > HALL.missed) { R.ph = 'home'; R.v = 0; for (const z of s.three) z.look = 2; out.push('looks'); }
    }
  } else if (R.ph === 'home') {
    R.v = Math.min(HALL.home.pace, R.v + HALL.home.pull * dt);
    for (const p of R.ps) { p.y = Math.max(0, p.y - R.v * dt); p.reach = Math.max(0, p.reach - dt * 2.5); p.grab = [0, 0]; }
    if (R.ps.every((p) => p.y <= 0)) { for (const z of s.three) { z.look = 2; z.lookT = 0.8; } out.push('home'); end(); }
  } else if (R.ph === 'up') {
    if (R.t < HALL.up.shove) q.y = 10 * Math.sin((Math.PI * R.t) / HALL.up.shove);
    else {
      R.v = Math.min(HALL.up.pace, R.v + HALL.up.pull * dt);
      for (const p of R.ps) p.y = near(p.y, -FH, R.v * dt);
      if (R.ps.every((p) => p.y <= -FH)) { for (const p of R.ps) { p.g--; p.y = 0; p.glow = 0; } s.g--; out.push('top'); end(); }
    }
  } else {
    q.y = R.t < 0.5 ? -28 * R.t : R.t < 1 ? -14 + 2 * Math.sin(R.t * 70) : Math.min(0, -14 + (R.t - 1) * 50);
    if (R.t > HALL.stuck) { q.y = 0; for (const z of s.three) { z.look = 2; z.lookT = 0.8; } end(); }
  }
}
// ───────────────────────────── its place in a level ─────────────────────────────
/** a hall in a level (direct/lay.ts Beat.golemHalls): its left wall's x and its top floor's y, and how long the passages outside its two doors are */
export interface HallPlace extends HallRow { x: number; y: number; pass: readonly [number, number] }
export interface HallLaid extends HallPlace { /** each piece's platform (id), in newHall's order */ plats: number[]; /** its floors that shut: column, floor, platform */ lids: Array<{ c: number; g: number; id: number }>; /** its walls and the ground under it, drawn by the hall: left, top, right, bottom */ walls: Array<[number, number, number, number]>; /** the narrow posts between two shafts (left, right, top): narrower than he is, so no painter lays them, the hall draws them itself, top and all */ posts: Array<[number, number, number]>; /** a hand that may lift him back up, by column (platforms; hallPalm.ts) */ palms: number[] }
/** how long the passage outside a floor's side is (px); 0: a wall */
export const passOf = (r: HallPlace, d: -1 | 1, f: number): number => Math.max(r.stair === d && (f === 0 || f === r.floors - 1) ? STAIR : 0, ...[r.in, r.out].map((q, i) => (q[0] === d && q[1] === f ? r.pass[i] : 0)));
/** is this one of a hall's bare ledges, the stone between two shafts: a hand goes up and down on either side of it. It is where he waits for one, never a landing over a gap that a leap is asked for
 *  (each hall is solved and every fall in it ends unhurt: hall.test.ts) */
export const isLedge = (h: Pick<HallPlace, 'x' | 'y' | 'cols' | 'floors'>, p: Platform): boolean => p.width === LW && p.y >= h.y - 1 && p.y <= h.y + h.floors * FH && Array.from({ length: h.cols.length + 1 }, (_, k) => h.x + k * (PW + LW)).some((x) => Math.abs(p.x - x) < 1);
/** a floor's ledges, plain floor and passages, in as few pieces as they make, left to right (as it is now: one that has shut is in it) */
export function floorRuns(r: HallPlace, f: number): Array<[number, number]> {
  const W = wide(r), runs: Array<[number, number]> = [], span = (a: number, b: number) => { const l = runs[runs.length - 1]; if (l && l[1] >= a) l[1] = b; else runs.push([a, b]); };
  if (passOf(r, -1, f)) span(-passOf(r, -1, f), 0);
  for (let k = 0; k <= r.cols.length; k++) { span(k * (PW + LW), k * (PW + LW) + LW); if (k < r.cols.length && isSolid(r, k, f)) span(left(k), left(k) + PW); for (const q of r.part ?? []) if (q[0] === k && q[1] === f) span(left(k) + q[2], left(k) + q[3]); }
  if (passOf(r, 1, f)) span(W, W + passOf(r, 1, f));
  return runs;
}
export function layHall(r: HallPlace, add: (q: Omit<Platform, 'id'>) => Platform): HallLaid {
  const W = wide(r), T = HALL.thick, walls: Array<[number, number, number, number]> = [], posts: Array<[number, number, number]> = [], block = (x0: number, x1: number, y0: number, y1: number, wall = true, own = wall) => { if (wall) walls.push([x0, y0, x1, y1]); return add({ x: r.x + x0, y: r.y + y0, width: x1 - x0, height: y1 - y0, type: 'solid', style: 'moss_stone', ...(own ? { art: 'kit' } : {}) } as Omit<Platform, 'id'>); };
  const pass = (d: -1 | 1, f: number) => passOf(r, d, f);
  for (let f = 0; f < r.floors; f++) {
    // (a floor's ledges, plain floor and passages, in as few pieces as they make)
    const runs = floorRuns(r, f);
    // (the lowest goes down as far as anybody sees, in one piece: a lip under it caught his foot on the way into the dark)
    for (const [a, b] of runs) { const low = f === r.floors - 1, post = low && b - a < POST; if (post) posts.push([a, b, f * FH]); block(a, b, f * FH, f * FH + (low ? T + 900 : HALL.deep), false, true); if (low) walls.push([a, f * FH + T, b, f * FH + T + 900]); }
  }
  // the walls: shut on every floor without a door, and at the far end of each passage; and the ground under it all
  const stair = (d: number) => (r.stair === d ? STAIR : 0), far = [Math.max(WALL, stair(-1), r.in[0] < 0 ? r.pass[0] : 0, r.out[0] < 0 ? r.pass[1] : 0), Math.max(WALL, stair(1), r.in[0] > 0 ? r.pass[0] : 0, r.out[0] > 0 ? r.pass[1] : 0)];
  for (const [i, d] of ([-1, 1] as const).entries()) {
    // (the outer face in one piece from top to foot: at a seam in it his jump found a lip to stand on)
    const wall = (from: number, to: number, y0: number, y1: number) => (d < 0 ? block(-to, -from, y0, y1) : block(W + from, W + to, y0, y1));
    wall(far[i], far[i] + WALL, -SKY, (r.floors - 1) * FH + T);
    for (let f = 0; f < r.floors; f++) if (pass(d, f) < far[i]) wall(pass(d, f), far[i], f ? (f - 1) * FH + T : -SKY, f * FH + T);
  }
  // (the ground under it. A hole in the lowest floor has none: a dark shaft, for a floor he can see is a floor he can stand on: the lead, 7:26 PM)
  const low = r.floors - 1;
  block(-far[0] - WALL, 0, low * FH + T, low * FH + T + 900);
  block(W, W + far[1] + WALL, low * FH + T, low * FH + T + 900);
  // (the floors that shut: laid now, there once a piece has gone down from them)
  const lids = r.lid ? r.cols.flatMap((a, c) => a.map((g) => ({ c, g, id: add({ x: r.x + left(c), y: r.y + g * FH, width: PW, height: HALL.deep, type: 'solid', style: 'moss_stone', art: 'kit', broken: true } as Omit<Platform, 'id'>).id }))) : [];
  const palms = r.cols.map((_, c) => { let a = 0, b = PW as number; for (const q of r.part ?? []) if (q[0] === c) { if (q[2] > PW - q[3]) b = Math.min(b, q[2]); else a = Math.max(a, q[3]); } return add({ x: r.x + left(c) + a, y: r.y, width: b - a, height: HALL.deep, type: 'solid', style: 'moss_stone', art: 'kit', broken: true } as Omit<Platform, 'id'>).id; });
  return { ...r, walls, posts, lids, palms, plats: r.cols.flatMap((a, c) => a.map((g) => add({ x: r.x + left(c), y: r.y + g * FH, width: PW, height: HALL.deep, type: 'solid', style: 'moss_stone', art: 'kit' } as Omit<Platform, 'id'>).id)) };
}
const WALL = 60, SKY = 420, POST = 44;
/** the passage behind the wall a stair goes up in (px) */
export const STAIR = 130;
/** where he stands when he has come through the door into it (px from its left wall) */
export const comesInAt = (n: HallRow): number => { const d = n.in[0]; return (d < 0 ? 0 : wide(n)) - d * (n.big ? 56 : HALL.ledge + HALL.piece / 2 + 34); };

/** what is wrong with a hall as it is written */
export function hallFaults(r: HallRow, name: string): string[] {
  const out: string[] = [], seen = new Set<string>();
  r.cols.forEach((a, c) => a.forEach((g) => { if (g < 0 || g >= r.floors) out.push(`${name}: a piece in column ${c} on floor ${g} of ${r.floors}`); if (isSolid(r, c, g)) out.push(`${name}: a piece in plain floor, column ${c}, floor ${g}`); if (seen.has(`${c}:${g}`)) out.push(`${name}: two pieces in one place`); seen.add(`${c}:${g}`); }));
  for (const [w, [d, f]] of [['in', r.in], ['out', r.out]] as const) if (f < 0 || f >= r.floors) out.push(`${name}: the door ${w} on floor ${f}, side ${d}`);
  if (!r.guard && !r.cols.some((a) => a.length)) out.push(`${name}: no piece in it`);
  return out;
}
