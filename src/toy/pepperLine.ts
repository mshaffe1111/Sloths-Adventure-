/** 9-1's words on its toy pages (ENG-W6LEAF): one line, at the high step, till he is over it; and, only for who has a stick and does not bounce by himself, what a thumb does */
import { PEPPER } from '../game/direct/stickHarness.ts';
import type { StickPiece } from '../game/pieces/stickPiece.ts';

export const pepperLine = (pieces: ReadonlyArray<{ kind: string }>, x: number): string | null => {
  const k = pieces.find((q) => q.kind === 'stick') as StickPiece | undefined;
  if (!k?.row.stands) return null;
  // (till he is over the step: a pull by accident before it does not end it; how long, how often and how far apart is the piece's: WORD)
  if (x > PEPPER.step[0] - 260 && x < PEPPER.step[0] && !k.log.some((l) => l.x > PEPPER.step[0])) k.asked(x, true);
  if (k.asks) return 'Pull down. Higher!';
  const took = k.log.find((l) => l.what === 'takes');
  // (once, for six seconds, on the first ground only: never on the walls behind it and never at the door; the lead, 12-25)
  const since = took ? k.now - took.t : 0;
  return took && x < PEPPER.step[0] && since > 6 && since < 12 && !k.log.some((l) => l.what === 'throws' || l.what === 'deep') ? 'Flick up and leave your thumb there.' : null;
};
