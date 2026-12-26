/**
 * pieces/linePiece — 4-4's soldiers' lines, painted (ENG-44A; lineArt.ts, the lead's Hugging Face cut): on the 'under' layer the STORM
 * SKY with its far lightning (GeneratedStage.sky, direct/lay.ts DirectLayout.sky: behind everything he touches, the 'over the white' read
 * with the mist band); on the 'world' layer every HANGING LINE (Vine.line: its pulley, its rope down the swing, its stopper knot), where
 * the engine draws no liana for it (engine.ts drawnVines, swingVines). The taut lines are ropeArt.ts's (drawTautLine). Until a picture
 * has loaded a plain stroke stands in for that moment. No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceKind, PieceLayer, PieceHost, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Vine } from '../types.ts';
import { drawHangingLine, drawStorm, warmLineArt } from '../lineArt.ts';

class LinePiece implements StagePiece {
  readonly kind = 'lines';
  readonly layers: readonly PieceLayer[];
  /** (its storm is the whole sky: the flags stand before it) */
  readonly paintsOver?: 'under';
  constructor(private readonly hanging: readonly Vine[], private readonly storm: boolean) {
    this.layers = storm ? ['under', 'world'] : ['world'];
    if (storm) this.paintsOver = 'under';
    warmLineArt();
  }
  step(): void {}
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost): void {
    if (layer === 'under' && this.storm) {
      // (the view's box in world px, from the world transform the layer is drawn on)
      const m = ctx.getTransform();
      if (!(m.a > 0 && m.d > 0)) return;
      drawStorm(ctx, { x: -m.e / m.a, y: -m.f / m.d, w: ctx.canvas.width / m.a, h: ctx.canvas.height / m.d }, host.t);
      return;
    }
    if (layer !== 'world') return;
    for (const v of this.hanging) {
      const len = v.bottomY - v.topY, a = v.swingAngle ?? 0;
      if (drawHangingLine(ctx, v.x, v.topY, len, a)) continue;
      ctx.strokeStyle = '#9a7656';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(v.x, v.topY);
      ctx.lineTo(v.x + Math.sin(a) * len, v.topY + Math.cos(a) * len);
      ctx.stroke();
    }
  }
}

export const LINE_PIECE: PieceKind = {
  id: 'lines',
  start(stage: GeneratedStage): StagePiece | null {
    const hanging = (stage.vines ?? []).filter((v) => v.line);
    const taut = (stage.ropes ?? []).some((r) => r.look === 'line');
    if (taut || stage.hung?.length) warmLineArt();
    return hanging.length || stage.sky === 'storm' ? new LinePiece(hanging, stage.sky === 'storm') : null;
  },
};
