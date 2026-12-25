/**
 * pieces/homeFlowersPiece — HOME BY THE FLOWERS HE DID NOT PICK running on a stage (homeFlowers.ts; direct/lay.ts Beat.homeFlowers; DIRECT-68). Gray: a stalk and a round head, a jar, dots of
 * light, and its own dark over it all. Every landing on the way keeps a rim of light in that dark, always: no leap is ever blind.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { drawDotFrame, flyFrame, warmDot } from '../dotSprite.ts';
import { FreshThumb } from '../freshThumb.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { aheadOf, backTo, bedOf, bends, coldBy, bowOf, dirOf, flight, type Flower, headOf, HOME, leanOf, type HomeEvent, type HomeRow, type HomeRun, liftAt, lose, newHome, nextLight, roadBack, type Place, stepHome, touches } from '../homeFlowers.ts';

type G = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
/** he stands at the door so long before the picture goes back along his road (s): a flick meant for the last flower does not end it */
const BREATH = 0.7;
/** the great flower's throw: up, and along (px/s) */
const GREAT = { up: 760, along: 150 } as const;
/** THE TUNE: a scale with no wrong neighbours, in half tones, low to high and down again */
const TUNE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 16, 14, 12, 9, 7, 4, 2] as const;
/** notes of the tune together (half tones): what shines or chimes here. (Not the wind chime: its recording is a wooden clatter, pieceSounds.test.ts) */
const chord = (...semis: number[]): void => { for (const n of semis) sound.playRoadStep(n); };
/** ON FOOT IN THE DARK HALF THE WOOD WAKES BEFORE HIM: every so many px a seedling opens, so far ahead of his foot (upright, what lies behind him is out of the picture), and on over a gap to the next bough,
 *  if it is no more than so much higher or lower; it glows so long, and the wood goes out again behind him. A landing wakes them all at once, near to far */
