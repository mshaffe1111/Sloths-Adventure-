/**
 * pangolinArt — 3-9's pangolin mum and her pup: the lead's PAINTED pieces (w39Art.ts: mum-stand, mum-stride, mum-sniff, mum-curl, ball-curl,
 * pup-stand, pup-curl), and the CODE-DRAWN STAND-IN drawn only until a picture has loaded. Sizes are the plan's, against Pokey's 89 px: standing ~53 tall x 90 long, her
 * ball ~36 across (her act's box, predators/world3.ts PANGOLIN_MUM: 40 x 30, which the ball is drawn over).
 *
 * Read off the cast's own enemy (castPlay.ts sync): `state` 'patrol' (standing), 'rear' (the tell: she curls), 'strike' (rolling),
 * 'recover' (winded: uncurling); `stateT` seconds in it. The enemy's x is her body's x (core.ts: her roll's box runs ahead of it), its y
 * her middle, 17 px over her floor (direct/lay.ts BODY.pangolinMum).
 */
import type { Enemy } from './types.ts';
import { ART39, draw39, has39 } from './w39Art.ts';

const UP = 17;
const BALL = 18;
const SCALE = '#8a5a3b';
const SCALE_DARK = '#5e3a24';
const SKIN = '#c79a73';

/** her body (a plated half-oval) and head, `curl` 0 standing .. 1 a ball, her feet at y 0 and her front at +x */
function body(ctx: CanvasRenderingContext2D, curl: number, t: number): void {
  const len = 90 - curl * 54;
  const tall = 44 - curl * 8;
  const cx = -8 * (1 - curl);
  ctx.fillStyle = SCALE;
  ctx.strokeStyle = SCALE_DARK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx, -tall / 2, len / 2, tall / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // (the plates: overlapping arcs along her back)
  ctx.strokeStyle = SCALE_DARK;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    const x = cx - len / 2 + (len * (i + 0.7)) / 5.4;
    ctx.beginPath();
    ctx.arc(x, -tall * 0.55, tall * 0.32, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }
  if (curl < 0.85) {
    // (her head and snout at the front, her little legs under her)
    const a = 1 - curl;
    ctx.globalAlpha *= Math.min(1, a * 1.5);
    ctx.fillStyle = SKIN;
    ctx.beginPath();
    ctx.ellipse(cx + len / 2 - 2, -14 + Math.sin(t * 2) * 1, 13 * a + 3, 8, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1f130b';
    ctx.beginPath();
    ctx.arc(cx + len / 2 + 4, -17, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = SKIN;
    for (const lx of [-0.3, 0.25]) ctx.fillRect(cx + len * lx - 4, -6, 8, 6);
  }
}

/** a rolled ball, plates turning with how far it has rolled */
function ball(ctx: CanvasRenderingContext2D, x: number): void {
  const spin = x / BALL;
  ctx.fillStyle = SCALE;
  ctx.strokeStyle = SCALE_DARK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -BALL, BALL, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    const a = spin + (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 7, -BALL + Math.sin(a) * 7, 9, a + 0.6, a + 2.4);
    ctx.stroke();
  }
}

export function drawPangolinMum(ctx: CanvasRenderingContext2D, e: Enemy, t: number): void {
  const st = e.state ?? 'patrol';
  const f = e.facing >= 0 ? 1 : -1;
  const st_t = e.stateT ?? 0;
  // (the lead's painted mum, w39Art.ts. Her ball is ball-curl, her face showing, so it is NEVER spun: it rocks a few degrees, squashes on
  //  each bounce and leaves a little dust behind (the lead's art call 12-12). Calmed ('calm'), she curls round her pup; held by her want
  //  ('held': he carries her pup in her lane) she sniffs up on her hind legs; walking, stand and stride by turns)
  const floor = e.y + UP;
  if (has39('mum-stand') && has39('ball-curl')) {
    if (st === 'calm' && draw39(ctx, 'mum-curl', e.x, floor, { facing: f })) return;
    if (st === 'held' && draw39(ctx, 'mum-sniff', e.x, floor, { facing: f })) return;
    const curl = st === 'strike' ? 1 : st === 'rear' ? Math.min(1, st_t / 0.45) : st === 'recover' ? Math.max(0, 1 - st_t / 0.9) : 0;
    if (curl < 0.5) {
      const walked = Math.abs(e.x - (lastX.get(e) ?? e.x)) > 0.2;
      const stride = walked && Math.floor(e.x / 14) % 2 === 1;
      draw39(ctx, stride && has39('mum-stride') ? 'mum-stride' : 'mum-stand', e.x, floor, { facing: f, scale: 1 - curl * 0.3 });
    } else {
      const bx = e.x + f * 20 * curl;
      if (st === 'strike') {
        // (a bounce every ~45 px it rolls: squashed at the ground, a hair up between; rocked a few degrees; dust behind it)
        const ph = (e.x / 45) % 1;
        const up = Math.sin(ph * Math.PI);
        dust(ctx, bx - f * 18, floor, t, e.x);
        ctx.save();
        ctx.translate(bx, floor);
        ctx.scale(1 + (1 - up) * 0.1, 1 - (1 - up) * 0.1);
        draw39(ctx, 'ball-curl', 0, -16.5 - up * 3, { facing: f, mid: true, rot: Math.sin(e.x / 22) * 0.1 });
        ctx.restore();
      } else draw39(ctx, 'ball-curl', bx, floor - 16.5, { facing: f, mid: true });
    }
    if (st === 'recover') stars(ctx, e.x + f * 20 * curl, floor, t);
    lastX.set(e, e.x);
    return;
  }
  ctx.save();
  // (her feet on her floor; a ball is drawn over her roll's box, which runs ahead of her x)
  ctx.translate(e.x, floor);
  if (st === 'strike') {
    ctx.translate(f * 20, 0);
    ball(ctx, e.x * f);
  } else {
    const curl = st === 'rear' ? Math.min(1, st_t / 0.45) : st === 'recover' ? Math.max(0, 1 - st_t / 0.9) : 0;
    ctx.translate(f * 20 * curl, 0);
    ctx.scale(f, 1);
    if (curl >= 0.99) ball(ctx, 0);
    else body(ctx, curl, t);
  }
  ctx.restore();
  if (st === 'recover') stars(ctx, e.x, floor, t);
}

/** where each mum was last drawn (she strides only while she moves) */
const lastX = new WeakMap<object, number>();

/** a little dust behind her rolling ball (a small code touch, STAGE-RULES §4): three puffs fading back along the ground */
function dust(ctx: CanvasRenderingContext2D, x: number, floor: number, t: number, seed: number): void {
  for (let i = 0; i < 3; i++) {
    const u = (t * 3 + i / 3 + seed * 0.001) % 1;
    ctx.fillStyle = `rgba(214, 196, 170, ${0.35 * (1 - u)})`;
    ctx.beginPath();
    ctx.arc(x + (i - 1) * 6, floor - 4 - u * 8, 4 + u * 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** winded: three little stars circling over her (a small code touch, STAGE-RULES §4) */
function stars(ctx: CanvasRenderingContext2D, x: number, floor: number, t: number): void {
  ctx.fillStyle = '#fde68a';
  for (let i = 0; i < 3; i++) {
    const a = t * 4 + (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 14, floor - 48 + Math.sin(a) * 4, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * her pup, a CODE-DRAWN STAND-IN (ENG-39B B2; puzzleKit.ts ITEM.pup): curled, ~22 px across (0.25 Pokey), lying or carried. `x`, `y`: the
 * spot under it (the kit's item spot); carried, it peeks out (its snout).
 */
/** the lying pup's half-size (world px), its painting's drawn size (w39Art.ts ART39 'pup-stand'): the want glow's ring and the edge marker
 *  read it */
export function pupLyingHalf(): { w: number; h: number } {
  const s = ART39['pup-stand'];
  return { w: s.w / 2, h: s.h / 2 };
}
export function drawPupStandIn(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, held: boolean): void {
  // (the lead's painted pup, w39Art.ts: curled in his hands, standing on its ledge)
  if (draw39(ctx, held ? 'pup-curl' : 'pup-stand', x, y, { scale })) return;
  const r = 11 * scale;
  ctx.save();
  ctx.translate(x, y - r);
  ctx.fillStyle = '#a0714f';
  ctx.strokeStyle = SCALE_DARK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(-r * 0.3 + i * r * 0.3, -r * 0.1, r * 0.45, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }
  if (held) {
    ctx.fillStyle = SKIN;
    ctx.beginPath();
    ctx.ellipse(r * 0.8, r * 0.35, r * 0.4, r * 0.28, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
