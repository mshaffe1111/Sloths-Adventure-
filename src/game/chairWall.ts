/**
 * chairWall — THE WALL OF CHAIRS (7-3; ENG-W6LIGHTS; DIRECT-54's plan, reference/qa-reports/DIRECT-73/PLAN.md). In a carving he sat five small ones down, each in the chair he chose. Out
 * here their wall is a stair of the same chairs: the first one he sat down is the lowest, the second is the next, each in the column of the chair he gave it. He climbs his own order.
 * A chair is a seat to stand on and an animal's face on its back (animalArt.ts). It is `in` (flush with the wall: nothing to stand on) or out.
 *
 *   stays   they come out from the first to the last, and stay
 *   goes    all are out; one he treads on blinks, and goes in a breath later (faceStone.ts breathNow); on a way down as soon as he stands on a lower one. Standing on plain ground again, all are out again
 *   asks    WHO SAT DOWN NEXT? The first of a flight stands out alone. He treads on one, and it stays; two animals in the row over him open their eyes, the one he sat down next and another; a
 *           breath later both are out. The right one holds, and the other goes in. The wrong one lets him land, sighs, and goes in under him. What he has got right stays out, so he is soon back at
 *           the question, and the same two ask again. The fifth of a flight comes alone (DIRECT-54, reference/qa-reports/DIRECT-73/ONE-ROAD.md)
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
  /** the wrong one lets him stand this long (s), its eyes shut and a sigh as it goes; and is not to be asked again before he is off it */
  notMe: 0.35,
  /** so many wrong at one question, and the right one waves */
  helps: { normal: 2, easy: 1 },
  /** the chair on its back: how high it lies and how long (px); he pushes this long (s); it gets up in this long (s), and its seat is so high then (px) */
  fallen: { h: 44, w: 84, push: 0.3, up: 0.7, seat: 42 },
} as const;

/** a carving's order as the wall takes it: the column (0 to 4) of each animal, first sat down first */
export type ChairOrder = readonly number[];
/** a carving's squares (pictures/cross.ts: a chair stands on every other square of its top row) as an order */
export const orderOf = (squares: ReadonlyArray<{ x: number }>): number[] => squares.map((q) => q.x / 2);

export type ChairMode = 'stays' | 'goes' | 'asks';
export interface ChairWallRow {
  /** the wall's left side, and the ground at its foot */
  x: number; floor: number;
  /** its flights, lowest first: each the carving (PictureRow.id) his order comes from, or an order (a toy's) */
  from: ReadonlyArray<string | ChairOrder>;
  mode: ChairMode;
  way?: 'up' | 'down';
  /** the first time, their eyes open one by one in his order, and a petal shakes loose under each and falls: for the wall beside its carving */
  shows?: true;
  /** with `shows`: only this many shake one loose, and they lie evenly along the wall's foot, whatever his order (six side by side glowed into one bar, brighter than his first chair: 7-3 painted, the lead 12-24). Unset: every one, under its own chair. With `petals`: only over this many chairs,
   *  spread from the first to the last */
  shakes?: number;
  /** a petal hangs over every chair from the moment his order is known: they call him from one to the next (a way down past which he could just fall) */
  petals?: true;
  /** what he hops on to from the last chair, in place of a ledge over it: a chair alone, its middle and its seat's top */
  beyond?: { x: number; y: number };
}
/** one chair alone: its middle and its seat's top; `down`: it goes down this far with him on it; unset, it goes in. `animal` null: a plain one. Nobody sits there, and it stays, always; with `down` it is HIS (stepHis) */
export interface ChairRow { x: number; y: number; animal: number | null; down?: number }
/** A CHAIR LYING ON ITS BACK on the floor: he pushes, and nothing; a breath after he has let it be it gets up with a grunt, and stands where he stood */
export interface FallenChairRow { x: number; floor: number; animal: number }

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
export type WallEvent = { what: 'eyes' | 'out' | 'in' | 'trod' | 'open' | 'asks' | 'right' | 'notme'; seat: number };
/** the seat of the other one, the animal who asks beside the right one: it has no chair of its own there */
export const OTHER = 1000;
/** WHO STANDS BESIDE THE RIGHT ONE, the k-th (1 to 3) of a flight's order: an animal of the flight, in its own column, two or more from the right one's (nearer, the seats overlap), never the one he
 *  stands on. Not between him and the right one, if the order lets it (288 questions of 360: a hop at the right one came down on the wrong one on its way). Somebody still to come, if there is one; else
 *  somebody he has climbed (DIRECT-54, models/asks.py: there is one in all 120 orders) */
