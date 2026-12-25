/**
 * flipStep — THE CRUST: WHATEVER GETS LANDED ON, FLIPS (World 9; ENG-W5H). A step is RED (soft, it holds him FLIP.hold s and then sinks under him) or BLACK
 * (hard, it holds). Every landing turns it over: red, black, red again. Pure: no canvas, no engine, no stage. Two parts, each of use alone:
 *   FlipStep   one step's own state: landed on, stood on, sunk, back again (for any floor that flips)
 *   FlipWall   a wall of them seen from the side, one flick one step: up or down one, to either side. All black at once: the wall is WHOLE, and flips no more
 * Run by pieces/flipPiece.ts, laid by direct/lay.ts Beat.flips.
 */
export const FLIP = {
  /** a step (px): how wide, how deep */
  w: 94, thin: 24,
  /** the next step stands this far to the side and this far up or down (px) */
  dx: 64, dy: 72, slack: 12,
  /** a hop from one to the next (s), and how high it goes over the straight way, up and down (px) */
  hop: 0.3, over: { up: 30, down: 16 },
  /** red holds him this long (s); it is seen to go for the last of it; then it sinks, and is back, red, so long after */
  hold: { normal: 1, easy: 1.7 }, sink: 0.24, back: 0.8,
  /** he drops this fast (px/s²) */
  g: 1900,
  /** the wall is his thumb's this near its foot (px); and he is let go so far off it */
  near: 38, off: 96,
  /** a thumb gone this far has said a way (css px); it says another when it has turned this much (the cosine), or lifted */
  flick: 20, turn: 0.45,
  /** a flick this much off a step's own way (the cosine) is not meant for it */
  aim: 0.55,
  /** all black: this long (s) before it is told */
  whole: 0.3,
} as const;

export interface FlipPlace { x: number; y: number }
/** one wall: its steps (the middle of each and its top), the ground at its foot he hops up from, where he falls to with nothing under him (`lava`: a heart; else ground), the steps black from the start, and `out`: the place one flick from a step of it that is open once it is whole (the next wall's foot, or ground he walks on from) */
export interface FlipRow { steps: FlipPlace[]; foot: FlipPlace; bed: number; lava?: true; black?: number[]; out?: FlipPlace }
export interface FlipLaid extends FlipRow { ids: number[] }

/** one step's own state */
export class FlipStep {
  red: boolean;
  /** how long he has stood on it red (s) */
  heat = 0;
  /** sunk this long ago (s); NaN: it is there */
  gone = NaN;
  /** since it last turned over (s), for the picture */
  since = 9;
  constructor(readonly first: boolean) { this.red = first; }
  get there(): boolean { return Number.isNaN(this.gone); }
  land(): void { this.red = !this.red; this.heat = 0; this.since = 0; }
  /** one step of time; true as it sinks under who stands on it */
  step(dt: number, stood: boolean, hold: number): boolean {
    this.since += dt;
    if (!this.there) { this.gone += dt; if (this.gone >= FLIP.back && !stood) { this.gone = NaN; this.heat = 0; } return false; }
    if (!stood || !this.red) { this.heat = 0; return false; }
    this.heat += dt;
    if (this.heat < hold) return false;
    this.gone = 0;
    return true;
  }
}

export const FOOT = -1;
/** ... and the place he leaves it by */
export const OUT = -2;
export type FlipSay = 'hop' | 'black' | 'red' | 'tick' | 'sink' | 'no' | 'burn' | 'thud' | 'whole' | 'off';
interface Hop { to: number; t: number; T: number; x0: number; y0: number; x1: number; y1: number; over: number }

/** the steps one flick reaches from a place */
export function flipNext(row: Pick<FlipRow, 'steps' | 'foot' | 'out'>, at: number, whole = false): number[] {
  const a = at === FOOT ? row.foot : at === OUT ? row.out! : row.steps[at], out: number[] = [], one = (b: FlipPlace) => Math.abs(Math.abs(b.x - a.x) - FLIP.dx) <= FLIP.slack && Math.abs(Math.abs(b.y - a.y) - FLIP.dy) <= FLIP.slack;
  row.steps.forEach((b, i) => { if (i !== at && one(b)) out.push(i); });
  if (at >= 0 && one(row.foot) && row.foot.y > a.y) out.push(FOOT);
  if (at >= 0 && whole && row.out && one(row.out)) out.push(OUT);
  return out;
}

