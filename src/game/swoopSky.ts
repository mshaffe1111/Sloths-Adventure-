/**
 * swoopSky — THE SKY TRAVELS WITH HIM (8-6; the lead, 12-24: 90 seconds need a journey; ART-W6): one long far country, drawn past once: two rocks in the sea, then open sea, then a far wood coming out of the
 * mist; and the moon, sinking a little and growing warmer till the hollow's light takes over. Out of our own strips (reference/art/w8-sky/sky.py). Behind it is the plain far strip: night, stars, sea.
 */
import AT from '../assets/w8/sky.json' with { type: 'json' };
import { trackAtlas } from './atlasLoader.ts';
import { farAt } from './scenery.ts';

const URLS = [new URL('../assets/w8/sky0.webp', import.meta.url).href, new URL('../assets/w8/sky1.webp', import.meta.url).href, new URL('../assets/w8/moon.webp', import.meta.url).href] as const;
const pics: Array<HTMLImageElement | null> = [null, null, null], asked = [false, false, false];
export function skyReady(): boolean {
  URLS.forEach((u, i) => { if (!asked[i] && typeof Image !== 'undefined') { asked[i] = true; const im = new Image(); trackAtlas(im, u, () => { pics[i] = im; }, () => { asked[i] = false; }, () => { pics[i] = null; asked[i] = false; }); } });
  return pics.every(Boolean);
}
type View = { x: number; y: number; w: number; h: number };
/** THE MOON'S WAY over the picture, sideways and upright: its middle at the start and at the end (shares of the picture), how large (share of its height or width). It keeps clear of the hearts and the board; and sideways it stands behind the first crown she who turns over sleeps on
 *  (the lead, 12-25: keep that on purpose): look there again when a wave goes in or out */
export const MOON = { land: { from: [0.335, 0.27], to: [0.27, 0.5], r: 0.115 }, port: { from: [0.6, 0.3], to: [0.4, 0.44], r: 0.15 }, /** it begins to grow warm this far along, and is warm there */ warm: [0.3, 0.92] } as const;
const ease = (u: number): number => { const k = Math.max(0, Math.min(1, u)); return k * k * (3 - 2 * k); };
/** `along`: how far he is on his way, 0 to 1 */
export function drawSky(ctx: CanvasRenderingContext2D, v: View, along: number): void {
  if (!skyReady() || !farAt.dh) return;
  const u = Math.max(0, Math.min(1, along)), k = farAt.dh / AT.strip, up = v.h > v.w, /* (upright the hills hide the plain strip's horizon: it is lifted into the valleys) */ top = v.y + farAt.top + AT.top * k - (up ? 0.1 * v.h : 0), sea = top + AT.horizon * k, W = AT.w * k, x0 = v.x - (W - v.w) * u, low = top + AT.h * k;
  ctx.save(); ctx.imageSmoothingQuality = 'low';
  for (let i = 0; i < 2; i++) { const im = pics[i]!, x = x0 + AT.half * k * i; if (x < v.x + v.w && x + AT.half * k > v.x) ctx.drawImage(im, x, top, AT.half * k + 0.6, AT.h * k); }
  // (an upright phone sees further down: the dark foot of it goes on)
  if (low < v.y + v.h) for (let i = 0; i < 2; i++) { const im = pics[i]!, x = x0 + AT.half * k * i; if (x < v.x + v.w && x + AT.half * k > v.x) ctx.drawImage(im, 0, im.naturalHeight - 2, im.naturalWidth, 1, x, low - 1, AT.half * k + 0.6, v.y + v.h - low + 2); }
  const M = up ? MOON.port : MOON.land, s = ease(u), mx = v.x + v.w * (M.from[0] + (M.to[0] - M.from[0]) * u), my = v.y + v.h * (M.from[1] + (M.to[1] - M.from[1]) * s), r = (up ? v.w : v.h) * M.r * (1 + 0.12 * s), warm = ease((u - MOON.warm[0]) / (MOON.warm[1] - MOON.warm[0])), im = pics[2]!, q = AT.moon.hi, H = AT.moon.half, R = (r * H) / AT.moon.r, g = ctx.globalAlpha * (1 - ease((u - 0.972) / 0.026)); // (over the last bed the hollow's light takes over: a sliver of moon beside the great trunk)
  // its path on the water, while there is water under it
  const [px, pw, ph, down] = AT.moon.path, wet = 1 - ease((u - 0.62) / 0.16), pk = k * 1.05; if (wet > 0) { ctx.globalAlpha = g * 0.75 * wet; ctx.drawImage(im, 0, px * q, pw * q, ph * q, mx - (pw * pk) / 2, sea + down * k, pw * pk, ph * pk); }
  if (warm < 1) { ctx.globalAlpha = g; ctx.drawImage(im, 0, 0, 2 * H * q, 2 * H * q, mx - R, my - R, 2 * R, 2 * R); }
  if (warm > 0) { ctx.globalAlpha = g * warm; ctx.drawImage(im, (2 * H + 4) * q, 0, 2 * H * q, 2 * H * q, mx - R, my - R, 2 * R, 2 * R); }
  ctx.restore();
}
