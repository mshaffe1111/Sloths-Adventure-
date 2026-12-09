/**
 * humMusic — what a hum stage SOUNDS like, on GAME time (3-4, ENG-34C; the design's rows 4, 8, 13; the board's call on row 21: live notes on
 * game time over a drumless bed, never a recorded song clock; the lead's ruling ONE CLOCK: the stage's bar is the only clock).
 *
 *   - A NOTE YOU HEAR: every note he plays (thread.ts HumNote, told by onHum) rings its step of the tune (humTune.ts). TRUE rings clear,
 *     SOFT rings pale (the conductor's voices: quieter, duller), never a wrong note. A TRUE note played early rings ON its beat (the tune
 *     comes out in time); one played late, or a SOFT one, rings at its contact, which the piece sees a step or two after it happened
 *     (threadPiece's look-back), so it sounds at once (audio/humVoice.ts CueClock).
 *   - THE BAND BUILDS: each phrase played clean brings in one more layer of the band under him (BAND.layer: a pad, a bass, a figure; no
 *     drum), entering on the stage's next bar line (its ONE), never mid-bar; a lost life or any put-back to a ledge drops it back to the
 *     hum (his notes alone over the cave) at once.
 *   - EASY: the band plays every other note of a phrase for him (its WEAK beats: odd, counted from the phrase's ONE), so he plays only the
 *     strong beats and the tune still comes out whole. The band FOLLOWS him: the weak notes after a strong one he plays ring that many
 *     beats after his (his beat if TRUE, his touch if SOFT), so a sloth who sets off a bar late, or waits, still hears the tune in order;
 *     only weak notes before a phrase's first strong one ring from the phrase's own ONE. His own touch on a weak-beat note is not voiced
 *     again.
 *
 * Pure: events and game time in, cues out ({g, kind, step, dur}: game time, which voice, the step of the tune, how long). Each step's cue
 * list and its cues are reused (no new objects a frame). The conductor puts them on the audio clock.
 */
import type { HumEvent, HumNote } from './thread.ts';
import { noteStep, type HumScore } from './humTune.ts';

export type HumCueKind = 'true' | 'soft' | 'band' | 'pad' | 'bass' | 'figure';
export interface HumCue {
  /** the game time it sounds at */
  g: number;
  kind: HumCueKind;
  /** the step of the tune's scale (humTune.ts stepMidi); a pad is the chord on it */
  step: number;
  /** how long it is held (s) */
  dur: number;
}

/** the stage's bar as the music reads it (s, s, beats in a bar): bar k starts at game time k x bar, and that is its ONE */
export interface HumBar { bar: number; beat: number; beats: number }
/** a phrase's run as the music reads it (phrase.ts BarRun.phraseStart, PhraseRead.start): the game time of its ONE, or null while it is not
 *  running */
export interface HumPhrases { phraseStart(id: string): number | null }

export const BAND = {
  /** how many layers the band has */
  layers: 3,
  /** the layer each part of the band comes in with */
  layer: { pad: 1, bass: 2, figure: 3 } as const,
  /** the cues kept for reuse (a step never needs more) */
  pool: 64,
  /** how far ahead of game time the band is put on the audio clock (s): the drum's three frames (drum.ts DRUM_AHEAD) */
  ahead: 3 / 30,
  /** game time that moves more than this in one step has jumped (s): from there on, never a burst of what it jumped over */
  jump: 0.25,
  /** the bass: two octaves under the home note, the home note one bar and its fifth the next */
  bass: [-14, -10],
  /** the figure over him, by the beat of the bar: the home note an octave up on ONE, then the fifth and the third over it */
  figure: [7, 11, 9],
} as const;

/** a note owed a voice */
interface Owed { g: number; kind: 'true' | 'soft' | 'band'; step: number }

export class HumMusic {
  /** the layers sounding now (0: the hum alone) */
  layers = 0;
  /** the band was dropped since the last step: what is on the audio clock is cut (the engine tells the conductor) */
  cut = false;
  private target = 0;
  private enterAt = Infinity;
  private to = NaN;
  private last = NaN;
  private readonly owed: Owed[] = [];
  private readonly out: HumCue[] = [];
  private readonly pool: HumCue[] = [];

  constructor(private readonly score: HumScore, private readonly b: HumBar, private readonly easy: boolean) {}

  /** the first ONE at or after game time t */
  private oneAfter(t: number): number {
    return Math.ceil(t / this.b.bar - 1e-9) * this.b.bar;
  }

  /** a note of a phrase on Easy that the band plays for him: a weak beat (odd, from the phrase's ONE) */
  private bands(beat: number | undefined, phrase: string | undefined): boolean {
    return this.easy && phrase !== undefined && beat !== undefined && Math.round(beat) % 2 === 1;
  }

