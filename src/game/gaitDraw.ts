/**
 * gaitDraw — a walking giant's body, drawn in parts (gait.ts walks it; pieces/gaitPiece.ts runs it): body, head and tail BEHIND him
 * (the piece's 'world' layer), its four legs IN FRONT of him ('front'), so he can walk in under it. STAND-IN SHAPES, sized from how
 * tall the stage says it stands (GaitDef.tall; unset, five times his height), until the painted giant lands: a dark, low-slung, long
 * body with a faint rim of the cave's light, a heavy head and three pale claws a foot.
 *
 * Its feet stand where its footfalls put them (GaitRun.feet): a front foot lands on the lead print, a hind foot HIND strides behind
 * it, so every foot comes down on a print of its own line, the same prints round and round. What it is doing shows on its head: low
 * as it walks, lifting before a stop (gait.ts headUp), up while it listens, turned back toward him for the tell, down to the ground
 * for the closing's sniff.
 *
 * Nothing here rolls or keeps time: every pose is read from the gait's own state. No stage id, world number, seed or x.
 */
import { gaitX, headUp, beatOfGait, type GaitDef } from './gait.ts';
import type { GaitRun } from './pieces/gaitPiece.ts';
import type { PieceLayer } from './stagePiece.types.ts';

/** its feet in the order they land, one a footfall: near front, far hind, far front, near hind */
export const FEET = ['frontNear', 'hindFar', 'frontFar', 'hindNear'] as const;
/** a hind foot lands this many strides behind the lead print: on a print a front foot has left */
export const HIND = 3;
/** where each foot stands as its stretch starts, in strides behind its lead place (the stance a walk leaves) */
const START = [3, 5, 1, 3] as const;

/** how far behind the lead print foot `i` lands (px, along its way; 0 for a front foot) */
export const footOffset = (def: GaitDef, i: number): number => (i % 2 ? -def.dir * HIND * def.stride : 0);
/** where foot `i` stands as its stretch starts (world x) */
export const footStart = (def: GaitDef, i: number): number => def.x - def.dir * START[i] * def.stride;

const INK = '#1d2822', INK_FAR = '#161f1a', RIM = 'rgba(126, 226, 196, 0.42)', CLAW = '#d8d2b6';
/** how long a stamp's dust and a spared miss's rumble lines show (s) */
const DUST_S = 0.7;

/** the parts' sizes as shares of how tall it stands */
const S = { leg: 0.46, legW: 0.13, body: 0.5, head: 0.17, lift: 0.1, tail: 0.2 } as const;

/** the pose, read from the gait's state: where the foot in the air is, how far the body has swung on, what the head does */
export function gaitLook(r: GaitRun, tall: number, t: number) {
  const { def, set, s } = r;
  const d = def.dir, lead = gaitX(def, s);
  const walks = s.phase === 'walk' || s.phase === 'off';
  const u = walks ? Math.min(1, Math.max(0, s.t / set.stepS)) : 0;
  const b = s.phase === 'walk' ? beatOfGait(set, s) : undefined;
  // (the stride the foot in the air is taking: none once it marks time)
  const stride = !walks ? 0 : s.phase === 'off' ? def.stride : Math.min(b?.half ? def.stride / 2 : def.stride, Math.max(0, def.far - s.moved));
  const air = walks ? s.feet % FEET.length : -1;
  const feet = r.feet.map((x, i) => (i === air ? x + (lead + d * stride + footOffset(def, i) - x) * (0.5 - 0.5 * Math.cos(Math.PI * u)) : x));
  const lift = FEET.map((_, i) => (i === air ? Math.sin(Math.PI * u) * S.lift * tall : 0));
  // (the tell's stamp: a front foot raised through the tell, down on the stamp)
  const stampFoot = s.phase === 'tell' ? (r.feet[0] * d > r.feet[2] * d ? 0 : 2) : -1;
  if (stampFoot >= 0) lift[stampFoot] = Math.min(1, s.t / Math.max(0.2, set.tell * 0.6)) * S.lift * 1.6 * tall;
  const front = Math.max(feet[0] * d, feet[2] * d) * d, back = Math.min(feet[1] * d, feet[3] * d) * d;
  const up = headUp(set, s);
  const turn = s.phase === 'tell' ? Math.min(1, s.t / 0.25) : s.phase === 'stamp' ? Math.max(0, 1 - s.t / 0.4) : 0;
  const sniff = s.phase === 'sniff' ? Math.min(1, s.t / 0.5) : s.phase === 'rest' ? 0.35 : 0;
  return { d, lead, feet, lift, front, back, up, turn, sniff, air, dust: t - r.stampAt, rumble: t - r.sparedAt };
}

function leg(ctx: CanvasRenderingContext2D, hipX: number, hipY: number, footX: number, footY: number, w: number, d: number, far: boolean) {
  ctx.strokeStyle = far ? INK_FAR : INK;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  // (a knee a little behind the straight line: a heavy, bent leg)
  ctx.quadraticCurveTo((hipX + footX) / 2 - d * w * 0.5, (hipY + footY) / 2, footX, footY - w * 0.35);
  ctx.stroke();
  // three long claws
  ctx.strokeStyle = CLAW;
  ctx.lineWidth = Math.max(2, w * 0.14);
  ctx.beginPath();
  for (let k = 0; k < 3; k++) {
    const cx = footX + d * w * (0.1 + k * 0.22);
    ctx.moveTo(cx, footY - w * 0.42);
    ctx.quadraticCurveTo(cx + d * w * 0.3, footY - w * 0.3, cx + d * w * 0.34, footY - 1);
  }
  ctx.stroke();
}

