/**
 * fistVineArt — THE STONE FIST, its toe and the vine it holds, drawn (fistVine.ts, ENG-W6LEAF). Every picture is a NAMED STAND-IN (FIST_FRAMES) in the
 * gray of World 7's faces, through the ONE lookup `fistPic`: a painted frame of the same name drops in there. Baked once, stamped: no path, gradient or
 * filter in a frame. An eye shut is a line, open it is a round hole with light in it: told apart by shape, with the sound off. The vine itself is the
 * game's own painted vine (castArt.ts vineTile), brown while it is rolled: once down it is a vine like every other.
 */
import { FIST, type FistLook } from './fistVine.ts';
import { vineTile } from './castArt.ts';
import { layRope } from './ropeArt.ts';

export const FIST_FRAMES = {
  fist: { w: 112, h: 104, what: 'the fist from in front: the back of the hand with a brow and a nose, four fingers curled under it, the thumb across' },
  hand: { w: 156, h: 128, what: 'the same hand open: four fingers hanging straight down and apart' },
  shut: { w: 62, h: 20, what: 'two eyes shut: two lines' },
  half: { w: 62, h: 34, what: 'two eyes half open: heavy lids' },
  wide: { w: 62, h: 34, what: 'two eyes open: round holes with light in them, no pupils' },
  pupil: { w: 10, h: 10, what: 'one pupil' },
  knuckle: { w: 22, h: 14, what: 'one knuckle lit' },
  roll: { w: 74, h: 72, what: 'the brown vine rolled tight, its end tucked in, a dead leaf or two' },
  arm: { w: 40, h: 30, what: 'a piece of the arm, repeated along it' },
  toe: { w: 76, h: 40, what: 'the big toe out of his floor, its nail up; asleep: a line on the nail' },
  toeLit: { w: 76, h: 40, what: 'the toe trodden on: pressed down, its eye open, light round the nail' },
} as const;
export type FistFrame = keyof typeof FIST_FRAMES;
type G = CanvasRenderingContext2D;
const INK = '#26262b', EDGE = '#5b5b63', BODY = '#9a9aa2', TOP = '#c9c9cf', RAISED = '#b4b4bc', LIGHT = '#fffbe8', BROWN = '#8a5a32', BARK = '#5b3a1e';
const DENSITY = 2, baked = new Map<FistFrame, HTMLCanvasElement>();
/** THE ONE LOOKUP: the picture of this name */
export function fistPic(name: FistFrame): HTMLCanvasElement | null {
  const had = baked.get(name);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const f = FIST_FRAMES[name], c = document.createElement('canvas');
  c.width = f.w * DENSITY; c.height = f.h * DENSITY;
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(DENSITY, DENSITY);
  g.lineJoin = g.lineCap = 'round';
  PAINT[name](g, f.w, f.h);
  baked.set(name, c);
  return c;
}
const stone = (g: G, x: number, y: number, w: number, h: number, r: number, col: string = BODY) => {
  g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = col; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
  g.fillStyle = TOP; g.fillRect(x + r * 0.8, y + 3, w - r * 1.6, 4);
};
/** the back of the hand: the face's own stone, its brow and nose (the eyes are laid on it) */
const back = (g: G, x: number, y: number) => {
  stone(g, x, y, 92, 62, 16);
  g.fillStyle = EDGE; g.fillRect(x + 12, y + 17, 68, 3);
  g.fillStyle = TOP; g.fillRect(x + 11, y + 9, 70, 8);
  g.fillStyle = RAISED; g.beginPath(); g.moveTo(x + 43, y + 22); g.lineTo(x + 49, y + 22); g.lineTo(x + 53, y + 46); g.lineTo(x + 39, y + 46); g.fill();
};
const PAINT: Record<FistFrame, (g: G, w: number, h: number) => void> = {
  fist(g) {
    back(g, 10, 4);
    for (let i = 0; i < 4; i++) stone(g, 12 + i * 22, 58, 22, 34, 9, RAISED);
    // (the thumb across them)
    g.save(); g.translate(30, 88); g.rotate(-0.12); stone(g, 0, -8, 58, 18, 9); g.restore();
  },
  hand(g) {
    for (let i = 0; i < 4; i++) { const u = i - 1.5; g.save(); g.translate(78 + u * 25, 58); g.rotate(-u * 0.13); stone(g, -10, 0, 20, i === 0 || i === 3 ? 52 : 62, 9, RAISED); g.restore(); }
    g.save(); g.translate(36, 40); g.rotate(0.75); stone(g, -9, 0, 18, 40, 9, RAISED); g.restore();
    back(g, 32, 4);
  },
  shut(g) { g.strokeStyle = INK; g.lineWidth = 4; for (const x of [14, 48]) { g.beginPath(); g.moveTo(x - 11, 8); g.quadraticCurveTo(x, 14, x + 11, 8); g.stroke(); } },
  half(g) { for (const x of [14, 48]) { ball(g, x); g.fillStyle = RAISED; g.fillRect(x - 14, 2, 28, 16); g.fillStyle = INK; g.fillRect(x - 13, 16, 26, 3); } },
  wide(g) { for (const x of [14, 48]) ball(g, x); },
  pupil(g) { g.fillStyle = INK; g.beginPath(); g.arc(5, 5, 4.5, 0, 7); g.fill(); },
  knuckle(g) { g.fillStyle = LIGHT; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.ellipse(11, 7, 9, 5, 0, 0, 7); g.fill(); g.stroke(); },
  roll(g) {
    g.fillStyle = BARK; g.beginPath(); g.arc(37, 35, 32, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    // (one long turn on turn on turn, and its end tucked in)
    const turn = (col: string, lw: number) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); for (let a = 0; a < 6 * Math.PI; a += 0.2) { const r = 5 + (a / (6 * Math.PI)) * 23; g.lineTo(37 + Math.cos(a) * r, 35 + Math.sin(a) * r); } g.stroke(); };
    turn(INK, 9); turn(BROWN, 6.5); turn('#b07c48', 1.8);
    g.fillStyle = '#7a5a2c'; g.strokeStyle = INK; g.lineWidth = 2;
    for (const [x, y, a] of [[12, 56, 2.4], [62, 54, 0.6]] as const) { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(8, -7, 17, 0); g.quadraticCurveTo(8, 7, 0, 0); g.fill(); g.stroke(); g.restore(); }
  },
  arm(g, w, h) { g.fillStyle = BODY; g.fillRect(0, 0, w, h); g.fillStyle = TOP; g.fillRect(0, 2, w, 5); g.fillStyle = INK; g.fillRect(0, 0, w, 2.5); g.fillRect(0, h - 2.5, w, 2.5); g.fillStyle = EDGE; g.fillRect(w - 3, 3, 2.5, h - 6); },
  toe(g) { toe(g, 0); g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(24, 17); g.quadraticCurveTo(38, 22, 52, 17); g.stroke(); },
  toeLit(g) { toe(g, 5); g.fillStyle = LIGHT; g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.ellipse(38, 22, 16, 7, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(38, 21, 4, 0, 7); g.fill(); },
};
function ball(g: G, x: number) { g.fillStyle = INK; g.beginPath(); g.arc(x, 17, 13.5, 0, 7); g.fill(); g.fillStyle = LIGHT; g.beginPath(); g.arc(x, 17, 10, 0, 7); g.fill(); }
/** the toe, `down` px into the floor; its floor's top is TOE_FLOOR down its picture */
function toe(g: G, down: number) {
  const y = 4 + down;
  g.beginPath(); g.moveTo(4, 38); g.lineTo(4, y + 14); g.quadraticCurveTo(4, y, 20, y); g.lineTo(56, y); g.quadraticCurveTo(72, y, 72, y + 14); g.lineTo(72, 38); g.closePath();
  g.fillStyle = RAISED; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
  g.fillStyle = TOP; g.beginPath(); g.roundRect(14, y + 5, 48, 22, 8); g.fill(); g.strokeStyle = EDGE; g.lineWidth = 2; g.stroke();
}
const TOE_FLOOR = 4 + FIST.toeUp;

