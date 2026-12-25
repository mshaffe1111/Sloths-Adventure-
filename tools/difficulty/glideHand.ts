/**
 * 8-6 PLAYED WHOLE BY ITS BUILDER'S OWN HAND (tools/inspect/swoopPeople.ts, ENG-SWIM), in the bare engine: for whoever asks how long the level is (tools/inspect/wayHands.ts: handMadePace.test.ts,
 * stageQuality.test.ts). He walks in with his thumb to the right, takes the leaf, flies with one finger on the piece's own thumb, and walks to the door on tiptoe
 */
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import { SWOOP_PAINT_TOY, swoopToyLayout } from '../../src/game/direct/swoopHarness.ts';
import type { SwoopPiece } from '../../src/game/pieces/swoopPiece.ts';
import { PEOPLE, person } from '../inspect/swoopPeople.ts';

/** he knows the way and is quick; and the ordinary one, as in every count of this level (reference/qa-reports/ENG-SWIM/8-6/hands.txt) */
export const HANDS86 = { quick: { late: 0.15, wobble: 0.02, guess: 0.22 }, typical: PEOPLE['an ordinary hand, 0.3 s'] } as const;
export function playGlide(s: Setting, who: keyof typeof HANDS86, seed = 1): { out: boolean; at: string } {
  const r = chairToy(SWOOP_PAINT_TOY, (q) => swoopToyLayout(q, 'painted'), s), q = (r.e.pieces as Array<{ kind: string }>).find((k) => k.kind === 'swoop') as unknown as SwoopPiece, over = () => (r.e as unknown as { exitTotemReached: boolean }).exitTotemReached;
  const hand = person(HANDS86[who], seed); let held = false;
  for (let k = 0; k < 420 * 30 && !over(); k++) {
    const on = q.part === 'flies' && !q.done && hand(q, r.e.gameTime); if (on !== held) { held = on; if (on) q.thumb.down(1); else q.thumb.up(1); }
    r.frame(q.part === 'walks' || q.done ? { right: true } : {});
  }
  return { out: over(), at: `${q.part}, crown ${q.crest} of ${q.crests.length - 1}, x ${Math.round(r.p.x)}` };
}
