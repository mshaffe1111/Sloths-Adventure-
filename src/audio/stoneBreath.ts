/**
 * stoneBreath — THE BREATH OF A STONE WITH A FACE (World 7; ENG-W6MUD; design SCOUT-W7, reference/design/v2/w7-breath.md). It breathes IN for exactly as long as
 * it makes him wait, and OUT as it moves: with his eyes shut he should know when. Air, not wind: pink noise through one soft band, no whistle, nothing low
 * (a phone's speaker gives nothing down there).
 *   in    from under the place's own bed, rising and louder all the way, and it stops dead a tenth of a second before the stone moves: a held breath
 *   out   the frame the stone moves: the same air falling, loud at once, dying away
 * THE CLOCK IS THE STONE'S. The breath in is not a sound set going and hoped for: each step of the game says how far through the breath the stone is
 * (pieces/facePiece.ts), and that is how it sounds. Steps that stop coming (a pause, a call, the stage gone) let it fall silent by itself in a moment, and when
 * they come again it goes on from where the stone is. It plays into the effects' bus, so the sound settings and mute hold it as they hold every effect.
 */
import type { AudioCore } from './core.ts';

export const BREATH = {
  /** the band (Hz): in from low to high, out from high to low; how narrow */
  in: [420, 1300], out: [1100, 380], q: 0.8,
  /** (measured in the game's own mix, 12-23: World 7's bed -28 dB, his footsteps -20 to -23; the breath in begins at -40 and ends at -21, the breath out begins at -22)
   *  how loud at the end of the breath in, how much quieter it begins (dB), and how loud the breath out (gains into the effects' bus) */
  peak: 0.62, rise: 18, outPeak: 0.75,
  /** it stops this long before the stone moves (s) */
  held: 0.1,
  /** the breath out lasts this long (s) */
  lasts: 1.2,
  /** no word from the game for this long and it falls silent (s) */
  lost: 0.16,
  /** each breath's pitch a little its own (a share, either way): never its length */
  own: 0.04,
  /** never more than this many at once */
  most: 2,
} as const;
/** how it sounds, `u` of the way through the breath with `left` s to go: its band (Hz) and its gain */
export function breathAt(u: number, left: number): { f: number; gain: number } {
  const k = Math.max(0, Math.min(1, u)), [a, b] = BREATH.in;
  return { f: a * (b / a) ** k, gain: left <= BREATH.held ? 0 : BREATH.peak * 10 ** ((-BREATH.rise * (1 - k)) / 20) };
}

interface Voice { src: AudioBufferSourceNode; f: BiquadFilterNode; g: GainNode; bus: GainNode; pitch: number }
export class StoneBreath {
  private readonly voices = new Map<string, Voice>();
  constructor(private readonly core: AudioCore) {}

  private voice(key: string, side: number): Voice | null {
    const was = this.voices.get(key);
    if (was) return was;
    if (this.voices.size >= BREATH.most) return null;
    const c = this.core.ctx, src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), bus = this.core.withReverb(this.core.sfx, 0.18);
    src.buffer = this.core.pinkNoise;
    src.loop = true;
    f.type = 'bandpass';
    f.Q.value = BREATH.q;
    g.gain.value = 0;
    src.connect(f); f.connect(g);
    if (side && 'createStereoPanner' in c) { const p = c.createStereoPanner(); p.pan.value = Math.max(-0.5, Math.min(0.5, side)); g.connect(p); p.connect(bus); } else g.connect(bus);
    src.start(c.currentTime, Math.random() * 3);
    const v = { src, f, g, bus, pitch: 1 + (Math.random() * 2 - 1) * BREATH.own };
    f.frequency.value = BREATH.in[0] * v.pitch;
    this.voices.set(key, v);
    return v;
  }
  /** this step the stone is `u` of the way through its breath, `left` s to go; `side` -1..1: where it stands from him */
  in(key: string, u: number, left: number, side = 0): void {
    const v = this.voice(key, side);
    if (!v) return;
    const t = this.core.ctx.currentTime, q = breathAt(u, left);
    v.f.frequency.setTargetAtTime(q.f * v.pitch, t, 0.03);
    v.g.gain.cancelScheduledValues(t);
    v.g.gain.setTargetAtTime(q.gain, t, q.gain ? 0.03 : 0.008);
    // (and no further, unless the next step says so)
    if (q.gain) v.g.gain.setTargetAtTime(0, t + BREATH.lost, 0.04);
  }
  /** the stone moves: whatever is left of the breath in is over, and out it comes */
  out(key: string, side = 0): void {
    const v = this.voices.get(key), pitch = v?.pitch ?? 1, c = this.core.ctx, t = c.currentTime;
    // (a third one was silent all along)
    if (!v && this.voices.size >= BREATH.most) return;
    this.drop(key);
    const end = t + BREATH.lasts, src = this.core.noiseSource(t, BREATH.lasts + 0.2, true), f = c.createBiquadFilter(), g = c.createGain(), bus = this.core.withReverb(this.core.sfx, 0.24);
    f.type = 'bandpass';
    f.Q.value = BREATH.q;
    f.frequency.setValueAtTime(BREATH.out[0] * pitch, t);
    f.frequency.exponentialRampToValueAtTime(BREATH.out[1] * pitch, end);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(BREATH.outPeak, t + 0.03);
    g.gain.exponentialRampToValueAtTime(BREATH.outPeak * 0.03, end);
    g.gain.linearRampToValueAtTime(0, end + 0.1);
    src.connect(f); f.connect(g);
    if (side && 'createStereoPanner' in c) { const p = c.createStereoPanner(); p.pan.value = Math.max(-0.5, Math.min(0.5, side)); g.connect(p); p.connect(bus); } else g.connect(bus);
    src.onended = () => { try { bus.disconnect(); } catch { /* gone */ } };
  }
  /** one breath in is over, without a breath out */
  drop(key: string): void {
    const v = this.voices.get(key);
    if (!v) return;
    this.voices.delete(key);
    const t = this.core.ctx.currentTime;
    v.g.gain.cancelScheduledValues(t);
    v.g.gain.setTargetAtTime(0, t, 0.008);
    v.src.onended = () => { try { v.bus.disconnect(); } catch { /* gone */ } };
    try { v.src.stop(t + 0.1); } catch { /* gone */ }
  }
  /** all of it now: a put-back, another level */
  stop(): void { for (const k of [...this.voices.keys()]) this.drop(k); }
  /** how many are breathing in (tests) */
  get breathing(): number { return this.voices.size; }
}
