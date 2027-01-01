/**
 * pieces/flipPiece — THE CRUST running on a stage (flipStep.ts has the rule; direct/lay.ts Beat.flips lays its walls, from the bottom up; ENG-W5H). At the first wall's foot his thumb is the
 * wall's (thumbs.ts) and stays so to the end: one flick, one step. A wall all black: the step he stands on lifts him, the next wall comes up round it, and the lava with it. The last one is a step
 * short. Between walls there may be a ROAD of plates (plateRoad.ts): the whole wall sets him down on it and he has his thumb again, till he steps on the black step that lifts him to the next. It moves him, keeps the wall in view, and draws the steps, the boulder and the lava: flat shapes, a NAMED STAND-IN for paint. Red is told by shape and movement too: it bulges, sags,
 * drips and ticks; black is flat, square and still. The boulder looks and leans the way it would leap; cold, its
 * eyes are shut. The lava lizard is painted (w6to10/creatures/lavalizard-anim: awake, and going to sleep).
 */
import type { FocusBox, PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Platform } from '../types.ts';
import { GIANT_FRAME } from '../bossCamera.ts';
import { farView } from '../farView.ts';
import { PLATE, PlateRoad } from '../plateRoad.ts';
import { sound } from '../audio.ts';
import { vibrate } from '../haptics.ts';
import { trackAtlas } from '../atlasLoader.ts';
import { inCrust, paintBoulder, paintDrop, paintHaze95, paintLava95, paintLedge, paintLift, paintNub, paintPost, paintStep95, paintTurn, paintTwo, wearCrust } from '../crustPaint.ts';
import { drawHeroNo, loadHeroNo } from '../heroNo.ts';
import { flipNext, BOULDER, FLIP, FlickPair, FlickThumb, FlipStep, FlipWall, sagOf, warned, FOOT, LIZARD, OUT, type BoulderRun, type FlipPlace, type FlipRow, type FlipSay, type LizardRun, SLANT, STUCK } from '../flipStep.ts';

export const RISE = {
  /** the lift to the next wall (s), and a step of it comes up in so long, so long after the one before, from so deep (px) */
  lift: 1.15, each: 0.32, apart: 0.055, deep: 130,
  /** the next wall's lowest step stands this far over the last one's highest (px); the lava stays this far under a wall's lowest */
  clear: 205,
  /** the end (s): the boulder he came up by wakes, comes after him one last time, up onto the ledge, so far to the side (px), and goes to sleep beside him; he steps back so far (px) */
  wakes: 0.5, comes: 0.95, lands: 1.4, sleeps: 1.9, /* (then the two of them have 2.5 s for themselves; the lead, 12-29) */ beside: 40, back: 24,
  /** ... then the lava goes down, and the whole way he came is there, black */
  opens: 4.4, look: 7.5, /** ... the taller the way, the longer it takes: so fast it goes down at the most (px/s), and then the picture stands (s) */ down: 1150, stands: 1.6, /** ... sideways it may stand up to here (css px): between the hearts and the progress card, under neither */ brow: 14, /** sideways the view moves in for one wall, this far at most (times the usual); so much air over a wall's top step (px), upright and sideways (there the room the frame leaves over it holds his head) */
  close: 0.62, air: 84, airWide: 81, /** ... and it stands in the middle, under the progress card (it reaches 68 css px down), not under the corners' hearts */ band: 72, /** ... the same card, as a share of the view's height, sideways and upright */ card: 0.18, cardUp: 0.155, /** upright: the wall's lowest step (and 44 px) so far down the picture: the lava's line stands at about four fifths of it (the lead, 12-29); and in the last picture the foot of it all */ foot: 0.76, ends: 0.78, endsWide: 0.88,
} as const;
const moved = (r: FlipRow, x: number, y: number): FlipRow => ({ ...r, steps: r.steps.map((q) => ({ x: q.x + x, y: q.y + y })), foot: { x: r.foot.x + x, y: r.foot.y + y }, bed: r.bed + y, ...(r.out ? { out: { x: r.out.x + x, y: r.out.y + y } } : {}), ...(r.show ? { show: { x: r.show.x + x, y: r.show.y + y } } : {}) });
const ease = (u: number) => u * u * (3 - 2 * u);

export class FlipPiece implements StagePiece {
  readonly kind = 'flip';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  /** the walls that have come up so far, each where it stands */
  readonly walls: FlipWall[] = [];
  readonly thumb: FlickThumb;
  private readonly pair: FlickPair;
  /** the wall he is at, and whether his thumb is its now */
  k = 0;
  on = false;
  private away = false;
  /** since each wall began to come up (s) */
  private readonly up: number[] = [];
  /** he is on his way up to the next wall: from where, how far, since when, on which step of the last */
  private lift: { x0: number; x1: number; y0: number; y1: number; t: number; i: number; /** the lava's top: from, to */ l0: number; l1: number; /** he is set down on the road to the next wall */ road?: true; /** he comes from it */ from?: true } | null = null;
  /** the road to each wall that has one; its plates among the stage's platforms */
  readonly roads: Array<PlateRoad | null>;
  private tiles: Array<Array<Platform | undefined>> = [];
  /** the black step that waits at a road's end, for the picture */
  private readonly stone = new FlipStep(false);
  /** the lava has had him: he goes back at the next step */
  private fell = false;
  /** the lava's top */
  lava: number;
  private hurt = false;
  /** what Dot says now */
  dot: string | null = null;
  /** the end, since when (s); NaN: not yet */
  over = NaN;
  /** a word for the tests and the toy: what happened, when, in which wall, where he was */
  readonly log: Array<{ t: number; wall: number; what: FlipSay; at: number }> = [];
  private readonly box: FocusBox = { x0: 0, x1: 0, y0: 0, y1: 0 };

  constructor(readonly rows: readonly FlipRow[], private readonly easy: boolean) {
    this.walls.push(new FlipWall(rows[0], easy)); this.up.push(9);
    this.lava = rows[0].road?.lava ?? rows[0].bed + 260;
    this.roads = rows.map((r) => (r.road ? new PlateRoad(r.road, easy) : null));
    this.pair = new FlickPair((x, y) => this.wall.torn(x, y), (x, y) => { if (!this.lift && Number.isNaN(this.over)) this.wall.flick(x, y); });
    this.thumb = new FlickThumb((x, y) => this.pair.hear(x, y));
  }
  get wall(): FlipWall { return this.walls[this.k]; }
  /** the road he is on: that to the first wall till he is at it, then one that has set him down */
  private get road(): PlateRoad | null { return this.on ? null : this.roads[this.walk ? this.k + 1 : this.k]; }
  /** the wall he is at is done, and he is on the road to the next */
  walk = false;
  private take(host: PieceHost) { this.on = true; this.pair.reset(); host.thumbs?.(this.thumb); const w = this.wall; w.toFoot(); if (w.at === FOOT) w.x = host.player.x; /* (he walks the last of it himself) */ w.facing = host.player.facing < 0 ? -1 : 1; }
  private give(host: PieceHost) { this.on = false; this.away = true; host.thumbs?.(null); }

