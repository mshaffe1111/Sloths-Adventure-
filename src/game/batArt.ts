/**
 * batArt — the fruit bats, from two sheets (fruitbatAnimData.ts): the hanging bat (3-9's want and its friends: drawHangBat), the flying one with a faint glow on its eye (friendsArt.ts), and a sleeper's "z". Everything
 * draws false while its sheet loads. (World 8's old roosts, their painted boughs, the seed pods and the hiding places went with its old generator: ENG-W6LEAF, 12-30)
 */
import { canvasLost } from './canvasLost.ts';
import { makeCreatureAnim } from './creatureAnim.ts';
import { FRUITBAT_ANIM, FRUITBAT_ANIM_UP, FRUITBAT_ANIM_URL, FRUITBAT_FLY, FRUITBAT_FLY_SEQ, FRUITBAT_FLY_URL, FRUITBAT_SEQ } from './fruitbatAnimData.ts';

const ANIM = makeCreatureAnim(FRUITBAT_ANIM_URL, FRUITBAT_ANIM, FRUITBAT_SEQ, FRUITBAT_ANIM_UP);
const FLY = makeCreatureAnim(FRUITBAT_FLY_URL, FRUITBAT_FLY, FRUITBAT_FLY_SEQ, 1);
/** the roost clip's frames: the wings open (flapping in), and hanging still */
const FLAP = ['roost_00', 'roost_01', 'roost_02', 'roost_03', 'roost_04'];
const HANG = (FRUITBAT_SEQ.roost ?? []).slice(5);
/** a hanging bat about 70 px across (the clip frames are ~215 px); the flying one ~150 px wing to wing (its frames ~378 px, drawn 2x) */
const ROOST_K = 0.33;
const FLY_K = 0.4;
/** the flying bat's eye in its frame (px from the anchor, before scaling): where the faint glow sits */
const EYE = { x: 70, y: -22 } as const;

/**
 * The flying bat's eye glow (a small code touch): a soft warm dot, `r` world px round the eye, full at its middle and gone at its edge,
 * drawn 'lighter'. Built ONCE into a small picture `px` device px a world px across (crisp at the game's zooms, a phone's pixel ratio
 * included) and stamped each frame (ENG-BAT): a radial gradient built per bat per frame was 3-9's parade's drawcheck breach
 * (PERFORMANCE-RULES §8, gradients a frame) and live World 8's flying bats paid it too
 */
const GLOW = { r: 9, px: 4, core: 'rgba(255, 240, 170, 0.75)', edge: 'rgba(255, 240, 170, 0)' } as const;
let glowCv: HTMLCanvasElement | null = null;
function eyeGlow(): HTMLCanvasElement | null {
  if (glowCv && canvasLost(glowCv, 'bat eye glow')) glowCv = null;
  if (glowCv || typeof document === 'undefined') return glowCv;
  const n = GLOW.r * 2 * GLOW.px;
  const cv = document.createElement('canvas');
  cv.width = cv.height = n;
  const g = cv.getContext('2d');
  if (!g) return null;
  const grad = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  grad.addColorStop(0, GLOW.core);
  grad.addColorStop(1, GLOW.edge);
  g.fillStyle = grad;
  g.beginPath();
  g.arc(n / 2, n / 2, n / 2, 0, Math.PI * 2);
  g.fill();
  glowCv = cv;
  return cv;
}

