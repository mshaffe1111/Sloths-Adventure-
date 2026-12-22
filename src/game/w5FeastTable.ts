/**
 * w5FeastTable — WHAT THE FEAST STANDS ON (ENG-W5D; the lead, 12-22 evening: every cake was a plain slab down to the foot of the screen). A cake is a
 * few layers deep and stands on a china plate on the table; under plates and cloths alike the tablecloth falls in long folds into the dusk.
 * Pure: where each cake's foot is. Looks only: no floor or footing reads it.
 */
import type { FeastRow } from './w5Feast.ts';

/** how deep a cake is at the least, how much deeper it may be where a lower table stands by it, and how near (px) */
export const CAKE = { deep: 168, most: 430, near: 520, under: 64, same: 90 } as const;
export interface Standing { x0: number; x1: number; y: number; foot: number; /** its place in the row's cloths */ i: number; /** no other cake against it on that side (a slope going down from it is over its plate's end) */ left: boolean; right: boolean }

const near = (a: number, b: number) => Math.abs(a - b) < 1;
/** every cake with the height of its foot: on the lowest table beside it, or CAKE.deep under its own top */
export function standings(row: Pick<FeastRow, 'cloths' | 'icing'>): Standing[] {
  type P = { x0: number; x1: number; a: number; b: number; i: number; cake: boolean };
  const all: P[] = [
    ...row.cloths.map((c, i) => ({ x0: c.x0, x1: c.x1, a: c.y, b: c.y, i, cake: !!c.cake })),
    ...row.icing.map((r) => ({ x0: r.pts[0].x, x1: r.pts[r.pts.length - 1].x, a: r.pts[0].y, b: r.pts[r.pts.length - 1].y, i: -1, cake: true })),
  ].sort((p, q) => p.x0 - q.x0);
  const runs: P[][] = [];
  for (const p of all) { const r = runs[runs.length - 1]; if (r && near(r[r.length - 1].x1, p.x0)) r.push(p); else runs.push([p]); }
  const out: Standing[] = [];
  for (const run of runs) {
    const foot = run.map((p) => {
      if (!p.cake || p.i < 0) return NaN;
      const by = run.filter((q) => !q.cake && q.a > p.a && q.x0 < p.x1 + CAKE.near && q.x1 > p.x0 - CAKE.near).map((q) => q.a);
      return Math.min(p.a + CAKE.most, Math.max(p.a + CAKE.deep, ...by));
    });
    // (a cake against a lower one goes down past its top; two feet nearly level are one plate's)
    for (let pass = 0; pass < 3; pass++) for (let k = 0; k < run.length; k++) if (!Number.isNaN(foot[k])) for (const j of [k - 1, k + 1]) {
      const q = run[j];
      if (!q) continue;
      const top = j < k ? q.b : q.a;
      if (q.cake && top > run[k].a) foot[k] = Math.max(foot[k], top + CAKE.under);
      if (!Number.isNaN(foot[j]) && Math.abs(foot[j] - foot[k]) < CAKE.same) foot[k] = Math.max(foot[k], foot[j]);
    }
    run.forEach((p, k) => { if (p.i >= 0 && p.cake) out.push({ x0: p.x0, x1: p.x1, y: p.a, foot: foot[k], i: p.i, left: !run[k - 1]?.cake, right: !run[k + 1]?.cake || run[k + 1].i < 0 }); });
  }
  return out;
}

/** one table under the feast: its cloth from x0 to x1 at y; at each end how far its round end reaches past it (0: it ends flat, against
 *  something that stands higher), and from which height down its side shows (Infinity: never, a higher table's cloth hangs before it) */
export interface Table { x0: number; x1: number; y: number; left: TableEnd; right: TableEnd }
export interface TableEnd { out: number; side: number }
export const TABLE = { least: 40, floor: 18, cake: 40 } as const;
/** every table, the lowest first (a higher one's cloth hangs in front): floors of cloth and the cakes' feet, those level with each other one table */
export function tables(row: Pick<FeastRow, 'cloths' | 'icing'>, cakes: readonly Standing[]): Table[] {
  type P = { x0: number; x1: number; y: number; /** a slope: the cloth's height under its ends */ ya?: number; yb?: number; a: number; b: number; cake: boolean };
  const all: P[] = [
    ...row.cloths.filter((c) => !c.cake).map((c) => ({ x0: c.x0, x1: c.x1, y: c.y, a: c.y, b: c.y, cake: false })),
    ...cakes.map((c) => ({ x0: c.x0, x1: c.x1, y: c.foot, a: c.y, b: c.y, cake: true })),
    ...row.icing.map((r) => ({ x0: r.pts[0].x, x1: r.pts[r.pts.length - 1].x, y: NaN, ya: r.pts[0].y + CAKE.deep, yb: r.pts[r.pts.length - 1].y + CAKE.deep, a: r.pts[0].y, b: r.pts[r.pts.length - 1].y, cake: true })),
  ].sort((p, q) => p.x0 - q.x0);
  const out: Table[] = [];
  let from = 0;
  const end = (p: P, q: P | undefined, k: 'a' | 'b'): TableEnd => {
    const out = p.cake ? TABLE.cake : TABLE.floor;
    if (!q) return { out, side: p.y };
    const foot = (k === 'a' ? q.ya : q.yb) ?? q.y;
    // (beside a slope that starts from it the round end hangs on over the slope's own cloth)
    return { out: q[k] - p.y > TABLE.least || (p.cake && q.ya !== undefined && k === 'a') ? out : 0, side: foot < p.y ? Infinity : q.cake && q[k] < p.y ? foot : p.y };
  };
  all.forEach((p, i) => {
    const q = all[i + 1], on = q && near(p.x1, q.x0) ? q : undefined, f = all[from], b = all[from - 1], by = b && near(b.x1, f.x0) ? b : undefined;
    if (on && Math.abs(on.y - p.y) < 8) return;
    if (!Number.isNaN(p.y)) out.push({ x0: f.x0, x1: p.x1, y: f.y, left: end(f, by, 'b'), right: end(p, on, 'a') });
    from = i + 1;
  });
  return out.sort((p, q) => q.y - p.y);
}

