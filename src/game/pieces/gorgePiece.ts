/**
 * pieces/gorgePiece — 4-1's painted GORGE on a stage (ENG-41A; gorgeArt.ts is the art): what the stage's beats lay (GeneratedStage.gorge,
 * from direct/lay.ts Beat.face, Beat.lips, Beat.mist):
 *   - the GORGE FACE ('under': behind the ground's earth and every platform, in the world, so it moves with the cliff): its one tile
 *     repeated over its box, only those in view;
 *   - the CUT LEDGE's LIPS ('world': after the platforms, behind him): each at its box, mirrored for a break at the left;
 *   - the WHITE MIST ('front': over the platforms and him, hiding what lies in it, a soft ledge under the opening hang): its band repeated
 *     across from its top, and solid white under it to the world's foot.
 * No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { GORGE_ART, LIP_CAP, MIST_END, gorgeMistFoot, gorgePic, lipFaded, lipRootCaps, mistEnd, warmGorgeArt, type LipCap } from '../gorgeArt.ts';

/** how far a mist band's soft end overlaps its own end (world px): job 13b's hairline at the join */
export const END_SEAM = 1;

/** what a stage lays of the gorge (world px) */
export interface GorgeRow {
  faces: Array<{ x0: number; x1: number; top: number; bottom: number }>;
  /** `w`: drawn this wide (default the whole lip), cropped from the end AWAY from its break: the break always shows */
  lips: Array<{ x: number; y: number; w?: number; flip?: boolean }>;
  mists: Array<{ x0: number; x1: number; top: number; bottom: number }>;
}

class GorgePiece implements StagePiece {
  readonly kind = 'gorge';
  readonly layers: readonly PieceLayer[];

  /** the root caps over the lips' bare roots (gorgeArt.ts lipRootCaps): worked out once from what the stage lays */
  readonly caps: readonly LipCap[];

  constructor(private readonly row: GorgeRow, platforms: GeneratedStage['platforms'] = []) {
    warmGorgeArt();
    this.caps = lipRootCaps(row.lips, platforms);
    this.layers = [...(row.faces.length ? ['under' as const] : []), ...(row.lips.length ? ['world' as const] : []), ...(row.mists.length ? ['front' as const] : [])];
  }

  step() {}