  step(dt: number, host: PieceHost) {
    const p = host.player; this.press *= 1 - Math.min(1, dt * 14);
    this.up.forEach((t, i) => { this.up[i] = t + dt; });
    // (a wall he has left behind has come to rest: its picture's clocks run on)
    this.walls.forEach((w, i) => { if (i < this.k || !Number.isNaN(this.over)) for (const q of w.steps) q.since += dt; });
    // (the lizard of a wall he has left goes home by itself)
    this.walls.forEach((w, i) => { if (i !== this.k || this.walk || this.lift || !Number.isNaN(this.over)) w.stepLizard(dt); });
    if (!this.on) {
      if (this.goes(dt, host)) return;
      if (this.walk) return;
      const f = this.wall.place(this.wall.row.start ?? FOOT), by = Math.abs(p.x - f.x);
      if (by > FLIP.off) this.away = false;
      if (!this.away && p.grounded && by < FLIP.near && Math.abs(p.y - f.y) < 6) this.take(host); else return;
    }
    if (!Number.isNaN(this.over)) { this.end(dt, host); return; }
    if (this.lift) { this.rise(dt, host); return; }
    const w = this.wall;
    this.pair.step(dt);
    w.step(w.waiting ? dt * BOULDER.brisk.by : dt);
    if (w.still !== this.stood) { this.stood = w.still; this.press = w.still ? 1 : -0.6; }
    const says = w.says.splice(0);
    for (const s of says) { this.log.push({ t: host.t, wall: this.k, what: s, at: w.at }); this.say(s, host); }
    if (w.row.slant && w.downFor > SLANT.first) this.aids(host, 'flips:slant', w.row.slant);
    if (w.row.slant && w.downFor > SLANT.again && !this.helped.has(`must:${this.k}`)) { this.helped.add(`must:${this.k}`); host.say?.(w.row.slant); }
    if (w.row.costs && w.still && !w.whole) this.aids(host, 'flips:costs', w.row.costs);
    if (w.hung > BOULDER.word && w.row.hung) this.aids(host, 'flips:hung', w.row.hung);
    const tell = w.row.tell;
    if (!tell || w.tries < tell.after || (w.knows && !tell.still) || w.whole) this.dot = null; else if (!this.dot) { this.dot = tell.say; this.aids(host, tell.still ? 'flips:lead' : 'flips:back', tell.say); }
    this.again(dt, says, host);
    const N = w.nope, n = N && w.still ? this.tries(N) : null; this.no = N && n && N.t >= FLIP.nope.tries ? { u: (N.t - FLIP.nope.tries) / FLIP.nope.shakes, f: N.f } : null;
    if (n) this.put(host, w.x + n.x, w.y - n.y, n.y === 0, 0, n.y ? -120 : 0); else this.put(host, w.x, w.y + (w.still && w.at >= 0 && !w.whole ? sagOf(w.steps[w.at], w.hold) : 0), w.still, w.hop ? (w.hop.x1 - w.hop.x0) / w.hop.T : 0, w.fall ? w.fall.v : w.hop ? (w.hop.t < w.hop.T / 2 ? -200 : 200) : 0);
    if (says.includes('off')) { this.give(host); p.vx = w.facing * 200; return; }
    if (w.at === OUT && w.still) { this.over = 0; host.show(); return; }
    if (w.whole && w.still) this.next(host);
    this.frame(host, w.row);
  }
  /** on a road, on his own feet. True: he has just stepped on the lift at its end */
  private goes(dt: number, host: PieceHost): boolean {
    const r = this.road, p = host.player, k = this.walk ? this.k + 1 : this.k;
    if (!r) return false;
    if (!this.tiles[k]?.every((q) => q && host.platforms.includes(q))) this.tiles[k] = (r.row.ids ?? []).map((id) => host.platforms.find((q) => q.id === id));
    const tiles = this.tiles[k];
    if (this.fell) { this.fell = false; r.took = null; const b = r.back(tiles); host.setBack(b.x, b.y, 'loss', !this.easy && !r.row.free); return false; }
    this.stone.since += dt;
    if (r.step(dt, p, host.standingOnId, tiles, host.platforms)) { this.fell = true; if (!r.took) { p.y = Math.min(p.y, r.row.lava); p.vy = 0; } /* (he lies ON the lava that took him, not under it, out of sight) */ if (!this.easy && !r.row.free) this.hurt = true; host.shake(0.25); }
    // (thrown up off its back he has his second jump again, as off any back he lands on)
    if (r.thrown) { host.toss?.(PLATE.throws, host.steer ? undefined : 0 /* (no thumb pushes him: he goes straight up, and comes down where he was; SCOUT-W7 drifted into the lava) */); p.jumpsLeft = Math.max(1, p.jumpsLeft); }
    // (the boulder on his road is in the picture with him: an upright phone shows little more than one plate ahead)
    if (r.it && r.it.phase !== 'away' && Math.abs(r.it.x - p.x) < 620) {
      const b = this.box, wide = host.view.w > host.view.h; b.close = b.band = b.foot = undefined; b.wide = undefined;
      // (and the plate he hops to next: it lay outside, and he stood at the picture's edge. DIRECT-62, 12-30)
      const next = r.ahead(p.x), nx = next === null ? p.x : next.x;
      b.x0 = Math.min(p.x, r.it.x, nx) - 62; b.x1 = Math.max(p.x, r.it.x, nx) + 62; b.y0 = Math.min(p.y, r.row.plates[r.it.at].y) - (wide ? 150 : 260); b.y1 = Math.max(p.y, r.row.plates[r.it.at].y) + 60; host.frame(b); host.focus(b);
    }
    for (const s of r.says.splice(0)) if (s !== 'fell' && s !== 'caught') this.say(s === 'hops' ? 'hop' : s, host);
    const l = this.walk ? r.row.lift : undefined;
    if (!l || !p.grounded || Math.abs(p.x - l.x) > FLIP.w / 2 + 6 /* (half on it is on it: DIRECT-62 stood there and nothing went) */ || Math.abs(p.y - l.floor) > 6) return false;
    // (the step at its end lifts him to the wall it stands under)
    const n = this.rows[k], S = n.steps[n.start!];
    this.on = true; host.thumbs?.(this.thumb); this.walls.push(new FlipWall(n, this.easy)); this.up.push(-RISE.lift * 0.45);
    this.lift = { x0: l.x, x1: S.x, y0: l.floor, y1: S.y, t: 0, i: -1, l0: this.lava, l1: n.bed, from: true };
    this.wall.facing = p.facing < 0 ? -1 : 1;
    host.show(); sound.playCrumble();
    return true;
  }
  /** he shakes his head (heroNo.ts): how far through it, and the way he looks */
  private no: { u: number; f: 1 | -1 } | null = null;
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean { const q = this.no; return !!q && this.on && q.u < 1 && drawHeroNo(ctx, host.player.x, host.player.y, q.f, q.u, host.player.squashX, host.player.squashY); }
  /** a hop he cannot make: out he goes, a little, and back; then he shakes his head */
  private tries(n: NonNullable<FlipWall['nope']>): { x: number; y: number } {
    const u = n.t / FLIP.nope.tries, w = this.wall;
    if (u < 1) { const k = Math.sin(u * Math.PI); return { x: n.x * FLIP.nope.out * k, y: FLIP.nope.up * k + 0.01 }; }
    w.facing = Math.floor((n.t - FLIP.nope.tries) / (FLIP.nope.shakes / 4)) % 2 ? n.f : n.f === 1 ? -1 : 1;
    if (n.t > FLIP.nope.tries + FLIP.nope.shakes - 0.05) w.facing = n.f;
    return { x: 0, y: 0 };
  }
  /** how flat he is pressed as he lands (1), or drawn long as he leaps (under 0): the engine's own landing never ends where a floor lies under a wall's step, and never comes where none does */
  private press = 0;
  private stood = true;
  private readonly his = { x: 0, y: 0, vx: 0, vy: 0, grounded: true };
  private put(host: PieceHost, x: number, y: number, grounded: boolean, vx = 0, vy = 0) { Object.assign(this.his, { x, y, vx, vy, grounded }); this.places(host); }
  /** (after the engine's own step too: no floor of the stage is under him, and he neither sinks a hair nor reels as at a ledge's end. It never says `true`: that would spare him every heart) */
  places(host: PieceHost): boolean { if (!this.on) return false; Object.assign(host.player, this.his, { climbing: false, hanging: false, teeter: 0, drawDx: 0, facing: this.wall.facing, squashX: 1 + 0.12 * this.press, squashY: 1 - 0.12 * this.press }); return false; }
  /** the next wall: its `start` right over the step he stands on, all of it clear of this one */
  private next(host: PieceHost) {
    const r = this.rows[this.k + 1], w = this.wall;
    if (!r) return;
    if (this.easy) this.heart(host);
    // (a road comes first: his step sets him down on it)
    if (r.road?.from) { const a = r.road.from; this.lift = { x0: w.x, x1: a.x, y0: w.y, y1: a.floor, t: 0, i: w.at, l0: this.lava, l1: r.road.lava, road: true }; host.show(); sound.playCrumble(); return; }
    const m = this.over1(w.row, r, w.x), y1 = m.steps[r.start!].y;
    this.lift = { x0: w.x, x1: w.x, y0: w.y, y1, t: 0, i: w.at, l0: this.lava, l1: m.bed };
    this.walls.push(new FlipWall(m, this.easy)); this.up.push(-RISE.lift * 0.45);
    host.show(); sound.playCrumble();
  }
  /** A WORD FOR WHO IS STUCK at this wall, once at each: help, that goes past the time between two lines; a plain tip is never said on Normal (ENG-W6MUD, 12-30) */
  private readonly helped = new Set<string>(); private sunk = false;
  private aids(host: PieceHost, key: string, text: string) { const k = `${key}:${this.k}`; if (this.helped.has(k)) return; this.helped.add(k); host.help?.(text, { key: k, now: true }); }
  /** and again, every twenty seconds, as long as he gets nowhere: what he needs now; who does not hop at all hears how one hops */
  private stands = 0; private readonly lost = { text: '', t: 0, n: 0 };
  private again(dt: number, says: readonly string[], host: PieceHost) {
    const w = this.wall, r = w.row, L = this.lost; this.stands = says.includes('hop') || w.whole ? 0 : this.stands + dt;
    const text = w.whole ? null : r.slant && w.downFor > SLANT.first ? r.slant : r.hung && w.hung > BOULDER.word ? r.hung : this.dot ?? (this.stands >= STUCK.every ? STUCK.hops : null);
    if (!text) return; if (L.text !== text) { L.text = text; L.t = 0; if (text === STUCK.hops) { L.t = STUCK.every; L.n += L.n % 2; } }
    if ((L.t += dt) >= STUCK.every) { L.t = 0; host.help?.(text === STUCK.hops && L.n % 2 ? STUCK.steps : text, { key: `flips:again:${L.n++}`, now: true, sits: true }); }
  }
  /** Easy: a whole wall gives a heart back */
  private heart(host: PieceHost) { const p = host.player; if (p.hp < p.maxHp) { p.hp++; sound.playHeartPickup(); } }
  private rise(dt: number, host: PieceHost) {
    // (a long way up takes longer)
    const l = this.lift!, u = Math.min(1, (l.t += dt / Math.max(1, (l.y0 - l.y1) / 420)) / RISE.lift), y = l.y0 + (l.y1 - l.y0) * ease(u);
    this.lava = l.l0 + (l.l1 - l.l0) * ease(u);
    host.shake(0.03);
    this.put(host, l.x0 + (l.x1 - l.x0) * ease(u), y, true);
    if (!l.road) this.frame(host, this.walls[this.k + 1].row, y);
    if (u < 1) return;
    sound.playLand(1);
    if (l.road) { this.lift = null; this.walk = true; this.lava = l.l1; this.give(host); host.player.vx = 0; host.respawnAt(l.x1, l.y1); return; }
    if (l.from) this.walk = false;
    const bed = l.l1;
    const f = this.wall.facing; this.k++; this.wall.facing = f; this.lift = null; this.lava = bed;
    vibrate(20);
  }
  /** he is up: the lava goes down, and the picture backs off to the whole way he came */
  private end(dt: number, host: PieceHost) {
    const was = this.over; this.over += dt;
    this.dot = null;
    const o = this.wall.row.out!, first = this.walls[0].row;
    this.wall.facing = this.over > RISE.opens + 0.6 ? -1 : 1; this.comes(was, host);
    this.put(host, o.x - RISE.back * ease(Math.max(0, Math.min(1, (this.over - RISE.comes) / 0.3))), o.y, true);
    const goes = this.look - RISE.opens - (this.tall ? RISE.stands : 0.9), u = Math.max(0, Math.min(1, (this.over - RISE.opens) / goes));
    this.lava = this.wall.row.bed + (first.bed + 260 - this.wall.row.bed) * ease(u);
    if (Math.floor(was * 5) !== Math.floor(this.over * 5) && u > 0 && u < 1) sound.playStep();
    host.show();
    if (this.over < RISE.opens) { this.frame(host, this.wall.row); return; }
    const b = this.box, side = FLIP.w / 2 + 16;
    // (all of it, whatever its height: for this once he may be small. It is the picture he takes home; the lead and SCOUT-W7, 12-26)
    b.x0 = o.x - 76; b.x1 = o.x + 76; b.y0 = o.y - 84; b.y1 = first.foot.y + 60; b.wide = 20; b.still = 'both'; b.far = true; b.close = undefined; b.foot = host.view.w > host.view.h ? RISE.endsWide : RISE.ends; b.band = host.view.w > host.view.h ? RISE.brow : undefined;
    for (const w of this.walls) for (const q of w.row.steps) { b.x0 = Math.min(b.x0, q.x - side); b.x1 = Math.max(b.x1, q.x + side); }
    // (its foot goes down with the lava: the way comes out of it wall by wall, and the picture is never more lava than way)
    b.y1 = Math.min(b.y1, this.lava);
    // (the view opens slower than the lava falls: till it has caught up, his head decides where it stands, not the way's foot. And
    //  his head goes under the hearts and the progress card (`RISE.card`), not behind them; sideways till the tower stands at the left of the card)
    const v = host.view, wide = v.w > v.h, past = wide ? ease(Math.max(0, Math.min(1, (0.36 - (o.x + 60 - v.x) / v.w) / 0.08))) : 0, card = wide ? RISE.card : RISE.cardUp;
    if (wide) b.y0 -= 0.06 * (b.y1 - b.y0);
    b.foot = Math.max(b.foot!, (b.y1 - (o.y - 96 - (0.05 + (card - 0.05) * (1 - past)) * v.h)) / v.h);
    // (and his roads beside it, those that are out of the lava, as far as this screen shows at that height; the tower and the two on it always whole: at first it swung to where the roads would be, and cut him off. DIRECT-62, 12-30)
    const far = ((b.y1 - b.y0) * 1.16 * host.view.w) / host.view.h - 2 * GIANT_FRAME.padX, out = this.roads.flatMap((q) => (q ? q.row.plates.filter((a) => a.y < this.lava) : [])), x0 = Math.min(b.x0, ...out.map((a) => a.x - side)), x1 = Math.max(b.x1, ...out.map((a) => a.x + side));
    if (x1 - x0 <= far) { b.x0 = x0; b.x1 = x1; } else b.x1 = Math.max(b.x1, Math.min(x1, b.x0 + far));
    host.frame(b); host.focus(b);
  }
  /** who has hunted him all the way only wanted to be where he is */
  private comes(was: number, host: PieceHost) {
    const it = this.wall.it, o = this.wall.row.out!, now = (t: number) => was < t && this.over >= t;
    if (!it) return;
    const from = this.wall.row.steps[it.at], to = { x: o.x + RISE.beside, y: o.y };
    if (now(RISE.wakes)) { Object.assign(it, { phase: 'sits', t: 0.2, nap: undefined, look: { x: o.x, y: o.y - 40 } }); sound.playStoneHears(); }
    if (now(RISE.comes)) sound.playStep();
    if (this.over >= RISE.comes && this.over < RISE.lands) { const u = (this.over - RISE.comes) / (RISE.lands - RISE.comes); it.x = from.x + (to.x - from.x) * u + 52 * Math.sin(u * Math.PI); /* (round the ledge's end, not through it) */ it.y = from.y + (to.y - from.y) * u - BOULDER.over * 4 * u * (1 - u); }
    if (now(RISE.lands)) { it.x = to.x; it.y = to.y; it.t = 0; it.look = { x: o.x - RISE.back, y: o.y - 30 }; sound.playLand(0.7); host.shake(0.05); }
    if (this.over >= RISE.lands && this.over < RISE.sleeps) it.t = Math.min(0.2, this.over - RISE.lands);
    if (now(RISE.sleeps)) { it.phase = 'cold'; it.t = -Infinity; }
  }
  /** a way too tall for the quick end: how long the lava goes down it (s) */
  private get tall(): number { if (Number.isNaN(this.over)) return 0; const h = this.rows[0].foot.y - this.wall.row.out!.y; return h > 2600 ? h / RISE.down : 0; }
  private get look(): number { return this.tall ? RISE.opens + this.tall + RISE.stands : RISE.look; }
  far(): number { return Math.min(1, (this.k + (this.walk ? 0.5 : 0)) / this.rows.length + (Number.isNaN(this.over) ? 0 : 1)); }
  ends(): boolean { return this.over >= this.look; }
  /** the whole wall and its lava in one picture (`y`: and him, on his way up to it) */
  private frame(host: PieceHost, r: FlipRow, y = Infinity) {
    const b = this.box, side = FLIP.w / 2 + 16, wide = host.view.w > host.view.h, air = wide ? RISE.airWide : RISE.air;
    b.x0 = b.y0 = Infinity; b.x1 = b.y1 = -Infinity;
    for (const q of r.out ? [...r.steps, r.foot, r.out] : [...r.steps, r.foot]) { b.x0 = Math.min(b.x0, q.x - side); b.x1 = Math.max(b.x1, q.x + side); b.y0 = Math.min(b.y0, q.y - air); b.y1 = Math.max(b.y1, q.y + 44); }
    // (on the boulder at the top he stands higher still)
    if (r === this.wall.row && this.wall.still) b.y0 = Math.min(b.y0, this.wall.y - air);
    if (r.show) { b.x1 = Math.max(b.x1, r.show.x + side); b.y0 = Math.min(b.y0, r.show.y - (wide ? 22 : 60)); }
    if (y !== Infinity) { b.y0 = Math.min(b.y0, y - 84); b.y1 = Math.max(b.y1, y + 40); b.x0 = Math.min(b.x0, host.player.x - side); b.x1 = Math.max(b.x1, host.player.x + side); }
    // (sideways the wall's height is the picture's: he is not to be tiny in it)
    b.close = wide ? RISE.close : undefined; b.band = wide ? RISE.band : undefined;
    // (upright the wall stands low in the picture: under it is only lava; the lead, 12-29)
    b.foot = wide ? undefined : RISE.foot;
    host.frame(b); host.focus(b);
  }
  private say(s: FlipSay, host: PieceHost) {
    if (s === 'hop') sound.playWhoosh();
    else if (s === 'black') { sound.playLand(1); vibrate(12); }
    else if (s === 'red') { sound.playKnock(); vibrate([8, 30, 8]); }
    else if (s === 'tick' || s === 'no' || s === 'leap') sound.playStep();
    else if (s === 'sink' || s === 'comes' || s === 'hangs') sound.playCrumble();
    else if (s === 'itBlack' || s === 'itRed') { sound.playLand(0.7); host.shake(0.07); }
    else if (s === 'shows') sound.playWhoosh();
    else if (s === 'cold' || s === 'shown') { sound.playStoneMoves(0.3); host.shake(0.1); vibrate(30); }
    else if (s === 'wakes') sound.playStoneHears();
    else if (s === 'warns') { sound.playCrumble(); vibrate(15); if (this.rows[0].lets && !this.helped.has('lets')) { this.helped.add('lets'); host.help?.(this.rows[0].lets, { key: 'flips:lets', now: true }); } }
    // (THE FIRST ONE THAT LETS GO UNDER HIM costs nothing, wherever it is: there he learns that it does; the lead, 12-30)
    else if (s === 'burn' && !this.sunk) { this.sunk = true; host.shake(0.25); }
    else if (s === 'burn' || s === 'caught') { this.hurt = !this.wall.spared; host.shake(0.25); }
    else if (s === 'whole') { if (this.wall.row.slant) host.passTip?.(this.wall.row.slant); /* (he has done it: her words go, they lay over his face on the next wall. DIRECT-62, 12-30) */ sound.playCheckpoint(); host.shake(0.12); vibrate(40); host.moment?.(`flips:${this.k + 1}`); }
    else if (s === 'up') { sound.playCheckpoint(); vibrate(40); }
  }
  /** the boulder, where it is and where it would come down: Dot's card keeps off both; and, while she speaks of a step slantwise below him, off that step */
  guideDangers(out: Array<{ x0: number; y0: number; x1: number; y1: number }>): void {
    if (!Number.isNaN(this.over)) return;
    const R = BOULDER.r + 6, box = (x: number, y: number) => out.push({ x0: x - R, x1: x + R, y0: y - 2 * R, y1: y }), w = this.wall, r = this.road;
    if (this.on) for (const q of [w.it, w.mate]) if (q && ['drop', 'sits', 'leap'].includes(q.phase)) { box(q.x, q.y); const to = w.row.steps[q.phase === 'sits' ? w.aimOf(q) : q.to]; box(to.x, to.y); }
    if (this.on && w.downFor > 0) for (const i of flipNext(w.row, w.at)) if (i >= 0 && w.steps[i].red) { const s = w.place(i); out.push({ x0: s.x - FLIP.w / 2, x1: s.x + FLIP.w / 2, y0: s.y - 70, y1: s.y + 40 }); }
    if (r?.it && ['drop', 'sits', 'leap'].includes(r.it.phase)) { box(r.it.x, r.it.y); const to = r.row.plates[r.it.phase === 'leap' ? r.it.to : r.aimOf(r.it)]; box(to.x, to.y); }
  }
  /** what hangs over him: the progress card never hides it */
  mustSee(out: Array<{ x0: number; y0: number; x1: number; y1: number }>): void { if (this.on && Number.isNaN(this.over)) for (const q of this.wall.above) { const s = this.wall.row.steps[q.at], R = BOULDER.r + 8; out.push({ x0: s.x - R, x1: s.x + R, y0: s.y - BOULDER.hangs - 2 * R, y1: s.y - BOULDER.hangs }); } }
  hurts(host: PieceHost): PieceHurt | null { if (!this.hurt) return null; this.hurt = false; return { amount: 1, fromX: host.player.x, hold: true }; }
  /** A RUN THE PHONE CUT OFF goes on at a flag, and every flag stands on a road: the wall that road goes to; those before it are done */
  forFlag(): number[] { const k = this.walk ? this.k + 1 : this.k; return [k, this.roads[k]?.turned ? 1 : 0]; }
  restored(host: PieceHost, held: readonly number[]) {
    const to = held[0] ?? 0; if (!(to > 0 && to < this.rows.length) || !this.roads[to]?.row.from) return;
    this.walls.length = this.up.length = 0;
    for (let i = 0; i < to; i++) {
      const w = new FlipWall(i && !this.rows[i].road ? this.over1(this.walls[i - 1].row, this.rows[i], this.walls[i - 1].place(this.rows[i - 1].start ?? 0).x) : this.rows[i], this.easy);
      w.whole = true; for (const s of w.steps) s.red = false; w.it = w.mate = w.lizard = null; this.walls.push(w); this.up.push(9);
    }
    this.k = to - 1; this.walk = true; this.lift = null; this.lava = this.roads[to]!.row.lava; if (held[1]) { this.roads[to]!.turned = true; this.roads[to]!.again([]); } this.give(host);
  }
  /** where a wall stands over the last: its first step right over `x`, all of it clear of that one */
  private over1(last: FlipRow, r: FlipRow, x: number): FlipRow { const S = r.steps[r.start!]; return moved(r, x - S.x, Math.min(...last.steps.map((q) => q.y)) - RISE.clear - Math.max(...r.steps.map((q) => q.y))); }
  /** a life lost: this wall again from its start, never the ones he has done */
  respawn(host: PieceHost) {
    const r = this.road, from = this.lift?.from; this.fell = false; this.hurt = false;
    if (r) { r.again(this.tiles[this.walk ? this.k + 1 : this.k] ?? []); if (this.walk) return; }
    if (this.lift) { this.lift = null; this.walls.length = this.up.length = this.k + 1; if (from) { this.give(host); return; } }
    this.wall.again(); this.away = false;
    if (this.k) { const w = this.wall; this.on = true; host.thumbs?.(this.thumb); this.put(host, w.x, w.y, true); } else if (this.on) this.give(host);
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view;
    if (layer === 'front') { this.drawLava(ctx, v, host.t); return; }
    if (inCrust() && this.lava < v.y + v.h && away(v) < 1.6) paintHaze95(ctx, this.lava, v.x - 20, v.x + v.w + 20, host.t);
    this.drawRoads(ctx, v, host.t, host);
    this.walls.forEach((w, k) => {
      const lifts = this.lift && k === this.k ? this.lift : null;
      w.row.steps.forEach((q, i) => {
        if (lifts?.i === i || (k > 0 && i === w.row.start && this.lift && !this.lift.road && k === this.k + 1)) return;
        if (q.x + 80 < v.x || q.x - 80 > v.x + v.w || q.y + 90 < v.y || q.y - 60 > v.y + v.h) return;
        const u = Math.max(0, Math.min(1, (this.up[k] - i * RISE.apart) / RISE.each));
        if (u > 0) drawFlip(ctx, q.x, q.y + (1 - u) * (1 - u) * RISE.deep, w.steps[i], w.hold, host.t + i * 0.7, w.whole || (!Number.isNaN(this.over) && inCrust()), u);
      });
      // (the step he stands on carries him up; a black post grows under it)
      if (lifts) { const u = ease(Math.min(1, lifts.t / RISE.lift)), y = lifts.y0 + (lifts.y1 - lifts.y0) * u, x = lifts.x0 + (lifts.x1 - lifts.x0) * u; post(ctx, x, y + 10, lifts.y0 + 10); if (lifts.from && inCrust()) paintLift(ctx, x, y, host.t, u < 0.8); else drawFlip(ctx, x, y, lifts.i < 0 ? this.stone : w.steps[lifts.i], w.hold, host.t, true, 1); }
      // (and stays: the road down)
      else if (k < this.k || (k === this.k && k > 0)) { const n = k < this.k ? this.walls[k + 1] : null; if (n && !n.row.road) { const a = n.place(n.row.start!), y0 = Math.min(...w.row.steps.filter((q) => Math.abs(q.x - a.x) < 1).map((q) => q.y), Infinity); if (y0 < Infinity) { post(ctx, a.x, a.y + 10, y0 + 10, away(v)); } } }
      if (w.row.out && this.up[k] > 0.3) drawLedge(ctx, w.row.out.x, w.row.out.y);
      for (const it of [w.it, w.mate]) if (it && it.phase !== 'away') drawBoulder(ctx, w, w.row.steps, it, host.t);
      if (w.lizard && this.up[k] > 0.3) { drawNub(ctx, w.row.show!.x, w.row.show!.y); drawLizard(ctx, w.lizard, w.x, host.t); }
    });
  }
  /** the plates of the roads, the lift at their end, the lizard ahead of him; and the post under each step that has carried him up from or to one */
  private drawRoads(ctx: CanvasRenderingContext2D, v: PieceHost['view'], t: number, host: PieceHost) {
    // (the ledges at the roads' turns: thin rock of the level's that this piece draws, Floor.kit)
    for (const q of host.platforms) if (q.art === 'kit' && q.style && q.height < 50 && q.x < v.x + v.w + 20 && q.x + q.width > v.x - 20 && q.y > v.y - 60 && q.y < v.y + v.h + 20) drawTurn(ctx, q.x, q.y, q.width, q.height);
    this.roads.forEach((r, k) => {
      if (!r || k > this.k + 1) return;
      const q = r.row, sees = (x: number, y: number) => x + 80 > v.x && x - 80 < v.x + v.w && y + 90 > v.y && y - 60 < v.y + v.h, up = this.walls[k];
      q.plates.forEach((p, i) => { const u = r.risen(i); if (u > 0 && sees(p.x, p.y)) drawFlip(ctx, p.x, p.y + (1 - u) * (1 - u) * RISE.deep, r.steps[i], r.hold, t + i * 0.7, false, u); });
      const lifting = this.lift?.from && k === this.k + 1;
      if (q.lift && !lifting && sees(q.lift.x, q.lift.floor)) { if (inCrust()) paintLift(ctx, q.lift.x, q.lift.floor, t, true); else drawFlip(ctx, q.lift.x, q.lift.floor, this.stone, r.hold, t, true, 1); }
      if (up && q.lift && !lifting) { const s = up.row.steps[up.row.start!]; post(ctx, s.x, Math.max(s.y + 10, v.y - 60), Math.min(this.under(s.x, s.y, host), v.y + v.h + 60), away(v)); }
      if (q.from && k <= this.k + (this.walk || !this.lift ? 1 : 0) && (k <= this.k || this.walk)) { if (k) post(ctx, q.from.x, Math.max(q.from.floor + 10, v.y - 60), Math.min(this.under(q.from.x, q.from.floor, host), v.y + v.h + 60), away(v)); if (sees(q.from.x, q.from.floor)) drawFlip(ctx, q.from.x, q.from.floor, this.stone, r.hold, t, true, 1); }
      const it = r.took ?? r.it; if (it && it.phase !== 'away') drawBoulder(ctx, r, q.plates, it, t);
      if (r.lizard && sees(r.lizard.x, r.lizard.y)) drawLizard(ctx, r.lizard, host.player.x, t, r.way);
    });
  }
  /** what a post at x stands on: the first floor or step under y (once found it is kept: nothing here moves), else deep under the ground the tower stands on */
  private feet = new Map<string, number>();
  private under(x: number, y: number, host: PieceHost): number {
    const key = `${x},${y}`, had = this.feet.get(key); if (had !== undefined) return had;
    const on: number[] = [this.rows[0].foot.y + 420];
    for (const q of host.platforms) if (q.y > y + 20 && x > q.x && x < q.x + q.width) on.push(q.y + 6);
    for (const w of this.walls.slice(0, this.k + 1)) for (const q of w.row.steps) if (q.y > y + 20 && Math.abs(q.x - x) < 40) on.push(q.y + 10);
    const y1 = Math.min(...on); this.feet.set(key, y1); return y1;
  }
  private drawLava(ctx: CanvasRenderingContext2D, v: PieceHost['view'], t: number) {
    const y = this.lava, x0 = v.x - 20, x1 = v.x + v.w + 20, y1 = v.y + v.h + 20;
    if (y > y1) return;
    if (inCrust()) {
      // (from far off its waves keep their size on the screen: as many of them as ever, and they are seen)
      const k = away(v), o = this.wall.row.foot.x; ctx.save(); ctx.translate(o, y); ctx.scale(k, k); paintLava95(ctx, 0, (x0 - o) / k, (x1 - o) / k, (y1 - y) / k, t); ctx.restore(); return;
    }
    ctx.fillStyle = LOOK.lava;
    ctx.beginPath(); ctx.moveTo(x0, y1);
    for (let x = x0; x <= x1 + 24; x += 24) ctx.lineTo(x, y + Math.sin(x * 0.021 + t * 1.7) * 5 + Math.sin(x * 0.047 - t * 1.1) * 3);
    ctx.lineTo(x1, y1); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = LOOK.glow; ctx.lineWidth = 5;
    ctx.beginPath();
    for (let x = x0; x <= x1 + 24; x += 24) ctx.lineTo(x, y + Math.sin(x * 0.021 + t * 1.7) * 5 + Math.sin(x * 0.047 - t * 1.1) * 3);
    ctx.stroke();
  }
}

