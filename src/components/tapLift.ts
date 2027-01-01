/**
 * tapLift — A BUTTON OVER THE GAME ANSWERS THE FINGER, NOT THE BROWSER'S CLICK (ENG-W6MUD, 1-1). Chrome makes no click of a tap while another finger lies on the glass, nor of one within a quarter of a
 * second after a flick, wherever that was: who ran with one thumb and tapped the pause leaf with the other got nothing (reference/qa-reports/ENG-W6MUD/pad-thumbs). So such a button takes the lift of a finger that came down on it, and the browser is told that no click is to follow: none that taps twice, and none
 * that falls on a button of the page that has just opened under the finger. A mouse, the keyboard and a screen reader go on clicking.
 * Only for a button that lies over the game in play: in a menu there is no flick before a tap, and a finger that scrolls a list must not press what it lifts on.
 */
import { useRef } from 'react';
import type { MouseEvent, TouchEvent } from 'react';

/** a click this soon after a lift that was taken is the same tap (ms) */
export const SAME_TAP = 700;

/** whose the tap is, without a page (tapLift.test.ts) */
export class TapLift {
  private id: number | null = null;
  private took = -Infinity;
  /** a finger came down on it; a second one beside it is not looked at */
  down(id: number) { this.id ??= id; }
  /** a finger that came down on it lifted, `on`: on it still. True: a tap */
  up(id: number, on: boolean, t: number): boolean { if (id !== this.id) return false; this.id = null; if (on) this.took = t; return on; }
  /** the phone took the finger away */
  cancel() { this.id = null; }
  /** a click. True: it is one of its own, not the last of a lift */
  click(t: number): boolean { return t - this.took > SAME_TAP; }
}

/** the props of such a button, in place of its onClick */
export function useTapLift<E extends HTMLElement>(onTap: (e: TouchEvent<E> | MouseEvent<E>) => void) {
  const ref = useRef<TapLift | null>(null), q = (ref.current ??= new TapLift());
  return {
    onTouchStart: (e: TouchEvent<E>) => q.down(e.changedTouches[0].identifier),
    onTouchEnd: (e: TouchEvent<E>) => {
      for (const f of Array.from(e.changedTouches)) {
        // (on it: nothing else has come to lie over it meanwhile)
        if (!q.up(f.identifier, e.currentTarget.contains(document.elementFromPoint(f.clientX, f.clientY)), performance.now())) continue;
        if (e.cancelable) e.preventDefault();
        onTap(e);
      }
    },
    onTouchCancel: () => q.cancel(),
    onClick: (e: MouseEvent<E>) => { if (q.click(performance.now())) onTap(e); },
  };
}