export class FlipWall {
  steps: FlipStep[];
  at = FOOT;
  hop: Hop | null = null;
  /** he drops: this fast, towards this height; where he lands: a step, the foot, or nothing (the lava) */
  fall: { v: number; y: number; to: number | null } | null = null;
  next: { x: number; y: number } | null = null;
  whole = false;
  private beat = NaN;
  x: number; y: number;
  facing: 1 | -1 = 1;
  readonly says: FlipSay[] = [];
  /** landings, and times he sank, for the tests and the toy's own log */
  landed = 0; sank = 0;
  constructor(readonly row: FlipRow, readonly easy = false) { this.steps = this.fresh(); this.x = row.foot.x; this.y = row.foot.y; }
  private fresh() { return this.row.steps.map((_, i) => new FlipStep(!this.row.black?.includes(i))); }
  place(i: number): FlipPlace { return i === FOOT ? this.row.foot : i === OUT ? this.row.out! : this.row.steps[i]; }
  get hold(): number { return this.easy ? FLIP.hold.easy : FLIP.hold.normal; }
  get still(): boolean { return !this.hop && !this.fall; }
  get reds(): number { return this.steps.filter((s) => s.red).length; }
  /** he is at the foot again, the wall as he left it */
  toFoot(): void { this.at = FOOT; this.hop = this.fall = this.next = null; this.x = this.row.foot.x; this.y = this.row.foot.y; }
  again(): void { if (this.whole) return; this.steps = this.fresh(); this.beat = NaN; this.toFoot(); }

  /** he flicked this way (any length). In the air it waits for his landing: one, the last */
  flick(x: number, y: number): void {
    if (!this.whole && !Number.isNaN(this.beat)) return;
    if (!this.still) { if (!this.fall) this.next = { x, y }; return; }
    this.go(x, y);
  }
  /** the step a flick from here means: the one whose way is nearest its own */
  aim(x: number, y: number): number | null {
    const a = this.place(this.at), n = Math.hypot(x, y) || 1;
    let best: number | null = null, most: number = FLIP.aim, second = -1;
    for (const i of flipNext(this.row, this.at, this.whole)) {
      if (i >= 0 && !this.steps[i].there) continue;
      const b = this.place(i), d = Math.hypot(b.x - a.x, b.y - a.y);
      // (straight up or down between two: the side he faces)
      const c = ((b.x - a.x) * x + (b.y - a.y) * y) / (d * n) + (Math.sign(b.x - a.x) === this.facing ? 0.03 : 0);
      if (c > most) { second = best === null ? -1 : most; most = c; best = i; } else if (c > second) second = c;
    }
    // (level, with one over it and one under it as near: he meant neither for certain, and a wrong hop costs him)
    if (best !== null && Math.abs(y) / n < 0.2 && most - second < 0.15) return null;
    return best;
  }
  private go(x: number, y: number): void {
    const to = this.aim(x, y);
    if (Math.abs(x) > 0.2 * Math.hypot(x, y)) this.facing = x > 0 ? 1 : -1;
    if (to === null) { this.says.push(this.at === FOOT && y > -0.35 * Math.abs(x) ? 'off' : 'no'); return; }
    const b = this.place(to);
    this.facing = b.x > this.x ? 1 : -1;
    this.hop = { to, t: 0, T: FLIP.hop, x0: this.x, y0: this.y, x1: b.x, y1: b.y, over: b.y < this.y ? FLIP.over.up : FLIP.over.down };
    this.says.push('hop');
  }
  private land(to: number): void {
    const b = this.place(to);
    this.at = to; this.x = b.x; this.y = b.y; this.hop = this.fall = null;
    if (to >= 0 && !this.whole) {
      const s = this.steps[to];
      s.land(); this.landed++;
      this.says.push(s.red ? 'red' : 'black');
      if (!this.reds) { this.beat = 0; this.next = null; return; }
    } else this.says.push('thud');
    if (this.next) { const n = this.next; this.next = null; this.go(n.x, n.y); }
  }
  step(dt: number): void {
    if (!Number.isNaN(this.beat) && !this.whole) { this.beat += dt; if (this.beat >= FLIP.whole) { this.whole = true; this.says.push('whole'); } }
    const on = this.still ? this.at : FOOT;
    this.steps.forEach((s, i) => {
      const was = s.heat;
      if (s.step(dt, i === on, this.hold)) this.sink(i);
      // (it ticks, faster as it goes)
      else if (s.heat > 0 && Math.floor((s.heat / this.hold) ** 1.5 * 6) !== Math.floor((was / this.hold) ** 1.5 * 6)) this.says.push('tick');
    });
    if (this.hop) {
      const h = this.hop, u = Math.min(1, (h.t += dt) / h.T);
      this.x = h.x0 + (h.x1 - h.x0) * u;
      this.y = h.y0 + (h.y1 - h.y0) * u - h.over * 4 * u * (1 - u);
      if (u >= 1) this.land(h.to);
    } else if (this.fall) {
      const f = this.fall;
      f.v += FLIP.g * dt;
      this.y = Math.min(f.y, this.y + f.v * dt);
      if (this.y < f.y) return;
      if (f.to !== null) this.land(f.to); else { this.fall = null; this.says.push('burn'); this.toFoot(); }
    }
  }
  /** it goes under him: he drops to the step right below, or to the ground, or into the lava */
  private sink(i: number): void {
    const a = this.row.steps[i];
    let to: number | null = null, y = this.row.bed;
    this.row.steps.forEach((b, k) => { if (b.y > a.y + 8 && b.y < y && Math.abs(b.x - a.x) < FLIP.w / 2 && this.steps[k].there) { to = k; y = b.y; } });
    if (to === null && !this.row.lava) { to = FOOT; y = this.row.foot.y; }
    this.fall = { v: 0, y, to };
    this.next = null; this.sank++;
    this.says.push('sink');
  }
}

