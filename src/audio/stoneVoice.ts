/**
 * stoneVoice — WHAT A STONE THAT IS SOMEBODY SAYS, WITHOUT A WORD (ENG-W5T; the lead, 12-24): the giant's laugh, his waking, and the small ones' grumble and gladness. All of it is the Golem's own
 * recorded voice (src/assets/voices/golem.mp3: "do, guh, mo, boo, huh"): his as it is and lower, a small stone's the same voice higher and softer. A voice not yet fetched is silence.
 */
import type { Syllable } from './voiceLine.ts';

/** one sound of it: when (s after it begins), which take, how much higher (semitones), how loud (dB) */
export interface Said extends Syllable { at: number }
const [GUH, MO, HUH] = [1, 2, 4];
export type StoneSay = 'ha' | 'wakes' | 'no' | 'stirs' | 'home';

/** HE LAUGHS: one "huh" a beat, this far apart (s): slow, he is a mountain, and on every second bob of his face (golemPiece.ts drawLaugh: up at 0.10 and every 0.21 after); the first four while the hall shakes, the last two to himself as he bends down. The piece calls each on the game's own clock */
export const LAUGH = { every: (2 * Math.PI) / 15, from: 0.06, beats: 6 } as const;
const HA: readonly Said[] = [[0.5, 0], [0, 1], [-0.8, 1], [-1.6, -1], [-2.4, -6], [-3.4, -10]].map(([semis, db]) => ({ at: 0, take: HUH, semis, db }));
/** which beat of his laugh falls in this step, or -1 */
export function laughBeat(since: number, dt: number): number {
  const n = Math.floor((since + dt - LAUGH.from) / LAUGH.every);
  return n >= 0 && n < LAUGH.beats && Math.floor((since - LAUGH.from) / LAUGH.every) < n ? n : -1;
}

export const STONE_SAYS: Readonly<Record<Exclude<StoneSay, 'ha'>, readonly Said[]>> = {
  /** he wakes: one low, long "mm", under his breath (sfx.ts giantBreath) */
  wakes: [{ at: 0.35, take: MO, semis: -5, db: 0 }],
  /** a small one that will not go: a tiny grumble, down */
  no: [{ at: 0, take: GUH, semis: 8, db: -4 }, { at: 0.17, take: GUH, semis: 6, db: -6 }],
  /** a small one wakes: up, as if it asked */
  stirs: [{ at: 0, take: MO, semis: 6, db: -4 }, { at: 0.2, take: MO, semis: 10, db: -3 }],
  /** and it goes home, glad: up, and home again */
  home: [{ at: 0, take: MO, semis: 7, db: -3 }, { at: 0.24, take: MO, semis: 11, db: -2 }, { at: 0.5, take: MO, semis: 7, db: -3 }],
};
export const stoneSaid = (say: StoneSay, beat = 0): readonly Said[] => (say === 'ha' ? HA.slice(beat, beat + 1) : STONE_SAYS[say]);
/** the same thing is not said again sooner than this (s); his laugh keeps its own beat */
export const SAY_AGAIN = 0.6;
