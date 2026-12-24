/**
 * houseStone — 7-4's HOUSE: the great stone house he rolls down through on two heads, storey under storey, and the broken edge he climbs out by (ART-W6; house.webp; how it is made:
 * reference/art/w7-house/ on t-art-w6). It lies behind everything the level draws. `houseOf` reads the storeys off the level's own floors and walls (Platform art 'kit'), so that what is drawn and what is
 * stood on are one truth. Great windows with the rain outside in the upper half; from the first landing on it is under the ground, and darker storey by storey. Stamps out of small canvases, cut once at load.
 */
import { trackAtlas } from './atlasLoader.ts';
import type { Platform } from './types.ts';
import AT from '../assets/w7/house.json' with { type: 'json' };

type G = CanvasRenderingContext2D;
type Part = keyof typeof AT;
export const HOUSE_URL = new URL('../assets/w7/house.webp', import.meta.url).href;
export const HOUSE_PARTS = AT as unknown as Record<string, readonly number[]>;
/** the two great walls are kept so many times side by side: a third of the stamps */
const WIDE = 3;
const cuts = new Map<string, HTMLCanvasElement>();
let im: HTMLImageElement | null = null, there = false;
export function loadHouse(): boolean {
  if (im || typeof Image === 'undefined') return there;
  const img = (im = new Image());
  trackAtlas(img, HOUSE_URL, () => {
    for (const n of Object.keys(HOUSE_PARTS)) { const p = HOUSE_PARTS[n], k = n === 'wall' || n === 'back' ? WIDE : 1, c = document.createElement('canvas'), q = c.getContext('2d'); c.width = p[2] * k; c.height = p[3]; for (let i = 0; i < k; i++) q?.drawImage(img, p[0], p[1], p[2], p[3], i * p[2], 0, p[2], p[3]); cuts.set(n, c); }
    there = true;
  }, () => { im = null; }, () => { im = null; there = false; cuts.clear(); });
  return there;
}
const put = (g: G, n: Part, x: number, y: number, kx = 1, ky = 1) => { const c = cuts.get(n), p = HOUSE_PARTS[n]; if (c) g.drawImage(c, x + p[4] * kx, y + p[5] * ky, p[6] * kx, p[7] * ky); };
/** a stone picture that runs on into itself, over x0..x1, y0..y1, a corner of it at (ox, oy) */
function lay(g: G, n: 'wall' | 'back', x0: number, x1: number, y0: number, y1: number, ox: number, oy: number) {
  const c = cuts.get(n), W = 240 * WIDE, H = 345; if (!c || x1 <= x0 || y1 <= y0) return;
  for (let y = oy + Math.floor((y0 - oy) / H) * H; y < y1; y += H) for (let x = ox + Math.floor((x0 - ox) / W) * W; x < x1; x += W) {
    const a = Math.max(x0, x), b = Math.min(x1, x + W), u = Math.max(y0, y), v = Math.min(y1, y + H);
    if (b - a > 0.01 && v - u > 0.01) g.drawImage(c, (a - x) * 2, (u - y) * 2, (b - a) * 2, (v - u) * 2, a, u, b - a + (b < x1 ? 1 : 0), v - u + (v < y1 ? 1 : 0));
  }
}
/** a floor's stones, their walking line at y; `free`: the ends nothing was built on */
export function houseFloor(g: G, a: number, b: number, y: number, free: readonly [boolean, boolean]) {
  const c = cuts.get('beam'), p = HOUSE_PARTS.beam, l = free[0] ? 26 : 0, r = free[1] ? 26 : 0; if (!c) return;
  for (let x = a + l; x < b - r; x += 240) { const w = Math.min(240, b - r - x); g.drawImage(c, 0, 0, w * 2, c.height, x, y + p[5], w + (x + w < b - r ? 1 : 0), p[7]); }
  if (l) put(g, 'beamL', a, y); if (r) put(g, 'beamR', b, y);
}
/** a wall's stones where they end at a room; d: the side the ROOM is on (1: to the right of x) */
function edge(g: G, x: number, d: 1 | -1, y0: number, y1: number, oy: number) {
  const c = cuts.get('side'), p = HOUSE_PARTS.side; if (!c || y1 <= y0) return;
  g.save(); g.translate(x, 0); g.scale(-d, 1);
  for (let y = oy + Math.floor((y0 - oy) / 345) * 345; y < y1; y += 345) { const u = Math.max(y0, y), v = Math.min(y1, y + 345); g.drawImage(c, 0, (u - y) * 2, c.width, (v - u) * 2, p[4], u, p[6], v - u + (v < y1 ? 1 : 0)); }
  g.restore();
}

