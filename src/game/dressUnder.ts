/**
 * [ENG-W6MUD] dressUnder: what the cutting of World 1's dressing sheet (dressnew-w1.webp) got wrong, put right without touching the sheet
 * (the lead's order, 12-25). DRESS_UNDER: a small picture lies under a piece whose paint was cut away with its paper (the coati's legs and
 * tail, the white hibiscus's petals; reference/art/fur-fill/dress.py makes it). DRESS_PARTS: a piece whose picture still has a corner of another tree in it is drawn
 * by its own parts alone (px of its frame; they overlap by two rows so that no seam shows).
 */
import { trackAtlas } from './atlasLoader.ts';
import { DRESS_UNDER } from './dressUnderData.ts';
import { drawSheet } from './sheetBake.ts';

export const DRESS_UNDER_URL = new URL('../assets/props/dress-under.webp', import.meta.url).href;
let img: HTMLImageElement | null = null, ready = false;
export function dressUnderReady(): boolean {
  if (!img && typeof Image !== 'undefined') { const im = (img = new Image()); trackAtlas(im, DRESS_UNDER_URL, () => { ready = true; }, () => { img = null; }, () => { img = null; ready = false; }); }
  return ready && !!img;
}

export const DRESS_PARTS: Partial<Record<string, ReadonlyArray<{ x: number; y: number; w: number; h: number }>>> = {
  w1MushroomTall: [{ x: 74, y: 22, w: 98, h: 50 }, { x: 56, y: 70, w: 148, h: 133 }],
  w1Morpho: [{ x: 0, y: 42, w: 122, h: 177 }],
};

/** the patch under piece `n`, its frame drawn from (x, 0) at `k` world units a picture px */
export function drawDressUnder(ctx: CanvasRenderingContext2D, n: string, x: number, k: number): void {
  const u = DRESS_UNDER[n];
  if (u && dressUnderReady()) drawSheet(ctx, img!, u.x, u.y, u.w, u.h, x + u.dx * k, u.dy * k, u.w * k, u.h * k);
}
