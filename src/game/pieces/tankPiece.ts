/**
 * pieces/tankPiece — THE RAFT IN ITS TANK running on a stage (tank.ts, ENG-W6TIDE; direct/lay.ts Beat.tanks). It goes up because he stands on it and down
 * because he is off it; the gate is shut whenever it is not at its foot, so nobody walks in under it. All of it from the stage's rows.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { wheelTurned } from '../tide.ts';
import { drawTank, warmTank, warmTide } from '../tideArt.ts';
import { TANK, tankSpeed, type TankLaid } from '../tank.ts';
import type { Platform } from '../types.ts';

export interface TankNow { row: TankLaid; raft: Platform; gate: Platform; /** its deck now, how fast (px/s, up under 0) */ y: number; v: number; /** how long he has been on it, and off it (s) */ on: number; off: number; /** the gate's picture: 0 open, 1 shut */ shut: number }

export class TankPiece implements StagePiece {
  readonly kind = 'tank';
  readonly layers: readonly PieceLayer[] = ['back', 'world', 'front'];
  readonly tanks: TankNow[];
  constructor(stage: GeneratedStage) {
    this.tanks = stage.tanks!.map((row) => ({ row, raft: stage.platforms.find((p) => p.id === row.raft)!, gate: stage.platforms.find((p) => p.id === row.gate)!, y: row.low, v: 0, on: 0, off: 9, shut: 0 }));
    for (const t of this.tanks) { t.raft.y = t.row.low; t.gate.broken = true; }
    warmTide(['raft', 'mast']);
    warmTank(this.tanks.map((t) => t.row));
  }
  step(dt: number, host: PieceHost) {
    for (const t of this.tanks) this.run(t, dt, host);
  }
  private run(t: TankNow, dt: number, host: PieceHost) {
    const r = t.row, here = host.player.grounded && host.standingOnId === t.raft.id;
    if (here) { t.on += dt; t.off = 0; } else { t.off += dt; if (t.off > 0.12) t.on = 0; }
    const awake = r.wheel === undefined || !!host.had?.(wheelTurned(r.wheel));
    const to = awake && (here ? t.on >= TANK.on || t.y < r.low : t.off < TANK.off && t.y < r.low) ? r.high : r.low, up = to < t.y, most = tankSpeed(r, up), far = Math.abs(to - t.y);
    // (it sets off and comes to rest softly: never faster than lets it stop at its mark)
    const want = far < 0.5 ? 0 : (up ? -1 : 1) * Math.min(most, Math.max(24, far / TANK.ease * 1.4)), a = (most / TANK.ease) * dt;
    if (t.v === 0 && want !== 0 && t.y >= r.low) { sound.playSplash(0); host.shake(0.1); }
    t.v += Math.max(-a, Math.min(a, want - t.v));
    t.y = Math.max(r.high, Math.min(r.low, t.y + t.v * dt));
    if (Math.abs(to - t.y) < 0.5) { t.y = to; t.v = 0; }
    t.raft.y = t.y;
    // (he goes with it by himself: engine.ts seats his feet on the floor he stands on every step, the raft's as any)
    // (the gate: up behind him before the raft has left the landing; down when it is back at it)
    const shut = t.y < r.low - 1 || (awake && here && t.on > TANK.on * 0.4 && Math.abs(host.player.x - (r.x0 + r.x1) / 2) < (r.x1 - r.x0) / 2 - 16);
    t.gate.broken = !shut;
    t.shut += Math.max(-dt * 6, Math.min(dt * 6, (shut ? 1 : 0) - t.shut));
  }
  /** put back or at his flag: it lies at its foot, its gate open */
  respawn() { for (const t of this.tanks) { t.y = t.raft.y = t.row.low; t.v = 0; t.on = 0; t.off = 9; t.shut = 0; t.gate.broken = true; } }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const h = host.view, v = { x0: h.x - 8, y0: h.y - 8, x1: h.x + h.w + 8, y1: h.y + h.h + 8 };
    for (const t of this.tanks) drawTank(ctx, t.row, t.y, t.shut, Math.abs(t.v), layer as 'back' | 'world' | 'front', host.t, v);
  }
}
export const TANK_PIECE: PieceKind = { id: 'tank', start: (stage) => (stage.tanks?.length ? new TankPiece(stage) : null) };
