/**
 * gen2/tower: what a stage laid UP or DOWN needs that a run does not (R-165.170). A vertical stage is a zigzag tower, the shape the
 * engine already plays (stageModes.ts up / down): each section is a stretch of a storey, laid on from where the last one ended; where
 * the wall is near, or the floor is under him, the next one hangs a storey over (or under) it and runs back the other way, a climbing
 * vine between the two. The lay itself is pipeline.ts layStage (one code path for a run and a tower); this file holds the tower's
 * numbers and its pure pieces: the reflection of a section for a storey that runs left, the clearance a storey keeps from the one it
 * lies over, the route measure (how far along the way a place is), the time a storey costs, and the tower's own verdicts.
 *
 * Nothing here names a stage, a seed or a place: a tower's width is its world's data (WorldManifest.tower).
 */
import { PHYS, DOUBLE_RISE, reachJump, ASSIST, JUMP_RISE, STAND_SIDE, WALL_H, SIM_DTS } from '../physics.ts';
import type { Platform, Vine } from '../types.ts';
import type { LocalLayout } from './pipeline.ts';
import { climbX, CLIMB_CLEAR, ledgeOut, vaultSide } from '../vineTop.ts';
import { Landings, LAND_IN, CAP_SIDE, CATCH_DROP, LAND_SIDE, MANTLE, WALL_HALF } from './landings.ts';
import { LAND_FLIGHTS } from './landFlights.data.ts';
import type { FlightPath } from './landFlights.ts';
import { isWaterFloor } from './wheelLay.ts';

/** which way a graph is laid (MissionGraph.flow) */
export type Flow = 'right' | 'up' | 'down' | 'legs';
export const vertical = (flow: Flow): flow is 'up' | 'down' => flow === 'up' || flow === 'down';

/** his body (the collider the engine moves: physics.ts), for the head room between storeys */
const BODY_H = 48;

/**
 * A tower's numbers.
 *   width     the tower's world width when its world names none (WorldManifest.tower.width): about three upright screens (one sideways),
 *             so a storey holds one to three sections before it turns
 *   wall      nothing is laid nearer a side than this (the engine keeps him inside [20, W - 20]; buildAscent's 70)
 *   clear     the least open height between a storey's floor and the underside of anything laid over it: a double jump's rise, his
 *             body and a margin, so no jump from the storey below lands on the one above (a storey is never skipped) and nothing
 *             hangs in a jump's way
 *   turn      the least a turn climbs or comes down: more than any jump, so the vine is the way
 *   fall      the most a miss may fall before sound wood catches him (STAGE-RULES §2 "Falls in climbs": one trunk section, 450 px)
 *   see       the most a way DOWN may drop him (a walk-off, a jump down, a hop off a vine) before the landing: the landing is in the
 *             view under his feet before he commits, upright and sideways (D46: no blind fall; cameraFollow.ts CLIMB_VIEW keeps this
 *             much under him on a way down in the short sideways view)
 *   vineIn    how far in from the tip of the ledge he leaves a turn's vine stands
 */
export const TOWER = {
  width: 1280,
  wall: 70,
  clear: Math.ceil(DOUBLE_RISE) + BODY_H + 24,
  turn: Math.ceil(DOUBLE_RISE) + 40,
  fall: 450,
  see: 300,
  vineIn: 44,
  /** a turn's foot (going up, where its vine stands on the ledge he leaves): nothing standing on that ledge (a boulder, a stump, a step)
   *  comes nearer the vine's x than his body's width (44, engine.ts) and the vine's stand-off from a face (CLIMB_CLEAR: clearClimbs may
   *  move it that far), so he climbs from the ledge, never from a block's top under the climb (BUILD-26b; 2-6's castBots) */
  foot: 44 + CLIMB_CLEAR,
  /** a catch bough (STAGE-RULES §2 "Falls in climbs": a catch branch under the gap): under a storey's own gap it lies `hop` px under
   *  the lower lip, lip to lip (a fall in is one plain hop out, the tower's soft pit); under a storey's open end, where nothing
   *  else would catch within `fall` (or, going down, `see`), it is `catchW` wide, one storey's clearance down */
  hop: 70,
  catchW: 180,
  /** the summit's (or the crown's) plain ledge: the shrine stands on it, the totem `totem` px along it */
  summit: 420,
  totem: 250,
} as const;

/** the least a bough's top lies from the top of other wood it shares an x with: its thickness, his body and a margin (he walks under
 *  it; it is never a bough across his chest) */
const HEAD = 24 + BODY_H + 12;

/**
 * His jump, read GENEROUSLY (whatever the real engine can do, this says yes to): what the tower's own rules ask "could a jump get
 * there?" with, so a storey is never skipped. `up`: the highest a double jump climbs onto a lip (flown 214 px, reach.md §2; the
 * closed form DOUBLE_RISE is the apex of his feet), with a margin; `slack`: what the closed-form reach reads short across (reach.md
 * §4: 57-98 px for the double).
 */
export const LEAP = { up: Math.ceil(DOUBLE_RISE) + 36, slack: 100 } as const;
type Box = { x: number; y: number; width: number };
/** could a jump (a double, a fall included) take him from standing on `a` to standing on `b`? Generous: see LEAP */
export function leaps(a: Box, b: Box): boolean {
  const rise = a.y - b.y;
  if (rise > LEAP.up) return false;
  const gap = Math.max(0, b.x - (a.x + a.width), a.x - (b.x + b.width));
  return gap <= Math.max(0, reachJump(Math.max(-400, Math.min(rise, 150)), true)) + LEAP.slack;
}

/** a tower's soft pit: where a section's gap gets a catch bough (lip to lip, `hop` under its lower lip), its top's local y; undefined:
 *  none (a water gap, a slot too narrow to fall in, or a step taller than a hop, whose lower ledge is the catch already) */
export const gapCatchY = (g: { x0: number; x1: number; y: number; lo: number; water?: boolean }): number | undefined =>
  !g.water && g.x1 - g.x0 >= 50 && g.lo - g.y <= TOWER.hop + 20 ? g.lo + TOWER.hop : undefined;

/** the seconds a free fall of `px` takes (the engine's fall gravity, from rest) */
export const fallSeconds = (px: number): number => Math.sqrt((2 * Math.max(0, px)) / PHYS.gravDown);

/**
 * A section's local layout turned to run LEFT: every x mirrored about its entry (local 0), so its entry is still (0, 0) and it lies
 * in x from -width to 0. Heights are untouched: a rise is still a rise (which the lay's own `mirrored`, a re-ordering that keeps the
 * section running right, cannot promise: mirror.test.ts). Placed with the same `ox + x` as any layout.
 */
export function reflectLocal(L: LocalLayout): LocalLayout {
  return {
    ...L,
    pieces: L.pieces.map((p) => ({
      ...p,
      x: p.hang ? -p.x : -(p.x + p.w),
      ...(p.hang?.gap ? { hang: { ...p.hang, gap: [-p.hang.gap[1], -p.hang.gap[0]] as [number, number] } } : {}),
    })),
    gaps: L.gaps.map((g) => ({ ...g, x0: -g.x1, x1: -g.x0, ...(g.pond ? { pond: { ...g.pond, x0: -g.pond.x1, x1: -g.pond.x0 } } : {}) })),
    ...(L.asks ? { asks: L.asks.map((k) => ({ ...k, x0: -k.x1, x1: -k.x0 })) } : {}),
    exit: { ...L.exit, x: -L.exit.x },
  };
}

/** how thick a laid piece is, as layStage's `mk` makes it aloft (a bank aloft is a slab `bankH` thick, never a column to the ground) */
export const pieceThick = (p: { shape: string; h: number }, bankH: number): number =>
  p.shape === 'bank' ? bankH : p.shape === 'branch' ? 24 : p.shape === 'stone' ? 22 : p.shape === 'hollow' ? 60 : Math.max(0, p.h);

/** a local layout's extent about its entry: the x it covers, how far its pieces reach under its entry (`low`, px down, 0 or more:
 *  undersides, vine feet and its gaps' catch boughs; `hang`: the lowest catch's top) and over it (`high`, px up, 0 or more) */
export function localExtent(L: LocalLayout, bankH: number): { x0: number; x1: number; low: number; high: number; hang: number } {
  let x0 = 0, x1 = 0, low = 0, high = 0, hang = 0;
  // (its gaps' catch boughs are its own wood: a storey laid over other wood keeps its clearance from their undersides too (`low`),
  // and a turn lifts the lowest one's top (`hang`, px under its entry) a turn over the ledge he leaves, so no catch is a rung)
  for (const g of L.gaps) { const cy = gapCatchY(g); if (cy !== undefined) { hang = Math.max(hang, cy); low = Math.max(low, cy + 24); } }
  // (a water wheel's pond is its own: the storey keeps its water clear of the wood under it, across its whole span; wheelLay.ts)
  for (const g of L.gaps) if (g.pond) { x0 = Math.min(x0, g.pond.x0); x1 = Math.max(x1, g.pond.x1); low = Math.max(low, g.pond.low); }
  for (const p of L.pieces) {
    x0 = Math.min(x0, p.x);
    x1 = Math.max(x1, p.x + (p.hang ? 0 : p.w));
    low = Math.max(low, p.hang ? p.y + p.h : p.y + pieceThick(p, bankH));
    high = Math.max(high, -p.y);
  }
  return { x0, x1, low, high, hang };
}

/**
 * Where a storey laid over [x0, x1] may put its entry so it clears everything already laid there (TOWER.clear of open height):
 * going UP, the highest y its entry may have (it must lie at or above it: a smaller y); going DOWN, the lowest (at or under it).
 * `low` / `high`: how far the storey's own pieces reach under / over its entry. Nothing laid in the span: no limit (±Infinity).
 */
export function storeyLimit(flow: 'up' | 'down', x0: number, x1: number, low: number, high: number, platforms: readonly Platform[], vines: readonly Vine[]): number {
  const inX = (a: number, b: number) => b > x0 + 2 && a < x1 - 2;
  if (flow === 'up') {
    let top = Infinity;
    for (const p of platforms) if (inX(p.x, p.x + p.width)) top = Math.min(top, p.y);
    for (const v of vines) if (inX(v.x - 1, v.x + 1)) top = Math.min(top, v.topY);
    return top - TOWER.clear - low;
  }
  let foot = -Infinity;
  for (const p of platforms) if (inX(p.x, p.x + p.width)) foot = Math.max(foot, p.y + p.height);
  for (const v of vines) if (inX(v.x - 1, v.x + 1)) foot = Math.max(foot, v.bottomY);
  return foot + TOWER.clear + high;
}

// ───────────────────────────── the route measure (piece 2: along the route) ─────────────────────────────

/** a laid section's place on the route: where it is entered and left, and the route px before it (`s0`) and through it (`len`) */
export interface RouteLeg { uid: string; entry: { x: number; y: number }; exit: { x: number; y: number }; x0: number; x1: number; s0: number; len: number; /** the join before it: a turn's climb or descent, px (0: a walk on) */ join: number }
/** a stage's route: its legs in the order he meets them, its whole length from the spawn to the totem, and the part of it he WALKS
 *  (`walk`: the px across, what the time model walks; the rest he climbs or comes down, on vines the model costs one by one) */
export interface Route { flow: Flow; legs: RouteLeg[]; length: number; walk: number; spawn: { x: number; y: number }; exit: { x: number; y: number } }

/** the px of route between two places of one storey stretch: what he walks plus what he climbs or comes down (his way through a
 *  stretch runs on and up, or on and down, never back: so the two add) */
const span = (a: { x: number; y: number }, b: { x: number; y: number }): number => Math.abs(b.x - a.x) + Math.abs(b.y - a.y);

/**
 * The route of a laid stage, from its sections in order. On a RUN there are no legs to add up: the measure is x, as every rule has
 * always counted it (routeAt below returns x itself, so nothing a run's rules read moves). On a tower each leg is the px walked and
 * climbed from its entry to its exit, after the join that leads to it.
 */
export function routeOf(flow: Flow, sections: ReadonlyArray<{ uid: string; entry: { x: number; y: number }; exit: { x: number; y: number }; x0: number; x1: number }>, spawn: { x: number; y: number }, exit: { x: number; y: number }): Route {
  const legs: RouteLeg[] = [];
  let s = 0, walk = 0;
  let at = spawn;
  for (const q of sections) {
    const join = span(at, q.entry);
    s += join;
    const len = span(q.entry, q.exit);
    walk += Math.abs(q.entry.x - at.x) + Math.abs(q.exit.x - q.entry.x);
    legs.push({ uid: q.uid, entry: { ...q.entry }, exit: { ...q.exit }, x0: q.x0, x1: q.x1, s0: s, len, join: legs.length ? join : 0 });
    s += len;
    at = q.exit;
  }
  return { flow, legs, length: s + span(at, exit), walk: walk + Math.abs(exit.x - at.x), spawn: { ...spawn }, exit: { ...exit } };
}

/**
 * How far along the route a place is (px from the spawn). A run: its x from the spawn, exactly. A tower: the leg it lies in, then the
 * px walked and climbed from that leg's entry, never past the leg's end. The leg is the one whose stretch is nearest: by HEIGHT
 * first (how far the place lies over or under the heights the leg spans: a storey is a turn from the next), then by how far it lies
 * off the leg's ends in x; so the spawn, a run-on to a wall or a catch at a storey's height belongs to that storey, never to the one
 * over it that happens to share its x. A place before a leg's entry (the spawn before the first section, the ledge a turn's vine
 * stands on) is that far short of the leg's start, never short of the leg before.
 */
export function routeAt(route: Route, x: number, y: number): number {
  if (route.flow === 'right') return x - route.spawn.x;
  // (a way DOWN ends on its floor, under its last section: a place lower than the last leg is on the way from that leg's exit to the
  //  shrine (the route's own last span), measured along it, never past the exit. Before ENG-W3a every such place measured at the last
  //  leg's end, so the floor's walk to the shrine, up to 1,500 px, was never on the measure and no flag there could count)
  const last = route.legs[route.legs.length - 1];
  if (route.flow === 'down' && last && y > Math.max(last.entry.y, last.exit.y) + 1) return Math.min(route.length, last.s0 + last.len + span(last.exit, { x, y }));
  let k = -1, bestD = Infinity;
  route.legs.forEach((g, i) => {
    const lo = Math.min(g.entry.y, g.exit.y), hi = Math.max(g.entry.y, g.exit.y);
    const dy = y < lo ? lo - y : y > hi ? y - hi : 0;
    const dx = x < g.x0 ? g.x0 - x : x > g.x1 ? x - g.x1 : 0;
    const d = dy * 8 + dx;
    if (d < bestD) { k = i; bestD = d; }
  });
  if (k < 0) return 0;
  const best = route.legs[k];
  const way = best.exit.x < best.entry.x ? -1 : 1;
  const short = (best.entry.x - x) * way;
  if (short > 0) return Math.max(k ? route.legs[k - 1].s0 + route.legs[k - 1].len : 0, best.s0 - short);
  const lo = Math.min(best.entry.y, best.exit.y), hi = Math.max(best.entry.y, best.exit.y);
  const dx = Math.min(Math.abs(best.exit.x - best.entry.x), Math.abs(Math.max(best.x0, Math.min(best.x1, x)) - best.entry.x));
  const dy = Math.abs(Math.max(lo, Math.min(hi, y)) - best.entry.y);
  return best.s0 + Math.min(best.len, dx + dy);
}

/**
 * Which way the VIEW leads on this stage, for the climb camera (cameraFollow.ts travelFeet): its travel's own lead (StageMode.lead)
 * on a stage laid as a tower, -1 up, 1 down; 0 on every other stage, which keeps the framing it has. A tower's storeys are laid with
 * the next one a turn over him, and the framing is sized to that (tower.test.ts); the shipped climbs of the old generator (and the
 * way down) have rising water, lava and mist under him and their own framing rules, and are not moved here: each is looked at when it
 * is rebuilt as a tower, or by a packet of its own.
 */
export function towerLead(stage: object, mode: { lead(): { dx: number; dy: number } }, at?: { x: number; y: number }): number {
  const T = (stage as { gen2?: { tower?: { flow: Flow; legs?: LegBox[] } } }).gen2?.tower;
  if (!T) return 0;
  if (T.flow !== 'legs') return mode.lead().dy;
  // (a stage of legs, R-165.196: the column he is in leads the view its own way, up or down; on a run leg, or when the engine
  // names no place, the framing every run has)
  const leg = at && T.legs ? columnAt(T.legs, at.x, at.y) : undefined;
  return leg ? (leg.travel === 'up' ? -1 : 1) : 0;
}

/** a laid leg, as much of it as the route's readers need (legs.ts LaidLeg) */
type LegBox = { travel: 'right' | 'left' | 'up' | 'down'; y0: number; frame?: { x0: number; x1: number }; floorY?: number };
/** how far outside a column's frame he still counts as in it: its wall's thickness, and a storey over its top */
const COLUMN_KEEP = { x: 60, over: 320, under: 40 } as const;
/** the column (a leg laid up or down) the place lies in, on a stage of legs; undefined on a run leg. No allocation: the engine asks
 *  every frame */
export function columnAt(legs: readonly LegBox[], x: number, y: number): LegBox | undefined {
  for (let i = 0; i < legs.length; i++) {
    const g = legs[i];
    if (g.frame && x >= g.frame.x0 - COLUMN_KEEP.x && x <= g.frame.x1 + COLUMN_KEEP.x && y >= g.y0 - COLUMN_KEEP.over && y <= (g.floorY ?? Infinity) + COLUMN_KEEP.under) return g;
  }
  return undefined;
}

/**
 * How far through a stage of legs a place is, 0 to 1 along its route (the progress bar's answer where x and height each run both
 * ways); undefined on any other stage, whose travel mode answers as ever (stageModes.ts).
 */
export function routeRatio(stage: object, at: { x: number; y: number }): number | undefined {
  const T = (stage as { gen2?: { tower?: { flow: Flow; route?: Route } } }).gen2?.tower;
  if (!T?.route || T.flow !== 'legs') return undefined;
  return Math.max(0, Math.min(1, routeAt(T.route, at.x, at.y) / Math.max(1, T.route.length)));
}

/**
 * A stage's flags in the order he meets them: along the route where the stage has one (a gen2 tower), by x on any other stage, as
 * ever. What "every second flag" means for the hearts laid by the flags (stageGenerator.ts): in a tower x runs both ways, and a
 * sort by x picks flags from any storey.
 */
export function flagsInOrder<T extends { x: number; y: number }>(stage: object, flags: readonly T[]): T[] {
  const route = (stage as { gen2?: { tower?: { route?: Route } } }).gen2?.tower?.route;
  return [...flags].sort(route ? (a, b) => routeAt(route, a.x, a.y) - routeAt(route, b.x, b.y) : (a, b) => a.x - b.x);
}

// ───────────────────────────── the tower's verdicts ─────────────────────────────

/** the top of the first sound piece under (x, y), within `reach` px; undefined: nothing catches (also World 2's finish: an open gap's drop) */
export function catchUnder(platforms: readonly Platform[], x: number, y: number, reach: number): number | undefined {
  let best: number | undefined;
  for (const p of platforms) {
    if (p.type === 'fragile' || x < p.x || x > p.x + p.width || p.y <= y + 1 || p.y > y + reach) continue;
    if (best === undefined || p.y < best) best = p.y;
  }
  return best;
}

/** his width (engine.ts: 44 px) */
const BODY_W = 44;
/** how far past an end his middle hangs still standing (engine.ts landing, physics.ts STAND_SIDE): `fall` the least (Normal, no
 *  early-stage help: past this he can fall), `off` the most (Easy, the help's wider footing: past this he steps off on either setting) */
export const HANG = { fall: BODY_W * STAND_SIDE, off: BODY_W * (STAND_SIDE + ASSIST.landSide) };
/**
 * Where his middle comes down stepping off the end of wood at `end` toward `dir`: a body's width past it, never past the walls the
 * engine keeps his middle inside, [20, width - 20]; null when the wall's line lies within `hang` of the end (he stands at the wall,
 * hanging past it: no end). The engine stands him while his middle hangs at most HANG past an end, so an end further in from that
 * line is a slot: on the drafted 3-1 Normal 25, log #48's left end at x 34 (14 px in) read as no end (its body-width point, x 10, is
 * past the wall), and the child, jumping left against the wall, fell past it 1850 px; but a bridge run on to x 1256 (4 px in) by
 * Normal 22's shrine is no way off: read as one, it was laid as the way down and every bot stood on its end (ENG-DARK box 18).
 * `hang`: HANG.fall where a fall must be caught (the lay's open ends and its catches' landings); HANG.off where the end is to be a
 * way off on both settings (handOn, the catch guard).
 */
export function offEnd(end: number, dir: -1 | 1, width: number, hang = HANG.off): number | null {
  return dir < 0 ? (end - 20 <= hang ? null : Math.max(20, end - 24)) : width - 20 - end <= hang ? null : Math.min(width - 20, end + 24);
}

/** every walk-off fall line off a standable piece's end (an end at a wall is no end, offEnd; a neighbour he walks onto is no fall), with
 *  the piece's end, the top he steps off and the first catch under it: the descents he may be asked to come down by (verdicts.ts
 *  mustTakeVerdicts reads them; a down tower's storeys are left by these) */
