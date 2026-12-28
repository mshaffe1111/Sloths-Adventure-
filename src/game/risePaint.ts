/**
 * risePaint: 9-2'S OCELOT, ITS CRUST AND ITS SMOKE IN PAINT (ART-W6, 12-26; reference/art/w9-rise; ENG-W5G's wishes 1 to 3). riseArt.ts asks here first; on a gray stage, and till the pictures are in, it draws its plain shapes.
 *   The crust says it by its shape: what holds is whole, flat black stone with the blunt heads of its columns under it; what breaks is a thin shell of pale ash in cracked plates that hangs in flakes; what has grown back is thinner
 *   still, cracked and warm from inside, never flat black. The last floor is the black stone, lighter, with one great dent in its underside where somebody round has been up against it.
 */
import { trackAtlas } from './atlasLoader.ts';
import { HEAL, healsAt, openAt, RISE, type RiseRow, type RiseRun } from './riseHeat.ts';
import { RISE_ART } from './risePaintData.ts';

type G = CanvasRenderingContext2D;
type Name = keyof typeof RISE_ART;
let im: HTMLImageElement | null = null, wall: HTMLImageElement | null = null, there = false, painted = false;
function load(): boolean {
  if (typeof Image === 'undefined') return false;
  if (!im) { im = new Image(); trackAtlas(im, new URL('../assets/w9/w9-rise.webp', import.meta.url).href, () => { there = true; }, () => { im = null; }, () => { im = null; there = false; }); }
  if (!wall) { wall = new Image(); trackAtlas(wall, new URL('../assets/w9/w9-rise-wall.webp', import.meta.url).href, () => {}, () => { wall = null; }, () => { wall = null; }); }
  return there;
}
/** (said by its piece as a stage starts) */
export const wearRise = (paint: boolean): void => { painted = paint; if (paint) load(); };
export const inRise = (): boolean => painted && load();
/** a picture with its left upper corner at x, y (two dots a px), so many times as wide and high */
function stamp(g: G, n: Name, x: number, y: number, kx = 1, ky = 1): void { const [sx, sy, sw, sh, px, py] = RISE_ART[n]; g.drawImage(im!, sx, sy, sw, sh, x - px * kx, y - py * ky, (sw / 2) * kx, (sh / 2) * ky); }
function mirrored(g: G, n: Name, x: number, y: number, kx = 1): void { g.save(); g.translate(x, 0); g.scale(-1, 1); stamp(g, n, 0, y, kx); g.restore(); }

