/**
 * pieces/homeFlowersPiece — HOME BY THE FLOWERS HE DID NOT PICK running on a stage (homeFlowers.ts; direct/lay.ts Beat.homeFlowers; DIRECT-68). Its pictures:
 * homeFlowersArt.ts; and its own dark over it all. Every ledge on the way catches the light along its edge in that dark, always: no leap is ever blind.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { DOT_FRAMES, drawDotFrame, warmDot } from '../dotSprite.ts';
import { FLICKER_CLIPS } from '../flickerClips.ts';
import { drawFx } from '../bossFx.ts';
import { coldNear, comes, HOME_SAYS, HOME_TEACHES, type HomeTeach, Lost } from '../homeWords.ts';
import { FreshThumb } from '../freshThumb.ts';
import { drawHeroSloth } from '../vectorArt.ts';
import { drawBranchArt } from '../protoArt.ts';
import { BIG, DarkSheet, glints, hole, HOME_ART, lip, post, slim, soft, stalk, trunk, warmGround } from '../homeFlowersArt.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { aheadOf, backTo, BED, bedOf, bends, besideCold, coldBy, bowOf, dirOf, flight, type Flower, headOf, HOME, leanOf, type HomeEvent, type HomeRow, type HomeRun, liftAt, lose, lasts, newHome, nextLight, roadBack, type Place, stepHome, touches, waterOf } from '../homeFlowers.ts';

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
/** he stands at the door so long before the picture goes back along his road (s): a flick meant for the last flower does not end it */
const BREATH = 0.7;
/** the great flower's throw: up, and along (px/s) */
const GREAT = { up: 760, along: 150 } as const;
/** THE TUNE: a scale with no wrong neighbours, in half tones, low to high and down again */
const TUNE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 16, 14, 12, 9, 7, 4, 2] as const;
const GOODNIGHT = [12, 9, 7, 4, 2, 0] as const;
/** notes of the tune together (half tones): what shines or chimes here. (Not the wind chime: its recording is a wooden clatter, pieceSounds.test.ts) */
const chord = (...semis: number[]): void => { for (const n of semis) sound.playRoadStep(n); };
/** ON FOOT IN THE DARK HALF THE WOOD WAKES BEFORE HIM: every so many px a seedling opens, so far ahead of his foot (upright, what lies behind him is out of the picture), and on over a gap to the next bough,
 *  if it is no more than so much higher or lower; it glows so long, and the wood goes out again behind him. A landing wakes them all at once, near to far */
const SEEDS = { every: 52, ahead: 3, step: 170, glows: 2 } as const;
/** STANDING STILL so long in the quiet place he sees the wood ahead; so long the picture goes and comes back, three seconds in all and no more (READ-2, 12-25: eight, and it took him as he ran), over this much of the way home; and at the end of a whole level back along the road (s) */
const LOOK = { after: 1.2, go: 2, hold: 0.2, back: 0.8, far: 0.4, home: 9.5, stays: 2 } as const;
/** THE STILL WATER under the road (homeFlowers.ts waterOf): he goes under in so long (s), and so fast (px/s), and is put back; the crown it throws up, across (px) */
const WATER = { takes: 0.4, sinks: 230, crown: 104, tint: '#86a6f0' } as const;
/** the bough nobody can climb to: how far from its middle Dot sits (px, towards home), her word, and how long it stands (s) */
const MET = { off: 82, says: 'Finally!', stands: 2.4 } as const;
/** a line of hers stands so long (s) */
const STANDS = 3.2;
/** so far past the cold one and nothing given, he is not going to (px) */
const PASSED = 180;
/** put back with the old thumb still down he is told after a second, and again every so many (s) */
/** THE GREAT TREE'S OWN LIGHTS, all over its crown, from its middle (px): how far each lies from his, 0..1 (`d`: so it wakes), how far down (`h`: so it goes out). None where his own hang, nor in the bough he stands on */
const FOLK = Array.from({ length: 90 }, (_, i) => ({ a: (i * 0.7548776662) % 1, b: (i * 0.5698402909) % 1 })).map(({ a, b }, i) => ({ x: (a - 0.5) * 640, y: -290 + b * 420, r: 2.6 + (i % 3) * 0.7 })).filter((q) => Math.hypot(q.x, q.y) > 100 && Math.hypot(q.x / 330, (q.y + 80) / 230) < 1)
  .map((q) => ({ ...q, d: Math.min(1, (Math.hypot(q.x, q.y) - 100) / 280), h: (q.y + 290) / 420 }));
/** he stands at the shut gate the second time: the moment a wayside line waits for (wayside.ts) */
const GATE_AGAIN = 'home:gate';
/** what he does that gets him somewhere: the lost watch counts these (homeWords.ts) */
const DEEDS: ReadonlySet<string> = new Set(['wakes', 'gives', 'lifts', 'lands', 'down', 'bed', 'turns', 'first', 'home', 'deep', 'warms']);
/** the gate: at the end it opens, and the first moth goes by (s) */
const GATE = { opens: 0.9, moth: 2.4 } as const;
/** and before the moth he lifts his jar and looks into it: from so long after the gate is open, so long (s), so high over his feet (px); a touch ends it all after `least` (s) */
const LOOKS = { from: 0.15, takes: 3, high: 152, least: 1 } as const;
/** he picks it up: it comes from where it stands to his hip in so long (s); and the wood grows dark round him in so long */
const PICKS = { takes: 0.5, dusk: 0.8 } as const;
/** a dozing one he leaps for in vain stirs so long (s) */
const STIRS = 1.8;
/** the dark is painted at this much of the picture's size */
const DARK = 0.5;
/** so long a flower he took tries to lift its head (s) */
const TRIES = 1.3;
/** the still water's top under a road: below every bough of it */
export { waterOf };
export class HomeFlowersPiece implements StagePiece {
  readonly kind = 'homeFlowers';
  readonly layers: readonly PieceLayer[] = ['far', 'back', 'world', 'front'];
  readonly rows: readonly HomeRow[];
  readonly runs: HomeRun[];
  /** what happened and when: the hands' and the page's log */
  readonly log: Array<{ t: number; what: HomeEvent | 'fell' | 'jar'; i: number; x: number }> = [];
  at = 0;
  private flash = 0;
  private after = 0;
  private flick = false;
  private wasOn = false;
  /** how far each head leans over to him now (px, eased) */
  private leans: number[] = [];
  /** he has hopped into one he took: it nods, no more (1..0) */
  private nods: number[] = [];
  /** a ride has set him down beside one he took: it tries to lift its head, and sinks again (since when, s) */
  private tries: number[] = [];
  private was: boolean[] = [];
  /** he and the head he is thrown to next, as the picture holds them; and how far that head has opened (0..1) */
  private readonly box = { x0: 0, x1: 0, y0: 0, y1: 0 };
  private opens = 0;
  /** a head he has just landed on or been let down by: a ring of light round it, and since when (s) */
  private ring0 = { x: 0, y: 0, t: 9 };
  /** FLICKER, who shows him the way: in, a light on every step, there before him; then back on the gate; at the dead end on its trunk, before he is there; and as he turns, once round his head and
   *  before him home */
  private readonly fly = { x: NaN, y: 0, n: 0, moves: 0, turned: 0, way: 1 as 1 | -1 };
  private flies(dt: number, p: { x: number; y: number }) {
    const f = this.fly, r = this.rows[0], s = this.runs[0], d = dirOf(r), ways = r.leads;
    if (!ways) return;
    if (Number.isNaN(f.x)) { f.x = r.door.x + d * 60; f.y = r.door.floor - 330; }
    let x = r.door.x, y = r.door.floor - 192, fast = 700;
    if (this.at === 0 && s.phase === 'before') {
      if (f.n < ways.length - 1 && Math.abs(f.x - ways[f.n].x) < 30 && (p.x - ways[f.n].x) * d > -70) { f.n++; sound.playRoadStep(TUNE[f.n + 2]); }
      x = ways[f.n].x; y = ways[f.n].floor - 118;
    } else if (this.at === 0 && s.phase === 'out' && Math.abs(p.x - r.bed.x) < 760) {
      // (from behind him, past him, to the trunk)
      if (Math.abs(f.x - p.x) > 700) { f.x = p.x - d * 420; f.y = p.y - 220; }
      x = r.bed.x + d * 36; y = r.bed.floor - 175;
    } else if (this.at === 0 && s.phase === 'home') {
      if (Math.abs(f.x - p.x) > 700) { f.x = r.bed.x + d * 36; f.y = r.bed.floor - 175; }
      if (!f.turned) chord(12, 16);
      f.turned += dt; const a = f.turned * 5;
      if (f.turned < 1.3) { x = p.x + Math.cos(a) * 58; y = p.y - 70 + Math.sin(a) * 34; fast = 1200; } else if (Math.abs(p.x - r.door.x) > 420) { x = p.x - d * 165; y = p.y - 128; }
    }
    // (HOME AGAIN, AND THE DOOR STILL SHUT: he shows the other way, out from the gate and back, till he is on it)
    const on = this.rows[1], now = this.runs[1]; if (this.at === 1 && on && now.t < 6 && Math.abs(p.x - r.door.x) < 520) { const w = dirOf(on), u = (this.points += dt); x = r.door.x + w * (150 + 130 * Math.sin(u * 2.6)); y = r.door.floor - 150 - 24 * Math.cos(u * 2.6); fast = 900; }
    const k = Math.min(1, dt * 6), dx = (x - f.x) * k, dy = (y - f.y) * k, c = Math.min(1, (fast * dt) / Math.max(1, Math.hypot(dx, dy)));
    f.x += dx * c; f.y += dy * c; f.moves = Math.hypot(dx, dy) > 1.5 ? 1 : 0; if (Math.abs(dx) > 0.6) f.way = dx > 0 ? 1 : -1;
  }
  private points = 0;
  /** THE COLD ONE BEFORE HIM: which, and how far one of his lights has gone ahead to it (0..1) */
  private cold = -1;
  private ahead = 0;
  private looksAhead(dt: number, host: PieceHost) {
    const p = host.player, r = this.row, i = coldBy(r, this.run, p);
    if (i >= 0 && i !== this.cold) { this.cold = i; chord(14, 19); }
    const was = this.ahead; this.ahead = Math.max(0, Math.min(1, this.ahead + (i >= 0 ? dt / 0.7 : -dt / 0.5)));
    if (this.cold >= 0 && i < 0 && was === 1 && this.run.taken[this.cold]) sound.playPot(1);
    if (this.cold >= 0 && !this.ahead) this.cold = -1;
    if (i >= 0) { const f = r.flowers[i], b = this.box; if (Math.abs(f.x - p.x) < HOME.shows) { b.x0 = Math.min(p.x, f.x) - 30; b.x1 = Math.max(p.x, f.x) + 30; b.y0 = Math.min(p.y - 70, headOf(f).floor - 40); b.y1 = Math.max(p.y, f.floor) + 20; host.frame(b); } }
  }
  /** the look over the wood from the quiet place: under way (steps left), had already; how long he has sat still (s) */
  private looking = 0;
  private looked = false;
  private still = 0;
  private readonly easy: boolean;
  private cover: HTMLCanvasElement | null = null;
  private readonly lights = new DarkSheet();
  /** the light that comes down out of its bed to a flower he took: where to, and since when (s) */
  private down: { x: number; y: number; t: number; from?: { x: number; y: number } } | null = null;
  constructor(private readonly stage: GeneratedStage, host: PieceHost) { this.rows = stage.homeFlowers!; this.runs = this.rows.map((r) => newHome(r)); this.easy = host.easy; this.fresh = new FreshThumb(host); warmDot(); HOME_ART.load(); if (this.rows[0].leads) FLICKER_CLIPS.only(['glow']); }
  get row(): HomeRow { return this.rows[this.at]; }
  get run(): HomeRun { return this.runs[this.at]; }

