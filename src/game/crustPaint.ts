/**
 * crustPaint: 9-5'S CRUST IN PAINT (ART-W6, 12-25; reference/art/w9-crust). The step that is hot: light, round, it bulges, sags under him and drips; the step that is cold: dark, flat and cut square out of World 9's
 * columns. So they are told apart without their color, by light, shape and movement. A wall that is whole has a little green on its steps: they turn no more. On a stage that is not gray flipPiece.ts draws these in its own
 * places; till the sheet is in, its flat shapes. Three dots are one px of the world.
 */
import { trackAtlas } from './atlasLoader.ts';
import { drawLavaW9, drawTrembleW9, inW9, stampW9, wearW9 } from './w9Paint.ts';

type G = CanvasRenderingContext2D;
const AT = {
  ledge: [0, 0, 516, 276],
  lift: [520, 0, 312, 276],
  nub: [836, 0, 300, 234],
  'ball-hot': [0, 280, 228, 228],
  'ball-light': [232, 280, 228, 228],
  'ball-cold': [464, 280, 228, 228],
  two: [696, 280, 300, 198],
  hot0: [0, 512, 354, 192],
  hot1: [358, 512, 354, 192],
  hot2: [716, 512, 354, 192],
  hot3: [0, 708, 354, 192],
  post: [358, 708, 120, 180],
  turna: [482, 708, 372, 168],
  turnb: [858, 708, 372, 168],
  cold0: [0, 904, 312, 132],
  cold1: [316, 904, 312, 132],
  cold2: [632, 904, 312, 132],
  puff: [948, 904, 132, 132],
  root: [0, 1040, 228, 102],
  eyes: [232, 1040, 156, 102],
  brows: [392, 1040, 156, 102],
  shut: [552, 1040, 156, 102],
  waking: [712, 1040, 156, 102],
  'lift-lit': [872, 1040, 120, 84],
  drop: [0, 1146, 300, 60],
  pupil: [304, 1146, 30, 30],
} as const satisfies Record<string, readonly [number, number, number, number]>;
type Name = keyof typeof AT;
let im: HTMLImageElement | null = null, there = false, painted = false;
function load(): boolean {
  if (!im && typeof Image !== 'undefined') { im = new Image(); trackAtlas(im, new URL('../assets/w9/w9-crust.webp', import.meta.url).href, () => { there = true; }, () => { im = null; }, () => { im = null; there = false; }); }
  return there;
}
/** (said by its piece as a stage starts) */
export const wearCrust = (paint: boolean): void => { painted = paint; wearW9(paint); if (paint) { load(); inW9('ground'); } };
export const inCrust = (): boolean => painted && load() && inW9('ground');
/** a picture with its left upper corner at x, y; of it only what lies from `u` on, `du` wide, and `dv` high (px of the world) */
function stamp(g: G, n: Name, x: number, y: number, u = 0, du?: number, dv?: number): void { const [sx, sy, sw, sh] = AT[n], w = du ?? sw / 3 - u, h = dv ?? sh / 3; g.drawImage(im!, sx + u * 3, sy, w * 3, h * 3, x, y, w, h); }
/** which of the cold ones stands here: always the same one at one place */
const pick = (x: number, y: number): 0 | 1 | 2 => (Math.abs(Math.round(x / 64) * 7 + Math.round(y / 72) * 5) % 3) as 0 | 1 | 2;

