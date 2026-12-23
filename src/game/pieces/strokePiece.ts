/**
 * pieces/strokePiece — HIS CLIMB PAINTS THE PICTURE, running (stroke.ts the rules, strokeArt.ts the drawing; ENG-W6STROKE). Laid by
 * direct/lay.ts DirectLayout.stroke. It keeps his line as he goes, lets the colour in round it, says where the paper is still solid (the engine
 * leaves the forest under it undrawn: `hides`), and at the door shows the whole climb (the clear card waits; a tap ends it).
 * It costs him nothing and asks nothing of him: no bot needs to know it is there.
 */
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { PlayerState } from '../types.ts';
import { drawHeroSloth } from '../vectorArt.ts';
import { LOOK_BACK, lookBackSecs, PaperGrid, PICTURE, STROKE, StrokeLine, type StrokePaint, type StrokeRow } from '../stroke.ts';
import { Brush, drawBlot, drawInk, drawStorey, deepAt, freeInk, hueAt, INK, inkBytes, inkPieces, PaperSheet, Picture, warmBlots, warmFront, warmInk, type Dab, type InkPiece } from '../strokeArt.ts';

/** for the cost runs alone (direct/strokeHarness.ts). `on`: the same climb with no paper, no line and every root painted; `air`: and the screen's leaves and fireflies left
 *  out, as the paper leaves them; `walked`: this road is behind him
 *  already as the stage starts (his feet), so a check that sets him down anywhere sees the coloured picture */
export const BARE: { on: boolean; air?: boolean; walked: ReadonlyArray<readonly [number, number]> | null } = { on: false, walked: null };

/** he is never drawn smaller than this in the look back (a share of his size) */
const HIM = 0.5;
const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

export class StrokePiece implements StagePiece {
  readonly kind = 'stroke';
  readonly layers: readonly PieceLayer[] = ['far', 'back', 'world', 'glow'];
  readonly paint: StrokePaint;
  readonly line = new StrokeLine();
  readonly grid: PaperGrid;
  readonly pieces: InkPiece[];
  private readonly brush: Brush;
  private readonly sheet: PaperSheet | null;
  /** the whole climb, small: none until he nears the top */
  private picture: Picture | null = null;
  /** dabs still soaking in, and how many there have been */
  readonly dabs: Dab[] = [];
  dabN = 0;
  private lastDab = { x: -1e9, y: -1e9 };
  /** 'storey': the front of the colour now, and where it is going (world y) */
  front: number;
  private frontTo: number;
  private frontFrom: number;
  private frontT = 1;
  private px = NaN;
  private py = NaN;
  /** how high he was when he left his footing (the least y since) */
  private high = NaN;
  /** seconds into the look back, NaN: not yet */
  back = NaN;
  private from = { x: 0, y: 0 };
  private roll = NaN;
  /** him, small, running up his own line in it */
  private him: PlayerState | null = null;

  constructor(readonly row: StrokeRow, world: { width: number; height: number }, private readonly bare = BARE.on) {
    this.paint = row.paint ?? 'patch';
    this.grid = new PaperGrid(world.width, world.height);
    this.pieces = inkPieces(row.roots ?? [], row.climbs ?? []);
    this.brush = new Brush(this.line, row);
    this.sheet = this.paint === 'storey' ? null : new PaperSheet(world.width, world.height, row, this.paint === 'band');
    this.front = this.frontTo = this.frontFrom = row.foot + 40;
    warmBlots();
    if (this.paint === 'storey') warmFront();
    warmInk(this.pieces);
    if (bare) for (const q of this.pieces) { q.on = true; q.k = 1; }
    else if (BARE.walked) this.walk(BARE.walked);
  }
  /** over bare paper hang no leaves, no fireflies and no dark edge: the engine's overlay is left undrawn */
  get bareAir(): boolean { return !this.bare || !!BARE.air; }
  /** what it holds in memory (bytes) */
  memory() { return { line: this.line.bytes, paper: this.sheet?.bytes ?? 0, picture: this.picture?.bytes ?? 0, ink: inkBytes() }; }

