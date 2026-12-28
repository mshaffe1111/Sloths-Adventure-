/**
 * freshThumb — SET BACK, HE STANDS TILL A FRESH THUMB MOVES HIM (8-2's toy, DIRECT-59; for the whole game and every toy, the lead 12-24). Who falls has a thumb down, pushing on; put back with it
 * still down he ran straight off again: in 4-4 one held thumb lost three lives in three seconds. So that push does nothing any more. THE OLD PUSH ENDS when he lifts, or turns, or anything new comes
 * (a new touch, a flick: InputEngine.moves), or moves that same thumb a clear FRESH.px. A thumb that only rests creeps (41 px in 6 s in the recordings, touchGestures.ts takeDuckPx): that is not
 * clear, so it counts only within FRESH.within. Nothing pushed as he is put back: nothing waits.
 *
 * THE GAME: engine.ts asks it after every put-back of its own that is a loss (SetDown): its pause on his steering lasts as long as the push is the old one.
 * A PIECE that puts him back by its own hand (host.setDown, its own): `this.fresh = new FreshThumb(host)` and two lines:
 *     this.fresh.setBack();                                   // right after it has put him back
 *     holdsHim() { return this.fresh.holds(); }               // (|| what else holds him)
 * and `setBackX` for where: two bodies in from the bough's end he fell off, or its middle.
 */
import type { PieceHost } from './stagePiece.types.ts';

/**
 * WHY HE IS SET DOWN. 'loss': a fall, a heart, a life, caught: the thumb that is down is the old one. 'way': the game takes him on, on purpose (a door, a hall, a lift): he walks on with the thumb that is
 * down. Who sets him down says which (engine.ts softFall, respawnAtCheckpoint, lanternSetBack, PieceHost.setBack); every one is listed, with its reason, in setDowns.test.ts
 */
export type SetDown = 'loss' | 'way';
/** the same thumb, moved this far (css px) within this long (s), is a new push */
export const FRESH = { px: 30, within: 0.5 } as const;
/** two bodies (px) */
export const SET_BACK_IN = 100;
/** where on this floor he is put back who left it at x: never nearer to its end than two bodies, or its middle if it is short */
export const setBackX = (floor: { x: number; width: number }, x: number, inside: number = SET_BACK_IN): number => {
  const m = Math.min(inside, floor.width / 2);
  return Math.max(floor.x + m, Math.min(floor.x + floor.width - m, x));
};

export class FreshThumb {
  private old: { push: -1 | 1; moves: number; /** it lies there and has not been heard yet (InputEngine.steerFinger `lean`) */ still: boolean; /** which finger it is, and where it was lately: when, where */ id: number | null; was: Array<[number, number]> } | null = null;
  constructor(private readonly host: Pick<PieceHost, 't' | 'glass'>) {}
  /** he has been put back, now: what pushes him at this moment is the old thumb */
  setBack(): void {
    const g = this.host.glass?.();
    const push = g ? g.pushes || (g.finger?.lean ?? 0) : 0;
    this.old = g && push !== 0 ? { push, moves: g.moves, still: g.pushes === 0, id: g.finger?.id ?? null, was: [] } : null;
  }
  /** the way goes on, by a door: whatever thumb is down, it is no old one */
  forget(): void { this.old = null; }
  /** does the old push still wait? Asked each step (the engine; StagePiece.holdsHim) */
  holds(): boolean {
    const o = this.old;
    if (!o) return false;
    const g = this.host.glass?.(), t = this.host.t;
    // (another finger is another thumb, wherever it is: the hop from one to the other is no way moved)
    // (a thumb that lay still is heard as it trembles: the same push, no new one)
    if (g && o.still && g.pushes === o.push) { o.still = false; o.moves = g.moves; }
    if (!g || (g.pushes || (o.still ? g.finger?.lean ?? 0 : 0)) !== o.push || g.moves !== o.moves || (g.finger?.id ?? null) !== o.id) { this.old = null; return false; }
    if (!g.finger) return true;
    const at = g.finger.x;
    while (o.was.length && t - o.was[0][0] > FRESH.within) o.was.shift();
    if (o.was.some(([, x]) => Math.abs(at - x) >= FRESH.px)) { this.old = null; return false; }
    if (!o.was.length || o.was[o.was.length - 1][0] < t) o.was.push([t, at]);
    return true;
  }
}
