/**
 * padGlass — WHOSE THE GLASS IS while the drawn pad is the style (PadController.tsx; ENG-W6MUD, 1-1). Somebody who owns the thumbs (thumbs.ts) hears every finger, anywhere, exactly as with the Screen style (touchGestures.ts): the
 * pad and its buttons step aside. The one that reads four ways (`four`, a carved picture) keeps the pad, which shows them. It was so only for the flight of 8-6 (`touched`), and with the pad chosen nothing a player did reached the
 * steps of 9-5 or the bent trees of 9-7, from their first day (0.10.31). Pure of drawing, so that padOwners.test.ts can hold it on every level.
 */
import type { ThumbReader } from './thumbs.ts';

/** is the whole glass somebody's now, and the pad away? */
export const ownsGlass = (r: ThumbReader | null): r is ThumbReader => !!r && !r.four;

export class PadGlass {
  /** the fingers down now, and those the owner has been told of */
  private readonly down = new Set<number>();
  private readonly told = new Set<number>();
  constructor(private readonly owner: () => ThumbReader | null) {}

  /** somebody has the thumbs from now on, or nobody. What lies there already comes to him with its next move, or now if he wants it so (`wantsOld`); and what was the last one's is nobody's till it lifts */
  changed(t: number): boolean {
    this.told.clear();
    const r = this.owner();
    if (!ownsGlass(r)) return false;
    if (r.wantsOld) for (const id of this.down) { this.told.add(id); r.down(id, 0, 0, t, true); }
    return true;
  }
  /** a finger came, moved or went. True: it was the owner's, and the pad hears nothing of it */
  hear(what: 'down' | 'move' | 'up', id: number, x: number, y: number, t: number): boolean {
    if (what === 'down') this.down.add(id); else if (what === 'up') this.down.delete(id);
    const r = this.owner();
    if (!ownsGlass(r)) return false;
    if (what === 'up') { this.told.delete(id); r.up(id, t); return true; }
    const old = what === 'move' && !this.told.has(id);
    if (what === 'down' || old) { this.told.add(id); r.down(id, x, y, t, old ? true : undefined); }
    if (what === 'move') r.move(id, x, y, t);
    return true;
  }
  /** every finger the phone still reports: one not among them lost its lift, and holds nothing */
  keepOnly(ids: readonly number[], t: number) { for (const id of [...this.down]) if (!ids.includes(id)) this.hear('up', id, 0, 0, t); }
  /** the pad goes away (a pause, the style changed to Screen, a lost page): the owner is told that they are gone, or one would lie on his glass for ever */
  clear(t: number) { const r = this.owner(); if (ownsGlass(r)) for (const id of this.told) r.up(id, t); this.told.clear(); this.down.clear(); }
}
