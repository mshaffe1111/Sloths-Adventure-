/**
 * pieces/dotPlacePiece — DOT'S PLACE running on a stage (dotPlace.ts, ENG-W6MUD; direct/lay.ts Beat.dot): while he is in a row's stretch she is drawn
 * here, in the stage, behind him; the guide draws no second Dot (DotLight.held, as pieces/clawPiece.ts and showPiece.ts) and her words come from where
 * she is. Off the rows she is the guide's again. All of it from the stage's rows; no stage id, world number or x of its own.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { DotLight } from '../dotLight.ts';
import { drawDotFrame, flyFrame, warmDot } from '../dotSprite.ts';
import { mudOf, type MudPiece } from './mudPiece.ts';
import { besideHim, DOT_HALF, EDGE, FLY, hitsBox, himBox, IDLE, NEAR, nextFor, rowAt, SIT, type Box, type DotRow } from '../dotPlace.ts';

/** her drawn size (dotSprite.ts scale, as pieces/showPiece.ts); how fast she keeps up beside him (1/s, px/s) */
export const DOT_K = 0.6;
const KEEP = 5.5, TOP = 620;
/** ducking a lump: this long before it is by her, for this long (s), this far down (px) */
const DUCK = { before: 0.2, lasts: 0.62, down: 46 } as const;
/** he has run at her this far (px) and she goes round behind him again */
const ROUND = 90;

export type DotMode = 'off' | 'beside' | 'fly' | 'sit' | 'leave';

export class DotPlacePiece implements StagePiece {
  readonly kind = 'dotPlace';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly rows: readonly DotRow[];
  mode: DotMode = 'off';
  x = NaN;
  y = NaN;
  face: -1 | 1 = 1;
  /** going first: the place she is at or flying to, and whether that is her last */
  at = 0;
  private row: DotRow | undefined;
  private side: -1 | 1 = -1;
  private t0 = 0;
  private from = { x: 0, y: 0, secs: 1 };
  private there = NaN;
  private satAt = 0;
  private hisX = 0;
  private hisAt = 0;
  private ran = 0;
  private back = false;
  private readonly to = { x: 0, y: 0 };
  private readonly off: Box[] = [];
  private readonly view: Box = { x0: 0, y0: 0, x1: 0, y1: 0 };

  /** she is ducking a lump of mud till then (game time) */
  private duck = -9;

  constructor(rows: readonly DotRow[], private readonly mud?: MudPiece) { this.rows = rows; warmDot(); }

  step(dt: number, host: PieceHost): void {
    this.move(dt, host);
    const m = this.mud;
    if (!m) return;
    m.dot.x = this.mode === 'beside' || this.mode === 'sit' ? this.x : NaN; m.dot.y = this.y;
    // (a lump of his comes at her: down she goes, over it goes, and she looks after it)
    if (!Number.isNaN(m.atDot)) { if (host.t > m.atDot - DUCK.before) { this.duck = m.atDot; m.atDot = NaN; } }
  }
  /** how far down she is ducked now (0..1) */
  private ducked(t: number): number { const s = t - (this.duck - DUCK.before); return s < 0 || s > DUCK.lasts ? 0 : Math.min(1, s / 0.12, (DUCK.lasts - s) / 0.2); }

