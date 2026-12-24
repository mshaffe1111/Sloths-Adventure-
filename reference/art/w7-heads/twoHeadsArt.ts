/**
 * twoHeadsArt: 7-4's two great heads he rides, and the two bodies that wait for them, drawn by code in the great stone bird's own hand (ART-W6, for headArt.ts and the doorkeepers).
 *
 * WHO IS WHO, by shape alone:   0  the ROUND one: a ball, honey stone, a wide smile; its body is round and has a round bowl between the shoulders
 *                               1  the THREE-CORNERED one: red stone, a long nose; its body is square-cut and has a notch there that its corner fits
 * The three-cornered stone is a shape of one width: however it is turned it stands exactly 128 high, and once round it has gone as far as the ball. So the engine rolls both alike (HEAD.r 64)
 * and he stands level on both; only its middle goes up and down (`middle`), and it waddles.
 * Units: the game's pixels. A head: (x, y) the middle of the ball, the floor at y + 64, his feet at y - 64. A body: (x, y) the floor under it. Every part is baked once at twice its size.
 * The stone turns, the light and the face do not. Pictures only: when and where is the engine's.
 */
import { INK, at, bake, crack, line, moss, rand, stone } from '../w7-greatbird/greatStoneBirdArt.ts';

export { paintParts } from '../w7-greatbird/greatStoneBirdArt.ts';

type C = CanvasRenderingContext2D;
type P2 = readonly [number, number];
export type Kind = 0 | 1;
const clamp = (v: number) => Math.max(0, Math.min(1, v)), mix = (a: number, b: number, u: number) => a + (b - a) * u, ease = (u: number) => u * u * (3 - 2 * u);
const R = 64, TAU = Math.PI * 2, THIRD = TAU / 3;
const HONEY = '#c4a243', HONEY_PALE = '#dcc67c', RED = '#a85f45', RED_PALE = '#c98d6c';
const BASE = [HONEY, RED] as const, PALE = [HONEY_PALE, RED_PALE] as const;
const EYE = { light: '#fdf1c2', amber: '#f0d88c', rim: '#c79a3e' } as const;

// ---------------- the two shapes
/** the three-cornered one: its corners `ARM` from its middle, each rounded by `NUB`; the sides are arcs about the corner across */
const NUB = 15, WIDE = 128 - 2 * NUB, ARM = WIDE / Math.sqrt(3);
/** how far its edge is from its middle, toward `a` off a corner (rad) */
const reach = (a: number) => { const q = Math.abs((((a + THIRD / 2) % THIRD) + THIRD) % THIRD - THIRD / 2); return q <= Math.PI / 6 ? ARM * Math.cos(q) + NUB : 128 - ARM * Math.cos(Math.PI / 3 - q) - NUB; };
/** its middle over the ball's middle (px, down is +): so that it stands on the floor, whichever way it is turned */
export const middle = (kind: Kind, turn: number) => (kind ? R - reach(Math.PI - turn) : 0);
/** the turn at which it sits in its body: a corner down */
export const SEAT = [0, Math.PI / 3] as const;
/** the outline about its middle, a corner up, drawn in by `inset` */
function outline(kind: Kind, inset = 0): P2[] {
  const p: P2[] = [];
  if (!kind) { for (let i = 0; i < 72; i++) { const a = (i / 72) * TAU; p.push([Math.cos(a) * (R - inset), Math.sin(a) * (R - inset)]); } return p; }
  for (let k = 0; k < 3; k++) {
    const a = -Math.PI / 2 + k * THIRD, vx = Math.cos(a) * ARM, vy = Math.sin(a) * ARM, b = a + THIRD / 2 + Math.PI, wx = Math.cos(b) * ARM, wy = Math.sin(b) * ARM;
    for (let i = 0; i <= 8; i++) { const n = a - Math.PI / 6 + (i / 8) * (Math.PI / 3); p.push([vx + Math.cos(n) * (NUB - inset), vy + Math.sin(n) * (NUB - inset)]); }
    for (let i = 1; i < 14; i++) { const n = a + Math.PI / 6 + (i / 14) * (Math.PI / 3); p.push([wx + Math.cos(n) * (WIDE + NUB - inset), wy + Math.sin(n) * (WIDE + NUB - inset)]); }
  }
  return p;
}
const path = (p: ReadonlyArray<P2>) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ') + ' Z';
const glow = (g: C, x: number, y: number, rx: number, ry: number, c: string) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); const f = g.createRadialGradient(0, 0, 1, 0, 0, rx); f.addColorStop(0, c); f.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = f; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore(); };

