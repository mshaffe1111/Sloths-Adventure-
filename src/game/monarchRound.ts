/**
 * monarchRound — BE THERE FIRST (8-10, round three; reference/design/v2/w8-boss.md; DIRECT-65). The dark is getting thin, and she is tired: she stops for him no more, but flies her round, from perch to
 * perch, always the same. Awake he only hears her pass. Eyes shut he sees the round, and where she is on it. So he does not go to her: he goes where she is GOING TO BE, hangs himself up there, and
 * shuts his eyes. For two rounds he shut them to stop her; now he shuts them so that she will come.
 *   Shut (half is enough) as she comes: she hangs herself up beside him and reads. Open: she takes him. From the moment his thumb lifts she may not.
 *   A PAGE AT A PLACE: where she has read to him she comes no more: three pages, three trees. With one tree left she flies out from it and comes back, once and again. So for every page he has to go (the lead, 12-26: a cold player had all three from one bough, only waiting).
 *   DOT'S FOUR BEATS count her last seconds, and only when it is HIS perch she is coming to: so they tell him too that he chose right. At white: two pages, as ever.
 * Pure. pieces/monarchPiece.ts runs and draws it.
 */
import { Monarch, MONARCH, type Dreams, type Him, type MonarchEvent, type MonarchRow } from './monarch.ts';

export const ROUND = {
  /** from one perch to the next, and how long she hangs there (s): once round is 10 s, no more, for whoever stays where he missed her (W8-PITCH-1: 21 s was a wait) */
  flies: { normal: 2.9, easy: 3.6 }, rests: { normal: 0.4, easy: 0.7 }, /* (Easy: a quarter slower, and time to see her sit; the lead, 12-24) */
  /** the four beats, so long before she is there (s): even, as in round one */
  beats: [2.8, 2.1, 1.4], dare: 0.7,
  /** he has a bough only since so long as she lands: he came too late, she takes nobody who is just coming (s) */
  late: 1,
  /** a second flick so soon after he took hold does not let go (s) */
  keeps: 0.5,
  /** she lands without him: so near he was going for her (px), or she lands so many times running and he hangs nowhere: "Be there first."; and again, if that goes on, every so many */
  miss: 380, misses: 3, again: 7,
  /** the first of all sets out after (s) */
  begins: 1.6,
  /** let go of a perch, he does not take hold again for (s) */
  free: 0.6,
  /** with one tree left: so far out she flies from it before she comes back (px) */
  out: 420,
  /** twice round without a page: her light is seen, eyes open too */
  shows: 2,
} as const;

