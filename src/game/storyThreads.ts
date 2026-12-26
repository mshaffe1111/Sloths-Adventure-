/**
 * storyThreads — THE GLOWWORMS OVER WORLD 3'S STORY PICTURES: "They hung from the ceiling in long threads, and each one hummed" (the lead, 12-24, in place of code-drawn dots and flat cones). World 3's own
 * painted strand (3-4's, humArtData.ts), hung from the top of the picture, however tall the screen; each brightens in its own time. Its foot fades out, cut once as the picture comes in, never in a frame.
 */
import { trackAtlas } from './atlasLoader.ts';
import { canvasLost } from './canvasLost.ts';
import { HUM_PIC, HUM_URLS } from './humArtData.ts';

/** where each hangs (share of the width), how long (share of the height over the ground), how big it is drawn: near ones and far ones */
const HANG: ReadonlyArray<readonly [x: number, len: number, k: number]> = [
  [0.04, 0.5, 0.3], [0.13, 0.27, 0.18], [0.22, 0.38, 0.23], [0.36, 0.2, 0.17], [0.47, 0.31, 0.21], [0.58, 0.18, 0.17], [0.68, 0.42, 0.26], [0.78, 0.25, 0.18], [0.87, 0.34, 0.22], [0.96, 0.54, 0.3],
];
/** a strand is cut to this height (px of its picture), its foot faded over the last of it, at this share of its size */
const CUT = 1500, FADE = 330, BAKE = 0.6;
let im: HTMLImageElement | null = null, ready = false, strand: HTMLCanvasElement | null = null;
export function loadThreads(): boolean {
  if (!im && typeof Image !== 'undefined') { const q = (im = new Image()); trackAtlas(q, HUM_URLS.thread, () => { ready = true; }, () => { im = null; }, () => { im = null; ready = false; }); }
  return ready;
}
function bake(): HTMLCanvasElement | null {
  if (strand && !canvasLost(strand, 'story threads')) return strand;
  if (!loadThreads() || typeof document === 'undefined') return null;
  const c = document.createElement('canvas'), g = ((c.width = Math.round(HUM_PIC.thread.w * BAKE)), (c.height = Math.round(CUT * BAKE)), c.getContext('2d')); if (!g) return null;
  g.imageSmoothingQuality = 'high'; g.drawImage(im!, 0, 0, HUM_PIC.thread.w, CUT, 0, 0, c.width, c.height);
  const f = g.createLinearGradient(0, c.height - FADE * BAKE, 0, c.height); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = f; g.fillRect(0, c.height - FADE * BAKE, c.width, FADE * BAKE);
  return (strand = c);
}
/** `ceiling`: the top of the picture; `floor`: the ground */
export function drawThreads(ctx: CanvasRenderingContext2D, w: number, ceiling: number, floor: number, t: number): void {
  const c = bake(); if (!c) return;
  ctx.save();
  for (const [i, [x, len, k]] of HANG.entries()) {
    // (its foot always whole: a shorter one is let down less, the rest of it over the ceiling)
    const W = HUM_PIC.thread.w * k, H = CUT * k, end = ceiling + len * (floor - ceiling), sway = Math.sin(t * 0.5 + i * 1.9) * 2;
    ctx.globalAlpha = 0.5 + 0.28 * k + 0.22 * Math.sin(t * 0.9 + i * 2.4);
    for (let y = end - H; ; y -= H - FADE * k) { ctx.drawImage(c, x * w - W / 2 + sway, y, W, H); if (y <= ceiling) break; }
  }
  ctx.restore();
}
