/**
 * pieces/hungPiece — THE HUNG PLATFORM's hangers (ENG-44A P4; 4-4 "Both Hands": "a soldiers' platform hung under a rope, a flag, a heart,
 * Dot beside him"): for each hung platform the stage lays (GeneratedStage.hung, from direct/lay.ts Beat.hung) two ropes go up from its
 * deck's ends to the taut line it hangs from. The deck is a thin shelf the engine draws and he stands on (lay.ts).
 * NOT READY: a CODE-DRAWN STAND-IN until the lead's paintings land (the hung deck, the hanging rope tile); it never ships as it is.
 * No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';

type Hung = NonNullable<GeneratedStage['hung']>[number];
/** a hanger stands this far in from the deck's end (px), this thick (px) */
const HANGER = { inset: 14, thick: 4 } as const;

class HungPiece implements StagePiece {
  readonly kind = 'hung';
  readonly layers: readonly PieceLayer[] = ['back'];
  constructor(private readonly rows: readonly Hung[]) {}
  step(): void {}
  draw(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.strokeStyle = '#8a6a3f';
    ctx.lineWidth = HANGER.thick;
    for (const h of this.rows) {
      ctx.beginPath();
      for (const x of [h.x0 + HANGER.inset, h.x1 - HANGER.inset]) {
        ctx.moveTo(x, h.y);
        ctx.lineTo((h.x0 + h.x1) / 2 + (x - (h.x0 + h.x1) / 2) * 0.4, h.line);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}

export const HUNG_PIECE: PieceKind = {
  id: 'hung',
  start(stage: GeneratedStage): StagePiece | null {
    return stage.hung?.length ? new HungPiece(stage.hung) : null;
  },
};
