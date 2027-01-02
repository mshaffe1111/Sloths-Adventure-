/**
 * flipStep — THE CRUST: WHATEVER GETS LANDED ON, FLIPS (World 9; ENG-W5H). A step is RED (soft, it holds him FLIP.hold s and then sinks under him) or BLACK
 * (hard, it holds). Every landing turns it over: red, black, red again. Pure: no canvas, no engine, no stage. Two parts, each of use alone:
 *   FlipStep   one step's own state: landed on, stood on, sunk, back again (for any floor that flips)
 *   FlipWall   a wall of them seen from the side, one flick one step: up or down one, to either side. All black at once: the wall is WHOLE, and flips no more
 *
 * THE BOULDER (`boulder`; SCOUT-W7's rules, reference/design/v2/w9-hard-read/README.md): it comes down on its step two beats after his first hop, and flips whatever it lands on, as he does: it
 * undoes his work, or does it for him. It HUNTS: one hop for two of his beats, by the clock, to the step with the fewest hops to where he stands as it leaps; ties: the lower, then the nearer to
 * him sideways, then the right one, never by chance. It leans the way it would go. On him: he starts from this wall's foot again, every color as it was. Where he stands on the step it comes down on, it hangs over him and trembles till he goes.
 * `waits`: it is there as soon as the wall is, and hunts from his first hop on. HE MAY JUMP ON IT, from the first meeting: its step is black and it is cold,
 * and still, for three beats, and a stone he stands on (`BOULDER.top` higher). `far`: steps only it can reach.
 * `show`: THE LAVA LIZARD, on a ledge out of his reach, shows him that, before he has hopped at all: the boulder has come down, the lizard
 * hops on its back and off again, and it wakes. At every try, till he has done it himself.
 * A hop he cannot make he tries, and shakes his head (`nope`).
 * `far` not turned for BOULDER.asks s: beside it the boulder stays a beat longer, and looks at it.
 * TWO (`boulder2`): both hunt by the one rule, on the same beat. Where one lands on the other, or both on one step, they sleep there for good, and that step is black.
 * Every wall that is laid goes through tools/engine/flipwall.mjs (solve: can, and `stuck` 0): flipStep.test.ts.
 * Run by pieces/flipPiece.ts, laid by direct/lay.ts Beat.flips.
 */
import { KeyPresses, type KeysHeld } from './thumbs.ts';
export const FLIP = {
  /** a step (px): how wide, how deep */
  w: 94, thin: 24,
  /** the next step stands this far to the side and this far up or down (px) */
  dx: 64, dy: 72, slack: 12,
  /** a hop from one to the next (s), and how high it goes over the straight way, up and down (px) */
  hop: 0.3, over: { up: 30, down: 16 },
  /** red holds him this long (s), THE SAME EVERY TIME (longer after a loss was meant as help, and read as chance: DIRECT-62 and the lead, 12-30); for the last `warns` of it it is seen and heard to go: it shivers, its glow beats, it drips; then it sinks, and is back, red, so long after */
  hold: { normal: 2.2, easy: 3 }, warns: 1, sink: 0.24, back: 0.8,
  /** he drops this fast (px/s²) */
  g: 1900,
  /** the wall is his thumb's this near its foot (px); and he is let go so far off it */
  near: 96, off: 150, /** ... and he walks the rest by himself (px/s) */ walk: 420,
  /** a thumb gone this far has said a way (css px); it says another when it has turned this much (the cosine), or lifted */
  flick: 20, turn: 0.45, /** back the way it came: this near to straight back (the cosine) */ straight: 0.8,
  /** a lean and a flick that come so close together (s) are one hop: that is how he jumps to a side everywhere else (READ-2, 12-26) */ pair: 0.15, /** level, or straight up: less than this much of the other way (the part of 1) */ plain: 0.42,
  /** a flick this much off a step's own way (the cosine) is not meant for it */
  aim: 0.55,
  /** a long wall (FlipRow.eases) helps with time too: so long at it (s) counts as the first of its helps, and so much more as the next */ eases: { from: 32, each: 14 },
  /** all black: this long (s) before it is told */
  whole: 0.3,
  /** a hop he cannot make: so long he tries, so long he shakes his head (s); so far he gets, out and up (px) */
  nope: { tries: 0.32, shakes: 0.4, out: 20, up: 16 },
} as const;

/** the boulder: a beat (one hop of his at a child's pace, s); it comes down after `enters` beats, hops every `every`, is cold for `cold`. HELP, after so many `tries` lost at this wall: it is cold for `colder`, so the jump is still his to find; its leap and its fall (s); how high he stands on it (px) */
export const BOULDER = { beat: { normal: 1, easy: 1.35 }, /** HELP: a far step not turned for so long (s): it goes there by itself, wherever he is, and is soon awake again */ gives: 55, /** ... and so soon where every other step is stone by now: there is nothing left for him to do */ last: 6, /** ... times as long after so many losses here */ slows: [1, 1.3, 1.5, 1.8, 2] as readonly number[], /** HELP, from the first loss at a wall on: while he stands (so long, s), it does not come down on him; and when he moves it takes so long again (s) */ dares: { after: 1, stands: 0.5, again: 0.9 }, /** while he can only wait for it (FlipWall.waiting): after so long (s), so many times as fast */ brisk: { after: 0.4, by: 2 }, enters: 2, tries: 3, every: 2, cold: 3, colder: 5, leap: 0.34, drop: 0.6, lean: 0.5, over: 40, top: 46, r: 29, /** from its back he gets this high (px): a ledge up there is two steps over its step, and no hop from there */ up: 104, /** he has stood under it so long (s): Dot says a word */ word: 5, /** he stands under it: it hangs this far over his step (px): low enough that the picture holds it as it stands, sideways too, high enough that he hops out from under it; and then takes so long to come down (s) */ hangs: 130, falls: 0.28, /** a far step it has not turned in so long (s): beside it, it hops only every so many beats */ asks: 40, slow: 3 } as const;
/** he stands where only a step below him is red: Dot says how to go down after so long, and again after so long (s) */
export const SLANT = { first: 0.3, again: 6 } as const;
/** WHO GETS NOWHERE AT A WALL is helped again so often (s), as long as he gets nowhere (the lead, 12-31, as in the guardians' rooms: each word came once at a wall, and then nothing for good); and what he hears who has not hopped at all for so long */
export const STUCK = { every: 20, hops: 'Flick up and across. He hops up!', /** and by turns with it (the lead, 12-31: word for word the same, it nags) */ steps: 'One flick, one step. Up and across!' } as const;
/** the boulder has come down on him, whether that costs him a heart or not (who took it is still there to be seen, the last heart too; the lead, 12-30): he is thrown back to his first step in so long, this high; and all is as it is for so long (s, px) */
export const WHY = { back: 0.45, over: 70, s: 1.3, /** it has come down ON him: so much higher (px: he lies there, flat), till he is off, and then down onto the step in so long (s) */ on: 30, down: 0.2, /** the lava has taken him: he is seen in it, thrown back the same way, and the wall begins anew after so long (s) */ burnt: 0.6 } as const;
/** the lizard: its hop to the boulder's back and home (s), how high over the straight way (px), and how long it stands on it (s) */
export const LIZARD = { hop: 0.42, over: 46, on: 0.8, /** ... it leaps so long after the boulder has come down (s) */ after: 0.35, /** and the boulder is cold for so long (s) */ cold: 1.25 } as const;

