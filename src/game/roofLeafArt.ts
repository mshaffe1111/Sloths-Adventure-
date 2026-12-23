/**
 * roofLeafArt — THE ROOF LEAF and who sits in the dark, drawn (roofLeaf.ts, ENG-W6LEAF). Every picture is a NAMED STAND-IN (ROOF_FRAMES), at its true size
 * against Pokey (89 px), through the ONE lookup `pic`: a painted frame of the same name drops in there. Baked once as the stage starts and stamped: no
 * gradient, filter, clip or path made in a frame (PERFORMANCE-RULES §2). The lit water and its shaft are waterLightArt.ts's and openWaterArt.ts's.
 * The vine is the lightest thing in the picture: pale bark worn by claws. Its leaf hinges on the side AWAY from his way on, so open it never hides it.
 */
import type { Who } from './roofLeaf.ts';

export const ROOF_FRAMES = {
  bigLeaf: { w: 460, h: 176, n: 1, what: 'one leaf as big as a house, from under, its stalk (the hinge) at the left; the vine is tied two thirds along it' },
  bigHole: { w: 520, h: 190, n: 1, what: 'the gap in the roof with noon in it, dark leaves hanging in round its rim' },
  shutRoof: { w: 520, h: 120, n: 1, what: 'the same place shut: overlapped dark leaves, one thread of light between two' },
  vine: { w: 30, h: 640, n: 1, what: 'the vine, pale worn bark, claw marks low on it, a curled foot; as long as it hangs, taken from its foot up' },
  bit: { w: 16, h: 10, n: 1, what: 'a scrap of leaf coming down in the light as a heavy leaf starts to go' },
  eyes: { w: 34, h: 16, n: 3, what: 'two sleepy eyes in the dark: open, half shut, shut' },
  turtle: { w: 96, h: 60, n: 2, what: 'a big old turtle sitting, blinking in the light: eyes open, eyes shut' },
  heron: { w: 92, h: 150, n: 2, what: 'a heron standing; and leaning back with the vine in its beak' },
  calf: { w: 132, h: 74, n: 2, what: 'the manatee\'s calf at the top of the water: looking up; pushing' },
  manatee: { w: 250, h: 128, n: 2, what: 'the old manatee\'s head and shoulders out of the water: chewing; the vine\'s end in her mouth' },
  firefly: { w: 44, h: 44, n: 1, what: 'Flicker: a firefly and his small glow' },
} as const;
export type RoofFrame = keyof typeof ROOF_FRAMES;
const DENSITY = 2;
const baked = new Map<string, HTMLCanvasElement>();
/** THE ONE LOOKUP: the picture of this name, its i-th state */
export function pic(name: RoofFrame, i = 0): HTMLCanvasElement | null {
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
export function warmRoof(who: Iterable<Who>): void {
  for (const n of ['bigLeaf', 'bigHole', 'shutRoof', 'vine', 'bit', 'eyes', ...new Set(who)] as RoofFrame[]) for (let i = 0; i < ROOF_FRAMES[n].n; i++) pic(n, i);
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
const PAINT: Record<RoofFrame, (g: G, w: number, h: number, i: number) => void> = {
  bigLeaf(g, w, h) { leaf(g, 6, h / 2, w - 12, h * 0.8, 0, '#3b6b3c', '#86ac62', 4); g.strokeStyle = '#cdb98d'; g.lineWidth = 7; g.beginPath(); g.moveTo(w * 0.64, h * 0.36); g.lineTo(w * 0.7, h * 0.64); g.stroke(); },
  bigHole(g, w, h) {
    const m = w / 2, y = h * 0.44, s = g.createRadialGradient(m, y, 10, m, y, 190);
    s.addColorStop(0, '#fffdf0'); s.addColorStop(0.55, '#fbefb4'); s.addColorStop(1, 'rgba(244, 224, 150, 0)');
    g.save(); g.translate(m, y); g.scale(1, 0.4); g.translate(-m, -y); g.fillStyle = s; g.beginPath(); g.arc(m, y, 190, 0, 7); g.fill(); g.restore();
    for (const [x, up, l, th, a, c] of [[4, -30, 190, 62, 0.34, '#1f3f28'], [w - 4, -32, 190, 62, Math.PI - 0.34, '#234630'], [70, -72, 190, 56, 0.16, '#1a3522'], [w - 70, -70, 190, 56, Math.PI - 0.16, '#1c3825'], [0, 22, 150, 50, -0.06, '#2b5234'], [w, 24, 150, 50, Math.PI + 0.06, '#2b5234']] as const) leaf(g, x, y + up, l, th, a, c, '#3f6b41');
  },
  shutRoof(g, w, h) {
    for (const [x, y, l, a, c] of [[4, h * 0.3, 260, 0.1, '#1a3522'], [w - 4, h * 0.28, 260, Math.PI - 0.12, '#1c3825'], [90, h * 0.62, 240, -0.08, '#234630'], [w - 60, h * 0.64, 250, Math.PI + 0.06, '#1f3f28']] as const) leaf(g, x, y, l, 74, a, c, '#355c39');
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
  heron(g, w, h, i) {
    g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(34, h - 44); g.lineTo(32, h - 2); g.moveTo(46, h - 44); g.lineTo(50, h - 2); g.stroke();
    g.strokeStyle = '#c4a25a'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(34, h - 44); g.lineTo(32, h - 2); g.moveTo(46, h - 44); g.lineTo(50, h - 2); g.stroke();
    const lean = i ? -12 : 0;
    blob(g, '#8fa3b4', () => { g.moveTo(8, h - 46); g.bezierCurveTo(12, h - 82, 44, h - 88, 58, h - 70); g.bezierCurveTo(60, h - 50, 40, h - 36, 8, h - 46); });
    blob(g, '#e8ecea', () => { g.moveTo(44, h - 74); g.bezierCurveTo(66 + lean, h - 92, 40 + lean, 44, 56 + lean, 24); g.bezierCurveTo(64 + lean, 14, 74 + lean, 22, 68 + lean, 34); g.bezierCurveTo(56 + lean, 52, 74 + lean, h - 84, 58, h - 62); });
    blob(g, '#e0a63e', () => { g.moveTo(68 + lean, 23); g.lineTo(91 + lean, 30 - (i ? 8 : 0)); g.lineTo(67 + lean, 31); }, 1.8);
    g.strokeStyle = '#2b3340'; g.lineWidth = 3; g.beginPath(); g.moveTo(62 + lean, 20); g.quadraticCurveTo(46 + lean, 14, 36 + lean, 20); g.stroke();
    eye(g, 63 + lean, 25, 3.2, true);
  },
  calf(g, w, h, i) {
    blob(g, '#93a3a6', () => { g.moveTo(4, h - 2); g.bezierCurveTo(6, h - 34, 48, h - 48, 74, h - 50 - i * 6); g.bezierCurveTo(100, h - 72 - i * 2, 130, h - 56, 128, h - 32); g.bezierCurveTo(126, h - 18, 108, h - 16, 104, h - 2); });
    blob(g, '#b6c2c2', () => g.ellipse(115, h - 32, 13, 11, 0.2, 0, 7), 1.8);
    for (const x of [111, 119]) { g.fillStyle = INK; g.beginPath(); g.arc(x, h - 36, 1.8, 0, 7); g.fill(); }
    eye(g, 95, h - 45, 4, true);
  },
  manatee(g, w, h, i) {
    blob(g, '#7f8f92', () => { g.moveTo(4, h - 2); g.bezierCurveTo(10, h - 54, 84, h - 84, 138, h - 92); g.bezierCurveTo(180, h - 124, 244, h - 104, 244, h - 62); g.bezierCurveTo(244, h - 34, 212, h - 26, 204, h - 2); }, 3.2);
    g.strokeStyle = '#6a797c'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(150, h - 34); g.quadraticCurveTo(166, h - 48, 160, h - 66); g.moveTo(134, h - 28); g.quadraticCurveTo(148, h - 42, 142, h - 58); g.stroke();
    blob(g, '#a9b6b6', () => g.ellipse(220, h - 58, 25, 21, 0.2, 0, 7), 2.4);
    for (const x of [214, 228]) { g.fillStyle = INK; g.beginPath(); g.ellipse(x, h - 68, 3, 2.2, 0, 0, 7); g.fill(); }
    g.fillStyle = INK; for (const [x, y] of [[208, 50], [214, 45], [230, 46], [236, 52]] as const) { g.beginPath(); g.arc(x, h - y, 1.1, 0, 7); g.fill(); }
    g.strokeStyle = INK; g.lineWidth = 2.6; g.beginPath(); g.moveTo(200, h - 44); g.quadraticCurveTo(222, h - (i ? 34 : 30), 242, h - 46); g.stroke();
    if (i) { g.fillStyle = '#d9c7a0'; g.fillRect(216, h - 46, 11, 10); }
    eye(g, 176, h - 80, 5, true);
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
/** the roof over one light: the gap and its leaf. `x` the light's middle, `y` the roof, `vx` the vine's line, `k` how far open (over 1 as a tug jerks it) */
export function drawRoof(ctx: G, x: number, y: number, vx: number, k: number, t: number): void {
  const hole = pic('bigHole'), shut = pic('shutRoof'), big = pic('bigLeaf'), fh = ROOF_FRAMES.bigHole, fs = ROOF_FRAMES.shutRoof, fb = ROOF_FRAMES.bigLeaf, g = ctx.globalAlpha;
  if (hole && k > 0.02) { ctx.globalAlpha = g * Math.min(1, k * 2.4); ctx.drawImage(hole, x - fh.w / 2, y - fh.h * 0.44, fh.w, fh.h); ctx.globalAlpha = g; }
  if (shut && k < 0.4) { ctx.globalAlpha = g * (1 - k / 0.4); ctx.drawImage(shut, x - fs.w / 2, y - fs.h / 2, fs.w, fs.h); ctx.globalAlpha = g; }
  if (!big) return;
  // (hinged on the side behind him, over the vine's far side; it folds as it goes down, so open it hangs short and never before the way on)
  const dir = x >= vx ? 1 : -1, fold = 1 - 0.42 * Math.min(1, k);
  ctx.save();
  ctx.translate(vx - dir * 74, y - 4);
  ctx.scale(dir, 1);
  ctx.rotate(k * 1.42 + Math.sin(t * 1.1 + x) * 0.02 * (0.3 + k));
  ctx.drawImage(big, 0, -fb.h / 2, fb.w * fold, fb.h);
  ctx.restore();
}
/** the vine from the roof (`top`) to its foot, as it hangs now */
export function drawRoofVine(ctx: G, x: number, top: number, foot: number): void {
  const c = pic('vine'), f = ROOF_FRAMES.vine, len = Math.min(f.h, foot + 14 - top);
  if (!c || len <= 0) return;
  const d = c.width / f.w;
  ctx.drawImage(c, 0, c.height - len * d, c.width, len * d, x - f.w / 2, foot + 14 - len, f.w, len);
}
