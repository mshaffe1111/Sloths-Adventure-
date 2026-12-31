/**
 * littleSpark — THE LITTLE COAL COMES WITH HIM (ENG-W9FIRE; World 9, 9-4's end). His lamp burns, and out of its bowl hops one small spark. It hops along after him, waits when he waits, runs up when he runs, and where the
 * mat lies it lies down on it and stays. Nothing to do, nothing to lose: no fire has it, no tap, no way of his leaves it behind.
 * Pure (no canvas, no engine): run by pieces/tapCoalPiece.ts (TapCoalRow.mat).
 */
export const SPARK = {
  r: 9,
  /** out of the bowl so long after it burns (s); that hop, how long (s) and high (px) */
  after: 0.4, out: 0.55, outUp: 54,
  /** it keeps this far behind him (px), and is content this near to that (px) */
  behind: 54, near: 12,
  /** a hop: this long (s), this high (px), and at most this far; when he is far off, further (px) */
  hop: 0.24, up: 20, far: 60, most: 130,
  /** beside him it only trembles: this high (px); near the mat it runs on ahead (px) */
  rest: 3, mat: 210,
} as const;
export interface Spark { phase: 'in' | 'out' | 'with' | 'mat' | 'lies'; t: number; x: number; y: number; x0: number; y0: number; x1: number; h: number; T: number; /** hops so far */ hops: number }
export const newSpark = (x: number, y: number): Spark => ({ phase: 'in', t: 0, x, y, x0: x, y0: y, x1: x, h: 0, T: SPARK.after, hops: 0 });
/** one step: `him` his middle, `floor` the ground it hops on, `mat` where it lies down. What happened, for its noises */
export function stepSpark(q: Spark, dt: number, him: number, floor: number, mat: number): 'out' | 'hop' | 'lies' | null {
  if (q.phase === 'lies') { q.t += dt; return null; }
  q.t += dt;
  const u = Math.min(1, q.t / q.T);
  if (q.phase !== 'in') { q.x = q.x0 + (q.x1 - q.x0) * u; q.y = q.y0 + (floor - SPARK.r - q.y0) * u - 4 * q.h * u * (1 - u); }
  if (u < 1) return null;
  const go = (x1: number, h: number, T: number) => Object.assign(q, { t: 0, x0: q.x, y0: q.y, x1, h, T });
  if (q.phase === 'in') { q.phase = 'out'; go(q.x + 40, SPARK.outUp, SPARK.out); return 'out'; }
  if (q.phase === 'mat' && Math.abs(q.x - mat) < 2) { q.phase = 'lies'; q.t = 0; q.x = mat; q.y = floor - SPARK.r; return 'lies'; }
  if (him > mat - SPARK.mat) q.phase = 'mat'; else if (q.phase === 'out') q.phase = 'with';
  // (behind him, on the side it is on: he turns round, and it does not run round him)
  const side = q.x > him ? 1 : -1, want = q.phase === 'mat' ? mat : him + side * SPARK.behind, d = want - q.x;
  if (q.phase === 'with' && Math.abs(d) < SPARK.near) { go(q.x, SPARK.rest, SPARK.hop); return null; }
  const most = q.phase === 'mat' || Math.abs(d) > 120 ? SPARK.most : SPARK.far;
  q.hops++;
  go(q.x + Math.max(-most, Math.min(most, d)), SPARK.up * Math.min(1, 0.5 + Math.abs(d) / 80), SPARK.hop);
  return 'hop';
}