export interface FlipPlace { x: number; y: number }
/** one wall: its steps (the middle of each and its top), the ground at its foot he hops up from, where he falls to with nothing under him (`lava`: a heart; else ground), and the steps black from the start. Once it is whole the next one comes up round him: the step he stands on is its `start` */
export interface FlipRow { steps: FlipPlace[]; foot: FlipPlace; bed: number; lava?: true; black?: number[]; out?: FlipPlace;
  /** he begins ON this step, black under him, and there is no ground: `foot` is its place */
  start?: number;
  /** THE ROAD TO IT (plateRoad.ts): he comes to this wall on his own feet; the wall before sets him down on it. This wall stands where it is laid, not over the last */
  road?: import('./plateRoad.ts').RoadRow;
  /** the boulder comes down on this step */
  boulder?: number;
  /** ... and a second one on this */
  boulder2?: number;
  /** it comes down with the wall, and sits there till his first hop */
  waits?: true;
  /** steps only the boulder can reach */
  far?: number[];
  /** the lizard's ledge, out of his reach */
  show?: FlipPlace;
  /** steps with a foot: they turn like any other, but red too they hold him as long as he likes (he has to wait there for the boulder) */
  holds?: readonly number[];
  /** steps that stay as they are once they are black: stone from then on (the wall that shows: nobody can spoil it) */
  keeps?: readonly number[];
  /** a long wall: after so many tries lost here (or so long at it, FLIP.eases) two of its steps are stone when he comes back, and stay so: black, whatever lands on them */
  eases?: readonly number[];
  /** a line Dot says after so many tries lost here, till he has jumped on it */
  tell?: { after: number; say: string; /** ... and though he has */ still?: true };
  /** what Dot says where only a step lower down is left to turn: the first time he stands there, and again if he only stands (SLANT) */
  slant?: string;
  /** (the first wall's) Dot's word as the first step under him begins to go, wherever that is */
  lets?: string;
  /** ... and as he stands at the first wall whose lava costs a heart */
  costs?: string;
  /** the second boulder lies asleep from the start, and stays so: a stone to stand on, and the first may come and lie down by it */
  naps?: true;
  /** what Dot says to who stands under it so long that it only hangs there (BOULDER.word) */
  hung?: string;
  /** so many losses here cost no heart */
  free?: number;
  /** THE LAST ONE, A STEP SHORT: it is never whole. Its way `out` is one flick from the top of the boulder on this step (BOULDER.up over it), and from nowhere else */
  short?: number }

/** one step's own state */
export class FlipStep {
  red: boolean;
  /** how long he has stood on it red (s) */
  heat = 0;
  /** sunk this long ago (s); NaN: it is there */
  gone = NaN;
  /** since it last turned over (s), for the picture */
  since = 9;
  /** stone: it turns no more */
  hard = false;
  constructor(readonly first: boolean, /** red too it holds him */ readonly holds = false) { this.red = first; }
  get there(): boolean { return Number.isNaN(this.gone); }
  /** black once, it is stone (FlipRow.keeps) */
  keeps = false;
  land(): void { this.red = !this.hard && !this.red; if (this.keeps && !this.red) this.hard = true; this.heat = 0; this.since = 0; }
  /** one step of time; true as it sinks under who stands on it */
  step(dt: number, stood: boolean, hold: number): boolean {
    this.since += dt;
    if (!this.there) { this.gone += dt; if (this.gone >= FLIP.back && !stood) { this.gone = NaN; this.heat = 0; } return false; }
    if (!stood || !this.red || this.holds) { this.heat = 0; return false; }
    this.heat += dt;
    if (this.heat < hold) return false;
    this.gone = 0;
    return true;
  }
}

export const FOOT = -1;
/** ... and the place he leaves it by */
export const OUT = -2;
/** how far into its last second a red step is that he stands on, 0..1 (0: not yet) */
export const warned = (s: { heat: number; gone: number; red: boolean }, hold: number): number => (Number.isNaN(s.gone) && s.red ? Math.max(0, Math.min(1, (s.heat - (hold - FLIP.warns)) / FLIP.warns)) : 0);
/** so far a red step has given under him (px): the picture's sag, and he goes down with it */
export const sagOf = (s: { heat: number; gone: number; red: boolean }, hold: number): number => 5 * Math.min(1, s.heat / hold) + 7 * warned(s, hold);
export type FlipSay = 'warns' | 'hop' | 'black' | 'red' | 'tick' | 'sink' | 'no' | 'burn' | 'thud' | 'whole' | 'off' | 'comes' | 'leap' | 'itBlack' | 'itRed' | 'cold' | 'wakes' | 'caught' | 'up' | 'shows' | 'shown' | 'hangs' | 'meet';
interface Hop { to: number; t: number; T: number; x0: number; y0: number; x1: number; y1: number; over: number }

