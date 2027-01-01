/**
 * pieces/ferryPiece — THE FERRY (ferry.ts has the rule; the guardians' frame, guardian.ts, has the rounds, hearts, words and end; direct/lay.ts Beat.ferry lays it; 2-10 in gray; DIRECT-64). The frame's own piece, with a
 * back under it: ONE floor, put at every step where the back is under him; his feet slip on it as the rule says; the bite, the dunk, the tail's push and the slam of his chin throw him; the three from the village
 * stand on it too. BETWEEN THE ROUNDS HE SWIMS: the bank goes away behind them, the liana on its bough comes by, and goes. Drawn in gray: a crocodile of plain shapes, whole and turned about his middle, his tail up the bank.
 */
import type { FocusBox, PieceHost, PieceKind, PieceLayer } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Platform, Vine } from '../types.ts';
import { vineAngle } from '../physics.ts';
import { GUARDIANS, type Guardian, type GuardDoes, type GuardHim, type GuardianCast, type GuardRound, type GuardTell } from '../guardian.ts';
import { Ferry, FERRY, type FerryEvent, type FerryRound, type FerryRow, type Guest } from '../ferry.ts';
import { GuardianPiece } from './guardianPiece.ts';
import { sound } from '../audio.ts';
import { bellyAt, BOUGH, CROCUS_ART, drawBough, drawDeep, drawDepth, drawCrocus, drawCrown, drawFish, drawGuest, drawPads, foam, spray, tailLine } from './ferryPaint.ts';

export interface FerryLaid { row: FerryRow; /** the floor's id */ id: number }
/** THE RIVER GOES BY between two rounds: so far (px), so fast (px/s), and so it sets off (px/s²) */
export const GOES = { by: 1400, /** and the village behind so much further: then no bright flower of the bank stands alone over his back in round two (a newcomer took it for a sign, DIRECT-65) */ drifts: 1.5, fast: 640, sets: 700, /** he hangs on the liana so long, and is let down: caught, and as the round is over (s) */ hangs: 1.8, over: 0.7, /** her help waits while he is doing it, but not longer than so after the last word was over, so that nobody hears nothing for 20 s (s) */ quiet: 14 } as const;
/** in round three so much of the water before his jaws is in the picture (px), upright too: the wave comes from there */
const AHEAD = 110;
/** what "To the other end!" is about, by name, so that it can be taken back */
const ABOUT_END = 'ferry:end';
/** his hands reach so far over his feet as he hops, and a little more (px) */
const HANDS = 128;
/** THE CROWN, at the end (s): it bobs up beside him so far from his middle (px); Pokey goes for it, so fast (px/s), carries it over his head, and it sits on what is uppermost of him: his chin */
export const CROWN = { up: 2.7, at: -110, goes: 3.4, walks: 165, to: 168, sits: 228, jumps: 0.35, lifts: 0.3, /** and then he goes ashore, where the three wave (px from the middle) */ ashore: 364,
  /** in paint he lies otherwise: the crown sits on his skull, behind the brow, crooked (`leans`), its band down over the bone; and from there Pokey hops ashore over his snout */ painted: { to: 112, sits: 146, high: 37, leans: -0.42, hops: 150 } } as const;
