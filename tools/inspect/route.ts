/**
 * The main route through a stage: the quickest way from the spawn to the shrine, found on the level check's own graph as the game judges
 * the stage (levelCheck.ts validateAsJudged:
 * every jump, climb, swing and rope it allows with the real jump physics), plus a few links the check does not model for hand-built
 * stages (a chain of lianas or silk lines, a rope between two ledges, and, as a last resort, a "presumed" hop between nearby ledges so a
 * stage the check cannot finish is still traced; those are counted and shown).
 *
 * Times are for a brisk player who holds run: Pokey's top run speed (PHYS.maxRun), climbs at the engine's 220 px/s, swings at about
 * 430 px/s, shimmies at ROPE_SPEED, with stageTime.ts's overheads scaled to its quick player.
 */
import { validateAsJudged, jumpOK, lianaCaught, type CheckGraph } from '../../src/game/levelCheck.ts';
import { lesserArcs } from '../../src/game/gen2/reach.ts';
import { PHYS, JUMP_RISE, reachJump } from '../../src/game/physics.ts';
import { ROPE_SPEED, ropeSpeed } from '../../src/game/rope.ts';
import { TIME, MODEL_TYPICAL, MODEL_FAST } from '../../src/game/stageTime.ts';
import type { Platform, Vine } from '../../src/game/types.ts';
import { lianasOver, onRiver } from '../../src/game/river.ts';
import { logCatches, lianaDrops, lockedLianas } from '../../src/game/gen2/riverLay.ts';
import { difficulty } from '../../src/game/difficulty.ts';
import { bucketPeriod, turnTime } from '../../src/game/wheel.ts';
import { stageWheels } from '../../src/game/gen2/wheelLay.ts';
import type { Stage } from './stages.ts';

export const RUN = PHYS.maxRun;
export const CLIMB = TIME.climbSpeed;
export const SWING_PACE = 430;
/** stageTime's overheads are for its typical player; the quick player does them this much faster */
export const K = MODEL_TYPICAL.alpha / MODEL_FAST.alpha;

export type MoveKind = 'walk' | 'drop' | 'hop' | 'jump' | 'bounce' | 'timedHop' | 'glide' | 'climb' | 'swing' | 'rope' | 'lift' | 'draft' | 'presumed'
  // (a let-go from a liana onto a log of the river under it, and a jump off a riding log up to a liana: METER-3, R-165.287)
  | 'lianaDrop' | 'logCatch'
  // (a water wheel ridden from its jetty to its street: board a bucket, ride it up, step off: ENG-26b, score.ts wheelChallenges)
  | 'wheel';

/** one piece of the route: walking along a ledge, or a move from one thing to the next */
export interface Seg {
  kind: MoveKind;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** seconds it takes (movement only; fights and waits are added later) */
  dt: number;
  /** the platform walked on, or landed on */
  plat?: Platform;
  from?: Platform;
  note?: string;
}

export interface Route {
  segs: Seg[];
  /** the shrine was reached on links the level check itself allows */
  traced: 'check' | 'extended' | 'presumed' | 'failed';
  presumedHops: number;
  /** links the inspector added for hand-built pieces the check does not model (liana chains, ropes) */
  addedLinks: number;
  /** goal stops the route was asked to visit, and how many it could not reach */
  stops: number;
  skippedStops: number;
}

type NodeKind = 'plat' | 'climb' | 'liana' | 'draft';
interface Node {
  key: string;
  kind: NodeKind;
  plat?: Platform;
  vine?: Vine;
  draft?: { x0: number; x1: number; top: number; bottom: number };
}
interface Edge {
  to: string;
  kind: 'graph' | 'liana' | 'rope' | 'presumed' | 'wheel';
}

const ext = (p: Platform): [number, number] =>
  p.type === 'moving'
    ? [(p.baseX ?? p.x) - (p.moveRange ?? 0), (p.baseX ?? p.x) + (p.moveRange ?? 0) + p.width]
    : p.type === 'drift' && p.drift
      ? [p.drift.x0, p.drift.x1]
      : [p.x, p.x + p.width];
const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
const dxTo = (x0: number, x1: number, x: number) => (x < x0 ? x0 - x : x > x1 ? x - x1 : 0);
export const isLiana = (v: Vine) => v.vineType === 'swing_liana' || !!v.isSwingingVine || !!v.silk;

/**
 * `steps`: the route steps onto a hump, down a stair and into a shallow dip instead of jumping over them (stepBetween). The meter asks for it
 * (tools/difficulty/score.ts); the seed lists' quiet line, the worlds' quiet and diversity tests and the bots keep the route without it
 * until they move onto it together with Worlds 5-7's findings (the lead's 11:30 AM ET ruling, S1; REPORT.md lists the four findings).
 */
