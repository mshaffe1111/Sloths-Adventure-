/**
 * hallSides — 7-10's HALL HELD SIDEWAYS (ART-W6; how it is made: reference/art/w7-hall/sides.py on t-art-w6): the two great walls his room stands between, old stones as high as Pokey, moss and roots in
 * their joints, lit out of the room and dark further out. Only looked at: nothing in them is a step, a sign, a door or a vine. Two pictures, the left one turned over, so its light too comes from the
 * room. False while they are not in yet.
 */
import { trackAtlas } from './atlasLoader.ts';
import { canvasLost } from './canvasLost.ts';

export const HALL_SIDE_URLS = [new URL('../assets/w7/hall-side-a.webp', import.meta.url).href, new URL('../assets/w7/hall-side-b.webp', import.meta.url).href] as const;
/** a wall: how wide and high its picture is laid (px), how far over the hall's floor it begins (an upright phone sees a thousand px of it), and how far the uneven ends of its stones stand into the room,
 *  so that no ruler's cut lies between the two (SCOUT-W6's sweep, 12-24); past it, and till it is in, `dark` */
export const HALL_SIDE = { w: 800, h: 1410, up: 1040, in: 16, dark: '#17181e' } as const;
const pics: [HTMLImageElement | null, HTMLImageElement | null] = [null, null], there = [false, false];
/** the cuts `wall` makes of them: each wall in two, what only an upright phone sees of it and the rest. In one piece 1,410 high it cost a held-sideways phone 130 ms a frame instead of 4 */
const BANDS = [[0, 512], [512, HALL_SIDE.h]] as const, cuts: Array<HTMLCanvasElement | null> = [null, null, null, null], WIDTHS = [200, 400, HALL_SIDE.w + HALL_SIDE.in] as const;
/** asked by every draw too: whatever let them go, they come back */
export function loadHallSides(): boolean {
  if (typeof Image !== 'undefined') for (const i of [0, 1] as const) if (!pics[i]) { const im = (pics[i] = new Image()); trackAtlas(im, HALL_SIDE_URLS[i], () => { there[i] = true; }, () => { pics[i] = null; }, () => { pics[i] = null; there[i] = false; for (const n of [i * 2, i * 2 + 1]) { const c = cuts[n]; if (c) { c.width = c.height = 0; cuts[n] = null; } } }); }
  return there[0] && there[1];
}
/** EACH WALL IS CUT ONCE, as wide as the view shows of it (a narrow strip upright): drawn from its picture itself, the browser let go of the picture in the middle of the fight and unpacked it again in
 *  every frame, 45 ms of 85 on a slowed machine (tools/perf/golemdraw.mjs, 12-24) */
function wall(i: 0 | 1, band: 0 | 1, w: number): CanvasImageSource & { width: number } | null {
  const im = pics[i]!, k = im.width / (HALL_SIDE.w + HALL_SIDE.in), n = i * 2 + band, had = cuts[n], [u, v] = BANDS[band]; if (had && had.width >= Math.floor(w * k) && !canvasLost(had, 'hallside')) return had;
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas'); c.width = Math.round((WIDTHS.find((q) => q >= w) ?? HALL_SIDE.w + HALL_SIDE.in) * k); c.height = Math.round((v - u) * k);
  const g = c.getContext('2d'); if (!g) return null;
  g.drawImage(im, 0, -Math.round(u * k)); if (had) had.width = had.height = 0; return (cuts[n] = c);
}
/** both walls, from y `y0` down to `y1`: right of the room (x1) and left of it (x0), only what the view (vx0..vx1) shows of them */
export function drawHallSides(g: CanvasRenderingContext2D, x0: number, x1: number, floor: number, vx0: number, vx1: number, y0: number, y1: number): boolean {
  if (!loadHallSides()) return false;
  const S = HALL_SIDE, top = floor - S.up, a = Math.max(y0, top), b = Math.min(y1, top + S.h);
  for (const [i, d, room, far] of [[0, 1, x1, vx1 - x1], [1, -1, x0, x0 - vx0]] as const) {
    if (far <= 0) continue;
    const w = Math.min(far, S.w) + S.in, k = pics[i]!.width / (S.w + S.in), box = (from: number, to: number, y: number, h: number) => { if (h > 0 && to > from) g.fillRect(d > 0 ? room + from : room - to, y, to - from, h); };
    g.fillStyle = S.dark; box(0, far, y0, Math.min(y1, top) - y0); box(0, far, Math.max(y0, top + S.h), y1 - Math.max(y0, top + S.h)); box(S.w - 1, far, a, b - a);
    if (b <= a) continue;
    for (const band of [0, 1] as const) {
      const at = top + BANDS[band][0], p = Math.max(a, at), q = Math.min(b, top + BANDS[band][1]); if (q <= p) continue;
      const im = wall(i, band, w); if (!im) continue;
      if (d > 0) g.drawImage(im, 0, (p - at) * k, w * k, (q - p) * k, room - S.in, p, w, q - p);
      else { g.save(); g.translate(room + S.in, 0); g.scale(-1, 1); g.drawImage(im, 0, (p - at) * k, w * k, (q - p) * k, 0, p, w, q - p); g.restore(); }
    }
  }
  return true;
}
