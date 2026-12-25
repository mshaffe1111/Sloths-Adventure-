/**
 * monarchHum — SOMEBODY IS HUMMING, AND IT IS HER (the Night-Wing Monarch; reference/design/v2/w8-sounds.md, ruled 12-23; DIRECT-65). Three low notes, down the chord of the tune that plays, over and over,
 * hers alone: a closed mouth, no word. One phrase takes 2 s, so it fits into the shortest sleep. Made of the game's own synth, no file: a few soft partials (the second and third carry it on a phone's
 * speaker, which gives nothing of the first), a slow small waver, a little air.
 *
 * On the EFFECTS bus: the effects volume, the mute and the app going away reach it there. `set` eases it, and must be renewed: a level not renewed for STALE_MS fades it out and lets everything go, so
 * it never hangs on over a menu or a pause. NOTHING SUDDEN: no note begins faster than SOFT_IN, no level jumps.
 * HER WINGS, while she is on them: a soft fan of air, a slow beat under the hum and always softer than it; hanging, none.
 */
import type { AudioCore } from './core.ts';
import { ladder } from './sfx.ts';
import type { KeyInfo } from './music.ts';

export interface HumAt { /** how loud, 0 to 1 */ level: number; /** how open: 0, far off and behind leaves; 1, right beside him */ close: number; /** on which side, -1 to 1 */ side: number; /** she is on the wing, and so near (0 to 1); 0 or unset: she hangs */ wings?: number }
/** a beat of her wings: how often, how long it swells and dies (s), the loudest on the effects bus, where its air lies (Hz) */
export const WINGS = { every: 0.42, swells: 0.09, dies: 0.24, peak: 0.15, air: 420 } as const;
/** when each of the three begins and how long it is held (s), the phrase, and the slowest a note may begin and end */
export const HUM = { notes: [[0, 0.46], [0.54, 0.46], [1.08, 0.66]], phrase: 2, in: 0.09, out: 0.16, /** the loudest on the effects bus */ peak: 0.075, /** its steps of the chord (sfx.ts ladder: fifth, third, first), and the lowest its first may be (midi) */ steps: [2, 1, 0], low: 47 } as const;
export const STALE_MS = 260;
/** partials of a closed mouth: which, how strong */
const MOUTH = [[1, 1], [2, 0.62], [3, 0.3], [4, 0.1], [5, 0.05]] as const;
/** the three notes (Hz) in this key */
export const humNotes = (key: KeyInfo): number[] => HUM.steps.map((n) => 440 * 2 ** ((ladder(key, n, HUM.low) - 69) / 12));

export class MonarchHum {
  private all: { out: GainNode; pan: StereoPannerNode | null; lp: BiquadFilterNode; voice: GainNode; pitch: ConstantSourceNode; stops: AudioScheduledSourceNode[]; fan: GainNode; beat: GainNode } | null = null;
  private next = 0;
  private nextBeat = 0;
  private last = 0;
  private watch: ReturnType<typeof setInterval> | null = null;
  constructor(private readonly core: AudioCore) {}
  get playing(): boolean { return !!this.all; }

