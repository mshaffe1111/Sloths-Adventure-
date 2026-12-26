/** pieces/babiesPiece — his turn to throw (8-3's end, in gray, ENG-W5E; babies.ts has the rule), on the piece hook. His thumbs say the same two things as in the monkeys' hands. No stage id, world number or x of its own. */
import { LongHold } from './longHold.ts';
import { FONT_UI } from '../fonts.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { drawHeroSloth } from '../vectorArt.ts';
import { drawBaby as grayBaby, drawMonkey, eyePair } from '../troopArt.ts';
import { paintBaby, paintGlow, paintHis, paintJar, paintLog, paintSitter, painted } from '../troopPaint.ts';
import { sound } from '../audio.ts';
import { LINGERS, TROOP, catchNote, flyStep, hangAt, leanIn, openFor, type Fly } from '../troop.ts';
import { BABIES, LENT, MOTHERS, babyHurl, beatFor, nearMother, type BabiesRow } from '../babies.ts';

export interface BabyLog { t: number; what: 'hangs' | 'asks' | 'throw' | 'caught' | 'bonk' | 'dropped' | 'holdsOn' | 'down' | 'home'; who: number }
type Part = 'wait' | 'climb' | 'throws' | 'slows' | 'carries' | 'home';
interface Loose { x: number; y: number; vx: number; vy: number; turn: number; t: number }
const BOX = { x0: 0, x1: 0, y0: 0, y1: 0, wide: 1.6 };

export class BabiesPiece implements StagePiece {
  readonly kind = 'babies';
  readonly layers: readonly PieceLayer[] = ['world'];
  part: Part = 'wait';
  /** how many are with their mothers, and with which */
  caught = 0;
  readonly on = [0, 0, 0, 0];
  /** whose eyes are open */
  open = 1;
  /** she sees it could be now */
  asks = false;
  private readonly longHold = new LongHold();
  phase = 0;
  lean = 0;
  readonly log: BabyLog[] = [];
  /** the one he throws; the ones that bounced off and are on their way back */
  private fly: (Fly & { turn: number; to: number }) | null = null;
  private loose: Loose[] = [];
  /** s since this one began to drop into his arms */
  private got = 0;
  private flicks = 0;
  private kept = 0;
  private idle = 0;
  private long = 0;
  private lingers = 0;
  /** a thumb still held from the last throw */
  private old: -1 | 0 | 1 = 0;
  private thumb: -1 | 0 | 1 = 0;
  private fresh = false;
  private held = 0;
  private since = 0;
  private x0 = 0;
  private y0 = 0;
  private wide = 1;
  private wasDown = false;
  private up = [0, 0, 0, 0];
  private bonk = [0, 0, 0, 0];
  private order = 0;
  /** the pale one has just had one, and laughs (s left); how far she is down (0..1) */
  private glad = 0;
  private came = 0;
  private readonly least = { up: 1e9, side: 1e9 };
  private cam = { x: 0, y: 0, t: -9 };
  constructor(readonly row: BabiesRow, private readonly tall: number) { LENT.delete(row); }

  private get his(): boolean { return this.part === 'climb' || this.part === 'throws' || this.part === 'slows'; }
  private get last(): boolean { return this.caught === this.row.count - 1; }
  /** (and no thumb walks him past the moment she gives him her light) */
  holdsHim(): boolean { return this.his || (this.part === 'home' && this.since < BABIES.still); }
  carries(): boolean { return this.his; }
  /** how a high one is reached, said again to who has thrown short for her twice (READ-1: six in a row, the words were five minutes ago), till one is caught there */
  private short = 0;
  get tells(): boolean { return this.open >= 2 && this.part === 'throws' && this.short >= 2 && !this.thumb && !this.last; }
  /** the few words of the moment: over his bough in a toy, by Dot in the level */
  get says(): string | null { return this.part === 'wait' || this.part === 'climb' ? 'Your turn!' : this.tells ? 'Hold to a side!' : null; }
  private spoke: string | null = null;
  /** THE THIRD STAR (StagePiece.star): he let no little one fall. Each went on to its mother the first time; who does fall climbs back and laughs, and that is all it costs */
  private fell = 0;
  /** how many of them since the last one caught; and the lean of a flick kept */
  private fails = 0;
  private keptLean: -1 | 0 | 1 = 0;
  get star(): boolean { return this.fell === 0 && (this.part === 'slows' || this.part === 'carries' || this.part === 'home'); }
  respawn() { if (this.part !== 'carries' && this.part !== 'home') { this.part = 'wait'; this.caught = 0; this.on.fill(0); this.fly = null; this.loose = []; this.fell = 0; this.open = 1; } }
  private say(what: BabyLog['what'], who: number, t: number) { this.log.push({ t, what, who }); }

