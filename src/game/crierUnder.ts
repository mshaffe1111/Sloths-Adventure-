/**
 * [ENG-W6MUD] crierUnder: what lies under World 2's town crier in his story poses (tc.*, storyCels.ts drawCel): his white hands, cuffs, paper and
 * feet were left half clear by the cutting and took the river's blue (the lead's order, 12-25). A small sheet of its own, made by
 * reference/art/fur-fill/crier.py; asked for with his page, let go with the cel pages. Until it is in, he is drawn as he is.
 */
import { stopLoad, trackAtlas } from './atlasLoader.ts';
import { CRIER_UNDER } from './crierUnderData.ts';

export const CRIER_UNDER_URL = new URL('../assets/characters/crier-under.webp', import.meta.url).href;
/** the cel page his poses are on */
export const CRIER_PAGE = 6;
let img: HTMLImageElement | null = null, ready = false;
export function crierUnderReady(): boolean {
  if (!img && typeof Image !== 'undefined') { const im = (img = new Image()); trackAtlas(im, CRIER_UNDER_URL, () => { ready = true; }, () => { img = null; ready = false; }); }
  return ready && !!img;
}
export function letCrierUnderGo(): void {
  stopLoad(img);
  img = null;
  ready = false;
}
/** pose `key`'s patch, its frame drawn from (x, y) at `k` canvas px a picture px */
export function drawCrierUnder(ctx: CanvasRenderingContext2D, key: string, x: number, y: number, k: number): void {
  const u = CRIER_UNDER[key];
  if (u && crierUnderReady()) ctx.drawImage(img!, u.x, u.y, u.w, u.h, x + u.dx * k, y + u.dy * k, u.w * k, u.h * k);
}
