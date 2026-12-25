/**
 * waterRun — WATER RUNNING DOWN BESIDE HIM (ENG-W5T; the lead, 12-24: 7-2's green water made no sound). A recording we own, World 4's waterfall (its bed, 20 s round and round, fetched
 * only where such water is laid), over the place's own bed and through the same bus: the ambience setting, mute and a hush hold it as they hold the birds.
 *   how loud     by how wide the water is: a thread 50 px wide is only just there, the great fall of 300 is loud; and by how near it is. NEVER OVER THE MUSIC: `db` is measured against it
 *   how full     a thread has no body: only the bright top of the recording is left of it. The wider, the more of its low rush
 * THE CLOCK IS THE GAME'S (as stoneBreath.ts): each word says how it sounds now; no word for a moment (a pause, another level, he is gone) and it dies away by itself, and lets go of everything.
 */
import type { AudioCore } from './core.ts';

export const WATER_RUN = {
  /** whose recording (World 4: "Río Cadí" and a flood, both real falls) */
  bed: 4,
  /** the narrowest and the widest water (px), and what each is turned up by (dB). The recording is quiet, about -28 LUFS, and the ambience bus takes 8 more off: at these the thread stands some 17 under
   *  World 7's music, the great fall some 7 under it (measured in 7-2 as it plays, 12-24: the first guess, 12 and more lower, was not heard at all) */
  wide: [50, 300], db: [6, 15.5],
  /** under this nothing of it is heard (Hz): the thread's, the great fall's */
  low: [1500, 140],
  /** it follows what is asked this quickly (s); no word for this long and it goes (s), and its things are let go this long after (s) */
  ease: 0.5, lost: 0.35, gone: 2.5,
} as const;

/** how it sounds: `wide` px of water, `near` 0..1. Its gain over nothing, and what is cut off under it (Hz) */
export function waterAt(wide: number, near: number): { gain: number; low: number } {
  const [a, b] = WATER_RUN.wide, k = Math.max(0, Math.min(1, Math.log(Math.max(1, wide) / a) / Math.log(b / a))), n = Math.max(0, Math.min(1, near));
  const db = WATER_RUN.db[0] + (WATER_RUN.db[1] - WATER_RUN.db[0]) * k, [lo, hi] = WATER_RUN.low;
  return { gain: n * 10 ** (db / 20), low: lo * (hi / lo) ** k };
}

interface Run { src: AudioBufferSourceNode; cut: BiquadFilterNode; g: GainNode; pan: StereoPannerNode | null; idle: ReturnType<typeof setTimeout> | undefined }
export class WaterRun {
  private run: Run | null = null;
  private asked = false;
  /** `load`: how the recording is got (the tests hand their own) */
  constructor(private readonly core: AudioCore, private readonly load: (core: AudioCore, world: number) => Promise<AudioBuffer | null> = (c, w) => import('./sfxRecLoader.ts').then((m) => m.loadBed(c, w))) {}

  /** now: this much water, this near (0..1), on this side of him (-1..1) */
  at(wide: number, near: number, side: number): void {
    if (!this.run) { if (near > 0) this.start(); return; }
    const r = this.run, t = this.core.ctx.currentTime, q = waterAt(wide, near), e = WATER_RUN.ease / 3;
    r.g.gain.cancelScheduledValues(t);
    r.g.gain.setTargetAtTime(q.gain, t, e);
    r.g.gain.setTargetAtTime(0, t + WATER_RUN.lost, e);
    r.cut.frequency.setTargetAtTime(q.low, t, e);
    r.pan?.pan.setTargetAtTime(Math.max(-0.4, Math.min(0.4, side)), t, e);
    clearTimeout(r.idle);
    r.idle = setTimeout(() => this.stop(), WATER_RUN.gone * 1000);
  }

  private start(): void {
    if (this.asked) return;
    this.asked = true;
    void this.load(this.core, WATER_RUN.bed).catch(() => null).then((buf) => {
      this.asked = false;
      if (!buf || this.run) return;
      const c = this.core.ctx, src = c.createBufferSource(), cut = c.createBiquadFilter(), g = c.createGain(), pan = 'createStereoPanner' in c ? c.createStereoPanner() : null;
      src.buffer = buf;
      src.loop = true;
      cut.type = 'highpass';
      cut.frequency.value = WATER_RUN.low[0];
      g.gain.value = 0;
      src.connect(cut); cut.connect(g);
      if (pan) { g.connect(pan); pan.connect(this.core.amb); } else g.connect(this.core.amb);
      src.start(c.currentTime, Math.random() * Math.max(0, buf.duration - 0.5));
      this.run = { src, cut, g, pan, idle: setTimeout(() => this.stop(), WATER_RUN.gone * 1000) };
    });
  }
  /** all of it let go now */
  stop(): void {
    const r = this.run;
    if (!r) return;
    this.run = null;
    clearTimeout(r.idle);
    try { r.src.stop(); } catch { /* gone */ }
    try { (r.pan ?? r.g).disconnect(); } catch { /* gone */ }
  }
  /** it is running (tests) */
  get on(): boolean { return !!this.run; }
}
