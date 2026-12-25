/**
 * pieces/flipPiece — THE CRUST running on a stage (flipStep.ts has the rule; direct/lay.ts Beat.flips lays its walls; ENG-W5H). At a wall's foot his thumb is the wall's (thumbs.ts): one flick,
 * one step. All black: the next wall comes up, and its foot is where he leaves this one, so his thumb never changes its meaning on the way; past the last one it is his own again. It moves him,
 * keeps the wall in view, and draws the steps: flat shapes, a NAMED STAND-IN for paint. Red is told by shape and movement too: it bulges, sags and ticks; black is flat and still.
 */
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { sound } from '../audio.ts';
import { vibrate } from '../haptics.ts';
import { FLIP, FlickThumb, FlipWall, FOOT, OUT, type FlipLaid, type FlipSay } from '../flipStep.ts';

/** a wall comes up: each step so long after the one before (s), and in so long */
const RISE = { apart: 0.07, each: 0.35, deep: 150 } as const;

export class FlipPiece implements StagePiece {
  readonly kind = 'flip';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly walls: FlipWall[];
  readonly thumb: FlickThumb;
  /** the wall he is at, and whether his thumb is its now */
  k = 0;
  on = false;
  private away = false;
  /** since each wall began to come up (s); NaN: not yet */
  private readonly up: number[];
  private hurt = false;
  /** every flick and what came of it, for the tests and the toy */
  readonly log: Array<{ t: number; wall: number; what: FlipSay; at: number }> = [];

  constructor(readonly rows: readonly FlipLaid[], easy: boolean) {
    this.walls = rows.map((r) => new FlipWall(r, easy));
    this.up = rows.map((_, i) => (i ? NaN : 9));
    this.thumb = new FlickThumb((x, y) => this.wall.flick(x, y));
  }
  get wall(): FlipWall { return this.walls[this.k]; }
  private solid(host: PieceHost, k: number, yes: boolean) { for (const id of this.rows[k].ids) { const q = host.platforms.find((p) => p.id === id); if (q) q.broken = !yes; } }
  private take(host: PieceHost) { this.on = true; host.thumbs?.(this.thumb); const w = this.wall; w.toFoot(); w.facing = host.player.facing < 0 ? -1 : 1; }
  private give(host: PieceHost) { this.on = false; this.away = true; host.thumbs?.(null); }

