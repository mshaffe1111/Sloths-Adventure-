/**
 * Level validator: proves a generated stage can be finished.
 *
 * It builds a graph of everything the player can stand on or hang from (platforms,
 * climbing vines, swinging lianas) and connects two nodes only if the real movement
 * rules (physics.ts, shared with the engine) allow the move with a safety margin.
 * Then it walks the graph from the spawn point and checks the exit, the checkpoints,
 * and the quota items are all reachable.
 */
import { mudDug } from './softMud.ts'; // (ENG-W6MUD)
import { dugView, dugWalls } from './dugView.ts';
import { faceView } from './faceView.ts';
import { stickView } from './stickInsect.ts'; // (ENG-W9FIRE)
import { floorOf, mothRides } from './mothReach.ts'; // (ENG-W5F)
import { bentTreeView } from './bentTreeView.ts'; // (ENG-STEPFOOT)
import { FERRY } from './ferry.ts'; // (DIRECT-64)
import { riseRides } from './riseReach.ts'; // (ENG-W5G)
import { swoopView } from './swoopView.ts'; // (ENG-SWIM)
import { troopView } from './troopView.ts'; // (ENG-W5E)
import { tideCheck } from './tideCheck.ts';
import { waysCheck } from './waysCheck.ts'; // (ENG-W6MUD)
import { dreamCheck } from './dreamCheck.ts'; // (DIRECT-65)
import { asLaid, isDeck, swimView } from './openWater.ts'; // (ENG-SWIM)
import { clawLinks, lianaRoots } from './clawReach.ts'; // (ENG-W6CLAW)
import { sunThrows } from './sunLeaves.ts'; // (ENG-W5T)
import { neighbourView } from './neighbours.ts'; // (ENG-W6HERD)
import { airOf, heldFaults, noWayBack, type Held } from './wayBack.ts'; // (ENG-W6HERD)
import { driftView } from './basketRow.ts'; // (ENG-W6BASKET)
import { chairView } from './chairWall.ts'; // (ENG-W6LIGHTS)
import { spireKindFaults } from './spire/spireKinds.ts';
import { spireDoorFaults } from './spire/spireDoor.ts';
import { netJoins, netsHeld, netTouches } from './net.ts';
import { goalCountsPetals } from './goals.ts';
import { dialsSetting, withSetting } from './settingDials.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import type { Difficulty } from './difficulty.ts';
import { builtOnArcs, linkArcs } from './gen2/reach.ts';
import type { Platform, Vine } from './types.ts';
import { isFalseLiana } from './vineSnake.ts';
import { HAND_REACH, HANG_DROP, ROPE_GRAB, ROPE_OVERLAP, ropeYAt } from './rope.ts';
import { lineHop } from './lineReach.ts';
import type { Rope } from './types.ts';
import type { Zone } from './zones.ts';
import { maxRise } from './protoCheck.ts';
import { airFrom, airWorld, FloodCache, plainWay, roomOn, wallIn, type AirWorld } from './airPath.ts';
import { flyBound, type AirBound, type AirMoves } from './airBound.ts';
import type { Waterfall } from './waterfalls.ts';
import { PAST_SHRINE } from './rules.ts';
import { flagFurther } from './gen2/tower.ts';
import { isKitSweeper } from './gen2/stillLay.ts';
import { checkRooms, kitSolved, patienceLocks, patienceSolved, type KitWall } from './puzzleCheck.ts';
import { friendsSolved } from './friends.ts';
import { fallsToDoor, type RoomRow } from './w5Rooms.ts';
import { beadLight } from './beadCheck.ts';
import { hopLimit, lianasOver, lianasOverLogs, onRiver } from './river.ts';
import { logCatches } from './gen2/riverLay.ts';
import { skillGuaranteedAt, skillHeldAt } from './skills.ts';
import { isEasy } from './difficulty.ts';
import { mossAt, mossFlagFault, mossPath, mossPickup, mossS, type MossPath, type MossRide } from './mossSlide.ts';
import { mossFlight, mossOutcomes, type ReachFloor } from './mossReach.ts';
import { idleTime, isDamaging, sporeClearTime, SPORE_CLEAR_MIN, isStatic, keepsClear, tideCrossTime, CRUMBLE_TILE_W, CRUMBLE_RUN_MAX, CRUMBLE_STEP, ZONE_BODY_UP } from './zones.ts';
import {
  PHYS,
  SAFE,
  JUMP_RISE,
  WALL_H,
  blockBeside,
  SIM_DTS,
  LAND_HALF,
  STAND_SIDE,
  HERO_WIDTH,
  FORGIVE,
  TAKEOFF_SLACK,
  airStep,
  canGrabSwing,
  chainWindow,
  easeAssist,
  isChain,
  flightReach,
  maxDropReach,
  reachBounce,
  reachBounceGlide,
  reachGlide,
  reachJump,
  reachJumpHeld,
  EASY_HOLD,
  reachMin,
  pressWindow,
  SWING,
  LETGO_FLIGHTS,
  swingGrab,
  swingSetup,
  swingStep,
  timedLaunch,
  TIMED,
  type AirBody,
} from './physics.ts';
import SLOT_KNOWN_JSON from './walkUnderSlot.known.json' with { type: 'json' };
import { SLOT, STEP_WALK, THIN_STEP, walkUnder } from './walkBand.ts';
import { asIfThere } from './comesAndGoes.ts'; // (ENG-W5H)
import { hallView } from './hallView.ts';
import { behindView } from './behindView.ts'; // (ENG-W5D)
import { hoardView } from './hoardView.ts'; // (ENG-W6MUD)
import { flipsView } from './flipsView.ts'; // (ENG-W5H)
import { climbView, throwReach } from './climbView.ts'; // (ENG-W6LEAF)
import { WOOD } from './woodVoice.ts';
import { coatView } from './coatView.ts'; // (ENG-W9HEAT)
import { stickLinks, stickTakes } from './stickReach.ts'; // (ENG-W6LEAF)
import { sleeperView, sleeperWalls } from './sleeperView.ts'; // (ENG-W6HERD)
import { wallOpeners, type Opener } from './wallOpeners.ts'; // (ENG-W6HERD)

type BeadRoomLight = NonNullable<ReturnType<typeof beadLight>>;
/** a stage's bead rooms, each with where its bead can light (none: no kit, or no bead in any room) */
const beadRoomsOf = (stage: GeneratedStage): BeadRoomLight[] => (stage.kit?.rooms ?? []).map((room, ri) => beadLight(room, ri, stage.platforms)).filter((b): b is BeadRoomLight => !!b);

export interface CheckResult {
  ok: boolean;
  errors: string[];
  stats: {
    platforms: number;
    reachablePlatforms: number;
    vines: number;
    maxGapUsed: number;
    swingEdges: number;
    climbEdges: number;
  };
  /** the ids of the platforms the player can get to (for placing things that must be reachable) */
  reachableIds: number[];
}

/**
 * The held jump's check (CheckOptions.hold): onto a face (a solid block 50 px or taller) the lip's hoist takes him from up to
 * FORGIVE.mantle (26 px) under its top once his rise is spent (engine.ts); the check counts this much of it, to spare
 */
export const HOLD_MANTLE = 16;

/** Fraction of the simulated maximum reach the validator still accepts. */
const MARGIN = 0.97;

/** the engine keeps the hero this far inside the world's left and right edges (engine.ts), and a ledge narrower than STAND_MIN is not somewhere to stand */
const STRIP_MARGIN = 20;
const STAND_MIN = 24;
/**
 * the warm air (4-7, glide.ts): the open leaf is lifted while his middle (32 px over his feet) is inside it, so at its top his feet hang
 * at most about this far under its top edge (32 px, and a dip each time the lift lets go); he must be this far inside it to be
 * carried; and a drift off it gives up this much of its reach (he starts it from anywhere across the air, already moving, so this is
 * only room to spare)
 */
const LIFT_HOVER = 36;
const LIFT_INSIDE = 30;
const LIFT_SLACK = 30;
/** two pickups closer than this overlap on the screen */
export const PICKUP_APART = 36;
/** the clear approach kept around the start, every flag and the exit: no animal's patch comes closer than this */
export const SAFE_APPROACH = 200;

/** is there standing floor at height y under the whole of x0..x1 (still pieces only, joined end to end within 2 px)? */
function floorUnder(plats: readonly Platform[], y: number, x0: number, x1: number): boolean {
  const spans = plats.filter((p) => Math.abs(p.y - y) < 3 && p.type !== 'moving' && p.type !== 'drift' && p.type !== 'fragile' && !p.broken)
    .map((p) => [p.x, p.x + p.width] as const).sort((a, b) => a[0] - b[0]);
  let at = x0;
  for (const [a, b] of spans) { if (a > at + 2) break; at = Math.max(at, b); if (at >= x1) return true; }
  return false;
}

const ext = (p: Platform): [number, number] =>
  p.type === 'moving'
    ? [(p.baseX ?? p.x) - (p.moveRange ?? 0), (p.baseX ?? p.x) + (p.moveRange ?? 0) + p.width]
    : p.type === 'drift' && p.drift
      ? [p.drift.x0, p.drift.x1] // a log is somewhere across its river; the generator keeps them evenly spaced (checked below)
      : [p.x, p.x + p.width];

const dxTo = (x0: number, x1: number, x: number) => (x < x0 ? x0 - x : x > x1 ? x - x1 : 0);

/**
 * Gemini G8: an Easy stage is finishable with a ~70% hold on every jump (no gap or step needs a full one). The stage given is the
 * Easy one (easyMode.ts easyStage); its errors, empty when it passes.
 */
export function easyHoldCheck(easy: GeneratedStage): string[] {
  return validateStage(easy, { hold: EASY_HOLD }).errors;
}

/**
 * the widest gap (px) a ~70% hold jumps from a to b at their heights (onto a face, with the lip's hoist, HOLD_MANTLE), as the Easy
 * check counts it; below 0: not at any gap (the rise is too much for it)
 */
export function heldMaxGap(a: Platform, b: Platform, allowDouble: boolean, arcs?: JumpArcs): number {
  const dy = a.y - b.y;
  const dyJ = b.type === 'solid' && b.height >= 50 && dy > 0 ? Math.max(0, dy - HOLD_MANTLE) : dy;
  const r = allowDouble ? Math.max(reachJumpHeld(dyJ, false), reachJumpHeld(dyJ, true)) : reachJumpHeld(dyJ, false);
  const closed = r < 0 ? -1 : r * MARGIN - TAKEOFF_SLACK;
  // (1-1, R-165.61: the flown gap of the moves that climb this rise, gen2/reach.ts; the closed form where it reaches further)
  return arcs ? Math.max(closed, arcGap(arcs, a, b, allowDouble)) : closed;
}
/** the flown arcs a 1-1 check links by (gen2/reach.ts linkArcs or lesserArcs): per move, the level gap lip to lip and the climb */
export interface JumpArcs { single: { gap: number; climb: { block: number; thin: number } }; double: { gap: number; climb: { block: number; thin: number } } }
/** the widest gap (px) a flown move crosses from a onto b: the level gap of the moves whose climb reaches b's top (block or thin), -1 for
 *  none. The flown table has level gaps only (reach.md §2), so a raised landing is credited the level gap of a move that climbs it */
export function arcGap(arcs: JumpArcs, a: Platform, b: Platform, allowDouble: boolean): number {
  const rise = a.y - b.y;
  const thin = !(b.type === 'solid' && b.height >= 50);
  let best = -1;
  for (const m of allowDouble ? [arcs.single, arcs.double] : [arcs.single]) if (rise <= (thin ? m.climb.thin : m.climb.block)) best = Math.max(best, m.gap);
  return best;
}
/**
 * the stages before 1-6 that count the double jump: the mixer's 1-1 teaches the second jump (its node 'teach double', mixer/stages.ts
 * SPEC_11) before any gap needs it, so it is in the player's kit from then on (the lead's ruling, 11-04)
 */
export const EARLY_DOUBLE: ReadonlySet<string> = new Set(['1-1']);
/** the validator's rule for whether a double jump may be counted on a stage: from stage 6 (1-6's practice spot), and EARLY_DOUBLE */
/** (packet E12 item 5: or on a stage that carries the fact, `doubleTaught`: gen2 sets it where the world's `lessons` say an EARLIER
 *  stage taught the double, pipeline.ts planBudget; never read off an id) */
export const doubleAllowed = (cfg: { worldIndex: number; miniIndex: number; doubleTaught?: boolean }) => !!cfg.doubleTaught || (cfg.worldIndex - 1) * 10 + cfg.miniIndex >= 6 || EARLY_DOUBLE.has(`${cfg.worldIndex}-${cfg.miniIndex}`);

/** a bouncy platform's reach: the plain bounce, or its own proven throw (ENG-W5D: Platform.throwV) */
const bounceReach = (a: Platform): ((dy: number, dbl: boolean) => number) => (a.throwUp ? (dy, dbl) => (dbl ? -1 : throwReach(a.throwUp!, dy)) : a.throwV ? (dy, dbl) => reachMin(dy, a.throwV!, PHYS.maxRun, dbl) : reachBounce);

/** Can the player get from platform a to platform b with jumps (and a double jump)? */
export function jumpOK(a: Platform, b: Platform, allowDouble = true, arcs?: JumpArcs): { ok: boolean; gap: number } {
  const [ax0, ax1] = ext(a);
  const [bx0, bx1] = ext(b);
  const gap = Math.max(0, bx0 - ax1, ax0 - bx1);
  // (1-1, R-165.61: given the flown arcs, they alone decide, never the closed form: gen2/reach.ts)
  if (arcs && a.type !== 'bouncy') { const g = arcGap(arcs, a, b, allowDouble); return { ok: g >= 0 && gap <= g, gap }; }
  const dy = a.y - b.y;
  const f = a.type === 'bouncy' ? bounceReach(a) : reachJump;
  const r = allowDouble ? Math.max(f(dy, false), f(dy, true)) : f(dy, false);
  return { ok: r >= 0 && gap <= r * MARGIN - TAKEOFF_SLACK, gap };
}

// ---- Swinging --------------------------------------------------------------

/**
 * Simulates running jumps off `a` into a liana, swinging, and letting go.
 * Returns, per landing platform id, how robust the move is (number of distinct
 * takeoff/steer lines that have a release window of at least 6 frames).
 */
export function swingLandings(
  a: Platform,
  v: Vine,
  dir: 1 | -1,
  platforms: Platform[],
  waterY: number,
  dbl = false
): Map<number, number> {
  return swingLandingsIn(a, v, dir, landingPack(v, platforms), waterY, dbl);
}

/**
 * The holds a liana's grip dial names (Vine.grip, gen2 LianaSwing.grip), as shares down it from the anchor (physics.ts pressWindow's
 * `grips`; undefined: its own two low holds). 'low': the foot only, the one hold a FAR gap flies from (1-6.md: 530-560 px out, top and
 * middle 0 ms). 'high': the top only (SWING.minLen down it, the highest he can hold), so a "hold high" gap is one the top still flies.
 */
export function gripsOf(grip: Vine['grip'], len: number): number[] | undefined {
  return grip === 'low' ? [0.95] : grip === 'high' ? [Math.min(1, SWING.minLen / Math.max(1, len))] : undefined;
}
/** the let-go flights from a liana with a grip dial (physics.ts LETGO_FLIGHTS: held, flicked, the double at three moments): the
 *  double's only where the stage allows it */
const gripFlights = (dbl: boolean) => (dbl ? LETGO_FLIGHTS : LETGO_FLIGHTS.filter((f) => f.dbl > 9));

/**
 * A liana with a grip dial (Vine.grip): he catches it from `a` as a running jump does (the plain check's catch), climbs to the hold the
 * dial names (straight up or down always climbs), and lets go as the engine plays a press (physics.ts pressWindow: the sweet spot, a
 * beat early or late, the let-go flights, the double where `dbl`). Each frame of one swing in which a press lands him on a platform is
 * a line for it, so 6 lines is a 200 ms window. The one reach the release window (gen2 lianaRelease) is sized by, so the two checks agree.
 * (A flight is asked about each platform in its own right: one that crosses a higher ledge's top on its way to a lower one counts for
 * both.)
 */
/** does a running jump off `a`'s edge (the way `dir`) catch liana `v`, as the plain check and the grip dial's catch it (a jump timed for it)? */
export function lianaCaught(a: Platform, v: Vine, dir: 1 | -1, waterY: number): boolean {
  const dt = SIM_DTS[0];
  const edge = dir === 1 ? a.x + a.width : a.x;
  const b: AirBody = { x: 0, y: 0, vx: 0, vy: 0 };
  for (let s = 0; s <= 90; s += 15) {
    b.x = edge - dir * s; b.y = a.y; b.vx = dir * PHYS.maxRun; b.vy = -PHYS.jumpV;
    for (let i = 0; i < 90; i++) {
      airStep(b, dt, dir, false);
      if (b.y > waterY + 40) break;
      if (canGrabSwing(b.x, b.y, v) && Math.abs(b.vx) > 25) return true;
    }
  }
  return false;
}
function gripLandings(a: Platform, v: Vine, dir: 1 | -1, pack: LandingPack, waterY: number, dbl: boolean): Map<number, number> {
  return lianaCaught(a, v, dir, waterY) ? heldLandingsIn(v, dir, pack, waterY, dbl, a.id) : new Map();
}

/**
 * The platforms he lands on from a liana he already HOLDS (caught off another liana: a chain, ENG-S5), climbing to the holds its grip dial
 * names (undefined: pressWindow's own two low holds) and letting go as the engine plays a press (pressWindow, the let-go flights, the
 * double where `dbl`): lines per platform, as gripLandings counts them (6 lines is a 200 ms window). `skip`: a platform left out.
 */
function heldLandingsIn(v: Vine, dir: 1 | -1, pack: LandingPack, waterY: number, dbl: boolean, skip?: number): Map<number, number> {
  const out = new Map<number, number>();
  const dt = SIM_DTS[0];
  // (pressWindow lets go toward +x: the other way, the platforms are mirrored about the vine)
  const grips = gripsOf(v.grip, v.bottomY - v.topY);
  const flights = gripFlights(dbl);
  for (let q = 0; q < pack.n; q++) {
    if (pack.id[q] === skip) continue;
    const top = pack.y[q], lx = pack.lx[q], rx = pack.rx[q];
    const ms = pressWindow(v, (c, _t, prevY) => {
      const x = dir === 1 ? c.x : 2 * v.x - c.x;
      return c.vy >= 0 && prevY <= top + 14 && c.y >= top && c.y <= waterY + 20 && x >= lx && x <= rx;
    }, flights, grips);
    const lines = Math.round(ms / (dt * 1000));
    if (lines > 0) out.set(pack.id[q], Math.max(out.get(pack.id[q]) ?? 0, lines));
  }
  return out;
}
/**
 * The setting's swing numbers (physics setTimedSwing: Easy's slower swing, wider sweet spot and longer grab), which every flight off a
 * liana reads: each cache of a flight's answer is keyed by them, so a Normal build's answers are never handed to an Easy build in the
 * same process, or back (R-165.244: the flights cache below was not, and a seed's stage changed with which setting was built before it)
 */
