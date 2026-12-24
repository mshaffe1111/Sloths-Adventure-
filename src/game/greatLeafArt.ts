/**
 * greatLeafArt — the great leaf he runs on in the last light (pieces/sunPiece.ts; ENG-W5T), one sheet carved from our own paint by tools/art/w8/greatleaf.py: lit through by the sun, open, five steps down to
 * shut, and its stalk in the shade and in the sun. A cell is 256 x 200 px for 128 x 100 world px; he stands on the line 22 world px under its top, over its stalk. Nothing is drawn until the sheet is in.
 */
import { trackAtlas } from './atlasLoader.ts';

const URL_ = new URL('../assets/w8/greatleaf.webp', import.meta.url).href;
export const GREAT_LEAF = { w: 256, h: 200, wide: 128, tall: 100, line: 22, blade: 113, lit: 0, open: 1, shut: 6, stalk: 7, thick: 48 } as const;
let pic: HTMLImageElement | null = null, asked = false;
export function greatLeafReady(): boolean {
  if (!asked && typeof Image !== 'undefined') { asked = true; const im = new Image(); trackAtlas(im, URL_, () => { pic = im; }, () => { asked = false; }, () => { pic = null; asked = false; }); }
  return !!pic;
}
/** which cell a leaf shows: `down` 0 open .. 1 shut */
export const leafCell = (down: number, lit: boolean): number => (lit && down <= 0 ? GREAT_LEAF.lit : GREAT_LEAF.open + Math.round(Math.max(0, Math.min(1, down)) * (GREAT_LEAF.shut - GREAT_LEAF.open)));
/** the leaf over its stalk's top at (0, 0), `width` world px from tip to tip */
export function drawGreatLeaf(ctx: CanvasRenderingContext2D, cell: number, width: number): void {
  const G = GREAT_LEAF, k = width / G.blade; ctx.drawImage(pic!, cell * G.w, 0, G.w, G.h, (-G.wide / 2) * k, -G.line, G.wide * k, G.tall);
}
/** its stalk, from under it down `tall` world px; what is above `from` is not on the screen */
export function drawGreatStalk(ctx: CanvasRenderingContext2D, tall: number, lit: boolean, from = 0): void {
  const G = GREAT_LEAF, x = (G.stalk + (lit ? 1 : 0)) * G.w + (G.w - G.thick) / 2;
  for (let y = Math.max(0, Math.floor(from / G.tall)) * G.tall; y < tall; y += G.tall) { const h = Math.min(G.tall, tall - y); ctx.drawImage(pic!, x, 0, G.thick, h * 2, -G.thick / 4, y, G.thick / 2, h); }
}
