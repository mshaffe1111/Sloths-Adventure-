/**
 * rimLight — the last light round somebody who stands in the dark (ENG-W5T, 8-1): a thin line along the edge of what `draw` drew, from above and both sides, none under his feet, and never on him. Laid over
 * the dark, so a small phone in daylight still finds him. Two small layers, only on the frames it shows. Pure of stages.
 */
import { deviceBox } from './hurtFlash.ts';

const layers: Array<CanvasRenderingContext2D | null> = [null, null];
function layer(i: number, w: number, h: number): CanvasRenderingContext2D | null {
  if (!layers[i]) { if (typeof document === 'undefined') return null; layers[i] = document.createElement('canvas').getContext('2d'); }
  const l = layers[i]; if (!l) return null;
  if (l.canvas.width < w) l.canvas.width = w; if (l.canvas.height < h) l.canvas.height = h;
  l.setTransform(1, 0, 0, 1, 0, 0); l.globalAlpha = 1; l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, w, h); return l;
}
/** the way the light comes round him, in line widths */
const ROUND = [[-1, 0], [1, 0], [0, -1], [-0.7, -0.7], [0.7, -0.7], [-0.7, 0.6], [0.7, 0.6]] as const;
export function drawRimLight(ctx: CanvasRenderingContext2D, colour: string, alpha: number, thick: number, x: number, y: number, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): void {
  if (alpha <= 0.02) return;
  const m = ctx.getTransform(), r = deviceBox(m, x, y, w, h, ctx.canvas.width, ctx.canvas.height); if (r.w < 1 || r.h < 1) return;
  const him = layer(0, r.w, r.h), rim = layer(1, r.w, r.h); if (!him || !rim) return;
  him.save(); him.setTransform(m.a, m.b, m.c, m.d, m.e - r.x, m.f - r.y); draw(him); him.restore();
  him.setTransform(1, 0, 0, 1, 0, 0); him.globalAlpha = 1; him.globalCompositeOperation = 'source-in'; him.fillStyle = colour; him.fillRect(0, 0, r.w, r.h);
  const d = Math.max(1, thick * Math.hypot(m.a, m.b)); for (const [a, b] of ROUND) rim.drawImage(him.canvas, 0, 0, r.w, r.h, a * d, b * d, r.w, r.h);
  rim.globalCompositeOperation = 'destination-out'; rim.drawImage(him.canvas, 0, 0, r.w, r.h, 0, 0, r.w, r.h);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha *= alpha; ctx.drawImage(rim.canvas, 0, 0, r.w, r.h, r.x, r.y, r.w, r.h); ctx.restore();
}
