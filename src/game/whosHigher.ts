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
  /** she sinks so far with him on her (px; round by round), in so long (s), and then she tips him off */ storey: [42, 30, 0], /** her very first dive is at nobody: so far beside him (px) */ nobody: 210, rides: 1.5, /** she tips over backward so far (rad), and he slides to her tail, so far from her middle; and wherever he came down on her, he ends up so far behind it, at the back of her neck: not on her face (px) */ tilts: 0.24, tail: 92, behind: 36, /** the last landing of round two: she only looks at him (s) */ stares: 2.3, tips: { up: 300, off: 300, /** and nobody sits on her again for so long (s): tipped off he came down on her once more, and it counted twice */ shy: 1.8 },
  /** half of a column of wind, and half of her shadow (px) */ lane: 110, shadow: 86, /** and it draws him to its middle (1/s), till his thumb has pushed outward for so long (s): then it lets go, and helps him out (px/s) */ draws: 3.6, lets: 0.15, helps: 170, /** who comes into it running is caught all the same: only after so long in it does a thumb count that was down before (s) */ caught: 0.5,
  /** so high a hop goes (px) */ hop: 140,
  /** no wind brings the middle of him nearer to a wall than this (px) */ wall: 22,
  /** he comes up under her: her belly is so far under her back (px); he is knocked down (px/s), and no wind has him for so long (s) */ belly: 66, /** and half of that is so wide (px) */ body: 78, knocks: { down: 240, off: 0.6 }, /** his height (px) */ tall: 89,
  /** the wind reaches so far over her back (px) */ over: 105, /** and so far a leaf carries him from there down to her (px) */ glides: 270,
  /** on the ground she sits like a hen: her back is so high (px) */ sits: 58,
  /** her dive: down, and up again to her place (s); her place: so far beside the wind she has left (px) */ dive: 0.42, pull: 0.85, beside: 245,
  /** how high she flies in each round, before he has been on her (px) */ flies: [226, 242, 250],
  normal: { rests: 1.5, tell: 1.02, locks: 0.55, /** (every wind she leaves blows the same time: the first ones blew longer, and after a hit longer again, and nobody could see why. The lead's rule 12, 12-30) */ wind: 4.2, chime: 1.1, blows: 4.6, roams: 28, under: 72, falls: 5.4, reach: 0 },
  easy: { rests: 2, tell: 1.8, locks: 0.8, wind: 5.2, chime: 1.5, blows: 5.2, roams: 22, under: 84, falls: 6.6, reach: 26 },
  /** from the second landing on she comes twice in a row, on Normal: the second one so long after the first, his shadow under him from the moment the first has struck (s): a whole second (rule 12). After the second landing twice more. She aims where he is going: who runs on runs into it, who stops or turns does not (s of his way, px at the most) */ again: 1.02, leads: { by: 0.8, most: 230 },
  /** in round two: who stands still under her so long (s), and not at the chime that rings, has her shadow on him */ idle: 4,
  /** after so many winds he did not come up on, in round two, she is tired: `tired` */ lower: 2,
  /** the egg: round the edge of the nest first (s), and then down: from so high; it sways so far (px) */ egg: { rolls: 2, /** she comes so far under it (px): what she says there stood before the egg, upright */ below: 165, /** it comes down so far from where he stands, at the least; so far, if there is room (px) */ least: 95, off: 185, /** and so far from the middle of him it touches his hands */ hands: 150, sways: 90, catches: 52 },
} as const;
export type SkyNum = (typeof SKY)['normal' | 'easy'];
export interface SkyRow { x0: number; x1: number; floor: number; /** the middles of the three lanes */ lanes: readonly [number, number, number]; /** where the nest is, over the floor */ nest: { x: number; h: number } }
export type SkyMode = 'glides' | 'marks' | 'dives' | 'turns' | 'pulls' | 'ridden' | 'catches' | 'down';
export interface Wind { x: number; t: number; lasts: number; top: number; /** the lane it is, or -1: what she left */ lane: number }

