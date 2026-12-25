/**
 * swoopFar — THE LIT WINDOW in its far tree, and THE BOUGH THAT THROWS HIM, in paint (8-6; ENG-SWIM's drawWindow, ART-W6's pictures: reference/art/w8-great/far.py on t-art-w6). The gray stand-ins are drawn
 * until the picture is in.
 */
import AT from '../assets/w8/far.json' with { type: 'json' };
import { trackAtlas } from './atlasLoader.ts';
import { hemReady, layCrown } from './swoopTops.ts';

const URL_ = new URL('../assets/w8/far.webp', import.meta.url).href, PARTS = AT.parts as unknown as Record<'tree' | 'window' | 'bough' | 'look' | 'walk', readonly [number, number, number, number]>, HT = AT.treeHi, [HX, HY] = AT.hole;
let pic: HTMLImageElement | null = null, asked = false;
export function farReady(): boolean {
  if (!asked && typeof Image !== 'undefined') { asked = true; const im = new Image(); trackAtlas(im, URL_, () => { pic = im; }, () => { asked = false; }, () => { pic = null; asked = false; }); }
  return !!pic && hemReady();
}
/** HOW SHE GOES TO AND FRO in there (s): across, out of sight, back, stands and looks out, and on. `at` -1 to 1 over the opening (past them: not to be seen), `out` 0 to 1 how far she has turned to the window */
export function pacing(t: number): { at: number; out: number; step: number; way: 1 | -1 } {
  const S = [6.5, 1.6, 3.4, 3.2, 3.4, 1.6], all = S.reduce((a, b) => a + b, 0); let u = t % all, i = 0; while (u > S[i]) u -= S[i++];
  const k = u / S[i], soft = (v: number) => Math.max(0, Math.min(1, v)), at = i === 0 ? -1.9 + 3.8 * k : i === 1 ? 1.9 : i === 2 ? 1.9 * (1 - k * (2 - k)) : i === 3 ? 0 : i === 4 ? -1.9 * k * k : -1.9;
  return { at, way: i < 2 ? 1 : -1, out: i === 3 ? Math.min(soft(u / 0.6), soft((S[3] - u) / 0.6)) : 0, step: i === 1 || i === 3 || i === 5 ? 0 : t };
}
/** the tree with its window at (x, y): always there; `k` how plainly the light is seen (0 to 1). WHO WALKS THERE IS ONLY A SHAPE (the lead, 12-24, long before he knows her), and has no face. One candle's light, no more */
export function paintWindow(ctx: CanvasRenderingContext2D, x: number, y: number, k: number, t: number): void { const w = pacing(t); treeWithWindow(ctx, x, y, 1, k, t, { at: w.at, turned: w.out, step: w.step, bob: 0.9, way: w.way }); }
/** THE SAME WINDOW, NEAR (swoopQuiet.ts drawNearWindow, whose rules these are): where she is (0 to 1 across it, past them out of sight), how far turned to him, whether she walks */
export function paintNearWindow(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, f: { at: number; turned: number; there: number; steps: boolean }, /** the way she goes: 1 to the right */ way: 1 | -1): void {
  treeWithWindow(ctx, x, y, 2.3, 1, t, f.there ? { at: (2 * f.at - 1) * 1.25 * (1 - 0.7 * f.turned), turned: f.turned, step: f.steps ? t : 0, bob: 0.9, way } : null);
}
interface She { at: number; turned: number; step: number; bob: number; way: 1 | -1 }
/** HER OUTLINE, standing, from the front, wings folded round her: about 155 high, her middle at (0, 0) (she.py). The same one in the window, behind him at the end, and folded in flight (swoopArt.ts wings) */
export function sheStands(ctx: CanvasRenderingContext2D): void {
  const q = AT.she as unknown as ReadonlyArray<readonly [number, number]>, n = q.length, mid = (i: number) => [(q[i % n][0] + q[(i + 1) % n][0]) / 2, (q[i % n][1] + q[(i + 1) % n][1]) / 2] as const;
  ctx.beginPath(); ctx.moveTo(...mid(n - 1)); for (let i = 0; i < n; i++) ctx.quadraticCurveTo(q[i][0], q[i][1], ...mid(i)); ctx.closePath();
}
/** SHE, by hand (she.py): from the side as she walks, and from the front, broad, looking out; between the two she turns */
function she_(ctx: CanvasRenderingContext2D, s: She): void {
  const look = s.turned > 0.5, [x, y, w, h] = PARTS[look ? 'look' : 'walk'], W = 72, H = 172, turn = look ? 0.55 + 0.45 * (2 * s.turned - 1) : 1 - 0.8 * s.turned;
  ctx.save(); ctx.scale(turn * (look ? 1 : s.way), 1); ctx.drawImage(pic!, x, y, w, h, -W / 2, -H / 2, W, H); ctx.restore();
}
function treeWithWindow(ctx: CanvasRenderingContext2D, x: number, y: number, big: number, k: number, t: number, she: She | null): void {
  const [tx, ty, tw, th] = PARTS.tree, [wx, wy, ww, wh] = PARTS.window, W = 30, H = 66, g = ctx.globalAlpha;
  ctx.save(); ctx.translate(x, y); ctx.scale(big, big); ctx.drawImage(pic!, tx, ty, tw, th, -HX, -HY, tw / HT, th / HT);
  // (the opening: dark when there is nobody to be seen)
  const hole = () => { ctx.save(); ctx.scale(0.88, 1.1); ctx.beginPath(); ctx.moveTo(0, -24.5); ctx.bezierCurveTo(5, -16, 11, -9, 11.5, 2); ctx.bezierCurveTo(11, 12, 6, 20, 0, 23.5); ctx.bezierCurveTo(-7, 20, -11.5, 12, -12.5, 2); ctx.bezierCurveTo(-11.5, -9, -6, -16, 0, -24.5); ctx.restore(); };
  ctx.fillStyle = '#0a1222'; hole(); ctx.fill();
  if (k > 0) {
    const flick = 1 + 0.05 * Math.sin(t * 7.3) + 0.04 * Math.sin(t * 12.7);
    ctx.globalAlpha = g * k; const l = ctx.createRadialGradient(0, 6, 8, 0, 4, 84); l.addColorStop(0, `rgba(240, 222, 172, ${(0.34 * flick).toFixed(3)})`); l.addColorStop(0.4, `rgba(226, 206, 160, ${(0.1 * flick).toFixed(3)})`); l.addColorStop(1, 'rgba(220, 200, 160, 0)'); ctx.fillStyle = l; ctx.fillRect(-84, -80, 168, 168);
    ctx.save(); hole(); ctx.clip();
    const s = ctx.createRadialGradient(0, 14, 2, 0, 8, 34 * flick); s.addColorStop(0, '#fdf3d0'); s.addColorStop(0.45, '#ecd79c'); s.addColorStop(1, '#8f7850'); ctx.fillStyle = s; ctx.fillRect(-20, -30, 40, 60);
    if (she) { ctx.translate(she.at * 11, 3 - Math.abs(Math.sin(she.step * 3.1)) * she.bob); ctx.rotate(Math.sin(she.step * 3.1) * 0.03); ctx.scale(0.235, 0.235); she_(ctx, she); }
    ctx.restore();
  }
  ctx.globalAlpha = g; ctx.drawImage(pic!, wx, wy, ww, wh, -W / 2, -H / 2, W, H); ctx.restore();
}
/** the bough along a crown, its root in the leaves at x0, its leafy tip at x1, he stands on it at `y`. `load` 0 to 1: how far his weight has bent it; `gone` s since it threw him (none: under 0) */
export function paintBough(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, load: number, gone: number): void {
  const [sx, sy, w, h] = PARTS.bough, W = x1 - x0, H = (h / w) * W, whip = gone >= 0 && gone < 1.6 ? -0.2 * Math.exp(-gone * 3.2) * Math.cos(gone * 21) : 0;
  ctx.save(); ctx.translate(x0 + 14, y + 12); ctx.rotate(0.07 * load + whip); ctx.drawImage(pic!, sx, sy, w, h, -14, -H * 0.62, W, H); ctx.restore();
  // (its root comes out of the leaves)
  layCrown(ctx, 'mangrove', x0 + 6, y - 10, 0.3, 0, true); layCrown(ctx, 'bush', x0 + 30, y + 6, 0.24, 0);
}
