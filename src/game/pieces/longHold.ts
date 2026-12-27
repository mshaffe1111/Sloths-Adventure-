/**
 * WHO HANGS IN SOMEBODY'S HANDS AND GETS NOWHERE IS TOLD (8-3; READ-2, 12-26: about 80 s on the chain and a dozen flicks, "I took my flicks for broken", and Dot was silent). In the same hands for `after` s, or `wrong` flicks that
 * went nowhere: Dot's help, at once on both settings, again `again` s later, `times` at most at one place; and it is gone the moment he gets on. Who flies on never hears it. The lead's words and numbers.
 */
import type { PieceHost } from '../stagePiece.types.ts';

export const LONG_HOLD = { after: 10, wrong: 2, /** a flick has gone nowhere if so long after it he still hangs there (s) */ waits: 1, again: 20, times: 3, says: 'Flick when her hands open!' } as const;
const ABOUT = 'her hands';
export class LongHold {
  private at: string | null = null;
  private best = 0;
  private since = 0;
  private wrong = 0;
  private flicked = -99;
  private last = -99;
  private up = false;
  /** how often it was said, at each place */
  private readonly said = new Map<string, number>();
  /** each step: at which `place` he hangs (null: at none), and how far he has got there (another number: he got on, and it all begins again) */
  step(dt: number, host: PieceHost, place: string | null, got: number, flick: boolean): void {
    // (a link stolen from him again is no way on: only further than ever is)
    if (place !== this.at || got > this.best) { this.at = place; this.best = got; this.since = this.wrong = 0; this.flicked = -99; if (this.up) { this.up = false; host.helped?.(ABOUT); } }
    if (place === null) return;
    this.since += dt; if (flick) { this.wrong++; this.flicked = host.t; }
    const n = this.said.get(place) ?? 0;
    if (n >= LONG_HOLD.times || host.t - this.last < LONG_HOLD.again || !(this.since >= LONG_HOLD.after || (this.wrong >= LONG_HOLD.wrong && host.t - this.flicked >= LONG_HOLD.waits))) return;
    this.said.set(place, n + 1); this.last = host.t; this.up = true; host.help?.(LONG_HOLD.says, { key: `hands:${place}:${n}`, about: ABOUT, now: true });
  }
}
