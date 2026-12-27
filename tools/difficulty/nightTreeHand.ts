/**
 * 8-8 PLAYED WHOLE BY ITS BUILDER'S OWN HAND (tools/inspect/treeHand.ts, ENG-W6LIGHTS), in the bare engine: for whoever asks how long the level is (tools/inspect/wayHands.ts: handMadePace.test.ts,
 * stageQuality.test.ts). It bumps, rolls, walks at her who only pretends, creeps by the doors and goes to bed, seeing `react` steps late, its thumbs `thumb` steps later. By real touches: treeTouch.mjs
 */
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import { level88Layout } from '../../src/game/direct/level88.ts';
import { NIGHT_TREE_TOY } from '../../src/game/direct/nightTreeHarness.ts';
import type { NightTreePiece } from '../../src/game/pieces/nightTreePiece.ts';
import { TreeHand, type Pad } from '../inspect/treeHand.ts';

/** the quick one reads where they will be, and is 0.23 s late in all, as 8-7's (sleepWalkHand.ts); the ordinary one goes by where it sees them, half a second late in all. Both up to 25 px off. (They come out nearly alike: how
 *  long the level is, the animals say and not the thumbs. Of 18 kinds of hand, eight runs each on both settings, the middle run was never under 126 s, the luckiest one 104 on Easy and 116 on Normal: 12-25) */
export const HANDS88 = { quick: { react: 4, thumb: 3, reads: true }, typical: { react: 9, thumb: 6, reads: false } } as const;
/** the glass takes so many steps more */
const GLASS = 3;
export function playTree(s: Setting, who: keyof typeof HANDS88, seed = 1, /** looks on, each step */ look?: (P: NightTreePiece) => void): { out: boolean; at: string } {
  const H = HANDS88[who], r = chairToy(NIGHT_TREE_TOY, level88Layout, s), P = (r.e.pieces as Array<{ kind: string }>).find((q) => q.kind === 'nightTree') as unknown as NightTreePiece, over = () => (r.e as unknown as { exitTotemReached: boolean }).exitTotemReached;
  const h = new TreeHand(P, H.react, false, seed * 7 + 3, H.reads), due: Pad[] = []; h.lag = GLASS; h.thumb = H.thumb; if (H.thumb) h.sloppy = { x: 25, vy: 180 };
  for (let f = 0; f < 420 * 30 && !over(); f++) { due.push(P.ends() ? {} : h.pad(r.p)); r.frame(due.length > GLASS ? due.shift()! : {}); look?.(P); }
  const T = P.tree; return { out: over(), at: `${P.doors ? 'the doors' : `a tree of ${T.beasts.length}`}: ${T.beasts.map((b) => `${b.kind} ${b.mode}`).join(', ')}` };
}
