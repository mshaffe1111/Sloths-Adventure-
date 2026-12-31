/**
 * behindHim — THE ONE BEHIND HIM (World 9; ENG-W5D, out of copyHand.ts, ENG-W7DIG's): his path is kept step by step, and something goes along it a set time later, hop for hop. It never aims:
 * all it knows is where he was. Here it is a spark that burns along the thread he pays out from the last knot he tied:
 *   tied   he stands at a knot: no thread is out, nothing comes. It begins when he goes. A storey is his as soon as he stands on it, wherever its knot is: he may catch his breath there, and
 *          nothing comes till he has come by the knot. Gone about without it, a small light goes from him to it: there it begins (but for the first knot of all, and one behind a gate: those he has to come to)
 *   rests  he stands on ANY knot, an old one too: it waits where it is, as long as he likes. That is the breath he thinks in; it goes on when he does
 *   out    the thread lies where he went, `late` s of it between them: what lies there is where it will go, and how soon
 *   zing   it has him: the thread is burnt back to the knot, and so is he (the piece sets him back). No heart
 *   holds  at a RING he pushes against he takes hold with both hands, and as long as he does it comes slower and smaller, and what burns burns slower with it. He lets go, and it runs again
 *   stays  at the LAST ring he holds on till it is there: it does not have him. It stands beside him, as he stands, he turns and looks, and the way out opens; from then on it goes with him
 *   throws it comes down on one end of a SEESAW as he did, and he stands on the other: up he goes, higher than he can hop (`boards`)
 *   wicks  a lantern with more than one burns when it has been by as often: he runs rounds, and it after him (`wicks`)
 *   bud    a lantern that is a bud: while it burns it is open, and carries him (`bud`)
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
  /** he stands on a knot's storey this far from it at the most (px) */
  storey: 520,
  /** a light that shows the way sets off so long after he is back at the knot (s) */
  guides: 0.7,
  /** the knot calls so long after he has gone off without it, and again every so often (s) */
  call: 1.6, again: 4, /** and who has touched its lanterns so often without it, or gone about so long (s), thinks of it himself, and again after so long (READ-2, 12-29: 40 s of hops under a dead lantern) */ wonders: { hops: 3, after: 10, again: 20 },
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
  /** HELPED (`helped`), at any knot, till he ties the next (it was some knots', and once: the lead, 12-28, no more than about three at one place without help): the lanterns burn so much longer (1 through this), and it reaches this share as far */
  kind: 0.5, meek: 0.4,
  /** AFTER A CATCH IT DOES NOT COME OUT WHILE HE IS STILL BY THE KNOT, whichever it is (the lead, 12-28: it had him again before he was off the spot, up to eight times on end); he stands there all the same, so long, and it does (s) */ stands: 2.4,
  /** IT DOES HIM NOTHING AS IT COMES OUT, so long (s): it may have to come though he is right there (`rest`), and he runs 28 px in a tenth of a second */ fresh: 0.6, /** ... nor as it gets up from where it sat, so long (s): he runs to hop over it as it sits there, and it ran at him in that very step (the lead, 12-29: seen 0.9 s before it can touch him) */ rises: 0.9,
  /** ... and after a catch not before he has been off the knot so long (s): from there he gets away, whatever he does first (the lead's law, 12-28) */ safe: 2.6, /** an open flower shelters him so long (s) */ flower: 2.5, /** a leap from it is as safe so long (s) */ leap: 0.7, /** ... and as he comes up through one from below, till he stands, and so long after he has left it (s) */ through: 0.15,
  /** (at any other knot:) once it has had him on this storey it stays so long by the lamp that opens his gate, twice so long from the second time on (s): the way is open, and he has time to see it */
  looks: 0.8,
  /** after so many catches from one knot a lamp that rides on its storey rides home, and stays there */
  tires: 1, /** after so many catches from one knot what he has lit stays lit, till he ties the next: he need not do it all again (the lead, 12-28) */ spares: 3, sparesEasy: 2,
  /** he comes this near a cold lantern on its storey (px across, up or down): a glint runs from it to its gate, once, this long (s) */
  sees: 210, seesUp: 130, glint: 0.8,
  /** one wick after the other: the next one takes no sooner than this (s); each burns so much longer than a lantern does, for the rounds take time */
  wick: 1.1, wicks: 2.2,
  /** a lamp that rides rests at each end for this share of a breath */
  rests: 0.4,
  /** A SHY KNOT: what comes out of it sits down right there, low, in his way back, and goes on only when he is over it and on its other side; or after so long (s) */
  waits: 45, /** and it lets nothing out while he is so near before it, or half as near behind it (px) */ room: 150,
  /** NOBODY STANDS AND WAITS FOR NOTHING (READ-2 and the lead, 12-28: he stood under the lantern, the right thing, for 50 s): he has shifted no more than `shifts` px for so long (s), and it comes out, however near he is. What sits before him gets up
   *  so long after that (s) if he stands at a dark lantern or has been by one; if not, it goes on sitting there, for him to find his way over it, and stirs every so often (s) */
  still: 1.5, /** (who rests on a knot: it lies down so far before him, px) */ lies: 48,
  /** IT NEVER RESTS LONGER THAN THREE SECONDS while there is way of his left for it (the lead, 12-28): it stays in its knot no longer than this (s), and where he stood long it stands so long (s). His way is left: a place of it that far from him (px) */
  rest: 2.8, dwells: 2, owes: (w: { x: number; y: number }, him: { x: number; y: number }, far: number) => Math.abs(w.x - him.x) > far || Math.abs(w.y - him.y) > 165, /* (two hops of his go 140 px up, a storey is 176) */
  shifts: 24, gets: 0.7, stirs: 2.5, /** and a lantern he stands still beside is as near as that, though he is so much further off (px) */ beside: 16,
  /** THE LAST ROOM, from the knot on the last ring's storey on: it wants to come to him, and can do him nothing. It stays so far before him till he holds (px); its pace: so much, and so much more for each px
   *  between them (px/s), at the most this; what grows as he holds, whole after so long, gone after so long (s) */
  soft: { sits: 88, least: 10, each: 0.5, most: 230, grows: 1.8, goes: 0.7 },
  /** he has let go of it so often, or not held it for so long (s): he is told, and again after so long (s); and a small light flies to a ring he does not find in this long, and stays there (s) */
  tells: { lets: 2, after: 14, again: 20 }, leads: 0.9, /** how high over the floor a ring hangs, and how far beyond where he stands (px) */ ring: { up: 80, on: 30 },
  /** a seesaw's ends: so wide each; from the floor to an end that is down (a step he walks up), and up (px); how fast it tips under him, and under what comes behind him (whole ways a second). Under him it was 5: he stood on the end that was up, it was still sinking as the other was struck, and nothing threw him (12-30) */
  seat: 78, /** he stands on one as far past its rim as on any floor's (px; the engine's own half of him), and it counts: READ-2, 12-29, stood there in plain sight and was not thrown */ rim: 12, low: 5, high: 80, tips: 12, slams: 16,
} as const;

