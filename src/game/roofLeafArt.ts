/**
 * roofLeafArt — THE ROOF LEAF and who sits in the dark, drawn (roofLeaf.ts, ENG-W6LEAF). Every picture is a NAMED STAND-IN (ROOF_FRAMES), at its true size
 * against Pokey (89 px), through the ONE lookup `pic`: a painted frame of the same name drops in there. Baked once as the stage starts and stamped: no
 * gradient, filter, clip or path made in a frame (PERFORMANCE-RULES §2). The lit water and its shaft are waterLightArt.ts's and openWaterArt.ts's.
 * The vine is the lightest thing in the picture: pale bark worn by claws. Its leaf hinges on the side AWAY from his way on, so open it never hides it.
 */
import type { Who } from './roofLeaf.ts';
import { layHour, skyHour, skyHourKey, thin } from './skyHours.ts'; // (ENG-W6A)

export const ROOF_FRAMES = {
  canopy: { w: 640, h: 420, n: 1, what: 'the shut roof: leaf over leaf, dark, ragged underneath; it runs on up out of the picture and repeats across' },
  bigLeaf: { w: 460, h: 176, n: 1, what: 'one leaf as big as a house, from under, its stalk (the hinge) at the left' },
  bigHole: { w: 560, h: 300, n: 1, what: 'the gap in the roof with noon in it, dark leaves hanging in round its rim' },
  dark: { w: 8, h: 8, n: 1, what: 'the plain dark over the shut roof, up out of the picture' },
  shutRoof: { w: 520, h: 120, n: 1, what: 'the same place shut: overlapped dark leaves, one thread of light between two' },
  vine: { w: 30, h: 640, n: 1, what: 'the vine, pale worn bark, claw marks low on it, a curled foot; as long as it hangs, taken from its foot up' },
  beam: { w: 150, h: 256, n: 1, what: 'one beam of noon, slanting, soft at both sides' },
  bit: { w: 16, h: 10, n: 1, what: 'a scrap of leaf coming down in the light as a heavy leaf starts to go' },
  eyes: { w: 34, h: 16, n: 3, what: 'two sleepy eyes in the dark: open, half shut, shut' },
  turtle: { w: 96, h: 60, n: 2, what: 'a big old turtle sitting, blinking in the light: eyes open, eyes shut' },
  heron: { w: 92, h: 150, n: 1, what: 'a heron standing' },
  heronPull: { w: 150, h: 104, n: 1, what: 'the heron hauling: feet dug in, leaning right back, neck out straight and low, the vine in its bill' },
  turtlePull: { w: 104, h: 66, n: 1, what: 'the turtle hauling: neck right out, somebody\'s tail in its beak, back feet dug in' },
  calf: { w: 136, h: 104, n: 2, what: 'the manatee\'s calf at the top of the water: looking up; hauling, eyes shut tight' },
  manatee: { w: 250, h: 160, n: 2, what: 'the old manatee\'s head and shoulders out of the water: chewing; the vine\'s end in her mouth' },
  firefly: { w: 44, h: 44, n: 1, what: 'Flicker: a firefly and his small glow' },
} as const;
export type RoofFrame = keyof typeof ROOF_FRAMES;
const DENSITY = 2;
const baked = new Map<string, HTMLCanvasElement>();
/** the hour they were made in (skyHours.ts): the leaves go its way, as everything in front of the sky does, and what falls through a hole is its light */
let madeIn = '';
const inHour = (g: CanvasRenderingContext2D, w: number, h: number) => { const hour = skyHour(); if (hour) layHour(g, hour.wood, 0, 0, w, h); };
/** THE ONE LOOKUP: the picture of this name, its i-th state */
export function pic(name: RoofFrame, i = 0): HTMLCanvasElement | null {
  if (madeIn !== skyHourKey()) { madeIn = skyHourKey(); baked.clear(); }
  const key = `${name}${i}`, had = baked.get(key);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const f = ROOF_FRAMES[name], c = document.createElement('canvas'), d = f.w > 200 ? 1.5 : DENSITY;
  c.width = Math.round(f.w * d);
  c.height = Math.round(f.h * d);
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(d, d);
  PAINT[name](g, f.w, f.h, i);
  baked.set(key, c);
  return c;
}
/** bake what a stage needs as it starts, never in play */
export function warmRoof(who: Iterable<Who>, pull = false): void {
  for (const n of ['canopy', 'bigLeaf', 'bigHole', 'dark', 'shutRoof', 'vine', 'beam', 'bit', 'eyes', ...new Set(who), ...(pull ? ['heronPull', 'turtlePull'] : [])] as RoofFrame[]) for (let i = 0; i < ROOF_FRAMES[n].n; i++) pic(n, i);
}
export function paintRoof(name: RoofFrame, i: number, g: CanvasRenderingContext2D): void { PAINT[name](g, ROOF_FRAMES[name].w, ROOF_FRAMES[name].h, i); }