/** (a tile's top lies 6 px down in its picture) */
const TOP = 6, RIM = (RISE.w - RISE.hole) / 2;
export function paintCrusts(g: G, row: RiseRow, ys: readonly number[], run: RiseRun, bump: ReadonlyMap<string, number>, y0: number, y1: number): void {
  shaft = { x: row.x, w: row.floors[0].cells.length * RISE.w, ys };
  for (let f = 1; f < ys.length; f++) {
    const Y = ys[f]; if (Y > y1 + 40 || Y < y0 - 60) continue;
    [...row.floors[f - 1].cells].forEach((k, c) => {
      const x = row.x + c * RISE.w;
      if (k === 'b') return; // (crust that breathes: riseArt.ts drawBreath, still gray)
      if (k === 'o') { stamp(g, 'stump', x, Y - TOP); mirrored(g, 'stump', x + RISE.w, Y - TOP); return; }
      const y = Y - TOP - Math.sin(Math.min(1, bump.get(`${f}:${c}`) ?? 0) * Math.PI) * 5, kind = k === 'k' || k === 'f' ? 'last' : k === 't' || (k === 'n' && run.free) ? 'thin' : 'solid', shut = run.shuts.find((q) => q.f === f && q.c === c), weak = run.weak[f] === c;
      if (openAt(run, f, c) || weak) {
        stamp(g, `${kind}-l`, x, y); stamp(g, `${kind}-r`, x + RISE.w - 22, y);
        // (crusting over: it grows in from both sides)
        if (shut && !(weak && shut.t >= RISE.close)) teeth(g, x + RISE.w / 2, Y, (RISE.hole / 2) * Math.min(1, shut.t / RISE.close), weak ? 'tooth' : 'tooth-cold', 0);
        return;
      }
      stamp(g, kind === 'last' ? 'last' : `${kind}-${(c + f) % 2 ? 'a' : 'b'}`, x, y);
    });
  }
}
/** the two that come in from a hole's rims, so long; `late`: how they shiver in their last second */
function teeth(g: G, m: number, Y: number, long: number, n: 'tooth' | 'tooth-cold', late: number): void { const k = long / 48; if (k <= 0) return; const half = RISE.hole / 2 + 3; stamp(g, n, m - half, Y - 1 + late, k); mirrored(g, n, m + half, Y - 1 - late, k); }
export function paintGrown(g: G, row: RiseRow, ys: readonly number[], run: RiseRun, easy: boolean, tread: number, at: number, t: number): void {
  const life = (easy ? HEAL.openEasy : HEAL.open) + run.grace;
  for (let f = 1; f < ys.length; f++) {
    const c = run.holes[f], w = run.weak[f], Y = ys[f];
    if (c >= 0) { if (healsAt(row, f)) teeth(g, row.x + (c + 0.5) * RISE.w, Y, 6 + 40 * Math.min(1, run.age[f] / life), 'tooth', run.age[f] > life - 1 ? 1.6 * Math.sin(t * 40) : 0); }
    else if (w >= 0) { const on = f === at ? tread : 0; stamp(g, 'grown', row.x + (w + 0.5) * RISE.w - 62 + (on > 0 ? 1.4 * on * Math.sin(t * 46) : 0), Y - TOP + on * 7); }
  }
}
/** the shaft, as its crusts were last laid: how much room is over a floor, and which way he can look */
let shaft: { x: number; w: number; ys: readonly number[] } = { x: 0, w: 420, ys: [] };
const roomOver = (y: number): number => { const f = shaft.ys.findIndex((q) => Math.abs(q - y) < 40), up = shaft.ys[f + 1]; return f < 0 || up === undefined ? Infinity : shaft.ys[f] - up; };
type Body = 'stuck' | 'plug' | 'sits' | 'loaf' | 'flies';
/** where his head sits on each body (px from its point), and how far it leans */
const HEAD: Record<Body, readonly [number, number, number]> = { stuck: [14, -80, 0], plug: [12, -80, -0.05], sits: [12, -80, 0], loaf: [30, -46, 0], flies: [4, -14, 0] };
/** THE OCELOT. Stuck by the belly he is ashamed, then cross, and he swells and shakes; popped free he flies, startled; then he sits, or lies like a loaf where the next floor is low; he looks into a hole, sits in one as its lid, and waves out of the last.
 *  In a hole q.y is 26 under the floor's top. He turns to the middle of the shaft, and what of him is wider than that is behind its wall */
