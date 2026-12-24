/**
 * paperHeron — 6-8's PAPER BIRD, folded (ART-W6; paper-bird.webp; how it is made: reference/art/w6-paper-bird/bird.py on t-art-w6): thick white paper, every fold with its light and its shade, our
 * brush round it. strokeBirds.ts says where it is in its breath; here are its joints. It draws in the bird's own px: (0, 0) the middle of its back, looking right, 120 wide. False while the picture is not in.
 */
import { trackAtlas } from './atlasLoader.ts';
import AT from '../assets/w6/paper-bird.json' with { type: 'json' };

export const PAPER_BIRD_URL = new URL('../assets/w6/paper-bird.webp', import.meta.url).href;
type G = CanvasRenderingContext2D;
/** in the picture x, y, w, h; its box in the bird's px x, y, w, h */
const PARTS = AT as unknown as Record<string, readonly number[]>;
let im: HTMLImageElement | null = null, there = false;
/** each part cut out ONCE, into a small canvas of its own, as the picture comes in: the sheet is never read in a frame */
const cuts = new Map<string, HTMLCanvasElement>();
export function loadPaperBird(): boolean {
  if (im || typeof Image === 'undefined') return there;
  const img = (im = new Image());
  trackAtlas(img, PAPER_BIRD_URL, () => {
    for (const [n, p] of Object.entries(PARTS)) { const c = document.createElement('canvas'); c.width = p[2]; c.height = p[3]; c.getContext('2d')?.drawImage(img, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]); cuts.set(n, c); }
    there = true;
  }, () => { im = null; }, () => { im = null; there = false; cuts.clear(); });
  return there;
}
/** a part with its (0, 0) at (x, y), turned by `a`, stretched */
const put = (g: G, n: string, x: number, y: number, a = 0, kx = 1, ky = 1) => {
  const c = cuts.get(n), p = PARTS[n]; if (!c) return;
  if (!a && kx === 1 && ky === 1) { g.drawImage(c, x + p[4], y + p[5], p[6], p[7]); return; }
  g.save(); g.translate(x, y); if (a) g.rotate(a); g.scale(kx, ky); g.drawImage(c, p[4], p[5], p[6], p[7]); g.restore();
};
const NECK = 34, LEG = 35;
/** the stroke of ink it stands on (it dries away as the bird goes: strokeBirds.ts) */
export function paperStroke(g: G): boolean { if (!loadPaperBird()) return false; put(g, 'stroke', 4, 93); return true; }
/** `settle`, `head`: 0..1; `turn`: how far its wings are up (radians, 0 shut); `air`: it flies; `back`: it looks back at him (-1) */
export function paperHeron(g: G, settle: number, head: number, turn: number, air: boolean, back: 1 | -1): boolean {
  if (!loadPaperBird()) return false;
  const wing = (n: string, dx: number, size: number) => { if (turn >= 0.04) put(g, n, 20 + dx, 6, turn, size, size * (air ? 1 : 0.4 + 0.6 * Math.min(1, turn / 1.3))); };
  wing('wingFar', 12, 0.92);
  // (its legs, the far one first: the shank straight down, the knee behind it; its feet shift as it settles. In the air they trail)
  for (const [hip, foot, s] of [[17, 13, -1], [0, -6, 1]] as const) {
    if (air) { const a = 1.42 + s * 0.05; put(g, 'thigh', hip - 14, 25, a); put(g, 'shank', hip - 14 - Math.sin(a) * LEG, 25 + Math.cos(a) * LEG, a + 0.06); continue; }
    const kx = foot + s * settle * 5 - settle * 3, ky = 57 + settle * 1.5; put(g, 'thigh', hip, 24, Math.atan2(hip - kx, ky - 24)); put(g, 'shank', kx, ky, 0, 1, (92 - ky) / LEG);
  }
  // (its neck, two folds: tucked at rest, up as it wakes)
  const a = -0.42 - 0.78 * head, b = -2.02 + 0.6 * head, mx = 45 + Math.cos(a) * NECK, my = 6 + Math.sin(a) * NECK, hx = mx + Math.cos(b) * NECK, hy = my + Math.sin(b) * NECK;
  put(g, 'neckB', mx, my, b); put(g, 'neckA', 45, 6, a); put(g, 'head', hx, hy, 0, back);
  put(g, 'body', 0, 0);
  if (turn < 0.04) put(g, 'shut', 25, 8);
  wing('wing', 0, 1);
  return true;
}