  /** one of the other troop has come to hang where the first mother was */
  private get robber(): boolean { return !!this.row.pale && this.caught >= this.row.pale; }
  /** another opens her eyes: never the same one, the other side oftener than not, and the high ones once he has the way of it */
  private wake() {
    const many = this.caught >= BABIES.high ? [1, 2, 1, 0, 3, 0, 3, 2] : [1, 0, 0, 1, 1, 0];
    for (let k = 0; k < many.length; k++) { const q = many[++this.order % many.length]; if (q !== this.open && !(q === 0 && this.robber)) { this.open = q; return; } }
  }

  step(dt: number, host: PieceHost) {
    if (this.row.level) { const say = this.part === 'wait' && Math.abs(host.player.x - this.row.x) > 420 ? null : this.says; if (say && say !== this.spoke) host.say?.(say); this.spoke = say; }
    const p = host.player, r = this.row, t = host.t, thumb = host.held ?? { steer: 0, jump: false }, flick = thumb.jump && !this.wasDown;
    this.wasDown = thumb.jump; this.thumb = thumb.steer;
    // (his turn: who has one in his hands and throws nobody is told as well; every flick throws here, so none goes nowhere. Not by the last one, who holds on)
    if (this.row.level) this.longHold.step(dt, host, this.part === 'throws' && !this.last ? 'turn' : null, this.log.reduce((n, q) => n + (q.what === 'throw' ? 1 : 0), 0), false);
    this.since += dt;
    if (this.part === 'wait') {
      // (standing under it, or over in a leap: nobody gets past his own turn)
      if (Math.abs(p.x - r.x) < 40 && p.y > r.y - 420 && p.y < r.floor + 6) { this.part = 'climb'; this.since = 0; this.x0 = p.x; this.y0 = p.y; this.phase = Math.PI; this.wide = 0; sound.playKnock(); this.say('hangs', 0, t); }
    } else if (this.part === 'climb') {
      if (this.since > 0.55) { this.part = 'throws'; this.since = 0; this.got = 0; }
    } else if (this.part === 'throws' || this.part === 'slows') {
      const T = beatFor(this.caught, r.count, host.easy), w = (Math.PI * 2) / T;
      this.phase = (this.phase + w * dt) % (Math.PI * 2);
      this.wide = Math.min(1, this.wide + dt * 2.2);
      // (a high one is awake and he does not lean: she stretches down for him, and cannot; and after a long while he leans by himself)
      if (this.open >= 2 && !thumb.steer && this.part === 'throws' && !this.last) this.idle += dt; else this.idle = 0;
      if (this.idle > BABIES.does + BABIES.keep) this.idle = 0;
      // (as in the monkeys' hands: a lean goes with the baby it threw, and one thumb alone can hold to the side, and then flick)
      if (this.old && (thumb.steer !== this.old || this.open >= 2)) this.old = 0;
      const mine = this.old ? 0 : thumb.steer, steer = mine || (this.kept ? this.keptLean : 0) || (this.idle > BABIES.does ? 1 : 0);
      this.lingers = mine ? LINGERS : Math.max(0, this.lingers - dt);
      const later = (s: number) => (steer ? leanIn(this.lean, 1, s) : leanIn(this.lean, 0, Math.max(0, s - this.lingers)));
      this.lean = later(dt);
      if (!this.fly) this.got += dt;
      const ready = !this.fly && this.got >= BABIES.drop;
      const heard = this.asks;
      // (she asks as the next one is still dropping into his arms; and one who drops in the middle of a moment is not asked for in that one: there is no time to see it)
      const goes = (s: number) => babyHurl(r, this.phase + w * s, later(s), this.open);
      const soon = this.part === 'throws' && !this.fly && [0, 0.25, 0.5, 0.75, 1].some((q) => goes(q * TROOP.sees).by === this.open);
      if (this.got < 0.1) this.fresh = soon; else if (!soon) this.fresh = false;
      this.asks = soon && !this.fresh;
      if (flick && !ready && !this.fly) this.kept = t + BABIES.drop + TROOP.keeps;
      if (this.asks && !heard) this.say('asks', this.open, t);
      if (this.last && this.part === 'throws' && ready) {
        // (the last one: he lets go, and she does not)
        this.held += dt;
        if (flick) { this.flicks++; sound.playKnock(); this.say('holdsOn', this.flicks, t); }
        if (this.flicks >= BABIES.holds || this.held > (this.flicks > 0 ? BABIES.holdsFor : BABIES.holdsFor * 2)) { this.part = 'slows'; this.since = 0; }
      } else if (ready && this.part === 'throws' && (flick || this.kept)) {
        // (flicked a little too soon: he holds on to it till the moment, as the monkeys do)
        const lands = (s: number) => goes(s).by === this.open, keeps = this.fails > 0 ? (Math.PI * 2) / w + 0.05 : TROOP.keeps; // (one has just fallen: the next he lets go at her moment, whenever it comes)
        if (!this.kept && !lands(0)) for (let s = 0.05; s <= keeps && !this.kept; s += 0.05) if (lands(s)) { this.kept = t + s + 0.1; this.keptLean = mine; }
        if (this.kept && !lands(0) && t <= this.kept) return this.rest(dt, host);
        this.kept = 0;
        this.fly = { ...goes(0).fly, turn: 0, to: this.open };
        this.say('throw', this.open, t); sound.playWhoosh();
      }
      if (this.part === 'slows') {
        this.wide = Math.max(0, 1 - this.since / 1.3); this.lean = 0;
        if (this.since > 1.5) { this.part = 'carries'; Object.assign(p, { x: r.x, y: r.floor - 1, vx: 0, vy: 40, hanging: false }); this.say('down', 0, t); }
      }
    } else if (this.part === 'carries' && p.grounded && p.x > r.home - 60) { this.part = 'home'; this.since = 0; for (const n of [0, 7, 12]) sound.playRoadStep(n); this.say('home', 0, t); }
    this.rest(dt, host);
  }
  private rest(dt: number, host: PieceHost) {
    const r = this.row, t = host.t;
    // the one in the air
    const q = this.fly;
    if (q) {
      // (in the same small steps as it is foretold in, babies.ts comesTo: in bigger ones a throw at the edge of a moment missed that was promised)
      let by = -1; for (let n = Math.max(1, Math.round(dt * 60)), h = dt / n; n > 0 && by < 0; n--) { flyStep(q, h); by = nearMother(r, q); } q.turn += dt * 9 * Math.sign(q.vx || 1);
      if (by >= 0 && by === this.open) {
        this.fly = null; this.got = 0; if (by >= 2) this.short = 0; this.fails = 0; this.caught++; this.on[by]++; this.say('caught', by, t); sound.playRoadStepSoft(catchNote(this.caught - 1)); this.wake(); this.old = this.thumb; this.lean = 0; this.lingers = 0;
      } else if (by >= 0) {
        // (shut eyes don't catch: she bounces off, delighted)
        this.fly = null; this.got = 0; this.bonk[by] = 1; this.loose.push({ x: q.x, y: q.y, vx: -q.vx * 0.35, vy: -260, turn: q.turn, t: 0 }); this.fell++; this.fails++; this.say('bonk', by, t); sound.playBounce(); if (by === 0 && this.robber) this.glad = 1.1;
      } else if (q.vy > 0 && q.y > r.y + 190) { this.fly = null; this.got = 0; this.loose.push({ ...q, t: 0 }); this.fell++; this.fails++; if (this.open >= 2) this.short++; this.say('dropped', -1, t); }
    }
    for (const l of this.loose) { l.t += dt; l.vy += TROOP.g * dt; l.x += l.vx * dt; l.y += l.vy * dt; l.turn += dt * 7; if (l.y > r.floor - 14 && l.vy > 0) { l.y = r.floor - 14; l.vy *= -0.45; } }
    this.loose = this.loose.filter((l) => l.t < 1.4);
    this.glad = Math.max(0, this.glad - dt); this.came = this.robber && this.his ? Math.min(1, this.came + dt / 0.5) : Math.max(0, this.came - dt / 0.5);
    this.long += ((this.open >= 2 && this.part === 'throws' && !this.last && this.lean < 0.5 ? 1 : 0) - this.long) * Math.min(1, dt * 5);
    MOTHERS.forEach((_, i) => { this.up[i] += ((i === this.open && (this.asks || this.fly?.to === i) ? 1 : 0) - this.up[i]) * Math.min(1, dt * 14); this.bonk[i] = Math.max(0, this.bonk[i] - dt * 2.5); });
    if (this.his) {
      const high = this.caught >= BABIES.high - 1;
      BOX.x0 = r.x - 272; BOX.x1 = r.x + 272; BOX.y0 = r.y + (high ? -300 : -128); BOX.y1 = r.y + 140;
      host.frame(openFor(BOX, host.view, this.least));
    }
  }

