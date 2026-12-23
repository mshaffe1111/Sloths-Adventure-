/**
 * chairWall — THE WALL OF CHAIRS (7-3; ENG-W6LIGHTS; DIRECT-54's plan, reference/qa-reports/DIRECT-73/PLAN.md). In a carving he sat five small ones down, each in the chair he chose. Out
 * here their wall is a stair of the same chairs: the first one he sat down is the lowest, the second is the next, each in the column of the chair he gave it. He climbs his own order.
 * A chair is a seat to stand on and an animal's face on its back (animalArt.ts). It is `in` (flush with the wall: nothing to stand on) or out.
 *
 *   stays   they come out from the first to the last, and stay
 *   goes    all are out; one he treads on blinks, and goes in a breath later (faceStone.ts breathNow). Standing on plain ground again, all are out again
 *   calls   from the ground two are out (Easy: three). One he treads on goes in a breath later, and as it goes the next but one comes (Easy: the next but two): its eyes are open in its stone
 *           from the moment it is called. So he waits, a little, on nearly every chair, and a hand that never looks jumps at a wall (DIRECT-54, played)
 *
 * `way` 'down' is the same wall from the top: the last one he sat down is the first he treads on. A CHAIR ALONE (ChairRow) goes in, or down with him, a breath after he treads, and is whole
 * again. Pure rules: run by pieces/chairWallPiece.ts, laid by direct/lay.ts Beat.chairWalls and Beat.loneChairs. No stage, no x of its own.
 */
export const CHAIR = {
  /** the seat he stands on, and how thick it is (px) */
  w: 84, lip: 16,
  /** the chair's back over it, the face on it */
  back: { w: 66, h: 68 },
  /** the wall: five columns, a row to each animal (px); two flights stand this many rows apart, a sill between */
  col: 50, row: 80, cols: 5, between: 2,
  /** it slides out or in (s); it can be stood on from this much of the way */
  slide: 0.22, solid: 0.5,
  /** the first time, in one breath (faceStone.ts): their eyes open one by one, the last this long before it ends; as it ends the first chair comes, then one each `step` (s) */
  then: 0.35, step: 0.25,
  /** the first time at a flight he is shown all of it, this long (s); and the view holds the wall from this near its side (px) */
  look: 1, from: 130,
  /** he stands on it: its head comes out beside him, this far from his middle (px), in this long (s), and looks up at him */
  peep: 54, lean: 0.18,
  /** on plain ground this long, a wall that goes is whole again (s) */
  whole: 0.35,
  /** a chair alone, gone, is back after this long; one that goes down goes this fast (px/s) */
  back2: 1.6, down: 160,
  /** a blink; its eyes droop this long before it goes (s) */
  blink: 0.16, droop: 0.7,
} as const;

/** a carving's order as the wall takes it: the column (0 to 4) of each animal, first sat down first */
export type ChairOrder = readonly number[];
/** a carving's squares (pictures/cross.ts: a chair stands on every other square of its top row) as an order */
export const orderOf = (squares: ReadonlyArray<{ x: number }>): number[] => squares.map((q) => q.x / 2);

export type ChairMode = 'stays' | 'goes' | 'calls';
export interface ChairWallRow {
  /** the wall's left side, and the ground at its foot */
  x: number; floor: number;
  /** its flights, lowest first: each the carving (PictureRow.id) his order comes from, or an order (a toy's) */
  from: ReadonlyArray<string | ChairOrder>;
  mode: ChairMode;
  way?: 'up' | 'down';
  /** the first time, their eyes open one by one in his order, and a petal shakes loose under each and falls: for the wall beside its carving */
  shows?: true;
}
/** one chair alone: its middle and its seat's top; `down`: it goes down this far with him on it; unset, it goes in */
export interface ChairRow { x: number; y: number; animal: number; down?: number }