  set(at: HumAt, key: KeyInfo, now = performance.now()): void {
    const v = Math.max(0, Math.min(1, at.level)), t = this.core.ctx.currentTime;
    if (!this.all) { if (v <= 0) return; this.start(); }
    const a = this.all!;
    this.last = now;
    a.out.gain.setTargetAtTime(v * HUM.peak, t, 0.3);
    a.lp.frequency.setTargetAtTime(480 + 1100 * Math.max(0, Math.min(1, at.close)), t, 0.3);
    a.pan?.pan.setTargetAtTime(Math.max(-1, Math.min(1, at.side)) * 0.6, t, 0.25);
    a.fan.gain.setTargetAtTime(Math.max(0, Math.min(1, at.wings ?? 0)) * WINGS.peak, t, 0.2);
    while (this.nextBeat < t + 0.3) { const b = Math.max(this.nextBeat, t + 0.02), g = a.beat.gain; g.setValueAtTime(0.0001, b); g.linearRampToValueAtTime(1, b + WINGS.swells); g.linearRampToValueAtTime(0.0001, b + WINGS.swells + WINGS.dies); this.nextBeat = b + WINGS.every; }
    while (this.next < t + 0.4) { this.phrase(Math.max(this.next, t + 0.02), humNotes(key)); }
  }
  /** one time through her three notes, from `t` */
  private phrase(t: number, hz: readonly number[]): void {
    const a = this.all!;
    HUM.notes.forEach(([at, held], i) => {
      const t0 = t + at, g = a.voice.gain;
      // (she slides a little into each)
      a.pitch.offset.setValueAtTime(hz[i] * (i ? 1.018 : 0.985), t0); a.pitch.offset.exponentialRampToValueAtTime(hz[i], t0 + 0.13);
      g.setValueAtTime(0.0001, t0); g.linearRampToValueAtTime(i === 1 ? 0.88 : 1, t0 + HUM.in); g.setValueAtTime(i === 1 ? 0.88 : 1, t0 + held - HUM.out); g.linearRampToValueAtTime(0.0001, t0 + held);
    });
    this.next = t + HUM.phrase;
  }
  private start(): void {
    const c = this.core.ctx, t = c.currentTime, out = c.createGain(), lp = c.createBiquadFilter(), voice = c.createGain(), pan = 'createStereoPanner' in c ? c.createStereoPanner() : null, stops: AudioScheduledSourceNode[] = [];
    out.gain.value = 0; voice.gain.value = 0.0001; lp.type = 'lowpass'; lp.frequency.value = 480; lp.Q.value = 0.5;
    const pitch = c.createConstantSource(); pitch.offset.value = 220; pitch.start(t); stops.push(pitch);
    const waver = c.createOscillator(), depth = c.createGain(); waver.frequency.value = 4.6; depth.gain.value = 9; waver.connect(depth); waver.start(t); stops.push(waver);
    for (const [n, g] of MOUTH) {
      const o = c.createOscillator(), k = c.createGain(), times = c.createGain();
      o.frequency.value = 0; times.gain.value = n; pitch.connect(times); times.connect(o.frequency); depth.connect(o.detune);
      k.gain.value = g * 0.5; o.connect(k); k.connect(voice); o.start(t); stops.push(o);
    }
    const air = this.core.noiseSource(t, 3600, true), bp = c.createBiquadFilter(), ag = c.createGain(); air.loop = true; bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 0.8; ag.gain.value = 0.02; air.connect(bp); bp.connect(ag); ag.connect(voice); stops.push(air);
    const fan = c.createGain(), beat = c.createGain(), low = c.createBiquadFilter(); fan.gain.value = 0; beat.gain.value = 0.0001; low.type = 'bandpass'; low.frequency.value = WINGS.air; low.Q.value = 0.6; air.connect(low); low.connect(beat); beat.connect(fan); fan.connect(pan ?? this.core.sfx);
    voice.connect(lp); lp.connect(out);
    if (pan) { out.connect(pan); pan.connect(this.core.sfx); } else out.connect(this.core.sfx);
    this.all = { out, pan, lp, voice, pitch, stops, fan, beat };
    this.next = this.nextBeat = t + 0.05;
    this.watch = setInterval(() => { if (performance.now() - this.last > STALE_MS) this.stop(); }, 120);
  }
  /** she fades, and every node is let go */
  stop(): void {
    if (this.watch) clearInterval(this.watch);
    this.watch = null;
    const a = this.all; if (!a) return;
    this.all = null;
    const t = this.core.ctx.currentTime;
    a.out.gain.cancelScheduledValues(t); a.out.gain.setValueAtTime(a.out.gain.value, t); a.out.gain.linearRampToValueAtTime(0, t + 0.35);
    a.fan.gain.cancelScheduledValues(t); a.fan.gain.setValueAtTime(a.fan.gain.value, t); a.fan.gain.linearRampToValueAtTime(0, t + 0.35);
    for (const s of a.stops) s.stop(t + 0.4);
    setTimeout(() => { a.out.disconnect(); a.fan.disconnect(); a.pan?.disconnect(); }, 500);
  }
}
