/**
 * 9-7 "VENT RIDING" (ENG-STEPFOOT; reference/design/v2/w9-7-plan.md): one pull bends a tree, let go it throws him, and the mountain he climbs is asleep: its breath bends every tree a little further.
 * How it plays is laid in bentTreeHarness.ts (twenty-nine trees, three walks), its rules are bentTree.ts, its paint is ART-W6's (bentPaint.ts). Here it gets its place in the game: its words, and who says what on the way.
 */
import { bentPaintLayout, wholeTrees } from './bentTreeHarness.ts';
import type { DirectLayout, DirectLevel, Setting } from './lay.ts';

/** its words (W8-PITCH-1, reference/design/v2/w9-words.md): its name, its goal line, the card he starts by; what Dot says as he sets out (she mothers him, and catches herself: the confession at the mountain's foot explains it); and Flicker among the sleepers */
export const WORDS_97 = {
  name: 'Vent Riding', description: 'Bend the tree. Wait for the mountain to breathe. Let go.', end: 'fly up, tree by tree',
  dot: "Sit straight. I didn't raise you to slouch. I didn't raise you.", flicker: "The mountain snores. I've heard worse. I live with Dot.",
} as const;
/** everything Dot says of the trees (bentTreePiece.ts `line`; drafts no more: the lead's yes, 12-29) */
export const TREE_WORDS = ['Pull back... and let go!', 'Slide your thumb back. Then lift it.', 'A little further back...', 'Further back... and wait for it.', 'Not so far...', 'Wait... it breathes.', 'Hold on tight... then it breathes.', 'Hold it softly... then it breathes.', 'Softly... somebody is asleep.', 'Softly... and wait for the wind.'] as const;

export function level97Layout(s: Setting): DirectLayout {
  const L = bentPaintLayout(s), F = wholeTrees()[0].floor, band: [number, number] = [F - 280, F + 100];
  return {
    ...L,
    beats: L.beats.map((b, i) => (i ? b : {
      ...b, fireflies: {}, /* (Flicker rides on the strap) */
      // (each where he WALKS: laid at 0 it would be said under the title card. Before the first sleeper; and on the back of the second)
      says: [{ x: 330, text: WORDS_97.dot, story: 'Dot', band, passX: 900 }, { x: 1180, text: WORDS_97.flicker, story: 'Flicker', band, passX: 1900 }],
    })),
  };
}
/** 9-7 in its place (world9.ts) */
export const LEVEL_97: DirectLevel = { id: '9-7', layouts: [{ normal: level97Layout('normal'), easy: level97Layout('easy') }] };
