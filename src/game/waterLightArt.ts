/**
 * waterLightArt — LIGHT CLEARS GRAY WATER drawn (waterLight.ts, ENG-W6A): a clear patch inside gray, in the light's own shape, under what the light comes from.
 * Every picture is a NAMED STAND-IN (LIGHT_FRAMES), baked once and stamped. The lit water itself, in the light's shape, and the bed that lies still under
 * its murk: openWaterArt.ts drawDeep, drawCones. No frame makes a gradient, a filter or a clip (PERFORMANCE-RULES §2).
 * Told apart by SHAPE first: lit water has a scalloped top, sand and fish at the bottom of it, and a shaft standing on it; the gray has a ruler's line.
 */
import { drawBands } from './openWaterArt.ts';

export const LIGHT_FRAMES = {
  shaft: { w: 200, h: 256, what: 'a shaft of light: narrow at the top, wide where it falls, soft at both sides' },
  roofLeaf: { w: 230, h: 78, what: 'one great leaf in the roof, seen from under, its stalk at the left: folded open it hangs down, shut it lies flat' },
  roofHole: { w: 290, h: 130, what: 'the hole in the roof with the sky in it, leaves round its rim' },
  firefly: { w: 84, h: 84, what: 'a firefly and its glow' },
} as const;
export type LightFrame = keyof typeof LIGHT_FRAMES;
const DENSITY = 2;
const baked = new Map<LightFrame, HTMLCanvasElement>();
function pic(name: LightFrame): HTMLCanvasElement | null {
  const had = baked.get(name);
  if (had) return had;
  if (typeof document === 'undefined') return null;
  const f = LIGHT_FRAMES[name], c = document.createElement('canvas');
  c.width = f.w * DENSITY;
  c.height = f.h * DENSITY;
  const g = c.getContext('2d');
  if (!g) return null;
  g.scale(DENSITY, DENSITY);
  PAINT[name](g, f.w, f.h);
  baked.set(name, c);
  return c;
}
export function warmLight(): void { for (const n of Object.keys(LIGHT_FRAMES) as LightFrame[]) pic(n); }
export function paintLight(name: LightFrame, g: CanvasRenderingContext2D): void { PAINT[name](g, LIGHT_FRAMES[name].w, LIGHT_FRAMES[name].h); }

