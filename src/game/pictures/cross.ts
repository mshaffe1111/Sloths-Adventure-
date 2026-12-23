/**
 * cross — THE COURT CROSSED FROM ABOVE (ENG-W7DIG, rule two; design SCOUT-W7, reference/design/v2/w7-carvings/, 7-3): rows of stone giants walk to
 * their table, and only their feet reach this low. He carries one small animal at a time across, under them, into a chair. Everything goes
 * by whole squares: a foot never slides, its shadow falls on the next square a little before it does, so one look tells him. A foot that
 * comes down on him is a chip: he is back at the start with his animal, and the chairs he has filled stay filled. The third chip puts him
 * out of the picture. What he hands back is the ORDER he filled the chairs in. Pure rules (picture.ts); drawn by crossArt.ts.
 */
import { BOARD, DX, DY, dice, type Square, type Way } from './picture.ts';

export const CROSS = {
  /** a hop (s); the thumb held on, the next one the same way comes this long after he lands (s): one slide is one square */
  hop: 0.15, again: 0.28,
  /** each chair filled, every giant steps this much quicker */
  quicker: 0.95,
  /** and from this many on, all of them a tenth quicker again: the end of it is a rush */
  rush: { from: 3, by: 1 / 1.1 },
  /** a chip: he is rubbed out and drawn again (s); this many put him out */
  rub: 0.6, drawn: 0.5, chips: 3,
  /** sitting an animal down, before he has the next (s) */
  sit: 0.6,
  /** a foot that has just come down, drawn landing (s) */
  land: 0.1,
  /** pushing on out at the foot of the picture this long takes him out (s) */
  leave: 0.45,
} as const;
export type Walker = 'crocodile' | 'panther' | 'owl' | 'oldest';
/** a row the giants walk: its ring of squares (`f` a foot), longer than the board so it comes round again; which way; how long a step (s) */
export interface Lane { y: number; ring: string; way: -1 | 1; beat: number; who: Walker }
export interface CrossSpec { lanes: readonly Lane[]; /** the shadow comes this long before its foot (s) */ shadow: number; /** the chairs' columns, all in row 0; a wall between */ chairs: readonly number[]; start: Square; /** the small ones waiting, in the order he takes them */ waiting: readonly Square[] }
/** the first crossing: five chairs, four rows of giants, a bank to stand on after each. The last row, before the chairs, is
 *  a quarter quicker than the scout's (the lead's play) */
export const CROSS_FIRST: CrossSpec = {
  shadow: 0.5, chairs: [0, 2, 4, 6, 8], start: { x: 4, y: 8 }, waiting: [{ x: 6, y: 8 }, { x: 2, y: 8 }, { x: 7, y: 8 }, { x: 5, y: 4 }],
  lanes: [
    { y: 1, ring: '.f.f.f......', way: -1, beat: 1.04, who: 'oldest' },
    { y: 3, ring: '.f.f...f.f..', way: 1, beat: 1.3, who: 'owl' },
    { y: 5, ring: '.f.f...f.f..', way: -1, beat: 1.4, who: 'panther' },
    { y: 7, ring: 'f.f.....f.f.', way: 1, beat: 1.5, who: 'crocodile' },
  ],
};
/** Easy: everybody a quarter slower, and the shadow half as long again */
export const easier = (s: CrossSpec): CrossSpec => ({ ...s, shadow: s.shadow * 1.5, lanes: s.lanes.map((l) => ({ ...l, beat: l.beat * 1.25 })) });

export type CrossEvent = 'hop' | 'bump' | 'step' | 'chip' | 'drawn' | 'seat' | 'next' | 'put-out' | 'leave' | 'done';
export interface LaneNow extends Lane { /** steps taken, and seconds into this one */ steps: number; t: number }

export class CrossGame {
  readonly cols = BOARD;
  readonly rows = BOARD;
  readonly lanes: LaneNow[];
  /** the chairs filled, in order */
  readonly squares: Square[] = [];
  /** him: the square he is on (or going to), and where he came from while he hops */
  readonly him: { x: number; y: number; fromX: number; fromY: number; hop: number; state: 'in' | 'rub' | 'drawn' | 'sit'; t: number; facing: Way };
  done = false;
  t = 0;
  chips = 0;
  /** every chip there has been, and hops (the log) */
  hurt = 0;
  hops = 0;
  /** the foot that chipped him, lifted again: its lane and how long ago */
  bow: { lane: number; t: number } | null = null;
  private was: Way | null = null;
  private next: Way | null = null;
  private rest = 0;
  private push = 0;
  private fresh = false;
  private out: CrossEvent[] = [];

  constructor(readonly spec: CrossSpec, seed = 1) {
    const rnd = dice(seed);
    for (const l of spec.lanes) if (l.ring.length <= BOARD || !l.ring.includes('.')) throw new Error(`cross: row ${l.y}'s ring must be longer than the board, with a gap`);
    this.lanes = spec.lanes.map((l) => ({ ...l, steps: 0, t: rnd() * l.beat * 0.9 }));
    this.him = { ...spec.start, fromX: spec.start.x, fromY: spec.start.y, hop: 1, state: 'in', t: 0, facing: 'up' };
  }

