/**
 * farBell — THE LUNCH BELL, FAR OFF (World 6; ENG-W6MUD): somebody beats a pot with a spoon, a long way away: one stroke and the spoon's small bounce
 * after it. A little cracked: two notes that do not quite agree in it, and no clean octave. Dark (the far has no brightness left) and mostly room.
 * It plays into the effects' bus, so the sound settings, mute and the browser's own rules hold it as they hold every effect; `stop` cuts it at once.
 */
import type { AudioCore } from './core.ts';

/** `f`: the pot's own note (Hz); `parts`: its others, a share of it, how loud, how long (s); `bounce`: the spoon again, this much later (s), this loud */
export const FAR_BELL = {
  f: 523, level: 0.19, dark: 1900, room: 0.9, bounce: { after: 0.21, level: 0.34 }, cut: 0.05, lasts: 3.2,
  parts: [[1, 1, 1.9], [1.018, 0.7, 1.5], [1.52, 0.42, 1.0], [2.37, 0.3, 0.6], [2.93, 0.16, 0.34]],
} as const;

export class FarBell {
  private ringing: { bus: GainNode; until: number } | null = null;
  constructor(private readonly core: AudioCore) {}

  /** rings once, from the left (-1), ahead (0) or the right (1) */
  ring(side: -1 | 0 | 1): void {
    this.stop();
    const c = this.core.ctx, t = c.currentTime + 0.03, bus = this.core.withReverb(this.core.sfx, FAR_BELL.room);
    bus.gain.value = FAR_BELL.level;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = FAR_BELL.dark;
    let into: AudioNode = lp;
    if (side && 'createStereoPanner' in c) { const p = c.createStereoPanner(); p.pan.value = side * 0.55; lp.connect(p); into = p; }
    into.connect(bus);
    for (const [at, loud] of [[0, 1], [FAR_BELL.bounce.after, FAR_BELL.bounce.level]] as const) {
      for (const [k, peak, secs] of FAR_BELL.parts) {
        const o = c.createOscillator(), g = c.createGain(), t0 = t + at;
        o.frequency.setValueAtTime(FAR_BELL.f * k * 1.006, t0);
        o.frequency.exponentialRampToValueAtTime(FAR_BELL.f * k, t0 + 0.08);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(0.3 * peak * loud, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + secs * (at ? 0.6 : 1));
        o.connect(g); g.connect(lp);
        o.start(t0); o.stop(t0 + secs + 0.05);
      }
    }
    this.ringing = { bus, until: t + FAR_BELL.lasts };
  }
  /** cut now: a pause, a put-back, another level */
  stop(): void {
    const r = this.ringing, c = this.core.ctx;
    this.ringing = null;
    if (!r || c.currentTime > r.until) return;
    const t = c.currentTime;
    r.bus.gain.cancelScheduledValues(t);
    r.bus.gain.setValueAtTime(r.bus.gain.value, t);
    r.bus.gain.linearRampToValueAtTime(0, t + FAR_BELL.cut);
    setTimeout(() => { try { r.bus.disconnect(); } catch { /* gone */ } }, 300);
  }
}
