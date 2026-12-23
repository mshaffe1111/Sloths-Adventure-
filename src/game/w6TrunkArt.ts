/**
 * w6TrunkArt — WORLD 6's CLIMBING TRUNK (ENG-W6HERD, for DIRECT-61): a mangrove that broke off, its top in splinters over a pale break, a twig each side,
 * and roots at its foot that spread on what it stands on. The borrowed pole was sawn flat at both ends. One picture (assets/w6/trunk.webp, 220 x 524, cut
 * and toned from World 5's painted trunk by tools/art/w6trunk/cut.py): its top and its foot keep their shape, the bark between them repeats, every other
 * length upside down, so bark meets its own bark. Stamps only; no stage id, world number or x of its own.
 */
import { trackAtlas } from './atlasLoader.ts';
import { canvasLost } from './canvasLost.ts';
import { layHour, skyHour, skyHourKey } from './skyHours.ts';

export const W6_TRUNK_URL = new URL('../assets/w6/trunk.webp', import.meta.url).href;
/** in the picture (px): its size, the bark's width at its neck and its middle, where the top ends and the foot begins, how far the roots sink in;
 *  `deep`: more of it under that, roots going down into the earth */
export const W6_TRUNK = { w: 220, h: 460, deep: 64, neck: 128, mid: 106, cap: 116, foot: 352, sink: 7, break: 34 } as const;
let img: HTMLImageElement | null = null, ok = false;
/** the picture gone the stage's hour's way, as the kit's own wood goes (protoArt.ts pieceOf): baked once for each hour */
let dressed: HTMLCanvasElement | null = null, dressedIn = '';
function pic(im: HTMLImageElement): CanvasImageSource {
  const hour = skyHour();
  if (!hour || typeof document === 'undefined') return im;
  if (dressed && dressedIn === skyHourKey() && !canvasLost(dressed, 'w6Trunk')) return dressed;
  const c = document.createElement('canvas');
  c.width = W6_TRUNK.w; c.height = W6_TRUNK.h + W6_TRUNK.deep;
  const g = c.getContext('2d');
  if (!g) return im;
  g.drawImage(im, 0, 0);
  layHour(g, hour.wood, 0, 0, c.width, c.height);
  dressedIn = skyHourKey();
  return (dressed = c);
}
/**
 * WHERE PAWS HAVE CLIMBED: the bark worn through to pale wood and scored in threes, as on every root of World 6 he may hold (clawRootPiece.ts), up the
 * whole climb: "climb me" looks the same in every level of this world (the lead, 12-23; Matt on 4-9: "Dont know where to climb").
 */
