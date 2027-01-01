/**
 * pieces/lookAlongPiece — ONE SLOW LOOK ALONG IT running on a stage (lookAlong.ts, ENG-W6TIDE; direct/lay.ts Beat.lookAlong): it watches for him to come to a
 * look's flag and stand, and asks the engine for the travel (PieceHost.travel). Once each; put back at a flag, he has to walk off it and come again
 * before it may start there. It draws nothing. All of it from the stage's rows; no stage id, world number or x of its own.
 */
import type { PieceHost, PieceKind, StagePiece } from '../stagePiece.types.ts';
import { ALONG, alongRow, inPicture, type LookAlongRow } from '../lookAlong.ts';

export class LookAlongPiece implements StagePiece {
  readonly kind = 'lookAlong';
  readonly layers = [] as const;
  /** each look: still to come, or had (or not needed) */
  readonly had: boolean[];
  /** he was put back and has not walked off since */
  private barred = false;
  private still = 0;
  private soon = false;
  private vx = NaN;
  private vy = NaN;
  constructor(readonly rows: readonly LookAlongRow[]) { this.had = rows.map(() => false); }
  step(dt: number, host: PieceHost) {
    const p = host.player, i = this.rows.findIndex((r) => Math.abs(p.x - r.at) < ALONG.near && Math.abs(p.y - r.floor) < 3);
    this.soon = i >= 0 && !this.had[i] && !this.barred;
    if (i < 0) { if (p.grounded || p.swim) this.barred = false; this.still = 0; return; }
    if (this.had[i] || this.barred) return;
    // (and his picture has come to rest on him: it is left from there, and comes back there)
    const calm = Math.abs(host.view.x - this.vx) < 1.5 && Math.abs(host.view.y - this.vy) < 1.5;
    this.vx = host.view.x; this.vy = host.view.y;
    this.still = calm && p.grounded && Math.abs(p.vx) < ALONG.still && !(host.steer ?? 0) && !p.punching && !p.kicking ? this.still + dt : 0;
    if (this.still < ALONG.settle) return;
    const v = host.view, w = v.w / v.zoom, h = v.h / v.zoom;
    this.had[i] = true; this.soon = false;
    // (held sideways the stretch is most often there to see; and nobody is shown what he can see)
    if ((w > h && !this.rows[i].sideways) || inPicture(this.rows[i], { x: v.x, y: v.y, w, h })) return;
    host.travel?.(alongRow(this.rows[i], { x: v.x + w / 2, y: v.y + h / 2 }));
  }
  /** he stands at a look's flag, and it is to come */
  showsFirst(): boolean { return this.soon; }
  respawn() { this.barred = true; this.still = 0; }
}
export const LOOK_ALONG_PIECE: PieceKind = { id: 'lookAlong', start: (stage) => (stage.lookAlong?.length ? new LookAlongPiece(stage.lookAlong) : null) };
