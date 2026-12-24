/**
 * A THIRD VOICE IN THE STAGE (ENG-W5T; the lead, 12-22): a level's line (direct/lay.ts Say.story) said by somebody who stands in it: the
 * Butler. His card is the same card, with his own name tab, and it points at him: at the one nearest Pokey on the screen. None on the
 * screen: his line is not said. Every rule for a level's lines holds for him as for Dot and Pokey (one at a time, leaves in time).
 *
 * And FLICKER (World 6, ENG-W6LIGHTS), who is wherever he is: on Pokey's strap, in a pod, ahead on a root (pieces/firefliesPiece.ts says where). Dot is away
 * where he speaks, so a lesson or a warning may be his.
 * An OTTER speaks where his piece shows him (World 6's baskets, stumps and rings): the piece lists his face (stagePiece.types.ts guideThings).
 *
 * A SENTRY (World 7's stone man, 7-5) speaks where his piece shows him, in the same way (kind 'sentry').
 *
 * A new speaker is one row in SPEAKER_KIND, a kind in GuideW5 (dotGuideView.ts) and its places in the stage's guide things.
 */
import type { GuideW5 } from './dotGuideView.ts';

/** who may say a line a level lays. 'Petal' is the narrator, as in wayside.ts: nobody who stands anywhere, so the line needs no face; never a lesson or a warning */
export type SayWho = 'Dot' | 'Pokey' | 'Butler' | 'Flicker' | 'Otter' | 'Petal' | 'Sentry';
/** the speakers who stand in the stage, and the guide thing (GuideView.w5) that is each one's face */
export const SPEAKER_KIND: Readonly<Partial<Record<string, GuideW5['kind']>>> = { Butler: 'butler', Flicker: 'flicker', Otter: 'otter', Sentry: 'sentry' };

/**
 * Who says a line of help (dotGuideWatch.ts STRUGGLE_LINES) and in what words: Dot while she is there. Away, it is Pokey's own thought, as every tip then is;
 * but one that CALLS him ("This way, Pokey! ...") is Flicker's while he is in the picture (by the story he is with him whenever she is not), and with
 * nobody there to call him he thinks the rest of it.
 */
export function helpVoice(text: string, dot: boolean, flicker: boolean): { who: SayWho; text: string } {
  if (dot) return { who: 'Dot', text };
  const calls = (s: string): boolean => /\bPokey\b/.test(s);
  if (!calls(text)) return { who: 'Pokey', text };
  if (flicker) return { who: 'Flicker', text };
  return { who: 'Pokey', text: text.split(/(?<=[.!?])\s+/).filter((s) => !calls(s)).join(' ') || text };
}

/** his line waits for him to come onto the screen this far past its x (px, a sideways screen), then it is never said */
export const SPEAKER_WAIT = 600;
/** a speaker's body, over and under his face (px): his card keeps off it */
export const SPEAKER_UP = 26;
export const SPEAKER_DOWN = 86;
/** and Flicker's, a hummingbird's: over, under and to each side of his middle (px) */
export const FLICKER_ROOM = 24;
/** how far along his card's top edge his name tab reaches (css px, dotGuide.css .dg-tag), and a little more */
export const SPEAKER_TAB = 82;
/** his face this far inside the screen's edges is on it (px) */
const IN = 12;

export interface WorldView { x0: number; x1: number; y0: number; y1: number }

/** the one of them nearest Pokey (his x) who is on the screen now, or null */
export function speakerOn(who: string, things: readonly GuideW5[], px: number, v: WorldView): GuideW5 | null {
  const kind = SPEAKER_KIND[who];
  let best: GuideW5 | null = null;
  if (kind) for (const t of things) {
    if (t.kind !== kind || t.done || t.x < v.x0 + IN || t.x > v.x1 - IN || t.y < v.y0 + IN || t.y > v.y1 - IN) continue;
    if (!best || Math.abs(t.x - px) < Math.abs(best.x - px)) best = t;
  }
  return best;
}

/** may a level's line laid at `x` be sent now: Dot's and Pokey's always; a speaker's of the stage only with one on the screen, near its x */
export const mayBeSaid = (h: { x: number; story?: string }, things: readonly GuideW5[], px: number, v: WorldView): boolean =>
  !h.story || !SPEAKER_KIND[h.story] || (px <= h.x + SPEAKER_WAIT && !!speakerOn(h.story, things, px, v));

/** the maker's check (direct/lay.ts): a stage speaker's line whose speaker could not be on the screen anywhere it may be said: what is wrong, or null */
export function speakerFault(s: { x: number; story?: string; teach?: true; warn?: true }, faces: readonly { x: number }[], here: { flicker?: boolean; otter?: boolean; sentry?: boolean } = {}): string | null {
  if (s.story === 'Petal' && (s.teach || s.warn)) return "it is the narrator's: a lesson or a warning is Dot's";
  if (!s.story || !SPEAKER_KIND[s.story]) return null;
  // (he goes where Pokey goes: he only has to be on the level)
  if (s.story === 'Flicker') return here.flicker ? null : "it is Flicker's, and he is not on this level: lay a beat's `fireflies` row (an empty one puts him on the strap)";
  if (s.story === 'Otter' && !s.teach && !s.warn) return here.otter ? null : "it is an Otter's, and this level has none (lunch, sits, or rings with an otter in them)";
  if (s.story === 'Sentry' && !s.teach && !s.warn) return here.sentry ? null : "it is a Sentry's, and this level has none (a beat's `sentries`)";
  if (s.teach || s.warn) return `it is the ${s.story}'s: a lesson or a warning is Dot's`;
  if (!faces.length) return `it is the ${s.story}'s, and this level has none`;
  const near = Math.min(...faces.map((f) => (f.x < s.x ? s.x - f.x : Math.max(0, f.x - s.x - SPEAKER_WAIT))));
  // (upright shows about 125 px behind him and 260 ahead: he must come onto an upright screen before the line is given up)
  return near > 120 ? `it is the ${s.story}'s, and the nearest one never comes onto an upright screen within ${SPEAKER_WAIT} px of x ${s.x}` : null;
}
