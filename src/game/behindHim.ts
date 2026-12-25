/**
 * behindHim — THE ONE BEHIND HIM (World 9; ENG-W5D, out of copyHand.ts, ENG-W7DIG's): his path is kept step by step, and something goes along it a set time later, hop for hop. It never aims:
 * all it knows is where he was. Here it is a spark that burns along the thread he pays out from the last knot he tied:
 *   tied   he stands at a knot: no thread is out, nothing comes. It begins when he goes
 *   rests  he stands on ANY knot, an old one too: it waits where it is, as long as he likes. That is the breath he thinks in; it goes on when he does
 *   out    the thread lies where he went, `late` s of it between them: what lies there is where it will go, and how soon
 *   zing   it has him: the thread is burnt back to the knot, and so is he (the piece sets him back). No heart
 *   holds  at a RING he pushes against he takes hold with both hands, and as long as he does it comes slower and smaller, and what burns burns slower with it. He lets go, and it runs again
 *   stays  at the LAST ring he holds on till it is there: it does not have him. It stands beside him, as he stands, he turns and looks, and the way out opens; from then on it goes with him
 * What he only passes stays as it was; what IT passes it lights (`lanterns`), and a gate stands open while all its lanterns burn: he here, it there.
 * The clock is the game's: a pause holds it. Pure of drawing and of sound (pieces/behindHimPiece.ts does both); names no level.
 */
export interface Was { t: number; x: number; y: number; f: 1 | -1; air: boolean; climb: boolean }
/** where he was, step by step, for as long back as anyone asks (`keeps`, s) */
export class HisPath {
  readonly log: Was[] = [];
  constructor(private readonly keeps: number) {}
  add(w: Was) {
    this.log.push(w);
    while (this.log.length > 2 && this.log[1].t < w.t - this.keeps - 0.2) this.log.shift();
  }
  /** where he was at t: the last step not after it, or the first there is */
  at(t: number): Was { const L = this.log; let i = 0; while (i + 1 < L.length && L[i + 1].t <= t) i++; return L[i]; }
}

export const BEHIND = {
  /** it goes where he went this much later (s): a breath. THE SAME ON EASY: where they meet on his way back from a dead end is half a breath of way from its end, and a level is laid for that
   *  (at 2 s on Easy they met in the shaft, and no hand got by) */
  late: 1.5,
  /** he has left the knot once he is this far from it (px) */
  lets: 34,
  /** the middle of it over the path, and how big it is to touch (px): it takes his body, never a hair */
  up: 20, r: 7,
  /** his body, for it: half across, from over his feet to under his head (px) */
  half: 13, halfEasy: 8, foot: 6, head: 50,
  /** a lantern is passed this near (px, across and up or down, from the spark's middle and from his) */
  near: 30, tall: 46,
  /** a lantern burns this long (s) */
  burns: 4, burnsEasy: 6,
  /** he ties a knot this near (px) */
  ties: 26,
  /** a gate is this thick, and goes up or down in this long (px, s); what burns back takes this long, and he with it (s) */
  gate: 20, moves: 0.22, burnt: 0.5,
  /** he holds a ring this near (px); meanwhile it goes at this share of its pace; at the last one it stops this near him, in the air of his last hop or on the ground (px) */
  holds: 16, slows: 0.4, stops: 54,
  /** it stands beside him: its last hop, then he turns and looks, then the way out opens (s, from when it stopped) */
  hop: 0.5, turns: 1.1, opens: 3,
  /** a knot that is kind (`eases`): after so many catches from it, it comes at this share of its pace, once; the lanterns burn as much longer */
  kind: 0.5,
  /** he comes this near a cold lantern on its storey (px across, up or down): a glint runs from it to its gate, once, this long (s) */
  sees: 210, seesUp: 130, glint: 0.8,
} as const;

/** what a level lays: its knots in the order he comes to them, its lanterns (the flame's middle), its gates (x its middle; `by` which lanterns, by their place in the list) */
export interface BehindRow {
  knots: ReadonlyArray<{ x: number; floor: number; /** after so many catches from here it comes slower, once */ eases?: number }>;
  lanterns: ReadonlyArray<{ x: number; y: number; /** burns so long (s) */ burns?: number; /** touched this near, across (px): one that hangs high is wider, for a hop is not aimed */ near?: number; /** once it has burned it stays lit, a catch or not */ keeps?: true }>;
  gates: ReadonlyArray<{ x: number; top: number; floor: number; by: readonly number[]; /** the way out: it opens once it stands beside him */ out?: true }>;
  /** the rings: where he stands to hold it, and the way he pushes; `last`: there it stays with him */
  rings?: ReadonlyArray<{ x: number; floor: number; side: 1 | -1; last?: true }>;
}
export interface BehindHim { x: number; y: number; facing: 1 | -1; grounded: boolean; climbing: boolean; /** the way his thumb pushes */ steer?: -1 | 0 | 1 }
export type BehindEvent = { what: 'ties'; knot: number } | { what: 'comes' } | { what: 'hops' } | { what: 'passes'; lantern: number } | { what: 'lights'; lantern: number } | { what: 'dark'; lantern: number } | { what: 'zing'; x: number; y: number } | { what: 'holds' } | { what: 'letsGo' } | { what: 'stays' } | { what: 'glints'; lantern: number } | { what: 'rests' };

