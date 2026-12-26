/**
 * bentSleepers — THE HUNTERS OF 9-6, STILL ASLEEP (ENG-STEPFOOT; pieces/bentTreePiece.ts): too hot to hunt, they lie at the mountain's foot, and whoever lies is a step. And one has gone to sleep on
 * a tree's tip and holds it down. Never beaten, never woken: a sigh, and it turns over. Gray only so far.
 */
type C = CanvasRenderingContext2D;
/** one lying on its side, its back up: from `x0` to `x1`, `h` high over `y`; `t`: its own slow breath; `press` 0..1: he stands on it */
export function drawSleeper(c: C, x0: number, x1: number, y: number, h: number, t: number, press = 0): void {
  const w = x1 - x0, b = 1 + 0.035 * Math.sin(t * 1.4 + x0) - 0.09 * press, H = h * b;
  c.save(); c.translate(x0, y); c.fillStyle = '#9d9da8'; c.strokeStyle = '#7f7f8b'; c.lineCap = 'round';
  c.beginPath(); c.moveTo(6, 0); c.quadraticCurveTo(-4, -H * 0.95, w * 0.22, -H); c.lineTo(w * 0.72, -H); c.quadraticCurveTo(w * 1.0, -H * 0.9, w - 4, 0); c.closePath(); c.fill();
  // (its head on its paws, at the right; ears; a shut eye; the tail)
  c.fillStyle = '#a9a9b4'; const r = Math.min(34, h * 0.42), hx = w - r * 0.4, hy = -r * 0.95;
  c.beginPath(); c.ellipse(hx, hy, r * 1.15, r, 0, 0, 7); c.fill(); for (const d of [-0.55, 0.35]) { c.beginPath(); c.ellipse(hx + d * r, hy - r * 0.92, r * 0.3, r * 0.42, d * 0.5, 0, 7); c.fill(); }
  c.lineWidth = 3.5; c.beginPath(); c.arc(hx + r * 0.35, hy - r * 0.05, r * 0.26, 0.3, 2.8); c.stroke();
  c.lineWidth = Math.max(8, h * 0.11); c.strokeStyle = '#9d9da8'; c.beginPath(); c.moveTo(12, -8); c.quadraticCurveTo(-40, -4, -46, -30 - 6 * Math.sin(t * 0.9)); c.stroke();
  c.restore();
}
