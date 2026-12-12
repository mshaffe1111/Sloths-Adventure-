/**
 * beadRoomArt — the painted pieces of a glow-bead room beside the bead itself (ENG-38B; the lead's Hugging Face cut,
 * reference/art/hf37/cut, README there; catalog rows w3-38#cradle-dead, #cradle-lit, #light-ledge, #shaft):
 *   the CRADLE, dead and lit (the same pot in the same place; ~0.9 Pokey wide, CRADLE.w world px, its foot on the floor);
 *   the LIGHT-ONLY LEDGE (a slab of grotto stone with moss, ~0.25 Pokey thick at its drawn width; shown only in a light: drawn with the
 *   ledge's own `show`);
 *   the SHAFT backdrop (a tall wall of blue grotto rock, drawn behind a bead room's climb: backdrop.ts kind 'shaft').
 * Each is baked ONCE (a sharp phone, never the big cut scaled up every frame: PERFORMANCE-RULES §8): the cradle and the ledge to twice
 * their widest drawn size, the shaft at its own pixels (it is drawn at about its size). Until a picture has loaded the caller draws its
 * code stand-in.
 */
import { CRADLE } from './puzzleKit.ts';

const URLS = {
  cradleDead: new URL('../assets/w3-38/cradle-dead.webp', import.meta.url).href,
  cradleLit: new URL('../assets/w3-38/cradle-lit.webp', import.meta.url).href,
  ledge: new URL('../assets/w3-38/light-ledge.webp', import.meta.url).href,
  shaft: new URL('../assets/w3-38/shaft.webp', import.meta.url).href,
} as const;
type Name = keyof typeof URLS;

/** the widest each is drawn (world px), baked at twice that; 0: baked at its own pixels */
const BAKE_W: Record<Name, number> = { cradleDead: CRADLE.w, cradleLit: CRADLE.w, ledge: 220, shaft: 0 };
/** the light-only ledge picture: the row of its height its walking line (the moss's top) is on, as a share (measured: 8 of 120) */
export const LEDGE_ART = { top: 8 / 120 } as const;

const baked: Partial<Record<Name, HTMLCanvasElement>> = {};
let started = false;

/** load and bake every picture (once a page) */
export function warmBeadRoomArt(): void {
  if (started || typeof Image === 'undefined' || typeof document === 'undefined') return;
  started = true;
  for (const n of Object.keys(URLS) as Name[]) {
    const img = new Image();
    img.onload = () => {
      const w = BAKE_W[n] ? BAKE_W[n] * 2 : img.naturalWidth;
      const h = Math.max(1, Math.round((img.naturalHeight / Math.max(1, img.naturalWidth)) * w));
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      c.getContext('2d')?.drawImage(img, 0, 0, w, h);
      baked[n] = c;
    };
    img.src = URLS[n];
  }
}

/** the cradle with its foot's middle at (x, y): dead, or lit with its glow `show` (0..1) faded in over the dead pot. False: not loaded */
export function drawCradleArt(ctx: CanvasRenderingContext2D, x: number, y: number, show: number): boolean {
  const dead = baked.cradleDead, lit = baked.cradleLit;
  if (!dead || !lit) return false;
  const w = CRADLE.w, h = (dead.height / dead.width) * w;
  if (show < 1) ctx.drawImage(dead, x - w / 2, y - h, w, h);
  if (show > 0) {
    ctx.save();
    ctx.globalAlpha *= Math.min(1, show);
    ctx.drawImage(lit, x - w / 2, y - (lit.height / lit.width) * w, w, (lit.height / lit.width) * w);
    ctx.restore();
  }
  return true;
}

/** a light-only ledge on its platform (x0, top y, width), at `alpha` (its show). False: not loaded */
export function drawLedgeArt(ctx: CanvasRenderingContext2D, x0: number, y: number, width: number, alpha: number): boolean {
  const c = baked.ledge;
  if (!c) return false;
  const w = width + 16, h = (c.height / c.width) * w;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.drawImage(c, x0 - 8, y - h * LEDGE_ART.top, w, h);
  ctx.restore();
  return true;
}

/** the shaft backdrop in a box (world px), tiled upward at its own aspect across the box's width. False: not loaded */
export function drawShaftArt(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): boolean {
  const c = baked.shaft;
  if (!c) return false;
  const th = (c.height / c.width) * w;
  // (from the foot up: the picture's foot on the box's foot, the next one over it, flipped so the joins meet)
  let k = 0;
  for (let top = y + h - th; top + th > y; top -= th, k++) {
    if (k % 2 === 0) ctx.drawImage(c, x, top, w, th);
    else {
      ctx.save();
      ctx.translate(x, top + th);
      ctx.scale(1, -1);
      ctx.drawImage(c, 0, 0, w, th);
      ctx.restore();
    }
  }
  return true;
}
