/**
 * swoopLeafArt — THE LEAF HE HANGS FROM, in paint (8-6; ENG-SWIM's drawCanopy in swoopRig.ts, ART-W6's pictures: reference/art/w8-leaf/leaf.py on t-art-w6): eight steps from furled to open, the nearest one
 * drawn to the very size the rig asks for. The two stems to his hands are drawn here, for his hands turn under it.
 */
import AT from '../assets/w8/canopy.json' with { type: 'json' };
import { trackAtlas } from './atlasLoader.ts';

const URL_ = new URL('../assets/w8/canopy.webp', import.meta.url).href, STEPS = AT.steps, HI = AT.hi;
let pic: HTMLImageElement | null = null, asked = false;
export function canopyReady(): boolean {
  if (!asked && typeof Image !== 'undefined') { asked = true; const im = new Image(); trackAtlas(im, URL_, () => { pic = im; }, () => { asked = false; }, () => { pic = null; asked = false; }); }
  return !!pic;
}
/** his hands at (0, 0), its top up the page: `o` how far open, `w` its half width, `h` its top and `r` its rim over his hands (px), `apart` his hands' half distance, `turn` how far they are turned under it, `flap` a
 *  tremble of its rim */
export function paintCanopy(ctx: CanvasRenderingContext2D, o: number, w: number, h: number, r: number, apart: number, flap: number, turn: number, /** its two stems: 1 to his hands, less drawn up into it, 0 none (nobody holds it) */ held = 1): void {
  let s = STEPS[0]; for (const q of STEPS) if (Math.abs(q.o - o) < Math.abs(s.o - o)) s = q;
  const [x, y, pw, ph] = s.box, kx = w / s.wh[0], ky = h / s.wh[1], k = Math.max(0, Math.min(1, o));
  // (out of the splits between its lobes, where they grow from its ribs)
  const stems = () => {
    if (held <= 0.02) return;
    for (const [lw, col] of [[5.2, '#16301f'], [3, '#6f9a45'], [1.1, '#bfdc83']] as const) {
      ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
      for (const q of [-1, 1]) { const hx = q * apart * Math.cos(turn), hy = q * apart * Math.sin(turn); const ex = k < 0.3 ? q * w * 0.56 : w * (q < 0 ? -0.565 : 0.745), ey = -r - (k < 0.3 ? 0 : 15 * k), up = 1 - held; ctx.moveTo(hx + (ex - hx) * up, hy + (ey - hy) * up); ctx.quadraticCurveTo(hx + q * w * 0.2 + (ex - hx - q * w * 0.2) * up, -r * 0.55 + (ey + r * 0.55) * up, ex, ey); }
      ctx.stroke();
    }
  };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (k < 0.3) stems();
  ctx.save(); ctx.transform(1, 0, flap * 0.02 * k, 1 + flap * 0.025 * k, 0, 0); ctx.drawImage(pic!, x, y, pw, ph, (-s.org[0] / HI) * kx, (-s.org[1] / HI) * ky, (pw / HI) * kx, (ph / HI) * ky); ctx.restore();
  if (k >= 0.3) stems();
  ctx.restore();
}
