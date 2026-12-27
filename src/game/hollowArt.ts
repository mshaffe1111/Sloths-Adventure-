/**
 * hollowArt: the great hollow trunk of 8-1 (pieces/sunPiece.ts drawHollow; ENG-W5T): old wood round a room, a window that is a hole in it, a way in and a way out; one sheet made from World 8's own trunk by
 * tools/art/w8/hollow.py, in the shade and with the sun on it. Nothing is drawn until the sheet is in.
 */
import { trackAtlas } from './atlasLoader.ts';

const URL_ = new URL('../assets/w8/hollow.webp', import.meta.url).href;
/** (a row: the tree, `z` px to a world px, `h` of it, from `in` left of the room and `up` over it; under that, one px to a world px, `foot` px of its bark that run on into themselves, and 2 more, so that nothing is taken from beside them; under those its head, `head` high, `over` over the room) */
export const HOLLOW_ART = { z: 1.25, w: 912, h: 1088, in: 60, up: 130, foot: 400, wide: 730, head: 340, over: 385 } as const;
let pic: HTMLImageElement | null = null, asked = false;
export function hollowReady(): boolean {
  if (!asked && typeof Image !== 'undefined') { asked = true; const im = new Image(); trackAtlas(im, URL_, () => { pic = im; }, () => { asked = false; }, () => { pic = null; asked = false; }); }
  return !!pic;
}
/** `room`: its left end and its top; down to `foot` */
export function drawHollow(ctx: CanvasRenderingContext2D, room: { x0: number; y0: number }, foot: number, sun: boolean): void {
  const A = HOLLOW_ART, x = room.x0 - A.in, y = room.y0 - A.up, sy = sun ? A.h + A.foot + 2 + A.head : 0;
  for (let t = y + A.h / A.z - 0.5; t < foot; t += A.foot) { const h = Math.min(A.foot + 0.6, foot - t); ctx.drawImage(pic!, 0, sy + A.h + 1, A.wide, h, x, t, A.wide, h); }
  ctx.drawImage(pic!, 0, sy, A.w, A.h, x, y, A.w / A.z, A.h / A.z);
  ctx.drawImage(pic!, 0, sy + A.h + A.foot + 3, A.wide, A.head - 2, x, room.y0 - A.over + 1, A.wide, A.head - 2);
}
/** a ledge of its wood, so thick, from x0 to x1 */
export function drawLedge(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, sun: boolean): void {
  const A = HOLLOW_ART, sy = (sun ? A.h + A.foot + 2 + A.head : 0) + A.h, w = x1 - x0; ctx.save(); ctx.translate(x0, y + 24); ctx.rotate(-Math.PI / 2); ctx.beginPath(); ctx.roundRect(0, 0, 26, w, 9); ctx.save(); ctx.clip();
  for (let t = 0; t < w; t += A.foot) { const h = Math.min(A.foot + 0.6, w - t); ctx.drawImage(pic!, 268, sy + 1, 52, h, 0, t, 26, h); } ctx.restore();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#1a1422'; ctx.stroke(); ctx.restore();
}
