/**
 * humTune — the tune a hum stage's threads play (3-4, ENG-34C; the board's rows 2 and 4: "pitch is height", the tune is PLAYED, never
 * named). The tune is the lullaby's notes (audio/motifs.ts, as scale steps from its home note); the stage's phrases, in the order their
 * listening ledges come along the stage, and each phrase's notes in the order of their beats, take its notes one after another (a
 * knotted climb's grab, then each knot from the lowest up). So a level laid with its threads rising and falling as the notes do looks like
 * the tune, the whole tune comes out of the whole stage, and no note is ever a wrong one. A lone thread (in no phrase) rings the home note.
 *
 * Pure: threads and ledges in, each note's pitch out (no audio, no engine). The note's voice and the band (humMusic.ts) read it.
 */
import { lullabyDegrees } from '../audio/motifs.ts';
import { noteBeats, type HumNote, type Thread } from './thread.ts';
import type { ListeningLedge } from './phrase.ts';

/** the tune: each note a step of the scale from its home note (0 the home note, 7 the octave over it) */
export const TUNE_STEPS: readonly number[] = lullabyDegrees().map((d) => d - 1);

/** the tune's key: its home note (a MIDI note) and its scale (semitones over it). The lullaby's own: D major (motifs.ts LULLABY_CHORDS) */
export const TUNE_KEY = { tonic: 62, scale: [0, 2, 4, 5, 7, 9, 11] } as const;

/** a step of the tune's scale (any step: under 0 and over 6 cross octaves) as a MIDI note, `octaves` over the home note */
export function stepMidi(step: number, octaves = 0): number {
  const n = TUNE_KEY.scale.length, o = Math.floor(step / n);
  return TUNE_KEY.tonic + 12 * (o + octaves) + TUNE_KEY.scale[step - o * n];
}

/** a MIDI note's pitch (Hz) */
export const midiHz = (m: number): number => 440 * Math.pow(2, (m - 69) / 12);

/** one note of the stage: a thread (`knot` absent) or a knot of a hum climb, its phrase and beat, and the step of the tune it plays */
export interface HumSlot {
  thread: number;
  knot?: number;
  phrase?: string;
  beat?: number;
  step: number;
  /** its place in the tune (-1: a lone thread) and in its phrase (0 the first played; -1: a lone thread) */
  tune: number;
  at: number;
}

export interface HumScore {
  /** a note's slot by its thread and knot (absent: the thread itself) */
  of(thread: number, knot?: number): HumSlot | undefined;
  /** a phrase's notes in the order they are played (by beat) */
  phrase(id: string): readonly HumSlot[];
  /** the phrases in the order they come along the stage */
  readonly order: readonly string[];
}

const key = (thread: number, knot?: number) => thread * 64 + (knot ?? 0);

/** the stage's score: every hum note's step of the tune (see the header) */
export function humScore(threads: readonly Thread[], ledges: readonly ListeningLedge[] = []): HumScore {
  const by = new Map<number, HumSlot>();
  const phrases = new Map<string, HumSlot[]>();
  const named = [...ledges].sort((a, b) => a.x0 - b.x0).map((l) => l.id);
  for (const id of named) phrases.set(id, []);
  for (const t of threads) {
    if (!t.note) continue;
    const beats = noteBeats(t);
    beats.forEach((beat, i) => {
      const s: HumSlot = { thread: t.id, ...(i > 0 ? { knot: i } : {}), ...(t.note!.phrase !== undefined ? { phrase: t.note!.phrase } : {}), ...(beat !== undefined ? { beat } : {}), step: 0, tune: -1, at: -1 };
      by.set(key(t.id, i || undefined), s);
      const q = s.phrase !== undefined ? phrases.get(s.phrase) : undefined;
      if (q) q.push(s);
    });
  }
  const xOf = new Map(threads.map((t) => [t.id, t.x]));
  let k = 0;
  for (const id of named) {
    const q = phrases.get(id)!;
    // (by beat; a note with no beat after those with one, by where it hangs; a knot after its grab)
    q.sort((a, b) => (a.beat ?? Infinity) - (b.beat ?? Infinity) || xOf.get(a.thread)! - xOf.get(b.thread)! || (a.knot ?? 0) - (b.knot ?? 0));
    for (const [i, s] of q.entries()) {
      s.at = i;
      s.tune = k % TUNE_STEPS.length;
      s.step = TUNE_STEPS[s.tune];
      k++;
    }
  }
  const empty: HumSlot[] = [];
  return {
    of: (thread, knot) => by.get(key(thread, knot)),
    phrase: (id) => phrases.get(id) ?? empty,
    order: named.filter((id) => phrases.get(id)!.length),
  };
}

/** the step a played note rings (its slot's; a note the score does not know, the home note) */
export const noteStep = (score: HumScore, n: Pick<HumNote, 'thread' | 'knot'>): number => score.of(n.thread, n.knot)?.step ?? 0;
