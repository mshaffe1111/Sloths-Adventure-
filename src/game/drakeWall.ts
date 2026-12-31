/**
 * drakeWall — NOBODY IS HOME (9-10, round one; ENG-W5F, W8-PITCH-1's reference/design/v2/w9-10.md): he has heaped up all he owns and stands behind it, and thinks nobody sees him. A slow coal hops out over the wall
 * (tapCoal.ts has its rules). Tapped back, it knocks out the bottom stone, and the whole wall drops on its own foot; met in the air, as good as before it is down or out of his own jump, it takes two. As the wall drops he hangs where he was for a moment, and there are his
 * eyes; then he ducks. WHO DOES NOTHING gets him: he does nothing too, and very slowly two eyes come up. Whoever moves: gone. After a while he rolls one coal over, ever so gently.
 * Pure rules (no canvas, no engine, no stage): direct/drakeHarness.ts lays and casts it, drakeWallArt.ts draws it.
 */
import type { GuardHim, GuardRound, GuardTell } from './guardian.ts';
import { inReach, newCoal, stepCoal, TAP, type Coal, type CoalEvent, type TapCoalRow } from './tapCoal.ts';

export const WALL = {
  /** the stones, and how high and wide one is (px) */
  stones: 18, easyStones: 13, h: 18, w: 72,
  /** a stone falls (px/s2), each a little later than the one under it (s): it goes up through the wall like a zip; and of its speed so much is left as it lands */
  falls: 1500, zip: 0.014, bounce: 0.2,
  /** the wall drops, he hangs there with nothing before him (s: one stone, two), and then he is down again so fast (s) */
  hangs: [0.58, 0.85] as const, ducks: 0.12, /** and he starts: up by so much (px), so that his eyes are there with one stone as well */ starts: 20,
  /** in the air: down for no longer than this (s): a quick thumb has two stones, an ordinary one now and then */ fresh: 0.46,
  /** after the wall has dropped, so long till he answers (s); before each coal the light behind the wall shows so long (s) */
  answers: 0.6, tells: 0.4,
  /** from this stone on it goes to and fro once more: the first time the stone only comes loose, sticks out so far (px), and he answers so soon (s) */
  slips: 1, out: 20, soon: 0.3,
  /** HE NOTICES (the round is won): he ducks, and ducks, behind a wall that is too low; stops (s); that is seen; and he stands up, so long (s) */
  ducks0: 0.6, stops: 1.5, stands: 2, up: 0.7, /** who has seen it: all of it in so long (s) */ brief: 3, /** a coal that hops beside him and that he does not hit, though he is awake: after so long it swells and shivers, so long (s), and bursts; who is this near (px) is singed. Told before, and the first is free (the lead, 12-30) */ ripe: 1.4, swells: 1, singes: 96, clear: 84, /** HOT ONES, Normal: from his so-manieth coal on they swell as they come, and burst so soon after they are down (s), till one has cost Pokey a heart: then he is sorry, and throws none any more (the lead, 12-30: one moment in it that an ordinary hand can lose a heart to) */ hot: { from: 2, bursts: 0.48, /** (so long before that it lies still: who steps aside is out of it) */ lies: 0.2 }, /** the scene before: till the first coal; of that he draws breath (s) */ speech: 6.2, draws: 1.3,
  /** ONE LULL: when so many are out, no coal comes for once: is he still there? So he comes up by himself while one only waits for the next, and everybody has seen him (stones) */
  lull: 2,
  /** from so many on (of what this round needs, from the end) they come high */
  high: 2,
  /** a blow counts so long before it is in reach (s); a thumb down and off again within this is a blow, though it slipped too far for a tap (s) */
  early: 0.24, short: 0.42,
  /** the lava: his feet so far under the floor's edge, and he is burnt (px); hopped back so far from the edge (px), so long (s), so high (px) */
  burns: 12, back: 130, hop: 0.55, hopUp: 95,
} as const;
export const STILL = {
  /** he has done nothing for so long, and the coal has lain for so long: they begin to come up (s) */
  after: 2.5, lain: 0.5, /** (in the lull, where no coal comes anyway: sooner) */ lulls: 2,
  /** up: first only the tops of them, a moment there, then all of him that dares (s, s, s) */
  peeps: 0.55, waits: 0.35, rises: 0.7, /** the share of the way that is only a peep */ peep: 0.5,
  /** gone (s). Scared off by a step, not by a coal that hit: after so long of standing still he is there again, that much quicker, and no coal comes till then; nobody stands still for so long: the coal after all (s) */
  gone: 0.08, again: 1.2, bolder: 0.5, gives: 4, /** he has done nothing for so long: Dot says what to do (s) */ dot: 10, /** scared off so often with no coal in between: Dot says that he is shy; and so often, and he throws the next one all the same */ tells: 2, dares: 3,
  /** how high they stand over the wall (px) */
  up: 52,
  /** they have looked at him for so long: the coal that lies there goes out, so fast; and when it has been out for so long he rolls him a new one, gently (s) */
  dark: 0.35, fades: 0.45, offers: 0.4,
  /** slower than this he stands (px/s) */
  stands: 14,
} as const;
export interface WallRow { /** the wall's middle, the floor both stand on, the floor's edge before the lava, where he plays, and where the hall begins for Pokey (world x) */ x: number; floor: number; edge: number; plays: number; from: number }
export type WallEvent = 'glows' | 'comes' | 'lands' | 'hop' | 'tap' | 'high' | 'out' | 'thunk' | 'peep' | 'eyes' | 'gone' | 'dark' | 'offers' | 'burnt' | 'spikes' | 'no' | 'hops' | 'stands' | 'tells' | 'splash' | 'laughs' | 'spills' | 'loose' | 'gift' | 'leaps' | 'ducks' | 'copies' | 'boom' | 'pat' | 'clonk' | 'nudge' | 'meets' | 'tock' | 'pleased' | EndEvent;
/** (and what is heard of the end: drakeEnd.ts) */ export type EndEvent = 'white' | 'hiss' | 'breath' | 'pff' | 'sets' | 'spark' | 'foot' | 'leans' | 'rolls' | 'back' | 'sings' | 'nose' | 'cup' | 'has' | 'swells' | 'bursts' | 'cools';
/** a stone that is out: it flies off behind the wall */
/** half as high as a thing of the pile stands, turned by `a`: it lands on its lowest corner and tips over flat, never stands half in the floor (the lead, 12-30) */
export const tall = (a: number) => (Math.abs(Math.sin(a)) * WALL.w + Math.abs(Math.cos(a)) * WALL.h) / 2;
export interface Loose { /** which of the pile it is (the picture's own) */ k?: number; x: number; y: number; vx: number; vy: number; a: number; va: number; t: number }

