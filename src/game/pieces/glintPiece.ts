/**
 * pieces/glintPiece — the FAINT GLINTS of a stage's dark threads and dark ledges (glint.ts; 3-7's P1, ENG-37A).
 * Drawn on 'glow' (over the dark veil, lighting nothing): each pinpoint one small soft dot, baked once, at the strength the light under it
 * leaves it (glintShow of the light query, this frame's veil: gone where Dot's light, or any light, shows the thing itself). Steady: no
 * clock is read. Nothing he can do changes with it (the thread is a climb and the ledge solid either way), so it steps nothing and a
 * respawn has nothing to put back. No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { GLINT, glintShow, ledgeGlints, threadGlints, type GlintPoint } from '../glint.ts';

let dotPic: HTMLCanvasElement | null | undefined;
/** the one soft dot every glint is (baked once; null headless) */
function bakeDot(): HTMLCanvasElement | null {
  if (dotPic !== undefined) return dotPic;
  if (typeof document === 'undefined') return (dotPic = null);
  const S = 16;
  const cv = document.createElement('canvas');
  cv.width = S;
  cv.height = S;
  const c = cv.getContext('2d');
  if (!c) return (dotPic = null);
  const g = c.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, GLINT.core);
  g.addColorStop(0.28, GLINT.core);
  g.addColorStop(0.5, GLINT.halo);
  g.addColorStop(1, 'rgba(120, 210, 235, 0)');
  c.fillStyle = g;
  c.fillRect(0, 0, S, S);
  return (dotPic = cv);
}

/** what each glint showed when last drawn (for the tests' eye: its point and its alpha) */
export const glintsShown: Array<{ x: number; y: number; a: number }> = [];

class GlintPiece implements StagePiece {
  readonly kind = 'glint';
  readonly layers: readonly PieceLayer[] = ['glow'];
  /** every pinpoint (made once: they never move) */
  readonly points: readonly GlintPoint[];

  constructor(g: NonNullable<GeneratedStage['glints']>) {
    this.points = [...g.threads.flatMap(threadGlints), ...g.ledges.flatMap(ledgeGlints)];
    bakeDot();
  }

  step(): void {}

  draw(ctx: CanvasRenderingContext2D, _layer: PieceLayer, host: PieceHost): void {
    glintsShown.length = 0;
    const pic = bakeDot();
    const v = host.view, x0 = v.x - 20, x1 = v.x + v.w / Math.max(0.01, v.zoom) + 20;
    const y0 = v.y - 20, y1 = v.y + v.h / Math.max(0.01, v.zoom) + 20;
    const S = GLINT.size;
    if (pic) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
    }
    for (const p of this.points) {
      if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) continue;
      const a = GLINT.alpha * glintShow(host.lightAt(p.x, p.y));
      glintsShown.push({ x: p.x, y: p.y, a });
      if (!pic || a <= 0.01) continue;
      ctx.globalAlpha = a;
      // (in view px: world px less the view's left and top, as every 'glow' piece)
      ctx.drawImage(pic, p.x - S / 2 - v.x, p.y - S / 2 - v.y, S, S);
    }
    if (pic) ctx.restore();
  }
}

export const GLINT_PIECE: PieceKind = {
  id: 'glint',
  start(stage) {
    const g = stage.glints;
    return g && (g.threads.length || g.ledges.length) ? new GlintPiece(g) : null;
  },
};
