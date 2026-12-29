/**
 * whosHigher — WHO'S HIGHER? (4-10 anew; W8-PITCH-2's page bosses-3-4.md, idea A, after Balloon Fight, 1984: whoever is above wins; the lead 12-29; ENG-W5G): the rule alone, no picture, on the guardians' base
 * (guardian.ts). Nothing climbs her cliffs. Below her she dives at him; above her she can do nothing at all, and hates it.
 *   ONE. Her shadow finds him, waits, stays where it is, and she comes down on it. Step aside: the wind she leaves carries the open leaf up past her. Down on her back. She sinks a storey.
 *   TWO. She stays up there. Three wind lanes instead: a chime rings at the foot of the next one. Be in it, and come out over her.
 *   THREE. All that wind has tipped the nest, and an egg rolls. Everything in his thumbs says up. Now he has to be under it.
 * A heart goes only under her dive. The egg cannot break: she is there at the last moment, puts it back, and it tips again.
 * `h` is always a height over the floor (px), and hers is that of her back.
 */
import type { GuardHim, GuardRound, GuardTell } from './guardian.ts';

export const SKY = {
  /** her back: half of what bears him, and half of what is drawn of her (px) */ back: 100, wing: 128, /** staring up at him she drifts under him, so fast (px/s), once two dives have not brought him down on her */ drifts: 110,
  /** she sinks so far with him on her (px; round by round), in so long (s), and then she tips him off */ storey: [70, 50, 0], /** her very first dive is at nobody: so far beside him (px) */ nobody: 210, rides: 1.5, tips: { up: 300, off: 300, /** and nobody sits on her again for so long (s): tipped off he came down on her once more, and it counted twice */ shy: 1.8 },
  /** half of a column of wind, and half of her shadow (px) */ lane: 110, shadow: 74, /** and it draws him to its middle (1/s) */ draws: 3.6,
  /** the wind reaches so far over her back (px) */ over: 150, /** and so far a leaf carries him from there down to her (px) */ glides: 270,
  /** her dive: down, and up again to her place (s); her place: so far beside the wind she has left (px) */ dive: 0.42, pull: 0.85, beside: 215,
  /** how high she flies in each round, before he has been on her (px) */ flies: [290, 310, 330],
  normal: { rests: 1.5, tell: 1.2, locks: 0.55, wind: 2.8, chime: 1.1, blows: 3.7, roams: 46, under: 52, falls: 5.4, reach: 0 },
  easy: { rests: 2, tell: 1.8, locks: 0.8, wind: 3.8, chime: 1.5, blows: 4.4, roams: 30, under: 78, falls: 6.6, reach: 26 },
  /** the first winds of round one blow so much longer, so many of them; and again every one after so many that did not bring him on her back */ kind: { times: 1.6, n: 3 },
  /** after so many who missed her in round two she flies a storey lower */ lower: 2,
  /** the egg: round the edge of the nest first (s), and then down: from so high; it sways so far (px) */ egg: { rolls: 2, from: 560, sways: 90, catches: 52 },
} as const;
export type SkyNum = (typeof SKY)['normal' | 'easy'];
export interface SkyRow { x0: number; x1: number; floor: number; /** the middles of the three lanes */ lanes: readonly [number, number, number]; /** where the nest is, over the floor */ nest: { x: number; h: number } }
export type SkyMode = 'glides' | 'marks' | 'dives' | 'pulls' | 'ridden' | 'catches' | 'down';
export interface Wind { x: number; t: number; lasts: number; top: number; /** the lane it is, or -1: what she left */ lane: number }

