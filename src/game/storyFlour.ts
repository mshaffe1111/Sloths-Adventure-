/**
 * storyFlour — DOT WHITE WITH FLOUR, from beak to tail (the ending: "I fell into the cookhouse. Into the flour. All of it."). Matt's own sheet, four poses, unused since 10-31; till 12-24 she came out of
 * it in her usual green. The same bird, as big as she always is: only the painting is another.
 */
import { trackAtlas } from './atlasLoader.ts';
import type { DotPose } from './dotSprite.ts';

const SHEET = new URL('../assets/w6to10/gemini/story21-dot-flour.webp', import.meta.url).href;
/** on the sheet: box, the middle of her body in it, and which way she looks */
const AT = { puff: [0, 0, 459, 384, 190, 195, -1], sneeze: [463, 0, 459, 431, 235, 220, -1], stand: [926, 0, 295, 391, 140, 200, 1], sulk: [1225, 0, 353, 380, 190, 190, -1] } as const;
type Pose = keyof typeof AT;
const OF: Partial<Record<DotPose, Pose>> = { cheer: 'sneeze', sad: 'sulk', perch: 'stand', puzzled: 'stand' };
/** the sheet to scene units: her body as wide as her green one's */
const K = 0.29;
let im: HTMLImageElement | null = null, ready = false;
export function loadFlour(): boolean {
  if (!im && typeof Image !== 'undefined') { const q = (im = new Image()); trackAtlas(q, SHEET, () => { ready = true; }, () => { im = null; }, () => { im = null; ready = false; }); }
  return ready;
}
export function drawFlouryDot(ctx: CanvasRenderingContext2D, pose: DotPose, x: number, y: number, k: number, face: 1 | -1, t: number): void {
  if (!loadFlour()) return;
  const p = OF[pose] ?? 'puff', [sx, sy, sw, sh, mx, my, looks] = AT[p], flap = p === 'puff' || p === 'sneeze' ? Math.sin(t * 26) * 0.02 : 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(K * k * (looks === face ? 1 : -1), K * k * (1 + flap)); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im!, sx, sy, sw, sh, -mx, -my, sw, sh); ctx.restore();
}
