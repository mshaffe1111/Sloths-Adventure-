/**
 * What the check and its repair did to one proven build, kept with its plan (the lead, 12-30: 1-7 stood still over a second at its start,
 * all of it a check whose answer never changes). A list written under the generator's own stamp (seedList.ts GEN_STAMP) carries one of
 * these for each seed and setting; Play lays the plan, does the same things to it and skips the check. tools/engine/provenKept.ts writes
 * them from the long way's own build and proves the two alike, part by part; what these fields cannot say is never written (keptOf), and
 * such a seed goes the long way.
 * Places, not ids: each number is a piece's index in the stage's list as the lay left it.
 */
import type { GeneratedStage } from '../stageGenerator.ts';

export interface Kept {
  /** platforms, animals and pickups taken out */
  p?: number[];
  e?: number[];
  c?: number[];
  /** pickups moved: index, x, y */
  m?: Array<[number, number, number]>;
}
type Lists = Pick<GeneratedStage, 'platforms' | 'enemies' | 'collectibles'>;
/** the lists as the lay left them: the objects themselves, and where each pickup lay */
export interface ListsLaid { platforms: unknown[]; enemies: unknown[]; collectibles: unknown[]; at: Array<[number, number]> }
export const listsLaid = (st: Lists): ListsLaid => ({ platforms: [...st.platforms], enemies: [...st.enemies], collectibles: [...st.collectibles], at: st.collectibles.map((c) => [c.x, c.y]) });

/** which of `was` are gone from `now`; null when `now` holds anything else or in another order */
function gone(was: readonly unknown[], now: readonly unknown[]): number[] | null {
  const out: number[] = [];
  let j = 0;
  was.forEach((q, i) => { if (now[j] === q) j++; else out.push(i); });
  return j === now.length ? out : null;
}
/** what was done to the stage since `was`; null when it was more than a Kept can say (a stone laid, a list in another order) */
export function keptOf(was: ListsLaid, st: Lists): Kept | null {
  const p = gone(was.platforms, st.platforms), e = gone(was.enemies, st.enemies), c = gone(was.collectibles, st.collectibles);
  if (!p || !e || !c) return null;
  const m = (was.collectibles as Lists['collectibles']).flatMap((q, i): Array<[number, number, number]> => (c.includes(i) || (q.x === was.at[i][0] && q.y === was.at[i][1]) ? [] : [[i, q.x, q.y]]));
  return { ...(p.length ? { p } : {}), ...(e.length ? { e } : {}), ...(c.length ? { c } : {}), ...(m.length ? { m } : {}) };
}
/** the same done again, on a fresh lay of the same plan */
export function doKept(k: Kept, st: Lists): void {
  for (const [i, x, y] of k.m ?? []) { st.collectibles[i].x = x; st.collectibles[i].y = y; }
  const without = <T>(xs: T[], out: number[] | undefined): T[] => (out ? xs.filter((_, i) => !out.includes(i)) : xs);
  st.platforms = without(st.platforms, k.p);
  st.enemies = without(st.enemies, k.e);
  st.collectibles = without(st.collectibles, k.c);
}
