/**
 * towerWalls — 7-8's TOWER ITSELF, painted (ENG-W6LEAF, 12-24; carved out of World 7's own stone: reference/art/w7-tower/tower.py and sky.py; the hour is SCOUT-W6's sunset): the evening he climbs in, the wall
 * between the two of them, warm on the one side and cold on the other, the dark behind the inside with its lamps, every floor at its true length, the ground, the last door. waysArt.ts says where; nothing
 * here is a floor or a wall by itself, and nothing moves one. Every function says whether it drew: false while the pictures are not in yet, and the plain shapes stand in.
 */
import { trackAtlas } from './atlasLoader.ts';
import { canvasLost } from './canvasLost.ts';
import AT from '../assets/w7/tower.json' with { type: 'json' };

type G = CanvasRenderingContext2D;
export interface Seen { x0: number; y0: number; x1: number; y1: number }
export const TOWER_URL = new URL('../assets/w7/tower.webp', import.meta.url).href, TOWER_SKY_URL = new URL('../assets/w7/tower-sky.webp', import.meta.url).href;
/** in the picture x, y, w, h; its box in the game's px x, y, w, h */
export const WALL_PARTS = AT as unknown as Record<string, readonly number[]>;
const P = WALL_PARTS;
/** the sky's picture lies on the screen so big (px), and is so much higher than any view that it can sink as he climbs */
const SKY = { w: 1250, h: 2700, from: 0.1 } as const;
/** where a lamp hangs in `backA`: its flame, from the picture's left top */
const LAMP = { x: 214, y: 236 } as const;
let im: HTMLImageElement | null = null, sky: HTMLImageElement | null = null, there = false, skyThere = false;
/** each part is cut out ONCE, as the picture comes in: the big sheet is never read in a frame */
const cuts = new Map<string, HTMLCanvasElement>();
function cutOf(n: string): HTMLCanvasElement | null {
  const had = cuts.get(n); if ((had && !canvasLost(had, 'tower')) || !im) return had ?? null;
  const p = P[n], c = document.createElement('canvas'); c.width = p[2]; c.height = p[3]; c.getContext('2d')?.drawImage(im, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]); cuts.set(n, c); return c;
}
/** asked by every draw too: whatever let them go, they come back */
export function loadWalls(): boolean {
  if (typeof Image === 'undefined') return false;
  if (!im) { const i = (im = new Image()); trackAtlas(i, TOWER_URL, () => { there = true; for (const n of Object.keys(P)) cutOf(n); }, () => { im = null; }, () => { im = null; there = false; cuts.clear(); }); }
  if (!sky) { const i = (sky = new Image()); trackAtlas(i, TOWER_SKY_URL, () => { skyThere = true; }, () => { sky = null; }, () => { sky = null; skyThere = false; }); }
  return there && skyThere;
}
const put = (g: G, n: string, x: number, y: number) => { const c = cutOf(n), p = P[n]; if (c) g.drawImage(c, x + p[4], y + p[5], p[6], p[7]); };
/** a strip that goes on over and over downwards, from a to b, its beginnings at `from` + any whole number of its length */
function strip(g: G, n: string, x: number, a: number, b: number, from: number, v: Seen): void {
  const c = cutOf(n), p = P[n]; if (!c) return; const long = p[7], k = p[3] / p[7]; a = Math.max(a, v.y0); b = Math.min(b, v.y1);
  for (let y = a; y < b - 0.01;) { const at = (((y - from) % long) + long) % long, h = Math.min(long - at, b - y); g.drawImage(c, 0, at * k, p[2], h * k, x, y, p[6], h); y += h; }
}
/** the evening: the picture stands still from left to right and sinks as he climbs, all of it over the whole tower */
export function towerSky(g: G, top: number, foot: number, low: number, v: Seen): boolean {
  if (!loadWalls() || !sky) return false;
  // (the view's own middle; `low`: how far under the foot the view goes at the bottom)
  const w = v.x1 - v.x0, h = v.y1 - v.y0, s = Math.max(1, w / SKY.w, h / (SKY.h * 0.9)), H = SKY.h * s, u = Math.max(0, Math.min(1, (v.y0 - top) / Math.max(1, foot + low - h - top))), at = u * (H - h), k = sky.naturalHeight / H, W = w * (sky.naturalWidth / (SKY.w * s));
  // (held upright only a part of it is seen: the one with the great pillar whole, and the sun beside it)
  g.drawImage(sky, (sky.naturalWidth - W) * SKY.from, at * k, W, h * k, v.x0, v.y0, w, h); return true;
}
/** what the inside stands before, from x to its outer wall: dark stones, and a lamp on every second stretch of them; none where it is to be dark (`dark`: from, to), nor near `clear`, where the door has its own. `t`: the flame's */
export function towerBack(g: G, x: number, top: number, foot: number, dark: readonly [number, number] | null, clear: number, t: number, v: Seen, glow: (x: number, y: number, k: number) => void): boolean {
  if (!loadWalls()) return false; const H = P.backA[7];
  for (let k = Math.max(0, Math.floor((foot - v.y1) / H)), y = foot - (k + 1) * H; y + H > Math.max(top, v.y0); k++, y -= H) {
    const lit = k % 2 === 0 && !(dark && y + LAMP.y + 160 > dark[0] && y + LAMP.y - 160 < dark[1]) && !(Math.abs(y + LAMP.y - clear) < 260); strip(g, lit ? 'backA' : 'backB', x, Math.max(top, y), y + H, y, v);
    const fy = y + LAMP.y; if (!lit || fy < Math.max(top, v.y0) - 60 || fy > v.y1 + 60) continue;
    towerLamp(g, x + LAMP.x, fy, t + k * 1.7, glow);
  }
  return true;
}
/** a wall that stands, from y down to y1: `wall` the thick one, `side` the outer, `post` the slender pillar */
export function towerStrip(g: G, n: 'wall' | 'side' | 'post', x: number, y: number, y1: number, foot: number, v: Seen): boolean { if (!loadWalls()) return false; strip(g, n, x, y, y1, foot, v); return true; }
/** where the thick wall stops at a window: under it a sill, over it a lintel */
export function towerEnd(g: G, n: 'sill' | 'lintel', x: number, y: number): boolean { if (!loadWalls()) return false; put(g, n, x, y); return true; }
/** the pillar's foot under its lower end: the same pillar further off, in the shade, down to the ground */
export function towerFar(g: G, x: number, y: number, y1: number, v: Seen): boolean { if (!loadWalls()) return false; strip(g, 'postFar', x, y, y1, y1, v); return true; }
/** the inside's own end: beside a window and over the top its stones' ends, from y to y1; and over its last course the broken crown */
export function towerJamb(g: G, x: number, y: number, y1: number, foot: number, v: Seen): boolean { if (!loadWalls()) return false; strip(g, 'jamb', x, y, y1, foot, v); return true; }
export function towerCrown(g: G, x: number, y: number): boolean { if (!loadWalls()) return false; put(g, 'crown', x, y); return true; }
/** what there is to see on the way (twoWays.ts WaysRow.sights). Only the flag moves: it streams the way the wind blows, in eight strips, each a little after the one before it */
export function towerSight(g: G, s: { what: 'flag' | 'nest' | 'crack' | 'marks'; x: number; y: number; dir?: 1 | -1 }, t: number, v: Seen): void {
  if (!loadWalls() || s.y < v.y0 - 60 || s.y > v.y1 + 200) return; if (s.what !== 'flag') { put(g, s.what, s.x, s.y); return; }
  const c = cutOf('flag'), p = P.flag, n = 8; if (!c) return; g.save(); g.translate(s.x, s.y); g.scale(s.dir ?? 1, 1);
  for (let i = 0; i < n; i++) { const u = i / n, dy = Math.sin(t * 8.5 - i * 0.85) * 4.2 * u + 3 * u * u; g.drawImage(c, (u * p[2]) | 0, 0, Math.ceil(p[2] / n) + 1, p[3], p[4] + u * p[6], p[5] + dy, p[6] / n + 0.7, p[7]); }
  g.restore();
}
/** a stroke of the wind, its fore end at x, going `dir`; and a leaf it takes along, turned by `turn` */
export function towerGust(g: G, x: number, y: number, dir: 1 | -1): boolean { if (!loadWalls()) return false; const c = cutOf('gust'), p = P.gust; if (c) { g.save(); g.translate(x, y); g.scale(dir, 1); g.drawImage(c, -p[6], p[5], p[6], p[7]); g.restore(); } return true; }
export function towerLeaf(g: G, k: number, x: number, y: number, turn: number): boolean { if (!loadWalls()) return false; const n = `leaf${1 + (k % 3)}`, c = cutOf(n), p = P[n]; if (c) { g.save(); g.translate(x, y); g.rotate(turn); g.drawImage(c, p[4], p[5], p[6], p[7]); g.restore(); } return true; }
/** a lamp by itself (the one at the last door), its flame at (x, y) */
export function towerLamp(g: G, x: number, y: number, t: number, glow: (x: number, y: number, k: number) => void): void {
  const a = Math.sin(t * 11) * 0.5 + Math.sin(t * 7.3) * 0.5; put(g, 'lamp', x, y); glow(x, y - 8, 0.8 + 0.12 * a); const c = cutOf('flame'), p = P.flame; if (c) g.drawImage(c, x + p[4] + a * 0.8, y + 2 + p[5] * (1 + 0.09 * a), p[6], p[7] * (1 + 0.09 * a));
}
/** the outer wall's last stone, under the open sky */
export function towerCap(g: G, x: number, y: number): void { if (loadWalls()) put(g, 'cap', x, y - 9); }
/** where the ground's two lights meet: the one goes over into the other (`J` warm to cold, `K` cold to warm), its middle at x */
export function towerSeam(g: G, n: 'groundJ' | 'groundK', x: number, y: number): boolean { if (!loadWalls()) return false; put(g, n, x - 60, y); return true; }
/** a floor at its own length: warm outside, cold inside. `seed`: which of two, where there are two */
export function towerFloor(g: G, x: number, y: number, w: number, warm: boolean, seed: number): boolean {
  if (!loadWalls()) return false; const s = warm ? 'W' : 'C', n = `${s}${Math.round(w)}`; let name = seed % 2 && P[n + 'b'] ? n + 'b' : n + 'a', k = 1;
  // (a length that was not carved: the nearest one, a little drawn out)
  if (!P[name]) { let best = Infinity; for (const q of Object.keys(P)) { const l = q[0] === s ? parseInt(q.slice(1), 10) : NaN; if (Math.abs(l - w) < best) { best = Math.abs(l - w); name = q; k = w / l; } } }
  const c = cutOf(name), p = P[name]; if (c) g.drawImage(c, x + p[4] * k, y + p[5], p[6] * k, p[7]); return true;
}
/** the beam a lift hangs on, its cords' upper end at y; `x` the lift's left edge, `w` how wide it is */
export function towerBeam(g: G, x: number, y: number, w: number): void { if (!loadWalls()) return; const c = cutOf('beam'), p = P.beam, k = w / 100; if (c) g.drawImage(c, x + p[4] * k, y + p[5], p[6] * k, p[7]); }
/** the stone under a small ledge, the middle of its top at (x, y) */
export function towerCorbel(g: G, x: number, y: number, seed: number): void { if (loadWalls()) put(g, seed % 2 ? 'corbela' : 'corbelb', x, y); }
/** the great face's own stone, (0, 0) the middle of its brow; no brush: only whether it is there */
export function towerGreat(g: G | null, light: 'sun' | 'room'): boolean { if (!loadWalls()) return false; if (g) put(g, light === 'sun' ? 'gfaceW' : 'gfaceC', 0, 0); return true; }
/** the hole in the wall's edge at x that a stone comes out of, its top at y: `way` it goes into the wall, right or left */
export function towerHole(g: G, light: 'sun' | 'room', way: 'r' | 'l', x: number, y: number): boolean { if (!loadWalls()) return false; put(g, `hole${light === 'sun' ? 'W' : 'C'}${way}`, x, y); return true; }
/** what it all stands on, from x0 to x1, its top at y */
export function towerGround(g: G, warm: boolean, x0: number, x1: number, y: number, from: number, v: Seen): boolean {
  if (!loadWalls()) return false; const n = warm ? 'groundW' : 'groundC', c = cutOf(n), p = P[n], W = p[6], k = p[2] / W; if (!c) return true;
  const a = Math.max(x0, v.x0), b = Math.min(x1, v.x1); for (let x = a; x < b - 0.01;) { const at = (((x - from) % W) + W) % W, w = Math.min(W - at, b - x); g.drawImage(c, at * k, 0, w * k, p[3], x, y, w, p[7]); x += w; }
  if (y + p[7] < v.y1 && b > a) { g.fillStyle = warm ? '#1b0e1f' : '#130c1d'; g.fillRect(a, y + p[7] - 1, b - a, v.y1 - y - p[7] + 1); } return true;
}
/** the last door: its arch with the dark in it, and its slab `k` of its way in and aside */
export function towerDoor(g: G, x: number, y: number, k: number): boolean {
  if (!loadWalls()) return false; put(g, 'arch', x, y); if (k >= 1) return true;
  const back = Math.min(1, k / 0.55), aside = Math.max(0, (k - 0.55) / 0.45), q = 1 - 0.2 * back, p = P.leaf, c = cutOf('leaf'); if (!c) return true;
  g.save(); g.beginPath(); g.moveTo(x - 37, y); g.lineTo(x - 37, y - 92); g.quadraticCurveTo(x - 37, y - 129, x, y - 129); g.quadraticCurveTo(x + 37, y - 129, x + 37, y - 92); g.lineTo(x + 37, y); g.closePath(); if (k > 0) g.clip();
  g.translate(x + 74 * aside, y - 4 * back); g.scale(q, q); g.drawImage(c, p[4], p[5], p[6], p[7]); if (back > 0) { g.globalAlpha = 0.62 * back; g.fillStyle = '#10111a'; g.fillRect(-37, -129, 74, 129); } g.restore(); return true;
}
