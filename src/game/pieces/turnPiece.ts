/**
 * pieces/turnPiece — A WHEEL HE TURNS running on a stage (wheels.ts, ENG-W6TIDE; direct/lay.ts Beat.wheels, Beat.buckets): he pushes on against its post
 * and it goes round, for good; it says so (`wheel:<id>`), its water runs along its pipe, and the picture follows it once (PieceHost.travel: the engine holds
 * the world meanwhile). A bucket chain waits on its wheel here too. All of it from the stage's rows; no stage id, world number or x of its own.
 */
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { wheelTurned } from '../tide.ts';
import { warmTide } from '../tideArt.ts';
import { drawThorns, inThorns, warmThorns, type ThornRow } from '../thornBed.ts';
import type { Platform } from '../types.ts';
import { BUCKET, bucketY, pipeTime, WHEEL, wheelLook, type BucketLaid, type WheelLaid } from '../wheels.ts';
import { drawBucket, drawPipe, drawRope, drawTurnWheel, warmWheels } from '../wheelsArt.ts';

export interface WheelNow { row: WheelLaid; /** how far he has turned it (0..1), and it is turned */ u: number; done: boolean; /** its picture's angle (rad), how fast (rad/s) */ a: number; v: number; /** how far its water has run along the pipe (px), each point's place along it */ wet: number; at: number[] }
interface ChainNow { row: BucketLaid; plats: Platform[]; /** how far it has run (px), how fast (px/s) */ d: number; v: number }

export class TurnPiece implements StagePiece {
  readonly kind = 'turn';
  readonly layers: readonly PieceLayer[] = ['back', 'world'];
  readonly wheels: WheelNow[];
  readonly chains: ChainNow[];
  private readonly thorns: readonly ThornRow[];
  private clack = 0;
  constructor(stage: GeneratedStage, private readonly easy: boolean) {
    this.wheels = (stage.wheels ?? []).map((row) => {
      const at = [0], p = row.pipe ?? [];
      for (let i = 1; i < p.length; i++) at.push(at[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
      return { row, u: 0, done: false, a: 0, v: 0, wet: 0, at };
    });
    this.chains = (stage.buckets ?? []).map((row) => ({ row, plats: row.ids.map((id) => stage.platforms.find((p) => p.id === id)!), d: 0, v: 0 }));
    this.thorns = stage.thorns ?? [];
    if (this.thorns.length) warmThorns();
    if (this.wheels.length) warmWheels();
    if (this.chains.length) warmTide(['boat']);
  }
  /** he stands against its post with his thumb held toward it */
  private pushes(w: WheelNow, host: PieceHost): -1 | 0 | 1 {
    const p = host.player, s = host.steer ?? 0;
    if (!s || !p.grounded || Math.abs(p.y - w.row.floor) > 6) return 0;
    const gap = (w.row.x - p.x) * s - WHEEL.w / 2 - 19;
    return gap > -6 && gap < WHEEL.near ? s : 0;
  }
  step(dt: number, host: PieceHost) {
    for (const w of this.wheels) {
      const dir = this.pushes(w, host);
      if (dir && !w.done) {
        w.u = Math.min(1, w.u + dt / (this.easy ? WHEEL.easyPush : WHEEL.push));
        w.v = dir * 4.6;
        if ((this.clack -= dt) <= 0) { this.clack = 0.2; sound.playLog(); }
        if (w.u >= 1) this.turned(w, host);
      } else if (dir && Math.abs(w.v) < 2) { w.v = dir * 7; sound.playLog(); }
      w.a += w.v * dt;
      w.v *= Math.exp(-dt * (w.done ? 3 / WHEEL.spin : 9));
      if (Math.abs(w.v) < 0.05) w.v = 0;
      const len = w.at[w.at.length - 1];
      if (w.done && w.wet < len) w.wet = Math.min(len, w.wet + (len / pipeTime(w.row)) * dt);
    }
    for (const c of this.chains) this.run(c, dt, host);
  }
  /** thorns: the price of a drop there, once, and back on the ledge; never a swimmer over them */
  hurts(host: PieceHost): PieceHurt | null {
    const p = host.player;
    if (p.swim || p.invincibleTimer > 0) return null;
    for (const t of this.thorns) if (inThorns(t, p.x, p.y)) return { amount: 1, fromX: p.x, toRoot: true };
    return null;
  }
  private turned(w: WheelNow, host: PieceHost) {
    w.done = true;
    w.v *= 2.4;
    host.shake(0.2);
    sound.playRock();
    host.moment?.(wheelTurned(w.row.id));
    const look = wheelLook(w.row);
    if (look) host.travel?.(look);
  }
  private run(c: ChainNow, dt: number, host: PieceHost) {
    if (!host.had?.(wheelTurned(c.row.wheel))) return;
    const v = c.row.speed ?? BUCKET.speed;
    c.v = Math.min(v, c.v + (v / BUCKET.ease) * dt);
    c.d += c.v * dt;
    this.hang(c, host);
  }
  private hang(c: ChainNow, host: PieceHost | null) {
    c.plats.forEach((p, i) => {
      const y = bucketY(c.row, i, c.d), dy = y - p.y;
      if (!dy) return;
      p.y = y;
      // (over the top it goes round and comes out below: whoever is still in it is let down where he is)
      if (host && Math.abs(dy) < 60 && host.player.grounded && host.standingOnId === p.id) host.player.y += dy;
    });
  }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const h = host.view, v = { x0: h.x - 8, y0: h.y - 8, x1: h.x + h.w / h.zoom + 8, y1: h.y + h.h / h.zoom + 8 };
    if (layer === 'back') { for (const w of this.wheels) if (w.row.pipe) drawPipe(ctx, w.row, w.at, w.wet, host.t, v); return; }
    for (const t of this.thorns) drawThorns(ctx, t, v);
    for (const c of this.chains) {
      const w = c.row.w ?? BUCKET.w;
      drawRope(ctx, c.row.x, c.row.top, c.row.bottom, w, v);
      c.plats.forEach((p, i) => drawBucket(ctx, c.row.x, p.y, w, i, v));
    }
    for (const w of this.wheels) drawTurnWheel(ctx, w.row.x, w.row.floor, w.a, v);
  }
}
export const TURN_PIECE: PieceKind = { id: 'turn', start: (stage, host) => (stage.wheels?.length || stage.buckets?.length || stage.thorns?.length ? new TurnPiece(stage, host.easy) : null) };