/** A ROUND FOR THE FRAME: the back's own rule. What happened to it, the piece says (`tells`); what it costs, the frame */
export class FerryRule implements GuardRound {
  f: Ferry; /** got, and misses at x, since the last step */ private got = 0; private bad: number[] = []; private missed = false; hangs = false;
  constructor(readonly row: FerryRow, readonly n: FerryRound, readonly easy: boolean, readonly need: number) { this.f = new Ferry(row, n, easy, need); }
  tells(e: FerryEvent | 'splash') {
    if ((e === 'won' && this.n === 1 && this.f.dir > 0) || e === 'caught' || e === 'part') this.got++; const x = this.row.x + FERRY.tip; if (e === 'bite' || e === 'splash' || e === 'wet') { this.bad.push(x); this.missed = true; }
    // (who slid in the first bow is only caught: it is the free one of the round, if that is not gone yet; a heart it never costs)
    if (e === 'slid' && !this.missed) { this.bad.push(x); this.missed = true; }
    // (a wet seat and who fell in cost nothing: they are no miss. On Easy nothing does, and there they count, so that who gets nowhere is given it)
    else if (this.easy && (e === 'dunk' || e === 'oh')) this.bad.push(this.row.x + FERRY.rest);
  }
  /** (Dot's words for what has just happened: the row's own, by name. Said past the frame they were never on the screen: it keeps every other line down while he plays, 12-30) */ readonly cues: string[] = [];
  step(dt: number, _him: GuardHim, tell: GuardTell) { this.quiet = this.speaks ? 0 : this.quiet + dt; for (const c of this.cues.splice(0)) tell.cue(c); for (; this.got > 0; this.got--) tell.got(); for (const x of this.bad.splice(0)) tell.missed(x); }
  again() { this.f = new Ferry(this.row, this.n, this.easy, this.need); this.got = 0; this.bad = []; this.missed = false; }
  given() { this.f.give(); }
  /** a word is up (the piece says so); and so long none was (s) */ speaks = false; private quiet = 0;
  /** nobody is told to do what he is doing, nor what is as good as done; nor does it wait behind another word, till it is no longer true */ get helpWaits(): boolean { return this.speaks || (this.quiet < GOES.quiet && (this.f.doing || this.hangs)) || (this.f.nearly && (this.quiet < GOES.quiet || this.f.gaining)); }
  /** a lamp is dark or lit, never half (the lead, 12-29): half lit it sent READ-2 looking for its other half */
  readonly glows = 0;
}
const of = (g: Guardian): Ferry => (g.round as FerryRule).f;
/** the way to s, for who knows it */
const to = (s: number, at: number): GuardDoes => (Math.abs(s - at) < 14 ? {} : { goes: s < at ? 1 : -1 });
export const FERRYMAN: GuardianCast = {
  rounds: (row, easy) => { throw new Error(`${row.name}, ${easy ? 'easy' : 'normal'}: his rounds need his back (FerryPiece)`); },
  draw() { /* the piece draws him, for he is its floor */ },
  winds: (g) => of(g).winds,
  mouth(g) {
    const f = of(g), R = f.row, F = FERRY, rolled = g.i === 2 && (g.part === 'end' || g.part === 'over') && g.t > 1.9, x = R.x + F.neck + (f.turned ? 20 : 60), y = R.y + F.neck * Math.sin(f.angle) - (rolled ? 100 : 84);
    return { x, y, head: { x0: R.x + F.neck - 50, x1: R.x + F.tip, y: y + 50 } };
  },
  // THE TEETH ARE ALWAYS IN THE PICTURE: from him to the jaws' tip; and the liana, when he may be thrown to it
  look(g, p, view): FocusBox | null {
    const f = of(g), R = f.row, F = FERRY, two = g.i === 1; if (p.x < R.x + F.bank - 330) return null;
    if (g.i === 2 && (g.part === 'end' || g.part === 'over') && (g.part === 'over' || g.t > 0.6)) return { x0: g.part === 'over' || g.t > 6.6 ? R.x - 70 : R.x - 130, x1: R.x + F.tip + 205, y0: R.y - 190, wide: view.h > view.w ? 1.5 : 1.2, y1: R.water + 50, rate: 2.6 };
    const high = two ? R.y - R.vine.up - R.vine.long + 150 : R.y - 190, tall = view.h > view.w; // (one frame for the whole of round two, liana and water in it, wherever he hangs)
    // (upright as near as it goes with his teeth in it; round three needs the water before him: the wave)
    if (tall && g.i < 2) return { x0: Math.min(p.x - 24, R.x + F.root + 8), x1: R.x + F.tip - 22, y0: high, wide: 1.5, y1: R.water + (two ? 4 : 50), rate: 2.6 };
    // (sideways the view of round two stands: thrown up to the liana he hangs over the water he came from, never over a wall of river)
    if (two && !tall) return { x0: R.x + F.root - 20, x1: R.x + F.tip, y0: high, y1: R.water, foot: 0.77, still: 'both', holds: true, wide: 1.3, rate: 2.6 };
    return { x0: Math.min(p.x - 40, R.x + F.root - (g.i === 2 ? 10 : 20)), x1: R.x + F.tip + (g.i === 2 ? AHEAD : 0), y0: high, wide: view.h > view.w ? 1.5 : 1.2, y1: R.water + (two ? 4 : 50), rate: 2.6 };
  },
  hears(e, host, g) { if (e.what === 'got') sound.playRoadStep([0, 4, 7][Math.min(2, g.have - 1)] ?? 0); else if (e.what === 'won') sound.playRoadStep(12); else if (e.what === 'moment' && e.name === 'rolls') { sound.playSplash(); host.shake(0.3); } },
  knows(g, him): GuardDoes {
    const r = g.round as FerryRule, f = r.f, s = f.s(him.x); if (g.part !== 'plays') return { off: true }; if (r.hangs) return {}; if (s < FERRY.rest - 20) return { goes: 1 };
    if (r.n === 3) { const w = f.guests.reduce((q, z) => q + (z.swims > 0 ? 0 : FERRY.each[f.easy ? 'easy' : 'normal'] * z.s), 0); return to(s, Math.max(-185, Math.min(160, -w - 185 * (f.heave(0.35) + f.bowing(0.9))))); }
    if (f.mode === 'tip') return f.dir > 0 ? to(s, -170) : to(s, 150); if (r.n === 1) return to(s, -10);
    return f.mode === 'gape' ? to(s, f.saw < 0 ? 120 : -150) : f.mode === 'slam' ? {} : to(s, 60);
  },
};
GUARDIANS.ferryman = FERRYMAN;
type C = CanvasRenderingContext2D;
const crown = (c: C) => { c.fillStyle = '#d9d2b0'; c.beginPath(); c.moveTo(-20, 0); c.lineTo(-24, -24); c.lineTo(-10, -12); c.lineTo(0, -28); c.lineTo(10, -12); c.lineTo(24, -24); c.lineTo(20, 0); c.closePath(); c.fill(); c.stroke(); };
export class FerryPiece extends GuardianPiece {
  readonly helps = true as const;
  readonly said: Array<{ t: number; round: number; what: FerryEvent | 'splash'; s: number; a: number }> = [];
  private toss: { in: number; up: number; vx: number } | null = null; /** thrown, he flies where he was thrown: a thumb held towards the teeth flew him straight back into them */ private flies: { vx: number; t: number } | null = null; private push = 0; private was = NaN; /** how far the tail stands up, 0 to 1 */ private stood = 0; private inside = false; /** how far his head is turned back, 0 to 1 */ private face = 0; /** water flung up, 1 to 0 */ private drops = 0; private shown = false; private warned = false; private shake = 0; /** his crown hops: he saw him as near as can be (1 to 0) */ private hop = 0; /** round two, till the first lamp (s) */ private dark = 0; /** since her last word (s), and the bites she knows of */ /** round one: so long he stands halfway up (s), and how often she has said it */ private half = 0; private halfAt = 0; private lowest = -999;
  private thumb = { way: 0 as -1 | 0 | 1, for: 0 }; private hung = 0; /** the river runs past him (px), and how fast now (px/s) */ private ran = 0; private runs = 0; /** the fish: how frightened (1 to 0), and how far they have fled (px) */ private fright = 0; private fled = 0; /** how far he has swum from the bank (px), and how fast he goes */ private gone = 0; private speed = 0; private seen: Ferry; private readonly bank: Platform | undefined; /** in paint the far bank is a piece of ground like the first */ private readonly shore: Platform | undefined; private readonly bankX: number; private readonly vineX: number; private readonly vineY: number; private fetched = false;
  constructor(readonly laid: FerryLaid, host: PieceHost, room: (r: NonNullable<GeneratedStage['room']>) => void, private readonly liana: Vine) {
    const row = laid.row; GUARDIANS.ferryman = { ...FERRYMAN, rounds: (g, easy) => ([1, 2, 3] as const).map((n) => new FerryRule(row, n, easy, (easy ? g.easyNeed : undefined) ?? g.need)) };
    super(row.guardian, host, room); this.pads = row.x + 480; this.seen = this.f; this.bank = host.platforms.find((q) => q.id !== laid.id && Math.abs(q.x + q.width - row.x - FERRY.bank) < 1); this.shore = row.painted ? host.platforms.filter((q) => q !== this.bank && q.id !== laid.id && q.y === row.y - 6)[0] : undefined; this.bankX = this.bank?.x ?? 0; this.vineX = liana.x; this.vineY = liana.bottomY; if (row.painted) CROCUS_ART.load(); this.goesBy();
  }
  /** how far the liana has come down for who needs it, 0 to 1 */ private low = 0; /** its end curls up out of his hands, so far (px): nobody hops to it, only the bite throws him there */ private curls = 0;
  /** (its own evening: none of the world's leaves hangs over it, blue-green before an orange sky) */
  get ownAir(): boolean { return !!this.laid.row.painted; }
  drifts(): number { return this.laid.row.painted ? this.ran : 0; }
  /** in paint, and the picture is in */
  private get painted(): boolean { return !!this.laid.row.painted && CROCUS_ART.load(); }
  private get rule() { return this.g.round as FerryRule; }
  get f(): Ferry { return this.rule.f; }
  private floor(host: PieceHost): Platform { return host.platforms.find((q) => q.id === this.laid.id)!; }
  /** the bank and the liana, where the river has them now */
  private goesBy() { if (this.bank) this.bank.x = this.bankX - this.gone; this.liana.x = this.vineX + GOES.by - this.gone + FERRY.eases.near * this.low; this.liana.bottomY = this.vineY + FERRY.eases.down * this.low - this.curls; this.f.sinks = Math.max(0, Math.min(1, this.gone / 160)); }
  /** the frame's step, and what it brought: the next round's back lies as this one's lay */
  private frame(dt: number, host: PieceHost) {
    super.step(dt, host); const f = this.f; if (f === this.seen) return;
    if (f.round > this.seen.round) { f.angle = this.seen.angle; f.turn = this.seen.turn; } this.seen = f; this.fetched = false; this.goesBy();
  }
  step(dt: number, host: PieceHost): void {
    const f = this.f, g = this.g, R = f.row, F = FERRY, p = host.player, fl = this.floor(host);
    const on = host.standingOnId === fl.id && p.grounded, before = f.surface(p.x), lands = on && Number.isFinite(this.was) ? this.was : 0, hangs = p.isVineSwinging || p.climbing; this.was = on ? NaN : Math.max(0, p.vy); this.rule.hangs = hangs;
    const way = host.steer ?? 0; this.thumb = way === this.thumb.way ? { way, for: this.thumb.for + dt } : { way, for: 0 };
    this.rule.speaks = !!g.word; f.hushed = g.word?.word.who === 'Dot' && (g.i === 2 || g.word.word.when === 'help'); for (const e of f.step(dt, { x: p.x, on, lands, hangs, thumb: this.thumb })) { this.rule.tells(e); this.does2(e, host); }
    // (out on the river nothing of it begins before the frame says so)
    if (f.round > 1 && g.part === 'opens') f.t = 0;
    // (who only hangs there is let down again)
    this.hung = hangs ? this.hung + dt : 0; if (this.hung > (g.part === 'plays' ? GOES.hangs : GOES.over)) { this.hung = 0; host.letGo(); }
    // HE SWIMS: from the bank to the liana, from the liana to the village
    const goal = GOES.by * Math.min(2, g.i + (g.part === 'seam' && !hangs && (g.i > 0 || g.t > 0.6) ? 1 : 0)), left = goal - this.gone; if (left > 0) { this.speed = Math.min(GOES.fast, this.speed + GOES.sets * dt, Math.max(60, Math.sqrt(2 * GOES.sets * left))); const by = Math.min(left, this.speed * dt); this.gone += by; this.ran += by * GOES.drifts; this.goesBy(); } else this.speed = 0;
    // (it comes down slowly, and never while he hangs on it)
    if (g.i === 1 && f.eased && this.low < 1 && !hangs && this.gone >= GOES.by) { this.low = Math.min(1, this.low + dt / 1.2); this.goesBy(); }
    const shy = g.i === 1 && !f.thrown && !hangs && !p.grounded && Math.abs(p.x - this.liana.x) < 170 ? Math.max(0, this.vineY + FERRY.eases.down * this.low - (p.y + Math.min(0, p.vy) * 0.12 - HANDS)) : 0; if (shy !== this.curls) { this.curls = shy > this.curls ? Math.min(150, shy) : hangs || f.thrown ? 0 : Math.max(shy, this.curls - 160 * dt); this.goesBy(); }
    if (this.shore) this.shore.x = f.round === 3 ? R.x + F.tip - 14 + (1 - f.far) * 1500 : R.x + 9000;
    // (won, and he is not on the back: the tail throws him on to it, for the bank goes)
    if (g.part === 'seam' && !this.fetched && f.s(p.x) < F.rest - 16 && p.grounded) { this.fetched = true; this.push = 1; sound.playWhoosh(); this.fling(F.spat, 1000, 0, f.s(p.x)); }
    if (on && f.slip) p.x += f.slip * dt;
    // (his tail stands up: who is on the back stays on it. And over the neck he goes only where the teeth are)
    this.stood += ((f.stands ? 1 : 0) - this.stood) * Math.min(1, dt * 9); const edge = R.x + F.rest, neck = R.x + F.teeth; if (!f.stands) this.inside = false; else if (p.x >= edge) this.inside = true; else if (this.inside) { p.x = edge; if (p.vx < 0) p.vx = 0; }
    if (f.neck && p.x > neck && p.y > R.y - 150) { p.x = neck; if (p.vx > 0) p.vx = 0; }
    // (one floor, as high as the back is where he will be; whoever was over it and is now under it stands on it: the back came up to him)
    const land = f.round === 3 && f.mode === 'done' && f.s(p.x) > F.tip - 22; if (land && fl.width < 1200) fl.width = 1200; const rolled = f.round === 3 && f.mode === 'done' && R.painted ? Math.max(0, Math.min(1, (f.t - 1.7) / 0.3)) : 0, y = land ? R.y - 6 : f.surface(p.x + p.vx * dt) + (rolled ? rolled * bellyAt(f.s(p.x)) : 0); fl.y = y; if (on && !this.toss) p.y = y; else if (!p.grounded && !hangs && p.y <= before + 3 && p.y > y - 1 && p.vy >= 0) p.y = y - 1;
    // (in his mouth: it is shut, and he is not to be seen)
    if (f.holds) { p.x = R.x + F.mouth; p.y = f.surface(p.x); p.vx = p.vy = 0; }
    this.face += ((f.turned ? 1 : 0) - this.face) * Math.min(1, dt * 11);
    if (this.toss && (this.toss.in -= dt) <= 0) { host.toss?.(this.toss.up, this.toss.vx); p.facing = this.toss.vx < 0 ? -1 : 1; this.flies = { vx: this.toss.vx, t: 0 }; this.toss = null; }
    else if (this.flies) { if (hangs || (this.flies.t += dt) > 1.2 || (this.flies.t > 0.1 && p.grounded)) this.flies = null; else p.vx = this.flies.vx; }
    this.push = Math.max(0, this.push - dt * 1.6); this.shake = Math.max(0, this.shake - dt * 3); this.drops = Math.max(0, this.drops - dt * 1.5); this.hop = Math.max(0, this.hop - dt * 1.3); this.runs += ((f.round === 3 && f.mode === 'swims' && f.lies && f.guests.length ? 150 : 0) - this.runs) * Math.min(1, dt * 3); if (this.runs < 1) this.runs = 0; this.ran += dt * this.runs;
    this.fright = Math.max(f.mode === 'slam' && f.t < 0.2 ? 1 : f.mode === 'bite' || Math.abs(f.turn) > 0.75 ? 0.7 : 0, this.fright - dt * 0.7); this.fled += dt * (16 + 330 * this.fright * this.fright);
    // (past the jaws there is only water: back on the bank, or on his back)
    if (!on && !hangs && p.y > Math.max(R.water, y) + 46 && p.x > R.x + F.bank - this.gone) { sound.playSplash(); this.say('splash', host); this.rule.tells('splash'); const back = this.gone < 1 ? { x: R.x + F.bank - 60, y: R.bank } : { x: R.x - 60, y: f.surface(R.x - 60) }; host.setBack(back.x, back.y, 'loss'); }
    // (upright his teeth are out of the picture from the bank: once, the picture goes over to them and comes back; any press ends it)
    const v = host.view; if (!this.shown && f.mode === 'bank' && f.round === 1 && f.time > 0.9) { this.shown = true; if (v.x + v.w < R.x + F.tip - 40) host.travel?.({ path: [[R.x + F.neck - 40, v.y + v.h / 2]], go: 0.8, hold: 1, back: 0.6, runs: true }); }
    // ("Mind his mouth!" is said of what can be seen: on his back, with his teeth in the picture. It came with her first word, and upright there was only his tail, 12-31)
    if (!this.warned && f.round === 1 && g.part === 'plays' && on && f.mode !== 'bank' && v.x + v.w > R.x + F.tip - 40) { this.warned = true; this.rule.cues.push('mouth'); }
    // (Dot, twice at the most: after so long without a lamp)
    // (halfway up while he tips it is safe, and nothing comes of it: Dot says where to, twice at the most, DIRECT-53)
    if (f.mode === 'tell' && f.t <= dt * 1.5) this.lowest = -999; this.lowest = Math.max(this.lowest, f.s(p.x)); const halfway = g.i === 0 && g.part === 'plays' && f.mode === 'tip' && f.dir > 0 && on && f.t > 1.4, up = f.s(p.x); if (!halfway || up < this.halfAt - 25) { this.half = 0; this.halfAt = up; } else this.half += dt; /* (he gets no further up, to and fro as he may: who still runs up needs no word, and it came when the round was won) */ /* (and only to him who has run up past the middle, and not far enough: it came to one who had not moved, and to one who had only come back from his mouth, DIRECT-65) */ if (this.half > 1.3 && this.lowest - this.halfAt > 45 && this.halfAt < -25 && this.halfAt > F.rest + 25) this.rule.cues.push('higher');
    if (f.round === 3 && f.mode === 'done' && f.t > 1.55 && f.t - dt <= 1.55) this.drops = 1; /* (he rolls over: whoever stood on his back goes up with it, and comes down on his belly; he hung in the air) */ if (f.round === 3 && f.mode === 'done' && f.t > 1.42 && f.t - dt <= 1.42 && on) { const s = f.s(p.x); this.fling(Math.max(-60, Math.min(80, s)), 640, 0, s); }
    // (first how: lure him, and back. Then what the liana is for. "Lure him!" came after 16 s, and until then the words sent him into the mouth, DIRECT-63)
    if (g.i === 1 && g.part === 'plays' && !g.have) { this.dark += dt; const n = f.count; if (this.dark > FERRY.dark || (n.bites && f.mode === 'calm')) this.rule.cues.push('lure'); if (this.dark > FERRY.vine) this.rule.cues.push('vine'); if (n.bites > 1 && f.mode === 'calm') this.rule.cues.push('bitten'); } const had = g.have;
    this.other(dt, host); this.fetches(dt, host); this.frame(dt, this.here(host)); if (g.have !== had || g.part !== 'plays') this.dark = 0;
  }
  /** ROUND THREE, EVERY TIME they all lie at one end again, from the second "Oh." on: Dot flies to the empty end (DIRECT-65: a newcomer stood 40 s in it, and nobody said a word) */
  private flew = 0; /** her card is up, or on its way; so long he has lain level (s) */ private points = false; private evens = 0; private tipped = 0; private ohs = 0; private calls = 0;
  private other(dt: number, host: PieceHost) {
    const f = this.f, g = this.g; this.flew = Math.max(0, this.flew - dt);
    // (he lies level again, or it is done: her words are taken back at once. They stood on through the whole end, 12-30)
    this.evens = f.lies ? this.evens + dt : 0; if (this.points && (g.i !== 2 || g.part !== 'plays' || this.evens > 0.7)) { this.points = false; this.flew = 0; host.helped?.(ABOUT_END); }
    if (g.i !== 2 || g.part !== 'plays') { this.tipped = this.ohs = this.flew = 0; return; }
    this.tipped = f.lies || f.bow || f.wave !== null ? 0 : this.tipped + dt; const oh = f.count.ohs > this.ohs; this.ohs = f.count.ohs; if (this.flew > 0 || f.count.ohs < 2 || g.word || !(oh || this.tipped > 5)) return;
    this.flew = 7; this.tipped = 0; const s = f.angle > 0 ? -150 : 120; host.help?.('To the other end!', { key: `ferry:other:${++this.calls}`, at: { x: f.row.x + s, y: f.row.y - 70 }, about: ABOUT_END, now: true }); this.points = true;
  }
  /** THE FRAME'S HOST, with two things of this piece's own: a word of the row that means a place is said by Dot THERE ("Lure him!": close to his nose; she hovered over a flower of the bank, and a newcomer stood on that, DIRECT-65); and while she flies to the empty end the frame keeps no line down */
  private hostHere: PieceHost | null = null;
  private here(host: PieceHost): PieceHost {
    if (this.hostHere) return this.hostHere; const { says, show } = host, f = () => this.f, at: Record<string, number> = { lure: 95 }, place = (text: string) => { const w = this.g.row.words.find((q) => q.text === text); return w?.cue ? at[w.cue] : undefined; };
    return (this.hostHere = Object.create(host, { show: { value: () => { if (this.flew <= 0) show(); } }, says: { value: (text: string, who: 'Dot' | 'Pokey', help?: true) => { const s = place(text); if (s === undefined || !host.help) says?.(text, who, help); else host.help(text, { key: `engine:${text}`, at: { x: f().row.x + s, y: f().row.y - 96 }, now: true }); } } }) as PieceHost);
  }
  /** a throw that lands him at `to` on the back */
  private fling(to: number, up: number, wait: number, s: number) { const air = up / 1900 + Math.sqrt((up * up) / 1900 / 2500); this.toss = { in: wait, up, vx: (to - s) / air }; }
  private say(what: FerryEvent | 'splash', host: PieceHost) { this.said.push({ t: +host.t.toFixed(2), round: this.f.round, what, s: Math.round(this.f.s(host.player.x)), a: Math.round((this.f.angle * 180) / Math.PI) }); }
  private does2(e: FerryEvent, host: PieceHost) {
    const f = this.f, s = f.s(host.player.x); this.say(e, host);
    const fling = (to: number, up: number, wait = 0) => this.fling(to, up, wait, s);
    if (e === 'snaps' || e === 'clack') { sound.playLogKnock(false); this.shake = 1; } if (e === 'tell') sound.playBossTell(2); if (e === 'tip') sound.playWhoosh();
    if (e === 'bite') { sound.playLogKnock(false); fling(FERRY.spat, 640, FERRY.shut); host.shake(0.25); }
    if (e === 'dunk') { sound.playSplash(); fling(-20, 480, 0.1); this.drops = 1; }
    // (his chin lands and he flies: straight up, to where the liana hangs; whoever stands nearer to the middle only hops)
    if (e === 'gape') sound.playWhoosh(); if (e === 'slam' && f.hard > 0.93) this.hop = 1; if (e === 'slam') { sound.playLogKnock(false); this.shake = 1; this.drops = 0.4 + 0.6 * f.hard; host.shake(0.15 + 0.35 * f.hard); if (s >= FERRY.back && s <= FERRY.chop) host.toss?.(260); }
    if (e === 'throws') { sound.playBounce(); // (it swings by itself: he is thrown to where its foot will be as he gets there; nobody aims a throw he did not aim)
      const v = this.liana, air = f.up / 1900, to = v.x + Math.sin(vineAngle(v, host.vineClock + air)) * (v.bottomY - v.topY) * 0.85 - f.row.x; this.toss = { in: 0, up: f.up, vx: Math.sign(to - s || 1) * Math.max(45, Math.abs(to - s) / air) }; } if (e === 'caught') host.shake(0.1);
    if (e === 'calls') { sound.playBossTell(2); this.rule.cues.push('bow'); } if (e === 'bows') sound.playWhoosh(); if (e === 'slid') { sound.playLogKnock(false); this.shake = 1; }
    if (e === 'oh') sound.playSplash(); if (e === 'wave') { sound.playWhoosh(); this.rule.cues.push('wave'); } if (e === 'wet') { sound.playSplash(); this.drops = 1; host.shake(0.15); } if (e === 'boards') { sound.playStep(); this.rule.cues.push('aboard'); }
    if (e === 'nod') { sound.playBounce(); fling(-70, 480); } if (e === 'shove') { sound.playWhoosh(); this.push = 1; fling(30, 420); } if (e === 'won') host.shake(0.2);
  }
  /** shut in his mouth he is not drawn */
  drawHero(): boolean { return this.f.holds && this.f.t > 0.1; }
  /** the end: where the crown is. `in`: in the water; `his`: over Pokey's head; `flies`, since then (s); `on`: he has it */
  private crown: { is: 'in' | 'his' | 'flies' | 'on'; t: number } | null = null;
  /** THE CROWN COMES BACK, with nothing asked of him: he goes for it and brings it, wherever he stood */
  private fetches(dt: number, host: PieceHost) {
    const g = this.g, p = host.player, x = this.f.s(p.x); if (g.i !== 2 || (g.part !== 'end' && g.part !== 'over')) { this.crown = null; return; } if (g.t < CROWN.up) return; if (!this.crown) { this.crown = { is: 'in', t: 0 }; sound.playSplash(); } const c = this.crown; c.t += dt;
    if ((c.is === 'in' && g.t < CROWN.goes) || !p.grounded) return;
    if (c.is === 'on') { const d = CROWN.ashore - x; const hops = this.laid.row.painted && x > CROWN.painted.hops && x < FERRY.tip - 30; if (hops) { p.facing = 1; this.fling(CROWN.ashore, 620, 0, x); return; } if (c.t > 0.35 && d > 4) { p.x += Math.min(d, CROWN.walks * dt); p.vx = 40; p.facing = 1; } else p.vx = 0; return; }
    if (c.is === 'flies') { if (c.t > CROWN.jumps) { c.is = 'on'; c.t = 0; sound.playRoadStep(12); } return; }
    const to = c.is === 'in' ? CROWN.at : this.laid.row.painted ? CROWN.painted.to : CROWN.to, d = to - x; if (Math.abs(d) > 7) { p.x += Math.sign(d) * Math.min(Math.abs(d), CROWN.walks * dt); p.vx = Math.sign(d) * 40; /* (his legs; the way is this piece's) */ p.facing = d < 0 ? -1 : 1; } else { p.vx = 0; p.facing = 1; if (c.is === 'in') { c.is = 'his'; c.t = 0; sound.playRoadStep(7); } else { c.is = 'flies'; c.t = 0; } }
  }
  /** the first lily pads come with the river: from here on there are some (its own px). They lay there at once as he set off */ private pads = 0;
  /** he begins the round again: on the bank, or on the back lying level */
  private settles(host: PieceHost) { this.toss = this.flies = null; this.stood = 0; this.inside = false; this.gone = GOES.by * Math.min(2, this.g.i); this.speed = 0; this.low = 0; this.goesBy(); this.pads = this.gone > 0 ? -Infinity : this.f.row.x + 480 + this.ran; this.floor(host).y = this.f.surface(this.g.at.start); }
  respawn(host: PieceHost): void { super.respawn(host); this.seen = this.f; this.settles(host); }
  resume(host: PieceHost, held: readonly number[]): boolean { const i = held[0]; if (i > 0 && i < 3) this.floor(host).y = this.laid.row.y; const ok = super.resume(host, held); if (ok) { this.seen = this.f; this.settles(host); } return ok; }
  /** no card of Dot's lies on his face, wherever it is turned (ENG-W5F's rule for every guardian; the first card of all lay over the snapping mouth, 12-30); and while he tips, nor on the water where the teeth come down */
  guideDangers(out: Array<{ x0: number; y0: number; x1: number; y1: number }>): void {
    const f = this.f, R = f.row, F = FERRY; if (this.g.part === 'over') return; out.push(f.turned ? { x0: R.x + 40, y0: R.y - 130, x1: R.x + 265, y1: R.y + 70 } : { x0: R.x + 170, y0: R.y - 75, x1: R.x + F.tip, y1: R.y + 70 });
    if (f.mode === 'tell' || f.mode === 'tip') out.push({ x0: R.x + 180, y0: R.y - 160, x1: R.x + F.tip, y1: R.y + 160 });
  }
  draw(c: C, layer: PieceLayer, host: PieceHost): void { if (layer === 'world' || layer === 'front') this.paint(c, layer, host); super.draw(c, layer, host); }
  private paint(c: C, layer: PieceLayer, host: PieceHost): void {
    const f = this.f, R = f.row, F = FERRY, t = host.t;
    if (layer === 'front') { this.talk.length = 0; // the water before him
      for (const [i, g] of f.guests.entries()) this.guest(c, host, g, i); // (before Pokey, never behind him)
      const v = host.view, x0 = Math.max(v.x, R.x + F.bank - this.gone - (this.painted ? 26 : 0)), W = f.wave, swell = (x: number) => (W === null ? 0 : 66 * Math.exp(-(((x - R.x - W) / 62) ** 2)) * Math.min(1, (F.from + 60 - Math.abs(W)) / 60)); c.save(); const paint = this.painted; c.globalAlpha = paint ? 0.7 : 0.72; c.fillStyle = paint ? '#4a8086' : '#7d8790'; c.beginPath(); c.moveTo(x0, v.y + v.h); for (let x = x0; x <= v.x + v.w + 12; x += 12) c.lineTo(x, R.water - swell(x) + 4 * Math.sin(x * 0.03 + t * 1.6) + 10 * f.turn * Math.sin(x * 0.05 - t * 5) * Math.max(0, 1 - Math.abs(x - R.x) / 600)); c.lineTo(v.x + v.w, v.y + v.h); c.closePath(); c.fill();
      if (paint) { c.globalAlpha = 1; drawDeep(c, x0 + 40, v.x + v.w, R.water, v.y + v.h, this.ran, this.fled, t); drawFish(c, x0 + 40, v.x + v.w, R.water, this.ran, this.fled, t); } c.globalAlpha = paint ? 0.9 : 0.5; c.strokeStyle = paint ? '#d6ece8' : '#e8ecef'; c.lineWidth = 3; c.beginPath(); for (let x = x0; x <= v.x + v.w + 12; x += 12) { const y = R.water - swell(x) + 4 * Math.sin(x * 0.03 + t * 1.6); if (x === x0) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); this.river(c, host); if (paint && !(f.round === 3 && f.mode === 'done' && f.t > 1.4 && f.t < 2)) { const lies = Math.cos(f.angle), left = this.gone < 1 && !f.stands ? F.root + 20 : F.root - 60; foam(c, R.x + left * lies, R.x + (F.neck + (f.mode === 'done' ? 60 : 40)) * lies, (x) => R.water - swell(x) + 4 * Math.sin(x * 0.03 + t * 1.6), t, Math.min(0.8, Math.abs(f.turn) * 0.7)); } c.restore(); return;
    }
    if (this.painted || Math.abs(this.liana.x - R.x) < 1100) { // the bough the liana hangs from: it goes by with it (gray: right across the picture)
      const v = host.view, L = this.liana, y = L.topY - 6, x0 = v.x - 20, x1 = v.x + v.w + 20; /* (behind him its end falls back a little faster: in round three nothing of it is left at the picture's edge) */ const D = L.x - R.x; if (!(this.painted && drawBough(c, x0, x1, y - 6, L.x - 150, L.x - BOUGH.back, L.x + BOUGH.fore - Math.max(0, -D - 1000))) && Math.abs(D) < 1100) { c.save(); c.fillStyle = this.painted ? '#7a5a3e' : '#74706c'; c.strokeStyle = this.painted ? '#3a2a20' : '#57534f'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y - 22); for (let x = Math.ceil(x0 / 40) * 40; x < x1; x += 40) c.lineTo(x, y - 24 + 5 * Math.sin(x * 0.021)); c.lineTo(x1, y - 22); c.lineTo(x1, y + 8); for (let x = Math.floor(x1 / 40) * 40; x > x0; x -= 40) c.lineTo(x, y + 8 + 4 * Math.sin(x * 0.017)); c.closePath(); c.fill(); c.stroke(); c.restore(); } }
    const body = '#8b9186', dark = '#5d6359', belly = '#b9bdb1', a = f.angle, mad = f.dir > 0, up = f.mode === 'tell' && mad ? 1 : f.mode === 'tip' && mad ? 0.7 : f.mode === 'gape' ? 0.6 + 1.2 * f.hard : 0;
    // the tail: it lies on the bank, and curls up behind whoever waits on it
    if (this.painted) { const v = host.view; drawDepth(c, Math.max(v.x - 4, R.x + F.bank - this.gone - 26), v.x + v.w + 4, R.water, v.y + v.h); this.inPaint(c, host); return; }
    c.save(); c.fillStyle = body; c.strokeStyle = dark; c.lineWidth = 3; c.lineJoin = 'round'; c.beginPath(); const T0 = R.x + F.bank - 70, T1 = R.x + F.root + 20, lift = (x: number) => this.lift(x);
    for (let x = T0; x <= T1; x += 14) c.lineTo(x, f.surface(x) - lift(x)); for (let x = T1; x >= T0; x -= 14) { const k = (x - T0) / (T1 - T0); c.lineTo(x, f.surface(x) - lift(x) + 4 + 62 * k * k); } c.closePath(); c.fill(); c.stroke(); c.restore();
    const over = f.round === 3 && f.mode === 'done' ? Math.max(0, Math.min(1, (f.t - 1.5) / 0.5)) : 0; c.save(); c.translate(R.x, R.y + 108 * over); c.rotate(a); c.scale(1, 1 - 2 * over); c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = dark;
    // legs, the body, its plates (their tops are where he stands)
    for (const [x, k] of [[-170, 0], [130, 2]] as const) { c.fillStyle = dark; c.beginPath(); c.ellipse(x, 84, 34, 22, 0.35 * Math.sin(t * 2 + k), 0, 7); c.fill(); }
    c.fillStyle = body; c.beginPath(); c.moveTo(F.root - 6, 0); c.lineTo(F.neck + 14, 0); c.quadraticCurveTo(F.neck + 40, 50, F.neck - 10, 86); c.quadraticCurveTo(0, 124, F.root + 20, 74); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = belly; c.beginPath(); c.moveTo(F.root + 40, 76); c.quadraticCurveTo(0, 122, F.neck - 16, 84); c.quadraticCurveTo(0, 92, F.root + 40, 76); c.fill();
    c.fillStyle = dark; for (let x = F.root + 14; x < F.neck - 10; x += 34) { c.beginPath(); c.moveTo(x, 1); c.lineTo(x + 13, 13); c.lineTo(x + 26, 1); c.closePath(); c.fill(); }
    // the head: turned back over his shoulder on a bent neck, the mouth opens to who is on his back; else it lies before him
    const face = this.face, turn = 1 - 2 * face; const lifts = Math.max(0, Math.sin(a)) * F.neck * 0.5 * face; if (face > 0.05) { c.save(); c.lineCap = 'round'; for (const [w, col] of [[66, dark], [60, body]] as const) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(F.neck - 24, 46); c.quadraticCurveTo(F.neck + 70 * face, 62 - lifts * 0.6, F.neck + 88 * face, 26 - lifts); c.stroke(); } c.restore(); }
    c.translate(F.neck + 4 + 92 * face, 26 - 6 * face - lifts); c.rotate(-0.6 * a * face); c.scale(Math.abs(turn) < 0.12 ? 0.12 * (turn < 0 ? -1 : 1) : turn, 1); c.rotate(-0.16 * up * (1 - face) - (f.mode === 'air' ? 0.1 + 0.05 * Math.sin(t * 30) * this.shake : 0) + (f.mode === 'done' ? 0.1 : 0)); if (f.holds) { const q = 1 + 0.07 * Math.sin(t * 38); c.scale(q, 2 - q); } const j = f.jaws, L = F.tip - F.neck - 6;
    const tooth = (x: number, y: number, d: number) => { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(x - 7, y); c.lineTo(x, y + d); c.lineTo(x + 7, y); c.closePath(); c.fill(); c.lineWidth = 1.5; c.stroke(); c.lineWidth = 3; };
    if (j > 0.03) { c.fillStyle = '#3a2f33'; c.beginPath(); c.moveTo(0, 18); c.lineTo(L, 18); c.lineTo(L * Math.cos(j * 1.05), -L * Math.sin(j * 1.05)); c.closePath(); c.fill(); }
    c.fillStyle = body; c.beginPath(); c.moveTo(-16, 10); c.lineTo(L - 8, 14); c.quadraticCurveTo(L + 8, 26, L - 14, 38); c.quadraticCurveTo(L * 0.4, 58, -20, 52); c.closePath(); c.fill(); c.stroke(); for (let x = 22; x < L - 14; x += 19) tooth(x, 13, -15);
    c.save(); c.rotate(-j * 1.05); c.fillStyle = body; c.beginPath(); c.moveTo(-22, 14); c.quadraticCurveTo(-24, -30, 14, -34); c.quadraticCurveTo(L * 0.5, -14, L - 12, -16); c.quadraticCurveTo(L + 10, -8, L - 2, 10); c.lineTo(0, 14); c.closePath(); c.fill(); c.stroke(); for (let x = 32; x < L - 6; x += 19) tooth(x, 10, 15);
    // the eye: it rolls back to him before a tip; wide when the teeth met nothing; shut at the end
    const back = f.mode === 'tell' || f.mode === 'tip' || f.mode === 'gape' ? -1 : f.mode === 'air' ? 0 : Math.sign(host.player.x - (R.x + F.neck)) * 0.6, big = f.mode === 'air' ? 1.35 : f.mode === 'gape' ? 1 + 0.35 * f.hard : 1; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(8, -34, 15 * big, 0, 7); c.fill(); c.stroke();
    if (f.mode === 'done' && f.t > 0.5) { c.fillStyle = body; c.beginPath(); c.arc(8, -34, 15, 0, 7); c.fill(); c.beginPath(); c.arc(8, -36, 11, 0.4, 2.7); c.stroke(); } else { c.fillStyle = '#26262b'; c.beginPath(); c.arc(8 + 8 * (face > 0.5 ? (f.mode === 'air' ? 0 : 0.8) : back), -34 - (back < 0 ? 3 : 0), f.mode === 'air' ? 4.5 : 6.5, 0, 7); c.fill(); }
    // his crown, always crooked
    c.translate(-14, -44); c.rotate(-0.28 + 0.5 * f.turn); if (!this.crown) { if (this.hop > 0) { c.translate(0, -78 * Math.sin(Math.PI * this.hop)); c.rotate(-6.28 * this.hop); } crown(c); } c.restore();
    c.restore();
    const at = this.crownAt(host); if (at) { // (in the water beside him, over Pokey's head, on his chin)
      const [x, y, turn] = at; c.save(); c.translate(x, y); c.rotate(turn); c.strokeStyle = dark; c.lineWidth = 3; c.lineJoin = 'round'; crown(c); c.restore();
    }
  }
  /** how high his tail stands over its line at x */
  private lift(x: number): number { const R = this.f.row, F = FERRY, k = Math.max(0, Math.min(1, (R.x + F.root + 6 - x) / 95)), end = Math.max(0, Math.min(1, (x - R.x - F.bank + 40) / 60)); return (74 * this.stood + 30 * Math.sin(Math.PI * Math.min(1, this.push))) * Math.sin(Math.PI * Math.pow(k, 0.55)) * end; }
  private crownAt(host: PieceHost): readonly [number, number, number] | null {
    const k = this.crown, R = this.f.row, p = host.player, t = host.t, P = this.laid.row.painted; if (!k) return null; const his = [p.x, p.y - 80, 0.06 * Math.sin(t * 7)] as const, at = P ? CROWN.painted.sits : CROWN.sits, on = [R.x + at, R.y + at * Math.tan(this.f.angle) + (P ? CROWN.painted.high : -3), P ? CROWN.painted.leans : 0.3] as const, u = k.is === 'flies' ? Math.min(1, k.t / CROWN.jumps) : 0, up = Math.min(1, k.t * 3);
    const inIt = [R.x + CROWN.at, R.water - 8 + 34 * (1 - up) + 3 * Math.sin(t * 2), 0.15 * Math.sin(t * 1.7)] as const, /* (up out of the water on to his head) */ v = Math.min(1, k.t / CROWN.lifts), got = v * v * (3 - 2 * v);
    return k.is === 'in' ? inIt : k.is === 'his' ? (got >= 1 ? his : [inIt[0] + (his[0] - inIt[0]) * got, inIt[1] + (his[1] - inIt[1]) * got - 26 * Math.sin(Math.PI * got), his[2] * got]) : k.is === 'on' ? on : [his[0] + (on[0] - his[0]) * u, his[1] + (on[1] - his[1]) * u - 60 * Math.sin(Math.PI * u), on[2] * u];
  }
  private inPaint(c: C, host: PieceHost): void {
    const f = this.f, R = f.row, F = FERRY, t = host.t, shakes = f.mode === 'air' ? 0.07 * Math.sin(t * 30) * this.shake : f.holds ? 0.05 * Math.sin(t * 38) : 0, crown = this.crownAt(host), head = R.x + (this.face > 0.5 ? 165 : 250);
    drawCrocus(c, { x: R.x, y: R.y, angle: f.angle, face: this.face, jaws: f.jaws, shake: shakes, look: (host.player.x - head) / 90 * (this.face > 0.5 ? 1 : 1), mood: f.mode === 'air' || (f.mode === 'slam' && f.t < 1) ? 'wide' : f.holds ? 'shut' : 'sees', crowned: !crown, hop: 78 * Math.sin(Math.PI * this.hop), spin: 0.4 * f.turn - 6.28 * this.hop, nod: f.nod, over: f.round === 3 && f.mode === 'done' ? Math.max(0, Math.min(1, (f.t - 1.5) / 0.5)) : 0, paddles: Math.sin(t * (this.runs > 20 || this.speed > 20 ? 5 : 1.8)) * (this.runs > 20 || this.speed > 20 ? 0.34 : 0.12), tail: tailLine(R.x + (F.root + 12) * Math.cos(f.angle), R.y + (F.root + 12) * Math.sin(f.angle), f.angle, (x) => f.surface(x), R.x + F.bank - 70, this.stood, 26 * this.push + 4 * Math.sin(t * 1.6)) });
    if (crown) drawCrown(c, crown[0], crown[1], crown[2]);
  }
  /** the water flung up, and in round three what passes by: reeds, and at last the far bank */
  private river(c: C, host: PieceHost): void {
    const f = this.f, R = f.row, F = FERRY, v = host.view; c.globalAlpha = 0.9; if (this.drops > 0) spray(c, f.dir < 0 && f.mode === 'dunk' ? R.x + F.rest : R.x + F.neck + 60, R.water, 1 - this.drops);
    if (this.gone < 1) return; if (this.painted) { c.globalAlpha = 1; drawPads(c, v.x, v.x + v.w, (x) => R.water + 4 * Math.sin(x * 0.03 + host.t * 1.6), this.ran, host.t, R.x + (f.round === 3 ? F.tip - 40 + (1 - f.far) * 1500 : 1e6), this.pads); return; } c.strokeStyle = '#6a746f'; c.lineWidth = 5; c.lineCap = 'round'; const step = 260, at = -(this.ran % step); for (let x = Math.floor(v.x / step) * step + at; x < v.x + v.w + step; x += step) for (const d of [0, 14, 30]) { c.beginPath(); c.moveTo(x + d, R.water + 70); c.lineTo(x + d + 5, R.water + 14 - d); c.stroke(); }
    if (f.round !== 3) return; const bank = R.x + F.tip - 14 + (1 - f.far) * 1500; if (bank < v.x + v.w) { c.globalAlpha = 1; c.fillStyle = '#6f6d78'; c.fillRect(bank, R.y - 6, v.x + v.w - bank + 4, 700); c.fillStyle = '#8b8994'; c.fillRect(bank, R.y - 6, v.x + v.w - bank + 4, 7); }
  }
  /** one from the village, in gray: a round body, a hat, eyes that notice nothing */
  private guest(c: C, host: PieceHost, g: Guest, i: number): void {
    const f = this.f, R = f.row, F = FERRY, swims = g.swims > 0, k = swims ? 1 - g.swims / F.floats : 0, from = g.s > 0 ? F.neck + 30 : F.root - 10; let x = R.x + g.s, y = f.surface(x);
    if (swims) { x = R.x + from + (F.root - 40 - from) * k; y = R.water + 26; } if (f.mode === 'done') { const out = guestOut(f, g.s, i); x = R.x + out.s; y = out.y; }
    const hop = Math.max(0, (g.comes - (F.hat - 0.5)) / 0.5), hat = g.comes > 0 && g.comes < F.hat - 0.5 ? Math.sin((Math.PI * g.comes) / (F.hat - 0.5)) : 0, waves = f.mode === 'done' && x >= R.x + F.tip + 93; if (hop > 0) y += hop * (R.water + 20 - y) - 90 * Math.sin(Math.PI * hop);
    const look = waves ? -1 : g.comes > 0 ? Math.sign(host.player.x - x) || 1 : f.side; c.save(); c.translate(x, y); const tilt = swims ? 0.12 * Math.sin(this.ran * 0.1 + i) : f.angle * 0.5; if (this.painted) { const bob = Math.abs(g.v) > 8 && !swims ? -2.5 * Math.abs(Math.sin(host.t * 9 + i)) : 0; drawGuest(c, i, 0, bob - 7 * hat, tilt, look < 0 ? -1 : 1, Math.abs(g.v) > 8 && Math.sin(host.t * 9 + i) > 0, hat > 0 || (!!f.bow && f.bow.t < f.bow.chin) || (waves && Math.sin(host.t * 7 + i * 2) > 0)); this.bubble(c, host, g, hat, i, x, 8, y); c.restore(); return; }
    c.rotate(tilt); c.strokeStyle = '#4b4b55'; c.lineWidth = 3; c.fillStyle = ['#a9a4b4', '#bdb7a4', '#9fb0b3'][i % 3]; c.beginPath(); c.ellipse(0, -25, 17, 25, 0, 0, 7); c.fill(); c.stroke();
    if (waves) { c.beginPath(); c.moveTo(-13, -30); const q = 0.5 * Math.sin(host.t * 9 + i * 2); c.lineTo(-24 - 6 * q, -52); c.stroke(); }
    c.save(); c.translate(0, -16 * hat); c.fillStyle = '#5b5866'; c.fillRect(-17, -50, 34, 5); c.fillRect(-10, -63, 20, 14); c.restore(); c.fillStyle = '#ffffff'; for (const d of [-5, 6]) { c.beginPath(); c.arc(d + 3 * look, -34, 4.5, 0, 7); c.fill(); } c.fillStyle = '#26262b'; for (const d of [-5, 6]) { c.beginPath(); c.arc(d + 4.5 * look, -34, 2, 0, 7); c.fill(); }
    c.rotate(-tilt); this.bubble(c, host, g, hat, i, x, 0, y); c.restore();
  }
  /** what they say in this picture, and where it stands (world px): the middle, the foot, half as wide, as high */ private talk: Array<{ x: number; y: number; w: number; h: number; text: string }> = [];
  /** the few words of one of the three */
  private bubble(c: C, host: PieceHost, g: Guest, hat: number, i: number, x: number, up: number, at: number): void {
    const b = this.f.bow, calls = !!b && b.t < 1.5, text = this.f.mode === 'done' ? '' : calls && g.swims <= 0 && (this.f.count.bows > 1 || b.again) ? (i ? '' : 'The king!') : g.said < 1.4 ? 'Oh.' : hat > 0 ? ['Hello.', 'Room?', 'Morning.'][i % 3] : ''; if (!text) return; const v = host.view, px = v.w / (c.canvas?.clientWidth || v.w), s = 17 * px, w = text.length * s * 0.27 + 12 * px, h = 34 * px, P = host.player, near = Math.max(v.x + w + 6 * px, Math.min(v.x + v.w - w - 6 * px, x)), low = -86 - up, /* (never over Pokey's face: beside him it goes up, DIRECT-65) */ over = Math.abs(near - P.x) < w + 34 && at + low > P.y - 96 && at + low - h < P.y - 14, X = near - x, hw = w, over1 = over ? P.y - 98 - at : low, clash = (q: { x: number; y: number; w: number; h: number; text: string }) => Math.abs(q.x - near) < q.w + hw + 4 && Math.abs(q.y - (over1 + at)) < q.h + 4, hit = this.talk.find(clash); /* (two never speak on top of each other: the same word is said once, another stands above the first, DIRECT-65) */ if (hit && hit.text === text) return; const y = hit ? hit.y - hit.h - 6 * px - at : over1; this.talk.push({ x: near, y: y + at, w: hw, h, text });
    c.fillStyle = '#fffbe8'; c.strokeStyle = '#26262b'; c.lineWidth = 2 * px; c.beginPath(); c.roundRect(X - w, y - h, 2 * w, h, 10 * px); c.fill(); c.stroke(); c.fillStyle = '#26262b'; c.font = `700 ${s.toFixed(1)}px 'Outfit', sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, X, y - h / 2 + px); c.textBaseline = 'alphabetic';
  }
}
/** HOW THE THREE GO ASHORE as it is done: over his head and on to the bank; and whoever is still on him as he rolls over goes up with it, as Pokey does, and comes down on his belly. They stood on nothing for a second while he went under (ENG-W5H, 12-30). `s` from his middle, `y` the world's */
export function guestOut(f: Ferry, from: number, i: number): { s: number; y: number; air: boolean } {
  const F = FERRY, s = Math.min(from + Math.max(0, f.t - 0.25 - i * 0.15) * 340, F.tip + 94 + (2 - i) * 42), ashore = s > F.tip - 14, u = (f.t - 1.42) / 0.68, on = Math.min(s, F.neck), rolled = Math.max(0, Math.min(1, (f.t - 1.5) / 0.5));
  if (ashore) return { s, y: f.row.y - 6, air: false }; const y = f.surface(f.row.x + on) + rolled * bellyAt(on); return u > 0 && u < 1 ? { s, y: y - 105 * Math.sin(Math.PI * u), air: true } : { s, y, air: false };
}
export const FERRY_PIECE: PieceKind = { id: 'ferry', start: (stage, host) => (stage.ferry ? new FerryPiece(stage.ferry, host, (r) => { stage.room = r; }, stage.vines.find((v) => v.vineType !== 'tree_climb')!) : null) };