/** what a level lays: its knots in the order he comes to them, its lanterns (the flame's middle), its gates (x its middle; `by` which lanterns, by their place in the list) */
export interface BehindRow {
  knots: ReadonlyArray<{ x: number; floor: number; /** what follows him from here is so much closer behind him (s); it never comes out at his heels */ nearer?: number; /** the first time, it sits down as it comes out, till he has gone over it (BEHIND.waits) */ shy?: true }>;
  lanterns: ReadonlyArray<{ x: number; y: number; /** burns so long (s) */ burns?: number; /** touched this near, across (px): one that hangs high is wider, for a hop is not aimed */ near?: number; /** and this near, up or down: one that a single hop beneath it is to reach */ reach?: number; /** once it has burned it stays lit, a catch or not */ keeps?: true; /** while it burns it holds his thread, as a knot does: there he is put back to, on its own storey */ holds?: { x: number; floor: number }; /** it burns when it has been passed so often */ wicks?: number; /** what lights it stays by it so much longer (s): the way to its gate is short */ looks?: number; /** it RIDES to and fro on a rail, from `x` to here, and is back after twice its breath: it hangs, when what follows him comes by, where it did not hang as he did. */ rides?: { x1: number }; /** a CORD across his way, not a lamp: what follows him burns it through, once and for good; touched only this near its middle, up or down (px). He hops over one, and so does it */ cord?: number; /** a bud: while it burns it is open and carries him, so wide (px), its top at `y` */ bud?: number }>;
  /** seesaws: the middle, the floor, from the middle to each end's own middle (px), and how high it throws him over that end as it lies (px) */
  boards?: ReadonlyArray<{ x: number; floor: number; half: number; throws: number }>;
  gates: ReadonlyArray<{ x: number; top: number; floor: number; by: readonly number[]; /** the way out: it opens once it stands beside him */ out?: true; /** it hangs open on cords, by their place in the list, and falls for good when one is burnt through */ falls?: readonly number[] }>;
  /** windows in the wall behind him, their middles (pieces/threadSights.ts) */
  sights?: ReadonlyArray<{ x: number; floor: number; /** he is higher up here: the cloth is so much nearer (1) */ near?: number }>;
  /** how much of the picture is on that cloth already: nothing at this knot, and so much more (0..1) with each further one */
  sewn?: { from: number; each: number };
  /** after so many catches in a row from this knot, and after every second one more, a small light goes this way once, so fast (px/s): no word, and it lights nothing */
  shows?: ReadonlyArray<{ knot: number; after: number; v: number; way: ReadonlyArray<readonly [number, number]> }>;
  /** the loose thread that lies there before he has it (px): he takes it up as he goes */
  lies?: { x0: number; x1: number; floor: number };
  /** the cloth before the way out, on which his whole way is sewn (pieces/threadCloth.ts): its middle */
  cloth?: { x: number; floor: number };
  /** the rings: where he stands to hold it, and the way he pushes; `last`: there it stays with him */
  rings?: ReadonlyArray<{ x: number; floor: number; side: 1 | -1; last?: true }>;
  /** in its paint: the tower's inside, and the whole view is painted (threadPaint.ts; ART-W6) */
  painted?: { x0: number; x1: number; top: number; foot: number };
}
export interface BehindHim { x: number; y: number; facing: 1 | -1; grounded: boolean; climbing: boolean; /** the way his thumb pushes */ steer?: -1 | 0 | 1 }
export type BehindEvent = { what: 'ties'; knot: number } | { what: 'comes' } | { what: 'hops' } | { what: 'passes'; lantern: number } | { what: 'dull'; lantern: number } | { what: 'waits' } | { what: 'stirs' } | { what: 'lights'; lantern: number } | { what: 'dark'; lantern: number } | { what: 'zing'; x: number; y: number } | { what: 'holds' } | { what: 'letsGo' } | { what: 'tells' } | { what: 'wonders' } | { what: 'stays' } | { what: 'glints'; lantern: number } | { what: 'rests' } | { what: 'wick'; lantern: number; burn: number } | { what: 'throws'; board: number } | { what: 'thuds'; board: number };