/** the sky as it is, one for all three rounds: her, the winds, the egg */
export class Sky {
  mode: SkyMode = 'glides'; t = 0; x: number; h: number; d: 1 | -1 = -1; storeys = 0; round = 0; /** her place between two dives */ place: number;
  /** her shadow: where, and does it still follow */ mark: { x: number; fixed: boolean } | null = null; readonly winds: Wind[] = [];
  /** the lanes: which rings, since when */ rings: { lane: number; /** rung in with it, and it blows under her: -1, none */ other: number; t: number } | null = null; private last = -1; private pause = 0; private rang = false; both = false; private from = { x: 0, h: 0 }; private dives = 0; /** dives since he was last on her */ private lost = 0; private feet = 0; /** he is higher than she */ above = false; over = 0;
  /** which way she looked when he last came down on her: there her words stay, though she turns away */ side: 1 | -1 = 1;
  /** she has landed on him, and said so (once). It costs from the first time on: her very first dive went beside him, and showed it all */ taught = false; /** he sat on her and was tipped off: round two, she comes down for him before she lets anything ring */ private angry = false;
  /** how far she is tipped over (rad, in the picture's own sense) */
  get tilt() { const r = this.rider; return r?.how === 'slides' && r.t > 0.4 ? -this.d * SKY.tilts * Math.min(1, (r.t - 0.4) * 3) : 0; }
  /** he sits on her, since (s), and where on her */ rider: { t: number; dx: number; /** what she does about it */ how: 'sinks' | 'bucks' | 'asks' | 'slides' | 'stares' } | null = null; landed = 0; /** he has come up under her: so long no wind has him (s) */ bumped = 0; knocked = false; /** his thumb has pushed him out of a wind so long (s), and which way */ out = { t: 0, d: 0 }; private inWind = 0; private idle = 0; /** he reaches for the egg */ hands = false; private lostEggs = 0; thrown = 0; misses = 0; private wasUp = false; shy = 0; /** strikes after the first, so far */ private more = 0;
  egg: { mode: 'nest' | 'rolls' | 'falls' | 'his' | 'hers'; t: number; x: number; h: number; /** where it comes down */ to: number } = { mode: 'nest', t: 0, x: 0, h: 0, to: 300 };
  readonly log: string[] = [];
  constructor(readonly R: SkyRow, readonly n: SkyNum, readonly easy: boolean, /** so many landings end round two */ private readonly need: number) { this.place = R.x1 - 210; this.x = this.place; this.h = SKY.flies[0]; }
  get mid() { return (this.R.x0 + this.R.x1) / 2; }
  /** how high she means to be */
  get flies() { return SKY.flies[this.round] - SKY.storey[this.round] * this.storeys; }
  sets(i: number) {
    this.round = i; this.storeys = 0; this.mark = null; this.winds.length = 0; this.rings = null; this.rider = null; this.pause = 0; this.misses = 0; this.shy = 0; this.more = 0; this.idle = 0; this.hands = false; this.bumped = 0; this.both = false; this.last = -1; this.angry = false; this.rang = false; this.to('glides');
    const R = this.R; this.egg = { mode: 'nest', t: 0, x: R.nest.x, h: R.nest.h, to: 300 }; if (i === 0) { this.dives = 0; this.landed = 0; } else { this.dives = Math.max(1, this.dives); this.landed = Math.max(2, this.landed); }
  }
  private to(m: SkyMode) { this.mode = m; this.t = 0; this.from = { x: this.x, h: this.h }; }
  /** is there wind at this place (feet a little over the floor count too) */
  within(x: number, h: number) { if (this.bumped > 0) return undefined; if (this.mode === 'glides' && h > this.h && Math.abs(x - this.x) < SKY.back + 16 && this.shy <= 0) return undefined; /* (over her back there is none: her wings are in its way. It held him up there over her, and he never came down on her) */ return this.winds.find((w) => w.t < w.lasts && Math.abs(x - w.x) < SKY.lane + this.n.reach && h > -20 && h < w.top); }
  lifts(x: number, h: number) { return !!this.within(x, h); }
  /** she hangs over this wind, her wings spread: it ends under her, and whoever goes up in it knocks his head on her */
  covers(x: number) { return this.mode === 'glides' && Math.abs(x - this.x) < SKY.body; }
  /** how high a wind is to be seen */
  topOf(w: Wind) { return this.covers(w.x) ? Math.min(w.top, this.h - SKY.belly) : w.top; }
  private blow(x: number, lane: number, lasts: number) { this.winds.push({ x, t: 0, lasts, top: this.flies + SKY.over, lane }); this.log.push(lane < 0 ? 'wake' : `lane${lane}`); }
  /** her place beside a wind: the side with more room */
  private aside(x: number) { const R = this.R, s = x - R.x0 > R.x1 - x ? -1 : 1; return Math.max(R.x0 + SKY.wing, Math.min(R.x1 - SKY.wing, x + s * SKY.beside)); }