export const swingSettingKey = (): string => `${TIMED.period},${TIMED.grabX},${TIMED.sweetFrom},${TIMED.sweetTo}`;
/** heldLandingsIn, kept by everything a flight reads (the vine, the way, the water, the pack, the setting's swing), as swingLandingsIn */
function heldCached(v: Vine, dir: 1 | -1, pack: LandingPack, waterY: number, dbl: boolean): Map<number, number> {
  const key = `held|${JSON.stringify(v)}|${dir}|${waterY}|${dbl ? 1 : 0}|${swingSettingKey()}|${pack.n}|${pack.y.join(',')}|${pack.lx.join(',')}|${pack.rx.join(',')}|${pack.id.join(',')}`;
  const hit = FLIGHTS.get(key);
  if (hit) return new Map(hit);
  const out = heldLandingsIn(v, dir, pack, waterY, dbl);
  if (FLIGHTS.size >= FLIGHTS_MAX) FLIGHTS.clear();
  FLIGHTS.set(key, new Map(out));
  return out;
}
/** heldLandingsIn over a stage's platforms (gen2 lianaBand links a chain's last liana to its perch by it, the walk's own check) */
export function heldLandings(v: Vine, dir: 1 | -1, platforms: Platform[], waterY: number, dbl = false): Map<number, number> {
  return heldLandingsIn(v, dir, landingPack(v, platforms), waterY, dbl);
}
/**
 * A chain's catch (ENG-S5, 1-6 beat 4 "The chain"): the lines (frames of one swing, 6 = 200 ms) in which a press on liana A, from the
 * holds its grip dial names, puts his hands on B, the next liana, as it swings (physics chainWindow: the engine's press, B at the phase
 * the stage gives it). Both at the swings the stage gives them (swingSetup). The double where `dbl`.
 */
export function chainLines(A: Vine, B: Vine, dbl = false): number {
  // (pure: by everything the flight reads, the vines' swings and the setting's swing numbers, as physics chainPhase caches)
  const sw = (v: Vine) => `${v.x},${v.topY},${v.bottomY},${v.swingAmp},${v.swingPeriod},${v.swingPhase},${v.grip ?? ''}`;
  const key = `${sw(A)}|${sw(B)}|${dbl ? 1 : 0}|${swingSettingKey()}`;
  const hit = CHAINS.get(key);
  if (hit !== undefined) return hit;
  const lines = Math.round(chainWindow(A, B, gripFlights(dbl), gripsOf(A.grip, A.bottomY - A.topY)) / (SIM_DTS[0] * 1000));
  if (CHAINS.size >= FLIGHTS_MAX) CHAINS.clear();
  CHAINS.set(key, lines);
  return lines;
}
const CHAINS = new Map<string, number>();
/** a liana in a mirror (its swing half a period on): a leap to the left is flown as the leap to the right it is there (as heldLandings mirrors its platforms) */
const mirrored = (v: Vine): Vine => ({ ...v, x: -v.x, swingPhase: ((v.swingPhase ?? 0) + 0.5) % 1 });

/**
 * The platforms a flight from one liana can come down on, as flat number arrays sorted by height, so a falling body only looks at
 * the platforms inside the band it fell through (it used to be compared with every platform on every step).
 */
interface LandingPack {
  n: number;
  /** sorted by top (y), ascending */
  y: Float64Array;
  lx: Float64Array;
  rx: Float64Array;
  /** the platform's place in the original list: of two platforms hit in the same step the earlier one wins, as before */
  order: Int32Array;
  id: Int32Array;
  maxTop: number;
}

/**
 * Only platforms a flight from this liana can possibly come down on are packed (a speed-up that changes no result): a release
 * is at most 0.93 * the rope's length to the side of the vine and a leap covers at most 120 steps * 520 px/s, and it never rises
 * more than 152 px above a release point that hangs below the vine's top.
 */
/**
 * THE SOLDIERS' LINES' LINKS (World 4, 4-4 "Both Hands"; ENG-44A, the lead's ruling 12-15: the lines-over-the-white reach as the level
 * check's OWN function): a line over the white joins no two ledges (step 3b's rope), so each soldiers' line (Rope look 'line') is a node
 * of its own, `r<id>`, linked by flights:
 *   - a ledge -> a line: a standing jump from the ledge, under the line (or ROPE_GRAB past its end), puts his hands in the engine's catch
 *     band (12 px over the rope to 30 under) on the way up (flown by airStep, Jump held);
 *   - a line -> a ledge under it: Down lets go over it;
 *   - a line -> a line or a ledge: a hop off either end, either way (lineReach.ts lineHop: the engine's steps, tapped and held, the leaf
 *     where everyone has it), in the calm and, where a gust lane over that end blows that way, with its full push;
 *   - a line -> a hanging line (a swing liana) and back: the liana check's own flights (lianaCaught, heldLandings) with the line as a
 *     ledge at his feet's height while he hangs (HANG_DROP under it). NAMED APPROXIMATION: lianaCaught flies a RUNNING jump off that
 *     ledge's lip, not the hop off a line (230 px/s, 0.82 of a jump); the toys' real-engine tests (linesRow.test.ts) fly the true hop
 */
export function lineLinks(ropes: readonly Rope[], plats: readonly Platform[], lianas: readonly Vine[], zones: readonly Zone[], waterY: number, leaf: boolean, dbl: boolean): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  const lines = ropes.filter((r) => r.look === 'line');
  if (!lines.length) return out;
  const ledges = plats.filter((p) => !p.broken && (p.type === 'solid' || p.type === 'fragile'));
  const winds = zones.filter((z) => z.kind === 'wind');
  const rid = (r: Rope) => `r${r.id}`;
  // (his jump's top from a standing start, Jump held: how far over his feet his hands rise)
  const jump = { x: 0, y: 0, vx: 0, vy: -PHYS.jumpV };
  let top = 0;
  for (let i = 0; i < 60 && jump.vy < 0; i++) { airStep(jump, SIM_DTS[0], 0, true); top = Math.min(top, jump.y); }
  const handRise = -top + HAND_REACH;
  for (const r of lines) {
    for (const p of ledges) {
      const lo = Math.max(p.x, r.x0 - ROPE_GRAB), hi = Math.min(p.x + p.width, r.x1 + ROPE_GRAB);
      if (lo > hi) continue;
      const ry = ropeYAt(r, Math.max(r.x0, Math.min(r.x1, (lo + hi) / 2)));
      if (p.y - HAND_REACH > ry - 12 && p.y - handRise < ry + 30) out.push([`p${p.id}`, rid(r)]);
      if (p.y > ry + HANG_DROP - 4 && Math.max(p.x, r.x0) < Math.min(p.x + p.width, r.x1)) out.push([rid(r), `p${p.id}`]);
    }
    for (const dir of [1, -1] as const) {
      const x = dir > 0 ? r.x1 : r.x0;
      const pushes = [0, ...winds.filter((z) => z.dir === dir && x >= z.x0 && x <= z.x1 && r.y >= z.top && r.y <= z.bottom).map((z) => dir * z.force)];
      for (const wind of pushes) for (const hold of [0, 0.2, 0.4, 0.6, 3]) {
        const hit = lineHop(r, x, dir, { hold, leaf, wind }, { ropes: lines, ledges });
        if (hit) out.push([rid(r), 'rope' in hit ? rid(hit.rope) : `p${(hit.ledge as Platform).id}`]);
      }
    }
  }
  // (the hanging lines: a line is a ledge at his feet's height while he hangs from it, for the liana check's flights)
  const asLedge = (r: Rope): Platform => ({ id: -r.id, x: r.x0, y: r.y + HANG_DROP, width: r.x1 - r.x0, height: 10, type: 'solid' } as Platform);
  const pseudo = lines.map(asLedge);
  for (const v of lianas) {
    if (v.vineType !== 'swing_liana') continue;
    for (const r of lines) {
      const a = asLedge(r);
      if (a.x + a.width <= v.x + 40 && v.x - (a.x + a.width) < 520 && lianaCaught(a, v, 1, waterY)) out.push([rid(r), `v${v.id}`]);
      if (a.x >= v.x - 40 && a.x - v.x < 520 && lianaCaught(a, v, -1, waterY)) out.push([rid(r), `v${v.id}`]);
    }
    for (const dir of [1, -1] as const) {
      for (const [id, n] of heldCached(v, dir, landingPack(v, [...plats, ...pseudo]), waterY, dbl)) if (n >= 6) out.push([`v${v.id}`, id < 0 ? `r${-id}` : `p${id}`]);
    }
  }
  return out;
}

function landingPack(v: Vine, platforms: Platform[]): LandingPack {
  const dt = SIM_DTS[0];
  const reachX = 0.93 * Math.max(SWING.minLen, v.bottomY - v.topY) + 120 * dt * SWING.leapMax + LAND_HALF + 8;
  const list: Array<{ p: Platform; order: number }> = [];
  for (let i = 0; i < platforms.length; i++) {
    const p = platforms[i];
    if (p.broken || p.type === 'moving' || p.type === 'drift') continue;
    if (p.x + p.width >= v.x - reachX && p.x <= v.x + reachX && p.y >= v.topY - 200) list.push({ p, order: i });
  }
  list.sort((m, q) => m.p.y - q.p.y || m.order - q.order);
  const n = list.length;
  const pack: LandingPack = { n, y: new Float64Array(n), lx: new Float64Array(n), rx: new Float64Array(n), order: new Int32Array(n), id: new Int32Array(n), maxTop: -Infinity };
  for (let i = 0; i < n; i++) {
    const p = list[i].p;
    pack.y[i] = p.y;
    pack.lx[i] = p.x - LAND_HALF;
    pack.rx[i] = p.x + p.width + LAND_HALF;
    pack.order[i] = list[i].order;
    pack.id[i] = p.id;
    if (p.y > pack.maxTop) pack.maxTop = p.y;
  }
  return pack;
}

/** "no platform" in the flight results (platform ids can be negative: the generator tests a swing with two stand-in platforms, -1 and -2) */
const NO_LANDING = -2147483647;
const hitBuf = new Int32Array(100);

/**
 * swingLandingsIn's answers, by everything a flight reads (the ledge's edge and height, the vine, the way, the water, the pack, and the
 * setting's swing: swingSettingKey): the physics keeps no other state, so the same flight always lands the same, and lianaBand and the
 * petal pass ask the same flights again and again (8-5: one flight asked about five times over, 2026-10-31, the lead's idea). Bounded;
 * each answer handed out as a copy
 */
const FLIGHTS = new Map<string, Map<number, number>>();
const FLIGHTS_MAX = 4000;
function swingLandingsIn(a: Platform, v: Vine, dir: 1 | -1, pack: LandingPack, waterY: number, dbl = false): Map<number, number> {
  const key = `${a.x},${a.y},${a.width}|${JSON.stringify(v)}|${dir}|${waterY}|${v.grip && dbl ? 'dbl|' : ''}${swingSettingKey()}|${pack.n},${pack.maxTop}|${pack.y.join(',')}|${pack.lx.join(',')}|${pack.rx.join(',')}|${pack.order.join(',')}|${pack.id.join(',')}`;
  const hit = FLIGHTS.get(key);
  if (hit) return new Map(hit);
  const out = flightLandings(a, v, dir, pack, waterY, dbl);
  if (FLIGHTS.size >= FLIGHTS_MAX) FLIGHTS.clear();
  FLIGHTS.set(key, new Map(out));
  return out;
}
function flightLandings(a: Platform, v: Vine, dir: 1 | -1, pack: LandingPack, waterY: number, dbl = false): Map<number, number> {
  if (v.grip) return gripLandings(a, v, dir, pack, waterY, dbl);
  const out = new Map<number, number>();
  const dt = SIM_DTS[0];
  const edge = dir === 1 ? a.x + a.width : a.x;
  const { n, y: py, lx, rx, order, id: pids, maxTop } = pack;
  const b: AirBody = { x: 0, y: 0, vx: 0, vy: 0 };
  const fb: AirBody = { x: 0, y: 0, vx: 0, vy: 0 };

  for (let s = 0; s <= 90; s += 15) {
    b.x = edge - dir * s; b.y = a.y; b.vx = dir * PHYS.maxRun; b.vy = -PHYS.jumpV;
    let grabbed = false;
    for (let i = 0; i < 90 && !grabbed; i++) {
      airStep(b, dt, dir, false);
      if (b.y > waterY + 40) break;
      if (canGrabSwing(b.x, b.y, v) && Math.abs(b.vx) > 25) grabbed = true;
    }
    if (!grabbed) continue;

    for (const steer of [0, dir] as const) {
      const sw = swingGrab(b, v);
      for (let f = 0; f < 100; f++) {
        const pos = swingStep(sw, v, dt, steer);
        // release now: Tarzan leap toward the far side
        void pos;
        const l = timedLaunch(sw, dir);
        fb.x = pos.x; fb.y = pos.y; fb.vx = l.vx; fb.vy = l.vy;
        let landed = NO_LANDING;
        // the first platform (by height) that can still be hit: that band only moves down while the body falls
        let ptr = -1;
        for (let k = 0; k < 120 && landed === NO_LANDING; k++) {
          const prev = fb.y;
          airStep(fb, dt, dir, false);
          if (fb.y > waterY + 20) break;
          if (fb.vy >= 0) {
            if (ptr < 0) {
              let lo = 0, hi = n;
              while (lo < hi) { const mid = (lo + hi) >> 1; if (py[mid] < prev - 14) lo = mid + 1; else hi = mid; }
              ptr = lo;
            } else {
              while (ptr < n && py[ptr] < prev - 14) ptr++;
            }
            let bestOrder = 0x7fffffff;
            for (let q = ptr; q < n && py[q] <= fb.y; q++) {
              if (fb.x >= lx[q] && fb.x <= rx[q] && order[q] < bestOrder) { bestOrder = order[q]; landed = pids[q]; }
            }
            // falling below the lowest top there is: nothing is left to land on
            if (landed === NO_LANDING && fb.y > maxTop + 14) break;
          }
        }
        hitBuf[f] = landed;
      }
      // longest run of consecutive frames landing on the same platform
      let runId = NO_LANDING;
      let run = 0;
      const best = new Map<number, number>();
      for (let f = 0; f <= 100; f++) {
        const h = f < 100 ? hitBuf[f] : NO_LANDING;
        if (h !== NO_LANDING && h === runId) run++;
        else {
          if (runId !== NO_LANDING) best.set(runId, Math.max(best.get(runId) ?? 0, run));
          runId = h;
          run = h === NO_LANDING ? 0 : 1;
        }
      }
      for (const [id, r] of best) if (r >= 6) out.set(id, (out.get(id) ?? 0) + 1);
    }
  }
  return out;
}

// ---- Graph -----------------------------------------------------------------

/** how the check read one gust lane: the footing he crosses it on (platform ids, west to east) and, for each gap in it, the way he crosses
 *  it (travel 1 east, -1 west) from the hops each lip lies from the spawn on the check's own graph (a tie or an unreached lip: east) */
export interface WindLaneRead {
  x0: number; x1: number; dir: 1 | -1; footing: number[];
  gaps: Array<{ west: number; east: number; gap: number; hopsWest?: number; hopsEast?: number; travel: 1 | -1; tie: boolean; /** his takeoff lip's height */ lipY: number }>;
}

/** how the check treats a stage's falls and boulders (World 4) */
export interface CheckOptions {
  /**
   * false: the air test (airLedge, airClimb: airPath.ts) is not asked. ONLY a listed stage's REPLAY may pass it (gen2/pipeline.ts
   * buildRolledOn's two replay calls: a phone laying a plan the list already proved; the test was a quarter of 1-1's build there). The
   * search and every other check ask it, and seedlist --check lays each listed seed both ways and compares them part by part
   * (gen2/seedList.ts seedListBreaches), so a replay that ever differed is red there. gen2/replayAir.test.ts holds who passes it
   */
  air?: boolean;
  /** boulders to leave where they stand (platform ids): otherwise the check rolls a fall's boulder into its slot once he can get behind it */
  frozen?: ReadonlySet<number>;
  /** handed the graph the check walked last (its pieces of ground, its links, what was reached), for tests that ask more of it */
  inspect?: (g: CheckGraph) => void;
  /** handed how the check read each gust lane (its footing, and each gap's way across), for tests and reports that ask (ENG-WIND) */
  windLanes?: (lanes: WindLaneRead[]) => void;
  /**
   * walls that stand where they are (a puzzle room's shut gates, puzzleCheck.ts): like pouring water, no ground under one is somewhere to
   * stand and no jump or climb crosses it. Given, the stage's puzzle rooms are not checked again (this is one of their layouts).
   */
  walls?: readonly KitWall[];
  /**
   * a jump rises only this share of a full one (Easy: EASY_HOLD, a ~70% hold, Gemini G8): an Easy stage must be finishable without a
   * full-hold jump anywhere (easyHoldCheck). Unset: the full jump, as on Normal
   */
  hold?: number;
  /**
   * false: a stage's puzzle rooms are walked solved (kitSolved) but not each solved on its own (puzzleCheck checkRooms). For a caller
   * that reads only the reach (petalPass.ts judgeReach: which pickups are out of reach, whether the exit is): every room error is named
   * by its room, so none is a reach error, and the room solver was most of a room stage's build (8-3 about 0.9 s of 1.1 s, 2026-10-31)
   */
  rooms?: boolean;
  /**
   * false: no walk-under slot rule (ENG-SLOT). The generator's own rolls and repairs pass it: they judge a stage before its finish
   * (World 8's fungusTrunks lays the column under each step after the roll), and a new refusal there rerolls live layouts. The rule judges
   * finished stages only: a level's own test and tools/engine/slotcheck.ts (CI). Unset: on
   */
  slots?: boolean;
  /**
   * false: a floor is one piece from end to end also where a wall stands on it that he can't jump over (ENG-W6HERD, 12-24): he landed on its edge on this side of the wall and
   * went on from the other. True: such a wall parts it. Unset: on for a finished level judged whole, a level's own test and the gates; off for whoever builds with this check or reads
   * only a part of it (`rooms`, `slots` or `air` false, `walls` given): a new refusal there would lay live levels anew
   */
  parts?: boolean;
  /** who takes a wall down (wallOpeners.ts), read off the stage as laid before any view of it loses them; validateStage's own */
  openers?: readonly Opener[];
  /** the stage's bead rooms and where each one's bead can light (beadCheck.ts beadLight): handed by the puzzle-room path to its solved walk,
   *  which carries no kit (ENG-38C). Unset: read from the stage's own kit */
  beads?: () => BeadRoomLight[];
  /** 1-1 only (R-165.61, gen2 checkStage): the flown arcs (gen2/reach.ts linkArcs). A level jump (the landing no more than 20 px up) is
   *  linked when a flown move crosses it, besides the closed form; every other stage passes none and links exactly as before */
  arcs?: JumpArcs;
  /** the walk begins here, his feet, and not where he comes in (ENG-W6MUD: where a tide found him, tideCheck.ts) */
  from?: { x: number; y: number };
  /** what stands on a floor and parts it in this walk: the plug he has not dug yet (ENG-W6MUD, tideCheck.ts) */
  whole?: readonly KitWall[];
}

