/**
 * thornbarkRoom — S-1, THORNBARK, WHOLE (gray; W8-PITCH-2): his three rounds in one room, on the guardians' base (guardian.ts).
 *   ONE    the hedge (thornHedge.ts): bite; red eyes; back to the old roots.      TWO   it grows back behind his arm.      THREE   the thorns go for Pokey, and his arm is what keeps them off (thornLash.ts).
 *   THE END  one thorn is left, in his paw. He holds still; Pokey pulls. Nobody was struck, not once.
 * The rules are theirs; here is what they do to Pokey: how a tap is a bite, the step it takes him in, the arm that carries him off. The picture: thornbarkArt.ts. The row, the words, the hand: direct/thornHedgeHarness.ts.
 */
import type { GuardHim, GuardRound, GuardTell } from './guardian.ts';
import type { PieceHost } from './stagePiece.types.ts';
import { HEDGE, ThornHedge, type HedgeRow } from './thornHedge.ts';
import { LASH, ThornLash, type LashRow } from './thornLash.ts';
import type { Platform } from './types.ts';

export interface ThornbarkRow { hedge: HedgeRow; lash: LashRow; /** his middle (px) */ sits: number }
export const ROOM = {
  half: 22, high: 48,
  /** he is through: Thornbark looks at him so long, before anything else happens (s) */ looks: 1.7,
  /** the hedge falls to straw, and the thorns stand up over the old roots (s) */ falls: 1.1,
  /** the arm, or a thorn, carries him off: so long (s), and so high an arc (px) */ carries: 0.42, arc: 46,
  /** the end (s): the last thorn is seen; he goes to the paw; has hold of it; it comes out; it is quiet */ end: { goes: 2.6, pulls: 3.8, plop: 5.2, hums: [6.4, 7, 7.6], lasts: 9.6 },
  /** a touch shorter than this that was no hop is a bite, however it slid (s) */ slips: 0.4,
  /** he stands still by the roots so long with nothing red, and he hums two notes and breaks off (s) */ hums: 3,
} as const;
const some = (n: number) => { const q = Math.sin(n * 91.7) * 43758.5; return q - Math.floor(q); };
export interface Bit { x: number; y: number; vx: number; vy: number; t: number; r: number; w: number }
/** what is to be heard of it: read, and emptied, by `runs` */
export type Cue = 'bite' | 'no' | 'red' | 'out' | 'thud' | 'closes' | 'grows' | 'through' | 'struck' | 'lands' | 'arm' | 'stuck' | 'loose' | 'withers' | 'plop' | 'hum' | 'puff';

export class ThornbarkRoom {
  readonly it: ThornHedge; readonly lash: ThornLash;
  round = 0; t = 0;
  /** what was done and what came of it, for whoever plays it by hand */
  readonly log: Array<{ t: number; what: string }> = [];
  readonly cues: Cue[] = [];
  bits: Bit[] = [];
  /** since his last bite; since a bite the thorns did not let him take; since he was struck; since he came through (s) */
  bit = 9; no = 9; hurt = 9; came = -1;
  /** the hedge shaking (0..1), and where */
  shook = 0; at = { x: 0, y: 0 };
  /** how deep each row is seen to be */
  readonly shown: number[];
  /** the hedge falls to straw, 0 standing to 1 gone; the thorns over the roots, 0 to 1 */
  fallen = 0; risen = 0;
  /** it carries him: since when (s), from where, to where */
  carry: { t: number; x: number; y: number; to: number } | null = null;
  /** the end scene, s in it, or -1 */
  end = -1; /** notes hummed: since each (s) */ readonly notes: Array<{ t: number; i: number }> = [];
  private quiet = 0;
  private asked = 0; private early = false; /** the finger slid as it landed: if he jumps now it was a flick, and the bite never was; else it was a tap that slipped (s left to know) */ private slid = 0; private kept = 0;
  /** the touch that is on the glass: how long (s), and whether it was a tap or a hop by now. A short one that was neither has slipped as it landed: a bite too */ private touch = -1; private tapped = false; private hopped = false; private tops: Array<readonly [Platform, number, number]> | null = null; private grown = false;
  constructor(readonly row: ThornbarkRow, readonly easy: boolean) { this.it = new ThornHedge(row.hedge, easy); this.lash = new ThornLash(row.lash, easy); this.shown = this.it.depth.map(() => 0); }
  note(what: string, cue?: Cue) { this.log.push({ t: +this.t.toFixed(2), what }); if (cue) this.cues.push(cue); }

