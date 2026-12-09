/**
 * humReplay — the EXIT REPLAY and the PER-PHRASE TALLY of a stage's hum (3-4, ENG-34D; the board's rows 10 and 11, 3-4.md s5).
 *
 *   - the RECORD is the thread piece's played list (pieces/threadPiece.ts `played`, every note in order, kept across a respawn). His
 *     PERFORMANCE is the last take of each note of a phrase: for every note (a thread, or a knot of a hum climb) the last time he played
 *     it, in the order he played those. A lone thread (no phrase) is no part of the song: it is not replayed and not tallied;
 *   - the REPLAY plays that performance back at the exit (the lead's ruling, 9:45 PM 12-08: "you hear the song you just played"): from
 *     the first beat of the stage after the door, every note in the order he played it, evenly spaced, with a rest of one note's space
 *     where one phrase gives way to the next, so it reads as a quick run of the tune. A note's space is half a beat at most (a short song
 *     at the tune's own pace) and less for a long one, so the whole replay is never over REPLAY.most s. True notes gold, soft ones pale;
 *     a phrase thread he never played stays dark. The clear card waits for it (engine.ts, StagePiece.exitHolds); a tap ends it and brings
 *     the card at once;
 *   - the TALLY is the same performance counted: per phrase, how many of its notes' last takes were TRUE, of all its notes (a note never
 *     played counts in the total, never as true). A phrase all true is GOLD. The card shows it; the save keeps each phrase's best.
 *
 * Pure: the arithmetic the piece, the card, the save and the tests share. No canvas, no engine, no stage.
 */
import type { HumNote } from './thread.ts';

export const REPLAY = {
  /** the replay lasts this long at most from its first beat (s): the clear card waits no longer for it */
  most: 6,
  /** a note's space is this many beats at most */
  pace: 0.5,
  /** the rest between two phrases, in notes' spaces */
  rest: 1,
} as const;

/** one note of the replay: the take it replays and the game time it plays at */
export interface ReplayNote {
  take: HumNote;
  at: number;
}

/** a phrase's tally: its notes' last takes TRUE, of all its notes */
export interface PhraseTally {
  phrase: string;
  true: number;
  total: number;
}

const key = (n: Pick<HumNote, 'thread' | 'knot'>) => `${n.thread}:${n.knot ?? 0}`;

/** his performance: the last take of every phrase note he played, in the order he played them (game time) */
export function lastTakes(played: readonly HumNote[]): HumNote[] {
  const last = new Map<string, HumNote>();
  for (const n of played) {
    if (n.phrase === undefined) continue;
    const k = key(n);
    // (re-inserted, so the map's order is the order of the last takes)
    last.delete(k);
    last.set(k, n);
  }
  return [...last.values()].sort((a, b) => a.t - b.t);
}

/** the phrases of a performance, in the order he first played their last takes */
export function phraseOrder(takes: readonly HumNote[]): string[] {
  const out: string[] = [];
  for (const n of takes) if (n.phrase !== undefined && !out.includes(n.phrase)) out.push(n.phrase);
  return out;
}

/** how many runs of one phrase a performance is (a rest falls between two runs) */
export function phraseRuns(takes: readonly HumNote[]): number {
  let n = 0;
  takes.forEach((x, i) => {
    if (i === 0 || x.phrase !== takes[i - 1].phrase) n++;
  });
  return n;
}

/** a note's space in the replay of `notes` notes in `runs` runs (s): REPLAY.pace beats at most, less so the whole fits REPLAY.most */
export function replayStep(notes: number, runs: number, B: number): number {
  const spaces = notes + REPLAY.rest * Math.max(0, runs - 1);
  return spaces > 0 ? Math.min(B * REPLAY.pace, REPLAY.most / spaces) : 0;
}

/** how long the replay lasts from its first beat (s): every note's space and every rest; the card comes at its end */
export function replayLength(notes: number, runs: number, B: number): number {
  return (notes + REPLAY.rest * Math.max(0, runs - 1)) * replayStep(notes, runs, B);
}

/** the first beat of the stage's beat at or after `t` (beat k at k x B, as the drum reads it) */
export const nextBeat = (t: number, B: number): number => Math.ceil(t / B - 1e-9) * B;

/** the replay of a performance from game time `t` (the door): its notes from the first beat after `t`, a space apart in his order, a
 *  rest between phrases; and when it is over (`end`: the last note's space done) */
export function replayPlan(played: readonly HumNote[], t: number, B: number): { notes: ReplayNote[]; start: number; end: number } {
  const takes = lastTakes(played);
  const runs = phraseRuns(takes);
  const d = replayStep(takes.length, runs, B);
  const start = nextBeat(t, B);
  const notes: ReplayNote[] = [];
  let k = 0;
  takes.forEach((n, i) => {
    if (i > 0 && n.phrase !== takes[i - 1].phrase) k += REPLAY.rest;
    notes.push({ take: n, at: start + k * d });
    k++;
  });
  return { notes, start, end: start + replayLength(takes.length, runs, B) };
}

/** the tally of a performance, per phrase, in the order given (the stage's laid order), with each phrase's count of notes */
export function humTally(played: readonly HumNote[], phrases: ReadonlyArray<{ phrase: string; total: number }>): PhraseTally[] {
  const takes = lastTakes(played);
  return phrases.map(({ phrase, total }) => ({ phrase, total, true: Math.min(total, takes.filter((n) => n.phrase === phrase && n.verdict === 'true').length) }));
}

/** a phrase played all TRUE */
export const isGold = (p: Pick<PhraseTally, 'true' | 'total'>): boolean => p.total > 0 && p.true === p.total;

/** the best per phrase kept in a stage's saved result (stageBest.ts `hum`): its most TRUE and its notes, [true, total] */
export type HumBest = Record<string, [number, number]>;

/** a saved best per phrase merged with a run's tally: each phrase keeps its most TRUE; a damaged entry is read as none */
export function mergeHumBest(prev: unknown, run: readonly PhraseTally[] | undefined): HumBest | undefined {
  const out: HumBest = {};
  if (prev && typeof prev === 'object' && !Array.isArray(prev)) {
    for (const [ph, v] of Object.entries(prev as Record<string, unknown>)) {
      if (!Array.isArray(v) || v.length !== 2) continue;
      const [t, n] = v;
      if (typeof t === 'number' && typeof n === 'number' && Number.isInteger(t) && Number.isInteger(n) && t >= 0 && n > 0 && t <= n) out[ph] = [t, n];
    }
  }
  for (const p of run ?? []) {
    if (!(p.total > 0)) continue;
    const was = out[p.phrase];
    // (a phrase whose count of notes changed is a new phrase: this run's is its best)
    if (!was || was[1] !== p.total || p.true > was[0]) out[p.phrase] = [p.true, p.total];
  }
  return Object.keys(out).length ? out : undefined;
}