export function findRoute(stage: Stage, targets: Array<{ x: number; y: number }> = [], opts: { steps?: boolean; spurs?: boolean } = {}): Route {
  let graph: CheckGraph | null = null;
  // (the check as the game judges the stage: 1-1..1-3 on their flown arcs, levelCheck.ts validateAsJudged. validateStage alone read 1-1's
  // 253-256 px double test gaps as past reach, so its Normal route needed a presumed hop on every layout: S1, 11-13)
  validateAsJudged(stage, { inspect: (g) => (graph = g) });
  const g = graph as CheckGraph | null;
  const nodes = new Map<string, Node>();
  const edges = new Map<string, Edge[]>();
  const addEdge = (a: string, b: string, kind: Edge['kind']) => {
    if (!nodes.has(a) || !nodes.has(b) || a === b) return;
    if (!edges.has(a)) edges.set(a, []);
    const list = edges.get(a)!;
    if (!list.some((e) => e.to === b)) list.push({ to: b, kind });
  };
  const plats: Platform[] = g ? [...g.plats] : stage.platforms.filter((p) => !p.broken);
  const keyOf = (p: Platform) => (g ? g.key(p) : `p${p.id}`);
  for (const p of plats) {
    const k = keyOf(p);
    // (a lift is two copies under one key: the first is kept, its top)
    if (!nodes.has(k)) nodes.set(k, { key: k, kind: 'plat', plat: p });
  }
  for (const v of stage.vines) if (!isLiana(v)) nodes.set(`v${v.id}`, { key: `v${v.id}`, kind: 'climb', vine: v });
  (stage.updrafts ?? []).forEach((u, i) => nodes.set(`u${i}`, { key: `u${i}`, kind: 'draft', draft: u }));
  if (g) for (const [a, set] of g.adj) for (const b of set) addEdge(a, b, 'graph');
  // (a jump between two banks over a block he can stand on is not the way: he hops onto a raised block, steps down a stair, or drops into
  // a shallow dip and hops out, whenever that is no harder than the jump. The check links the banks over it, rightly (the block is low
  // enough to clear), so the route dropped the block and the inspector called the space under the jump a pit: 1-2's 53 px hump read as
  // a 231 px "pit", its stairs as a double. S1, R-165.176)
  if (g && opts.steps) {
    const P = plats.filter((p) => !p.broken);
    for (const [a, list] of edges) {
      const A = nodes.get(a)?.plat;
      if (!A) continue;
      const linked = (x: Platform, y: Platform) => !!g!.adj.get(keyOf(x))?.has(keyOf(y));
      edges.set(a, list.filter((ed) => {
        const B = nodes.get(ed.to)?.plat;
        return !(B && ed.kind === 'graph' && stepBetween(P, A, B, stage.waterY, linked));
      }));
    }
  }

  let added = 0;
  // liana chains (the check only links ledge -> liana -> ledge, so a run of lianas or silk lines over a gorge is added here)
  const lianas = stage.vines.filter(isLiana);
  for (const v of lianas) nodes.set(`L${v.id}`, { key: `L${v.id}`, kind: 'liana', vine: v });
  const walkable = plats.filter((p) => p.type !== 'moving' && p.type !== 'drift');
  for (const v of lianas) {
    const len = Math.max(80, v.bottomY - v.topY);
    for (const p of walkable) {
      const [x0, x1] = ext(p);
      const d = dxTo(x0, x1, v.x);
      // grab it from this ledge: the liana's foot within a jump (and a bit) of his reach, close enough to leap to
      if (d <= 340 && v.bottomY >= p.y - JUMP_RISE * 2.2 && v.topY <= p.y) { addEdge(keyOf(p), `L${v.id}`, 'liana'); added++; }
      // let go onto this ledge: below the anchor, within the arc and the leap after it
      if (d <= 0.9 * len + 320 && p.y >= v.topY + 0.3 * len && p.y <= v.bottomY + 480) { addEdge(`L${v.id}`, keyOf(p), 'liana'); added++; }
    }
    for (const w of lianas) {
      if (w === v) continue;
      const lw = Math.max(80, w.bottomY - w.topY);
      if (Math.abs(w.x - v.x) <= 0.9 * len + 0.9 * lw + 260 && w.bottomY >= v.topY && w.topY <= v.bottomY + 200) { addEdge(`L${v.id}`, `L${w.id}`, 'liana'); added++; }
    }
  }
  // a liana hung over a log river (ENG-24, place `river` after a liana; reference/design/2-4.md NEW 1-2: "2-1 boards logs from the bank;
  // 2-4 boards from the AIR and leaves UPWARD"): the river's logs are the let-go's landing (a 'lianaDrop'), and a liana its logs carry him
  // under is caught off a log (a 'logCatch', gen2/riverLay.ts logCatches: the judge's own test). Where a bank reaches such a liana, the
  // route boards that river from the air, never from the bank: under a liana the hop rule gives way and the judge holds the drop
  // (riverLay.ts lianaRiverFaults), so no rule vouches for the bank's board there. Where no bank reaches it, he boards from the bank and
  // catches the liana off the log. (METER-3, R-165.287: the route boarded every such river from the bank and never read the drop)
  for (const r of stage.rivers ?? []) {
    const over = lianasOver(lianas, r);
    if (!over.length) continue;
    const logs = plats.filter((p) => p.type === 'drift' && p.drift && onRiver(p.drift, r));
    if (!logs.length) continue;
    const logKeys = new Set(logs.map(keyOf));
    // (the near bank catches a liana over it as the judge flies it: lianaRiverFaults' own test, levelCheck.ts lianaCaught)
    const near = walkable.find((p) => p.type === 'solid' && !p.broken && Math.abs(p.x + p.width - r.x0) <= 2);
    // (then no ground boards these logs: the check's graph links them from any ledge in a hop's reach, the bank before the near bank too)
    if (near && over.some((v) => lianaCaught(near, v, 1, r.surfaceY))) {
      for (const [a, list] of edges) if (nodes.get(a)?.kind === 'plat' && !logKeys.has(a)) edges.set(a, list.filter((ed) => !logKeys.has(ed.to)));
    }
    for (const v of over) for (const l of logs) {
      addEdge(`L${v.id}`, keyOf(l), 'liana');
      if (logCatches(v, l.drift!)) addEdge(keyOf(l), `L${v.id}`, 'liana');
      added++;
    }
  }
  // a water wheel (ENG-26b; wheel.ts, gen2/wheelLay.ts layWheel): its buckets turn, so none is a floor of the route's own (the check links
  // a wheel as two stops, its first bucket at the foot and at the top, and the route would hop on and off them as moving ledges on no
  // clock the meter reads). The way is ONE move, the jetty to the street: board a bucket, ride it up, step off ('wheel', priced by
  // score.ts wheelChallenges from the row's flown table). A wheel the stage did not lay by place `wheel` (no jetty or street) is left out.
  for (const w of stageWheels(plats)) {
    const bucketKeys = new Set(plats.filter((p) => p.wheel?.w === w).map(keyOf));
    for (const k of bucketKeys) { edges.delete(k); nodes.delete(k); }
    for (const [a, list] of edges) edges.set(a, list.filter((ed) => !bucketKeys.has(ed.to)));
    const jetty = w.lay && plats.find((p) => p.id === w.lay!.jetty), street = w.lay && plats.find((p) => p.id === w.lay!.streetId);
    if (jetty && street) { addEdge(keyOf(jetty), keyOf(street), 'wheel'); added++; }
  }
  // shimmy ropes: the two ledges they join (generously: the check asks for an exact fit, and only once every player has the skill)
  for (const r of stage.ropes ?? []) {
    const left = walkable.filter((p) => Math.abs(p.y - r.g0) < 40 && dxTo(ext(p)[0], ext(p)[1], r.x0) < 90);
    const right = walkable.filter((p) => Math.abs(p.y - r.g1) < 40 && dxTo(ext(p)[0], ext(p)[1], r.x1) < 90);
    for (const a of left) for (const b of right) {
      if (a === b) continue;
      addEdge(keyOf(a), keyOf(b), 'rope');
      addEdge(keyOf(b), keyOf(a), 'rope');
      added++;
    }
  }

  const start = plats.find((p) => stage.spawnX >= ext(p)[0] - 4 && stage.spawnX <= ext(p)[1] + 4 && Math.abs(p.y - stage.spawnY) < 6)
    ?? nearestPlat(plats, stage.spawnX, stage.spawnY);
  const exit = plats.find((p) => stage.exitTotemX >= ext(p)[0] - 2 && stage.exitTotemX <= ext(p)[1] + 2 && Math.abs(p.y - stage.exitTotemY) < 6)
    ?? nearestPlat(plats, stage.exitTotemX, stage.exitTotemY);
  if (!start || !exit) return { segs: [], traced: 'failed', presumedHops: 0, addedLinks: added, stops: 0, skippedStops: 0 };
  const s = keyOf(start);
  const e = keyOf(exit);

  // the stops on the way: the place under each thing the goal counts (in order along the stage), then the shrine
  const stops: Array<{ key: string; x: number }> = [];
  // (and each SPUR's dead-end stone (a pond of sinking pads whose way on is from its near bank, gen2/rideLay.ts PadRow.spur: its flower is
  // the reason to go): out to it and back, in its place along the stage. `spurs: false` leaves them out: the bots' OUT-AND-BACK off,
  // firsttimer.ts PAD_SKILL.outBack)
  const visit = [...targets];
  if (opts.spurs !== false) {
    for (const r of stage.rivers ?? []) {
      if (!r.spur) continue;
      const i = visit.findIndex((t) => t.x > r.spur!.x);
      visit.splice(i < 0 ? visit.length : i, 0, { x: r.spur.x, y: r.spur.y - 1 });
    }
  }
  for (const t of visit) {
    const p = platUnder(plats, t.x, t.y);
    if (!p) continue;
    const k = keyOf(p);
    if (stops.length && stops[stops.length - 1].key === k) continue;
    stops.push({ key: k, x: clamp(t.x, ...ext(p)) });
  }
  stops.push({ key: e, x: stage.exitTotemX });

  let presumedAdded = false;
  const addPresumed = () => {
    if (presumedAdded) return;
    presumedAdded = true;
    // last resort: a presumed hop between any two ledges close together (a piece the check does not model: a pushed log, a lift)
    for (const a of walkable) {
      const [ax0, ax1] = ext(a);
      for (const b of walkable) {
        if (a === b) continue;
        const [bx0, bx1] = ext(b);
        const gap = Math.max(0, bx0 - ax1, ax0 - bx1);
        if (gap <= 420 && a.y - b.y <= 300 && b.y - a.y <= 600) addEdge(keyOf(a), keyOf(b), 'presumed');
      }
    }
  };
  const segs: Seg[] = [];
  let cur = s;
  let at: At = { x: stage.spawnX, y: start.y };
  let usedPresumed = false;
  let skippedStops = 0;
  for (let i = 0; i < stops.length; i++) {
    const stop = stops[i];
    let leg = dijkstra(nodes, edges, cur, at, stop.key, stop.x, stage, presumedAdded);
    if (!leg) {
      addPresumed();
      leg = dijkstra(nodes, edges, cur, at, stop.key, stop.x, stage, true);
    }
    if (!leg) { skippedStops++; continue; }
    if (leg.segs.some((x) => x.kind === 'presumed')) usedPresumed = true;
    segs.push(...leg.segs);
    cur = stop.key;
    at = leg.end;
  }
  if (cur !== e) return { segs: [], traced: 'failed', presumedHops: 0, addedLinks: added, stops: stops.length - 1, skippedStops };
  const traced: Route['traced'] = usedPresumed ? 'presumed' : segs.some((x) => x.note === 'added') ? 'extended' : 'check';
  return { segs, traced, presumedHops: segs.filter((x) => x.kind === 'presumed').length, addedLinks: added, stops: stops.length - 1, skippedStops };
}