/** the graph a check walked: every piece of ground (a platform, less what a boulder or pouring water covers), the links, what was reached */
export interface CheckGraph {
  plats: readonly Platform[];
  adj: ReadonlyMap<string, ReadonlySet<string>>;
  key: (p: Platform) => string;
  seen: ReadonlySet<string>;
  /** where a boulder stood in that walk (one the check rolled is in its slot) */
  boulderX: (id: number) => number;
  /** the falls pouring in that walk */
  pouring: readonly Waterfall[];
  /** the floors he can come to with no way from them to any of `goals` (keys): wayBack.ts (ENG-W6HERD) */
  noWayBack: (goals: readonly string[]) => Held[];
  /** a level whose water moves (tideCheck.ts): each of its walks alone, the first from the start, and what he does in one that leads to the next. Joined in one graph (above) he could
   *  use the water of a wheel he has not turned (routeTime.ts reads the way he really goes) */
  states?: readonly CheckState[];
}
export interface CheckState { g: CheckGraph | null; /** the floor he stands on as it begins (its key) */ start: string | null; opens: Array<{ /** the floor he does it from */ key: string; at: { x: number; y: number }; name: string; to: number }> }

/** his body, against the water: half its width, its height, and how far over the ground he took off from a jump can carry his head */
/**
 * The air test's reach by height (airBound.ts: flown on the engine's own air step, by the setting, the help and whether the stage counts the leaf)
 * and its floods, by the moves it reads (validateStageOn), the most recently used last. ENG-AIRFAST2:
 * bounded (the lead, 12-20 4:07 PM): at most AIR_REACH_KEEP move sets are kept (their flown tables, and kept floods at most AIR_FLOOD_ROWS rows),
 * the least recently used dropped first; a dropped one is filled again when asked, the same numbers. A stage's own arcs are not in the
 * key (they were, and every stage's arcs kept another 1 MB for the session): they are put on at the lookup.
 */
interface AirReachSet {
  /** the move set's key (airReachFor) and its furthest flights */
  key: string;
  bound: AirBound;
  /** the floods asked of this move set (airPath.ts FloodCache: by everything a flood reads, its reach by kind and arcs) */
  floods: FloodCache;
  /** ENG-LOADFAST: by this set's arcs and another reach's (airAgrees), the heights where the two are proven the same number: [lo, hi,
   *  stopLo, stopHi] (lo..hi both in, empty when lo > hi; stopLo, stopHi the nearest heights proven to differ, never passed). At most
   *  AIR_AGREE_KEEP kept, the oldest dropped */
  agree: Map<string, { with: AirReachSet; at: number[] }>;
}
const AIR_REACH = new Map<string, AirReachSet>();
export const AIR_REACH_KEEP = 4;
/** the rows of kept floods a move set holds (a flood ~180 bytes a row after it has flooded: 3-1's 512 kept floods held +36 MB) */
export const AIR_FLOOD_ROWS = 16384;
/** how many move sets the air test holds now, their reach arrays' bytes and their floods (levelCheckAirReach.test.ts) */
export const airReachHeld = (): { keys: number; bytes: number; floods: number; floodRows: number; aliases: number; agrees: number; recent: number } => {
  let floods = 0, floodRows = 0, aliases = 0, agrees = 0;
  for (const e of AIR_REACH.values()) { floods += e.floods.size; floodRows += e.floods.heldRows; aliases += e.floods.aliasCount; agrees += e.agree.size; }
  let bytes = 0;
  for (const e of AIR_REACH.values()) bytes += e.bound.bytes;
  return { keys: AIR_REACH.size, bytes, floods, floodRows, aliases, agrees, recent: AIR_RECENT.length };
};
function airReachFor(moves: AirMoves): AirReachSet {
  // (a held jump, CheckOptions.hold, is never longer in the air than the full one: the held walk asks the same flights)
  const key = `${moves.setting}|${moves.assist}|${moves.glide}`;
  let m = AIR_REACH.get(key);
  if (m) { AIR_REACH.delete(key); AIR_REACH.set(key, m); return m; }
  while (AIR_REACH.size >= AIR_REACH_KEEP) {
    const k = AIR_REACH.keys().next().value as string;
    const gone = AIR_REACH.get(k)!;
    AIR_REACH.delete(k);
    // (nothing else holds a dropped set: the recent reaches and the other sets' agreements let it go with it)
    for (let i = AIR_RECENT.length - 1; i >= 0; i--) if (AIR_RECENT[i].set === gone) AIR_RECENT.splice(i, 1);
    for (const e of AIR_REACH.values()) for (const [id, r] of e.agree) if (r.with === gone) e.agree.delete(id);
  }
  AIR_REACH.set(key, (m = { key, bound: flyBound(moves), floods: new FloodCache(AIR_FLOOD_ROWS), agree: new Map() }));
  return m;
}
/** the air test's reach at a height: how far from the take-off the furthest flight the set allows is there (airBound.ts), -1 none: a
 *  function of the set, the kind and the arcs only (a kept flood calls it after its check). A height between two whole px reads the lower */
function airReach(e: AirReachSet, kind: 'ledge' | 'climb', arcGap: number, dy: number): number {
  return airReachEff(e, kind, arcGap, Math.floor(dy));
}
/** a reach the air test asks: a move set and the stage's arcs (airReach) */
interface AirReachOf { set: AirReachSet; arcGap: number }
/** the reach at a whole height as airReach answers it (the stage's arcs put on at the lookup: flown too, and shorter) */
const airReachEff = (e: AirReachSet, kind: 'ledge' | 'climb', arcGap: number, d: number): number => {
  const r = e.bound[kind].at(d);
  return d <= 20 && arcGap > r ? arcGap : r;
};
export const AIR_AGREE_KEEP = 8;
/**
 * ENG-LOADFAST: is reach `o`'s the same number as reach `b`'s at every whole height from lo to hi (whole px as airReach reads them)? A flood
 * reads its reach only at heights in that span (airPath.ts airFrom: 0, the bottom's, and each row's, all between its bottom and its top),
 * so where the two agree the flood is the same flood, whichever made it. Each height is compared once (a run outward from 0, stopped for
 * good at the first height they differ). 1-1 Easy: the full walk without the arcs (easyMode.ts easyHoldSoften) asks the floods the
 * petal pass's walk with them just made (the flown bound is past every arc at every height), and the held walk is the full walk's own set.
 */
function airAgrees(o: AirReachOf, b: AirReachOf, kind: 'ledge' | 'climb', lo: number, hi: number): boolean {
  lo = Math.floor(lo);
  hi = Math.floor(hi);
  if (!(lo <= 0 && hi >= 0)) return false;
  const e = o.set;
  const id = `${kind}|${o.arcGap}|${b.arcGap}|${b.set.key}`;
  let rec = e.agree.get(id);
  if (!rec || rec.with !== b.set) {
    while (e.agree.size >= AIR_AGREE_KEEP) e.agree.delete(e.agree.keys().next().value as string);
    e.agree.set(id, (rec = { with: b.set, at: [1, 0, -Infinity, Infinity] }));
  }
  const a = rec.at;
  const same = (d: number) => airReachEff(e, kind, o.arcGap, d) === airReachEff(b.set, kind, b.arcGap, d);
  if (a[0] > a[1]) {
    if (!same(0)) { a[2] = 0; a[3] = 0; return false; }
    a[0] = 0;
    a[1] = 0;
  }
  while (a[0] > lo) {
    if (a[0] - 1 <= a[2]) return false;
    if (!same(a[0] - 1)) { a[2] = a[0] - 1; return false; }
    a[0]--;
  }
  while (a[1] < hi) {
    if (a[1] + 1 >= a[3]) return false;
    if (!same(a[1] + 1)) { a[3] = a[1] + 1; return false; }
    a[1]++;
  }
  return true;
}
/** @internal (levelCheckAirReach.test.ts) a reach made from its flights and a stage's arcs, kept by no check */
export const airReachOfBound = (key: string, bound: AirBound, arcGap = -Infinity): AirReachOf => ({ set: { key, bound, floods: new FloodCache(1), agree: new Map() }, arcGap });
/** @internal (the same test) airAgrees, and a reach's number at a height as a flood reads it */
export const airAgreeProbe = airAgrees;
export const airReachProbe = (o: AirReachOf, kind: 'ledge' | 'climb', d: number): number => airReach(o.set, kind, o.arcGap, d);
/** the reaches the last checks kept floods by (at most AIR_RECENT_KEEP, the latest last): a check's flood may be one of theirs
 *  (airAgrees) */
const AIR_RECENT: AirReachOf[] = [];
const AIR_RECENT_KEEP = 2;
const sameReach = (a: AirReachOf, b: AirReachOf) => a.set === b.set && Object.is(a.arcGap, b.arcGap);
/** the reaches other than `o` that floods were kept by lately, the latest first */
const airRecent = (o: AirReachOf): AirReachOf[] => AIR_RECENT.filter((r) => !sameReach(r, o)).reverse();
/** floods are kept by reach `o` now: it is the latest */
function airKeptBy(o: AirReachOf): void {
  const at = AIR_RECENT.findIndex((r) => sameReach(r, o));
  if (at === AIR_RECENT.length - 1 && at >= 0) return;
  if (at >= 0) AIR_RECENT.splice(at, 1);
  AIR_RECENT.push(o);
  while (AIR_RECENT.length > AIR_RECENT_KEEP) AIR_RECENT.shift();
}
/** airReach as a flood's reach (made here, outside any check, so a kept flood holds nothing of the check that made it) */
const airReachFn = (e: AirReachSet, kind: 'ledge' | 'climb', arcGap: number) => (dy: number): number => airReach(e, kind, arcGap, dy);
/**
 * ENG-AIRQUICK: the ledge answers of the last worlds walked (airLedge), so a walk over the same pieces, strip and reach asks nothing twice
 * (of 1-1's walks 47 in 107 are one the build has just made: the check after the build's own). An answer is a function of what is
 * compared here and of nothing else: every piece's place, size and kind as the air test reads them, in the walk's order, the strip, the
 * move set and the arcs. At most AIR_TOLD_KEEP worlds, none of more than AIR_TOLD_PIECES pieces (a byte a pair: 256 KB in all).
 */
interface AirTold { reach: string; lo: number; hi: number; nums: Float64Array; told: Uint8Array }
const AIR_TOLD: AirTold[] = [];
export const AIR_TOLD_KEEP = 4, AIR_TOLD_PIECES = 256;
/** what the air test reads of a piece besides its place and size: solid, broken, a boulder, a lift's or a wheel's stop, one that goes */
const airKind = (p: Platform): number => (p.type === 'solid' ? 1 : 0) | (p.broken ? 2 : 0) | (p.push ? 4 : 0) | (p.lift || p.wheel ? 8 : 0) | (p.type === 'moving' || p.type === 'drift' ? 16 : 0);
/** @internal the answers kept for this world (made empty the first time), or null: too many pieces */
export function airTold(pieces: readonly Platform[], lo: number, hi: number, reach: string): Uint8Array | null {
  const n = pieces.length;
  if (!n || n > AIR_TOLD_PIECES) return null;
  const nums = new Float64Array(n * 5);
  for (let i = 0, k = 0; i < n; i++) { const p = pieces[i]; nums[k++] = p.x; nums[k++] = p.y; nums[k++] = p.width; nums[k++] = p.height; nums[k++] = airKind(p); }
  for (let e = AIR_TOLD.length - 1; e >= 0; e--) {
    const w = AIR_TOLD[e];
    if (w.nums.length !== nums.length || w.lo !== lo || w.hi !== hi || w.reach !== reach) continue;
    let k = 0;
    while (k < nums.length && nums[k] === w.nums[k]) k++;
    if (k < nums.length) continue;
    AIR_TOLD.splice(e, 1);
    AIR_TOLD.push(w);
    return w.told;
  }
  while (AIR_TOLD.length >= AIR_TOLD_KEEP) AIR_TOLD.shift();
  const w = { reach, lo, hi, nums, told: new Uint8Array(n * n) };
  AIR_TOLD.push(w);
  return w.told;
}
const BODY_HALF = 16;
const BODY_H = 48;
let headRise = 0;
const riseAll = () => headRise || (headRise = maxRise() + 26 + BODY_H);

/** World 4's falls (proto.w4.falls); a curtain (veil, 4-5) is somewhere to stand behind, not a wall */
const wallFalls = (stage: GeneratedStage): Waterfall[] =>
  ((stage as { proto?: { w4?: { falls?: Waterfall[] } } }).proto?.w4?.falls ?? []).filter((w) => !w.veil);

/** a fall of World 4 that pours now: a plug fall until its boulder sits in the slot, any fall with no rhythm always (a surge goes quiet on
 * its own, so it is a wait, not a wall) */
export const fallPours = (w: Waterfall, boulderX: (id: number) => number | undefined): boolean => {
  if (w.veil) return false;
  if (w.plug) {
    const x = boulderX(w.plug.platformId);
    return x === undefined || x < w.plug.atX - 2;
  }
  return !w.surge;
};

/** [a, b) spans less [x0, x1) */
function cutSpans(spans: Array<[number, number]>, x0: number, x1: number): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (const [a, b] of spans) {
    if (x1 <= a || x0 >= b) {
      out.push([a, b]);
      continue;
    }
    if (x0 > a) out.push([a, x0]);
    if (x1 < b) out.push([x1, b]);
  }
  return out;
}

/**
 * validateStage as the game judges the stage (INT-1-1): on 1-1 with the flown arcs of its own setting (gen2/reach.ts linkArcs, the
 * boundary builtOnArcs: a stage gen2 built, never an id alone; stageGenerator.ts finishReach and the pipeline pass the same), every other stage the closed form, unchanged. The
 * tests that ask "is this shipped stage beatable" ask it this way; validateStage alone on 1-1 reads its 253-256 px double test gaps as
 * past reach (the closed form never flew them)
 */
export function validateAsJudged(stage: GeneratedStage, opts: CheckOptions = {}): CheckResult {
  if (!builtOnArcs(stage)) return validateStage(stage, opts);
  const d = (stage as { gen2?: { budget?: { difficulty?: Difficulty } } }).gen2?.budget?.difficulty ?? 'normal';
  // (on its own setting's dials too, the swing its lianas are flown on: settingDials.ts, R-165.251)
  return withSetting(d, () => validateStage(stage, { ...opts, arcs: opts.arcs ?? linkArcs(d, stage.config.id) }));
}

/**
 * validateStage on the stage's own setting's dials when it carries one (a gen2 stage's budget: settingDials.ts, R-165.251): its lianas
 * are flown on the swing it is played on, whoever asks (a test or tool judging an Easy stage on Normal's swing judged a stage no one
 * plays: 7-9 layout 2's Easy read as unfinishable). Inside a build the dials are already the stage's (R-165.258), so it changes nothing there.
 */