// the vine: the game's own, and that same picture browned once
let brown: { of: CanvasImageSource; src: HTMLCanvasElement } | null = null;
function brownOf(v: NonNullable<ReturnType<typeof vineTile>>): CanvasImageSource {
  if (brown?.of === v.src) return brown.src;
  const c = document.createElement('canvas');
  c.width = v.tile.w; c.height = v.tile.h;
  const g = c.getContext('2d');
  if (!g) return v.src;
  g.drawImage(v.src, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.globalAlpha = 0.72; g.fillStyle = BROWN; g.fillRect(0, 0, c.width, c.height);
  brown = { of: v.src, src: c };
  return c;
}
/** bake what a stage needs as it starts, never in play */
export function warmFist(): void { for (const n of Object.keys(FIST_FRAMES) as FistFrame[]) fistPic(n); const v = vineTile(); if (v) brownOf(v); }

/** the vine's drawn thickness (px): his hands go round it, as round a draped liana (pairArt.ts) */
const THICK = 15;
const PTS: Array<[number, number]> = Array.from({ length: 6 }, () => [0, 0]);
/** the vine out of the hand, `len` px of it, its foot blown `sway` px aside; from `still` down only (his own hands hold what is over him) */
export function drawLoose(ctx: G, x: number, top: number, len: number, sway: number, still: number, green: number): void {
  if (len < 2) return;
  const end = top + len, s0 = Math.max(top, Math.min(end, still)), span = Math.max(1, end - s0);
  for (let i = 0; i < 6; i++) { const y = top + (len * i) / 5, u = Math.max(0, (y - s0) / span); PTS[i][0] = x + sway * u * u; PTS[i][1] = y; }
  // (its free end curls a little, as every hanging vine's does)
  PTS[5][0] += Math.min(8, len * 0.05);
  const v = vineTile();
  if (!v) {
    ctx.fillStyle = green > 0.5 ? '#6f7d2f' : BROWN;
    ctx.fillRect(x - 5, top, 10, len);
    return;
  }
  const was = ctx.globalAlpha;
  if (green < 1) layRope(ctx, brownOf(v), PTS, THICK, v.tile);
  if (green > 0) { ctx.globalAlpha = was * green; layRope(ctx, v.src, PTS, THICK, v.tile); ctx.globalAlpha = was; }
}

const put = (ctx: G, n: FistFrame, x: number, y: number) => { const p = fistPic(n); if (p) ctx.drawImage(p, x, y, FIST_FRAMES[n].w, FIST_FRAMES[n].h); };
export function drawToe(ctx: G, x: number, floor: number, heard: boolean): void { const n = heard ? 'toeLit' : 'toe'; put(ctx, n, x - FIST_FRAMES[n].w / 2, floor - TOE_FLOOR); }

/** the fist at the vine's top (x, top) on its arm, what it holds (`left`: how much of the vine is still rolled, 1..0), and its face looking at `at` */
export function drawFist(ctx: G, x: number, top: number, arm: number, look: FistLook, left: number, at: { x: number; y: number }, shake: number): void {
  const cx = x + shake, cy = top - FIST.over, y0 = cy - 40 - 4 * look.start, A = FIST_FRAMES.arm, p = fistPic('arm');
  const from = arm > 0 ? x + 34 : x + arm, to = arm > 0 ? x + arm : x - 34;
  if (p) for (let ax = from; ax < to; ax += A.w) { const w = Math.min(A.w, to - ax); ctx.drawImage(p, 0, 0, w * DENSITY, A.h * DENSITY, ax, cy - 26, w, A.h); }
  if (left > 0.02) { const R = FIST_FRAMES.roll, k = 0.35 + 0.65 * left, r = fistPic('roll'); if (r) ctx.drawImage(r, cx - (R.w * k) / 2, cy + 46 - (R.h * k) / 2, R.w * k, R.h * k); }
  if (look.hand) put(ctx, 'hand', cx - 78, y0); else put(ctx, 'fist', cx - 56, y0);
  // its four knuckles, one lit after another as the breath runs
  for (let i = 0; i < look.lit; i++) put(ctx, 'knuckle', cx - 44 + i * 22, y0 + (look.hand ? 58 : 60));
  const ey = y0 + 20, n: FistFrame = look.open <= 0.02 ? 'shut' : look.open < 0.75 ? 'half' : 'wide';
  put(ctx, n, cx - 31, n === 'shut' ? ey + 6 : ey);
  if (n === 'shut') return;
  const dx = at.x - cx, dy = at.y - (ey + 17), far = Math.max(1, Math.hypot(dx, dy)), px = (dx / far) * 4.5, py = n === 'half' ? 4 : (dy / far) * 4.5;
  for (const e of [-17, 17]) put(ctx, 'pupil', cx + e + px - 5, ey + 17 + py - 5);
}
