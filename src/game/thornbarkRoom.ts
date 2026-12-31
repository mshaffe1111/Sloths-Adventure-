/**
 * thornbarkRoom — S-1, THORNBARK, WHOLE (W8-PITCH-2): his three rounds in one room, on the guardians' base (guardian.ts).
 *   ONE    the hedge (thornHedge.ts): bite; red eyes; back to the old roots.      TWO   his arm is the way in (thornWay.ts).      THREE   the thorns go for Pokey, and his arm is what keeps them off (thornLash.ts).
 *   THE LAST THORN is in his own paw. He holds it out and waits, and nothing happens till the thumb pulls: a tap, a flick, a step back from it, slipped or not. It is the move of the whole fight (SCOUT-W7, the lead 12-29).
 *   THE END  plop. Pokey climbs into the open paw, it closes round him, and he hums. Nobody was struck, not once.
 * The rules are theirs; here is what they do to Pokey: how a tap is a bite, the step it takes him in, the arm that carries him off. The picture: thornbarkArt.ts. The row, the words, the hand: direct/thornHedgeHarness.ts.
 */
import type { GuardHim, GuardRound, GuardTell } from './guardian.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { HEDGE, ThornHedge, type HedgeRow } from './thornHedge.ts';
import { LASH, ThornLash, type LashRow } from './thornLash.ts';
import { ThornWay } from './thornWay.ts';
import type { Platform } from './types.ts';

export interface ThornbarkRow { hedge: HedgeRow; lash: LashRow; /** his middle (px) */ sits: number }
export const ROOM = {
  half: 22, high: 48, /** ... and so far from his middle a claw or a thorn must reach to have touched him: less than he is seen to be wide, so nobody is struck whom they do not touch in the picture (px; SCOUT-W7, the lead, 12-29) */ touch: 12,
  /** he is through: Thornbark looks at him so long, before anything else happens (s) */ looks: 1.7,
  /** the heap by the roots: whole in so long (s) */ heaps: 1.2,
  /** the hedge falls to straw, and the thorns stand up over the old roots (s) */ falls: 1.1,
  /** the arm, or a thorn, carries him off: so long (s), and so high an arc (px) */ carries: 0.42, arc: 46,
  /** the last thorn: his arm comes down so long (s); he looks at Pokey, then at the thorn, and again after so long; Dot says it after so long; Pokey holds on to it so long, then it comes out */ paw: { down: 0.9, looks: 6, dot: 12, /** a thumb that never stops pulls it after so long (s) */ gives: 6, holds: 0.7, /** a pull from farther off than this counts only once he has spoken (s), and the thumb that was still biting has rested (s) */ near: 90, speaks: 2.8, rests: 0.3 },
  /** the end (s from the plop): over backwards; he walks to the paw, climbs in; it lifts him; it closes; three notes; and only then the picture stops */ end: { tumbles: 0.5, walks: 1.4, climbs: 2.4, lifts: 3, closes: 3.4, shut: 4.2, hums: [4.7, 5.3, 5.9], lasts: 7.8 },
  /** a touch shorter than this that was no hop is a bite, however it slid (s) */ slips: 0.4,
  /** a round is given him: the hole grows open, and the green turns to straw, in so long (s) */ grows: 0.25,
  /** he stands still by the roots so long with nothing red, and he hums two notes and breaks off (s) */ hums: 3, /** and longer: one eye opens and looks from him to the hedge; and then Dot says it (s) */ eye: 6, says: 12,
  /** only the stump is left, and he has not bitten it so long: Dot says it (s) */ stump: 1.4,
  /** he stands at the root in the open way so long and does not bite: Dot says it (s) */ root: 0.8,
} as const;
const WAY_OUT = 0.14;
const some = (n: number) => { const q = Math.sin(n * 91.7) * 43758.5; return q - Math.floor(q); };
export interface Bit { x: number; y: number; vx: number; vy: number; t: number; r: number; w: number }
/** what is to be heard of it: read, and emptied, by `runs` */
export type Cue = 'creaks' | 'bite' | 'no' | 'red' | 'out' | 'thud' | 'heals' | 'opens' | 'snaps' | 'pulls' | 'closes' | 'grows' | 'through' | 'struck' | 'lands' | 'arm' | 'stuck' | 'loose' | 'withers' | 'plop' | 'hum' | 'puff';

