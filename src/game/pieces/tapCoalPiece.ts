/**
 * pieces/tapCoalPiece — THE SLOW COAL HE TAPS BACK on the piece hook (tapCoal.ts has the rules; direct/lay.ts Beat.tapCoals lays it; ENG-W9FIRE). It hears his fist (PieceHost.swings), turns him to
 * the coal he hits, and holds the picture still on the place while they play. It never hurts him: walked into, it is hot, and he hops back, unless there is something behind him. `log`: what
 * happened and when, for the tests. It names no stage.
 */
import { inEmber, paintLamp } from '../emberPaint.ts';
import { sound } from '../audio.ts';
import { heroStill } from '../heroSprite.ts';
import { drawEmber, drawEmberShadow, drawGlow, EMBER, Sparks } from '../emberArt.ts';
import { newSpark, SPARK, stepSpark, type Spark } from '../littleSpark.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { aimOf, coalUp, newCoal, paceOf, stepCoal, TAP, type Coal, type CoalEvent, type TapCoalRow } from '../tapCoal.ts';

/** the moments a line may wait on */
export const TAP_MOMENTS = { comes: 'coal:comes', tap: 'coal:tap', belt: 'coal:belt', lit: 'coal:lit' } as const;
/** its tune: one note higher for each tap (semitones over middle C) */
const TUNE = [0, 2, 4, 7, 9, 12, 14, 16] as const;
/** the light in the dark shows this long before it comes (s) */
const TELL = 0.34;
/** he bends to look at the first one: how long that takes (s), how far (rad) */
const LOOK = { bends: 0.3, lean: 0.17, /** its flame sinks low there */ flame: 0.05 } as const;

export class TapCoalPiece implements StagePiece {
  readonly kind = 'tapCoal';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly runs: Coal[];
  readonly log: Array<{ t: number; row: number; what: CoalEvent | 'hot'; loft: number }> = [];
  readonly sparks = new Sparks();
  /** each noise it made, by name (a test counts them) */
  readonly heard: string[] = [];
  private readonly events: CoalEvent[] = [];
  private readonly him = { x: 0, y: 0, facing: 1, grounded: true };
  private swings = -1;
  private hit: { t: number; kind: 'tap' | 'belt' } | null = null;
  private cool = 0;
  /** how long the view has been opening for the first (s) */
  private opens = 0;
  /** squashed on the ground (1: round) */
  private squash = 1;
  /** seconds since the last tap: its ring */
  private ring = { t: 9, x: 0, y: 0, big: false };
  /** the little one that comes with him, by row; and how the lamp swings that was knocked on (s left) */
  readonly little = new Map<number, Spark>();
  private readonly knock = new Map<number, number>();
  private was = { x: 0, y: 0, vx: 0, vy: 0 };
  /** the light at the pole, where a tap would send it now: how plain, how high */
  private aimed = 0;
  private aimUp = 0;
  private aimIn = false;

  /** Dot has said her line; and how long he has been looking down at the first one, at his foot (s; -1: not) */
  private told = false;
  private idle = 0;
  private looks = -1;

  constructor(readonly rows: readonly TapCoalRow[]) { this.runs = rows.map(newCoal); }

  private say(name: string, play: () => void) { this.heard.push(name); play(); }