export const W6_MARKS = { every: 84, w: 48, h: 54, side: 11, foot: 72, top: 46, under: 46, looks: 3 } as const;
/** the marks' middles up a climb from `top` to `bottom`, each its look, side and turn; the same trunk always wears the same ones */
export function marksOf(x: number, top: number, bottom: number, under: boolean): Array<{ x: number; y: number; look: number; flip: boolean }> {
  const M = W6_MARKS, a = bottom - M.foot, z = top + (under ? M.under : M.top), n = Math.max(1, Math.round((a - z) / M.every) + 1);
  return Array.from({ length: n }, (_, i) => ({ x: x + (i % 2 ? 1 : -1) * M.side, y: n === 1 ? (a + z) / 2 : a + ((z - a) * i) / (n - 1), look: (i * 2 + Math.round(Math.abs(x))) % M.looks, flip: i % 2 === 1 }));
}
let marks: HTMLCanvasElement | null = null, marksIn = '';
function markPic(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (marks && marksIn === skyHourKey() && !canvasLost(marks, 'w6Marks')) return marks;
  const { w, h, looks } = W6_MARKS, cv = document.createElement('canvas');
  cv.width = w * looks * 2; cv.height = h * 2;
  const c = cv.getContext('2d');
  if (!c) return null;
  c.scale(2, 2); c.lineCap = c.lineJoin = 'round';
  for (let k = 0; k < looks; k++) {
    c.save();
    c.translate(w * (k + 0.5), h / 2); c.rotate([0.14, -0.1, 0.24][k]);
    // his claws, in threes: each pull tears its own strip of bark down to the pale wood, ragged where it starts and where it ends, and cuts a dark line down it
    const pulls = [-1, 0, 1].map((n) => { const len = [44, 37, 41][(n + 1 + k) % 3], x0 = n * 9 + 3, y0 = -len / 2 + [2, -2, 1][(n + 1 + k * 2) % 3]; return { x0, y0, x1: x0 - 6, y1: y0 + len, n }; });
    const lens = (q: (typeof pulls)[number], wide: number, cut: number, dx: number, col: string) => {
      const u = (q.x1 - q.x0) * cut, v = (q.y1 - q.y0) * cut, x0 = q.x0 + dx + u, x1 = q.x1 + dx - u, y0 = q.y0 + v, y1 = q.y1 - v, m = (y0 + y1) / 2;
      c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(x0 + wide * 1.2, y0 + (m - y0) * 0.5, x1 + wide * 1.7, m + (y1 - m) * 0.4, x1, y1);
      c.bezierCurveTo(x1 - wide * 0.7, m + (y1 - m) * 0.4, x0 - wide * 1.7, y0 + (m - y0) * 0.6, x0, y0); c.fillStyle = col; c.fill();
    };
    for (const q of pulls) lens(q, 6.4, -0.03, 0.8, 'rgba(48, 40, 33, 0.55)');
    for (const q of pulls) lens(q, 5.4, 0, 0, '#cdb98f');
    for (const q of pulls) lens(q, 3.6, 0.08, -0.9, '#eadbb6');
    for (const q of pulls) lens(q, 1.5, 0.12, 0.5, '#5b412a');
    c.restore();
  }
  const hour = skyHour();
  if (hour) {
    layHour(c, hour.wood, 0, 0, w * looks, h);
    // (in a dark hour it keeps some light of its own, as a marked root does)
    if (hour.mark) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(${hour.edge[0]}, ${hour.edge[1]}, ${hour.edge[2]}, ${hour.mark})`; c.fillRect(0, 0, w * looks, h); c.globalCompositeOperation = 'source-over'; }
  }
  marksIn = skyHourKey();
  return (marks = cv);
}
function drawMarks(ctx: CanvasRenderingContext2D, x: number, top: number, bottom: number, from: number, to: number, under: boolean): void {
  const c = markPic(), { w, h } = W6_MARKS;
  if (!c) return;
  for (const q of marksOf(x, top, bottom, under)) {
    if (q.y + h / 2 < from || q.y - h / 2 > to) continue;
    if (!q.flip) { ctx.drawImage(c, q.look * w * 2, 0, w * 2, h * 2, q.x - w / 2, q.y - h / 2, w, h); continue; }
    ctx.save(); ctx.translate(q.x, 0); ctx.scale(-1, 1);
    ctx.drawImage(c, q.look * w * 2, 0, w * 2, h * 2, -w / 2, q.y - h / 2, w, h);
    ctx.restore();
  }
}
/** asked for as a World 6 stage starts, never in play */
export function warmW6Trunk(): void {
  if (img || typeof Image === 'undefined') return;
  const im = (img = new Image()), gone = () => { img = null; ok = false; };
  trackAtlas(im, W6_TRUNK_URL, () => { ok = true; dressed = null; }, gone, gone);
}
/** the lengths of bark between top and foot (px): how many, always odd, so the last meets the foot as painted; and how long each is */
export function barkOf(room: number, one: number): { n: number; h: number } { const n = 2 * Math.max(0, Math.round((room / one - 1) / 2)) + 1; return { n, h: room / n }; }
/** the trunk at x, `neck` px across, its break about `top`, its roots on the floor at `bottom`; only what lies between `from` and `to`. False until loaded.
 *  `under`: a ledge lies over its top, so it goes up to `top` and no further, with no break: that stood up through the planks */
export function drawW6Trunk(ctx: CanvasRenderingContext2D, x: number, top: number, bottom: number, neck: number, from: number, to: number, under = false): boolean {
  if (!ok || !img) return false;
  const T = W6_TRUNK, k = neck / T.neck, x0 = x - T.mid * k, w = T.w * k, y0 = under ? top : top - T.break * k, im = pic(img);
  const part = (sy: number, sh: number, y: number, h: number) => { if (y < to && y + h > from) ctx.drawImage(im, 0, sy, T.w, sh, x0, y, w, h); };
  const capH = under ? 0 : T.cap * k, footH = (T.h - T.foot) * k, y1 = bottom + T.sink - footH, room = y1 - y0 - capH, one = (T.foot - T.cap) * k;
  // (a climb shorter than its two ends: the whole painting, pressed to its height)
  if (room < one * 0.2 && !under) { part(0, T.h, y0, bottom + T.sink - y0); part(T.h, T.deep, bottom + T.sink, T.deep * k); drawMarks(ctx, x, top, bottom, from, to, under); return true; }
  const { n, h } = barkOf(room, one);
  for (let i = 0; i < n; i++) {
    const y = y0 + capH + i * h;
    if (y >= to || y + h <= from) continue;
    if (i % 2 === 0) { ctx.drawImage(im, 0, T.cap, T.w, T.foot - T.cap, x0, i ? y - 0.5 : y, w, i ? h + 1 : h + 0.5); continue; }
    ctx.save();
    ctx.translate(0, y + h);
    ctx.scale(1, -1);
    ctx.drawImage(im, 0, T.cap, T.w, T.foot - T.cap, x0, -0.5, w, h + 1);
    ctx.restore();
  }
  if (!under) part(0, T.cap, y0, capH);
  part(T.foot, T.h + T.deep - T.foot, y1, footH + T.deep * k);
  drawMarks(ctx, x, top, bottom, from, to, under);
  return true;
}
