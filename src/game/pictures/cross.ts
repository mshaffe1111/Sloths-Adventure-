/**
 * cross — THE COURT CROSSED FROM ABOVE (ENG-W7DIG, rule two; design SCOUT-W7, reference/design/v2/w7-carvings/, 7-3): rows of stone giants walk to
 * their table, and only their feet reach this low. He carries one small animal at a time across, under them, into a chair. Everything goes
 * by whole squares: a foot never slides, its shadow falls on the next square a little before it does, so one look tells him. A foot that
 * comes down on him is a chip: he is back at the start with his animal, and the chairs he has filled stay filled. The third chip with the
 * same animal puts him out of the picture. Over water it is turned round: a row of slabs or turtles is what he must stand on, and it carries him a square at a time. What he hands back is the ORDER he filled the chairs in. Pure rules (picture.ts); drawn by crossArt.ts.
 */
import { BOARD, DX, DY, dice, type Square, type Way } from './picture.ts';

export const CROSS = {
  /** a hop (s); the thumb held on, the next one the same way comes this long after he lands (s): one slide is one square */
  hop: 0.15, again: 0.28,
  /** a way he cannot go: he leans that far that way and is back (squares, s) */
  no: { far: 0.2, long: 0.24 },
  /** each chair filled, every giant steps this much quicker */
  quicker: 0.95,
  /** a chip: he is rubbed out and drawn again (s); this many with the same animal on his back put him out: every little one gets three tries */
  rub: 0.6, drawn: 0.5, chips: 3,
  /** sitting an animal down, before he has the next (s) */
  sit: 0.6,
  /** a foot that has just come down, drawn landing, and a slab going its square (s) */
  land: 0.1,
  /** a turtle he stands on this long goes under with the others beside it, for `down`; `warn` before it, its head goes in (s) */
  sink: 2.4, down: 1.5, warn: 0.8,
  /** the polite one: he stands still on a bank this long, and the giants in front stop for `held` (s), once a row for each animal he carries */
  wait: 1.2, held: 1.8,
  /** pushing on out at the foot of the picture this long takes him out (s) */
  leave: 0.45,
} as const;
export type Walker = 'crocodile' | 'panther' | 'owl' | 'oldest';
/** what goes by in a row: a giant's feet, which come down on him, or over water a thing he can stand on */
export type Goer = Walker | 'slab' | 'turtle';
/** a row: its ring of squares (`f` a foot, `s` a slab, `t` a turtle, three together), longer than the board so it comes round again; which way; how long a step (s) */
export interface Lane { y: number; ring: string; way: -1 | 1; beat: number; who: Goer }
/** ground in a bank's row from x0 to x1, water beside it */
export interface Landing { y: number; x0: number; x1: number }
export const landingsOf = (s: Pick<CrossSpec, 'landing'>): readonly Landing[] => (s.landing === undefined ? [] : Array.isArray(s.landing) ? s.landing : [s.landing as Landing]);
export interface CrossSpec {
  lanes: readonly Lane[];
  /** the shadow (or the ripple) comes this long before its foot (s) */
  shadow: number;
  /** the chairs' columns, all in row 0; a wall between. `last`: this one keeps its back to him till the others are filled */
  chairs: readonly number[]; last?: number;
  start: Square;
  /** the small ones waiting, in the order he takes them; one that `rides` goes by with its row */
  waiting: ReadonlyArray<Square & { rides?: true }>;
  /** from this many chairs filled, every row this much quicker again: the end of it is a rush */
  rush: { from: number; by: number };
  /** a chip puts him back on the last bank he stood on, not at the start */
  banks?: true;
  /** the giants stop for one who waits (CROSS.wait) */
  polite?: true;
  /** a bank that does not go all the way across: ground from x0 to x1, and open, still water on both sides of it (DIRECT-61 for 7-3: along a whole bank he walked to any chair's column, and which way a row
   *  carries him never mattered) */
  landing?: Landing | readonly Landing[];
  /** what is otherwise on Easy (easier) */
  gentler?: Partial<CrossSpec>;
  /** the eleventh chair, plain and always open: while he sits in it everything stands still */
  eleventh?: Square;
  /** [ENG-W6LIGHTS] the first animal he carries here, of the ten (animalArt.ts ANIMALS): the second carving's are the last five */
  first?: number;
}
/** the first crossing: five chairs, four rows of giants, a bank to stand on after each. The last row, before the chairs, is
 *  a quarter quicker than the scout's (the lead's play) */