export function towerDescents(platforms: readonly Platform[], floorY: number, width: number): Array<{ x: number; end: number; y0: number; y1: number; hurt?: true }> {
  const out: Array<{ x: number; end: number; y0: number; y1: number; hurt?: true }> = [];
  for (const p of platforms) {
    if (p.type !== 'solid' || p.pit === 'hurt' || p.y >= floorY - 1) continue;
    for (const [end, x] of [[p.x, offEnd(p.x, -1, width, HANG.fall)], [p.x + p.width, offEnd(p.x + p.width, 1, width, HANG.fall)]] as const) {
      if (x === null) continue;
      if (platforms.some((q) => q !== p && q.type !== 'fragile' && x >= q.x && x <= q.x + q.width && q.y <= p.y + 1 && q.y + q.height > p.y)) continue;
      const land = catchUnder(platforms, x, p.y, 100000);
      // (`hurt`, R-165.604 (b): the catch is a hurt piece and the piece he steps off does not end at its edge. Off a hollow's own lip (its
      // end is the bed's edge, the gap over it) the drop's record judges the fall; anything else coming down onto a hurt piece is refused,
      // verdicts.ts mustTakeVerdicts)
      const bed = land === undefined ? undefined : platforms.find((q) => q.pit === 'hurt' && q.y === land && x >= q.x && x <= q.x + q.width);
      if (land !== undefined) out.push({ x, end, y0: p.y, y1: land, ...(bed && Math.abs(end - bed.x) > 2 && Math.abs(end - bed.x - bed.width) > 2 ? { hurt: true as const } : {}) });
    }
  }
  return out;
}

/**
 * A RUNNING walk-off (ENG-26g; STAGE-RULES :418 "A dead end's fall is where a walk off lands"): a plain walk off a ledge's end at full
 * speed carries him on 90-200 px past the end as he falls, over wood a step straight down lands on. His path is the real engine's, flown
 * (landFlights.ts 'walk': his middle's [dx, dy] per frame from the last frame he stood, holding the way; the same path on both settings,
 * tower.test.ts), never a closed form; the tower's sides stop him at [20, width - 20] (the engine's walls, stageModes.ts bounds).
 */
const RUN = LAND_FLIGHTS.normal.walk;

/** the frame of the running walk-off whose step brings his feet down across a top `d` px under the take-off (the engine's catch: his
 *  feet cross it within CATCH_DROP; landings.ts catchFrame); past the flown depth, its last frame */
function runFrame(d: number): number {
  for (let k = 1; k < RUN.length; k++) if (RUN[k][1] > RUN[k - 1][1] && RUN[k - 1][1] <= d + CATCH_DROP.px && RUN[k][1] >= d) return k;
  return RUN.length - 1;
}

/** his middle's x on a running walk-off off the end at `end` (`side` 1 its right end, -1 its left) where his feet come down onto a top
 *  `d` px under the take-off (past the flown depth: on down at his run and the fall cap), kept inside the tower's sides */
export function runX(end: number, side: 1 | -1, d: number, width: number): number {
  const k = runFrame(d), last = RUN[RUN.length - 1];
  const dx = k < RUN.length - 1 || d <= last[1] ? RUN[k][0] : last[0] + ((d - last[1]) * PHYS.maxRun) / PHYS.maxFall;
  return Math.max(20, Math.min(width - 20, end + side * dx));
}

/**
 * Where a running walk-off off one end of `p` (`side` 1 its right end, -1 its left) first lands, flown frame by frame as the engine
 * catches him (landings.ts events): on the first top his feet come down across within CATCH_DROP with his middle within LAND_SIDE of its
 * ends (a 'fragile' piece never: it gives way). A river's water (wheelLay.ts waterFloors) takes him by his middle, strictly inside its
 * ends (river.ts riverAt). A mushroom's cap is no landing: it bounces him on, along the flown bounce off a cap at a run (landFlights.ts
 * 'bounce', holding the way), and where that comes down is judged. A solid piece WALL_H or taller met from the side stops his way at its
 * face: hoisted onto it when his feet are within MANTLE of its top; else he comes down along the face, and once his head is under its
 * underside he is free of it, his way still held, so he goes on. How far on is the engine's air drive, unflown here: so both are flown,
 * straight down the face and on again at a run, and the deeper landing is the one judged. Undefined: nothing catches him (out of the
 * tower, or more bounces than BOUNCES).
 */
export function walkOff(platforms: readonly Platform[], p: Platform, side: 1 | -1, width: number): { x: number; y: number } | undefined {
  const end = side > 0 ? p.x + p.width : p.x;
  const a = fly(platforms, p, RUN, end, p.y, side, width, false, 0);
  if (!a.stopped) return a.land;
  const b = fly(platforms, p, RUN, end, p.y, side, width, true, 0);
  return !a.land || !b.land ? undefined : a.land.y >= b.land.y ? a.land : b.land;
}

/** the flown bounce off a cap at a run, holding the way (the same on both settings, tower.test.ts) */
const BOUNCE = LAND_FLIGHTS.normal.bounce;
/** the most caps one walk-off is flown over before it is called no landing */
const BOUNCES = 3;

/** a flown path's least and most way along (dx) and depth (dy), px: the box fly reads its pieces from (each path once) */
const SPANS = new WeakMap<FlightPath, { dx0: number; dx1: number; dy0: number; dy1: number }>();
function spanOf(path: FlightPath): { dx0: number; dx1: number; dy0: number; dy1: number } {
  let s = SPANS.get(path);
  if (!s) {
    s = { dx0: Infinity, dx1: -Infinity, dy0: Infinity, dy1: -Infinity };
    for (const [dx, dy] of path) { s.dx0 = Math.min(s.dx0, dx); s.dx1 = Math.max(s.dx1, dx); s.dy0 = Math.min(s.dy0, dy); s.dy1 = Math.max(s.dy1, dy); }
    SPANS.set(path, s);
  }
  return s;
}

/** one flight of walkOff: `path` from (ox, oy), his middle and feet; `resume`, whether he goes on at a run once he is under a wall that
 *  stopped him; `stopped`: a wall did, on this flight or a bounce after it */
function fly(platforms: readonly Platform[], self: Platform | undefined, path: FlightPath, ox: number, oy: number, side: 1 | -1, width: number, resume: boolean, hops: number): { land?: { x: number; y: number }; stopped: boolean } {
  /** how far a wall has held him back along his way, px */
  let back = 0;
  let wall: Platform | undefined, stopped = false;
  const clampX = (x: number) => Math.max(20, Math.min(width - 20, x));
  const xAt = (k: number) => clampX(ox + side * (path[k][0] - back));
  // (ENG-26h, load speed: only the pieces the flight's box can meet are flown against; the same landings and walls as every piece. A
  // wall only holds him back (back >= 0), and a stop sets him at most 2 px behind the frame before it, so his middle stays inside the
  // path's way out, less 2 px a frame; a landing or a face is met within its reach of him, a top between his depths)
  const s = spanOf(path), slack = 2 * path.length + Math.max(LAND_SIDE.px, CAP_SIDE.px, WALL_HALF.px) + 4;
  const xa = clampX(ox + side * s.dx0), xb = clampX(ox + side * s.dx1);
  const xlo = Math.min(xa, xb) - slack, xhi = Math.max(xa, xb) + slack, ylo = oy + s.dy0 - BODY_H - CATCH_DROP.px - 1, yhi = oy + s.dy1 + 1;
  const near = platforms.filter((q) => q !== self && q.type !== 'fragile' && !q.broken && q.x <= xhi && q.x + q.width >= xlo && q.y <= yhi && q.y + q.height >= ylo);
  for (let k = 1; k < path.length; k++) {
    const d0 = path[k - 1][1], d1 = path[k][1], x0 = xAt(k - 1);
    // (held at a wall's face: while it is beside him, or for good when he is flown straight down it)
    if (wall && (!resume || d1 - BODY_H < wall.y - oy + wall.height)) back += path[k][0] - path[k - 1][0];
    else wall = undefined;
    const x = xAt(k);
    let land: Platform | undefined, stop: Platform | undefined;
    for (const q of near) {
      const top = q.y - oy;
      if (!wall && q.type === 'solid' && q.height >= WALL_H && d1 > top && d1 - BODY_H < top + q.height) {
        const face = side > 0 ? q.x : q.x + q.width;
        if (side > 0 ? x0 + WALL_HALF.px <= face + 2 && x + WALL_HALF.px > face : x0 - WALL_HALF.px >= face - 2 && x - WALL_HALF.px < face) {
          if (!stop || q.y < stop.y) stop = q;
          continue;
        }
      }
      if (d1 <= d0 || d0 > top + CATCH_DROP.px || d1 < top) continue;
      const reach = isWaterFloor(q) ? 0 : q.type === 'bouncy' ? CAP_SIDE.px : LAND_SIDE.px;
      if (x + reach > q.x && x - reach < q.x + q.width && (!land || q.y < land.y)) land = q;
    }
    if (land?.type === 'bouncy') {
      if (hops >= BOUNCES) return { stopped };
      const b = fly(platforms, undefined, BOUNCE, x, land.y, side, width, resume, hops + 1);
      return { land: b.land, stopped: stopped || b.stopped };
    }
    if (land) return { land: { x, y: land.y }, stopped };
    if (stop) {
      if (d1 - (stop.y - oy) <= MANTLE.px) return { land: { x, y: stop.y }, stopped };
      // (his middle held half his body off the face from this frame on)
      const fx = side > 0 ? stop.x - WALL_HALF.px : stop.x + stop.width + WALL_HALF.px;
      back = path[k][0] - side * (fx - ox);
      wall = stop;
      stopped = true;
    }
  }
  // (past the flown depth: the first wood under where it ends)
  const k = path.length - 1, y = catchUnder(platforms.filter((q) => q !== self && !q.broken), xAt(k), oy + path[k][1], 100000);
  return { land: y === undefined ? undefined : { x: xAt(k), y }, stopped };
}

/** an open end: the piece, where a step off it comes down (`x`, a body's width out), how far it falls; `run`: the step is caught, but a
 *  RUNNING walk-off off that end (walkOff, the end's x and way) falls `drop` */
export interface OpenEnd { p: Platform; x: number; drop: number; run?: { end: number; side: 1 | -1 } }

/** where stepping off either end of a standable piece, or running off it (walkOff), falls further than `most` px (or out of the tower):
 *  the open ends a catch is owed. An end at a wall is no end (offEnd) */
export function openEnds(platforms: readonly Platform[], floorY: number, most: number, width: number): OpenEnd[] {
  const out: OpenEnd[] = [];
  for (const p of platforms) {
    if (p.type !== 'solid' || p.y >= floorY - 1) continue;
    for (const side of [-1, 1] as const) {
      const end = side < 0 ? p.x : p.x + p.width;
      const x = offEnd(end, side, width, HANG.fall);
      if (x === null) continue;
      // (a neighbour at the same height, or one he walks onto: no fall there)
      if (platforms.some((q) => q !== p && q.type !== 'fragile' && x >= q.x && x <= q.x + q.width && q.y <= p.y + 1 && q.y + q.height > p.y)) continue;
      const land = catchUnder(platforms, x, p.y, 100000);
      const drop = land === undefined ? Infinity : land - p.y;
      if (drop > most) { out.push({ p, x, drop }); continue; }
      // (the step is caught: and the run off it, past that wood?)
      const run = walkOff(platforms, p, side, width);
      const rd = run ? run.y - p.y : Infinity;
      if (rd > most) out.push({ p, x, drop: rd, run: { end, side } });
    }
  }
  return out;
}

/** the pieces the last towerCatches refused, each by name, for lying over other wood at their height (fit, ENG-CATCH-g) */
export const overlapRefused: string[] = [];
/** the trims the last towerCatches left flush with wood it could not merge into (another kind, or another top), each by name: the seam
 *  stays there (ENG-CATCH-m, R-165.573) */
export const trimSeams: string[] = [];
/** a catch bough as the tower returns it. `into`: the ids of the stage's own pieces it takes the place of, all wholly inside it (the pipeline
 *  grows the first to the catch and takes the rest out): a trim's remnant flush with a piece of the same kind at its height is MERGED into
 *  it, one piece, never two flush ones (ENG-CATCH-m) */
export interface Catch { x: number; y: number; w: number; level: number; into?: number[] }
/**
 * The catch boughs a tower's open ends are owed (each `[x, y, w]`, a plain bough): under every end whose fall is past the tower's
 * limit (going up TOWER.fall; going down TOWER.see, where the bough is the landing he can see). In this order:
 *   1. An end near a side of the tower runs on into the wall at its own height: no slot is left between a storey and the wall.
 *   2. A BRIDGE where the storey under it has wood in reach (a body's height down or more, within the limit): that wood run on,
 *      at its own height, out under the open end, so a miss costs one storey and he walks back onto the way. Next to a vine's top
 *      it starts a hop past the vine, never over it.
 *   3. Going up, the piece itself RUN ON to the nearer wall at its own height (no fall is left at that end).
 *   4. else a bough of its own under the end, lowered (never past the limit) until it is laid fairly.
 * Laid fairly (going up): `level` says which storey a piece is of (how many turns were laid before it). No bough lets a jump climb
 * a storey: none that wood of a lower storey could jump onto (LEAP, read generously) while a jump from it reaches wood of a higher
 * one. And none lies across other wood with less than his body between them (HEAD), nor over a jump its storey was laid with.
 * Laid until no open end is left, or a pass adds none (towerFalls then names what is left, and the roll is refused).
 */
export function towerCatches(flow: 'up' | 'down', platforms: readonly Platform[], vines: readonly Vine[], floorY: number, width: number, gaps: ReadonlyArray<{ x0: number; x1: number; y: number }> = [], level: (p: Platform) => number = () => 0, sealed: (p: Platform) => boolean = () => false,
  /** boxes no bough may lie in (a water wheel's sweep and its rider over it, ENG-26: a bough there knocks him out of his bucket) */
  keepOut: ReadonlyArray<{ x0: number; x1: number; y0: number; y1: number }> = [],
  /** going down, the column's turn vines by id and the storeys each joins (pipeline.ts turns): the catch each hands on (downInvariant) */
  turns: ReadonlyArray<{ id: number; from: number; to: number }> = []): Catch[] {
  overlapRefused.length = 0;
  trimSeams.length = 0;
  // (and none roofs a hurt bed: its column is the hazard the design lays, R-165.670 (bedColumns))
  const beds = bedColumns(platforms, gaps);
  if (beds.length) keepOut = [...keepOut, ...beds];
  const first = layCatches(false, flow, platforms, vines, floorY, width, gaps, level, sealed, keepOut, turns);
  // (and no catch END drops him into a hurt bed: its fall line lands on a bank, BED_MARGIN clear, or the roll is refused by name,
  //  R-165.670 part 2 (mendBedEnds); a lay with no such end is returned as it is)
  // (going up there is no guarantee to pass in yet: the up tower's open ends are judged by towerFalls after the lay, NAMED, ENG-LINE31-n)
  // (and no run end in the wrong-OPEN band: a way off on every setting and help level, or the roll is refused by name, R-165.684)
  if (flow !== 'down') return mendBandEnds(platforms, mendBedEnds(platforms, first, gaps, width, keepOut), width, keepOut, gaps);
  // (going down, a lay that leaves a blind drop is laid once more with every bridge reaching under the fall line it is laid for; a lay
  //  with none left is never touched. Next to a vine's top a bridge starts a hop past the vine (rule 2), and where the end's fall line
  //  lies in that hop the bridge caught nothing: the drafted 3-1's storey hole x 554-654 at y 7377, under a bounce brick's cap shelf
  //  (its far end x 650, the fall line 626), was bridged 654-716 on every pass and the walk off the shelf fell 481 px past the storey
  //  (Easy 2; Easy 4 the same, 477 px), ENG-CATCH-b. Kept only if it leaves fewer misses of the down tower's invariant, ENG-CATCH-c)
  const left = (cs: readonly Catch[]) => downInvariant([...withoutMerged(platforms, cs), ...cs.map((c, k) => ({ id: -1 - k, x: c.x, y: c.y, width: c.w, height: 24, type: 'solid' }) as Platform)], vines, turns, floorY, width);
  const before = left(first);
  const ended = (lay: Catch[]) => {
    // (every slide or trim is tried against THE GUARANTEE before it is taken: a remedy never trades one fault for another, ENG-LINE31-n)
    const bed = mendBedEnds(platforms, lay, gaps, width, keepOut, (cs) => left(cs)[0]?.line);
    // (then every run end out of the wrong-OPEN band, against the same guarantee, R-165.684 (mendBandEnds))
    const ends = mendBandEnds(platforms, bed, width, keepOut, gaps, (cs) => left(cs)[0]?.line);
    // (a mended end keeps the guarantee: a slide or trim that opens a miss refuses the roll by name)
    if (ends.some((c, k) => c !== lay[k])) {
      const now = left(ends);
      if (now.length) throw new TowerRefusal(`catch end over a hurt bed: its mend leaves ${now[0].line}`);
    }
    return ends;
  };
  if (!before.length) return ended(first);
  const again = layCatches(true, flow, platforms, vines, floorY, width, gaps, level, sealed, keepOut, turns);
  const after = left(again);
  const better = after.length < before.length;
  const lay = better ? again : first, misses = better ? after : before;
  // THE GUARANTEE (ENG-CATCH-e, R-165.534): a down tower never returns a lay with a miss. A miss the mend's bounded tries left is the
  // roll's to answer, not the stage's to ship: the roll is refused by name (TowerRefusal), and the seed search rolls again (pipeline.ts
  // buildRolledOn). On the narrowed kit de6feebff, a catch against the wall whose far end saw nothing under it was returned and the
  // stage verdict named it after the build (Easy 11, 19; Normal 33): the mend's fourth shape-by-shape box, ENG-CATCH-e
  if (misses.length) throw new TowerRefusal(misses[0].line);
  return ended(lay);
}

/** a hurt bed's column (R-165.670, the lead's ruling (ii), 12-02): the bed's x, from the higher lip of the gap it lies under down to the
 *  bed's top. The hollow is the hazard the design lays: no catch rule may roof it (towerCatches adds these to its keepOut). On 3-1 seed 1
 *  Normal (the thorn toy) rule 2's bridge off the far lip ran 760-912 @1121 across the whole hollow (bed 760-846 @1275, lips @927 and
 *  @1121): the thorns were roofed and the drop read 'floor 1121'. A hurt piece with no gap over it (a hurt shelf off the route) has none */
export function bedColumns(platforms: readonly Platform[], gaps: ReadonlyArray<{ x0: number; x1: number; y: number }>): Array<{ x0: number; x1: number; y0: number; y1: number }> {
  const out: Array<{ x0: number; x1: number; y0: number; y1: number }> = [];
  for (const h of platforms) {
    if (h.pit !== 'hurt') continue;
    let top: number | undefined;
    for (const g of gaps) if (g.x0 <= h.x + 2 && g.x1 >= h.x + h.width - 2 && g.y < h.y && (top === undefined || g.y > top)) top = g.y;
    if (top !== undefined) out.push({ x0: h.x, x1: h.x + h.width, y0: top, y1: h.y });
  }
  return out;
}

/** how far past a hurt bed's edge, onto the bank beside it, a catch end's fall line must land: half his body (R-165.670 part 2) */
export const BED_MARGIN = BODY_W / 2;

/** the hurt bed a catch's end at `side` drops him into (its fall line in the bed, or on the bank within BED_MARGIN of its edge, with nothing
 *  between him and the lips), else undefined. `built`: the stage's pieces with the lay's catches in it (`self`, this catch's piece) */
function bedUnder(built: readonly Platform[], self: Platform, side: -1 | 1, gaps: ReadonlyArray<{ x0: number; x1: number; y: number }>, width: number): { h: Platform; f: number } | undefined {
  const end = side < 0 ? self.x : self.x + self.width;
  const f = offEnd(end, side, width, HANG.fall);
  if (f === null) return undefined;
  // (a neighbour at its height he walks onto: no fall there, towerDescents)
  if (built.some((q) => q !== self && q.type !== 'fragile' && f >= q.x && f <= q.x + q.width && q.y <= self.y + 1 && q.y + q.height > self.y)) return undefined;
  const land = catchUnder(built, f, self.y, 100000);
  for (const h of built) {
    if (h.pit !== 'hurt' || h.y <= self.y + 1 || f <= h.x - BED_MARGIN || f >= h.x + h.width + BED_MARGIN) continue;
    let top = h.y;
    for (const g of gaps) if (g.x0 <= h.x + 2 && g.x1 >= h.x + h.width - 2 && g.y < h.y && g.y > self.y && (top === h.y || g.y > top)) top = g.y;
    // (wood between his fall and the lips catches him first: no bed under this end)
    if (land === undefined || land >= top - 1) return { h, f };
  }
  return undefined;
}

/** the pieces of a lay as the built stage holds them: the stage's own (less those merged into a catch) and each catch as a bough */
const asBuilt = (platforms: readonly Platform[], cs: readonly Catch[]) => {
  const mine = cs.map((c, k) => ({ id: -1 - k, x: c.x, y: c.y, width: c.w, height: 24, type: 'solid' }) as Platform);
  return { mine, built: [...withoutMerged(platforms, cs), ...mine] };
};

