/**
 * pieces/lostPiece — DOT'S HELP WHEN HE IS LOST at play (lostWatch.ts; ENG-37B P6): on a stage that names its places (GeneratedStage
 * lostPlaces, direct/lay.ts layout row `places`), each step his feet go to the watch; a rung it answers goes to Dot through the host's
 * `help` (engine.ts: her one queue, struggle help in its own key, one voice at a time). Rung 1 names the next place; rung 2 she flies a
 * little way toward it. Draws nothing, moves nothing, never hurts him. A respawn keeps what he has seen (he has still seen it).
 */
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { LostWatch, type LostPlace, type LostRung } from '../lostWatch.ts';

class LostPiece implements StagePiece {
  readonly kind = 'lost';
  readonly layers: readonly PieceLayer[] = [];
  private readonly watch: LostWatch;
  /** every rung said this run, in order (tests and the bots read it) */
  readonly said: LostRung[] = [];
  constructor(places: readonly LostPlace[], easy: boolean) {
    this.watch = new LostWatch(places, easy);
  }

  step(dt: number, host: PieceHost) {
    const p = host.player;
    const ground = p.grounded || p.climbing || !!p.hanging;
    const r = this.watch.step(dt, p.x, p.y, ground);
    if (!r) return;
    this.said.push(r);
    host.help?.(r.text, { key: r.key, way: true, ...(r.at ? { at: r.at } : {}) });
  }
}

export const LOST_PIECE: PieceKind = {
  id: 'lost',
  start(stage: GeneratedStage, host: PieceHost) {
    return stage.lostPlaces?.length ? new LostPiece(stage.lostPlaces, host.easy) : null;
  },
};
