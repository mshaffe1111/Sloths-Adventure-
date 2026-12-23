/** beamArt — the look of a plain beam that stops his head (beam.ts, ENG-W6LIGHTS): a NAMED STAND-IN, gray: one heavy old timber, its grain, its cut ends, and its underside going back over his head. As deep as a wall, it is a wall's stones */
import { thickOf, type BeamRow } from './beam.ts';
const G = { top: '#a09a92', front: '#6d6862', grain: '#57524d', under: '#46423e', end: '#b9b2a8', ring: '#7c766f', edge: '#2b2826', stone: '#5f5c52', stone2: '#68645a', stone3: '#57544b', lit: '#85806f', shade: 'rgba(30, 28, 24, 0.28)', joint: '#24221e', cap: '#b3ac98' } as const;
/** deeper than this it is no timber */
const TIMBER = 40, DEEP = 12;
export function drawBeam(ctx: CanvasRenderingContext2D, r: BeamRow) {
  const T = thickOf(r), w = r.x1 - r.x0, { x0, x1, y } = r, wall = T > TIMBER;
  ctx.fillStyle = G.under; ctx.beginPath(); ctx.moveTo(x0, y + T); ctx.lineTo(x1, y + T); ctx.lineTo(x1 - 5, y + T + DEEP); ctx.lineTo(x0 + 5, y + T + DEEP); ctx.closePath(); ctx.fill();
  ctx.fillStyle = wall ? G.stone : G.front; ctx.fillRect(x0, y, w, T);
  if (wall) {
    // (old square stones one on the other, no two quite alike, each a little out of line, light on their upper edge)
    let i = 0;
    for (let k = y + T; k > y; i++) {
      const h = Math.min(k - y, 38 + ((i * 37) % 17)), out = ((i * 5) % 4) - 1.5, a = x0 + Math.min(0, out), wide = w + Math.abs(out);
      ctx.fillStyle = [G.stone, G.stone2, G.stone3][(i * 2) % 3]; ctx.fillRect(a, k - h, wide, h);
      ctx.fillStyle = G.lit; ctx.fillRect(a + 2, k - h + 2, wide - 4, 3); ctx.fillStyle = G.shade; ctx.fillRect(a + wide - 6, k - h + 5, 5, h - 6);
      ctx.strokeStyle = G.joint; ctx.lineWidth = 2.5; ctx.strokeRect(a, k - h, wide, h);
      if (i % 3 === 1) { ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(a + 7, k - h + 3); ctx.lineTo(a + 11, k - h + 13); ctx.lineTo(a + 8, k - h + 22); ctx.stroke(); }
      k -= h;
    }
    ctx.fillStyle = G.cap; ctx.fillRect(x0 - 1, y, w + 2, 6); return;
  }
  // (its grain, long and a little crooked; a few of the lines stop at a knot)
  ctx.strokeStyle = G.grain; ctx.lineWidth = 1.8; ctx.beginPath();
  for (const [f, d] of [[0.42, 2], [0.66, -1.5], [0.86, 1]] as const) { ctx.moveTo(x0 + 14, y + T * f); for (let x = x0 + 14; x < x1 - 14; x += 40) ctx.lineTo(Math.min(x + 40, x1 - 14), y + T * f + (((x - x0) / 40) % 2 < 1 ? d : -d)); }
  ctx.stroke();
  ctx.fillStyle = G.top; ctx.fillRect(x0, y, w, 5);
  // (both ends sawn: the pale wood and its rings)
  if (w > 60) for (const x of [x0, x1 - 13]) {
    ctx.fillStyle = G.end; ctx.fillRect(x, y, 13, T); ctx.strokeStyle = G.ring; ctx.lineWidth = 1.6;
    for (const k of [0.36, 0.16]) { ctx.beginPath(); ctx.ellipse(x + 6.5, y + T / 2, 13 * k, T * k, 0, 0, Math.PI * 2); ctx.stroke(); }
  }
  ctx.strokeStyle = G.edge; ctx.lineWidth = 2; ctx.strokeRect(x0 + 1, y + 1, w - 2, T - 1);
}
