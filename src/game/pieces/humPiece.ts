/**
 * pieces/humPiece — the HUM COMPASS at play (humPoint.ts; ENG-37B P3): each step his distance to the stage's hum point (GeneratedStage
 * humPoint, direct/lay.ts layout row `hum`) becomes the hum's level (humGain, louder on Easy), handed to the sound (game/audio.ts
 * humPoint -> audio/humPointVoice.ts, on the effects bus). Nothing else reads it: it moves nothing, draws nothing and never hurts him,
 * so a run plays the same with the sound off. When the steps stop (a pause, the stage over) the sound fades by itself (STALE_MS).
 */
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { humAt } from '../humPoint.ts';
import { sound } from '../audio.ts';
import { LIT_MID } from '../zones.ts';

class HumPiece implements StagePiece {
  readonly kind = 'hum';
  readonly layers: readonly PieceLayer[] = [];
  /** the level last handed to the sound (tests read it) */
  level = 0;
  constructor(private readonly at: { x: number; y: number; reach?: number }) {}

  step(_dt: number, host: PieceHost) {
    const p = host.player;
    this.level = humAt({ x: p.x, y: p.y - LIT_MID }, this.at, host.easy);
    sound.humPoint(this.level);
  }
}

export const HUM_PIECE: PieceKind = {
  id: 'hum',
  start(stage: GeneratedStage) {
    return stage.humPoint ? new HumPiece(stage.humPoint) : null;
  },
};
