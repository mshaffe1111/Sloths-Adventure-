/**
 * copyHand — HE DOES WHAT I DID (7-10, the Golem; SCOUT-W7, w7-10-minute.txt; ENG-W7DIG): one gray hand does what Pokey did, in the same place, exactly one breath later.
 * It never aims: all it knows is where he was. He walks, it walks there; he hops, it hops there and the hall shakes; he punches, it punches there; he climbs, it climbs beside him.
 * It walks no nearer to him than ROOM.beside, and steps over him if he is in its way; only a hop and a punch land. The clock is the game's: a pause holds it.
 * Pure of drawing and of sound (pieces/copyHandPiece.ts does both).
 */
export const COPY = {
  /** it stops this far beside him (px) */
  beside: 74,
  /** it hurries no faster than this (px/s) */
  pace: 430,
  /** this long before it lands it leaves off keeping its distance and goes to the place itself (s) */
  goes: 0.42,
  /** stepping over him: this high, this fast up and down (px, px/s) */
  over: 128, lift: 1100,
  /** a landing takes in whoever is this near, either side and up or down (px) */
  hits: 46, tall: 60,
  /** he rolls over, and is up again (s); then nothing rolls him again for so long */
  roll: 0.7, safe: 0.5,
  /** the hand turns over and stands up on two fingers this long before the first thing it does (s) */
  wakes: 0.85,
  /** a fall of this much, and no jump, is a hop too (px) */
  drop: 30,
  /** his fist is this far before him (px) */
  fist: 28,
  /** HE SCRATCHES HIS BELLY (DIRECT-65, for 7-10): once he has done his first deed, he does it after standing still this long, for so long (s). A breath later it scratches the giant's: as long
   *  as he did, there in `there` s, so many strokes a second, so far to each side (px) */
  stands: 1, scratch: 2.5, there: 0.35, strokes: 2.4, wide: 30,
} as const;
/** the row a level lays: the room, its floor, where the hand lies at first; the vine's x, and how high it is */
export interface CopyRow { x0: number; x1: number; floor: number; lies: number; vine?: { x: number; high: number } }
export interface CopyHim { x: number; y: number; facing: 1 | -1; grounded: boolean; climbing: boolean; vy: number; /** how many times he has swung, ever */ swings: number }
export type Deed = 'hop' | 'punch';
interface Todo { k: Deed; x: number; y: number; f: 1 | -1; /** done, and due (s) */ t: number; at: number }
interface Was { t: number; x: number; y: number; f: 1 | -1; air: boolean; climb: boolean }
export type CopyEvent = { what: 'heard'; k: Deed } | { what: 'landed'; k: Deed; x: number; y: number; f: 1 | -1; hit: boolean; more: boolean } | { what: 'wakes' } | { what: 'itches' } | { what: 'scratches' };

export class CopyHand {
  t = 0;
  private readonly log: Was[] = [];
  readonly todo: Todo[] = [];
  /** his prints: on the floor from the moment he did it, burnt down as the hand is there */
  readonly prints: Todo[] = [];
  /** the hand: the middle of it and its foot; `act` and how far through it; how high over what it stands on it steps */
  readonly hand: { x: number; y: number; f: 1 | -1; up: number; act: Deed | 'climb' | 'walk' | 'lies' | 'scratch'; k: number; walk: number };
  /** palm up on the floor (0), turning over (0..1), up (1) */
  awake = 0;
  private wakeAt = Infinity;
  /** since he last did something, since the hand last did (s) */
  finger = 9;
  landedAt = -9;
  private safe = 0;
  /** he is on his back: since when (s), and which way */
  rolled = 0;
  readonly count = { hops: 0, punches: 0, copied: 0, oofs: 0, scratched: 0 };
  /** where the giant's belly is (the piece's to say: it hangs on the view) */
  belly = { x: 0, y: 0 };
  /** how long he has stood still (s); his scratching: when it began, and when it ended (Infinity: he is at it) */
  private stood = 0;
  /** he has scratched in this stand (once is enough) */
  private itched = false;
  private itch: { from: number; to: number; begun: boolean } | null = null;
  /** his flight: it began with a jump, how high he was */
  private air: { jumped: boolean; top: number; x: number; y: number; f: 1 | -1; mine: boolean } | null = null;
  private swings = -1;

