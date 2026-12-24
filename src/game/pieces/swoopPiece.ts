/**
 * pieces/swoopPiece — LET GO TO FALL, HOLD TO FLY on the piece hook (swoop.ts has the rules; direct/lay.ts Beat.swoop lays it; 8-6, ENG-SWIM). GRAY: the treetops are baked stand-ins.
 * From the first tree to the last he is wholly its own: any finger on the glass is the one question (thumbs.ts), it moves him, draws him and lays the picture; on the last tree his
 * thumbs and his legs are his again. A thump, or leaves too steep to hold him, and the boughs throw him back to the last crest he came over. It names no stage.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { ThumbReader } from '../thumbs.ts';
import { sound } from '../audio.ts';
import { drawLeafBit, drawLeafOver } from '../leafSprites.ts';
import { drawFlyingPose } from '../heroSwim.ts';
import { CROWN, crestsOf, newFlight, SWOOP, swoopStep, treetopsOf, type Flight, type SwoopEvent, type SwoopRow, type Treetops } from '../swoop.ts';
import { drawTreetops, warmTreetops } from '../swoopArt.ts';

/** any finger, anywhere: down or not */
export class AnyFinger implements ThumbReader {
  private readonly on = new Set<number>();
  get held(): boolean { return this.on.size > 0; }
  down(id: number) { this.on.add(id); }
  move(id: number) { this.on.add(id); }
  up(id: number) { this.on.delete(id); }
  reset() { this.on.clear(); }
}
/** caught by the leaves he lies in them this long, then the boughs throw him back in this long, this high over the straight line (s, s, px) */
const BACK = { lies: 0.42, flies: 0.75, over: 150 } as const;
/** this near a crest's middle he is on it (px) */
const ON_CROWN = CROWN + 26;
/** where he is in the picture: so far in from its left; and upright and sideways the crests lie this far down it, and he never nearer its top or further down than this (shares) */
const VIEW = { in: { up: 0.17, side: 0.24 }, crest: { up: 0.34, side: 0.28 }, least: { up: 0.16, side: 0.17 }, most: { up: 0.66, side: 0.68 }, ease: 7 } as const;
interface Bit { x: number; y: number; vx: number; vy: number; at: number; c: number; r: number }

