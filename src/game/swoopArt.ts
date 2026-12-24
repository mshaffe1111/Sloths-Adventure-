/**
 * swoopArt — the treetops he flies over (swoop.ts; ENG-SWIM). GRAY STAND-INS, code-drawn, to be painted if the flying is fun: one picture a wave, baked once, stamped.
 */
import { crestsOf, SWOOP_ENDS, treetopsOf, type SwoopRow } from './swoop.ts';

/** px of picture over the highest leaf; how far down it goes under the deepest dip; its sharpness; how far a clump sits from the next */
const OVER = 70, UNDER = 420, DENSITY = 1, EVERY = 38;
interface Pic { c: HTMLCanvasElement; x0: number; x1: number; y0: number; y1: number }
const baked = new WeakMap<SwoopRow, Pic[]>();
const DEEP = '#10161c';
function bake(r: SwoopRow): Pic[] {
  const c = crestsOf(r), T = treetopsOf(r), out: Pic[] = [];
  const clumps: Array<{ x: number; y: number; s: number; k: number }> = [];
  for (let x = c[0].x - SWOOP_ENDS - 1420, k = 0, far = 0; x < c[c.length - 1].x + SWOOP_ENDS + 1420; x += 2) { const s = T.slope(x); far += 2 * Math.hypot(1, s); if (far >= EVERY) { far = 0; clumps.push({ x, y: T.at(x), s, k: k++ }); } }
  const cuts = [c[0].x - SWOOP_ENDS - 1300, ...c.map((q) => q.x), c[c.length - 1].x + SWOOP_ENDS + 1300];
  for (let i = 0; i < cuts.length - 1; i++) {
    const x0 = cuts[i], x1 = cuts[i + 1]; let hi = 1e9, lo = -1e9;
    for (let x = x0; x <= x1; x += 10) { const y = T.at(x); hi = Math.min(hi, y); lo = Math.max(lo, y); }
    const y0 = hi - OVER, y1 = lo + UNDER, pic = document.createElement('canvas');
    pic.width = Math.ceil((x1 - x0) * DENSITY); pic.height = Math.ceil((y1 - y0) * DENSITY);
    const g = pic.getContext('2d')!;
    g.scale(DENSITY, DENSITY); g.translate(-x0, -y0);
    g.fillStyle = DEEP; g.beginPath(); g.moveTo(x0 - 5, y1);
    for (let x = x0 - 5; x <= x1 + 5; x += 5) g.lineTo(x, T.at(x) + 14);
    g.lineTo(x1 + 5, y1); g.fill();
    // three rows of clumps along the leaves (as far apart on a steep side as on a crown), the lowest and darkest first; each the same whichever wave paints it, so two pictures meet with no seam
    for (const [row, down, shade, rim] of [[2, 78, '#18212a', '#202c36'], [1, 40, '#24313b', '#31414d'], [0, 6, '#354754', '#6d8796']] as const) {
      for (const q of clumps) {
        if (q.x < x0 - 120 || q.x > x1 + 120) continue;
        const j = ((q.k * 2654435761 + row * 97) >>> 0) / 4294967296, n = Math.hypot(1, q.s), a = 24 + 13 * j + row * 6, x = q.x + (j - 0.5) * 12 - (q.s / n) * (down + a * 0.5), y = q.y + (down + a * 0.5) / n;
        g.fillStyle = shade; g.beginPath(); g.arc(x, y, a, 0, 7); g.fill();
        const up = Math.atan2(-1 / n, q.s / n);
        g.strokeStyle = rim; g.lineWidth = row ? 2 : 3; g.beginPath(); g.arc(x, y, a - 1.5, up * 0.5 - Math.PI * 0.25 - 0.95, up * 0.5 - Math.PI * 0.25 + 0.95); g.stroke();
      }
    }
    out.push({ c: pic, x0, x1, y0, y1 });
  }
  baked.set(r, out);
  return out;
}
export const warmTreetops = (r: SwoopRow): void => { if (typeof document !== 'undefined' && !baked.has(r)) bake(r); };
export function drawTreetops(ctx: CanvasRenderingContext2D, r: SwoopRow, v: { x: number; y: number; w: number; h: number }): void {
  for (const q of baked.get(r) ?? bake(r)) {
    if (q.x1 < v.x || q.x0 > v.x + v.w) continue;
    ctx.drawImage(q.c, q.x0, q.y0, q.x1 - q.x0 + 0.5, q.y1 - q.y0);
    if (q.y1 < v.y + v.h) { ctx.fillStyle = DEEP; ctx.fillRect(q.x0, q.y1 - 1, q.x1 - q.x0 + 0.5, v.y + v.h - q.y1 + 2); }
  }
}
