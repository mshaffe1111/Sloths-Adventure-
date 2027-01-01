/**
 * journalStage — what every scene of How to Play stands on (journalScenes.ts, journalRoadScenes.ts): the soft forest behind, the ground, Pokey, the creatures and pick-ups, and the little marks of motion.
 * A scene is a view 300 wide and 187.5 high, its floor at y = 160.
 */
import type { Collectible, Enemy, Platform, PlayerState } from './types.ts';
import { demoPlayer } from './miloVariants.ts';
import { drawHeroDemo } from './heroSprite.ts';
import { standardAtlas } from './heroStandard.ts';
import { drawBankArt } from './protoArt.ts';
import { drawGoldSnake } from './goldSnake.ts';
import { drawTreeSnake, drawHarpyEagle } from './creatures.ts';
import { drawEagleSprite } from './eagleSprite.ts';
import { drawCollectible } from './vectorArt.ts';
import { trackAtlas } from './atlasLoader.ts';

export const SCENE_W = 300;
export const SCENE_H = 187.5;
export const FLOOR = 160;
export const TAU = Math.PI * 2;

// ───────────── the backdrop ─────────────

const BG_URL = new URL('../assets/backdrops/w1c-mid.webp', import.meta.url).href;
let bg: HTMLImageElement | null = null;
let bgReady = false;
export function loadBackdrop() {
  if (!bg && typeof Image !== 'undefined') {
    bg = new Image();
    trackAtlas(bg, BG_URL, () => { bgReady = true; }, () => { bg = null; });
  }
}
/** what is in every scene is here: the forest and Pokey (often asked for long before the book is: askScene would not count them as its own) */
export const stageIn = (): boolean => bgReady && !!standardAtlas();
export function backdrop(ctx: CanvasRenderingContext2D) {
  loadBackdrop();
  const g = ctx.createLinearGradient(0, 0, 0, SCENE_H);
  g.addColorStop(0, '#2f5a3a');
  g.addColorStop(1, '#173323');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);
  const soft = softBackdrop();
  if (soft) ctx.drawImage(soft, 0, 0, SCENE_W, SCENE_H);
}

