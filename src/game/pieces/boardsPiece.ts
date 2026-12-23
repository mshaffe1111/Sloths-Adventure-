/** THE BOARDS A LEVEL'S STEPS ARE, and what holds them up (boards.ts, ENG-W6TIDE): drawn, and nothing else. The posts and braces behind the ground's front and him, the boards with the floors. */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { BoardsLaid } from '../boards.ts';
import { drawStiltDecor, drawStiltLedges, stiltArtReady } from '../w6StiltArt.ts';

export class BoardsPiece implements StagePiece {
  readonly kind = 'boards';
  readonly layers: readonly PieceLayer[] = ['back', 'world'];
  constructor(readonly laid: BoardsLaid) { stiltArtReady(); }
  step() { /* nothing in it moves */ }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const h = host.view, v = { x0: h.x - 8, y0: h.y - 8, x1: h.x + h.w / h.zoom + 8, y1: h.y + h.h / h.zoom + 8 };
    if (layer === 'back') drawStiltDecor(ctx, this.laid.holds, v);
    else drawStiltLedges(ctx, this.laid.ledges, v);
  }
}
export const BOARDS_PIECE: PieceKind = { id: 'boards', start: (stage) => (stage.boards ? new BoardsPiece(stage.boards) : null) };