// ---------------- a head
/** the stone that turns: no light on it, or the light would go round with it */
const ball = (kind: Kind) => bake(`roller${kind}`, -80, -80, 160, 160, (g) => {
  const p = new Path2D(path(outline(kind, 2))), r = rand(131 + kind * 17);
  g.save(); g.clip(p); g.fillStyle = BASE[kind]; g.fillRect(-80, -80, 160, 160);
  for (let i = 0; i < 60; i++) { g.fillStyle = r() < 0.5 ? 'rgba(74, 56, 38, 0.11)' : 'rgba(250, 238, 206, 0.16)'; g.beginPath(); g.ellipse(-76 + r() * 152, -76 + r() * 152, 5 + r() * 14, 4 + r() * 8, r() * 3, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(58, 42, 30, 0.30)'; g.lineWidth = 17; g.stroke(p); g.strokeStyle = 'rgba(58, 42, 30, 0.26)'; g.lineWidth = 9; g.stroke(p);
  for (let i = 0; i < 20; i++) { const x = -70 + r() * 140, y = -70 + r() * 140, s = 0.9 + r() * 1.5; g.fillStyle = 'rgba(58, 42, 30, 0.5)'; g.beginPath(); g.ellipse(x, y, s * 1.4, s, 0.4, 0, 7); g.fill(); g.fillStyle = 'rgba(250, 238, 206, 0.5)'; g.fillRect(x - s, y + s, s * 2, 0.8); }
  // (cut into its rim: what shows that it turns)
  if (!kind) for (let i = 0; i < 9; i++) { if (i === 7) continue; const a = i * (TAU / 9), k = i % 3 ? 5 : 8; g.save(); g.rotate(a); crack(g, `M${-k} -54 L${k} -54`, 2.4); g.restore(); }
  else for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * THIRD); crack(g, 'M-7 -48 L0 -59 L7 -48 Z', 2.4); crack(g, 'M-30 44 L-20 47 M20 47 L30 44', 2.2); g.restore(); }
  crack(g, kind ? 'M-46 40 L-36 30 L-40 22' : 'M58 14 L48 18 L44 28 L36 30', 2);
  g.restore();
  g.strokeStyle = INK; g.lineWidth = 4.2; g.stroke(p);
});
/** the moss on it: it turns with the stone, over the light */
const grown = (kind: Kind) => bake(`rollerMoss${kind}`, -80, -80, 160, 160, (g) => {
  g.save(); if (!kind) { g.rotate(-0.5); moss(g, [[-38, -47], [-24, -58], [0, -63], [22, -59], [34, -52]], 11, 211); } else moss(g, [[-22, -56], [-12, -68], [0, -72], [12, -68], [19, -58]], 10, 223); g.restore();
});
/** the light and the line, which stay where they are while the stone turns under them. The three-cornered one's edge moves, so it has eight, each for a piece of a third of a turn */
const LIGHTS = [1, 8] as const;
const light = (kind: Kind, i: number) => bake(`rollerLight${kind}${i}`, -72, -74, 144, 146, (g) => { glow(g, -17, -21, 38, 32, 'rgba(255, 248, 220, 0.62)'); glow(g, 12, 25, 42, 28, 'rgba(48, 34, 26, 0.46)'); });
/** an eye: 0 shut, a lid cut in stone; 1 half; 2 open; 3 shut and glad */
const eye = (kind: Kind, k: 0 | 1 | 2 | 3) => bake(`rollerEye${kind}${k}`, -20, -20, 40, 40, (g) => {
  if (k === 3) { crack(g, 'M-12 5 Q0 -12 12 5', 4); return; }
  if (!k) { g.save(); g.beginPath(); g.ellipse(0, 0, 13.5, 10.5, 0, 0, 7); g.clip(); const f = g.createLinearGradient(0, -11, 0, 9); f.addColorStop(0, PALE[kind]); f.addColorStop(1, BASE[kind]); g.fillStyle = f; g.fillRect(-15, -12, 30, 24); g.restore(); g.strokeStyle = 'rgba(58, 42, 30, 0.6)'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, 0, 13.5, 10.5, 0, Math.PI, 0); g.stroke(); line(g, 'M-13.4 1.5 Q0 13.5 13.4 1.5', 4, INK); return; }
  g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 14.6, 0, 7); g.fill();
  const f = g.createRadialGradient(-3, -4, 1.5, 0, 0, 12); f.addColorStop(0, EYE.light); f.addColorStop(0.7, EYE.amber); f.addColorStop(1, EYE.rim); g.fillStyle = f; g.beginPath(); g.arc(0, 0, 11.6, 0, 7); g.fill();
  if (k === 1) { g.save(); g.beginPath(); g.arc(0, 0, 14.6, 0, 7); g.clip(); const l = g.createLinearGradient(0, -14, 0, 0); l.addColorStop(0, PALE[kind]); l.addColorStop(1, BASE[kind]); g.fillStyle = l; g.fillRect(-16, -16, 32, 15); g.restore(); line(g, 'M-14 -1 L14 -1', 3.6, INK); g.strokeStyle = INK; g.lineWidth = 2.4; g.beginPath(); g.arc(0, 0, 13.6, Math.PI, 0); g.stroke(); }
});
const pupil = () => bake('rollerPupil', -8, -8, 16, 16, (g) => { g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 5.8, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-2, -2.3, 1.9, 0, 7); g.fill(); });
const nose = (kind: Kind) => bake(`rollerNose${kind}`, -18, -30, 36, 56, (g) => {
  if (!kind) stone(g, 'M-9 0 C-9 -9 9 -9 9 0 C9 8 -9 8 -9 0 Z', [-11, -9, 11, 9], { base: HONEY_PALE, ink: 2.8, seed: 151, edge: 3 });
  else stone(g, 'M-4.5 -22 Q0 -25 4.5 -22 L6 0 L11 11 Q9 18 0 18 Q-9 18 -11 11 L-6 0 Z', [-12, -25, 12, 19], { base: RED_PALE, ink: 2.8, seed: 157, edge: 3 });
});
/** its mouth: round the round one's, short and to one side the other's */
const mouth = (kind: Kind, k: 'calm' | 'oh' | 'glad' | 'sorry') => bake(`rollerMouth${kind}${k}`, -34, -14, 68, 30, (g) => {
  if (k === 'oh') { g.fillStyle = '#1b1310'; g.beginPath(); g.ellipse(0, 1, 8, 8.5, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255, 240, 210, 0.5)'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 2, 10, 0.5, 2.6); g.stroke(); return; }
  if (k === 'glad') { const w = kind ? 18 : 27, d = `M${-w} -5 Q0 -1 ${w} -5 Q${w * 0.7} 13 0 13 Q${-w * 0.7} 13 ${-w} -5 Z`; g.fillStyle = '#1b1310'; g.fill(new Path2D(d)); g.save(); g.clip(new Path2D(d)); g.fillStyle = '#a8483c'; g.beginPath(); g.ellipse(0, 14, w * 0.55, 7, 0, 0, 7); g.fill(); g.restore(); line(g, d, 3, INK); return; }
  if (k === 'sorry') { crack(g, kind ? 'M-10 4 Q0 -4 10 4' : 'M-15 5 Q0 -6 15 5', 3.6); return; }
  if (kind) { crack(g, 'M-9 1 Q1 5 11 -3', 3.4); return; }
  crack(g, 'M-26 -6 Q0 15 26 -6', 3.8); crack(g, 'M-30 -8 L-23 -5 M30 -8 L23 -5', 2.6);
});
const cheek = () => bake('rollerCheek', -14, -10, 28, 20, (g) => glow(g, 0, 0, 13, 9, 'rgba(214, 110, 74, 0.5)'));
const brow = (kind: Kind) => bake(`rollerBrow${kind}`, -18, -8, 36, 16, (g) => stone(g, kind ? 'M-14 0 L-12 -5 L13 -3 L14 2 L-12 5 Z' : 'M-13 3 Q-8 -6 2 -5 Q12 -4 13 3 Q2 -1 -13 3 Z', [-15, -7, 15, 6], { base: PALE[kind], ink: 2.4, seed: 163, edge: 2 }));

export interface HeadState {
  /** each eye: 0 shut .. 1 open */ open?: readonly [number, number]; /** the way it means to go (-1..1) */ look?: number; /** how flat a landing has it (0..1) */ press?: number; /** its mouth, open (0..1) */ oh?: number;
  /** it bumped its nose (0..1) */ sorry?: number; /** it has its body again (0..1) */ glad?: number; /** how it leans on its body, asleep against its friend (rad) */ tilt?: number;
}
/** a head as it is now: (x, y) as the engine's ball has it, `turn` how far round it has gone (rad) */
export function drawRoller(ctx: C, kind: Kind, x: number, y: number, turn: number, s: HeadState = {}) {
  const press = s.press ?? 0, look = s.look ?? 0, glad = clamp(s.glad ?? 0), sorry = clamp(s.sorry ?? 0), open = s.open ?? [0, 0], oh = s.oh ?? 0, m = middle(kind, turn);
  ctx.save(); ctx.translate(x, y + R); if (s.tilt) ctx.rotate(s.tilt); ctx.scale(1 + 0.05 * press, 1 - 0.05 * press); ctx.translate(0, m - R);
  at(ctx, ball(kind), 0, 0, turn);
  if (kind) { const step = THIRD / LIGHTS[1], u = ((turn % THIRD) + THIRD) % THIRD, i = Math.round(u / step); at(ctx, light(1, i % LIGHTS[1]), 0, 0, u - i * step); } else at(ctx, light(0, 0), 0, 0);
  at(ctx, grown(kind), 0, 0, turn);
  // the face stays upright, and slides over to the side it looks
  const f = look * 10, sit = kind ? 20 : 22, ey = kind ? -9 : -11; ctx.translate(f, 0);
  if (!kind) for (const d of [-1, 1]) at(ctx, cheek(), d * 31, 10);
  for (const i of [0, 1] as const) {
    const ex = (i ? sit : -sit), o = open[i], k = glad > 0.4 ? 3 : o < 0.06 ? 0 : o < 0.7 ? 1 : 2, d = i ? 1 : -1;
    at(ctx, eye(kind, k), ex, ey);
    if (k === 1 || k === 2) at(ctx, pupil(), ex + look * 5, ey + (k === 1 ? 4.5 : -0.5), 0, 1, k === 1 ? 0.72 : 1);
    if (k) at(ctx, brow(kind), ex, ey - 18 - (oh + glad) * 2 + sorry * 2, d * (sorry * 0.42 + (kind ? 0.1 : 0) - glad * 0.1), d, 1);
  }
  at(ctx, nose(kind), look * 2, kind ? 6 : 4);
  at(ctx, mouth(kind, glad > 0.4 ? 'glad' : oh > 0.35 ? 'oh' : sorry > 0.4 ? 'sorry' : 'calm'), kind ? look * 2 + (glad > 0.4 || oh > 0.35 ? 0 : 3) : 0, kind ? 32 : 26);
  ctx.restore();
}

// ---------------- a body
/** sitting it is 228 to its rim and 356 with its head on; it gets up by `rise`; its arms: shoulder, elbow, palm */
export const KEEPER = { rise: 100, seat: 228, upper: 100, fore: 104, palm: 84 } as const;
export interface At { x: number; y: number }
export interface KeeperPose { /** 0 sits .. 1 stands */ up?: number; /** its left and its right hand (as we see them): where the middle of the palm's flat top is; none: on its knee */ hands?: readonly [At | null, At | null]; /** its breath (s) */ t?: number }
const DEPTH = [30, 46] as const; // (how deep the hollow between its shoulders is)
/** the lower part of a head as it sits in its hollow: the hollow's own edge, from the left rim to the right one; (0, 0) its lowest point */
function hollow(kind: Kind): P2[] {
  const c = Math.cos(SEAT[kind]), s = Math.sin(SEAT[kind]), low = kind ? reach(0) : R, o = outline(kind).map(([x, y]) => [x * c - y * s, x * s + y * c + -low] as const);
  return o.filter(([, y]) => y > -DEPTH[kind]).sort((a, b) => a[0] - b[0]);
}
const torso = (kind: Kind) => bake(`keeperBody${kind}`, -140, -64, 280, 270, (g) => {
  const h = hollow(kind), D = DEPTH[kind], a = h[0], z = h[h.length - 1], cut = h.map(([x, y]) => `L${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const d = kind ? `M${a[0] - 3} ${-D} ${cut} L${z[0] + 3} ${-D} L76 ${-D + 6} L112 -20 L116 34 L98 60 L92 178 L70 192 L-70 192 L-92 178 L-98 60 L-116 34 L-112 -20 L-76 ${-D + 6} Z`
    : `M${a[0] - 3} ${-D} ${cut} L${z[0] + 3} ${-D} C92 -34 116 -8 118 34 C132 96 122 170 84 190 L-84 190 C-122 170 -132 96 -118 34 C-116 -8 -92 -34 ${a[0] - 3} ${-D} Z`;
  stone(g, d, [-126, -D, 126, 194], { base: BASE[kind], seed: 171 + kind * 6, ink: 4.6, more: () => {
    if (!kind) { glow(g, -22, 78, 92, 74, 'rgba(255, 246, 214, 0.4)'); crack(g, 'M-122 66 Q0 104 122 66', 2.6); crack(g, 'M-122 122 Q0 162 122 122', 2.6); crack(g, 'M-46 81 L-48 136 M44 82 L46 137 M0 152 L0 192 M-84 134 L-80 180 M84 134 L80 180 M-90 74 L-92 24 M86 74 L88 40', 2.2); crack(g, 'M70 92 L60 104 L68 114 L58 126', 2); for (const x of [-22, 0, 22]) crack(g, `M${x - 6} 112 L${x} 102 L${x + 6} 112 Z`, 2.2); }
    else { crack(g, 'M-96 62 L96 62', 2.6); crack(g, 'M-92 124 L92 124', 2.6); crack(g, 'M-44 62 L-44 124 M44 62 L44 124 M0 124 L0 186', 2.2); for (const x of [-20, 0, 20]) crack(g, `M${x - 6} 88 L${x + 6} 88 L${x} 99 Z`, 2.2); crack(g, 'M-84 140 L-74 152 L-80 164', 2.2); }
    // (whose head belongs here, cut into its chest)
    g.save(); g.translate(0, kind ? 26 : 34); g.scale(0.27, 0.27); if (kind) g.rotate(Math.PI); crack(g, path(outline(kind)), 11); g.restore();
    // the hollow: its lip worn bright
    g.save(); g.translate(0, 3); g.beginPath(); h.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = 'rgba(255, 246, 216, 0.85)'; g.lineWidth = 7; g.stroke(); g.restore();
  } });
  if (kind) { moss(g, [[-113, -14], [-108, -20], [-90, -31], [-70, -39]], 13, 181); moss(g, [[84, -34], [100, -26], [112, -18]], 9, 183); } else { moss(g, [[-114, 4], [-102, -14], [-84, -26], [-66, -30]], 14, 185); moss(g, [[76, -28], [96, -18], [108, -4]], 9, 187); }
});
/** the head's shade on its own chest */
const chin = () => bake('keeperChin', -80, -30, 160, 100, (g) => glow(g, 0, 6, 60, 30, 'rgba(24, 18, 16, 0.5)'));
/** shin and foot, the knee at the top: (0, 0) on the floor */
const leg = (kind: Kind) => bake(`keeperLeg${kind}`, -52, -126, 104, 132, (g) => {
  stone(g, kind ? 'M-32 -112 L30 -112 L34 -30 L44 -22 L46 0 L-40 0 L-38 -24 L-34 -32 Z' : 'M-34 -84 C-36 -122 34 -122 34 -84 L34 -32 C50 -26 50 -6 42 0 L-38 0 C-46 -10 -44 -26 -34 -32 Z', [-46, -118, 48, 0], { base: BASE[kind], seed: 191 + kind, ink: 4, more: () => { glow(g, -6, -92, 32, 24, 'rgba(255, 246, 214, 0.45)'); line(g, 'M-33 -32 Q0 -24 35 -31', 2.4, 'rgba(23, 25, 26, 0.6)'); for (const x of [-14, 8, 28]) crack(g, `M${x} -12 L${x + 1} -1`, 2.2); if (kind) crack(g, 'M-32 -74 L32 -74', 2.2); } });
  moss(g, [[-40, -8], [-34, -13], [-20, -14]], 6, 193);
});
/** what shows of its thigh once it stands, behind the body: from the knee (0, 0) up */
const thigh = (kind: Kind) => bake(`keeperThigh${kind}`, -34, -70, 68, 104, (g) => stone(g, kind ? 'M-27 -66 L27 -66 L27 30 L-27 30 Z' : 'M-29 -66 L29 -66 C32 -30 30 0 28 30 L-28 30 C-30 0 -32 -30 -29 -66 Z', [-32, -68, 32, 32], { base: BASE[kind], seed: 217 + kind, ink: 4, dim: 0.22 }));
/** the upper arm and the forearm: from (0, 0) down */
const upper = (kind: Kind) => bake(`keeperUpper${kind}`, -30, -28, 60, 142, (g) => stone(g, kind ? 'M-24 -18 L22 -20 L21 106 L-20 108 Z' : 'M-25 0 C-25 -30 25 -30 25 0 C27 40 23 80 20 110 L-20 110 C-23 80 -27 40 -25 0 Z', [-28, -26, 28, 112], { base: BASE[kind], seed: 195 + kind, ink: 3.8, more: () => { crack(g, 'M-23 46 Q0 54 23 45', 2.2); } }));
const fore = (kind: Kind) => bake(`keeperFore${kind}`, -28, -26, 56, 150, (g) => { stone(g, kind ? 'M-21 -16 L20 -17 L18 104 L-18 104 Z' : 'M-21 0 C-21 -25 21 -25 21 0 C22 40 20 84 17 104 L-17 104 C-20 84 -22 40 -21 0 Z', [-24, -22, 24, 106], { base: BASE[kind], seed: 197 + kind, ink: 3.8, more: () => { for (const y of [80, 90]) line(g, `M-19 ${y} Q0 ${y + 6} 19 ${y}`, 2.6, 'rgba(23, 25, 26, 0.55)'); } }); });
/** its hand on its knee, from the front; the right one */
const paw = (kind: Kind) => bake(`keeperPaw${kind}`, -34, -20, 68, 54, (g) => { for (const [i, x] of [-20, -6, 8, 21].entries()) stone(g, `M${x - 7} 0 L${x + 7} 0 L${x + 6} ${22 - i} Q${x} ${29 - i} ${x - 6} ${22 - i} Z`, [x - 8, -2, x + 8, 29], { base: BASE[kind], ink: 3, seed: 201 + i, edge: 4 }); stone(g, kind ? 'M-28 -14 L28 -15 L29 6 L-29 7 Z' : 'M-28 4 C-32 -20 32 -20 29 4 Q0 13 -28 4 Z', [-30, -17, 30, 10], { base: PALE[kind], ink: 3.4, seed: 207, edge: 5 }); });
/** its open palm, a thing to stand on: (0, 0) the middle of its flat top, `KEEPER.palm` wide; the thumb on the side of its head */
const palm = (kind: Kind) => bake(`keeperPalm${kind}`, -56, -22, 112, 66, (g) => {
  stone(g, 'M34 6 Q32 -14 41 -17 Q51 -17 50 0 L42 18 Z', [30, -18, 52, 20], { base: BASE[kind], ink: 3.2, seed: 211, edge: 4 });
  stone(g, 'M-46 2 L-43 0 L42 0 L45 3 C46 18 30 34 16 38 L-16 38 C-32 34 -48 20 -46 2 Z', [-48, -1, 47, 40], { base: PALE[kind], ink: 3.6, seed: 213, edge: 5, more: () => { g.fillStyle = 'rgba(255, 250, 228, 0.92)'; g.fillRect(-50, 0, 100, 6); g.fillStyle = 'rgba(58, 42, 30, 0.35)'; g.fillRect(-50, 6, 100, 1.8); for (const x of [-26, -8, 10]) line(g, `M${x} 9 Q${x + 1} 20 ${x + 5} 29`, 2.2, 'rgba(23, 25, 26, 0.55)'); } });
});

/** where things are on it now: the lowest point of its hollow, its head's ball, a shoulder (d -1 left, 1 right), a hand on its knee, how far its palm can go from the shoulder */
export function keeperAt(kind: Kind, x: number, y: number, s: KeeperPose = {}) {
  const up = ease(clamp(s.up ?? 0)), sigh = Math.sin((s.t ?? 0) * 1.5) * 1.4, rest = y - KEEPER.seat - KEEPER.rise * up + DEPTH[kind] - 30 + sigh;
  return { /** the head's ball: its middle, and how it is turned */ head: { x, y: rest - R, turn: SEAT[kind] }, rest, shoulder: (d: 1 | -1): At => ({ x: x + d * 100, y: rest + 14 }), knee: (d: 1 | -1): At => ({ x: x + d * 60, y: y - 116 }), far: KEEPER.upper + KEEPER.fore - 6 };
}
/** a hand on its way from the knee (u 0) to `to` (u 1): out and round, never through its own belly. Under 0.3 give the pose no hand at all: it still lies on the knee */
export function keeperHand(kind: Kind, x: number, y: number, s: KeeperPose, d: 1 | -1, to: At, u: number): At | null {
  if (u < 0.3) return null;
  const a = keeperAt(kind, x, y, s).knee(d), k = ease((u - 0.3) / 0.7), side = Math.sign(to.x - x) || d; return { x: mix(a.x + d * 44, to.x, k) + side * 46 * Math.sin(k * Math.PI), y: mix(a.y - 10, to.y, k) };
}
/** the body as it is now. `head`: draw it between (the arms go in front of it); it gets the ball's middle and turn */
export function drawKeeper(ctx: C, kind: Kind, x: number, y: number, s: KeeperPose = {}, head?: (x: number, y: number, turn: number) => void) {
  const q = keeperAt(kind, x, y, s);
  if ((s.up ?? 0) > 0.05) for (const d of [-1, 1] as const) at(ctx, thigh(kind), x + d * 54, y - 96, 0, d, 1);
  at(ctx, torso(kind), x, q.rest, 0);
  if (head) { at(ctx, chin(), x, q.rest); head(q.head.x, q.head.y, q.head.turn); }
  for (const d of [-1, 1] as const) at(ctx, leg(kind), x + d * 54, y, 0, d, 1);
  for (const d of [-1, 1] as const) {
    const to = s.hands?.[d < 0 ? 0 : 1] ?? null, a = q.shoulder(d), h = to ?? q.knee(d), wy = to ? h.y + 32 : h.y - 8, dx = h.x - a.x, dy = wy - a.y,
      // (a near hand: the elbow comes toward us, and the arm looks shorter; it never sticks out like a wing)
      near = Math.max(0.66, Math.min(1, (Math.hypot(dx, dy) / (KEEPER.upper + KEEPER.fore)) * 1.3)), U = KEEPER.upper * near, F = (KEEPER.fore - 4) * near, far = Math.min(U + F - 0.5, Math.max(Math.abs(U - F) + 1, Math.hypot(dx, dy))), way = Math.atan2(dy, dx), bend = Math.acos(clamp((U * U + far * far - F * F) / (2 * U * far)));
    // (its elbow out and down, the way elbows hang)
    let u = 0, best = -Infinity; for (const b of [-bend, bend]) { const v = (to ? 1 : -0.4) * Math.sin(way + b) + 0.9 * d * Math.cos(way + b); if (v > best) { best = v; u = way + b; } }
    const ex = a.x + Math.cos(u) * U, ey = a.y + Math.sin(u) * U;
    at(ctx, upper(kind), a.x, a.y, u - Math.PI / 2, d, near); at(ctx, fore(kind), ex, ey, Math.atan2(wy - ey, h.x - ex) - Math.PI / 2, d, near);
    if (to) at(ctx, palm(kind), h.x, h.y, 0, h.x > x ? -1 : 1, 1); else at(ctx, paw(kind), h.x, h.y, 0, d, 1);
  }
}
/** bakes everything before it is seen */
export function warmTwoHeads(kinds: ReadonlyArray<Kind> = [0, 1]) { pupil(); cheek(); chin(); for (const k of kinds) { ball(k); grown(k); for (let i = 0; i < LIGHTS[k]; i++) light(k, i); nose(k); brow(k); for (const e of [0, 1, 2, 3] as const) eye(k, e); for (const m of ['calm', 'oh', 'glad', 'sorry'] as const) mouth(k, m); torso(k); thigh(k); leg(k); upper(k); fore(k); paw(k); palm(k); } }