  step(dt: number, host: PieceHost) {
    const p = host.player, n = host.swings ?? 0;
    if (this.swings < 0) this.swings = n;
    // (a swing is live from his thumb on, a little longer than his fist: he may be early)
    // (which blow it is, he shows one step later: the engine writes his pose after the swing begins)
    let live: 'tap' | 'belt' | null = null;
    // (and one already live stays live, however fast he taps)
    const again = n !== this.swings && !!this.hit;
    if (n !== this.swings) { this.swings = n; this.hit = { t: TAP.swing, kind: 'tap' }; if (again) live = 'tap'; }
    else if (this.hit) { if ((this.hit.t -= dt) <= 0) this.hit = null; else { const m = p.attackMove ?? ''; if (m === 'mega' || (m.startsWith('kick') && p.grounded)) this.hit.kind = 'belt'; live = this.hit.kind; } }
    this.cool = Math.max(0, this.cool - dt);
    this.ring.t += dt;
    this.squash += (1 - this.squash) * Math.min(1, dt * 14);
    this.sparks.step(dt);
    for (const [i, s] of this.knock) this.knock.set(i, Math.max(0, s - dt));
    for (const [i, q] of this.little) {
      const r = this.rows[i], ev = stepSpark(q, dt, p.x, r.floor, r.mat!);
      if (ev === 'out') this.say('out', () => sound.playRoadStep(19)); else if (ev === 'lies') this.say('lies', () => sound.playRoadStep(7));
      if (ev === 'hop' && host.view.x < q.x && q.x < host.view.x + host.view.w) this.sparks.burst(q.x0, r.floor - 2, 1, 40, true);
    }
    Object.assign(this.him, { x: p.x, y: p.y, facing: p.facing, grounded: p.grounded });
    { const i = this.rows.findIndex((r, k) => !!r.tells && !this.runs[k].taps && this.runs[k].phase === 'spot' && Math.abs(this.runs[k].x - p.x) < TAP.foot + 14); this.looks = i >= 0 && p.grounded && Math.abs(p.vx) < 5 && !host.steer && !p.ducking && !p.punching && !p.kicking ? Math.max(0, this.looks) + dt : -1; if (this.looks > 0) p.facing = this.runs[i].x < p.x ? -1 : 1; }
    this.rows.forEach((r, i) => {
      const c = this.runs[i], x0 = c.x, y0 = c.y, court = () => host.frame({ x0: r.x - 185, x1: Math.max(r.x + 235, r.from.x + 14), y0: r.floor - Math.max(270, (r.lamp?.up ?? 0) + 60), y1: r.floor + 70, still: 'both', wide: 1.4 });
      { const aim = aimOf(c, r, this.him, host.easy); this.aimed += ((aim ? 1 : 0) - this.aimed) * 0.35; this.aimIn = !!aim?.in; if (aim) this.aimUp += (aim.up - this.aimUp) * (this.aimed < 0.4 ? 1 : 0.6); }
      // (he does not see what it wants of him: Dot says it, once)
      if (r.tells && !c.taps && !this.told && (c.phase === 'hops' || c.phase === 'spot') && (this.idle += dt) >= TAP.told) { this.told = true; this.say('told', () => host.help?.(r.tells!, { key: `coal:tells:${i}`, about: 'coal', now: true })); }
      if (c.phase === 'lit') return;
      // (the first waits till the dark it comes out of is in the picture: the view opens as he comes up. A second at most)
      if (c.phase === 'wait' && Math.abs(p.x - r.x) < TAP.near) { court(); this.opens += dt; if (host.view.x + host.view.w < r.from.x + 6 && this.opens < 1) return; }
      stepCoal(c, r, dt, this.him, live, host.easy, this.events);
      this.was = { x: x0, y: y0, vx: (c.x - x0) / dt, vy: (c.y - y0) / dt };
      for (const ev of this.events) this.happens(ev, c, r, i, host);
      if (c.phase === 'wait') return;
      // (the picture stands still on the place while they play)
      if (Math.abs(p.x - r.x) < 420) court();
      this.touch(c, r, host);
    });
  }

