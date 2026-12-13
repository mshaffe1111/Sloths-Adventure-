/**
 * pieces/fallsPiece — World 4's painted FALLS and SPRAY on a hand-made stage (ENG-42A P3; w4FallsArt.ts is the art, falls.webp, no new
 * painting): what the stage's beats lay (GeneratedStage.cascades and .sprays, from direct/lay.ts Beat.cascades and Beat.sprays):
 *   - a CASCADE ('under': behind the ground's earth and every platform, in the world): sky-tall falling water, art only (it pushes
 *     nothing and folds no leaf: the falls he meets are w4Play.ts's), its rock lip at its top when the top is in the world, white water
 *     and mist where it lands;
 *   - a SPRAY ('world': after the platforms, behind him): the falls set's rising plume up the column, over the warm air's glow
 *     (w4Play.ts drawUpdraft). The lift itself is the column laid as World 4's warm air (proto.w4.updrafts, the stage's updrafts): an open
 *     leaf in it rises to its top (engine.ts glideLift), and the level check rides it (levelCheck.ts drafts).
 * No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceKind, PieceLayer, PieceHost, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { drawFallBodies, drawFallFoot, drawFallLips, drawFallsBit, fallsArtReady } from '../w4FallsArt.ts';

/** a box of the world (px): x0..x1 across, top down to its foot (a cascade's foot is where it lands; a spray's its floor) */
export interface FallsBox { x0: number; x1: number; top: number; bottom: number }
export interface FallsRow { cascades: FallsBox[]; sprays: FallsBox[] }

/** a spray's plumes off its foot: how many, the widest (px; each at the painting's own shape), how solid, and how far each sways (px) */
export const SPRAY_ART = { plumes: 2, maxW: 190, alpha: 0.55, sway: 10 } as const;

class FallsPiece implements StagePiece {
  readonly kind = 'falls';
  readonly layers: readonly PieceLayer[];

  constructor(private readonly row: FallsRow) {
    fallsArtReady();
    this.layers = [...(row.cascades.length ? ['under' as const] : []), ...(row.sprays.length ? ['world' as const] : [])];
  }

  step() {}

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, vx0 = v.x, vx1 = v.x + v.w / v.zoom, vy0 = v.y, vy1 = v.y + v.h / v.zoom;
    const seen = (b: FallsBox) => b.x1 > vx0 - 200 && b.x0 < vx1 + 200 && b.bottom > vy0 - 200 && b.top < vy1 + 200;
    if (layer === 'under') {
      for (const c of this.row.cascades) {
        if (!seen(c)) continue;
        const box = { x: c.x0, width: c.x1 - c.x0, top: c.top, bottom: c.bottom };
        drawFallBodies(ctx, box, 1, host.t);
        if (c.top > 0) drawFallLips(ctx, box, 1);
        drawFallFoot(ctx, box, 1, host.t);
      }
    } else if (layer === 'world') {
      for (const s of this.row.sprays) {
        if (!seen(s)) continue;
        // (plumes of spray rising off the foot, each at the painting's own shape (a plume stretched tall read as a twisted rope: ENG-42A's
        //  stills), drifting a little; the column above them is the warm air's glow and wisps, w4Play.ts drawUpdraft)
        const cx = (s.x0 + s.x1) / 2;
        for (let k = 0; k < SPRAY_ART.plumes; k++) {
          const w = Math.min(s.x1 - s.x0, SPRAY_ART.maxW) * (1 - 0.22 * k);
          const sway = Math.sin(host.t * (0.7 + 0.2 * k) + k * 2.1) * SPRAY_ART.sway;
          const off = (k - (SPRAY_ART.plumes - 1) / 2) * w * 0.35;
          drawFallsBit(ctx, 'plume', cx + off + sway, s.bottom + 10, w, { alpha: SPRAY_ART.alpha * (1 - 0.2 * k), flip: k % 2 === 1 });
        }
      }
    }
  }
}

export const FALLS_PIECE: PieceKind = {
  id: 'falls',
  start(stage: GeneratedStage): StagePiece | null {
    const c = stage.cascades ?? [], s = stage.sprays ?? [];
    return c.length || s.length ? new FallsPiece({ cascades: c, sprays: s }) : null;
  },
};
