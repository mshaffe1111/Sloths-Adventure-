/**
 * pieces/strokePiece — HIS CLIMB PAINTS THE PICTURE, running (stroke.ts the rules, strokeArt.ts the drawing; ENG-W6STROKE). Laid by
 * direct/lay.ts DirectLayout.stroke. It keeps his line as he goes, lets the colour in round it, says where the paper is still solid (the engine
 * leaves the forest under it undrawn: `hides`), and at the door shows the whole climb (the clear card waits; a tap ends it).
 * It costs him nothing and asks nothing of him: no bot needs to know it is there.
 */
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { OpenWaterRow } from '../openWater.ts';
import type { Platform, PlayerState, Vine } from '../types.ts';
import { drawHeroSloth } from '../vectorArt.ts';
import { LOOK_BACK, lookBackSecs, PaperGrid, STROKE, StrokeLine, wideAt, type InkSun, type StrokeRow } from '../stroke.ts';
import { drawPaperBird, PaperBirds } from '../strokeBirds.ts';
import { Brush, Inked, drawBlot, drawInk, drawInkLiana, drawName, freeInk, hueAt, INK, inkBytes, inkPieces, NAME_BOX, PaperSheet, Picture, warmBlots, warmInk, warmLiana, type Dab, type InkPiece } from '../strokeArt.ts';

/** for a draw check alone (direct/strokeHarness.ts): this road (his feet) is behind him already as the stage starts, so a check that sets him down
 *  anywhere sees the coloured picture, the dearest there is */
export const WALKED: { road: ReadonlyArray<readonly [number, number]> | null } = { road: null };

/** how much of the view's height the whole picture takes at the end */
const TALL = 0.93;
/** he is never drawn smaller than this in the look back (a share of his size) */
const HIM = 0.5;
const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

export class StrokePiece implements StagePiece {
  readonly kind = 'stroke';
  readonly layers: readonly PieceLayer[] = ['far', 'under', 'back', 'world', 'glow'];
  readonly line = new StrokeLine();
  readonly grid: PaperGrid;
  readonly pieces: InkPiece[];
  private readonly brush: Brush;
  private readonly sheet: PaperSheet;
  /** the whole climb, small, and the brush that goes up it again: none until the door */
  private picture: Picture | null = null;
  private again: Brush | null = null;
  /** dabs still soaking in, and how many there have been */
  readonly dabs: Dab[] = [];
  dabN = 0;
  private lastDab = { x: -1e9, y: -1e9 };
  private px = NaN;
  private py = NaN;
  /** how high he was when he left his footing (the least y since) */
  private high = NaN;
  /** the brush now: how wide, how long he has been in the air (s) */
  private readonly tip = { x: 0, y: 0, wide: STROKE.slow as number };
  private air = 0;
  private baked = false;
  /** seconds into the look back, NaN: not yet */
  back = NaN;
  private from = { x: 0, y: 0 };
  private roll = NaN;
  /** him, small, running up his own line in it */
  private him: PlayerState | null = null;

  /** the stage's own lianas (their swing is the engine's), its waters, and every picture another piece has shown in ink */
  private readonly others: Inked;
  readonly flock: PaperBirds;
  private hung = false;
  /** how much ink lies on each water, 1 on gray, 0 on clear: a water may change as he plays (a tide), and the ink goes or comes over half a second */
  private readonly inkOn = new Map<OpenWaterRow, number>();
  readonly sun: InkSun;

  constructor(readonly row: StrokeRow, world: { width: number; height: number }, private readonly lianas: readonly Vine[] = [], private readonly water: readonly OpenWaterRow[] = [], floors: readonly Platform[] = [], door = { x: 0, y: 0 }) {
    // (unset, it stands low behind the crown, on the side the door is not)
    const w = row.x1 - row.x0, r = Math.round(w * 0.15);
    this.sun = row.sun ?? { x: Math.round(door.x < (row.x0 + row.x1) / 2 ? row.x1 - w * 0.2 : row.x0 + w * 0.2), y: Math.round(row.top + (row.foot - row.top) * 0.2), r };
    this.grid = new PaperGrid(world.width, world.height);
    this.pieces = inkPieces(row.roots ?? [], row.climbs ?? []);
    for (const q of this.pieces) if (q.name === 'creak') q.floor = floors.find((p) => p.type === 'fragile' && p.y === q.my && p.x <= q.mx0 && p.x + p.width >= q.mx1);
    this.brush = new Brush(this.line, row);
    this.sheet = new PaperSheet(world.width, world.height, row);
    this.flock = new PaperBirds(row.roots ?? [], floors, row.climbs ?? []);
    this.others = new Inked(this.sheet.paper, this.grid, this.sheet.log);
    warmBlots();
    this.baked = warmInk(this.pieces);
    if (WALKED.road) this.walk(WALKED.road);
  }
  /** over bare paper hang no leaves, no fireflies and no dark edge: the engine's overlay is left undrawn */
  readonly bareAir = true;
  /** what it holds in memory (bytes) */
  memory() { return { line: this.line.bytes, paper: this.sheet.bytes, picture: this.picture?.bytes ?? 0, ink: inkBytes(), half: this.others.bytes }; }

