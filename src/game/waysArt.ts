/**
 * waysArt — the look of the tower cut open (twoWays.ts), code-drawn, plain shapes: the toy's, until its paint. The worn spot in the wall is a round hollow with rings; it rings as he
 * knocks. A face lies in the floor, its eyes open as the breath runs. A stone comes out of the wall with a paw's hollow on its end. Told apart by shape as well as by shade.
 */
import { WAYS, type WaysLaid, type WaysRun } from './twoWays.ts';
import { canvasLost } from './canvasLost.ts';
import { drawPickup } from './pickupSprites.ts';
import type { Platform } from './types.ts';
import { loadWalls, towerBack, towerCap, towerCrown, towerDoor, towerEnd, towerFar, towerFloor, towerGround, towerJamb, towerGust, towerLamp, towerLeaf, towerSeam, towerSight, towerSky, towerStrip, type Seen } from './towerWalls.ts';
import { loadLights, towerLight, stoneFace, stoneLift, stoneOut, stoneShutter, stoneSpot, stoneTile } from './towerStone.ts';

type G = CanvasRenderingContext2D;
const INK = '#26262b', EDGE = '#5b5b63', STONE = '#dcdce1', SIDE = '#a9a9b1', DEEP = '#8a8a93', LIGHT = '#fffbe8', HOLE = '#4c4c54';

/** A GLOW IS PAINTED ONCE, and laid down from then on (the draw check allows two gradients a frame; ENG-W78): `w` by `h` px, twice as fine, its left upper corner at (x, y) */
const glows = new Map<string, HTMLCanvasElement>();
function glow(g: G, name: string, x: number, y: number, w: number, h: number, paint: (g: G) => void): void {
  let c = glows.get(name);
  if (!c || canvasLost(c, 'ways')) {
    if (typeof document === 'undefined') return; c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const q = c.getContext('2d'); if (!q) return;
    q.scale(2, 2); paint(q); glows.set(name, c);
  }
  g.drawImage(c, x, y, w, h);
}
const round = (g: G, r0: number, r1: number, stops: ReadonlyArray<readonly [number, string]>) => { const l = g.createRadialGradient(r1, r1, r0, r1, r1, r1); for (const [at, c] of stops) l.addColorStop(at, c); g.fillStyle = l; g.beginPath(); g.arc(r1, r1, r1, 0, 7); g.fill(); };

/** THE TWO WAYS LOOK DIFFERENT BEFORE HE HAS MOVED: outside it is evening, warm, open; inside it is cold and dark, bricks. `wall`: from the wall's own middle on it is inside */
const OUT = { sky: ['#7b3f55', '#c46a5c', '#f0a070'], stone: '#8d5a55', top: '#e2a888', edge: '#54303a' } as const, IN = { back: '#232833', brick: '#2f3644', stone: '#525b6d', top: '#8b96ab', edge: '#171a22' } as const;
/** (ENG-W6LEAF) THE EVENING SKY IN BANDS, each one plain color: over a tower the three colors change by a step of one in every band or slower, so nobody sees one, and a plain fill costs a tenth of a
 *  gradient over the whole picture (4 ms of 27 a frame, 12-23). Counted once a tower */
