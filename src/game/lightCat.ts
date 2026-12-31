/**
 * lightCat — HE'S A CAT (3-10 anew; W8-PITCH-2's page, the lead 12-26; ENG-W6HERD): the most frightening one in the dark goes for a spot of light, and he can't help it. The rule alone, no picture, on the guardians'
 * base (guardian.ts). ONE THROW, one length, the way he faces: a tap. Where the light comes to rest, there the cat lands.
 *   ONE. Throw it away from you: he pounces on nothing. The second time he is too proud, for a while. Then he KNOWS the throw: he sits down where it always comes to rest, and has it. So throw it where he is not: the
 *        other way, or from nearer, over him. Hold it too long and he looks at YOU.
 *   TWO. Now it matters where it lies: a dark mushroom wakes under his weight. Throw the light on to it, over his head if need be.
 *        The tall one is over the throw of who stands: hop, and throw out of the hop.
 *   THREE. The great one is behind him, with three spots to wake, and whatever he sees leave he bats back. So he must not see it. Be still, and he washes; then he washes with one eye open; then he nods off.
 * AND THREE TIMES HE TAKES IT: the light in his mouth, off he trots, stops, looks round, his behind in the air. Now Pokey may run after him, as he always wanted to. Nothing can go wrong in that; and who does not come gets
 *   it brought.
 * WHO NEVER THROWS gets on too: with the light in his hands under a dark mushroom he is what the cat leaps at, and the cat comes down on the mushroom.
 * A CAP CATCHES THE LIGHT, always, dark or lit; the great one is a closed bud till round three (DIRECT-62's cold play: one let it fall through, one threw it back). What misses lies away from Pokey, never at his feet.
 * A heart goes only where he lands. He himself is soft.
 * WHO RUNS AFTER THE LIGHT, as every child does, is under the paw each time. It makes him slower and never kills him: after the second time in a round the cat knows him, and draws his claws in; and each of those
 * gets him on: in round one it is a pounce like any other, in round two the cat bounds off him on to the next dark mushroom.
 */
import type { GuardHim, GuardRound, GuardTell } from './guardian.ts';

export const CAT = {
  /** the throw: across, up, and what pulls it down (px/s, px/s²); from his hands so high (px); and how it runs out */
  throw: { vx: 440, vy: 540, g: 1500, from: 48, /** and there it is seen to leave: his open paw, his arm stretched out (px); on its way from there it is so long (s); the arm stays out, and comes back (s) */ leaves: { paw: [40, 44] as readonly [number, number], within: 0.13, out: 0.17, back: 0.27 }, /** and there his paws have it, before his chest (px) */ paws: [14, 43] as readonly [number, number], bounce: 0.34, keeps: 0.5, rolls: 700 },
  /** while he runs with the light, the cat's patience runs out only so fast */ onHisWay: 0.35,
  /** no sleeping mushroom so near him (px: none in the picture, upright) for so long (s): Dot says which way; in round three he washed so often, and nobody threw: she says that one may */ far: { sees: 230, secs: 9, washes: 2, /** round three: further from him than this he is not in the picture with Pokey: he does not wash, and Dot sends him there; and so long he is looked at, once he sits (s) */ apart: 420, shown: 1.1, /** ... and so long that counts as on his way, and no time without getting on (s) */ waits: 30 },
  /** so near his landing is on Pokey (px) */ lands: 78, /** so near he takes the light up again (px) */ takes: 26,
  /** a mushroom: half its cap, half its stem, and so near its middle he stands under it (px) */ cap: { half: 78, stem: 14, under: 55 },
  /** round one, pounce by pounce: too proud for it, for so long (s). Never the same wait twice */ aloof: [0, 3, 0, 1.8, 1] as readonly number[],
  /** from this pounce of round one on he knows it: he posts himself before Pokey, so far off (px), on the side with so much room behind him (px), going there so fast (px/s). Till Pokey is past him by so much (px) whatever comes to rest is his: so long he has it (s); and after so many of those in a row he lets one go */ waitsThere: { from: 2, post: 230, room: 560, walks: 260, by: 70, secs: 0.75, lets: 2, /** nobody passes, nobody throws: he strolls over, so near (px), pats the light, and goes back to his post */ nudges: 118 },
  /** Dot's help is read after so long: she flies in 1.4 s, and stands 2.5 s (s) */ hears: 3.9,
  /** and whatever he does with the light in his hands, runs or stands, near or far: nobody hears nothing for longer than this (s; the lead's bar is 20) */ mute: 15,
  /** the light in his hands and no throw for so long, round by round: she says the help, whether a thumb is on the glass or not (on Easy he only sighs, and there was no word for a minute, 12-30) (s) */ dawdles: { first: [9, 16, 30] as readonly number[], each: 15 },
  /** a wall so near ahead, and no mushroom to throw for: he turns round (px) */ wall: 170, /** what is batted back lies so far from Pokey (px) */ away: 190,
  /** the light in his mouth and nobody comes: a hop nearer, so often, so long between, so far (s, px) */ teases: { times: 2, each: 1.8, hop: 80 },
  /** with the light in his mouth: so many times he is off again, so fast (px/s), one bound so long (px), so near he lets Pokey come (px); and so long he waits for him (s) */ steals: { times: [4, 5, 2, 3], runs: 400, bound: 160, near: 135, waits: 5.4, /** (all five are lit: to the great one, and no longer than it needs) */ last: 0.6 },
  /** a throw went through under a tall one: for so long nobody says "on a purple one", for that he did (s) */ low: 9,
  /** round three, spot by spot: so long his eyes are not really shut yet (s); and when he blinks them shut for a moment before that */ sly: [{ till: 0.15, blinks: [] }, { till: 2.4, blinks: [[0.75, 1], [1.6, 1.85]] }, { till: 4.4, blinks: [[0.2, 0.65], [1.2, 1.7], [2.2, 2.7], [3.3, 3.75]] }] as ReadonlyArray<{ till: number; blinks: ReadonlyArray<readonly [number, number]> }>,
  /** so often has he batted it back for this one spot, and so much of that is left: he is tired too (who taps every second never got past the second spot, 12-29) */ tires: [1, 1, 0.6, 0.25, 0] as readonly number[],
  /** the way he leaps: so long, and so much longer for the way (s, s/px) */ leap: { least: 0.4, per: 1 / 1500 },
  /** he stays about so far from Pokey (px), and goes there so fast (px/s) */ keeps: { near: 210, far: 330, walks: 130, /** from no further off does he go for it (px) */ sees: 420, /** with the light under his nose he goes back first, crouched, till it is so far off (px), so fast (px/s) */ room: 215, backs: 230 },
  /** the light lies there untouched so long, and he sends it over (s) */ waits: 6,
  /** under a dark mushroom with the light in his hands, for so long, he is what the cat leaps at (s) */ lure: 1.2, /** and in round three only who has gone so far for it since the last spot (px): the great one grew over his head and the cat won it for him, three times, while nobody touched the glass (DIRECT-62, 12-29) */ comes: 90,
  /** he has not moved and not tapped for so long: nobody plays (s). Longer than the longest wait for one pounce */ idle: 8,
  /** so often under his paw in one round, and from then on it costs nothing */ knows: 2, /** and so many of them cost him a heart, round by round (GuardianRow.mercies 'hers'; the lead, 12-30): three in all, so that who does nothing but run after the light has two left, and gets home; the last round, where he leaps at the light alone, costs none */ dear: [2, 1, 0], /** But after the first Dot says what to do, and until she has been read, so long (s: she flies in 1.4 s, and stands 2.5 s and more), no second one costs him */ warns: 4.2,
  /** lying flat, his paw comes down on the last of it (s); and he purrs, from so long after it on, a breath every so often */ pat: 2.7, /** the light on his collar is back in the last picture from then on (s), so bright */ collar: { back: 8.2, faint: 0.35 }, purrs: { from: 2.2, each: 2 },
  normal: { wiggle: 1.35, first: 1.7, under: 0.5, puzzled: 1.1, /** the light rolls home so long (s); with it in his mouth he runs so far from Pokey, both in the picture (px) */ home: 0.75, far: 400, slower: 0.35, /** he looks at who holds the light, after so long; and for so long (s) */ holds: 4.5, eyes: 2, washes: 1.8, looks: 0.75, still: 0.7, aim: 70, helped: 160 },
  /* (never over 4 s with nothing to do, on Easy too, where he wiggles longer: the light is home sooner, and he runs less far with it; ENG-W5H's test, 12-30) */ easy: { wiggle: 2, first: 2.2, under: 0.35, puzzled: 0.95, home: 0.6, far: 330, slower: 0.35, holds: 7, eyes: 2.4, washes: 2.8, looks: 0.5, still: 0.5, aim: 110, helped: 300 },
} as const;
type Num = (typeof CAT)['normal' | 'easy'];
export interface CatRow { x0: number; x1: number; floor: number; /** where the light lies as he comes in */ light: number; cat: number; /** the mushrooms, left to right, and how high; the last is the great one, round three's, with its spots */ caps: ReadonlyArray<{ x: number; high: number; spots?: number }>; /** where he lies before the last one */ guards: number }
/** how far he is through the air in a bound (0 to 1): the first and the last of it he is on his feet */
export const airs = (v: number) => Math.max(0, Math.min(1, (v - 0.18) / 0.62));
export type CatMode = 'sits' | 'walks' | 'watches' | 'aloof' | 'wiggles' | 'leaps' | 'puzzled' | 'washes' | 'bats' | 'runs' | 'dares' | 'down' | 'flat';
export interface Bead { mode: 'lies' | 'held' | 'flies' | 'rests' | 'under' | 'home' | 'mouth' | 'last'; x: number; /** over the floor (px) */ h: number; vx: number; vy: number; t: number; /** on this mushroom */ on: number | null; from: number; /** it lies where it falls */ stops?: boolean }

