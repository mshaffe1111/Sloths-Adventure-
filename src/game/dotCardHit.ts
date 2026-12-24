/**
 * A tap on Dot's card goes to the card, even while the card moves (R-165.201, INT-3 11-13).
 *
 * The card is a DOM box over the touch layer (dotGuide.css .dg-root z 34 > TouchController z 30), so a finger that lands on it never
 * reaches the gestures. But a perched card slides with the camera: at a mushroom bounce, a finger aimed at where the card WAS a moment
 * ago landed beside it on the touch layer and Pokey punched (FIX-A: 3 of 10 scripted 1-2 runs, reference/qa-reports/FIX-A/
 * tap-repeat-1-2.txt). A player aims at what they saw, which is up to a few frames old by the time the touch arrives.
 *
 * So the card's view (DotGuide.tsx) notes each box it draws the card in, and the touch layer (TouchController.tsx) asks, for each finger
 * that goes down, whether it is inside a box the card was in over the last TRAIL_MS. Such a finger is the card's: while it is no more
 * than a tap it never steers, jumps or punches, and when it lifts the card is tapped (the card's own rules decide what a tap does:
 * dotGuide.ts tap).
 *
 * A THUMB PUT DOWN ON A CARD TO WALK (DIRECT-63, 12-23, sideways, every level): the glass gives all of a finger's life to what it went
 * down on, so a thumb that landed on a card was the card's till it lifted, and he stood still under a held thumb. So a card's finger, on
 * the card itself (`take`) or on its trail (`claim`), is the card's only as long as it is a tap: once it has moved more than a tap's
 * worth, or been down longer than one (touchGestures.ts TUNING tapPx, holdMs), it is the game's (`setGame`: the controller in use),
 * from where and when it went down, with all it has done since; and it taps no card any more.
 * Pure: the node tests drive it with hand-made boxes and times.
 */

import { TUNING } from './touchGestures.ts';

/** how far back a box counts: a reaction's worth of frames (about 9 at 30 fps); longer would eat a real jump or punch near a card */
export const TRAIL_MS = 300;
/** boxes kept: one a frame at up to 120 Hz over TRAIL_MS, with room */
const KEEP = 48;

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  t: number;
  /** the card drawn there (its show number): a finger on it taps that card, never one that has since replaced it */
  n: number;
}

/** what the controller in use does with a finger: the same as with one that went down on the glass */
export interface CardGame {
  down(id: number, x: number, y: number, t: number): void;
  move(id: number, x: number, y: number, t: number): void;
  up(id: number, x: number, y: number, t: number): void;
  cancel(id: number, t: number): void;
}
/** a finger that is still the card's: the card it went down on, on itself or its trail, and where it has been; `still`: resting there it stays the card's for good (her Skip tips button) */
interface Held {
  n: number;
  on: 'card' | 'trail';
  still: boolean;
  pts: Array<{ x: number; y: number; t: number }>;
}

/** when a touch really happened (the browser's own stamp), or `now` where it is missing or from another clock (TouchController.tsx stamp) */
export const touchTime = (ts: number, now: number): number => (ts > 0 && ts <= now + 5 && now - ts < 2000 ? ts : now);

export class CardTrail {
  private boxes: Box[] = [];
  private onTap: ((n: number) => void) | null = null;
  /** each claimed finger, and the card it went down on */
  private claimed = new Map<number, Held>();
  /** fingers that went down on a card and are the game's now: the glass goes on telling the card about them, so the card passes it on */
  private given = new Set<number>();
  private game: CardGame | null = null;
  private onGiven: ((n: number) => void) | null = null;

  /**
   * card `n` was on screen at (x, y), w x h CSS px, at time t (ms, performance.now's clock): each frame it is drawn, and each frame of
   * its fade as it goes (DotGuide.tsx), so a finger aimed at a card that faded or slid from under it is still the card's
   */
  note(x: number, y: number, w: number, h: number, t: number, n = 0): void {
    if (!(w > 0 && h > 0)) return;
    const last = this.boxes[this.boxes.length - 1];
    if (last && last.x === x && last.y === y && last.w === w && last.h === h && last.n === n) {
      last.t = t;
      return;
    }
    this.boxes.push({ x, y, w, h, t, n });
    if (this.boxes.length > KEEP) this.boxes.splice(0, this.boxes.length - KEEP);
  }

  /** the game is not running (paused, a menu, the stage gone): nothing on screen is a card's */
  clear(): void {
    this.boxes.length = 0;
  }

  /** the card whose box (x, y) is inside, of those on screen during the last TRAIL_MS before `t` (the newest first); null: none */
  cardAt(x: number, y: number, t: number): number | null {
    for (let i = this.boxes.length - 1; i >= 0; i--) {
      const b = this.boxes[i];
      if (t - b.t > TRAIL_MS) continue;
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.n;
    }
    return null;
  }

