/**
 * pieces/missFallPiece — A MISS THAT COSTS A HEART on the piece hook (ENG-W6LEAF; missFall.ts has the rule; direct/lay.ts Beat.missFloors lays it): watches what held him last
 * and how high it was, and asks the engine's one heart when he comes down too far. It draws nothing: the flinch, the sound and the heart on the bar say it. Names no stage.
 */
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { newMissRun, stepMiss, type MissFloorRow, type MissHim } from '../missFall.ts';

export class MissFallPiece implements StagePiece {
  readonly kind = 'missFall';
  readonly layers: readonly PieceLayer[] = [];
  /** the times it cost him, for the tests */
  readonly log: Array<{ t: number; y: number }> = [];
  private run = newMissRun();
  private due = false;
  private readonly him: MissHim = { x: 0, y: 0, grounded: false, held: false, nose: false };
  constructor(readonly rows: readonly MissFloorRow[], private readonly noses: ReadonlySet<number>) {}
  step(_dt: number, host: PieceHost) {
    const p = host.player, h = this.him;
    h.x = p.x; h.y = p.y; h.grounded = p.grounded; h.held = !!(p.climbing || p.hanging || p.swim); h.nose = p.grounded && this.noses.has(host.standingOnId);
    this.due = stepMiss(this.run, this.rows, h, host.easy);
    if (this.due) this.log.push({ t: host.t, y: p.y });
  }
  hurts(host: PieceHost): PieceHurt | null {
    // (he stays there: a jolt straight up, no knock to a side)
    return this.due ? { amount: 1, fromX: host.player.x, hold: true } : null;
  }
  respawn() { this.run = newMissRun(); this.due = false; }
}
export const MISS_FALL_PIECE: PieceKind = { id: 'missFall', start: (stage) => (stage.missFloors?.length ? new MissFallPiece(stage.missFloors, new Set((stage.noses ?? []).map((n) => n.id))) : null) };
