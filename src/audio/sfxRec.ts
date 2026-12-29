/**
 * The recorded effect set (polish-sfx, Matt 2026-10-29: "pings everywhere... like pinball"): every effect is a set of real CC0 recordings
 * (src/assets/sfxrec/<effect>_<n>.mp3; their Freesound sources in reference/audio-previews/sfx-v1/LICENCES.md, built by
 * tools/audio/sfxv1/build.py). It replaces the synthesized effects outright.
 *
 * How a frequent effect avoids sounding like a machine gun:
 *   - several takes, played from a shuffle bag (every take once before any repeats, never the same one twice in a row);
 *   - a little pitch and gain jitter on each;
 *   - a shortest gap between two of the same, and a cap on how many may start together (the rest are dropped, not stacked);
 *   - each take's level from calib.py (TAKE_DB), so they sit where the loudness plan (SN-2) put the old ones.
 *
 * recFor() turns the game's old effect names (Conductor.fx) into the new ones; it is pure, so the tests check the mapping.
 */
import type { AudioCore } from './core.ts';
import { ENEMY_ORDER, unpackHit, type Material } from './combat.ts';
import { TAKE_DB } from './sfxRecLevels.ts';

/** what he is walking on: each has its own footsteps */
export type Surface = 'moss' | 'wood' | 'stone' | 'water';

/** each world's ground (World 6's mangrove boardwalks and World 8's treetop branches are wood; the caves, cliffs, ruins and fortress stone) */
export const WORLD_SURFACE: Readonly<Record<number, Surface>> = { 1: 'moss', 2: 'moss', 3: 'stone', 4: 'stone', 5: 'moss', 6: 'wood', 7: 'stone', 8: 'wood', 9: 'stone', 10: 'stone' };

export interface Rule {
  /** shortest gap between two (s) */
  gap: number;
  /** at most this many may start within 0.3 s; later ones are dropped */
  cap: number;
  /** pitch jitter, as a playback-rate fraction (+-) */
  pitch: number;
  /** gain jitter (+- dB) */
  gain: number;
}

const BASE: Rule = { gap: 0.03, cap: 3, pitch: 0.03, gain: 1 };
/** the effects that fire often get firmer rules; rewards are tuned, so they get almost no pitch jitter */
export const RULES: Readonly<Record<string, Partial<Rule>>> = {
  rock: { gap: 0.12, cap: 3, pitch: 0.05, gain: 1.5 },
  /** a stone that moves: never faster than twice a second (the lead, 12-24); one that clicks home */
  stoneMoves: { gap: 0.5, cap: 1, pitch: 0.04, gain: 1 },
  sniff: { gap: 0.4, cap: 1, pitch: 0.03, gain: 0.5 },
  stoneClick: { gap: 0.25, cap: 1, pitch: 0.06, gain: 1.5 },
  stoneDoor: { gap: 0.5, cap: 1, pitch: 0.03, gain: 0.5 },
  giantFist: { gap: 0.1, cap: 1, pitch: 0.04, gain: 0.5 },
  rockFalls: { gap: 0.5, cap: 1, pitch: 0.05, gain: 1.5 },
  rockWarn: { gap: 0.8, cap: 1, pitch: 0.04 },
  flower: { gap: 0.09, cap: 3, pitch: 0.004, gain: 1.5 },
  stepMoss: { gap: 0.17, cap: 2, pitch: 0.04, gain: 1.5 },
  stepWood: { gap: 0.17, cap: 2, pitch: 0.04, gain: 1.5 },
  stepStone: { gap: 0.17, cap: 2, pitch: 0.04, gain: 1.5 },
  stepWater: { gap: 0.17, cap: 2, pitch: 0.04, gain: 1.5 },
  jump: { gap: 0.06, cap: 2, pitch: 0.04, gain: 1.5 },
  doubleJump: { gap: 0.06, cap: 2, pitch: 0.04, gain: 1.5 },
  swish: { gap: 0.07, cap: 2, pitch: 0.05, gain: 1.5 },
  landing: { gap: 0.08, cap: 2, pitch: 0.04, gain: 1.5 },
  vine: { gap: 0.1, cap: 2, pitch: 0.04, gain: 1.5 },
  climb: { gap: 0.3, cap: 1, pitch: 0.05, gain: 1.5 },
  windChime: { gap: 1.4, cap: 1, pitch: 0.03, gain: 1.5 },
  leaf: { gap: 0.04, cap: 3, pitch: 0.04, gain: 1.5 },
  fruit: { gap: 0.05, cap: 3, pitch: 0.004 },
  checkpoint: { gap: 0.5, cap: 1, pitch: 0 },
  splash: { gap: 0.3, cap: 1, pitch: 0.03 },
  uiTap: { gap: 0.04, cap: 2, pitch: 0.02 },
  star: { pitch: 0, gain: 0 },
  power: { pitch: 0, gain: 0 },
  superHeart: { pitch: 0, gain: 0 },
  relic: { pitch: 0, gain: 0 },
  oneUp: { pitch: 0, gain: 0 },
  bossSlam: { gap: 1, cap: 1, pitch: 0, gain: 0 },
  bossTell: { gap: 0.3, cap: 1, pitch: 0.02, gain: 0.5 },
};
/**
 * The mix on top of each take's level (dB): the sounds that fire all the time (footsteps, landings, jumps, petals: 150-200 a minute in a
 * busy run) add up, so they sit lower than one of them alone would. Measured in real play (tools/audio/sfxv1/capture.cjs, 1-2): with
 * them at calib's level the effects bus ran 4.7 LU over the music, at these about 1-2 LU under it; the rule is effects under the music
 * (SN-2, SN-7).
 */