/** every catch end of a lay whose fall line lands in a hurt bed (or within BED_MARGIN of it on its bank): R-165.670 part 2, the RULE */
export function bedEndMisses(platforms: readonly Platform[], cs: readonly Catch[], gaps: ReadonlyArray<{ x0: number; x1: number; y: number }>, width: number): Array<{ k: number; side: -1 | 1; line: string }> {
  const { mine, built } = asBuilt(platforms, cs);
  const out: Array<{ k: number; side: -1 | 1; line: string }> = [];
  mine.forEach((self, k) => {
    for (const side of [-1, 1] as const) {
      const u = bedUnder(built, self, side, gaps, width);
      if (u) out.push({ k, side, line: `the catch ${Math.round(self.x)}-${Math.round(self.x + self.width)} @${Math.round(self.y)}: its ${side < 0 ? 'left' : 'right'} end's fall line at x ${Math.round(u.f)} off y ${Math.round(self.y)} lands in the hurt bed at x ${u.h.x}..${u.h.x + u.h.width} @${u.h.y} (or within ${BED_MARGIN} px of it)` });
    }
  });
  return out;
}

/**
 * R-165.670 part 2 (the lead's ruling 12-02: (b) the RULE, (a) the first remedy): no catch end's fall line lands in a hurt bed, with
 * BED_MARGIN past the bank's edge. A laid end that breaks it is SLID first (carried on, its fall line onto the bank he walks toward: a
 * left end the left bank, a right end the right), else TRIMMED back onto the bank behind him, its far end kept (the lead's remedy order,
 * 12-02, ENG-LINE31-n: on the kit lane's 3-1 list the nearer-bank remedy trimmed as often as it slid, and a trimmed end's RUNNING walk-off
 * flew past the near bank, 7 builds refused on 6 listed seeds). `kept`: the flow's guarantee (going down, the down tower's invariant: the
 * first miss's line, or undefined), and a candidate, slide or trim, is taken only when the trial lay passes it: a remedy never trades
 * one fault for another. A remedy must keep the catch MEND.trim wide, every piece merged
 * into it wholly inside, off other wood at its height and out of every keep-out box, and leave neither end over a bed. If no end can, the
 * roll is refused BY NAME (TowerRefusal), never dropped silently. HEAD ROOM, either flow (R-165.677): no remedy lays wood across wood with
 * less than his body between them (headRoomClashes); the UP flow's guarantee (R-165.673) is still the flow's own, open: this bar is the mend's. 3-1 seed 1 Normal (kit lane): catch 91 606-709 @2544, fall line 582, 1 px
 * past bank 17 (359-581 @2668) into the bed 581-677 @2832. A lay with no such end is returned unchanged (the same objects)
 */
export function mendBedEnds(platforms: readonly Platform[], cs: readonly Catch[], gaps: ReadonlyArray<{ x0: number; x1: number; y: number }>, width: number,
  keepOut: ReadonlyArray<{ x0: number; x1: number; y0: number; y1: number }>, kept: (lay: readonly Catch[]) => string | undefined = () => undefined): Catch[] {
  let lay = [...cs];
  for (let pass = 0; pass < 2 * cs.length + 2; pass++) {
    const misses = bedEndMisses(platforms, lay, gaps, width);
    if (!misses.length) return lay;
    const { k, side, line } = misses[0];
    const { mine, built } = asBuilt(platforms, lay);
    const self = mine[k], c = lay[k];
    const u = bedUnder(built, self, side, gaps, width)!;
    // (the bank he walks toward first: a slide; then the bank behind him: a trim)
    const near = u.h.x - BED_MARGIN - 1, far = u.h.x + u.h.width + BED_MARGIN + 1;
    const banks = side < 0 ? [near, far] : [far, near];
    let mended: Catch | undefined;
    const why: string[] = [];
    for (const target of banks) {
      const shift = Math.round(target - u.f);
      const x = side < 0 ? c.x + shift : c.x, w = side < 0 ? c.w - shift : c.w + shift;
      if (w < MEND.trim || x < 0 || x + w > width) continue;
      if ((c.into ?? []).some((id) => platforms.some((q) => q.id === id && (q.x < x - 1 || q.x + q.width > x + w + 1)))) continue;
      const merged = new Set(lay.flatMap((d) => d.into ?? []));
      if (built.some((q) => q !== self && !merged.has(q.id) && q.type === 'solid' && Math.abs(q.y - c.y) <= 1 && q.x < x + w - 1 && q.x + q.width > x + 1)) continue;
      if (keepOut.some((b) => b.x0 < x + w && b.x1 > x && b.y0 < c.y + 24 && b.y1 > c.y)) continue;
      const next: Catch = { ...c, x, w };
      const trial = lay.map((d, j) => (j === k ? next : d));
      if (bedEndMisses(platforms, trial, gaps, width).some((m) => m.k === k)) continue;
      // (and no remedy lays wood across wood with less than his body between them (HEAD), either flow: on 3-1 seed 4 Normal a slide
      //  carried a catch 128 px on (717 -> 589 @2407) under a section's branch 17 px over it (597-682 @2390); every one of the 9 low
      //  ceilings on the kit's 200 listed rolls was such a slide, R-165.677. A clash the catch already had as laid is not the mend's)
      const had = new Set(headRoomClashes(built, self).map(woodKey));
      const tb = asBuilt(platforms, trial);
      const low = headRoomClashes(tb.built, tb.mine[k]).find((q) => !had.has(woodKey(q)));
      if (low) { why.push(`the ${(target < u.f) === (side < 0) ? 'slide' : 'trim'} to x ${Math.round(x)}-${Math.round(x + w)} lies ${Math.round(Math.abs(low.y - c.y))} px from the wood at x ${Math.round(low.x)}-${Math.round(low.x + low.width)} @${Math.round(low.y)} (his body needs ${HEAD})`); continue; }
      const fault = kept(trial);
      if (fault !== undefined) { why.push(`the ${(target < u.f) === (side < 0) ? 'slide' : 'trim'} to x ${Math.round(x)}-${Math.round(x + w)} leaves ${fault}`); continue; }
      mended = next;
      break;
    }
    if (!mended) throw new TowerRefusal(`catch end over a hurt bed: ${line}: no slide or trim lands it on a bank${why.length ? ` (${why.join('; ')})` : ''}`);
    lay = lay.map((d, j) => (j === k ? mended! : d));
  }
  const left = bedEndMisses(platforms, lay, gaps, width);
  if (left.length) throw new TowerRefusal(`catch end over a hurt bed: ${left[0].line}: the mend did not settle`);
  return lay;
}

/**
 * THE WRONG-OPEN BAND (R-165.684, ENG-WALL31-b; the lead's plan B and margin, 12-03). walledEnd reads the FEWEST walls (HANG.fall), but
 * the engine holds him further out on Easy, with the early help, and on Normal for five stages after a switch from Easy (engine.ts
 * assistNow, difficulty.ts easeInShare): 3-1 layout 96 Normal, a 90 px block 33 px off, drops a fresh Normal player and holds one just
 * off Easy. And wood 23-28 px past an end 9-12 px up catches his feet in his first falling frames on any setting (layouts 11, 49 Normal).
 * No reading of such an end is right for every player, so the lay keeps every end OUT of the band: open on every setting and help level
 * (no wall face within WALL_HALF + HANG.off, no step-on wood within its step reach BY RISE, each plus one 30 fps frame of his top run
 * speed) or walled on every one (walledEnd at HANG.fall).
 * THE STEP REACH BY RISE (R-165.684, ENG-WALL31-d measured it by realPlay, ENG-WALL31-e put it here; the lead's ruling 12-03): held at top
 * run off the end with the help full on (Easy; Normal right after Easy), he is caught onto wood whose top `rise` px over his feet his
 * falling feet still reach within the landing catch (engine.ts onFloor: CATCH_DROP + ASSIST.catchDrop with the help; his middle within
 * HANG.off of its end), on any of his first falling frames: `land(rise)` = 2 HANG.off + one frame's run for each falling frame k >= 1 whose
 * START drop, gravDown dt^2 k(k-1)/2, is within that catch; none at all when no frame is (the wood is then over his reach: no cause). A
 * block (a solid WALL_H or taller) catches him by its lip instead (engine.ts solid ground blocks: hoisted while his feet AFTER the frame's
 * move, gravDown dt^2 k(k+1)/2, are within MANTLE of its top; its face stops the landing reach first): `lip(rise)` = HANG.off + WALL_HALF
 * + one frame's run per such frame, for a rise within MANTLE. Every flown farthest gap lies within 1 px under these (ENG-WALL31-d REPORT
 * (2)). `step(rise, block)` is that reach plus one frame (the margin), 0 when the wood cannot catch him; a block's edge is the larger of
 * it and `wall`.
 */
export const BAND = (() => {
  const dt = SIM_DTS[0], frame = PHYS.maxRun * dt, g = PHYS.gravDown * dt * dt;
  // (the falling frames k >= 1 whose drop `drop(k)` is within `room`)
  const frames = (room: number, drop: (k: number) => number): number => {
    let k = 0;
    while (drop(k + 1) <= room) k++;
    return k;
  };
  const land = (rise: number): number => {
    const k = frames(CATCH_DROP.px + ASSIST.catchDrop - rise, (j) => (g * j * (j - 1)) / 2);
    return k > 0 ? 2 * HANG.off + frame * k : 0;
  };
  const lip = (rise: number): number => (rise <= MANTLE.px ? HANG.off + WALL_HALF.px + frame * frames(MANTLE.px - rise, (j) => (g * j * (j + 1)) / 2) : 0);
  const wall = WALL_HALF.px + HANG.off + frame;
  const step = (rise: number, block = false): number => {
    const r = block ? lip(rise) : land(rise);
    return r > 0 ? r + frame : 0;
  };
  return { frame, wall, step, land, lip } as const;
})();

/** the wood that puts the end at `end` (a run's end, `dir` its way out, his feet at `y`) in the wrong-OPEN band (empty: none). `self`: the
 *  run itself, never its own cause */
export function bandCauses(platforms: readonly Platform[], end: number, dir: -1 | 1, y: number, self?: Platform): Platform[] {
  if (walledEnd(platforms, end, dir, y)) return [];
  const past = (q: { x: number; width: number }, reach: number) => (dir < 0 ? q.x < end && q.x + q.width > end - reach : q.x < end + reach && q.x + q.width > end);
  // (an edge of 0: the wood cannot catch him from this end at all, even lying over it)
  return platforms.filter((q) => { const r = q !== self && !q.broken && q.y < y - SLOT.step ? bandEdge(q, y) : 0; return r > 0 && past(q, r); });
}

/** how far past a run end (his feet at `y`) the wood `q` keeps the end in the wrong-OPEN band (0: it cannot): a wall face's BAND.wall, a
 *  block's lip by rise (the larger), other step-on wood its landing reach by rise (BAND.step) */
export function bandEdge(q: Pick<Platform, 'y' | 'type'> & { height?: number }, y: number): number {
  const rise = y - q.y, block = q.type === 'solid' && (q.height ?? 24) >= WALL_H;
  if (block) return q.y + (q.height ?? 24) > y + WALL_SINK - BODY_H ? Math.max(BAND.wall, BAND.step(rise, true)) : BAND.step(rise, true);
  return q.type !== 'fragile' && q.type !== 'bouncy' ? BAND.step(rise) : 0;
}

/** every end in a lay's built wood that sits in the wrong-OPEN band because of a catch bough (its own end, or the bough as the wood past
 *  another run's end): `k` the catch, `own` whether the end is the catch's, `line` by name. A band end of a section's wood alone is the
 *  section's design, not the lay's: not listed */
export function bandEndMisses(platforms: readonly Platform[], cs: readonly Catch[], width: number): Array<{ k: number; own: boolean; side: -1 | 1; end: number; y: number; cause: Platform; line: string }> {
  const { mine, built } = asBuilt(platforms, cs);
  const R = Math.round;
  const out: Array<{ k: number; own: boolean; side: -1 | 1; end: number; y: number; cause: Platform; line: string }> = [];
  const solid = built.filter((p) => p.type === 'solid');
  for (const p of solid) for (const side of [-1, 1] as const) {
    const end = side < 0 ? p.x : p.x + p.width;
    if (end <= 0 || end >= width) continue;
    // (a run's end only: level wood carrying on past it is no end)
    if (solid.some((q) => q !== p && Math.abs(q.y - p.y) <= 1 && (side < 0 ? q.x < end && q.x + q.width >= end - 2 : q.x <= end + 2 && q.x + q.width > end))) continue;
    const kp = mine.indexOf(p);
    for (const c of bandCauses(built, end, side, p.y, p)) {
      const kc = mine.indexOf(c);
      const k = kp >= 0 ? kp : kc;
      if (k < 0) continue;
      const gap = side < 0 ? end - (c.x + c.width) : c.x - end;
      out.push({ k, own: kp >= 0, side, end, y: p.y, cause: c, line: `tower: a run end in the wrong-OPEN band: the end x ${R(end)} @${R(p.y)} (${side < 0 ? 'left' : 'right'}) has the wood at x ${R(c.x)}-${R(c.x + c.width)} @${R(c.y)} (${R(c.height ?? 24)} px) ${R(gap)} px off it: held on one setting or help level, a way off on another` });
      break;
    }
  }
  return out;
}

/**
 * The lay's catch boughs mended out of the wrong-OPEN band (R-165.684): each miss's bough is TRIMMED (its own end in, or its near end
 * away from the run it lies past) until the cause is BAND clear, then SLID the same way if a trim is too short; a remedy is taken only if
 * the bough keeps MEND.trim px, stays in the tower, keeps its merged pieces, lies over no level wood, keeps out of every keep-out box,
 * opens no hurt-bed end, no low ceiling (HEAD) and no fault of `kept`. If none is, the roll is refused BY NAME. A lay with no band end is
 * returned unchanged (the same objects)
 */
export function mendBandEnds(platforms: readonly Platform[], cs: readonly Catch[], width: number, keepOut: ReadonlyArray<{ x0: number; x1: number; y0: number; y1: number }>,
  gaps: ReadonlyArray<{ x0: number; x1: number; y: number }> = [], kept: (lay: readonly Catch[]) => string | undefined = () => undefined): Catch[] {
  let lay = [...cs];
  for (let pass = 0; pass < 2 * cs.length + 2; pass++) {
    const misses = bandEndMisses(platforms, lay, width);
    if (!misses.length) return lay;
    const m = misses[0], c = lay[m.k];
    const cause = m.cause;
    // (how far the bough's end must move, away from the end or the cause: to the band's edge, rounded up)
    let need: number, moveLeft: boolean;
    if (m.own) {
      const gap = m.side < 0 ? m.end - (cause.x + cause.width) : cause.x - m.end;
      need = Math.ceil(bandEdge(cause, m.y) - gap);
      moveLeft = m.side > 0; // (its right end comes in: the end moves left)
    } else {
      const gap = m.side < 0 ? m.end - (c.x + c.w) : c.x - m.end;
      need = Math.ceil(bandEdge(cause, m.y) - gap);
      moveLeft = m.side < 0; // (the bough lies left of a left end: its right end goes further left)
    }
    const { mine, built } = asBuilt(platforms, lay);
    const self = mine[m.k];
    const had = new Set(headRoomClashes(built, self).map(woodKey));
    const merged = new Set(lay.flatMap((d) => d.into ?? []));
    const why: string[] = [];
    let mended: Catch | undefined;
    // (the trim first: only the end that faces the band moves; then the slide: the whole bough moves)
    const near = m.own ? (m.side < 0 ? 'left' : 'right') : (m.side < 0 ? 'right' : 'left');
    for (const kind of ['trim', 'slide'] as const) {
      const d = moveLeft ? -need : need;
      const x = kind === 'slide' || near === 'left' ? c.x + d : c.x, w = kind === 'slide' ? c.w : c.w - need;
      if (w < MEND.trim || x < 0 || x + w > width) { why.push(`the ${kind} leaves ${Math.round(w)} px or leaves the tower`); continue; }
      if ((c.into ?? []).some((id) => platforms.some((q) => q.id === id && (q.x < x - 1 || q.x + q.width > x + w + 1)))) { why.push(`the ${kind} uncovers a merged piece`); continue; }
      if (built.some((q) => q !== self && !merged.has(q.id) && q.type === 'solid' && Math.abs(q.y - c.y) <= 1 && q.x < x + w - 1 && q.x + q.width > x + 1)) { why.push(`the ${kind} lies over level wood`); continue; }
      if (keepOut.some((b) => b.x0 < x + w && b.x1 > x && b.y0 < c.y + 24 && b.y1 > c.y)) { why.push(`the ${kind} enters a keep-out box`); continue; }
      const next: Catch = { ...c, x, w };
      const trial = lay.map((e, j) => (j === m.k ? next : e));
      if (bandEndMisses(platforms, trial, width).some((n) => n.k === m.k)) { why.push(`the ${kind} to x ${Math.round(x)}-${Math.round(x + w)} is still in the band`); continue; }
      if (bedEndMisses(platforms, trial, gaps, width).some((n) => n.k === m.k)) { why.push(`the ${kind} drops an end into a hurt bed`); continue; }
      const tb = asBuilt(platforms, trial);
      const low = headRoomClashes(tb.built, tb.mine[m.k]).find((q) => !had.has(woodKey(q)));
      if (low) { why.push(`the ${kind} lies ${Math.round(Math.abs(low.y - c.y))} px from the wood at x ${Math.round(low.x)}-${Math.round(low.x + low.width)} @${Math.round(low.y)}`); continue; }
      const fault = kept(trial);
      if (fault !== undefined) { why.push(`the ${kind} leaves ${fault}`); continue; }
      mended = next;
      break;
    }
    if (!mended) throw new TowerRefusal(`${m.line}: no trim or slide clears it (${why.join('; ')})`);
    lay = lay.map((e, j) => (j === m.k ? mended! : e));
  }
  const left = bandEndMisses(platforms, lay, width);
  if (left.length) throw new TowerRefusal(`${left[0].line}: the mend did not settle`);
  return lay;
}

/** HEAD ROOM (R-165.677): the wood across `self` (more than HEAD_ACROSS px of it) with less than his body between them, over it or under it
 *  (1 < dy < HEAD): he could not stand on the lower piece under the upper one. Crumbling wood and blocks are not counted, and World 3's cap
 *  on its own shelf (a bounce HEAD_CAP.w wide HEAD_CAP.up over wood that holds its whole width) is stood on, never walked under: the
 *  bar of w3.test.ts headRoomHits, kept by the engine's own lay */
export const HEAD_ACROSS = 30;
const HEAD_CAP = { w: 70, up: 30 } as const;
export function headRoomClashes(built: readonly Platform[], self: Pick<Platform, 'x' | 'y' | 'width'>): Platform[] {
  const capOn = (cap: Platform, shelf: Pick<Platform, 'x' | 'y' | 'width'>) => cap.type === 'bouncy' && Math.round(cap.width) === HEAD_CAP.w && Math.abs(shelf.y - (cap.y + HEAD_CAP.up)) <= 1 && shelf.x <= cap.x && shelf.x + shelf.width >= cap.x + cap.width;
  return built.filter((q) => q !== self && q.type !== 'fragile' && (q.type as string) !== 'block' && !capOn(q, self)
    && Math.min(q.x + q.width, self.x + self.width) - Math.max(q.x, self.x) > HEAD_ACROSS && Math.abs(q.y - self.y) > 1 && Math.abs(q.y - self.y) < HEAD);
}
const woodKey = (q: Pick<Platform, 'x' | 'y' | 'width'>) => `${Math.round(q.x)},${Math.round(q.y)},${Math.round(q.width)}`;

/** the name a down tower's refusal carries: a miss the mend could not mend (towerCatches' guarantee) */
export const UNMENDABLE = 'tower: unmendable miss: ';
/** a down tower's lay that still has a miss once its mend is done: the roll is refused by name and the seed search rolls again */
export class TowerRefusal extends Error {
  constructor(readonly miss: string) {
    super(UNMENDABLE + miss);
    this.name = 'TowerRefusal';
  }
}

