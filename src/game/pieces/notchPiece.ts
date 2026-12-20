/**
 * pieces/notchPiece — THE FLOOR NOTCHES (ENG-48A P6; World 4's mix, 4-8 "Her Cliff, Floor by Floor": "each stair has its number carved in
 * the rock, I to V, no HUD: you always know how far"): at each notch the stage lays (GeneratedStage.notches, from direct/lay.ts
 * Beat.notches) its numeral is carved in the rock beside the stair's foot, NOTCH.up over the floor, NOTCH.h tall (about half Pokey). It
 * draws in the world behind him ('world': over the rock face, under him) and nothing else: no words, no hit box, no HUD.
 * Until the lead's painted numerals land, the stand-in is a carved numeral in the game's display face (fonts.ts FONT_DISPLAY, "titles
 * and big numbers": its slab-footed I keeps the Roman read that the sign face's plain bars lost, ENG-48E's stills), a dark cut with a lit
 * lower lip.
 * No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceKind, PieceHost, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { FONT_DISPLAY } from '../fonts.ts';

/** a notch: where its stair's foot is (x, the floor's y) and its number (1..5) */
export interface Notch { x: number; floor: number; n: 1 | 2 | 3 | 4 | 5 }
/** its middle this far over the floor (px), and its height (px: about half Pokey's 89) */
export const NOTCH = { up: 120, h: 44 } as const;
export const NUMERALS = ['', 'I', 'II', 'III', 'IV', 'V'] as const;

/** where a notch's numeral is drawn (its middle) and what it says */
export const notchAt = (q: Notch): { x: number; y: number; text: string } => ({ x: q.x, y: q.floor - NOTCH.up, text: NUMERALS[q.n] });

class NotchPiece implements StagePiece {
  readonly kind = 'notch';
  readonly layers: readonly PieceLayer[] = ['world'];
  constructor(private readonly notches: readonly Notch[]) {}
  step(): void {}
  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost): void {
    const x0 = host.player.x - 1400, x1 = host.player.x + 1400;
    for (const q of this.notches) {
      if (q.x < x0 || q.x > x1) continue;
      const { x, y, text } = notchAt(q);
      ctx.save();
      ctx.font = `400 ${NOTCH.h}px ${FONT_DISPLAY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      // (cut into the rock: the lit lower lip, then the dark cut over it)
      ctx.fillStyle = 'rgba(226,232,240,0.55)';
      ctx.fillText(text, x + 1.5, y + 2);
      ctx.fillStyle = 'rgba(17,24,39,0.85)';
      ctx.fillText(text, x, y);
      ctx.restore();
    }
  }
}

export const NOTCH_PIECE: PieceKind = {
  id: 'notch',
  start(stage: GeneratedStage): StagePiece | null {
    return stage.notches?.length ? new NotchPiece(stage.notches) : null;
  },
};
