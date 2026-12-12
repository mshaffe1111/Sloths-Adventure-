/**
 * friendsArt — how 3-9's friends look as they come back (ENG-39C: the outflow parade, parade.ts; the friends' chimney, friends.ts) and
 * the Prowler's hall mouth far back. Every picture is one that exists, drawn at its catalog size against Pokey (89 tall); nothing new is
 * painted (the lead's brief):
 *   the pangolin mum, her pup, the ball, the salamander, the cub   src/assets/w3-39/*.webp (reference/art/hf39/cut/sizes.json, world px
 *                                                                  = picture px / 4). Two poses (stand, stride) alternate as a gait; a
 *                                                                  one-pose runner (the pup, the salamander, the ball) is bobbed, skewed
 *                                                                  or rocked in code, never spun
 *   the fruit bats                                                 batArt.ts (the fly cycle, the roost clip's hang)
 *   the puzzle beetles                                             the puzzle kit's beetle frames (puzzle-kit#b1-b8)
 *   the cave frogs                                                 frogLineArt.ts (frog-atlas: crouch, hop, land)
 *   the home crack, dark and lit                                   src/assets/w3-39/crack.webp, crack-lit.webp (75 x 108)
 *   the hold the light makes                                       w3CapsArt.ts drawW3Cap (World 3's glow-cap shelf)
 *   the root the bats carry                                        ropeArt.ts drawRopes, the root as every root is drawn
 *   the hall mouth                                                 the painted lair (lairProwler.ts's picture), cropped and graded once
 * The calmed bloom is the want kit's (wantArt.ts drawBloom), the same light and motes at the same size, drawn round a runner.
 * Every picture is baked once; a frame only calls drawImage (PERFORMANCE-RULES §8).
 */
import { drawBatSweep, drawHangBat } from './batArt.ts';
import { drawFrogs, warmFrogLine, type FrogShow } from './frogLineArt.ts';
import { drawKitArt } from './puzzleArt.ts';
import type { KitArtName } from './puzzleAtlasData.ts';
import { drawRopes } from './ropeArt.ts';
import { drawW3Cap } from './w3CapsArt.ts';
import { HALL, type HallRow, type RunnerLook } from './parade.ts';
import type { Rope } from './types.ts';

/** a picture's own size: px / PX_PER_WORLD is its drawn world size (sizes.json pxPerWorld) */
const PX_PER_WORLD = 4;

// (under the test runner there is no bundler and so no glob: the call throws and there are no pictures, as cubArt.ts)
let files: Record<string, string> = {};
try {
  files = import.meta.glob('../assets/w3-39/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
} catch {
  files = {};
}

interface Baked { c: HTMLCanvasElement; w: number; h: number }
const baked = new Map<string, Baked>();
const started = new Set<string>();

/** load and bake one picture by its file name (once a page); null until it is baked */
function pic(name: string): Baked | null {
  const got = baked.get(name);
  if (got) return got;
  const url = files[`../assets/w3-39/${name}.webp`];
  if (!url || started.has(name) || typeof Image === 'undefined' || typeof document === 'undefined') return null;
  started.add(name);
  const img = new Image();
  img.onload = () => {
    const w = img.naturalWidth / PX_PER_WORLD, h = img.naturalHeight / PX_PER_WORLD;
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w * 2));
    c.height = Math.max(1, Math.round(h * 2));
    c.getContext('2d')?.drawImage(img, 0, 0, c.width, c.height);
    baked.set(name, { c, w, h });
  };
  img.src = url;
  return null;
}

/** the pictures the friends use */
const FRIEND_PICS = ['mum-stand', 'mum-stride', 'mum-curl', 'ball-curl', 'pup-stand', 'pup-curl', 'sal-walk', 'cub-stand', 'cub-stride', 'crack', 'crack-lit'] as const;

/** start loading every picture the parade, the chimney and the hall draw (as the stage starts: nothing loads on first sight) */
export function warmFriendsArt(): void {
  for (const n of FRIEND_PICS) pic(n);
  warmFrogLine();
  hallPic();
}

/** draw a picture with its feet at (x, footY), facing `facing` (the pictures face right); `rot` about its middle, `skew` its top sliding
 *  over its feet (a share of its height). False while it loads */