  /** does he come down on her in this step */
  private lands(p: GuardHim): boolean {
    const feet = this.R.floor - p.y, was = this.feet; this.feet = feet;
    if (p.grounded || this.mode === 'dives' || this.mode === 'turns' || this.mode === 'pulls' /* (she came up from under him, and he had her without having done a thing) */ || this.mode === 'ridden') return false;
    return p.vy > 0 && was >= this.h - 4 && feet <= this.h + 6 && feet > this.h - 40 && Math.abs(p.x - this.x) < SKY.back + this.n.reach + 12;
  }
  step(dt: number, p: GuardHim, tell: GuardTell | null) {
    this.t += dt; this.shy = Math.max(0, this.shy - dt); const R = this.R, N = this.n, feet = R.floor - p.y; for (const w of this.winds) w.t += dt; for (let i = this.winds.length - 1; i >= 0; i--) if (this.winds[i].t > this.winds[i].lasts + 0.6) this.winds.splice(i, 1);
    this.above = feet > this.h + 14 && !p.grounded; this.over = Math.max(0, Math.min(1, this.over + (this.above ? dt * 9 : -dt * 3)));
    if (this.rider) { this.ridden(dt); return; }
    // (EVERY LANDING HAS ITS OWN ANSWER: excuse me; she bucks; she holds stiff as a branch and asks whether she looks like one; she tips and he slides down her back to the tail; and the last of round two: her head goes right round, and she looks at him, and says nothing)
    const on = !!tell && this.lands(p);
    // (too soon after she has tipped him off: she shrugs, and he is off again. He slid down behind her, and nobody said a thing)
    if (on && this.shy > 0) { this.thrown = 1; this.feet = 0; this.log.push('shrug'); tell!.cue('shrug'); return; }
    if (tell && on) { this.storeys++; this.landed++; this.misses = 0; this.rang = false; const how = this.round === 0 ? (this.storeys === 1 ? 'sinks' : 'bucks') : this.storeys >= this.need ? 'stares' : this.storeys === 1 ? 'asks' : 'slides'; this.rider = { t: 0, dx: Math.max(-50, Math.min(50, p.x - this.x)), how }; this.mark = null; this.to('ridden'); this.d = this.side = this.x < this.mid ? 1 : -1; /* (toward the middle: there is room before her for what she says) */ this.lost = 0; this.idle = 0; this.log.push('ridden', how); if (how === 'stares') tell.hush(); /* (she says nothing: nor does anybody else) */ tell.cue(how); tell.got(); return; }
    // (from below: he knocks his head on her)
    this.bumped = Math.max(0, this.bumped - dt); if (tell && this.mode === 'glides' && this.bumped <= 0 && !p.grounded && p.vy < 0 && feet < this.h - 24 && feet + SKY.tall > this.h - SKY.belly && Math.abs(p.x - this.x) < SKY.body) { this.bumped = SKY.knocks.off; this.knocked = true; this.log.push('bump'); tell.cue('bump'); }
    // (his thumb wants out of the wind)
    { const w = p.grounded ? undefined : this.within(p.x, feet), from = w ? p.x - w.x : 0; this.inWind = w ? this.inWind + dt : 0; this.out = w && this.inWind > SKY.caught - SKY.lets && p.pushes && (Math.abs(from) < 24 || Math.sign(from) === p.pushes) ? { t: this.out.d === p.pushes ? this.out.t + dt : dt, d: p.pushes } : { t: 0, d: 0 }; }
    if (!tell) this.feet = feet;
    if (this.round === 2) { this.eggs(dt, p, tell); return; }
    // (up over her, and down again beside her: he had it, and missed)
    if (this.above) this.wasUp = true; else if (this.wasUp && p.grounded) { this.wasUp = false; if (this.round === 0) this.misses++; } /* (in round two a wind counts once, when it has blown) */
    if (this.round === 1 && this.mode === 'glides') { if (this.above) { this.d = p.x < this.x ? -1 : 1; this.t -= dt; } this.lanes(dt, p, tell); this.stands(dt, p, tell); return; }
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
      if (tell && u > 0.75 && Math.abs(p.x - m.x) < SKY.shadow - 6 && feet < this.h + 60) { if (tell.missed(m.x) !== 'nothing') { this.more = 9; /* (she has him: that rush is over) */ if (!this.taught) { this.taught = true; tell.cue('taught'); } } }
      // (and at once another one, where he is going: what he has to stay out of is seen the whole of that time)
      if (u >= 1 && !this.easy && feet < SKY.hop /* (not at one who hangs on his leaf: he cannot turn in time) */ && this.more < (this.landed > 1 ? 2 : this.landed)) { this.more++; this.log.push('twice'); this.mark = { x: Math.max(R.x0 + 80, Math.min(R.x1 - 80, p.x + Math.max(-SKY.leads.most, Math.min(SKY.leads.most, p.vx * SKY.leads.by)))), fixed: true }; this.to('turns'); return; }
      if (u >= 1) { this.more = 0; this.dives++; this.lost++; this.blow(m.x, -1, N.wind ); this.place = this.aside(m.x); this.mark = null; this.to('pulls'); tell?.cue('wake'); }
    } else if (this.mode === 'turns') {
      const u = Math.min(1, this.t / (SKY.again - SKY.dive)), m = this.mark!, k = 1 - (1 - u) * (1 - u); this.x = this.from.x + (m.x - this.from.x) * k; this.h = this.from.h + (this.flies + 30 - this.from.h) * k; this.d = m.x < this.from.x ? -1 : 1; if (u >= 1) this.to('dives');
    } else if (this.mode === 'pulls') {
      const u = Math.min(1, this.t / SKY.pull), k = 1 - (1 - u) * (1 - u); this.d = this.place < this.from.x ? -1 : 1; this.x = this.from.x + (this.place - this.from.x) * k; this.h = this.from.h + (this.flies - this.from.h) * k; if (u >= 1) this.to('glides');
    }
  }
  private ridden(dt: number) {
    const r = this.rider!; r.t += dt; const long = r.how === 'stares' ? SKY.stares : SKY.rides, u = Math.min(1, r.t / long), k = u * u * (3 - 2 * u); this.h = this.from.h + (this.flies - this.from.h) * k; const shakes = r.how === 'stares' || r.how === 'asks' ? 0 : Math.sin(r.t * 9) * 24 * dt; this.x += shakes;
    if (r.how === 'bucks') this.h += Math.abs(Math.sin(r.t * 10)) * 20 * (1 - u); if (r.how === 'slides' && r.t > 0.5) r.dx += (-this.d * SKY.tail - r.dx) * Math.min(1, dt * 2.6); else r.dx += (-this.d * SKY.behind - r.dx) * Math.min(1, dt * 5);
    if (r.t >= long + 0.35) { this.rider = null; this.thrown = 1; this.feet = 0; this.shy = SKY.tips.shy; this.angry = this.round === 1 && this.storeys < this.need; /* (off to the other side, away from him) */ this.place = this.x < this.mid ? this.R.x0 + 180 : this.R.x1 - 180; this.to('glides'); }
  }
  /** round two is no place to rest: who stands still down there, and not where it rings, is what she comes for */
  private stands(dt: number, p: GuardHim, tell: GuardTell | null) {
    if (!tell || this.tired || !p.grounded || Math.abs(p.vx) > 25 || (this.rings && Math.abs(p.x - this.R.lanes[this.rings.lane]) < SKY.lane + 20)) { this.idle = 0; return; }
    if ((this.idle += dt) < SKY.idle) return; this.idle = 0; this.rings = null; this.mark = { x: p.x, fixed: false }; this.to('marks'); this.log.push('marks');
  }
  /** TWO: one rings, then it blows; from the second time he has been on her, two at once. She drifts to and fro over them, in no hurry */
  /** two winds he did not come up on: she is tired, and one sees it. She hovers on one spot between two lanes, a storey lower, beats hard and pants, and both winds beside her stay open; and she comes down for nobody */
  get tired() { return this.round === 1 && this.misses >= SKY.lower; }
  /** her spot then: between the two lanes she is nearest to */
  get spot() { const [a, b, c] = this.R.lanes; return this.x < b ? (a + b) / 2 : (b + c) / 2; }
  private lanes(dt: number, p: GuardHim, tell: GuardTell | null) {
    const N = this.n, R = this.R, low = this.tired ? SKY.storey[1] : 0, to = this.flies - low; this.h += (to - this.h) * Math.min(1, dt * 1.6);
    const reach = (R.x1 - R.x0) / 2 - SKY.wing - 30, at = this.tired ? this.spot : this.mid + Math.sin(this.t * (this.easy ? 0.42 : 0.55)) * reach; if (!this.above) { this.d = this.tired ? (p.x < this.x ? -1 : 1) : Math.cos(this.t * (this.easy ? 0.42 : 0.55)) < 0 ? -1 : 1; this.x += Math.max(-170 * dt, Math.min(170 * dt, at - this.x)); }
    if (!tell) return;
    // (tipped off: now she wants him. Her shadow first, as always)
    if (this.angry && !this.rings) { if (p.grounded && !this.above && this.shy <= 0.6) { this.angry = false; this.mark = { x: p.x, fixed: false }; this.to('marks'); this.log.push('marks', 'angry'); } return; }
    if (this.rings) { this.rings.t += dt; if (this.rings.t >= N.chime) { const k = this.rings.lane; this.blow(R.lanes[k], k, N.blows); const o = this.rings.other; if (o >= 0) this.blow(R.lanes[o], o, N.blows); this.last = k; this.rings = null; this.pause = 0; this.rang = true; } return; }
    const left = Math.max(0, ...this.winds.map((w) => w.lasts - w.t)); if (left > 0.4) return; if (this.rang) { this.rang = false; this.misses++; if (this.misses === SKY.lower) { tell.cue('tired'); this.log.push('tired'); } } /* (it has blown, and he is not on her: another one missed) */
    this.pause += dt; if (this.pause > 0.5) { this.rings = this.next(); this.log.push('chime'); }
  }
  /** the next lane: beside where she will be as he comes out over it, never under her; and from his first landing on a second one with it, the one she hangs over: she spreads her wings on it, and that is to be seen */
  private next(): { lane: number; other: number; t: number } {
    const w = this.easy ? 0.42 : 0.55, R = this.R, at = this.tired ? this.spot : this.mid + Math.sin((this.t + this.n.chime + 2.4) * w) * ((R.x1 - R.x0) / 2 - SKY.wing - 30), off = (k: number) => Math.abs(R.lanes[k] - at), by = [0, 1, 2].sort((a, b) => off(a) - off(b)), good = by.filter((k) => off(k) >= SKY.back + 24), lane = good.find((k) => k !== this.last && off(k) < SKY.glides + 20) ?? good[0];
    return { lane, other: this.storeys > 0 ? by.find((k) => k !== lane)! : -1, t: 0 };
  }
  /** THREE */
  private eggs(dt: number, p: GuardHim, tell: GuardTell | null) {
    const E = this.egg, G = SKY.egg, N = this.n, R = this.R, feet = R.floor - p.y; E.t += dt; const e = R.nest;
    if (E.mode === 'nest') { E.x = e.x; E.h = e.h; this.d = e.x < this.x ? -1 : 1; this.x += (Math.max(R.x0 + 150, e.x - 230) - this.x) * Math.min(1, dt * 2); this.h += (e.h - SKY.egg.below - this.h) * Math.min(1, dt * 2); if (tell && E.t > 0.8) { E.mode = 'rolls'; E.t = 0; this.log.push('rolls'); tell.cue('rolls'); } }
    else if (E.mode === 'rolls') {
      const a = (E.t / G.rolls) * Math.PI * 2; E.x = e.x + Math.sin(a) * 44; E.h = e.h + 8 - Math.abs(Math.sin(a)) * 6;
      // (never on a head that only stands there: it comes down a good way beside him, to the side with more room)
      if (E.t >= G.rolls) { const lo = R.x0 + 90, hi = e.x - 130, d = p.x - lo > hi - p.x ? -1 : 1, first = Math.max(lo, Math.min(hi, p.x + d * G.off)); E.to = Math.abs(first - p.x) >= G.least ? first : Math.max(lo, Math.min(hi, p.x - d * G.off)); E.mode = 'falls'; E.t = 0; this.log.push('falls'); }
    } else if (E.mode === 'falls') {
      const u = Math.min(1, E.t / N.falls); E.x = this.eggAt(u); E.h = e.h * (1 - u); this.d = E.x < this.x ? -1 : 1; this.x += (E.x + 150 - this.x) * Math.min(1, dt * 2.2); this.h += (Math.max(70, E.h + 40) - this.h) * Math.min(1, dt * 2.2);
      // (whatever of him it touches has it, on the ground or in a hop; and he puts his hands up by himself)
      this.hands = Math.abs(p.x - E.x) < G.hands && E.h < feet + 260; if (tell && Math.abs(p.x - E.x) < N.under && E.h - 27 < feet + SKY.tall + 14 && E.h + 27 > feet) { E.mode = 'his'; E.t = 0; this.hands = false; this.to('down'); this.log.push('caught'); tell.got(); }
      else if (E.h < 34) { E.mode = 'hers'; E.t = 0; this.hands = false; this.from = { x: E.x, h: E.h }; this.lostEggs++; this.log.push('hers'); tell?.missed(E.x, true); tell?.cue(`hers${this.lostEggs}`); }
    } else if (E.mode === 'hers') { const u = Math.min(1, E.t / 1.6), k = u * u * (3 - 2 * u); E.x = this.from.x + (e.x - this.from.x) * k; E.h = this.from.h + (e.h - this.from.h) * k; this.x = E.x; this.h = E.h + 40; if (u >= 1) { E.mode = 'nest'; E.t = 0; } }
    else if (E.mode === 'his') { E.x = p.x; E.h = 78; const to = p.x + (p.x > this.mid ? -190 : 190); this.x += (to - this.x) * Math.min(1, dt * 1.8); this.h += (SKY.sits - this.h) * Math.min(1, dt * 1.8); this.d = p.x < this.x ? -1 : 1; }
  }
  /** where the egg is, so far on its way (0..1): it blows over to the other side, swaying, and slower to a stop near the floor, where he can be */
  eggAt(u: number) { const e = this.R.nest, to = this.egg.to; return e.x + (to - e.x) * (1 - (1 - u) * (1 - u)) + Math.sin(u * 9) * SKY.egg.sways * (1 - u); }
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
    if (S.knocked) { S.knocked = false; p.vy = SKY.knocks.down; p.grounded = false; return true; }
    if (!r) { const w = p.grounded ? undefined : S.within(p.x, S.R.floor - p.y); if (w) { const by = S.out.t > 0 ? (S.out.t >= SKY.lets ? S.out.d * SKY.helps * this.dt : 0) : (w.x - p.x) * Math.min(1, SKY.draws * this.dt); p.x = by > 0 ? Math.max(p.x, Math.min(S.R.x1 - SKY.wall, p.x + by)) : Math.min(p.x, Math.max(S.R.x0 + SKY.wall, p.x + by)); /* (never through the wall: it blew him out behind the cliff) */ }; return false; }
    p.x = S.x + r.dx * Math.cos(S.tilt); p.y = S.R.floor - S.h + r.dx * Math.sin(S.tilt) + Math.max(0, Math.abs(r.dx) - 40) * 0.2; /* (her back goes down under him, and his feet with it) */ p.vx = 0; p.vy = 0; p.grounded = true; return true;
  }
}