export class ThornbarkRoom {
  readonly it: ThornHedge; readonly way: ThornWay; readonly lash: ThornLash;
  round = 0; t = 0;
  /** what was done and what came of it, for whoever plays it by hand */
  readonly log: Array<{ t: number; what: string }> = [];
  readonly cues: Cue[] = [];
  bits: Bit[] = [];
  /** how far his head goes for this bite (px) */ lunge = 9;
  /** since his last bite; since a bite the thorns did not let him take; since he was struck; since he came through (s) */
  bit = 9; no = 9; hurt = 9; came = -1;
  /** the hedge shaking (0..1), and where */
  shook = 0; at = { x: 0, y: 0 };
  /** how deep each row is seen to be */
  readonly shown: number[]; /** ... and how much of its height each row's hole has by now (0..1): a given one opens from its middle, and what closes goes into it */ readonly tall: number[];
  /** the hedge falls to straw, 0 standing to 1 gone; the thorns over the roots, 0 to 1 */
  fallen = 0; risen = 0;
  /** how far the green has gone to straw as it is seen (0..1): it turns, it does not jump */ dry = 0; /** what lies bitten off by the roots, as it is seen (0..1): it grows */ heaped = 0; /** this round was given him: what opens then grows open, and nobody has bitten it (ENG-W5H's film, 12-30: the whole hole was there from one picture to the next) */ private gave = false;
  /** he is saying something: then he does not say "Run." over it (levelS1.ts) */ speaks = false;
  /** it carries him: since when (s), from where, to where */
  carry: { t: number; x: number; y: number; to: number } | null = null;
  /** the last thorn: s since his paw came down; s that Pokey has hold of it, or -1 */ pawed = 0; pull = -1; private from = 0;
  /** the end scene, s in it, or -1 */
  end = -1; /** notes hummed: since each (s) */ readonly notes: Array<{ t: number; i: number }> = [];
  private quiet = 0;
  private asked = 0; private early = false; /** the finger slid as it landed: if he jumps now it was a flick, and the bite never was; else it was a tap that slipped (s left to know) */ private slid = 0; private kept = 0;
  /** the touch that is on the glass: how long (s), and whether it was a tap or a hop by now. A short one that was neither has slipped as it landed: a bite too */ private touch = -1; private tapped = false; private hopped = false; private tops: Array<readonly [Platform, number, number]> | null = null; private grown = false;
  constructor(readonly row: ThornbarkRow, readonly easy: boolean) { this.it = new ThornHedge(row.hedge, easy); this.way = new ThornWay(row.hedge, easy); this.lash = new ThornLash(row.lash, easy); this.shown = this.it.depth.map(() => 0); this.tall = this.it.depth.map(() => 0); }
  note(what: string, cue?: Cue) { this.log.push({ t: +this.t.toFixed(2), what }); if (cue) this.cues.push(cue); }