/** where the house ends: its left and right outer faces, the top of its first storey, and the edge he climbs out by (its left end, its height; it runs out through the right face to the door) */
export interface HouseRow { left: number; right: number; top: number; /** how thick its walls are laid: by that they are known */ wall: number; lip: { x: number; y: number }; /** the chute's mouth in its first wall: where he comes out of his slide */ mouth?: { x: number; y: number } }
export interface House extends HouseRow { /** storey by storey: from wall to wall, ceiling to floor; the last is the hall at the bottom */ rooms: Array<{ x0: number; x1: number; y0: number; y1: number; /** its windows: their middles (px), clear of its lamps and of the way up */ windows: number[] }>; floors: Array<{ x0: number; x1: number; y: number; free: [boolean, boolean] }>; thick: number }
export function houseOf(row: HouseRow, path: ReadonlyArray<{ x: number; y: number; way: 1 | -1 }>, end: { x: number; y: number }, platforms: readonly Platform[]): House {
  const mine = platforms.filter((p) => p.art === 'kit' && p.type === 'solid' && !p.broken && (p.width === row.wall || p.height === 26 || p.y === row.lip.y || p.y === end.y) && p.x + p.width > row.left && p.x < row.right + 900), walls = mine.filter((p) => p.width === row.wall), flat = mine.filter((p) => p.width !== row.wall), thick = 26;
  const rooms = [...path, end].map((f, k) => {
    const y = f.y - 170, by = walls.filter((w) => w.y <= y && w.y + w.height >= y);
    return { x0: Math.max(row.left, ...by.filter((w) => w.x < f.x).map((w) => w.x + row.wall)), x1: Math.min(row.right, ...by.filter((w) => w.x > f.x).map((w) => w.x)), y0: k ? path[k - 1].y + thick : row.top, y1: f.y, windows: k >= WINDOWS || k % 3 === 2 ? [] : (k % 3 ? [-60, 420] : [-60]).map((d) => f.x + d * path[k].way).sort((p, q) => p - q) };
  });
  const floors = flat.map((p) => ({ x0: p.x, x1: p.x + p.width, y: p.y, free: [-1, 1].map((d) => { const x = d < 0 ? p.x - 4 : p.x + p.width + 4; return !walls.some((w) => w.x <= x && w.x + row.wall >= x && w.y <= p.y + 8 && w.y + w.height >= p.y); }) as [boolean, boolean] }));
  return { ...row, rooms, floors, thick };
}
/** how dark a storey is (0..1): none by the windows, more and more under the ground; the hall at the bottom has the light of the edge */
const gloom = (k: number, n: number) => (k === n - 1 ? 0.16 : k < 12 ? 0.014 * k : 0.2 + 0.035 * (k - 12));
const WINDOWS = 12;
/** so far over the hall at the bottom its right face begins (px) */
const OUT = 480;
/** and so far down its left one goes: under that nobody is outside of it (px) */
const FACE = 1400;