/** towerCatches' lay. `cover`: a bridge is laid only where it reaches under the fall line of the end it is laid for */
function layCatches(cover: boolean, flow: 'up' | 'down', platforms: readonly Platform[], vines: readonly Vine[], floorY: number, width: number, gaps: ReadonlyArray<{ x0: number; x1: number; y: number }>, level: (p: Platform) => number, sealed: (p: Platform) => boolean,
  keepOut: ReadonlyArray<{ x0: number; x1: number; y0: number; y1: number }>, turns: ReadonlyArray<{ id: number; from: number; to: number }>): Catch[] {
  const most = flow === 'up' ? TOWER.fall : TOWER.see;
  const all: Platform[] = [...platforms];
  const lv = new Map<Platform, number>(platforms.map((p) => [p, level(p)]));
  const out: Array<{ x: number; y: number; w: number; level: number }> = [];
  /** each laid piece's platform in `all`, and the fall line (x) of the open end it was laid for; `at`, for a RUNNING walk-off's end
   *  (openEnds' `run`), where his run comes down to a height y (runX), the line a piece laid for it must keep (fit) */
  const laid: Platform[] = [], served: Array<{ x: number; y: number; at?: (y: number) => number }> = [];
  let serving: { x: number; y: number; at?: (y: number) => number } = { x: 0, y: 0 };
  // (going down, his hop's room: no bough within ROOF over a dip's lip or a climb vine's top, the rooms towerLids reads; read again
  //  after each bough, which may itself be a lip)
  let rooms: ReturnType<typeof hopRooms> | undefined;
  // (nor a bough that would itself make a new dip, a lip or its floor, under wood already laid: normal 21's later bough made the lip of a
  //  dip 158 px under a bough laid before it)
  const made = (x0: number, x1: number, y: number) => {
    const near = all.filter((q) => q.type === 'solid' && q.x < x1 + 220 && q.x + q.width > x0 - 220 && q.y > y - ROOF - 160 && q.y < y + 160);
    const box = { id: 0, x: x0, y, width: x1 - x0, height: 24, type: 'solid' } as Platform;
    const had = new Set(hopRooms(near, [], false).map((r) => `${r.x0},${r.x1},${r.y}`));
    const fresh = hopRooms([...near, box], [], false).filter((r) => !had.has(`${r.x0},${r.x1},${r.y}`));
    return fresh.length > 0 && near.some((q) => inRoom(fresh, q.x, q.x + q.width, q.y) !== undefined);
  };
  const lidded = (x0: number, x1: number, y: number) => flow === 'down' && (inRoom((rooms ??= hopRooms(all, vines, false)), x0, x1, y) !== undefined || made(x0, x1, y));
  // (NO WOOD IS LAID TWICE: wood wholly on solid wood already at its height lays nothing new, so `put` lays none and says so, and no
  //  piece is laid again or trimmed onto it: every catch in the lay is distinct, by construction. Rule 2's bridge a hop past a vine's
  //  top, missing the end's fall line, was laid again on each of the lay's 10 passes, and the mend's catch under that line made the
  //  lay 12 catches of 3 (tower.test.ts, ENG-CATCH-b's toy), ENG-CATCH-f)
  const already = (x0: number, x1: number, y: number, but?: Platform) => all.some((q) => q !== but && q.type === 'solid' && Math.abs(q.y - Math.round(y)) <= 1 && q.x <= Math.round(x0) && q.x + q.width >= Math.round(x1));
  // (NO TWO CATCHES OVERLAP AT ONE HEIGHT: wood across solid wood at its height (|dy| <= 1) is never laid over it, so no two planks
  //  are drawn over each other and no end cap shows in the middle of a plank. A piece put wholly over laid pieces takes their place; one
  //  that only partly overlaps wood is trimmed to the open span under the fall line it serves (MEND.trim px of it at the least), else
  //  REFUSED by name (overlapRefused); a piece moved (the mend's remedy 1, reLay) never moves onto other wood. The mend's catch 536-716
  //  lay over the lay's bridge 654-716 and 18 px over the storey 136-554 (tower.test.ts, ENG-CATCH-b's toy), ENG-CATCH-g)
  const overlaps = (x0: number, x1: number, y: number, but?: Platform) => all.filter((q) => q !== but && q.type === 'solid' && Math.abs(q.y - Math.round(y)) <= 1 && q.x < Math.round(x1) && q.x + q.width > Math.round(x0));
  const fit = (x0: number, x1: number, y: number, at: number): { a: number; b: number; take: Platform[]; join?: Platform[] } | { why: string } => {
    const X0 = Math.round(x0), X1 = Math.round(x1), ov = overlaps(X0, X1, y);
    const inside = (q: Platform, u: number, v: number) => laid.includes(q) && q.x >= u && q.x + q.width <= v;
    const cut = ov.filter((q) => !inside(q, X0, X1));
    if (!cut.length) return { a: X0, b: X1, take: ov };
    let open: Array<[number, number]> = [[X0, X1]];
    for (const q of cut) open = open.flatMap(([u, v]): Array<[number, number]> => [[u, Math.min(v, q.x)], [Math.max(u, q.x + q.width), v]].filter(([s, t]) => t > s) as Array<[number, number]>);
    const span = open.find(([u, v]) => u <= at && at <= v && v - u >= MEND.trim);
    if (!span) return { why: `overlap: ${X0}-${X1} at y ${Math.round(y)} lies over ${cut.map((q) => `${q.x}-${q.x + q.width}`).join(', ')} and no open span of ${MEND.trim} px is left under its fall line x ${Math.round(at)}` };
    // (the trim's seams: an end of the kept span that the trim cut at a piece's end meets that piece, at its height; merged at the end of
    //  the lay, `seams`, ENG-CATCH-m)
    const join = cut.filter((q) => (span[0] > X0 && Math.abs(q.x + q.width - span[0]) <= 1) || (span[1] < X1 && Math.abs(q.x - span[1]) <= 1));
    return { a: span[0], b: span[1], take: ov.filter((q) => inside(q, span[0], span[1])), join };
  };
  /** every trim's seam: the piece laid and the piece it was trimmed off, flush with it (read again, as finally laid, at the lay's end) */
  const seams: Array<{ p: Platform; q: Platform }> = [];
  /** the pieces the last put took the place of, each with where it was (undone by the mend's keep) */
  let took: Array<{ q: Platform; j: number; c: { x: number; y: number; w: number; level: number }; s: { x: number; y: number }; i: number }> = [];
  const put = (x0: number, x1: number, y: number, L: number): boolean => {
    took = [];
    if (already(x0, x1, y)) return false;
    // (the open span kept is the one under where he comes down at that height: a step's fall line, or a running walk-off's landing
    //  along its arc. Read at the step's line, every catch main's running walk-off rule lays where the arc lands was trimmed off it
    //  or refused: the fixture's up 4 'a running walk-off off x 572-649 drops 628 px', shipped 2-6's Easy replays the same, ENG-LINE31)
    const f = fit(x0, x1, y, serving.at ? serving.at(y) : serving.x);
    if ('why' in f) { overlapRefused.push(f.why); return false; }
    for (const q of f.take) {
      const j = laid.indexOf(q), i = all.indexOf(q);
      took.push({ q, j, c: out[j], s: served[j], i });
      laid.splice(j, 1); out.splice(j, 1); served.splice(j, 1); all.splice(i, 1); lv.delete(q);
    }
    [x0, x1] = [f.a, f.b];
    const c = { x: Math.round(x0), y: Math.round(y), w: Math.round(x1 - x0), level: L };
    out.push(c);
    const p = { id: -1 - out.length, x: c.x, y: c.y, width: c.w, height: 24, type: 'solid' } as Platform;
    all.push(p);
    lv.set(p, L);
    laid.push(p);
    served.push(serving);
    for (const q of f.join ?? []) seams.push({ p, q });
    rooms = undefined;
    return true;
  };
  /** the last put undone: its piece, its seams and the pieces it took the place of */
  const unput = () => {
    const p = laid.pop()!;
    out.pop(); served.pop(); all.splice(all.indexOf(p), 1); lv.delete(p);
    for (let i = seams.length - 1; i >= 0; i--) if (seams[i].p === p) seams.splice(i, 1);
    for (const t of took.reverse()) { laid.splice(t.j, 0, t.q); out.splice(t.j, 0, t.c); served.splice(t.j, 0, t.s); all.splice(t.i, 0, t.q); lv.set(t.q, t.c.level); }
    took = []; rooms = undefined;
  };
  const solid = (but: ReadonlyArray<Platform>) => all.filter((q) => !but.includes(q) && q.type === 'solid');
  // (wood in its way: across other wood at another height with less than his body between the two, over it or under it; `but`: the
  // wood it is laid as part of. Both ways going down too (ENG-DOWNBOT): a bridge run on 70 px under a shelf left him no head room
  // under it, and a catch 60 px over the storey laid under it none over that storey's ledge, on 48 of 48 drafted 3-1 rolls)
  // (and a bounce piece is stood on as wood is: his head room is kept over it too, and going down no catch lies in the column its
  //  bounce throws him up through, over its span and half his body either side, from its top up to the bounce's rise with his body
  //  over that (thrown). Wood that thin he passes up through and lands on, so a catch there takes the throw meant for the lip. The
  //  room rule read solid wood only: 3-1 normal 9's catch x 745-925 hung at y 8366, 68 px over the kit's cap x 774-844, y 8434, his
  //  head 4 px under it and the bounce to the lip roofed (KIT-W3a box i, ENG-ROOF))
  const bounces = platforms.filter((q) => q.type === 'bouncy');
  const throwRoom = (PHYS.bounceV * PHYS.bounceV) / (2 * PHYS.gravUp) + HEAD;
  const thrown = (x0: number, x1: number, y: number) => flow === 'down' && bounces.some((b) => b.x - BODY_W / 2 < x1 && b.x + b.width + BODY_W / 2 > x0 && y < b.y - 1 && b.y - y < throwRoom);
  const cramped = (x0: number, x1: number, y: number, but: ReadonlyArray<Platform>) => [...solid(but), ...bounces].some((q) => q.x < x1 && q.x + q.width > x0 && Math.abs(q.y - y) > 1 && Math.abs(q.y - y) < HEAD) || thrown(x0, x1, y);
  // (a storey climbed by a jump: the bough, of storey `L` (or of a lower one, if wood of a lower one could jump onto it), with wood of
  // a higher storey inside a jump of it. Going down a bough is only ever a way on (its ends drop him onto the storey under it), so no
  // storey is guarded here; what is guarded going down is his hop's way: no bough lies in his hop's room over a dip's lip or a climb
  // vine's top (lidded, hopRooms, the verdict towerLids), where a hop up onto it would be a way back, a dead end)
  /** the storey a bough at (x0-x1, y) is of: `L`, or a lower one if wood of a lower one could jump onto it; -1: it climbs a storey */
  const storeyAt = (x0: number, x1: number, y: number, L: number, but: ReadonlyArray<Platform>): number => {
    if (flow !== 'up') return L;
    const box = { x: x0, y, width: x1 - x0 };
    const wood = solid(but);
    let mine = L;
    for (const q of wood) if (lv.get(q)! < mine && leaps(q, box)) mine = lv.get(q)!;
    return wood.some((q) => lv.get(q)! > mine && leaps(box, q)) ? -1 : mine;
  };
  // (a bridge or a run-on never closes a jump the storey it joins was laid with: a section's gap at its height keeps its hop)
  const overGap = (x0: number, x1: number, y: number) => gaps.some((g) => g.x0 < x1 - 2 && g.x1 > x0 + 2 && Math.abs(g.y - y) <= 100);
  // (a sealed piece, a gate: nothing of the lay's lies level with it or within a hop of it. Read as the verdict reads it, towerGates:
  // a bough from just under its level up to a jump over it, within a hop across of its span, would be a way round)
  const gates = platforms.filter(sealed);
  const hop = Math.max(0, reachJump(0, true)) + LEAP.slack;
  const byGate = (x0: number, x1: number, y: number) => gates.some((g) => y <= g.y + GATE_LEVEL && y >= g.y - LEAP.up && Math.max(0, x0 - (g.x + g.width), g.x - x1) <= hop)
    || keepOut.some((k) => x0 < k.x1 && x1 > k.x0 && y >= k.y0 && y <= k.y1);
  // (going down, a turn's catch hands him on to its own storey: no wood is laid level with the wood across a climb vine (the catch the
  //  vine will stop on, stopVines), run on with it, that leaves that run with no end landing on the vine's storey or above it: over ALL
  //  of the storey he would land past it off both ends, skipping its leg, or wall to wall with no way off (the lead's ruling on LAY
  //  finding 2, ENG-DOWNBOT: 69 turns on 33 of 48 drafted 3-1 rolls). Its first landing only: a landing over the storey that hands
  //  him on past it is named by the verdict (towerHandOns, which follows the drops), not yet laid round (guarding the whole chain here
  //  left open ends, blind drops, on 37 of 48 rolls; box 5))
  const climbs = flow === 'down' ? vines.filter((v) => v.vineType === 'tree_climb') : [];
  const passes = (x0: number, x1: number, y: number): boolean => {
    if (!climbs.length) return false;
    const box = { id: 0, x: x0, y, width: x1 - x0, height: 24, type: 'solid' } as Platform;
    const lvl = [...solid([]), box].filter((q) => Math.abs(q.y - y) <= 1);
    let a = x0, b = x1, grew = true;
    while (grew) {
      grew = false;
      for (const q of lvl) if (q.x <= b + 2 && q.x + q.width >= a - 2 && (q.x < a || q.x + q.width > b)) { a = Math.min(a, q.x); b = Math.max(b, q.x + q.width); grew = true; }
    }
    // (the vine where it will hang: a vine on the face of the wood at its top is moved CLIMB_CLEAR out in front of it (climbX,
    //  clearClimbs), so read there too. The drafted 3-1's vine at x 798, flush with a log's end, was moved to 819 onto the catch
    //  799-979 beside it, after a bridge 979-1207 and its run-on into the wall were laid level with that catch (seed 3, both
    //  settings), ENG-CATCH)
    const wood = [...all, box];
    const v = climbs.find((q) => [q.x, climbX(q, wood)].some((x) => a + 6 < x && b - 6 > x) && y > q.topY + 10 && y < q.bottomY - 10);
    if (!v) return false;
    // (and a walled end is no way off (walledEnd), as the verdict's handOn reads it: that run's left end walked into the log's side,
    //  so it ran wall to wall with no way off. ENG-DARK box 18 had taken it out when no lay of 80 changed without it)
    return ![a, b].map((end, i) => (walledEnd(wood, end, i ? 1 : -1, y) ? null : offEnd(end, i ? 1 : -1, width))).filter((x): x is number => x !== null).some((x) => { const l = catchUnder(wood, x, y, 100000); return l !== undefined && l <= v.bottomY + 2; });
  };
  // (going down, no slot beside it: a bough within a step of the wood beside it (SLOT.step px in height) lies flush with it, a
  //  walkable crack from it (SLOT.walk) or his body and a margin clear of it (SLOT.clear). A gap about his body's width between two
  //  near-level pieces is one he can neither fall through nor read as an end: the kid and the adult went to and fro over a 42 px gap
  //  between a catch and the vine-foot storey 6 px over it for 20 s until rescued, the top rescue cause of the drafted 3-1 lay
  //  (slots of 40-60 px 26 -> 107 on 48 rolls, ENG-DOWNBOT box 10))
  const slotted = (x0: number, x1: number, y: number, but: ReadonlyArray<Platform>) => flow === 'down' && solid(but).some((q) => {
    const gap = Math.max(q.x - x1, x0 - (q.x + q.width));
    return Math.abs(q.y - y) <= SLOT.step && gap > SLOT.walk && gap < SLOT.clear;
  });
  /** laid fairly: the storey it is of (storeyAt), or -1 when it is in the way, climbs a storey, lies by a gate or in a kept-out box,
   *  or (going down) runs a catch on past its storey or lies in his hop's room (hopRooms: a lid over a dip's lip, a roof over a vine's
   *  top) */
  /** going down, every run-on laid onto wood (4b, 4c: ontoWood) with the end he walks off: its walk-off landing was checked when laid */
  const walkOffs: Array<{ p: Platform; side: 0 | 1 }> = [];
  /** going down, a piece at (x0-x1, y) that a run-on's full-speed walk-off would land on FIRST with his middle under LAND_IN inside its
   *  ends, either setting: it takes the landing ontoWood checked and leaves him on its lip (ENG-ROOF (A): the kit's 3-1 Easy 11, a
   *  bridge x 307-518 at y 4216 laid after the run-on x 211-251 at y 4150, his middle 15.9 px inside its end) */
  const steals = (x0: number, x1: number, y: number, but: ReadonlyArray<Platform>): boolean => flow === 'down' && walkOffs.some(({ p, side }) => {
    if (!all.includes(p) || but.includes(p) || y <= p.y + 1 || y > p.y + most) return false;
    const box = { id: 0, x: x0, y, width: x1 - x0, height: 24, type: 'solid' } as Platform, ps = [...all.filter((q) => !but.includes(q)), box];
    return (['easy', 'normal'] as const).some((s) => { const w = new Landings(ps, s).walk(p)[side]; return w.piece === box && (w.mid < x0 + LAND_IN.px || w.mid > x1 - LAND_IN.px); });
  });
  const fair = (x0: number, x1: number, y: number, L: number, but: ReadonlyArray<Platform>): number => (cramped(x0, x1, y, but) || slotted(x0, x1, y, but) || byGate(x0, x1, y) || passes(x0, x1, y) || lidded(x0, x1, y) || steals(x0, x1, y, but) ? -1 : storeyAt(x0, x1, y, L, but));
  /** going down, every own end of a piece at (x0-x1, y) lands in view: a body's width past it (offEnd) he walks onto wood level with
   *  it, stands at a wall, or comes down within `most` */
  const lands = (x0: number, x1: number, y: number): boolean => {
    const box = { id: 0, x: x0, y, width: x1 - x0, height: 24, type: 'solid' } as Platform;
    return [offEnd(x0, -1, width, HANG.fall), offEnd(x1, 1, width, HANG.fall)].every((x) => x === null
      || all.some((q) => q.type === 'solid' && Math.abs(q.y - y) <= 1 && x >= q.x && x <= q.x + q.width)
      || catchUnder([...all, box], x, y, most) !== undefined);
  };
  /** going down, every own end of a piece at (x0-x1, y) is no open end as openEnds reads it (the invariant's own reading, for the mend):
   *  at a wall, onto wood he walks onto, or coming down within `most` */
  const endsLand = (x0: number, x1: number, y: number): boolean => {
    const box = { id: 0, x: x0, y, width: x1 - x0, height: 24, type: 'solid' } as Platform;
    return [offEnd(x0, -1, width, HANG.fall), offEnd(x1, 1, width, HANG.fall)].every((x) => x === null
      || all.some((q) => q.type !== 'fragile' && x >= q.x && x <= q.x + q.width && q.y <= y + 1 && q.y + q.height > y)
      || catchUnder([...all, box], x, y, most) !== undefined);
  };
  /** going down, the piece of end `e` run on at its own height by `run` (its new end's fall line `f`): undefined where nothing in view
   *  is under that fall line; else whether the run-on was laid, as it is only where what is under the fall line is sound wood and a
   *  full-speed walk off the new end lands on that wood FIRST with his middle LAND_IN inside its ends on both settings (landings.ts,
   *  D46: never a landing only a mid-air steer reaches), and the fall line itself `margin` px inside that wood; the run-on is the
   *  piece run on, a seam with it */
  const ontoWood = (e: { p: Platform }, dir: -1 | 1, run: Platform, f: number, Lr: number, margin = 0): boolean | undefined => {
    const at = catchUnder(all, f, e.p.y, most);
    if (at === undefined) return undefined;
    const T = all.find((q) => q.type === 'solid' && Math.abs(q.y - at) <= 1 && f >= q.x + margin && f <= q.x + q.width - margin);
    const ps = [...all, run];
    const walks = !!T && (['easy', 'normal'] as const).every((s) => { const w = new Landings(ps, s).walk(run)[dir < 0 ? 1 : 0]; return w.piece === T && w.mid >= T.x + LAND_IN.px && w.mid <= T.x + T.width - LAND_IN.px; });
    if (!walks || !put(run.x, run.x + run.width, e.p.y, Lr)) return false;
    seams.push({ p: laid[laid.length - 1], q: e.p });
    walkOffs.push({ p: laid[laid.length - 1], side: dir < 0 ? 1 : 0 });
    return true;
  };
  // 4c. ONTO WOOD (going down, ENG-ROOF (A)): where no bough fits under an end and its fall line falls short of sound wood in view
  //  (wood beyond it, bounce near or not), the piece is run on at its own height, 10 px at a time up to RUN_ON px, until its new end's
  //  fall line drops onto sound wood and a full-speed walk off the new end lands on that wood FIRST with LAND_IN margin on both settings
  //  (ontoWood, the same D46 walk-off check as 4b's); his head room and the throw kept as for any catch (fair). The kit's 3-1 Easy 11 and
  //  19 (roll 0): a catch x 31-211 at y 4150, its fall line x 235 19 px short of the wood x 254-518 216 px under it, a climb vine's top
  //  at that wood's end (no bridge a hop past it, no bough over it), refused for a 497 px drop
  const runOnto = (e: { p: Platform; x: number }, Le: number): boolean => {
    const dir = e.x < e.p.x ? -1 : 1, end = dir < 0 ? e.p.x : e.p.x + e.p.width;
    const free = (x0: number, x1: number, y: number) => !all.some((q) => q !== e.p && q.x < x1 && q.x + q.width > x0 && Math.abs(q.y - y) <= 1);
    for (let k = 1; k <= RUN_ON / 10; k++) {
      const nx = end + dir * 10 * k, f = offEnd(nx, dir, width, HANG.fall);
      if (f === null) break;
      const [r0, r1] = dir < 0 ? [nx, end] : [end, nx];
      if (!free(r0, r1, e.p.y) || overGap(r0, r1, e.p.y)) continue;
      const Lr = fair(r0, r1, e.p.y, Le, [e.p]);
      if (Lr < 0) continue;
      // (the step-off's fall line LAND_IN inside the wood too: run on 20 px, Easy 11's fall line lay 1 px inside the wood's end)
      const onto = ontoWood(e, dir, { id: 0, x: r0, y: e.p.y, width: r1 - r0, height: 24, type: 'solid' } as Platform, f, Lr, LAND_IN.px);
      if (onto) return true;
    }
    return false;
  };
  // 4b. BESIDE THE THROW (going down): where no fair height under an end is left because its fall line lies in a bounce piece's throw
  //  column (thrown), the piece is run on at its own height past the column, and a bough is laid under the new end beside the column,
  //  spanning its fall line as step 4 lays one (SLIDE), so a step-off drops onto it, and a full-speed walk off the new end lands on it
  //  FIRST with his middle LAND_IN inside its ends on both settings (landings.ts, D46: never a landing only a mid-air steer reaches);
  //  his head room and the throw are kept as for any catch (fair). Every catch under such an end lay in the throw or under his head:
  //  the kit's 3-1 ends 302-348 px over a cap whose column held their fall lines were refused (ENG-ROOF box 2, class B)
  const beside = (e: { p: Platform; x: number }, Le: number, landed: (bx: number, y: number) => boolean): boolean => {
    const dir = e.x < e.p.x ? -1 : 1, end = dir < 0 ? e.p.x : e.p.x + e.p.width, W = TOWER.catchW;
    const free = (x0: number, x1: number, y: number) => !all.some((q) => q !== e.p && q.x < x1 && q.x + q.width > x0 && Math.abs(q.y - y) <= 1);
    // (only a bounce whose throw band meets the heights a catch under the end may take, HEAD to `most` under it, and whose column
    //  meets the spans step 4 may lay a bough over (SLIDE: catchW - SLIDE.back ahead of the fall line, catchW - SLIDE.out behind it):
    //  the column need not hold the fall line itself, a column 15 px behind it left no bough SLIDE.back behind it either, drafted 3-1
    //  normal 23's end x 344-524 at y 3669, its fall line x 320, the column 335-449, refused for a 358 px drop)
    const lo = dir < 0 ? e.x - (W - SLIDE.back) : e.x - (W - SLIDE.out), hi = dir < 0 ? e.x + (W - SLIDE.out) : e.x + (W - SLIDE.back);
    for (const b of bounces.filter((q) => q.y > e.p.y + HEAD && q.y - throwRoom < e.p.y + most && q.x - BODY_W / 2 < hi && q.x + q.width + BODY_W / 2 > lo).sort((u, v) => u.y - v.y)) {
      const c0 = b.x - BODY_W / 2, c1 = b.x + b.width + BODY_W / 2;
      for (let k = 0; k <= 12; k++) {
        const nx = dir < 0 ? c0 - 6 - 10 * k : c1 + 6 + 10 * k, f = offEnd(nx, dir, width, HANG.fall);
        if (f === null) break;
        const [r0, r1] = dir < 0 ? [nx, end] : [end, nx];
        if (r1 - r0 < 1 || !free(r0, r1, e.p.y) || overGap(r0, r1, e.p.y)) continue;
        const Lr = fair(r0, r1, e.p.y, Le, [e.p]);
        if (Lr < 0) continue;
        const run = { id: 0, x: r0, y: e.p.y, width: r1 - r0, height: 24, type: 'solid' } as Platform;
        // (a new end whose fall line already drops onto sound wood in view needs no bough: the run-on alone, where the walk off it
        //  lands on that wood FIRST with LAND_IN margin; drafted 3-1 normal 7's end x 450-669 at y 2945, its fall line x 693 20 px past
        //  the column 559-673, the wood x 712-890 131 px under it 19 px beyond the fall line, refused for a 380 px drop)
        const onto = ontoWood(e, dir, run, f, Lr);
        if (onto !== undefined) { if (onto) return true; continue; }
        let pick: { bx: number; y: number; L: number } | undefined;
        for (let y = e.p.y + HEAD; y <= e.p.y + most - 4 && !(pick && landed(pick.bx, pick.y)); y += 10) {
          for (let bx = dir < 0 ? c0 - W : c1; dir < 0 ? bx + W >= f + SLIDE.back && bx >= 24 : bx <= f - SLIDE.back && bx + W <= width - 24; bx += dir < 0 ? -10 : 10) {
            if ((dir < 0 ? f - bx : bx + W - f) < SLIDE.out || !free(bx, bx + W, y)) continue;
            const L = fair(bx, bx + W, y, Le, []);
            if (L < 0) continue;
            const box = { id: 0, x: bx, y, width: W, height: 24, type: 'solid' } as Platform;
            const ps = [...all, run, box];
            const walks = (['easy', 'normal'] as const).every((s) => { const w = new Landings(ps, s).walk(run)[dir < 0 ? 1 : 0]; return w.piece === box && w.mid >= bx + LAND_IN.px && w.mid <= bx + W - LAND_IN.px; });
            if (!walks) continue;
            if (!pick || landed(bx, y)) pick = { bx, y, L };
            if (landed(bx, y)) break;
          }
        }
        if (!pick) continue;
        if (!put(r0, r1, e.p.y, Lr)) continue;
        // (the run-on is the piece run on: a seam with it, merged at the lay's end where the merged piece passes the lay's checks)
        seams.push({ p: laid[laid.length - 1], q: e.p });
        if (put(pick.bx, pick.bx + W, pick.y, pick.L)) return true;
        unput();
      }
    }
    return false;
  };
  for (let pass = 0; pass < 10; pass++) {
    const ends = openEnds(all, floorY, most, width);
    if (!ends.length) break;
    let added = 0;
    for (const e of ends) {
      // (a running walk-off: where its arc comes down, and whether wood there catches it within the limit)
      const run = e.run;
      const runs = (more?: Platform) => { const w = walkOff(more ? [...all, more] : all, e.p, run!.side, width); return w !== undefined && w.y - e.p.y <= most; };
      // (an earlier bough of this pass may already catch it)
      // (nor an end of a piece another has since taken the place of)
      if (!all.includes(e.p) || (run ? runs() : catchUnder(all, e.x, e.p.y, most) !== undefined)) continue;
      /** where he comes down to a height `y`: a body's width out for a step off the end, along the arc for a running walk-off */
      const exAt = (y: number) => (run ? runX(run.end, run.side, y - e.p.y, width) : e.x);
      serving = run ? { x: e.x, y: e.p.y, at: exAt } : { x: e.x, y: e.p.y };
      /** and a catch at (x0-x1, y) catches him there: for a step, it lies under the step (every rule lays it so); for a running
       *  walk-off, the flown run lands on it */
      const takes = (x0: number, x1: number, y: number) => !run || runs({ id: -1, x: x0, y, width: x1 - x0, height: 24, type: 'solid' } as Platform);
      const Le = lv.get(e.p) ?? 0;
      const leftEnd = e.x < e.p.x;
      // 1. (an end near a side of the tower: the piece runs on into the wall, at its own height, so no slot is left to fall down)
      const [w0, w1] = leftEnd ? [0, e.p.x] : [e.p.x + e.p.width, width];
      // (going down, only into the wall on the end's own side, with his head room kept: the right end of a 60 px bridge by the left
      //  wall ran on to the RIGHT wall, a plank across the whole tower 70 px over a storey, ENG-DOWNBOT, drafted 3-1 easy 18)
      const ownSide = flow !== 'down' || (leftEnd ? e.x < TOWER.wall + 40 : e.x > width - TOWER.wall - 40);
      // (no slot is read here: a run-on opens no gap, one end at the wall and the other joined to the piece's own end, so a gap beside
      //  it is the piece's own, there before it. Read off the run-on alone, a bridge 1176-1241 laid on wood ending at 1176 made the
      //  run-on 1241-1280 65 px from that wood, a slot, though the bridge fills the gap; refused, the end 19 px in from the wall line was
      //  left a way off with a 568 px blind drop, as no catch can lie under its point on the wall line (offEnd); read off the piece and
      //  run-on as one, a piece's own 65 px gap on its far side refused its run-on (drafted 3-1 Easy 6 and 34, ENG-DARK box 26))
      if ((e.x < TOWER.wall + 40 || e.x > width - TOWER.wall - 40) && ownSide && !sealed(e.p) && !byGate(w0, w1, e.p.y) && (flow !== 'down' || (!cramped(w0, w1, e.p.y, [e.p]) && !passes(w0, w1, e.p.y) && !lidded(w0, w1, e.p.y)))) {
        if (put(w0, w1, e.p.y, Le)) { added++; continue; }
      }
      // 2. (wood under him from a body's height down: wood nearer than a storey is his own storey's, a jump back up to where he fell)
      const lo = e.p.y + BODY_H + 12, hi = Math.min(e.p.y + most, floorY - 1);
      // (for a running walk-off, the wood nearest where the arc comes down to its height)
      const gapTo = (q: Platform) => { const x = exAt(q.y); return x < q.x ? q.x - x : x - (q.x + q.width); };
      // (going down, the next nearest wood is tried when the nearest's bridge is not fair (its head room above all): the nearest
      //  6 px off, 70 px under the bough he stood on, left a 306 px blind drop with fair wood 194 px down, ENG-DOWNBOT)
      // (going down, never the wood a climb vine stops on, its catch: a bridge to it runs that catch on, and the dip's end beside a
      //  vine's stop was bridged level with its catch onto a shelf over the storey and on past it, ENG-DOWNBOT, LAY finding 2)
      const isCatch = (q: Platform) => climbs.some((v) => q.x + 6 < v.x && q.x + q.width - 6 > v.x && q.y > v.topY + 10 && q.y < v.bottomY - 10);
      const anchors = all.filter((q) => q !== e.p && !sealed(q) && q.type === 'solid' && q.y >= lo && q.y <= hi && gapTo(q) > 0 && !isCatch(q)).sort((a, b) => gapTo(a) - gapTo(b) || a.y - b.y);
      let bridged = false;
      for (const anchor of flow === 'down' ? anchors : anchors.slice(0, 1)) {
        const ax = exAt(anchor.y);
        const left = ax < anchor.x;
        // (a vine whose top stands at the anchor's end: the bridge starts a hop past it)
        const tip = left ? anchor.x : anchor.x + anchor.width;
        const vine = vines.some((v) => v.vineType === 'tree_climb' && Math.abs(v.x - tip) <= 44 && anchor.y >= v.topY - 6 && anchor.y <= v.bottomY + 6);
        const near = vine ? tip + (left ? -1 : 1) * (TOWER.hop + 30) : tip;
        const far = left ? Math.max(24, ax - TOWER.catchW / 2) : Math.min(width - 24, ax + TOWER.catchW / 2);
        // (a bough of its own a hop past a vine is 60 px or more; the wood itself run on, from its tip, is any length: by a side of the
        // tower it is that wood run on to where the engine's wall holds him, so no slot is left to fall down)
        const fairAt = (f: number) => {
          const x0 = Math.min(near, f), x1 = Math.max(near, f);
          return (x1 - x0 >= 60 || (near === tip && x1 > x0)) && (!cover || (x0 <= ax && x1 >= ax)) && !overGap(x0, x1, anchor.y) && takes(x0, x1, anchor.y) ? fair(x0, x1, anchor.y, lv.get(anchor) ?? 0, [anchor]) : -1;
        };
        // (going down, THE MEND'S RE-LAY (`cover`) LAYS NO BRIDGE WITH A BLIND END IT CANNOT CLOSE: its own far end must land in view (a
        //  step and a run off it, openEnds; an end by a side counts, rule 1 runs it into the wall), there or further along its slide
        //  (SLIDE.out px past the fall line, up to a catch's width), where the next pass runs it on. Where none lands, no bridge is laid
        //  off this wood: the next anchor, or a bough of its own whose ends land (rule 4, `landed`). The first lay keeps its bridges (a
        //  later pass may close a blind end with wood under it, ENG-ROOF (b)); the re-lay is kept only where it leaves fewer misses. runon-n2's bridge under a storey's left end (fall line 768)
        //  ended at 678; every far end from 588 to 708 drops 320 px onto 547-675 @1651, and the real engine steps him off there under the
        //  24 px run-on 549-677 @1300 (walledEnd reads it walled; realPlay: he leaves at x 654 and falls), ENG-LINE31-h)
        const lands = (f: number) => {
          const x0 = Math.min(near, f), x1 = Math.max(near, f), box = { id: -1, x: x0, y: anchor.y, width: x1 - x0, height: 24, type: 'solid' } as Platform;
          return !openEnds([...all, box], floorY, most, width).some((o) => o.p === box && o.x >= TOWER.wall + 40 && o.x <= width - TOWER.wall - 40);
        };
        const f = far, L = fairAt(far);
        if (flow === 'down' && cover && L >= 0 && !lands(far)) {
          const s = left ? -1 : 1, fs: number[] = [];
          for (let d = 10; d <= TOWER.catchW / 2; d += 10) fs.push(far - s * d, far + s * d);
          if (!fs.some((g) => g >= 24 && g <= width - 24 && s * (g - ax) >= SLIDE.out && s * (g - ax) <= TOWER.catchW && lands(g))) continue;
        }
        const x0 = Math.min(near, f), x1 = Math.max(near, f);
        if (L >= 0 && put(x0, x1, anchor.y, L)) { added++; bridged = true; break; }
      }
      if (bridged) continue;
      // (a sealed piece is never run on, and no shelf is hung at its end: the wood under it is its own section's, or the fall is named)
      if (sealed(e.p)) continue;
      // 3. (going up: the piece itself run on to the wall on that side)
      if (flow === 'up') {
        const [x0, x1] = leftEnd ? [0, e.p.x] : [e.p.x + e.p.width, width];
        const L = overGap(x0, x1, e.p.y) ? -1 : fair(x0, x1, e.p.y, Le, [e.p]);
        if (L >= 0 && put(x0, x1, e.p.y, L)) { added++; continue; }
      }
      // 4. (a bough of its own under the end; for a running walk-off, centred where the arc comes down to its height)
      const x0At = (y: number) => Math.max(24, Math.min(width - 24 - TOWER.catchW, exAt(y) - TOWER.catchW / 2));
      // (the highest fair height under the end, never past the limit: every 20 px, and the height of any wood it would lie across,
      // where it is that wood run on)
      const top = Math.min(e.p.y + (flow === 'up' ? 40 : TOWER.clear + 30), floorY - TOWER.hop), last = e.p.y + most - 4;
      const ys: number[] = [];
      for (let y = top; y <= last; y += 20) ys.push(y);
      for (const q of all) if (q.type === 'solid' && q.y > top && q.y <= last && q.x < x0At(q.y) + TOWER.catchW && q.x + q.width > x0At(q.y)) ys.push(q.y);
      ys.sort((a, b) => a - b);
      // (going down, when the band at the storey under it is all in the way (its own jump's gap there, wood across it), the landing
      //  he can see is laid higher, a head's room under the piece at the least (HEAD), the deepest fair height first: a way down's
      //  catch is only ever a way on, and the band alone left a 10 px slot, ENG-W3a's down rolls: blind drops of 350-560 px)
      //  Up there it keeps his body's room to all wood over or under it (the climb's rule, HEAD), so he never stands squeezed under it,
      //  and HEAD over the storey laid under it later (a storey is TOWER.clear under the one it leaves: a catch 193 px down stood 81 px
      //  over the next storey's floor, by its turn vine's top)
      if (flow === 'down') for (let y = Math.min(top - 20, e.p.y + TOWER.clear - HEAD); y >= e.p.y + HEAD; y -= 20) ys.push(y);
      // (and the highest fair height itself, a head's room under the piece: the 20 px steps passed over the only height that kept his
      //  hop's room over a vine's top 267 px under and a head's room under both storeys, drafted 3-1 easy 8, ENG-DOWNBOT)
      if (flow === 'down') ys.push(e.p.y + HEAD);
      // (going down, at each height the bough may also lie further along, still under where he lands: SLIDE.out px of it past the
      //  end's fall line the way he walks off, SLIDE.back px of it behind; the centred one first, then the nearest. With his head
      //  room kept both ways (cramped) the centred bough alone found no fair height under 7 of 48 drafted 3-1 rolls' ends (a shelf
      //  6 px across it), and those rolls were refused for blind drops of 301-382 px, ENG-DOWNBOT)
      const out = leftEnd ? -1 : 1;
      // (centred where he comes down; or, where that bough would lie in a kept-out box (a gate's band, a wheel's sweep), slid clear of
      // the box on the side he comes down, so long as it still lies under him: an end by a box's edge is never left uncaught for want
      // of a centred bough. ENG-26p: gateKit Easy seed 4, the bridge's end at 1068 over gate 28's band edge (1035) fell 647 px)
      // (going down, each height's centred bough may also lie further along, still under where he lands: SLIDE, above)
      function xsAt(y: number): number[] {
        const ex = exAt(y), c = x0At(y), xs = [c];
        for (const k of keepOut) {
          if (y < k.y0 || y > k.y1 || c >= k.x1 || c + TOWER.catchW <= k.x0) continue;
          const s = ex >= k.x1 ? k.x1 : ex <= k.x0 ? k.x0 - TOWER.catchW : NaN;
          if (s >= 24 && s + TOWER.catchW <= width - 24 && ex >= s && ex <= s + TOWER.catchW) xs.push(s);
        }
        if (flow === 'down') {
          for (let d = 10; d <= TOWER.catchW; d += 10) for (const s of [-d, d]) {
            const bx = c + s;
            const fwd = out > 0 ? bx + TOWER.catchW - ex : ex - bx, back = TOWER.catchW - fwd;
            if (bx >= 24 && bx <= width - 24 - TOWER.catchW && fwd >= SLIDE.out && back >= SLIDE.back) xs.push(bx);
          }
        }
        return xs;
      }
      // (going down, a bough whose own ends both land in view (within `most`, or at a wall) first: kept out of his hop's room the first
      //  fair bough lay 287 px down beside the storey under it, its near end a 347 px blind drop with no fair wood under it, on 6 of 48
      //  drafted 3-1 rolls, where a bough a little higher, off the vine's top, landed both ends, ENG-DOWNBOT)
      const landed = (bx: number, y: number) => {
        const box = { id: 0, x: bx, y, width: TOWER.catchW, height: 24, type: 'solid' } as Platform;
        return [offEnd(bx, -1, width, HANG.fall), offEnd(bx + TOWER.catchW, 1, width, HANG.fall)].every((x) => x === null || all.some((q) => q.type === 'solid' && Math.abs(q.y - y) <= 1 && x >= q.x && x <= q.x + q.width) || (catchUnder([...all, box], x, y, most) !== undefined));
      };
      let pick: { bx: number; y: number; L: number } | undefined;
      for (const y of ys) {
        for (const bx of xsAt(y)) {
          const L = takes(bx, bx + TOWER.catchW, y) ? fair(bx, bx + TOWER.catchW, y, Le, []) : -1;
          if (L < 0) continue;
          if (!pick) pick = { bx, y, L };
          if (flow !== 'down' || landed(bx, y)) { pick = { bx, y, L }; break; }
        }
        if (pick && (flow !== 'down' || landed(pick.bx, pick.y))) break;
      }
      if (pick && put(pick.bx, pick.bx + TOWER.catchW, pick.y, pick.L)) added++;
      else if (flow === 'down' && (beside(e, Le, landed) || runOnto(e, Le))) added++;
    }
    if (!added) break;
  }
  if (flow === 'down') { reLay(); mend(); }
  // (A MERGE IS LAID LIKE ANY CATCH: kept only where the merged catch passes every check the lay runs on a catch (fair's, each by name)
  //  and, going down, leaves no miss of the down tower's invariant the lay as laid does not have; else the seam stays, named by the check
  //  it fails. A catch merged across a climb vine's top at the seam ran on under the vine, so the vine stood off no face (climbX) and the
  //  wood 126 px over it became a roof over its top (draft 3-1 adult Normal roll 1: 542-964 @6946, the vine at x 848), ENG-CATCH-n)
  const unfair = (x0: number, x1: number, y: number, L: number, but: ReadonlyArray<Platform>): string | undefined => {
    rooms = undefined;
    return cramped(x0, x1, y, but) ? 'cramped' : slotted(x0, x1, y, but) ? 'slotted' : byGate(x0, x1, y) ? 'byGate' : passes(x0, x1, y) ? 'passes' : steals(x0, x1, y, but) ? 'steals a walk-off'
      : lidded(x0, x1, y) ? 'lidded' : storeyAt(x0, x1, y, L, but) < 0 ? 'storeyAt (it climbs a storey)' : undefined;
  };
  const held = (cs: readonly Catch[]): string[] => flow !== 'down' ? [] : downInvariant([...withoutMerged(platforms, cs), ...cs.map((c, k) => ({ id: -1 - k, x: c.x, y: c.y, width: c.w, height: 24, type: 'solid' }) as Platform)], vines, turns, floorY, width).map((m) => m.line);
  const merged = mergeSeams(out, laid, all, seams, sealed, unfair, held);
  rooms = undefined;
  return merged;

  /**
   * Going down, THE DOWN TOWER'S INVARIANT kept on the tower's own lay (downInvariant, ENG-CATCH-c): once the lay and reLay are done, each
   * miss left is mended with the tower's own wood, and a remedy is kept only if it leaves FEWER misses, so the mend converges (each kept
   * remedy takes one miss off; at most MEND.steps of them, MEND.checks tries in all). The remedies, in this order:
   *   1. the piece the miss is of, if the lay laid it, laid again narrower or moved along (an end joined to level wood kept), at its own
   *      height first, then at any height under the end it serves (a turn's catch: between the turn's storeys, still across its vine),
   *      the least change first: a catch too wide for its storey ends where its ends land on it;
   *      A turn's catch that passes its storey may leave the wood run on level with it (a catch never runs past its storey: the run
   *      to the wall is trimmed back to the vine's side of it, so an end hands him on);
   *   2. a run-on of any wood under a fall line the miss names, at its own height (flush under the lip allowed, LIP);
   *   3. a catch under the catch: a bough of its own under a fall line the miss names (the end's; for a catch that passes its storey,
   *      each way off he was followed along), at the turn's storey's height first, then rule 4's heights, widest first, never narrower
   *      than SLIDE asks (he lands on it walking off);
   *   4. 2's and 3's wood refused ONLY by the tower's own pieces in its way (cramped or slotted against them), laid with those pieces
   *      trimmed back off it, each keeping MEND.trim px and the end it serves (trimKeep).
   * Each is laid only fairly (fair) with its own ends landing in view (endsLand). Moving the storey or its hole is not the tower's: a
   * section's pieces are its own (Content's), so a miss no remedy mends is left for the verdict to name (the roll is refused).
   * A lay with no miss is never touched.
   */
  function mend(): void {
    type Way = { a: number; b: number; y: number; L: number; but: ReadonlyArray<Platform>; serve: { x: number; y: number } };
    const check = () => downInvariant(all, vines, turns, floorY, width);
    let misses = check();
    let tries = MEND.checks;
    /** the lay with the piece laid (k: laid[k] moved; else a bough added) kept if it leaves fewer misses */
    const keep = (k: number | undefined, a: number, b: number, y: number, L: number, serve: { x: number; y: number }): boolean => {
      tries--;
      if (k !== undefined) {
        const p = laid[k];
        // (never onto wood already there: p is out of `all` while it is laid again)
        if (already(a, b, y, p)) return false;
        const on = overlaps(a, b, y, p);
        if (on.length) { overlapRefused.push(`overlap: a move to ${Math.round(a)}-${Math.round(b)} at y ${Math.round(y)} lies over ${on.map((q) => `${q.x}-${q.x + q.width}`).join(', ')}`); return false; }
        p.x = a; p.y = y; p.width = b - a;
        all.push(p);
      } else { serving = serve; if (!put(a, b, y, L)) return false; }
      const now = check();
      if (now.length < misses.length) {
        misses = now;
        if (k !== undefined) { out[k].x = a; out[k].y = y; out[k].w = b - a; }
        return true;
      }
      if (k !== undefined) all.pop();
      else {
        const q = laid.pop()!; out.pop(); served.pop(); all.pop(); lv.delete(q);
        for (const t of took.reverse()) { laid.splice(t.j, 0, t.q); out.splice(t.j, 0, t.c); served.splice(t.j, 0, t.s); all.splice(t.i, 0, t.q); lv.set(t.q, t.c.level); }
        took = []; rooms = undefined;
      }
      return false;
    };
    const solidAt = (y: number) => all.filter((q) => q.type === 'solid' && Math.abs(q.y - y) <= 1);
    /** the tower's own piece `q` in the way of wood at (a-b, y) as `fair` reads it: across it with less than his body between (cramped),
     *  or a slot beside it (slotted) */
    const inWay = (q: Platform, a: number, b: number, y: number) => {
      const dy = Math.abs(q.y - y), gap = Math.max(q.x - b, a - (q.x + q.width));
      return (q.x < b && q.x + q.width > a && dy > 1 && dy < HEAD) || (dy <= SLOT.step && gap > SLOT.walk && gap < SLOT.clear);
    };
    /**
     * 4. wood at (a-b, y) refused ONLY by the tower's own pieces in its way (cramped or slotted against them, inWay) laid with those
     *    pieces trimmed back off it, each on the side of the end it serves (its fall line and SLIDE.back either side of it kept, MEND.trim
     *    px of it at the least); every trimmed piece laid fairly with its own ends landing in view, and the whole kept only if it leaves
     *    FEWER misses (keep), else every piece as it was. The drafted 3-1's catch 683-863 overhung a dip floor's far end 4 px and cramped
     *    every run-on under that end's fall line (shelf-hops alone, normal 7 and 9), ENG-CATCH-d
     */
    const trimKeep = (k: number | undefined, a: number, b: number, y: number, L: number, but: ReadonlyArray<Platform>, serve: { x: number; y: number }): boolean => {
      const me = k !== undefined ? laid[k] : undefined;
      const own = laid.filter((q) => q !== me && !but.includes(q) && inWay(q, a, b, y));
      if (!own.length || own.length > MEND.trimmed || fair(a, b, y, L, [...but, ...own]) < 0) return false;
      const was = own.map((q) => ({ q, x: q.x, w: q.width }));
      const undo = () => { for (const w of was) { const j = laid.indexOf(w.q); w.q.x = w.x; w.q.width = w.w; out[j].x = w.x; out[j].w = w.w; } rooms = undefined; };
      for (const q of own) {
        const j = laid.indexOf(q), ex = served[j].x;
        const keepL = ex + SLIDE.back <= a, keepR = ex - SLIDE.back >= b;
        if (!keepL && !keepR) { undo(); return false; }
        const x0 = q.x, x1 = q.x + q.width;
        let done = false;
        // (the least trimmed first: its end in 10 px steps back from the new wood's end to its own fall line's SLIDE.back)
        for (let e = keepL ? Math.min(x1, a) : Math.max(x0, b); keepL ? e >= ex + SLIDE.back : e <= ex - SLIDE.back; e += keepL ? -10 : 10) {
          const [u, v] = keepL ? [x0, Math.round(e)] : [Math.round(e), x1];
          if (v - u < MEND.trim) break;
          if (inWay({ ...q, x: u, width: v - u } as Platform, a, b, y) || overlaps(u, v, q.y, q).length) continue;
          q.x = u; q.width = v - u; rooms = undefined;
          const joins = solidAt(q.y).filter((p) => p !== q && (Math.abs(p.x + p.width - u) <= 2 || Math.abs(p.x - v) <= 2));
          if (endsLand(u, v, q.y) && fair(u, v, q.y, lv.get(q) ?? 0, [q, ...joins]) >= 0) { out[j].x = u; out[j].w = v - u; done = true; break; }
          q.x = x0; q.width = x1 - x0;
        }
        if (!done) { undo(); return false; }
      }
      rooms = undefined;
      if (fair(a, b, y, L, me ? [me, ...but] : but) < 0 || !endsLand(a, b, y)) { undo(); return false; }
      if (keep(k, a, b, y, L, serve)) return true;
      undo();
      return false;
    };
    /** remedy 2's wood: a run-on of any wood under a fall line the miss names, at its own height (the nearest first) */
    function* runOns(m: DownMiss, L: number): Generator<Way> {
      for (const f of m.at.slice(0, MEND.lines)) for (const q of [...all]) {
        if (q.type !== 'solid' || sealed(q) || q.y <= f.y + 1 || q.y > f.y + most || q.y >= floorY - 1) continue;
        const right = f.x > q.x + q.width;
        if (!right && f.x >= q.x) continue;
        const run = runOf(solidAt(q.y), q.x, q.x + q.width, q.y);
        // (behind the fall line SLIDE.back, or flush under the lip he steps off (offEnd's 24 px): he drops past the lip, never behind it)
        for (const d of [LIP, ...Array.from({ length: 16 }, (_, i) => SLIDE.back + 10 * i)]) {
          const [a, b] = right ? [run.b, Math.round(f.x + d)] : [Math.round(f.x - d), run.a];
          if (b - a < 20 || a < 24 || b > width - 24) continue;
          const r0 = Math.min(a, run.a), r1 = Math.max(b, run.b), fwd = f.dir > 0 ? r1 - f.x : f.x - r0;
          if (fwd < SLIDE.out || r1 - r0 - fwd < LIP || overGap(a, b, q.y)) continue;
          yield { a, b, y: q.y, L: lv.get(q) ?? L, but: [q], serve: { x: f.x, y: f.y } };
        }
      }
    }
    /** remedy 3's wood: a bough of its own under a fall line the miss names, at the turn's storey's height first, then rule 4's heights,
     *  widest first, centred under the fall line first, then the nearest along, SLIDE kept */
    function* boughs(m: DownMiss, L: number): Generator<Way> {
      for (const f of m.at.slice(0, MEND.lines)) {
        const ys: number[] = [];
        if (m.turn && m.turn.to > f.y + HEAD && m.turn.to <= f.y + most) ys.push(m.turn.to);
        const top = Math.min(f.y + TOWER.clear + 30, f.y + most - 4, floorY - TOWER.hop);
        for (let y = top; y <= Math.min(f.y + most - 4, floorY - TOWER.hop); y += 10) ys.push(y);
        for (let y = top - 10; y >= f.y + HEAD; y -= 10) ys.push(y);
        for (const y of ys) for (const w of MEND.widths) {
          const c = Math.round(f.x - w / 2);
          for (let d = 0; d <= w; d += 10) for (const s of d ? [-d, d] : [0]) {
            const a = c + s, b = a + w, fwd = f.dir > 0 ? b - f.x : f.x - a;
            if (a >= 24 && b <= width - 24 && fwd >= SLIDE.out && w - fwd >= SLIDE.back) yield { a, b, y, L, but: [], serve: { x: f.x, y: f.y } };
          }
        }
      }
    }
    for (let step = 0; step < MEND.steps && misses.length && tries > 0; step++) {
      let mended = false;
      for (const m of misses) {
        if (mended || tries <= 0) break;
        if (!m.piece) continue;
        const L = lv.get(m.piece) ?? 0;
        // 1. the piece itself laid again, if the lay laid it
        const k = laid.indexOf(m.piece);
        if (k >= 0) {
          const p = laid[k], was = { x: p.x, y: p.y, w: p.width };
          const joinL = solidAt(p.y).some((q) => q !== p && Math.abs(q.x + q.width - p.x) <= 2), joinR = solidAt(p.y).some((q) => q !== p && Math.abs(q.x - (p.x + p.width)) <= 2);
          // (a turn's catch stays across its vine (a body's 6 px in from its ends, as vineCuts reads it); else the piece keeps the end it
          //  was laid for, SLIDE.back either side of its fall line)
          const [lo, hi] = m.turn ? [m.turn.x - 7, m.turn.x + 7] : [served[k].x - SLIDE.back, served[k].x + SLIDE.back];
          // (a catch that passes its storey may also leave the wood run on level with it: the run it closes (to the wall, or onto the
          //  storey's far side) is what passes, so its ends are laid free too, a slot's margin off that wood (fair). The drafted 3-1's
          //  catch 761-1239 joined both ways ran 581 to the wall over its storey 756-986 (cap-steps alone, normal 12 and 13), ENG-CATCH-d)
          const free = m.what === 'pass';
          const as: number[] = [], bs: number[] = [];
          if (joinL) as.push(p.x);
          if (!joinL || free) for (let x = Math.floor(lo); x >= Math.max(24, hi - TOWER.catchW); x -= 10) as.push(x);
          if (joinR) bs.push(p.x + p.width);
          if (!joinR || free) for (let x = Math.ceil(hi); x <= Math.min(width - 24, lo + TOWER.catchW); x += 10) bs.push(x);
          const ys = [p.y];
          if (!joinL && !joinR) {
            const [y0, y1] = m.turn ? [m.turn.from + HEAD, m.turn.to - HEAD] : [served[k].y + HEAD, served[k].y + most - 4];
            for (let y = y0; y <= y1; y += 10) if (Math.abs(y - p.y) > 2 && y < floorY - TOWER.hop) ys.push(y);
            ys.sort((u, v) => Math.abs(u - p.y) - Math.abs(v - p.y));
          }
          const at = all.indexOf(p);
          all.splice(at, 1);
          rooms = undefined;
          const widest = Math.max(TOWER.catchW, was.w);
          for (const y of ys) {
            const cands: Array<[number, number]> = [];
            for (const a of as) for (const b of bs) if (b - a >= 60 && b - a <= widest && !(a === was.x && b === was.x + was.w && y === was.y)) cands.push([a, b]);
            cands.sort((u, v) => Math.abs(u[0] - was.x) + Math.abs(u[1] - was.x - was.w) - Math.abs(v[0] - was.x) - Math.abs(v[1] - was.x - was.w));
            for (const [a, b] of cands) {
              if (tries <= 0) break;
              if (!endsLand(a, b, y) || fair(a, b, y, L, []) < 0) continue;
              if (keep(k, a, b, y, L, served[k])) { mended = true; break; }
            }
            if (mended || tries <= 0) break;
          }
          if (!mended) { p.x = was.x; p.y = was.y; p.width = was.w; all.splice(at, 0, p); }
          rooms = undefined;
          if (mended) break;
        }
        // 2. wood under a fall line the miss names, within `most`, run on at its own height out under it (a bridge from any wood, the
        //    lay's own included, however near under the end: rule 2 bridges only from a body's height down), SLIDE kept along the run
        //    it joins, never over a jump its storey was laid with (overGap)
        // 3. a catch under the catch: a bough of its own under a fall line the miss names
        // 4. (trimKeep) 2's and 3's wood refused only by the tower's own pieces in its way, laid with those pieces trimmed back off it
        for (const trim of [false, true]) {
          for (const gen of [runOns, boughs]) for (const c of gen(m, L)) {
            if (mended || tries <= 0) break;
            if (!endsLand(c.a, c.b, c.y)) continue;
            const fairly = fair(c.a, c.b, c.y, c.L, c.but) >= 0;
            if (!trim ? fairly && keep(undefined, c.a, c.b, c.y, c.L, c.serve) : !fairly && trimKeep(undefined, c.a, c.b, c.y, c.L, c.but, c.serve)) mended = true;
          }
          if (mended || tries <= 0) break;
        }
        rooms = undefined;
      }
      if (!mended) break;
    }
  }

  /**
   * Going down, a piece the lay laid whose OWN end is still a blind drop once the lay is done (no later pass caught it) is laid again
   * shorter or moved along, still under the end it was laid for (SLIDE.back of it either side of that fall line), with any end joined
   * to level wood kept; a piece joined to none may also lie at another height under that end (its own height first, then the nearest,
   * a head's room under the end at the least and in view of it): the first fair lay whose own ends land in view (lands), kept only if
   * it leaves fewer open ends.
   * A lay with no blind drop left is never touched. The drafted 3-1's catch 934-1114 under a bridge's end overhung the exit shelf
   * and dropped 370 px (Easy 1), and a bridge 718-934 ended 6 px past its shelf's end and dropped 323 px (seed 5, both settings),
   * ENG-CATCH.
   */
  function reLay(): void {
    for (let k = 0; k < laid.length; k++) {
      const p = laid[k], ex = served[k].x;
      const before = openEnds(all, floorY, most, width);
      if (!before.some((o) => o.p === p)) continue;
      const level = (q: Platform) => q !== p && q.type === 'solid' && Math.abs(q.y - p.y) <= 1;
      const joinL = all.filter((q) => level(q) && Math.abs(q.x + q.width - p.x) <= 2), joinR = all.filter((q) => level(q) && Math.abs(q.x - (p.x + p.width)) <= 2);
      const span = (from: number, to: number, keep: number | undefined) => {
        if (keep !== undefined) return [keep];
        const xs: number[] = [];
        for (let x = from; from < to ? x <= to : x >= to; x += from < to ? 10 : -10) xs.push(Math.round(x));
        return xs;
      };
      // (free ends from the furthest in to the fall line's SLIDE.back: the most footing first, never wider than it was or catchW)
      const as = span(Math.max(24, ex - TOWER.catchW), ex - SLIDE.back, joinL.length ? p.x : undefined);
      const bs = span(Math.min(width - 24, ex + TOWER.catchW), ex + SLIDE.back, joinR.length ? p.x + p.width : undefined);
      const widest = Math.max(TOWER.catchW, p.width);
      const ys = [p.y];
      if (!joinL.length && !joinR.length) {
        for (let y = served[k].y + HEAD; y <= served[k].y + most - 4; y += 10) if (Math.abs(y - p.y) > 2 && y < floorY - TOWER.hop) ys.push(y);
        ys.sort((a, b) => Math.abs(a - p.y) - Math.abs(b - p.y));
      }
      const at = all.indexOf(p);
      all.splice(at, 1);
      rooms = undefined;
      let done = false;
      for (const y of ys) {
        for (const a of y === p.y ? as : [...as, p.x]) {
          for (const b of y === p.y ? bs : [...bs, p.x + p.width]) {
            if (b - a < 60 || b - a > widest || (a === p.x && b === p.x + p.width && y === p.y) || !lands(a, b, y) || overlaps(a, b, y, p).length) continue;
            if (fair(a, b, y, lv.get(p) ?? 0, [...joinL, ...joinR]) < 0) continue;
            const q = { ...p, x: a, y, width: b - a } as Platform;
            if (openEnds([...all, q], floorY, most, width).length >= before.length) continue;
            p.x = a; p.y = y; p.width = b - a;
            out[k].x = a; out[k].y = y; out[k].w = b - a;
            done = true;
            break;
          }
          if (done) break;
        }
        if (done) break;
      }
      all.splice(at, 0, p);
      rooms = undefined;
    }
  }
}

