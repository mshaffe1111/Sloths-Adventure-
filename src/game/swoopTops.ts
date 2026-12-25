/**
 * swoopTops — THE TREETOPS IN PAINT (8-6, ENG-SWIM): one long hem of leaves carved from our own paint (tools/art/w8/treetops.py, from World 5's wood seen from its roof), laid along any hill in narrow
 * slices, its leaves always pointing out of it. Baked into the wave's picture once (swoopArt.ts bake), never drawn slice by slice while he flies.
 */
import { trackAtlas } from './atlasLoader.ts';
import type { Treetops } from './swoop.ts';

const URL_ = new URL('../assets/w8/treetops.webp', import.meta.url).href;
/** the line in the picture that lies on the hill's edge (px from its top); a slice's width along the edge (px); how far the leaves lean with the hill (share of its steepness); the hem's size */
const HEM = { edge: 25, step: 4, leans: 0.55, size: 0.86 } as const;
/** THE EDGE, laid along the hill, the leaves leaning out of it: two rows, the inner first: so far inside (px), how much of the night lies over it, where along the hem it begins */
const EDGE = [[76, 0.34, 560], [0, 0, 0]] as const;
/** THE WOOD INSIDE, tree behind tree, upright: the rows from the deepest, each so far under a soft line through the hills (px), and the night over it */
const INSIDE = [[930, 0.74], [800, 0.72], [675, 0.7], [555, 0.67], [440, 0.63], [330, 0.58], [225, 0.52], [125, 0.44]] as const;
let pic: HTMLImageElement | null = null, asked = false;
export function hemReady(): boolean {
  if (!asked && typeof Image !== 'undefined') { asked = true; const im = new Image(); trackAtlas(im, URL_, () => { pic = im; }, () => { asked = false; }, () => { pic = null; asked = false; }); }
  return !!pic;
}
/** one row of the hem, night already laid into it */
function row(night: number): HTMLCanvasElement {
  const c = document.createElement('canvas'); c.width = pic!.naturalWidth; c.height = pic!.naturalHeight; const g = c.getContext('2d')!;
  g.drawImage(pic!, 0, 0); if (night) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(9, 15, 28, ${night})`; g.fillRect(0, 0, c.width, c.height); }
  return c;
}
/** the hills from x0 to x1; `from` is where every hem begins (x), so that two pictures meet with no seam; `sharp` the picture's px for one of the world's */
export function layHem(g: CanvasRenderingContext2D, T: Treetops, from: number, x0: number, x1: number, sharp: number): void {
  const k = HEM.size, w = pic!.naturalWidth, h = pic!.naturalHeight;
  g.save();
  g.beginPath(); g.moveTo(x0 - 5, 1e5); for (let x = x0 - 5; x <= x1 + 5; x += 5) g.lineTo(x, T.at(x) + 30); g.lineTo(x1 + 5, 1e5); g.clip();
  const wide = 8, soft = (x: number) => { let y = 0; for (let d = -180; d <= 180; d += 30) y += T.at(x + d); return y / 13; };
  INSIDE.forEach(([deep, night], n) => {
    const c = row(night);
    for (let i = Math.floor((x0 - from) / wide) - 1; from + i * wide < x1 + wide; i++) {
      // (whole px of the picture: slices side by side, no line between them)
      const x = from + i * wide, u = (((i * wide) / k + n * 317) % w + w) % w, a = Math.round(x * sharp) / sharp, b = Math.round((x + wide) * sharp) / sharp, y = Math.round((soft(x) + deep + 26 * Math.sin(x / 71 + n * 2)) * sharp) / sharp, one = Math.min((b - a) / k, w - u);
      g.drawImage(c, u, 0, one, h, a, y - HEM.edge * k, one * k, h * k); if (one * k < b - a) g.drawImage(c, 0, 0, (b - a) / k - one, h, a + one * k, y - HEM.edge * k, b - a - one * k, h * k);
    }
  });
  g.restore();
  const at: Array<{ x: number; y: number; a: number; s: number }> = [];
  for (let x = from, s = 0, next = 0; x < x1 + 260; x++) { s += Math.hypot(1, T.at(x + 1) - T.at(x)); if (s >= next) { next += HEM.step; if (x > x0 - 260) at.push({ x, y: T.at(x), a: Math.atan((T.at(x + 9) - T.at(x - 9)) / 18) * HEM.leans, s }); } }
  for (const [deep, night, begins] of EDGE) {
    const c = row(night);
    at.forEach((q, i) => {
      const n = at[i + 1] ?? q, opens = Math.max(0, q.a - n.a), u = ((q.s / k + begins) % w + w) % w, sw = (HEM.step + 1 + opens * h * 0.8) / k;
      g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.translate(0, deep);
      const one = Math.min(sw, w - u); g.drawImage(c, u, 0, one, h, 0, -HEM.edge * k, one * k, h * k); if (one < sw) g.drawImage(c, 0, 0, sw - one, h, one * k, -HEM.edge * k, (sw - one) * k, h * k);
      g.restore();
    });
  }
}
