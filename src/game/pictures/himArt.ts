/** himArt — him in a carved picture, small and gray-toy simple, the same in every rule: in cells, his middle at x, y */
import type { Material } from './materials.ts';
import type { Way } from './picture.ts';

/** his own colours in any material */
export const HIM = { fur: '#a8683c', dark: '#6b3f22', cream: '#f0dcb8', eye: '#fffbe8', ink: '#26262b' } as const;
const H = HIM;
export const TAU = Math.PI * 2;
export const dot = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, c: string) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
/** how far a held stone and he shake (cells): more the longer he holds it */
export const tremble = (hold: number) => 0.012 + 0.05 * Math.min(1, hold / 2.5);

export interface HimLook {
  x: number; y: number; facing: Way; moving: boolean; t: number;
  /** how much of him there is, 0 to 1 (rubbed out from the top, drawn again the same way), and the chalk of it going */
  whole: number; rubbing: boolean;
  /** half seen: nothing touches him now */
  faint: boolean;
  /** he holds a stone up, this long (s) */
  hold?: number;
  /** he waves, so far through it (0 to 1): this is him */
  wave?: number;
}

export function drawHim(ctx: CanvasRenderingContext2D, p: HimLook, C: Material) {
  if (p.faint) ctx.globalAlpha = 0.45;
  ctx.save();
  ctx.translate(p.x, p.y);
  // (rubbed out: he goes from the top down behind a cloud of chalk; drawn again: he comes back the same way)
  if (p.whole < 1) { ctx.beginPath(); ctx.rect(-0.6, 0.6 - 1.2 * p.whole, 1.2, 1.2 * p.whole); ctx.clip(); }
  const step = p.moving ? Math.sin(p.t * 16) * 0.07 : 0, side = p.facing === 'left' ? -1 : 1, up = p.hold !== undefined;
  ctx.scale(side, 1);
  if (up) {
    // (he holds the stone up: both paws flat on it, his knees bent, and he shakes with it the longer he stands)
    ctx.translate(Math.sin(p.t * 41) * tremble(p.hold!) * 0.6, 0.09);
    ctx.strokeStyle = H.dark; ctx.lineWidth = 0.13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.2, 0.02); ctx.lineTo(-0.33, -0.28); ctx.lineTo(-0.25, -0.57); ctx.moveTo(0.22, 0.02); ctx.lineTo(0.35, -0.28); ctx.lineTo(0.27, -0.57); ctx.stroke();
    dot(ctx, -0.25, -0.59, 0.085, H.dark); dot(ctx, 0.27, -0.59, 0.085, H.dark);
    dot(ctx, -0.24, 0.27, 0.12, H.dark); dot(ctx, 0.26, 0.27, 0.12, H.dark);
    ctx.scale(1.06, 0.92);
  } else if (p.facing === 'up' || p.facing === 'down') ctx.rotate(p.facing === 'up' ? -0.35 : 0.35);
  if (!up) { dot(ctx, -0.12, 0.3 + step, 0.12, H.dark); dot(ctx, 0.16, 0.3 - step, 0.12, H.dark); }
  dot(ctx, 0, 0.1, 0.3, H.fur); dot(ctx, 0.08, 0.14, 0.17, H.cream);
  dot(ctx, 0.05, -0.16, 0.27, H.fur); dot(ctx, 0.12, -0.13, 0.19, H.cream);
  dot(ctx, 0.04, -0.14, 0.065, H.dark); dot(ctx, 0.22, -0.14, 0.065, H.dark); dot(ctx, 0.05, -0.15, 0.028, H.eye); dot(ctx, 0.23, -0.15, 0.028, H.eye);
  dot(ctx, 0.14, -0.06, 0.035, H.ink);
  const w = p.wave ?? 1;
  if (w < 1) {
    // (one paw out and up beside his head, over and back three times)
    const lift = Math.min(1, w * 6, (1 - w) * 6), a = Math.sin(w * Math.PI * 6), x = 0.32 + lift * (0.13 + 0.09 * a), y = 0.12 - lift * (0.5 - 0.06 * a);
    ctx.strokeStyle = H.dark; ctx.lineWidth = 0.12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0.24, 0.1); ctx.quadraticCurveTo(0.24 + 0.2 * lift, 0.06, x, y); ctx.stroke(); dot(ctx, x, y, 0.1, H.dark);
  } else if (!up) dot(ctx, 0.32 + step, 0.12, 0.08, H.dark);
  ctx.restore();
  ctx.globalAlpha = 1;
  if (p.rubbing) for (let i = 0; i < 6; i++) { ctx.globalAlpha = 0.7 * p.whole; dot(ctx, p.x + Math.cos(i * 2.1) * 0.5, p.y + 0.6 - 1.2 * p.whole + Math.sin(i * 3.3) * 0.14, 0.13, C.light); }
  ctx.globalAlpha = 1;
}
