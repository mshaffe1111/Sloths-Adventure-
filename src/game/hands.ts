/**
 * hands — EACH THUMB IS ONE OF HIS HANDS (World 10, 10-4; ENG-W6LEAF; last-half.md "Holding on", w10-two.md): the wall, its holds, his two hands and his weight.
 *   a thumb down     that hand holds. A thumb up: that hand lets go and reaches, and he hangs from the other
 *   put down again   where the thumb went, the hand goes: higher on the glass, higher on the wall. Put back where it was, it takes its old hold again
 *   slid while down  his weight: pulled down, he pulls himself up; aside, he leans
 *   both up          a breath, then he slides down the wall; a thumb down on the way catches hold
 *   the thunder      a flash, a count, the boom, and it rolls: both hands on something good till it is over, or he is shaken down to the last ledge. BOTH THUMBS DOWN IS ALWAYS SAFE
 * THE HOLDS ARE A LIVE LIST: one may be put in the wall (`add`) and taken from it (`drop`) while he hangs there, and a hand looks for its hold as it GETS there,
 * never as it sets out (10-8: a fork that sticks is a hold). `aimOf` says where a hand that is out is going to be, and how long it has been out.
 * All in world px and seconds; it knows no glass, no thumb and no picture (HandThumbs below turns fingers into hands). No stage id, world number or x of its own.
 */
import type { ThumbReader } from './thumbs.ts';

export type Side = 0 | 1;
export interface HoldRow { x: number; y: number; /** good for this long once a hand is on it, then gone (s); unset: for ever */ life?: number; /** the lip of the ledge on top: both hands on these, and he is up */ lip?: true;
  /** WET: good for one breath (s; Easy HANDS.easyWet times it), then that hand slips off it; it can be had again a little later */ wet?: number;
  /** a hold that teaches: lit in this hand's colour while both still hold (0 left, 1 right) */ show?: Side }
export interface Hold extends HoldRow { id: number; /** since a hand first took it (s) */ held: number; /** a hand has just slipped off it: nobody has it again for this long (s) */ slick: number }
/** a wall, as a level writes it */
export interface HandsWallRow {
  /** its middle, the floor at its foot, and the ledge on top (its floor) */
  x: number; foot: number; top: number;
  holds: readonly HoldRow[];
  /** ledges on the way (their floor): he is never shaken down past the last one he stood level with */
  ledges?: readonly number[];
  /** the thunder: once his hands are over this height, a flash, and the boom this long after it (s, Normal; Easy HANDS.easy times it) */
  strikes?: ReadonlyArray<{ over: number; after: number }>;
}
/** as the stage carries it; `way`: how the glass is read (unset: the thumbs lie where they rest) */
export interface StageHands extends HandsWallRow { way?: HandsWay }
export const HANDS = {
  /** from one hand's hold to the other's at the most (px); and so much more as he pulls himself up */
  span: 205, stretch: 30,
  /** no hand goes further than this past the other one, across it (px): some holds are only for the one hand */
  across: 30,
  /** a wet hold on Easy; once slipped off, it cannot be had for this long (s) */
  easyWet: 1.5, slick: 1.1,
  /** how he hangs: his middle under both hands' middle, and under the one that holds (px) */
  hang: 84, hangOne: 104,
  /** and never with a hand before his face: a hold this near his middle (px, across) is at least this far over it, or, his other hand higher, no more than this over it: by his chin or lower */
  face: { x: 46, up: 80, down: 4 },
  /** his shoulders from his middle, and his middle over his feet (px) */
  shoulder: { x: 17, y: -20 }, feet: 46,
  /** a hand on its way: this fast (px/s), never quicker or slower than this (s); one coming back to its hold, this long */
  fast: 1000, least: 0.07, most: 0.19, back: 0.12,
  /** a thumb that moved the hand less than this (px on the wall) meant its old hold. Within this many degrees of where the thumb went, a hold is the one it meant; one across his other arm is that much less so */
  meant: 26, cone: 62, crossed: 45,
  /** and with nowhere it came from, or none that way: the nearest hold this near where it points (px; Easy) */
  snap: 92, easySnap: 118,
  /** let go of by both: this long he only hangs in the air (s; Easy), then he slides, from this fast to this (px/s) */
  breath: 0.32, easyBreath: 0.5, slide: [120, 380] as readonly [number, number],
  /** a thumb down as he slides: its hand catches a hold this near (px) */
  catches: 118,
  /** a hand that is out stretches this far up (px) in this long (s) */
  out: 78, outBy: 0.34,
  /** pulled as far as this (px of him, up and down), and leaned (px) */
  pull: 62, sag: 16, lean: 26,
  /** the thunder: a hand that gets hold this soon after the boom was in time (s); how much longer Easy counts; the least rest between two (s) */
  grace: 0.16, easy: 1.4, rest: 3.2,
  /** and it ROLLS this long, the wall shaking: he holds on till it is over (s; Easy). A boom that was only a moment, a hand that never minded it came through 97 times in 100 */
  roll: 0.75, easyRoll: 0.4,
  /** shaken off, he is down on his ledge in this long at the most (s) */
  drop: 0.55,
  /** and stands this long before a thumb still down takes hold again (s) */
  shaken: 0.45,
  /** up over the lip (s) */
  over: 0.7,
} as const;

