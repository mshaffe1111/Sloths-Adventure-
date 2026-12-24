/**
 * darkTops: WHERE IT GLOWS HE CAN STAND (ENG-LIGHT; the lead, 12-23, on 6-9: the tops he must land on were dark green on darker green). In an hour of World 6's own
 * (skyHours.ts) every top under the dark veil keeps a thin line of light along its edge, with a little moss in it that glows; one look for bank, root, board and deck.
 * It is laid OVER the veil, so it is as bright in the deepest dark as anywhere, and by the engine's own light query (lightField.ts) it goes out where light falls: under a
 * leaf let open, round a pod, round him. One small baked strip, stamped along each top; where the light is the same the stamps are one.
 */
import { canvasLost } from './canvasLost.ts';

export interface DarkTop { x: number; y: number; width: number; height: number; type: string; art?: string; bed?: true; broken?: boolean; tide?: 'out' | 'under'; mud?: object; bars?: true }
/** `from`..`full`: how lit a place is (0..1) where the rim is at its full, and where it is gone; `step`: how far apart that is asked (px); `end`: it thins out over this much
 *  at each end; `breath`: in a night whose light he brings himself (6-6's pods are the light, and find the way) it is only a breath, and
 *  on the banks alone (`earth`: ground this deep), never on a root or a board over the gray: to be shown the next one is that night's game (DIRECT-58) */
export const DARK_TOPS = { full: 0.72, gone: 0.96, step: 28, end: 22, breath: 0.3, earth: 140 } as const;
/** the strip (world px), and how far down it a top's own edge lies */
export const RIM = { w: 420, h: 34, edge: 16 } as const;
const DENSITY = 2;

/** how much of the rim shows where it is this lit */
export function rimAt(lit: number): number {
  const u = Math.max(0, Math.min(1, (DARK_TOPS.gone - lit) / (DARK_TOPS.gone - DARK_TOPS.full)));
  return u * u * (3 - 2 * u);
}
const without = (open: Array<[number, number]>, a: number, b: number): Array<[number, number]> => open.flatMap(([l, r]) => (a >= r || b <= l ? [[l, r]] : [[l, a], [b, r]]) as Array<[number, number]>).filter(([l, r]) => r - l > 24);
/** a water as it lies now: its two ends and its top */
export interface DarkWater { x0: number; x1: number; y: number }
/** the parts of a top the glow may promise him: none under a higher ground over it, none of a water's bed or a floor the tide is over; nor of what breaks, throws or moves
 *  under him (only 'solid'), nor of what a piece of the stage's own is (`kit`: an animal's back sinks, a mud wall is dug away), nor the top of root bars: it is over his reach by rule */
export function openTop(p: DarkTop, all: readonly DarkTop[], waters: readonly DarkWater[] = []): Array<[number, number]> {
  if (p.type !== 'solid' || p.art === 'kit' || p.bars || p.bed || p.broken || p.mud || p.tide === 'under') return [];
  let open: Array<[number, number]> = [[p.x, p.x + p.width]];
  for (const q of all) {
    if (q === p || q.broken || q.y >= p.y || q.y + q.height <= p.y - 2 || q.x >= p.x + p.width || q.x + q.width <= p.x) continue;
    open = without(open, q.x, q.x + q.width);
  }
  // (nor anything under a water's top, whatever it is called: a bed under plain gray is not marked `bed`, and glowed, a line of grass at the bottom of the water that costs him
  //  a heart: SCOUT-W6, 12-23)
  for (const w of waters) if (p.y > w.y) open = without(open, w.x0, w.x1);
  return open;
}