/** where a chair of a wall stands: the middle of its seat, and its top */
export const seatAt = (r: Pick<ChairWallRow, 'x' | 'floor'>, i: number, column: number): { x: number; y: number } => ({ x: r.x + (column + 0.5) * CHAIR.col, y: r.floor - rowsUp(i) * CHAIR.row });
/** how many rows over the foot the i-th chair's seat is */
export const rowsUp = (i: number): number => i + 1 + Math.floor(i / CHAIR.cols) * (CHAIR.between - 1);
/** the ledge at the top of `flights` flights: a row over the last chair; and the sill after each */
export const ledgeUp = (flights: number): number => (rowsUp(flights * CHAIR.cols - 1) + 1) * CHAIR.row;

export interface Seat {
  /** out or in, 0 to 1 */ k: number;
  /** since he first trod on it, till it is in (s); -1: not trodden on */ trod: number;
  /** open eyes, 0 to 1 */ eyes: number;
  blink: number;
  /** how far its head has come out beside him, 0 to 1, and to which side */ lean: number; side: 1 | -1;
  /** it has gone in under him, and is not out again till he has stood on plain ground */ gone: boolean;
}
export const newSeat = (): Seat => ({ k: 0, trod: -1, eyes: 0, blink: 0, lean: 0, side: 1, gone: false });
const to = (now: number, want: number, by: number): number => (now < want ? Math.min(want, now + by) : Math.max(want, now - by));
/** one step of one chair: `want` it out, `awake` its eyes open. True on the step it begins to come or to go */
export function stepSeat(s: Seat, dt: number, want: boolean, awake: boolean): boolean {
  const was = s.k;
  s.blink = Math.max(0, s.blink - dt);
  s.k = to(s.k, want ? 1 : 0, dt / CHAIR.slide);
  s.eyes = to(s.eyes, awake ? 1 : 0, dt / 0.12);
  return (was === 0 && s.k > 0) || (was === 1 && s.k < 1);
}
/** he stands on it, his middle `off` px from its own: its head comes out on the side he leaves free, and goes back as he goes */
export function peepSeat(s: Seat, dt: number, on: boolean, off: number): void {
  if (on && s.lean === 0) s.side = off > 0 ? -1 : 1;
  s.lean = to(s.lean, on ? 1 : 0, dt / CHAIR.lean);
}
/** how open its eyes are to be seen: a blink as he lands, heavy lids before it goes */
export const seatEyes = (s: Seat, breath: number): number => (s.blink > 0 ? 0 : s.eyes * (s.trod < 0 ? 1 : 1 - 0.6 * Math.max(0, Math.min(1, (s.trod - (breath - CHAIR.droop)) / CHAIR.droop))));

/** where he is: the chair of this wall he stands on (-1: none), and whether he stands on plain ground, and at what height */
export interface HimOnWall { seat: number; ground: number | null }
export type WallEvent = { what: 'eyes' | 'out' | 'in' | 'trod' | 'open'; seat: number };

/** a wall as it runs */
export class ChairWall {
  readonly order: Array<number | null>;
  readonly seats: Seat[];
  /** shut: his order is not known; eyes: he sees whose chairs they are; open */
  phase: 'shut' | 'eyes' | 'open' = 'shut';
  t = 0;
  /** the last one trodden on, counted the way he goes (-1: none yet), and how long he has stood on plain ground */
  private at = -1;
  private rest = 0;
  /** when each chair of a wall that calls comes (counted the way he goes; its clock, s) */
  private due: number[] = [];
  constructor(readonly row: ChairWallRow, readonly easy: boolean) {
    this.order = row.from.flatMap((q) => (typeof q === 'string' ? Array(CHAIR.cols).fill(null) : [...q]));
    this.seats = this.order.map(newSeat);
    this.begin();
  }
  get n(): number { return this.order.length; }
  /** the chairs counted the way he goes: up from the first he sat down, or down from the last */
  private seq(i: number): number { return this.row.way === 'down' ? this.n - 1 - i : i; }
  /** the carving of this flight is done: his order. Once; a wall that has it keeps it */
  fill(flight: number, order: ChairOrder): void {
    if (this.order[flight * CHAIR.cols] !== null || order.length !== CHAIR.cols) return;
    order.forEach((c, k) => { this.order[flight * CHAIR.cols + k] = c; });
    this.begin();
  }
  private begin() { if (this.order.every((c) => c !== null)) { this.phase = this.row.shows ? 'eyes' : 'open'; this.t = 0; } }
  /** how many are out from plain ground; and the one he treads on calls the one this many beyond it */
  get ahead(): number { return this.easy ? 3 : 2; }

