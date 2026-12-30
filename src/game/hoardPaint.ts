/**
 * hoardPaint: 9-9, THE DRAKE'S HOARD, IN PAINT (ART-W6, 12-29; reference/art/w9-hoard: things.py, room.py, pack.py). Somebody keeps everything, and mends it: the lid, the stick and the sock (known by their shape alone), the dust
 * their places are pressed into, gates of iron, the coal, loose boards, a rope, a pipe; and the last room's chairs, table, glass, door. twoHandsPiece.ts and visitPiece.ts ask here first; on the gray page, and till the sheet is in,
 * they draw their plain ones.
 */
import { trackAtlas } from './atlasLoader.ts';
import { HOARD_DOTS, HOARD_PAINT } from './hoardPaintData.ts';
import { inW9 } from './w9Paint.ts';
import type { ThingKind } from './twoHands.ts';

type G = CanvasRenderingContext2D;
type Name = keyof typeof HOARD_PAINT;
let im: HTMLImageElement | null = null, here = false;
function load(): boolean { if (!im && typeof Image !== 'undefined') { const i = (im = new Image()); trackAtlas(i, new URL('../assets/w9/w9-hoard.webp', import.meta.url).href, () => { here = true; }, () => { im = null; }, () => { im = null; here = false; }); } return here; }
/** the stage is painted, and the sheet is in */
export const hoardPainted = (): boolean => inW9('ground') && load();
function stamp(g: G, n: Name, x: number, y: number, kx = 1, ky = kx): void { const [sx, sy, sw, sh, ax, ay] = HOARD_PAINT[n]; g.drawImage(im!, sx, sy, sw, sh, x - ax * kx, y - ay * ky, (sw / HOARD_DOTS) * kx, (sh / HOARD_DOTS) * ky); }
/** a thing, standing on (0, 0); `place`: only its shape, pressed into the dust */
export const paintThing = (g: G, kind: ThingKind, place: boolean): void => stamp(g, (place ? `${kind}-hole` : kind) as Name, 0, 0);
/** the slab its place is in, its foot's middle at x, y; `coal`: a hole goes in there, and it is hot */
export const paintSlab = (g: G, x: number, y: number, coal: boolean): void => stamp(g, coal ? 'slab-coal' : 'slab', x, y);
/** a cord from a place to its door: dark, and lit while the door is open */
export function paintCord(g: G, pts: ReadonlyArray<readonly [number, number]>, lit: boolean): void { g.lineCap = g.lineJoin = 'round'; for (const [c, w] of (lit ? [['rgba(255,190,96,0.35)', 10], ['#1a141c', 6], ['#ffdf9c', 3]] : [['#1a141c', 6], ['#8b6848', 3]]) as Array<[string, number]>) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); } }
/** a gate: what is still down of it, from `top`, `h` high; the rest has gone up into the wall */
export function paintBars(g: G, x: number, top: number, h: number): void { const [sx, sy, sw, sh, ax, ay] = HOARD_PAINT.bars, dv = Math.min(sh, h * HOARD_DOTS); g.drawImage(im!, sx, sy + ((ay * HOARD_DOTS) | 0) - dv, sw, dv, x - ax, top + h - dv / HOARD_DOTS, sw / HOARD_DOTS, dv / HOARD_DOTS); }
export const paintHooks = (g: G, x: number, y: number): void => stamp(g, 'hooks', x, y);
export const paintCoal = (g: G, r: number): void => stamp(g, 'coal', 0, 0, r / 15);
/** the light under loose boards; and board `i`, `w` wide, its middle at 0, 0 */
export function paintUnder(g: G, x0: number, x1: number, y: number): void { g.fillStyle = '#1a1218'; g.fillRect(x0, y - 1, x1 - x0, 17); g.fillStyle = 'rgba(255,172,84,0.42)'; g.fillRect(x0, y + 1, x1 - x0, 12); g.fillStyle = 'rgba(255,224,150,0.85)'; g.fillRect(x0, y + 4, x1 - x0, 6); }
export const paintPlank = (g: G, i: number, w: number): void => stamp(g, (['plank0', 'plank1', 'plank2'] as const)[i % 3], 0, 0, (w - 3) / 30, 1);
/** a rope from `top` down to `y`, a knot every 34; `roll`: the rest of it, still rolled up, at its end */
export function paintRope(g: G, x: number, top: number, y: number, roll: number | null): void {
  const [sx, sy, sw, sh, ax] = HOARD_PAINT.rope, one = sh / HOARD_DOTS; for (let q = top; q < y - 0.5; q += one) { const d = Math.min(one, y - q); g.drawImage(im!, sx, sy, sw, d * HOARD_DOTS, x - ax, q, sw / HOARD_DOTS, d + 0.3); }
  if (roll !== null) stamp(g, 'roll', x, roll);
}
/** a pipe from x0 to x1, its top at `top`, on the floor at `floor`; broken open along its side: there one sees what lies in it. (A wall with a slit under it, 230 high, has only the slit's own piece) */
export function paintPipe(g: G, x0: number, x1: number, top: number, floor: number, v0: number, v1: number): void {
  const [sx, sy, sw, sh, , ay] = HOARD_PAINT.pipe, wall = floor - top > 120, n = Math.max(1, Math.round((x1 - x0) / 60)), w = (x1 - x0) / n, k = (wall ? 84 : floor - top) / 84, cut = wall ? ay + 40 : 0, d = sh / HOARD_DOTS - cut;
  for (let i = 0; i < n; i++) { const x = x0 + i * w; if (x < v1 && x + w > v0) g.drawImage(im!, sx, sy + cut * HOARD_DOTS, sw, d * HOARD_DOTS, x, floor - 84 * k - ay * k + cut * k, w + 0.4, d * k); }
  const c = wall ? 46 / 90 : k; for (const x of [x0 + 6, x1 - 6]) stamp(g, 'cap', x, floor - 84 * c, 1, c);
}
/** what the house is built of (hoardHarness.ts hoardPaintLayout: `kit` blocks, this draws them): a thin floor is boards, a narrow wall an upright beam */
export function paintHouse(g: G, v: { x: number; y: number; w: number; h: number }, blocks: ReadonlyArray<{ x: number; y: number; width: number; height: number; art?: string; broken?: boolean }>): void {
  const run = (n: 'beam' | 'post', q: { x: number; y: number }, long: number) => { const [sx, sy, sw, sh, ax, ay] = HOARD_PAINT[n], up = n === 'post', k = long / Math.max(1, Math.round(long / 60)) / 60; for (let d = 0; d < long - 1; d += 60 * k) g.drawImage(im!, sx, sy, sw, sh, up ? q.x - ax : q.x + d, up ? q.y + d : q.y - ay, (sw / HOARD_DOTS) * (up ? 1 : k) + (up ? 0 : 0.4), (sh / HOARD_DOTS) * (up ? k : 1) + (up ? 0.4 : 0)); };
  for (const q of blocks) {
    if (q.art !== 'kit' || q.broken || (q.width > 30 && q.height > 40) || q.x > v.x + v.w + 30 || q.x + q.width < v.x - 30 || q.y > v.y + v.h + 30 || q.y + q.height < v.y - 30) continue;
    if (q.width <= 30) { const x = q.x + q.width / 2; if (!blocks.some((b) => b !== q && b.x <= x && b.x + b.width >= x && b.y < q.y && b.y + b.height > q.y - 40)) for (let y = q.y - 32, [sx, sy, sw, sh, ax] = HOARD_PAINT.chain; y > Math.max(q.y - 1300, v.y - 40); y -= 32) g.drawImage(im!, sx, sy, sw, sh, x - ax, y, sw / HOARD_DOTS, sh / HOARD_DOTS + 0.3); /* (nothing holds it from above: it hangs on a chain) */ run('post', { x, y: q.y }, q.height); stamp(g, 'band', x, q.y + 7); stamp(g, 'band', x, q.y + q.height - 7); }
    else { run('beam', q, q.width); stamp(g, 'shoe', q.x + 5, q.y); g.save(); g.translate(q.x + q.width - 5, q.y); g.scale(-1, 1); stamp(g, 'shoe', 0, 0); g.restore(); }
  }
}
/** he is in the sock: its foot's middle at 0, 0 */
export const paintWorn = (g: G): void => stamp(g, 'worn', 0, 1, 1.06);
/** two eyes over a rim: `u` how far they have come up, `dx`, `dy`: where they look */
export function paintEyes99(g: G, x: number, y: number, u: number, shut: boolean, dx: number, dy: number): void {
  for (const q of [-5.6, 5.4]) { g.fillStyle = '#1a141c'; g.beginPath(); g.ellipse(x + q, y, 5.7 * u, (shut ? 1.5 : 6.4) * u, 0, 0, 7); g.fill(); if (shut) continue; g.fillStyle = '#fff3d6'; g.beginPath(); g.ellipse(x + q, y, 4.3 * u, 5 * u, 0, 0, 7); g.fill(); g.fillStyle = '#2a1c1e'; g.beginPath(); g.arc(x + q + dx, y + dy, 2.3 * u, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + q + dx - 0.8, y + dy - 0.9, 0.8 * u, 0, 7); g.fill(); }
}
/** the last room: a thing of it, its foot's middle at x, y, `way` it looks */
export function paintRoom99(g: G, n: 'chair' | 'big' | 'table' | 'relic' | 'sign' | 'page' | 'held' | 'lamp', x: number, y: number, way: 1 | -1 = 1): void { g.save(); g.translate(x, y); g.scale(way, 1); stamp(g, n, 0, 0); g.restore(); }
/** the door with no lock, seen from its edge; `u`: how far it stands open */
export const paintDoor99 = (g: G, x: number, y: number, h: number, u: number): void => stamp(g, 'door', x, y, 1 - 0.62 * u, h / 178);