function drawPic(ctx: CanvasRenderingContext2D, name: string, x: number, footY: number, facing: 1 | -1, rot = 0, skew = 0, alpha = 1): boolean {
  const b = pic(name);
  if (!b) return false;
  ctx.save();
  if (alpha < 1) ctx.globalAlpha *= alpha;
  ctx.translate(x, footY);
  if (facing < 0) ctx.scale(-1, 1);
  if (skew) ctx.transform(1, 0, -skew, 1, 0, 0);
  if (rot) {
    ctx.translate(0, -b.h / 2);
    ctx.rotate(rot);
    ctx.translate(0, b.h / 2);
  }
  ctx.drawImage(b.c, -b.w / 2, -b.h, b.w, b.h);
  ctx.restore();
  return true;
}

/** a picture's drawn height (world px), or its sizes.json height while it loads */
const H: Record<string, number> = { 'mum-stand': 36, 'mum-stride': 35.5, 'mum-curl': 38.2, 'ball-curl': 33, 'pup-stand': 14.2, 'pup-curl': 16, 'sal-walk': 19.5, 'cub-stand': 50.8, 'cub-stride': 49.2 };

// ───────────── the calmed bloom (the want kit's: wantArt.ts drawBloom, BLOOM r 70 in 0.8 s) ─────────────
const BLOOM = { r: 70 } as const;