let strip: HTMLCanvasElement | null = null;
function rimStrip(): HTMLCanvasElement | null {
  if (strip && !canvasLost(strip, 'dark tops')) return strip;
  if (typeof document === 'undefined') return null;
  const cv = document.createElement('canvas'), g = cv.getContext('2d');
  if (!g) return null;
  cv.width = RIM.w * DENSITY;
  cv.height = RIM.h * DENSITY;
  g.scale(DENSITY, DENSITY);
  // (the moss ENG-W6LEAF gave 6-9's roots, 920c06765, the lead's yes: a soft light on the edge, short moss standing in it, a pale rim under it. Here it repeats, and lies on
  //  every top)
  const y = RIM.edge, soft = g.createLinearGradient(0, 0, 0, RIM.h);
  for (const [u, a] of [[0, 0], [0.24, 0.1], [0.47, 0.32], [0.72, 0.1], [1, 0]] as const) soft.addColorStop(u, `rgba(168, 232, 138, ${a})`);
  g.fillStyle = soft;
  g.fillRect(0, 0, RIM.w, RIM.h);
  let seed = 5;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  g.lineCap = 'round';
  g.lineWidth = 2;
  for (let x = 2.5; x < RIM.w; x += 5) {
    const up = 2 + r() * 5, lean = (r() - 0.5) * 4;
    g.strokeStyle = `rgba(206, 246, 150, ${(0.6 + 0.3 * r()).toFixed(3)})`;
    g.beginPath();
    g.moveTo(x, y + 1);
    g.lineTo(Math.max(1, Math.min(RIM.w - 1, x + lean)), y - up);
    g.stroke();
  }
  g.fillStyle = 'rgba(214, 250, 160, 0.9)';
  g.fillRect(0, y + 0.2, RIM.w, 2.6);
  return (strip = cv);
}
/** bake it as a dark stage starts, never in play */
export function warmDarkTops(): void { rimStrip(); }

/** lay them over the veil (view px): `lit`: how lit a world point is; `a`: how much of them there is; `ownLight`: the night he lights himself */
export function drawDarkTops(ctx: CanvasRenderingContext2D, tops: readonly DarkTop[], v: { x: number; y: number; w: number; h: number }, lit: (x: number, y: number) => number, a: number, ownLight = false, waters: readonly DarkWater[] = []): void {
  if (ownLight) a *= DARK_TOPS.breath;
  if (a <= 0.01) return;
  const c = rimStrip();
  if (!c) return;
  const was = ctx.globalAlpha, q0 = ctx.imageSmoothingQuality, { step, end } = DARK_TOPS;
  ctx.imageSmoothingQuality = 'low';
  for (const p of tops) {
    if (ownLight && p.height < DARK_TOPS.earth) continue;
    if (p.y < v.y - RIM.h || p.y > v.y + v.h + RIM.h || p.x > v.x + v.w || p.x + p.width < v.x) continue;
    for (const [l, r] of openTop(p, tops, waters)) {
      const lay = (x0: number, x1: number, k: number) => {
        if (k < 0.02) return;
        ctx.globalAlpha = was * k;
        for (let x = x0; x < x1 - 0.01; ) {
          const u = ((x % RIM.w) + RIM.w) % RIM.w, w = Math.min(x1 - x, RIM.w - u);
          ctx.drawImage(c, u * DENSITY, 0, w * DENSITY, c.height, x - v.x, p.y - RIM.edge - v.y, w, RIM.h);
          x += w;
        }
      };
      // (its two ends thin out in a few steps; between them it is asked how lit it is every `step`, and like stretches are laid as one)
      let from = NaN, k = 0;
      const x1 = Math.min(r, v.x + v.w + step);
      for (let x = l + Math.max(0, Math.floor((v.x - l) / step)) * step; x < x1; ) {
        const near = Math.min(x - l, r - x), n = Math.min(r, x + (near < end || r - x - step < end ? 5 : step)), m = (x + n) / 2, thin = Math.min(1, (Math.min(m - l, r - m) + 2) / end);
        const q = Math.round(a * rimAt(lit(m, p.y)) * thin * 24) / 24;
        if (q !== k) { if (!Number.isNaN(from)) lay(from, x, k); from = x; k = q; }
        x = n;
        if (x >= x1 - 0.01 && !Number.isNaN(from)) lay(from, x, k);
      }
    }
  }
  ctx.globalAlpha = was;
  ctx.imageSmoothingQuality = q0;
}