export function otherOf(o: ChairOrder, k: number): number {
  const ok = o.map((_, j) => j).filter((j) => j !== k && j !== k - 1 && Math.abs(o[j] - o[k]) >= 2), off = ok.filter((j) => (o[j] - o[k - 1]) * (o[j] - o[k]) > 0), w = [off.filter((j) => j > k), off, ok.filter((j) => j > k), ok].find((q) => q.length)!;
  return w[(o[0] + k) % w.length];
}

/** THE NEXT BUT ONE PEEKS (the lead, 12-23; 7-3's channel): on the way down, and over the chairs alone before it, the animal two chairs ahead of him puts its head over the edge of its seat and looks at
 *  him, no further from him than `far` (px); it is up in `up` s, and as he sets out for the next it goes back, in `down` s, long before he is there. A look only: it is asleep when he lands */
export const PEEK = { far: 620, up: 0.45, down: 0.3 } as const;
/** the moments a line may wait on: he has answered wrong three times on a wall that asks */
export const CHAIR_MOMENTS = { wrong3: 'chairs:wrong3' } as const;

/** THE ANIMALS OF THIS ONE GET UP AND GO, each in its own way (chairLeaves.ts), and leave an empty stone: a way down that goes. (Every other wall's chairs go in) */
export const leavesUp = (r: Pick<ChairWallRow, 'way' | 'mode'>): boolean => r.way === 'down' && r.mode === 'goes';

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
  /** a wall that asks: how many of each flight he has got right; the question now: which chair (of all), who stands beside it (of all), since when (s), and the wrong one trodden on since (s) or -1 */
  readonly got: number[];
  ask: { at: number; other: number; t: number; wrong: number } | null = null;
  /** the other one's chair, in the row of the question */
  readonly guest: Seat = newSeat();
  /** where the guest is drawn as it goes in: the row's chair and the animal */
  guestAt: { at: number; other: number } | null = null;
  /** how often he was wrong at each */
  readonly wrong: number[];
  constructor(readonly row: ChairWallRow, readonly easy: boolean) {
    this.order = row.from.flatMap((q) => (typeof q === 'string' ? Array(CHAIR.cols).fill(null) : [...q]));
    this.seats = this.order.map(newSeat);
    this.got = row.from.map(() => 0);
    this.wrong = this.order.map(() => 0);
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
  /** the right one waves: he has been wrong here often enough */
  waves(i: number): boolean { return !!this.ask && this.ask.at === i && this.wrong[i] >= CHAIR.helps[this.easy ? 'easy' : 'normal']; }

  /** A FACE THAT IS AWAKE CARRIES HIM from that step on, whatever the drawing still does (the lead, 12-23: who knew the answer and hopped at once fell): the two of a question, from the step it is asked;
   *  the wrong one till it has sighed. Trodden on early, it comes out under him at once */
  carries(i: number): boolean {
    const q = this.ask, s = i === OTHER ? this.guest : this.seats[i];
    // (one he had right carries him while it still comes out; not one whose animal looks out elsewhere)
    if (i !== OTHER && this.row.mode === 'asks' && i % CHAIR.cols > 0 && i % CHAIR.cols < this.got[Math.floor(i / CHAIR.cols)] && this.guestAt?.other !== i) return true;
    return s.k >= CHAIR.solid || (!!q && (i === OTHER ? q.other >= 0 && this.guestAt?.at === q.at && q.wrong < CHAIR.notMe : q.at === i));
  }
  /** ALL HE HAS CLIMBED, when there is no more to ask: as he leaves the last one they fall asleep; as he sits (sit) all of them look at him, in one step, till he is off that chair */
  private left = false; looks = false;
  sit(on: boolean): void { this.looks = on; if (on) for (const s of this.seats) { s.eyes = 1; s.blink = 0; } }
  private get rests(): boolean { return this.left && !this.looks; }

  /** from one one's eyes to the next (s) */
  gap(breath: number): number { return (breath - CHAIR.then) / Math.max(1, this.n - 1); }

  step(dt: number, him: HimOnWall, breath: number): WallEvent[] {
    const out: WallEvent[] = [], n = this.n;
    if (this.phase === 'shut') return out;
    const was = this.t;
    this.t += dt;
    if (this.phase === 'eyes') {
      // (a wall that asks gives nothing away: all their eyes at once; on Easy one by one, in his order)
      for (let i = 0; i < n; i++) { const at = (this.row.mode === 'asks' && !this.easy ? 0 : i * this.gap(breath)) + 0.01; if (was < at && this.t >= at) out.push({ what: 'eyes', seat: i }); stepSeat(this.seats[i], dt, false, this.t >= at); }
      if (this.t >= breath) { this.phase = 'open'; this.t = 0; out.push({ what: 'open', seat: -1 }); }
      return out;
    }
    if (this.row.mode === 'asks') { this.asks(dt, him, breath, out); return out; }
    // he treads on one
    if (him.seat >= 0) {
      const s = this.seats[him.seat];
      this.at = this.seq(him.seat);
      if (s.trod < 0 && s.k > CHAIR.solid) { s.trod = 0; if (this.row.mode !== 'stays') s.blink = CHAIR.blink; out.push({ what: 'trod', seat: him.seat }); }
      // (going down, one he has left goes as soon as he stands on a lower one: he hops over it to the next but one, and still there it caught him again, the ones below gone by then; DIRECT-61)
      if (this.row.way === 'down' && this.row.mode === 'goes') for (let i = him.seat + 1; i < n; i++) { const q = this.seats[i]; if (q.trod >= 0) { q.gone = true; q.trod = -1; } }
    }
    // on plain ground: a wall that goes is whole again
    this.rest = him.ground !== null ? this.rest + dt : 0;
    // (whose animals got up and went: only from up where he starts down it. From the bank he sees who has gone)
    const top = this.row.floor - rowsUp(n - 1) * CHAIR.row;
    if (him.ground !== null && this.rest >= CHAIR.whole && this.row.mode !== 'stays' && (!leavesUp(this.row) || him.ground < top + 8)) {
      for (const s of this.seats) if (s.gone || s.trod >= 0) { s.gone = false; s.trod = -1; }
      // (the ones on the way from where he stands: over him going up, under him going down)
      const y = him.ground, on = (i: number) => { const q = this.row.floor - rowsUp(i) * CHAIR.row; return this.row.way === 'down' ? q > y + 8 : q < y - 8; };
      let first = n; for (let i = 0; i < n; i++) if (on(i)) first = Math.min(first, this.seq(i));
      this.at = first - 1;
    }
    for (let i = 0; i < n; i++) {
      const s = this.seats[i], mode = this.row.mode;
      if (s.trod >= 0 && mode !== 'stays') { s.trod += dt; if (s.trod >= breath) { s.gone = true; s.trod = -1; } }
      // (they come one after another, never all in one step)
      const want = this.t >= (this.row.way === 'down' ? n - 1 - i : i) * CHAIR.step && !s.gone;
      // (going down they are asleep till he lands: chairLeaves.ts)
      if (stepSeat(s, dt, want, leavesUp(this.row) ? s.trod >= 0 : !s.gone)) out.push({ what: want ? 'out' : 'in', seat: i });
    }
    return out;
  }
  /** a wall that asks, one step */
  private asks(dt: number, him: HimOnWall, breath: number, out: WallEvent[]): void {
    const C = CHAIR.cols, on = him.seat, f = on >= 0 && on < this.n ? Math.floor(on / C) : -1;
    if (on >= 0 && on < this.n) {
      const s = this.seats[on], k = on - f * C;
      if (k === this.got[f] && (s.k > CHAIR.solid || this.ask?.at === on)) { this.got[f]++; out.push({ what: 'right', seat: on }); if (this.ask?.at === on) this.ask = null; }
      if (s.trod < 0) { s.trod = 0; s.blink = CHAIR.blink; out.push({ what: 'trod', seat: on }); }
    }
    // (off it, it may be trodden on again)
    this.seats.forEach((s, i) => { if (i !== on) s.trod = -1; });
    this.left = this.got.every((q) => q === C) && on < 0;
    const next = f >= 0 && on === f * C + this.got[f] - 1 && this.got[f] < C ? on + 1 : -1;
    // (he stands where the question is: it is asked. On the ground, or on one further down: it is over, and is asked again when he is back)
    if (next >= 0 && this.ask?.at !== next) { const k = next - f * C, o = this.order.slice(f * C, f * C + C) as number[]; this.ask = { at: next, other: k < C - 1 ? f * C + otherOf(o, k) : -1, t: 0, wrong: -1 }; out.push({ what: 'asks', seat: next }); }
    else if (this.ask && (him.ground !== null || (f >= 0 && next !== this.ask.at))) this.ask = null;
    const q = this.ask;
    if (q) {
      q.t += dt;
      // (he has only come by it on his way: that is no answer)
      if (on === OTHER) q.wrong = Math.max(0, q.wrong) + dt; else if (q.wrong < CHAIR.notMe) q.wrong = -1;
      if (q.wrong >= CHAIR.notMe && this.guest.trod < 0) { this.guest.trod = 0; this.wrong[q.at]++; out.push({ what: 'notme', seat: q.other }); }
    }
    const there = !!q && q.t >= breath;
    // (up on a sill, however he got there, the flights under it are climbed: the next one's first chair is out, and stays)
    if (him.ground !== null) this.got.forEach((_, g) => { if (him.ground! < this.row.floor - ledgeUp(g + 1) + 8) this.got[g] = C; });
    // (the last one has to be gone before the next one's eyes open: one seat, one guest)
    const mine = !!q && q.other >= 0 && (this.guestAt === null || this.guestAt.at === q.at);
    if (mine) this.guestAt = { at: q!.at, other: q!.other };
    // (the wrong one's lids fall as it sighs, and it goes; the question with it)
    const holds = (there || on === OTHER) && mine && q!.wrong < CHAIR.notMe;
    if (stepSeat(this.guest, dt, holds, mine && q!.wrong < CHAIR.notMe * 0.4)) out.push({ what: holds ? 'out' : 'in', seat: OTHER });
    if (q && q.wrong >= CHAIR.notMe) this.ask = null;
    if (this.guest.k <= 0 && this.guest.eyes <= 0 && !mine) { this.guestAt = null; this.guest.trod = -1; }
    this.seats.forEach((s, i) => {
      const g = Math.floor(i / C), k = i - g * C, right = this.ask?.at === i;
      // (an animal is only ever in one place)
      const away = this.guestAt?.other === i;
      const want = !away && (k < this.got[g] || (k === 0 && this.t >= CHAIR.step && (g === 0 || this.got[g - 1] === C)) || (right && there));
      if (stepSeat(s, dt, want, this.looks || (!this.rests && !away && (want || right)))) out.push({ what: want ? 'out' : 'in', seat: i });
    });
  }
  /** put back: his order is kept, every chair is whole */
  respawn(): void {
    this.looks = false; this.left = false; this.at = -1; this.rest = 0; this.ask = null; this.guestAt = null; Object.assign(this.guest, newSeat());
    if (this.phase !== 'open') { this.begin(); return; }
    for (const s of this.seats) { s.gone = false; s.trod = -1; s.blink = 0; }
  }
}

