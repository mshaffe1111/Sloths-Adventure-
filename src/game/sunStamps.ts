/**
 * THE GLOWS OF 8-1, each painted once on a small canvas and drawn from there (ENG-W5T; the draw check, 12-26: a gradient made anew for every lit leaf, 33 a frame, where a phone may have 2). Soft things all of them: a stamp of
 * 128 px drawn three times as large is the same glow. How strong it is goes by globalAlpha, never by a new stamp.
 */
type Stops = ReadonlyArray<readonly [at: number, colour: string]>;
const made = new Map<string, HTMLCanvasElement>();
function stamp(key: string, w: number, h: number, paint: (c: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  let cv = made.get(key); if (!cv) { cv = document.createElement('canvas'); cv.width = Math.ceil(w); cv.height = Math.ceil(h); paint(cv.getContext('2d')!); made.set(key, cv); } return cv;
}
const HALF = 64;
/** a round glow about (x, y), `r` px far; `key` names its colours, `from`: the share of `r` its first colour fills */
export function glow(ctx: CanvasRenderingContext2D, key: string, x: number, y: number, r: number, stops: Stops, a = 1, from = 0): void {
  if (r <= 0 || a <= 0) return;
  const cv = stamp(key, 2 * HALF, 2 * HALF, (c) => { const g = c.createRadialGradient(HALF, HALF, HALF * from, HALF, HALF, HALF); for (const [at, q] of stops) g.addColorStop(at, q); c.fillStyle = g; c.fillRect(0, 0, 2 * HALF, 2 * HALF); });
  const was = ctx.globalAlpha; if (a < 1) ctx.globalAlpha = was * a; ctx.drawImage(cv, x - r, y - r, 2 * r, 2 * r); ctx.globalAlpha = was;
}
/** a band of colour that changes from its top to its foot (`down`), or from its left to its right */
export function ramp(ctx: CanvasRenderingContext2D, key: string, x: number, y: number, w: number, h: number, stops: Stops, down = true, a = 1): void {
  if (w <= 0 || h <= 0 || a <= 0) return;
  const n = 256, cv = stamp(key, down ? 4 : n, down ? n : 4, (c) => { const g = down ? c.createLinearGradient(0, 0, 0, n) : c.createLinearGradient(0, 0, n, 0); for (const [at, q] of stops) g.addColorStop(at, q); c.fillStyle = g; c.fillRect(0, 0, n, n); });
  // (its own first and last px are never mixed with nothing: only the inside of it across the way it does not change)
  const was = ctx.globalAlpha; if (a < 1) ctx.globalAlpha = was * a; if (down) ctx.drawImage(cv, 1, 0, 2, n, x, y, w, h); else ctx.drawImage(cv, 0, 1, n, 2, x, y, w, h); ctx.globalAlpha = was;
}
/** anything else soft that never changes: painted once about (0, 0) in the box, `k` px to the px */
export function painted(ctx: CanvasRenderingContext2D, key: string, x: number, y: number, box: { x: number; y: number; w: number; h: number }, k: number, paint: (c: CanvasRenderingContext2D) => void): void {
  const cv = stamp(key, box.w * k, box.h * k, (c) => { c.scale(k, k); c.translate(-box.x, -box.y); paint(c); }); ctx.drawImage(cv, x + box.x, y + box.y, box.w, box.h);
}