const LOOK = { red: '#c9553a', deep: '#8f3322', glow: '#f3a35c', lava: '#b23a22', black: '#2c2c31', top: '#46464e', line: '#17171a', stone: '#74747c', edge: '#55555c', light: '#8e8e97' } as const;
/** how many times farther off the view is than any wall asks (1: no farther) */
const away = (v: PieceHost['view']): number => Math.max(1, Math.max(v.w, v.h) / 2800);
/** the post under the step that has carried him up */
function post(ctx: CanvasRenderingContext2D, x: number, y0: number, y1: number, k = 1) { if (inCrust()) { paintPost(ctx, x, y0, y1, k); return; } ctx.fillStyle = LOOK.black; ctx.fillRect(x - 16, y0, 32, y1 - y0); }
/** one step: its top's middle at (x, y) */
function drawFlip(ctx: CanvasRenderingContext2D, x: number, y: number, s: { red: boolean; heat: number; gone: number; since: number; hard?: boolean; holds?: boolean }, hold: number, t: number, whole: boolean, a: number) {
  const W = FLIP.w, half = W / 2, gone = !Number.isNaN(s.gone), hot = Math.min(1, s.heat / hold), warn = warned(s, hold);
  const sinks = gone ? Math.min(1, s.gone / FLIP.sink) : 0, back = gone ? Math.max(0, (s.gone - FLIP.back + 0.2) / 0.2) : 1;
  const turn = Math.min(1, s.since / 0.16), was = ctx.globalAlpha;
  ctx.save();
  ctx.globalAlpha = was * a * (gone ? Math.max(1 - sinks, back) : 1);
  // (it gives a little under who lands)
  ctx.translate(x + (warn > 0 ? Math.sin(t * 60) * (2 + 2.6 * warn) : 0), y + sinks * (1 - back) * 46 + (turn < 1 ? Math.sin(turn * Math.PI) * 7 : 0));
  if (inCrust()) { paintStep95(ctx, x, y, s.red, hot, s.since, t, (whole || s.hard) && !farView.on ? Math.min(1, s.since / 0.7) : 0, !!(s.hard || s.holds), warn); ctx.restore(); return; }
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  // (a foot under it: it holds him, whatever its color)
  if (s.hard || s.holds) { ctx.fillStyle = LOOK.black; ctx.strokeStyle = LOOK.line; ctx.beginPath(); ctx.moveTo(-half + 10, FLIP.thin - 4); ctx.lineTo(-13, FLIP.thin + 22); ctx.lineTo(13, FLIP.thin + 22); ctx.lineTo(half - 10, FLIP.thin - 4); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  if (s.red) {
    // (soft: it bulges and breathes; under him it sags in the middle, and drips)
    const sag = hot * 5 + warn * 7, b = 3 + Math.sin(t * 3) * 1.6;
    ctx.beginPath();
    ctx.moveTo(-half, 3);
    ctx.quadraticCurveTo(-half * 0.5, -b, 0, sag);
    ctx.quadraticCurveTo(half * 0.5, -b, half, 3);
    ctx.quadraticCurveTo(half + 5, 16, half - 10, 24);
    for (let i = 0; i < 4; i++) { const cx = half - 10 - (i + 0.5) * ((W - 20) / 4), d = 29 + sag * 0.6 + Math.sin(t * 2.1 + i * 1.9) * 4; ctx.quadraticCurveTo(cx + 8, d + 6, cx, d); ctx.quadraticCurveTo(cx - 6, 21, cx - (W - 20) / 8, 24); }
    ctx.quadraticCurveTo(-half - 5, 16, -half, 3);
    ctx.closePath();
    ctx.fillStyle = LOOK.red; ctx.fill();
    ctx.strokeStyle = LOOK.deep; ctx.stroke();
    ctx.globalAlpha *= 0.55 + 0.3 * Math.sin(t * 3);
    ctx.fillStyle = LOOK.glow;
    ctx.beginPath(); ctx.ellipse(0, 11 + sag * 0.7, half * 0.55, 4.5, 0, 0, 7); ctx.fill();
  } else {
    // (hard: a flat slab, square at its edges, two dry cracks in it)
    ctx.fillStyle = LOOK.black; ctx.fillRect(-half, 0, W, FLIP.thin);
    ctx.fillStyle = whole || s.hard ? '#6a6a74' : LOOK.top; ctx.fillRect(-half, 0, W, 6);
    ctx.strokeStyle = LOOK.line; ctx.strokeRect(-half, 0, W, FLIP.thin);
    ctx.beginPath(); ctx.moveTo(-18, 7); ctx.lineTo(-11, 14); ctx.lineTo(-15, 21); ctx.moveTo(23, 24); ctx.lineTo(19, 17); ctx.lineTo(25, 11); ctx.stroke();
  }
  ctx.restore();
}
/** a ledge at a road's turn, from x on */
function drawTurn(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  if (inCrust()) { paintTurn(ctx, x, y, w); return; }
  ctx.fillStyle = LOOK.stone; ctx.fillRect(x, y, w, h); ctx.fillStyle = LOOK.light; ctx.fillRect(x, y, w, 6);
}
function drawLedge(ctx: CanvasRenderingContext2D, x: number, y: number) {
  if (inCrust()) { paintLedge(ctx, x, y); return; }
  ctx.fillStyle = LOOK.stone; ctx.fillRect(x - 72, y, 144, 40);
  ctx.fillStyle = LOOK.light; ctx.fillRect(x - 72, y, 144, 8);
  ctx.fillStyle = LOOK.edge; ctx.fillRect(x - 72, y + 8, 144, 3);
}
/** the boulder on its step, on its way, or cold: its middle over (it.x, it.y) */
function drawBoulder(ctx: CanvasRenderingContext2D, w: Pick<FlipWall, 'every' | 'beatS' | 'till' | 'aimOf' | 'eyesOf'>, S: readonly FlipPlace[], it: BoulderRun, t: number) {
  const R = BOULDER.r, cold = it.phase === 'cold', stirs = it.nap ? 0.22 : 0.65, wakes = cold ? Math.max(0, it.t - (w.till(it) - stirs)) / stirs : 0;
  // (where it will come down: a shadow that grows)
  if (it.phase === 'drop') { const u = it.hangs ? 0.9 : Math.min(1, it.t / BOULDER.drop), q = S[it.at]; if (inCrust()) paintDrop(ctx, q.x, q.y + 1, u); else { ctx.globalAlpha = 0.25 + 0.4 * u; ctx.fillStyle = LOOK.line; ctx.beginPath(); ctx.ellipse(q.x, q.y + 3, 16 + 24 * u, 6, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; } }
  // (the two that have met are one picture, the first of them draws it)
  if (it.met && cold && inCrust()) { if (it.met > 0) paintTwo(ctx, it.x, it.y, t); return; }
  let x = it.x, y = it.y, lean = 0, squash = 0;
  if (it.phase === 'sits') {
    // (it leans the way it would leap now, more and more)
    const every = w.every(it.at), left = every * w.beatS - BOULDER.leap - it.t, u = Math.max(0, Math.min(1, 1 - left / (BOULDER.lean + (every - BOULDER.every) * w.beatS * 0.8))), to = S[w.aimOf(it)];
    lean = Math.sign(to.x - x) * u; squash = u * 0.12 + Math.max(0, 0.14 - it.t) * 1.4; x += lean * 11;
  } else if (it.phase === 'leap') lean = Math.sign(S[it.to].x - S[it.at].x);
  // (he stands where it comes down: it cannot, and trembles)
  if (it.hangs) { x += Math.sin(t * 52) * 3; lean = 0; }
  // (the two that have met lie back to back)
  if (it.met) x += it.met * 17;
  if (cold && wakes > 0) x += Math.sin(t * 50) * 2 * Math.min(1, wakes);
  if (inCrust()) {
    const e = it.look ?? S[w.eyesOf(it)], drops = it.phase === 'drop', dx = drops ? 0 : e.x - it.x, dy = drops ? 1 : e.y - it.y, d = Math.hypot(dx, dy) || 1;
    ctx.save(); ctx.translate(x, y - R + 2 + R * squash); ctx.scale(1 + squash * 0.7, 1 - squash); paintBoulder(ctx, cold, wakes, (it.x / R) * 0.9 + lean * 0.35, (dx / d) * 5, (dy / d) * 5); ctx.restore(); return;
  }
  ctx.save();
  ctx.translate(x, y - R + 2 + R * squash); ctx.scale(1 + squash * 0.7, 1 - squash);
  ctx.fillStyle = cold ? LOOK.black : '#7a2b1d';
  ctx.beginPath();
  if (cold) { for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2 + 0.2; ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); } ctx.closePath(); } else ctx.arc(0, 0, R, 0, 7);
  ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = LOOK.line; ctx.stroke();
  if (cold) { ctx.fillStyle = LOOK.top; ctx.fillRect(-R * 0.72, -R + 2, R * 1.44, 6); }
  // (hot, the cracks glow and turn with it; cold they are dry, and light again as it wakes)
  ctx.rotate(cold ? 0.3 : (it.x / R) * 0.9 + lean * 0.35);
  ctx.strokeStyle = cold ? (wakes > 0 ? LOOK.red : LOOK.line) : LOOK.glow; ctx.lineWidth = cold ? 2 : 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-R * 0.7, -4); ctx.lineTo(-8, 3); ctx.lineTo(2, -9); ctx.lineTo(R * 0.6, -3); ctx.moveTo(-3, 0); ctx.lineTo(4, R * 0.65); ctx.moveTo(-14, 14); ctx.lineTo(-8, 3); ctx.stroke();
  ctx.restore();
  // (its eyes: hot, they are on the step it means to hop to; cold, they are shut: it sleeps, and one lid lifts as it wakes; on its way down, or hanging over him, down)
  const e = it.look ?? S[w.eyesOf(it)], drops = it.phase === 'drop', dx = drops ? 0 : e.x - it.x, dy = drops ? 1 : e.y - it.y, d = Math.hypot(dx, dy) || 1, ex = (dx / d) * 5, ey = (dy / d) * 5;
  ctx.save(); ctx.translate(x, y - R + 2 + R * squash); ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    if (cold && wakes <= 0) { ctx.strokeStyle = LOOK.light; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(s * 10, -1, 6, 0.25, Math.PI - 0.25); ctx.stroke(); continue; }
    ctx.fillStyle = '#ffe9b8'; ctx.beginPath(); ctx.ellipse(s * 10 + ex * 0.7, -3 + ey * 0.7, 7.5, cold ? 3 : 8.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = LOOK.line; ctx.beginPath(); ctx.arc(s * 10 + ex * 1.3, -3 + ey * 1.3, cold ? 2.4 : 3.8, 0, 7); ctx.fill();
  }
  ctx.restore();
}
/** the lizard's ledge: a lump of the side's own rock, not a step: round, and small */
function drawNub(ctx: CanvasRenderingContext2D, x: number, y: number) {
  if (inCrust()) { paintNub(ctx, x, y); return; }
  ctx.fillStyle = LOOK.stone; ctx.strokeStyle = LOOK.edge; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 40, y + 2); ctx.quadraticCurveTo(x, y - 5, x + 42, y + 2); ctx.quadraticCurveTo(x + 38, y + 26, x + 6, y + 40); ctx.quadraticCurveTo(x - 28, y + 24, x - 40, y + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
}
/** lavalizard-anim: awake (0 to 4), lying down (5 to 9), black asleep (10 to 23): each frame's box, and its feet in it (lavalizard.json) */
const LZ = { url: new URL('../../assets/w6to10/creatures/lavalizard-anim.webp', import.meta.url).href, k: 0.235,
  up: [[1471, 0, 367, 191, 183, 189], [734, 0, 366, 192, 183, 190], [367, 0, 365, 194, 182, 192], [0, 0, 365, 195, 182, 193], [1102, 0, 367, 192, 184, 190]] as const,
  down: [[1532, 716, 379, 169, 190, 164], [0, 197, 380, 171, 190, 164], [765, 197, 380, 171, 190, 164], [1147, 197, 380, 171, 190, 164], [1529, 197, 380, 171, 190, 164], [0, 370, 381, 171, 190, 164]] as const } as const;
