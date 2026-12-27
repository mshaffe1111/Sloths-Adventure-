/**
 * millPipe — 6-7's WATER PIPE (ART-W6; mill-pipe.webp; how it is made: reference/art/w6-mill-pipe/pipe.py on t-art-w6): the mill's own old bamboo, bound with cord at its joints, crooks of old wood
 * where it turns, moss on it. Where the cane is split you see into it: dark while its wheel stands, and once that is turned, water. A split is a hole in the picture and the water runs behind it, so no
 * frame clips, strokes or makes a gradient. Drawn from the points a wheel is laid with (wheels.ts WheelRow.pipe); nothing here moves them.
 */
import { trackAtlas } from './atlasLoader.ts';
import type { WaterView } from './openWaterArt.ts';
import { along } from './lookAlong.ts';
import AT from '../assets/w6/mill-pipe.json' with { type: 'json' };

export const MILL_PIPE_URL = new URL('../assets/w6/mill-pipe.webp', import.meta.url).href;
type G = CanvasRenderingContext2D;
type P = readonly [number, number];
/** in the picture x, y, w, h; its box in the game's px x, y, w, h */
const PARTS = AT as unknown as Record<string, readonly number[]>;
let im: HTMLImageElement | null = null, there = false;
/** each part cut out ONCE, into a small canvas of its own, as the picture comes in: the sheet is never read in a frame */
const cuts = new Map<string, HTMLCanvasElement>();
export function loadMillPipe(): boolean {
  if (im || typeof Image === 'undefined') return there;
  const img = (im = new Image());
  trackAtlas(img, MILL_PIPE_URL, () => {
    for (const [n, p] of Object.entries(PARTS)) { const c = document.createElement('canvas'); c.width = p[2]; c.height = p[3]; c.getContext('2d')?.drawImage(img, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]); cuts.set(n, c); }
    there = true;
  }, () => { im = null; }, () => { im = null; there = false; cuts.clear(); });
  return there;
}
const put = (g: G, n: string, x: number, y: number, ky = 1) => { const c = cuts.get(n), p = PARTS[n]; if (c) g.drawImage(c, x + p[4], y + p[5] * ky, p[6], p[7] * ky); };
/** `len` px of a part 120 long, from `from` px into it, laid from (x, y) on along its own way */
const run = (g: G, n: string, up: boolean, x: number, y: number, from: number, len: number) => {
  const c = cuts.get(n), p = PARTS[n]; if (!c || len <= 0) return;
  const s = c.width / p[6];
  if (up) g.drawImage(c, 0, from * s, c.width, len * s, x + p[4], y, p[6], len); else g.drawImage(c, from * s, 0, len * s, c.height, x, y + p[5], len, p[7]);
};
/** a cane's length (px), how far a crook reaches from its corner, how fast the water goes by (px/s) */
export const CANE = { len: 120, crook: 33, flow: 130 } as const;
/** which cane comes next: split, split a little, whole */
const NEXT = [0, 1, 0, 2, 1, 0, 2] as const;

/** the whole pipe: `at` how far along it each point lies, `wet` how far its water has run, the head of it bright */
export function drawMillPipe(g: G, pts: readonly P[], at: readonly number[], wet: number, time: number, v: WaterView): void {
  if (!loadMillPipe()) return;
  const last = pts.length - 1, L = CANE.len, sees = (x0: number, y0: number, x1: number, y1: number) => x1 > v.x0 && x0 < v.x1 && y1 > v.y0 && y0 < v.y1;
  for (let i = 0; i < last; i++) {
    const [ax, ay] = pts[i], [bx, by] = pts[i + 1], up = Math.abs(by - ay) > Math.abs(bx - ax), long = at[i + 1] - at[i], fwd = up ? by > ay : bx > ax, x = Math.min(ax, bx), y = Math.min(ay, by);
    if (!sees(x - 34, y - 34, Math.max(ax, bx) + 34, Math.max(ay, by) + 34)) continue;
    // (from its upper or left end; a crook covers its corner)
    const cut0 = i > 0 ? CANE.crook : 0, cut1 = i + 1 < last ? CANE.crook : 0, s0 = fwd ? cut0 : cut1, s1 = long - (fwd ? cut1 : cut0), ran = Math.max(0, Math.min(long, wet - at[i])), w0 = fwd ? 0 : long - ran, w1 = fwd ? ran : long, slip = (((time * CANE.flow * (fwd ? 1 : -1)) % L) + L) % L;
    const lo = (up ? v.y0 - y : v.x0 - x) - L, hi = up ? v.y1 - y : v.x1 - x;
    for (let s = s0, k = 0; s < s1; s += L, k++) {
      if (s < lo || s > hi) continue;
      const len = Math.min(L, s1 - s), px = up ? x : x + s, py = up ? y + s : y, kind = len < 104 ? 2 : NEXT[(k + i * 3 + Math.round((ax + ay) / 7)) % NEXT.length];
      if (kind < 2) {
        run(g, up ? 'inV' : 'inH', up, px, py, 0, len);
        // (the water behind the split: two ends of the one endless length)
        for (let a = Math.max(s, w0), end = Math.min(s + len, w1); a < end - 0.01;) { const f = (((a - slip) % L) + L) % L, n = Math.min(end - a, L - f); run(g, up ? 'waterV' : 'waterH', up, up ? x : x + a, up ? y + a : y, f, n); a += Math.max(n, 0.5); }
      }
      run(g, (up ? 'v' : 'h') + kind, up, px, py, 0, len);
      const mid = s + L / 2, lit = kind < 2 ? Math.max(0, Math.min(1, (fwd ? w1 - mid : mid - w0) / 50 + 0.5)) : 0;
      if (lit > 0 && ran > 0) { const was = g.globalAlpha; g.globalAlpha = was * lit * (0.86 + 0.14 * Math.sin(time * 2.3 + k)); run(g, (up ? 'litV' : 'litH') + kind, up, px, py, 0, len); g.globalAlpha = was; }
    }
  }
  for (let i = 1; i < last; i++) {
    const [x, y] = pts[i]; if (!sees(x - 50, y - 50, x + 50, y + 50)) continue;
    const to = [pts[i - 1], pts[i + 1]], down = to.some((q) => q[1] > y + 1), right = to.some((q) => q[0] > x + 1);
    put(g, (down ? 'd' : 'u') + (right ? 'r' : 'l'), x, y);
  }
  const [fx, fy] = pts[0]; if (sees(fx - 40, fy - 44, fx + 40, fy + 30)) put(g, 'hopper', fx, fy);
  const [ex, ey] = pts[last], [qx, qy] = pts[last - 1];
  if (sees(ex - 40, ey - 40, ex + 40, ey + 40)) {
    const stands = Math.abs(ey - qy) > Math.abs(ex - qx), full = wet >= at[last] - 1;
    if (stands) { put(g, 'mouthU', ex, ey, ey < qy ? 1 : -1); if (full && ey < qy) put(g, 'well', ex, ey - 4, 1 + 0.16 * Math.sin(time * 7)); }
    else { g.save(); g.translate(ex, ey); if (ex < qx) g.scale(-1, 1); put(g, 'mouthR', 0, 0); if (full) { g.rotate(Math.PI / 2); put(g, 'well', 0, -4, 1 + 0.16 * Math.sin(time * 7)); } g.restore(); }
  }
  if (wet > 0 && wet < at[last]) { const [x, y] = along({ pts: pts as P[], at: at as number[] }, wet); put(g, 'head', x, y, 1 + 0.12 * Math.sin(time * 30)); }
}
