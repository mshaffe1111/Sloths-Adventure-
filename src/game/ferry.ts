/**
 * ferry — THE ONE PLACE HE CANNOT BITE IS HIS OWN BACK (2-10, Crocus Rex; reference/design/v2/bosses-1-2.md, idea A; DIRECT-64). A long back that is a seesaw: Pokey's own weight tips it, more the
 * further from the middle he stands. At one end the teeth, at the other the tail. UPHILL IS SAFE, in every round.
 *   CALM       only his weight counts: he runs, and the back goes with him. He may feel that before anything is asked of him.
 *   THE TELL   the eye rolls back to look, the shoulder on the side that goes down sinks a little (`tells` s).
 *   THE TIP    he pushes one side down, and Pokey's feet slip that way. Every step up makes it less steep, every step down steeper. Up at the high end he is the heavier one: it comes down, the other goes up.
 *   THE BITE   (the teeth's side) a miss, and he is thrown back up. By himself at the head in a calm: a nod, no miss. THE DUNK (the tail's side) a wet seat, no miss.
 * ROUND ONE, at the bank: three tips towards the teeth, each steeper. Who waits at the tail is pushed back to the middle by it; who never even lifts his thumb for that is tipped the other way.
 *   A HELD THUMB NEVER WINS A ROUND (the lead, 12-26).
 * ROUND TWO, on the river (Circus Atari, 1980: who lands harder flies higher): he tips either way, and between the tips he BITES: jaws up, a breath in, and his chin slams down, so the tail end throws
 *   whoever stands there. How hard he bites is up to Pokey: seen close to the teeth, he puts everything into it, and that throw reaches the liana. Those are counted.
 * ROUND THREE, the ferry: three from the village step on, one after another, and he dares not tip. They wander to one end, and after a while to where Pokey stands, to see what he is looking at; and notice nothing. He swims only while he lies level and nobody is in the water: so Pokey runs to the other
 *   end. Who slides off says "Oh.", floats round to the tail and climbs on again. He is fetched: a little of the way back, never past the last third of it. Nothing else is lost.
 *   A WAVE in each third of the way, seen two seconds ahead: a slow swell from the front lifts his head, and then, gone under him, his tail. So: to the front to press him down, and back. The three hold on to their hats
 *   and to each other in the middle. Who is not at the front lies steep, slides down and gets wet. The first wave comes whatever he does. It is a miss each time: the frame gives the first for nothing, a splash; the next costs his heart, and no more after that. Never off him.
 * WHAT A MISS COSTS, how many he needs, the words, lost lives, and who gets nowhere on Easy: all that is the guardians' frame (guardian.ts). Here is only the rule; `give` is what is to be seen when a round is given him: the water rocks him up to the high end.
 * Pure: the rule and its numbers. pieces/ferryPiece.ts carries him and draws it. Places on the back are `s`, px from its middle, plus towards the teeth; the angle is plus when the teeth's side is down.
 */
import { guardianFaults, type GuardianRow } from './guardian.ts';