/** the house, in the world's px; `see`: what of the world is in the picture (left, right, top, foot) */
export function drawHouse(g: G, h: House, [a, b, u, v]: readonly number[]): boolean {
  if (!loadHouse()) return false;
  const n = h.rooms.length, last = h.rooms[n - 1], oy = h.rooms[0].y1 - 319, A = u > h.top + FACE ? a : Math.max(a, h.left), B = Math.min(b, u < last.y0 - OUT ? h.right + 3000 : h.right), deep = last.y1 + 420, was = g.globalAlpha;
  if ((b < h.left - 40 && u < h.top + FACE) || a > h.right + 3000 || v < h.top - 120) return true;
  // (its right face is seen only down by the door: over that it goes on)
  const mass = (x0: number, x1: number, y0: number, y1: number) => { const cut = last.y0 - OUT, x = Math.max(A, x0), y = Math.max(u, y0), z = Math.min(v, y1); const w = Math.min(B, h.right, x1); if (w === Math.min(B, x1)) { lay(g, 'wall', x, w, y, z, 0, oy); return; } lay(g, 'wall', x, Math.min(B, x1), y, Math.min(z, cut), 0, oy); lay(g, 'wall', x, w, Math.max(y, cut), z, 0, oy); };
  const inside = (x0: number, x1: number, y0: number, y1: number, ox: number, dark: number, o = oy) => {
    const p = Math.max(A, x0), q = Math.min(B, x1), s = Math.max(u, y0), t = Math.min(v, y1); if (q <= p || t <= s) return;
    lay(g, 'back', p, q, s, t, ox, o); if (dark > 0.01) { g.globalAlpha = was * dark; g.fillStyle = '#080b0d'; g.fillRect(p, s, q - p, t - s); g.globalAlpha = was; }
  };
  const dim = (x: number, d: 1 | -1, y0: number, y1: number) => { const p = Math.max(u, y0), q = Math.min(v, y1), far = d < 0 ? x - A : (y0 < last.y0 - OUT ? B : y0 >= h.lip.y ? b : Math.min(B, h.right)) - x; if (q <= p || far < 80) return; g.save(); g.globalAlpha = was * 0.5; g.translate(x + d * 70, 0); g.scale(-d, 1); put(g, 'fade', -420, p, 420 / 160, (q - p) / 8); if (far > 490) { g.fillStyle = '#0a0d0f'; g.fillRect(70 - far, p, far - 490 + 0.5, q - p); } g.restore(); };
  const below: Array<() => void> = [];
  h.rooms.forEach((r, k) => {
    if (r.y1 + h.thick < u || r.y0 > v) return;
    const next = h.rooms[k + 1], bottom = k === n - 1, out = bottom ? h.lip.y : r.y1, dark = gloom(k, n), at = r.windows.map((x) => x - 120), ox = at[0] ?? (r.x0 + r.x1) / 2;
    // (down past the slab under it where the next storey does not reach further out: one piece)
    const low = (d: 0 | 1) => (next && (d ? next.x1 >= r.x1 : next.x0 <= r.x0) ? h.thick : 0);
    mass(-1e9, r.x0, r.y0, r.y1 + low(0)); mass(r.x1, 1e9, bottom ? out : r.y0, r.y1 + low(1));
    if (bottom) {
      // (the way out: from the broken edge to the right, through the house's own face, into the rain; one more window there)
      const w = r.x1 + 54, y = out - 319; inside(r.x0, h.right, r.y0, y, w, 0, y); inside(r.x0, w, y, out, w, 0, y); inside(w + 240, h.right, y, out, w, 0, y); inside(r.x0, r.x1, out, r.y1, w, 0, y); put(g, 'arch', w, y); put(g, 'ray', w + 120, out);
      for (const d of [1, -1] as const) edge(g, h.right - 16, d, Math.max(u, r.y0), Math.min(v, out), oy);
      edge(g, r.x1, -1, out, r.y1, oy); edge(g, r.x0, 1, r.y0, r.y1, oy); for (const [y, z] of [[r.y0, r.y1], [r.y1, deep]] as const) dim(r.x0, -1, y, z);
      below.push(() => { for (const [y, z] of [[out + 60, r.y1], [r.y1, deep]] as const) dim(r.x1, 1, y, z); });
      return;
    }
    // (the rain is outside its windows, so the wall is laid round them)
    if (!at.length || k === 0) inside(r.x0, r.x1, r.y0, k === 0 ? r.y1 - 319 : r.y1, ox, dark);
    if (at.length || k === 0) {
      const y = r.y1 - 319; let x = r.x0;
      for (const w of at) { inside(x, w, y, r.y1, ox, dark); const c = cuts.get('arch'), p = Math.max(r.x0, w), q = Math.min(r.x1, w + 240); if (c) g.drawImage(c, (p - w) * 2, 0, (q - p) * 2, 638, p, y, q - p, 319); x = w + 240; }
      inside(x, r.x1, y, r.y1, ox, dark);
      for (const w of at) { g.globalAlpha = was * (1 - 0.04 * k); put(g, 'ray', w + 120, r.y1); g.globalAlpha = was; }
    }
    {
      // (between two storeys: open where the way goes down, stone to each side of it)
      const p = Math.max(r.x0, next.x0), q = Math.min(r.x1, next.x1); if (!low(0)) mass(-1e9, p, r.y1, r.y1 + h.thick); if (!low(1)) mass(q, 1e9, r.y1, r.y1 + h.thick); inside(p, q, r.y1, r.y1 + h.thick, ox, dark);
      edge(g, r.x1, -1, r.y0, r.y1, oy); dim(r.x1, 1, r.y0, r.y1 + h.thick);
    }
    edge(g, r.x0, 1, r.y0, r.y1, oy); dim(r.x0, -1, r.y0, r.y1 + h.thick);
  });
  if (h.mouth && u < h.mouth.y + 40 && a < h.mouth.x + 60) put(g, 'chute', h.mouth.x, h.mouth.y);
  // under it all, and the ground outside from its face to the door and past it
  if (v > last.y1) { mass(-1e9, 1e9, last.y1, deep); }
  if (b > h.right) lay(g, 'wall', Math.max(a, h.right), b, Math.max(u, h.lip.y), Math.min(v, deep), 0, oy);
  if (v > h.lip.y) { const p = Math.max(a, h.left), y = last.y1 + 60; if (v > y) { put(g, 'dark', p, y, (b - p) / 8, 1.2); if (v > y + 358) { g.fillStyle = '#0b0e10'; g.fillRect(p, y + 358, b - p, v - y - 358); } } }
  for (const f of below) f();
  // its outer faces and its broken top
  edge(g, h.left, -1, Math.max(u, h.top), Math.min(v, h.top + FACE), oy); edge(g, h.right, 1, Math.max(u, last.y0 - OUT), Math.min(v, h.lip.y), oy);
  if (u < h.top) for (let x = Math.floor(A / 240) * 240; x < B; x += 240) { const p = Math.max(h.left, x), q = Math.min(h.right, x + 240), c = cuts.get('roof'), o = HOUSE_PARTS.roof; if (c && q > p) g.drawImage(c, (p - x) * 2, 0, (q - p) * 2, c.height, p, h.top + o[5], q - p, o[7]); }
  for (const f of h.floors) if (f.y + 40 > u && f.y - 6 < v && f.x1 > a && f.x0 < b) {
    // (a deep one, over the hall: the edge, broken off to the left)
    if (f.y === h.lip.y) { lay(g, 'wall', Math.max(a, f.x0 + 6), Math.min(b, f.x1), f.y + 20, f.y + 60, 0, oy); edge(g, f.x0 + 4, -1, f.y + 20, f.y + 60, oy); }
    houseFloor(g, f.x0, f.x1, f.y, f.free);
  }
  return true;
}
/** the head that is out of the picture looks in through a round hole in the stone at its edge (its middle at (0, 0), its nose pointing to the side it is at); `head` draws it, inside the ring */
export function houseSpy(g: G, side: -1 | 1, head: () => void): boolean {
  if (!loadHouse()) return false;
  g.save(); g.scale(side, 1); put(g, 'spy', 0, 0); g.restore(); g.save(); g.beginPath(); g.arc(0, 0, 24, 0, 7); g.clip(); head(); g.restore(); return true;
}
/** the biggest box of a view that is solid house for certain: beside, over or under all of its windows, its chute's mouth and its outside that are in the view. null: the picture is not in, or no box worth
 *  a cut (a fifth of the view). The rain was painted in full behind stone, six pictures of it a frame */