/** a ground piece he can stand on and walk (not a launcher, nothing that moves, not a log he pushes, not broken) */
const standable = (p: Platform) => p.type !== 'bouncy' && p.type !== 'moving' && p.type !== 'drift' && !p.push && !p.broken;

/**
 * How much of one plain jump a move from X to Y asks (0 = a walk or a step down), on the FLOWN single (gen2/reach.ts lesserArcs, the
 * hold at its best: 246 px level, 123 px up a block face, 117 onto a thin lip; the same physics on every stage and both settings, within
 * 2 px): the gap against that reach, carried to the landing's height by the closed form's shape (physics.ts reachJump, which alone reads
 * 33-69 px short: reference/specs/reach.md §4), or the rise against the climb, whichever is nearer its limit. The meter (score.ts REACH)
 * measures a move on the same flown figures. Only ever compared with another move's share, to pick the easier way.
 */
const FLOWN = lesserArcs('easy', '1-1').single;
export function moveShare(X: Platform, Y: Platform): number {
  const [x0, x1] = ext(X), [y0, y1] = ext(Y);
  const gap = Math.max(0, y0 - x1, x0 - y1);
  const rise = X.y - Y.y;
  if (gap <= 10 && rise <= 16) return 0;
  const shape = reachJump(rise, false) / reachJump(0, false);
  const climb = Y.type === 'solid' && Y.height >= 50 ? FLOWN.climb.block : FLOWN.climb.thin;
  return Math.max(shape > 0 ? gap / (FLOWN.gap * shape) : Infinity, Math.max(0, rise) / climb);
}

