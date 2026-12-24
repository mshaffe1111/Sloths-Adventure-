/** THE BOARDS A LEVEL'S STEPS ARE, and what holds them up (boards.ts, ENG-W6TIDE): drawn, and nothing else. The posts and braces behind the ground's front and him, the boards with the floors. */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { BoardsLaid } from '../boards.ts';
import { drawStiltDecor, drawStiltLedges, stiltArtReady } from '../w6StiltArt.ts';

export class BoardsPiece implements StagePiece {
  readonly layers: readonly PieceLayer[];
  /** `kind`: 'boardPosts', what holds them up, drawn before the great roots and trunks (clawRootPiece.ts): thin posts stood before a trunk and ended across it, 6-7 (the lead, 12-23) */
  constructor(readonly laid: BoardsLaid, readonly kind: 'boards' | 'boardPosts' = 'boards') { stiltArtReady(); this.layers = [kind === 'boards' ? 'world' : 'back']; }
  step() { /* nothing in it moves */ }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const h = host.view, v = { x0: h.x - 8, y0: h.y - 8, x1: h.x + h.w + 8, y1: h.y + h.h + 8 };
    if (layer === 'back') drawStiltDecor(ctx, this.laid.holds, v);
    else drawStiltLedges(ctx, this.laid.ledges, v);
  }
}
export const BOARD_POSTS_PIECE: PieceKind = { id: 'boardPosts', start: (stage) => (stage.boards ? new BoardsPiece(stage.boards, 'boardPosts') : null) };
export const BOARDS_PIECE: PieceKind = { id: 'boards', start: (stage) => (stage.boards ? new BoardsPiece(stage.boards) : null) };
