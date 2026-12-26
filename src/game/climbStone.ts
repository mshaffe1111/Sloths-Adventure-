/**
 * climbStone — WORLD 7's WAY UP and THE SLAB ITS WORD IS CUT IN, carved (ART-W6; climb.webp; how it is made: reference/art/w7-heavy/climb.py on t-art-w6). The way up is an old column, drum on drum, with
 * two roots wound round it; the kit's pillar stood on itself with a glue line every 330 px and was cut flat at both ends. False while the picture is not in: protoArt.ts and litWordArt.ts then draw as before.
 */
import { trackAtlas } from './atlasLoader.ts';
import type { Vine } from './types.ts';
import AT from '../assets/w7/climb.json' with { type: 'json' };

export const CLIMB_URL = new URL('../assets/w7/climb.webp', import.meta.url).href;
/** in the picture x, y, w, h; its box from its own (0, 0), px x, y, w, h */
const PARTS = AT as unknown as Record<'shaft' | 'head' | 'foot' | 'tablet', readonly number[]>;
let im: HTMLImageElement | null = null, there = false;
const cuts = new Map<string, HTMLCanvasElement>();
/** asked by every draw too: whatever let it go, it comes back. Each part is cut out once: the sheet is never read in a frame */
export function loadClimb(): boolean {
  if (im || typeof Image === 'undefined') return there;
  const img = (im = new Image());
  trackAtlas(img, CLIMB_URL, () => {
    for (const n of Object.keys(PARTS) as Array<keyof typeof PARTS>) { const p = PARTS[n], c = document.createElement('canvas'); c.width = p[2]; c.height = p[3]; c.getContext('2d')?.drawImage(img, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]); cuts.set(n, c); }
    there = true;
  }, () => { im = null; }, () => { im = null; there = false; cuts.clear(); });
  return there;
}
/** WHAT A WAY UP LOOKS LIKE, asked by the painter (protoArt.ts) and by the tests: `column` the ruins' own, in green leaf; `pole` the kit's pillar; `drape` and `field` a liana; `own` its own piece draws it; `hung` a creeper over a ledge's end (hungVine.ts): a stone post stands on the ground, or it is not one.
 *  `dressed`: it stands in falling water or in a stage's own pillars. In World 7 what is climbed is green and leafy, and nothing else looks like it (the lead, 12-24) */
export type ClimbLook = 'column' | 'pole' | 'drape' | 'field' | 'own' | 'hung';
export const climbLook = (v: { rope?: Vine['rope']; pair?: Vine['pair']; field?: unknown; hung?: number }, world: number, dressed = false): ClimbLook => (v.rope ? 'own' : v.hung !== undefined ? 'hung' : v.pair ? 'drape' : v.field ? 'field' : world === 7 && !dressed ? 'column' : 'pole');
/** the column at x from `top` down to the floor at `bottom`; `under`: it goes up under a ledge, and has no head. Only what is between y0 and y1 is stamped */
export function stoneColumn(g: CanvasRenderingContext2D, x: number, top: number, bottom: number, y0: number, y1: number, under: boolean): boolean {
  if (!loadClimb()) return false;
  const put = (n: 'head' | 'foot', y: number) => { const p = PARTS[n]; if (y + p[5] < y1 && y + p[5] + p[7] > y0) g.drawImage(cuts.get(n)!, x + p[4], y + p[5], p[6], p[7]); };
  // (its roots cross every half of a piece: drawn out or pressed so that they cross right under the head)
  const s = PARTS.shaft, half = Math.max(1, Math.round((bottom - top) / (s[7] / 2))), h = ((bottom - top) / half) * 2, c = cuts.get('shaft')!;
  for (let i = 0, y = bottom; y > top + 0.5; i++, y -= h) {
    const a = Math.max(top, y - h); if (a >= y1 || y <= y0) continue;
    const cut = ((a - (y - h)) / h) * s[3];
    g.drawImage(c, 0, cut, s[2], s[3] - cut, x + s[4], a, s[6], y - a + (i ? 0.5 : 0));
  }
  put('foot', bottom); if (!under) put('head', top);
  return true;
}
/** the slab, w by h, its upper left at 0, 0: into a word's own picture, once. Its two ends keep their shape however long the word is: only the bare stone between them is drawn out */
export function stoneTablet(g: CanvasRenderingContext2D, w: number, h: number): boolean {
  if (!loadClimb()) return false;
  const p = PARTS.tablet, c = cuts.get('tablet')!, k = h / 52, L = 0.42 * p[2], R = 0.3 * p[2], y = p[5] * k, H = p[7] * k, x0 = p[4] * k, u = (p[6] * k) / p[2], end = w + (p[4] + p[6] - 130) * k, a = x0 + L * u, b = end - R * u;
  g.drawImage(c, L, 0, p[2] - L - R, p[3], a - 0.5, y, b - a + 1, H); g.drawImage(c, 0, 0, L, p[3], x0, y, L * u, H); g.drawImage(c, p[2] - R, 0, R, p[3], b, y, R * u, H); return true;
}
