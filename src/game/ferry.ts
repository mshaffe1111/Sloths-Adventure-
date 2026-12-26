/**
 * ferry — THE ONE PLACE HE CANNOT BITE IS HIS OWN BACK (2-10, Crocus Rex; reference/design/v2/bosses-1-2.md, idea A; DIRECT-64). A long back that is a seesaw: Pokey's own weight tips it, more the
 * further from the middle he stands. At one end the teeth, at the other the tail, a ramp up from the bank.
 *   CALM      only his weight counts: he runs, and the back goes with him. He may feel that before anything is asked of him.
 *   THE TELL  the eye rolls back to look, the shoulder on the teeth's side sinks a little (`tells` s).
 *   THE TIP   he pushes the teeth's side down, steeper each time, and Pokey's feet slip towards them. Every step up makes it less steep, every step down steeper. Up at the tail he is the heavier one:
 *             the teeth go up into the air, and snap at nothing. That is one. After `tips` of them round one is over.
 *   WHO WAITS AT THE TAIL is pushed back to the middle by it (calm only): nobody is safe for ever by holding his thumb to one side.
 *   THE BITE  a heart on Normal, none on Easy, and he throws him back up on to his tail. By himself at the head in a calm: a nod, and no heart.
 * Pure: the rule and its numbers. pieces/ferryPiece.ts carries him and draws it. Places on the back are `s`, px from its middle, plus towards the teeth; the angle is plus when the teeth's side is down.
 */
const D = Math.PI / 180;
export const FERRY = {
  /** the back from the tail's root to the neck; from there to the jaws' tip; the tail from the bank to its root (px from the middle) */
  root: -225, neck: 205, tip: 345, bank: -430,
  /** his weight tips it so far at the very end, in a calm (Normal, Easy) */ weight: 9 * D,
  /** each tip so steep at the middle, and how much heavier Pokey is than that at the end */ tips: { normal: [12 * D, 15 * D, 18 * D], easy: [6 * D, 8 * D, 9 * D] }, over: 9 * D, /** never steeper: the teeth stay over the water */ most: { normal: 22 * D, easy: 14 * D },
  /** while he tips, his tail stands up behind who is on his back: nobody gets off that way, and the teeth stay in the picture (the last place on the back) */ rest: -200,
  /** he snaps at the bank, far too short, every so long (s) */ snaps: 1.2,
  /** the first calm, once he stands on the back; every other; the tell (s) */ feels: 3.2, calm: 1.5, tells: { normal: 0.9, easy: 1.3 },
  /** so long at the tail in a calm, and it pushes him back */ waits: 0.8, tail: -115,
  /** the back swings like a boat: how fast, and how soon it rests */ swing: 4.6, rests: 0.55,
  /** his feet slip: from this slope on, so fast (px/s²), held back by so much (1/s) */ slips: 4 * D, slide: 1250, drag: 2.1,
  /** the teeth have him from here on; a tip nobody ends is given up after (s) */ teeth: 182, gives: 7,
  /** it is his when the teeth's side is so far up; how long they snap at nothing; the last breath before it ends (s) */ won: -4 * D, air: 1.7, ends: 2.6,
} as const;
export interface FerryRow { /** the middle of the back, and how high it lies at rest; the bank his tail lies on ends at `x + FERRY.bank`, at this height; the water */ x: number; y: number; bank: number; water: number }
export type FerryMode = 'bank' | 'calm' | 'tell' | 'tip' | 'air' | 'bite' | 'done';
export type FerryEvent = 'on' | 'snaps' | 'tell' | 'tip' | 'clack' | 'won' | 'bite' | 'nod' | 'shove' | 'gives' | 'done';
export interface Rider { x: number; /** he stands on him */ on: boolean; /** and came down this step so fast (px/s) */ lands?: number }

export const ferryFaults = (r: FerryRow): string[] => [...(r.water <= r.y ? ['the back lies under the water'] : []), ...(Math.abs(r.bank - r.y) > 90 ? ['the tail is no ramp: the bank is too far from the back'] : [])];

