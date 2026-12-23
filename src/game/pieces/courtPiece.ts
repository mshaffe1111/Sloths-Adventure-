/**
 * pieces/courtPiece — THE COURT'S WALL running on a stage (courtWall.ts has the rule; direct/lay.ts Beat.courts lays it; ENG-W6MUD). It takes his order from
 * the carving as it is done (PieceHost.handOut: the first picture he finishes hands over order 0, the next order 1), slides the chairs, and draws them BEHIND
 * him: he is 89 tall and the next seat is 60 up, so his head is in front of it. It never hurts him and names no stage. `log`: what each chair did and when.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { Platform } from '../types.ts';
import type { Square } from '../pictures/picture.ts';
import { sound } from '../audio.ts';
import { breathNow } from '../faceStone.ts';
import { COURT, colX, columnsOf, courtOut, holds, newCourtRun, sillY, stepCourt, tellCourt, wholeCourt, type Chair, type CourtEvent, type CourtLaid, type CourtRun } from '../courtWall.ts';
import { drawChair, drawCourt } from '../courtArt.ts';

/** a stand-in order is told as he comes this near (px) */
const NEAR = 260;

export class CourtPiece implements StagePiece {
  readonly kind = 'court';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly runs: CourtRun[];
  /** the orders he has handed over so far, as columns */
  readonly orders: number[][] = [];
  readonly log: Array<{ t: number; wall: number; what: CourtEvent; k: number }> = [];
  private seats: Array<Array<Platform | undefined>> = [];
  private readonly his = { x: 0, y: 0 };
  private readonly box = { x0: 0, y0: 0, x1: 0, y1: 0 };

  constructor(readonly rows: readonly CourtLaid[]) { this.runs = rows.map(newCourtRun); }

  /** a carving is done: this is the order he filled the chairs in. What is no order of five chairs is some other picture's, and is not ours */
  takeSquares(squares: readonly Square[]) { const c = columnsOf(squares); if (c) this.orders.push(c); }

  private find(host: PieceHost) {
    if (this.seats.length && this.seats.every((w) => w.every((q) => q && host.platforms.includes(q)))) return;
    this.seats = this.rows.map((r) => r.seats.map((id) => host.platforms.find((q) => q.id === id)));
  }
  private ahead(host: PieceHost) { return COURT.ahead[host.easy ? 'easy' : 'normal']; }

  step(dt: number, host: PieceHost) {
    this.find(host);
    const p = host.player, breath = breathNow(host.easy), ahead = this.ahead(host);
    this.rows.forEach((r, i) => {
      const run = this.runs[i], seats = this.seats[i], off = Math.abs(p.x - r.x);
      const say = (what: CourtEvent, k: number) => {
        this.log.push({ t: host.t, wall: i, what, k });
        if (what === 'told' || what === 'heard') sound.playStoneHears();
        else if (what === 'out' || what === 'in') sound.playPuzzle('lift');
        else if (what === 'shown') { sound.playRock(); host.moment?.(courtOut(r.id)); }
      };
      if (!run.order) {
        const order = r.stand ? (off < NEAR && p.grounded ? r.stand.map((q) => columnsOf(q)!) : null) : r.lists.every((n) => this.orders[n]) ? r.lists.map((n) => this.orders[n]) : null;
        if (!order) return;
        order.forEach((cols, f) => cols.forEach((c, k) => { const s = seats[f * COURT.five + k]; if (s) s.x = colX(r, c) - COURT.seat / 2; }));
        const seen = off < COURT.sees;
        tellCourt(r, run, order, breath, ahead, seen);
        say('told', -1);
        if (!seen) host.moment?.(courtOut(r.id));
      }
      // (as they come out for the first time he sees all of it: the picture eases wider till the wall and he are both in it)
      if (!run.shown && off < COURT.sees) {
        const half = COURT.col * COURT.five / 2 + 24, b = this.box;
        b.x0 = Math.min(r.x - half, p.x - 60); b.x1 = Math.max(r.x + half, p.x + 60); b.y0 = Math.max(sillY(r, 0), p.y - 420) - 30; b.y1 = Math.max(r.floor, p.y) + 40;
        host.frame(b); host.show();
      }
      const on = p.grounded ? r.seats.indexOf(host.standingOnId) : -1;
      const sill = r.sills.slice(0, -1).indexOf(host.standingOnId);
      // (the doorstep, or the court's floor a step under it)
      const ledge = !p.grounded || on >= 0 ? -1 : sill >= 0 ? sill + 1 : off < 150 && p.y > r.floor - 4 && p.y < r.floor + 30 ? 0 : -1;
      stepCourt(r, run, dt, on, ledge, breath, ahead, say);
      run.chairs.forEach((c, k) => { const s = seats[k]; if (s) s.broken = !holds(c); });
    });
  }

  respawn(host: PieceHost) {
    this.find(host);
    this.rows.forEach((r, i) => { wholeCourt(r, this.runs[i], this.ahead(host)); this.runs[i].chairs.forEach((c, k) => { const s = this.seats[i][k]; if (s) s.broken = !holds(c); }); });
  }

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, breath = breathNow(host.easy), his = this.his;
    his.x = host.player.x; his.y = host.player.y - 50;
    this.rows.forEach((r, i) => {
      const half = COURT.col * COURT.five / 2 + 40, top = sillY(r, r.lists.length - 1);
      if (r.x + half < v.x || r.x - half > v.x + v.w || r.floor < v.y || top - 60 > v.y + v.h) return;
      const run = this.runs[i];
      drawCourt(ctx, r, run, v.y, v.y + v.h);
      run.chairs.forEach((c: Chair, k) => { if (run.order) drawChair(ctx, r, k, run.order[Math.floor(k / COURT.five)][k % COURT.five], c, breath, his); });
    });
  }
}

export const COURT_PIECE: PieceKind = { id: 'court', start(stage) { return stage.courts?.length ? new CourtPiece(stage.courts) : null; } };