export const MIX_DB: Readonly<Record<string, number>> = {
  stepMoss: -6, stepWood: -6, stepStone: -6, stepWater: -6, landing: -5, jump: -5, doubleJump: -3, flower: -4, swish: -3,
};

export const ruleFor = (fx: string): Rule => ({ ...BASE, ...(RULES[fx] ?? (fx.startsWith('hit_') ? { gap: 0.04 } : fx.startsWith('ko_') ? { gap: 0.1, cap: 2 } : {})) });

/** one recorded effect to play: which effect, and which of its takes it may use (all when left out) */
export interface RecCall {
  fx: string;
  /** whose rule it goes by (how often, how many at once), when that is not the recording's own */
  as?: string;
  takes?: number[];
  /** take by take, so much on top (dB): only the takes that stand out come down */
  trim?: Readonly<Record<number, number>>;
  /** a level on top of the take's own and the mix's (dB): one recording played softer or louder by what it means (the log's knock) */
  db?: number;
  /** how fast the take is played, and so how high: 1 as recorded; slower is bigger (a stone door 0.6), quicker is smaller. The rule's own wobble comes on top. Kept to REC_SPEED (World 7; ENG-W6LIGHTS) */
  speed?: number;
  /** only so much of its beginning (s, as heard), let go softly: the breath in before a blow (ENG-W9FIRE) */
  first?: number;
}
/** slower than this a take falls apart, quicker it chirps */
export const REC_SPEED = [0.5, 1.8] as const;

/**
 * A drifting log's knock as it slides out from under its bank (river.ts logKnocks; 2-1.md NEW 2): the recorded log thump, soft on
 * Normal (a beat under the music, never a cue that shouts) and louder on Easy (2-1.md: "the knock louder"), so a child hears when to hop.
 */
export const KNOCK_DB = { normal: -9, easy: -3 } as const;

/**
 * The three stars (dB on each one's own level); the third is the door's chime and 7-10's third place too. Set where they play (ENG-W5T, 12-24; Matt, 11-11: "too loud, especially the sound effects"):
 * on the end card the third stands 3 dB over the second and about 1 under the victory's loudest, and as the door's chime it stays 1.4 under 1-1's music (it stood 2 over).
 */
export const STAR_DB: readonly number[] = [-3, -9, -16];

/**
 * THE BLOWS STAY JUST UNDER THE MUSIC (ENG-W5T, 12-24; Matt, 11-11: "too loud, especially the sound effects"; the lead: as far as the rule asks and no further, so a fight still hits). Measured before the
 * mixer, each against its own world's music at its loudest: the plain heavy blow stood 6 dB over it (1-8), on fur 8 (3-9), a light one on feathers 4 (the eagles), on a shell 1 (2-5), a guardian's 1.
 * Take by take: the soft takes keep their weight.
 */
export const HIT_TRIM: Readonly<Partial<Record<Material, Readonly<Record<number, number>>>>> = {
  generic: { 3: -11.3, 4: -6.5, 5: -10.2 }, guardian: { 3: -3.1, 5: -2 }, fur: { 3: -14.6, 4: -9.2, 5: -13.1 }, feather: { 1: -7.2, 2: -4.3 }, armor: { 3: -2.4, 5: -0.5 },
};

const PUZZLE: Readonly<Record<string, string>> = { gate: 'gate', chime: 'windChime' };