  /** a round has him, from the one before or by itself */
  enters(i: number) {
    this.gave = false;
    this.round = i; this.came = -1; this.carry = null; this.asked = 0;
    if (i === 1) this.it.depth.fill(0);
    if (i === 2) { this.fallen = Math.max(this.fallen, 0.01); this.lash.again(); }
  }
  /** a lost life: the holes stay, and the roots he is through (S-1 alone) */
  again() { this.carry = null; this.asked = 0; this.early = false; this.owed = 0; if (this.round === 0) this.it.life(); else if (this.round === 1) { this.way.life(); this.owed = this.way.done; } else this.lash.again(); }
  /** got before the lost life, and to be counted again */ private owed = 0;
  gives() { this.gave = true; if (this.round === 0) this.it.depth.fill(this.row.hedge.deep, 0, 2); else if (this.round === 1) { this.way.done = 3; /* (the root goes as one that is bitten through does) */ this.shook = 1; this.at = { x: this.way.rootX, y: this.row.hedge.floor - 60 }; this.crumbs(this.way.rootX, this.row.hedge.floor - 40, 12); } else { this.lash.n = this.row.lash.hands.length + 1; this.lash.mood = 'done'; } }

  /** he is through this round */
  get through(): boolean { return this.round === 0 ? this.it.through && !this.it.done : this.round === 1 && this.way.through; }
  /** how far right he may go, his feet at y */
  stop(x: number, y: number): number { const R = this.row.hedge, end = R.x + R.deep * R.bite[0]; return this.round === 2 ? (this.lash.mood === 'paw' ? this.paw - 30 : this.row.lash.to - ROOM.half) : this.round === 1 ? this.way.stop(x, ROOM.half) : Math.min(this.it.stop(y, ROOM.half), end - ROOM.half); }
  begins() { this.tapped = true; /* (the same finger, that slid and was a tap after all: it has bitten) */ if (this.kept > 0) { this.kept = 0; this.early = true; return; } this.asked = HEDGE.chews + 0.1; this.early = true; }
  taps() { this.tapped = true; if (!this.early) this.asked = HEDGE.chews + 0.1; this.early = false; }
  undone() {
    if (!this.early) return; this.early = false; this.slid = 0.14; this.kept = 0.34;
  }
  private flicked() {
    this.slid = 0; this.asked = 0;
    if ((this.round === 0 ? this.it : this.round === 1 ? this.way : this.lash).unbite()) { this.bits = []; this.bit = 9; this.log.pop(); }
  }
  private crumbs(x: number, y: number, n: number, back = -1) { for (let i = 0; i < n; i++) { const k = this.log.length * 11 + i; this.bits.push({ x, y: y + (some(k) - 0.5) * 34, vx: back * (60 + 190 * some(k + 0.3)), vy: -190 * some(k + 0.6) - 30, t: 0, r: 4 + 5 * some(k + 0.8), w: some(k) * 6 }); } }
  private bites(h: GuardHim) {
    const it = this.it;
    if (this.round === 2) {
      const b = this.lash.bite(h.x, h.y, h.facing); if (!b) return;
      this.asked = 0; this.bit = 0; this.lunge = Math.max(9, Math.min(34, (b.x - h.x) * h.facing - 16)); this.at = b; this.crumbs(b.x, b.y, 9, -h.facing); this.note(`bite ${this.lash.bites} of ${this.lash.needs}`, 'bite'); return;
    }
    if (this.round === 1) {
      const w = this.way; if (!w.way && w.mood !== 'still' && h.facing > 0 && this.row.hedge.x - h.x < 60 && h.x < this.row.hedge.x) { this.pricks(h); return; }
      const b = w.bite(h.x, h.y, h.facing); if (!b) return;
      this.asked = 0; this.bit = 0; this.shook = 1; this.at = b; this.lunge = Math.max(9, Math.min(34, b.x - h.x - 26)); this.crumbs(b.x - 6, b.y, 9); this.note(b.what === 'root' ? `root ${w.done + 1}: bite ${w.bitten}` : `nibble ${w.nibbles}`, 'bite'); return;
    }
    if (it.near(h.x, h.y, h.facing, HEDGE.steps) && it.rowsAt(h.y).every((r) => it.barred(r) || it.depth[r] >= this.row.hedge.deep)) { this.pricks(h); return; }
    const b = it.bite(h.x, h.y, h.facing); if (!b) return;
    this.asked = 0; this.bit = 0; this.shook = 1; this.lunge = Math.max(9, Math.min(34, b.x - h.x - 34)); this.at = { x: b.x, y: b.y }; this.crumbs(b.x - 6, b.y, 9); this.note(`bite ${it.bites}: row ${b.r}, ${b.d + 1} deep`, 'bite');
  }
  private pricks(h: GuardHim) { this.asked = 0; if (this.no <= 0.2) return; this.no = 0; this.shook = 0.5; this.at = { x: h.x + 40, y: h.y - 40 }; this.note('thorns: no bite', 'no'); }
  /** he is struck: off he goes, to `to` */
  private takes(h: GuardHim, to: number, tell: GuardTell, from: number) { const cost = tell.missed(from); this.carry = { t: 0, x: h.x, y: h.y, to }; this.hurt = 0; this.asked = 0; this.crumbs(h.x, h.y - 30, 7); this.note(`struck: ${cost}`, 'struck'); }