// --- the wall behind it all (layer 'wall': behind doors, flags and floors)
/** a picture made once: `w` by `h` px, `at` its alpha and color there */
function made(w: number, h: number, at: (u: number, v: number) => readonly [number, number, number, number]): HTMLCanvasElement { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!, d = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = at((x + 0.5) / w, (y + 0.5) / h), i = (y * w + x) * 4; d.data[i] = q[0]; d.data[i + 1] = q[1]; d.data[i + 2] = q[2]; d.data[i + 3] = q[3] * 255; } g.putImageData(d, 0, 0); return c; }
const soft = (v: number) => { const u = Math.max(0, Math.min(1, v)); return u * u * (3 - 2 * u); };
/** every room has its own dusk, in turn; the last one is the darkest, so that its one lamp is seen. From one to the next in five steps */
const DUSK = [null, 'rgba(18,52,74,0.34)', 'rgba(132,74,14,0.20)', 'rgba(34,10,62,0.36)', 'rgba(92,78,6,0.34)', 'rgba(62,14,34,0.32)', 'rgba(14,10,34,0.46)'] as const, STEP = 22;
export function paintDusk(g: G, v: { x: number; y: number; w: number; h: number }, from: readonly number[]): void {
  const a = g.globalAlpha, bit = (x0: number, x1: number, k: number) => { const l = Math.max(v.x, x0), r = Math.min(v.x + v.w, x1); if (r > l) { g.globalAlpha = a * k; g.fillRect(l, v.y, r - l, v.h); } };
  for (let i = 0; i < from.length; i++) {
    const c = DUSK[i % DUSK.length], x0 = i ? from[i] : -1e6, x1 = from[i + 1] ?? 1e6; if (!c || x1 + 60 < v.x || x0 - 60 > v.x + v.w) continue; g.fillStyle = c;
    bit(x0 + 2.5 * STEP, x1 - 2.5 * STEP, 1); for (let k = 0; k < 5; k++) { bit(x0 + (k - 2.5) * STEP, x0 + (k - 1.5) * STEP, (k + 0.5) / 5); bit(x1 + (k - 2.5) * STEP, x1 + (k - 1.5) * STEP, 1 - (k + 0.5) / 5); }
  }
  g.globalAlpha = a;
}
let warm: HTMLCanvasElement | null = null, cone: HTMLCanvasElement | null = null, dawn: HTMLCanvasElement | null = null, spill: HTMLCanvasElement | null = null;
/** over a hot floor the wall glows: it is the only warning there is, and the lightest thing in the picture */
export function paintHotWall(g: G, x0: number, x1: number, y: number): void {
  warm ??= made(64, 64, (u, v) => [255, 150 + 50 * v, 70 + 50 * v, 0.62 * v ** 1.9 * soft(u * 1.02)]); const w = Math.min(90, (x1 - x0) / 2), tall = 150, top = y - tall;
  g.drawImage(warm, 63, 0, 1, 64, x0 + w - 0.3, top, x1 - x0 - 2 * w + 0.6, tall + 4); g.drawImage(warm, x0, top, w, tall + 4); g.save(); g.translate(x1, 0); g.scale(-1, 1); g.drawImage(warm, 0, top, w, tall + 4); g.restore();
}
/** and its plates: over them, as they are drawn */
export function paintHotTop(g: G, x0: number, x1: number, y: number, t: number): void { const a = g.globalAlpha; g.globalAlpha = a * (0.34 + 0.07 * Math.sin(t * 2.2)); g.fillStyle = '#ffe3a2'; g.fillRect(x0 + 5, y - 6, x1 - x0 - 10, 7); g.globalAlpha = a; }
/** what tells of him, at the wall */
export function paintHis(g: G, n: 'bed' | 'cooled' | 'drawing', x: number, y: number): void { stamp(g, n, x, y); }
/** the beam that chain hangs from: from one wall of the room to the other, high over everybody (nothing hangs in the air) */
export const BEAM_UP = 284;
export function paintRoomBeam(g: G, x0: number, x1: number, floor: number, v0: number, v1: number): void {
  const [sx, sy, sw, sh, ax, ay] = HOARD_PAINT.post, y = floor - BEAM_UP, n = Math.max(1, Math.round((x1 - x0) / 60)), w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) { const x = x0 + i * w; if (x > v1 || x + w < v0) continue; g.save(); g.translate(x, y); g.rotate(-Math.PI / 2); g.scale(1, w / 60); g.drawImage(im!, sx, sy, sw, sh, -ax, -ay, sw / HOARD_DOTS, sh / HOARD_DOTS); g.restore(); }
  g.fillStyle = 'rgba(16,10,30,0.42)'; g.fillRect(Math.max(x0, v0), y - 13, Math.min(x1, v1) - Math.max(x0, v0), 26);
}
/** a lamp on its chain, and its light down to the floor: for the small new chair, not for the large one. The chain goes round the beam */
export function paintLampLight(g: G, x: number, floor: number, top: number): void {
  cone ??= made(96, 128, (u, v) => { const w = 0.10 + 0.40 * v, d = Math.abs(u - 0.5) / w; return [255, 214, 142, 0.52 * soft(1.25 - d * 1.1) * (0.35 + 0.65 * v) * soft(v * 5) * soft((1 - v) * 9)]; });
  g.drawImage(cone, x - 130, floor - 206, 260, 216); const [sx, sy, sw, sh, ax] = HOARD_PAINT.chain, d = sh / HOARD_DOTS; const over = floor - BEAM_UP; for (let y = floor - 246 - d; y > Math.max(top - d, over - 14); y -= d) g.drawImage(im!, sx, sy, sw, sh, x - ax, y, sw / HOARD_DOTS, d + 0.3); if (over > top - 20) stamp(g, 'band', x, over, 1, 1.9); stamp(g, 'lamp', x, floor - 246);
}
/** beyond the door it is morning, and there it stands, from here to the right edge of the picture */
export function paintOutside(g: G, x: number, floor: number, v: { x: number; y: number; w: number; h: number }): void {
  const r = v.x + v.w; if (r < x) return; dawn ??= made(4, 256, (_u, q) => { const C = [[92, 86, 140], [170, 116, 150], [240, 160, 138], [255, 212, 150], [255, 236, 186]], p = Math.min(3.999, q * 4), i = p | 0, f = p - i; return [0, 1, 2].map((k) => C[i][k] + (C[i + 1][k] - C[i][k]) * f).concat(1) as unknown as [number, number, number, number]; });
  g.drawImage(dawn, x, floor - 620, r - x, 624); if (v.y < floor - 620) { g.fillStyle = 'rgb(92,86,140)'; g.fillRect(x, v.y, r - x, floor - 619.5 - v.y); }
  g.save(); g.beginPath(); g.rect(x, v.y, r - x, v.h); g.clip(); stamp(g, 'mount', x + 205, floor + 2, 1.95); g.fillStyle = '#4a3450'; g.fillRect(x, floor, r - x, v.y + v.h - floor); g.restore();
}
/** the house's outer side, till the door is open: nobody sees what is behind it */
export function paintOuter(g: G, x: number, floor: number, v: { x: number; y: number; w: number; h: number }, /** and under the floor's end too */ under = false): void { const [sx, sy, sw, sh] = HOARD_PAINT.outer, r = v.x + v.w; for (let a = x; a < r; a += 120) for (let y = floor - 120 + (under ? 480 : 0); y > v.y - 120; y -= 120) if (a + 120 > v.x && y < v.y + v.h) g.drawImage(im!, sx, sy, sw, sh, a, y, 120.4, 120.4); }
/** and the morning that comes in with him through the open door, over the floor inside */
export function paintSpill(g: G, x: number, floor: number, h: number, u: number): void { if (u <= 0) return; spill ??= made(64, 64, (a, b) => [255, 226, 164, 0.62 * soft(a) * soft(1.1 - Math.abs(b - 0.62 - 0.1 * (1 - a)) * 2.4)]); const a = g.globalAlpha; g.globalAlpha = a * u; g.drawImage(spill, x - 230, floor - h - 10, 230, h + 14); g.globalAlpha = a; }
