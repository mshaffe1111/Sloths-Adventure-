/**
 * THE WAY UP A TREE, for the bots (ENG-W5G; 5-4's toy and 5-7's tree): a stage whose road goes UP over storeys that fold back on themselves. A
 * straight line to the shrine runs through every storey's floor, and "toward the exit" is the wrong way on every other storey. So the way on is
 * read off the stage's OWN pieces: its floors, joined by its nets (net.ts netJoins, the level check's own rule), its vines and its hops; from the
 * shrine's floor back to every floor. Whichever floor he stands on, the next way on is known, also after a fall.
 * Where a storey has several ways up (a net, a vine, boughs; two or three of them, forked boughs too) the seed says which is taken, a
 * different one on the next storey, so a set of seeds climbs them all.
 * A storey may be of many floors (a dip, a step, a break he jumps). A crumbling floor that is broken is left out until it has grown back.
 * Steam (warm air) lifts him a storey on his leaf; leaf pads carry him over a break, one way.
 * A vine may hang past a broken bough's end: he leaps to it.
 * No stage id, no x. A TREE is a stage that travels UP and has, somewhere, a net AND a vine between the same two floors: its ways up are a choice. Every
 * other climb (1-4, 2-6, all of World 4's: one way up at each turn) is left to the first-timer's own skills, as it was.
 */
import type { Platform } from '../../src/game/types.ts';
import { NET, netJoins, type Net } from '../../src/game/net.ts';

export interface Pt { x: number; y: number }
/** one move on: from `a` to `b` by its kind; `x` where he takes it on `a`, `lx` where it sets him down on `b` */
export interface Leg { kind: 'hop' | 'net' | 'vine' | 'steam' | 'pads'; a: Platform; b: Platform; x: number; lx: number; net?: Net; top?: number; /** a vine hung past a's end (its x): he leaps to it from there */ leap?: number }
export interface TreePlan { next: ReadonlyMap<number, Leg>; goal: Platform; cost: ReadonlyMap<number, number>; joins: readonly Leg[]; exit: Pt }
interface StageLike { platforms: Platform[]; nets?: Net[]; vines?: ReadonlyArray<{ x: number; topY: number; bottomY: number; vineType?: string }>; updrafts?: ReadonlyArray<Draft>; exitTotemX?: number; exitTotemY?: number; config?: { travel?: string } }

/** warm air that lifts an open leaf (a teapot's steam, World 5; a fall's spray, World 4): stage.updrafts, the level check's own */
interface Draft { x0: number; x1: number; top: number; bottom: number }
/** a group of leaf pads that open in a tune (w5Pads.ts PadGroup, read by its shape: the piece may not be in the game yet): from lip to far lip, one way */
export interface PadsWay { dir: -1 | 1; from: { by: string; x: number; y: number }; to: { by: string; x: number; y: number }; pads: ReadonlyArray<{ plat: number }> }
/** px: a bough is a thin floor narrower than this; a storey's own floor is wider than `wide` */
export const TREE = { bough: 150, wide: 180, thin: 60, up: 140, gapUp: 130, gapLow: 180, gap: 250, drop: 330, other: 700, leap: [10, 125], drift: [50, 240] } as const;
export const isBough = (q: Platform): boolean => q.width < TREE.bough && q.height < TREE.thin;
const clamp = (v: number, lo: number, hi: number) => (lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v)));
const right = (q: Platform) => q.x + q.width;
const inset = (q: Platform) => Math.min(24, q.width / 3);

/** a solid piece in the air his jump goes through, between x0 and x1 (the ends he leaves and lands on), from the higher floor up: a trunk hollow at its foot, a wall. Whoever
 *  laid it: a kit's piece is no floor of the tree, but it is in the way (DIRECT-57's camp arch) */
