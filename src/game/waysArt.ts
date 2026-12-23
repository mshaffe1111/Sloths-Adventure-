/**
 * waysArt — the look of the tower cut open (twoWays.ts), code-drawn and gray: the toy's, until its paint. The worn spot in the wall is a round hollow with rings; it rings as he
 * knocks. A face lies in the floor, its eyes open as the breath runs. A stone comes out of the wall with a paw's hollow on its end. Told apart by shape as well as by shade.
 */
import { WAYS, type WaysLaid, type WaysRun } from './twoWays.ts';

type G = CanvasRenderingContext2D;
const INK = '#26262b', EDGE = '#5b5b63', STONE = '#dcdce1', SIDE = '#a9a9b1', DEEP = '#8a8a93', LIGHT = '#fffbe8', HOLE = '#4c4c54';

/** behind everything: the inside of the tower, darker than the day outside */
export function drawTower(g: G, r: WaysLaid, inside: readonly [number, number], y0: number, y1: number): void {
  const top = Math.max(y0, r.top - 420), foot = Math.min(y1, r.foot);
  if (foot <= top) return;
  g.fillStyle = '#c4c4cc'; g.fillRect(inside[0], top, inside[1] - inside[0], foot - top);
  g.strokeStyle = '#b6b6bf'; g.lineWidth = 2;
  for (let y = r.foot; y > top; y -= 40) { if (y > foot) continue; g.beginPath(); g.moveTo(inside[0], y); g.lineTo(inside[1], y); g.stroke(); for (let x = inside[0] + ((Math.round((r.foot - y) / 40) % 2) + 0.5) * 50; x < inside[1]; x += 100) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 40); g.stroke(); } }
}
/** one of his floors: a slab, two chains going up from it into the dark */
export function drawLift(g: G, x0: number, x1: number, y: number, up: number): void {
  g.strokeStyle = DEEP; g.lineWidth = 3; g.setLineDash([7, 5]);
  for (const x of [x0 + 7, x1 - 7]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, up); g.stroke(); }
  g.setLineDash([]);
  g.fillStyle = EDGE; g.fillRect(x0, y, x1 - x0, 24); g.fillStyle = STONE; g.fillRect(x0 + 2, y + 2, x1 - x0 - 4, 9); g.fillStyle = SIDE; g.fillRect(x0 + 2, y + 11, x1 - x0 - 4, 11);
  g.fillStyle = EDGE; for (const x of [x0 + 10, x1 - 10]) { g.beginPath(); g.arc(x, y + 14, 3, 0, 7); g.fill(); }
}
/** a stone, as far out as it is; the hole it came from; before it comes, only the line of it in the wall */
export function drawStone(g: G, x0: number, x1: number, y: number, from: 'left' | 'right', out: number, shake: number): void {
  const w = x1 - x0, wall = from === 'left' ? x0 : x1, dir = from === 'left' ? 1 : -1;
  g.fillStyle = out > 0 ? HOLE : EDGE; g.fillRect(wall - (dir > 0 ? 9 : 0), y, 9, WAYS.thick);
  if (out <= 0) { g.fillStyle = DEEP; g.fillRect(wall - (dir > 0 ? 7 : 0), y + 2, 7, WAYS.thick - 4); return; }
  const o = 1 - (1 - out) ** 2, len = w * o, a = dir > 0 ? wall : wall - len;
  g.save(); g.translate(shake, 0);
  g.fillStyle = 'rgba(38, 38, 43, 0.2)'; g.fillRect(a + 4, y + WAYS.thick, len - 4, 7);
  g.fillStyle = EDGE; g.fillRect(a, y, len, WAYS.thick); g.fillStyle = STONE; g.fillRect(a + 2, y + 2, Math.max(0, len - 4), 11); g.fillStyle = SIDE; g.fillRect(a + 2, y + 13, Math.max(0, len - 4), WAYS.thick - 15);
  g.restore();
}
/** the worn spot on the wall at his paw; `rings`: 0..1 since his knock, NaN none; `near`: he stands at it */
export function drawSpot(g: G, x: number, y: number, looks: 1 | -1, rings: number, near: boolean): void {
  g.fillStyle = HOLE; g.beginPath(); g.ellipse(x, y, 7, 13, 0, 0, 7); g.fill();
  g.strokeStyle = near ? LIGHT : EDGE; g.lineWidth = near ? 3.5 : 2.5; g.beginPath(); g.ellipse(x, y, 10, 17, 0, 0, 7); g.stroke();
  g.lineWidth = 2; g.strokeStyle = EDGE; g.beginPath(); g.ellipse(x, y, 14, 22, 0, 0, 7); g.stroke();
  if (!Number.isNaN(rings) && rings < 1) for (let k = 0; k < 3; k++) { const u = rings * 1.5 - k * 0.22; if (u <= 0 || u >= 1) continue; g.globalAlpha = 1 - u; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.arc(x, y, 14 + 44 * u, looks > 0 ? 2.2 : -0.95, looks > 0 ? 4.1 : 0.95); g.stroke(); g.globalAlpha = 1; }
}
/** a face in a floor: its brow stands proud of it; shut, two lines; its eyes open with the breath, 0..1 */
export function drawFloorFace(g: G, x0: number, x1: number, y: number, eyes: number, on: boolean): void {
  const m = (x0 + x1) / 2, w = x1 - x0, d = on ? 2 : 0;
  g.fillStyle = EDGE; g.fillRect(x0, y - 4 + d, w, 26 - d); g.fillStyle = eyes > 0.02 ? LIGHT : SIDE; g.fillRect(x0 + 2, y - 2 + d, w - 4, 5);
  g.fillStyle = DEEP; g.fillRect(x0 + 2, y + 3 + d, w - 4, 17 - d);
  for (const s of [-1, 1]) {
    const ex = m + s * w * 0.22, ey = y + 11;
    if (eyes < 0.06) { g.fillStyle = INK; g.fillRect(ex - 7, ey, 14, 2.5); continue; }
    g.fillStyle = INK; g.beginPath(); g.ellipse(ex, ey, 8.5, 1.5 + 6 * eyes, 0, 0, 7); g.fill(); g.fillStyle = LIGHT; g.beginPath(); g.ellipse(ex, ey, 6.5, 0.6 + 4.8 * eyes, 0, 0, 7); g.fill(); g.fillStyle = INK; g.beginPath(); g.arc(ex, ey, Math.min(2.6, 5 * eyes), 0, 7); g.fill();
  }
}
/** a cracked tile: whole, shivering, or gone down */
export function drawCrack(g: G, x0: number, x1: number, y: number, t: number, gone: number): void {
  if (gone > 0.5) return;
  const fall = gone ? 900 * gone * gone : 0, shiver = !gone && !Number.isNaN(t) ? Math.sin(t * 70) * (0.8 + 1.6 * (t / WAYS.crack)) : 0, m = (x0 + x1) / 2;
  g.save(); g.translate(shiver, fall); if (gone) g.globalAlpha = Math.max(0, 1 - gone * 2);
  g.fillStyle = EDGE; g.fillRect(x0, y, x1 - x0, 24); g.fillStyle = STONE; g.fillRect(x0 + 2, y + 2, x1 - x0 - 4, 9); g.fillStyle = SIDE; g.fillRect(x0 + 2, y + 11, x1 - x0 - 4, 11);
  g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.moveTo(m - 24, y + 1); g.lineTo(m - 14, y + 11); g.lineTo(m - 19, y + 23); g.moveTo(m + 8, y + 1); g.lineTo(m + 2, y + 9); g.lineTo(m + 13, y + 15); g.lineTo(m + 9, y + 23); g.moveTo(m + 2, y + 9); g.lineTo(m - 14, y + 11); g.stroke();
  g.restore();
}
/** what his spear does to the wall: the stone's place in it bulges as he is at it */
export const pushing = (s: WaysRun, i: number): boolean => s.push === i && !s.stones[i].pushed;