const skies = new Map<string, string[]>();
/** how high a band is (px): a low tower's sky changes faster */
const bandOf = (top: number, foot: number) => Math.max(4, Math.min(12, (foot - top) / 180));
export function skyBands(top: number, foot: number): string[] {
  const key = `${top} ${foot}`, had = skies.get(key); if (had) return had;
  const C = OUT.sky.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16))), B = bandOf(top, foot), n = Math.max(1, Math.ceil((foot - top) / B - 1e-6));
  const L = Array.from({ length: n }, (_, i) => { const u = Math.min(1, ((i + 0.5) * B) / (foot - top)) * 2, k = Math.min(1, Math.floor(u)); return `rgb(${C[k].map((v, j) => Math.round(v + (C[k + 1][j] - v) * (u - k))).join(', ')})`; });
  skies.set(key, L); return L;
}
/** the sky of a tower, from x0 to x1, over what is seen of it; behind the hall inside (`hall`) none: that is painted over it whole */
function drawSky(g: G, top: number, foot: number, hall: readonly [number, number], v: { x0: number; y0: number; x1: number; y1: number }): void {
  const L = skyBands(top, foot), B = bandOf(top, foot), at = (y: number) => Math.max(0, Math.min(L.length - 1, Math.floor((y - top) / B)));
  for (let i = at(v.y0), z = at(v.y1); i <= z; i++) {
    // (each a px under the next, so that no seam shows between them; the first and the last go on as far as is seen)
    const a = i === 0 ? Math.min(v.y0, top) : top + i * B, b = i === L.length - 1 ? Math.max(v.y1, foot) : top + (i + 1) * B + 1; if (b <= a) continue; g.fillStyle = L[i];
    if (a < top || b > foot) { g.fillRect(v.x0, a, v.x1 - v.x0, b - a); continue; }
    if (hall[0] + 1 > v.x0) g.fillRect(v.x0, a, Math.min(v.x1, hall[0] + 1) - v.x0, b - a); if (hall[1] - 1 < v.x1) { const x = Math.max(v.x0, hall[1] - 1); g.fillRect(x, a, v.x1 - x, b - a); }
  }
}
/** a lamp's own light round it */
const lampGlow = (g: G, x: number, y: number, k: number) => { g.globalAlpha = k; glow(g, 'lamp', x - 74, y - 74, 148, 148, (q) => round(q, 3, 74, [[0, 'rgba(255, 190, 96, 0.62)'], [0.3, 'rgba(255, 150, 66, 0.26)'], [1, 'rgba(255, 120, 50, 0)']])); g.globalAlpha = 1; };
/** the middle of the thick wall of the tower that is painted now: what stands left of it has the evening on it, what stands right of it is in the cold; NaN: no paint */
let middle = NaN;
/** is the tower painted now */
export const painted = (): boolean => !Number.isNaN(middle);
const lit = (x: number) => towerLight(Number.isNaN(middle) ? null : x < middle ? 'sun' : 'room');
/** (ENG-W6LEAF) the tower painted: the evening, the dark inside with its lamps, the walls, every floor. Which floor is what is read off its own measures; none is moved. False: the paint is not in yet */
function paintTower(g: G, r: WaysLaid, wall: readonly [number, number], floors: readonly Platform[], v: Seen, t: number): boolean {
  loadLights(); const m = (wall[0] + wall[1]) / 2; middle = NaN; if (!loadWalls()) return false; middle = m; const top = r.top - 340, thick = wall[1] - wall[0], from = r.foot;
  towerSky(g, top, r.foot, 340, v);
  towerBack(g, wall[1], top, r.foot, r.dark ? [r.dark.y0, r.dark.y1] : null, r.ends.door ? (r.stands.find((q) => q.id === r.ends.stand)?.floor ?? NaN) - 70 : NaN, t, v, (x, y, k) => lampGlow(g, x, y, k));
  towerJamb(g, wall[1], top, r.foot, from, v); if (top > v.y0 - 40) towerCrown(g, wall[1], top); for (const q of r.sights ?? []) towerSight(g, q, t, v);
  const here = floors.filter((p) => ofTower(p) && p.x < v.x1 && p.x + p.width > v.x0 && p.y < v.y1 + 40 && p.y + p.height > v.y0 - 40);
  for (const p of here) {
    const low = p.y + p.height;
    if (p.width > 600) { const a = wall[0], b = r.x1 + 24; towerGround(g, true, p.x, a, p.y, a, v); towerGround(g, false, a, b, p.y, a, v); towerGround(g, true, b, p.x + p.width, p.y, a, v); towerSeam(g, 'groundJ', a, p.y); towerSeam(g, 'groundK', b, p.y); }
    else if (p.height > 60 && p.width === thick) { towerStrip(g, 'wall', p.x, p.y, low, from, v); if (Math.abs(low - r.foot) > 1) towerEnd(g, 'lintel', p.x, low - 15); }
    else if (p.height > 60) { const post = p.x < r.x0; if (post && low < r.foot) towerFar(g, p.x, low, r.foot, v); towerStrip(g, post ? 'post' : 'side', p.x, post ? p.y : Math.min(p.y, top), low, from, v); if (!post) towerCap(g, p.x, Math.min(p.y, top)); }
  }
  for (const p of here) if (p.height > 60 && p.width === thick && !here.some((q) => q !== p && q.width === thick && Math.abs(q.y + q.height - p.y) < 1)) towerEnd(g, 'sill', p.x, p.y);
  for (const p of here) if (p.height <= 60) towerFloor(g, p.x, p.y, p.width, p.x + p.width / 2 < m, Math.round(p.x * 7 + p.y));
  return true;
}
/** how far beside a tower a view may end and still have it in it (px): from there on it paints the whole view, floors and walls too (pieces/waysPiece.ts covers) */
export const TOWER_SEES = 60;
/** what the tower's painter takes for its own: every floor and wall that stands, but a piece's own */
const ofTower = (p: Platform): boolean => !p.broken && p.art !== 'kit';
/** is this floor or wall the tower's to paint, in every view it can be seen in: then the ground never paints it (tools/engine/paintcheck.ts asks) */
export const towerPaints = (rows: ReadonlyArray<{ x0: number; x1: number }>, p: Platform): boolean => ofTower(p) && rows.some((r) => p.x >= r.x0 - TOWER_SEES && p.x + p.width <= r.x1 + TOWER_SEES);
export function drawTower(g: G, r: WaysLaid, wall: readonly [number, number], floors: readonly Platform[], out: { x: number; y: number } | null, v: { x0: number; y0: number; x1: number; y1: number }, t = 0): void {
  if (paintTower(g, r, wall, floors, v, t)) return;
  const m = (wall[0] + wall[1]) / 2, top = r.top - 340;
  drawSky(g, top, r.foot, [wall[1], r.x1], v);
  // (the sun, low, on his side)
  g.fillStyle = 'rgba(255, 224, 170, 0.55)'; g.beginPath(); g.arc(r.x0 - 90, r.foot + 6, 96, 0, 7); g.fill();
  g.fillStyle = IN.back; g.fillRect(wall[1], top, r.x1 - wall[1], r.foot - top);
  g.strokeStyle = IN.brick; g.lineWidth = 2;
  for (let y = r.foot - 40; y > Math.max(top, v.y0); y -= 40) { if (y > v.y1 + 40) continue; g.beginPath(); g.moveTo(wall[1], y); g.lineTo(r.x1, y); for (let x = wall[1] + 50 + (Math.round((r.foot - y) / 40) % 2) * 50; x < r.x1; x += 100) { g.moveTo(x, y); g.lineTo(x, y + 40); } g.stroke(); }
  const slab = (p: Platform, x0: number, x1: number, c: { stone: string; top: string; edge: string }) => { if (x1 <= x0) return; g.fillStyle = c.edge; g.fillRect(x0, p.y, x1 - x0, p.height); g.fillStyle = c.stone; g.fillRect(x0, p.y + 9, x1 - x0, Math.max(0, p.height - 11)); g.fillStyle = c.top; g.fillRect(x0, p.y, x1 - x0, 7); };
  for (const p of floors) {
    if (!ofTower(p) || p.x > v.x1 || p.x + p.width < v.x0 || p.y > v.y1 || p.y + p.height < v.y0) continue;
    // (what goes through the wall is warm on the one side and cold on the other)
    slab(p, p.x, Math.min(p.x + p.width, m), OUT); slab(p, Math.max(p.x, m), Math.min(p.x + p.width, r.x1 + 24), IN); slab(p, Math.max(p.x, r.x1 + 24), p.x + p.width, OUT);
  }
  // the way out: an arch with the last light in it
  if (out) { g.fillStyle = OUT.edge; g.fillRect(out.x - 46, out.y - 130, 92, 130); g.fillStyle = '#fff0c8'; g.fillRect(out.x - 32, out.y - 114, 64, 114); }
}
/** a light round him, so that a dark man is seen before a dark wall and before the evening */
export function drawHalo(g: G, x: number, y: number, inside: boolean): void {
  if (inside) { glow(g, 'halo in', x - 66, y - 108, 132, 132, (q) => round(q, 8, 66, [[0, 'rgba(120, 214, 226, 0.55)'], [1, 'rgba(120, 214, 226, 0)']])); return; }
  // (in the painted evening its light is the sun's, not a pale one; ENG-W6LEAF)
  const sun = !Number.isNaN(middle); glow(g, sun ? 'halo sun' : 'halo out', x - 66, y - 108, 132, 132, (q) => round(q, 8, 66, sun ? [[0, 'rgba(255, 232, 158, 0.62)'], [0.5, 'rgba(255, 214, 132, 0.3)'], [1, 'rgba(255, 206, 120, 0)']] : [[0, 'rgba(255, 240, 205, 0.75)'], [1, 'rgba(120, 214, 226, 0)']]));
}
/** the dark he goes up in: a veil, and a bar of light through every hole a stone came out of, from below his feet to where it leads */
export function drawDark(g: G, r: WaysLaid, d: { x0: number; x1: number; y0: number; y1: number }, s: WaysRun, him: { x: number; y: number }): void {
  // (it is thin round Pokey: he is the one the thumb looks for)
  const dark = 'rgba(14, 15, 26, 0.42)', cx = him.x, cy = him.y - 44, R = 92;
  g.save(); g.beginPath(); g.rect(d.x0, d.y0, d.x1 - d.x0, d.y1 - d.y0); g.clip();
  g.fillStyle = dark; g.beginPath(); g.rect(d.x0, d.y0, d.x1 - d.x0, d.y1 - d.y0); g.arc(cx, cy, R, 0, Math.PI * 2, true); g.fill();
  glow(g, 'thin dark', cx - R, cy - R, 2 * R, 2 * R, (q) => round(q, 34, R, [[0, 'rgba(14, 15, 26, 0)'], [1, dark]]));
  g.restore();
  r.stones.forEach((q, i) => {
    const o = s.stones[i].out; if (q.from !== 'left' || q.x0 !== d.x0 || o <= 0) return;
    const w = d.x1 - d.x0; g.globalAlpha = o;
    glow(g, `bar ${w}`, d.x0, q.y - 170, w, 174, (c) => { const l = c.createLinearGradient(0, 0, w, 0); l.addColorStop(0, 'rgba(255, 214, 150, 0.5)'); l.addColorStop(1, 'rgba(255, 214, 150, 0)'); c.fillStyle = l; c.beginPath(); c.moveTo(0, 156); c.lineTo(0, 174); c.lineTo(w, 100); c.lineTo(w, 0); c.closePath(); c.fill(); });
    g.globalAlpha = 1;
  });
}
/** the last door: a stone slab in a deep arch. It goes IN: smaller and darker, into the hall behind it, and to one side; `k` 0..1 */
export function drawEndDoor(g: G, x: number, y: number, k: number, t = 0): void {
  if (towerDoor(g, x, y, k)) { towerLamp(g, x - 84, y - 84, t, (a, b, q) => lampGlow(g, a, b, q)); return; }
  const arch = (w: number, h: number) => { g.beginPath(); g.moveTo(x - w, y); g.lineTo(x - w, y - h + w); g.quadraticCurveTo(x - w, y - h, x, y - h); g.quadraticCurveTo(x + w, y - h, x + w, y - h + w); g.lineTo(x + w, y); g.closePath(); };
  g.fillStyle = INK; arch(50, 146); g.fill(); g.fillStyle = SIDE; arch(47, 143); g.fill(); g.fillStyle = INK; arch(38, 130); g.fill(); g.fillStyle = '#15161f'; arch(35, 127); g.fill();
  if (k >= 1) return;
  // (first straight back, then aside)
  const back = Math.min(1, k / 0.55), aside = Math.max(0, (k - 0.55) / 0.45), q = 1 - 0.2 * back; g.save(); arch(35, 127); g.clip(); g.translate(x + 74 * aside, y - 4 * back); g.scale(q, q);
  g.fillStyle = INK; g.fillRect(-36, -128, 72, 128); g.fillStyle = STONE; g.fillRect(-34, -126, 68, 126); g.strokeStyle = DEEP; g.lineWidth = 3; g.strokeRect(-24, -112, 48, 98); g.beginPath(); g.arc(0, -66, 13, 0, 7); g.stroke();
  g.fillStyle = `rgba(16, 17, 26, ${0.62 * back})`; g.fillRect(-36, -128, 72, 128); g.restore();
}
/** the window's shutter, down as far as it is */
export function drawShutter(g: G, q: { x0: number; x1: number; y: number }, floor: number, down: number): void {
  lit(q.x0);
  const h = (floor - q.y) * down;
  if (stoneShutter(g, q.x0, q.x1, q.y, h, floor - q.y)) return;
  g.fillStyle = EDGE; g.fillRect(q.x0, q.y, q.x1 - q.x0, h); g.fillStyle = SIDE; g.fillRect(q.x0 + 3, q.y, q.x1 - q.x0 - 6, Math.max(0, h - 3)); g.strokeStyle = DEEP; g.lineWidth = 2;
  for (let y = q.y + h - 26; y > q.y; y -= 26) { g.beginPath(); g.moveTo(q.x0 + 3, y); g.lineTo(q.x1 - 3, y); g.stroke(); }
}
/** one of his floors: a slab, two chains going up from it into the dark */
export function drawLift(g: G, x0: number, x1: number, y: number, up: number, low = Infinity): void {
  lit((x0 + x1) / 2);
  if (stoneLift(g, x0, x1, y, up, low)) return;
  g.strokeStyle = DEEP; g.lineWidth = 3; g.setLineDash([7, 5]);
  for (const x of [x0 + 7, x1 - 7]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, up); g.stroke(); }
  g.setLineDash([]);
  g.fillStyle = EDGE; g.fillRect(x0, y, x1 - x0, 24); g.fillStyle = STONE; g.fillRect(x0 + 2, y + 2, x1 - x0 - 4, 9); g.fillStyle = SIDE; g.fillRect(x0 + 2, y + 11, x1 - x0 - 4, 11);
  g.fillStyle = EDGE; for (const x of [x0 + 10, x1 - 10]) { g.beginPath(); g.arc(x, y + 14, 3, 0, 7); g.fill(); }
}
/** a stone, as far out as it is; the hole it came from; before it comes, only the line of it in the wall */
export function drawStone(g: G, x0: number, x1: number, y: number, from: 'left' | 'right', out: number, shake: number): void {
  lit((x0 + x1) / 2);
  if (stoneOut(g, x0, x1, y, WAYS.thick, from, out, shake)) return;
  const w = x1 - x0, wall = from === 'left' ? x0 : x1, dir = from === 'left' ? 1 : -1;
  g.fillStyle = out > 0 ? HOLE : EDGE; g.fillRect(wall - (dir > 0 ? 9 : 0), y, 9, WAYS.thick);
  if (out <= 0) { g.fillStyle = DEEP; g.fillRect(wall - (dir > 0 ? 7 : 0), y + 2, 7, WAYS.thick - 4); return; }
  const o = 1 - (1 - out) ** 2, len = w * o, a = dir > 0 ? wall : wall - len;
  g.save(); g.translate(shake, 0);
  g.fillStyle = 'rgba(38, 38, 43, 0.2)'; g.fillRect(a + 4, y + WAYS.thick, len - 4, 7);
  g.fillStyle = EDGE; g.fillRect(a, y, len, WAYS.thick); g.fillStyle = STONE; g.fillRect(a + 2, y + 2, Math.max(0, len - 4), 11); g.fillStyle = SIDE; g.fillRect(a + 2, y + 13, Math.max(0, len - 4), WAYS.thick - 15);
  g.restore();
}
/** the slot a called stone will come out of: light behind the wall, round its four sides and out of it on the side it comes to; `k` 0..1 */
export function drawSlot(g: G, x0: number, x1: number, y: number, from: 'left' | 'right', k: number, t: number): void {
  if (k <= 0) return;
  const wall = from === 'left' ? x0 : x1, dir = from === 'left' ? 1 : -1, h = WAYS.thick, a = k * (0.88 + 0.12 * Math.sin(t * 9));
  g.globalAlpha = Math.min(1, a);
  glow(g, `slot ${dir}`, dir > 0 ? wall : wall - 74, y - 20, 74, h + 40, (c) => { const at = dir > 0 ? 0 : 74, to = 74 - at, l = c.createLinearGradient(at, 0, to, 0); l.addColorStop(0, 'rgba(255, 226, 150, 0.75)'); l.addColorStop(1, 'rgba(255, 226, 150, 0)'); c.fillStyle = l; c.beginPath(); c.moveTo(at, 20); c.lineTo(to, 0); c.lineTo(to, h + 40); c.lineTo(at, h + 20); c.closePath(); c.fill(); });
  g.globalAlpha = 1;
  g.fillStyle = INK; g.fillRect(wall - (dir > 0 ? 11 : 1), y - 3, 12, h + 6); g.globalAlpha = 0.35 + 0.65 * a; g.fillStyle = LIGHT; g.fillRect(wall - (dir > 0 ? 9 : 0), y, 9, h); g.fillStyle = '#ffd873'; g.fillRect(wall - (dir > 0 ? 9 : 0), y + 4, 6, h - 8); g.globalAlpha = 1;
}
/** the worn spot on the wall at his paw; `rings`: 0..1 since his knock, NaN none; `near`: he stands at it */
export function drawSpot(g: G, x: number, y: number, looks: 1 | -1, rings: number, near: boolean): void {
  lit(x - looks * 24);
  // (a pale round stone let into the wall, a dark hollow worn in its middle: seen on the warm side and in the dark)
  if (!stoneSpot(g, x + looks * 11, y, near)) {
    g.fillStyle = INK; g.beginPath(); g.ellipse(x, y, 16, 25, 0, 0, 7); g.fill();
    g.fillStyle = near ? LIGHT : '#d3d0cc'; g.beginPath(); g.ellipse(x, y, 13.5, 22.5, 0, 0, 7); g.fill();
    g.strokeStyle = '#8f8b88'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 9.5, 16.5, 0, 0, 7); g.stroke();
    g.fillStyle = HOLE; g.beginPath(); g.ellipse(x, y, 5.5, 10.5, 0, 0, 7); g.fill();
  }
  if (!Number.isNaN(rings) && rings < 1) for (let k = 0; k < 3; k++) { const u = rings * 1.5 - k * 0.22; if (u <= 0 || u >= 1) continue; g.globalAlpha = 1 - u; g.strokeStyle = LIGHT; g.lineWidth = 3.5; g.beginPath(); g.arc(x, y, 16 + 46 * u, looks > 0 ? 2.2 : -0.95, looks > 0 ? 4.1 : 0.95); g.stroke(); g.globalAlpha = 1; }
}
/**
 * a face in a floor, as big as he is wide: brow, two eyes, a mouth. Its brow is what he treads on. Shut; `near`: he is on its floor, and one eye looks; trodden on, both open with
 * the breath, 0..1, and its mouth with them. `wind`: the way the wind comes from on its floor: it looks into it with both eyes, never at him
 */