/**
 * The block a jump from bank A to bank B passes over that a player stands on instead, or null: a standable piece under (or over) at
 * least half the open span between the two banks, which the check links from A and to B (`linked`: its own graph, so each move is one
 * it allows), above the water, and either
 *  - a hump: a body block (50 px or taller, a wall to him: engine.ts) higher than both banks; a jump over it comes down on it, so he
 *    hops onto it and walks off, always; or
 *  - a stair or a dip: between their heights or lower than both, taken when neither move by it asks more of a jump than the jump
 *    across (a pit's floor too deep to hop out of is not linked to B, so the jump stays: a pit with a floor under it).
 * Banks that overlap (a branch over the ledge he stands on), a launch from a mushroom and anything that moves are never split.
 */
export function stepBetween(plats: Platform[], A: Platform, B: Platform, waterY: number | undefined, linked: (x: Platform, y: Platform) => boolean): Platform | null {
  if (!standable(A) || !standable(B)) return null;
  const [ax0, ax1] = ext(A), [bx0, bx1] = ext(B);
  const lo = bx0 >= ax1 ? ax1 : bx1 <= ax0 ? bx1 : NaN;
  const hi = bx0 >= ax1 ? bx0 : bx1 <= ax0 ? ax0 : NaN;
  if (!(hi - lo > 40)) return null;
  let best: Platform | null = null, bestOver = 0;
  for (const H of plats) {
    if (H === A || H === B || !standable(H) || (waterY !== undefined && H.y >= waterY)) continue;
    const over = Math.min(hi, H.x + H.width) - Math.max(lo, H.x);
    if (over < 0.5 * (hi - lo) || over <= bestOver) continue;
    if (!linked(A, H) || !linked(H, B)) continue;
    const hump = H.y < Math.min(A.y, B.y) - 10 && H.type === 'solid' && H.height >= 50;
    if (!hump && Math.max(moveShare(A, H), moveShare(H, B)) > moveShare(A, B)) continue;
    best = H;
    bestOver = over;
  }
  return best;
}