export class Ferry {
  mode: FerryMode = 'bank'; /** since this mode began */ t = 0; angle = 0; turn = 0; /** tips he has won */ n = 0; /** how fast his feet slip (px/s) */ slip = 0;
  /** so long he has stood at the tail in this calm */ private idle = 0; private felt = false; private clacks = 0; /** seconds since the jaws last shut with a clack */ since = 9; time = 0;
  readonly count = { bites: 0, nods: 0, shoves: 0, first: NaN, /** the angle his running alone has made, both ways, in the first calm */ felt: [0, 0] as [number, number] };
  constructor(readonly row: FerryRow, readonly easy = false) {}
  /** where on the back x is */
  s(x: number): number { return x - this.row.x; }
  /** the height of what he stands on at x: the bank, the tail, the back (and on along the head) */
  surface(x: number): number {
    const F = FERRY, s = this.s(x), R = this.row, back = (q: number) => R.y + q * Math.tan(this.angle); if (s <= F.bank) return R.bank; if (s >= F.root) return back(s);
    const k = (s - F.bank) / (F.root - F.bank); return R.bank + (back(F.root) - R.bank) * k * k * (3 - 2 * k);
  }
  /** does the tail stand up behind him now */
  get stands(): boolean { return this.mode === 'tell' || this.mode === 'tip' || this.mode === 'air' || this.mode === 'bite'; }
  get steep(): number { return FERRY.tips[this.easy ? 'easy' : 'normal'][Math.min(2, this.n)]; }
  /** how wide the jaws stand, 0 to 1 */
  get jaws(): number {
    const t = this.t; if (this.mode === 'tell') return 0.25 * Math.min(1, t * 2); if (this.mode === 'tip') return 0.55 + 0.45 * Math.min(1, t) - (this.since < 0.12 ? 0.7 : 0);
    if (this.mode === 'air') { const k = (t % 0.42) / 0.42; return t > 1.26 ? 0.3 * Math.max(0, 1.7 - t) : k < 0.62 ? 0.35 + k : Math.max(0, 1 - (k - 0.62) * 9); } if (this.mode === 'bite') return t < 0.5 ? 0.12 : 0.6 * Math.max(0, 1 - (t - 0.5) * 2);
    if (this.mode === 'bank') { const k = this.time % FERRY.snaps; return k < 0.5 ? k * 1.7 : 0; } return 0;
  }
  private go(m: FerryMode) { this.mode = m; this.t = 0; this.idle = 0; this.clacks = 0; }
  step(dt: number, him: Rider): FerryEvent[] {
    const F = FERRY, out: FerryEvent[] = [], s = this.s(him.x), on = him.on && s > F.bank + 60 && s < F.tip; this.t += dt; this.time += dt; this.since += dt;
    const lever = on ? Math.max(-1, Math.min(1, s / 195)) : 0; let to = lever * F.weight;
    if (this.mode === 'bank') { if (this.time % F.snaps >= 0.5 && (this.time - dt) % F.snaps < 0.5) { this.since = 0; out.push('snaps'); } if (on) { this.go('calm'); out.push('on'); this.count.first = this.time; } }
    else if (this.mode === 'calm') {
      if (!this.felt) { this.count.felt[0] = Math.min(this.count.felt[0], this.angle); this.count.felt[1] = Math.max(this.count.felt[1], this.angle); }
      this.idle = him.on && s < F.tail && s > F.bank + 30 ? this.idle + dt : 0; const long = this.felt ? F.calm : F.feels;
      if (on && s > F.teeth) { out.push('nod'); this.count.nods++; this.since = 0; if (this.count.nods % 2) this.t = Math.min(this.t, long - 0.8); else { this.felt = true; this.go('tell'); out.push('tell'); } }
      else if (this.idle > F.waits && this.t > long - 0.3) { this.felt = true; this.go('tell'); out.push('shove', 'tell'); this.count.shoves++; }
      else if (this.t > long && on && s >= F.tail) { this.felt = true; this.go('tell'); out.push('tell'); }
    } else if (this.mode === 'tell') { to += 3 * D * Math.min(1, this.t * 2); if (on && s > F.teeth && this.since > 0.3) { this.since = 0; this.count.nods++; out.push('nod'); } if (this.t > F.tells[this.easy ? 'easy' : 'normal']) { this.go('tip'); out.push('tip'); } }
    else if (this.mode === 'tip') {
      to = this.steep + lever * (this.steep + F.over); if (this.since > 0.75 && s > 40) { this.since = 0; out.push('clack'); }
      if (on && s > F.teeth) { this.go('bite'); this.since = 0; this.count.bites++; out.push('bite'); } else if (this.t > 0.4 && this.angle < F.won) { this.go('air'); this.n++; out.push('won'); } else if (this.t > F.gives) { this.go('calm'); out.push('gives'); }
    } else if (this.mode === 'air') {
      to = Math.min(to, -11 * D * Math.max(0, 1 - Math.max(0, this.t - 1) * 1.6)); const k = Math.floor((this.t + 0.12) / 0.42); if (k > this.clacks && k <= 3) { this.clacks = k; this.since = 0; out.push('clack'); this.turn += 0.35; }
      if (this.t > F.air) { if (this.n >= F.tips.normal.length) { this.go('done'); } else this.go('calm'); }
    } else if (this.mode === 'bite') { to = 6 * D * Math.max(0, 1 - this.t * 2); if (this.t > 1.5) this.go('calm'); }
    else if (this.mode === 'done') { to = lever * 3 * D; if (this.t - dt < F.ends && this.t >= F.ends) out.push('done'); }
    if (him.lands && on) this.turn += (him.lands / 1000) * lever * 0.5;
    const most = F.most[this.easy ? 'easy' : 'normal']; to = Math.max(-most, Math.min(most, to)); this.turn += ((to - this.angle) * F.swing * F.swing - 2 * F.rests * F.swing * this.turn) * dt; this.angle = Math.max(-most, Math.min(most, this.angle + this.turn * dt));
    // (his feet: they slip only downhill, and up at the tail they hold: he never slides off it into the bank)
    const a = this.angle, slips = on && Math.abs(a) > F.slips && this.mode !== 'done' && !(a < 0 && s < -135); this.slip = slips ? this.slip + (F.slide * Math.sin(a) - F.drag * this.slip) * dt : this.slip * Math.max(0, 1 - 9 * dt);
    return out;
  }
}
