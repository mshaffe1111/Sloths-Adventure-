/**
 * carvedSheet — ONE SHEET OF CARVED PARTS (ENG-W6MUD; reference/art/w7-carve/): it loads, cuts each part once into a small canvas of its own (the big sheet is never read in a frame), and puts a part down by
 * name. A part's box is measured from its own (0, 0), in the units it was carved in; `unit` says how many of the caller's one of those is. False, null, nothing drawn: the picture is not in (yet, or let go).
 */
import { trackAtlas } from './atlasLoader.ts';
import { layHour, skyHour, skyHourKey } from './skyHours.ts';

type G = CanvasRenderingContext2D;
export interface CarvedPart { c: HTMLCanvasElement; x: number; y: number; w: number; h: number }
export class CarvedSheet<N extends string> {
  private im: HTMLImageElement | null = null;
  private there = false;
  private hour = '';
  private readonly plain = new Map<N, HTMLCanvasElement>();
  private readonly cuts = new Map<N, CarvedPart>();
  /** goes up each time the parts come in anew: what was baked from them before is to be baked again */
  epoch = 0;
  constructor(private readonly url: string, private readonly at: Readonly<Record<N, readonly number[]>>, private readonly unit: number, /** what lies in the open and wears the hour's light as the earth beside it does (skyHours.ts): dyed anew when the hour is another */ private readonly out: readonly N[] = []) {}
  /** asked by every draw too: whatever let it go, it comes back */
  load(): boolean {
    if (this.im || typeof Image === 'undefined') { if (this.there && this.out.length && this.hour !== skyHourKey()) this.dye(); return this.there; }
    const img = (this.im = new Image());
    trackAtlas(img, this.url, () => {
      for (const n of Object.keys(this.at) as N[]) {
        const p = this.at[n], c = document.createElement('canvas'), u = this.unit; c.width = p[2]; c.height = p[3]; c.getContext('2d')?.drawImage(img, p[0], p[1], p[2], p[3], 0, 0, p[2], p[3]);
        this.cuts.set(n, { c, x: p[4] * u, y: p[5] * u, w: p[6] * u, h: p[7] * u });
      }
      this.there = true; this.epoch++; this.hour = ''; this.plain.clear(); if (this.out.length) this.dye();
    }, () => { this.im = null; }, () => { this.im = null; this.there = false; this.cuts.clear(); this.plain.clear(); });
    return this.there;
  }
  private dye() {
    const h = skyHour(); this.hour = skyHourKey();
    for (const n of this.out) {
      const p = this.cuts.get(n); if (!p) continue;
      let q = this.plain.get(n); if (!q) { q = document.createElement('canvas'); q.width = p.c.width; q.height = p.c.height; q.getContext('2d')?.drawImage(p.c, 0, 0); this.plain.set(n, q); }
      const g = p.c.getContext('2d'); if (!g) continue;
      g.clearRect(0, 0, p.c.width, p.c.height); g.drawImage(q, 0, 0); if (h) layHour(g, h.earth, 0, 0, p.c.width, p.c.height, h.pale);
    }
  }
  /** the hour its open stones wear ('' : none) */
  get dyed(): string { return this.hour; }
  part(n: N): CarvedPart | null { return this.cuts.get(n) ?? null; }
  /** part `n` with its (0, 0) at x, y; `flip`: the other way round, about that point; `s`: so much bigger; `a`: so solid */
  put(g: G, n: N, x: number, y: number, flip = false, s = 1, a = 1) {
    const p = this.cuts.get(n); if (!p) return;
    const was = g.globalAlpha; if (a !== 1) g.globalAlpha = was * a;
    if (flip) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(p.c, p.x * s, y + p.y * s, p.w * s, p.h * s); g.restore(); } else g.drawImage(p.c, x + p.x * s, y + p.y * s, p.w * s, p.h * s);
    if (a !== 1) g.globalAlpha = was;
  }
}
