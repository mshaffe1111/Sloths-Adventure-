/**
 * rollerArt — the look of the stones that sleep (roller.ts), code-drawn and gray: the toy's look, until their paint. Everything that can be pushed has a
 * face, fast asleep; plain stone never budges, so a child sees from the door what will move. The body turns as it rolls, its face with it, and when it lies
 * still the face comes upright again by itself. A shut eye is a line, an open one a round hole with light in it (faceArt.ts). Flat fills, nothing made a frame.
 */
import { HEAD, type NapLook, type RollerLook } from './roller.ts';
import { stoneSleeper, stoneStander } from './sleeperStone.ts';
import { stoneHollow } from './heavyStone.ts';

const INK = '#26262b', EDGE = '#5b5b63', BODY = '#a6a6ae', TOP = '#c9c9cf', RAISED = '#bcbcc4', LIGHT = '#fffbe8';

function eye(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, open: number, gx: number, gy: number, laugh: number, squeeze: number, d: 1 | -1) {
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.5, r * 0.3); ctx.lineCap = 'round';
  if (squeeze > 0.3 && laugh <= 0.8) {
    // (screwed shut: two short lines that meet toward the nose)
    const q = r * (0.5 + 0.5 * squeeze);
    ctx.beginPath(); ctx.moveTo(x + d * r, y - q * 0.75); ctx.lineTo(x - d * r * 0.75, y); ctx.lineTo(x + d * r, y + q * 0.75); ctx.stroke();
    return;
  }
  if (laugh > 0.8 || open <= 0.04) {
    // (asleep, a line that hangs; laughing, one that lifts)
    ctx.beginPath(); ctx.moveTo(x - r, y); ctx.quadraticCurveTo(x, y + (laugh > 0.8 ? -r * 1.1 : r * 0.55), x + r, y); ctx.stroke();
    return;
  }
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = LIGHT; ctx.beginPath(); ctx.arc(x, y, r * 0.74, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + gx * r * 0.36, y + gy * r * 0.36, r * 0.36, 0, Math.PI * 2); ctx.fill();
  if (open < 0.98) {
    const h = 2 * r * (1 - open);
    ctx.fillStyle = RAISED; ctx.fillRect(x - r - 1, y - r - 1, 2 * r + 2, h * 0.75 + 1);
    ctx.fillStyle = INK; ctx.fillRect(x - r - 1, y - r + h * 0.75 - 2, 2 * r + 2, 2.5);
  }
}

/** a square with round corners, its middle at 0,0 */
function block(ctx: CanvasRenderingContext2D, half: number, corner: number) {
  ctx.beginPath(); ctx.moveTo(-half + corner, -half);
  ctx.arcTo(half, -half, half, half, corner); ctx.arcTo(half, half, -half, half, corner); ctx.arcTo(-half, half, -half, -half, corner); ctx.arcTo(-half, -half, half, -half, corner);
  ctx.closePath();
}

/** how far a square with round corners (its half, its corner) stands over its own half height, turned by `a`: what it rides up as it tumbles over a corner */
const rides = (half: number, corner: number, a: number): number => { const q = Math.abs(a % (Math.PI / 2)), k = half - corner; return k * (Math.cos(q) + Math.sin(q)) + corner - half; };

/**
 * one roller: its box's left side and top, its size; `turn`: how far its body has rolled (radians), `face`: how far its face is off upright; `him`: where its
 * eye looks; `lit`: the little one, a ball; the others tumble, square with round corners
 */
