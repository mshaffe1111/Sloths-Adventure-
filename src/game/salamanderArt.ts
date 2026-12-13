/**
 * salamanderArt — 3-9's blind cave salamander and its home crack: the lead's PAINTED pieces (w39Art.ts: sal-walk, crack; sal-doze and
 * crack-lit drop in by name), and the CODE-DRAWN STAND-INS drawn only until a picture has loaded. Sizes are the plan's, against Pokey's 89 px:
 * the salamander ~22 tall x 71 long (0.25 x 0.8 Pokey), the crack ~107 tall (1.2 Pokey) x 60 wide, the same world size upright and
 * sideways. Read off lead.ts's Led: its x and feet y, its facing, its phase (follow walks, back walks the other way, doze sleeps, wait
 * listens), and the seconds in it.
 */
import type { Led } from './lead.ts';
import { draw39, has39 } from './w39Art.ts';
import { FONT_UI } from './fonts.ts';

/** the crack's size and the light it gives once its little one is home (engine.ts lights the dark with it) */
export const CRACK = { w: 75, h: 108, light: 150 } as const;

const SKIN = '#e8d6cf';
const SKIN_DARK = '#b79a92';

export function drawSalamander(ctx: CanvasRenderingContext2D, l: Led, t: number): void {
  const walking = l.phase === 'follow' || l.phase === 'back';
  const step = walking ? Math.sin(t * 9 + l.x * 0.05) : 0;
  // (the lead's painted salamander, w39Art.ts, its glowing tail painted in: a little bob as it walks; dozing, its own pose when painted)
  const pose = l.phase === 'doze' && has39('sal-doze') ? 'sal-doze' : 'sal-walk';
  if (draw39(ctx, pose, l.x, l.y + (walking ? Math.abs(step) * -1.5 : 0), { facing: l.facing })) {
    marks(ctx, l, t);
    return;
  }
  ctx.save();
  ctx.translate(l.x, l.y);
  ctx.scale(l.facing, 1);
  // (its glowing tail tip: a soft blue-green light the player follows in the dark)
  const tail = -36 - 4 * Math.sin(t * 3);
  const g = ctx.createRadialGradient(tail, -6, 0, tail, -6, 14);
  g.addColorStop(0, 'rgba(160, 255, 230, 0.9)');
  g.addColorStop(1, 'rgba(160, 255, 230, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(tail, -6, 14, 0, Math.PI * 2);
  ctx.fill();
  // (its body: a long pale tube with a wavy tail, low on the ground)
  ctx.fillStyle = SKIN;
  ctx.strokeStyle = SKIN_DARK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(tail, -6);
  ctx.quadraticCurveTo(-20, -12 + step * 2, -6, -11);
  ctx.quadraticCurveTo(14, -16, 30, -10);
  ctx.quadraticCurveTo(36, -7, 33, -3);
  ctx.quadraticCurveTo(10, -2, -6, -3);
  ctx.quadraticCurveTo(-20, -3, tail, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // (its legs, paddling as it walks)
  ctx.strokeStyle = SKIN_DARK;
  ctx.lineWidth = 3;
  for (const [x, ph] of [[18, 0], [-6, Math.PI]] as const) {
    const k = walking ? Math.sin(t * 9 + ph) * 5 : 0;
    ctx.beginPath();
    ctx.moveTo(x, -4);
    ctx.lineTo(x + k, 0);
    ctx.stroke();
  }
  // (its feathery pink gills: no eyes, it is blind)
  ctx.strokeStyle = '#f472b6';
  ctx.lineWidth = 2;
  for (const a of [-0.9, -0.5, -0.1]) {
    ctx.beginPath();
    ctx.moveTo(26, -12);
    ctx.lineTo(26 + Math.cos(a - 1.2) * 7, -12 + Math.sin(a - 1.2) * 7);
    ctx.stroke();
  }
  ctx.restore();
  marks(ctx, l, t);
}

/** over it: a slow "z" dozing, a "?" when it has lost him or listens for him (small code touches) */
function marks(ctx: CanvasRenderingContext2D, l: Led, t: number): void {
  if (l.phase === 'doze') {
    // (dozing in the spores: a slow "z" drifts up)
    ctx.fillStyle = 'rgba(253, 230, 138, 0.9)';
    ctx.font = `700 14px ${FONT_UI}`;
    const u = (t * 0.6) % 1;
    ctx.globalAlpha = 1 - u;
    ctx.fillText('z', l.x + 6, l.y - 22 - u * 18);
    ctx.globalAlpha = 1;
  } else if (l.phase === 'back' || l.phase === 'wait') {
    // (it has lost him, or listens for him: a small "?" over it)
    ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
    ctx.font = `700 15px ${FONT_UI}`;
    ctx.fillText('?', l.x - 4, l.y - 26 + Math.sin(t * 4) * 2);
  }
}

/** its home crack in the rock, dark; lit once its little one is home */
export function drawCrack(ctx: CanvasRenderingContext2D, x: number, floor: number, lit: number, t: number): void {
  // (the lead's painted crack and crack-lit, w39Art.ts)
  // (`lit` 0..1: the crack cross-fades to crack-lit as its little one slips in, the lead's call)
  if (lit < 1 && draw39(ctx, 'crack', x, floor, { alpha: 1 })) {
    if (lit > 0) draw39(ctx, 'crack-lit', x, floor, { alpha: lit });
    return;
  }
  if (lit >= 1 && draw39(ctx, 'crack-lit', x, floor)) return;
  ctx.save();
  ctx.translate(x, floor);
  ctx.fillStyle = '#3f3a36';
  ctx.beginPath();
  ctx.ellipse(0, -CRACK.h * 0.45, CRACK.w * 0.62, CRACK.h * 0.58, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lit > 0 ? `rgba(253, 230, 138, ${(0.75 + 0.15 * Math.sin(t * 2)) * lit})` : '#0b0a09';
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(-14, -CRACK.h * 0.35);
  ctx.lineTo(-4, -CRACK.h * 0.6);
  ctx.lineTo(-10, -CRACK.h * 0.9);
  ctx.lineTo(4, -CRACK.h * 0.62);
  ctx.lineTo(-2, -CRACK.h * 0.36);
  ctx.lineTo(10, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
