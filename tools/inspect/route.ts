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
import { mudDug } from '../../src/game/softMud.ts'; // (ENG-W6MUD)
import { NET, netJoins } from '../../src/game/net.ts';
import { swimView } from '../../src/game/openWater.ts'; // (ENG-SWIM)
import { clawChains, clawLinks } from '../../src/game/clawReach.ts'; // (ENG-W6CLAW)
import { neighbourView } from '../../src/game/neighbours.ts'; // (ENG-W6HERD)
import { driftView } from '../../src/game/basketRow.ts'; // (ENG-W6BASKET)
import { chairView } from '../../src/game/chairWall.ts'; // (ENG-W6LIGHTS)
import { roadView } from './roadView.ts'; // (ENG-W6LIGHTS)
import { validateAsJudged, jumpOK, lianaCaught, lineLinks, type CheckGraph } from '../../src/game/levelCheck.ts';
import { missionOf, skillHeldAt } from '../../src/game/skills.ts';
import { lesserArcs } from '../../src/game/gen2/reach.ts';
import { PHYS, JUMP_RISE, DOUBLE_RISE, reachJump, reachGlide, reachMin, reachBounce, reachBounceGlide } from '../../src/game/physics.ts';
import { ROPE_SPEED, ropeSpeed } from '../../src/game/rope.ts';
import { HANG, LEAP } from '../../src/game/gen2/tower.ts';
import { skillGuaranteedAt } from '../../src/game/skills.ts';
import { castDef } from '../../src/game/predators/registry.ts';
import { surfaceOf } from '../../src/game/stageMetrics.ts';
import type { Rope } from '../../src/game/types.ts';
import { TIME, MODEL_TYPICAL, MODEL_FAST } from '../../src/game/stageTime.ts';
import type { Platform, Vine } from '../../src/game/types.ts';
import { lianasOver, onRiver } from '../../src/game/river.ts';
import { logCatches, lianaDrops, lockedLianas } from '../../src/game/gen2/riverLay.ts';
import { difficulty } from '../../src/game/difficulty.ts';
import { bucketPeriod, turnTime } from '../../src/game/wheel.ts';
import { stageWheels } from '../../src/game/gen2/wheelLay.ts';
import { carriedOver, leapable, tallBetween } from './leap.ts'; // (ENG-W5H)
import type { Stage } from './stages.ts';
import { towerCorners } from './towerRoute.ts';

export const RUN = PHYS.maxRun;
export const CLIMB = TIME.climbSpeed;
export const SWING_PACE = 430;
/** stageTime's overheads are for its typical player; the quick player does them this much faster */
export const K = MODEL_TYPICAL.alpha / MODEL_FAST.alpha;

export type MoveKind = 'walk' | 'drop' | 'hop' | 'jump' | 'bounce' | 'timedHop' | 'glide' | 'climb' | 'swing' | 'rope' | 'lift' | 'draft' | 'presumed' | 'door'
  // (a let-go from a liana onto a log of the river under it, and a jump off a riding log up to a liana: METER-3, R-165.287)
  | 'lianaDrop' | 'logCatch'
  // (a water wheel ridden from its jetty to its street: board a bucket, ride it up, step off: ENG-26b, score.ts wheelChallenges)
  | 'wheel'
  // (a creep along a roof root over a floor an animal that leaps holds: hang and creep at the root's own speed, never the walk under it)
  | 'creep';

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
  kind: 'graph' | 'liana' | 'rope' | 'presumed' | 'wheel' | 'net' | 'leap';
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

/** the fall the model has always priced a drop with (px/s²: a walk-off, slower than a fall from rest at PHYS.gravDown) */
const FALL_ACC = 1800;
/**
 * The seconds a fall of `px` takes: the model's own fall, held to the engine's fall cap (PHYS.maxFall). The same number as ever down to
 * about 250 px, where he reaches the cap; past it he falls at 950 px/s, where the square root alone had him fall faster and faster (a
 * 5,955 px fall in 2.6 s; it takes 6.5). `capped` false: the square root alone, the clock every stage that is not laid as a way down
 * keeps (findRoute).
 */
export function fallSec(px: number, capped = true): number {
  const h = Math.max(0, px), tCap = PHYS.maxFall / FALL_ACC, hCap = (PHYS.maxFall * tCap) / 2;
  return h <= hCap || !capped ? Math.sqrt((2 * h) / FALL_ACC) : tCap + (h - hCap) / PHYS.maxFall;
}

/** wood a fall comes down on and stays on: a solid piece that is there (a crumbling limb gives way, a cap bounces him on, a log or a
 *  lift is somewhere else by then, a moonflower may be shut: none of them holds a fall, so none stops the route's way down) */
const catches = (p: Platform) => p.type === 'solid' && !p.broken && !p.push && !p.lift && !p.wheel && !p.moonflower;
/** his body, for a fall: the height he needs to pass under wood, and how near a wall's face his middle comes */
const FALL_BODY = { h: 48, half: 16 };

type Span = [number, number];
const cut = (S: Span[], x0: number, x1: number): Span[] => {
  const out: Span[] = [];
  for (const [a, b] of S) {
    if (x1 <= a || x0 >= b) { out.push([a, b]); continue; }
    if (x0 > a) out.push([a, x0]);
    if (x1 < b) out.push([x1, b]);
  }
  return out;
};