export function drawFloorFace(g: G, x0: number, x1: number, y: number, eyes: number, on: boolean, near: boolean, him: number, wind: 0 | 1 | -1 = 0, t = 0): void {
  lit((x0 + x1) / 2);
  const m = (x0 + x1) / 2, w = x1 - x0, d = on ? 3 : 0, h = 46;
  // (the eye on his side looks; in the wind both do, half shut, into it)
  const o = (k: number) => Math.max(eyes, near && (wind || (k === 1) === him > m) ? (wind ? 0.55 : 0.45) : 0), lx = wind ? wind * 4.4 : Math.max(-3.5, Math.min(3.5, (him - m) / 14));
  if (stoneFace(g, x0, x1, y, [o(0), o(1)], [lx, wind ? -0.5 : -1.5], eyes, on, wind, t)) return;
  g.save(); g.translate(0, d);
  g.fillStyle = INK; g.beginPath(); g.moveTo(x0 - 2, y - 5); g.lineTo(x1 + 2, y - 5); g.lineTo(x1 + 2, y + 24); g.quadraticCurveTo(x1 - 4, y + h, m, y + h); g.quadraticCurveTo(x0 + 4, y + h, x0 - 2, y + 24); g.closePath(); g.fill();
  g.fillStyle = eyes > 0.02 ? LIGHT : '#d3d0cc'; g.beginPath(); g.moveTo(x0, y - 3); g.lineTo(x1, y - 3); g.lineTo(x1, y + 23); g.quadraticCurveTo(x1 - 6, y + h - 2, m, y + h - 2); g.quadraticCurveTo(x0 + 6, y + h - 2, x0, y + 23); g.closePath(); g.fill();
  // (the brow, its own shadow under it)
  g.fillStyle = eyes > 0.02 ? '#fff' : '#efece8'; g.fillRect(x0, y - 3, w, 7); g.fillStyle = 'rgba(38, 38, 43, 0.35)'; g.fillRect(x0, y + 4, w, 3);
  [-1, 1].forEach((s, k) => {
    const ex = m + s * w * 0.24, ey = y + 17, o = Math.max(eyes, near && (k === 1 || wind) ? (wind ? 0.55 : 0.45) : 0);
    if (o < 0.06) { g.strokeStyle = INK; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(ex - 8, ey - 1); g.quadraticCurveTo(ex, ey + 5, ex + 8, ey - 1); g.stroke(); g.lineCap = 'butt'; return; }
    g.fillStyle = INK; g.beginPath(); g.ellipse(ex, ey, 10, 2 + 7.5 * o, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(ex, ey, 7.6, 0.6 + 6 * o, 0, 0, 7); g.fill();
    g.fillStyle = INK; g.beginPath(); g.arc(ex + (wind ? wind * 4.4 : Math.max(-3.5, Math.min(3.5, (him - ex) / 14))), ey - (wind ? 0.5 : 1.5), Math.min(3.6, 7 * o), 0, 7); g.fill();
  });
  g.fillStyle = INK; if (eyes > 0.3) { g.beginPath(); g.ellipse(m, y + 34, 5 + 3 * eyes, 2 + 4 * eyes, 0, 0, 7); g.fill(); } else g.fillRect(m - 9, y + 33, 18, 3);
  g.restore();
}
/** his free arm (his spear is in the other) up beside his head, waving somebody on: over his own drawing, his feet at (x, y); `up` 0..1 */
export function drawWave(g: G, x: number, y: number, face: 1 | -1, up: number, t: number): void {
  if (up < 0.03) return;
  const swing = Math.sin(t * 13), hx = -29 - 8 * swing, hy = -36 - (40 - 4 * swing) * up;
  g.save(); g.translate(x, y); g.scale(face, 1); g.lineCap = 'round';
  for (const [c, w] of [['#14120f', 9], ['#6b6d64', 5.5]] as const) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-11, -35); g.quadraticCurveTo(-29, -38, hx, hy); g.stroke(); }
  g.fillStyle = '#7b7d73'; g.strokeStyle = '#14120f'; g.lineWidth = 1.8; g.beginPath(); g.arc(hx, hy, 5.2, 0, 7); g.fill(); g.stroke(); g.restore();
}
/** a cracked tile: whole, shivering, or gone down */
export function drawCrack(g: G, x0: number, x1: number, y: number, t: number, gone: number): void {
  lit((x0 + x1) / 2);
  if (gone > 0.5) return;
  const fall = gone ? 900 * gone * gone : 0, shiver = !gone && !Number.isNaN(t) ? Math.sin(t * 70) * (0.8 + 1.6 * (t / WAYS.crack)) : 0, m = (x0 + x1) / 2;
  g.save(); g.translate(shiver, fall); if (gone) g.globalAlpha = Math.max(0, 1 - gone * 2);
  if (stoneTile(g, x0, x1, y)) { g.restore(); return; }
  g.fillStyle = EDGE; g.fillRect(x0, y, x1 - x0, 24); g.fillStyle = STONE; g.fillRect(x0 + 2, y + 2, x1 - x0 - 4, 9); g.fillStyle = SIDE; g.fillRect(x0 + 2, y + 11, x1 - x0 - 4, 11);
  g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(m - 24, y + 1); g.lineTo(m - 14, y + 11); g.lineTo(m - 19, y + 23); g.moveTo(m + 8, y + 1); g.lineTo(m + 2, y + 9); g.lineTo(m + 13, y + 15); g.lineTo(m + 9, y + 23); g.moveTo(m + 2, y + 9); g.lineTo(m - 14, y + 11); g.stroke();
  g.restore();
}
/** the wind on a ledge: long strokes that go by, thin at both ends */
export function drawWind(g: G, w: { x0: number; x1: number; floor: number; high: number; dir: 1 | -1 }, t: number): void {
  g.strokeStyle = '#fff4e0'; g.lineWidth = 3; g.lineCap = 'round';
  for (let k = 0; k < 6; k++) {
    const u = (t * 0.9 + k * 0.37) % 1, y = w.floor - 14 - ((k * 41) % (w.high - 20)), from = w.dir < 0 ? w.x1 + 60 : w.x0 - 60, x = from + w.dir * u * (w.x1 - w.x0 + 140);
    g.globalAlpha = 0.9 * Math.sin(u * Math.PI); if (towerGust(g, x + w.dir * 46, y, w.dir)) continue; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w.dir * 22, y - 5, x + w.dir * 46, y + 1); g.stroke();
  }
  g.globalAlpha = 1; g.lineCap = 'butt';
}
/** what the wind takes along: leaves over the whole ledge, before him and behind; and at his feet, while it has him, dust */
export function drawSpray(g: G, w: { x0: number; x1: number; floor: number; high: number; dir: 1 | -1 }, t: number, him: { x: number; y: number }, has: number): void {
  const L = w.x1 - w.x0 + 160, from = w.dir < 0 ? w.x1 + 70 : w.x0 - 70;
  for (let k = 0; k < 7; k++) {
    const u = (t * (0.62 + 0.05 * (k % 3)) + k * 0.29) % 1, x = from + w.dir * u * L, y = w.floor - 12 - ((k * 37) % (w.high - 24)) + Math.sin(t * 5 + k * 2) * 7;
    g.globalAlpha = Math.min(1, 5 * u, 5 * (1 - u)); if (towerLeaf(g, k, x, y, t * (k % 2 ? 4.2 : -3.4) + k)) { g.globalAlpha = 1; continue; }
    g.save(); g.translate(x, y); g.rotate(t * 7 + k); g.fillStyle = '#5c2c22'; g.beginPath(); g.ellipse(0, 0, 9, 5, 0, 0, 7); g.fill(); g.fillStyle = k % 2 ? '#f2b04a' : '#e2703c'; g.beginPath(); g.ellipse(0, 0, 7, 3.4, 0, 0, 7); g.fill(); g.restore();
  }
  if (has < 0.1 || Math.abs(him.y - w.floor) > 12) return;
  g.fillStyle = '#fff4e0';
  for (let k = 0; k < 5; k++) { const u = (t * 2.1 + k * 0.2) % 1; g.globalAlpha = 0.7 * (1 - u) * has; g.beginPath(); g.arc(him.x + w.dir * (6 + u * 58), him.y - 4 - 12 * u * ((k % 3) + 0.4), 3 + 4 * u, 0, 7); g.fill(); }
  g.globalAlpha = 1;
}
/** a petal in its glow (a plain toy's backdrop lies over the game's own ones) */
export function drawPetal(g: G, x: number, y: number, t: number): void {
  const b = y + Math.sin(t * 2.2 + x) * 3;
  glow(g, 'petal', x - 27, b - 27, 54, 54, (q) => round(q, 4, 27, [[0, 'rgba(255, 236, 160, 0.95)'], [0.6, 'rgba(255, 226, 140, 0.45)'], [1, 'rgba(255, 226, 140, 0)']]));
  // (Meeca's own painted petal, as everywhere; ENG-W6LEAF)
  g.save(); g.translate(x, b); const own = drawPickup(g, 'petal', 27, -0.3 + Math.sin(t * 2 + x) * 0.12); g.restore(); if (own) return;
  g.save(); g.translate(x, b); g.rotate(0.35 + 0.12 * Math.sin(t * 1.7 + x)); g.fillStyle = '#7d2348'; g.beginPath(); g.moveTo(0, 14); g.bezierCurveTo(-17, 5, -14, -15, 0, -11); g.bezierCurveTo(14, -15, 17, 5, 0, 14); g.fill();
  g.fillStyle = '#ef6f9f'; g.beginPath(); g.moveTo(0, 11.5); g.bezierCurveTo(-14, 4, -11.5, -12.5, 0, -8.5); g.bezierCurveTo(11.5, -12.5, 14, 4, 0, 11.5); g.fill(); g.strokeStyle = '#ffd0df'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, 8); g.lineTo(0, -5); g.stroke(); g.restore();
}
/** what his spear does to the wall: the stone's place in it bulges as he is at it */
export const pushing = (s: WaysRun, i: number): boolean => s.push === i && !s.stones[i].pushed;
