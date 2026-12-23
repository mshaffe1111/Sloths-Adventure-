/**
 * plainFindArt — A FIND THAT LIES IN PLAIN SIGHT, drawn as the thing it is (direct/lay.ts `finds: [{ id, x, floor, plain: true }]`, ENG-W6LIGHTS): in the
 * water nobody can crouch by a fern. One picture for each find that may lie so, a NAMED STAND-IN, baked once and stamped; a find without one is a lay
 * error. It sways a little, and a soft light round it says it may be taken, in dark water too.
 */
import type { Collectible } from './types.ts';
type G = CanvasRenderingContext2D;
/** which finds have a picture of their own, and what it shows */
export const PLAIN_FINDS: Readonly<Record<string, { frame: PlainFrame }>> = { w6_pocket: { frame: 'feather' } };
export const PLAIN_FRAMES = {
  feather: { w: 96, h: 96, what: 'a big soft grey feather, curled at its tip, down at its foot, a pale light round it' },
} as const;
export type PlainFrame = keyof typeof PLAIN_FRAMES;
const DENSITY = 2, INK = '#2a3134';
const PAINT: Record<PlainFrame, (g: G, w: number, h: number) => void> = {
  feather(g, w, h) {
    const m = w / 2, l = g.createRadialGradient(m, h / 2, 6, m, h / 2, m);
    l.addColorStop(0, 'rgba(255, 246, 206, 0.62)'); l.addColorStop(0.45, 'rgba(255, 240, 180, 0.26)'); l.addColorStop(1, 'rgba(255, 240, 180, 0)');
    g.fillStyle = l; g.fillRect(0, 0, w, h);
    g.translate(m, h / 2); g.rotate(0.62);
    // (its vane: one long leaf, the far side narrower, two splits in it)
    const vane = () => { g.beginPath(); g.moveTo(0, 20); g.bezierCurveTo(-15, 12, -15, -14, 3, -35); g.quadraticCurveTo(9, -37, 11, -33); g.bezierCurveTo(14, -12, 11, 8, 0, 20); g.closePath(); };
    vane(); g.fillStyle = '#c3cbcc'; g.fill();
    g.save(); vane(); g.clip();
    g.fillStyle = '#e4e9e6'; g.beginPath(); g.ellipse(-6, -4, 6, 26, 0.12, 0, 7); g.fill();
    g.fillStyle = 'rgba(92, 106, 112, 0.5)'; g.beginPath(); g.ellipse(10, 0, 6, 28, 0.05, 0, 7); g.fill();
    g.strokeStyle = 'rgba(70, 84, 90, 0.5)'; g.lineWidth = 1.1; g.beginPath(); for (let k = 0; k < 8; k++) { const y = 12 - k * 6; g.moveTo(1, y); g.lineTo(-13, y - 8); g.moveTo(1, y); g.lineTo(13, y - 7); } g.stroke();
    g.restore();
    vane(); g.strokeStyle = INK; g.lineWidth = 2.6; g.lineJoin = 'round'; g.stroke();
    // (the quill, and the down at its foot)
    g.lineCap = 'round';
    g.strokeStyle = INK; g.lineWidth = 4.6; g.beginPath(); g.moveTo(0, 33); g.quadraticCurveTo(-1, 0, 6, -29); g.stroke();
    g.strokeStyle = '#f4f1e2'; g.lineWidth = 2; g.stroke();
    for (const [x, y, r] of [[-5, 19, 4.6], [4, 21, 4.2], [-2, 24, 3.8]] as const) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#eef1ec'; g.fill(); g.strokeStyle = 'rgba(42, 49, 52, 0.7)'; g.lineWidth = 1.3; g.stroke(); }
  },
};
const baked = new Map<PlainFrame, HTMLCanvasElement>();
function pic(name: PlainFrame): HTMLCanvasElement | null {
  const had = baked.get(name);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const f = PLAIN_FRAMES[name], c = document.createElement('canvas');
  c.width = f.w * DENSITY; c.height = f.h * DENSITY;
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(DENSITY, DENSITY);
  PAINT[name](g, f.w, f.h);
  baked.set(name, c);
  return c;
}
/** the find itself at its place (0, 0: 26 px over its foot, where it is touched), rocking as a thing in the water does */
export function drawPlainFind(ctx: G, item: Collectible, time: number): void {
  const row = PLAIN_FINDS[item.findId ?? ''], c = row && pic(row.frame);
  if (!c) return;
  const f = PLAIN_FRAMES[row.frame];
  ctx.save();
  ctx.translate(0, Math.sin(time * 1.4 + item.id) * 4);
  ctx.rotate(Math.sin(time * 0.9 + item.id) * 0.14);
  ctx.drawImage(c, -f.w / 2, -f.h / 2, f.w, f.h);
  ctx.restore();
}
