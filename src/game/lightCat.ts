/**
 * lightCat — HE'S A CAT (3-10 anew; W8-PITCH-2's page, the lead 12-26; ENG-W6HERD): the most frightening one in the dark goes for a spot of light, and he can't help it. The rule alone, no picture, on the guardians'
 * base (guardian.ts). ONE THROW, one length, the way he faces: a tap. Where the light comes to rest, there the cat lands.
 *   ONE. Throw it away from you: he pounces on nothing, and gets up more slowly each time. Hold it too long and he looks at YOU.
 *   TWO. Now it matters where it lies: a dark mushroom wakes under his weight. Throw the light on to it, over his head if need be.
 *   THREE. The last mushroom is behind him, and he is tired: whatever he sees leave, he bats back. So he must not see it. Stand still, and he washes; then throw.
 * A heart goes only where he lands. He himself is soft.
 * WHO RUNS AFTER THE LIGHT, as every child does, is under the paw each time. It makes him slower and never kills him: after the second time in a round the cat knows him, and draws his claws in; and in round one every
 * second of those counts as a pounce like any other.
 */
import type { GuardHim, GuardRound, GuardTell } from './guardian.ts';

export const CAT = {
  /** the throw: across, up, and what pulls it down (px/s, px/s²); from his hands so high (px); and how it runs out */
  throw: { vx: 440, vy: 540, g: 1500, from: 48, bounce: 0.34, keeps: 0.5, rolls: 700, home: 0.75 },
  /** so near his landing is on Pokey (px) */ lands: 78, /** so near he takes the light up again (px) */ takes: 26,
  /** a mushroom: half its cap, how high, half its stem (px) */ cap: { half: 78, high: 92, stem: 14 },
  /** the way he leaps: so long, and so much longer for the way (s, s/px) */ leap: { least: 0.4, per: 1 / 1500 },
  /** he stays about so far from Pokey (px), and goes there so fast (px/s) */ keeps: { near: 210, far: 330, walks: 130, /** with the light under his nose he goes back first, crouched, till it is so far off (px), so fast (px/s) */ room: 215, backs: 230 },
  /** the light lies there untouched so long, and he sends it over (s) */ waits: 6,
  /** so often under his paw in one round, and from then on it costs nothing */ knows: 2,
  /** lying flat, his paw comes down on the last of it (s) */ pat: 2.7,
  normal: { wiggle: 1.2, first: 1.7, under: 0.5, puzzled: 1.1, slower: 0.35, /** he looks at who holds the light, after so long; and for so long (s) */ holds: 4.5, eyes: 2, washes: 1.8, looks: 0.9, still: 1.1, aim: 40, helped: 160 },
  easy: { wiggle: 2, first: 2.2, under: 0.5, puzzled: 1.1, slower: 0.35, holds: 7, eyes: 2.4, washes: 2.8, looks: 0.7, still: 0.6, aim: 110, helped: 300 },
} as const;
type Num = (typeof CAT)['normal' | 'easy'];
export interface CatRow { x0: number; x1: number; floor: number; /** where the light lies as he comes in */ light: number; cat: number; /** the three mushrooms, left to right; the last is round three's */ caps: readonly [number, number, number]; /** where he lies before the last one */ guards: number }
export type CatMode = 'sits' | 'walks' | 'watches' | 'wiggles' | 'leaps' | 'puzzled' | 'washes' | 'bats' | 'down' | 'flat';
export interface Bead { mode: 'lies' | 'held' | 'flies' | 'rests' | 'under' | 'home' | 'last'; x: number; /** over the floor (px) */ h: number; vx: number; vy: number; t: number; /** on this mushroom */ on: number | null; from: number }

