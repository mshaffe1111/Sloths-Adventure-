/**
 * pieces/dugHallPiece — THE HALL HE DUG, drawn (dugHall.ts, ENG-W6LIGHTS): gray rock where he did not dig, and his own claw marks along every side he can hold, so what
 * may be held is seen. NAMED STAND-INS, code-drawn, for a toy. The moving is the engine's (dugMove); this draws, and nothing else.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { BAY, dugBlocks, dugCols, leftOf, rockAt, topOf, type DugHall } from '../dugHall.ts';

const GRAY = { rock: '#6d7278', deep: '#565b61', line: '#2b2f33', back: '#a9afb3', mark: 'rgba(214, 220, 222, 0.75)' } as const;

export class DugHallPiece implements StagePiece {
  readonly kind = 'dugHall';
  readonly layers: readonly PieceLayer[] = ['back', 'world'];
  private readonly blocks: ReturnType<typeof dugBlocks>;
  constructor(readonly hall: DugHall) { this.blocks = dugBlocks(hall); }
  step() { /* nothing here moves */ }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const h = this.hall, v = host.view, x0 = v.x - 20, x1 = v.x + v.w / v.zoom + 20, y0 = v.y - 20, y1 = v.y + v.h / v.zoom + 20, n = dugCols(h), foot = topOf(h, h.rows.length);
    if (x1 < h.x0 || x0 > leftOf(h, n)) return;
    if (layer === 'back') { ctx.fillStyle = GRAY.back; ctx.fillRect(Math.max(h.x0, x0), Math.max(h.y, y0), Math.min(leftOf(h, n), x1) - Math.max(h.x0, x0), Math.max(0, Math.min(foot, y1) - Math.max(h.y, y0))); return; }
    ctx.fillStyle = GRAY.rock;
    for (const b of this.blocks) if (b.x < x1 && b.x + b.w > x0 && b.y < y1 && b.y + b.h > y0) ctx.fillRect(b.x, b.y - (b.y > h.y ? 1 : 0), b.w, b.h + 1);
    ctx.fillStyle = GRAY.deep;
    ctx.fillRect(h.x0, foot, leftOf(h, n) - h.x0, 400);
    // the edge, side by side, and the marks of his claws on it
    ctx.lineCap = 'round';
    for (let r = 0; r < h.rows.length; r++) for (let c = 0; c < n; c++) {
      if (rockAt(h, c, r)) continue;
      const X = leftOf(h, c), Y = topOf(h, r);
      if (X > x1 || X + BAY.w < x0 || Y > y1 || Y + BAY.h < y0) continue;
      ctx.strokeStyle = GRAY.line; ctx.lineWidth = 5; ctx.beginPath();
      if (rockAt(h, c, r + 1)) { ctx.moveTo(X, Y + BAY.h); ctx.lineTo(X + BAY.w, Y + BAY.h); }
      if (r > 0) { if (rockAt(h, c, r - 1)) { ctx.moveTo(X, Y); ctx.lineTo(X + BAY.w, Y); } if (rockAt(h, c - 1, r)) { ctx.moveTo(X, Y); ctx.lineTo(X, Y + BAY.h); } if (rockAt(h, c + 1, r)) { ctx.moveTo(X + BAY.w, Y); ctx.lineTo(X + BAY.w, Y + BAY.h); } }
      ctx.stroke();
      if (r === 0) continue;
      ctx.strokeStyle = GRAY.mark; ctx.lineWidth = 3; ctx.beginPath();
      if (rockAt(h, c, r - 1)) for (let k = 0; k < 4; k++) for (let i = -1; i < 2; i++) { const x = X + 44 + k * 78 + i * 8; ctx.moveTo(x, Y - 6); ctx.lineTo(x + 5, Y - 24 - (i ? 0 : 5)); }
      for (const d of [-1, 1]) if (rockAt(h, c + d, r)) { const x = d < 0 ? X : X + BAY.w; for (let k = 0; k < 2; k++) for (let i = -1; i < 2; i++) { const y = Y + 38 + k * 64 + i * 8; ctx.moveTo(x + d * 6, y); ctx.lineTo(x + d * (24 + (i ? 0 : 5)), y + 5); } }
      ctx.stroke();
    }
  }
}
export const DUG_HALL_PIECE: PieceKind = { id: 'dugHall', start: (stage: GeneratedStage) => (stage.dug ? new DugHallPiece(stage.dug) : null) };
