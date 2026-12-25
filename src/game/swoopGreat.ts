/**
 * swoopGreat — THE GREAT TRUNK in paint (8-6; ENG-SWIM's drawMoonStone, drawGap and drawBedLight, ART-W6's pictures): the giant hollow trunk by moonlight, its bark running on up as far as the picture goes,
 * warm light in its hollow, and before it, between the sleepers, a bed of leaves (reference/art/w8-great/great.py on t-art-w6). The gray stand-ins are drawn until the picture is in.
 */
import AT from '../assets/w8/great.json' with { type: 'json' };
import { trackAtlas } from './atlasLoader.ts';
import { hemReady, layCrown } from './swoopTops.ts';

const URL_ = new URL('../assets/w8/great.webp', import.meta.url).href, PARTS = AT.parts as unknown as Record<'hollow' | 'bark' | 'bed', readonly [number, number, number, number]>, HI = AT.hi, [MX, MY] = AT.mouth, [BX, BW] = AT.bark;
let pic: HTMLImageElement | null = null, asked = false;
export function greatReady(): boolean {
  if (!asked && typeof Image !== 'undefined') { asked = true; const im = new Image(); trackAtlas(im, URL_, () => { pic = im; }, () => { asked = false; }, () => { pic = null; asked = false; }); }
  return !!pic && hemReady();
}
interface View { x: number; y: number; w: number; h: number }
/** crowns on its cut limbs: kind, x from the hollow's middle, y over the bed, size, how dark; none of them over the place where the other shadow hangs */
const BOUGHS: ReadonlyArray<readonly [string, number, number, number, number, boolean]> = [
  ['fig', -330, -372, 0.62, 0.45, false], ['mangrove', -268, -390, 0.62, 0.2, true], ['bush', -360, -340, 0.6, 0.15, false], ['mangrove', -300, -330, 0.5, 0.05, false],
  ['fig', 262, -376, 0.6, 0.45, true], ['bush', 176, -350, 0.52, 0.25, true], ['mangrove', 166, -384, 0.54, 0.2, false], ['bush', 282, -340, 0.58, 0.15, true], ['mangrove', 188, -340, 0.5, 0.05, true],
];
/** the trunk, behind the leaves; (x, y) the middle of the bed. `call`: the light calls him: 1 bright, 0 as ever, under 0 dim */
export function paintGreat(ctx: CanvasRenderingContext2D, x: number, y: number, v: View, call: number): void {
  if (x + 420 < v.x || x - 460 > v.x + v.w || y + 60 < v.y) return;
  const put = (n: 'hollow' | 'bark', px: number, py: number) => { const [sx, sy, w, h] = PARTS[n]; ctx.drawImage(pic!, sx, sy, w, h, px, py, w / HI, h / HI); };
  const top = y - MY, tall = PARTS.bark[3] / HI;
  for (let k = 1, at = top + 88 - tall; at + tall > v.y; k++, at -= tall - 0.5) if (at < v.y + v.h) put('bark', x - MX + BX - 1, at);
  put('hollow', x - MX, top);
  for (const [kind, dx, dy, k, night, flip] of BOUGHS) layCrown(ctx, kind, x + dx, y + dy, k, night, flip);
  // the light out of the hollow, over the bark round it
  const a = Math.max(0, 0.34 + 0.4 * call), g = ctx.createRadialGradient(x, y - 70, 20, x, y - 70, 250); g.addColorStop(0, `rgba(255, 206, 120, ${a.toFixed(3)})`); g.addColorStop(0.4, `rgba(255, 180, 90, ${(a * 0.45).toFixed(3)})`); g.addColorStop(1, 'rgba(255, 170, 80, 0)');
  ctx.fillStyle = g; ctx.fillRect(x - 250, y - 320, 500, 500);
}
/** the bed, on the leaves between the sleepers (x from `a` to `b`, its top at y), and the light that lies on them there */
export function paintBed(ctx: CanvasRenderingContext2D, a: number, b: number, y: number, call: number): void {
  const x = (a + b) / 2, [sx, sy, w, h] = PARTS.bed, W = b - a + 24, H = (h / w) * W, l = Math.max(0, 0.3 + 0.45 * call);
  const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 1); g.addColorStop(0, `rgba(255, 214, 130, ${l.toFixed(3)})`); g.addColorStop(1, 'rgba(255, 190, 100, 0)');
  ctx.save(); ctx.translate(x, y + 4); ctx.scale(W * 1.05, 52); ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2); ctx.restore();
  ctx.drawImage(pic!, sx, sy, w, h, x - W / 2, y - H * 0.42, W, H);
}