  /** one step. `tell`: it is a round's time (else nobody is struck, and no thorn stirs) */
  step(dt: number, h: GuardHim, tell: GuardTell | null) {
    const R = this.row, it = this.it, L = this.lash; this.t += dt; this.bit += dt; this.no += dt; this.hurt += dt; this.shook = Math.max(0, this.shook - dt * 4); this.asked = Math.max(0, this.asked - dt);
    for (const b of this.bits) { b.t += dt; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.w += b.vx * dt * 0.05; } this.bits = this.bits.filter((b) => b.t < 0.8); for (const n of this.notes) n.t += dt;
    const dry = this.fallen > 0 ? 0.95 : this.round === 1 ? 0.3 * this.way.done : 0; this.dry = Math.min(dry, this.dry + (0.95 * dt) / ROOM.grows);
    this.heaped = Math.min(this.round === 0 ? Math.min(1, this.it.bites / 14) : 1, this.heaped + dt / ROOM.heaps);
    if (this.fallen > 0) { this.fallen = Math.min(1, this.fallen + dt / ROOM.falls); this.risen = Math.min(1, this.risen + dt / ROOM.falls); }
    if (this.carry && (this.carry.t += dt) > ROOM.carries) { this.carry = null; this.cues.push('lands'); }
    if (this.end >= 0) { this.ends(dt); return; }
    this.kept = Math.max(0, this.kept - dt); if (this.slid > 0) { this.slid -= dt; if (!h.grounded && h.vy < 0) this.flicked(); }
    if (this.lash.mood === 'paw') { this.waits(dt, h, tell); return; }
    if (tell && this.asked > 0 && !this.carry) this.bites(h);
    if (tell && this.owed) { tell.got(this.owed); this.owed = 0; }
    if (this.through) this.looks(dt, tell); else if (this.round === 0) this.hedge(dt, h, tell); else if (this.round === 1) { if (tell) this.arms(dt, h, tell); } else if (tell) this.thorns(dt, h, tell);
    // (he stands quite still by the old roots, and nothing is red: Thornbark hums two notes of her song and breaks off; the third time it is three)
    const still = !!tell && (this.round === 0 ? it.mood === 'still' : this.round === 1 && this.way.mood === 'still') && h.x < R.hedge.roots[1] && Math.abs(h.vx) < 10; this.quiet = still ? this.quiet + dt : 0;
    if (this.round === 0 && this.quiet > ROOM.says && this.quiet - dt <= ROOM.says) tell?.cue('hedge');
    if (still && this.quiet > ROOM.hums && this.quiet - dt <= ROOM.hums) this.hum(++this.hummed % 3 ? 2 : 3);
    this.later = this.later.filter((q) => { if ((q.in -= dt) > 0) return true; this.notes.push({ t: 0, i: q.i }); this.cues.push('hum'); return false; });
  }
  private hummed = 0; private later: Array<{ in: number; i: number }> = [];
  /** the note that is heard now, for the ear (0, 1, 2) */
  get sings(): number { return this.notes.at(-1)?.i ?? 0; }
  private hum(n: number) { for (let i = 0; i < n; i++) this.later.push({ in: i * 0.55, i }); }
  /** THROUGH: he looks at him, and only then does anything else happen */
  private looks(dt: number, tell: GuardTell | null) {
    if (this.came < 0) { this.came = 0; this.note('through', 'through'); tell?.got(this.round === 0 ? 1 : this.way.done); }
    this.came += dt; if (this.came < ROOM.looks) return;
    if (this.round === 0) { this.came = -1; this.it.grow(); this.note('grows shut', 'grows'); } else if (!this.fallen) { this.fallen = 0.01; this.note('the thorns let go of him', 'grows'); }
  }
  private waited = 0;
  /** nobody has understood yet: how long he has stood by the roots with nothing red (s) */ get stands(): number { return this.round < 2 ? this.quiet : 0; }
  /** ROUND TWO: his arm is the way in */
  private arms(dt: number, h: GuardHim, tell: GuardTell) {
    const w = this.way, now = w.step(dt);
    // (in the open way, at the root, and he does not bite)
    this.waited = w.way && !w.bitten && h.x > this.stop(h.x, h.y) - 24 && h.x > this.row.hedge.x ? this.waited + dt : 0; if (this.waited > ROOM.root && this.waited - dt <= ROOM.root) tell.cue('root');
    if (now === 'heals') this.cues.push('heals'); if (now === 'red') this.note('red', 'red'); if (now === 'out') this.note(`arm ${w.arms}`, 'out'); if (now === 'shuts') this.note('it closes', 'closes');
    if (w.mood === 'out' && w.t >= WAY_OUT && w.t - dt < WAY_OUT && !w.struck) this.cues.push('thud');
    if (now === 'back') { this.note(w.struck ? 'back with it: no way' : 'the way is open', w.struck ? 'closes' : 'opens'); }
    if (now === 'snaps') { this.shook = 1; this.at = { x: w.rootX, y: this.row.hedge.floor - 60 }; this.crumbs(w.rootX, this.row.hedge.floor - 40, 12); this.note(`root ${w.done} snaps`, 'snaps'); tell.got(); }
    if (!this.carry && w.strikes(h.x, h.y, ROOM.touch, ROOM.high)) { w.hit(); this.takes(h, this.row.hedge.roots[1] - 34, tell, this.row.hedge.x + 60); }
  }
  private hedge(dt: number, h: GuardHim, tell: GuardTell | null) {
    const it = this.it, R = this.row.hedge;
    const now = it.step(dt), a = it.mood === 'out' ? it.arm() : null;
    if (it.grew >= 0) { this.shook = 0.6; this.at = { x: it.face(it.grew), y: R.floor - (it.grew + 0.5) * R.bite[1] }; this.note(`closes: ${it.depth.slice(0, 6).join('')}`, 'closes'); }
    if (now === 'red') this.note('red', 'red');
    if (now === 'out') this.note(`arm ${it.arms}: ${Math.round(R.x - it.sweep().x0)} px out`, 'out');
    if (a && it.t >= HEDGE.out && it.t - dt < HEDGE.out && !it.struck) this.cues.push('thud');
    if (tell && !this.carry && it.strikes(h.x, h.y, ROOM.touch, ROOM.high)) { it.hit(); this.takes(h, R.roots[1] - 34, tell, R.x + 60); }
    // (an arm that found nobody: he has got on, though nothing is won yet; no help line is due)
    if (now === 'back' && !it.struck) tell?.got(0);
  }
  private thorns(dt: number, h: GuardHim, tell: GuardTell) {
    const L = this.lash, now = L.step(dt);
    if (now === 'red') this.note('the thorns: red', 'red'); if (now === 'arm') { this.note(`his arm at ${L.at}`, 'arm'); tell.cue('arm'); } if (now === 'out') this.note('the thorn', 'out');
    if (now === 'stuck') { this.note('it hangs in his arm', 'stuck'); if (L.two !== 'there') tell.cue('stuck'); } if (now === 'loose') this.note(L.struck ? 'back with it' : 'it tears loose', 'loose');
    if (now === 'creaks') this.note('it creaks: it will tear loose', 'creaks'); if (now === 'last') { this.note('only a stump is left', 'stuck'); }
    // (Dot says it to who does not bite; who does would still have it on the glass when the paw comes down)
    if (L.mood === 'last' && !L.bites && L.t > ROOM.stump && L.t - dt <= ROOM.stump) tell.cue('last'); if (L.mood === 'last' && Math.floor((L.t - dt) / 8) !== Math.floor(L.t / 8)) tell.got(0);
    if (now === 'withers') { this.crumbs((L.row.hands[L.n - 1] ?? L.row.from) - 40, L.row.floor - LASH.high, 12); this.note(`withers: ${L.n}`, 'withers'); tell.got(); }
    if (!this.carry && L.strikes(h.x, h.y, ROOM.touch)) { L.hit(); this.takes(h, Math.min(this.row.lash.to - 30, L.at + 84), tell, L.row.from); }
  }