export const CROSS_FIRST: CrossSpec = {
  shadow: 0.5, chairs: [0, 2, 4, 6, 8], start: { x: 4, y: 8 }, rush: { from: 3, by: 1 / 1.1 }, waiting: [{ x: 6, y: 8 }, { x: 2, y: 8 }, { x: 7, y: 8 }, { x: 5, y: 4 }],
  lanes: [
    { y: 1, ring: '.f.f.f......', way: -1, beat: 1.04, who: 'oldest' },
    { y: 3, ring: '.f.f...f.f..', way: 1, beat: 1.3, who: 'owl' },
    { y: 5, ring: '.f.f...f.f..', way: -1, beat: 1.4, who: 'panther' },
    { y: 7, ring: 'f.f.....f.f.', way: 1, beat: 1.5, who: 'crocodile' },
  ],
};
/** the second: the last five, over the water. Two rows of giants, then slabs of four, slabs of three and turtles; the corner chair is always the last */
export const CROSS_WATER: CrossSpec = {
  first: 5, shadow: 0.5, chairs: [0, 2, 4, 6, 8], last: 8, start: { x: 4, y: 8 }, rush: { from: 4, by: 0.95 }, banks: true, polite: true, eleventh: { x: 0, y: 4 }, 
  // (TWO landings, the lower one on the right, the upper one on the left: from one to the other he walks two squares beside the panther's feet. With whole banks a quick hand was through the level in under two minutes,
  //  and one more row of feet threw a child out four times as often: DIRECT-61, 12-24. On Easy the lower bank stays whole)
  landing: [{ y: 6, x0: 5, x1: 8 }, { y: 4, x0: 0, x1: 3 }], gentler: { landing: { y: 4, x0: 0, x1: 3 } },
  waiting: [{ x: 2, y: 8 }, { x: 7, y: 8 }, { x: 1, y: 8 }, { x: 7, y: 3, rides: true }],
  lanes: [
    { y: 1, ring: 'ttt.ttt.ttt.', way: -1, beat: 2.4, who: 'turtle' },
    { y: 2, ring: 'ssss..ssss..', way: 1, beat: 1.4, who: 'slab' },
    { y: 3, ring: 'ssss..ssss..', way: -1, beat: 1.5, who: 'slab' },
    { y: 5, ring: '.f.f..f.f...', way: -1, beat: 1.2, who: 'panther' },
    { y: 7, ring: 'f.f..f.f....', way: 1, beat: 1.3, who: 'crocodile' },
  ],
};
/** Easy: everybody a quarter slower, and the shadow half as long again */
export const easier = (s: CrossSpec): CrossSpec => ({ ...s, ...s.gentler, shadow: s.shadow * 1.5, lanes: s.lanes.map((l) => ({ ...l, beat: l.beat * 1.25 })) });

export type CrossEvent = 'hop' | 'bump' | 'step' | 'chip' | 'splash' | 'sink' | 'polite' | 'turns' | 'drawn' | 'seat' | 'next' | 'put-out' | 'leave' | 'done';
export interface LaneNow extends Lane { /** steps taken, and seconds into this one */ steps: number; t: number; /** over water: what goes by here carries him */ water: boolean; /** stopped for him, this long still (s); and it has been, for this animal */ held: number; asked: boolean; /** pairs of turtles gone under, how long still (s) */ under: Map<number, number> }

export class CrossGame {
  readonly cols = BOARD;
  readonly rows = BOARD;
  readonly lanes: LaneNow[];
  /** the banks that do not go all the way across */
  readonly landings: readonly Landing[];
  /** the chairs filled, in order */
  readonly squares: Square[] = [];
  /** him: the square he is on (or going to), and where he came from while he hops */
  readonly him: { x: number; y: number; fromX: number; fromY: number; hop: number; state: 'in' | 'rub' | 'drawn' | 'sit'; t: number; facing: Way };
  done = false;
  t = 0;
  /** chips with this animal on his back, whole again with the next */
  chips = 0;
  /** every chip there has been, and hops (the log) */
  hurt = 0;
  hops = 0;
  /** the foot that chipped him, lifted again: its lane and how long ago */
  bow: { lane: number; t: number } | null = null;
  /** where a chip puts him back; how long he has stood still, on a bank or on a turtle (s) */
  readonly back: Square;
  stood = 0;
  /** the way he was told to go and cannot, and when (READ-1's flick at a square with a foot in it did nothing at all, and they lost count of the rows; the lead, 12-23) */
  no: { way: Way; at: number } | null = null;
  /** how far he leans now (squares) */
  get lean(): { x: number; y: number } { const n = this.no, u = n ? (this.t - n.at) / CROSS.no.long : 1; if (!n || u >= 1 || u < 0 || this.him.state !== 'in' || this.him.hop < 1) return { x: 0, y: 0 }; const d = Math.sin(u * Math.PI) * CROSS.no.far; return { x: DX[n.way] * d, y: DY[n.way] * d }; }
  private was: Way | null = null;
  private next: Way | null = null;
  private rest = 0;
  private push = 0;
  private fresh = false;
  private out: CrossEvent[] = [];