const blocked = (solids: readonly Platform[], x0: number, x1: number, y: number): boolean => {
  const [l, r] = x0 < x1 ? [x0, x1] : [x1, x0], up = r - l > 110 ? 130 : 70;
  return solids.some((q) => q.x < r - 2 && q.x + q.width > l + 2 && q.y < y - 6 && q.y + q.height > y - 89 - up);
};
/** can he hop from floor a to b, and where */
function hopLeg(a: Platform, b: Platform): Leg | null {
  const rise = a.y - b.y, over = Math.min(right(a), right(b)) - Math.max(a.x, b.x), gap = -over;
  if (rise > TREE.up || rise < -TREE.drop) return null;
  if (rise > 20 && (gap > (rise > 60 ? TREE.gapUp : TREE.gapLow) || (gap < -4 && b.height >= TREE.thin))) return null;
  if (rise <= 20 && gap > TREE.gap) return null;
  // (down: off an end of a that lies over b, or beside it)
  if (rise < -20 && gap < 0 && !(a.x > b.x + 10 || right(a) < right(b) - 10)) return null;
  const m = inset(b), n = Math.min(20, a.width / 3);
  if (gap >= 0) return b.x > a.x ? { kind: 'hop', a, b, x: right(a) - n, lx: b.x + m } : { kind: 'hop', a, b, x: a.x + n, lx: right(b) - m };
  if (rise > 20) { const lx = clamp((a.x + right(a)) / 2, b.x + m, right(b) - m); return { kind: 'hop', a, b, x: clamp(lx, a.x + n, right(a) - n), lx }; }
  const e = right(a) < right(b) - 10 ? right(a) : a.x;
  return { kind: 'hop', a, b, x: e === a.x ? e + 8 : e - 8, lx: clamp(e === a.x ? e - 40 : e + 40, b.x + m, right(b) - m) };
}

/** every way from one floor to another */
export function treeLegs(st: StageLike, gone?: ReadonlySet<number>, pads: readonly PadsWay[] = []): Leg[] {
  const leaves = new Set(pads.flatMap((g) => g.pads.map((q) => q.plat)));
  // (never a laid piece that is no floor of the tree: a trolley, a chair, a chest; they are met on the road)
  const fl = st.platforms.filter((q) => (q.type === 'solid' || q.type === 'fragile') && (q as { art?: string }).art !== 'kit' && !gone?.has(q.id) && !leaves.has(q.id));
  const out: Leg[] = [], solids = st.platforms.filter((q) => q.type === 'solid' && !q.broken && q.height >= TREE.thin);
  for (const a of fl) for (const b of fl) if (a !== b) {
    const l = hopLeg(a, b);
    if (l && !(b.x > right(a) + 4 && blocked(solids, right(a), b.x, Math.min(a.y, b.y))) && !(a.x > right(b) + 4 && blocked(solids, a.x, right(b), Math.min(a.y, b.y)))) out.push(l);
  }
  for (const n of st.nets ?? []) for (const [a, b] of netJoins([n], fl)) {
    out.push({ kind: 'net', a, b, net: n, x: clamp((n.x0 + n.x1) / 2, Math.max(a.x + 4, n.x0), Math.min(right(a) - 4, n.x1)), lx: clamp((n.x0 + n.x1) / 2, b.x + 20, right(b) - 20) });
  }
  for (const v of (st.vines ?? []).filter((q) => q.vineType === 'tree_climb')) for (const a of fl) {
    // (hung past a broken end, and over the height of his hop: leapt to, never when it can be walked to)
    const past = v.x > right(a) ? v.x - right(a) : a.x - v.x;
    if (past > TREE.leap[0] && past <= TREE.leap[1] && v.bottomY > a.y - 70 && v.topY < a.y - 120 && !blocked(solids, v.x > right(a) ? right(a) : a.x, v.x, a.y)) {
      const e = v.x > right(a) ? right(a) - 10 : a.x + 10;
      for (const b of fl) if (b !== a && b.y < a.y - 60 && b.y >= v.topY - 24 && b.y <= v.topY + 110 && v.x > b.x - 50 && v.x < right(b) + 50) out.push({ kind: 'vine', a, b, x: e, lx: clamp(v.x, b.x + 20, right(b) - 20), top: v.topY, leap: v.x });
    }
    if (Math.abs(a.y - v.bottomY) > 40 || v.x < a.x - 10 || v.x > right(a) + 10) continue;
    for (const b of fl) if (b !== a && b.y < a.y - 60 && b.y >= v.topY - 24 && b.y <= v.topY + 110 && v.x > b.x - 50 && v.x < right(b) + 50) out.push({ kind: 'vine', a, b, x: v.x, lx: clamp(v.x, b.x + 20, right(b) - 20), top: v.topY });
  }
  // (steam: up its middle from its own floor, then off it on the open leaf to a floor beside it, lower than where it lets him go)
  for (const u of st.updrafts ?? []) {
    const mid = (u.x0 + u.x1) / 2, a = fl.find((q) => Math.abs(q.y - u.bottom) < 6 && mid > q.x && mid < right(q));
    if (a) for (const b of fl) {
      const drop = b.y - u.top, off = Math.max(b.x - u.x1, u.x0 - right(b));
      if (b !== a && b.y < a.y - 60 && drop > 4 && off > -60 && off <= Math.min(TREE.drift[1], TREE.drift[0] + drop)) out.push({ kind: 'steam', a, b, x: mid, lx: b.x > mid ? b.x + inset(b) + 16 : right(b) - inset(b) - 16, top: u.top });
    }
  }
  // (leaf pads: he goes to the lip; from there the web skill has him, padBot.ts, and sets him down past the far one)
  for (const g of pads) if (g.from.by === 'bark' && g.to.by === 'bark') {
    const at = (e: { x: number; y: number }) => fl.find((q) => Math.abs(q.y - e.y) < 4 && e.x > q.x - 6 && e.x < right(q) + 6), a = at(g.from), b = at(g.to);
    if (a && b && a !== b) out.push({ kind: 'pads', a, b, x: g.from.x - g.dir * 14, lx: g.to.x + g.dir * 34 });
  }
  return out;
}

