/**
 * Sound effects. Every effect is built from a few layers, the way game audio is made:
 *
 *   body       the pitched or thumping core of the sound
 *   transient  a very short click or snap that makes it feel hit, not just played
 *   air        filtered noise that gives it motion and texture
 *   tail       reverb or a ringing note that lets it breathe
 *
 * Pitches are randomised a few percent each time, so ten jumps in a row never sound like one sample repeated.
 * Pickups are locked to the key of the music that is playing, so collecting things plays along with the song.
 */
import { AudioCore, envelope } from './core.ts';
import { congaHi, marimba, type NoteVoice } from './instruments.ts';
import { fxGain } from './sfxMix.ts';
import type { KeyInfo } from './music.ts';
import { roarPitch } from './combat.ts';
import { midiHz } from './theory.ts';

const FLOOR = 0.0001;
const jit = (amt = 0.05) => 1 + (Math.random() * 2 - 1) * amt;

// ---------------------------------------------------------------------------------------------
// Primitives
// ---------------------------------------------------------------------------------------------

interface ToneOpts {
  t: number;
  type?: OscillatorType;
  f0: number;
  /** pitch at the end of the sweep */
  f1?: number;
  /** seconds to reach f1 (default = decay) */
  sweep?: number;
  peak: number;
  attack?: number;
  dec: number;
  dst: AudioNode;
  lp?: number;
  detune?: number;
}

function tone(core: AudioCore, o: ToneOpts) {
  const c = core.ctx;
  const a = o.attack ?? 0.004;
  const end = o.t + a + o.dec;
  const os = c.createOscillator();
  os.type = o.type ?? 'sine';
  os.frequency.setValueAtTime(Math.max(20, o.f0), o.t);
  if (o.f1 !== undefined) os.frequency.exponentialRampToValueAtTime(Math.max(20, o.f1), o.t + (o.sweep ?? o.dec));
  if (o.detune) os.detune.value = o.detune;
  const g = c.createGain();
  g.gain.setValueAtTime(FLOOR, o.t);
  g.gain.linearRampToValueAtTime(o.peak, o.t + a);
  g.gain.exponentialRampToValueAtTime(FLOOR, end);
  let node: AudioNode = os;
  if (o.lp) {
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = o.lp;
    os.connect(f);
    node = f;
  }
  node.connect(g);
  g.connect(o.dst);
  os.start(o.t);
  os.stop(end + 0.03);
}

interface NoiseOpts {
  t: number;
  type: BiquadFilterType;
  f0: number;
  f1?: number;
  q?: number;
  peak: number;
  attack?: number;
  dec: number;
  dst: AudioNode;
  pink?: boolean;
}

function noise(core: AudioCore, o: NoiseOpts) {
  const c = core.ctx;
  const a = o.attack ?? 0.002;
  const end = o.t + a + o.dec;
  const src = core.noiseSource(o.t, o.dec + a + 0.05, o.pink);
  const f = c.createBiquadFilter();
  f.type = o.type;
  f.frequency.setValueAtTime(o.f0, o.t);
  if (o.f1 !== undefined) f.frequency.exponentialRampToValueAtTime(Math.max(30, o.f1), end);
  f.Q.value = o.q ?? 0.8;
  const g = c.createGain();
  g.gain.setValueAtTime(FLOOR, o.t);
  g.gain.linearRampToValueAtTime(o.peak, o.t + a);
  g.gain.exponentialRampToValueAtTime(FLOOR, end);
  src.connect(f);
  f.connect(g);
  g.connect(o.dst);
}

interface SampleOpts {
  gain?: number;
  /** playback speed: also raises the pitch (1 = as recorded). Light hits play faster so phone speakers can reproduce them */
  rate?: number;
  lp?: number;
  hp?: number;
  /** saturation: adds harmonics to the low thump so it can be heard on small speakers (0 = none) */
  sat?: number;
  pan?: number;
}

const satCurves = new Map<number, Float32Array<ArrayBuffer>>();
function satCurve(k: number): Float32Array<ArrayBuffer> {
  let c = satCurves.get(k);
  if (!c) {
    c = new Float32Array(new ArrayBuffer(1024 * 4));
    for (let i = 0; i < 1024; i++) {
      const x = (i / 1023) * 2 - 1;
      c[i] = Math.tanh(x * k) / Math.tanh(k);
    }
    satCurves.set(k, c);
  }
  return c;
}

const lastPick = new Map<string, number>();
/**
 * Play one recording from a group ("punchM" has five versions; it never plays the same one twice in a row).
 * Returns false when the group is not loaded yet, and the effect then relies on its synthesized layers.
 */
function smp(core: AudioCore, dst: AudioNode, t: number, group: string, o: SampleOpts = {}): boolean {
  const list = core.samples.get(group);
  if (!list || list.length === 0) return false;
  let i = Math.floor(Math.random() * list.length);
  const last = lastPick.get(group);
  if (list.length > 1 && i === last) i = (i + 1 + Math.floor(Math.random() * (list.length - 1))) % list.length;
  lastPick.set(group, i);
  const c = core.ctx;
  const src = c.createBufferSource();
  src.buffer = list[i];
  src.playbackRate.value = (o.rate ?? 1) * jit(0.04);
  let node: AudioNode = src;
  const chain = (n: AudioNode) => {
    node.connect(n);
    node = n;
  };
  if (o.hp) {
    const f = c.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = o.hp;
    chain(f);
  }
  if (o.sat) {
    const w = c.createWaveShaper();
    w.curve = satCurve(o.sat);
    w.oversample = '2x';
    chain(w);
  }
  if (o.lp) {
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = o.lp;
    chain(f);
  }
  const g = c.createGain();
  g.gain.value = o.gain ?? 1;
  chain(g);
  if (o.pan && 'createStereoPanner' in c) {
    const p = c.createStereoPanner();
    p.pan.value = o.pan;
    chain(p);
  }
  node.connect(dst);
  src.start(t);
  return true;
}