/** a chair on its back, as it runs: lies; gets (up, `t` s in); up. `x` where it stands then */
export interface FallenChair { mode: 'lies' | 'waits' | 'gets' | 'up'; t: number; push: number; x: number; d: -1 | 1; seat: Seat }
export const newFallen = (r: FallenChairRow): FallenChair => ({ mode: 'lies', t: 0, push: 0, x: r.x, d: -1, seat: newSeat() });
/** one step: `side` which side of it he pushes from (0: he does not), `himX` where he is. What happened */
export function stepFallen(s: FallenChair, dt: number, side: -1 | 0 | 1, himX: number, breath: number): 'pushed' | 'gets' | 'up' | null {
  const F = CHAIR.fallen;
  s.t += dt;
  s.seat.blink = Math.max(0, s.seat.blink - dt);
  s.seat.eyes = to(s.seat.eyes, s.mode === 'gets' || s.mode === 'up' ? 1 : 0, dt / 0.15);
  if (s.mode === 'lies') {
    s.push = side ? s.push + dt : 0;
    if (s.push < F.push) return null;
    s.mode = 'waits'; s.t = 0; s.x = himX; s.d = side as -1 | 1;
    return 'pushed';
  }
  if (s.mode === 'waits' && s.t >= breath) { s.mode = 'gets'; s.t = 0; return 'gets'; }
  if (s.mode === 'gets' && s.t >= F.up) { s.mode = 'up'; s.t = 0; s.seat.k = 1; s.seat.blink = CHAIR.blink; return 'up'; }
  return null;
}

