/**
 * pieces/beatScriptPiece — the stage's scripted WALKERS WITH NO BODY on the piece hook (beatScript.ts; direct/lay.ts lays them): each
 * writes its footfall beat (footBeat.ts) every fixed step, for the pieces that read one (a glowworm thread, a frog line). It draws
 * nothing and never hurts him. A respawn starts each script again from its first move, the beat reset, as a creature's gait would.
 * It steps BEFORE every reader (pieces/index.ts), so a footfall is acted on the step it lands.
 */
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { claimFootBeat, resetFootBeat, type FootBeat } from '../footBeat.ts';
import { beatStep, newBeatRun, type BeatRun, type BeatScript } from '../beatScript.ts';

export class BeatScriptPiece implements StagePiece {
  readonly kind = 'beat-script';
  readonly layers: readonly PieceLayer[] = [];
  readonly runs: BeatRun[];
  readonly beats: FootBeat[];

  constructor(stage: GeneratedStage, readonly scripts: readonly BeatScript[]) {
    // (each takes its beat as its own: a beat another writer has, a second script or a creature's gait, is refused at the start)
    this.beats = scripts.map((s, i) => claimFootBeat(stage, s.beat, `beat-script ${i + 1}`));
    this.runs = scripts.map(newBeatRun);
    for (const b of this.beats) resetFootBeat(b);
  }

  step(dt: number, host: PieceHost) {
    for (let i = 0; i < this.scripts.length; i++) beatStep(this.scripts[i], this.runs[i], this.beats[i], dt, host.t, host.easy);
  }

  respawn() {
    for (let i = 0; i < this.scripts.length; i++) {
      Object.assign(this.runs[i], newBeatRun(this.scripts[i]));
      resetFootBeat(this.beats[i]);
    }
  }
}

export const BEAT_SCRIPT_PIECE: PieceKind = {
  id: 'beat-script',
  start(stage) {
    return stage.walkers?.length ? new BeatScriptPiece(stage, stage.walkers) : null;
  },
};