export function validateStage(stage: GeneratedStage, opts: CheckOptions = {}): CheckResult {
  opts = { ...opts, parts: opts.parts ?? (opts.rooms !== false && opts.slots !== false && opts.air !== false && !opts.walls) };
  if (opts.parts && !opts.openers) opts.openers = wallOpeners(stage);
  // (a level with a tide is walked as the water lies, and again after each thing that moves it: ENG-W6MUD, tideCheck.ts)
  if (stage.tides?.length || stage.tanks?.length || (stage.buckets?.length && !opts.from /* (one of its own walks: it keeps its buckets, for the shelves he walks in under) */)) return tideCheck(stage, opts, validateStage);
  // (a tower where his friend goes the other way: each stone only while it is there, waysCheck.ts, ENG-BOTS2)
  if (stage.ways?.length) return waysCheck(stage, opts, validateStage, (st) => walkUnderSlotsAll(st).filter((q) => !SLOT_KNOWN.has(q.id)));
  // (two worlds on one tree: each walked as it stands, the flowers the way between, dreamCheck.ts, DIRECT-65)
  if (stage.dream) return dreamCheck(stage, opts, validateStage, (a, b) => jumpOK(a, b).ok, (st) => walkUnderSlotsAll(st).filter((q) => !SLOT_KNOWN.has(q.id)));
  // (steps and pads that come and go are a way on, and only those: comesAndGoes.ts, ENG-W5H)
  stage = asIfThere(stage);
  stage = coatView(stage); // (ENG-W9HEAT: who sleeps in his coat is a step, where he will lie: coatView.ts)
  stage = climbView(stage); // (ENG-W6LEAF: the stones that climb with him, and the noses that sneeze: climbView.ts)
  stage = behindView(stage); // (ENG-W5D: the seesaws that throw him and the buds that open, behindView.ts)
  stage = hoardView(stage); // (ENG-W6MUD: the doors his things open and the ropes he lets down, hoardView.ts)
  stage = flipsView(stage); // (ENG-W5H: the walls that carry him from road to road, flipsView.ts)
  stage = sleeperView(stage); // (ENG-W6HERD: the rooms of the stones that sleep, played through as they are laid: sleeperView.ts)
  if (stage.rollers?.length) { const whole = sleeperWalls(stage); if (whole.length) opts = { ...opts, whole: [...(opts.whole ?? []), ...whole] }; }
  stage = swimView(neighbourView(driftView(stage))); // (ENG-SWIM: clear water is a floor to him, openWater.ts; ENG-W6HERD: and the backs that carry him, neighbours.ts; ENG-W6BASKET: and the raft that drifts)
  stage = swoopView(stage); // (ENG-SWIM: a flight, flown: swoopView.ts)
  stage = bentTreeView(stage as never) as never; // (ENG-STEPFOOT: trees that throw him, thrown: bentTreeView.ts)
  stage = stickView(stage); // (ENG-W9FIRE: a branch that is somebody and walks, with him on it: stickInsect.ts)
  stage = troopView(stage); // (ENG-W5E: thrown from hands to hands: troopView.ts)
  stage = chairView(stage as never) as never; // (ENG-W6LIGHTS: the chairs of a wall, out, chairWall.ts)
  stage = mudDug(stage); // (ENG-W6MUD: soft mud is a way through, softMud.ts)
  stage = hallView(stage); // (the golem's halls: his hands wherever they can lie, and the doors that open only to all four, hallView.ts)
  stage = faceView(dugView(stage)); // (ENG-W7DIG: a hall that falls where he dug, dug as he can: dugView.ts; and the stones and the hand that answer a face, each a lift: faceView.ts)
  { const own = dugWalls(stage); if (own.length) opts = { ...opts, whole: [...(opts.whole ?? []), ...own] }; }
  // (a friends' chimney is walked with every friend come: its steps whole, its roots hung; friends.ts friendsFaults makes that so first)
  stage = friendsSolved(stage);
  // (World 4's patience spots: walked with every bud able to lift, its pad a lift; and, once, on the top call, no order of growing them
  // strands him: puzzleCheck.ts patienceLocks, ENG-43A)
  const laid = stage;
  stage = patienceSolved(stage);
  const d = (stage as { gen2?: { budget?: { difficulty?: Difficulty } } }).gen2?.budget?.difficulty;
  const res = d ? withSetting(d, () => validateStageOn(stage, opts)) : validateStageOn(stage, opts);
  if (!opts.walls && opts.rooms !== false) {
    // (the walk of one growing state: the laid stage with its rooms solved and its spots left out, so this never runs again inside it)
    let plain: GeneratedStage | null = null;
    const graphFor = (platforms: GeneratedStage['platforms']) => {
      plain ??= { ...kitSolved(laid), proto: { ...(laid as { proto?: object }).proto, w4: { ...(laid as { proto?: { w4?: object } }).proto?.w4, patience: undefined } } } as GeneratedStage;
      let g: CheckGraph | null = null;
      const run = () => validateStage({ ...plain!, platforms }, { walls: [], slots: false, inspect: (x) => { g = x; } });
      if (d) withSetting(d, run); else run();
      return g!;
    };
    const locks = patienceLocks(laid, graphFor);
    if (locks.length) {
      res.errors.push(...locks);
      res.ok = false;
    }
  }
  // (the walk-under slots, once, on the stage as laid: the top call only, never a room's own walk inside it, which passes `walls`)
  if (!opts.walls && opts.slots !== false) {
    const slots = walkUnderSlots(stage);
    if (slots.length) {
      res.errors.push(...slots);
      res.ok = false;
    }
  }
  // (a turning spire draws round only the kinds it knows: anything else laid on one is in play but not drawn, spire/spireKinds.ts)
  if (!opts.walls && laid.spire) {
    const kinds = [...spireKindFaults(laid), ...spireDoorFaults(laid.spire, laid.platforms)];
    if (kinds.length) {
      res.errors.push(...kinds.map((k) => `on the turning spire: ${k}`));
      res.ok = false;
    }
  }
  return res;
}

// ───────────── WALK-UNDER SLOTS (ENG-SLOT, the lead 12-11; 3-7's roof walk) ─────────────
// (SLOT, STEP_WALK and walkUnder live in walkBand.ts, so the gen2 tower's own lay reads them with no tower <-> levelCheck import loop;
//  ENG-TOOLS 12-12)
export { SLOT, STEP_WALK, walkUnder } from './walkBand.ts';
/** the live slots found the day the rule landed (ENG-SLOT, the lead 12-11: World 4's, real in RealPlay; on the next list to fix) */
export const SLOT_KNOWN: ReadonlySet<string> = new Set((SLOT_KNOWN_JSON as { known: Array<{ id: string }> }).known.map((k) => k.id));
/** a walk-under slot: its id (stage, joint, the way he walks, the shelf) and what the check says */
export interface WalkUnderSlot { id: string; text: string; /** the floor he walks off (its platform id) */ floor: number }
/** every walk-under slot on a stage, known ones included (walkUnderSlot.known.json lists the live ones found the day the rule landed) */
export function walkUnderSlotsAll(stage: GeneratedStage): WalkUnderSlot[] {
  // (a hand-made level: every step up onto a thin floor he cannot walk, this rule's among them; THIN_STEP.fromWorld: its scope)
  // (a level of rounds has no road for a fall to cost: dreamCheck.ts asks what each fall costs, off every floor's end, roundFalls.ts. ENG-W6MUD, the lead 12-26)
  if (stage.monarch) return [];
  if (stage.direct && stage.config.worldIndex >= THIN_STEP.fromWorld) return thinSteps(stage);
  const out: WalkUnderSlot[] = [];
  // (ground he walks on as it stands: a solid floor, or a fragile one before it goes; a moving, drifting or bouncing piece is no place to
  //  walk into a side from)
  const P = stage.platforms.filter((p) => !p.broken && (p.type === 'solid' || p.type === 'fragile'));
  const r = (v: number) => Math.round(v);
  for (const a of P) {
    if (a.type !== 'solid' || a.height >= WALL_H) continue;
    const bottom = a.y + a.height;
    for (const b of P) {
      if (b === a || Math.abs(b.y - bottom) > SLOT.level) continue;
      for (const dir of [1, -1] as const) {
        // walking right: b ends where a starts; walking left: b starts where a ends
        const joint = dir > 0 ? a.x : a.x + a.width;
        if (Math.abs((dir > 0 ? b.x + b.width : b.x) - joint) > SLOT.joint) continue;
        // (held: another floor's top at his feet's height starts within SLOT.walk past the joint: he walks across onto it)
        const x0 = dir > 0 ? joint : joint - SLOT.walk, x1 = dir > 0 ? joint + SLOT.walk : joint;
        if (P.some((q) => q !== a && q !== b && Math.abs(q.y - b.y) <= SLOT.level && q.x <= x1 && q.x + q.width >= x0)) continue;
        // (held: a WALL stands at the joint at his height, so engine.ts's side pass stops him there (blockBeside, his BODY_H): a shallow
        //  shelf that only caps a taller column, World 8's step columns)
        if (P.some((q) => q !== b && q.type === 'solid' && q.height >= WALL_H && blockBeside(b.y, BODY_H, q)
          && (dir > 0 ? q.x <= joint + SLOT.joint && q.x + q.width > joint : q.x + q.width >= joint - SLOT.joint && q.x < joint))) continue;
        const way = dir > 0 ? 'right' : 'left';
        out.push({
          floor: b.id,
          id: `${stage.config.id}|x${r(joint)}|${way}|shelf ${r(a.x)}-${r(a.x + a.width)} y${r(a.y)}`,
          text: `${stage.config.id}: walk-under slot at x=${r(joint)}: walking ${way} on the floor x${r(b.x)}-${r(b.x + b.width)} y${r(b.y)}, he passes under the shelf x${r(a.x)}-${r(a.x + a.width)} y${r(a.y)} (${r(a.height)} deep, no wall under ${WALL_H}) and falls`,
        });
      }
    }
  }
  return out;
}
/**
 * A hand-made level's walk-under slots (DIRECT-57's find, the lead 12-22: a rolled stage keeps the rule above). A floor ends at the side of
 * a higher one that is no wall to him (a solid under WALL_H deep, or a crumbling floor of any depth): at any step over STEP_WALK, up to a
 * hop (walkBand.ts THIN_STEP), he walks in under it and falls. No fault: a floor under it he walks on along, a wall at the joint, or floors
 * under it wherever he comes down, near enough to hop back from (a stair of boughs: 5-7's, 85 px apart, drops him one bough); or, in a
 * one-screen room (5-9), a fall that only puts him back at its door.
 */
/**
 * Beside `joint` he falls off `b`, one of the two a stone that leaves by itself: is there a hold within a hop (THIN_STEP.near: a flick's) over everything he may come down on? Down there a climbing
 * stone waits at the lowest of its places over his feet (climbStones.ts `own`), so in the check's view, where all its places stand, the nearest place over him IS where it waits. A place he falls
 * past or onto may be there or not: he is asked on it and under it, down to the first floor that stays (a stone that stays home drops him on by itself). No floor that stays: no.
 */
function holdComes(P: readonly Platform[], b: Platform, joint: number, dir: 1 | -1): boolean {
  const foot = THIN_STEP.foot, wall = (q: Platform) => q.type === 'solid' && q.height >= WALL_H && !q.leaves;
  const over = (l: Platform) => P.some((h) => { const up = l.y - h.y; return h !== l && h.leaves !== 'home' && up > STEP_WALK && up <= THIN_STEP.near && Math.max(h.x - l.x - l.width, l.x - h.x - h.width) <= reachJump(up, false) && !P.some((w) => wall(w) && w.y < h.y && w.y + w.height > l.y - BODY_H && w.x >= Math.min(l.x + l.width, h.x + h.width) - 1 && w.x + w.width <= Math.max(l.x, h.x) + 1); });
  for (let u: number = THIN_STEP.under[0]; u <= THIN_STEP.under[1]; u += 6) {
    const x = joint + dir * u;
    // (a wall stands there: he goes down before it)
    if (P.some((w) => wall(w) && blockBeside(b.y + BODY_H, BODY_H, w) && x + BODY_HALF > w.x && x - BODY_HALF < w.x + w.width)) return u > THIN_STEP.under[0];
    const under = P.filter((q) => q !== b && q.y > b.y && x > q.x - foot && x < q.x + q.width + foot).sort((p, q) => p.y - q.y), stays = under.findIndex((q) => !q.leaves);
    if (stays < 0 || !under.slice(0, stays + 1).every((l) => l.leaves === 'home' || over(l))) return false;
  }
  return true;
}
function thinSteps(stage: GeneratedStage): WalkUnderSlot[] {
  const out: WalkUnderSlot[] = [];
  const P = stage.platforms.filter((p) => !p.broken && (p.type === 'solid' || p.type === 'fragile'));
  const rooms = (stage as { proto?: { w5?: { rooms?: { rooms: readonly RoomRow[] } } } }).proto?.w5?.rooms?.rooms ?? [];
  const r = (v: number) => Math.round(v);
  // [ENG-W6TIDE] (a bucket of a running chain goes by the ledge, and the next one comes up under him: no shelf he walks in under, wheels.ts)
  const buckets = new Set((stage.buckets ?? []).flatMap((c) => c.ids));
  for (const a of P) {
    if (a.type === 'solid' && a.height >= WALL_H) continue;
    if (buckets.has(a.id)) continue;
    for (const b of P) {
      const step = b.y - a.y;
      // [ENG-W6TIDE] (nor from the top of a water: he swims there, and comes up against the wood or under it, openWater.ts)
      if (b === a || isDeck(b) || !(step > STEP_WALK && step <= THIN_STEP.hop)) continue;
      for (const dir of [1, -1] as const) {
        const joint = dir > 0 ? a.x : a.x + a.width;
        if (Math.abs((dir > 0 ? b.x + b.width : b.x) - joint) > SLOT.joint) continue;
        // (how far past the joint a piece starts, the way he walks; below 0: it reaches back over it)
        const past = (q: Platform) => (dir > 0 ? q.x - joint : joint - (q.x + q.width)), reaches = (q: Platform) => (dir > 0 ? q.x + q.width > joint : q.x < joint);
        const holds = (q: Platform) => Math.abs(q.y - b.y) <= STEP_WALK && reaches(q) && past(q) <= (q.y < b.y - SLOT.level ? THIN_STEP.holdUp : THIN_STEP.hold);
        const walls = (q: Platform) => q.type === 'solid' && q.height >= WALL_H && blockBeside(b.y, BODY_H, q) && reaches(q) && past(q) <= SLOT.joint;
        if (P.some((q) => q !== a && q !== b && (holds(q) || walls(q)))) continue;
        // (every 6 px of where he may come down has a floor no more than a hop under his feet, his foot's reach past its end counted)
        //  (or, in a one-screen room, the fall only puts him back at its door: its miss, or the door's own floor: w5Rooms.ts fallsToDoor)
        const foot = THIN_STEP.foot, others = P.filter((q) => q !== a && q !== b), caught = (x: number) => others.some((q) => q.y > b.y && q.y - b.y <= THIN_STEP.back && x > q.x - foot && x < q.x + q.width + foot)
          || (rooms.length > 0 && fallsToDoor(rooms, x, b.y, others, foot, joint - dir));
        let hopsBack = true;
        for (let u = THIN_STEP.under[0]; u <= THIN_STEP.under[1] && hopsBack; u += 6) hopsBack = caught(joint + dir * u);
        if (hopsBack) continue;
        // (a stone that leaves by itself, 7-2 and 7-8: it is no ledge to walk on from for good, and he falls off it sooner or later whatever he does. So it asks another thing: wherever he comes
        //  down, a hold is within a hop over him. ENG-BOTS2, the lead 12-24)
        if ((a.leaves || b.leaves) && holdComes(P, b, joint, dir)) continue;
        const way = dir > 0 ? 'right' : 'left', span = (q: Platform) => `x${r(q.x)}-${r(q.x + q.width)} y${r(q.y)}`;
        out.push({
          floor: b.id,
          id: `${stage.config.id}|x${r(joint)}|${way}|shelf ${span(a)}`,
          text: `${stage.config.id}: walk-under slot at x=${r(joint)}: walking ${way} on the floor ${span(b)}, the next floor ${span(a)} is ${r(step)} px higher (he walks up ${STEP_WALK} at most) and ${a.type === 'fragile' ? 'crumbling (never a wall)' : `only ${r(a.height)} deep (no wall under ${WALL_H})`}: he walks in under it and falls further than he can hop back`,
        });
      }
    }
  }
  return out;
}
/** the walk-under slots the check refuses: every one but the known live ones (a NEW slot anywhere is red; the list only shrinks,
 *  walkUnderSlot.test.ts fails a listed slot that is gone as FIXED, still listed) */
