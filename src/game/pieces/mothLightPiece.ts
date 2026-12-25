/**
 * pieces/mothLightPiece — MOTHS GO TO LIGHT (8-5, a side trial; the lead's idea, 12-24; ENG-W5F). He hangs from the moth, a jar of fireflies lights up, and she stops listening: she flies to it and round it, him in
 * her feet. She steers, not he; his one decision is WHEN HE LETS GO: he flies on the way she was going just then. Hold on, and she takes him round once more. Comes she by him in the air, his hands close again.
 * No stage id, world number or x of its own.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { FreshThumb } from '../freshThumb.ts';
import { drawHeroSloth } from '../vectorArt.ts';
import { MOTH, newMoth, type Moth, type MothRow } from '../moth.ts';
import { drawMoth, drawPetal, sayWords } from './mothPiece.ts';

/** her pace to the light (px/s); once round it (s); as he lets go he keeps so much of her pace, and hops so high on top (px/s); his hands close again after so long (s), from so near (px); a fall is over so far
 *  under the bank he left (px) */
export const MOTH_LIGHT = { pace: 330, round: 2.2, keeps: 1.2, hop: 330, again: 0.45, near: 62, deep: 380, back: 150, hover: 128, petal: 46 } as const;
const BOX = { x0: 0, y0: 0, x1: 0, y1: 0 };