  /** is (x, y) inside a box a card was on screen in during the last TRAIL_MS before `t`? */
  hit(x: number, y: number, t: number): boolean {
    return this.cardAt(x, y, t) !== null;
  }

  /** what a tap on card `n` does (DotGuide.tsx sets it while it is mounted: it taps the card only if `n` is still the one up) */
  setTap(fn: ((n: number) => void) | null): void {
    this.onTap = fn;
  }

  /** the controller in use takes the fingers that are no taps (TouchController.tsx, PadController.tsx); null: there is none, and they stay the card's */
  setGame(g: CardGame | null): void {
    this.game = g;
  }

  /** told when a finger of card `n` has become the game's (DotGuide.tsx: the browser's click for it, if one comes, is no tap) */
  setGiven(fn: ((n: number) => void) | null): void {
    this.onGiven = fn;
  }

  /** a finger went down ON card `n` itself (DotGuide.tsx tells its moves and its end too: move, up, cancel) */
  take(id: number, n: number, x: number, y: number, t: number, still = false): void {
    this.given.delete(id);
    this.claimed.set(id, { n, on: 'card', still, pts: [{ x, y, t }] });
  }

  /** a card's finger moved: true when it is the game's (from this move on, or already) */
  move(id: number, x: number, y: number, t: number): boolean {
    const h = this.claimed.get(id);
    if (h) {
      h.pts.push({ x, y, t });
      return Math.hypot(x - h.pts[0].x, y - h.pts[0].y) > TUNING.tapPx && this.give(id);
    }
    if (!this.given.has(id)) return false;
    this.game?.move(id, x, y, t);
    return true;
  }

  /** a card's finger lifted: the card is tapped, or, no tap any more, the game's finger lifts */
  up(id: number, x: number, y: number, t: number): void {
    const h = this.claimed.get(id);
    if (h && !(this.long(h, t) && this.give(id))) return this.release(id, true);
    this.given.delete(id);
    this.game?.up(id, x, y, t);
  }

  /** a system gesture took it */
  cancel(id: number, t: number): void {
    this.release(id, false);
    if (this.given.delete(id)) this.game?.cancel(id, t);
  }

  /** once a frame: a finger that rests on a card longer than a tap lasts is the game's */
  tick(t: number): void {
    for (const [id, h] of this.claimed) if (this.long(h, t)) this.give(id);
  }

  private long(h: Held, t: number): boolean {
    return !h.still && t - h.pts[0].t > TUNING.holdMs;
  }

  /** the finger is the game's now: it hears all of it, from where and when it went down */
  private give(id: number): boolean {
    const h = this.claimed.get(id), g = this.game;
    if (!h || !g) return false;
    this.claimed.delete(id);
    // (one on the trail went down on the touch layer: that hears the rest of it by itself)
    if (h.on === 'card') this.given.add(id);
    this.onGiven?.(h.n);
    const [a, ...rest] = h.pts;
    g.down(id, a.x, a.y, a.t);
    for (const p of rest) g.move(id, p.x, p.y, p.t);
    return true;
  }

  /**
   * A finger went down at (x, y) at t: true when it is the card's (the touch layer then gives it to no gesture). Remembered by its
   * identifier until it lifts, or is more than a tap. `at`: when it really went down (the touch's own stamp).
   */
  claim(id: number, x: number, y: number, t: number, at = t): boolean {
    const n = this.cardAt(x, y, t);
    // (a new finger reusing the number of one whose lift was never reported starts fresh)
    if (n === null) {
      this.claimed.delete(id);
      return false;
    }
    this.claimed.set(id, { n, on: 'trail', still: false, pts: [{ x, y, t: at }] });
    return true;
  }

  /** the fingers still on the glass: any other claimed one lifted unseen and is let go without a tap (TouchController CT-16) */
  keepOnly(ids: readonly number[]): void {
    for (const id of [...this.claimed.keys()]) if (!ids.includes(id)) this.claimed.delete(id);
    for (const id of [...this.given]) if (!ids.includes(id)) this.given.delete(id);
  }

  /** is this finger the card's (from claim until it lifts, or is the game's) */
  owns(id: number): boolean {
    return this.claimed.has(id);
  }

  /** a claimed finger lifted: the card is tapped. A cancelled one (a system gesture took it) is let go without a tap */
  release(id: number, tapped: boolean): void {
    const h = this.claimed.get(id);
    if (!h) return;
    this.claimed.delete(id);
    if (tapped) this.onTap?.(h.n);
  }
}

/** the one card on screen */
export const cardTrail = new CardTrail();