  /** THE LAST THORN: his paw is open, and nothing happens till the thumb pulls. Any way it does it counts */
  private waits(dt: number, h: GuardHim, tell: GuardTell | null) {
    const P = ROOM.paw, was = this.pawed; this.pawed += dt;
    if (this.goes > 0) { if ((this.goes -= dt) <= 0) this.pull = 0; return; }
    if (this.pull >= 0) { this.pull += dt; if (this.pull >= P.holds) { this.lash.mood = 'done'; tell?.got(); } return; }
    if (!tell) return; if (was === 0) { this.note('the last thorn, in his paw', 'arm'); tell.hush(); tell.cue('paw'); this.asked = 0; this.idle = 0; this.rested = false; } if (was < P.dot && this.pawed >= P.dot) tell.cue('pull');
    // (he may take all the time there is: no help line that speaks of something else)
    if (Math.floor(was / 8) !== Math.floor(this.pawed / 8)) tell.got(0);
    // (his thumb was still at the stump: that is no pull. Near the paw every touch is one; from farther off once he has spoken and the thumb has rested, and in any case once Dot has)
    this.idle = this.asked > 0 ? 0 : this.idle + dt; if (this.idle > P.rests) this.rested = true; if (this.pawed < P.down || !(Math.abs(this.paw - h.x) < P.near || (this.pawed > P.speaks && (this.rested || this.pawed > P.gives)))) { this.asked = 0; return; }
    const away = h.pushes < 0 && h.x > this.paw - 78; if (this.asked > 0 || (!h.grounded && h.vy < 0) || away) { this.asked = 0; this.from = h.x; this.walk = this.goes = 0.02 + Math.abs(this.paw - 44 - h.x) / 230; this.note(`he pulls, from ${Math.round(this.paw - h.x)} px off`, 'pulls'); }
  }
  private idle = 0; private rested = false;
  /** so long he walks to it first (s), and what is left of that */ private walk = 0; private goes = 0;
  /** he goes to it, or has hold of it */
  get pulling(): boolean { return this.lash.mood === 'paw' && (this.pull >= 0 || this.goes > 0); }
  /** THE END: it is out */
  begin() { this.end = 0; this.carry = null; this.note('plop', 'plop'); this.crumbs(this.paw + 6, this.row.lash.floor - 30, 8); }
  /** the paw lies open on the floor here */
  get paw(): number { return this.row.sits - 196; }
  /** the middle of his hand now, how far it is down (0..1) and how far closed (0..1) */
  get hand(): { x: number; y: number; down: number; shut: number } {
    const E = ROOM.end, F = this.row.lash.floor, u = this.end < 0 ? 0 : Math.max(0, Math.min(1, (this.end - E.lifts) / 1.1)), e = u * u * (3 - 2 * u); const down = this.end >= 0 ? 1 : Math.min(1, this.pawed / ROOM.paw.down);
    return { x: this.paw + 34 + 26 * e, y: F - 26 - 74 * e, down, shut: this.end < 0 ? 0 : Math.max(0, Math.min(1, (this.end - E.closes) / (E.shut - E.closes))) };
  }
  /** whom he looks at: Pokey, and then the thorn, and after a while again */
  get looksAtThorn(): boolean { const t = this.pawed % ROOM.paw.looks; return this.lash.mood === 'paw' && !this.pulling && t > 1.5 && t < 3.2; }
  private ends(dt: number) {
    const E = ROOM.end, was = this.end; this.end += dt; const now = (at: number) => was < at && this.end >= at;
    if (now(E.shut)) this.cues.push('closes');
    E.hums.forEach((at, i) => { if (now(at)) { this.notes.push({ t: 0, i }); this.cues.push('hum'); } });
  }