  step(dt: number, host: PieceHost) {
    const p = host.player;
    this.up.forEach((t, i) => { if (!Number.isNaN(t)) this.up[i] = t + dt; });
    if (!this.on) {
      const f = this.rows[this.k].foot, by = Math.abs(p.x - f.x);
      if (by > FLIP.off) this.away = false;
      if (!this.away && !this.wall.whole && p.grounded && by < FLIP.near && Math.abs(p.y - f.y) < 6) this.take(host); else return;
    }
    const w = this.wall;
    w.step(dt);
    for (const s of w.says) { this.log.push({ t: host.t, wall: this.k, what: s, at: w.at }); this.say(s, host); }
    const off = w.says.includes('off'), out = w.whole && w.at === OUT;
    w.says.length = 0;
    Object.assign(p, { x: w.x, y: w.y, vx: w.hop ? (w.hop.x1 - w.hop.x0) / w.hop.T : 0, vy: w.fall ? w.fall.v : w.hop ? (w.hop.t < w.hop.T / 2 ? -200 : 200) : 0, grounded: w.still, climbing: false, hanging: false, facing: w.facing });
    if (out) {
      this.solid(host, this.k, true);
      if (this.k + 1 < this.walls.length) { const face = w.facing; this.k++; this.wall.toFoot(); this.wall.facing = face; } else { this.give(host); return; }
    }
    if (off) { p.vx = w.facing * 200; this.give(host); return; }
    this.view(host);
  }
  /** the whole wall, its foot and its way out in one picture; once it is whole, him and the next one too */
  private view(host: PieceHost) {
    const r = this.rows[this.k], xs = [...r.steps, r.foot, ...(r.out ? [r.out] : [])], ys = xs.map((q) => q.y), side = FLIP.w / 2 + 14;
    const box = { x0: Math.min(...xs.map((q) => q.x)) - side, x1: Math.max(...xs.map((q) => q.x)) + side, y0: Math.min(...ys) - 78, y1: Math.max(...ys) + 40 };
    host.frame(box); host.focus(box);
  }
  private say(s: FlipSay, host: PieceHost) {
    if (s === 'hop') sound.playWhoosh();
    else if (s === 'black') { sound.playLand(1); vibrate(12); }
    else if (s === 'red') { sound.playKnock(); vibrate([8, 30, 8]); }
    else if (s === 'tick' || s === 'no') sound.playStep();
    else if (s === 'sink') sound.playCrumble();
    else if (s === 'burn') { this.hurt = true; host.shake(0.2); }
    else if (s === 'whole') {
      sound.playCheckpoint(); host.shake(0.12); vibrate(40);
      host.moment?.(`flips:${this.k + 1}`);
      if (this.k + 1 < this.walls.length) this.up[this.k + 1] = 0;
    }
  }
  hurts(host: PieceHost): PieceHurt | null { if (!this.hurt) return null; this.hurt = false; return { amount: 1, fromX: host.player.x, hold: true }; }
  /** put back at a flag: the wall he was at is as it was at first, and comes when he does; the whole ones stay whole */
  respawn(host: PieceHost) { if (this.on) this.give(host); this.away = false; this.wall.again(); }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view;
    this.rows.forEach((r, k) => {
      if (Number.isNaN(this.up[k])) return;
      const w = this.walls[k];
      r.steps.forEach((q, i) => {
        if (q.x + 80 < v.x || q.x - 80 > v.x + v.w || q.y + 260 < v.y || q.y - 60 > v.y + v.h) return;
        const u = Math.max(0, Math.min(1, (this.up[k] - i * RISE.apart) / RISE.each));
        if (u > 0) drawFlip(ctx, q.x, q.y + (1 - u) * (1 - u) * RISE.deep, w.steps[i], w.hold, host.t + i * 0.7, w.whole, u);
      });
    });
  }
}

const LOOK = { red: '#c9553a', deep: '#8f3322', glow: '#f3a35c', black: '#2c2c31', top: '#46464e', line: '#17171a' } as const;
/** one step: its top's middle at (x, y) */
function drawFlip(ctx: CanvasRenderingContext2D, x: number, y: number, s: { red: boolean; heat: number; gone: number; since: number }, hold: number, t: number, whole: boolean, a: number) {
  const W = FLIP.w, half = W / 2, gone = !Number.isNaN(s.gone), hot = Math.min(1, s.heat / hold);
  const sinks = gone ? Math.min(1, s.gone / FLIP.sink) : 0, back = gone ? Math.max(0, (s.gone - FLIP.back + 0.2) / 0.2) : 1;
  const turn = Math.min(1, s.since / 0.16), was = ctx.globalAlpha;
  ctx.save();
  ctx.globalAlpha = was * a * (gone ? Math.max(1 - sinks, back) : 1);
  // (it turns over like a plate as he lands: flat for a moment, then its other side)
  ctx.translate(x + (hot > 0.35 ? Math.sin(t * 46) * hot * 2.2 : 0), y + sinks * (1 - back) * 46 + (turn < 1 ? Math.sin(turn * Math.PI) * 7 : 0));
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  if (s.red) {
    // (soft: it bulges and breathes; under him it sags in the middle, and drips)
    const sag = hot * 13, b = 3 + Math.sin(t * 3) * 1.6;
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
    ctx.fillStyle = LOOK.top; ctx.fillRect(-half, 0, W, 6);
    ctx.strokeStyle = LOOK.line; ctx.strokeRect(-half, 0, W, FLIP.thin);
    ctx.beginPath(); ctx.moveTo(-18, 7); ctx.lineTo(-11, 14); ctx.lineTo(-15, 21); ctx.moveTo(23, 26); ctx.lineTo(19, 17); ctx.lineTo(25, 11); ctx.stroke();
    if (whole) { ctx.fillStyle = '#6a6a74'; ctx.fillRect(-half + 3, 2, W - 6, 3); }
  }
  ctx.restore();
}
export { FOOT };
export const FLIP_PIECE: PieceKind = { id: 'flip', start: (stage: GeneratedStage, host) => (stage.flips?.length ? new FlipPiece(stage.flips, host.easy) : null) };
