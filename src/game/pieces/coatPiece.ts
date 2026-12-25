/**
 * pieces/coatPiece — THE COAT OF WET MUD on the piece hook (ENG-W9HEAT for 9-6; mudCoat.ts has the rule, coatArt.ts the look; direct/lay.ts Beat.coat lays it). A wet coat and whoever sleeps in one say
 * so to the hot ground each step (heatGround.ts HeatDoor). It names no stage. `log`: what happened and when, for the tests.
 */
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { drawCool } from '../heatArt.ts';
import { drawCoated, drawHunter, drawPaw, drawPuddle, drawShorts, drawSplat, drawTired, warmCoat } from '../coatArt.ts';
import { COAT, COAT_MOMENTS, HUNTER, newCoatRun, stepCoat, type CoatEvent, type CoatLaid, type CoatRun } from '../mudCoat.ts';

/** the shade beside who sleeps: so far past each end of him (px) */
const BESIDE = 34;
export class CoatPiece implements StagePiece {
  readonly kind = 'coat';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  run: CoatRun;
  readonly log: Array<{ t: number; what: CoatEvent['what']; who: number }> = [];
  private readonly now: CoatEvent[] = [];
  private bump: PieceHurt | null = null;
  private splat = { x: 0, y: 0, t: -9 };
  constructor(readonly laid: CoatLaid) { this.run = newCoatRun(laid); }
  settle() { warmCoat(); }

  step(dt: number, host: PieceHost) {
    const p = host.player, r = this.run, heat = host.heat?.() ?? null, L = this.laid;
    this.bump = null; this.now.length = 0;
    stepCoat(L, r, dt, p, host.easy, this.now);
    for (const e of this.now) {
      this.log.push({ t: host.t, ...e });
      if (e.what === 'mud' || e.what === 'plop') { sound.playSplash(1); this.splat = { x: p.x, y: e.what === 'mud' ? p.y : p.y - 84, t: host.t }; host.moment?.(COAT_MOMENTS.mud); }
      else if (e.what === 'shivers') sound.playHiss(0);
      else if (e.what === 'pops') sound.playWhoosh();
      else if (e.what === 'takes') { sound.playHiss(1); host.moment?.(COAT_MOMENTS.takes); }
      else if (e.what === 'breaks' || e.what === 'falls') sound.playCrumble();
      else if (e.what === 'gives') sound.playSplash(2);
      else if (e.what === 'sleeps') { sound.playStoneSighs(1.2); host.moment?.(COAT_MOMENTS.sleeps); }
      else if (e.what === 'bump') this.bump = { amount: 1, fromX: r.hunters[e.who].x };
    }
    if (r.wet > 0) heat?.coolHim();
    L.hunters.forEach((h, i) => { this.lies(host, L.ids[i], r.hunters[i].phase === 'sleeps', h.x, h.y, HUNTER[h.who].w); if (h.gives !== undefined) this.lies(host, L.tired[i], r.hunters[i].given, h.gives, h.y, HUNTER.small.w); });
    // (after the paw a cloud comes, stands over him and goes along: shade, from somebody)
    if (r.paw >= COAT.plop) { CLOUD.x = p.x + 260 * Math.max(0, 1 - (r.paw - COAT.plop) / 1.1); CLOUD.y = L.paw!.y; heat?.coolNow(CLOUD.x - 90, CLOUD.x + 90, CLOUD.y); }
  }
  /** who sleeps is a floor, and shade */
  private lies(host: PieceHost, id: number, on: boolean, x: number, y: number, w: number) {
    const q = host.platforms.find((f) => f.id === id);
    if (q) q.broken = !on;
    if (on) host.heat?.()?.coolNow(x - w / 2 - BESIDE, x + w / 2 + BESIDE, y);
  }
  hurts() { return this.bump; }
  stops() { return this.run.paw >= 0 && this.run.paw < COAT.paw; }
  holdsHim() { return this.stops(); }
  /** (a lost life takes his coat; who sleeps sleeps on, and who is on his way with a coat has brought it) */
  respawn() { const r = this.run; r.wet = 0; r.dry = 0; r.safe = 0; r.paw = -1; this.bump = null; r.hunters.forEach((h, i) => { if (h.phase === 'sleeps' || h.phase === 'shy') return; const l = this.laid.hunters[i]; if (l.gives !== undefined && (h.phase === 'looks' || h.phase === 'brings' || h.phase === 'comes' || (h.phase === 'puts' && !h.given))) { h.given = true; h.x = l.x; h.phase = 'shy'; } else h.phase = h.phase === 'puts' ? 'sleeps' : 'ash'; h.t = 0; }); }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, L = this.laid, r = this.run, t = host.t, sees = (x: number, y: number) => x > v.x - 200 && x < v.x + v.w + 200 && y > v.y - 60 && y < v.y + v.h + 200;
    if (layer === 'world') {
      for (const q of L.puddles) if (sees(q.x, q.y)) drawPuddle(ctx, q);
      L.hunters.forEach((h, i) => { if (h.gives !== undefined && sees(h.gives, h.y)) drawTired(ctx, h.gives, h.y, r.hunters[i].given, t); });
      L.hunters.forEach((h, i) => { if (sees(r.hunters[i].x, h.y)) drawHunter(ctx, h, r.hunters[i], t); });
      if (L.paw) { drawPaw(ctx, L.paw.x, L.paw.y, r.paw); if (r.paw >= COAT.plop) drawCool(ctx, CLOUD, t, v.x, v.x + v.w); }
      return;
    }
    if (r.bare && r.wet <= 0 && r.dry <= 0) drawShorts(ctx, host.player, t);
    drawSplat(ctx, this.splat.x, this.splat.y, t - this.splat.t);
  }
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean { const r = this.run; return (r.wet > 0 || r.dry > 0) && drawCoated(ctx, host.player, r, host.t); }
}
const CLOUD = { kind: 'cloud' as const, x: 0, w: 180, y: 0 };
export const COAT_PIECE: PieceKind = { id: 'coat', start: (stage) => (stage.coat ? new CoatPiece(stage.coat) : null) };