/** the hall as it is, one for all three rounds: him, the light, the mushrooms */
export class CatHall {
  mode: CatMode = 'sits'; t = 0; x: number; h = 0; d: 1 | -1 = -1; readonly bead: Bead; lit = [false, false, false]; /** how far the mushrooms are up (0..1): from round two on */ up = 0; round = 0;
  /** where he will land */ to = 0; /** and on which mushroom */ onto: number | null = null; from = { x: 0, h: 0 }; long = 1; secs = 1.2; pounces = 0;
  /** what he looks at (px) */ eyes = { x: 0, h: 0 }; /** he has him under his paw, since (s) */ flat = 9; /** Pokey holds the light, since; is calm, since: he stands, and no thumb taps (s) */ held = 0; still = 0; tries = [0, 0, 0]; thrown = 0; /** the throw went to that one */ meant: number | null = null; private seen = false; /** he has batted it back */ bats = 0; /** Pokey under his paw, this round */ under = 0;
  /** a thumb has tapped, this step */ tapped = false;
  readonly log: string[] = [];
  constructor(readonly R: CatRow, readonly n: Num, readonly easy: boolean) { this.x = R.cat; this.bead = { mode: 'lies', x: R.light, h: 10, vx: 0, vy: 0, t: 0, on: null, from: 0 }; }
  /** as round i begins, or begins again */
  sets(i: number, back: boolean) {
    this.round = i; if (!back) this.under = 0; this.held = 0; this.still = 0; this.seen = false; this.meant = null;
    // (from round to round the hall goes on as it is: he may still be up on a mushroom)
    if (back || i === 0) { this.flat = 9; this.to2('sits'); this.h = 0; this.x = i === 2 ? this.R.guards : i === 1 ? this.R.caps[0] + 240 : this.R.cat; this.lit = [i > 1, i > 1, false]; this.pounces = 0; this.bead.on = null; this.bead.mode = i ? 'held' : 'lies'; this.bead.x = this.R.light; this.bead.h = 10; this.d = -1; if (i) this.up = 1; }
  }
  private to2(m: CatMode) { this.mode = m; this.t = 0; }
  /** the mushroom this round is about: the unlit ones it may be */
  wants(i: number) { return this.up > 0.5 && !this.lit[i] && (this.round === 2 ? i === 2 : this.round === 1 && i < 2); }
  /** so far beside it a throw still finds it (px). In round three it is not a matter of where, but of when: from anywhere before him */
  aims(i: number) { return this.round === 2 || this.tries[i] >= 2 ? this.n.helped : this.n.aim; }
  /** where a throw from x, that way, comes down at the height of a cap */
  static reach(): number { const T = CAT.throw, k = T.vy; return T.vx * ((k + Math.sqrt(k * k - 2 * T.g * (CAT.cap.high - T.from))) / T.g); }
  throws(p: GuardHim) {
    const b = this.bead, T = CAT.throw; if (b.mode !== 'held') return; const d = p.facing < 0 ? -1 : 1;
    Object.assign(b, { mode: 'flies', x: p.x + d * 18, h: T.from, vx: d * T.vx, vy: T.vy, t: 0, on: null }); this.thrown++; this.held = 0; this.seen = false; this.meant = null; this.log.push('throw');
    // (a little of the aiming is done for him; more on Easy; and after two that went beside the same one, nearly all of it)
    const at = b.x + d * CatHall.reach(); let best = Infinity; this.R.caps.forEach((c, i) => { if (!this.wants(i) || (c - p.x) * d < 60) return; const off = Math.abs(c - at); if (off < CAT.cap.half + this.aims(i) && off < best) { best = off; this.meant = i; } });
    if (this.meant !== null) { const c = this.R.caps[this.meant], off = Math.max(-CAT.cap.half * 0.5, Math.min(CAT.cap.half * 0.5, at - c)); b.vx = (d * T.vx * Math.abs(c + off - b.x)) / CatHall.reach(); }
    // (in round three he bats back what he sees leave)
    if (this.round === 2) this.seen = this.mode !== 'washes'; if (this.mode !== 'leaps' && this.mode !== 'puzzled' && !(this.round === 2 && this.mode === 'washes')) this.to2('watches');
  }
  private flies(dt: number) {
    const b = this.bead, T = CAT.throw, was = b.h, x = b.x; b.t += dt; b.vy -= T.g * dt; b.h += b.vy * dt; b.x += b.vx * dt;
    if (b.x < this.R.x0 + 14 || b.x > this.R.x1 - 14) { b.x = Math.max(this.R.x0 + 14, Math.min(this.R.x1 - 14, b.x)); b.vx *= -0.5; }
    // (over his head, and he has seen it: his paw goes up)
    if (this.seen && this.mode === 'watches' && Math.abs(b.x - this.x) < 70 && b.h < 190) { this.seen = false; this.bats++; b.vx = -Math.sign(b.vx) * 330; b.vy = 170; b.h = Math.min(b.h, 100); this.meant = null; this.to2('bats'); this.log.push('bats'); return; }
    if (this.up > 0.5) for (let i = 0; i < 3; i++) {
      const c = this.R.caps[i], C = CAT.cap; if (b.vy < 0 && was >= C.high && b.h < C.high && Math.abs(b.x - c) < C.half + 6) { Object.assign(b, { mode: 'rests', h: C.high + 8, vx: 0, vy: 0, t: 0, on: i, x: Math.max(c - C.half + 12, Math.min(c + C.half - 12, b.x)) }); return; }
      if (b.h < C.high - 14 && (x - c) * (b.x - c) <= 0 && x !== c && this.wants(i)) { b.x = c + Math.sign(x - c) * (C.stem + 8); b.vx *= -0.2; }
    }
    if (b.h <= 10) { b.h = 10; if (b.vy < -120) { b.vy *= -T.bounce; b.vx *= T.keeps; } else { b.vy = 0; const s = Math.max(0, Math.abs(b.vx) - T.rolls * dt); b.vx = Math.sign(b.vx) * s; if (s < 6) { Object.assign(b, { mode: 'rests', vx: 0, t: 0, on: null }); } } }
  }
  /** one step of all that is there. `plays`: it is a round's time (else nobody is pounced on) */
  step(dt: number, p: GuardHim, tell: GuardTell | null) {
    const b = this.bead, n = this.n, R = this.R, C = CAT; this.t += dt; this.flat += dt; if (this.round > 0) this.up = Math.min(1, this.up + dt / 0.9);
    const moves = Math.abs(p.vx) > 25 || !p.grounded; this.still = moves || this.tapped ? 0 : this.still + dt; this.tapped = false;
    // THE LIGHT
    if (b.mode === 'lies') { /* (nobody takes it up: he can't bear that, and pats it over to him) */ if (tell && (b.t += dt) > C.waits) { Object.assign(b, { mode: 'home', from: b.x, vy: 10, t: 0 }); this.to2('bats'); this.log.push('over to you'); } /* (from his first step on, the round open or not: who ran off at once ran past it, and there was no light) */ if (Math.abs(p.x - b.x) < C.takes + 8) { const d = p.vx < 0 ? -1 : 1; Object.assign(b, { mode: 'flies', vx: d * 330, vy: 150, t: 0 }); this.to2('watches'); this.log.push('bump'); tell?.cue('bump'); } }
    else if (b.mode === 'held') { b.x = p.x + p.facing * 20; b.h = C.throw.from; this.held += dt; }
    else if (b.mode === 'flies') this.flies(dt);
    // (where it lies it is the cat's, till it rolls home: whoever fetched it back each time had a cat who began again each time, and no round ever ended)
    else if (b.mode === 'rests') b.t += dt;
    else if (b.mode === 'home') { b.t += dt; const u = Math.min(1, b.t / C.throw.home), e = u * u * (3 - 2 * u); b.x = b.from + (p.x - b.from) * e; b.h = Math.max(10, b.vy * (1 - u) + 10 * u + 26 * Math.abs(Math.sin(u * 9)) * (1 - u) + (C.throw.from - 10) * Math.max(0, u * 5 - 4)); if (u >= 1) { b.mode = 'held'; this.held = 0; this.log.push('home'); tell?.cue('home'); } }
    // HIM
    const looks = b.mode === 'under' ? { x: this.x + this.d * 60, h: 0 } : { x: b.x, h: b.h }; this.eyes.x += (looks.x - this.eyes.x) * Math.min(1, dt * 14); this.eyes.h += (looks.h - this.eyes.h) * Math.min(1, dt * 14);
    const face = (x: number) => { if (Math.abs(x - this.x) > 24) this.d = x < this.x ? -1 : 1; };
    switch (this.mode) {
      case 'sits': case 'walks': {
        if (!tell && b.mode === 'held') break; face(b.mode === 'lies' ? b.x : p.x); if (b.mode === 'rests') { this.to2('watches'); break; }
        if (this.round === 2) { const g = R.guards - this.x; if (Math.abs(g) > 8) { this.mode = 'walks'; this.d = g < 0 ? -1 : 1; this.x += Math.sign(g) * Math.min(Math.abs(g), C.keeps.walks * dt); } else { this.mode = 'sits'; this.d = -1; if (b.mode === 'held' && this.still > n.still && this.t > n.looks) this.to2('washes'); } break; }
        const far = Math.abs(p.x - this.x), way = Math.sign(p.x - this.x); if (far > C.keeps.far + (this.mode === 'walks' ? -50 : 60)) { this.mode = 'walks'; this.x += way * C.keeps.walks * dt; } else if (far < C.keeps.near - (this.mode === 'walks' ? 0 : 60) && this.x > R.x0 + 100 && this.x < R.x1 - 100) { /* (not over him: a few steps back, his eyes on him) */ this.mode = 'walks'; this.x -= (way || 1) * C.keeps.walks * dt; } else { if (this.mode === 'walks') this.to2('sits'); }
        // (who keeps the light is what he looks at)
        if (tell && b.mode === 'held' && this.held > n.holds) this.wiggles(p.x, null, n.eyes); break;
      }
      case 'washes': if (moves || (b.mode === 'held' && this.t > n.washes)) { this.to2('sits'); if (moves) this.t = n.looks - 0.35; } else if (b.mode === 'rests' || (b.mode === 'flies' && b.t > 0.75)) this.to2('watches'); break;
      case 'bats': if (this.t > 0.45) this.to2('watches'); break;
      case 'watches': face(b.x); if (b.mode === 'rests' && this.t > 0.2) this.wiggles(b.x, b.on, this.pounces ? n.wiggle : n.first); else if (b.mode === 'held' || b.mode === 'lies') this.to2('sits'); break;
      case 'wiggles': {
        face(this.to); const has = b.mode === 'held'; if (b.mode === 'flies') { this.to2('watches'); break; }
        // (he has taken it up again under his eyes: then it is he)
        if (has) { this.to = p.x; this.onto = null; }
        if (this.t < this.secs * 0.62 && Math.abs(this.to - this.x) < C.keeps.room) this.x = Math.max(R.x0 + 90, Math.min(R.x1 - 90, this.x - this.d * C.keeps.backs * dt));
        if (this.t >= this.secs) { if (has && this.easy) { this.to2('sits'); this.held = 0; this.log.push('sighs'); break; } this.from = { x: this.x, h: this.h }; this.long = C.leap.least + Math.abs(this.to - this.x) * C.leap.per; this.to2('leaps'); this.log.push('leap'); }
        break;
      }
      case 'leaps': {
        const u = Math.min(1, this.t / this.long), at = this.onto === null ? 0 : C.cap.high, end = this.to - this.d * (this.onto === null ? 34 : 0); this.x = this.from.x + (Math.max(R.x0 + 60, Math.min(R.x1 - 60, end)) - this.from.x) * u; this.h = this.from.h + (at - this.from.h) * u + (110 + 0.12 * Math.abs(this.to - this.from.x)) * 4 * u * (1 - u);
        if (u >= 1) this.lands(p, tell); break;
      }
      case 'puzzled': {
        if (b.mode === 'under' && this.lit[2]) { b.mode = 'last'; b.h = -99; }
        if (b.mode === 'under' && this.t > n.under) { Object.assign(b, { mode: 'home', x: this.x + this.d * 40, from: this.x + this.d * 40, vy: this.h + 20, h: this.h + 10, t: 0 }); this.log.push('pops'); }
        if (this.t > n.puzzled + n.slower * Math.min(4, this.pounces)) { if (this.h > 0) { this.from = { x: this.x, h: this.h }; this.to2('down'); this.d = this.x > (R.x0 + R.x1) / 2 || this.round === 1 && this.x > R.caps[1] - 40 ? -1 : 1; } else this.to2('sits'); }
        break;
      }
      case 'down': { const u = Math.min(1, this.t / 0.45); this.x = this.from.x + this.d * (this.lit[2] ? 40 : 150) * u; this.h = this.from.h * (1 - u * u); if (u >= 1) { this.h = 0; this.to2(this.lit[2] ? 'flat' : 'sits'); if (this.lit[2]) this.d = -1; } break; }
      // (the last crumb of light rolls by: he would not, he really would not. *Pat*)
      case 'flat': { b.mode = 'last'; const u = Math.max(0, Math.min(1, (this.t - 0.5) / 1.5)), e = 1 - (1 - u) ** 2; b.x = this.x - 230 + 105 * e; b.h = this.t < 0.5 ? -99 : 8; if (this.t >= CAT.pat && this.t - dt < CAT.pat) this.log.push('pat'); break; }
      default:
    }
  }
  private wiggles(x: number, on: number | null, secs: number) { this.to = x; this.onto = on; this.secs = secs; this.to2('wiggles'); }
  private lands(p: GuardHim, tell: GuardTell | null) {
    const b = this.bead, on = this.onto, hit = on === null && Math.abs(p.x - this.to) < CAT.lands && p.y > this.R.floor - 90; this.h = on === null ? 0 : CAT.cap.high; this.pounces++; this.to2('puzzled'); this.log.push(hit ? 'hit' : on === null ? 'nothing' : `cap ${on}`);
    if (b.mode === 'rests' && Math.abs(b.x - this.to) < 60) b.mode = 'under'; else if (b.mode === 'held' && hit) b.mode = 'under';
    // (the very first, before he has thrown it once: nothing can go. Under the paw he may be)
    if (hit) {
      this.flat = 0; if (this.thrown) {
        const soft = ++this.under > CAT.knows; tell?.missed(this.x, soft); if (soft) tell?.cue('soft'); this.beside(); this.log.push(soft ? 'soft' : 'claws');
        if (!(soft && this.round === 0 && (this.under - CAT.knows) % 2 === 0)) return;
      }
    }
    if (on !== null && this.wants(on)) { this.lit[on] = true; tell?.got(); tell?.cue('lit'); return; }
    // (beside the one it was thrown for: next time more of the aiming is done for him)
    if (!hit) this.beside(); if (this.round === 0 && on === null) tell?.got();
  }
  private beside() { if (this.round === 0) return; let k = -1, best = 330; this.R.caps.forEach((c, i) => { if (this.wants(i) && Math.abs(c - this.to) < best) { best = Math.abs(c - this.to); k = i; } }); if (k >= 0) this.tries[k]++; }
  /** it is given him: the mushrooms of this round wake by themselves */
  gives() { this.lit = this.lit.map((v, i) => v || (this.round === 1 ? i < 2 : this.round === 2)); }
}
/** one of the three rounds, in the one hall */
export class CatRound implements GuardRound {
  private begun = false; private asked = false;
  constructor(readonly i: number, readonly H: CatHall) {}
  again() { this.H.sets(this.i, true); this.begun = true; }
  tap() { this.asked = true; this.H.tapped = true; }
  given() { this.H.gives(); }
  private enters() { if (this.begun) return; this.begun = true; this.H.sets(this.i, this.i > 0 && this.H.pounces === 0 && !this.H.lit[0]); }
  step(dt: number, him: GuardHim, tell: GuardTell) { this.enters(); if (this.asked) { this.asked = false; this.H.throws(him); } this.H.step(dt, him, tell); }
  rests(dt: number, him: GuardHim) { this.enters(); this.asked = false; this.H.step(dt, him, null); }
  /** (under his paw he waits till it is lifted) */
  get holds() { return this.H.flat < 0.75; }
  get glows() { return this.H.mode === 'wiggles' && this.H.bead.mode !== 'held' ? (this.i === 0 || this.H.onto !== null ? 1 : 0) : 0; }
}