  private move(dt: number, host: PieceHost): void {
    const p = host.player, v = host.view, row = rowAt(this.rows, p.x, p.y);
    this.view.x0 = v.x; this.view.x1 = v.x + v.w / v.zoom; this.view.y0 = v.y + 62 / v.zoom; this.view.y1 = v.y + v.h / v.zoom;
    this.off.length = 0;
    host.dangers?.(this.off);
    if (row !== this.row) this.enter(row, host);
    if (this.back) { this.back = false; if (row?.first) this.goTo(nextFor(row.first, p.x, p.y), host); }
    if (Math.abs(p.x - this.hisX) > 24) { this.hisX = p.x; this.hisAt = host.t; }
    if (this.mode === 'off') return;
    if (this.mode === 'leave') {
      this.x -= p.facing * 260 * dt; this.y -= 330 * dt;
      if (this.y < this.view.y0 - 60 || host.t - this.t0 > 1.4) this.mode = 'off';
      return;
    }
    if (this.mode === 'beside') { this.beside(dt, host); return; }
    const spots = this.row!.first!, s = spots[this.at];
    if (this.mode === 'fly') {
      const u = Math.min(1, (host.t - this.t0) / this.from.secs), e = u * u * (3 - 2 * u);
      this.x = this.from.x + (s.x - this.from.x) * e;
      this.y = this.from.y + (s.floor - SIT - this.from.y) * e - FLY.arc * Math.sin(Math.PI * e);
      if (Math.abs(s.x - this.from.x) > 4) this.face = s.x > this.from.x ? 1 : -1;
      if (u >= 1) { this.mode = 'sit'; this.there = NaN; this.satAt = host.t; }
      return;
    }
    // she sits, looks at him, and waits: until he is there, or already further on
    this.face = p.x >= this.x ? 1 : -1;
    let reached = -1;
    if (p.grounded && !p.climbing) for (let i = this.at; i < spots.length; i++) {
      const q = spots[i], on = host.platforms.find((f) => f.id === host.standingOnId);
      if (Math.abs(p.y - q.floor) <= FLY.feet && (Math.abs(p.x - q.x) <= FLY.near || (on && on.width < 420 && q.x >= on.x && q.x <= on.x + on.width && Math.abs(on.y - q.floor) < 2))) reached = i;
    }
    if (reached < 0) this.there = NaN;
    else if (Number.isNaN(this.there)) this.there = host.t;
    if (reached >= 0 && reached < spots.length - 1 && host.t - this.there >= FLY.beat) { this.goTo(reached + 1, host); return; }
    if (reached > this.at) { this.goTo(reached, host); return; }
    // (he came down past her, on none of her places: she is not left behind)
    if (reached < 0 && p.grounded && !p.climbing) { const n = nextFor(spots, p.x, p.y); if (n > this.at) { this.goTo(n, host); return; } }
    this.x = s.x;
    this.y = s.floor - SIT;
    const idle = Math.max(this.hisAt, this.satAt);
    if (reached < 0 && host.t - idle > IDLE.after) { const h = ((host.t - idle - IDLE.after) % IDLE.every) / 0.34; if (h < 1) this.y -= 15 * Math.sin(Math.PI * h); }
    // at her last place she is never under him: a step to the side of him, or up on nothing at his ear
    if (reached === spots.length - 1 && hitsBox(this.x, this.y, himBox(p.x, p.y))) {
      const on = host.platforms.find((f) => f.id === host.standingOnId), d = this.x >= p.x ? 1 : -1;
      for (const k of [d, -d]) { const x = p.x + k * (30 + DOT_HALF.w + 2); if (on && x > on.x + 14 && x < on.x + on.width - 14) { this.x = x; this.face = k > 0 ? -1 : 1; return; } }
      this.y = p.y - 96 - DOT_HALF.h;
    }
  }