  /** IT HAS HIM: the arm carries him; and in the end scene he goes by himself */
  places(p: { x: number; y: number; vx: number; vy: number; grounded: boolean }): boolean {
    const F = this.row.hedge.floor, to = this.paw - 44;
    if (this.end >= 0) {
      const E = ROOM.end, e = this.end, part = (a: number, b: number) => Math.max(0, Math.min(1, (e - a) / (b - a))), k = part(0, E.tumbles), w = part(E.walks, E.climbs), c = part(E.climbs, E.lifts - 0.08), H = this.hand; p.vy = 0; p.vx = w > 0 && w < 1 ? 130 : 0; p.grounded = true;
      if (c >= 1) { p.x = H.x - 4; p.y = H.y + 2; } else if (c > 0) { p.x = this.paw - 24 + (H.x - 4 - this.paw + 24) * c; p.y = F + (H.y + 2 - F) * c - 26 * Math.sin(Math.PI * c); } else { p.x = to - 58 * (1 - (1 - k) ** 2) + (58 + 20) * w; p.y = F - 34 * Math.sin(Math.PI * k); }
      return true;
    }
    if (this.pulling) { const u = this.goes > 0 ? 1 - this.goes / this.walk : 1; p.vx = u < 1 ? Math.sign(to - this.from) * 200 : 0; p.vy = 0; p.x = this.from + (to - this.from) * u; p.y = F; p.grounded = true; return true; }
    const c = this.carry; if (!c) return false;
    const u = Math.min(1, c.t / ROOM.carries); p.x = c.x + (c.to - c.x) * (1 - (1 - u) ** 1.6); p.y = c.y + (F - c.y) * u - ROOM.arc * Math.sin(Math.PI * u); p.vx = 0; p.vy = 0; p.grounded = u >= 1; return true;
  }