/** a sound made of a quick chain of short chirps (birds, critters, tayra chatter) */
function chirps(core: AudioCore, dst: AudioNode, t: number, o: { n: number; gap: number; f0: number; f1: number; dec: number; peak: number; type?: OscillatorType }) {
  for (let i = 0; i < o.n; i++) {
    const j = jit(0.06);
    tone(core, { t: t + i * o.gap, type: o.type ?? 'sine', f0: o.f0 * j, f1: o.f1 * j, dec: o.dec, peak: o.peak, dst, attack: 0.006 });
  }
}

/** the n-th rung of a rising triad ladder in the music's key (0 = tonic, 2 = fifth, 3 = octave ...) */
export function ladder(key: KeyInfo, n: number, low = 72): number {
  const idx = [0, 2, 4, 7, 9, 11, 14, 16][Math.max(0, Math.min(7, n))];
  const base = low + (((key.tonic - low) % 12) + 12) % 12;
  return base + key.scale[idx % 7] + 12 * Math.floor(idx / 7);
}

const note = (core: AudioCore, voice: NoteVoice, t: number, midi: number, vel: number, dst: AudioNode) => {
  voice(core, dst, t, midiHz(midi), 0.3, vel);
};

// ---------------------------------------------------------------------------------------------
// Variation: which version of an effect plays and how long the combo is (set by runFx for the duration of a call)
// ---------------------------------------------------------------------------------------------

/** 0..3: which of an effect's alternate versions to play; the Conductor never repeats the same one twice in a row */
let VAR = 0;
/** hits landed in a row within about a second: sweetens the hit sounds */
let STREAK = 0;
const byVar = <T,>(a: T[]): T => a[VAR % a.length];


// ---------------------------------------------------------------------------------------------
// The effects. `a` is an optional argument (combo count, power-up kind, strength ...)
// ---------------------------------------------------------------------------------------------

export type Fx = (core: AudioCore, key: KeyInfo, a?: number) => void;

/** per-effect loudness trim (set by runFx): the layered recipes are written for shape, this evens out loudness */
let TRIM = 1;
const out = (core: AudioCore, rev = 0, db = 0) => {
  const g = core.withReverb(core.sfx, rev);
  g.gain.value = TRIM * 10 ** (db / 20);
  return g;
};
/** one soft note, `semis` half tones over middle C, `db` on top (roadStep) */
const softNote = (core: AudioCore, semis: number, db = 0) => {
  const t = core.ctx.currentTime, d = out(core, 0.7, db), f = 261.6 * 2 ** (semis / 12);
  tone(core, { t, f0: f, dec: 0.8, attack: 0.012, peak: 0.13, dst: d });
  tone(core, { t, f0: f * 2, dec: 0.4, attack: 0.012, peak: 0.04, dst: d });
};
/** the hunters' strikes and the start of a level stay just under the music (dB; sfxRec.ts HIT_TRIM has the rule and the day) */
export const UNDER = { ocelot: -2.4, jaguar: -5.7, boa: -4, start: -4 } as const;

/** [ENG-W7HEAD] a big stone throat: a rough low voice through a mouth (`mouth`: its formants, [Hz, q, loudness]); `rattle`: it flutters so many times a second (a snore) */
const throat = (core: AudioCore, dst: AudioNode, o: { t: number; len: number; f0: number; f1: number; mouth: ReadonlyArray<readonly [number, number, number]>; peak: number; attack: number; rattle?: number }) => {
  const c = core.ctx, os = c.createOscillator(), v = c.createGain(), end = o.t + o.len; os.type = 'sawtooth'; os.frequency.setValueAtTime(o.f0, o.t); os.frequency.linearRampToValueAtTime(o.f1, end);
  v.gain.setValueAtTime(FLOOR, o.t); v.gain.linearRampToValueAtTime(o.peak, o.t + o.attack);
  if (o.rattle) for (let x = o.t + o.attack; x < end - 0.12; x += 1 / o.rattle) { v.gain.linearRampToValueAtTime(o.peak * 0.18, x + 0.5 / o.rattle); v.gain.linearRampToValueAtTime(o.peak, x + 0.96 / o.rattle); }
  v.gain.setTargetAtTime(FLOOR, end - 0.1, 0.05); os.connect(v);
  for (const [hz, q, loud] of o.mouth) { const f = c.createBiquadFilter(), g = c.createGain(); f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q; g.gain.value = loud; v.connect(f); f.connect(g); g.connect(dst); }
  os.start(o.t); os.stop(end + 0.3);
};