export type HandDoes = 'off' | 'hold' | 'go' | 'out';
export interface Hand {
  does: HandDoes;
  /** its thumb is on the glass */
  down: boolean;
  hold: Hold | null;
  /** the hold it left, or is leaving */
  from: Hold | null;
  x: number; y: number;
  /** how long it has been out, or on its way (s), and how long the way takes */
  t: number; takes: number;
  /** where it set out from, and where it is pointed */
  sx: number; sy: number; ax: number; ay: number;
  /** pointed by a thumb that went this way from its hold (px on the wall); NaN: pointed at a place */
  dx: number; dy: number;
  /** his thumb since it is down (px on the wall): his weight */
  px: number; py: number;
  /** since it last took hold (s), for the squeeze */
  took: number;
}
const newHand = (): Hand => ({ does: 'off', down: false, hold: null, from: null, x: 0, y: 0, t: 0, takes: 0, sx: 0, sy: 0, ax: 0, ay: 0, dx: NaN, dy: NaN, px: 0, py: 0, took: 9 });
export type HandsSay = 'grip' | 'miss' | 'loose' | 'slide' | 'caught' | 'flash' | 'boom' | 'held' | 'shaken' | 'ledge' | 'up' | 'gone' | 'slip';
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), soft = (u: number) => u * u * (3 - 2 * u);