  /** the box of the view (world px) where nothing behind the paper can show, or none */
  hides(v: { x0: number; x1: number; y0: number; y1: number }): { x0: number; x1: number; y0: number; y1: number } | null {
    if (this.bare) return null;
    if (this.back > LOOK_BACK.in || this.paint === 'band') return v;
    if (this.paint === 'storey') return this.front > v.y0 ? { x0: v.x0, x1: v.x1, y0: v.y0, y1: Math.min(v.y1, this.front) } : null;
    return this.grid.box(v.x0, v.x1, v.y0, v.y1);
  }
  /** how much colour there is at (x, y), 0 ink .. 1 painted: for another piece's own two pictures */
  colourAt(x: number, y: number): number {
    if (this.paint === 'storey') return ease((y - this.front) / 120);
    const C = STROKE.cell, i = Math.floor(x / C), j = Math.floor(y / C);
    return i < 0 || j < 0 || i >= this.grid.cols || j >= this.grid.rows ? 0 : this.grid.touched[j * this.grid.cols + i];
  }

  step(dt: number, host: PieceHost) {
    const p = host.player;
    if (this.back >= 0) { this.back += dt; return; }
    const x = p.x, y = p.y - STROKE.up;
    if (!Number.isNaN(this.px) && Math.hypot(x - this.px, y - this.py) > STROKE.put) { this.line.add(this.px, this.py); this.line.blot(this.px, this.py + STROKE.up * 0.6); this.line.up(); this.high = NaN; }
    if (p.grounded || p.climbing || p.hanging || p.isVineSwinging || p.swim) {
      if (p.grounded && y - this.high > STROKE.drop) this.line.blot(x, p.y - 6);
      this.high = y;
    } else this.high = Number.isNaN(this.high) ? y : Math.min(this.high, y);
    this.px = x; this.py = y;
    this.line.add(x, y);
    if (Math.hypot(x - this.lastDab.x, y - this.lastDab.y) >= STROKE.dab) this.dab(x, y);
    for (let i = this.dabs.length - 1; i >= 0; i--) if ((this.dabs[i].age += dt) > STROKE.soak + 0.2) this.dabs.splice(i, 1);
    if (this.paint === 'storey') this.stepFront(dt, p.grounded || p.climbing ? y : Infinity);
    if (!this.picture && y < this.row.foot - (this.row.foot - this.row.top) * PICTURE.from) this.picture = new Picture(this.row);
    // (a root takes its colour over the time a dab soaks)
    for (const q of this.pieces) if (q.on && q.k < 1) q.k = Math.min(1, q.k + dt / STROKE.soak);
  }
  private walk(way: ReadonlyArray<readonly [number, number]>) {
    for (const [x, y] of way) {
      this.line.add(x, y - STROKE.up);
      if (Math.hypot(x - this.lastDab.x, y - STROKE.up - this.lastDab.y) >= STROKE.dab) { this.dab(x, y - STROKE.up); this.sheet?.press(this.dabs[0], 1, this.dabN); this.dabs.length = 0; }
      if (this.paint === 'storey') this.stepFront(9, y);
    }
    for (const q of this.pieces) if (q.on) q.k = 1;
    this.line.up();
  }
  private dab(x: number, y: number) {
    this.lastDab.x = x; this.lastDab.y = y;
    const r = this.paint === 'band' ? STROKE.band : STROKE.round;
    this.dabs.push({ x, y, age: 0 });
    this.dabN++;
    this.grid.touch(x, y, r + 40);
    if (this.paint !== 'storey') for (const q of this.pieces) if (!q.on && Math.hypot(x - Math.max(q.mx0, Math.min(q.mx1, x)), y - q.my) < r * 0.8) q.on = true;
  }
  private stepFront(dt: number, y: number) {
    const S = STROKE.storey, want = Math.max(this.row.top - 400, this.row.foot - Math.ceil((this.row.foot - y - STROKE.up) / S + 0.35) * S - 60);
    if (y < Infinity && want < this.frontTo - 1) { this.frontFrom = this.front; this.frontTo = want; this.frontT = 0; }
    if (this.frontT < 1) { this.frontT = Math.min(1, this.frontT + dt / STROKE.rise); this.front = this.frontFrom + (this.frontTo - this.frontFrom) * ease(this.frontT); }
    for (const q of this.pieces) if (q.my > this.front + 60) q.on = true;
  }

