/**
 * swoopFar — THE LIT WINDOW in its far tree, and THE BOUGH THAT THROWS HIM, in paint (8-6; ENG-SWIM's drawWindow, ART-W6's pictures: reference/art/w8-great/far.py on t-art-w6). The gray stand-ins are drawn
 * until the picture is in.
 */
import AT from '../assets/w8/far.json' with { type: 'json' };
import { trackAtlas } from './atlasLoader.ts';
import { hemReady, layCrown } from './swoopTops.ts';

const URL_ = new URL('../assets/w8/far.webp', import.meta.url).href, PARTS = AT.parts as unknown as Record<'tree' | 'window' | 'bough', readonly [number, number, number, number]>, HT = AT.treeHi, [HX, HY] = AT.hole;
let pic: HTMLImageElement | null = null, asked = false;
export function farReady(): boolean {
  if (!asked && typeof Image !== 'undefined') { asked = true; const im = new Image(); trackAtlas(im, URL_, () => { pic = im; }, () => { asked = false; }, () => { pic = null; asked = false; }); }
  return !!pic && hemReady();
}
/** the tree with its window at (x, y): always there; `k` how plainly the light is seen (0 to 1), `walk` 0 to 1 where somebody is on the way across, `bob` his step */
export function paintWindow(ctx: CanvasRenderingContext2D, x: number, y: number, k: number, walk: number, bob: number): void {
  const [tx, ty, tw, th] = PARTS.tree, [wx, wy, ww, wh] = PARTS.window, W = 50, H = (wh / ww) * W, g = ctx.globalAlpha;
  ctx.drawImage(pic!, tx, ty, tw, th, x - HX, y - HY, tw / HT, th / HT);
  ctx.save(); ctx.translate(x, y);
  // (dark glass when nobody is to be seen)
  ctx.fillStyle = '#0c1526'; ctx.beginPath(); ctx.ellipse(0, 0, W * 0.36, H * 0.37, 0, 0, 7); ctx.fill();
  if (k > 0) {
    ctx.globalAlpha = g * k;
    const l = ctx.createRadialGradient(0, 0, 12, 0, 0, 120); l.addColorStop(0, 'rgba(255, 206, 112, 0.55)'); l.addColorStop(0.35, 'rgba(255, 190, 96, 0.2)'); l.addColorStop(1, 'rgba(255, 180, 90, 0)'); ctx.fillStyle = l; ctx.fillRect(-120, -120, 240, 240);
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, W * 0.37, H * 0.38, 0, 0, 7); ctx.clip();
    const s = ctx.createRadialGradient(0, 4, 3, 0, 0, 26); s.addColorStop(0, '#fff0b4'); s.addColorStop(1, '#ffc55e'); ctx.fillStyle = s; ctx.fillRect(-W, -H, 2 * W, 2 * H);
    const at = -21 + 42 * walk; ctx.fillStyle = '#4a3420'; const step = 3 * Math.sin(bob * 2.1);
    // (somebody in a cloak: head, shoulders, hem, and the feet under it one after the other)
    ctx.beginPath(); ctx.arc(at, -8 - bob, 5.6, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(at - 3, -5 - bob); ctx.quadraticCurveTo(at - 8, -1, at - 8.5, 17); ctx.lineTo(at + 8.5, 17); ctx.quadraticCurveTo(at + 8, -1, at + 3, -5 - bob); ctx.fill(); ctx.fillRect(at - 5 + step, 15, 4, 8); ctx.fillRect(at + 1 - step, 15, 4, 8);
    ctx.restore();
  }
  ctx.globalAlpha = g * (0.45 + 0.55 * k); ctx.drawImage(pic!, wx, wy, ww, wh, -W / 2, -H / 2, W, H); ctx.restore();
}
/** the bough along a crown, its root in the leaves at x0, its leafy tip at x1, he stands on it at `y`. `load` 0 to 1: how far his weight has bent it; `gone` s since it threw him (none: under 0) */
export function paintBough(ctx: CanvasRenderingContext2D, x0: number, x1: number, y: number, load: number, gone: number): void {
  const [sx, sy, w, h] = PARTS.bough, W = x1 - x0, H = (h / w) * W, whip = gone >= 0 && gone < 1.6 ? -0.2 * Math.exp(-gone * 3.2) * Math.cos(gone * 21) : 0;
  ctx.save(); ctx.translate(x0 + 14, y + 12); ctx.rotate(0.07 * load + whip); ctx.drawImage(pic!, sx, sy, w, h, -14, -H * 0.62, W, H); ctx.restore();
  // (its root comes out of the leaves)
  layCrown(ctx, 'mangrove', x0 + 6, y - 10, 0.3, 0, true); layCrown(ctx, 'bush', x0 + 30, y + 6, 0.24, 0);
}