export class HandsWall {
  readonly holds: Hold[] = [];
  readonly hands: readonly [Hand, Hand] = [newHand(), newHand()];
  /** his middle, and how fast it goes */
  x: number; y: number; vx = 0; vy = 0;
  /** 'stands' on a ledge, 'hangs' by a hand or two, 'slides' with neither, 'falls' shaken off, 'climbs' over the lip, 'over' */
  state: 'stands' | 'hangs' | 'slides' | 'falls' | 'climbs' | 'over' = 'stands';
  /** the ledge he comes down on (its floor) */
  ledge: number;
  /** since both let go; since this state began (s) */
  loose = 0; since = 0;
  /** the thunder: since the flash (s, NaN none), the boom this long after it, since the last boom */
  flash = NaN; boom = 0; boomed = 99;
  /** the boom has come and is not settled: this long ago */
  private due = NaN;
  private struck = 0;
  /** how often he came down: by the thunder, by letting go; and how many holds he took */
  shakes = 0; slides = 0; grips = 0;
  readonly says: HandsSay[] = [];
  private ids = 0;
  readonly row: HandsWallRow;
  readonly easy: boolean;
  constructor(row: HandsWallRow, easy = false) {
    this.row = row; this.easy = easy;
    for (const h of row.holds) this.add(h);
    this.ledge = row.foot; this.x = row.x; this.y = row.foot - HANDS.feet;
    this.rest();
  }
  /** a hold in the wall from now on */
  add(h: HoldRow): Hold { const q = { ...h, id: this.ids++, held: 0, slick: 0 }; this.holds.push(q); return q; }
  /** and one that is not in it any more: a hand on it is out */
  drop(id: number): void {
    const i = this.holds.findIndex((h) => h.id === id);
    if (i < 0) return;
    const [h] = this.holds.splice(i, 1);
    for (const q of this.hands) { if (q.hold === h) { q.hold = null; q.from = null; this.goOut(q); this.says.push('gone'); } if (q.from === h) q.from = null; }
  }
  private shoulder(s: Side): { x: number; y: number } { return { x: this.x + (s ? 1 : -1) * HANDS.shoulder.x, y: this.y + HANDS.shoulder.y }; }
  wetFor(h: HoldRow): number { return (h.wet ?? Infinity) * (this.easy ? HANDS.easyWet : 1); }
  /** is hold h in reach of hand s now */
  reaches(s: Side, h: HoldRow): boolean {
    const o = this.hands[1 - s];
    if (o.hold === h || (h as Hold).slick > 0) return false;
    if (o.hold && (o.hold.x - h.x) * (s ? 1 : -1) > HANDS.across) return false;
    if (o.hold) return Math.hypot(h.x - o.hold.x, h.y - o.hold.y) <= HANDS.span + HANDS.stretch * clamp(o.py / HANDS.pull, 0, 1);
    const q = this.shoulder(s);
    return Math.hypot(h.x - q.x, h.y - q.y) <= (this.state === 'stands' ? 172 : HANDS.catches + 20);
  }
  /** how far he has pulled himself up now, by the thumb that pulls the more (px) */
  private pulled(): number { const on = this.hands.filter((h) => h.hold); return on.length ? Math.max(...on.map((h) => h.py)) : 0; }
  /** the hold a hand pointed like this means: THE ONE PLACE THAT SAYS SO. None that way and its own gone: the nearest it can have, so a thumb that is down always ends on something */
  meant(s: Side, h: Pick<Hand, 'from' | 'ax' | 'ay' | 'dx' | 'dy'>): Hold | null {
    const m = this.pointed(s, h);
    if (m || this.state === 'stands') return m;
    const at = h.from ?? this.shoulder(s);
    return this.holds.filter((q) => this.reaches(s, q)).sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y))[0] ?? null;
  }
  private pointed(s: Side, h: Pick<Hand, 'from' | 'ax' | 'ay' | 'dx' | 'dy'>): Hold | null {
    const { from, dx, dy } = h, can = this.holds.filter((q) => this.reaches(s, q)), back = from && this.holds.includes(from) && this.reaches(s, from) ? from : null;
    const far = Math.hypot(dx, dy);
    if (from && !Number.isNaN(far)) {
      if (far < HANDS.meant) return back;
      // (the way the thumb went counts most, how far it went a little: a child's short slide and a grown-up's long one mean the same hold)
      let best: Hold | null = null, cost = Infinity;
      for (const q of can) if (q !== from) {
        const vx = q.x - from.x, vy = q.y - from.y, len = Math.hypot(vx, vy);
        if (len < 8) continue;
        const off = Math.acos(clamp((vx * dx + vy * dy) / (len * far), -1, 1)) * 57.3;
        if (off > HANDS.cone) continue;
        // (and never across the other arm where there is another)
        const o = this.hands[1 - s].hold, over = o && (q.x - o.x) * (s ? 1 : -1) < -8 ? HANDS.crossed : 0;
        const c = off * 1.1 + Math.abs(len - far) * 0.45 + over;
        if (c < cost) { cost = c; best = q; }
      }
      return best ?? back;
    }
    let best: Hold | null = null, near: number = this.easy ? HANDS.easySnap : HANDS.snap;
    for (const q of can) { const d = Math.hypot(q.x - h.ax, q.y - h.ay); if (d < near) { near = d; best = q; } }
    return best ?? back;
  }
  private send(h: Hand, x: number, y: number, takes?: number) {
    h.does = 'go'; h.sx = h.x; h.sy = h.y; h.ax = x; h.ay = y; h.t = 0;
    h.takes = takes ?? clamp(Math.hypot(x - h.x, y - h.y) / HANDS.fast, HANDS.least, HANDS.most);
  }
  private goOut(h: Hand) { h.does = 'out'; h.t = 0; h.sx = h.x; h.sy = h.y; h.px = h.py = 0; }
  /** a thumb down, by how far it went from where it lifted (px on the wall): the hand goes that way from its hold */
  press(s: Side, dx: number, dy: number): void {
    const h = this.hands[s];
    h.down = true; h.px = h.py = 0; h.dx = dx; h.dy = dy;
    if (this.state === 'falls' || this.state === 'climbs' || this.state === 'over') return;
    if (h.hold) { h.does = 'hold'; return; }
    if (!h.from) { const n = this.first(s); h.dx = h.dy = NaN; if (n) { this.send(h, n.x, n.y); return; } const q = this.shoulder(s); this.send(h, q.x, q.y - 60); return; }
    const m = this.meant(s, h);
    this.send(h, m ? m.x : h.from.x + dx, m ? m.y : h.from.y + dy);
  }
  /** a thumb down on a place on the wall itself (px): the other way of asking, the thumb on the hold */
  pressAt(s: Side, x: number, y: number): void {
    const h = this.hands[s];
    h.down = true; h.px = h.py = 0; h.dx = h.dy = NaN; h.ax = x; h.ay = y;
    if (this.state === 'falls' || this.state === 'climbs' || this.state === 'over') return;
    if (h.hold) { h.does = 'hold'; return; }
    const m = this.meant(s, h);
    this.send(h, m ? m.x : x, m ? m.y : y);
    if (!m) { h.ax = x; h.ay = y; }
  }
  /** it slides while it is down: his weight, from where it came down (px on the wall) */
  slide(s: Side, dx: number, dy: number): void { const h = this.hands[s]; h.px = dx; h.py = dy; }
  /** it lifts: that hand lets go */
  lift(s: Side): void {
    const h = this.hands[s];
    h.down = false;
    if (h.hold) { h.from = h.hold; h.hold = null; this.goOut(h); this.says.push('loose'); return; }
    if (h.does === 'go') this.goOut(h);
  }
  /** where a hand that is out is going to be, and how long it has been out; null: it holds, or hangs by his side (10-8 throws there) */
  aimOf(s: Side): { x: number; y: number; out: number } | null {
    const h = this.hands[s];
    if (h.does === 'go') return { x: h.ax, y: h.ay, out: h.t };
    if (h.does !== 'out') return null;
    const f = h.from ?? { x: h.sx, y: h.sy };
    return { x: f.x, y: f.y - HANDS.out, out: h.t };
  }
  /** the holds worth showing to hand s while it is free: from his feet, its first; on the wall, the nearest two over the one it left (its own side before the other) */
  offers(s: Side): Hold[] {
    const h = this.hands[s];
    if (h.hold || h.does === 'go' || this.state === 'falls' || this.state === 'climbs' || this.state === 'over') return [];
    if (this.state === 'stands' || !h.from) { const f = this.first(s); return f ? [f] : []; }
    const f = h.from, o = this.hands[1 - s].hold, far = (q: Hold) => Math.hypot(q.x - f.x, q.y - f.y) + (o && (q.x - o.x) * (s ? 1 : -1) < -8 ? 120 : 0);
    return this.holds.filter((q) => q !== f && q.y < f.y - 12 && this.reaches(s, q)).sort((a, b) => far(a) - far(b)).slice(0, 2);
  }
  /** a hold that teaches, both his hands on: which hand it is for, and whether he must pull himself up for it first; null: none here now */
  get lesson(): { hold: Hold; hand: Side; far: boolean } | null {
    if (!this.hands.every((h) => h.hold)) return null;
    for (const q of this.holds) if (q.show !== undefined && q.y < this.hands[q.show].y - 12 && !this.hands.some((h) => h.hold === q)) {
      if (this.reaches(q.show, q)) return { hold: q, hand: q.show, far: false };
      const o = this.hands[1 - q.show].hold!, d = Math.hypot(q.x - o.x, q.y - o.y);
      if (d > HANDS.span && d <= HANDS.span + HANDS.stretch) return { hold: q, hand: q.show, far: true };
    }
    return null;
  }
  /** the first hold for a hand that comes from nowhere (he stands, or slides): the nearest one it can reach, on its own side first */
  private first(s: Side): Hold | null {
    const at = this.state === 'stands' ? { x: this.x + (s ? 1 : -1) * 46, y: this.ledge - 158 } : this.shoulder(s);
    let best: Hold | null = null, near = Infinity;
    for (const q of this.holds) if (this.reaches(s, q)) { const d = Math.hypot(q.x - at.x, q.y - at.y) + ((q.x - this.x) * (s ? 1 : -1) < -8 ? 60 : 0); if (d < near) { near = d; best = q; } }
    return best;
  }
  /** down on his feet on his ledge, both hands free */
  private rest() {
    this.state = 'stands'; this.since = 0; this.vx = this.vy = 0; this.y = this.ledge - HANDS.feet; this.loose = 0;
    this.flash = this.due = NaN;
    for (const h of this.hands) { h.hold = h.from = null; h.does = 'off'; h.px = h.py = 0; }
    // (the thunder over this ledge comes again, the thunder under it does not)
    this.struck = (this.row.strikes ?? []).filter((q) => q.over > this.ledge - 170).length;
  }
  /** BOTH THUMBS DOWN IS ALWAYS SAFE (the lead's law for World 10): whatever his hands are at */
  get safe(): boolean { return this.hands.every((h) => h.down); }

  step(dt: number): void {
    const [l, r] = this.hands;
    this.since += dt; this.boomed += dt;
    if (this.state === 'over') return;
    if (this.state === 'climbs') { this.climb(); return; }
    this.hands.forEach((h, i) => this.stepHand(h, i as Side, dt));
    for (const h of this.holds) if (h.slick > 0) h.slick -= dt;
    for (const h of this.hands) if (h.hold?.wet !== undefined && h.took > this.wetFor(h.hold)) { h.hold.slick = HANDS.slick; h.hold = h.from = null; h.dx = h.dy = NaN; h.ax = h.x; h.ay = h.y + 60; this.goOut(h); this.says.push('slip'); }
    for (const h of [...this.holds]) if (h.life !== undefined && h.held > 0) { h.held += dt; if (h.held > h.life) this.drop(h.id); }
    this.thunder(dt);
    if (this.state === 'falls') { this.fall(dt); return; }
    const on = this.hands.filter((h) => h.hold);
    if (on.length) {
      if (this.state !== 'hangs') { if (this.state === 'slides') this.says.push('caught'); this.state = 'hangs'; this.since = 0; }
      this.loose = 0;
      for (const q of this.row.ledges ?? []) if (q < this.ledge && this.y + HANDS.feet < q) this.ledge = q;
      if (l.hold?.lip && r.hold?.lip) { this.state = 'climbs'; this.since = 0; this.vx = this.x; this.vy = this.y; this.says.push('up'); return; }
    } else if (this.state === 'hangs' || this.state === 'slides') {
      this.loose += dt;
      if (this.state === 'hangs' && this.loose > (this.easy ? HANDS.easyBreath : HANDS.breath)) { this.state = 'slides'; this.since = 0; this.slides++; this.says.push('slide'); this.vy = HANDS.slide[0]; }
    }
    this.weight(dt, on);
  }
  /** where his weight takes him: hung under his hands as a thing on a line, heavy and slow */
  private weight(dt: number, on: Hand[]) {
    if (this.state === 'stands') { this.x += (this.row.x - this.x) * Math.min(1, dt * 6); this.y = this.ledge - HANDS.feet; return; }
    if (this.state === 'slides') {
      this.vy = Math.min(HANDS.slide[1], this.vy + 420 * dt); this.vx *= Math.max(0, 1 - dt * 6);
      this.y += this.vy * dt; this.x += this.vx * dt;
      for (const h of this.hands) if (h.does !== 'go') { h.y += this.vy * dt; h.from = null; }
      if (this.y >= this.ledge - HANDS.feet) { this.rest(); this.says.push('ledge'); }
      return;
    }
    let tx = this.x, ty = this.y;
    const lean = clamp(on.reduce((a, h) => a + h.px, 0) / Math.max(1, on.length), -HANDS.lean, HANDS.lean), pull = clamp(this.pulled(), -HANDS.sag, HANDS.pull);
    if (on.length === 2) { tx = (on[0].x + on[1].x) / 2 + lean; ty = (on[0].y + on[1].y) / 2 + HANDS.hang - pull; }
    // (by one hand: under it, turned a little to the side of the arm that is out)
    else if (on.length === 1) { const s = on[0] === this.hands[0] ? 1 : -1; tx = on[0].x + s * 12 + lean; ty = on[0].y + HANDS.hangOne - pull; }
    // (never lower than the ledge he is over)
    // (his higher hand over his head; the lower one over it too, or down by his side: never across his eyes)
    const [hi, lo] = on.length === 2 && on[1].y < on[0].y ? [on[1], on[0]] : on, by = (h?: Hand) => !!h && Math.abs(h.x - tx) < HANDS.face.x;
    if (by(hi)) ty = Math.max(ty, hi.y + HANDS.face.up);
    if (by(lo) && ty > lo.y + HANDS.face.down && ty < lo.y + HANDS.face.up) ty = ty - lo.y < (HANDS.face.up + HANDS.face.down) / 2 && lo.y + HANDS.face.down >= hi.y + HANDS.face.up ? lo.y + HANDS.face.down : lo.y + HANDS.face.up;
    ty = Math.min(ty, this.ledge - HANDS.feet);
    const k = on.length ? (on.length === 2 ? 95 : 70) : 0, c = on.length === 2 ? 15 : 9.5;
    this.vx += ((tx - this.x) * k - this.vx * c) * dt;
    this.vy += on.length ? ((ty - this.y) * k * 1.15 - this.vy * c * 1.25) * dt : 500 * dt;
    this.x += this.vx * dt; this.y = Math.min(this.y + this.vy * dt, this.ledge - HANDS.feet);
  }
  private stepHand(h: Hand, s: Side, dt: number) {
    h.took += dt; h.t += dt;
    if (h.does === 'go') {
      const u = Math.min(1, h.t / h.takes), k = soft(u);
      h.x = h.sx + (h.ax - h.sx) * k; h.y = h.sy + (h.ay - h.sy) * k;
      if (u < 1 || this.state === 'falls') return;
      // (it is there: what is there NOW?)
      const m = this.meant(s, h);
      if (m && Math.hypot(m.x - h.x, m.y - h.y) < 6) { this.take(h, m); return; }
      if (m) { if (m === h.from) this.says.push('miss'); this.send(h, m.x, m.y, HANDS.back); return; }
      h.does = 'out'; h.t = 0; h.sx = h.x; h.sy = h.y; this.says.push('miss');
      return;
    }
    if (h.does === 'out') {
      if (this.state === 'falls') return;
      // (he slides, a thumb down all the while: that hand catches what it can)
      if (this.state === 'slides') { const n = h.down ? this.first(s) : null; if (n) { h.dx = h.dy = NaN; h.ax = n.x; h.ay = n.y; this.send(h, n.x, n.y); } return; }
      // (it feels its way up the wall; a thumb that stayed down where there was nothing takes the first hold that comes)
      if (h.down) { const m = this.meant(s, h); if (m) { this.send(h, m.x, m.y, HANDS.back); return; } }
      const a = this.aimOf(s)!, k = soft(Math.min(1, h.t / HANDS.outBy)), q = this.shoulder(s), tx = a.x + (h.down ? 0 : Math.sin(h.t * 5) * 5), ty = a.y;
      h.x = h.sx + (tx - h.sx) * k; h.y = h.sy + (ty - h.sy) * k;
      const d = Math.hypot(h.x - q.x, h.y - q.y);
      if (d > 128) { h.x = q.x + ((h.x - q.x) / d) * 128; h.y = q.y + ((h.y - q.y) / d) * 128; }
      return;
    }
    if (h.does === 'off') {
      // (a thumb that stayed down all the way: as soon as he is on his feet and has shaken himself, that hand holds again. BOTH DOWN IS ALWAYS SAFE)
      if (h.down && this.state !== 'slides' && this.since > HANDS.shaken) { const n = this.first(s); if (n) { h.dx = h.dy = NaN; h.ax = n.x; h.ay = n.y; this.send(h, n.x, n.y); return; } }
      const q = this.shoulder(s); h.x += (q.x + (s ? 14 : -14) - h.x) * Math.min(1, dt * 12); h.y += (q.y + 46 - h.y) * Math.min(1, dt * 12); }
  }
  private take(h: Hand, m: Hold) {
    h.hold = m; h.from = m; h.does = 'hold'; h.x = m.x; h.y = m.y; h.took = 0;
    if (!m.held) m.held = 1e-6;
    this.grips++; this.says.push('grip');
  }
  private thunder(dt: number) {
    const s = (this.row.strikes ?? [])[this.struck];
    if (!Number.isNaN(this.due)) {
      // (just in time is in time)
      this.due += dt;
      if (!this.safe && this.due > HANDS.grace) { this.due = NaN; if (this.state === 'hangs' || this.state === 'slides') this.shake(); }
      else if (this.due >= (this.easy ? HANDS.easyRoll : HANDS.roll)) { this.due = NaN; this.says.push('held'); }
      return;
    }
    if (!Number.isNaN(this.flash)) {
      this.flash += dt;
      if (this.flash >= this.boom) { this.flash = NaN; this.boomed = 0; this.due = 0; this.says.push('boom'); }
      return;
    }
    if (s && this.state === 'hangs' && this.boomed > HANDS.rest && Math.min(...this.hands.map((h) => (h.hold ? h.y : Infinity))) < s.over) { this.struck++; this.flash = 0; this.boom = s.after * (this.easy ? HANDS.easy : 1); this.says.push('flash'); }
  }
  /** the thunder is rolling now */
  get rolls(): boolean { return !Number.isNaN(this.due); }
  /** since the flash as a share of the count, 0 to 1; NaN: no thunder on its way */
  get count(): number { return this.flash / this.boom; }
  private shake() {
    this.shakes++; this.state = 'falls'; this.since = 0; this.vy = -120; this.says.push('shaken');
    for (const h of this.hands) { h.hold = h.from = null; h.does = 'out'; h.t = 0; h.px = h.py = 0; }
  }
  private fall(dt: number) {
    this.vy += 1900 * dt;
    this.y += Math.max(this.vy, ((this.ledge - HANDS.feet - this.y) / HANDS.drop) * Math.min(1, this.since * 3)) * dt;
    this.x += (this.row.x - this.x) * Math.min(1, dt * 5);
    for (const [i, h] of this.hands.entries()) { const q = this.shoulder(i as Side); h.x = q.x + (i ? 24 : -24); h.y = q.y - 44; }
    if (this.y >= this.ledge - HANDS.feet) { this.rest(); this.says.push('ledge'); }
  }
  private climb() {
    const u = Math.min(1, this.since / HANDS.over), up = soft(Math.min(1, u / 0.7));
    // (`vx`, `vy` keep where he set off from)
    this.x = this.vx + (this.row.x - this.vx) * soft(u);
    this.y = this.vy + (this.row.top - HANDS.feet - this.vy) * up - Math.sin(u * Math.PI) * 14;
    if (u >= 1) { this.state = 'over'; this.y = this.row.top - HANDS.feet; }
  }
  /** back on his last ledge (a lost life, a new try) */
  again(): void { this.rest(); for (const h of this.hands) h.down = false; }
}

