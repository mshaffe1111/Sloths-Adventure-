/**
 * pieces/coatPiece — THE COAT OF WET MUD on the piece hook (ENG-W9HEAT for 9-6; mudCoat.ts has the rule, coatArt.ts the look; direct/lay.ts Beat.coat lays it). A wet coat and whoever sleeps in one say
 * so to the hot ground each step (heatGround.ts HeatDoor). It names no stage. `log`: what happened and when, for the tests.
 */
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { drawCool, drawStoryHim } from '../heatArt.ts';
import { drawCoated, drawHoldsOut, drawHunter, drawPaw, drawPuddle, drawShorts, drawSplat, drawTired, warmCoat } from '../coatArt.ts';
import { COAT, COAT_MOMENTS, HUNTER, newCoatRun, stepCoat, type CoatEvent, type CoatLaid, type CoatRun } from '../mudCoat.ts';

/** the shade beside who sleeps: so far past each end of him (px) */
const BESIDE = 34;
export class CoatPiece implements StagePiece {
  readonly kind = 'coat';
  /** (Easy: a bump only throws him back) */
  readonly neverOnEasy = true;
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  run: CoatRun;
  readonly log: Array<{ t: number; what: CoatEvent['what']; who: number }> = [];
  private readonly now: CoatEvent[] = [];
  private bump: PieceHurt | null = null;
  private splat = { x: 0, y: 0, t: -9 };
  /** he steps aside after a coat is taken, looks at his shorts, then at us: from x to x, for so long now; `held`: the first time */
  private aside: { from: number; to: number; t: number; held: boolean } | null = null;
  private seen = false;
  constructor(readonly laid: CoatLaid, /** each hunter: a wall stands at his right end as he sleeps */ private readonly walls: readonly boolean[] = []) { this.run = newCoatRun(laid); }
  settle() { warmCoat(); }

