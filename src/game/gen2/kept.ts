/**
 * What the check and its repair did to one proven build, kept with its plan (the lead, 12-30: 1-7 stood still over a second at its start,
 * all of it a check whose answer never changes). A list written under the generator's own stamp (seedList.ts GEN_STAMP) carries one of
 * these for each seed and setting; Play lays the plan, does the same things to it and skips the check. tools/engine/provenKept.ts writes
 * them from the long way's own build and proves the two alike, part by part; what these fields cannot say is never written (keptOf), and
 * such a seed goes the long way.
 * And the swing figures the lay asked for (`t`): a liana's perch is sized by the engine's own press flown from every hold and moment, over a
 * second of it on 1-6 and 2-1, for numbers that are the same each time.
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
  /** the lay's swing figures, in the order it asked for them (`figure` below) */
  t?: unknown[];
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

// ───────────────────────────── the figures of a lay ─────────────────────────────

let tape: { read: boolean; at: unknown[]; i: number; busy: boolean } | null = null;
/** a figure the lay works out slowly (plain numbers: JSON says it whole): worked out; or, on a lay whose plan keeps its figures, the next
 *  one it kept. One asked for while another is worked out is part of that one */
export function figure<T>(work: () => T): T {
  const t = tape;
  if (!t || t.busy) return work();
  if (t.read) {
    if (t.i >= t.at.length) throw new Error('gen2 kept: the lay asks for more figures than its plan keeps');
    return t.at[t.i++] as T;
  }
  t.busy = true;
  try { const v = work(); t.at.push(v); return v; } finally { t.busy = false; }
}
function during<T>(t: NonNullable<typeof tape>, lay: () => T): T { const was = tape; tape = t; try { return lay(); } finally { tape = was; } }
/** a lay from the figures its plan keeps: each of them asked for, once, or the plan is not this lay's (it throws; seedList.ts goes the long way) */
export function layWith<T>(at: unknown[], lay: () => T): T {
  const t = { read: true, at, i: 0, busy: false }, v = during(t, lay);
  if (t.i !== at.length) throw new Error(`gen2 kept: the lay asked for ${t.i} of the ${at.length} figures its plan keeps`);
  return v;
}
/** a lay the long way, its figures noted into `at` */
export const layNoting = <T>(at: unknown[], lay: () => T): T => during({ read: false, at, i: 0, busy: false }, lay);
