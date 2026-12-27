/**
 * headRoll — THE HEAD (7-4, ENG-W7HEAD; the rule is DIRECT-52's, ruled by the lead 12-23): a great round stone head rolls down through the temple, floor by floor, with Pokey
 * trotting on top. IT KEEPS HIS LEAN FOR THE NEXT FLOOR: its eyes go there at once, and it takes the new way as it lands. It never goes before its breath is out: who leans
 * at the last moment lands, and waits. At a floor's closed end it bumps, waits one breath, and turns by itself. It sleeps until he leans the first time. The rule alone, plain
 * and pure. TWO OF THEM (Matt's pick for 7-4, 12-23, "Two heads, one sloth"; the lead's rules): the one he is not on goes on by the same law, by itself, the way he last leaned it; at a wall
 * it goes to sleep till he comes; they meet, and both wait a breath and go to the open end; neither drops on the other, nor shuts a floor. pieces/headPiece.ts runs it on a stage, with him, and draws it; direct/lay.ts Beat.heads lays it. It names no stage and no x.
 */
export const HEAD = {
  /** half its height (px): it stands 128, Pokey 89 on top of it */
  r: 64,
  /** its breath (s) */
  breath: { normal: 2, easy: 2.5 },
  /** it rolls so fast (px/s; a row may say otherwise, within `rolls`), gathers so (px/s²); falls so (px/s², at the most px/s), as he does; in the fall it comes over the middle of where it lands, so quickly (1/s) */
  roll: 150, rolls: [120, 190], gain: 260, g: 2500, fall: 950, over: 9,
  /** from where it lands to the open end, where it drops, and to the closed one, where it bumps (px); a floor's lamps hang along the open way; the next floor's landing is this far past the drop */
  open: 290, shut: 180, near: 90, past: 58,
  /** a bar: it touches him who is under this high over its top (px) while it is this near its middle (px) */
  bar: { feet: 26, near: 22, /** its foot hangs so high over the head's top: he ducks under it, and there he sees the gap (px) */ gap: 54, /** the first he ever meets he ducks by himself, from so near on (px): so it is shown */ shows: 78 },
  /** a bar has him off: up and back (px/s); it waits for him, and has him up again after so long, in so long (s) */
  off: { x: 150, y: 330 }, sits: 0.9, up: 0.4,
  /** the first floor's stopper (px): higher than he hops from anywhere near it; the head pushes it out as it rolls */
  plug: { wide: 30, high: 420 },
  /** asleep it is easy to land on: whoever comes down near it (px across, from over its top) is brought over its middle, no faster than this (px/s) */
  draw: { near: 210, most: 460 },
  /** a floor and the next one (px): it, him, and a whole hop */
  floors: 340, slab: 26, blink: 3.1,
} as const;

/** TWO OF THEM */
export const TWO = {
  /** never nearer than this, middle to middle; a place to come down on is free when the other is this far from it; side by side they lie so far from the middle (px) */
  gap: 130, free: 137, side: 69,
  /** round each other, to its place, or as the floor tips: no faster than this (px/s) */
  glide: 330,
  /** he hops over to the other when it is this near (px) */
  over: 210, /** off one, clear of it, no slower than this (px/s) */ off: 240, /** and his lean toward it just before that hop was no word to the one he leaves (s) */ took: 0.45,
  /** after his word it goes so soon, when it has waited for one (s) */ heeds: 0.35,
  /** a landing: both in their beds so long, and it opens (s); an eye of the face stays open this long, and longer after each miss (s) */
  opens: 0.8, eye: { normal: 2.2, easy: 3.8, more: 0.5, /** and each miss after the first so much longer than the one before it: 0.5, 1.5, 2.5 s (the lead, 12-23: who thinks first gets out soon too) */ grows: 1 }, yawn: 0.9,
  /** the hole in a landing's floor (px); a bed is this far from where they come down, from the middle, and from its fellow's place (px) */
  hole: 160,
  /** they know each other: every bump after the first costs so long (s) */ again: 1,
  /** without its friend the one he rides goes so much slower (times its roll): who leaves one behind is never the quicker */ misses: 0.4,
  /** he has leaned while it looked at its friend: so soon it goes (s) */ nod: 0.5,
  /** left behind asleep, it wakes when he is this many floors under it, so long after (s), and comes after him, so much quicker; he is up on it: so long he has for his word before it goes over the edge (s) */ behind: 1, wakes: 0.6, up: 0.9, hurries: 1.35,
  /** a wall beside each of its beds, higher than he hops (px) */
  wall: 220,
} as const;

/** A LANDING: both ends shut, a bed for each, and it opens in the middle when both lie in. `beds`: the first one's and the second one's (middles, px); `rest`: the middle, where they lie side by side and where
 *  it opens (px); `eyes`: a face between the beds, one eye each: a bed opens its eye a breath later, and both must be open at the same time */