  step(dt: number, host: PieceHost) {
    const p = host.player, r = this.run, heat = host.heat?.() ?? null, L = this.laid;
    this.bump = null; this.now.length = 0;
    HIM.x = p.x; HIM.y = p.y; HIM.grounded = this.grounded = p.grounded; HIM.still = Math.abs(p.vx) < 12 && !host.steer && !this.aside;
    stepCoat(L, r, dt, HIM, host.easy, this.now);
    for (const e of this.now) {
      this.log.push({ t: host.t, ...e });
      if (e.what === 'mud' || e.what === 'plop') { sound.playSplash(1); this.splat = { x: p.x, y: e.what === 'mud' ? p.y : p.y - 84, t: host.t }; host.moment?.(COAT_MOMENTS.mud); }
      else if (e.what === 'shivers') sound.playHiss(0);
      else if (e.what === 'pops') sound.playWhoosh();
      else if (e.what === 'given') { sound.playSplash(2); sound.playStoneSighs(1); host.moment?.(COAT_MOMENTS.takes); this.aside = { from: p.x, to: L.hunters[e.who].gives! + COAT.aside.small, t: 0, held: !this.seen }; this.seen = true; }
      else if (e.what === 'takes') { sound.playHiss(1); host.moment?.(COAT_MOMENTS.takes); const h = L.hunters[e.who]; this.aside = { from: p.x, to: this.liesAt(e.who) + COAT.aside[h.who], t: 0, held: !this.seen }; this.seen = true; }
      else if (e.what === 'gives') sound.playSplash(2);
      else if (e.what === 'sleeps') { sound.playStoneSighs(1.2); host.moment?.(COAT_MOMENTS.sleeps); }
      else if (e.what === 'bump') { const x = r.hunters[e.who].x; if (host.easy) { sound.playLand(0.8); host.toss?.(300, p.x < x ? -190 : 190); } else this.bump = { amount: 1, fromX: x }; }
    }
    this.stepAside(dt, host);
    // (nor is he warmed while he is made to stand there)
    if (r.on || this.aside) heat?.coolHim();
    this.watch(host);
    L.hunters.forEach((h, i) => { this.lies(host, L.ids[i], r.hunters[i].phase === 'sleeps', r.hunters[i].x, h.y, HUNTER[h.who].w); if (h.gives !== undefined) this.lies(host, L.tired[i], r.hunters[i].given, h.gives, h.y, HUNTER.small.w); });
    // (after the paw a cloud comes, stands over him and goes along: shade, from somebody)
    if (r.paw >= COAT.plop) { CLOUD.x = p.x + 260 * Math.max(0, 1 - (r.paw - COAT.plop) / 1.1); CLOUD.y = L.paw!.y; heat?.coolNow(CLOUD.x - 90, CLOUD.x + 90, CLOUD.y, true); }
  }
  /** where he will lie: here, or (one who follows, near the end of his way) up at the wall */
  private liesAt(i: number): number { const h = this.laid.hunters[i], s = this.run.hunters[i], end = h.follows?.[1]; return end !== undefined && (h.gives === undefined || s.given) && end - s.x < COAT.shuffles ? end : s.x; }
  /** one step to the side he goes on to: whoever has the coat keeps his face free */
  private stepAside(dt: number, host: PieceHost) {
    const a = this.aside, p = host.player;
    if (!a) return;
    if (a.t === 0) { if (!p.grounded) return; a.from = p.x; }
    a.t += dt;
    if (a.t <= COAT.steps + dt) { const u = Math.min(1, a.t / COAT.steps); p.x = a.from + (a.to - a.from) * u * (2 - u); p.vx = 0; p.facing = -1; }
    // (he goes on when he likes; only the first time he is held till he has looked at us)
    else if (a.t > COAT.us || (!a.held && (Math.abs(p.vx) > 12 || !p.grounded))) this.aside = null;
  }
  /** a coat is handed on: the picture stays with him till he is home again, as long as Pokey is near; it never cuts */
  private watch(host: PieceHost) {
    const p = host.player;
    this.laid.hunters.forEach((h, i) => {
      const s = this.run.hunters[i];
      if (h.gives === undefined || !(s.phase === 'looks' || s.phase === 'brings' || s.phase === 'comes' || (s.phase === 'puts' && !s.given)) || Math.abs(p.x - s.x) > 520 || Math.abs(p.y - h.y) > 200) return;
      BOX.x0 = Math.min(p.x - 40, h.gives - 70, s.x - 80); BOX.x1 = Math.max(p.x + 40, s.x + 90); BOX.y0 = h.y - 190; BOX.y1 = h.y + 40;
      host.frame(BOX);
    });
  }
  /** he holds the coat out */
  private get holds(): boolean { return this.run.on && this.run.hold > COAT.give.shows && this.grounded; }
  private grounded = false;
  /** what he does aside now: he looks down, he looks at us; null: neither */
  private get looks(): 'look_down' | 'shock' | null { const a = this.aside; return !a || a.t <= COAT.steps ? null : a.t < COAT.down ? 'look_down' : 'shock'; }
  /** who sleeps is a floor, and shade */
  private lies(host: PieceHost, id: number, on: boolean, x: number, y: number, w: number) {
    const q = host.platforms.find((f) => f.id === id);
    if (q) { q.broken = !on; if (on) q.x = x - q.width / 2; }
    if (on) host.heat?.()?.coolNow(x - w / 2 - BESIDE, x + w / 2 + BESIDE, y, true);
  }
  hurts() { return this.bump; }
  stops() { const a = this.aside; return (this.run.paw >= 0 && this.run.paw < COAT.paw) || (!!a && a.t > 0 && a.t < (a.held ? COAT.us : COAT.steps)); }
  holdsHim() { return this.stops(); }
  /** (a lost life takes his coat; who sleeps sleeps on, and who is on his way with a coat has brought it) */
  respawn() { const r = this.run; r.on = false; r.hold = 0; r.at = -1e9; this.aside = null; r.safe = 0; r.paw = -1; this.bump = null; r.hunters.forEach((h, i) => { if (h.phase === 'sleeps' || h.phase === 'shy') return; if (h.phase === 'follows') { h.phase = 'shy'; h.t = 0; return; } const l = this.laid.hunters[i]; if (l.gives !== undefined && (h.phase === 'looks' || h.phase === 'brings' || h.phase === 'comes' || (h.phase === 'puts' && !h.given))) { h.given = true; h.x = l.x; h.phase = 'shy'; } else h.phase = h.phase === 'puts' ? 'sleeps' : 'ash'; h.t = 0; }); }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, L = this.laid, r = this.run, t = host.t, sees = (x: number, y: number) => x > v.x - 200 && x < v.x + v.w + 200 && y > v.y - 60 && y < v.y + v.h + 200;
    if (layer === 'world') {
      for (const q of L.puddles) if (sees(q.x, q.y)) drawPuddle(ctx, q);
      L.hunters.forEach((h, i) => { if (h.gives !== undefined && sees(h.gives, h.y)) drawTired(ctx, h.gives, h.y, r.hunters[i].given, t); });
      L.hunters.forEach((h, i) => { if (sees(r.hunters[i].x, h.y)) drawHunter(ctx, h, r.hunters[i], t, this.walls[i], host.player.x); });
      if (L.paw) { drawPaw(ctx, L.paw.x, L.paw.y, r.paw); if (r.paw >= COAT.plop) drawCool(ctx, CLOUD, t, v.x, v.x + v.w); }
      return;
    }
    if ((r.bare && !r.on) || this.holds) drawShorts(ctx, host.player, t, !!this.looks || this.holds);
    drawSplat(ctx, this.splat.x, this.splat.y, t - this.splat.t);
  }
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    const look = this.looks, p = host.player;
    if (look && p.grounded) return drawStoryHim(ctx, p, look);
    if (this.holds) return drawHoldsOut(ctx, p, this.run.to, (this.run.hold - COAT.give.shows) / (COAT.give.busy - COAT.give.shows), host.t);
    return this.run.on && drawCoated(ctx, p, host.t);
  }
}
const HIM = { x: 0, y: 0, grounded: false, still: false };
const BOX = { x0: 0, x1: 0, y0: 0, y1: 0 };
const CLOUD = { kind: 'cloud' as const, x: 0, w: 180, y: 0 };
export const COAT_PIECE: PieceKind = { id: 'coat', start: (stage) => (stage.coat ? new CoatPiece(stage.coat, stage.coat.hunters.map((h) => { const x = h.x + HUNTER[h.who].w / 2; return stage.platforms.some((q) => q.x >= x - 2 && q.x < x + 16 && q.y < h.y - 60); })) : null) };
