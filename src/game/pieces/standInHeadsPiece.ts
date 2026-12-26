/**
 * pieces/standInHeadsPiece — A STAND-IN for the two heads 7-4 rolls down its temple (ENG-W7HEAD's pieces/headPiece.ts, not on this base yet), for the toy of the two bodies alone: each lies asleep
 * on the road; he walks into it, and it rolls home and lies still. It keeps the one promise the bodies ask (twoBodies.ts HeadGiver). IT GOES as that piece comes in.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { TWO, type HeadGiver } from '../twoBodies.ts';
import { drawHomeHead } from '../twoBodiesArt.ts';

export interface StandInHead { n: 0 | 1; x: number; home: number; floor: number }
const ROLL = 150, GAIN = 260, R = TWO.head / 2;
export class StandInHeadsPiece implements StagePiece, HeadGiver {
  readonly kind = 'standInHeads';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly heads: Array<StandInHead & { at: number; v: number; turn: number; go: boolean; still: number; taken: boolean }>;
  constructor(rows: readonly StandInHead[]) { this.heads = rows.map((r) => ({ ...r, at: r.x, v: 0, turn: 0, go: false, still: 0, taken: false })); }
  step(dt: number, host: PieceHost) {
    const p = host.player;
    for (const h of this.heads) {
      if (h.taken) continue;
      const d = Math.sign(h.home - h.x);
      if (!h.go) { if (p.grounded && Math.abs(p.y - h.floor) < 6 && Math.abs(p.x - h.at) < R) { h.go = true; sound.playStoneHears(); } continue; }
      const left = (h.home - h.at) * d;
      if (left <= 0.5) { h.at = h.home; h.v = 0; h.still += dt; continue; }
      h.v = Math.min(ROLL, h.v + GAIN * dt, Math.sqrt(2 * GAIN * left) + 8);
      const s = Math.min(left, h.v * dt) * d; h.at += s; h.turn += s / R;
    }
  }
  takeHead(n: 0 | 1) { const h = this.heads.find((q) => q.n === n); if (!h || h.taken || h.still < 0.15) return null; h.taken = true; return { x: h.at, y: h.floor - R, turn: h.turn }; }
  respawn() {}
  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost) { for (const h of this.heads) if (!h.taken) drawHomeHead(ctx, h.n, h.at, h.floor - R, h.turn, 0, 0, { x: 0, y: 0 }, 0, host.t); }
}
export const STAND_IN_HEADS_PIECE: PieceKind = { id: 'standInHeads', start: (stage) => (stage.standInHeads?.length ? new StandInHeadsPiece(stage.standInHeads) : null) };
