/**
 * threadPicture — HIS WHOLE WAY, SEWN (World 9's 9-8; the lead's choice 12-25: "his whole way is Dot, beak on wrong; and every extra loop he made is in it"; ENG-W5D). The way he came, step for step
 * (behindHim.ts `way`), is laid along one line that draws a small bird: where on the line, by how far along his way it was; and each hop, each lap, each time he turned back is a wiggle in it, his own.
 * No two children get the same one. Pure: a way in, stitches out; pieces/threadCloth.ts draws them.
 */
export interface Dot2 { x: number; y: number }
/** a stitch: where, in a box 100 wide and 100 high; `under`: the thread goes behind the cloth to get here */
export interface Stitch extends Dot2 { under: boolean }

/** THE BIRD, one line after the other as a hand would sew her: three tail feathers, round the body, the beak (on the back of her head), the wing, two legs, the eye. She looks to the left */
const BIRD: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  [[70, 62], [80, 72], [95, 78], [82, 77], [70, 64], [77, 77], [88, 89], [76, 81], [67, 66], [69, 79], [75, 95], [65, 80], [61, 70],
    [52, 76], [41, 76], [31, 69], [25, 58], [24, 46], [22, 37], [23, 27], [30, 19], [40, 17], [49, 21], [54, 28],
    [75, 17], [97, 7], [77, 23], [55, 34], [59, 45], [65, 55], [70, 62]],
  [[59, 46], [50, 42], [42, 47], [38, 57], [44, 61], [40, 66], [49, 66], [48, 70], [58, 66], [66, 57]],
  [[45, 77], [45, 90], [38, 92], [45, 90], [50, 92]],
  [[54, 75], [55, 90], [48, 93], [55, 90], [61, 92]],
  [[34, 29], [37, 32], [34, 35], [31, 32], [34, 29]],
];
/** ...AND LAST OF ALL, beside her, small: a sloth who looks up at her. His head, his body with its foot, an arm out to her, the dark patch at his eye, his nose and his smile */
const SLOTH: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  [[16, 82.5], [20, 81], [23, 78], [21.5, 75], [19.5, 71], [14.5, 67.6], [8.5, 68.6], [4.8, 73], [4.6, 78], [8, 82], [12, 83], [16, 82.5]],
  [[8, 83], [5, 87], [4.4, 92], [7.5, 96], [14, 96.6], [21, 96.6], [21.5, 94.4], [18, 93.4], [18.8, 88], [16.5, 83]],
  [[15, 86], [21, 85.5], [27, 80.5], [29.2, 82.6], [23, 89], [17, 91]],
  [[10.5, 77.4], [13.6, 75.4], [16.6, 75.6]],
  [[17, 80], [19.6, 79.8]],
];
/** HOW LOOSE HER LINE IS, thread by thread, point by point (0..1 of a wiggle): her beak on wrong is the joke and stays a beak, her feathers and feet stay feathers and feet, her face has no second beak; his way
 *  is all down her front, her back and round her wing */
const LOOSE: ReadonlyArray<number | readonly number[]> = [
  [0.4, 0.35, 0.2, 0.35, 0.4, 0.35, 0.2, 0.35, 0.4, 0.35, 0.2, 0.4, 1, 1, 1, 1, 1, 0.7, 0.5, 0.6, 0.9, 1, 0.7, 0.4, 0.3, 0.15, 0.3, 0.6, 1, 1, 0.6], 0.8, 0.35, 0.35,
];
/** how much of his own way is left in the line: a wiggle is so many of the box's hundredths for a hundred px of it, and never more than this */
export const WIGGLE = { per100: 4.4, most: 4.8, /** what counts as a wiggle: whatever is off the middle of so much of his way (px, either side) */ over: 260, stitches: 900 } as const;