export class WallRound implements GuardRound {
  readonly hurries = 0.4;
  readonly court: TapCoalRow; coal: Coal;
  /** each stone that stands, from the bottom: how high its foot is over the floor, how fast it goes (px, px/s), and how long it still waits (s) */
  stones: Array<{ up: number; v: number; wait: number; k: number }> = [];
  loose: Loose[] = [];
  /** how high his spikes' foot is over the floor */ top = 0; private hangs = 0;
  /** his eyes, 0 gone to 1 all up; and how long he has done nothing (s) */
  eyes = 0; still = 0; private lies = 0;
  /** the coal before him has gone out (0..1), and the one that he rolls over is there */ dark = 0; offered = false;
  /** the coal's turn waits so long (s); then its light shows */ hold = 0.5; glow = 0;
  /** how often he has come all the way up (the tests, the page) */ seen = 0;
  /** what happened this step, for who draws and sounds it */ readonly out: WallEvent[] = [];
  private swings = -1; private blow = 0; private down = -1; private air = false; private sinks = 0; private burn: { x0: number; y0: number; t: number } | null = null; private dropped = 0; private readonly ev: CoalEvent[] = [];
  constructor(readonly row: WallRow, readonly need: number, readonly easy: boolean, /** so many stand as it begins */ readonly stands: number = WALL.stones) {
    this.court = { x: row.plays, floor: row.floor, from: { x: row.x, up: 0 }, n: 999, beside: 0, ends: row.edge - 26 }; this.coal = newCoal(this.court); this.builds();
  }
  private builds() { this.stones = Array.from({ length: this.stands }, (_, i) => ({ up: i * WALL.h, v: 0, wait: 0, k: i })); this.top = this.high; this.loose = []; this.most = Infinity; this.fades = this.drop = 0; }
  /** how high the wall is now, where its last stone is */
  get high(): number { const q = this.stones.at(-1); return q ? q.up + WALL.h : 0; }
  again() { this.builds(); this.coal = newCoal(this.court); this.hangs = 0; this.eyes = 0; this.still = 0; this.lies = 0; this.dark = 0; this.offered = false; this.ripe = 0; this.hot = this.set = this.paid = false; this.hotly = 0; this.hold = 0.5; this.glow = 0; this.dropped = 0; this.sinks = 0; this.burn = null; this.blow = 0; this.down = -1; this.done = 0; this.stale = 0; this.looked = 0; this.lull = this.lulled = this.shy = this.wide = this.loose1 = this.gift = false; this.returns = 0; this.rise = 0; this.laughs = 0; }
  given() { this.knock(this.need - this.dropped); this.most = 2 * WALL.h + WALL.starts; } /* (in one blow: one after the other in one step they flew off as if glued. And he shows no more of his neck than after a double one, or it is a pillar) */ private most = Infinity;
  get glows() { return this.air && this.coal.phase !== 'spot' && inReach(this.coal, this.last) ? 2 : 0; }
  private last = { x: 0, y: 0, facing: 1, grounded: true };
  /** may he be hit now, as he stands (the hand) */
  get his(): boolean { return this.dark === 0 && inReach(this.coal, this.last); }
  get holds() { return !!this.burn; }
  /** nothing here can cost a heart this moment: no coal swells, and he is not at the lava's brink */ get winds(): boolean { return this.swells <= 0 && !this.burn && this.last.x < this.row.edge - 30; }
  /** hopped out of the lava: the push that walked him in takes him no further than where he stands, till his thumb asks anew. His fist is his all the while */ private stale: -1 | 0 | 1 = 0;

