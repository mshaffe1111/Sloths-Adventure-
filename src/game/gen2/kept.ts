/**
 * What the check and its repair did to one proven build, kept with its plan (the lead, 12-30: 1-7 stood still over a second at its start,
 * all of it a check whose answer never changes). A list written under the generator's own stamp (seedList.ts GEN_STAMP) carries one of
 * these for each seed and setting; Play lays the plan, does the same things to it and skips the check. tools/engine/provenKept.ts writes
 * them from the long way's own build and proves the two alike, part by part; what these fields cannot say is never written (keptOf), and
 * such a seed goes the long way.
 * And the swing figures the lay asked for (`t`): a liana's perch is sized by the engine's own press flown from every hold and moment, over a
 * second of it on 1-6 and 2-1, for numbers that are the same each time.
 * And the answers of the checks the finished stage is asked (`f`): where its pickups may go, which of them he reaches, what Easy's held jump
 * reaches. Three more walks of the whole stage at each start.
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
  /** the figures of the finish and of Easy's hand on it, from the lay to the stage the engine gets (`wholeStart` below) */
  f?: unknown[];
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

// ───────────────────────────── figures: slow answers that are the same each time ─────────────────────────────

interface Tape { read: boolean; at: unknown[]; i: number; busy: boolean; lost?: boolean }
let tape: Tape | null = null;
/** a figure worked out slowly (plain data: JSON says it whole): worked out; or, where the plan keeps its figures, the next one it kept.
 *  One asked for while another is worked out is part of that one */
export function figure<T>(work: () => T): T {
  const t = tape ?? start?.tape;
  if (!t || t.busy) return work();
  if (t.read) {
    if (t.i >= t.at.length) throw new Error('gen2 kept: more figures asked for than the plan keeps');
    return t.at[t.i++] as T;
  }
  t.busy = true;
  try { const v = work(); t.at.push(v); return v; } finally { t.busy = false; }
}
/** the work under way did what no figure can say: the plan being noted is not kept */
export function noFigure(): void { const t = tape ?? start?.tape; if (t && !t.read) t.lost = true; }
/** a walk's reach as a figure: the few platforms (by id) it does not reach. (With nothing kept or noted, the walk's own answer) */
export function reachFigure(platforms: ReadonlyArray<{ id: number }>, walk: () => readonly number[]): readonly number[] {
  if (!(tape ?? start?.tape)) return walk();
  const out = figure(() => {
    const got = new Set(walk()), all = platforms.map((p) => p.id);
    if ([...got].some((i) => !all.includes(i))) noFigure();
    return all.filter((i) => !got.has(i));
  });
  return platforms.map((p) => p.id).filter((i) => !out.includes(i));
}
const allAsked = (t: Tape): void => { if (t.read && t.i !== t.at.length) throw new Error(`gen2 kept: ${t.i} of the ${t.at.length} figures the plan keeps were asked for`); };
function during<T>(t: Tape, lay: () => T): T { const was = tape; tape = t; try { return lay(); } finally { tape = was; } }
/** a lay from the figures its plan keeps: each of them asked for, once, or the plan is not this lay's (it throws; seedList.ts goes the long way) */
export function layWith<T>(at: unknown[], lay: () => T): T {
  const t: Tape = { read: true, at, i: 0, busy: false }, v = during(t, lay);
  allAsked(t);
  return v;
}
/** a lay the long way, its figures noted into `at` */
export const layNoting = <T>(at: unknown[], lay: () => T): T => during({ read: false, at, i: 0, busy: false }, lay);

/** the list's writer listens while a stage is built the long way: what the check did to its plan, and the figures of its finish (each null:
 *  more than a Kept can say) */
export interface Listener { built: (k: Kept | null) => void; finished: (f: unknown[] | null) => void }
let listener: Listener | null = null;
export const listening = (): Listener | null => listener;
/** listen from here on; returns the undo */
export function listen(l: Listener): () => void { const was = listener; listener = l; return () => { listener = was; }; }

let start: { long: boolean; tape: Tape | null } | null = null;
/** is this start being made again the long way (its kept figures did not fit) */
export const longWay = (): boolean => !!start?.long;
/** the plan is laid: what is left of this start goes by the figures kept of it (`f`), or notes them for the list's writer; with neither,
 *  or outside a whole start (a stage built ahead, a tool's), it is worked out as ever */
export function finishBy(f: unknown[] | undefined): void {
  if (start) start.tape = f ? { read: true, at: f, i: 0, busy: false } : listener ? { read: false, at: [], i: 0, busy: false } : null;
}
/** one stage, from its plan to what the engine gets. If its kept figures do not fit it, it is made again the long way: a slow start, never
 *  another stage */
export function wholeStart<T>(make: () => T): T {
  const was = start;
  try {
    const s: NonNullable<typeof start> = (start = { long: false, tape: null });
    try {
      const v = make();
      if (s.tape) allAsked(s.tape);
      if (s.tape && !s.tape.read) listener?.finished(s.tape.lost ? null : s.tape.at);
      return v;
    } catch (e) {
      if (!s.tape?.read) throw e;
    }
    start = { long: true, tape: null };
    return make();
  } finally { start = was; }
}
