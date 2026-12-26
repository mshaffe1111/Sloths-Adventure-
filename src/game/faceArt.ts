/**
 * faceArt — the look of a stone with a face (faceStone.ts): its paint is askStone.ts's; code-drawn and gray, the toy's look, only till the picture is in. The face is on the
 * FRONT of the stone, under his feet, never on top. A shut eye is a line; an open one is a round hole with light in it: told apart by
 * shape, in gray, with the sound off. Flat fills only, nothing allocated a frame.
 */
import { askGate, askLine, askPuff, askStone, loadAsks } from './askStone.ts';
import { FACE, type FaceLook } from './faceStone.ts';

const INK = '#26262b', EDGE = '#5b5b63', BODY = '#9a9aa2', TOP = '#c9c9cf', RAISED = '#b4b4bc', LIGHT = '#fffbe8';
/** the face's parts from the block's top middle (px): its eyes (their middle, their radius: an open eye is 2r wide), brow, cheeks, mouth */
export const FACE_PARTS = { eyeX: 27, eyeY: 43, eyeR: 16, browY: 17, cheekX: 38, cheekY: 67, mouthY: 75 } as const;

function eye(ctx: CanvasRenderingContext2D, x: number, y: number, open: number, start: number, gx: number, gy: number) {
  const r = FACE_PARTS.eyeR + 3 * start;
  if (open <= 0.02) {
    // (shut: a line)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - r, y);
    ctx.quadraticCurveTo(x, y + 6, x + r, y);
    ctx.stroke();
    return;
  }
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = LIGHT;
  ctx.beginPath();
  ctx.arc(x, y, r - 4, 0, Math.PI * 2);
  ctx.fill();
  // (the pupil: it looks AT him)
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(x + gx * 6, y + gy * 6, 5, 0, Math.PI * 2);
  ctx.fill();
  if (open < 0.98) {
    // (the lids: a stone lid down from the brow and a smaller one up from the cheek)
    const gap = 2 * r * open, over = (2 * r - gap) * 0.65, under = 2 * r - gap - over;
    ctx.fillStyle = RAISED;
    ctx.fillRect(x - r - 1, y - r - 1, 2 * r + 2, over + 1);
    ctx.fillRect(x - r - 1, y + r - under, 2 * r + 2, under + 1);
    ctx.fillStyle = INK;
    ctx.fillRect(x - r - 1, y - r + over - 2, 2 * r + 2, 3);
  }
}

/** a stone with a face: its top's left at (x, y), `w` wide, its pillar drawn down to `foot` (the floor it stands out of, or its own foot);
 *  `at`: what its eyes look at (him, or for a peek the stone he should ask) */
