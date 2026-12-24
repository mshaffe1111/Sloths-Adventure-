/**
 * hallSides — 7-10's HALL HELD SIDEWAYS (ART-W6; how it is made: reference/art/w7-hall/sides.py on t-art-w6): the two great walls his room stands between, old stones as high as Pokey, moss and roots in
 * their joints, lit out of the room and dark further out. Only looked at: nothing in them is a step, a sign, a door or a vine. Two pictures, the left one turned over, so its light too comes from the
 * room. False while they are not in yet.
 */
import { trackAtlas } from './atlasLoader.ts';

export const HALL_SIDE_URLS = [new URL('../assets/w7/hall-side-a.webp', import.meta.url).href, new URL('../assets/w7/hall-side-b.webp', import.meta.url).href] as const;
/** a wall: how wide and high its picture is laid (px), how far over the hall's floor it begins; past it, and till it is in, `dark` */
export const HALL_SIDE = { w: 800, h: 900, up: 530, dark: '#17181e' } as const;
const pics: [HTMLImageElement | null, HTMLImageElement | null] = [null, null], there = [false, false];
/** asked by every draw too: whatever let them go, they come back */
export function loadHallSides(): boolean {
  if (typeof Image !== 'undefined') for (const i of [0, 1] as const) if (!pics[i]) { const im = (pics[i] = new Image()); trackAtlas(im, HALL_SIDE_URLS[i], () => { there[i] = true; }, () => { pics[i] = null; }, () => { pics[i] = null; there[i] = false; }); }
  return there[0] && there[1];
}
/** both walls, from y `y0` down to `y1`: right of the room (x1) and left of it (x0), only what the view (vx0..vx1) shows of them */
export function drawHallSides(g: CanvasRenderingContext2D, x0: number, x1: number, floor: number, vx0: number, vx1: number, y0: number, y1: number): boolean {
  if (!loadHallSides()) return false;
  const S = HALL_SIDE, top = floor - S.up, a = Math.max(y0, top), b = Math.min(y1, top + S.h);
  for (const [i, d, room, far] of [[0, 1, x1, vx1 - x1], [1, -1, x0, x0 - vx0]] as const) {
    if (far <= 0) continue;
    const w = Math.min(far, S.w), im = pics[i]!, k = im.width / S.w, box = (from: number, to: number, y: number, h: number) => { if (h > 0 && to > from) g.fillRect(d > 0 ? room + from : room - to, y, to - from, h); };
    g.fillStyle = S.dark; box(0, far, y0, Math.min(y1, top) - y0); box(0, far, Math.max(y0, top + S.h), y1 - Math.max(y0, top + S.h)); box(S.w - 1, far, a, b - a);
    if (b <= a) continue;
    if (d > 0) g.drawImage(im, 0, (a - top) * k, w * k, (b - a) * k, room, a, w, b - a);
    else { g.save(); g.translate(room, 0); g.scale(-1, 1); g.drawImage(im, 0, (a - top) * k, w * k, (b - a) * k, 0, a, w, b - a); g.restore(); }
  }
  return true;
}
