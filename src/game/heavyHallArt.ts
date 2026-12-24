/** heavyHallArt — the look of heavyHall.ts: the cracked tile, the sand and its ramp, the plate with its dents, the door that is a face. Its paint is hallStone.ts's; code-drawn and gray only till the picture is in. */
import { hallCrumb, hallDoorway, hallGate, hallMote, hallPit, hallPlate, hallTile } from './hallStone.ts';
import { dentsOf, HEAVY, type HeavyHall, type Tile } from './heavyHall.ts';
import { drawPickup } from './pickupSprites.ts';
import { SENTRY } from './sentryMan.ts';

type G = CanvasRenderingContext2D;
const INK = '#26262b';
/** where its cracks run, as shares of its width and depth */
const CRACKS = [[[0.12, 0], [0.2, 0.5], [0.15, 1]], [[0.38, 0], [0.33, 0.45], [0.45, 0.6], [0.42, 1]], [[0.62, 0], [0.7, 0.4], [0.64, 1]], [[0.88, 0], [0.8, 0.55], [0.86, 1]], [[0.2, 0.5], [0.33, 0.45]], [[0.45, 0.6], [0.7, 0.4]]] as const;

export function drawTile(g: G, c: Tile, t: number): void {
  const w = c.x1 - c.x0, low = c.floor + HEAVY.deep, r = SENTRY.sand.ramp;
  const painted = hallPit(g, c.x0, c.floor, w);
  // the hole behind it, the sand, and its ramp up to the left
  if (!painted) {
  g.fillStyle = '#4a4a52'; g.fillRect(c.x0, c.floor + 2, w, HEAVY.deep);
  g.fillStyle = '#d6c79f'; g.beginPath(); g.moveTo(c.x0, c.floor + 3); g.quadraticCurveTo(c.x0 + r * 0.45, c.floor + 34, c.x0 + r, low - 4); g.lineTo(c.x1, low - 6); g.lineTo(c.x1, low + 8); g.lineTo(c.x0, low + 8); g.closePath(); g.fill();
  g.fillStyle = '#c2b186'; for (let i = 0; i < 7; i++) g.fillRect(c.x0 + 8 + ((i * 37) % (w - 16)), low - 1 + (i % 3) * 2, 6, 2);
  }
  if (c.gone) return;
  const u = Number.isNaN(c.t) ? 0 : Math.min(1, c.t / HEAVY.holds), dx = u ? Math.sin(t * 75) * 1.6 * u : 0, dy = 3 * u;
  g.save(); g.translate(c.x0 + dx, c.floor + dy);
  if (!hallTile(g, 0, 0, w, u, Math.round(c.x0 / 10))) {
  g.fillStyle = INK; g.fillRect(0, 0, w, HEAVY.thick); g.fillStyle = u ? '#c0a98a' : '#b4ab9c'; g.fillRect(2.5, 2.5, w - 5, HEAVY.thick - 5); g.fillStyle = 'rgba(255, 255, 255, 0.35)'; g.fillRect(2.5, 2.5, w - 5, 4);
  g.strokeStyle = INK; g.lineWidth = 2 + 3 * u; g.lineCap = 'round'; for (const L of CRACKS) { g.beginPath(); L.forEach(([a, b], i) => { if (i) g.lineTo(a * w, 2 + b * (HEAVY.thick - 4)); else g.moveTo(a * w, 2 + b * (HEAVY.thick - 4)); }); g.stroke(); }
  }
  if (u) { g.fillStyle = '#d6c79f'; for (let i = 0; i < 8; i++) { const k = (t * 2.2 + i * 0.13) % 1; g.globalAlpha = 1 - k; const sx = ((i * 53) % (w - 8)) + 4, sy = HEAVY.thick + k * 46; if (!hallCrumb(g, i % 4 === 0, sx, sy + 2, 0.8)) g.fillRect(sx, sy, 3, 5); } g.globalAlpha = 1; }
  g.restore();
}
/** behind everybody: the face in its wall, and the plate before it */
export function drawHallDoor(g: G, h: HeavyHall): void {
  const f = h.row.plate.floor, x = h.row.door, W = 176, H = 214, top = f - H;
  if (hallGate(g, x, f, h.wants, h.eyes, h.mouth)) return;
  g.fillStyle = '#85858e'; g.fillRect(x, f - 640, W + 24, 640); g.fillStyle = '#7a7a83'; for (let k = 0; k < 9; k++) g.fillRect(x, f - 640 + k * 48, W + 24, 2);
  g.fillStyle = INK; g.beginPath(); g.roundRect(x - 4, top - 4, W + 8, H + 4, [40, 40, 6, 6]); g.fill(); g.fillStyle = '#a2a2aa'; g.beginPath(); g.roundRect(x, top, W, H, [36, 36, 4, 4]); g.fill();
  g.fillStyle = '#8f8f98'; g.beginPath(); g.moveTo(x + W / 2 - 9, top + 62); g.lineTo(x + W / 2 + 9, top + 62); g.lineTo(x + W / 2 + 15, top + 92); g.lineTo(x + W / 2 - 15, top + 92); g.closePath(); g.fill();
  // (as many eyes as it wants friends: one in the middle; two; and a third, up on its brow)
  const at = h.wants === 1 ? [[x + W / 2, top + 44, 1.2]] : [[x + 48, top + 54, 1], [x + W - 48, top + 54, 1], [x + W / 2, top + 26, 0.72]].slice(0, h.wants);
  for (const [e, [ex, ey, k]] of at.entries()) {
    const o = h.eyes[e]; g.fillStyle = '#6f6f78'; g.fillRect(ex - 27 * k, ey - 27 * k, 54 * k, 9 * k);
    g.fillStyle = INK; g.beginPath(); g.ellipse(ex, ey, 25 * k, Math.max(3, 18 * o * k), 0, 0, 7); g.fill();
    if (o > 0.12) { g.fillStyle = '#fff4c9'; g.beginPath(); g.ellipse(ex, ey, 22 * k, 15 * o * k, 0, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.ellipse(ex - 7 * k, ey + 2, 6.5 * k, 8 * o * k, 0, 0, 7); g.fill(); }
  }
  // the mouth: shut, a line of teeth; open, the way out and its light
  const my = f - 104 * h.mouth - 6; g.fillStyle = INK; g.fillRect(x + 18, my - 4, W - 36, f - my + 4); if (h.mouth > 0.05) { g.fillStyle = '#fff4c9'; g.fillRect(x + 23, my, W - 46, f - my); }
  g.fillStyle = '#d2d2d8'; for (let k = 0; k < 6; k++) g.fillRect(x + 25 + k * 21.5, my, 18, h.mouth > 0.05 ? 9 : 5);
}
export function drawPlate(g: G, h: HeavyHall): void {
  const p = h.row.plate, w = p.x1 - p.x0, y = p.floor;
  if (hallPlate(g, p.x0, y, h.wants, !!h.count)) return;
  g.fillStyle = INK; g.fillRect(p.x0, y - 2, w, 12); g.fillStyle = h.count ? '#e6cf86' : '#c9c9d1'; g.fillRect(p.x0 + 3, y, w - 6, 7);
  // (the size of their feet)
  for (const d of dentsOf(h.wants)) { g.fillStyle = INK; g.beginPath(); g.ellipse(p.x0 + d - 8, y + 3.5, 7, 3, 0, 0, 7); g.ellipse(p.x0 + d + 9, y + 3.5, 7, 3, 0, 0, 7); g.fill(); }
}
/** one petal of Meeca's, coming down */
export function drawHallPetal(g: G, x: number, y: number, t: number): void {
  g.save(); g.translate(x, y); if (!hallMote(g, 0, 0, 5)) { g.fillStyle = 'rgba(255, 236, 170, 0.45)'; g.beginPath(); g.arc(0, 0, 19, 0, 7); g.fill(); } g.rotate(Math.sin(t * 5) * 0.5); if (drawPickup(g, 'petal', 30)) { g.restore(); return; } g.beginPath(); g.moveTo(0, 13); g.bezierCurveTo(-15, 4, -13, -13, -3, -13); g.quadraticCurveTo(0, -9, 3, -13); g.bezierCurveTo(13, -13, 15, 4, 0, 13); g.closePath();
  g.fillStyle = '#ef7fa6'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#7c2346'; g.stroke(); g.beginPath(); g.moveTo(0, 10); g.lineTo(0, -5); g.lineWidth = 1.3; g.strokeStyle = 'rgba(124, 35, 70, 0.6)'; g.stroke(); g.restore();
}
/** their own small doorway in the wall: a worn arch, dark inside; `x` its middle, `y` the floor. Too low for him: he is 84, it is 82 */
export function drawDoorway(g: G, x: number, y: number): void {
  if (hallDoorway(g, x, y)) return;
  const arch = (w: number, h: number) => { g.beginPath(); g.moveTo(x - w, y); g.lineTo(x - w, y - h + w * 0.8); g.quadraticCurveTo(x - w, y - h, x, y - h); g.quadraticCurveTo(x + w, y - h, x + w, y - h + w * 0.8); g.lineTo(x + w, y); g.closePath(); g.fill(); };
  g.fillStyle = INK; arch(39, 95); g.fillStyle = '#9a9aa3'; arch(36.5, 92); g.fillStyle = INK; arch(30, 82); g.fillStyle = '#34343b'; arch(25, 74);
  // (stones round it, and where many small feet have worn the sill)
  g.strokeStyle = INK; g.lineWidth = 2; for (const [a, b, c, d] of [[-37, -30, -30, -30], [-37, -56, -30, -55], [37, -24, 30, -24], [37, -50, 30, -50], [-17, -88, -13, -78], [16, -88, 12, -78]] as const) { g.beginPath(); g.moveTo(x + a, y + b); g.lineTo(x + c, y + d); g.stroke(); }
  g.fillStyle = '#c4c4cb'; g.beginPath(); g.ellipse(x, y + 1, 27, 4, 0, 0, 7); g.fill();
}
