/**
 * A WAY ON FOOT THROUGH STACKED FLOORS (ENG-W6TIDE; tideWay.ts): route.ts reads the level check's graph, which takes a fall straight through a floor that
 * lies under another (6-74's cellar under its middle bank). This one goes only where he can: along a floor to a wall, up a step or through a thin shelf he can
 * hop, over a gap a hop or a double jump clears with nothing in it, down off an end with nothing under him, and up in a bucket that runs. Its numbers are kinder
 * than his real reach (physics.ts), so what it finds he can do; what it does not find a level should not ask. No stage id or x of its own.
 */
import type { Platform } from '../../src/game/types.ts';

export interface WalkPt { x: number; y: number; ride?: string; rope?: true; swim?: true; /** he hops here: where he comes down, and whether it takes the second jump */ hop?: { x: number; y: number; two?: true; /** he only walks off here, and comes down there */ off?: true } }
export interface Chain { id: string; x: number; w: number; bottom: number; top: number }
/** a raft in a tank (tank.ts): from the landing at its foot, by the door's side, to a floor level with its rim */
export interface Lift { id: string; x: number; w: number; low: number; high: number; door: -1 | 1 }
/** a plain hop and a double jump: up, and across (px) */
const HOP = { up: 98, gap: 112 }, DBL = { up: 150, gap: 205, flat: 50 }, BODY = 89, HALF = 20, THIN = 50, OVER = 84;

interface Node { p: Platform; x: number }
interface Edge { to: number; pts: WalkPt[]; cost: number }

