/** CHANNELS IN THE AIR (trough.ts, ENG-W6A): drawn, and nothing else. Their posts behind the ground and him, their planks with the floors. */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { drawStiltDecor, stiltArtReady, type StiltDecor } from '../w6StiltArt.ts';
import { drawTrough, warmTroughs } from '../troughArt.ts';
import { w6DeckReady } from '../w6Deck.ts';
import type { TroughRow } from '../trough.ts';

export class TroughPiece implements StagePiece {
  readonly kind = 'trough';
  readonly layers: readonly PieceLayer[] = ['back', 'world'];
  constructor(readonly rows: readonly TroughRow[], readonly posts: readonly StiltDecor[]) { stiltArtReady(); w6DeckReady(); }
  settle() { warmTroughs(this.rows); }
  step() { /* nothing in it moves */ }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const h = host.view, v = { x0: h.x - 8, y0: h.y - 8, x1: h.x + h.w + 8, y1: h.y + h.h + 8 };
    if (layer === 'back') drawStiltDecor(ctx, this.posts, v);
    else this.rows.forEach((t, k) => drawTrough(ctx, t, k, v));
  }
}
export const TROUGH_PIECE: PieceKind = { id: 'trough', start: (stage) => (stage.troughs ? new TroughPiece(stage.troughs.rows, stage.troughs.posts) : null) };