export function houseHides(h: House, v: Box, ready = loadHouse()): Box | null {
  if (!ready) return null;
  const last = h.rooms[h.rooms.length - 1], far = 1e6, open: Box[] = [
    { x0: -far, x1: h.left + 24, y0: -far, y1: h.lip.y + 60 }, { x0: h.right - 24, x1: far, y0: -far, y1: h.lip.y + 60 }, { x0: -far, x1: far, y0: -far, y1: h.top + 60 },
    { x0: last.x1 + 54, x1: last.x1 + 294, y0: h.lip.y - 319, y1: h.lip.y }, ...(h.mouth ? [{ x0: h.left, x1: h.mouth.x + 60, y0: h.mouth.y - 200, y1: h.mouth.y + 200 }] : []),
    ...h.rooms.flatMap((r) => r.windows.map((x) => ({ x0: x - 120, x1: x + 120, y0: r.y1 - 319, y1: r.y1 }))),
  ].filter((q) => q.x0 < v.x1 && q.x1 > v.x0 && q.y0 < v.y1 && q.y1 > v.y0);
  // (the gaps between them, side to side and top to foot: a box runs through the whole view the other way)
  const gap = (a: number, b: number, cuts: Array<readonly [number, number]>): [number, number] => { let best: [number, number] = [a, a], at = a; for (const [p, q] of [...cuts].sort((m, n) => m[0] - n[0]).concat([[b, b]])) { if (Math.min(p, b) - at > best[1] - best[0]) best = [at, Math.min(p, b)]; at = Math.max(at, q); } return best; };
  const [x0, x1] = gap(v.x0, v.x1, open.map((q) => [q.x0, q.x1])), [y0, y1] = gap(v.y0, v.y1, open.map((q) => [q.y0, q.y1])), wide = (x1 - x0) / (v.x1 - v.x0), tall = (y1 - y0) / (v.y1 - v.y0);
  return Math.max(wide, tall) < 0.2 ? null : wide >= tall ? { x0, x1, y0: v.y0, y1: v.y1 } : { x0: v.x0, x1: v.x1, y0, y1 };
}
interface Box { x0: number; x1: number; y0: number; y1: number }
/** till the picture is in: its floors and walls plain */
export function drawHousePlain(g: G, platforms: readonly Platform[]) { g.fillStyle = '#70707a'; for (const p of platforms) if (p.art === 'kit' && p.type === 'solid' && !p.broken) g.fillRect(p.x, p.y, p.width, Math.min(p.height, 1500)); }