/** A SEESAW: whoever is on an end holds it down; what comes down on the other end while he stands on this one throws him */
export class Seesaw {
  /** -1: its left end is down; 1: its right */
  tilt = 1;
  private to = 1;
  private pace: number = BEHIND.tips;
  private was: -1 | 0 | 1 = 0;
  constructor(readonly row: NonNullable<BehindRow['boards']>[number]) {}
  /** the room begins again: it tips back to how it lay the first time (its right end down), or the hop that was right throws nobody (DIRECT-63, 12-30) */
  lies() { this.to = 1; this.pace = BEHIND.tips; this.was = 0; }
  /** where an end is: its middle, its top */
  seat(side: -1 | 1): { x: number; y: number } { const B = BEHIND, R = this.row; return { x: R.x + side * R.half, y: R.floor - B.low - (B.high - B.low) * (1 - side * this.tilt) / 2 }; }
  /** the end somebody stands on (his feet at x, y), as it is now or as it once was */
  on(x: number, y: number, then = false): -1 | 0 | 1 {
    for (const s of [-1, 1] as const) { const q = this.seat(s); const off = Math.abs(x - q.x) - BEHIND.seat / 2; if (off <= BEHIND.rim && (then ? y <= this.row.floor - BEHIND.low + 4 && y > this.row.floor - BEHIND.high - 6 : Math.abs(y - q.y) < (/* (past its rim his feet are to be on it: the floor beside it is as near) */ off > 4 ? 3 : 9))) return s; }
    return 0;
  }
  /** `his`: the end he stands on; `its`: the end it is on */
  step(dt: number, his: -1 | 0 | 1, its: -1 | 0 | 1): 'throws' | 'thuds' | null {
    const comes = its !== 0 && its !== this.was, throws = comes && his === -its && this.tilt * his > 0.6;
    this.was = its;
    if (comes) { this.to = its; this.pace = BEHIND.slams; } else if (his && !(its && its !== his)) { if (this.to !== his) this.pace = BEHIND.tips; this.to = his; }
    const d = this.to - this.tilt;
    this.tilt = Math.abs(d) <= this.pace * dt * 2 ? this.to : this.tilt + Math.sign(d) * this.pace * dt * 2;
    return throws ? 'throws' : comes ? 'thuds' : null;
  }
}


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
  /** the last room: it sits before him and waits; how far his holding on has grown (0..1); how often he has let go; since it is out, since he was told, since the light set off (s) */
  sits = false;
  grows = 0;
  private lets = 0;
  private softT = 0;
  private toldT = Infinity;
  private leadT = 0;
  /** the storey is his, and he has not come by its knot yet: nothing comes */
  afar = false;
  private stoodAt = 0;
  /** since he went off without it (s) */
  private calls = 0;
  /** ... how often he has touched a lantern for nothing since, and how long he has gone about so (s) */
  private nothing = 0;
  private lost = 0;
  /** catches from this knot in a row; a light that shows him the way round (`shows`), where it is */
  misses = 0;
  /** from this catch on at one knot he is helped: on Easy a catch sooner (the lead, 12-28: with a finger felt 0.17 s late everybody is to be through on Easy) */
  private get spares() { return this.half <= BEHIND.halfEasy ? BEHIND.sparesEasy : BEHIND.spares; }
  guide: { x: number; y: number } | null = null;
  private guided = NaN;
  private lastX = 0;
  /** it has him: one catch, however long, till the thread is burnt back */
  private has = false;
  /** HE IS HELPED: he was caught from this knot so often (`spares`). What he has lit stays lit and burns longer, and what follows him takes up less than half its room. It keeps its time and its pace: it came slower and later once, and two
   *  rooms, laid for a breath and no more, let nobody through that was helped so (24 hands of 24 under the shelf; 12-28) */
  helped = false;
  /** each riding lamp: when it came home for good, on the clock of `t` (s) */
  private readonly homes: number[];
  /** each lantern's glint has run */
  private readonly seen: boolean[];
  /** where it is now, or null: not yet on its way */
  it: Was | null = null;
  /** how long each lantern still burns (s) */
  readonly lit: number[];
  private readonly by: boolean[];
  /** each lantern's wicks: how long each still burns (s); when the last one took; it is by it now */
  readonly flames: number[][];
  private readonly took: number[];
  /** each lantern's wicks: when HE went by it so that it counts, in turn (s): a loop of thread on each, till what follows him lights it */
  readonly loops: number[][];
  private readonly looped: number[];
  /** it has stopped before him: since when (s), or -1; and the side he was on; it has done so from this knot */
  shyT = -1;
  private shySide = 0;
  private shyX = 0;
  private wasShy = false;
  /** how long it has kept it in (s) */
  private kept = 0;
  /** he stands about here, since so long (s); when he was last by a dark lantern, on the clock of the way */
  private stoodX = NaN;
  private stillT = 0;
  private lampAt = NaN;
  private readonly near: boolean[];
  readonly boards: readonly Seesaw[];
  /** all of his way up to now, what was burnt back left out */
  get came(): ReadonlyArray<{ x: number; y: number }> { return [...this.whole, ...this.bit]; }
  /** the way he has come, knot by knot: what was burnt back is not in it (threadPicture.ts); and since the last knot */
  readonly whole: Array<{ x: number; y: number }> = [];
  private bit: Array<{ x: number; y: number }> = [];
  /** the ring he holds now, or -1 */
  ring = -1;
  /** it stands beside him: since when (s) */
  stood = 0;
  /** he holds a ring now; how much later than its breath it is for that (s); it has stopped, and stays */
  held = false;
  private more = 0;
  /** how long he has rested on a knot (s); it has come nearer to him meanwhile than it goes behind him */
  private restT = 0;
  /** how long it has been out, and he off the knot (s) */
  private outT = 0;
  private offT = 0;
  /** an open flower shelters him, so much longer (s) */
  private budT = 0;
  private budOn = 0;
  private budK = -1;
  /** the open flower he comes up through in this hop */
  private rose = -1;
  /** the open flower that shelters him now, and how much of its shelter is left (1..0): its petals stand up round him, and what follows him stops at them (seen, not known: the lead, 12-28) */
  get flower(): { k: number; left: number } | null { return this.budK >= 0 && this.budOn > 0 && this.budOn < BEHIND.flower && this.budT > 0 ? { k: this.budK, left: 1 - this.budOn / BEHIND.flower } : null; }
  /** it does him nothing yet: it has only just come out, or he has just been put back (it is small and pale so long) */
  get tender(): boolean { return !!this.it && (this.outT < BEHIND.fresh || this.way - this.roseAt < BEHIND.rises || (this.misses > 0 && this.offT < BEHIND.safe)); }
  private closes = false;
  /** it looks into a lamp: so much longer (s) */
  private look = 0;
  stays = false;
  readonly count = { zings: 0, lit: 0, passed: 0, hops: 0, throws: 0 };

  constructor(readonly row: BehindRow, readonly late: number, private readonly burns: number, private readonly half: number = BEHIND.half) {
    this.path = new HisPath(this.keeps);
    this.homes = row.lanterns.map(() => Infinity);
    this.seen = row.lanterns.map(() => false);
    this.lit = row.lanterns.map(() => 0);
    this.by = row.lanterns.map(() => false);
    this.flames = row.lanterns.map(() => []);
    this.took = row.lanterns.map(() => -9);
    this.loops = row.lanterns.map(() => []);
    this.looped = row.lanterns.map(() => -9);
    this.near = row.lanterns.map(() => false);
    this.boards = (row.boards ?? []).map((b) => new Seesaw(b));
  }
  /** he is by a lantern that is still dark, or so much further off (px) */
  private byDark(him: BehindHim, more: number) { return this.row.lanterns.some((l, k) => this.lit[k] <= 0 && !l.wicks && !l.cord && Math.abs(him.y - 28 - l.y) < (l.reach ?? BEHIND.tall) && Math.abs(him.x - this.where(k)) < (l.near ?? BEHIND.near) + more); }
  /** how far back his path is kept (s): a breath, and what it falls behind while it comes slower */
  private get keeps() { return this.late + ((this.row.rings ? 12 : 2 * BEHIND.looks + 0.5) + (this.row.knots.some((k) => k.shy) ? 2 * BEHIND.waits : 0)); }
  /** the thread that is out, from it to him, in the order he went; empty while he stands at a knot */
  get thread(): readonly Was[] { return this.soft && this.it && this.since !== null ? [this.it, this.path.log[this.path.log.length - 1]] : this.since === null ? [] : this.path.log.filter((w) => !this.it || w.t >= this.it.t); }
  /** he is in the last room: it only wants to come to him */
  get soft(): boolean { const l = this.row.rings?.find((q) => q.last); return !!l && this.knot >= 0 && !this.afar && Math.abs(this.home.floor - l.floor) < 60; }
  /** it is not out yet: how far through its breath the knot is (0..1); 0 while he stands there, or once it has gone */
  get coming() { return this.since === null || this.it ? 0 : Math.min(1, (this.way - this.since) / this.late); }
  /** the knot he comes back to; or the storey of the last lantern that burns, where it holds his thread as well as a knot (`holds`) */
  get home(): BehindRow['knots'][number] { return this.rung ?? this.row.knots[Math.max(0, this.knot)]; }
  rung: { x: number; floor: number } | null = null;
  private climbs() {
    const from = this.row.knots[this.knot]?.floor ?? Infinity, to = this.row.knots[this.knot + 1]?.floor ?? -Infinity; let best: { x: number; floor: number } | null = null;
    this.row.lanterns.forEach((l, k) => { const h = l.holds; /* (not above one that has gone out, and that the same gate waits for: he would have to go down again to it, and stood up there for good) */ if (h && this.lit[k] > 0 && this.row.gates.every((g) => !g.by.includes(k) || g.by.every((n) => this.lit[n] > 0 || this.row.lanterns[n].y <= l.y)) && h.floor < from - 8 && h.floor > to && (!best || h.floor < best.floor)) best = h; });
    return best;
  }
  /** AN OPEN GATE NEVER SHUTS AGAIN, whatever he touches or lets go out (the lead, 12-29; READ-1 had the lamp lit and the gate open, went down to it, and it shut before them, seven times). Only one that hangs on cords falls */
  private readonly opened: boolean[] = [];
  open(gate: number) { if (this.opened[gate]) return true; const g = this.row.gates[gate]; if (g.falls?.some((k) => this.lit[k] > 0)) return false; return g.out ? this.stays && this.stood >= BEHIND.opens : this.row.gates[gate].by.every((k) => this.lit[k] > 0); }
  /** where a lantern hangs now (x), or a while from now (s) */
  where(k: number, later = 0): number {
    const l = this.row.lanterns[k], d = l.rides;
    if (!d) return l.x;
    const u = (Math.min(this.t + later, this.homes[k]) / this.late) % 2, go = (v: number) => { const q = Math.max(0, Math.min(1, (v - BEHIND.rests) / (1 - BEHIND.rests))); return q * q * (3 - 2 * q); }, at = u < 1 ? go(u) : 1 - go(u - 1);
    return l.x + (d.x1 - l.x) * at;
  }
  /** how much of its burning is left (0..1) */
  left(lantern: number) { return this.row.lanterns[lantern].cord ? 1 : this.lit[lantern] / this.burnsFor(lantern); }
  private burnsFor(k: number) { return this.row.lanterns[k].cord ? Infinity : (this.row.lanterns[k].burns ?? this.burns) / (this.helped ? BEHIND.kind : 1); }
  /** this one stays lit: a lesson's, or any he has lit once he was caught here so often (never one that lets a gate fall) */
  private spared(k: number) { return !!this.row.lanterns[k].keeps || this.row.gates.some((g, i) => this.opened[i] && g.by.includes(k)) || (this.misses > 0 && !this.row.gates.some((g) => g.falls?.includes(k))); }
  /** so much later than a breath it sets out (s); less than none: closer behind him (a longer start after a catch was tried: where he comes back by the knot it met him there, 12-28) */
  private get least() { return -(this.home?.nearer ?? 0); }
  /** the thread is burnt back: nothing is out, nothing burns, and he is at the knot */
  back() { for (const b of this.boards) if (b.row.floor === this.home?.floor) b.lies(); this.has = false; this.stillT = 0; this.lampAt = NaN; this.afar = false; this.since = null; this.it = null; this.rests = false; this.row.lanterns.forEach((_, k) => { if (!this.spared(k) || !this.lit[k]) this.lit[k] = 0; }); this.by.fill(false); this.near.fill(false); this.flames.forEach((f, k) => { if (!this.spared(k)) f.length = 0; }); this.bit = []; this.held = false; this.ring = -1; this.shyT = -1; this.roseAt = -Infinity; this.kept = 0; this.sits = false; this.grows = 0; this.leadT = 0; this.loops.forEach((q) => { q.length = 0; }); this.looped.fill(-9); this.look = 0; this.inT = 0; this.closes = false; this.more = this.least; this.path = new HisPath(this.keeps); }

  /** he touches a lantern before he has the thread: it answers, dully, and the light goes at once from it to the knot */
  private early(him: BehindHim, out: BehindEvent[]) {
    this.row.lanterns.forEach((l, k) => {
      const by = this.lit[k] <= 0 && Math.abs(him.x - this.where(k)) < (l.near ?? BEHIND.near) && Math.abs(him.y - 28 - l.y) < (l.reach ?? l.cord ?? BEHIND.tall);
      if (by && !this.by[k]) { out.push({ what: 'dull', lantern: k }); this.calls = BEHIND.call; this.nothing++; }
      this.by[k] = by;
    });
  }
  /** he goes about on a new storey and has not come by its knot: a light from him to it */
  private call(dt: number, him: BehindHim, out: BehindEvent[]) {
    const B = BEHIND, K = this.home;
    if (!this.calls && Math.abs(him.x - this.stoodAt) < 70) return;
    this.calls += dt; this.lost += dt;
    if (this.nothing >= B.wonders.hops || this.lost >= B.wonders.after) { this.nothing = 0; this.lost = B.wonders.after - B.wonders.again; out.push({ what: 'wonders' }); }
    const u = ((this.calls - B.call) % B.again) * 1.3;
    if (this.calls < B.call || u > 1) { this.guide = null; return; }
    const s = u * u * (3 - 2 * u);
    this.guide = { x: him.x + (K.x - him.x) * s, y: him.y - 40 + (K.floor - 26 - him.y + 40) * s - Math.sin(Math.PI * s) * 34 };
  }
  /** a small light to the ring he does not find: at the last one once he has let go of it twice, at any other after the second catch; it stays there till he holds */
  private lead(dt: number, him: BehindHim, out: BehindEvent[]) {
    const B = BEHIND, l = this.held ? undefined : this.row.rings?.find((q) => (q.last ? this.lets >= B.tells.lets : this.misses >= B.tells.lets) && Math.abs(him.y - q.floor) < 130 && Math.abs(him.x - q.x) < 320);
    if (!l) { if (this.leadT) this.guide = null; this.leadT = 0; } else {
      this.leadT += dt;
      const u = Math.min(1, this.leadT / B.leads), s = u * u * (3 - 2 * u), x = l.x + l.side * B.ring.on, y = l.floor - B.ring.up;
      this.guide = { x: him.x + (x - him.x) * s, y: him.y - 40 + (y - him.y + 40) * s - Math.sin(Math.PI * s) * 30 - (u < 1 ? 0 : 3 * Math.sin((this.leadT - B.leads) * 5)) };
    }
    if (!this.soft) return;
    // (and he is told, once, and once more a good while later)
    this.toldT += dt;
    if ((this.lets >= B.tells.lets || this.softT > B.tells.after) && !this.held && this.toldT > B.tells.again) { this.toldT = 0; out.push({ what: 'tells' }); }
  }
  /** THE LAST ROOM: it comes out of the knot as ever, and then not along his way but straight to him, slower the nearer; he holds, and it comes all the way; else it sits down before him */
  private softly(dt: number, him: BehindHim, out: BehindEvent[]): BehindEvent[] {
    const S = BEHIND.soft, K = this.home, last = this.held && !!this.row.rings![this.ring].last;
    this.grows = last && this.it ? Math.min(1, this.grows + dt / S.grows) : Math.max(0, this.grows - dt / S.goes);
    if (!this.it) { if (this.way - this.since! < this.late) return out; this.it = { t: this.way, x: K.x, y: K.floor, f: 1, air: false, climb: false }; out.push({ what: 'comes' }); }
    this.softT += dt;
    const it = this.it, off = him.x - it.x, far = Math.abs(off), here = Math.abs(him.y - K.floor) < 130, to = last ? BEHIND.stops - 10 : S.sits, left = far - to;
    // (he has let go: back it goes to where it sat, as far as its knot)
    const v = !here ? 0 : left > 0 ? Math.min(S.most, S.least + S.each * left) : -Math.min(90, -left * 4), step = Math.min(Math.abs(v) * dt, Math.abs(left)) * Math.sign(v) * (Math.sign(off) || 1);
    // (never back behind the stone of its knot: it is to be seen)
    const side = Math.sign(this.row.rings!.find((q) => q.last)!.x - K.x), x = side * (it.x + step - K.x) < 14 && v < 0 ? it.x : it.x + step;
    this.it = { ...it, t: this.way, x, f: off < 0 ? -1 : 1 };
    const sits = !last && Math.abs(step) < 0.6;
    if (sits && !this.sits) out.push({ what: 'waits' });
    this.sits = sits;
    if (last && Math.abs(this.it.x - him.x) < BEHIND.stops) { this.stays = true; this.sits = false; out.push({ what: 'stays' }); }
    return out;
  }
  /** it has sat before him long enough: he has been by a lantern, or stands at a dark one (one he can touch from where he stands: under one that hangs high he has not done what it takes yet) */
  private roseAt = -Infinity;
  private rises() { this.shyT = -1; this.roseAt = this.way; }
  private getsUp(him: BehindHim) { const B = BEHIND; return this.shyT > B.waits || ((this.lampAt > 0 || this.byDark(him, B.beside)) && (this.shyT > B.rest || (this.shyT > B.gets && this.stillT > B.still))); }
  /** he rests on a knot, and it goes on along his way, though he goes none: no nearer to him than it does him nothing as he sets out again */
  private nears(dt: number, him: BehindHim) {
    if ((this.restT < BEHIND.still && this.lay.t < BEHIND.rest - 0.1) || this.shyT >= 0) return;
    const now = this.way - this.late - this.more; let last = -Infinity, owed = false;
    // (to the first place after the last that is left: not in the top of a hop)
    for (const w of this.path.log) { const o = BEHIND.owes(w, him, BEHIND.lies); if (o || owed) last = w.t; owed = o; }
    this.more -= Math.max(0, Math.min(dt, last - now));
  }
  /** it is not out yet, and there is way of his for it to go: so long (s) */
  private inT = 0;
  private staysIn(dt: number, him: BehindHim): boolean {
    this.inT = this.path.log.some((w) => BEHIND.owes(w, him, 60)) ? this.inT + dt : 0;
    if (this.inT < BEHIND.rest) return true;
    // (as he went from there last, before he was at the lantern: not first to where he had been before that, and into him)
    const K = this.home; let t = this.since!;
    if (this.kept > 0) for (const w of this.path.log) if (w.t > t && !(w.t >= this.lampAt) && w.t < this.way - this.late && Math.abs(w.x - K.x) < BEHIND.ties && Math.abs(w.y - K.floor) < 12) t = w.t;
    this.more = this.way - this.late - t; return false;
  }
  /** where it lies, and how long already (s) */
  private lay = { x: NaN, y: NaN, t: 0 };
  /** WHERE HE STOOD LONG, IT STANDS A MOMENT: the rest of it is left out, once he has gone on from there (it stood as long as he had, and he far away by then; the lead's law of 12-28) */
  private skims() {
    const at = this.way - this.late - this.more, log = this.path.log, from = this.path.at(at + 1e-6), most = Math.max(0, Math.min(BEHIND.dwells, BEHIND.rest - this.lay.t)) * (this.held ? BEHIND.slows : 1);
    let k = log.findIndex((w) => w.t > at); if (k < 0) return; let t = at;
    for (; k < log.length && Math.hypot(log[k].x - from.x, log[k].y - from.y) < 3; k++) t = log[k].t;
    if (k < log.length && t - at > most) this.more -= t - at - most;
  }
  /** the light that shows him the way, once */
  private shows(dt: number) {
    const q = this.row.shows?.find((s) => s.knot === this.knot);
    if (!q || Number.isNaN(this.guided)) { if (!this.afar) this.guide = null; return; }
    if ((this.guided += dt) < 0) return;
    let left = this.guided * q.v;
    for (let i = 0; i + 1 < q.way.length; i++) {
      const [a, b] = [q.way[i], q.way[i + 1]], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (left <= d) { this.guide = { x: a[0] + ((b[0] - a[0]) * left) / d, y: a[1] + ((b[1] - a[1]) * left) / d }; return; }
      left -= d;
    }
    this.guided = NaN; this.guide = null;
  }
  step(dt: number, him: BehindHim): BehindEvent[] {
    const out: BehindEvent[] = [], R = this.row, B = BEHIND;
    this.t += dt;
    if (this.stays) { this.stood += dt; return out; }
    for (let k = 0; k < this.lit.length; k++) if (this.lit[k] > 0 && !this.spared(k) && (this.lit[k] = Math.max(0, this.lit[k] - dt * (this.held ? B.slows : 1))) === 0) out.push({ what: 'dark', lantern: k });
    const fades = dt * (this.held ? B.slows : 1);
    this.flames.forEach((f, k) => { if (this.lit[k] <= 0) while (f.length && f[0] <= fades) f.shift(); for (let i = 0; i < f.length; i++) f[i] = this.lit[k] > 0 ? this.lit[k] : this.spared(k) ? f[i] : f[i] - fades; if (this.lit[k] <= 0 && f.length >= (R.lanterns[k].wicks ?? 9)) f.length = 0; });
    // A KNOT FURTHER ON, tied as he comes by it, on foot or in a hop: the thread behind it is let go, and what came along it goes out
    const near = (q: { x: number; floor: number }) => Math.abs(him.x - q.x) < B.ties && him.y <= q.floor + 12 && him.y > q.floor - 110;
    const next = R.knots.findIndex((q, k) => k > this.knot && (near(q) || (k > 0 && him.grounded && q.floor !== R.knots[this.knot]?.floor && Math.abs(him.y - q.floor) < 4 && Math.abs(him.x - q.x) < B.storey && !R.gates.some((g) => g.floor === q.floor && (g.x - him.x) * (g.x - q.x) < 0))));
    if (next >= 0) { this.knot = next; this.rung = null; this.helped = false; this.misses = 0; this.wasShy = false; this.whole.push(...this.bit); this.back(); this.afar = !near(R.knots[next]); this.stoodAt = him.x; this.calls = this.nothing = this.lost = 0; out.push({ what: 'ties', knot: this.knot }); }
    // HE HAS FALLEN BACK before he came by the knot up there: nothing followed him up, and nothing would come down to him. The storey he stands on is his again, and its knot (the lead, 12-28: he hopped under dead buds for good)
    if (this.afar && him.grounded) for (let k = this.knot - 1; k >= 0; k--) {
      const q = R.knots[k];
      if (q.floor <= this.home.floor + 60 || him.y > q.floor + 12 || him.y <= q.floor - 110 || Math.abs(him.x - q.x) >= B.storey || R.gates.some((g) => g.floor === q.floor && (g.x - him.x) * (g.x - q.x) < 0)) continue;
      this.knot = k; this.rung = null; this.helped = false; this.misses = 0; this.wasShy = false; this.back(); this.afar = !near(q); this.stoodAt = him.x; this.calls = this.nothing = this.lost = 0; break;
    }
    if (this.knot < 0) return out;
    this.shows(dt);
    // (a cold lantern he comes near for the first time, his feet on the ground and the picture open: a glint runs from it to what it works)
    R.lanterns.forEach((l, k) => { if (!this.seen[k] && him.grounded && this.t > 0.8 && Math.abs(him.x - this.where(k)) < B.sees && Math.abs(him.y - 28 - l.y) < B.seesUp) { this.seen[k] = true; if (this.lit[k] <= 0) out.push({ what: 'glints', lantern: k }); } });
    const K = this.home, stands = him.grounded && Math.abs(him.x - this.lastX) < 0.5;
    this.lastX = him.x;
    if (this.since === null) {
      // (he is at the knot, and the seesaw goes on moving)
      this.boards.forEach((b) => b.step(dt, him.grounded ? b.on(him.x, him.y) : 0, 0));
      if (this.afar) { if (near(K)) { this.afar = false; this.guide = null; } else { this.early(him, out); this.call(dt, him, out); } return out; }
      if (Math.hypot(him.x - K.x, him.y - K.floor) <= B.lets) return out;
      this.since = this.way + dt; this.offT = 0;
      this.path.add({ t: this.way, x: K.x, y: K.floor, f: him.facing, air: false, climb: false });
    }
    this.offT += dt;
    // (on a flower that stands open, and in his leap from it; for a while only: what follows him lights it again and again, and he would be safe there for good, and nothing ever happen)
    if (him.grounded) {
      this.budK = R.lanterns.findIndex((l, k) => l.bud && this.lit[k] > 0 && Math.abs(him.x - l.x) < l.bud / 2 + 14 && Math.abs(him.y - l.y) < 6); const on = this.budK >= 0;
      this.budOn = on ? this.budOn + dt : 0; this.budT = on && this.budOn < B.flower ? B.leap : 0;
      this.rose = -1;
    } else {
      // (and up through one from below: its petals are between him and what stands on them, till he has landed. He hopped into it out of plain sight, again and again, a hand 0.23 s late 24 times on end; the lead, 12-30)
      const k = R.lanterns.findIndex((l, n) => l.bud && this.lit[n] > 0 && Math.abs(him.x - l.x) < l.bud / 2 + 14 && (this.rose === n ? him.y > l.y - 170 : him.y > l.y + 2) && him.y < l.y + 100);
      this.rose = k; this.budT = k >= 0 ? Math.max(this.budT, B.through) : Math.max(0, this.budT - dt);
    }
    // HE RESTS ON A KNOT, any knot: nothing has him there. A breath it waits; then it goes his way to its end and lies down before him. It lay still as long as he stood there, and a gate he waits at may be
    // that near a knot: the light lay for good under the lantern it was to light (the lead, 12-28: four minutes)
    { const z = this.it; if (z && Math.hypot(z.x - this.lay.x, z.y - this.lay.y) <= 1) this.lay.t += dt; else this.lay = { x: z?.x ?? NaN, y: z?.y ?? NaN, t: 0 }; }
    const rests = stands && R.knots.some((q) => Math.abs(him.x - q.x) < B.ties && Math.abs(him.y - q.floor) < 12);
    if (rests && !this.rests) out.push({ what: 'rests' });
    this.rests = rests;
    if (rests && this.soft) return out;
    this.restT = rests ? this.restT + dt : 0;
    if (rests) this.closes = true;
    // (IT SITS BEFORE HIM and he looks at it: that is no part of his way, or it would stand there as long itself, later; READ-2, 12-28)
    if (!rests && this.shyT >= 0 && stands && this.it && Math.abs(him.x - this.it.x) > this.half + B.r) {
      this.stillT += dt; this.shyT += dt; this.boards.forEach((b) => b.step(dt, b.on(him.x, him.y), 0));
      if (this.getsUp(him)) this.rises();
      else if (Math.floor(this.shyT / B.stirs) !== Math.floor((this.shyT - dt) / B.stirs)) out.push({ what: 'stirs' });
      return out;
    }
    if (Math.abs(him.x - this.stoodX) > B.shifts || Number.isNaN(this.stoodX)) { this.stoodX = him.x; this.stillT = 0; } else this.stillT += dt;
    if (!rests) this.way += dt;
    if (!rests) this.path.add({ t: this.way, x: him.x, y: him.y, f: him.facing, air: !him.grounded && !him.climbing, climb: him.climbing });
    { const l = this.bit[this.bit.length - 1] ?? this.whole[this.whole.length - 1]; if (!l || Math.hypot(l.x - him.x, l.y - him.y) >= 12) this.bit.push({ x: him.x, y: him.y }); }
    // (a lantern he passes himself: nothing, but it swings)
    R.lanterns.forEach((l, k) => {
      const by = Math.abs(him.x - this.where(k)) < (l.near ?? B.near) && Math.abs(him.y - 28 - l.y) < (l.reach ?? l.cord ?? B.tall);
      if (by && !this.by[k]) {
        // (at one with wicks: a loop on the next, as what follows him will light it; too soon after the last it does nothing, for either of them)
        const soon = !!l.wicks && this.lit[k] <= 0 && this.way - this.looped[k] < B.wick;
        if (l.wicks && !soon) { this.looped[k] = this.way; this.loops[k].push(this.way); }
        if (soon) out.push({ what: 'dull', lantern: k }); else { this.count.passed++; if (this.lit[k] <= 0) this.lampAt = this.way; out.push({ what: 'passes', lantern: k }); }
      }
      if (l.wicks) { const stays = this.late + this.burnsFor(k) * B.wicks; while (this.loops[k].length && (this.way - this.loops[k][0] > stays || this.loops[k].length > l.wicks)) this.loops[k].shift(); }
      this.by[k] = by;
    });
    // A SEESAW he is on tips under him, whether it is out yet or not
    const its = (b: Seesaw) => (this.it && !this.it.air && !this.it.climb ? b.on(this.it.x, this.it.y, true) : 0);
    // A RING: he holds on, and it comes slower
    const ring = him.grounded ? (R.rings ?? []).findIndex((L) => Math.abs(him.x - L.x) < B.holds && Math.abs(him.y - L.floor) < 12 && him.steer === L.side) : -1, held = ring >= 0;
    if (held !== this.held) { if (!held && this.soft && this.it) this.lets++; this.held = held; out.push({ what: held ? 'holds' : 'letsGo' }); }
    this.ring = ring;
    this.lead(dt, him, out);
    if (this.soft) return this.softly(dt, him, out);
    if (rests) { /* (his way stands still, and what it is late by with it) */ }
    else if (held) this.more += dt * (1 - B.slows);
    if (this.look > 0) { this.look -= dt; this.more += dt * (rests ? 0 : held ? B.slows : 1); }
    else if (rests) this.nears(dt, him);
    // (he goes on from there: it stays where it lies till he is as far ahead as ever)
    else if (this.closes) { const least = this.least; if (this.more < least) this.more = Math.min(least, this.more + dt); else this.closes = false; }
    // (a shy knot: it has come out and sits there, low, till he is over it)
    if (this.shyT >= 0) {
      this.shyT += dt; if (!rests) this.more += dt * (held ? B.slows : 1);
      const d = him.x - this.it!.x;
      // (over it once, and it is never shy again from here; any other end of it, and it will be, the next time)
      if (Math.sign(d) !== this.shySide && Math.abs(d) > this.half + B.r + 4) { this.shyT = -1; this.wasShy = true; } else if (this.getsUp(him)) this.rises();
      else if (Math.floor(this.shyT / B.stirs) !== Math.floor((this.shyT - dt) / B.stirs)) out.push({ what: 'stirs' });
    }
    // (it was kept in while he went by the knot again, and now he stands and waits: it sets out as he went from there to the lantern, not first to where he was before that and into him)
    if (!this.it && this.kept > 0 && this.lampAt > 0 && this.stillT >= B.still) { let t = NaN; for (const w of this.path.log) if (w.t > this.since && w.t < this.lampAt && w.t < this.way - this.late && Math.abs(w.x - K.x) < B.ties && Math.abs(w.y - K.floor) < 12) t = w.t; if (t > this.way - this.late - this.more) { this.more = this.way - this.late - t; this.kept = B.waits; } }
    const stays = !this.it && this.staysIn(dt, him);
    if (this.it) this.skims();
    const at = this.way - this.late - this.more;
    if (at < this.since - 1e-6) { this.boards.forEach((b) => b.step(dt, him.grounded ? b.on(him.x, him.y) : 0, 0)); return out; }
    const was = this.it; let it = this.path.at(at + 1e-6);
    // (a shy knot: he stands before it, the way it is about to go? One he has passed again already has nothing to teach him. And it lets nothing out in his face, or at his heels)
    const first = !was && ((!!K.shy && !this.wasShy) || !!K.nearer || this.misses > 0), off = him.x - it.x, shy = first && !!K.shy && off * (this.path.at(at + 0.3).x - it.x) > 0;
    if (first && Math.hypot(off, him.y - it.y) < (shy ? B.room : B.room / 2) && stays && this.kept < B.waits && this.stillT < (this.misses ? B.stands : B.still)) { this.kept += dt; this.more += dt * (held ? B.slows : 1); this.boards.forEach((b) => b.step(dt, him.grounded ? b.on(him.x, him.y) : 0, 0)); return out; }
    // (he stands close by: it sits down a little way off him, towards its knot, never on him)
    if (shy) this.shyX = Math.abs(off) < this.half + B.r + 8 ? him.x - Math.sign(off) * (this.half + B.r + 8) : it.x;
    if (shy || this.shyT >= 0) it = { ...it, x: this.shyX };
    // (he rests: where it ends in one of his hops, it comes down)
    if (rests && it.air && Math.abs(it.x - him.x) < B.lies + 12 && Math.abs(it.y - him.y) <= 165) it = { ...it, y: him.y };
    this.it = it;
    this.boards.forEach((b, k) => { const e = b.step(dt, him.grounded ? b.on(him.x, him.y) : 0, its(b)); if (e) { if (e === 'throws') this.count.throws++; out.push({ what: e, board: k }); } });
    this.outT = was ? this.outT + dt : 0;
    if (!was) out.push({ what: 'comes' });
    if (shy) { this.shyT = 0; this.shySide = Math.sign(him.x - it.x); out.push({ what: 'waits' }); }
    if (it.air && !was?.air) { this.count.hops++; out.push({ what: 'hops' }); }
    R.lanterns.forEach((l, k) => {
      const by = Math.abs(it.x - this.where(k)) < (l.near ?? B.near) + (this.stillT >= B.still && !l.cord && !l.wicks ? B.beside : 0) && Math.abs(it.y - B.up - l.y) < (l.reach ?? l.cord ?? B.tall), comes = by && !this.near[k];
      this.near[k] = by;
      if (!by) return;
      if (l.wicks && this.lit[k] <= 0) {
        // (one more of its wicks takes, each time it comes by)
        if (!comes || this.t - this.took[k] < B.wick) return;
        this.took[k] = this.t; this.flames[k].push(this.burnsFor(k) * B.wicks);
        out.push({ what: 'wick', lantern: k, burn: this.flames[k].length });
        if (this.flames[k].length < l.wicks) return;
      }
      const cold = this.lit[k] <= 0;
      this.lit[k] = this.burnsFor(k);
      if (!cold) return;
      this.count.lit++; out.push({ what: 'lights', lantern: k });
      this.look = Math.max(l.looks ?? 0, this.misses && R.gates.some((g, i) => !g.out && g.by.includes(k) && this.open(i)) ? B.looks * Math.min(2, this.misses) : 0);
    });
    R.gates.forEach((g, i) => { if (!g.out && !g.falls && g.by.length && g.by.every((k) => this.lit[k] > 0)) this.opened[i] = true; });
    if (held && R.rings![ring].last && Math.abs(it.x - him.x) < B.stops) { this.stays = true; out.push({ what: 'stays' }); return out; }
    const y = it.y - B.up;
    // (while it stands in the lantern it has lit it does nothing to him: that is where he comes by, round and round)
    // (nor while he is by a lantern that is still dark: it comes to light that)
    if (this.look <= 0 && !rests && !this.tender && this.budT <= 0 && !this.byDark(him, this.stillT >= B.still ? B.beside : 0) && Math.abs(it.x - him.x) < (this.half + B.r) * (this.helped ? B.meek : 1) && y + B.r > him.y - B.head && y - B.r < him.y - B.foot) {
      this.count.zings++; if (!this.has) this.misses++; this.has = true; this.rung = this.climbs();
      // (it rode away from him so often: its next time home it stays, and a hop under it is a hop under it)
      if (this.misses === B.tires) R.lanterns.forEach((l, k) => { if (l.rides && this.homes[k] === Infinity && l.y < K.floor && l.y > K.floor - 300) this.homes[k] = Math.ceil(this.t / (2 * this.late)) * 2 * this.late; });
      if (R.shows?.some((q) => q.knot === this.knot && this.misses >= q.after && (this.misses - q.after) % 2 === 0)) this.guided = -B.guides - 0.5;
      out.push({ what: 'zing', x: it.x, y });
      // (so many catches from one knot, any knot: from now on it comes slower there, till he ties the next)
      this.helped = this.misses >= this.spares;
    }
    return out;
  }
}