  constructor(readonly spec: CrossSpec, seed = 1) {
    const rnd = dice(seed);
    for (const l of spec.lanes) if (l.ring.length <= BOARD || !l.ring.includes('.')) throw new Error(`cross: row ${l.y}'s ring must be longer than the board, with a gap`);
    this.lanes = spec.lanes.map((l) => ({ ...l, steps: 0, t: rnd() * l.beat * 0.9, water: l.who === 'slab' || l.who === 'turtle', held: 0, asked: false, under: new Map() }));
    this.landings = landingsOf(spec);
    this.back = { ...spec.start };
    this.him = { ...spec.start, fromX: spec.start.x, fromY: spec.start.y, hop: 1, state: 'in', t: 0, facing: 'up' };
  }

  /** how long this row's step takes now (s) */
  beat(l: Lane): number { const n = this.squares.length, r = this.spec.rush; return l.beat * CROSS.quicker ** n * (n >= r.from ? r.by : 1); }
  /** where in its ring this square is, `ahead` steps from now */
  private ringAt(l: LaneNow, x: number, ahead = 0): number { const n = l.ring.length; return (((x - l.way * (l.steps + ahead)) % n) + n) % n; }
  /** is something in this square, `ahead` steps from now: a foot, or over water a thing to stand on */
  foot(l: LaneNow, x: number, ahead = 0): boolean { return l.ring[this.ringAt(l, x, ahead)] !== '.'; }
  /** which turtles this square's is one of (they swim in threes, and their ring goes by fours), and is it under */
  pair(l: LaneNow, x: number): number { return this.ringAt(l, x) >> 2; }
  sunk(l: LaneNow, x: number): boolean { return l.who === 'turtle' && l.under.has(this.pair(l, x)); }
  /** can he stand here, over water */
  holds(l: LaneNow, x: number): boolean { return this.foot(l, x) && !this.sunk(l, x); }
  /** he is in the eleventh chair: everything stands still */
  get still(): boolean { const e = this.spec.eleventh, h = this.him; return !!e && h.state === 'in' && h.hop >= 1 && h.x === e.x && h.y === e.y; }
  /** is a foot about to come down in this square, its shadow on it; or over water something about to come, a ripple */
  shadow(l: LaneNow, x: number): boolean { return l.held <= 0 && l.t >= this.beat(l) - this.spec.shadow && this.foot(l, x, 1); }
  /** open water where nothing ever goes by: the row of a landing, beside it */
  pool(x: number, y: number): boolean { return this.landings.some((q) => y === q.y && (x < q.x0 || x > q.x1)); }
  /** is there water in this square, whatever is on it */
  wet(x: number, y: number): boolean { return !!this.lane(y)?.water || this.pool(x, y); }
  lane(y: number): LaneNow | undefined { return this.lanes.find((l) => l.y === y); }
  filled(x: number): boolean { return this.squares.some((q) => q.x === x); }
  /** the last chair keeps its back to him till the others are filled */
  turned(x: number): boolean { return x === this.spec.last && this.squares.length < this.spec.chairs.length - 1; }
  /** may he hop there: on the board, no foot standing in it; in the top row only an empty chair. Open water does not stop him */
  free(x: number, y: number): boolean {
    if (x < 0 || y < 0 || x >= this.cols || y >= this.rows) return false;
    if (y === 0) return this.spec.chairs.includes(x) && !this.filled(x) && !this.turned(x);
    const l = this.lane(y);
    return !l || l.water || !this.foot(l, x);
  }

  step(dt: number, way: Way | null): readonly CrossEvent[] {
    this.out = [];
    if (this.done) return this.out;
    this.t += dt;
    if (this.bow && (this.bow.t += dt) > 1) this.bow = null;
    if (!this.still) for (const l of this.lanes) {
      for (const [k, t] of l.under) { if (t <= dt) l.under.delete(k); else l.under.set(k, t - dt); }
      if (l.held > 0) { l.held -= dt; continue; }
      l.t += dt;
      const b = this.beat(l);
      if (l.t >= b) { l.t -= b; l.steps++; this.out.push('step'); this.carry(l); }
    }
    this.stepHim(dt, way);
    this.under();
    this.standing(dt);
    this.was = way;
    return this.out;
  }

