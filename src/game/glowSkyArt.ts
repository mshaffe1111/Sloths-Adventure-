/**
 * The glowworm SKY's picture (glowSky.ts): its thousands of lights baked ONCE into one layer per sky (a soft green-gold point each, the
 * brightest with a faint halo), then drawn as ONE image a frame, cropped to the view, at its bloom, breathing slowly as a whole
 * (PERFORMANCE-RULES §3: nothing allocated per frame; §8: one drawImage, not one call per light).
 */
import { skyStars, type GlowSky } from './glowSky.ts';

/** the layer is baked at this scale of world px (a light is a few px; half scale keeps a tall grotto's layer under 2048 px) */
const BAKE = 0.5;
const MAX_SIDE = 2048;
/** the roof's top edge fades in over this many world px */
const FADE = 90;
const baked = new WeakMap<GlowSky, { c: HTMLCanvasElement; k: number }>();

function bake(sky: GlowSky): { c: HTMLCanvasElement; k: number } | null {
  const got = baked.get(sky);
  if (got) return got;
  if (typeof document === 'undefined') return null;
  const w = sky.x1 - sky.x0, h = sky.bottom - sky.top;
  const k = Math.min(BAKE, MAX_SIDE / Math.max(1, w), MAX_SIDE / Math.max(1, h));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * k));
  c.height = Math.max(1, Math.round(h * k));
  const d = c.getContext('2d');
  if (!d) return null;
  const stars = skyStars(sky);
  // (the halos first, then the points over them: each pass one path filled once; sizes in world px, times k)
  for (const [min, R, a] of [[0.55, 16, 0.07], [0.55, 9, 0.12], [0.8, 26, 0.05]] as const) {
    d.fillStyle = `rgba(150, 255, 205, ${a})`;
    d.beginPath();
    for (let i = 0; i < stars.length; i += 3) {
      if (stars[i + 2] < min) continue;
      const x = (stars[i] - sky.x0) * k, y = (stars[i + 1] - sky.top) * k, r = R * k * (0.7 + 0.6 * stars[i + 2]);
      d.moveTo(x + r, y);
      d.arc(x, y, r, 0, Math.PI * 2);
    }
    d.fill();
  }
  const tones = ['rgba(200, 255, 230, 1)', 'rgba(150, 245, 215, 0.95)', 'rgba(225, 255, 190, 1)'];
  for (let t = 0; t < tones.length; t++) {
    d.fillStyle = tones[t];
    d.beginPath();
    for (let i = 0; i < stars.length; i += 3) {
      if (i / 3 % 3 !== t) continue;
      const x = (stars[i] - sky.x0) * k, y = (stars[i + 1] - sky.top) * k, r = (2.2 + stars[i + 2] * 3.2) * k;
      d.moveTo(x + r, y);
      d.arc(x, y, r, 0, Math.PI * 2);
    }
    d.fill();
  }
  // (the roof's top edge fades in over FADE px, baked once: the field densest at the box's top made a hard straight line on a phone)
  const fade = d.createLinearGradient(0, 0, 0, FADE * k);
  fade.addColorStop(0, 'rgba(0,0,0,1)');
  fade.addColorStop(1, 'rgba(0,0,0,0)');
  d.globalCompositeOperation = 'destination-out';
  d.fillStyle = fade;
  d.fillRect(0, 0, c.width, FADE * k);
  d.globalCompositeOperation = 'source-over';
  const out = { c, k };
  baked.set(sky, out);
  return out;
}

/** draw a woken sky (world transform in force) over the view `v` (world px) at `bloom` 0..1: one drawImage of the view's crop */
export function drawGlowSky(ctx: CanvasRenderingContext2D, sky: GlowSky, bloom: number, t: number, v: { x: number; y: number; w: number; h: number }): void {
  if (bloom <= 0.01) return;
  const x0 = Math.max(sky.x0, v.x), x1 = Math.min(sky.x1, v.x + v.w), y0 = Math.max(sky.top, v.y), y1 = Math.min(sky.bottom, v.y + v.h);
  if (x0 >= x1 || y0 >= y1) return;
  const b = bake(sky);
  if (!b) return;
  const a = ctx.globalAlpha;
  ctx.globalAlpha = a * bloom * (0.88 + 0.12 * Math.sin(t * 0.9));
  ctx.drawImage(b.c, (x0 - sky.x0) * b.k, (y0 - sky.top) * b.k, (x1 - x0) * b.k, (y1 - y0) * b.k, x0, y0, x1 - x0, y1 - y0);
  ctx.globalAlpha = a;
}