/** what is wrong with a wall, in words */
export function flipFaults(r: FlipRow): string[] {
  const out: string[] = [], at = `the wall of steps at x ${r.foot.x}`;
  if (!r.steps.length || r.steps.length > 12) out.push(`${at}: ${r.steps.length} steps (1 to 12)`);
  if (!flipNext(r, FOOT).length) out.push(`${at}: no step is one flick from its foot`);
  const seen = new Set<number>([FOOT]), q = [FOOT];
  while (q.length) for (const n of flipNext(r, q.pop()!)) if (!seen.has(n)) { seen.add(n); q.push(n); }
  r.steps.forEach((s, i) => { if (!seen.has(i)) out.push(`${at}: no way of flicks to the step at ${s.x}, ${s.y}`); });
  if (r.out && !r.steps.some((_, i) => flipNext(r, i, true).includes(OUT))) out.push(`${at}: no step is one flick from its way out`);
  if (!out.length && fewest(r) === null) out.push(`${at}: it cannot be made black`);
  return out;
}
/** the fewest landings that make it black, with this first step (unset: any), or null */
export function fewest(r: FlipRow, first?: number): number | null {
  const n = r.steps.length, full = (1 << n) - 1, next = r.steps.map((_, i) => flipNext(r, i)), foot = flipNext(r, FOOT), key = (m: number, a: number) => m * 16 + a + 1;
  const m0 = (r.black ?? []).reduce((m, i) => m | (1 << i), 0), far = new Map<number, number>([[key(m0, FOOT), 0]]), q: Array<[number, number]> = [[m0, FOOT]];
  for (let k = 0; k < q.length; k++) {
    const [m, a] = q[k], d = far.get(key(m, a))!;
    for (const b of a === FOOT ? (k === 0 && first !== undefined ? [first] : foot) : next[a]) {
      const m2 = b === FOOT ? m : m ^ (1 << b), d2 = d + (b === FOOT ? 0 : 1);
      if (m2 === full) return d2;
      if (!far.has(key(m2, b))) { far.set(key(m2, b), d2); q.push([m2, b]); }
    }
  }
  return null;
}

/** ONE THUMB, ONE FLICK, ONE STEP. A long slide is still one: the thumb says a way when it has gone FLIP.flick px, and the next only once it has turned, or lifted. So a thumb that never leaves the glass plays too */
export class FlickThumb {
  private id: number | null = null;
  private x = 0; private y = 0;
  private said: { x: number; y: number } | null = null;
  constructor(private readonly onFlick: (x: number, y: number) => void) {}
  down(id: number, x: number, y: number) { this.id = id; this.x = x; this.y = y; this.said = null; }
  move(id: number, x: number, y: number) {
    if (id !== this.id) return;
    const dx = x - this.x, dy = y - this.y, d = Math.hypot(dx, dy), s = this.said;
    // (on along the way it has said: that is the same flick, and the next is measured from the furthest it got)
    if (s && dx * s.x + dy * s.y > FLIP.turn * d) { if (d > 2) { this.x = x; this.y = y; } return; }
    if (d < FLIP.flick) return;
    this.x = x; this.y = y; this.said = { x: dx / d, y: dy / d };
    this.onFlick(dx / d, dy / d);
  }
  up(id: number) { if (id === this.id) this.id = this.said = null; }
  reset() { this.id = this.said = null; }
}
