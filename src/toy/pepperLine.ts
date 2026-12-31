/** 9-1's words on its toy pages (ENG-W6LEAF): what the piece itself says (stickPiece.ts `line`), for there is no Dot here */
import type { StickPiece } from '../game/pieces/stickPiece.ts';

export const pepperLine = (pieces: ReadonlyArray<{ kind: string }>): string | null => (pieces.find((q) => q.kind === 'stick') as StickPiece | undefined)?.line ?? null;
