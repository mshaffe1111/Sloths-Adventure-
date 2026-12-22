/** The painted figures of figures.ts: each one's painting at her own height, feet at (0, 0), facing right, on her idle's clock (ENG-W5T) */
import { FIGURE_H, type Figure, type FigureName } from './figures.ts';
import { drawButlerPose, drawSeamstress, warmW5Butler, warmW5Seamstress } from './w5Creatures.ts';

const LOOK: Readonly<Record<FigureName, { warm(): void; draw(ctx: CanvasRenderingContext2D, t: number): void }>> = {
  // (she knits: her clip standing still with her needles)
  seamstress: { warm: () => void warmW5Seamstress(), draw: (ctx, t) => drawSeamstress(ctx, 0, 0, 1, 'idle', t, 0) },
  butler: { warm: () => void warmW5Butler(), draw: (ctx, t) => void drawButlerPose(ctx, 0, 0, 1, 'idle', t, 0) },
};

/** start her sheet loading, as the stage starts */
export const warmFigure = (name: FigureName): void => LOOK[name].warm();

export function drawFigure(ctx: CanvasRenderingContext2D, f: Figure, t: number): void {
  const k = f.size / FIGURE_H[f.name];
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(k * f.dir, k);
  LOOK[f.name].draw(ctx, t);
  ctx.restore();
}