const kindAt = (l: Leg) => (l.kind === 'net' ? 0 : l.kind === 'vine' ? 1 : 2);
/** steam is a fourth way up beside those three: the seed's own on every fourth storey, else the last choice */
const steamFirst = (l: Leg, seed: number) => (seed + Math.round(l.a.y / 350)) % 4 === 3;
/** a way UP a storey: a net or a vine that lifts him a storey, or the first bough off a storey's own floor */
const waysOn = (l: Leg) => (l.kind === 'pads' ? false : l.kind !== 'hop' ? l.a.y - l.b.y > 150 : l.a.width >= TREE.wide && isBough(l.b) && l.a.y - l.b.y > 20);

/** is it a tree (see the top): a choice of a net and a vine from one floor to another */
const trees = new WeakMap<object, boolean>();
export function isTree(stage: unknown): boolean {
  const st = stage as StageLike & object;
  if (st.config?.travel !== 'up' || !st.nets?.length || !st.vines?.length) return false;
  if (!trees.has(st)) {
    const up = treeLegs(st).filter((l) => l.kind !== 'hop'), nets = new Set(up.filter((l) => l.kind === 'net').map((l) => `${l.a.id} ${l.b.id}`));
    trees.set(st, up.some((l) => l.kind === 'vine' && nets.has(`${l.a.id} ${l.b.id}`)));
  }
  return trees.get(st)!;
}
/** the plan for one seed: null when the stage is no tree. `gone`: the crumbling floors broken just now */
export function treePlan(stage: unknown, seed: number, gone?: ReadonlySet<number>, pads: readonly PadsWay[] = []): TreePlan | null {
  const st = stage as StageLike;
  if (!isTree(st) || st.exitTotemX === undefined || st.exitTotemY === undefined) return null;
  const ex = st.exitTotemX, ey = st.exitTotemY;
  const goal = st.platforms.filter((q) => q.type === 'solid' && ex >= q.x && ex <= right(q) && q.y > ey - 12 && q.y < ey + 260).sort((a, b) => a.y - b.y)[0];
  if (!goal) return null;
  const joins = treeLegs(st, gone, pads), next = new Map<number, Leg>(), cost = new Map<number, number>([[goal.id, 0]]), done = new Set<number>();
  const steamy = new Set(joins.filter((l) => l.kind === 'steam').map((l) => l.a.id));
  const extra = (l: Leg) => {
    if (!waysOn(l)) return 0;
    if (l.kind === 'steam') return steamFirst(l, seed) ? 0 : TREE.other * 3;
    return TREE.other * (((kindAt(l) - ((seed + Math.round(l.a.y / 350)) % 3) + 3) % 3) + (steamFirst(l, seed) && steamy.has(l.a.id) ? 1 : 0));
  };
  const into = new Map<number, Leg[]>();
  for (const l of joins) into.set(l.b.id, [...(into.get(l.b.id) ?? []), l]);
  for (;;) {
    let at = -1, bc = Infinity;
    for (const [id, c] of cost) if (!done.has(id) && c < bc) { bc = c; at = id; }
    if (at < 0) break;
    done.add(at);
    const on = next.get(at)?.x ?? ex;
    for (const l of into.get(at) ?? []) {
      // (what a way costs him: the walk, the climb, and a way down is dear: it is climbed again)
      const dy = l.a.y - l.b.y, c = bc + Math.abs(l.lx - on) + Math.abs(l.x - l.lx) + (dy > 0 ? dy : -3 * dy) + 30 + extra(l);
      if (c < (cost.get(l.a.id) ?? Infinity) && !done.has(l.a.id)) { cost.set(l.a.id, c); next.set(l.a.id, l); }
    }
  }
  return { next, goal, cost, joins, exit: { x: ex, y: goal.y } };
}