export interface HeadLanding { beds: readonly [number, number]; rest: number; eyes?: true; /** an eye stays open so long, on Normal and on Easy (s; unset TWO.eye) */ open?: readonly [number, number] }
export interface HeadFloor { /** where it lands */ x: number; y: number; /** which end is open */ way: 1 | -1; /** a bar over the open way, this far along it (px): it goes under, he hops it */ bar?: number; /** from this floor on it rolls so fast (px/s) */ roll?: number; /** its closed end stands this near (px; unset HEAD.shut) */ shut?: number; land?: HeadLanding }
/** a second head: which floor it sleeps on, and how far along its open way from the landing (px; under 0: toward the closed end) */
export interface SecondHead { k: number; at: number }
/** `path`: the floors in their order; `end`: the last one, where it stops. On the first it lies asleep */
export interface HeadRow { /** the house all of it lies in, painted by the level's own floors and walls (houseStone.ts) */ house?: import('./houseStone.ts').HouseRow; path: HeadFloor[]; end: { x: number; y: number }; /** the second head; and where each of the two lies down on the last floor, one on either side of the landing (their middles, px) */ second?: SecondHead; homes?: readonly [number, number]; /** an empty bed on the first floor, in the second one's shape: its middle (px) */ hollow?: number;
  /** a stopper in the first floor's open end, till the head pushes it out: whoever hops past the head asleep has not lost his ride */ shut?: true; /** how fast it rolls (px/s; unset HEAD.roll) */ roll?: number }
export interface HeadLaid extends HeadRow { /** the top he stands on, by its platform's id */ id: number; /** the stopper's */ plug?: number; /** the second one's top */ id2?: number; /** the stones that open, one a landing, in the path's order */ traps?: number[] }
export type HeadEvent = 'lean' | 'wakes' | 'waits' | 'goes' | 'drop' | 'land' | 'bump' | 'turns' | 'end' | 'sleeps' | 'edge' | 'meet' | 'bed' | 'eye' | 'yawn' | 'opens' | 'asks' | 'after' | 'calls';
/** how it goes when he is not on it. `stay`: Easy, it waits at the edge till he is as far down as it is; `taken`: its fellow lies where it would come down; `trails`: he is on that floor already, or
 *  under it: it goes after him, to the open end (one that runs ahead of him keeps its way) */
export interface Alone { alone?: boolean; stay?: boolean; taken?: boolean; trails?: boolean; /** he rides it, and its friend was left behind up there: it goes heavily */ misses?: boolean }

export class Ball {
  x: number; y: number; vx = 0; vy = 0; air = false;
  /** the floor it is on, or falls from; the last one is path.length */
  k = 0;
  /** the way it goes; where its eyes are; it is asleep */
  dir: 1 | -1; look: 1 | -1 | 0 = 0; asleep = true;
  /** the lean it keeps for the next floor, and when he said it */
  kept: { way: 1 | -1; at: number } | null = null;
  /** it waits so long yet (s): its breath, or after a bump; and of how much */
  stun = 0; whole = 0; bumped = false;
  /** how far round it has gone (rad) */
  turn = 0; t = 0; ended = false;
  /** it stands at the edge and does not drop: its fellow is under it, or (Easy) he is not down here yet; it lies in its own bed; it goes round its fellow, or to its place, and may lie down there */
  edge = false; bed = false; glide: { to: number; sleep: boolean } | null = null;
  /** it has come down where its fellow sleeps, and stops to look at him: a breath, and his lean now is for THIS floor; where he lies (px) */
  friend: number | null = null;
  /** he has given it no word since the floor over this one: it lies down and waits for one, and that is for THIS floor (READ-1, the lead, 12-23: it played itself) */
  asks = false; /** the floor he last pressed a word on, any way, his waking it not counted */ private word = -1;
  /** left behind, it has woken and comes after him by itself, down to the floor over his, and waits there at the edge where he sees it */
  after = false; /** where it comes down next, beside its sleeping fellow (px) */ beside: number | null = null;
  /** the landing is open: here it drops */
  hole: number | null = null;
  /** as it was before his last word, and when he gave it: a word he takes back */ private before: { t: number; kept: Ball['kept']; look: Ball['look']; asleep: boolean; dir: 1 | -1; stun: number; said: number; asks: boolean } | null = null;
  private leant = 0; /** the floor he last gave it a word on */ private said = -1;
  /** `n`: the first or the second of the row */
  constructor(readonly row: HeadRow, readonly easy: boolean, readonly n: 0 | 1 = 0) {
    const s = n ? row.second! : { k: 0, at: 0 }, f = row.path[s.k]; this.k = s.k; this.x = f.x + f.way * s.at; this.y = f.y - HEAD.r; this.dir = f.way;
  }
  /** which way the floor it is on is open */
  get way(): 1 | -1 { return this.row.path[Math.min(this.k, this.row.path.length - 1)].way; }
  get shut(): number { return shutOf(this.row.path[Math.min(this.k, this.row.path.length - 1)]); }
  get land(): HeadLanding | undefined { return this.row.path[this.k]?.land; }
  get resting(): boolean { return this.asleep || this.ended || this.bed; }
  get breath(): number { return HEAD.breath[this.easy ? 'easy' : 'normal']; }
  get roll(): number { for (let k = Math.min(this.k, this.row.path.length - 1); k >= 0; k--) if (this.row.path[k].roll) return this.row.path[k].roll!; return this.row.roll ?? HEAD.roll; }
  get top(): number { return this.y - HEAD.r; }
  floor(k = this.k): { x: number; y: number; way?: 1 | -1; bar?: number; land?: HeadLanding } { return this.row.path[k] ?? this.row.end; }
  /** where it comes down on the floor under this one: on a landing it falls into the middle of, on its own side */
  get lands(): number { if (this.beside !== null) return this.beside; const n = this.floor(this.k + 1); return n.land && Math.abs(n.x - n.land.rest) < 1 ? place(n.land, this.n) : n.x; }
  /** how much of its breath is out, for the light that creeps round it (0 to 1), or -1 */
  get out(): number { return this.asks ? -1 : this.kept ? Math.min(1, (this.t - this.kept.at) / this.breath) : this.stun > 0 && !this.bumped ? 1 - this.stun / Math.max(this.stun, this.whole || this.breath) : -1; }

