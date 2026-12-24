/**
 * pieces/beamPiece — PLAIN BEAMS THAT STOP HIS HEAD (beam.ts has the rules; direct/lay.ts Beat.beams lays them; ENG-W6LIGHTS) on the piece hook: after he has moved, out of the wood with him, by the
 * same hold a ceiling has (ceilingStone.ts). It never hurts him, and names no stage.
 */
import { sound } from '../audio.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { holdUnder } from '../ceilingStone.ts';
import { BEAM, beamSlabs, thickOf, type BeamRow } from '../beam.ts';
import { drawBeam } from '../beamArt.ts';

export interface BeamLaid { row: BeamRow; id: number }
export const layBeam = (r: BeamRow, put: (p: { x: number; y: number; width: number; height: number; stone?: 'court' }) => number): BeamLaid => ({ row: r, id: put({ x: r.x0, y: r.y, width: r.x1 - r.x0, height: thickOf(r), ...(r.stone ? { stone: r.stone } : {}) }) });

export class BeamPiece implements StagePiece {
  readonly kind = 'beam';
  readonly layers: readonly PieceLayer[] = ['world'];
  /** his head at which beam, and when: for the tests */
  readonly log: Array<{ t: number; beam: number }> = [];
  private readonly held: ReturnType<typeof beamSlabs>;
  private was: { x: number; y: number } | null = null;
  constructor(private readonly laid: readonly BeamLaid[]) { this.held = beamSlabs(laid.map((q) => q.row)); }
  step(_dt: number, host: PieceHost) { this.was = { x: host.player.x, y: host.player.y }; }
  /** (set down somewhere else since the last step he came from nowhere: he is where he is) */
  rock(host: PieceHost) {
    const p = host.player, far = !this.was || Math.hypot(p.x - this.was.x, p.y - this.was.y) > 80, was = far ? { x: p.x, y: p.y } : this.was!;
    if (p.climbing || p.hanging || p.isVineSwinging) return;
    for (const { y, thick, slabs } of this.held) {
      const q = holdUnder(y, thick, slabs, p, was);
      if (!q) continue;
      p.x = q.x; p.y = q.y; p.vx = q.vx; p.vy = q.vy;
      if (q.knocked < 0) continue;
      if (host.t - (this.log[this.log.length - 1]?.t ?? -9) > BEAM.again) sound.playLog();
      this.log.push({ t: host.t, beam: q.knocked });
    }
  }
  respawn() { this.was = null; }
  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 20, x1 = v.x + v.w / v.zoom + 20, y0 = v.y - BEAM.deep, y1 = v.y + v.h / v.zoom + 20;
    for (const { row: r } of this.laid) if (!r.stone && r.x0 < x1 && r.x1 > x0 && r.y > y0 && r.y < y1) drawBeam(ctx, r);
  }
}
export const BEAM_PIECE: PieceKind = { id: 'beam', start: (stage) => (stage.beams?.length ? new BeamPiece(stage.beams) : null) };