/** how far a way down's catch bough (towerCatches rule 4) may lie along from the centre under an open end: at least `out` px of it
 *  past the end's fall line, the way he walks off (the centred bough has catchW / 2), and `back` px behind it (he steps 24 px past
 *  the lip before he drops) */
const SLIDE = { out: 60, back: 30 } as const;
/** how far a way down's piece may be run on at its own height onto sound wood its fall line falls short of (towerCatches rule 4c):
 *  12 steps of 10 px, as 4b runs one on past a throw column */
const RUN_ON = 120;

/** the down tower's mend (towerCatches mend): at most `steps` remedies kept and `checks` tried in all (each kept one takes a miss off the
 *  invariant, so it converges), the first `lines` fall lines of a miss read, and a new catch's widths, widest first (SLIDE keeps the least:
 *  out + back); remedy 4 trims at most `trimmed` of the tower's own pieces for one piece of wood, each to `trim` px at the least (a
 *  footing, as reLay keeps) */
/** a catch bough's kind: solid wood his height's plank (24 px), drawn as a branch, nothing else on it; a sealed piece (a gate) is never one */
const CATCH_KIND = JSON.stringify({ height: 24, style: 'branch', type: 'solid' });
const kindOf = (q: Platform): string => {
  const { id: _i, x: _x, y: _y, width: _w, tag: _t, drawX0: _a, drawX1: _b, ...rest } = q;
  const k: Record<string, unknown> = { ...rest, style: rest.style ?? 'branch' };
  return JSON.stringify(Object.fromEntries(Object.keys(k).sort().filter((n) => k[n] !== undefined).map((n) => [n, k[n]])));
};
/**
 * THE TRIM'S SEAMS MERGED (ENG-CATCH-m, R-165.573): a catch trimmed off a piece of wood at its height (fit) keeps the open span under
 * its fall line, and that span's trimmed end meets the piece it was trimmed off: one floor laid as two flush pieces. 1-4's middle bot
 * landing on such a 100 px remnant stopped dead at the seam (Easy 11 at 717-817 @8255, Normal 6 at 766-866 @5626, Normal 15 at 930-1030
 * @7422; ENG-CATCH-f box 7). Read as finally laid (the mend may have moved or trimmed either piece since), every seam still flush at one
 * top whose piece is a catch's kind is merged: the pieces it joins become ONE catch spanning them all, which takes the place of the
 * stage's own pieces among them (`into`). A seam with wood of another kind or another top stays, named (trimSeams). A MERGE IS LAID LIKE
 * ANY CATCH (ENG-CATCH-n): each group is kept, in turn, only where its merged catch passes `unfair` (the lay's own checks on a catch, by
 * name) and the lay as held with it (`held`: the down tower's invariant, going down) names no miss the lay without it does not; else
 * its seams stay, named by the check the merge fails.
 */