/** the steps one flick reaches from a place */
export function flipNext(row: Pick<FlipRow, 'steps' | 'foot' | 'start' | 'far'>, at: number): number[] {
  if (at === OUT) return [];
  const a = at === FOOT ? row.foot : row.steps[at], out: number[] = [], one = (b: FlipPlace) => Math.abs(Math.abs(b.x - a.x) - FLIP.dx) <= FLIP.slack && Math.abs(Math.abs(b.y - a.y) - FLIP.dy) <= FLIP.slack;
  row.steps.forEach((b, i) => { if (i !== at && one(b) && !row.far?.includes(i)) out.push(i); });
  if (at >= 0 && row.start === undefined && one(row.foot) && row.foot.y > a.y) out.push(FOOT);
  return out;
}

/** every step the boulder can hop to from each: the four at its corners, a far one too (it lies lower than its place in the wall: `far`) */
export function boulderNext(row: Pick<FlipRow, 'steps' | 'far'>): number[][] {
  return row.steps.map((a, i) => row.steps.flatMap((b, k) => (k !== i && Math.abs(Math.abs(b.x - a.x) - FLIP.dx) <= FLIP.slack && (Math.abs(Math.abs(b.y - a.y) - FLIP.dy) <= FLIP.slack || (row.far?.includes(k) && b.y > a.y && b.y - a.y < FLIP.dy * 3) || (row.far?.includes(i) && a.y > b.y && a.y - b.y < FLIP.dy * 3)) ? [k] : [])));
}
/** HELP: who has lost twice at a place, for him it goes slower there (its beats so many times as long), and slower still after more */
export const slowed = (lost: number): number => BOULDER.slows[Math.min(BOULDER.slows.length - 1, lost)];
export interface BoulderRun { at: number; phase: 'away' | 'drop' | 'sits' | 'leap' | 'cold'; t: number; to: number; x: number; y: number; /** cold for the lizard: so long (s) */ nap?: number; /** he stands where it comes down */ hangs?: true; /** at the end it looks here */ look?: FlipPlace; /** it sleeps for good, beside the other: which side it lies (-1, 1) */ met?: 1 | -1 }