/** the sky as it is, one for all three rounds: her, the winds, the egg */
export class Sky {
  mode: SkyMode = 'glides'; t = 0; x: number; h: number; d: 1 | -1 = -1; storeys = 0; round = 0; /** her place between two dives */ place: number;
  /** her shadow: where, and does it still follow */ mark: { x: number; fixed: boolean } | null = null; readonly winds: Wind[] = [];
  /** the lanes: which rings, since when */ rings: { lane: number; t: number } | null = null; private last = -1; private pause = 0; both = false; private from = { x: 0, h: 0 }; private dives = 0; /** dives since he was last on her */ private lost = 0; private feet = 0; /** he is higher than she */ above = false; over = 0;
  /** he sits on her, since (s), and where on her */ rider: { t: number; dx: number } | null = null; thrown = 0; misses = 0; private wasUp = false; private shy = 0;
  egg: { mode: 'nest' | 'rolls' | 'falls' | 'his' | 'hers'; t: number; x: number; h: number } = { mode: 'nest', t: 0, x: 0, h: 0 };
  readonly log: string[] = [];
  constructor(readonly R: SkyRow, readonly n: SkyNum, readonly easy: boolean) { this.place = R.x1 - 210; this.x = this.place; this.h = SKY.flies[0]; }
  get mid() { return (this.R.x0 + this.R.x1) / 2; }
  /** how high she means to be */
  get flies() { return SKY.flies[this.round] - SKY.storey[this.round] * this.storeys; }
  sets(i: number) {
    this.round = i; this.storeys = 0; this.mark = null; this.winds.length = 0; this.rings = null; this.rider = null; this.pause = 0; this.misses = 0; this.shy = 0; this.both = false; this.last = -1; this.to('glides');
    const R = this.R; this.egg = { mode: 'nest', t: 0, x: R.nest.x, h: R.nest.h }; if (i === 0) this.dives = 0;
  }
  private to(m: SkyMode) { this.mode = m; this.t = 0; this.from = { x: this.x, h: this.h }; }
  /** is there wind at this place (feet a little over the floor count too) */
  within(x: number, h: number) { if (this.mode === 'glides' && h > this.h && Math.abs(x - this.x) < SKY.back + 16 && this.shy <= 0) return undefined; /* (over her back there is none: her wings are in its way. It held him up there over her, and he never came down on her) */ return this.winds.find((w) => w.t < w.lasts && Math.abs(x - w.x) < SKY.lane + this.n.reach && h > -20 && h < w.top); }
  lifts(x: number, h: number) { return !!this.within(x, h); }
  private blow(x: number, lane: number, lasts: number) { this.winds.push({ x, t: 0, lasts, top: this.flies + SKY.over, lane }); this.log.push(lane < 0 ? 'wake' : `lane${lane}`); }
  /** her place beside a wind: the side with more room */
  private aside(x: number) { const R = this.R, s = x - R.x0 > R.x1 - x ? -1 : 1; return Math.max(R.x0 + SKY.wing, Math.min(R.x1 - SKY.wing, x + s * SKY.beside)); }

