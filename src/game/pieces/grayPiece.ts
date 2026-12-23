/**
 * pieces/grayPiece — A GRAY TOY: a stage laid `gray` (direct/lay.ts DirectLayout.gray) is drawn with no paint at all: one flat backdrop
 * with faint uprights (so his run shows), every plain floor a flat block, over whatever the world painted. For a toy that asks one
 * question about a rule: a painted ruin answers for it (World 7's own backdrop has a great sleeping face in it). It steps nothing.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';

const DAY = { back: '#d9d9de', upright: '#cdcdd3', stone: '#74747c', edge: '#55555c', top: '#8e8e97' };
/** (a night toy: dark enough that a light is a light) */
const NIGHT: typeof DAY = { back: '#34343c', upright: '#3b3b44', stone: '#5c5c66', edge: '#46464e', top: '#7c7c88' };
/** (what he sees asleep: the same place in moonlight) */
const DREAM: typeof DAY = { back: '#1f3a63', upright: '#264674', stone: '#3f5f8c', edge: '#2d4a74', top: '#6f93c4' };
const EVERY = 240;

class GrayPiece implements StagePiece {
  readonly kind = 'gray';
  readonly layers: readonly PieceLayer[] = ['world'];
  constructor(private readonly out: { x: number; y: number } | null, private readonly look: typeof DAY) {}
  step() {}
  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const GRAY = host.dream ? DREAM : this.look, v = host.view, w = v.w / v.zoom + 80, h = v.h / v.zoom + 80, x0 = v.x - 40, y0 = v.y - 40;
    ctx.fillStyle = GRAY.back;
    ctx.fillRect(x0, y0, w, h);
    ctx.fillStyle = GRAY.upright;
    for (let x = Math.floor(x0 / EVERY) * EVERY; x < x0 + w; x += EVERY) ctx.fillRect(x, y0, 60, h);
    for (const q of host.platforms) {
      if (q.broken || q.art === 'kit' || q.x > x0 + w || q.x + q.width < x0 || q.y > y0 + h) continue;
      ctx.fillStyle = GRAY.stone;
      ctx.fillRect(q.x, q.y, q.width, q.height);
      ctx.fillStyle = GRAY.top;
      ctx.fillRect(q.x, q.y, q.width, 8);
      ctx.fillStyle = GRAY.edge;
      ctx.fillRect(q.x, q.y + 8, q.width, 3);
    }
    // the way out: a plain arch (a hall lights its own, hallArt.ts)
    const e = this.out;
    if (!e) return;
    ctx.fillStyle = GRAY.edge;
    ctx.fillRect(e.x - 46, e.y - 130, 92, 130);
    ctx.fillStyle = '#fffbe8';
    ctx.fillRect(e.x - 32, e.y - 114, 64, 114);
  }
}

export const GRAY_PIECE: PieceKind = {
  id: 'gray',
  start(stage) {
    return stage.gray ? new GrayPiece(stage.endsSelf || stage.golemHalls ? null : { x: stage.exitTotemX, y: stage.exitTotemY }, stage.gray === 'night' ? NIGHT : DAY) : null;
  },
};
