/**
 * phrases — one line of a theme, by name, to be played ALONE (a quiet place's line, game/quietPlace.ts; ENG-W5E). The notes are the themes'
 * own (motifs.ts), never written again here; each name is a phrase a player can carry away in one breath.
 *
 *   lullaby.*   MEECA'S. "Slow the rain, slow the thunder, slow the thorn that holds you under": her song, as she sings it, in 6/8 in D, two bars a line:
 *               rain (1-2), thunder (3-4), thorn (5-6), home (7-8). THORN is the one for the place where she stopped to look: it is the climb
 *               to the top of the whole tune, a look upward, and it stops there. The words it leaves out, "holds you under", are what
 *               happened to her next, and the line home (bars 7-8) is not heard.
 *   grandma     "slow is not stopped": four notes up, a leading tone that waits, and the home note late
 *   pokey       the first two bars of his own walk
 *
 * Sung by one flute, as the song is first sung in her memory (scoreHeart.ts meeca, verse1).
 */
import { GRANDMA, lullaby, parseBar, POKEY } from './motifs.ts';

const MAJOR = [0, 2, 4, 5, 7, 9, 11];
/** quarter notes a minute; a sixteenth is a quarter of one (theory's grid) */
interface Phrase { bars: string[]; tonic: number; bpm: number }
const L = lullaby('68');
export const PHRASES = {
  'lullaby.rain': { bars: L.slice(0, 2), tonic: 62, bpm: 84 },
  'lullaby.thunder': { bars: L.slice(2, 4), tonic: 62, bpm: 84 },
  'lullaby.thorn': { bars: L.slice(4, 6), tonic: 62, bpm: 84 },
  'lullaby.home': { bars: L.slice(6, 8), tonic: 62, bpm: 84 },
  grandma: { bars: [...GRANDMA], tonic: 67, bpm: 72 },
  pokey: { bars: POKEY.slice(0, 2), tonic: 62, bpm: 80 },
} as const satisfies Record<string, Phrase>;
export type PhraseName = keyof typeof PHRASES;
export const isPhrase = (n: string): n is PhraseName => Object.hasOwn(PHRASES, n);

/**
 * HOW LOUD THE LINE IS: this one number (0.115 measured about 8 dB under the level's own music, 7 over the quiet it plays in:
 * tools/audio/quietplot.py). Twice it is 6 dB louder. Matt's ear judges it on a phone.
 */
export const QUIET_LINE_LEVEL = 0.115;
/** the line's voice, the recording it needs (orchLoader.ts), how strongly it is played, how loud, and how much of it echoes */
export const PHRASE_VOICE = { inst: 'flute', vel: 0.5, level: QUIET_LINE_LEVEL, echo: 0.3 } as const;
/** the last bar slows a little, and its last note is held this much longer: it is not going on to anything */
const EASE = 0.88, HANG = 1.45;

export interface PhraseNote { midi: number; at: number; dur: number; vel: number }
/** a phrase as notes: s from its start */
export function phraseNotes(name: PhraseName): PhraseNote[] {
  const p: Phrase = PHRASES[name], out: PhraseNote[] = [];
  let at = 0;
  p.bars.forEach((bar, b) => {
    const step = 60 / p.bpm / 4 / (b === p.bars.length - 1 ? EASE : 1);
    for (const t of parseBar(bar)) {
      const sharp = t.acc === '#' ? 1 : t.acc === 'b' ? -1 : 0;
      if (!t.rest) out.push({ midi: p.tonic + MAJOR[t.deg - 1] + sharp + 12 * t.oct, at, dur: t.len * step, vel: PHRASE_VOICE.vel });
      at += t.len * step;
    }
  });
  const last = out[out.length - 1];
  last.dur *= HANG;
  last.vel *= 0.8;
  return out;
}
/** how long it sounds (s) */
export const phraseSeconds = (name: PhraseName): number => { const n = phraseNotes(name), z = n[n.length - 1]; return z.at + z.dur; };
