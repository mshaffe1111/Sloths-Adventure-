/**
 * THE INK BOX of a bake (ENG-PERF47): a 2D context wrapped so every call that can put paint on its canvas widens a box, in the canvas's
 * own pixels, that holds all of it. No pixel is read back (PERFORMANCE-RULES §2.9): the box is worked out from the calls themselves, so
 * it is never smaller than the paint (each shape's box under its transform, a stroke's width and joins, a shadow's blur and offset; a
 * call whose reach it cannot work out, text or a filter, takes the whole canvas). A bake stamped every frame then draws only its box
 * (drawGroundChunks: a ground square that is mostly air, the soil along its foot, was drawn whole: 4-42's basin, drawcheck).
 *
 *   const ink = inkContext(g);   draw through ink.ctx as through g;   ink.box(margin) -> { x0, y0, x1, y1 } whole pixels, or null (no paint)
 */
export interface InkBox { x0: number; y0: number; x1: number; y1: number }

import { GRID, type InkCells } from './inkCells.ts';

type M = { a: number; b: number; c: number; d: number; e: number; f: number };

const NO_NEW: ReadonlySet<string> = new Set(['destination-out', 'destination-in', 'source-atop']);

export function inkContext(g: CanvasRenderingContext2D): { ctx: CanvasRenderingContext2D; box: (margin?: number) => InkBox | null; /** where the paint can be, cell by cell (inkCells.ts, ENG-W6LEAF) */ cells: InkCells } {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  // the path being built, in device pixels (its points as they are added, under the transform of that moment, as the canvas does)
  let px0 = Infinity, py0 = Infinity, px1 = -Infinity, py1 = -Infinity;
  // (a context property as a number: one a stand-in context does not keep reads 0)
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
  const W = () => g.canvas?.width ?? Infinity, H = () => g.canvas?.height ?? Infinity;
  // the clip's box (device pixels): each clip() narrows it to the path's box, save/restore keep it as the canvas keeps its clip
  let cx0 = -Infinity, cy0 = -Infinity, cx1 = Infinity, cy1 = Infinity;
  const clips: number[][] = [], rows: Array<[Float64Array, Float64Array]> = [];
  const cells: InkCells = new Uint16Array(GRID);
  // (THE SHAPE, NOT ITS BOX: how far left and right the path being built reaches in each row of cells, and the same of the clip: a tree's foot, narrow above and wide
  //  below, held paint in every cell of its box)
  const lo = new Float64Array(GRID).fill(Infinity), hi = new Float64Array(GRID).fill(-Infinity);
  let clo: Float64Array = new Float64Array(GRID).fill(-Infinity), chi: Float64Array = new Float64Array(GRID).fill(Infinity);
  const fresh = () => { px0 = py0 = Infinity; px1 = py1 = -Infinity; lo.fill(Infinity); hi.fill(-Infinity); };
  /** a straight line from one point to another, in device pixels */
  const line = (ax: number, ay: number, bx: number, by: number) => {
    if (!(Number.isFinite(ax) && Number.isFinite(ay) && Number.isFinite(bx) && Number.isFinite(by))) { lo.fill(-Infinity); hi.fill(Infinity); return; }
    if (ay > by) [ax, ay, bx, by] = [bx, by, ax, ay];
    const one = H() / GRID, at = (y: number) => (by - ay < 1e-9 ? ax : ax + ((bx - ax) * (Math.max(ay, Math.min(by, y)) - ay)) / (by - ay));
    for (let k = Math.max(0, Math.floor((ay - 2) / one)); k < GRID && k * one <= by + 2; k++) {
      const u = by - ay < 1e-9 ? Math.min(ax, bx) : Math.min(at(k * one - 2), at((k + 1) * one + 2)), v = by - ay < 1e-9 ? Math.max(ax, bx) : Math.max(at(k * one - 2), at((k + 1) * one + 2));
      if (u < lo[k]) lo[k] = u; if (v > hi[k]) hi[k] = v;
    }
  };
  /** the points a piece of the path lies between: every line from one to another */
  const hull = (q: ReadonlyArray<readonly [number, number]>) => { for (let i = 0; i < q.length; i++) for (let j = i + 1; j < q.length; j++) line(...q[i], ...q[j]); };
  let from: readonly [number, number] | null = null, begun: readonly [number, number] | null = null;
  const dev = (t: M, x: number, y: number) => [t.a * x + t.c * y + t.e, t.b * x + t.d * y + t.f] as const;
  const box4 = (t: M, x: number, y: number, w: number, h: number) => hull([dev(t, x, y), dev(t, x + w, y), dev(t, x + w, y + h), dev(t, x, y + h)]);
  const go = (...q: Array<readonly [number, number]>) => { hull(from ? [from, ...q] : q); from = q[q.length - 1]; begun ??= from; };
  /** marked with two pixels more all round: a picture is drawn smoothed. `shape`: only as far as the path reaches in each row */
  const mark = (bx0: number, by0: number, bx1: number, by1: number, shape = false) => {
    // (rubbing out, and colour laid on paint alone, bring none where there was none)
    if (NO_NEW.has(g.globalCompositeOperation)) return;
    const w = W(), h = H(), at = (v: number, all: number) => Math.max(0, Math.min(GRID - 1, Math.floor((v * GRID) / all) || 0));
    for (let y = at(by0 - 2, h), z = at(by1 + 2, h); y <= z; y++) {
      const l = Math.max(bx0, clo[y], shape ? lo[y] : -Infinity), q = Math.min(bx1, chi[y], shape ? hi[y] : Infinity);
      if (q < l) continue;
      const a = at(l - 2, w), b = at(q + 2, w);
      cells[y] |= ((2 << b) - 1) & ~((1 << a) - 1);
    }
  };
  const all = () => { x0 = 0; y0 = 0; x1 = W(); y1 = H(); cells.fill(0xffff); };
  const m = (): M => g.getTransform();
  const pt = (t: M, x: number, y: number) => {
    const X = t.a * x + t.c * y + t.e, Y = t.b * x + t.d * y + t.f;
    if (!(Number.isFinite(X) && Number.isFinite(Y))) { px0 = py0 = -Infinity; px1 = py1 = Infinity; return; }
    if (X < px0) px0 = X; if (X > px1) px1 = X; if (Y < py0) py0 = Y; if (Y > py1) py1 = Y;
  };
  // (a circle's or ellipse's box: its centre +- the radius along each user axis, under the transform)
  const disc = (x: number, y: number, rx: number, ry: number) => {
    const t = m(), r = Math.max(Math.abs(rx), Math.abs(ry));
    pt(t, x - r, y - r); pt(t, x + r, y - r); pt(t, x - r, y + r); pt(t, x + r, y + r);
  };
  const rectPts = (x: number, y: number, w: number, h: number) => { const t = m(); pt(t, x, y); pt(t, x + w, y); pt(t, x, y + h); pt(t, x + w, y + h); };
  // (a box painted: widened by the shadow the context would cast with it, then taken into the ink box)
  const take = (bx0: number, by0: number, bx1: number, by1: number, shape = false) => {
    if (!(bx1 >= bx0 && by1 >= by0)) return;
    const blur = num(g.shadowBlur), ox = num(g.shadowOffsetX), oy = num(g.shadowOffsetY);
    if ((blur > 0 || ox || oy) && typeof g.shadowColor === 'string' && !/^(transparent|rgba\([^)]*,\s*0(\.0*)?\))$/.test(String(g.shadowColor).replace(/\s+/g, ''))) {
      const s = blur * 2 + 2;
      shape = false;
      bx0 = Math.min(bx0, bx0 + ox - s); by0 = Math.min(by0, by0 + oy - s); bx1 = Math.max(bx1, bx1 + ox + s); by1 = Math.max(by1, by1 + oy + s);
    }
    // (and to the canvas: a paint wholly off it takes nothing, else two off either side would box the whole canvas between them)
    bx0 = Math.max(bx0, cx0, 0); by0 = Math.max(by0, cy0, 0); bx1 = Math.min(bx1, cx1, W()); by1 = Math.min(by1, cy1, H());
    if (!(bx1 > bx0 && by1 > by0)) return;
    mark(bx0, by0, bx1, by1, shape);
    if (bx0 < x0) x0 = bx0; if (by0 < y0) y0 = by0; if (bx1 > x1) x1 = bx1; if (by1 > y1) y1 = by1;
  };
  const scaleOf = (t: M) => Math.max(Math.hypot(t.a, t.b), Math.hypot(t.c, t.d));
  const fill = (shape = false) => { if (shape && from && begun) line(...from, ...begun); take(px0, py0, px1, py1, shape); };
  const stroke = () => {
    const t = m();
    // (half the line's width out from the path, and a miter join's spike: up to miterLimit half-widths)
    const lw = (num(g.lineWidth) || 1) * scaleOf(t);
    const out = lw * (g.lineJoin === 'round' || g.lineJoin === 'bevel' ? 1 : Math.max(1, num(g.miterLimit) || 10)) + lw;
    take(px0 - out, py0 - out, px1 + out, py1 + out);
  };
  /** all round a point */
  const round = (x: number, y: number, r: number) => box4(m(), x - Math.abs(r), y - Math.abs(r), 2 * Math.abs(r), 2 * Math.abs(r));
  // (filters and composite modes that can paint outside what is drawn: the whole canvas)
  const unknown = () => (typeof g.filter === 'string' && g.filter !== '' && g.filter !== 'none' ? all() : undefined);
  const hooks: Record<string, (...a: never[]) => unknown> = {
    save: () => { clips.push([cx0, cy0, cx1, cy1]); rows.push([clo, chi]); return g.save(); },
    reset: () => { cx0 = cy0 = -Infinity; cx1 = cy1 = Infinity; clips.length = 0; rows.length = 0; clo = new Float64Array(GRID).fill(-Infinity); chi = new Float64Array(GRID).fill(Infinity); from = begun = null; fresh(); return (g as unknown as { reset: () => void }).reset(); },
    restore: () => { const c = clips.pop(); if (c) [cx0, cy0, cx1, cy1] = c; const q = rows.pop(); if (q) [clo, chi] = q; return g.restore(); },
    // (a clip by a Path2D: its reach is not known here, so it narrows nothing)
    clip: (...a: unknown[]) => {
      if (!a.length || typeof a[0] === 'string') { cx0 = Math.max(cx0, px0); cy0 = Math.max(cy0, py0); cx1 = Math.min(cx1, px1); cy1 = Math.min(cy1, py1); if (from && begun) line(...from, ...begun); clo = clo.map((v, k) => Math.max(v, lo[k])); chi = chi.map((v, k) => Math.min(v, hi[k])); }
      return (g.clip as (...a: unknown[]) => void)(...a);
    },
    beginPath: () => { from = begun = null; fresh(); return g.beginPath(); },
    closePath: () => { if (from && begun) line(...from, ...begun); from = begun; return g.closePath(); },
    moveTo: (x: number, y: number) => { const t = m(); pt(t, x, y); if (from && begun) line(...from, ...begun); from = begun = dev(t, x, y); hull([from, from]); return g.moveTo(x, y); },
    lineTo: (x: number, y: number) => { const t = m(); pt(t, x, y); go(dev(t, x, y)); return g.lineTo(x, y); },
    // (a curve lies inside the hull of its points)
    quadraticCurveTo: (cx: number, cy: number, x: number, y: number) => { const t = m(); pt(t, cx, cy); pt(t, x, y); go(dev(t, cx, cy), dev(t, x, y)); return g.quadraticCurveTo(cx, cy, x, y); },
    bezierCurveTo: (a: number, b: number, c: number, d: number, x: number, y: number) => { const t = m(); pt(t, a, b); pt(t, c, d); pt(t, x, y); go(dev(t, a, b), dev(t, c, d), dev(t, x, y)); return g.bezierCurveTo(a, b, c, d, x, y); },
    arc: (x: number, y: number, r: number, s: number, e: number, ccw?: boolean) => { disc(x, y, r, r); round(x, y, r); go(dev(m(), x + r * Math.cos(s), y + r * Math.sin(s))); go(dev(m(), x + r * Math.cos(e), y + r * Math.sin(e))); return g.arc(x, y, r, s, e, ccw); },
    arcTo: (a: number, b: number, c: number, d: number, r: number) => { const t = m(); pt(t, a, b); pt(t, c, d); disc(a, b, r, r); round(a, b, r); go(dev(t, a, b), dev(t, c, d)); return g.arcTo(a, b, c, d, r); },
    ellipse: (x: number, y: number, rx: number, ry: number, rot: number, s: number, e: number, ccw?: boolean) => { disc(x, y, rx, ry); round(x, y, Math.max(Math.abs(rx), Math.abs(ry))); go(dev(m(), x, y)); return g.ellipse(x, y, rx, ry, rot, s, e, ccw); },
    rect: (x: number, y: number, w: number, h: number) => { rectPts(x, y, w, h); box4(m(), x, y, w, h); from = begun = dev(m(), x, y); return g.rect(x, y, w, h); },
    roundRect: (x: number, y: number, w: number, h: number, r?: unknown) => { rectPts(x, y, w, h); box4(m(), x, y, w, h); from = begun = dev(m(), x, y); return (g as unknown as { roundRect: (...a: unknown[]) => void }).roundRect(x, y, w, h, r); },
    fill: (...a: unknown[]) => { unknown(); if (a.length && typeof a[0] === 'object') all(); else fill(true); return (g.fill as (...a: unknown[]) => void)(...a); },
    stroke: (...a: unknown[]) => { unknown(); if (a.length) all(); else stroke(); return (g.stroke as (...a: unknown[]) => void)(...a); },
    fillRect: (x: number, y: number, w: number, h: number) => {
      unknown();
      const s = [px0, py0, px1, py1];
      px0 = py0 = Infinity; px1 = py1 = -Infinity; rectPts(x, y, w, h); fill();
      [px0, py0, px1, py1] = s;
      return g.fillRect(x, y, w, h);
    },
    strokeRect: (x: number, y: number, w: number, h: number) => {
      unknown();
      const s = [px0, py0, px1, py1];
      px0 = py0 = Infinity; px1 = py1 = -Infinity; rectPts(x, y, w, h); stroke();
      [px0, py0, px1, py1] = s;
      return g.strokeRect(x, y, w, h);
    },
    drawImage: (img: CanvasImageSource, ...a: number[]) => {
      unknown();
      // (its destination: (dx, dy) at the picture's own size, (dx, dy, dw, dh), or the last four of nine)
      let dx: number, dy: number, dw: number, dh: number;
      if (a.length >= 8) [, , , , dx, dy, dw, dh] = a;
      else if (a.length >= 4) [dx, dy, dw, dh] = a;
      else {
        [dx, dy] = a;
        const s = img as { width?: number; height?: number; videoWidth?: number; videoHeight?: number };
        dw = s.videoWidth || s.width || 0; dh = s.videoHeight || s.height || 0;
      }
      const s = [px0, py0, px1, py1];
      px0 = py0 = Infinity; px1 = py1 = -Infinity; rectPts(dx, dy, dw, dh); fill();
      [px0, py0, px1, py1] = s;
      return (g.drawImage as (...a: unknown[]) => void)(img, ...a);
    },
    putImageData: (d: ImageData, x: number, y: number, ...a: number[]) => {
      take(x, y, x + d.width, y + d.height);
      return (g.putImageData as (...a: unknown[]) => void)(d, x, y, ...a);
    },
    fillText: (...a: unknown[]) => { all(); return (g.fillText as (...a: unknown[]) => void)(...a); },
    strokeText: (...a: unknown[]) => { all(); return (g.strokeText as (...a: unknown[]) => void)(...a); },
  };
  const ctx = new Proxy(g, {
    get(t, k) {
      if (typeof k === 'string' && k in hooks) return hooks[k];
      const v = (t as unknown as Record<string | symbol, unknown>)[k];
      return typeof v === 'function' ? (v as (...a: unknown[]) => unknown).bind(t) : v;
    },
    set(t, k, v) { (t as unknown as Record<string | symbol, unknown>)[k] = v; return true; },
  });
  const box = (margin = 0): InkBox | null => {
    if (!(x1 >= x0 && y1 >= y0)) return null;
    const bx0 = Math.max(0, Math.floor(x0) - margin), by0 = Math.max(0, Math.floor(y0) - margin);
    const bx1 = Math.min(W(), Math.ceil(x1) + margin), by1 = Math.min(H(), Math.ceil(y1) + margin);
    return bx1 > bx0 && by1 > by0 ? { x0: bx0, y0: by0, x1: bx1, y1: by1 } : null;
  };
  return { ctx, box, cells };
}