/** the calmed bloom round (x, y): warm light and six glowworm motes circling, at `k` of its full (0..1) */
export function drawBloomAt(ctx: CanvasRenderingContext2D, x: number, y: number, k: number, t: number, r: number = BLOOM.r): void {
  if (k <= 0) return;
  const pulse = 0.85 + 0.15 * Math.sin(t * 2.2);
  const rad = r * (0.6 + 0.4 * k);
  const g = ctx.createRadialGradient(x, y, 4, x, y, rad);
  g.addColorStop(0, `rgba(255, 214, 140, ${0.5 * k * pulse})`);
  g.addColorStop(0.6, `rgba(255, 170, 90, ${0.22 * k * pulse})`);
  g.addColorStop(1, 'rgba(255, 150, 80, 0)');
  ctx.save();
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, rad, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(255, 236, 170, ${0.9 * k})`;
  for (let i = 0; i < 6; i++) {
    const a = t * 0.9 + (i * Math.PI) / 3;
    const d = rad * (0.55 + 0.15 * Math.sin(t * 1.7 + i));
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.6, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// ───────────── the runners ─────────────

/** a two-pose gait changes pose every this many px run; a one-pose runner bobs this high (px) this often (per px run) */
const GAIT = { stride: 22, bob: 3, bobEvery: 0.16, skew: 0.1, rock: 0.22 } as const;
/** the beetle's walk frames (puzzle-kit#b1-b8) and how far it goes per frame (px) */
const BEETLE: readonly KitArtName[] = ['b1', 'b2', 'b3', 'b4', 'b5', 'b6', 'b7', 'b8'] as unknown as KitArtName[];
const BEETLE_PX = 9;
/** a beetle drawn at this share of the kit's own size: a little crawler under Pokey's knee */
const BEETLE_SCALE = 0.5;
/** a frog's hop along the run: this long (px) and this high (px) */
const HOP = { len: 60, lift: 16 } as const;
const FROG: FrogShow[] = [{ x: 0, y: 0, lift: 0, phase: 'sit', u: 0, facing: 1 }];

/** how tall a runner is drawn (world px): its bloom sits at its middle */
export function runnerTall(look: RunnerLook): number {
  switch (look) {
    case 'cub': return H['cub-stand'];
    case 'mum': return H['mum-stand'];
    case 'ball': return H['ball-curl'];
    case 'pup': return H['pup-stand'];
    case 'sal': return H['sal-walk'];
    case 'bat': return 30;
    case 'frog': return 22;
    case 'beetle': return 26;
  }
}

/**
 * one runner, its feet at (x, footY) (a flyer's middle `up` px over it), facing `facing`, `ran` px run so far (its gait's count); `stood`
 * it is standing (looking back at him: its standing pose, no bob). False while its picture loads
 */
export function drawRunner(ctx: CanvasRenderingContext2D, look: RunnerLook, x: number, footY: number, facing: 1 | -1, ran: number, t: number, up = 0, stood = false): boolean {
  const step = Math.floor(ran / GAIT.stride) % 2 === 1;
  const bob = stood ? 0 : Math.abs(Math.sin(ran * GAIT.bobEvery)) * GAIT.bob;
  switch (look) {
    case 'cub': return drawPic(ctx, step && !stood ? 'cub-stride' : 'cub-stand', x, footY, facing);
    case 'mum': return drawPic(ctx, step && !stood ? 'mum-stride' : 'mum-stand', x, footY, facing);
    // (the ball: rocked side to side as it rolls, never spun round)
    case 'ball': return drawPic(ctx, 'ball-curl', x, footY, facing, stood ? 0 : Math.sin(ran * 0.08) * GAIT.rock);
    case 'pup': return drawPic(ctx, 'pup-stand', x, footY - bob, facing);
    // (the salamander's wiggle: its body skewed one way and the other as it goes)
    case 'sal': return drawPic(ctx, 'sal-walk', x, footY, facing, 0, stood ? 0 : Math.sin(ran * 0.12) * GAIT.skew);
    case 'bat':
      if (stood) return drawHangBat(ctx, x, footY - up - 10, facing, false, true, t);
      return drawBatSweep(ctx, x, footY - up + Math.sin(t * 7 + x * 0.01) * 4, facing, t);
    case 'frog': {
      const f = FROG[0], u = (ran % HOP.len) / HOP.len;
      f.x = x;
      f.y = footY;
      f.facing = facing;
      f.u = u;
      f.lift = stood ? 0 : Math.sin(u * Math.PI) * HOP.lift;
      f.phase = stood || u < 0.12 ? 'sit' : 'air';
      drawFrogs(ctx, FROG, 1);
      return true;
    }
    case 'beetle': {
      const n = BEETLE[Math.floor(ran / BEETLE_PX) % BEETLE.length];
      return drawKitArt(ctx, stood ? BEETLE[0] : n, x, footY, { flip: facing < 0, scale: BEETLE_SCALE });
    }
  }
}

// ───────────── the hall mouth ─────────────

const HALL_URL = new URL('../assets/lairs/prowler-lair.webp', import.meta.url).href;
let hallImg: HTMLImageElement | null = null;
let hallBaked: HTMLCanvasElement | null = null;
/** the crop's height over its width */
let hallAspect = 0.6;

/** the hall mouth's picture: the lair cropped, its colour and light cut, its edge soft into the dark; baked once */
function hallPic(): HTMLCanvasElement | null {
  if (hallBaked) return hallBaked;
  if (hallImg || typeof Image === 'undefined' || typeof document === 'undefined') return null;
  const img = (hallImg = new Image());
  img.onload = () => {
    const C = HALL.crop, W = img.naturalWidth, Hh = img.naturalHeight;
    const sx = W * C.x0, sy = Hh * C.y0, sw = W * (C.x1 - C.x0), sh = Hh * (C.y1 - C.y0);
    const cw = 512, ch = Math.round((512 * sh) / sw);
    hallAspect = ch / cw;
    const c = document.createElement('canvas');
    c.width = cw;
    c.height = ch;
    const g = c.getContext('2d');
    if (!g) return;
    g.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
    // (its colour cut: grey laid over it in 'saturation'; its light cut: black over it)
    g.globalCompositeOperation = 'saturation';
    g.fillStyle = `rgba(128, 128, 128, ${1 - HALL.colour})`;
    g.fillRect(0, 0, cw, ch);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = `rgba(6, 8, 12, ${1 - HALL.light})`;
    g.fillRect(0, 0, cw, ch);
    // (its edge soft into the dark: an oval kept, the rest faded out)
    g.globalCompositeOperation = 'destination-in';
    g.setTransform(1, 0, 0, ch / cw, 0, 0);
    const r = cw / 2;
    const m = g.createRadialGradient(r, r * 1.05, r * 0.45, r, r * 1.05, r * 1.02);
    m.addColorStop(0, 'rgba(0,0,0,1)');
    m.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = m;
    g.fillRect(0, 0, cw, cw * 1.2);
    hallBaked = c;
  };
  img.src = HALL_URL;
  return null;
}

/** the hall mouth with its foot's middle at (x, y) world px, `w` wide: a dark round of rock behind it first, then the graded room */
export function drawHall(ctx: CanvasRenderingContext2D, x: number, y: number, w: number): void {
  const h = w * hallAspect;
  // (the dark it opens in: a soft black oval a little bigger than the room, so the room reads as seen through a mouth in the rock)
  ctx.save();
  ctx.translate(x, y - h / 2);
  ctx.scale(1, h / w);
  const g = ctx.createRadialGradient(0, 0, w * 0.3, 0, 0, w * 0.68);
  g.addColorStop(0, 'rgba(4, 5, 8, 0.95)');
  g.addColorStop(1, 'rgba(4, 5, 8, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, w * 0.68, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  const p = hallPic();
  if (p) ctx.drawImage(p, x - w / 2, y - h, w, h);
}

/** the hall's drawn height for its width */
export const hallHeight = (r: Pick<HallRow, 'w'>): number => r.w * hallAspect;

// ───────────── the chimney's friends ─────────────

/** the pangolins rolling in: the mum's ball, the pup's curl rolling behind her; `u` 0 off at `from` .. 1 home; landed, her curl */
export function drawPangolinStep(ctx: CanvasRenderingContext2D, x: number, footY: number, from: -1 | 1, u: number, roll: number, t: number): void {
  if (u >= 1) {
    drawPic(ctx, 'mum-curl', x, footY, (-from) as 1 | -1);
    return;
  }
  const e = 1 - (1 - u) * (1 - u);
  const at = x + from * roll * (1 - e);
  const ran = roll * e;
  // (rocked as they roll, never spun; the pup's little ball a body behind her)
  drawPic(ctx, 'pup-curl', at + from * 30, footY, (-from) as 1 | -1, Math.sin(ran * 0.1 + 1) * GAIT.rock);
  drawPic(ctx, 'ball-curl', at, footY, (-from) as 1 | -1, Math.sin(ran * 0.08) * GAIT.rock);
}

/** a reused root, carried by the bats (its height moves as they come down) */
const CARRIED: Rope = { id: -1, x0: 0, x1: 0, y: 0, g0: 0, g1: 0, required: false, look: 'root' } as Rope;
const CARRIED_LIST = [CARRIED];

/** the bats bringing the root: two bats over its ends, `u` 0 high over it .. 1 hung (the root then the stage's own, drawn as every root
 *  is); landed, they hang at its ends the right way up, as he hangs */
export function drawBatsRoot(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, u: number, fly: number, t: number): void {
  if (u >= 1) {
    drawHangBat(ctx, x0 + 6, y, 1, false, true, t);
    drawHangBat(ctx, x1 - 6, y, -1, false, true, t + 0.4);
    return;
  }
  const e = 1 - (1 - u) * (1 - u);
  const yy = y - fly * (1 - e);
  CARRIED.x0 = x0;
  CARRIED.x1 = x1;
  CARRIED.y = yy;
  CARRIED.g0 = CARRIED.g1 = yy + 400;
  drawRopes(ctx, CARRIED_LIST, t, {});
  drawBatSweep(ctx, x0, yy - 16, 1, t);
  drawBatSweep(ctx, x1, yy - 16, -1, t + 0.3);
}

/**
 * the salamander's home crack standing on its floor at (x, footY), and the salamander: `u` 0 off at `from` .. 1 home, walking in along
 * the floor; home it has slipped in, and the crack is lit (`lit` 0..1, the painted crack cross-faded to the lit one)
 */
export function drawSalamanderHome(ctx: CanvasRenderingContext2D, x: number, footY: number, from: -1 | 1, u: number, lit: number, walk: number, t: number): void {
  if (lit < 1) drawPic(ctx, 'crack', x, footY, 1);
  if (lit > 0) drawPic(ctx, 'crack-lit', x, footY, 1, 0, 0, lit);
  if (u <= 0 || u >= 1) return;
  // (it walks in, wiggling, and shrinks into the crack's foot over its last fifth)
  const at = x + from * walk * (1 - u);
  const into = Math.max(0, (u - 0.8) / 0.2);
  drawPic(ctx, 'sal-walk', at, footY, (-from) as 1 | -1, 0, Math.sin(walk * u * 0.12) * GAIT.skew, 1 - into);
}

/** the hold the light makes: World 3's glow-cap shelf (w3CapsArt.ts), its stalk down to `floor` (or a short one), fading in with `lit` */
export function drawLitLedge(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, lit: number, floor?: number): void {
  if (lit <= 0) return;
  ctx.save();
  ctx.globalAlpha *= lit;
  LEDGE.x = x;
  LEDGE.y = y;
  LEDGE.width = w;
  drawW3Cap(ctx, LEDGE, floor);
  ctx.restore();
}
const LEDGE = { x: 0, y: 0, width: 0 };