  private at(): { a: number; x: number; y: number; k: number } {
    const r = this.row, u = this.part === 'climb' ? Math.min(1, this.since / 0.55) : 1, k = u * u * (3 - 2 * u), a = this.part === 'climb' ? 0 : hangAt(this.phase, this.lean) * this.wide;
    // (his feet: from the floor up to the bough)
    return { a, k, x: this.x0 + (r.x - this.x0) * k, y: this.y0 + (r.y - this.y0) * k };
  }
  places(host: PieceHost): boolean {
    if (!this.his) return false;
    const p = host.player, q = this.at();
    p.x = q.x + Math.sin(q.a) * 40; p.y = q.y + 45 * q.k * 2 * Math.cos(q.a); p.vx = p.vy = 0; p.grounded = false; p.facing = Math.cos(this.phase) >= 0 ? 1 : -1;
    return true;
  }
  layView(host: PieceHost, cam: { x: number; y: number }) {
    if (!this.his) return;
    const v = host.view, dt = Math.min(0.1, Math.max(0, host.t - this.cam.t));
    if (host.t - this.cam.t > 0.3) { this.cam.x = cam.x; this.cam.y = cam.y; }
    this.cam.t = host.t;
    const k = 1 - Math.exp(-3.4 * dt), y = v.h > v.w ? BOX.y0 - (v.h - (BOX.y1 - BOX.y0)) * 0.42 : (BOX.y0 + BOX.y1) / 2 - v.h / 2;
    this.cam.x += (this.row.x - v.w / 2 - this.cam.x) * k; this.cam.y += (y - this.cam.y) * k;
    cam.x = Math.max(0, this.cam.x); cam.y = Math.min(this.tall - v.h, this.cam.y);
  }