export function drawFaceStone(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, foot: number, look: FaceLook, at: { x: number; y: number }) {
  const h = Math.max(FACE.h, foot - y), mid = x + w / 2, P = FACE_PARTS, s = look.swell;
  const ax = at.x - mid, ay = at.y - (y + P.eyeY), far = Math.max(1, Math.hypot(ax, ay)), gx = ax / far, gy = ay / far;
  if (askStone(ctx, x, y, w, h, look, gx, gy)) return;
  ctx.fillStyle = EDGE;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = BODY;
  ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
  ctx.fillStyle = TOP;
  ctx.fillRect(x, y, w, 7);
  // (the pillar's courses under the face)
  ctx.fillStyle = EDGE;
  for (let cy = y + FACE.h; cy < y + h - 8; cy += 46) ctx.fillRect(x + 3, cy, w - 6, 3);
  // cheeks and brow swell as it breathes in
  ctx.fillStyle = RAISED;
  for (const d of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(mid + d * (Math.min(P.cheekX, w / 2 - 18) + 2 * s), y + P.cheekY, 11 + 5 * s, 8 + 5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const by = y + P.browY - 3 * s - 5 * look.start + 7 * look.strain, bh = 9 + 4 * s;
  ctx.fillStyle = EDGE;
  ctx.fillRect(mid - 48, by + bh - 1, 92, 3);
  ctx.fillStyle = TOP;
  ctx.fillRect(mid - 46 - 2 * s, by, 92 + 4 * s, bh);
  // the nose
  ctx.fillStyle = RAISED;
  ctx.beginPath();
  ctx.moveTo(mid - 5, y + 34);
  ctx.lineTo(mid + 5, y + 34);
  ctx.lineTo(mid + 10, y + 64);
  ctx.lineTo(mid - 10, y + 64);
  ctx.fill();
  eye(ctx, mid - P.eyeX, y + P.eyeY, look.open, look.start, gx, gy);
  eye(ctx, mid + P.eyeX, y + P.eyeY, look.open, look.start, gx, gy);
  // the mouth: a line at rest, a small round one as it breathes in, tight as it strains
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.ellipse(mid, y + P.mouthY, 15 - 7 * s, 2 + 4.5 * s, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** a gate with a face on its foot: it hangs from `top` (what is over it) down to `foot`; `sags`: seconds it has been coming down, it shivers */
export function drawGate(ctx: CanvasRenderingContext2D, x: number, top: number, w: number, foot: number, look: FaceLook, at: { x: number; y: number }, sags: number) {
  const h = foot - top, dx = sags > 0 ? Math.sin(sags * 60) * 1.2 : 0, mid = x + w / 2 + dx, ey = foot - 15;
  if (h <= 0 || askGate(ctx, x + dx, top, w, foot, look, at)) return;
  ctx.fillStyle = EDGE; ctx.fillRect(x + dx, top, w, h);
  ctx.fillStyle = BODY; ctx.fillRect(x + dx + 3, top, w - 6, h - 3);
  ctx.fillStyle = EDGE;
  for (let y = foot - 34; y > top + 4; y -= 46) ctx.fillRect(x + dx + 3, y, w - 6, 3);
  // (its brow, and two small eyes: shut they are lines, open they are round and look at him)
  ctx.fillStyle = TOP; ctx.fillRect(x + dx + 2, ey - 13 - 3 * look.swell - 3 * look.start + 3 * look.strain, w - 4, 4);
  const ax = at.x - mid, ay = at.y - ey, far = Math.max(1, Math.hypot(ax, ay));
  for (const d of [-1, 1]) {
    const ex = mid + d * (w / 4 - 0.5), r = 6 + look.start;
    if (look.open <= 0.02) { ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(ex - 5, ey); ctx.quadraticCurveTo(ex, ey + 3, ex + 5, ey); ctx.stroke(); continue; }
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ex, ey, r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = LIGHT; ctx.beginPath(); ctx.arc(ex, ey, r - 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(ex + (ax / far) * 2.2, ey + (ay / far) * 2.2, 2.2, 0, Math.PI * 2); ctx.fill();
    if (look.open < 0.98) { const lid = 2 * r * (1 - look.open); ctx.fillStyle = RAISED; ctx.fillRect(ex - r - 0.5, ey - r - 0.5, 2 * r + 1, lid); ctx.fillStyle = INK; ctx.fillRect(ex - r - 0.5, ey - r + lid - 1.5, 2 * r + 1, 2); }
  }
}

const LINE_W = 7;
/** the carved groove between two stones, and the light that has run `light` of the way along it */
export function drawGroove(ctx: CanvasRenderingContext2D, pts: ReadonlyArray<{ x: number; y: number }>, light: number) {
  if (pts.length < 2 || askLine(ctx, pts, light)) return;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.lineWidth = LINE_W + 4;
  trace(ctx, pts, 1);
  ctx.strokeStyle = EDGE;
  ctx.lineWidth = LINE_W;
  trace(ctx, pts, 1);
  if (light <= 0) return;
  ctx.strokeStyle = LIGHT;
  ctx.lineWidth = LINE_W - 1;
  const end = trace(ctx, pts, light);
  if (light < 1) head(ctx, end.x, end.y, 9);
}
/** the light a rising stone pushes ahead of itself, from its head at `y` down to the stone's top */
export function drawShine(ctx: CanvasRenderingContext2D, x: number, w: number, y: number, foot: number) {
  ctx.fillStyle = LIGHT;
  ctx.globalAlpha = 0.45;
  ctx.fillRect(x, y, w, foot - y);
  ctx.globalAlpha = 1;
  ctx.fillRect(x, y, w, Math.min(7, foot - y));
}
/** and up the two walls of its hole, further than it stands itself: streaks that run up them, so who falls past them sees that something is on its way */
export function drawWallShine(ctx: CanvasRenderingContext2D, x: number, w: number, wide: number, y: number, foot: number, u: number, t: number) {
  if (foot <= y) return;
  ctx.fillStyle = LIGHT;
  for (const x0 of [x - wide, x + w]) {
    ctx.globalAlpha = u * 0.55;
    ctx.fillRect(x0, y, wide, foot - y);
    ctx.globalAlpha = u;
    for (let k = foot - ((t * 520) % 90); k > y; k -= 90) ctx.fillRect(x0, Math.max(y, k - 34), wide, Math.min(34, k - y));
  }
  ctx.globalAlpha = 1;
}
/** the groove round a stone that answers by itself: the light runs up both sides of its face from the foot and meets over the brow */
export function drawOwnGroove(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, light: number) {
  const m = 8, mid = x + w / 2, top = y + 13, foot = y + FACE.h - 5;
  for (const d of [-1, 1]) {
    const side = mid + d * (w / 2 - m);
    OWN[0].x = mid; OWN[0].y = foot; OWN[1].x = side; OWN[1].y = foot; OWN[2].x = side; OWN[2].y = top; OWN[3].x = mid; OWN[3].y = top;
    // (its stone has no ruled line round its face: only the light is drawn)
    if (!loadAsks()) { ctx.strokeStyle = INK; ctx.lineWidth = 5; trace(ctx, OWN, 1); }
    if (light <= 0) continue;
    ctx.strokeStyle = LIGHT;
    ctx.lineWidth = 5;
    const end = trace(ctx, OWN, light);
    if (light < 1) head(ctx, end.x, end.y, 6);
  }
}
const OWN = [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }];
const END = { x: 0, y: 0 };
function head(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.fillStyle = LIGHT;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}
/** stroke the first `part` (0..1) of a line of points; where it ends */
function trace(ctx: CanvasRenderingContext2D, pts: ReadonlyArray<{ x: number; y: number }>, part: number): { x: number; y: number } {
  let all = 0;
  for (let i = 1; i < pts.length; i++) all += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  let left = all * part;
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  END.x = pts[0].x; END.y = pts[0].y;
  for (let i = 1; i < pts.length && left > 0; i++) {
    const a = pts[i - 1], b = pts[i], d = Math.hypot(b.x - a.x, b.y - a.y), u = d > 0 ? Math.min(1, left / d) : 1;
    END.x = a.x + (b.x - a.x) * u; END.y = a.y + (b.y - a.y) * u;
    ctx.lineTo(END.x, END.y);
    left -= d;
  }
  ctx.stroke();
  return END;
}

/** dust at the foot of a stone that moves: a few gray puffs out of the ground on both sides, by its own time `t` */
export function drawDust(ctx: CanvasRenderingContext2D, x: number, w: number, floor: number, t: number) {
  ctx.fillStyle = '#b0b0b8';
  const was = ctx.globalAlpha;
  for (let i = 0; i < 8; i++) {
    const u = (t * 1.6 + i * 0.37) % 1, d = i % 2 ? 1 : -1;
    ctx.globalAlpha = was * 0.75 * (1 - u);
    if (askPuff(ctx, x + w / 2 + d * (w / 2 + 2 + 22 * u + (i % 3) * 4), floor - 4 - 20 * u, 6 + 9 * u)) continue;
    ctx.beginPath();
    ctx.arc(x + w / 2 + d * (w / 2 + 2 + 22 * u + (i % 3) * 4), floor - 4 - 20 * u, 5 + 8 * u, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = was;
}
