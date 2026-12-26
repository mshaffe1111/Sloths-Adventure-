/**
 * quietBus — the music sinking away in a quiet place, and the one line played alone there (ENG-W5E; game/quietPlace.ts says when). The music's
 * loops play INTO this gain and it plays into the music bus; the line plays into the music bus past it. So the line keeps every switch the
 * music has (its volume, mute, the pause menu's muffle, the dip under speech and stings), and only the music itself sinks. Nothing here is
 * ever cut: every change is a ramp from where the sound is.
 */
import type { AudioCore } from './core.ts';
import { fluteAlone } from './instruments.ts';
import { PHRASE_VOICE, phraseNotes, phraseSeconds, type PhraseName } from './phrases.ts';

export const QUIET = {
  /** the music takes this long to sink away, or to come back (s), from whole to nothing */
  sink: 2,
  /** the line lets go this fast if he walks out in the middle of it (s) */
  letGo: 0.9,
} as const;
const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

/** a gain moving on a straight line between two audio times, and where it is now (a param's own value lags behind its ramp) */
interface Ramp { from: number; to: number; t0: number; t1: number }
const valueAt = (r: Ramp, t: number) => (t >= r.t1 ? r.to : r.from + ((r.to - r.from) * Math.max(0, t - r.t0)) / (r.t1 - r.t0));

export class QuietBus {
  /** the music plays into this */
  readonly input: GainNode;
  quiet = false;
  private ramp: Ramp = { from: 1, to: 1, t0: 0, t1: 0 };
  private line: { bus: GainNode; until: number } | null = null;

  constructor(private readonly core: AudioCore, quiet = false) {
    this.input = core.ctx.createGain();
    this.input.connect(core.music);
    if (quiet) {
      this.quiet = true;
      this.ramp = { from: 0, to: 0, t0: 0, t1: 0 };
      this.input.gain.setValueAtTime(0, core.ctx.currentTime);
    }
  }

  /** the music sinks away, or comes back: from wherever it is, at the same pace */
  set(quiet: boolean) {
    if (quiet === this.quiet) return;
    this.quiet = quiet;
    const t = this.core.ctx.currentTime, from = valueAt(this.ramp, t), to = quiet ? 0 : 1, g = this.input.gain;
    this.ramp = { from, to, t0: t, t1: t + QUIET.sink * Math.abs(to - from) };
    g.cancelScheduledValues(t);
    g.setValueAtTime(from, t);
    g.linearRampToValueAtTime(to, this.ramp.t1);
    if (!quiet) this.letGo();
  }

  /** one line, alone, soft: returns how long it sounds (s) */
  play(name: PhraseName): number {
    const c = this.core.ctx, t = c.currentTime + 0.06;
    this.letGo();
    const bus = c.createGain();
    bus.gain.value = PHRASE_VOICE.level;
    bus.connect(this.core.music);
    const echo = c.createGain();
    echo.gain.value = PHRASE_VOICE.echo;
    bus.connect(echo);
    echo.connect(this.core.musicEchoSend);
    for (const n of phraseNotes(name)) fluteAlone(this.core, bus, t + n.at, hz(n.midi), n.dur, n.vel);
    const long = phraseSeconds(name);
    this.line = { bus, until: t + long + 0.4 };
    return long;
  }

  /** he has walked out: what is left of the line fades under the music coming back */
  private letGo() {
    const l = this.line, t = this.core.ctx.currentTime;
    this.line = null;
    if (!l || t >= l.until) return;
    l.bus.gain.cancelScheduledValues(t);
    l.bus.gain.setValueAtTime(PHRASE_VOICE.level, t);
    l.bus.gain.linearRampToValueAtTime(0, t + QUIET.letGo);
  }
}
