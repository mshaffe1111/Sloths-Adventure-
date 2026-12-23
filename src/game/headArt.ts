/** headArt — the rolling stone head, gray and code-drawn (headRoll.ts): a round face that goes over and over, its eyes always the right way up in it (they are its own); beams, brittle walls, pots, a gong. */
import { HEAD } from './headRoll.ts';
type G = CanvasRenderingContext2D;
const INK = '#26262b', EDGE = '#5b5b63', BODY = '#a2a2aa', LIGHT = '#c9c9cf', DARK = '#83838c', EYE = '#fffbe8';

/** its middle at (x, y), turned `turn`; `open` 0..1 each eye (left, right); `look` where it looks (-1..1 across, in the world); `press` 0..1 how flat a landing has it; `oh`: its mouth */
export function drawHead(g: G, x: number, y: number, turn: number, open: readonly [number, number], look: number, lookY: number, press: number, oh: number) {
  const R = HEAD.r;
  g.save(); g.translate(x, y + R); g.scale(1 + 0.1 * press, 1 - 0.13 * press); g.translate(0, -R); g.rotate(turn);
  g.fillStyle = EDGE; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill();
  g.fillStyle = BODY; g.beginPath(); g.arc(0, 0, R - 4, 0, 7); g.fill();
  // its cap of carved hair, two courses, and an ear each side: what shows that it turns
  g.fillStyle = DARK; g.beginPath(); g.arc(0, 0, R - 4, Math.PI * 1.13, Math.PI * 1.87); g.closePath(); g.fill();
  g.strokeStyle = EDGE; g.lineWidth = 3; for (const k of [-0.62, -0.31, 0, 0.31, 0.62]) { g.beginPath(); g.moveTo(Math.sin(k) * (R - 5), -Math.cos(k) * (R - 5)); g.lineTo(Math.sin(k) * 34, -Math.cos(k) * 34); g.stroke(); }
  g.fillStyle = LIGHT; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * (R - 9), 6, 7, 14, 0, 0, 7); g.fill(); g.strokeStyle = EDGE; g.lineWidth = 2.5; g.stroke(); }
  // brow, nose, mouth
  g.fillStyle = LIGHT; g.beginPath(); g.roundRect(-38, -22 - 5 * oh, 76, 9, 4); g.fill();
  g.beginPath(); g.moveTo(-6, -12); g.lineTo(6, -12); g.lineTo(12, 18); g.lineTo(-12, 18); g.fill();
  g.fillStyle = INK; g.beginPath(); g.ellipse(0, 33, 17 - 7 * oh, 2.6 + 8 * oh, 0, 0, 7); g.fill();
  // the eyes: shut, a line; open, a round hole with light in it, and it looks the way he leans whichever way up it is
  const c = Math.cos(-turn), s = Math.sin(-turn), px = look * c - lookY * s, py = look * s + lookY * c;
  for (const [i, d] of [[0, -1], [1, 1]] as const) {
    const ex = d * 23, ey = 0, k = open[i];
    if (k < 0.06) { g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(ex - 12, ey); g.quadraticCurveTo(ex, ey + 7, ex + 12, ey); g.stroke(); continue; }
    g.fillStyle = INK; g.beginPath(); g.ellipse(ex, ey, 15, 15 * k, 0, 0, 7); g.fill();
    g.fillStyle = EYE; g.beginPath(); g.ellipse(ex, ey, 11.5, 11.5 * k, 0, 0, 7); g.fill();
    g.fillStyle = INK; g.beginPath(); g.ellipse(ex + px * 6, ey + py * 6 * k, 5.2, 5.2 * k, 0, 0, 7); g.fill();
  }
  g.restore();
}
/** a beam's end, sticking out of the wall behind: a round of wood and its shade along the floor's height; `low`: hopped over */
export function drawBeam(g: G, x: number, y0: number, y1: number, low: boolean) {
  g.fillStyle = INK; g.beginPath(); g.roundRect(x - 13, y0 - 3, 26, y1 - y0 + 6, 9); g.fill();
  g.fillStyle = low ? '#d08a3c' : '#b86a4a'; g.beginPath(); g.roundRect(x - 10, y0, 20, y1 - y0, 7); g.fill();
  g.fillStyle = 'rgba(255, 246, 220, 0.75)'; const m = (y0 + y1) / 2, d = low ? -1 : 1; g.beginPath(); g.moveTo(x, m + d * 11); g.lineTo(x - 6, m + d * 2); g.lineTo(x + 6, m + d * 2); g.fill();
}
export function drawCrumb(g: G, kind: 'wall' | 'pot', x: number, floor: number, high: number) {
  if (kind === 'pot') { g.fillStyle = INK; g.beginPath(); g.ellipse(x, floor - 17, 17, 18, 0, 0, 7); g.fill(); g.fillStyle = '#c98b5e'; g.beginPath(); g.ellipse(x, floor - 17, 14, 15, 0, 0, 7); g.fill(); g.fillStyle = INK; g.fillRect(x - 11, floor - 39, 22, 7); g.fillStyle = '#e0a878'; g.fillRect(x - 8, floor - 37, 16, 4); return; }
  g.fillStyle = EDGE; g.fillRect(x - 11, floor - high, 22, high); g.fillStyle = '#d6cdbd';
  for (let y = floor - 20, k = 0; y > floor - high - 4; y -= 21, k++) for (const d of k % 2 ? [-9, 1] : [-9]) g.fillRect(x + d, Math.max(y, floor - high), k % 2 ? 8 : 18, Math.min(18, y + 18 - (floor - high)));
}
export function drawGong(g: G, x: number, y: number, rung: number) {
  g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y - 70); g.lineTo(x, y - 40); g.stroke();
  const w = 12 + 16 * Math.abs(Math.sin(rung * 24)) * Math.max(0, 1 - rung / 1.6);
  g.fillStyle = INK; g.beginPath(); g.ellipse(x, y, w + 3, 43, 0, 0, 7); g.fill(); g.fillStyle = '#e6b84a'; g.beginPath(); g.ellipse(x, y, w, 40, 0, 0, 7); g.fill();
  if (rung < 1.2) { g.strokeStyle = `rgba(230, 184, 74, ${(0.9 * (1 - rung / 1.2)).toFixed(2)})`; g.lineWidth = 5; for (const k of [0, 0.25]) { g.beginPath(); g.arc(x, y, 46 + 190 * Math.max(0, rung - k), 0, 7); g.stroke(); } }
}