/** a cloth falling in folds, `w` across before it repeats, `h` down: every fold its own width and bend, darker toward its foot (a small picture: soft) */
export function bakeFolds(g: CanvasRenderingContext2D, w: number, h: number, dusk: string): void {
  g.fillStyle = '#e9e2dc';
  g.fillRect(0, 0, w, h);
  const FOLDS = [58, 34, 76, 46, 28, 66, 40, 88, 32, 54, 70, 38, 62, 76], sum = FOLDS.reduce((a, b) => a + b, 0), k = w / sum;
  const bend = (i: number, v: number) => (4 + (i % 3) * 3) * Math.sin(v * 2.2 + i * 1.7) * v;
  // (in thin slabs down, each fold's light and valley one smooth turn across it)
  // (48: whole pixels of the baked picture each, so no line shows between two)
  const N = 48, sh = h / N;
  for (let n = 0; n < N; n++) for (const off of [-w, 0, w]) {
    let x = off;
    const v = n / N;
    FOLDS.forEach((f, i) => {
      const W = f * k, x0 = x + bend(i, v), x1 = x + W + bend(i + 1, v), deep = 0.3 + 0.16 * ((i * 0.618) % 1);
      if (x1 > 0 && x0 < w) {
        const c = g.createLinearGradient(x0, 0, x1, 0);
        c.addColorStop(0, `rgba(120, 92, 106, ${(deep * 0.75).toFixed(3)})`); c.addColorStop(0.1, 'rgba(255, 252, 246, 0.1)'); c.addColorStop(0.26, 'rgba(255, 253, 248, 0.62)'); c.addColorStop(0.45, 'rgba(255, 250, 244, 0.12)');
        c.addColorStop(0.62, `rgba(132, 104, 116, ${(deep * 0.25).toFixed(3)})`); c.addColorStop(1, `rgba(120, 92, 106, ${deep.toFixed(3)})`);
        g.fillStyle = c;
        g.fillRect(x0, n * sh, x1 - x0, sh);
      }
      x += W;
    });
  }
  // (shade from what stands on the table, then the light, then the dusk under everything)
  const top = g.createLinearGradient(0, 0, 0, h * 0.2);
  top.addColorStop(0, 'rgba(110, 72, 74, 0.5)'); top.addColorStop(0.4, 'rgba(130, 92, 90, 0.2)'); top.addColorStop(1, 'rgba(130, 92, 90, 0)');
  g.fillStyle = top; g.fillRect(0, 0, w, h * 0.2);
  const [r, q, b] = [1, 3, 5].map((i) => parseInt(dusk.slice(i, i + 2), 16)), down = g.createLinearGradient(0, h * 0.18, 0, h);
  for (const [at, al] of [[0, 0], [0.35, 0.28], [0.7, 0.74], [0.92, 0.97], [1, 1]] as const) down.addColorStop(at, `rgba(${r}, ${q}, ${b}, ${al})`);
  g.fillStyle = down; g.fillRect(0, 0, w, h);
}

/** a cloth's or a plate's loose side against the air, for its left: a soft roll into shadow with a thin line down it, sinking with the folds */
export function bakeHem(g: CanvasRenderingContext2D, w: number, h: number): void {
  const c = g.createLinearGradient(0, 0, w, 0);
  c.addColorStop(0, 'rgba(84, 58, 66, 0.62)'); c.addColorStop(0.3, 'rgba(96, 70, 78, 0.26)'); c.addColorStop(1, 'rgba(96, 70, 78, 0)');
  g.fillStyle = c; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(74, 48, 52, 0.7)'; g.fillRect(0, 0, 1.5, h);
}
/** crumbs on a plate */
export function bakeCrumbs(g: CanvasRenderingContext2D, w: number, h: number): void {
  // (a few, lying where they fell: two or three together, one by itself, never in a row)
  for (const [i, [x, y, r]] of ([[0.06, 0.8, 1.5], [0.2, 0.62, 2.7], [0.26, 0.82, 1.6], [0.31, 0.55, 1.2], [0.55, 0.78, 2.1], [0.6, 0.86, 1.2], [0.9, 0.7, 1.4]] as const).entries()) {
    const a = (i * 0.618034) % 1;
    g.beginPath(); g.ellipse(x * w, y * h, r * 1.35, r, a * 3, 0, 2 * Math.PI);
    g.fillStyle = i % 4 ? '#dfa552' : '#f4e6c4'; g.fill();
    g.strokeStyle = 'rgba(122, 68, 34, 0.75)'; g.lineWidth = 0.8; g.stroke();
  }
}