export class MothLightPiece implements StagePiece {
  readonly kind = 'mothLight';
  readonly layers: readonly PieceLayer[] = ['world', 'front'];
  readonly m: Moth;
  readonly lamps: ReadonlyArray<NonNullable<MothRow['lamps']>[number]>;
  /** the lamp she is at or waits before */
  at = 0;
  has = false;
  /** where on the circle she is (radians, 0 right, growing clockwise as seen); NaN: still on her way to it */
  a = NaN;
  readonly got: number[];
  readonly log: Array<{ t: number; what: 'take' | 'off' | 'fell' | 'over'; x: number; y: number; a?: number }> = [];
  private lit = 0;
  private since = 9;
  private ox = 0;
  private oy = 0;
  private flew = false;
  private readonly stood = { x: 0, y: 0, x0: 0, x1: 0 };
  private said: { text: string; t: number } | null = null;
  private readonly fresh: FreshThumb;
  constructor(host: PieceHost, private readonly row: MothRow) { this.m = newMoth({ ...row }); this.lamps = row.lamps ?? []; this.got = (row.petals ?? []).map(() => 0); this.fresh = new FreshThumb(host); }
  carries(): boolean { return this.has; }
  holdsHim(): boolean { return this.fresh.holds(); }
  step(dt: number, host: PieceHost) {
    const p = host.player, m = this.m, L = this.lamps[this.at];
    if (this.said && (this.said.t += dt) > 1) this.said = null;
    this.since += dt;
    (this.row.petals ?? []).forEach((q, k) => { if (this.got[k]) this.got[k] += dt; else if ([50, 104].some((h) => Math.hypot(q.x - p.x, q.y - (p.y - h)) < MOTH_LIGHT.petal)) { this.got[k] = 0.01; host.petal?.(q.x, q.y, this.got.filter((z) => z > 0).length); } });
    if (p.grounded && !this.has) {
      const q = host.platforms.find((z) => !z.broken && z.height > 120 && p.x > z.x - 12 && p.x < z.x + z.width + 12 && Math.abs(z.y - p.y) < 14);
      if (q) { this.stood.x = p.x; this.stood.y = p.y; this.stood.x0 = q.x; this.stood.x1 = q.x + q.width; }
      // (on firm ground: the light behind him goes out, and she is before the next one, or before the same again)
      let k = this.lamps.findIndex((z) => z.x > p.x); if (k < 0) k = this.lamps.length;
      if (this.flew) { this.flew = false; if (k !== this.at) this.log.push({ t: host.t, what: 'over', x: p.x, y: p.y }); }
      if (k < this.lamps.length) { this.at = k; if (this.lit || m.mode !== 'wait') { this.lit = 0; this.a = NaN; m.mode = 'home'; } }
    } else if (p.y > this.stood.y + MOTH_LIGHT.deep) {
      this.has = false; this.flew = false; this.log.push({ t: host.t, what: 'fell', x: p.x, y: p.y });
      host.setBack(Math.max(this.stood.x0 + 90, this.stood.x1 - MOTH_LIGHT.back), this.stood.y); this.fresh.setBack();
      this.lit = 0; this.a = NaN; m.mode = 'home';
      return;
    }
    if (this.has) this.lit = Math.min(1, this.lit + 3 * dt);
    m.mood = 0.45 * (1 - this.lit); // (cross with him, till she sees the light)
    if (m.mode === 'home' || m.mode === 'wait') {
      // (she waits over the edge before the light)
      const q = L.waits, dx = q.x - m.x, dy = q.y - m.y, d = Math.hypot(dx, dy), by = Math.min(d, (d > 700 ? 1500 : 700) * dt);
      if (d < 2) { m.mode = 'wait'; m.vx = m.vy = 0; } else { m.x += (dx / d) * by; m.y += (dy / d) * by; m.vx = dx; }
    } else if (Number.isNaN(this.a)) {
      // (to the circle's near side, where she can turn into it)
      const dir = L.dir ?? 1, a0 = Math.PI, tx = L.x + Math.cos(a0) * L.r, ty = L.y + Math.sin(a0) * L.r, d = Math.hypot(tx - m.x, ty - m.y), by = MOTH_LIGHT.pace * dt;
      if (d <= by) this.a = a0 + (by - d) / L.r * dir; else { m.vx = ((tx - m.x) / d) * MOTH_LIGHT.pace; m.vy = ((ty - m.y) / d) * MOTH_LIGHT.pace; m.x += m.vx * dt; m.y += m.vy * dt; }
    }
    if (!Number.isNaN(this.a)) {
      const dir = L.dir ?? 1, w = ((Math.PI * 2) / MOTH_LIGHT.round) * dir;
      this.a += w * dt; m.x = L.x + Math.cos(this.a) * L.r; m.y = L.y + Math.sin(this.a) * L.r; m.vx = -Math.sin(this.a) * L.r * w; m.vy = Math.cos(this.a) * L.r * w;
    }
    if (this.has) { p.jumpsLeft = 1; p.isDoubleJumping = false; p.vx = m.vx; p.vy = -110; }
    // (the light, all of the circle, the ledge past it)
    if (this.lit || (p.grounded && L && Math.abs(L.x - p.x) < 620 && L.x > p.x)) {
      const far = host.platforms.find((z) => !z.broken && z.height > 120 && z.x > L.x);
      BOX.x0 = Math.min(p.x - 40, this.lit ? L.x - L.r - 60 : p.x - 40); BOX.x1 = Math.max(p.x + 40, far ? far.x + 90 : L.x + L.r + 60); BOX.y0 = Math.min(p.y - 90, L.y - L.r - 50); BOX.y1 = Math.max(p.y + 20, L.y + L.r + 80);
      host.frame({ ...BOX, wide: 2.05, rate: 4 }); host.focus(BOX);
    }
  }
  places(host: PieceHost): boolean {
    const p = host.player, m = this.m;
    if (this.has) {
      if (p.isDoubleJumping && p.jumpsLeft === 0) {
        // (he lets go: on the way she was going)
        this.has = false; this.since = 0;
        host.toss?.(MOTH_LIGHT.hop - m.vy * MOTH_LIGHT.keeps, m.vx * MOTH_LIGHT.keeps); p.jumpsLeft = 0;
        this.said = { text: 'Thank you!', t: 0 }; this.log.push({ t: host.t, what: 'off', x: p.x, y: p.y, a: this.a }); sound.playKnock();
        return false;
      }
      this.ox *= 0.7; this.oy *= 0.7;
      const x = m.x + this.ox, y = m.y + MOTH.hang + this.oy;
      p.x = x; p.y = y; p.vx = m.vx; p.vy = 0; p.grounded = false;
      return true;
    }
    if (this.since > MOTH_LIGHT.again && Math.abs(p.x - m.x) < MOTH_LIGHT.near && Math.abs(p.y - MOTH.hang - m.y) < 80 && (m.mode === 'wait' || (!p.grounded && (m.mode === 'home' || m.mode === 'held')))) {
      this.has = true; this.flew = true; m.mode = 'held'; m.t = 0; this.ox = p.x - m.x; this.oy = p.y - MOTH.hang - m.y; p.jumpsLeft = 1; p.isDoubleJumping = false; p.vy = 0;
      this.log.push({ t: host.t, what: 'take', x: p.x, y: p.y }); sound.playKnock();
      return true;
    }
    return false;
  }
  respawn() { this.has = false; this.lit = 0; this.a = NaN; this.m.mode = 'home'; this.fresh.setBack(); }
  drawHero(ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
    if (!this.has) return false;
    const p = host.player, lean = Math.max(-0.5, Math.min(0.5, -this.m.vx / 900));
    ctx.save(); ctx.translate(this.m.x, this.m.y); ctx.rotate(lean); ctx.translate(-this.m.x, -this.m.y);
    drawHeroSloth(ctx, { ...p, x: this.m.x + this.ox, y: this.m.y + MOTH.hang + this.oy, hanging: true, grounded: false }, host.t);
    ctx.restore();
    return true;
  }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    if (layer === 'world') {
      this.lamps.forEach((L, k) => drawLamp(ctx, L.x, L.y, k === this.at ? this.lit : 0, host.t));
      (this.row.petals ?? []).forEach((q, k) => drawPetal(ctx, q.x, q.y, this.got[k], host.t + k, 1.6));
      drawMoth(ctx, this.m, host.t, this.has, this.lit ? this.lamps[Math.min(this.at, this.lamps.length - 1)].x : host.player.x);
    } else if (this.said) sayWords(ctx, this.said, host);
  }
}
/** gray: a jar on a string, fireflies in it; lit they are awake */
function drawLamp(ctx: CanvasRenderingContext2D, x: number, y: number, lit: number, t: number): void {
  ctx.save(); ctx.translate(x, y);
  if (lit > 0) { const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 190); g.addColorStop(0, `rgba(255,226,130,${0.5 * lit})`); g.addColorStop(1, 'rgba(255,226,130,0)'); ctx.fillStyle = g; ctx.fillRect(-190, -190, 380, 380); }
  ctx.strokeStyle = '#6f7a6a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, -900); ctx.stroke();
  ctx.fillStyle = lit > 0.3 ? '#fff0b8' : '#55555f'; ctx.strokeStyle = '#8b8b96'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(0, 4, 24, 30, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-15, -26); ctx.lineTo(15, -26); ctx.stroke();
  ctx.fillStyle = lit > 0.3 ? '#e79a2b' : '#77777f'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(13 * Math.sin(t * (lit ? 3 : 0.4) + k * 1.9), 4 + 16 * Math.cos(t * (lit ? 2.3 : 0.3) + k * 2.7), 3.5, 0, 7); ctx.fill(); }
  ctx.restore();
}

export const MOTH_LIGHT_PIECE: PieceKind = { id: 'mothLight', start: (stage, host) => (stage.moths?.[0]?.lamps ? new MothLightPiece(host, stage.moths[0]) : null) };
