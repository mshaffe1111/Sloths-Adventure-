/**
 * pieces/wholePiece — A ROOM SEEN WHOLE (direct/lay.ts Beat.whole): while he is in it the view opens till all of it is on the screen, and closes again as he leaves.
 * 7-1's hard room is a puzzle he plans with his eyes: what a tile will land on has to be seen before it falls. As wide as the engine lets a view go (bossCamera.ts
 * GIANT_FRAME.max); a room that does not fit is the level's fault (wholeFaults).
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';

export interface WholeRoom { x0: number; x1: number; y0: number; y1: number }
/** the widest and tallest room (px) the view holds on a phone, upright and sideways (4-7's wide view) */
export const WHOLE = { w: 630, h: 690 } as const;
export function wholeFaults(r: WholeRoom): string[] {
  return r.x1 - r.x0 > WHOLE.w || r.y1 - r.y0 > WHOLE.h ? [`the room at x ${r.x0}..${r.x1} is ${r.x1 - r.x0} by ${r.y1 - r.y0} px: a phone holds ${WHOLE.w} by ${WHOLE.h}`] : [];
}

class WholePiece implements StagePiece {
  readonly kind = 'whole';
  readonly layers: readonly PieceLayer[] = [];
  constructor(private readonly rooms: readonly WholeRoom[]) {}
  step(_dt: number, host: PieceHost) {
    const p = host.player, r = this.rooms.find((q) => p.x >= q.x0 && p.x <= q.x1 && p.y >= q.y0 && p.y <= q.y1);
    if (r) host.frame({ x0: r.x0, x1: r.x1, y0: r.y0, y1: r.y1 });
  }
  draw() {}
}
export const WHOLE_PIECE: PieceKind = { id: 'whole', start: (stage) => (stage.wholes?.length ? new WholePiece(stage.wholes) : null) };