/** the lizard: on its ledge, on its way over, on the boulder, on its way home */
export interface LizardRun { phase: 'home' | 'over' | 'on' | 'back'; t: number; x: number; y: number; x0: number; y0: number }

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
  /** the boulder, where the wall has one */
  it: BoulderRun | null = null;
  /** ... and the second */
  mate: BoulderRun | null = null;
  /** two of them: so long since they came down; both hop by it (s) */
  private tick = 0;
  private readonly near: number[][];
  private readonly hops: number[][];
  readonly says: FlipSay[] = [];
  /** landings, and times he sank, for the tests and the toy's own log */
  landed = 0; sank = 0;
  /** tries lost here to a step that sank under him */
  burned = 0;
  /** how long he has stood where every step he can turn from there lies lower (s) */
  downFor = 0;
  private get below(): boolean { if (!this.still || this.whole) return false; const y = this.place(this.at).y, red = flipNext(this.row, this.at).filter((i) => i >= 0 && this.steps[i].red); return red.length > 0 && red.every((i) => this.place(i).y > y); }
  /** how long he has stood under it while it hangs there (s) */
  hung = 0;
  /** HE WAITS FOR IT: he has stood a moment on a step that holds him, two hops or more from it; the step only it can reach is still red, and it is not coming at him: then it need not dawdle (flipPiece.ts runs it so many times as fast, BOULDER.brisk) */
  get waiting(): boolean {
    const f = this.row.far, it = this.it; if (!f || !it || !this.still || this.at < 0 || this.idle < BOULDER.brisk.after || (this.steps[this.at].red && !this.steps[this.at].holds) || !f.some((i) => this.steps[i].red) || this.onIt || this.whole) return false;
    return (it.phase === 'away' || it.phase === 'drop' ? it.at !== this.at : this.hops[it.phase === 'leap' ? it.to : it.at][this.at] >= 2) && !(it.phase === 'leap' ? it.to === this.at : it.phase === 'sits' && this.aimOf(it) === this.at);
  }
  /** how often he has lost this wall */
  tries = 0;
  /** he has jumped on the boulder here himself */
  knows = false;
  /** the lizard, where the wall has one; the boulder has just come down, and it has not shown him yet */
  lizard: LizardRun | null = null;
  private due = false;
  /** he tries a hop he cannot make: since when, and which way */
  nope: { t: number; x: number; y: number; f: 1 | -1 } | null = null;
  /** it has just come down on him, or he has gone into the lava: since when, and from where he was thrown */
  why: { t: number; x: number; y: number; /** the lava did */ burnt?: true } | null = null;
  /** this loss costs him no heart (asked as it is said) */
  get spared(): boolean { return this.tries <= (this.row.free ?? 0); }
  /** he has hopped at this try */
  private began = false;
  /** how long a far step has not been turned (s) */
  asked = 0;
  constructor(readonly row: FlipRow, readonly easy = false) {
    this.near = boulderNext(row);
    this.hops = row.steps.map((_, s) => { const d = row.steps.map(() => 99), q = [s]; d[s] = 0; for (const u of q) for (const v of this.near[u]) if (d[v] === 99) { d[v] = d[u] + 1; q.push(v); } return d; });
    this.steps = this.fresh(); this.x = row.foot.x; this.y = row.foot.y; this.at = row.start ?? FOOT; this.comes(); this.sits();
  }
  private sits() { const q = this.row.show; this.due = false; this.lizard = q ? { phase: 'home', t: 9, x: q.x, y: q.y, x0: q.x, y0: q.y } : null; }
  private fresh() { return this.row.steps.map((_, i) => { const s = new FlipStep(!this.row.black?.includes(i) && i !== this.row.start, !!this.row.holds?.includes(i)); if (this.row.keeps?.includes(i)) { s.keeps = true; s.hard = !s.red; } return s; }); }
  private comes() { this.it = this.waits(this.row.boulder); this.mate = this.waits(this.row.boulder2); this.tick = 0; const m = this.mate, q = m && this.row.naps && this.row.steps[m.at]; if (m && q) { Object.assign(m, { phase: 'cold', nap: Infinity, y: q.y }); if (this.steps[m.at].red) this.steps[m.at].land(); } }
  /** the boulder that lies or sits on this step */
  private on(i: number): BoulderRun | null { for (const it of [this.it, this.mate]) if (it && i >= 0 && it.at === i && (it.phase === 'sits' || it.phase === 'cold')) return it; return null; }
  private waits(i: number | undefined): BoulderRun | null { return i === undefined ? null : { at: i, phase: 'away', t: 0, to: i, x: this.row.steps[i].x, y: this.row.steps[i].y - 900 }; }
  get beatS(): number { return (this.easy ? BOULDER.beat.easy : BOULDER.beat.normal) * slowed(this.tries); }
  /** he has lost it often enough to be helped */
  get helped(): boolean { return this.tries >= BOULDER.tries; }
  /** how long it is cold (beats) */
  get coldFor(): number { return this.gives ? 1 : this.helped && !this.row.far ? BOULDER.colder : BOULDER.cold; /* (where it has a step to turn for him he waits for it: no longer sleep there; SCOUT-W7 stood nine seconds) */ }
  /** ... and until when now (s) */
  get coldTill(): number { return this.till(this.it); }
  till(it: BoulderRun | null): number { return it?.nap ?? (this.gives ? 0.1 : undefined) ?? this.coldFor * this.beatS + this.beatS - FLIP.hop; }
  private get gives(): boolean { return !!this.row.far && (this.asked >= BOULDER.gives || (this.asked >= BOULDER.last && this.steps.every((s, i) => s.hard || this.row.far!.includes(i)))); }
  /** how many beats it stays on this step before it hops */
  every(i: number): number { return this.gives ? 1 : this.asked >= BOULDER.asks && this.near[i].some((k) => this.row.far!.includes(k)) ? BOULDER.slow : BOULDER.every; }
  /** where it looks: the way it would hop; staying longer, first at the step it is wanted on */
  get eyes(): number { return this.eyesOf(this.it!); }
  eyesOf(it: BoulderRun): number { return it.phase === 'leap' ? it.to : it.phase === 'sits' && this.every(it.at) > BOULDER.every && it.t < this.beatS ? this.near[it.at].find((k) => this.row.far!.includes(k))! : this.aimOf(it); }
  /** where he stands on a step: on the boulder, if it is there */
  private topOf(i: number): number { return this.place(i).y - (this.on(i) ? BOULDER.top : 0); }
  place(i: number): FlipPlace { return i === FOOT ? this.row.foot : i === OUT ? this.row.out! : this.row.steps[i]; }
  /** (the same time, always) */
  get hold(): number { return this.easy ? FLIP.hold.easy : FLIP.hold.normal; }
  get still(): boolean { return !this.hop && !this.fall && !this.why; }
  get reds(): number { return this.steps.filter((s) => s.red).length; }
  /** he is at the foot again, the wall as he left it */
  toFoot(): void { this.nope = this.why = null; this.at = this.row.start ?? FOOT; this.hop = this.fall = this.next = null; this.x = this.row.foot.x; this.y = this.row.foot.y; }
  /** how long he has been at this wall (s), and how long he has stood still */
  private here = 0; private idle = 0;
  /** HELP on a long wall: two more of its steps are stone for each of its helps he has come to, by misses or by time. Those that do not hold him yet, then those he has left red, then the lower ones; never one that somebody is on */
  private ease(): boolean {
    const e = this.row.eases; if (!e) return false;
    const by = Math.max(e.filter((k) => this.tries >= k).length, this.here < FLIP.eases.from ? 0 : 1 + Math.floor((this.here - FLIP.eases.from) / FLIP.eases.each)), S = this.row.steps; let some = false;
    for (let n = 2 * by - this.steps.filter((s) => s.hard && !s.keeps).length; n > 0; n--) {
      const i = S.map((_, i) => i).filter((i) => i !== this.row.start && i !== this.at && i !== this.hop?.to && ![this.it, this.mate].some((q) => q && q.phase !== 'away' && (q.at === i || q.to === i)) && !this.row.far?.includes(i) && !this.steps[i].hard && this.steps[i].there && !(this.steps[i].red && this.reds === 1) /* (the last one is his) */).sort((a, b) => +this.steps[a].holds - +this.steps[b].holds || +this.steps[b].red - +this.steps[a].red || S[b].y - S[a].y)[0];
      if (i === undefined) break;
      Object.assign(this.steps[i], { hard: true, red: false, since: 0 }); some = true;
    }
    return some;
  }
  /** he has lost it: at its foot again, and every color as it was (every coloring of every wall can be finished: flipStep.test.ts); his own first step is hard, or he would only sink again */
  again(): void {
    if (this.whole) return;
    for (const s of this.steps) { s.gone = NaN; s.heat = 0; }
    if (this.row.start !== undefined && this.steps[this.row.start].red) this.steps[this.row.start].land();
    this.beat = NaN; this.began = false;
    this.ease(); this.comes(); this.sits(); this.toFoot();
    // (a fall never finishes a wall: the last hop is his. DIRECT-62, 12-30: it looked as if falling had solved it)
    if (!this.reds && this.row.short === undefined) { const i = flipNext(this.row, this.at).find((k) => k >= 0 && !this.on(k)); if (i !== undefined) Object.assign(this.steps[i], { red: true, hard: false, since: 9 }); }
    this.done();
  }

  /** he flicked this way (any length). In the air it waits for his landing: one, the last */
  flick(x: number, y: number): void {
    if (this.why || (!this.whole && !Number.isNaN(this.beat))) return;
    if (!this.still) { if (!this.fall) this.next = { x, y }; return; }
    this.go(x, y);
  }
  /** would a flick this way, with a bit more up or down, or more to a side, mean another step? */
  torn(x: number, y: number): boolean {
    if (!this.still) return true;
    const n = Math.hypot(x, y) || 1, plain = Math.abs(y) / n < FLIP.plain ? 'level' : Math.abs(x) / n < FLIP.plain ? 'straight' : null; if (!plain) return false;
    const s = plain === 'level' ? [this.aim(x / n, -0.8), this.aim(x / n, 0.8)] : [this.aim(-0.8, y / n), this.aim(0.8, y / n)];
    return s[0] !== s[1];
  }
  /** the step a flick from here means: the one whose way is nearest its own */
  aim(x: number, y: number): number | null {
    const a = this.place(this.at), n = Math.hypot(x, y) || 1;
    let best: number | null = null, most: number = FLIP.aim, second = -1, other = -1;
    const next = flipNext(this.row, this.at);
    if (this.row.short !== undefined && this.at === this.row.short && this.onIt) next.push(OUT);
    for (const i of next) {
      if (i >= 0 && !this.steps[i].there) continue;
      const b = this.place(i), d = Math.hypot(b.x - a.x, b.y - a.y);
      // (straight up or down between two: the side he faces)
      const c = ((b.x - a.x) * x + (b.y - a.y) * y) / (d * n) + (Math.sign(b.x - a.x) === this.facing ? 0.03 : 0);
      if (c > most) { second = best === null ? -1 : most; other = best ?? -1; most = c; best = i; } else if (c > second) { second = c; other = i; }
    }
    // (level, with one over it and one under it as near: the one the boulder is not on, else the red one, else up. He hopped on the spot there, and it cost READ-2 a heart on a step that sank)
    if (best !== null && best >= 0 && other >= 0 && Math.abs(y) / n < 0.2 && most - second < 0.15) {
      const on = (i: number) => [this.it, this.mate].some((q) => q && q.phase !== 'away' && q.phase !== 'cold' && (q.phase === 'leap' ? q.to : q.at) === i), worth = (i: number) => (on(i) ? 0 : 4) + (this.steps[i].red ? 2 : 0) + (this.place(i).y < a.y ? 1 : 0);
      return worth(best) >= worth(other) ? best : other;
    }
    return best;
  }
  /** the boulders over the step he stands on, or is on his way to: on their way down, and then they hang there till he is off */
  get above(): BoulderRun[] { return [this.it, this.mate].filter((q): q is BoulderRun => q?.phase === 'drop' && (!!q.hangs || (this.still && this.at === q.at) || this.hop?.to === q.at)); }
  /** he stands on the boulder */
  get onIt(): boolean { return this.still && this.at >= 0 && this.on(this.at)?.phase === 'cold'; }
  private go(x: number, y: number): void {
    const to = this.aim(x, y);
    if (Math.abs(x) > 0.2 * Math.hypot(x, y)) this.facing = x > 0 ? 1 : -1;
    if (to === null) {
      if (this.at === FOOT && y > -0.35 * Math.abs(x)) { this.says.push('off'); return; }
      const n = Math.hypot(x, y) || 1; this.nope = { t: 0, x: x / n, y: y / n, f: this.facing }; this.says.push('no'); return;
    }
    this.nope = null; this.began = true;
    for (const it of [this.it, this.mate]) if (it?.phase === 'away' && it.t === 0) it.t = 1e-6;
    const b = this.place(to);
    this.facing = b.x > this.x ? 1 : -1;
    this.hop = { to, t: 0, T: to === OUT ? FLIP.hop * 1.35 : FLIP.hop, x0: this.x, y0: this.y, x1: b.x, y1: b.y, over: b.y < this.y ? FLIP.over.up : FLIP.over.down };
    this.says.push('hop');
  }
  private land(to: number): void {
    const b = this.place(to), it = this.on(to);
    this.at = to; this.x = b.x; this.hop = this.fall = null;
    if (to >= 0 && !this.whole) {
      const s = this.steps[to];
      this.landed++;
      // (on the boulder: black, and cold; on it when it is cold already, a stone like any other)
      if (it?.phase === 'sits') { if (s.red) s.land(); it.phase = 'cold'; it.t = 0; this.knows = true; this.due = false; it.nap = undefined; this.says.push('cold'); }
      else if (it) this.says.push('thud');
      else { s.land(); this.says.push(s.red ? 'red' : 'black'); }
      this.y = this.topOf(to);
      if (this.done()) return;
    } else { this.y = b.y; this.says.push(to === OUT && this.row.short !== undefined ? 'up' : 'thud'); }
    if (this.next) { const n = this.next; this.next = null; this.go(n.x, n.y); }
  }
  /** all of it black: the beat before it is told, whoever landed last */
  private done(): boolean { if (this.reds || this.row.short !== undefined) return false; if (Number.isNaN(this.beat)) this.beat = 0; this.next = null; return true; }
  /** the wall is black, and so is it, for good: where it stands, or where it was leaping to; still on its way in, it never comes */
  private stone(it: BoulderRun): void {
    if (it.phase === 'away' || it.phase === 'drop') { if (it === this.it) this.it = null; else this.mate = null; return; }
    if (it.phase === 'leap') it.at = it.to;
    const q = this.row.steps[it.at]; Object.assign(it, { phase: 'cold', t: -Infinity, x: q.x, y: q.y });
  }
  /** where it would hop now */
  get aims(): number { return this.aimOf(this.it!); }
  aimOf(it: BoulderRun): number {
    const red = this.gives ? this.row.far!.find((i) => this.steps[i].red) : undefined; if (red !== undefined && red !== it.at) return [...this.near[it.at]].sort((a, b) => this.hops[a][red] - this.hops[b][red])[0] ?? it.at;
    const he = this.hop ? this.hop.to : this.fall?.to ?? this.at, S = this.row.steps, d = (i: number) => (he >= 0 ? this.hops[i][he] : 0), hx = this.place(he >= 0 ? he : this.at).x;
    return [...this.near[it.at]].sort((a, b) => d(a) - d(b) || S[b].y - S[a].y || Math.abs(S[a].x - hx) - Math.abs(S[b].x - hx) || S[b].x - S[a].x)[0] ?? it.at;
  }
  private stepIt(dt: number, it: BoulderRun | null): void {
    const S = this.row.steps, B = this.beatS;
    if (!it || this.whole || !Number.isNaN(this.beat) || it.met) return;
    const two = this.row.boulder2 !== undefined, other = it === this.it ? this.mate : this.it;
    if (it.phase === 'away') {
      if (it.t === 0) { if (this.row.waits) { it.phase = 'drop'; this.says.push('comes'); } return; }
      it.t += dt;
      if (it.t >= BOULDER.enters * B - BOULDER.drop) { it.phase = 'drop'; it.t -= BOULDER.enters * B - BOULDER.drop; this.says.push('comes'); }
      return;
    }
    it.t += dt;
    // (what is over of one part of its time goes into the next: it keeps the beat however long it plays)
    const lands = (i: number, over: number) => {
      it.at = i; it.phase = 'sits'; it.t = Math.max(0, over); it.x = S[i].x; it.y = S[i].y;
      if (this.still && this.at === i) { this.says.push('caught'); this.tries++; const q = this.place(this.row.start ?? FOOT); if (this.spared) this.steps[i].land(); /* (a loss that costs him a heart leaves every color as it was) */ this.steps[i].heat = 0; this.next = this.nope = null; this.why = { t: 0, x: this.x, y: this.y }; it.y -= WHY.on; it.look = { x: q.x, y: q.y - 40 }; return; }
      const s = this.steps[i];
      // (one on the other: both sleep, for good)
      if (other && other.at === i && (other.phase === 'sits' || other.phase === 'cold')) {
        s.gone = NaN; if (s.red) s.land();
        Object.assign(it, { phase: 'cold', t: -Infinity, nap: undefined, met: 1 }); Object.assign(other, { phase: 'cold', t: -Infinity, nap: undefined, met: -1 });
        this.says.push('meet'); this.done(); return;
      }
      s.gone = NaN; s.land(); this.says.push(s.red ? 'itRed' : 'itBlack');
      if (this.row.far?.includes(i)) this.asked = 0;
      this.done();
    };
    if (it.phase === 'drop') {
      const y = S[it.at].y, under = (this.still && this.at === it.at) || this.hop?.to === it.at;
      // (he stands where it comes down: it hangs over him, and falls when he is off)
      if (it.hangs && under) { it.t = 0; it.y = y - BOULDER.hangs; return; }
      if (it.hangs) { const u = Math.min(1, it.t / BOULDER.falls); it.y = y - BOULDER.hangs * (1 - u * u); if (u >= 1) { it.hangs = undefined; lands(it.at, 0); } return; }
      const u = Math.min(1, it.t / BOULDER.drop);
      it.y = y - 620 * (1 - u * u);
      if (under && it.y > y - BOULDER.hangs) { it.hangs = true; it.t = 0; it.y = y - BOULDER.hangs; this.says.push('hangs'); return; }
      if (u >= 1) { this.due = !!this.lizard && !this.knows; if (it === this.it) this.tick = it.t - BOULDER.drop; lands(it.at, it.t - BOULDER.drop); }
    } else if (it.phase === 'sits') {
      // (it was there before he began: it waits for his first hop)
      if (this.row.waits && !this.began) { if (!this.due) it.t = 0; return; }
      // (THE LAST WALL: once it is on the step under the way out it stays there: it is his way up, and he may look at it as long as he likes.)
      if (it.at === this.row.short) { it.t = Math.min(it.t, B / 2); return; }
      const every = this.every(it.at) * B - BOULDER.leap;
      if (it.t >= every - 1e-6) { it.to = this.aimOf(it); it.phase = 'leap'; it.t -= every; this.says.push('leap'); }
    } else if (it.phase === 'cold') {
      const under = this.onIt && this.at === it.at, till = this.till(it) - 1e-6; /* (a tie of the beat and the clock is on the beat) */
      // (of two it takes up the beat of both again; whoever has just stepped off it has that beat to himself)
      if (two && it.t >= till && !under) { const m = this.tick % (2 * B), late = (it.t - till >= 0.034 || (!!this.hop && this.at === it.at)) && m >= B; it.phase = 'sits'; it.t = late ? m - 2 * B : m; this.says.push('wakes'); return; }
      if (it.t >= till && !under) { const over = it.t - till; it.phase = 'sits'; it.t = this.gives ? this.every(it.at) * B - BOULDER.leap - 0.3 /* (it goes there for him: off he steps, and off it goes, however often he has jumped on it) */ : over < 0.034 && !(this.hop && this.at === it.at) ? over : -0.94 * B; it.nap = undefined; /* (he was on it still: it takes a beat more, from the moment he is off) */ this.says.push('wakes'); }
    } else {
      const u = Math.min(1, it.t / BOULDER.leap), a = S[it.at], b = S[it.to];
      it.x = a.x + (b.x - a.x) * u; it.y = a.y + (b.y - a.y) * u - BOULDER.over * 4 * u * (1 - u);
      if (u >= 1) lands(it.to, it.t - BOULDER.leap);
    }
  }
  /** the lizard: it lands on the boulder's back soon after that came down, as he could */
  stepLizard(dt: number): void {
    const l = this.lizard, it = this.it;
    if (!l) return;
    l.t += dt;
    const home = this.row.show!, back = () => { Object.assign(l, { phase: 'back', t: 0, x0: l.x, y0: l.y }); }, fly = (x: number, y: number, u: number) => { l.x = l.x0 + (x - l.x0) * u; l.y = l.y0 + (y - l.y0) * u - LIZARD.over * 4 * u * (1 - u); };
    if (l.phase === 'home') {
      // (not onto him, nor while he is on his way onto it)
      if (!this.due || it?.phase !== 'sits' || it.t < LIZARD.after || this.whole || !Number.isNaN(this.beat) || this.hop?.to === it.at) return;
      this.due = false; Object.assign(l, { phase: 'over', t: it.t - LIZARD.after, x0: home.x, y0: home.y }); this.says.push('shows');
    }
    if (l.phase === 'over') {
      if (it?.phase !== 'sits') { back(); return; }
      const u = Math.min(1, l.t / LIZARD.hop); fly(it.x, it.y - BOULDER.top, u);
      if (u < 1) return;
      const s = this.steps[it.at]; if (s.red) s.land();
      it.phase = 'cold'; it.nap = LIZARD.cold; it.t = 0; Object.assign(l, { phase: 'on', t: 0 }); this.says.push('shown'); this.done();
    } else if (l.phase === 'on') { if (l.t >= LIZARD.on || this.at === it?.at) back(); }
    else if (l.phase === 'back') { const u = Math.min(1, l.t / LIZARD.hop); fly(home.x, home.y, u); if (u >= 1) Object.assign(l, { phase: 'home', t: 0 }); }
  }
  step(dt: number): void {
    if (this.why) {
      const y = this.why, q = this.place(this.row.start ?? FOOT), u = Math.min(1, (y.t += dt) / WHY.back); for (const s of this.steps) s.since += dt;
      this.x = y.x + (q.x - y.x) * u; this.y = y.y + (q.y - y.y) * u - WHY.over * 4 * u * (1 - u);
      for (const it of [this.it, this.mate]) if (it?.look && it.phase === 'sits') it.y = this.row.steps[it.at].y - WHY.on * Math.max(0, 1 - y.t / WHY.down);
      if (y.t >= (y.burnt ? WHY.burnt : WHY.s)) { if (this.it) this.it.look = undefined; this.again(); }
      return;
    }
    this.downFor = this.row.slant && this.below ? this.downFor + dt : 0;
    this.hung = this.still && [this.it, this.mate].some((q) => q?.hangs && q.at === this.at) ? this.hung + dt : 0;
    if (this.nope && (!this.still || (this.nope.t += dt) >= FLIP.nope.tries + FLIP.nope.shakes)) this.nope = null;
    // (he walks up to the wall's foot by himself)
    if (this.still && this.at === FOOT && this.x !== this.row.foot.x) { const d = this.row.foot.x - this.x; this.x = Math.abs(d) <= FLIP.walk * dt ? this.row.foot.x : this.x + Math.sign(d) * FLIP.walk * dt; }
    if (this.row.far && !this.whole && this.it && this.it.phase !== 'away') this.asked += dt;
    this.idle = this.still ? this.idle + dt : 0; if (!this.whole) this.here += dt;
    if (this.row.eases && this.still && !this.whole && Number.isNaN(this.beat) && this.ease()) { this.says.push('black'); this.done(); }
    if (!Number.isNaN(this.beat) && !this.whole) { this.beat += dt; if (this.beat >= FLIP.whole) { this.whole = true; for (const it of [this.it, this.mate]) if (it) this.stone(it); this.says.push('whole'); } }
    // (HELP: it would come down on him who stands there: it waits, and leaves him time when he moves again. Two of them wait together, for they keep one beat)
    const its = [this.it, this.mate], D = BOULDER.dares, shy = this.tries >= D.after && this.idle > D.stands && its.some((q) => q?.phase === 'sits' && this.aimOf(q) === this.at) && !its.some((q) => q?.phase === 'leap');
    if (shy) { const most = BOULDER.every * this.beatS - BOULDER.leap - D.again; for (const q of its) if (q?.phase === 'sits' && q.t > most) { this.tick -= q === this.it || this.it?.phase !== 'sits' ? q.t - most : 0; q.t = most; } }
    else { if (this.it && this.it.phase !== 'away' && this.it.phase !== 'drop') this.tick += dt; this.stepIt(dt, this.it); this.stepIt(dt, this.mate); }
    this.stepLizard(dt);
    const on = this.still && !this.onIt ? this.at : FOOT;
    this.steps.forEach((s, i) => {
      const was = s.heat;
      if (s.step(dt, i === on, this.hold)) this.sink(i);
      else if (s.heat >= this.hold - FLIP.warns && was < this.hold - FLIP.warns) this.says.push('warns');
      // (it ticks, faster as it goes)
      else if (s.heat > 0 && Math.floor((s.heat / this.hold) ** 1.5 * 6) !== Math.floor((was / this.hold) ** 1.5 * 6)) this.says.push('tick');
    });
    if (this.hop) {
      const h = this.hop, u = Math.min(1, (h.t += dt) / h.T);
      this.x = h.x0 + (h.x1 - h.x0) * u;
      this.y = h.y0 + (this.topOf(h.to) - h.y0) * u - h.over * 4 * u * (1 - u);
      if (u >= 1) { const over = h.t - h.T; this.land(h.to); for (const it of [this.it, this.mate]) if (it?.phase === 'cold' && it.t === 0) it.t = over; }
    } else if (this.fall) {
      const f = this.fall;
      f.v += FLIP.g * dt;
      this.y = Math.min(f.y, this.y + f.v * dt);
      if (this.y < f.y) return;
      if (f.to !== null) this.land(f.to); else { this.fall = null; this.says.push('burn'); this.tries++; this.burned++; const s = this.steps[this.row.start ?? -1]; if (s) s.gone = NaN; this.next = this.nope = null; this.why = { t: 0, x: this.x, y: this.y, burnt: true }; }
    }
  }
  /** it goes under him: he drops to the step right below, or to the ground, or into the lava */
  private sink(i: number): void {
    const a = this.row.steps[i];
    let to: number | null = null, y = this.row.bed;
    this.row.steps.forEach((b, k) => { if (b.y > a.y + 8 && b.y < y && Math.abs(b.x - a.x) < FLIP.w / 2 && this.steps[k].there && !this.row.far?.includes(k)) { to = k; y = b.y; } });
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
  if (r.start === undefined && !flipNext(r, FOOT).length) out.push(`${at}: no step is one flick from its foot`);
  const seen = new Set<number>([r.start ?? FOOT]), q = [r.start ?? FOOT];
  while (q.length) for (const n of flipNext(r, q.pop()!)) if (!seen.has(n)) { seen.add(n); q.push(n); }
  // (its own step may be out of his reach: it comes down there, and that turns it)
  r.steps.forEach((s, i) => { if (!seen.has(i) && !r.far?.includes(i) && !(i === r.boulder && r.keeps?.includes(i))) out.push(`${at}: no way of flicks to the step at ${s.x}, ${s.y}`); });
  if (r.boulder !== undefined && r.far?.some((i) => !boulderNext(r)[i].length)) out.push(`${at}: the boulder cannot come to a far step`);
  if ((r.short === undefined) !== (r.out === undefined)) out.push(`${at}: a way out is the last wall's, and it is a step short`);
  if (r.short !== undefined && r.out && (Math.abs(r.out.x - r.steps[r.short].x) !== FLIP.dx || Math.abs(r.steps[r.short].y - BOULDER.top - BOULDER.up - r.out.y) > 1)) out.push(`${at}: its way out is not one flick from the top of the boulder`);
  if (!out.length && r.boulder === undefined && r.short === undefined && fewest(r) === null) out.push(`${at}: it cannot be made black`);
  return out;
}
/** the fewest landings that make it black, with this first step (unset: any), or null */
export function fewest(r: FlipRow, first?: number): number | null {
  const n = r.steps.length, full = (1 << n) - 1, next = r.steps.map((_, i) => flipNext(r, i)), foot = flipNext(r, FOOT), key = (m: number, a: number) => m * 16 + a + 1;
  const m0 = [...(r.black ?? []), ...(r.start === undefined ? [] : [r.start])].reduce((m, i) => m | (1 << i), 0), far = new Map<number, number>([[key(m0, r.start ?? FOOT), 0]]), q: Array<[number, number]> = [[m0, r.start ?? FOOT]];
  for (let k = 0; k < q.length; k++) {
    const [m, a] = q[k], d = far.get(key(m, a))!;
    for (const b of k === 0 && first !== undefined ? [first] : a === FOOT ? foot : next[a]) {
      const m2 = b === FOOT ? m : m ^ (1 << b), d2 = d + (b === FOOT ? 0 : 1);
      if (m2 === full) return d2;
      if (!far.has(key(m2, b))) { far.set(key(m2, b), d2); q.push([m2, b]); }
    }
  }
  return null;
}

