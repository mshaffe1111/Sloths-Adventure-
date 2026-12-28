/**
 * threadPaint: 9-8, PELL'S THREAD, IN PAINT (ART-W6, 12-26; reference/art/w9-thread): an old stone tower built against the rock of World 9, blue and cold; everything warm in it is the spark's. It paints the whole
 * view, as 8-2 does: the night outside, the tower's back wall, the mountain, every floor, the vines, and the things behindHimPiece.ts and threadCloth.ts put into it. It knows no rule. Not in yet: false, and the gray stands.
 */
import { trackAtlas } from './atlasLoader.ts';
import { CarvedSheet } from './carvedSheet.ts';
import { drawLeafPiece } from './leafSprites.ts';

type G = CanvasRenderingContext2D;
interface Rect { x: number; y: number; width: number; height: number }
interface View { x: number; y: number; w: number; h: number }
/** the tower's inside (px): from its left wall to the mountain, from its open top down to its floor */
export interface TowerIn { x0: number; x1: number; top: number; foot: number }
const STONE_AT = {
  wall: [0, 0, 720, 720, 0, 0, 480, 480],
  face: [0, 772, 480, 480, 0, 0, 320, 320],
  rock: [724, 0, 768, 768, 0, 0, 512, 512],
  slab: [484, 772, 480, 48, 0, 0, 240, 24],
  slat: [484, 824, 480, 28, 0, 0, 240, 14],
} as const;
const THING_AT = {
  gate: [0, 0, 102, 990, -17, -326, 34, 330],
  pole: [106, 0, 78, 768, -13, -252, 26, 256],
  window: [188, 0, 642, 690, -107, -208, 214, 230],
  cloth: [834, 0, 528, 500, -14, -12, 264, 250],
  'way-out': [0, 994, 360, 438, -60, -140, 120, 146],
  mended: [364, 994, 312, 228, -52, -38, 104, 76],
  bud: [680, 994, 150, 222, -25, -9, 50, 74],
  spool: [834, 994, 192, 216, -32, -8, 64, 72],
  lamp: [1030, 994, 144, 198, -24, -14, 48, 66],
  'lamp-lit': [1178, 994, 144, 198, -24, -14, 48, 66],
  vine: [1326, 994, 66, 180, -11, 0, 22, 60],
  ring: [0, 1436, 120, 174, -20, -36, 40, 58],
  'ring-warm': [124, 1436, 120, 174, -20, -36, 40, 58],
  patch: [248, 1436, 174, 168, -29, -27, 58, 56],
  wedge: [426, 1436, 192, 162, -32, -50, 64, 54],
  knot: [622, 1436, 144, 150, -24, -46, 48, 50],
  'knot-tied': [770, 1436, 144, 150, -24, -46, 48, 50],
  flower: [918, 1436, 318, 144, -53, -15, 106, 48],
  bowl: [0, 1614, 282, 120, -47, -14, 94, 40],
  'bowl-lit': [286, 1614, 282, 120, -47, -14, 94, 40],
  peg: [572, 1614, 72, 120, -12, -37, 24, 40],
  pull: [648, 1614, 90, 120, -15, -14, 30, 40],
  flame: [742, 1614, 66, 108, -11, -33, 22, 36],
  spark: [812, 1614, 78, 90, -13, -17, 26, 30],
  stop: [894, 1614, 84, 78, -13, -7, 28, 26],
  loop: [982, 1614, 48, 78, -8, -14, 16, 26],
  seat: [1034, 1614, 270, 72, -45, -4, 90, 24],
  yard: [0, 1738, 840, 72, -140, -12, 280, 24],
  plank: [844, 1738, 600, 66, -100, -10.7, 200, 22],
  rail: [0, 1814, 450, 66, 0, -6, 150, 22],
  stitch: [454, 1814, 42, 24, -7, -4, 14, 8],
  'stitch-rose': [500, 1814, 42, 24, -7, -4, 14, 8],
} as const;
export type Thing = keyof typeof THING_AT;
const STONES = new CarvedSheet<keyof typeof STONE_AT>(new URL('../assets/w9/w9-thread-stone.webp', import.meta.url).href, STONE_AT as unknown as Record<keyof typeof STONE_AT, readonly number[]>, 1);
const THINGS = new CarvedSheet<Thing>(new URL('../assets/w9/w9-thread.webp', import.meta.url).href, THING_AT as unknown as Record<Thing, readonly number[]>, 1);
const SKY = new URL('../assets/w9/w9quiet-far.webp', import.meta.url).href;
/** how far across that night its volcano stands */
const VOLCANO = 0.737;
let sky: HTMLImageElement | null = null, skyIn = false, worn = false;
const loadSky = () => { if (!sky && typeof Image !== 'undefined') { const im = (sky = new Image()); trackAtlas(im, SKY, () => { skyIn = true; }, () => { sky = null; }, () => { sky = null; skyIn = false; }); } return skyIn; };
/** the night picture, once it is in */
export const nightNow = (): HTMLImageElement | null => (skyIn ? sky : null);
/** a level begins: in its paint, or gray */
export const wearThread = (paint: boolean): void => { worn = paint; if (paint) inThread(); };
/** in paint, and all of it is there */
export function inThread(): boolean { if (!worn) return false; const a = STONES.load(), b = THINGS.load(), c = loadSky(); return a && b && c; }
export const thing = (g: G, n: Thing, x: number, y: number, flip = false, s = 1, a = 1): void => THINGS.put(g, n, x, y, flip, s, a);