/** the floors of its own, after its gates: each seesaw's two ends, left and right; then its buds, shut */
export function ownFloors(r: BehindRow): Array<{ x: number; y: number; w: number; shut: boolean; end: boolean }> {
  return [
    ...(r.boards ?? []).flatMap((b) => { const s = new Seesaw(b); return ([-1, 1] as const).map((k) => ({ ...s.seat(k), w: BEHIND.seat, shut: false, end: true })); }),
    ...r.lanterns.filter((l) => l.bud).map((l) => ({ x: l.x, y: l.y, w: l.bud!, shut: true, end: false })),
  ];
}

/** what is wrong with a row, in words: a knot to start from; lanterns he can pass; a gate over WALL_H tall whose lanterns there are */
export function behindFaults(r: BehindRow): string[] {
  const bad: string[] = [];
  if (!r.knots.length) bad.push('no knot to begin at');
  r.lanterns.forEach((l, k) => { if (r.knots.some((q) => Math.abs(q.x - l.x) < BEHIND.near + BEHIND.lets && Math.abs(q.floor - 28 - l.y) < BEHIND.tall)) bad.push(`lantern ${k} hangs at a knot: what comes begins there and would light it for nothing`); });
  r.gates.forEach((g, k) => {
    if (g.floor - g.top < 60) bad.push(`gate ${k} is ${g.floor - g.top} px tall, no wall`);
    if ((!g.by.length && !g.out && !g.falls?.length) || g.by.some((n) => !r.lanterns[n])) bad.push(`gate ${k}: no such lantern (${g.by.join(', ')})`);
  });
  (r.boards ?? []).forEach((b, k) => {
    if (b.half < BEHIND.seat * 0.75) bad.push(`seesaw ${k}: its ends lie over each other`);
    if (b.throws < 230) bad.push(`seesaw ${k} throws him ${b.throws} px: he hops that by himself`);
    if (r.knots.some((q) => Math.abs(q.floor - b.floor) < 60 && Math.abs(q.x - b.x) < b.half + BEHIND.seat / 2 + BEHIND.ties)) bad.push(`seesaw ${k} lies over a knot`);
  });
  // (it comes along the thread at the last ring: there must be some way of it to come)
  for (const l of r.rings ?? []) if (l.last && r.knots.some((q) => Math.abs(q.floor - l.floor) < 60 && Math.abs(q.x - l.x) < 100)) bad.push('the last ring hangs too near the knot before it');
  if (r.gates.some((g) => g.out) && !r.rings?.some((l) => l.last)) bad.push('a way out that opens at the last ring, and there is none');
  return bad;
}
