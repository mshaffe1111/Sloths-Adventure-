/**
 * thumbs — A MODE THAT OWNS BOTH THUMBS (ENG-W7DIG, shared with ENG-W6LEAF). The touch layer (touchGestures.ts) has one switch: while
 * somebody owns the thumbs (InputEngine.takeThumbs), every finger goes straight to its reader, and the usual slides, flicks and taps say
 * nothing at all. The owner reads its own meaning: a carved picture one way of four (FourWay, below), a climb a hand for each thumb. With
 * no owner the touch layer is exactly as it was. The keys and pads are not touched by it: they go on writing input.state.
 *
 * To own them: `input.takeThumbs(reader)` as your mode opens and `input.takeThumbs(null)` as it closes. A finger already on the glass as it
 * opens comes to the reader with its next move (a `down` where it is, then the `move`). A finger still down as it closes is dead till it
 * lifts, so what it was doing in the mode never runs him off a ledge. `reset` is asked when every input is dropped (a blur, a new stage).
 */
export interface ThumbReader {
  /** a finger on the glass, css px from the screen's top left; `t` in ms */
  down(id: number, x: number, y: number, t: number): void;
  move(id: number, x: number, y: number, t: number): void;
  /** it lifted, or the browser took it away */
  up(id: number, t: number): void;
  reset(): void;
}

export type FourWayDir = 'left' | 'right' | 'up' | 'down';
export const FOUR_WAY = {
  /** the thumb goes this far (px) before it says a way, or a new one */
  step: 12,
} as const;

/**
 * ONE THUMB, FOUR WAYS: every FOUR_WAY.step px the thumb has gone since the last look, the way it mostly went is the way. Held still it
 * goes on that way; lifted it stops. (A net's slide would not do: it holds across AND up at a corner, so right, up, right again said nothing
 * at the last turn, the first right never having been let go.) The newest finger is the thumb.
 */
export class FourWay implements ThumbReader {
  way: FourWayDir | null = null;
  private id: number | null = null;
  private x = 0;
  private y = 0;
  down(id: number, x: number, y: number) { this.id = id; this.x = x; this.y = y; }
  move(id: number, x: number, y: number) {
    if (id !== this.id) return;
    const mx = x - this.x, my = y - this.y;
    if (Math.max(Math.abs(mx), Math.abs(my)) < FOUR_WAY.step) return;
    this.x = x;
    this.y = y;
    this.way = Math.abs(mx) >= Math.abs(my) ? (mx > 0 ? 'right' : 'left') : my > 0 ? 'down' : 'up';
  }
  up(id: number) { if (id === this.id) this.reset(); }
  reset() { this.id = this.way = null; }
}