  /** the box of the view (world px) where nothing behind the paper can show, or none */
  hides(v: { x0: number; x1: number; y0: number; y1: number }): { x0: number; x1: number; y0: number; y1: number } | null {
    if (this.back > LOOK_BACK.in) return v;
    return this.grid.box(v.x0, v.x1, v.y0, v.y1);
  }
  /** how much colour there is at (x, y), 0 ink .. 1 painted: for another piece's own two pictures */
  readonly colourAt = (x: number, y: number): number => this.grid.colour(x, y);
  /** another piece's picture, in ink or painted; kept (where it is, not its pixels) for the look back */
  inked(ctx: CanvasRenderingContext2D, pic: HTMLCanvasElement, x: number, y: number, w: number, h: number): boolean { this.others.draw(ctx, pic, x, y, w, h); return true; }

  step(dt: number, host: PieceHost) {
    const p = host.player;
    // (the picture is made a part a step, under the climb still on the screen; then the look back begins)
    if (this.back >= 0) { this.alone(this.back < lookBackSecs); if (this.picture && !this.picture.done) this.picture.grow(); else this.back += dt; return; }
    this.others.step(dt, this.dabs.length > 0);
    for (const r of this.water) { const to = r.kind === 'clear' ? 0 : 1, was = this.inkOn.get(r) ?? to; this.inkOn.set(r, was + Math.max(-dt * 2, Math.min(dt * 2, to - was))); }
    // (a fall from the paper birds is a put-back: strokeBirds.ts)
    const fell = this.flock.step(p, host.platforms, host.moment);
    if (fell) host.setBack(fell.x, fell.y, 'loss');
    const x = p.x, y = p.y - STROKE.up;
    if (!Number.isNaN(this.px) && Math.hypot(x - this.px, y - this.py) > STROKE.put) { this.line.add(this.px, this.py); this.line.blot(this.px, this.py + STROKE.up * 0.6); this.line.up(); this.high = NaN; }
    if (p.grounded || p.climbing || p.hanging || p.isVineSwinging || p.swim) {
      if (p.grounded && y - this.high > STROKE.drop) this.line.blot(x, p.y - 6);
      this.high = y;
    } else this.high = Number.isNaN(this.high) ? y : Math.min(this.high, y);
    // (the brush by how he moves: it follows, a moment behind; he comes down, and it is pressed flat)
    const dy = Number.isNaN(this.py) ? 0 : y - this.py, v = Number.isNaN(this.px) ? 0 : Math.hypot(x - this.px, dy) / dt, held = p.grounded || p.climbing || p.hanging || !!p.isVineSwinging, landed = held && this.air > 0.2;
    this.tip.wide = landed ? STROKE.land : this.tip.wide + (wideAt(v) - this.tip.wide) * Math.min(1, dt * 7);
    this.air = held ? 0 : this.air + dt;
    this.px = x; this.py = y;
    this.line.add(x, y, this.tip.wide, this.air > STROKE.dry && dy > 0, landed);
    if (v < 20) this.line.pool(STROKE.land, dt);
    if (Math.hypot(x - this.lastDab.x, y - this.lastDab.y) >= STROKE.dab) this.dab(x, y);
    for (const d of this.dabs) this.grid.soak(d.x, d.y, STROKE.round, Math.min(1, (d.age + dt) / STROKE.soak));
    for (let i = this.dabs.length - 1; i >= 0; i--) if ((this.dabs[i].age += dt) > STROKE.soak + 0.2) this.dabs.splice(i, 1);
    // (a root takes its colour over the time a dab soaks)
    for (const q of this.pieces) if (q.on && q.k < 1) q.k = Math.min(1, q.k + dt / STROKE.soak);
  }
  private walk(way: ReadonlyArray<readonly [number, number]>) {
    for (const [x, y] of way) {
      this.line.add(x, y - STROKE.up);
      if (Math.hypot(x - this.lastDab.x, y - STROKE.up - this.lastDab.y) >= STROKE.dab) { this.dab(x, y - STROKE.up); this.sheet.press(this.dabs[0], 1, this.dabN); this.grid.soak(x, y - STROKE.up, STROKE.round, 1); this.dabs.length = 0; }
      }
    for (const q of this.pieces) if (q.on) q.k = 1;
    this.line.up();
  }
  private dab(x: number, y: number) {
    this.lastDab.x = x; this.lastDab.y = y;
    const r = STROKE.round;
    this.dabs.push({ x, y, age: 0 });
    this.dabN++;
    this.grid.touch(x, y, r + 40);
    for (const q of this.pieces) if (!q.on && Math.hypot(x - Math.max(q.mx0, Math.min(q.mx1, x)), y - q.my) < r * 0.8) q.on = true;
  }

