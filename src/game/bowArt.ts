/**
 * bowArt — DOT'S BLUE RIBBON, tied in a bow (7-6; ENG-W7DIG): two loops, a knot, two short tails. ONE drawing for both places he meets it, carved in the picture he digs in (pictures/digArt.ts) and lying in the
 * hall that fell (plainFindArt.ts), so that it is known again: as a yellow strip in the one and a blue strip in the other READ-1 took it for two things, "a little pair of trousers" (12-24; a bow: the lead).
 * Painted (dig.webp `bow`, reference/art/w7-carve/dig.py, ENG-W6MUD); drawn in code while that picture is not in.
 */
import { DIG_SHEET } from './pictures/digPaint.ts';

export const BOW = { front: '#6f9be6', back: '#43649f', light: '#a9c5f7' } as const;
/** how far its loops reach in the painted one (squares of the carving) */
const BOW_R = 0.4;
/** a bow `r` from its middle to the end of a loop, round 0, 0 */
export function drawBow(ctx: CanvasRenderingContext2D, r: number, ink: string): void {
  if (DIG_SHEET.load()) { const p = DIG_SHEET.part('bow')!, k = r / BOW_R; ctx.drawImage(p.c, p.x * k, p.y * k, p.w * k, p.h * k); return; } // [ENG-W6MUD]
  ctx.save(); ctx.scale(r, r); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = ink;
  const fill = (path: () => void, colour: string, w: number) => { ctx.beginPath(); path(); ctx.closePath(); ctx.lineWidth = w; ctx.stroke(); ctx.fillStyle = colour; ctx.fill(); };
  for (const d of [-1, 1] as const) {
    // (a tail, out of the knot and down, its end cut in a notch)
    fill(() => { ctx.moveTo(-0.04 * d, 0); ctx.quadraticCurveTo(0.2 * d, 0.34, 0.26 * d, 0.92); ctx.lineTo(0.46 * d, 0.72); ctx.lineTo(0.72 * d, 0.82); ctx.quadraticCurveTo(0.56 * d, 0.3, 0.2 * d, -0.02); }, BOW.back, 0.24);
  }
  for (const d of [-1, 1] as const) {
    // (a loop: fat at its far end, and one sees into it)
    fill(() => { ctx.moveTo(0, -0.12); ctx.bezierCurveTo(0.3 * d, -0.62, 0.92 * d, -0.86, 1 * d, -0.42); ctx.bezierCurveTo(1.06 * d, 0.02, 0.86 * d, 0.36, 0.6 * d, 0.26); ctx.quadraticCurveTo(0.26 * d, 0.14, 0, 0.1); }, BOW.front, 0.24);
    ctx.beginPath(); ctx.ellipse(0.66 * d, -0.16, 0.13, 0.27, 0.3 * d, 0, Math.PI * 2); ctx.fillStyle = BOW.back; ctx.fill();
  }
  fill(() => { ctx.ellipse(0, -0.01, 0.2, 0.23, 0, 0, Math.PI * 2); }, BOW.light, 0.24);
  ctx.restore();
}
