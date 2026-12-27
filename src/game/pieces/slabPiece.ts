/**
 * pieces/slabPiece — THE STONES WITH A LETTER (slabRow.ts has the rule; direct/lay.ts Beat.slabs lays them) on the piece hook: his first step on one shakes its dust out. `slab:<n>` is
 * a moment for each in the order he frees them, `slabs:all` when the last is clean. Clean is clean: a put-back leaves them so.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { drawSlab, warmSlabs } from '../slabArt.ts';
import { Slab, SLAB, type SlabRow } from '../slabRow.ts';

export class SlabPiece implements StagePiece {
  readonly kind = 'slab';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly slabs: Slab[];
  constructor(rows: readonly SlabRow[]) { this.slabs = rows.map((r) => new Slab(r)); warmSlabs(); }
  settle() { warmSlabs(); }
  /** the letters he has freed so far, left to right */
  get word(): string { return [...this.slabs].sort((a, b) => a.row.x - b.row.x).filter((s) => s.out > 0 || s.t === 0).map((s) => s.row.letter).join(''); }
  step(dt: number, host: PieceHost) {
    for (const s of this.slabs) if (s.step(dt, host.player)) {
      sound.playLand(0.9); sound.playCrumble(); host.shake(0.08);
      const n = this.slabs.filter((q) => !Number.isNaN(q.t)).length; host.moment?.(`slab:${n}`); if (n === this.slabs.length) host.moment?.('slabs:all');
    }
  }
  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) { const v = host.view, a = v.x - SLAB.wide, b = v.x + v.w / v.zoom + SLAB.wide; for (const s of this.slabs) if (s.row.x > a && s.row.x < b) drawSlab(ctx, s); }
}
export const SLAB_PIECE: PieceKind = { id: 'slab', start: (stage) => (stage.slabs?.length ? new SlabPiece(stage.slabs) : null) };
