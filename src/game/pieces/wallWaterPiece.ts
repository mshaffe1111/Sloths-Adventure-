/**
 * pieces/wallWaterPiece — GREEN WATER IN THE OLD WALL on the piece hook (ENG-W6LEAF; wallWater.ts has the row, wallWaterArt.ts the look; direct/lay.ts
 * Beat.wallWater lays it). It touches nobody and names no stage; its steps only say how it sounds: the wider beside him, the louder (audio/waterRun.ts; ENG-W5T). Under every platform the stone, the channel and the water;
 * over them, behind him, the splash where a ledge breaks it.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import { sound } from '../audio.ts';
import { drawW7Thing } from '../w7FaceArt.ts';
import { across, loudest, type WallWaterRow } from '../wallWater.ts';
import { drawOldWall, drawWallSplash, drawWallWater, tendWallWater, wallWaterBaked, wallWaterLoad, warmWallWater } from '../wallWaterArt.ts';

class WallWaterPiece implements StagePiece {
  readonly kind = 'wallWater';
  readonly layers: readonly PieceLayer[] = ['wall', 'world']; // (behind the flags: on 'under' the old wall hid five of 7-2's seven; found by tools/perf/thingsee.mjs, 12-24)
  /** the ledges across each, found once (which floors there are never changes; that one has gone is read as it is drawn) */
  private readonly ledges: Platform[][];
  /** (a test's: the pictures it stamps, by name) */
  readonly baked = wallWaterBaked();
  private readonly seen = { x0: 0, x1: 0, y0: 0, y1: 0 };
  constructor(readonly rows: readonly WallWaterRow[], floors: readonly Platform[]) {
    this.ledges = rows.map((w) => across(w, floors));
    void wallWaterLoad().then(() => warmWallWater(rows, this.ledges));
  }
  settle() { warmWallWater(this.rows, this.ledges); }
  /** what is heard of it is said this often (s): several times before the sound would let go by itself */
  private hush = 0;
  step(dt: number, host: PieceHost) {
    if ((this.hush -= dt) > 0) return;
    this.hush = 0.15;
    const q = loudest(this.rows, host.player.x, host.player.y);
    if (q) sound.waterRuns(q.wide, q.near, q.side);
  }
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const h = host.view, v = this.seen;
    if (layer === 'wall') tendWallWater(this.rows, this.ledges);
    v.x0 = h.x; v.x1 = h.x + h.w; v.y0 = h.y; v.y1 = h.y + h.h;
    this.rows.forEach((w, i) => {
      const [l, r] = w.stone ?? [40, 40];
      if (w.x1 + r < v.x0 || w.x0 - l > v.x1 || w.top - (w.crown?.h ?? 0) > v.y1 + 40 || w.bottom < v.y0 - 40) return;
      if (layer === 'wall') { drawOldWall(ctx, w, v); for (const q of w.set ?? []) if (q.x + q.w > v.x0 && q.x - q.w < v.x1 && q.y + 260 > v.y0 && q.y - 420 < v.y1) drawW7Thing(ctx, q.n, q.look, q.x, q.y, q.w, q.flip); if (w.x1 > v.x0 && w.x0 < v.x1) drawWallWater(ctx, w, this.ledges[i], host.t, v); }
      else if (w.x1 + 40 > v.x0 && w.x0 - 40 < v.x1) drawWallSplash(ctx, w, this.ledges[i], host.t, v);
    });
  }
}
export const WALL_WATER_PIECE: PieceKind = { id: 'wallWater', start: (stage) => (stage.wallWater?.length ? new WallWaterPiece(stage.wallWater, stage.platforms) : null) };
