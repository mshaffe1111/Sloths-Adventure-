/**
 * fernArt — how THE FERNS look (fernPiece.ts, ENG-36F). Every search fern is World 3's painted grotto fern, the same picture (w3Art.ts
 * drawW3Fern): right and wrong look alike. The small code touches are the glint (warm gold, steady, while the fern is lit), the dew's
 * one white flash on a wrong fern, the puff's shake, the door's PARTING (until the painted parted frame lands, reference/art/hf36: the
 * fern drawn in two halves pushed apart), and a hollow's cover (until the painted interiors land: a plain rock face, or the dark behind
 * a curtain). The search ring and HOLD DOWN are the Hush Fern's (findArt.ts), on every search fern alike.
 */
import { drawW3Fern } from './w3Art.ts';
import { drawSearchHint } from './findArt.ts';
import { glowPic } from './glow.ts';
import { dewShow, puffShow, type FernRun, type Hollow, type SearchFern } from './fernPiece.ts';
import type { Collectible } from './types.ts';

/** the painted fern's width (px; as the old builder's thing fern, w3Art.ts drawThingFern) */
export const FERN_ART_W = 150;
/** where the glint sits on the fern (px from its foot): high in its fronds */
const GLINT = { dx: 10, up: 66, size: 96, star: 12 } as const;
/** the dew's sparkles (px from its foot) */
const DEW: ReadonlyArray<readonly [number, number]> = [[-34, 40], [6, 70], [38, 34], [-8, 52]];

/** a reused search-hint view (drawSearchHint reads only `search` and `near`): nothing allocated a frame */
const hint = { search: 0, near: false } as unknown as Collectible;

function fern(ctx: CanvasRenderingContext2D, x: number, foot: number, rustle: number, t: number): void {
  if (drawW3Fern(ctx, { x: x - FERN_ART_W / 2, w: FERN_ART_W, y: foot - 6 }, false, rustle, t)) return;
  // (before the World 3 sheet has loaded: a plain green mound, the same for every fern)
  ctx.fillStyle = '#2f5a2c';
  ctx.beginPath();
  ctx.ellipse(x, foot - 34, FERN_ART_W / 2 - 10, 38, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** one search fern: its picture (parted once a found door), its glint or dew, and the search hint. `search`/`near`: the relic's own */
export function drawSearchFern(ctx: CanvasRenderingContext2D, f: SearchFern, r: FernRun, search: number, near: boolean, t: number): void {
  const shake = Math.max(puffShow(r, t), search > 0 ? 0.6 : 0);
  ctx.save();
  if (r.part > 0) {
    // the door's fern parts: its two halves pushed apart and leaning out, the dark passage between them
    const push = r.part * 34, lean = r.part * 0.16;
    for (const side of [-1, 1] as const) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(side < 0 ? f.x - FERN_ART_W : f.x, f.y - 200, FERN_ART_W, 210);
      ctx.clip();
      ctx.translate(f.x + side * push, f.y);
      ctx.transform(1, 0, side * lean, 1, 0, 0);
      ctx.translate(-f.x, -f.y);
      fern(ctx, f.x, f.y, 0, t);
      ctx.restore();
    }
  } else fern(ctx, f.x, f.y, shake, t);
  if (r.glint > 0.01) {
    // the glint: warm gold, steady while the light is on it
    ctx.globalAlpha = r.glint;
    ctx.drawImage(glowPic('#ffc95a', 'fly'), f.x + GLINT.dx - GLINT.size / 2, f.y - GLINT.up - GLINT.size / 2, GLINT.size, GLINT.size);
    star(ctx, f.x + GLINT.dx, f.y - GLINT.up, GLINT.star, '#fff3c8');
    star(ctx, f.x + GLINT.dx, f.y - GLINT.up, GLINT.star * 0.45, '#ffffff');
  }
  const d = dewShow(r, t);
  if (d > 0) {
    // the dew: one white flash, brief
    ctx.globalAlpha = d;
    ctx.drawImage(glowPic('#ffffff'), f.x - 70, f.y - 122, 140, 140);
    for (const [dx, up] of DEW) star(ctx, f.x + dx, f.y - up, 5 + 6 * d, '#ffffff');
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  if (r.part > 0) return;
  hint.search = search;
  hint.near = near;
  ctx.save();
  ctx.translate(f.x, f.y - 26);
  drawSearchHint(ctx, hint, t);
  ctx.restore();
}

function star(ctx: CanvasRenderingContext2D, x: number, y: number, s: number, col: string): void {
  const k = s * 0.3;
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(x, y - s); ctx.lineTo(x + k, y - k); ctx.lineTo(x + s, y); ctx.lineTo(x + k, y + k);
  ctx.lineTo(x, y + s); ctx.lineTo(x - k, y + k); ctx.lineTo(x - s, y); ctx.lineTo(x - k, y - k);
  ctx.closePath();
  ctx.fill();
}

/** a hollow's cover, `shown` 0..1: the rock face (or the dark behind a curtain) over the room, in front of him */
export function drawHollowCover(ctx: CanvasRenderingContext2D, h: Hollow, shown: number): void {
  if (shown <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = shown;
  ctx.fillStyle = h.cover === 'rock' ? '#1d1c16' : '#111811';
  ctx.fillRect(h.x0, h.top, h.x1 - h.x0, h.floor - h.top + 2);
  ctx.restore();
}
