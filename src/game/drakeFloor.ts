/**
 * drakeFloor — DON'T LET IT LAND ON MY STONE (9-10, round two; ENG-W5F, W8-PITCH-1's reference/design/v2/w9-10.md): his head is over the wall now, he laughs, and it spills. Three stones in lava. A coal comes down on Pokey's own stone:
 * hit it before it lands, and it takes a stone out of the wall. Landed, it turns the stone red, and red holds a second: who hops off is safe, who stays sinks. Then it flies to the stone BESIDE him: he must be there first.
 * One push, or one flick, is one hop to the next stone; nobody walks off by mistake. A coal that is on its way to where he stands: whatever his thumb does then is the blow, however it slips.
 * THE VERY FIRST one comes down beside him, wherever he goes: red, sunk, back again, and it costs nothing: now everybody has seen it. WHO DARES to let one come close takes two stones with it; he holds his breath.
 * HE LEARNS TO HIT IT BACK (W8-PITCH-1's, accepted 12-29): the third coal comes back once, off his nose, to the stone beside; later ones twice, and three times at the most; Easy once. A rally is worth as many stones as Pokey hit in it, and they fall when it ends, however it ends.
 *   One from close he can't get: that ends it, and is worth one more. After one that landed on Pokey the next is a single one.
 *   Red holds its second everywhere, under a returned coal too (tried: at once; it fined the one who dares to go under it: SCOUT-W7, 12-29).
 *   Normal: a rally's first blow does not end it, however close, till one coal has landed on Pokey: so an ordinary hand plays to and fro as well.
 * WHO DOES NOTHING: no new coal comes, the Drake lays his chin on the wall and does nothing either; after a while he throws one gently, and that one harms no stone.
 * Pure rules (no canvas, no engine, no stage). The wall is round one's (drakeWall.ts); the ground under the stones stays as it is, and only looks and counts as lava.
 */
import type { GuardHim, GuardRound, GuardTell } from './guardian.ts';
import type { WallRound } from './drakeWall.ts';