  /** one step; `lean`: his thumb now (-1, 0, 1); `held`: he is off it, and it waits */
  step(dt: number, lean: number, held = false, o: Alone = {}): HeadEvent[] {
    const out: HeadEvent[] = [], x0 = this.x;
    this.t += dt;
    // (a new way is a new word to it; the one it looks already is none)
    if (lean && !this.bed && !this.glide) {
      const was = { t: this.t, kept: this.kept, look: this.look, asleep: this.asleep, dir: this.dir, stun: this.stun, said: this.said, asks: this.asks }; if (!this.asleep) { this.said = this.k; if (lean !== this.leant) this.word = this.k; }
      // (it has stopped beside its friend: a lean now is for this floor. Toward him: it goes soon, or, once they know each other, calls, and he wakes. Away from him: it looks its whole breath)
      if (this.friend !== null && lean !== this.leant) { const to = (this.friend - this.x) * lean > 0; this.dir = this.look = lean > 0 ? 1 : -1; this.friend = null; if (this.asks) { this.before = was; this.asks = false; this.stun = this.breath; } out.push('lean'); if (to) { this.stun = Math.min(this.stun, TWO.nod); out.push('calls'); } this.leant = lean; }
      // (it has waited for his word: a thumb held on is one)
      if (this.asks) { this.before = was; this.asks = false; this.dir = this.look = lean > 0 ? 1 : -1; this.stun = TWO.heeds; this.leant = lean; out.push('lean'); }
      // (rolling to the hole it looks that way only because the hole is there: a lean the same way is a word)
      if (lean !== this.leant && (lean !== this.look || this.hole !== null)) {
        this.before = was; this.look = lean > 0 ? 1 : -1; out.push('lean');
        if (this.asleep) { this.asleep = false; this.dir = this.look; this.stun = this.breath; out.push('wakes'); } else this.kept = { way: this.look, at: this.t };
      }
    }
    this.leant = lean;
    if (this.stun > 0 && this.glide) this.stun = Math.max(0.001, this.stun - dt);
    if (this.glide) this.glides(dt, out);
    else if (this.asleep || this.ended || this.bed) {
      // (the three-cornered one turns in its bed till a corner is down in the notch)
      if (this.bed && this.n) { const T = (2 * Math.PI) / 3, d = Math.PI / 3 + Math.round((this.turn - Math.PI / 3) / T) * T - this.turn; this.turn += Math.sign(d) * Math.min(Math.abs(d), 4 * dt); }
      this.vx = 0;
    }
    else if (this.air) this.falls(dt, out, o);
    else if (this.k >= this.row.path.length) this.goesHome(dt, out);
    else if (this.stun > 0) {
      this.vx = 0; if (!held) this.stun -= dt; if (this.stun <= 0) this.whole = 0;
      // (it has looked at its friend, and no word: it asks)
      if (this.stun <= 0 && this.friend !== null && !o.alone) { if (lean) { this.dir = this.look = lean > 0 ? 1 : -1; this.friend = null; this.stun = 0; } else this.waitsFor(out); }
      else if (this.stun <= 0) { this.stun = 0; this.friend = null; if (this.bumped) { this.bumped = false; this.dir = -this.dir as 1 | -1; if (!this.kept) this.look = this.dir; out.push('turns'); } else out.push('goes'); }
    } else {
      const f = this.row.path[this.k], want = held ? 0 : this.dir * this.roll * (this.after ? TWO.hurries : o.misses && !f.land ? TWO.misses : 1), L = f.land;
      this.vx += Math.sign(want - this.vx) * Math.min(Math.abs(want - this.vx), (held ? 4 : 1) * HEAD.gain * dt); this.x += this.vx * dt;
      const a = (this.x - f.x) * f.way;
      if (this.hole !== null) {
        const d = (this.hole - this.x) * this.dir;
        if (o.taken && d < TWO.free + 6) { this.x = this.hole - this.dir * (TWO.free + 6); this.vx = 0; }
        else if (d <= 0) { this.x = this.hole; this.air = true; this.vy = 0; this.vx = 0; this.edge = false; out.push('drop'); }
      } else if (L) {
        const to = this.dir > 0 ? Math.max(...L.beds) : Math.min(...L.beds);
        if ((this.x - to) * this.dir >= 0) { this.x = to; this.vx = 0; if (to === L.beds[this.n]) { this.bed = true; this.kept = null; this.look = 0; out.push('bed'); } else this.bumps(out); }
      } else if (a < -this.shut && this.vx * f.way < 0) { this.x = f.x - f.way * this.shut; if (o.alone) this.sleeps(out); else this.bumps(out); }
      else if (a > HEAD.open && (o.taken || o.stay)) { this.x = f.x + f.way * HEAD.open; this.vx = 0; if (!this.edge) { this.edge = true; out.push('edge'); } }
      else if (a > HEAD.open) { this.air = true; this.edge = false; this.vy = 0; out.push('drop'); }
    }
    this.turn += (this.x - x0) / HEAD.r;
    return out;
  }
  /** his thumb went over with him to the other one: that was no word to this one, if it was only just now (s) */
  unsay(within: number, /** only one that woke it */ woke = false) { const b = this.before; if (!b || (woke && !b.asleep) || this.air || this.t - b.t > within) return; this.before = null; Object.assign(this, { kept: b.kept, look: b.look, asleep: b.asleep, dir: b.dir, stun: b.asleep ? 0 : this.stun, said: b.said, asks: b.asks }); if (b.asks) this.stun = Infinity; if (b.asleep || b.asks) this.vx = 0; }
  /** no word from him: it lies there and waits for one */
  private waitsFor(out: HeadEvent[]) { this.asks = true; this.stun = Infinity; this.vx = 0; this.look = 0; out.push('asks'); }
  dozes() { this.sleeps([]); }
  /** it sees its friend asleep on this floor, and stops */
  sees(x: number) { if (this.dir === (x > this.x ? 1 : -1) && !this.asks) return; this.friend = x; this.stun = this.breath; this.bumped = this.asks = false; }
  bumps(out: HeadEvent[]) { this.vx = 0; this.asks = false; this.bumped = true; this.stun = this.breath; out.push('bump'); }
  /** eyes shut, no lean kept: it is as it was before he first came */
  private sleeps(out: HeadEvent[]) { this.asleep = true; this.after = this.asks = false; this.friend = null; this.vx = 0; this.stun = 0; this.bumped = false; this.kept = null; this.look = 0; this.leant = 0; this.dir = this.way; out.push('sleeps'); }
  /** its fellow has run into it, or it into its fellow: a breath, and then to the open end */
  meets(knows: boolean) { this.asleep = false; this.after = this.asks = false; this.friend = null; this.vx = 0; this.stun = this.whole = knows ? TWO.again : this.breath; this.bumped = false; this.edge = false; this.dir = this.way; if (!this.kept) this.look = this.dir; }
  /** on a landing: over to its own side of the middle, and to sleep */
  lies() { this.bed = false; this.asleep = this.asks = false; this.stun = 0; this.bumped = false; this.kept = null; this.look = 0; this.glide = { to: place(this.land!, this.n), sleep: true }; }
  /** the landing has opened */
  leaves(late: number) { this.bed = this.asleep = this.asks = false; this.hole = this.land!.rest; this.dir = this.hole > this.x ? 1 : -1; this.look = this.dir; this.stun = late; }
  private glides(dt: number, out: HeadEvent[]) {
    const g = this.glide!, d = g.to - this.x, v = Math.min(TWO.glide, 40 + Math.abs(d) * 5); this.vx = 0;
    if (Math.abs(d) > v * dt) { this.vx = Math.sign(d) * v; this.x += this.vx * dt; return; }
    this.x = g.to; this.glide = null; if (g.sleep) this.sleeps(out);
  }
  /** on the last floor: to its own place, and there it lies still */
  private goesHome(dt: number, out: HeadEvent[]) {
    const d = this.row.homes![this.n] - this.x, v = Math.min(this.roll, 30 + Math.abs(d) * 3); this.vx = Math.sign(d) * v; this.dir = d < 0 ? -1 : 1;
    if (Math.abs(d) <= v * dt) { this.x = this.row.homes![this.n]; this.vx = 0; this.ended = true; out.push('end'); } else this.x += this.vx * dt;
  }
  private falls(dt: number, out: HeadEvent[], o: Alone) {
    const n = this.floor(this.k + 1);
    this.vy = Math.min(HEAD.fall, this.vy + HEAD.g * dt); this.y += this.vy * dt; this.x += (this.lands - this.x) * Math.min(1, dt * HEAD.over);
    if (this.y < n.y - HEAD.r) return;
    const fell = this.hole !== null; this.k++; this.y = n.y - HEAD.r; this.air = false; this.vy = 0; this.vx = 0; this.hole = null; this.beside = null; out.push('land');
    if (this.k >= this.row.path.length) { if (!this.row.homes) { this.ended = true; out.push('end'); } return; }
    if (this.after) { this.dir = this.look = this.row.path[this.k].way; this.kept = null; return; }
    // (a word is a press since it came to the floor over this one, or a thumb that is on it now)
    if (!o.alone && !n.land && !this.kept && !this.leant && this.word !== this.k - 1) { this.dir = this.way; this.waitsFor(out); return; }
    if (this.kept) { this.dir = this.kept.way; this.stun = Math.max(0, this.breath - (this.t - this.kept.at)); this.kept = null; if (this.stun > 0) out.push('waits'); }
    // (down through a landing that opened, and no word from him: the open way, not the way it happened to roll to the hole)
    else if (fell && !n.land) this.dir = this.look = n.way!;
    // (on a landing it goes only at his word, the way it goes already or another: with none it lies down)
    else if (n.land && this.said !== this.k - 1) this.lies();
    else if (o.trails && !n.land) this.dir = this.look = this.way;
  }
}
export const shutOf = (f: HeadFloor): number => f.shut ?? HEAD.shut;
/** where the `n`th of them lies in the middle of a landing: on its own bed's side */
export function place(L: HeadLanding, n: 0 | 1): number { return L.rest + (L.beds[n] < L.beds[1 - n] ? -1 : 1) * TWO.side; }

