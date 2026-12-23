/** A WRECK'S WOOD on a stage (hull.ts, hullArt.ts, ENG-W6TIDE): drawn, and nothing else. Its ribs behind him, its side with the floors. */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Hull } from '../hull.ts';
import { drawHull, warmHulls } from '../hullArt.ts';

export class HullPiece implements StagePiece {
  readonly kind = 'hull';
  readonly layers: readonly PieceLayer[] = ['back', 'world'];
  constructor(readonly hulls: readonly Hull[]) { /* baked in settle, under the title card */ }
  settle() { warmHulls(this.hulls); }
  step() { /* nothing in it moves */ }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const h = host.view, v = { x0: h.x - 8, y0: h.y - 8, x1: h.x + h.w / h.zoom + 8, y1: h.y + h.h / h.zoom + 8 };
    if (layer === 'back' || layer === 'world') for (const q of this.hulls) drawHull(ctx, q, layer, v);
  }
}
export const HULL_PIECE: PieceKind = { id: 'hull', start: (stage) => (stage.hulls?.length ? new HullPiece(stage.hulls) : null) };
