/**
 * stoneArmsArt — THE ARMS (stoneArms.ts) in gray: somebody huge, sitting bowed, its hands on the floor. The body is a statue behind him, its face in shadow; it looks at nobody. Only
 * one thing moves: the open hand, which turns up at the wrist and folds over the little stone, evenly. (And if he comes with nobody: it points back up the way, and there are eyes in that shadow.) Flat fills, nothing made a frame. Its paint comes later: the body, the
 * right hand, the left one open, half way, closed.
 */
import { stoneArm, stoneCreeper, stoneFist, stoneGiant, stoneHollow, stoneLies, stonePalm, stonePoints } from './heavyStone.ts';
import { ARMS, type ArmsRow, type ArmsRun } from './stoneArms.ts';

const INK = '#55555d', STONE = '#8f8f97', DEEP = '#7b7b84', SHADE = '#5f5f68', HAND = '#a3a3ab';
function round(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
/** the body, behind everything: there as much as the curtain before it is gone */
export function drawArmsBody(ctx: CanvasRenderingContext2D, a: ArmsRow, t: number, o: ArmsRun, him: { x: number; y: number }) {
  const x = a.x, f = a.floor, all = ctx.globalAlpha;
  // the hollow, worn smooth
  if (!stoneHollow(ctx, x, f, 26)) { ctx.fillStyle = '#c9c9d0'; ctx.beginPath(); ctx.moveTo(x - 45, f); ctx.quadraticCurveTo(x, f + 24, x + 45, f); ctx.closePath(); ctx.fill(); }
  if (o.veil >= 1) return;
  ctx.globalAlpha = all * (1 - o.veil);
  // (where its eyes are: up the way he came down, or at him)
  const g = gaze(o), up = -g > 0 ? -g : 0, d = Math.max(-1, Math.min(1, (him.x - x) / 120)), dx = g < 0 ? g * 6 : d * 6 * g, dy = g < 0 ? -2 * up : 4 * g, hand = pointing(o).wrist;
  const arm = [[x - 30, f - 232], [x - 66 - 10 * o.point, f - 96 - 34 * o.point], [x + (o.point ? hand[0] + 6 : -52), f + (o.point ? hand[1] : -30)]] as const;
  // (carved, his wrist comes down on to the hand that lies there)
  if (stoneGiant(ctx, x, f, o.point, [dx, dy])) stoneArm(ctx, arm[0], arm[1], o.point ? arm[2] : [x - 47, f - 13]);
  else {
  ctx.lineWidth = 3; ctx.strokeStyle = INK;
  ctx.fillStyle = DEEP; round(ctx, x - 60, f - 300, 270, 302, 64); ctx.fill(); ctx.stroke();
  // (the bowed head, its face in shadow)
  ctx.fillStyle = STONE; round(ctx, x - 50, f - 372, 140, 108, 44); ctx.fill(); ctx.stroke();
  ctx.fillStyle = SHADE; round(ctx, x - 46, f - 322, 104, 48, 20); ctx.fill();
  // (its eyes, only while it points: up the way he came down, and at him)
  if (o.point > 0) {
    for (const ex of [x - 18, x + 32]) {
      ctx.fillStyle = '#ece8d6'; ctx.beginPath(); ctx.ellipse(ex, f - 299, 13, 10 * o.point, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(ex + dx, f - 299 + dy * o.point, 5, 5.5 * o.point, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  // (the left arm: down its side to the wrist by the hollow; the hand itself is drawn in front, drawLeftHand)
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [w, c] of [[42, INK], [36, STONE]] as const) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); for (const q of arm) ctx.lineTo(q[0], q[1]); ctx.stroke(); }
  // (the right arm: down from the shoulder, and in along the floor to its hand)
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [w, c] of [[46, INK], [40, STONE]] as const) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x + 150, f - 236); ctx.lineTo(x + 116, f - 64); ctx.lineTo(x + 62, f - 30); ctx.stroke(); }
  }
  // (a little dust off its shoulder while the other hand moves)
  if (o.lift > 0 && (o.lift < 1 || o.shut < 0.8)) {
    ctx.fillStyle = '#cfc6ae'; const was = ctx.globalAlpha;
    for (let i = 0; i < 7; i++) { const u = (t * 0.55 + i * 0.37) % 1; ctx.globalAlpha = was * 0.7 * (1 - u); ctx.fillRect(x - 44 + ((i * 53) % 190), f - 270 + ((i * 29) % 60) + 150 * u * u, 3, 3); }
    ctx.globalAlpha = was;
  }
  ctx.globalAlpha = all;
}
/** the hand it stops against, beside the stone */
export function drawRightHand(ctx: CanvasRenderingContext2D, a: ArmsRow) {
  const { x0, x1, h } = ARMS.right, x = a.x + x0, y = a.floor - h;
  if (stoneFist(ctx, x, y)) return;
  ctx.fillStyle = HAND; ctx.strokeStyle = INK; ctx.lineWidth = 3; round(ctx, x + 1.5, y + 1.5, x1 - x0 - 3, h - 2, 12); ctx.fill(); ctx.stroke();
  ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.beginPath(); for (const d of [18, 34, 50]) { ctx.moveTo(x + 3, y + d); ctx.lineTo(x + 15, y + d); } ctx.stroke();
}
/** the points of the left hand, `u` 0 open .. 1 closed over the stone: its wrist, its knuckles, its finger tips, from the hollow's middle, up is under 0 */
export function leftHand(u: number): { wrist: [number, number]; knuckle: [number, number]; tip: [number, number] } {
  // (the palm turns up at the wrist, a quarter; the fingers on from it, a half: over the top and down on to it)
  const palm = Math.PI * (1 - 0.5 * u), finger = Math.PI * (1 - u), wrist: [number, number] = [-43, -7 - 6 * u], P = 46, G = 47;
  const knuckle: [number, number] = [wrist[0] + P * Math.cos(palm), wrist[1] - P * Math.sin(palm)];
  return { wrist, knuckle, tip: [knuckle[0] + G * Math.cos(finger), knuckle[1] - G * Math.sin(finger)] };
}
/** where its eyes are as it points: -1 up the way, 1 at him, back and forth */
export function gaze(o: ArmsRun): number {
  const t = Math.max(0, o.ask - ARMS.asks) % (ARMS.there + ARMS.him), u = (s: number) => { const v = Math.max(0, Math.min(1, s / 0.18)); return v * v * (3 - 2 * v); };
  return o.ask < ARMS.asks ? -1 : t < ARMS.there ? (o.ask < ARMS.asks + ARMS.there ? -1 : 1 - 2 * u(t)) : -1 + 2 * u(t - ARMS.there);
}
/** the pointing hand's points, from the hollow's middle: flat on the floor at 0, lifted and out along the way at 1; the finger beckons twice each time it looks there */
export function pointing(o: ArmsRun): { wrist: [number, number]; knuckle: [number, number]; tip: [number, number] } {
  const u = o.point * o.point * (3 - 2 * o.point), t = Math.max(0, o.ask - ARMS.asks) % (ARMS.there + ARMS.him), beck = o.point === 1 && t < ARMS.there ? 0.22 * Math.sin((t / ARMS.there) * Math.PI * 4) * Math.sin((t / ARMS.there) * Math.PI) : 0;
  const palm = Math.PI - 0.32 * u, finger = Math.PI - (0.3 + beck) * u, wrist: [number, number] = [-43 - 27 * u, -7 - 71 * u], knuckle: [number, number] = [wrist[0] + 40 * Math.cos(palm), wrist[1] - 40 * Math.sin(palm)];
  return { wrist, knuckle, tip: [knuckle[0] + 50 * Math.cos(finger), knuckle[1] - 50 * Math.sin(finger)] };
}
/** it points: behind him, one finger out, the others folded under */
export function drawPointing(ctx: CanvasRenderingContext2D, a: ArmsRow, o: ArmsRun) {
  const { wrist, knuckle, tip } = pointing(o), x = a.x, f = a.floor, thick = 14 + 14 * o.point;
  if (stonePoints(ctx, [x + wrist[0], f + wrist[1]], [x + knuckle[0], f + knuckle[1]], [x + tip[0], f + tip[1]], o.point)) return;
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [grow, c] of [[5, INK], [0, HAND]] as const) {
    ctx.strokeStyle = c;
    ctx.lineWidth = 11 + grow; ctx.beginPath(); ctx.moveTo(x + knuckle[0], f + knuckle[1] - 4 * o.point); ctx.lineTo(x + tip[0], f + tip[1]); ctx.stroke();
    ctx.lineWidth = thick - 5 + grow; ctx.beginPath(); ctx.moveTo(x + wrist[0], f + wrist[1]); ctx.lineTo(x + knuckle[0], f + knuckle[1]); ctx.stroke();
    ctx.lineWidth = 12 * o.point + grow; ctx.beginPath(); ctx.moveTo(x + knuckle[0] - 4, f + knuckle[1] + 8 * o.point); ctx.lineTo(x + knuckle[0] + 14, f + knuckle[1] + 13 * o.point); ctx.stroke();
  }
}
/** in front of the stone and of him: the one thing here that moves */
export function drawLeftHand(ctx: CanvasRenderingContext2D, a: ArmsRow, u: number) {
  // (flat on the floor it is seen from its edge; it turns its broad side as it comes up)
  const { wrist, knuckle, tip } = leftHand(u), x = a.x, f = a.floor, thick = 14 + 13 * Math.min(1, u * 2.5);
  // (open on the floor it is a hand lying there; as it begins to turn, its broad side)
  if (u < 0.05 && stoneLies(ctx, x, f)) return;
  if (stonePalm(ctx, [x + wrist[0], f + wrist[1]], [x + knuckle[0], f + knuckle[1]], [x + tip[0], f + tip[1]], thick)) return;
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [w, c] of [[thick, INK], [thick - 5, HAND]] as const) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x + wrist[0], f + wrist[1]); ctx.lineTo(x + knuckle[0], f + knuckle[1]); ctx.lineTo(x + tip[0], f + tip[1]); ctx.stroke(); }
  // (three lines between its fingers, as on the other one)
  const w = thick - 9, dx = (tip[0] - knuckle[0]) / 47, dy = (tip[1] - knuckle[1]) / 47;
  if (w > 9) { ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.beginPath(); for (const k of [-0.27, 0.27]) { const ox = x + knuckle[0] - dy * w * k, oy = f + knuckle[1] + dx * w * k; ctx.moveTo(ox + dx * 20, oy + dy * 20); ctx.lineTo(ox + dx * 50, oy + dy * 50); } ctx.stroke(); }
}
let creeper: HTMLCanvasElement | null = null, edge: HTMLCanvasElement | null = null;
const LEAF = '#4b564e', PALE = '#59655b', TALL = 1300;
/** the curtain of creeper: one flat dark leaf shape, its foot a fringe of hanging ends, none lower than ARMS.veil.up; at either end it thins out to single strands, shorter and longer.
 *  Behind him, before the body. Made once and kept */
