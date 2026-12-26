/**
 * pieces/bellPiece — THE LUNCH BELL running on a stage (lunchBell.ts, ENG-W6MUD; direct/lay.ts Beat.bell). It draws nothing.
 * All of it from the stage's rows; no stage id, world number or x of its own.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { sound } from '../audio.ts';
import { BELL, BELL_RANG, type BellRow } from '../lunchBell.ts';

/** PieceHost.had is the tide's reader (ENG-W6TIDE): has this moment come */
type Reader = PieceHost & { had?(name: string): boolean };

export class BellPiece implements StagePiece {
  readonly kind = 'bell';
  readonly layers: readonly PieceLayer[] = [];
  /** each row: when it was set going (game time), NaN: not yet; and whether it has rung */
  readonly now: Array<{ row: BellRow; at: number; rang: boolean }>;
  private last = NaN;
  constructor(rows: readonly BellRow[]) { this.now = rows.map((row) => ({ row, at: NaN, rang: false })); }

  step(_dt: number, host: PieceHost): void {
    const x = host.player.x, was = Number.isNaN(this.last) ? x : this.last;
    this.last = x;
    for (const b of this.now) {
      if (b.rang) continue;
      const r = b.row;
      if (Number.isNaN(b.at)) {
        if (r.on !== undefined ? !(x >= r.x && (host as Reader).had?.(r.on)) : !(Math.abs(x - r.x) <= BELL.near || (was < r.x) !== (x < r.x))) continue;
        b.at = host.t;
      }
      if (host.t - b.at < (r.after ?? 0)) continue;
      b.rang = true;
      sound.playFarBell(r.side ?? 0, !!r.birds);
      host.moment?.(BELL_RANG);
    }
  }
  /** put back: what still sounds of it is cut; it does not ring again */
  respawn(): void { sound.cutFarBell(); }
}
export const BELL_PIECE: PieceKind = { id: 'bell', start: (stage: GeneratedStage) => (stage.bells?.length ? new BellPiece(stage.bells) : null) };
