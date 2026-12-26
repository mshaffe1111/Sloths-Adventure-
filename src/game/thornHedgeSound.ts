/** the hedge toy's one sound of its own (S-1; W8-PITCH-2): a bite. Three small cracks and a dull tear, no two alike, over before the next. A stand-in made in code for a gray toy: the game's own sounds are untouched */
import { sound } from './audio.ts';

/** what a bite is made of: [when (s), how loud, how high (Hz), how long (s)] of its cracks */
export const CRUNCH = (n: number): ReadonlyArray<readonly [number, number, number, number]> => { const k = 1 + 0.09 * Math.sin(n * 2.4); return [[0, 0.9, 2300 * k, 0.022], [0.026, 0.55, 3100 * k, 0.016], [0.05 + 0.006 * (n % 3), 0.7, 1750 * k, 0.028]]; };
let noise: AudioBuffer | null = null;
export function crunch(n: number, to?: BaseAudioContext) {
  const ctx = to ?? (sound as unknown as { c?: { ctx?: AudioContext | null } }).c?.ctx;
  if (!ctx || (!to && sound.isMuted)) return;
  if (!noise || noise.sampleRate !== ctx.sampleRate) { noise = ctx.createBuffer(1, ctx.sampleRate / 4, ctx.sampleRate); const d = noise.getChannelData(0); let s = 7; for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; } }
  const t = ctx.currentTime + 0.002, out = ctx.createGain(); out.gain.value = 0.5; out.connect(ctx.destination);
  for (const [at, g, f, len] of CRUNCH(n)) {
    const src = ctx.createBufferSource(), band = ctx.createBiquadFilter(), amp = ctx.createGain();
    src.buffer = noise; band.type = 'bandpass'; band.frequency.value = f; band.Q.value = 1.1;
    amp.gain.setValueAtTime(g, t + at); amp.gain.exponentialRampToValueAtTime(0.001, t + at + len * 2.6);
    src.connect(band).connect(amp).connect(out); src.start(t + at, (n * 0.037) % 0.15, len * 3);
  }
  // (and the tear: low, short, falling)
  const o = ctx.createOscillator(), a = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(210, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.07); a.gain.setValueAtTime(0.35, t); a.gain.exponentialRampToValueAtTime(0.001, t + 0.09); o.connect(a).connect(out); o.start(t); o.stop(t + 0.1);
}