/** the ledge a pickup sits over (within a jump's reach above it), or a climbing trunk's foot is not counted */
function platUnder(plats: Platform[], x: number, y: number): Platform | undefined {
  let best: Platform | undefined;
  for (const p of plats) {
    if (p.type === 'drift' || p.type === 'moving' || p.type === 'bouncy') continue;
    const [x0, x1] = ext(p);
    if (x < x0 - 30 || x > x1 + 30 || p.y < y - 10 || p.y - y > 200) continue;
    if (!best || p.y < best.y) best = p;
  }
  return best;
}

function nearestPlat(plats: Platform[], x: number, y: number): Platform | undefined {
  let best: Platform | undefined;
  let bd = Infinity;
  for (const p of plats) {
    const [x0, x1] = ext(p);
    const d = dxTo(x0, x1, x) + Math.abs(p.y - y);
    if (p.y >= y - 10 && d < bd) { bd = d; best = p; }
  }
  return best;
}

/**
 * A walk along `plat` from x0 to x1, as the game plays it: a solid piece 50 px or taller standing on that floor across the way is a wall
 * (engine.ts's wall check skips pieces under 50 px, so a stump under that he walks through, and so does this), so he hops onto it, walks
 * across its top and drops off the far side (the lead's 11-05 ruling A: the route sees floor walls). A wall taller than a single jump is
 * left to the check's own graph (a climb or a jump links it), so the walk is drawn straight there as before.
 */
export function walkAlong(stage: Stage, plat: Platform | undefined, x0: number, x1: number, y: number): Seg[] {
  if (Math.abs(x1 - x0) <= 0.5) return [];
  const dir = x1 > x0 ? 1 : -1, lo = Math.min(x0, x1), hi = Math.max(x0, x1);
  const walls = plat ? stage.platforms.filter((q) => q !== plat && q.type === 'solid' && !q.broken && !q.push && q.height >= 50
    && q.x > lo + 1 && q.x + q.width < hi - 1 && q.y < y - 20 && q.y + q.height >= y - 4 && y - q.y <= JUMP_RISE).sort((a, b) => dir * (a.x - b.x)) : [];
  const out: Seg[] = [];
  let x = x0;
  for (const w of walls) {
    const near = dir > 0 ? w.x : w.x + w.width, far = dir > 0 ? w.x + w.width : w.x;
    if (dir * (near - x) < 0) continue;
    if (Math.abs(near - x) > 0.5) out.push({ kind: 'walk', x0: x, y0: y, x1: near, y1: y, dt: Math.abs(near - x) / RUN, plat });
    out.push({ kind: 'hop', x0: near, y0: y, x1: near, y1: w.y, dt: TIME.hopSec * K, plat: w, from: plat });
    out.push({ kind: 'walk', x0: near, y0: w.y, x1: far, y1: w.y, dt: w.width / RUN, plat: w });
    out.push({ kind: 'drop', x0: far, y0: w.y, x1: far, y1: y, dt: Math.sqrt((2 * (y - w.y)) / 1800), plat, from: w });
    x = far;
  }
  if (Math.abs(x1 - x) > 0.5) out.push({ kind: 'walk', x0: x, y0: y, x1, y1: y, dt: Math.abs(x1 - x) / RUN, plat });
  return out;
}

interface At { x: number; y: number }
interface Step { segs: Seg[]; at: At; cost: number }

