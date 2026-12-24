/**
 * stoneFacesArt: 7-2's stones that climb with him and its great noses, drawn by code in the great stone bird's own hand (ART-W6, for climbStonesArt.ts and sneezeArt.ts). Light from above, a
 * darker line inside every edge, cracks, worn corners, moss that grows on something. Nothing points at him.
 *
 * WHICH STONE IS WHICH: by its whole shape, and the hole in the wall it comes out of next has that same shape:
 *   0  the ROUND one, a loaf with a tuft of moss on its left end     1  the SQUARE one, its right lower corner broken off
 *   2  the SLEEPY one, it sags in the middle, heavy lids             3  the CROSS one, narrow at its foot, its brow drawn down
 * Units: the game's pixels. A stone: (x, y) the middle of its top, 84 wide. A nose: (x, y) the middle of the ledge he stands on. Pictures only: when and where is the engine's.
 */
import { INK, at, bake, crack, line, moss, stone } from './greatStoneBirdArt.ts';

type C = CanvasRenderingContext2D;
type Box = readonly [number, number, number, number];
export interface Him { x: number; y: number }
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const EYE = { ring: INK, light: '#fdf1c2', amber: '#f0d88c', rim: '#c79a3e' } as const;

// ---------------- the stones
const SHAPE = [
  'M-41 7 C-41 2 -37 0 -30 0 L30 0 C37 0 41 2 41 7 C43 24 34 36 17 36 L-17 36 C-34 36 -43 24 -41 7 Z',
  'M-41 1 L-39 0 L40 0 L41 2 L41 17 L34 20 L32 27 L24 29 L21 35 L-39 35 L-41 33 Z',
  'M-42 4 L-38 0 L38 0 L42 4 C43 13 39 19 31 21 C26 33 14 39 0 39 C-14 39 -26 33 -31 21 C-39 19 -43 13 -42 4 Z',
  'M-42 0 L42 0 L40 12 L31 33 L13 35 L0 32 L-13 35 L-31 33 L-40 12 Z',
] as const;
const TINT = ['#8f957f', '#a09a88', '#858e93', '#a08a7c'] as const, BOX: Box = [-46, -3, 46, 42];
const body = (m: number) => bake(`climb${m}`, -50, -14, 100, 62, (g) => {
  stone(g, SHAPE[m], BOX, { base: TINT[m], seed: 61 + m * 7, ink: 3, rough: 1.6, edge: 7, more: () => {
    // (its top, worn bright by feet: what he looks for)
    g.fillStyle = 'rgba(248, 246, 226, 0.95)'; g.fillRect(-46, 0, 92, 5); g.fillStyle = 'rgba(40, 46, 46, 0.42)'; g.fillRect(-46, 5, 92, 1.6);
    if (m === 0) { crack(g, 'M29 6 L25 13 L30 19', 1.3); }
    if (m === 1) { crack(g, 'M-41 28 L-20 27.6 M-30 6 L-30 12', 1.3); g.fillStyle = 'rgba(226, 228, 212, 0.5)'; g.beginPath(); g.moveTo(41, 17); g.lineTo(34, 20); g.lineTo(32, 27); g.lineTo(24, 29); g.lineTo(21, 35); g.lineTo(17, 35); g.lineTo(22, 27); g.lineTo(30, 24); g.lineTo(33, 17); g.fill(); }
    if (m === 2) { line(g, 'M-14 34 Q0 38.5 14 34', 1.3, 'rgba(23, 25, 26, 0.5)'); crack(g, 'M-37 6 L-33 12', 1.3); }
    if (m === 3) { crack(g, 'M36 7 L31 14 L34 20 M-35 9 L-32 17', 1.4); }
  } });
  if (m === 0) moss(g, [[-41, 6], [-36, 1], [-25, -4], [-13, -1]], 9, 33);
  if (m === 2) moss(g, [[20, 0], [31, -2], [41, 3]], 5, 57);
});
/** the hole of the same shape: dark, its upper edge in shadow, its lower lip in the light */
const hole = (m: number) => bake(`hole${m}`, -50, -14, 100, 62, (g) => {
  const p = new Path2D(SHAPE[m]);
  g.save(); g.translate(0, 1.6); g.strokeStyle = 'rgba(214, 216, 198, 0.55)'; g.lineWidth = 3.4; g.stroke(p); g.restore();
  g.save(); g.clip(p); const f = g.createLinearGradient(0, 0, 0, 38); f.addColorStop(0, '#0b0d0d'); f.addColorStop(0.7, '#1c2120'); f.addColorStop(1, '#333a37'); g.fillStyle = f; g.fillRect(-46, -2, 92, 44); g.restore();
  g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke(p);
  if (m === 0) { g.globalAlpha = 0.85; moss(g, [[-41, 6], [-36, 1], [-25, -4], [-13, -1]], 8, 33); }
});
const lit = (m: number) => bake(`lit${m}`, -52, -14, 104, 64, (g) => { const p = new Path2D(SHAPE[m]); g.strokeStyle = 'rgba(255, 207, 110, 0.35)'; g.lineWidth = 9; g.stroke(p); g.strokeStyle = '#ffd98a'; g.lineWidth = 3; g.stroke(p); });
/** one eye of a stone: 0 a cut lid, shut; 1 half; 2 open (its pupil is its own piece) */
const eye = (k: 0 | 1 | 2) => bake(`stoneEye${k}`, -12, -12, 24, 24, (g) => {
  if (!k) { g.save(); g.beginPath(); g.ellipse(0, 0, 9, 6.6, 0, 0, 7); g.clip(); const f = g.createLinearGradient(0, -7, 0, 6); f.addColorStop(0, 'rgba(236, 238, 222, 0.75)'); f.addColorStop(1, 'rgba(60, 66, 64, 0.5)'); g.fillStyle = f; g.fillRect(-10, -8, 20, 16); g.restore(); line(g, 'M-8.6 1 Q0 8.4 8.6 1', 2.7, INK); return; }
  g.fillStyle = EYE.ring; g.beginPath(); g.arc(0, 0, 9.4, 0, 7); g.fill();
  const f = g.createRadialGradient(-1.6, -2, 1, 0, 0, 7.6); f.addColorStop(0, EYE.light); f.addColorStop(0.7, EYE.amber); f.addColorStop(1, EYE.rim); g.fillStyle = f; g.beginPath(); g.arc(0, 0, 7.2, 0, 7); g.fill();
  if (k === 1) { g.save(); g.beginPath(); g.arc(0, 0, 9.4, 0, 7); g.clip(); g.fillStyle = '#8d9187'; g.fillRect(-10, -10, 20, 9.6); g.fillStyle = 'rgba(236, 238, 222, 0.5)'; g.fillRect(-10, -10, 20, 4); g.restore(); line(g, 'M-9.4 -0.4 L9.4 -0.4', 2.6, INK); g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 9, Math.PI, 0); g.stroke(); }
});
const pupil = () => bake('stonePupil', -5, -5, 10, 10, (g) => { g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 3.5, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-1.2, -1.4, 1.1, 0, 7); g.fill(); });
const mouth = (k: 'calm' | 'oh' | 'cross') => bake('stoneMouth' + k, -9, -7, 18, 16, (g) => { if (k === 'oh') { g.fillStyle = INK; g.beginPath(); g.ellipse(0, 0, 3.6, 4, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(226, 228, 214, 0.6)'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0.6, 4.4, 0.5, 2.6); g.stroke(); } else crack(g, k === 'calm' ? 'M-4.5 -0.6 Q0 2 4.5 -0.6' : 'M-6 1.6 Q0 -2.6 6 1.6', 1.7); });
/** the cross one's brow: two slabs drawn down to the middle; the others lift thin ones when they are startled */
const frown = () => bake('frown', -30, -10, 60, 22, (g) => { for (const d of [-1, 1]) { g.save(); g.scale(d, 1); stone(g, 'M3 5 L5 0 L26 -7 L28 -2 L6 7.5 Z', [0, -8, 30, 9], { base: '#8a7468', ink: 2, seed: 71 }); g.restore(); } });
const lift = () => bake('lift', -26, -6, 52, 12, (g) => { for (const d of [-1, 1]) line(g, `M${d * 7} 1 Q${d * 13} -4.5 ${d * 20} 0.5`, 2.1, 'rgba(23, 25, 26, 0.75)'); });
const chip = () => bake('faceChip', -5, -5, 10, 10, (g) => stone(g, 'M-3.4 -1.6 L1 -3.4 L3.6 0.6 L0 3.4 L-2.6 2 Z', [-5, -5, 5, 5], { ink: 1.2, seed: 3 }));

/** a stone's two eyes, brow and mouth, their middle at (0, 0) */
function face(ctx: C, m: number, open: number, warn: number, yawn: number, dx: number, dy: number, inHole: boolean, sly?: 'asleep' | 'polite') {
  const heavy = m === 2, k = open <= 0.02 || yawn > 0.02 ? 0 : heavy || open < 0.75 ? 1 : 2;
  // (a sly one, not found out: no frown; and politely it opens the one eye that is nearer to him)
  if (sly) {
    const see = dx < 0 ? -1 : 1;
    for (const d of [-1, 1]) at(ctx, eye(sly === 'polite' && d === see ? 1 : 0), d * 12.5, 0);
    if (sly === 'polite') at(ctx, pupil(), see * 12.5 + see * 2, 2.6, 0, 1, 0.8);
    at(ctx, mouth('calm'), 0, 13.4);
    return;
  }
  for (const d of [-1, 1]) at(ctx, eye(k), d * 12.5, 0);
  if (k) { const far = Math.max(1, Math.hypot(dx, dy)), s = 1 - 0.35 * warn; for (const d of [-1, 1]) at(ctx, pupil(), d * 12.5 + (dx / far) * 3, k === 1 ? 2.6 : (dy / far) * 3, 0, s, k === 1 ? s * 0.8 : s); }
  if (m === 3) at(ctx, frown(), 0, -7.5 + (k ? 0 : 2.5) - warn * 2.5);
  else if (warn > 0.02) at(ctx, lift(), 0, -10.5 - warn * 1.5);
  if (yawn > 0.02) at(ctx, mouth('oh'), 0, 13, 0, 0.8 + yawn * 0.9, 0.6 + yawn * 1.4);
  else if (!inHole) at(ctx, warn > 0.35 ? mouth('oh') : mouth(m === 3 ? 'cross' : 'calm'), 0, 13.4);
}
export interface StoneState { /** the cross one, not found out yet: asleep like any other, or one eye open at him */ sly?: 'asleep' | 'polite'; /** how far out of the wall (0..1) */ out?: number; /** eyes: 0 shut .. 1 open */ open?: number; /** the last of its breath, before it goes (0..1): startled, it shivers, grit falls */ shiver?: number; yawn?: number; /** seconds, for the shiver and the grit */ t?: number }
/** a climbing stone as it is now; `him`: whom it looks at */
export function drawClimbStone(ctx: C, mark: number, x: number, y: number, s: StoneState, him: Him) {
  const k = s.out ?? 1, warn = clamp(s.shiver ?? 0), t = s.t ?? 0;
  if (k <= 0.02) return;
  const m = Math.min(3, mark), kx = 0.72 + 0.28 * k, ky = 0.25 + 0.75 * k;
  ctx.save(); ctx.translate(x, y + (1 - k) * 9 + warn * 1.6 * Math.sin(t * 70)); ctx.scale(kx, ky);
  at(ctx, body(m), 0, 0);
  if (k > 0.6) { ctx.translate(0, m === 2 ? 18.5 : 17.5); face(ctx, m, s.open ?? 0, warn, s.yawn ?? 0, him.x - x, him.y - y - 17, false, s.sly); }
  ctx.restore();
  // (grit shaken out of the wall it stands in: it falls away from him)
  if (warn > 0) for (let i = 0; i < 5; i++) { const u = (t * 2.6 + i * 0.37) % 1; ctx.globalAlpha *= 1 - u; at(ctx, chip(), x - 30 + i * 15, y + 34 + u * u * 34, i + t * 4, 0.8, 0.8); ctx.globalAlpha /= 1 - u || 1; }
}
export interface PlaceState { open?: number; yawn?: number; /** it jumps a little as it hears him (0..1) */ start?: number; /** how near its coming is (0..1): light runs round the hole */ near?: number; /** the wall's breath (0..1) */ chest?: number }
/** the hole a stone comes out of next, somebody's eyes in it */
export function drawStonePlace(ctx: C, mark: number, x: number, y: number, s: PlaceState, him: Him) {
  const m = Math.min(3, mark), k = 1 + 0.14 * (s.start ?? 0) + 0.1 * (s.chest ?? 0), near = clamp(s.near ?? 0);
  ctx.save(); ctx.translate(x, y); ctx.translate(0, 17); ctx.scale(k, k); ctx.translate(0, -17);
  at(ctx, hole(m), 0, 0);
  // (the light runs round it from its middle out)
  const l = near > 0.02 ? lit(m) : null;
  if (l) { const w = l.c.width * near; ctx.drawImage(l.c, (l.c.width - w) / 2, 0, w, l.c.height, (l.x + l.w / 2) - (l.w * near) / 2, l.y, l.w * near, l.h); }
  ctx.translate(0, 17); ctx.scale(0.9, 0.9); face(ctx, m, s.open ?? 0, 0, s.yawn ?? 0, him.x - x, him.y - y - 17, true); ctx.restore();
}

// ---------------- the great noses
const NOSE_STONE = '#8c8a74', NOSE_PALE = '#a5a18a';
const head = () => bake('noseHead', -192, -226, 384, 306, (g) => {
  stone(g, 'M-178 32 C-190 -36 -184 -112 -146 -158 C-116 -194 -58 -196 -6 -190 C52 -200 116 -192 148 -154 C186 -108 190 -36 177 34 C170 62 134 70 92 70 L-94 70 C-138 70 -170 62 -178 32 Z', [-190, -200, 190, 74], { base: NOSE_STONE, seed: 83, ink: 4.6, more: () => {
    const glow = (x: number, y: number, rx: number, ry: number, c: string) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); const f = g.createRadialGradient(0, -rx * 0.25, 2, 0, 0, rx); f.addColorStop(0, c); f.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = f; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); };
    // (his brow, his cheeks full of cold, the hollows of his eyes)
    glow(0, -150, 150, 44, 'rgba(232, 230, 208, 0.42)'); for (const d of [-1, 1]) { glow(d * 122, 4, 58, 44, 'rgba(236, 226, 200, 0.55)'); glow(d * 104, -92, 58, 44, 'rgba(34, 38, 34, 0.55)'); }
    glow(0, 42, 118, 40, 'rgba(28, 32, 30, 0.6)');
    for (const d of [-1, 1]) { crack(g, `M${d * 86} -20 Q${d * 104} 16 ${d * 82} 48`, 2.6); crack(g, `M${d * 70} -56 Q${d * 100} -44 ${d * 138} -58`, 2); line(g, `M${d * 156} -14 q${d * 12} 14 ${d * 4} 32`, 1.8, 'rgba(23, 25, 26, 0.5)'); }
    crack(g, 'M-150 -128 L-138 -112 L-146 -98 L-132 -84', 2.4); crack(g, 'M120 -176 L112 -160 L122 -150 L114 -138 M112 -160 L100 -156', 2.4); crack(g, 'M160 40 L144 46 L138 58', 2.2);
    for (const y of [-136, -124]) line(g, `M-34 ${y} Q0 ${y - 8} 34 ${y}`, 2, 'rgba(23, 25, 26, 0.45)');
  } });
  moss(g, [[-172, -104], [-154, -144], [-122, -176], [-80, -192], [-34, -192]], 26, 101); moss(g, [[52, -192], [96, -190], [132, -170], [156, -138]], 20, 113); moss(g, [[-176, 30], [-170, 44], [-150, 58]], 7, 19);
  // (two ferns on his head, as on the walls)
  for (const [x, y, t] of [[-10, -190, 0.1], [2, -191, 0.7], [-20, -190, -0.6]] as const) { g.save(); g.translate(x, y); g.rotate(t); line(g, 'M0 2 Q3 -14 0 -28', 2.2, '#3f5a22'); for (let i = 0; i < 6; i++) for (const d of [-1, 1]) { g.fillStyle = i % 2 ? '#6d8a34' : '#86a344'; g.beginPath(); g.ellipse(d * (6 - i * 0.6), -4 - i * 4.2, 6.2 - i * 0.7, 2, d * -0.5, 0, 7); g.fill(); } g.restore(); }
});
const lips = (k: 'sad' | 'oh' | 'glad') => bake('noseMouth' + k, -48, -16, 96, 32, (g) => {
  if (k === 'glad') { crack(g, 'M-34 -5 Q0 13 34 -6', 4); crack(g, 'M-39 -9 L-32 -4 M39 -10 L32 -5', 2.6); return; }
  const d = k === 'oh' ? 'M-24 0 C-22 -11 22 -12 24 0 C22 12 -22 13 -24 0 Z' : 'M-38 7 C-26 -8 14 -10 36 -2 C28 8 -20 5 -38 7 Z';
  g.fillStyle = '#141716'; g.fill(new Path2D(d)); g.save(); g.translate(0, 2.2); line(g, d, 2.4, 'rgba(226, 224, 200, 0.45)'); g.restore(); line(g, d, 3, INK);
});
/** one of his eyes, the one at the right; the left one is it mirrored */
const big = (k: 'shut' | 'half' | 'wide' | 'tight' | 'glad') => bake('noseEye' + k, -46, -40, 92, 80, (g) => {
  if (k === 'tight') { for (const [d, w] of [['M34 -15 Q6 -10 -24 2 Q6 8 34 18', 5.4], ['M40 -25 Q14 -20 -12 -12', 2.6], ['M40 28 Q16 24 -10 13', 2.6], ['M42 1 L22 1', 2.4]] as const) crack(g, d, w); return; }
  if (k === 'glad') { crack(g, 'M-28 9 Q0 -24 28 8', 5.6); crack(g, 'M-22 18 Q0 25 24 17', 2.4); return; }
  if (k === 'shut') { stone(g, 'M-33 2 C-30 -27 30 -29 34 0 C30 17 -26 19 -33 2 Z', [-35, -28, 36, 18], { base: NOSE_PALE, ink: 2.8, seed: 87 }); line(g, 'M-33 3 Q0 25 34 1', 5.4, INK); crack(g, 'M-24 20 Q2 30 26 18', 2.2); line(g, 'M-20 -14 Q2 -22 24 -13', 1.8, 'rgba(23, 25, 26, 0.45)'); return; }
  g.fillStyle = INK; g.beginPath(); g.ellipse(0, 0, 34, 29, 0, 0, 7); g.fill();
  const f = g.createRadialGradient(-6, -8, 3, 0, 0, 28); f.addColorStop(0, EYE.light); f.addColorStop(0.7, EYE.amber); f.addColorStop(1, EYE.rim); g.fillStyle = f; g.beginPath(); g.ellipse(0, 0, 28.5, 23.5, 0, 0, 7); g.fill();
  if (k === 'half') { g.save(); g.beginPath(); g.ellipse(0, 0, 34, 29, 0, 0, 7); g.clip(); g.translate(0, -2); stone(g, 'M-40 -34 L40 -34 L40 3 Q0 -7 -40 3 Z', [-40, -34, 40, 4], { base: NOSE_PALE, ink: 5, seed: 87 }); g.restore(); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, 33, 28, 0, 0, 7); g.stroke(); }
  line(g, 'M-24 33 Q2 41 26 32', 2.2, 'rgba(23, 25, 26, 0.55)');
});
const bigPupil = () => bake('nosePupil', -14, -14, 28, 28, (g) => { g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 11, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-3.6, -4.4, 3.2, 0, 7); g.fill(); });
/** his eyebrow, a tuft of moss; the right one, its outer end hanging */
const tuft = () => bake('noseBrow', -52, -24, 104, 56, (g) => { moss(g, [[-46, -6], [-34, -17], [-10, -21], [16, -16], [36, -4], [48, 12]], 21, 131); });
/** the bridge and the thick tip of the nose, without its nostrils */
const nose = () => bake('noseNose', -96, -96, 192, 156, (g) => {
  stone(g, 'M-25 -78 C-14 -86 14 -86 25 -78 C30 -50 50 -22 72 4 L-72 4 C-50 -22 -30 -50 -25 -78 Z', [-76, -88, 76, 6], { base: NOSE_STONE, ink: 3.2, seed: 97, more: () => { const f = g.createLinearGradient(0, -86, 0, 4); f.addColorStop(0, 'rgba(230, 228, 206, 0.3)'); f.addColorStop(0.55, 'rgba(150, 148, 128, 0)'); f.addColorStop(1, 'rgba(26, 30, 28, 0.55)'); g.fillStyle = f; g.fillRect(-80, -90, 160, 96); line(g, 'M-22 -60 Q0 -67 22 -60 M-28 -46 Q0 -54 28 -46', 2.2, 'rgba(23, 25, 26, 0.5)'); } });
  stone(g, 'M-79 4 C-92 30 -72 50 -42 46 C-26 54 26 54 42 46 C72 50 92 30 79 4 Z', [-90, 2, 90, 54], { base: NOSE_PALE, ink: 4, seed: 101, more: () => { line(g, 'M-14 18 Q0 28 14 18', 2, 'rgba(23, 25, 26, 0.4)'); crack(g, 'M64 14 L56 22 L62 30', 1.9); } });
});
const nostril = () => bake('noseHole', -24, -18, 48, 36, (g) => { g.save(); g.translate(0, 2.4); g.strokeStyle = 'rgba(232, 228, 204, 0.55)'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, 18, 12, 0, 0, 7); g.stroke(); g.restore(); const f = g.createLinearGradient(0, -12, 0, 12); f.addColorStop(0, '#060808'); f.addColorStop(1, '#262b28'); g.fillStyle = f; g.beginPath(); g.ellipse(0, 0, 18, 12, 0, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke(); });
/** the ledge: the flat upper side of the tip, the brightest stone in the face, worn; a shadow under it, moss on its two ends */
const shelf = () => bake('noseShelf', -96, -8, 192, 44, (g) => {
  g.fillStyle = 'rgba(20, 24, 22, 0.42)'; g.beginPath(); g.roundRect(-78, 8, 156, 13, 6); g.fill();
  stone(g, 'M-88 3 L-84 0 L85 0 L88 4 L85 11 L60 12 L57 10 L22 12 L-30 11.5 L-34 13 L-84 11 Z', [-90, -2, 90, 14], { base: '#d2ceb6', ink: 3, seed: 107, edge: 1, rough: 0.6, more: () => { g.fillStyle = 'rgba(253, 250, 232, 0.96)'; g.fillRect(-90, -2, 180, 9.5); g.fillStyle = 'rgba(196, 190, 164, 1)'; g.fillRect(-90, 7.5, 180, 6); crack(g, 'M-20 1 L-17 7 L-21 12 M44 1 L41 6', 1.5); } });
  moss(g, [[-87, 5], [-80, 1], [-62, 0.5]], 9, 41); moss(g, [[58, 0.5], [76, 0.5], [87, 5]], 8, 43);
});
export interface NoseState { /** eyes: 0 shut .. 1 wide */ open?: number; /** his breath: nostrils, cheeks and brow (0..1) */ swell?: number; /** he can't hold it (0..1) */ tickle?: number; /** the sneeze is out and he feels better (0..1) */ relief?: number; /** the face's width as a share of 370, the nose stays as it is */ small?: number; /** the ledge as a share of 140 */ wide?: number; t?: number }
/** its shadow: on what is behind it, and on the floor it sits on */
const under = () => bake('noseShadow', -230, -216, 470, 306, (g) => { g.save(); g.scale(1, 0.05); const f = g.createRadialGradient(0, 1420, 10, 0, 1420, 205); f.addColorStop(0, 'rgba(18, 16, 16, 0.6)'); f.addColorStop(1, 'rgba(18, 16, 16, 0)'); g.fillStyle = f; g.fillRect(-230, 1200, 470, 420); g.restore(); });
/** a great face and its nose, without what runs out of it */
export function drawGreatNose(ctx: C, x0: number, y: number, s: NoseState, him: Him) {
  const swell = clamp(s.swell ?? 0), tickle = clamp(s.tickle ?? 0), glad = clamp(s.relief ?? 0), k = s.small ?? 1, w = s.wide ?? 1, t = s.t ?? 0, x = x0 + tickle * 2.4 * Math.sin(t * 70), e = k < 1 ? 0.84 : 1, sniff = swell || tickle || glad ? 0 : Math.sin(t * 1.7) * 0.02;
  at(ctx, under(), x0, y, 0, k, 1);
  at(ctx, head(), x0, y, 0, k, 1 + sniff * 0.3);
  const name = glad > 0.3 ? 'glad' : tickle > 0.35 ? 'tight' : (s.open ?? 0) > 0.75 ? 'wide' : (s.open ?? 0) > 0.02 ? 'half' : 'shut', ey = y - 92 - 5 * swell;
  for (const d of [-1, 1]) {
    const ex = x + d * 104 * k; at(ctx, big(name), ex, ey, 0, d * e, e);
    if (name === 'wide' || name === 'half') { const dx = him.x - ex, dy = him.y - ey, far = Math.max(1, Math.hypot(dx, dy)); at(ctx, bigPupil(), ex + (dx / far) * 12 * e, ey + (name === 'half' ? 10 : (dy / far) * 9), 0, e, name === 'half' ? 0.7 * e : e); }
    at(ctx, tuft(), x + d * 100 * k, y - 132 - 15 * swell + 27 * tickle - 6 * glad, d * (-0.2 * swell + 0.12 * tickle), d * e, 1);
  }
  at(ctx, lips(glad > 0.3 ? 'glad' : swell > 0.45 || tickle > 0 ? 'oh' : 'sad'), x, y + 59);
  const fat = w * (1 + 0.05 * swell); at(ctx, nose(), x, y, 0, fat, 1);
  for (const d of [-1, 1]) at(ctx, nostril(), x + d * 34 * w, y + 28, d * 0.12, 0.74 + 0.42 * swell + sniff * 2, 0.72 + 0.5 * swell + sniff * 2);
  at(ctx, shelf(), x, y, 0, fat, 1);
}
/** the water of the sneeze, 96 x 320, its foot at the bottom: the same green water as down the wall, torn at its sides, foam on its head */
const jet = () => bake('noseJet', -52, -326, 104, 332, (g) => {
  let d = 'M-30 0'; for (let y = -20, i = 0; y > -290; y -= 24, i++) d += ` Q${i % 2 ? -46 : -34} ${y + 14} ${i % 2 ? -33 : -40} ${y}`;
  d += ' Q-44 -312 -22 -306 Q-14 -326 2 -312 Q18 -326 26 -304 Q44 -308 39 -284'; for (let y = -262, i = 0; y < -10; y += 24, i++) d += ` Q${i % 2 ? 46 : 33} ${y - 10} ${i % 2 ? 33 : 40} ${y}`; d += ' L30 0 Z';
  const p = new Path2D(d); g.save(); g.clip(p);
  const f = g.createLinearGradient(-42, 0, 42, 0); f.addColorStop(0, '#2f7d5e'); f.addColorStop(0.25, '#1f5f4a'); f.addColorStop(0.7, '#2a7458'); f.addColorStop(1, '#4fa37c'); g.fillStyle = f; g.fillRect(-52, -330, 104, 340);
  for (const [x, w, a, b, c] of [[-24, 5, -290, -20, '#7fd0a4'], [-12, 3, -240, 0, '#a9ecc6'], [-3, 7, -300, -60, '#5fb48a'], [7, 3, -200, 0, '#c9f7db'], [16, 5, -296, -90, '#86d6aa'], [26, 3, -170, -8, '#a9ecc6']] as const) { g.strokeStyle = c; g.lineWidth = w; g.globalAlpha = 0.8; g.beginPath(); g.moveTo(x, b); for (let y = b; y > a; y -= 30) g.quadraticCurveTo(x + 4, y - 8, x + (y % 60 ? 2 : -2), y - 30); g.stroke(); }
  g.globalAlpha = 1; for (const [x, y, q] of [[-26, -296, 13], [-8, -306, 14], [12, -304, 15], [28, -292, 12], [0, -290, 16]] as const) { g.fillStyle = 'rgba(214, 250, 228, 0.85)'; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); }
  g.restore(); g.strokeStyle = '#bff0d2'; g.lineWidth = 3.2; g.stroke(p); g.strokeStyle = 'rgba(18, 58, 44, 0.75)'; g.lineWidth = 1.3; g.stroke(p);
});
const bead = () => bake('noseBead', -9, -12, 18, 24, (g) => { const p = new Path2D('M0 -9 Q8 3 0 9 Q-8 3 0 -9 Z'); g.fillStyle = '#6cc096'; g.fill(p); g.fillStyle = '#e6fff0'; g.beginPath(); g.ellipse(-1.6, 3, 1.4, 2.8, 0, 0, 7); g.fill(); g.strokeStyle = '#1d5a45'; g.lineWidth = 1.3; g.stroke(p); });
/** the sneeze: its water `tall` px up from the nostrils (the ledge at y), `wet` how much of it is left (0..1), `u` how far through it is (0..1) */
export function drawSneezeWater(ctx: C, x: number, y: number, tall: number, wet: number, u: number) {
  if (tall <= 0 || wet <= 0) return;
  const p = jet(), was = ctx.globalAlpha;
  if (!p) return;
  ctx.globalAlpha = was * Math.min(1, wet * 1.4) * 0.92; const share = Math.min(1, tall / 320), h = p.c.height * share;
  // (a short one is the upper end of the column, not the whole of it pressed flat)
  ctx.drawImage(p.c, 0, 0, p.c.width, h, x - 46 - 6 * (1 - wet), y + 16 - tall, 92 + 12 * (1 - wet), tall);
  for (let i = 0; i < 9; i++) { const d = i % 2 ? 1 : -1; at(ctx, bead(), x + d * (34 + (26 + i * 13) * u), y - 20 - tall * (0.2 + 0.09 * i) - 60 * u + 220 * u * u, d * (0.5 - u), 1.15 - 0.07 * i, 1.15 - 0.07 * i); }
  ctx.globalAlpha = was;
}
/** what hangs from one nostril; its top at (x, y), `long` 0..1 */
const cold = () => bake('noseCold', -13, -2, 26, 46, (g) => { const p = new Path2D('M-4 0 L4 0 Q3 16 8 27 Q10 40 0 41 Q-10 40 -8 27 Q-3 16 -4 0 Z'), f = g.createLinearGradient(-9, 0, 9, 40); f.addColorStop(0, '#3f8f6c'); f.addColorStop(0.6, '#79c99e'); f.addColorStop(1, '#4aa37b'); g.fillStyle = f; g.fill(p); g.fillStyle = '#eafff2'; g.beginPath(); g.ellipse(-3, 30, 1.8, 4.4, 0.1, 0, 7); g.fill(); g.strokeStyle = '#1d4f3d'; g.lineWidth = 2; g.stroke(p); });
export function drawNoseCold(ctx: C, x: number, y: number, long: number) { if (long > 0) at(ctx, cold(), x, y, 0, 1, long); }

/** bakes everything before it is seen */
export function warmStoneFaces(stones = 4) { for (let m = 0; m < stones; m++) { body(m); hole(m); lit(m); } for (const k of [0, 1, 2] as const) eye(k); pupil(); mouth('calm'); mouth('oh'); mouth('cross'); frown(); lift(); chip(); under(); head(); lips('sad'); lips('oh'); lips('glad'); for (const k of ['shut', 'half', 'wide', 'tight', 'glad'] as const) big(k); bigPupil(); tuft(); nose(); nostril(); shelf(); jet(); bead(); cold(); }
