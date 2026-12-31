/**
 * thornLash — THE THORNS GO FOR POKEY (S-1, round three; W8-PITCH-2; reference/design/v2/bosses-9-s1.md): the rule alone. They have let go of Thornbark and grown over the old roots; from there a long one lashes out
 * along the floor. THE RULE TURNED ONCE MORE: red still says where, but the safe place is now the arm he ran from. It comes down between the thorns and him, the red light stops at it, and so does the thorn.
 *   RED    the light runs along the whole floor; so long in, his arm comes down at `at`, and from then on it stops there. Behind the arm (on his side) nothing comes.
 *   OUT    the thorn. Who is before the arm is struck, and thrown behind it, and then the thorn has what it came for: it goes back.
 *   STUCK  it found only the arm, and hangs in it: two bites and it withers. That is one. Nobody bites: it tears loose, and it begins again.

 *   A PAIR (`pairs`): while the first still hangs, the light runs again, and a second comes. One more bite, or back behind the arm? Then both hang there, and it is two bites more.
 *   THE LAST   nothing is left of them but a stump on the roots. No red light any more: three bites, and it backs away from him at each.
 *   What he has bitten of a thorn that tears loose stays bitten.
 *   THE PAW   one thorn is left, in Thornbark's own paw. He holds it out, open, and waits. Nothing happens till Pokey pulls: thornbarkRoom.ts.
 * So who only holds a thumb to one side gets nowhere: to his side there is nothing to bite, to theirs he is struck every time.
 */
export interface LashRow {
  /** where the thorns stand now, and how far his lap lets Pokey go (px); the floor */
  from: number; to: number; floor: number;
  /** his hand comes down here, one after the other: he reaches out further each time */
  hands: readonly number[];
  /** from this one on they come in pairs (0 first) */
  pairs: number;
}
export const LASH = {
  /** between two; the light, and of that so long till the arm is down; out, back (s) */
  calm: 1.1, red: 1.4, redEasy: 2.7, lands: 0.45, out: 0.13, back: 0.45,
  /** it hangs in the arm so long (s); so many bites and it is done; no two closer together (s) */
  stuck: 3.2, stuckEasy: 5, /** and before it tears loose it creaks and leans back, so long (s; DIRECT-63's, 12-30: one waited to see what comes, and it was gone without a word) */ creaks: 1, bites: 2, last: 3, chews: 0.15,
  /** a pair: so long after the first is stuck the light runs again, and so long till the second is there (s) */
  again: 0.9, second: 1.6, secondEasy: 2.3,
  /** how high the light and the thorn are (px over the floor), and how thick */
  high: 40, thick: 34,
  /** he bites it from so far beyond the hand, over the arm (px): as far as his head can be seen to reach it */
  past: 78, /** and so much farther off a tap under the arm still means that bite: he steps up to it by himself (px; SCOUT-W7 stood 93 px off and tapped 63 times) */ steps: 120, /** a finger that has just come down may still turn into a flick (s) */ sure: 0.26,
} as const;
export type LashMood = 'calm' | 'red' | 'out' | 'stuck' | 'back' | 'last' | 'paw' | 'done';
export type LashEvent = 'creaks' | 'red' | 'arm' | 'out' | 'stuck' | 'loose' | 'withers' | 'calm' | 'last';