  /** a round has him, from the one before or by itself */
  enters(i: number) {
    this.round = i; this.came = -1; this.carry = null; this.asked = 0;
    if (i === 1 && this.it.round !== 2) this.it.toTwo();
    if (i === 2) { this.fallen = Math.max(this.fallen, 0.01); this.lash.again(); }
  }
  /** a lost life: the holes stay (S-1 alone) */
  again() { this.carry = null; this.asked = 0; this.early = false; if (this.round < 2) this.it.life(); else this.lash.again(); }
  gives() { if (this.round < 2) this.it.depth.fill(this.row.hedge.deep, 0, 2); else { this.lash.n = this.row.lash.hands.length + 1; this.lash.mood = 'done'; } }

  /** how far right he may go, his feet at y */
  stop(y: number): number { const R = this.row.hedge, end = R.x + R.deep * R.bite[0]; return this.round === 2 ? this.row.lash.to - ROOM.half : Math.min(this.it.stop(y, ROOM.half), end - ROOM.half); }
  begins() { this.tapped = true; /* (the same finger, that slid and was a tap after all: it has bitten) */ if (this.kept > 0) { this.kept = 0; this.early = true; return; } this.asked = HEDGE.chews + 0.1; this.early = true; }
  taps() { this.tapped = true; if (!this.early) this.asked = HEDGE.chews + 0.1; this.early = false; }
  undone() {
    if (!this.early) return; this.early = false; this.slid = 0.14; this.kept = 0.34;
  }
  private flicked() {
    this.slid = 0; this.asked = 0;
    if (this.round < 2 ? this.it.unbite() : this.lash.unbite()) { this.bits = []; this.bit = 9; this.log.pop(); }
  }
  private crumbs(x: number, y: number, n: number, back = -1) { for (let i = 0; i < n; i++) { const k = this.log.length * 11 + i; this.bits.push({ x, y: y + (some(k) - 0.5) * 34, vx: back * (60 + 190 * some(k + 0.3)), vy: -190 * some(k + 0.6) - 30, t: 0, r: 4 + 5 * some(k + 0.8), w: some(k) * 6 }); } }
  private bites(h: GuardHim) {
    const it = this.it;
    if (this.round === 2) {
      const b = this.lash.bite(h.x, h.y, h.facing); if (!b) return;
      this.asked = 0; this.bit = 0; this.at = b; this.crumbs(b.x, b.y, 9, -h.facing); this.note(`bite ${this.lash.bites} of ${this.lash.needs}`, 'bite'); return;
    }
    if (it.near(h.x, h.y, h.facing, HEDGE.steps) && it.rowsAt(h.y).every((r) => it.barred(r) || it.depth[r] >= this.row.hedge.deep)) { this.asked = 0; if (this.no > 0.2) { this.no = 0; this.shook = 0.5; this.at = { x: h.x + 40, y: h.y - 40 }; this.note('thorns: no bite', 'no'); } return; }
    const b = it.bite(h.x, h.y, h.facing); if (!b) return;
    this.asked = 0; this.bit = 0; this.shook = 1; this.at = { x: b.x, y: b.y }; this.crumbs(b.x - 6, b.y, 9); this.note(`bite ${it.bites}: row ${b.r}, ${b.d + 1} deep`, 'bite');
  }
  /** he is struck: off he goes, to `to` */
  private takes(h: GuardHim, to: number, tell: GuardTell, from: number) { const cost = tell.missed(from); this.carry = { t: 0, x: h.x, y: h.y, to }; this.hurt = 0; this.asked = 0; this.crumbs(h.x, h.y - 30, 7); this.note(`struck: ${cost}`, 'struck'); }

