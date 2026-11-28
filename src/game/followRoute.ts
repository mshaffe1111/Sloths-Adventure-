/**
 * R-165.587 (ENG-OUTBACK-b): can the little ones' line follow him from the rescue to the exit on a drop it takes? follow.ts's rule
 * (record, :130-137): a landing more than the trail's `step` (FollowRow.step) under the take-off is a drop the line does not take: it
 * waits at the lip until he comes back up. So on a stage that lays a follow line, the ground from every cage to the families' jetty
 * (`home` px before the exit, followPlay.ts) must hold a way he can walk and hop where every drop is within the step.
 *
 * Pure and general: the stage's own built data (platform tops, safe water the line paddles over, the cages, the exit and its travel),
 * the step read from the stage's own follow row (proto.follow.step), his reach read from physics.ts (SAFE: what the generator lays to).
 * No stage id, seed or x. Generous on purpose: any hop the generator's reach allows counts, so a RED is a lay with NO followable way.
 */
import { SAFE } from './physics.ts';

export interface Top {
  x0: number;
  x1: number;
  y: number;
  /** water the line paddles over (a safe splash-back river's surface), not ground */
  swim?: boolean;
}

export interface BlockingDrop {
  /** the lip he leaves the line at (x, y) */
  x: number;
  y: number;
  /** the ground he lands on (y) and how far down it is */
  to: number;
  drop: number;
}

export interface FollowRouteResult {
  /** the cage the check starts from (x, y) */
  from: { x: number; y: number };
  ok: boolean;
  /** when not ok: the drops deeper than the step between the ground the line can reach and the ground that leads home, shallowest first */
  blocking: BlockingDrop[];
}

interface StageLike {
  platforms: ReadonlyArray<{ x: number; y: number; width: number; type?: string }>;
  rivers?: ReadonlyArray<{ x0: number; x1: number; surfaceY: number; safe?: unknown }>;
  collectibles: ReadonlyArray<{ type?: string; x: number; y: number }>;
  exitTotemX: number;
  proto?: { follow?: { step: number; home: number } | null } | null;
}

/** every top the line can stand on: solid ground, and the surface of safe water (the line paddles over it: follow.ts swimY) */
export function followTops(st: StageLike): Top[] {
  const tops: Top[] = st.platforms.filter((p) => p.type === 'solid' || p.type === undefined).map((p) => ({ x0: p.x, x1: p.x + p.width, y: p.y }));
  for (const r of st.rivers ?? []) if (r.safe) tops.push({ x0: r.x0, x1: r.x1, y: r.surfaceY, swim: true });
  return tops;
}

/** the top under a point (the highest whose top is at or below y, within 4 px of x's span) */
function topUnder(tops: Top[], x: number, y: number): number {
  let best = -1;
  tops.forEach((t, i) => {
    if (x >= t.x0 - 4 && x <= t.x1 + 4 && t.y >= y - 4 && (best < 0 || t.y < tops[best].y)) best = i;
  });
  return best;
}

/** he can go from top a to top b in one walk-off or hop (the generator's reach); the drop is b's depth under a (negative: up) */
function move(a: Top, b: Top): number | null {
  const gap = Math.max(0, b.x0 - a.x1, a.x0 - b.x1);
  if (gap > SAFE.gap2) return null;
  const dy = b.y - a.y;
  if (dy < -SAFE.rise2) return null;
  // (b under a with no part beyond a's ends: he cannot land on it from a)
  if (gap === 0 && dy > 0 && b.x0 >= a.x0 && b.x1 <= a.x1) return null;
  return dy;
}

/** from every cage, the line can reach the families' jetty with every drop within the stage's own follow step */
export function followRoute(st: StageLike, dir: 1 | -1): FollowRouteResult[] {
  const row = st.proto?.follow;
  if (!row) return [];
  const step = row.step;
  const homeX = st.exitTotemX - dir * row.home;
  const tops = followTops(st);
  const n = tops.length;
  const edges: Array<Array<{ to: number; dy: number }>> = tops.map((a) => {
    const out: Array<{ to: number; dy: number }> = [];
    tops.forEach((b, j) => {
      if (a === b) return;
      const dy = move(a, b);
      if (dy !== null) out.push({ to: j, dy });
    });
    return out;
  });
  const isHome = (t: Top): boolean => (dir === 1 ? t.x1 >= homeX : t.x0 <= homeX) && !t.swim;
  // (the ground that leads home on any drop at all: walked backwards from the jetty)
  const leads = new Array<boolean>(n).fill(false);
  const back: number[] = [];
  tops.forEach((t, i) => {
    if (isHome(t)) {
      leads[i] = true;
      back.push(i);
    }
  });
  while (back.length) {
    const j = back.pop()!;
    for (let i = 0; i < n; i++) if (!leads[i] && edges[i].some((e) => e.to === j)) {
      leads[i] = true;
      back.push(i);
    }
  }
  const out: FollowRouteResult[] = [];
  for (const c of st.collectibles) {
    if (c.type !== 'cage') continue;
    const start = topUnder(tops, c.x, c.y);
    if (start < 0) {
      out.push({ from: { x: c.x, y: c.y }, ok: false, blocking: [] });
      continue;
    }
    const seen = new Array<boolean>(n).fill(false);
    seen[start] = true;
    const q = [start];
    while (q.length) {
      const i = q.pop()!;
      for (const e of edges[i]) if (!seen[e.to] && e.dy <= step) {
        seen[e.to] = true;
        q.push(e.to);
      }
    }
    const ok = seen.some((s, i) => s && isHome(tops[i]));
    const blocking: BlockingDrop[] = [];
    if (!ok)
      seen.forEach((s, i) => {
        if (!s) return;
        const a = tops[i];
        for (const e of edges[i]) {
          if (seen[e.to] || !leads[e.to] || e.dy <= step) continue;
          const b = tops[e.to];
          blocking.push({ x: b.x0 >= a.x1 ? a.x1 : b.x1 <= a.x0 ? a.x0 : (b.x0 > a.x0 ? a.x1 : a.x0), y: a.y, to: b.y, drop: e.dy });
        }
      });
    blocking.sort((p, r) => p.drop - r.drop || p.x - r.x);
    out.push({ from: { x: c.x, y: c.y }, ok, blocking });
  }
  return out;
}