  // ───────────── the door
  exit(host: PieceHost) {
    if (this.back >= 0) return;
    const v = host.view;
    this.back = 0;
    host.hush?.();
    this.alone(true);
    this.him = { ...host.player, vx: 0, vy: 0, grounded: true, climbing: false, facing: 1 };
    this.from = { x: v.x, y: v.y };
    while (this.dabs.length) { const d = this.dabs.pop()!; this.sheet.press(d, 1, this.dabN); this.grid.soak(d.x, d.y, STROKE.round, 1); }
    const low = this.row.foot - (this.row.foot - this.row.top) * 0.14;
    this.picture = new Picture({ row: this.row, sun: this.sun, paper: this.sheet.paper, pieces: this.pieces, seen: [...this.others.all.values()], inked: this.others, birds: this.flock.birds, colour: this.colourAt,
      lianas: this.lianas.map((v) => ({ x: v.x, top: v.topY, bottom: v.bottomY })), water: this.water.filter((r) => r.kind !== 'clear' && r.y > low && r.y < this.row.foot) });
    this.again = new Brush(this.line, this.row, LOOK_BACK.fat);
  }
  /** the hearts, the way bar and the leaf fade out while the picture is up (hud.css) */
  private alone(on: boolean) { const d = typeof document === 'undefined' ? undefined : document.documentElement?.dataset; if (d && !!d.lookBack !== on) { if (on) d.lookBack = '1'; else delete d.lookBack; } }
  skip() { if (this.back >= 0) this.back = Math.max(this.back, lookBackSecs); }
  exitHolds(): boolean { return this.back >= 0 && this.back < lookBackSecs; }

