/**
 * bentSleepers — THE HUNTERS OF 9-6, STILL ASLEEP (ENG-STEPFOOT; pieces/bentTreePiece.ts): too hot to hunt, they lie at the mountain's foot, and whoever lies is a step. And one has gone to sleep on
 * a tree's tip and holds it down. Never beaten, never woken: a sigh, and it turns over. Gray only so far.
 */
import { bentPainted, paintSleeper } from './bentPaint.ts'; // (ART-W6)
type C = CanvasRenderingContext2D;
/** one lying on its side, its back up: from `x0` to `x1`, `h` high over `y`; `t`: its own slow breath; `press` 0..1: he stands on it */
export function drawSleeper(c: C, x0: number, x1: number, y: number, h: number, t: number, press = 0): void {
  if (bentPainted()) { paintSleeper(c, x0, x1, y, h, t, press); return; }
  // (the block he stands on is as wide and as high as this: the back never sinks under it)
  const w = x1 - x0, H = h * (1.03 + 0.03 * Math.sin(t * 1.4 + x0)), R = Math.min(20, h * 0.25);
  c.save(); c.translate(x0, y); c.fillStyle = '#9d9da8'; c.strokeStyle = '#7f7f8b'; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-3, 0); c.lineTo(-5, -H + R); c.quadraticCurveTo(-5, -H, R - 5, -H - 1); c.quadraticCurveTo(w * 0.5, -H - 5, w + 5 - R, -H - 1); c.quadraticCurveTo(w + 5, -H, w + 5, -H + R); c.lineTo(w + 3, 0); c.closePath(); c.fill();
  // (the haunch, and a paw out in front)
  c.lineWidth = 3.5; c.beginPath(); c.arc(w * 0.2, 0, Math.min(h * 0.62, w * 0.2), -Math.PI, -0.25); c.stroke();
  c.beginPath(); c.ellipse(w * 0.2 + Math.min(h * 0.62, w * 0.2), -6, 16, 7, 0, 0, 7); c.fill(); c.stroke();
  // (its head on its paws, at the right; ears; a shut eye; the tail)
  c.fillStyle = '#a9a9b4'; const r = Math.min(34, h * 0.42), hx = w - r * 0.4, hy = -r * 0.95 + 4 * press;
  c.beginPath(); c.ellipse(hx, hy, r * 1.15, r, 0, 0, 7); c.fill(); for (const d of [-0.55, 0.35]) { c.beginPath(); c.ellipse(hx + d * r, hy - r * 0.92, r * 0.3, r * 0.42, d * 0.5, 0, 7); c.fill(); }
  c.lineWidth = 3.5; c.beginPath(); c.arc(hx + r * 0.35, hy - r * 0.05, r * 0.26, 0.3, 2.8); c.stroke();
  c.lineWidth = Math.max(8, h * 0.11); c.strokeStyle = '#9d9da8'; c.beginPath(); c.moveTo(12, -8); c.quadraticCurveTo(-40, -4, -46, -30 - 6 * Math.sin(t * 0.9)); c.stroke();
  c.restore();
}