/**
 * A LEAN AND A FLICK TOGETHER ARE ONE HOP, whichever comes first, of one thumb or of two: everywhere else that is a jump to the side. A plain one (level, or straight) that could mean two steps waits a moment for its other
 * half; who has just been heard hears no second half as a hop of its own.
 */
export class FlickPair {
  private half: { x: number; y: number; t: number } | null = null;
  private last = { x: 0, y: 0, ago: Infinity };
  constructor(private readonly torn: (x: number, y: number) => boolean, private readonly go: (x: number, y: number) => void) {}
  private plain(x: number, y: number): 'level' | 'straight' | null { return Math.abs(y) < FLIP.plain ? 'level' : Math.abs(x) < FLIP.plain ? 'straight' : null; }
  private say(x: number, y: number) { this.half = null; this.last = { x, y, ago: 0 }; this.go(x, y); }
  /** (x and y: a way, one long) */
  hear(x: number, y: number) {
    const p = this.plain(x, y), h = this.half, l = this.last;
    if (h) { const q = this.plain(h.x, h.y); if (p === q) return; const side = q === 'level' ? h.x : x, up = q === 'level' ? y : h.y; this.say(0.66 * Math.sign(side), 0.75 * Math.sign(up)); return; }
    if (l.ago < FLIP.pair && x * l.x + y * l.y > -0.3) return;
    if (p && this.torn(x, y)) { this.half = { x, y, t: 0 }; return; }
    this.say(x, y);
  }
  step(dt: number) { this.last.ago += dt; const h = this.half; if (h && (h.t += dt) >= FLIP.pair) this.say(h.x, h.y); }
  reset() { this.half = null; this.last.ago = Infinity; }
}
/**
 * ONE THUMB, ONE FLICK, ONE STEP. A long slide is still one: the thumb says a way when it has gone FLIP.flick px, and the next only once it has turned, or lifted. So a thumb that never leaves the
 * glass plays too: and as it comes back to where its flick began that is only its way back, and says nothing; past there it is a flick the other way.
 */
