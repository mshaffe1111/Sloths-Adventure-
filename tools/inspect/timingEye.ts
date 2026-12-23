/**
 * A HUMAN EYE ON TIMED PIECES (ENG-BOTS2, 12-22; the lead, for Matt's "factor in difficulty as we go"). The bots read a timed piece's true
 * clock, so they never misjudged one and "0 tries lost" said nothing about how hard it is. With the eye a bot does what a person does: he
 * watches the piece go round once, then sets off on his own count, a little early or a little late; and after a miss there he is twice as good.
 *   - WATCHES ONE CYCLE: the kid and the child at every new piece; the middle and the adult only at the first of each kind; the expert never.
 *   - HIS ERROR, drawn for each set-off from the run's seed and this file's own dice (no other draw of the bot's moves): normal, by tier
 *     (SPREAD, one standard deviation), cut at 2.5. Plus is early: he takes the piece to be that much further on than it is.
 *   - LEARNS: a miss within MISS_S of setting off (a life, a heart, a put-back, a fall under where he meant to land) halves his error at that piece.
 * SOURCE OF THE SPREADS: none we hold measures how well a person judges when a cycle comes round. The nearest are thumb LAGS after a thing is
 * seen (GEMINI-PCG-RESEARCH.md: 0.065 s on the Easy kid, 0.030 s on the Normal adult; MATT-RESEARCH-2026-11-04.md: taps within 0.1 s), too small
 * for a count kept in the head. So these are the lead's starting numbers (12-22), to be set from testers' misses when there are any.
 * WHERE: World 5's own hand-made levels only (`on`: 'levels'). A piece's toy keeps the exact bot, for it proves the piece is fair. Every other
 * stage never asks: no timed-piece skill runs there.
 */
export const EYE: { on: 'levels' | 'all' | 'none' } = { on: 'levels' };
export const SPREAD: Record<string, number> = { child: 0.3, kid: 0.2, middle: 0.15, adult: 0.1, expert: 0.05 };
const WATCH: Record<string, 'each' | 'kind' | 'never'> = { child: 'each', kid: 'each', middle: 'kind', adult: 'kind', expert: 'never' };
/** s: a setback this soon after he set off was that piece's; px: down on a floor this far under where he meant to land is a fall; this far on from where he landed he is past it */
const MISS_S = 4, FELL = 90, MOVED_ON = 90;

interface Look { since: number; watched: boolean; n: number; misses: number; err: number | null }
export interface EyeHost { seed: number; who: { name: string }; harms: { length: number }; sim: { t: number; p: { x: number; y: number; grounded: boolean }; stage: unknown } }

