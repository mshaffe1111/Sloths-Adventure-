/**
 * limbLine — the rows of the great tree's LIMBS (limbArt.ts draws them; DIRECT-57 12-22) and what is wrong with them. A floor laid with `limb`
 * (direct/lay.ts Floor) has no look of its own: a limb's walked edge lies along it, or the level is not laid. So nothing he stands on up the
 * tree can float: a limb grows from the trunk, from another limb, or from the ground. Pure.
 */
import type { Platform } from './types.ts';

/** a limb: its middle line from its root to its tip, [x, y, how thick] */
export interface Limb {
  pts: ReadonlyArray<readonly [number, number, number]>;
  /** the first and last of its points he walks between (its top edge there is the floor's top); absent: it only holds something up */
  walk?: readonly [number, number];
  /** the hooks of a net that hangs from it, [x, y]: a loop of rope round the bough at each */
  loops?: ReadonlyArray<readonly [number, number]>;
  /** a twig that holds a dead bough: drawn plainer than other bare wood, so the bough is seen to stand on something */
  twig?: true;
  /** it shares the middle of a floor with a limb that goes the other way */
  join?: true;
  /** in front of every other limb: an arm whose loops must be seen */
  front?: true;
  /** false: its root is not sunk in bark (it stands on the ground) */
  sink?: false;
}
/** a floor's top may lie this far off the edge he sees (px) */
export const LIMB_FIT = 4;

/** the height of a limb's walked edge at x; null: he does not walk it there */
export function edgeAt(l: Limb, x: number): number | null {
  if (!l.walk) return null;
  for (let i = l.walk[0]; i < l.walk[1]; i++) {
    const [a, y0, w0] = l.pts[i], [b, y1, w1] = l.pts[i + 1], lo = Math.min(a, b), hi = Math.max(a, b);
    if (x < lo - 1 || x > hi + 1 || a === b) continue;
    const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return y0 + (y1 - y0) * t - (w0 + (w1 - w0) * t) / 2;
  }
  return null;
}
/** whether (x, y) is inside a limb's wood */
export function inLimb(l: Limb, x: number, y: number, over = 6): boolean {
  for (let i = 0; i + 1 < l.pts.length; i++) {
    const [ax, ay, aw] = l.pts[i], [bx, by, bw] = l.pts[i + 1], len = (bx - ax) ** 2 + (by - ay) ** 2 || 1;
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / len));
    if (Math.hypot(x - ax - (bx - ax) * t, y - ay - (by - ay) * t) <= (aw + (bw - aw) * t) / 2 + over) return true;
  }
  return false;
}

/** what is wrong, in words. `trunk`: the great tree's own wood at a height, [x0, x1] (null: none there) */
export function limbFaults(limbs: readonly Limb[], platforms: readonly Platform[], trunk: (y: number) => readonly [number, number] | null): string[] {
  const out: string[] = [];
  limbs.forEach((l, i) => {
    const [x, y] = l.pts[0], at = `limb ${i} at x ${Math.round(x)}, y ${Math.round(y)}`, t = trunk(y);
    if (l.pts.length < 2 || l.pts.some((p) => !(p[2] >= 6))) out.push(`${at}: a limb is two points or more, each 6 px thick or more`);
    if (l.walk && !(l.walk[0] >= 0 && l.walk[1] > l.walk[0] && l.walk[1] < l.pts.length)) out.push(`${at}: walks ${l.walk.join(' to ')} of ${l.pts.length} points`);
    const grown = (t && x >= t[0] && x <= t[1]) || limbs.some((q) => q !== l && inLimb(q, x, y)) || (l.sink === false && platforms.some((p) => p.art !== 'limb' && y >= p.y - 6 && y <= p.y + p.height && x >= p.x && x <= p.x + p.width));
    if (!grown) out.push(`${at}: it grows from nothing (its root is in the trunk, in another limb or in the ground)`);
  });
  // (moss on top: he can stand on it. All of a mossed edge is a floor)
  limbs.forEach((l, i) => {
    if (!l.walk) return;
    const a = l.pts[l.walk[0]][0], b = l.pts[l.walk[1]][0], bare: number[] = [];
    for (let k = 0; k <= 20; k++) { const x = a + (b - a) * (0.01 + 0.049 * k), e = edgeAt(l, x); if (e !== null && !platforms.some((p) => x >= p.x - 3 && x <= p.x + p.width + 3 && Math.abs(p.y - e) <= LIMB_FIT)) bare.push(Math.round(x)); }
    if (bare.length) out.push(`limb ${i}: mossed where there is no floor (x ${bare[0]} to ${bare[bare.length - 1]}, y ${Math.round(edgeAt(l, bare[0])!)})`);
  });
  for (const p of platforms) {
    if (p.art !== 'limb') continue;
    for (const x of [p.x + 3, p.x + p.width / 2, p.x + p.width - 3]) {
      const off = Math.min(...limbs.map((l) => { const e = edgeAt(l, x); return e === null ? Infinity : Math.abs(e - p.y); }));
      if (off > LIMB_FIT) { out.push(`the limb floor at x ${Math.round(p.x)}..${Math.round(p.x + p.width)}, y ${p.y}: ${off === Infinity ? 'no limb is drawn along it' : `its limb is drawn ${Math.round(off)} px off it`} at x ${Math.round(x)}`); break; }
    }
  }
  return out;
}