type G = CanvasRenderingContext2D;
const INK = '#16241a';
const leaf = (g: G, x: number, y: number, w: number, h: number, a: number, col: string, vein: string, line = 3) => {
  g.save(); g.translate(x, y); g.rotate(a);
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(w * 0.18, -h * 0.8, w * 0.7, -h * 0.66, w, 0); g.bezierCurveTo(w * 0.7, h * 0.66, w * 0.18, h * 0.8, 0, 0); g.closePath();
  g.fillStyle = col; g.fill(); g.strokeStyle = INK; g.lineWidth = line; g.stroke();
  g.strokeStyle = vein; g.lineWidth = line * 0.8; g.beginPath(); g.moveTo(3, 0); g.lineTo(w * 0.94, 0);
  for (let k = 1; k < 8; k++) { const u = (k / 8) * w, t = h * 0.42 * Math.sin((k / 8) * Math.PI); g.moveTo(u, 0); g.quadraticCurveTo(u + w * 0.05, -t * 0.7, u + w * 0.11, -t); g.moveTo(u, 0); g.quadraticCurveTo(u + w * 0.05, t * 0.7, u + w * 0.11, t); }
  g.stroke(); g.restore();
};
const blob = (g: G, col: string, path: () => void, lw = 2.6) => { g.beginPath(); path(); g.closePath(); g.fillStyle = col; g.fill(); g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); };
const eye = (g: G, x: number, y: number, r: number, open: boolean) => {
  if (!open) { g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.arc(x, y - 1, r, 0.25, Math.PI - 0.25); g.stroke(); return; }
  g.fillStyle = '#fbf7e6'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(x + r * 0.2, y + r * 0.1, r * 0.55, 0, 7); g.fill();
  // (a sleepy lid over the top third)
  g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(x - r, y - r * 0.4); g.lineTo(x + r, y - r * 0.4); g.stroke();
};
/** the gap's middle, from its picture's top (px) */
const HOLE_Y = 130;
const PAINT: Record<RoofFrame, (g: G, w: number, h: number, i: number) => void> = {
  bigLeaf(g, w, h) { leaf(g, 6, h / 2, w - 12, h * 0.8, 0, '#3b6b3c', '#86ac62', 4); inHour(g, w, h); },
  dark(g, w, h) { g.fillStyle = '#12241a'; g.fillRect(0, 0, w, h); inHour(g, w, h); },
  canopy(g, w, h) {
    g.fillStyle = '#12241a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, h - 126); // (no sky between the leaves; its foot in soft bumps, the same at both sides)
    for (let k = 0; k < 10; k++) g.quadraticCurveTo(((k + 0.5) / 10) * w, h - (k % 2 ? 66 : 84), ((k + 1) / 10) * w, h - 126);
    g.lineTo(w, 0); g.closePath(); g.fill();
    // (leaf over leaf, each drawn again one width to either side so that it repeats with no join; the lowest hang ragged)
    const cols = ['#15291d', '#1a3222', '#1f3b28', '#183021', '#234430'];
    let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let row = 0; row < 7; row++) for (let k = 0; k < 8; k++) {
      const x = ((k + (row % 2) * 0.5) / 8) * w + (rnd() - 0.5) * 34, y = 6 + row * 48 + rnd() * 22, l = 120 + rnd() * 70, a = (rnd() < 0.5 ? 0.35 : Math.PI - 0.35) + (rnd() - 0.5) * 0.5, c = cols[(row + k * 2) % 5];
      for (const dx of [-w, 0, w]) leaf(g, x + dx, y, l, 58, a, c, '#2d5236', 2.6);
    }
    // (its underside: leaves hanging down off it, no two alike, over any straight edge)
    for (let k = 0; k < 13; k++) {
      const x = ((k + 0.5) / 13) * w + (rnd() - 0.5) * 22, y = h - 186 + rnd() * 34, l = 96 + rnd() * 52, a = (k % 2 ? 0.85 : Math.PI - 0.85) + (rnd() - 0.5) * 0.7, c = cols[k % 5];
      for (const dx of [-w, 0, w]) leaf(g, x + dx, y, l, 50, a, c, '#2d5236', 2.6);
    }
    inHour(g, w, h);
  },
  bigHole(g, w, h) {
    const m = w / 2, y = HOLE_Y;
    for (const [x, up, l, th, a, c] of [[24, -30, 190, 62, 0.34, '#1f3f28'], [w - 24, -32, 190, 62, Math.PI - 0.34, '#234630'], [90, -72, 190, 56, 0.16, '#1a3522'], [w - 90, -70, 190, 56, Math.PI - 0.16, '#1c3825'], [20, 22, 150, 50, -0.06, '#2b5234'], [w - 20, 24, 150, 50, Math.PI + 0.06, '#2b5234']] as const) leaf(g, x, y + up, l, th, a, c, '#3f6b41');
    inHour(g, w, h);
    // (and behind them the hour's own light)
    const sun = skyHour()?.sun ?? '#fbefb4', s = g.createRadialGradient(m, y, 10, m, y, 190);
    s.addColorStop(0, '#fffdf0'); s.addColorStop(0.55, sun); s.addColorStop(1, thin(sun, 0));
    g.globalCompositeOperation = 'destination-over';
    g.save(); g.translate(m, y); g.scale(1, 0.4); g.translate(-m, -y); g.fillStyle = s; g.beginPath(); g.arc(m, y, 190, 0, 7); g.fill(); g.restore();
    g.globalCompositeOperation = 'source-over';
  },
  shutRoof(g, w, h) {
    for (const [x, y, l, a, c] of [[4, h * 0.3, 260, 0.1, '#1a3522'], [w - 4, h * 0.28, 260, Math.PI - 0.12, '#1c3825'], [90, h * 0.62, 240, -0.08, '#234630'], [w - 60, h * 0.64, 250, Math.PI + 0.06, '#1f3f28']] as const) leaf(g, x, y, l, 74, a, c, '#355c39');
    inHour(g, w, h);
    g.strokeStyle = 'rgba(255, 246, 200, 0.75)'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(w * 0.42, h * 0.52); g.quadraticCurveTo(w * 0.52, h * 0.44, w * 0.63, h * 0.5); g.stroke();
  },
  vine(g, w, h) {
    const m = w / 2, foot = h - 26;
    const run = (col: string, lw: number, dx = 0) => { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(m + dx, 0); for (let y = 0; y <= foot; y += 8) g.lineTo(m + dx + Math.sin(y / 23) * 1.6, y); g.quadraticCurveTo(m + dx, h - 6, m + 9 + dx * 0.4, h - 10); g.stroke(); };
    run('#33291c', 15); run('#d9c7a0', 11); run('#f4e8c9', 4, -2.4);
    // the twist, and claws' marks where hands go
    g.strokeStyle = '#a58f66'; g.lineWidth = 1.8; for (let y = 6; y < foot; y += 19) { g.beginPath(); g.moveTo(m - 5, y + 7); g.quadraticCurveTo(m, y + 5, m + 5, y); g.stroke(); }
    g.strokeStyle = '#6d5637'; g.lineWidth = 1.6; for (const y of [foot - 150, foot - 118, foot - 84, foot - 52]) for (const d of [-3, 0, 3]) { g.beginPath(); g.moveTo(m + d + 1.5, y); g.lineTo(m + d - 1.5, y + 11); g.stroke(); }
    // a pair of small leaves at the foot
    leaf(g, m + 2, foot - 8, 13, 9, 0.5, '#7fae57', '#b9d68a', 1.4);
  },
  beam(g, w, h) {
    for (let y = 0; y < h; y += 2) { const u = y / h, m = w * (0.34 + 0.24 * u), q = w * (0.2 + 0.2 * u), a = 0.8 * Math.min(1, u / 0.12) * (1 - 0.6 * u), s = g.createLinearGradient(m - q, 0, m + q, 0); s.addColorStop(0, 'rgba(255, 240, 180, 0)'); s.addColorStop(0.5, `rgba(255, 246, 206, ${a.toFixed(3)})`); s.addColorStop(1, 'rgba(255, 240, 180, 0)'); g.fillStyle = s; g.fillRect(m - q, y, q * 2, 2); }
  },
  bit(g, w, h) { leaf(g, 1, h / 2, w - 2, h * 0.8, 0, '#8db35f', '#c3da92', 1.4); },
  eyes(g, w, h, i) {
    for (const x of [w * 0.27, w * 0.73]) {
      if (i === 2) { g.strokeStyle = 'rgba(236, 226, 176, 0.5)'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x - 5, h * 0.55); g.quadraticCurveTo(x, h * 0.72, x + 5, h * 0.55); g.stroke(); continue; }
      g.fillStyle = '#efe5ad'; g.beginPath(); g.ellipse(x, h / 2, 6, i ? 2.8 : 4.8, 0, 0, 7); g.fill();
      g.fillStyle = '#2a2a20'; g.beginPath(); g.ellipse(x + 0.8, h / 2 + (i ? 0.4 : 0.8), 2.4, i ? 2 : 2.9, 0, 0, 7); g.fill();
    }
  },
  turtle(g, w, h, i) {
    for (const x of [18, 58]) blob(g, '#6f8f58', () => g.ellipse(x + 6, h - 7, 13, 6.5, 0, 0, 7), 2);
    blob(g, '#7c9c62', () => { g.moveTo(66, h - 20); g.bezierCurveTo(74, h - 26, 74, h - 40, 84, h - 42); g.bezierCurveTo(97, h - 42, 97, h - 24, 86, h - 22); g.bezierCurveTo(80, h - 20, 78, h - 12, 68, h - 10); });
    blob(g, '#6b5a35', () => { g.moveTo(4, h - 12); g.bezierCurveTo(4, 4, 70, -4, 74, h - 12); });
    g.strokeStyle = '#94804d'; g.lineWidth = 3; g.beginPath(); g.moveTo(24, h - 14); g.lineTo(28, 18); g.moveTo(44, h - 14); g.lineTo(44, 12); g.moveTo(60, h - 14); g.lineTo(58, 20); g.moveTo(12, h - 28); g.quadraticCurveTo(40, h - 40, 69, h - 28); g.stroke();
    eye(g, 86, h - 33, 3.8, i === 0);
  },
  heron(g, _w, h) {
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(34, h - 44); g.lineTo(32, h - 2); g.moveTo(46, h - 44); g.lineTo(50, h - 2); g.stroke();
    g.strokeStyle = '#c4a25a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(34, h - 44); g.lineTo(32, h - 2); g.moveTo(46, h - 44); g.lineTo(50, h - 2); g.stroke();
    blob(g, '#8fa3b4', () => { g.moveTo(8, h - 46); g.bezierCurveTo(12, h - 82, 44, h - 88, 58, h - 70); g.bezierCurveTo(60, h - 50, 40, h - 36, 8, h - 46); });
    blob(g, '#e8ecea', () => { g.moveTo(44, h - 74); g.bezierCurveTo(66, h - 92, 40, 44, 56, 24); g.bezierCurveTo(64, 14, 74, 22, 68, 34); g.bezierCurveTo(56, 52, 74, h - 84, 58, h - 62); });
    blob(g, '#e0a63e', () => { g.moveTo(68, 23); g.lineTo(91, 30); g.lineTo(67, 31); }, 1.8);
    g.strokeStyle = '#2b3340'; g.lineWidth = 3; g.beginPath(); g.moveTo(62, 20); g.quadraticCurveTo(46, 14, 36, 20); g.stroke();
    eye(g, 63, 25, 3.2, true);
  },
  heronPull(g, w, h) {
    for (const [c, lw] of [[INK, 5], ['#c4a25a', 2.4]] as const) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(44, h - 46); g.lineTo(72, h - 3); g.moveTo(54, h - 44); g.lineTo(88, h - 3); g.stroke(); }
    blob(g, '#8fa3b4', () => { g.moveTo(4, h - 40); g.bezierCurveTo(4, h - 78, 40, h - 96, 62, h - 78); g.bezierCurveTo(70, h - 56, 44, h - 36, 4, h - 40); });
    blob(g, '#e8ecea', () => { g.moveTo(50, h - 80); g.bezierCurveTo(72, h - 78, 92, h - 58, 112, h - 47); g.bezierCurveTo(124, h - 44, 124, h - 30, 112, h - 31); g.bezierCurveTo(88, h - 38, 70, h - 56, 54, h - 58); });
    blob(g, '#e0a63e', () => { g.moveTo(118, h - 44); g.lineTo(w - 2, h - 34); g.lineTo(117, h - 33); }, 1.8);
    g.strokeStyle = '#2b3340'; g.lineWidth = 3; g.beginPath(); g.moveTo(108, h - 46); g.quadraticCurveTo(92, h - 62, 80, h - 60); g.stroke();
    // (its eye shut tight)
    g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(107, h - 42); g.lineTo(113, h - 39); g.lineTo(107, h - 37); g.stroke();
  },
  turtlePull(g, w, h) {
    blob(g, '#6f8f58', () => { g.moveTo(14, h - 16); g.lineTo(30, h - 1); g.lineTo(42, h - 3); g.lineTo(32, h - 20); }, 2);
    blob(g, '#6f8f58', () => { g.moveTo(50, h - 18); g.lineTo(70, h - 1); g.lineTo(82, h - 4); g.lineTo(66, h - 22); }, 2);
    blob(g, '#7c9c62', () => { g.moveTo(62, h - 34); g.bezierCurveTo(74, h - 40, 84, h - 46, 92, h - 48); g.bezierCurveTo(104, h - 48, 104, h - 32, 94, h - 32); g.bezierCurveTo(84, h - 30, 76, h - 22, 64, h - 20); });
    blob(g, '#6b5a35', () => { g.moveTo(3, h - 22); g.bezierCurveTo(-2, 8, 60, -8, 71, h - 28); g.bezierCurveTo(54, h - 14, 24, h - 10, 3, h - 22); });
    g.strokeStyle = '#94804d'; g.lineWidth = 3; g.beginPath(); g.moveTo(20, h - 18); g.lineTo(22, 22); g.moveTo(40, h - 18); g.lineTo(38, 13); g.moveTo(56, h - 22); g.lineTo(52, 20); g.moveTo(8, h - 34); g.quadraticCurveTo(36, h - 44, 66, h - 38); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(88, h - 44); g.lineTo(94, h - 41); g.lineTo(88, h - 39); g.stroke();
  },
  // (the two in the water are drawn whole: what is under its top is seen through it. Their waterline: 42 px over the calf's foot, 52 over hers)
  calf(g, w, h, i) {
    blob(g, '#93a3a6', () => { g.moveTo(6, h - 34); g.bezierCurveTo(20, h - 66, 58, h - 74, 82, h - 78 - i * 6); g.bezierCurveTo(108, h - 98, 134, h - 84, 132, h - 58); g.bezierCurveTo(130, h - 34, 104, h - 30, 88, h - 18); g.bezierCurveTo(60, h - 2, 24, h - 4, 6, h - 34); });
    blob(g, '#84959a', () => { g.moveTo(74, h - 26); g.quadraticCurveTo(66, h - 2, 52, h - 2); g.quadraticCurveTo(50, h - 18, 60, h - 32); }, 2);
    blob(g, '#b6c2c2', () => g.ellipse(119, h - 58, 13, 11, 0.2, 0, 7), 1.8);
    for (const x of [115, 123]) { g.fillStyle = INK; g.beginPath(); g.arc(x, h - 62, 1.8, 0, 7); g.fill(); }
    if (i) { g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(94, h - 78); g.lineTo(101, h - 74); g.lineTo(94, h - 71); g.stroke(); } else eye(g, 98, h - 71, 4, true);
  },
  manatee(g, w, h, i) {
    blob(g, '#7f8f92', () => { g.moveTo(4, h - 46); g.bezierCurveTo(20, h - 96, 92, h - 112, 140, h - 122); g.bezierCurveTo(182, h - 156, 246, h - 134, 246, h - 92); g.bezierCurveTo(246, h - 62, 214, h - 56, 192, h - 34); g.bezierCurveTo(150, h - 2, 50, h + 2, 4, h - 46); }, 3.2);
    blob(g, '#718184', () => { g.moveTo(158, h - 44); g.quadraticCurveTo(150, h - 6, 126, h - 4); g.quadraticCurveTo(118, h - 26, 134, h - 52); }, 2.6);
    g.strokeStyle = '#6a797c'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(152, h - 66); g.quadraticCurveTo(168, h - 80, 162, h - 98); g.moveTo(136, h - 60); g.quadraticCurveTo(150, h - 74, 144, h - 90); g.stroke();
    blob(g, '#a9b6b6', () => g.ellipse(222, h - 90, 25, 21, 0.2, 0, 7), 2.4);
    for (const x of [216, 230]) { g.fillStyle = INK; g.beginPath(); g.ellipse(x, h - 100, 3, 2.2, 0, 0, 7); g.fill(); }
    g.fillStyle = INK; for (const [x, y] of [[210, 82], [216, 77], [232, 78], [238, 84]] as const) { g.beginPath(); g.arc(x, h - y, 1.1, 0, 7); g.fill(); }
    g.strokeStyle = INK; g.lineWidth = 2.6; g.beginPath(); g.moveTo(202, h - 76); g.quadraticCurveTo(224, h - (i ? 66 : 62), 244, h - 78); g.stroke();
    if (i) { g.fillStyle = '#d9c7a0'; g.fillRect(216, h - 78, 11, 11); }
    eye(g, 178, h - 112, 5, true);
  },
  firefly(g, w, h) {
    const m = w / 2, s = g.createRadialGradient(m, m, 1, m, m, m);
    s.addColorStop(0, 'rgba(250, 255, 190, 0.95)'); s.addColorStop(0.3, 'rgba(222, 244, 120, 0.55)'); s.addColorStop(1, 'rgba(200, 230, 90, 0)');
    g.fillStyle = s; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(240, 248, 236, 0.9)'; g.strokeStyle = '#2a3320'; g.lineWidth = 1.2; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(m + d * 6, m - 7, 7, 3.6, d * -0.5, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = '#4b3a24'; g.beginPath(); g.ellipse(m, m - 2, 3.6, 5, 0, 0, 7); g.fill(); g.fillStyle = '#f7ff9c'; g.beginPath(); g.ellipse(m, m + 5, 3.8, 4.8, 0, 0, 7); g.fill(); g.stroke();
  },
};