/** a chair alone, as it runs */
export interface LoneChair { seat: Seat; /** how far down it is (px) */ low: number; /** gone, or down, this long (s) */ rest: number }
export const newLone = (): LoneChair => ({ seat: { ...newSeat(), k: 1, eyes: 0 }, low: 0, rest: 0 });
/** one step: its eyes open as he treads; a breath later it goes in, or down with him; whole again, he may tread on it again. What happened */
export function stepLone(l: LoneChair, r: Pick<ChairRow, 'down'>, dt: number, on: boolean, breath: number, plain = false, /** he stands where he may want it: else one whose animal went stays gone */ wanted = true): 'trod' | 'in' | 'out' | null {
  if (plain) return null;
  const s = l.seat; let ev: 'trod' | 'in' | 'out' | null = null;
  if (on && s.trod < 0 && !s.gone) { s.trod = 0; s.blink = 0; ev = 'trod'; }
  if (s.trod >= 0 && (s.trod += dt) >= breath) { s.trod = -1; s.gone = true; l.rest = 0; ev = 'in'; }
  if (s.gone) {
    const deep = r.down ?? 0, there = r.down ? l.low >= deep : s.k <= 0;
    if (r.down) l.low = Math.min(deep, l.low + CHAIR.down * dt);
    // (it waits for him to get off: it never lifts him, nor shuts on him)
    l.rest = there && !on ? l.rest + dt : 0;
    if (l.rest >= CHAIR.back2 && (wanted || r.down !== undefined)) { s.gone = false; ev = 'out'; }
  } else l.low = Math.max(0, l.low - CHAIR.down * dt);
  stepSeat(s, dt, r.down !== undefined || !s.gone, s.trod >= 0 || (s.gone && l.rest < 0.4));
  return ev;
}

