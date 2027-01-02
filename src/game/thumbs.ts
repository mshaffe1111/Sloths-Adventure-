/**
 * thumbs — A MODE THAT OWNS BOTH THUMBS (ENG-W7DIG, shared with ENG-W6LEAF). The touch layer (touchGestures.ts) has one switch: while
 * somebody owns the thumbs (InputEngine.takeThumbs), every finger goes straight to its reader, and the usual slides, flicks and taps say
 * nothing at all. The owner reads its own meaning: a carved picture one way of four (FourWay, below), a climb a hand for each thumb. With
 * no owner the touch layer is exactly as it was. The drawn pad steps aside for him in the same way (padGlass.ts), all but for the one who reads four ways. The keys and gamepads go on writing input.state: an owner who is to be
 * played with them reads them too (`keys`), or says that Jump is a finger (`touched`); padOwners.test.ts asks it of every one that stands in a level.
 *
 * To own them: `input.takeThumbs(reader)` as your mode opens and `input.takeThumbs(null)` as it closes. A finger already on the glass as it
 * opens comes to the reader with its next move (a `down` where it is, then the `move`). A finger still down as it closes is dead till it
 * lifts, so what it was doing in the mode never runs him off a ledge. `reset` is asked when every input is dropped (a blur, a new stage).
 */
export interface ThumbReader {
  /** a finger on the glass, css px from the screen's top left; `t` in ms. `old`: it lay there already when the mode took the thumbs, and has only now moved (ENG-SWIM) */
  down(id: number, x: number, y: number, t: number, old?: true): void;
  move(id: number, x: number, y: number, t: number): void;
  /** it lifted, or the browser took it away */
  up(id: number, t: number): void;
  reset(): void;
  /** it wants to know at once of every finger that lies on the glass as it takes them, though none of them moves (`down` with `old`, at the next frame). Not said: with its next move, as ever (ENG-SWIM) */
  readonly wantsOld?: true;
  /** it reads four ways and a tap and nothing else: the drawn pad shows that (PadController.tsx) */
  readonly four?: true;
  /** THE WHOLE GLASS IS ONE QUESTION, any finger anywhere (ENG-SWIM): is one down now, the keys' not counted (KEY_THUMB). So Jump on the keys is a finger too
   *  (inputEngine.ts askKeys) */
  touched?(): boolean;
  /** what the keys (or a gamepad) hold now, `dt` s after the last look (0: a key has just gone down or up). He reads his own meaning from it, and his legs hear nothing of them while he is the owner. What was held already as he
   *  took them, or as every input was dropped, has to be pressed anew (ENG-W6MUD) */
  keys?(held: KeysHeld, dt: number): void;
}
/** (`up`: an arrow up or Jump) */
export interface KeysHeld { readonly left: boolean; readonly right: boolean; readonly up: boolean; readonly down: boolean; readonly jump: boolean }
/** which of them went down since the last look. The first look after `reset` only sees what a gamepad holds still (it says so every frame); but a key just gone down (`dt` 0) is a press, though nobody had looked yet */
export class KeyPresses {
  private was: KeysHeld | null = null;
  since(h: KeysHeld, dt: number): Partial<KeysHeld> {
    const w = this.was ?? (dt ? h : null); this.was = { ...h };
    return { left: h.left && !w?.left, right: h.right && !w?.right, up: h.up && !w?.up, down: h.down && !w?.down, jump: h.jump && !w?.jump };
  }
  reset() { this.was = null; }
}

/** the finger the keys are, to a reader of the whole glass */
export const KEY_THUMB = -1;

export type FourWayDir = 'left' | 'right' | 'up' | 'down';
export const FOUR_WAY = {
  /** the thumb goes this far (px) before it says a way, or a new one (Matt's lead and SCOUT-W7, 12-23) */
  step: 24,
  /** the first way a finger says is believed this soon (px), if it goes twice as far that way as across: a flick must not wait */
  first: 12,
  /** a finger down and up again this soon (ms) that went nowhere is a tap */
  tap: 280,
} as const;

/**
 * ONE THUMB, FOUR WAYS: every FOUR_WAY.step px the thumb has gone since the last look, the way it mostly went is the way. Held still it
 * goes on that way; lifted it stops, and a flick over before anybody looked is still said once (`read`). (A net's slide would not do: it holds across AND up at a corner, so right, up, right again said nothing
 * at the last turn, the first right never having been let go.) The newest finger is the thumb.
 */
export class FourWay implements ThumbReader {
  readonly four = true as const;
  way: FourWayDir | null = null;
  private id: number | null = null;
  /** said, and nobody has looked yet */
  private unread: FourWayDir | null = null;
  private x = 0;
  private y = 0;
  /** the furthest it has got on its way since the last look */
  private tip = 0;
  /** the finger that may be a tap, from when; and one that was, not yet asked about */
  private touch: { id: number; t: number; x: number; y: number } | null = null;
  private tapped = false;
  down(id: number, x: number, y: number, t = -1e9) { this.id = id; this.x = x; this.y = y; this.tip = 0; this.touch = { id, t, x, y }; }
  move(id: number, x: number, y: number) {
    if (this.touch?.id === id && Math.hypot(x - this.touch.x, y - this.touch.y) >= FOUR_WAY.first) this.touch = null;
    if (id !== this.id) return;
    let mx = x - this.x, my = y - this.y;
    // (back the way it came is measured from the furthest it got, or a straight turn back would take nearly twice the travel)
    const w = this.way, on = w === 'right' ? mx : w === 'left' ? -mx : w === 'down' ? my : w === 'up' ? -my : 0;
    this.tip = Math.max(this.tip, on);
    if (on < this.tip) { if (w === 'left' || w === 'right') mx -= w === 'right' ? this.tip : -this.tip; else my -= w === 'down' ? this.tip : -this.tip; }
    const far = Math.max(Math.abs(mx), Math.abs(my)), across = Math.min(Math.abs(mx), Math.abs(my));
    if (far < (w === null && far >= 2 * across ? FOUR_WAY.first : FOUR_WAY.step)) return;
    this.x = x;
    this.y = y;
    this.tip = 0;
    this.unread = this.way = Math.abs(mx) >= Math.abs(my) ? (mx > 0 ? 'right' : 'left') : my > 0 ? 'down' : 'up';
  }
  up(id: number, t = 1e9) {
    if (this.touch?.id === id) { if (t - this.touch.t <= FOUR_WAY.tap) this.tapped = true; this.touch = null; }
    if (id === this.id) this.id = this.way = null;
  }
  reset() { this.id = this.way = this.unread = this.touch = null; this.tapped = false; }
  /** has he tapped since this was last asked */
  readTap(): boolean { const q = this.tapped; this.tapped = false; return q; }
  /** the way now, asked once a step */
  read(): FourWayDir | null { const w = this.way ?? this.unread; this.unread = null; return w; }
}
