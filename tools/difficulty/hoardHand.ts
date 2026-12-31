/**
 * 9-9 PLAYED WHOLE BY ITS BUILDER'S OWN HAND (tools/testlink/w99hand.mjs, ENG-W5D and ENG-W6MUD: the one that plays the built page too), in the bare engine: for whoever asks how long the level is
 * (tools/inspect/wayHands.ts: handMadePace.test.ts, stageQuality.test.ts). No bot knows which two of three things to take
 */
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import type { Setting } from '../../src/game/direct/lay.ts';
import { HOARD_PAINT_TOY, hoardPaintLayout } from '../../src/game/direct/hoardHarness.ts';
// @ts-ignore (a plain .mjs tool: it goes into the built page as text)
import { hand99 } from '../testlink/w99hand.mjs';

/** he knows the way; and the ordinary one, a quarter of a second between one thing and the next */
export function playHoard(s: Setting, who: 'quick' | 'typical', seed = 1): { out: boolean; at: string } {
  const r = chairToy(HOARD_PAINT_TOY, (q) => hoardPaintLayout(q, 'whole'), s), e = r.e as unknown as { exitTotemReached: boolean }, hand = hand99(r.e, null, who === 'quick' ? 'sure' : 'late', seed);
  for (let k = 0; k < 420 * 30 && !e.exitTotemReached; k++) { const p = hand.pad(); r.frame({ left: p.left, right: p.right, up: p.up, down: p.down, punch: p.tap, press: p.press, jump: p.jump }); }
  return { out: e.exitTotemReached, at: `'${hand.last}', x ${Math.round(r.p.x)}, y ${Math.round(r.p.y)}` };
}
