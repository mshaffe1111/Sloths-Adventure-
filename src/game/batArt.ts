/**
 * batArt — World 8's bat roosts (8-4 Bat Roosts, gen2/worlds/w8.ts 'roost'): the watcher (watcher.ts) of a roost stretch is drawn as
 * fruit bats in place of World 6's eagle, from the fruitbat sheets (fruitbatAnimData.ts):
 *   the roost   3-5 bats hanging under a painted roost branch (props-made/w8roost 'roost-branch') over the start of each watched stretch
 *               (W8Extras.roosts), each on its own clock, some flipped. Calm: hanging still, and a slow "z" drifting up from the roost (a
 *               small code touch: the clip's doze and sleep frames still read as eyes open at game size, the lead's review 2026-10-29,
 *               so the asleep tell is the "z" until Matt's sleeping-bat sheet comes). Waking (the watcher's warning) and sweeping: the
 *               wing flutter (the roost clip's frames 00-04), bat by bat
 *   the sweep   one bat on the flying cycle (fruitbat-fly, drawn at half its size), a faint glow on its eye (a small code touch), flies
 *               the watcher's pass and dives as the eagle did
 *   the hides   the watcher's bushes in World 8's dress: the tree hollow and the leaf curtain (drawW8Hide)
 * Everything draws false while its sheet loads (the eagle stands in for the sweep; the roost is scenery; the bush art for the hides).
 */
import { canvasLost } from './canvasLost.ts';
import { makeCreatureAnim } from './creatureAnim.ts';
import { FRUITBAT_ANIM, FRUITBAT_ANIM_UP, FRUITBAT_ANIM_URL, FRUITBAT_FLY, FRUITBAT_FLY_SEQ, FRUITBAT_FLY_URL, FRUITBAT_SEQ, W8C, W8C_URL, W8ROOST, W8ROOST_URL } from './fruitbatAnimData.ts';
import { W8ROOST_B, W8ROOST_B_URL } from './w8DecorData.ts';

const ANIM = makeCreatureAnim(FRUITBAT_ANIM_URL, FRUITBAT_ANIM, FRUITBAT_SEQ, FRUITBAT_ANIM_UP);
const FLY = makeCreatureAnim(FRUITBAT_FLY_URL, FRUITBAT_FLY, FRUITBAT_FLY_SEQ, 1);
const BRANCH = makeCreatureAnim(W8ROOST_URL, W8ROOST, {}, 1);
/** the roost sheet's second painting (props-made/w8roost-b): every other roost branch, and the loft's pile and open pod beside the first's */
const BRANCH_B = makeCreatureAnim(W8ROOST_B_URL, W8ROOST_B, {}, 1);
const DRESS = makeCreatureAnim(W8C_URL, W8C, {}, 1);
/** the roost clip's frames: the wings open (flapping in), and hanging still */
const FLAP = ['roost_00', 'roost_01', 'roost_02', 'roost_03', 'roost_04'];
const HANG = (FRUITBAT_SEQ.roost ?? []).slice(5);
/** a hanging bat about 70 px across (the clip frames are ~215 px); the flying one ~150 px wing to wing (its frames ~378 px, drawn 2x) */
const ROOST_K = 0.33;
const FLY_K = 0.4;
/** the roost branch over the stretch's ground, how far apart the bats hang, the branch's width on screen */
export const ROOST = { up: 185, apart: 72, branch: 340 } as const;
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

/** start loading the sheets (a World 8 stage with roosts, as it starts) */
export const warmBats = (): boolean => [ANIM.ready(), FLY.ready(), BRANCH.ready(), BRANCH_B.ready()].every(Boolean);

/**
 * One roost over (x, ground y): `waking` 0 calm .. 1 sweeping (the watcher's phase). False while the sheets load (nothing drawn: the
 * roost is scenery)
 */