/** A WAY DOWN MAY BEGIN FROM A CHAIR ALONE beside it, in place of a ledge: so far its middle stands from the wall's side at the least (nearer, its seat touches the first column's), so far from the
 *  last column's middle at the most, and so high over the top chair (px). Flown on the engine, both settings, from all three parts of a seat, with one long hop and a quick second one: all land up to
 *  280 on a seat as high as his, and up to 300 on one 40 to 80 lower */
export const START = { near: 60, level: 280, far: 300, drop: 40, high: 80 } as const;
/** the chair alone a way down begins from: the nearest one before or behind it that is about as high as its top */
export function startOf<C extends Pick<ChairRow, 'x' | 'y'>>(r: Pick<ChairWallRow, 'x' | 'floor' | 'from' | 'way'>, alone: readonly C[]): C | undefined {
  if (r.way !== 'down') return undefined;
  const top = r.floor - ledgeUp(r.from.length) + CHAIR.row, off = (q: C) => Math.max(r.x - q.x, q.x - r.x - CHAIR.cols * CHAIR.col);
  return alone.filter((q) => off(q) > 0 && off(q) < 200 && Math.abs(top - q.y) < 160).sort((a, b) => off(a) - off(b))[0];
}

/** HIS OWN CHAIR (7-3's eleventh; the lead, 12-23: "he sits, all ten look at him at once, one breath, then down it goes with him"): how fast it goes down in the middle of its way (px/s), slower as it begins and
 *  as it comes to rest; he sits once he is on it, or half on it beside it, and no faster than `still` (px/s): then to its middle at `settle` (px/s), and it goes when he is within `mid` of that (px), or pushes
 *  at the rock beside it, no further off than `rock`; on its way it holds him there, so that no wall beside it keeps him by the rim; `beside`: so far from its middle he counts as on it (px) */