let sheet: HTMLImageElement | null = null, ready = false;
function lizardSheet(): HTMLImageElement | null {
  if (!sheet && typeof Image !== 'undefined') { const im = (sheet = new Image()), gone = () => { sheet = null; ready = false; }; trackAtlas(im, LZ.url, () => { ready = true; }, gone, gone); }
  return ready ? sheet : null;
}
/** the lizard; the sheet looks to the right: at home he looks at him, on his way where he goes; on the boulder's back he lies down and goes black with it */
function drawLizard(ctx: CanvasRenderingContext2D, l: LizardRun, hisX: number, t: number, way = 0) {
  const img = lizardSheet(); if (!img) return;
  const air = l.phase === 'over' || l.phase === 'back', face = l.phase === 'home' ? Math.sign(hisX - l.x) || -1 : way || (l.phase === 'back' ? 1 : -1);
  const f = l.phase === 'on' ? LZ.down[Math.min(5, Math.floor((l.t / LIZARD.on) * 9))] : LZ.up[Math.floor(t * 8) % 5];
  const land = l.phase === 'home' || l.phase === 'on' ? Math.max(0, 0.14 - l.t) * 1.6 : 0;
  ctx.save(); ctx.translate(l.x, l.y + 2);
  if (air) ctx.rotate(face * (l.t / LIZARD.hop - 0.5) * 0.7);
  ctx.scale(face * LZ.k * (1 + land), LZ.k * (1 - land));
  ctx.drawImage(img, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]);
  ctx.restore();
}
export const FLIP_PIECE: PieceKind = { id: 'flip', start: (stage: GeneratedStage, host) => (stage.flips?.length ? (wearCrust(!stage.gray), loadHeroNo(), stage.flips.some((q) => q.show || q.road?.lizard) && lizardSheet() /* (it is waited for: he shows the trick the first time he is seen) */, new FlipPiece(stage.flips, host.easy)) : null) };
