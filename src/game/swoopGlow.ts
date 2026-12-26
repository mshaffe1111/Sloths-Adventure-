/**
 * swoopGlow — 8-6's lights, each baked once and stamped (ART-W6): no gradient is made in a frame (PERFORMANCE-RULES §8.1). A light is a round picture 128 px across, or a strip one light runs down.
 */
type Stop = readonly [at: number, r: number, g: number, b: number, a: number];
const made = new Map<string, HTMLCanvasElement>();
function bake(key: string, w: number, h: number, paint: (g: CanvasRenderingContext2D) => CanvasGradient, stops: readonly Stop[]): HTMLCanvasElement {
  const had = made.get(key); if (had) return had;
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d')!, l = paint(g); for (const [at, r, q, b, a] of stops) l.addColorStop(at, `rgba(${r}, ${q}, ${b}, ${a})`);
  g.fillStyle = l; g.fillRect(0, 0, w, h); made.set(key, c); return c;
}
/** a round light, `rx` by `ry` about (x, y), `a` how strong (0 to 1); `key` its name, `stops` from its middle out */
export function glow(ctx: CanvasRenderingContext2D, key: string, stops: readonly Stop[], x: number, y: number, rx: number, ry: number, a: number): void {
  if (a <= 0.003) return; const c = bake(key, 128, 128, (g) => g.createRadialGradient(64, 64, 0, 64, 64, 64), stops), g = ctx.globalAlpha;
  ctx.globalAlpha = g * Math.min(1, a); ctx.drawImage(c, x - rx, y - ry, 2 * rx, 2 * ry); ctx.globalAlpha = g;
}
/** a light that runs down the picture, from y0 to y1, as wide as asked */
export function shade(ctx: CanvasRenderingContext2D, key: string, stops: readonly Stop[], x: number, y0: number, w: number, y1: number): void {
  ctx.drawImage(bake(key, 4, 256, (g) => g.createLinearGradient(0, 0, 0, 256), stops), 0, 0, 4, 256, x, y0, w, y1 - y0);
}
