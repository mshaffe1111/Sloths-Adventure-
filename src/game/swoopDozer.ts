/**
 * swoopDozer — SHE WHO TURNS OVER, in paint (8-6; ENG-SWIM's Turner in swoopTurns.ts, ART-W6's pictures: reference/art/w8-dozer/dozer.py on t-art-w6): the Dozer, our big sleepy moth, her own wing for a blanket.
 * Her eyes open for a hard fall on her and for nothing else (the lead, 12-25: a hard fall wakes whoever he hits); hers in the pictures are shut, so the open ones are drawn on them, EYES. A little gold dust goes from her with the first of her sigh, and the big soft puff as she goes over, however far the sigh was: so everybody sees it.
 */
import AT from '../assets/w8/dozer.json' with { type: 'json' };
import { trackAtlas } from './atlasLoader.ts';
import { TURN, type Turner } from './swoopTurns.ts';

const URL_ = new URL('../assets/w8/dozer.webp', import.meta.url).href, HI = AT.hi;
let pic: HTMLImageElement | null = null, asked = false;
export function dozerReady(): boolean {
  if (!asked && typeof Image !== 'undefined') { asked = true; const im = new Image(); trackAtlas(im, URL_, () => { pic = im; }, () => { asked = false; }, () => { pic = null; asked = false; }); }
  return !!pic;
}
/** one of her pictures, its foot at (0, 0) */
function put(ctx: CanvasRenderingContext2D, b: readonly number[]): void { ctx.drawImage(pic!, b[0], b[1], b[2], b[3], -b[4] / HI, -b[5] / HI, b[2] / HI, b[3] / HI); }
/** her two eyes in the picture of her asleep, the near one first: middle from her foot, half width, half height (px) */
const EYES = [[39.5, -29.9, 11.6, 12.6], [73, -21, 4.6, 9]] as const;
/** the big puff: it grows and thins so long (s) after she began to go over */
const PUFF = { lasts: 1.1, from: 0.35, to: 1.15, up: 46 } as const, GRAINS = 11;
const puffs = new WeakMap<Turner, { at: number; x: number; way: number; was: string }>();
/** `full` how deep she breathes in, `roll` how far over she is on her way (0: she lies), `soft` how she settles, `on` him on her belly */
export function paintDozer(ctx: CanvasRenderingContext2D, q: Turner, t: number, on: number, full: number, roll: number, soft: number, smiles: boolean, /** how many of her eyes are open, and how far */ eyes = 0, wide = 1): void {
  const y = q.c.y + 7, face = -q.side, br = Math.sin(t * 1.5) * 0.028, up = Math.sin(roll * Math.PI);
  // (she lies with her face to the free place beside her: over she goes, and it is to the other)
  // (she is the BIG sleeper, the lead 12-25: a quarter larger than the room she takes. Her nose stays where it was, so the place beside her is as wide as ever; her wing hangs out over the crown's far edge)
  const out = (-face * (AT.asleep[2] / HI / 2 - TURN.half)) * (roll > 0 ? Math.abs(1 - 2 * roll) * (roll < 0.5 ? -1 : 1) : 1);
  ctx.save(); ctx.translate(q.x + out, y);
  if (roll > 0.12 && roll < 0.9) { ctx.translate(0, -54 - 16 * up); ctx.rotate(q.side * (roll - 0.5) * 2.5); ctx.translate(0, 54); if (roll > 0.5 === face > 0) ctx.scale(-1, 1); ctx.scale(1.04, 1); put(ctx, AT.rolled); }
  else {
    const over = roll > 0 && roll <= 0.12 ? -face : face, lift = roll > 0 ? (roll < 0.5 ? roll / 0.12 : (1 - roll) / 0.1) : 0;
    ctx.scale((over < 0 ? -1 : 1) * (1 - 0.04 * full + soft + 0.07 * on), 1.08 + 0.15 * full + br - soft - 0.24 * on + 0.1 * lift + (smiles ? 0.02 * Math.sin(t * 9) : 0)); put(ctx, AT.asleep);
    for (const [x, y, w, h] of EYES.slice(0, eyes)) {
      const e = (rx: number, ry: number, c: string, dx = 0, dy = 0) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x + dx, y + dy, rx, ry, 0, 0, 7); ctx.fill(); };
      e(w, h, '#5d3f7d'); e(w * 0.74, h * 0.76 * wide, '#1a1322'); e(w * 0.26, h * 0.24 * wide, '#fbf6ff', w * 0.22, -h * 0.3 * wide); e(w * 0.12, h * 0.11 * wide, '#cdbbe6', -w * 0.24, h * 0.3 * wide);
    }
  }
  ctx.restore();
}
/** the puff, behind her: it covered her feelers as she went over */
export function paintPuff(ctx: CanvasRenderingContext2D, q: Turner, t: number): void {
  let p = puffs.get(q); if (!p) puffs.set(q, (p = { at: -9, x: 0, way: 1, was: 'sleeps' }));
  if (p.was !== q.what) { if (q.what === 'rolls') { p.at = t; p.x = q.x; p.way = q.side; } p.was = q.what; }
  const k = (t - p.at) / PUFF.lasts; if (!(k >= 0 && k < 1)) return;
  const y = q.c.y, g = ctx.globalAlpha, e = 1 - (1 - k) ** 3, s = PUFF.from + (PUFF.to - PUFF.from) * e, x = p.x + p.way * (28 * -e - 20), up = y - 76 - PUFF.up * e;
  ctx.save(); ctx.globalAlpha = g * Math.min(1, k * 9) * (1 - k) ** 1.1 * 0.95; ctx.translate(x, up); ctx.scale(s * p.way, s); put(ctx, AT.puff); ctx.restore();
  for (let i = 0; i < 16; i++) { const a = i * 2.399, d = (40 + 62 * ((i * 0.61) % 1)) * e; ctx.globalAlpha = g * (1 - k); ctx.fillStyle = i % 3 ? '#ffd76a' : '#fff3c0'; ctx.beginPath(); ctx.arc(x + Math.cos(a) * d * 1.3, up + Math.sin(a) * d * 0.8 + 26 * k * k, 1.6 + 1.6 * ((i * 0.37) % 1), 0, 7); ctx.fill(); }
  ctx.globalAlpha = g;
}
/** the first dust of her sigh, from her mouth, the way she looks: from its first moment, for with his thumb down it is a short one */
export function paintDust(ctx: CanvasRenderingContext2D, q: Turner, sigh: number): void {
  if (!(sigh > 0)) return;
  const y = q.c.y, g = ctx.globalAlpha, f = -q.side;
  for (let i = 0; i < GRAINS; i++) { const u = sigh * 1.5 - i * 0.075; if (u <= 0 || u >= 1) continue; const a = 0.5 * Math.sin(i * 2.4); ctx.globalAlpha = g * Math.min(1, 4 * u) * (1 - u); ctx.fillStyle = i % 3 ? '#ffd76a' : '#fff3c0'; ctx.beginPath(); ctx.arc(q.x + f * (56 + 62 * u), y - 33 - 46 * u * u - 20 * a * u, 2.2 + 1.8 * ((i * 0.37) % 1), 0, 7); ctx.fill(); }
  ctx.globalAlpha = g;
}