/**
 * The game's old effect name and argument (as Conductor.fx receives them) -> the recorded effect, or null for the few the recorded set
 * does not cover (the predator calls, the boss roars (SN-4, Build 1), the level start and the low-health heartbeat), which keep their
 * synthesized versions.
 */
export function recFor(name: string, arg: number | undefined, surface: Surface = 'moss'): RecCall | null {
  const a = arg ?? 0;
  switch (name) {
    case 'jump':
    case 'doubleJump':
    case 'megaPunch':
    case 'flower':
    case 'leaf':
    case 'fruit':
    case 'heart':
    case 'superHeart':
    case 'relic':
    case 'critter':
    case 'hurt':
    case 'eagle':
    case 'climb':
    case 'checkpoint':
    case 'oneUp':
    case 'uiTap':
    case 'uiConfirm':
    case 'uiBack':
    case 'pauseIn':
    case 'pauseOut':
    case 'respawn':
    case 'vine':
    case 'rock':
    case 'rockWarn':
    case 'windChime':
    case 'bounce':
    case 'log':
    case 'crumble':
    case 'thorns':
    case 'gate':
    case 'bossSlam':
      return { fx: name };
    // (one that borrows another's recording stands on its own, never inside the list above: from 11-15 to 12-24 it stood there, and everything before it knocked like the log)
    case 'knock':
      return { fx: 'log', db: a >= 1 ? KNOCK_DB.easy : KNOCK_DB.normal };
    // (stone on stone, the crumbling's recording as the faces' is: the greater the stone, the lower, the longer and the louder; ENG-W5T)
    case 'stoneMoves': {
      const k = Math.max(0, Math.min(1, a));
      return { fx: 'crumble', as: 'stoneMoves', speed: 1.4 - 0.75 * k, db: -5 * (1 - k) };
    }
    // (one great stone that comes down once, World 7: the falling rock's recording, 10 dB over World 4's many, which are kept soft; `arg`: so much more, dB, where the music is louder; ENG-W5T)
    case 'rockFalls':
      return { fx: 'rock', as: 'rockFalls', db: 10 + a };
    // (a great stone door opens: the greatest of the stones that move, on its own, so that an eye that opened just before it never takes its place)
    case 'stoneDoor':
      return { fx: 'crumble', as: 'stoneDoor', speed: 0.65, db: 8 };
    // (7-10: the heavy blow's recording alone stands up to 3 dB over his music's loudest, at every punch; so much down, with the star and the crumbs on the same frame, it stays under)
    case 'giantFist':
      return { fx: 'hit_generic', as: 'giantFist', takes: [3, 4, 5], db: -9 };
    case 'stoneClick':
      return { fx: 'pz_press', as: 'stoneClick', speed: 1.2, db: -2 };
    // (somebody huge sniffs, out of the dark: the air that swells before the ocelot's third take falls, and nothing of the fall; ENG-W9FIRE)
    case 'sniff':
      return { fx: 'ko_ocelot', as: 'sniff', takes: [2], first: 0.29, speed: 0.95, db: 5 };
    case 'punch':
    case 'kick':
    case 'whoosh':
      return { fx: 'swish' };
    case 'shrine':
      return { fx: 'pz_solved' };
    case 'bossAppear':
      return { fx: 'bossSlam' };
    case 'bossTell':
      // each guardian's own tell before an attack (SN-4): world 1..10, 11 Thornbark
      return { fx: 'bossTell', takes: [Math.max(1, Math.min(11, Math.round(a))) - 1] };
    case 'glide':
      return { fx: 'glide', takes: Math.round(a) === 0 ? [0] : Math.round(a) === 2 ? [4] : [1, 2, 3] };
    case 'power':
      return { fx: 'power', takes: [Math.max(0, Math.min(2, Math.round(a)))] };
    case 'star':
      return { fx: 'star', takes: [Math.max(0, Math.min(2, Math.round(a)))], db: STAR_DB[Math.max(0, Math.min(2, Math.round(a)))] };
    case 'land':
    case 'landing': {
      const s = arg ?? 0.4;
      return { fx: 'landing', takes: s < 0.35 ? [0, 1] : s < 0.7 ? [2, 3] : [4, 5] };
    }
    case 'splash': {
      const v = Math.max(0, Math.min(2, Math.round(a)));
      return { fx: 'splash', takes: [[0, 1], [2, 3], [4, 5]][v] };
    }
    case 'step':
      return { fx: { moss: 'stepMoss', wood: 'stepWood', stone: 'stepStone', water: 'stepWater' }[surface] };
    case 'hit': {
      const { heavy, material } = unpackHit(a);
      return { fx: `hit_${material === 'guardian' ? 'generic' : material}`, takes: heavy ? [3, 4, 5] : [0, 1, 2], trim: HIT_TRIM[material] };
    }
    case 'defeat': {
      const kind = ENEMY_ORDER[Math.round(a)] as string | undefined;
      if (!kind) return { fx: 'hit_generic', takes: [3, 4, 5], trim: HIT_TRIM.generic };
      return { fx: `ko_${kind === 'ant_hazard' ? 'ant' : kind}` };
    }
    case 'puzzle':
      return null; // (resolved by name in recForPuzzle: the kits pass their event's kind)
    default:
      return null;
  }
}