/** this error's dice (0..1): the run's seed, the piece and the count, mixed; never Math.random and never the bot's own stream */
function dice(seed: number, piece: string, n: number): number {
  let h = 2166136261 ^ Math.imul(seed, 2654435761);
  for (const c of `${piece}#${n}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  h = Math.imul(h ^ (h >>> 13), 3266489917);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export class TimingEye {
  readonly tier: string;
  private looks = new Map<string, Look>();
  private kinds = new Set<string>();
  /** `land`: he means to come down at `y`; `at`: where he did (x). Down there and moved on from it, that set-off is over */
  private last: { piece: string[]; t: number; y: number; harms: number; land: boolean; at?: number } | null = null;
  private was: { x: number; y: number } | null = null;
  constructor(tier: string, readonly seed: number) {
    this.tier = tier.toLowerCase();
  }
  private at(piece: string): Look {
    let l = this.looks.get(piece);
    if (!l) this.looks.set(piece, (l = { since: -1, watched: false, n: 0, misses: 0, err: null }));
    return l;
  }
  /** how far wrong he has the piece's clock at this set-off (s, plus: early) */
  err(piece: string): number {
    const l = this.at(piece);
    if (l.err === null) {
      const a = dice(this.seed, piece, 2 * l.n), b = dice(this.seed, piece, 2 * l.n + 1);
      const g = Math.sqrt(-2 * Math.log(Math.max(a, 1e-9))) * Math.cos(2 * Math.PI * b);
      l.err = Math.max(-2.5, Math.min(2.5, g)) * (SPREAD[this.tier] ?? 0) * 0.5 ** l.misses;
    }
    return l.err;
  }
  /** he stands by the piece, which goes round every `cycle` s: has he watched it round, as his tier does? */
  watched(kind: string, piece: string, cycle: number): boolean {
    const l = this.at(piece);
    if (l.watched) return true;
    const how = WATCH[this.tier] ?? 'never';
    if (l.since < 0) l.since = this.now;
    l.watched = how === 'never' || (how === 'kind' && this.kinds.has(kind)) || this.now - l.since >= cycle;
    if (l.watched) this.kinds.add(kind);
    return l.watched;
  }
  /** he sets off for it now, to come down at height `to` (none: a run past it, or a ride): the next time he judges it, he judges it afresh */
  went(piece: string | string[], to?: number): void {
    // (more than one: two flowers on one crossing. Only the first was judged afresh and learned from; his mistake at the second stood for good)
    const all = [piece].flat();
    for (const q of all) { const l = this.at(q); l.n++; l.err = null; }
    this.last = { piece: all, t: this.now, y: to ?? this.here.y, harms: this.here.harms, land: to !== undefined };
  }
  /** he has set off for it within `secs`: on his way, not choosing again */
  going(piece: string, secs: number): boolean {
    return !!this.last?.piece.includes(piece) && this.now - this.last.t < secs;
  }
  /** he was caught by it (a pour): its miss, once */
  miss(): void {
    if (!this.last) return;
    for (const q of this.last.piece) this.at(q).misses++;
    this.last = null;
  }
  /** the misses so far, at one piece or at all of them, and how often he has set off */
  missesAt(piece?: string): number {
    return piece !== undefined ? this.looks.get(piece)?.misses ?? 0 : [...this.looks.values()].reduce((n, l) => n + l.misses, 0);
  }
  get offs(): number {
    return [...this.looks.values()].reduce((n, l) => n + l.n, 0);
  }
  private now = 0;
  private here = { y: 0, harms: 0 };
  /** every frame, before he decides */
  frame(t: number, p: { x: number; y: number; grounded: boolean }, harms: number): void {
    this.now = t;
    const L = this.last, w = this.was;
    this.here = { y: p.y, harms };
    this.was = { x: p.x, y: p.y };
    if (!L) return;
    if (L.land && L.at === undefined && p.grounded && t - L.t > 0.15 && Math.abs(p.y - L.y) < 40) L.at = p.x;
    if (t - L.t > MISS_S || (L.at !== undefined && Math.abs(p.x - L.at) > MOVED_ON)) { this.last = null; return; }
    if (harms > L.harms || (w && Math.hypot(p.x - w.x, p.y - w.y) >= 100) || (p.grounded && p.y > L.y + FELL)) this.miss();
  }
}

const eyes = new WeakMap<object, TimingEye>();
/** the eye of this run, brought up to this frame; null where the bot keeps the exact clock (a toy, every stage outside World 5's own levels) */
export function eyeOf(ft: EyeHost): TimingEye | null {
  const sim = ft.sim, c = (sim.stage as { config?: { id?: string; worldIndex?: number } }).config;
  // (World 5's own levels are 5-1 to 5-10; a piece's toy is numbered past them)
  const level = c?.worldIndex === 5 && Number(String(c.id).split('-')[1]) <= 10;
  if (EYE.on === 'none' || (EYE.on === 'levels' && !level)) return null;
  let eye = eyes.get(sim);
  if (!eye) eyes.set(sim, (eye = new TimingEye(ft.who.name, ft.seed)));
  eye.frame(sim.t, sim.p, ft.harms.length);
  return eye;
}