/** how the glass is read: 'rest', the thumbs lie where they like and the hands go as they go; 'touch', a thumb goes on the hold itself */
export type HandsWay = 'rest' | 'touch';
export interface HandsGlass { /** the screen (css px) */ w: number; h: number; /** world px to css px */ zoom: number; /** the world at the screen's top left */ x: number; y: number }
export const GLASS = {
  /** a thumb's px to the wall's: this many px of the wall (at zoom 1) for one of the thumb. A small thumb's 40 px is a whole reach */
  gain: 2.1,
  /** slid off his ground sideways this far (css px), more than twice as far across as up or down: he walks away */
  leave: 58,
} as const;
/** both thumbs on the glass, each a hand: the half it comes down on says which; if that hand has its thumb, the other */
export class HandThumbs implements ThumbReader {
  readonly at: [Thumb, Thumb] = [newThumb(), newThumb()];
  /** he slid a thumb off along the ground: which way (0: no) */
  leave: -1 | 0 | 1 = 0;
  /** every input was dropped (a pause): his hands hold on until a thumb comes back */
  frozen = false;
  private readonly wall: HandsWall;
  private readonly glass: () => HandsGlass;
  readonly way: HandsWay;
  constructor(wall: HandsWall, glass: () => HandsGlass, way: HandsWay = 'rest') { this.wall = wall; this.glass = glass; this.way = way; }
  down(id: number, x: number, y: number): void {
    const g = this.glass();
    this.frozen = false;
    let s: Side = x < g.w / 2 ? 0 : 1;
    if (this.at[s].id !== null && this.at[s].id !== HELD) s = (1 - s) as Side;
    const q = this.at[s];
    if (q.id !== null && q.id !== HELD) return;
    const was = q.id === HELD;
    q.id = id;
    // (how far it is from where it last lifted, on the wall)
    const dx = Number.isNaN(q.x) ? 0 : ((x - q.x) * GLASS.gain) / g.zoom, dy = Number.isNaN(q.y) ? 0 : ((y - q.y) * GLASS.gain) / g.zoom;
    q.x = q.x0 = x; q.y = q.y0 = y;
    if (was) return;
    if (this.way === 'touch') this.wall.pressAt(s, g.x + x / g.zoom, g.y + y / g.zoom);
    else this.wall.press(s, dx, dy);
  }
  move(id: number, x: number, y: number): void {
    const s = this.at.findIndex((q) => q.id === id) as Side, g = this.glass();
    if ((s as number) < 0) return;
    const q = this.at[s], dx = x - q.x0, dy = y - q.y0;
    q.x = x; q.y = y;
    if (this.wall.y + HANDS.feet > this.wall.row.foot - 12 && !this.wall.hands[1 - s].hold && Math.abs(dx) > GLASS.leave && Math.abs(dx) > 2 * Math.abs(dy)) { this.leave = dx > 0 ? 1 : -1; return; }
    this.wall.slide(s, (dx * 0.8) / g.zoom, (dy * 1.1) / g.zoom);
  }
  up(id: number): void {
    const s = this.at.findIndex((q) => q.id === id);
    if (s < 0) return;
    this.at[s].id = null;
    this.wall.lift(s as Side);
  }
  reset(): void { for (const q of this.at) if (q.id !== null) { q.id = HELD; this.frozen = true; } }
}
const HELD = -1;
/** `x0`, `y0`: where it came down; `x`, `y`: where it is, or last was (css px; NaN: never yet) */
export interface Thumb { id: number | null; x: number; y: number; x0: number; y0: number }
const newThumb = (): Thumb => ({ id: null, x: NaN, y: NaN, x0: 0, y0: 0 });