export function walkUnderSlots(stage: GeneratedStage, known: ReadonlySet<string> = SLOT_KNOWN): string[] {
  return walkUnderSlotsAll(stage).filter((q) => !known.has(q.id)).map((q) => q.text);
}
function validateStageOn(stage: GeneratedStage, opts: CheckOptions): CheckResult {
  // a stage with puzzle rooms (puzzleKit.ts): the stage is walked as it is once every room is solved (its gates open, its lifts up), and
  // each room is checked on its own, symbolically, that it can be solved (puzzleCheck.ts), on this graph with its gates shut as walls
  if (stage.kit?.rooms.length && !opts.walls) {
    // (the solved walk carries no kit: its dark-zone gap rule is handed the bead rooms of the stage as laid, worked out only if asked)
    let beads: BeadRoomLight[] | null = null;
    const res = validateStage(kitSolved(stage), { ...opts, walls: [], beads: () => (beads ??= beadRoomsOf(stage)) });
    if (opts.rooms === false) return res;
    const graphFor = (platforms: GeneratedStage['platforms'], walls: readonly KitWall[], vines?: GeneratedStage['vines']) => {
      let g: CheckGraph | null = null;
      validateStage({ ...stage, platforms, ...(vines ? { vines } : {}), kit: undefined }, { walls, inspect: (x) => { g = x; } });
      return g!;
    };
    res.errors.push(...checkRooms(stage, graphFor));
    res.ok = res.errors.length === 0;
    return res;
  }
  const errors: string[] = [];
  const cfg = stage.config;
  // The engine keeps the hero inside [20, W - 20]: ground beyond that cannot be stood on, a vine out there cannot be grabbed, and a
  // platform that sticks out only counts for the part that is inside. (A platform that leaves less than STAND_MIN px does not count.)
  const stripLo = STRIP_MARGIN;
  const stripHi = cfg.levelWidth - STRIP_MARGIN;
  // World 4's falls and boulders. A pouring fall is a wall of water (w4Play.ts barrier): no ground under it can be stood on, and no jump
  // or climb crosses it. A boulder (a pushed solid block) is a wall on the ground it stands on: that ground is two pieces, one either
  // side, joined only by climbing over it. Once he can stand behind a plug fall's boulder (on the ground beside it, on the side away from
  // the slot) the check rolls it into the slot, the fall dries, and the stage is walked again (unless `opts.frozen` holds it).
  const falls = wallFalls(stage);
  const rollers = stage.platforms.filter((p) => p.push && p.type === 'solid' && p.height >= 50 && !p.broken);
  const byId = new Map(stage.platforms.map((p) => [p.id, p]));
  const rolledTo = new Map<number, number>();
  const boulderX = (id: number) => rolledTo.get(id) ?? byId.get(id)?.x ?? NaN;
  let pouring: Waterfall[] = [];
  let plats: Platform[] = [];
  let blocks: Platform[] = [];
  const keys = new WeakMap<Platform, string>();
  /** the walls that part a floor: solid, standing where they are, too high to get over from it with every jump he has and the lip's hoist. (A lower one he hops: the floor stays one) */
  const openers = opts.parts ? opts.openers ?? [] : [], opened = new Set<number>();
  const walls = opts.parts ? stage.platforms.filter((p) => p.type === 'solid' && p.height >= 50 && !p.broken && !p.push && !p.lift && !p.wheel) : [];
  let standing = walls;
  // (blocks piled one on another are one wall, where they lie over each other)
  const tall = (y: number, top: number, x0: number, x1: number): boolean => top < y || standing.some((d) => d.y < top - 1 && d.y + d.height > top - BODY_H && Math.min(x1, d.x + d.width) - Math.max(x0, d.x) > 1 && tall(y, d.y, Math.max(x0, d.x), Math.min(x1, d.x + d.width)));
  const parting = (p: Platform) => standing.filter((c) => c.id !== p.id && c.x < p.x + p.width && c.x + c.width > p.x && blockBeside(p.y, BODY_H, c) && tall(p.y - riseAll() + BODY_H, c.y, Math.max(c.x, p.x), Math.min(c.x + c.width, p.x + p.width)));
  /** the ground for those who know a floor by its number alone (vines, ropes, nets): each piece of a parted one with a number of its own, `named` its real key */
  let ground: Platform[] = [];
  /** a parted piece as it stands: for the air and the walls it is one body, whatever part of its top he can stand on */
  let bodies: Platform[] = [];
  const stand = () => (bodies.length ? [...plats.filter((p) => !pieces.has(p.id)), ...bodies] : plats);
  const named = new Map<string, string>(), pieces = new Map<number, string[]>();
  const layout = () => {
    named.clear(); pieces.clear(); bodies = [];
    standing = walls.filter((p) => !opened.has(p.id));
    pouring = falls.filter((w) => fallPours(w, (id) => (byId.has(id) ? boulderX(id) : undefined)));
    for (const w of [...(opts.walls ?? []), ...(opts.whole ?? []), ...(stage.hallDoors ?? [])]) pouring.push({ id: -1, x: w.x, width: w.width, top: w.top, bottom: w.bottom });
    plats = [];
    for (const p0 of stage.platforms) {
      // (a hollow's hurt floor, gen2 WorldManifest.hurtFloor, is never stood on: he is set back the moment he touches it)
      if (p0.broken || p0.pit === 'hurt' || opened.has(p0.id)) continue;
      const p = rolledTo.has(p0.id) ? { ...p0, x: rolledTo.get(p0.id)! } : p0;
      // a lift (2-7) is one stop the player reaches at its top and at its bottom: two copies under one id, so riding it joins them
      if (p.lift) { plats.push({ ...p, y: p.lift.top }, { ...p, y: p.lift.bottom }); continue; }
      // a water wheel (2-6, wheel.ts) is the same: one stop at its foot and one at its top, two copies of its first bucket under one id, so
      // riding it joins the jetty to the street (its fairness is wheelLay.ts wheelFaults: the flown board and step-off)
      if (p.wheel) {
        const w = p.wheel.w;
        if (p.wheel.i === 0) plats.push({ ...p, x: w.cx - w.W / 2, y: w.cy + w.R }, { ...p, x: w.cx - w.W / 2, y: w.cy - w.R });
        continue;
      }
      if (p.type === 'moving' || p.type === 'drift') { plats.push(p); continue; }
      let spans: Array<[number, number]> = [[p.x, p.x + p.width]];
      for (const b of rollers) if (b.id !== p.id && Math.abs(b.y + b.height - p.y) < 2) spans = cutSpans(spans, boulderX(b.id), boulderX(b.id) + b.width);
      for (const w of pouring) if (p.y > w.top && p.y - BODY_H < w.bottom) spans = cutSpans(spans, w.x - BODY_HALF, w.x + w.width + BODY_HALF);
      const cut = p.type === 'bouncy' ? [] : parting(p);
      for (const c of cut) spans = cutSpans(spans, c.x, c.x + c.width);
      if (cut.length) { bodies.push(p); pieces.set(p.id, []); }
      const whole = spans.length === 1 && spans[0][0] === p.x && spans[0][1] === p.x + p.width;
      if (whole && p.x >= stripLo && p.x + p.width <= stripHi) { plats.push(p); continue; }
      spans.forEach(([s0, s1], k) => {
        const x0 = Math.max(s0, stripLo);
        const x1 = Math.min(s1, stripHi);
        // (at a wall's foot he stands on less: a foot on the floor, his side to the wall)
        if (x1 - x0 < (cut.length ? 12 : STAND_MIN)) return;
        const piece = { ...p, x: x0, width: x1 - x0 };
        if (!whole) keys.set(piece, `p${p.id}~${k}`);
        plats.push(piece);
        if (cut.length) pieces.get(p.id)!.push(`p${p.id}~${k}`);
      });
    }
    let own = 8e6;
    ground = pieces.size ? plats.map((p) => { const k = pieces.has(p.id) ? keys.get(p) : undefined; if (!k) return p; named.set(`p${own}`, k); return { ...p, id: own++ }; }) : plats;
  };
  /**
   * does a solid block stand between the take-off `a` and the landing `b`, its top higher than any jump from `a` rises? The engine's wall
   * check (engine.ts "Solid ground blocks": a solid 50 px tall or more) stops him at its face, so the way is up it (a climb) or onto it,
   * never through it. (Until 2026-10-29 the check's jumps and glides passed through such a trunk: World 8's climbs read as optional.)
   */
  const blockBetween = (a: Platform, b: Platform, ax0: number, ax1: number, bx0: number, bx1: number): boolean => {
    const [lx1, rx0] = ax1 <= bx0 ? [ax1, bx0] : bx1 <= ax0 ? [bx1, ax0] : [NaN, NaN];
    if (!(rx0 > lx1)) return false;
    // (over it, the feet clear its top only if the highest jump from the take-off rises past it; onto it, the hoist included, is a link of
    // its own)
    const top = a.y - maxRise();
    for (const c of blocks) {
      if (c.x + c.width <= lx1 + 2 || c.x >= rx0 - 2 || c.id === a.id || c.id === b.id) continue;
      if (c.y < top && c.y + c.height > Math.min(a.y, b.y) - BODY_H) return true;
    }
    return false;
  };
  /** does pouring water stand between two pieces of ground (or a trunk: x0 === x1), across the heights a jump between them passes? */
  const waterBetween = (ax0: number, ax1: number, ay: number, bx0: number, bx1: number, by: number): boolean => {
    for (const w of pouring) {
      const l = w.x - BODY_HALF, r = w.x + w.width + BODY_HALF, mid = w.x + w.width / 2;
      const aLeft = ax0 + ax1 < 2 * mid;
      const bLeft = bx0 + bx1 < 2 * mid;
      if (aLeft === bLeft) continue;
      // (one of them reaching past the water, over or under it, is a way round it, not through it)
      const [lx1, rx0] = aLeft ? [ax1, bx0] : [bx1, ax0];
      if (lx1 >= r || rx0 <= l) continue;
      if (w.top < Math.max(ay, by) && w.bottom > Math.min(ay, by) - riseAll()) return true;
    }
    return false;
  };
  // (a puzzle piece's climb, a kit vine, is the kit's: a room's own check puts an unrolled ladder in, puzzleCheck.ts; a sapling and a
  // silk line never are a plain climb; a FALSE liana is a snake that drops him the step he takes it, never a way on, vineSnake.ts)
  // (a climb that `wakes` is off only until its own piece lights it, a dark glowworm thread on a fuse: it is a way on, thread.ts)
  const vines = stage.vines.filter((v) => v.x >= stripLo && v.x <= stripHi && !v.kit && (!v.off || v.wakes) && !isFalseLiana(v));
  const waterY = stage.waterY ?? cfg.levelHeight + 100;
  let maxGapUsed = 0;
  let swingEdges = 0;
  let climbEdges = 0;
  const usedSwing = new Set<number>();
  let reachedIds: number[] = [];

  const adj = new Map<string, Set<string>>();
  const link = (a: string, b: string) => {
    a = named.get(a) ?? a; b = named.get(b) ?? b;
    if (!adj.has(a)) adj.set(a, new Set());
    adj.get(a)!.add(b);
  };
  const pid = (p: Platform) => keys.get(p) ?? `p${p.id}`;
  const vid = (v: Vine) => `v${v.id}`;

  // a double jump is a tool the player may need from 1-1 on (the mixer's 1-1 teaches it), and from mission 6 in the old reckoning
  const allowDouble = doubleAllowed(cfg);
  // the leaf glide, from the stage everyone who gets there has learned it (skills.ts): it carries a falling jump much further
  const allowGlide = skillGuaranteedAt('glide', (cfg.worldIndex - 1) * 10 + cfg.miniIndex);
  // a drop deeper than this is a fall into the mist (4-7), never a way on (with room to spare)
  const deep = stage.deepFall !== undefined ? stage.deepFall - 30 : Infinity;
  const mission = (cfg.worldIndex - 1) * 10 + cfg.miniIndex;
  const ropesCount = skillGuaranteedAt('shimmy', mission);
  const drafts = allowGlide ? stage.updrafts ?? [] : [];
  // (the moss runs, laid out once; and for each, the floors he can come onto it from: mossFrom, for the pickups over it)
  const mossPaths: MossPath[] = (stage.moss ?? []).map(mossPath);
  const mossFrom = mossPaths.map(() => new Set<string>());
  let seen = new Set<string>();
  let startKey = '';
  let firstWalk = true;

  /**
   * a drop onto a piece lying wholly under the surface he stands on (the lead, 11-05: gen2 1-1 Roll C's two petals on a low log under the
   * end's continuous road, which Matt could not reach and this check passed: its links measured the gap across, 0 for a piece straight
   * under, and so linked a straight fall the game has no way to make; there is no dropping through a piece). He leaves a surface only
   * over an open edge of its run (the pieces joined to it at its height), and comes back under the run in the air: the piece is reached
   * from the run only if an open edge lies within half the fall's reach of it (out and back). A run's edge is closed where a piece at its
   * height or higher stands against it (a wall, or the road going on)
   */
  const gen2Built = !!(stage as { gen2?: unknown }).gen2;
  /** a surface's run (the pieces joined to it at its height) and whether each end of it is closed: the same for every drop off `a`, so
   *  found once a walk (ENG-26h, load speed: a tall tower asked it of every pair, each a pass over every piece; `runs` is cleared when a
   *  walk starts, as the ground may have changed) */
  const runs = new Map<Platform, { rx0: number; rx1: number; shutL: boolean; shutR: boolean }>();
  const runOf = (a: Platform) => {
    let r = runs.get(a);
    if (r) return r;
    let rx0 = ext(a)[0], rx1 = ext(a)[1];
    for (let grew = true; grew; ) {
      grew = false;
      for (const q of plats) {
        if (q.broken || q.type === 'bouncy' || Math.abs(q.y - a.y) > 3) continue;
        const [q0, q1] = ext(q);
        if (q0 <= rx1 + 4 && q1 >= rx0 - 4 && (q0 < rx0 || q1 > rx1)) { rx0 = Math.min(rx0, q0); rx1 = Math.max(rx1, q1); grew = true; }
      }
    }
    const closed = (x: number) => plats.some((q) => !q.broken && q.type !== 'bouncy' && q.y <= a.y + 3 && q.y + q.height > a.y && ext(q)[0] <= x + 4 && ext(q)[1] >= x - 4 && !(ext(q)[0] >= rx0 && ext(q)[1] <= rx1));
    r = { rx0, rx1, shutL: closed(rx0 - 1), shutR: closed(rx1 + 1) };
    runs.set(a, r);
    return r;
  };
  const roofedDrop = (a: Platform, b: Platform, bx0: number, bx1: number, dy: number): boolean => {
    const { rx0, rx1, shutL, shutR } = runOf(a);
    if (bx0 < rx0 || bx1 > rx1) return false;
    const back = (Math.max(reachJump(dy, false), allowDouble ? reachJump(dy, true) : -1) * MARGIN - TAKEOFF_SLACK) / 2;
    const inL = shutL ? Infinity : bx0 - rx0, inR = shutR ? Infinity : rx1 - bx1;
    return !(Math.min(inL, inR) <= back);
  };

  /**
   * the furthest he flies, on the setting this stage is played on (a gen2 stage's own; else the dials the build or its judge stands on,
   * settingDials.ts; else Normal, the smaller of the two) with the help the engine gives there (engine.ts assistNow): airBound.ts. How far
   * past a piece's end he lands is the same flights' (`land`), so this test never counts a landing the game refuses on that setting
   */
  const setting = dialsSetting() ?? 'normal';
  const airSet = airReachFor({ setting, assist: setting === 'easy' ? 1 : easeAssist(mission), glide: allowGlide });
  /**
   * is there air between the take-off and the landing at all (airPath.ts)? A leap off a climb or a drop off a ledge with a wall it cannot
   * pass between (a pocket a full-height wall closes on one side and a ledge roofs over) is no way on (ENG-SPIRE3: 4-9's block 82 was
   * reached by a leap off vine 21 through wall 81 and by drops through the ring's ledges). Only where a wall stands near: with none, the
   * reach links stand as they were. Every reach is his furthest flight there (no margin, no pad, every move he has).
   */
  // (made when a walk first asks it: a walk over a world already told, airTold, may never)
  let airMade: AirWorld | null = null;
  const airNow = (): AirWorld => (airMade ??= airWorld({ walls: blocks, lids: stand().filter((p) => p.type === 'solid' && !p.broken && !p.push && !p.lift && !p.wheel), half: BODY_HALF, height: BODY_H, land: airSet.bound.land, lo: stripLo, hi: stripHi }, plats));
  // (the reach by height and the floods, kept across checks by the moves this stage allows: airReachFor)
  const airArcGap = opts.arcs ? Math.max(opts.arcs.single.gap, opts.arcs.double.gap) : -Infinity;
  const airReachBy = { ledge: airReachFn(airSet, 'ledge', airArcGap), climb: airReachFn(airSet, 'climb', airArcGap) };
  const wallNear = (x0: number, x1: number, y0: number, y1: number) => wallIn(airNow(), x0, x1, y0, y1);
  /** one flood a take-off, as deep as asked so far (a deeper landing floods it again, deeper); cleared when a walk starts */
  const floods = new Map<Platform | Vine, { bottom: number; lands: (p: Platform) => boolean }>();
  // (a flood may be one a reach the last checks asked made: the same flood where the two reaches agree on its heights, airAgrees)
  const own: AirReachOf = { set: airSet, arcGap: airArcGap };
  const others = airRecent(own).map((o) => ({ o, by: { ledge: airReachFn(o.set, 'ledge', o.arcGap), climb: airReachFn(o.set, 'climb', o.arcGap) } }));
  const landsFrom = (key: Platform | Vine, from: { x0: number; x1: number; y0: number; y1: number }, kind: 'ledge' | 'climb', b: Platform): boolean => {
    let f = floods.get(key);
    if (!f || f.bottom < b.y) {
      const bottom = Math.max(b.y, f ? f.bottom + 2 * (f.bottom - from.y0) : from.y1 + 600);
      const rise = airSet.bound[kind].top;
      const lo = from.y0 - Math.max(bottom, from.y1);
      const other = others.find(({ o }) => airAgrees(own, o, kind, lo, rise));
      const use = other ? other.o : own;
      if (!other) airKeptBy(own);
      f = { bottom, lands: airFrom(from, airNow(), rise, (other ? other.by : airReachBy)[kind], bottom, plats, { floods: use.set.floods, reachId: `${kind}|${use.arcGap}` }) };
      floods.set(key, f);
    }
    return f.lands(b);
  };
  /** a piece that moves (a drifting log, a moving piece, a lift's or a wheel's stop) is not where it is laid: the air is not asked */
  const goes = (p: Platform) => p.type === 'moving' || p.type === 'drift' || !!p.lift || !!p.wheel || !!p.push;
  // (a buried landing, no room over it to stand, is not this test's: the links stand as they were. roomOn, airPath.ts)
  const roomMemo = new Map<Platform, boolean>();
  const room = (b: Platform) => { let r = roomMemo.get(b); if (r === undefined) roomMemo.set(b, (r = roomOn(b, airNow()))); return r; };
  /** is the gap to it wider than his furthest flight onto a piece of its kind at its height, whatever stands between? */
  const tooFar = (kind: 'ledge' | 'climb', gap: number, dy: number, b: Platform): boolean =>
    gap > airSet.bound[kind].gap(Math.floor(dy), b.type === 'solid' && b.height >= WALL_H);
  const airLedge = (a: Platform, b: Platform): boolean => {
    if (opts.air === false) return true;
    if (goes(a) || goes(b)) return true;
    const [ax0, ax1] = ext(a), [bx0, bx1] = ext(b);
    const far = tooFar('ledge', Math.max(0, bx0 - ax1, ax0 - bx1), a.y - b.y, b);
    const from = { x0: ax0, x1: ax1, y0: a.y, y1: a.y };
    // (the plain way first, a yes the flood gives too: nearly every question ends here)
    if (!far && plainWay(from, b, airNow(), airSet.bound.ledge.top, airReachBy.ledge)) return true;
    if (!room(b)) return true;
    if (!wallNear(Math.min(ax0, bx0) - BODY_HALF, Math.max(ax1, bx1) + BODY_HALF, a.y - airSet.bound.ledge.top - BODY_H, Math.max(a.y, b.y))) return true;
    return !far && landsFrom(a, from, 'ledge', b);
  };
  const airClimb = (v: Vine, b: Platform): boolean => {
    if (opts.air === false) return true;
    if (goes(b) || !room(b)) return true;
    // (his body on the climb: the engine holds him at the vine's x, his 19 px half each side, engine.ts)
    const x0 = v.x - 19, x1 = v.x + 19, [bx0, bx1] = ext(b);
    if (!wallNear(Math.min(x0, bx0) - BODY_HALF, Math.max(x1, bx1) + BODY_HALF, v.topY - airSet.bound.climb.top - BODY_H, Math.max(v.bottomY, b.y))) return true;
    if (tooFar('climb', Math.max(0, bx0 - x1, x0 - bx1), v.topY - b.y, b)) return false;
    return landsFrom(v, { x0, x1, y0: v.topY, y1: v.bottomY }, 'climb', b);
  };

  /** a stage of legs (gen2 legs.ts, flow 'legs'): each platform's RUN leg (right or left), by the leg's box as laid; a column's pieces
   *  and the walls between legs belong to none */
  const runLegOf = new Map<number, number>();
  const legBoxes = (stage as { gen2?: { tower?: { flow?: string; legs?: ReadonlyArray<{ travel: string; x0: number; x1: number; y0: number; y1: number }> } } }).gen2?.tower;
  const runLegs = () => {
    runLegOf.clear();
    if (!gen2Built || legBoxes?.flow !== 'legs') return;
    const runs = (legBoxes.legs ?? []).map((g, k) => ({ g, k })).filter(({ g }) => g.travel === 'right' || g.travel === 'left');
    if (runs.length > 1) for (const p of plats) {
      const [x0, x1] = ext(p);
      // (the leg whose span holds it and whose heights lie nearest: a floor or a catch the lay hangs after the leg's box was taken (a pit's
      // floor, a catch bough) lies a little under it, and two run legs that share x are kept LEG_CLEAR apart)
      let on: { k: number; d: number } | undefined;
      for (const { g, k } of runs) {
        if (x0 < g.x0 - 1 || x1 > g.x1 + 1) continue;
        const d = Math.max(0, g.y0 - p.y, p.y - g.y1);
        if (!on || d < on.d) on = { k, d };
      }
      if (on) runLegOf.set(p.id, on.k);
    }
  };

  /** build the graph over the ground as `layout` left it, and walk it from the spawn point (false: nothing under the spawn point) */
  const walk = (): boolean => {
    adj.clear();
    runs.clear();
    runLegs();
    usedSwing.clear();
    maxGapUsed = 0;
    swingEdges = 0;
    climbEdges = 0;
    const byX = [...plats].sort((a, b) => ext(a)[0] - ext(b)[0]);
    // (a boulder is the push's own wall, cut out of the ground it stands on above: World 4)
    blocks = stand().filter((p) => p.type === 'solid' && p.height >= 50 && !p.broken && !p.push);
    // (the air between a take-off and a landing, airPath.ts: the walls as above, and every solid piece that stands where it is as a lid)
    floods.clear();
    roomMemo.clear();
    airMade = null;

    // 1. jumps between platforms (only compare neighbours within a plausible horizontal window)
    // To the right the window is 460 px. To the left a platform can only be reached if the gap is within the furthest any jump
    // in THIS stage could cover (its biggest drop sets that), so everything further left is skipped: the same links as comparing
    // every pair, found without visiting them.
    const nP = byX.length;
    // (the ledge answers this world was given before, a byte a pair: 0 not asked yet, 1 air, 2 none)
    const told = opts.air === false ? null : airTold(byX, stripLo, stripHi, `${airSet.key}|${airArcGap}`);
    const px0 = new Float64Array(nP), px1 = new Float64Array(nP), prefMax1 = new Float64Array(nP);
    let minY = Infinity, maxY = -Infinity;
    for (let i = 0; i < nP; i++) {
      const [x0, x1] = ext(byX[i]);
      px0[i] = x0;
      px1[i] = x1;
      prefMax1[i] = i > 0 ? Math.max(prefMax1[i - 1], x1) : x1;
      if (byX[i].y < minY) minY = byX[i].y;
      if (byX[i].y > maxY) maxY = byX[i].y;
    }
    const maxDrop = nP ? maxY - minY : 0;
    const leftReach = (allowGlide ? Math.max(maxDropReach(maxDrop), reachGlide(-maxDrop, true), reachBounceGlide(-maxDrop, true)) : maxDropReach(maxDrop)) * MARGIN - TAKEOFF_SLACK;
    const rightWindow = allowGlide ? Math.max(460, leftReach) : 460;
    const linkReach = opts.arcs ? Math.max(leftReach, opts.arcs.single.gap, opts.arcs.double.gap) : leftReach;
    for (let i = 0; i < nP; i++) {
      const a = byX[i];
      const ax0 = px0[i], ax1 = px1[i];
      // first platform whose right edge (or any earlier one's) is within reach of a's left edge
      let lo = 0, hi = i;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (prefMax1[mid] < ax0 - linkReach) lo = mid + 1; else hi = mid;
      }
      for (let j = lo; j < nP; j++) {
        if (i === j) continue;
        const bx0 = px0[j];
        if (bx0 > ax1 + rightWindow) {
          if (j > i) break;
          continue;
        }
        const b = byX[j];
        const bx1 = px1[j];
        const gap = Math.max(0, bx0 - ax1, ax0 - bx1);
        if (gap > linkReach) continue;
        const dy = a.y - b.y;
        if (-dy > deep) continue;
        const f = a.type === 'bouncy' ? bounceReach(a) : opts.hold ? (d: number, dbl: boolean) => reachJumpHeld(d, dbl, opts.hold) : reachJump;
        // (the held jump: onto a face, the lip's hoist takes him the last few px, engine.ts FORGIVE.mantle; HOLD_MANTLE of its 26)
        const dyJ = opts.hold && b.type === 'solid' && b.height >= 50 && dy > 0 ? Math.max(0, dy - HOLD_MANTLE) : dy;
        let r = allowDouble ? Math.max(f(dyJ, false), f(dyJ, true)) : f(dyJ, false);
        if (allowGlide && !(r >= 0 && gap <= r * MARGIN - TAKEOFF_SLACK)) {
          const fg = a.type === 'bouncy' ? reachBounceGlide : reachGlide;
          r = Math.max(r, fg(dy, false), fg(dy, true));
        }
        if ((r >= 0 && gap <= r * MARGIN - TAKEOFF_SLACK) || (opts.arcs && a.type !== 'bouncy' && dy <= 20 && gap <= arcGap(opts.arcs, a, b, allowDouble))) {
          if (pouring.length && waterBetween(ax0, ax1, a.y, bx0, bx1, b.y)) continue;
          if (a.type !== 'bouncy' && blockBetween(a, b, ax0, ax1, bx0, bx1)) continue;
          if (a.type !== 'bouncy') {
            const had = told ? told[i * nP + j] : 0, open = had ? had === 1 : airLedge(a, b);
            if (told && !had) told[i * nP + j] = open ? 1 : 2;
            if (!open) continue;
          }
          // (gen2 stages only for this release, the lead 11-06: roofedDrop moved 4-9 layout 4's find; only 1-1 may change in 0.9.5, so the
          // old generator's stages keep main's check: 4-9's dead stair is its own roadmap item)
          if (gen2Built && a.type !== 'bouncy' && dy < -8 && roofedDrop(a, b, bx0, bx1, dy)) continue;
          // (a stage of legs: two RUN legs meet only through the column between them, never by a jump or a fall from one to the other;
          // ENG-27, gen2 legs.ts legOverlaps keeps them a jump and his height apart, and the lay's fall verdict refuses a fall from one
          // onto the other. Unjudged, every bank of the out leg linked down to the home leg under it, through the banks themselves)
          if (runLegOf.size) { const la = runLegOf.get(a.id), lb = runLegOf.get(b.id); if (la !== undefined && lb !== undefined && la !== lb) continue; }
          link(pid(a), pid(b));
          if (a.type !== 'bouncy') maxGapUsed = Math.max(maxGapUsed, gap);
        }
      }
    }

    // 2. climbing vines
    for (const v of vines) {
      if (v.vineType === 'swing_liana') continue;
      // (a trunk with pouring water on it cannot be climbed)
      if (pouring.some((w) => v.x > w.x - BODY_HALF && v.x < w.x + w.width + BODY_HALF && v.bottomY > w.top && v.topY < w.bottom)) continue;
      const n = vid(v);
      const across = (x0: number, x1: number, y: number) => pouring.length > 0 && waterBetween(x0, x1, y, v.x, v.x, Math.max(v.topY, Math.min(v.bottomY, y)));
      // entering: stand next to the trunk and press up
      for (const p of plats) {
        const [x0, x1] = ext(p);
        if (p.type !== 'bouncy' && p.y >= v.topY - 12 && p.y <= v.bottomY + 25 && dxTo(x0, x1, v.x) < 42 && !across(x0, x1, p.y)) link(pid(p), n);
      }
      // leaving
      for (const p of plats) {
        const [x0, x1] = ext(p);
        const gx = dxTo(x0, x1, v.x);
        let ok = false;
        // vault off the top
        if (p.y >= v.topY - 22 && p.y <= v.topY + 90) {
          const dy = v.topY - 12 - p.y;
          const r = reachMin(dy, 190, 160, false);
          if (r >= 0 && gx <= r * MARGIN) ok = true;
        }
        // hop sideways / leap off at any height
        if (!ok) {
          for (let h = v.topY; h <= v.bottomY && !ok; h += 12) {
            const dy = h - p.y;
            if (-dy > deep) continue;
            const hop = reachMin(dy, PHYS.treeHopV, 240, true);
            const leap = reachMin(dy, PHYS.treeLeapV, 330, true);
            const r = Math.max(hop, leap);
            if (r >= 0 && gx <= r * MARGIN) ok = true;
          }
        }
        if (ok && !across(x0, x1, p.y) && airClimb(v, p)) {
          link(n, pid(p));
          climbEdges++;
        }
      }
    }

    // 3. swinging lianas, at the swings the stage gives them (physics.ts swingSetup: a vine beside another swings less)
    const sized = vines.map((v) => ({ ...v }));
    swingSetup(sized);
    for (const v of sized) {
      if (v.vineType !== 'swing_liana') continue;
      const pack = landingPack(v, ground);
      for (const a of ground) {
        if (a.type === 'moving' || a.type === 'drift' || a.type === 'bouncy') continue;
        const dirs: Array<1 | -1> = [];
        if (a.x + a.width <= v.x + 40 && v.x - (a.x + a.width) < 520) dirs.push(1);
        if (a.x >= v.x - 40 && a.x - v.x < 520) dirs.push(-1);
        for (const dir of dirs) {
          const res = swingLandingsIn(a, v, dir, pack, waterY, allowDouble);
          for (const [id, lines] of res) {
            if (lines >= 6 && id !== a.id) {
              link(`p${a.id}`, `p${id}`);
              usedSwing.add(v.id);
              swingEdges++;
            }
          }
        }
      }
    }

    // 3a. liana to liana (ENG-S5, 1-6 beat 4 "The chain"; physics.ts isChain, chainPhase): a liana caught off the one before it, no
    // perch between. Each liana of a chain is a node of its own: a ledge -> A where a running jump catches A (the plain catch), A -> B
    // where a press on A catches B (chainLines, 6 lines or more), and B -> a platform where a press from B's holds lands him (heldLandings).
    // Only lianas that chain are nodes; every other liana keeps step 3's ledge -> ledge flight alone. Only on a stage gen2 built (as
    // roofedDrop): a stage the old generator built keeps the walk it is locked with (lockall: 1-6, 2-1, 2-3, 2-4, 2-7, 3-1..3-3, 3-5..3-9
    // and 4-4 hang lianas within a chain's reach, and their pickups and flags, laid on the walk's reach, would move)
    // A HAND-MADE stage's too (DIRECT-68, 6-8's long curve, 12-23), and there to the left as well: its curve goes back the way he came
    const lianas = gen2Built || stage.direct ? sized.filter((v) => v.vineType === 'swing_liana') : [];
    const chained = new Set<Vine>();
    for (const A of lianas) for (const B of lianas) {
      if (A === B) continue;
      const [a, b] = stage.direct && B.x < A.x ? [mirrored(A), mirrored(B)] : [A, B];
      if (!isChain(a, b) || chainLines(a, b, allowDouble) < 6) continue;
      // (among storeys: a wall from as high as a let-go can rise, 152 px, down to the lower foot shuts the whole leap between them. A lower one is not looked at)
      const [l, r] = A.x < B.x ? [A, B] : [B, A], high = Math.min(A.bottomY, B.bottomY) - 152, deep = Math.max(A.bottomY, B.bottomY);
      if (stage.direct && plats.some((p) => p.type === 'solid' && !p.broken && p.x > l.x && p.x + p.width < r.x && p.y <= high && p.y + p.height >= deep)) continue;
      link(vid(A), vid(B));
      chained.add(A).add(B);
      usedSwing.add(A.id).add(B.id);
      swingEdges++;
    }
    // (ENG-W6CLAW: and a liana he lets go of for a marked root's underside, 6 frames of its swing or more)
    if (stage.clawRoots?.length) for (const v of sized) if (v.vineType === 'swing_liana') for (const dir of [1, -1] as const) for (const [c, lines] of lianaRoots(v, dir, stage.clawRoots, ground, allowGlide)) {
      if (lines < 6) continue;
      link(vid(v), c);
      chained.add(v);
      usedSwing.add(v.id);
      swingEdges++;
    }
    for (const v of chained) {
      for (const a of ground) {
        if (a.type === 'moving' || a.type === 'drift' || a.type === 'bouncy') continue;
        if (a.x + a.width <= v.x + 40 && v.x - (a.x + a.width) < 520 && lianaCaught(a, v, 1, waterY)) link(`p${a.id}`, vid(v));
        if (a.x >= v.x - 40 && a.x - v.x < 520 && lianaCaught(a, v, -1, waterY)) link(`p${a.id}`, vid(v));
      }
      for (const dir of [1, -1] as const) {
        for (const [id, lines] of heldCached(v, dir, landingPack(v, ground), waterY, allowDouble)) if (lines >= 6) link(vid(v), `p${id}`);
      }
    }

    // 3a'. a liana caught off a log over a river's TAIL (ENG-24f, the lead's ruling 11-19, level.md World 2 notes; gen2/riverLay.ts RiverRow
    // .tail): the logs go under short of the far bank, out of a jump's reach, so the way on is the liana a held jump off a riding log catches
    // (riverLay logCatches, the judge's own test). The log -> the liana (a node of its own, as a chain's), the liana -> where a press from
    // its holds lands him (heldLandings, 6 lines or more). The testers' let-go onto the far bank is riverLay tailLianaFaults' (World 1's FAR
    // rule). Only over a tailed river: on any other the logs reach the far bank, and the walks locked on them stay as they are
    for (const r of stage.rivers ?? []) {
      if (!r.tail || r.speed === 0) continue;
      const logs = plats.filter((p) => p.type === 'drift' && p.drift && onRiver(p.drift, r) && !p.broken);
      for (const v of lianasOver(sized, r)) {
        let caught = false;
        for (const l of logs) if (logCatches(v, l.drift!)) { link(`p${l.id}`, vid(v)); caught = true; }
        if (!caught) continue;
        usedSwing.add(v.id);
        swingEdges++;
        for (const [id, lines] of heldCached(v, 1, landingPack(v, ground), waterY, allowDouble)) if (lines >= 6) link(vid(v), `p${id}`);
      }
    }

    // 3c. climbable nets (net.ts netJoins): a net joins every ledge he can take it from to every ledge he can leave it onto
    for (const [a, b] of netJoins(stage.nets ?? [], ground)) link(pid(a), pid(b));

    // 3b. shimmy ropes: a rope joins the two ledges it hangs over, but only counts where EVERY player has the skill (a stage
    // entered before that may have ropes as extras, and must be finishable without them)
    for (const r of stage.ropes ?? []) {
      if (firstWalk && r.required && !ropesCount) errors.push(`rope #${r.id} is needed here, but the player may not have learned the skill yet`);
      if (!ropesCount) continue;
      // (a soldiers' line over the white is linked by its own flights, lineLinks, below)
      if (r.look === 'line') continue;
      // (a rope hung over walkable floor its whole length, 3-2's roof root (gen2 place 'root'), crosses no gap: the floor under it already
      //  joins its ends, so it adds no edge and is no fault. Read from the floor, never the rope's look)
      if (floorUnder(plats, r.g0, r.x0, r.x1)) continue;
      // (a rope joins ledge A and ledge B when each END lies over its ledge by AT LEAST ROPE_OVERLAP - 8: the end over walkable floor,
      //  as far in as the level likes, so a level can hang a root an easy catch in from the lip (ENG-37C, the lead 12-11: the old
      //  exact 44 +-8 forced every catch to a 44 px end, and castBots' child missed it). The ledge holds the end (it starts before the
      //  end's overlap is over) and stops short of the rope's far end, so there is a gap to cross)
      const gapStart = r.x0 + ROPE_OVERLAP;
      const gapEnd = r.x1 - ROPE_OVERLAP;
      const left = plats.filter((p) => Math.abs(p.y - r.g0) < 3 && ext(p)[1] - gapStart > -8 && ext(p)[0] < gapStart + 8 && ext(p)[1] < gapEnd);
      const right = plats.filter((p) => Math.abs(p.y - r.g1) < 3 && ext(p)[0] - gapEnd < 8 && ext(p)[1] > gapEnd - 8 && ext(p)[0] > gapStart);
      if (!left.length || !right.length) {
        if (firstWalk) errors.push(`rope #${r.id} does not join two ledges`);
        continue;
      }
      for (const a of left) for (const b of right) {
        link(pid(a), pid(b));
        link(pid(b), pid(a));
      }
    }

    // (the flowers that throw him home, homeFlowers.ts: from the bough of the low one to where its road lets him down, and to the bough only its throw goes to)
    for (const r of stage.homeFlowers ?? []) for (const f of r.flowers) if (f.road) {
      const under = (q: { x: number; floor: number }) => ground.find((g) => Math.abs(g.y - q.floor) < 4 && q.x >= g.x && q.x <= g.x + g.width), a = under(f);
      for (const to of [f.down, f.find?.to]) { const b = to && under(to); if (a && b) link(pid(a), pid(b)); }
    }

    // (the throw off a leaf that folds, 8-1: sunLeaves.ts; ENG-W5T)
    if (stage.sun) { const { row, ids } = stage.sun; for (const q of sunThrows(row)) { const to = plats.find((p) => Math.abs(p.y - q.y) < 2 && p.x <= q.x && p.x + p.width >= q.x); if (to) link(`p${ids[q.from]}`, pid(to)); } }
    // (the stick he bounces on, who lies there and the trees he grows: stickReach.ts; ENG-W6LEAF)
    if (stage.stick) for (const [a, b] of stickLinks(stage, plats, isEasy())) link(pid(a), pid(b));
    // (in the feet of the offended moth, 8-5: mothReach.ts; ENG-W5F)
    if (stage.moths) for (const r of mothRides(stage.moths, stage.greatMoth)) { const a = floorOf(ground, r.from), b = floorOf(ground, r.to); if (a && b) link(pid(a), pid(b)); }
    // (his head and the heat, 9-2: riseReach.ts; ENG-W5G)
    if (stage.rises) for (const [a, b] of riseRides(stage.rises, ground)) link(`p${a}`, `p${b}`);
    // (the back that swims him over, 2-10: ferry.ts. Who comes onto it is carried to the far bank, and only there: the floor past his tip, over the water; DIRECT-64)
    if (stage.ferry) { const back = plats.find((p) => p.id === stage.ferry!.id), far = plats.find((p) => p.x > stage.ferry!.row.x + FERRY.tip && p.y < stage.ferry!.row.water && stage.exitTotemX >= p.x && stage.exitTotemX <= p.x + p.width); if (back && far) link(pid(back), pid(far)); }
    // (the moth who carries him home, 8-9: woodVoice.ts `lift`. She comes to his call, sits down beside him and flies him to where she sleeps: from every floor she hears him on and has room on; ENG-W6BASKET)
    for (const m of stage.woodVoice?.moths ?? []) if (m.lift) { const to = plats.find((p) => Math.abs(p.y - m.floor) < 2 && p.x <= m.x && p.x + p.width >= m.x); if (to) for (const p of plats) if (p !== to && p.y > m.floor && p.width >= 2 * WOOD.moth.beside && Math.hypot(Math.max(p.x + WOOD.moth.beside, Math.min(p.x + p.width - WOOD.moth.beside, m.x)) - m.x, p.y - m.floor) < WOOD.hears.him - 40) link(pid(p), pid(to)); }
    // (ENG-W6CLAW: the marked roots' undersides, clawReach.ts: rolled to, caught, let go of)
    if (stage.clawRoots?.length) for (const [a, b] of clawLinks(stage.clawRoots, ground, allowGlide, allowDouble)) link(a, b);

    // 3b'. the soldiers' lines over the white (4-4; lineLinks, ENG-44A): each line a node, linked by the hops and swings that reach it
    if (ropesCount) {
      const swingers = sized.filter((v) => v.vineType === 'swing_liana');
      for (const [a, b] of lineLinks(stage.ropes ?? [], ground, swingers, stage.zones ?? [], waterY, allowGlide, allowDouble)) {
        link(a, b);
        if (a.startsWith('v') || b.startsWith('v')) { usedSwing.add(Number((a.startsWith('v') ? a : b).slice(1))); swingEdges++; }
      }
    }

    // 3c. warm air (4-7): with the leaf open in an updraft he rises to its top and hangs there, his feet about LIFT_HOVER under its top,
    // then drifts off it, still gliding (the warm air gave him back a whole glide). In: walk or jump off a ledge and glide into it, at
    // any depth it reaches down to. Out: from the top, a drift with the leaf open onto any ledge below it (a ledge above is out of reach).
    drafts.forEach((u, i) => {
      const n = `u${i}`;
      const in0 = u.x0 + LIFT_INSIDE, in1 = u.x1 - LIFT_INSIDE;
      if (in1 <= in0) return;
      for (const a of plats) {
        if (a.type === 'bouncy') continue;
        const [x0, x1] = ext(a);
        // the deepest he can glide in at: the bottom of the air, never as far down as the mist
        const d = Math.min(u.bottom - 40 - a.y, deep);
        if (d < 0 || a.y + d < u.top + 40) continue;
        const gap = Math.max(0, in0 - x1, x0 - in1);
        const r = Math.max(reachGlide(-d, false), reachGlide(-d, true));
        if (r >= 0 && gap <= r * MARGIN - TAKEOFF_SLACK) link(pid(a), n);
      }
      const hover = u.top + LIFT_HOVER;
      for (const b of plats) {
        const drop = b.y - hover;
        if (drop < 10 || drop > deep) continue;
        const [x0, x1] = ext(b);
        const gap = Math.max(0, x0 - u.x1, u.x0 - x1);
        let r = Infinity;
        for (const dt of SIM_DTS) r = Math.min(r, flightReach(-drop, { v0: 0, vx: PHYS.maxRun, dbl: false, dt, glide: true }));
        if (r >= 0 && gap <= r * MARGIN - LIFT_SLACK) link(n, pid(b));
      }
    });

    // 3d. the moss slide (4-7, mossSlide.ts, mossReach.ts): from a floor he walks onto a run at its ground end, walks or jumps off a ledge
    // onto it; then the slide is flown as the engine plays it (no stop on a slope, a throw at a lip, a jump off the slope's face at any
    // moment, a walk on from a level stop), each way off it a link to the floor it lands on
    if (mossPaths.length) {
      const rf: ReachFloor[] = plats.filter((p) => p.type !== 'bouncy').map((p) => { const [x0, x1] = ext(p); return { key: pid(p), x: x0, y: p.y, width: x1 - x0 }; });
      const atEnd = (run: number, end: 0 | 1) => {
        const P = mossPaths[run].run.pts, q = end === 0 ? P[0] : P[P.length - 1];
        const f = plats.find((p) => Math.abs(p.y - q.y) < 1 && q.x >= ext(p)[0] - 1 && q.x <= ext(p)[1] + 1);
        return f ? pid(f) : null;
      };
      const mo = { easy: isEasy(), leaf: allowGlide, bodyW: 44 /* his body (engine.ts player.width) */, foot: cfg.levelHeight + 100, deep, lift: (x: number, y: number) => drafts.some((u) => x >= u.x0 && x <= u.x1 && y >= u.top && y <= u.bottom) };
      const memo = new Map<string, Set<string>>();
      for (const a of plats) {
        if (a.type === 'bouncy') continue;
        const [ax0, ax1] = ext(a);
        const entries: MossRide[] = [];
        mossPaths.forEach((m, i) => {
          for (const dir of [1, -1] as const) {
            const ex = dir > 0 ? ax1 : ax0;
            // (walked in at a ground end level with this floor's end: on at his run, the slope's share of it)
            const P = m.run.pts;
            const end = Math.abs(P[0].x - ex) < 2 && Math.abs(P[0].y - a.y) < 1 && dir > 0 ? 0 : Math.abs(P[P.length - 1].x - ex) < 2 && Math.abs(P[P.length - 1].y - a.y) < 1 && dir < 0 ? 1 : -1;
            if (end >= 0) {
              const s = end === 0 ? 0.5 : m.len - 0.5;
              entries.push({ run: i, s, v: dir * PHYS.maxRun * Math.cos(mossAt(m, s).a) });
            }
          }
        });
        // (walked or jumped off either end, Jump held or not: where on a run he comes down)
        for (const dir of [1, -1] as const) {
          const ex = dir > 0 ? ax1 : ax0;
          for (const vy of [0, -PHYS.jumpV]) for (const held of [true, false]) {
            const f = mossFlight(mossPaths, rf, ex + dir * 2, a.y, dir * PHYS.maxRun, vy, held, -PHYS.cutV, mo);
            if (f && 'ride' in f) entries.push(f.ride);
          }
        }
        if (!entries.length) continue;
        const k = entries.map((r) => `${r.run}:${Math.round(r.s / 8)}:${Math.round(r.v / 25)}`).join('|');
        let outs = memo.get(k);
        if (!outs) memo.set(k, (outs = mossOutcomes(mossPaths, rf, entries, atEnd, mo)));
        for (const r of entries) mossFrom[r.run].add(pid(a));
        for (const b of outs) if (b !== pid(a)) link(pid(a), b);
      }
    }

    // a scripted way on that is no jump or climb (7-4: the floor crumbles into the slide, and the slide comes out in the chamber)
    for (const l of stage.links ?? []) for (const from of pieces.get(l.from)?.length ? pieces.get(l.from)! : [`p${l.from}`]) for (const to of pieces.get(l.to)?.length ? pieces.get(l.to)! : [`p${l.to}`]) link(from, to);

    // 4. walk the graph
    const begins = opts.from ?? { x: stage.spawnX, y: stage.spawnY };
    const start = plats.find((p) => begins.x >= ext(p)[0] - 4 && begins.x <= ext(p)[1] + 4 && Math.abs(p.y - begins.y) < 6);
    if (!start) return false;
    startKey = pid(start);
    seen = new Set<string>([pid(start)]);
    const q = [pid(start)];
    while (q.length) {
      const n = q.pop()!;
      for (const m of adj.get(n) ?? []) {
        if (!seen.has(m)) {
          seen.add(m);
          q.push(m);
        }
      }
    }
    return true;
  };

  // walk the stage; while there is a boulder he can get behind, roll it into its slot and walk again
  for (;;) {
    layout();
    if (!walk()) {
      errors.push('no platform under the spawn point');
      return finish();
    }
    firstWalk = false;
    let rolled = false;
    for (const w of pouring) {
      if (!w.plug || opts.frozen?.has(w.plug.platformId)) continue;
      const b = byId.get(w.plug.platformId);
      // (only into a slot its roll reaches)
      if (!b?.push || b.push.max - b.width < w.plug.atX - 2 || b.push.min > w.plug.atX + 2) continue;
      const x = boulderX(b.id);
      const toRight = w.plug.atX >= x;
      const behind = plats.find((p) => Math.abs(p.y - (b.y + b.height)) < 2 && (toRight ? Math.abs(p.x + p.width - x) < 2 : Math.abs(p.x - (x + b.width)) < 2));
      if (behind && seen.has(pid(behind))) {
        rolledTo.set(b.id, w.plug.atX);
        rolled = true;
      }
    }
    // (a wall somebody takes down, once he has been to them with it standing: wallOpeners.ts, ENG-W6HERD)
    for (const o of openers) {
      if (opened.has(o.wall)) continue;
      const there = o.places.every((at) => plats.some((p) => Math.abs(p.y - at.y) < 6 && at.x >= p.x - 4 && at.x <= p.x + p.width + 4 && (at.to === undefined || (at.to >= p.x - 4 && at.to <= p.x + p.width + 4)) && seen.has(pid(p))));
      if (there) { opened.add(o.wall); rolled = true; }
    }
    if (!rolled) break;
  }
  /** is there a way back from where he falls (wayBack.ts, ENG-W6HERD) */
  const backless = (goals: readonly string[]): Held[] => {
    let air: AirWorld | undefined; // (made if a fall is asked at all)
    const down = new Map<Platform, { to: number; lands: (p: Platform) => boolean }>(), gapOf = (a: Platform, b: Platform) => { const [a0, a1] = ext(a), [b0, b1] = ext(b); return Math.max(0, b0 - a1, a0 - b1); };
    const flies = (a: Platform, b: Platform) => { const gap = gapOf(a, b), dy = a.y - b.y; if (gap > 1400 || dy > airSet.bound.ledge.top || tooFar('ledge', gap, dy, b)) return false; const [a0, a1] = ext(a), [b0, b1] = ext(b); return !(pouring.length && waterBetween(a0, a1, a.y, b0, b1, b.y)) && !((goes(a) || goes(b)) && blockBetween(a, b, a0, a1, b0, b1)) && airLedge(a, b); };
    const falls = (a: Platform, b: Platform) => { if (tooFar('ledge', gapOf(a, b), a.y - b.y, b)) return false; let f = down.get(a); if (!f || f.to < b.y) { const [x0, x1] = ext(a), to = Math.max(b.y, a.y + 600); down.set(a, (f = { to, lands: airFrom({ x0, x1, y0: a.y, y1: a.y }, (air ??= airOf(airNow(), stage, plats)), airSet.bound.ledge.top, airReachBy.ledge, to, plats) })); } return f.lands(b); };
    // (past its end: no wall there, and under it nothing he could stand on)
    const off = (p: Platform) => [p.x - BODY_HALF - 4, p.x + p.width + BODY_HALF + 4].some((x) => x > stripLo && x < stripHi && !blocks.some((c) => c !== p && c.id !== p.id && x > c.x - BODY_HALF && x < c.x + c.width + BODY_HALF && blockBeside(p.y, BODY_H, c)) && !plats.some((q) => q.y >= p.y - 2 && x > ext(q)[0] - BODY_HALF && x < ext(q)[1] + BODY_HALF));
    return noWayBack({ plats, adj, key: pid, start: startKey, ext, goes, room, flies, falls, off, hold: airSet.bound.climb.top + BODY_H, waterY, stage }, goals);
  };
  opts.inspect?.({ plats, adj, key: pid, seen, boulderX, pouring, noWayBack: backless });
  reachedIds = [...new Set([...seen].filter((k) => k.startsWith('p')).map((k) => Number(k.slice(1).split('~')[0])))];
  const reach = (p: Platform) => seen.has(pid(p));
  const reachPlats = plats.filter(reach);

  // exit
  const exitP = plats.find((p) => stage.exitTotemX >= ext(p)[0] && stage.exitTotemX <= ext(p)[1] && Math.abs(p.y - stage.exitTotemY) < 6);
  if (!exitP) errors.push('no platform under the exit totem');
  else if (!reach(exitP)) errors.push(`exit platform ${exitP.id} is not reachable`);
  else if (opts.parts && !opts.from) errors.push(...heldFaults(backless([pid(exitP)]))); // (ENG-W6HERD: a level of many walks asks it of each, tideCheck.ts)

  // checkpoints
  let lastX = -1;
  // (a stage with a route, a gen2 tower: its flags run both ways in x, storey by storey, so the order that matters is the engine's
  // own, each flag further ALONG THE ROUTE than the one before, gen2/tower.ts flagFurther. Every other stage: as ever)
  // (a LOOP's flags, laid in the order he meets them (DirectLayout.flagsMet), are judged in that order the same way: flagFurther)
  const routed = !!(stage as { gen2?: { tower?: { route?: unknown } } }).gen2?.tower?.route || (stage.checkpoints ?? []).some((c) => c.order !== undefined);
  let lastCp: { x: number; y: number } | undefined;
  for (const cp of stage.checkpoints ?? []) {
    const p = plats.find((q2) => cp.x >= ext(q2)[0] && cp.x <= ext(q2)[1] && Math.abs(q2.y - cp.y) < 6);
    // (a flag on a moss run, no floor there (the lead's ruling 12-19, ENG-MOSSBODY job 4): on a run he comes onto, where the ride from
    //  the run's top reaches it on the moss, never in a valley nor before one his ride on stops in: mossSlide.ts mossFlagFault)
    const mi = p ? -1 : mossPaths.findIndex((m) => cp.x >= m.x0 && cp.x <= m.x1 && Math.abs(mossAt(m, mossS(m, cp.x)).y - cp.y) < 6);
    if (mi >= 0) {
      const why = mossFlagFault(mossPaths[mi], cp.x, isEasy());
      if (why) errors.push(`checkpoint at x=${Math.round(cp.x)} on a moss run: ${why}`);
      else if (![...mossFrom[mi]].some((k) => seen.has(k))) errors.push(`checkpoint at x=${Math.round(cp.x)} is on a moss run he never comes onto`);
    } else if (!p || !reach(p)) errors.push(`checkpoint at x=${Math.round(cp.x)} is not on a reachable platform`);
    if (routed ? lastCp && !flagFurther(stage, { further: () => false }, cp, lastCp) : cfg.objectiveType !== 'ascent' && cp.x <= lastX) errors.push('checkpoints are out of order');
    lastX = cp.x;
    lastCp = cp;
  }

  // items must be near something reachable
  const heldGlide = skillHeldAt('glide', (cfg.worldIndex - 1) * 10 + cfg.miniIndex);
  // (the nets he gets onto: a pickup held on one is touched as he climbs past it, with no ledge beside it, net.ts netsHeld)
  const heldNets = netsHeld(stage.nets ?? [], plats, reach);
  const nearReachable = (x: number, y: number) => {
    for (const p of reachPlats) {
      const [x0, x1] = ext(p);
      if (dxTo(x0, x1, x) <= 150 && p.y - y >= -14 && p.y - y <= 190) return true;
      // (ENG-W5D: over a jelly, as high as its own throw or its swell carries him, with a second jump at the top)
      const own = Math.max(p.throwV ?? 0, p.swellV ?? 0);
      if (own && dxTo(x0, x1, x) <= 60 && p.y - y >= 0 && p.y - y <= (own * own + PHYS.doubleV * PHYS.doubleV) / (2 * PHYS.gravUp) + 40) return true;
    }
    // over a moss run he came onto: anywhere a slide or a jump off its face carries him (a jump's rise and a little)
    for (let i = 0; i < mossPaths.length; i++) {
      const m = mossPaths[i];
      if (x < m.x0 || x > m.x1 || ![...mossFrom[i]].some((k) => seen.has(k))) continue;
      if (mossPickup(m, x, y)) return true;
    }
    for (const n of heldNets) if (netTouches(n, x, y)) return true;
    if (stage.stick && stickTakes(stage, x, y, isEasy())) return true;
    // up the warm air he rode
    for (let i = 0; i < drafts.length; i++) {
      const u = drafts[i];
      if (seen.has(`u${i}`) && x >= u.x0 && x <= u.x1 && y >= u.top && y <= u.bottom) return true;
    }
    for (const v of vines) {
      if (seen.has(vid(v)) && Math.abs(x - v.x) < 70 && y >= v.topY - 40 && y <= v.bottomY) return true;
      if (usedSwing.has(v.id) && Math.abs(x - v.x) < 190 && y >= v.topY - 40 && y <= v.bottomY + 20) return true;
    }
    // pickups along a glide: below a reachable ledge and within how far the leaf carries at that height (a glide's flowers, out over a drop)
    if (heldGlide) {
      for (const p of reachPlats) {
        const [x0, x1] = ext(p);
        const dy = p.y - y; // > 0: the pickup is above the ledge's top
        if (dy > 100 || dy < -900) continue;
        const r = reachGlide(dy, false);
        if (r >= 0 && dxTo(x0, x1, x) <= r * MARGIN - TAKEOFF_SLACK) return true;
      }
    }
    // pickups hanging under a rope (reached by shimmying along it)
    for (const r of stage.ropes ?? []) {
      if (x >= r.x0 && x <= r.x1 && y >= ropeYAt(r, x) + 10 && y <= ropeYAt(r, x) + HANG_DROP + 4) return true;
    }
    return false;
  };
  for (const c of stage.collectibles) {
    if (c.type === 'exit_totem') continue;
    if (!nearReachable(c.x, c.y)) errors.push(`${c.type} #${c.id} at (${Math.round(c.x)}, ${Math.round(c.y)}) is out of reach`);
  }
  // a pickup must be in the open: not inside a platform (a flower on a ditch floor once sat in the bridge deck over it, a few in a mushroom),
  // not outside the strip the hero can walk, and not on top of another pickup
  for (const c of stage.collectibles) {
    if (c.type === 'exit_totem') continue;
    if (c.x < stripLo || c.x > stripHi) errors.push(`${c.type} #${c.id} is outside the walkable strip`);
    // (in a stage that is not a climb the engine stops him at the shrine: nothing beyond it can be picked up. Beyond is the way he travels
    //  at the end: a stage whose last leg runs LEFT (config.travel 'left', gen2 legs) has its shrine at its left end, ENG-27)
    const ahead = cfg.travel === 'left' ? -1 : 1;
    // (ENG-W6MUD: a stage that goes UP has no wall at its shrine, stageModes.ts `up`: he goes on both sides of it, whatever its goal)
    //  Nor has one that goes nowhere (`stay`: 7-9, 8-7, 8-8), the same bounds in stageModes.ts: 8-7's petals lie all along its foot. realPlay.test.ts holds this to the engine's own walls
    const noWall = cfg.travel === 'up' || cfg.travel === 'stay';
    if (cfg.objectiveType !== 'ascent' && !noWall && stage.exitTotemX > 0 && (c.x - stage.exitTotemX) * ahead > PAST_SHRINE) errors.push(`${c.type} #${c.id} lies past the shrine, where he cannot go`);
    // (ENG-W6MUD: in the open where it is laid, not at the top of the water it is fetched from)
    const at = asLaid(c);
    for (const q of stage.platforms) {
      if (q.broken || q.type === 'drift' || q.type === 'moving' || isDeck(q)) continue;
      const p = asLaid(q);
      if (at.x >= p.x && at.x <= p.x + p.width && at.y > p.y + 2 && at.y < p.y + p.height - 2) {
        errors.push(`${c.type} #${c.id} at (${Math.round(at.x)}, ${Math.round(at.y)}) is inside platform ${p.id}`);
        break;
      }
    }
  }
  {
    const live = stage.collectibles.filter((c) => c.type !== 'exit_totem').map(asLaid).sort((a, b) => a.x - b.x);
    for (let i = 0; i < live.length; i++) {
      for (let j = i + 1; j < live.length && live[j].x - live[i].x < PICKUP_APART; j++) {
        if (Math.hypot(live[j].x - live[i].x, live[j].y - live[i].y) < PICKUP_APART) {
          errors.push(`${live[i].type} #${live[i].id} and ${live[j].type} #${live[j].id} overlap`);
          break;
        }
      }
    }
  }

  // quota
  const count = (f: (t: string) => boolean) => stage.collectibles.filter((c) => f(c.type)).length;
  const need = cfg.targetCount;
  if (cfg.objectiveType === 'harvest' && count((t) => t === 'flower' || t === 'leaf') < need) errors.push('not enough flowers/leaves for the quota');
  if (cfg.objectiveType === 'rescue' && count((t) => t === 'cage') < need) errors.push('not enough cages for the quota');
  if (cfg.objectiveType === 'relic_hunt' && count((t) => t === 'relic') < need) errors.push('not enough relics for the quota');
  // (a purge or gauntlet whose goal counts petals (goals.ts goalCountsPetals: 1-9) holds the animals its sockets lay: its goal is her
  //  petals, never a count of animals beaten; BUILD-19)
  if ((cfg.objectiveType === 'purge' || cfg.objectiveType === 'gauntlet') && !goalCountsPetals(cfg)) {
    // (4-9: a capuchin guard blown off its ledge counts as one defeated, w4Play.ts)
    const w4 = (stage as { proto?: { w4?: { monkeys?: Array<{ job: string; x: number; blowOff?: number }> } } }).proto?.w4;
    const guards = (w4?.monkeys ?? []).filter((m) => m.job === 'guard' && m.blowOff);
    const foes = [...stage.enemies.map((e) => e.x), ...guards.map((m) => m.x)];
    if (foes.length < need) errors.push('not enough enemies for the quota');
    // only those on the way to the exit can be defeated: one that waits beyond it is no use to the quota
    else if (foes.filter((x) => x <= stage.exitTotemX + 35).length < need) errors.push('not enough enemies before the exit for the quota');
  }

  // fairness: nothing hostile right on top of the player when they spawn or respawn
  // (each flag is compared at its own height: in a climb the flags are far above the spawn, so judging every enemy against
  // the spawn's height let an eagle sit right over a flag)
  const safeSpots = [{ x: stage.spawnX, y: stage.spawnY, flag: false }, ...(stage.checkpoints ?? []).map((c) => ({ x: c.x, y: c.y, flag: true })), { x: stage.exitTotemX, y: stage.exitTotemY, flag: false }];
  for (const e of stage.enemies) {
    // (a kit sweeper, gen2/stillLay castWatches (World 1's eagle): its laid x is only its stretch's start, and its eye crosses the whole
    // stretch, so it is judged by the STRETCH, as a walker by its patch, against the start and the shrine. A flag inside or beside it is
    // fair: every respawn stands the cast down for the stretch's whole calm and its eye then warns before it starts across (castPlay.ts
    // calm; eagleKit.test "back at a flag inside its stretch"), and stillFaults holds a hide within one calm's walk of every spot of it)
    const swept = isKitSweeper(e);
    for (const s of safeSpots) {
      if (swept && s.flag) continue;
      if (Math.abs(e.y - s.y) >= 400) continue;
      // (a flier is judged by where it hangs, a walker by how close its patch of ground comes)
      const d = swept ? dxTo(e.patrolMinX, e.patrolMaxX, s.x) : e.type === 'eagle' ? Math.abs(e.x - s.x) : Math.min(Math.abs(e.x - s.x), dxTo(e.patrolMinX, e.patrolMaxX, s.x));
      if (d < (e.type === 'eagle' && !swept ? 300 : SAFE_APPROACH)) errors.push(`enemy #${e.id} stands too close to a safe spot at x=${Math.round(s.x)}`);
    }
  }

  // rivers: the logs must be spaced so a hop between neighbours is easy, and a bank must stand at each end of the water
  for (const r of stage.rivers ?? []) {
    const logs = plats.filter((p) => p.type === 'drift' && p.drift && onRiver(p.drift, r));
    // (still water, a lily pond, has no current and no logs: it is crossed on its pads, which the reach check covers)
    if (r.speed === 0 || r.open) { /* no logs to space */ }
    // (a ferry raft, run by a sluice: one wide log that carries him the whole way across, river.ts `raft`)
    else if (r.raft && logs.length === 1 && logs[0].width >= 160) { /* one raft */ }
    else if (logs.length < 2) errors.push(`river at x=${Math.round(r.x0)} has fewer than two logs`);
    else {
      const d = logs[0].drift!;
      const spacing = ((d.x1 - d.x0 + d.width) / logs.length);
      const gap = spacing - d.width;
      // (the current against him or with him: a river he crosses right to left (RiverZone.way, a leg laid left) flows with him at dir -1)
      const limit = hopLimit((d.dir * (r.way ?? 1)) as 1 | -1);
      if (gap < 60) errors.push(`river at x=${Math.round(r.x0)}: logs overlap or nearly touch`);
      // (under a liana the logs are a let-go's landing, never hopped: gen2/riverLay.ts lianaRiverFaults holds the drop instead, ENG-24; a
      //  liana over the river's TAIL throws over open water, so the logs before it are hopped as ever: river.ts lianasOverLogs, ENG-24f)
      if (gap > limit && !lianasOverLogs(stage.vines ?? [], r).length) errors.push(`river at x=${Math.round(r.x0)}: ${Math.round(gap)}px between logs is too far to hop`);
    }
    const near = plats.some((p) => p.type === 'solid' && p.x + p.width >= r.x0 - 2 && p.x + p.width <= r.x0 + 2);
    const far = plats.some((p) => p.type === 'solid' && p.x >= r.x1 - 2 && p.x <= r.x1 + 2);
    if ((!near || !far) && !r.wheelPond) errors.push(`river at x=${Math.round(r.x0)} has no bank at one end`);
  }

  // the stage's bead rooms and where each one's bead can light (beadCheck.ts beadLight), worked out once, only when a dark gap asks
  let beadMemo: BeadRoomLight[] | null = null;
  const beadRooms = () => (beadMemo ??= opts.beads ? opts.beads() : beadRoomsOf(stage));
  // how many hops each piece lies from the spawn on the graph the walk went over last (a breadth-first pass over the same links: the walk
  // itself is depth-first and keeps no order), worked out once, only when a gust lane asks which way he crosses one of its gaps
  let hopsMemo: Map<string, number> | null = null;
  const hops = () => {
    if (hopsMemo) return hopsMemo;
    const h = new Map<string, number>([[startKey, 0]]);
    const q = [startKey];
    for (let i = 0; i < q.length; i++) for (const m of adj.get(q[i]) ?? []) if (!h.has(m)) { h.set(m, h.get(q[i])! + 1); q.push(m); }
    return (hopsMemo = h);
  };
  const windRead: WindLaneRead[] = [];

  // zones (Worlds 3 and 4): a rhythm that can always be waited out, a hop that is possible in either state, nothing hostile or
  // risky standing inside one
  for (const z of stage.zones ?? []) {
    const at = `${z.kind} zone at x=${Math.round(z.x0)}`;
    const idle = idleTime(z);
    if (!isStatic(z) && idle < 2.0) errors.push(`${at}: only ${idle.toFixed(1)}s quiet between bursts (needs 2s to be waitable)`);
    if (!isStatic(z) && z.warn < 0.9) errors.push(`${at}: warning of ${z.warn}s is too short`);
    if (z.kind === 'spore' && sporeClearTime(z) < SPORE_CLEAR_MIN - 0.001) errors.push(`${at}: only ${sporeClearTime(z).toFixed(1)}s awake between clouds (needs ${SPORE_CLEAR_MIN}s to cross)`);
    if (z.kind === 'tide') {
      const need = tideCrossTime(z.x1 - z.x0);
      if (idle + z.warn < need) errors.push(`${at}: low tide of ${(idle + z.warn).toFixed(1)}s is shorter than the ${need.toFixed(1)}s the crossing takes`);
      const wall = plats.filter((p) => p.type === 'solid' && Math.abs(p.x + p.width - z.x0) < 4 || Math.abs(p.x - z.x1) < 4).length;
      if (wall < 2) errors.push(`${at}: no bank at one end of the mudflat`);
    }
    if (z.kind === 'dark' && !z.night) { // (`night`: ENG-W6LIGHTS)
      // every gap in the dark must have fireflies close enough to light it; or, inside a bead room (3-8), the room's bead, lying where
      // it can lie (landed on a ledge where beadCheck lands it, or set down on the room's ground), lights the gap's middle (ENG-38C)
      const solids = plats.filter((p) => p.type === 'solid' && p.x < z.x1 && p.x + p.width > z.x0).sort((a, b) => a.x - b.x);
      // (a gap is open ground between the furthest anything has reached so far and the next piece: a stone standing on a floor that runs
      // on past it leaves no gap)
      let reach = solids.length ? solids[0].x + solids[0].width : 0;
      let lip = solids[0];
      for (let i = 1; i < solids.length; i++) {
        const gap = solids[i].x - reach;
        const mid = reach + gap / 2;
        // (the gap's middle at the height between its two lips: the piece it opens from and the piece it closes on)
        const y = (lip.y + solids[i].y) / 2;
        if (solids[i].x + solids[i].width > reach) { reach = solids[i].x + solids[i].width; lip = solids[i]; }
        if (gap <= 24) continue;
        if ((z.lights ?? []).some((l) => Math.abs(l.x - mid) <= 120 && l.r >= 150)) continue;
        if (beadRooms().some((b) => mid >= b.box.x0 && mid <= b.box.x1 && y >= b.box.y0 && y <= b.box.y1 && b.lights(mid, y))) continue;
        errors.push(`${at}: a ${Math.round(gap)}px gap at x=${Math.round(mid)} has no light on it`);
      }
    }
    if (z.kind === 'crumble') {
      const tiles = plats.filter((p) => p.type === 'fragile' && p.crumbleAfter !== undefined && p.x >= z.x0 - 2 && p.x < z.x1).sort((a, b) => a.x - b.x);
      let run = 0;
      for (let i = 0; i < tiles.length; i++) {
        const t = tiles[i];
        const crossing = t.width / (PHYS.maxRun * 0.9);
        if (crossing > (t.crumbleAfter ?? 0) * 0.75) errors.push(`${at}: a tile holds ${t.crumbleAfter}s but takes ${crossing.toFixed(2)}s to cross`);
        run = i > 0 && Math.abs(t.x - (tiles[i - 1].x + tiles[i - 1].width)) < 2 ? run + 1 : 1;
        if (run > CRUMBLE_RUN_MAX) errors.push(`${at}: ${run} crumbling tiles in a row with no slab to rest on`);
        if (i > 0 && Math.abs(t.y - tiles[i - 1].y) > CRUMBLE_STEP + 1) errors.push(`${at}: tiles step by ${Math.abs(t.y - tiles[i - 1].y)}px`);
        if (t.width !== CRUMBLE_TILE_W) errors.push(`${at}: tile of unexpected width ${t.width}`);
      }
    }
    if (isDamaging(z)) {
      if (z.warn < 1.1) errors.push(`${at}: a damaging zone needs at least 1.1s of warning`);
      if (z.active > 1.2) errors.push(`${at}: a damaging zone fires for ${z.active}s, too long to dodge`);
      // a safe pocket between neighbours: room to stand between two columns while one of them fires
      for (const o of stage.zones ?? []) {
        if (o === z || !isDamaging(o) || o.x0 < z.x0 || Math.abs(o.baseY - z.baseY) > 40) continue;
        const gapPx = o.x0 - z.x1;
        if (gapPx < 110) errors.push(`${at}: only ${Math.round(gapPx)}px to the next column, no room to stand between them`);
      }
    }
    if (z.active > 3.0) errors.push(`${at}: stays active ${z.active}s, longer than a player should have to wait`);
    if (z.kind === 'wind' && z.force > 160) errors.push(`${at}: gust of ${z.force} px/s is too strong`);
    for (const e of keepsClear(z) ? stage.enemies : []) {
      if (e.x > z.x0 - 30 && e.x < z.x1 + 30 && e.y > (isDamaging(z) ? z.baseY - 150 : z.top) && e.y < z.bottom + 60) errors.push(`enemy #${e.id} stands inside the ${at}`);
    }
    // (a flag in the dark cannot be seen)
    for (const c of keepsClear(z) ? stage.checkpoints ?? [] : []) {
      if (c.x > z.x0 && c.x < z.x1 && c.y > z.top && c.y < z.bottom) errors.push(`a checkpoint flag stands inside the ${at}`);
    }
    // every gap the zone covers: a plain jump must cross it, and a headwind must still leave the double jump a way over
    // (a gust lane's footing is the ground at its floor he crosses it on: a piece more than a double jump's rise (SAFE.rise2) over the
    // lane's floor is no stepping stone of his there (4-2's way back: the top's catch 510 over the floor inside the lane's box), ENG-WIND)
    const under = plats
      .filter((p) => p.type === 'solid' && p.x < z.x1 && p.x + p.width > z.x0 && p.y > z.top && p.y < z.bottom + 20 && (z.kind !== 'wind' || p.y >= z.baseY - SAFE.rise2))
      .sort((a, b) => a.x - b.x);
    const read: WindLaneRead | undefined = z.kind === 'wind' ? { x0: z.x0, x1: z.x1, dir: z.dir, footing: under.map((p) => p.id), gaps: [] } : undefined;
    let reach = under.length ? under[0].x + under[0].width : 0;
    for (let i = 1; i < under.length && z.kind !== 'crumble' && z.kind !== 'dark'; i++) {
      const gap = under[i].x - reach;
      reach = Math.max(reach, under[i].x + under[i].width);
      if (gap <= 24) continue;
      // (which way he crosses it: from the lip he reaches first, the one fewer hops from the spawn on the check's own graph; a tie or a lip
      // never reached reads east, as play runs. A lane he crosses going west (a loop's way back) is a tailwind for him at dir -1, ENG-WIND)
      const a = under[i - 1], b = under[i];
      const ha = z.kind === 'wind' ? hops().get(pid(a)) : undefined, hb = z.kind === 'wind' ? hops().get(pid(b)) : undefined;
      const travel: 1 | -1 = ha !== undefined && hb !== undefined && hb < ha ? -1 : 1;
      const [from, to] = travel === 1 ? [a, b] : [b, a];
      read?.gaps.push({ west: a.id, east: b.id, gap: Math.round(gap), hopsWest: ha, hopsEast: hb, travel, tie: ha !== undefined && ha === hb, lipY: from.y });
      // (a tailwind over a glide gap, World 8's night gusts: from the stage the glide is guaranteed, the gust can only carry a forward
      // glide further, so the gap is the glide's to cross, not a plain jump's)
      const glideGap = z.kind === 'wind' && z.dir === travel && allowGlide && gap <= reachGlide(from.y - to.y, true);
      if (gap > SAFE.gap1 && !glideGap) errors.push(`${at}: a ${Math.round(gap)}px gap is wider than a plain jump`);
      if (z.kind === 'wind' && z.dir === -travel && gap + z.force * 0.7 > SAFE.gap2) errors.push(`${at}: a headwind of ${z.force} makes the ${Math.round(gap)}px gap too far even for a double jump`);
    }
    // the box holds the flight it is for: the gust acts at his body (ZONE_BODY_UP over his feet), so from each gap's takeoff lip (or, with
    // no gap, the lane's floor) the box must hold that point from the takeoff to the top of a plain jump (JUMP_RISE); a box shorter than
    // that lets go of him mid-jump and the gust does nothing for the flight it is laid for (a row's own `up`, direct/lay.ts, ENG-WIND)
    if (read) {
      const lips = read.gaps.length ? read.gaps.map((g) => g.lipY) : [z.baseY];
      for (const y of [...new Set(lips)]) {
        const peak = y - ZONE_BODY_UP - JUMP_RISE;
        if (z.top > peak + 0.5) errors.push(`${at}: its box stops ${Math.round(z.top - peak)}px under the top of his jump from the footing at y=${Math.round(y)}, the gust would let go of him mid-jump`);
        if (z.bottom < y - ZONE_BODY_UP) errors.push(`${at}: its box ends over his body as he stands at y=${Math.round(y)}, the gust never reaches him there`);
      }
      windRead.push(read);
    }
  }
  opts.windLanes?.(windRead);

  // nothing floats below the water
  for (const p of plats) {
    if (stage.waterY !== undefined && p.y > stage.waterY - 20 && p.height < 50) {
      errors.push(`platform ${p.id} is under the waterline`);
    }
  }

  if (stage.lanes?.length) errors.push(...checkLanes(stage));
  return finish();

  function finish(): CheckResult {
    return {
      ok: errors.length === 0,
      errors,
      stats: {
        platforms: plats.length,
        reachablePlatforms: reachedIds.length,
        vines: stage.vines.length,
        maxGapUsed: Math.round(maxGapUsed),
        swingEdges,
        climbEdges,
      },
      reachableIds: reachedIds,
    };
  }
}


