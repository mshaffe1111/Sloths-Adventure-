/**
 * restingFinger — THE HAND THAT HOLDS THE PHONE COUNTS AS NOT THERE (touchGestures.ts gripPx, the game's law since 0.10.23), for the one question of World 8: is a thumb on the glass, or are his eyes
 * going? (8-10's round one, W8-PITCH-1: a forgotten second finger kept his eyes open, and she took him again and again with nothing saying why; DIRECT-65.)
 *   A finger that has lain still since before another one lifted is not there from then on, till it pushes itself or comes down anew.
 *   Nor is one at the phone's side edge that has only lain there.
 * A lone thumb that rests keeps them open: that is how he stands and looks. Pure; inputEngine.ts feeds it every touch event.
 */
import { TUNING as GESTURE } from './touchGestures.ts';

interface Finger { /** where it last rested, and since when */ x: number; y: number; since: number; /** when it last pushed, or came down (ms) */ pushed: number; at: number; edge: boolean; gone: boolean }
export const RESTING = { /** so far from where it rested is a push; a creep is none (px) */ push: 12, /** so long in one place is a rest (ms) */ rest: 400, /** still since so long before the other lifted (ms) */ before: 160 } as const;

export class RestingFingers {
  private readonly f = new Map<number, Finger>();
  /** every touch event: the fingers on the glass now */
  see(list: ReadonlyArray<{ identifier: number; clientX: number; clientY: number }>, now: number, width: number): void {
    const on = new Set(list.map((q) => q.identifier));
    let lifted = false;
    for (const id of [...this.f.keys()]) if (!on.has(id)) { this.f.delete(id); lifted = true; }
    for (const q of list) {
      const { identifier: id, clientX: x, clientY: y } = q, a = this.f.get(id);
      if (!a) { this.f.set(id, { x, y, since: now, pushed: now, at: now, edge: x <= GESTURE.gripPx || x >= width - GESTURE.gripPx, gone: false }); continue; }
      if (Math.hypot(x - a.x, y - a.y) >= RESTING.push) Object.assign(a, { x, y, since: now, pushed: now, edge: false, gone: false });
      else if (now - a.since > RESTING.rest) Object.assign(a, { x, y, since: now });
    }
    if (lifted) for (const a of this.f.values()) if (now - a.pushed >= RESTING.before) a.gone = true;
  }
  /** how many are there */
  live(now: number): number { let n = 0; for (const a of this.f.values()) if (!a.gone && !(a.edge && now - a.at >= GESTURE.gripMs)) n++; return n; }
}
