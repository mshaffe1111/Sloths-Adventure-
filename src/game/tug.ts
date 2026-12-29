/**
 * tug — BOTH TROOPS HAVE HIM AT ONCE (8-3, ENG-W5E; the lead, 12-25: "one more thing to do that uses the two of them together"): a friend and a pale one catch him in the same moment, one by each paw, and both pull.
 * It goes to and fro between them. EVERY FLICK IS SEEN AT ONCE (READ-1 and the lead, 12-25): it yanks him a hand's width over to his friend, the pale one gives, and then draws him back, slowly. As it comes to the friend's
 * side she calls, eyes wide, and a flick there and then is a heave: some of it she keeps. So many heaves and the pale one lets go, and he is the friend's. A flick when nobody calls is all drawn back again. It costs no heart, and
 * nobody is dropped. The same thumb, at the same call, as everywhere in the level. World px and s.
 */
import { TROOP } from './troop.ts';

export const TUG = {
  /** once to and fro (s), and so much of it for each heave gained: it gets hotter */
  T: 1.5, hot: 0.93,
  /** from her place to the pale one's, his paws under them, how far it goes to and fro; how far a flick yanks him, how much of a heave she keeps (all of them together no more than `room`), and how fast the pale one draws him back (px, px/s), after so long (s) */
  apart: 232, down: 116, sway: 14, yanks: 46, keeps: 26, room: 66, draws: 48, gives: 0.28,
  /** she calls so long before the moment, and a flick still counts so long after it (s); and for who has helped the wrong one twice, so much longer each, and all of it slower. Who has helped the wrong one `alone` times, or is still in it after so many calls that nobody answered, need do no more: she heaves by herself at every call (the lead: nobody is stuck in it) */
  sees: 0.46, late: 0.2, waits: 0.2, slower: 1.2, alone: 4, silent: 4,
} as const;
export class TugRun {
  phase = -Math.PI * 0.8;
  heaves = 0;
  /** she calls: now */
  asks = false;
  /** how far he has been brought over to her; what the pale one has yet to draw back of the last yank, and how long she still gives; and that yank dying away (1..0) */
  over = 0;
  pull = 0;
  jerk = 0;
  private give = 0;
  private s = Math.sin(this.phase);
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
  /** so much of each heave she keeps (px) */
  private get kept(): number { return Math.min(TUG.keeps, TUG.room / Math.max(1, this.wins - 1)); }
  /** 'heave': he and she have pulled; 'yank': he alone, and it is all drawn back again */
  step(dt: number, flick: boolean): 'heave' | 'yank' | null {
    const w = (Math.PI * 2) / this.beat, was = this.phase; this.phase += w * dt; if (this.phase > Math.PI) this.phase -= Math.PI * 2;
    const till = (Math.PI / 2 - this.phase) / w, soon = till < TUG.sees + this.waits / 2 && till > -TUG.late - this.waits / 2, past = was < Math.PI / 2 && this.phase >= Math.PI / 2;
    if (!soon) this.fresh = false; this.asks = soon && !this.fresh;
    let out: 'heave' | 'yank' | null = null;
    if (flick) { out = soon ? 'heave' : 'yank'; if (!soon && !this.alone) this.lost++; }
    // (she does it herself, where he does not; and a call that nobody answered)
    if (!flick && past) { if (this.alone) out = 'heave'; else this.silent++; }
    if (out) { this.jerk = 1; this.pull = TUG.yanks; this.give = TUG.gives; }
    if (out === 'heave') { this.heaves++; this.pull -= this.kept; this.asks = false; this.phase = Math.PI / 2 + w * (TUG.late + this.waits / 2) * 1.05; }
    // (over to her in a tenth of a second; back again slowly)
    if ((this.give -= dt) < 0) this.pull = Math.max(0, this.pull - TUG.draws * dt);
    this.over += (this.heaves * this.kept + this.pull - this.over) * Math.min(1, dt * 16); this.jerk *= Math.exp(-dt * 6); this.s += (Math.sin(this.phase) - this.s) * Math.min(1, dt * 12);
    return out;
  }
  /** who gains just now: the side he looks to (1 right, -1 left) */
  get gains(): 1 | -1 { return (this.give < 0 && this.pull > 2 || (this.heaves === 0 && this.pull <= 2) ? this.dir : -this.dir) as 1 | -1; }
  /** where his paws are, between them, and how he hangs */
  at(): { x: number; y: number; a: number } {
    const x = this.m.x + this.dir * (TUG.apart / 2 - TUG.sway * this.s - this.over);
    return { x, y: this.m.y + TUG.down + 5 * Math.cos(this.phase * 2) - 5 * this.jerk, a: this.dir * (-0.16 * Math.cos(this.phase) + 0.3 * this.jerk) };
  }
}
