/**
 * partSheet — a picture of many carved parts (reference/art/w7-paint/atlas.py's webp and json): each part is cut out ONCE, into a small canvas of its own, as the picture comes in, so the big sheet is
 * never read in a frame; whatever let it go, it comes back. World 7's carvers all need the same few lines (askStone.ts, hallStone.ts).
 */
import { trackAtlas } from './atlasLoader.ts';
import { canvasLost } from './canvasLost.ts';

type G = CanvasRenderingContext2D;
/** in the picture x, y, w, h; its box in the game's px x, y, w, h */
export type Part = readonly number[];
export class PartSheet {
  private im: HTMLImageElement | null = null;
  private there = false;
  private readonly cuts = new Map<string, HTMLCanvasElement>();
  constructor(readonly url: string, readonly parts: Record<string, Part>, private readonly name: string) {}
  /** is it in; asked by every draw too, and asks for it */
  load(): boolean {
    if (this.im || typeof Image === 'undefined') return this.there;
    const img = (this.im = new Image());
    trackAtlas(img, this.url, () => { this.there = true; for (const n of Object.keys(this.parts)) this.cut(n); }, () => { this.im = null; }, () => { this.im = null; this.there = false; this.cuts.clear(); });
    return this.there;
  }
  /** (nothing is cut before the picture is in: a part asked for while it is on its way would be cut out of nothing and kept so for the whole stage; DIRECT-68 saw it at 8-4's jar, 12-25) */
  cut(n: string): HTMLCanvasElement | null {
    const had = this.cuts.get(n); if ((had && !canvasLost(had, this.name)) || !this.im || !this.there) return had ?? null;
    const p = this.parts[n], c = document.createElement('canvas'); c.width = p[2]; c.height = p[3]; c.getContext('2d')?.drawImage(this.im, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]); this.cuts.set(n, c); return c;
  }
  /** a part with its own (0, 0) at (x, y) */
  put(g: G, n: string, x: number, y: number, kx = 1, ky = kx): void { const c = this.cut(n), p = this.parts[n]; if (c) g.drawImage(c, x + p[4] * kx, y + p[5] * ky, p[6] * kx, p[7] * ky); }
  /** ... only what of it lies between `y0` and `y1` (px of its own) */
  putDown(g: G, n: string, x: number, y: number, kx: number, y0: number, y1: number): void {
    const c = this.cut(n), p = this.parts[n]; if (!c) return;
    const a = Math.max(y0, p[5]), b = Math.min(y1, p[5] + p[7]), k = p[3] / p[7]; if (b > a) g.drawImage(c, 0, (a - p[5]) * k, p[2], (b - a) * k, x + p[4] * kx, y + a, p[6] * kx, b - a);
  }
  /** ... only what of it lies between `x0` and `x1` (px of its own), `at` its own x0 */
  putAcross(g: G, n: string, at: number, y: number, x0: number, x1: number): void {
    const c = this.cut(n), p = this.parts[n]; if (!c) return;
    const a = Math.max(x0, p[4]), b = Math.min(x1, p[4] + p[6]), k = p[2] / p[6]; if (b > a) g.drawImage(c, (a - p[4]) * k, 0, (b - a) * k, p[3], at + a - x0, y + p[5], b - a, p[7]);
  }
}
