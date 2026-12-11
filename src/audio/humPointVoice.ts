/**
 * humPointVoice — the sound of the HUM COMPASS (game/humPoint.ts; ENG-37B P3): ONE looping low hum made from the game's own synth (no
 * sound file): a soft triangle on G3 and a quieter sine a fifth over it, through a low-pass, breathing on a slow swell. Phone speakers
 * give nothing below ~150 Hz (core.ts musicBody), so "low" here is G3 (196 Hz) with its overtones, not a sub-bass.
 *
 * It sits on the EFFECTS bus (core.sfx): the effects volume, the mute (the master to 0, then the context suspended) and the app going
 * to the background (the context suspended) all reach it there, with nothing of its own. `set(level)` eases it to a level (0..1, from
 * humPoint.ts humGain); a level not renewed within STALE_MS fades it out and lets it go (a pause or the stage ending stops the steps
 * that renew it), so it can never hang on over a menu.
 */
import type { AudioCore } from './core.ts';

/** its notes (Hz): G3 and the D4 a fifth over it */
export const HUM_NOTES = { root: 196, fifth: 293.66 } as const;
/** its loudest on the effects bus (a murmur under the effects: a footstep or a pickup stays louder) */
export const HUM_PEAK = 0.16;
/** a level not renewed for this long (ms) fades it out and stops it */
export const STALE_MS = 260;

export class HumPointVoice {
  private out: GainNode | null = null;
  private stops: AudioScheduledSourceNode[] = [];
  private last = 0;
  private watch: ReturnType<typeof setInterval> | null = null;

  constructor(private readonly core: AudioCore) {}

  /** ease the hum to `level` (0..1): started on the first level over 0 */
  set(level: number, now = performance.now()): void {
    const v = Math.max(0, Math.min(1, level));
    if (!this.out) {
      if (v <= 0) return;
      this.start();
    }
    this.last = now;
    const t = this.core.ctx.currentTime;
    this.out!.gain.setTargetAtTime(v * HUM_PEAK, t, 0.25);
  }

  /** fade out and let go of every node (also when its level goes stale) */
  stop(): void {
    if (this.watch) clearInterval(this.watch);
    this.watch = null;
    const out = this.out;
    if (!out) return;
    this.out = null;
    const t = this.core.ctx.currentTime;
    out.gain.cancelScheduledValues(t);
    out.gain.setValueAtTime(out.gain.value, t);
    out.gain.linearRampToValueAtTime(0, t + 0.3);
    for (const s of this.stops) s.stop(t + 0.35);
    this.stops = [];
    setTimeout(() => out.disconnect(), 450);
  }

  get playing(): boolean {
    return this.out !== null;
  }

  private start(): void {
    const c = this.core.ctx, t = c.currentTime;
    const out = c.createGain();
    out.gain.value = 0;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 820;
    lp.Q.value = 0.4;
    // (the swell: a slow wobble of the level, so it breathes like many small voices rather than a machine)
    const body = c.createGain();
    body.gain.value = 0.8;
    const lfo = c.createOscillator();
    lfo.frequency.value = 0.33;
    const depth = c.createGain();
    depth.gain.value = 0.2;
    lfo.connect(depth);
    depth.connect(body.gain);
    const voice = (type: OscillatorType, hz: number, g: number, cents: number) => {
      const o = c.createOscillator();
      o.type = type;
      o.frequency.value = hz;
      o.detune.value = cents;
      const gn = c.createGain();
      gn.gain.value = g;
      o.connect(gn);
      gn.connect(body);
      o.start(t);
      this.stops.push(o);
    };
    voice('triangle', HUM_NOTES.root, 0.7, -4);
    voice('triangle', HUM_NOTES.root, 0.5, 5);
    voice('sine', HUM_NOTES.fifth, 0.28, 0);
    lfo.start(t);
    this.stops.push(lfo);
    body.connect(lp);
    lp.connect(out);
    out.connect(this.core.sfx);
    this.out = out;
    this.watch = setInterval(() => {
      if (performance.now() - this.last > STALE_MS) this.stop();
    }, 120);
  }
}