/** the floor he stands on (or null) */
export const floorAt = (plats: readonly Platform[], p: Pt): Platform | null =>
  plats.filter((q) => (q.type === 'solid' || q.type === 'fragile') && !q.broken && (q as { art?: string }).art !== 'kit' && Math.abs(q.y - p.y) < 4 && p.x >= q.x - 12 && p.x <= right(q) + 12)
    .sort((a, b) => Math.max(a.x - p.x, p.x - right(a), 0) - Math.max(b.x - p.x, p.x - right(b), 0))[0] ?? null;

/** the way on from a place, a point every `step` px: null when no floor there leads to the shrine */
export function treeRoutePts(plan: TreePlan, plats: readonly Platform[], from: Pt, step = 24): Pt[] | null {
  let f = floorAt(plats, from);
  if (!f) return null;
  const c: Pt[] = [{ x: from.x, y: f.y }];
  for (let k = 0; f !== plan.goal; k++) {
    const l = plan.next.get(f.id);
    if (!l || k > 400) return null;
    c.push({ x: l.x, y: f.y });
    // (up its own line, then across onto the floor)
    if (l.leap !== undefined) c.push({ x: l.leap, y: f.y });
    if (l.kind !== 'hop' && l.kind !== 'pads') c.push({ x: l.leap ?? l.x, y: l.b.y });
    c.push({ x: l.lx, y: l.b.y });
    f = l.b;
  }
  c.push({ x: plan.exit.x, y: plan.exit.y });
  const out: Pt[] = [];
  for (let i = 0; i + 1 < c.length; i++) {
    const a = c[i], b = c[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / step));
    for (let j = 0; j < n; j++) out.push({ x: a.x + ((b.x - a.x) * j) / n, y: a.y + ((b.y - a.y) * j) / n });
  }
  out.push(c[c.length - 1]);
  return out;
}
/** on a net: the way off it that is nearest the shrine */
export function offNet(plan: TreePlan, netId: number, planned?: Leg): Leg | null {
  if (planned?.kind === 'net' && planned.net!.id === netId) return planned;
  return plan.joins.filter((l) => l.kind === 'net' && l.net!.id === netId && plan.cost.has(l.b.id)).sort((a, b) => plan.cost.get(a.b.id)! - plan.cost.get(b.b.id)!)[0] ?? null;
}
export { NET };