type G = CanvasRenderingContext2D;
/** a leaf's outline, w wide, from its stalk at the left */
const leaf = (g: G, x: number, y: number, w: number, h: number, a: number, col: string, vein: string) => {
  g.save(); g.translate(x, y); g.rotate(a);
  g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(w * 0.22, -h * 0.75, w * 0.72, -h * 0.6, w, 0); g.bezierCurveTo(w * 0.72, h * 0.6, w * 0.22, h * 0.75, 0, 0); g.closePath();
  g.fillStyle = col; g.fill(); g.strokeStyle = '#16241a'; g.lineWidth = 2.4; g.stroke();
  g.strokeStyle = vein; g.lineWidth = 2; g.beginPath(); g.moveTo(2, 0); g.lineTo(w * 0.92, 0);
  for (let k = 1; k < 6; k++) { const u = (k / 6) * w; g.moveTo(u, 0); g.lineTo(u + w * 0.1, -h * 0.34 * (1 - Math.abs(k - 3) / 5)); g.moveTo(u, 0); g.lineTo(u + w * 0.1, h * 0.34 * (1 - Math.abs(k - 3) / 5)); }
  g.stroke(); g.restore();
};
/** how wide the shaft is `u` of the way down, a share of its width at the water */
const shaftAt = (u: number) => 0.34 + 0.66 * u;
const PAINT: Record<LightFrame, (g: G, w: number, h: number) => void> = {
  shaft(g, w, h) {
    // (built of thin upright slices, each fading toward its side; widening from a third of its width to all of it)
    for (let y = 0; y < h; y += 2) {
      const half = (w / 2) * shaftAt(y / h), s = g.createLinearGradient(w / 2 - half, 0, w / 2 + half, 0), a = (0.5 - 0.16 * (y / h)) * Math.min(1, y / (h * 0.3));
      s.addColorStop(0, 'rgba(255, 244, 196, 0)'); s.addColorStop(0.22, `rgba(255, 244, 196, ${(a * 0.75).toFixed(3)})`); s.addColorStop(0.5, `rgba(255, 250, 220, ${a.toFixed(3)})`); s.addColorStop(0.78, `rgba(255, 244, 196, ${(a * 0.75).toFixed(3)})`); s.addColorStop(1, 'rgba(255, 244, 196, 0)');
      g.fillStyle = s; g.fillRect(w / 2 - half, y, half * 2, 2);
    }
  },
  roofLeaf(g, w, h) { leaf(g, 6, h / 2, w - 14, h * 0.9, 0, '#2f5a36', '#6f9a58'); },
  roofHole(g, w, h) {
    const m = w / 2, y = h / 2, s = g.createRadialGradient(m, y, 6, m, y, 96);
    s.addColorStop(0, '#fffbe4'); s.addColorStop(0.62, '#f6e9a8'); s.addColorStop(1, 'rgba(240, 220, 140, 0)');
    g.fillStyle = s; g.beginPath(); g.ellipse(m, y, 96, 42, 0, 0, 7); g.fill();
    for (const [x, up, l, th, a, c] of [[8, -10, 98, 34, 0.3, '#274b30'], [w - 8, -12, 98, 34, Math.PI - 0.3, '#2b5234'], [38, -34, 100, 30, 0.12, '#1f3f28'], [w - 38, -34, 100, 30, Math.PI - 0.12, '#234630'], [6, 22, 84, 28, -0.12, '#2f5a36'], [w - 6, 24, 86, 28, Math.PI + 0.12, '#2f5a36']] as const) leaf(g, x, y + up, l, th, a, c, '#4d7a4a');
  },
  firefly(g, w, h) {
    const m = w / 2, s = g.createRadialGradient(m, h / 2, 2, m, h / 2, m);
    s.addColorStop(0, 'rgba(250, 255, 190, 0.95)'); s.addColorStop(0.25, 'rgba(222, 244, 120, 0.6)'); s.addColorStop(1, 'rgba(200, 230, 90, 0)');
    g.fillStyle = s; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(240, 248, 236, 0.85)'; g.strokeStyle = '#2a3320'; g.lineWidth = 1.4;
    for (const d of [-1, 1]) { g.beginPath(); g.ellipse(m + d * 8, h / 2 - 9, 9, 4.6, d * -0.5, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = '#4b3a24'; g.beginPath(); g.ellipse(m, h / 2 - 3, 4.6, 6.6, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#f7ff9c'; g.beginPath(); g.ellipse(m, h / 2 + 6, 4.8, 6.4, 0, 0, 7); g.fill(); g.stroke();
  },
};

/** what the light comes from, and its shaft down onto the water: `half` its lit half width now, `k` how far open, hung `up` px over the water */
export function drawLight(ctx: G, from: 'leaf' | 'firefly' | 'roof' | 'none', x: number, y: number, half: number, k: number, up: number, t: number): void {
  if (from === 'none') return;
  const g = ctx.globalAlpha, top = y - up;
  const s = pic('shaft');
  if (s && half > 4) {
    ctx.globalAlpha = g * (0.35 + 0.5 * k) * (from === 'firefly' ? 0.75 : 1);
    drawBands(ctx, s, x, half * 1.12, top, up + 4, shaftAt);
    ctx.globalAlpha = g;
  }
  if (from === 'roof') return;
  if (from === 'firefly') {
    const c = pic('firefly'), f = LIGHT_FRAMES.firefly;
    if (c) ctx.drawImage(c, x - f.w / 2 + Math.sin(t * 2.1) * 5, top - f.h / 2 + Math.sin(t * 3.3) * 4, f.w, f.h);
    return;
  }
  const hole = pic('roofHole'), leafy = pic('roofLeaf'), fh = LIGHT_FRAMES.roofHole, fl = LIGHT_FRAMES.roofLeaf;
  if (hole) ctx.drawImage(hole, x - fh.w / 2, top - fh.h / 2, fh.w, fh.h);
  if (!leafy) return;
  // (it hinges on its stalk: flat over the hole when shut, hanging down beside it when open)
  ctx.save();
  ctx.translate(x - fl.w * 0.47, top - 6);
  ctx.rotate(k * 1.28 + Math.sin(t * 1.2) * 0.03 * k);
  ctx.drawImage(leafy, 0, -fl.h / 2, fl.w, fl.h);
  ctx.restore();
}
