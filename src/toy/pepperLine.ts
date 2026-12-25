/** 9-1's words on its toy pages (ENG-W6LEAF): one line, at the high step, till he has once pushed the stick in; and, only for who has a stick and does not bounce by himself, what a thumb does */
import { PEPPER } from '../game/direct/stickHarness.ts';
import type { StickPiece } from '../game/pieces/stickPiece.ts';

export const pepperLine = (pieces: ReadonlyArray<{ kind: string }>, x: number): string | null => {
  const k = pieces.find((q) => q.kind === 'stick') as StickPiece | undefined;
  if (!k?.row.stands) return null;
  if (x > PEPPER.step[0] - 260 && x < PEPPER.step[0] && !k.log.some((l) => l.what === 'pull')) return 'Pull down. Higher!';
  const took = k.log.find((l) => l.what === 'takes');
  return took && !k.log.some((l) => l.what === 'throws') && (k.misses > 0 || k.now - took.t > 6) ? 'Flick up and leave your thumb there.' : null;
};
