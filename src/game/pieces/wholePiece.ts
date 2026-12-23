/**
 * pieces/wholePiece — A ROOM SEEN WHOLE (direct/lay.ts Beat.whole): while he is in it the view opens till all of it is on the screen, and closes again as he leaves.
 * 7-1's hard room is a puzzle he plans with his eyes: what a tile will land on has to be seen before it falls. As wide as the engine lets a view go (bossCamera.ts
 * GIANT_FRAME.max); a room that does not fit is the level's fault (wholeFaults).
 */
import { GIANT_FRAME } from '../bossCamera.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';

export interface WholeRoom { x0: number; x1: number; y0: number; y1: number }
/**
 * CLEAR OF THE BAR: the progress bar lies across the top of the screen. Upright the view keeps a framed room under it by itself (the level needs ROOM.over px of its own over the
 * room); sideways a room as tall as this fills the view from top to foot, so it stands to the bar's right, its left edge this far across the view, where the bar ends
 * (DIRECT-62; the level needs ROOM.right px of its own to the right of the room). A view never shows past its level's sides: too near them it stays under the bar (wholeFaults)
 */
export const CLEAR = { across: 0.6 } as const;
const ROOM = { over: 190, right: 160 } as const;
/** the box to ask the view for, so the room lies clear of the bar. `v`: the view as it is now (PieceHost.view: w, h in world px) */
export function wholeBox(r: WholeRoom, v: { w: number; h: number }): WholeRoom {
  if (v.h > v.w) return r;
  // (a box as wide as the view, less the air the view keeps round one: it can only be placed one way. Not before the view is wide enough to hold the room there)
  const wide = v.w, room = r.x1 - r.x0, air = GIANT_FRAME.padX + 4;
  if (wide * (1 - CLEAR.across) < room + 10) return r;
  const x0 = r.x0 - wide * CLEAR.across + air;
  return { ...r, x0, x1: x0 + wide - air * 2 };
}
/** the widest and tallest room (px) the view holds on a phone, upright and sideways (4-7's wide view) */
export const WHOLE = { w: 630, h: 690 } as const;
export function wholeFaults(r: WholeRoom, width = Infinity): string[] {
  const at = `the room at x ${r.x0}..${r.x1}`, out: string[] = [];
  if (r.x1 - r.x0 > WHOLE.w || r.y1 - r.y0 > WHOLE.h) out.push(`${at} is ${r.x1 - r.x0} by ${r.y1 - r.y0} px: a phone holds ${WHOLE.w} by ${WHOLE.h}`);
  if (r.y0 < ROOM.over) out.push(`${at} is ${r.y0} px under the level's top: with less than ${ROOM.over} it lies under the progress bar upright`);
  if (width - r.x1 < ROOM.right) out.push(`${at} ends ${width - r.x1} px before the level does: with less than ${ROOM.right} it lies under the progress bar sideways`);
  return out;
}

class WholePiece implements StagePiece {
  readonly kind = 'whole';
  readonly layers: readonly PieceLayer[] = [];
  constructor(private readonly rooms: readonly WholeRoom[]) {}
  step(_dt: number, host: PieceHost) {
    const p = host.player, r = this.rooms.find((q) => p.x >= q.x0 && p.x <= q.x1 && p.y >= q.y0 && p.y <= q.y1);
    if (r) host.frame(wholeBox(r, host.view));
  }
  draw() {}
}
export const WHOLE_PIECE: PieceKind = { id: 'whole', start: (stage) => (stage.wholes?.length ? new WholePiece(stage.wholes) : null) };