  private enter(row: DotRow | undefined, host: PieceHost): void {
    const p = host.player, was = this.mode;
    this.row = row;
    if (!row || row.near === 'gone') { if (was !== 'off') { this.mode = 'leave'; this.t0 = host.t; } return; }
    if (was === 'off') {
      // (she comes in from behind him, or is there already as the level starts)
      this.side = p.facing > 0 ? -1 : 1;
      this.x = host.t < 0.5 ? p.x + this.side * 70 : this.side < 0 ? this.view.x0 - 40 : this.view.x1 + 40;
      this.y = p.y - 130;
    }
    this.side = this.x >= p.x ? 1 : -1;
    if (row.first) this.goTo(nextFor(row.first, p.x, p.y), host);
    else this.mode = 'beside';
  }
  private goTo(i: number, host: PieceHost): void {
    const s = this.row!.first![i], d = Math.hypot(s.x - this.x, s.floor - SIT - this.y);
    this.at = i;
    this.mode = 'fly';
    this.t0 = host.t;
    this.there = NaN;
    this.from.x = this.x; this.from.y = this.y;
    this.from.secs = Math.max(FLY.least, Math.min(FLY.most, d / FLY.v));
  }
  private beside(dt: number, host: PieceHost): void {
    const p = host.player, near = this.row!.near as number;
    // which side of him: at his ear, behind his head; further off, behind him the way he goes (he has to mean it: she does not flit about)
    if (p.vx * this.side > 40) this.ran += Math.abs(p.vx) * dt; else if (p.vx * this.side < -40) this.ran = 0;
    if (this.ran > ROUND) { this.side = this.side > 0 ? -1 : 1; this.ran = 0; }
    besideHim(p.x, p.y, this.side, near, this.view, host.platforms, this.off, this.to);
    // (going round him she goes over his head, never across his face)
    const cross = (this.x - p.x) * (this.to.x - p.x) < 0;
    const ty = cross || (Math.abs(this.x - p.x) < NEAR.least - 4 && Math.abs(this.to.x - p.x) >= NEAR.least) ? Math.min(this.to.y, p.y - 100 - DOT_HALF.h) : this.to.y;
    const lift = cross && this.y > p.y - 96 - DOT_HALF.h && Math.abs(this.x - p.x) < 90 ? 0 : 1;
    const k = 1 - Math.exp(-dt * KEEP), cap = TOP * dt;
    this.x += Math.max(-cap, Math.min(cap, (this.to.x - this.x) * k)) * lift;
    this.y += Math.max(-cap, Math.min(cap, (ty - this.y) * k * (cross ? 1.8 : 1)));
    // (the picture never leaves her behind at its edge, half out of it)
    if (p.x > this.view.x0 && p.x < this.view.x1 && Math.abs(this.x - p.x) < 500) this.x = Math.max(this.view.x0 + EDGE, Math.min(this.view.x1 - EDGE, this.x));
    // (he runs at her, or turns: she is never caught on his head: beside it, or over it)
    const near0 = 26 + DOT_HALF.w, dx = this.x - p.x;
    if (Math.abs(dx) < near0 && this.y > p.y - 96 - DOT_HALF.h && this.y < p.y) { if (dx * this.side > 24) this.x = p.x + this.side * near0; else this.y = p.y - 96 - DOT_HALF.h; }
    const gone = Math.abs(this.x - p.x) > 900 || Math.abs(this.y - p.y) > 900;
    if (gone) { this.x = this.to.x; this.y = this.to.y; }
    this.face = Math.abs(p.vx) > 60 ? (p.vx > 0 ? 1 : -1) : p.x >= this.x ? 1 : -1;
  }
  /** put back by a fall: she is where he can find her, at the next place on from him */
  respawn(): void { this.back = true; }

  /** she is on the stage now */
  get out(): boolean { return this.mode !== 'off'; }
  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost): void {
    if (this.mode === 'off') return;
    const sit = this.mode === 'sit', d = this.ducked(host.t), bob = (this.mode === 'beside' ? Math.sin(host.t * 3.8) * 3 : 0) + (sit ? 8 : DUCK.down) * d;
    // (the picture has moved on since her step: just over its side she is held whole at it)
    const v = host.view, l = v.x + EDGE, r = v.x + v.w / v.zoom - EDGE, x = this.mode === 'beside' ? (this.x < l && this.x > l - 120 ? l : this.x > r && this.x < r + 120 ? r : this.x) : this.x;
    if (!drawDotFrame(ctx, d > 0 ? 'flinch' : sit ? 'perch' : flyFrame(host.t), x, this.y + bob, DOT_K, this.face)) {
      ctx.fillStyle = '#10b981';
      ctx.beginPath(); ctx.arc(x, this.y, 11, 0, Math.PI * 2); ctx.fill();
    }
  }
  dotLight(_host: PieceHost, out: DotLight): void {
    // (gone is gone: no Dot of the guide's either; a line is still said, by nobody seen)
    const gone = this.mode === 'off' && this.row?.near === 'gone';
    if (this.mode === 'off' && !gone) return;
    out.on = true; out.held = true; out.x = gone ? NaN : this.x; out.y = gone ? NaN : this.y;
  }
}

export const DOT_PLACE_PIECE: PieceKind = { id: 'dotPlace', start: (stage: GeneratedStage) => (stage.dotPlaces?.length ? new DotPlacePiece(stage.dotPlaces, mudOf.get(stage)) : null) };
