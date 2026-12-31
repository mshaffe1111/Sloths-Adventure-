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
  /** half of a column of wind, and half of her shadow (px) */ lane: 110, shadow: 86, /** and it draws him to its middle (1/s), till his thumb has pushed outward for so long (s): then it lets go, and helps him out (px/s) */ draws: 3.6, lets: 0.15, helps: 170, /** who comes into it running is caught all the same: only after so long in it does a thumb count that was down before (s) */ caught: 0.5, /** WHOM THE WIND HAS CAUGHT IT CARRIES (12-31): for so long, and while he is below her, it does not let him out at its side, whatever his thumb does (s). He ran into it, hopped, his thumb still pushed, and he shot out at the other side before he was up: more than half of all the winds a slow child missed */ grips: 0.8,
  /** so high a hop goes (px) */ hop: 140,
  /** a wind does not go out under who is still rising in it, but for so long and no more (s): under her wings he only bobs up and down, and it held him there for good */ holds: 1.6,
  /** no wind brings the middle of him nearer to a wall than this (px) */ wall: 22, /** her ledge: so far from the middle of the nest to its end, and so far under the nest's rim its underside (px). It is stone: he goes round it on his way up, and so does the egg */ ledge: { half: 74, under: 97 },
  /** he comes up under her: her belly is so far under her back (px); he is knocked down (px/s), and no wind has him for so long (s) */ belly: 66, /** and half of that is so wide (px) */ body: 78, knocks: { down: 240, off: 0.6 }, /** she shrinks from his head: so far, so fast, and stays there so long (px, px/s, s) */ flinches: { far: 165, speed: 620, lasts: 1.5 }, /** his height (px) */ tall: 89,
  /** the wind reaches so far over her back (px) */ over: 105, /** and so far a leaf carries him from there down to her (px) */ glides: 270,
  /** on the ground she sits like a hen: her back is so high (px) */ sits: 58,
  /** her dive: down, and up again to her place (s); her place: so far beside the wind she has left (px) */ dive: 0.42, pull: 0.85, beside: 245,
  /** how high she flies in each round, before he has been on her (px) */ flies: [226, 242, 250],
  normal: { rests: 1.5, tell: 1.02, locks: 0.55, /** (every wind she leaves blows the same time: the first ones blew longer, and after a hit longer again, and nobody could see why. The lead's rule 12, 12-30) */ wind: 4.2, chime: 1.1, blows: 4.6, roams: 28, under: 72, falls: 5.4, reach: 0 },
  easy: { rests: 2, tell: 1.8, locks: 0.8, wind: 5.2, chime: 1.5, blows: 5.2, roams: 22, under: 84, falls: 6.6, reach: 26 },
  /** from the second landing on she comes twice in a row, on Normal: the second one so long after the first, his shadow under him from the moment the first has struck (s): a whole second (rule 12). After the second landing twice more. She aims where he is going: who runs on runs into it, who stops or turns does not (s of his way, px at the most) */ again: 1.2, /** so many more of them in one rush, at the most, and never more than he has been on her */ rush: [1, 1, 0], /** the first of them all is seen longer: he does not know yet that there is a second (the lead, 12-30) */ firstAgain: 1.42, leads: { by: 0.8, most: 230 },
  /** SHE COMES IN LOW (the lead, 12-30): once after each of his first two landings of round two she skims along the floor, wings out. Aside is no use then: he has to be higher than she is. Her back is so high (px); she comes down to her place in so long, so far from him, and is seen there so long, the first time longer (s, px, s); so fast (px/s).
   *  Coming down on her he is caught so far to both sides of her middle, from so low on; and she has him only as the middle of her goes by, and he is no higher than that (px). The first time she stops short before who has not hopped, so far from him, ruffled for so long (px, s) */
  low: { h: 54, comes: 0.8, off: 430, waits: { normal: 1.1, easy: 1.7, first: 1.5 }, speed: { normal: 540, easy: 400 }, catches: 24, over: 14, /** she has him only once her middle is so far past him: who is late by a hair is still over her (px) */ past: 54, /** the second time she turns at the wall and comes back, so often */ back: 1, stops: 108, ruffled: 0.7 },
  /** as a round opens, for the eye alone: the last round's winds die in so long; the chimes are up in so long; she has turned, or got up from the floor, in so long (s) */ opens: { dies: 0.6, posts: 0.55, turns: 0.4, gets: 0.75 },
  /** in round two: who stands still under her so long (s), and not at the chime that rings, has her shadow on him */ idle: 4, /** and never before she has been up there so long (s): she has just said that she stays */ stays: 6.2,
  /** after so many winds he did not come up on, in round two, she is tired: `tired` */ lower: 2, /** ROUND TWO HAS AN END FOR WHO ONLY STANDS (the lead after DIRECT-65's cold read, 12-30). Normal: after so many she is herself again, and comes for him */ rested: 4, /** Easy: with each more she sinks so much lower, and never lower than this (px); after the frame's six she gives in (GUARD.gives) */ sinks: 24, lowest: 100, /** the egg: after so many that came down beside him she sets it on his head herself */ sets: 4, /** in so long, and so high over the way there (s, px) */ brings: { secs: 2.4, over: 90 },
  /** the egg: round the edge of the nest first (s), and then down: from so high; it sways so far (px) */ egg: { rolls: 2, /** she comes so far under it (px): what she says there stood before the egg, upright */ below: 165, /** it comes down so far from where he stands, at the least; so far, if there is room (px) */ least: 95, off: 185, /** and so far from the middle of him it touches his hands */ hands: 150, sways: 90, catches: 52, /** THE WINDS HAVE IT FIRST (the lead, 12-30: that joins round two to round three): so often it is carried on to the next lane, and once less after each egg he missed: help one sees; out of the nest into the first of them (s); how high it dances there (px); so long in each before the next chime rings; and over to the next, so far over that (s, px) */ carries: { normal: 1, easy: 2 }, /** NORMAL, TWICE IN A ROW (the lead, 12-30: instead of one run of 2 s): it sits on his head so long, then the other side's chime rings, and that wind takes it off him and over there (s). Missed there, it is back in the nest, and the first one counts */ stays: 0.9, drops: 0.9, dances: 292, waits: 1, over: 1.5, leaps: 46 },
} as const;
export type SkyNum = (typeof SKY)['normal' | 'easy'];
export interface SkyRow { x0: number; x1: number; floor: number; /** the middles of the three lanes */ lanes: readonly [number, number, number]; /** where the nest is, over the floor */ nest: { x: number; h: number } }
export type SkyMode = 'glides' | 'marks' | 'dives' | 'turns' | 'pulls' | 'ridden' | 'catches' | 'down' | 'lows' | 'waits' | 'skims' | 'baulks';
export interface Wind { x: number; t: number; lasts: number; top: number; /** the lane it is, or -1: what she left */ lane: number; /** it has waited so long for him who was on his way up in it (s) */ held: number }

