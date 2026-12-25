/**
 * tug — BOTH TROOPS HAVE HIM AT ONCE (8-3, ENG-W5E; the lead, 12-25: "one more thing to do that uses the two of them together"): a friend and a pale one catch him in the same moment, one by each paw, and both pull.
 * It goes to and fro between them; as it comes to the friend's side she calls, eyes wide, and a flick there and then is a heave of his own: she gains. So many heaves and the pale one lets go, helpless with laughter, and he
 * is the friend's. A flick when nobody calls helps the other one: a heave is lost. It costs no heart, and nobody is dropped. The same thumb, at the same call, as everywhere in the level. World px and s.
 */
import { TROOP } from './troop.ts';

export const TUG = {
  /** once to and fro (s), and so much of it for each heave gained: it gets hotter */
  T: 1.5, hot: 0.93,
  /** from her place to the pale one's, his paws under them, how far it goes to and fro, and how far a heave brings him over (px) */
  apart: 232, down: 116, sway: 17, gains: 11,
  /** she calls so long before the moment, and a flick still counts so long after it (s); and for who has helped the wrong one twice, so much longer each, and all of it slower. Who has helped the wrong one `alone` times, or is still in it after so many calls that nobody answered, need do no more: she heaves by herself at every call (the lead: nobody is stuck in it) */
  sees: 0.46, late: 0.2, waits: 0.2, slower: 1.2, alone: 4, silent: 4,
} as const;
export class TugRun {
  phase = -Math.PI * 0.8;
  heaves = 0;
  /** she calls: now */
  asks = false;
  /** how far he has been brought over to her (eased), and the last heave dying away (1 hers, -1 the other's) */
  over = 0;
  jerk = 0;
  private kept = false;
  private lost = 0;
  private silent = 0;
  /** she does it without him */
  get alone(): boolean { return this.lost >= TUG.alone || this.silent >= TUG.silent; }
  private get waits(): number { return this.lost >= TROOP.misses ? TUG.waits : 0; }
  private fresh = true;
  /** `dir`: the side the pale one is on */
  constructor(readonly m: { x: number; y: number }, readonly dir: 1 | -1, readonly wins: number, private readonly slow = 1) {}
  get beat(): number { return TUG.T * this.slow * (this.waits ? TUG.slower : 1) * TUG.hot ** this.heaves; }
  get won(): boolean { return this.heaves >= this.wins; }
  /** 'heave': he and she have pulled; 'lost': he helped the wrong one */
  step(dt: number, flick: boolean): 'heave' | 'lost' | null {
    const w = (Math.PI * 2) / this.beat, was = this.phase; this.phase += w * dt; if (this.phase > Math.PI) this.phase -= Math.PI * 2;
    const till = (Math.PI / 2 - this.phase) / w, soon = till < TUG.sees + this.waits / 2 && till > -TUG.late - this.waits / 2;
    if (!soon) this.fresh = false; this.asks = soon && !this.fresh && !this.kept;
    this.over += (this.heaves * TUG.gains - this.over) * Math.min(1, dt * 9); this.jerk *= Math.exp(-dt * 6);
    let out: 'heave' | 'lost' | null = null;
    if (flick) { if (soon) this.kept = true; else if (this.alone) { /* (it does no harm any more) */ } else if (!this.kept) { this.heaves = Math.max(0, this.heaves - 1); this.jerk = -1; this.lost++; out = 'lost'; } }
    if (was < Math.PI / 2 && this.phase >= Math.PI / 2 && !this.kept) { if (this.alone) this.kept = true; else this.silent++; }
    if (this.kept && (was < Math.PI / 2 && this.phase >= Math.PI / 2 || till < 0)) { this.kept = false; this.heaves++; this.jerk = 1; this.phase = Math.PI / 2 + w * (TUG.late + this.waits / 2) * 1.05; out = 'heave'; }
    return out;
  }
  /** who gains just now: the side he looks to (1 right, -1 left) */
  get gains(): 1 | -1 { return (this.jerk < -0.12 || (this.heaves === 0 && this.jerk < 0.12) ? this.dir : -this.dir) as 1 | -1; }
  /** where his paws are, between them, and how he hangs */
  at(): { x: number; y: number; a: number } {
    const s = Math.sin(this.phase), x = this.m.x + this.dir * (TUG.apart / 2 - TUG.sway * s - this.over - 13 * this.jerk);
    return { x, y: this.m.y + TUG.down + 5 * Math.cos(this.phase * 2) - 5 * Math.abs(this.jerk), a: this.dir * (-0.16 * Math.cos(this.phase) + 0.22 * this.jerk) };
  }
}
