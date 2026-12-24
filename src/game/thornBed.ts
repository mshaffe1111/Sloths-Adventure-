/**
 * thornBed — THORNS ON THE BOTTOM of a gap (World 6, ENG-W6TIDE; the mill's cellar): a bed of them, seen from the lip. Whoever comes down in it pays what
 * the level's drops cost, once, and is back on the ledge he left (fallPrice.ts). Water over them (tide.ts) and he swims across: they reach no swimmer.
 * Rules and picture here, run by pieces/turnPiece.ts. A NAMED STAND-IN, THORN_FRAME, baked once and stamped. No stage id, world number or x of its own.
 */
import type { WaterView } from './openWaterArt.ts';
import type { Platform } from './types.ts';

export interface ThornRow { x0: number; x1: number; /** the floor they grow on */ floor: number }
export const THORN = { /** how high they stand (px), and how far in from its ends a bed hurts */ up: 46, in: 6, /** the narrowest and the widest bed: a plain hop's gap */ least: 60, most: 130, /** how far under the lip its points stand at the least: he sees them, and does not brush them as he hops */ deep: 70 } as const;
export const inThorns = (t: ThornRow, x: number, feet: number): boolean => x > t.x0 + THORN.in && x < t.x1 - THORN.in && feet > t.floor - THORN.up * 0.7 && feet < t.floor + 20;

export function thornFaults(rows: readonly ThornRow[], platforms: readonly Platform[]): string[] {
  const bad: string[] = [], solid = platforms.filter((p) => p.type === 'solid' && !p.broken);
  for (const t of rows) {
    const name = `the thorns at x ${t.x0}-${t.x1}`, w = t.x1 - t.x0;
    if (w < THORN.least || w > THORN.most) bad.push(`${name} are ${w} px wide: ${THORN.least} to ${THORN.most}, a plain hop`);
    if (!solid.some((p) => Math.abs(p.y - t.floor) < 2 && p.x <= t.x0 + 2 && p.x + p.width >= t.x1 - 2)) bad.push(`${name} grow on no floor at ${t.floor}`);
    const lip = (x: number) => solid.filter((p) => x > p.x && x < p.x + p.width && p.y < t.floor - 20 && p.y + p.height > t.floor - 20).sort((a, b) => a.y - b.y)[0];
    for (const [end, x] of [['left', t.x0 - 8], ['right', t.x1 + 8]] as const) {
      const p = lip(x);
      if (!p) bad.push(`${name} have no bank at their ${end} end to hop from`);
      else if (t.floor - THORN.up - p.y < THORN.deep) bad.push(`${name}: their points stand ${Math.round(t.floor - THORN.up - p.y)} px under the ${end} lip: ${THORN.deep} or more`);
    }
  }
  return bad;
}
export const THORN_FRAME = { w: 128, h: 62, what: 'a bed of old thorn stems, side on, their points up; repeats across' } as const;
let baked: HTMLCanvasElement | null = null;
export function warmThorns(): HTMLCanvasElement | null {
  if (baked || typeof document === 'undefined') return baked;
  const { w, h } = THORN_FRAME, c = document.createElement('canvas');
  c.width = w * 2; c.height = h * 2;
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(2, 2);
  g.lineCap = g.lineJoin = 'round';
  // (stems that arch from one side of the tile to the other, so it meets itself; then their thorns, pale at the point: danger is told by shape)
  for (const [lw, col] of [[11, '#1d1512'], [7, '#5a3340']] as const) {
    g.strokeStyle = col; g.lineWidth = lw;
    for (const [y, a, s] of [[50, 16, 0], [40, 14, 32]] as const) for (const d of [-w, 0, w]) { g.beginPath(); for (let k = 0; k <= 4; k++) { const x = d + s + k * 32; if (k) g.quadraticCurveTo(x - 16, y - (k % 2 ? a : -a / 2), x, y); else g.moveTo(x, y); } g.stroke(); }
  }
  for (let k = 0; k < 16; k++) {
    const x = (k * 8.4 + ((k * 5) % 4)) % w, y = 44 - ((k * 7) % 11), len = 20 + ((k * 11) % 13), lean = ((k * 3) % 5) - 2;
    for (const d of [-w, 0, w]) {
      g.beginPath(); g.moveTo(d + x - 5, y); g.lineTo(d + x + lean * 2, y - len); g.lineTo(d + x + 5, y); g.closePath();
      g.fillStyle = '#8a4a55'; g.fill(); g.strokeStyle = '#1d1512'; g.lineWidth = 2; g.stroke();
      g.beginPath(); g.moveTo(d + x + lean * 2, y - len); g.lineTo(d + x + lean * 1.4 - 1.6, y - len * 0.6); g.lineTo(d + x + lean * 1.4 + 1.6, y - len * 0.6); g.closePath(); g.fillStyle = '#f3dccb'; g.fill();
    }
  }
  return (baked = c);
}
export function drawThorns(ctx: CanvasRenderingContext2D, t: ThornRow, v: WaterView): void {
  const c = warmThorns(), { w, h } = THORN_FRAME, a = Math.max(t.x0, v.x0), b = Math.min(t.x1, v.x1), y = t.floor - h + 8;
  if (!c || b <= a || y > v.y1 || t.floor + 10 < v.y0) return;
  for (let x = Math.floor(a / w) * w; x < b; x += w) { const l = Math.max(a, x), q = Math.min(b, x + w); if (q > l) ctx.drawImage(c, (l - x) * 2, 0, (q - l) * 2, h * 2, l, y, q - l, h); }
}
