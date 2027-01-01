/**
 * EVERY BUTTON OF EVERY MENU ANSWERS A TAP WHILE ANOTHER FINGER LIES ON THE GLASS, and right after a flick (MENUS, 1-1, from ENG-W6MUD's find on the pause leaf: Chrome makes no click then; he opens pause with his walking
 * thumb still down, and Resume stays dead). One set of listeners on the frame (MenuPage.tsx), not one on each button: a finger laid on a button and lifted there presses it, and the click Chrome would have made is not
 * waited for. What else a finger may mean stays what it is:
 *   - a scroll that begins on a button is a scroll: the finger went more than SLIP px, or the browser took it (touchcancel), and nothing is pressed;
 *   - a finger laid on a page that is still rolling stops it, and presses nothing (ROLLS ms);
 *   - a mouse, a key and a screen reader come by the button's own click, as ever; one tap never counts twice (the click that would follow is called off).
 */
import { useRef } from 'react';

export const SLIP = 12;
export const ROLLS = 140;

type Lain = { b: HTMLElement; x: number; y: number };

/** the finger's whole story, without React, so that it can be tested: what is pressed by it, if anything */
export class MenuTaps {
  private readonly down = new Map<number, Lain>();
  private rolled = -1e9;
  private roller: EventTarget | null = null;
  /** something scrolled (a capture listener on the frame) */
  scrolled(what: EventTarget | null, t: number): void { this.rolled = t; this.roller = what; }
  start(id: number, on: Element | null, x: number, y: number, t: number): void {
    const b = on?.closest<HTMLElement>('button, [role=button]') ?? null;
    if (!b || (b as HTMLButtonElement).disabled) return;
    if (t - this.rolled < ROLLS && this.roller && (this.roller as Node).contains?.(b)) return;
    this.down.set(id, { b, x, y });
  }
  move(id: number, x: number, y: number): void { const d = this.down.get(id); if (d && Math.hypot(x - d.x, y - d.y) > SLIP) this.down.delete(id); }
  lost(id: number): void { this.down.delete(id); }
  /** the finger is up: the button it pressed, or null */
  end(id: number, x: number, y: number): HTMLElement | null { this.move(id, x, y); const d = this.down.get(id); this.down.delete(id); return d && d.b.isConnected && !(d.b as HTMLButtonElement).disabled ? d.b : null; }
}

/** the listeners for the frame: `<div {...useMenuTaps()}>` */
export function useMenuTaps(): Pick<React.HTMLAttributes<HTMLElement>, 'onTouchStart' | 'onTouchMove' | 'onTouchEnd' | 'onTouchCancel' | 'onScrollCapture'> {
  const ref = useRef<MenuTaps | null>(null), T = (ref.current ??= new MenuTaps());
  const each = (e: React.TouchEvent, f: (q: React.Touch) => void) => { for (const q of Array.from(e.changedTouches)) f(q); };
  return {
    onScrollCapture: (e) => T.scrolled(e.target, e.timeStamp),
    // (a card over a card is its child to React, though not on the page: each frame hears its own fingers only)
    onTouchStart: (e) => { if ((e.currentTarget as Element).contains(e.target as Node)) each(e, (q) => T.start(q.identifier, q.target as Element, q.clientX, q.clientY, e.timeStamp)); },
    onTouchMove: (e) => each(e, (q) => T.move(q.identifier, q.clientX, q.clientY)),
    onTouchCancel: (e) => each(e, (q) => T.lost(q.identifier)),
    // (a button that has answered this finger itself, tapLift.ts, called the click off: it is not pressed again)
    onTouchEnd: (e) => { const answered = e.defaultPrevented; each(e, (q) => { const b = T.end(q.identifier, q.clientX, q.clientY); if (!b || answered) return; if (e.cancelable) e.preventDefault(); b.click(); }); },
  };
}