export class Behind {
  t = 0;
  private path: HisPath;
  /** the knot he is on or came from; -1 before the first */
  knot = -1;
  /** the time of the way, which stands still while he rests on a knot (s); since when on it the thread is out; null: he stands at the knot */
  private way = 0;
  private since: number | null = null;
  /** he rests on a knot, and it waits */
  rests = false;
  private lastX = 0;
  /** catches from this knot, in a row; it comes slower this time */
  private caught = 0;
  slow = false;
  /** each lantern's glint has run */
  private readonly seen: boolean[];
  /** where it is now, or null: not yet on its way */
  it: Was | null = null;
  /** how long each lantern still burns (s) */
  readonly lit: number[];
  private readonly by: boolean[];
  /** the ring he holds now, or -1 */
  ring = -1;
  /** it stands beside him: since when (s) */
  stood = 0;
  /** he holds a ring now; how much later than its breath it is for that (s); it has stopped, and stays */
  held = false;
  private more = 0;
  stays = false;
  readonly count = { zings: 0, lit: 0, passed: 0, hops: 0 };

  constructor(readonly row: BehindRow, readonly late: number, private readonly burns: number, private readonly half: number = BEHIND.half) {
    this.path = new HisPath(this.keeps);
    this.seen = row.lanterns.map(() => false);
    this.lit = row.lanterns.map(() => 0);
    this.by = row.lanterns.map(() => false);
  }
  /** how far back his path is kept (s): a breath, and what it falls behind while it comes slower */
  private get keeps() { return this.late + (this.slow ? 40 : this.row.rings ? 12 : 0); }
  /** the thread that is out, from it to him, in the order he went; empty while he stands at a knot */
  get thread(): readonly Was[] { return this.since === null ? [] : this.path.log.filter((w) => !this.it || w.t >= this.it.t); }
  /** it is not out yet: how far through its breath the knot is (0..1); 0 while he stands there, or once it has gone */
  get coming() { return this.since === null || this.it ? 0 : Math.min(1, (this.way - this.since) / this.late); }
  /** the knot he comes back to */
  get home() { return this.row.knots[Math.max(0, this.knot)]; }
  open(gate: number) { const g = this.row.gates[gate]; return g.out ? this.stays && this.stood >= BEHIND.opens : this.row.gates[gate].by.every((k) => this.lit[k] > 0); }
  /** how much of its burning is left (0..1) */
  left(lantern: number) { return this.lit[lantern] / this.burnsFor(lantern); }
  private burnsFor(k: number) { return (this.row.lanterns[k].burns ?? this.burns) / (this.slow ? BEHIND.kind : 1); }
  /** the thread is burnt back: nothing is out, nothing burns, and he is at the knot */
  back() { this.since = null; this.it = null; this.rests = false; this.row.lanterns.forEach((l, k) => { if (!l.keeps || !this.lit[k]) this.lit[k] = 0; }); this.by.fill(false); this.held = false; this.ring = -1; this.more = 0; this.path = new HisPath(this.keeps); }