  step(dt: number, host: PieceHost) {
    const p = host.player, r = this.row, s = this.run;
    r.flowers.forEach((f, i) => { const want = s.phase === 'out' && !s.taken[i] ? leanOf(p, f) : 0; this.leans[i] = (this.leans[i] ?? 0) + (want - (this.leans[i] ?? 0)) * Math.min(1, dt * 14); });
    this.ring0.t += dt;
    r.flowers.forEach((_, i) => { this.tries[i] = (this.tries[i] ?? 9) + dt; });
    r.flowers.forEach((f, i) => { this.nods[i] = s.taken[i] && s.lift < 0 && (this.nods[i] ?? 0) < 0.3 && this.was[i] && touches(p, f) ? 1 : Math.max(0, (this.nods[i] ?? 0) - dt * 1.4); this.was[i] = s.taken[i] && (this.was[i] || p.grounded); });
    this.flash = Math.max(0, this.flash - dt * 2.5);
    if (this.down && (this.down.t += dt) > 2.4) this.down = null;
    // (a fall costs a try and no more: back beside the last light)
    const wet = this.wet, top = waterOf(r);
    if (Number.isNaN(wet.t) && s.phase !== 'done' && p.y > top) { this.note('fell', s.last, p.x); wet.x = p.x; wet.y = top; wet.t = 0; sound.playSplash(1); }
    if (!Number.isNaN(wet.t)) {
      p.vx = 0; p.x = wet.x; p.vy = WATER.sinks; p.y = Math.min(p.y, top + 24 + WATER.sinks * wet.t);
      if ((wet.t += dt) >= WATER.takes) { wet.t = NaN; lose(r, s); s.shutT = NaN; this.putBack(host); }
      return;
    }
    // (ON THE BEAT ANY FRESH TOUCH IS A FLICK, from the moment it comes down: a child with one thumb lifts and presses. A thumb that stays down is none)
    const on = !!host.glass?.().on, flick = this.flick || (on && !this.wasOn); this.flick = false; this.wasOn = on;
    // (put back with the old thumb still down he stands, and nothing runs while he does: no light nods off, no dark comes)
    // ("Lift your thumb" is the engine's to say, as in every level: liftAgain.ts)
    this.waits = this.fresh.holds() ? this.waits + dt : 0;
    stepHome(r, s, this.holdsHim() ? 0 : dt, p, this.easy, (e, i) => {
      this.note(e, i, p.x);
      if (e === 'wakes') { /* (he has done it: what was said about it goes, READ-2, 12-26) */ host.passTip?.(HOME_SAYS.hop); host.passTip?.(HOME_SAYS.oneLeft); this.flash = 1; sound.playFlowerPickup(3); } else if (e === 'nods') { sound.playPot(s.awake); if (s.awake === 1 && s.phase === 'out' && !r.turns && !this.warned) { this.warned = true; host.say?.(HOME_SAYS.oneLeft); } } else if (e === 'last') sound.playWhoosh();
      else if (e === 'turns') sound.playPot(3); else if (e === 'bed') chord(0, 7, 12); else if (e === 'lit' && i >= 0 && s.phase === 'home') sound.playPot(5); else if (e === 'dark') sound.playWhoosh(); else if (e === 'home') sound.playExitChime();
      else if (e === 'lifts') { sound.playBounce(); chord(7, 12); }
      else if (e === 'flies') { sound.playPot(6); this.comes(i, r.turns ? { x: p.x, y: p.y - 24 } : { x: r.bed.x + dirOf(r) * 20, y: r.bed.floor - (r.foot ? 200 : 300) }); } else if (e === 'first') { chord(12, 16, 19); this.flash = 1; this.ring0 = { x: r.flowers[i].x, y: headOf(r.flowers[i]).floor, t: 0 }; } else if (e === 'again') sound.playBounce();
      else if (e === 'lands') { if (s.deep) sound.playRoadStep(this.noteOf(s.to.x)); else sound.playPot(s.beats % 7); this.ring0 = { x: s.to.x, y: s.to.floor, t: 0 }; } else if (e === 'throws') sound.playBounce(); else if (e === 'misses') sound.playWhoosh();
      else if (e === 'down') { p.x = s.to.x; p.y = s.to.floor; p.vy = 0; p.vx = -dirOf(r) * 200; r.flowers.forEach((f, n) => { if (f.road && s.taken[n] && Math.abs(f.x - p.x) < 80) { this.tries[n] = 0; sound.playPot(1); } }); }
      if (e === 'gives' && this.at === this.rows.length - 1 && this.onRoad(r, r.flowers[i])) this.keeps(host, i);
      if (e === 'warms') { chord(7, 12, 16, 19); this.flash = 1; }
      if (e === 'gives') { chord(7, 12, 16); this.flash = 1; this.ring0 = { x: r.flowers[i].x, y: headOf(r.flowers[i]).floor, t: 0 }; }
      if (e === 'deep') sound.playWhoosh();
      if (e === 'down' && r.quiet && s.to.x === r.quiet.x) p.vx = 0;
      if (e === 'back') this.fliers.push({ x: r.turns ? this.fly.x : r.bed.x + dirOf(r) * (20 + 60 * (this.fliers.length % 2)), y: r.turns ? this.fly.y : r.bed.floor - this.high(r) + 30 * (this.fliers.length % 3), t: -0.3 - 0.35 * this.fliers.length, way: -dirOf(r) });
      if (e === 'shut') this.putBack(host);
    }, flick);
    // THE PICTURE LEADS HIM: while the flowers have him it goes on until the next head is in it (PieceHost.frame), and that head opens as he lands
    // (THE BEAT IS HEARD BEFORE IT COMES: a tap while he is still in the air, then his landing, then his flick)
    if (s.lift >= 0 && !s.sits && s.pad >= 0) { const left = flight(s) - s.liftT; if (left < HOME.rings * 0.5 && left + dt >= HOME.rings * 0.5) sound.playPot(0); }
    this.opens = s.lift >= 0 && s.sits ? Math.min(1, this.opens + dt * 6) : Math.max(0, this.opens - dt * 3);
    if (s.lift >= 0) {
      const q = this.looks(), b = this.box, x = Math.max(p.x - HOME.shows, Math.min(p.x + HOME.shows, q.x));
      const w = -dirOf(r) as 1 | -1; b.x0 = Math.min(p.x, x) - (w > 0 ? 30 : 46); b.x1 = Math.max(p.x, x) + (w > 0 ? 46 : 30); b.y0 = Math.min(p.y - 70, q.floor - 20); b.y1 = s.pad < 0 && s.deep ? Math.max(p.y, q.floor) + 60 : Math.min(Math.max(p.y, q.floor), p.y + 140);
      host.frame(b);
    }
    // (each light that goes up to bed has its note)
    if (r.foot && s.phase === 'bed') { const n = (t: number) => Math.floor((t / BED.up) * 7.5), o = (t: number) => Math.floor(((t - BED.out) / (BED.dark - BED.out)) * GOODNIGHT.length); if (n(s.bedT) !== n(s.bedT - dt) && n(s.bedT) < 6) sound.playRoadStep(TUNE[5 - n(s.bedT)]);
      // (and as they go out the same tune goes down to its lowest note)
      if (o(s.bedT) !== o(s.bedT - dt) && o(s.bedT) >= 0 && o(s.bedT) < GOODNIGHT.length) sound.playRoadStep(GOODNIGHT[o(s.bedT)]); }
    this.leaptFor(dt, p); if (this.at === 0 && r.lamp && s.phase === 'out' && s.t <= dt * 1.5 && !this.picked) { this.picked = true; this.note('jar', -1, p.x); chord(7, 12); } this.sitsBy(dt, host); this.talks(dt, host); this.comeOn(p.x); this.glows(dt); this.grounds(dt, p.x); this.walks(dt, host); this.flies(dt, p); this.looksAhead(dt, host); this.sees(dt, p); this.flown(dt);
    // (THE GREAT FLOWER HE WAKES ON looks as if it threw him, and so it does: a hop off it is a high soft one, towards home)
    const great = r.dark && s.phase === 'before' ? r.bed : s.phase === 'home' && !s.deep && s.lift < 0 ? r.quiet : undefined;
    if (great) { if (p.grounded) this.sprung = false; else if (!this.sprung && p.vy < -200 && Math.abs(p.x - great.x) < 90) { this.sprung = true; host.toss?.(GREAT.up, -dirOf(r) * GREAT.along); sound.playBounce(); chord(7, 12); } }
    // THE LOOK OVER THE WOOD: he sits still in the great flower, thumb off, and the picture goes on ahead along what he has saved, to the gate and back; once
    this.looking = Math.max(0, this.looking - 1);
    if (r.quiet && s.phase === 'home' && s.lift < 0 && !this.looked) {
      this.still = !on && s.held <= 0 && p.grounded && Math.abs(p.vx) < 20 && Math.abs(p.x - r.quiet.x) < 90 ? this.still + dt : 0;
      if (this.still > LOOK.after) { this.looked = true; this.looking = 2; this.note('quiet', 0, p.x); host.travel?.({ path: [[r.quiet.x + (r.door.x - r.quiet.x) * LOOK.far, r.quiet.floor - 130]], go: LOOK.go, hold: LOOK.hold, back: LOOK.back, runs: true }); }
    }
    // (he feels his way in the black)
    if (p.grounded && Math.abs(p.vx) > 120 && s.phase === 'home' && !s.inLight && s.awake <= 0) p.x -= Math.sign(p.vx) * HOME.feels * dt;
    // (he sinks into the great flower)
    if (s.held > 0) { p.vx = 0; if (s.held <= dt) s.held = 0; }
    // (a touch ends the last picture, once he has looked)
    if (this.ending() && on && !this.touched && this.after > BREATH + GATE.opens + LOOKS.from + LOOKS.least) this.after = 99; this.touched = on;
    if (s.phase === 'done') {
      if (this.at + 1 < this.rows.length) this.at++;
      else { if (this.after < BREATH && this.after + dt >= BREATH) { host.travel?.({ path: roadBack(r, s.taken), go: r.quiet ? LOOK.home : 4.2, hold: 0.3, back: 0.8, runs: true, stays: LOOK.stays }); } this.after += dt; }
    }
  }
  /** lights that fly home before him, to the flowers he drank from: out of the tree (at the dead end, out of Flicker's own glow), up, and away over the wood */
  private readonly fliers: Array<{ x: number; y: number; t: number; way: number }> = [];
  private flown(dt: number) { for (const q of this.fliers) { const was = q.t; q.t += dt; if (was < 0 && q.t >= 0) sound.playRoadStep(TUNE[4 + (Math.round(Math.abs(was) * 10) % 5)]); } if (this.fliers.length && this.fliers.every((q) => q.t > 2.4)) this.fliers.length = 0; }
  private drawFliers(ctx: G) { for (const q of this.fliers) if (q.t > 0 && q.t < 2.4) { const u = q.t / 2.4, e = u * u; this.dot(ctx, q.x + q.way * (60 * u + 900 * e), q.y - 90 * Math.sin(u * 2.4) + Math.sin(q.t * 7) * 9, 5, Math.min(1, u * 8, (1 - u) * 5)); } }
  /** a light comes down out of its bed to flower i */
  private comes(i: number, from?: { x: number; y: number }) { const f = this.row.flowers[i]; this.down = { x: f.x, y: headOf(f).floor, t: 0, from }; }
  /** what the picture leads him to: the head after the one he sits on; and from a third of his way through the air on, the one after that he flies to */
  private looks(): Place { const r = this.row, s = this.run; return s.sits || (s.pad >= 0 && s.liftT > flight(s) * 0.3) ? aheadOf(r, s).to : s.to; }
  private leadX = NaN;
  private leadY = NaN;
  /** upright and sideways: he stands at the back edge of the picture as he lands, and the next head in front of him */
  layView(host: PieceHost, cam: { x: number; y: number }) {
    const s = this.run;
    if (s.lift < 0) return;
    const v = host.view, p = host.player, q = this.looks(), d = -dirOf(this.row), ahead = Math.min(HOME.shows, Math.abs(q.x - p.x)), back = Math.max(34, Math.min(v.w * 0.34, v.w - ahead - 56)), x = d > 0 ? p.x - back : p.x + back - v.w;
    if (Number.isNaN(this.leadX)) this.leadX = cam.x;
    this.leadX += (x - this.leadX) * 0.2; cam.x = this.leadX;
    // (down out of the tree's crown every head is a storey under the last: the picture is there before him)
    if (this.row.foot && q.floor > p.y + 160) { if (Number.isNaN(this.leadY)) this.leadY = cam.y; this.leadY += (Math.max(cam.y, Math.min(p.y - 150, q.floor + 130 - v.h)) - this.leadY) * 0.16; cam.y = this.leadY; } else this.leadY = NaN;
    // (let down in the dark half, the bough he comes to is in the picture before he is on it)
    if (s.deep && s.pad < 0) cam.y += (Math.max(cam.y, s.to.floor + 70 - v.h) - cam.y) * 0.35;
  }
  /** THE DARK HALF: how much of its light each flower gives now (0..1, by its x), eased */
  private readonly glow = new Map<number, number>();
  /** up there only the one under him, or the one he flies to, and the one after that; down on the road all that he left, as ever */
  private glows(dt: number) {
    const r = this.row, s = this.run;
    if (!s.deep) return;
    const up = s.lift >= 0, next = up ? this.looks().x : NaN;
    for (const x of new Set(r.flowers.flatMap((f) => [f.x, ...(f.road ?? []).map((q) => q.x)]))) {
      const want = !up || x === s.to.x || x === next ? 1 : 0, was = this.glow.get(x) ?? 1;
      this.glow.set(x, was + Math.sign(want - was) * Math.min(Math.abs(want - was), dt * (want ? 4 : 2.5)));
    }
  }
  private seeds: Array<{ n: number; x: number; y: number; t: number; big: number }> = [];
  private stepN = NaN;
  private notes = 0;
  private sprung = false;
  private aloft = true;
  /** how far a seedling is awake, so long after his foot (0..1): up at once, down slowly */
  private wakes(t: number): number { return Math.max(0, Math.min(1, t / 0.16)) * Math.max(0, Math.min(1, (SEEDS.glows - t) / 0.9)); }
  /** on foot in the dark half: each step has its note, and wakes a seedling a little way before him */
  private walks(dt: number, host: PieceHost) {
    const s = this.run, p = host.player;
    for (const q of this.seeds) q.t += dt;
    while (this.seeds.length && this.seeds[0].t > SEEDS.glows) this.seeds.shift();
    if (!s.deep || s.phase !== 'home' || s.lift >= 0) { this.stepN = NaN; this.aloft = s.lift < 0; return; }
    if (!p.grounded) { this.aloft = true; return; }
    const at = Math.round(p.x / SEEDS.every), was = this.stepN, way = p.vx < -20 ? -1 : p.vx > 20 ? 1 : -dirOf(this.row);
    if (at === was && !this.aloft) return;
    for (let k = 1; k <= SEEDS.ahead; k++) {
      const n = at + way * k, x = n * SEEDS.every, old = this.seeds.find((q) => q.n === n);
      if (old) { if (old.t > 0.2) old.t = Math.min(old.t, 0.2); continue; }
      const on = host.platforms.filter((q) => q.type === 'solid' && !q.broken && x > q.x + 8 && x < q.x + q.width - 8 && Math.abs(q.y - p.y) < SEEDS.step).sort((a, b) => Math.abs(a.y - p.y) - Math.abs(b.y - p.y))[0];
      // (not out of the great flower)
      if (on && !(this.row.quiet && Math.abs(x - this.row.quiet.x) < 140 && Math.abs(on.y - this.row.quiet.floor) < 20) && !this.row.flowers.some((f) => f.find && on.y === f.find.to.floor && Math.abs(on.x + on.width / 2 - f.find.to.x) < 120)) this.seeds.push({ n, x: x + ((n * 37) % 13) - 6, y: on.y, t: this.aloft || Number.isNaN(was) ? k * -0.09 : 0, big: [1, 0.75, 1.2, 0.85][((n % 4) + 4) % 4] });
    }
    sound.playRoadStep(TUNE[this.notes++ % TUNE.length] - (this.aloft ? 12 : 0));
    this.stepN = at; this.aloft = false;
  }
  /** where he comes down in the dark half: the bough lights up as he falls towards it, and stays lit while he stands there (0..1, eased) */
  private ground = { x: 0, floor: 0, k: 0 };
  private grounds(dt: number, x: number) {
    const s = this.run, to = !s.deep ? null : s.lift >= 0 ? (s.pad < 0 ? s.to : null) : this.ground.k > 0 && Math.abs(x - this.ground.x) < 130 ? this.ground : null, g = this.ground;
    if (to && (g.x !== to.x || g.k === 0)) { g.x = to.x; g.floor = to.floor; g.k = 0; }
    g.k = Math.max(0, Math.min(1, g.k + dt * (to ? 6 : -1.5)));
  }
  private lit(k: number, x: number): number { return this.runs[k].deep ? (this.glow.get(x) ?? 1) : 1; }
  /** the flowers have him: thrown over in an arc, or down and up with the head he sits on */
  places(host: PieceHost): boolean {
    const s = this.run, p = host.player;
    if (s.lift < 0) { this.leadX = NaN; return false; }
    // (he is set in his place each step, vy 0: a flick is the engine's own jump, seen in what it has just done to him)
    if (p.vy < -200) this.flick = true;
    const q = liftAt(s, this.easy), way = -dirOf(this.row) as 1 | -1;
    p.x = q.x; p.y = q.floor; p.vy = 0; p.vx = s.sits ? 0 : way * 200; p.facing = way; p.grounded = s.sits; p.jumpsLeft = 2;
    return true;
  }
  private note(what: HomeEvent | 'fell' | 'jar', i: number, x: number) { if (DEEDS.has(what)) this.deeds++; this.log.push({ t: this.run.t, what, i, x }); }
  /** so long already he has stood there, the old thumb still down (s) */
  private waits = 0;
  /** THE STAR (stagePlan.ts untimed): he gave the cold flower by the road one of his lights. (The one up in the crown nobody has to give: a light flies to it by itself) */
  get star(): boolean {
    const k = this.rows.length - 1, r = this.rows[k];
    return !r.flowers.some((f, i) => f.cold && this.onRoad(r, f) && !this.runs[k].given.includes(i));
  }
  private onRoad(r: HomeRow, f: Flower): boolean { return !r.foot || f.floor > r.bed.floor + 300; }
  /** the end card says what the star was for (the lead's words, 12-25) */
  stats(): { deed: { title: string; sub: string } } | undefined { return this.star && this.rows[this.rows.length - 1].flowers.some((f) => f.cold) ? { deed: { title: 'You gave one away.', sub: 'It lit your way home.' } } : undefined; }
  /** home: hearts and sign step aside for the last picture, back along his road (at once: while the picture goes the game is held, and nobody asks any more) */
  ending(): boolean { return this.runs[this.runs.length - 1].phase === 'done'; }
  /** THE ONE FLAG IS THE COLD FLOWER HE GAVE HIS LIGHT TO, with no pole beside it (the lead, 12-25): a run the phone cuts off begins there again, his jar and the wood as they were at that moment. Who
   *  goes by and gives none is kept as he has passed it, with what he has */
  private keeps(host: PieceHost, i: number) {
    const s = this.run, bits = (q: readonly boolean[]) => q.reduce((a, on, n) => a + (on ? 2 ** n : 0), 0), q = this.restAt(this.row.flowers[i]); this.kept = true;
    host.keep?.(q.x, q.floor, [i, s.awake, Math.round(s.nod * 1000), bits(s.taken), bits(s.took), s.given.reduce((a, n) => a + 2 ** n, 0), Math.round(this.come * 10000), ...this.runs.flatMap((k) => k.lost)]);
  }
  private restAt(c: Flower): Place { return { x: c.x + dirOf(this.row) * 40, floor: c.floor }; }
  private kept = false;
  resume(host: PieceHost, held: readonly number[]): boolean {
    const [i, awake, nod, taken, took, given, come, ...lost] = held, k = this.rows.length - 1, r = this.rows[k], c = r?.flowers[i], bit = (of: number, n: number) => Math.floor(of / 2 ** n) % 2 === 1;
    // (another road since, a new build: from the beginning)
    if (!c?.cold || !this.onRoad(r, c) || !(taken < 2 ** r.flowers.length) || lost.length !== 2 * this.rows.length) return false;
    this.runs.forEach((s, n) => { if (n < k) s.phase = 'done'; s.lost[0] = lost[2 * n]; s.lost[1] = lost[2 * n + 1]; }); this.at = k; this.kept = true; this.come = come / 10000;
    const s = this.run; s.phase = 'out'; s.last = i; s.breath = 1; s.awake = awake; s.nod = nod / 1000; s.given = r.flowers.flatMap((_, n) => (bit(given, n) ? [n] : [])); r.flowers.forEach((_, n) => { s.taken[n] = bit(taken, n); s.took[n] = bit(took, n); });
    const q = this.restAt(c); host.setBack(q.x, q.floor, 'way'); return true;
  }
  /** HOW FAR HE HAS COME, for the bar at the top (0..1): along every road out and home again, one after the other, and never back */
  far(): number { return this.come; }
  private come = 0;
  private comeOn(x: number) {
    const long = this.rows.map((r) => Math.abs(r.bed.x - r.door.x)), all = 2 * long.reduce((a, b) => a + b, 0), r = this.row, s = this.run, u = Math.max(0, Math.min(long[this.at], (x - r.door.x) * dirOf(r)));
    const here = s.phase === 'done' ? 2 * long[this.at] : s.phase === 'home' ? 2 * long[this.at] - u : s.phase === 'bed' ? long[this.at] : u;
    this.come = Math.max(this.come, (2 * long.slice(0, this.at).reduce((a, b) => a + b, 0) + here) / all);
  }
  /** to go out and home again is how it is played, and it helps who gets nowhere by itself (homeWords.ts Lost) */
  readonly helps = true;
  private readonly lost = new Lost();
  private deeds = 0;
  /** a line said once, by the house's own Dot */
  /** "One light left!" is a warning, once a visit: it tells him what he is losing, so it waits behind no lesson (sent as a lesson it lost its turn to the gate's two lines and was never said: READ-2, 12-26) */
  private warned = false;
  teaches(): readonly string[] { return HOME_TEACHES.map((k) => HOME_SAYS[k]); }
  private tells(host: PieceHost, say: HomeTeach) { host.tip?.(`home:${say}`, HOME_SAYS[say], STANDS); }
  private talks(dt: number, host: PieceHost) {
    const p = host.player, s = this.run, c = comes(this, p);
    if (c) this.tells(host, c);
    if (!this.kept && this.at > 0 && s.phase === 'out' && p.grounded) { const i = this.row.flowers.findIndex((f) => f.cold && this.onRoad(this.row, f) && (p.x - f.x) * dirOf(this.row) > PASSED); if (i >= 0) this.keeps(host, i); }
    if (this.at > 0 && c === 'gate') host.moment?.(GATE_AGAIN);
    const l = this.lost.step(dt, this, p, this.easy, this.deeds, s.lift >= 0 || this.looking > 0 || this.waits > 0);
    if (l) host.help?.(l.text, { key: l.key, way: true, ...(l.at ? { at: l.at } : {}) });
  }
  private putBack(host: PieceHost) { const b = backTo(this.row, this.run); host.setBack(b.x, b.floor, 'loss'); this.fresh.setBack(); }
  respawn() { this.wet.t = NaN; this.runs[this.at] = newHome(this.row); }
  /** home, and a breath to look back at who is still awake */
  ends(): boolean { return this.runs.at(-1)!.phase === 'done' && this.after > BREATH + (this.rows[0].lamp ? GATE.opens + LOOKS.takes + GATE.moth - 0.6 : 0.9); }

