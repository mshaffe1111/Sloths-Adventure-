/**
 * A HAND FOR THE HALL HE DUG (ENG-W6LIGHTS; src/game/dugHall.ts): on the real engine, from one side of a dug square to the next, by thumb alone. The map says which side is
 * next; the thumb is what a player would do for it: toward a wall and up, over a floor's end with the thumb down, along, round. Nothing is set but the pad.
 */
import type { RealPlay, Pad } from '../../src/game/realPlay.ts';
import { alongFrom, colAt, DUG, dropFrom, leftOf, nodeKey, rockAt, rowAt, topOf, type DugHall, type DugHold, type DugNode } from '../../src/game/dugHall.ts';

const holdOf = (r: RealPlay): DugHold | null => (r.e as unknown as { dugHold: DugHold | null }).dugHold;
/** which side he is on now; null: in the air, or going round a corner */
export function whereNow(h: DugHall, r: RealPlay): DugNode | null {
  const p = r.p, q = holdOf(r);
  if (q) return q.turn ? null : q.on === 'roof' ? { c: colAt(h, q.hx), r: rowAt(h, q.hy + 1), s: 'C' } : { c: colAt(h, q.hx - q.d), r: rowAt(h, q.hy + 0.01), s: q.d > 0 ? 'R' : 'L' };
  if (!p.grounded) return null;
  // (on the lip his middle may be out over the hole, his feet still on the floor)
  const c = colAt(h, p.x), row = rowAt(h, p.y - 2), on = [c, colAt(h, p.x - 30), colAt(h, p.x + 30)].find((k) => rockAt(h, k, row + 1) && !rockAt(h, k, row));
  return on === undefined ? null : { c: on, r: row, s: 'F' };
}
const go = (d: number): Pad => (d > 0 ? { right: true } : d < 0 ? { left: true } : {});
/** a lump of what fell lies before him as he goes that way on a floor (dugLumps.ts): he hops, and holds his way till he is over it. Null: nothing of the kind */
export function lumpHop(h: DugHall, r: RealPlay, d: number): Pad | null {
  const p = r.p, way = go(d);
  if (!d || holdOf(r)) return null;
  const q = (h.lumps ?? []).map((id) => r.platforms.find((k) => k.id === id)!).find((k) => !k.broken && p.y > k.y - 60 && p.y < k.y + k.height + 4 && (d > 0 ? k.x - p.x < 62 && p.x < k.x + k.width / 2 : p.x - k.x - k.width < 62 && p.x > k.x + k.width / 2));
  if (!q || (p.grounded && p.y < q.y + 2)) return null;
  // (a flick, soon over: held up there his hands would take the tunnel's roof)
  return p.grounded ? { ...way, press: true, jump: true } : way;
}
/** the thumb for one step, from the side he is on to the next */
export function thumbFor(h: DugHall, r: RealPlay, at: DugNode, to: DugNode, t: number): Pad {
  const pad = thumbOn(h, r, at, to, t);
  return (at.s === 'F' && lumpHop(h, r, pad.right ? 1 : pad.left ? -1 : 0)) || pad;
}
function thumbOn(h: DugHall, r: RealPlay, at: DugNode, to: DugNode, t: number): Pad {
  const p = r.p, q = holdOf(r), dx = Math.sign(to.c - at.c), side = to.s === 'R' ? 1 : -1;
  if (at.s === 'F') {
    if (to.s === 'F') return go(dx);
    if (to.r === at.r) { const X = leftOf(h, side > 0 ? at.c + 1 : at.c), off = X - side * (DUG.body + 4) - p.x; return Math.abs(off) > 8 ? go(off) : { up: true, press: t % 12 === 0 }; }
    // (over the floor's end: near it, still, thumb down)
    const X = leftOf(h, dx > 0 ? at.c + 1 : at.c), off = X - dx * 26 - p.x;
    return Math.abs(off) > 12 ? go(off) : Math.abs(p.vx) > 40 ? {} : { down: true };
  }
  if (at.s === 'C') return go(to.s === 'C' || to.r !== at.r ? dx : side);
  const d = at.s === 'R' ? 1 : -1;
  if (to.s === 'C' && to.r === at.r) return q && q.hy - topOf(h, at.r) > 0.5 ? { up: true } : go(-d);
  return to.r < at.r ? { up: true } : { down: true };
}
export interface DugStepRun { ok: boolean; frames: number; why?: string }
/** plays one step of the map; ok: he is on `to`, not another side, and never fell */
export function playStep(h: DugHall, r: RealPlay, to: DugNode, most = 240, each?: () => void): DugStepRun {
  let at = whereNow(h, r), air = 0, way = 0;
  for (let f = 0; f < most; f++) {
    const now = whereNow(h, r);
    if (now) { at = now; air = 0; } else if (!holdOf(r) && ++air > 20) return { ok: false, frames: f, why: `in the air from ${at ? nodeKey(at) : '?'} on the way to ${nodeKey(to)}` };
    if (now && nodeKey(now) === nodeKey(to)) return { ok: true, frames: f };
    // (in the air over a lump his thumb stays where it was)
    const pad = at && now ? thumbFor(h, r, now, to, f) : lumpHop(h, r, way) ?? {};
    if (now) way = pad.right ? 1 : pad.left ? -1 : 0;
    r.frame(pad);
    each?.();
  }
  return { ok: false, frames: most, why: `still at ${at ? nodeKey(at) : '?'}, not at ${nodeKey(to)}` };
}
/** the shortest way over the map from one side to a goal (letting go is a way, last; `drops` false: hand over hand all the way) */
export function roadTo(h: DugHall, from: DugNode, goal: (q: DugNode) => boolean, drops = true): Array<{ to: DugNode; drop: boolean }> | null {
  const seen = new Map<string, { from: string; to: DugNode; drop: boolean } | null>([[nodeKey(from), null]]), todo = [from];
  while (todo.length) {
    const q = todo.shift()!;
    if (goal(q)) { const out: Array<{ to: DugNode; drop: boolean }> = []; for (let s = seen.get(nodeKey(q)); s; s = seen.get(s.from)) out.unshift({ to: s.to, drop: s.drop }); return out; }
    const d = dropFrom(h, q);
    for (const n of alongFrom(h, q)) if (!seen.has(nodeKey(n))) { seen.set(nodeKey(n), { from: nodeKey(q), to: n, drop: false }); todo.push(n); }
    if (drops && d && !seen.has(nodeKey(d))) { seen.set(nodeKey(d), { from: nodeKey(q), to: d, drop: true }); todo.push(d); }
  }
  return null;
}