  /** (round two has the wall from here, drakeFloor.ts) so many stand; so many out; it moves */
  sets(n: number) { this.stones = Array.from({ length: n }, (_, i) => ({ up: i * WALL.h, v: 0, wait: 0, k: i + this.stands - n })); this.top = this.high; this.hangs = 0; this.loose = []; }
  takes(n: number) { this.knock(n); }
  settles(dt: number) { this.falls(dt); }
  /** the top one falls off, forward or back by turns */
  tops() { const q = this.stones.pop(); if (!q) return; const d = this.stones.length % 2 ? 1 : -1; this.loose.push({ x: this.row.x, y: this.row.floor - q.up - WALL.h / 2, vx: d > 0 ? 260 : -120, vy: -260, a: 0, va: d * 5, t: 0, k: q.k }); }
  /** `n` stones out at the bottom, the rest comes down */
  private knock(n: number) {
    const F = this.row.floor; for (let i = 0; i < n && this.stones.length > 1; i++) { const q = this.stones.shift()!; this.loose.push({ x: this.row.x, y: F - q.up - WALL.h / 2, vx: 620 - 90 * i, vy: -250 - 150 * i, a: 0, va: 9 + 5 * i, t: 0, k: q.k }); this.dropped++; }
    this.stones.forEach((q, i) => { q.wait = Math.max(q.wait, i * WALL.zip); }); this.hangs = WALL.hangs[Math.min(n, 2) - 1]; this.top += WALL.starts; this.drops++; this.sinks = Math.min(n, 3); this.out.push('out');
  }
  private falls(dt: number) {
    let thunk = false;
    this.stones.forEach((q, i) => {
      const at = i * WALL.h; if (q.up <= at && !q.v) return; if (q.wait > 0) { q.wait -= dt; return; }
      q.v += WALL.falls * dt; q.up -= q.v * dt; if (q.up <= at) { q.up = at; if (i === 0 && q.v > 100) thunk = true; q.v = q.v > 90 ? -q.v * WALL.bounce : 0; }
    });
    if (thunk) this.out.push('thunk');
    for (const q of this.loose) { q.t += dt; q.vy += 1300 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; const f = this.row.floor - tall(q.a); if (q.y > f && q.vy < 0) q.y = f; /* (on its way up a corner only lifts it) */ else if (q.y > f) { const hard = q.vy > 200; q.y = f; q.vy *= -0.42; q.vx *= 0.7; q.va *= hard ? 0.6 : 0; if (!hard) q.a += (Math.round(q.a / Math.PI) * Math.PI - q.a) * Math.min(1, dt * 12); q.y = Math.min(q.y, this.row.floor - tall(q.a)); } } this.loose = this.loose.filter((q) => q.t < 2.4);
    // (he hangs where he was; then he sees that there is nothing before him any more)
    if (this.hangs > 0) { this.hangs -= dt; if (this.hangs <= 0) this.out.push('spikes'); } else { const to = this.high; this.top = this.top > to ? Math.max(to, this.top - (Math.max(30, this.top - to) * dt) / WALL.ducks) : to; }
  }
  /** what of him is over the wall now (px): the hang, or the two eyes */
  get shows(): number { return Math.min(this.most, this.top - this.high + STILL.up * this.eyes); }
  private nothing(dt: number, h: GuardHim, moved: boolean, tapped: boolean, /** a tap, and the coal is hit by it */ hits: boolean) {
    const c = this.coal, was = this.eyes, S = STILL, spot = c.phase === 'spot'; this.still = moved ? 0 : this.still + dt; if (moved) this.looked = 0; this.lies = spot && !moved ? this.lies + dt : 0;
    // (his look ends as one moves, taps or has his coal. After a scare he waits: only a tap, or nobody ever standing still, brings the next one before he has looked again)
    if (this.lull && (this.offered || (this.shy ? tapped || this.still0 > S.gives : moved && this.still0 > 0.3 && !was))) { this.lull = false; this.shy = false; this.hold = Math.max(this.hold, 0.6); }
    this.still0 = this.lull && (!this.shy || !this.eyes) ? this.still0 + dt : 0; if (hits) this.shy = false;
    if (moved) { if (was > 0) { this.eyes = Math.max(0, was - dt / S.gone); if (was > 0.15 && !this.fled) { this.fled = true; this.out.push('gone'); if (!hits) { this.shy = true; this.still0 = 0; this.scares++; } } } else this.fled = false; if (this.dark > 0) { this.dark = 0; this.offered = false; this.leaves(0.35); if (this.shy) this.lull = true; } if (!spot) this.offered = false; return; }
    if (this.fled) { this.eyes = Math.max(0, was - dt / S.gone); if (!this.eyes) this.fled = false; return; }
    const quick = this.shy ? S.bolder : 1;
    if (this.hot) return; /* (a hot one is on its way: he waits for that) */
    if (this.still < (this.shy ? S.again : this.lull ? S.lulls : S.after) || (!this.eyes && !this.shy && this.lies < S.lain && !this.lull) || this.hangs > 0) return;
    if (this.eyes < S.peep) { this.eyes = Math.min(S.peep, this.eyes + (dt * S.peep) / (S.peeps * quick)); if (!was) this.out.push('peep'); if (this.eyes >= S.peep) this.wait = S.waits * quick; }
    else if (this.wait > 0) this.wait -= dt; else if (this.eyes < 1) { this.eyes = Math.min(1, this.eyes + (dt * (1 - S.peep)) / (S.rises * quick)); if (this.eyes >= 1) { this.seen++; this.out.push('eyes'); } }
    if (this.offered) return;
    if (this.eyes < 1 || (!spot && !this.lull)) return; this.looked += dt;
    if (this.looked > S.dark && !this.lull) { if (!this.dark) this.out.push('dark'); this.dark = Math.min(1, this.dark + dt / S.fades); }
    if (this.looked > S.dark + S.fades + S.offers) { this.offered = true; this.dark = 0; Object.assign(c, { phase: 'away', t: TAP.sulk, sulks: true, sniffed: true, loft: 0, run: 0, x: this.row.x, far: 1 }); c.arc.T = 0; this.hold = 0; this.gift = true; this.out.push('offers'); }
  }
  private fled = false; private wait = 0; /** s they have looked at him */ private looked = 0; private still0 = 0;
  /** the coal is behind the wall again, and comes after so long (s) */
  private leaves(s: number) { const c = this.coal; c.phase = 'away'; c.t = 0; c.arc.T = 0; c.sulks = false; c.far = 1; this.hold = s; }
  step(dt: number, h: GuardHim, tell: GuardTell) {
    this.out.length = 0; const c = this.coal, R = this.row, r = this.court; this.last = { x: h.x, y: h.y, /* (he turns to it as he hits: whichever way he looked) */ facing: c.x < h.x ? -1 : 1, grounded: h.grounded };
    // (his blow, from the moment his thumb asked for it. And a thumb that was on the glass for a moment only, and slipped: that was one too)
    const n = h.swings ?? 0; if (this.swings < 0) this.swings = n; let blow = false; if (n !== this.swings) { this.swings = n; /* (a thumb laid down to rest, before the coal was his, ends in a great blow of its own by itself: that is nobody's answer) */ blow = !(this.down > WALL.short && !h.pushes && !this.meant); if (blow) this.down = -1; }
    if (h.thumb) { this.down = this.down < 0 ? (this.was ? -1 : 0) : this.down + dt; if (this.down === 0) { this.watched = this.eyes > 0.3; this.pushed = false; } if (h.pushes) this.pushed = true; if (this.down >= 0 && this.down <= WALL.early) this.meant = this.his; } else { if (this.down >= 0 && this.down <= WALL.short && !(this.watched && this.pushed)) { blow = true; this.slipped = this.meant; } this.down = -1; } this.was = h.thumb;
    if (blow && !this.blow && !this.near(c)) this.trial = true; this.blow = blow ? WALL.early : Math.max(0, this.blow - dt); if (this.trial && !this.blow) { this.trial = false; this.wide = true; /* (it hit nothing) */ } if (!this.blow) this.slipped = false;
    // (it was going out as he hit it: it burns again)
    if (this.dark > 0 && this.dark < 1 && this.blow > 0 && this.near(c)) this.dark = 0;
    if (this.stale && h.pushes !== this.stale) this.stale = 0;
    this.speech(dt, blow); this.falls(dt); this.laughs = Math.max(0, this.laughs - dt); if (this.still > STILL.dot && !this.helpWaits) tell.help();
    // (scared off again and again with no coal in between: Dot says why; and once more, and he dares all the same. Who took a small step every three seconds had none for fifty: DIRECT-65, 12-30)
    if (this.scares >= STILL.tells && c.phase === 'away') { tell.cue('shy'); if (this.scares >= STILL.dares && this.lull) { this.lull = this.shy = false; this.hold = Math.max(this.hold, 0.6); } }
    if (this.speaks) this.still = 0; this.nothing(dt, h, this.speaks || blow || (!this.stale && (h.pushes !== 0 || Math.abs(h.vx) > STILL.stands)) || !h.grounded || !!this.burn, blow, blow && this.near(c));
    this.ripens(dt, h, tell);
    // (lava: he hops out of it by himself)
    if (this.burn) { this.burn.t += dt; if (this.burn.t >= WALL.hop) this.burn = null; } else if (h.x > R.edge - 14 && h.y > R.floor + WALL.burns) { this.burn = { x0: h.x, y0: h.y, t: 0 }; this.stale = h.pushes; this.out.push('burnt'); tell.missed(h.x + 40); }
    if (this.dark > 0) return;
    // (behind the wall: a breath, a light, and over it comes)
    if (this.lull && c.phase === 'away') return;
    if (c.phase === 'away' && c.t >= c.arc.T) { if (this.hold > 0) { this.hold -= dt; if (this.hold < WALL.tells) { if (!this.glow) this.out.push('glows'); this.glow = 1 - Math.max(0, this.hold) / WALL.tells; } if (this.hold > 0) return; } r.from.x = R.x; r.from.up = this.high + 30; if (this.need - this.dropped <= WALL.high && !this.offered) c.loft = 1; c.t = Math.max(c.t, TAP.sulk); }
    else if (c.phase === 'wait') { if (this.hold > 0) { this.hold -= dt; if (!this.speaks || this.hold < WALL.tells) this.glow = Math.min(1, this.glow + dt / WALL.tells); return; } r.from.x = R.x; r.from.up = this.high + 30; c.y = R.floor - r.from.up; }
    else if (this.nosy) { r.from.up = this.high + 26; r.from.x = R.x - 30; } else { r.from.up = WALL.h / 2; r.from.x = R.x - WALL.w / 2 - 8; }
    if (c.phase === 'come') this.glow = Math.max(0, this.glow - dt * 4);
    this.air = c.phase === 'come' || (c.phase === 'hops' && (this.landed < WALL.fresh || !h.grounded)); this.landed += dt; const hit = this.blow > 0 && this.near(c);
    stepCoal(c, r, dt, hit && this.slipped ? { ...this.last, x: c.x - 40 * this.last.facing, y: Math.max(h.y, c.y) } : this.last, hit ? 'tap' : null, this.easy, this.ev);
    for (const e of this.ev) {
      if (e === 'tap') { this.blow = 0; this.two = this.air && !this.wide; this.trial = this.wide = false; c.run = Math.min(c.run, 2); this.offered = false; this.out.push(this.two ? 'high' : 'tap'); if (this.nosy) { this.hangs = 1.5; this.top += 44; this.drops++; } }
      else if (e === 'home') { this.returns++; const gift = this.gift; this.gift = false; if (this.returns < 4) tell.cue(['', 'tidy', 'speech', 'place'][this.returns]); if (gift) this.laughs = 1.2;
        if (this.dropped >= WALL.slips && !this.loose1) { if (this.nosy) { tell.cue('ow', true); this.loose1 = true; this.laughs = 1.1; this.hangs = 0.7; this.out.push('nose', 'loose'); this.leaves(WALL.soon + WALL.tells + 0.1); continue; } this.loose1 = true; this.hangs = 0.42; this.top += 34; this.drops++; this.out.push('loose'); this.leaves(WALL.soon + WALL.tells); continue; } this.loose1 = false; const k = Math.min(this.two ? 2 : 1, this.need - this.dropped); this.knock(k); tell.got(k); this.leaves(WALL.answers + WALL.hangs[Math.min(k, 2) - 1] + WALL.tells); if (!this.lulled && this.dropped >= WALL.lull && this.dropped < this.need) { this.lulled = this.lull = true; } }
      else if (e === 'comes') { this.scares = 0; this.wide = false; this.hot = !this.easy && !this.paid && !this.offered && !this.gift && !this.speaks && !this.nosy && this.returns >= WALL.hot.from; this.hotly = this.lay = 0; this.set = false; this.out.push('comes'); if (this.hot) this.out.push('swells'); if (this.offered) tell.cue('hello'); } else if (e === 'lands' || e === 'hop') { if (e === 'lands') this.landed = 0; this.out.push(e); }
    }
  }
  /** as it came down the two were looking at each other; and it pushed: then it was a step, to see what he does, and no tap that slid */ private watched = false; private pushed = false;
  /** the coal was his as his thumb came down */ private meant = false; /** and that was a tap that slid: it counts from where he stood as he put it down */ private slipped = false;
  private near(c: Coal): boolean { return inReach(c, this.last) || (this.slipped && (c.phase === 'hops' || c.phase === 'spot')); }
  /** a step has scared him off: he is up again the sooner */ shy = false; /** so often since the last coal came */ private scares = 0;
  /** "Tap it back!" is true only while there is one to tap */ get helpWaits(): boolean { return !(['come', 'hops', 'spot'] as string[]).includes(this.coal.phase) || this.dark > 0; }
  /** he has stopped to look; and he does so once */ lull = false; private lulled = false;
  /** a tap that has hit nothing yet; one hit nothing since this coal set out: who hammers has one stone, never two */ private trial = false; private wide = false;
  /** s since it came down */ private landed = 0;
  private two = false; private was = false; private done = 0;
  /** the bottom stone sticks out: the next one takes it */ loose1 = false; /** he rolled this one over himself, a present: hit back, he laughs (s) */ gift = false; laughs = 0; private returns = 0;
  /** Pokey has seen him stand up before (the cast asks the engine) */ known = false; get brief(): number | undefined { return this.known ? WALL.brief : undefined; }
  /** he has seen that it hides him no more, and stands up (0..1) */ rise = 0; get blind(): boolean { return this.done > 0 && this.done < WALL.stops; }
  /** how often the wall has dropped: he looks another way each time */ drops = 0;
  /** it has hopped beside him so long, unhit (s); and how far it has swollen (0..1) */ private ripe = 0; private pin = 0; private set = false; /** s since it came down */ private lay = 0; /** this one is hot; and he throws no more of them */ private hot = false; /** one of them has cost him a heart */ paid = false; private hotly = 0;
  get swells(): number { if (this.hotly > 0) return this.hotly; return Math.max(0, Math.min(1, (this.ripe - WALL.ripe) / WALL.swells)); }
  private ripens(dt: number, h: GuardHim, tell: GuardTell) {
    if (this.hot) {
      const q = this.coal, R = this.row, cold = () => { this.hot = this.set = false; this.hotly = 0; }; if (q.phase === 'come') { this.hotly = Math.min(0.65, this.hotly + (dt * 0.65) / 0.8); return; }
      if ((q.phase !== 'hops' && q.phase !== 'spot') || this.eyes > 0) cold(); /* (hit; or he looks, and it goes out) */
      else {
        this.lay += dt; if (this.lay > WALL.hot.bursts - WALL.hot.lies) { if (!this.set) { this.set = true; this.pin = q.x; } q.x = this.pin; q.arc.x0 = q.arc.x1 = this.pin; } this.hotly = Math.min(1, 0.65 + (0.35 * this.lay) / WALL.hot.bursts);
        if (this.lay >= WALL.hot.bursts) { cold(); this.out.push('bursts'); if (Math.abs(h.x - q.x) < WALL.singes && h.y > R.floor - WALL.clear && tell.missed(q.x) === 'heart') this.paid = true; this.leaves(0.5); } return;
      }
    }
    const c = this.coal; const by = c.phase === 'spot' || c.phase === 'hops'; if (!by || this.speaks || this.offered || this.gift || this.lull || this.dark > 0 || this.eyes > 0) { if (!by || this.eyes > 0) this.ripe = 0; return; }
    if (this.still > 1.6 && this.ripe < WALL.ripe) return; /* (who stands still is shy with him: no coal bursts for that) */ const was = this.ripe; this.ripe += dt; if (was < WALL.ripe && this.ripe >= WALL.ripe) { this.out.push('swells'); this.pin = c.x; tell.help(); } if (this.ripe >= WALL.ripe) { c.x = this.pin; c.arc.x0 = c.arc.x1 = this.pin; } /* (now it comes after him no more: who steps aside is out of it) */
    if (this.ripe >= WALL.ripe + WALL.swells) { this.ripe = 0; this.out.push('bursts'); if (Math.abs(h.x - c.x) < WALL.singes && h.y > this.row.floor - WALL.clear) tell.missed(c.x); this.leaves(1.1); }
  }
  /** the last stone's first coal: he wants to hit it back, and it bumps on his nose. He is thrilled */
  get nosy() { return this.need - this.dropped === 1 && !this.loose1 && !this.gift && this.dropped >= WALL.slips; }
  /** THE SCENE BEFORE, once: "There is nobody here." "All right. I'll wait." He draws breath for his speech, his spikes go up with it, and a coal slips out. A tap has it sooner; who has seen it has no wait at all */
  speaks = false; private before = 0; draws = 0;
  begins() { this.speaks = true; this.before = WALL.speech; this.hold = WALL.speech; }
  private speech(dt: number, hurry: boolean) { if (!this.speaks) return; if (hurry && this.before > WALL.draws) { this.before = WALL.draws; this.hold = WALL.draws; } const was = this.before; this.before -= dt; if (was > WALL.draws && this.before <= WALL.draws) this.out.push('breath'); this.draws = this.before < WALL.draws ? Math.min(1, (WALL.draws - Math.max(0, this.before)) / (WALL.draws * 0.8)) : 0; if (this.before <= 0) { this.draws = Math.max(0, 1 + this.before / 0.25); if (this.before < -0.25) { this.speaks = false; this.draws = 0; } } }
  /** how many stones the last blow took (the page's sound) */ get took(): number { return this.sinks; }
  /** not played: the wall comes to rest; and when it is won he comes up by himself, and stays */
  /** the round is over and a coal is still there (it was given him): it drops, goes out, and is no more (0..1), before the wall comes down to a head. It was gone at once (ENG-W5H, 12-31) */ fades = 0; private drop = 0;
  private goesOut(dt: number) { const c = this.coal, r = this.row.floor - TAP.r; if (c.phase !== 'come' && c.phase !== 'hops' && c.phase !== 'spot') return; if (c.y < r) { this.drop += 1500 * dt; c.y = Math.min(r, c.y + this.drop * dt); } this.dark = Math.min(1, this.dark + dt / 0.5); if (this.dark >= 1) this.fades = Math.min(1, this.fades + dt / 0.4); if (this.fades >= 1) this.leaves(9); }
  rests(dt: number, h: GuardHim) { this.goesOut(dt); this.out.length = 0; this.swings = h.swings ?? 0; this.was = h.thumb; this.down = -1; this.blow = 0; const won = this.dropped >= this.need; this.falls(dt); if (won) { const d = (this.done += dt * (this.known ? 1.45 : 1)), W = WALL; this.glow = 0; this.laughs = Math.max(0, this.laughs - dt); this.eyes = d < W.ducks0 ? 0 : d < W.stops - 0.35 ? 0.86 - 0.34 * Math.max(0, Math.sin((d - W.ducks0) * 10.4)) : Math.min(1, this.eyes + dt * 2); this.rise = Math.max(0, Math.min(1, (d - W.stands) / W.up)); } else this.eyes = Math.max(0, this.eyes - dt / STILL.gone); if (this.burn) { this.burn.t += dt; if (this.burn.t >= WALL.hop) this.burn = null; } }
  places(p: { x: number; y: number; vx: number; vy: number; grounded: boolean }): boolean {
    // (nobody gets past his wall, however far he leaps or strikes: he comes down in the lava before it, and hops out)
    const b = this.burn, R = this.row, wall = R.x - WALL.w / 2 - 16; if (!b && p.x > wall) { p.x = wall; p.vx = Math.min(0, p.vx); } if (!b) { const x = R.edge - WALL.back; if (this.stale && (p.x - x) * this.stale > 0) { p.x = x; p.vx = 0; } return false; } const u = Math.min(1, b.t / WALL.hop), x1 = R.edge - WALL.back;
    p.x = b.x0 + (x1 - b.x0) * u; p.y = Math.min(R.floor - (u > 0.98 ? 1 : 0), b.y0 + (R.floor - b.y0) * u) - 4 * WALL.hopUp * u * (1 - u); p.vx = 0; p.vy = 0; p.grounded = false; return true;
  }
}
