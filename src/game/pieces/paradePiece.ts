/**
 * pieces/paradePiece — THE OUTFLOW PARADE and THE PROWLER'S HALL MOUTH on the piece hook (parade.ts; ENG-39C B4, 3-9 beats 1 and 10;
 * direct/lay.ts lays them). Scenery: no hit box, it never hurts, holds or moves him, and nothing reads it.
 *
 *   'under'  the hall mouth, far back behind every floor, on a layer that scrolls slower than his ground (eyes.ts eyeDrawn)
 *   'world'  the runners, after the platforms and BEHIND him (they never cover him), each at its catalog size, a bloom round each of a
 *            `bloom` row
 * A row's Wire (`on`) reads the want kit (PieceHost.wantOut). A respawn behind a row's trigger puts the row back: it runs again when he
 * passes the trigger again. A fixed pool: nothing is made in a step or a frame.
 */
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { HALL, newParadeRun, pastTrigger, paradeOut, paradeStep, resetParade, type HallRow, type ParadeRow, type ParadeRun } from '../parade.ts';
import { evalWire } from '../puzzleKit.ts';
import { eyeDrawn } from '../eyes.ts';
import { drawBloomAt, drawHall, drawRunner, hallHeight, runnerTall, warmFriendsArt } from '../friendsArt.ts';

export class ParadePiece implements StagePiece {
  readonly kind = 'parade';
  readonly layers: readonly PieceLayer[] = ['under', 'world'];
  readonly runs: ParadeRun[];

  constructor(readonly rows: readonly ParadeRow[], readonly halls: readonly HallRow[]) {
    this.runs = rows.map(newParadeRun);
    warmFriendsArt();
  }

  /** is a row's Wire on now (no Wire: always) */
  private on(r: ParadeRow, host: PieceHost): boolean {
    return !r.on || evalWire(r.on, (id) => id.startsWith('want:') && !!host.wantOut?.(id.slice(5)));
  }

  step(dt: number, host: PieceHost) {
    for (let i = 0; i < this.rows.length; i++) paradeStep(this.rows[i], this.runs[i], dt, host.t, host.player.x, this.on(this.rows[i], host));
  }

  respawn(host: PieceHost) {
    // (back behind its trigger: the row runs again when he passes it again; a row he respawns past keeps going)
    for (let i = 0; i < this.rows.length; i++) if (!pastTrigger(this.rows[i], host.player.x)) resetParade(this.rows[i], this.runs[i]);
  }

  /** where hall `i` is drawn now (world x): moved toward the view's middle by its depth */
  hallX(i: number, view: PieceHost['view']): number {
    const h = this.halls[i];
    return eyeDrawn(h.x, view.x + view.w / view.zoom / 2, h.depth ?? HALL.depth);
  }

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, x0 = v.x - 200, x1 = v.x + v.w / v.zoom + 200;
    if (layer === 'under') {
      for (let i = 0; i < this.halls.length; i++) {
        const h = this.halls[i], x = this.hallX(i, v);
        if (x + h.w / 2 < x0 || x - h.w / 2 > x1 || h.y - hallHeight(h) > v.y + v.h / v.zoom + 100 || h.y < v.y - 100) continue;
        drawHall(ctx, x, h.y, h.w);
      }
      return;
    }
    for (let i = 0; i < this.rows.length; i++) {
      const r = this.rows[i], run = this.runs[i];
      if (!paradeOut(run)) continue;
      for (let k = 0; k < run.runners.length; k++) {
        const q = run.runners[k];
        if (q.phase === 'wait' || q.phase === 'done' || q.x < x0 || q.x > x1) continue;
        const who = r.runners[k], up = who.up ?? 0;
        if (r.bloom) drawBloomAt(ctx, q.x, r.floor - up - runnerTall(who.look) / 2, 1, host.t + k);
        drawRunner(ctx, who.look, q.x, r.floor, q.facing, q.ran, host.t + k * 0.37, up, q.phase === 'look' && q.pace === 0);
      }
    }
  }
}

export const PARADE_PIECE: PieceKind = {
  id: 'parade',
  start(stage: GeneratedStage) {
    return stage.parades?.length || stage.halls?.length ? new ParadePiece(stage.parades ?? [], stage.halls ?? []) : null;
  },
};
