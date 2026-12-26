/**
 * heroNo: HE SHAKES HIS HEAD (ART-W6, 12-26; reference/art/hero-no/no.py): his arms crossed, his head to one side, to the front, to the other. Feet, arms and bag stand still. First for 9-5's hop he cannot
 * make (flipPiece.ts); any piece may draw it from its drawHero. False until the sheet is in: he is then drawn as ever.
 */
import { trackAtlas } from './atlasLoader.ts';
import { HERO_SPRITE_SCALE, HERO_UNITS } from './heroSprite.ts';
import { STD_STAND_H } from './heroStandardData.ts';

const W = 118, H = 214, AX = 40, AY = 208, TURNS = [0, 1, 2, 1, 0] as const;
let im: HTMLImageElement | null = null, there = false;
export function loadHeroNo(): boolean {
  if (!im && typeof Image !== 'undefined') { const q = (im = new Image()); trackAtlas(q, new URL('../assets/hero/hero-no.webp', import.meta.url).href, () => { there = true; }, () => { im = null; }, () => { im = null; there = false; }); }
  return there;
}
/** his feet at x, y; `u`: how far through the shake, 0 to 1; `sx`, `sy`: as wide and as high as he is drawn just now (his squashX, squashY) */
export function drawHeroNo(ctx: CanvasRenderingContext2D, x: number, y: number, facing: 1 | -1, u: number, sx = 1, sy = 1): boolean {
  if (!loadHeroNo() || !im) return false;
  const k = (HERO_UNITS * HERO_SPRITE_SCALE) / STD_STAND_H, i = TURNS[Math.max(0, Math.min(TURNS.length - 1, Math.floor(u * TURNS.length)))];
  ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(15,23,42,0.36)'; ctx.beginPath(); ctx.ellipse(0, 0, 22 * HERO_SPRITE_SCALE * 1.05, 5.5 * HERO_SPRITE_SCALE * 1.05, 0, 0, Math.PI * 2); ctx.fill(); ctx.scale(facing * sx, sy); ctx.drawImage(im, i * W, 0, W, H, -AX * k, -AY * k, W * k, H * k); ctx.restore(); return true;
}