  private happens(ev: CoalEvent, c: Coal, r: TapCoalRow, row: number, host: PieceHost) {
    this.log.push({ t: host.t, row, what: ev, loft: c.loft });
    const p = host.player;
    if (ev === 'comes') { this.say('comes', () => sound.playWhoosh()); host.moment?.(TAP_MOMENTS.comes); }
    else if (ev === 'lands') { this.squash = 0.72; this.sparks.burst(c.x, r.floor - 2, 7, 90, true); this.say('lands', () => sound.playPuzzle('land')); }
    else if (ev === 'hop' || ev === 'settles') this.squash = 0.84;
    else if (ev === 'tap' || ev === 'belt') {
      this.hit = null; host.helped?.('coal');
      if (Math.abs(this.was.x - p.x) > 8) p.facing = this.was.x > p.x ? 1 : -1;
      this.ring = { t: 0, x: this.was.x, y: this.was.y, big: ev === 'belt' };
      this.sparks.burst(this.was.x, this.was.y, ev === 'belt' ? 16 : 9 + Math.min(5, c.run), ev === 'belt' ? 330 : 210);
      host.shake(ev === 'belt' ? 0.34 : 0.1);
      this.say('hit', () => sound.playHitImpact(ev === 'belt'));
      if (ev === 'tap') this.say('note', () => sound.playRoadStep(TUNE[Math.min(TUNE.length - 1, c.taps - 1)]));
      host.moment?.(ev === 'tap' ? TAP_MOMENTS.tap : TAP_MOMENTS.belt);
    } else if (ev === 'rim') { this.knock.set(row, 0.9); this.sparks.burst(r.lamp!.x, r.floor - r.lamp!.up, 5, 90); this.say('rim', () => sound.playPuzzle('press')); }
    else if (ev === 'sniff') this.say('sniff', () => sound.playSniff());
    else if (ev === 'lit') { if (r.mat !== undefined) this.little.set(row, newSpark(r.lamp!.x, r.floor - r.lamp!.up)); this.sparks.burst(c.x, c.y, 18, 170); this.say('lit', () => sound.playRoadStep(TUNE[TUNE.length - 1])); host.moment?.(TAP_MOMENTS.lit); }
  }

  /** walked into: it is hot. He hops back from it, if there is room to; it stays where it is */
  private touch(c: Coal, r: TapCoalRow, host: PieceHost) {
    const p = host.player;
    if (this.cool > 0 || (c.phase !== 'hops' && c.phase !== 'spot') || Math.abs(c.x - p.x) > TAP.touch || p.y - c.y > TAP.touchUp || p.y < c.y - 6 || this.hit) return;
    const away = c.x > p.x ? -1 : 1, free = (d: number) => !host.platforms.some((q) => !q.broken && q.y < p.y - 14 && q.y + q.height > p.y - 60 && q.x < p.x + Math.max(0, d * 90) + 24 && q.x + q.width > p.x + Math.min(0, d * 90) - 24) && host.platforms.some((q) => !q.broken && Math.abs(q.y - r.floor) < 4 && p.x + d * 90 > q.x && p.x + d * 90 < q.x + q.width);
    this.cool = TAP.cool;
    host.toss?.(TAP.hopUp, free(away) ? away * TAP.hopBack : 0);
    this.sparks.burst(p.x + (c.x - p.x) / 2, p.y - 10, 6, 130);
    this.say('hot', () => sound.playPuzzle('land'));
    this.log.push({ t: host.t, row: this.rows.indexOf(r), what: 'hot', loft: 0 });
  }

  /** put back: what he has tapped is his; the coal comes again */
  respawn() { this.hit = null; this.opens = 0; this.runs.forEach((c, i) => { if (c.phase === 'lit') return; const n = newCoal(this.rows[i]); n.taps = Math.min(c.taps, this.rows[i].n - 1); this.runs[i] = n; }); }

