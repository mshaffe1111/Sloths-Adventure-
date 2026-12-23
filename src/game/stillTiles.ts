/**
 * STILL PAINT OF THE WORLD, KEPT IN SQUARES OF THE SCREEN'S OWN PIXELS (REL-51, 12-23). 5-7's great tree is drawn three times larger than it is painted
 * and its limbs are laid over it, two screens of them: 10 ms of a 35 ms frame upright, all of it stretched again each frame, and none of it ever
 * moves or changes. So what a view shows of it is painted once, by the very drawing that drew it live, into squares TILE px wide of the screen's own
 * pixels, and the squares are stamped, pixel for pixel: the camera stands on whole pixels, so a square is the same crop of the same picture.
 * Squares are made one a frame just outside the view and used again when far behind it: about a screen and a half of pixels in all. While the
 * camera's zoom moves (or the view shakes) it is drawn live, as it was; also while more than a few squares are missing (he is set down elsewhere).
 * After the zoom has moved, or the picture has stepped sharper or lighter, the squares of the old size are stamped scaled, where they cover the view,
 * until all of the new size are there, one a frame (remake.ts): drawn live with three of them made beside it, 5-7 stood for a second.
 */
import { canvasLost } from './canvasLost.ts';
import { myTurn, turnTaken } from './remake.ts';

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
/** canvases kept to be used again once the squares of another size are done with */
const SPARE = 6;

let living: StillTiles | null = null;
export class StillTiles {
  private readonly tiles = new Map<string, { i: number; j: number; cv: HTMLCanvasElement | null }>();
  private readonly spare: HTMLCanvasElement[] = [];
  private k = 0;
  /** the squares of the size before, while those of this one are made */
  private old: { k: number; tiles: Map<string, { i: number; j: number; cv: HTMLCanvasElement | null }> } | null = null;
  private want = 0;
  private stood = 0;
  private wait = 0;
  /** the view has once been stamped whole at this size */
  private whole = false;
  constructor(private readonly src: StillPaint) {
    // (a stage started, or started again: the last one's pixels go now, not whenever the collector gets to them)
    living?.letGo();
    living = this;
  }
  private letGo(): void {
    this.dropOld();
    for (const t of this.tiles.values()) if (t.cv) this.spare.push(t.cv);
    for (const cv of this.spare) cv.width = cv.height = 0;
    this.spare.length = 0;
    this.tiles.clear();
  }

  /** the squares held (for the checks) */
  held(): number { let n = this.spare.length; for (const m of [this.tiles, this.old?.tiles]) for (const t of m?.values() ?? []) if (t.cv) n++; return n; }
  private dropOld(): void {
    for (const t of this.old?.tiles.values() ?? []) if (t.cv) this.spare.push(t.cv);
    this.old = null;
    // (a few are kept to be used again; the rest go now)
    while (this.spare.length > SPARE) { const cv = this.spare.pop()!; cv.width = cv.height = 0; }
  }
  /** the squares of the size before stamped over the view, scaled; false: they do not cover it. Each side on a whole pixel, one square's end the next one's
   *  beginning: no hair between two */
  private stampOld(ctx: CanvasRenderingContext2D, v: TileBox, ox: number, oy: number): boolean {
    const o = this.old;
    if (!o) return false;
    const i0 = Math.floor((v.x0 * o.k) / TILE), i1 = Math.floor((v.x1 * o.k) / TILE), j0 = Math.floor((v.y0 * o.k) / TILE), j1 = Math.floor((v.y1 * o.k) / TILE), r = this.k / o.k;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const t = o.tiles.get(`${i},${j}`); if (t ? t.cv && canvasLost(t.cv, 'still tile') : this.src.has(this.box(i, j, o.k))) return false; }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const cv = o.tiles.get(`${i},${j}`)?.cv, x = Math.round(i * TILE * r + ox), y = Math.round(j * TILE * r + oy);
      if (cv) ctx.drawImage(cv, x, y, Math.round((i + 1) * TILE * r + ox) - x, Math.round((j + 1) * TILE * r + oy) - y);
    }
    ctx.restore();
    return true;
  }

  draw(ctx: CanvasRenderingContext2D, v: TileBox): void {
    const m = typeof document !== 'undefined' && typeof ctx.getTransform === 'function' ? ctx.getTransform() : null;
    const whole = (q: number) => Math.abs(q - Math.round(q)) < 1e-3;
    if (!m || !(m.a > 0) || m.a !== m.d || m.b || m.c || !whole(m.e) || !whole(m.f)) { this.src.paint(ctx, v); return; }
    const k = m.a, ox = Math.round(m.e), oy = Math.round(m.f);
    if (k !== this.k) {
      this.stood = k === this.want ? this.stood + 1 : 0;
      this.want = k;
      if (this.stood < STILL) { this.src.paint(ctx, v); return; }
      // (they stay for the moment; those of a size before that were never done with go)
      if (!this.old || this.whole) { this.dropOld(); if (this.whole) this.old = { k: this.k, tiles: new Map(this.tiles) }; else for (const t of this.tiles.values()) if (t.cv) this.spare.push(t.cv); }
      else for (const t of this.tiles.values()) if (t.cv) this.spare.push(t.cv);
      this.tiles.clear();
      this.k = k;
      this.whole = false;
    }
    this.want = k;
    const i0 = Math.floor((v.x0 * k) / TILE), i1 = Math.floor((v.x1 * k) / TILE), j0 = Math.floor((v.y0 * k) / TILE), j1 = Math.floor((v.y1 * k) / TILE);
    for (const [key, t] of this.tiles) {
      if (t.i < i0 - KEEP || t.i > i1 + KEEP || t.j < j0 - KEEP || t.j > j1 + KEEP) { if (t.cv) this.spare.push(t.cv); this.tiles.delete(key); }
      else if (t.cv && canvasLost(t.cv, 'still tile')) this.tiles.delete(key);
    }
    const missing: Array<[number, number]> = [];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (!this.tiles.has(`${i},${j}`) && !this.empty(i, j)) missing.push([i, j]);
    // (squares of the size before cover the view: they are shown, and one of the new is made a frame, whenever it has the turn)
    if (missing.length && this.stampOld(ctx, v, ox, oy)) {
      if (this.wait > 0) this.wait--;
      else if (myTurn()) this.make(missing[0][0], missing[0][1]);
      return;
    }
    let all = this.wait <= 0;
    if (!all) this.wait--;
    else for (const [i, j] of missing.slice(0, A_FRAME)) if (all) { all = this.make(i, j); turnTaken(); }
    if (!missing.length) { this.whole = true; if (this.old) this.dropOld(); }
    if ((!all && missing.length) || missing.length > A_FRAME) { this.src.paint(ctx, v); return; }
    // (and one ahead, just out of view)
    if (!missing.length && all) ring: for (let j = j0 - 1; j <= j1 + 1; j++) for (let i = i0 - 1; i <= i1 + 1; i++) if (!this.tiles.has(`${i},${j}`) && !this.empty(i, j)) { if (myTurn()) this.make(i, j); break ring; }
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const cv = this.tiles.get(`${i},${j}`)?.cv; if (cv) ctx.drawImage(cv, i * TILE + ox, j * TILE + oy); }
    ctx.restore();
  }

  private box(i: number, j: number, k = this.k): TileBox {
    return { x0: (i * TILE) / k, x1: ((i + 1) * TILE) / k, y0: (j * TILE) / k, y1: ((j + 1) * TILE) / k };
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
