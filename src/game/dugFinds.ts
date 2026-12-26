/**
 * PETALS THAT LAY IN THE ROCK (7-6; ENG-W7DIG on ENG-W6LIGHTS's dugHall.ts): where they are to be found is his own doing, so it is known only when his hall has fallen. First on the crusts he
 * left between two of his tunnels, the ones BESIDE the short way out (a petal there calls him off it, and he rides it down: DIRECT-52's plan for hall 2), each as far as can be from the
 * last; then on the crusts he crosses anyway; then on the floors of his rooms and dead ends, and on the short way's own floors only when there is nowhere else. Always where he can get to from the sill, never in the way out itself. Pure.
 */
import { alongFrom, BAY, dropFrom, dugCols, leftOf, nodeKey, rockAt, SILL, thinAt, thinOf, topOf, type DugHall, type DugNode } from './dugHall.ts';

/** a petal: on the floor of this square; `crust`: that floor is one he can ride down (its thinKey) */
export interface Find { c: number; r: number; crust?: number }
/** how high over a floor it hangs (px) */
export const FIND_UP = 34;
export const findAt = (h: DugHall, q: Find): { x: number; y: number } => ({ x: leftOf(h, q.c) + BAY.w / 2, y: topOf(h, q.r + 1) - FIND_UP });

export type How = 'along' | 'drop' | 'leap';
/** everywhere one thing he does takes him: hand over hand, letting go, or off a wall of a shaft one bay wide and on to the wall across it (it is rock there two rows deep, so he may sink a little) */
export function goesTo(h: DugHall, q: DugNode): Array<{ to: DugNode; how: How }> {
  const d = dropFrom(h, q), out: Array<{ to: DugNode; how: How }> = alongFrom(h, q).map((to) => ({ to, how: 'along' }));
  if (q.s === 'L' || q.s === 'R') { const far = q.c + (q.s === 'L' ? 1 : -1); if (rockAt(h, far, q.r) && rockAt(h, far, q.r + 1) && !rockAt(h, q.c, q.r + 1)) out.push({ to: { ...q, s: q.s === 'L' ? 'R' : 'L' }, how: 'leap' }); }
  if (d) out.push({ to: d, how: 'drop' });
  return out;
}
export interface Step { to: DugNode; how: How }
/** the way there in the fewest such steps, or null; `leaps` false: without a leap */
export function wayTo(h: DugHall, start: DugNode, goal: (q: DugNode) => boolean, leaps = true): Step[] | null {
  const from = new Map<string, { q: DugNode; step: Step } | null>([[nodeKey(start), null]]), todo = [start];
  while (todo.length) {
    const q = todo.shift()!;
    if (goal(q)) { const out: Step[] = []; for (let n = from.get(nodeKey(q)); n; n = from.get(nodeKey(n.q))) out.unshift(n.step); return out; }
    for (const step of goesTo(h, q)) if ((leaps || step.how !== 'leap') && !from.has(nodeKey(step.to))) { from.set(nodeKey(step.to), { q, step }); todo.push(step.to); }
  }
  return null;
}
/** a seed he dug up, as a petal in the hall: on the floor under the square it lay in (where a shaft of his broke that floor, further down; where what fell fills it, on top of that) */
export function seedFind(h: DugHall, q: { x: number; y: number }): Find {
  let r = q.y;
  while (r > 0 && rockAt(h, q.x, r)) r--;
  while (!rockAt(h, q.x, r + 1)) r++;
  return { c: q.x, r };
}
const START: DugNode = { c: SILL, r: 0, s: 'F' };
/** the squares of the short way from the sill to the door */
export const shortWay = (h: DugHall): Set<string> => new Set([START, ...(wayTo(h, START, (q) => q.c === h.falls!.door.c && q.r === h.falls!.door.r, false) ?? []).map((q) => q.to)].map((q) => `${q.c},${q.r}`));
/** THE MARKS THAT LEAD OUT: every side of every square that lies on a shortest way to the first square of the way out, from the sill and from any floor he can come down on. A claw mark in the hall is bright only on
 *  these; on a wall that ends under a closed roof it is worn (READ-2 went up bright ones to a dead end for 20 s, 12-23) */
export function waysOut(h: DugHall): Set<string> {
  const steps = (q: DugNode) => goesTo(h, q).filter((k) => k.how !== 'leap').map((k) => k.to), n = dugCols(h);
  const all = new Map<string, DugNode>([[nodeKey(START), START]]), todo = [START], back = new Map<string, DugNode[]>();
  while (todo.length) { const q = todo.pop()!; for (const to of steps(q)) { const k = nodeKey(to); if (!all.has(k)) { all.set(k, to); todo.push(to); } (back.get(k) ?? back.set(k, []).get(k)!).push(q); } }
  const next = new Map<string, string | null>(), line = [...all.values()].filter((q) => q.c === n && q.r === h.out);
  for (const q of line) next.set(nodeKey(q), null);
  for (let i = 0; i < line.length; i++) for (const q of back.get(nodeKey(line[i])) ?? []) if (!next.has(nodeKey(q))) { next.set(nodeKey(q), nodeKey(line[i])); line.push(q); }
  const out = new Set<string>();
  for (const [k, q] of all) if (q.s === 'F') for (let at: string | null | undefined = k; at && !out.has(at); at = next.get(at)) if (next.has(at)) out.add(at);
  return out;
}
/** `n` petals; none on `but`, where something else of his lies */
export function dugFinds(h: DugHall, n: number, but?: { c: number; r: number }): Find[] {
  if (!n) return [];
  const way = shortWay(h), door = h.falls!.door, crusts = new Map(thinOf(h).map((k) => { const q = thinAt(h, k); return [`${q.c},${q.r - 1}`, k] as const; }).filter(([at]) => !at.endsWith(',0')));
  const all: Array<Find & { rank: number }> = [];
  for (let r = 1; r < h.rows.length; r++) for (let c = 0; c < dugCols(h); c++) {
    if (rockAt(h, c, r) || !rockAt(h, c, r + 1) || !wayTo(h, START, (q) => q.c === c && q.r === r && q.s === 'F') || (r === door.r && c >= door.c) || h.rubble?.some((q) => q.x === c && q.y === r) || (but?.c === c && but.r === r)) continue;
    const crust = crusts.get(`${c},${r}`), off = !way.has(`${c},${r}`);
    all.push({ c, r, ...(crust === undefined ? {} : { crust }), rank: (crust === undefined ? 2 : 0) + (off ? 0 : 1) });
  }
  const got: Array<Find & { rank: number }> = [], far = (q: Find) => Math.min(...got.map((k) => Math.abs(k.c - q.c) * BAY.w + Math.abs(k.r - q.r) * BAY.h * 2), Infinity);
  while (got.length < n && all.length) {
    const best = Math.min(...all.map((q) => q.rank)), row = all.filter((q) => q.rank === best).sort((a, b) => far(b) - far(a) || b.r - a.r || b.c - a.c)[0];
    got.push(row); all.splice(all.indexOf(row), 1);
  }
  return got.map(({ rank: _, ...q }) => q);
}