  draw(ctx: G, layer: PieceLayer, host: PieceHost) {
    if (layer === 'far') { this.drawAfar(ctx, host); this.drawBelow(ctx, host); return; }
    if (layer === 'back') { this.drawBehind(ctx, host); return; }
    if (layer === 'world') { this.drawRoad(ctx, host); return; }
    this.drawDark(ctx, host);
  }
  /** THE LAST PICTURE IS A TUNE HE MADE: as it goes back along his road every flower he left sounds as it passes the middle; the ones he took are silent. (The world is held meanwhile, so it is
   *  listened for here, as the picture is drawn) */
  private sung = new Set<number>();
  /** THE SONG: every flower he left and every head of its road, from the gate on, and the note each has: in the dark half he flies it, and the last picture plays it back */
  private song(): number[] { const r = this.rows[this.rows.length - 1], s = this.runs[this.rows.length - 1], way = dirOf(r); return [...new Set(r.flowers.flatMap((f, i) => (s.taken[i] ? [] : [f.x, ...(f.road ?? []).filter((q) => q.of === undefined).map((q) => q.x)])))].sort((a, b) => (a - b) * way); }
  private noteOf(x: number): number { return TUNE[Math.max(0, this.song().indexOf(x)) % TUNE.length]; }
  private sings(host: PieceHost) {
    const r = this.rows[this.rows.length - 1], s = this.runs[this.rows.length - 1];
    const look = this.looking > 0;
    if (s.phase !== 'done' && !look) { if (this.sung.size) this.sung.clear(); return; }
    if (!look && (this.after < BREATH || this.after > BREATH + 0.2)) return;
    const mid = this.lookAt(host), way = dirOf(r) * (look ? -1 : 1), xs = this.song().filter((x) => !look || (x - r.quiet!.x) * way > 0);
    for (const x of xs) if (!this.sung.has(x) && (mid - x) * way >= 0) { this.sung.add(x); sound.playRoadStep(this.noteOf(x)); }
  }
  /** the head he sits in, for its two front petals over his lap */
  private readonly seat = { on: false, x: 0, y: 0, kx: 1, ky: 1 };
  /** THE GREAT TREE FROM AFAR, once, on the wide bough half way there: a dark crown over all the others, with lights in it: where the lights go home to, seen before he stands in it. The dark opens on it as he comes
   *  and shuts again behind him; it is far off, so it stays before him, and never slides by. `seen`: how far the dark is open there (0..1) */
  private seen = 0;
  private sees(dt: number, p: { x: number }) { const r = this.row, on = !!r.afar && this.run.phase === 'out' && Math.abs(p.x - r.afar.x) < 320; this.seen = Math.max(0, Math.min(1, this.seen + (on ? dt / 0.9 : -dt / 1.1))); }
  /** where it stands in the picture (px of the view, from its corner), and how large */
  private afarAt(host: PieceHost): { x: number; y: number; k: number } {
    const v = host.view, wide = v.w > v.h, d = dirOf(this.row);
    return { x: v.w * (0.5 + d * (wide ? 0.21 : 0.17)) + (this.row.afar!.x - host.player.x) * 0.05, y: v.h * (wide ? 0.25 : 0.21), k: wide ? 1.12 : 1 };
  }
  /** how high up in the tree he is (0..1), eased by where he is: the other crowns lie far below him then, and down on the road there is only the water's glint */
  private up(host: PieceHost): number { const f = this.row.foot; return f ? Math.max(0, Math.min(1, (f.floor - host.player.y - 180) / 320)) : 0; }
  /** the crowns below: a strip that goes on for ever, slower than the wood; they sink as he climbs */
  private belowAt(host: PieceHost): number { const v = host.view; return v.h * (v.w > v.h ? 0.7 : 0.66) + 60 * this.up(host); }
  private drawBelow(ctx: G, host: PieceHost) {
    const a = this.up(host); if (a <= 0 || !HOME_ART.load()) return;
    const v = host.view, y = this.belowAt(host), w = HOME_ART.parts.below[6];
    for (const [dy, k, par] of [[0, 0.8, 0.05], [74, 1.1, 0.09]] as const) { ctx.globalAlpha = a * (dy ? 1 : 0.8); for (let x = -((((v.x * par) % (w * k)) + w * k) % (w * k)); x < v.w; x += w * k) HOME_ART.put(ctx, 'below', x, y + dy, k); }
    ctx.globalAlpha = 1;
  }
  private drawAfar(ctx: G, host: PieceHost) {
    if (this.seen <= 0 || !this.row.afar || !HOME_ART.load()) return;
    const { x, y, k } = this.afarAt(host);
    // (a paler sky behind it, so that it stands there dark)
    soft(ctx, '#7f9be6', x, y - 6 * k, 230 * k, 0.5 * this.seen);
    ctx.globalAlpha = this.seen; HOME_ART.put(ctx, 'afar', x, y, k); ctx.globalAlpha = 1;
    for (const [i, [u, w]] of [[-78, 2], [-44, -38], [-8, -66], [18, -14], [52, -44], [84, 6]].entries()) { const a = this.seen * (0.72 + 0.28 * Math.sin(host.t * 1.7 + i * 2.1)), q = x + (u + Math.sin(host.t * 0.7 + i) * 3) * k, z = y + (w + Math.cos(host.t * 0.9 + i * 1.7) * 3) * k; soft(ctx, '#ffd873', q, z, 17, 0.8 * a); soft(ctx, '#fff3c4', q, z, 4.5, a); }
  }
  /** behind the boughs: the trunk at each road's end, the tree's crown, the gate; and leaves on the end of every trunk he climbs */
  private drawBehind(ctx: G, host: PieceHost) {
    if (!HOME_ART.load()) return;
    const v = host.view, sees = (x: number, w: number) => x + w > v.x && x - w < v.x + v.w;
    this.rows.forEach((r, k) => {
      const d = dirOf(r), foot = r.foot ?? r.bed, x = foot.x + d * 160, cx = r.bed.x + d * 80;
      if (sees(x, 180)) trunk(ctx, x, foot.floor, r.foot ? r.foot.floor - r.bed.floor + 150 : 760, -d as 1 | -1, v);
      // (the crown's top is far over the picture upright, and he goes to bed among its leaves)
      if (!r.dark && !r.turns && sees(cx, 480)) HOME_ART.put(ctx, 'crown', cx, r.bed.floor - this.high(r));
      if (!k && sees(r.door.x, 120)) this.gate(ctx, r.door);
    });
    this.rows.forEach((_, k) => this.heads(ctx, host, k, 'behind'));
    // (and the slim trees his landings are the boughs of: up out of the water, behind everything he stands on)
    for (const r of this.rows) for (const q of r.posts ?? []) if (sees(q.x, 40)) slim(ctx, q.x, q.top, waterOf(r), v);
    // (the road's boughs: a plank with a second, darker one under it, as thick as his feet and hands find them)
    for (const q of host.platforms) if (q.art === 'kit' && q.height === 60 && q.x < v.x + v.w + 40 && q.x + q.width > v.x - 40 && q.y < v.y + v.h + 40 && q.y > v.y - 90) {
      const own = { ...q, art: undefined, style: 'branch' as const };
      ctx.globalAlpha = 0.6; drawBranchArt(ctx, { ...own, x: q.x + 9, width: q.width - 18, y: q.y + 17, height: 30 }, 'whole', 0); ctx.globalAlpha = 1; drawBranchArt(ctx, { ...own, height: 18 }, 'whole', 0);
    }
    for (const q of this.stage.vines) if (sees(q.x, 70)) post(ctx, q.x, q.topY, q.bottomY ?? q.topY, v);
  }
  /** how high over its floor the lights go to bed: up in the crown, sideways too, in the picture */
  private high(r: HomeRow): number { return r.foot ? 210 : 350; }
  /** which part of a flower is painted now: an arch's stems stand behind the boughs, its heads before them */
  private part: 'all' | 'stem' | 'head' = 'all';
  /** the tall heads of the roads home that are nobody's own */
  private heads(ctx: G, host: PieceHost, k: number, layer: 'world' | 'behind') {
    const r = this.rows[k], s = this.runs[k], v = host.view, stems = layer === 'behind', sees = (x: number, w: number) => x + w > v.x && x - w < v.x + v.w;
    const bye = (s.phase === 'done' || this.looking > 0) && k === this.rows.length - 1 ? this.lookAt(host) : NaN, up = (x: number) => (Number.isNaN(bye) ? 0 : Math.max(0, 1 - Math.abs(bye - x) / 170));
    const sat = s.lift >= 0 && s.sits ? r.flowers[s.lift].road![s.pad] : null, next = s.lift >= 0 && s.sits ? aheadOf(r, s).to : null, opens = (x: number) => (next && next.x === x ? this.opens : 0), wide = (x: number) => (1 + 0.14 * opens(x)) * (s.deep && s.lift >= 0 ? 0.35 + 0.65 * this.lit(k, x) : 1), bent = (i: number, n: number): number => this.bent(k, i, n, host.player.x);
    r.flowers.forEach((p, i) => { if (stems && !p.sits) return; this.part = stems ? 'stem' : p.sits ? 'head' : 'all'; p.road?.forEach((q, n) => { const g = p.sits ? this.grownTo(k, i, n) : 1; if (q.of === undefined && g > 0 && sees(q.x, 170)) this.flower(ctx, { x: q.x, floor: q.under, kind: 'old', up: (q.under - q.floor) * g }, s.taken[i] || !(s.phase === 'home' || s.phase === 'done'), bent(i, n), host.t + n, 1, sat === q ? bowOf(s, this.easy) : 0, up(q.x), 0, wide(q.x), true, q.twice, 0, 9, false, opens(q.x), sat === q); }); }); this.part = 'all';
  }
  private drawRoad(ctx: G, host: PieceHost) {
    this.seat.on = false;
    this.sings(host);
    if (!HOME_ART.load()) return;
    const v = host.view, sees = (x: number, w: number) => x + w > v.x && x - w < v.x + v.w;
    this.rows.forEach((r, k) => {
      const s = this.runs[k];
      if (!r.dark && !r.turns) this.toBed(ctx, r, s, host.t);
      if (r.quiet && sees(r.quiet.x, 170)) this.great(ctx, r.quiet, host.t, s.phase === 'home' || s.phase === 'done' ? 1 : 0.35);
      if (r.dark && sees(r.bed.x, 170)) this.great(ctx, r.bed, host.t);
      if (!k) this.flicker(ctx, r.door, host.t);
      // (he is home: as the picture goes back along the road, the ones he left lift their heads)
      const bye = (s.phase === 'done' || this.looking > 0) && k === this.rows.length - 1 ? this.lookAt(host) : NaN, up = (x: number) => (Number.isNaN(bye) ? 0 : Math.max(0, 1 - Math.abs(bye - x) / 170));
      const sat = s.lift >= 0 && s.sits ? r.flowers[s.lift].road![s.pad] : null;
      // (the tall ones of a road home that are nobody's own: shut on the way out, open on the way back if he left the low one before them)
      const next = s.lift >= 0 && s.sits ? aheadOf(r, s).to : null, opens = (x: number) => (next && next.x === x ? this.opens : 0), wide = (x: number) => (1 + 0.14 * opens(x)) * (s.deep && s.lift >= 0 ? 0.35 + 0.65 * this.lit(k, x) : 1);
      const bent = (i: number, n: number): number => this.bent(k, i, n, host.player.x);
      this.heads(ctx, host, k, 'world');
      r.flowers.forEach((p, i) => { let own = 0; if (s.open >= 0) r.flowers[s.open].road!.forEach((q, n) => { if (q.of === i) own = bent(s.open, n); });
        if (p.sits && s.taken[i] && s.phase === 'home') { if (sees(p.x, 200)) this.coldOne(ctx, p, s.warm, host); return; }
        if (sees(p.x, 200)) this.flower(ctx, p, s.taken[i], own || (s.lift === i ? Math.max(0, 1 - s.liftT / 0.2) * (s.pad === 0 && !s.sits ? 1 : 0) : s.bows[i]), host.t + i, s.phase === 'home' ? Math.sign(host.player.x - p.x) || 1 : 1, sat && sat.of === i ? bowOf(s, this.easy) : 0, up(p.x), k === this.at ? this.leans[i] ?? 0 : 0, wide(p.x), own > 0, false, k === this.at ? this.nods[i] ?? 0 : 0, k === this.at ? this.tries[i] ?? 9 : 9, s.taken[i] && !p.cold, opens(p.x), !!sat && sat.of === i, p.kind === 'old' && s.phase !== 'home' && s.phase !== 'done'); });
      for (const f of r.flowers) if (f.find) this.sitsThere(ctx, f.find.to, host);
    });
    for (const q of this.stage.vines) if (sees(q.x, 70) && q.topY > v.y - 90 && q.topY < v.y + v.h + 60) HOME_ART.put(ctx, 'tuft', q.x, q.topY);
    // (a seedling comes up before his foot, opens, and folds again when he has gone by; he walks in front of it)
    for (const q of this.seeds) if (q.t > 0) {
      const u = this.wakes(q.t), h = 36 * q.big * Math.min(1, u * 1.2), x = q.x + Math.sin(q.t * 3 + q.x) * 2;
      ctx.globalAlpha = Math.min(1, u * 1.6);
      ctx.lineCap = 'round'; for (const [c, w] of [['#1a2026', 4.5], ['#7c995c', 2.6]] as const) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.quadraticCurveTo(q.x + 4, q.y - h * 0.6, x, q.y - h); ctx.stroke(); }
      soft(ctx, '#ffce6e', x, q.y - h, 30 * q.big, 0.55 * u); HOME_ART.put(ctx, 'open', x, q.y - h, 0.34 * q.big * u); ctx.globalAlpha = 1;
    }
  }
  /** how far head n of flower i's road is bent down to him who was let down before it (0..1) */
  private bent(k: number, i: number, n: number, x: number): number { const q = this.rows[k].flowers[i].road![n]; return k === this.at && bends(this.run, i, n, q) ? Math.max(0, Math.min(1, 1.35 - Math.abs(x - q.x) / 190)) : 0; }
  /** the look back over the road: the middle of the picture */
  private lookAt(host: PieceHost): number { return host.view.x + host.view.w / 2; }
  /** `bow`: 0..1 down to his feet, before it throws him; `under`: how deep it is bowed under him who sits on it (px); `lifts`: 0..1 its head lifted after him */
  private flower(ctx: G, p: Flower, shut: boolean, bow: number, t: number, side: number, under: number, lifts: number, lean = 0, wide = 1, down = false, two = false, nod = 0, tries = 9, gone = false, opens = 0, sat = false, dozes = false) {
    // (A TALL ONE NOBODY CAN REACH DOZES ON THE WAY OUT: a shut bud with an ember in it, light enough to breathe by, and nothing to leap for (READ-2, 12-25: five leaps in vain). Homeward it opens)
    if (dozes) {
      // (leapt for in vain it answers: shakes its head, its ember flares, and it sleeps on, "z". So one knows it is to be left: SCOUT-W6, 12-25)
      const a = Math.min(1, (this.stirs.get(p) ?? 99) / STIRS), shakes = Math.sin(a * 30) * 0.24 * (1 - a) * (1 - a), flares = Math.max(0, 1 - a * 1.6);
      const h = headOf(p), tall = p.floor - h.floor, x = h.x + Math.sin(t * 1.1) * 3 + shakes * 40, y = h.floor + 24, k = BIG.old;
      stalk(ctx, p.x, p.floor, tall, h.floor - 60, h.x, y - 30 * k, 8.5, false); soft(ctx, '#e0a050', x, y + 6, 74 + 26 * flares, 0.3 + 0.06 * Math.sin(t * 1.6) + 0.4 * flares);
      ctx.save(); ctx.translate(x, y); ctx.rotate(0.12 + Math.sin(t * 1.1) * 0.03 + shakes); HOME_ART.put(ctx, 'ember', 0, 0, k); ctx.restore();
      if (a > 0.2 && a < 1) for (let n = 0; n < 3; n++) { const u = (a - 0.2) / 0.8 - n * 0.2; if (u <= 0 || u >= 0.6) continue; ctx.globalAlpha = Math.min(1, u * 8, (0.6 - u) * 5) * 0.9; ctx.fillStyle = '#ffe2b0'; ctx.font = `700 ${18 + n * 5}px 'Outfit', sans-serif`; ctx.textAlign = 'center'; ctx.fillText('z', x + 24 + n * 13 + Math.sin(u * 9) * 4, y - 4 - n * 13 - u * 34); }
      ctx.globalAlpha = 1; return;
    }
    // (it grows beside the road and hangs its head over it)
    const h = headOf(p), tall = p.floor - h.floor, stands = 1 - bow, sway = Math.sin(t * 1.3 + lifts * 6) * (3 + lifts * 5), low = (p.road || down) && !shut, big = BIG[p.kind] * (1 + lifts * 0.15) * wide;
    const deep = low ? p.floor - 12 : h.floor + (p.kind === 'old' ? 40 : 30), hx = h.x + lean + (under ? 0 : sway * stands) + (low ? 0 : side * bow * 20), hy = shut ? h.floor + 26 + (gone ? tall * 0.34 : 0) : deep + (h.floor - deep) * stands + under + (under ? 8 : 0) - lifts * 34, flat = low ? bow : under ? 1 : 0;
    // (it would have carried him: up a little, a breath of its light, and down again)
    const lift1 = shut && tries < TRIES ? Math.sin((tries / TRIES) * Math.PI) : 0;
    // (he sits deep in it: its petals stand round him to the hip)
    const x = hx - lift1 * 6, y = hy - lift1 * 34 - (sat ? 25 : 0), kx = big * (1 + 0.3 * flat), ky = big * (1 - (sat ? 0.12 : 0.3) * flat);
    if (this.part !== 'head') stalk(ctx, p.x, p.floor, tall, Math.min(hy, h.floor) - 60 - lift1 * 34, hx, y - (shut ? 30 * big : sat ? -20 : 10), p.kind === 'old' ? 8.5 : 6.5, shut, this.part === 'stem');
    if (this.part === 'stem') return;
    // (its light lies round it, behind its petals: they keep their veins; the one he goes to next has more of it, and warms a breath of its light if it only tries)
    if (!shut) soft(ctx, '#ffc861', x, y, 92 * big, 0.5 + 0.35 * opens); else if (p.cold) soft(ctx, '#8fb4ff', x, y + 4, 92, 0.5 + 0.2 * Math.sin(t * 2.4)); else if (lift1) soft(ctx, '#ffc861', x, y, 80, 0.5 * lift1);
    ctx.save(); ctx.translate(x, y); ctx.rotate(shut ? 0.16 - lift1 * 0.5 + Math.sin(nod * 11) * 0.7 * nod : low || under ? 0 : side * bow * 0.5); ctx.scale(kx, ky);
    // (the head that throws him twice is a double one)
    if (two && !shut) { ctx.save(); ctx.rotate(Math.PI / 5); HOME_ART.put(ctx, 'double', 0, 0, 1.24); ctx.restore(); }
    HOME_ART.put(ctx, shut ? (p.cold ? 'cold' : 'shut') : 'open', 0, 0, shut ? 1 / big : 1); ctx.restore();
    if (sat) Object.assign(this.seat, { on: true, x, y, kx, ky });
  }
  /** THE COLD ONE IN THE DARK as he comes home to it: it breathes, and glows a little, as soon as he is near (the lead, 12-25: from the start); he sits with it, and its head sinks down over him, and it is warm */
  private nearCold(p: Flower, x: number): number { return Math.max(0, Math.min(1, 1.5 - Math.abs(x - p.x) / 300)); }
  private coldOne(ctx: G, p: Flower, warm: number, host: PieceHost) {
    const h = headOf(p), dx = host.player.x - p.x, near = this.nearCold(p, host.player.x), breath = 0.5 + 0.5 * Math.sin(host.t * 2.2), x = h.x + Math.max(-60, Math.min(60, dx)) * 0.8 * warm + Math.sin(host.t * 1.1) * 2, y = h.floor + 26 + 14 * warm + 3 * breath * near, k = BIG.low * (1 + 0.06 * breath * near + 0.12 * warm);
    stalk(ctx, p.x, p.floor, p.floor - h.floor, h.floor - 60, x, y - 30 * k, 6.5, warm < 0.5);
    soft(ctx, '#8fb4ff', x, y + 4, 92, (1 - warm) * (0.25 + 0.2 * breath * near)); soft(ctx, '#ffc861', x, y + 6, 70 + 60 * warm, near * (0.16 + 0.16 * breath) + 0.5 * warm);
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.14 + Math.sin(host.t * 1.1) * 0.03 - 0.1 * warm); HOME_ART.put(ctx, 'cold', 0, 0, k / BIG.low); if (warm > 0) { ctx.globalAlpha = warm; HOME_ART.put(ctx, 'ember', 0, 0, k / BIG.low); ctx.globalAlpha = 1; } ctx.restore();
  }
  /** its arch grows up out of the water as it opens, the nearest head first (0..1) */
  private grown = 0;
  private grownTo(k: number, i: number, n: number): number { const s = this.runs[k]; if (s.taken[i]) return 0; const u = Math.max(0, Math.min(1, this.grown * 2.2 - n * 0.1)); return u * u * (3 - 2 * u); }
  /** the dozing ones he has leapt for in vain: since when each stirs (s) */
  private readonly stirs = new Map<Flower, number>();
  private leaptFor(dt: number, p: { x: number; y: number; vy: number; grounded: boolean }) {
    for (const [f, t] of this.stirs) this.stirs.set(f, t + dt);
    if (this.run.phase !== 'out' || p.grounded) return;
    for (const f of this.row.flowers) if (f.kind === 'old' && Math.abs(p.x - f.x) < 62 && p.y < f.floor - 88 && p.y > f.floor - 260 && (this.stirs.get(f) ?? 99) > STIRS + 0.6) { this.stirs.set(f, 0); sound.playPot(0); }
  }
  /** he sits with it: so long already he has been still beside it, and so long near it and it is not warm (s) */
  private sat = 0;
  private byCold = 0;
  private sitsBy(dt: number, host: PieceHost) {
    const p = host.player, r = this.row, s = this.run, c = besideCold(r, s, p), i = r.flowers.findIndex((f) => f.sits), still = c >= 0 && Math.abs(p.vx) < HOME.still;
    this.grown = i >= 0 && !s.taken[i] ? Math.min(1, this.grown + dt / 1.5) : 0; this.sat = still ? this.sat + dt : 0;
    if (still && Math.floor(s.warm * 6) !== Math.floor((s.warm - dt / HOME.warms) * 6)) sound.playPot(Math.floor(s.warm * 6));
    if (coldNear(r, s, p) >= 0) { if ((this.byCold += dt) > 4 && s.warm < 0.4 && !still) this.tells(host, 'sit'); }
  }
  /** the great flower of the quiet place, open and as broad as he is, low on the bough */
  private great(ctx: G, { x, floor }: Place, t: number, open = 1) {
    // (the double one, lying open: its back petals flat on the bough, so that it hides nothing of him but his feet)
    const k = open < 1 ? 0.6 : 1, breath = Math.sin(t * 0.8) * 0.012;
    if (open >= 1) { ctx.save(); ctx.translate(x, floor - 14); ctx.scale(1, 0.42); soft(ctx, '#ffc861', 0, 0, 190, 0.5); ctx.restore(); }
    ctx.save(); ctx.translate(x, floor - 9 * k); ctx.scale(k, k * (open < 1 ? 0.3 : 0.34 + breath)); if (open < 1) ctx.globalAlpha = 0.75;
    for (const a of [Math.PI / 5, -Math.PI / 5]) { ctx.save(); ctx.rotate(a); HOME_ART.put(ctx, 'double', 0, 0, 2.5); ctx.restore(); }
    HOME_ART.put(ctx, 'open', 0, 0, 2); ctx.restore(); ctx.globalAlpha = 1;
  }
  /** where his jar stands before he has it (a whole level's way in), or nothing any more */
  private stand(host: PieceHost): Place | null {
    const r = this.rows[0], s = this.runs[0]; if (!r.lamp || this.at > 0 || !(s.phase === 'before' || (s.phase === 'out' && s.t < PICKS.takes))) return null;
    if (!this.stood) { const x = r.door.x + dirOf(r) * (r.lamp - 24), on = host.platforms.find((q) => q.type === 'solid' && q.height < 100 && x >= q.x && x <= q.x + q.width && Math.abs(q.y - r.door.floor) < 250); this.stood = { x, floor: on?.y ?? r.door.floor }; }
    return this.stood;
  }
  private stood: Place | null = null;
  private picked = false;
  private touched = true;
  /** THE LAST LOOK, INTO THE JAR (SCOUT-W6, 12-25: "I wanted to look into the jar"; the lead: without a word): he lifts it, it is as large as he, and on its floor lies the seventh light, asleep. Once it warms, and sleeps on */
  private looksIn(): number { const t = this.after - BREATH - GATE.opens - LOOKS.from; return this.rows[0].lamp ? Math.max(0, Math.min(1, t / 0.55, (LOOKS.takes - t) / 0.45)) : 0; }
  private intoJar(ctx: G, host: PieceHost, hx: number, hy: number) {
    const u = this.looksIn(), e = u * u * (3 - 2 * u), p = host.player, x = hx + (p.x - hx) * e, y = hy + (p.y - LOOKS.high - hy) * e, k = 0.3 + 0.7 * e, t = this.after - BREATH - GATE.opens - LOOKS.from, warm = Math.max(0, Math.sin(Math.max(0, Math.min(1, (t - 0.75) / 1.5)) * Math.PI));
    soft(ctx, '#8fb4ff', x, y, 120 * k, 0.4 * e); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); HOME_ART.put(ctx, 'jarBig', 0, 0);
    soft(ctx, '#ffc861', 3, 47, 26 + 30 * warm, 0.25 + 0.7 * warm); ctx.fillStyle = '#8a8570'; ctx.beginPath(); ctx.ellipse(3, 54, 5.5, 4.2, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 0.25 + 0.75 * warm; ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.ellipse(3, 54 - warm, 5, 4 + warm * 0.6, 0, 0, TAU); ctx.fill(); ctx.restore();
  }
  /** THE GATE OF THE WHOLE LEVEL: shut and black behind its bars, till he is home; its lamp, and Flicker on it */
  private opened(): number { return Math.max(0, Math.min(1, (this.after - BREATH - 0.05) / GATE.opens)); }
  private gate(ctx: G, { x, floor }: Place) {
    const open = this.opened();
    HOME_ART.put(ctx, 'gate', x, floor);
    if (open > 0) { soft(ctx, '#ffe2a0', x, floor - 80, 190, 0.5 * open); ctx.globalAlpha = open; HOME_ART.put(ctx, 'gateOpen', x, floor); ctx.globalAlpha = 1; }
  }
  private flicker(ctx: G, { x, floor }: Place, t: number) {
    const open = this.opened();
    const f = this.fly; if (Number.isNaN(f.x)) return;
    const fx = f.x + Math.sin(t * 1.7) * 4, fy = f.y + Math.sin(t * 2.6) * 5 - open * 60;
    soft(ctx, '#ffd873', fx, fy, 62, 0.7);
    // (he looks where he flies; his lamp hangs behind him)
    ctx.save(); ctx.translate(fx, fy + 18); ctx.scale(this.fly.way * 0.36, 0.36); if (!FLICKER_CLIPS.draw(ctx, FLICKER_CLIPS.loop('glow', t, 8), 1)) { ctx.restore(); ctx.save(); this.dot(ctx, fx, fy, 7, 1); } ctx.restore();
    // (the first moth goes by, in the light of the gate)
    const m = (this.after - BREATH - GATE.opens - LOOKS.takes + 0.6) / GATE.moth;
    if (m > 0) { const mx = x - 260 + 560 * m, my = floor - 150 - Math.sin(m * 9) * 26; ctx.save(); ctx.translate(mx, my); ctx.scale(0.55 + 0.45 * Math.abs(Math.sin(t * 13)), 1); HOME_ART.put(ctx, 'moth', 0, 0); ctx.restore(); }
  }
  /** THE FIND: on the bough nobody can climb to sits Dot, among three petals, and was there first. As he stands by her she says her one word */
  private readonly metAt = { x: 0, y: 0, t: NaN };
  private sitsThere(ctx: G, q: Place, host: PieceHost) {
    if (this.run.phase !== 'home' && this.run.phase !== 'done') return;
    const p = host.player, x = q.x - dirOf(this.row) * MET.off, k = 0.5, f = DOT_FRAMES.perch; if (!f) return;
    if (Number.isNaN(this.metAt.t) && p.grounded && Math.abs(p.y - q.floor) < 6 && Math.abs(p.x - q.x) < 100) { this.metAt.t = host.t; this.metAt.x = x; this.metAt.y = q.floor; }
    drawDotFrame(ctx, 'perch', x, q.floor - (f.h * k) / 2 + 2, k, p.x < x ? -1 : 1);
  }
  /** the lights go up to bed in the crown, the whole tree answers, and then it is LIGHTS OUT (homeFlowers.ts BED); after that his own glow on, low, as night lights do, and full again for the last look back */
  private toBed(ctx: G, r: HomeRow, s: HomeRun, t: number) {
    const { x, floor } = r.bed, cx = x + dirOf(r) * 80, high = this.high(r), up = s.phase === 'home' || s.phase === 'done' ? 1 : s.phase === 'bed' ? Math.min(1, s.bedT / (r.foot ? BED.up : bedOf(r))) : 0; if (up <= 0) return;
    const T = r.foot && s.phase === 'bed' ? s.bedT : NaN, on = (from: number) => Math.max(0, Math.min(1, (T - from) / 0.35));
    // (who lives there: each wakes as the light reaches it, and goes out in its turn, the topmost first)
    if (T > BED.stirs && T < BED.dark) for (const q of FOLK) {
      const a = on(BED.stirs + q.d * (BED.all - BED.stirs - 0.35)) * (1 - on(BED.out + q.h * (BED.dark - BED.out - 0.9)));
      if (a > 0) this.dot(ctx, cx + q.x, floor - high + q.y, q.r + 0.5 * Math.sin(t * 2.4 + q.x), a * 0.85);
    }
    for (let k = 0; k < HOME.lights - 1 - s.given.length - (s.firstTo >= 0 ? 1 : 0); k++) {
      // (six of the seven: the last one sleeps on in the jar, dark, until 8-9)
      const u = Math.max(0, Math.min(1, r.foot ? up * 2.4 - k * 0.26 : up * 1.7 - k * 0.1)), e = u * u * (3 - 2 * u), a = (k / (HOME.lights - 1)) * TAU, tx = cx + Math.cos(a) * 66, ty = floor - high + Math.sin(a) * 60;
      const low = !r.foot || s.phase === 'done' ? 0 : s.phase === 'home' ? 1 : on(BED.dark - 0.75 + k * 0.1), glow = 1 - low * (0.6 - 0.12 * Math.sin(t * 1.3 + k));
      this.dot(ctx, x + (tx - x) * e + Math.sin(u * 9 + k) * 18 * (1 - e), floor - 50 + (ty - floor + 50) * e, 5 + Math.sin(t * 2 + k), glow);
    }
  }
  private dot(ctx: G, x: number, y: number, r: number, a: number) {
    soft(ctx, '#ffd873', x, y, r * 4, a * 0.8);
    ctx.globalAlpha = a; ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
  }
  /** he is in the water: where he went in, its top, and since when (s) */
  private readonly wet = { x: 0, y: 0, t: NaN };
  /** under the water's top he is gone from sight */
  drawHero(ctx: G, host: PieceHost): boolean {
    // (he curls up beside the cold one)
    if (this.sat > 0.35) { drawHeroSloth(ctx, { ...host.player, ducking: true }, host.t); return true; }
    if (Number.isNaN(this.wet.t)) return false;
    this.above(ctx, () => drawHeroSloth(ctx, host.player, host.t)); return true;
  }
  private above(ctx: G, draw: () => void) { const q = this.wet; ctx.save(); ctx.beginPath(); ctx.rect(q.x - 200, q.y - 400, 400, 400); ctx.clip(); draw(); ctx.restore(); }
  /** a crown of water where he went in, and two rings that run out from it */
  private drawSplash(ctx: G) {
    const q = this.wet, u = q.t / WATER.takes; if (!(u >= 0 && u < 1)) return;
    for (const lag of [0, 0.22]) { const k = (u - lag) / (1 - lag); if (k > 0) { ctx.globalAlpha = 0.75 * (1 - k); ctx.strokeStyle = '#b9ccff'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(q.x, q.y, 24 + 78 * k, 5 + 11 * k, 0, 0, TAU); ctx.stroke(); } }
    ctx.globalAlpha = 1;
    const w = WATER.crown * (0.7 + 0.45 * u), h = WATER.crown * 0.75 * (0.75 + 0.35 * Math.sin(Math.PI * Math.min(1, u * 1.3)));
    drawFx(ctx, 'splash', q.x, q.y + 6, w, { ay: 1, h, alpha: Math.min(1, (1 - u) * 2.2), cut: true, recolor: WATER.tint });
  }
  /** put back with a thumb still pushing he stands till a fresh one moves him (freshThumb.ts) */
  private readonly fresh: FreshThumb;
  holdsHim(): boolean { return this.fresh.holds(); }
  /** how far his own light reaches now (px) */
  ring(p: { y: number }): number {
    // (BEFORE THE DARK SHUTS HIS LIGHT SAYS SO: it gutters, two and a half times a second, deeper as it comes)
    const left = lasts(this.row, this.run, this.easy);
    return this.reach(p) * (left < HOME.warns ? 1 - (0.2 + 0.2 * (1 - left / HOME.warns)) * (0.5 + 0.5 * Math.sin(this.run.t * TAU * 2.5)) : 1);
  }
  /** the wood grows dark as he has picked up the jar, not from one moment to the next (0..1) */
  private dusk(): number { return this.at === 0 && this.row.lamp && this.run.phase === 'out' ? Math.min(1, this.run.t / PICKS.dusk) : 1; }
  private reach(p: { y: number }): number { const d = this.dusk(), at = this.reached(p); return at + (330 - at) * (1 - d); }
  private reached(p: { y: number }): number {
    const r = this.row, s = this.run, shut = Number.isNaN(s.shutT) ? 0 : s.shutT / HOME.shuts;
    if (s.phase === 'before' || s.phase === 'done') return 330;
    if (s.phase === 'bed') return 330 - 150 * (s.bedT / bedOf(r));
    if (s.lift >= 0) return s.deep ? Math.max(62, 330 * (1 - s.deepT / 1.4)) : 330;
    if (s.phase === 'out') return (s.awake > 0 ? 100 + 32 * (s.awake - Math.min(1, s.nod / 0.7) * 0.4) + this.flash * 40 : 44 + 56 * s.breath) * (1 - shut * 0.7);
    const jar = s.awake > 0 ? 100 + 32 * (s.awake - Math.min(1, s.nod / 0.7) * 0.4) + this.flash * 40 : 0;
    return Math.max(jar, 56 + 120 * s.breath) * (1 - shut * 0.8);
  }
  private oneWord(ctx: G, host: PieceHost) {
    const q = this.metAt, u = host.t - q.t; if (!(u >= 0 && u < MET.stands)) return;
    const v = host.view; ctx.save(); ctx.globalAlpha = Math.min(1, u * 6, (MET.stands - u) * 4); this.bubble(ctx, v, MET.says, v.w > v.h ? 23 : 16, q.x - 30, q.y - 148); ctx.restore();
  }
  private bubble(ctx: G, v: PieceHost['view'], line: string, size: number, x: number, y: number) {
    ctx.font = `600 ${size}px 'Outfit', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = ctx.measureText(line).width + size * 1.8, h = size * 2.3, cx = Math.max(v.x + w / 2 + 12, Math.min(v.x + v.w - w / 2 - 12, x)), cy = Math.max(v.y + h / 2 + 12, y);
    ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - h / 2, w, h, size * 0.7); ctx.fill(); ctx.fillStyle = '#26262b'; ctx.fillText(line, cx, cy + 1);
  }
  /** the ledges in the picture, how much light each edge has, and whether it ends there (where the next ground goes on level there is no edge) */
  private ledges(host: PieceHost, x0: number, W: number): Array<{ x: number; y: number; w: number; k: number; ends: [boolean, boolean] }> {
    const p = host.player, r = this.row, s = this.run, all = host.platforms.filter((q) => !q.broken && q.type === 'solid' && q.height < 100 && q.x < x0 + W + 40 && q.x + q.width > x0 - 40);
    return all.map((q) => {
      // (home, what he left lights the way; where he took it all the edges are only just there, and come up as he comes near)
      const mid = Math.max(q.x, Math.min(q.x + q.width, p.x)), lit = s.phase !== 'home' || r.flowers.some((f, i) => !s.taken[i] && f.x > q.x - 260 && f.x < q.x + q.width + 260), on = (x: number) => all.some((w) => w !== q && Math.abs(w.y - q.y) < 2 && w.x <= x + 2 && w.x + w.width >= x - 2);
      return { x: q.x, y: q.y, w: q.width, k: lit ? 1 : 0.4 + 0.6 * Math.max(0, 1 - Math.abs(mid - p.x) / 260), ends: [!on(q.x), !on(q.x + q.width)] };
    });
  }
  private drawDark(ctx: G, host: PieceHost) {
    const v = host.view, p = host.player, r = this.row, s = this.run, W = Math.ceil(v.w) + 4, H = Math.ceil(v.h) + 4, x0 = v.x - 2, y0 = v.y - 2;
    if (typeof document === 'undefined') return;
    const c = (this.cover ??= document.createElement('canvas'));
    // (all of it is soft: at half the size it is the same to the eye, and a quarter of the work, the dearest thing in the frame)
    const w2 = Math.ceil(W * DARK), h2 = Math.ceil(H * DARK);
    if (c.width !== w2 || c.height !== h2) { c.width = w2; c.height = h2; }
    const g = c.getContext('2d');
    if (!g) return;
    const dusk = this.dusk(), night = r.dark ? (s.phase === 'before' ? 0.85 : s.phase === 'done' ? 0.5 : 0.93) : s.phase === 'before' ? 0.55 : s.phase === 'done' ? 0.5 : 0.9 - 0.35 * (1 - dusk) + (Number.isNaN(s.shutT) ? 0 : 0.1 * (s.shutT / HOME.shuts));
    g.setTransform(DARK, 0, 0, DARK, 0, 0); g.globalCompositeOperation = 'copy'; g.fillStyle = `rgba(10, 12, 30, ${night})`; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'destination-out';
    this.lights.clear();
    const at = (x: number, y: number, rad: number, a: number) => { if (rad > 0 && a > 0 && x + rad >= x0 && x - rad <= x0 + W && y + rad >= y0 && y - rad <= y0 + H) { hole(g, x - x0, y - y0, rad, a); this.lights.add(x - x0 - rad, y - y0 - rad, x - x0 + rad, y - y0 + rad, a / rad > 0.0042); } };
    at(p.x, p.y - 36, this.ring(p), 1);
    const stands = this.stand(host); if (stands) at(stands.x, stands.floor - 24, 130, 0.9);
    this.rows.forEach((row, k) => {
      const q = this.runs[k];
      row.flowers.forEach((f, i) => { const g1 = this.lit(k, f.x); if (!q.taken[i]) { at(f.x, f.floor - (f.kind === 'old' ? 130 : 60), (f.kind === 'old' ? HOME.oldPool : HOME.pool) + 40, 0.92 * g1 * (q.deep && this.run.lift >= 0 ? 0.35 : 1)); if (f.kind === 'old' && q.phase !== 'home' && q.phase !== 'done') at(f.x, headOf(f).floor + 24, 90, 0.7 * g1); else if (f.kind !== 'low') at(f.x + (k === this.at ? this.leans[i] ?? 0 : 0), headOf(f).floor, 100, 0.92 * g1); if (q.phase === 'home' || q.phase === 'done') (f.road ?? []).forEach((w, n) => { const u = this.bent(k, i, n, p.x); const g = f.sits ? this.grownTo(k, i, n) : 1; if (g > 0 && (w.of === undefined || u > 0)) at(w.x, f.sits ? w.under - (w.under - w.floor) * g : w.floor + (w.under - 14 - w.floor) * u, 100 + 60 * u, 0.92 * g * this.lit(k, w.x)); }); } });
      at(row.door.x, row.door.floor - 60, HOME.pool + 40, 0.95);
      // (the trunk is seen from afar, and all the way up)
      if (!row.dark) for (const y of row.foot ? [90, 300, 510, 720, 930, 1140, 1350] : [90, 300, 510]) at((row.foot ?? row.bed).x + dirOf(row) * 130, (row.foot ?? row.bed).floor - y, 210, 0.85);
      if (row.leads && !Number.isNaN(this.fly.x)) at(this.fly.x, this.fly.y + 40, 250, 0.95);
      if (row.turns) return;
      if (row.quiet) at(row.quiet.x, row.quiet.floor - 50, 240, 0.95 * (q.phase === 'home' ? (q.deep ? Math.max(0.35, 1 - q.deepT / 3) : 1) : 0.3));
      for (const f of row.flowers) if (f.find && q.phase === 'home') at(f.find.to.x, f.find.to.floor, 150, 0.8);
      if (row.dark) { at(row.bed.x, row.bed.floor - 50, 240, 0.95 * (q.phase === 'before' ? 1 : Math.max(0.35, 1 - q.t / 3))); return; }
      if (q.phase === 'home' || q.phase === 'bed' || q.phase === 'done') { /* (and with its lights out the tree is dark again, but for his own) */ const o = !row.foot || q.phase === 'done' ? 0 : q.phase === 'home' ? 1 : Math.max(0, Math.min(1, (q.bedT - BED.out) / (BED.dark - BED.out))); at(row.bed.x + dirOf(row) * 30, row.bed.floor - 160, 330, 0.95 - 0.4 * o); } else at(row.bed.x + dirOf(row) * 80, row.bed.floor - 340, 150, 0.45);
    });
    // (a cold one is seen, shut, in his own light and a little of its own)
    if (s.phase === 'out') r.flowers.forEach((f, i) => { if (f.cold && s.taken[i]) at(f.x, headOf(f).floor + 40, 230, 0.9); });
    if (s.phase === 'home') r.flowers.forEach((f, i) => { if (f.sits && s.taken[i]) at(f.x, headOf(f).floor + 50, 120 + 110 * s.warm, this.nearCold(f, p.x) * (0.4 + 0.14 * Math.sin(host.t * 2.2)) + 0.4 * s.warm); });
    for (const q of this.seeds) if (q.t > 0) at(q.x, q.y - 26 * q.big, 105 * q.big, this.wakes(q.t));
    if (this.seen > 0 && r.afar) { const q = this.afarAt(host); at(v.x + q.x, v.y + q.y + 10, 270 * q.k, 0.96 * this.seen * this.seen * (3 - 2 * this.seen)); }
    const high = this.up(host); if (high > 0) for (const u of [0.15, 0.5, 0.85]) at(v.x + v.w * u, v.y + this.belowAt(host) + 90, Math.max(210, v.w * 0.32), 0.5 * high);
    const gr = this.ground;
    if (gr.k > 0) { at(gr.x, gr.floor - 20, 210, gr.k); at(gr.x, gr.floor + 10, 150, gr.k); }
    // (every ledge is seen in the dark, its wood too: a leap may be hard, never blind)
    for (const q of this.ledges(host, x0, W)) { g.globalAlpha = 0.5 * q.k; g.fillRect(q.x - x0 + 3, q.y - y0 - 1, q.w - 6, 16); g.globalAlpha = 0.28 * q.k; g.fillRect(q.x - x0, q.y - y0 - 4, q.w, 24); this.lights.add(q.x - x0, q.y - y0 - 4, q.x - x0 + q.w, q.y - y0 + 20, true); }
    g.globalAlpha = 1;
    this.lights.lay(ctx, c, x0, y0, DARK, `rgba(10, 12, 30, ${night})`);
    // (upright, far below the road: still water, and a glint of the sky in it here and there)
    if (v.h > v.w && high < 1) glints(ctx, v, host.t, 1 - high);
    if (this.seat.on) { const q = this.seat; ctx.save(); ctx.translate(q.x, q.y); ctx.scale(q.kx, q.ky); HOME_ART.put(ctx, 'front', 0, 0); ctx.restore(); }
    // (the brightest thing in the picture at that moment: the bough under him, warm, end to end)
    if (gr.k > 0) for (const q of host.platforms) if (!q.broken && q.type === 'solid' && Math.abs(q.y - gr.floor) < 4 && gr.x >= q.x && gr.x <= q.x + q.width) {
      warmGround(ctx, gr.x, q.x, q.x + q.width, q.y, gr.k);
    }
    // EVERY LEDGE CATCHES THE LIGHT ALONG ITS EDGE, whatever the dark does, brightest at its ends
    for (const q of this.ledges(host, x0, W)) lip(ctx, q.x, q.y, q.w, q.k, q.ends);
    // (and seen: a ring closes on the head while he is still in the air, and is shut as he lands)
    if (s.lift >= 0 && !s.sits && s.pad >= 0) { const u = (flight(s) - s.liftT) / HOME.rings; if (u < 1) { ctx.globalAlpha = 0.9 * (1 - u * 0.7); ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3 + 3 * (1 - u); ctx.beginPath(); ctx.ellipse(s.to.x, s.to.floor + 6, 30 + 80 * u, 22 + 66 * u, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; } }
    // (the beat: a ring goes out from the head he lands on)
    if (this.ring0.t < 0.45) { const u = this.ring0.t / 0.45; ctx.globalAlpha = 0.8 * (1 - u); ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 5 * (1 - u) + 1; ctx.beginPath(); ctx.ellipse(this.ring0.x, this.ring0.y + 10, 26 + 60 * u, 12 + 26 * u, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
    // the jar on his arm, its lights counted: awake they float, asleep they lie on its floor
    // (small, at his hip; the lights fly about in it, and lie on its bottom asleep)
    // (at the tree, empty, it lifts off his hip and tugs the way he came, again and again, until he goes)
    const tug = s.phase === 'home' && !s.lifts && Math.abs(p.x - r.bed.x) < 150 ? 1 - Math.abs(p.x - r.bed.x) / 150 : 0, pull = tug * (0.55 + 0.45 * Math.sin(host.t * 5));
    const hx = p.x - (p.facing || 1) * 17 * (1 - tug) - dirOf(r) * 44 * pull - dirOf(r) * 8 * tug, hy = p.y - 24 + 4 * tug, stand = this.stand(host), up = stand ? Math.min(1, s.phase === 'before' ? 0 : s.t / PICKS.takes) : 1, eu = up * up * (3 - 2 * up);
    // (IT STANDS ON A STEP, its lights awake in it, before he has it; he comes by, and it is on his arm in half a second: SCOUT-W6, 12-25, "the jar comes from nowhere")
    const jx = stand ? stand.x + (hx - stand.x) * eu : hx, jy = stand ? stand.floor - 20 + (hy - stand.floor + 20) * eu - Math.sin(up * Math.PI) * 46 : hy;
    // (AT THE DEAD END, the moment he is to turn: all his lights at once strain out of the jar towards home)
    const since = r.turns && s.phase === 'home' ? this.fly.turned : NaN, pulls = since < 5 ? -dirOf(r) * Math.min(1, since * 4) * Math.min(1, 5 - since) * (0.8 + 0.2 * Math.sin(host.t * 9)) : 0;
    const jar = () => {
      if (s.awake && s.phase !== 'bed' && s.phase !== 'home') soft(ctx, '#ffd873', jx, jy, 30, 0.35 + 0.05 * s.awake);
      HOME_ART.put(ctx, 'jar', jx, jy);
      if (!r.turns && (s.phase === 'bed' || s.phase === 'home' || s.phase === 'done')) { ctx.fillStyle = '#8a8570'; ctx.beginPath(); ctx.arc(jx, jy + 7, 2, 0, TAU); ctx.fill(); } else if (s.phase === 'out' || (stand && s.phase === 'before') || (r.turns && s.phase === 'home')) for (let k = 0; k < HOME.lights - s.given.length; k++) { if (k < s.awake) this.dot(ctx, jx + pulls * (8 + k * 7) + Math.sin(host.t * 2.3 + k * 1.9) * 6, jy - 2 + Math.cos(host.t * 1.9 + k * 2.6) * 5, 1.9, 1); else { ctx.fillStyle = '#8a8570'; ctx.beginPath(); ctx.arc(jx - 6 + (k % 7) * 2, jy + 8, 1.5, 0, TAU); ctx.fill(); } }
    };
    if (s.phase !== 'before' || this.at > 0 || stand) { if (this.ending() && this.at === this.rows.length - 1 && this.looksIn() > 0) this.intoJar(ctx, host, hx, hy); else if (Number.isNaN(this.wet.t)) jar(); else this.above(ctx, jar); }
    this.drawSplash(ctx);
    this.drawFliers(ctx);
    // (THE COLD ONE: one of his lights is out of the jar and at it long before he is, round and round its shut head; run past, it hurries after him. That is all he is told)
    if (this.cold >= 0 && s.taken[this.cold]) {
      const f = r.flowers[this.cold], u = this.ahead * this.ahead * (3 - 2 * this.ahead), h = headOf(f), a = host.t * 5, hx = h.x + Math.cos(a) * 34, hy = h.floor + 26 + Math.sin(a) * 26;
      this.dot(ctx, jx + (hx - jx) * u, jy + (hy - jy) * u - Math.sin(u * Math.PI) * 50, 8, 1);
    }
    // (it comes from the tree, down past him as the picture opens, and on ahead to the flower: he sees which way there is a light again)
    if (this.down?.from && !Number.isNaN(s.firstT)) {
      // (the first one of all: down to him, once round before his face, and on ahead the way home)
      const d = this.down, w = -dirOf(r), gr = HOME.greets[r.turns ? 1 : 0], fi = HOME.first1[r.turns ? 1 : 0], a = Math.min(1, s.firstT / gr), b = Math.max(0, (s.firstT - gr) / (fi - gr)), ea = a * a * (3 - 2 * a), eb = b * b, turn = a * a * TAU * 1.25;
      const hx = p.x + w * (74 + Math.cos(turn) * 30), hy = p.y - 84 + Math.sin(turn) * 26, x = d.from!.x + (hx - d.from!.x) * ea, y = d.from!.y + (hy - d.from!.y) * ea;
      this.dot(ctx, x + (d.x - x) * eb, y + (d.y - y) * eb - Math.sin(Math.min(1, b) * Math.PI) * 40, 8, 1);
    }
    else if (this.down && !this.down.from && this.down.t > 0.5) { const u = Math.min(1, (this.down.t - 0.5) / 1.6), e = u * u * (3 - 2 * u), fx = p.x + dirOf(r) * 150, fy = p.y - 260; this.dot(ctx, fx + (this.down.x - fx) * e + Math.sin(u * 14) * 10, fy + (this.down.y - fy) * e, 6, 1); }
    // (and the gate glows behind the wood from there on, till it is in the picture)
    if (r.turns && r.lamp && s.phase === 'home') {
      const w = -dirOf(r), ex = w < 0 ? x0 : x0 + W, off = (ex - r.door.x) * -w;
      if (off > 0) { soft(ctx, '#ffd678', ex, r.door.floor - 150, Math.min(W * 0.62, 330), 0.22 * Math.min(1, this.fly.turned / 0.8) * Math.min(1, off / 200)); }
    }
    // the next light, out of the picture: a warm breath on that edge, stronger as it comes nearer
    const n = nextLight(r, s, p.x);
    if (n && s.phase !== 'before' && s.phase !== 'bed' && s.phase !== 'done') {
      const right = n.x > x0 + W, left = n.x < x0;
      if (right || left) {
        const far = right ? n.x - (x0 + W) : x0 - n.x, k = Math.max(0, 1 - far / HOME.gleam), ex = right ? x0 + W : x0, ey = Math.max(y0 + 120, Math.min(y0 + H - 120, n.floor - 90));
        soft(ctx, '#ffd873', ex, ey, 90, 0.75 * k);
      }
    }
    this.oneWord(ctx, host);
  }
}
export const HOME_FLOWERS_PIECE: PieceKind = { id: 'homeFlowers', start: (stage, host) => (stage.homeFlowers?.length ? new HomeFlowersPiece(stage, host) : null) };