/** a puzzle kit's sound (sfxGame.ts PUZZLE_SOUNDS kind) -> its recorded effect */
export function recForPuzzle(kind: string): RecCall {
  return { fx: PUZZLE[kind] ?? `pz_${kind}` };
}

/** a shuffle bag: every take once before any repeats, never the same twice in a row (also across refills) */
export class Bags {
  private bags = new Map<string, number[]>();
  private last = new Map<string, number>();
  constructor(private rnd: () => number = Math.random) {}
  next(key: string, takes: number[]): number {
    let bag = this.bags.get(key);
    if (!bag || bag.length === 0) {
      bag = [...takes];
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(this.rnd() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      // the next one drawn (the end) must not be the one just played
      if (bag.length > 1 && bag[bag.length - 1] === this.last.get(key)) [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
      this.bags.set(key, bag);
    }
    const k = bag.pop()!;
    this.last.set(key, k);
    return k;
  }
}

/** the gap and burst rules: may an effect start at time t? (and record it if so) */
export class Gate {
  private lastAt = new Map<string, number>();
  private recent = new Map<string, number[]>();
  allow(fx: string, t: number): boolean {
    const r = ruleFor(fx);
    if (t - (this.lastAt.get(fx) ?? -1e9) < r.gap) return false;
    const rec = (this.recent.get(fx) ?? []).filter((x) => t - x < 0.3);
    if (rec.length >= r.cap) {
      this.recent.set(fx, rec);
      return false;
    }
    rec.push(t);
    this.recent.set(fx, rec);
    this.lastAt.set(fx, t);
    return true;
  }
}

/** the recorded takes, decoded: effect -> its takes in order (filled by sfxRecLoader.ts; empty in tests and until it has run) */
export const recBank = new Map<string, AudioBuffer[]>();

const bags = new Bags();
const gate = new Gate();

/** play a recorded effect now; false when it is gated (too soon, too many) or not loaded yet */
export function playRec(core: AudioCore, call: RecCall, opts: { pan?: number; db?: number } = {}): boolean {
  const list = recBank.get(call.fx);
  if (!list || list.length === 0) return false;
  const c = core.ctx;
  const t = c.currentTime;
  if (!gate.allow(call.as ?? call.fx, t)) return false;
  const all = list.map((_, i) => i);
  const takes = (call.takes ?? all).filter((i) => i < list.length);
  const k = bags.next(`${call.fx}:${takes.join(',')}`, takes.length ? takes : all);
  const r = ruleFor(call.as ?? call.fx);
  const src = c.createBufferSource();
  src.buffer = list[k];
  src.playbackRate.value = Math.max(REC_SPEED[0], Math.min(REC_SPEED[1], call.speed ?? 1)) * (1 + (Math.random() * 2 - 1) * r.pitch);
  const g = c.createGain();
  const db = (TAKE_DB[call.fx]?.[k] ?? 0) + (MIX_DB[call.fx] ?? 0) + (call.db ?? 0) + (call.trim?.[k] ?? 0) + (opts.db ?? 0) + (Math.random() * 2 - 1) * r.gain;
  g.gain.value = Math.pow(10, db / 20);
  src.connect(g);
  let node: AudioNode = g;
  if (opts.pan && 'createStereoPanner' in c) {
    const p = c.createStereoPanner();
    p.pan.value = opts.pan;
    g.connect(p);
    node = p;
  }
  node.connect(core.sfx);
  src.start(t);
  if (call.first) { g.gain.setValueAtTime(g.gain.value, t + Math.max(0, call.first - 0.05)); g.gain.linearRampToValueAtTime(0.0001, t + call.first); src.stop(t + call.first + 0.02); }
  return true;
}