const hash01 = (x: number, salt: number): number => {
  const s = Math.sin(x * 12.9898 + salt * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

/** a sleeper's tell: a slow "z" drifting up from (x, y), one at a time, fading out (the roost's, 8-1's dozing boa) */
export function drawDozeZ(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, phase = 0): void {
  // (two z's half a drift apart, so one always reads clearly on a phone: a single fading z was easy to miss in the stills)
  ctx.save();
  ctx.fillStyle = '#e9e3ff';
  ctx.strokeStyle = 'rgba(30, 20, 60, 0.9)';
  ctx.lineWidth = 3;
  for (const k of [0, 0.5]) {
    const u = (t * 0.45 + phase + k) % 1;
    ctx.globalAlpha = Math.min(1, Math.sin(u * Math.PI) * 1.3);
    ctx.font = `bold ${Math.round(20 + 12 * u)}px sans-serif`;
    const zx = x + 18 * Math.sin(u * 5);
    const zy = y - 60 * u;
    ctx.strokeText('z', zx, zy);
    ctx.fillText('z', zx, zy);
  }
  ctx.restore();
}

/** the flying bat at (x, y), facing `dir`; false while its sheet loads (the eagle stands in) */
export function drawBatSweep(ctx: CanvasRenderingContext2D, x: number, y: number, dir: number, t: number): boolean {
  if (!FLY.ready()) return false;
  const name = FLY.loop('fly', t, 12);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir < 0 ? -1 : 1, 1);
  FLY.draw(ctx, name, FLY_K);
  // (a faint glow on its eye, so it reads in the dark: the same glow baked once, ENG-BAT; never a gradient a frame)
  const glow = eyeGlow();
  if (glow) {
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(glow, EYE.x * FLY_K - GLOW.r, EYE.y * FLY_K - GLOW.r, GLOW.r * 2, GLOW.r * 2);
  }
  ctx.restore();
  return true;
}

/** the hanging bat is drawn this far under its grip (px) */
const HANG_DOWN = 4;
/** the box a hanging bat (drawHangBat, hanging or flapping, either way it faces; `upright`: calmed, turned the right way up) is drawn
 *  in, its grip at (x, y), from its frames at ROOST_K: what a camera frame and Dot's card keep whole. Its frames hang mostly over their
 *  anchor; turned upright, under it */
export function hangBatBox(x: number, y: number, upright = false): { x0: number; x1: number; y0: number; y1: number } {
  let up = 0, down = 0, half = 0;
  for (const n of [...FLAP, ...HANG]) {
    const f = (FRUITBAT_ANIM as Record<string, { w: number; h: number; ax: number; ay: number } | undefined>)[n];
    if (!f) continue;
    up = Math.max(up, f.ay);
    down = Math.max(down, f.h - f.ay);
    half = Math.max(half, f.ax, f.w - f.ax);
  }
  const k = ROOST_K / FRUITBAT_ANIM_UP;
  // (calmed, drawHangBat's `upright`: the same frame turned the right way up about (x, y + HANG_DOWN): its box mirrored, under the grip)
  return upright
    ? { x0: x - half * k, x1: x + half * k, y0: y + HANG_DOWN - down * k, y1: y + HANG_DOWN + up * k }
    : { x0: x - half * k, x1: x + half * k, y0: y + HANG_DOWN - up * k, y1: y + HANG_DOWN + down * k };
}

/**
 * ONE fruit bat hanging at (x, its grip's y): the want kit's bat that wants company (3-9 beat 2; wantArt.ts), from the roost clip's own
 * frames. `face`: the way it looks (its tell looks at the empty hook); `flap`: its wings open (the not-that, flapping in his face);
 * `upright`: calmed, the same hang frame turned the right way up, as Pokey hangs (code, not a new painting: the lead's call 12-12).
 * False while the sheet loads
 */
export function drawHangBat(ctx: CanvasRenderingContext2D, x: number, y: number, face: 1 | -1, flap: boolean, upright: boolean, t: number): boolean {
  if (!ANIM.ready()) return false;
  const name = flap ? FLAP[Math.floor(t * 12) % FLAP.length] : HANG[Math.floor(t * 4) % HANG.length];
  ctx.save();
  ctx.translate(x, y + HANG_DOWN);
  if (face < 0) ctx.scale(-1, 1);
  if (upright) ctx.scale(1, -1);
  ANIM.draw(ctx, name, ROOST_K);
  ctx.restore();
  return true;
}