/** stamp a picture, its middle at x and its foot at y */
export function stampRoof(ctx: G, name: RoofFrame, i: number, x: number, y: number, dir: 1 | -1 = 1): void {
  const c = pic(name, i), f = ROOF_FRAMES[name];
  if (!c) return;
  if (dir > 0) { ctx.drawImage(c, x - f.w / 2, y - f.h, f.w, f.h); return; }
  ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); ctx.drawImage(c, -f.w / 2, -f.h, f.w, f.h); ctx.restore();
}
/** a picture turned by `a` (rad) about its foot, `ax` along it from its middle: somebody leaning back, or tumbling. `cy`: turned about a point this far up instead */
export function stampLean(ctx: G, name: RoofFrame, i: number, x: number, y: number, dir: 1 | -1, a: number, ax = 0, cy = 0): void {
  const c = pic(name, i), f = ROOF_FRAMES[name];
  if (!c) return;
  ctx.save(); ctx.translate(x + ax * dir, y - cy); ctx.scale(dir, 1); ctx.rotate(a); ctx.drawImage(c, -f.w / 2 - ax, -f.h + cy, f.w, f.h); ctx.restore();
}
/** the shut roof from `a` to `b`, its ragged underside at `y`, on up to `up` (the picture's top): one tile across, and plain dark over it */
export function drawCanopy(ctx: G, a: number, b: number, y: number, up: number): void {
  const c = pic('canopy'), f = ROOF_FRAMES.canopy;
  if (!c || b <= a) return;
  const d = c.width / f.w, top = y + 34 - f.h, from = Math.max(top, up), sy = (from - top) * d;
  if (from < y + 34) for (let k = Math.floor(a / f.w); k * f.w < b; k++) {
    const x0 = Math.max(a, k * f.w), x1 = Math.min(b, (k + 1) * f.w);
    ctx.drawImage(c, (x0 - k * f.w) * d, sy, (x1 - x0) * d, c.height - sy, x0, from, x1 - x0, y + 34 - from);
  }
  const dark = up < top ? pic('dark') : null;
  if (dark) ctx.drawImage(dark, a, up, b - a, top - up + 1);
}
/** the vine's end pulled tight, from his hold's foot to the mouth that has it */
export function drawTail(ctx: G, x: number, y: number, tx: number, ty: number): void {
  const c = pic('vine'), f = ROOF_FRAMES.vine, len = Math.hypot(tx - x, ty - y);
  if (!c || len < 4) return;
  const d = c.width / f.w;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.atan2(tx - x, ty - y)); ctx.drawImage(c, 0, 40 * d, c.width, len * d, -f.w / 2, 0, f.w, len); ctx.restore();
}
/** the roof over one light: the gap and its leaf. `x` the light's middle, `y` the roof, `vx` the vine's line, `k` how far open (over 1 as a tug jerks it), `gone`: how much of the whole roof is */
export function drawRoof(ctx: G, x: number, y: number, vx: number, k: number, t: number, gone = 0): void {
  const hole = pic('bigHole'), shut = pic('shutRoof'), big = pic('bigLeaf'), fh = ROOF_FRAMES.bigHole, fs = ROOF_FRAMES.shutRoof, fb = ROOF_FRAMES.bigLeaf, g = ctx.globalAlpha;
  if (hole && k > 0.02 && gone < 1) { ctx.globalAlpha = g * Math.min(1, k * 2.4) * (1 - gone); ctx.drawImage(hole, x - fh.w / 2, y - HOLE_Y, fh.w, fh.h); ctx.globalAlpha = g; }
  if (shut && k < 0.4) { ctx.globalAlpha = g * (1 - k / 0.4); ctx.drawImage(shut, x - fs.w / 2, y - fs.h / 2, fs.w, fs.h); ctx.globalAlpha = g; }
  if (!big) return;
  // (hinged on the side behind him, over the vine's far side; it folds as it goes down, so open it hangs short and never before the way on)
  const dir = x >= vx ? 1 : -1, fold = 1 - 0.52 * Math.min(1, k);
  ctx.save();
  ctx.translate(vx - dir * 74, y - 4);
  ctx.scale(dir, 1);
  ctx.rotate(k * 1.42 + Math.sin(t * 1.1 + x) * 0.02 * (0.3 + k));
  ctx.drawImage(big, 0, -fb.h / 2, fb.w * fold, fb.h);
  ctx.restore();
}
/** the whole roof open: beams of noon down through all of it, about `x`, from `y` to the water; `k` how far it has come */
export function drawNoon(ctx: G, x: number, y: number, foot: number, k: number, x0: number, x1: number): void {
  const beam = pic('beam'), g = ctx.globalAlpha;
  if (!beam || k <= 0) return;
  ctx.globalAlpha = g * k * 0.85;
  for (const [dx, w] of [[-520, 260], [-230, 210], [70, 280], [380, 230], [680, 240]] as const) if (x + dx + w * 0.6 > x0 && x + dx - w * 0.4 < x1) ctx.drawImage(beam, x + dx - w * 0.4, y, w, foot - y);
  ctx.globalAlpha = g;
}
/** noon's warmth over the whole picture, `k` how far it has come: one plain fill that only ever adds light */
export function drawWarmth(ctx: G, x: number, y: number, w: number, h: number, k: number): void {
  const g = ctx.globalAlpha, o = ctx.globalCompositeOperation;
  ctx.globalAlpha = g * k;
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = 'rgb(50, 42, 18)';
  ctx.fillRect(x, y, w, h);
  ctx.globalCompositeOperation = o;
  ctx.globalAlpha = g;
}
/** the vine from the roof (`top`) to its foot, as it hangs now */
export function drawRoofVine(ctx: G, x: number, top: number, foot: number): void {
  const c = pic('vine'), f = ROOF_FRAMES.vine, len = Math.min(f.h, foot + 14 - top);
  if (!c || len <= 0) return;
  const d = c.width / f.w;
  ctx.drawImage(c, 0, c.height - len * d, c.width, len * d, x - f.w / 2, foot + 14 - len, f.w, len);
}