export class ThornLash {
  mood: LashMood = 'calm'; t = 0; /** withered */ n = 0; bites = 0; rest = Infinity; struck = false; /** the second of a pair: not due, on its way (the light), there */ two: 'no' | 'light' | 'there' = 'no'; /** s since the light ran again */ t2 = 0;
  constructor(readonly row: LashRow, readonly easy = false) {}
  /** where his hand comes down this time */
  get at(): number { return this.row.hands[Math.min(this.n, this.row.hands.length - 1)]; }
  /** his arm: 0 up, 1 down */
  get arm(): number { return this.mood === 'red' ? Math.max(0, Math.min(1, (this.t - LASH.lands + 0.16) / 0.16)) : this.mood === 'out' || this.mood === 'stuck' ? 1 : this.mood === 'back' ? Math.max(0, 1 - this.t / LASH.back) : 0; }
  get redFor(): number { return this.easy ? LASH.redEasy : LASH.red; }
  get pair(): boolean { return this.n >= this.row.pairs; }
  /** bites that this one needs */
  get needs(): number { return this.mood === 'last' ? LASH.last : LASH.bites * (this.pair ? 2 : 1); }
  get secondFor(): number { return this.easy ? LASH.secondEasy : LASH.second; }
  /** how near it is to tearing loose, 0 to 1 */
  get tears(): number { return this.mood !== 'stuck' || this.two === 'light' || (this.pair && this.two === 'no') || this.bites >= this.needs ? 0 : Math.max(0, Math.min(1, (this.t - this.hangs + LASH.creaks) / LASH.creaks)); }
  private get hangs(): number { return this.easy ? LASH.stuckEasy : LASH.stuck; }
  /** how far the light, or the thorn, reaches from the thorns (px, world) */
  get tip(): number {
    const { from, to } = this.row;
    if (this.mood === 'red') return this.t < LASH.lands ? to : this.at;
    if (this.mood === 'out') return from + (this.at - from) * Math.min(1, this.t / LASH.out);
    if (this.mood === 'stuck') return this.at; return this.mood === 'back' ? from + (this.at - from) * Math.max(0, 1 - this.t / LASH.back) : from;
  }
  /** it has him: his middle still before the hand, his feet not over it */
  strikes(x: number, y: number, half: number): boolean { const second = this.mood === 'stuck' && this.two === 'light' && this.t2 >= this.secondFor; return (this.mood === 'out' || second) && !this.struck && x < this.at && x - half < this.tip && y > this.row.floor - LASH.high - 6; }
  hit() { this.struck = true; }
  /** could he bite it here, looking that way? */
  near(x: number, y: number, facing: number): boolean { if (this.bites >= this.needs) return false; if (this.mood === 'last') return facing < 0 && y > this.row.floor - 60 && x < this.row.from + 74; return this.mood === 'stuck' && y > this.row.floor - 60 && x > this.row.from && (x < this.at - 20 || (facing < 0 && x < this.at + LASH.past)); }
  /** too far off to bite, but it is what he means: he steps to it */
  toward(x: number, y: number): boolean { if (this.bites >= this.needs || y <= this.row.floor - 60) return false; const from = this.mood === 'last' ? this.row.from + 74 : this.mood === 'stuck' ? this.at + LASH.past : Infinity; return x >= from && (this.mood === 'last' /* (there is nothing else to bite: from anywhere) */ || x < from + LASH.steps); }
  bite(x: number, y: number, facing: number): { x: number; y: number } | null {
    if (this.rest < LASH.chews || !this.near(x, y, facing)) return null;
    this.rest = 0; this.bites++; return { x: this.mood === 'last' ? x - 30 : Math.min(this.at - 8, x + facing * 26), y: this.row.floor - LASH.high };
  }
  unbite(): boolean { if (this.rest > LASH.sure || !this.bites || (this.mood !== 'stuck' && this.mood !== 'last')) return false; this.bites--; return true; }
  /** a life lost: from its beginning */
  again() { this.n = 0; this.bites = 0; this.to('calm'); }
  private to(m: LashMood) { this.mood = m; this.t = 0; this.two = 'no'; this.t2 = 0; this.struck = this.struck && m === 'back'; }
  step(dt: number): LashEvent | null {
    const was = this.t; this.t += dt; this.rest += dt; const go = (m: LashMood, e: LashEvent) => { this.to(m); return e; };
    switch (this.mood) {
      case 'calm': return this.t < LASH.calm ? null : go('red', 'red');
      case 'red': if (was < LASH.lands && this.t >= LASH.lands) return 'arm'; return this.t < this.redFor ? null : go('out', 'out');
      case 'out': return this.t < LASH.out + 0.04 ? null : this.struck ? go('back', 'loose') : go('stuck', 'stuck');
      case 'stuck':
        if (this.pair && this.two === 'no' && this.t >= LASH.again) { this.two = 'light'; this.t2 = 0; return 'red'; }
        if (this.two === 'light') { const w2 = this.t2; this.t2 += dt; if (w2 < this.secondFor && this.t2 >= this.secondFor) return 'out'; if (this.t2 > this.secondFor + LASH.out) { if (this.struck) return go('back', 'loose'); this.two = 'there'; this.t = 0; return 'stuck'; } return null; }
        if (this.bites >= this.needs && this.rest > LASH.sure) { this.n++; this.bites = 0; return go('back', 'withers'); } if (this.t >= this.hangs) return go('back', 'loose'); return this.tears > 0 && was < this.hangs - LASH.creaks ? 'creaks' : null;
      case 'back': return this.t < LASH.back ? null : this.n >= this.row.hands.length ? go('last', 'last') : go('calm', 'calm');
      case 'last': if (this.bites < LASH.last || this.rest <= LASH.sure) return null; this.n++; this.bites = 0; return go('paw', 'withers');
      case 'paw': return null;
      case 'done': return null;
    }
  }
}