export class MonarchRound extends Monarch {
  /** the stops where she has read to him */
  private readAt: number[] = [];
  /** which stop of her round she is at, or on her way to */
  k = 0;
  /** the stop he hangs at */
  hold: number | null = null;
  /** the stop he saw her on her way to, as he slept */
  known = -1;
  /** times round since the last page */
  rounds = 0;
  private free = 0;
  /** he has hung here for so long (s) */
  held = 0;
  /** Dot has to say it, once: he goes to where she is */
  tells = false; private lands = 0; private told = false;
  /** times she has read by him */
  visits = 0;
  /** HOW ONE GETS TWO, once: after his first single page, whenever he next sleeps long enough, till he has seen it to its end (a quick one runs on: W8-PITCH-1), a flight he watches has himself in it at her ring, who shuts his eyes just before she is there, and two pages */
  how: 'no' | 'on' | 'done' = 'no'; howAt = 0; /** since she was there (s) */ howT = 0;
  private lifted = Infinity;
  constructor(row: MonarchRow, easy: boolean) { super(row, easy); const q = this.stop(this.stops.length - 1); this.x = q.x; this.y = q.y; }
  get stops(): readonly number[] { return this.row.round![this.easy ? 'easy' : 'normal']; }
  stop(k: number) { const n = this.stops.length; return this.row.perches[this.stops[((k % n) + n) % n]]; }
  get flies() { return ROUND.flies[this.easy ? 'easy' : 'normal']; }
  /** once round (s) */
  get lap() { return this.stops.length * (this.flies + ROUND.rests[this.easy ? 'easy' : 'normal']); }
  /** so long yet till she is at her next stop (s) */
  get eta() { return this.mode === 'comes' ? Math.max(0, this.flies - this.t) : Infinity; }
  /** she is on her way to him */
  get tohim() { return this.mode === 'comes' && this.hold === this.k; }
  /** his eyes open too: her light on its way */
  get shown() { return this.rounds >= ROUND.shows; }
  override dares(_him?: Him): boolean { return this.tohim && (this.off > 0 ? this.lifted : this.eta) <= ROUND.dare; }
  override hum(him: Him) {
    const d = this.near(him), u = Math.max(0, Math.min(1, 1 - (d - 120) / 1180)), side = Math.max(-1, Math.min(1, (this.x - him.x) / 400));
    if (this.mode === 'reads') return { level: 0, close: 1, side };
    const s = Math.max(0, Math.min(1, (this.off - MONARCH.half) / (MONARCH.asleep - MONARCH.half))), level = 0.3 + 0.46 * u * u;
    return { level: level + (1 - level) * s, close: u + (1 - u) * s, side };
  }
  /** a flick: he lets go of the bough */
  drops() { this.hold = null; this.free = ROUND.free; }
  /** the stop he has hopped up to: beside her too, if she hangs there: he takes hold, and does not fall past her */
  catches(him: Him): number | null {
    const B = MONARCH.beside; if (him.grounded || this.free > 0 || this.has) return null;
    for (let i = 0; i < this.stops.length; i++) { const q = this.stop(i), under = him.y - q.y; if (Math.abs(him.x - q.x) < B.across && under > B.under[0] && under < B.under[1]) return i; }
    return null;
  }
  private missed() { if (!this.told) this.told = this.tells = true; }
  /** the stop after `k`: none where she has read to him. Whether he hangs there or not: what he sees asleep stays true whatever he does */
  after(k: number) { const n = this.stops.length; for (let i = 1; i < n; i++) if (!this.passes((k + i) % n)) return (k + i) % n; return k; }
  passes(a: number) { return this.readAt.includes(a) && this.readAt.length < this.stops.length; }
  /** her way from one place to another, `u` of it flown: a shallow arc; from the last tree back to it, out over the wood and home */
  way(a: { x: number; y: number }, b: { x: number; y: number }, u: number) {
    if (Math.abs(a.x - b.x) > 1) return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u - 50 * Math.sin(Math.PI * u) };
    const out = Math.sign((this.row.x0 + this.row.x1) / 2 - b.x) || 1; return { x: b.x + out * ROUND.out * (1 - Math.cos(2 * Math.PI * u)) / 2, y: b.y + 45 * Math.sin(2 * Math.PI * u) };
  }
  /** the way she looks as she flies */
  get faces(): 1 | -1 { const q = this.stop(this.k), u = Math.min(1, this.t / this.flies); if (this.mode !== 'comes') return q.x < this.x ? -1 : 1; return this.way(this.from, q, Math.min(1, u + 0.02)).x < this.way(this.from, q, Math.max(0, u - 0.02)).x ? -1 : 1; }
  get then() { return this.after(this.k); }
  private sails() { const to = this.then; if (to <= this.k) this.rounds++; this.k = to; this.fly(); }
  private fly() { this.from = { x: this.x, y: this.y }; this.up = 0; this.count.comes++; this.go('comes'); }

  override step(dt: number, him: Him, thumb: boolean, _facing: 1 | -1, _dream?: Dreams): MonarchEvent[] {
    const out: MonarchEvent[] = [], was = this.off;
    this.t += dt; this.free = Math.max(0, this.free - dt);
    this.off = this.has || thumb ? 0 : this.off + dt;
    if (was < MONARCH.half && this.half) out.push('half');
    if (was < MONARCH.asleep && this.asleep) out.push('asleep');
    if (this.hold === null) { this.hold = this.catches(him); this.held = 0; if (this.hold !== null) { this.lands = 0; if (this.mode === 'hangs' && this.k === this.hold) this.missed(); } } else this.held += dt;
    if (!was && this.off > 0) this.lifted = this.tohim ? this.eta : Infinity;
    if (this.asleep) this.known = this.mode === 'comes' ? this.k : this.then;
    if (this.how === 'no' && this.asleep && this.mode === 'comes' && this.eta > 1.2 && this.visits > 0 && !this.count.dared && !this.easy && this.rest > 0 && this.hold !== this.k) { this.how = 'on'; this.howAt = this.k; this.howT = -this.eta; }
    // (it stays 1.4 s after she is there: long enough to see the two pages; whoever opens his eyes before that sees it another time)
    if (this.how === 'on') { this.howT += dt; if (this.howT > 1.4) this.how = 'done'; else if (!this.half) this.how = this.howT > 0.5 ? 'done' : 'no'; }
    switch (this.mode) {
      case 'waits': if (this.t >= (this.count.comes ? 0 : ROUND.begins)) { this.fly(); out.push('comes'); } break;
      case 'comes': {
        const q = this.stop(this.k), u = Math.min(1, this.t / this.flies);
        ({ x: this.x, y: this.y } = this.way(this.from, q, u));
        if (this.tohim) { const n = ROUND.beats.filter((b) => this.eta <= b).length; if (n > this.up) { this.up = n; out.push('feather'); } }
        if (u < 1) break;
        this.x = q.x; this.y = q.y; this.perch = q;
        if (this.hold !== this.k) { if (this.hold === null && ++this.lands % ROUND.again === ROUND.misses) this.tells = this.told = true; else if (this.near(him) < ROUND.miss) this.missed(); this.go('hangs'); out.push('hangs'); break; }
        if (this.half) { this.gives = this.lifted <= ROUND.dare ? Math.min(2, this.rest) : 1; if (this.gives > 1) this.count.dared++; this.misses = 0; this.rounds = 0; this.readAt.push(this.k); this.visits++; this.go('reads'); out.push('beside'); break; }
        // (his thumb is off, his eyes not yet half shut: she hovers there, and may not take him)
        if (this.off > 0) { this.t = this.flies; break; }
        if (this.held < ROUND.late) { this.missed(); this.go('hangs'); out.push('hangs'); break; }
        if (!this.spared) { this.spared = true; this.hold = null; this.free = 2; this.go('stands'); out.push('stands'); break; }
        this.count.taken++; this.misses++; this.hold = null; this.from = { x: him.x, y: him.y }; this.go('carries'); out.push('taken');
        if (this.misses === MONARCH.help.after) out.push('help');
        break;
      }
      case 'stands': if (this.t >= MONARCH.stands) { out.push('leaves'); this.sails(); } break;
      case 'hangs': if (this.t >= ROUND.rests[this.easy ? 'easy' : 'normal']) { out.push('moves'); this.sails(); } break;
      case 'reads':
        if (this.t < MONARCH.reads) break;
        this.pages++; out.push('page');
        if (this.pages >= this.need) { this.go('won'); out.push('won'); } else if (--this.gives > 0) { this.go('reads'); out.push('beside'); } else { this.drops(); out.push('leaves'); this.sails(); }
        break;
      case 'carries': if (this.t >= MONARCH.carries) { out.push('down'); this.sails(); } break;
    }
    return out;
  }
  override again() { this.off = 0; this.hold = null; this.up = 0; this.known = -1; this.rounds = 0; this.misses = Math.min(this.misses, MONARCH.help.after); const q = this.stop(this.k - 1); this.x = q.x; this.y = q.y; this.fly(); }
}