  /** from one one's eyes to the next (s) */
  gap(breath: number): number { return (breath - CHAIR.then) / Math.max(1, this.n - 1); }

  step(dt: number, him: HimOnWall, breath: number): WallEvent[] {
    const out: WallEvent[] = [], n = this.n;
    if (this.phase === 'shut') return out;
    const was = this.t;
    this.t += dt;
    if (this.phase === 'eyes') {
      for (let i = 0; i < n; i++) { const at = i * this.gap(breath) + 0.01; if (was < at && this.t >= at) out.push({ what: 'eyes', seat: i }); stepSeat(this.seats[i], dt, false, this.t >= at); }
      if (this.t >= breath) { this.phase = 'open'; this.t = 0; out.push({ what: 'open', seat: -1 }); }
      return out;
    }
    // he treads on one
    if (him.seat >= 0) {
      const s = this.seats[him.seat];
      this.at = this.seq(him.seat);
      if (s.trod < 0 && s.k > CHAIR.solid) { this.call(this.at, breath); s.trod = 0; if (this.row.mode !== 'stays') s.blink = CHAIR.blink; out.push({ what: 'trod', seat: him.seat }); }
    }
    // on plain ground: a wall that goes is whole again
    this.rest = him.ground !== null ? this.rest + dt : 0;
    if (him.ground !== null && this.rest >= CHAIR.whole && this.row.mode !== 'stays') {
      for (const s of this.seats) if (s.gone || s.trod >= 0) { s.gone = false; s.trod = -1; }
      // (the ones on the way from where he stands: over him going up, under him going down)
      const y = him.ground, on = (i: number) => { const q = this.row.floor - rowsUp(i) * CHAIR.row; return this.row.way === 'down' ? q > y + 8 : q < y - 8; };
      let first = n; for (let i = 0; i < n; i++) if (on(i)) first = Math.min(first, this.seq(i));
      this.at = first - 1;
      this.due = Array(Math.min(n, first + this.ahead)).fill(0);
    }
    for (let i = 0; i < n; i++) {
      const s = this.seats[i], q = this.seq(i), mode = this.row.mode;
      if (s.trod >= 0 && mode !== 'stays') { s.trod += dt; if (s.trod >= breath) { s.gone = true; s.trod = -1; } }
      // (they come one after another, never all in one step)
      let want = this.t >= (this.row.way === 'down' ? n - 1 - i : i) * CHAIR.step && !s.gone, awake = !s.gone;
      if (mode === 'calls') {
        awake = !s.gone && (s.trod >= 0 || (q > this.at && q <= this.at + this.ahead));
        want = want && (s.trod >= 0 || (q > this.at && this.t >= (this.due[q] ?? Infinity)));
      }
      if (stepSeat(s, dt, want, awake)) out.push({ what: want ? 'out' : 'in', seat: i });
    }
    return out;
  }
  /** he treads on the `at`-th: the one `ahead` beyond it comes as this one goes; and any before it that nobody has called (he passed one by) in half that time, so he is never left with nowhere to go */
  private call(at: number, breath: number): void {
    for (let j = at + 1; j <= at + this.ahead; j++) this.due[j] ??= this.t + (j < at + this.ahead ? breath / 2 : breath);
  }
  /** put back: his order is kept, every chair is whole */
  respawn(): void {
    this.at = -1; this.rest = 0; this.due = [];
    if (this.phase !== 'open') { this.begin(); return; }
    for (const s of this.seats) { s.gone = false; s.trod = -1; s.blink = 0; }
  }
}