/** draw one giant's parts for a layer (world px): 'world' its body, head and tail and its two far legs; 'front' its two near legs */
export function drawGait(ctx: CanvasRenderingContext2D, layer: PieceLayer, r: GaitRun, tall: number, t: number): void {
  const L = gaitLook(r, tall, t);
  const y = r.def.y, d = L.d;
  const legLen = S.leg * tall, legW = S.legW * tall, bodyH = S.body * tall;
  const hipY = y - legLen;
  // (the body rides over its feet: from a little behind the hind feet to a little before the front ones)
  const x0 = L.back - d * 0.12 * tall, x1 = L.front + d * 0.1 * tall;
  const hip = (i: number) => (i % 2 ? x0 + d * 0.2 * tall : x1 - d * 0.16 * tall);
  ctx.save();
  if (layer === 'front') {
    for (const i of [0, 3]) leg(ctx, hip(i), hipY + legW * 0.2, L.feet[i], y - L.lift[i], legW, d, false);
    // (a stamp's dust at its front feet, and a spared miss's rumble lines: a few short strokes on the ground)
    const dust = L.dust >= 0 && L.dust < DUST_S ? 1 - L.dust / DUST_S : 0;
    const rum = L.rumble >= 0 && L.rumble < DUST_S ? 1 - L.rumble / DUST_S : 0;
    if (dust > 0 || rum > 0) {
      const a = Math.max(dust, rum * 0.6), spread = (1 - a) * tall * 0.5 + legW;
      ctx.strokeStyle = `rgba(222, 214, 184, ${(0.75 * a).toFixed(3)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (const side of [-1, 1]) for (let k = 1; k <= 3; k++) {
        const bx = L.front + side * (spread * k) / 3;
        ctx.moveTo(bx, y - 2);
        ctx.lineTo(bx + side * 10, y - 6 - a * 10 * k);
      }
      ctx.stroke();
    }
    ctx.restore();
    return;
  }
  if (layer !== 'world') { ctx.restore(); return; }
  for (const i of [1, 2]) leg(ctx, hip(i), hipY + legW * 0.2, L.feet[i], y - L.lift[i], legW * 0.92, d, true);
  // the tail: short and thick, behind
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.moveTo(x0 + d * 0.06 * tall, hipY - bodyH * 0.55);
  ctx.quadraticCurveTo(x0 - d * S.tail * tall, hipY - bodyH * 0.3, x0 - d * S.tail * 0.8 * tall, hipY + bodyH * 0.1);
  ctx.quadraticCurveTo(x0 - d * 0.02 * tall, hipY + bodyH * 0.05, x0 + d * 0.1 * tall, hipY);
  ctx.fill();
  // the body: a long humped back, its top at how tall it stands
  const top = y - tall;
  ctx.beginPath();
  ctx.moveTo(x0, hipY);
  ctx.bezierCurveTo(x0 - d * 0.08 * tall, top + bodyH * 0.2, x0 + (x1 - x0) * 0.3, top - bodyH * 0.02, x0 + (x1 - x0) * 0.55, top);
  ctx.bezierCurveTo(x0 + (x1 - x0) * 0.85, top + bodyH * 0.04, x1 + d * 0.06 * tall, top + bodyH * 0.35, x1, hipY);
  ctx.bezierCurveTo(x0 + (x1 - x0) * 0.7, hipY + bodyH * 0.16, x0 + (x1 - x0) * 0.3, hipY + bodyH * 0.16, x0, hipY);
  ctx.fill();
  // (the cave's light along its back)
  ctx.strokeStyle = RIM;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x0 + (x1 - x0) * 0.12, top + bodyH * 0.3);
  ctx.bezierCurveTo(x0 + (x1 - x0) * 0.3, top + 2, x0 + (x1 - x0) * 0.6, top + 1, x0 + (x1 - x0) * 0.9, top + bodyH * 0.22);
  ctx.stroke();
  // the head: low as it walks, up as it listens, turned back for the tell, down at the ground for the sniff
  const hr = S.head * tall;
  const neckX = x1 - d * 0.04 * tall, neckY = top + bodyH * 0.42;
  const reach = (0.26 - 0.2 * L.turn) * tall;
  const hx = neckX + d * reach * (1 - 2 * L.turn * 0.55);
  const hy = neckY + (0.2 - 0.3 * L.up) * tall * (1 - L.sniff) + L.sniff * (y - hr * 0.9 - neckY);
  ctx.strokeStyle = INK;
  ctx.lineWidth = hr * 1.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(neckX, neckY);
  ctx.lineTo(hx, hy);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.ellipse(hx, hy, hr * 1.15, hr * 0.9, 0, 0, Math.PI * 2);
  ctx.fill();
  // (its snout, and the ear the listening shows on: the way its head points)
  const face = L.turn > 0.5 ? -d : d;
  ctx.beginPath();
  ctx.ellipse(hx + face * hr * 0.95, hy + hr * 0.25, hr * 0.6, hr * 0.48, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(126, 226, 196, ${(0.25 + 0.5 * Math.max(L.up, L.turn)).toFixed(3)})`;
  ctx.beginPath();
  ctx.ellipse(hx - face * hr * 0.35, hy - hr * 0.8, hr * 0.2, hr * 0.34, face * 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