/**
 * Where a fall off ledge A comes down: each piece of `plats` under A that he can land on, falling, with the x his middle can land at,
 * off A's left end (`L`) and off its right (`R`).
 *
 * The level check links two ledges on reach alone (levelCheck.ts: the deeper the drop, the further it carries), which is right for the
 * question it answers (can he get there at all) on a stage laid so that a fall is caught: it never asks what lies in the fall's way. Read
 * as moves, its links took the route straight down a tower through every storey: 3-1, a stage that travels DOWN, was one 5,955 px hop,
 * 7 seconds, where the expert bot takes 269 (ENG-ROUTE-a, 12-04). He lands on the FIRST wood under him.
 *
 * So the fall is swept: the x his middle can have, from where he leaves A (off an open end, or a jump out from one: the check's own
 * reach on the level, with the slack the closed form reads short) down through every top under it. Between two tops the set widens by
 * what the check's own reach gains over that depth (so with nothing in the way it reaches exactly what the check linked); it stops at the
 * stage's sides (the engine keeps his middle inside [20, W - 20]) and at the face of a tall block; and every top it meets takes out the
 * x he would land on (its span and the footing past its ends, tower.ts HANG.fall), for good: what is left falls on, and never comes
 * back under wood it has passed (sweep). A piece is reached where the set touches it at its height.
 */
export type Lands = Map<Platform, { L: Span[]; R: Span[] }>;
export function fallZones(stage: Stage, plats: readonly Platform[], A: Platform): Lands {
  const out: Lands = new Map();
  const cfg = stage.config;
  const glide = skillGuaranteedAt('glide', (cfg.worldIndex - 1) * 10 + cfg.miniIndex);
  /** the check's reach `d` px under the take-off (its best jump, or a cap's bounce; the leaf where every player has it) */
  const [jump, leaf] = A.type === 'bouncy' ? [reachBounce, reachBounceGlide] : [reachJump, reachGlide];
  const reach = (d: number) => Math.max(0, jump(-d, false), jump(-d, true), glide ? Math.max(leaf(-d, false), leaf(-d, true)) : 0);
  const [ax0, ax1] = ext(A);
  const { wood, tall } = fallWood(stage, plats, A);
  const side = HANG.fall;
  // where he can be as his feet come down past A's top: out from either end as far as a jump on the level carries
  const R0 = reach(0) + LEAP.slack;
  let L: Span = [ax0 - R0, ax0 - side], Rt: Span = [ax1 + side, ax1 + R0];
  // (a block too high to get onto, with no room to pass under: that way is shut at its face)
  for (const q of tall) {
    if (!(q.y < A.y - LEAP.up && q.y + q.height > A.y - FALL_BODY.h)) continue;
    if (q.x >= ax1 - 2) Rt = [Rt[0], Math.min(Rt[1], q.x - FALL_BODY.half)];
    if (q.x + q.width <= ax0 + 2) L = [Math.max(L[0], q.x + q.width + FALL_BODY.half), L[1]];
  }
  // (he comes back under the ledge he left only once he has fallen past it: its own body, and his, stand in the way until then)
  const own = { x: ax0, width: ax1 - ax0, y: A.y, height: A.height + FALL_BODY.h };
  for (const way of ['L', 'R'] as const) {
    for (const [p, zone] of sweep(stage, plats, wood, [...tall, own], A.y, [way === 'L' ? L : Rt], reach, A)) {
      if (!out.has(p)) out.set(p, { L: [], R: [] });
      out.get(p)![way].push(...zone);
    }
  }
  return out;
}

/**
 * Where a leap off a climbing vine comes down, for the pieces under its foot (one at a height the vine reaches he steps onto: the
 * check's own link). The check lets him leap off at any height and links every ledge under that on reach alone, as it does a drop, so
 * the route came down 3-1 from the first vine's foot to a ledge 5,968 px under it. Swept as a ledge's fall is, from the vine's foot:
 * the set there is every leap's reach at that height (the check's own two, a hop and a leap off the trunk, from the vine's top), and
 * the wood at its foot catches what comes down on it.
 */
export function vineZones(stage: Stage, plats: readonly Platform[], v: Vine): Map<Platform, Span[]> {
  const reachOff = (dy: number) => Math.max(0, reachMin(dy, PHYS.treeHopV, 240, true), reachMin(dy, PHYS.treeLeapV, 330, true));
  const len = Math.max(0, v.bottomY - v.topY);
  const reach = (d: number) => reachOff(-(len + d));
  const { wood, tall } = fallWood(stage, plats);
  const R0 = reach(0) + LEAP.slack;
  return sweep(stage, plats, wood, tall, v.bottomY, [[v.x - R0, v.x + R0]], reach);
}

