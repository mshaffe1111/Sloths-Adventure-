/**
 * smallest — ROUND THE GAME OF CATCH (8-3, ENG-W5E; reference/design/v2/w8-3-level.md): who watches him come in, and the smallest of them with her jar of light.
 * On the way in pair after pair of eyes opens in the dark, each further on and higher than the last, and every pair follows him. In the quiet place somebody very small peeps out behind the old one: to who stands
 * still, thumb off, she comes, holds her light up to his face, looks at him, and runs back. He may walk straight on. In his own turn it is she who will not let go; and on the way out he walks by the light she lent
 * him, under fireflies half of which are nodding off. Nothing here is asked of him, and nothing hurts. World px and s.
 */
export interface SmallestRow {
  /** the dark trunks of the way in: their middle, and the floor they stand on */
  trunks?: Array<{ x: number; y: number }>;
  /** the pairs of eyes, in the order he comes to them; how big */
  pairs?: Array<{ x: number; y: number; k: number }>;
  /** where she peeps out */
  quiet?: { x: number; floor: number };
  /** the way out: fireflies over it */
  lights?: { x0: number; x1: number; floor: number };
}
export const SMALLEST = {
  /** a pair opens when he is this near (px along the way), this fast (s) */
  opens: 420, lids: 0.35,
  /** he stands still so long (s), no further from her than this: she comes */
  still: 0.7, near: 520,
  /** she runs so fast (px/s), stops so far from him, and looks at him so long (s) */
  runs: 230, stops: 44, looks: 1.7,
} as const;
export type SmallPart = 'peeps' | 'comes' | 'looks' | 'back';
/** where she is, step by step: her place `x`, what she does, since when */
export interface SmallRun { part: SmallPart; x: number; since: number; still: number; been: boolean }
export const smallRun = (q: { x: number }): SmallRun => ({ part: 'peeps', x: q.x, since: 0, still: 0, been: false });
/** `calm`: he stands on her floor and no thumb is down */
export function smallStep(r: SmallRun, q: { x: number }, px: number, calm: boolean, dt: number): void {
  r.since += dt; const to = (x: number) => { const d = x - r.x, s = SMALLEST.runs * dt; r.x += Math.abs(d) < s ? d : Math.sign(d) * s; return Math.abs(x - r.x) < 1; }, go = (p: SmallPart) => { r.part = p; r.since = 0; };
  r.still = calm ? r.still + dt : 0;
  if (r.part === 'peeps') { if (r.still > SMALLEST.still && Math.abs(px - q.x) < SMALLEST.near && !r.been) go('comes'); }
  else if (r.part === 'comes') { if (!calm) go('back'); else if (to(px + Math.sign(q.x - px || 1) * SMALLEST.stops)) { r.been = true; go('looks'); } }
  else if (r.part === 'looks') { if (r.since > SMALLEST.looks || !calm) go('back'); }
  else if (to(q.x)) go('peeps');
}