export class FlickThumb {
  private id: number | null = null;
  /** where the next flick is measured from, and where the last one began */
  private x = 0; private y = 0;
  private x0 = 0; private y0 = 0;
  private said: { x: number; y: number } | null = null;
  private back = false;
  constructor(private readonly onFlick: (x: number, y: number) => void) {}
  down(id: number, x: number, y: number) { this.id = id; this.x = x; this.y = y; this.said = null; this.back = false; }
  move(id: number, x: number, y: number) {
    if (id !== this.id) return;
    const dx = x - this.x, dy = y - this.y, d = Math.hypot(dx, dy), s = this.said, on = s ? dx * s.x + dy * s.y : 0;
    // (on along the way it has said: that is the same flick, and the next is measured from the furthest it got)
    if (s && !this.back && on > FLIP.turn * d) { if (d > 2) { this.x = x; this.y = y; } return; }
    if (d < (this.back || s ? FLIP.flick * 0.7 : FLIP.flick)) return;
    if (s && on < -FLIP.straight * d && (x - this.x0) * s.x + (y - this.y0) * s.y > -FLIP.flick) { this.back = true; this.x = x; this.y = y; return; }
    if (d < FLIP.flick) return;
    this.x0 = this.x; this.y0 = this.y;
    this.x = x; this.y = y; this.said = { x: dx / d, y: dy / d }; this.back = false;
    this.onFlick(dx / d, dy / d);
  }
  up(id: number) { if (id === this.id) { this.id = this.said = null; this.back = false; } }
  reset() { this.id = this.said = null; this.back = false; this.pressed.reset(); }
  /** THE KEYS (ENG-W6MUD): an arrow pressed is a flick its way, and with another held one between the two: Left held and Up pressed again and again climbs to the left. Jump is Up. Left and Up together are one (FlickPair) */
  keys(h: KeysHeld, dt: number) {
    const q = this.pressed.since(h, dt);
    if (!q.left && !q.right && !q.up && !q.down) return;
    const x = Number(h.right) - Number(h.left), y = Number(h.down) - Number(h.up);
    if (x || y) this.onFlick(x && y ? 0.66 * x : x, x && y ? 0.75 * y : y);
  }
  private readonly pressed = new KeyPresses();
}
