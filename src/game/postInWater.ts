/**
 * postInWater — THE FOOT OF AN OLD POST STANDING IN WATER (the lead and READ-1, 12-23: "nothing stands on nothing"). World 6's roped mooring post is one painting with a sawn foot, drawn
 * by two painters (basketArt.ts putPost, w6StiltArt.ts drawStiltDecor): one cut it flat at the waterline, the other hung it in the gray with its foot showing. Here its wood goes on
 * down under the water's top, as long as it must, and is gone in the gray `deep` px under it, as the great roots are (clawRootPiece.ts wet). One small picture for each depth, made once.
 */
import { cachedBake } from './columnDress.ts';

/** how far under the water's top the last of it is seen (px); as clawRootPiece.ts */
export const POST_DEEP = 60;
/** how the plain wood under the rope lies in a post's picture: a share of its width from and to, and of its height from and to */
const WOOD = { x0: 0.05, x1: 0.475, y0: 0.6, y1: 0.975 } as const;
const feet = new Map<string, HTMLCanvasElement>();
/** the rows of the picture the plain wood is laid from, one length after the other below its own foot, every other one upside down so that its grain runs on. Pure */
export function woodRuns(h: number, from: number, to: number): Array<{ y: number; h: number; over: boolean }> {
  const a = h * WOOD.y0, b = h * WOOD.y1, one = b - a, out: Array<{ y: number; h: number; over: boolean }> = [];
  for (let y = b, n = 0; y < to; y += one, n++) if (y + one > from) out.push({ y, h: one, over: n % 2 === 0 });
  return out;
}
/**
 * the part of a post under the water: a picture `w` wide and `deep` high, in the post picture's own px. `cut`: how far down the picture the water's top crosses it; `whole` draws the
 * picture, its top left at 0, 0. `key` names the picture and its colour
 */
export function footInWater(key: string, w: number, h: number, cut: number, deep: number, whole: (g: CanvasRenderingContext2D) => void): HTMLCanvasElement | null {
  const at = Math.round(cut / 2) * 2, D = Math.round(deep);
  return cachedBake(feet, `${key}:${w}:${at}:${D}`, () => {
    if (typeof document === 'undefined') return null;
    const own = document.createElement('canvas'), c = document.createElement('canvas');
    own.width = w; own.height = h; c.width = w; c.height = D;
    const o = own.getContext('2d'), g = c.getContext('2d');
    if (!o || !g) return null;
    whole(o);
    g.save(); g.translate(0, -at);
    const x = w * WOOD.x0, wide = w * (WOOD.x1 - WOOD.x0), y0 = h * WOOD.y0;
    // (its own picture down to its sawn foot, then the plain wood again and again)
    g.drawImage(own, 0, 0, w, h * WOOD.y1, 0, 0, w, h * WOOD.y1);
    for (const r of woodRuns(h, at, at + D)) {
      g.save(); g.translate(0, r.over ? r.y + r.h : r.y); if (r.over) g.scale(1, -1);
      g.drawImage(own, x, y0, wide, r.h, x, 0, wide, r.h + 0.5); g.restore();
    }
    g.restore();
    const fade = g.createLinearGradient(0, 0, 0, D);
    fade.addColorStop(0, 'rgba(0,0,0,0.25)'); fade.addColorStop(0.5, 'rgba(0,0,0,0.65)'); fade.addColorStop(1, 'rgba(0,0,0,1)');
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = fade; g.fillRect(0, 0, w, D);
    own.width = 0;
    return c;
  });
}