  // ───────────── the door
  exit(host: PieceHost) {
    if (this.bare || this.back >= 0) return;
    const v = host.view;
    this.back = 0;
    this.him = { ...host.player, vx: 0, vy: 0, grounded: true, climbing: false, facing: 1 };
    this.from = { x: v.x, y: v.y };
    this.picture ??= new Picture(this.row);
  }
  skip() { if (this.back >= 0) this.back = Math.max(this.back, lookBackSecs); }
  exitHolds(): boolean { return this.back >= 0 && this.back < lookBackSecs; }

  // ───────────── drawing
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, vw = v.w, vh = v.h;
    if (layer === 'glow') { if (this.back >= 0) this.drawBack(ctx, host); return; }
    if (this.back > LOOK_BACK.in || (this.bare && layer !== 'back')) return;
    if (layer === 'far') {
      this.picture?.paint(this.line, this.pieces, 3, false);
      this.dabs.forEach((d, i) => this.sheet?.press(d, Math.min(1, d.age / STROKE.soak), this.dabN - this.dabs.length + i));
      if (this.sheet) this.sheet.draw(ctx, v.x, v.y, vw, vh);
      else drawStorey(ctx, this.front, v.x, v.y, vw, vh);
      return;
    }
    const box = { x0: v.x - 20, x1: v.x + vw + 20, y0: v.y - 20, y1: v.y + vh + 20 };
    if (layer === 'back') { drawInk(ctx, this.pieces, box); return; }
    this.line.blots.forEach((b, i) => { if (b.x > box.x0 - 80 && b.x < box.x1 + 80 && b.y > box.y0 - 80 && b.y < box.y1 + 80) drawBlot(ctx, i, b.x, b.y, hueAt((this.row.foot - b.y) / (this.row.foot - this.row.top))); });
    this.brush.draw(ctx, box, { x: host.player.x, y: host.player.y - STROKE.up });
  }
  private drawBack(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const v = host.view, vw = v.w, vh = v.h, r = this.row, L = LOOK_BACK;
    this.picture?.paint(this.line, this.pieces, 12, true);
    const pic = this.picture?.cv;
    if (!pic) return;
    // (in view px. `fit`: all of it in the view, under the hearts)
    const w = r.x1 - r.x0, h = r.foot - r.top, wide = vw > vh, fit = Math.min((vw * 0.94) / w, (vh * (wide ? 0.84 : 0.8)) / h), X1 = (vw - w * fit) / 2, Y1 = vh * (wide ? 0.13 : 0.15) + (vh * (wide ? 0.84 : 0.8) - h * fit) / 2;
    const t0 = L.in + (wide ? 0 : L.back), go = Math.min(1, Math.max(0, (this.back - t0) / L.line)), n = Math.round(this.line.n * go);
    let s = fit, x = X1, y = Y1;
    if (wide) {
      // the scroll rolls up with the tip of the line, never past its own ends, and draws back at the last
      const S = (vw * L.wide) / w, tip = this.line.xy[Math.max(0, n - 1) * 2 + 1], want = vh * 0.55 - (tip - r.top) * S, u = ease((this.back - t0 - L.line) / L.back);
      const low = vh * 0.97 - h * S, y0 = Math.max(low, Math.min(vh * 0.13, want));
      this.roll = Number.isNaN(this.roll) ? y0 : this.roll + (y0 - this.roll) * 0.14;
      s = Math.exp(Math.log(S) + (Math.log(fit) - Math.log(S)) * u);
      const a = (s - fit) / Math.max(1e-6, S - fit);
      x = (vw - w * s) / 2; y = Y1 + (this.roll - Y1) * a;
    } else {
      const u = ease((this.back - L.in * 0.5) / L.back), a = (s = Math.exp(Math.log(fit) * u), (s - fit) / Math.max(1e-6, 1 - fit));
      x = X1 + (r.x0 - this.from.x - X1) * a; y = Y1 + (r.top - this.from.y - Y1) * a;
    }
    ctx.globalAlpha = Math.min(1, this.back / L.in);
    ctx.fillStyle = INK.paper;
    ctx.fillRect(0, 0, vw, vh);
    // (only the part of it in view)
    const py0 = Math.max(0, -y / s), py1 = Math.min(h, (vh - y) / s), k0 = pic.height / h;
    if (py1 > py0) ctx.drawImage(pic, 0, py0 * k0, pic.width, (py1 - py0) * k0, x, y + py0 * s, w * s, (py1 - py0) * s);
    ctx.globalAlpha = 1;
    if (n < 2) return;
    // (one path a hue, only places a pixel or two apart: his line thin as it is there would vanish, so it is never under 3 px of the screen)
    const { xy, start } = this.line, k = s, ox = x - r.x0 * s, oy = y - r.top * s;
    ctx.lineWidth = Math.max(3 / v.zoom, STROKE.wide * s);
    ctx.lineCap = ctx.lineJoin = 'round';
    let hue = '', lx = 0, ly = 0;
    for (let i = 0; i < n; i++) {
      const X = xy[i * 2] * k + ox, Y = xy[i * 2 + 1] * k + oy, c = deepAt((r.foot - xy[i * 2 + 1]) / h);
      if (i && !start[i] && c === hue && Math.hypot(X - lx, Y - ly) < 2 && i < n - 1) continue;
      if (c !== hue) { if (hue) { if (!start[i]) ctx.lineTo(X, Y); ctx.stroke(); } hue = c; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(X, Y); } else if (start[i]) ctx.moveTo(X, Y); else ctx.lineTo(X, Y);
      lx = X; ly = Y;
    }
    ctx.stroke();
    this.line.blots.forEach((b, i) => { if (b.at <= n) drawBlot(ctx, i, b.x * k + ox, b.y * k + oy, deepAt((r.foot - b.y) / h), Math.max(0.2, s * 1.6) * (1 + 0.8 * Math.max(0, 1 - (n - b.at) / 6))); });
    ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
    this.drawHim(ctx, host, n - 1, k, ox, oy);
  }
  /** at the tip of the line, bigger than he would be (a true one is a speck): he goes the way he went */
  private drawHim(ctx: CanvasRenderingContext2D, host: PieceHost, i: number, k: number, ox: number, oy: number) {
    const p = this.him, { xy, start, n } = this.line;
    if (!p) return;
    const dx = i && !start[i] ? xy[i * 2] - xy[i * 2 - 2] : 0, dy = i && !start[i] ? xy[i * 2 + 1] - xy[i * 2 - 1] : 0, done = i >= n - 1, s = Math.max(k, HIM);
    if (Math.abs(dx) > 4) p.facing = dx > 0 ? 1 : -1;
    p.climbing = !done && Math.abs(dy) > Math.abs(dx) * 2;
    p.grounded = done || !p.climbing;
    p.vx = done || p.climbing ? 0 : 285 * p.facing;
    p.vy = p.climbing ? -200 : 0;
    p.x = p.y = 0;
    ctx.save();
    ctx.translate(xy[i * 2] * k + ox, xy[i * 2 + 1] * k + oy + STROKE.up * k);
    ctx.scale(s, s);
    drawHeroSloth(ctx, p, host.t + this.back);
    ctx.restore();
  }
  free() { this.sheet?.free(); this.picture?.free(); freeInk(); }
}

let last: StrokePiece | null = null;
export const STROKE_PIECE: PieceKind = {
  id: 'stroke',
  start(stage: GeneratedStage) {
    // (one play's pictures at a time: the last one's are let go now)
    last?.free();
    return (last = stage.stroke ? new StrokePiece(stage.stroke, { width: stage.config.levelWidth, height: stage.config.levelHeight }) : null);
  },
};