  /** one step. `tell`: it is a round's time (else nobody is struck, and no thorn stirs) */
  step(dt: number, h: GuardHim, tell: GuardTell | null) {
    const R = this.row, it = this.it, L = this.lash; this.t += dt; this.bit += dt; this.no += dt; this.hurt += dt; this.shook = Math.max(0, this.shook - dt * 4); this.asked = Math.max(0, this.asked - dt);
    for (const b of this.bits) { b.t += dt; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.w += b.vx * dt * 0.05; } this.bits = this.bits.filter((b) => b.t < 0.8); for (const n of this.notes) n.t += dt;
    if (this.fallen > 0) { this.fallen = Math.min(1, this.fallen + dt / ROOM.falls); this.risen = Math.min(1, this.risen + dt / ROOM.falls); }
    if (this.carry && (this.carry.t += dt) > ROOM.carries) { this.carry = null; this.cues.push('lands'); }
    if (this.end >= 0) { this.ends(dt); return; }
    this.kept = Math.max(0, this.kept - dt); if (this.slid > 0) { this.slid -= dt; if (!h.grounded && h.vy < 0) this.flicked(); }
    if (tell && this.asked > 0 && !this.carry) this.bites(h);
    if (this.round < 2) this.hedge(dt, h, tell); else if (tell) this.thorns(dt, h, tell);
    // (he stands quite still by the old roots, and nothing is red: Thornbark hums two notes of her song and breaks off; the third time it is three)
    const still = !!tell && this.round < 2 && it.mood === 'still' && h.x < R.hedge.roots[1] && Math.abs(h.vx) < 10; this.quiet = still ? this.quiet + dt : 0;
    if (still && this.quiet > ROOM.hums && this.quiet - dt <= ROOM.hums) this.hum(++this.hummed % 3 ? 2 : 3);
    this.later = this.later.filter((q) => { if ((q.in -= dt) > 0) return true; this.notes.push({ t: 0, i: q.i }); this.cues.push('hum'); return false; });
  }
  private hummed = 0; private later: Array<{ in: number; i: number }> = [];
  /** the note that is heard now, for the ear (0, 1, 2) */
  get sings(): number { return this.notes.at(-1)?.i ?? 0; }
  private hum(n: number) { for (let i = 0; i < n; i++) this.later.push({ in: i * 0.55, i }); }
  private hedge(dt: number, h: GuardHim, tell: GuardTell | null) {
    const it = this.it, R = this.row.hedge;
    // THROUGH: he looks at him, and only then does anything else happen
    if (it.through && it.mood !== 'grows') {
      if (this.came < 0) { this.came = 0; it.mood = 'still'; it.t = 0; this.grown = false; this.note('through', 'through'); tell?.got(); }
      this.came += dt; if (this.came < ROOM.looks) return;
      if (this.round === 0 && !this.grown) { this.grown = true; it.grow(); this.note('grows shut', 'grows'); } else if (this.round === 1 && !this.fallen) { this.fallen = 0.01; this.note('the thorns let go of him', 'grows'); }
      return;
    }
    if (this.fallen) return;
    const now = it.step(dt), a = it.mood === 'out' ? it.arm() : null;
    if (it.grew >= 0) { this.shook = 0.6; this.at = { x: it.face(it.grew), y: R.floor - (it.grew + 0.5) * R.bite[1] }; this.note(`closes: ${it.depth.slice(0, 6).join('')}`, 'closes'); }
    if (now === 'red') this.note('red', 'red');
    if (now === 'out') this.note(`arm ${it.arms}: ${Math.round(R.x - it.sweep().x0)} px out`, 'out');
    if (a && it.t >= HEDGE.out && it.t - dt < HEDGE.out && !it.struck) this.cues.push('thud');
    if (tell && !this.carry && it.strikes(h.x, h.y, ROOM.half, ROOM.high)) { it.hit(); this.takes(h, R.roots[1] - 34, tell, R.x + 60); }
    // (an arm that found nobody: he has got on, though nothing is won yet; no help line is due)
    if (now === 'back' && !it.struck) tell?.got(0);
  }
  private thorns(dt: number, h: GuardHim, tell: GuardTell) {
    const L = this.lash, now = L.step(dt);
    if (now === 'red') this.note('the thorns: red', 'red'); if (now === 'arm') { this.note(`his arm at ${L.at}`, 'arm'); tell.cue('arm'); } if (now === 'out') this.note('the thorn', 'out');
    if (now === 'stuck') { this.note('it hangs in his arm', 'stuck'); if (L.two !== 'there') tell.cue('stuck'); } if (now === 'loose') this.note(L.struck ? 'back with it' : 'it tears loose', 'loose');
    if (now === 'last') { this.note('only a stump is left', 'stuck'); tell.cue('last'); }
    if (now === 'withers') { this.crumbs((L.row.hands[L.n - 1] ?? L.row.from) - 40, L.row.floor - LASH.high, 12); this.note(`withers: ${L.n}`, 'withers'); tell.got(); }
    if (!this.carry && L.strikes(h.x, h.y, ROOM.half)) { L.hit(); this.takes(h, Math.min(this.row.lash.to - 30, L.at + 74), tell, L.row.from); }
  }

  /** THE END */
  begin() { this.end = 0; this.carry = null; this.note('the last thorn'); }
  /** the paw lies open on the floor here */
  get paw(): number { return this.row.sits - 196; }
  private ends(dt: number) {
    const E = ROOM.end, was = this.end; this.end += dt; const now = (at: number) => was < at && this.end >= at;
    if (now(E.plop)) { this.note('plop', 'plop'); this.crumbs(this.paw + 6, this.row.lash.floor - 30, 8); }
    E.hums.forEach((at, i) => { if (now(at)) { this.notes.push({ t: 0, i }); this.cues.push('hum'); } });
  }

