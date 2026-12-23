/**
 * pieces/grayPiece — A GRAY TOY: a stage laid `gray` (direct/lay.ts DirectLayout.gray) is drawn with no paint at all: one flat backdrop
 * with faint uprights (so his run shows), every plain floor a flat block, over whatever the world painted. For a toy that asks one
 * question about a rule: a painted ruin answers for it (World 7's own backdrop has a great sleeping face in it). It steps nothing.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';

const GRAY = { back: '#d9d9de', upright: '#cdcdd3', stone: '#74747c', edge: '#55555c', top: '#8e8e97', every: 240 } as const;

class GrayPiece implements StagePiece {
  readonly kind = 'gray';
  readonly layers: readonly PieceLayer[] = ['world'];
  constructor(private readonly out: { x: number; y: number }, private readonly flags: ReadonlyArray<{ x: number; y: number; reached?: boolean }>, private readonly finds: ReadonlyArray<{ x: number; y: number; type: string; collected?: boolean }>) {}
  step() {}
  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, w = v.w / v.zoom + 80, h = v.h / v.zoom + 80, x0 = v.x - 40, y0 = v.y - 40;
    ctx.fillStyle = GRAY.back;
    ctx.fillRect(x0, y0, w, h);
    ctx.fillStyle = GRAY.upright;
    for (let x = Math.floor(x0 / GRAY.every) * GRAY.every; x < x0 + w; x += GRAY.every) ctx.fillRect(x, y0, 60, h);
    for (const q of host.platforms) {
      if (q.broken || q.art === 'kit' || q.x > x0 + w || q.x + q.width < x0 || q.y > y0 + h) continue;
      ctx.fillStyle = GRAY.stone;
      ctx.fillRect(q.x, q.y, q.width, q.height);
      ctx.fillStyle = GRAY.top;
      ctx.fillRect(q.x, q.y, q.width, 8);
      ctx.fillStyle = GRAY.edge;
      ctx.fillRect(q.x, q.y + 8, q.width, 3);
    }
    // a flag: a pole and a pennant, whole once he has it
    for (const f of this.flags) {
      if (f.x > x0 + w || f.x < x0) continue;
      ctx.fillStyle = GRAY.edge;
      ctx.fillRect(f.x - 3, f.y - 104, 6, 104);
      ctx.beginPath();
      ctx.moveTo(f.x + 3, f.y - 104);
      ctx.lineTo(f.x + 48, f.y - 88);
      ctx.lineTo(f.x + 3, f.y - 72);
      ctx.closePath();
      if (f.reached) { ctx.fillStyle = '#fffbe8'; ctx.fill(); }
      ctx.lineWidth = 3;
      ctx.strokeStyle = GRAY.edge;
      ctx.stroke();
    }
    // a petal (or whatever else he picks up): five round leaves and a heart of light, still
    for (const c of this.finds) {
      if (c.collected || c.x > x0 + w || c.x < x0 || c.y > y0 + h) continue;
      ctx.fillStyle = GRAY.edge;
      ctx.beginPath();
      for (let k = 0; k < 5; k++) { const a = k * Math.PI * 0.4 - Math.PI / 2, x = c.x + Math.cos(a) * 11, y = c.y + Math.sin(a) * 11; ctx.moveTo(x + 8, y); ctx.arc(x, y, 8, 0, Math.PI * 2); }
      ctx.fill();
      ctx.fillStyle = '#fffbe8';
      ctx.beginPath(); ctx.arc(c.x, c.y, 6, 0, Math.PI * 2); ctx.fill();
    }
    // the way out: a plain arch
    const e = this.out;
    ctx.fillStyle = GRAY.edge;
    ctx.fillRect(e.x - 46, e.y - 130, 92, 130);
    ctx.fillStyle = '#fffbe8';
    ctx.fillRect(e.x - 32, e.y - 114, 64, 114);
  }
}

export const GRAY_PIECE: PieceKind = {
  id: 'gray',
  start(stage) {
    return stage.gray ? new GrayPiece({ x: stage.exitTotemX, y: stage.exitTotemY }, stage.checkpoints ?? [], stage.collectibles ?? []) : null;
  },
};