/** is the place where `a` would come down taken by `b` as it gets there, or is `b` on its way there */
export function landingTaken(a: Ball, b: Ball): boolean {
  if (a.air || a.ended) return false; if (b.air && b.k === a.k) return true; if (b.air || b.k !== a.k + 1) return false;
  const x = a.lands, to = b.glide?.to ?? b.x + b.vx * 0.55; return Math.min(b.x, to) < x + TWO.free && Math.max(b.x, to) > x - TWO.free;
}
/** what a landing's face shows: how far open its eyes, how far its mouth is in a yawn (0..1) */
export interface LandingNow { k: number; open: boolean; eyes: [number, number]; yawn: number; misses: number }
export interface HeadSaid { n: 0 | 1; what: HeadEvent }
/** THE TWO OF THEM on their way down: each by its own law, never one in the other, and the landings that want them both */
export class Pair {
  readonly balls: Ball[]; readonly landings: LandingNow[];
  private readonly beds = new Map<number, [number, number]>(); private readonly both = new Map<number, number>(); private readonly yawns = new Map<number, number>(); private t = 0;
  constructor(readonly row: HeadRow, readonly easy: boolean) {
    this.balls = row.second ? [new Ball(row, easy, 0), new Ball(row, easy, 1)] : [new Ball(row, easy, 0)];
    this.landings = row.path.flatMap((f, k) => (f.land ? [{ k, open: false, eyes: [0, 0] as [number, number], yawn: 0, misses: 0 }] : []));
  }
  /** they have met: from then on nobody is left for good */
  met = false; /** and have bumped once */ private bumped = false;
  get two(): boolean { return this.balls.length > 1; }
  /** he rides one, and the other was left behind: asleep over him, or on its way after him */
  missed(on: number): boolean { const o = this.balls[on < 0 ? 0 : 1 - on], b = this.balls[on]; return on >= 0 && !!o && this.met && (o.after || (o.asleep && !o.land && o.k < b.k)); }
  stays(l: LandingNow): number { const m = l.misses; return (this.row.path[l.k].land!.open?.[this.easy ? 1 : 0] ?? TWO.eye[this.easy ? 'easy' : 'normal']) + TWO.eye.more * m + TWO.eye.grows * m * (m - 1) / 2; }
  /** `on`: the one he rides (-1: neither); `his`: the floor he is on; `held`: it waits for him */
  step(dt: number, on: number, lean: number, held: boolean, his: number): HeadSaid[] {
    const out: HeadSaid[] = [], [a, b] = this.balls; this.t += dt;
    if (!b) { for (const what of a.step(dt, lean, held)) out.push({ n: 0, what }); return out; }
    if (on === 1 || his > this.row.second!.k) this.met = true;
    // (one left behind asleep wakes, and comes after him: to the floor over his, and there it waits at the edge; to fetch it he climbs up and hops on. He is up again, or on it: that is over)
    for (const q of this.balls) {
      // (one that asks, and he has left it: it shuts its eyes, and is one left asleep like any other; it would have asked for ever, floors above him: ENG-W6BASKET's find)
      if (q.n !== on && q.asks) q.dozes();
      if (q.n === on) { if (q.after) { q.after = false; q.stun = Math.max(q.stun, TWO.up); q.edge = false; } continue; }
      if (q.after && his <= q.k && !q.edge) q.after = false;
      if (q.asleep && !q.land && this.met && his >= q.k + TWO.behind && !this.balls[1 - q.n].air) { q.asleep = false; q.after = true; q.dir = q.look = q.way; q.stun = TWO.wakes; out.push({ n: q.n, what: 'after' }); }
    }
    // (who drops through an open landing first: the one he is not on)
    const first = on === 0 ? 1 : 0;
    for (const n of [first, 1 - first] as Array<0 | 1>) {
      const q = this.balls[n], o = this.balls[1 - n], wait = q.hole !== null && o.hole === q.hole && o.k === q.k && n !== first;
      // (it would come down half on its sleeping fellow: beside him, then, and that is a bump)
      if (!q.air && !q.after && o.asleep && !o.air && o.k === q.k + 1 && !o.land && q.hole === null) { const x = q.floor(q.k + 1).x, s = q.floor(q.k + 1).way ?? 1; q.beside = Math.abs(o.x - x) < TWO.free ? o.x + s * TWO.gap : null; } else if (!q.air) q.beside = null;
      const near = q.beside !== null, stay = n !== on && (q.after ? q.k + 1 >= his : this.easy && his < q.k);
      for (const what of q.step(dt, n === on ? lean : 0, n === on && held, { alone: n !== on, stay, trails: n !== on && this.met && his > q.k, misses: n === on && this.missed(on), taken: !near && (wait || landingTaken(q, o)) })) {
        out.push({ n, what });
        if (what === 'land' && q.k < this.row.path.length && !q.land && o.k === q.k && !o.air) { if (near && o.asleep) this.bump(q, o, q, on, out); else if (n === on && o.asleep) q.sees(o.x); }
        // (they know each other: a word is enough)
        if (what === 'calls' && this.bumped && o.asleep && o.k === q.k) this.bump(q, o, q, on, out);
      }
    }
    this.meet(on, out); for (const l of this.landings) this.lands(l, dt, on, out);
    return out;
  }
  /** never one in the other. One behind the other to the open end: a queue. Else a bump: both are awake, a breath, and both go to the open end, whoever slept first (or who has nobody on it): it rolls
   *  round the other meanwhile. On a landing no end is open: both lie down side by side, each on its own bed's side */
  private meet(on: number, out: HeadSaid[]) {
    const [a, b] = this.balls; if (a.air || b.air || a.k !== b.k || a.k >= a.row.path.length || a.glide || b.glide || a.hole !== null || b.hole !== null) return;
    const d = b.x - a.x; if (Math.abs(d) >= TWO.gap) return;
    const s = d < 0 ? -1 : 1, apart = TWO.gap - Math.abs(d) + 0.5, goes = (q: Ball, to: number) => !q.resting && (q.vx * to > 0 || (q.stun <= 0 && !q.edge && q.dir === to)), ag = goes(a, s), bg = goes(b, -s);
    // (who walked into whom goes back)
    if (ag === bg) { a.x -= s * apart / 2; b.x += s * apart / 2; } else if (ag) a.x -= s * apart; else b.x += s * apart;
    // (never into the wall at the closed end)
    if (!a.land) { const f = a.floor(), over = Math.max(...[a, b].map((q) => -a.shut - (q.x - f.x) * a.way)); if (over > 0) for (const q of [a, b]) q.x += a.way * over; }
    if (a.land) {
      // (one in its bed already is a wall to the other)
      if (a.bed || b.bed) { const m = a.bed ? b : a, w: HeadEvent[] = []; if (!m.resting && !m.bumped) m.bumps(w); for (const what of w) out.push({ n: m.n, what }); return; }
      if (!ag && !bg) return; a.lies(); b.lies(); out.push({ n: ag ? 0 : 1, what: 'meet' }); return;
    }
    const front = a.way === s ? b : a, back = front === a ? b : a;
    if (!front.resting && front.dir === front.way && !front.bumped && !back.resting && back.dir === back.way && !back.bumped) { back.vx = 0; return; }
    if (!ag && !bg) return;
    this.bump(a, b, ag ? a : b, on, out);
  }
  /** the two of them have bumped on a floor with an open end */
  private bump(a: Ball, b: Ball, by: Ball, on: number, out: HeadSaid[]) {
    const s = b.x < a.x ? -1 : 1, front = a.way === s ? b : a, back = front === a ? b : a, knows = this.bumped; this.met = this.bumped = true;
    const first = a.asleep !== b.asleep ? (a.asleep ? a : b) : on === front.n ? back : front; a.meets(knows); b.meets(knows); out.push({ n: by.n, what: 'meet' });
    if (first !== front) { const x = front.x; front.glide = { to: x - a.way * TWO.gap, sleep: false }; back.glide = { to: x, sleep: false }; }
  }
  private lands(l: LandingNow, dt: number, on: number, out: HeadSaid[]) {
    const L = this.row.path[l.k].land!, here = this.balls.filter((q) => q.k === l.k && !q.air), y = this.yawns.get(l.k); l.yawn = y === undefined || l.open ? 0 : Math.max(0, Math.sin(Math.min(1, (this.t - y) / TWO.yawn) * Math.PI)); if (l.open) { l.eyes = [1, 1]; return; }
    const at = this.beds.get(l.k) ?? [NaN, NaN]; for (const q of this.balls) at[q.n] = q.k === l.k && q.bed ? (Number.isNaN(at[q.n]) ? this.t : at[q.n]) : NaN; this.beds.set(l.k, at);
    const breath = this.balls[0].breath, stay = this.stays(l), home = !Number.isNaN(at[0]) && !Number.isNaN(at[1]), up = [0, 1].map((n) => { const s = this.t - at[n] - breath; return L.eyes ? home || (s >= 0 && s <= stay) : !Number.isNaN(at[n]); });
    for (const n of [0, 1] as const) { if (L.eyes && up[n] && l.eyes[n] === 0) out.push({ n, what: 'eye' }); l.eyes[n] = L.eyes ? Math.max(0, Math.min(1, l.eyes[n] + (up[n] ? 7 : -7) * dt)) : 0; }
    // (BOTH HOME: that is it. He looks, both eyes open, he cannot breathe any more, and it opens as fast as every other landing: READ-1 had both in bed nine times, laughing, and he took them back)
    if ((up[0] && up[1]) || this.both.has(l.k)) {
      const since = this.both.get(l.k) ?? this.t; this.both.set(l.k, since);
      if (this.t - since >= TWO.opens) { l.open = true; for (const q of this.balls) q.leaves(q.n === on ? 0.5 : 0.25); out.push({ n: 0, what: 'opens' }); }
      return;
    }
    // (one eye has shut again, and the other is not open: the face yawns, the floor tips to the middle, and there they sleep, side by side)
    if (L.eyes && here.length === 2 && here.some((q) => q.bed && this.t - at[q.n] - breath > stay)) { l.misses++; this.yawns.set(l.k, this.t); for (const q of here) q.lies(); out.push({ n: 0, what: 'yawn' }); }
  }
  /** as he is put back on floor k: both lie on it, asleep (whoever was left behind too); on the first floor all is as it was */
  putBack(k: number) {
    if (!this.two) return; for (const l of this.landings) if (l.k >= k) { l.open = false; l.eyes = [0, 0]; this.both.delete(l.k); this.beds.delete(l.k); }
    for (const q of this.balls) { const f = this.row.path[k], x = f.land ? place(f.land, q.n) : f.x - f.way * (shutOf(f) - (q.n ? 0 : 1) * (TWO.gap + 8)); Object.assign(q, { k, x, y: f.y - HEAD.r, vx: 0, vy: 0, air: false, asleep: true, bed: false, glide: null, hole: null, friend: null, after: false, beside: null, asks: false, word: -1, stun: 0, bumped: false, kept: null, look: 0, edge: false, ended: false, dir: f.way }); }
  }
}
/** what is wrong with one, in words */
export function headFaults(h: HeadRow, floors: ReadonlyArray<{ x0: number; x1: number; y: number; thin?: number }>, vines: ReadonlyArray<{ x: number; top: number; bottom: number }> = []): string[] {
  const bad: string[] = [], on = (x: number, y: number) => floors.some((q) => Math.abs(q.y - y) < 1 && q.x0 <= x && q.x1 >= x);
  h.path.forEach((f, k) => {
    const name = `the head's floor ${k + 1} at x ${f.x}`, n = h.path[k + 1] ?? h.end;
    if (n.y - f.y < HEAD.floors) bad.push(`${name}: the next floor is ${n.y - f.y} px down: ${HEAD.floors} or more, for it, him, and a hop`);
    if (f.roll !== undefined && !(f.roll >= HEAD.rolls[0] && f.roll <= HEAD.rolls[1])) bad.push(`${name}: it rolls ${f.roll} px/s: ${HEAD.rolls[0]} to ${HEAD.rolls[1]}`);
    if (f.land) return;
    if (f.shut !== undefined && !(f.shut >= HEAD.near && f.shut <= HEAD.shut)) bad.push(`${name}: its closed end ${f.shut} px from the landing: ${HEAD.near} to ${HEAD.shut}`);
    for (let d = -shutOf(f) - 40; d <= HEAD.open - 10; d += 10) if (!on(f.x + f.way * d, f.y)) { bad.push(`${name}: no floor under it at x ${f.x + f.way * d}: from ${shutOf(f) + 40} px on its closed side to ${HEAD.open - 10} on its open one`); break; }
    if (on(f.x + f.way * (HEAD.open + HEAD.past), f.y)) bad.push(`${name}: its open end is not open at x ${f.x + f.way * (HEAD.open + HEAD.past)}`);
    if (Math.abs(n.x - (f.x + f.way * (HEAD.open + HEAD.past))) > 30) bad.push(`${name}: it drops at x ${f.x + f.way * HEAD.open} and the next landing is at ${n.x}: ${HEAD.past} px on, within 30`);
    if (f.bar !== undefined && !(f.bar >= 120 && f.bar <= HEAD.open - 60)) bad.push(`${name}: its bar hangs ${f.bar} px along: 120 to ${HEAD.open - 60}, time to see it and to land`);
  });
  if (h.roll !== undefined && !(h.roll >= HEAD.rolls[0] && h.roll <= HEAD.rolls[1])) bad.push(`the head rolls ${h.roll} px/s: ${HEAD.rolls[0]} to ${HEAD.rolls[1]}`);
  const wall = (k: number, s: 1 | -1, x: number) => { const f = h.path[k], o = h.path[k - 1], from = !o ? f.y - TWO.wall : o.way === s ? o.y - TWO.wall : o.y + HEAD.slab; return floors.some((w) => (w.thin ?? 0) >= TWO.wall && w.y <= from && w.y + w.thin! >= f.y && (s < 0 ? w.x1 >= x - 130 && w.x1 <= x - HEAD.r : w.x0 <= x + 130 && w.x0 >= x + HEAD.r)); };
  h.path.forEach((f, k) => {
    if (!f.land) return; const { beds: [p, q], rest } = f.land, name = `the landing, floor ${k + 1}`, lo = Math.min(p, q), hi = Math.max(p, q), n = h.path[k + 1] ?? h.end, mid = Math.abs(f.x - rest) < 1;
    if (!h.second) bad.push(`${name}: it wants two heads, and there is one`);
    if (!(rest - lo >= TWO.side + TWO.free && hi - rest >= TWO.side + TWO.free)) bad.push(`${name}: its beds at ${p} and ${q}, its middle at ${rest}: ${TWO.side + TWO.free} px or more from the middle to a bed`);
    if (!mid && [lo, hi, rest - TWO.side, rest + TWO.side].some((x) => Math.abs(x - f.x) < TWO.free)) bad.push(`${name}: they come down at ${f.x}: in its middle, or ${TWO.free} px from each bed and from where they lie`);
    for (let x = lo - 80; x <= hi + 80; x += 10) if (Math.abs(x - rest) > TWO.hole / 2 && !on(x, f.y)) { bad.push(`${name}: no floor at x ${x}`); break; }
    // (nobody walks off it past a bed: the heads would be over him, and no way back up)
    //  (up to the floor over it; and on the side that one opens to, higher than he leaps from there)
    for (const [s, x] of [[-1, lo], [1, hi]] as const) if (!wall(k, s, x)) bad.push(`${name}: no wall beside its bed at ${x}, up to the floor over it`);
    if (on(rest, f.y)) bad.push(`${name}: no hole in the floor at ${rest}, ${TWO.hole} px wide`);
    if (Math.abs(n.x - rest) > 30) bad.push(`${name}: it opens at ${rest}, and the next floor's landing is at ${n.x}`);
  });
  if (h.second) {
    const s = h.second, f = h.path[s.k]; if (!f || f.land || !(s.at >= -shutOf(f) && s.at <= HEAD.open - 60 && Math.abs(s.at) >= TWO.free)) bad.push(`the second head: on floor ${s.k + 1}, ${s.at} px along: a floor of the path, ${-HEAD.shut} to ${HEAD.open - 60}, and ${TWO.free} or more from where the first comes down`);
    if (!h.homes || !(Math.min(...h.homes) <= h.end.x - TWO.gap && Math.max(...h.homes) >= h.end.x + TWO.gap)) bad.push(`the two heads' homes: one on either side of where they come down (x ${h.end.x}), ${TWO.gap} px or more from it`);
    if (h.homes && h.homes.some((x) => !on(x - HEAD.r, h.end.y) || !on(x + HEAD.r, h.end.y))) bad.push('the two heads\' homes: no floor under one');
    // (who has forgotten one climbs back for it: up everywhere they can come down)
    h.path.forEach((f, k) => { if (k && !f.land && !wall(k, -f.way as 1 | -1, f.x - f.way * shutOf(f))) bad.push(`the head's floor ${k + 1}: no wall at its closed end (x ${f.x - f.way * shutOf(f)}), up to the floor over it: he would walk off it, past the way back`); if (f.land) return; const n = h.path[k + 1] ?? h.end, x = f.x + f.way * HEAD.open; if (!vines.some((v) => Math.abs(v.x - x) < 80 && v.top <= f.y && v.bottom >= n.y - 60)) bad.push(`the head's floor ${k + 1}: no vine under its open end (x ${x}), from y ${f.y} to ${n.y}`); });
  }
  if (!on(h.end.x, h.end.y)) bad.push(`the head's end at x ${h.end.x}: no floor at y ${h.end.y}`);
  return bad;
}