/** the move from one node (standing at `at`) to the next: the walk to the take-off, then the move */
function move(stage: Stage, a: Node, b: Node, kind: Edge['kind'], at: At): Step | null {
  const segs: Seg[] = [];
  const walkTo = (x: number, y: number) => {
    segs.push(...walkAlong(stage, a.plat, at.x, x, y));
  };
  let penalty = 0;
  if (a.kind === 'plat' && b.kind === 'plat') {
    const A = a.plat!, B = b.plat!;
    const [ax0, ax1] = ext(A), [bx0, bx1] = ext(B);
    let tx: number, lx: number;
    if (bx0 >= ax1) { tx = ax1; lx = bx0; }
    else if (bx1 <= ax0) { tx = ax0; lx = bx1; }
    else { tx = clamp(at.x, Math.max(ax0, bx0), Math.min(ax1, bx1)); lx = tx; }
    if (A.type === 'drift' || A.type === 'moving') tx = clamp(lx, ax0, ax1);
    if (B.type === 'drift' || B.type === 'moving') lx = clamp(tx, bx0, bx1);
    walkTo(tx, A.y);
    const gap = Math.abs(lx - tx);
    const rise = A.y - B.y;
    let k: MoveKind;
    const lo = Math.min(tx, lx), hi = Math.max(tx, lx);
    const overRope = (stage.ropes ?? []).find((r) => r.x0 <= lo + 90 && r.x1 >= hi - 90 && Math.abs(r.g0 - A.y) < 60 && Math.abs(r.g1 - B.y) < 60);
    const byRope = gap > 60 && !!overRope;
    if (kind === 'wheel') k = 'wheel';
    else if (kind === 'presumed') { k = 'presumed'; penalty = 4; }
    else if (kind === 'rope' || byRope) k = 'rope';
    else if (A.type === 'bouncy') k = 'bounce';
    else if (A.type === 'drift' || B.type === 'drift' || A.type === 'moving' || B.type === 'moving') k = A.lift || B.lift ? 'lift' : 'timedHop';
    else if (gap <= 10 && rise <= 16) k = rise < -40 ? 'drop' : 'walk';
    else if (jumpOK(A, B, false).ok || jumpOK(A, B, true).ok) {
      const floor = stage.platforms.some((c) => c !== A && c !== B && !c.broken && c.x < Math.max(tx, lx) && c.x + c.width > Math.min(tx, lx) && c.y > Math.max(A.y, B.y) && c.y < Math.max(A.y, B.y) + 200);
      const dbl = !jumpOK(A, B, false).ok;
      k = dbl || gap >= 200 || (gap > 30 && !floor) || rise > JUMP_RISE * 0.9 ? 'jump' : 'hop';
    } else {
      // the check linked them, but no jump covers it: a swing (a liana between) or the leaf
      const between = stage.vines.some((v) => isLiana(v) && v.x > Math.min(tx, lx) - 120 && v.x < Math.max(tx, lx) + 120);
      k = between ? 'swing' : 'glide';
    }
    let dt = gap / RUN;
    if (k === 'hop') dt += TIME.hopSec * K;
    else if (k === 'jump' || k === 'glide' || k === 'presumed') dt += 0.5 + Math.max(0, -rise) / 900;
    else if (k === 'bounce') dt += TIME.bounceExtra;
    else if (k === 'timedHop') dt += 0.4;
    else if (k === 'lift') dt += Math.abs(rise) / 120 + TIME.movingExtra;
    else if (k === 'swing') dt = gap / SWING_PACE + 1.2;
    else if (k === 'rope') dt = gap / (overRope ? ropeSpeed(overRope) : ROPE_SPEED) + TIME.ropeOverhead * K;
    else if (k === 'drop') dt += Math.sqrt((2 * Math.max(0, -rise)) / 1800);
    else if (k === 'wheel') {
      // (the wait for a bucket at the jetty, half a bucket's period on average, then the ride from the foot over to the street: half a turn)
      const w = stageWheels(stage.platforms).find((q) => q.lay?.jetty === A.id);
      dt = w ? bucketPeriod(w) / 2 + turnTime(w) / 2 : dt;
    }
    // (down into a soft pit that has lianas or silk lines hung over it: that pit is the miss, and a player takes the swing. Only the
    // route's choice is weighed, not its time: 5-4's quick route dropped through every pit under its silk lines, 2026-10-31)
    if ((k === 'drop' || k === 'hop' || k === 'jump' || k === 'swing') && rise < -60 && (B.style === 'moss_stone' || B.style === 'branch')
      && stage.vines.some((v) => isLiana(v) && v.x > lx - 300 && v.x < lx + 420 && v.bottomY < B.y - 60)) penalty += 6;
    segs.push({ kind: k, x0: tx, y0: A.y, x1: lx, y1: B.y, dt, plat: B, from: A, note: kind === 'graph' ? undefined : 'added' });
    return { segs, at: { x: lx, y: B.y }, cost: sum(segs) + penalty };
  }
  if (a.kind === 'plat' && b.kind === 'climb') {
    const A = a.plat!, v = b.vine!;
    const tx = clamp(v.x, ...ext(A));
    walkTo(tx, A.y);
    segs.push({ kind: 'climb', x0: tx, y0: A.y, x1: v.x, y1: A.y, dt: Math.abs(v.x - tx) / RUN + 0.3, from: A, note: 'grab' });
    return { segs, at: { x: v.x, y: clamp(A.y, v.topY, v.bottomY) }, cost: sum(segs) };
  }
  if (a.kind === 'climb' && b.kind === 'plat') {
    const v = a.vine!, B = b.plat!;
    const lx = clamp(v.x, ...ext(B));
    // (a block standing between the trunk and that ledge at the ledge's height, a trunk's own wall: he climbs to its top, walks across
    // and drops down the far side; traced straight across, the route ran through the wall at its foot and the first-timer bot, told the
    // way on was 240 px under the wall's top, turned back down the trunk again and again: 8-5, 2026-10-31)
    const lo = Math.min(v.x, lx), hi = Math.max(v.x, lx);
    const wall = stage.platforms.filter((q) => q !== B && q.type === 'solid' && !q.broken && q.x < hi - 2 && q.x + q.width > lo + 2 && q.y < B.y - 20 && q.y + q.height > B.y - 20);
    if (wall.length && hi - lo > 40) {
      const top = Math.min(...wall.map((q) => q.y));
      const far = lx > v.x ? Math.max(...wall.map((q) => q.x + q.width)) : Math.min(...wall.map((q) => q.x));
      const climb = Math.abs(at.y - Math.max(top, v.topY));
      segs.push({ kind: 'climb', x0: at.x, y0: at.y, x1: v.x, y1: top, dt: climb / CLIMB + TIME.climbOverhead * K, plat: wall[0] });
      segs.push({ kind: 'walk', x0: v.x, y0: top, x1: far, y1: top, dt: Math.abs(far - v.x) / RUN, plat: wall[0] });
      const ex = lx > v.x ? Math.max(far + 4, lx) : Math.min(far - 4, lx);
      segs.push({ kind: 'drop', x0: far, y0: top, x1: ex, y1: B.y, dt: Math.abs(ex - far) / RUN + Math.sqrt((2 * Math.max(0, B.y - top)) / 1800), plat: B, from: wall[0] });
      return { segs, at: { x: ex, y: B.y }, cost: sum(segs) };
    }
    const climb = Math.abs(at.y - clamp(B.y, v.topY, v.bottomY));
    segs.push({ kind: 'climb', x0: at.x, y0: at.y, x1: lx, y1: B.y, dt: climb / CLIMB + TIME.climbOverhead * K + Math.abs(lx - v.x) / RUN, plat: B });
    return { segs, at: { x: lx, y: B.y }, cost: sum(segs) };
  }
  if (a.kind === 'plat' && b.kind === 'liana') {
    const A = a.plat!, v = b.vine!;
    const [ax0, ax1] = ext(A);
    const tx = v.x >= ax1 ? ax1 : v.x <= ax0 ? ax0 : clamp(at.x, ax0, ax1);
    walkTo(tx, A.y);
    segs.push({ kind: 'swing', x0: tx, y0: A.y, x1: v.x, y1: v.bottomY, dt: Math.abs(v.x - tx) / RUN + 0.4, from: A, note: 'added' });
    return { segs, at: { x: v.x, y: v.bottomY }, cost: sum(segs) };
  }
  if (a.kind === 'liana' && b.kind === 'liana') {
    const v = a.vine!, w = b.vine!;
    segs.push({ kind: 'swing', x0: v.x, y0: at.y, x1: w.x, y1: w.bottomY, dt: Math.abs(w.x - v.x) / SWING_PACE + 1.2, note: 'added' });
    return { segs, at: { x: w.x, y: w.bottomY }, cost: sum(segs) };
  }
  const under = a.kind === 'liana' ? (stage.rivers ?? []).find((r) => lianasOver([a.vine!], r).length) : undefined;
  if (a.kind === 'liana' && b.kind === 'plat' && under && (b.plat!.type === 'drift' || ext(b.plat!)[0] >= under.x1 - 2)) {
    // (let go over the river: onto a log, or past the water onto the far bank. Both are the same let-go, priced once as its share of
    //  moments that land on either, score.ts lianaChallenges (gen2/riverLay.ts lianaDrops); a release onto the far bank alone read the
    //  logs it lands on as misses)
    const v = a.vine!, B = b.plat!;
    const lx = clamp(v.x, ...ext(B));
    // (its time: the swing out as any let-go (SWING_PACE, +1.2 s), and the wait on the vine for a moment that lands, half the worst
    //  wait (riverLay.ts lianaDrops: both clocks, from a moment met at random); a flat 1.2 s read 2-4's ?layout=72140 1 s under its 120)
    const logs = (stage.platforms ?? []).filter((p) => p.type === 'drift' && p.drift && onRiver(p.drift, under)).map((p) => p.drift!);
    // (on a LOCKED court, a stage with a tempo (tempo.ts layTempo: the swing is the bar, the logs on the beat, one clock), a waiting player
    //  meets one pairing, not every pair: lockedDrops' wait (riverLay.ts lockedLianas, in the river's own frame). A locked court whose press
    //  never lands (Infinity) is tempoFaults' to refuse; it keeps the grid's number here. ENG-QUIET, the lead's ruling 11-26)
    const lk = logs.length && (stage.tempo ?? (stage as { gen2?: { brief?: { tempo?: unknown } } }).gen2?.brief?.tempo) ? lockedLianas(stage, difficulty()).find((q) => q.liana.id === v.id)?.drops.wait : undefined;
    const wait = logs.length ? (lk !== undefined && Number.isFinite(lk) ? lk : lianaDrops(v, logs, difficulty()).wait) / 2 : 0;
    segs.push({ kind: 'lianaDrop', x0: v.x, y0: at.y, x1: lx, y1: B.y, dt: Math.abs(lx - v.x) / SWING_PACE + 1.2 + wait, plat: B, note: 'added' });
    return { segs, at: { x: lx, y: B.y }, cost: sum(segs) };
  }
  if (a.kind === 'plat' && a.plat!.type === 'drift' && b.kind === 'liana') {
    const A = a.plat!, v = b.vine!;
    segs.push({ kind: 'logCatch', x0: clamp(v.x, ...ext(A)), y0: A.y, x1: v.x, y1: v.bottomY, dt: Math.abs(v.x - at.x) / Math.max(30, A.drift!.speed) + 0.4, from: A, note: 'added' });
    return { segs, at: { x: v.x, y: v.bottomY }, cost: sum(segs) };
  }
  if (a.kind === 'liana' && b.kind === 'plat') {
    const v = a.vine!, B = b.plat!;
    const lx = clamp(v.x, ...ext(B));
    segs.push({ kind: 'swing', x0: v.x, y0: at.y, x1: lx, y1: B.y, dt: Math.abs(lx - v.x) / SWING_PACE + 1.2, plat: B, note: 'added' });
    // (letting go down onto a catch ledge with the next line hung just ahead is the miss, not the way: a player swings on)
    const miss = B.y > v.bottomY + 100 && stage.vines.some((w) => w !== v && isLiana(w) && w.x > v.x + 60 && w.x < v.x + 420);
    return { segs, at: { x: lx, y: B.y }, cost: sum(segs) + (miss ? 6 : 0) };
  }
  if (a.kind === 'plat' && b.kind === 'draft') {
    const A = a.plat!, u = b.draft!;
    const tx = clamp((u.x0 + u.x1) / 2, ...ext(A));
    walkTo(tx, A.y);
    const mid = clamp(tx, u.x0, u.x1);
    segs.push({ kind: 'draft', x0: tx, y0: A.y, x1: mid, y1: u.top + 36, dt: Math.abs(mid - tx) / RUN + Math.abs(A.y - u.top) / 260 + 0.5, from: A });
    return { segs, at: { x: mid, y: u.top + 36 }, cost: sum(segs) };
  }
  if (a.kind === 'draft' && b.kind === 'plat') {
    const B = b.plat!;
    const lx = clamp(at.x, ...ext(B));
    segs.push({ kind: 'glide', x0: at.x, y0: at.y, x1: lx, y1: B.y, dt: Math.abs(lx - at.x) / RUN + 0.6, plat: B });
    return { segs, at: { x: lx, y: B.y }, cost: sum(segs) };
  }
  if (a.kind === 'climb' && b.kind === 'climb') return null;
  return null;
}