export const SFX: Record<string, Fx> = {






















  /**
   * A boss roar. `a` is the world (1..10): each world's boss has its own pitch and voice, and some add a layer
   * (a hiss tail, stone grinding, fire, a metallic ring). The calls differ a little every time too.
   */
  roar(core, _k, a = 0) {
    const t = core.ctx.currentTime;
    const w = Math.round(a);
    const sc = roarPitch(w) * jit(0.05);
    const d = out(core, 0.5);
    const dur = 0.95;
    const os = core.ctx.createOscillator();
    os.type = 'sawtooth';
    os.frequency.setValueAtTime(95 * sc, t);
    os.frequency.linearRampToValueAtTime(130 * sc, t + 0.2);
    os.frequency.exponentialRampToValueAtTime(55 * sc, t + dur);
    const fm = core.ctx.createOscillator();
    fm.frequency.value = 28 * byVar([1, 1.35, 0.8, 1.15]) / Math.sqrt(sc);
    const fg = core.ctx.createGain();
    fg.gain.value = 22 * sc;
    fm.connect(fg);
    fg.connect(os.frequency);
    const lp = core.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(500 * Math.sqrt(sc), t);
    lp.frequency.linearRampToValueAtTime(1300 * Math.sqrt(sc), t + 0.25);
    lp.frequency.exponentialRampToValueAtTime(300 * Math.sqrt(sc), t + dur);
    lp.Q.value = 3;
    const g = core.ctx.createGain();
    envelope(g.gain, t, { a: 0.05, peak: 0.55, d: 0.3, sustain: 0.3, hold: dur - 0.25, r: 0.3 });
    os.connect(lp);
    lp.connect(g);
    g.connect(d);
    os.start(t);
    fm.start(t);
    os.stop(t + dur + 0.4);
    fm.stop(t + dur + 0.4);
    tone(core, { t, f0: 70 * sc, f1: 30 * sc, dec: 1.0, peak: 0.5, dst: d });
    noise(core, { t, type: 'bandpass', f0: 600 * sc, f1: 300 * sc, q: 0.7, peak: 0.22, dec: dur, attack: 0.1, dst: d, pink: true });
    if (w === 1) {
      noise(core, { t: t + 0.3, type: 'highpass', f0: 4500, peak: 0.2, dec: 0.6, attack: 0.25, dst: d });
    } else if (w === 7) {
      noise(core, { t, type: 'bandpass', f0: 180, f1: 90, q: 4, peak: 0.35, dec: 0.9, dst: d });
      for (let i = 0; i < 5; i++) noise(core, { t: t + 0.08 + i * 0.13 + Math.random() * 0.04, type: 'bandpass', f0: 300, q: 3, peak: 0.2, dec: 0.08, dst: d });
    } else if (w === 9) {
      noise(core, { t, type: 'bandpass', f0: 1800, q: 0.6, peak: 0.3, dec: 0.9, attack: 0.15, dst: d, pink: true });
      for (let i = 0; i < 10; i++) noise(core, { t: t + Math.random() * 0.9, type: 'highpass', f0: 4000, peak: 0.15, dec: 0.02, dst: d });
    } else if (w === 10) {
      for (const r of [1, 2.7, 5.0]) tone(core, { t: t + 0.05, f0: 420 * r * jit(0.01), dec: 1.4, peak: 0.06 / r ** 0.5, attack: 0.01, dst: d });
      noise(core, { t, type: 'highpass', f0: 5000, peak: 0.12, dec: 0.1, dst: d });
    }
  },





  /** [ENG-W5F] a teapot about to pour (pieces/darePiece.ts): its lid's china tap, and its whistle a step higher each time (`arg` 0..7) */
  kettle(core, _k, arg = 0) {
    const t = core.ctx.currentTime, i = Math.max(0, Math.min(7, arg));
    const d = out(core, 0.8);
    tone(core, { t, f0: 2350, dec: 0.05, peak: 0.05, dst: d });
    tone(core, { t, f0: 3760, dec: 0.03, peak: 0.03, dst: d });
    const f = 880 * 2 ** ((i * 2) / 12);
    tone(core, { t: t + 0.02, f0: f, f1: f * 1.05, dec: 0.2, attack: 0.03, peak: 0.02 + 0.006 * i, dst: d });
    noise(core, { t: t + 0.02, type: 'bandpass', f0: f * 2, q: 6, peak: 0.03 + 0.008 * i, dec: 0.16, attack: 0.03, dst: d });
  },

  /** a step on the road he walks asleep (sleepWalk.ts): one soft note (`arg`: its semitones over middle C) */
  roadStep(core, _k, arg = 0) { softNote(core, arg); },
  /** the same note, as soft as a petal's (8-3: each baby caught, in quick turns; pieces/babiesPiece.ts) [ENG-W5E] */
  roadStepSoft(core, _k, arg = 0) { softNote(core, arg, -6); },

  /** [ENG-W6HERD] a sleepwalker's foot on him (pieces/sleepwalkPiece.ts): one small music-box note (`arg`: its semitones over the C of 523 Hz; +100: softer yet, under the tune) */
  sleepNote(core, _k, arg = 0) {
    const t = core.ctx.currentTime, low = arg > 50, d = out(core, 0.7), f = 523.2 * 2 ** ((low ? arg - 100 : arg) / 12), p = low ? 0.025 : 0.06;
    tone(core, { t, f0: f, dec: 0.5, attack: 0.008, peak: p, dst: d });
    tone(core, { t, f0: f * 2, dec: 0.22, attack: 0.008, peak: p * 0.3, dst: d });
  },

  /** a stone with a face hears him (pieces/facePiece.ts): one low note from inside the stone, at once, with a knock of grit on its front */
  stoneHears(core) {
    const t = core.ctx.currentTime, d = out(core, 0.8);
    tone(core, { t, f0: 110, f1: 104, dec: 0.75, attack: 0.012, peak: 0.34, dst: d });
    tone(core, { t, f0: 220, f1: 209, dec: 0.45, attack: 0.012, peak: 0.13, dst: d });
    tone(core, { t, f0: 331, dec: 0.22, peak: 0.05, dst: d });
    noise(core, { t, type: 'bandpass', f0: 420, f1: 260, q: 2, peak: 0.12, dec: 0.09, dst: d, pink: true });
  },
  /**
   * [ENG-W6LIGHTS] a very old stone sighs (7-3: the chair that was not the right one, as it goes in under him). A sigh, not a groan: breath first, then a tired low "uhh" on it that sinks and gives up,
   * and the air goes on a little after the voice. Everything falls: the pitch, the mouth (the formants from "uh" to a closed "oh"), the loudness. 1.6 s, its weight at 400 to 1,100 Hz, where a phone has a voice.
   */
  stoneSigh(core) {
    const c = core.ctx, t = c.currentTime, d = out(core, 0.9), k = jit(0.05), end = t + 1.6;
    // the breath
    for (const [f0, f1, q, peak] of [[980, 430, 0.9, 0.5], [2100, 1100, 1.1, 0.14]] as const) {
      const src = core.noiseSource(t, 1.7, true), f = c.createBiquadFilter(), g = c.createGain();
      f.type = 'bandpass'; f.Q.value = q;
      f.frequency.setValueAtTime(f0 * 0.8 * k, t); f.frequency.linearRampToValueAtTime(f0 * k, t + 0.16); f.frequency.exponentialRampToValueAtTime(f1 * k, end);
      g.gain.setValueAtTime(FLOOR, t); g.gain.linearRampToValueAtTime(peak, t + 0.16); g.gain.setTargetAtTime(peak * 0.42, t + 0.2, 0.22); g.gain.setTargetAtTime(FLOOR, t + 0.95, 0.2);
      src.connect(f); f.connect(g); g.connect(d);
    }
    // the voice on it: a throat, and a mouth that closes
    const os = c.createOscillator(), v = c.createGain(), a = t + 0.09;
    os.type = 'sawtooth';
    os.frequency.setValueAtTime(112 * k, a); os.frequency.linearRampToValueAtTime(124 * k, a + 0.14); os.frequency.exponentialRampToValueAtTime(70 * k, a + 1.15);
    v.gain.setValueAtTime(FLOOR, a); v.gain.linearRampToValueAtTime(0.3, a + 0.15); v.gain.setTargetAtTime(0.12, a + 0.25, 0.25); v.gain.setTargetAtTime(FLOOR, a + 0.75, 0.13);
    os.connect(v);
    for (const [f0, f1, q, peak] of [[560, 400, 5, 1], [1040, 760, 7, 0.55], [2150, 1950, 9, 0.12]] as const) {
      const f = c.createBiquadFilter(), g = c.createGain();
      f.type = 'bandpass'; f.Q.value = q; g.gain.value = peak;
      f.frequency.setValueAtTime(f0, a); f.frequency.exponentialRampToValueAtTime(f1, a + 1.1);
      v.connect(f); f.connect(g); g.connect(d);
    }
    os.start(a); os.stop(end);
  },
  /** [ENG-W5T] the giant wakes (pieces/golemPiece.ts): one long low breath out of a mountain, falling, dust in it; his own voice comes under it (stoneVoice.ts). `arg` 1: he sleeps, the same breath
   *  slower and far softer */
  giantBreath(core, _k, arg = 0) {
    const t = core.ctx.currentTime, d = out(core, 0.8), v = arg ? 0.8 : 1.6, long = arg ? 1.6 : 1;
    noise(core, { t, type: 'bandpass', f0: 620, f1: 230, q: 0.9, peak: 0.42 * v, attack: 0.35 * long, dec: 1.1 * long, dst: d, pink: true });
    noise(core, { t: t + 0.1, type: 'bandpass', f0: 1500, f1: 700, q: 1.2, peak: 0.07 * v, attack: 0.3 * long, dec: 0.8 * long, dst: d, pink: true });
  },
  /** [ENG-SWIM] a big soft one sighs in her sleep before she turns over (swoopTurns.ts) */
  sheSighs(core) {
    // (in through the nose, short, and then out, long, falling, with a very low contented hum under it)
    const t = core.ctx.currentTime, d = out(core, 0.8);
    noise(core, { t, type: 'bandpass', f0: 800, f1: 1300, q: 1.2, peak: 0.1, attack: 0.3, dec: 0.12, dst: d, pink: true });
    noise(core, { t: t + 0.42, type: 'bandpass', f0: 1250, f1: 480, q: 0.9, peak: 0.24, attack: 0.12, dec: 0.85, dst: d, pink: true });
    for (const [r, peak] of [[1, 0.03], [2, 0.022], [3, 0.012]] as const) tone(core, { t: t + 0.46, f0: 196 * r, f1: 130 * r, sweep: 0.7, attack: 0.14, dec: 0.6, peak, dst: d });
  },
  /** [ENG-SWIM] a big soft one flops over on a bed of leaves (swoopTurns.ts): a round soft weight, no knock in it, and the leaves under her after it */
  sheFlops(core) {
    const t = core.ctx.currentTime, d = out(core, 1.1);
    tone(core, { t, f0: 110, f1: 58, sweep: 0.16, attack: 0.02, dec: 0.28, peak: 0.2, dst: d });
    noise(core, { t, type: 'lowpass', f0: 1100, f1: 260, q: 0.7, peak: 0.34, attack: 0.012, dec: 0.2, dst: d, pink: true });
    noise(core, { t: t + 0.05, type: 'bandpass', f0: 2300, f1: 1300, q: 0.8, peak: 0.2, attack: 0.06, dec: 0.45, dst: d, pink: true });
  },
  /** [W8-PITCH-2] Pokey bites into a hedge of thorns (S-1): three small dry cracks and a dull tear, no two alike, over before the next */
  nibble(core, _k, n = 0) {
    const t = core.ctx.currentTime, d = out(core, 0.8), k = 1 + 0.09 * Math.sin(n * 2.4);
    for (const [at, peak, f, dec] of [[0, 0.5, 2300 * k, 0.03], [0.026, 0.3, 3100 * k, 0.022], [0.05 + 0.006 * (n % 3), 0.4, 1750 * k, 0.04]] as const) noise(core, { t: t + at, type: 'bandpass', f0: f, q: 1.1, peak, dec, dst: d });
    tone(core, { t, type: 'triangle', f0: 210, f1: 90, sweep: 0.07, dec: 0.08, peak: 0.16, dst: d });
  },
  /** [W8-PITCH-2] a thick thorn is about to tear loose (S-1): dry wood under strain, a second long, in little jerks, higher as it goes */
  thornCreak(core) {
    const t = core.ctx.currentTime, d = out(core, 0.8);
    for (let i = 0; i < 9; i++) { const at = t + 0.02 + i * 0.105 - 0.004 * i * (i % 3), u = i / 8, f = 620 + 430 * u; noise(core, { t: at, type: 'bandpass', f0: f, f1: f * 1.12, q: 7, peak: 0.5 + 0.12 * u, attack: 0.012, dec: 0.06, dst: d }); tone(core, { t: at, type: 'triangle', f0: f * 0.5, f1: f * 0.56, attack: 0.012, dec: 0.05, peak: 0.05 + 0.02 * u, dst: d }); }
  },
  /** [ENG-SWIM] one slow beat of very large wings a way off (8-6's second shadow): a soft push of air down, and a smaller one as they come up. Nothing in it is a knock: he may just think he heard it */
  sheBeats(core) {
    const t = core.ctx.currentTime, d = out(core, 1.1);
    noise(core, { t, type: 'bandpass', f0: 900, f1: 380, q: 0.8, peak: 0.5, attack: 0.07, dec: 0.26, dst: d, pink: true });
    noise(core, { t: t + 0.34, type: 'bandpass', f0: 1300, f1: 820, q: 1, peak: 0.18, attack: 0.09, dec: 0.2, dst: d, pink: true });
  },
  /** [ENG-SWIM] a hollow tree full of small sleepers breathes out (swoopBreath.ts): one soft breath, two seconds, falling; many noses, so two a little apart. Softer than a sleeper's snore */
  sleepersBreathe(core) {
    const t = core.ctx.currentTime, d = out(core, 0.8);
    for (const [at, f0, f1, peak] of [[0, 760, 340, 0.085], [0.12, 1180, 560, 0.04]] as const) noise(core, { t: t + at, type: 'bandpass', f0, f1, q: 1, peak, attack: 0.55, dec: 1.35, dst: d, pink: true });
  },
  /** [ENG-W6HERD] a very big cat who would never admit it purrs (lightCat.ts): a stroke in, and a longer, lower one out, both rattling some 25 times a second. `arg` its loudness, 1 to 9. Its weight is over 500 Hz, where a phone has a voice */
  catPurr(core, _k, arg = 7) {
    const t = core.ctx.currentTime, v = Math.max(1, Math.min(9, arg)) / 9, d = out(core, 0.75); d.gain.value *= 0.46 * v ** 1.3;
    throat(core, d, { t, len: 0.72, f0: 74, f1: 82, mouth: [[600, 4, 1], [1080, 5, 0.6], [1900, 5, 0.18]], peak: 0.7, attack: 0.16, rattle: 27 });
    throat(core, d, { t: t + 0.82, len: 1, f0: 70, f1: 60, mouth: [[520, 4, 1], [920, 5, 0.65], [1650, 5, 0.16]], peak: 0.9, attack: 0.14, rattle: 24 });
    noise(core, { t: t + 0.82, type: 'bandpass', f0: 1500, f1: 900, q: 1, peak: 0.05, attack: 0.2, dec: 0.7, dst: d, pink: true });
  },
  /** [ENG-W6HERD] one word out of a very great stone (pieces/rollerPiece.ts, the arms): far down, it swells, opens and is shut off */
  stoneWord(core) {
    const t = core.ctx.currentTime, d = out(core, 0.85);
    for (const [r, peak, dec] of [[1, 0.42, 1.1], [2, 0.26, 0.9], [3, 0.16, 0.7], [5.02, 0.05, 0.5]] as const) tone(core, { t, f0: 58 * r, f1: 49 * r, sweep: 0.9, attack: 0.16, dec, peak, dst: d });
    noise(core, { t: t + 0.05, type: 'bandpass', f0: 240, f1: 460, q: 2.2, peak: 0.12, attack: 0.18, dec: 0.5, dst: d, pink: true });
    noise(core, { t: t + 0.78, type: 'lowpass', f0: 700, peak: 0.14, dec: 0.06, dst: d, pink: true });
  },
  /** [ENG-W6HERD] a small stone lies down for good (pieces/rollerPiece.ts): one long breath out through its nose, falling, `arg` tenths of a second */
  stoneSighs(core, _k, arg = 19) {
    const t = core.ctx.currentTime, d = out(core, 0.8), secs = arg / 10;
    noise(core, { t, type: 'bandpass', f0: 1150, f1: 360, q: 1.1, peak: 0.13, attack: secs * 0.16, dec: secs * 0.84, dst: d, pink: true });
    tone(core, { t, f0: 262, f1: 147, sweep: secs, attack: secs * 0.14, dec: secs * 0.8, peak: 0.085, dst: d });
    tone(core, { t: t + secs * 0.94, f0: 98, dec: 0.4, attack: 0.02, peak: 0.2, dst: d });
  },
  /** [ENG-W7HEAD] a great stone head up there calls (pieces/headPiece.ts): "hoo, hoo", the second lower. `arg` its loudness 1 (far) to 9; from 10 on the second head's: higher */
  headCall(core, _k, arg = 9) {
    const t = core.ctx.currentTime, two = arg >= 10, v = ((arg % 10) || 1) / 9, d = out(core, 1 - 0.4 * v), f = two ? 1.5 : 1; d.gain.value *= 0.55 * v ** 1.4;
    for (const [at, k, len] of [[0, 1, 0.24], [0.34, 0.84, 0.5]] as const) throat(core, d, { t: t + at, len, f0: 196 * f * k, f1: 185 * f * k, mouth: [[430 * f, 4, 1], [860 * f, 6, 0.8], [1500 * f, 8, 0.25]], peak: 0.62, attack: 0.05 });
  },
  /** [ENG-W7HEAD] a great stone head asleep (pieces/headPiece.ts): a rattle in, a long breath out. `arg` as the call's; the second head's is higher, and a small whistle as the air goes. Its weight is
   *  over 500 Hz, where a phone has a voice (tools/audio/headSounds.mjs) */
  headSnore(core, _k, arg = 9) {
    const t = core.ctx.currentTime, two = arg >= 10, v = ((arg % 10) || 1) / 9, d = out(core, 0.9 - 0.5 * v), f = two ? 1.45 : 1; d.gain.value *= 0.36 * v ** 1.4;
    throat(core, d, { t, len: 0.85, f0: 84 * f, f1: 108 * f, mouth: [[560 * f, 5, 1], [1080 * f, 6, 0.7], [2100, 6, 0.2]], peak: 0.85, attack: 0.3, rattle: two ? 27 : 21 });
    noise(core, { t, type: 'bandpass', f0: 700 * f, f1: 980 * f, q: 1.6, peak: 0.14, attack: 0.3, dec: 0.5, dst: d, pink: true });
    noise(core, { t: t + 1.1, type: 'bandpass', f0: 1250 * f, f1: 560 * f, q: 1.1, peak: 0.24, attack: 0.18, dec: 0.75, dst: d, pink: true });
    if (two) tone(core, { t: t + 1.2, f0: 1480, f1: 1050, sweep: 0.6, attack: 0.12, dec: 0.5, peak: 0.05, dst: d });
  },
  /** [ENG-STEPFOOT] something tickles in a mountain's throat (pieces/bentTreePiece.ts). `arg` 0: "hck", a short catch, shut at both ends; 1: the cough, "HAAA", with the air and the soot after it */
  mountainCough(core, _k, arg = 0) {
    const t = core.ctx.currentTime, d = out(core, arg ? 0.75 : 0.5);
    if (!arg) {
      noise(core, { t, type: 'bandpass', f0: 1500, f1: 620, q: 1.6, peak: 0.5, attack: 0.004, dec: 0.07, dst: d });
      throat(core, d, { t: t + 0.03, len: 0.15, f0: 150, f1: 235, mouth: [[520, 5, 1], [1150, 6, 0.7]], peak: 0.6, attack: 0.02 });
      return;
    }
    noise(core, { t, type: 'bandpass', f0: 2100, f1: 420, q: 0.7, peak: 0.6, attack: 0.012, dec: 0.75, dst: d, pink: true });
    throat(core, d, { t, len: 0.7, f0: 190, f1: 74, mouth: [[760, 4, 1], [1240, 5, 0.8], [2500, 5, 0.25]], peak: 0.75, attack: 0.03, rattle: 33 });
    tone(core, { t, f0: 92, f1: 38, sweep: 0.4, attack: 0.005, dec: 0.6, peak: 0.45, dst: d });
    noise(core, { t: t + 0.5, type: 'bandpass', f0: 900, f1: 260, q: 0.8, peak: 0.16, attack: 0.3, dec: 1.4, dst: d, pink: true });
  },
  /** [ENG-STEPFOOT] the wind leans on a tree: its wood gives, a slow creak that climbs (pieces/bentTreePiece.ts) */
  treeCreak(core) {
    const t = core.ctx.currentTime, d = out(core, 0.4);
    throat(core, d, { t, len: 0.55, f0: 118, f1: 190, mouth: [[640, 9, 0.9], [1320, 10, 0.6], [2300, 8, 0.2]], peak: 0.3, attack: 0.08, rattle: 26 });
  },
  /** [ENG-STEPFOOT] a whole mountain asleep, one half of a breath, `arg` 0 out, 1 in, 2 a short one out, half a second and faint (pieces/bentTreePiece.ts, whose clock it is): deep and slow. In, a rattle that climbs; out, a long breath that
   *  falls with a flutter in it. Each is loudest at its middle, as the wind it makes is. Its weight is over 400 Hz too, where a phone has a voice */
  mountainSnore(core, _k, kind = 0) {
    // (3 and 4: out and in from far off, heard at its foot before anybody has felt it)
    const c = core.ctx, t = c.currentTime, arg = kind % 3, d = out(core, kind > 2 ? 0.2 : 0.7), secs = arg === 2 ? 0.55 : 1.6, swell = c.createGain(), hump = new Float32Array(new ArrayBuffer(33 * 4));
    // (the wind's own shape, bentTree.ts breathAt: the ear knows its height, eyes shut)
    for (let i = 0; i < 33; i++) hump[i] = FLOOR + (arg === 1 ? 0.42 : arg === 2 ? 0.8 : 1.15) * Math.sin((Math.PI * i) / 32) ** 1.6;
    swell.gain.setValueCurveAtTime(hump, t, secs); swell.connect(d);
    if (arg === 1) {
      throat(core, swell, { t, len: secs, f0: 58, f1: 82, mouth: [[430, 4, 1], [820, 5, 0.75], [1500, 6, 0.25]], peak: 0.5, attack: 0.1, rattle: 15 });
      noise(core, { t, type: 'bandpass', f0: 380, f1: 820, q: 1.3, peak: 0.24, attack: 0.8, dec: 3, dst: swell, pink: true });
      return;
    }
    noise(core, { t, type: 'bandpass', f0: 900, f1: 300, q: 0.9, peak: 0.34, attack: arg ? 0.2 : 0.8, dec: 3, dst: swell, pink: true });
    throat(core, swell, { t, len: secs, f0: 70, f1: 46, mouth: [[380, 4, 1], [700, 5, 0.5]], peak: 0.14, attack: 0.1, rattle: 9 });
  },
  /** [ENG-W9HEAT] steam (pieces/heatPiece.ts). `arg` 0: one hot foot comes down, a very small "tss"; 1: something cool has him at last, a long "pssshh" that falls and thins out. Its weight is at 3 to
   *  6 kHz, clear of his footsteps and the music's tune */
  hiss(core, _k, arg = 0) {
    const t = core.ctx.currentTime, k = jit(0.08);
    if (!arg) { noise(core, { t, type: 'bandpass', f0: 5200 * k, f1: 3900 * k, q: 1.3, peak: 0.07, attack: 0.006, dec: 0.07, dst: out(core, 0.95) }); return; }
    const d = out(core, 0.85);
    noise(core, { t, type: 'bandpass', f0: 5600 * k, f1: 2300 * k, q: 0.9, peak: 0.17, attack: 0.012, dec: 0.62, dst: d });
    noise(core, { t: t + 0.03, type: 'highpass', f0: 6500, peak: 0.05, attack: 0.02, dec: 0.3, dst: d });
  },
  /** [ENG-W6MUD] a jackfruit whistling through the air (pieces/jackfruitPiece.ts). `arg` 0: off it goes, up and away, fainter; else it comes down for
   *  this many tenths of a second, lower and louder all the way to the ground */
  fruitWhistle(core, _k, arg = 0) {
    const t = core.ctx.currentTime, d = out(core, 0.8), up = arg <= 0, secs = up ? 1.1 : arg / 10;
    for (const [r, peak] of [[1, 0.056], [2.01, 0.01]] as const) tone(core, { t, f0: (up ? 620 : 2250) * r, f1: (up ? 2500 : 640) * r, sweep: secs, attack: up ? 0.05 : secs * 0.96, dec: up ? secs : 0.05, peak: up ? peak * 0.8 : peak, dst: d });
    noise(core, { t, type: 'bandpass', f0: up ? 1300 : 3600, f1: up ? 4200 : 1100, q: 3, peak: up ? 0.03 : 0.05, attack: up ? 0.05 : secs * 0.96, dec: up ? secs : 0.05, dst: d });
  },

  /**
   * THE HORN FAR ABOVE (ENG-41A P4; World 4: the first sound of the General, no words): a war horn a long way off, heard from the bottom
   * of a gorge. A low brass call (a held note, then a step up a fourth, held and let die) through a dark filter, quiet and soaked in the
   * far reverb, with a slow swell and a little wobble, so it reads as somebody, far away, and never as a hazard's cue.
   */
  horn(core) {
    const t = core.ctx.currentTime;
    const d = out(core, 0.85);
    const call = [
      { at: 0, f: 98, len: 1.25 },
      { at: 1.15, f: 130.8, len: 1.7 },
    ];
    for (const n of call) {
      const t0 = t + n.at;
      for (const [type, det, peak] of [['sawtooth', -6, 0.055], ['sawtooth', 7, 0.045], ['square', 0, 0.02]] as const) {
        const os = core.ctx.createOscillator();
        os.type = type;
        os.frequency.setValueAtTime(n.f * 0.985, t0);
        os.frequency.linearRampToValueAtTime(n.f, t0 + 0.18);
        os.detune.value = det;
        const vib = core.ctx.createOscillator();
        vib.frequency.value = 4.6;
        const vg = core.ctx.createGain();
        vg.gain.value = n.f * 0.006;
        vib.connect(vg);
        vg.connect(os.frequency);
        const lp = core.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(380, t0);
        lp.frequency.linearRampToValueAtTime(720, t0 + 0.35);
        lp.frequency.exponentialRampToValueAtTime(420, t0 + n.len);
        lp.Q.value = 1.2;
        const g = core.ctx.createGain();
        envelope(g.gain, t0, { a: 0.22, peak, d: 0.3, sustain: peak * 0.8, hold: n.len - 0.5, r: 0.55 });
        os.connect(lp);
        lp.connect(g);
        g.connect(d);
        os.start(t0);
        vib.start(t0);
        os.stop(t0 + n.len + 0.7);
        vib.stop(t0 + n.len + 0.7);
      }
    }
    // (the air of the gorge between him and it)
    noise(core, { t, type: 'bandpass', f0: 520, q: 0.6, peak: 0.03, dec: 3.0, attack: 0.6, dst: d, pink: true });
  },

  /** low health: two soft heartbeats */
  heartbeat(core) {
    const t = core.ctx.currentTime;
    const d = out(core, 0.05);
    tone(core, { t, f0: 70, f1: 45, dec: 0.16, peak: 0.45, dst: d });
    tone(core, { t: t + 0.18, f0: 62, f1: 42, dec: 0.18, peak: 0.34, dst: d });
  },

  // ----------------------------------------------------------------- predators (a: 0 telegraph, 1 launch, 2 impact)
  ocelotCall(core, _k, a = 0) {
    const t = core.ctx.currentTime;
    const d = out(core, 0.15, a === 2 ? UNDER.ocelot : 0);
    const pj = jit(0.1);
    if (a === 0) {
      noise(core, { t, type: 'bandpass', f0: 2900 * pj, f1: 1800, q: 1.1, peak: 0.2, dec: byVar([0.3, 0.4, 0.24, 0.34]), attack: 0.04, dst: d });
      tone(core, { t, type: 'sawtooth', f0: 560 * pj, f1: byVar([380, 300, 440, 340]), dec: 0.28, peak: 0.07, dst: d, lp: 1500 });
    } else if (a === 1) {
      noise(core, { t, type: 'bandpass', f0: 700, f1: 2000, q: 0.9, peak: 0.2, dec: 0.15, dst: d, pink: true });
      tone(core, { t, type: 'sawtooth', f0: 420, f1: 300, dec: 0.18, peak: 0.12, dst: d, lp: 1400 });
    } else {
      smp(core, d, t, 'softH', { gain: 0.9, rate: 1.4, sat: 3 });
      tone(core, { t, f0: 120, f1: 55, dec: 0.15, peak: 0.35, dst: d });
      noise(core, { t, type: 'lowpass', f0: 1500, f1: 300, peak: 0.15, dec: 0.1, dst: d, pink: true });
    }
  },

  jaguarCall(core, _k, a = 0) {
    const t = core.ctx.currentTime;
    const d = out(core, 0.3, a === 2 ? UNDER.jaguar : 0);
    if (a === 0) {
      // a low rolling growl
      const pj = jit(0.1);
      const os = core.ctx.createOscillator();
      os.type = 'sawtooth';
      os.frequency.setValueAtTime(75 * pj, t);
      os.frequency.linearRampToValueAtTime(95 * pj, t + 0.3);
      os.frequency.exponentialRampToValueAtTime(60 * pj, t + 0.7);
      const tr = core.ctx.createOscillator();
      tr.frequency.value = byVar([24, 18, 30, 22]);
      const tg = core.ctx.createGain();
      tg.gain.value = 18;
      tr.connect(tg);
      tg.connect(os.frequency);
      const lp = core.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 650;
      lp.Q.value = 2.5;
      const g = core.ctx.createGain();
      envelope(g.gain, t, { a: 0.08, peak: 0.4, d: 0.2, sustain: 0.22, hold: byVar([0.45, 0.6, 0.35, 0.5]), r: 0.2 });
      os.connect(lp);
      lp.connect(g);
      g.connect(d);
      os.start(t);
      tr.start(t);
      os.stop(t + 1);
      tr.stop(t + 1);
      noise(core, { t, type: 'bandpass', f0: 400, q: 0.8, peak: 0.1, dec: 0.7, attack: 0.15, dst: d, pink: true });
    } else if (a === 1) {
      noise(core, { t, type: 'bandpass', f0: 300, f1: 1500, q: 0.8, peak: 0.3, dec: 0.28, dst: d, pink: true });
      tone(core, { t, type: 'sawtooth', f0: 220, f1: 110, dec: 0.3, peak: 0.2, dst: d, lp: 900 });
    } else {
      smp(core, d, t, 'punchH', { gain: 1.0, rate: 1.1, sat: 3 });
      smp(core, d, t, 'mining', { gain: 0.5, rate: 1.4, sat: 2.5 });
      tone(core, { t, f0: 100, f1: 38, dec: 0.4, peak: 0.6, dst: d });
      noise(core, { t, type: 'lowpass', f0: 2200, f1: 250, peak: 0.3, dec: 0.25, dst: d });
    }
  },

  boaCall(core, _k, a = 0) {
    const t = core.ctx.currentTime;
    const d = out(core, 0.2, a === 2 ? UNDER.boa : 0);
    if (a === 0) {
      // a long hiss with a rattle at the end
      const hd = byVar([0.5, 0.65, 0.4, 0.55]);
      noise(core, { t, type: 'bandpass', f0: byVar([3000, 2600, 3400, 2800]), q: 0.55, peak: 0.8, dec: hd, attack: 0.08, dst: d, pink: true });
      noise(core, { t, type: 'bandpass', f0: 1300, q: 0.7, peak: 0.4, dec: hd, attack: 0.1, dst: d, pink: true });
    } else if (a === 1) {
      noise(core, { t, type: 'bandpass', f0: 1800, f1: 4200, q: 0.6, peak: 2.2, dec: 0.18, dst: d, pink: true });
      tone(core, { t, f0: 400, f1: 150, dec: 0.12, peak: 0.12, dst: d });
    } else {
      smp(core, d, t, 'softH', { gain: 1.0, rate: 1.25, sat: 3 });
      tone(core, { t, f0: 140, f1: 70, dec: 0.12, peak: 0.3, dst: d });
      noise(core, { t, type: 'bandpass', f0: 1500, q: 1.4, peak: 0.1, dec: 0.05, dst: d });
    }
  },

  caimanCall(core, _k, a = 0) {
    const t = core.ctx.currentTime;
    const d = out(core, 0.25);
    if (a === 0) {
      // a bubbly, rumbling hiss
      const pj = jit(0.1);
      tone(core, { t, type: 'sawtooth', f0: 55 * pj, f1: 48 * pj, dec: byVar([0.5, 0.65, 0.4, 0.55]), peak: 0.28, dst: d, lp: 300, attack: 0.1 });
      noise(core, { t, type: 'bandpass', f0: 300 * pj, f1: 600, q: 1.5, peak: 0.16, dec: 0.5, attack: 0.1, dst: d, pink: true });
    } else if (a === 1) {
      noise(core, { t, type: 'lowpass', f0: 1000, f1: 3000, peak: 0.22, dec: 0.2, dst: d, pink: true });
    } else {
      // jaws slam: a wooden clack and a thud
      smp(core, d, t, 'woodH', { gain: 1.0, rate: 1.3, sat: 2 });
      smp(core, d, t, 'punchH', { gain: 0.8, rate: 1.1, sat: 3 });
      noise(core, { t, type: 'bandpass', f0: 2000, q: 1.6, peak: 0.3, dec: 0.045, dst: d });
      tone(core, { t, f0: 95, f1: 50, dec: 0.2, peak: 0.6, dst: d });
      noise(core, { t: t + 0.05, type: 'bandpass', f0: 1800, q: 2.2, peak: 0.25, dec: 0.04, dst: d });
    }
  },

  tayraCall(core, _k, a = 0) {
    const t = core.ctx.currentTime;
    const d = out(core, 0.15);
    if (a === 0) {
      chirps(core, d, t, { n: byVar([5, 4, 6, 5]), gap: byVar([0.07, 0.085, 0.06, 0.075]), f0: 1700 * jit(0.1), f1: 2400, dec: 0.05, peak: 0.22, type: 'triangle' });
    } else if (a === 1) {
      noise(core, { t, type: 'bandpass', f0: 1200, f1: 3500, q: 1, peak: 0.28, dec: 0.2, dst: d, pink: true });
      chirps(core, d, t, { n: 2, gap: 0.05, f0: 2000, f1: 2800, dec: 0.05, peak: 0.1, type: 'square' });
    } else {
      smp(core, d, t, 'punchM', { gain: 0.9, rate: 1.6, sat: 3 });
      tone(core, { t, f0: 150, f1: 70, dec: 0.1, peak: 0.3, dst: d });
      noise(core, { t, type: 'highpass', f0: 2600, peak: 0.08, dec: 0.04, dst: d });
    }
  },

  // ----------------------------------------------------------------- interface
  // (the swoops run between the home note and its octave in the music's key, so pausing and resuming sit in the stage's music)
  /** the first beat of a level */
  levelStart(core, key) {
    const t = core.ctx.currentTime;
    const d = out(core, 0.35, UNDER.start);
    congaHi(core, d, t, 0.7);
    [0, 2, 4].forEach((n, i) => note(core, marimba, t + 0.05 + i * 0.1, ladder(key, n), 0.8, d));
  },
};

export type SfxName = keyof typeof SFX;


/** which version of the effect to play and how long the combo is: both change the sound a little */
export interface FxVariation {
  /** 0..3 */
  variant?: number;
  /** hits landed in a row */
  streak?: number;
}

/** play an effect with its loudness trim */

export function runFx(name: string, core: AudioCore, key: KeyInfo, arg?: number, v: FxVariation = {}) {
  const fn = SFX[name];
  if (!fn) return;
  TRIM = fxGain(name);
  VAR = Math.max(0, Math.floor(v.variant ?? 0));
  STREAK = Math.max(0, Math.floor(v.streak ?? 0));
  try {
    fn(core, key, arg);
  } finally {
    TRIM = 1;
    VAR = 0;
    STREAK = 0;
  }
}