function mergeSeams(out: ReadonlyArray<{ x: number; y: number; w: number; level: number }>, laid: readonly Platform[], all: readonly Platform[], seams: ReadonlyArray<{ p: Platform; q: Platform }>, sealed: (p: Platform) => boolean,
  unfair: (x0: number, x1: number, y: number, L: number, but: ReadonlyArray<Platform>) => string | undefined, held: (cs: readonly Catch[]) => string[]): Catch[] {
  const at = (q: Platform) => { const j = laid.indexOf(q); return j >= 0 ? { x: out[j].x, y: out[j].y, w: out[j].w } : all.includes(q) ? { x: q.x, y: q.y, w: q.width } : undefined; };
  const up = new Map<Platform, Platform>();
  const root = (q: Platform): Platform => { let r = q; while (up.get(r) && up.get(r) !== r) r = up.get(r)!; return r; };
  for (const { p, q } of seams) {
    const P = at(p), Q = at(q);
    if (!P || !Q || !(Math.abs(P.x + P.w - Q.x) <= 1 || Math.abs(Q.x + Q.w - P.x) <= 1) || Math.abs(P.y - Q.y) > 1) continue;
    if (P.y !== Q.y || sealed(q) || kindOf(q) !== CATCH_KIND) { trimSeams.push(`seam: the trim's ${P.x}-${P.x + P.w} meets ${Q.x}-${Q.x + Q.w} at y ${P.y}: ${P.y !== Q.y ? `another top (y ${Q.y})` : 'another kind'}`); continue; }
    const a = root(p), b = root(q);
    if (a !== b) up.set(b, a);
  }
  const groups = new Map<Platform, Platform[]>();
  for (const q of up.keys()) { const r = root(q); groups.set(r, [...(groups.get(r) ?? [r]).filter((z) => z !== q), q]); }
  /** a group's merged catch, laid at its first laid piece's height and storey */
  const mergedOf = (g: readonly Platform[]): Catch => {
    const j = laid.findIndex((q) => g.includes(q));
    const spans = g.map((q) => at(q)!);
    const x0 = Math.min(...spans.map((s) => s.x)), x1 = Math.max(...spans.map((s) => s.x + s.w));
    const into = g.filter((q) => !laid.includes(q)).map((q) => q.id);
    return { x: x0, y: out[j].y, w: x1 - x0, level: out[j].level, ...(into.length ? { into } : {}) };
  };
  /** the lay with the groups kept so far merged (each at its first laid piece's place in the lay) */
  const kept = new Set<Platform>();
  const lay = (): Catch[] => {
    const done = new Set<Platform>(), res: Catch[] = [];
    laid.forEach((p, j) => {
      if (done.has(p)) return;
      const r = root(p), g = kept.has(r) ? groups.get(r) : undefined;
      if (!g) { res.push({ ...out[j] }); return; }
      for (const q of g) done.add(q);
      res.push(mergedOf(g));
    });
    return res;
  };
  let base = held(lay());
  for (const [r, g] of groups) {
    const c = mergedOf(g);
    let why = unfair(c.x, c.x + c.w, c.y, c.level, g);
    if (!why) {
      kept.add(r);
      const now = held(lay()), fresh = now.filter((l) => !base.includes(l));
      if (fresh.length) { kept.delete(r); why = `the down invariant (${fresh[0]})`; } else base = now;
    }
    if (why) {
      const pieces = g.map((q) => at(q)!).sort((u, v) => u.x - v.x).map((s) => `${s.x}-${s.x + s.w}`).join(' | ');
      trimSeams.push(`seam: the trim's ${pieces} at y ${c.y}: merged ${c.x}-${c.x + c.w} fails ${why}`);
    }
  }
  return lay();
}
/** the stage's own pieces less those a catch took the place of (Catch.into): the lay as the stage will hold it */
export function withoutMerged<T extends { id: number }>(platforms: readonly T[], cs: readonly Catch[]): T[] {
  const gone = new Set(cs.flatMap((c) => c.into ?? []));
  return gone.size ? platforms.filter((q) => !gone.has(q.id)) : [...platforms];
}
const MEND = { steps: 16, checks: 400, lines: 6, widths: [180, 160, 140, 120, 100, 90], trim: 60, trimmed: 3 } as const;
/** how far past a lip his middle is when he drops (offEnd's step: half his body and a margin) */
const LIP = 24;

