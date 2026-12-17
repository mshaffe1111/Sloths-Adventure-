/**
 * pieces/gorgePiece — 4-1's painted GORGE on a stage (ENG-41A; gorgeArt.ts is the art): what the stage's beats lay (GeneratedStage.gorge,
 * from direct/lay.ts Beat.face, Beat.lips, Beat.mist):
 *   - the GORGE FACE ('under': behind the ground's earth and every platform, in the world, so it moves with the cliff): its one tile
 *     repeated over its box, only those in view;
 *   - the CUT LEDGE's LIPS ('world': after the platforms, behind him): each at its box, mirrored for a break at the left;
 *   - the WHITE MIST ('front': over the platforms and him, hiding what lies in it, a soft ledge under the opening hang): its band repeated
 *     across from its top, and solid white under it to the world's foot. An end of the band in OPEN AIR (no painted face or lip over it,
 *     and not at the world's side) is SOFT (ENG-48G; 4-8's end: it began with a straight vertical cut): band and fill fade out over
 *     MIST_END.w px, never a straight edge: its own piece of the band and of the white, faded once when its picture loads (2 draws). An end under a painted face or lip (4-1's) is drawn as before.
 * No stage id, world number, seed or x of its own: all of it from the stage's data.
 */
import type { PieceHost, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { GORGE_ART, gorgeMistFoot, gorgePic, warmGorgeArt } from '../gorgeArt.ts';

/** what a stage lays of the gorge (world px) */
export interface GorgeRow {
  faces: Array<{ x0: number; x1: number; top: number; bottom: number }>;
  /** `w`: drawn this wide (default the whole lip), cropped from the end AWAY from its break: the break always shows */
  lips: Array<{ x: number; y: number; w?: number; flip?: boolean }>;
  mists: Array<{ x0: number; x1: number; top: number; bottom: number }>;
}

/** a mist band's soft end in open air: it fades out over `w` world px (an end within `cover` px of a face or lip is under it) */
export const MIST_END = { w: 200, cover: 8 } as const;

/** is the band's end at x open air? Not when a painted face or lip is over it (within MIST_END.cover px), nor at the world's side */
export function mistEndOpen(row: GorgeRow, x: number, worldW: number): boolean {
  if (x <= 0 || x >= worldW) return false;
  const c = MIST_END.cover, L = GORGE_ART.lip.w;
  if (row.faces.some((f) => x >= f.x0 - c && x <= f.x1 + c)) return false;
  return !row.lips.some((l) => x >= l.x - c && x <= l.x + Math.min(L, l.w ?? L) + c);
}

class GorgePiece implements StagePiece {
  readonly kind = 'gorge';
  readonly layers: readonly PieceLayer[];
  /** each band's soft ends (mistEndOpen): its left, its right */
  private readonly soft: Array<[boolean, boolean]>;

  constructor(private readonly row: GorgeRow, worldW = Infinity) {
    warmGorgeArt();
    this.soft = row.mists.map((m) => [mistEndOpen(row, m.x0, worldW), mistEndOpen(row, m.x1, worldW)]);
    this.layers = [...(row.faces.length ? ['under' as const] : []), ...(row.lips.length ? ['world' as const] : []), ...(row.mists.length ? ['front' as const] : [])];
  }

  step() {}

  /** each soft end's faded pieces, by band and side, made once each when the band's picture (and its foot) have loaded */
  private readonly ends = new Map<string, { band: CanvasImageSource | null; fill: CanvasImageSource | null }>();
  /** band k's soft end on `side` (-1 its left: open air to its left; 1 its right) from xa, F wide: its piece of the band and a 1 px row of
   *  its white, each faded from clear at the open end to whole F px in (eased at both ends); null until its picture has loaded */
  private mistEnd(k: number, side: -1 | 1, xa: number, F: number, pic: ReturnType<typeof gorgePic>, foot: ReturnType<typeof gorgeMistFoot>) {
    const key = `${k}:${side}`, had = this.ends.get(key);
    if (had && (had.band || !pic) && (had.fill || !foot)) return had;
    if (typeof document === 'undefined') return null;
    const m = this.row.mists[k], M = GORGE_ART.mist;
    const fade = (g: CanvasRenderingContext2D, w: number, h: number) => {
      const gr = g.createLinearGradient(side < 0 ? 0 : w, 0, side < 0 ? w : 0, 0);
      for (const t of [0, 0.2, 0.4, 0.6, 0.8, 1]) gr.addColorStop(t, `rgba(0, 0, 0, ${(1 - t * t * (3 - 2 * t)).toFixed(3)})`);
      g.globalCompositeOperation = 'destination-out';
      g.fillStyle = gr;
      g.fillRect(0, 0, w, h);
      g.globalCompositeOperation = 'source-over';
    };
    const make = (w: number, h: number) => {
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.ceil(w));
      c.height = Math.max(1, Math.ceil(h));
      return { c, g: c.getContext('2d') };
    };
    let band: CanvasImageSource | null = had?.band ?? null, fill: CanvasImageSource | null = had?.fill ?? null;
    if (!band && pic) {
      const r = pic.naturalWidth / M.w, { c, g } = make(F * r, M.h * r);
      if (g) {
        g.scale(r, r);
        g.translate(-xa, -m.top);
        this.band(g, { ...m, bottom: m.top }, xa, xa + F, xa, xa + F, m.top, m.top + M.h, pic, null);
        g.setTransform(1, 0, 0, 1, 0, 0);
        fade(g, c.width, c.height);
        band = c;
      }
    }
    if (!fill && foot) {
      const { c, g } = make(F, 1);
      if (g) {
        g.fillStyle = foot.colour;
        g.fillRect(0, 0, c.width, 1);
        fade(g, c.width, 1);
        fill = c;
      }
    }
    const e = { band, fill };
    this.ends.set(key, e);
    return e;
  }

  /** the band m between xa and xb (world px), cut to the view: its painted mist from its top, and its own white under it */
  private band(ctx: CanvasRenderingContext2D, m: GorgeRow['mists'][number], xa: number, xb: number, vx0: number, vx1: number, vy0: number, vy1: number,
    pic: ReturnType<typeof gorgePic>, foot: ReturnType<typeof gorgeMistFoot>) {
    const M = GORGE_ART.mist, x0 = Math.max(xa, vx0), x1 = Math.min(xb, vx1);
    if (x0 >= x1) return;
    // (the band's own white under it, from its last DENSE row to the world's foot, read from its picture (gorgeArt.ts mistFootOf):
    //  the band's soft fade is drawn over the fill, so no rock shows between them and the fill has no edge of its own)
    const fy = foot ? m.top + foot.y : Infinity;
    if (foot && fy < Math.min(m.bottom, vy1)) {
      ctx.fillStyle = foot.colour;
      ctx.fillRect(x0, Math.max(fy, vy0), x1 - x0, Math.min(m.bottom, vy1) - Math.max(fy, vy0));
    }
    if (!pic || m.top + M.h < vy0) return;
    // (its tiles from the band's own x0, those in view, each cropped to xa..xb (a whole band: only its last, at x1), never squeezed)
    for (let i = Math.floor((x0 - m.x0) / M.w); m.x0 + i * M.w < x1; i++) {
      const tx = m.x0 + i * M.w, c0 = Math.max(tx, xa), c1 = Math.min(tx + M.w, xb, m.x1);
      if (c1 <= c0) continue;
      ctx.drawImage(pic, (pic.naturalWidth * (c0 - tx)) / M.w, 0, (pic.naturalWidth * (c1 - c0)) / M.w, pic.naturalHeight, c0, m.top, c1 - c0, M.h);
    }
  }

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
        const sw = (pic.naturalWidth * W) / L.w, sx = pic.naturalWidth - sw;
        if (l.flip) {
          ctx.save();
          ctx.translate(l.x + W, l.y);
          ctx.scale(-1, 1);
          ctx.drawImage(pic, sx, 0, sw, pic.naturalHeight, 0, 0, W, L.h);
          ctx.restore();
        } else ctx.drawImage(pic, sx, 0, sw, pic.naturalHeight, l.x, l.y, W, L.h);
      }
    } else if (layer === 'front') {
      const pic = gorgePic('mist'), foot = gorgeMistFoot();
      // (read once a frame, and only where a band has a soft end)
      let t: DOMMatrix | null | undefined;
      const snap = (x: number) => {
        if (t === undefined) t = typeof ctx.getTransform === 'function' ? ctx.getTransform() : null;
        return t && t.a ? (Math.round(t.a * x + t.e) - t.e) / t.a : x;
      };
      this.row.mists.forEach((m, k) => {
        if (m.x1 < vx0 || m.x0 > vx1 || m.top > vy1) return;
        const [sl, sr] = this.soft[k], F = Math.min(MIST_END.w, (m.x1 - m.x0) / 2);
        // (a soft end's piece and the plain band meet at a whole screen px: meeting at a fraction of one left a hairline, and an
        //  overlap a light line where the band is see-through)
        const L = sl ? snap(m.x0 + F) : m.x0, R = sr ? snap(m.x1 - F) : m.x1;
        this.band(ctx, m, L, R, vx0, vx1, vy0, vy1, pic, foot);
        // (a soft end: its own piece of the band and of the white under it, faded out toward the open air, made once (mistEnd))
        for (const [open, xa, xb] of [[sl, m.x0, L], [sr, R, m.x1]] as const) {
          if (!open || xa > vx1 || xb < vx0) continue;
          const e = this.mistEnd(k, xa === m.x0 ? -1 : 1, xa === m.x0 ? m.x0 : m.x1 - F, F, pic, foot);
          if (!e) continue;
          const fy = foot ? m.top + foot.y : Infinity, y0 = Math.max(fy, vy0), y1 = Math.min(m.bottom, vy1);
          if (e.fill && y1 > y0) ctx.drawImage(e.fill, xa, y0, xb - xa, y1 - y0);
          if (e.band && m.top + GORGE_ART.mist.h >= vy0) ctx.drawImage(e.band, xa, m.top, xb - xa, GORGE_ART.mist.h);
        }
      });
    }
  }
}

export const GORGE_PIECE: PieceKind = {
  id: 'gorge',
  start(stage: GeneratedStage): StagePiece | null {
    const g = stage.gorge;
    return g && (g.faces.length || g.lips.length || g.mists.length) ? new GorgePiece(g, stage.config?.levelWidth ?? Infinity) : null;
  },
};