export const HIS = { speed: 110, still: 45, settle: 130, mid: 10, rock: 24, beside: 56 } as const;
export interface HisChair { /** since he sat down on it (s), 0: he has not */ sat: number; /** how long it has been going down (s) */ went: number; low: number; there: boolean }
export const newHis = (): HisChair => ({ sat: 0, went: 0, low: 0, there: false });
/** one step. Off it before the breath is over, and it waits for him; it goes down only with him on it, stays down for good, and never goes from under him */
export function stepHis(h: HisChair, down: number, dt: number, on: boolean, vx: number, breath: number, off = 0): 'sits' | 'sinks' | 'there' | null {
  if (h.there) return null;
  if (h.went === 0) {
    if (!on) { h.sat = 0; return null; }
    if (h.sat === 0 && Math.abs(vx) > HIS.still) return null;
    const first = h.sat === 0;
    h.sat += dt;
    if (h.sat >= breath && Math.abs(off) <= (Math.abs(vx) < HIS.still ? HIS.rock : HIS.mid)) { h.went = 1e-6; return 'sinks'; }
    return first ? 'sits' : null;
  }
  if (!on) return null;
  h.went += dt;
  const u = Math.min(1, (h.went * HIS.speed) / down);
  h.low = down * u * u * (3 - 2 * u);
  if (u < 1) return null;
  h.low = down; h.there = true;
  return 'there';
}

