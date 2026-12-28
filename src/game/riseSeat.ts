/**
 * riseSeat — WHERE THE OCELOT SITS IN THE ROOF, seen from below (9-2; ENG-W5G, 12-28; riseHeat.ts SEAT). Held sideways the roof is out of the picture, and where he sits is the whole question. So the noon falls past him on both
 * sides, and his shadow lies on the floor Pokey is on, or on the first black rock over it: ONE, round, two ears, and a tail that wags. (On every floor at once there were three black animals and nobody who threw them: READ-1, 12-28)
 */
import { inRise, paintShade } from './risePaint.ts'; // (in paint: ART-W6)
import { dayFoot, RISE, openAt, type RiseRow, type RiseRun } from './riseHeat.ts';
type G = CanvasRenderingContext2D;
/** `in_`: how far he has sat down (0 to 1) */
export function drawSeatLight(g: G, row: RiseRow, ys: readonly number[], run: RiseRun, base: number, roof: number, c: number, in_: number, t: number, y0: number, y1: number, /** the floor he is on */ at = base): void {
  const m = row.x + (c + 0.5) * RISE.w, top = ys[roof] + RISE.thick, low = dayFoot(row, base, roof, c), foot = ys[low], w = (y: number) => 52 + 26 * ((y - top) / (foot - top));
  g.save(); g.globalAlpha *= in_;
  // (two blades of light, left and right of him)
  for (const d of [-1, 1]) { g.fillStyle = 'rgba(255,246,214,.2)'; g.beginPath(); g.moveTo(m + d * 40, top); g.lineTo(m + d * 52, top); g.lineTo(m + d * w(foot), foot); g.lineTo(m + d * 46, foot); g.closePath(); g.fill(); }
  let f = Math.max(low, Math.min(at, roof - 1)); while (f > low && openAt(run, f, c)) f--;
  const Y = ys[f]; if (Y > y0 - 20 && Y < y1 + 40) {
    if (inRise()) { paintShade(g, m, Y, t); g.restore(); return; }
    const r = w(Y);
    g.fillStyle = 'rgba(255,246,214,.5)'; g.beginPath(); g.ellipse(m, Y + 1, r, 9, 0, 0, Math.PI * 2); g.fill();
    // (his shadow stands up a little against the wall behind, so that its ears are seen)
    g.fillStyle = 'rgba(255,246,214,.26)'; g.beginPath(); g.ellipse(m, Y - 34, r, 44, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#15101e'; g.beginPath(); g.ellipse(m, Y - 24, 40, 25, 0, 0, Math.PI * 2); g.fill();
    for (const d of [-1, 1]) { g.beginPath(); g.moveTo(m + d * 34, Y - 34); g.lineTo(m + d * 30, Y - 64); g.lineTo(m + d * 9, Y - 45); g.closePath(); g.fill(); }
    g.strokeStyle = '#15101e'; g.lineWidth = 8; g.lineCap = 'round'; const u = Math.sin(t * 3.2) * 9; g.beginPath(); g.moveTo(m + 36, Y - 16); g.quadraticCurveTo(m + 58, Y - 18, m + 56 + u, Y - 46); g.stroke();
  }
  g.restore();
}
