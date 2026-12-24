/**
 * stoneArmsArt — THE ARMS (stoneArms.ts) in gray: somebody huge, sitting bowed, its hands on the floor. The body is a statue behind him, its face in shadow; it looks at nobody. Only
 * one thing moves: the open hand, which turns up at the wrist and folds over the little stone, evenly. Flat fills, nothing made a frame. Its paint comes later: the body, the
 * right hand, the left one open, half way, closed.
 */
import { ARMS, type ArmsRow, type ArmsRun } from './stoneArms.ts';

const INK = '#55555d', STONE = '#8f8f97', DEEP = '#7b7b84', SHADE = '#5f5f68', HAND = '#a3a3ab';
function round(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
/** the body, behind everything */
export function drawArmsBody(ctx: CanvasRenderingContext2D, a: ArmsRow, t: number, o: ArmsRun) {
  const x = a.x, f = a.floor;
  ctx.lineWidth = 3; ctx.strokeStyle = INK;
  ctx.fillStyle = DEEP; round(ctx, x - 60, f - 300, 270, 302, 64); ctx.fill(); ctx.stroke();
  // (the bowed head, its face in shadow)
  ctx.fillStyle = STONE; round(ctx, x - 50, f - 372, 140, 108, 44); ctx.fill(); ctx.stroke();
  ctx.fillStyle = SHADE; round(ctx, x - 46, f - 322, 104, 48, 20); ctx.fill();
  // (the left arm: down its side to the wrist by the hollow; the hand itself is drawn in front, drawLeftHand)
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [w, c] of [[42, INK], [36, STONE]] as const) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x - 30, f - 232); ctx.lineTo(x - 66, f - 96); ctx.lineTo(x - 52, f - 30); ctx.stroke(); }
  // (the right arm: down from the shoulder, and in along the floor to its hand)
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [w, c] of [[46, INK], [40, STONE]] as const) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x + 150, f - 236); ctx.lineTo(x + 116, f - 64); ctx.lineTo(x + 62, f - 30); ctx.stroke(); }
  // (a little dust off its shoulder while the other hand moves)
  if (o.lift > 0 && (o.lift < 1 || o.shut < 0.8)) {
    ctx.fillStyle = '#c4c4cb'; const was = ctx.globalAlpha;
    for (let i = 0; i < 7; i++) { const u = (t * 0.55 + i * 0.37) % 1; ctx.globalAlpha = was * 0.7 * (1 - u); ctx.fillRect(x - 44 + ((i * 53) % 190), f - 270 + ((i * 29) % 60) + 150 * u * u, 3, 3); }
    ctx.globalAlpha = was;
  }
  // the hollow, worn smooth
  ctx.fillStyle = '#c9c9d0'; ctx.beginPath(); ctx.moveTo(x - 45, f); ctx.quadraticCurveTo(x, f + 24, x + 45, f); ctx.closePath(); ctx.fill();
}
/** the hand it stops against, beside the stone */
export function drawRightHand(ctx: CanvasRenderingContext2D, a: ArmsRow) {
  const { x0, x1, h } = ARMS.right, x = a.x + x0, y = a.floor - h;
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
/** in front of the stone and of him: the one thing here that moves */
export function drawLeftHand(ctx: CanvasRenderingContext2D, a: ArmsRow, u: number) {
  // (flat on the floor it is seen from its edge; it turns its broad side as it comes up)
  const { wrist, knuckle, tip } = leftHand(u), x = a.x, f = a.floor, thick = 14 + 13 * Math.min(1, u * 2.5);
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const [w, c] of [[thick, INK], [thick - 5, HAND]] as const) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x + wrist[0], f + wrist[1]); ctx.lineTo(x + knuckle[0], f + knuckle[1]); ctx.lineTo(x + tip[0], f + tip[1]); ctx.stroke(); }
  // (three lines between its fingers, as on the other one)
  const w = thick - 9, dx = (tip[0] - knuckle[0]) / 47, dy = (tip[1] - knuckle[1]) / 47;
  if (w > 9) { ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.beginPath(); for (const k of [-0.27, 0.27]) { const ox = x + knuckle[0] - dy * w * k, oy = f + knuckle[1] + dx * w * k; ctx.moveTo(ox + dx * 20, oy + dy * 20); ctx.lineTo(ox + dx * 50, oy + dy * 50); } ctx.stroke(); }
}
let creeper: HTMLCanvasElement | null = null;
/** the curtain of creeper: one flat dark leaf shape, its foot a fringe of hanging ends, none lower than ARMS.veil.up. Behind him, before the body. Made once and kept */
export function drawCurtain(ctx: CanvasRenderingContext2D, a: ArmsRow, k: number) {
  if (k <= 0) return;
  const { x0, x1, up } = ARMS.veil, w = x1 - x0, FRINGE = 150;
  if (!creeper) {
    creeper = document.createElement('canvas'); creeper.width = w * 2; creeper.height = FRINGE * 2;
    const g = creeper.getContext('2d'); if (!g) return;
    g.scale(2, 2); g.lineCap = 'round'; g.fillStyle = '#4b564e'; g.fillRect(0, 0, w, FRINGE - 62);
    // (a few lighter ones hang before it, from halfway down)
    for (const [shade, off, from] of [['#4b564e', 0, 12], ['#59655b', 9, FRINGE - 84]] as const) for (let i = 0; i * 17 + off < w; i++) {
      // (each strand its own length: the ends make the fringe)
      const x = i * 17 + off + 4, end = FRINGE - 6 - ((i * 37 + off * 5) % 58);
      g.strokeStyle = shade; g.fillStyle = shade; g.lineWidth = 9; g.beginPath(); g.moveTo(x, from - 6 + ((i * 23) % 19)); g.quadraticCurveTo(x + (i % 2 ? 5 : -5), end * 0.6, x, end - 5); g.stroke();
      for (let y = from + ((i * 23) % 19); y < end; y += 15) for (const d of [-1, 1]) { g.beginPath(); g.ellipse(x + d * 8, y + (d > 0 ? 6 : 0), 9, 5, d * 0.7, 0, Math.PI * 2); g.fill(); }
    }
  }
  const was = ctx.globalAlpha, foot = a.floor - up;
  ctx.globalAlpha = was * k; ctx.fillStyle = '#4b564e'; ctx.fillRect(a.x + x0, foot - 1300, w, 1300 - FRINGE); ctx.drawImage(creeper, a.x + x0, foot - FRINGE, w, FRINGE); ctx.globalAlpha = was;
}
