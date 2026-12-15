/**
 * pieces/hungPiece — THE HUNG PLATFORM (ENG-44A P4; 4-4 "Both Hands": "a soldiers' platform hung under a rope, a flag, a heart, Dot beside
 * him"): for each hung platform the stage lays (GeneratedStage.hung, from direct/lay.ts Beat.hung) the painted deck over its platform (its
 * walk top the deck's top edge) and two hangers up to pulleys on the taut line over it (lineArt.ts drawHungDeck, the lead's Hugging Face
 * cut). The engine draws no platform look for it (Platform.art 'deck'). Until the pictures have loaded a plain deck and hangers stand in
 * for that moment. No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceKind, PieceHost, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { drawHungDeck, warmLineArt } from '../lineArt.ts';

type Hung = NonNullable<GeneratedStage['hung']>[number];

class HungPiece implements StagePiece {
  readonly kind = 'hung';
  readonly layers: readonly PieceLayer[] = ['world'];
  constructor(private readonly rows: readonly Hung[]) {
    warmLineArt();
  }
  step(): void {}
  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost): void {
    for (const h of this.rows) {
      const p = host.platforms.find((q) => q.x === h.x0 && q.y === h.y) ?? { x: h.x0, y: h.y, width: h.x1 - h.x0 };
      if (drawHungDeck(ctx, p, h.line)) continue;
      ctx.fillStyle = '#7a5a34';
      ctx.fillRect(p.x, p.y, p.width, 20);
    }
  }
}

export const HUNG_PIECE: PieceKind = {
  id: 'hung',
  start(stage: GeneratedStage): StagePiece | null {
    return stage.hung?.length ? new HungPiece(stage.hung) : null;
  },
};
