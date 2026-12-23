/**
 * pieces/footprintsPiece — HIS FOOTPRINTS running on a stage (footprints.ts, ENG-W6MUD; direct/lay.ts Beat.prints): it hears nothing and changes nothing;
 * it writes down where he steps, and stamps what the screen shows. All of it from the stage's rows; no stage id, world number or x of its own.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { stampPrint, warmPrint } from '../mudArt.ts';
import { newTrail, PRINT, printsAt, tread, type PrintRow, type Trail } from '../footprints.ts';

export class FootprintsPiece implements StagePiece {
  readonly kind = 'prints';
  // (over the sand, which is laid in front of him: pieces/openWaterPiece.ts)
  readonly layers: readonly PieceLayer[] = ['front'];
  readonly trails: Trail[] = [];
  /** where his last print is, and on which floor */
  private lastX = NaN;
  private lastOn = -1;
  constructor(private readonly rows: readonly PrintRow[]) { warmPrint(); }

  step(_dt: number, host: PieceHost): void {
    const p = host.player, on = host.standingOnId;
    if (!p.grounded || on < 0 || p.climbing || p.swim) { this.lastOn = -1; return; }
    if (on === this.lastOn && Math.abs(p.x - this.lastX) < PRINT.step) return;
    const floor = host.platforms.find((q) => q.id === on);
    this.lastOn = on; this.lastX = p.x;
    if (!floor || Math.abs(p.y - floor.y) > 3 || !printsAt(this.rows, floor, p.x)) return;
    let t = this.trails.find((q) => q.floor === floor);
    if (!t) this.trails.push((t = newTrail(floor)));
    tread(t, p.x, p.facing);
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost): void {
    const v = host.view, x0 = v.x - 20, x1 = v.x + v.w / v.zoom + 20, y0 = v.y - 20, y1 = v.y + v.h / v.zoom + 20;
    for (const t of this.trails) {
      const f = t.floor;
      if (f.broken || f.y < y0 || f.y > y1 || f.x > x1 || f.x + f.width < x0) continue;
      const a = Math.max(0, Math.floor((x0 - f.x) / PRINT.step)), b = Math.min(t.way.length - 1, Math.floor((x1 - f.x) / PRINT.step));
      for (let i = a; i <= b; i++) if (t.way[i] !== 0) stampPrint(ctx, f.x + t.x[i], f.y + (i % 2 ? PRINT.far : PRINT.near), t.way[i] as 1 | -1);
    }
  }
}
export const FOOTPRINTS_PIECE: PieceKind = { id: 'prints', start: (stage: GeneratedStage) => (stage.footprints?.length ? new FootprintsPiece(stage.footprints) : null) };