  step(dt: number, him: BehindHim): BehindEvent[] {
    const out: BehindEvent[] = [], R = this.row, B = BEHIND;
    this.t += dt;
    if (this.stays) { this.stood += dt; return out; }
    for (let k = 0; k < this.lit.length; k++) if (this.lit[k] > 0 && !R.lanterns[k].keeps && (this.lit[k] = Math.max(0, this.lit[k] - dt * (this.held ? B.slows : 1))) === 0) out.push({ what: 'dark', lantern: k });
    // A KNOT FURTHER ON, tied as he comes by it, on foot or in a hop: the thread behind it is let go, and what came along it goes out
    const next = R.knots.findIndex((q, k) => k > this.knot && Math.abs(him.x - q.x) < B.ties && him.y <= q.floor + 12 && him.y > q.floor - 110);
    if (next >= 0) { this.knot = next; this.caught = 0; this.slow = false; this.back(); out.push({ what: 'ties', knot: this.knot }); }
    if (this.knot < 0) return out;
    // (a cold lantern he comes near for the first time, his feet on the ground and the picture open: a glint runs from it to what it works)
    R.lanterns.forEach((l, k) => { if (!this.seen[k] && him.grounded && this.t > 0.8 && Math.abs(him.x - l.x) < B.sees && Math.abs(him.y - 28 - l.y) < B.seesUp) { this.seen[k] = true; if (this.lit[k] <= 0) out.push({ what: 'glints', lantern: k }); } });
    const K = this.home, stands = him.grounded && Math.abs(him.x - this.lastX) < 0.5;
    this.lastX = him.x;
    if (this.since === null) {
      if (Math.hypot(him.x - K.x, him.y - K.floor) <= B.lets) return out;
      this.since = this.way + dt;
      this.path.add({ t: this.way, x: K.x, y: K.floor, f: him.facing, air: false, climb: false });
    }
    // HE RESTS ON A KNOT, any knot: it waits
    const rests = stands && R.knots.some((q) => Math.abs(him.x - q.x) < B.ties && Math.abs(him.y - q.floor) < 12);
    if (rests && !this.rests) out.push({ what: 'rests' });
    this.rests = rests;
    if (rests) return out;
    this.way += dt;
    this.path.add({ t: this.way, x: him.x, y: him.y, f: him.facing, air: !him.grounded && !him.climbing, climb: him.climbing });
    // (a lantern he passes himself: nothing, but it swings)
    R.lanterns.forEach((l, k) => {
      const by = Math.abs(him.x - l.x) < (l.near ?? B.near) && Math.abs(him.y - 28 - l.y) < B.tall;
      if (by && !this.by[k]) { this.count.passed++; out.push({ what: 'passes', lantern: k }); }
      this.by[k] = by;
    });
    // A RING: he holds on, and it comes slower
    const ring = him.grounded ? (R.rings ?? []).findIndex((L) => Math.abs(him.x - L.x) < B.holds && Math.abs(him.y - L.floor) < 12 && him.steer === L.side) : -1, held = ring >= 0;
    if (held !== this.held) { this.held = held; out.push({ what: held ? 'holds' : 'letsGo' }); }
    this.ring = ring;
    if (held) this.more += dt * (1 - B.slows);
    else if (this.slow && this.way - this.late > this.since) this.more += dt * (1 - B.kind);
    const at = this.way - this.late - this.more;
    if (at < this.since - 1e-6) return out;
    const was = this.it, it = this.path.at(at + 1e-6);
    this.it = it;
    if (!was) out.push({ what: 'comes' });
    if (it.air && !was?.air) { this.count.hops++; out.push({ what: 'hops' }); }
    R.lanterns.forEach((l, k) => {
      if (Math.abs(it.x - l.x) >= (l.near ?? B.near) || Math.abs(it.y - B.up - l.y) >= B.tall) return;
      if (this.lit[k] <= 0) { this.count.lit++; out.push({ what: 'lights', lantern: k }); }
      this.lit[k] = this.burnsFor(k);
    });
    if (held && R.rings![ring].last && Math.abs(it.x - him.x) < B.stops) { this.stays = true; out.push({ what: 'stays' }); return out; }
    const y = it.y - B.up;
    if (Math.abs(it.x - him.x) < this.half + B.r && y + B.r > him.y - B.head && y - B.r < him.y - B.foot) {
      this.count.zings++;
      out.push({ what: 'zing', x: it.x, y });
      // (a kind knot: so many catches, and the next time it comes slower; that once)
      if (this.slow) { this.slow = false; this.caught = 0; } else if (K.eases && ++this.caught >= K.eases) this.slow = true;
    }
    return out;
  }
}

/** what is wrong with a row, in words: a knot to start from; lanterns he can pass; a gate over WALL_H tall whose lanterns there are */
export function behindFaults(r: BehindRow): string[] {
  const bad: string[] = [];
  if (!r.knots.length) bad.push('no knot to begin at');
  r.lanterns.forEach((l, k) => { if (r.knots.some((q) => Math.abs(q.x - l.x) < BEHIND.near + BEHIND.lets && Math.abs(q.floor - 28 - l.y) < BEHIND.tall)) bad.push(`lantern ${k} hangs at a knot: what comes begins there and would light it for nothing`); });
  r.gates.forEach((g, k) => {
    if (g.floor - g.top < 60) bad.push(`gate ${k} is ${g.floor - g.top} px tall, no wall`);
    if ((!g.by.length && !g.out) || g.by.some((n) => !r.lanterns[n])) bad.push(`gate ${k}: no such lantern (${g.by.join(', ')})`);
  });
  // (it comes along the thread at the last ring: there must be some way of it to come)
  for (const l of r.rings ?? []) if (l.last && r.knots.some((q) => Math.abs(q.floor - l.floor) < 60 && Math.abs(q.x - l.x) < 100)) bad.push('the last ring hangs too near the knot before it');
  if (r.gates.some((g) => g.out) && !r.rings?.some((l) => l.last)) bad.push('a way out that opens at the last ring, and there is none');
  return bad;
}