/** `n` again and again over a rectangle, from its own places in the world: it never swims as the rectangle moves */
export function tiles(g: G, n: keyof typeof STONE_AT, v: View, x0: number, y0: number, x1: number, y1: number, ox = 0, oy = 0) {
  const p = STONES.part(n); if (!p) return; const a = Math.max(x0, v.x - 2), b = Math.min(x1, v.x + v.w + 2), c = Math.max(y0, v.y - 2), d = Math.min(y1, v.y + v.h + 2), k = p.c.width / p.w; if (b <= a || d <= c) return;
  for (let ty = oy + Math.floor((c - oy) / p.h) * p.h; ty < d; ty += p.h) for (let tx = ox + Math.floor((a - ox) / p.w) * p.w; tx < b; tx += p.w) {
    const u0 = Math.max(tx, a), u1 = Math.min(tx + p.w, b), w0 = Math.max(ty, c), w1 = Math.min(ty + p.h, d);
    g.drawImage(p.c, (u0 - tx) * k, (w0 - ty) * k, (u1 - u0) * k, (w1 - w0) * k, u0, w0, u1 - u0 + 0.6, w1 - w0 + 0.6);
  }
}
/** dark that runs out, made once and stretched: down from a floor, and in from a wall */
let shade: HTMLCanvasElement | null = null, aside: HTMLCanvasElement | null = null;
function shades() {
  if (shade || typeof document === 'undefined') return;
  const make = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); if (q) { const f = q.createLinearGradient(0, 0, w > h ? w : 0, w > h ? 0 : h); f.addColorStop(0, 'rgba(6, 7, 14, 0.62)'); f.addColorStop(0.35, 'rgba(6, 7, 14, 0.26)'); f.addColorStop(1, 'rgba(6, 7, 14, 0)'); q.fillStyle = f; q.fillRect(0, 0, w, h); } return c; };
  shade = make(2, 64); aside = make(64, 2);
}
/** the night, the tower's wall, the mountain, the floors. `floors`: every floor there is */
export function paintTower<R extends Rect>(g: G, v: View, T: TowerIn, floors: readonly R[], hidden: (q: R) => boolean): void {
  shades();
  // (the night: only where it is seen, past the tower's left wall, over its top, and out by the door)
  const wall = T.x0 - 60, out = v.x < wall || v.y < T.top || v.x + v.w > T.x1;
  if (out && sky && skyIn) { const /* (it is taller than the view: at the foot its land stands in the picture, and it sinks as he climbs, READ-2) */ k = Math.max((v.h * 1.26) / sky.height, (v.w * 0.62) / sky.width), h = sky.height * k, high = Math.max(0, Math.min(1, (T.foot - (v.y + v.h * 0.55)) / (T.foot - T.top - v.h * 0.3))), top = v.y - 6 - (h - v.h - 8) * (1 - high), w = sky.width * k, /* (the volcano stands in the picture as he sets out, both ways up) */ off = (v.x - 40) * 0.2 + w * VOLCANO - v.w * (v.h > v.w ? 0.68 : 0.5); for (let x = v.x - 4 - (((off % w) + w) % w); x < v.x + v.w; x += w) g.drawImage(sky, x, top, w + 1, h); }
  tiles(g, 'wall', v, wall, T.top, T.x1, T.foot, T.x0 - 14, T.foot - 26);
  if (aside) { const y = Math.max(T.top, v.y - 2), h = Math.min(T.foot, v.y + v.h + 2) - y; if (h > 0) { g.drawImage(aside, T.x0, y, 74, h); g.save(); g.translate(T.x1, 0); g.scale(-1, 1); g.drawImage(aside, 0, y, 74, h); g.restore(); } }
  const seen = floors.filter((q) => !hidden(q) && q.x < v.x + v.w && q.x + q.width > v.x && q.y < v.y + v.h + 4 && q.y + q.height > v.y - 60);
  // (what hangs over the wall throws its dark down on it)
  if (shade) for (const q of seen) if (q.width < 600 && q.y > T.top && q.y + q.height < T.foot - 4 && q.x >= T.x0 - 1) g.drawImage(shade, q.x, q.y + q.height - 1, q.width, Math.min(34, 12 + q.width * 0.08));
}
/** A WINDOW in the back wall, the middle of its sill at x, y, 150 wide and 170 high: the night, the mountain's shoulder, and far up on it, small, a corner of the cloth on its pole, moving. False: no picture yet. (Name its middle among what `mends` keeps clear of) */
export function paintWindow(g: G, x: number, y: number, t: number, /** what is on the cloth so far, drawn in its own box (WINDOW_CLOTH) */ on?: (g: G, box: { x: number; y: number; w: number; h: number }) => void, /** how near the cloth is (1; higher up it is nearer) */ near = 1): boolean {
  if (!inThread() || !sky) return false; const p = THINGS.part('cloth'), R = 75;
  g.save(); g.beginPath(); g.moveTo(x - R, y); g.lineTo(x - R, y - 95); g.arc(x, y - 95, R, Math.PI, 0); g.lineTo(x + R, y); g.closePath(); g.save(); g.clip();
  g.drawImage(sky, sky.width * 0.3, 0, 520, 600, x - R, y - 172, 2 * R + 2, 174);
  // (the crag it stands on, small and far)
  const crag = [[-46, -4], [-45, 18], [-33, 21], [-32, 40], [-18, 44], [-16, 60], [-6, 62], [-5, 72], [74, 75], [80, 90]] as const; g.save(); g.beginPath(); crag.forEach(([a, b], i) => (i ? g.lineTo(x + a, y - b) : g.moveTo(x + a, y - b))); g.lineTo(x + 80, y + 4); g.closePath(); g.save(); g.clip(); g.translate(x, y); g.scale(0.42, 0.42); tiles(g, 'rock', { x: -130, y: -230, w: 330, h: 240 }, -130, -230, 200, 10, -60, -40); g.fillStyle = 'rgba(14, 16, 28, 0.42)'; g.fillRect(-130, -230, 330, 240); g.restore(); g.strokeStyle = '#0d0e15'; g.lineWidth = 2; g.stroke(); g.restore();
  g.beginPath(); crag.slice(1, 9).forEach(([a, b], i) => (i ? g.lineTo(x + a, y - b + 1.6) : g.moveTo(x + a, y - b + 1.6))); g.strokeStyle = 'rgba(150, 162, 196, 0.6)'; g.lineWidth = 1.1; g.stroke();
  // (the cloth on its two poles, its red hem, blown a little)
  const { X, Y, W, h } = windowCloth(x, y, near), sway = 2.2 * Math.sin(t * 1.3); g.lineCap = 'round'; for (const [c, q] of [['#0d0e15', 3.6], ['#6a5650', 2]] as const) { g.strokeStyle = c; g.lineWidth = q; g.beginPath(); g.moveTo(X - 3, Y); g.lineTo(X - 3, Y - h - 7); g.moveTo(X + W + 3, Y); g.lineTo(X + W + 3, Y - h - 7); g.moveTo(X - 6, Y - h - 5); g.lineTo(X + W + 6, Y - h - 5); g.stroke(); }
  if (p) { const n = 8, k = p.c.height / p.h, ox = 14 * k, oy = 13 * k, sw = 235 * k, sh = 222 * k, at = (u: number) => X + sway * u * u; for (let i = 0; i < n; i++) g.drawImage(p.c, ox, oy + (sh / n) * i, sw, sh / n, at(i / n), Y - h - 4 + (h / n) * i, W, h / n + 0.5); g.setLineDash([2.6, 2.2]); g.strokeStyle = '#a8464a'; g.lineWidth = 1.3; g.lineCap = 'butt'; g.beginPath(); g.moveTo(at(0) + 3, Y - h - 1); g.lineTo(at(0) + W - 3, Y - h - 1); g.lineTo(at(1) + W - 3, Y - 7); g.lineTo(at(1) + 3, Y - 7); g.closePath(); g.stroke(); g.setLineDash([]); if (on) { g.save(); g.transform(1, 0, sway / h, 1, (-sway * (Y - h - 4)) / h, 0); on(g, { x: X + 4, y: Y - h, w: W - 8, h: h - 8 }); g.restore(); } }
  g.restore(); g.restore(); THINGS.put(g, 'window', x, y); return true;
}
/** the cloth out there, in that window: its left, its foot, how wide and high */
export const windowCloth = (x: number, y: number, near = 1) => { const W = 56 * near; return { X: x + 62 - W, Y: y - 60 - 13 / near, W, h: 53 * near }; };
/** THE WAY OUT behind the cloth: a crag of the mountain's own columns, and in it a hole with the hoard's light */
export function paintWayOut(g: G, v: View, x: number, floor: number, end: number): void {
  if (x - 190 > v.x + v.w || end < v.x) return; const y = (h: number) => floor - h, top: ReadonlyArray<readonly [number, number]> = [[-176, 26], [-150, 34], [-150, 74], [-122, 82], [-118, 128], [-88, 138], [-84, 176], [-50, 186], [-44, 208], [-4, 214], [2, 226], [42, 222], [48, 206], [78, 200], [84, 232], [120, 240], [128, 268], [170, 276], [176, 300], [260, 316]];
  g.save(); g.beginPath(); g.moveTo(x - 180, floor); for (const [a, b] of top) g.lineTo(x + a, y(b)); g.lineTo(end + 60, y(330)); g.lineTo(end + 60, floor); g.closePath(); g.save(); g.clip(); tiles(g, 'rock', v, x - 200, floor - 340, end + 60, floor, x - 90, floor - 60); if (shade) { g.translate(0, floor); g.scale(1, -1); g.drawImage(shade, x - 200, 0, end + 260 - x, 40); } g.restore();
  g.strokeStyle = '#0d0e15'; g.lineWidth = 3; g.lineJoin = 'round'; g.stroke(); /* (the light lies on the tops of its columns, not all along its edge) */ g.beginPath(); top.forEach(([a, b], i) => { const p = top[i - 1]; if (p && Math.abs(b - p[1]) < Math.abs(a - p[0]) * 0.75) { g.moveTo(x + p[0] + 2, y(p[1]) + 3.4); g.lineTo(x + a - 2, y(b) + 3.4); } }); g.strokeStyle = 'rgba(150, 164, 206, 0.34)'; g.lineWidth = 2.6; g.lineCap = 'round'; g.stroke(); g.restore();
  THINGS.put(g, 'way-out', x, floor + 2);
}
/** the floors themselves, each by what it is: a storey, a thin one a vine comes up through, a block, a wall, the mountain */
export function paintFloors<R extends Rect>(g: G, v: View, T: TowerIn, floors: readonly R[], hidden: (q: R) => boolean): void {
  for (const q of floors) {
    if (hidden(q) || q.x > v.x + v.w + 4 || q.x + q.width < v.x - 4 || q.y > v.y + v.h + 4 || q.y + q.height < v.y - 4) continue;
    const x1 = q.x + q.width, y1 = q.y + q.height, thin = q.height <= 24;
    // (a narrow one that hangs down: a slab on its end)
    if (q.width < 30 && q.height > 60) { const p = STONES.part('slab'); if (p) { const k = p.c.width / p.w, h = Math.min(q.height, p.w); g.save(); g.translate(x1, q.y); g.rotate(Math.PI / 2); g.drawImage(p.c, 0, 0, h * k, p.c.height, 0, 0, q.height, q.width); g.restore(); } g.fillStyle = '#0d0e15'; g.fillRect(q.x - 1, q.y, 2, q.height); g.fillRect(x1 - 1, q.y, 2, q.height); g.fillRect(q.x, y1 - 1, q.width, 2); continue; }
    if (!thin) { const rock = q.width > 300; tiles(g, rock ? 'rock' : 'face', v, q.x, q.y + (rock ? 8 : 0), x1, y1, q.x + (rock ? 0 : 3), q.y + (rock ? 6 : 12)); if (shade) g.drawImage(shade, q.x, q.y + 22, q.width, 22); }
    const high = Math.min(24, q.height), n = q.height <= 14 ? 'slat' : 'slab', p = STONES.part(n);
    if (p && !(q.height > 100 && q.y + 24 < T.top + 1 && q.width < 80)) { const k = p.c.width / p.w, a = Math.max(q.x, v.x - 2), b = Math.min(x1, v.x + v.w + 2); for (let x = q.x + Math.floor((a - q.x) / p.w) * p.w; x < b; x += p.w) { const u0 = Math.max(x, a), u1 = Math.min(x + p.w, b); g.drawImage(p.c, (u0 - x) * k, 0, (u1 - u0) * k, high * k, u0, q.y, u1 - u0 + 0.5, high); } }
    g.fillStyle = '#0d0e15'; g.fillRect(q.x - 1, q.y + 1, 2, q.height - 1); g.fillRect(x1 - 1, q.y + 1, 2, q.height - 1); g.fillRect(q.x, q.y - 1.2, q.width, 1.6); if (thin || q.y + q.height < T.foot - 4) g.fillRect(q.x, y1 - 1, q.width, 2);
  }
}
/** what Pell has mended or left: a sewn crack, a patch, a spool on a nail; where nothing else is. Found once */
export interface Mend { n: Thing; x: number; y: number; flip: boolean }
export function mends(T: TowerIn, floors: readonly Rect[], keep: ReadonlyArray<{ x: number; y: number }>): Mend[] {
  const out: Mend[] = [], kinds: readonly Thing[] = ['mended', 'spool', 'patch', 'mended', 'patch', 'spool'], free = (x: number, y: number) => keep.every((k) => Math.abs(k.x - x) > 78 || Math.abs(k.y - y) > 96) && floors.every((q) => x + 54 < q.x || x - 54 > q.x + q.width || y + 42 < q.y || y - 48 > q.y + q.height);
  for (let i = 0, y = T.foot - 330; y > T.top + 70; i++, y -= 236) for (const [dx, dy] of [[0.5, 0], [0.24, 30], [0.76, -30], [0.36, 70], [0.64, 70], [0.5, 110], [0.24, 130], [0.76, 130]] as const) {
    const x = T.x0 + (T.x1 - T.x0) * (((dx + (i % 3) * 0.13) % 0.74) + 0.13), yy = y + dy; if (!free(x, yy)) continue; out.push({ n: kinds[i % kinds.length], x, y: yy, flip: i % 4 > 1 }); break;
  }
  return out;
}
/** a vine he climbs, from `top` to `bottom`: green, the one green thing in there */
const LEAF = ['green_A01_3', 'green_A02_3'] as const;
export function paintVine(g: G, v: View, x: number, top: number, bottom: number, /** how much the wind moves its leaves at this height, now */ sways: (y: number) => number = () => 0): void {
  if (x < v.x - 40 || x > v.x + v.w + 40 || top > v.y + v.h + 20 || bottom < v.y - 20) return; const p = THINGS.part('vine'); if (!p) return; const k = p.c.height / p.h, a = Math.max(top, v.y - 4), b = Math.min(bottom, v.y + v.h + 4);
  for (let y = top + Math.floor((a - top) / p.h) * p.h; y < b; y += p.h) { const u0 = Math.max(y, a), u1 = Math.min(y + p.h, b); g.drawImage(p.c, 0, (u0 - y) * k, p.c.width, (u1 - u0) * k, x + p.x, u0, p.w, u1 - u0 + 0.5); }
  for (let y = top + 12, i = 0; y < bottom - 8; y += 25, i++) { if (y < v.y - 30 || y > v.y + v.h + 30) continue; const s = i % 2 ? 1 : -1; drawLeafPiece(g, LEAF[i % 2], x + s * 12, y, 25 - (i % 3) * 2, 0, { rot: -s * (0.7 + (i % 3) * 0.12) + sways(y) }); }
}
/** light on stone: added, so that the blocks are seen in it */
export function onStone(g: G, make: () => void): void { const was = g.globalCompositeOperation; g.globalCompositeOperation = 'lighter'; make(); g.globalCompositeOperation = was; }
/** the bars of a gate, `h` of them under the stone they go up into */
export function paintGate(g: G, x: number, top: number, h: number): void { const p = THINGS.part('gate'); if (!p || h < 2) return; const k = p.c.height / p.h, H = Math.min(h, 324); g.drawImage(p.c, 0, p.c.height - (H + 4) * k, p.c.width, (H + 4) * k, x + p.x, top + h - H, p.w, H + 4); }
/** a rail from x0 to x1, a stop at either end */
export function paintRail(g: G, x0: number, x1: number, y: number): void { const p = THINGS.part('rail'); if (!p) return; const k = p.c.width / p.w; for (let x = x0; x < x1; x += p.w) { const w = Math.min(p.w, x1 - x); g.drawImage(p.c, 0, 0, w * k, p.c.height, x, y + p.y, w + 0.5, p.h); } for (const x of [x0, x1]) THINGS.put(g, 'stop', x, y); }
/** the plank of a seesaw between its two ends */
export function paintPlank(g: G, a: { x: number; y: number }, b: { x: number; y: number }): void { g.save(); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2 + 7); g.rotate(Math.atan2(b.y - a.y, b.x - a.x)); g.scale(Math.hypot(b.x - a.x, b.y - a.y) / 186, 1); THINGS.put(g, 'plank', 0, 0); g.restore(); THINGS.put(g, 'seat', a.x, a.y); THINGS.put(g, 'seat', b.x, b.y); }
/** a flame on its wick, `h` high */
export function paintFlame(g: G, x: number, y: number, h: number, t: number): void { g.save(); g.translate(x, y); g.scale(Math.min(1, 0.55 + h / 50) * (1 + 0.05 * Math.sin(t * 19)), h / 28); g.transform(1, 0, 0.09 * Math.sin(t * 7.3), 1, 0, 0); THINGS.put(g, 'flame', 0, 0); g.restore(); }
/** the stitches of his way, each laid once on a picture of their own */
export class Sewing {
  private c: HTMLCanvasElement | null = null; private n = 0; private last: { x: number; y: number } | null = null; private over = 0; private way: { x: number; y: number } | null = null;
  /** `ink`: another color than the picture's own green, and how big a stitch is */
  constructor(private readonly w: number, private readonly h: number, private readonly ink?: { color: string; size: number }) {}
  private dyed: HTMLCanvasElement | null = null;
  /** one stitch, lying along x, its middle at 0, 0 */
  private stitch(k: G): void {
    if (!this.ink) { THINGS.put(k, 'stitch', 0, 0); return; }
    if (!this.dyed) { const c = document.createElement('canvas'), d = c.getContext('2d'); c.width = 64; c.height = 32; if (!d) return; const lay = () => { d.save(); d.translate(32, 16); d.scale(4, 4); THINGS.put(d, 'stitch', 0, 0); d.restore(); }; lay(); d.globalCompositeOperation = 'color'; d.fillStyle = this.ink.color; d.fillRect(0, 0, 64, 32); d.globalCompositeOperation = 'destination-in'; lay(); this.dyed = c; }
    k.drawImage(this.dyed, -8 * this.ink.size, -4 * this.ink.size, 16 * this.ink.size, 8 * this.ink.size);
  }
  /** as far as `n` of them */
  draw(g: G, x: number, y: number, q: ReadonlyArray<{ x: number; y: number; under?: boolean }>, n: number, at: (i: number) => { x: number; y: number }): void {
    if (!this.c) { this.c = document.createElement('canvas'); this.c.width = this.w * 2; this.c.height = this.h * 2; } const k = this.c.getContext('2d'); if (!k) return; if (n < this.n) { k.clearRect(0, 0, this.c.width, this.c.height); this.n = 0; this.last = this.way = null; }
    k.save(); k.scale(2, 2);
    for (; this.n < n; this.n++) {
      const a = at(this.n), p = { x: a.x - x, y: a.y - y }; if (q[this.n].under || !this.last) { this.last = p; this.over = 0; this.way = null; continue; }
      const long = 8.4 * (this.ink?.size ?? 1), v = this.way, D = Math.hypot(p.x - this.last.x, p.y - this.last.y) || 1, to = { x: (p.x - this.last.x) / D, y: (p.y - this.last.y) / D };
      // (at a sharp corner, a beak's tip, a feather's: the stitch he was in ends in the corner, and the next one begins there)
      if (v && v.x * to.x + v.y * to.y < 0.1) { if (this.over > long * 0.4) { k.save(); k.translate(this.last.x - (v.x * long) / 2, this.last.y - (v.y * long) / 2); k.rotate(Math.atan2(v.y, v.x)); this.stitch(k); k.restore(); } this.over = 0; }
      this.way = to; let l = this.last, d = Math.hypot(p.x - l.x, p.y - l.y); while (d + this.over >= long) { const u = (long - this.over) / (d || 1), e = { x: l.x + (p.x - l.x) * u, y: l.y + (p.y - l.y) * u }; k.save(); k.translate((l.x + e.x) / 2, (l.y + e.y) / 2); k.rotate(Math.atan2(p.y - l.y, p.x - l.x) + 0.1 * Math.sin(this.n * 2.3)); this.stitch(k); k.restore(); l = e; d = Math.hypot(p.x - l.x, p.y - l.y); this.over = 0; }
      this.over += d; this.last = p;
    }
    k.restore(); g.drawImage(this.c, x, y, this.w, this.h);
  }
}
