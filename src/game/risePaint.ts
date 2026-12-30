/**
 * risePaint: 9-2'S OCELOT, ITS CRUST AND ITS SMOKE IN PAINT (ART-W6, 12-26; reference/art/w9-rise; ENG-W5G's wishes 1 to 3). riseArt.ts asks here first; on a gray stage, and till the pictures are in, it draws its plain shapes.
 *   The crust says it by its shape: what holds is whole, flat black stone with the blunt heads of its columns under it; what breaks is a thin shell of pale ash in cracked plates that hangs in flakes; what has grown back is thinner
 *   still, cracked and warm from inside, never flat black. The last floor is the black stone, lighter, with one great dent in its underside where somebody round has been up against it.
 */
import { trackAtlas } from './atlasLoader.ts';
import { setSunk } from './skyHours.ts';
import { HEAL, healsAt, linesOf, openAt, RISE, type RiseRow, type RiseRun } from './riseHeat.ts';
import { RISE_ART } from './risePaintData.ts';

type G = CanvasRenderingContext2D;
type Name = keyof typeof RISE_ART;
let im: HTMLImageElement | null = null, wall: HTMLImageElement | null = null, fire: HTMLImageElement | null = null, there = false, painted = false;
function load(): boolean {
  if (typeof Image === 'undefined') return false;
  if (!im) { im = new Image(); trackAtlas(im, new URL('../assets/w9/w9-rise.webp', import.meta.url).href, () => { there = true; }, () => { im = null; }, () => { im = null; there = false; }); }
  if (!wall) { wall = new Image(); trackAtlas(wall, new URL('../assets/w9/w9-rise-wall.webp', import.meta.url).href, () => {}, () => { wall = null; }, () => { wall = null; }); }
  if (!fire) { fire = new Image(); trackAtlas(fire, new URL('../assets/w9/w9-rise-fire.webp', import.meta.url).href, () => {}, () => { fire = null; }, () => { fire = null; }); }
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
/** the shaft that is played: how much room is over a floor, which way the ocelot can look, and where its left wall is broken open (y of each hole's top) */
let shaft: { x: number; w: number; ys: readonly number[]; windows: readonly number[]; /** ... and where it stands open over the rest (y, top and foot) */ open: readonly [number, number] | null } = { x: 0, w: 420, ys: [], windows: [], open: null };
export function knowShaft(row: RiseRow & { /** the floors under which its left wall is broken open, a look out: a picture, no way */ windows?: readonly number[] }, ys: readonly number[]): void { if (shaft.ys !== ys) shaft = { x: row.x, w: row.floors[0].cells.length * RISE.w, ys, windows: (row.windows ?? []).filter((f) => f < ys.length).map((f) => ys[f] + 55), open: row.rest !== undefined && row.rest + 2 < ys.length ? [ys[row.rest + 2] + RISE.thick, ys[row.rest]] : null }; }
const roomOver = (y: number): number => { const f = shaft.ys.findIndex((q) => Math.abs(q - y) < 40), up = shaft.ys[f + 1]; return f < 0 || up === undefined ? Infinity : shaft.ys[f] - up; };
let inHole = false;
type Body = 'stuck' | 'plug' | 'sits' | 'loaf' | 'flies';
/** where his head sits on each body (px from its point), and how far it leans */
const HEAD: Record<Body, readonly [number, number, number]> = { stuck: [14, -80, 0], plug: [12, -80, -0.05], sits: [12, -80, 0], loaf: [30, -46, 0], flies: [4, -14, 0] };
/** THE OCELOT. Stuck by the belly he is ashamed, then cross, and he swells and shakes; popped free he flies, startled; then he sits, or lies like a loaf where the next floor is low; he looks into a hole, sits in one as its lid, and waves out of the last.
 *  In a hole q.y is 26 under the floor's top. He turns to the middle of the shaft, and what of him is wider than that is behind its wall */
export function paintCat(g: G, q: { phase: string; t: number; x: number; y: number; vy: number }, sticks: number, t: number, edge: boolean): void {
  inHole = q.phase === 'lid' || (inHole && q.phase === 'waits'); // (woken in the hole he sits in, he goes up out of it as he is)
  const flies = q.phase === 'flies', held = inHole || q.phase === 'stuck' || q.phase === 'comes' || q.phase === 'waves', floor = held ? q.y - 26 : q.y, b: Body = flies ? 'flies' : q.phase === 'waves' ? 'plug' : held ? 'stuck' : roomOver(floor) < 200 ? 'loaf' : 'sits';
  const u = q.phase === 'stuck' ? Math.min(1, q.t / sticks) : 0, looks = q.phase === 'waits' || (edge && q.phase === 'friend'), face: Name = flies || (q.phase === 'sits' && q.t < 0.9) ? 'face-wow' : looks ? 'face-down' : q.phase === 'waves' ? 'face-wave' : q.phase === 'comes' || (q.phase === 'stuck' && u < 0.42) ? 'face-shy' : q.phase === 'stuck' ? 'face-cross' : 'face-glad';
  const big = 1 + 0.14 * u * u, shake = u > 0.3 ? Math.sin(t * 60) * 3 * u : 0, glad = face === 'face-glad' && !held, hop = glad && q.phase === 'sits' ? Math.abs(Math.sin(t * 3)) * 3 : 0, breath = flies ? 0 : 0.012 * Math.sin(t * 2.1), left = q.x > shaft.x + shaft.w / 2 + 10 ? -1 : 1, [hx, hy, ha] = HEAD[b];
  g.save(); if (!flies) { g.beginPath(); g.rect(shaft.x, floor - 400, shaft.w, 800); g.clip(); }
  g.translate(q.x + shake, (flies ? q.y - 44 : floor) - hop); g.rotate(flies ? q.t * 7 : q.phase === 'comes' ? 0.05 * Math.sin(t * 5) : 0); g.scale(left * big * (flies ? 0.88 : 1 - breath), big * (flies ? 0.88 : 1 + breath));
  if (b === 'plug') { g.save(); g.translate(43, -36); g.rotate(-0.06 + 0.2 * Math.sin(t * 7)); /* (high, over the head of whoever stands beside him: the lead, 12-28; its foot behind his shoulder, or the paw floats) */ stamp(g, 'cat-arm', 0, 0); g.restore(); }
  stamp(g, `cat-${b}`, 0, 0); const down = looks ? 1 : 0; g.translate(hx + down * (b === 'loaf' ? 14 : 22), hy + down * (b === 'loaf' ? 8 : 18) + (flies ? 0 : 0.8 * Math.sin(t * 2.1 + 0.6))); g.rotate(ha + down * 0.24 + (flies ? 0 : 0.025 * Math.sin(t * 1.3) + (glad ? 0.03 * Math.sin(t * 3) : 0))); stamp(g, face, 0, 0); g.restore();
}
/** one shape of smoke about (0, 0), `k` as large as it is painted */
const SMOKE = { ring: 'smoke-ring', sausage: 'smoke-sausage', square: 'smoke-square', egg: 'smoke-egg' } as const; // (whole names: put together, artUse took World 9's unused smoke-crack for drawn)
export const paintSmoke = (g: G, kind: keyof typeof SMOKE, k: number): void => stamp(g, SMOKE[kind], 0, 0, k, k);
/** what of the world is on the canvas, from top to bottom (y): nothing is laid that nobody sees */
function seen(g: G): [number, number] { const m = g.getTransform?.(); return m && m.d > 0 && g.canvas ? [-m.f / m.d - 4, (g.canvas.height - m.f) / m.d + 4] : [-Infinity, Infinity]; }
/** THE WALL BEHIND HIM, from y0 down to y1, in three stretches that part at `at` (the upper y first): stone the sun has bleached, an old sea floor, and the mountain's black columns with fire in their joints. Each lies over the one under it with a
 *  torn edge. False till it is in */
export function paintBack(g: G, x: number, w: number, y0: number, y1: number, at: readonly [number, number]): boolean {
  if (!inRise() || !wall?.complete || !wall.naturalWidth) return false; const H = 1024, Z = 1.5, [v0, v1] = seen(g), ends = [y0, Math.max(y0, Math.min(y1, at[0])), Math.max(y0, Math.min(y1, at[1])), y1];
  if (v0 > -Infinity) setSunk((y1 - 260 - (v0 + v1) / 2) / Math.max(1, y1 - y0 - 260));
  for (const k of [2, 1, 0]) { // (the lowest first)
    const top = ends[k], end = ends[k + 1], col = (2 - k) * 630; if (end <= top) continue;
    for (let b = end; b > Math.max(top, v0); b -= H) { const p = Math.max(b - H, top, v0), q = Math.min(b, v1); if (q > p) g.drawImage(wall, col, (p - b + H) * Z, 630, (q - p) * Z, x, p, w, q - p + 0.4); }
    if (k < 2 && end < y1 && end > v0 - 70 && end < v1) g.drawImage(wall, k === 1 ? 0 : 630, 1536, 630, 105, x, end - 0.4, w, 70);
  }
  return true;
}
/** CRUST THAT BREATHES: its two halves, plates that lie over one another, slide out of the rims and back into them; `out` 0 to 1 */
export function paintBreath(g: G, x: number, Y: number, out: number): void {
  g.save(); g.beginPath(); g.rect(x, Y - 10, RISE.w, 44); g.clip(); const in_ = 70 * (1 - out); stamp(g, 'breathe', x - in_, Y - TOP); mirrored(g, 'breathe', x + RISE.w + in_, Y - TOP); g.restore();
}
/** what stands on the balcony, of the shaft's own columns with their feet on the slab: its two stairs, and the tall rock at its end that goes up out of the picture */
export function paintStand(g: G, x: number, w: number, y: number, h: number, v0: number, v1: number): void {
  if (y + h + 20 < v0 || y - 20 > v1) return;
  if (h > 200) paintSide(g, x + w - 44, 44, y, y + h + 6, false, true, v0, v1); else if (w > 100) stamp(g, 'step-high', x - 4, y - 5); else stamp(g, 'step-low', x - 4, y - 5, 1, 1.13);
}
/** THE FIRE in the last chimney, one tall flame of our own painted fire (reference/art/w9-rise/flame.py): eight pictures, twelve a second, in which the long tongues climb. First it stands low at its foot and grows with `u`, till its tip comes through the hole over it (sideways its foot is under the picture); then it is up to the
 *  roof in a blink (`u` again) and spreads to both sides under the stone; at its end it sinks as fast (`k`) */
export function paintFire(g: G, x: number, foot: number, top: number, burns: boolean, u: number, k: number, t: number): void {
  if (!fire?.complete || !fire.naturalWidth) return; const f = Math.floor(t * 12) % 8, a = g.globalAlpha, tall = foot - top, up = Math.min(u, k * 2), h = burns ? tall * up : 150 * (0.35 + 1.1 * u); if (burns) k = 1; if (h < 8) return;
  g.globalAlpha = a * k * (0.8 + 0.2 * Math.sin(t * 21)); g.drawImage(fire, 1, 1164, 94, 94, x - 200, foot - h - 70, 400, h + 130); g.globalAlpha = a * k;
  if (!burns || up < 0.99) g.drawImage(fire, f * 225, 936, 225, 225, x - 75, foot - h + 4, 150, h);
  else { g.drawImage(fire, f * 225, 0, 225, 750, x - 75, top + 60, 150, tall - 60); g.drawImage(fire, (f % 4) * 450, 752 + (f >> 2) * 92, 450, 90, x - 150, top, 300, 60 + 0.4); }
  g.globalAlpha = a;
}
/** the steam out of the last hole, over to where he stands (`d`: right or left); `shut` (s) since somebody sits in it: two last puffs out at his sides */
export function paintPlume(g: G, x: number, Y: number, shut: number, d: number, t: number): void {
  g.save();
  if (shut < 0) { g.translate(x, Y + 4); g.scale(d * (1 + 0.03 * Math.sin(t * 5)), 1 + 0.04 * Math.sin(t * 3.1)); stamp(g, 'smoke-plume', 0, 0); for (let k = 0; k < 4; k++) { const u = (t * 0.7 + k / 4) % 1; g.globalAlpha = 0.9 * Math.sin(u * Math.PI); stamp(g, 'smoke-puff', -34 + k * 22 + 80 * u * u, -10 - 150 * u, 1 + u, 1 + u); } }
  else if (shut < 0.7) { const u = shut / 0.7; g.globalAlpha = 1 - u; for (const k of [-1, 1]) for (const n of [0, 1]) stamp(g, 'smoke-puff', x + k * (62 + 34 * u + 18 * n), Y - 8 - 22 * u * (n + 0.5), 1 - 0.3 * n + 0.5 * u, 1 - 0.3 * n + 0.5 * u); }
  g.restore();
}
/** the little one, its middle at x, y, looking right (1) or left; its beak goes, and in the rush its wings */
export const paintChick = (g: G, x: number, y: number, look: number, flies: boolean, glad: boolean, t: number): void => { g.save(); g.translate(x, y); g.scale(look, 1); stamp(g, flies ? (Math.floor(t * 16) % 2 ? 'chick-flap-0' : 'chick-flap-1') : glad ? 'chick-rush' : 'chick-calls', -29, -30); g.restore(); };
/** its mother's bag nest, hung at (0, 0) by its cord: she calls, or has it beside her */
export const paintNest = (g: G, look: number, home: boolean): void => { g.save(); g.scale(look, 1); stamp(g, home ? 'nest-home' : 'nest-calls', -58, -34); g.restore(); };
/** a wall across one storey, 20 wide, from Y down to F; and the still light over the old gap beside it, its middle at m */
export function paintLowWall(g: G, x: number, Y: number, F: number, m: number): void { stamp(g, 'gap', m - 85, F - 170, 1, 1); stamp(g, 'lowwall', x - 4, Y - 5, 1, (F - Y) / 135); }
/** a noon cloud, its middle at x, y */
export const paintCloud = (g: G, x: number, y: number, small: boolean): void => stamp(g, small ? 'smoke-cloud-1' : 'smoke-cloud-0', x, y);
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
  // (its color: amber where it comes from, pale where it goes)
  c.globalCompositeOperation = 'source-atop'; c.globalAlpha = strong ? 0.62 : 0.8; c.drawImage(dyes!, 0, 0, 4, 128, 0, 0, sw, tall); c.globalAlpha = 1;
  c.globalCompositeOperation = 'destination-out';
  for (const [end, k, long] of [[0, head_, 190], [1, foot_, 130]] as const) if (k < 1) { const n = Math.min(long, tall); c.globalAlpha = 1 - k; c.drawImage(fader!, 0, end ? 64 : 0, 4, 64, 0, end ? tall - n : 0, sw, n); }
  c.globalAlpha = 1; g.drawImage(c.canvas, 0, 0, sw, tall, x - 60 + (strong ? 0 : 2.5 * Math.sin(t * 1.1)), foot - tall / 2, 120, tall / 2);
}
/** (as high as two storeys and the way out over them, in dots) */
const BOIL = 1500;
let boil: CanvasRenderingContext2D | null = null, fader: HTMLCanvasElement | null = null, dyes: HTMLCanvasElement | null = null;
function boiler(): CanvasRenderingContext2D | null {
  if (!boil) {
    const a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = 240; a.height = BOIL; b.width = 4; b.height = 128; const f = b.getContext('2d'); if (!f) return null;
    for (const [y0, y1] of [[0, 64], [128, 64]] as const) { const q = f.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(0.5, 'rgba(0,0,0,.5)'); q.addColorStop(1, 'rgba(0,0,0,0)'); f.fillStyle = q; f.fillRect(0, Math.min(y0, y1), 4, 64); }
    const d = document.createElement('canvas'); d.width = 4; d.height = 128; const h = d.getContext('2d'); if (!h) return null; const q = h.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, '#fffaf0'); q.addColorStop(0.4, '#ffecc8'); q.addColorStop(1, '#ffa44c'); h.fillStyle = q; h.fillRect(0, 0, 4, 128); dyes = d;
    fader = b; boil = a.getContext('2d');
  }
  return boil;
}
/** NOON FALLS IN: under every hole he has made a broad warm light, soft at its sides, down to the next floor and flat on it. So the dark shaft grows brighter with each hole. Where a roof's own light is the answer (paintDay) it is paler, and in a
 *  line that blows the heat is the stronger of the two */