/** a way down's no-slot lay (towerCatches, `slotted`): within `step` px in height of the wood beside it, a bough's gap to that wood
 *  is at most `walk` (a crack he walks across: under half his body, so his middle never leaves wood) or at least `clear` (his body,
 *  2 x BODY_HALF = 42 px, plus a 24 px margin: he steps 24 px past a lip before he drops, SLIDE.back's note) */
const SLOT = { step: 8, walk: 21, clear: 42 + 24 } as const;

/**
 * A WALLED end: going down, the end of the run of wood at height `y` (its end at `end`, stepping off toward `dir`) is no way off when
 * other wood, not level with it (past SLOT.step), lies within reach past that end (the engine's wall, below: he drops once his middle is
 * past the end) with its own body (its top to its underside) inside his (BODY_H over his feet): he walks into its side and stands
 * there. 28 px past an end, 8 px into his height, he goes by (the same lay's Normal 22, y 11421). ENG-DOWNBOT's catch across a
 * climb vine (stopVines) was laid 17 px from a 90 px log 73 px over it (the drafted 3-1 Normal 22) and flush with a bough 62 px over it
 * (Easy 37): handOn and the route stepped off that end, and the kid, the middle and the adult stood at it, turning, until rescued (the
 * rescue kinds 'a waist-high step ahead, a drop ahead, a trunk beside him', new on every x40 since the merge, ENG-DARK box 17).
 */
/** (R-165.672, ENG-WALL31-a) THE ENGINE'S REAL WALL (engine.ts "Solid ground blocks", physics.ts blockBeside): only a 'solid', unbroken
 *  piece at least WALL_H (50 px) thick stops him, and only with its body inside his (its top over his feet by more than 6 px, its
 *  underside under his head, BODY_H). A thinner bough is no wall: he walks through it (realPlay: a 40 px bough whose top is 31 px over
 *  his feet, flush with the end, does not stop him, he leaves at x 653.7 and falls; a 90 px log there stops him at x 696). It stops
 *  his middle WALL_HALF (19 px) short of its face, and he stands while his middle is within `hang` of the end (HANG.fall, Normal, the
 *  least: an end walled on Normal is walled on Easy too), so a face up to WALL_HALF + hang past the end walls it. The wall pass meets
 *  him with a frame's gravity already in his feet (WALL_SINK: PHYS.gravDown x dt^2, the larger step, 2.8 px at 30 fps; realPlay: a log
 *  whose underside is 1-2 px into his head does not stop him, 3 px does), so his head line is that much lower. Both read the FEWEST walls
 *  (the tower's rule for a fall that must be caught, HANG): an end the engine might walk him off is judged, never skipped.
 *  AND THE STEP ON (engine.ts platform collisions, onFloor): any wood whose top is within CATCH_DROP (14 px) over his feet, thin or
 *  thick, catches his feet as he walks into it (realPlay: a 24 or 40 px bough 9-15 px up steps him up; 18 px up he walks under it and
 *  falls), and he meets it while still on the run when it starts within his hang either side of the end (2 x hang): no way off there.
 *  reference/qa-reports/ENG-WALL31-a probe/wallfly.mts flies every shape. */
const WALL_SINK = Math.max(...SIM_DTS.map((dt) => PHYS.gravDown * dt * dt));
export function walledEnd(platforms: ReadonlyArray<Pick<Platform, 'x' | 'y' | 'width' | 'type'> & { height?: number; broken?: boolean }>, end: number, dir: -1 | 1, y: number, hang: number = HANG.fall): boolean {
  const past = (q: { x: number; width: number }, reach: number) => (dir < 0 ? q.x < end && q.x + q.width > end - reach : q.x < end + reach && q.x + q.width > end);
  return platforms.some((q) => !q.broken && q.y < y - SLOT.step && (
    // the wall that stops him (or hoists him onto its top: either way this end drops him nowhere)
    (q.type === 'solid' && (q.height ?? 24) >= WALL_H && q.y + (q.height ?? 24) > y + WALL_SINK - BODY_H && past(q, WALL_HALF.px + hang))
    // or wood whose top is within the floor's catch over his feet (CATCH_DROP): he steps up onto it before his middle leaves the end
    || (q.type !== 'fragile' && q.type !== 'bouncy' && q.y >= y - CATCH_DROP.px && past(q, 2 * hang))));
}

/**
 * A sealed piece's BAND (ENG-26n, 1-4 cause C): the box the lay keeps its own wood out of. Across its section's FULL width (`own`: the
 * section's own wood, a gate field's foot with its gateRun out at both ends, not the bough alone), from just under its level
 * (GATE_LEVEL, as towerGates reads level) up to a hop over it or the storey its own way on climbs to (the top of a vine standing on
 * it), whichever is higher. Wood of the lay's there roofs the gate: 1-4 Easy seeds 10 and 37 ran the next storey's bough on to the wall
 * over the whole gate, 281 px up (LEAP.up is 221), and three bots stood on the shut gate 30 s or more
 */
export function gateBand(g: Platform, own: readonly Platform[], vines: readonly Vine[]): { x0: number; x1: number; y0: number; y1: number } {
  const wood = own.length ? own : [g];
  const way = vines.filter((v) => v.vineType === 'tree_climb' && Math.abs(v.bottomY - g.y) <= 8 && v.x >= g.x - 4 && v.x <= g.x + g.width + 4 && v.topY < g.y);
  return {
    x0: Math.min(g.x, ...wood.map((q) => q.x)), x1: Math.max(g.x + g.width, ...wood.map((q) => q.x + q.width)),
    y0: Math.min(g.y - LEAP.up, ...way.map((v) => v.topY)) - 8, y1: g.y + GATE_LEVEL,
  };
}

/**
 * A tower's gates roofed or crowded by the lay, each by name (empty: none): any of the lay's own wood (`lay`: catches, bridges, run-ons
 * to a wall) inside a sealed piece's band (gateBand). types.ts SectionPiece.sealed promises the lay adds nothing level with a sealed
 * piece or within a hop of it; towerGates only judges whether the gate is PASSED, so this is the promise's own verdict
 */
export function towerGateRoofs(gates: ReadonlyArray<{ g: Platform; own: readonly Platform[] }>, lay: readonly Platform[], vines: readonly Vine[]): string[] {
  const R = Math.round;
  const out: string[] = [];
  for (const { g, own } of gates) {
    const b = gateBand(g, own, vines);
    const hit = lay.find((q) => q !== g && q.x < b.x1 - 2 && q.x + q.width > b.x0 + 2 && q.y >= b.y0 && q.y <= b.y1);
    if (hit) out.push(`tower: the shut gate at x ${R(g.x)}-${R(g.x + g.width)}, y ${R(g.y)} has the lay's wood in its band (x ${R(b.x0)}-${R(b.x1)}, y ${R(b.y0)}-${R(b.y1)}): the piece at x ${R(hit.x)}-${R(hit.x + hit.width)}, y ${R(hit.y)}`);
  }
  return out;
}

/** how far under a gate's top a piece still counts as level with it (px) */
const GATE_LEVEL = 30;

/**
 * A tower's shut gates passed, each by name (empty: none). `sealed`: the gate boughs (SectionPiece.sealed). With a gate shut he
 * cannot come up onto it from the vines under it, and the vine that stands on it is held down: so nothing at its level or over it
 * may be reached without it. Refused: any piece at the gate's level or higher (not the gate itself) that a jump reaches (LEAP,
 * generous) from the wood under the gate's level, or a HOP reaches from the top of a climbing vine he can get onto from that wood
 * (the vines hung under the gate above all: a bough beside the gate at its height is one hop from a field vine's top).
 */
export function towerGates(sealed: readonly Platform[], platforms: readonly Platform[], vines: readonly Vine[]): string[] {
  const out: string[] = [];
  const R = Math.round;
  for (const g of sealed) {
    const wood = platforms.filter((p) => p !== g && p.type !== 'bouncy');
    const under = wood.filter((p) => p.y > g.y + GATE_LEVEL);
    // (the vines he can get onto from that wood, but for the ones that stand on the gate: their tops are where a hop starts)
    const tops = vines.filter((v) => v.vineType === 'tree_climb' && !(Math.abs(v.bottomY - g.y) <= 8 && v.x >= g.x - 4 && v.x <= g.x + g.width + 4)
      && under.some((p) => v.x >= p.x - 30 && v.x <= p.x + p.width + 30 && p.y >= v.topY + 30 && p.y <= v.bottomY + 40));
    let hit: string | undefined;
    for (const b of wood) {
      if (b.y > g.y + GATE_LEVEL) continue;
      const v = tops.find((t) => leaps({ x: t.x - 1, y: t.topY, width: 2 }, b));
      const a = v ? undefined : under.find((p) => leaps(p, b));
      if (!v && !a) continue;
      hit = `the piece at x ${R(b.x)}-${R(b.x + b.width)}, y ${R(b.y)} is reached by a hop from ${v ? `the top of the vine at x ${R(v.x)}` : `the piece at x ${R(a!.x)}-${R(a!.x + a!.width)}, y ${R(a!.y)}`}`;
      break;
    }
    if (hit) out.push(`tower: the shut gate at x ${R(g.x)}-${R(g.x + g.width)}, y ${R(g.y)} is passed without opening it: ${hit}`);
  }
  return out;
}

/**
 * A tower's storeys skipped, each by name (empty: none): going up, for every turn, the wood at or under the ledge he leaves and
 * everything a jump reaches from it (LEAP, read generously; no vine) holds nothing as high as the storey the turn climbs to. So the
 * vine is the only way up, and the stage is played storey by storey in the order it was laid (no catch bough, hop or step is a
 * ladder). `turns`: each turn's vine x and the heights it joins. A way down is not judged here (its drops are towerFalls').
 */
export function towerSkips(turns: ReadonlyArray<{ x: number; from: number; to: number }>, platforms: readonly Platform[]): string[] {
  const wood = platforms.filter((p) => p.type !== 'bouncy');
  const out: string[] = [];
  for (const t of turns) {
    if (t.to >= t.from) continue;
    const seen = new Set(wood.filter((p) => p.y >= t.from - 1));
    const open = [...seen];
    let hit: Platform | undefined;
    while (open.length && !hit) {
      const a = open.pop()!;
      for (const b of wood) {
        if (seen.has(b) || !leaps(a, b)) continue;
        seen.add(b);
        open.push(b);
        if (b.y <= t.to + 1) { hit = b; break; }
      }
    }
    if (hit) out.push(`tower: the storey at y ${Math.round(t.to)} is reached from y ${Math.round(t.from)} by jumps alone (onto the piece at x ${Math.round(hit.x)}-${Math.round(hit.x + hit.width)}, y ${Math.round(hit.y)}): the vine at x ${Math.round(t.x)} is not the only way up`);
  }
  return out;
}

/**
 * Straight up at the top of every climbing vine lands him on the wood there, whichever way he faces (STAGE-RULES §1: straight up always
 * climbs; D46: the plain action lands, never only a mid-air correction). Read with the engine's own finder (vineTop.ts vaultSide and
 * ledgeOut, D19): each vine whose straight-up vault, facing either way, goes toward no wood it lands on, by name. Until 11-13 the
 * engine's finder never saw a cleared vine's bough, and 1-4's turn-backs vaulted him off the storey above (B14c).
 */
export function towerVaults(vines: readonly Vine[], platforms: readonly Platform[]): string[] {
  const out: string[] = [];
  for (const v of vines) {
    if (v.vineType !== 'tree_climb') continue;
    const f = ([1, -1] as const).find((face) => ledgeOut(v, platforms, vaultSide(v, platforms, face)) === 0);
    if (f === undefined) continue;
    const side = vaultSide(v, platforms, f);
    out.push(`tower: straight up at the top of the vine at x ${Math.round(v.x)} (y ${Math.round(v.topY)}), facing ${f > 0 ? 'right' : 'left'}, vaults him ${side > 0 ? 'right' : 'left'} onto no wood`);
  }
  return out;
}

/** the sound wood across a climb vine between its top and its foot, each pair (a body's 6 px in from the wood's ends, 10 px clear of the
 *  vine's top and foot: wood the vine merely stands on or hangs from is not across it) */
export function vineCuts(vines: readonly Vine[], platforms: readonly Platform[]): Array<{ v: Vine; p: Platform }> {
  const out: Array<{ v: Vine; p: Platform }> = [];
  for (const v of vines) {
    if (v.vineType !== 'tree_climb') continue;
    for (const p of platforms) if (p.type === 'solid' && p.x + 6 < v.x && p.x + p.width - 6 > v.x && p.y > v.topY + 10 && p.y < v.bottomY - 10) out.push({ v, p });
  }
  return out;
}

/**
 * Going down, a climb vine stops on the highest wood across it (the lead's ruling (b), ENG-DOWNBOT 11-25): a turn's drop is 347-351 px,
 * past TOWER.see, so towerCatches owes a catch under the end the vine hangs from, and the catch lay across the vine (247 cuts on 24 of
 * 24 drafted 3-1 rolls: a vine through a shelf). The catch is a landing on the way down: he climbs down onto it and walks off its end,
 * whose drop towerFalls holds within TOWER.see like every other end's.
 */
export function stopVines(vines: readonly Vine[], platforms: readonly Platform[]): void {
  for (const { v, p } of vineCuts(vines, platforms)) v.bottomY = Math.min(v.bottomY, p.y);
}

/** a way down's vines, each one wood lies across by name (empty: kept): the verdict 'a catch crosses a vine' (stopVines) */
export function towerVineCuts(vines: readonly Vine[], platforms: readonly Platform[]): string[] {
  return vineCuts(vines, platforms).map(({ v, p }) => `tower: a catch crosses a vine: the piece at x ${Math.round(p.x)}-${Math.round(p.x + p.width)}, y ${Math.round(p.y)} lies across the vine at x ${Math.round(v.x)} (y ${Math.round(v.topY)}-${Math.round(v.bottomY)})`);
}

/** the run of sound wood at height `y` that the span x0-x1 is part of: wood level with it (1 px), end to end (2 px) */
function runOf(solid: readonly Platform[], x0: number, x1: number, y: number): { a: number; b: number; y: number } {
  let a = x0, b = x1, grew = true;
  while (grew) {
    grew = false;
    for (const q of solid) if (Math.abs(q.y - y) <= 1 && q.x <= b + 2 && q.x + q.width >= a - 2 && (q.x < a || q.x + q.width > b)) { a = Math.min(a, q.x); b = Math.max(b, q.x + q.width); grew = true; }
  }
  return { a, b, y };
}

/**
 * Where stepping off the ends of the run of wood at (x0-x1, y) takes him, a body's width past each end, run after run he lands on:
 * 'ok' when he comes down onto wood at the storey's height `to` (2 px) before any landing below it; 'open' when none does but a drop
 * is past `most` (going down a catch is still owed there, towerCatches); else 'past' (every way off lands below the storey, or there
 * is none). `first`: the landings off the run's own ends (none: it runs wall to wall). `trail`: each way off he was followed along
 * (its fall line and the height he steps off at), in the order walked: where a landing at the storey's height would hand him on.
 */
export function handOn(platforms: readonly Platform[], x0: number, x1: number, y: number, to: number, width: number, most = Infinity): { state: 'ok' | 'open' | 'past'; run: { a: number; b: number; y: number }; first: Array<number | undefined>; trail: Array<{ x: number; y: number; dir: -1 | 1 }> } {
  const solid = platforms.filter((p) => p.type === 'solid');
  const run = runOf(solid, x0, x1, y);
  // (a walled end is no way off: walledEnd)
  const offs = (r: { a: number; b: number; y: number }) => [offEnd(r.a, -1, width), offEnd(r.b, 1, width)].filter((x, i): x is number => x !== null && !walledEnd(platforms, i ? r.b : r.a, i ? 1 : -1, r.y)).map((x) => ({ x, l: catchUnder(platforms, x, r.y, 100000) }));
  const first = offs(run).map((o) => o.l);
  const trail: Array<{ x: number; y: number; dir: -1 | 1 }> = [];
  let open = false;
  const todo = [run], seen = new Set([`${run.a} ${run.y}`]);
  for (let k = 0; k < todo.length && k < 60; k++) {
    for (const { x, l } of offs(todo[k])) {
      trail.push({ x, y: todo[k].y, dir: x < todo[k].a ? -1 : 1 });
      if (l === undefined) continue;
      if (l - todo[k].y > most) { open = true; continue; }
      if (Math.abs(l - to) <= 2) return { state: 'ok', run, first, trail };
      if (l > to + 2) continue;
      const q = platforms.find((p) => p.type !== 'fragile' && Math.abs(p.y - l) < 0.5 && x >= p.x && x <= p.x + p.width)!;
      const r = q.type === 'solid' ? runOf(solid, q.x, q.x + q.width, l) : { a: q.x, b: q.x + q.width, y: l };
      if (!seen.has(`${r.a} ${r.y}`)) { seen.add(`${r.a} ${r.y}`); todo.push(r); }
    }
  }
  return { state: open ? 'open' : 'past', run, first, trail };
}

/**
 * Going down, a stopped vine's catch hands him on to the turn's own storey (the lead's ruling on LAY finding 2, ENG-DOWNBOT 11-25):
 * the catch is the wood the vine stops on (stopVines) with any wood run on level with it, end to end; stepping off its ends, and on
 * off whatever he lands on, he comes down onto wood at the storey's height before he lands below it (handOn). A catch run on over
 * ALL of its storey sends him past it (normal 1: off the catch 581-1280 at y 11711 onto 11825, then 12062, past its storey 729-1144
 * at y 11889), so that storey's leg is skipped; a catch run on wall to wall has no way off.
 * Each turn whose catch hands him past its storey, by name (empty: kept). `turns`: each going-down turn's vine x and storeys.
 */
export function towerHandOns(turns: ReadonlyArray<{ x: number; from: number; to: number }>, platforms: readonly Platform[], width: number): string[] {
  return handOnMisses(turns, platforms, width).map((m) => m.line);
}

