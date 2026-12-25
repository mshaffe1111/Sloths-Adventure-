/**
 * hollowArt: the great hollow trunk of 8-1 (pieces/sunPiece.ts drawHollow; ENG-W5T): old wood round a room, a window that is a hole in it, a way in and a way out; one sheet made from World 8's own trunk by
 * tools/art/w8/hollow.py, in the shade and with the sun on it. Nothing is drawn until the sheet is in.
 */
import { trackAtlas } from './atlasLoader.ts';

const URL_ = new URL('../assets/w8/hollow.webp', import.meta.url).href;
/** (sheet px, 1.5 to a world px: a row; the room lies so far in; under it the wood runs on, its last stretch over and over) */
export const HOLLOW_ART = { z: 1.5, w: 1035, h: 1149, in: 40, down: 10, foot: 0.13 } as const;
let pic: HTMLImageElement | null = null, asked = false;
export function hollowReady(): boolean {
  if (!asked && typeof Image !== 'undefined') { asked = true; const im = new Image(); trackAtlas(im, URL_, () => { pic = im; }, () => { asked = false; }, () => { pic = null; asked = false; }); }
  return !!pic;
}
/** `room`: its left end and its top; down to `foot` */
export function drawHollow(ctx: CanvasRenderingContext2D, room: { x0: number; y0: number }, foot: number, sun: boolean): void {
  const A = HOLLOW_ART, x = room.x0 - A.in, y = room.y0 - A.down, w = A.w / A.z, h = A.h / A.z, sy = sun ? A.h : 0, end = Math.round(A.h * A.foot);
  ctx.drawImage(pic!, 0, sy, A.w, A.h, x, y, w, h);
  for (let t = y + h, k = 0; t < foot; t += end / A.z, k++) { ctx.save(); ctx.translate(0, t); if (k % 2 === 0) { ctx.translate(0, end / A.z); ctx.scale(1, -1); } ctx.drawImage(pic!, 0, sy + A.h - end, A.w, end, x, -0.5, w, end / A.z + 1); ctx.restore(); }
}
/** a ledge of its wood, so thick, from x0 to x1 */
export function drawLedge(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, sun: boolean): void {
  const A = HOLLOW_ART, sy = (sun ? A.h : 0) + A.h - 150, w = x1 - x0; ctx.save(); ctx.translate(x0, y + 24); ctx.rotate(-Math.PI / 2); ctx.beginPath(); ctx.roundRect(0, 0, 26, w, 9); ctx.save(); ctx.clip(); for (let t = 0; t < w; t += 100) ctx.drawImage(pic!, 330, sy, 78, 150, 0, t, 26, 100); ctx.restore();
  ctx.lineWidth = 2.5; ctx.strokeStyle = '#1a1422'; ctx.stroke(); ctx.restore();
}