  /** what the stage's hum says, as it happens (onHum) */
  hear(e: HumEvent, _gameNow: number): void {
    if (e.kind === 'note') {
      if (this.bands(e.beat, e.phrase)) return;
      // (TRUE played early rings on its beat; late or SOFT at its contact)
      const g = e.verdict === 'true' ? Math.max(e.t, e.due) : e.t;
      this.ring(e, g);
      // Easy: the band answers with the weak notes after this one, on their beats counted from his (it follows him)
      const slot = this.easy && e.phrase !== undefined ? this.score.of(e.thread, e.knot) : undefined;
      if (slot && slot.at >= 0 && slot.beat !== undefined) {
        const q = this.score.phrase(e.phrase!);
        for (let j = slot.at + 1; j < q.length && this.bands(q[j].beat, q[j].phrase); j++) this.owed.push({ g: g + (q[j].beat! - slot.beat) * this.b.beat, kind: 'band', step: q[j].step });
      }
      return;
    }
    if (e.kind !== 'phrase' || !e.clean) return;
    const from = Math.max(this.layers, this.target);
    if (from >= BAND.layers) return;
    this.target = from + 1;
    // (on the first ONE the band has not been put on the audio clock past yet: never mid-bar, never a bar line already gone by)
    if (this.enterAt === Infinity) this.enterAt = this.oneAfter(Number.isNaN(this.to) ? e.t : Math.max(e.t, this.to));
  }

  /** a note rings at game time `g` (a live note, or the exit's replay of one in HumNote's form) */
  ring(n: Pick<HumNote, 'thread' | 'knot' | 'verdict'>, g: number): void {
    this.owed.push({ g, kind: n.verdict, step: noteStep(this.score, n) });
  }

  /** a lost life or a put-back to a ledge: back to the hum at once; what was put on the audio clock is cut */
  drop(_gameNow: number): void {
    this.layers = 0;
    this.target = 0;
    this.enterAt = Infinity;
    this.owed.length = 0;
    this.cut = true;
  }

  private cue(g: number, kind: HumCueKind, step: number, dur: number) {
    let c = this.pool[this.out.length];
    if (!c) this.pool.push((c = { g, kind, step, dur }));
    c.g = g;
    c.kind = kind;
    c.step = step;
    c.dur = dur;
    this.out.push(c);
  }

  /**
   * one engine step at game time `gameNow`: every cue to put on the audio clock now (the notes owed, and the band's and Easy's notes up to
   * BAND.ahead past game time). The list is this music's own, reused every step: read it before the next step.
   */
  step(gameNow: number, phrases: HumPhrases | null): readonly HumCue[] {
    this.out.length = 0;
    this.cut = false;
    if (!Number.isNaN(this.last) && gameNow <= this.last + 1e-9) {
      // (game time stands, or went back: nothing new; back, the band is owed again from there)
      if (gameNow < this.last - 1e-9) this.to = gameNow;
      this.last = gameNow;
      return this.out;
    }
    const g1 = gameNow + BAND.ahead;
    const jumped = Number.isNaN(this.to) || gameNow - this.last > BAND.jump;
    const from = jumped ? gameNow : Math.max(this.to, this.last);
    // the notes he played (rare: the list is short)
    for (let i = 0; i < this.owed.length; ) {
      const o = this.owed[i];
      if (o.g < g1) {
        this.cue(o.g, o.kind, o.step, o.kind === 'band' ? this.b.beat : 0);
        this.owed.splice(i, 1);
      } else i++;
    }
    // the band, beat by beat (by index, never by summing: beat k is exactly k x beat, so it never drifts)
    const { beat, beats, bar } = this.b;
    for (let k = Math.ceil(from / beat - 1e-9); k * beat < g1 - 1e-9; k++) {
      const g = k * beat;
      const L = g >= this.enterAt - 1e-9 ? this.target : this.layers;
      if (L <= 0) continue;
      const kb = ((k % beats) + beats) % beats;
      if (kb === 0) {
        if (L >= BAND.layer.pad) this.cue(g, 'pad', 0, bar);
        if (L >= BAND.layer.bass) this.cue(g, 'bass', BAND.bass[Math.floor(k / beats) % 2], bar * 0.9);
      }
      if (L >= BAND.layer.figure) this.cue(g, 'figure', BAND.figure[kb % BAND.figure.length], beat);
    }
    // Easy: the weak notes before a running phrase's first strong one, from its ONE (the rest follow his notes: hear)
    if (this.easy && phrases) {
      for (const id of this.score.order) {
        const start = phrases.phraseStart(id);
        if (start === null || start === undefined) continue;
        for (const s of this.score.phrase(id)) {
          if (!this.bands(s.beat, s.phrase)) break;
          const g = start + s.beat! * beat;
          if (g >= from - 1e-9 && g < g1 - 1e-9) this.cue(g, 'band', s.step, beat);
        }
      }
    }
    if (gameNow >= this.enterAt - 1e-9) {
      this.layers = this.target;
      this.enterAt = Infinity;
    }
    this.to = Math.max(from, g1);
    this.last = gameNow;
    return this.out;
  }
}
