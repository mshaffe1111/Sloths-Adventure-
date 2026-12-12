/**
 * pieces/gorgePiece — 4-1's painted GORGE on a stage (ENG-41A; gorgeArt.ts is the art): what the stage's beats lay (GeneratedStage.gorge,
 * from direct/lay.ts Beat.face, Beat.lips, Beat.mist):
 *   - the GORGE FACE ('under': behind the ground's earth and every platform, in the world, so it moves with the cliff): its tiles in a
 *     checker of the two takes over its box, only those in view;
 *   - the CUT LEDGE's LIPS ('world': after the platforms, behind him): each at its box, mirrored for a break at the left;
 *   - the WHITE MIST ('front': over the platforms and him, hiding what lies in it, a soft ledge under the opening hang): its band repeated
 *     across from its top, and solid white under it to the world's foot.
 * No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { faceTake, GORGE_ART, gorgePic, warmGorgeArt } from '../gorgeArt.ts';

/** what a stage lays of the gorge (world px) */
export interface GorgeRow {
  faces: Array<{ x0: number; x1: number; top: number; bottom: number }>;
  lips: Array<{ x: number; y: number; flip?: boolean }>;
  mists: Array<{ x0: number; x1: number; top: number; bottom: number }>;
}

/** the solid white under the mist: its band's own foot colour */
export const MIST_FILL = '#ffffff';

class GorgePiece implements StagePiece {
  readonly kind = 'gorge';
  readonly layers: readonly PieceLayer[];

  constructor(private readonly row: GorgeRow) {
    warmGorgeArt();
    this.layers = [...(row.faces.length ? ['under' as const] : []), ...(row.lips.length ? ['world' as const] : []), ...(row.mists.length ? ['front' as const] : [])];
  }

  step() {}

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, vx0 = v.x, vx1 = v.x + v.w / v.zoom, vy0 = v.y, vy1 = v.y + v.h / v.zoom;
    if (layer === 'under') {
      const T = GORGE_ART.face;
      for (const f of this.row.faces) {
        const x0 = Math.max(f.x0, vx0), x1 = Math.min(f.x1, vx1), y0 = Math.max(f.top, vy0), y1 = Math.min(f.bottom, vy1);
        if (x0 >= x1 || y0 >= y1) continue;
        for (let i = Math.floor((x0 - f.x0) / T.w); f.x0 + i * T.w < x1; i++) {
          for (let j = Math.floor((y0 - f.top) / T.h); f.top + j * T.h < y1; j++) {
            const pic = gorgePic(faceTake(i, j));
            if (!pic) continue;
            const tx = f.x0 + i * T.w, ty = f.top + j * T.h;
            // (the last column and row are cropped to the box, never squeezed)
            const w = Math.min(T.w, f.x1 - tx), h = Math.min(T.h, f.bottom - ty);
            ctx.drawImage(pic, 0, 0, (pic.naturalWidth * w) / T.w, (pic.naturalHeight * h) / T.h, tx, ty, w, h);
          }
        }
      }
    } else if (layer === 'world') {
      const pic = gorgePic('lip');
      if (!pic) return;
      const L = GORGE_ART.lip;
      for (const l of this.row.lips) {
        if (l.x + L.w < vx0 || l.x > vx1 || l.y + L.h < vy0 || l.y > vy1) continue;
        if (l.flip) {
          ctx.save();
          ctx.translate(l.x + L.w, l.y);
          ctx.scale(-1, 1);
          ctx.drawImage(pic, 0, 0, L.w, L.h);
          ctx.restore();
        } else ctx.drawImage(pic, l.x, l.y, L.w, L.h);
      }
    } else if (layer === 'front') {
      const pic = gorgePic('mist');
      const M = GORGE_ART.mist;
      for (const m of this.row.mists) {
        if (m.x1 < vx0 || m.x0 > vx1 || m.top > vy1) continue;
        // (solid white under the band, from just inside its dense foot to the world's foot)
        const fy = m.top + M.h - 2;
        if (fy < Math.min(m.bottom, vy1)) {
          ctx.fillStyle = MIST_FILL;
          ctx.fillRect(Math.max(m.x0, vx0), Math.max(fy, vy0), Math.min(m.x1, vx1) - Math.max(m.x0, vx0), Math.min(m.bottom, vy1) - Math.max(fy, vy0));
        }
        if (!pic || m.top + M.h < vy0) continue;
        for (let i = Math.floor((Math.max(m.x0, vx0) - m.x0) / M.w); m.x0 + i * M.w < Math.min(m.x1, vx1); i++) {
          const tx = m.x0 + i * M.w, w = Math.min(M.w, m.x1 - tx);
          ctx.drawImage(pic, 0, 0, (pic.naturalWidth * w) / M.w, pic.naturalHeight, tx, m.top, w, M.h);
        }
      }
    }
  }
}

export const GORGE_PIECE: PieceKind = {
  id: 'gorge',
  start(stage: GeneratedStage): StagePiece | null {
    const g = stage.gorge;
    return g && (g.faces.length || g.lips.length || g.mists.length) ? new GorgePiece(g) : null;
  },
};