/** a line through its points, round at the corners */
function smooth(q: ReadonlyArray<readonly [number, number]>, each = 8): Dot2[] {
  const out: Dot2[] = [], P = (i: number) => q[Math.max(0, Math.min(q.length - 1, i))];
  for (let i = 0; i + 1 < q.length; i++) for (let k = 0; k < each; k++) {
    // (Catmull and Rom's, drawn in a little, so that a feather keeps its tip)
    const t = k / each, [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)], m = 0.38, t2 = t * t, t3 = t2 * t;
    const h = (n: 0 | 1) => (2 * t3 - 3 * t2 + 1) * b[n] + (t3 - 2 * t2 + t) * (c[n] - a[n]) * m + (-2 * t3 + 3 * t2) * c[n] + (t3 - t2) * (d[n] - b[n]) * m;
    out.push({ x: h(0), y: h(1) });
  }
  out.push({ x: q[q.length - 1][0], y: q[q.length - 1][1] });
  return out;
}
const LINES = [...BIRD, ...SLOTH].map((b) => smooth(b));
/** so many of its threads are the bird's; the rest are his */
export const BIRDS = BIRD.length;

/** ...at a place along a thread, in the smooth line's points */
function loose(n: number, i: number): number { const q = LOOSE[n] ?? 0; if (typeof q === 'number') return q; const k = Math.min(q.length - 1, i / 8), a = Math.floor(k), b = Math.min(q.length - 1, a + 1); return q[a] + (q[b] - q[a]) * (k - a); }

/** his way, sewn. A way too short to be one gives the bird alone */
export function sew(way: readonly Dot2[]): Stitch[] {
  // the bird, by its length
  const long = LINES.map((l) => l.slice(1).reduce((s, q, i) => s + Math.hypot(q.x - l[i].x, q.y - l[i].y), 0)), all = long.reduce((a, b) => a + b, 0), W = WIGGLE;
  // his way, by its length: and at each place how far he was off the middle of what lay round it
  const at: number[] = [0];
  for (let i = 1; i < way.length; i++) at.push(at[i - 1] + Math.min(60, Math.hypot(way[i].x - way[i - 1].x, way[i].y - way[i - 1].y)));
  const total = at[at.length - 1] ?? 0, off: Dot2[] = [];
  let a = 0, b = 0, sx = 0, sy = 0;
  for (let i = 0; i < way.length; i++) {
    // (as much on the one side of him as on the other, at its ends too)
    const w = Math.min(W.over, at[i], total - at[i]) + 1e-6;
    while (b < way.length && at[b] <= at[i] + w) { sx += way[b].x; sy += way[b].y; b++; }
    while (at[a] < at[i] - w) { sx -= way[a].x; sy -= way[a].y; a++; }
    const n = b - a, dx = ((way[i].x - sx / n) * W.per100) / 100, dy = ((way[i].y - sy / n) * W.per100) / 100, l = Math.hypot(dx, dy), k = l > W.most ? W.most / l : 1;
    off.push({ x: dx * k, y: dy * k });
  }
  // (a thread bends, it does not jump: each place takes a little of its neighbors)
  const soft = off.map((_, i) => { let x = 0, y = 0, n = 0; for (let k = Math.max(0, i - 2); k <= Math.min(off.length - 1, i + 2); k++) { x += off[k].x; y += off[k].y; n++; } return { x: x / n, y: y / n }; });
  const out: Stitch[] = [];
  let gone = 0, j = 0;
  LINES.forEach((l, n) => {
    const count = Math.max(6, Math.round((W.stitches * long[n]) / all));
    let i = 0, s = 0;
    for (let k = 0; k <= count; k++) {
      const u = (long[n] * k) / count;
      while (i + 2 < l.length && s + Math.hypot(l[i + 1].x - l[i].x, l[i + 1].y - l[i].y) < u) { s += Math.hypot(l[i + 1].x - l[i].x, l[i + 1].y - l[i].y); i++; }
      const d = Math.hypot(l[i + 1].x - l[i].x, l[i + 1].y - l[i].y) || 1, f = Math.min(1, (u - s) / d), here = ((gone + u) / all) * total;
      while (j + 1 < at.length && at[j + 1] <= here) j++;
      // (a line begins and ends where it should; an eye is small, and keeps its shape)
      const w = off.length ? Math.min(1, u / 6, (long[n] - u) / 6) * loose(n, i + f) : 0, o = soft[j] ?? { x: 0, y: 0 };
      out.push({ x: l[i].x + (l[i + 1].x - l[i].x) * f + o.x * w, y: l[i].y + (l[i + 1].y - l[i].y) * f + o.y * w, under: k === 0 });
    }
    gone += long[n];
  });
  return out;
}