/** a slice of the World 1 canopy painting, softened and dimmed so its trunks stay behind the action (made once, then reused) */
let softBg: HTMLCanvasElement | null = null;
function softBackdrop(): HTMLCanvasElement | null {
  if (softBg) return softBg;
  if (!bg || !bgReady || typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 600;
  c.height = 375;
  const x = c.getContext('2d');
  if (!x) return null;
  const iw = bg.naturalWidth;
  const ih = bg.naturalHeight;
  x.filter = 'blur(3px) saturate(0.85)';
  x.drawImage(bg, iw * 0.3, ih * 0.18, iw * 0.42, ih * 0.62, -8, -8, c.width + 16, c.height + 16);
  x.filter = 'none';
  x.fillStyle = 'rgba(10, 30, 18, 0.34)';
  x.fillRect(0, 0, c.width, c.height);
  softBg = c;
  return c;
}

/** the ground, from x0 to x1 (painted moss bank, or a plain earth band until the kit loads) */
export function ground(ctx: CanvasRenderingContext2D, x0 = -10, x1 = SCENE_W + 10) {
  ctx.fillStyle = '#3a2a17';
  ctx.fillRect(x0, FLOOR, x1 - x0, SCENE_H - FLOOR);
  const p = { id: 0, x: x0, y: FLOOR, width: x1 - x0, height: 60, type: 'solid' } as Platform;
  if (!drawBankArt(ctx, p, { left: x0 > 0, right: x1 < SCENE_W }, true, SCENE_H)) {
    ctx.fillStyle = '#6aa338';
    ctx.fillRect(x0, FLOOR - 4, x1 - x0, 8);
  }
}

export function pit(ctx: CanvasRenderingContext2D, x0: number, x1: number) {
  const g = ctx.createLinearGradient(0, FLOOR, 0, SCENE_H);
  g.addColorStop(0, '#0e1d12');
  g.addColorStop(1, '#050c07');
  ctx.fillStyle = g;
  ctx.fillRect(x0, FLOOR - 2, x1 - x0, SCENE_H - FLOOR + 2);
}

// ───────────── the actors ─────────────

/** Pokey with his feet at (x, y) */
export function pokey(ctx: CanvasRenderingContext2D, now: number, x: number, y: number, over: Partial<PlayerState> = {}) {
  const p = demoPlayer({ x, y, ...over });
  drawHeroDemo(ctx, p, now);
}

let eid = 1;
export function foe(type: string, x: number, feet: number, w: number, h: number, over: Partial<Enemy> = {}): Enemy {
  return {
    id: eid++, type, x, y: feet - h / 2, vx: 0, vy: 0, width: w, height: h, hp: 1, maxHp: 1, facing: -1, patrolMinX: x - 40, patrolMaxX: x + 40,
    attackCooldown: 1, telegraphTimer: 0, isAttacking: false, animTimer: 0, hitFlashTimer: 0, defeated: false, koTimer: 0, behaviorTimer: 0, ...over,
  } as Enemy;
}
export function snake(ctx: CanvasRenderingContext2D, now: number, e: Enemy) {
  e.animTimer = now;
  // (no second painted snake stands in for him: its two sheets were fetched each time, for the moment before his own were in)
  if (!drawGoldSnake(ctx, e, now)) drawTreeSnake(ctx, e, now);
}
export function eagle(ctx: CanvasRenderingContext2D, now: number, e: Enemy) {
  e.animTimer = now;
  if (!drawEagleSprite(ctx, e, now)) drawHarpyEagle(ctx, e, now);
}

export function item(ctx: CanvasRenderingContext2D, now: number, type: Collectible['type'], x: number, y: number, over: Partial<Collectible> = {}) {
  drawCollectible(ctx, { id: 1, type, x, y, collected: false, bobPhase: 0, ...over } as Collectible, now, 1, 1);
}

/** a puff of sparkles at (x, y), for u in 0..1 */
export function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, u: number, color = '#fde68a') {
  if (u <= 0 || u >= 1) return;
  ctx.save();
  ctx.globalAlpha = 1 - u;
  ctx.fillStyle = color;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const r = 6 + u * 22;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * r, y + Math.sin(a) * r, 2.4 * (1 - u) + 0.8, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/** a white star where a blow lands, for u in 0..1 */
export function bang(ctx: CanvasRenderingContext2D, x: number, y: number, u: number) {
  if (u <= 0 || u >= 1) return;
  ctx.save();
  ctx.globalAlpha = 1 - u;
  ctx.fillStyle = '#fff7d6';
  ctx.translate(x, y);
  ctx.scale(0.6 + u * 0.8, 0.6 + u * 0.8);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 4 : 11;
    const a = (i / 10) * TAU;
    if (i) ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.moveTo(r, 0);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** a thumb ripple: where the tap goes */
export function tapRing(ctx: CanvasRenderingContext2D, x: number, y: number, u: number) {
  if (u <= 0 || u >= 1) return;
  ctx.save();
  ctx.globalAlpha = 1 - u;
  ctx.strokeStyle = '#7ee2a8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x, y, 6 + u * 18, 0, TAU);
  ctx.stroke();
  ctx.restore();
}

// ───────────── motion helpers ─────────────

export const clamp01 = (u: number) => Math.max(0, Math.min(1, u));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
/** a jump arc's height (0 at the ends, `h` at the top) for s in 0..1 */
export const arc = (s: number, h: number) => 4 * h * clamp01(s) * (1 - clamp01(s));
/** the jump's vertical speed sign, for the pose (rising: negative) */
export const vyOf = (s: number) => (s < 0.5 ? -400 : 400);
export const run = (t: number, speed = 9) => ({ vx: 285, walkCycle: t * speed });
/** an attack pose for `dur` seconds from `at` */
export function swingAt(t: number, at: number, move: 'jab' | 'cross' | 'hook' | 'kick' | 'mega', dur = 0.32): Partial<PlayerState> {
  const u = (t - at) / dur;
  if (u < 0 || u > 1) return {};
  const kick = move === 'kick';
  return { punching: !kick, kicking: kick, punchTimer: dur * (1 - u), kickTimer: dur * (1 - u), attackType: kick ? 'kick' : move === 'mega' ? 'mega' : 'punch', attackMove: move, attackU: u };
}
