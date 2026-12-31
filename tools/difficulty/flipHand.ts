/**
 * 9-5 PLAYED WHOLE BY ITS BUILDER'S OWN HAND (tools/engine/hand95.ts, ENG-W5H: the one that plays the built page by touches too, tools/testlink/w95whole.mjs), in the bare engine: for whoever asks how long the level is
 * (tools/inspect/wayHands.ts: handMadePace.test.ts, stageQuality.test.ts). No bot knows that a step turns under him, nor that one flick is one hop.
 * On the roads it plays through the game's own input; on a wall its flick is told to the wall (that a real finger's flick comes there: flipStep.test.ts, FlickThumb)
 */
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import { LEVEL_95_PAINT, level95PaintLayout, tower95 } from '../../src/game/direct/level95.ts';
import type { FlipPiece } from '../../src/game/pieces/flipPiece.ts';
import { hand95, type Move95 } from '../engine/hand95.ts';

/** he looks at every hop and does not dawdle; and the ordinary one, whose finger comes 0.10 s late, and who stops to think */
export function playFlip(s: Setting, who: 'quick' | 'typical', seed = 1): { out: boolean; at: string } {
  const r = chairToy(LEVEL_95_PAINT, level95PaintLayout, s), e = r.e as unknown as { pieces: Array<{ kind: string }>; isGameOver: boolean }, f = e.pieces.find((q) => q.kind === 'flip') as unknown as FlipPiece, late = who === 'quick' ? 0 : 3;
  let z = 11 + 7919 * seed; const rnd = () => ((z = (z * 16807) % 2147483647) / 2147483647), hand = hand95(r.e as unknown as Parameters<typeof hand95>[0], f, tower95(s), who === 'quick' ? 'sure' : 'finger', rnd), held: Move95[] = [];
  let part = -1;
  for (let t = 0; t < 600 && !f.ends() && !e.isGameOver; t += 1 / 30) {
    const now = f.on ? 2 * f.k + 1 : 2 * (f.walk ? f.k + 1 : f.k), k = f.walk ? f.k + 1 : f.k, fell = f.roads[k]?.fell ?? 0, tries = f.wall.tries;
    if (now !== part) { part = now; held.length = 0; }
    held.push(hand.next(t)); const m = held.length > late ? held.shift()! : {};
    if (f.on) { r.frame({}); if (f.on && m.flick) f.wall.flick(...m.flick); if (f.wall.tries > tries) { hand.lost(t); held.length = 0; } }
    else { r.frame(m.pad ?? {}); if ((f.roads[k]?.fell ?? 0) > fell) hand.lost(t); }
  }
  return { out: f.ends(), at: `${f.on ? 'wall' : 'the road to wall'} ${(f.walk ? f.k + 1 : f.k) + 1}, x ${Math.round(r.p.x)}, y ${Math.round(r.p.y)}` };
}
