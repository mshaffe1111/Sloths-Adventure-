/**
 * 9-8 PLAYED WHOLE BY ITS BUILDER'S OWN HAND (tools/testlink/w98hand.mjs, ENG-W5D: the one that plays the built page too), in the bare engine: for whoever asks how long the level is
 * (tools/inspect/wayHands.ts: handMadePace.test.ts, stageQuality.test.ts). No bot knows what comes after him on his own way
 */
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import { behindPaintLayout, behindRoute, THREAD98_TOY } from '../../src/game/direct/behindHarness.ts';
import type { BehindHimPiece } from '../../src/game/pieces/behindHimPiece.ts';
import { hand98 } from '../testlink/w98hand.mjs';

/** he knows the way: sees it 0.15 s late and never stops to look; and the ordinary one, 0.25 s, who looks round at each knot */
export function playThread(s: Setting, who: 'quick' | 'typical', seed = 1): { out: boolean; at: string } {
  const r = chairToy(THREAD98_TOY, (q) => behindPaintLayout(q, 'whole'), s), e = r.e as unknown as { exitTotemReached: boolean; pieces: Array<{ kind: string }> }, q = e.pieces.find((k) => k.kind === 'behindHim') as unknown as BehindHimPiece;
  const hand = hand98(r.e, behindRoute('whole'), who === 'quick' ? 'sure' : 'late', seed);
  for (let k = 0; k < 420 * 30 && !e.exitTotemReached; k++) r.frame(hand.pad());
  return { out: e.exitTotemReached, at: `step ${hand.n}, knot ${q.it.knot}, x ${Math.round(r.p.x)}, y ${Math.round(r.p.y)}` };
}