  /** THE FIRST ONE LIES AT HIS FOOT, and he bends and looks down at it. Only how he is drawn: any touch of his thumb has him at once */
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    if (this.looks < 0) return false;
    const p = host.player, u = Math.min(1, this.looks / LOOK.bends), a = LOOK.lean * u * u * (3 - 2 * u);
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.facing, 1); ctx.rotate(a); const ok = heroStill(ctx, u < 0.4 ? 'idle' : 'skid'); ctx.restore();
    return ok;
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, w = v.w;
    this.rows.forEach((r, i) => {
      const c = this.runs[i];
      if (r.x + 700 < v.x || r.x - 700 > v.x + w) return;
      if (layer === 'world') {
        const k = this.knock.get(i) ?? 0;
        if (r.lamp) { ctx.save(); if (k > 0) { ctx.translate(r.lamp.x, r.floor); ctx.rotate(Math.sin(k * 22) * 0.045 * k); ctx.translate(-r.lamp.x, -r.floor); } this.lamp(ctx, r, c, host.t); ctx.restore(); }
        const q = this.little.get(i);
        if (q && q.phase !== 'in') drawEmberShadow(ctx, q.x, r.floor, SPARK.r, 1 - Math.min(1, (r.floor - q.y) / 120));
        // (where it will come down: from the moment it sets off)
        if (c.phase === 'come') drawEmberShadow(ctx, c.arc.x1, r.floor, TAP.r, Math.min(1, c.t / c.arc.T));
        else if (c.phase === 'hops' || c.phase === 'spot') drawEmberShadow(ctx, c.x, r.floor, TAP.r, 1 - Math.min(1, coalUp(c, r.floor) / 160));
        return;
      }
      const q = this.little.get(i);
      if (q && q.phase !== 'in') { const lies = q.phase === 'lies', k = lies ? 0.75 + 0.25 * Math.sin(q.t * 2.2) : 1; drawGlow(ctx, q.x, q.y, 40, 0.5 * k); drawEmber(ctx, q.x, q.y, SPARK.r, lies ? 0 : (q.x1 - q.x0) / q.T, 0, host.t, 0.7 * k, lies ? 0.8 : 1); }
      // (the light in the dark, at the picture's edge, before it comes)
      const soon = c.phase === 'away' ? 1 - ((c.sulks ? TAP.sulk : TAP.rest * paceOf(c.run, host.easy)) - (c.t - c.arc.T)) / TELL : c.phase === 'come' ? 1 - c.t / 0.3 : 0;
      if (soon > 0) drawGlow(ctx, Math.min(r.from.x, v.x + w - 26), r.floor - r.from.up, 84, soon);
      if (c.phase === 'wait' || c.phase === 'lit') { this.sparks.draw(ctx); return; }
      // (where it would go by the lamp if he hit it now: a small light at the pole, up and down with the coal; over the bowl it is big and the bowl shines: that one falls in)
      if (r.lamp && this.aimed > 0.05) { const ay = r.floor - Math.max(24, Math.min(r.lamp.up + 90, this.aimUp)), sure = this.aimIn; drawGlow(ctx, r.lamp.x, ay, sure ? 50 : 26, this.aimed * (sure ? 1 : 0.85)); drawEmber(ctx, r.lamp.x, ay, sure ? 7 : 4.5, 0, 0, host.t, sure ? 1 : 0.7); }
      // (it never leaves the picture: far off in the dark it is small, and waits there)
      drawEmber(ctx, c.x, c.y, TAP.r * (1 - 0.6 * c.far), this.was.vx, this.was.vy, host.t, r.tells && !c.taps && c.phase === 'spot' ? LOOK.flame : Math.min(1, 0.45 + 0.12 * c.run + (c.phase === 'lamp' ? 0.4 : 0)), this.squash);
      this.sparks.draw(ctx);
      if (this.ring.t < 0.22) { const u = this.ring.t / 0.22; ctx.strokeStyle = EMBER.heart; ctx.lineWidth = 6 * (1 - u) + 1; ctx.beginPath(); ctx.arc(this.ring.x, this.ring.y, (this.ring.big ? 30 : 18) + 40 * u, 0, Math.PI * 2); ctx.stroke(); }
    });
  }
  private lamp(ctx: CanvasRenderingContext2D, r: TapCoalRow, c: Coal, t: number) {
    const L = r.lamp!, y = r.floor - L.up, on = c.phase === 'lit';
    if (on) drawGlow(ctx, L.x, y, 170, 0.85 + 0.15 * Math.sin(t * 5));
    if (inEmber()) { paintLamp(ctx, L.x, y + 2, r.floor, 62, on ? 1 : 0, t); if (on) drawEmber(ctx, L.x, y - 4, TAP.r * 0.8, 0, 0, t, 1); return; }
    ctx.fillStyle = '#8b8a94'; ctx.fillRect(L.x - 5, y + 14, 10, L.up - 14); ctx.fillRect(L.x - 20, r.floor - 8, 40, 8);
    if (on) drawEmber(ctx, L.x, y, TAP.r, 0, 0, t, 1);
    ctx.fillStyle = '#8b8a94'; ctx.beginPath(); ctx.moveTo(L.x - 30, y + 2); ctx.lineTo(L.x + 30, y + 2); ctx.lineTo(L.x + 16, y + 24); ctx.lineTo(L.x - 16, y + 24); ctx.closePath(); ctx.fill();
  }
}
export const TAP_COAL_PIECE: PieceKind = { id: 'tapCoal', start: (stage) => (stage.tapCoals?.length ? new TapCoalPiece(stage.tapCoals) : null) };
