/**
 * pieces/hornPiece — THE HORN FAR ABOVE (ENG-41A P4; World 4's mix, 4-1: "a horn sounds far above, the first sound of the General in World
 * 4, no words yet"): at each x the stage lays (GeneratedStage.horns, from direct/lay.ts Beat.horns) a war horn sounds far off
 * (audio.ts playHorn, sfx.ts horn) the first time he passes it on this visit. A respawn never sounds it again. No words, no hazard, no
 * hold: it draws nothing and hurts nothing.
 * No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceKind, PieceHost, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { sound } from '../audio.ts';

class HornPiece implements StagePiece {
  readonly kind = 'horn';
  readonly layers: readonly PieceLayer[] = [];
  /** the horns sounded this visit (by index), in the order they sounded: the tests read it */
  readonly sounded: number[] = [];

  constructor(private readonly xs: readonly number[]) {}

  step(_dt: number, host: PieceHost): void {
    const x = host.player.x;
    for (let i = 0; i < this.xs.length; i++) {
      if (x >= this.xs[i] && !this.sounded.includes(i)) {
        this.sounded.push(i);
        sound.playHorn();
      }
    }
  }
}

export const HORN_PIECE: PieceKind = {
  id: 'horn',
  start(stage: GeneratedStage): StagePiece | null {
    return stage.horns?.length ? new HornPiece(stage.horns) : null;
  },
};