/** ITS LAST SECOND (the lead, 12-30): the glow beats, three times in all (never faster), and it runs down in drops, more and more of them */
function paintGoing(g: G, sag: number, u: number): void {
  const a = g.globalAlpha, beat = 0.5 - 0.5 * Math.cos(u * 6 * Math.PI);
  g.globalAlpha = a * (0.25 + 0.65 * beat); g.fillStyle = '#fff6c4';
  g.beginPath(); g.ellipse(0, 5 + sag * 0.8, 44, 7.5, 0, 0, 7); g.fill();
  g.globalAlpha = a; g.lineWidth = 2; g.strokeStyle = '#a5360f'; g.fillStyle = '#ffb02e';
  for (let i = 0; i < 5; i++) { const q = u * 2.4 - i * 0.32, d = q - Math.floor(q); if (q <= 0) continue; const x = [-26, 18, -6, 34, -38][i], y = 26 + sag * 0.5 + 62 * d * d, r = 5.5 - 2.5 * d; g.globalAlpha = a * (1 - d * d); g.beginPath(); g.moveTo(x, y - r * 2.4); g.quadraticCurveTo(x + r * 1.5, y, x, y + r); g.quadraticCurveTo(x - r * 1.5, y, x, y - r * 2.4); g.fill(); g.stroke(); }
  g.globalAlpha = a;
}
/** a step, its top's middle at 0, 0. `hot` 0..1 how far it has given under him; `green` 0..1: it turns no more; `since` it last turned (s) */
export function paintStep95(g: G, x: number, y: number, red: boolean, hot: number, since: number, t: number, green: number, /** a foot under it: it holds him, whatever its color */ root: boolean, /** 0..1: its last second under him */ warn = 0): void {
  if (root && !red) stamp(g, 'root', -38, 20);
  if (red) {
    const f = `hot${Math.floor(t * 5) % 4}` as Name, sag = hot * 5 + warn * 7 /* (flipStep.ts sagOf) */, b = 1 + 0.05 * Math.sin(t * 3);
    if (sag < 0.5) { g.save(); g.scale(1, b); stamp(g, f, -59, -16); g.restore(); }
    // (it sags in its middle under him: slices, each leaning as the line does there)
    else for (let i = 0, N = 24, w = 118 / N; i < N; i++) { const at = (q: number) => sag * Math.max(0, 1 - ((q - 59) / 46) ** 2), a = i * w, d0 = at(a), d1 = at(a + w); g.save(); g.transform(1, (d1 - d0) / w, 0, 1, a - 59, d0 - 16); stamp(g, f, 0, 0, a, w + (i < N - 1 ? 0.5 : 0)); g.restore(); }
    if (warn > 0) paintGoing(g, sag, warn);
    // (the hot one sits IN its foot: the stone before it, or its drops hid it)
    if (root) { const q = 17 + sag * 0.5; stamp(g, 'root', -38, q); g.fillStyle = '#16111a'; g.fillRect(-33, q - 3.6, 66, 4.6); g.fillStyle = '#86828c'; g.fillRect(-31.8, q - 2.5, 63.6, 2.4); }
  } else {
    stamp(g, `cold${pick(x, y)}`, -52, -7);
    if (green > 0) { const h = 24 * green; g.save(); if (pick(x, y) === 1) g.scale(-1, 1); stampW9(g, 'alive', -40, 1 - h, 80, h); g.restore(); }
  }
  // (it hisses as it goes cold)
  if (!red && since < 0.5) { const u = since / 0.5, a = g.globalAlpha; g.globalAlpha = a * (1 - u) * 0.8; for (const s of [-1, 1]) { const z = 0.55 + 0.5 * u; g.save(); g.translate(s * (38 + 16 * u), 4 - 20 * u); g.scale(s * z, z); stamp(g, 'puff', -22, -22); g.restore(); } g.globalAlpha = a; }
}
/** the post under a step that has carried him up, from y0 down to y1 */
export function paintPost(g: G, x: number, y0: number, y1: number, /** each piece of it drawn so many times as long */ long = 1): void {
  g.save(); g.translate(0, y0); g.scale(1, long);
  for (let q = 0, end = (y1 - y0) / long; q < end; q += 60) { const h = Math.min(60, end - q); stamp(g, 'post', x - 20, q, 0, 40, h); }
  g.restore();
}
export const paintLedge = (g: G, x: number, y: number): void => stamp(g, 'ledge', x - 86, y - 24);
export const paintNub = (g: G, x: number, y: number): void => stamp(g, 'nub', x - 50, y - 22);
/** a ledge at a road's turn, from x on, so wide, its flat top at y: noon's own stone, warm and light, and dry grass on it (120 px as it is painted) */
export function paintTurn(g: G, x: number, y: number, w: number): void { const [sx, sy, sw, sh] = AT[pick(x, y) ? 'turna' : 'turnb'], k = w / 114; g.drawImage(im!, sx, sy, sw, sh, x - 5 * k, y - 15, (sw / 3) * k, sh / 3); }
/** THE LIFT, its top's middle at 0, 0: the step on the head of its own post, and light that runs up through the three points cut into that. `runs`: it waits for him, or carries him */
export function paintLift(g: G, x: number, y: number, t: number, runs: boolean): void {
  stamp(g, 'lift', x - 52, y - 7); if (!runs) return; const a = g.globalAlpha;
  for (let i = 0; i < 3; i++) { const u = (((t * 1.15 - (2 - i) * 0.2) % 1) + 1) % 1, k = u < 0.12 ? u / 0.12 : Math.max(0, 1 - (u - 0.12) / 0.5); { g.globalAlpha = a * (0.3 + 0.7 * k); stamp(g, 'lift-lit', x - 20, y + 26 + 13 * i); } }
  g.globalAlpha = a;
}
/** the two that have met: asleep, one against the other; the middle of their step's top at x, y. They breathe */
export function paintTwo(g: G, x: number, y: number, t: number): void { const b = 1 + 0.014 * Math.sin(t * 1.5); g.save(); g.translate(x, y + 2); g.scale(2 - b, b); stamp(g, 'two', -50, -62); g.restore(); }
/** the shadow of who comes down: `u` 0..1 how near it is */
export function paintDrop(g: G, x: number, y: number, u: number): void { const a = g.globalAlpha, w = 40 + 52 * u; g.globalAlpha = a * (0.35 + 0.5 * u); const [sx, sy, sw, sh] = AT.drop; g.drawImage(im!, sx, sy, sw, sh, x - w / 2, y - 6, w, 12); g.globalAlpha = a; }
/** the boulder, its middle at 0, 0: hot it turns with its way and looks where it means to go, cross; cold it sleeps; `wakes` 0..1: its cracks light again and one lid lifts */
export function paintBoulder(g: G, cold: boolean, wakes: number, turn: number, lx: number, ly: number): void {
  if (!cold) { g.save(); g.rotate(turn); stamp(g, 'ball-hot', -38, -38); g.restore(); stamp(g, 'ball-light', -38, -38); g.save(); g.translate(lx * 0.8, ly * 0.6 - 2); stamp(g, 'eyes', -26, -17); for (const s of [-1, 1]) stamp(g, 'pupil', s * 10.5 - 5 + lx * 0.62, -4 + ly * 0.5); stamp(g, 'brows', -26, -17); g.restore(); return; }
  stamp(g, 'ball-cold', -38, -38);
  if (wakes > 0) { const a = g.globalAlpha; g.globalAlpha = a * 0.55 * wakes * wakes; stamp(g, 'ball-hot', -38, -38); g.globalAlpha = a; }
  stamp(g, wakes > 0 ? 'waking' : 'shut', -26, -18);
}
const DEEP95: readonly (readonly [number, string])[] = [[0, '#76171b'], [0.26, '#5e131a'], [0.55, '#86241b'], [1, '#ab3a1b']];
let blob95: HTMLCanvasElement | undefined;
/** one slow bubble in the deep, drawn once: round, lit from below, a light rim over it */
function blob(): HTMLCanvasElement {
  if (blob95) return blob95;
  const c = blob95 = document.createElement('canvas'); c.width = c.height = 128; const b = c.getContext('2d')!;
  const d = b.createRadialGradient(64, 84, 6, 64, 64, 58); d.addColorStop(0, '#f08a2c'); d.addColorStop(0.45, '#cf4a1e'); d.addColorStop(1, '#8a1f1b'); b.fillStyle = d; b.beginPath(); b.arc(64, 64, 58, 0, 7); b.fill();
  b.strokeStyle = 'rgba(255,196,104,.75)'; b.lineWidth = 6; b.lineCap = 'round'; b.beginPath(); b.arc(64, 64, 46, 3.6, 4.7); b.stroke();
  return c;
}
/** what lives in the deep: slow bubbles that come up, grow, and are gone under the bright strip. One about every 90 px */
function deepLava95(g: G, y: number, x0: number, x1: number, y1: number, t: number): void {
  const im0 = blob(), a = g.globalAlpha;
  for (let k = Math.floor(x0 / 90) - 1; k * 90 < x1 + 40; k++) {
    const r = (k * 0.618034) % 1, q = r < 0 ? r + 1 : r, u = (t * (0.075 + 0.04 * q) + q * 5) % 1, by = y + 470 - 340 * u, s = (13 + 17 * q) * (0.55 + 0.45 * u) * (1 + 0.05 * Math.sin(t * 2.1 + k));
    if (by - s > y1) continue;
    g.globalAlpha = a * Math.min(1, u * 6) * Math.min(1, (1 - u) * 7) * 0.8; g.drawImage(im0, k * 90 + 50 * q + 7 * Math.sin(t * 0.7 + k * 2) - s, by - s, 2 * s, 2 * s);
  }
  g.globalAlpha = a;
}
/** the hot air over it, soft, and behind everything that stands there */
export function paintHaze95(g: G, y: number, x0: number, x1: number, t: number): void { const a = g.globalAlpha; g.globalAlpha = a * 0.4; for (let k = Math.ceil(x0 / 150); k * 150 < x1; k++) { const u = (t * 0.35 + k * 0.618) % 1; drawTrembleW9(g, k * 150 + ((k * 53) % 60), y - 6, u, t); } g.globalAlpha = a; }
/** the glowing rock below, its top at y */
export function paintLava95(g: G, y: number, x0: number, x1: number, y1: number, t: number): void {
  // (its strip is 124 deep under its top; its last red goes on down, darker, and then it glows from below: upright that is four tenths of the picture, and it lives)
  if (y1 > y + 120) {
    const d = g.createLinearGradient(0, y + 120, 0, Math.max(y + 460, y1)); for (const [k, c] of DEEP95) d.addColorStop(k, c); g.fillStyle = d; g.fillRect(x0, y + 120, x1 - x0, y1 - y - 120);
    if (y1 > y + 170 && x1 - x0 < 1500) deepLava95(g, y, x0, x1, y1, t);
  }
  drawLavaW9(g, x0, x1, y, Math.max(20, y1 - y), t);
}
