/**
 * swoopBreathArt — THE WARM BREATH in paint (8-6; ENG-SWIM's drawBreath, ART-W6's picture: reference/art/w8-breath/breath.py on t-art-w6): a soft column with no hard side, wisps that go up in it with the
 * breath, leaves lit warm from below, dust. What it tells him, and when, is swoopBreath.ts's: this only draws it.
 */
import AT from '../assets/w8/breath.json' with { type: 'json' };
import { trackAtlas } from './atlasLoader.ts';
import { drawLeafBit } from './leafSprites.ts';

const URL_ = new URL('../assets/w8/breath.webp', import.meta.url).href, PARTS = AT.parts as unknown as Record<string, readonly [number, number, number, number]>;
let pic: HTMLImageElement | null = null, asked = false;
export function breathReady(): boolean {
  if (!asked && typeof Image !== 'undefined') { asked = true; const im = new Image(); trackAtlas(im, URL_, () => { pic = im; }, () => { asked = false; }, () => { pic = null; asked = false; }); }
  return !!pic;
}
const frac = (v: number) => ((v % 1) + 1) % 1;
/** over the hollow whose middle is (mid, y) and which is `w` wide, `high` up; `k` how bright it is (0 to 1), `air` how far what floats in it has risen, all told (breaths) */
export function paintBreath(ctx: CanvasRenderingContext2D, mid: number, y: number, w: number, high: number, k: number, air: number, t: number): void {
  const g = ctx.globalAlpha, tall = high + 60;
  if (k > 0) {
    // warm on the rim it comes over
    const l = ctx.createRadialGradient(0, 0, 0.05, 0, 0, 1); l.addColorStop(0, `rgba(255, 214, 140, ${(0.5 * k).toFixed(3)})`); l.addColorStop(1, 'rgba(255, 200, 120, 0)');
    ctx.save(); ctx.translate(mid, y - 6); ctx.scale(w * 0.62, 58); ctx.fillStyle = l; ctx.fillRect(-1, -1, 2, 2); ctx.restore();
    const [bx, by, bw, bh] = PARTS.beam; ctx.globalAlpha = g * k; ctx.drawImage(pic!, bx, by, bw, bh, mid - w * 0.8, y + 4 - tall, w * 1.6, tall);
    for (let i = 0; i < 7; i++) {
      const p = frac(i / 7 + air * 0.9), a = Math.min(1, p * 5) * (1 - p) ** 1.2, s = w * (0.42 + 0.5 * p), [x0, y0, pw, ph] = PARTS[`wisp${i % 3}`];
      ctx.save(); ctx.globalAlpha = g * k * a * 0.85; ctx.translate(mid + (frac(i * 0.382) - 0.5) * w * 0.5 * (1 + 0.4 * p) + Math.sin(t * 0.9 + i * 2) * 6, y - 8 - p * (high - 30)); ctx.rotate(Math.sin(t * 0.4 + i) * 0.5 + i); ctx.drawImage(pic!, x0, y0, pw, ph, -s / 2, -s / 2, s, s); ctx.restore();
    }
    ctx.globalAlpha = g;
  }
  // leaves and down in it: up with the breath, slowly down again; low down they have the light under them
  for (let i = 0; i < 16; i++) {
    const p = frac(((i * 0.618) % 1) + air * (0.8 + 0.4 * ((i * 0.37) % 1))), x = mid + (((i * 0.273) % 1) - 0.5) * 0.74 * w * (1 + 0.4 * p) + Math.sin(t * 2 + i) * 7, at = y - 6 - p * (high - 20), a = Math.min(1, p * 8, (1 - p) * 4);
    if (i % 3) drawLeafBit(ctx, 'green', i * 0.137, x, at, 15 + (i % 4) * 2, i + t * 1.4 * (i % 2 ? 1 : -1), Math.cos(t * 1.9 + i * 1.3), a);
    const d = i % 3 ? 2.2 : 3.4, q = i % 3 ? x + 11 * Math.sin(t * 1.1 + i * 3) : x, warm = k * (1 - p) * (i % 3 ? 0.9 : 0.5);
    ctx.save(); ctx.globalAlpha = g * a * (i % 3 ? 0.55 * k + 0.1 : 0.9); ctx.fillStyle = `rgb(255, ${Math.round(246 - 24 * warm)}, ${Math.round(228 - 90 * warm)})`; ctx.beginPath(); ctx.ellipse(q, at + (i % 3 ? 16 : 0), d, d * (i % 3 ? 1 : 0.7), i + t, 0, 7); ctx.fill(); ctx.restore();
  }
}