export function drawCurtain(ctx: CanvasRenderingContext2D, a: ArmsRow, k: number, view?: { x0: number; x1: number; y0: number; y1: number }) {
  if (k <= 0) return;
  const { x0, x1, up, side } = ARMS.veil, w = x1 - x0 - side * 2, FRINGE = 150, all = ctx.globalAlpha;
  ctx.globalAlpha = all * k;
  const done = stoneCreeper(ctx, a.x + x0 + side, a.x + x1 - side, a.floor - up, side, Math.max(a.floor - up - TALL, view ? view.y0 : -Infinity), view);
  ctx.globalAlpha = all; if (done) return;
  const strand = (g: CanvasRenderingContext2D, shade: string, x: number, from: number, end: number, lean: number, leaf = 1) => {
    g.strokeStyle = shade; g.fillStyle = shade; g.lineWidth = 9 * leaf; g.beginPath(); g.moveTo(x, from - 6); g.quadraticCurveTo(x + lean, from + (end - from) * 0.6, x, end - 5); g.stroke();
    for (let y = from; y < end; y += 15) for (const d of [-1, 1]) { g.beginPath(); g.ellipse(x + d * 8 * leaf, y + (d > 0 ? 6 : 0), 9 * leaf, 5, d * 0.7, 0, Math.PI * 2); g.fill(); }
  };
  if (!creeper || !edge) {
    const cut = (cw: number, ch: number, s: number) => { const c = document.createElement('canvas'); c.width = cw * s; c.height = ch * s; const g = c.getContext('2d'); if (g) { g.scale(s, s); g.lineCap = 'round'; } return { c, g }; };
    const mid = cut(w, FRINGE, 2), rim = cut(side + 12, TALL, 1.5); if (!mid.g || !rim.g) return;
    mid.g.fillStyle = LEAF; mid.g.fillRect(0, 0, w, FRINGE - 62);
    // (a few lighter ones hang before it, from halfway down; each strand its own length: the ends make the fringe)
    for (const [shade, off, from] of [[LEAF, 0, 12], [PALE, 9, FRINGE - 84]] as const) for (let i = 0; i * 17 + off < w; i++) strand(mid.g, shade, i * 17 + off + 4, from + ((i * 23) % 19), FRINGE - 6 - ((i * 37 + off * 5) % 58), i % 2 ? 5 : -5);
    // (the end of it, from the closed part outward: more light between them, and not one as long as the next)
    for (const [i, [x, short]] of ([[3, 22], [35, 118], [74, 44]] as const).entries()) strand(rim.g, i === 1 ? PALE : LEAF, x, 0, TALL - 6 - short, i % 2 ? 6 : -6, 0.75);
    creeper = mid.c; edge = rim.c;
  }
  const was = ctx.globalAlpha, foot = a.floor - up, left = a.x + x0 + side, right = a.x + x1 - side;
  ctx.globalAlpha = was * k; ctx.fillStyle = LEAF; ctx.fillRect(left, foot - TALL, w, TALL - FRINGE + 1); ctx.drawImage(creeper, left, foot - FRINGE, w, FRINGE);
  ctx.drawImage(edge, right - 1, foot - TALL, side + 12, TALL);
  ctx.save(); ctx.translate(left + 1, 0); ctx.scale(-1, 1); ctx.drawImage(edge, 0, foot - TALL, side + 12, TALL); ctx.restore();
  ctx.globalAlpha = was;
}
