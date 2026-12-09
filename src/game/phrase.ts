/**
 * phrase — THE ONE CLOCK's bar and a phrase's start (ENG-34A; the lead's ruling "ONE CLOCK", reference/plans/3-4-PIECES.md).
 *
 * The stage's tempo (tempo.ts: game time, its bar and its ONE) is the only clock. Bar k starts at game time k x bar, and that moment
 * is its ONE: the drum's BOOM (audio/drum.ts drumHits), every liana's lock (tempo.ts layTempo), every clock held to the beat
 * (tempoFaults). A PHRASE is a span of bars ON that clock, never a clock of its own:
 *
 *   - a stage lays LISTENING LEDGES as data (`GeneratedStage.ledges`): a still stretch of floor, and how many bars its phrase runs;
 *   - a phrase STARTS on the first ONE at or after the moment he steps off its ledge;
 *   - back on the ledge (he walked back, or any put-back set him there) the phrase is not started: it starts again on the first ONE
 *     after he steps off again. A lost heart or life while a phrase is counting in or playing ends that run of it at once;
 *   - the first time he stands on a ledge it becomes the place a lost heart or life puts him back (the engine, PieceHost.respawnAt's
 *     rule: only when it is further on than the place he holds).
 *
 * Every time is worked out by INDEX (k x bar), never by summing steps, so a phrase, a liana and the drum cannot drift apart: nothing
 * else ticks. What a piece reads is `StageBar` (PieceHost.bar): phraseStart(ledge), barOf(t), beatOf(t).
 *
 * Pure (no canvas, no engine, no stage ids): the engine steps it once a fixed step, right after the clock.
 */
import { tempoBar, tempoBeat, type TempoSpec } from './tempo.ts';
import type { Platform } from './types.ts';

/** a listening ledge (data: a direct level's `ledges` row, GeneratedStage.ledges) */
export interface ListeningLedge {
  /** its name in the stage: what a piece asks its phrase by */
  id: string;
  /** the stretch of floor (world x) and the y of its top (a direct level's `floor`) */
  x0: number;
  x1: number;
  floor: number;
  /** how many bars its phrase runs */
  bars: number;
}

export const LEDGE = {
  /** how near the ledge's top his feet must be to be standing on it (px; ride.ts RIDE.snap) */
  snap: 4,
  /** once on it he is still AT it while his feet are no more than this over its top (px): a hop on the spot, a double jump (185 px,
   *  physics.ts DOUBLE_RISE) never starts the phrase; a jump that carries him past its end does, as he passes the end */
  over: 200,
  /** ... and no more than this under it (px): a step down off it is off it */
  under: 12,
  /** a ledge is never narrower than this (px): room to stand and listen without a foot over its end */
  minW: 120,
} as const;

/** how far a time may lie under a ONE and still be that ONE (s): float dust from the fixed step's sum, never play */
const EPS = 1e-9;

/** him, as the phrase reads him each step: his middle (x), his feet (y), on the ground, and holding anything (a climb, a liana, a root) */
export interface PhraseBody { x: number; y: number; grounded: boolean; holding: boolean }

/** one ledge's phrase, as a piece reads it */
export interface PhraseRead {
  /** he is at the ledge now (listening): the phrase is not started */
  listening: boolean;
  /** the game time of the phrase's ONE; null while he listens on the ledge, before he has ever stepped off it, and after a put-back
   *  ended its run */
  start: number | null;
  /** the game time its last bar ends (start + bars x bar), or null with `start` */
  end: number | null;
  /** how many times it has started (0: never). A new number is a new try: what a piece judged on the last one is put back */
  run: number;
  /** its length in bars */
  bars: number;
}