  /** a tap is meant for what is there to bite: he turns to it. False: nothing is */
  private turns(p: { x: number; y: number; facing: number }): boolean {
    const L = this.lash; if (this.round === 2) { if (L.mood === 'paw') return true; const f = L.mood === 'last' || p.x > L.at - 20 ? -1 : p.facing; if (!L.near(p.x, p.y, f)) { if (!L.toward(p.x, p.y)) return false; p.facing = -1; return true; } p.facing = f; return true; }
    if (this.round === 1 ? !this.way.near(p.x, p.y, 1) : !this.it.near(p.x, p.y, 1, HEDGE.steps)) return false; p.facing = 1; return true;
  }
  /** what stands stops him; a bite takes him a step in; the tops of what is left under a high hole hold him */
  runs(host: PieceHost, dt: number) {
    const p = host.player, it = this.it, R = this.row.hedge;
    for (let r = 0; r < this.shown.length; r++) { const d = this.round === 1 ? this.way.depth(r) : it.depth[r]; this.shown[r] = d > this.shown[r] ? (this.gave ? Math.min(d, this.shown[r] + (dt * R.deep) / ROOM.grows) : d) : Math.max(d, this.shown[r] - dt / (this.round === 1 ? 0.07 : 0.14)); this.tall[r] = d <= 0 ? Math.min(this.tall[r], this.shown[r] / 0.9) : this.gave ? Math.min(1, this.tall[r] + dt / ROOM.grows) : 1; }
    if (!this.tops) this.tops = host.platforms.filter((q) => q.art === 'kit' && q.x >= R.x - 1 && q.x < R.x + R.deep * R.bite[0] && q.y < R.floor - 1).map((q) => [q as Platform, Math.round((R.floor - q.y) / R.bite[1]), Math.round((q.x - R.x) / R.bite[0])] as const);
    for (const [q, r, c] of this.tops) q.broken = this.round > 0 || !(it.depth[r] > c && it.depth[r - 1] <= c);
    const G = host.glass?.(); if (G?.on) { if (this.touch < 0) { this.touch = 0; this.tapped = this.hopped = false; } this.touch += dt; if (!p.grounded) this.hopped = true; }
    else if (this.touch >= 0) { if (this.touch < ROOM.slips && !this.tapped && !this.hopped && !this.carry && this.end < 0 && !(this.round === 0 && this.it.shut) && this.turns(p)) this.asked = HEDGE.chews + 0.1; this.touch = -1; }
    if (this.end >= 0 || this.pulling) { p.facing = 1; return; }
    if (this.carry) return;
    if (this.asked > 0) this.turns(p);
    const stop = this.stop(p.x, p.y); if (p.x > stop) { p.x = Math.max(stop, p.x - (this.round === 1 ? 420 : 330) * dt - Math.max(0, p.vx * dt)); if (p.vx > 0) p.vx = 0; }
    // (the thorns stand over the roots now: he comes up against them, and that is all)
    const from = this.row.lash.from + 26; if (this.round === 2 && this.risen > 0.3 && p.x < from) { p.x = Math.min(from, p.x + 400 * dt); if (p.vx < 0) p.vx = 0; }
    // (a tap under the arm, a step too far off: he takes it himself)
    if (this.round === 2 && this.asked > 0 && this.lash.toward(p.x, p.y)) { p.facing = -1; p.x -= HEDGE.walks * dt; this.asked = Math.max(this.asked, dt * 2); }
    if (this.round === 0 && this.asked > 0 && !it.near(p.x, p.y, p.facing) && it.near(p.x, p.y, p.facing, HEDGE.steps) && !it.rowsAt(p.y).every((r) => it.barred(r))) { p.x = Math.min(stop, p.x + HEDGE.walks * dt); this.asked = Math.max(this.asked, dt * 2); }
  }
}
/** one of his three rounds, in the one room */
export class ThornbarkRound implements GuardRound {
  private begun = false;
  constructor(readonly i: number, readonly H: ThornbarkRoom) {}
  private enters() { if (this.begun) return; this.begun = true; this.H.enters(this.i); }
  again() { this.enters(); this.H.again(); }
  given() { this.H.gives(); }
  tap() { this.H.taps(); }
  tapBegins() { this.H.begins(); }
  tapUndone() { this.H.undone(); }
  step(dt: number, him: GuardHim, tell: GuardTell) { this.enters(); this.H.step(dt, him, tell); }
  rests(dt: number, him: GuardHim) { this.enters(); this.H.step(dt, him, null); }
  places(p: { x: number; y: number; vx: number; vy: number; grounded: boolean }) { return this.H.places(p); }
  get holds() { return !!this.H.carry || this.H.pulling; }
  /** round two's help says "Run in!": only while there is a way in, or as his eyes go red for the next */
  get helpWaits() { return this.i === 1 && !this.H.way.way && !(this.H.way.mood === 'red' && this.H.way.t < 0.5); }
}