/**
 * Each lane of every two-lane fork is checked on its own: with the other lane taken away, the player must still get from the shared split
 * platform to the shared join platform. (The whole-stage check above only proves that SOME route exists; a fork's lanes are both real
 * routes, and a lane that cannot be crossed is a trap for whoever picks it.) The check runs on the stretch around the fork only, so it is cheap.
 */
export function checkLanes(stage: GeneratedStage): string[] {
  const errors: string[] = [];
  const mid = (p: Platform) => p.x + p.width / 2;
  for (const f of stage.lanes ?? []) {
    const split = stage.platforms.find((p) => !p.broken && p.x <= f.x0 - 40 && p.x + p.width >= f.x0 - 10 && Math.abs(p.y - f.splitY) < 4);
    const join = stage.platforms.find((p) => !p.broken && p.x <= f.x1 + 10 && p.x + p.width >= f.x1 + 60 && Math.abs(p.y - f.joinY) < 4);
    if (!split || !join) { errors.push(`fork #${f.id} has no shared split or join platform`); continue; }
    for (const side of ['high', 'low'] as const) {
      const other = side === 'high' ? f.low : f.high;
      const dropP = new Set(other.platforms);
      const dropV = new Set(other.vines);
      const dropR = new Set(other.ropes);
      const x0 = split.x - 40;
      const x1 = join.x + join.width + 40;
      const mini: GeneratedStage = {
        ...stage,
        platforms: stage.platforms.filter((p) => p.x + p.width >= x0 && p.x <= x1 && !dropP.has(p.id)),
        vines: stage.vines.filter((v) => v.x >= x0 && v.x <= x1 && !dropV.has(v.id)),
        ropes: (stage.ropes ?? []).filter((r) => r.x0 >= x0 && r.x1 <= x1 && !dropR.has(r.id)),
        enemies: [],
        collectibles: [],
        checkpoints: [],
        rivers: undefined,
        zones: undefined,
        lanes: undefined,
        spawnX: mid(split),
        spawnY: split.y,
        exitTotemX: mid(join),
        exitTotemY: join.y,
      };
      const res = validateStage(mini);
      const bad = res.errors.filter((e) => /exit|spawn|rope/.test(e));
      if (bad.length) errors.push(`fork #${f.id} ${side} lane cannot be crossed (${bad[0]})`);
    }
  }
  return errors;
}