/** what a piece reads of the stage's bar (PieceHost.bar; null on a stage with no tempo) */
export interface StageBar {
  /** one bar and one beat on this setting (s), and the beats in a bar */
  readonly bar: number;
  readonly beat: number;
  readonly beats: number;
  /** which bar game time `t` is in: bar 0 starts at game time 0, bar k at k x bar, and that moment is its ONE */
  barOf(t: number): number;
  /** which beat of its bar game time `t` is in: 0 is ONE, then 1 .. beats - 1 */
  beatOf(t: number): number;
  /** the game time of the first ONE at or after `t` */
  oneAfter(t: number): number;
  /** the game time of the ONE the phrase of listening ledge `ledge` starts on: the first ONE after he last stepped off it. null while
   *  it is not started (PhraseRead.start). An id the stage does not lay throws */
  phraseStart(ledge: string): number | null;
  /** the whole read of that ledge's phrase */
  phrase(ledge: string): PhraseRead;
  /** the stage's listening ledges, in the order laid */
  readonly ledges: readonly ListeningLedge[];
}

interface Run { ledge: ListeningLedge; at: boolean; start: number | null; run: number }

/** the stage's bar, running: made at the stage's start, stepped by the engine each fixed step (after the clock's), told of every put-back */
export class BarRun implements StageBar {
  readonly bar: number;
  readonly beat: number;
  readonly beats: number;
  readonly ledges: readonly ListeningLedge[];
  private readonly runs: Run[];

  constructor(tempo: TempoSpec, easy: boolean, ledges: readonly ListeningLedge[] = []) {
    this.bar = tempoBar(tempo, easy);
    this.beat = tempoBeat(tempo, easy);
    this.beats = tempo.beats;
    this.ledges = ledges;
    this.runs = ledges.map((ledge) => ({ ledge, at: false, start: null, run: 0 }));
  }

  barOf(t: number): number { return Math.floor(t / this.bar + EPS); }
  beatOf(t: number): number { return ((Math.floor(t / this.beat + EPS) % this.beats) + this.beats) % this.beats; }
  // (+ 0: the ONE at game time 0 is 0, never -0)
  oneAfter(t: number): number { return Math.ceil(t / this.bar - EPS) * this.bar + 0; }

  private of(ledge: string): Run {
    const r = this.runs.find((q) => q.ledge.id === ledge);
    if (!r) throw new Error(`no listening ledge named ${ledge} in this stage`);
    return r;
  }
  phraseStart(ledge: string): number | null { return this.of(ledge).start; }
  phrase(ledge: string): PhraseRead {
    const r = this.of(ledge);
    return { listening: r.at, start: r.start, end: r.start === null ? null : r.start + r.ledge.bars * this.bar, run: r.run, bars: r.ledge.bars };
  }

  /** the ledge whose phrase is counting in or playing at game time `t` (he stepped off it, and its last bar has not ended), or null: what
   *  a soft fall puts him back on (engine.ts softFall; the lead's ruling, ENG-34A) */
  during(t: number): ListeningLedge | null {
    const r = this.runs.find((q) => !q.at && q.start !== null && t < q.start + q.ledge.bars * this.bar - EPS);
    return r ? r.ledge : null;
  }

  /**
   * One fixed step at game time `t`. Returns the ledge he has just come to stand on (the engine makes it his put-back place), or null.
   * He comes ONTO a ledge by standing on it; he is still at it through a hop on the spot (LEDGE.over); he steps OFF it when his middle
   * passes either end, when he takes hold of anything, or when his feet leave its height. Stepping off starts its phrase on the next ONE.
   */
  step(p: PhraseBody, t: number): ListeningLedge | null {
    let came: ListeningLedge | null = null;
    for (const r of this.runs) {
      const l = r.ledge;
      const over = p.x >= l.x0 && p.x <= l.x1;
      if (!r.at) {
        if (over && p.grounded && Math.abs(p.y - l.floor) <= LEDGE.snap) {
          r.at = true;
          r.start = null;
          came = l;
        }
        continue;
      }
      if (over && !p.holding && p.y >= l.floor - LEDGE.over && p.y <= l.floor + LEDGE.under) continue;
      r.at = false;
      r.start = this.oneAfter(t);
      r.run++;
    }
    return came;
  }