  /** a row over water has gone its square, and he with it (one he is hopping on to, too: he is on his way to that slab) */
  private carry(l: LaneNow) {
    const h = this.him;
    if (!l.water || h.state !== 'in' || h.y !== l.y) return;
    h.x += l.way;
    if (h.hop >= 1) h.fromX = h.x;
    if (h.x < 0 || h.x >= this.cols) this.chip(l);
  }
  /** what he stands on, and how long he has stood: the turtle under him goes down; the giants before a bank stop for him */
  private standing(dt: number) {
    const h = this.him, l = this.lane(h.y);
    if (h.state !== 'in' || h.hop < 1) { this.stood = 0; return; }
    this.stood += dt;
    if (!l) {
      if (this.pool(h.x, h.y)) return;
      Object.assign(this.back, { x: h.x, y: h.y });
      const f = this.lane(h.y - 1);
      if (this.spec.polite && f && !f.water && !f.asked && this.stood >= CROSS.wait && !this.still) { f.asked = true; f.held = CROSS.held; this.out.push('polite'); }
    } else if (l.who === 'turtle' && this.stood >= CROSS.sink && this.holds(l, h.x)) { l.under.set(this.pair(l, h.x), CROSS.down); this.out.push('sink'); }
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
        const sat = h.state === 'sit', out = !sat && this.chips >= CROSS.chips, to = sat || out || !this.spec.banks ? S : this.back;
        if (sat) for (const l of this.lanes) l.asked = false;
        Object.assign(h, { x: to.x, y: to.y, fromX: to.x, fromY: to.y, hop: 1, facing: 'up', state: sat ? 'in' : 'drawn' });
        this.next = null;
        this.fresh = false;
        this.out.push(sat ? 'next' : 'drawn');
        if (out) { this.chips = 0; this.out.push('put-out', 'leave'); }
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
    const said = this.next !== null, go = this.next ?? (way && this.rest >= CROSS.again ? way : null);
    this.next = null;
    if (!go) return;
    h.facing = go;
    const x = h.x + DX[go], y = h.y + DY[go];
    this.rest = 0;
    // (a small no, once for each time he says it: a thumb held on is not told again. Down from the first row is the way out)
    if (!this.free(x, y)) { if (said && !(y > S.y)) { this.no = { way: go, at: this.t }; this.out.push('bump'); } return; }
    Object.assign(h, { fromX: h.x, fromY: h.y, x, y, hop: 0 });
    this.hops++;
    this.out.push('hop');
  }
  private inside(x: number, y: number): boolean { return x >= 0 && y >= 0 && x < this.cols && y < this.rows; }

  private seat() {
    const h = this.him;
    this.squares.push({ x: h.x, y: 0 });
    this.chips = 0;
    h.state = 'sit'; h.t = 0;
    this.out.push('seat');
    if (this.spec.last !== undefined && this.squares.length === this.spec.chairs.length - 1) this.out.push('turns');
    if (this.squares.length === this.spec.chairs.length) { this.done = true; this.out.push('done'); }
  }
  /** a foot has come down where he is: on the square he is nearer to while he hops */
  private under() {
    const h = this.him;
    if (h.state !== 'in') return;
    const x = h.hop < 0.5 ? h.fromX : h.x, y = h.hop < 0.5 ? h.fromY : h.y, l = this.lane(y);
    // (beside a landing: in, as soon as he comes down)
    if (this.pool(x, y) && h.hop >= 1) { this.chip(null); return; }
    // (over water he is in it only when he has landed and there is nothing there; a foot has him in the air too)
    if (!l || (l.water ? h.hop < 1 || this.holds(l, h.x) : !this.foot(l, x))) return;
    h.x = x; h.y = y;
    this.chip(l);
  }
  /** `l`: the row that had him; null: open water */
  private chip(l: LaneNow | null) {
    const h = this.him;
    h.x = Math.max(-1, Math.min(this.cols, h.x));
    Object.assign(h, { state: 'rub', t: 0, fromX: h.x, fromY: h.y, hop: 1 });
    this.next = null;
    this.chips++;
    this.hurt++;
    if (!l || l.water) this.out.push('splash'); else this.bow = { lane: this.lanes.indexOf(l), t: 0 };
    this.out.push('chip');
  }
}