const D = Math.PI / 180;
export const FERRY = {
  /** the back from the tail's root to the neck; from there to the jaws' tip; the tail's end (px from the middle) */
  root: -215, neck: 195, tip: 325, bank: -415,
  /** his weight tips it so far at the very end, in a calm */ weight: 9 * D,
  /** each tip so steep at the middle, and how much heavier Pokey is than that at the end */ tips: { normal: [12 * D, 15 * D, 18 * D], easy: [6 * D, 8 * D, 9 * D] }, over: 9 * D, /** never steeper: the teeth stay over the water */ most: { normal: 22 * D, easy: 14 * D },
  /** while he tips, his tail stands up behind who is on his back: nobody gets off that way, and the teeth stay in the picture (the last place on the back) */ rest: -190,
  /** he snaps at the bank, far too short, every so long (s) */ snaps: 1.2,
  /** the first calm, once he stands on the back; every other; the tell (s) */ feels: 3.2, calm: 1.5, /** round two's first: Dot has said what it is about, he has asked him closer; and that first bite waits for him */ asks: 6.5, /** HE BITES BECAUSE POKEY CAME: near enough for the great one, and he draws breath; who does not come is bitten at all the same after so long, small (s) */ patient: 3.6, soonest: 0.7, waits1: 2.8, tells: { normal: 0.9, easy: 1.3 },
  /** so long at the tail in round one's calm, and it pushes him back */ waits: 0.8, tail: -110,
  /** round two, so long without a lamp: Dot says how (s) */ dark: 6, /** and so long without one: what the liana is for (s) */ vine: 12, /** the back swings like a boat: how fast, and how soon it rests */ swing: 4.6, rests: 0.55,
  /** his feet slip: from this slope on, so fast (px/s²), held back by so much (1/s) */ slips: 4 * D, slide: 1250, drag: 2.1,
  /** the teeth have him from here on; the tail's end is under water, and he sits there so long (s): dunked; a tip nobody ends is given up after (s) */ teeth: 172, /** in his mouth (px) */ mouth: 225, soak: 0.35, gives: 7,
  /** it is his when the low side is so far up; how long the teeth snap at nothing; */ won: 4 * D, air: 1.7,
  /** THE BITE OF ROUND TWO: he draws breath, and the jaws stand open (s); how near he saw Pokey: nothing there, everything here (px); who is still so near is in it */ gape: { normal: 1.9, easy: 2.4 }, near: { normal: [-60, 90], easy: [-150, 0] }, chop: 34, /** HIS MOUTH IS A SIGN ONE CAN TRUST: from the moment he sees Pokey near it stands WIDE open, always just so long, and then he bites (s). Before that it is shut. The clock ran from his half-open yawn, and the same wide mouth stood 2.4 s or 0.07 s (DIRECT-63, 12-30). Two seconds were measured: at 1.6 a slow child who goes a third of a second too far in lost four hearts, at 2 it does not */ wide: { normal: 2, easy: 2.4 }, /** on Easy, so long without a lamp, he bites for whoever only stands at his tail as well (s) */ carries: 20,
  /** shut in his mouth for a beat (s), and then spat out to here: the middle, never the tail, for that is where he has to learn to go */ shut: 0.6, spat: -60, /** round one: who stands at the tail when it is time for the last tip may come down by himself, so long (s) */ teases: 2.6,
  /** a real bite throws whoever is on his tail end up to the liana, so fast (px/s), wherever it swings; the tail end begins here; so near is near enough for a bite */ flies: [1040, 1160], back: -50, great: 0.62, /** after so many bites that threw him nowhere the liana comes down so far and so much nearer (px), from here up a throw reaches it, he takes as long to bite as on Easy, and no tips come between */ eases: { after: 2, down: 20, near: 34, great: 0.3 },
  /** given him, the water rocks him up the back so fast (px/s), as far as here */ rocks: 300, to: -110,
  /** ROUND THREE: level is under this; the far bank after so long level (s); each weighs so much of Pokey; how fast they wander, how close they stand (px); how steep their weight can make it */ level: { normal: 6.5 * D, easy: 8 * D }, swims: 30, each: { normal: 0.42, easy: 0.3 }, strolls: 22, close: 34, /** before they come to look, each stops and only turns his eyes, so long (s), one a little after the other */ stops: 1, after: 0.25, heels: { normal: 12 * D, easy: 10 * D },
  /** THE WAVE: when (how far he has swum); its crest begins so far before the middle (px); it lifts most out there, so wide; so strong in Pokey's weights; steeper than this and he is wet, so often at the most; so fast the three come to the middle (px/s) */
  waves: [0.1, 0.52], from: 540, /** slowly till it is so near, then faster under him */ closes: 320, slow: 80, rolls: 130, lifts: 215, broad: 85, heave: { normal: 0.85, easy: 0.6 }, /** rolled over he floats with his head up: his grin is out of the water */ floats2: -11 * D, wets: 9 * D, wet: 2, hurry: 100,
  /** HE BOWS (the lead, 12-30): the village calls to its king; he clears his throat, lifts his chin, tips his crown, and bows deep, and everybody slides to the front. When (how far he has swum); so long the chin is up before it, the first time (Dot says it) and after (s); so long his head is down (s); so strong in Pokey's weights; never so soon after a wave, nor a wave after it (s) */
  bows: [0.36, 0.84], chin: { first: 2.6, normal: 1.6, easy: 2.1 }, down: 1.7, pull: { normal: 0.75, easy: 0.5 }, breath: 1.2, /** who has gone nowhere by himself for so long (s; so far, px) stands still; and tipped he swims only so fast */ still: 6, /** and from one to the next for him (s) */ waits3: 1.5, /** and his wave begins so near (px) */ near3: 420, steps: 24, drifts: 0.3,
  /** when they step on (how far he has swum, 0 to 1); how long one floats round (s) */ boards: [0, 0.22, 0.5], /** so long Pokey stands at one end (s), so far out (px), and they all come to see what he is looking at */ curious: 5, out: 45, /** who fell in is fetched: so much of the way back */ fetch: 0.08, /** the first of them comes when Dot has said her line; till he has lifted his hat Pokey hardly tips him (s) */ greets: 3.8, hat: 1.7, /** so far before Pokey (px) */ before: 74, /** the first wave comes so long after that, wherever he lies (s) */ first: 8, /** they keep so far from Pokey (px) */ apart: 34, /** he does something: he runs so much on the average (px/s) */ busy: 80, /** who runs so long and is no further (s; so much of the way) is tipped so much more gently, till a part of it is done (the lead, 12-29) */ tires: { after: 6, by: 0.08, to: 0.6 }, floats: 2.6, grips: 1.8,
} as const;
/** what round two does, in order: which side he tips down, or a bite; from `again` on, over and over. The great bite is the first thing that happens, for that is what it is about; one tip between two (W8-PITCH-2, 12-29) */
export const ROUND_TWO: ReadonlyArray<1 | -1 | 'bite'> = ['bite', 1, 'bite', -1];
const AGAIN = 0;
export type FerryRound = 1 | 2 | 3;
export interface FerryRow { /** the middle of the back, and how high it lies at rest; the ground his tail lies on ends at `x + FERRY.bank`, at this height; the water */ x: number; y: number; bank: number; water: number; /** the liana he is thrown to (round two): its place on the back, and its foot over it */ vine: { s: number; up: number; /** from its bough to its foot */ long: number }; /** his three rounds, words and end, for the frame */ guardian: GuardianRow; /** in paint (pieces/ferryPaint.ts); unset: gray */ painted?: true; }
export type FerryMode = 'bank' | 'calm' | 'tell' | 'tip' | 'air' | 'bite' | 'dunk' | 'gape' | 'slam' | 'swims' | 'done';
export type FerryEvent = 'on' | 'snaps' | 'tell' | 'tip' | 'clack' | 'won' | 'bite' | 'nod' | 'shove' | 'gives' | 'dunk' | 'gape' | 'slam' | 'throws' | 'great' | 'caught' | 'boards' | 'oh' | 'looks' | 'part' | 'wave' | 'wet' | 'yawn' | 'calls' | 'bows' | 'slid';
export interface Rider { x: number; /** he stands on him */ on: boolean; /** and came down this step so fast (px/s) */ lands?: number; /** he hangs on the liana */ hangs?: boolean; /** his thumb: which way it pushes, and how long it has done just that (s) */ thumb?: { way: -1 | 0 | 1; for: number } }
export interface Guest { s: number; v: number; /** floats round to the tail, so long still (s) */ swims: number; /** seconds since he last said it */ said: number; /** just climbed on, he holds on tight, so long still (s) */ grips: number; /** he has stopped, so long still (s) */ stops: number; /** he hops on out of the water, and lifts his hat: so long still (s). He weighs nothing till then */ comes: number }