/** the wood a fall can come down on: the check's own ground and the hurt floors it leaves out (he is set back there: no way on) */
function fallWood(stage: Stage, plats: readonly Platform[], but?: Platform): { wood: Platform[]; tall: Platform[] } {
  // (and the wood the check does not count as ground: a stub at the stage's side too short to stand on still catches a fall. A stage
  // with puzzle rooms is checked solved, its gates open: there only the check's own ground and the hurt floors are read)
  const more = stage.kit?.rooms.length ? stage.platforms.filter((p) => p.pit === 'hurt') : stage.platforms;
  const wood = [...new Set([...plats, ...more])].filter((p) => p !== but && catches(p));
  return { wood, tall: wood.filter((p) => p.height >= 50) };
}

/** the sweep itself: from the set `from` of x at height `y0` down through every top under it; each piece reached, with the x he can
 *  land on it at */
function sweep(stage: Stage, plats: readonly Platform[], wood: readonly Platform[], tall: ReadonlyArray<Pick<Platform, 'x' | 'y' | 'width' | 'height'>>, y0: number, from: Span[], reach: (d: number) => number, but?: Platform): Map<Platform, Span[]> {
  const out = new Map<Platform, Span[]>();
  const lo = 20, hi = stage.config.levelWidth - 20, side = HANG.fall;
  let S: Span[] = from.map(([a, b]): Span => [Math.max(lo, a), Math.min(hi, b)]).filter(([a, b]) => b > a);
  // (wood he has fallen past he does not come back under: its span stays shut all the way down. A fall drifts, and one that drifted
  // back under each ledge it passed threaded 3-1's tower through a 20 px offset between two ledge tips, and through a slot in one
  // storey from under the storey over it. He lands where the sky over the landing is open from the height he left: the stage rules'
  // "no blind fall" (the landing in view before he commits), read as what a fall can be asked to do)
  const shut: Span[] = [];
  const pass = (x0: number, x1: number) => { shut.push([x0, x1]); S = cut(S, x0, x1); };
  // (wood at his own height he walks onto, and a block's body standing in his way there, never past either. A thin bough over his head
  // is no wall: the engine's wall check skips a piece under 50 px, so he steps off under it)
  for (const q of wood) if (q.y <= y0 + 3 && (q.height >= 50 ? q.y + q.height > y0 - FALL_BODY.h : q.y >= y0 - 3)) pass(q.x - side, q.x + q.width + side);
  const under = [...new Set([...plats, ...wood])].filter((p) => p !== but && p.y > y0 + 3).sort((a, b) => a.y - b.y);
  let at = y0;
  for (let i = 0; i < under.length && S.length; ) {
    const y = under[i].y;
    let j = i;
    while (j < under.length && under[j].y <= y + 3) j++;
    // (the fall from the last top to this one, in the steps the walls beside it end at: a wall holds him only while he is beside it)
    const walls = tall.filter((q) => q.y < y - 3 && q.y + q.height > at);
    const steps = [...new Set(walls.map((q) => q.y + q.height).filter((e) => e > at && e < y)), y].sort((p, q) => p - q);
    for (const to of steps) {
      const gain = Math.max(0, reach(to - y0) - reach(at - y0));
      const beside = walls.filter((q) => q.y + q.height > at);
      S = S.map(([a, b]): Span => {
        let na = a - gain, nb = b + gain;
        for (const q of beside) {
          if (q.x + q.width <= a + FALL_BODY.half && q.x + q.width + FALL_BODY.half > na) na = Math.min(a, q.x + q.width + FALL_BODY.half);
          if (q.x >= b - FALL_BODY.half && q.x - FALL_BODY.half < nb) nb = Math.max(b, q.x - FALL_BODY.half);
        }
        return [Math.max(lo, na), Math.min(hi, nb)];
      }).filter(([a, b]) => b >= a);
      for (const [x0, x1] of shut) S = cut(S, x0, x1);
      at = to;
    }
    const row = under.slice(i, j);
    for (const p of row) {
      const [x0, x1] = ext(p);
      const zone = S.filter(([a, b]) => b >= x0 - side && a <= x1 + side).map(([a, b]): Span => [Math.max(a, x0 - side), Math.min(b, x1 + side)]);
      if (zone.length) out.set(p, zone);
    }
    for (const p of row) if (catches(p)) pass(p.x - side, p.x + p.width + side);
    at = y;
    i = j;
  }
  return out;
}
/** the pieces a fall off ledge A can land on (fallZones) */
export const fallsOnto = (stage: Stage, plats: readonly Platform[], A: Platform): Set<Platform> => new Set(fallZones(stage, plats, A).keys());
/** a ledge a fall is swept from, or onto: one that stays where it is, a mushroom's cap too (a ledge he rides, and one that moves under
 *  him, keep the check's links: where they are when he lands is the clock's to say) */
const still = (p: Platform) => (p.type === 'solid' || p.type === 'fragile' || p.type === 'bouncy') && !p.lift && !p.wheel && !p.push;
/** a link this far down or more is a fall (the check's own line for a drop, levelCheck.ts roofedDrop) */
const FALL_MIN = 8;
/** a ledge this far under a climbing vine's foot, or less, he steps onto from it (the check's own line, levelCheck.ts) */
const VINE_STEP = 25;
/** each ledge's falls on the stage the route is being traced on (findRoute fills it; move reads where a fall takes off and lands) */
const FALLS = new WeakMap<Stage, Map<Platform, Lands>>();