  /** does he come down on her in this step */
  private lands(p: GuardHim): boolean {
    const feet = this.R.floor - p.y, was = this.feet; this.feet = feet;
    if (p.grounded || this.shy > 0 || this.mode === 'dives' || this.mode === 'pulls' /* (she came up from under him, and he had her without having done a thing) */ || this.mode === 'ridden') return false;
    return p.vy > 0 && was >= this.h - 10 && feet <= this.h + 6 && feet > this.h - 40 && Math.abs(p.x - this.x) < SKY.back + this.n.reach + 12;
  }
  step(dt: number, p: GuardHim, tell: GuardTell | null) {
    this.t += dt; this.shy = Math.max(0, this.shy - dt); const R = this.R, N = this.n, feet = R.floor - p.y; for (const w of this.winds) w.t += dt; for (let i = this.winds.length - 1; i >= 0; i--) if (this.winds[i].t > this.winds[i].lasts + 0.6) this.winds.splice(i, 1);
    this.above = feet > this.h + 14 && !p.grounded; this.over = Math.max(0, Math.min(1, this.over + (this.above ? dt * 9 : -dt * 3)));
    if (this.rider) { this.ridden(dt); return; }
    if (tell && this.lands(p)) { this.rider = { t: 0, dx: Math.max(-50, Math.min(50, p.x - this.x)) }; this.mark = null; this.to('ridden'); this.storeys++; this.lost = 0; this.log.push('ridden'); tell.cue('sits'); tell.got(); return; }
    if (!tell) this.feet = feet;
    if (this.round === 2) { this.eggs(dt, p, tell); return; }
    // (up over her, and down again beside her: he had it, and missed)
    if (this.above) this.wasUp = true; else if (this.wasUp && p.grounded) { this.wasUp = false; this.misses++; }
    if (this.round === 1) { if (this.above) { this.d = p.x < this.x ? -1 : 1; this.t -= dt; } this.lanes(dt, tell); return; }
    if (this.mode === 'glides') {
      this.h += (this.flies - this.h) * Math.min(1, dt * 2.5); // (with him over her she forgets to fly on: she stares)
      const at = this.place + Math.sin(this.t * 1.1) * N.roams; if (this.above) { this.d = p.x < this.x ? -1 : 1; if (this.lost > 2) this.x += Math.max(-SKY.drifts * dt, Math.min(SKY.drifts * dt, p.x - this.x)); } else { this.d = at < this.x ? -1 : 1; this.x += Math.max(-150 * dt, Math.min(150 * dt, at - this.x)); }
      // (with him over her head there is nothing she can do)
      const blows = this.winds.some((w) => w.t < w.lasts); if (tell && this.t > N.rests && !blows && !this.above && p.grounded) { this.mark = { x: this.dives ? p.x : p.x + (p.x < this.mid ? 1 : -1) * SKY.nobody, fixed: false }; this.to('marks'); this.log.push('marks'); }
    } else if (this.mode === 'marks') {
      const m = this.mark!; if (!m.fixed) { if (this.dives) m.x += Math.max(-520 * dt, Math.min(520 * dt, Math.max(R.x0 + 80, Math.min(R.x1 - 80, p.x)) - m.x)); if (this.t >= N.locks) m.fixed = true; }
      this.x += (m.x - this.x) * Math.min(1, dt * 6); this.h += (this.flies + 60 - this.h) * Math.min(1, dt * 4); if (this.t >= N.locks + N.tell) this.to('dives');
    } else if (this.mode === 'dives') {
      const u = Math.min(1, this.t / SKY.dive), m = this.mark!; this.x = this.from.x + (m.x - this.from.x) * u; this.h = this.from.h + (70 - this.from.h) * (u * u * 0.6 + u * 0.4);
      if (tell && u > 0.75 && Math.abs(p.x - m.x) < SKY.shadow - 6 && feet < this.h + 60) { tell.missed(m.x); }
      if (u >= 1) { this.dives++; this.lost++; this.blow(m.x, -1, N.wind * (this.dives <= SKY.kind.n || this.lost > 2 ? SKY.kind.times : 1)); this.place = this.aside(m.x); this.mark = null; this.to('pulls'); tell?.cue('wake'); }
    } else if (this.mode === 'pulls') {
      const u = Math.min(1, this.t / SKY.pull), k = 1 - (1 - u) * (1 - u); this.d = this.place < this.from.x ? -1 : 1; this.x = this.from.x + (this.place - this.from.x) * k; this.h = this.from.h + (this.flies - this.from.h) * k; if (u >= 1) this.to('glides');
    }
  }
  private ridden(dt: number) {
    const r = this.rider!; r.t += dt; const u = Math.min(1, r.t / SKY.rides), k = u * u * (3 - 2 * u); this.h = this.from.h + (this.flies - this.from.h) * k; this.x += Math.sin(r.t * 9) * 24 * dt;
    if (r.t >= SKY.rides + 0.35) { this.rider = null; this.thrown = 1; this.feet = 0; this.shy = SKY.tips.shy; /* (off to the other side, away from him) */ this.place = this.x < this.mid ? this.R.x0 + 180 : this.R.x1 - 180; this.to('glides'); }
  }
  /** TWO: one rings, then it blows; from the second time he has been on her, two at once. She drifts to and fro over them, in no hurry */
  private lanes(dt: number, tell: GuardTell | null) {
    const N = this.n, R = this.R, low = this.misses >= SKY.lower && this.storeys < 2 ? SKY.storey[1] : 0, to = this.flies - low; this.h += (to - this.h) * Math.min(1, dt * 1.6);
    const reach = (R.x1 - R.x0) / 2 - SKY.wing - 30, at = this.mid + Math.sin(this.t * (this.easy ? 0.42 : 0.55)) * reach; if (!this.above) { this.d = Math.cos(this.t * (this.easy ? 0.42 : 0.55)) < 0 ? -1 : 1; this.x += Math.max(-170 * dt, Math.min(170 * dt, at - this.x)); }
    if (!tell) return;
    if (this.rings) { this.rings.t += dt; if (this.rings.t >= N.chime) { const k = this.rings.lane; this.blow(R.lanes[k], k, N.blows); if (this.storeys > 0) this.blow(R.lanes[(k + 2) % 3], (k + 2) % 3, N.blows); this.last = k; this.rings = null; this.pause = 0; } return; }
    const left = Math.max(0, ...this.winds.map((w) => w.lasts - w.t)); if (left > 0.4) return;
    this.pause += dt; if (this.pause > 0.5) { this.rings = { lane: this.next(), t: 0 }; this.log.push('chime'); }
  }
  /** the next lane: one he can reach her from. The nearest to where she will be as he comes out over it, or the next to that if it has only just blown */
  private next(): number {
    const w = this.easy ? 0.42 : 0.55, at = this.mid + Math.sin((this.t + this.n.chime + 2.4) * w) * ((this.R.x1 - this.R.x0) / 2 - SKY.wing - 30), near = [0, 1, 2].sort((a, b) => Math.abs(this.R.lanes[a] - at) - Math.abs(this.R.lanes[b] - at));
    return near[0] === this.last && Math.abs(this.R.lanes[near[1]] - at) < SKY.glides ? near[1] : near[0];
  }
  /** THREE */
  private eggs(dt: number, p: GuardHim, tell: GuardTell | null) {
    const E = this.egg, G = SKY.egg, N = this.n, R = this.R; E.t += dt; const e = R.nest;
    if (E.mode === 'nest') { E.x = e.x; E.h = e.h; this.x += (Math.max(R.x0 + 150, e.x - 230) - this.x) * Math.min(1, dt * 2); this.h += (e.h - 60 - this.h) * Math.min(1, dt * 2); if (tell && E.t > 0.8) { E.mode = 'rolls'; E.t = 0; this.log.push('rolls'); tell.cue('rolls'); } }
    else if (E.mode === 'rolls') { const a = (E.t / G.rolls) * Math.PI * 2; E.x = e.x + Math.sin(a) * 44; E.h = e.h + 8 - Math.abs(Math.sin(a)) * 6; if (E.t >= G.rolls) { E.mode = 'falls'; E.t = 0; this.log.push('falls'); } }
    else if (E.mode === 'falls') {
      const u = Math.min(1, E.t / N.falls); E.x = this.eggAt(u); E.h = e.h * (1 - u); this.x += (E.x + 150 - this.x) * Math.min(1, dt * 2.2); this.h += (Math.max(70, E.h + 40) - this.h) * Math.min(1, dt * 2.2);
      if (tell && E.h < G.catches + 30 && Math.abs(p.x - E.x) < N.under && p.grounded) { E.mode = 'his'; E.t = 0; this.to('down'); this.log.push('caught'); tell.got(); }
      else if (E.h < 34) { E.mode = 'hers'; E.t = 0; this.from = { x: E.x, h: E.h }; this.log.push('hers'); tell?.missed(E.x, true); }
    } else if (E.mode === 'hers') { const u = Math.min(1, E.t / 1.6), k = u * u * (3 - 2 * u); E.x = this.from.x + (e.x - this.from.x) * k; E.h = this.from.h + (e.h - this.from.h) * k; this.x = E.x; this.h = E.h + 40; if (u >= 1) { E.mode = 'nest'; E.t = 0; } }
    else if (E.mode === 'his') { E.x = p.x; E.h = 78; const to = p.x + (p.x > this.mid ? -190 : 190); this.x += (to - this.x) * Math.min(1, dt * 1.8); this.h += (100 - this.h) * Math.min(1, dt * 1.8); this.d = p.x < this.x ? -1 : 1; }
  }
  /** where the egg is, so far on its way (0..1): it blows over to the other side, swaying, and slower to a stop near the floor, where he can be */
  eggAt(u: number) { const R = this.R, e = R.nest, to = this.mid + (this.misses % 2 ? 120 : -170); return e.x + (to - e.x) * (1 - (1 - u) * (1 - u)) + Math.sin(u * 9) * SKY.egg.sways * (1 - u); }
}
export class SkyRound implements GuardRound {
  constructor(readonly i: number, readonly S: Sky) {}
  private begun = false; private dt = 1 / 30;
  private begins() { if (this.begun) return; this.begun = true; this.S.sets(this.i); }
  step(dt: number, him: GuardHim, tell: GuardTell) { this.dt = dt; this.begins(); this.S.step(dt, him, tell); }
  rests(dt: number, him: GuardHim) { if (this.S.round < this.i) this.begins(); this.S.step(dt, him, null); }
  again() { this.begun = false; }
  given() { const S = this.S; if (this.i === 2) { S.egg.mode = 'his'; S.mode = 'down'; } else S.storeys++; }
  lifts(x: number, y: number) { return this.S.lifts(x, this.S.R.floor - y); }
  get goesOn() { return !!this.S.rider; }
  get glows() { return this.S.above ? 1 : 0; }
  /** on her back he sits still, and goes where she goes; then he is tipped off, up and to the side with more room */
  places(p: { x: number; y: number; vx: number; vy: number; grounded: boolean }): boolean {
    const S = this.S, r = S.rider; if (S.thrown) { S.thrown = 0; p.vy = -SKY.tips.up; p.vx = (p.x < S.mid ? 1 : -1) * SKY.tips.off; p.grounded = false; return true; }
    if (!r) { const w = p.grounded ? undefined : S.within(p.x, S.R.floor - p.y); if (w) p.x += (w.x - p.x) * Math.min(1, SKY.draws * this.dt); return false; }
    p.x = S.x + r.dx; p.y = S.R.floor - S.h; p.vx = 0; p.vy = 0; p.grounded = true; return true;
  }
}
