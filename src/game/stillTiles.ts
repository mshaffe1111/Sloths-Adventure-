/**
 * STILL PAINT OF THE WORLD, KEPT IN SQUARES OF THE SCREEN'S OWN PIXELS (REL-51, 12-23). 5-7's great tree is drawn three times larger than it is painted
 * and its limbs are laid over it, two screens of them: 10 ms of a 35 ms frame upright, all of it stretched again each frame, and none of it ever
 * moves or changes. So what a view shows of it is painted once, by the very drawing that drew it live, into squares TILE px wide of the screen's own
 * pixels, and the squares are stamped, pixel for pixel: the camera stands on whole pixels, so a square is the same crop of the same picture.
 * Squares are made one a frame just outside the view and used again when far behind it: about a screen and a half of pixels in all. While the
 * camera's zoom moves (or the view shakes) it is drawn live, as it was; also while more than a few squares are missing (he is set down elsewhere).
 */
import { canvasLost } from './canvasLost.ts';

export interface TileBox { x0: number; x1: number; y0: number; y1: number }
export interface StillPaint {
  /** may any of it lie in this box of the world? */
  has(b: TileBox): boolean;
  /** draw all of it that lies in this box; false: a picture of it is not in yet */
  paint(c: CanvasRenderingContext2D, b: TileBox): boolean;
}

export const TILE = 256;
/** frames a new zoom must have stood before squares are made for it */
const STILL = 3;
/** the most squares made in one frame; with more than this missing in the view it is drawn live meanwhile */
const A_FRAME = 3;
/** frames to wait when a picture of it was not in yet */
const AGAIN = 10;
/** squares this many past the view are given up */
const KEEP = 2;

let living: StillTiles | null = null;
export class StillTiles {
  private readonly tiles = new Map<string, { i: number; j: number; cv: HTMLCanvasElement | null }>();
  private readonly spare: HTMLCanvasElement[] = [];
  private k = 0;
  private want = 0;
  private stood = 0;
  private wait = 0;
  constructor(private readonly src: StillPaint) {
    // (a stage started, or started again: the last one's pixels go now, not whenever the collector gets to them)
    living?.letGo();
    living = this;
  }
  private letGo(): void {
    for (const t of this.tiles.values()) if (t.cv) this.spare.push(t.cv);
    for (const cv of this.spare) cv.width = cv.height = 0;
    this.spare.length = 0;
    this.tiles.clear();
  }

  /** the squares held (for the checks) */
  held(): number { let n = this.spare.length; for (const t of this.tiles.values()) if (t.cv) n++; return n; }

  draw(ctx: CanvasRenderingContext2D, v: TileBox): void {
    const m = typeof document !== 'undefined' && typeof ctx.getTransform === 'function' ? ctx.getTransform() : null;
    const whole = (q: number) => Math.abs(q - Math.round(q)) < 1e-3;
    if (!m || !(m.a > 0) || m.a !== m.d || m.b || m.c || !whole(m.e) || !whole(m.f)) { this.src.paint(ctx, v); return; }
    const k = m.a, ox = Math.round(m.e), oy = Math.round(m.f);
    if (k !== this.k) {
      this.stood = k === this.want ? this.stood + 1 : 0;
      this.want = k;
      if (this.stood < STILL) { this.src.paint(ctx, v); return; }
      for (const t of this.tiles.values()) if (t.cv) this.spare.push(t.cv);
      this.tiles.clear();
      this.k = k;
    }
    this.want = k;
    const i0 = Math.floor((v.x0 * k) / TILE), i1 = Math.floor((v.x1 * k) / TILE), j0 = Math.floor((v.y0 * k) / TILE), j1 = Math.floor((v.y1 * k) / TILE);
    for (const [key, t] of this.tiles) {
      if (t.i < i0 - KEEP || t.i > i1 + KEEP || t.j < j0 - KEEP || t.j > j1 + KEEP) { if (t.cv) this.spare.push(t.cv); this.tiles.delete(key); }
      else if (t.cv && canvasLost(t.cv, 'still tile')) this.tiles.delete(key);
    }
    const missing: Array<[number, number]> = [];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (!this.tiles.has(`${i},${j}`) && !this.empty(i, j)) missing.push([i, j]);
    let all = this.wait <= 0;
    if (!all) this.wait--;
    else for (const [i, j] of missing.slice(0, A_FRAME)) if (all) all = this.make(i, j);
    if ((!all && missing.length) || missing.length > A_FRAME) { this.src.paint(ctx, v); return; }
    // (and one ahead, just out of view)
    if (!missing.length && all) ring: for (let j = j0 - 1; j <= j1 + 1; j++) for (let i = i0 - 1; i <= i1 + 1; i++) if (!this.tiles.has(`${i},${j}`) && !this.empty(i, j)) { this.make(i, j); break ring; }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const cv = this.tiles.get(`${i},${j}`)?.cv; if (cv) ctx.drawImage(cv, i * TILE + ox, j * TILE + oy); }
    ctx.restore();
  }

  private box(i: number, j: number): TileBox {
    return { x0: (i * TILE) / this.k, x1: ((i + 1) * TILE) / this.k, y0: (j * TILE) / this.k, y1: ((j + 1) * TILE) / this.k };
  }
  /** a square with none of it: noted, so it is asked once */
  private empty(i: number, j: number): boolean {
    if (this.src.has(this.box(i, j))) return false;
    this.tiles.set(`${i},${j}`, { i, j, cv: null });
    return true;
  }
  private make(i: number, j: number): boolean {
    const cv = this.spare.pop() ?? document.createElement('canvas'), g = cv.getContext('2d');
    if (!g) return false;
    if (cv.width !== TILE || cv.height !== TILE) cv.width = cv.height = TILE;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, TILE, TILE);
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.setTransform(this.k, 0, 0, this.k, -i * TILE, -j * TILE);
    if (!this.src.paint(g, this.box(i, j))) { this.spare.push(cv); this.wait = AGAIN; return false; }
    this.tiles.set(`${i},${j}`, { i, j, cv });
    return true;
  }
}