  /** IT HAS HIM: the arm carries him; and in the end scene he goes by himself */
  private endX = NaN;
  places(p: { x: number; y: number; vx: number; vy: number; grounded: boolean }): boolean {
    const F = this.row.hedge.floor;
    if (this.end >= 0) {
      const E = ROOM.end, to = this.paw - 44; if (Number.isNaN(this.endX)) this.endX = p.x; const u = Math.max(0, Math.min(1, (this.end - E.goes) / (E.pulls - E.goes - 0.1)));
      // (it comes out, and he goes over backwards with it)
      const k = Math.max(0, Math.min(1, (this.end - E.plop) / 0.5)), x = this.endX + (to - this.endX) * u - 58 * (1 - (1 - k) ** 2);
      p.vx = this.end > E.goes && u < 1 ? Math.sign(to - this.endX) * 160 : 0; p.vy = 0; p.x = x; p.y = F - 34 * Math.sin(Math.PI * k); p.grounded = true; return true;
    }
    const c = this.carry; if (!c) return false;
    const u = Math.min(1, c.t / ROOM.carries); p.x = c.x + (c.to - c.x) * (1 - (1 - u) ** 1.6); p.y = c.y + (F - c.y) * u - ROOM.arc * Math.sin(Math.PI * u); p.vx = 0; p.vy = 0; p.grounded = u >= 1; return true;
  }

  /** a tap is meant for what is there to bite: he turns to it. False: nothing is */
  private turns(p: { x: number; y: number; facing: number }): boolean {
    const L = this.lash; if (this.round === 2) { const f = L.mood === 'last' || p.x > L.at - 20 ? -1 : p.facing; if (!L.near(p.x, p.y, f)) return false; p.facing = f; } else { if (!this.it.near(p.x, p.y, 1, HEDGE.steps)) return false; p.facing = 1; }
    return true;
  }
  /** what stands stops him; a bite takes him a step in; the tops of what is left under a high hole hold him */
  runs(host: PieceHost, dt: number) {
    const p = host.player, it = this.it, R = this.row.hedge;
    for (let r = 0; r < this.shown.length; r++) this.shown[r] = it.depth[r] > this.shown[r] ? it.depth[r] : Math.max(it.depth[r], this.shown[r] - dt / 0.14);
    if (!this.tops) this.tops = host.platforms.filter((q) => q.art === 'kit' && q.x >= R.x - 1 && q.x < R.x + R.deep * R.bite[0] && q.y < R.floor - 1).map((q) => [q as Platform, Math.round((R.floor - q.y) / R.bite[1]), Math.round((q.x - R.x) / R.bite[0])] as const);
    for (const [q, r, c] of this.tops) q.broken = this.round === 2 || !!this.fallen || !(it.depth[r] > c && it.depth[r - 1] <= c);
    const G = host.glass?.(); if (G?.on) { if (this.touch < 0) { this.touch = 0; this.tapped = this.hopped = false; } this.touch += dt; if (!p.grounded) this.hopped = true; }
    else if (this.touch >= 0) { if (this.touch < ROOM.slips && !this.tapped && !this.hopped && !this.carry && this.end < 0 && !(this.round < 2 && this.it.shut) && this.turns(p)) this.asked = HEDGE.chews + 0.1; this.touch = -1; }
    if (this.end >= 0) { p.facing = this.end < ROOM.end.goes ? 1 : p.x > this.paw - 44 + 8 && this.end < ROOM.end.pulls ? -1 : 1; return; }
    if (this.carry) return;
    if (this.asked > 0) this.turns(p);
    const stop = this.stop(p.y); if (p.x > stop) { p.x = Math.max(stop, p.x - 330 * dt - Math.max(0, p.vx * dt)); if (p.vx > 0) p.vx = 0; }
    // (the thorns stand over the roots now: he comes up against them, and that is all)
    const from = this.row.lash.from + 26; if (this.round === 2 && this.risen > 0.3 && p.x < from) { p.x = Math.min(from, p.x + 400 * dt); if (p.vx < 0) p.vx = 0; }
    if (this.round < 2 && this.asked > 0 && !it.near(p.x, p.y, p.facing) && it.near(p.x, p.y, p.facing, HEDGE.steps) && !it.rowsAt(p.y).every((r) => it.barred(r))) { p.x = Math.min(stop, p.x + HEDGE.walks * dt); this.asked = Math.max(this.asked, dt * 2); }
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
  get holds() { return !!this.H.carry; }
}
