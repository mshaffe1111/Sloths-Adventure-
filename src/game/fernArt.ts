/**
 * fernArt — how THE FERNS look (fernPiece.ts, ENG-36F).
 *
 * PAINTED (Hugging Face, the lead's cut pieces, reference/art/hf36; each baked ONCE at load, sized against Pokey, 89 px): the fern (ONE
 * picture for right, wrong and rude ferns: all ferns look alike), the hollow's mouth (the low black hole behind a fern door), the leaf
 * puff (a wrong fern's crouch; a warmer copy, baked once, for the rude fern's sneeze) and the small hollow (a pocket room's back wall).
 * Until a piece's picture is in, its painter draws nothing: no code-drawn stand-in ships.
 *
 * CODE TOUCHES (small, STAGE-RULES §4): the glint (warm gold, steady, while the fern is lit), the dew's one white flash on a wrong fern,
 * the shake of a puff or a search, the door's PARTING (the fern's two halves swung apart from its middle), and a hollow's cover (a soft
 * shadow over the room, made once and stretched: it fades as he goes in). The search ring and HOLD DOWN are the Hush Fern's (findArt.ts),
 * on every search fern alike.
 */
import { drawSearchHint } from './findArt.ts';
import { glowPic } from './glow.ts';
import { dewShow, puffShow, type FernRun, type Hollow, type SearchFern } from './fernPiece.ts';
import type { Collectible } from './types.ts';

type Pic = HTMLCanvasElement;
/** the painted pieces, by name; their drawn height (world px, the lead's README: fern ~0.9 Pokey, mouth ~1.3, puff ~0.7), and the
 *  backdrop's bake height (it is stretched over a room's back wall) */
export type FernPiece = 'fern' | 'mouth' | 'puff' | 'puffWarm' | 'hollow';
type Loaded = Exclude<FernPiece, 'puffWarm'>;
export const FERN_ART_H: Record<Loaded, number> = { fern: 80, mouth: 115, puff: 60, hollow: 240 };
const baked: Record<FernPiece, Pic | null> = { fern: null, mouth: null, puff: null, puffWarm: null, hollow: null };
const U = (n: string) => new URL(`../assets/w3-36/${n}`, import.meta.url).href;
/** the pictures (the catalog's rows w3-36#*: the lead's Hugging Face cut, reference/art/hf36/cut) */
const URLS: Record<Loaded, string> = {
  fern: U('fern.webp'),
  mouth: U('hollow-mouth.webp'),
  puff: U('leaf-puff.webp'),
  hollow: U('hollow-small.webp'),
};
let started = false;

/** load and bake every piece (once a page; a piece that fails to load stays undrawn) */
export function warmFernArt(): void {
  if (started || typeof Image === 'undefined' || typeof document === 'undefined') return;
  started = true;
  for (const [k, url] of Object.entries(URLS) as Array<[Loaded, string]>) {
    const img = new Image();
    img.onload = () => {
      // (baked once to its drawn size, x2 for a sharp phone: never scaled from the big cut every frame)
      const h = FERN_ART_H[k] * 2;
      const w = Math.max(1, Math.round((img.naturalWidth / Math.max(1, img.naturalHeight)) * h));
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const g = c.getContext('2d');
      if (!g) return;
      g.drawImage(img, 0, 0, w, h);
      baked[k] = c;
      if (k === 'puff') {
        // (the rude fern's sneeze: the same puff, warmer, baked once)
        const wc = document.createElement('canvas');
        wc.width = w;
        wc.height = h;
        const wg = wc.getContext('2d');
        if (!wg) return;
        wg.drawImage(c, 0, 0);
        wg.globalCompositeOperation = 'source-atop';
        wg.fillStyle = 'rgba(232, 170, 96, 0.45)';
        wg.fillRect(0, 0, w, h);
        baked.puffWarm = wc;
      }
    };
    img.src = url;
  }
}
export const fernArtReady = (k: FernPiece): boolean => !!baked[k];

/** a piece drawn at its world size (x `scale`), centred on x, its foot at `foot` */
function blit(ctx: CanvasRenderingContext2D, k: FernPiece, x: number, foot: number, scale = 1): boolean {
  const p = baked[k];
  if (!p) return false;
  const h = (p.height / 2) * scale, w = (p.width / 2) * scale;
  ctx.drawImage(p, x - w / 2, foot - h, w, h);
  return true;
}

/** where the glint sits on the fern (px from its foot): high in its fronds */
const GLINT = { dx: 6, up: 54, size: 84, star: 11 } as const;
/** the dew's sparkles (px from its foot) */
const DEW: ReadonlyArray<readonly [number, number]> = [[-26, 30], [4, 58], [26, 26], [-6, 44]];

/** a reused search-hint view (drawSearchHint reads only `search` and `near`): nothing allocated a frame */
const hint = { search: 0, near: false } as unknown as Collectible;