/**
 * `steps`: the route steps onto a hump, down a stair and into a shallow dip instead of jumping over them (stepBetween). The meter asks for it
 * (tools/difficulty/score.ts); the seed lists' quiet line, the worlds' quiet and diversity tests and the bots keep the route without it
 * until they move onto it together with Worlds 5-7's findings (the lead's 11:30 AM ET ruling, S1; REPORT.md lists the four findings).
 */
export function findRoute(stage: Stage, targets: Array<{ x: number; y: number }> = [], opts: { steps?: boolean; spurs?: boolean; /** (ENG-W5H) the full leap is a way on where there is no other, never a guess: leap.ts leapable */ leaps?: boolean } = {}): Route {
  stage = swimView(neighbourView(driftView(stage))); // (ENG-W6BASKET: over the raft's whole way; ENG-SWIM: over clear water the way lies at its top, openWater.ts; ENG-W6HERD: and over the neighbours' backs)
  stage = roadView(chairView(stage as never) as never) as never; // (ENG-W6LIGHTS: the chairs of a wall, out, chairWall.ts; the halls he digs, fallen, the palm up, no road over a doorway's wall, roadView.ts)
  stage = mudDug(stage); // (ENG-W6MUD: soft mud is a way through, softMud.ts)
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
  // (a net's joins first, so the check's same link is walked as the climb it is: net.ts netJoins, ENG-45A)
  for (const [a, b] of netJoins(stage.nets ?? [], plats)) addEdge(keyOf(a), keyOf(b), 'net');
  if (g) for (const [a, set] of g.adj) for (const b of set) addEdge(a, b, 'graph');
  // A stage laid as a tower that travels DOWN (gen2 tower.ts, flow 'down'). There every way on is a link down, and the check's links
  // down are no map of it: read as moves they took the route through every storey (fallZones). So (1) a link DOWN is a move only where
  // the fall lands, the first wood under him; (2) the stage's own laid way is the order he comes down in: its corners (towerRoute.ts:
  // each leg's entry and exit, each turn's foot, the way the bots fly to the shrine and the lay's own verdicts prove) are stops; and
  // (3) a fall is priced at his fall cap (fallSec). With (1) alone the route found a way of its own, a leap off a vine's top 460 px
  // over the far end of the next ledge, at the very end of the check's reach: a move no flight has proven, so never credited. Every
  // other stage keeps the check's links and the clock its routes were read on (ENG-ROUTE-a's REPORT.md: what would move, measured).
  FALLS.delete(stage);
  const laid = g && (stage as { gen2?: { tower?: { flow?: string } } }).gen2?.tower?.flow === 'down' ? towerCorners(stage as never, { x: stage.spawnX, y: stage.spawnY }) : null;
  // (a stage laid round a TURNING SPIRE (spire/spire.ts, 4-9): its rings stand one over another all the way round, so every ledge has the
  //  foot's ring, and others, under it. Read as moves, the check's links down took the route straight down where he stood, through the
  //  ring between (the ring-catch toy 4-97: 'drop 2271 660 -> 2271 1200' through ring 1 at 930; every bot but two paced ring 2 until
  //  rescued, ENG-49B). So (1) holds there too: a link down is a move only where the fall lands. The corners, (2), are a tower's alone)
  const spire = !!g && !!(stage as { spire?: unknown }).spire;
  if (g && (laid || spire)) {
    const falls = new Map<Platform, Lands>();
    FALLS.set(stage, falls);
    for (const [a, list] of edges) {
      const A = nodes.get(a)?.plat;
      if (!A || !still(A) || !list.some((ed) => (nodes.get(ed.to)?.plat?.y ?? -Infinity) > A.y + FALL_MIN)) continue;
      const lands = fallZones(stage, plats, A);
      falls.set(A, lands);
      edges.set(a, list.filter((ed) => {
        const B = nodes.get(ed.to)?.plat;
        return !B || ed.kind !== 'graph' || !(B.y > A.y + FALL_MIN) || !still(B) || lands.has(B);
      }));
    }
    // (and a leap off a climbing vine onto wood under its foot: vineZones)
    for (const [a, list] of edges) {
      const v = nodes.get(a)?.kind === 'climb' ? nodes.get(a)!.vine! : undefined;
      if (!v || !list.some((ed) => (nodes.get(ed.to)?.plat?.y ?? -Infinity) > v.bottomY + VINE_STEP)) continue;
      const lands = vineZones(stage, plats, v);
      edges.set(a, list.filter((ed) => {
        const B = nodes.get(ed.to)?.plat;
        return !B || ed.kind !== 'graph' || !(B.y > v.bottomY + VINE_STEP) || !still(B) || lands.has(B);
      }));
    }
  }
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
  // soldiers' lines over the white (4-4, ENG-44A): two ledges joined by a chain of lines and hanging lines (lineChains) are a rope's
  // (ENG-W6CLAW: ledges joined by the undersides of marked roots, rolled to, caught, let go of)
  if (stage.clawRoots?.length) for (const [a, b] of clawChains(clawLinks(stage.clawRoots, plats, skillHeldAt('glide', missionOf(stage.config.id))))) { const A = plats.find((q) => q.id === a), B = plats.find((q) => q.id === b); if (A && B) { addEdge(keyOf(A), keyOf(B), 'rope'); added++; } }
  for (const [a, b] of lineChains(stage, walkable)) { addEdge(keyOf(a), keyOf(b), 'rope'); added++; }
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
  const stops: Array<{ key: string; x: number; laid?: true }> = [];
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
  // (a way down: the laid way's corners in their order, each goal stop after the corner nearest it; x says nothing of order in a tower)
  const order: Array<{ x: number; y: number; laid?: true }> = laid ? laid.slice(1, -1).map((c) => ({ ...c, laid: true as const })) : visit;
  if (laid) for (const t of visit) {
    let at = -1, best = Infinity;
    order.forEach((c, i) => { const d = Math.hypot(c.x - t.x, c.y - t.y); if (c.laid && d < best) { best = d; at = i; } });
    order.splice(at + 1, 0, t);
  }
  for (const t of order) {
    const p = platUnder(plats, t.x, t.y);
    if (!p) continue;
    const k = keyOf(p);
    if (stops.length && stops[stops.length - 1].key === k) continue;
    stops.push({ key: k, x: clamp(t.x, ...ext(p)), ...(t.laid ? { laid: true as const } : {}) });
  }
  stops.push({ key: e, x: stage.exitTotemX });

  let presumedAdded = false;
  const addPresumed = () => {
    if (presumedAdded) return;
    presumedAdded = true;
    // last resort: a presumed hop between any two ledges close together (a piece the check does not model: a pushed log, a lift)
    // (on a turning spire never up a whole ring: the rings stand a ring apart all the way round, so a presumed hop of up to 300 px took
    //  the route from each ring straight up onto the next past its own way up, a vine band, a climb, a frond; 4-75, ENG-49B. There a hop
    //  is presumed no higher than his double jump rises)
    const up = (stage as { spire?: unknown }).spire ? DOUBLE_RISE : 300;
    for (const a of walkable) {
      const [ax0, ax1] = ext(a);
      for (const b of walkable) {
        if (a === b) continue;
        const [bx0, bx1] = ext(b);
        const gap = Math.max(0, bx0 - ax1, ax0 - bx1);
        if (gap <= 420 && a.y - b.y <= up && b.y - a.y <= 600) addEdge(keyOf(a), keyOf(b), 'presumed');
      }
    }
  };
  // (ENG-W5H: before any guess, the full leap: a gap no jump and no second jump crosses, the leaf does, with nothing tall standing in it)
  let leapsAdded = !opts.leaps;
  const addLeaps = () => {
    leapsAdded = true;
    for (const a of walkable) for (const b of walkable) {
      const [ax0, ax1] = ext(a), [bx0, bx1] = ext(b), gap = Math.max(bx0 - ax1, ax0 - bx1);
      if (a === b || gap < 200 || !leapable(gap, a.y - b.y) || jumpOK(a, b, true).ok) continue;
      const right = bx0 >= ax1, from = { x: right ? ax1 : ax0, y: a.y }, to = { x: right ? bx0 : bx1, y: b.y };
      if (!carriedOver(stage, from, to) && !tallBetween(plats.filter((c) => c !== a && c !== b), from, to)) addEdge(keyOf(a), keyOf(b), 'leap');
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
    if (!leg && !leapsAdded) { addLeaps(); leg = dijkstra(nodes, edges, cur, at, stop.key, stop.x, stage, presumedAdded); }
    // (a corner of the laid way he cannot come to is passed by, never presumed: the way goes on from where he is)
    if (!leg && !stop.laid) {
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
  creepRoots(stage, segs);
  const traced: Route['traced'] = usedPresumed ? 'presumed' : segs.some((x) => x.note === 'added') ? 'extended' : 'check';
  return { segs, traced, presumedHops: segs.filter((x) => x.kind === 'presumed').length, addedLinks: added, stops: stops.length - 1, skippedStops };
}

/** px into a roof root's span from its near end where he jumps up for it, and the furthest in he still takes it: half its length (the
 *  bots' rootTake, firsttimer.ts) */
const ROOT_TAKE_IN = 10;

/** the roof roots (Rope.look 'root': hung over one walkable floor, pipeline.ts) whose floor an animal that LEAPS holds: one of the
 *  stage's cast (proto.cast.kinds, as castPlay.ts makes its members) with a leap (PredatorDef.leap), on that floor, whose round or its
 *  sight from it reaches the root's span. The bots' own rule for taking a root (firsttimer.ts rootTake): the stage's data only */
export function heldRoots(stage: Stage): Rope[] {
  const kinds = stage.proto?.cast?.kinds ?? [];
  const leapers = stage.enemies.flatMap((en) => {
    const def = kinds.includes(en.type) && !en.defeated ? castDef(en.type, stage.config.worldIndex) : undefined;
    return def?.leap ? [{ y: surfaceOf(en), x0: Math.min(en.patrolMinX, en.x), x1: Math.max(en.patrolMaxX, en.x), see: Math.max(def.sight.ahead, def.sight.behind) }] : [];
  });
  return (stage.ropes ?? []).filter((r) => r.look === 'root' && leapers.some((m) => Math.abs(m.y - r.g0) < 40 && m.x0 - m.see < r.x1 && m.x1 + m.see > r.x0));
}

/**
 * A walk under a held roof root is not a walk (READY-32's E2, ENG-ROUTE-a): he jumps up under its near end, hangs, creeps to its far
 * end at the root's own speed (rope.ts ROOT_SPEED, 85 px/s against a run's 285) and lets go there. The route walked its floor at a run,
 * so the creep counted as nothing. Each run of walks along a held root's floor that comes under it within its first half (where the bots
 * take it; one that comes down past that walks on) is cut at the root: the walk to it, one 'creep' to its far end (or to where the walk
 * leaves the floor), the walk on. In place: the way's line is the same, only its clock and its kind change.
 */
function creepRoots(stage: Stage, segs: Seg[]): void {
  const roots = heldRoots(stage);
  if (!roots.length) return;
  for (let i = 0; i < segs.length; i++) {
    if (segs[i].kind !== 'walk') continue;
    let j = i;
    while (j + 1 < segs.length && segs[j + 1].kind === 'walk' && Math.abs(segs[j + 1].y0 - segs[i].y0) < 6) j++;
    const y = segs[i].y0, from = segs[i].x0, to = segs[j].x1, dir = to >= from ? 1 : -1;
    const r = roots.find((q) => Math.abs(q.g0 - y) < 6 && (dir > 0 ? from <= (q.x0 + q.x1) / 2 && to > q.x0 + ROOT_TAKE_IN : from >= (q.x0 + q.x1) / 2 && to < q.x1 - ROOT_TAKE_IN));
    if (r) {
      const near = dir > 0 ? r.x0 : r.x1, far = dir > 0 ? r.x1 : r.x0;
      const take = dir > 0 ? Math.max(from, near + ROOT_TAKE_IN) : Math.min(from, near - ROOT_TAKE_IN);
      const off = dir > 0 ? Math.min(to, far) : Math.max(to, far);
      if (dir * (off - take) > 1) {
        const plat = segs[i].plat;
        const out: Seg[] = [];
        if (dir * (take - from) > 0.5) out.push({ kind: 'walk', x0: from, y0: y, x1: take, y1: y, dt: Math.abs(take - from) / RUN, plat });
        out.push({ kind: 'creep', x0: take, y0: y, x1: off, y1: y, dt: Math.abs(off - take) / ropeSpeed(r) + TIME.ropeOverhead * K, plat, note: 'root' });
        if (dir * (to - off) > 0.5) out.push({ kind: 'walk', x0: off, y0: y, x1: to, y1: y, dt: Math.abs(to - off) / RUN, plat: segs[j].plat });
        segs.splice(i, j - i + 1, ...out);
        i += out.length - 1;
        continue;
      }
    }
    i = j;
  }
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
    out.push({ kind: 'drop', x0: far, y0: w.y, x1: far, y1: y, dt: fallSec(y - w.y), plat, from: w });
    x = far;
  }
  if (Math.abs(x1 - x) > 0.5) out.push({ kind: 'walk', x0: x, y0: y, x1, y1: y, dt: Math.abs(x1 - x) / RUN, plat });
  return out;
}

interface At { x: number; y: number }
interface Step { segs: Seg[]; at: At; cost: number }

/** the move from one node (standing at `at`) to the next: the walk to the take-off, then the move */
function move(stage: Stage, a: Node, b: Node, kind: Edge['kind'], at: At): Step | null {
  if (kind === 'net' && a.plat && b.plat) return netMove(stage, a.plat, b.plat, at);
  const segs: Seg[] = [];
  const walkTo = (x: number, y: number) => {
    segs.push(...walkAlong(stage, a.plat, at.x, x, y));
  };
  let penalty = 0;
  if (a.kind === 'plat' && b.kind === 'plat') {
    const A = a.plat!, B = b.plat!;
    // (a spire door from A to B, spire/spireDoor.ts: he walks to its mouth and goes through, out of the far mouth on B)
    const door = ((stage as { spire?: { doors?: Array<{ x: number; y: number; to: number | null }> } }).spire?.doors ?? [])
      .find((d) => d.to !== null && d.y === A.y && d.y === B.y && d.x >= ext(A)[0] && d.x <= ext(A)[1] && d.to >= ext(B)[0] && d.to <= ext(B)[1]);
    if (door && kind === 'graph') {
      walkTo(door.x, A.y);
      segs.push({ kind: 'door', x0: door.x, y0: A.y, x1: door.to!, y1: B.y, dt: 1.1, plat: B, from: A });
      return { segs, at: { x: door.to!, y: B.y }, cost: sum(segs) };
    }
    const [ax0, ax1] = ext(A), [bx0, bx1] = ext(B);
    let tx: number, lx: number;
    if (bx0 >= ax1) { tx = ax1; lx = bx0; }
    else if (bx1 <= ax0) { tx = ax0; lx = bx1; }
    else { tx = clamp(at.x, Math.max(ax0, bx0), Math.min(ax1, bx1)); lx = tx; }
    if (A.type === 'drift' || A.type === 'moving') tx = clamp(lx, ax0, ax1);
    if (B.type === 'drift' || B.type === 'moving') lx = clamp(tx, bx0, bx1);
    // (a fall onto wood that lies under the ledge he stands on: there is no dropping through a piece, so he leaves by an end of the
    // ledge and comes down where the fall lands, fallZones. Drawn straight down where he stood, a tower's storey was left through its
    // own floor, at once, with none of it walked: the toy tower's 12 floors read 10.6 s. Where he stood is kept wherever the fall can
    // land there (a ledge's end over the next one: the same walk, the same time), so no other drop moves)
    let walkOff = false;
    const down = FALLS.has(stage);
    const zones = kind === 'graph' && B.y > A.y + FALL_MIN && !(bx0 >= ax1) && !(bx1 <= ax0) ? FALLS.get(stage)?.get(A)?.get(B) : undefined;
    // (on a spire every fall onto a ring under the ledge leaves by an end of the ledge, even where the spot straight under him is in the
    //  fall's zone: there is no dropping through the ledge he stands on. 4-97's route left ring 2 at 2271, mid-ledge, for ring 1 at 930)
    const spire = !!(stage as { spire?: unknown }).spire;
    if (zones && (spire || ![...zones.L, ...zones.R].some(([z0, z1]) => lx >= z0 - 2 && lx <= z1 + 2))) {
      let best: { tx: number; lx: number; d: number } | undefined;
      for (const [end, zs] of [[ax0, zones.L], [ax1, zones.R]] as Array<[number, Span[]]>) for (const [z0, z1] of zs) {
        const land = clamp(end, z0, z1), d = Math.abs(at.x - end) + Math.abs(land - end);
        if (!best || d < best.d) best = { tx: end, lx: land, d };
      }
      if (best) { tx = best.tx; lx = best.lx; walkOff = Math.abs(lx - tx) <= HANG.fall + 1; }
    }
    walkTo(tx, A.y);
    const gap = Math.abs(lx - tx);
    const rise = A.y - B.y;
    let k: MoveKind;
    const lo = Math.min(tx, lx), hi = Math.max(tx, lx);
    const overRope = (stage.ropes ?? []).find((r) => r.x0 <= lo + 90 && r.x1 >= hi - 90 && Math.abs(r.g0 - A.y) < 60 && Math.abs(r.g1 - B.y) < 60);
    const byRope = gap > 60 && !!overRope;
    if (kind === 'wheel') k = 'wheel';
    else if (kind === 'presumed') { k = 'presumed'; penalty = 4; }
    // (ENG-W5H: the full leap, dearer than any stairs round it, so it is the way only where nothing easier is)
    else if (kind === 'leap') { k = 'glide'; penalty = 20; }
    else if (kind === 'rope' || byRope) k = 'rope';
    else if (A.type === 'bouncy') k = 'bounce';
    else if (A.type === 'drift' || B.type === 'drift' || A.type === 'moving' || B.type === 'moving') k = A.lift || B.lift ? 'lift' : 'timedHop';
    else if (walkOff || (gap <= 10 && rise <= 16)) k = rise < -40 ? 'drop' : 'walk';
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
    // (on a way down: a hop's own time brings him down its own rise; a landing deeper than that he falls the rest of the way. A hop
    // 347 px down a tower's storey cost what a hop along a floor does)
    if (k === 'hop') dt += TIME.hopSec * K + (down ? fallSec(-rise) - fallSec(Math.min(Math.max(0, -rise), JUMP_RISE)) : 0);
    else if (k === 'jump' || k === 'glide' || k === 'presumed') dt += 0.5 + Math.max(0, -rise) / 900;
    else if (k === 'bounce') dt += TIME.bounceExtra;
    else if (k === 'timedHop') dt += 0.4;
    else if (k === 'lift') dt += Math.abs(rise) / 120 + TIME.movingExtra;
    else if (k === 'swing') dt = gap / SWING_PACE + 1.2;
    else if (k === 'rope') dt = gap / (overRope ? ropeSpeed(overRope) : ROPE_SPEED) + TIME.ropeOverhead * K;
    else if (k === 'drop') dt += fallSec(-rise, down);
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
      segs.push({ kind: 'drop', x0: far, y0: top, x1: ex, y1: B.y, dt: Math.abs(ex - far) / RUN + fallSec(B.y - top, FALLS.has(stage)), plat: B, from: wall[0] });
      return { segs, at: { x: ex, y: B.y }, cost: sum(segs) };
    }
    const climb = Math.abs(at.y - clamp(B.y, v.topY, v.bottomY));
    // (on a way down, a ledge under the vine's foot he falls to: the leap off brings him down a jump's rise, as a hop does; deeper he falls)
    const under = Math.max(0, B.y - v.bottomY), fall = FALLS.has(stage) ? fallSec(under) - fallSec(Math.min(under, JUMP_RISE)) : 0;
    segs.push({ kind: 'climb', x0: at.x, y0: at.y, x1: lx, y1: B.y, dt: climb / CLIMB + TIME.climbOverhead * K + Math.abs(lx - v.x) / RUN + fall, plat: B });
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
    // (he goes in from the end of the floor he walks on to it: A and the still floors that join it end to end at its height. From A's own
    //  end the way rose as a straight line 420 px short of the lip, over the second floor (4-6's second crosswind, a ground laid on from a
    //  shelf), and the bots walked back under it each time her wake began: 0/40, ENG-46B)
    const tx = clamp((u.x0 + u.x1) / 2, ...levelRun(stage, A, (u.x0 + u.x1) / 2));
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

/** the floor he walks along from `A` toward `x` with no step: A's own extent, and on toward x the still floors that join it end to end at
 *  its height (one ground laid as two floors). A floor that is not still keeps its own extent */
export function levelRun(stage: Stage, A: Platform, x: number): [number, number] {
  let [lo, hi] = ext(A);
  if (!still(A)) return [lo, hi];
  const level = stage.platforms.filter((q) => q !== A && still(q) && !q.broken && Math.abs(q.y - A.y) <= 1);
  for (let grew = true; grew;) {
    grew = false;
    for (const q of level) {
      if (x > hi && q.x <= hi + 1 && q.x + q.width > hi) { hi = q.x + q.width; grew = true; }
      if (x < lo && q.x + q.width >= lo - 1 && q.x < lo) { lo = q.x; grew = true; }
    }
  }
  return [lo, hi];
}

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

/**
 * The SOLDIERS' LINES' chains (4-4 "Both Hands", ENG-44A; the lead's ruling): the ledges a chain of soldiers' lines (Rope look 'line') and
 * hanging lines joins, ledge to ledge, by the level check's own flights (levelCheck.ts lineLinks: each line a node). A rope's link for
 * each pair: the route walks him to the first line and follows him hanging; the bot's line skills (firsttimer.ts linePlan) do the rest.
 * Only a stage with a line has any: no other stage's route can move.
 */
function lineChains(stage: Stage, walkable: readonly Platform[]): Array<[Platform, Platform]> {
  const ropes = stage.ropes ?? [];
  if (!ropes.some((r) => r.look === 'line')) return [];
  const leaf = skillHeldAt('glide', missionOf(stage.config.id));
  const links = lineLinks(ropes, stage.platforms, stage.vines.filter(isLiana), stage.zones ?? [], stage.waterY ?? stage.config.levelHeight + 100, leaf, false);
  const adj = new Map<string, string[]>();
  for (const [a, b] of links) adj.set(a, [...(adj.get(a) ?? []), b]);
  const byKey = new Map(walkable.map((p) => [`p${p.id}`, p]));
  const out: Array<[Platform, Platform]> = [];
  for (const [k, a] of byKey) {
    // (from the ledge onto a line, along the lines and hanging lines only, to every ledge they let him down on)
    const seen = new Set<string>(), q = (adj.get(k) ?? []).filter((n) => n[0] === 'r');
    while (q.length) {
      const n = q.shift()!;
      if (seen.has(n)) continue;
      seen.add(n);
      for (const m of adj.get(n) ?? []) {
        if (m[0] === 'p') { const b = byKey.get(m); if (b && b !== a && !out.some(([x, y]) => x === a && y === b)) out.push([a, b]); }
        else q.push(m);
      }
    }
  }
  return out;
}

/**
 * a net's join (net.ts netJoins, ENG-45A): he walks his ledge to where he takes the net, climbs it (across and up or down, at the net's
 * speeds) to where he leaves it, and steps onto the other ledge there
 */
function netMove(stage: Stage, A: Platform, B: Platform, at: At): Step | null {
  const [ax0, ax1] = ext(A), [bx0, bx1] = ext(B);
  // (the net over his ledge nearest the other ledge; he walks under it as far toward that ledge as his ledge goes, and climbs there)
  const toward = (bx0 + bx1) / 2;
  // (only a net he can take from this ledge: its height inside the net's reach, not just under it; 4-52's far net hangs above his floor)
  const over = (stage.nets ?? []).filter((q) => ax1 > q.x0 - NET.grabSide && ax0 < q.x1 + NET.grabSide && A.y >= q.top + NET.hands && A.y <= q.bottom + 2);
  const n = over.sort((p, q) => Math.abs(clamp(toward, p.x0, p.x1) - toward) - Math.abs(clamp(toward, q.x0, q.x1) - toward))[0];
  if (!n) return null;
  const gx = clamp(toward, Math.max(ax0, n.x0 - NET.grabSide), Math.min(ax1, n.x1 + NET.grabSide));
  // (onto the other ledge a step in from its edge: the point AT the edge drew the first-timer back to it and off, 4-52's far ledge)
  const inset = Math.min(40, (bx1 - bx0) / 2);
  const bx = clamp(clamp(gx, n.x0, n.x1), bx0 + inset, bx1 - inset);
  const segs: Seg[] = [...walkAlong(stage, A, at.x, gx, A.y)];
  segs.push({ kind: 'climb', x0: gx, y0: A.y, x1: bx, y1: B.y, dt: Math.abs(bx - gx) / NET.side + (B.y < A.y ? (A.y - B.y) / NET.up : (B.y - A.y) / NET.down) + TIME.climbOverhead * K, plat: B, from: A, note: 'net' });
  return { segs, at: { x: bx, y: B.y }, cost: sum(segs) };
}