export const FLOOR = {
  /** how wide a stone is, and from middle to middle (px) */ w: 76, apart: 100,
  /** the light on the stone it will come down on, and his look (s); the flight; from so long before it lands a blow counts (till he has met his first one: from earlier); and a blow is alive so long */
  tells: 0.55, normal: { flies: 1.1, open: 0.55, first: 0.72 }, easy: { flies: 1.4, open: 0.9, first: 0.9 }, alive: 0.12, /** (and as it touches the stone it is not too late yet) */ grace: 0.1, /** each one that lands on him teaches the round his hand: from then on a blow counts from so much earlier (s), up to this */ learns: 0.05, most: 0.9, /** hit so late, or later (s before it lands): two stones; he holds his breath from so long before */ near: 0.2, breath: 0.55, /** HE HITS IT WITH HIS FIST: a blow that counts, and it shoots down before it, wherever it was, as long as his arm takes to be out (s); there it is struck: so far before him and over his feet (px; ENG-W5H, 12-30: it burst over his head by itself) */ rush: 0.066, fist: { x: 70, y: 50 }, foot: { x: 62, y: 34 }, /** (the first of all goes elsewhere if he hops to where it is going, till so long before it lands) */ turns: 0.4,
  /** Normal: he learns to throw as well: from his so-manieth coal on each one, and each one he gets back, is quicker (s); not once the middle stone is cool */ quick: { from: 3, flies: 0.8, back: 0.8 },
  /** how high over the straight line it flies (px) */ arch: 120, home: 0.46,
  /** a hop from stone to stone (s, px) */ hop: 0.34, up: 58,
  /** a thumb that pushes while the coal comes down on him: a blow that slid, unless it lasts so long (s): then he does want to go */ slid: 0.25, short: 0.42,
  /** red holds him so long (s), and on Normal, from his fourth coal on, a little less; a red stone nobody stands on is black again after; one that sank is back after */ holds: 1, later: 0.9, /** in a rally the stone he hit it from is red too, for sparks fly; nobody on it: black again so soon (s) */ sparks: 1.3, cools: 2.2, back: 1.9,
  /** he sinks (s), and hops out (s, px) */ sinks: 0.24, out: 0.55, outUp: 110,
  /** till the next one: after a hit, after one that landed (s) */ after: 0.8, landed: 1.1, /** the first */ first: 1.9, /** after the very first one: till it has sunk and is back */ seen: 1.5,
  /** he gets so many back, coal by coal; it flies to his nose so long (s) */ returns: { normal: [0, 1, 2, 2, 3], easy: [0, 1] }, nose: 0.46, /** so many hearts gone in it, and the middle stone is cool from then on, and one sees it: no coal makes it red, and who stands on it has the next one there (the lead, 12-30: no hidden times) */ mercy: 2, cool: 1,
  /** so many beside him that he did not go to: the next one comes to him; not to a push held on for so long (s): that one asks for a way, and knows nothing */ comes: 2, held: 3,
  /** he has asked "Is it for me?", and keeps the next coal in his mouth till Pokey has said "No.", and he "No. Of course not.", and so long more, for it is his best line (the lead, 12-30); never longer than (s) */ asks: 14, /** "Is it for me?" is a question: when it has stood so long a tap is Pokey's "No."; who does not tap says it so long after it began (s) */ hears: 2.4, silent: 4.3, /** he has hurt Pokey: so long he is sorry (s) */ sorry: 1.3, stays: 1.5,
  /** nothing done for so long: he does nothing either; then a gentle one, so slow (s) */ still: 2.5, offers: 5.5, gentle: 1.9,
  /** where it goes, hit by hit: 0 his own stone, 1 the one beside him */ goes: { normal: [0, 0, 1, 0, 1, 1, 0, 1, 0], easy: [0, 0, 1, 1] },
} as const;
export interface FloorStone { x: number; /** s since it turned red; 0: black */ hot: number; /** red only from the sparks */ spark?: boolean; /** s since it sank; NaN: it is there */ gone: number }
export type FloorPhase = 'waits' | 'tells' | 'flies' | 'back' | 'home';

