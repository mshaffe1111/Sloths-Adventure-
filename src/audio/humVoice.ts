/**
 * humVoice — a hum stage's sound on the AUDIO clock (3-4, ENG-34C): the cues the game's hum music makes on game time (game/humMusic.ts)
 * are put on the audio clock where game time reaches them, the way the court's drum is (drum.ts DrumSchedule), and played by the game's
 * own live voices (instruments.ts):
 *   true    his note, rung clear: a bell, an octave over the tune's home register
 *   soft    his note off the beat: the SAME pitch (never a wrong note), quieter and duller (the bell through a low-pass: pale)
 *   band    Easy's band playing a note of the tune for him: a kalimba, softer than his bell
 *   pad     the band's first layer: an open chord on the home note held a bar (no third, so it sits under every note of the tune)
 *   bass    its second: a low note on each ONE
 *   figure  its third: a soft kalimba figure a beat at a time
 * Nothing here is a drum.
 */
import type { AudioCore } from './core.ts';
import { bass, bell, kalimba, pad } from './instruments.ts';

/** how far ahead of game time cues are put on the audio clock (s): the drum's three frames (drum.ts DRUM_AHEAD) */
export const CUE_AHEAD = 3 / 30;
/** how many steps the anchor between the clocks remembers (drum.ts DRUM_ANCHOR: a late frame's catch-up steps) */
export const CUE_ANCHOR = 4;

/**
 * The anchor between game time and the audio clock (drum.ts DrumSchedule's, for cues the game hands it): the clocks' distance is the
 * least audio-less-game over the last CUE_ANCHOR running steps, so a late frame's catch-up step never puts a cue a frame late. A cue at
 * game time g sounds at g + that distance, or at once when that moment has passed (a note the piece saw a step or two after it was
 * played). Game time standing (a lost life's down) or going back cuts every cue not yet sounded.
 */
export class CueClock {
  private offs: number[] = [];
  private last = NaN;
  /** the latest audio time a cue was put at (a cut matters only while one has not sounded) */
  private until = -Infinity;

  /** one engine step: game time and the audio clock now. `cut`: game time stood or went back with cues not yet sounded */
  step(gameNow: number, audioNow: number): { cut: boolean } {
    if (!Number.isNaN(this.last) && gameNow <= this.last + 1e-9) {
      this.last = gameNow;
      this.offs.length = 0;
      return this.hold(gameNow, audioNow) ? CUT : NONE;
    }
    if (!Number.isNaN(this.last) && gameNow - this.last > 0.25) this.offs.length = 0;
    this.offs.push(audioNow - gameNow);
    if (this.offs.length > CUE_ANCHOR) this.offs.shift();
    this.last = gameNow;
    return NONE;
  }

  /** the audio time a cue at game time g sounds at */
  at(g: number, audioNow: number): number {
    let off = Infinity;
    for (const o of this.offs) if (o < off) off = o;
    return off === Infinity ? audioNow : Math.max(audioNow, g + off);
  }

  /** a cue at game time g is put on the audio clock now: returns its audio time */
  put(g: number, audioNow: number): number {
    const a = this.at(g, audioNow);
    if (a > this.until) this.until = a;
    return a;
  }

  /** game time stops here: whether anything put on the audio clock has not sounded yet (the conductor then cuts its buses) */
  hold(_gameNow: number, audioNow: number): boolean {
    const cut = this.until > audioNow;
    this.until = -Infinity;
    return cut;
  }
}
const CUT = { cut: true } as const;
const NONE = { cut: false } as const;

/** the voices' levels: his true note, his soft one, Easy's band note, and the band's parts */
export const HUM_LEVEL = { bus: 0.6, band: 0.5, true: 0.95, soft: 0.38, easy: 0.6, pad: 0.55, bass: 0.7, figure: 0.32 } as const;
/** a soft note's low-pass (Hz): the bell's bright partials are taken off, so it reads pale, not wrong */
export const SOFT_TONE = 1100;

/** a MIDI note's pitch (Hz) */
const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

/** the buses the voices play into: his notes under the effects, the band under the music */
export interface HumBuses { clear: AudioNode; pale: AudioNode; band: AudioNode }

/** the pad's open chord on the home note (its three pitches, kept so a bar makes no array) */
const PAD = new Map<number, number[]>();

/**
 * One cue's voice at audio time `at`. `midi`: the tune's step as a MIDI note (humTune.ts stepMidi). His notes and Easy's band ring an
 * octave over the tune's home register (glowworm bells); the pad is an open fifth on the home note; the bass two octaves down.
 */
export function humVoice(core: AudioCore, b: HumBuses, kind: string, midi: number, at: number, dur: number): void {
  switch (kind) {
    case 'true':
      return bell(core, b.clear, at, hz(midi + 12), 0.9, HUM_LEVEL.true);
    case 'soft':
      return bell(core, b.pale, at, hz(midi + 12), 0.9, HUM_LEVEL.soft);
    case 'band':
      return kalimba(core, b.clear, at, hz(midi + 12), dur, HUM_LEVEL.easy);
    case 'pad': {
      let c = PAD.get(midi);
      if (!c) PAD.set(midi, (c = [hz(midi - 12), hz(midi - 5), hz(midi)]));
      return pad(core, b.band, at, c, dur, HUM_LEVEL.pad);
    }
    case 'bass':
      return bass(core, b.band, at, hz(midi), dur, HUM_LEVEL.bass);
    case 'figure':
      return kalimba(core, b.band, at, hz(midi), dur, HUM_LEVEL.figure);
  }
}
