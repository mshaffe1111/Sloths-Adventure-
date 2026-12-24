/**
 * pieces/litWordPiece — THE LIT WORD on the piece hook (litWord.ts has the rule, litWordArt.ts the look; direct/lay.ts Beat.words lays it): dark in its slab till it is due, then lit
 * for good, and the great voice says it, once. It gives the moment `word:<word>` (litWord.ts wordLit) as it lights. It draws behind him and names no stage.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { sound } from '../audio.ts';
import { newLitWord, stepWord, wordLit, type LitWordRow, type LitWordRun } from '../litWord.ts';
import { drawLitWord, warmLitWords } from '../litWordArt.ts';

export class LitWordPiece implements StagePiece {
  readonly kind = 'litWord';
  readonly layers: readonly PieceLayer[] = ['world'];
  readonly runs: LitWordRun[];
  constructor(readonly rows: readonly LitWordRow[]) { this.runs = rows.map(newLitWord); warmLitWords(); }
  step(dt: number, host: PieceHost): void {
    this.rows.forEach((q, i) => {
      if (!stepWord(q, this.runs[i], dt, host.player.x, q.on !== undefined && !!host.had?.(q.on), host.easy)) return;
      host.moment?.(wordLit(q.word));
      if (!q.silent) sound.playStoneWord();
    });
  }
  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost): void {
    this.rows.forEach((q, i) => { if (Math.abs(q.x - host.player.x) < 1400) drawLitWord(ctx, q.word, q.x, q.y, this.runs[i].u); });
  }
}
export const LIT_WORD_PIECE: PieceKind = { id: 'litWord', start: (stage) => (stage.words?.length ? new LitWordPiece(stage.words) : null) };