  /**
   * He has been put back at (x, feet y) at game time `t` (a lost heart or life, a soft fall): a phrase counting in or playing ends its
   * run here (it is not started: it starts again when he steps off its ledge), and a ledge that holds the place he is put back on is
   * listening at once, so the phrase is never read as running through the dark of a put-back.
   */
  putBack(x: number, y: number, t: number): void {
    for (const r of this.runs) {
      const l = r.ledge;
      if (r.start !== null && t < r.start + l.bars * this.bar - EPS) r.start = null;
      if (r.at) r.start = null;
      r.at = x >= l.x0 && x <= l.x1 && Math.abs(y - l.floor) <= LEDGE.snap;
      if (r.at) r.start = null;
    }
  }
}

/** whether a ledge's SCORE has shown in full (every thread of its phrase woken in order while he stood still on it): the thread piece
 *  marks it each step (pieces/threadPiece.ts), the ledge's glow reads it (pieces/ledgePiece.ts: steady once it has). By the stage */
const SHOWN = new WeakMap<object, Set<string>>();
export function markScore(stage: object, ledge: string, shown: boolean): void {
  let s = SHOWN.get(stage);
  if (!s) SHOWN.set(stage, (s = new Set()));
  if (shown) s.add(ledge);
  else s.delete(ledge);
}
export const scoreShown = (stage: object, ledge: string): boolean => !!SHOWN.get(stage)?.has(ledge);

const near = (a: number, b: number): boolean => Math.abs(a - b) <= 0.5;

/**
 * What is wrong with a stage's listening ledges, in words (none: they may be laid). A ledge needs the stage's tempo (its phrase is
 * counted in bars); a name of its own; a whole number of bars, one or more; room to stand (LEDGE.minW); a floor that STAYS under the
 * whole of it at its height (never a pad, a crumbling plank or a ride: a ledge is where he may stand as long as he likes); and no
 * other ledge on the same stretch of the same floor.
 */
export function ledgeFaults(ledges: readonly ListeningLedge[], platforms: readonly Platform[], tempo: TempoSpec | undefined): string[] {
  const out: string[] = [];
  if (ledges.length && !tempo) out.push(`a listening ledge needs the stage's tempo (its phrase is counted in bars): the stage has none`);
  ledges.forEach((l, i) => {
    const at = `the listening ledge '${l.id}' at x ${Math.round(l.x0)}-${Math.round(l.x1)}`;
    if (!l.id) out.push(`the listening ledge at x ${Math.round(l.x0)}-${Math.round(l.x1)}: it has no name`);
    if (ledges.findIndex((q) => q.id === l.id) !== i) out.push(`${at}: another ledge has its name`);
    if (!Number.isInteger(l.bars) || l.bars < 1) out.push(`${at}: its phrase runs ${l.bars} bars, not a whole number of one or more`);
    if (!(l.x1 - l.x0 >= LEDGE.minW)) out.push(`${at}: ${Math.round(l.x1 - l.x0)} px wide, under the ${LEDGE.minW} px he needs to stand and listen`);
    const still = platforms.some((q) => !q.pad && !q.ride && !q.drift && !q.wheel && !q.lift && q.type !== 'fragile' && q.type !== 'moving' && near(q.y, l.floor) && q.x <= l.x0 + 0.5 && q.x + q.width >= l.x1 - 0.5);
    if (!still) out.push(`${at}: no floor that stays lies under the whole of it at y ${Math.round(l.floor)}`);
    for (const q of ledges.slice(0, i)) if (near(q.floor, l.floor) && q.x0 < l.x1 && l.x0 < q.x1) out.push(`${at}: it overlaps the ledge '${q.id}' on the same floor`);
  });
  return out;
}