export class SwoopPiece implements StagePiece {
  readonly kind = 'swoop';
  readonly layers: readonly PieceLayer[] = ['back', 'front'];
  readonly thumb = new AnyFinger();
  readonly tops: Treetops;
  readonly crests: Array<{ x: number; y: number }>;
  readonly f: Flight;
  /** what happened, and when (game time): for the tests and the toy's play log */
  readonly log: Array<SwoopEvent & { t: number; x: number; y: number }> = [];
  /** the crest he has come to, tries lost, and is he done (his thumbs his own again) */
  crest = 0;
  lost = 0;
  done = false;
  private took = false;
  private back: { t: number; x: number; y: number } | null = null;
  private rot = 0;
  private open = 1;
  private pop = 0;
  private camY = NaN;
  private bits: Bit[] = [];
  private readonly out: SwoopEvent[] = [];
  private brushed = 0;
  constructor(readonly row: SwoopRow) {
    this.tops = treetopsOf(row); this.crests = crestsOf(row); this.f = newFlight(row.x - 30, row.y);
  }
  settle() { warmTreetops(this.row); }
  step(dt: number, host: PieceHost) {
    if (this.done) return;
    if (!this.took) { this.took = true; host.thumbs?.(this.thumb); }
    const f = this.f, held = this.thumb.held;
    this.bits = this.bits.filter((b) => host.t - b.at < 1.1);
    if (this.back) { this.comeBack(dt, host); return; }
    this.out.length = 0;
    const under = f.y > this.tops.at(f.x) - 6;
    swoopStep(f, held, this.tops, dt, this.out);
    // (his feet in the leaves as he goes: they fly up behind him)
    if (f.mode !== 'perch' && f.mode !== 'down' && f.y > this.tops.at(f.x) - 6) { this.brushed += dt; if (!under) sound.playLeafPickup(); if (Math.floor(this.brushed * 30) % 2 === 0) this.throwLeaves(host.t, 2, 0.5); }
    for (const e of this.out) this.tell(e, host);
    for (let i = this.crests.length - 1; i > this.crest; i--) if (f.x >= this.crests[i].x - 20 && f.mode !== 'down') { this.crest = i; host.respawnAt(this.crests[i].x, this.crests[i].y); break; }
    // ── how he lies in the air, and how far the leaf is open
    const want = f.mode === 'perch' ? 0 : Math.max(-1.25, Math.min(1.45, Math.atan2(f.vy, Math.max(60, f.vx)))) * (f.mode === 'glide' ? 0.45 : 1);
    this.rot += (want - this.rot) * Math.min(1, dt * (f.mode === 'turn' ? 22 : 11));
    this.open += ((f.mode === 'dive' ? 0.1 : 1) - this.open) * Math.min(1, dt * 20);
    this.pop = Math.max(0, this.pop - dt * 4);
    // down on the last tree: his own legs again
    if (f.mode === 'perch' && this.crest === this.crests.length - 1) { this.done = true; host.thumbs?.(null); }
  }
  private tell(e: SwoopEvent, host: PieceHost) {
    const f = this.f;
    this.log.push({ ...e, t: host.t, x: f.x, y: f.y });
    if (e.what === 'fold') sound.playGlide(2);
    else if (e.what === 'open') { sound.playGlide(0); sound.playWhoosh(); this.pop = Math.min(1, e.v / SWOOP.most); }
    else if (e.what === 'catch') sound.playGlide(0);
    else if (e.what === 'leap') sound.playJump();
    else if (e.what === 'soft') { sound.playLand(0.12); this.throwLeaves(host.t, 3, 0.3); if (!this.near()) this.fall(host); }
    else if (e.what === 'thump' || e.what === 'flank') {
      sound.playLand(e.what === 'thump' ? 1 : 0.5); host.shake(e.what === 'thump' ? 0.3 : 0.1); this.throwLeaves(host.t, 12, 1);
      this.fall(host);
    }
  }
  /** is he on top of a crest he may stay on */
  private near(): boolean { return this.crests.some((c, i) => i >= this.crest && Math.abs(this.f.x - c.x) < ON_CROWN); }
  private fall(host: PieceHost) {
    this.back = { t: 0, x: this.f.x, y: this.f.y };
    // (on the leaves of a crest he only lies a moment, and is where he is)
    if (this.near()) return;
    this.lost++; host.fell?.();
  }
  private comeBack(dt: number, host: PieceHost) {
    const b = this.back!, f = this.f, c = this.crests[this.crest], stays = Math.abs(b.x - c.x) < ON_CROWN;
    b.t += dt;
    const u = Math.max(0, Math.min(1, (b.t - BACK.lies) / BACK.flies)), x = stays ? b.x : c.x - 24, y = this.tops.at(x);
    if (b.t >= BACK.lies && b.t - dt < BACK.lies && !stays) { sound.playWhoosh(); this.throwLeaves(host.t, 8, 1); }
    f.x = b.x + (x - b.x) * u; f.y = b.y + (y - b.y) * u - (stays ? 0 : 4 * BACK.over * u * (1 - u));
    this.rot = stays ? 0.5 * (1 - u) : u > 0 && u < 1 ? -u * Math.PI * 2 : 0.9;
    this.open = 0.1;
    if (u >= 1) { Object.assign(f, { x, y, vx: 0, vy: 0, mode: 'perch', t: 0, stale: this.thumb.held }); this.rot = 0; this.open = 1; this.back = null; }
  }
  private throwLeaves(t: number, n: number, hard: number) {
    for (let i = 0; i < n && this.bits.length < 40; i++) { const k = this.bits.length * 7 + i * 13 + Math.floor(this.f.x); this.bits.push({ x: this.f.x - 20 + (k % 40), y: this.f.y - 6, vx: -60 + (k % 9) * 18 + this.f.vx * 0.25, vy: -hard * (120 + (k % 7) * 30), at: t, c: k, r: k }); }
  }
  places(host: PieceHost): boolean {
    if (this.done) return false;
    const p = host.player, f = this.f, still = f.mode === 'perch' && !this.back;
    Object.assign(p, { x: f.x, y: f.y, vx: 0, vy: 0, facing: 1, grounded: still, ducking: false, climbing: false, hanging: false });
    return true;
  }
  /** the picture: the crests at one height in it, he a quarter in, so the whole of the next wave is seen before he has to choose */
  layView(host: PieceHost, cam: { x: number; y: number }) {
    const v = host.view, f = this.f, up = v.h > v.w ? 'up' : 'side', i = Math.min(this.crests.length - 2, Math.max(0, this.crests.findIndex((c, k) => f.x < (this.crests[k + 1]?.x ?? Infinity))));
    const a = this.crests[i], b = this.crests[i + 1], u = Math.max(0, Math.min(1, (f.x - a.x) / (b.x - a.x))), line = a.y + (b.y - a.y) * u;
    let y = line - VIEW.crest[up] * v.h;
    y = Math.min(y, f.y - 45 - VIEW.least[up] * v.h);
    y = Math.max(y, f.y - VIEW.most[up] * v.h);
    this.camY = Number.isNaN(this.camY) ? y : this.camY + (y - this.camY) * Math.min(1, VIEW.ease / 30);
    cam.x = Math.max(0, f.x - VIEW.in[up] * v.w); cam.y = this.camY;
  }
  backdropLow(): number { return 1; }
  drawHero(ctx: CanvasRenderingContext2D): boolean {
    if (this.done || (this.f.mode === 'perch' && !this.back)) return false;
    const f = this.f, cx = f.x, cy = f.y - 34, c = Math.cos(this.rot), s = Math.sin(this.rot), stretch = Math.min(0.16, Math.hypot(f.vx, f.vy) / 7000);
    if (!drawFlyingPose(ctx, cx, cy, this.rot, 1 + stretch, 1 - stretch)) return false;
    // (the leaf over his back, broad when open, a dart when shut; it snaps past its size as it catches)
    const w = 104 * (1 + 0.22 * this.pop), lift = 24 + 8 * this.open;
    drawLeafOver(ctx, cx + s * lift, cy - c * lift, w, Math.max(0.3, this.open), this.rot);
    return true;
  }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, f = this.f;
    if (layer === 'back') {
      drawTreetops(ctx, this.row, v);
      if (this.done) return;
      // his shadow on the leaves, right under him: how high he is
      const y = this.tops.at(f.x), h = Math.max(0, y - f.y), k = Math.max(0.25, 1 - h / 700);
      ctx.save(); ctx.globalAlpha *= 0.5 * k; ctx.fillStyle = '#05080c'; ctx.translate(f.x, y + 6); ctx.rotate(Math.atan(this.tops.slope(f.x))); ctx.beginPath(); ctx.ellipse(0, 0, 44 * k + 14, 9 * k + 3, 0, 0, 7); ctx.fill(); ctx.restore();
      return;
    }
    for (const b of this.bits) { const q = host.t - b.at; drawLeafBit(ctx, 'green', b.c, b.x + b.vx * q, b.y + b.vy * q + 260 * q * q, 17, b.r + q * 6, Math.abs(Math.cos(b.r + q * 7)), Math.max(0, 1 - q / 1.1)); }
    // (the air past him as he drops and as he is swung round)
    const sp = Math.hypot(f.vx, f.vy);
    if (!this.back && sp > 520) {
      const a = Math.atan2(f.vy, f.vx), k = Math.min(1, (sp - 520) / 500);
      ctx.save(); ctx.globalAlpha *= 0.35 * k; ctx.strokeStyle = '#dfe9f2'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.translate(f.x, f.y - 34); ctx.rotate(a); ctx.beginPath();
      for (const [o, l] of [[-26, 90], [0, 130], [24, 80]]) { ctx.moveTo(-56, o); ctx.lineTo(-56 - l * k, o); }
      ctx.stroke(); ctx.restore();
    }
  }
}
export const SWOOP_PIECE: PieceKind = { id: 'swoop', start: (stage: GeneratedStage) => (stage.swoop ? new SwoopPiece(stage.swoop) : null) };
