/**
 * pieces/clawPiece — DOT ON HIS CLAW on a stage (ENG-41A P3; clawHold.ts is the rule): over each stretch the stage lays (GeneratedStage
 * .claw, from direct/lay.ts Beat.claw) she hangs on to his front claw: her painted perch frame (dotSprite.ts drawDotFrame 'perch') with
 * her feet ON his claw, drawn BEHIND him ('world') so his claw covers her toes, leaning back against the pull; at a tug's spot she pulls
 * toward the overhang once. The guide draws no second Dot while she
 * holds on (`dotLight`: DotLight.held), and her words come from her place.
 * No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceKind, PieceHost, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { DotLight } from '../dotLight.ts';
import { CLAW, newClaw, stepClaw, type ClawRow, type ClawState } from '../clawHold.ts';
import { DOT_FRAMES, drawDotFrame, warmDot } from '../dotSprite.ts';

class ClawPiece implements StagePiece {
  readonly kind = 'claw';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly st: ClawState = newClaw();

  constructor(private readonly row: ClawRow) {
    warmDot();
  }

  step(dt: number, host: PieceHost): void {
    stepClaw(this.st, this.row, host.player, dt);
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, _host: PieceHost): void {
    if (!this.st.on) return;
    // (her middle over her feet: half her drawn height up, less her toes; drawDotFrame turns by tilt x face, so the world lean is kept)
    const f = DOT_FRAMES.perch;
    const up = (f.h * CLAW.k) / 2 - CLAW.toes;
    drawDotFrame(ctx, 'perch', this.st.x + Math.sin(this.st.tilt) * up, this.st.y - Math.cos(this.st.tilt) * up, CLAW.k, this.st.face, this.st.tilt * this.st.face);
  }

  dotLight(_host: PieceHost, out: DotLight): void {
    if (!this.st.on) return;
    out.on = true;
    out.held = true;
    out.x = this.st.x;
    out.y = this.st.y;
  }
}

export const CLAW_PIECE: PieceKind = {
  id: 'claw',
  start(stage: GeneratedStage): StagePiece | null {
    return stage.claw?.stretches.length ? new ClawPiece(stage.claw) : null;
  },
};
