/**
 * farWater: THE LIGHTS ON THE DARK WATER UNDER THE BACKDROP (ENG-LIGHT; the lead and READ-2, 12-23, on 6-1's first rope bridge). In an hour of its own a near strip goes
 * down into the hour's dark water (scenery.ts sinkInDark, skyHours.ts), and from high up that dark filled half an upright phone with nothing in it: under the bridge lay a
 * blank. The same water goes on toward him now: a few long lights lie on it, small and close far off, longer, wider apart and dimmer as they come nearer, gone before the
 * foot of the view. No line and no surface of its own, so it is never taken for the water he can fall in. One small picture an hour, two or three stamps, only where it shows.
 */
import { canvasLost } from './canvasLost.ts';

/** the picture's size (view px at the strip's own scale; it repeats across), and how far over the strip's foot it starts, a share of the strip's height */
export const FAR_WATER = { w: 640, h: 440, over: 0.13, rows: 9 } as const;
export interface FarLight { x: number; y: number; long: number; thick: number; a: number }
/** where its lights lie, top to bottom */
export function farLights(): FarLight[] {
  let seed = 4177;
  const r = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646, out: FarLight[] = [];
  let side = 0;
  for (let i = 0; i < FAR_WATER.rows; i++) {
    const u = i / (FAR_WATER.rows - 1), y = 10 + (FAR_WATER.h - 60) * Math.pow(u, 1.55);
    // (two places in the far rows, one in the near, each well along from the last; at each a glint as a brush lays it: one long stroke, and shorter ones by it)
    for (let k = 0; k < (u < 0.4 ? 2 : 1); k++) {
      side = (side + 0.382 + 0.12 * r()) % 1;
      const long = (70 + 190 * u) * (0.75 + 0.5 * r()), gap = 4 + 9 * u, a = 0.42 * Math.pow(1 - u, 0.8) + 0.07, x = side * FAR_WATER.w, y0 = y + k * (7 + 5 * r());
      for (const [dx, dy, l, b] of [[0, 0, 1, 1], [0.34, -1, 0.5, 0.7], [-0.26, 1.1, 0.62, 0.8], [0.2, 2.2, 0.32, 0.5]]) out.push({ x: x + (dx + 0.14 * (r() - 0.5)) * long, y: y0 + dy * gap, long: long * l, thick: (1.8 + 3.6 * u) * (0.6 + 0.4 * l), a: a * b });
    }
  }
  return out;
}
const kept = new Map<string, HTMLCanvasElement>();
function lightsIn(rgb: string): HTMLCanvasElement | null {
  const had = kept.get(rgb);
  if (had && !canvasLost(had, 'far water')) return had;
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas'), c = cv.getContext('2d');
  if (!c) return null;
  cv.width = FAR_WATER.w;
  cv.height = FAR_WATER.h;
  for (const q of farLights()) for (const at of [q.x - FAR_WATER.w, q.x, q.x + FAR_WATER.w]) {
    if (at + q.long / 2 < 0 || at - q.long / 2 > FAR_WATER.w) continue;
    const l = c.createLinearGradient(at - q.long / 2, 0, at + q.long / 2, 0);
    l.addColorStop(0, `rgba(${rgb}, 0)`); l.addColorStop(0.35, `rgba(${rgb}, ${q.a})`); l.addColorStop(0.6, `rgba(${rgb}, ${q.a * 0.8})`); l.addColorStop(1, `rgba(${rgb}, 0)`);
    c.fillStyle = l;
    // (a brush's stroke: thin at both ends, its under side flatter)
    c.beginPath();
    c.moveTo(at - q.long / 2, q.y);
    c.quadraticCurveTo(at, q.y - q.thick * 1.3, at + q.long / 2, q.y);
    c.quadraticCurveTo(at, q.y + q.thick * 0.7, at - q.long / 2, q.y);
    c.fill();
  }
  if (kept.size > 1) kept.clear();
  kept.set(rgb, cv);
  return cv;
}
/** lay them from y down to the view's foot, moving with the strip (`light`: #rrggbb; `x0`: where one of its copies begins), at scale s */
export function drawFarLights(ctx: CanvasRenderingContext2D, light: string, x0: number, y: number, vw: number, vh: number, s: number): void {
  const h = Math.min(FAR_WATER.h * s, vh - y);
  if (h <= 0) return;
  const c = lightsIn([1, 3, 5].map((i) => parseInt(light.slice(i, i + 2), 16)).join(', ')), w = FAR_WATER.w * s;
  if (!c) return;
  for (let x = x0 - Math.ceil(x0 / w) * w; x < vw; x += w) ctx.drawImage(c, 0, 0, c.width, h / s, x, y, w, h);
}