  /** upside down, by his feet, and just as calm: the picture he hangs from a rope in, turned over, so his arms are below him */
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    if (!this.his) return false;
    const p = host.player, was = { hanging: p.hanging, x: p.x, y: p.y, vx: p.vx }, q = this.at();
    if (painted()) {
      // (by his feet, his arms down to the one he has)
      const a = Math.PI * q.k - q.a, L = 92; paintHis(ctx, { x: q.x + Math.sin(q.a) * L * q.k, y: q.y - 92 * (1 - q.k) + Math.cos(q.a) * L * q.k }, -a, this.fly ? 19 : 13, host.t, p.facing >= 0 ? 1 : -1); return true;
    }
    ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(Math.PI * q.k - q.a);
    Object.assign(p, { hanging: true, x: 0, y: 0, vx: 0 });
    drawHeroSloth(ctx, p, host.t);
    Object.assign(p, was);
    ctx.restore();
    return true;
  }

  draw(ctx: CanvasRenderingContext2D, _l: PieceLayer, host: PieceHost) {
    const v = host.view, r = this.row, p = host.player, t = host.t;
    if (r.x < v.x - 500 && r.home < v.x - 200 || r.x > v.x + v.w + 500 || r.y > v.y + v.h + 400 || r.floor < v.y - 200) return;
    const paint = painted(); if (paint) paintLog(ctx, r.x - 172, r.x + 172, r.y - 12); else { ctx.fillStyle = '#4a4a55'; ctx.fillRect(r.x - 90, r.y - 13, 180, 13); }
    const say = this.row.level ? null : this.says; if (say) { ctx.font = `700 23px ${FONT_UI}`; ctx.textAlign = 'center'; ctx.fillStyle = '#fffbe8'; ctx.fillText(say, r.x, r.y - 74); }
    const q = this.at(), hold = { x: q.x + Math.sin(q.a) * BABIES.arm.L, y: q.y + Math.cos(q.a) * BABIES.arm.L }, busy = this.part === 'throws' || this.part === 'slows', look = this.fly ?? hold;
    // the mothers, each with the babies she has
    MOTHERS.forEach((m, i) => {
      const x = r.x + m.x, y = r.y + m.y, awake = this.part !== 'wait' && this.part !== 'climb' ? i === this.open && this.part === 'throws' : i === 1, a = 0.05 * Math.sin(t * 1.3 + i * 2) + this.bonk[i] * 0.22 * Math.sin(t * 26);
      // (the pale one hangs here now: who hung here sits up on her bough, asleep, with her little ones)
      if (i === 0 && this.came > 0) {
        const u = this.came * this.came * (3 - 2 * this.came); drawMonkey(ctx, { x, y }, { a: 2.75 * (1 - u) + (this.glad > 0 ? 0 : 0.16 * Math.sin(t * 5)), up: this.glad > 0 ? 0.3 : 1, open: true, lx: look.x - x, ly: look.y - y - 78, rest: -26, t, i: 20, back: true, laughs: this.glad > 0 ? 2 : 0 });
        if (paint) paintSitter(ctx, x - 40, y - 11, 0, { x: 1, y: 0 }, t, 3, 0.9, { young: true, asleep: true });
        for (let k = 0; k < this.on[i]; k++) drawBaby(ctx, x + 6 + k * 25, y - 34, 0, look.x - x, 40);
        return;
      }
      drawMonkey(ctx, { x, y }, { a: a + (i === this.open ? this.long * ((m.x < 0 ? 0.3 : -0.3) + 0.05 * Math.sin(t * 17)) : 0), up: Math.max(this.up[i], i === this.open ? this.long * 0.9 : 0), long: i === this.open ? this.long * (BABIES.stretch + 5 * Math.sin(t * 19)) : 0, open: awake, lx: look.x - x, ly: look.y - y - 78, rest: -26, t, i });
      for (let k = 0; k < this.on[i]; k++) drawBaby(ctx, x + [-26, 26, 0, -30, 30][k % 5], y + [34, 30, 12, 60, 62][k % 5], Math.sin(t * 5 + k) * 0.2, look.x - x, look.y - y);
    });
    // the row of them that wait on his bough, and lean out to see
    const inHand = busy && !this.fly ? 1 : 0, left = r.count - this.caught - inHand - (this.fly ? 1 : 0) - this.loose.length - (this.part === 'carries' || this.part === 'home' ? 1 : 0);
    for (let k = 0; k < left; k++) drawBaby(ctx, r.x + (k % 2 ? 1 : -1) * (12 + Math.floor(k / 2) * 25), r.y - 28 - Math.abs(Math.sin(t * 7 + k * 1.7)) * 9, 0, look.x - r.x, 60);
    if (busy && !this.fly) {
      const u = Math.min(1, this.got / BABIES.drop), stretch = this.last && this.flicks > 0 ? 7 * Math.sin(t * 20) * Math.max(0, 1 - this.since * 0.2) : 0;
      drawBaby(ctx, r.x + (hold.x - r.x) * u, r.y - 20 + (hold.y + 8 + stretch - r.y + 20) * u, -q.a, Math.cos(this.phase) * 5, -3, this.last);
    }
    if (this.fly) drawBaby(ctx, this.fly.x, this.fly.y, this.fly.turn, this.fly.vx, this.fly.vy);
    for (const l of this.loose) { ctx.save(); ctx.globalAlpha *= Math.min(1, (1.4 - l.t) * 4); drawBaby(ctx, l.x, l.y, l.turn, 0, -1); ctx.restore(); }
    // home: their mother by the way out; the last one goes to her, and her light to him
    const h = r.home, u = this.part === 'home' ? Math.min(1, this.since / 0.7) : 0;
    if (paint) paintSitter(ctx, h + 44, r.floor, 0, { x: p.x - h - 44, y: p.y - 45 - r.floor + 64 }, t, 5, 1, { young: true });
    else { ctx.fillStyle = '#857b8a'; ctx.beginPath(); ctx.ellipse(h + 44, r.floor - 26, 27, 27, 0, 0, 7); ctx.arc(h + 44, r.floor - 62, 24, 0, 7); ctx.fill(); eyesOf(ctx, h + 44, r.floor - 64, p.x - h - 44, p.y - 45 - r.floor + 64); }
    if (this.part === 'carries' || this.part === 'home') drawBaby(ctx, p.x + (h + 18 - p.x) * u, p.y - 96 + (r.floor - 22 - p.y + 96) * u - Math.sin(u * Math.PI) * 40, Math.sin(t * 3) * 0.12, u < 1 ? h - p.x : p.x - h, 4, u < 0.6);
    if (this.part === 'home' && u >= 0.6) { const g = Math.min(1, Math.max(0, (this.since - 0.7) / 0.6)), x = h + 18 + (p.x + 22 * p.facing - h - 18) * g, y = r.floor - 40 - 20 * g - Math.sin(g * Math.PI) * 50; if (paint) { if (g >= 1) LENT.add(r); else { paintGlow(ctx, x, y, 84); paintJar(ctx, x, y, 0.55 + 0.2 * g); } } else { ctx.fillStyle = 'rgba(255, 224, 140, 0.35)'; ctx.beginPath(); ctx.arc(x, y, 30, 0, 7); ctx.fill(); ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill(); } }
  }
}
const eyesOf = (ctx: CanvasRenderingContext2D, x: number, y: number, lx: number, ly: number) => { const n = Math.hypot(lx, ly) || 1; eyePair(ctx, x, y, 1, 13, true, (lx / n) * 5, (ly / n) * 5); };
/** a little one, in gray or in paint; `light`: the last one, who has her jar with her and will not let go */
const drawBaby = (ctx: CanvasRenderingContext2D, x: number, y: number, turn: number, lx: number, ly: number, light = false): void => {
  if (!painted()) return grayBaby(ctx, x, y, turn, lx, ly, light);
  if (light) { const c = Math.cos(turn), s = Math.sin(turn), jx = x + 15 * c - 12 * s, jy = y + 15 * s + 12 * c; paintGlow(ctx, jx, jy, 78); paintBaby(ctx, x, y, turn, lx, ly, 0.5); paintJar(ctx, jx, jy, 0.45); } else paintBaby(ctx, x, y, turn, lx, ly);
};
export const BABIES_PIECE: PieceKind = { id: 'babies', start: (stage) => (stage.babies ? new BabiesPiece(stage.babies, stage.config.levelHeight) : null) };