export function drawRoost(ctx: CanvasRenderingContext2D, x: number, groundY: number, waking: number, t: number): boolean {
  if (!ANIM.ready() || !BRANCH.ready()) return false;
  const y = groundY - ROOST.up;
  const n = 3 + Math.floor(hash01(x, 1) * 3);
  const mid = x + 30 + ((n - 1) * ROOST.apart) / 2;
  // (the painted branch, its foot (the anchor) at the bats' grip line, wide enough for the roost)
  ctx.save();
  ctx.translate(mid, y + 6);
  if (hash01(x, 2) < 0.5) ctx.scale(-1, 1);
  // (two branch paintings on each of two sheets: one of the four by place)
  const sheet = hash01(x, 4) < 0.5 || !BRANCH_B.ready() ? BRANCH : BRANCH_B;
  sheet.draw(ctx, hash01(x, 3) < 0.5 ? 'roost-branch' : 'roost-branch-b', ROOST.branch / 477);
  ctx.restore();
  for (let i = 0; i < n; i++) {
    const bx = x + 30 + i * ROOST.apart + (hash01(x, 10 + i) - 0.5) * 16;
    const clock = t + hash01(x, 20 + i) * 7;
    // (waking: each bat flutters in turn, the first ones first)
    const flutter = waking > i / (n + 1);
    const name = flutter ? FLAP[Math.floor(clock * 10) % FLAP.length] : HANG[Math.floor(clock * 4) % HANG.length];
    ctx.save();
    ctx.translate(bx, y + 4);
    if (hash01(x, 30 + i) < 0.4) ctx.scale(-1, 1);
    ANIM.draw(ctx, name, ROOST_K);
    ctx.restore();
  }
  // (asleep: a slow "z" drifting up from the roost, one at a time, fading out)
  if (waking <= 0) drawDozeZ(ctx, mid + 20, y - 20, t, hash01(x, 40));
  return true;
}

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

/** the roost branch's walkable top, as a share of its frame's height (the moss on the log's top: 8-1's roost loft stands on it) */
const BOUGH_TOP = 0.2;
/** 8-1's roost loft (w8Rooms.ts loftRoom: a platform of style 'roost_branch'): Matt's painted roost branch as the bough itself, a little
 *  wider than the platform, its mossy top on the platform's top; false while the sheet loads (the kit's branch stands in) */
export function drawRoostBough(ctx: CanvasRenderingContext2D, p: { x: number; y: number; width: number; id: number }): boolean {
  if (!BRANCH.ready()) return false;
  const f = W8ROOST['roost-branch'];
  const k = (p.width * 1.12) / f.w;
  ctx.save();
  ctx.translate(Math.round(p.x + p.width / 2), Math.round(p.y + f.h * k * (1 - BOUGH_TOP)));
  if (p.id % 2) ctx.scale(-1, 1);
  (p.id % 3 === 1 && BRANCH_B.ready() ? BRANCH_B : BRANCH).draw(ctx, 'roost-branch', k);
  ctx.restore();
  return true;
}

/** 8-1's loft room's pebbles are World 8's seed pods (the roost sheet): one carried or flying, about 34 px long */
export function drawSeedPod(ctx: CanvasRenderingContext2D, x: number, y: number, rot: number, scale = 1): boolean {
  if (!BRANCH.ready()) return false;
  ctx.save();
  ctx.translate(x, y + 2);
  if (rot) ctx.rotate(rot);
  BRANCH.draw(ctx, 'seed-pod', (34 / 397) * scale);
  ctx.restore();
  return true;
}

/**
 * the pile they come from, its foot on the ground at (x, y): the roost sheet's big seed pile behind, the second painting's small pile in
 * front of it, and a split-open pod leaning at its side (the seeds he throws are what spilled out of it)
 */
export function drawSeedPile(ctx: CanvasRenderingContext2D, x: number, y: number): boolean {
  if (!BRANCH.ready()) return false;
  ctx.save();
  ctx.translate(x - 22, y + 4);
  BRANCH.draw(ctx, 'seed-pile', 0.2);
  ctx.restore();
  ctx.save();
  ctx.translate(x + 30, y + 4);
  ctx.rotate(0.35);
  BRANCH.draw(ctx, 'seed-pod-open', 0.13);
  ctx.restore();
  ctx.save();
  ctx.translate(x - 40, y + 5);
  (BRANCH_B.ready() ? BRANCH_B : BRANCH).draw(ctx, 'seed-pile-small', 0.2);
  ctx.restore();
  return true;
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

/**
 * A roost stretch's hiding place in World 8's painted dress (w8c 'tree-hollow', 'leaf-curtain'), standing on the bush's ground, as wide
 * as the bush and a little more; see-through while he is inside, so he stays readable. False while the sheet loads (the bush art stands in)
 */
export function drawW8Hide(ctx: CanvasRenderingContext2D, b: { x: number; w: number; y: number }, look: string, inside: boolean): boolean {
  const f = W8C[look];
  if (!f || !DRESS.ready()) return false;
  ctx.save();
  ctx.globalAlpha = inside ? 0.6 : 1;
  ctx.translate(b.x + b.w / 2, b.y + 6);
  DRESS.draw(ctx, look, (b.w * 1.25) / f.w);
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
