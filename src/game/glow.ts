/**
 * glow — soft round glows as pictures. An orb, firefly or ember used to build a radial gradient every frame; now each colour's glow is
 * painted once into a small canvas and drawn at a size and an opacity (one drawImage instead of a gradient and a fill).
 */
import { rgba } from './artKit.ts';

/** the baked copies of every glow: shape, then the largest copy's side (px), then its colour */
const sets: Record<'orb' | 'fly', Map<number, Map<string, HTMLCanvasElement[]>>> = { orb: new Map(), fly: new Map() };
/** no copy is baked smaller than this (px) */
const LEAST = 4;

function bake(col: string, shape: 'orb' | 'fly', px: number): HTMLCanvasElement {
  const cv = document.createElement('canvas');
  cv.width = cv.height = px;
  const g = cv.getContext('2d');
  if (g) {
    const h = px / 2;
    const gr = g.createRadialGradient(h, h, 0, h, h, h);
    gr.addColorStop(0, rgba(col, shape === 'fly' ? 0.9 : 1));
    if (shape === 'fly') gr.addColorStop(0.25, rgba(col, 0.35));
    gr.addColorStop(1, rgba(col, 0));
    g.fillStyle = gr;
    g.fillRect(0, 0, px, px);
  }
  return cv;
}

/**
 * one colour's glow in HALVING SIZES, made once: `top` px across, then half, down to 4 px. Each is the same fall-off painted at its
 * own size (not a shrunk copy), so a small glow drawn from a small one is the same picture, and no 128 px sheet is squeezed into ten
 * pixels every frame (PERFORMANCE-RULES.md §8.1: nothing drawn shrunk more than 2.5x). Pick one with `pickGlow`.
 */
export function glowCopies(col: string, shape: 'orb' | 'fly' = 'orb', top = 64): readonly HTMLCanvasElement[] {
  let byCol = sets[shape].get(top);
  if (!byCol) sets[shape].set(top, (byCol = new Map()));
  let copies = byCol.get(col);
  if (!copies) {
    copies = [];
    for (let px = top; px >= LEAST; px = Math.floor(px / 2)) copies.push(bake(col, shape, px));
    byCol.set(col, copies);
  }
  return copies;
}

/** the copy to draw a glow from when it is `across` DEVICE pixels wide: the smallest that is still at least that big, so it is
 *  never drawn larger than it was painted and never shrunk to less than half. Unknown (0 or less): the largest */
export function pickGlow(copies: readonly HTMLCanvasElement[], across: number): HTMLCanvasElement {
  let i = 0;
  if (across > 0) while (i < copies.length - 1 && copies[i + 1].width >= across) i++;
  return copies[i];
}

let viewCtx: CanvasRenderingContext2D | null = null, viewK = 0;
/** the engine says how many device pixels one world unit is on its canvas while it draws the world (dpr x zoom); null when it is done */
export function glowView(ctx: CanvasRenderingContext2D | null, k = 0): void {
  viewCtx = ctx;
  viewK = ctx && k > 0 && Number.isFinite(k) ? k : 0;
}
/** device pixels a world unit on `ctx`, if the engine has said (glowView); 0 when it has not (a bake canvas, a story canvas) */
export const glowScale = (ctx: CanvasRenderingContext2D): number => (ctx === viewCtx ? viewK : 0);

/** device pixels a unit on `ctx` right now: the engine's word where it gave one (glowView), else read from the canvas's own transform.
 *  That read makes an object: once a drawer's pass, never once a glow */
export function glowScaleNow(ctx: CanvasRenderingContext2D): number {
  const k = glowScale(ctx);
  if (k > 0) return k;
  const t = typeof ctx.getTransform === 'function' ? ctx.getTransform() : null;
  const s = t ? Math.hypot(t.a, t.b) : 0;
  return s > 0 && Number.isFinite(s) ? s : 0;
}

/**
 * the glow of one colour: `orb` falls off in a straight line, `fly` keeps a hot core and then thins out (a firefly's body and its halo).
 * Draw it centred, as big as the glow should be across, with `globalAlpha` for its brightness.
 */
export function glowPic(col: string, shape: 'orb' | 'fly' = 'orb'): HTMLCanvasElement {
  return glowCopies(col, shape)[0];
}
