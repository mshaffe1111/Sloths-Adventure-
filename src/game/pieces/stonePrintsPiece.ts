/**
 * pieces/stonePrintsPiece — PRINTS OF STONE FEET, and the window they come from, on the piece hook (stonePrints.ts has the rule; direct/lay.ts Beat.stonePrints lays them; ENG-W6LEAF). It hears
 * nothing and changes nothing: they are there to be read. Under everybody's feet, so before the sentries in the list.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { drawLineBack, type LineBack } from '../courtWall.ts';
import { windowWall } from '../sentryHall.ts';
import { StoneTrail } from '../stonePrintsArt.ts';
import type { StonePrints } from '../stonePrints.ts';

export class StonePrintsPiece implements StagePiece {
  readonly kind = 'stone prints';
  readonly layers: readonly PieceLayer[] = ['under', 'world'];
  /** the old wall each window is in */ private readonly walls: LineBack[];
  private readonly trails: StoneTrail[];
  constructor(readonly rows: readonly StonePrints[]) { this.walls = rows.flatMap((r) => (r.window === undefined ? [] : [windowWall(r.window, r.floor)])); this.trails = rows.map((r) => new StoneTrail(r)); this.settle(); }
  settle(): void { for (const t of this.trails) t.warm(); }
  step(): void {}
  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost): void { const v = host.view, a = v.x - 20, b = v.x + v.w + 20; if (layer === 'under') { for (const q of this.walls) if (q.x < b && q.x + q.w > a) drawLineBack(ctx, q); return; } for (const t of this.trails) { t.draw(ctx, a, b); t.wind(ctx, host.t, a, b); } }
}
export const STONE_PRINTS_PIECE: PieceKind = { id: 'stone prints', start: (stage) => (stage.stonePrints?.length ? new StonePrintsPiece(stage.stonePrints) : null) };
