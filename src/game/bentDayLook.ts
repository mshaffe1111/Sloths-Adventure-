/**
 * bentDayLook — THE WHOLE DAY FROM UP HERE (ENG-STEPFOOT; pieces/bentTreePiece.ts, BentTreeRow.day): far below the last tree lie the places he came through, the nearest last,
 * along one pale road: the sticks he planted, the roof with his round holes, the wood that walks, the doorstep with its lamps, the black steps, the sleepers with the ears.
 * Gray shapes on gray, so far off that nobody takes them for a floor. Drawn about (0, 0), the last tree's foot; y runs down the mountain.
 */
import { bentPainted, paintDay } from './bentPaint.ts'; // (ART-W6)
const FAR = '#c3c3cb', DARK = '#acacb6', PALE = '#ececf0';
type C = CanvasRenderingContext2D;
const oval = (c: C, x: number, y: number, a: number, b: number, r = 0) => { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); };
const line = (c: C, w: number, ...p: number[]) => { c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.stroke(); };
const land = (c: C, w: number) => { c.fillStyle = FAR; oval(c, 0, 16, w, 24); };

const sleepers = (c: C, t: number) => {
  land(c, 170);
  for (const [x, s] of [[-92, 1], [4, 1.25], [100, 0.8]] as const) { const b = 1 + 0.05 * Math.sin(t * 1.5 + x); c.fillStyle = DARK; oval(c, x, 0, 44 * s, 23 * s * b); oval(c, x + 36 * s, -5 * s, 18 * s, 15 * s); oval(c, x + 26 * s, -22 * s, 6 * s, 9 * s, -0.4); oval(c, x + 44 * s, -22 * s, 6 * s, 9 * s, 0.4); }
};
const steps = (c: C) => { land(c, 150); c.fillStyle = '#6e6e79'; for (let i = 0; i < 7; i++) c.fillRect(-120 + i * 32, 6 - i * 17, 32, 14 + i * 17); c.fillStyle = DARK; oval(c, 124, -112, 19, 19); };
const doorstep = (c: C) => {
  land(c, 170); c.fillStyle = c.strokeStyle = DARK; c.fillRect(40, -120, 96, 132); c.fillStyle = '#8f8f9b'; c.beginPath(); c.arc(88, -62, 30, Math.PI, 0); c.lineTo(118, 10); c.lineTo(58, 10); c.fill();
  for (const x of [-140, -84, -28]) { line(c, 6, x, 10, x, -62); c.fillStyle = '#ffffff'; oval(c, x, -72, 13, 13); }
};
const wood = (c: C, t: number) => { land(c, 170); c.strokeStyle = DARK; c.lineCap = 'round'; for (const [x, s] of [[-80, 1], [70, 0.8]] as const) { const w = Math.sin(t * 2 + x) * 5; line(c, 13, x - 60 * s, -64 * s, x + 64 * s, -78 * s); for (const k of [-44, 0, 44]) line(c, 6, x + k * s, -70 * s, x + (k + 20) * s + w, -34 * s, x + (k + 8) * s - w, 10); line(c, 4, x + 64 * s, -78 * s, x + 88 * s, -104 * s); } };
const roof = (c: C, t: number) => {
  c.fillStyle = DARK; for (let i = 0; i < 3; i++) c.fillRect(-140, -84 + i * 40, 280, 13);
  c.fillStyle = '#d9d9de'; for (const [x, i] of [[-70, 0], [-70, 1], [52, 1], [52, 2]] as const) c.fillRect(x - 21, -85 + i * 40, 42, 15);
  c.strokeStyle = PALE; c.lineWidth = 9; for (const k of [0, 1]) { const u = (t * 0.16 + k * 0.5) % 1; c.globalAlpha = 0.9 * (1 - u); c.beginPath(); c.arc(-70 + u * 26, -106 - u * 76, 15 + u * 13, 0, 7); c.stroke(); } c.globalAlpha = 1;
};
const sticks = (c: C) => { land(c, 180); c.strokeStyle = c.fillStyle = DARK; for (const [x, h] of [[-136, 54], [-82, 62], [-26, 58], [34, 70], [96, 60]] as const) { line(c, 7, x, 10, x, -h); for (const d of [-1, 0, 1]) oval(c, x + d * 17, -h - 7 + Math.abs(d) * 7, 15, 7, d * 0.5); } };

/** the places, the last first: where each lies from the tree, and how large. A phone held upright sees them down the mountain, one held sideways away to the left */
type Place = readonly [x: number, y: number, s: number, draw: (c: C, t: number) => void];
const DOWN: readonly Place[] = [[-215, 420, 1.0, sleepers], [70, 610, 0.95, steps], [-205, 800, 0.95, doorstep], [215, 850, 0.9, wood], [-190, 1050, 0.85, roof], [175, 1160, 0.8, sticks]];
const ALONG: readonly Place[] = [[-330, 250, 1.15, sleepers], [-640, 130, 1.1, steps], [-930, 300, 1.1, doorstep], [-1230, 170, 1.0, wood], [-1500, 330, 0.95, roof], [-1770, 200, 0.9, sticks]];
/** the picture that holds them all, about the tree's foot */
export const dayBox = (tall: boolean) => (tall ? { x0: -370, x1: 370, y0: -270, y1: 1240 } : { x0: -1900, x1: 190, y0: -290, y1: 370 });
export function drawDay(c: C, t: number, a: number, tall: boolean): void {
  const at = tall ? DOWN : ALONG;
  if (bentPainted()) { c.save(); paintDay(c, t, a, at.map(([x, y, s], i) => (tall ? [x * 0.86, y + 20 + i * 14, s * 1.02] as [number, number, number] : [x - 40, y + (i % 2 ? 0 : 20), s * 1.12] as [number, number, number]))); c.restore(); return; }
  c.save(); c.globalAlpha = a;
  c.strokeStyle = PALE; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(at[0][0], at[0][1] + 24);
  at.forEach(([x, y], i) => { if (!i) return; const [px, py] = at[i - 1]; if (tall) c.bezierCurveTo(px, py + 110, x, y - 80, x, y + 24); else c.bezierCurveTo(px - 150, py + 40, x + 150, y + 40, x, y + 24); }); c.stroke();
  for (const [x, y, s, draw] of at) { c.save(); c.translate(x, y); c.scale(s, s); draw(c, t); c.restore(); c.globalAlpha = a; }
  c.restore();
}