/** a chair alone, as it runs */
export interface LoneChair { seat: Seat; /** how far down it is (px) */ low: number; /** gone, or down, this long (s) */ rest: number }
export const newLone = (): LoneChair => ({ seat: { ...newSeat(), k: 1, eyes: 0 }, low: 0, rest: 0 });
/** one step: its eyes open as he treads; a breath later it goes in, or down with him; whole again, he may tread on it again. What happened */
export function stepLone(l: LoneChair, r: Pick<ChairRow, 'down'>, dt: number, on: boolean, breath: number): 'trod' | 'in' | 'out' | null {
  const s = l.seat; let ev: 'trod' | 'in' | 'out' | null = null;
  if (on && s.trod < 0 && !s.gone) { s.trod = 0; s.blink = 0; ev = 'trod'; }
  if (s.trod >= 0 && (s.trod += dt) >= breath) { s.trod = -1; s.gone = true; l.rest = 0; ev = 'in'; }
  if (s.gone) {
    const deep = r.down ?? 0, there = r.down ? l.low >= deep : s.k <= 0;
    if (r.down) l.low = Math.min(deep, l.low + CHAIR.down * dt);
    // (it waits for him to get off: it never lifts him, nor shuts on him)
    l.rest = there && !on ? l.rest + dt : 0;
    if (l.rest >= CHAIR.back2) { s.gone = false; ev = 'out'; }
  } else l.low = Math.max(0, l.low - CHAIR.down * dt);
  stepSeat(s, dt, r.down !== undefined || !s.gone, s.trod >= 0 || (s.gone && l.rest < 0.4));
  return ev;
}

/** what is wrong with a wall, in words (direct/lay.ts throws them). `floors`: the level's; `carvings`: the ids of the pictures laid so far */
export function chairWallFaults(r: ChairWallRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>, carvings: ReadonlySet<string>): string[] {
  const bad: string[] = [], at = `the wall of chairs at x ${r.x}`, w = CHAIR.cols * CHAIR.col, ground = (x: number, y: number) => floors.some((q) => Math.abs(q.y - y) < 1 && x >= q.x0 && x <= q.x1);
  if (!r.from.length) bad.push(`${at}: no flight: which carving is it filled by?`);
  for (const q of r.from) {
    if (typeof q === 'string') { if (!carvings.has(q)) bad.push(`${at}: no carving '${q}' is laid before it (pictures: [{ id: '${q}', ... }])`); }
    else if (q.length !== CHAIR.cols || new Set(q).size !== CHAIR.cols || q.some((c) => !(c >= 0 && c < CHAIR.cols && Number.isInteger(c)))) bad.push(`${at}: the order ${q.join(' ')} is not five columns, each once`);
  }
  if (!ground(r.x + w / 2, r.floor)) bad.push(`${at}: no floor at its foot (${r.floor})`);
  for (let f = 1; f < r.from.length; f++) if (!floors.some((q) => Math.abs(q.y - (r.floor - ledgeUp(f))) < 1 && q.x1 > r.x && q.x0 < r.x + w)) bad.push(`${at}: no sill between flight ${f} and the next, at y ${r.floor - ledgeUp(f)}: a rest, and a place a fall ends`);
  const top = r.floor - ledgeUp(r.from.length);
  if (!floors.some((q) => Math.abs(q.y - top) < 1 && q.x0 <= r.x + w + 60 && q.x1 >= r.x - 60)) bad.push(`${at}: no ledge at its top, one row over the last chair (y ${top}), within a hop of every column`);
  if (r.way === 'down') for (const q of floors) if (Math.abs(q.y - top) < 1 && q.x1 > r.x - 17 && q.x0 < r.x + w + 17) bad.push(`${at}: the ledge he starts down from (x ${q.x0} to ${q.x1}) hangs over a chair: it ends beside the wall, at ${r.x - 17} or before; straight down under him he lands 25 times in 100`);
  if (r.shows && r.way === 'down') bad.push(`${at}: it shows itself from its foot (shows), and he comes from its top (way 'down')`);
  return bad;
}
export function loneChairFaults(r: ChairRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>): string[] {
  const bad: string[] = [], at = `the chair at x ${r.x}`;
  if (!(Number.isInteger(r.animal) && r.animal >= 0 && r.animal < 10)) bad.push(`${at}: animal ${r.animal}: 0 to 9 (animalArt.ts ANIMALS)`);
  if (r.down !== undefined && !(r.down > 0)) bad.push(`${at}: it goes down ${r.down} px`);
  if (!floors.some((q) => q.y > r.y && r.x > q.x0 && r.x < q.x1)) bad.push(`${at}: nothing under it: when it goes he falls on to a floor`);
  return bad;
}