export function drawRoller(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, little: boolean, look: RollerLook, turn: number, face: number, side: 1 | -1, him: { x: number; y: number }, nap?: NapLook) {
  const half = size / 2, corner = little ? half : size * 0.3, cx = x + half, foot = y + size, up = little ? 0 : rides(half, corner, turn), jig = look.laugh > 0.8 ? -Math.abs(look.rock) * 60 : 0;
  // (rocking: over its lower edge on the side he leans it to)
  const px = little ? 0 : Math.sign(look.rock) * (half - corner);
  ctx.save();
  ctx.translate(cx + px, foot + jig);
  // (a breath in: rounder and up; and out, flat and wide)
  if (nap) ctx.scale(1 - 0.02 * nap.air + 0.05 * nap.gone, 1 + 0.06 * nap.air - 0.07 * nap.gone);
  ctx.rotate(little ? look.rock * 1.6 : look.rock);
  ctx.translate(-px, -half - up);
  // (one eye, the one on his side, opens; it looks at him, then up and away: it thinks)
  const gx0 = him.x - cx, gy0 = him.y - (y + half), far = Math.max(1, Math.hypot(gx0, gy0)), gx = (gx0 / far) * look.at + side * -0.5 * (1 - look.at), gy = (gy0 / far) * look.at - 0.9 * (1 - look.at);
  if (stoneSleeper(ctx, size, little, look, turn, face, side, gx, gy, nap)) { ctx.restore(); return; }
  ctx.save();
  ctx.rotate(turn);
  block(ctx, half, corner); ctx.fillStyle = BODY; ctx.fill();
  ctx.save(); ctx.clip();
  // (carved lines that turn with it: how he sees that it rolls)
  ctx.strokeStyle = EDGE; ctx.lineWidth = 2;
  for (const q of [-1, 1]) { ctx.beginPath(); ctx.arc(q * half * 1.25, 0, half * 0.62, 0, Math.PI * 2); ctx.stroke(); }
  ctx.fillStyle = TOP; ctx.fillRect(-half, -half, size, little ? 5 : 6);
  ctx.restore();
  block(ctx, half - 1.5, Math.max(1, corner - 1.5)); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
  ctx.rotate(face);
  const k = size / 80, r = 9.5 * k * (little ? 1.15 : 1), ex = 17 * k, ey = -5 * k, s = look.swell;
  ctx.fillStyle = RAISED;
  for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(d * 24 * k, 13 * k, (7 + 2 * s) * k, (5 + 2 * s) * k, 0, 0, Math.PI * 2); ctx.fill(); }
  for (const d of [-1, 1] as const) {
    const open = d === side ? look.near : look.far;
    ctx.fillStyle = TOP; ctx.fillRect(d * ex - r - 2 * k, ey - r - (6 + 4 * open + 2 * s + 5 * look.yawn - 4 * look.squeeze * (1 - look.yawn)) * k, 2 * r + 4 * k, 4 * k);
    eye(ctx, d * ex, ey, r, open, gx, gy, look.laugh, look.squeeze, d);
  }
  ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineWidth = 3 * k;
  if (nap && nap.blow > 0.05) { ctx.beginPath(); ctx.ellipse(0, 17 * k, 4.6 * k, (2 + 3.4 * nap.blow) * k, 0, 0, Math.PI * 2); ctx.fill(); }
  else if (look.laugh > 0) { ctx.beginPath(); ctx.arc(0, 14 * k, 9 * k, 0, Math.PI); ctx.closePath(); ctx.fill(); }
  else { ctx.beginPath(); ctx.ellipse(0, (18 + 3 * look.yawn) * k, (7 - 2.5 * s + 6 * look.yawn) * k, (1.4 + 1.8 * s + 10 * look.yawn) * k, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

/** its long breath out, `u` 0..1 through it, from its mouth at (x, y) toward `d`: soft puffs that drift off, grow and are gone; and, asleep, the bubble at its nose */
export function drawSigh(ctx: CanvasRenderingContext2D, x: number, y: number, d: 1 | -1, u: number, bubble: number) {
  const was = ctx.globalAlpha;
  if (u > 0 && u < 1) for (let i = 0; i < 7; i++) {
    const v = (u * 1.55 - i * 0.11) / 0.62;
    if (v <= 0 || v >= 1) continue;
    ctx.globalAlpha = was * 0.85 * (1 - v) * Math.min(1, v * 6); ctx.fillStyle = '#f4f4f6'; ctx.strokeStyle = '#8e8e97'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(x + d * (10 + 62 * v), y - 6 - (10 + 5 * (i % 3)) * v, 3.5 + 8 * v, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  if (bubble > 0.02) {
    const r = 1.5 + 8 * bubble;
    ctx.globalAlpha = was * 0.9; ctx.fillStyle = 'rgba(244,244,246,0.7)'; ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x + d * (5 + r), y - 5 - r * 0.6, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.globalAlpha = was;
}
/** the near rim of its hollow, in front of it: it lies IN the floor */
export function drawRim(ctx: CanvasRenderingContext2D, x: number, floor: number, half: number) {
  if (stoneHollow(ctx, x, floor, half, true)) return;
  ctx.fillStyle = EDGE; ctx.beginPath(); ctx.moveTo(x - half - 26, floor + 7); ctx.lineTo(x - half - 3, floor + 7); ctx.quadraticCurveTo(x, floor + 25, x + half + 3, floor + 7); ctx.lineTo(x + half + 26, floor + 7); ctx.lineTo(x + half + 26, floor + 40); ctx.lineTo(x - half - 26, floor + 40); ctx.closePath(); ctx.fill();
}

/** puffs behind his feet as they slip, `u` 0..1 through a shove */
export function drawSlip(ctx: CanvasRenderingContext2D, x: number, floor: number, back: 1 | -1, u: number) {
  ctx.fillStyle = '#8e8e97';
  const was = ctx.globalAlpha;
  for (let i = 0; i < 3; i++) {
    ctx.globalAlpha = was * (1 - u);
    ctx.beginPath(); ctx.arc(x + back * (4 + (18 + 12 * i) * u), floor - 4 - (8 + 5 * i) * u, 4 + (4 + i) * u, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = was;
}

/** the little one's hollow: a dish carved round, worn smooth; and the wall that goes down */
export function drawHollow(ctx: CanvasRenderingContext2D, x: number, floor: number, half: number) {
  if (stoneHollow(ctx, x, floor, half)) return;
  ctx.fillStyle = EDGE; ctx.fillRect(x - half - 26, floor, 2 * half + 52, 40);
  ctx.fillStyle = TOP; ctx.fillRect(x - half - 26, floor, 26, 7); ctx.fillRect(x + half, floor, 26, 7);
  ctx.fillStyle = '#d9d9de'; ctx.beginPath(); ctx.arc(x, floor + 12 - half, half + 3, 0.05, Math.PI - 0.05); ctx.closePath(); ctx.save(); ctx.clip(); ctx.fillRect(x - half - 4, floor - 1, 2 * half + 8, 16); ctx.restore();
}
/** shove and catch: a worn place in a flat floor, lighter, too shallow to hold anything */
export function drawWorn(ctx: CanvasRenderingContext2D, x: number, floor: number, w: number) {
  ctx.fillStyle = '#d3d3d8'; ctx.beginPath(); ctx.moveTo(x - w / 2, floor); ctx.quadraticCurveTo(x, floor + 22, x + w / 2, floor); ctx.fill();
  ctx.fillStyle = '#b4b4bc'; ctx.beginPath(); ctx.moveTo(x - w / 2 + 8, floor); ctx.quadraticCurveTo(x, floor + 10, x + w / 2 - 8, floor); ctx.fill();
}
/** a slope over the fine stair he walks on, and the earth under the thin end of the floor it goes down from (roller.ts HEAD) */
export function drawSlope(ctx: CanvasRenderingContext2D, q: { x0: number; x1: number; y0: number; y1: number }) {
  const foot = Math.max(q.y0, q.y1) + 900, down = q.y1 > q.y0;
  ctx.fillStyle = '#74747c'; ctx.beginPath(); ctx.moveTo(q.x0, q.y0); ctx.lineTo(q.x1, q.y1); ctx.lineTo(q.x1, foot); ctx.lineTo(q.x0, foot); ctx.closePath(); ctx.fill();
  ctx.fillRect(down ? q.x0 - HEAD - 1 : q.x1 - 1, Math.min(q.y0, q.y1) + 9, HEAD + 2, foot - Math.min(q.y0, q.y1) - 9);
  ctx.strokeStyle = '#8e8e97'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(q.x0, q.y0 + 4); ctx.lineTo(q.x1, q.y1 + 4); ctx.stroke();
}
/** a way up on to a ledge: a hanging vine with leaves, gray */
export function drawVine(ctx: CanvasRenderingContext2D, x: number, top: number, bottom: number) {
  ctx.strokeStyle = '#5f6b5c'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, top - 6);
  for (let y = top, k = 0; y < bottom; y += 30, k++) ctx.quadraticCurveTo(x + (k % 2 ? -7 : 7), y + 15, x, Math.min(bottom, y + 30));
  ctx.stroke(); ctx.fillStyle = '#7d8a79';
  for (let y = top + 14, k = 0; y < bottom - 8; y += 34, k++) { const d = k % 2 ? -1 : 1; ctx.beginPath(); ctx.ellipse(x + d * 10, y, 9, 4.5, d * 0.5, 0, Math.PI * 2); ctx.fill(); }
}
/** moss on a floor, x0 to x1: a soft dark strip with tufts standing up out of it */
export function drawMoss(ctx: CanvasRenderingContext2D, x0: number, x1: number, floor: number) {
  ctx.fillStyle = '#5f6b5c'; ctx.fillRect(x0, floor - 2, x1 - x0, 9);
  ctx.beginPath();
  for (let x = x0, k = 0; x < x1 - 4; x += 9, k++) { const h = 6 + ((k * 7) % 5); ctx.moveTo(x, floor); ctx.quadraticCurveTo(x + 2, floor - h, x + 4 + ((k * 3) % 4), floor - h); ctx.quadraticCurveTo(x + 7, floor - h * 0.5, x + 9, floor); }
  ctx.fill();
}
export function drawGate(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, foot: number) {
  if (foot - y < 2) return;
  if (stoneStander(ctx, x + w / 2, y, foot)) return;
  ctx.fillStyle = EDGE; ctx.fillRect(x, y, w, foot - y);
  ctx.fillStyle = '#74747c'; ctx.fillRect(x + 3, y + 3, w - 6, foot - y - 3);
}
