/**
 * heroSits: HE SITS ON A CHAIR, CONTENT (ART-W6, 12-26; reference/art/hero-sits/sits.py): side on, his paws in his lap, his legs over the seat's edge; and the same with his eyes shut. The chair is not in the picture. First for
 * 9-7's smoke table; any piece may draw it from its drawHero. False until the sheet is in: he is then drawn as ever.
 */
import { trackAtlas } from './atlasLoader.ts';
import { HERO_SPRITE_SCALE, HERO_UNITS } from './heroSprite.ts';
import { STD_STAND_H } from './heroStandardData.ts';

/** a picture's size, how far the second lies from the first, and the middle of his seat in it, on the seat's top */
const W = 170, H = 210, STEP = 172, AX = 78, AY = 172;
let im: HTMLImageElement | null = null, there = false;
export function loadHeroSits(): boolean {
  if (!im && typeof Image !== 'undefined') { const q = (im = new Image()); trackAtlas(q, new URL('../assets/hero/hero-sits.webp', import.meta.url).href, () => { there = true; }, () => { im = null; }, () => { im = null; there = false; }); }
  return there;
}
/** the middle of the seat's top at x, y; `breath` -1 to 1: his sides go in and out with it */
export function drawHeroSits(ctx: CanvasRenderingContext2D, x: number, y: number, facing: 1 | -1, shut = false, breath = 0): boolean {
  if (!loadHeroSits() || !im) return false;
  const k = (HERO_UNITS * HERO_SPRITE_SCALE) / STD_STAND_H;
  ctx.save(); ctx.translate(x, y); ctx.scale(facing * (1 - 0.006 * breath), 1 + 0.01 * breath); ctx.drawImage(im, shut ? STEP : 0, 0, W, H, -AX * k, -AY * k, W * k, H * k); ctx.restore(); return true;
}
