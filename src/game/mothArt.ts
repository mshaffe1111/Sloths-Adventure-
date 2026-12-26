/**
 * mothArt — 8-5 IN PAINT (ART-W6: reference/art/w8-moth on t-art-w6; ENG-W5F's rig, pieces/mothPiece.ts): the offended moth's fur, back, wings, feelers and feet, the flower she is pushed on to, and the great one who was
 * the moon. Her eyes, brows and mouth stay drawn: they change with every push. Nothing here moves by itself: every number comes from the piece. Not on a gray toy (`mothPaint.on`), and nothing till the sheet is in.
 */
import AT from '../assets/w8/moth5.json' with { type: 'json' };
import { trackAtlas } from './atlasLoader.ts';

type G = CanvasRenderingContext2D;
type Cell = readonly number[];
const URLS = { moth: new URL('../assets/w8/moth5.webp', import.meta.url).href, great: new URL('../assets/w8/greatmoth.webp', import.meta.url).href } as const;
type Sheet = keyof typeof URLS;
const pics: Record<Sheet, HTMLImageElement | null> = { moth: null, great: null }, asked: Record<Sheet, boolean> = { moth: false, great: false };
/** the stage that runs is painted (the pieces say so as they start) */
export const mothPaint = { on: false };
export function mothReady(s: Sheet = 'moth'): boolean {
  if (!mothPaint.on) return false;
  if (!asked[s] && typeof Image !== 'undefined') { asked[s] = true; const im = new Image(); trackAtlas(im, URLS[s], () => { pics[s] = im; }, () => { asked[s] = false; }, () => { pics[s] = null; asked[s] = false; }); }
  return !!pics[s];
}
/** the line round everything here */
export const MOTH_INK = '#221c34';
export type MothPic = keyof typeof AT.moth.at;
/** one picture, its own point (its root, its middle) at 0, 0 */
export function mothPic(ctx: G, n: MothPic, k = 1): void { const [x, y, w, h, ax, ay] = AT.moth.at[n] as Cell, z = k / AT.moth.hi; ctx.drawImage(pics.moth!, x, y, w, h, -ax * z, -ay * z, w * z, h * z); }
const greatPic = (ctx: G, n: keyof typeof AT.great.at, k: number): void => { const [x, y, w, h, ax, ay] = AT.great.at[n] as Cell, z = k / AT.great.hi; ctx.drawImage(pics.great!, x, y, w, h, -ax * z, -ay * z, w * z, h * z); };
/** both pairs of her wings, behind her: `flap` -1 (down) to 1 (up) */
export function mothWings(ctx: G, flap: number): void {
  for (const s of [-1, 1]) {
    ctx.save(); ctx.scale(s, 1);
    ctx.save(); ctx.translate(14, 6); ctx.rotate(-0.18 - 0.22 * flap); mothPic(ctx, 'wing-low', 1.15); ctx.restore();
    ctx.translate(12, -4); ctx.rotate(1.16 - 0.5 * flap); ctx.scale(0.92 + 0.12 * flap, 1); mothPic(ctx, 'wing-up', 1.22); ctx.restore();
  }
}
/** a petal of her flower, its foot at 0, 6, so far open (0..1): violet, and gold within */
export function flowerPetal(ctx: G, far: boolean, spent: boolean, open: number): void {
  if (spent) { mothPic(ctx, 'petal-spent'); return; }
  const gold = Math.max(0, Math.min(1, (open - 0.45) / 0.35)); if (gold < 1) mothPic(ctx, far ? 'petal-far' : 'petal');
  if (gold > 0) { const a = ctx.globalAlpha; ctx.globalAlpha = a * gold; mothPic(ctx, 'petal-open'); ctx.globalAlpha = a; }
}
/** a stalk along the path already begun: its line, its green (or a root's brown), its light side */
export function stalk(ctx: G, w = 9, root = false): void { for (const [c, k] of [[MOTH_INK, w + 4], [root ? '#7a6254' : '#5f7a5c', w], [root ? 'rgba(196, 164, 138, 0.55)' : 'rgba(158, 186, 140, 0.55)', w * 0.3]] as const) { ctx.strokeStyle = c; ctx.lineWidth = k; ctx.stroke(); } }
/** the great one, r from her middle to her edge: the moon, her eyes `eyes` open, her wings `wings` out */
export function paintGreat(ctx: G, r: number, eyes: number, wings: number, flap: number): void {
  const k = r / 150;
  if (wings > 0) for (const s of [-1, 1]) {
    ctx.save(); ctx.scale(s, 1); ctx.globalAlpha = Math.min(1, wings * 2);
    ctx.save(); ctx.translate(r * 0.62, r * 0.42); ctx.rotate(-0.15 - 0.16 * flap); ctx.scale(wings, wings); greatPic(ctx, 'wing-low', k); ctx.restore();
    ctx.translate(r * 0.6, -r * 0.3); ctx.rotate(1.12 - 0.36 * flap); ctx.scale(wings * (0.94 + 0.08 * flap), wings); greatPic(ctx, 'wing-up', k * 1.12); ctx.restore();
    ctx.save(); ctx.scale(s, 1); ctx.translate(r * 0.24, -r * 0.93); ctx.scale(wings, wings); greatPic(ctx, 'feeler', k * 0.95); ctx.restore();
  }
  greatPic(ctx, 'body-shut', k);
  if (eyes > 0) { ctx.save(); ctx.globalAlpha = eyes; greatPic(ctx, 'body-open', k); ctx.restore(); }
}
