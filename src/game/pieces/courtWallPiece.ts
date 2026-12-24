/** pieces/courtWallPiece — draws a level's walls of old court stone (Platform.stone 'court', courtWall.ts), behind him and behind all that moves in them */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { loadAsks } from '../askStone.ts';
import { drawCourtWall, drawLineBack, lineBacks, standsOver, type CourtWall, type LineBack } from '../courtWall.ts';
import type { Platform } from '../types.ts';

export class CourtWallPiece implements StagePiece {
  readonly kind = 'courtWall';
  readonly layers: readonly PieceLayer[] = ['back'];
  readonly walls: CourtWall[];
  readonly backs: LineBack[];
  constructor(walls: readonly Platform[], all: readonly Platform[], lines: ReadonlyArray<ReadonlyArray<{ x: number; y: number }>> = []) {
    loadAsks();
    this.backs = lineBacks(lines, all);
    // (its top is worn light only where feet can come: nothing solid lies on it)
    this.walls = walls.map((p) => ({ p, h: standsOver(p, all), top: !all.some((q) => q !== p && q.type === 'solid' && q.y < p.y && q.y + q.height > p.y - 30 && q.x < p.x + p.width - 2 && q.x + q.width > p.x + 2) }));
  }
  step() { /* it stands */ }
  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 12, x1 = v.x + v.w + 12, y0 = v.y - 12, y1 = v.y + v.h + 12;
    for (const q of this.backs) if (q.x < x1 && q.x + q.w > x0 && q.y < y1 && q.y + q.h > y0) drawLineBack(ctx, q);
    for (const q of this.walls) if (!q.p.broken && q.p.x < x1 && q.p.x + q.p.width > x0 && q.p.y < y1 && q.p.y + q.p.height > y0) drawCourtWall(ctx, q);
  }
}
export const COURT_WALL_PIECE: PieceKind = { id: 'courtWall', start: (stage) => { const walls = stage.platforms.filter((p) => p.stone === 'court'); return walls.length ? new CourtWallPiece(walls, stage.platforms, /* (the great hand's own line shines on nothing: ENG-W6MUD) */ stage.faces?.filter((f) => !f.hand).map((f) => f.groove)) : null; } };
