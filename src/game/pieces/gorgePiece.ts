/**
 * pieces/gorgePiece — 4-1's painted GORGE on a stage (ENG-41A; gorgeArt.ts is the art): what the stage's beats lay (GeneratedStage.gorge,
 * from direct/lay.ts Beat.face, Beat.lips, Beat.mist):
 *   - the GORGE FACE ('under': behind the ground's earth and every platform, in the world, so it moves with the cliff): its one tile
 *     repeated over its box, only those in view;
 *   - the CUT LEDGE's LIPS ('world': after the platforms, behind him): each at its box, mirrored for a break at the left;
 *   - the WHITE MIST ('front': over the platforms and him, hiding what lies in it, a soft ledge under the opening hang): its band repeated
 *     across from its top, and solid white under it to the world's foot. An end of the band in OPEN AIR (no painted face or lip over it,
 *     and not at the world's side) is SOFT (ENG-48G; 4-8's end: it began with a straight vertical cut): band and fill fade out over
 *     MIST_END.w px, never a straight edge: its end tile and its white, each faded once when its picture loads, drawn as before. An end under a painted face or lip (4-1's) is drawn as before.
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
export const MIST_END = { w: 200, cover: 8, under: 2 } as const;

/** a canvas made once (null where there is none: a test's host) */
function makeCanvas(w: number, h: number): { c: HTMLCanvasElement; g: CanvasRenderingContext2D } | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  const g = c.getContext('2d');
  return g ? { c, g } : null;
}
/** clear g from all of it at x `open` to none at x `whole` (canvas px, either way round), over its height h, eased at both ends */
function fadeOut(g: CanvasRenderingContext2D, open: number, whole: number, h: number): void {
  const gr = g.createLinearGradient(open, 0, whole, 0);
  for (const t of [0, 0.2, 0.4, 0.6, 0.8, 1]) gr.addColorStop(t, `rgba(0, 0, 0, ${(1 - t * t * (3 - 2 * t)).toFixed(3)})`);
  g.globalCompositeOperation = 'destination-out';
  g.fillStyle = gr;
  g.fillRect(Math.min(open, whole), 0, Math.abs(whole - open), h);
  g.globalCompositeOperation = 'source-over';
}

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

  /** each band's faded pieces, made once each when its picture (and its foot) have loaded: its end TILES with the fade inside them (by
   *  band and tile), and a 1 px row of its white faded the same way (by band and side) */
  private readonly faded = new Map<string, CanvasImageSource | null>();
  /** band k's tile i with its soft ends faded inside it (from clear at the open end to whole MIST_END.w in, eased at both ends): drawn
   *  in the band's own tiles, so a soft end makes no new edge (a piece meeting the band left a hairline: the browser's filter bleeds an
   *  image's edge); null until the picture has loaded, and for a tile no soft end reaches */
  private fadedTile(k: number, i: number, pic: HTMLImageElement): CanvasImageSource | null {
    const key = `t${k}:${i}`;
    if (this.faded.has(key)) return this.faded.get(key)!;
    const m = this.row.mists[k], M = GORGE_ART.mist, [sl, sr] = this.soft[k], F = Math.min(MIST_END.w, (m.x1 - m.x0) / 2);
    const tx = m.x0 + i * M.w, w = Math.min(M.w, m.x1 - tx);
    const reach = (sl && tx < m.x0 + F) || (sr && tx + w > m.x1 - F);
    let out: CanvasImageSource | null = null;
    const made = reach ? makeCanvas((pic.naturalWidth * w) / M.w, pic.naturalHeight) : null;
    if (made) {
      const r = pic.naturalWidth / M.w, { c, g } = made;
      g.drawImage(pic, 0, 0, c.width, pic.naturalHeight, 0, 0, c.width, c.height);
      if (sl) fadeOut(g, (m.x0 - tx) * r, (m.x0 + F - tx) * r, c.height);
      if (sr) fadeOut(g, (m.x1 - tx) * r, (m.x1 - F - tx) * r, c.height);
      out = c;
    }
    if (!reach || out) this.faded.set(key, out);
    return out;
  }
  /** band k's white on `side` (-1 its left end, 1 its right), MIST_END.w wide and 1 px tall, faded as its tiles are */
  private fadedFill(k: number, side: -1 | 1, F: number, colour: string): CanvasImageSource | null {
    const key = `f${k}:${side}`;
    if (this.faded.has(key)) return this.faded.get(key)!;
    const made = makeCanvas(F, 1);
    if (!made) return null;
    made.g.fillStyle = colour;
    made.g.fillRect(0, 0, made.c.width, 1);
    fadeOut(made.g, side < 0 ? 0 : made.c.width, side < 0 ? made.c.width : 0, 1);
    this.faded.set(key, made.c);
    return made.c;
  }

  /** the band m between xa and xb (world px), cut to the view: its painted mist from its top (tile i from `tile(i)` where it gives one),
   *  and its own white under it */
  private band(ctx: CanvasRenderingContext2D, m: GorgeRow['mists'][number], xa: number, xb: number, vx0: number, vx1: number, vy0: number, vy1: number,
    pic: ReturnType<typeof gorgePic>, foot: ReturnType<typeof gorgeMistFoot>, tile?: (i: number) => CanvasImageSource | null, fillFrom = xa, fillTo = xb) {
    const M = GORGE_ART.mist, x0 = Math.max(xa, vx0), x1 = Math.min(xb, vx1);
    if (x0 >= x1) return;
    // (the band's own white under it, from its last DENSE row to the world's foot, read from its picture (gorgeArt.ts mistFootOf):
    //  the band's soft fade is drawn over the fill, so no rock shows between them and the fill has no edge of its own)
    const fy = foot ? m.top + foot.y : Infinity, f0 = Math.max(fillFrom, vx0), f1 = Math.min(fillTo, vx1);
    if (foot && fy < Math.min(m.bottom, vy1) && f1 > f0) {
      ctx.fillStyle = foot.colour;
      ctx.fillRect(f0, Math.max(fy, vy0), f1 - f0, Math.min(m.bottom, vy1) - Math.max(fy, vy0));
    }
    if (!pic || m.top + M.h < vy0) return;
    // (its tiles from the band's own x0, those in view, each cropped to xa..xb (a whole band: only its last, at x1), never squeezed)
    for (let i = Math.floor((x0 - m.x0) / M.w); m.x0 + i * M.w < x1; i++) {
      const tx = m.x0 + i * M.w, c0 = Math.max(tx, xa), c1 = Math.min(tx + M.w, xb, m.x1);
      if (c1 <= c0) continue;
      const own = tile?.(i);
      if (own) ctx.drawImage(own, (pic.naturalWidth * (c0 - tx)) / M.w, 0, (pic.naturalWidth * (c1 - c0)) / M.w, pic.naturalHeight, c0, m.top, c1 - c0, M.h);
      else ctx.drawImage(pic, (pic.naturalWidth * (c0 - tx)) / M.w, 0, (pic.naturalWidth * (c1 - c0)) / M.w, pic.naturalHeight, c0, m.top, c1 - c0, M.h);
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
      this.row.mists.forEach((m, k) => {
        if (m.x1 < vx0 || m.x0 > vx1 || m.top > vy1) return;
        const [sl, sr] = this.soft[k];
        if (!sl && !sr) { this.band(ctx, m, m.x0, m.x1, vx0, vx1, vy0, vy1, pic, foot); return; }
        // (a soft end: its white faded over MIST_END.w (the plain white starts MIST_END.under px under it: it is opaque, so the overlap
        //  never shows, and no rock shows between them), and its end tiles drawn from their faded copies (fadedTile))
        const F = Math.min(MIST_END.w, (m.x1 - m.x0) / 2), U = MIST_END.under, fy = foot ? m.top + foot.y : Infinity;
        if (foot && fy < Math.min(m.bottom, vy1)) {
          const y0 = Math.max(fy, vy0), y1 = Math.min(m.bottom, vy1);
          for (const [open, side, xa] of [[sl, -1, m.x0], [sr, 1, m.x1 - F]] as const) {
            if (!open || xa > vx1 || xa + F < vx0) continue;
            const e = this.fadedFill(k, side, F, foot.colour);
            if (e) ctx.drawImage(e, xa, y0, F, y1 - y0);
          }
        }
        this.band(ctx, m, m.x0, m.x1, vx0, vx1, vy0, vy1, pic, foot, pic ? (i) => this.fadedTile(k, i, pic) : undefined, sl ? m.x0 + F - U : m.x0, sr ? m.x1 - F + U : m.x1);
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