/** so far from him a throw from the ground comes to rest, counted out once (px) */
const RUN = (() => { const T = CAT.throw; let x = 18, h: number = T.from, vx: number = T.vx, vy: number = T.vy; for (let i = 0; i < 300; i++) { vy -= T.g / 30; h += vy / 30; x += vx / 30; if (h <= 10) { h = 10; if (vy < -120) { vy *= -T.bounce; vx *= T.keeps; } else { vy = 0; vx = Math.max(0, vx - T.rolls / 30); if (vx < 6) break; } } } return x; })();
/** the hall as it is, one for all three rounds: him, the light, the mushrooms */
export class CatHall {
  mode: CatMode = 'sits'; t = 0; x: number; h = 0; d: 1 | -1 = -1; readonly bead: Bead; lit: boolean[]; /** the great one's spots that are awake */ spots = 0; /** how far the mushrooms are up (0..1): from round two on; and the great one, from round three on */ up = 0; grown = 0; round = 0;
  /** where he will land */ to = 0; /** and on which mushroom */ onto: number | null = null; from = { x: 0, h: 0 }; long = 1; secs = 1.2; pounces = 0;
  /** what he looks at (px) */ eyes = { x: 0, h: 0 }; /** he has him under his paw, since (s) */ flat = 9; /** he threw, since (s), and that way */ threw = 9; way: 1 | -1 = 1; /** Pokey holds the light, since; is calm, since: he stands, and no thumb taps (s) */ held = 0; still = 0; tries: number[]; thrown = 0; /** the nearest dark one that way, whether the throw gets there or not */ aimed: number | null = null; /** the throw went to that one */ meant: number | null = null; private seen = false; /** he has batted it back; and so often for this spot */ bats = 0; vain = 0; /** the round is won, and it is not yet the next */ won = false; /** he has it in his mouth: so many times yet he runs off with it */ off = 0; /** ... and has taken it so often, this play */ took = 0;
  /** the round before was given him: the hall goes on as it is, though nothing ever happened in it */ handed = false;
  /** Pokey under his paw, this round */ under = 0; /** since the first of them (s) */ warned = 0; /** since a word of hers for who gets nowhere, or a warning of his (s) */ quiet = 0; /** she is saying the help, and it is not read yet: he waits with his leap (lightCatCast.ts) */ hears = false;
  /** he has done nothing at all, so long (s): who only stands there gets nowhere by it */ idle = 0; /** so many spots the great one has to wake in this play */ spotsNeed = 3;
  /** he stands under a dark mushroom, so long (s) */ lured = 0; /** he has gone so far since the last spot woke, or the round began (px) */ gone3 = 0;
  /** he has turned round for this throw: so he looks now (guardianPiece.ts takes it) */ turns: 1 | -1 | null = null;
  /** a thumb has tapped, this step */ tapped = false; /** he sat where it came down and has it, so often in a row */ mine = 0; /** he looks as if he had known it all along */ smug = false; /** as he runs: so far through this bound (0 to 1), or through the great leap over Pokey */ bound = 0; high = false; private dared = 0; /** the light in his mouth, all is lit, and Pokey is not even on his way (s) */ private alone = 0; private px = 0; /** where a throw from here comes to rest, the way Pokey looks (px) */ rest = 0;
  readonly log: string[] = [];
  constructor(readonly R: CatRow, readonly n: Num, readonly easy: boolean) { this.x = R.cat; this.lit = R.caps.map(() => false); this.tries = R.caps.map(() => 0); this.bead = { mode: 'lies', x: R.light, h: 10, vx: 0, vy: 0, t: 0, on: null, from: 0 }; }
  /** as round i begins, or begins again */
  sets(i: number, back: boolean) { this.shown = 0; this.post = null; this.past = this.crossed = this.fetches = this.nudge = false; this.low = 99; this.dawdle = 0;
    this.round = i; this.won = false; this.handed = false; this.gone3 = 0; this.lured = 0; if (!back) this.under = 0; this.held = 0; this.still = 0; this.seen = false; this.meant = null;
    // (from round to round the hall goes on as it is: he may still be up on a mushroom)
    if (back || i === 0) { this.took = i ? 2 * i - 1 : 0; this.off = 0; this.flat = 9; this.to2('sits'); this.h = 0; this.x = i === 2 ? this.R.guards : i === 1 ? this.R.cat : this.R.cat; this.lit = this.R.caps.map((_, k) => i > 1 && k < this.last); this.spots = 0; this.pounces = 0; this.bead.on = null; this.bead.mode = i ? 'held' : 'lies'; this.bead.x = this.R.light; this.bead.h = 10; this.d = -1; this.mine = 0; this.vain = 0; if (i) this.up = 1; this.grown = i === 2 ? 1 : 0; }
  }
  /** round one, and he has seen it come down twice: he goes and sits there */
  get knows() { return this.round === 0 && !this.won && this.pounces >= CAT.waitsThere.from; }
  /** he had to run for this one */ private moved = false;
  /** HE HOLDS THAT SIDE (round one's last ring): where he posts himself, and to which side of Pokey; where the two of them stood a step ago; and whether Pokey has gone past him */
  private post: number | null = null; side: 1 | -1 = 1; private crossed = false; private stood: { rel: number; p: number; x: number } | null = null; past = false;
  /** he runs to where it lies, to have it */ fetches = false; /** so long in his hands, and not thrown (s); and he is on his way over to nudge it */ private dawdle = 0; private nudge = false;
  /** so long ago a throw went through under one that is too tall for it (s) */ low = 99;
  /** it is his, wherever it comes to rest: he knows the throw, and nobody has got past him. (Two in a row, and he lets one go: nobody is stuck) */
  private get holds() { return this.knows && !this.past && this.mine < CAT.waitsThere.lets; }
  private posts(p: GuardHim) {
    const R = this.R, C = CAT.waitsThere, room = (d: number) => (d > 0 ? R.x1 - p.x : p.x - R.x0), rel = Math.sign(p.x - this.x), was = this.stood; this.stood = { rel, p: p.x, x: this.x }; if (!this.knows) { this.post = null; this.past = this.crossed = false; return; }
    // (from one side of him to the other: past him, wherever he sits or stands, if it is Pokey who went, and not he who came by)
    if (was && rel && was.rel && rel !== was.rel) this.crossed = Math.abs(p.x - was.p) >= Math.abs(this.x - was.x) && Math.abs(p.x - was.p) < 60 /* (he went, and was not set down there) */; if (this.crossed && Math.abs(p.x - this.x) > C.by) this.past = true; if (this.past) { this.side = rel > 0 ? 1 : -1; return; }
    if (this.mode !== 'sits' && this.mode !== 'walks') { /* (he has gone to fetch it, or leaps: he posts himself anew after) */ if (this.mode === 'puzzled') { this.post = null; this.side = this.x > p.x ? 1 : -1; } return; }
    /* (far off, on whichever side he is: he posts himself anew. He held the side of the wall, Pokey in the corner, and walked out of his own hall to pat the light, without end; ENG-W5H's stubborn hand, 12-31) */ if (this.post === null || Math.abs(p.x - this.x) > CAT.keeps.sees) { const d = this.x > p.x ? 1 : -1; this.side = room(d) > C.room ? d : (-d as 1 | -1); this.post = Math.max(R.x0 + 90, Math.min(R.x1 - 90, p.x + this.side * C.post)); }
  }
  private to2(m: CatMode) { this.mode = m; this.t = 0; }
  /** the light is in his mouth and he is off, away from him or, with the wall at his nose, right over his head */
  private runs(p: GuardHim) { const R = this.R, D = CAT.steals, d = p.x < this.x ? 1 : -1, room = d > 0 ? R.x1 - 130 - this.x : this.x - R.x0 - 130, go = room > 190 ? d : -d; this.from = { x: this.x, h: this.h }; this.to = Math.max(R.x0 + 130, Math.min(R.x1 - 130, p.x + go * this.n.far)); /* (the last time he takes it, he leads the way to the one he guards: there round three begins, the two of them in the picture) */ if (this.off <= 2 && ((this.round === 1 && this.won) || this.round === 2)) this.to = R.guards - (this.off === 2 ? 400 : 170); this.dared = 0; this.alone = 0; if (Math.abs(this.to - this.x) < 60) this.to = this.x - 160; this.d = this.to > this.x ? 1 : -1; this.long = Math.max(0.35, Math.abs(this.to - this.x) / D.runs); this.bound = 0; this.high = false; this.to2('runs'); this.log.push('runs'); }
  /** so often he is to have taken it by now */
  private get takes() { return this.round === 0 ? (this.won ? 1 : 0) : this.round > 1 ? 3 + (this.spots === 2 ? 1 : 0) : this.R.caps.some((_, k) => this.wants(k)) ? (this.lit.filter(Boolean).length >= 2 ? 2 : 1) : 3; }
  /** the great one */
  get last() { return this.R.caps.length - 1; }
  /** round three: how long he has been sitting at his place (s): till CAT.far.shown the picture is his, wherever Pokey is */ shown = 0;
  /** he and Pokey are not in one picture */
  get apart() { return Math.abs(this.px - this.x) > CAT.far.apart; }
  /** where he comes to lie in the end */
  get lying() { return this.R.caps[this.last].x + (this.R.caps[this.last].x > this.R.x1 - 330 ? -40 : 40); }
  get done() { return this.lit[this.last]; }
  /** the mushroom this round is about: the unlit ones it may be */
  wants(i: number) { return this.open(i) && !this.lit[i] && (this.round === 2 ? i === this.last : this.round === 1 && i < this.last); }
  /** it stands there with its cap open: whatever comes down on it stays on it */
  open(i: number) { return (i === this.last ? this.grown : this.up) > 0.5; }
  /** what is still dark is out of reach from the ground */
  get tallOnly() { return !this.R.caps.some((c, k) => this.wants(k) && !Number.isNaN(CatHall.reach(c.high))); }
  /** where his hand has it, wherever he is: up on a mushroom, at the top of a hop. (The picture asks again, for he has moved since: lightCatArt.ts drawBead) */
  inHand(p: { x: number; y: number; facing: number }) { return { x: p.x + p.facing * CAT.throw.paws[0], h: CAT.throw.paws[1] + Math.max(0, this.R.floor - p.y) + (this.mode === 'bats' ? 12 * Math.abs(Math.sin((this.t / 0.45) * Math.PI * 2)) : 0) }; }
  /** a mushroom as it is drawn now: so high, half so wide (px), and how far it is open. A bud is a stool, and one that opens lifts who stands on it (lightCatCast.ts steps) */
  shape(i: number, press = 0) { const c = this.R.caps[i], up = i === this.last ? this.grown : this.up, e = up * up * (3 - 2 * up), bud = 34 / c.high, half = CAT.cap.half * (c.spots === undefined ? 1 : 1.28) * (0.27 + 0.73 * e) * (1 + 0.1 * press); return { e, high: c.high * (bud + (1 - bud) * e) * (1 - 0.16 * press), half }; }
  /** the dark one he stands under */
  private over(x: number): number | null { const i = this.R.caps.findIndex((c, k) => this.wants(k) && Math.abs(c.x - x) < CAT.cap.under); return i < 0 ? null : i; }
  /** he washes, or nods, and nothing more will open his eyes for a while: who knows him waits for that */
  get gone() { return this.mode === 'washes' && this.t >= this.sly; }
  /** so long his eyes are not shut yet, this time (s) */
  private get sly() { return CAT.sly[Math.min(this.spots, CAT.sly.length - 1)].till * this.awake; }
  private get awake() { return CAT.tires[Math.min(this.vain, CAT.tires.length - 1)]; }
  /** round three: does he see now what leaves? While he washes, only till his eyes are really shut */
  get sees() { if (this.mode !== 'washes') return true; const S = CAT.sly[Math.min(this.spots, CAT.sly.length - 1)]; const k = this.awake; return this.t < S.till * k && !S.blinks.some(([a, b]) => this.t >= a * k && this.t < b * k); }
  /** so far beside it a throw still finds it (px). In round three it is not a matter of where, but of when: from anywhere before him */
  aims(i: number) { return this.tries[i] >= 4 ? 2 * this.n.helped : this.round === 2 || this.tries[i] >= 2 ? this.n.helped : this.n.aim; }
  /** how far a throw, let go so high over the floor, comes down at a cap so high; NaN: it never gets up there */
  static reach(high: number, up = 0, k: number = CAT.throw.vy): number { const T = CAT.throw; return T.vx * ((k + Math.sqrt(k * k - 2 * T.g * (high - T.from - up))) / T.g); }
  /** a throw from x, that way, from the ground, nothing in its way: there it lies in the end (px) */
  lies(x: number, d: 1 | -1): number { return Math.max(this.R.x0 + 14, Math.min(this.R.x1 - 14, x + d * RUN)); }
  /** he stands on a mushroom, and one taller than that stands between him and this one: from up there every throw for it comes down on the tall one (from the ground it flies through under it) */
  behind(x: number, up: number, i: number): boolean { const to = this.R.caps[i].x; return up > 60 && this.R.caps.some((c, k) => k !== i && this.open(k) && c.high > up + 40 && (c.x - x) * (c.x - to) < 0); }
  /** what a throw that way comes to: the dark mushroom it is for, and how it gets there */
  private find(p: GuardHim, d: 1 | -1, up: number): { i: number; far: number; vy: number } | null {
    const T = CAT.throw, x = p.x + d * 18; let best = Infinity, got: { i: number; far: number; vy: number } | null = null;
    // (a little of the aiming is done for him; more on Easy; and after two that went beside the same one, nearly all of it. The tall one, after two that never got up there: this one does, from the ground too)
    this.R.caps.forEach((c, i) => { const vy = this.tries[i] >= 2 ? Math.max(T.vy, Math.sqrt(2 * T.g * Math.max(0, c.high + 30 - T.from - up))) : T.vy, far = CatHall.reach(c.high, up, vy); if (!this.wants(i) || (c.x - p.x) * d < -CAT.cap.half || Number.isNaN(far) || this.behind(p.x, up, i)) return; /* (from right beside it, or anywhere nearer than a throw goes: up it goes, and down on it. It flew over it to the wall, and Dot said to throw (DIRECT-62, 12-30); and a child stood under a purple one with the light in his hands, half a minute long. At a purple one the first that flew over is his own: the next goes up) */ const off = (this.round === 2 || this.tries[i] > 0) && Math.abs(c.x - p.x) < far ? 0 : Math.abs(c.x - x - d * far); if (off < CAT.cap.half + this.aims(i) && off < best) { best = off; got = { i, far, vy }; } });
    return got;
  }
  throws(p: GuardHim) {
    const b = this.bead, T = CAT.throw; if (b.mode !== 'held') return; let d: 1 | -1 = p.facing < 0 ? -1 : 1; const up = Math.max(0, this.R.floor - p.y);
    // (nothing that way, and one behind him that he can reach: he turns round for it. In round two he threw at the wall again and again, the mushroom at his back)
    let to = this.find(p, d, up); if (!to && this.round === 1) { to = this.find(p, -d as 1 | -1, up); if (to) { d = -d as 1 | -1; this.turns = d; } }
    // (the wall before his nose: from there it would only fall at his own feet)
    if (!to && (d > 0 ? this.R.x1 - p.x : p.x - this.R.x0) < CAT.wall) { d = -d as 1 | -1; this.turns = d; }
    Object.assign(b, { mode: 'flies', x: p.x + d * 18, h: T.from + up, vx: d * T.vx, vy: T.vy, t: 0, on: null, stops: false }); this.thrown++; this.threw = 0; this.way = d; this.dawdle = 0; this.nudge = false; this.rest = this.lies(p.x, d); this.held = 0; this.seen = false; this.meant = to ? to.i : null; this.log.push('throw');
    let near = 700; this.aimed = null; this.R.caps.forEach((c, i) => { const off = (c.x - p.x) * d; if (this.wants(i) && off > -CAT.cap.half && off < near) { near = off; this.aimed = i; } });
    if (to) { b.vy = to.vy; const c = this.R.caps[to.i].x, off = Math.max(-CAT.cap.half * 0.5, Math.min(CAT.cap.half * 0.5, b.x + d * to.far - c)); b.vx = (T.vx * (c + off - b.x)) / to.far; } // (from right under it, too: up it goes, and down on it)
    // (in round three he bats back what he sees leave)
    if (this.round === 2) this.seen = this.sees; if (this.mode !== 'leaps' && this.mode !== 'puzzled' && !(this.round === 2 && this.mode === 'washes')) this.to2('watches');
  }
  /** back with it: it comes to lie before Pokey, and so far from him that nothing comes down on him */
  private sweeps() { const b = this.bead, T = CAT.throw, side = b.x < this.px ? -1 : 1, x = Math.max(this.R.x0 + 30, Math.min(this.R.x1 - 30, this.px + side * CAT.away)), h = Math.min(b.h, 130), secs = (170 + Math.sqrt(170 * 170 + 2 * T.g * Math.max(0, h - 10))) / T.g; this.seen = false; this.bats++; this.vain++; Object.assign(b, { mode: 'flies', vx: (x - b.x) / secs, vy: 170, h, on: null, stops: true, t: 1 }); this.meant = null; this.to2('bats'); this.log.push('bats'); }
  private flies(dt: number) {
    const b = this.bead, T = CAT.throw, was = b.h, from = b.x; b.t += dt; if (this.round === 2 && this.sees && b.t < 0.6) this.seen = true; b.vy -= T.g * dt; b.h += b.vy * dt; b.x += b.vx * dt;
    if (b.x < this.R.x0 + 14 || b.x > this.R.x1 - 14) { b.x = Math.max(this.R.x0 + 14, Math.min(this.R.x1 - 14, b.x)); b.vx = 0; }
    // (through under one that is too tall for it)
    if (this.round === 1) this.R.caps.forEach((c, i) => { if (this.wants(i) && b.h < c.high && (c.x - from) * (c.x - b.x) <= 0 && from !== b.x && Number.isNaN(CatHall.reach(c.high))) this.low = 0; });
    // (over his head, and he has seen it: his paw goes up)
    if (this.seen && this.mode === 'watches' && Math.abs(b.x - this.x) < 70 && b.h < 190) { this.sweeps(); return; }
    if (this.up > 0.5) for (let i = 0; i < this.R.caps.length; i++) {
      const { x: c, high } = this.R.caps[i], C = CAT.cap; if (this.open(i) && b.vy < 0 && was >= high && b.h < high && Math.abs(b.x - c) < C.half + 6) {
        // (he has seen it, whichever way it came: off with it)
        if (this.round === 2 && i === this.last && this.seen) { this.d = b.x < this.x ? -1 : 1; this.sweeps(); return; }
        Object.assign(b, { mode: 'rests', h: high + 8, vx: 0, vy: 0, t: 0, on: i, x: Math.max(c - C.half + 12, Math.min(c + C.half - 12, b.x)) }); return; }
    }
    if (b.h <= 10) { b.h = 10; if (b.stops) Object.assign(b, { mode: 'rests', vx: 0, vy: 0, t: 0, on: null, stops: false }); else if (b.vy < -120) { b.vy *= -T.bounce; b.vx *= T.keeps; } else { b.vy = 0; const s = Math.max(0, Math.abs(b.vx) - T.rolls * dt); b.vx = Math.sign(b.vx) * s; if (s < 6) { Object.assign(b, { mode: 'rests', vx: 0, t: 0, on: null }); } } }
  }
  /** one step of all that is there. `plays`: it is a round's time (else nobody is pounced on) */
  step(dt: number, p: GuardHim, tell: GuardTell | null) {
    const b = this.bead, n = this.n, R = this.R, C = CAT; this.t += dt; this.flat += dt; this.threw += dt; this.warned += dt; this.gone3 += Math.min(30, Math.abs(p.x - this.px)); this.px = p.x; if (this.round > 0) this.up = Math.min(1, this.up + dt / 0.9); if (this.round > 1) this.grown = Math.min(1, this.grown + dt / 0.9);
    const moves = Math.abs(p.vx) > 25 || !p.grounded; this.lured = this.over(p.x) !== null ? this.lured + dt : 0; this.idle = moves || this.tapped ? 0 : this.idle + dt; this.still = moves || this.tapped ? 0 : this.still + dt; this.tapped = false;
    this.quiet = this.mode === 'wiggles' || this.mode === 'leaps' || b.mode !== 'held' ? 0 : this.quiet + dt;
    if (tell && b.mode === 'held' && !(this.round === 2 && this.apart) && this.mode !== 'wiggles' && this.mode !== 'leaps') {
      // (who only holds it, and holds it: she says it again and again, and he comes over now and then. 80 s of nothing: DIRECT-63, 12-30)
      const D = C.dawdles, n = Math.floor((this.dawdle - D.first[this.round]) / D.each); this.dawdle += (Math.abs(p.vx) > 60 ? C.onHisWay : 1) * dt; const k = Math.floor((this.dawdle - D.first[this.round]) / D.each);
      if ((k > n && k >= 0) || this.quiet > C.mute) { this.quiet = 0; if (this.round === 0 && this.holds && (this.thrown || k % 2)) tell.cue('there'); else if (this.round === 1 && this.tallOnly) tell.cue('tall'); else { tell.help(true); this.hears = true; } if (this.round === 0 && this.holds && k % 2) this.nudge = true; }
    }
    if (tell && this.round === 0) this.posts(p); this.low += dt; if (this.mode !== 'watches') this.fetches = false;
    // (what he has seen is that one throw: kept any longer, he never washed again, and there was no way on)
    if (b.mode !== 'flies') this.seen = false;
    // THE LIGHT
    if (b.mode === 'lies') { /* (nobody takes it up: he can't bear that, and pats it over to him) */ if (tell && (b.t += dt) > C.waits) { Object.assign(b, { mode: 'home', from: b.x, vy: 10, t: 0 }); this.to2('bats'); this.log.push('over to you'); } /* (from his first step on, the round open or not: who ran off at once ran past it, and there was no light) */ if (Math.abs(p.x - b.x) < C.takes + 8) { const d = p.vx < 0 ? -1 : 1; Object.assign(b, { mode: 'flies', vx: d * 330, vy: 150, t: 0 }); this.to2('watches'); this.log.push('bump'); tell?.cue('bump'); } }
    else if (b.mode === 'held') { Object.assign(b, this.inHand(p)); /* (who is on his way to where he wants to throw from does not dawdle) */ this.held += Math.abs(p.vx) > 60 && this.round < 2 ? dt * C.onHisWay : dt; }
    else if (b.mode === 'flies') { const was = this.low; this.flies(dt); if (this.low < was && this.low === 0) tell?.cue('tall'); }
    // (where it lies it is the cat's, till it rolls home: whoever fetched it back each time had a cat who began again each time, and no round ever ended)
    else if (b.mode === 'rests') { b.t += dt; if (Math.abs(p.x - b.x) < C.takes && b.h < 20 && !tell?.told('soft')) tell?.cue('soft'); }
    else if (b.mode === 'mouth') { b.x = this.x + this.d * 92; b.h = this.h + (this.mode === 'runs' ? 50 : 30); }
    else if (b.mode === 'home') { b.t += dt; const u = Math.min(1, b.t / n.home), e = u * u * (3 - 2 * u); b.x = b.from + (p.x - b.from) * e; const up = Math.max(0, R.floor - p.y) * u * u; b.h = Math.max(10, b.vy * (1 - u) + 10 * u + 26 * Math.abs(Math.sin(u * 9)) * (1 - u) + up + (C.throw.paws[1] - 10) * Math.max(0, u * 5 - 4)); if (u >= 1) { b.mode = 'held'; this.held = 0; this.log.push('home'); tell?.cue('home'); } }
    // HIM
    const looks = b.mode === 'under' ? { x: this.x + this.d * 60, h: 0 } : { x: b.x, h: b.h }; this.eyes.x += (looks.x - this.eyes.x) * Math.min(1, dt * 14); this.eyes.h += (looks.h - this.eyes.h) * Math.min(1, dt * 14);
    const face = (x: number) => { if (Math.abs(x - this.x) > 24) this.d = x < this.x ? -1 : 1; };
    switch (this.mode) {
      case 'sits': case 'walks': {
        if (!tell && b.mode === 'held') break; face(b.mode === 'lies' ? b.x : p.x); if (b.mode === 'rests') { this.to2('watches'); break; }
        if (this.round === 2) { const g = R.guards - this.x; if (Math.abs(g) > 8) { this.mode = 'walks'; this.d = g < 0 ? -1 : 1; this.x += Math.sign(g) * Math.min(Math.abs(g), Math.max(260, Math.min(520, Math.abs(g))) * dt); } else { this.mode = 'sits'; this.d = -1; const comes = this.gone3 > C.comes; if (tell && b.mode === 'held' && comes && this.lured > C.lure * 1.5 && this.held > C.lure * 1.5) this.wiggles(p.x, this.last, n.eyes); else if (tell && b.mode === 'held' && this.still > n.still && this.t > n.looks && !this.apart && !(this.lured && comes)) this.to2('washes'); if (this.mode === 'sits' && Math.abs(g) <= 8) this.shown += dt; } break; }
        // (he knows the throw by now, and holds that side: nobody passes him in the dark. Who has got past him has only his back)
        if (this.knows && tell) { const by = this.nudge && b.mode === 'held' && this.holds, off = this.past ? 0 : (by ? Math.max(R.x0 + 60, Math.min(R.x1 - 60, p.x + this.side * C.waitsThere.nudges)) : this.post!) - this.x; if (by && Math.abs(off) <= 8) { this.nudge = false; this.d = this.side === 1 ? -1 : 1; this.to2('bats'); this.log.push('nudges'); break; } if (Math.abs(off) > (this.mode === 'walks' || by ? 8 : 70)) { this.mode = 'walks'; this.d = off < 0 ? -1 : 1; this.x += Math.sign(off) * Math.min(Math.abs(off), C.waitsThere.walks * dt); } else { if (this.mode === 'walks') this.to2('sits'); face(p.x); } /* (posted there he sits, and does not go for him: he is no wall. The lead, 12-30) */ if (b.mode === 'held' && this.held > n.holds && !this.holds && !this.hears) this.wiggles(p.x, null, n.eyes); break; }
        const far = Math.abs(p.x - this.x), way = Math.sign(p.x - this.x); if (far > C.keeps.far + (this.mode === 'walks' ? -50 : 60)) { this.mode = 'walks'; this.x += way * C.keeps.walks * dt; } else if (far < C.keeps.near - (this.mode === 'walks' ? 0 : 60) && this.x > R.x0 + 100 && this.x < R.x1 - 100) { /* (not over him: a few steps back, his eyes on him) */ this.mode = 'walks'; this.x -= (way || 1) * C.keeps.walks * dt; } else { if (this.mode === 'walks') this.to2('sits'); }
        // (who keeps the light is what he looks at)
        if (tell && b.mode === 'held' && !this.hears && (this.held > n.holds || (this.lured > C.lure && this.held > C.lure))) this.wiggles(p.x, this.over(p.x), n.eyes); break;
      }
      // (it has left, and he has not seen it: who runs after it now wakes nobody)
      case 'washes': if ((moves && b.mode === 'held') || (b.mode === 'held' && this.t > n.washes + this.sly)) { this.to2('sits'); if (moves) this.t = n.looks - 0.35; } else if (this.seen) this.to2('watches'); else if (b.mode === 'rests' || (b.mode === 'flies' && b.t > 0.75)) this.to2('watches'); break;
      case 'bats': if (this.t > 0.45) this.to2('watches'); break;
      case 'watches': face(b.x);
        // (nobody has got past him: his, wherever it comes to rest)
        if (this.holds && b.mode === 'rests') { const off = b.x - this.x; if (Math.abs(off) > 70 && b.t < 4) { this.fetches = true; this.x += Math.sign(off) * Math.min(Math.abs(off), C.steals.runs * dt); break; } this.fetches = false; this.x = Math.max(R.x0 + 60 + (this.d < 0 ? 65 : 0), Math.min(R.x1 - 60 - (this.d > 0 ? 65 : 0), b.x - this.d * 34)); this.mine++; this.smug = true; b.mode = 'under'; this.to2('puzzled'); this.log.push('mine'); tell?.cue('mine'); tell?.cue('there'); break; }
        // (from far off he comes nearer first: where he leaps from has to be seen, upright too)
        if (b.mode === 'rests' && Math.abs(b.x - this.x) > C.keeps.sees) { this.x += Math.sign(b.x - this.x) * C.steals.runs * dt; this.moved = true; break; }
        if (b.mode === 'rests' && this.t > 0.2) { this.moved = false; if (this.round === 0 && C.aloof[Math.min(this.pounces, C.aloof.length - 1)] > 0) this.to2('aloof'); else this.wiggles(b.x, b.on, this.pounces ? n.wiggle : n.first); } else if (b.mode === 'held' || b.mode === 'lies') this.to2('sits'); break;
      // (he will not. He does not even look. ... Oh, his tail)
      case 'aloof': this.d = b.x < this.x ? 1 : -1; if (b.mode !== 'rests') this.to2('watches'); else if (this.t > C.aloof[Math.min(this.pounces, C.aloof.length - 1)]) { face(b.x); this.wiggles(b.x, b.on, n.wiggle); } break;
      case 'wiggles': {
        face(this.to); /* (a help that still waited for its turn: not now) */ if (this.t < dt * 1.5) tell?.hush('help'); const has = b.mode === 'held'; if (b.mode === 'flies') { this.to2('watches'); break; }
        // (he has taken it up again under his eyes: then it is he)
        if (has) { this.to = p.x; this.onto = this.over(p.x); }
        if (this.t < this.secs * 0.62 && Math.abs(this.to - this.x) < C.keeps.room) this.x = Math.max(R.x0 + 90, Math.min(R.x1 - 90, this.x - this.d * C.keeps.backs * dt));
        if (this.t >= this.secs) { if (has && this.easy && this.onto === null) { this.to2('sits'); this.held = 0; this.log.push('sighs'); break; } this.from = { x: this.x, h: this.h }; this.long = C.leap.least + Math.abs(this.to - this.x) * C.leap.per; this.to2('leaps'); this.log.push('leap'); }
        break;
      }
      case 'leaps': {
        const u = Math.min(1, this.t / this.long), at = this.onto === null ? 0 : R.caps[this.onto].high, end = this.onto === null ? this.to - this.d * 34 : R.caps[this.onto].x; this.x = this.from.x + (Math.max(R.x0 + 60 + (this.d < 0 ? 65 : 0), Math.min(R.x1 - 60 - (this.d > 0 ? 65 : 0), /* (his face never in the wall) */ end)) - this.from.x) * u; this.h = this.from.h + (at - this.from.h) * u + (110 + 0.12 * Math.abs(this.to - this.from.x)) * 4 * u * (1 - u);
        if (u >= 1) this.lands(p, tell); break;
      }
      case 'puzzled': {
        if (b.mode === 'under' && this.done) { b.mode = 'last'; b.h = -99; }
        // (as round one is won, and at the second mushroom of round two, and at its last: this time he keeps it)
        if (b.mode === 'under' && this.t > n.under && !this.smug && this.took < this.takes) { this.took++; this.off = C.steals.times[this.took - 1]; b.mode = 'mouth'; this.log.push('takes it'); tell?.hush('help'); tell?.cue('takes'); this.runs(p); break; }
        if (b.mode === 'under' && this.t > (this.smug ? C.waitsThere.secs : n.under)) { Object.assign(b, { mode: 'home', x: this.x + this.d * 40, from: this.x + this.d * 40, vy: this.h + 20, h: this.h + 10, t: 0 }); this.log.push('pops'); }
        if (this.smug) { if (this.t > C.waitsThere.secs + 0.5) { this.smug = false; this.to2('sits'); } break; }
        if (this.t > n.puzzled + (this.round === 2 ? 0.25 : n.slower * Math.min(4, this.pounces))) { if (this.h > 0) { this.from = { x: this.x, h: this.h }; this.to2('down'); this.d = this.x > R.x1 - 330 || p.x < this.x - 60 ? -1 : 1; } else this.to2('sits'); }
        break;
      }
      case 'runs': { const D = CAT.steals, u = Math.min(1, this.t / this.long), over = (this.from.x - p.x) * (this.to - p.x) < 0; this.x = this.from.x + (this.to - this.from.x) * u; /* (bound after bound, all of one length: on his feet, off, stretched, and down again; or the one great leap over Pokey) */ const n = Math.max(1, Math.round(Math.abs(this.to - this.from.x) / D.bound)); this.bound = over ? u : (u * n) % 1; this.high = over; this.h = Math.max(this.from.h * (1 - Math.min(1, u * 3)), over ? 150 * Math.sin(Math.PI * u) : 34 * Math.sin(Math.PI * airs(this.bound))); if (u >= 1) { this.h = 0; this.off--; this.to2('dares'); face(p.x); } break; }
      // (come on, then)
      case 'dares': {
        this.dared += dt; const gap = p.x - this.x, near = Math.abs(gap) < C.steals.near, k = Math.floor(this.dared / C.teases.each), u = (this.dared % C.teases.each) / 0.3; face(p.x);
        // (nobody comes? A hop nearer. And another)
        if (!near && k > 0 && k <= C.teases.times && u < 1 && Math.abs(gap) > C.steals.near + 40) { this.x += Math.sign(gap) * (C.teases.hop / 0.3) * dt; this.h = 24 * Math.sin(Math.PI * u); } else this.h = 0;
        if (near && this.off > 0) { if (this.t > 0.25) this.runs(p); break; }
        if (!near && this.dared > C.teases.each) tell?.cue('fetch'); if (near || (this.round === 1 && this.won ? (this.alone += (p.vx * -gap > 60 * Math.abs(gap) && this.t < 6 ? 0 : dt)) > C.steals.last : this.dared > C.steals.waits)) { Object.assign(b, { mode: 'home', from: b.x, vy: b.h, t: 0 }); this.log.push(near ? 'caught' : 'brings it'); this.to2('sits'); }
        break;
      }
      case 'down': { const u = Math.min(1, this.t / 0.45); this.x = this.from.x + this.d * (this.done ? 40 : 150) * u; this.h = this.from.h * (1 - u * u); if (u >= 1) { this.h = 0; this.to2(this.done ? 'flat' : 'sits'); if (this.done) this.d = -1; } break; }
      // (the last crumb of light rolls by: he would not, he really would not. *Pat*)
      case 'flat': { b.mode = 'last'; const u = Math.max(0, Math.min(1, (this.t - 0.5) / 1.5)), e = 1 - (1 - u) ** 2; b.x = this.x - 230 + 105 * e; b.h = this.t < 0.5 ? -99 : 8; if (this.t >= CAT.pat && this.t - dt < CAT.pat) this.log.push('pat'); break; }
      default:
    }
  }
  private wiggles(x: number, on: number | null, secs: number) { this.to = x; this.onto = on; this.secs = secs; this.to2('wiggles'); }
  private lands(p: GuardHim, tell: GuardTell | null) {
    /* (he leapt at Pokey, who had not got past him: that is no ring) */ const his = this.holds, b = this.bead, on = this.onto, hit = on === null && Math.abs(p.x - this.to) < CAT.lands && p.y > this.R.floor - 90; this.h = on === null ? 0 : this.R.caps[on].high; this.pounces++; /* (one he let go, and Pokey ran under it: the next he lets go too) */ if (!hit) this.mine = 0; this.smug = false; this.to2('puzzled'); this.log.push(hit ? 'hit' : on === null ? 'nothing' : `cap ${on}`);
    if (b.mode === 'rests' && Math.abs(b.x - this.to) < 60) b.mode = 'under'; else if (b.mode === 'held' && (hit || (on !== null && Math.abs(p.x - this.x) < 120))) b.mode = 'under';
    // (the very first, before he has thrown it once: nothing can go. Under the paw he may be)
    if (hit) {
      this.flat = 0; if (this.thrown || this.pounces > 1) {
        /* (she is still telling him: this one is for nothing, and is none of the two) */ const early = this.under === 1 && this.warned < CAT.warns; if (!early) this.under++; const knows = this.under > CAT.knows, soft = early || this.under > CAT.dear[this.round]; tell?.missed(this.x, soft);
        if (this.under === 1 && !early) { this.warned = 0; tell?.hush(); /* (up already, from a moment ago: from its beginning) */ tell?.cue('soft', true); } else if (knows) tell?.cue('soft'); else if (!soft) tell?.cue('aims'); this.beside(); this.log.push(soft ? 'soft' : 'claws');
        const counts = knows && this.idle < CAT.idle;
        // (round two: off him, and with that same bound up on to the next dark one. Slower than a throw, but on it goes)
        if (counts && this.round === 1) { let k: number | null = null; this.R.caps.forEach((c, i) => { if (this.wants(i) && (k === null || Math.abs(c.x - this.x) < Math.abs(this.R.caps[k].x - this.x))) k = i; }); if (k !== null) { b.mode = 'under'; this.onto = k; this.to = this.R.caps[k].x; this.d = this.to < this.x ? -1 : 1; this.from = { x: this.x, h: 0 }; this.long = CAT.leap.least + Math.abs(this.to - this.x) * CAT.leap.per; this.to2('leaps'); this.log.push('bounds on'); } return; }
        if (!counts || this.round !== 0) return;
      }
    }
    if (on !== null && this.wants(on)) {
      if (this.R.caps[on].spots) { this.spots++; this.vain = 0; this.gone3 = 0; this.lit[on] = this.spots >= this.spotsNeed; } else this.lit[on] = true;
      tell?.got(); if (this.round === 1 && this.R.caps.some((c, k) => this.wants(k)) && this.R.caps.every((c, k) => !this.wants(k) || Number.isNaN(CatHall.reach(c.high)))) tell?.cue('tall');
      tell?.cue('lit'); return; }
    // (beside the one it was thrown for: next time more of the aiming is done for him)
    if (!hit) this.beside(); if (this.round === 0 && on === null && !his) tell?.got();
  }
  private beside() { if (this.round > 0 && this.aimed !== null && this.wants(this.aimed)) this.tries[this.aimed]++; this.aimed = null; }
  /** it is given him: the mushrooms of this round wake by themselves */
  gives() { this.handed = true; if (this.round === 2) this.grown = 1; this.lit = this.lit.map((v, i) => v || (this.round === 1 ? i < this.last : this.round === 2)); if (this.round === 2) this.spots = this.spotsNeed; }
}
/** one of the three rounds, in the one hall */
export class CatRound implements GuardRound {
  private begun = false; private asked = false; private played = false;
  constructor(readonly i: number, readonly H: CatHall) {}
  again() { this.afar = 0; this.H.sets(this.i, true); this.begun = true; this.played = false; }
  turn(): 1 | -1 | null { const d = this.H.turns; this.H.turns = null; return d; }
  tap() { this.asked = true; this.H.tapped = true; }
  given() { this.H.gives(); }
  /** round two, s since one more was lit, with no sleeping one near him: which way the next is. And round three: so often he washed, and nobody threw */
  private lost = 0; private idles = 0; private shut = false; private had = 0;
  /** (round three, and he is still far from him) */
  get notYet() { return this.i === 2 && this.H.apart && this.afar < CAT.far.waits; }
  /** so long has he been far from him, in all (s). For ever it is no excuse: on Easy who stayed at the left wall was never let through (ENG-W5H, 12-30) */ private afar = 0;
  /** ("on a purple one" is what he has just done, and it flew through under it; and when only a tall one is left it is no help at all) */
  get helpWaits() { const H = this.H; return H.bead.mode !== 'held' || /* (he is about to have it: she would be cut off, 1.4 s of her was all one saw; the real game, 12-31) */ H.mode === 'wiggles' || H.mode === 'leaps' || (this.i === 2 && H.apart) || (this.i === 0 ? H.thrown > 0 && H.knows && !H.past : this.i === 1 && (H.low < CAT.low || H.tallOnly)); }
  private hints(dt: number, him: GuardHim, tell: GuardTell) {
    const H = this.H; if (this.i === 2 && H.apart) this.afar += dt; if (this.i === 1) {
      let near = Infinity, side = 0, lit = 0; H.R.caps.forEach((c, k) => { if (H.lit[k]) lit++; if (H.wants(k) && Math.abs(c.x - him.x) < near) { near = Math.abs(c.x - him.x); side = Math.sign(c.x - him.x); } });
      if (lit !== this.had) { this.had = lit; this.lost = 0; } this.lost = near < CAT.far.sees || !side ? 0 : this.lost + dt; if (this.lost > CAT.far.secs) { this.lost = 0; tell.cue(side < 0 ? 'left' : 'right'); }
    } else if (this.i === 2 && H.apart) { this.idles = 0; this.shut = false; if (H.shown > CAT.far.shown && H.bead.mode === 'held') { this.lost += dt; if (this.lost > 0.3) tell.cue('go'); if (this.lost > CAT.far.secs) { /* (and again, each 15 s) */ this.lost = CAT.far.secs - CAT.dawdles.each; H.quiet = 0; tell.cue('go2'); } else if (H.quiet > CAT.mute) { /* (who runs by again and again: each time her clock began anew, 22 s) */ H.quiet = 0; tell.cue('go2'); } }
    } else if (this.i === 2) { this.lost = 0; const now = H.gone && H.bead.mode === 'held'; if (this.shut && !now) { if (H.bead.mode === 'held') this.idles++; else this.idles = 0; if (this.idles >= CAT.far.washes) { this.idles = 0; tell.help(); } } this.shut = now; }
  }
  private enters() { if (this.begun) return; this.begun = true; this.H.sets(this.i, this.i > 0 && !this.H.handed && this.H.pounces === 0 && !this.H.lit[0]); }
  step(dt: number, him: GuardHim, tell: GuardTell) { this.enters(); this.played = true; if (this.asked) { this.asked = false; this.H.throws(him); } this.H.step(dt, him, tell); this.hints(dt, him, tell); }
  /** he has the light in his mouth, or it is on its way home: no other round begins in that */
  get goesOn() { const b = this.H.bead.mode; return this.H.mode === 'leaps' || b === 'under' || b === 'mouth' || b === 'home' || b === 'last'; }
  rests(dt: number, him: GuardHim) { this.enters(); this.H.won = this.played; this.asked = false; this.H.step(dt, him, null); }
  /** (under his paw he waits till it is lifted) */
  get holds() { return this.H.flat < 0.75; }
  get glows() { return this.H.mode === 'wiggles' && this.H.bead.mode !== 'held' ? (this.i === 0 || (this.H.onto !== null && this.H.wants(this.H.onto)) ? 1 : 0) : 0; }
}