type Pt = { x: number; y: number };
/** the ways on foot over these floors, worked out once: from a point to each of some others, null where there is none */
export function walker(platforms: readonly Platform[], chains: readonly Chain[] = [], lifts: readonly Lift[] = [], dbl = true): (a: Pt, to: readonly Pt[]) => Array<{ pts: WalkPt[]; cost: number } | null> {
  const P = platforms.filter((p) => !p.broken && p.type !== 'bouncy');
  const under = (x: number, y: number) => P.filter((p) => x >= p.x - 2 && x <= p.x + p.width + 2 && Math.abs(p.y - y) < 4)[0];
  /** is this box clear of wood? (thin shelves are jumped through from under: `thin` counts them too) */
  const clear = (x0: number, x1: number, y0: number, y1: number, not: readonly Platform[], thin = false) => !P.some((p) => !not.includes(p) && (thin || p.height >= THIN) && p.type === 'solid' && p.x < x1 && p.x + p.width > x0 && p.y < y1 && p.y + p.height > y0);
  /** along floor p from x0 to x1: nothing standing on it but what he hops over */
  const along = (p: Platform, x0: number, x1: number) => {
    const l = Math.min(x0, x1), r = Math.max(x0, x1);
    return !P.some((q) => q !== p && q.type === 'solid' && q.height >= THIN && q.x < r - 4 && q.x + q.width > l + 4 && q.y < p.y - OVER && q.y + q.height > p.y - BODY + 6) &&
      !P.some((q) => q !== p && q.type === 'solid' && q.height < THIN && q.x < r - 4 && q.x + q.width > l + 4 && q.y < p.y && q.y + q.height > p.y - BODY + 30 && q.y < p.y - OVER);
  };
  const nodes: Node[] = [], edges = new Map<number, Edge[]>(), at = new Map<Platform, number[]>();
  const node = (p: Platform, x: number): number => { const i = nodes.push({ p, x }) - 1; if (at.has(p)) at.get(p)!.push(i); else at.set(p, [i]); return i; };
  const link = (p: Platform, x: number, q: Platform, z: number, pts: WalkPt[], extra: number) => { const i = node(p, x), j = node(q, z); (edges.get(i) ?? edges.set(i, []).get(i)!).push({ to: j, pts, cost: Math.hypot(x - z, p.y - q.y) + extra }); };
  for (const p of P) for (const q of P) {
    if (p === q) continue;
    const up = p.y - q.y, px1 = p.x + p.width, qx1 = q.x + q.width;
    if (up > DBL.up || q.x > px1 + DBL.gap || p.x > qx1 + DBL.gap) continue;
    const gap = Math.max(q.x - px1, p.x - qx1), room = clear(q.x + 2, qx1 - 2, q.y - BODY + 4, q.y, [q]) || clear(q.x, q.x + 60, q.y - BODY + 4, q.y, [q]) || clear(qx1 - 60, qx1, q.y - BODY + 4, q.y, [q]);
    if (!room) continue;
    if (up > 0) {
      // (up through a thin one, from under it)
      if (q.height < THIN && gap < -2 * HALF) for (const x of [Math.max(p.x, q.x) + HALF + 4, Math.min(px1, qx1) - HALF - 4]) if ((up <= HOP.up || dbl) && clear(x - HALF, x + HALF, q.y - BODY, p.y - 2, [p, q])) link(p, x, q, x, [{ x, y: p.y, hop: { x, y: q.y, ...(up > HOP.up ? { two: true as const } : {}) } }, { x, y: q.y }], up > HOP.up ? 120 : 30);
      // (up its side)
      for (const [x, z] of [[q.x - HALF - 6, q.x + HALF + 6], [qx1 + HALF + 6, qx1 - HALF - 6]] as const) if (x > p.x + 2 && x < px1 - 2 && (up <= HOP.up || dbl) && clear(Math.min(x, z) - HALF, Math.max(x, z) + HALF, q.y - BODY, q.y - 2, [q]) && clear(x - HALF + 2, x + HALF - 2, q.y - BODY, p.y - 2, [p, q])) link(p, x, q, z, [{ x, y: p.y, hop: { x: z, y: q.y, ...(up > HOP.up ? { two: true as const } : {}) } }, { x: z, y: q.y }], up > HOP.up ? 120 : 20);
    }
    // (off its end, straight down)
    if (up < 0) for (const [x, z] of [[p.x + 8, p.x - HALF - 8], [px1 - 8, px1 + HALF + 8]] as const) if (z > q.x + 2 && z < qx1 - 2 && clear(z - HALF + 3, z + HALF - 3, p.y - BODY, q.y - 2, [q]) && clear(z - HALF + 3, z + HALF - 3, p.y + 2, q.y - 2, [q, p], true)) link(p, x, q, z, [{ x, y: p.y, hop: { x: z, y: q.y, off: true } }, { x: z, y: p.y + 8 }, { x: z, y: q.y }], 20);
    // (on across, where two floors of one height meet)
    if (Math.abs(up) < 2 && gap > -4 && gap <= 2) { const d = q.x >= px1 - 4 ? 1 : -1, e = d > 0 ? px1 : p.x; link(p, e - d * 8, q, e + d * 8, [{ x: e - d * 8, y: p.y }, { x: e + d * 8, y: q.y }], 0); }
    // (over a gap)
    if (gap > 0) {
      const right = q.x >= px1, x = right ? px1 - 8 : p.x + 8, z = right ? q.x + HALF : qx1 - HALF, l = Math.min(x, z), r = Math.max(x, z);
      const plain = gap <= HOP.gap && up <= HOP.up - 8, two = dbl && ((gap <= DBL.gap && up <= DBL.flat) || (gap <= 150 && up <= DBL.up - 20));
      if ((plain || two) && clear(l, r, Math.min(p.y, q.y) - BODY - (plain ? 20 : 40), Math.min(p.y, q.y) - 2, [p, q]) && (up > -40 || clear(z - HALF + 3, z + HALF - 3, p.y - BODY, q.y - 2, [q], true))) link(p, x, q, z, [{ x, y: p.y, hop: { x: z, y: q.y, ...(plain ? {} : { two: true as const }) } }, ...(up < -40 ? [{ x: z, y: p.y }] : []), { x: z, y: q.y }], plain ? 40 : 160);
    }
  }
  // (a bucket: on from a floor beside it, off onto one beside it, higher)
  for (const c of chains) {
    const near = P.filter((p) => { const g = Math.max(p.x - c.x - c.w / 2, c.x - c.w / 2 - p.x - p.width); return g > -1 && g <= 90 && p.y <= c.bottom - 10 && p.y >= c.top + 90; });
    for (const p of near) for (const q of near) if (p.y - q.y > 60) { const s = p.x > c.x ? 1 : -1, d = q.x > c.x ? 1 : -1, x = c.x + s * (c.w / 2 + 34), z = c.x + d * (c.w / 2 + 34); if (x > p.x && x < p.x + p.width && z > q.x && z < q.x + q.width) link(p, x, q, z, [{ x, y: p.y }, ...Array.from({ length: Math.ceil((p.y - q.y) / 24) }, (_, i) => ({ x: c.x, y: p.y - i * 24, ride: c.id })), { x: z, y: q.y }], -0.7 * (p.y - q.y)); }
  }
  for (const l of lifts) {
    const edge = l.x + l.door * (l.w / 2 + 46);
    for (const p of P) if (Math.abs(p.y - l.low) < 3 && edge > p.x && edge < p.x + p.width) for (const d of [-1, 1]) for (const q of P) {
      const z = l.x + d * (l.w / 2 + 60);
      if (Math.abs(q.y - l.high) < 3 && z > q.x && z < q.x + q.width) link(p, edge, q, z, [{ x: edge, y: p.y }, ...Array.from({ length: Math.ceil((l.low - l.high) / 24) + 1 }, (_, i) => ({ x: l.x, y: Math.max(l.high, l.low - i * 24), ride: l.id })), { x: z, y: q.y }], 0.5 * (l.low - l.high));
    }
  }
  return (a, to) => {
    const fixed = nodes.length, mine: Array<[Platform, number]> = [], A = under(a.x, a.y);
    if (!A) return to.map(() => null);
    const put = (p: Platform, x: number) => { const i = node(p, x); mine.push([p, i]); return i; };
    const from = put(A, a.x), ends = to.map((b) => { const B = under(b.x, b.y); return B ? put(B, b.x) : -1; });
    const cost = nodes.map(() => Infinity), back: Array<[number, WalkPt[]] | null> = nodes.map(() => null), done = nodes.map(() => false);
    cost[from] = 0;
    for (;;) {
      let i = -1;
      for (let k = 0; k < nodes.length; k++) if (!done[k] && cost[k] < Infinity && (i < 0 || cost[k] < cost[i])) i = k;
      if (i < 0) break;
      done[i] = true;
      const n = nodes[i];
      for (const j of at.get(n.p)!) if (!done[j] && cost[i] + Math.abs(nodes[j].x - n.x) < cost[j] && along(n.p, n.x, nodes[j].x)) { cost[j] = cost[i] + Math.abs(nodes[j].x - n.x); back[j] = [i, [{ x: n.x, y: n.p.y }, { x: nodes[j].x, y: n.p.y }]]; }
      for (const e of edges.get(i) ?? []) { const c = cost[i] + Math.max(1, e.cost); if (c < cost[e.to]) { cost[e.to] = c; back[e.to] = [i, e.pts]; } }
    }
    const out = ends.map((e, k) => {
      if (e < 0 || cost[e] === Infinity) return null;
      const legs: WalkPt[][] = [];
      for (let i = e; back[i]; i = back[i]![0]) legs.unshift(back[i]![1]);
      const pts = spread(legs);
      return { pts: pts.length ? pts : [{ x: to[k].x, y: to[k].y }], cost: cost[e] };
    });
    nodes.length = fixed;
    for (const [p, i] of mine) { const l = at.get(p)!; l.splice(l.indexOf(i), 1); }
    return out;
  };
}
/** legs as points, one every 24 px or so */
function spread(legs: readonly WalkPt[][]): WalkPt[] {
  const out: WalkPt[] = [];
  for (const l of legs) for (const q of l) {
    const was = out[out.length - 1];
    if (was) { const n = Math.floor(Math.hypot(q.x - was.x, q.y - was.y) / 24); for (let i = 1; i < n; i++) out.push({ x: was.x + ((q.x - was.x) * i) / n, y: was.y + ((q.y - was.y) * i) / n, ...(q.ride && was.ride ? { ride: q.ride } : {}) }); }
    if (!was || Math.hypot(q.x - was.x, q.y - was.y) > 1) out.push(q);
    else if (q.hop) out[out.length - 1] = { ...was, hop: q.hop };
  }
  return out;
}