/** the sky as it is, one for all three rounds: her, the winds, the egg */
export class Sky {
  mode: SkyMode = 'glides'; t = 0; x: number; h: number; d: 1 | -1 = -1; storeys = 0; round = 0; /** her place between two dives */ place: number;
  /** her shadow: where, and does it still follow */ mark: { x: number; fixed: boolean } | null = null; readonly winds: Wind[] = [];
  /** the lanes: which rings, since when */ rings: { lane: number; /** rung in with it, and it blows under her: -1, none */ other: number; t: number } | null = null; private last = -1; private pause = 0; private rang = false; both = false; private from = { x: 0, h: 0 }; private dives = 0; /** dives since he was last on her */ private lost = 0; private feet = 0; /** he is higher than she */ above = false; over = 0;
  /** which way she looked when he last came down on her: there her words stay, though she turns away */ side: 1 | -1 = 1;
  /** she has landed on him, and said so (once). It costs from the first time on: her very first dive went beside him, and showed it all */ taught = false; /** he sat on her and was tipped off: round two, she comes down for him before she lets anything ring */ private angry = false;
  /** how far she is tipped over (rad, in the picture's own sense) */
  get tilt() { const r = this.rider; return r?.how === 'slides' && r.t > 0.4 ? -this.d * SKY.tilts * Math.min(1, (r.t - 0.4) * 3) : 0; }
  /** he sits on her, since (s), and where on her */ rider: { t: number; dx: number; /** what she does about it */ how: 'sinks' | 'bucks' | 'asks' | 'slides' | 'stares' } | null = null; landed = 0; /** he has come up under her: so long no wind has him (s) */ bumped = 0; knocked = false; /** his thumb has pushed him out of a wind so long (s), and which way */ out = { t: 0, d: 0 }; private inWind = 0; /** a wind has carried him, and he has not been on the ground since */ private aloft = false; /** the wind he hangs in: it does not go out under him before he is higher than she is */ private his: Wind | null = null; /** this round has gone on so long (s) */ private age = 0; /** her second dive of a rush, so long after the first */ private after = SKY.again as number; private rushed = false; private idle = 0; /** he reaches for the egg */ hands = false; private lostEggs = 0; thrown = 0; misses = 0; /** (round two) he has come up under her so often; from the second time on she shrinks from him, and so long */ private bumps = 0; /** the second one of a rush has struck him: she has had him with it, and comes once from then on */ private had = false; flinch: { x: number; t: number } | null = null; private flees(x: number) { const s = this.x === x ? (x < this.mid ? 1 : -1) : this.x > x ? 1 : -1, to = x + s * SKY.flinches.far; return to < this.R.x0 + SKY.wing || to > this.R.x1 - SKY.wing ? x - s * SKY.flinches.far : to; } /** (round two) she has been tired once: from then on she is, to the end of the round */ worn = false; /** a wind blew without him: it counts, and is no blow (the cast is quiet about it) */ soft = false; /** she has come down on him, rested: her wind is there now, and Dot says what to do with it */ private thumbs = false; /** it has been given him: she comes down, and stays there */ gave = false; private wasUp = false; shy = 0; /** strikes after the first, so far */ private more = 0;
  egg: { mode: 'nest' | 'rolls' | 'dances' | 'falls' | 'sits' | 'his' | 'hers' | 'brings'; t: number; /** he has had it once */ had?: boolean; x: number; h: number; /** where it comes down */ to: number; /** the wind that has it, how often it has been carried on, and where it came from, in so long (s) */ lane: number; carried: number; fromX: number; fromH: number; takes: number } = { mode: 'nest', t: 0, x: 0, h: 0, to: 300, lane: 2, carried: 0, fromX: 0, fromH: 0, takes: 1 };
  /** her low flight: the side she comes from, where she begins and ends, whether it is the first of all, and whether he has been passed */ low: { s: 1 | -1; from: number; to: number; soft: boolean; by: boolean; /** she still turns so often */ back: number; hit?: boolean } | null = null; private lowKnown = false; /** after so many landings she has flown it (this round) */ private flown = 0; /** tipped off, he has not been on the ground yet */ private owes = false; /** and she has shrugged him off once already */ private shrugged = false;
  readonly log: string[] = [];
  constructor(readonly R: SkyRow, readonly n: SkyNum, readonly easy: boolean, /** so many landings end round two */ private readonly need: number) { this.place = R.x1 - 210; this.x = this.place; this.h = SKY.flies[0]; }
  get mid() { return (this.R.x0 + this.R.x1) / 2; }
  /** so long nothing of Dot's has been up (s; the cast says it: 0 while a line of hers stands) */ quiet = 9;
  /** what waits to be said till Dot is through: two lines of hers within a breath, and the second was gone before it could be read, or never came (ENG-W6LIGHTS on the page, 12-30) */
  private due: Array<{ cue: string; t: number }> = [];
  private later(cue: string) { this.due.push({ cue, t: 0 }); }
  private speaks(dt: number, tell: GuardTell) {
    for (const d of this.due) d.t += dt;
    /* (each only as long as it is true: she is low; there is a wind to hold the thumb up in) */ this.due = this.due.filter((d) => d.t < 7 && (d.cue === 'holds' ? this.winds.some((w) => w.lasts - w.t > 1.6) : this.tired));
    const d = this.due[0]; if (!d || this.comes || (this.aloft && d.cue !== 'tired') /* (he is on his way up: he does it already) */ || this.quiet < (d.cue === 'tired' ? 0.2 : 1.2)) return; this.due.shift(); if (d.cue !== 'tired') this.quiet = 0; tell.cue(d.cue);
  }
  /** no time for Dot's help: her shadow is out for him, he is in a wind already, or another line is up, was just now, or comes first */
  get full() { return this.comes || this.aloft || this.due.length > 0 || this.quiet < 4; }
  /** where she lies down beside him as she gives in, and which way she looks there: at him. Settled once */
  landing(px: number): { x: number; d: 1 | -1 } { return (this.lands0 ??= { x: px + (px > this.mid ? -230 : 230), d: px > this.mid ? 1 : -1 }); }
  private lands0: { x: number; d: 1 | -1 } | null = null;
  /** where she will be in the next three seconds, as far as she knows it herself (px) */
  get goals(): number[] {
    const up = this.mark && this.mode !== 'glides' ? this.aside(this.mark.x) : this.mode === 'glides' && this.round > 0 ? this.x : this.place; if (this.round !== 1 || this.tired) return [up, ...(this.tired ? [this.spot] : [])];
    const t = this.mode === 'glides' ? this.t : 0, reach = (this.R.x1 - this.R.x0) / 2 - SKY.wing - 30; return [up, ...[1, 2, 3].map((s) => this.mid + Math.sin((t + s) * (this.easy ? 0.42 : 0.55)) * reach)];
  }
  /** her shadow is out for him, or will be at once */
  get comes() { return this.angry || !!this.mark || !!this.low; }
  /** how high she means to be */
  get flies() { return SKY.flies[this.round] - SKY.storey[this.round] * this.storeys; }
  /** NOTHING JUMPS AS A ROUND OPENS (ENG-W5H's jump test, 12-31): what was there dies away, for the eye alone: these winds lift nobody any more, this shadow is nobody's; so long yet, of so long (s) */
  readonly gone: { winds: Array<{ w: Wind; top: number; cut: boolean }>; mark: { x: number; fixed: boolean } | null; left: number } = { winds: [], mark: null, left: 0 };
  /** the chimes, 0 to 1: they come up out of the floor as round two opens, and again when she has lain there and they had gone */ posts = 0;
  /** since a round has opened (s): her picture turns and gets up out of the one before */ opened = 99;
  private seen(dt: number) {
    this.opened += dt; this.gone.left = Math.max(0, this.gone.left - dt); for (const q of this.gone.winds) q.w.t += dt * 0.3; if (this.mode === 'down') { if (this.t >= 1) this.posts = 0; } else if (this.round > 0) this.posts = Math.min(1, this.posts + dt / SKY.opens.posts);
  }
  sets(i: number) {
    if (i > 0) { this.gone.winds = this.winds.filter((w) => w.t < w.lasts).map((w) => ({ w, top: this.topOf(w), cut: this.covers(w.x) })); this.gone.mark = this.mark && this.mode !== 'pulls' ? { ...this.mark } : null; this.gone.left = SKY.opens.dies; this.opened = 0; }
    this.round = i; this.storeys = 0; this.mark = null; this.winds.length = 0; this.rings = null; this.rider = null; this.pause = 0; if (i !== 1) this.worn = false; this.misses = this.worn ? SKY.lower : 0; this.shy = 0; this.more = 0; this.idle = 0; this.hands = false; this.bumped = 0; this.both = false; this.last = -1; this.angry = false; this.rang = false; this.his = null; this.aloft = false; this.age = 0; this.low = null; this.flown = 0; this.owes = false; this.shrugged = false; this.gave = false; this.flinch = null; this.bumps = 0; this.due = []; this.lands0 = null; this.to('glides');
    const R = this.R; this.egg = { mode: 'nest', t: 0, x: R.nest.x, h: R.nest.h, to: 300, lane: 2, carried: 0, fromX: R.nest.x, fromH: R.nest.h, takes: 1 }; if (i === 0) { this.dives = 0; this.landed = 0; } else { this.dives = Math.max(1, this.dives); this.landed = Math.max(2, this.landed); }
  }
  private to(m: SkyMode) { this.mode = m; this.t = 0; this.from = { x: this.x, h: this.h }; }
  /** the wind has just caught him, and he is not up yet: it carries him, whatever his thumb does */
  get grips() { return this.inWind > 0 && this.inWind < SKY.grips && this.feet < this.h; }
  /** is there wind at this place (feet a little over the floor count too) */
  within(x: number, h: number) { if (this.bumped > 0) return undefined; if (this.mode === 'glides' && h > this.h && Math.abs(x - this.x) < SKY.back + 16 && this.shy <= 0) return undefined; /* (over her back there is none: her wings are in its way. It held him up there over her, and he never came down on her) */ return this.winds.find((w) => w.t < w.lasts && Math.abs(x - w.x) < SKY.lane + this.n.reach && h > -20 && h < w.top); }
  lifts(x: number, h: number) { return !!this.within(x, h); }
  /** she hangs over this wind, her wings spread: it ends under her, and whoever goes up in it knocks his head on her */
  covers(x: number) { return this.mode === 'glides' && !this.gave /* (she comes down: she holds her wings over nothing) */ && Math.abs(x - this.x) < SKY.body; }
  /** how high a wind is to be seen */
  topOf(w: Wind) { return this.covers(w.x) ? Math.min(w.top, this.h - SKY.belly) : w.top; }
  private blow(at: number, lane: number, lasts: number) { this.winds.push({ x: at, held: 0, t: 0, lasts, top: this.flies + SKY.over, lane }); this.log.push(lane < 0 ? 'wake' : `lane${lane}`); }
  /** her place beside a wind: the side with more room */
  private aside(x: number) { const R = this.R, s = x - R.x0 > R.x1 - x ? -1 : 1; return Math.max(R.x0 + SKY.wing, Math.min(R.x1 - SKY.wing, x + s * SKY.beside)); }