export const ferryFaults = (r: FerryRow): string[] => [...(r.water <= r.y ? ['the back lies under the water'] : []), ...(Math.abs(r.bank - r.y) > 90 ? ['the tail is no ramp: its end is too far from the back'] : []), ...r.guardian.words.filter((w) => w.who === 'Dot' && w.text.split(' ').length > 8).map((w) => `Dot says more than eight words: ${w.text}`), ...guardianFaults(r.guardian)];

export class Ferry {
  mode: FerryMode; /** since this mode began */ t = 0; angle = 0; turn = 0; /** round one: tips he has won; round two: great throws caught */ n = 0; /** how fast his feet slip (px/s) */ slip = 0; /** the side that goes down: 1 the teeth's, -1 the tail's */ dir: 1 | -1 = 1;
  /** how hard this bite will be (0..1): how near he saw him */ hard = 0; /** the last throw */ up = 0; /** round three: how far he has swum (0..1), who is on, and which end they like */ far = 0; readonly guests: Guest[] = []; side: 1 | -1 = 1;
  /** bites of round two that threw him nowhere */ vain = 0; /** how near he sees him now (0..1): between the tips his jaw stands just so far open, live, and that is the whole teaching (the lead, 12-29) */ close = 0; private given = false; /** the tail's end lies on the bank (0), or in the water (1): the piece says it as the bank goes */ sinks = 0;
  /** round two: since the last lamp (s) */ private dry = 0;
  /** round three: since he last went anywhere by himself (s), and where that was */ private still = 0; private stoodAt = NaN; /** this wave, or this bow, came only because he stands still */ private extra = false;
  /** round two: since he saw him near, and his mouth went wide (s); under 0: not yet */ saw = -1;
  private idle = 0; private wet = 0; private felt = false; private clacks = 0; private k = -1; /** the tail end threw him, and he has not come down: if he holds the liana now, it is his, however hard the bite was (READ-2, 12-29) */ thrown = false; /** hard enough to reach it */ flown = false; /** the bite was in vain: he bites again at once, no tip between */ private again = false; private stood = 0; private end: -1 | 0 | 1 = 0; /** seconds since the jaws last shut with a clack */ since = 9; time = 0;
  readonly count = { bites: 0, nods: 0, shoves: 0, dunks: 0, ohs: 0, waves: 0, wets: 0, bows: 0, slid: 0, first: NaN, /** the angle his running alone has made, both ways, in the first calm */ felt: [0, 0] as [number, number], /** every throw: how hard, 0..1 */ throws: [] as number[], /** round three: s he lay level, and not */ level: 0, tilted: 0 };
  constructor(readonly row: FerryRow, readonly round: FerryRound = 1, readonly easy = false, /** so many of what is counted: tips, great throws, parts of the way */ readonly need = 3) { this.mode = this.round === 3 ? 'swims' : 'bank'; }
  private get set() { return this.easy ? 'easy' as const : 'normal' as const; }
  /** where on the back x is */
  s(x: number): number { return x - this.row.x; }
  /** the height of what he stands on at x: the ground, the tail, the back (and on along the head) */
  surface(x: number): number {
    const F = FERRY, s = this.s(x), W = this.row, R = { y: W.y, bank: W.bank + (W.water + 8 - W.bank) * this.sinks }, back = (q: number) => R.y + q * Math.tan(this.angle); if (s <= F.bank) return R.bank; if (s >= F.root) return back(s);
    const k = (s - F.bank) / (F.root - F.bank); return R.bank + (back(F.root) - R.bank) * k * k * (3 - 2 * k);
  }
  /** does the tail stand up behind him now: always on the river */
  get stands(): boolean { return this.round > 1 || (this.mode !== 'bank' && this.mode !== 'calm'); }
  /** he has his head turned back over his shoulder, and his mouth opens to who is on his back */
  get turned(): boolean { return this.mode === 'bank' || this.asks || this.dir > 0 && (this.mode === 'tell' || this.mode === 'tip' || this.mode === 'air' || this.mode === 'bite') || this.mode === 'gape' || (this.mode === 'slam' && this.t < 0.5); }
  /** round two, between the tips: he has his head turned back and waits for him to come */
  get asks(): boolean { return this.round === 2 && this.mode === 'calm' && this.waits; }
  private waits = false; /** his mouth shuts slowly after a yawn (s left) */ private yawned = 0;
  /** Pokey is in his mouth, and it is shut */
  get holds(): boolean { return this.mode === 'bite' && this.t < FERRY.shut; }
  /** may he go up over the neck to the teeth: only where they matter */
  get neck(): boolean { return (this.mode === 'tell' || this.mode === 'tip' || this.mode === 'air' || this.mode === 'dunk') && this.dir < 0 || this.mode === 'gape' || this.mode === 'slam' || (this.round === 3 && this.mode !== 'done'); }
  /** the liana hangs lower for him now */
  get eased(): boolean { return this.vain >= FERRY.eases.after; }
  get great(): number { return this.eased ? FERRY.eases.great : FERRY.great; }
  get steep(): number { return FERRY.tips[this.set][Math.min(2, this.round === 1 ? this.n : 1)]; }
  /** it is given him */
  give() { this.given = true; this.n = this.need; if (this.round === 3) this.far = 1; this.go('done'); }
  /** how wide the jaws stand, 0 to 1 */
  get jaws(): number {
    const t = this.t, bites = this.dir > 0; if (this.mode === 'tell') return bites ? 0.25 * Math.min(1, t * 2) : 0; if (this.mode === 'tip') return bites ? 0.55 + 0.45 * Math.min(1, t) - (this.since < 0.12 ? 0.7 : 0) : 0;
    if (this.mode === 'air' && bites) { const k = (t % 0.42) / 0.42; return t > 1.26 ? 0.3 * Math.max(0, 1.7 - t) : k < 0.62 ? 0.35 + k : Math.max(0, 1 - (k - 0.62) * 9); } if (this.mode === 'bite') return t < 0.1 ? 1 - t * 10 : t < FERRY.shut ? 0 : Math.max(0, 1 - (t - FERRY.shut) * 1.6);
    if (this.mode === 'gape') return this.saw >= 0 ? Math.min(1, 0.06 + this.saw * 8) : 0.06; if (this.asks) return 0.06; /* (shut till Pokey is near enough: a mouth that opens always means the bite. It yawned at nobody, and a newcomer ran back at every yawn, DIRECT-65) */ if (this.mode === 'slam') return 0;
    if (this.mode === 'bank') { const k = this.time % FERRY.snaps; return k < 0.5 ? k * 1.7 : 0; } return 0;
  }
  /** what he does next */
  private get upnext() { return ROUND_TWO[this.again ? Math.max(0, this.k) : this.k + 1 < ROUND_TWO.length ? this.k + 1 : AGAIN]; }
  private go(m: FerryMode) { this.mode = m; this.t = 0; this.idle = 0; this.clacks = 0; this.wet = 0; }
  /** the next thing he does, and its tell */
  private next(out: FerryEvent[], dir?: 1 | -1) {
    this.felt = true; if (this.round === 1) this.dir = dir ?? 1; else { if (this.again) this.again = false; else this.k = this.k + 1 < ROUND_TWO.length ? this.k + 1 : AGAIN; const q = ROUND_TWO[this.k]; if (q === 'bite') { this.hard = 0; this.saw = -1; this.dir = 1; this.go('gape'); return; } this.dir = q; }
    this.go('tell'); out.push('tell');
  }
  step(dt: number, him: Rider): FerryEvent[] {
    const F = FERRY, out: FerryEvent[] = [], s = this.s(him.x), on = him.on && s > F.bank + 60 && s < F.tip, set = this.set, most = F.most[set]; this.t += dt; this.time += dt; this.dry += dt; this.since += dt; this.yawned = Math.max(0, this.yawned - dt); if (this.round === 2) { const [a, b] = F.near[set], c = on ? Math.max(0, Math.min(1, (s - a) / (b - a))) : 0; this.close += (c - this.close) * Math.min(1, dt * 9); this.waits = !him.hangs && this.upnext === 'bite'; }
    const lever = on ? Math.max(-1, Math.min(1, s / 185)) : 0; let to = lever * F.weight, rock = 0;
    if (this.mode === 'bank') { if (this.time % F.snaps >= 0.5 && (this.time - dt) % F.snaps < 0.5) { this.since = 0; out.push('snaps'); } if (on) { this.go('calm'); out.push('on'); this.count.first = this.time; } }
    else if (this.mode === 'calm') {
      if (!this.felt) { this.count.felt[0] = Math.min(this.count.felt[0], this.angle); this.count.felt[1] = Math.max(this.count.felt[1], this.angle); }
      this.idle = this.round === 1 && him.on && s < F.tail && s > F.bank + 30 ? this.idle + dt : 0; const long = this.felt ? (this.upnext === 'bite' && this.round === 2 ? F.patient : F.calm) : this.round === 1 ? F.feels : F.asks, lured = this.asks && on && this.close >= F.great && this.t > (this.felt ? F.soonest : 1.5);
      if (him.hangs || this.hushed) this.t = Math.min(this.t, him.hangs && this.round === 2 ? 0 : Math.max(0, long - 0.9));
      if (on && s > F.teeth) { out.push('nod'); this.count.nods++; this.since = 0; if (this.count.nods % 2) this.t = Math.min(this.t, long - 0.8); else this.next(out); }
      // (who pushed on against the tail all the while has seen nothing of it: he is tipped the other way)
      else if (this.idle > F.waits && this.t > long - 0.3) { /* (who came by himself and let go waits for the tip there, and it counts: he was flicked off, towards the teeth, DIRECT-63) */ if (this.held(him)) { this.count.shoves++; out.push('shove'); this.next(out, -1); } else this.next(out, 1); }
      else if ((this.t > long || (lured && !this.hushed)) && on && (this.round > 1 || s >= F.tail)) this.next(out);
    } else if (this.mode === 'tell') { to += this.dir * 3 * D * Math.min(1, this.t * 2); if (this.dir > 0 && on && s > F.teeth && this.since > 0.3) { this.since = 0; this.count.nods++; out.push('nod'); } if (this.t > F.tells[set]) { if (this.round === 1 && this.dir > 0 && on && s < F.tail && this.held(him)) { /* (he waits for him; not for ever) */ if (this.t > F.tells[set] + F.teases) { this.t = 0; this.count.shoves++; out.push('shove'); } } else { this.go('tip'); out.push('tip'); } } }
    else if (this.mode === 'tip') {
      const d = this.dir; to = d * this.steep + lever * (this.steep + F.over); if (d > 0 && this.since > 0.75 && s > 40) { this.since = 0; out.push('clack'); }
      this.wet = d < 0 && on && s < F.rest + 14 && this.angle < -0.6 * this.steep ? this.wet + dt : 0;
      if (d > 0 && on && s > F.teeth) { this.go('bite'); this.since = 0; this.count.bites++; out.push('bite'); } else if (this.wet > F.soak) { this.go('dunk'); this.count.dunks++; out.push('dunk'); }
      else if (this.t > 0.4 && d * this.angle < -F.won) { this.go('air'); if (this.round === 1 && d > 0) this.n++; out.push('won'); } else if (this.t > (this.round === 2 ? 5 : F.gives)) { this.go('calm'); out.push('gives'); }
    } else if (this.mode === 'air') {
      const d = this.dir, up = -d * 11 * D * Math.max(0, 1 - Math.max(0, this.t - 1) * 1.6); to = d > 0 ? Math.min(to, up) : Math.max(to, up); const k = Math.floor((this.t + 0.12) / 0.42); if (k > this.clacks && k <= 3) { this.clacks = k; if (d > 0) { this.since = 0; out.push('clack'); this.turn += 0.35; } }
      if (this.t > (d > 0 ? F.air : 0.9)) { if (this.round === 1 && this.n >= this.need) this.go('done'); else { this.go('calm'); /* (it is done, and his mouth is shut: now the tail puts him back to the middle, for the next) */ if (this.round === 1 && d > 0 && on && s < F.tail) { this.count.shoves++; out.push('shove'); } } }
    } else if (this.mode === 'bite' || this.mode === 'dunk') { to = this.dir * 6 * D * Math.max(0, 1 - this.t * 2); if (this.t > 1.5) this.go('calm'); }
    else if (this.mode === 'gape') {
      const [a, b] = F.near[set]; if (on) this.hard = Math.max(this.hard, Math.max(0, Math.min(1, (s - a) / (b - a)))); to = lever * 3 * D - (this.saw < 0 ? 0 : 5 * D * Math.min(1, this.saw) * (0.4 + 0.6 * this.hard));
      // (nobody came near: he yawns, and shuts it again. It snapped, and threw who stood on his tail, as Dot says, on to his nose: DIRECT-53)
      if (this.saw >= 0) this.saw += dt; else { if (this.easy && this.dry > F.carries && on && s < F.back) this.hard = Math.max(this.hard, this.great); if (this.hard >= this.great) { this.saw = 0; out.push('gape'); } }
      if (this.saw < 0) { if (this.t > this.breath) { this.vain++; this.again = true; this.yawned = 0.6; this.go('calm'); out.push('yawn'); } }
      else if (this.saw > F.wide[set]) { this.go('slam'); this.since = 0; out.push('slam'); this.turn += 1.6 + 2.6 * this.hard; this.flown = this.thrown = false;
        if (on && s > F.chop) { this.count.bites++; out.push('bite'); }
        else if (on && s < F.back) { /* (a bite is a bite: whoever is on his tail end then goes up to the liana, wherever on it he stands; the lead, 12-29) */ const p = Math.max(this.great, this.hard * Math.min(1, -s / 125)); this.flown = true; this.up = F.flies[0] + ((F.flies[1] - F.flies[0]) * (p - this.great)) / (1 - this.great); this.thrown = true; this.count.throws.push(+p.toFixed(2)); out.push('throws'); out.push('great'); } }
    } else if (this.mode === 'slam') { to = 9 * D * Math.max(0, 1 - this.t * 1.5); if (on && this.t > 0.3) this.thrown = false; if (him.hangs && this.thrown) { this.n++; this.dry = 0; this.thrown = false; this.again = this.eased; out.push('caught'); this.go(this.n >= this.need ? 'done' : 'calm'); } else if (this.t > 1.6) { this.vain++; this.again = true; this.thrown = false; this.go('calm'); } }
    else if (this.mode === 'swims') to = this.ferry(dt, lever, s, on, out, him.thumb?.way ?? 0);
    else if (this.mode === 'done') { /* (a wave on its way goes on: it stood behind him like glass, DIRECT-63) */ if (this.wave !== null) { this.wave -= this.pace * dt; if (this.wave < -F.lifts - 2 * F.broad) this.wave = null; } to = this.round === 3 ? (this.t > 1.5 ? F.floats2 : 0) : lever * 3 * D; if (this.given && this.round < 3 && on && s > F.to) { rock = -1; to = -7 * D; } }
    if (him.lands && on) this.turn += (him.lands / 1000) * lever * 0.5;
    to = Math.max(-most, Math.min(most, to)); this.turn += ((to - this.angle) * F.swing * F.swing - 2 * F.rests * F.swing * this.turn) * dt; this.angle = Math.max(-most, Math.min(most, this.angle + this.turn * dt));
    // (his feet: they slip only downhill; in round one's calm they hold at the tail, or he would slide off it on to the bank)
    const a = this.angle, slips = on && Math.abs(a) > F.slips && this.mode !== 'done' && !(this.round === 1 && this.dir > 0 && a < 0 && s < -125), at = rock ? rock * F.rocks : 0;
    this.slip = rock ? this.slip + (at - this.slip) * Math.min(1, dt * 5) : slips ? this.slip + (F.slide * Math.sin(a) - F.drag * this.slip) * dt : this.slip * Math.max(0, 1 - 9 * dt);
    return out;
  }
  /** the crest of the wave, px from his middle, plus in front of him; null: none comes */ wave: number | null = null; private wetted = false;
  /** he bows: since the village called (s), so long his chin is up first; whoever stood wrong has slid; and it is the first one said over */ bow: { t: number; chin: number; slid: boolean; again: boolean } | null = null; private rest = 0; /** (he comes up, takes a breath, and does it over) */ private redo = false;
  /** how much his bow pulls everybody to the front, in Pokey's weights; `on`: so long from now (s) */
  bowing(on = 0): number { if (!this.bow) return 0; const F = FERRY, u = this.bow.t + on - this.bow.chin; return u <= 0 || u >= F.down ? 0 : F.pull[this.set] * Math.min(1, u / 0.35, (F.down - u) / 0.35); }
  /** his head in the bow: up, minus; down, plus (radians) */
  get nod(): number { const b = this.bow; if (!b) return 0; const u = b.t - b.chin, F = FERRY; return u < 0 ? -0.36 * Math.min(1, b.t / 0.35) + (b.t < 0.8 ? 0.06 * Math.sin(b.t * 34) : 0) : -0.36 + 0.8 * Math.min(1, u / 0.25) - (u > F.down - 0.3 ? 0.44 * Math.min(1, (u - F.down + 0.3) / 0.3) : 0); }
  private get pace() { return (this.wave ?? 0) > FERRY.closes ? FERRY.slow : FERRY.rolls; }
  /** what it does to him, in Pokey's weights at the very end: minus lifts his head; `on`: so long from now (s) */
  heave(on = 0): number { if (this.wave === null) return 0; const F = FERRY, c = this.wave - this.pace * on, g = (x: number) => Math.exp(-((x / F.broad) ** 2)); return F.heave[this.set] * (g(c + F.lifts) - g(c - F.lifts)); }
  /** where one steps on: in the picture before Pokey, never on his spot or behind him */
  private place(s: number) { const F = FERRY; return s + F.before < F.neck - 20 ? Math.max(F.root + 30, s + F.before) : s - F.before; }
  /** how much he runs about, over the last seconds (px/s) */ private busy = 0; private lastS = 0; private no = 0; private from = 0; /** he tips him more gently now */ gentle = false;
  /** his thumb has pushed on against the tail all the while */
  private held(him: Rider): boolean { return !!him.thumb && him.thumb.way < 0 && him.thumb.for > FERRY.waits + 0.5; }
  /** round two: how long he yawns for nobody (s); the first waits longer */
  private get breath(): number { const F = FERRY; return !this.count.throws.length && !this.vain && !this.n ? F.waits1 : F.gape[this.set]; }
  /** he only winds up, and nothing he does can cost a heart yet: he shows which way he will tip, or draws breath with his jaws open (to a tenth of a second before the bite) */
  get winds(): boolean { return this.bow ? this.bow.t < this.bow.chin - 0.1 : this.mode === 'tell' ? this.t < FERRY.tells[this.set] - 0.1 : this.mode === 'gape' && this.saw < FERRY.wide[this.set] - 0.1; }
  /** Dot is saying something, and it is read before he goes on: in rounds one and two he neither tips nor opens his jaws ("Go close! When he gapes, run back!" stood 1.3 s, the lead's play at 412 x 915, 12-31), in round three no wave and no bow of his begins: his bow cut her help off, and her word for the bow then came late and stood 1.4 s (a child's plays of the real game, 12-31) */ hushed = false;
  /** what she would help him to is being done this very moment: round one, he tips him; round two, he has lured him, and the jaws are open or shutting; round three, he lies level and swims */
  get doing(): boolean {
    if (this.round === 1) return this.dir > 0 && (this.mode === 'tell' || this.mode === 'tip'); if (this.round === 2) return (this.mode === 'gape' && this.saw >= 0) || this.mode === 'slam';
    return this.mode === 'swims' && this.lies && (this.easy || this.still <= FERRY.still) && this.guests.length > 0 && this.guests.every((g) => g.swims <= 0);
  }
  /** round three: how fast he gets on, over the last second or so: 1 is as fast as he swims */ private gains = 0; private farWas = 0;
  /** round three: a part of the way is done within the time it takes to read a word; done, it ends her help */
  get nearly(): boolean { return this.round === 3 && (this.n + 1) / this.need - this.far < 3.2 / FERRY.swims; }
  /** and he is really swimming towards it (tipped he drifts at 0.3; who hops on the spot lies level too, and gets nowhere) */
  get gaining(): boolean { return this.gains > 0.36; }
  /** he lies level enough to swim */
  get lies(): boolean { return Math.abs(this.angle) < FERRY.level[this.set]; }
  /** HE BOWS, a step. The first costs nothing: who slid is caught at his crown, and he clears his throat once more. The second gets one wet */
  private bows(dt: number, s: number, on: boolean, out: FerryEvent[]) {
    const F = FERRY, G = this.guests, b = this.bow; if (!b) { const n = this.count.bows; if (this.hushed) return; if (this.redo && this.rest <= 0) { this.redo = false; this.bow = { t: 0, chin: F.chin[this.set], slid: false, again: true }; out.push('calls'); return; } if (this.wave === null && this.rest <= 0 && n < F.bows.length && this.far >= F.bows[n] && this.far < 1 && G.length && G.every((g) => g.comes <= 0)) { this.bow = { t: 0, chin: n ? F.chin[this.set] : F.chin.first, slid: false, again: false }; this.extra = false; this.count.bows++; out.push('calls'); } return; }
    if (b.t < b.chin && b.t + dt >= b.chin) out.push('bows'); b.t += dt; const first = this.count.bows === 1 && !this.extra;
    if (!b.slid && on && b.t > b.chin + 0.3 && b.t < b.chin + F.down && this.angle > F.wets && s > 0) { b.slid = true; this.count.slid++; out.push(first ? 'slid' : 'wet'); }
    if (b.t > b.chin + F.down) { this.rest = this.extra ? F.waits3 : F.breath; if (!this.extra) this.still = 0; this.bow = null; this.redo = first && b.slid && !b.again; }
  }
  /** round three, a step: who is on, where they wander, how it lies; the angle it goes to */
  private ferry(dt: number, lever: number, s: number, on: boolean, out: FerryEvent[], way: -1 | 0 | 1): number {
    // (who stands still, or only holds his thumb: no part of the way is his on Normal, but the river goes on, DIRECT-65)
    if (Number.isNaN(this.stoodAt) || (on && way && Math.abs(s - this.stoodAt) > FERRY.steps)) { this.stoodAt = s; this.still = 0; } else this.still += dt; const stands = !this.easy && this.still > FERRY.still;
    const F = FERRY, G = this.guests; if (G.length < F.boards.length && this.far >= F.boards[G.length] && this.t > F.greets) { G.push({ s: this.place(s), v: 0, swims: 0, said: 9, grips: F.grips + F.hat, stops: F.hat + 0.4, comes: F.hat }); out.push('boards'); }
    if (on) { this.busy += (Math.abs(s - this.lastS) / dt - this.busy) * Math.min(1, dt / 2); this.lastS = s; }
    const level = this.lies; if (on || !level) this.count[level ? 'level' : 'tilted'] += dt; /* (tipped, or with one of them in the water, he swims on slowly: nobody is held for ever) */ if (on && !stands && G.length && G.every((g) => g.comes <= 0 || g.swims > 0)) this.far = Math.min(1, this.far + (dt / F.swims) * (level && G.every((g) => g.swims <= 0) ? 1 : F.drifts));
    this.gains += ((this.far - this.farWas) * F.swims / dt - this.gains) * Math.min(1, dt); this.farWas = this.far;
    // (a part of the way that is done stays done)
    if (Math.floor(this.far * this.need + 1e-6) > this.n) { this.n++; this.gentle = false; this.no = 0; out.push('part'); }
    if (this.far > this.from + F.tires.by) { this.from = this.far; this.no = 0; } else if (G.length && (this.no += dt) > F.tires.after && this.busy > F.busy) this.gentle = true;
    // (they come to see what he is looking at: so he cannot stand at one end for ever, nor hold his thumb there)
    const end = s > F.out ? 1 : s < -F.out ? -1 : 0; this.stood = end && end === this.end ? this.stood + dt : 0; this.end = end; if (this.stood > F.curious && end && this.side !== end && this.wave === null && !this.bow) { this.side = end; G.forEach((g, i) => { g.stops = F.stops + i * F.after; }); out.push('looks'); }
    this.rest = Math.max(0, this.rest - dt);
    if (this.wave === null) { if (this.hushed) { /* (she speaks) */ } else if (!this.bow && !this.redo && this.rest <= 0 && this.count.waves < F.waves.length && (this.far >= F.waves[this.count.waves] || (!this.count.waves && this.t > F.greets + F.first)) && G.length) { this.wave = F.from; this.count.waves++; this.wetted = this.extra = false; out.push('wave'); }
      else if (stands && this.count.waves && !(this.far >= (F.bows[this.count.bows] ?? 9)) && !this.bow && !this.redo && this.rest <= 0 && G.length && G.every((g) => g.comes <= 0)) { this.extra = true; if (s > F.out) { /* (the first bow one meets is the kind one, whatever called it out: the long chin, and never a heart; DIRECT-65) */ const kind = !this.count.bows; if (kind) { this.count.bows++; this.extra = false; } this.bow = { t: 0, chin: kind ? F.chin.first : F.chin[this.set], slid: false, again: !kind }; out.push('calls'); } else { this.wave = F.near3; this.wetted = false; out.push('wave'); } } }
    else { this.wave -= this.pace * dt; if (on && !this.wetted && this.wave > 60 && this.heave() < -0.6 * F.heave[this.set] && this.angle < -F.wets && s < F.out) { this.wetted = true; if (this.count.wets < F.wet || this.extra) { this.count.wets++; out.push('wet'); } } if (this.wave < -F.lifts - 2 * F.broad) { this.wave = null; this.rest = this.extra ? F.waits3 : F.breath; if (!this.extra) this.still = 0; } }
    this.bows(dt, s, on, out); const down = !!this.bow; /* (as his chin goes up they hurry to the front, to be seen with the king: whoever runs to the tail at once tips nobody into the water) */
    const huddle = this.wave !== null && this.wave > -F.lifts - 60;
    let w = lever * (G.length && G[0].comes <= 0 ? 1 : 0.35); for (const [i, g] of G.entries()) {
      g.said += dt; if (g.swims > 0) { if ((g.swims -= dt) <= 0) { g.swims = 0; const up = this.busy > F.busy ? (this.angle > 0 ? -1 : 1) : this.side, q = up * 120; g.s = Math.abs(q - s) < F.apart ? q - up * 60 : q; /* (who climbs on again does it at the high end, where he helps: if Pokey does something, and does not only stand) */ g.v = 0; g.grips = F.grips; g.comes = 0.5; } continue; }
      if (g.comes > 0) { g.comes -= dt; g.v = 0; w += (F.each[this.set] * g.s * Math.max(0, 1 - g.comes / 0.5)) / 185; continue; }
      // (each to his own place at the end they like, one behind the other; and downhill, whether he likes it or not)
      let want = down ? F.neck - 44 - i * F.close : huddle ? (i - (G.length - 1) / 2) * F.close : this.side * (F.neck - 40 - i * F.close); /* (they pass him, and never stop on his spot) */ if (on && Math.abs(want - s) < F.apart) want = s - (want > 0 ? F.apart : -F.apart); const pace = down ? 2 * F.hurry : huddle ? F.hurry : F.strolls, stroll = (g.stops -= dt) > 0 && !huddle && !down ? 0 : Math.max(-pace, Math.min(pace, (want - g.s) * 1.4)), a = this.angle, slide = (g.grips -= dt) <= 0 && !down && Math.abs(a) > F.slips * 2 ? 420 * Math.sin(a) : 0; g.v += (stroll + slide - g.v) * Math.min(1, dt * 3); g.s += g.v * dt; if (down) { const q = Math.max(F.root + 30, Math.min(F.neck - 40, g.s)); if (q !== g.s) { g.s = q; g.v = 0; } } /* (they slide with him, and hold on at his neck: nobody is lost by a bow) */
      if (g.s > F.neck - 4 || g.s < F.root + 6) { g.swims = F.floats; g.said = 0; this.count.ohs++; if (this.count.ohs < 3) this.far = Math.max(this.n / this.need, this.far - F.fetch); out.push('oh'); continue; } w += (F.each[this.set] * g.s) / 185;
    }
    if (this.far >= 1) this.go('done'); return (w + this.heave() + this.bowing()) * F.heels[this.set] * (this.gentle ? F.tires.to : 1);
  }
}