  // ───────────── drawing
  /** (behind the look back nobody sees him: he is left undrawn, or the small one in it would turn round and round with him) */
  drawHero(): boolean { return this.back > LOOK_BACK.in; }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, vw = v.w, vh = v.h;
    if (layer === 'glow') {
      if (this.back > 0) this.drawBack(ctx, host);
      // (while it is being made a hair of it is drawn each frame: the card does each part's work then, not all of it in the first frame that shows it)
      else if (this.picture?.cv) { ctx.globalAlpha = 0.004; ctx.drawImage(this.picture.cv, 0, 0, 1, 1, 0, 0, 1, 1); ctx.globalAlpha = 1; }
      return;
    }
    if (this.back > LOOK_BACK.in) return;
    if (layer === 'far') {
      // (all of them under the card, before he has taken a step; one a frame after that)
      if (!this.baked) this.baked = warmInk(this.pieces, this.line.n < 3 ? Infinity : 1);
      this.dabs.forEach((d, i) => this.sheet.press(d, Math.min(1, d.age / STROKE.soak), this.dabN - this.dabs.length + i));
      this.sheet.draw(ctx, v.x, v.y, vw, vh);
      return;
    }
    const box = { x0: v.x - 20, x1: v.x + vw + 20, y0: v.y - 20, y1: v.y + vh + 20 };
    if (layer === 'under') { for (const r of this.water) { const a = this.inkOn.get(r) ?? (r.kind === 'clear' ? 0 : 1); if (a > 0) this.sheet.water(ctx, r, box, this.colourAt, a); if (a < 1) this.sheet.thinWater(ctx, r, box, 1 - a); } return; }
    if (layer === 'back') {
      drawInk(ctx, this.pieces, box, host.t);
      for (const b of this.flock.birds) if (b.x1 > box.x0 - 700 && b.x0 < box.x1 + 700 && b.y > box.y0 - 120 && b.y < box.y1 + 1300) drawPaperBird(ctx, b, host.t);
      if (!this.lianas.length || !(this.hung ||= warmLiana())) return;
      for (const v of this.lianas) { const n = v.bottomY - v.topY; if (v.x > box.x0 - n && v.x < box.x1 + n && v.topY < box.y1 && v.bottomY + 60 > box.y0) drawInkLiana(ctx, v.x, v.topY, n, v.swingAngle ?? 0, this.colourAt); }
      return;
    }
    this.line.blots.forEach((b, i) => { if (b.x > box.x0 - 80 && b.x < box.x1 + 80 && b.y > box.y0 - 80 && b.y < box.y1 + 80) drawBlot(ctx, i, b.x, b.y, hueAt((this.row.foot - b.y) / (this.row.foot - this.row.top))); });
    this.tip.x = host.player.x; this.tip.y = host.player.y - STROKE.up;
    this.brush.draw(ctx, box, this.tip);
  }
  private drawBack(ctx: CanvasRenderingContext2D, host: PieceHost) {
    const v = host.view, vw = v.w, vh = v.h, r = this.row, L = LOOK_BACK;
    const pic = this.picture?.cv;
    if (!pic) return;
    // (in view px. `fit`: all of it in the view, which is its own: the hearts and the bar are away)
    const w = r.x1 - r.x0, h = r.foot - r.top, wide = vw > vh, fit = Math.min((vw * 0.94) / w, (vh * (wide ? TALL : TALL - 0.03)) / h), X1 = (vw - w * fit) / 2, Y1 = (vh - h * fit) * (wide ? 0.5 : 0.3);
    const t0 = L.in + (wide ? 0 : L.back), go = Math.min(1, Math.max(0, (this.back - t0) / L.line)), n = Math.round(this.line.n * go);
    if (this.picture) this.again?.lay(n, this.picture.onto);
    let s = fit, x = X1, y = Y1;
    if (wide) {
      // the scroll rolls up with the tip of the line, never past its own ends, and draws back at the last
      const S = (vw * L.wide) / w, tip = this.line.xy[Math.max(0, n - 1) * 2 + 1], want = vh * 0.55 - (tip - r.top) * S, u = ease((this.back - t0 - L.line) / L.back);
      const low = vh * 0.97 - h * S, y0 = Math.max(low, Math.min(vh * 0.05, want));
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
    // (coming in, paper all round it and never under it: laid twice, half there, its edges showed)
    const l = Math.max(0, Math.min(vw, x)), e = Math.max(0, Math.min(vw, x + w * s)), t = Math.max(0, Math.min(vh, y)), b = Math.max(0, Math.min(vh, y + h * s));
    if (this.back >= L.in) ctx.fillRect(0, 0, vw, vh);
    else { ctx.fillRect(0, 0, vw, t); ctx.fillRect(0, b, vw, vh - b); ctx.fillRect(0, t, l, b - t); ctx.fillRect(e, t, vw - e, b - t); }
    // (only the part of it in view)
    const py0 = Math.max(0, -y / s), py1 = Math.min(h, (vh - y) / s), k0 = pic.height / h;
    if (py1 > py0) ctx.drawImage(pic, 0, py0 * k0, pic.width, (py1 - py0) * k0, x, y + py0 * s, w * s, (py1 - py0) * s);
    ctx.globalAlpha = 1;
    if (n < 2) return;
    // (the same brush in its own colours, in world px, fatter, a rim of bare paper round it: the brightest thing in the picture)
    const { xy } = this.line, k = s, ox = x - r.x0 * s, oy = y - r.top * s;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(k, k);
    this.again?.drawTo(ctx, n);
    this.line.blots.forEach((b, i) => { if (b.at <= n) drawBlot(ctx, i, b.x, b.y, hueAt((r.foot - b.y) / h), 1.7 * (1 + 0.9 * Math.max(0, 1 - (n - b.at) / 6))); });
    ctx.restore();
    this.drawHim(ctx, host, n - 1, k, ox, oy);
    // (and at the last, the picture whole, he signs it: as tall as he stands there, at the foot of the sheet; the lead, 12-23)
    const T = (60 * Math.max(fit, HIM)) / (NAME_BOX.up + NAME_BOX.down), end = X1 + w * fit;
    drawName(ctx, wide ? end + vw * 0.025 : Math.min(end, vw * 0.97) - NAME_BOX.w * T, wide ? Y1 + h * fit - NAME_BOX.down * T : (Y1 + h * fit + vh) / 2 + (NAME_BOX.up - NAME_BOX.down) * T * 0.5, T, (this.back - lookBackSecs + L.rest - 0.15) / L.sign);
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
  free() { this.alone(false); this.others.free(); this.sheet.free(); this.picture?.free(); freeInk(); }
}

let last: StrokePiece | null = null;
export const STROKE_PIECE: PieceKind = {
  id: 'stroke',
  start(stage: GeneratedStage) {
    // (one play's pictures at a time: the last one's are let go now)
    last?.free();
    return (last = stage.stroke ? new StrokePiece(stage.stroke, { width: stage.config.levelWidth, height: stage.config.levelHeight }, stage.vines.filter((v) => v.vineType === 'swing_liana' && !v.line), stage.openWater ?? [], stage.platforms, { x: stage.exitTotemX, y: stage.exitTotemY }) : null);
  },
};
