/**
 * drakeSmall — THE DRAKE WHERE THE STORY SHOWS HIM (ENG-W5F, 12-30; as golemSmall.ts, monarchSmall.ts and the cat's). No new sheet: he is the Drake of his own tea at the end (storyCels.ts DR), whose parts 9-10 is carved from too.
 * He sits, very straight; and after 9-10 he has a cup. Among the ten guardians, as the shadow in World 9's arrival, after his level, beside his name, in the journal.
 */
import { trackAtlas } from './atlasLoader.ts';
import { drawSheet } from './sheetBake.ts';
import { cardHead, type Heads } from './cardHead.ts';

export const DRAKE_SITS_URL = new URL('../assets/story/drake/drake-sit.webp', import.meta.url).href;
export const DRAKE_CUP_URL = new URL('../assets/story/drake/drake-cup.webp', import.meta.url).href;
/** each picture (px), and in it the middle of what he sits on; `face`: his head, for the round window beside his name */
export const DRAKE_SMALL = {
  sits: { w: 636, h: 626, footX: 370, footY: 566, head: [430, 636, 0, 122] }, cup: { w: 657, h: 572, footX: 400, footY: 526, head: [470, 650, 0, 244] }, face: { x: 400, y: 0, w: 236, h: 200 },
} as const;
/** story card units to a picture px (bossArt.ts drawPaintedCardBoss): 330 scene units high at scale 1, sitting, as the Golem */
const K = 330 / 566 / (3 * 0.62 * 1.3);
/** his head on his card: before, as he threatens, after (storyFaces.ts) */
export const DRAKE_HEADS: Heads = [cardHead(DRAKE_SMALL.sits, K), cardHead(DRAKE_SMALL.sits, K), cardHead(DRAKE_SMALL.cup, K)];

const PIC: Record<'sits' | 'cup', { url: string; im: HTMLImageElement | null; ready: boolean }> = { sits: { url: DRAKE_SITS_URL, im: null, ready: false }, cup: { url: DRAKE_CUP_URL, im: null, ready: false } };
/** asked for, and there */
export function loadDrakeSmall(how: 'sits' | 'cup' = 'sits'): boolean {
  const p = PIC[how];
  if (!p.im && typeof Image !== 'undefined') { const im = (p.im = new Image()); trackAtlas(im, p.url, () => { p.ready = true; }, () => { p.im = null; }, () => { p.im = null; p.ready = false; }); }
  return p.ready;
}
/** in the level's last picture: he has sat up, looks left, and holds the cup in his own two hands, its middle at (x, y); `b`: world px to a picture px; `air`: his breath */
export const CUP_AT = [615, 290] as const;
export function drawDrakeSits(ctx: CanvasRenderingContext2D, x: number, floor: number, b: number, air = 0): boolean {
  if (!loadDrakeSmall('cup')) return false;
  const G = DRAKE_SMALL.cup; ctx.save(); ctx.translate(x + CUP_AT[0] * b, floor); ctx.scale(-b, b * (1 + air)); drawSheet(ctx, PIC.cup.im!, 0, 0, G.w, G.h, 0, -G.footY, G.w, G.h); ctx.restore(); return true;
}
/** him, his feet at the origin, looking right; false while he loads */
export function drawDrakeSmall(ctx: CanvasRenderingContext2D, how: 'sits' | 'cup'): boolean {
  if (!loadDrakeSmall(how)) return false;
  const G = DRAKE_SMALL[how];
  drawSheet(ctx, PIC[how].im!, 0, 0, G.w, G.h, -G.footX * K, -G.footY * K, G.w * K, G.h * K);
  return true;
}