export function paintNoon(g: G, row: RiseRow, ys: readonly number[], run: RiseRun, /** a hole somebody sits in: no light goes by him */ shut?: { f: number; c: number }): void {
  const [v0, v1] = seen(g), lines = linesOf(run); let any = false; const a = g.globalAlpha;
  for (let f = 1; f < ys.length; f++) {
    const c = run.holes[f], Y = ys[f] + 3, F = ys[f - 1]; if (c < 0 || F < v0 || Y > v1 || (shut && shut.f === f && shut.c === c)) continue;
    let roof = f; while (roof < ys.length - 1 && row.floors[roof - 1].up < RISE.high) roof++; const cells = row.floors[roof - 1].cells, hint = /[hqm]/.test(cells) || (/p/.test(cells) && !/^p+$/.test(cells)), blows = lines.some((q) => q.n > 1 && q.c === c && f <= q.top && f > q.top - q.n), x = row.x + (c + 0.5) * RISE.w;
    if (!any) { any = true; g.save(); g.globalCompositeOperation = 'lighter'; }
    g.globalAlpha = a * (blows ? 0.22 : hint ? 0.42 : 0.72) * (run.last === c ? Math.min(1, run.since / 0.5) : 1); stamp(g, 'noon', x - 100, Y, 1, (F - Y) / 160); if (!openAt(run, f - 1, c) && f > 1 ? row.floors[f - 2].cells[c] !== 'o' : true) stamp(g, 'pool', x - 95, F - 11);
  }
  if (any) g.restore();
}
/** HIS SHADOW on a floor under the hole he sits in: his own outline, ears and tail, in a round of the light that comes by him (riseSeat.ts); `m` its middle, Y the floor */
export function paintShade(g: G, m: number, Y: number, t: number): void { g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 2; k++) { stamp(g, 'halo', m - 95, Y - 104); stamp(g, 'pool', m - 95, Y - 11); } g.restore(); g.save(); g.translate(m, Y); g.scale(0.74, 0.7 + 0.02 * Math.sin(t * 2.1)); const a = g.globalAlpha; for (const k of [1, 0.35]) { g.globalAlpha = a * k; stamp(g, 'shade', -118, -108); } g.restore(); } // (once was a breath on that light wall, and it is the one sign this room lives by, held sideways: dark, as a shadow at noon is)
/** HE STANDS THERE, AND IT WORKS IN THE STONE over him (k, 0..1): it turns to what gives, cracked and warm from inside, more and more, and light leaks down out of it on to the floor F under it; near the end it shivers */
export function paintWorks(g: G, m: number, Y: number, F: number, k: number, t: number): void {
  const a = g.globalAlpha, late = Math.max(0, k - 0.55) / 0.45, dx = 1.6 * late * Math.sin(t * 46); g.save(); g.globalAlpha = a * Math.min(1, k * 1.25); stamp(g, 'grown', m - 62 + dx, Y - TOP);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * k * (0.42 + 0.08 * Math.sin(t * (4 + 6 * k))); const top = Y + RISE.thick - 10; stamp(g, 'noon', m - 80, top, 0.8, (F - top) / 160); stamp(g, 'pool', m - 95, F - 11); g.restore();
}
/** THERE: a thin place in a high roof lets the day in, narrow, cool and pale, soft at its sides, from the roof's underside down to the lowest floor, where it is gone; `m` its middle */
export const paintDay = (g: G, m: number, Y: number, F: number): void => stamp(g, 'day', m - 55, Y, 1, (F - Y) / 160);
/** ... and a breath of it on each floor under it, with no edge */
export const paintDayOn = (g: G, m: number, Y: number): void => stamp(g, 'daypool', m - 75, Y - 12);
/** the floor beside a hole that blows: it glows from x0 to x1, its top at y */
export const paintWarm = (g: G, x0: number, x1: number, y: number): void => stamp(g, 'glow', x0 - 6, y - 7, (x1 - x0 + 12) / 90);
/** the shaft's own wall, 44 wide from x on and down from y0 to y1: columns, whole and without a joint to climb; its outside is torn. `right`: the one at his right hand. `head`: its top is out in the open */
export function paintSide(g: G, x: number, w: number, y0: number, y1: number, right: boolean, head: boolean, v0: number, v1: number, /** the bare rock alone, laid behind it: no torn edge at a hole, no head */ bare = false): void {
  const [sx, sy, sw] = RISE_ART.side, H = 240; g.save(); if (right) { g.translate(x, 0); g.scale(-1, 1); } else g.translate(x + w, 0);
  // (from one hole that looks out to the next, each stretch going on from the hole over it)
  const holes = right ? [] : shaft.windows.filter((q) => q > y0 && q + 156 < y1).map((q) => q - 20).sort((p, q) => p - q); let from = y0, slip = 0;
  const ends = !right && shaft.open && Math.abs(y1 - shaft.open[0]) < 4 ? y1 - 10 : y1;
  for (const to of [...holes, ends]) {
    for (let a = Math.floor((Math.max(from, v0) - slip) / H) * H + slip; a < Math.min(to, v1); a += H) { const p = Math.max(a, from), q = Math.min(a + H, to); if (q > p) g.drawImage(im!, sx, sy + (p - a) * 2, sw, (q - p) * 2, -68, p, 68, q - p + 0.4); }
    if (to < ends) { if (!bare && to < v1 && to + 200 > v0) { stamp(g, 'rim', -21, to + 15, 1, 0.504); stamp(g, 'window', -68, to); g.save(); g.globalCompositeOperation = 'lighter'; stamp(g, 'spill', 0, to - 4); g.restore(); } from = to + 156; slip = to - 60; }
  }
  if (bare) { g.restore(); return; }
  // (it stands open over the rest: broken off above, and the wall behind broken through all along)
  if (!right && shaft.open && Math.abs(y1 - shaft.open[0]) < 4 && y1 > v0 - 300 && y1 < v1 + 60) { const h = shaft.open[1] - y1; stamp(g, 'rim', -21, y1 - 2, 1, (h + 4) / 250); stamp(g, 'torn', -68, y1 - 10); }
  if (head && y0 > v0 - 60) stamp(g, 'cap', -68, y0 - 10); g.restore();
}