/** one search fern: its picture (parted once a found door), its puff, its glint or dew, and the search hint (`search`/`near`: the relic's) */
export function drawSearchFern(ctx: CanvasRenderingContext2D, f: SearchFern, r: FernRun, search: number, near: boolean, t: number): void {
  const p = baked.fern;
  if (!p) return;
  const h = p.height / 2, w = p.width / 2;
  const puff = puffShow(r, t);
  const shake = Math.max(puff, search > 0 ? 0.6 : 0);
  ctx.save();
  if (r.part > 0) {
    // the door's fern parts: its two halves swung apart from its middle, about its foot, the passage between them
    const swing = r.part * 0.42;
    for (const side of [-1, 1] as const) {
      ctx.save();
      ctx.translate(f.x + side * r.part * 10, f.y);
      ctx.rotate(side * swing);
      ctx.beginPath();
      ctx.rect(side < 0 ? -w / 2 : 0, -h, w / 2, h);
      ctx.clip();
      ctx.drawImage(p, -w / 2, -h, w, h);
      ctx.restore();
    }
  } else {
    // (a shake: the fronds shiver about the foot)
    ctx.translate(f.x, f.y);
    if (shake > 0) ctx.transform(1, 0, Math.sin(t * 24) * 0.1 * shake, 1 + Math.sin(t * 31) * 0.03 * shake, 0, 0);
    ctx.drawImage(p, -w / 2, -h, w, h);
  }
  ctx.restore();
  ctx.save();
  if (puff > 0) {
    // the puff: a wrong fern's leaves, a rude fern's warmer sneeze; up and out as it fades
    ctx.globalAlpha = puff;
    blit(ctx, f.holds === 'rude' ? 'puffWarm' : 'puff', f.x + (f.holds === 'rude' ? 14 : 0), f.y - 20 - (1 - puff) * 26, 0.8 + (1 - puff) * 0.5);
  }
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
    ctx.drawImage(glowPic('#ffffff'), f.x - 60, f.y - 100, 120, 120);
    for (const [dx, up] of DEW) star(ctx, f.x + dx, f.y - up, 5 + 6 * d, '#ffffff');
  }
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

/** a fern door's passage: the painted mouth (the low black hole) at the door, its foot on the floor (puzzlePlay.ts drawFernPassage) */
export function drawHollowMouth(ctx: CanvasRenderingContext2D, x: number, foot: number): boolean {
  return blit(ctx, 'mouth', x, foot + 6);
}

/** a pocket room's back wall (the small hollow, painted), stretched over its box: drawn behind him and the room's things */
export function drawHollowBack(ctx: CanvasRenderingContext2D, h: Hollow): void {
  const p = baked.hollow;
  if (p) ctx.drawImage(p, h.x0, h.top, h.x1 - h.x0, h.floor - h.top + 4);
}

/** a hollow's cover, made once a look (a small soft-edged block, stretched over the hollow: its edges fade, nothing made a frame) */
const covers: Partial<Record<Hollow['cover'], HTMLCanvasElement>> = {};
function coverPic(look: Hollow['cover']): HTMLCanvasElement | null {
  if (covers[look]) return covers[look]!;
  if (typeof document === 'undefined') return null;
  // (256 x 128, its edges fading over 10 px: stretched over a room plus 40 px round it, the fade lies outside the room, so the room's
  //  painted back wall never shows at the cover's edge)
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const g = c.getContext('2d');
  if (!g) return null;
  const col = look === 'rock' ? '22, 22, 17' : '14, 20, 14';
  for (let x = 0; x < 256; x += 2) {
    const ex = Math.min(1, Math.min(x, 254 - x) / 10);
    for (let y = 0; y < 128; y += 2) {
      const ey = Math.min(1, y / 10);
      g.fillStyle = `rgba(${col}, ${(ex * ey).toFixed(3)})`;
      g.fillRect(x, y, 2, 2);
    }
  }
  return (covers[look] = c);
}

/** a block of the hollows' rock shadow, soft at its edges (over a fern door's passage: puzzlePlay.ts drawFernPassage) */
export function drawSoftRock(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
  const pic = coverPic('rock');
  if (pic) ctx.drawImage(pic, x - 24, y - 24, w + 48, h + 24);
}

/** a hollow's cover, `shown` 0..1: the shadow over the room, in front of him; soft at its edges */
export function drawHollowCover(ctx: CanvasRenderingContext2D, h: Hollow, shown: number): void {
  if (shown <= 0.01) return;
  const pic = coverPic(h.cover);
  if (!pic) return;
  ctx.save();
  ctx.globalAlpha = shown;
  // (a little past its box each side and over its ceiling, so the faded rim lies on the rock round it, not inside the room)
  ctx.drawImage(pic, h.x0 - 40, h.top - 40, h.x1 - h.x0 + 80, h.floor - h.top + 42);
  ctx.restore();
}
