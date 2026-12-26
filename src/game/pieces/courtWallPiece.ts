/** pieces/courtWallPiece — draws a level's walls of old court stone (Platform.stone 'court', courtWall.ts), behind him and behind all that moves in them */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { loadAsks } from '../askStone.ts';
import { isCourt } from '../courtKind.ts'; // (ENG-W6MUD)
import { drawCourtWall, drawLineBack, lineBacks, standsOver, type CourtWall, type LineBack } from '../courtWall.ts';
import { drawHouse, type House, type HouseRow } from '../oldHouse.ts'; // (ENG-W6MUD)
import type { Platform } from '../types.ts';

/** the banks of earth that stand right against a deep wall's sides */
const banksOf = (p: Platform, all: readonly Platform[]) => (['l', 'r'] as const).filter((s) => p.height > 300 && p.width > 60 && all.some((q) => q.type === 'solid' && q.style && !isCourt(q) && q.width > 90 && Math.abs(s === 'l' ? q.x + q.width - p.x : q.x - p.x - p.width) < 3 && q.y <= p.y + 4 && q.y + q.height > p.y + 90));

export class CourtWallPiece implements StagePiece {
  readonly kind = 'courtWall';
  /** its walls and houses lie behind him, and behind the flags (thingsee.mjs) */
  readonly paintsOver = 'back' as const;
  readonly layers: readonly PieceLayer[] = ['back'];
  readonly walls: CourtWall[];
  readonly backs: LineBack[];
  readonly houses: House[];
  constructor(walls: readonly Platform[], all: readonly Platform[], lines: ReadonlyArray<ReadonlyArray<{ x: number; y: number }>> = [], houses: readonly HouseRow[] = []) {
    loadAsks(); this.houses = houses.map((q) => ({ ...q })); const built = houses.some((q) => !q.plain);
    this.backs = lineBacks(lines, all);
    // (its top is worn light only where feet can come: nothing solid lies on it)
    this.walls = walls.map((p) => ({ p, h: standsOver(p, all), open: built, ...(built ? { bank: banksOf(p, all) } : {}), top: !all.some((q) => q !== p && q.type === 'solid' && q.y < p.y && q.y + q.height > p.y - 30 && q.x < p.x + p.width - 2 && q.x + q.width > p.x + 2) }));
  }
  step() { /* it stands */ }
  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 12, x1 = v.x + v.w + 12, y0 = v.y - 12, y1 = v.y + v.h + 12;
    for (const q of this.houses) if (q.x0 - 60 < x1 && q.x1 + 60 > x0 && q.y0 < y1 && q.foot > y0) drawHouse(ctx, q);
    for (const q of this.backs) if (q.x < x1 && q.x + q.w > x0 && q.y < y1 && q.y + q.h > y0) drawLineBack(ctx, q);
    for (const q of this.walls) if (!q.p.broken && q.p.x < x1 && q.p.x + q.p.width > x0 && q.p.y < y1 && q.p.y + q.p.height > y0) drawCourtWall(ctx, q);
  }
}
export const COURT_WALL_PIECE: PieceKind = { id: 'courtWall', start: (stage) => { const walls = stage.platforms.filter((p) => isCourt(p) && p.stone !== 'sunk'); return walls.length || stage.houses ? new CourtWallPiece(walls, stage.platforms, /* (the great hand's own line shines on nothing: ENG-W6MUD) */ stage.faces?.filter((f) => !f.hand).map((f) => f.groove), stage.houses) : null; } };