  /** does he come down on her in this step */
  private lands(p: GuardHim): boolean {
    const feet = this.R.floor - p.y, was = this.feet; this.feet = feet;
    if (this.mode === 'skims' || this.mode === 'baulks') return !p.grounded && p.vy > 0 && feet > SKY.low.over && feet <= this.h + 12 && Math.abs(p.x - this.x) < SKY.low.catches;
    if (p.grounded || this.mode === 'lows' || this.mode === 'waits' || this.mode === 'dives' || this.mode === 'turns' || this.mode === 'pulls' /* (she came up from under him, and he had her without having done a thing) */ || this.mode === 'ridden') return false;
    return p.vy > 0 && was >= this.h - 4 && feet <= this.h + 6 && feet > this.h - 40 && Math.abs(p.x - this.x) < SKY.back + this.n.reach + 12;
  }
  step(dt: number, p: GuardHim, tell: GuardTell | null) {
    this.seen(dt); this.soft = false; this.t += dt; this.shy = Math.max(0, this.shy - dt); const R = this.R, N = this.n, feet = R.floor - p.y; if (tell) { this.age += dt; this.speaks(dt, tell); } for (const w of this.winds) { if (w === this.his && w.lasts - w.t <= 0.6 && feet <= this.h + 14 && p.vy < 0 && w.held < SKY.holds) w.held += dt; else w.t += dt; } for (let i = this.winds.length - 1; i >= 0; i--) if (this.winds[i].t > this.winds[i].lasts + 0.6) this.winds.splice(i, 1);
    this.above = feet > this.h + 14 && !p.grounded; this.over = Math.max(0, Math.min(1, this.over + (this.above ? dt * 9 : -dt * 3)));
    if (this.rider) { this.ridden(dt); return; }
    // (EVERY LANDING HAS ITS OWN ANSWER: excuse me; she bucks; she holds stiff as a branch and asks whether she looks like one; she tips and he slides down her back to the tail; and the last of round two: her head goes right round, and she looks at him, and says nothing)
    const on = !!tell && this.lands(p);
    // (too soon after she has tipped him off: she shrugs, and he is off again. He slid down behind her, and nobody said a thing)
    if (p.grounded && !this.thrown) { this.owes = false; this.shrugged = false; }
    const off = on && (this.shy > 0 || this.owes /* (first he has to be down on the ground: he bounced on her back till it counted again, and never met what she does after a landing, 12-30) */ || this.round === 2 /* (nobody sits on her now: the egg is what he is here for) */);
    /* (ONCE, and then he falls past her till he is on the ground: who steered back on to her was thrown off every 0.35 s for 190 s, and never came down. ENG-W6LIGHTS's lost hand on the page, 12-30) */ if (off && !this.shrugged) { this.shrugged = true; this.thrown = 1; this.feet = 0; this.log.push('shrug'); tell!.cue('shrug'); return; }
    if (tell && on && !off) { this.storeys++; this.landed++; this.misses = this.worn ? SKY.lower : 0; this.rang = false; const how = this.round === 0 ? (this.storeys === 1 ? 'sinks' : 'bucks') : this.storeys >= this.need ? 'stares' : this.storeys === 1 ? 'asks' : 'slides'; this.rider = { t: 0, dx: Math.max(-50, Math.min(50, p.x - this.x)), how }; this.mark = null; this.to('ridden'); this.d = this.side = this.x < this.mid ? 1 : -1; /* (toward the middle: there is room before her for what she says) */ this.lost = 0; this.idle = 0; this.log.push('ridden', how); if (how === 'stares') tell.hush(); /* (she says nothing: nor does anybody else) */ if (this.low && how !== 'stares') tell.cue('over'); else tell.cue(how); this.low = null; tell.got(); return; }
    // (from below: he knocks his head on her)
    this.bumped = Math.max(0, this.bumped - dt); if (tell && this.mode === 'glides' && this.bumped <= 0 && this.shy <= 0 /* (not as he falls through her, tipped off a moment ago) */ && !p.grounded && p.vy < 0 && !this.flinch && feet < this.h - 24 && feet + SKY.tall > this.h - SKY.belly && Math.abs(p.x - this.x) < SKY.body) { if (this.round === 1 && ++this.bumps > 1) { this.flinch = { x: Math.max(this.R.x0 + SKY.wing, Math.min(this.R.x1 - SKY.wing, this.flees(p.x))), t: SKY.flinches.lasts }; this.log.push('flinch'); return; } this.bumped = SKY.knocks.off; this.knocked = true; this.log.push('bump'); if (this.quiet > 0) tell.cue('bump'); /* (it cut Dot's help short; there will be another) */ }
    // (his thumb wants out of the wind)
    { const w = p.grounded ? undefined : this.within(p.x, feet), from = w ? p.x - w.x : 0; this.inWind = w ? this.inWind + dt : 0; this.his = w ?? null; this.aloft = !p.grounded && (!!w || this.aloft); this.out = w && this.inWind > SKY.caught - SKY.lets && p.pushes && (Math.abs(from) < 24 || Math.sign(from) === p.pushes) ? { t: this.out.d === p.pushes ? this.out.t + dt : dt, d: p.pushes } : { t: 0, d: 0 }; }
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
      if (tell && u > 0.75 && Math.abs(p.x - m.x) < SKY.shadow - 6 && feet < this.h + 60 && !this.aloft /* (who hangs on his leaf in a wind cannot get out of her way: she goes by him, however low he is) */) { if (tell.missed(m.x) !== 'nothing') { if (this.more) this.had = true; this.more = 9; /* (she has him: that rush is over) */ if (!this.taught) { this.taught = true; tell.cue('taught'); } } }
      // (and at once another one, where he is going: what he has to stay out of is seen the whole of that time)
      if (u >= 1 && !this.easy && !this.aloft && feet < SKY.hop /* (not at one who hangs on his leaf: he cannot turn in time) */ && this.more < Math.min(this.worn || this.had ? 0 : SKY.rush[this.round], this.landed)) { this.more++; this.log.push('twice'); this.after = this.rushed ? SKY.again : SKY.firstAgain; this.rushed = true; this.mark = { x: Math.max(R.x0 + 80, Math.min(R.x1 - 80, p.x + Math.max(-SKY.leads.most, Math.min(SKY.leads.most, p.vx * SKY.leads.by)))), fixed: true }; this.to('turns'); return; }
      if (u >= 1) { this.more = 0; this.dives++; this.lost++; this.blow(m.x, -1, N.wind ); this.place = this.aside(m.x); this.mark = null; this.to('pulls'); tell?.cue('wake'); if (this.thumbs) { this.thumbs = false; this.later('holds'); } }
    } else if (this.mode === 'turns') {
      const u = Math.min(1, this.t / (this.after - SKY.dive)), m = this.mark!, k = 1 - (1 - u) * (1 - u); this.x = this.from.x + (m.x - this.from.x) * k; this.h = this.from.h + (this.flies + 30 - this.from.h) * k; this.d = m.x < this.from.x ? -1 : 1; if (u >= 1) this.to('dives');
    } else if (this.mode === 'lows') {
      const L = this.low!, u = Math.min(1, this.t / SKY.low.comes), k = u * u * (3 - 2 * u); this.d = L.from < this.from.x ? -1 : 1; if (u > 0.6) this.d = -L.s as 1 | -1; this.x = this.from.x + (L.from - this.from.x) * k; this.h = this.from.h + (SKY.low.h - this.from.h) * k; if (u >= 1) this.to('waits');
    } else if (this.mode === 'waits') {
      const L = this.low!, W = SKY.low.waits; this.d = -L.s as 1 | -1; if (this.t >= (L.soft ? W.first : this.easy ? W.easy : W.normal)) { this.to('skims'); this.log.push('skims'); }
    } else if (this.mode === 'skims') {
      const L = this.low!, gap = (this.x - p.x) * L.s; this.x -= L.s * (this.easy ? SKY.low.speed.easy : SKY.low.speed.normal) * dt; const now = (this.x - p.x) * L.s;
      // (the first time she stops before who still stands there: he sees what it is, and it has cost him nothing)
      if (L.soft && p.grounded && now > 0 && now < SKY.low.stops) { this.to('baulks'); this.log.push('baulks'); return; }
      if (!p.grounded && feet > SKY.low.over && Math.abs(now) < SKY.low.past) L.by = true; /* (he is over her) */ const ends = (this.x - L.to) * L.s <= 0; if (!L.by && ((gap > -SKY.low.past && now <= -SKY.low.past) || (ends && now < 90 && p.grounded)) /* (nor is he safe in the corner) */) { L.by = true; if (tell && !L.soft && !this.aloft) { tell.missed(this.x); L.hit = true; L.back = 0; /* (whom she has hit she leaves for that rush) */ } }
      if (ends) { if (L.back-- > 0) { Object.assign(L, { s: -L.s, from: this.x, to: L.s > 0 ? R.x1 - 95 : R.x0 + 95, by: false }); this.to('waits'); this.log.push('back'); } else this.rises(); }
    } else if (this.mode === 'baulks') { if (this.t >= SKY.low.ruffled) this.rises(); }
    else if (this.mode === 'pulls') {
      const u = Math.min(1, this.t / SKY.pull), k = 1 - (1 - u) * (1 - u); this.d = this.place < this.from.x ? -1 : 1; this.x = this.from.x + (this.place - this.from.x) * k; this.h = this.from.h + (this.flies - this.from.h) * k; if (u >= 1) this.to('glides');
    }
  }
  /** down at one side of him, the one with more room, and never farther than one sees upright */
  private goesLow(p: GuardHim, tell: GuardTell) {
    const R = this.R, s = R.x1 - p.x > p.x - R.x0 ? 1 : -1, lo = R.x0 + 70, hi = R.x1 - 70; this.flown = this.storeys; this.low = { s, from: Math.max(lo, Math.min(hi, p.x + s * SKY.low.off)), to: s > 0 ? lo + 25 : hi - 25, soft: !this.lowKnown, by: false, back: this.lowKnown && !this.easy && !this.worn ? SKY.low.back : 0 }; this.lowKnown = true; this.angry = false; this.mark = null; this.to('lows'); this.log.push('lows'); tell.cue('low');
  }
  /** and up again to her place */
  private rises() { this.angry = !this.low?.hit && !this.worn; /* (and then her shadow is after him, as after every landing; not after whom she has just hit) */ this.low = null; this.place = this.aside(this.x); this.to('pulls'); }
  private ridden(dt: number) {
    const r = this.rider!; r.t += dt; const long = r.how === 'stares' ? SKY.stares : SKY.rides, u = Math.min(1, r.t / long), k = u * u * (3 - 2 * u); this.h = this.from.h + (this.flies - this.from.h) * k; const shakes = r.how === 'stares' || r.how === 'asks' ? 0 : Math.sin(r.t * 9) * 24 * dt; this.x += shakes;
    if (r.how === 'bucks') this.h += Math.abs(Math.sin(r.t * 10)) * 20 * (1 - u); if (r.how === 'slides' && r.t > 0.5) r.dx += (-this.d * SKY.tail - r.dx) * Math.min(1, dt * 2.6); else r.dx += (-this.d * SKY.behind - r.dx) * Math.min(1, dt * 5);
    if (r.t >= long + 0.35) { this.rider = null; this.thrown = 1; this.feet = 0; this.shy = SKY.tips.shy; this.owes = true; this.angry = this.round === 1 && this.storeys < this.need; /* (off to the other side, away from him) */ this.place = this.x < this.mid ? this.R.x0 + 180 : this.R.x1 - 180; this.to('glides'); }
  }
  /** round two is no place to rest: who stands still down there, and not where it rings, is what she comes for */
  private stands(dt: number, p: GuardHim, tell: GuardTell | null) {
    if (!tell || this.tired || this.age < SKY.stays - SKY.idle || !p.grounded || Math.abs(p.vx) > 25 || (this.rings && Math.abs(p.x - this.R.lanes[this.rings.lane]) < SKY.lane + 20)) { this.idle = 0; return; }
    if (this.rings) return; /* (WHAT RINGS, BLOWS: she waits for it. She came in between, and the wind it had called never blew) */
    if ((this.idle += dt) < SKY.idle) return; this.idle = 0; this.mark = { x: p.x, fixed: false }; this.to('marks'); this.log.push('marks');
  }
  /** TWO: one rings, then it blows; from the second time he has been on her, two at once. She drifts to and fro over them, in no hurry */
  /** two winds he did not come up on: she is tired, and one sees it. She hovers on one spot between two lanes, a storey lower, beats hard and pants, and both winds beside her stay open; and she comes down for nobody */
  get tired() { return this.round === 1 && this.misses >= SKY.lower; }
  /** her spot then: between the first two lanes. (Between the other two she hung over the very place where he comes up round her ledge: he bobbed under her, wind after wind, and never got up, 12-30) */
  get spot() { const [a, b] = this.R.lanes; return (a + b) / 2; }
  /** where he comes up in this lane's wind: beside her ledge, not in it */
  private comesUp(k: number) { return Math.min(this.R.lanes[k], this.R.nest.x - SKY.ledge.half - 26); }
  private lanes(dt: number, p: GuardHim, tell: GuardTell | null) {
    if (this.gave) { /* (down beside him, not on him) */ this.x += (this.landing(p.x).x - this.x) * Math.min(1, dt * 4); this.h += (SKY.sits - this.h) * Math.min(1, dt * 6) /* (down first: her line stands over her there, and her head went by behind it) */; this.d = p.x < this.x ? -1 : 1; if (this.h < SKY.sits + 6 && Math.abs(this.x - this.landing(p.x).x) < 12) this.to('down'); return; }
    const N = this.n, R = this.R, low = this.tired ? SKY.storey[1] + (this.easy ? SKY.sinks * (this.misses - SKY.lower) : 0) : 0, to = low ? Math.max(SKY.lowest, this.flies - low) : this.flies; this.h += (to - this.h) * Math.min(1, dt * 1.6);
    const reach = (R.x1 - R.x0) / 2 - SKY.wing - 30, at = this.tired ? this.spot : this.mid + Math.sin(this.t * (this.easy ? 0.42 : 0.55)) * reach; if (!this.above) { this.d = this.tired ? (p.x < this.x ? -1 : 1) : Math.cos(this.t * (this.easy ? 0.42 : 0.55)) < 0 ? -1 : 1; if (!this.flinch) this.x += Math.max(-170 * dt, Math.min(170 * dt, at - this.x)); }
    /* (tired, she stares up at him as in round one, and drifts under him) */ if (this.above && this.worn && !this.flinch) this.x += Math.max(-SKY.drifts * dt, Math.min(SKY.drifts * dt, p.x - this.x));
    if (this.flinch) { this.d = p.x < this.x ? -1 : 1; const v = SKY.flinches.speed * dt; this.x += Math.max(-v, Math.min(v, this.flinch.x - this.x)); if ((this.flinch.t -= dt) <= 0) this.flinch = null; }
    if (!tell) return;
    // (tipped off: now she wants him. Her shadow first, as always)
    if (this.angry && !this.rings && this.flown < this.storeys) { if (p.grounded && !this.above && this.shy <= 0.6 && !this.winds.some((w) => w.t < w.lasts)) this.goesLow(p, tell); return; }
    if (this.angry && !this.rings) { if (p.grounded && !this.above && this.shy <= 0.6) { this.angry = false; this.mark = { x: p.x, fixed: false }; this.to('marks'); this.log.push('marks', 'angry'); } return; }
    if (this.rings) { this.rings.t += dt; if (this.rings.t >= N.chime) { const k = this.rings.lane; this.blow(R.lanes[k], k, N.blows); const o = this.rings.other; if (o >= 0) this.blow(R.lanes[o], o, N.blows); this.last = k; this.rings = null; this.pause = 0; this.rang = true; } return; }
    const left = Math.max(0, ...this.winds.map((w) => w.lasts - w.t - (w.lane < 0 ? N.chime : 0))); /* (over the end of the one she has left the next one rings already) */ if (left > 0.4) return; if (this.rang) { this.rang = false; this.goneBy(p, tell); if (this.angry) return; } /* (it has blown, and he is not on her: another one missed) */
    this.pause += dt; if (this.pause > 0.3) { this.rings = this.next(); this.log.push('chime'); }
  }
  /** it has blown, and he is not on her: that counts, whatever he did (one who only stood had nothing counted, and it hung for ever: 118 s to 256 s, 12-30). Two of them, and she is tired */
  private goneBy(p: GuardHim, tell: GuardTell) {
    const n = ++this.misses; this.soft = true; tell.missed(p.x, true);
    if (n === SKY.lower) { this.worn = true; this.later('tired'); this.log.push('tired'); } else if (n === SKY.lower + 1) this.later('lower'); else if (n === SKY.rested && this.easy) this.later('holds'); /* (on Normal as her next wind stands there: while her shadow is on him it would be bad advice) */
    if (!this.easy && n >= SKY.rested) { this.misses = SKY.lower; /* (she comes, and is as tired as before) */ this.angry = true; this.flown = this.storeys; this.thumbs = true; this.log.push('rested'); }
  }
  /** the next lane: beside where she will be as he comes out over it, never under her; and from his first landing on a second one with it, the one she hangs over: she spreads her wings on it, and that is to be seen */
  private next(): { lane: number; other: number; t: number } {
    const w = this.easy ? 0.42 : 0.55, R = this.R, at = this.tired ? this.spot : this.mid + Math.sin((this.t + this.n.chime + 2.4) * w) * ((R.x1 - R.x0) / 2 - SKY.wing - 30), off = (k: number) => Math.abs(this.comesUp(k) - at), by = [0, 1, 2].sort((a, b) => off(a) - off(b)), good = by.filter((k) => off(k) >= SKY.back + 24), lane = good.find((k) => k !== this.last && off(k) < SKY.glides + 20) ?? good[0];
    return { lane, other: this.storeys > 0 ? by.find((k) => k !== lane)! : -1, t: 0 };
  }
  /** THREE */
  private eggs(dt: number, p: GuardHim, tell: GuardTell | null) {
    const E = this.egg, G = SKY.egg, N = this.n, R = this.R, feet = R.floor - p.y; E.t += dt; const e = R.nest;
    if (E.mode === 'nest') { E.x = e.x; E.h = e.h; this.d = e.x < this.x ? -1 : 1; const up = Math.min(1, (this.opened / 0.5) ** 2) /* (first she is on her feet, then she flies) */; this.x += (Math.max(R.x0 + 150, e.x - 230) - this.x) * Math.min(1, dt * 2 * up); this.h += (e.h - SKY.egg.below - this.h) * Math.min(1, dt * 2 * up); if (tell && E.t > 0.8) { E.mode = 'rolls'; E.t = 0; } }
    else if (E.mode === 'rolls') {
      const a = (E.t / G.rolls) * Math.PI * 2; E.x = e.x + Math.sin(a) * 44; E.h = e.h + 8 - Math.abs(Math.sin(a)) * 6;
      // (never on a head that only stands there: it comes down a good way beside him, to the side with more room)
      if (this.carries > 0 && !this.rings && E.t >= G.rolls - N.chime) this.calls(R.lanes.length - 1);
      if (this.rings) this.rings.t += dt;
      if (E.t >= G.rolls) { tell?.cue('rolls'); this.log.push('rolls'); if (this.carries > 0) { E.carried = 0; this.taken(E, G.drops); } else this.drops(p); }
    } else if (E.mode === 'dances') {
      const u = Math.min(1, E.t / E.takes), k = u * u * (3 - 2 * u), x = Math.min(R.lanes[E.lane], e.x - SKY.ledge.half - 36), bob = (Math.sin((E.t - E.takes) * 3.2) * 9) * Math.max(0, Math.min(1, E.t - E.takes)); E.x = E.fromX + (x - E.fromX) * k; E.h = E.fromH + (G.dances - E.fromH) * k + Math.sin(u * Math.PI) * (E.carried ? G.leaps : 0) + bob;
      this.d = E.x < this.x ? -1 : 1; this.x += (E.x + (E.x > this.mid ? -200 : 200) - this.x) * Math.min(1, dt * 2.2); this.h += (E.h - 60 - this.h) * Math.min(1, dt * 2.2);
      if (this.catches(p, tell)) return;
      // (one chime more, and the next wind has it: from the middle to the side farther from him. After the last of them it comes down)
      const free = E.t - E.takes - G.waits; if (E.carried >= this.carries) { if (free >= 0) this.drops(p); } else if (this.rings) { this.rings.t += dt; if (this.rings.t >= N.chime) { E.carried++; E.lane = this.rings.lane; this.taken(E, G.over); } } else if (free >= 0) this.calls(E.lane !== 1 ? 1 : p.x > this.mid ? 0 : 2);
    } else if (E.mode === 'falls') {
      const u = Math.min(1, E.t / this.fallsFor); E.x = this.eggAt(u); E.h = E.fromH * (1 - u); this.d = E.x < this.x ? -1 : 1; this.x += (E.x + (E.x + 150 > R.x1 - 40 ? -150 : 150) - this.x) * Math.min(1, dt * 2.2); this.h += (Math.max(70, E.h + 40) - this.h) * Math.min(1, dt * 2.2);
      if (this.catches(p, tell)) return;
      if (E.h < 34) { E.mode = 'hers'; E.t = 0; this.hands = false; this.from = { x: E.x, h: E.h }; this.lostEggs++; this.log.push('hers'); if (this.lostEggs >= SKY.sets && tell) { E.mode = 'brings'; this.log.push('brings'); tell.cue('brings'); } else { tell?.missed(E.x, true); tell?.cue(`hers${this.lostEggs}`); } }
    } else if (E.mode === 'sits') {
      // (it is on his head. Then the other side's chime rings, and that wind has it)
      E.x = p.x; E.h = feet + 78; this.d = p.x < this.x ? -1 : 1; this.x += (p.x + (p.x > this.mid ? -200 : 200) - this.x) * Math.min(1, dt * 1.8); this.h += (150 - this.h) * Math.min(1, dt * 1.8);
      if (this.rings) { this.rings.t += dt; if (this.rings.t >= N.chime) { E.carried = 1; E.lane = this.rings.lane; this.taken(E, G.over); } } else if (tell && E.t >= G.stays) this.calls(p.x > this.mid ? 0 : R.lanes.length - 1);
    } else if (E.mode === 'brings') {
      // (she has had enough of it: she takes it to him, and sets it down on him)
      const B = SKY.brings, u = Math.min(1, E.t / B.secs), k = u * u * (3 - 2 * u); E.x = this.from.x + (p.x - this.from.x) * k; E.h = this.from.h + (feet + 78 - this.from.h) * k + Math.sin(u * Math.PI) * B.over; this.d = p.x < this.x ? -1 : 1; this.x = E.x; this.h = E.h + 40; this.hands = u > 0.6; if (u >= 1 && tell) { this.lies(); tell.got(9); }
    } else if (E.mode === 'hers') { const u = Math.min(1, E.t / 1.6), k = u * u * (3 - 2 * u); E.x = this.from.x + (e.x - this.from.x) * k; E.h = this.from.h + (e.h - this.from.h) * k; this.x = E.x; this.h = E.h + 40; if (u >= 1) { E.mode = 'nest'; E.t = 0; } }
    else if (E.mode === 'his') { E.x = p.x; E.h = 78; const to = p.x + (p.x > this.mid ? -190 : 190); this.x += (to - this.x) * Math.min(1, dt * 1.8); this.h += (SKY.sits - this.h) * Math.min(1, dt * 2.6); this.d = p.x < this.x ? -1 : 1; }
  }
  /** so many winds carry it on this time */
  get carries() { return this.egg.had ? 0 : Math.max(0, SKY.egg.carries[this.easy ? 'easy' : 'normal'] - this.lostEggs); }
  /** this lane's chime rings: its wind is next */
  private calls(lane: number) { this.rings = { lane, other: -1, t: 0 }; this.log.push('chime'); }
  /** the wind that rang has the egg, and the one before lets go */
  private taken(E: Sky['egg'], takes: number) { for (const w of this.winds) w.lasts = Math.min(w.lasts, w.t + 0.9); this.rings = null; this.blow(this.R.lanes[E.lane], E.lane, takes + SKY.egg.waits + this.n.chime + 0.25); Object.assign(E, { mode: 'dances', t: 0, fromX: E.x, fromH: E.h, takes }); }
  /** nothing holds it any more. (Never on a head that only stands there: it comes down a good way beside him, to the side with more room) */
  private drops(p: GuardHim) { const E = this.egg, G = SKY.egg, lo = this.R.x0 + 90, hi = this.R.nest.x - 130, d = p.x - lo > hi - p.x ? -1 : 1, first = Math.max(lo, Math.min(hi, p.x + d * G.off)); for (const w of this.winds) w.lasts = Math.min(w.lasts, w.t + 0.9); Object.assign(E, { to: Math.abs(first - p.x) >= G.least ? first : Math.max(lo, Math.min(hi, p.x - d * G.off)), mode: 'falls', t: 0, fromX: E.x, fromH: E.h }); this.log.push('falls'); }
  /** from lower down it takes less long (s) */
  private get fallsFor() { return (this.n.falls * this.egg.fromH) / this.R.nest.h; }
  /** whatever of him it touches has it, on the ground or in a hop; and he puts his hands up by himself */
  private catches(p: GuardHim, tell: GuardTell | null): boolean {
    const E = this.egg, feet = this.R.floor - p.y; if (E.had && E.mode === 'dances' && E.t < E.takes) { this.hands = false; return false; } /* (the wind is just taking it off his head: still in his hands it counted a second time at once) */ this.hands = Math.abs(p.x - E.x) < SKY.egg.hands && E.h < feet + 260; if (!tell || Math.abs(p.x - E.x) >= this.n.under || E.h - 27 >= feet + SKY.tall + 14 || E.h + 27 <= feet) return false;
    for (const w of this.winds) w.lasts = Math.min(w.lasts, w.t + 0.9); this.rings = null; this.log.push('caught'); if (!this.easy && !this.egg.had) { Object.assign(this.egg, { mode: 'sits', t: 0, had: true }); this.hands = false; } else this.lies(); tell.got(); return true;
  }
  /** the egg is on his head, and she comes down to it */
  lies() { this.egg.mode = 'his'; this.egg.t = 0; this.hands = false; this.to('down'); }
  /** where the egg is, so far on its way (0..1): it blows over to the other side, swaying, and slower to a stop near the floor, where he can be */
  eggAt(u: number) { const e = { x: this.egg.fromX }, to = this.egg.to; return e.x + (to - e.x) * (1 - (1 - u) * (1 - u)) + Math.sin(u * 9) * SKY.egg.sways * (1 - u); }
}
export class SkyRound implements GuardRound {
  constructor(readonly i: number, readonly S: Sky) {}
  private begun = false; private dt = 1 / 30;
  private begins() { if (this.begun) return; this.begun = true; this.S.sets(this.i); }
  step(dt: number, him: GuardHim, tell: GuardTell) { this.dt = dt; this.begins(); this.S.step(dt, him, tell); }
  rests(dt: number, him: GuardHim) { if (this.S.round < this.i) this.begins(); this.S.step(dt, him, null); }
  again() { this.begun = false; }
  given() { const S = this.S; if (this.i === 2) S.lies(); else { S.storeys++; if (this.i === 1) S.gave = true; } }
  lifts(x: number, y: number) { return this.S.lifts(x, this.S.R.floor - y); }
  get goesOn() { return !!this.S.rider; }
  /** (the shared base of 12-30 and later) her shadow is out: no time to be told of chimes */
  get helpWaits() { const S = this.S; return S.full; }
  get glows() { return this.S.above ? 1 : 0; }
  /** on her back he sits still, and goes where she goes; then he is tipped off, up and to the side with more room */
  places(p: { x: number; y: number; vx: number; vy: number; grounded: boolean }): boolean {
    const S = this.S, r = S.rider; if (S.thrown) { S.thrown = 0; p.vy = -SKY.tips.up; p.vx = (p.x < S.mid ? 1 : -1) * SKY.tips.off; p.grounded = false; return true; }
    if (S.knocked) { S.knocked = false; p.vy = SKY.knocks.down; p.grounded = false; return true; }
    if (!r) { const w = p.grounded ? undefined : S.within(p.x, S.R.floor - p.y); if (w) { const by = S.out.t > 0 ? (S.out.t >= SKY.lets ? S.out.d * SKY.helps * this.dt : 0) : (w.x - p.x) * Math.min(1, SKY.draws * this.dt); p.x = by > 0 ? Math.max(p.x, Math.min(S.R.x1 - SKY.wall, p.x + by)) : Math.min(p.x, Math.max(S.R.x0 + SKY.wall, p.x + by)); if (S.grips) { const g = SKY.lane - 24; p.x = Math.max(w.x - g, Math.min(w.x + g, p.x)); } /* (never through the wall: it blew him out behind the cliff) */ };
      // (her ledge is stone: he goes round it on his way up, and never through it)
      const L = SKY.ledge, end = S.R.nest.x - L.half - 26, head = S.R.floor - p.y + SKY.tall, under = S.R.nest.h - L.under; if (!p.grounded && p.x > end && head > under - 95 && head < S.R.nest.h + SKY.tall + 20) { p.x = Math.max(end, p.x - 340 * this.dt); p.vx = Math.min(0, p.vx); if (head > under && p.vy < 0 && p.x > end) p.vy = 0; } return false; }
    p.x = S.x + r.dx * Math.cos(S.tilt); p.y = S.R.floor - S.h + r.dx * Math.sin(S.tilt) + Math.max(0, Math.abs(r.dx) - 40) * 0.2; /* (her back goes down under him, and his feet with it) */ p.vx = 0; p.vy = 0; p.grounded = true; return true;
  }
}