const sum = (s: Seg[]) => s.reduce((t, x) => t + x.dt, 0);

function dijkstra(nodes: Map<string, Node>, edges: Map<string, Edge[]>, s: string, from: At, e: string, endX: number, stage: Stage, allowPresumed: boolean): { segs: Seg[]; end: At } | null {
  const dist = new Map<string, number>([[s, 0]]);
  const at = new Map<string, At>([[s, from]]);
  const prev = new Map<string, { from: string; segs: Seg[] }>();
  const done = new Set<string>();
  // a small binary heap
  const heap: Array<[number, string]> = [[0, s]];
  const push = (d: number, k: string) => {
    heap.push([d, k]);
    let i = heap.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p][0] <= heap[i][0]) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };
  const pop = (): [number, string] => {
    const top = heap[0];
    const last = heap.pop()!;
    if (heap.length) {
      heap[0] = last;
      let i = 0;
      for (;;) {
        const l = 2 * i + 1, r = l + 1;
        let m = i;
        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
        if (m === i) break;
        [heap[m], heap[i]] = [heap[i], heap[m]];
        i = m;
      }
    }
    return top;
  };
  while (heap.length) {
    const [d, k] = pop();
    if (done.has(k)) continue;
    done.add(k);
    if (k === e) break;
    const a = nodes.get(k)!;
    for (const ed of edges.get(k) ?? []) {
      if (ed.kind === 'presumed' && !allowPresumed) continue;
      if (done.has(ed.to)) continue;
      const b = nodes.get(ed.to)!;
      const st = move(stage, a, b, ed.kind, at.get(k)!);
      if (!st) continue;
      const nd = d + st.cost;
      if (nd < (dist.get(ed.to) ?? Infinity)) {
        dist.set(ed.to, nd);
        at.set(ed.to, st.at);
        prev.set(ed.to, { from: k, segs: st.segs });
        push(nd, ed.to);
      }
    }
  }
  if (!done.has(e)) return null;
  const chain: Seg[][] = [];
  let k = e;
  while (k !== s) {
    const p = prev.get(k)!;
    chain.push(p.segs);
    k = p.from;
  }
  chain.reverse();
  const segs = chain.flat();
  // the last walk, to the stop itself (the shrine, or under the thing the goal counts)
  const end = at.get(e)!;
  const en = nodes.get(e)!;
  const x = en.plat ? clamp(endX, ...ext(en.plat)) : end.x;
  segs.push(...walkAlong(stage, en.plat, end.x, x, end.y));
  return { segs, end: { x, y: end.y } };
}