/** towerHandOns' misses: each with the catch, the turn's storey and the ways off he was followed along (handOn's trail) */
function handOnMisses(turns: ReadonlyArray<{ x: number; from: number; to: number }>, platforms: readonly Platform[], width: number): Array<{ line: string; c: Platform; turn: { x: number; from: number; to: number }; trail: Array<{ x: number; y: number; dir: -1 | 1 }> }> {
  const out: Array<{ line: string; c: Platform; turn: { x: number; from: number; to: number }; trail: Array<{ x: number; y: number; dir: -1 | 1 }> }> = [];
  const solid = platforms.filter((p) => p.type === 'solid');
  for (const t of turns) {
    if (!(t.to > t.from)) continue;
    // (the catch: the highest wood the vine stops on between its storeys, as vineCuts reads wood across a vine)
    const c = solid.filter((p) => p.x + 6 < t.x && p.x + p.width - 6 > t.x && p.y > t.from + 10 && p.y < t.to - 10).sort((a, b) => a.y - b.y)[0];
    if (!c) continue;
    const h = handOn(platforms, c.x, c.x + c.width, c.y, t.to, width);
    if (h.state === 'ok') continue;
    out.push({ c, turn: { x: t.x, from: t.from, to: t.to }, trail: h.trail, line: `tower: a catch passes its storey: the catch at x ${Math.round(h.run.a)}-${Math.round(h.run.b)}, y ${Math.round(c.y)}, where the vine at x ${Math.round(t.x)} stops, hands him past its storey at y ${Math.round(t.to)} (${h.first.length ? `off its ends he lands at y ${h.first.map((y) => (y === undefined ? 'nothing' : Math.round(y))).join(' and ')}, and never comes down at its storey's height` : 'it runs wall to wall: no way off'})` });
  }
  return out;
}

/** one miss of THE DOWN TOWER'S INVARIANT (downInvariant), by name: `line` is the verdict's own line; `piece` the wood it is of (the end's
 *  piece, or the turn's catch); `at` the fall lines a landing would mend (the end's, or every way off the catch he was followed along) */
export interface DownMiss { what: 'overlap' | 'drop' | 'gives' | 'pass' | 'lid'; line: string; piece?: Platform; at: Array<{ x: number; y: number; dir: -1 | 1 }>; turn?: { x: number; from: number; to: number } }

/**
 * THE DOWN TOWER'S INVARIANT (ENG-CATCH-c, R-165.534; D154): going down, no piece end's fall line drops him more than TOWER.see (his landing
 * is in view, D46: towerFalls), no piece gives way over a blind drop, no turn's catch hands him past the storey it serves (towerHandOns), and
 * nothing lies in his hop's room (towerLids), and no two pieces of solid wood overlap at one height (woodOverlaps). Read with the vines where the stage will hang them (clearClimbs: climbX) and stop them
 * (stopVines), so the lay (towerCatches, which keeps it) and the stage's verdict read one tower. Each miss by name; empty: kept.
 * `turns`: the column's turn vines by id, with the storeys each joins (pipeline.ts turns).
 */
export function downInvariant(platforms: readonly Platform[], vines: readonly Vine[], turns: ReadonlyArray<{ id: number; from: number; to: number }>, floorY: number, width: number): DownMiss[] {
  const hung = vines.map((v) => ({ ...v, x: climbX(v, platforms) }));
  stopVines(hung, platforms);
  // (no two pieces of solid wood overlap at one height, the stage's own and the catches alike: named FIRST, so a lay that any path
  //  leaves with one is refused by this name (towerCatches' guarantee), and the mend never keeps a remedy that lays one (it would not
  //  leave fewer misses). `put` and every move keep it by construction (ENG-CATCH-g: 303 pairs on 79 of 80 drafted 3-1s, then 0); this
  //  is the net under every path, the move paths' refusal included, which no toy reaches, ENG-CATCH-h)
  const out: DownMiss[] = woodOverlaps(platforms).map((line) => ({ what: 'overlap', line, at: [] }));
  for (const m of fallMisses('down', platforms, floorY, width)) out.push(m.x === undefined ? { what: 'gives', line: m.line, piece: m.p, at: [] } : { what: 'drop', line: m.line, piece: m.p, at: [{ x: m.x, y: m.p.y, dir: m.x < m.p.x ? -1 : 1 }] });
  const T = turns.flatMap((t) => { const v = hung.find((q) => q.id === t.id); return v ? [{ x: v.x, from: t.from, to: t.to }] : []; });
  for (const m of handOnMisses(T, platforms, width)) out.push({ what: 'pass', line: m.line, piece: m.c, at: m.trail, turn: m.turn });
  for (const line of towerLids(hung, platforms)) out.push({ what: 'lid', line, at: [] });
  return out;
}

/** every two pieces of solid wood that overlap at one height (|dy| <= 1, strictly along: end to end is none), each by name: two planks
 *  drawn over each other show an end cap in the middle of a plank (ENG-CATCH-g). Sorted by height, so each piece is read only against
 *  the wood within 1 px of its height (downInvariant runs on every lay and every try of the mend), ENG-CATCH-h */
export function woodOverlaps(platforms: readonly Platform[]): string[] {
  const S = platforms.filter((p) => p.type === 'solid').sort((a, b) => a.y - b.y || a.x - b.x);
  const out: string[] = [];
  for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length && S[j].y - S[i].y <= 1; j++) {
    const a = S[i], b = S[j];
    if (a.x < b.x + b.width && b.x < a.x + a.width) out.push(`tower: two pieces of solid wood overlap at one height: x ${Math.round(a.x)}-${Math.round(a.x + a.width)} and x ${Math.round(b.x)}-${Math.round(b.x + b.width)} at y ${Math.round(a.y)}`);
  }
  return out;
}

/** the room a hop or a climb-off needs over the wood it leaves (px): a plain jump's rise, his body and a bough's thickness. Going down
 *  nothing lies lower than this over a dip's lip (his hop across the dip lands on it, or he hits his head on it) or over a climb
 *  vine's top (a jump at the top lands on it, the climb-off vault hits it): towerLids. Seed 13 normal of drafted 3-1 laid a shelf
 *  108 px over a storey, its end 4 px past the dip's lip and roofing the next turn vine's top: a dead end in a jump's reach, and the
 *  kid and the adult stood under it until rescued (ENG-DOWNBOT) */
export const ROOF = Math.ceil(JUMP_RISE) + BODY_H + 24;
/** how far along past a dip's lip that room is kept (px): his run-up to the lip; and either side of a climb vine: his body on it (the
 *  half-width the engine snaps to the vine, vineTop.ts CLIMB_CLEAR's 21). A bough that ends past that beside the vine's top (normal 2:
 *  24 px past it, 18 px over its ledge) is not over his head */
const ROOF_SIDE = 30, BODY_HALF = 21;

/** the rooms (each `[x0, x1]` along, `y` the wood it is kept over) a hop or a climb-off needs: over every dip (two pieces level, 20-200 px
 *  apart, wood 20-150 px lower across the gap: the storey's hop) from ROOF_SIDE before the near lip to ROOF_SIDE past the far one, and
 *  over every climb vine's top, BODY_HALF either side of where it stands. `cleared`: the vines already stand off their boughs' faces
 *  (the stage, towerLids); else (the lay, towerCatches, before clearClimbs) each is read where clearClimbs will stand it (climbX) */
export function hopRooms(platforms: readonly Platform[], vines: readonly Vine[], cleared = true): Array<{ x0: number; x1: number; y: number; what: 'dip' | 'vine'; at: number }> {
  const out: Array<{ x0: number; x1: number; y: number; what: 'dip' | 'vine'; at: number }> = [];
  const solid = platforms.filter((p) => p.type === 'solid');
  for (const a of solid) {
    const ar = a.x + a.width;
    // (the nearest piece level with it to its right: the far lip)
    let b: Platform | undefined;
    for (const q of solid) if (q !== a && Math.abs(q.y - a.y) < 4 && q.x - ar > 20 && q.x - ar < 200 && (!b || q.x < b.x)) b = q;
    if (!b || solid.some((q) => q !== a && q !== b && Math.abs(q.y - a.y) < 4 && q.x < b!.x && q.x + q.width > ar)) continue;
    if (!solid.some((d) => d.y > a.y + 20 && d.y < a.y + 150 && d.x <= ar + 4 && d.x + d.width >= b!.x - 4)) continue;
    out.push({ x0: ar - ROOF_SIDE, x1: b.x + ROOF_SIDE, y: a.y, what: 'dip', at: ar });
  }
  for (const v of vines) {
    if (v.vineType !== 'tree_climb') continue;
    const x = cleared ? v.x : climbX(v, platforms);
    out.push({ x0: x - BODY_HALF, x1: x + BODY_HALF, y: v.topY, what: 'vine', at: x });
  }
  return out;
}

/** the room (hopRooms) wood at `x0-x1`, `y` lies in: over its wood by more than a step (4 px) and less than ROOF */
export function inRoom(rooms: ReturnType<typeof hopRooms>, x0: number, x1: number, y: number): ReturnType<typeof hopRooms>[number] | undefined {
  return rooms.find((r) => x0 < r.x1 && x1 > r.x0 && y < r.y - 4 && y > r.y - ROOF);
}

/**
 * Going down, his hop's room, each miss by name (empty: kept): two verdicts, read with the rooms the lay keeps (hopRooms, towerCatches):
 *   - 'a lid over a dip's lip': wood within ROOF over a dip's lip, ROOF_SIDE either way of it (his hop across lands on it or hits it);
 *   - 'a roof over a vine's top': wood within ROOF over a climb vine's top (a jump at the top lands on it, the climb-off hits it).
 */
export function towerLids(vines: readonly Vine[], platforms: readonly Platform[]): string[] {
  const out: string[] = [];
  const rooms = hopRooms(platforms, vines);
  for (const q of platforms) {
    if (q.type !== 'solid') continue;
    const r = inRoom(rooms, q.x, q.x + q.width, q.y);
    if (!r) continue;
    const at = `wood at x ${Math.round(q.x)}-${Math.round(q.x + q.width)}, y ${Math.round(q.y)}, lies ${Math.round(r.y - q.y)} px over`;
    out.push(r.what === 'dip' ? `tower: a lid over a dip's lip: ${at} the lip at x ${Math.round(r.at)} (y ${Math.round(r.y)}), in his hop (${ROOF} px)` : `tower: a roof over a vine's top: ${at} the top of the vine at x ${Math.round(r.at)} (y ${Math.round(r.y)}), in his climb-off (${ROOF} px)`);
  }
  return out;
}

/**
 * A tower's falls, each miss by name (empty: kept). Stepping off either end of any piece he can stand on, a body's width past it:
 *   - going UP, sound wood catches him within TOWER.fall px (STAGE-RULES §2 "Falls in climbs": a miss costs a storey, never the climb);
 *   - going DOWN, the drop is his way on, so its landing is in view before he commits: within TOWER.see px (D46: no blind fall);
 *   - a piece that gives way under him (a crumbling tile, a creaky limb) drops him onto sound wood inside the same limit.
 * `floorY`: the tower's floor (nothing is under it to catch; a piece standing on it is not judged).
 */
export function towerFalls(flow: 'up' | 'down', platforms: readonly Platform[], floorY: number, width: number): string[] {
  return fallMisses(flow, platforms, floorY, width).map((m) => m.line);
}

/** towerFalls' misses: each with its piece and, for an end, its fall line (x) */
function fallMisses(flow: 'up' | 'down', platforms: readonly Platform[], floorY: number, width: number): Array<{ line: string; p: Platform; x?: number }> {
  const most = flow === 'up' ? TOWER.fall : TOWER.see;
  const out: Array<{ line: string; p: Platform; x?: number }> = openEnds(platforms, floorY, most, width).map(({ p, x, drop, run }) => ({ p, x, line: flow === 'up'
    ? `tower: a ${run ? 'running walk-off' : 'fall'} off the piece at x ${Math.round(p.x)}-${Math.round(p.x + p.width)}, y ${Math.round(p.y)} drops ${drop === Infinity ? 'out of the tower' : `${Math.round(drop)} px`} (sound wood within ${TOWER.fall})`
    : `tower: a blind ${run ? 'running walk-off' : 'drop'} off the piece at x ${Math.round(p.x)}-${Math.round(p.x + p.width)}, y ${Math.round(p.y)}: ${drop === Infinity ? 'nothing under it' : `${Math.round(drop)} px to its landing`} (in view: within ${TOWER.see})` }));
  // (a piece that gives way under him, a crumbling tile or a creaky limb: where it drops him, at its middle and a body in from each
  // end, sound wood catches him inside the same limit)
  for (const p of platforms) {
    if (p.type !== 'fragile' || p.y >= floorY - 1) continue;
    const xs = p.width > 64 ? [p.x + 24, p.x + p.width / 2, p.x + p.width - 24] : [p.x + p.width / 2];
    const drop = Math.max(...xs.map((x) => { const land = catchUnder(platforms, x, p.y, 100000); return land === undefined ? Infinity : land - p.y; }));
    if (drop > most) out.push({ p, line: `tower: the piece at x ${Math.round(p.x)}-${Math.round(p.x + p.width)}, y ${Math.round(p.y)} gives way over ${drop === Infinity ? 'nothing' : `a ${Math.round(drop)} px drop`} (sound wood within ${most})` });
  }
  return out;
}

// ───────────────────────────── the order he meets things (D130, R-165.414) ─────────────────────────────

/** a place on a stage */
export interface Place { x: number; y: number }

/**
 * How far along a stage's way a place lies: on a stage with a route (a gen2 tower, a stage of legs) the px along the route
 * (routeAt), the order the engine takes flags in (flagFurther); on every other stage its x, exactly as every rule has always read
 * it. ONE measure for every "first" and "last" a rule picks: x is the order he meets things only while the stage runs one way, and
 * on a stacked out-and-back (2-7) the way home lies under the way out at the same x (D130).
 */
export function alongOf(stage: object | ((x: number, y: number) => number)): (x: number, y: number) => number {
  // (a measure already made, as a lay that holds its route but no stage yet: used as it is)
  if (typeof stage === 'function') return stage as (x: number, y: number) => number;
  const route = (stage as { gen2?: { tower?: { route?: Route } } }).gen2?.tower?.route;
  return route ? (x, y) => routeAt(route, x, y) : (x) => x;
}

/** where along the way he meets a thing: a place, or the places it spans (a pit's two lips), met at whichever he reaches first */
const metAt = (along: (x: number, y: number) => number, at: Place | readonly Place[]): number =>
  Array.isArray(at) ? Math.min(...(at as readonly Place[]).map((p) => along(p.x, p.y))) : along((at as Place).x, (at as Place).y);

/**
 * The thing he meets FIRST along the stage's way (alongOf): on a stage with no route the one with the least x, exactly as
 * `.sort((a, b) => a.x - b.x)[0]` picked it (a tie keeps the earlier in the list). `at` gives a thing's place, or the places it
 * spans (a drop's two lips: he meets it at the lip he reaches first, its x0 on a stage with no route).
 */
export function firstMet<T>(stage: object | ((x: number, y: number) => number), items: readonly T[], at: (t: T) => Place | readonly Place[]): T | undefined {
  const along = alongOf(stage);
  let best: T | undefined, bestS = Infinity;
  for (const t of items) { const s = metAt(along, at(t)); if (best === undefined || s < bestS) [best, bestS] = [t, s]; }
  return best;
}

/** The thing he meets LAST along the stage's way: on a stage with no route the one with the most x, as `.sort(by x).at(-1)` picked
 *  it (a tie keeps the later in the list). `at` as firstMet. */
export function lastMet<T>(stage: object | ((x: number, y: number) => number), items: readonly T[], at: (t: T) => Place | readonly Place[]): T | undefined {
  const along = alongOf(stage);
  let best: T | undefined, bestS = -Infinity;
  for (const t of items) { const s = metAt(along, at(t)); if (best === undefined || s >= bestS) [best, bestS] = [t, s]; }
  return best;
}

/** The things in the order he meets them along the stage's way (a new array; a stable sort, so ties keep their list order): on a
 *  stage with no route, `[...items].sort((a, b) => a.x - b.x)` exactly. */
export function inMetOrder<T>(stage: object | ((x: number, y: number) => number), items: readonly T[], at: (t: T) => Place | readonly Place[]): T[] {
  const along = alongOf(stage);
  return items.map((t) => [t, metAt(along, at(t))] as const).sort((a, b) => a[1] - b[1]).map(([t]) => t);
}

// ───────────────────────────── flags along the route ─────────────────────────────

/** Matt's flag rule's numbers (pipeline.ts ROLLED_FLAGS: one rule, the same numbers, on a run and on a tower) */
export interface FlagRule { first: number; min: number; max: number; last: number; before: number; clear: number }
export interface RouteFlag { x: number; y: number; s: number }

/**
 * Is flag `cp` further on than the place he holds (`cur`: a flag, or the spawn)? On a stage with a route (a gen2 tower) it is read
 * ALONG THE ROUTE, the px of way to each: x runs both ways in a tower and two flags may stand on one storey, where height (the
 * travel mode's own answer, stageModes.ts) calls neither further. Any other stage: its travel mode's answer, as ever. The engine
 * asks this when he touches a flag and when a run is resumed at one (engine.ts); levelCheck asks it of a tower's flag order.
 */
export function flagFurther(stage: object, mode: { further(cp: { x: number; y: number }, cur: { x: number; y: number }): boolean }, cp: { x: number; y: number }, cur: { x: number; y: number }): boolean {
  const route = (stage as { gen2?: { tower?: { route?: Route } } }).gen2?.tower?.route;
  return route ? routeAt(route, cp.x, cp.y) > routeAt(route, cur.x, cur.y) + 1 : mode.further(cp, cur);
}

/**
 * A tower's flags, Matt's rule measured ALONG THE ROUTE (D49; never x, which runs both ways in a tower; never height, which two
 * flags on one storey share: the engine takes them in the route's order, flagFurther): a flag before each hard
 * node (within `before` px of way ahead of it, `clear` or more ahead), none closer than `min` to the one before (`first` to the
 * start), then every span past `max` (`last` before the totem) split at the furthest spot in reach. `spots`: the clear runs of
 * wide main pieces a flag may stand on; `hard`: the route px where each hard node begins. Returned in the order he meets them.
 */
/** how far past a hard node's start a flag still counts as its flag (towerFlagBreaches' window [h - before, h + HARD_REACH]); the
 * placer falls back inside the same window, so placer and verdict read ONE number and cannot drift apart (R-165.617) */
export const HARD_REACH = 150;
export function towerFlags(route: Route, spots: ReadonlyArray<{ x0: number; x1: number; y: number }>, hard: readonly number[], rule: FlagRule, blocked: (x: number, y: number) => boolean = () => false): RouteFlag[] {
  const cands: RouteFlag[] = [];
  for (const sp of spots) {
    // (every 20 px of the run, and both its ends)
    const n = Math.max(1, Math.ceil((sp.x1 - sp.x0) / 20));
    for (let k = 0; k <= n; k++) {
      const xx = sp.x0 + ((sp.x1 - sp.x0) * k) / n;
      if (!blocked(xx, sp.y)) cands.push({ x: Math.round(xx), y: sp.y, s: routeAt(route, xx, sp.y) });
    }
  }
  cands.sort((a, b) => a.s - b.s);
  const flags: RouteFlag[] = [];
  const add = (c: RouteFlag) => { flags.push(c); flags.sort((a, b) => a.s - b.s); };
  const bestIn = (lo: number, hi: number): RouteFlag | undefined => {
    for (let k = cands.length - 1; k >= 0; k--) if (cands[k].s <= hi && cands[k].s >= lo) return cands[k];
    return undefined;
  };
  for (const h of hard) {
    if (h < rule.first + rule.clear) continue;
    // (`clear` or more ahead where a spot stands there; else the latest clear spot inside the check's own window, the respawn nearest the
    // hard part: where every spot before it lies in its last `clear` px, as 3-1's n10 cap-steps before n11. Blocked spots never enter `cands`)
    const c = bestIn(h - rule.before, h - rule.clear) ?? bestIn(h - rule.before, h + HARD_REACH);
    if (c) add(c);
  }
  for (let k = 0; k < flags.length; k++) if (flags[k].s - (k ? flags[k - 1].s : 0) < (k ? rule.min : rule.first)) { flags.splice(k, 1); k--; }
  for (let guard = 0; guard < 80; guard++) {
    const ss = [0, ...flags.map((f) => f.s), route.length];
    let k = -1;
    for (let i = 1; i < ss.length; i++) if (ss[i] - ss[i - 1] > (i === ss.length - 1 ? Math.min(rule.last, rule.max) : rule.max)) { k = i; break; }
    if (k < 0) break;
    const from = ss[k - 1], to = ss[k], last = k === ss.length - 1;
    const lo = k === 1 ? rule.first : from + rule.min;
    // (toward the totem the run's pass steps a `last` at a time; where no spot stands that near, the furthest inside `max` keeps the rule)
    const c = bestIn(lo, Math.min(from + (last ? Math.min(rule.last, rule.max) : rule.max) - 20, last ? to : to - rule.min)) ?? (last ? bestIn(lo, Math.min(from + rule.max - 20, to)) : undefined);
    if (!c) break;
    add(c);
  }
  return flags;
}

/** a tower's flags against the rule, each miss by name (empty: kept): pipeline.ts rolledFlagBreaches' lines, measured along the route */
export function towerFlagBreaches(route: Route, flags: ReadonlyArray<{ x: number; y: number }>, hard: ReadonlyArray<{ id: string; s: number }>, rule: FlagRule): string[] {
  const fs = flags.map((f) => ({ ...f, s: routeAt(route, f.x, f.y) })).sort((a, b) => a.s - b.s);
  if (!fs.length) return ['flags: none'];
  const R = Math.round;
  const out: string[] = [];
  if (fs[0].s < rule.first) out.push(`flags: the first ${R(fs[0].s)} px of way from the start (at least ${rule.first})`);
  if (fs[0].s > rule.max) out.push(`flags: the first ${R(fs[0].s)} px of way from the start (no span over ${rule.max})`);
  for (let k = 1; k < fs.length; k++) {
    const g = fs[k].s - fs[k - 1].s;
    if (g < rule.min || g > rule.max) out.push(`flags: ${R(g)} px of way apart after the flag at x ${R(fs[k - 1].x)}, y ${R(fs[k - 1].y)} (${rule.min}-${rule.max})`);
  }
  for (const h of hard) if (h.s >= rule.first + rule.clear && !fs.some((f) => f.s <= h.s + HARD_REACH && f.s >= h.s - rule.before)) out.push(`flags: none before the hard node ${h.id}, ${R(h.s)} px along the way (within ${rule.before} px)`);
  if (route.length - fs[fs.length - 1].s > rule.last) out.push(`flags: the last ${R(route.length - fs[fs.length - 1].s)} px of way from the exit (within ${rule.last})`);
  return out;
}