/**
 * is a wall right, in words; [] when it is. Every pair of holds his two hands can come to, hand by hand by the rules above: the lip can be had from the foot
 * (and so from every place he gets to: any reach can be taken back, so nobody is led where he cannot go on; a hold with a `life` is not counted on); and there is a way
 * that never has both his hands on wet holds at once. `least`: the fewest reaches from the foot to the lip; `sure`: and by that way
 */
export function wallWays(row: HandsWallRow, pulls = true): { faults: string[]; least: number; sure: number; next: (l: number, r: number, wet?: boolean) => [Side, number] | null } {
  const H = row.holds, n = H.length, faults: string[] = [], span = HANDS.span + (pulls ? HANDS.stretch * 0.85 : 0), at = (l: number, r: number) => l * n + r;
  const can = (s: Side, q: number, other: number) => q !== other && Math.hypot(H[q].x - H[other].x, H[q].y - H[other].y) <= span && (H[other].x - H[q].x) * (s ? 1 : -1) <= HANDS.across;
  const moves = (l: number, r: number, wet: boolean): Array<[number, number]> => { const out: Array<[number, number]> = []; for (let q = 0; q < n; q++) { if (H[q].life !== undefined) continue; const w = H[q].wet !== undefined; if (q !== l && can(0, q, r) && (wet || !w || H[r].wet === undefined)) out.push([q, r]); if (q !== r && can(1, q, l) && (wet || !w || H[l].wet === undefined)) out.push([l, q]); } return out; };
  const far = (wet: boolean) => {
    // (from the lip back: how many reaches it is from there)
    const d = new Map<number, number>(), back = new Map<number, number[]>(), q: number[] = [];
    for (let l = 0; l < n; l++) for (let r = 0; r < n; r++) if (l !== r) { if (H[l].lip && H[r].lip) { d.set(at(l, r), 0); q.push(at(l, r)); } for (const [a, b] of moves(l, r, wet)) { const k = at(a, b); (back.get(k) ?? back.set(k, []).get(k)!).push(at(l, r)); } }
    for (let i = 0; i < q.length; i++) for (const p of back.get(q[i]) ?? []) if (!d.has(p)) { d.set(p, d.get(q[i])! + 1); q.push(p); }
    return d;
  };
  const all = far(true), dry = far(false), start = [0, 1].map((s) => H.map((h, i) => ({ i, d: Math.hypot(h.x - row.x - (s ? 46 : -46), h.y - row.foot + 158) })).sort((a, b) => a.d - b.d)[0].i) as [number, number];
  if (!all.has(at(...start))) faults.push('nobody gets from its foot to its lip');
  if (!dry.has(at(...start))) faults.push('every way up it has both his hands on wet holds at once');
  H.forEach((h, i) => { if (h.wet !== undefined && !(h.wet >= 0.8 && h.wet <= 2)) faults.push(`the wet hold ${i} is good for ${h.wet} s: 0.8 to 2`); H.forEach((q, k) => { if (k < i && Math.hypot(h.x - q.x, h.y - q.y) < 60) faults.push(`the holds ${k} and ${i} are under 60 px apart: his hands cover one another`); }); });
  return { faults, least: all.get(at(...start)) ?? Infinity, sure: dry.get(at(...start)) ?? Infinity, next: (l, r, wet = true) => { const d = wet ? all : dry, here = d.get(at(l, r)); if (here === undefined) return null; for (const [a, b] of moves(l, r, wet)) if (d.get(at(a, b)) === here - 1) return a !== l ? [0, a] : [1, b]; return null; } };
}
