/**
 * pieces/helpSlabPiece — THE SLAB THAT COMES FOR WHOEVER FALLS AGAIN (helpSlab.ts has the rule; direct/lay.ts Beat.helps lays it) on the piece hook. Its paint is hallStone.ts's. `help:<n>` is a
 * moment as the n-th comes. A put-back leaves it out; only the level begun anew takes it in again.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { hallLedge, loadHall } from '../hallStone.ts';
import { HELP, helpLong, newHelp, stepHelp, type HelpLaid, type HelpRun } from '../helpSlab.ts';

const INK = '#26262b';
export class HelpSlabPiece implements StagePiece {
  readonly kind = 'helpSlab';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly runs: HelpRun[];
  constructor(readonly rows: readonly HelpLaid[]) { loadHall(); this.runs = rows.map(newHelp); }
  step(dt: number, host: PieceHost) {
    const v = host.view;
    this.rows.forEach((r, i) => {
      const s = this.runs[i], sees = v.x < r.x0 + 40 && v.x + v.w > r.x0 + 40 && v.y < r.y && v.y + v.h > r.y;
      if (stepHelp(r, s, dt, host.player, sees)) { sound.playStoneMoves(0.5); sound.playKnock(); host.shake(0.12); host.moment?.(`help:${i + 1}`); }
      const p = s.out > 0 ? host.platforms.find((q) => q.id === r.id) : undefined;
      if (p) { p.broken = false; p.width = helpLong(r, s); }
    });
  }
  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) {
    const v = host.view, a = v.x - 40, b = v.x + v.w + 40;
    this.rows.forEach((r, i) => {
      const s = this.runs[i], w = helpLong(r, s), h = r.thin ?? HELP.thin; if (s.out <= 0 || r.x0 > b || r.x0 + w < a) return;
      const shake = s.out < 1 ? Math.sin(host.t * 60) * 0.9 : 0;
      if (hallLedge(ctx, r.x0, r.y + shake, w)) return;
      ctx.save(); ctx.translate(r.x0, r.y + shake);
      ctx.fillStyle = INK; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#c9c4b8'; ctx.fillRect(0, 2.5, Math.max(0, w - 2.5), 8); ctx.fillStyle = '#a39d90'; ctx.fillRect(0, 10.5, Math.max(0, w - 2.5), h - 13);
      // (its joints move out with it)
      ctx.fillStyle = 'rgba(38, 38, 43, 0.45)'; for (let x = w - 92; x > 4; x -= 92) ctx.fillRect(x, 11, 2.5, h - 14);
      ctx.restore();
    });
  }
}
export const HELP_SLAB_PIECE: PieceKind = { id: 'helpSlab', start: (stage) => (stage.helps?.length ? new HelpSlabPiece(stage.helps) : null) };