  /** where a deed of his takes someone in: a punch where he stood as he threw it; or, `fists` (DIRECT-65, for the fight): where the FIST comes down, for that is where its ring lies and what one sees */
  fists = false;
  comesAt(q: { k: Deed; x: number; f: 1 | -1 }) { return this.fists && q.k === 'punch' ? q.x + q.f * COPY.fist : q.x; }
  /** `breath` (s); `ground`: the height of what one stands on at x (px, down); `off`: a hop is remembered where he took off (the sheet's open question), not where he landed */
  constructor(readonly row: CopyRow, readonly breath: number, private readonly ground: (x: number) => number, public off = false) {
    this.hand = { x: row.lies, y: ground(row.lies), f: -1, up: 0, act: 'lies', k: 0, walk: 0 };
  }
  /** where he was a breath ago */
  then(): Was { const L = this.log, at = this.t - this.breath + 1e-6; let i = 0; while (i + 1 < L.length && L[i + 1].t <= at) i++; return L[i]; }

  /** he is thrown on his back, and nothing throws him again till he has stood a moment */
  throws() { this.rolled = COPY.roll; this.safe = COPY.roll + COPY.safe; }
  private remember(k: Deed, x: number, y: number, f: 1 | -1, out: CopyEvent[]) {
    const q = { k, x, y, f, t: this.t, at: this.t + this.breath };
    this.todo.push(q);
    this.prints.push(q);
    this.finger = 0;
    if (!this.awake && this.wakeAt === Infinity) this.wakeAt = q.at - COPY.wakes;
    if (k === 'hop') this.count.hops++; else this.count.punches++;
    this.stood = 0;
    this.itched = false;
    this.itch = null;
    out.push({ what: 'heard', k });
  }
  /** one step of the game. What happened in it, in order */
  step(dt: number, him: CopyHim): CopyEvent[] {
    const out: CopyEvent[] = [];
    this.t += dt;
    this.finger += dt;
    this.safe = Math.max(0, this.safe - dt);
    // (a hair left over of his roll is no roll: what he does on the frame he is up is his own doing)
    const rolling = this.rolled > 1e-9;
    this.rolled = Math.max(0, this.rolled - dt);
    this.log.push({ t: this.t, x: him.x, y: him.y, f: him.facing, air: !him.grounded && !him.climbing, climb: him.climbing });
    while (this.log.length > 2 && this.log[1].t < this.t - this.breath - 0.2) this.log.shift();
    // what he did (thrown on his back is not his doing)
    const flies = !him.grounded && !him.climbing;
    if (flies && !this.air) {
      this.air = { jumped: him.vy < 0, top: him.y, x: this.log.at(-2)?.x ?? him.x, y: this.log.at(-2)?.y ?? him.y, f: him.facing, mine: !rolling };
      if (this.off && this.air.jumped && this.air.mine) this.remember('hop', this.air.x, this.air.y, this.air.f, out);
    }
    if (this.air) {
      this.air.top = Math.min(this.air.top, him.y);
      if (flies) this.air.jumped ||= him.vy < 0; else {
        const a = this.air;
        this.air = null;
        if (him.grounded && a.mine && !this.off && (a.jumped || him.y - a.top >= COPY.drop)) this.remember('hop', him.x, him.y, him.facing, out);
      }
    }
    if (this.swings < 0) this.swings = him.swings;
    for (; this.swings < him.swings; this.swings++) if (!rolling) this.remember('punch', him.x, him.y, him.facing, out);
    while (this.prints.length && this.t >= this.prints[0].at - 1e-6) this.prints.shift();
    this.idles(him, out);

    if (!this.awake) { if (this.t < this.wakeAt) return out; this.awake = 1e-6; out.push({ what: 'wakes' }); }
    this.awake = Math.min(1, this.awake + dt / (COPY.wakes - COPY.goes));
    this.move(dt, him, out);
    // what is due lands now, each in its turn
    while (this.todo.length && this.t >= this.todo[0].at - 1e-6) {
      const q = this.todo.shift()!, x = q.k === 'punch' ? q.x + q.f * COPY.fist : q.x, H = this.hand;
      Object.assign(H, { x, y: q.y, up: 0, f: q.f, act: q.k, k: 1 });
      this.landedAt = this.t;
      this.count.copied++;
      const hit = !rolling && this.rolled <= 1e-9 && this.safe <= 0 && !him.climbing && Math.abs(him.x - this.comesAt(q)) < COPY.hits && Math.abs(him.y - q.y) < COPY.tall;
      if (hit) { this.throws(); this.count.oofs++; }
      out.push({ what: 'landed', k: q.k, x, y: q.y, f: q.f, hit, more: this.todo.length > 0 });
    }
    return out;
  }
  /** he stands, his thumb off: after a while he scratches his belly. Whatever he does ends it, and what it does a breath later too */
  private idles(him: CopyHim, out: CopyEvent[]) {
    const was = this.log.at(-2), still = !!was && him.grounded && !him.climbing && this.rolled <= 1e-9 && Math.abs(him.x - was.x) < 0.3;
    const dt = was ? this.t - was.t : 0;
    if (!still) { this.stood = 0; this.itched = false; if (this.itch && this.itch.to > this.t) this.itch.to = this.t; return; }
    this.stood += dt;
    if ((this.awake > 0 || this.todo.length) && !this.itch && !this.itched && this.stood >= COPY.stands - 1e-6) { this.itched = true; this.itch = { from: this.t, to: this.t + COPY.scratch, begun: false }; out.push({ what: 'itches' }); }
  }
  /** a breath after him it scratches the giant's belly: is it at it. (Nothing is ever due then: he began a second after his last deed, and a new one ends it, `remember`) */
  private scratches(dt: number, out: CopyEvent[]): boolean {
    const q = this.itch, H = this.hand, t = this.t - this.breath;
    if (!q || t < q.from - 1e-6) return false;
    if (t >= q.to) { this.itch = null; return false; }
    if (!q.begun) { q.begun = true; this.count.scratched++; out.push({ what: 'scratches' }); }
    const u = t - q.from, there = Math.min(1, u / COPY.there), share = there >= 1 ? 1 : Math.min(1, dt / Math.max(dt, COPY.there - u));
    const x = this.belly.x + (there >= 1 ? Math.sin((u - COPY.there) * COPY.strokes * Math.PI * 2) * COPY.wide : 0);
    H.x += (x - H.x) * share; H.y += (this.belly.y - H.y) * share; H.up += -H.up * share;
    H.act = 'scratch'; H.k = there;
    return true;
  }
  private move(dt: number, him: CopyHim, out: CopyEvent[]) {
    // (how high he was off the floor then)
    const high = this.then().air ? Math.max(0, this.ground(this.then().x) - this.then().y) : 0;
    if (this.awake >= 1 && this.scratches(dt, out)) return;
    const H = this.hand, R = this.row, m = this.then(), q = this.todo[0], left = q ? q.at - this.t : Infinity, by = (v: number, to: number, most: number) => v + Math.max(-most, Math.min(most, to - v));
    // it goes to the place itself, whoever stands there: as he came to it
    if (left < COPY.goes) {
      const x = q.k === 'punch' ? q.x + q.f * COPY.fist : q.x, share = dt / (left + dt);
      H.x += (x - H.x) * share;
      H.f = q.f;
      H.act = q.k;
      H.k = 1 - Math.max(0, left) / COPY.goes;
      // (a hop: as high as he was himself)
      H.y += (q.y - H.y) * share;
      H.up = q.k === 'hop' ? Math.max(high, by(H.up, this.off ? Math.sin(Math.PI * Math.min(1, H.k)) * 110 : 0, COPY.lift * dt)) : by(H.up, 0, COPY.lift * dt);
      return;
    }
    // (a moment with its fist or its fingers where they landed)
    if (this.t - this.landedAt < 0.3) return;
    H.f = m.f;
    if (m.climb && R.vine) {
      // hand over hand beside him
      if (H.act !== 'climb') { H.y -= H.up; H.up = 0; }
      H.act = 'climb';
      H.x = by(H.x, R.vine.x - COPY.beside, COPY.pace * dt);
      const was = H.y;
      H.y = by(H.y, m.y, COPY.pace * dt);
      // (he stands under it: it keeps over his head)
      H.up = by(H.up, Math.abs(H.x - him.x) < COPY.beside - 6 ? Math.max(0, H.y - (him.y - COPY.over)) : 0, COPY.lift * dt);
      H.walk += Math.abs(H.y - was) * 0.06;
      return;
    }
    H.act = 'walk'; H.k = 0;
    // beside him, on the side it is on; with no room there, on the other, over his head
    const lo = R.x0 + 34, hi = R.x1 - 34, side = H.x < him.x ? -1 : 1;
    let to = m.x;
    if (Math.abs(to - him.x) < COPY.beside) { to = him.x + side * COPY.beside; if (to < lo || to > hi) to = him.x - side * COPY.beside; }
    to = Math.max(lo, Math.min(hi, to));
    const over = (to - him.x) * (H.x - him.x) < 0 || Math.abs(H.x - him.x) < COPY.beside - 6;
    H.up = by(H.up, Math.max(over ? H.y - him.y + COPY.over : 0, high), COPY.lift * dt);
    // (it does not go through him: up first)
    const next = by(H.x, to, COPY.pace * dt);
    if (!over || H.y - H.up < him.y - COPY.over * 0.8 || Math.abs(next - him.x) >= COPY.beside - 1 || Math.abs(next - him.x) > Math.abs(H.x - him.x)) { H.walk += Math.abs(next - H.x) * 0.045; H.x = next; }
    H.y = by(H.y, this.ground(H.x), 600 * dt);
  }
  /** how much of its breath is left on the next thing it does (0..1), or null */
  get print(): number | null { const q = this.todo[0]; return q ? Math.max(0, (q.at - this.t) / this.breath) : null; }
}