export function paintCat(g: G, q: { phase: string; t: number; x: number; y: number; vy: number }, sticks: number, t: number, edge: boolean): void {
  const flies = q.phase === 'flies', held = q.phase === 'stuck' || q.phase === 'comes' || q.phase === 'lid' || q.phase === 'waves', floor = held ? q.y - 26 : q.y, b: Body = flies ? 'flies' : q.phase === 'waves' ? 'plug' : held ? 'stuck' : roomOver(floor) < 200 ? 'loaf' : 'sits';
  const u = q.phase === 'stuck' ? Math.min(1, q.t / sticks) : 0, looks = q.phase === 'waits' || (edge && q.phase === 'friend'), face: Name = flies || (q.phase === 'sits' && q.t < 0.9) ? 'face-wow' : looks ? 'face-down' : q.phase === 'waves' ? 'face-wave' : q.phase === 'comes' || (q.phase === 'stuck' && u < 0.42) ? 'face-shy' : q.phase === 'stuck' ? 'face-cross' : 'face-glad';
  const big = 1 + 0.14 * u * u, shake = u > 0.3 ? Math.sin(t * 60) * 3 * u : 0, glad = face === 'face-glad' && !held, hop = glad && q.phase === 'sits' ? Math.abs(Math.sin(t * 3)) * 3 : 0, breath = flies ? 0 : 0.012 * Math.sin(t * 2.1), left = q.x > shaft.x + shaft.w / 2 + 10 ? -1 : 1, [hx, hy, ha] = HEAD[b];
  g.save(); if (!flies) { g.beginPath(); g.rect(shaft.x, floor - 400, shaft.w, 800); g.clip(); }
  g.translate(q.x + shake, (flies ? q.y - 44 : floor) - hop); g.rotate(flies ? q.t * 7 : q.phase === 'comes' ? 0.05 * Math.sin(t * 5) : 0); g.scale(left * big * (flies ? 0.88 : 1 - breath), big * (flies ? 0.88 : 1 + breath));
  if (b === 'plug') { g.save(); g.translate(52, -30); g.rotate(0.36 + 0.34 * Math.sin(t * 7)); stamp(g, 'cat-arm', 0, 0); g.restore(); }
  stamp(g, `cat-${b}`, 0, 0); const down = looks ? 1 : 0; g.translate(hx + down * (b === 'loaf' ? 14 : 22), hy + down * (b === 'loaf' ? 8 : 18) + (flies ? 0 : 0.8 * Math.sin(t * 2.1 + 0.6))); g.rotate(ha + down * 0.24 + (flies ? 0 : 0.025 * Math.sin(t * 1.3) + (glad ? 0.03 * Math.sin(t * 3) : 0))); stamp(g, face, 0, 0); g.restore();
}
/** one shape of smoke about (0, 0), `k` as large as it is painted */
export const paintSmoke = (g: G, kind: 'ring' | 'sausage' | 'square' | 'egg', k: number): void => stamp(g, kind, -80 * k, -50 * k, k, k);
/** what of the world is on the canvas, from top to bottom (y): nothing is laid that nobody sees */
function seen(g: G): [number, number] { const m = g.getTransform?.(); return m && m.d > 0 && g.canvas ? [-m.f / m.d - 4, (g.canvas.height - m.f) / m.d + 4] : [-Infinity, Infinity]; }
/** THE WALL BEHIND HIM, from y0 down to y1, in three stretches that part at `at` (the upper y first): stone the sun has bleached, an old sea floor, and the mountain's black columns with fire in their joints. Each lies over the one under it with a
 *  torn edge. False till it is in */
export function paintBack(g: G, x: number, w: number, y0: number, y1: number, at: readonly [number, number]): boolean {
  if (!inRise() || !wall?.complete || !wall.naturalWidth) return false; const H = 1024, Z = 1.5, [v0, v1] = seen(g), ends = [y0, Math.max(y0, Math.min(y1, at[0])), Math.max(y0, Math.min(y1, at[1])), y1];
  for (const k of [2, 1, 0]) { // (the lowest first)
    const top = ends[k], end = ends[k + 1], col = (2 - k) * 630; if (end <= top) continue;
    for (let b = end; b > Math.max(top, v0); b -= H) { const p = Math.max(b - H, top, v0), q = Math.min(b, v1); if (q > p) g.drawImage(wall, col, (p - b + H) * Z, 630, (q - p) * Z, x, p, w, q - p + 0.4); }
    if (k < 2 && end < y1 && end > v0 - 70 && end < v1) g.drawImage(wall, k === 1 ? 0 : 630, 1536, 630, 105, x, end - 0.4, w, 70);
  }
  return true;
}
/** a bit that flies as a thin crust breaks, about (0, 0), so large */
export const paintBit = (g: G, s: number): void => { const k = s / 14; stamp(g, `chip${(Math.round(s * 7) % 3) as 0 | 1 | 2}`, -9 * k, -8 * k, k, k); };
/** THE HEAT in one line of holes, its middle at x, from its foot up to its head: a slow breath in curls out of one hole, a white rush out of two. Steam and light, no red: lava costs a heart, this never does.
 *  `foot_`, `head_`: how much of it is there at its two ends (0 to 1) */
