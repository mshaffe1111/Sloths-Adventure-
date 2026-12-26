/**
 * freshThumb — SET BACK, HE STANDS TILL A FRESH THUMB MOVES HIM (8-2's toy, DIRECT-59; for every World 8 toy, the lead 12-24). Who falls has a thumb down, pushing on; put back with it still
 * down he runs straight off again (8-4 lost 42 tries in a minute to it, 8-2's first player 9 s of fall, black, fall). So that push does nothing any more: he waits till the thumb has let go, or
 * turned, or anything new has come (a new touch, a flick: InputEngine.moves). Nothing pushed as he is put back: nothing waits.
 *
 * In a piece, `private readonly fresh = new FreshThumb(host)` and two lines:
 *     this.fresh.setBack();                                   // right after it has put him back (host.setDown, host.setBack, its own)
 *     holdsHim() { return this.fresh.holds(); }               // (|| what else holds him)
 * and `setBackX` for where: two bodies in from the bough's end he fell off, or its middle.
 */
import type { PieceHost } from './stagePiece.types.ts';

/** two bodies (px) */
export const SET_BACK_IN = 100;
/** where on this floor he is put back who left it at x: never nearer to its end than two bodies, or its middle if it is short */
export const setBackX = (floor: { x: number; width: number }, x: number, inside: number = SET_BACK_IN): number => {
  const m = Math.min(inside, floor.width / 2);
  return Math.max(floor.x + m, Math.min(floor.x + floor.width - m, x));
};

export class FreshThumb {
  private old: { push: -1 | 1; moves: number } | null = null;
  constructor(private readonly host: Pick<PieceHost, 'glass'>) {}
  /** he has been put back, now: what pushes him at this moment is the old thumb */
  setBack(): void {
    const g = this.host.glass?.();
    this.old = g && g.pushes !== 0 ? { push: g.pushes, moves: g.moves } : null;
  }
  /** does the old push still wait? Asked each step (StagePiece.holdsHim) */
  holds(): boolean {
    if (!this.old) return false;
    const g = this.host.glass?.();
    if (!g || g.pushes !== this.old.push || g.moves !== this.old.moves) this.old = null;
    return !!this.old;
  }
}