  /** how long this row's step takes now (s) */
  beat(l: Lane): number { const n = this.squares.length; return l.beat * CROSS.quicker ** n * (n >= CROSS.rush.from ? CROSS.rush.by : 1); }
  /** is a foot down in this square, `ahead` steps from now */
  foot(l: LaneNow, x: number, ahead = 0): boolean { const n = l.ring.length; return l.ring[(((x - l.way * (l.steps + ahead)) % n) + n) % n] === 'f'; }
  /** is a foot about to come down in this square: its shadow is on it */
  shadow(l: LaneNow, x: number): boolean { return l.t >= this.beat(l) - this.spec.shadow && this.foot(l, x, 1); }
  lane(y: number): LaneNow | undefined { return this.lanes.find((l) => l.y === y); }
  filled(x: number): boolean { return this.squares.some((q) => q.x === x); }
  /** may he hop there: on the board, no foot standing in it; in the top row only an empty chair */
  free(x: number, y: number): boolean {
    if (x < 0 || y < 0 || x >= this.cols || y >= this.rows) return false;
    if (y === 0) return this.spec.chairs.includes(x) && !this.filled(x);
    const l = this.lane(y);
    return !l || !this.foot(l, x);
  }

  step(dt: number, way: Way | null): readonly CrossEvent[] {
    this.out = [];
    if (this.done) return this.out;
    this.t += dt;
    if (this.bow && (this.bow.t += dt) > 1) this.bow = null;
    for (const l of this.lanes) {
      l.t += dt;
      const b = this.beat(l);
      if (l.t >= b) { l.t -= b; l.steps++; this.out.push('step'); }
    }
    this.stepHim(dt, way);
    this.under();
    this.was = way;
    return this.out;
  }

  private stepHim(dt: number, way: Way | null) {
    const h = this.him, S = this.spec.start;
    if (h.state !== 'in') {
      h.t += dt;
      const long = h.state === 'rub' ? CROSS.rub : h.state === 'drawn' ? CROSS.drawn : CROSS.sit;
      if (h.t < long) return;
      h.t = 0;
      if (h.state === 'rub' || h.state === 'sit') {
        // (back at the start with an animal on his back; put out by the third chip, he starts there when he comes in again)
        const sat = h.state === 'sit';
        Object.assign(h, { x: S.x, y: S.y, fromX: S.x, fromY: S.y, hop: 1, facing: 'up', state: sat ? 'in' : 'drawn' });
        this.next = null;
        this.fresh = false;
        this.out.push(sat ? 'next' : 'drawn');
        if (!sat && this.chips >= CROSS.chips) { this.chips = 0; this.out.push('put-out', 'leave'); }
      } else h.state = 'in';
      return;
    }
    // (one slide is one square: a way newly said is a hop, said in the middle of one it is kept for the next; held on, he goes again after a rest)
    if (way && way !== this.was) this.next = way;
    if (h.hop < 1) {
      h.hop = Math.min(1, h.hop + dt / CROSS.hop);
      if (h.hop < 1) return;
      this.rest = 0;
      if (h.y === 0) { this.seat(); return; }
    } else this.rest += dt;
    // (out at the foot of the picture, by a push begun there and held)
    const down = h.y === S.y && way === 'down';
    this.fresh = h.y === S.y && (this.fresh || !down);
    this.push = down && this.fresh ? this.push + dt : 0;
    if (this.push >= CROSS.leave) { this.push = 0; this.fresh = false; this.out.push('leave'); return; }
    const go = this.next ?? (way && this.rest >= CROSS.again ? way : null);
    this.next = null;
    if (!go) return;
    h.facing = go;
    const x = h.x + DX[go], y = h.y + DY[go];
    this.rest = 0;
    if (!this.free(x, y)) { if (this.inside(x, y)) this.out.push('bump'); return; }
    Object.assign(h, { fromX: h.x, fromY: h.y, x, y, hop: 0 });
    this.hops++;
    this.out.push('hop');
  }
  private inside(x: number, y: number): boolean { return x >= 0 && y >= 0 && x < this.cols && y < this.rows; }

  private seat() {
    const h = this.him;
    this.squares.push({ x: h.x, y: 0 });
    h.state = 'sit'; h.t = 0;
    this.out.push('seat');
    if (this.squares.length === this.spec.chairs.length) { this.done = true; this.out.push('done'); }
  }
  /** a foot has come down where he is: on the square he is nearer to while he hops */
  private under() {
    const h = this.him;
    if (h.state !== 'in') return;
    const x = h.hop < 0.5 ? h.fromX : h.x, y = h.hop < 0.5 ? h.fromY : h.y, l = this.lane(y);
    if (!l || !this.foot(l, x)) return;
    h.state = 'rub'; h.t = 0; h.x = h.fromX = x; h.y = h.fromY = y; h.hop = 1;
    this.next = null;
    this.chips++;
    this.hurt++;
    this.bow = { lane: this.lanes.indexOf(l), t: 0 };
    this.out.push('chip');
  }
}