export function paintHeat(g: G, x: number, foot: number, head: number, strong: boolean, t: number, foot_: number, head_: number): void {
  const [sx, sy, sw] = RISE_ART[strong ? 'rush' : 'breath'], H = 480, tall = Math.min(BOIL, Math.round((foot - head) * 2)), c = boiler();
  if (tall < 4 || !c) return;
  // (put together on a canvas of its own, dot on dot, and thinned out there toward its two ends: tile by tile on the picture a line stood wherever two met)
  const run = Math.round((t * (strong ? 1240 : 124)) % H); c.globalCompositeOperation = 'copy'; let first = true;
  for (let a = -run; a < tall; a += H) { const p = Math.max(0, a), q = Math.min(tall, a + H); if (q <= p) continue; c.drawImage(im!, sx, sy + p - a, sw, q - p, 0, p, sw, q - p); if (first) { first = false; c.globalCompositeOperation = 'source-over'; } }
  c.globalCompositeOperation = 'destination-out';
  for (const [end, k, long] of [[0, head_, 190], [1, foot_, 130]] as const) if (k < 1) { const n = Math.min(long, tall); c.globalAlpha = 1 - k; c.drawImage(fader!, 0, end ? 64 : 0, 4, 64, 0, end ? tall - n : 0, sw, n); }
  c.globalAlpha = 1; g.drawImage(c.canvas, 0, 0, sw, tall, x - 60 + (strong ? 0 : 2.5 * Math.sin(t * 1.1)), foot - tall / 2, 120, tall / 2);
}
/** (as high as two storeys and the way out over them, in dots) */
const BOIL = 1500;
let boil: CanvasRenderingContext2D | null = null, fader: HTMLCanvasElement | null = null;
function boiler(): CanvasRenderingContext2D | null {
  if (!boil) {
    const a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = 240; a.height = BOIL; b.width = 4; b.height = 128; const f = b.getContext('2d'); if (!f) return null;
    for (const [y0, y1] of [[0, 64], [128, 64]] as const) { const q = f.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(0.5, 'rgba(0,0,0,.5)'); q.addColorStop(1, 'rgba(0,0,0,0)'); f.fillStyle = q; f.fillRect(0, Math.min(y0, y1), 4, 64); }
    fader = b; boil = a.getContext('2d');
  }
  return boil;
}
/** the floor beside a hole that blows: it glows from x0 to x1, its top at y */
export const paintWarm = (g: G, x0: number, x1: number, y: number): void => stamp(g, 'glow', x0 - 6, y - 7, (x1 - x0 + 12) / 90);
/** the shaft's own wall, 44 wide from x on and down from y0 to y1: columns, whole and without a joint to climb; its outside is torn. `right`: the one at his right hand. `head`: its top is out in the open */
export function paintSide(g: G, x: number, w: number, y0: number, y1: number, right: boolean, head: boolean, v0: number, v1: number): void {
  const [sx, sy, sw] = RISE_ART.side, H = 240; g.save(); if (right) { g.translate(x, 0); g.scale(-1, 1); } else g.translate(x + w, 0);
  for (let a = Math.floor(Math.max(y0, v0) / H) * H; a < Math.min(y1, v1); a += H) { const p = Math.max(a, y0), q = Math.min(a + H, y1); if (q > p) g.drawImage(im!, sx, sy + (p - a) * 2, sw, (q - p) * 2, -68, p, 68, q - p + 0.4); }
  if (head && y0 > v0 - 60) stamp(g, 'cap', -68, y0 - 10); g.restore();
}