  draw(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost) {
    const v = host.view, vx0 = v.x, vx1 = v.x + v.w / v.zoom, vy0 = v.y, vy1 = v.y + v.h / v.zoom;
    if (layer === 'under') {
      const T = GORGE_ART.face;
      const pic = gorgePic('face');
      if (!pic) return;
      for (const f of this.row.faces) {
        const x0 = Math.max(f.x0, vx0), x1 = Math.min(f.x1, vx1), y0 = Math.max(f.top, vy0), y1 = Math.min(f.bottom, vy1);
        if (x0 >= x1 || y0 >= y1) continue;
        for (let i = Math.floor((x0 - f.x0) / T.w); f.x0 + i * T.w < x1; i++) {
          for (let j = Math.floor((y0 - f.top) / T.h); f.top + j * T.h < y1; j++) {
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
        const W = Math.min(L.w, l.w ?? L.w);
        if (l.x + W < vx0 || l.x > vx1 || l.y + L.h < vy0 || l.y > vy1) continue;
        // (the picture's break is at its RIGHT: a short lip keeps that end, the right W of it)
        // (its underside faded out up from the bottom edge and toward its root end, gorgeArt.ts lipFaded: cut, the painting's dark wedge
        //  ended in a ruler line, and under the cap in a straight vertical one at the crop; the bake is this width's crop)
        const lp = lipFaded(W);
        const sw = lp ? lp.width : (pic.naturalWidth * W) / L.w, sx = lp ? 0 : pic.naturalWidth - sw;
        const src: CanvasImageSource = lp ?? pic;
        if (l.flip) {
          ctx.save();
          ctx.translate(l.x + W, l.y);
          ctx.scale(-1, 1);
          ctx.drawImage(src, sx, 0, sw, pic.naturalHeight, 0, 0, W, L.h);
          ctx.restore();
        } else ctx.drawImage(src, sx, 0, sw, pic.naturalHeight, l.x, l.y, W, L.h);
      }
      // (over each bare root, its cap: its centre on the end, LIP_CAP.mid under the lip's top, mirrored with its lip)
      const cap = gorgePic('root');
      if (!cap) return;
      const C = GORGE_ART.root;
      for (const c of this.caps) {
        const x0 = c.x - C.w / 2, y0 = c.y + LIP_CAP.mid - C.h / 2;
        if (x0 + C.w < vx0 || x0 > vx1 || y0 + C.h < vy0 || y0 > vy1) continue;
        if (c.flip) {
          ctx.save();
          ctx.translate(c.x + C.w / 2, y0);
          ctx.scale(-1, 1);
          ctx.drawImage(cap, 0, 0, C.w, C.h);
          ctx.restore();
        } else ctx.drawImage(cap, x0, y0, C.w, C.h);
      }
    } else if (layer === 'front') {
      const pic = gorgePic('mist'), foot = gorgeMistFoot();
      const M = GORGE_ART.mist;
      for (const m of this.row.mists) {
        if (m.x1 < vx0 || m.x0 > vx1 || m.top > vy1) continue;
        // (the band's own white under it, from its last DENSE row to the world's foot, read from its picture (gorgeArt.ts mistFootOf):
        //  the band's soft fade is drawn over the fill, so no rock shows between them and the fill has no edge of its own)
        const fy = foot ? m.top + foot.y : Infinity;
        if (foot && fy < Math.min(m.bottom, vy1)) {
          ctx.fillStyle = foot.colour;
          ctx.fillRect(Math.max(m.x0, vx0), Math.max(fy, vy0), Math.min(m.x1, vx1) - Math.max(m.x0, vx0), Math.min(m.bottom, vy1) - Math.max(fy, vy0));
        }
        if (!pic || m.top + M.h < vy0) continue;
        for (let i = Math.floor((Math.max(m.x0, vx0) - m.x0) / M.w); m.x0 + i * M.w < Math.min(m.x1, vx1); i++) {
          const tx = m.x0 + i * M.w, w = Math.min(M.w, m.x1 - tx);
          ctx.drawImage(pic, 0, 0, (pic.naturalWidth * w) / M.w, pic.naturalHeight, tx, m.top, w, M.h);
        }
        // (its soft ends, job 13b: past each end the band goes on over the rock for MIST_END.reach and fades out along an uneven edge,
        //  its own columns continuing as the tiling would (gorgeArt.ts mistEnd); the fill under it the same. Inside x0..x1 nothing changes)
        // (each end overlaps the band's own end by END_SEAM world px, where it is whole: two anti-aliased edges meeting at one x left a
        //  hairline; the fill's end is laid in the band's rows (tiles from the band's top), so its uneven edge is the band's own, row for row)
        const R = MIST_END.reach, last = (m.x1 - m.x0) % M.w || M.w, SEAM = END_SEAM;
        for (const side of [-1, 1] as const) {
          const ex = side < 0 ? m.x0 - R : m.x1;
          if (ex + R < vx0 || ex > vx1) continue;
          const dx = side < 0 ? SEAM : -SEAM;
          const band = mistEnd('band', side, side < 0 ? 0 : Math.round((pic.naturalWidth * last) / M.w) % pic.naturalWidth);
          if (band) ctx.drawImage(band, ex + dx, m.top, R, M.h);
          // (the fill's end only UNDER the band's rows: in them the band's end carries the fill, baked under its foot and faded once)
          const fill = foot ? mistEnd('fill', side, 0) : null;
          const y1 = Math.min(m.bottom, vy1), fe = band ? Math.max(fy, m.top + M.h) : fy;
          if (fill && fe < y1) {
            for (let k = Math.max(0, Math.floor((Math.max(fe, vy0) - m.top) / M.h)); m.top + k * M.h < y1; k++) {
              const ty = m.top + k * M.h, a = Math.max(ty, fe), b = Math.min(ty + M.h, m.bottom);
              if (b <= a) continue;
              const k0 = (fill.height * (a - ty)) / M.h, k1 = (fill.height * (b - ty)) / M.h;
              ctx.drawImage(fill, 0, k0, fill.width, k1 - k0, ex + dx, a, R, b - a);
            }
          }
        }
      }
    }
  }
}

export const GORGE_PIECE: PieceKind = {
  id: 'gorge',
  start(stage: GeneratedStage): StagePiece | null {
    const g = stage.gorge;
    return g && (g.faces.length || g.lips.length || g.mists.length) ? new GorgePiece(g, stage.platforms) : null;
  },
};