export class FloorRound implements GuardRound {
  readonly hurries = 0.4;
  readonly stones: FloorStone[]; at = 1; phase: FloorPhase = 'waits'; t = 0; to = 1; x = 0; y = 0; private hold: number = FLOOR.first; private x0 = 0; private y0 = 0; private tx = 0; private takes = 1; /** Pokey's hits in this rally; the Drake gets so many back yet; the coals thrown; the most in one rally */ rally = 0; private gets = 0; private served = 0; best = 0; private single = false; private dared = false; /** since the words about his wrist (s) */ private talk = -1; private waitsFor = 0; private answered = false; /** his question has stood so long (s); Pokey has begun his answer */ private asked = 0; private said = false; /** the petal on Pokey's wrist glows while they speak of it (0..1): "It glows." has to be true (DIRECT-65, 12-30) */ get glows(): number { return this.asking ? Math.min(1, this.asked * 3, this.answered ? this.waitsFor * 2.5 : 1) : 0; }
  /** a tap answers him now */ get wants(): boolean { return this.asking && !this.said && this.asked >= FLOOR.hears; } /** the coal is in his mouth, and he waits for his answer */ get asking(): boolean { return this.waitsFor > 0 && this.phase === 'waits'; } /** he hit at it too early, and it landed: the next is a gentle one */ /** beside him, and he did not go there: so often since the last stone */ private away = 0; private lost = false; private learnt = 0; private sparked = false; private hasty = false; /** it rushes to his fist: so long already (s; 0: no), and from there */ private rush = 0; private rx = 0; private ry = 0; private early = false;
  /** the very first one, that only shows it: 'on' till it has landed; then the stone it sinks */ show: 'on' | 0 | 1 | 2 | null = 'on';
  /** the lava has come (0..1) */ spill = 0; /** the head is over the wall (0..1) */ head = 0; laughs = 0; gentle = false; still = 0; hits = 0; /** for the hands and tests: landed on him, landed beside */ landed = 0; whiffs = 0;
  hop: { x0: number; y0: number; to: number; t: number } | null = null; burn: { x0: number; to: number; t: number } | null = null; /** he shakes his head: no stone there (s) */ no = 0;
  private swings = -1; private blow = 0; private down = -1; private was = false; private meant = false; private pushT = 0; private push: -1 | 0 | 1 = 0; private fired = false; private side: 1 | -1 = -1; private idle = 0; private last = { x: 0, y: 0 };
  constructor(readonly one: WallRound, readonly need: number, readonly easy: boolean, /** so many stones stand as it begins */ readonly stands: number, /** and so many more did, till he laughed and it spilt: those he shakes off his own wall */ readonly shakes = 0) {
    const e = one.row.edge; this.stones = [2, 1, 0].map((k) => ({ x: e - FLOOR.w / 2 - k * FLOOR.apart, hot: 0, gone: NaN }));
  }
  /** at so many stones he asks what glows there: not into his first return */ private get asks() { return this.easy ? 2 : 4; }
  get N() { return this.easy ? FLOOR.easy : FLOOR.normal; }
  get red() { return  !this.easy && this.served > 3 ? FLOOR.later : FLOOR.holds; }
  get flies() { const q = FLOOR.quick; return this.gentle ? FLOOR.gentle : this.easy || this.served < q.from || this.cost >= FLOOR.mercy ? this.N.flies : this.rally ? q.back : q.flies; }
  get out() { return this.one.out; }
  again() { this.one.sets(this.stands); for (const q of this.stones) { q.hot = 0; q.gone = NaN; } Object.assign(this, { at: 1, phase: 'waits', t: 0, hold: 1.4, spill: 1, head: 1, laughs: 0, gentle: false, still: 0, hits: 0, hop: null, burn: null, no: 0, blow: 0, show: this.show === 'on' ? 'on' : null, hasty: false, away: 0, rally: 0, gets: 0, served: 0, single: false, talk: -1, waitsFor: 0, sorry: 0, owes: false, kept: false, rush: 0, down: -1, push: 0, fired: false, pushT: 0 }); }
  given() { const n = this.need - this.hits; if (n > 0) { this.hits = this.need; this.one.takes(n); } this.phase = 'waits'; this.hold = 9; this.show = null; }
  /** it comes down on the stone he is on */ get here(): boolean { return this.phase === 'flies' && this.to === this.at && !this.hop && !this.burn; }
  /** and a blow has it now */ get his(): boolean { return this.here && !this.rush && this.show !== 'on' && (this.gentle || this.t >= this.flies - Math.min(FLOOR.most, (this.hits ? this.N.open : this.N.first) + this.landed * FLOOR.learns)); }
  /** he dares: from here on it takes two */ get close(): boolean { return this.his && !this.gentle && this.t >= this.flies - FLOOR.near - 1e-6; }
  /** he holds his breath (0..1) */ get breath(): number { return this.here && !this.gentle && this.show !== 'on' ? Math.max(0, Math.min(1, (this.t - this.flies + FLOOR.breath) / (FLOOR.breath - FLOOR.near))) : 0; }
  /** the stone it goes to, from the first light on */ get lit(): number | null { return this.phase === 'tells' || this.phase === 'flies' || this.phase === 'back' ? this.to : null; }
  /** and where he must be (the very first one asks nothing) */ get aims(): number | null { return this.show === 'on' ? null : this.lit; }
  get holds() { return !!this.burn; }
  /** nothing here can cost a heart this moment: he stands on no red stone, and hops to none */ get winds(): boolean { return !this.burn && !this.stones[this.at].hot && !(this.hop && this.stones[this.hop.to].hot); }
  private there(i: number) { const q = this.stones[i]; return !!q && Number.isNaN(q.gone); }
  private hops(d: -1 | 1) { const to = this.at + d; if (this.hop || this.burn) return; if (!this.there(to)) { this.no = 0.35; this.out.push('no'); return; } this.hop = { x0: this.last.x, y0: this.last.y, to, t: 0 }; this.out.push('hops'); }
  private mouth() { const R = this.one.row; return { x: R.x - 62, y: R.floor - this.one.top - 26 }; }
  private throws() {
    const plan = this.easy ? FLOOR.goes.easy : FLOOR.goes.normal, held = this.push !== 0 && this.pushT > FLOOR.held, beside = this.show === 'on' || !this.gentle && !this.kept && (/* (a thumb that only pushes on asks for a way, and has it: no coal for him) */ held || (/* (on the cool stone it comes to him) */ this.away < FLOOR.comes && !this.isCool(this.at) && plan[Math.min(this.hits, plan.length - 1)] === 1)); this.to = this.at;
    if (beside) { const k = this.beside(); if (k !== null) this.to = k; else { this.phase = 'waits'; this.hold = 0.4; return; } }
    const G = this.easy ? FLOOR.returns.easy : FLOOR.returns.normal; this.kept = false; this.rally = 0; this.gets = this.show === 'on' || this.gentle || this.single ? 0 : G[Math.min(this.served, G.length - 1)]; if (this.show !== 'on' && !this.gentle) this.served++; this.single = false;
    this.phase = 'tells'; this.t = 0; this.out.push('tells');
  }
  /** the stone beside him that it can go to: one that is there, and black; by turns */
  private beside(): number | null { const can = ([this.side, -this.side] as const).map((d) => this.at + d).filter((i) => this.there(i) && !this.stones[i].hot); if (!can.length) return null; this.side = -Math.sign(can[0] - this.at) as 1 | -1; return can[0]; }
  /** the rally is over: so many stones are his */
  private falls(n: number, tell: GuardTell) { const k = Math.min(n, this.need - this.hits), was = this.hits; this.best = Math.max(this.best, this.rally); if (this.rally >= 3) tell.cue('again'); this.rally = 0; this.takes = k; if (k <= 0) return; this.hits += k; this.away = 0; this.one.takes(k); tell.got(k); if (was < this.asks && this.hits >= this.asks) this.owes = true; }
  /** Pokey has hit it: back to his nose, or into the wall */
  private struck() {
    this.rally++; this.gentle = false; if (this.gets > 0 && (this.learnt === 0 || (!this.easy && this.rally === 1 && !this.landed))) { this.learnt = 1; this.dared = false; } /* (the first one he gets back, however close: everybody is to see it) */ this.out.push(this.dared ? 'high' : 'tap'); this.x0 = this.x; this.y0 = this.y; this.t = 0; const to = this.dared || this.gets <= 0 || this.hits + this.rally >= this.need ? null : this.beside();
    if (to === null) { this.phase = 'home'; if (this.dared) this.rally++; } else { this.gets--; this.to = to; this.phase = 'back'; if (!this.easy && !this.isCool(this.at)) { if (this.sparked) { const q = this.stones[this.at]; q.hot = 0.001; q.spark = true; } /* (the first one he gets back at all: his stone stays black; DIRECT-63, the lead 12-30) */ this.sparked = true; } }
  }
  /** his stone goes under, and he hops out to a black one */
  private sinks(i: number) { this.burn = { x0: this.stones[i].x, to: [1, 0, 2].find((k) => k !== i && this.there(k) && !this.stones[k].hot) ?? [1, 0, 2].find((k) => k !== i)!, t: 0 }; }
  /** the middle one is cool now, and Dot says so as soon as he stands again: while the lava has him her card cannot come, and its time went by (ENG-W6LIGHTS: whole for 2.0 s) */ private tells = false;
  /** he has hurt Pokey, and is sorry: so long yet (s). Nothing flies, nothing is asked */ sorry = 0; private owes = false; /** the coal he kept in his mouth goes to Pokey's own stone */ private kept = false;
  /** this stone stays cool: things grow on it */
  isCool(i: number): boolean { return i === FLOOR.cool && this.cost >= FLOOR.mercy; }
  /** what it cost him, in hearts, in this round: two gone, and the middle stone is cool */
  cost = 0; private costs(x: number, tell: GuardTell) { const c = tell.missed(x); if (c === 'heart' && ++this.cost === FLOOR.mercy) { const q = this.stones[FLOOR.cool]; q.hot = 0; q.spark = false; if (!Number.isNaN(q.gone)) q.gone = Math.max(q.gone, FLOOR.back - 0.45); this.out.push('cools'); this.tells = true; } if (c !== 'nothing') { this.sorry = FLOOR.sorry; this.hold = Math.max(this.hold, FLOOR.sorry + 0.4); this.laughs = 0; } }
  private lands(tell: GuardTell) {
    const q = this.stones[this.to], him = this.to === this.at && !this.hop && !this.burn; this.phase = 'waits'; this.hold = FLOOR.landed; this.t = 0; this.out.push('splash');
    if (this.gentle) { this.gentle = false; return; } if (this.isCool(this.to)) { if (this.rally) this.falls(this.rally, tell); if (him) this.landed++; else { this.whiffs++; this.away++; } return; } q.hot = 0.001; q.spark = false; if (this.show === 'on') { this.show = this.to as 0 | 1 | 2; this.hold = FLOOR.seen; if (this.still > FLOOR.still) this.still = FLOOR.offers; /* (who only watched has a gentle one to begin with) */ return; } if (this.rally) this.falls(this.rally, tell); if (him) { this.single = true; this.landed++; this.hasty = this.early; } else { this.whiffs++; this.away++; }
  }
  step(dt: number, h: GuardHim, tell: GuardTell) {
    this.out.length = 0; const F = this.one.row.floor; this.last = { x: h.x, y: h.y }; this.one.settles(dt); this.lives(dt);
    // his thumb: a blow; a touch that was only a moment (it slid); a push, once for each time it is asked
    const n = h.swings ?? 0; if (this.swings < 0) this.swings = n; let blow = n !== this.swings, kick: -1 | 0 | 1 = 0; this.swings = n; if (blow) { if ((h.blow ?? '').startsWith('kick')) kick = h.facing < 0 ? -1 : 1; this.down = -1; }
    if (h.thumb) { this.down = this.down < 0 ? (this.was ? -1 : 0) : this.down + dt; if (this.down === 0) this.meant = this.here; else if (this.down > 0 && this.down < FLOOR.slid && this.here) this.meant = true; } else { if (this.down >= 0 && this.down <= FLOOR.short && this.meant) blow = true; this.down = -1; } this.was = h.thumb;
    if (h.pushes !== this.push) { this.push = h.pushes; this.pushT = 0; this.fired = false; } else this.pushT += dt;
    if (kick && !this.here) { blow = false; this.hops(kick); }
    if (this.push && !this.fired && (!this.here || this.pushT > FLOOR.slid)) { this.fired = true; if (!this.hop) this.hops(this.push); }
    this.still = blow || h.pushes || !h.grounded || this.burn ? 0 : this.still + dt; this.blow = blow ? FLOOR.alive : Math.max(0, this.blow - dt); this.idle = blow || h.pushes || this.waitsFor > 0 ? 0 : this.idle + dt; /* (nobody is idle who is being asked) */ if (this.idle > 10) tell.help(); this.sorry = Math.max(0, this.sorry - dt); if (this.owes && this.phase === 'waits' && !this.burn && !this.hop && !this.stones[this.at].hot && this.sorry <= 0) { this.owes = false; this.kept = true; tell.cue('wrist'); this.talk = 0; this.waitsFor = FLOOR.asks; this.answered = false; this.asked = 0; this.said = false; } if (this.talk >= 0) this.talk += dt; if (this.away >= FLOOR.comes) this.lost = true; if (this.lost && !this.burn && (this.talk < 0 || this.talk > 6)) tell.cue('light'); if (this.tells && !this.burn && this.sorry <= 0) { this.tells = false; tell.cue('cool'); }
    if (this.hop) { this.hop.t += dt; if (this.hop.t >= FLOOR.hop) { this.at = this.hop.to; this.hop = null; this.out.push('stands'); } }
    // the stones: red holds him a second
    this.stones.forEach((q, i) => {
      if (!Number.isNaN(q.gone)) { q.gone += dt; if (q.gone >= FLOOR.back) { q.gone = NaN; q.hot = 0; } return; }
      if (!q.hot) return; q.hot += dt; const on = this.at === i && !this.hop && !this.burn;
      if (on && q.hot >= this.red) { q.gone = 0; this.sinks(i); this.out.push('burnt'); if (this.show !== i) this.costs(q.x + 30, tell); else this.show = null; } else if (this.show === i && q.hot >= FLOOR.holds) { q.gone = 0; this.show = null; this.out.push('splash'); } else if (!on && q.hot >= (q.spark ? FLOOR.sparks : FLOOR.cools)) q.hot = 0;
    });
    if (this.burn) { this.burn.t += dt; if (this.burn.t >= FLOOR.sinks + FLOOR.out) { this.at = this.burn.to; const q = this.stones[this.at]; q.gone = NaN; q.hot = 0; this.burn = null; this.hold = Math.max(this.hold, 0.9); this.out.push('stands'); } }
    // (the very first one: he is to see it, not to have it. Where he hops, it does not go)
    if (this.show === 'on' && this.lit !== null && (this.hop?.to ?? this.at) === this.to && (this.phase === 'tells' || this.flies - this.t > FLOOR.turns)) { const me = this.to; this.to = [1, 0, 2].find((k) => Math.abs(k - me) === 1) ?? this.to; }
    // the coal
    if (!this.rush) this.t += dt; const m = this.mouth();
    if (this.phase === 'waits') {
      this.x = m.x; this.y = m.y; if (this.burn) return; if (this.owes) { this.still = 0; return; } /* (first he asks) */ if (this.waitsFor > 0) { if (!this.said && tell.told('wrist')) { this.asked += dt; if ((this.wants && blow) || this.asked >= FLOOR.silent) { this.said = true; tell.cue('no', blow); } } if (!this.answered && this.said && tell.told('no', 2)) { this.answered = true; this.waitsFor = Math.min(this.waitsFor, FLOOR.stays); } this.waitsFor -= dt; this.still = 0; this.hold = this.answered ? 0 : Math.max(this.hold, 0.2); return; } this.hold -= dt; if (this.hold > 0) return;
      if (this.still > FLOOR.still && this.show !== 'on') { if (this.still < FLOOR.offers) return; this.gentle = true; this.still = 0; } else if (this.hasty) this.gentle = true; this.hasty = false; this.throws();
    } else if (this.phase === 'tells') { this.x = m.x; this.y = m.y; if (this.t >= FLOOR.tells) { this.phase = 'flies'; this.t = 0; this.early = false; this.rush = 0; this.x0 = m.x; this.y0 = m.y; this.tx = this.stones[this.to].x; this.laughs = 0; this.out.push('comes'); } }
    else if (this.phase === 'flies' && this.rush) {
      this.rush += dt; const k = Math.min(1, (this.rush - dt / 2) / FLOOR.rush), b = (h.blow ?? '').startsWith('kick') ? FLOOR.foot : FLOOR.fist, to = this.one.row.x > h.x ? 1 : -1; this.x = this.rx + (h.x + b.x * to - this.rx) * k; this.y = this.ry + (h.y - b.y - this.ry) * k; if (k >= 1) { this.rush = 0; this.struck(); }
    } else if (this.phase === 'flies') {
      const u = Math.min(1, this.t / this.flies), q = this.stones[this.to]; this.tx += (q.x - this.tx) * Math.min(1, dt * 9); this.x = this.x0 + (this.tx - this.x0) * u; this.y = this.y0 + (F - 17 - this.y0) * u - 4 * FLOOR.arch * u * (1 - u);
      if (blow && this.here && !this.his) this.early = true; if (this.his && this.blow > 0) { this.dared = this.close; this.blow = 0; this.rush = dt / 2; this.rx = this.x; this.ry = this.y; this.out.push('meets'); }
      else if (this.t >= this.flies + (this.here ? FLOOR.grace : 0)) this.lands(tell);
    } else if (this.phase === 'back') {
      const u = Math.min(1, this.t / FLOOR.nose); this.x = this.x0 + (m.x - this.x0) * u; this.y = this.y0 + (m.y - this.y0) * u - 4 * 26 * u * (1 - u);
      if (u >= 1) { this.phase = 'flies'; this.t = 0; this.early = false; this.rush = 0; this.x0 = m.x; this.y0 = m.y; this.tx = this.stones[this.to].x; this.laughs = 0; this.out.push('nose'); tell.cue('can'); }
    } else { const u = Math.min(1, this.t / FLOOR.home), R = this.one.row, x1 = R.x - 44; this.x = this.x0 + (x1 - this.x0) * u; this.y = this.y0 + (F - 11 - this.y0) * u - 4 * 40 * u * (1 - u); if (u >= 1) { this.falls(this.rally, tell); const n = this.takes; this.phase = 'waits'; this.t = 0; this.hold = FLOOR.after; this.laughs = n > 1 ? 1.6 : 1.1; this.out.push('laughs'); } }
  }
  /** what goes on whoever plays: the lava comes, his head comes up, he laughs, somebody shakes his head */
  private lives(dt: number) { this.spill = Math.min(1, this.spill + dt / 0.7); this.head = Math.min(1, this.head + dt / 0.6); this.laughs = Math.max(0, this.laughs - dt); this.no = Math.max(0, this.no - dt); }
  rests(dt: number, h: GuardHim) {
    this.out.length = 0; this.last = { x: h.x, y: h.y }; if (this.spill === 0) { if (this.one.stones.length > this.stands + this.shakes) this.one.sets(this.stands + this.shakes); for (let i = 0; i < this.shakes; i++) this.one.tops(); } this.one.settles(dt); this.swings = h.swings ?? 0; this.was = h.thumb; this.down = -1; this.push = h.pushes; this.fired = true;
    const began = this.spill; this.lives(dt); if (began === 0) { if (this.one.paid) this.cost = Math.max(this.cost, 1); /* (a heart gone in round one counts: the middle stone is cool after the second in all) */ this.laughs = 1.2; this.out.push('spills'); // (he stands anywhere: to the nearest stone)
      this.at = this.stones.reduce((b, q, i) => (Math.abs(q.x - h.x) < Math.abs(this.stones[b].x - h.x) ? i : b), 0); this.hop = { x0: h.x, y0: h.y, to: this.at, t: 0 }; }
    if (this.hop) { this.hop.t += dt; if (this.hop.t >= FLOOR.hop) { this.at = this.hop.to; this.hop = null; } } if (this.phase !== 'waits') { this.phase = 'waits'; }
  }
  places(p: { x: number; y: number; vx: number; vy: number; grounded: boolean }): boolean {
    const F = this.one.row.floor; if (!this.spill) return false;
    const arc = (x0: number, y0: number, x1: number, u: number, up: number) => { p.x = x0 + (x1 - x0) * u; p.y = Math.min(F - (u > 0.97 ? 1 : 0), y0 + (F - y0) * u) - 4 * up * u * (1 - u); p.vx = 0; p.vy = 0; p.grounded = false; };
    if (this.burn) { const b = this.burn, to = this.stones[b.to].x; if (b.t < FLOOR.sinks) { p.x = b.x0; p.y = F - 1; p.vx = p.vy = 0; } else arc(b.x0, F, to, Math.min(1, (b.t - FLOOR.sinks) / FLOOR.out), FLOOR.outUp); return true; }
    if (this.hop) { arc(this.hop.x0, this.hop.y0, this.stones[this.hop.to].x, Math.min(1, this.hop.t / FLOOR.hop), FLOOR.up); return true; }
    // (he stands on his stone, and may hop on the spot: to the side goes only who asks for it)
    const c = this.stones[this.at].x, d = c - p.x; p.x += Math.abs(d) < 3 ? d : d * 0.35; p.vx = 0; return false;
  }
}
