/** pieces/courtWallPiece — draws a level's walls of old court stone (Platform.stone 'court', courtWall.ts), behind him and behind all that moves in them */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { loadAsks } from '../askStone.ts';
import { isCourt } from '../courtKind.ts'; // (ENG-W6MUD)
import { drawCourtWall, drawLineBack, lineBacks, type CourtWall, type LineBack } from '../courtWall.ts';
import { drawHouse, type House, type HouseRow } from '../oldHouse.ts'; // (ENG-W6MUD)
import type { Platform } from '../types.ts';

export class CourtWallPiece implements StagePiece {
  readonly kind = 'courtWall';
  readonly layers: readonly PieceLayer[] = ['back'];
  readonly walls: CourtWall[];
  readonly backs: LineBack[];
  readonly houses: House[];
  constructor(walls: readonly Platform[], all: readonly Platform[], lines: ReadonlyArray<ReadonlyArray<{ x: number; y: number }>> = [], houses: readonly HouseRow[] = []) {
    loadAsks(); this.houses = houses.map((q) => ({ ...q }));
    this.backs = lineBacks(lines, all);
    // (its top is worn light only where feet can come: nothing solid lies on it)
    this.walls = walls.map((p) => ({ p, open: houses.length > 0, top: !all.some((q) => q !== p && q.type === 'solid' && q.y < p.y && q.y + q.height > p.y - 30 && q.x < p.x + p.width - 2 && q.x + q.width > p.x + 2) }));
  }
  step() { /* it stands */ }
  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 12, x1 = v.x + v.w + 12, y0 = v.y - 12, y1 = v.y + v.h + 12;
    for (const q of this.houses) if (q.x0 < x1 && q.x1 > x0 && q.y0 < y1 && q.y1 > y0) drawHouse(ctx, q);
    for (const q of this.backs) if (q.x < x1 && q.x + q.w > x0 && q.y < y1 && q.y + q.h > y0) drawLineBack(ctx, q);
    for (const q of this.walls) if (!q.p.broken && q.p.x < x1 && q.p.x + q.p.width > x0 && q.p.y < y1 && q.p.y + q.p.height > y0) drawCourtWall(ctx, q);
  }
}
export const COURT_WALL_PIECE: PieceKind = { id: 'courtWall', start: (stage) => { const walls = stage.platforms.filter((p) => isCourt(p) && p.stone !== 'sunk'); return walls.length ? new CourtWallPiece(walls, stage.platforms, /* (the great hand's own line shines on nothing: ENG-W6MUD) */ stage.faces?.filter((f) => !f.hand).map((f) => f.groove), stage.houses) : null; } };
