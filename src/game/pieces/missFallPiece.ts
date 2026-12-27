/**
 * pieces/missFallPiece — A MISS THAT COSTS A HEART on the piece hook (ENG-W6LEAF; missFall.ts has the rule; direct/lay.ts Beat.missFloors lays it): watches what held him last
 * and how high it was, and asks the engine's one heart when he comes down too far. It draws nothing: the flinch, the sound and the heart on the bar say it. Names no stage.
 */
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { newMissRun, stepMiss, type MissFloorRow, type MissHim } from '../missFall.ts';

export class MissFallPiece implements StagePiece {
  readonly kind = 'missFall';
  readonly neverOnEasy = true;
  readonly layers: readonly PieceLayer[] = [];
  /** the times it cost him, for the tests */
  readonly log: Array<{ t: number; y: number }> = [];
  private run = newMissRun();
  private due = false;
  private readonly him: MissHim = { x: 0, y: 0, grounded: false, held: false, nose: false };
  /** [ENG-W78] the misses on each floor that cost him; the hearts it owes him for them; and the heart that lies there */
  private readonly missed: number[]; private readonly owes: number[]; private readonly lies: Array<{ collected: boolean } | undefined>;
  constructor(readonly rows: readonly MissFloorRow[], private readonly noses: ReadonlySet<number>, hearts: ReadonlyArray<{ type: string; x: number; y: number; collected: boolean }> = []) {
    this.missed = rows.map(() => 0); this.owes = rows.map(() => 0); this.lies = rows.map((q) => (q.heart ? hearts.find((c) => c.type === 'heart' && Math.abs(c.x - q.heart!.x) < 30 && q.y - c.y > 0 && q.y - c.y < 90) : undefined));
  }
  step(_dt: number, host: PieceHost) {
    const p = host.player, h = this.him;
    h.x = p.x; h.y = p.y; h.grounded = p.grounded; h.held = !!(p.climbing || p.hanging || p.swim); h.nose = p.grounded && this.noses.has(host.standingOnId);
    this.due = stepMiss(this.run, this.rows, h, host.easy);
    // (he comes down hard: the engine's own landing says nothing of a fall this short, and without it only the flinch was heard)
    if (this.due) { this.log.push({ t: host.t, y: p.y }); sound.playLand(1); }
    // (one that he has earned while the last still lay there is kept for him; none comes up under his feet)
    for (const [i, q] of this.rows.entries()) {
      if (!q.heart) continue; const c = this.lies[i];
      if (this.due && Math.abs(p.y - q.y) < 4 && p.x >= q.x0 && p.x <= q.x1 && ++this.missed[i] % q.heart.every === 0) this.owes[i]++;
      if (this.owes[i] && c?.collected && Math.abs(p.x - q.heart.x) > 90) { c.collected = false; this.owes[i]--; }
    }
  }
  hurts(host: PieceHost): PieceHurt | null {
    // (he stays there: a jolt straight up, no knock to a side)
    return this.due ? { amount: 1, fromX: host.player.x, hold: true } : null;
  }
  respawn() { this.run = newMissRun(); this.due = false; }
}
export const MISS_FALL_PIECE: PieceKind = { id: 'missFall', start: (stage) => (stage.missFloors?.length ? new MissFallPiece(stage.missFloors, new Set((stage.noses ?? []).map((n) => n.id)), stage.collectibles) : null) };