/** what is wrong with a wall, in words (direct/lay.ts throws them). `floors`: the level's; `carvings`: the ids of the pictures laid so far; `waters`: the open water a way down may stand over */
export function chairWallFaults(r: ChairWallRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>, carvings: ReadonlySet<string>, alone: readonly ChairRow[] = [], waters: ReadonlyArray<{ x0: number; x1: number; y: number }> = []): string[] {
  const bad: string[] = [], at = `the wall of chairs at x ${r.x}`, w = CHAIR.cols * CHAIR.col, ground = (x: number, y: number) => floors.some((q) => Math.abs(q.y - y) < 1 && x >= q.x0 && x <= q.x1);
  if (!r.from.length) bad.push(`${at}: no flight: which carving is it filled by?`);
  for (const q of r.from) {
    if (typeof q === 'string') { if (!carvings.has(q)) bad.push(`${at}: no carving '${q}' is laid before it (pictures: [{ id: '${q}', ... }])`); }
    else if (q.length !== CHAIR.cols || new Set(q).size !== CHAIR.cols || q.some((c) => !(c >= 0 && c < CHAIR.cols && Number.isInteger(c)))) bad.push(`${at}: the order ${q.join(' ')} is not five columns, each once`);
  }
  // (a way down may stand in the water: then its bank is beside it, a hop from the last chair whichever column that is)
  const over = r.way === 'down' && !ground(r.x + w / 2, r.floor) ? waters.find((q) => q.x0 < r.x && q.x1 > r.x + w && q.y > r.floor - CHAIR.row + CHAIR.lip) : undefined;
  if (over) { if (!floors.some((q) => Math.abs(q.y - r.floor) < 1 && ((q.x0 >= r.x + w && q.x0 - r.x - CHAIR.col / 2 <= START.level) || (q.x1 <= r.x && r.x + w - CHAIR.col / 2 - q.x1 <= START.level)))) bad.push(`${at}: it stands in the water, and no bank at ${r.floor} begins within ${START.level} of the far column: he hops there from the last chair`); }
  else if (!ground(r.x + w / 2, r.floor)) bad.push(`${at}: no floor at its foot (${r.floor})${r.way === 'down' ? ', nor open water right across under it' : ''}`);
  for (let f = 1; f < r.from.length; f++) if (!floors.some((q) => Math.abs(q.y - (r.floor - ledgeUp(f))) < 1 && q.x1 > r.x && q.x0 < r.x + w)) bad.push(`${at}: no sill between flight ${f} and the next, at y ${r.floor - ledgeUp(f)}: a rest, and a place a fall ends`);
  const top = r.floor - ledgeUp(r.from.length);
  if (r.beyond) {
    const b = r.beyond, far = b.x - (r.x + (CHAIR.cols - 0.5) * CHAIR.col), up = r.floor - rowsUp(r.from.length * CHAIR.cols - 1) * CHAIR.row - b.y;
    if (!alone.some((q) => q.x === b.x && q.y === b.y)) bad.push(`${at}: no chair alone at ${b.x}, ${b.y}, where he goes on to from the last one (loneChairs)`);
    if (far < 100 || far > 200 || up > 135 || up < 125) bad.push(`${at}: the chair he goes on to is ${far} from the last column and ${up} over it: 100 to 200, and 125 to 135 up (lower, he gets there from the chair before the last)`);
  } else if (!floors.some((q) => Math.abs(q.y - top) < 1 && q.x0 <= r.x + w + 60 && q.x1 >= r.x - 60) && startOf(r, alone)) {
    const b = startOf(r, alone)!, side = Math.max(r.x - b.x, b.x - r.x - w), far = side + w - CHAIR.col / 2, up = top + CHAIR.row - b.y, most = up >= START.drop ? START.far : START.level;
    if (side < START.near) bad.push(`${at}: the chair he comes from stands ${side} beside it: ${START.near} or more, or its seat touches the first column's`);
    if (far > most) bad.push(`${at}: from the chair he comes from to the far column it is ${far}: ${most} at the most with that chair ${up} over the top one`);
    if (up < 0 || up > START.high) bad.push(`${at}: the chair he comes from is ${up} over the top one: 0 to ${START.high}`);
  } else if (!floors.some((q) => Math.abs(q.y - top) < 1 && q.x0 <= r.x + w + 60 && q.x1 >= r.x - 60)) bad.push(`${at}: no ledge at its top, one row over the last chair (y ${top}), within a hop of every column${r.way === 'down' ? ', nor a chair alone beside it to come from' : ''}`);
  if (r.way === 'down') for (const q of floors) if (Math.abs(q.y - top) < 1 && q.x1 > r.x - 17 && q.x0 < r.x + w + 17) bad.push(`${at}: the ledge he starts down from (x ${q.x0} to ${q.x1}) hangs over a chair: it ends beside the wall, at ${r.x - 17} or before; straight down under him he lands 25 times in 100`);
  if (r.mode === 'asks' && r.way === 'down') bad.push(`${at}: it asks who sat down next, and on the way down that is the one before (way 'down': 'goes')`);
  if (r.shows && r.way === 'down') bad.push(`${at}: it shows itself from its foot (shows), and he comes from its top (way 'down')`);
  return bad;
}
export function loneChairFaults(r: ChairRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number }>, waters: ReadonlyArray<{ x0: number; x1: number; y: number }> = []): string[] {
  const bad: string[] = [], at = `the chair at x ${r.x}`;
  if (r.animal !== null && !(Number.isInteger(r.animal) && r.animal >= 0 && r.animal < 10)) bad.push(`${at}: animal ${r.animal}: 0 to 9 (animalArt.ts ANIMALS), or null, a plain one`);
  // (his own: it comes to rest over the floor, never in it)
  if (r.animal === null && r.down !== undefined) { const under = floors.filter((q) => q.y > r.y && r.x > q.x0 && r.x < q.x1).map((q) => q.y).sort((a, b) => a - b)[0]; if (under !== undefined && r.y + r.down + CHAIR.lip > under) bad.push(`${at}: his own goes down ${r.down} px, into the floor ${under - r.y} under it`); }
  if (r.down !== undefined && !(r.down > 0)) bad.push(`${at}: it goes down ${r.down} px`);
  if (![...floors, ...waters].some((q) => q.y > r.y && r.x > q.x0 && r.x < q.x1)) bad.push(`${at}: nothing under it: when it goes he falls on to a floor, or into open water`);
  return bad;
}

/** the stage as the level check and the bots' route read it: every chair out, in one order he might make (each next one a hop from the last), and the one alone in its place. In the stage they are not
 *  there till he has made them; without them there is no way up at all */
export function chairView<P extends { id: number; x: number; y: number; width: number; broken?: boolean }, S extends { platforms: P[]; chairWalls?: ReadonlyArray<{ row: ChairWallRow; seats: readonly number[] }> }>(stage: S): S {
  if (!stage.chairWalls?.length) return stage;
  const out = new Map<number, number>();
  for (const w of stage.chairWalls) w.seats.forEach((id, i) => out.set(id, seatAt(w.row, i, [2, 1, 3, 0, 4][i % CHAIR.cols]).x - CHAIR.w / 2));
  return { ...stage, platforms: stage.platforms.map((q) => (out.has(q.id) ? { ...q, x: out.get(q.id)!, broken: false } : q)) };
}