const SEEDS = { every: 52, ahead: 3, step: 170, glows: 2 } as const;
/** sat still so long he sees the wood; so long the picture goes ahead and back, and at the end of a whole level back along the road (s) */
const LOOK = { after: 0.5, go: 5.5, back: 1.8, home: 9.5 } as const;
/** Dot's words when the old thumb is still down after a loss */
const LIFT = 'Lift your thumb. Then push again.';
/** the gate: at the end it opens, and the first moth goes by (s) */
const GATE = { opens: 0.9, moth: 2.4 } as const;
/** so long a flower he took tries to lift its head (s) */
const TRIES = 1.3;
export class HomeFlowersPiece implements StagePiece {
  readonly kind = 'homeFlowers';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly rows: readonly HomeRow[];
  readonly runs: HomeRun[];
  /** what happened and when: the hands' and the page's log */
  readonly log: Array<{ t: number; what: HomeEvent | 'fell'; i: number; x: number }> = [];
  private at = 0;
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
  private readonly fly = { x: NaN, y: 0, n: 0, moves: 0, turned: 0 };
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
    const k = Math.min(1, dt * 6), dx = (x - f.x) * k, dy = (y - f.y) * k, c = Math.min(1, (fast * dt) / Math.max(1, Math.hypot(dx, dy)));
    f.x += dx * c; f.y += dy * c; f.moves = Math.hypot(dx, dy) > 1.5 ? 1 : 0;
  }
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
  /** the light that comes down out of its bed to a flower he took: where to, and since when (s) */
  private down: { x: number; y: number; t: number; from?: { x: number; y: number } } | null = null;
  constructor(private readonly stage: GeneratedStage, host: PieceHost) { this.rows = stage.homeFlowers!; this.runs = this.rows.map((r) => newHome(r)); this.easy = host.easy; this.fresh = new FreshThumb(host); warmDot(); }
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
    if (s.phase !== 'done' && p.y > Math.max(...r.flowers.map((q) => q.floor), r.door.floor, r.bed.floor) + 300) { this.note('fell', s.last, p.x); lose(r, s, false, (e, i) => { this.note(e, i, p.x); if (e === 'heals') this.comes(i); }); s.shutT = NaN; this.putBack(host); return; }
    // (ON THE BEAT ANY FRESH TOUCH IS A FLICK, from the moment it comes down: a child with one thumb lifts and presses. A thumb that stays down is none)
    const on = !!host.glass?.().on, flick = this.flick || (on && !this.wasOn); this.flick = false; this.wasOn = on;
    // (put back with the old thumb still down he stands, and nothing runs while he does: no light nods off, no dark comes)
    this.waits = this.fresh.holds() ? this.waits + dt : 0;
    stepHome(r, s, this.holdsHim() ? 0 : dt, p, this.easy, (e, i) => {
      this.note(e, i, p.x);
      if (e === 'wakes') { this.flash = 1; sound.playFlowerPickup(3); } else if (e === 'nods') sound.playPot(s.awake); else if (e === 'last') sound.playWhoosh();
      else if (e === 'turns') sound.playPot(3); else if (e === 'bed') chord(0, 7, 12); else if (e === 'lit' && i >= 0 && s.phase === 'home') sound.playPot(5); else if (e === 'dark') sound.playWhoosh(); else if (e === 'home') sound.playExitChime();
      else if (e === 'lifts') { sound.playBounce(); chord(7, 12); }
      else if (e === 'flies') { sound.playPot(6); this.comes(i, r.turns ? { x: p.x, y: p.y - 24 } : { x: r.bed.x + dirOf(r) * 20, y: r.bed.floor - (r.foot ? 200 : 300) }); } else if (e === 'first') { chord(12, 16, 19); this.flash = 1; this.ring0 = { x: r.flowers[i].x, y: headOf(r.flowers[i]).floor, t: 0 }; } else if (e === 'again') sound.playBounce();
      else if (e === 'lands') { if (s.deep) sound.playRoadStep(this.noteOf(s.to.x)); else sound.playPot(s.beats % 7); this.ring0 = { x: s.to.x, y: s.to.floor, t: 0 }; } else if (e === 'throws') sound.playBounce(); else if (e === 'misses') sound.playWhoosh();
      else if (e === 'down') { p.x = s.to.x; p.y = s.to.floor; p.vy = 0; p.vx = -dirOf(r) * 200; r.flowers.forEach((f, n) => { if (f.road && s.taken[n] && Math.abs(f.x - p.x) < 80) { this.tries[n] = 0; sound.playPot(1); } }); } else if (e === 'bumps') { sound.playLogKnock(this.easy); host.shake(0.12); }
      if (e === 'gives') { chord(7, 12, 16); this.flash = 1; this.ring0 = { x: r.flowers[i].x, y: headOf(r.flowers[i]).floor, t: 0 }; }
      if (e === 'deep') sound.playWhoosh();
      if (e === 'down' && r.quiet && s.to.x === r.quiet.x) p.vx = 0;
      if (e === 'heals') this.comes(i);
      if (e === 'shut') this.putBack(host);
    }, flick);
    // THE PICTURE LEADS HIM: while the flowers have him it goes on until the next head is in it (PieceHost.frame), and that head opens as he lands
    // (THE BEAT IS HEARD BEFORE IT COMES: a tap while he is still in the air, then his landing, then his flick)
    if (s.lift >= 0 && !s.sits && s.pad >= 0) { const left = flight(s) - s.liftT; if (left < HOME.rings * 0.5 && left + dt >= HOME.rings * 0.5) sound.playPot(0); }
    this.opens = s.lift >= 0 && s.sits ? Math.min(1, this.opens + dt * 6) : Math.max(0, this.opens - dt * 3);
    if (s.lift >= 0) {
      const q = this.looks(), b = this.box, x = Math.max(p.x - HOME.shows, Math.min(p.x + HOME.shows, q.x));
      b.x0 = Math.min(p.x, x) + 4; b.x1 = Math.max(p.x, x) - 4; b.y0 = Math.min(p.y - 70, q.floor - 20); b.y1 = s.pad < 0 && s.deep ? Math.max(p.y, q.floor) + 60 : Math.min(Math.max(p.y, q.floor), p.y + 140);
      host.frame(b);
    }
    // (each light that goes up to bed has its note)
    if (r.foot && s.phase === 'bed') { const n = (t: number) => Math.floor((t / bedOf(r)) * 7.5); if (n(s.bedT) !== n(s.bedT - dt) && n(s.bedT) < 6) sound.playRoadStep(TUNE[5 - n(s.bedT)]); }
    this.glows(dt); this.grounds(dt, p.x); this.walks(dt, host); this.flies(dt, p); this.looksAhead(dt, host);
    // (THE GREAT FLOWER HE WAKES ON looks as if it threw him, and so it does: a hop off it is a high soft one, towards home)
    const great = r.dark && s.phase === 'before' ? r.bed : s.phase === 'home' && !s.deep && s.lift < 0 ? r.quiet : undefined;
    if (great) { if (p.grounded) this.sprung = false; else if (!this.sprung && p.vy < -200 && Math.abs(p.x - great.x) < 90) { this.sprung = true; host.toss?.(GREAT.up, -dirOf(r) * GREAT.along); sound.playBounce(); chord(7, 12); } }
    // THE LOOK OVER THE WOOD: he sits still in the great flower, thumb off, and the picture goes on ahead along what he has saved, to the gate and back; once
    this.looking = Math.max(0, this.looking - 1);
    if (r.quiet && s.phase === 'home' && s.lift < 0 && !this.looked) {
      this.still = !on && p.grounded && Math.abs(p.vx) < 20 && Math.abs(p.x - r.quiet.x) < 90 ? this.still + dt : 0;
      if (this.still > LOOK.after) { this.looked = true; this.looking = 2; this.note('quiet', 0, p.x); host.travel?.({ path: [[r.door.x + dirOf(r) * 160, r.door.floor - 130]], go: LOOK.go, hold: 0.5, back: LOOK.back, runs: true }); }
    }
    // (he feels his way in the black)
    if (p.grounded && Math.abs(p.vx) > 120 && s.phase === 'home' && !s.inLight && s.awake <= 0) p.x -= Math.sign(p.vx) * HOME.feels * dt;
    // (he ran into somebody: held where he is, a hand's breadth back)
    if (s.held > 0) { p.vx = 0; if (s.over >= 0) { const q = r.asleep![s.over], side = Math.sign(p.x - q.x) || 1; p.x = q.x + side * (HOME.back_.w / 2 + 17); } if (s.held <= dt) s.held = 0; }
    if (s.phase === 'done') {
      if (this.at + 1 < this.rows.length) this.at++;
      else { if (this.after < BREATH && this.after + dt >= BREATH) { host.travel?.({ path: roadBack(r), go: r.quiet ? LOOK.home : 4.2, hold: 0.3, back: 0.8, runs: true }); } this.after += dt; }
    }
  }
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
    const v = host.view, p = host.player, q = this.looks(), d = -dirOf(this.row), ahead = Math.min(HOME.shows, Math.abs(q.x - p.x)), back = Math.max(56, Math.min(v.w * 0.34, v.w - ahead - 48)), x = d > 0 ? p.x - back : p.x + back - v.w;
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
      if (on) this.seeds.push({ n, x: x + ((n * 37) % 13) - 6, y: on.y, t: this.aloft || Number.isNaN(was) ? k * -0.09 : 0, big: [1, 0.75, 1.2, 0.85][((n % 4) + 4) % 4] });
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
  private note(what: HomeEvent | 'fell', i: number, x: number) { this.log.push({ t: this.run.t, what, i, x }); }
  /** so long already he has stood there, the old thumb still down (s) */
  private waits = 0;
  private putBack(host: PieceHost) { const b = backTo(this.row, this.run); host.setBack(b.x, b.floor); this.fresh.setBack(); }
  respawn() { this.runs[this.at] = newHome(this.row); }
  /** home, and a breath to look back at who is still awake */
  ends(): boolean { return this.runs.at(-1)!.phase === 'done' && this.after > BREATH + (this.rows[0].lamp ? GATE.opens + GATE.moth : 0.9); }

  draw(ctx: G, layer: PieceLayer, host: PieceHost) {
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
  private drawRoad(ctx: G, host: PieceHost) {
    this.sings(host);
    this.rows.forEach((r, k) => {
      const s = this.runs[k];
      // (he is home: as the picture goes back along the road, the ones he left lift their heads)
      const bye = (s.phase === 'done' || this.looking > 0) && k === this.rows.length - 1 ? this.lookAt(host) : NaN, up = (x: number) => (Number.isNaN(bye) ? 0 : Math.max(0, 1 - Math.abs(bye - x) / 170));
      for (const q of r.asleep ?? []) this.sleeper(ctx, q, host.t, s.over >= 0 && r.asleep![s.over] === q);
      const sat = s.lift >= 0 && s.sits ? r.flowers[s.lift].road![s.pad] : null;
      // (the tall ones of a road home that are nobody's own: shut on the way out, open on the way back if he left the low one before them)
      const next = s.lift >= 0 && s.sits ? aheadOf(r, s).to : null, wide = (x: number) => (next && next.x === x ? 1 + 0.3 * this.opens : 1) * (s.deep && s.lift >= 0 ? 0.35 + 0.65 * this.lit(k, x) : 1);
      const bent = (i: number, n: number): number => this.bent(k, i, n, host.player.x);
      r.flowers.forEach((p, i) => p.road?.forEach((q, n) => { if (q.of === undefined) this.flower(ctx, { x: q.x, floor: q.under, kind: 'old', up: q.under - q.floor }, s.taken[i] || !(s.phase === 'home' || s.phase === 'done'), bent(i, n), host.t + n, 1, sat === q ? bowOf(s, this.easy) : 0, up(q.x), 0, wide(q.x), true, q.twice); }));
      r.flowers.forEach((p, i) => { let own = 0; if (s.open >= 0) r.flowers[s.open].road!.forEach((q, n) => { if (q.of === i) own = bent(s.open, n); });
        this.flower(ctx, p, s.taken[i], own || (s.lift === i ? Math.max(0, 1 - s.liftT / 0.2) * (s.pad === 0 && !s.sits ? 1 : 0) : s.bows[i]), host.t + i, s.phase === 'home' ? Math.sign(host.player.x - p.x) || 1 : 1, sat && sat.of === i ? bowOf(s, this.easy) : 0, up(p.x), k === this.at ? this.leans[i] ?? 0 : 0, wide(p.x), own > 0, false, k === this.at ? this.nods[i] ?? 0 : 0, k === this.at ? this.tries[i] ?? 9 : 9, s.taken[i] && !p.cold); });
      this.trunk(ctx, r);
      if (r.quiet) this.great(ctx, r.quiet, host.t, s.phase === 'home' || s.phase === 'done' ? 1 : 0.35);
      for (const f of r.flowers) if (f.find) this.scratches(ctx, f.find.to);
      if (r.dark) this.great(ctx, r.bed, host.t);
      else if (!r.turns) this.tree(ctx, r, s, host.t);
      if (this.rows[0].lamp) { if (!k) this.gate(ctx, r.door, host.t); return; }
      ctx.fillStyle = '#3a3a42'; ctx.fillRect(r.door.x - 40, r.door.floor - 126, 80, 126);
      ctx.fillStyle = '#ffe9a8'; ctx.fillRect(r.door.x - 28, r.door.floor - 112, 56, 112);
    });
    // (a seedling comes up before his foot, opens, and folds again when he has gone by; he walks in front of it)
    for (const q of this.seeds) if (q.t > 0) {
      const u = this.wakes(q.t), h = 36 * q.big * Math.min(1, u * 1.2), x = q.x + Math.sin(q.t * 3 + q.x) * 2;
      ctx.globalAlpha = Math.min(1, u * 1.6);
      ctx.strokeStyle = '#8fae7c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.quadraticCurveTo(q.x + 4, q.y - h * 0.6, x, q.y - h); ctx.stroke();
      ctx.fillStyle = '#ffd873'; for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU - Math.PI / 2; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 5.5 * q.big * u, q.y - h + Math.sin(a) * 5.5 * q.big * u, 4.6 * q.big * u, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.arc(x, q.y - h, 3.6 * q.big, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    }
  }
  /** how far head n of flower i's road is bent down to him who was let down before it (0..1) */
  private bent(k: number, i: number, n: number, x: number): number { const q = this.rows[k].flowers[i].road![n]; return k === this.at && bends(this.run, i, n, q) ? Math.max(0, Math.min(1, 1.35 - Math.abs(x - q.x) / 190)) : 0; }
  /** the look back over the road: the middle of the picture */
  private lookAt(host: PieceHost): number { return host.view.x + host.view.w / 2; }
  /** somebody asleep on the road: a round back that breathes */
  private sleeper(ctx: G, p: { x: number; floor: number }, t: number, bumped: boolean) {
    const { w, h } = HOME.back_, b = Math.sin(t * 1.6 + p.x) * 2 + (bumped ? 6 : 0);
    ctx.fillStyle = '#6b6472'; ctx.beginPath(); ctx.ellipse(p.x, p.floor, w / 2, h + b, 0, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = '#857d8e'; ctx.beginPath(); ctx.ellipse(p.x - w * 0.34, p.floor - 8, 11, 9, 0, 0, TAU); ctx.fill();
  }
  /** `bow`: 0..1 down to his feet, before it throws him; `under`: how deep it is bowed under him who sits on it (px); `lifts`: 0..1 its head lifted after him */
  private flower(ctx: G, p: Flower, shut: boolean, bow: number, t: number, side: number, under: number, lifts: number, lean = 0, wide = 1, down = false, two = false, nod = 0, tries = 9, gone = false) {
    // (it grows beside the road and hangs its head over it)
    const h = headOf(p), tall = p.floor - h.floor, stands = 1 - bow, sway = Math.sin(t * 1.3 + lifts * 6) * (3 + lifts * 5), low = (p.road || down) && !shut, big = (p.kind === 'old' ? 1.5 : p.kind === 'high' ? 1.25 : 1) * (1 + lifts * 0.15) * wide;
    const deep = low ? p.floor - 12 : h.floor + (p.kind === 'old' ? 40 : 30), hx = h.x + lean + (under ? 0 : sway * stands) + (low ? 0 : side * bow * 20), hy = shut ? h.floor + 26 + (gone ? tall * 0.34 : 0) : deep + (h.floor - deep) * stands + under + (under ? 8 : 0) - lifts * 34, flat = low ? bow : under ? 1 : 0;
    // (it would have carried him: up a little, a breath of its light, and down again)
    const lift1 = shut && tries < TRIES ? Math.sin((tries / TRIES) * Math.PI) : 0;
    ctx.strokeStyle = shut ? '#4b4b55' : '#8fa07a'; ctx.lineWidth = p.kind === 'old' ? 9 : 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(p.x + 34, p.floor); ctx.bezierCurveTo(p.x + 50, p.floor - tall * 0.8, p.x + 46, Math.min(hy, h.floor) - 60 - lift1 * 34, hx, hy - lift1 * 34 - (under ? -6 : 12)); ctx.stroke();
    ctx.save(); ctx.translate(hx - lift1 * 6, hy - lift1 * 34); ctx.rotate(shut ? 0.5 - lift1 * 0.5 + Math.sin(nod * 11) * 0.7 * nod : low || under ? 0 : side * bow * 0.5); ctx.scale(big * (1 + 0.5 * flat), big * (1 - 0.35 * flat));
    // (the head that throws him twice is a double one)
    if (two && !shut) { ctx.fillStyle = '#e8a94a'; for (let k = 0; k < 6; k++) { const a = ((k + 0.5) / 6) * TAU; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 19, Math.sin(a) * 19, 12, 9, a, 0, TAU); ctx.fill(); } }
    ctx.fillStyle = shut ? (p.cold ? '#8fa3d8' : '#44444e') : '#ffd873';
    if (shut) { ctx.beginPath(); ctx.ellipse(0, 0, p.cold ? 15 : 9, p.cold ? 22 : 17, 0, 0, TAU); ctx.fill(); } else for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 13, Math.sin(a) * 13, 11, 8, a, 0, TAU); ctx.fill(); }
    if (!shut) { ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  /** THE END OF THE ROAD: a trunk as wide as a wall, up out of the picture, its roots over the road's end */
  private trunk(ctx: G, r: HomeRow) {
    const d = dirOf(r), o = r.foot ?? r.bed, x = o.x + d * 60, f = o.floor, tall = r.foot ? r.foot.floor - r.bed.floor + 420 : 760;
    ctx.fillStyle = '#6d655c'; ctx.fillRect(Math.min(x, x + d * 200), f - tall, 200, tall);
    ctx.beginPath(); ctx.moveTo(x, f - 90); ctx.quadraticCurveTo(x - d * 8, f - 14, x - d * 34, f); ctx.lineTo(x + d * 20, f); ctx.lineTo(x + d * 20, f - 90); ctx.fill();
    ctx.strokeStyle = '#4c463f'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (let k = 0; k < 5; k++) { const q = x + d * (18 + k * 40); ctx.beginPath(); ctx.moveTo(q, f - 14 - (k % 2) * 40); ctx.bezierCurveTo(q + 9, f - 220, q - 9, f - 420, q + 5, f - tall + 20); ctx.stroke(); }
  }
  /** the great flower of the quiet place, open and as broad as he is, low on the bough */
  private great(ctx: G, { x, floor }: Place, t: number, open = 1) {
    ctx.save(); ctx.translate(x, floor - 10); ctx.scale(open < 1 ? 0.45 : 1, open < 1 ? 0.5 : 0.42);
    for (const [n, q, c] of [[9, 62, '#e8a94a'], [8, 44, '#ffd873']] as const) { ctx.fillStyle = c; for (let k = 0; k < n; k++) { const a = (k / n) * TAU + Math.sin(t * 0.8) * 0.03; ctx.beginPath(); ctx.ellipse(Math.cos(a) * q, Math.sin(a) * q, 30, 19, a, 0, TAU); ctx.fill(); } }
    ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fill(); ctx.restore();
  }
  /** THE GATE OF THE WHOLE LEVEL: shut and black behind its bars, till he is home; its lamp, and Flicker on it */
  private gate(ctx: G, { x, floor }: Place, t: number) {
    const open = Math.max(0, Math.min(1, (this.after - BREATH - 0.05) / GATE.opens));
    ctx.fillStyle = '#3a3a42'; ctx.fillRect(x - 58, floor - 170, 116, 170);
    ctx.fillStyle = '#0c0d16'; ctx.fillRect(x - 44, floor - 154, 88, 154);
    if (open > 0) { ctx.globalAlpha = open; ctx.fillStyle = '#ffe9a8'; ctx.fillRect(x - 44, floor - 154, 88, 154); ctx.globalAlpha = 1; }
    ctx.fillStyle = '#5d5d68'; for (let k = 0; k < 5; k++) ctx.fillRect(x - 42 + k * 18, floor - 154, 6, 154 * (1 - open));
    const f = this.fly; if (Number.isNaN(f.x)) return;
    const fx = f.x + Math.sin(t * 1.7) * 4, fy = f.y + Math.sin(t * 2.6) * 5 - open * 60, w = 7 + Math.sin(t * (f.moves ? 40 : 6)) * 3;
    ctx.fillStyle = 'rgba(210, 220, 255, 0.75)'; ctx.beginPath(); ctx.ellipse(fx - 7, fy - 5, w, 4, 0.6, 0, TAU); ctx.ellipse(fx + 7, fy - 5, w, 4, -0.6, 0, TAU); ctx.fill();
    this.dot(ctx, fx, fy, 7, 1);
    // (the first moth goes by, in the light of the gate)
    const m = (this.after - BREATH - GATE.opens) / GATE.moth;
    if (m > 0) { const mx = x - 260 + 560 * m, my = floor - 150 - Math.sin(m * 9) * 26, f = 6 + Math.abs(Math.sin(t * 16)) * 12; ctx.fillStyle = '#cfc6e8'; ctx.beginPath(); ctx.ellipse(mx - 7, my, f * 0.6, 12, 0.5, 0, TAU); ctx.ellipse(mx + 7, my, f * 0.6, 12, -0.5, 0, TAU); ctx.fill(); }
  }
  /** THE FIND: three small scratches in the bark, a bird's foot (somebody was here before him) */
  private scratches(ctx: G, q: Place) { ctx.strokeStyle = '#e9d7a4'; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (const a of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(q.x - 34, q.floor + 38); ctx.lineTo(q.x - 34 + Math.sin(a) * 26, q.floor + 38 - Math.cos(a) * 26); ctx.stroke(); } }
  private tree(ctx: G, r: HomeRow, s: HomeRun, t: number) {
    // (its trunk is the end of the road: he cannot run past it)
    const { x, floor } = r.bed, cx = x + dirOf(r) * 80, high = r.foot ? 210 : 350; // (up in the crown, sideways too, they go to bed in the picture)
    ctx.fillStyle = '#4d4d57';
    ctx.beginPath(); ctx.arc(cx, floor - high, 120, 0, TAU); ctx.fill();
    const up = s.phase === 'home' || s.phase === 'done' ? 1 : s.phase === 'bed' ? s.bedT / bedOf(r) : 0;
    if (up > 0) for (let k = 0; k < HOME.lights - 1 - s.given.length - s.healed.length - (s.firstTo >= 0 ? 1 : 0); k++) {
      // (six of the seven: the last one sleeps on in the jar, dark, until 8-9)
      const u = Math.max(0, Math.min(1, r.foot ? up * 2.4 - k * 0.26 : up * 1.7 - k * 0.1)), e = u * u * (3 - 2 * u), a = (k / (HOME.lights - 1)) * TAU, tx = cx + Math.cos(a) * 66, ty = floor - high + Math.sin(a) * 60;
      this.dot(ctx, x + (tx - x) * e + Math.sin(u * 9 + k) * 18 * (1 - e), floor - 50 + (ty - floor + 50) * e, 5 + Math.sin(t * 2 + k), 1);
    }
  }
  private dot(ctx: G, x: number, y: number, r: number, a: number) {
    ctx.globalAlpha = a * 0.3; ctx.fillStyle = '#ffd873'; ctx.beginPath(); ctx.arc(x, y, r * 2.4, 0, TAU); ctx.fill();
    ctx.globalAlpha = a; ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
  }
  /** put back with a thumb still pushing he stands till a fresh one moves him (freshThumb.ts) */
  private readonly fresh: FreshThumb;
  holdsHim(): boolean { return this.fresh.holds(); }
  /** how far his own light reaches now (px) */
  ring(p: { y: number }): number {
    const r = this.row, s = this.run, shut = Number.isNaN(s.shutT) ? 0 : s.shutT / HOME.shuts;
    if (s.phase === 'before' || s.phase === 'done') return 330;
    if (s.phase === 'bed') return 330 - 150 * (s.bedT / bedOf(r));
    if (s.lift >= 0) return s.deep ? Math.max(62, 330 * (1 - s.deepT / 1.4)) : 330;
    if (s.phase === 'out') return (s.awake > 0 ? 100 + 32 * (s.awake - Math.min(1, s.nod / 0.7) * 0.4) + this.flash * 40 : 44 + 56 * s.breath) * (1 - shut * 0.7);
    const jar = s.awake > 0 ? 100 + 32 * (s.awake - Math.min(1, s.nod / 0.7) * 0.4) + this.flash * 40 : 0;
    return Math.max(jar, 56 + 120 * s.breath) * (1 - shut * 0.8);
  }
  /** AFTER A SECOND OF IT DOT IS BESIDE HIM and says it: herself and her words, no hand, no ring, no arrow (Matt, 10-26 and 10-29). She is gone the moment a fresh thumb comes. (In the finished level the
   *  house's own Dot says it, PieceHost.say) */
  private dotSays(ctx: G, host: PieceHost) {
    if (this.waits < 1) return;
    const v = host.view, p = host.player, wide = v.w > v.h, u = Math.min(1, (this.waits - 1) / 0.45), e = u * u * (3 - 2 * u), side = p.x < v.x + v.w / 2 ? 1 : -1, size = wide ? 23 : 16;
    const x = p.x + side * (62 + 90 * (1 - e)), y = p.y - 82 - 70 * (1 - e) + Math.sin(host.t * 3) * 4;
    ctx.save(); ctx.globalAlpha = Math.min(1, u * 2);
    if (!drawDotFrame(ctx, flyFrame(host.t), x, y, 0.6, -side as 1 | -1)) { ctx.fillStyle = '#10b981'; ctx.beginPath(); ctx.arc(x, y, 11, 0, TAU); ctx.fill(); }
    ctx.globalAlpha = Math.max(0, Math.min(1, (this.waits - 1.35) * 5));
    ctx.font = `600 ${size}px 'Outfit', sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = ctx.measureText(LIFT).width + size * 1.8, h = size * 2.3, cx = Math.max(v.x + w / 2 + 12, Math.min(v.x + v.w - w / 2 - 12, p.x)), cy = Math.max(v.y + h / 2 + 12, p.y - 172);
    ctx.fillStyle = '#fffbe8'; ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - h / 2, w, h, size * 0.7); ctx.fill(); ctx.fillStyle = '#26262b'; ctx.fillText(LIFT, cx, cy + 1); ctx.restore();
  }
  private drawDark(ctx: G, host: PieceHost) {
    const v = host.view, p = host.player, r = this.row, s = this.run, W = Math.ceil(v.w) + 4, H = Math.ceil(v.h) + 4, x0 = v.x - 2, y0 = v.y - 2;
    if (typeof document === 'undefined') return;
    const c = (this.cover ??= document.createElement('canvas'));
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const g = c.getContext('2d');
    if (!g) return;
    const night = r.dark ? (s.phase === 'before' ? 0.85 : s.phase === 'done' ? 0.5 : 0.93) : s.phase === 'before' ? 0.55 : s.phase === 'done' ? 0.5 : 0.9 + (Number.isNaN(s.shutT) ? 0 : 0.1 * (s.shutT / HOME.shuts));
    g.globalCompositeOperation = 'copy'; g.fillStyle = `rgba(10, 12, 30, ${night})`; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'destination-out';
    const hole = (x: number, y: number, rad: number, a: number) => {
      if (x + rad < x0 || x - rad > x0 + W || y + rad < y0 || y - rad > y0 + H || rad <= 0) return;
      const q = g.createRadialGradient(x - x0, y - y0, rad * 0.35, x - x0, y - y0, rad);
      q.addColorStop(0, `rgba(0,0,0,${a})`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - x0 - rad, y - y0 - rad, rad * 2, rad * 2);
    };
    hole(p.x, p.y - 36, this.ring(p), 1);
    this.rows.forEach((row, k) => {
      const q = this.runs[k];
      row.flowers.forEach((f, i) => { const g1 = this.lit(k, f.x); if (!q.taken[i]) { hole(f.x, f.floor - (f.kind === 'old' ? 130 : 60), (f.kind === 'old' ? HOME.oldPool : HOME.pool) + 40, 0.92 * g1 * (q.deep && this.run.lift >= 0 ? 0.35 : 1)); if (f.kind !== 'low') hole(f.x + (k === this.at ? this.leans[i] ?? 0 : 0), headOf(f).floor, 100, 0.92 * g1); if (q.phase === 'home' || q.phase === 'done') (f.road ?? []).forEach((w, n) => { const u = this.bent(k, i, n, p.x); if (w.of === undefined || u > 0) hole(w.x, w.floor + (w.under - 14 - w.floor) * u, 100 + 60 * u, 0.92 * this.lit(k, w.x)); }); } });
      hole(row.door.x, row.door.floor - 60, HOME.pool + 40, 0.95);
      // (the trunk is seen from afar, and all the way up)
      if (!row.dark) for (const y of row.foot ? [90, 300, 510, 720, 930, 1140, 1350] : [90, 300, 510]) hole((row.foot ?? row.bed).x + dirOf(row) * 130, (row.foot ?? row.bed).floor - y, 210, 0.85);
      if (row.leads && !Number.isNaN(this.fly.x)) hole(this.fly.x, this.fly.y + 40, 250, 0.95);
      if (row.turns) return;
      if (row.quiet) hole(row.quiet.x, row.quiet.floor - 50, 240, 0.95 * (q.phase === 'home' ? (q.deep ? Math.max(0.35, 1 - q.deepT / 3) : 1) : 0.3));
      for (const f of row.flowers) if (f.find && q.phase === 'home') hole(f.find.to.x, f.find.to.floor, 150, 0.8);
      if (row.dark) { hole(row.bed.x, row.bed.floor - 50, 240, 0.95 * (q.phase === 'before' ? 1 : Math.max(0.35, 1 - q.t / 3))); return; }
      if (q.phase === 'home' || q.phase === 'bed' || q.phase === 'done') hole(row.bed.x + dirOf(row) * 30, row.bed.floor - 160, 330, 0.95); else hole(row.bed.x + dirOf(row) * 80, row.bed.floor - 340, 150, 0.45);
    });
    // (a cold one is seen, shut, in his own light and a little of its own)
    if (s.phase === 'out') r.flowers.forEach((f, i) => { if (f.cold && s.taken[i]) hole(f.x, headOf(f).floor + 40, 230, 0.9); });
    for (const q of this.seeds) if (q.t > 0) hole(q.x, q.y - 26 * q.big, 105 * q.big, this.wakes(q.t));
    const gr = this.ground;
    if (gr.k > 0) { hole(gr.x, gr.floor - 20, 210, gr.k); hole(gr.x, gr.floor + 10, 150, gr.k); }
    ctx.drawImage(c, x0, y0);
    // (the brightest thing in the picture at that moment: the bough under him, warm, end to end)
    if (gr.k > 0) for (const q of host.platforms) if (!q.broken && q.type === 'solid' && Math.abs(q.y - gr.floor) < 4 && gr.x >= q.x && gr.x <= q.x + q.width) {
      const a = Math.max(q.x, gr.x - 190), b = Math.min(q.x + q.width, gr.x + 190), l = ctx.createLinearGradient(0, q.y - 46, 0, q.y + 40);
      l.addColorStop(0, 'rgba(255, 226, 150, 0)'); l.addColorStop(0.53, `rgba(255, 226, 150, ${0.42 * gr.k})`); l.addColorStop(1, 'rgba(255, 226, 150, 0)');
      ctx.fillStyle = l; ctx.fillRect(a, q.y - 46, b - a, 86); ctx.fillStyle = `rgba(255, 240, 196, ${0.95 * gr.k})`; ctx.fillRect(a, q.y, b - a, 6);
    }
    // (and its shut head glows pale blue, in and out, like something breathing in its sleep)
    if (s.phase === 'out') r.flowers.forEach((f, i) => { if (!f.cold || !s.taken[i]) return; const y = headOf(f).floor + 28, q = ctx.createRadialGradient(f.x, y, 6, f.x, y, 90), a = 0.4 + 0.2 * Math.sin(host.t * 2.4); q.addColorStop(0, `rgba(150, 180, 255, ${a})`); q.addColorStop(1, 'rgba(150, 180, 255, 0)'); ctx.fillStyle = q; ctx.fillRect(f.x - 90, y - 90, 180, 180); });
    // EVERY LANDING KEEPS A RIM OF LIGHT: the top edge of the ground, and its ends brighter, whatever the dark does
    for (const q of host.platforms) {
      if (q.broken || q.type !== 'solid' || q.x > x0 + W || q.x + q.width < x0) continue;
      // (home, what he left lights the way; where he took it all the rims are only just there, and come up as he comes near)
      const mid = Math.max(q.x, Math.min(q.x + q.width, p.x)), lit = s.phase !== 'home' || r.flowers.some((f, i) => !s.taken[i] && f.x > q.x - 260 && f.x < q.x + q.width + 260);
      ctx.globalAlpha = lit ? 1 : 0.32 + 0.68 * Math.max(0, 1 - Math.abs(mid - p.x) / 260);
      ctx.fillStyle = 'rgba(150, 165, 220, 0.30)'; ctx.fillRect(q.x, q.y, q.width, 3);
      ctx.fillStyle = 'rgba(190, 205, 255, 0.75)'; 
      // (where the next piece of ground goes on level, there is no edge and no bright end)
      const on = (x: number) => host.platforms.some((w) => w !== q && w.type === 'solid' && Math.abs(w.y - q.y) < 2 && w.x <= x + 2 && w.x + w.width >= x - 2);
      if (!on(q.x)) ctx.fillRect(q.x, q.y, 26, 4);
      if (!on(q.x + q.width)) ctx.fillRect(q.x + q.width - 26, q.y, 26, 4);
    }
    ctx.globalAlpha = 1;
    // (and the head he goes to next glows, from the moment he lands)
    if (s.lift >= 0 && this.opens > 0 && s.sits) { const a = aheadOf(r, s); if (a.n >= 0) { const q = ctx.createRadialGradient(a.to.x, a.to.floor, 10, a.to.x, a.to.floor, 95); q.addColorStop(0, `rgba(255, 222, 130, ${0.6 * this.opens})`); q.addColorStop(1, 'rgba(255, 222, 130, 0)'); ctx.fillStyle = q; ctx.fillRect(a.to.x - 95, a.to.floor - 95, 190, 190); } }
    // (and seen: a ring closes on the head while he is still in the air, and is shut as he lands)
    if (s.lift >= 0 && !s.sits && s.pad >= 0) { const u = (flight(s) - s.liftT) / HOME.rings; if (u < 1) { ctx.globalAlpha = 0.9 * (1 - u * 0.7); ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3 + 3 * (1 - u); ctx.beginPath(); ctx.ellipse(s.to.x, s.to.floor + 6, 30 + 80 * u, 22 + 66 * u, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; } }
    this.row.flowers.forEach((f, i) => { const t = this.tries[i] ?? 9; if (s.taken[i] && t < TRIES) { const u = Math.sin((t / TRIES) * Math.PI), y = headOf(f).floor + 26 - u * 34, q = ctx.createRadialGradient(f.x, y, 4, f.x, y, 70); q.addColorStop(0, `rgba(255, 222, 130, ${0.45 * u})`); q.addColorStop(1, 'rgba(255, 222, 130, 0)'); ctx.fillStyle = q; ctx.fillRect(f.x - 70, y - 70, 140, 140); } });
    // (the beat: a ring goes out from the head he lands on)
    if (this.ring0.t < 0.45) { const u = this.ring0.t / 0.45; ctx.globalAlpha = 0.8 * (1 - u); ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 5 * (1 - u) + 1; ctx.beginPath(); ctx.ellipse(this.ring0.x, this.ring0.y + 10, 26 + 60 * u, 12 + 26 * u, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
    // the jar on his arm, its lights counted: awake they float, asleep they lie on its floor
    // (small and round, at his hip; the lights fly about in it, and lie on its bottom asleep)
    // (at the tree, empty, it lifts off his hip and tugs the way he came, again and again, until he goes)
    const tug = s.phase === 'home' && !s.lifts && Math.abs(p.x - r.bed.x) < 150 ? 1 - Math.abs(p.x - r.bed.x) / 150 : 0, pull = tug * (0.55 + 0.45 * Math.sin(host.t * 5));
    const jx = p.x - (p.facing || 1) * 17 * (1 - tug) - dirOf(r) * 44 * pull - dirOf(r) * 8 * tug, jy = p.y - 24 - 26 * tug;
    // (AT THE DEAD END, the moment he is to turn: all his lights at once strain out of the jar towards home)
    const since = r.turns && s.phase === 'home' ? this.fly.turned : NaN, pulls = since < 5 ? -dirOf(r) * Math.min(1, since * 4) * Math.min(1, 5 - since) * (0.8 + 0.2 * Math.sin(host.t * 9)) : 0;
    if (s.phase !== 'before' || this.at > 0) {
      ctx.fillStyle = s.awake && s.phase !== 'bed' ? 'rgba(255, 226, 140, 0.22)' : 'rgba(200, 215, 255, 0.12)'; ctx.strokeStyle = 'rgba(220, 230, 255, 0.8)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(jx, jy, 11, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(jx - 5, jy - 12); ctx.lineTo(jx + 5, jy - 12); ctx.stroke();
      if (!r.turns && (s.phase === 'bed' || s.phase === 'home' || s.phase === 'done')) { ctx.fillStyle = '#8a8570'; ctx.beginPath(); ctx.arc(jx, jy + 7, 2, 0, TAU); ctx.fill(); } else if (s.phase === 'out' || (r.turns && s.phase === 'home')) for (let k = 0; k < HOME.lights - s.given.length; k++) { if (k < s.awake) this.dot(ctx, jx + pulls * (8 + k * 7) + Math.sin(host.t * 2.3 + k * 1.9) * 6, jy - 2 + Math.cos(host.t * 1.9 + k * 2.6) * 5, 1.9, 1); else { ctx.fillStyle = '#8a8570'; ctx.beginPath(); ctx.arc(jx - 6 + (k % 7) * 2, jy + 8, 1.5, 0, TAU); ctx.fill(); } }
    }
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
    // (and who sleeps there keeps his own thin line)
    ctx.strokeStyle = 'rgba(170, 180, 230, 0.6)'; ctx.lineWidth = 2;
    for (const q of r.asleep ?? []) if (q.x > x0 - 40 && q.x < x0 + W + 40) { ctx.beginPath(); ctx.ellipse(q.x, q.floor, HOME.back_.w / 2, HOME.back_.h, 0, Math.PI, TAU); ctx.stroke(); }
    // (and the gate glows behind the wood from there on, till it is in the picture)
    if (r.turns && r.lamp && s.phase === 'home') {
      const w = -dirOf(r), ex = w < 0 ? x0 : x0 + W, off = (ex - r.door.x) * -w;
      if (off > 0) { const k = 0.42 * Math.min(1, this.fly.turned / 0.8) * Math.min(1, off / 200), ey = r.door.floor - 150, R = Math.min(W * 0.62, 330), q = ctx.createRadialGradient(ex, ey, 10, ex, ey, R); q.addColorStop(0, `rgba(255, 214, 120, ${k})`); q.addColorStop(1, 'rgba(255, 214, 120, 0)'); ctx.fillStyle = q; ctx.fillRect(ex - R, ey - R, R * 2, R * 2); }
    }
    // the next light, out of the picture: a warm breath on that edge, stronger as it comes nearer
    const n = nextLight(r, s, p.x);
    if (n && s.phase !== 'before' && s.phase !== 'bed' && s.phase !== 'done') {
      const right = n.x > x0 + W, left = n.x < x0;
      if (right || left) {
        const far = right ? n.x - (x0 + W) : x0 - n.x, k = Math.max(0, 1 - far / HOME.gleam), ex = right ? x0 + W : x0, ey = Math.max(y0 + 120, Math.min(y0 + H - 120, n.floor - 90)), q = ctx.createRadialGradient(ex, ey, 4, ex, ey, 90);
        q.addColorStop(0, `rgba(255, 216, 115, ${0.75 * k})`); q.addColorStop(1, 'rgba(255, 216, 115, 0)'); ctx.fillStyle = q; ctx.fillRect(ex - 90, ey - 90, 180, 180);
      }
    }
    this.dotSays(ctx, host);
  }
}
export const HOME_FLOWERS_PIECE: PieceKind = { id: 'homeFlowers', start: (stage, host) => (stage.homeFlowers?.length ? new HomeFlowersPiece(stage, host) : null) };
