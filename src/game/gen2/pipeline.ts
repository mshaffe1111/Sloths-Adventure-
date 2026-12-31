/**
 * gen2/pipeline — the new stage generator's six passes (DESIGN.md), deterministic from a seed:
 *
 *   1 planBudget      what the stage must be: seconds, D(world, stage) in the world's band, margins, threat, quotas (Easy vs Normal)
 *   2 missionGraph    the stage's beats from its archetype: a Kishotenketsu sawtooth of nodes, each a share of the clock
 *   3 layStage        sections picked per node (shuffle bag + cooldown + corridor clamp) and stitched exit anchor -> entry anchor,
 *                     every seam and every inner jump sized from the jump envelope (maxGap): beatable by construction
 *   4 fillSockets     sockets filled: linked source/receptor pairs first, props, creatures by threat budget and Poisson spacing,
 *                     pickups, flags, Dot's tips, quota items, petal arcs over the jumps
 *   5 checkAndRepair  levelCheck (+ puzzleCheck through it); local repair first (a stone in a seam, a stray pickup or animal taken
 *                     out, one section swapped), a whole re-roll only when that fails; then the time model (stageTime.ts)
 *   6 dress           the world's decor sets, rotated by the roll (artRoll.ts), the beats for the inspector
 *
 * The result is a GeneratedStage (what the engine already plays) with the hand-built stages' proto extras, and `gen2` (what was built).
 * Same seed, same stage; Easy and Normal share the seed AND the section sequence (Normal picks, Easy lays the same picks by its rules).
 */
import { doKept, figure, keptOf, layNoting, layWith, listening, listsLaid } from './kept.ts';
import { worldVerdictLines } from './worldVerdicts.ts';
import { layMoon, moveMoon, oneBeam } from '../moon.ts';
import { layPacer } from './pacerLay.ts';
import { layFlood } from './floodLay.ts';
import { doubleSpans, layTempo } from '../tempo.ts';
import { raceEndsOf, type RaceEndSaid, type RaceEnds } from '../pacer.ts';
import { layPost } from './postLay.ts';
import { layColumnDress } from './columnDressLay.ts';
import { withSetting } from '../settingDials.ts';
import { LAID_ASKS } from './walkedSpan.ts';
import { rollLook } from '../artRoll.ts';
import { hollowLogSize } from '../w1NewArt.ts';
import { FLAG_H } from '../stageArt.ts';
import { STAGE_ART_FRAMES } from '../stageArtData.ts';
import { chainLines, doubleAllowed, gripsOf, heldLandings, jumpOK, SAFE_APPROACH, SLOT, STEP_WALK, swingLandings, validateStage, walkUnder } from '../levelCheck.ts';
import { JUMP_CLEAR, jumpEdges } from '../stageMetrics.ts';
import { APEX, BANDS, bounceLipOverCap, CAP_UP, dropArc, gapEnvelope, judgedOnArcs, linkArcs, lesserArcs, riseEnvelope, BLOCK_H, LEVEL_DROP, SPARE } from './reach.ts';
import { classify, fallHazard, headroomOf, judgeRoll, mustTakeVerdicts, NOT_JUDGED_ALL, TAUGHT, verdictLines, type Judged11, type RouteAsk } from './verdicts.ts';
import { PROMISES_11, realFalls } from './promises11.ts';
import { gapCatchY, localExtent, reflectLocal, routeAt, routeOf, storeyLimit, TOWER, towerCatches, towerFalls, towerFlagBreaches, towerFlags, towerGates, stopVines, towerHandOns, towerLids, towerDescents, towerSkips, TowerRefusal, towerVaults, towerVineCuts, vertical, type Route, alongOf, inMetOrder, towerGateRoofs, gateBand } from './tower.ts';
import { CLIMB_CLEAR, climbX } from '../vineTop.ts';
import { LAND_IN, repairLandings } from './landings.ts';
import { findW1Pits } from '../w1Pits.ts';
import { HURT_BEDS } from '../hurtBeds.ts';
import type { Drop, JudgedStage } from './verdicts.types.ts';
import { AHEAD, landingAhead, SWING_CAM, SWING_SEEN } from '../cameraFollow.ts';
import { CHAIN, chainPhase, chainWindow, DOUBLE_RISE, forwardEndLands, JUMP_RISE, LETGO_FLIGHTS, PHYS, pressWindow, reachGlide, reachJump, SWING, SWING_CLEAR, swingClearance, swingReach, TAKEOFF_SLACK, vineAmp, WALL_H, type AirBody, type SwingVine } from '../physics.ts';
import { bounceReusedAt, comboGuaranteedAt, missionOf, skillGuaranteedAt } from '../skills.ts';
import { SHRINE_STOP } from '../rules.ts';
import { endAboveWindow, WINDOW_AT } from '../storyChecks.ts';
import { addKitPlatforms, type Anchor, type PieceSpec, type RoomSpec, type Wire } from '../puzzleKit.ts';
import type { ProtoExtras, StageHint } from '../protoStage.ts';
import { trapFaults } from '../dropTrap.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import { fastFloor, MODEL_FAST, MODEL_TYPICAL, modelStage, targetSeconds, TIME, walkSpeed, type ModelParams } from '../stageTime.ts';
import type { Collectible, Enemy, LevelConfig, Platform, Rope, Vine } from '../types.ts';
import { goalCountsPetals, heldEasyGoal } from '../goals.ts';
import { ROOT_SPEED, ROPE_MIN_GAP, ROPE_OVERLAP, ROPE_RISE } from '../rope.ts';
import { layRiver, riverFaults, riverRowOn, riverWidth } from './riverLay.ts';
import { layPads, padFaults, padRowWidth, snapFaults, PAD_LAY } from './rideLay.ts';
import { castDef } from '../predators/registry.ts';
import { checkOnClock } from '../predators/core.ts';
import { layWheel, waterFloors, stageWheels, streetFromJetty, wheelFaults, wheelSpan } from './wheelLay.ts';
import { sweepBox } from '../wheel.ts';
/** the room a wheel's rider takes over its top floor (px): his body and a hop's margin, kept clear of catch boughs */
const WHEEL_RIDER = 96;
import type { ClockDef } from '../stageKit.types.ts';
import { waterUnder, type RiverZone } from '../river.ts';
import { CRUMBLE_TILE_W, crumbleTime, keepsClear, tideCrossTime, type Zone } from '../zones.ts';
import { sporeZoneOn } from './spore.ts';
import { darkRims, glowFlags, litAfter, rootPatches, type DarkRim } from './dark.ts';
import { creakLimb, needless } from './creak.ts';
import { layChase } from './chaseLay.ts';
import { rollsOf } from './rollLay.ts';
import { CooldownQueue, pickWeighted, poissonPlace, ShuffleBag, WorldOnce, type RoutePiece } from './variety.ts';
import { checkCode, formatToken, JOB_OF, LETTER_OF, MARK_OF, parseCode, type CodeToken } from './nodeCode.ts';
import { askMisses, asksOf, HAZARDS, hazardMiss, hazardNeeds, hazardRegistry, sectionLays, TYPE_OF_LETTER, type NodeAsks, onClock } from './nodeAsks.ts';
import { columnFrame, columnWalls, legMarks, legsOf, mixed, reflectLeg, upOrDown, WALL, type Frame, type LaidLeg, type Travel, legOverlaps } from './legs.ts';
import {
  EASY_ENEMY_SHARE,
  EASY_LANDING,
  LIANA,
  MARGIN,
  QUIET,
  TIDE,
  versionKey,
  WATER_LINE,
  WATER_WARN,
  type PitKind,
  type SectionPiece,
  type Archetype,
  type BuildRequest,
  type CreatureDef,
  type Difficulty,
  type FilledSocket,
  type Gen2Meta,
  type Gen2Stage,
  type LianaGrip,
  type LianaSwing,
  type LocalAnchor,
  type LocalRoomSpec,
  type MissionGraph,
  type MissionNode,
  type NodeJob,
  type NodeShape,
  type NodeDials,
  type GraphBrief,
  type ContentType,
  type Move,
  type Phase,
  type PlacedSection,
  type PlanSlot,
  type PortKind,
  type Range,
  type Repair,
  type Rng,
  type SectionTemplate,
  type Socket,
  type StageBudget,
  type StageSink,
  type WorldKit,
  type WorldManifest,
} from './types.ts';

// ───────────────────────────── seeded numbers ─────────────────────────────

/** a seeded stream (mulberry32) from a seed and any salts: the same numbers give the same stream */
export function rngFor(seed: number, ...salts: number[]): Rng {
  let a = (Math.imul(seed | 0, 0x9e3779b1) ^ 0x2545f491) >>> 0;
  for (const s of salts) a = (Math.imul(a ^ (s | 0), 0x85ebca77) + 0x6d2b79f5) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** a number from a Range */
export const roll = (rng: Rng, r: Range): number => (typeof r === 'number' ? r : r[0] + (r[1] - r[0]) * rng());
const mid = (r: Range): number => (typeof r === 'number' ? r : (r[0] + r[1]) / 2);
const R = Math.round;
/** a crumbling ruin tile's thickness: the painted slab's (crumbleArt.ts draws it 46 px deep, its hanging moss not solid), so nothing
 *  stands in the air under it or clips through it */
const CRUMBLE_H = 40;
/** a wall-less hurt bed's bare shelf either side, px (R-165.604 box 4): about half Pokey's drawn 89.1 (heroSprite.ts), a ledge end he reads
 * as the rock its bed lies on (STAGE-RULES §4) */
export const HURT_BASE_LIP = 40;

// ───────────────────────────── the jump envelope ─────────────────────────────

/**
 * The widest gap a required jump may have (px between the edges), for a target `dyUp` px higher (negative: lower), with one jump or
 * two: `margin` of the physical reach (Gemini D2: 0.65 Easy, 0.82 Normal), and never more than what levelCheck accepts (its 0.97 and
 * the 70 px take-off slack), so a gap laid from it always validates. -1 when no jump of that kind gets that high.
 */
/** how high a mushroom's bounce carries him over its cap (px): the bounce's own rise (bounceV), then the one air jump it leaves him
 *  (engine.ts jumpsLeft = 1: the double's impulse) */
/** the highest a rolled graph's stage may stand (world y): the camera never scrolls above 0; the shipped stages keep their top
 *  platform at 290-400 px and their pickups at 255 or lower on screen (main's 1-1, 1-4, 1-5); a petal arc rises up to about 86 px over
 *  its platform, so 360 keeps every pickup at 274 or lower */
export const CAMERA_TOP = 360;
export const BOUNCE_REACH = (PHYS.bounceV * PHYS.bounceV) / (2 * PHYS.gravUp) + (PHYS.doubleV * PHYS.doubleV) / (2 * PHYS.gravUp);
/** how high the bounce alone carries him over its cap (px, ~181): what a bounce lip may ask before a stage teaches the air jump with it */
export const BOUNCE_ALONE = (PHYS.bounceV * PHYS.bounceV) / (2 * PHYS.gravUp);
export function maxGap(dyUp: number, dbl: boolean, margin: number): number {
  const phys = reachJump(dyUp, dbl);
  if (phys < 0) return -1;
  const accept = Math.max(reachJump(dyUp, false), reachJump(dyUp, true)) * 0.97 - TAKEOFF_SLACK - 4;
  return Math.max(-1, Math.min(margin * phys, accept));
}
/**
 * The widest gap a required leaf glide may have (World 8's moonlight glides): `margin` of the glide's physical reach off a double jump
 * (reachGlide), never more than what levelCheck links on that stage (jumpLinkGap, which counts the glide once every player has it), and
 * never less than a double jump's own envelope (a stage before the glide is guaranteed gets a double-jump gap).
 */
export function glideGap(dyUp: number, budget: Pick<StageBudget, 'margin' | 'world' | 'stage' | 'doubleTaught'>): number {
  const dbl = maxGap(dyUp, true, budget.margin);
  const link = jumpLinkGap(dyUp, budget.world, budget.stage, budget.doubleTaught) - 4;
  const g = reachGlide(dyUp, true);
  return g < 0 ? dbl : Math.max(dbl, Math.min(budget.margin * g, link));
}
/** the highest a required rise may be (px): `share` of a jump's height (one jump or two) */
export const riseLimit = (dbl: boolean, share: number): number => share * (dbl ? DOUBLE_RISE : JUMP_RISE);
/**
 * The envelope a stage lays to: on 1-1 (reach.ts judgedOnArcs, THE BOUNDARY) the flown bands, never physics.ts's closed form (ADR-001
 * §3); every other stage exactly as before. A 1-1 level gap (the landing no more than 20 px up) is laid to the band's top (reach.ts
 * gapEnvelope); a raised landing has no flown figure (reach.md flew level gaps only), so it keeps the closed-form shape, capped by it.
 */
export function gapFor(dyUp: number, dbl: boolean, budget: Pick<StageBudget, 'id' | 'margin' | 'difficulty'>): number {
  if (!judgedOnArcs(budget.id)) return maxGap(dyUp, dbl, budget.margin);
  const env = gapEnvelope(dbl, budget.difficulty, budget.id);
  return dyUp > 20 ? Math.min(maxGap(dyUp, dbl, budget.margin), env) : env;
}
/** is a laid piece's lip thin (under reach.md's 50 px block)? read off the shape as layStage builds it (`mk`): a bank stands to the
 *  ground (a block), a branch is 24 px and a stone 22 (thin), a hollow log its art's height, any other its own `h` */
export const thinLaid = (pc: Pick<SectionPiece, 'shape' | 'h'>, w: number): boolean =>
  pc.shape === 'bank' ? false : pc.shape === 'branch' || pc.shape === 'stone' ? true : pc.shape === 'hollow' ? hollowLogSize('moss', R(w)).height < BLOCK_H.px : (pc.h ?? 24) < BLOCK_H.px;
/** the highest rise a piece is laid to: on 1-1 the band's top (reach.ts riseEnvelope); elsewhere `k` of riseLimit, as before */
export const riseCap = (dbl: boolean, k: number, budget: Pick<StageBudget, 'id' | 'riseShare' | 'difficulty'>, thin = false): number =>
  judgedOnArcs(budget.id) ? riseEnvelope(dbl, budget.difficulty, thin) : riseLimit(dbl, budget.riseShare) * k;

/** a hop rock rolled under the engine's wall is laid in the wall's first HOP_SPREAD px, by its roll's share of its range (the Designer's
 *  FR9 / FR9b low stumps, 50-56: "every hop stump a wall, 50 px or more") */
export const HOP_SPREAD = 6;
/** how far before a hop's face a piece he reaches it from may end, and how far over or under its top, to be the way he comes to it level
 *  or from above (a step down a stair, the stumps of a descent): no climb to judge there */
const ARRIVE = { dx: 60, over: 100, under: 20 } as const;

/**
 * A hop rock on 1-1 (R-165.122; ENGINE-AUDIT-B B-04, B-05): an `on` block he lands on (a stump, a rock, a log across the floor), laid by
 * one rule instead of each section's numbers:
 *   - a wall (B-04): never under WALL_H, the engine's side wall (physics.ts), so a plain walk is stopped by it, never passes through it;
 *   - its climb judged (B-05): from where he really climbs it (the highest lower surface before its face that a single reaches at that
 *     rise, the floor it stands on included), an ask the verdicts judge like every laid jump. A rock he comes to level or from above (a
 *     descent's stumps) asks no climb;
 *   - its climb kept in the band: a hop's rise over that take-off is clamped to the setting's single-rise band. A rock whose range
 *     starts in Normal's double-teach rise band over its take-off is a double obstacle (the fallen trunk, 137-140: "too tall for one
 *     jump"): it keeps the double's clamp and is judged as a double.
 * Posts under a log (not landings), mushrooms and hollow logs are not hop rocks, nor a perch (a stump with a mushroom on it: the Designer's
 * FR9b perch exception keeps it under 50 px, w1.ts `perch`). Every other stage lays as before (THE BOUNDARY).
 */
function hopLay(pc: SectionPiece, range: Range, rolled: number, h0: number, x: number, a: LocalPiece, out: readonly LocalPiece[], budget: StageBudget): { h: number; ask?: LocalAsk } {
  if (!pc.landing) return { h: h0 };
  let h = h0;
  if (h < WALL_H) {
    const [lo, hi] = typeof range === 'number' ? [range, range] : range;
    h = WALL_H + (hi > lo ? (Math.min(hi, Math.max(lo, rolled)) - lo) / (hi - lo) : 0) * HOP_SPREAD;
  }
  const walk = (q: LocalPiece) => !q.hang && !q.crumble && q.shape !== 'bouncy' && q.w > 0 && (q.landing || q.main) && q.x < x;
  const top = a.y - h;
  if (out.some((q) => walk(q) && q !== a && q.x + q.w >= x - ARRIVE.dx && q.y <= top + ARRIVE.under && q.y >= top - ARRIVE.over)) return { h };
  const dblOK = budget.moves.includes('double');
  // (the take-off: the least climb among the lower surfaces a single reaches the face from)
  const takeOff = (t: number) => {
    let best: LocalPiece | undefined;
    for (const q of out) {
      if (!walk(q) || q.y <= t + 0.5) continue;
      const rise = q.y - t, gap = Math.max(0, x - (q.x + q.w));
      if (gap > 0 && gap > gapFor(rise, false, budget)) continue;
      if (!best || q.y < best.y || (q.y === best.y && q.x + q.w > best.x + best.w)) best = q;
    }
    return best;
  };
  const take = takeOff(top);
  if (!take) return { h };
  // (a double obstacle by its data: even the low end of its range over this take-off stands in Normal's double-teach rise band, as the
  // fallen trunk's 137-140 does. Between the single band and that, no move is built for it: a hop, clamped into the single band, as a
  // stile's 100 px step 137 px past the step before it, too far for a single at that rise, is)
  const lowRise = take.y - (a.y - Math.max(typeof range === 'number' ? range : range[0], WALL_H));
  const dblLo = (BANDS['double-teach-rise'].normal as { lo: number }).lo;
  const dbl = !!pc.block || (dblOK && lowRise >= dblLo);
  if (!dbl) {
    const cap = riseCap(false, 1, budget);
    if (take.y - top > cap) h = a.y - (take.y - cap);
  }
  const yLand = a.y - h;
  return { h, ask: { x0: Math.min(take.x + take.w, x), x1: x, yTake: take.y, yLand, move: dbl ? (pc.block === 'bounce' ? 'bounce' : 'double') : 'single', ...(pc.block ? { block: pc.block } : {}), thin: false, key: pc.key } };
}

// ───────────────────────────── the liana's reach ─────────────────────────────

/**
 * The engine's self-swinging vine (physics.ts TIMED, setTimedSwing): one there-and-back every `period` s (Normal 2.85, Easy 3.3), at
 * most `amp` radians either side, the sweet spot (a let-go there is the Tarzan leap) between these shares of the swing past straight
 * down. The swing a liana gets when its setting names none; the pipeline test fails if physics.ts's own numbers drift from these.
 */
export const VINE = {
  period: { normal: 2.85, easy: 3.3 },
  amp: 0.45,
  sweet: { normal: [-0.15, 0.9], easy: [-0.4, 1.2] },
} as const;

/**
 * The release window of a liana (s): of ONE swing, how long a press to let go toward the perch gets him onto it (its top `far.y`, from
 * `far.x` for `far.w` px), the worse of the holds its grip dial names (levelCheck gripsOf), and with a dial only the presses that see the
 * whole perch (SWING_SEEN). The ONE place gen2 sizes a swing by: the engine's own physics.ts pressWindow (the
 * press as engine.ts plays it, RELEASE's forgiveness, timedLaunch's leap, LETGO_FLIGHTS) on this difficulty's swing (settingDials.ts
 * withSetting, put back as it was after).
 */
export function lianaRelease(v: Pick<Vine, 'x' | 'topY' | 'bottomY'>, swing: LianaSwing, far: { x: number; y: number; w: number }, difficulty: Difficulty, held = false): number {
  return withSetting(difficulty, () => {
    const A = { x: v.x, topY: v.topY, bottomY: v.bottomY, swingAmp: swing.amp, swingPeriod: swing.period, swingPhase: 0 };
    const hits = (c: AirBody, _t: number, prevY: number) => c.vy >= 0 && prevY <= far.y + 14 && c.y >= far.y && c.x > far.x + 10 && c.x < far.x + far.w;
    // (a liana laid by its grip dial (World 1's rows) is laid by what he SEES: a press counts only if the perch's far end is in the view
    // as he presses, at the swing camera's full ease on the narrowest gate phone (cameraFollow.ts SWING_SEEN; R-165.225, Matt 11-14:
    // "shorter swings" that fit upright). Dial-free lianas (Worlds 6-8's) are as they were)
    // (of a long landing, the part the camera shows whole: cameraFollow.ts perchBox)
    // (and so is the last liana of a chain, `held`: linked by the engine's press (levelCheck heldLandings), not the plain check's ~370 px,
    // its band runs past the view: ENG-S5's upright still showed its LONG perch off screen as he pressed)
    const seen = swing.grip || held ? (px: number) => far.x + Math.min(far.w, SWING_CAM.perch) <= px + SWING_SEEN : undefined;
    return pressWindow(A, hits, LETGO_FLIGHTS, gripsOf(swing.grip, v.bottomY - v.topY), seen) / 1000;
  });
}

/**
 * A chain's release window (s; ENG-S5, 1-6 beat 4 "The chain"): of ONE swing on liana A, how long a press to let go toward B, the next
 * liana (no perch between), puts his hands on B as it swings, B at the phase the stage gives it (physics chainPhase, as swingSetup sets
 * it), the worse of the holds A's grip dial names; a press counts only if B's WHOLE swing (its anchor's x plus its foot's reach, the far
 * side) is within SWING_SEEN of him as he presses (the swing camera leads with it: cameraFollow.ts landingAhead). The engine's own press
 * (physics chainWindow, pressWindow) on this difficulty's swing (settingDials.ts withSetting, put back after).
 */
export function chainRelease(a: Pick<Vine, 'x' | 'topY' | 'bottomY'>, sa: LianaSwing, b: Pick<Vine, 'x' | 'topY' | 'bottomY'>, sb: LianaSwing, difficulty: Difficulty): number {
  return withSetting(difficulty, () => {
    const A: SwingVine = { x: a.x, topY: a.topY, bottomY: a.bottomY, swingAmp: sa.amp, swingPeriod: sa.period, swingPhase: 0 };
    const B0: SwingVine = { x: b.x, topY: b.topY, bottomY: b.bottomY, swingAmp: sb.amp, swingPeriod: sb.period };
    const B = { ...B0, swingPhase: chainPhase(A, B0) };
    const far = B.x + swingReach(B);
    return chainWindow(A, B, LETGO_FLIGHTS, gripsOf(sa.grip, a.bottomY - a.topY), (px) => far <= px + SWING_SEEN) / 1000;
  });
}
/** the swing two neighbouring lianas `dx` apart may keep, each (radians, at most `amp`): half the clear space between them, as
 *  physics.ts swingSetup sizes a liana beside another, so their swings never meet (swingClearance) */
export const chainAmp = (dx: number, len: number, amp: number): number => {
  const room = (dx - SWING_CLEAR.body - SWING_CLEAR.margin) / 2;
  return room <= 0 ? 0 : Math.min(amp, Math.asin(Math.min(1, room / Math.max(1, len))));
};

/**
 * The widest gap levelCheck joins by a jump to a ledge `dyUp` px higher (negative: lower), on stage `world`-`stage`: a jump, a double
 * jump from mission 6, and the leaf glide once every player has it (World 5 on: 457 px on the flat), as levelCheck reckons them (its
 * 0.97 and the take-off slack). -1 when no jump gets that high. A swing's perch lies past it, or the swing is not needed.
 */
export function jumpLinkGap(dyUp: number, world: number, stage: number, doubleTaught?: boolean): number {
  const mission = (world - 1) * 10 + stage;
  let r = doubleAllowed({ worldIndex: world, miniIndex: stage, doubleTaught }) ? Math.max(reachJump(dyUp, false), reachJump(dyUp, true)) : reachJump(dyUp, false);
  if (skillGuaranteedAt('glide', mission)) r = Math.max(r, reachGlide(dyUp, false), reachGlide(dyUp, true));
  return r < 0 ? -1 : r * 0.97 - TAKEOFF_SLACK;
}

/** release windows already flown, by their rounded numbers (a section's rolls repeat across a build's passes and its Easy twin) */
const RELEASE_CACHE = new Map<string, number>();

/**
 * Where the perch after a liana may start (its near end), relative to the liana's ledge: the band of near ends whose release window
 * is at least `need` (lianaRelease), and which the level check of today links too (levelCheck swingLandings, 6 lines or more: until
 * branch vine-fix changes it, both must hold), as [lo, hi], never nearer than `min`; null when none does. `from` is the ledge the
 * swing starts from. A liana with a grip dial is checked at its hold, with the double if `dbl` (the stage allows it: levelCheck
 * flightLandings), as the window is.
 */
export function lianaBand(from: { x: number; y: number; w: number }, v: Pick<Vine, 'x' | 'topY' | 'bottomY'>, swing: LianaSwing, dy: number, w: number, need: number, min = -Infinity, difficulty: Difficulty = 'normal', dbl = false, held = false): [number, number] | null {
  const window = (x: number) => {
    const key = [R(v.x - from.x - from.w), R(v.topY - from.y), R(v.bottomY - from.y), R(x - from.x - from.w), R(dy), R(w), swing.amp.toFixed(3), swing.period.toFixed(3), swing.grip ?? '', difficulty, held ? 'held' : ''].join(',');
    let r = RELEASE_CACHE.get(key);
    if (r === undefined) RELEASE_CACHE.set(key, (r = lianaRelease(v, swing, { x, y: from.y + dy, w }, difficulty, held)));
    return r;
  };
  const near: Platform = { id: -1, x: from.x, y: from.y, width: from.w, height: 90, type: 'solid' };
  // (`held`: the last liana of a chain, caught off the one before it, never off `from`: the walk's own link from a held liana, levelCheck
  // heldLandings, at the swing it is laid with)
  const linked = held
    ? (x: number) => (heldLandings({ id: -1, x: v.x, topY: v.topY, bottomY: v.bottomY, swaySpeed: 1.1, swayPhase: 0, vineType: 'swing_liana', isSwingingVine: true, swingAmp: swing.amp, swingPeriod: swing.period, ...(swing.grip ? { grip: swing.grip } : {}) }, 1, [near, { id: -2, x, y: from.y + dy, width: w, height: 90, type: 'solid' }], 1e9, dbl).get(-2) ?? 0) >= 6
    : (x: number) => (swingLandings(near, { id: -1, x: v.x, topY: v.topY, bottomY: v.bottomY, swaySpeed: 1.1, swayPhase: 0, vineType: 'swing_liana', isSwingingVine: true, ...(swing.grip ? { grip: swing.grip } : {}) }, 1, [near, { id: -2, x, y: from.y + dy, width: w, height: 90, type: 'solid' }], 1e9, dbl).get(-2) ?? 0) >= 6;
  // (ENG-16E, R-165.246: a perch laid by what he SEES (a grip dial, or a chain's last liana, `held`) is laid only where the testers'
  // let-go lands him with margin: the press at the swing's forward end (physics FORWARD_END), from every hold the dial names, his middle
  // half his body inside the perch (LAND_IN, STAGE-RULES §1 "lands with margin"). The window counts every press of a swing, so its far end
  // could lie past it: 1-6's chain at half the swing landed 8-17 px in (BUILD-16d E1), its FAR perches fell short (BUILD-16c))
  const forward = swing.grip || held
    ? (x: number) => {
      const key = ['fwd', R(v.x - from.x - from.w), R(v.topY - from.y), R(v.bottomY - from.y), R(x - from.x - from.w), R(dy), R(w), swing.amp.toFixed(3), swing.period.toFixed(3), swing.grip ?? '', difficulty].join(',');
      let r = RELEASE_CACHE.get(key);
      if (r === undefined) {
        // (on this setting's swing, every dial put back after: settingDials.ts withSetting, R-165.251)
        r = withSetting(difficulty, () => {
          const y = from.y + dy;
          const A: SwingVine = { x: v.x, topY: v.topY, bottomY: v.bottomY, swingAmp: swing.amp, swingPeriod: swing.period, swingPhase: 0 };
          const lands = (c: AirBody, _t: number, prevY: number) => c.vy >= 0 && prevY <= y + 14 && c.y >= y && c.x >= x + LAND_IN.px && c.x <= x + w - LAND_IN.px;
          return forwardEndLands(A, lands, gripsOf(swing.grip, v.bottomY - v.topY)) ? 1 : 0;
        });
        RELEASE_CACHE.set(key, r);
      }
      return r === 1;
    }
    : () => true;
  let lo = -1;
  let hi = -1;
  for (let x = R(Math.max(v.x + 40, min)); x <= v.x + 900; x += 20) {
    if (window(x) >= need) {
      if (lo < 0) lo = x;
      hi = x;
    } else if (lo >= 0) break;
  }
  if (lo < 0) return null;
  // (today's check: from the far end of the band in, the first it links and the testers' let-go lands)
  while (hi >= lo && !(linked(hi) && forward(hi))) hi -= 20;
  return hi >= lo ? [lo, hi] : null;
}

// ───────────────────────────── pass 1: the budget ─────────────────────────────

/**
 * The inspector's quick player (tools/inspect eraRoll pickRoute: a fast thumb on the quickest way through; what curation and the
 * length rule measure) needs at least `seconds` (STAGE-RULES §1, §2 "Length"). The pipeline can't run the inspector (it ships), so it
 * holds the time model's fast player to `seconds / ratio`: the quick player runs at least `ratio` of the model's fast player.
 * Measured 2026-10-28 over 100-400 rolls per stage and setting: lowest 0.851 (World 5's 5-7, Easy); 0.86-0.90 for the rest of 5-7,
 * 5-9 and the toy world's 5-4 and 5-7, about 1.0 for a harvest. Re-measure when a world's sections change the mix (the pipeline
 * test checks the quick route itself on the toy world).
 */
export const QUICK = { seconds: 120, ratio: 0.84 } as const;

/**
 * The seconds a self-swinging liana costs (Matt, 2026-10-28): on average he waits half of what is not its release window for the
 * swing to come round, then rides half a swing across: (period - window) / 2 + period / 2. stageTime's model gives every liana a flat
 * TIME.swingExtra (2.5 s) over walking its gap, the cost of a pumped swing, which ran a liana-heavy stage a minute over what the
 * inspector's quick route takes (6-1: 0.68 of the model with 17 lianas).
 */
export const lianaSeconds = (swing: LianaSwing, window: number): number => (swing.period - window) / 2 + swing.period / 2;

/**
 * The time model on a gen2 stage: stageTime's modelStage, with each of its lianas (proto.gen2.lianas: swing, release window, gap)
 * costing lianaSeconds in place of walking its gap plus TIME.swingExtra. What the length loop and Gen2Meta.modelled read.
 */
export function gen2Model(st: GeneratedStage & { proto?: ProtoExtras }, P: ModelParams): number {
  let t = modelStage(st, P).total;
  const lianas = ((st.proto as { gen2?: { lianas?: Array<LianaSwing & { window?: number; x0?: number; x1?: number }> } } | undefined)?.gen2?.lianas ?? []);
  for (const l of lianas) {
    if (l.window === undefined || l.x0 === undefined || l.x1 === undefined) continue;
    t += lianaSeconds(l, l.window) - (l.x1 - l.x0) / walkSpeed(P) - TIME.swingExtra;
  }
  return t + glowStops(st, P);
}

/**
 * The seconds the glowworms' dark makes him stand (R-165.615): every drop ON HIS WAY (a stage laid down a tower: the route's steps,
 * gen2/tower.ts routeOf) that leaves a rim in the dark whose landing's light sleeps is a stop. He brakes to a stand at the rim, stands
 * until the light wakes (dark.ts litAfter: GLOW_STILL, zones.ts, plus the wake's travel out to it at GLOW_REACH.speed; the engine's
 * glowWake, engine.ts), then starts again: the braking and the start cost what walking that ground does not (v / 2 x deceleration and
 * v / 2 x acceleration, PHYS's ground numbers). One stop per drop: the first rim the drop meets (the highest in its box, then the
 * nearest its start); a light already woken by an earlier stop costs nothing. The model (stageTime's zoneExtra.dark is 0) counted none
 * of it, so a tower down a glow dark (3-1: ~14 rims) read short and grew. A stage with no sleeping light (World 1 and 2; the fireflies'
 * dark, whose lights never sleep) costs 0: unchanged. A stage with no route (a run in the glow dark) also costs 0 today (named: next).
 */
export function glowStops(st: Pick<GeneratedStage, 'platforms' | 'zones'>, P: ModelParams): number {
  if (!st.zones?.some((z) => z.lights?.some((l) => l.sleep && !l.clock))) return 0;
  const route = (st as { gen2?: { tower?: { route?: Route } } }).gen2?.tower?.route;
  if (!route) return 0;
  const v = walkSpeed(P);
  const brake = v / (2 * PHYS.groundDec) + v / (2 * PHYS.groundAcc);
  const rims = darkRims(st).filter((r) => r.light && r.land.y > r.y + 8);
  const steps: Array<[{ x: number; y: number }, { x: number; y: number }]> = [];
  let at = route.spawn;
  for (const g of route.legs) { steps.push([at, g.entry], [g.entry, g.exit]); at = g.exit; }
  steps.push([at, route.exit]);
  const woken = new Set<object>();
  let t = 0;
  for (const [a, b] of steps) {
    if (b.y - a.y <= 8) continue;
    const lo = Math.min(a.x, b.x) - 60, hi = Math.max(a.x, b.x) + 60;
    let rim: DarkRim | undefined;
    for (const r of rims) {
      if (r.y < a.y - 8 || r.y > b.y + 8 || r.x < lo || r.x > hi || r.land.y > b.y + 8) continue;
      if (!rim || r.y < rim.y || (r.y === rim.y && Math.abs(r.x - a.x) < Math.abs(rim.x - a.x))) rim = r;
    }
    const l = rim?.light;
    if (!rim || !l || !l.sleep || l.clock || woken.has(l)) continue;
    const wait = litAfter(l, rim.x, rim.y, rim.dir);
    if (!Number.isFinite(wait)) continue;
    woken.add(l);
    t += brake + wait;
  }
  return t;
}

/**
 * Each world's difficulty band (§1b), in D units: Gemini's D_base from 10 (World 1) to 65 (World 10), the band from 1.5 under it to
 * 7.5 over it. Neighbours overlap by about 3 (less than a world); the next world's middle (D_base + 9.1) stays above this world's top.
 */
export function bandFor(world: number): readonly [number, number] {
  const base = 10 + ((world - 1) * 55) / 9;
  return [base - 1.5, base + 7.5];
}
/** where each stage (1-9) sits in its world's band: up and down (a breather after a hard one), the last the hardest; stage 1 sits
 *  just under the last of the world before (F2) */
export const STAGE_HEAT = [0.05, 0.3, 0.45, 0.35, 0.6, 0.5, 0.75, 0.65, 1.0] as const;

export function difficultyScore(world: number, stage: number, band = bandFor(world)): number {
  return band[0] + (band[1] - band[0]) * STAGE_HEAT[Math.max(0, Math.min(8, stage - 1))];
}

/** a stage that fights for its goal: a purge or gauntlet whose goal counts animals. One whose goal counts petals (goals.ts goalCountsPetals:
 *  1-9) lays its sockets' animals and no more: no top-up, no reserve for top-up fights, never "thin" or short of animals (BUILD-19) */
export const fightsForGoal = (b: Pick<StageBudget, 'archetype' | 'world' | 'stage' | 'countSet'>): boolean =>
  (b.archetype === 'purge' || b.archetype === 'gauntlet') && !b.countSet && !goalCountsPetals({ objectiveType: b.archetype, worldIndex: b.world, miniIndex: b.stage });

export function planBudget(config: LevelConfig, manifest: WorldManifest, difficulty: Difficulty): StageBudget {
  const archetype = config.objectiveType as Archetype;
  if ((config.objectiveType as string) === 'boss_lair') throw new Error('gen2: the guardian lair is hand-built');
  const band = manifest.band ?? bandFor(config.worldIndex);
  const D = difficultyScore(config.worldIndex, config.miniIndex, band);
  const heat = (D - band[0]) / (band[1] - band[0]);
  const easy = difficulty === 'easy';
  const target = targetSeconds(config.worldIndex, config.miniIndex, archetype);
  const goal = config.targetCount;
  // (a purge or gauntlet on Easy is held to easyMode's goal, round(0.6 x the goal); its top-up lays 2 over what it is held to. A stage
  //  whose goal counts petals (goals.ts goalCountsPetals: 1-9, a gauntlet that gathers her petals) never tops up animals to an animal
  //  goal: it lays its sockets' animals, BUILD-19 / the lead's ruling 10:09 AM ET 11-18)
  const fights = fightsForGoal({ archetype, world: config.worldIndex, stage: config.miniIndex, ...(config.countSet ? { countSet: true as const } : {}) });
  // (a goal the stage's design sets, LevelConfig.countSet: Easy is held to easyMode's goal of it all the same, and the lay is its sockets')
  const check = (fights || config.countSet) && easy ? heldEasyGoal(goal) : goal;
  const lay = archetype === 'harvest' ? Math.ceil(goal * 1.5) : archetype === 'rescue' || archetype === 'relic_hunt' ? goal + 1 : fights ? check + 2 : goal;
  // (packet E12 item 5, the built stage's half: the double counts on a stage an EARLIER stage's lesson taught it for, the world's
  // `lessons` row, as the node code's V3 reads it; carried only where the old rule does not already count it, so no stage that
  // rule covers gains a field)
  const dblLesson = manifest.lessons?.double;
  const doubleTaught = dblLesson !== undefined && stageOrder(dblLesson) < stageOrder(config.id) && !doubleAllowed(config);
  return {
    id: config.id,
    world: config.worldIndex,
    stage: config.miniIndex,
    ...(doubleTaught ? { doubleTaught: true as const } : {}),
    ...(config.countSet ? { countSet: true as const } : {}),
    archetype,
    // (a tower, R-165.170: an ascent is laid up; a stage whose data says it travels up or down is laid that way. A run names nothing)
    ...(config.travel === 'up' || config.travel === 'down' ? { flow: config.travel } : archetype === 'ascent' ? { flow: 'up' as const } : {}),
    difficulty,
    D,
    band,
    heat,
    // (the fast player's floor is also what keeps the inspector's quick player over 2:00: QUICK)
    seconds: { target, fastFloor: Math.max(fastFloor(config.worldIndex, config.miniIndex, archetype), QUICK.seconds / QUICK.ratio), max: Math.min(target * 1.1, 295) },
    margin: MARGIN[difficulty],
    riseShare: MARGIN[difficulty],
    landingPad: easy ? EASY_LANDING : 0,
    threat: 2 + 6 * heat,
    enemyShare: easy ? EASY_ENEMY_SHARE : 1,
    quota: { goal, check, lay },
    // (Easy: a fall on land is a soft pit, never a life (Part 1 §3 "bottomless pits replaced"); water still costs a life on Easy, with
    // a clear warning before it (Matt, 2026-10-28: fillSockets' water warnings)
    pit: easy && manifest.pit !== 'water' ? 'soft' : manifest.pit,
    quiet: QUIET[difficulty],
    walkSpeed: walkSpeed(MODEL_TYPICAL),
    // (the bounce + air jump only once a stage has taught it: a section that needs it leaves the pool until then; skills.ts
    //  comboGuaranteedAt, the lead's ruling 11-15 3:02 PM ET)
    moves: ['walk', 'jump', ...manifest.moves.filter((m) => m !== 'walk' && m !== 'jump' && m !== 'bounce-air'), ...(comboGuaranteedAt('bounce-air', missionOf(config.id)) ? ['bounce-air'] : [])] as Move[],
  };
}

// ───────────────────────────── pass 2: the mission graph ─────────────────────────────

/** the sawtooth every horizontal stage starts from (Gemini Part 1 §4: Ki 0.2-0.4, Sho 0.5-0.7, rest 0.1, Ten 0.6-0.85, Ketsu 0.95) */
const SPINE: Array<Omit<MissionNode, 'id'>> = [
  { role: 'start', phase: 'start', tension: 0.1, share: 0.04 },
  { role: 'teach', phase: 'ki', tension: 0.3, share: 0.14 },
  { role: 'develop', phase: 'sho', tension: 0.6, share: 0.18 },
  { role: 'rest', phase: 'rest', tension: 0.1, share: 0.05, flag: true },
  { role: 'twist', phase: 'ten', tension: 0.72, share: 0.2 },
  { role: 'rest', phase: 'rest', tension: 0.1, share: 0.05, flag: true },
  { role: 'twist', phase: 'ten', tension: 0.85, share: 0.14 },
  { role: 'climax', phase: 'ketsu', tension: 0.95, share: 0.16, flag: true },
  { role: 'goal', phase: 'goal', tension: 0, share: 0.04 },
];
/** what each archetype's sections should carry (a preference: the bag weighs them up, it never filters on them) */
const WANT: Partial<Record<Archetype, string[]>> = {
  stealth: ['cover'],
  vine_runner: ['swing'],
  harvest: ['pickups'],
  purge: ['arena'],
  gauntlet: ['arena'],
  rescue: ['alcove'],
  relic_hunt: ['alcove'],
  sprint: ['run'],
};

/**
 * The archetype's graph (Part 1 Pass 2, our stagePlan.ts kinds): the sawtooth, rewritten per kind. A rescue or a search spreads its
 * quota items over the Sho/Ten/Ketsu nodes (in proportion to their share); a purge or gauntlet runs hotter; a gauntlet gets one more
 * twist. An ascent's graph is laid UP and a stage that travels down DOWN (budget.flow, R-165.170): the same nodes in the same order,
 * a storey over (or under) the last (layStage; tower.ts). TODO(phase 2): rescue/search alcoves become real side branches.
 */
export function missionGraph(budget: StageBudget, manifest?: WorldManifest, seed = 0): MissionGraph {
  const a = budget.archetype;
  const rolled = manifest ? rolledGraph(budget, manifest, seed) : null;
  if (rolled) return rolled;
  const nodes: MissionNode[] = SPINE.map((n, i) => ({ ...n, id: `n${i + 1}` }));
  if (a === 'gauntlet') nodes.splice(7, 0, { id: 'n7b', role: 'twist', phase: 'ten', tension: 0.9, share: 0.08 });
  const hot = a === 'purge' || a === 'gauntlet' ? 0.08 : 0;
  const total = nodes.reduce((s, n) => s + n.share, 0);
  for (const n of nodes) {
    n.share /= total;
    if (n.role !== 'rest' && n.role !== 'start' && n.role !== 'goal') n.tension = Math.min(1, n.tension + hot);
    const want = WANT[a];
    if (want && n.phase !== 'start' && n.phase !== 'goal') n.want = want;
  }
  if (a === 'rescue' || a === 'relic_hunt') {
    const live = nodes.filter((n) => n.phase === 'sho' || n.phase === 'ten' || n.phase === 'ketsu');
    const share = live.reduce((s, n) => s + n.share, 0);
    let left = budget.quota.lay;
    live.forEach((n, i) => {
      const k = i === live.length - 1 ? left : Math.min(left, Math.round((budget.quota.lay * n.share) / share));
      n.objectives = k;
      left -= k;
    });
  }
  return { archetype: a, flow: budget.flow ?? 'right', nodes };
}

/** each job's place in the sawtooth (the SPINE's roles, phases, tensions and shares, by what the job asks: NODES.md §1) */
const JOB = {
  arrive: { role: 'start', phase: 'start', tension: 0.1, share: 0.04 },
  teach: { role: 'teach', phase: 'ki', tension: 0.3, share: 0.12 },
  practise: { role: 'develop', phase: 'sho', tension: 0.55, share: 0.12 },
  flow: { role: 'develop', phase: 'sho', tension: 0.6, share: 0.12 },
  fork: { role: 'develop', phase: 'sho', tension: 0.6, share: 0.12 },
  climb: { role: 'develop', phase: 'sho', tension: 0.6, share: 0.12 },
  descent: { role: 'develop', phase: 'sho', tension: 0.55, share: 0.1 },
  combine: { role: 'twist', phase: 'ten', tension: 0.75, share: 0.12 },
  twist: { role: 'twist', phase: 'ten', tension: 0.8, share: 0.12 },
  test: { role: 'climax', phase: 'ketsu', tension: 0.9, share: 0.12, flag: true },
  signature: { role: 'climax', phase: 'ketsu', tension: 0.95, share: 0.14, flag: true },
  finale: { role: 'climax', phase: 'ketsu', tension: 0.95, share: 0.12, flag: true },
  rest: { role: 'rest', phase: 'rest', tension: 0.1, share: 0.05, flag: true },
  exit: { role: 'goal', phase: 'goal', tension: 0, share: 0.04 },
} as Record<NodeJob, Omit<MissionNode, 'id'>>;
// (the jobs no graph rolls yet, NODES.md §6 LATER, and the section-only tags: never a node, so they sit where a practise would)
for (const j of ['reward', 'pressure', 'puzzle', 'arena', 'story', 'preview', 'change', 'cooldown-in-node', 'choice-reward'] as const) JOB[j] = JOB.practise;
/** the jobs after which a rest comes (WORLD-RULEBOOK §4: after every test, twist and set piece) */
const NEEDS_REST: ReadonlySet<NodeJob> = new Set(['test', 'twist', 'signature']);
/** the quiet jobs: never two side by side */
const QUIET_JOBS: ReadonlySet<NodeJob> = new Set(['rest']);

/**
 * The rolled stage graph (NODES.md §4, §6 "1-1 NOW"), for a world that lists its graphs and a stage with a brief; null otherwise (the
 * SPINE). The graph is rolled from the stage's own seed (`rngFor(seed, 67)`), so Easy and every re-roll keep Normal's graph. Then the
 * brief's rules are laid by construction, whatever the graph's list says:
 *   - `ends`: a quiet brief drops its finale and the rest before the exit; a finale brief gets one before the exit;
 *   - the stage's lessons force its teach nodes, one per move, in the lessons' order, right after the arrival and each other's; a teach
 *     is never forked;
 *   - `branching` sets the fork count (none 0, some 1-2, lots 3-4): a practise, flow or climb becomes a fork, or a fork a practise;
 *   - a rest after every test, twist and signature (unless a quiet node or the exit is next), never two quiet nodes side by side.
 * Each node then rolls its shape (fork two-road, climb rising, descent falling; a practise, flow, combine or test by the trend) and its
 * dials (tempo, density, height, terrain, rating).
 */
function rolledGraph(budget: StageBudget, M: WorldManifest, seed: number): MissionGraph | null {
  const G = M.graphs;
  const brief = G?.briefs[budget.id];
  if (!G || !brief) return null;
  const list = G.list.filter((g) => g.archetype === budget.archetype);
  if (!list.length) return null;
  const r = rngFor(seed, 67);
  let g = list[Math.floor(r() * list.length)];
  // (a graph the brief refuses, GraphBrief.refuseGraphs: drawn again among the rest on a stream of its own, so every seed that drew an
  // allowed graph keeps that graph and every number after it; POLISH-9b, 1-1 without sprint-B and -C)
  const allowed = brief.refuseGraphs?.length ? list.filter((q) => !brief.refuseGraphs!.includes(q.id)) : list;
  if (!allowed.length) throw new Error(`gen2 ${budget.id}: the brief refuses every ${budget.archetype} graph of the world`);
  if (!allowed.includes(g)) g = allowed[Math.floor(rngFor(seed, 68)() * allowed.length)];
  // (the graph's code, read and checked: a graph that breaks a rule is the world's data at fault, named with its rule and token)
  // (its leg marks, legs.ts: taken out before the nodes are read; each node's travel then rides with its job through the brief's
  // rules below, and a node they add takes the leg of the node before it. A code with no mark: `tv` stays empty and nothing moves)
  const marks = legMarks(g.code);
  const parsed = parseCode(marks.code);
  // (V16: a node may ask for creatures in a world that has a cast; the lay then lays them or names the miss, nodeAsks.ts)
  // (V3: the moves earlier stages taught, and this stage's own, whose teach nodes the brief lays right after the arrival, before any
  // node the graph writes)
  const known = [
    ...Object.entries(M.lessons ?? {}).filter(([, st]) => stageOrder(st) < stageOrder(budget.id)).map(([m]) => m),
    ...(brief.teaches ?? Object.entries(M.lessons ?? {}).filter(([, st]) => st === budget.id).map(([m]) => m)),
  ];
  const bad = checkCode(parsed, { graph: true, creatures: M.creatures.length > 0, known });
  if (bad.length) throw new Error(`gen2 ${budget.id}: graph ${g.id} "${g.code}": ${bad.join('; ')}`);
  // (the pick, NODES.md §8.9: one of two stretches laid on a walked choice, the card road (M4). Not laid yet: a graph that writes one
  // fails here by name)
  const pick = parsed.find((t) => t.job === '?');
  if (pick) throw new Error(`gen2 ${budget.id}: graph ${g.id}: "${formatToken(pick)}" is a pick node, which is not laid yet (NODES.md §8.9)`);
  // (a fork's roads are laid as one two-road section, NODES.md §8.2: what a designer writes inside them has no node of its own to lay
  // it on, so a road that asks anything fails here by name, never dropped)
  // (the high road's rise and find are the fork's own, V7: no ask)
  const roadAsk = parsed.find((t) => t.roads?.some((r, hi) => r.some((q) => asksOf(hi === 0 ? { ...q, find: false, shape: q.shape === '^' ? '' : q.shape } : q, JOB_OF[q.job]))));
  if (roadAsk) throw new Error(`gen2 ${budget.id}: graph ${g.id}: "${formatToken(roadAsk)}": a fork's roads are laid as one two-road section; marks inside a road are not laid yet (NODES.md §8.9)`);
  let jobs: NodeJob[] = parsed.map((t) => JOB_OF[t.job]);
  let tv: Array<Travel | undefined> = marks.marked ? [...marks.travel] : [];
  // (the designer's asks, nodeAsks.ts: each node's marks and dials ride with its job as its travel does; a node the brief's rules add
  // asks nothing, and a node they drop takes its asks with it, by name below)
  let tk: Array<NodeAsks | undefined> = parsed.map((t) => asksOf(t, JOB_OF[t.job]));
  const asked = tk.some(Boolean);
  // (a node with asks that the brief's rules would drop is the brief and the code at odds: named, never dropped)
  const drop = (i: number) => {
    if (asked && tk[i]) throw new Error(`gen2 ${budget.id}: graph ${g.id}: the brief drops node ${i + 1} (${jobs[i]}), which asks ${JSON.stringify(tk[i])} (NODES.md §8.9: an ask is laid or named)`);
  };
  const put = (at: number, del: number, ...js: NodeJob[]) => {
    for (let i = at; i < at + del; i++) drop(i);
    if (tv.length) tv.splice(at, del, ...js.map(() => tv[Math.max(0, at - 1)]));
    if (asked) tk.splice(at, del, ...js.map(() => undefined));
    jobs.splice(at, del, ...js);
  };
  const keep = (f: (j: NodeJob, i: number) => boolean) => {
    const k = jobs.map(f);
    k.forEach((ok, i) => { if (!ok) drop(i); });
    if (tv.length) tv = tv.filter((_, i) => k[i]);
    if (asked) tk = tk.filter((_, i) => k[i]);
    jobs = jobs.filter((_, i) => k[i]);
  };
  // (ends: a quiet brief drops the finale, and the rest that led to it, so the stage walks on to its quiet arrival, NODES.md §8.4's
  // B under 1-1; a finale brief gets one before the exit)
  if (brief.ends === 'quiet') {
    keep((j) => j !== 'finale');
    while (jobs.length > 2 && jobs[jobs.length - 1] === 'exit' && jobs[jobs.length - 2] === 'rest') put(jobs.length - 2, 1);
  } else if (!jobs.includes('finale')) put(Math.max(1, jobs.lastIndexOf('exit')), 0, 'finale');
  // (the lessons force the teach nodes: the first after the arrival, each next after the one before)
  const teach = brief.teaches ?? Object.entries(M.lessons ?? {}).filter(([, st]) => st === budget.id).map(([m]) => m);
  const teachAt = () => jobs.reduce((k, j, i) => (j === 'teach' ? i : k), jobs[0] === 'arrive' ? 0 : -1);
  while (jobs.filter((j) => j === 'teach').length < teach.length) put(teachAt() + 1, 0, 'teach');
  // (a stage with no moves named keeps its graph's teach nodes, each taking any move not yet taught)
  if (teach.length || brief.teaches) while (jobs.filter((j) => j === 'teach').length > teach.length) jobs[jobs.lastIndexOf('teach')] = 'practise';
  // (branching: the fork count)
  const forks = brief.branching === 'none' ? 0 : brief.branching === 'some' ? 1 + (r() < 0.5 ? 1 : 0) : 3 + (r() < 0.5 ? 1 : 0);
  while (jobs.filter((j) => j === 'fork').length > forks) jobs[jobs.lastIndexOf('fork')] = 'practise';
  for (let guard = 0; jobs.filter((j) => j === 'fork').length < forks && guard < 8; guard++) {
    // (a node the designer asked things of keeps its job: a fork is laid as one two-road section, which would lay none of them)
    const open = jobs.map((j, i) => i).filter((i) => (jobs[i] === 'practise' || jobs[i] === 'flow' || jobs[i] === 'climb') && jobs[i - 1] !== 'fork' && jobs[i + 1] !== 'fork' && !(asked && tk[i]));
    if (open.length) jobs[open[Math.floor(r() * open.length)]] = 'fork';
    else {
      // (no practise left to turn: a fork after the last teach or fork, before the tests; never next to a fork (stageQuality's line,
      // the lead's red test #9: seeds 4, 10 and 15 laid F F, two forks side by side): with no such place the stage keeps fewer forks,
      // and V17's one is always laid)
      const after = jobs.reduce((k, j, i) => (j === 'teach' || j === 'fork' || j === 'practise' ? i : k), 0);
      // (the nearest place at or before that, back to the first teach, with no fork either side; none: a flow between the two forks)
      const first = Math.max(1, jobs.indexOf('teach') + 1);
      let at = -1;
      for (let k = after + 1; k >= first; k--) if (jobs[k - 1] !== 'fork' && jobs[k] !== 'fork') { at = k; break; }
      if (at >= 0) put(at, 0, 'fork');
      else put(after + 1, 0, ...(jobs[after] === 'fork' ? (['flow', 'fork'] as NodeJob[]) : (['fork', 'flow'] as NodeJob[])));
    }
  }
  // (a required section is the stage's own find, the key's H (NODES.md §8.0: the seed perch, NOW in 1-1): a reward node each, after the
  // last rest before the signature, so it stands in the last third with the boughs)
  for (const _ of M.required?.[budget.id] ?? []) {
    const s = jobs.lastIndexOf('signature');
    // (right before the signature, inside its last third with the boughs: X R H S E; on graph C, R D_ H S E, where V19 passes over
    // the find and holds the signature to rise)
    put(s > 0 ? s : Math.max(1, jobs.lastIndexOf('exit')), 0, 'reward');
  }
  // (the rests)
  for (let i = 0; i < jobs.length - 1; i++) if (NEEDS_REST.has(jobs[i]) && !QUIET_JOBS.has(jobs[i + 1]) && jobs[i + 1] !== 'exit') put(i + 1, 0, 'rest');
  keep((j, i) => !(QUIET_JOBS.has(j) && QUIET_JOBS.has(jobs[i - 1])));
  // (each node: its shape and its dials)
  const lean: Record<GraphBrief['trend'], Array<[NodeShape, number]>> = {
    up: [['rising', 2], ['flat', 1.5], ['falling', 0.5]],
    level: [['flat', 2], ['rising', 1], ['falling', 1]],
    down: [['falling', 2], ['flat', 1.5], ['rising', 0.5]],
  };
  const terrains = G.terrains?.length ? new ShuffleBag(r, [...G.terrains]) : null;
  let ti = 0;
  const nodes: MissionNode[] = jobs.map((job, i) => {
    const base = JOB[job];
    const shape: NodeShape =
      job === 'fork' ? 'two-road' : job === 'climb' ? 'rising' : job === 'descent' ? 'falling'
      : job === 'practise' || job === 'flow' || job === 'combine' || job === 'test' || job === 'finale' || job === 'twist' ? pickWeighted(r, lean[brief.trend], (x) => x[1])![0]
      : 'flat';
    const t = jobs.length > 1 ? i / (jobs.length - 1) : 0;
    const quiet = base.role === 'start' || base.role === 'goal' || base.role === 'rest';
    // (density climbs through the stage, a step either way on a third of the nodes; the rating is the node's tension on 1-10, jittered)
    const d0 = t < 1 / 3 ? 0 : t < 2 / 3 ? 1 : 2;
    const dj = r() < 1 / 3 ? (r() < 0.5 ? -1 : 1) : 0;
    const density = (['low', 'medium', 'high'] as const)[quiet ? 0 : Math.max(0, Math.min(2, d0 + dj))];
    const rating = quiet ? Math.max(1, Math.round(1 + 9 * base.tension)) : Math.max(1, Math.min(10, Math.round(1 + 9 * base.tension + (r() * 2 - 1))));
    const dials: NodeDials = {
      tempo: r() < 0.5 ? 'hurry' : 'patience',
      density,
      height: shape === 'rising' ? 'up' : shape === 'falling' ? 'down' : 'level',
      ...(terrains && !quiet ? { terrain: terrains.draw() } : {}),
      rating,
    };
    const want = WANT[budget.archetype];
    // (the designer's asks over the rolled dials, nodeAsks.ts: drawn first and then replaced, so the seed's stream is the one it was)
    const a = asked ? tk[i] : undefined;
    let sh = shape;
    if (a) {
      if (a.shape === '^' || a.shape === '_') { sh = a.shape === '^' ? 'rising' : 'falling'; dials.height = a.shape === '^' ? 'up' : 'down'; }
      if (a.tempo) dials.tempo = a.tempo === '>' ? 'hurry' : 'patience';
      if (a.dials?.rating !== undefined) dials.rating = a.dials.rating;
      if (a.dials?.beat !== undefined) dials.beat = a.dials.beat;
      if (a.dials?.threat) dials.threat = a.dials.threat.map((k) => ({ ...k }));
      if (a.dials?.hazard) dials.hazard = { ...a.dials.hazard };
      if (a.dials?.reward) dials.reward = { ...a.dials.reward };
      if (a.dials?.points !== undefined) dials.points = a.dials.points;
    }
    return { ...base, id: `n${i + 1}`, job, shape: sh, dials, ...(want && base.role !== 'start' && base.role !== 'goal' ? { want } : {}), ...(job === 'teach' ? { teaches: teach[ti++] } : {}), ...(tv[i] ? { travel: tv[i] } : {}), ...(a ? { asked: a } : {}) };
  });
  // (V19: in a trend-up stage, the node after a descent in the last third ends higher than the descent began: it rises)
  if (brief.trend === 'up') nodes.forEach((n, i) => {
    if (n.job !== 'descent' || (i + 0.5) / nodes.length < 2 / 3) return;
    const next = nodes.slice(i + 1).find((q) => q.job !== 'rest' && q.job !== 'exit' && q.job !== 'reward');
    if (next) { next.mustRise = true; next.shape = 'rising'; if (next.dials) next.dials.height = 'up'; }
  });
  // (a fall asked of the node V19 makes climb is refused here by name (askRefusal), never laid against V19 or against the ask; a
  // shipped graph asks nothing, so nothing it rolls is read)
  if (asked) for (const n of nodes) {
    const why = askRefusal(n);
    if (why) throw new Error(`gen2 ${budget.id}: graph ${g.id} "${g.code}": node ${n.id} (${n.job}) ${why}`);
  }
  const total = nodes.reduce((s, n) => s + n.share, 0);
  for (const n of nodes) n.share /= total;
  // (length from the chunk count: a quiet node or a fork one section, the working nodes the rest by share, each at least one, largest
  // remainder. Before the deal, which reads the counts: a node's type must be one the pool can fill for every section it holds)
  if (G.chunkSeconds) {
    // (a quiet node holds one section; so does a fork, whose two roads are one two-road section, one content node, NODES.md §8.2)
    const quiet = (n: MissionNode) => n.role === 'start' || n.role === 'goal' || n.role === 'rest' || n.job === 'fork' || n.job === 'reward';
    const work = nodes.filter((n) => !quiet(n));
    const chunks = Math.max(nodes.length, Math.round(budget.seconds.target / G.chunkSeconds));
    const left = Math.max(work.length, chunks - (nodes.length - work.length));
    const ws = work.reduce((s, n) => s + n.share, 0);
    const raw = work.map((n) => Math.max(1, (left * n.share) / ws));
    const got = raw.map(Math.floor);
    let spare = left - got.reduce((a, b) => a + b, 0);
    for (const k of raw.map((x, k) => [x - Math.floor(x), k] as const).sort((a, b) => b[0] - a[0]).map(([, k]) => k)) if (spare-- > 0) got[k]++;
    for (const n of nodes) n.count = quiet(n) ? 1 : got[work.indexOf(n)];
  }
  const deal = dealContent(nodes, M, brief, budget, r, seed);
  // (R-165.541: a node whose code writes a content letter is that letter's type, every slot of it, whatever its job: a signature sits
  // outside the mix and was left untyped, so its slots took any kind its job holds and the ask named the miss. A letterless node stays
  // free; a letter with no type (a Later block) is named by the asks)
  for (const n of nodes) { const t = n.asked?.content ? TYPE_OF_LETTER[n.asked.content] : undefined; if (t) n.content = t; }
  // (the count was written after the type until the deal came to read it; a node's record keeps that order of fields, so the
  // stage lock's fingerprint of a built stage's graph is the one it always was)
  for (const n of nodes) if (n.count !== undefined) { const c = n.count; delete n.count; n.count = c; }
  return { archetype: budget.archetype, flow: budget.flow ?? 'right', nodes, id: g.id, ...(deal ? { deal } : {}) };
}

/**
 * How many of `slots` (each its candidate section ids) are left with no section when a section serves at most `cap(id)` of them: 0 when
 * every slot can be filled at once (augmenting paths over the slots; a stage is a dozen slots and a pool under a hundred sections).
 * R-165.120: the deal and the lay ask this BEFORE they commit, so a scarce section is kept for the node that has nothing else.
 */
export function unfilled(slots: ReadonlyArray<readonly string[]>, cap: (id: string) => number): number {
  const held = new Map<string, number[]>();
  const fill = (s: number, seen: Set<string>): boolean => {
    for (const id of slots[s]) {
      if (seen.has(id)) continue;
      seen.add(id);
      const h = held.get(id) ?? [];
      if (h.length < cap(id)) { h.push(s); held.set(id, h); return true; }
      for (let k = 0; k < h.length; k++) if (fill(h[k], seen)) { h[k] = s; return true; }
    }
    return false;
  };
  let miss = 0;
  slots.forEach((_, s) => { if (!fill(s, new Set())) miss++; });
  return miss;
}

/** what the pool's look-ahead reads of a stage: its nodes in order, its length in slots, and each section's way up or down */
interface PoolView {
  M: WorldManifest;
  budget: Pick<StageBudget, 'id' | 'archetype' | 'moves'>;
  nodes: readonly MissionNode[];
  /** the stage's slot count, when the graph counts its chunks (a section's `window` is read against it); 0: no window is read */
  stageLen: number;
  exitDy: (t: SectionTemplate) => number;
}

/**
 * The part of the lay's `fits` that is known before anything is laid: may section `t` fill slot `i` of node `n` by its rule (the job and
 * the dealt type, a teach node's move, a required section in its reward node, what it needs and uses against the teach nodes before it,
 * its window, a mustRise node's way up)? Never looser than the rule and never stricter: what the lay alone knows (the corridor, V19's
 * heights, the bans of a repair) is not read, so a slot this refuses the lay refuses too. Returns a function over the view's sections.
 */
function poolFits(V: PoolView): (t: SectionTemplate, n: MissionNode, i: number) => boolean {
  const { M, budget } = V;
  const known = new Set(Object.entries(M.lessons ?? {}).filter(([, st]) => stageOrder(st) < stageOrder(budget.id)).map(([m]) => m));
  const index = new Map(V.nodes.map((n, k) => [n.id, k]));
  const teachAt = new Map<string, number>();
  V.nodes.forEach((n, k) => { if (n.job === 'teach' && n.teaches && !teachAt.has(n.teaches)) teachAt.set(n.teaches, k); });
  const required = new Set((M.required?.[budget.id] ?? []).map((r) => r.section));
  return (t, n, i) => {
    const at = index.get(n.id) ?? 0;
    // (a move the stage teaches is known from its teach node on; one no node here teaches is the lay's to know)
    const taught = (m: string) => known.has(m) || (teachAt.has(m) ? teachAt.get(m)! < at : true);
    if (required.has(t.id)) {
      if (n.job !== 'reward' || !t.phases.includes(n.phase)) return false;
    } else if (n.job === 'teach') {
      if (!(n.teaches ? t.teaches === n.teaches : !!t.teaches)) return false;
      if (!typeFits(t, n, 0)) return false;
    } else {
      if (t.teaches && teachAt.has(t.teaches) && !taught(t.teaches)) return false;
      if (!typeFits(t, n, 0)) return false;
      if (n.job === 'fork' || n.job === 'reward') { if (!t.jobs?.includes(n.job)) return false; }
      else if (!(n.job && t.jobs ? servesJob(t.jobs, n.job) : t.phases.includes(n.phase))) return false;
    }
    if (n.mustRise && !required.has(t.id) && V.exitDy(t) >= 0) return false;
    if (!(t.archetypes === 'any' || t.archetypes.includes(budget.archetype))) return false;
    if (!(t.needs ?? []).every((m) => budget.moves.includes(m)) || !hangsNeed(t).every((m) => budget.moves.includes(m))) return false;
    if (!(t.uses ?? []).every((m) => t.teaches === m || taught(m))) return false;
    if (t.window && V.stageLen && ((i + 0.5) / V.stageLen < t.window[0] || (i + 0.5) / V.stageLen > t.window[1])) return false;
    return true;
  };
}

/**
 * The jobs a section's own `jobs` list may name to serve a node of a job: its own job, and for a chase stretch (K, 'pressure') the
 * ground a practise or a flow lays as well (1-8.md: a stretch is the world's practice run at pace, R folded in; no section is a chase
 * on its own: chaseLay.ts makes its ground fall). Every fit reads this one rule (poolFits, the lay's jobFits, the deal's and the asks'
 * views), so the estimate and the lay never disagree.
 */
const SERVED_BY: Partial<Record<NodeJob, readonly NodeJob[]>> = { pressure: ['pressure', 'practise', 'flow'] };
export const servesJob = (jobs: readonly string[] | undefined, job: NodeJob): boolean => !!jobs && (SERVED_BY[job] ?? [job]).some((j) => jobs.includes(j));

/**
 * Whether a section's type may fill a node's slot (R-165.541): a node the deal typed takes no section of another type (one with no
 * type may) and, loosened (`loose` 1 or 2), takes any; a node whose CODE writes a content letter takes only a section of exactly that type
 * (one with no type is no fill either) through loose 2 (its job dropped, its phase kept), and only past that (`loose` 3, the lay's last
 * resort) any type, its slot note then naming the letter (the lay's choose), so a slot is never quietly another kind. A node with no
 * type is free.
 */
const typeFits = (t: SectionTemplate, n: MissionNode, loose: number): boolean =>
  !n.content || loose >= 3 ? true : n.asked?.content ? t.content === n.content : loose > 0 || !t.content || t.content === n.content;

/** the jobs a content node holds (NODES.md §7.1: structural nodes, and the signature, sit outside the mix) */
const CONTENT_JOBS: ReadonlySet<NodeJob> = new Set(['teach', 'practise', 'fork', 'flow', 'combine', 'climb', 'descent', 'twist', 'test']);

/**
 * The content deal (NODES.md §7.5, the lead's 5:08 PM order): the stage's content nodes get their TYPES first, so a type's chunk count
 * never becomes its weight. The counts are DEALT, never rolled node by node: the brief's deal (or the world's mix) by largest remainder
 * over the content nodes, then one moved on the seed's jitter (±1). Fixed first: a climb is `climb` (V8), a teach takes its teacher's
 * type. Then the open nodes are filled in order under the caps (§7.4, V11: no type over 40% of the content nodes; never one type on two
 * neighbouring content nodes, but a practise after its own teach and a teach after anything) and the windows (V12), the type with the
 * most left first; a few re-deals on the seed keep the one that breaks the fewest. A world with no mix deals nothing.
 */
function dealContent(nodes: MissionNode[], M: WorldManifest, brief: GraphBrief, budget: StageBudget, r: Rng, seed: number): Partial<Record<ContentType, number>> | undefined {
  const stageId = budget.id;
  const shares = brief.deal ?? M.graphs?.mix;
  if (!shares) return undefined;
  const slots = nodes.map((n, i) => ({ n, i })).filter((x) => CONTENT_JOBS.has(x.n.job!));
  const N = slots.length;
  if (!N) return undefined;
  // (the fixed ones: a climb is a climb; a teach is its teacher's type)
  const fixed = new Map<number, ContentType>();
  const reg = hazardRegistry(M.hazards);
  for (const { n, i } of slots) {
    // (a designer's content letter is the node's type, nodeAsks.ts; a letter with no type in the pool is named after the lay)
    const askedType = n.asked?.content ? TYPE_OF_LETTER[n.asked.content] : undefined;
    if (askedType) { fixed.set(i, askedType); continue; }
    // (a shape or move the node asks that ONE type of section of its job lays in this pool is that type, as a designed graph's
    // dealExact node is: the deal plans the neighbours round it. Dealt at random, its neighbour often took the type and the node got one
    // with no section that rises (falls, asks the double), so the roll named the ask (nodeMix, R-165.198))
    if (n.asked?.shape || n.asked?.move || hazardLays(n, reg).length) {
      const served = new Set(M.sections.filter((q) => q.content && q.content !== 'structural' && askServes(n, q.content, M.sections, reg)).map((q) => q.content as ContentType));
      if (served.size === 1) { fixed.set(i, [...served][0]); continue; }
    }
    if (n.job === 'climb') fixed.set(i, 'climb');
    if (n.job === 'teach' && n.teaches) {
      const c = M.sections.find((t) => t.teaches === n.teaches && t.content && t.content !== 'structural')?.content;
      if (c && c !== 'structural') fixed.set(i, c);
    }
  }
  // (a designed graph, GraphBrief.dealExact: a node whose job ONE type of section alone serves in this stage's pool is that type.
  // The roll has nothing to choose there, and a type dealt at random would be one the node's only section cannot fill)
  if (brief.dealExact) for (const { n, i } of slots) {
    if (fixed.has(i)) continue;
    const served = new Set(M.sections.filter((t) => servesJob(t.jobs, n.job!) && t.content && t.content !== 'structural').map((t) => t.content as ContentType));
    if (served.size === 1) fixed.set(i, [...served][0]);
  }
  const types = [...new Set([...(Object.keys(shares) as ContentType[]).filter((t) => (shares[t] ?? 0) > 0), ...fixed.values()])];
  const sum = types.reduce((a, t) => a + (shares[t] ?? 0), 0);
  // (largest remainder, then the jitter: one node moved from one type to another on half the seeds)
  const raw = types.map((t) => (N * (shares[t] ?? 0)) / sum);
  const deal = new Map(types.map((t, k) => [t, Math.floor(raw[k])]));
  let spare = N - [...deal.values()].reduce((a, b) => a + b, 0);
  for (const k of raw.map((x, k) => [x - Math.floor(x), k] as const).sort((a, b) => b[0] - a[0]).map(([, k]) => k)) if (spare-- > 0) deal.set(types[k], deal.get(types[k])! + 1);
  // (the fixed nodes are in the deal: a type has at least as many as are fixed to it, the rest taken from the type with the most)
  const fixedN = (t: ContentType) => [...fixed.values()].filter((c) => c === t).length;
  for (const t of types) while (deal.get(t)! < fixedN(t)) {
    const most = types.filter((u) => u !== t && deal.get(u)! > fixedN(u)).sort((a, b) => deal.get(b)! - deal.get(a)!)[0];
    if (!most) break;
    deal.set(most, deal.get(most)! - 1);
    deal.set(t, deal.get(t)! + 1);
  }
  // (a designed graph, GraphBrief.dealExact: no jitter. The `&&` keeps every other stage's stream as it was: `r()` is drawn exactly
  // where it always was, and never for a brief that asks for its deal exact)
  if (types.length > 1 && !brief.dealExact && r() < 0.5) {
    const from = types.filter((t) => deal.get(t)! > fixedN(t)), to = types.filter((t) => (shares[t] ?? 0) > 0);
    const a = from[Math.floor(r() * from.length)], b = to[Math.floor(r() * to.length)];
    if (a && b && a !== b) { deal.set(a, deal.get(a)! - 1); deal.set(b, deal.get(b)! + 1); }
  }
  const cap = Math.max(1, Math.round(0.4 * N));
  const win = M.graphs?.windows ?? {};
  const inWin = (t: ContentType, i: number) => { const w = win[t]; return !w || ((i + 0.5) / nodes.length >= w[0] && (i + 0.5) / nodes.length <= w[1]); };
  // (a windowed type gets no more than its window has room for: the open content nodes inside it, never two side by side, so half of
  // them rounded up; the rest go to the unwindowed types by share)
  for (const t of types) {
    if (!win[t]) continue;
    const room = Math.ceil(slots.filter(({ i }) => inWin(t, i) && (!fixed.has(i) || fixed.get(i) === t)).length / 2);
    while (deal.get(t)! > Math.max(room, fixedN(t))) {
      const to = types.filter((u) => !win[u] && (shares[u] ?? 0) > 0).sort((a, b) => (shares[b] ?? 0) / Math.max(1, deal.get(b)!) - (shares[a] ?? 0) / Math.max(1, deal.get(a)!))[0];
      if (!to) break;
      deal.set(t, deal.get(t)! - 1);
      deal.set(to, deal.get(to)! + 1);
    }
  }
  // (a type that needs a move comes only after that move's teach node, or when an earlier stage taught it)
  const needs = M.graphs?.typeNeeds ?? {};
  const known = new Set(Object.entries(M.lessons ?? {}).filter(([, st]) => stageOrder(st) < stageOrder(stageId)).map(([m]) => m));
  const taughtBy = (t: ContentType, i: number) => { const m = needs[t]; return !m || known.has(m) || nodes.some((q, k) => k < i && q.job === 'teach' && q.teaches === m); };
  const neighbourOK = (prev: { n: MissionNode; c: ContentType } | undefined, n: MissionNode, c: ContentType) =>
    !prev || prev.c !== c || n.job === 'teach' || (prev.n.job === 'teach' && n.job === 'practise');
  let best: Map<number, ContentType> | null = null, bestBad = Infinity;
  for (let tryN = 0; tryN < 12 && bestBad > 0; tryN++) {
    const left = new Map(deal), used = new Map<ContentType, number>(), got = new Map<number, ContentType>();
    for (const [i, c] of fixed) { left.set(c, (left.get(c) ?? 0) - 1); used.set(c, (used.get(c) ?? 0) + 1); }
    let bad = 0;
    let prev: { n: MissionNode; c: ContentType } | undefined;
    for (let k = 0; k < slots.length; k++) {
      const { n, i } = slots[k];
      let c = fixed.get(i);
      if (!c) {
        const nextFixed = slots[k + 1] && fixed.get(slots[k + 1].i);
        const ok = (t: ContentType) => (used.get(t) ?? 0) < cap && inWin(t, i) && taughtBy(t, i) && neighbourOK(prev, n, t) && !(nextFixed === t && slots[k + 1].n.job !== 'teach' && !(n.job === 'teach' && slots[k + 1].n.job === 'practise'));
        const pool = [...new Set([...types, ...fixed.values()])];
        const order = (xs: ContentType[]) => xs.map((t) => [t, (left.get(t) ?? 0) + r() * 0.5] as const).sort((a, b) => b[1] - a[1]).map(([t]) => t);
        // (a designer's shape or move ask, nodeAsks.ts: first a type whose pool has a section for the node's job that rises, falls, or
        // asks the double as asked; a node with no such ask reads exactly as before: the extra tries hold nothing and draw nothing)
        const can = (t: ContentType) => askServes(n, t, M.sections, reg);
        c = order(pool.filter((t) => (left.get(t) ?? 0) > 0 && ok(t) && can(t)))[0] ?? order(pool.filter((t) => ok(t) && can(t)))[0]
          ?? order(pool.filter((t) => (left.get(t) ?? 0) > 0 && ok(t)))[0] ?? order(pool.filter(ok))[0];
        if (!c) { bad++; c = order(pool)[0]; }
        left.set(c, (left.get(c) ?? 0) - 1);
        used.set(c, (used.get(c) ?? 0) + 1);
      } else if (prev && !neighbourOK(prev, n, c)) bad++;
      got.set(i, c);
      prev = { n, c };
    }
    for (const [t, k] of left) if (Math.abs(k) > 1) bad++;
    if (bad < bestBad) { best = got; bestBad = bad; }
  }
  // (R-165.120, the pool: a type is dealt to a node only when the stage's pool can fill it. The deal above knows the counts and the
  // caps but not the sections: it gave a node a type no section of its job has, or two nodes the one section they share, and the lay
  // then filled the slot past its rule and the roll failed by name ("pool short"). When the pool cannot fill the dealt stage, the
  // fewest nodes are re-typed (the same caps, neighbours, windows, lessons and deal counts held as above) until it can; a deal the
  // pool fills is left exactly as dealt)
  const supplied = supplyDeal(nodes, slots, best!, M, budget, seed, (got) => {
    let bad = 0;
    const used = new Map<ContentType, number>();
    let prev: { n: MissionNode; c: ContentType } | undefined;
    for (const { n, i } of slots) {
      const c = got.get(i)!;
      used.set(c, (used.get(c) ?? 0) + 1);
      if (!fixed.has(i) && (!inWin(c, i) || !taughtBy(c, i))) bad++;
      if (prev && !neighbourOK(prev, n, c)) bad++;
      prev = { n, c };
    }
    for (const [, k] of used) if (k > cap) bad += k - cap;
    for (const t of new Set([...deal.keys(), ...used.keys()])) if (Math.abs((used.get(t) ?? 0) - (deal.get(t) ?? 0)) > 1) bad++;
    return bad;
  }, [...new Set([...types, ...fixed.values()])], new Set(fixed.keys()));
  for (const { n, i } of slots) n.content = supplied.get(i);
  return Object.fromEntries(deal);
}

/**
 * The dealt types as the pool can fill them (dealContent's last step). `breaches` counts the deal's own rules a typing breaks; a
 * re-typing is taken only when it breaks no more of them than the deal did and leaves fewer slots the pool cannot fill (or, with
 * none short, less climb over the corridor's height): first one node changed, then two (two nodes trading types keeps every count),
 * then three; among equals the seed chooses (its own stream).
 */
function supplyDeal(
  nodes: MissionNode[], slots: ReadonlyArray<{ n: MissionNode; i: number }>, dealt: ReadonlyMap<number, ContentType>, M: WorldManifest, budget: StageBudget, seed: number,
  breaches: (got: ReadonlyMap<number, ContentType>) => number, types: readonly ContentType[], fixed: ReadonlySet<number>,
): ReadonlyMap<number, ContentType> {
  if (!nodes.every((n) => n.count)) return dealt;
  const stageLen = nodes.reduce((a, n) => a + n.count!, 0);
  const fits = poolFits({ M, budget, nodes, stageLen, exitDy: (t) => t.exitDy });
  const byId = new Map(M.sections.map((t) => [t.id, t]));
  const maxPer = (id: string) => byId.get(id)?.maxPerStage ?? M.graphs?.maxPerStage ?? Infinity;
  // (and the climb, R-165.120: the least the dealt stage must rise, each slot taking the section of its rule that climbs least (a
  // node that must end higher, the least of its rising ones), against the corridor's height from the ground to its top. A deal over
  // it cannot be laid inside the corridor whatever is chosen: 1-1's fresh seeds, 1 listable in 30 over the line, 22 in 24 just under.
  // `spare`: two of the corridor's soft bands, the height the joins give back; set so that no proven stage's deal is over the line)
  const brief = M.graphs?.briefs?.[budget.id];
  const room = M.ground.y - M.corridor.top + 2 * M.corridor.soft;
  const short = (got: ReadonlyMap<number, ContentType>): number => {
    const need: string[][] = [];
    let i = 0, climb = 0;
    nodes.forEach((n, k) => {
      const typed = got.has(k) ? { ...n, content: got.get(k) } : n;
      for (let c = 0; c < n.count!; c++, i++) {
        const cands = M.sections.filter((t) => fits(t, typed, i));
        need.push(cands.map((t) => t.id));
        const mustClimb = c === 0 && (!!n.mustRise || (!!brief?.endHigh && brief.trend === 'up' && n.job === 'signature'));
        const dys = cands.map((t) => t.exitDy).filter((d) => !mustClimb || d < 0);
        if (dys.length) climb += Math.max(0, -Math.max(...dys));
      }
    });
    // (a slot with no section first, by far; then the px of climb over the corridor)
    return unfilled(need, maxPer) * 1e6 + Math.max(0, climb - room);
  };
  const base = short(dealt);
  if (!base) return dealt;
  const rules = breaches(dealt);
  const open = slots.map((q) => q.i).filter((i) => !fixed.has(i));
  const rng = rngFor(seed, 71);
  let at = 0;
  let bestShort = base, found: Array<Map<number, ContentType>> = [];
  for (let k = 1; k <= 3 && bestShort > 0; k++) {
    const walk = (from: number, left: number, got: Map<number, ContentType>) => {
      if (!left) {
        if (breaches(got) > rules) return;
        const sh = short(got);
        // (fewer slots short wins; among equals the fewest nodes changed, so a later round only replaces with strictly fewer)
        if (sh < bestShort) { bestShort = sh; found = [new Map(got)]; at = k; }
        else if (sh === bestShort && sh < base && at === k) found.push(new Map(got));
        return;
      }
      for (let a = from; a <= open.length - left; a++) {
        const was = got.get(open[a])!;
        for (const t of types) {
          if (t === was) continue;
          got.set(open[a], t);
          walk(a + 1, left - 1, got);
        }
        got.set(open[a], was);
      }
    };
    walk(0, k, new Map(dealt));
  }
  return found.length ? found[Math.floor(rng() * found.length)] : dealt;
}

/**
 * A shape ask V19 overrules, refused at graph time by name, before anything is laid (VARIETY-2, R-165.198/.200): on an up stage the
 * node after a late descent is `mustRise` (rolledGraph marks it rising over the ask; the lay draws only sections that climb for it, and
 * V19 judges it ends above where the descent began), so a fall asked of it could only be laid against V19 or against the ask: the lay
 * never lays against V19 to keep an ask. Only a conflict that holds on every seed is refused here: a pool with no section of the
 * node's job that falls is NOT one (a node's net fall also comes from its joins and the corridor: nodeMix string 59's combine '_' was
 * laid so with no falling combine section), and is named after the lay as before. Undefined when nothing overrules the ask.
 */
export function askRefusal(n: MissionNode): string | undefined {
  if (n.asked?.shape === '_' && n.mustRise) return `asks shape _ (falling), but V19 makes it climb: it is the node after a late descent on an up stage`;
  return undefined;
}

/** may type `t` lay node `n`'s shape and move asks (nodeAsks.ts): a section of the node's job and that type in the pool rises (`^`), falls
 *  (`_`), or asks the double (`2`) or not (`1`) as asked. A node with neither ask: every type serves */
function askServes(n: MissionNode, t: ContentType, sections: readonly SectionTemplate[], reg: ReturnType<typeof hazardRegistry>): boolean {
  const a = n.asked;
  const shape = a?.shape === '^' ? -1 : a?.shape === '_' ? 1 : 0;
  const lays = hazardLays(n, reg);
  if (!shape && !a?.move && !lays.length) return true;
  return sections.some((q) => q.content === t && !!n.job && servesJob(q.jobs, n.job)
    && (!shape || Math.sign(q.exitDy ?? 0) === shape)
    && (!a!.move || (a!.move === '2') === (q.teaches === 'double' || (q.uses ?? []).includes('double') || (q.needs ?? []).includes('double')))
    && lays.every((l) => sectionLays(q, l)));
}

/** the bricks node `n`'s hazard ask needs a section to lay (a registered hazard's, its clock's; none for a bare fall or a refused ask) */
function hazardLays(n: MissionNode, reg: ReturnType<typeof hazardRegistry>) {
  const h = n.asked?.dials?.hazard;
  if (!h) return [];
  const need = hazardNeeds(h, reg);
  return 'refused' in need ? [] : need.lays;
}

/** a content type's letter in the node code (§8.0) */
const CONTENT_LETTER: Readonly<Record<string, string>> = { ground: 'g', floating: 'f', climb: 'c', bounce: 'b', rope: 'r', crumble: 'k', water: 'w', hazard: 'h' };

/**
 * A rolled graph's realised node code (NODES.md §8.1-8.2), one token per node from what was laid there: the job's letter; for a content
 * job the content letter (the node's first section's type), the move digit (2 when a section there needs or uses the double; none on a
 * bounce with no double, as `Tb`), the shape mark and the tempo mark; a fork as `F[high|low]`, its high road rising with the find, its
 * low road the section's own type. The string is checked against §8.3 (V18 reads the laid pieces, elsewhere).
 */
function realisedCode(graph: MissionGraph, laid: Laid, M: WorldManifest, budget: StageBudget): Pick<Gen2Meta, 'code' | 'codeString' | 'codeErrors' | 'nodes' | 'brief'> {
  const plan = laid.plan;
  const byId = new Map(M.sections.map((t) => [t.id, t]));
  const tokens: CodeToken[] = [];
  for (const n of graph.nodes) {
    const secs = plan.filter((p) => p.node === n.id).map((p) => byId.get(p.template)).filter((t): t is SectionTemplate => !!t);
    const letter = LETTER_OF[n.job!] ?? 'P';
    if (letter === 'A' || letter === 'R' || letter === 'E' || letter === 'L' || letter === 'Y') { tokens.push({ job: letter, shape: '' }); continue; }
    const first = secs[0];
    const content = first?.content && first.content !== 'structural' ? CONTENT_LETTER[first.content] : n.content ? CONTENT_LETTER[n.content] : undefined;
    const dbl = secs.some((t) => t.teaches === 'double' || (t.uses ?? []).includes('double') || (t.needs ?? []).includes('double'));
    const move = dbl ? '2' : content === 'b' ? undefined : '1';
    const tempo = n.dials ? (n.dials.tempo === 'hurry' ? '>' : '<') : undefined;
    const marks = { ...(content ? { content } : {}), ...(move ? { move: move as '1' | '2' } : {}) };
    if (letter === 'F') {
      tokens.push({ job: 'F', shape: '', roads: [[{ job: 'P', shape: '^', find: true, ...(move ? { move: move as '1' | '2' } : {}) }], [{ job: 'P', shape: '', ...marks }]], ...(tempo ? { tempo } : {}) });
      continue;
    }
    tokens.push({ job: letter, shape: n.job === 'climb' ? '^' : MARK_OF[n.shape ?? 'flat'], ...marks, ...(tempo ? { tempo } : {}) });
  }
  const brief = M.graphs?.briefs[budget.id];
  const code = tokens.map(formatToken);
  const codeErrors = checkCode(tokens, {
    teaches: graph.nodes.filter((n) => n.job === 'teach').length,
    needsFork: !!brief && brief.branching !== 'none',
    mini: budget.stage,
    // (V3, packet E12 item 5: a move the world's `lessons` say an earlier stage taught is taught)
    known: Object.entries(M.lessons ?? {}).filter(([, st]) => stageOrder(st) < stageOrder(budget.id)).map(([m]) => m),
    ...(brief ? { trend: brief.trend } : {}),
    ...(M.graphs?.windows ? { windows: Object.fromEntries(Object.entries(M.graphs.windows).map(([t, w]) => [CONTENT_LETTER[t], w!])) } : {}),
    ...(graph.deal ? { deal: Object.fromEntries(Object.entries(graph.deal).map(([t, k]) => [CONTENT_LETTER[t], k!])) } : {}),
  });
  // (each node as laid: its sections' x-range, and its first block's landing)
  const nodes = graph.nodes.map((n, k) => {
    const secs = laid.sections.filter((q) => q.node === n.id);
    const blk = laid.blocks?.find((b) => secs.some((q) => q.uid === b.uid));
    // (a twist's two answers, for the gate's B5 run with each move taken away: the double and the bounce its sections ask for)
    const asks = (m: string) => secs.some((q) => { const t = byId.get(q.template); return !!t && (t.teaches === m || (t.uses ?? []).includes(m) || (t.needs ?? []).includes(m as Move)); });
    const answered = [...new Set(secs.flatMap((q) => byId.get(q.template)?.answers ?? []))];
    const moves = answered.length ? answered : n.job === 'twist' ? (['double', 'bounce'] as const).filter(asks) : [];
    return { token: code[k], x0: secs.length ? Math.min(...secs.map((q) => q.x0)) : 0, x1: secs.length ? Math.max(...secs.map((q) => q.x1)) : 0, ...(blk ? { block: blk.landing.x } : {}), ...(moves.length ? { moves: [...moves] } : {}) };
  });
  return { code, codeString: code.join(' '), codeErrors, nodes, ...(brief ? { brief } : {}) };
}

// ───────────────────────────── pass 3: sections, stitched ─────────────────────────────


interface LocalPiece {
  key: string;
  x: number;
  y: number;
  w: number;
  h: number;
  shape: SectionTemplate['pieces'][number]['shape'];
  style?: Platform['style'];
  /** a brick's piece: its engine slot (SectionPiece.slot) */
  slot?: string;
  main: boolean;
  landing: boolean;
  /** an obstacle to hop (an `on` block): a beat */
  hop: boolean;
  /** an `over` shelf marked hurt (PlaceRule over.hurt): its top is the world's hurt floor */
  hurtShelf?: boolean;
  /** a crumbling ruin tile (SectionPiece.crumble) */
  crumble?: boolean;
  /** a creaky limb (SectionPiece.creak; creak.ts) */
  creak?: boolean;
  /** quiet ground (SectionPiece.quiet: a landing on it makes no noise) */
  quiet?: boolean;
  /** a sealed piece (SectionPiece.sealed) */
  sealed?: boolean;
  /** a hanging piece (x is where it hangs, y its top, h its length, w 0): a liana with its swing, or a climbing vine */
  hang?: { kind: 'liana' | 'vine'; swing?: LianaSwing; from?: string; window?: number; gap?: [number, number] };
  /** a ledge a rope crosses to (place `rope`): the piece the rope hangs from */
  ropeFrom?: string;
  /** that rope is a try-it, never the way (place `rope` with `free`) */
  ropeFree?: true;
  /** that rope's look (place `rope` with `look`) */
  ropeLook?: 'vine';
  /** a ROOF ROOT (place `root`): the piece is the root itself (x its left end, w its length, y the floor under it), hung `up` over that
   *  floor; its glowworm patches at `t` (0-1 along it, left to right) with their rings, this setting's */
  root?: { up: number; patches: Array<{ t: number; r: number }> };
  /** a far bank past a river (place `river`): the world's river row the water between is laid from, and the near bank's key (layStage
   *  lays the water and its logs between the two) */
  river?: { row: string; from: string };
  /** a far bank past a pond of sinking pads (place `pads`): the world's pad row and the near bank's key (layStage lays the water and pads) */
  pads?: { row: string; from: string };
  /** a street a water wheel lifts him to (place `wheel`): the world's wheel row and the jetty's key (layStage lays the wheel and its pond) */
  wheel?: { row: string; from: string };
}
interface LocalGap {
  x0: number;
  x1: number;
  y: number;
  /** the gap's lower lip (its far or near ledge, whichever lies lower): a catch bough hangs under it, never under the upper one */
  lo: number;
  pit: boolean;
  /** a section's water gap (the rule's `water`): nothing laid under it, whatever the world's falls */
  water?: boolean;
  /** a section's soft gap (the rule's `soft`): a soft pit under it, whatever the world's falls (World 8's gaps in the dark, where a
   *  deadly fall would be a blind jump) */
  soft?: boolean;
  /** a gap under a liana (a `land` perch past it), or a glide gap: its soft pit climbs back to the take-off ledge (`lips`: that ledge's top, the
   *  perch's), never forward to the perch */
  back?: { lips: [number, number] };
  /** a level block gap: no pit and no stair under it; a fall sets him back on the take-off ledge, soft (Laid.heartFalls, `soft`) */
  putBack?: boolean;
  /** a place marked `hurt`: the world's hurt floor under it (WorldManifest.hurtFloor), no pit and no steps */
  hurt?: boolean;
  /** a hurt place's look (WorldManifest.hurtLooks), absent the world's own hurt floor */
  floor?: string;
  /** a free rope's hollow (place `rope` with `free`): its floor one hop under the lips, wall to wall, no steps: he walks down and
   *  through and can come back the same way (a deep pit with steps out the far side is one-way, and before a purge's shrine that
   *  strands whoever still owes an animal behind him) */
  shallow?: boolean;
  /** a river's water (place `river`): its row's name. Nothing is laid under it (no pit, no bough, no stair): the river zone takes a fall,
   *  a life on a deep row, a splash back onto the near bank on a `safe` one */
  river?: string;
  /** a water wheel's sweep (place `wheel`): its row's name. Nothing is laid under it: its pond takes a fall (a splash back onto the jetty) */
  wheel?: string;
  /** a wheel's pond (local): its span and how deep its water reaches under the section's entry (tower.ts localExtent keeps it clear) */
  pond?: { x0: number; x1: number; low: number };
}
/** a section laid out in its own space: its entry anchor at (0, 0) */
/** the reach a laid jump asks (verdicts.ts RouteAsk before it is classified): local, then world, px; `yTake` the floor he leaves (a
 *  bounce: the floor its mushroom stands on), `yLand` the top he lands on */
/** `move` 'ride' (place `river`): the crossing is a ride on the river's logs, bank to bank, never a jump (riverFaults judges it) */
export interface LocalAsk { x0: number; x1: number; yTake: number; yLand: number; move: 'single' | 'double' | 'bounce' | 'ride'; block?: 'double' | 'bounce'; thin: boolean; key: string }
export interface LocalLayout {
  pieces: LocalPiece[];
  gaps: LocalGap[];
  asks?: LocalAsk[];
  entry: { piece: string; kind: PortKind };
  exit: { piece: string; kind: PortKind; x: number; y: number };
  width: number;
  mirrored: boolean;
  /** the section's sockets and its rolled sub-block versions' sockets */
  sockets: Socket[];
  /** the sub-block versions rolled (sub-block id -> version id); empty for a section with none */
  versions: Record<string, string>;
}

export interface LayLocalOptions {
  /** the roll's tempo (manifest rollRanges): a section's jump shares times `gap` (never past `gapMax`), its rises times `rise` */
  tempo?: { gap: number; gapMax: number; rise: number };
  /** the versions to lay (Easy lays Normal's); a sub-block not named here is rolled */
  versions?: Readonly<Record<string, string>>;
  /** the stream the versions are rolled from (default: the layout's own stream) */
  pickRng?: Rng;
  /** the versions this world has used: one not yet used is preferred, and the one laid is marked */
  once?: WorldOnce<string>;
  /** the world's soft pit depth (manifest.pitDepth): a perch past a liana keeps clear of the steps out of the pit under it */
  pitDepth?: number;
  /** the world's river table (manifest.rivers): place `river` reads its row here */
  rivers?: WorldManifest['rivers'];
  /** the world's pad table (manifest.pads): place `pads` reads its row here */
  pads?: WorldManifest['pads'];
  /** the world's wheel table (manifest.wheels): place `wheel` reads its row here */
  wheels?: WorldManifest['wheels'];
}

/**
 * Pick one version of each of a section's sub-blocks: `fixed` first (Easy following Normal), otherwise a weighted order (each draw
 * weighted by `weight`, without putting back) and the first in it this world has not used yet (WorldOnce: the one used longest ago
 * when all have been). Draws nothing for a section with no sub-blocks, so such sections lay exactly as they did before.
 */
/** every combination of a section's drawable sub-block versions (an Easy-only twin is not one), in the sub-blocks' own order */
export function versionCombos(tpl: SectionTemplate): Array<Record<string, string>> {
  let out: Array<Record<string, string>> = [{}];
  for (const sb of tpl.subBlocks ?? []) out = out.flatMap((c) => sb.versions.filter((x) => !x.easyOnly).map((x) => ({ ...c, [sb.id]: x.id })));
  return out.slice(0, 16);
}
export function chooseVersions(tpl: SectionTemplate, rng: Rng, once?: WorldOnce<string>, fixed?: Readonly<Record<string, string>>, easy = false): Record<string, string> {
  const out: Record<string, string> = {};
  for (const sb0 of tpl.subBlocks ?? []) {
    // (an Easy-only twin is never drawn: it is laid only in its version's place, on Easy, below)
    const sb = { ...sb0, versions: sb0.versions.filter((x) => !x.easyOnly) };
    if (!sb.versions.length) throw new Error(`gen2 section ${tpl.id}: sub-block ${sb.id} has no versions`);
    const want = fixed?.[sb.id];
    let v = want === undefined ? undefined : sb0.versions.find((x) => x.id === want);
    if (want !== undefined && !v) throw new Error(`gen2 section ${tpl.id}: sub-block ${sb.id} has no version ${want}`);
    if (v) once?.use(versionKey(tpl.id, sb.id, v.id));
    else {
      const left = [...sb.versions];
      const order: typeof left = [];
      while (left.length) {
        const p = pickWeighted(rng, left, (x) => x.weight ?? 1)!;
        order.push(p);
        left.splice(left.indexOf(p), 1);
      }
      v = once ? once.pick(order, (x) => versionKey(tpl.id, sb.id, x.id))! : order[0];
    }
    // (Easy lays a version's named twin in its place: the plan keeps Normal's version, so Easy is still Normal's stage, its gap a rise)
    if (easy && v.easy) {
      if (!sb0.versions.some((x) => x.id === v!.easy)) throw new Error(`gen2 section ${tpl.id}: sub-block ${sb.id} version ${v.id}'s Easy twin ${v.easy} is not one of its versions`);
      out[sb.id] = v.easy;
      continue;
    }
    out[sb.id] = v.id;
  }
  return out;
}

/** a piece's reference to another piece of its section (the one it is placed after, on or over) */
const refOf = (pc: SectionPiece): string | null => {
  const pl = pc.place;
  return pl.kind === 'start' ? null : pl.kind === 'on' || pl.kind === 'over' || pl.kind === 'climb' || pl.kind === 'root' ? pl.on : pl.after;
};

/**
 * Lay one section out in its own space with the budget's rules: every jump inside it sized from the envelope (its `share` of
 * maxGap for that rise), every rise clamped to the rise limit, Easy's landings widened. Its sub-blocks' versions are rolled first
 * (chooseVersions) and their pieces laid with the section's, each as soon as the piece it refers to is laid (in list order: the
 * section's pieces, then each sub-block's version). Mirrored, it is flipped left to right (its exit piece becomes its entry) and
 * the sockets read 1 - t.
 */
/** a laid hanging piece as the engine will swing it (a climbing vine hangs still; a liana with no swing of its own takes the engine's) */
const hungVine = (p: LocalPiece): SwingVine => ({ x: p.x, topY: p.y, bottomY: p.y + p.h, ...(p.hang?.kind === 'vine' ? { swingAmp: 0 } : p.hang?.swing ? { swingAmp: p.hang.swing.amp } : {}) });
/**
 * The swing-clearance lay rule (the lead's ruling (b), 11-14 4:42 PM ET, R-165.246; any world, any section): a vine is never laid where
 * a swinging neighbour's sweep meets Pokey hanging on either (physics.ts swingClearance, height by height). When `p`, just laid, and a
 * vine laid before it in the section are too close and either swings, the stiller of the two (the less its foot sweeps; on a tie `p`)
 * moves straight away from the other until they are clear. It moves only when nothing else rests on it: a liana hung past a ledge
 * (place 'swing', not caught off another liana) that no other piece or socket is laid from, and never back over that ledge. Otherwise
 * the section throws, so a roll that cannot be laid clear is never listed. (Before: nothing in the lay held it, and 1-6's false liana
 * hung 78-85 px in front of its real one, its rope across his body as he swung: vineSelfSwing.test.ts.)
 */
function clearSwings(tpl: SectionTemplate, all: readonly SectionPiece[], sockets: readonly Socket[], out: LocalPiece[], p: LocalPiece) {
  // (a move can bring the mover near a third vine: pass again until nothing moves)
  for (let pass = 0; pass < 4; pass++) {
    let moved = false;
    for (const q of out) {
      if (q === p || !q.hang) continue;
      const P = hungVine(p), Q = hungVine(q);
      if (vineAmp(P) === 0 && vineAmp(Q) === 0) continue;
      const c = swingClearance(P, Q);
      if (c >= 0) continue;
      const mover = swingReach(P) <= swingReach(Q) ? p : q;
      const other = mover === p ? q : p;
      const src = all.find((s) => s.key === mover.key)!;
      const from = src.place.kind === 'swing' ? out.find((o) => o.key === (src.place as { after: string }).after) : undefined;
      const leansOn = all.some((s) => s.key !== mover.key && (refOf(s) === mover.key || s.from === mover.key)) || sockets.some((s) => s.on === mover.key);
      const dir = mover.x >= other.x ? 1 : -1;
      const x = mover.x + dir * Math.ceil(-c + 1);
      if (!from || from.hang || leansOn || (dir < 0 && x <= from.x + from.w)) {
        throw new Error(`gen2 section ${tpl.id}: ${mover.key} hangs where ${other.key}'s swing meets him (${Math.round(c)} px), and it cannot move clear`);
      }
      mover.x = x;
      moved = true;
    }
    if (!moved) return;
  }
  throw new Error(`gen2 section ${tpl.id}: ${p.key}'s neighbours cannot be laid clear of each other's swings`);
}

export function layLocal(tpl: SectionTemplate, budget: StageBudget, rng: Rng, mirrored = false, lo: LayLocalOptions = {}): LocalLayout {
  const by = new Map<string, LocalPiece>();
  const out: LocalPiece[] = [];
  const gaps: LocalGap[] = [];
  const asks: LocalAsk[] = [];
  const dblOK = budget.moves.includes('double');
  const T = lo.tempo;
  const shareFor = (s: Range | undefined) => {
    const v = Math.min(1, s === undefined ? 0.5 + 0.3 * budget.heat + 0.1 * rng() : roll(rng, s));
    return T ? Math.min(T.gapMax, v * T.gap) : v;
  };
  const versions = chooseVersions(tpl, lo.pickRng ?? rng, lo.once, lo.versions, budget.difficulty === 'easy');
  const chosen = (tpl.subBlocks ?? []).map((sb) => sb.versions.find((v) => v.id === versions[sb.id])!);
  const all: SectionPiece[] = [...tpl.pieces, ...chosen.flatMap((v) => v.pieces)];
  const sockets: Socket[] = [...tpl.sockets, ...chosen.flatMap((v) => v.sockets ?? [])];
  const seenKey = new Set<string>();
  for (const pc of all) {
    if (seenKey.has(pc.key)) throw new Error(`gen2 section ${tpl.id}: two pieces named ${pc.key} (with versions ${JSON.stringify(versions)})`);
    seenKey.add(pc.key);
  }
  const seenSock = new Set<string>();
  for (const s of sockets) {
    if (seenSock.has(s.id)) throw new Error(`gen2 section ${tpl.id}: two sockets named ${s.id} (with versions ${JSON.stringify(versions)})`);
    seenSock.add(s.id);
  }
  // (each piece as soon as what it refers to is laid; with no sub-blocks and only backward references this is the list's order)
  const pending = [...all];
  while (pending.length) {
    const at = pending.findIndex((q) => {
      const k = refOf(q);
      return (k === null || by.has(k)) && (!q.from || by.has(q.from));
    });
    if (at < 0) {
      const p0 = pending[0];
      throw new Error(`gen2 section ${tpl.id}: piece ${p0.key} refers to ${refOf(p0)}, which is never laid (versions ${JSON.stringify(versions)})`);
    }
    const pc = pending.splice(at, 1)[0];
    let w = roll(rng, pc.w);
    let x = 0;
    let y = 0;
    let h = pc.h ?? 24;
    let hang: LocalPiece['hang'];
    let root: LocalPiece['root'];
    // (a river's near bank, when `after` names a liana over it: the bank the liana is caught from)
    let riverFrom: string | undefined;
    const pl = pc.place;
    const ref = (k: string) => by.get(k)!;
    // (the highest a bounce block's lip may stand, local y: its mushroom's cap less the bounce's reach from it)
    const bounceCap = (q: SectionPiece): number | undefined => {
      // (a bounce TEACH's lip names its mushroom with no block (World 1's TEACH_LIP, POLISH-7): reached the same way, judged as a teach)
      const m = q.from && q.block !== 'double' ? by.get(q.from) : undefined;
      // (the air jump counts only where the stage's moves hold the bounce + air jump: planBudget adds 'bounce-air' once a stage has taught
      //  it, skills.ts comboGuaranteedAt; FIX-21 and the lead's ruling 11-15 3:02 PM ET)
      const combo = budget.moves.includes('bounce-air');
      return m ? m.y - (judgedOnArcs(budget.id) ? bounceLipOverCap(budget.difficulty, combo) : 0.95 * (combo ? BOUNCE_REACH : BOUNCE_ALONE)) : undefined;
    };
    if (pl.kind === 'start') {
      x = 0;
      y = 0;
    } else if (pl.kind === 'walk') {
      const a = ref(pl.after);
      const dy = pl.dy === undefined ? 0 : roll(rng, pl.dy);
      x = a.x + a.w;
      // (a bounce block's lip: clamped to the bounce's reach from its mushroom's cap, not a walk's; NODES.md §8.7 B3)
      const cap = bounceCap(pc);
      y = cap !== undefined ? Math.max(a.y + dy, cap) : a.y + Math.max(-riseCap(false, 0.9, budget), dy);
      // (a bounce lip: the reach it asks of the bounce, over the floor its mushroom stands on; verdicts.ts judges it on 1-1)
      if (cap !== undefined) asks.push({ x0: a.x + a.w, x1: a.x + a.w, yTake: ref(pc.from!).y + CAP_UP.px, yLand: y, move: 'bounce', block: pc.block, thin: thinLaid(pc, w), key: pc.key });
    } else if (pl.kind === 'jump' || pl.kind === 'double' || pl.kind === 'pit') {
      const a = ref(pl.after);
      const glide = pl.kind === 'pit' && pl.jump === 'glide' && budget.moves.includes('glide') && dblOK;
      const dbl = (pl.kind === 'pit' ? pl.jump !== 'jump' : pl.kind === 'double') && dblOK;
      // (a pixel band, dyPx (R-165.612, gapPx's twin): the drop or rise laid in it exactly from the same one draw a dy band takes, never
      // scaled by the roll's tempo; a band the lay cannot hold (past the rise's cap or a bounce lip's) fails the section by name)
      const dyPx = pl.kind === 'pit' ? undefined : pl.dyPx;
      if (dyPx && pl.kind !== 'pit' && pl.dy !== undefined) throw new Error(`gen2 section ${tpl.id}: ${pc.key} declares both dy and dyPx`);
      let dy = dyPx ? roll(rng, dyPx) : pl.kind === 'pit' || pl.dy === undefined ? 0 : roll(rng, pl.dy);
      if (T && !pc.block && !dyPx) dy *= T.rise;
      const cap = bounceCap(pc);
      const dy0 = dy;
      dy = cap !== undefined ? Math.max(dy, cap - a.y) : Math.max(-riseCap(dbl, 0.95, budget, thinLaid(pc, w)), dy);
      if (dyPx && dy !== dy0) throw new Error(`gen2 section ${tpl.id}: ${pc.key}'s dyPx ${dyPx[0]}-${dyPx[1]} is past the ${cap !== undefined ? 'bounce lip' : dbl ? 'double' : 'jump'}'s rise cap (laid ${R(dy)} px, drew ${R(dy0)} px)`);
      const g = glide ? glideGap(-dy, budget) : gapFor(-dy, dbl, budget);
      // (a single DOWN a drop on a judged stage may ASK up to the drop's flown reach, reach.ts dropArc, which the judge reads too; a share
      // and every seam join keep gapFor's level band, so nothing laid by a share moves)
      const down = !glide && pl.kind === 'jump' && !pc.block && cap === undefined && judgedOnArcs(budget.id) ? dropArc(budget.difficulty, dy) : undefined;
      const reach = down ? Math.max(g, down.ask) : g;
      // (a pixel band, gapPx: laid in it exactly from the same one draw a share takes, so the stream after it is unchanged; never past the
      // jump's reach at this rise, which fails the section by name)
      if (pl.gapPx && pl.gapPx[1] > reach) throw new Error(`gen2 section ${tpl.id}: ${pc.key}'s gapPx ${pl.gapPx[0]}-${pl.gapPx[1]} is past the ${glide ? 'glide' : dbl ? 'double' : 'jump'}'s reach ${R(reach)} px at a ${R(-dy)} px rise`);
      const gap = pl.gapPx ? R(roll(rng, pl.gapPx)) : Math.max(60, R(shareFor(pl.share) * (g > 0 ? g : 60)));
      x = a.x + a.w + gap;
      y = a.y + dy;
      // (a glide's soft pit climbs back to its take-off, as a liana's does: with steps out on the far side the leaf would be optional)
      // (and so does a block's (NODES §8.7, Roll B 11-05): stepped toward its landing, a stair inside the gap took off a single's reach
      // under the lip and the double was two hops; the take-off side's stair keeps the block a block)
      // (a LEVEL block gap, its far lip no higher than the take-off (W1's 'd'), has no stair at all, the lead's ruling A 11-06: any stair
      // back up to a level take-off tops out within a hop of the far lip too, and on a ~200 px gap stood a single's reach from the landing;
      // a fall there puts him back on the take-off ledge instead, soft, no life lost (a soft heart-fall zone), on both settings)
      const putBack = !!pc.block && !pl.water && dy >= -20;
      const back = (glide || pc.block) && !pl.water && !putBack ? { back: { lips: [a.y, y] as [number, number] } } : {};
      gaps.push({ x0: a.x + a.w, x1: x, y: Math.min(a.y, y), lo: Math.max(a.y, y), pit: pl.kind === 'pit' || !!pl.soft, ...(pl.water ? { water: true } : {}), ...(pl.soft && !pl.water ? { soft: true } : {}), ...back, ...(putBack ? { putBack } : {}), ...(pl.hurt ? { hurt: true } : {}), ...('floor' in pl && pl.floor ? { floor: pl.floor } : {}) });
      // (the reach this jump asks: verdicts.ts classifies and judges it on 1-1, ADR-001; a glide is no flown move)
      if (!glide) asks.push({ x0: a.x + a.w, x1: x, yTake: cap !== undefined ? ref(pc.from!).y + CAP_UP.px : a.y, yLand: y, move: cap !== undefined ? 'bounce' : dbl || pc.block === 'double' ? 'double' : 'single', block: pc.block, thin: thinLaid(pc, w), key: pc.key });
    } else if (pl.kind === 'rope') {
      // a ledge past a gap no jump or glide clears, a shimmy rope across (rope.ts; the rope itself is hung once both are placed: layStage)
      // (its gap is a liana's, `back` (World 8, 2026-10-31): a soft pit climbing back to `after`, or World 8 Normal's heart fall)
      const a = ref(pl.after);
      const gap = Math.max(ROPE_MIN_GAP + 90, roll(rng, pl.gap));
      x = a.x + a.w + gap;
      y = a.y;
      // (`free`: the rope is a try-it, never the way: a soft pit with the plain steps out the far side, to walk down and through)
      gaps.push({ x0: a.x + a.w, x1: x, y: a.y, lo: Math.max(a.y, y), pit: true, ...(pl.free ? { soft: true, shallow: true } : { back: { lips: [a.y, y] as [number, number] }, ...(pl.soft ? { soft: true } : {}) }) });
    } else if (pl.kind === 'river') {
      // a RIVER (ENG-W2b; riverLay.ts): the far bank the row's river width past `after`, level with it (the logs sit evenly round the window
      // only at that width); the water between is laid in layStage, where the ropes are hung, from the same row. Nothing under the water:
      // the river zone takes a fall (a life on a deep row, set back on `after` on a safe one). The crossing is asked as a ride, never a jump
      const row = lo.rivers?.[pl.row] && riverRowOn(lo.rivers[pl.row], budget.difficulty);
      if (!row) throw new Error(`gen2 section ${tpl.id}: ${pc.key} lays river row "${pl.row}" and world ${budget.world} has no river row of that name (WorldManifest.rivers)`);
      if (mirrored) throw new Error(`gen2 section ${tpl.id}: ${pc.key} lays a river in a mirrored section, which is not mirrored yet (its current is the row's)`);
      // (`after` a LIANA (ENG-24, reference/design/2-4.md NEW 1): the liana's landing is the river. The water runs from the bank the liana
      // (or its chain) is caught from, under the liana, to this far bank: he lets go onto a passing log (riverLay lianaRiverFaults holds the
      // drop's share and wait on both clocks, never the hop rule), or catches the liana off a log when no bank reaches it)
      const lv = ref(pl.after);
      let a = lv;
      while (a.hang?.kind === 'liana') a = ref(a.hang.from!);
      riverFrom = a.key;
      x = a.x + a.w + riverWidth(row);
      y = a.y;
      if (lv !== a) lv.hang!.gap = [a.x + a.w, x];
      gaps.push({ x0: a.x + a.w, x1: x, y: a.y, lo: a.y, pit: true, river: pl.row, ...(row.safe ? { soft: true } : { water: true }) });
      asks.push({ x0: a.x + a.w, x1: x, yTake: a.y, yLand: y, move: 'ride', thin: false, key: pc.key });
    } else if (pl.kind === 'pads') {
      // a POND OF SINKING PADS (ENG-22; rideLay.ts layPads): the far bank the row's width past `after`, level with it; the still water and its
      // pads are laid in layStage from the same row. Nothing under the water (the zone takes a fall). Asked as a ride: padFaults judges the
      // hops (each a hop, a pad that holds a landing and a decision, a beat row's breath long enough to cross), never the jump verdicts
      const row = lo.pads?.[pl.row];
      if (!row) throw new Error(`gen2 section ${tpl.id}: ${pc.key} lays pad row "${pl.row}" and world ${budget.world} has no pad row of that name (WorldManifest.pads)`);
      if (mirrored) throw new Error(`gen2 section ${tpl.id}: ${pc.key} lays a pad row in a mirrored section, which is not mirrored yet`);
      const a = ref(pl.after);
      x = a.x + a.w + padRowWidth(row);
      y = a.y;
      // (a SPUR (FIX-22): this far bank stands level with the rope's ledge over the near bank, out of a double's reach from the dead-end
      // stone, so the stone is a dead end at a glance and the way on is the rope from the near bank's ledge; its gap is the pond's)
      if (!!row.spur !== !!pl.rope) throw new Error(`gen2 section ${tpl.id}: ${pc.key} lays pad row "${pl.row}" ${row.spur ? 'a spur with no rope (its way on from the near bank)' : `with a rope, and the row is no spur`}`);
      if (pl.rope) {
        const r = ref(pl.rope);
        if (r.x + r.w > a.x + a.w + 1) throw new Error(`gen2 section ${tpl.id}: ${pc.key}'s rope ledge ${pl.rope} ends at ${r.x + r.w}, past the near bank ${pl.after}'s end at ${a.x + a.w}: it would stand over the pond`);
        y = r.y;
        const over = a.y + PAD_LAY.drop - y;
        if (over < APEX['double-hold'].px + SPARE.px) throw new Error(`gen2 section ${tpl.id}: ${pc.key} stands ${over} px over its spur's stone, inside a double's reach (${APEX['double-hold'].px} + ${SPARE.px}): the stone is no dead end`);
      }
      gaps.push({ x0: a.x + a.w, x1: x, y: a.y, lo: a.y, pit: true, river: pl.row, ...(row.safe ? { soft: true } : { water: true }) });
      asks.push({ x0: a.x + a.w, x1: x, yTake: a.y, yLand: pl.rope ? a.y : y, move: 'ride', thin: false, key: pc.key });
    } else if (pl.kind === 'wheel') {
      // a WATER WHEEL (ENG-26; wheelLay.ts): this street where the row's wheel lifts him to from the jetty `after`, on the section's way; the
      // wheel and its pond are laid in layStage from the same row. Nothing under the sweep but the pond (a fall splashes him back onto the
      // jetty). Asked as a ride, never a jump: wheelFaults holds the row to its flight and the laid wheel to the flown layout
      const row = lo.wheels?.[pl.row];
      if (!row) throw new Error(`gen2 section ${tpl.id}: ${pc.key} lays wheel row "${pl.row}" and world ${budget.world} has no wheel row of that name (WorldManifest.wheels)`);
      if (mirrored) throw new Error(`gen2 section ${tpl.id}: ${pc.key} lays a wheel in a mirrored section, which is not mirrored (a tower's storey that runs left lays it turned the other way)`);
      const a = ref(pl.after);
      const at = streetFromJetty(row, budget.difficulty);
      x = a.x + a.w + at.dx;
      y = a.y + at.dy;
      const span = wheelSpan(row, budget.difficulty, a.x + a.w, a.y);
      gaps.push({ x0: a.x + a.w, x1: Math.max(x, span.x1), y, lo: a.y, pit: true, soft: true, wheel: pl.row, pond: span.pond });
      asks.push({ x0: a.x + a.w, x1: x, yTake: a.y, yLand: y, move: 'ride', thin: false, key: pc.key });
    } else if (pl.kind === 'swing' && ref(pl.after).hang?.kind === 'liana') {
      // a CHAIN (ENG-S5, 1-6 beat 4 "The chain"): a liana caught off the liana `after`, no perch or pit between (the gap under the whole
      // chain is its last perch's, `land`). Its anchor `top` over the ledge the chain left, its swing rolled as any liana's; its anchor where
      // a press on `after` (from the holds `after`'s grip dial names) catches it with a window of LIANA.window or more on this setting
      // (chainRelease: its whole swing in view as he presses) and the walk links the two (levelCheck chainLines), at `share` of that band.
      // The two keep half the clear space between them each (chainAmp, swingSetup's rule: `after`'s swing is narrowed to it, and the link
      // before `after`, if it is itself caught off a liana, is flown again at that swing), and at least half the engine's swing each, so
      // "the next always coming" is a swing he times, never a vine hanging still
      const A = ref(pl.after);
      if (pc.shape !== 'liana') throw new Error(`gen2 section ${tpl.id}: ${pc.key} swings, so its shape is 'liana'`);
      let root = A;
      while (root.hang?.kind === 'liana') root = ref(root.hang.from!);
      const top = root.y - roll(rng, pl.top ?? LIANA.top);
      const swing: LianaSwing = { amp: Math.min(VINE.amp, roll(rng, pl.amp ?? VINE.amp)), period: roll(rng, pl.period ?? VINE.period[budget.difficulty]), ...(pl.grip ? { grip: pl.grip } : {}) };
      const share = shareFor(pl.share);
      h = Math.min(root.y + 30, top + (pl.len ? roll(rng, pl.len) : LIANA.len)) - top;
      const sA = A.hang!.swing!;
      const Z = A.hang!.from ? ref(A.hang!.from) : undefined;
      const zLiana = Z?.hang?.kind === 'liana' ? Z : undefined;
      const need = LIANA.window[budget.difficulty];
      const vineOf = (p: { x: number; y: number; h: number }, sw: LianaSwing, id: number): Vine => ({ id, x: p.x, topY: p.y, bottomY: p.y + p.h, swaySpeed: 1.1, swayPhase: 0, vineType: 'swing_liana', isSwingingVine: true, swingAmp: sw.amp, swingPeriod: sw.period, ...(sw.grip ? { grip: sw.grip } : {}) });
      const fits = (dx: number): { ampA: number; ampB: number; win: number } | null => figure(() => {
        const ampA = chainAmp(dx, A.h, sA.amp), ampB = chainAmp(dx, h, swing.amp);
        if (ampA < VINE.amp / 2 || ampB < VINE.amp / 2 || Math.abs(top - A.y) >= CHAIN.dTop) return null;
        const swA = { ...sA, amp: ampA }, swB = { ...swing, amp: ampB }, Bp = { x: A.x + dx, y: top, h };
        const win = chainRelease({ x: A.x, topY: A.y, bottomY: A.y + A.h }, swA, { x: Bp.x, topY: top, bottomY: top + h }, swB, budget.difficulty);
        if (win < need) return null;
        // (the walk's link, at the swings the stage will give them: swingSetup puts B chainPhase ahead of A)
        const vA = vineOf(A, swA, -1), vB = vineOf(Bp, swB, -2);
        vB.swingPhase = chainPhase(vA, vB);
        vA.swingPhase = 0;
        if (chainLines(vA, vB, dblOK) < 6) return null;
        if (zLiana) {
          const sZ = zLiana.hang!.swing!;
          if (chainRelease({ x: zLiana.x, topY: zLiana.y, bottomY: zLiana.y + zLiana.h }, sZ, { x: A.x, topY: A.y, bottomY: A.y + A.h }, swA, budget.difficulty) < need) return null;
          const vZ = vineOf(zLiana, sZ, -3);
          vZ.swingPhase = 0;
          const vA2 = { ...vA, swingPhase: chainPhase(vZ, vA) };
          if (chainLines(vZ, vA2, dblOK) < 6) return null;
        }
        return { ampA, ampB, win };
      });
      let lo = -1, hi = -1;
      for (let dx = 160; dx < CHAIN.dx; dx += 20) {
        if (fits(dx)) {
          if (lo < 0) lo = dx;
          hi = dx;
        } else if (lo >= 0) break;
      }
      if (lo < 0) throw new Error(`gen2 section ${tpl.id}: no anchor for ${pc.key} past the liana ${pl.after} leaves a chain window of ${need} s with its whole swing in view, both swinging`);
      let at = R(lo + share * (hi - lo));
      let got = fits(at);
      if (!got) got = fits((at = lo))!;
      sA.amp = got.ampA;
      swing.amp = got.ampB;
      x = A.x + at;
      y = top;
      w = 0;
      hang = { kind: 'liana', swing, from: pl.after, window: got.win, gap: [A.x, x] };
    } else if (pl.kind === 'swing') {
      // a liana past `after`'s end, swinging by itself (its numbers rolled here, from the slot's stream: the same on Easy)
      const a = ref(pl.after);
      if (pc.shape !== 'liana') throw new Error(`gen2 section ${tpl.id}: ${pc.key} swings, so its shape is 'liana'`);
      const top = a.y - roll(rng, pl.top ?? LIANA.top);
      // (the engine's swing unless the author sets one: VINE.amp at most, the setting's own period)
      const swing: LianaSwing = { amp: Math.min(VINE.amp, roll(rng, pl.amp ?? VINE.amp)), period: roll(rng, pl.period ?? VINE.period[budget.difficulty]), ...(pl.grip ? { grip: pl.grip } : {}) };
      x = a.x + a.w + roll(rng, pl.reach ?? LIANA.reach);
      y = top;
      w = 0;
      // (its length: the row's own (ENG-S4, A1 pushback b: 1-6.md's measured liana is 420), else LIANA.len; rolled only when a row sets
      // one, so a row without it takes the same rolls as before)
      h = Math.min(a.y + 30, top + (pl.len ? roll(rng, pl.len) : LIANA.len)) - top;
      hang = { kind: 'liana', swing, from: pl.after };
    } else if (pl.kind === 'land') {
      // a perch past a liana: its near end in the band a release of LIANA.window or more lands on (lianaBand), `share` along it
      const lv = ref(pl.after);
      if (lv.hang?.kind !== 'liana') throw new Error(`gen2 section ${tpl.id}: ${pc.key} lands from ${pl.after}, which is not a liana`);
      // (the last liana of a chain, ENG-S5: caught off the one before it; the perch is laid from the ledge the chain left)
      let a = ref(lv.hang.from!);
      const held = a.hang?.kind === 'liana';
      while (a.hang?.kind === 'liana') a = ref(a.hang.from!);
      const dy0 = pl.dy === undefined ? 0 : roll(rng, pl.dy);
      const share = shareFor(pl.share);
      const need = Math.max(LIANA.window[budget.difficulty], pl.window?.[budget.difficulty] ?? 0);
      // (Easy's landing pad widens the perch once it is placed (below): a dialled liana's perch is flown at the width it will have, for
      // its far end must be in view as he presses (SWING_SEEN). A dial-free liana's window never looks at the width)
      const padW = lv.hang.swing!.grip || held ? budget.landingPad : 0;
      // (past every jump: from the swing's ledge, and from every step of the soft pit under it, whose climb goes back to that ledge)
      const minFor = (dy: number) => {
        const perchY = a.y + dy;
        let min = a.x + a.w + jumpLinkGap(-dy, budget.world, budget.stage, budget.doubleTaught) + 20;
        if ((budget.pit === 'soft' || pl.soft) && !pl.water) {
          const pit = backPit(a.x + a.w, a.x + a.w + 4000, a.y, perchY, lo.pitDepth ?? 0, riseCap(false, 1, budget) * PIT.hop);
          for (const st of [{ x: a.x + a.w, top: pit.floor, w: 0 }, ...pit.steps]) {
            const g = jumpLinkGap(st.top - perchY, budget.world, budget.stage, budget.doubleTaught);
            if (g >= 0) min = Math.max(min, st.x + st.w + g + 20);
          }
        }
        return min;
      };
      // (a perch the window or today's check cannot reach is moved, nearest first: raised or lowered 40-160 px (a raised perch is
      // past the glide sooner, and the calm swing reaches it: never a wider swing), then levelled toward the swing's ledge (half its
      // rise, then 120, 80, 40 px over it, then level); at each
      // height widened up to 400 px. Only when none fits is the section named)
      let band: [number, number] | null = null;
      let dy = dy0;
      for (const d of [...new Set([0, -40, 40, -80, 80, -120, -160].map((o) => dy0 + o).concat([dy0 / 2, -120, -80, -40, 0]))]) {
        for (const extra of [0, 100, 200, 400]) {
          band = figure(() => lianaBand({ x: a.x, y: a.y, w: a.w }, { x: lv.x, topY: lv.y, bottomY: lv.y + lv.h }, lv.hang!.swing!, d, w + extra + padW, need, minFor(d), budget.difficulty, dblOK, held));
          if (band) {
            dy = d;
            w += extra;
            break;
          }
        }
        if (band) break;
      }
      if (!band) throw new Error(`gen2 section ${tpl.id}: no perch past the liana ${pl.after}, however wide or level, both lies past every jump (${R(minFor(0) - a.x - a.w)} px out) and leaves a release window of ${need} s`);
      x = band[0] + share * (band[1] - band[0]);
      y = a.y + dy;
      // (a dialled perch's window is its far end's (SWING_SEEN): recorded at the whole px the piece is laid at)
      const at = lv.hang.swing!.grip || held ? { x: R(x), y: R(y), w: R(w + padW) } : { x, y, w };
      lv.hang.window = figure(() => lianaRelease({ x: lv.x, topY: lv.y, bottomY: lv.y + lv.h }, lv.hang!.swing!, at, budget.difficulty, held));
      lv.hang.gap = [a.x + a.w, x];
      // (`hurt`, ENG-S5: Normal's gap is a hollow with the world's hurt floor, no steps out; Easy keeps the soft pit and its stair back)
      const hurt = !!pl.hurt && !pl.water && budget.difficulty !== 'easy';
      gaps.push({ x0: a.x + a.w, x1: x, y: Math.min(a.y, y), lo: Math.max(a.y, y), pit: true, ...(hurt ? { hurt: true } : { back: { lips: [a.y, y] as [number, number] } }), ...(pl.water ? { water: true } : {}), ...(pl.soft && !pl.water ? { soft: true } : {}) });
    } else if (pl.kind === 'climb') {
      const a = ref(pl.on);
      if (pc.shape !== 'vine') throw new Error(`gen2 section ${tpl.id}: ${pc.key} climbs, so its shape is 'vine'`);
      h = roll(rng, pl.h);
      x = a.x + roll(rng, pl.at) * a.w;
      y = a.y - h;
      w = 0;
      hang = { kind: 'vine' };
    } else if (pl.kind === 'root') {
      // (a roof root over walkable floor, ENG-ROOT: its whole length over `on`, never past its ends)
      const a = ref(pl.on);
      if (pc.shape !== 'vine') throw new Error(`gen2 section ${tpl.id}: ${pc.key} is a root, so its shape is 'vine'`);
      const easy = budget.difficulty === 'easy';
      w = Math.min(a.w, roll(rng, pl.len));
      x = a.x + roll(rng, pl.at) * (a.w - w);
      y = a.y;
      h = 0;
      root = { up: easy ? pl.up.easy : pl.up.normal, patches: (pl.patches ?? []).filter((q) => !(easy && q.normalOnly)).map((q) => ({ t: q.at, r: easy ? q.r.easy : q.r.normal })) };
    } else if (pl.kind === 'on') {
      const a = ref(pl.on);
      const rolled = roll(rng, pl.h);
      h = Math.min(rolled, riseCap(dblOK, 0.95, budget));
      w = Math.min(w, a.w);
      x = a.x + roll(rng, pl.at) * (a.w - w);
      // (R-165.122, 1-1 only (judgedOnArcs, the boundary): a hop rock is a wall and its climb is judged; hopLay below)
      if (judgedOnArcs(budget.id) && pc.shape === 'block' && !all.some((q) => q.shape === 'bouncy' && q.place.kind === 'on' && q.place.on === pc.key)) {
        const hop = hopLay(pc, pl.h, rolled, h, x, a, out, budget);
        h = hop.h;
        if (hop.ask) asks.push(hop.ask);
      }
      y = a.y - h;
    } else if (pl.kind === 'over') {
      const a = ref(pl.on);
      x = a.x + roll(rng, pl.at) * a.w;
      y = a.y + roll(rng, pl.dy);
      // (placed past the end of the piece it is over (at > 1), it leaves a gap at that end: recorded as a ledge gap, so the world's catch
      // bough or pit goes under it as under a jump's. Unrecorded, W1's mushroom chain b (b2 over b1 at 1.05) left a 20 px slot over
      // nothing off b1's end, a life lost on Roll A once the chain was no longer laid mirrored: stage11gen2.test 'nothing can cost a life')
      if (x > a.x + a.w + 1) gaps.push({ x0: a.x + a.w, x1: x, y: Math.min(a.y, y), lo: Math.max(a.y, y), pit: false });
    }
    // (a crumbling tile is a tile's width whatever the roll or Easy's pad: levelCheck holds every tile to it; never main, never needed)
    const crumble = !!pc.crumble && !hang;
    const landing = (!!pc.landing || pl.kind === 'land') && pl.kind !== 'start' && !hang && !root && !crumble;
    if (landing) w += budget.landingPad;
    if (crumble) (w = CRUMBLE_TILE_W), (h = CRUMBLE_H);
    const p: LocalPiece = {
      key: pc.key, x: R(x), y: R(y), w: R(w), h: R(h), shape: pc.shape, style: pc.style, main: crumble || root ? false : pc.main ?? pl.kind !== 'over', landing, hop: pl.kind === 'on', ...(pl.kind === 'over' && pl.hurt ? { hurtShelf: true } : {}), ...(pc.sealed ? { sealed: true } : {}),
      ...(hang ? { hang } : {}), ...(root ? { root } : {}), ...(crumble ? { crumble } : {}), ...(pc.creak && !hang && !crumble ? { creak: true } : {}), ...(pc.quiet && !hang ? { quiet: true } : {}), ...(pl.kind === 'rope' ? { ropeFrom: pl.after, ...(pl.free ? { ropeFree: true as const } : {}), ...(pl.look ? { ropeLook: pl.look } : {}) } : {}), ...(pl.kind === 'river' ? { river: { row: pl.row, from: riverFrom ?? pl.after } } : {}), ...(pl.kind === 'pads' ? { pads: { row: pl.row, from: pl.after }, ...(pl.rope ? { ropeFrom: pl.rope } : {}) } : {}), ...(pl.kind === 'wheel' ? { wheel: { row: pl.row, from: pl.after } } : {}), ...(pc.slot && !hang && !crumble ? { slot: pc.slot } : {}),
    };
    by.set(pc.key, p);
    out.push(p);
    if (hang) clearSwings(tpl, all, sockets, out, p);
  }
  // (a creaky limb laid ACROSS a pit, a jump onto it and on off it: it gives way under him, gen2/creak.ts "drops him to what is under it",
  // so the pit runs on under the limb, one pit from the lip he jumped from to the lip he jumps to. Laid apart, each jump's gap had its own
  // pit and the limb's own span had none: when it gave way he fell into nothing (1-7's beats 8 and 14, BUILD-17b). Only plain pits join,
  // alike in water and softness; a limb laid over ground ('over' a bank, 1-4's and 1-5's) has no pit at either end and is left)
  const plainPit = (g: (typeof gaps)[number]) => g.pit && !g.back && !g.putBack && !g.hurt;
  for (const p of out) {
    if (!p.creak) continue;
    const gl = gaps.find((g) => plainPit(g) && Math.abs(g.x1 - p.x) <= 1);
    const gr = gaps.find((g) => plainPit(g) && Math.abs(g.x0 - (p.x + p.w)) <= 1);
    if (!gl && !gr) continue;
    if (gl && gr && (!!gl.water !== !!gr.water || !!gl.soft !== !!gr.soft)) continue;
    const g = (gl ?? gr)!;
    // (a shallow catch, wade-deep, no steps: a step out laid under the limb stood under its own ceiling, 1-7 seed 2's 75 px step at
    // x 18791 that a flick leaning away could not climb, plainWalk.test)
    g.shallow = true;
    g.x0 = Math.min(g.x0, p.x);
    g.x1 = Math.max(g.x1, p.x + p.w);
    if (gl && gr) {
      g.x1 = gr.x1;
      g.y = Math.min(gl.y, gr.y);
      g.lo = Math.max(gl.lo, gr.lo);
      gaps.splice(gaps.indexOf(gr), 1);
    }
  }
  let entry = { ...tpl.entry };
  let exitP = { ...tpl.exit };
  const right = Math.max(...out.map((p) => p.x + p.w));
  const left = Math.min(...out.map((p) => p.x));
  if (mirrored) {
    for (const p of out) p.x = right + left - (p.x + p.w);
    // (a root's patches turn with it: `t` runs left to right)
    for (const p of out) if (p.root) p.root.patches = p.root.patches.map((q) => ({ ...q, t: 1 - q.t })).reverse();
    for (const g of gaps) [g.x0, g.x1] = [right + left - g.x1, right + left - g.x0];
    // (mirrored, he takes off from the other lip: the take-off and the landing swap)
    for (const k of asks) [k.x0, k.x1, k.yTake, k.yLand] = [right + left - k.x1, right + left - k.x0, k.yLand, k.yTake];
    [entry, exitP] = [exitP, entry];
  }
  // (the entry anchor is the top-left of the entry piece: move everything so it sits at (0, 0))
  const e = by.get(entry.piece);
  if (!e) throw new Error(`gen2 section ${tpl.id}: its entry piece ${entry.piece} is not laid`);
  if (e.hang || by.get(exitP.piece)?.hang) throw new Error(`gen2 section ${tpl.id}: its entry and exit are ledges, not a liana or a vine`);
  const ox = e.x;
  const oy = e.y;
  for (const p of out) {
    p.x -= ox;
    p.y -= oy;
    if (p.hang?.gap) p.hang.gap = [p.hang.gap[0] - ox, p.hang.gap[1] - ox];
  }
  for (const g of gaps) {
    g.x0 -= ox;
    g.x1 -= ox;
    g.y -= oy;
    if (g.back) g.back.lips = [g.back.lips[0] - oy, g.back.lips[1] - oy];
  }
  for (const k of asks) { k.x0 -= ox; k.x1 -= ox; k.yTake -= oy; k.yLand -= oy; }
  const xp = by.get(exitP.piece);
  if (!xp) throw new Error(`gen2 section ${tpl.id}: its exit piece ${exitP.piece} is not laid`);
  return { pieces: out, gaps, asks, entry, exit: { ...exitP, x: xp.x + xp.w, y: xp.y }, width: right - left, mirrored, sockets, versions };
}

/** everything pass 3 hands on */
/** a designed drop's laid fall may differ from what it declares by the roll's tempo (dy x T.rise: a 400 px drop lays 392-407 px) */
const DROP_TOL = 12;
/** how far past the lip a walk-off off a designed drop comes down (about 140 px in, w3Noise's toy), with a margin: the fall's column */
export const DROP_LAND = 180;
/**
 * A designed drop as laid (ENG-DROP, R-165.562): undefined when its landing is in view before the fall, else why not, by name. In view:
 * the fall is within what the camera shows under him (AHEAD.down), no wood lies across the fall from the lip to DROP_LAND past the
 * landing's near end, the camera's own look from the lip (cameraFollow.ts landingAhead, the code the screen runs) finds the landing,
 * and (given `declared`, its SectionTemplate.drop) the finished fall is its declared depth within DROP_TOL.
 */
export function dropSeen(top: Platform, floor: Platform, platforms: readonly Platform[], declared?: number): string | undefined {
  const f = floor.x + floor.width / 2 >= top.x + top.width / 2 ? 1 : -1;
  const lip = f > 0 ? top.x + top.width : top.x;
  const fall = Math.round(floor.y - top.y);
  if (fall > AHEAD.down) return `falls ${fall} px, past what the view shows under him (${AHEAD.down} px): a blind drop`;
  // (a designed drop lands where it was designed to land (the lead's A, ENG-DROP box 2): its finished fall within DROP_TOL of what it
  // declares, the same tolerance the pick takes for its laid exit; the roll's tempo spreads a 400 px drop 392-407, inside it)
  if (declared !== undefined && Math.abs(fall - declared) > DROP_TOL) return `falls ${fall} px, not its declared ${declared}`;
  const near = f > 0 ? floor.x : floor.x + floor.width;
  const [lo, hi] = f > 0 ? [lip, Math.max(lip, near) + DROP_LAND] : [Math.min(lip, near) - DROP_LAND, lip];
  const across = platforms.find((p) => p !== top && p !== floor && p.width > 0 && p.y > top.y + 2 && p.y < floor.y - 2 && p.x < hi && p.x + p.width > lo);
  if (across) return `has wood across its fall (x ${Math.round(across.x)}-${Math.round(across.x + across.width)} at y ${Math.round(across.y)}): he lands on that, not the drop`;
  const seen = landingAhead(lip - f * 20, f, top, platforms);
  if (!seen || seen.y1 - 4 !== floor.y) return `is not what the view looks to from its lip (${seen ? `it looks to y ${Math.round(seen.y1 - 4)}` : 'it looks to nothing'})`;
  return undefined;
}

export interface Laid {
  sections: PlacedSection[];
  /** a rolled graph's required sections that found no node, and why: the roll fails */
  missing?: string[];
  /** a rolled graph's sections whose laid exit left the corridor (a version that ends far from its declared exitDy): swapped */
  strays?: Array<{ uid: string; y: number }>;
  /** its designed drops (SectionTemplate.drop) as laid: each judged in view on the finished stage (checkAndRepair, dropSeen); a miss is
   *  swapped by name, never laid blind (ENG-DROP) */
  drops?: Array<{ uid: string; id: string; px: number; top: Platform; floor: Platform }>;
  /** pieces the world's settle could not keep on their ground (WorldKit.settle): the section each lies in, and where: swapped */
  unsettled?: Array<{ uid: string; x: number }>;
  /** V19's late rise as laid: each mustRise node, the height it had to end above (minus 20 px) and where it ended */
  rise?: Array<{ node: string; to: number; exitY: number }>;
  /** a rolled graph's blocks (NODES.md §8.7): each teach or test section's block pieces, as laid */
  blocks?: Array<{ uid: string; key: string; kind: 'double' | 'bounce'; landing: Platform }>;
  /** a rolled graph's nodes filled past their rule (no section of the dealt type left: by job only; none for the job: by phase) */
  loosened?: string[];
  plan: PlanSlot[];
  platforms: Platform[];
  /** the gaps of the route (inner and seams), for the arcs and the repair */
  gaps: Array<{ x0: number; x1: number; y: number; from?: Platform; to?: Platform; section?: string; water?: boolean; soft?: boolean; /** a river's water (place `river`): ridden, never jumped */ river?: string; /** a wheel's sweep (place `wheel`): ridden, never jumped */ wheel?: string }>;
  /** the reach each jump on the route asks, world px, by section (verdicts.ts judges them on 1-1) */
  asks?: Array<LocalAsk & { section: string }>;
  /** the zones the sections lay (a tide, darkness) */
  zones: Zone[];
  /** the gaps a fall into costs a heart, not a life (WorldManifest.heartFalls: World 8 Normal's swings and glides), no pit under them;
   *  `y`: a hollow's hurt line, its hurt floor's top (WorldManifest.hurtFloor) */
  heartFalls: Array<{ x0: number; x1: number; soft?: boolean; y?: number }>;
  spawn: { x: number; y: number; piece: Platform };
  exit: { x: number; y: number; piece: Platform };
  /** the lianas and climbing vines the sections hang */
  vines: Vine[];
  /** the shimmy ropes (place `rope`), and the roof roots (place `root`) */
  ropes: Rope[];
  /** the roof roots (place `root`; each also in `ropes`) and their glowworm patches, `t` along the root left to right: fillSockets lays
   *  each patch as a fixed light of the dark zone over it (gen2/dark.ts rootPatches) */
  roots?: Array<{ rope: Rope; patches: Array<{ t: number; r: number }> }>;
  /** the log rivers (place `river`): each one's water; its logs are among `platforms` (type 'drift') */
  rivers: RiverZone[];
  /** the petals that ride those logs (RiverRow.petals): each one's log and where on it; the fill lays them as riding pickups */
  riverPetals?: Array<{ log: Platform; dx: number; dy: number }>;
  /** the clocks the pads of its ponds read (place `pads`): the stage lists them with every other clock */
  padClocks?: ClockDef[];
  width: number;
  bottom: number;
  nextId: number;
  /** the sections the roll's theme favoured (undefined: it favoured them all) */
  theme?: string[];
  /** a tower (graph.flow up or down, R-165.170): its width, its floor (an ascent's ground; a way down's last floor, the shrine's), each
   *  storey join that climbs or comes down (the vine's x, the heights it joins, whether the storey turned back), and how many plain
   *  boughs the lay ran on to a wall for a section too wide to turn where he stood (a design wants none) */
  tower?: { flow: 'up' | 'down' | 'legs'; /** a stage of legs (R-165.196): each leg as laid */ legs?: LaidLeg[]; width: number; floorY: number; turns: Array<{ x: number; from: number; to: number; turned: boolean }>; runouts: number; sealed?: number[]; /** each sealed piece's own section's platform ids, and the lay's own wood (towerGateRoofs) */ gates?: Array<{ id: number; own: number[] }>; lay?: number[] };
}

export interface LayOptions {
  /** follow this plan (Easy follows Normal's) instead of choosing */
  plan?: PlanSlot[];
  /** slots of the plan chosen fresh (a swap, a section the length loop adds): their plan entry gives only the node */
  open?: ReadonlySet<number>;
  /** stretch (> 1) or shorten each node's seconds (the length repair) */
  aim?: number;
  /** slot -> sections not to use there (the swap repair) */
  bans?: ReadonlyMap<number, ReadonlySet<string>>;
  recent?: readonly string[];
  /** sub-block versions (versionKey) the world's earlier stages used */
  usedVersions?: readonly string[];
  /** slot -> the most its section's exit may lie under its entry (px, up is negative): a repair that needs the route higher from
   *  that slot on (V19b: the end above the bough window) asks the slot for a section that climbs at least this much */
  lift?: ReadonlyMap<number, number>;
  /** pace the climb (a roll after one the after-rules refused, R-165.120): on an up stage the lay keeps back the rise its later
   *  nodes must make (a climb, the late rise over the bough window), and its ground joins are steps down or walks before the late
   *  rise and never a step down after it. It changes only what the plan keeps (the section, the join's kind), so a plan laid again
   *  is the same stage. Unset, the lay is as it always was */
  pace?: boolean;
}

/** the start runway (nothing can hurt in the first seconds) and the shrine's bank */
const RUNWAY = 640;
const SPAWN_X = 140;
const SHRINE_BANK = 560;
/**
 * Flags (Matt's QA, 2026-10-28, through the lead): never more than `max` px of route between two flags, the start or the shrine; a
 * flag is put in a section that ends within `slack` of that, and needs a plain stretch `pad` px wide on a main piece
 */
export const FLAG_SPAN = { max: 4500, slack: 300, pad: 160 } as const;
/** a rolled stage's flags (the lead's 2:37 PM ruling, 11-06, Matt's "a checkpoint before the hard part, not everywhere"): a flag before
 *  each hard node (within `before` px ahead of its first section, and laid `clear` px or more ahead of it, so the first flag's "A flag!"
 *  lesson is done before the teach's own line: 1-1's double teach, the planner 11-06), none closer than `min` to the one before (`first` to the
 *  start), no span over `max` where nothing costs a life, `lethal` where something can (a water or void fall, a heart fall that is not
 *  soft), and the last within `last` of the exit. 1-1 costs no life anywhere, so it is about 9-12 a stage, as old 1-1 had */
export const ROLLED_FLAGS = { first: 700, min: 900, max: 4000, lethal: 2300, last: 2000, before: 2400, clear: 1500 } as const;
/** the jobs a flag stands before (the lead: teach, test, twist, combine, signature; a finale with them) */
export const HARD_JOBS: ReadonlySet<string> = new Set(['teach', 'test', 'twist', 'combine', 'signature', 'finale']);
/**
 * does no fall in this built stage cost a life (its brief's `softFalls`, GraphBrief: 1-1 on both settings, R-165.86)? The engine turns
 * its whole-stage soft fall on from this (engine.ts softOn), and the tests ask the same question the same way
 */
export const softFallStage = (st: object): boolean => !!(st as { gen2?: { softFalls?: boolean } }).gen2?.softFalls;

/** a checkpoint's footprint about its x (world px, R-165.156): its painted post and pennant at their drawn height (stageArt FLAG_H over
 *  the flag's frame: the post's foot `ax` in from its left, the pennant to its right) and Pokey's body where he respawns (x to x + 44,
 *  engine.ts respawnAtCheckpoint), 6 px clear each side */
export const FLAG_FOOT = (() => {
  const f = STAGE_ART_FRAMES.flagUnlit, k = FLAG_H / f.h;
  return { left: Math.ceil(f.ax * k) + 6, right: Math.ceil(Math.max((f.w - f.ax) * k, 44)) + 6 };
})();
/** a piece standing on `ground`'s top (its foot within 4 px of that top, or sunk into it), under a flag's footprint at x: a mushroom, a
 *  root, a stone, a stump. A flag there stands in it (and he respawns in it or bounces off it): R-165.156, Matt's "every piece has a
 *  purpose", a flag's purpose is a clear spot to start again */
export function standsOnFlag(platforms: readonly Platform[], ground: { y: number; id?: number }, x: number): Platform | undefined {
  return platforms.find((q) => q.id !== ground.id && q.y < ground.y && q.y + q.height >= ground.y - 4 && q.x < x + FLAG_FOOT.right && q.x + q.width > x - FLAG_FOOT.left);
}
/** the runs of [x0, x1] on `ground`'s top where a flag stands clear of every piece standing on it (standsOnFlag): its flag spots */
export function flagRuns(platforms: readonly Platform[], ground: Platform, x0: number, x1: number): Array<[number, number]> {
  let runs: Array<[number, number]> = x0 <= x1 ? [[x0, x1]] : [];
  for (const q of platforms) {
    if (q.id === ground.id || !(q.y < ground.y && q.y + q.height >= ground.y - 4)) continue;
    // (no flag x with its footprint over q: x in (q.x - right, q.x + q.width + left), kept 1 px off each end)
    const b0 = q.x - FLAG_FOOT.right, b1 = q.x + q.width + FLAG_FOOT.left;
    runs = runs.flatMap(([a, b]): Array<[number, number]> => (b <= b0 || a >= b1 ? [[a, b]] : [...(a <= b0 ? [[a, b0] as [number, number]] : []), ...(b >= b1 ? [[b1, b] as [number, number]] : [])]));
  }
  return runs;
}

/** a piece of earth, for `earthHoles`: EARTH.px deep or more (a bank, a stump, a pillar); a log or a bough is a platform over a hole, never
 *  its lip (the per-gap ruler's definition, t-ruler w1Pits.ts EARTH_DEEP, R-165.197/.200) */
export const EARTH = { px: 90, source: 'the per-gap ruler (t-ruler w1Pits.ts EARTH_DEEP), R-165.221' } as const;

/** soft pits laid end to end with only a perch between them (a creaky limb or a bough a liana throws him onto, no earth under it) share
 *  ONE floor, up to this far apart (ENG-16H, R-165.246: wider than any perch the lay sets between two lianas, 1-6's 150-210 px) */
export const PIT_JOIN = { px: 400, source: "ENG-16H 11-14: 1-6's creaky landing, two liana pits either side of a 150-170 px creaky limb" } as const;
/**
 * The floor that joins two soft pits' floors under the perch between them, or null when they are not to be joined (R-165.246, ENG-16H, the
 * lead's packet 11-14 rule 22: a shared fault fixed in the lay for every stage). Under a perch laid between two liana pits (1-6's creaky
 * landing and the gorge: a creaky limb with a pit either side) each pit's floor ended at its own gap's lip, so a column the perch's width,
 * with no earth at any depth, lay between two soft floors: a drop off the limb as it crumbled fell through it to the bottom (a death no fall
 * record named: the stage's falls list each gap, never the column between), and the back pit's stair stood against that air, so its stone
 * was drawn over nothing (INT-9's settle, R-165.226, refused it, and every 1-6 roll threw "the pool is spent"). Joined when the space
 * between is under PIT_JOIN wide, nothing of earth (EARTH.px or deeper) stands in it, and the two floors lie within a hop of each other
 * (`hop`); the join lies at the deeper floor's top, so the shallower one's end is a step he hops.
 */
export function pitFloorJoin(a: Pick<Platform, 'x' | 'y' | 'width'>, b: Pick<Platform, 'x' | 'y' | 'width'>, platforms: readonly Platform[], hop: number): { x: number; y: number; w: number } | null {
  const [l, r] = a.x <= b.x ? [a, b] : [b, a];
  const x0 = l.x + l.width, x1 = r.x;
  if (x1 - x0 < 2 || x1 - x0 > PIT_JOIN.px || Math.abs(l.y - r.y) > hop) return null;
  if (platforms.some((q) => q !== l && q !== r && q.type === 'solid' && !q.broken && q.height >= EARTH.px && q.x < x1 - 1 && q.x + q.width > x0 + 1)) return null;
  return { x: x0, y: Math.max(l.y, r.y), w: x1 - x0 };
}

/** the wall at a join of two soft pits' floors: its width (px, a post under the perch) */
export const PIT_WALL = { w: 24, source: "ENG-PETAL 11-14, R-165.265: a post under the creaky limb's near end, narrow so a limb that gives way drops him past it" } as const;
/**
 * The wall where two soft pits' floors are joined (R-165.265; ENG-PETAL 11-14, every stage): a miss must cost the way back, never open a
 * way forward. Joined (pitFloorJoin), a fall into the EARLIER pit walked along the floor under the perch to the later pit's stair and up
 * to its liana (1-6's creaky landing: a miss under the creaky limb took the next liana). The wall stands at the earlier floor's end, the
 * earlier pit's far lip, its face PIT.face more than a double jump over the floor (the pits' own face rule, backPit), its top never over
 * the lip: the earlier pit's only way up is its own stair, back to the take-off of the beat he missed; a fall off the perch over the join
 * lands in the later pit, whose stair leads back to that perch. `lip`: the earlier pit's fall record (its gap, ending at the join).
 * Null where the floor is too shallow under the lip for a face he cannot climb (its own face is climbable then too).
 */
export function pitJoinWall(join: { x: number; y: number; w: number }, lip: number | undefined): { x: number; y: number; w: number; h: number } | null {
  if (lip === undefined || join.w < PIT_WALL.w) return null;
  const top = Math.max(lip, join.y - (DOUBLE_RISE + PIT.face));
  // (the engine's hoist over a lip is 26 px: a face of no more than a double jump and that is climbed)
  if (join.y - top < DOUBLE_RISE + 26 + 4) return null;
  return { x: join.x, y: top, w: PIT_WALL.w, h: join.y - top };
}

/**
 * The fill under the hole beside a soft pit's floor on `side` (+1 its right, -1 its left), or null (R-165.246, ENG-16H, the same root as
 * pitFloorJoin): a floor ended at its own gap's lip, and past that lip a perch floated over a column with no earth up to the next bank
 * (1-6's FAR boughs in the snake on your vine and the gorge, 126-134 px: INT-9's per-gap ruler, w1Pits.ts, refused every roll on
 * drop.untyped and floor.unmarked, "an unmarked floorless gap"). The floor reaches to the next earth that side when it is under PIT_JOIN
 * away: another soft pit's floor within a hop of it (pitFloorJoin), or a bank, which is then deepened past the floor (`deepen`, as a bank
 * beside a pit always is).
 */
export function pitHoleFill(floor: Platform, side: 1 | -1, platforms: readonly Platform[], floors: ReadonlySet<Platform>, hop: number): { x: number; y: number; w: number; deepen?: Platform; floor?: Platform } | null {
  const edge = side > 0 ? floor.x + floor.width : floor.x;
  // (earth, less a pit's own stair: a step stands on its floor, its foot on the floor's top, and is no bank)
  const onFloor = (q: Platform) => [...floors].some((f) => Math.abs(q.y + q.height - f.y) <= 2 && q.x >= f.x - 2 && q.x + q.width <= f.x + f.width + 2);
  const earth = platforms.filter((q) => q !== floor && q.type === 'solid' && !q.broken && !q.lift && q.height >= EARTH.px && !onFloor(q));
  // (earth over the edge itself, reaching down past the floor's top: no hole)
  if (earth.some((q) => q.x < edge + 2 && q.x + q.width > edge - 2 && q.y + q.height > floor.y + 2)) return null;
  const next = earth.filter((q) => (side > 0 ? q.x >= edge - 2 : q.x + q.width <= edge + 2))
    .sort((a, b) => (side > 0 ? a.x - b.x : b.x + b.width - (a.x + a.width)))[0];
  if (!next) return null;
  if (floors.has(next)) { const j = pitFloorJoin(floor, next, platforms, hop); return j && { ...j, floor: next }; }
  const x0 = side > 0 ? edge : next.x + next.width, x1 = side > 0 ? next.x : edge;
  if (x1 - x0 < 2 || x1 - x0 > PIT_JOIN.px) return null;
  return { x: x0, y: floor.y, w: x1 - x0, deepen: next };
}

/**
 * ENG-FALL (the lead 12-11): no soft pit floor and no catch bough meets a piece's side in the band where he can neither walk up onto the
 * higher of the two nor meet it as a wall (levelCheck walkUnder); walking along the lower one he passed under the higher and fell (1-1's
 * finale: a seam's floor, too narrow for a stair, a hop under the far lip, lay level with the near lip's thin log, ~750-1100 px; a catch
 * bough cut at a chain's low log 1 px over it, or run out past its gap to a low log 24 px under it, ~690 px). Run on the FINISHED stage
 * (stageGenerator, after the gen2 path's finish), so every piece beside them is there: a part run out past its gap, or a seam's far lip,
 * belongs to a later section, and a world's finish stands its own pieces (World 8's fungusTrunks: a 24 px step's column, a wall) after
 * the lay; the lead's ruling A, 12-11. layStage marks what it may move (FALL_MARKS):
 * - a pit floor beside such a thin piece is LIFTED to a step he walks up onto it (STEP_WALK - 2 under its top), and only where it stays
 *   under every lip beside it (it still catches a fall); lowering it would only move it out of the band, and he would still walk off
 *   its end into the hole under the piece;
 * - a catch bough part that meets such a piece is laid level with it, if that is still a catch for its gap (under the lip it hangs a
 *   catchDrop under, and no more than 60 px past the catch: catchUnder's own reach).
 * Returns how many it moved. Pure but for the pieces it moves.
 */
export function fallJoints(platforms: Platform[]): number {
  let moved = 0;
  /** q's side at `low`'s end (+1 its right end, -1 its left) */
  const at = (low: Platform, q: Platform, end: 1 | -1) => q !== low && q.type === 'solid' && !q.broken && (end > 0 ? Math.abs(q.x - (low.x + low.width)) <= SLOT.joint : Math.abs(q.x + q.width - low.x) <= SLOT.joint);
  /** walking along `low` out of its `end`, something else there holds him (levelCheck walkUnderSlotsAll's held cases): a piece whose top
   *  he walks up onto or across (STEP_WALK over his feet at most, a floor carrying on), or a wall at his height (WALL_H or more) */
  const held = (low: Platform, end: 1 | -1, but: Platform) => platforms.some((r) => r !== but && at(low, r, end)
    && ((low.y - r.y <= STEP_WALK && r.y - low.y <= SLOT.level) || (r.height >= WALL_H && r.y < low.y && r.y + r.height > low.y)));
  /** the end of `low` a thin piece meets in the band, nothing holding him there */
  const fault = (low: Platform, q: Platform) => ([1, -1] as const).some((end) => at(low, q, end) && walkUnder(q, low.y) && !held(low, end, q));
  for (const f of platforms) {
    if (!FALL_MARKS.floors.has(f)) continue;
    const thin = platforms.filter((q) => fault(f, q));
    if (!thin.length) continue;
    const lifted = Math.min(...thin.map((q) => q.y)) + STEP_WALK - 2;
    const side = platforms.filter((q) => q !== f && q.type === 'solid' && !q.broken && q.y < f.y && (at(f, q, 1) || at(f, q, -1)));
    if (side.every((q) => lifted > q.y)) { f.y = lifted; moved++; }
  }
  for (const c of platforms) {
    const drop = FALL_MARKS.catches.get(c);
    if (drop === undefined) continue;
    const lip = c.y - drop;
    const q = platforms.find((q) => q.y > lip && q.y <= c.y + 60 && (fault(q, c) || fault(c, q)));
    if (q) { c.y = q.y; moved++; }
  }
  return moved;
}
/** the soft pits' floors and the catch boughs (with their catchDrop) layStage laid, for fallJoints on the finished stage; weak, so nothing
 *  is written onto the stage (no lock part changes from the marking) and a stage dropped is forgotten */
export const FALL_MARKS = { floors: new WeakSet<Platform>(), catches: new WeakMap<Platform, number>() };

/**
 * The soft pits' floors once the stage is laid, each reaching the next earth beside it (R-165.246, ENG-16H: no floor ends at a hole under a
 * perch, pitHoleFill), as ONE piece (INT-10b 11-15, every stage): a fill laid as its own piece left a floor END inside a continuous floor,
 * and a pit's stair stood on its own floor flush against that end (1-6's creaky landing and gorge, every Normal roll: the later pit's way
 * back to the limb, a stone face 0 px over the join's floor, gen2Pits.test's slot under a bank). So no floor end is left inside a run,
 * and a stair always starts inside its floor:
 * - a floor reaching a BANK is that floor, lengthened to the bank (which is deepened past it, as a bank beside a pit always is);
 * - two floors at one height a perch apart (pitFloorJoin) are one floor: the earlier one takes in the join and the later one, which leaves
 *   the stage (`gone`: the caller takes it out of its section's seam);
 * - two floors a step apart: the deeper one reaches under the perch to the shallower one's end, and the shallower one, a bank beside it
 *   now, reaches down to the deeper one's foot (INT-9's rule for every bank beside a floor).
 * Each join's wall (pitJoinWall, R-165.265) stands where it always stood, at the earlier floor's old end; `walls` carries each with the x
 * its section is found by (`mid`, the join's middle). `lipAt(x)`: the fall record's lip of the gap ending at x.
 */
export function joinPitFloors(platforms: Platform[], pitFloors: readonly Platform[], lipAt: (x: number) => number | undefined, hop: number, bankH: number): { gone: Platform[]; walls: Array<{ x: number; y: number; w: number; h: number; mid: number }> } {
  const floors = new Set(pitFloors);
  const gone: Platform[] = [];
  const walls: Array<{ x: number; y: number; w: number; h: number; mid: number }> = [];
  // (left to right, each floor's far side, then its near side. A floor taken into the one before it lies inside that floor, so its own
  // edges are covered: it finds no hole and lays nothing; a chain of joins closes from each later floor's near side)
  for (const fp of [...pitFloors].sort((a, b) => a.x - b.x)) {
    for (const side of [1, -1] as const) {
      const j = pitHoleFill(fp, side, platforms, floors, hop);
      if (!j) continue;
      if (j.deepen) {
        if (side > 0) fp.width = R(j.x + j.w - fp.x);
        else { fp.width = R(fp.x + fp.width - j.x); fp.x = R(j.x); }
        j.deepen.height = Math.max(j.deepen.height, j.y + bankH - j.deepen.y);
        continue;
      }
      const other = j.floor!;
      const [l, r] = side > 0 ? [fp, other] : [other, fp];
      const wall = pitJoinWall(j, lipAt(j.x));
      if (wall) walls.push({ ...wall, mid: j.x + j.w / 2 });
      if (Math.abs(l.y - r.y) < 1) {
        l.width = R(r.x + r.width - l.x);
        floors.delete(r);
        platforms.splice(platforms.indexOf(r), 1);
        gone.push(r);
        continue;
      }
      const [deep, shallow] = l.y > r.y ? [l, r] : [r, l];
      if (deep === l) l.width = R(r.x - l.x);
      else { r.width = R(r.x + r.width - (l.x + l.width)); r.x = R(l.x + l.width); }
      shallow.height = Math.max(shallow.height, deep.y + bankH - shallow.y);
    }
  }
  return { gone, walls };
}

/**
 * The holes in a stage's earth (R-165.221): each x span between two banks with no earth under it at any depth, lip to lip. Pieces standing
 * over a hole (logs, catch boughs) do not fill it: he can walk off their ends into it.
 */
export function earthHoles(platforms: readonly Platform[]): Array<{ x0: number; x1: number }> {
  const earth = platforms.filter((q) => q.type === 'solid' && !q.broken && !q.lift && q.height >= EARTH.px).map((q) => [q.x, q.x + q.width] as const).sort((a, b) => a[0] - b[0]);
  const out: Array<{ x0: number; x1: number }> = [];
  let end = earth.length ? earth[0][1] : 0;
  for (const [a, b] of earth.slice(1)) {
    if (a > end + 2) out.push({ x0: R(end), x1: R(a) });
    end = Math.max(end, b);
  }
  return out;
}

/**
 * A stage whose brief says no fall costs a life (`softFalls`, 1-1): every hole in its earth (a goal ledge's too, where no laid gap is) is
 * ONE soft zone lip to lip, and ONE soft fall record spans it (R-165.221; t-ruler's REPORT, seed 769: under 1-1's last climb, off a catch bough's
 * end or a lower log's, he dropped into a hole no zone or Drop named, though the engine already set him back there, engine.ts softOn).
 * Play is unchanged: on such a stage every fall already sets him back (softFallStage), and a soft zone does the same (engine heartFall).
 * The record's y is the lowest top over the hole, so nothing under it reads as a floor (dropsOf): it ends in the set-back, not a log.
 */
function softHoles(platforms: readonly Platform[]): Array<{ x0: number; x1: number; y: number }> {
  return earthHoles(platforms).map((h) => {
    const over = platforms.filter((q) => q.type === 'solid' && q.x < h.x1 && q.x + q.width > h.x0);
    return { ...h, y: R(Math.max(...over.map((q) => q.y), ...platforms.filter((q) => q.type === 'solid' && (Math.abs(q.x + q.width - h.x0) < 3 || Math.abs(q.x - h.x1) < 3)).map((q) => q.y))) };
  });
}

type FlagStage = { spawnX: number; exitTotemX: number; checkpoints?: Array<{ x: number; y?: number }>; heartFalls?: Array<{ x0: number; x1: number; soft?: boolean }>; platforms?: readonly Platform[] };
/** where a fall costs a life on a stage: its water and void falls (gen2.falls) and its heart falls that are not soft */
export function lethalSpans(st: FlagStage, falls: ReadonlyArray<{ x0: number; x1: number; kind: string }> = []): Array<[number, number]> {
  return [...falls.filter((f) => f.kind !== 'soft').map((f) => [f.x0, f.x1] as [number, number]), ...(st.heartFalls ?? []).filter((z) => !z.soft).map((z) => [z.x0, z.x1] as [number, number])];
}
/** a rolled stage's flags against ROLLED_FLAGS, each miss by name (empty: kept): the verdict, the same the tests read */
export function rolledFlagBreaches(st: FlagStage, hard: ReadonlyArray<{ id: string; x0: number }> = [], lethal: ReadonlyArray<[number, number]> = []): string[] {
  const xs = (st.checkpoints ?? []).map((c) => c.x).sort((a, b) => a - b);
  if (!xs.length) return ['flags: none'];
  const out: string[] = [];
  const cap = (a: number, b: number) => (lethal.some(([l0, l1]) => l1 > a && l0 < b) ? ROLLED_FLAGS.lethal : ROLLED_FLAGS.max);
  if (xs[0] - st.spawnX < ROLLED_FLAGS.first) out.push(`flags: the first ${R(xs[0] - st.spawnX)} px from the start (at least ${ROLLED_FLAGS.first})`);
  if (xs[0] - st.spawnX > cap(st.spawnX, xs[0])) out.push(`flags: the first at x ${R(xs[0])} (no span over ${cap(st.spawnX, xs[0])})`);
  for (let k = 1; k < xs.length; k++) {
    const g = xs[k] - xs[k - 1], c = cap(xs[k - 1], xs[k]);
    if (g < ROLLED_FLAGS.min || g > c) out.push(`flags: ${R(g)} px apart at x ${R(xs[k - 1])} (${ROLLED_FLAGS.min}-${c}${c === ROLLED_FLAGS.lethal ? ', a life can be lost in it' : ''})`);
  }
  for (const h of hard) if (h.x0 - st.spawnX >= ROLLED_FLAGS.first + ROLLED_FLAGS.clear && !xs.some((x) => x <= h.x0 + 150 && x >= h.x0 - ROLLED_FLAGS.before)) out.push(`flags: none before the hard node ${h.id} at x ${R(h.x0)} (within ${ROLLED_FLAGS.before} px)`);
  if (st.exitTotemX - xs[xs.length - 1] > ROLLED_FLAGS.last) out.push(`flags: the last ${R(st.exitTotemX - xs[xs.length - 1])} px from the exit (within ${ROLLED_FLAGS.last})`);
  // (R-165.156: a flag never stands in a piece standing on its ground, a mushroom, a root, a stone)
  if (st.platforms) for (const c of st.checkpoints ?? []) {
    if (c.y === undefined) continue;
    const ground = st.platforms.find((p) => p.y === c.y && p.x <= c.x && p.x + p.width >= c.x);
    const q = ground && standsOnFlag(st.platforms, ground, c.x);
    if (q) out.push(`flags: the flag at x ${R(c.x)} stands in a ${q.type}${q.style ? ` ${q.style}` : ''} piece at x ${R(q.x)}-${R(q.x + q.width)} on its ground`);
  }
  return out;
}
/** the plain-walk seconds at the start before any animal may stand (§2 "Opening seconds": 3-5 s) */
const OPEN_SECONDS = 5;

/**
 * Each roll's theme (C1, as a world grows): with ~30 sections and ~25 slots a stage drew most of the pool every roll, so rolls looked
 * alike (World 5's 5-7: 0.38 diversity on 20 rolls). Once a world holds `from` sections, each roll favours a share of them (rolled
 * from `share`, a third to a half): a section is in the roll's theme when its own number for the roll (rngFor(seed, 47, its id)) is
 * under the share, so adding a section to the world leaves every other section's membership alone. A node's bag holds the theme's
 * candidates for it, topped up with the nearest others (lowest numbers first) to one more than the cooldown's length, so the cooldown
 * always has one it allows; a node whose themed candidates all leave the corridor falls back on every candidate. Every section is in
 * some rolls' themes, so every one is reachable across rolls.
 */
export const THEME = { from: 12, share: [1 / 3, 1 / 2] } as const;
/** a string's FNV-1a hash (a section id's salt for its theme stream) */
const hashOf = (s: string): number => {
  let a = 2166136261;
  for (let i = 0; i < s.length; i++) a = Math.imul(a ^ s.charCodeAt(i), 16777619) >>> 0;
  return a | 0;
};

/** the seconds a section costs the typical first-timer (the time model's walk, its animals, its own extra) */
function sectionSeconds(L: LocalLayout, tpl: SectionTemplate, budget: StageBudget): number {
  const foes = L.sockets.filter((s) => s.role === 'enemy').reduce((s, k) => s + (k.chance ?? 1), 0) * budget.enemyShare;
  return L.width / budget.walkSpeed + foes * MODEL_TYPICAL.fightGround + (tpl.extraSeconds ?? 0);
}

/**
 * Pass 3. Each node is filled with sections until its share of the seconds is met. A candidate must fit the node's phase, the
 * stage's archetype and moves, not use a mechanic before it is taught, keep its cap, and keep the route inside the corridor; the
 * bag (ShuffleBag) and the cooldown (CooldownQueue) decide among the rest, weighted toward the node's tension (scaled into the band)
 * and its wanted tags, and toward sections that drift back when the route nears the corridor's edge; in a world of THEME.from sections
 * or more each node's bag holds the roll's theme (THEME). Each slot rolls from its own
 * stream, so a swap at one slot leaves the others' geometry as it was.
 */
export function layStage(budget: StageBudget, graph: MissionGraph, kit: WorldKit, seed: number, opt: LayOptions = {}): Laid {
  const M = kit.manifest;
  const byId = new Map(M.sections.map((t) => [t.id, t]));
  const pickRng = rngFor(seed, 3);
  const platforms: Platform[] = [];
  let pid = 1;
  let baseline = M.corridor.bottom + M.ground.bankH;
  // (a tower, R-165.170, tower.ts: the graph is laid up or down, a storey over or under the last. `flow` right: none of it is read)
  // (LEGS, R-165.196, legs.ts: a node carries its travel, and a run of nodes with one travel is a leg. A graph of one right leg is a
  // run and one of a single up or down leg a tower: `routed` is false and nothing below reads a leg. Otherwise each leg is laid in
  // turn by the lay its travel calls for: `flow` and `tower` are those of the leg he is on, `frame` its column (a tower of one leg:
  // 0 to its width), `floorAt` that column's floor, and `gy` / `ctop` / `cbot` / `baseline` the run lay's ground and corridor at the
  // leg's own height (a run: the manifest's own numbers, never moved))
  const legs = legsOf(graph.nodes, graph.flow);
  const routed = mixed(legs);
  let flow: 'right' | 'up' | 'down' = !routed ? graph.flow : upOrDown(legs[0].travel) ? legs[0].travel : 'right';
  let tower = vertical(flow);
  const TW = tower || routed ? Math.max(M.tower?.width ?? TOWER.width, RUNWAY + 2 * TOWER.wall) : 0;
  let frame: Frame = { x0: 0, x1: TW };
  let floorAt = M.ground.y;
  let gy = M.ground.y, ctop = M.corridor.top, cbot = M.corridor.bottom;
  /** the designed drops laid (SectionTemplate.drop): each judged in view once the stage is laid (dropSeen) */
  const drops: Array<{ uid: string; id: string; px: number; top: Platform; floor: Platform }> = [];
  // (a bank aloft in a tower is a slab, never a column down through the storeys under it; on an ascent's floor it is ground as ever)
  const slab = (y: number) => tower && !(flow === 'up' && y >= floorAt - 1);
  const tagged = !!M.graphs?.briefs?.[budget.id]?.tags;
  // (which storey each piece is of: how many turns were laid before it; tower.ts towerCatches reads it so no catch climbs a storey)
  const storeyOf = new Map<number, number>();
  let storeyNow = 0;
  // (the sealed pieces, SectionPiece.sealed: the lay adds nothing level with one or within a hop of it, and never walks on from one)
  const sealedIds = new Set<number>();
  /** each sealed piece's own section (its band runs its full width: tower.ts gateBand) */
  const gateSec = new Map<number, { pieces: Array<{ platform: Platform }> }>();
  const mk = (x: number, y: number, w: number, shape: LocalPiece['shape'], h: number, style?: Platform['style'], crumble = false): Platform => {
    const p: Platform = crumble
      ? { id: pid++, x: R(x), y: R(y), width: CRUMBLE_TILE_W, height: CRUMBLE_H, type: 'fragile', crumbleAfter: crumbleTime(budget.stage), style: 'ruin' }
      : {
          id: pid++,
          x: R(x),
          y: R(y),
          width: R(w),
          height: shape === 'bank' ? (slab(y) ? M.ground.bankH : Math.max(M.ground.bankH, R(baseline - y))) : shape === 'branch' ? 24 : shape === 'stone' ? 22 : shape === 'hollow' ? hollowLogSize('moss', R(w)).height : R(h),
          type: shape === 'bouncy' ? 'bouncy' : 'solid',
          style: style ?? (shape === 'bank' ? M.ground.style : shape === 'branch' ? 'branch' : shape === 'hollow' ? 'log' : 'moss_stone'),
          ...(shape === 'hollow' ? { hollow: 'moss' as const } : {}),
        };
    platforms.push(p);
    if (tower) storeyOf.set(p.id, storeyNow);
    return p;
  };
  const gaps: Laid['gaps'] = [];
  const asks: NonNullable<Laid['asks']> = [];
  const vines: Vine[] = [];
  const ropes: Rope[] = [];
  const roots: NonNullable<Laid['roots']> = [];
  const rivers: RiverZone[] = [];
  const riverPetals: NonNullable<Laid['riverPetals']> = [];
  const padClocks: ClockDef[] = [];
  const zones: Zone[] = [];
  const heartFalls: Laid['heartFalls'] = [];
  // (a stage that teaches the hurt floor's lesson lays no hollow by brief before the lesson's showing piece ends: `hazard.untaught` by
  // construction. The x past which the brief's hollows may lie: nowhere until the teach is laid)
  let hurtFrom = M.graphs?.briefs?.[budget.id]?.teaches?.includes(M.hurtFloor?.lesson ?? '') ? Infinity : -Infinity;
  // (World 1's floor families, M.floorRoll: the roll's hop family, drawn from its own stream (no other world draws it), sets how deep
  // this slot's soft pits lie; every other world's pits are M.pitDepth as before)
  const FR = M.floorRoll;
  let fam = 0;
  if (FR) {
    const fr = rngFor(seed, 53);
    let w = fr() * FR.hop.reduce((a, f) => a + f.weight, 0), pick = FR.hop[0];
    for (const f of FR.hop) { if (w < f.weight) { pick = f; break; } w -= f.weight; }
    fam = pick.range[0] + fr() * (pick.range[1] - pick.range[0]);
  }
  let depthNow = M.pitDepth;
  // (World 1's per-roll tempo, M.rollRanges: the roll's median gap share and rise band, from its own stream)
  const RR = M.rollRanges;
  let tempo: LayLocalOptions['tempo'];
  if (RR) {
    const tr = rngFor(seed, 61);
    const g = RR.gap, u = tr(), c = (g.mode - g.min) / (g.max - g.min);
    const med = u < c ? g.min + Math.sqrt(u * (g.max - g.min) * (g.mode - g.min)) : g.max - Math.sqrt((1 - u) * (g.max - g.min) * (g.max - g.mode));
    const band = tr() < RR.rise.hillyShare ? RR.rise.hilly : RR.rise.home;
    const rise = band[0] + tr() * (band[1] - band[0]);
    tempo = { gap: med / g.centre, gapMax: g.p90, rise: rise / RR.rise.centre };
  }
  // (a catch bough under a ledge gap, World 1's canopy: never in water, never where a pit already lies under it)
  // (its look cycles through floorRoll.catchStyles in the order laid (World 1: log, branch, the designer's Round 11: the branch share of
  // thin landings at most 30%); absent, every catch is a branch)
  let catches = 0;
  const catchUnder = (x0: number, x1: number, lowerLip: number) => {
    if (!FR?.catchDrop || x1 - x0 < 20) return;
    // (and only where no piece of the stage already catches: a piece under the gap, its top past the lower lip by no more than a catch's
    // drop and 60 px, keeps its part; the bough goes under the rest, each part wider than his body. A bough over such a piece covered it:
    // a chain's petal low log out past its start log, R-165.124, lay under a bough that took the walk off the start log first)
    const styles = FR.catchStyles?.length ? FR.catchStyles : (['branch'] as const);
    const reach = lowerLip + FR.catchDrop + 60;
    const own = platforms.filter((q) => q.type !== 'bouncy' && q.x < x1 && q.x + q.width > x0 && q.y > lowerLip && q.y <= reach).sort((a, b) => a.x - b.x);
    const parts: Array<[number, number]> = [];
    let at = x0 - 30;
    for (const q of own) { if (q.x > at) parts.push([at, q.x]); at = Math.max(at, q.x + q.width); }
    if (x1 + 50 > at) parts.push([at, x1 + 50]);
    for (const [a, b] of own.length ? parts.filter(([a, b]) => b - a >= 32) : parts) {
      const c = mk(a, lowerLip + FR.catchDrop, b - a, 'branch', 24, styles[catches++ % styles.length]);
      (c as Platform & { catch?: boolean }).catch = true;
      FALL_MARKS.catches.set(c, FR.catchDrop);
    }
  };
  // (the soft pits' floors, for the fill under a perch beside them once the stage is laid: pitHoleFill)
  const pitFloors: Platform[] = [];
  const floorPit = (fp: Platform, _hop: number) => {
    pitFloors.push(fp);
    FALL_MARKS.floors.add(fp);
  };
  const pitUnder = (x0: number, x1: number, lipY: number, farY: number, back = false, soft = false, shallow = false) => {
    if ((budget.pit !== 'soft' && !soft) || x1 - x0 < 20) return;
    const hop = riseCap(false, 1, budget) * PIT.hop;
    // (the banks either side of the pit reach down past its floor: a glide's back pit climbs in steps and on low ground its floor lay under
    // the banks' foot, so a jump off the floor passed under a bank's edge and fell through, 9-5's first-timer bot; World 9's fix,
    // w9-pieces 621554b8, the lead 2026-10-31: every world, a bug in shared code is fixed for all; gen2Pits.test.ts scans every shipped stage)
    const deepen = (floor: number) => {
      // (every world fills a bank beside the pit down past its floor, as World 9 always did (its lava is drawn under it). Until INT-9 only
      // a bank whose foot left a hole he fits through (48 px, his height) was filled, so the shipped stages built as curated (five 8-6
      // Normal rolls: dark glide floors 51-85 px under a bank's foot); a smaller slot (0-48 px) was left, and a stair stone laid flush
      // against that bank read as drawn past its ground's lip (w1CutArt.ts groundRun's wall wants the bank 3+ px past the floor), so the
      // settle (R-165.226) swapped the section away: 1-7's liana pits, the pool spent on 5 of 8 rolls. A thin perch or branch beside the
      // pit is never stretched into a column)
      // (a hollow log is a painted piece at its art's own height, never a bank: floorRoll.test, INT-9's first full run)
      for (const q of platforms) if (!wallIds.has(q.id) && !q.hollow && (Math.abs(q.x + q.width - x0) < 3 || Math.abs(q.x - x1) < 3) && q.y < floor && q.height >= 40) q.height = Math.max(q.height, floor + M.ground.bankH - q.y);
    };
    if (back) {
      const out = backPit(x0, x1, lipY, farY, depthNow, hop);
      deepen(out.floor);
      floorPit(mk(x0, out.floor, x1 - x0, 'block', M.ground.bankH, 'moss_stone'), hop);
      for (const s of out.steps) mk(s.x, s.top, s.w, 'block', out.floor - s.top, 'moss_stone');
      return;
    }
    const out = pitSteps(x0, x1, lipY, farY, shallow ? Math.min(hop, PIT.wade) : depthNow, hop);
    deepen(out.floor);
    floorPit(mk(x0, out.floor, x1 - x0, 'block', M.ground.bankH, 'moss_stone'), hop);
    for (const s of out.steps) mk(s.x, s.top, s.w, 'block', out.floor - s.top, 'moss_stone');
  };

  // the runway
  const runway = mk(0, M.ground.y, RUNWAY, 'bank', 0);
  let cur = { x: RUNWAY, y: M.ground.y, kind: 'ground' as PortKind, piece: runway };
  // (a tower's lay, R-165.170. `dir`: the way the storey he is on runs. A section, or the summit's ledge, is JOINED to where the last
  // ended: a walk on while it fits before the wall and clears what lies under (over) it; otherwise a storey over (under), a climbing
  // vine between the two, turned back the other way when the wall is too near. tower.ts has the numbers)
  let dir: 1 | -1 = 1;
  const turns: Array<{ x: number; from: number; to: number; turned: boolean; vine: Vine }> = [];
  let runouts = 0;
  // (a turn's foot kept clear of blocks, going up: its vine stands on the ledge he leaves, and anything standing on that ledge (a
  // boulder, a stump, a step) nearer its x than TOWER.foot takes the spot he climbs from: 2-6's rest boulder stood 36 px from a turn's
  // vine and the bots stood on it under the climb, BUILD-26b. A turned storey's vine stands TOWER.vineIn in from the ledge's end, where
  // a brick's end boulder is, and the storey's room fixes the vine; so the BLOCK slides along its ledge, the least way, until it is
  // TOWER.foot clear of the foot (CLIMB_CLEAR more: clearClimbs may move the vine that far after) and of every other climb standing on
  // or arriving at that ledge, wholly on the ledge, never onto another block. The lay runs before the sockets, so nothing placed by it
  // has moved; the level check judges the stage as built. No such spot: the roll fails by name)
  const clearFoot = (x: number, what: string): void => {
    const y = cur.y;
    const at = platforms.filter((q) => q.type !== 'fragile' && Math.abs(q.y - y) <= 1);
    // (the ledge: the run of wood at his height under x, pieces end to end counted as one)
    let s0 = x, s1 = x;
    for (let grew = true; grew; ) {
      grew = false;
      for (const q of at) if (q.x <= s1 + 1 && q.x + q.width >= s0 - 1 && (q.x < s0 || q.x + q.width > s1)) { s0 = Math.min(s0, q.x); s1 = Math.max(s1, q.x + q.width); grew = true; }
    }
    const need = TOWER.foot + CLIMB_CLEAR;
    const gap = (v: number, x0: number, w: number) => Math.max(x0 - v, v - (x0 + w), 0);
    const blocks = platforms.filter((q) => q.y < y - 2 && Math.abs(q.y + q.height - y) <= 2 && q.x < s1 && q.x + q.width > s0);
    // (the other climbs on this ledge: a vine standing on it, or one whose top he steps off onto it)
    const feet = [x, ...vines.filter((v) => v.vineType === 'tree_climb' && v.x >= s0 && v.x <= s1 && (Math.abs(v.bottomY - y) <= 2 || Math.abs(v.topY - y) <= 30)).map((v) => v.x)];
    for (const q of blocks) {
      if (gap(x, q.x, q.width) >= need) continue;
      // (a block something else stands on stays: moving it would move that too)
      if (platforms.some((o) => o !== q && Math.abs(o.y + o.height - q.y) <= 2 && o.x < q.x + q.width && o.x + o.width > q.x)) throw new Error(`gen2 ${budget.id}: ${what}'s turn at x ${R(x)} (y ${R(y)}) stands ${R(gap(x, q.x, q.width))} px from a block at x ${q.x}-${q.x + q.width} that carries another piece`);
      const fits = (x0: number) => x0 >= s0 && x0 + q.width <= s1 && feet.every((v) => gap(v, x0, q.width) >= need) && blocks.every((o) => o === q || o.x >= x0 + q.width || o.x + o.width <= x0);
      const spots = [...feet.map((v) => v - need - q.width), ...feet.map((v) => v + need), s0, s1 - q.width].map(R).filter(fits).sort((a, b) => Math.abs(a - q.x) - Math.abs(b - q.x));
      if (!spots.length) throw new Error(`gen2 ${budget.id}: ${what}'s turn at x ${R(x)} (y ${R(y)}) stands by a block on its ledge (x ${R(s0)}-${R(s1)}), and no spot on that ledge is ${need} px clear of its climbs`);
      q.x = spots[0];
    }
  };
  const towerJoin = (ext: { x0: number; x1: number; low: number; high: number; hang?: number }, opts: { keepFloor?: boolean; toFloor?: boolean; /** the way the storey must run (a column's ledge out, toward the wall he leaves by) */ way?: 1 | -1; seam: Platform[]; what: string }): { ox: number; oy: number; way: 1 | -1; climbed: number } => {
    const usable = TW - 2 * TOWER.wall;
    const ahead = ext.x1, behind = -ext.x0;
    if (ahead + behind > usable) throw new Error(`gen2 ${budget.id}: ${opts.what} is ${R(ahead + behind)} px wide, wider than the tower's storeys (${usable})`);
    const roomIn = (d: 1 | -1, x: number) => (d > 0 ? frame.x1 - TOWER.wall - x : x - frame.x0 - TOWER.wall);
    // (the height its entry may have over [a, b], and whether a walk on at his own height keeps that)
    const limitAt = (a: number, b: number) => (opts.toFloor ? storeyLimit('down', frame.x0, frame.x1, ext.low, ext.high, platforms, vines) : storeyLimit(flow as 'up' | 'down', a, b, ext.low, ext.high, platforms, vines));
    const clears = (y: number, lim: number) => (flow === 'up' ? y <= lim : y >= lim);
    const onFloor = flow === 'up' && cur.y >= floorAt - 1;
    // (a sealed piece is left only by the vine that stands on it: the next section is a storey up, with no bough run on beside it)
    const sealedExit = sealedIds.has(cur.piece.id);
    const walkOn = () => {
      if (sealedExit || opts.toFloor || (opts.way !== undefined && opts.way !== dir) || (onFloor && !opts.keepFloor) || roomIn(dir, cur.x) < ahead || roomIn(-dir as 1 | -1, cur.x) < behind) return false;
      return onFloor || clears(cur.y, limitAt(Math.min(cur.x + dir * ext.x0, cur.x + dir * ext.x1), Math.max(cur.x + dir * ext.x0, cur.x + dir * ext.x1)));
    };
    if (walkOn()) return { ox: cur.x, oy: cur.y, way: dir, climbed: 0 };
    // a storey over (under): on the same way while it fits, else back the other way; if neither fits from here, a plain bough runs
    // on to the wall first, where the whole width is behind him
    let way: 1 | -1 = opts.way ?? (roomIn(dir, cur.x) >= ahead + 2 ? dir : (-dir as 1 | -1));
    // (a turn's near end: going up, back over the ledge he leaves, the vine standing on it; going down, out past its tip, under the
    // vine that hangs there, never nearer the tower's side than a bridge is laid)
    const tipOf = (w: 1 | -1) => (w === dir ? cur.x : flow === 'up' ? cur.x - dir * TOWER.vineIn : Math.max(frame.x0 + 24, Math.min(frame.x1 - 24, cur.x + dir * (CLIMB_CLEAR + 20))));
    // (from a sealed piece no bough runs on: where the section fits neither on from its tip nor back over it, its storey starts
    // further back ALONG the sealed piece, the vine standing on the piece there; where even that is too narrow the roll fails by name)
    let sealedOx: number | undefined;
    if (way !== dir && roomIn(way, tipOf(way)) < ahead && sealedExit) {
      const g = cur.piece;
      const backEnd = dir > 0 ? g.x + TOWER.vineIn : g.x + g.width - TOWER.vineIn;
      if (flow !== 'up' || roomIn(dir, backEnd) < ahead + 2) throw new Error(`gen2 ${budget.id}: ${opts.what} (${R(ahead)} px) fits no turn from the sealed piece at x ${R(g.x)}-${R(g.x + g.width)} (room ${R(roomIn(dir, backEnd))} px on, ${R(roomIn(way, tipOf(way)))} px back) and no bough may run on from it`);
      way = dir;
      sealedOx = dir > 0 ? Math.max(backEnd, frame.x1 - TOWER.wall - ahead - 2) : Math.min(backEnd, frame.x0 + TOWER.wall + ahead + 2);
    } else if (opts.way === undefined && way !== dir && roomIn(way, tipOf(way)) < ahead) {
      const run = roomIn(dir, cur.x);
      if (run > 1) {
        const x = dir > 0 ? cur.x : cur.x - run;
        const p = mk(x, cur.y, run, 'branch', 0);
        opts.seam.push(p);
        cur = { x: cur.x + dir * run, y: cur.y, kind: 'ledge', piece: p };
        runouts++;
      }
      // (run out to the wall and still too long for the storey turned back from it, whose near end stands a vine's step in from the
      // wall (tipOf): laid on the old way it would run through the wall (ENG-26c: 2-6's Easy millrace, 1126 px against 1096 of room,
      // then failed the level check as wood out of reach). The roll fails by name instead)
      if (roomIn(way, tipOf(way)) < ahead) throw new Error(`gen2 ${budget.id}: ${opts.what} runs ${R(ahead)} px on from its entry, and the storey turned at the wall holds ${R(roomIn(way, tipOf(way)))} px`);
    }
    const ox = sealedOx ?? tipOf(way);
    if (flow === 'up') clearFoot(ox, opts.what);
    const a = Math.min(ox + way * ext.x0, ox + way * ext.x1), b = Math.max(ox + way * ext.x0, ox + way * ext.x1);
    const lim = limitAt(a, b);
    // (going up, its gaps' catch boughs hang under its entry: they too lie a turn over the ledge he leaves, so none is a rung up to it)
    const oy = R(flow === 'up' ? Math.min(cur.y - TOWER.turn - (ext.hang ?? 0), lim) : Math.max(cur.y + TOWER.turn, lim));
    // the vine between the two: going up it stands on the ledge he leaves, its top at the new storey's near end; going down it hangs
    // just past the tip of the ledge he leaves, down to the new storey (clearClimbs moves each off its ledge's face)
    const v: Vine = { id: vines.length + 1, x: R(flow === 'up' ? ox : cur.x), topY: Math.min(oy, R(cur.y)), bottomY: Math.max(oy, R(cur.y)), swaySpeed: 1.1, swayPhase: (ox * 0.013) % 6.28, vineType: 'tree_climb' };
    vines.push(v);
    turns.push({ x: v.x, from: R(cur.y), to: oy, turned: way !== dir, vine: v });
    storeyNow = turns.length;
    return { ox, oy, way, climbed: Math.abs(oy - cur.y) };
  };
  const sections: PlacedSection[] = [];
  const plan: PlanSlot[] = [];
  const coolN = Math.max(1, Math.min(4, Math.floor(M.sections.length / 2)));
  const cool = new CooldownQueue<string>(coolN);
  // (the roll's theme: THEME)
  const themeShare = Math.min(1, roll(rngFor(seed, 43), M.themeShare ?? (M.sections.length >= THEME.from ? THEME.share : 1)));
  const near = new Map(M.sections.map((t) => [t.id, rngFor(seed, 47, hashOf(t.id))()]));
  const themed = (cands: SectionTemplate[]): SectionTemplate[] => {
    if (themeShare >= 1) return cands;
    const keep = new Set([...cands].sort((a, b) => near.get(a.id)! - near.get(b.id)!).filter((t, i) => near.get(t.id)! < themeShare || i <= coolN));
    return cands.filter((t) => keep.has(t));
  };
  for (const id of opt.recent ?? []) cool.use(id);
  // (sub-block versions: none twice in a world while another is left, A5 / C4)
  const once = new WorldOnce<string>();
  for (const k of opt.usedVersions ?? []) once.use(k);
  const taught = new Set<string>(Object.entries(M.lessons ?? {}).filter(([, st]) => stageOrder(st) < stageOrder(budget.id)).map(([m]) => m));
  const used = new Map<string, number>();
  // (a purge or gauntlet: most of its animals come from pass 4's top-up, which the sections' own seconds can't see; about three
  // quarters of the goal's fights are kept back from the sections' share, so the first plan lands near the clock, not 30% over it)
  const fightsArch = fightsForGoal(budget);
  const reserve = fightsArch ? budget.quota.lay * MODEL_TYPICAL.fightGround * 0.75 : 0;
  const aim = (opt.aim ?? 1) * Math.max(0.4, (budget.seconds.target - reserve) / budget.seconds.target);
  let slot = 0;
  const bags = new Map<string, ShuffleBag<SectionTemplate>>();
  const must = M.required?.[budget.id] ?? [];
  const placedReq = new Set<string>();

  // (a rolled graph's node, manifest `graphs`: a section that names its jobs fits only a node with one of them, and one that names none
  // fits by its phases; a section that teaches a move this stage teaches lies only in that move's teach node, and a teach node holds
  // only a section that teaches its move (one new thing). `loose` drops the job match, for a node no named section fits)
  const chunkTotal = graph.nodes.every((n) => n.count) ? graph.nodes.reduce((s, n) => s + n.count!, 0) : 0;
  // (the stage's length in sections, for the window: the count, or the plan this build follows once the length repair has changed it)
  const stageLen = Math.max(1, opt.plan?.length ?? chunkTotal);
  // (a rolled graph's slot chosen fresh inside a kept plan counts the kept slots after it too: the cap holds over the whole stage)
  const ahead = (id: string, i: number) => (graph.id && opt.plan ? opt.plan.filter((p, k) => k > i && !opt.open?.has(k) && p.template === id).length : 0);
  const teachHere = new Set(graph.nodes.flatMap((n) => (n.job === 'teach' && n.teaches ? [n.teaches] : [])));
  // (`loose`: 0 the node's job and its dealt type; 1 its job only, when no section of its type is left; 2 its phase only)
  const jobFits = (t: SectionTemplate, n: MissionNode, loose: 0 | 1 | 2 | 3) => {
    if (!n.job) return t.phases.includes(n.phase);
    // (a teach node with no move named, a brief that names none: any section that teaches a move not yet taught)
    if (n.job === 'teach' && loose < 2) return (n.teaches ? t.teaches === n.teaches : !!t.teaches && !taught.has(t.teaches)) && typeFits(t, n, loose);
    if (t.teaches && teachHere.has(t.teaches) && !taught.has(t.teaches)) return false;
    // (the deal's type: a section of another type never fills a typed node; one with no type may, but not a lettered node's, typeFits)
    if (!typeFits(t, n, loose)) return false;
    // (a fork is two roads: only a section that names the job; loosened all the way, the node is a plain practise by its phase)
    if (n.job === 'fork' && loose < 2) return !!t.jobs?.includes('fork');
    // (and the H node is the stage's find: only a section that names the job)
    if (n.job === 'reward' && loose < 2) return !!t.jobs?.includes('reward');
    return loose < 2 && t.jobs ? servesJob(t.jobs, n.job) : t.phases.includes(n.phase);
  };
  // (a rolled graph's corridor reads where a section really ends, never only what it declares: its exit laid on three streams, the
  // median, once per build; a declared exitDy that disagrees would walk the route out of the corridor, where the way on is lost)
  const exitMemo = new Map<string, number>();
  const exitDyOf = (t: SectionTemplate): number => {
    if (!graph.id) return t.exitDy;
    let e = exitMemo.get(t.id);
    if (e === undefined) {
      try {
        const ys = [0, 1, 2].map((k) => layLocal(t, budget, rngFor(7, k), false, { pitDepth: M.pitDepth, rivers: M.rivers, pads: M.pads, wheels: M.wheels }).exit.y).sort((a, b) => a - b);
        e = ys[1];
      } catch {
        e = t.exitDy;
      }
      exitMemo.set(t.id, e);
    }
    return e;
  };
  // (an up stage: its graph marks the node after a late descent mustRise, or its brief's trend is up; V19's heights, below)
  const upStage = graph.nodes.some((q) => q.mustRise) || M.graphs?.briefs?.[budget.id]?.trend === 'up';
  // (the window part, V19b, is a stage's own promise: its brief's endHigh; every up stage keeps V19, above where a late descent began)
  const endHigh = upStage && !!M.graphs?.briefs?.[budget.id]?.endHigh;
  let windowY: number | undefined, descentY: number | undefined, riseTo: number | undefined;
  const rise: Array<{ node: string; to: number; exitY: number }> = [];
  /** the node that must climb: the one after a late descent (mustRise), or with no late descent the signature (V19b: the end above the
   *  bough window's start) */
  const needsRise = (n: MissionNode) => upStage && (!!n.mustRise || (endHigh && n.job === 'signature' && descentY === undefined));
  /** where the next section enters: the join clamps it into the corridor */
  const entryY = () => Math.max(ctop, Math.min(cbot, cur.y));
  /** a DESIGNED drop (SectionTemplate.drop) the run lay may lay past the corridor's floor: on a run, its fall within what the view shows
   *  under him (cameraFollow.ts AHEAD.down), and its exit as laid the drop it declares. Its landing is then the run's ground
   *  (below); whether the landing is really in view is judged on the laid stage (dropSeen), and a miss is swapped by name */
  const dropsPast = (t: SectionTemplate) => !tower && t.drop !== undefined && t.drop <= AHEAD.down && Math.abs(exitDyOf(t) - t.drop) <= DROP_TOL;
  const fits = (t: SectionTemplate, n: MissionNode, i: number, loose: 0 | 1 | 2 | 3 = 0) =>
    jobFits(t, n, loose) &&
    // (a designed drop is never laid in a tower: a way down drops no more than TOWER.see, and its storeys are the tower's own)
    (t.drop === undefined || !tower) &&
    (!n.mustRise || loose >= 2 || exitDyOf(t) < 0) &&
    // (V19 and V19b on an up stage, 11-06: the node after a late descent (or, with none, the signature) ends higher than both where the
    // descent began and where the bough window begins, 20 px clear; rising at all was weaker than the line, and stage.ts's V19 / V19b failed on Roll A. Nothing that fits: the slot
    // loosens and the roll fails by name)
    (riseTo === undefined || loose >= 2 || !needsRise(n) || entryY() + exitDyOf(t) <= riseTo - 20) &&
    (t.archetypes === 'any' || t.archetypes.includes(budget.archetype)) &&
    (t.needs ?? []).every((m) => budget.moves.includes(m)) &&
    hangsNeed(t).every((m) => budget.moves.includes(m)) &&
    (t.uses ?? []).every((m) => taught.has(m) || t.teaches === m) &&
    (used.get(t.id) ?? 0) + ahead(t.id, i) < (t.maxPerStage ?? M.graphs?.maxPerStage ?? Infinity) &&
    // (the placement window: the slot's place among the stage's chunks, when the graph counts them)
    (!t.window || !chunkTotal || ((i + 0.5) / stageLen >= t.window[0] && (i + 0.5) / stageLen <= t.window[1])) &&
    (opt.lift?.get(i) === undefined || exitDyOf(t) <= opt.lift.get(i)!) &&
    !opt.bans?.get(i)?.has(t.id) &&
    !opt.bans?.get(-1)?.has(t.id);

  // (R-165.120, the pool's look-ahead, on a rolled graph that counts its chunks: how many of the slots this build has still to choose
  // would be left with no section if `c` were taken at slot `i` (poolFits: the rule's fixed part; the bans of a repair held too))
  const lookAhead = !!graph.id && chunkTotal > 0;
  const staticFits = poolFits({ M, budget, nodes: graph.nodes, stageLen: chunkTotal ? stageLen : 0, exitDy: exitDyOf });
  const nodeOf = new Map(graph.nodes.map((q) => [q.id, q]));
  const maxPer = (t: SectionTemplate) => t.maxPerStage ?? M.graphs?.maxPerStage ?? Infinity;
  const leftShort = (n: MissionNode, i: number): ((c: SectionTemplate) => number) | undefined => {
    const todo: Array<{ n: MissionNode; i: number }> = [];
    if (opt.plan) {
      for (const k of opt.open ?? []) if (k > i && opt.plan[k] && nodeOf.has(opt.plan[k].node)) todo.push({ n: nodeOf.get(opt.plan[k].node)!, i: k });
    } else {
      let k = i + 1;
      for (let c = inNode.k + 1; c < inNode.of; c++) todo.push({ n, i: k++ });
      for (const q of graph.nodes.slice(graph.nodes.indexOf(n) + 1)) for (let c = 0; c < (q.count ?? 1); c++) todo.push({ n: q, i: k++ });
    }
    if (!todo.length) return undefined;
    const free = (t: SectionTemplate) => maxPer(t) - (used.get(t.id) ?? 0) - ahead(t.id, i);
    const need = todo.map((q) => M.sections.filter((t) => free(t) > 0 && staticFits(t, q.n, q.i) && !opt.bans?.get(q.i)?.has(t.id) && !opt.bans?.get(-1)?.has(t.id)).map((t) => t.id));
    return (c) => unfilled(need, (id) => free(byId.get(id)!) - (id === c.id ? 1 : 0));
  };
  // (R-165.120, pacing the climb, `opt.pace` on an up stage that counts its chunks: the rise each later slot must make whatever is
  // chosen there (the least climb among the sections its rule allows; a node that must rise, the least of its rising ones), summed
  // from the end. A section here overspends by what its exit leaves short of that, under the corridor's top)
  const paced = !!opt.pace && lookAhead && upStage;
  let riseAfter: number[] | undefined;
  const overspent = (c: SectionTemplate, i: number): number => {
    if (!riseAfter) {
      const slotNode: MissionNode[] = opt.plan ? opt.plan.map((p) => nodeOf.get(p.node)!) : graph.nodes.flatMap((q) => Array.from({ length: q.count ?? 1 }, () => q));
      const least = slotNode.map((q, k) => {
        if (!q) return 0;
        const first = k === 0 || slotNode[k - 1] !== q;
        const mustClimb = first && (!!q.mustRise || (endHigh && q.job === 'signature'));
        const dys = M.sections.filter((t) => staticFits(t, q, k) && !opt.bans?.get(-1)?.has(t.id)).map(exitDyOf).filter((d) => !mustClimb || d < 0);
        return dys.length ? Math.max(0, -Math.max(...dys)) : 0;
      });
      riseAfter = least.map((_, k) => least.slice(k + 1).reduce((a, b) => a + b, 0));
    }
    return Math.max(0, ctop - (entryY() + exitDyOf(c) - (riseAfter[i] ?? 0)));
  };
  // (and the late rise's debt: a late descent is followed by a node that must end higher than it began (V19). Whatever is taken
  // here, a section must be left for that node that climbs back what the descent falls, with room for the joins between: the fall of
  // the descent chosen here, or of the one laid, or the least any descent would fall. With none left, the px it would lack)
  const lateRises = graph.nodes.flatMap((q, k) => {
    const r = q.job === 'descent' ? graph.nodes.slice(k + 1).find((x) => x.job !== 'rest' && x.job !== 'exit' && x.job !== 'reward') : undefined;
    return r?.mustRise ? [{ d: q, r }] : [];
  });
  const riseDebt = (c: SectionTemplate, n: MissionNode, i: number): number => {
    let debt = 0;
    for (const { d, r } of lateRises) {
      const at = graph.nodes.indexOf(n);
      if (n === r || at > graph.nodes.indexOf(r)) continue;
      const free = (t: SectionTemplate) => t !== c && maxPer(t) - (used.get(t.id) ?? 0) - ahead(t.id, i) > 0 && !opt.bans?.get(-1)?.has(t.id);
      const falls = M.sections.filter((t) => free(t) && staticFits(t, d, i)).map(exitDyOf);
      const fall = n === d ? exitDyOf(c) : at > graph.nodes.indexOf(d) ? cur.y - (descentY ?? cur.y) : falls.length ? Math.min(...falls) : 0;
      const need = Math.max(0, fall) + 60;
      if (!M.sections.some((t) => free(t) && staticFits(t, r, i + 2) && -exitDyOf(t) >= need)) debt += need;
    }
    return debt;
  };
  let lastLoose = '';
  // (the slot's place in its node, for the cadence: a hard node ramps through its sections, then its last one cools)
  let inNode = { k: 0, of: 0 };
  const choose = (n: MissionNode, i: number): SectionTemplate => {
    lastLoose = '';
    // (a section this stage must hold comes first, at the first slot of the first node it fits: placed by the plan, not by weight)
    for (const r of must) {
      const t = byId.get(r.section);
      if (!t) throw new Error(`gen2 ${budget.id}: the required section ${r.section} is not in the world`);
      // (inside the corridor, like any pick: a later slot takes it otherwise; judged from the entry the join will give it, which is
      // clamped into the corridor, never from the last exit, 11-06: on 1-1 seed 102948 a descent ended past the corridor's floor and the
      // level seed perch was refused at the only slot it had)
      const endY = Math.max(ctop, Math.min(cbot, cur.y)) + exitDyOf(t);
      // (on a rolled graph a required section stands in its own reward node, the key's H, by its phase, window and uses)
      const reqFits = n.job ? n.job === 'reward' && fits(t, n, i, 2) : fits(t, n, i);
      if (!placedReq.has(r.section) && (!r.phase || r.phase === n.phase) && reqFits && (tower || (endY >= ctop && (endY <= cbot || dropsPast(t))))) return t;
    }
    // (a required section is never drawn by weight: it comes once, where the plan puts it)
    let cands = M.sections.filter((t) => fits(t, n, i) && !must.some((r) => r.section === t.id));
    const hazards = hazardRegistry(M.hazards);
    // (no section named for the node's job is left, a swap having banned it: the node takes what fits its phase; a teach node so loosened
    // teaches nothing, and the required-move gate names it)
    if (!cands.length && n.job && n.content) {
      cands = M.sections.filter((t) => fits(t, n, i, 1) && !must.some((r) => r.section === t.id));
      if (cands.length) lastLoose = `${n.id} ${n.job}: no ${n.content} section left, filled by its job`;
    }
    if (!cands.length && n.job) {
      cands = M.sections.filter((t) => fits(t, n, i, 2) && !must.some((r) => r.section === t.id));
      if (cands.length) lastLoose = `${n.id} ${n.job}: no ${n.mustRise ? 'rising section (V19) ' : 'section for the job '}left, filled by its phase`;
    }
    if (!cands.length && n.asked?.content && n.content) {
      // (a lettered node, typeFits, that no section of its letter fits even by its phase: the last resort, any type by its phase, and the
      // slot's note names the LETTER, so the roll is refused by name and never quietly laid with another kind. The pool has none of the
      // type, or those it has are spent or barred at this slot. The roll goes on, so every other node is still laid and judged)
      cands = M.sections.filter((t) => fits(t, n, i, 3) && !must.some((r) => r.section === t.id));
      const L = n.asked.content;
      const ofType = M.sections.filter((t) => t.content === n.content && jobFits(t, n, 2));
      const spent = ofType.filter((t) => (used.get(t.id) ?? 0) >= (t.maxPerStage ?? M.graphs?.maxPerStage ?? Infinity)).length;
      lastLoose = `${n.id} ${n.job}: asks '${L}' (${n.content}): ${ofType.length ? `no ${L} section left (${ofType.length} in the pool${spent ? `, ${spent} laid already` : ''})` : `no ${L} section in the pool`}`;
    }
    if (!cands.length) {
      // (the hard no-repeat's own failure, named: every section that would fit here is already laid)
      const spent = M.sections.filter((t) => jobFits(t, n, 2) && (used.get(t.id) ?? 0) >= (t.maxPerStage ?? M.graphs?.maxPerStage ?? Infinity)).length;
      throw new Error(`gen2 ${budget.id}: no section fits node ${n.id} (${n.phase})${spent ? `: the pool is spent (${spent} that fit are laid already, slot ${i + 1})` : ''}`);
    }
    // (a rolled node's rating dial is its want, its density a tenth either way; the SPINE's want is its tension in the band)
    // (the cadence, R1 L4: a hard node (rating 5 or more) of two or more sections climbs a tenth either side of its rating, and its last
    // section cools a quarter under it: SMBF's and Shovel Knight's ramp and cool, inside the node as across the stage)
    const hard = n.dials && n.dials.rating >= 5 && inNode.of >= 2;
    const ramp = !hard ? 0 : inNode.k === inNode.of - 1 ? -0.25 : -0.1 + (0.2 * inNode.k) / Math.max(1, inNode.of - 2);
    const want = n.dials
      ? Math.max(0, Math.min(1, n.dials.rating / 10 + ramp + (n.dials.density === 'high' ? 0.1 : n.dials.density === 'low' ? -0.1 : 0)))
      : (budget.band[0] + (budget.band[1] - budget.band[0]) * n.tension - budget.band[0]) / (budget.band[1] - budget.band[0]);
    const room = { top: ctop, bottom: cbot, soft: M.corridor.soft };
    // (a tower has no corridor: its storeys climb or come down as far as the graph is long)
    const lean = tower ? 0 : cur.y < room.top + room.soft ? 1 : cur.y > room.bottom - room.soft ? -1 : 0;
    const home = tower || M.graphs?.briefs?.[budget.id]?.trend !== 'level' || Math.abs(cur.y - gy) <= LEVEL_SWING ? 0 : Math.sign(gy - cur.y);
    const weight = (t: SectionTemplate) => {
      let w = (t.weight ?? 1) * Math.exp(-Math.abs(t.difficulty / 10 - want) * 4);
      if (n.want?.some((tag) => t.sockets.some((s) => s.allow?.includes(tag)) || t.name.includes(tag))) w *= 3;
      // (the corridor clamp, Part 3 §1: near the top lean to sections that go down, near the bottom to ones that go up; one that
      // would leave the corridor is never picked)
      const endY = cur.y + exitDyOf(t);
      if (!tower && (endY < room.top || (endY > room.bottom && !dropsPast(t)))) return 0;
      const ed = exitDyOf(t);
      if (lean !== 0) w *= Math.sign(ed) === lean ? 3 : ed === 0 ? 1 : 0.3;
      // (a level stage, GraphBrief.trend: the route swings round the height it began at. Past LEVEL_SWING px from it the way back is
      // weighed up, and a section that would carry it further off is never the pick while one that would not fits the slot)
      if (home !== 0) { if (Math.sign(ed) === -home && cands.some((c) => Math.sign(exitDyOf(c)) !== -home)) return 0; if (Math.sign(ed) === home) w *= 4; }
      // (World 1's floor families: the roll's hop family weighs its hop and jump sections; a world without floorRoll never sees it)
      if (FR && t.floor) w *= t.floor === 'hop' ? 0.1 + 1.9 * fam : 0.1 + 1.9 * (1 - fam);
      // (a rolled node's height and terrain dials: its own way up or down, and its terrain family, weighed up)
      if (n.dials) {
        const h = n.dials.height, d = Math.sign(ed);
        if (h === 'up' ? d < 0 : h === 'down' ? d > 0 : d === 0) w *= 2;
        if (n.dials.terrain && t.terrain === n.dials.terrain) w *= 3;
      }
      // (a designer's asks, nodeAsks.ts: each element a section can lay weighs it up. Where some candidate lays them all, only those are
      // drawn (`keeps`, below); where none does, these weights lean to the most of them and the built roll names each miss)
      if (n.asked) for (const ok of askParts(t)) w *= ok ? 20 : 0.05;
      return w;
    };
    // (each element the node asks, and whether `t` lays it: its creatures (of its kinds), its find, its move, its shape by the section's
    // real exit (exitDyOf))
    const askParts = (t: SectionTemplate): boolean[] => {
      const a = n.asked;
      if (!a) return [];
      const out: boolean[] = [];
      const kinds = a.dials?.threat?.map((k) => k.kind);
      if (a.creatures || kinds) out.push(t.sockets.some((s) => s.role === 'enemy' && (!kinds || !s.allow?.length || kinds.some((k) => s.allow!.includes(k)))));
      if (a.find || a.dials?.reward?.find) out.push(t.sockets.some((s) => s.role === 'find'));
      const dbl = t.teaches === 'double' || (t.uses ?? []).includes('double') || (t.needs ?? []).includes('double');
      if (a.move) out.push((a.move === '2') === dbl);
      if (a.shape === '^' || a.shape === '_') out.push(Math.sign(exitDyOf(t)) === (a.shape === '^' ? -1 : 1));
      // (a registered hazard or clock the node asks (nodeAsks.ts hazardNeeds): the section lays each of its bricks; a fall alone asks none)
      if (a.dials?.hazard) { const need = hazardNeeds(a.dials.hazard, hazards); if (!('refused' in need) && need.lays.length) out.push(need.lays.every((l) => sectionLays(t, l))); }
      return out;
    };
    // (the asks are a rule wherever the slot can keep them, R-165.198: the x20 weight alone was outdrawn, a bag gives every candidate a
    // ticket and a rated node's draws are sorted by difficulty, so a level section often filled a node that asked to rise. The candidates
    // that lay every ask and are not clamped out (the corridor, the level swing) are the only ones drawn when there are any)
    // (a shape is the node's NET rise or fall: where no candidate here goes the asked way, one that goes against it is never drawn while
    // a level one fits, or the slot after an asked fall climbed it back, as on the legs kit's '_' combine: down, level, up)
    const against = (c: SectionTemplate) => (n.asked?.shape === '^' || n.asked?.shape === '_') && Math.sign(exitDyOf(c)) === (n.asked.shape === '^' ? 1 : -1);
    let keeps = n.asked ? cands.filter((c) => askParts(c).every(Boolean) && weight(c) > 0) : [];
    if (!keeps.length && n.asked?.shape) keeps = cands.filter((c) => !against(c) && weight(c) > 0);
    // the node's bag holds its candidates by weight; the cooldown passes over the ones used just now
    // (a rolled node's bag is its own: its weights are its dials', never another node's with the same phase)
    const key = `${n.job ? n.id : n.phase}|${cands.map((c) => c.id).join(',')}`;
    let bag = bags.get(key);
    if (!bag) {
      bag = new ShuffleBag(pickRng, themed(cands), (t) => Math.max(1, Math.round(weight(t) * 3)));
      bags.set(key, bag);
    }
    const tries: SectionTemplate[] = [];
    // (THE BAG ALWAYS LEAVES ONE OUT AT A RATED NODE (ENG-31FIX 12-05, the lead's ruling (c)): a rated node's draws are sorted nearest its
    //  want (below), "the bag still decides which few are drawn, so the variety is the bag's". With three candidates or fewer, three draws
    //  held them all, the bag decided nothing and the nearest won every time: of two bricks a beat is meant to deal either of, the
    //  further was never laid (World 3's one root down, difficulty 2, beside its two roots, 3, at a want of 0.5-0.8: drawn on 20 of 26
    //  picks, laid on the 2 where it stood alone; tools/engine/starved.ts counts such bricks). So a rated node draws one fewer than it
    //  has live candidates, three at the most and one at the least; a node with four or more draws three, as before)
    // (THE WORLD'S KIT DECLARES IT, WorldManifest.ratedDraws: a list's seeds must roll their listed plans, so a kit with a proven list
    //  keeps the three draws it was proven on until it is re-proved. Run on every kit, the rule moved 1-1's raw rolls off its list:
    //  `seedlist 1-1 --check`, 'no section fits node n8 (ketsu): the pool is spent', GitHub run 47558867538)
    const live = n.dials && M.ratedDraws === 'leaveOne' ? cands.filter((t) => weight(t) > 0).length : Infinity;
    const draws = Math.max(1, Math.min(3, live - 1));
    for (let k = 0; k < bag.capacity; k++) {
      const t = bag.draw()!;
      if (weight(t) > 0) tries.push(t);
      if (tries.length >= draws) break;
    }
    let pool = tries.length ? tries : cands.filter((t) => weight(t) > 0);
    if (keeps.length) { const k = pool.filter((c) => keeps.includes(c)); pool = k.length ? k : keeps; }
    // (a rolled node's cadence is a rule, not a lean: of the bag's draws, the one nearest the slot's want comes first; the bag still
    // decides which few are drawn, so the variety is the bag's)
    if (n.dials) pool.sort((a, b) => Math.abs(a.difficulty / 10 - want) - Math.abs(b.difficulty / 10 - want));
    const t = cool.pick(pool.length ? pool : cands, (c) => c.id) ?? pickWeighted(pickRng, keeps.length ? keeps : cands, weight)!;
    // (R-165.120, the pool's look-ahead: the pick stands unless taking it leaves a later slot with no section its rule allows, when
    // another candidate here would not: the scarce section is kept for the node that has nothing else. The pick's own order decides
    // among those that keep the pool whole; with none, the pick stands and the roll fails by name, as before)
    // (and, pacing the climb: nor unless it spends rise the later nodes must make (`overspent`); the pool first, then the pace)
    const left = lookAhead ? leftShort(n, i) : undefined;
    const cost = (c: SectionTemplate): [number, number] => [left ? left(c) : 0, paced ? overspent(c, i) + riseDebt(c, n, i) : 0];
    const less = (a: [number, number], b: [number, number]) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);
    let least = cost(t);
    if (!least[0] && !least[1]) return t;
    const rest = [...pool, ...(keeps.length ? keeps : cands).filter((c) => !pool.includes(c) && weight(c) > 0).sort((a, b) => weight(b) - weight(a))].filter((c) => c !== t);
    let pick = t;
    for (const c of rest) { const k = cost(c); if (less(k, least)) { pick = c; least = k; } if (!least[0] && !least[1]) break; }
    return pick;
  };

  // (a creaky limb is never needed until its lesson's section is laid, creak.ts)
  let creakTaught = false;
  // ── legs (R-165.196, legs.ts): where each begins and ends ──
  /** a leg laid LEFT is laid rightwards this far off to the side, every rule of a run kept, then mirrored to where it belongs */
  const ASIDE = 1 << 20;
  let legK = 0, leftSum: number | undefined, firstLeft = false;
  /** where the leg he is on began in each of the lay's lists */
  let mark = { p: 0, v: 0, r: 0, z: 0, g: 0, a: 0, h: 0, s: 0, t: 0, rv: 0, rp: 0 };
  const doors: Array<{ side: -1 | 1; y: number }> = [];
  const laidLegs: Array<LaidLeg & { t0: number; t1: number }> = [];
  const wallIds = new Set<number>();
  /** the lay's own wood: the catch boughs, bridges and run-ons towerCatches lays (a gate's band is judged against these: towerGateRoofs) */
  const layIds = new Set<number>();
  /** a run leg's sections: the corridor each was laid in (its leg's own) */
  const corridorOf = new Map<string, [number, number]>();
  /** the catch boughs a column's open ends are owed (tower.ts towerCatches, which reads a tower from x 0: a mid-stage column's own
   *  pieces are handed to it moved to its frame). Laid with the section whose piece they hang under */
  const layCatches = (floorY: number) => {
    const fx = frame.x0;
    const P0 = !routed ? platforms : platforms.slice(mark.p).filter((q) => !wallIds.has(q.id)).map((q) => ({ ...q, x: q.x - fx }));
    // (a river's water catches a miss off its bank, a wheel's jetty, street and buckets (a splash back, or a deep river's life): to the catch
    // boughs it is what lies under those ends, never wood to run on or a ledge with ends of its own (wheelLay.ts waterFloors))
    const ponds = waterFloors(rivers, routed ? fx : 0);
    const P = ponds.length ? [...P0, ...ponds] : P0;
    const V = !routed ? vines : vines.slice(mark.v).map((v) => ({ ...v, x: v.x - fx }));
    const Gp = !routed ? gaps : gaps.slice(mark.g).map((g) => ({ ...g, x0: g.x0 - fx, x1: g.x1 - fx }));
    const mine = !routed ? sections : sections.slice(mark.s);
    // (and no catch bough lies in a wheel's sweep or over it where its rider rides: wheel.ts sweepBox, his body over the top floor)
    const keepOut = stageWheels(platforms).map((w) => { const b = sweepBox(w); return { x0: b.x0 - (routed ? fx : 0), x1: b.x1 - (routed ? fx : 0), y0: b.y0 - WHEEL_RIDER, y1: b.y1 }; });
    // (and none in a sealed piece's band, across its section's full width up to the storey its way on climbs to: tower.ts gateBand)
    for (const id of sealedIds) {
      const g = P.find((q) => q.id === id);
      const mineIds = new Set(gateSec.get(id)?.pieces.map((pp) => pp.platform.id) ?? []);
      if (g) keepOut.push(gateBand(g, P.filter((q) => mineIds.has(q.id)), V));
    }
    // (going down, the column's turn vines and the storeys each joins: the catch each hands on is kept by the tower's invariant, tower.ts
    //  downInvariant, ENG-CATCH-c)
    const T = turns.slice(mark.t).map((t) => ({ id: t.vine.id, from: t.from, to: t.to }));
    // (a proven plan keeps them, half of a down tower's lay, as rows of numbers: x, y, w, level, then the pieces one is merged into; kept.ts)
    const rows = figure(() => towerCatches(flow as 'up' | 'down', P, V, floorY, TW, Gp, (q) => storeyOf.get(q.id) ?? 0, (q) => sealedIds.has(q.id), keepOut, T, budget.difficulty).map((c) => [c.x, c.y, c.w, c.level, ...(c.into ?? [])]));
    for (const [x, y, w, level, ...into] of rows) {
      const c = { x, y, w, level, into };
      storeyNow = c.level;
      const cx = c.x + fx;
      // (a catch merged with the stage's own pieces at its height (tower.ts mergeSeams, ENG-CATCH-m): the first grows to the catch, one
      //  piece and no seam, keeping its section, its storey and its id; any other is taken out of the stage and its section's seam)
      if (c.into?.length) {
        const [g, ...rest] = c.into.map((id) => platforms.find((q) => q.id === id)!);
        g.x = R(cx); g.width = R(c.w);
        for (const r of rest) {
          platforms.splice(platforms.indexOf(r), 1);
          for (const q of sections) { const k = q.seam.indexOf(r); if (k >= 0) q.seam.splice(k, 1); }
        }
        continue;
      }
      const b = mk(cx, c.y, c.w, 'branch', 0);
      layIds.add(b.id);
      (mine.find((q) => q.pieces.some((pp) => pp.platform.x < cx + c.w && pp.platform.x + pp.platform.width > cx && pp.platform.y < c.y && pp.platform.y > c.y - TOWER.fall)) ?? sections[sections.length - 1])?.seam.push(b);
    }
  };
  /** a column's walls (legs.ts columnWalls: a mid-stage column has no level edge to hold him in), and the leg as laid */
  const closeColumn = (k: number, top: number, floorY: number) => {
    for (const w of columnWalls(frame, top, floorY, doors)) {
      // (the first leg's column begins at the level's own edge)
      if (k === 0 && w.x < frame.x0) continue;
      const p = mk(w.x, w.y, w.w, 'block', w.h, M.tower?.wall ?? M.ground.style);
      wallIds.add(p.id);
      sections[sections.length - 1]?.seam.push(p);
    }
    laidLegs.push({ travel: legs[k].travel, i0: mark.s, i1: sections.length, x0: frame.x0, x1: frame.x1, y0: R(top), y1: R(floorY), frame: { ...frame }, floorY: R(floorY), t0: mark.t, t1: turns.length });
  };
  const beginLeg = (k: number) => {
    const t = legs[k].travel;
    mark = { p: k ? platforms.length : 0, v: vines.length, r: ropes.length, z: zones.length, g: gaps.length, a: asks.length, h: heartFalls.length, s: sections.length, t: turns.length, rv: rivers.length, rp: riverPetals.length };
    flow = upOrDown(t) ? t : 'right';
    tower = vertical(flow);
    doors.length = 0;
    leftSum = undefined;
    if (vertical(flow)) {
      // (a column that begins where he stands: he comes in by a doorway in the wall behind him. Going up, its floor is plain ground
      // from the ledge he leaves to the far wall, as an ascent's is: every fall in the column ends on it)
      frame = k ? columnFrame(flow, cur.x, dir, TW) : { x0: 0, x1: TW };
      floorAt = cur.y;
      if (k) doors.push({ side: -dir as -1 | 1, y: R(cur.y) });
      if (k && flow === 'up') {
        const a = dir > 0 ? cur.x : frame.x0, b = dir > 0 ? frame.x1 : cur.x;
        sections[sections.length - 1]?.seam.push(mk(a, cur.y, b - a, 'bank', 0, M.tower?.wall));
      }
      return;
    }
    // (a run leg stands on its own ground: the corridor and the banks' foot are measured from where it begins)
    if (k) {
      gy = cur.y;
      ctop = gy - (M.ground.y - M.corridor.top);
      cbot = gy + (M.corridor.bottom - M.ground.y);
      baseline = cbot + M.ground.bankH;
      cur = { ...cur, kind: 'ground' };
    }
    if (t === 'left') {
      // (the mirror line: x becomes `leftSum - x`. The first leg turns about the runway's middle, the runway with it)
      if (k) { leftSum = 2 * cur.x + ASIDE; cur = { ...cur, x: cur.x + ASIDE }; } else { leftSum = RUNWAY; firstLeft = true; }
    }
    dir = 1;
  };
  /** the leg he is on ends. A column going on to `next`: a plain ledge out over the wall on the side the next leg leaves by (going up:
   *  from where he stands when his storey runs that way, else a storey over, turned back; going down: the column's floor, wall to
   *  wall, and out through the doorway at its foot). A run leg laid left is set in its place by the mirror */
  const endLeg = (k: number, next?: Travel) => {
    if (vertical(flow)) {
      let top = Math.min(cur.y, ...platforms.slice(mark.p).map((q) => q.y));
      let floorY = floorAt;
      if (next) {
        const want: 1 | -1 = next === 'left' ? -1 : next === 'right' ? 1 : dir;
        const seam: Platform[] = [];
        const far = want > 0 ? frame.x1 + WALL.w : frame.x0 - WALL.w;
        let piece: Platform, climbed = 0, walked = 0;
        if (flow === 'up') {
          let ox = cur.x, oy = cur.y;
          if (dir !== want) {
            const tip = cur.x - dir * TOWER.vineIn;
            const room = want > 0 ? frame.x1 - TOWER.wall - tip : tip - frame.x0 - TOWER.wall;
            ({ ox, oy, climbed } = towerJoin({ x0: 0, x1: Math.max(1, room), low: 24, high: 0 }, { way: want, seam, what: 'the ledge out of the column' }));
          }
          piece = mk(Math.min(ox, far), oy, Math.abs(far - ox), 'branch', 0);
          walked = Math.abs(far - ox);
          top = Math.min(top, oy);
          doors.push({ side: want, y: R(oy) });
          cur = { x: far, y: oy, kind: 'ground', piece };
        } else {
          const at = towerJoin({ x0: 0, x1: TOWER.catchW, low: M.ground.bankH, high: 0 }, { toFloor: true, seam, what: 'the floor of the way down' });
          floorY = at.oy;
          climbed = at.climbed;
          piece = mk(want > 0 ? frame.x0 : frame.x0 - WALL.w, at.oy, TW + WALL.w, 'bank', 0, M.tower?.wall);
          walked = Math.abs(far - cur.x);
          doors.push({ side: want, y: R(at.oy) });
          cur = { x: far, y: at.oy, kind: 'ground', piece };
        }
        seam.push(piece);
        dir = want;
        const last = sections[sections.length - 1];
        if (last) { last.seam.push(...seam); last.seconds += walked / budget.walkSpeed + (climbed ? climbed / TIME.climbSpeed + TIME.climbOverhead : 0); }
        layCatches(floorY);
      }
      closeColumn(k, top, floorY);
      return;
    }
    const mine = sections.slice(mark.s), own = platforms.slice(mark.p);
    if (leftSum !== undefined) {
      // (a river in a leg laid left is turned with it, its current flowing the other way and marked as crossed right to left, so its
      // fairness is judged in its own frame (river.ts RiverZone.way, riverLay.ts riverFaults); the petals riding its logs with it. ENG-27)
      reflectLeg({ platforms: own, vines: vines.slice(mark.v), ropes: ropes.slice(mark.r), zones: zones.slice(mark.z), gaps: gaps.slice(mark.g), asks: asks.slice(mark.a), heartFalls: heartFalls.slice(mark.h), rivers: rivers.slice(mark.rv), riverPetals: riverPetals.slice(mark.rp), sections: mine }, leftSum);
      // (a root turned with its leg: its patches' `t` runs left to right)
      for (const rt of roots) if (ropes.indexOf(rt.rope) >= mark.r) rt.patches = rt.patches.map((q) => ({ ...q, t: 1 - q.t })).reverse();
      cur = { ...cur, x: leftSum - cur.x };
      dir = -1;
    } else dir = 1;
    laidLegs.push({ travel: legs[k].travel, i0: mark.s, i1: sections.length, x0: Math.min(...own.map((q) => q.x)), x1: Math.max(...own.map((q) => q.x + q.width)), y0: Math.min(...own.map((q) => q.y)), y1: Math.max(...own.map((q) => q.y + q.height)), ground: R(gy), t0: mark.t, t1: turns.length });
  };
  let ni = -1;
  if (routed) beginLeg(0);
  for (const n of graph.nodes) {
    ni++;
    if (routed && ni >= legs[legK].to) { endLeg(legK, legs[legK + 1].travel); legK++; beginLeg(legK); }
    // (the heights V19 holds the late rise to: where the bough window begins (the route as the slots reach two thirds), and where a late
    // descent began)
    if (upStage && chunkTotal) {
      if (windowY === undefined && (slot + 0.5) / stageLen >= WINDOW_AT) windowY = cur.y;
      if (n.job === 'descent' && windowY !== undefined) descentY = Math.min(descentY ?? Infinity, cur.y);
      if (windowY !== undefined) riseTo = endHigh ? Math.min(windowY, descentY ?? Infinity) : descentY;
    }
    const riseFor = needsRise(n) && riseTo !== undefined ? riseTo : undefined;
    let secs = 0;
    const want = n.share * budget.seconds.target * aim;
    let first = true;
    // (the start and the goal are a single plain section each: the runway and the shrine's bank are laid by the stitcher)
    // (following a plan, the node takes exactly the slots the plan gave it: Easy's sections are Normal's, whatever their seconds)
    // (a node with a count holds that many sections, whatever their seconds: length from the chunk count, never clock-filling)
    let taken = 0;
    while (opt.plan ? opt.plan[slot]?.node === n.id : n.count !== undefined ? taken < n.count : first || secs < want) {
      first = false;
      inNode = { k: taken++, of: n.count ?? 0 };
      const i = slot++;
      const fixed = opt.open?.has(i) ? undefined : opt.plan?.[i];
      const tpl = fixed ? byId.get(fixed.template)! : choose(n, i);
      // (the slot's stream: salted by the swaps made at it; a plan carries Normal's salt so Easy rolls the slot as Normal did)
      const salt = fixed ? fixed.salt ?? 0 : opt.bans?.get(i)?.size ?? 0;
      const srng = rngFor(seed, 11, i, salt);
      // (the flip is drawn whether or not a plan fixes it, so the geometry after it rolls from the same numbers on Easy and Normal)
      const flip = tpl.mirrorable ? srng() : 1;
      // (a section that swings is never flipped: its perch is sized for a swing toward it, the way the stage runs)
      // (never a section with a block, 11-06: mirrored, a rise block is a drop and a gap block's landing is its take-off)
      // (and, the lead 12:57 PM: never one whose exit is not level (more than 25 px off its entry: mirrored, a rise is a drop, FR9's up
      // stair laid backwards was a drop run), nor any climb (its vine and bank face the other way); mirror.test.ts)
      const mirrored = tower ? false : fixed ? fixed.mirrored : flip < 0.5 && hangsNeed(tpl).length === 0 && tpl.content !== 'climb' && !hasBlock(tpl) && Math.abs(exitDyOf(tpl)) <= 25;
      // (the slot's floor depth: a hop roll shallow, a jump roll deep, a mixed roll by the slot's own draw against the family)
      if (FR) depthNow = fam >= FR.hopRoll ? FR.shallow : fam <= FR.jumpRoll ? FR.deep : rngFor(seed, 59, i)() < fam ? FR.shallow : FR.deep;
      let L = layLocal(tpl, budget, srng, mirrored, { versions: fixed?.versions, pickRng: rngFor(seed, 19, i, salt), once, pitDepth: depthNow, rivers: M.rivers, pads: M.pads, wheels: M.wheels, ...(tempo ? { tempo } : {}) });
      // the join: on the ground a walk, a step or a pit; from or onto a ledge a jump, each sized from the envelope
      const jrng = rngFor(seed, 13, i);
      let join: PlanSlot['join'];
      // (drawn the same way with or without a plan, so the join's sizes below come from the same numbers on Easy and Normal)
      if (tower) join = 'walk';
      else if (cur.kind === 'ground' && L.entry.kind === 'ground') {
        const quiet = n.phase === 'start' || n.phase === 'rest' || n.phase === 'goal' || (tpl.room && true);
        const pitW = quiet ? 0 : n.tension * 1.2;
        // (World 1's floor families lean the join: a hop roll toward steps, a jump roll toward pits; the draw is the same one)
        const stepW = FR ? 0.6 + 1.4 * fam : 0.6, pitW2 = FR ? pitW + 1.2 * (1 - fam) : pitW;
        // (a rolled node's tempo dial: hurry leans its joins off the plain walk, patience toward it)
        const walkW = n.dials ? (n.dials.tempo === 'hurry' ? 0.6 : 1.5) : 1;
        const r0 = jrng() * (walkW + stepW + pitW2);
        // (a section that asks for its join gets it, never a roll: SectionTemplate.entry.join, ENG-LOOK2; the draw above is still made,
        // so every later number on the stage comes from the same stream)
        const asked = tpl.entry.join;
        join = fixed ? fixed.join : asked ?? (r0 < walkW ? 'walk' : r0 < walkW + stepW ? 'step' : 'pit');
        // (pacing the climb: a step leans to the corridor's middle, so under the middle it climbs and over it it comes down. Before
        // the late rise a step that would climb is laid flat (the climbs ahead need that height) and a walk over the middle is a step
        // down (it gives height back); after the late rise a step that would come down is laid flat, so the end stays above the bough
        // window. Only the KIND of join changes, which the plan keeps: a plan laid again is the same stage)
        if (!fixed && !asked && paced && join !== 'pit') {
          const down = cur.y + L.exit.y <= (ctop + cbot) / 2;
          // (a step so taken away is a pit where the node may hold one: the seam keeps its beat, and the quiet line its measure)
          const flat = join === 'step' && !quiet ? 'pit' : 'walk';
          join = rise.length ? (down ? flat : join) : down ? 'step' : flat;
        }
      } else join = fixed ? fixed.join : 'jump';
      const j = jrng();
      let dx = 0;
      let dy = 0;
      const lim1 = riseCap(false, 1, budget);
      if (join === 'step') {
        // (up or down by a hop, leaning back toward the corridor's middle; on a level stage, GraphBrief.trend, toward the height it began at)
        const middle = M.graphs?.briefs?.[budget.id]?.trend === 'level' ? gy : (ctop + cbot) / 2;
        const dir = cur.y + L.exit.y > middle ? -1 : 1;
        dy = dir * (20 + j * (lim1 * 0.8 - 20));
      } else if (join === 'pit' || join === 'jump') {
        if (join === 'jump') dy = -lim1 * 0.6 + j * (lim1 * 0.6 + 80);
        const g = gapFor(-dy, false, budget);
        dx = Math.max(60, R(Math.min(tempo ? tempo.gapMax : 1, (0.5 + 0.3 * budget.heat + 0.15 * jrng()) * (tempo ? tempo.gap : 1)) * g));
      }
      if (!tower) dy = Math.max(ctop - cur.y, Math.min(cbot - cur.y, dy));
      let ox = cur.x + dx;
      let oy = R(cur.y + dy);
      // (a tower: the join is the lay's, towerJoin; a storey that runs left is the section reflected about its entry)
      const towerSeam: Platform[] = [];
      let climbed = 0, leftward = false;
      if (tower) {
        const e = localExtent(L, M.ground.bankH);
        const at = towerJoin(e, { keepFloor: n.phase === 'start', seam: towerSeam, what: `section ${tpl.id}` });
        ({ ox, oy, climbed } = at);
        if (at.climbed) join = 'turn';
        dir = at.way;
        leftward = dir < 0;
        if (leftward) L = reflectLocal(L);
      }
      const placed: PlacedSection = {
        uid: `s${i + 1}`,
        template: tpl.id,
        node: n.id,
        phase: n.phase,
        tension: n.tension,
        mirrored,
        entry: { x: ox, y: oy },
        exit: { x: ox + L.exit.x, y: oy + L.exit.y },
        x0: leftward ? ox - L.width : ox,
        x1: leftward ? ox : ox + L.width,
        pieces: [],
        seam: towerSeam,
        vines: [],
        sockets: [],
        beats: [],
        seconds: 0,
      };
      if (dx > 0) {
        const before = platforms.length;
        pitUnder(cur.x, ox, cur.y, oy);
        placed.seam.push(...platforms.slice(before));
      }
      const shelves: Platform[] = [];
      for (const lp of L.pieces) {
        if (lp.root) {
          // (a roof root, ENG-ROOT: a Rope over the floor it names, both ends in the roof (no posts), crept at the root's own speed; never
          // required: the floor under it is walkable)
          const g = R(oy + lp.y);
          const rope: Rope = { id: ropes.length + 1, x0: R(ox + lp.x), x1: R(ox + lp.x + lp.w), y: g - lp.root.up, g0: g, g1: g, required: false, look: 'root', speed: ROOT_SPEED };
          ropes.push(rope);
          roots.push({ rope, patches: lp.root.patches.map((q) => ({ ...q })) });
          continue;
        }
        if (lp.hang) {
          // (a liana or a climbing vine: the engine's Vine; a liana's own swing goes with it, for the engine's self-swinging vines)
          const liana = lp.hang.kind === 'liana';
          const v: Vine = {
            id: vines.length + 1, x: R(ox + lp.x), topY: R(oy + lp.y), bottomY: R(oy + lp.y + lp.h), swaySpeed: 1.1, swayPhase: ((ox + lp.x) * 0.013) % 6.28,
            vineType: liana ? 'swing_liana' : 'tree_climb', ...(liana ? { isSwingingVine: true } : {}),
          };
          // (its own swing on the Vine itself, for vine-fix's engine and checks: Vine.swingAmp / swingPeriod once that is on main; ignored
          // before. Its phase is the engine's (swingSetup))
          if (lp.hang.swing) Object.assign(v, { swingAmp: lp.hang.swing.amp, swingPeriod: lp.hang.swing.period, ...(lp.hang.swing.grip ? { grip: lp.hang.swing.grip } : {}) });
          // (a stage whose brief asks, GraphBrief.tags: every laid piece knows its section and key, what the stage's own finish finds it by)
          if (tagged) (v as Vine & { tag?: string }).tag = `${placed.uid}:${lp.key}`;
          vines.push(v);
          const h = lp.hang;
          placed.vines.push({ key: lp.key, vine: v, ...(h.swing ? { swing: h.swing } : {}), ...(h.window !== undefined ? { window: h.window } : {}), ...(h.gap ? { gap: [R(ox + h.gap[0]), R(ox + h.gap[1])] as [number, number] } : {}) });
          continue;
        }
        // (A13, one brick library across worlds: a piece that names its engine slot takes this world's row for it, its style and one of
        // its inventory pieces by its own place (no shared stream moves); a world with no row fails the section by name, never a stand-in)
        const row = lp.slot ? M.slots?.[lp.slot] : undefined;
        if (lp.slot && !row?.art.length) throw new Error(`gen2 section ${tpl.id}: piece ${lp.key} asks slot "${lp.slot}" and world ${budget.world} has no row for it`);
        const p = mk(ox + lp.x, oy + lp.y, lp.w, lp.shape, lp.h, row?.style ?? lp.style, !!lp.crumble);
        if (tagged) (p as Platform & { tag?: string }).tag = `${placed.uid}:${lp.key}`;
        if (lp.creak) creakLimb(p, M, budget.difficulty, !creakTaught);
        if (lp.quiet) p.quiet = true;
        if (lp.sealed) { sealedIds.add(p.id); gateSec.set(p.id, placed); }
        if (lp.hurtShelf) shelves.push(p);
        placed.pieces.push({ key: lp.key, platform: p, main: lp.main, landing: lp.landing, ...(row ? { slot: lp.slot, art: row.art[Math.floor(rngFor(seed, 83, p.x, p.y)() * row.art.length)] } : {}) });
      }
      const pieceOf = (k: string) => {
        const q = placed.pieces.find((pp) => pp.key === k);
        if (!q) throw new Error(`gen2 section ${tpl.id}: nothing named ${k} is laid (versions ${JSON.stringify(L.versions)})`);
        return q.platform;
      };
      // (each rope (place `rope`) across between its two ledges, whichever way the section lies)
      for (const lp of L.pieces) {
        if (!lp.ropeFrom) continue;
        const p1 = pieceOf(lp.ropeFrom), p2 = pieceOf(lp.key);
        const [l, r] = p1.x < p2.x ? [p1, p2] : [p2, p1];
        ropes.push({ id: ropes.length + 1, x0: R(l.x + l.width - ROPE_OVERLAP), x1: R(r.x + ROPE_OVERLAP), y: R(Math.min(l.y, r.y) - ROPE_RISE), g0: l.y, g1: r.y, required: !lp.ropeFree, ...(lp.ropeLook ? { look: lp.ropeLook } : {}) });
        placed.beats.push({ x: l.x + l.width, letter: 'V' });
      }
      // (each river (place `river`): its water from the near bank's end to the far bank's start, under the near bank's top, and its logs
      // drifting across, laid by the one lay every river uses (riverLay layRiver: the row's current, logs and spacing). Laid here, before
      // the check, so levelCheck and riverFaults judge the logs the game plays)
      for (const lp of L.pieces) {
        if (!lp.river) continue;
        const row = M.rivers?.[lp.river.row] && riverRowOn(M.rivers[lp.river.row], budget.difficulty);
        if (!row) throw new Error(`gen2 section ${tpl.id}: ${lp.key} lays river row "${lp.river.row}" and world ${budget.world} has no river row of that name`);
        const near = pieceOf(lp.river.from), far = pieceOf(lp.key);
        // (a tower's storey that runs left lays it the other way round, crossed right to left (riverLay layRiver way -1, ENG-26c); a run's
        // mirrored section would swap which bank he meets first, so on a run it is still refused)
        const way: 1 | -1 = far.x < near.x ? -1 : 1;
        if (way < 0 && !tower) throw new Error(`gen2 section ${tpl.id}: ${lp.key}'s river runs right to left, which is not laid yet`);
        const r = way > 0 ? layRiver(row, near.x + near.width, near.y, () => pid++) : layRiver(row, near.x, near.y, () => pid++, -1);
        const farLip = way > 0 ? far.x : far.x + far.width, end = way > 0 ? r.zone.x1 : r.zone.x0;
        if (Math.abs(end - farLip) > 1) throw new Error(`gen2 section ${tpl.id}: ${lp.key}'s river ends at ${end}, its far bank's lip is at ${farLip}`);
        platforms.push(...r.logs);
        placed.seam.push(...r.logs);
        rivers.push(r.zone);
        riverPetals.push(...r.petals);
      }
      // (each pond of sinking pads (place `pads`): its still water and its pads and stones, laid by the one pad lay (rideLay layPads); the
      // clocks its pads read join the stage's)
      const spurAt = new Map<string, { x: number; y: number }>();
      for (const lp of L.pieces) {
        if (!lp.pads) continue;
        const row = M.pads?.[lp.pads.row];
        if (!row) throw new Error(`gen2 section ${tpl.id}: ${lp.key} lays pad row "${lp.pads.row}" and world ${budget.world} has no pad row of that name`);
        const near = pieceOf(lp.pads.from), far = pieceOf(lp.key);
        if (far.x < near.x) throw new Error(`gen2 section ${tpl.id}: ${lp.key}'s pad row runs right to left, which is not laid yet`);
        const r = layPads(row, lp.pads.row, near.x + near.width, near.y, () => pid++);
        if (Math.abs(r.zone.x1 - far.x) > 1) throw new Error(`gen2 section ${tpl.id}: ${lp.key}'s pad row ends at ${r.zone.x1}, its far bank starts at ${far.x}`);
        platforms.push(...r.pads);
        placed.seam.push(...r.pads);
        rivers.push(r.zone);
        riverPetals.push(...r.petals);
        if (r.zone.spur) spurAt.set(lp.key, r.zone.spur);
        for (const c of r.clocks) {
          const had = padClocks.find((q) => q.id === c.id);
          // (rows that share a clock by name, PadRow.clock: one bar, or the stage would keep two under one name)
          if (had && JSON.stringify(had) !== JSON.stringify(c)) throw new Error(`gen2 section ${tpl.id}: pad row "${lp.pads.row}" keeps clock ${c.id} on another bar than the row before it`);
          if (!had) padClocks.push(c);
        }
      }
      // (each water wheel (place `wheel`): its buckets and its pond between the jetty and the street, laid by the one wheel lay (wheelLay.ts
      // layWheel), turned the way the street lies from the jetty (a tower's storey that runs left lays it turned the other way)
      for (const lp of L.pieces) {
        if (!lp.wheel) continue;
        const row = M.wheels?.[lp.wheel.row];
        if (!row) throw new Error(`gen2 section ${tpl.id}: ${lp.key} lays wheel row "${lp.wheel.row}" and world ${budget.world} has no wheel row of that name`);
        const r = layWheel(row, lp.wheel.row, pieceOf(lp.wheel.from), pieceOf(lp.key), budget.difficulty, () => pid++);
        platforms.push(...r.buckets);
        placed.seam.push(...r.buckets);
        rivers.push(r.zone);
      }
      const entryP = pieceOf(L.entry.piece);
      if (dx > 0) gaps.push({ x0: cur.x, x1: ox, y: Math.min(cur.y, oy), from: cur.piece, to: entryP, section: placed.uid });
      if (dx > 0) asks.push({ x0: cur.x, x1: ox, yTake: cur.y, yLand: oy, move: 'single', thin: entryP.height < BLOCK_H.px, key: 'seam', section: placed.uid });
      for (const k of L.asks ?? []) asks.push({ ...k, x0: ox + k.x0, x1: ox + k.x1, yTake: oy + k.yTake, yLand: oy + k.yLand, section: placed.uid });
      if (dx > 0 && join === 'jump') { const before = platforms.length; catchUnder(cur.x, ox, Math.max(cur.y, oy)); placed.seam.push(...platforms.slice(before)); }
      if (hurtFrom === Infinity && tpl.teaches === M.hurtFloor?.lesson) { const sh = placed.pieces.find((p) => p.key === 'show')?.platform; hurtFrom = sh ? sh.x + sh.width : placed.x1; }
      for (const g of L.gaps) {
        const g0 = { x0: ox + g.x0, x1: ox + g.x1, y: oy + g.y, section: placed.uid, ...(g.water ? { water: true } : {}), ...(g.soft ? { soft: true } : {}), ...(g.river ? { river: g.river } : {}), ...(g.wheel ? { wheel: g.wheel } : {}) };
        gaps.push(g0);
        // (or by the stage's brief, GraphBrief.pits: every section pit past the row's clearStart, with no mark on the section)
        const bp = M.graphs?.briefs?.[budget.id]?.pits, byBrief = (bp === 'hurt' || (bp === 'lesson' && !!M.hurtFloor && (tpl.teaches === M.hurtFloor.lesson || !!tpl.uses?.includes(M.hurtFloor.lesson)))) && !!g.pit && !g.water && !g.putBack && !g.back && g0.x0 >= Math.max(SPAWN_X + (M.hurtFloor?.clearStart ?? 0), hurtFrom);
        if (g.river || g.wheel) {
          // (a river's water (place `river`), a wheel's sweep (place `wheel`): nothing under it, no pit, bough or stair; its zone takes a
          // fall, laid with its logs (its buckets) above)
        } else if (g.hurt || byBrief) {
          // (a hollow, a place marked `hurt`: the world's hurt floor, ONE marked piece at its row's depth under the lower lip, wall to wall,
          // no steps out, the banks either side reaching down to it; the zone over it, lip to lip, carries the floor's top as its hurt line.
          // Normal: a heart. Easy: soft. The depth is picked off the gap's x, so the roll's stream is the same with or without the mark)
          const H = M.hurtFloor;
          if (!H) throw new Error(`gen2 ${budget.id}: section ${tpl.id} lays a hurt place and the world's manifest has no hurtFloor row`);
          const look = g.floor ? M.hurtLooks?.[g.floor] : undefined;
          if (g.floor && !look) throw new Error(`gen2 ${budget.id}: section ${tpl.id} lays a hurt floor look '${g.floor}' the world's manifest has no hurtLooks row for`);
          const D = look?.depth ?? H.depth;
          // (a DOWN tower's bed lies within TOWER.see of its HIGHER lip, R-165.670 (the lead's ruling (ii), 12-02): the fall off that lip
          // into the hurt bed is in view (D46: no blind fall). Laid at the row's depth under the lower lip it lay 348 px under it on 3-1
          // seed 1 Normal (lips @927, @1121) and the end was owed a catch that roofed the bed. The depth is still picked off the gap's x)
          const deep = oy + g.lo + D[0] + (R(g0.x0) % (D[1] - D[0] + 1));
          const before = platforms.length, x0 = R(g0.x0), x1 = R(g0.x1), floor = R(tower && flow === 'down' ? Math.min(deep, oy + g.y + TOWER.see) : deep);
          // NO BED FLOATS (R-165.604 box 4, the lead 11/28): a hurt floor in a world with no pit painter of its own is laid as the world's
          // own shelf (mk 'branch': the shelf look its painted layer draws, protoArt.ts paintedPlatforms), with a bare shelf HURT_BASE_LIP
          // wide at its top either side, so the bed its art names (hurtBeds.ts, stood on the piece's top) lies on a ledge, never in the
          // air. As a bare 90 px block it was drawn by nothing: box 3's stills, a bed hanging mid-shaft.
          // WHATEVER ITS LIPS ARE (12-04): the shelf form was kept for a floor "no bank reaches", and a hurt gap between two stone
          // banks (a way down's own, hurt since 11-30) took the walled form instead: its banks stretched down to the floor and the
          // floor a bare block that only a pit painter draws (protoArt.ts drawGround skips a hurt floor), so in a world with none the
          // bed hung in an unpainted slot on every roll. Only a world WITH a pit painter lays the walled hollow (banks reaching down
          // to a floor its painter paints whole): it is laid as it was
          const shelf = !M.pitPainter;
          const banksAt = shelf ? [] : platforms.filter((q) => (Math.abs(q.x + q.width - x0) < 3 || Math.abs(q.x - x1) < 3) && q.y < floor && q.height >= 40);
          for (const q of banksAt) q.height = Math.max(q.height, floor + M.ground.bankH - q.y);
          const fp = shelf ? mk(x0, floor, x1 - x0, 'branch', 0) : mk(x0, floor, x1 - x0, 'block', M.ground.bankH, 'moss_stone');
          fp.pit = 'hurt';
          if (look) fp.floorArt = look.art;
          // (a world with no pit painter of its own (WorldManifest.pitPainter absent: World 3) names its hurt floor's art on the piece, so
          // the world-agnostic painter (hurtBeds.ts) keys on it, never on a world number; Easy's soft hollow takes the world's 'easy' look
          // when it names one (World 3's moss, 3-1.md :30). World 1's painter draws its own: its pieces are as they were)
          else if (!M.pitPainter) fp.floorArt = (budget.difficulty === 'easy' ? M.hurtLooks?.easy ?? H : H).art;
          // (its lips: only where nothing solid stands at the bed's top already; a lip that cannot be laid leaves the bed short of its base,
          // which the NO BED FLOATS test names)
          if (shelf) for (const [a, b] of [[x0 - HURT_BASE_LIP, x0], [x1, x1 + HURT_BASE_LIP]] as const) {
            if (!platforms.some((q) => q !== fp && q.type === 'solid' && !q.broken && q.x < b && q.x + q.width > a && q.y < floor + 24 && q.y + q.height > floor - 4)) mk(a, floor, b - a, 'branch', 0);
          }
          heartFalls.push({ x0, x1, y: floor, ...(budget.difficulty === 'easy' ? { soft: true } : {}) });
          placed.seam.push(...platforms.slice(before));
        } else if (g.putBack) {
          // (a level block gap: nothing under it; a fall is set back on the take-off ledge, nothing lost: the engine's heart fall, soft)
          heartFalls.push({ x0: R(g0.x0), x1: R(g0.x1), soft: true });
        } else if (!tower && g.pit && !g.water) {
          const before = platforms.length;
          // (a world with `heartFalls` (World 8, Matt 2026-10-31): on Normal a missed swing or glide (a gap with `back`: under a liana or a
          // glide) costs a heart and sets him back on the ledge he left, no pit under it; Easy's stay soft pits, the dark's stay soft)
          if (g.back && M.heartFalls && budget.pit !== 'soft' && !g.soft) heartFalls.push({ x0: R(g0.x0), x1: R(g0.x1) });
          else if (g.back) pitUnder(g0.x0, g0.x1, oy + g.back.lips[0], oy + g.back.lips[1], true, g.soft);
          else pitUnder(g0.x0, g0.x1, g0.y, g0.y, false, g.soft, g.shallow);
          placed.seam.push(...platforms.slice(before));
        } else if (tower && !g.water) {
          // (a tower's soft pit: a catch bough under the gap, one hop under its lower lip, lip to lip, when its lips are a hop apart or
          // less; under a taller step the lower ledge is the catch already)
          const cy = gapCatchY(g);
          if (cy !== undefined) placed.seam.push(mk(g0.x0, oy + cy, g0.x1 - g0.x0, 'branch', 0));
        } else if (!g.water && FR?.catchDrop) {
          const before = platforms.length;
          // (under the gap's LOWER lip, as a join's is: hung under the upper one it was a step down onto the lower bough, Roll A 11-05)
          catchUnder(g0.x0, g0.x1, oy + g.lo);
          placed.seam.push(...platforms.slice(before));
        }
      }
      // (a HURT SHELF, R-165.604 (b), 3-1.md :30: an `over` shelf marked hurt, off the route. Its top is the world's hurt floor, laid as a
      // tower hollow's bed is (NO BED FLOATS above): the shelf keeps its own look (the world's shelf, the piece's shape), names its bed's
      // art where the world has no pit painter (Easy: its 'easy' look), a bare lip HURT_BASE_LIP wide either side where nothing solid
      // stands, and the zone over it, end to end, carries its top as the hurt line. Normal: a heart. Easy: soft)
      for (const fp of shelves) {
        const H = M.hurtFloor;
        if (!H) throw new Error(`gen2 ${budget.id}: section ${tpl.id} lays a hurt shelf and the world's manifest has no hurtFloor row`);
        const before = platforms.length, x0 = fp.x, x1 = fp.x + fp.width;
        fp.pit = 'hurt';
        if (!M.pitPainter) fp.floorArt = (budget.difficulty === 'easy' ? M.hurtLooks?.easy ?? H : H).art;
        for (const [a, b] of [[x0 - HURT_BASE_LIP, x0], [x1, x1 + HURT_BASE_LIP]] as const) {
          if (!platforms.some((q) => q !== fp && q.type === 'solid' && !q.broken && q.x < b && q.x + q.width > a && q.y < fp.y + 24 && q.y + q.height > fp.y - 4)) mk(a, fp.y, b - a, 'branch', 0);
        }
        heartFalls.push({ x0, x1, y: fp.y, ...(budget.difficulty === 'easy' ? { soft: true } : {}) });
        placed.seam.push(...platforms.slice(before));
      }
      // the sockets, bound to their piece (t along its top, dn above it)
      for (const s of L.sockets) {
        const p = pieceOf(s.on);
        const t0 = Math.max(0, Math.min(1, roll(srng, s.t)));
        const t = mirrored !== leftward ? 1 - t0 : t0;
        // (a socket at the foot of a SPUR's far bank (t 0) is on its dead-end stone, which stands against that foot out of his reach:
        // Dot's line there is said as he stands on the stone, FIX-22)
        const spur = t0 === 0 ? spurAt.get(s.on) : undefined;
        // (an enemy socket's patch bound, in world x: its ends flip with the section as t does)
        const pb = s.patch && (mirrored !== leftward ? [1 - s.patch[1], 1 - s.patch[0]] : s.patch);
        placed.sockets.push({ socket: s, x: spur ? R(spur.x) : R(p.x + t * p.width), y: spur ? R(spur.y - (s.dn ?? 0)) : R(p.y - (s.dn ?? 0)), piece: p, ...(pb ? { patch: [R(p.x + pb[0] * p.width), R(p.x + pb[1] * p.width)] as [number, number] } : {}) });
      }
      if (tpl.room) placed.room = placeRoom(tpl.room, placed.uid, (k) => pieceOf(k).id, (k) => {
        // (a vine a room's piece names is the kit's: a ladder rolled up, a sapling, a silk line; levelCheck leaves it to the room's check)
        const v = placed.vines.find((q) => q.key === k)?.vine;
        if (v) Object.assign(v, { kit: true, swaySpeed: 0 });
        return v?.id;
      });
      // its zones, over its placed pieces (their numbers from the slot's stream, after everything else it rolls)
      for (const z of tpl.zones ?? []) {
        if (z.kind === 'tide') {
          const mud = pieceOf(z.on);
          const warn = Math.max(0.9, z.warn ?? TIDE.warn);
          const active = Math.min(3, z.active ?? TIDE.active);
          // (the low spell outlasts the walk across, with the rise to spare: levelCheck's rule, by construction)
          const low = Math.max(2, roll(srng, z.low ?? TIDE.low), tideCrossTime(mud.width) - warn + 0.2);
          const period = low + warn + active;
          zones.push({ kind: 'tide', x0: mud.x, x1: mud.x + mud.width, top: mud.y - 210, bottom: mud.y + 14, baseY: mud.y, dir: -1, period, warn, active, offset: R(srng() * period * 10) / 10, force: z.force ?? TIDE.force });
          placed.beats.push({ x: mud.x, letter: 'S' });
        } else if (z.kind === 'moon') {
          // (World 3's moon over its steps: moon.ts layMoon marks them moonflowers; the beam's clock is the stage's own, from t 0)
          // (the steps are laid here, exactly, over the far end of their stone: laid leftward, its near end, going up and left)
          const foot = pieceOf(z.on);
          const dir = mirrored !== leftward ? -1 : 1;
          const steps = Array.from({ length: z.n }, (_, i) => mk(dir > 0 ? foot.x + foot.width - (z.n - i) * z.step : foot.x + (z.n - 1 - i) * z.step, foot.y - (i + 1) * z.rise, z.w, 'stone', 22));
          const m = layMoon(steps, z.band, z.far ?? 0, dir);
          zones.push({ kind: 'moon', x0: R(m.x0), x1: R(m.x1), top: R(m.top), bottom: R(m.bottom), baseY: R(m.bottom), dir: 1, period: 0, warn: 0, active: 0, offset: 0, force: 0, moon: m.moon });
          placed.beats.push({ x: R(m.x0), letter: 'S' });
        } else if (z.kind === 'spore') {
          // (World 3's puff on its piece: gen2/spore.ts, on zones.ts SPORE's beat)
          const shelf = pieceOf(z.on);
          // (a span is a share of its piece: it flips with the section as its sockets and patch bounds do (above), or the cloud lands on
          //  the far side of its patch on a mirrored or leftward lay, ENG-LURE-c)
          zones.push(sporeZoneOn(shelf, z.span && mirrored !== leftward ? { ...z, span: [1 - z.span[1], 1 - z.span[0]] } : z, srng));
          placed.beats.push({ x: shelf.x, letter: 'S' });
        } else if (z.kind === 'wind') {
          // (the gap before `on`: from the piece it is laid after to `on` itself, a pad over each lip as the old generator's gusts)
          const spec = tpl.pieces.find((pc) => pc.key === z.on);
          const after = spec && 'after' in spec.place ? pieceOf(spec.place.after) : null;
          const land = pieceOf(z.on);
          if (after) {
            const lipY = Math.min(after.y, land.y);
            const active = Math.min(2.4, z.active ?? 2.2);
            const idle = Math.max(2, roll(srng, z.idle ?? [2.6, 3.2]));
            const warn = 1.1;
            const period = idle + warn + active;
            const [x0, x1] = mirrored ? [land.x + land.width, after.x] : [after.x + after.width, land.x];
            // (the way he travels, mirrored or not: a mirrored section is still played left to right)
            const dir = ((z.dir ?? 1) * (leftward ? -1 : 1)) as 1 | -1;
            zones.push({ kind: 'wind', x0: R(Math.min(x0, x1) - 140), x1: R(Math.max(x0, x1) + 140), top: lipY - 260, bottom: lipY + 80, baseY: lipY, dir, period, warn, active, offset: R(srng() * period * 10) / 10, force: Math.min(160, z.force ?? 110) });
          }
        }
      }
      // (its crumbling tiles, one crumble zone over them: levelCheck's tile rules hold inside it, and nothing stands in it; it ends at
      // the tiles' underside, so the hall walked under them is not in it)
      const tiles = placed.pieces.filter((pp) => pp.platform.type === 'fragile' && pp.platform.crumbleAfter !== undefined).map((pp) => pp.platform);
      if (tiles.length) {
        const x0 = Math.min(...tiles.map((t) => t.x));
        const x1 = Math.max(...tiles.map((t) => t.x + t.width));
        const top = Math.min(...tiles.map((t) => t.y));
        const low = Math.max(...tiles.map((t) => t.y));
        zones.push({ kind: 'crumble', x0, x1, top: top - 200, bottom: low + CRUMBLE_H, baseY: low, dir: 1, period: 1, warn: 0, active: 1, offset: 0, force: 0 });
      }
      for (const g of L.gaps) placed.beats.push({ x: ox + g.x0, letter: 'J' });
      for (const lp of L.pieces) if (lp.hop) placed.beats.push({ x: ox + lp.x, letter: 'h' });
      // (a swing or a climb is a world move)
      for (const lp of L.pieces) if (lp.hang) placed.beats.push({ x: ox + lp.x, letter: 'V' });
      placed.beats.sort((a, b) => a.x - b.x);
      if (dx > 0) placed.beats.unshift({ x: cur.x, letter: 'J' });
      else if (join === 'step') placed.beats.unshift({ x: cur.x, letter: 'h' });
      placed.seconds = sectionSeconds(L, tpl, budget) + dx / budget.walkSpeed;
      // (a tower's storey, the time model per beat: its walk, and every climb at the engine's climb speed with the grab and the step
      // off: the turn's vine before it and the section's own)
      if (tower) {
        if (climbed) { placed.seconds += climbed / TIME.climbSpeed + TIME.climbOverhead; placed.beats.unshift({ x: turns[turns.length - 1].x, letter: 'V' }); }
        for (const lp of L.pieces) if (lp.hang?.kind === 'vine') placed.seconds += lp.h / TIME.climbSpeed + TIME.climbOverhead;
      }
      secs += placed.seconds;
      sections.push(placed);
      if (!tower) corridorOf.set(placed.uid, [ctop, cbot]);
      if (M.creak && tpl.teaches === M.creak.lesson) creakTaught = true;
      // (a slot filled past its rule keeps its note with the plan, so a kept slot still says so)
      const loose = fixed ? fixed.loose : lastLoose;
      plan.push({ template: tpl.id, mirrored, node: n.id, join, ...(Object.keys(L.versions).length ? { versions: L.versions } : {}), ...(salt ? { salt } : {}), ...(loose ? { loose } : {}) });
      cool.use(tpl.id);
      used.set(tpl.id, (used.get(tpl.id) ?? 0) + 1);
      if (must.some((r) => r.section === tpl.id)) placedReq.add(tpl.id);
      if (tpl.teaches) taught.add(tpl.teaches);
      const exitP = pieceOf(L.exit.piece);
      cur = { x: ox + L.exit.x, y: oy + L.exit.y, kind: L.exit.kind, piece: exitP };
      // (a DESIGNED drop, SectionTemplate.drop: its landing is the run's ground from here, the corridor and the banks' foot measured from
      // it, as a run leg's are from where it begins; its own exit is judged in that corridor. Its view is judged once all is laid)
      if (!tower && tpl.drop !== undefined) {
        gy = cur.y;
        ctop = gy - (M.ground.y - M.corridor.top);
        cbot = gy + (M.corridor.bottom - M.ground.y);
        baseline = cbot + M.ground.bankH;
        corridorOf.set(placed.uid, [ctop, cbot]);
        drops.push({ uid: placed.uid, id: tpl.id, px: tpl.drop, top: pieceOf(tpl.entry.piece), floor: exitP });
      }
      // (a safe start, M.safeStart: the runway and the start section's ground, unbroken from the spawn; a plain bank after the start
      // for what they leave short, so the next section's first gap or animal is past it)
      if (!tower && n.phase === 'start' && M.safeStart && cur.kind === 'ground') {
        let reach = SPAWN_X;
        for (const p of platforms.filter((q) => q.type !== 'fragile' && q.type !== 'bouncy' && q.y >= runway.y - 400 && q.y <= runway.y + 60).sort((a, b) => a.x - b.x)) {
          if (p.x > reach + 1) break;
          reach = Math.max(reach, p.x + p.width);
        }
        const short = SPAWN_X + M.safeStart + 40 - cur.x;
        if (reach >= cur.x - 1 && short > 0) {
          const fill = mk(cur.x, cur.y, short, 'bank', 0);
          placed.x1 = Math.max(placed.x1, fill.x + fill.width);
          cur = { x: fill.x + fill.width, y: fill.y, kind: 'ground', piece: fill };
          secs += short / budget.walkSpeed;
          placed.seconds += short / budget.walkSpeed;
        }
      }
      // (a fork is one two-road section and the H node its one find, in every mode, as the arrival and the exit are one each)
      if (n.phase === 'start' || n.phase === 'goal' || n.job === 'fork' || n.job === 'reward') break;
    }
    if (riseFor !== undefined) {
      rise.push({ node: n.id, to: R(riseFor), exitY: R(cur.y) });
      // (as laid, not as estimated: a section's exit is chosen on its median lay, so a lay that ends short of the rise fails by name)
      const last = plan[plan.length - 1];
      if (cur.y > riseFor - 20 && last && last.node === n.id && !last.loose) last.loose = `${n.id} ${n.job}: the late rise ended at y ${R(cur.y)}, not 20 px above y ${R(riseFor)} (V19)`;
    }
  }
  // (a rolled graph's required section that found no node FAILS the roll with why, never an exception: the missing piece named, Law 22)
  const missing: string[] = [];
  for (const r of must) {
    if (placedReq.has(r.section)) continue;
    if (!graph.id) throw new Error(`gen2 ${budget.id}: the required section ${r.section} fits no node of the stage${r.phase ? ` (${r.phase})` : ''}`);
    const t = byId.get(r.section);
    const untaught = (t?.uses ?? []).filter((m) => !taught.has(m) && t?.teaches !== m);
    missing.push(`the required section ${r.section} fits no node${untaught.length ? `: ${untaught.join(', ')} never taught (no teach section for it was laid)` : ''}`);
  }
  // the shrine's bank (a walk on from the last section)
  // (a tower: going up, the summit's ledge, one storey over the last; going down, the tower's floor, wall to wall under everything,
  // reached by the last vine. An ascent's floor is its runway, the arrival laid on it, and plain ground out to both walls)
  let shrine: Platform, exitX: number, floorY = floorAt;
  if (tower) {
    const seam: Platform[] = [];
    const at = towerJoin({ x0: 0, x1: TOWER.summit, low: M.ground.bankH, high: 0 }, { toFloor: flow === 'down', seam, what: 'the shrine ledge' });
    if (flow === 'up') {
      shrine = mk(at.way > 0 ? at.ox : at.ox - TOWER.summit, at.oy, TOWER.summit, 'bank', 0);
      // (a column of a stage of legs has its floor already, laid where it began)
      if (!routed) {
        const low = platforms.filter((q) => q.y >= M.ground.y - 1 && q.type === 'solid');
        const a = Math.min(...low.map((q) => q.x)), b = Math.max(...low.map((q) => q.x + q.width));
        storeyNow = 0;
        if (b < TW) mk(b, M.ground.y, TW - b, 'bank', 0);
        if (a > 0) mk(0, M.ground.y, a, 'bank', 0);
        storeyNow = turns.length;
      }
    } else {
      floorY = at.oy;
      shrine = mk(frame.x0, at.oy, TW, 'bank', 0);
    }
    // (the totem: on the summit's ledge going up. Going down the engine stops him just past the shrine on the side away from the
    // start (stageModes.ts down, rules.ts SHRINE_STOP), at every height: so the shrine stands at the far wall, where that stop is the wall)
    exitX = flow === 'down' ? frame.x1 - 20 - SHRINE_STOP : R(Math.max(frame.x0 + TOWER.wall + 60, Math.min(frame.x1 - TOWER.wall - 60, at.ox + at.way * TOWER.totem)));
    // (the catch boughs its open ends are owed, tower.ts towerCatches: laid with the section whose piece they hang under)
    layCatches(floorY);
    if (sections.length) { const last = sections[sections.length - 1]; last.seam.push(...seam); last.seconds += at.climbed / TIME.climbSpeed + TIME.climbOverhead; }
    cur = { x: exitX, y: at.oy, kind: 'ground', piece: shrine };
    // (a stage of legs that ends in a column: its walls, with no way out but the totem)
    if (routed) closeColumn(legK, Math.min(at.oy, ...platforms.slice(mark.p).map((q) => q.y)), floorY);
  } else {
    shrine = mk(cur.x, cur.y, SHRINE_BANK, 'bank', 0);
    exitX = R(shrine.x + 300);
    // (a stage of legs that ends on a run leg: laid left, the shrine and the totem are mirrored with it)
    if (routed) { const sum = leftSum; endLeg(legK); if (sum !== undefined) exitX = sum - exitX; }
  }
  // (the start's back (ENG-27): a stage of legs whose later leg lies beyond where its first run leg begins (a leg laid back left, past the
  // start) has no level edge behind the spawn. A wall stands there, as a mid-stage column's does (legs.ts WALL), from over the first leg to
  // its foot: he leaves the start only the way the stage goes, never by dropping off its back onto the leg below (the toy's first bot ran
  // left off the spawn, fell onto the home leg and walked to the shrine, the out leg and the column never entered)
  const first = laidLegs[0];
  if (routed && first && !upOrDown(first.travel)) {
    const back = first.travel === 'right' ? -1 : 1;
    if (laidLegs.slice(1).some((g) => (back < 0 ? g.x0 < first.x0 - 1 : g.x1 > first.x1 + 1))) {
      const top = first.y0 - WALL.over;
      const w = mk(back < 0 ? first.x0 - WALL.w : first.x1, top, WALL.w, 'block', first.y1 - top, M.tower?.wall ?? M.ground.style);
      wallIds.add(w.id);
      sections[first.i0]?.seam.push(w);
    }
  }
  clearClimbs(vines, platforms);
  // (going down, a climb vine stops on the highest wood across it, a landing on the way down: a turn's drop is past TOWER.see, so the
  //  catch owed under the end its vine hangs from lay across the vine (tower.ts stopVines; the lead's ruling (b), ENG-DOWNBOT))
  if (!routed) { if (flow === 'down') stopVines(vines, platforms); }
  else for (const g of laidLegs) if (g.travel === 'down') stopVines(vines.filter((v) => v.x > g.x0 && v.x < g.x1 && v.bottomY > g.y0 && v.topY < g.y1 + 1), platforms.filter((q) => q.x < g.x1 && q.x + q.width > g.x0));
  // (a turn's x is its vine's, where clearClimbs left it)
  for (const t of turns) t.x = t.vine.x;
  // (a stage of legs: a leg laid left may run past x 0, so the whole stage is moved right until it begins at x 0, and its width and
  // foot are those of everything laid)
  // (every swing moon is the one beam, between its stairs: moon.ts oneBeam; the layout is laid, the shifts below move it whole)
  oneBeam(zones);
  let spawnX = firstLeft ? RUNWAY - SPAWN_X : SPAWN_X;
  if (routed) {
    const right = R(Math.max(0, -Math.min(...platforms.map((q) => q.x), ...vines.map((v) => v.x - 40))));
    if (right > 0) {
      if (sections.some((q) => q.room)) throw new Error(`gen2 ${budget.id}: a stage of legs that runs left of its start holds a puzzle room, which is not moved yet`);
      for (const q of platforms) q.x += right;
      for (const v of new Set([...vines, ...sections.flatMap((q) => q.vines.map((e) => e.vine))])) v.x += right;
      for (const r of ropes) { r.x0 += right; r.x1 += right; }
      // (a river's water, and each log's window: its platform moved with the rest)
      for (const r of rivers) { r.x0 += right; r.x1 += right; if (r.safe) r.safe.backX += right; if (r.spur) r.spur.x += right; }
      for (const q of platforms) if (q.drift) { q.drift.x0 += right; q.drift.x1 += right; }
      // (a water wheel's axle: its buckets moved with the rest, and the piece turns them round it)
      for (const w of stageWheels(platforms)) w.cx += right;
      for (const o of [...gaps, ...asks, ...heartFalls]) { o.x0 += right; o.x1 += right; }
      for (const z of zones) { z.x0 += right; z.x1 += right; if (z.emit) z.emit = z.emit.map((x) => x + right); for (const l of z.lights ?? []) l.x += right; if (z.moon) moveMoon(z.moon, right, 0); }
      for (const q of sections) {
        q.entry.x += right; q.exit.x += right; q.x0 += right; q.x1 += right;
        for (const k of q.sockets) k.x += right;
        for (const b of q.beats) b.x += right;
        for (const e of q.vines) if (e.gap) e.gap = [e.gap[0] + right, e.gap[1] + right];
      }
      for (const t of turns) t.x += right;
      for (const g of laidLegs) { g.x0 += right; g.x1 += right; if (g.frame) { g.frame.x0 += right; g.frame.x1 += right; } }
      cur.x += right;
      exitX += right;
      spawnX += right;
    }
  }
  // (the blocks: a teach or a test section's block pieces, as laid, for the place rule in the check)
  const nodeJob = new Map(graph.nodes.map((n) => [n.id, n.job]));
  const blocks = graph.id
    ? sections.flatMap((sec) => {
        const job = nodeJob.get(sec.node);
        if (job !== 'teach' && job !== 'test') return [];
        const tpl = byId.get(sec.template);
        const all = [...(tpl?.pieces ?? []), ...(tpl?.subBlocks ?? []).flatMap((sb) => sb.versions.flatMap((v) => v.pieces))];
        return all.filter((pc) => pc.block).flatMap((pc) => {
          const laidPc = sec.pieces.find((q) => q.key === pc.key);
          return laidPc ? [{ uid: sec.uid, key: pc.key, kind: pc.block!, landing: laidPc.platform }] : [];
        });
      })
    : [];
  // (a stage of legs: each run leg's sections against the corridor at that leg's own ground; a column has no corridor)
  const strays = !graph.id ? [] : routed
    ? sections.filter((q) => { const c = corridorOf.get(q.uid); return !!c && (q.exit.y < c[0] - 20 || q.exit.y > c[1] + 20); }).map((q) => ({ uid: q.uid, y: Math.round(q.exit.y) }))
    : !tower ? sections.filter((q) => { const c = corridorOf.get(q.uid) ?? [ctop, cbot]; return q.exit.y < c[0] - 20 || q.exit.y > c[1] + 20; }).map((q) => ({ uid: q.uid, y: Math.round(q.exit.y) })) : [];
  let shiftedDown = 0;
  // (a rolled graph's stage that climbs above the camera's reach is moved down whole: the camera never scrolls above y 0, so its highest
  // platform, vine, rope or socket is brought to CAMERA_TOP, where the shipped stages keep theirs (290-335 px), with room for a pickup
  // above it. Everything laid moves together; what is placed later (pickups, creatures, dressing, the totem) reads the moved pieces)
  if (graph.id || tower || routed) {
    // (a puzzle room's own pieces, laid later from its anchors, reach `above` over its left anchor's platform: they count too)
    const byPid = new Map(platforms.map((p) => [p.id, p]));
    const roomTops = sections.flatMap((q) => (q.room && byPid.get(q.room.left.on) ? [byPid.get(q.room.left.on)!.y - q.room.above] : []));
    const tops = [...platforms.map((p) => p.y), ...vines.map((v) => v.topY), ...ropes.map((r) => r.y), ...sections.flatMap((q) => q.sockets.map((k) => k.y)), ...roomTops];
    const down = tops.length ? Math.max(0, R(CAMERA_TOP - Math.min(...tops))) : 0;
    if (down > 0) {
      // (a puzzle room is anchored to its platforms by id, puzzleKit Anchor: it moves with them)
      for (const p of platforms) p.y += down;
      for (const v of new Set([...vines, ...sections.flatMap((q) => q.vines.map((e) => e.vine))])) { v.topY += down; v.bottomY += down; }
      // (a rope's two ends, the tops of the ledges it is hung between, move with it: left behind, they read 34 px over the ledges on a
      //  roll the shift moved, and whatever asks where a rope's ledge is (the level check, the engine's own jump from it) was wrong)
      for (const r of ropes) { r.y += down; r.g0 += down; r.g1 += down; }
      // (a river's surface and where a splash sets him back (and a spur's stone, FIX-22: left behind, the bots never stood on it), and each
      // log's float line: its platform moved with the rest)
      for (const r of rivers) { r.surfaceY += down; if (r.safe) r.safe.backY += down; if (r.spur) r.spur.y += down; if (r.floodMark) r.floodMark.lip += down; }
      for (const q of platforms) if (q.drift) q.drift.baseY += down;
      for (const w of stageWheels(platforms)) w.cy += down;
      for (const g of gaps) g.y += down;
      for (const k of asks) { k.yTake += down; k.yLand += down; }
      for (const z of zones) { z.top += down; z.bottom += down; z.baseY += down; for (const l of z.lights ?? []) l.y += down; if (z.moon) moveMoon(z.moon, 0, down); }
      // (a hollow's hurt line is its floor's top: it moves with the floor (found on 1-1's sections, briefPits.test.ts: the line stood
      // `down` px over the floor on every rolled stage, which is every World 1 stage))
      for (const z of heartFalls) if (z.y !== undefined) z.y += down;
      for (const q of sections) {
        q.entry.y += down;
        q.exit.y += down;
        for (const k of q.sockets) k.y += down;
      }
      cur.y += down;
      floorY += down;
      for (const t of turns) { t.from += down; t.to += down; }
      for (const g of laidLegs) { g.y0 += down; g.y1 += down; if (g.floorY !== undefined) g.floorY += down; if (g.ground !== undefined) g.ground += down; }
      shiftedDown = down;
    }
  }
  // (R-165.246, ENG-16H: no soft pit's floor ends at a hole: under a perch beside it, it reaches the next earth, pitHoleFill, as ONE piece
  // (INT-10b, joinPitFloors). Once the stage is laid, for the earth on either side may come with the next section; before the settle,
  // which reads each stone's ground. A floor taken into another leaves its section's seam; each join's wall goes in the join's section)
  {
    const { gone, walls } = joinPitFloors(platforms, pitFloors, (x) => gaps.find((g) => Math.abs(g.x1 - x) <= 4)?.y, riseCap(false, 1, budget) * PIT.hop, M.ground.bankH);
    for (const p of gone) for (const q of sections) { const k = q.seam.indexOf(p); if (k >= 0) q.seam.splice(k, 1); }
    for (const w of walls) sections.find((q) => w.mid >= q.x0 && w.mid <= q.x1)?.seam.push(mk(w.x, w.y, w.w, 'block', w.h + M.ground.bankH, 'moss_stone'));
  }
  // (R-165.226: each piece drawn on its own ground, the world's settle (World 1: a stone kept back from its lip by its painted margin).
  // A moved piece takes what stands on it and the jumps that start or end at its edges with it; the checks below and the verdicts read
  // the moved stage. One it cannot settle names its section, which the check swaps)
  const unsettled: NonNullable<Laid['unsettled']> = [];
  for (const { p, dx } of kit.settle?.(platforms) ?? []) {
    const mid = p.x + p.width / 2;
    if (Number.isNaN(dx)) {
      const sec = sections.find((q) => mid >= q.x0 && mid <= q.x1) ?? sections.find((q) => q.x0 > mid);
      if (sec) unsettled.push({ uid: sec.uid, x: R(mid) });
      continue;
    }
    if (!dx) continue;
    const e0 = p.x, e1 = p.x + p.width;
    for (const k of asks) {
      if (Math.abs(k.yTake - p.y) <= 1 && (Math.abs(k.x0 - e0) <= 1 || Math.abs(k.x0 - e1) <= 1)) k.x0 += dx;
      if (Math.abs(k.yLand - p.y) <= 1 && (Math.abs(k.x1 - e0) <= 1 || Math.abs(k.x1 - e1) <= 1)) k.x1 += dx;
    }
    for (const q of sections) for (const k of q.sockets) if (k.piece === p) k.x += dx;
    p.x += dx;
  }
  return {
    sections,
    ...(missing.length ? { missing } : {}),
    ...(unsettled.length ? { unsettled } : {}),
    ...(blocks.length ? { blocks } : {}),
    ...(strays.length ? { strays } : {}),
    ...(drops.length ? { drops } : {}),
    ...(plan.some((p) => p.loose) ? { loosened: plan.flatMap((p, k) => (p.loose ? [`slot ${k + 1} (${p.loose})`] : [])) } : {}),
    plan,
    platforms,
    gaps,
    asks,
    spawn: { x: spawnX, y: runway.y, piece: runway },
    exit: { x: exitX, y: shrine.y, piece: shrine },
    vines,
    ropes,
    ...(roots.length ? { roots } : {}),
    rivers,
    ...(riverPetals.length ? { riverPetals } : {}),
    ...(padClocks.length ? { padClocks } : {}),
    zones,
    heartFalls,
    ...(rise.length ? { rise } : {}),
    width: routed ? R(Math.max(...platforms.map((q) => q.x + q.width)) + 40) : tower ? TW : R(shrine.x + shrine.width + 40),
    bottom: routed ? R(Math.max(...platforms.map((q) => q.y + q.height))) : flow === 'down' ? floorY + M.ground.bankH : baseline + shiftedDown,
    ...(routed
      ? { tower: { flow: 'legs' as const, legs: laidLegs.map(({ t0, t1, ...g }) => ({ ...g, ...(g.frame ? { turns: turns.slice(t0, t1).map(({ x, from, to }) => ({ x, from, to })) } : {}) })), width: TW, floorY: Math.max(floorY + shiftedDown * 0, ...laidLegs.map((g) => g.floorY ?? -Infinity)), turns: turns.map(({ x, from, to, turned }) => ({ x, from, to, turned })), runouts, ...(sealedIds.size ? { sealed: [...sealedIds], gates: [...sealedIds].map((id) => ({ id, own: (gateSec.get(id)?.pieces ?? []).map((pp) => pp.platform.id) })), lay: [...layIds] } : {}) } }
      : tower && vertical(flow) ? { tower: { flow, width: TW, floorY, turns: turns.map(({ x, from, to, turned }) => ({ x, from, to, turned })), runouts, ...(sealedIds.size ? { sealed: [...sealedIds], gates: [...sealedIds].map((id) => ({ id, own: (gateSec.get(id)?.pieces ?? []).map((pp) => pp.platform.id) })), lay: [...layIds] } : {}) } } : {}),
    nextId: pid,
    ...(themeShare < 1 ? { theme: M.sections.filter((t) => near.get(t.id)! < themeShare).map((t) => t.id) } : {}),
  };
}

/**
 * A soft pit's way out (§2 "every dip has a one-jump way out"; Easy's jumps keep the kid bot at 85%+): each rise out at most `hop` of
 * the plain jump's rise limit, every step's tread at least `tread` px (a kid's thumb lands on it; the inspector calls a landing under
 * 90 px narrow) and at most `maxTread`, with `floor` px of floor left before the first step to stand on. Under a liana the perch's face
 * stands at least `face` px more than a double jump over the floor (the engine's hoist over a lip is 26 px), so a fall never walks
 * or jumps out forward to the perch: the swing stays the way over.
 */
/** `wade`: a hollow he is meant to walk THROUGH and back (a free rope's): its floor at most this far under its lips, a TAP's climb
 *  (a tap rises 81-87 px), so nobody who has not learned to hold a jump is kept in it */
export const PIT = { hop: 0.85, tread: 100, maxTread: 140, floor: 60, face: 40, wade: 60 } as const;

/**
 * Where a soft pit's floor and its steps go, for a gap [x0, x1] between a near lip at `lipY` and a far lip at `farY` (world y, down):
 * the floor `depth` px under the lower lip, and steps up the far wall's foot, each rise at most `hop` px (one plain jump). A gap too
 * narrow for the steps that depth needs (each PIT.tread wide, PIT.floor of floor before them) gets as many as fit, and its floor is
 * raised to what they climb: a single-jump pit (60-145 px) has no room for a step, so its floor lies one hop under the far lip and
 * the far bank is the way out. Steps are stacked blocks against the far wall, each running to x1 (`x`, `w`: the block; its tread is
 * the part not under the next one up).
 */
export function pitSteps(x0: number, x1: number, lipY: number, farY: number, depth: number, hop: number, maxTread: number = PIT.maxTread): { floor: number; steps: Array<{ x: number; top: number; w: number }> } {
  const W = x1 - x0;
  const lower = Math.max(lipY, farY);
  const deep = lower + depth;
  const want = Math.max(0, Math.ceil((deep - farY) / hop - 1e-9) - 1);
  const fit = Math.max(0, Math.floor((W - PIT.floor) / PIT.tread));
  const n = Math.min(want, fit);
  // (never above the lower lip: the floor still catches a fall)
  const floor = Math.max(lower + 1, Math.min(deep, farY + hop * (n + 1)));
  const rise = (floor - farY) / (n + 1);
  const tread = n ? Math.min(maxTread, (W - PIT.floor) / n) : 0;
  const steps = [];
  for (let k = 1; k <= n; k++) steps.push({ x: x1 - tread * (n - k + 1), top: floor - rise * k, w: tread * (n - k + 1) });
  return { floor, steps };
}

/** does a section hold a block piece (NODES §8.7), in its own pieces or any sub-block version's */
function hasBlock(t: SectionTemplate): boolean {
  return [...t.pieces, ...(t.subBlocks ?? []).flatMap((b) => b.versions.flatMap((v) => v.pieces))].some((p) => !!p.block);
}

/**
 * The moves a section's hanging pieces ask for (its own pieces and every sub-block version's): a liana swings, a vine climbs, and a
 * roof root (place 'root': shape 'vine', but laid as a Rope he creeps along hand over hand, never climbed up or down) asks the rope's
 * move. Read by its PLACE before its shape: the root's 'vine' shape is its draw family, not a climb (ENG-ROOT box 2: a root row was
 * refused from every pool on a kit without 'climb', and on one with it would have been let in without 'rope').
 */
function hangsNeed(t: SectionTemplate): Move[] {
  const pieces = [...t.pieces, ...(t.subBlocks ?? []).flatMap((b) => b.versions.flatMap((v) => v.pieces))];
  const roots = pieces.filter((p) => p.place.kind === 'root');
  const shapes = new Set(pieces.filter((p) => !roots.includes(p)).map((p) => p.shape));
  return [...(shapes.has('liana') ? (['swing'] as const) : []), ...(shapes.has('vine') ? (['climb'] as const) : []), ...(roots.length ? (['rope'] as const) : [])];
}

/**
 * The soft pit under a liana, from the swing's ledge (its top `lipY`, its end x0) to the perch (`farY`, at x1): deep enough that the
 * perch's face stands PIT.face px more than a double jump over the floor, and its steps (PIT.tread each, the narrowest the rule allows,
 * so the stair keeps back from the perch) climb back up the near wall to the swing's ledge: pitSteps laid toward the near lip, mirrored.
 */
export function backPit(x0: number, x1: number, lipY: number, farY: number, pitDepth: number, hop: number): { floor: number; steps: Array<{ x: number; top: number; w: number }> } {
  const depth = Math.max(pitDepth, farY + DOUBLE_RISE + PIT.face - Math.max(lipY, farY));
  const out = pitSteps(x0, x1, farY, lipY, depth, hop, PIT.tread);
  return { floor: out.floor, steps: out.steps.map((s) => ({ ...s, x: x0 + x1 - (s.x + s.w) })) };
}

// (how far a climbing vine stands out in front of the face of the bough it leads up to: vineTop.ts, where the engine's vault reads it)
export { CLIMB_CLEAR };

/**
 * Every climbing vine that stands on the face of a bough it leads up to (an `over` piece on a vine starts at the vine's x) is moved
 * CLIMB_CLEAR px out in front of it. The engine snaps Pokey to the vine's x, so on the face he hung 21 px inside the bough: climbing back
 * down and hopping off, he went up through its one-way top and fell out of the bottom of its body, a life (the first-timer bot, World 8,
 * 2026-10-29). The vault off the vine's top still lands on the bough.
 */
export function clearClimbs(vines: Vine[], platforms: readonly Platform[]): void {
  for (const v of vines) v.x = climbX(v, platforms);
}

/** a stage id's place in the game ('5-7' -> 507), for lessons taught by an earlier stage */
const stageOrder = (id: string) => {
  const [w, s] = id.split('-').map(Number);
  return (w || 0) * 100 + (s || 0);
};

/** a section's puzzle room in the world: its anchors on the placed platforms' ids, its piece ids (and their wires) made unique */
export function placeRoom(room: LocalRoomSpec, uid: string, idOf: (key: string) => number, vineOf?: (key: string) => number | undefined): RoomSpec {
  const a = (l: LocalAnchor): Anchor => ({ ...l, on: idOf(l.on) });
  const name = (id: string) => `${uid}-${id}`;
  const wire = (w: Wire): Wire => (typeof w === 'string' ? name(w) : 'all' in w ? { all: w.all.map(wire) } : 'any' in w ? { any: w.any.map(wire) } : { not: wire(w.not) });
  // (every field of PieceSpec that names another piece, and every one that is an anchor or a list of them: puzzleKit.ts)
  const REFS = ['source', 'for', 'with', 'by', 'into'] as const;
  const ANCHORS = ['at', 'to'] as const;
  const pieces = room.pieces.map((p) => {
    const q = { ...p, id: name(p.id) } as Record<string, unknown>;
    for (const k of ANCHORS) if (q[k] && typeof q[k] === 'object') q[k] = a(q[k] as LocalAnchor);
    if (Array.isArray(q.trough)) q.trough = (q.trough as LocalAnchor[]).map(a);
    for (const k of REFS) if (typeof q[k] === 'string') q[k] = name(q[k] as string);
    if ('open' in p && p.open !== undefined) q.open = wire(p.open);
    // (a ladder's, sapling's or silk line's vine: the section's vine piece, by key)
    if (typeof q.vine === 'string') q.vine = vineOf?.(q.vine as string) ?? q.vine;
    return q as unknown as PieceSpec;
  });
  return { ...room, id: name(room.id), left: a(room.left), right: a(room.right), beyond: a(room.beyond), ground: room.ground.map(idOf), pieces, exit: name(room.exit) };
}

// ───────────────────────────── pass 4: the sockets ─────────────────────────────

const FLOWER_UP = 34;
/** the least gap between two animals of a kind, and between any two interactive things (C2 R_min) */
const SAME_CREATURE = 420;
const ANY_APART = 120;

export interface Filled {
  enemies: Enemy[];
  collectibles: Collectible[];
  checkpoints: Array<{ x: number; y: number; reached: boolean }>;
  hints: StageHint[];
  fills: FilledSocket[];
  barren: Array<[number, number]>;
  extras: Record<string, unknown>;
}

/**
 * Pass 4. In order: flags (rests, and wherever 35 s passed without one), Dot's tips (the first time a mechanic is met), linked
 * source/receptor pairs (both or neither, A7), the other props (a bag per tag, a short cooldown so the same prop is not next to
 * itself; a prop with a threat, PropDef.threat, is paid from the section's threat budget like a creature, in socket order), creatures
 * (paid from each section's threat budget: the budget times its tension, 60% on Easy; patches kept clear of
 * the start's opening seconds and of every safe spot; then Poisson spacing over all of them), pickups, the quota items, and petal
 * arcs over the jumps. Every roll is made whether or not Easy then drops the piece, so Easy and Normal stay on the same streams.
 * `normalFoes` (Easy laying Normal's plan: keptFoes of Normal's stage): a creature socket holds only the creature Normal's spacing
 * kept there, so Easy's animals are a subset of Normal's (Easy's own rules, spacing and 60% cut then drop from that list).
 */
export function fillSockets(laid: Laid, budget: StageBudget, kit: WorldKit, seed: number, sink: StageSink, normalFoes?: ReadonlyMap<string, string>, hard?: ReadonlySet<string>, nodeAsks?: ReadonlyMap<string, NodeAsks>): Filled {
  const M = kit.manifest;
  const rows = castRows(M, budget.id);
  const rng = rngFor(seed, 17);
  const easy = budget.difficulty === 'easy';
  const fills: FilledSocket[] = [];
  const checkpoints: Filled['checkpoints'] = [];
  const hints: StageHint[] = [];
  const C = sink.collectibles;
  /** a flower's look from a spot (its own, or its row's first: a row or an arc of flowers is one species, stageQuality.test.ts) */
  const lookAt = (x: number, y: number) => M.flowers[Math.floor(rngFor(seed, 29, R(x), R(y))() * M.flowers.length)];
  /** the stage's brief (GraphBrief.petals, .offRoad: what its pickups are and where they may hang is the brief's, not a section's) */
  const brief = M.graphs?.briefs?.[budget.id];
  const flower = (x: number, y: number, rowLook?: (typeof M.flowers)[number], type: 'flower' | 'fruit' = 'flower') => {
    if (C.some((c) => Math.hypot(c.x - x, c.y - y) < 40)) return;
    // (its look from its own spot, not the shared stream: a flower skipped for overlapping must not move every roll after it)
    const look = rowLook ?? lookAt(x, y);
    C.push({ id: sink.nextCollectibleId(), type, botanicalVariant: look, x: R(x), y: R(y), collected: false, bobPhase: (x * 0.031) % 6.28 });
  };
  const tipsSaid = new Set<string>();
  const refuse = M.graphs?.briefs?.[budget.id]?.pick?.refuse;
  // (a tip in a section that TEACHES a mechanic is that lesson's line: laid as a teach line (StageHint.teach), whether or not the kit
  //  names it in teachTips. As a plain tip it waited out Tips' 30 s gap after the line before it and came ~1,900 px past the tall
  //  bank it teaches (seed 15050); a middle player's first two 1-1 runs never saw it (R-165.427, TEACH-11; tools/engine/teachFirstScan.ts))
  const teachSecs = new Set(M.sections.filter((t) => t.teaches).map((t) => t.id));
  // (lessons from earlier stages need no tip here)
  for (const [m, st] of Object.entries(M.lessons ?? {})) if (stageOrder(st) < stageOrder(budget.id)) tipsSaid.add(m);

  // flags: at the rests, wherever 35 s passed without one, and wherever the next section's end would leave more than FLAG_SPAN.max px
  // with none (a slow stealth stage's 35 s can be 6000 px). A flag goes in first, so it is a pad: the creatures' patches and the
  // top-up keep clear of it (the safe spots below), and a flag can always land
  // (the section the golden seed belongs to: the first laid section the manifest requires that holds a find socket)
  const reqIds = new Set((kit.manifest.required?.[budget.id] ?? []).map((r) => r.section));
  const seedHome = laid.sections.find((q) => reqIds.has(q.template) && q.sockets.some((k) => k.socket.role === 'find'))?.uid;
  let lastFlagT = 0;
  let t = 0;
  // (R-165.156 is fixed on the rolled pass below; this section pass, Worlds 5-8, 1-2 and 1-3, still takes a spot a mushroom or stone may
  // stand on: its own packet, with the curated seeds re-curated, the lead 11-12)
  const flagSpot = (s: PlacedSection): { x: number; piece: Platform } | null => {
    const lastX = checkpoints.at(-1)?.x ?? SPAWN_X;
    const ok = (x: number, piece: Platform | undefined): piece is Platform => !!piece && x - piece.x > 30 && piece.x + piece.width - x > 30 && x > lastX + 600 && !flagInZone(laid.zones, x, piece.y);
    const flagSock = s.sockets.find((k) => k.socket.role === 'flag');
    if (flagSock && ok(flagSock.x, flagSock.piece)) return { x: flagSock.x, piece: flagSock.piece };
    const exitPiece = s.pieces.find((p) => p.platform.y === s.exit.y && p.platform.x + p.platform.width >= s.exit.x - 1)?.platform;
    if (ok(s.exit.x - 80, exitPiece)) return { x: s.exit.x - 80, piece: exitPiece };
    // (else the rightmost wide main piece of the section, near its end, outside a room)
    if (s.room) return null;
    for (const p of [...s.pieces].filter((q) => q.main && q.platform.width >= FLAG_SPAN.pad).sort((a, b) => b.platform.x - a.platform.x)) {
      const x = p.platform.x + p.platform.width - FLAG_SPAN.pad / 2;
      if (ok(x, p.platform)) return { x, piece: p.platform };
    }
    return null;
  };
  laid.sections.forEach((s, i) => {
    t += s.seconds;
    if (s.phase === 'goal') return;
    const lastX = checkpoints.at(-1)?.x ?? SPAWN_X;
    const nextEnd = laid.sections[i + 1] && laid.sections[i + 1].phase !== 'goal' ? laid.sections[i + 1].exit.x : laid.exit.x;
    const due = t - lastFlagT > 35 || nextEnd - lastX > FLAG_SPAN.max - FLAG_SPAN.slack;
    if (s.phase !== 'rest' && !due) return;
    const at = flagSpot(s);
    if (!at) return;
    checkpoints.push({ x: R(at.x), y: at.piece.y, reached: false });
    lastFlagT = t;
  });
  // (no span past FLAG_SPAN.max: a section holds one flag, and its flag socket can stand near its start, so a span the rule above left
  // long, a slow start section and a long teach after it (1-1 seed 1: 5914 px), is split at the furthest wide main piece still in reach)
  const rolledFlags = !!kit.manifest.graphs?.briefs?.[budget.id];
  for (let guard = 0; guard < 40 && !rolledFlags; guard++) {
    const xs = [laid.spawn.x, ...checkpoints.map((c) => c.x).sort((a, b) => a - b), laid.exit.x];
    const k = xs.findIndex((x, i) => i > 0 && x - xs[i - 1] > FLAG_SPAN.max);
    if (k < 0) break;
    const from = xs[k - 1], to = from + FLAG_SPAN.max - FLAG_SPAN.slack;
    let best: { x: number; y: number } | null = null;
    for (const sec of laid.sections) {
      if (sec.room) continue;
      for (const q of sec.pieces) {
        const pl = q.platform;
        if (!q.main || pl.width < FLAG_SPAN.pad) continue;
        const x = Math.min(pl.x + pl.width - FLAG_SPAN.pad / 2, to);
        if (x < pl.x + 30 || x < from + 600 || flagInZone(laid.zones, x, pl.y)) continue;
        if (!best || x > best.x) best = { x, y: pl.y };
      }
    }
    if (!best) break;
    checkpoints.push({ x: R(best.x), y: best.y, reached: false });
  }
  if (rolledFlags) {
    // (a rolled stage, ROLLED_FLAGS: the rests' and the clock's flags give way to the hard nodes': a flag at the end of the section
    // before each hard node's first section (its flag socket, its exit, or its last wide piece), then a flag closer than `min` to the
    // one before (or `first` to the start) goes, then every span past its cap (`last` before the exit) gets one at the furthest spot in
    // reach that keeps `min` from both neighbours. A span no spot splits is left, and the verdict fails the roll by name)
    checkpoints.length = 0;
    const lethal = lethalSpans({ spawnX: laid.spawn.x, exitTotemX: laid.exit.x, heartFalls: laid.heartFalls }, laid.gaps.map((g) => ({ x0: g.x0, x1: g.x1, kind: g.water ? 'water' : g.soft ? 'soft' : budget.pit })));
    const cap = (a: number, b: number) => (lethal.some(([l0, l1]) => l1 > a && l0 < b) ? ROLLED_FLAGS.lethal : ROLLED_FLAGS.max);
    // (a flag spot: a wide main piece's top, outside a room and a zone)
    // (R-165.156: only its runs clear of anything standing on it, a floor mushroom at a chain's lip, a root, a stone: flagRuns)
    const spots: Array<{ x0: number; x1: number; y: number }> = [];
    for (const sec of laid.sections) {
      if (sec.room) continue;
      for (const q of sec.pieces) {
        const pl = q.platform;
        if (q.main && pl.width >= FLAG_SPAN.pad) for (const [x0, x1] of flagRuns(laid.platforms, pl, pl.x + FLAG_SPAN.pad / 2, pl.x + pl.width - FLAG_SPAN.pad / 2)) spots.push({ x0, x1, y: pl.y });
      }
    }
    // (before each hard node: the furthest spot within `before` px ahead of its first section, or 150 px into it)
    const seen = new Set<string>();
    for (const sec of laid.sections) {
      if (!hard?.has(sec.node) || seen.has(sec.node)) continue;
      seen.add(sec.node);
      // (a hard node within first + clear of the start has the spawn for its restart: no flag fits before it)
      if (sec.x0 - laid.spawn.x < ROLLED_FLAGS.first + ROLLED_FLAGS.clear) continue;
      let best: { x: number; y: number } | null = null;
      for (const sp of spots) {
        const x = Math.min(sp.x1, sec.x0 - ROLLED_FLAGS.clear);
        if (x < sp.x0 || x < sec.x0 - ROLLED_FLAGS.before || flagInZone(laid.zones, x, sp.y)) continue;
        if (!best || x > best.x) best = { x, y: sp.y };
      }
      if (best) { checkpoints.push({ x: R(best.x), y: best.y, reached: false }); checkpoints.sort((a, b) => a.x - b.x); }
    }
    for (let k = 0; k < checkpoints.length; k++) {
      const prev = k ? checkpoints[k - 1].x : laid.spawn.x;
      if (checkpoints[k].x - prev < (k ? ROLLED_FLAGS.min : ROLLED_FLAGS.first)) { checkpoints.splice(k, 1); k--; }
    }
    for (let guard = 0; guard < 60; guard++) {
      const xs = [laid.spawn.x, ...checkpoints.map((c) => c.x), laid.exit.x];
      let k = -1;
      for (let i = 1; i < xs.length; i++) if (xs[i] - xs[i - 1] > (i === xs.length - 1 ? Math.min(ROLLED_FLAGS.last, cap(xs[i - 1], xs[i])) : cap(xs[i - 1], xs[i]))) { k = i; break; }
      if (k < 0) break;
      const from = xs[k - 1], to = xs[k], last = k === xs.length - 1;
      const lo = k === 1 ? laid.spawn.x + ROLLED_FLAGS.first : from + ROLLED_FLAGS.min;
      // (laid 20 px inside its cap: a test counting a span of exactly the cap as over it)
      const hi = Math.min(from + (last ? Math.min(ROLLED_FLAGS.last, cap(from, to)) : cap(from, to)) - 20, last ? to : to - ROLLED_FLAGS.min);
      let best: { x: number; y: number } | null = null;
      for (const sp of spots) {
        const x = Math.min(sp.x1, hi);
        if (x < sp.x0 || x < lo || flagInZone(laid.zones, x, sp.y)) continue;
        if (!best || x > best.x) best = { x, y: sp.y };
      }
      if (!best) break;
      checkpoints.push({ x: R(best.x), y: best.y, reached: false });
      checkpoints.sort((a, b) => a.x - b.x);
    }
  }
  checkpoints.sort((a, b) => a.x - b.x);
  // (a tower, R-165.170 piece 2: x runs both ways, so "how far along" is the route's own measure, tower.ts routeAt. Its flags are
  // Matt's rule (ROLLED_FLAGS, on every tower, rolled graph or not) measured along the climb, laid in the order he meets them; the
  // opening seconds and the quiet stretches below are measured the same way. On a run `along` is never made and nothing moves)
  const route = laid.tower ? routeOf(laid.tower.flow, laid.sections, laid.spawn, laid.exit) : undefined;
  const along = route ? (x: number, y: number) => routeAt(route, x, y) : undefined;
  if (route) {
    const spots: Array<{ x0: number; x1: number; y: number }> = [];
    for (const sec of laid.sections) {
      if (sec.room) continue;
      for (const q of sec.pieces) {
        const pl = q.platform;
        if (q.main && pl.width >= FLAG_SPAN.pad) for (const [x0, x1] of flagRuns(laid.platforms, pl, pl.x + FLAG_SPAN.pad / 2, pl.x + pl.width - FLAG_SPAN.pad / 2)) spots.push({ x0, x1, y: pl.y });
      }
    }
    // (a way DOWN ends on its floor: the last turn's vine sets him down there and he walks the floor to the shrine, past every section,
    //  so the floor is a spot too, or the last flag can stand no nearer the exit than the goal section's storey: ENG-W3a's down rolls,
    //  the last 2045-2361 px of way unflagged. A climb ends at its summit, in its goal section: nothing changes there)
    if (laid.tower?.flow === 'down') {
      for (const pl of laid.platforms) if (pl.type === 'solid' && Math.abs(pl.y - laid.tower.floorY) <= 1 && pl.width >= FLAG_SPAN.pad) for (const [x0, x1] of flagRuns(laid.platforms, pl, pl.x + FLAG_SPAN.pad / 2, pl.x + pl.width - FLAG_SPAN.pad / 2)) spots.push({ x0, x1, y: pl.y });
    }
    const firstOf = new Map<string, number>();
    for (const g of route.legs) { const node = laid.sections.find((q) => q.uid === g.uid)!.node; if (hard?.has(node) && !firstOf.has(node)) firstOf.set(node, g.s0); }
    checkpoints.length = 0;
    for (const f of towerFlags(route, spots, [...firstOf.values()], ROLLED_FLAGS, (x, y) => flagInZone(laid.zones, x, y))) checkpoints.push({ x: f.x, y: f.y, reached: false });
  }
  const safe = [{ x: laid.spawn.x, y: laid.spawn.y }, ...checkpoints, { x: laid.exit.x, y: laid.exit.y }];
  // (where an animal may walk on each piece: clear of the jumps on and off it)
  const clear = jumpClearance(laid.platforms);
  const openX = laid.spawn.x + OPEN_SECONDS * budget.walkSpeed;
  /** is (x, y) inside the opening seconds' plain walk (no animal stands there)? */
  const opening = (x: number, y: number) => (along ? along(x, y) < OPEN_SECONDS * budget.walkSpeed : x < openX);

  // props and pairs
  const propBag = new Map<string, ShuffleBag<string>>();
  const propCool = new CooldownQueue<string>(2);
  const props: Array<RoutePiece & { fill: FilledSocket }> = [];
  const propFor = (s: Socket): string | null => {
    const ok = M.props.filter((p) => !s.allow?.length || s.allow.some((a) => p.tags.includes(a)));
    if (!ok.length) return null;
    const key = ok.map((p) => p.id).join(',');
    let bag = propBag.get(key);
    if (!bag) propBag.set(key, (bag = new ShuffleBag(rng, ok.map((p) => p.id))));
    const draws = [bag.draw()!, bag.draw()!];
    return propCool.pick(draws) ?? draws[0];
  };
  const fillProp = (sec: PlacedSection, k: PlacedSection['sockets'][number], what: string | null) => {
    const f: FilledSocket = { section: sec.uid, socket: k.socket.id, role: k.socket.role, what, x: k.x, y: k.y };
    fills.push(f);
    if (!what) return;
    const def = M.props.find((p) => p.id === what)!;
    const group = k.socket.group ? { group: `${sec.uid}/${k.socket.group}` } : {};
    props.push({ x: k.x, kind: what, fill: f, ...group });
    kit.emit?.[what]?.(f, def, sink);
    if (def.beat) sec.beats.push({ x: k.x, letter: 'S', ...group });
  };

  const propThreat = (id: string) => M.props.find((p) => p.id === id)?.threat ?? 0;

  // creatures
  const creatureBag = new ShuffleBag<CreatureDef>(rng, rows);
  const pickLeft = new Map([...(nodeAsks ?? [])].flatMap(([node, a]) => (a.dials?.reward?.pickups !== undefined ? [[node, { left: a.dials.reward.pickups }] as [string, { left: number }]] : [])));
  const threatLeft = new Map([...(nodeAsks ?? [])].flatMap(([node, a]) => (a.dials?.threat ? [[node, a.dials.threat.map((k) => ({ kind: k.kind, left: k.count }))] as const] : [])));
  const foes: Array<RoutePiece & { e: Enemy; fill: FilledSocket; sec: PlacedSection; /** its socket says `easy: 'stay'`: Easy's count cut passes it by */ stay?: true }> = [];
  /** posted sentries (a row tagged 'posted'): laid where their sockets stand, fixed in the spacing, never cut; a socket with no ground is named */
  const posted: Array<RoutePiece & { e: Enemy; c: CreatureDef; fill: FilledSocket; sec: PlacedSection }> = [];
  const postedMiss: string[] = [];

  for (const [si, sec] of laid.sections.entries()) {
    // (Normal's threat on both difficulties, so the sockets roll alike; Easy's 60% is a count cut after the spacing, below. Props with
    // a threat (PropDef.threat) spend it too, in socket order with the creatures)
    let threat = budget.threat * sec.tension;
    let objectives = 0;
    for (const [ki, k] of sec.sockets.entries()) {
      const s = k.socket;
      // (what the stage's brief refuses stays empty, GraphBrief.pick: another stage's line or prop never comes with a shape)
      if (refuse && s.allow?.some((a) => refuse.some((r) => a.startsWith(r)))) continue;
      // (each socket's chance from its own stream: whatever Easy or Normal did with the sockets before it, it rolls the same)
      const r0 = rngFor(seed, 17, si, ki)();
      const want = (s.chance ?? 1) > r0 && (!s.phases || s.phases.includes(sec.phase));
      const dropOnEasy = easy && s.easy === 'drop';
      if (s.role === 'tip') {
        const m = s.allow?.[0];
        if (m && !tipsSaid.has(m)) {
          tipsSaid.add(m);
          // (a tip names a Dot line by its id, said in the kit's words for it (the line's own, so swapLine knows it and a move row arms
          // the move watch). An id the kit has no words for is never shown: the roll fails by name, the red team 11-05, RT-PLAYER F1,
          // where "hint.1-1.double" itself was on screen)
          const text = tipWords(M.tips, m);
          // (and only inside its section's height band, R-165.236: on a climbing stage x alone said 1-4's teach lines on the start floor)
          if (text) hints.push({ x: k.x, text, pad: text, keys: text, band: tipBand(sec), ...(M.teachTips?.includes(m) || (teachSecs.has(sec.template) && !M.storyTips?.[m]) ? { teach: true as const } : M.storyTips?.[m] ? { story: M.storyTips[m] } : {}) });
          fills.push({ section: sec.uid, socket: s.id, role: 'tip', what: m, x: k.x, y: k.y, ...(text ? {} : { unsaid: true }) });
        }
      } else if (s.role === 'roll') {
        // (a nut or a fruit where the designer put it: its world point now, its hazard once the chase is laid (rollLay.ts rollsOf, in
        // buildGen2Stage). No threat budget and no Easy cut: Easy's version lays its own twin. ENG-CL (6))
        fills.push({ section: sec.uid, socket: s.id, role: 'roll', what: want ? (s.roll ?? null) : null, x: k.x, y: k.y });
      } else if (s.role === 'receptor') {
        const src = sec.sockets.find((q) => q.socket.id === s.link);
        const pair = src && M.pairs.find((p) => (!s.allow?.length || s.allow.includes(p.receptor)) && Math.abs(src.x - k.x) >= p.minApart && Math.abs(src.x - k.x) <= p.maxApart);
        // (a pair's threat is both halves'; it is spent whether or not Easy then drops it, so Easy's creatures roll as Normal's)
        const cost = pair ? propThreat(pair.receptor) + propThreat(pair.source) : 0;
        const paid = want && !!pair && cost <= threat;
        if (paid) threat -= cost;
        const ok = paid && !(dropOnEasy && M.props.find((p) => p.id === pair!.receptor)?.hazard);
        fillProp(sec, k, ok ? pair!.receptor : null);
        if (src) fillProp(sec, src, ok ? pair!.source : null);
      } else if (s.role === 'source') {
        // (filled with its receptor, never alone)
      } else if (s.role === 'prop') {
        const what = propFor(s);
        const def = what ? M.props.find((p) => p.id === what) : undefined;
        // (a prop that acts like an animal is paid from the section's threat like one: none left, the socket stays empty)
        const paid = want && !!def && (def.threat ?? 0) <= threat;
        if (paid) threat -= def!.threat ?? 0;
        fillProp(sec, k, paid && !(dropOnEasy && def!.hazard) ? what : null);
      } else if (s.role === 'enemy' && s.allow?.length && M.creatures.some((cr) => cr.tags?.includes('posted') && s.allow!.includes(cr.id))) {
        // (a POSTED sentry (a row tagged 'posted', ENG-29-e G2; 2-9's royal guard on the barge's landing): the designer's, laid where the
        //  socket stands on BOTH settings, never drawn from the bag, paid from no threat and never cut on Easy; he stands at his post
        //  (no patrol) facing the nearest river's water, and is no foe of the goal (his row's Enemy.uncounted). Fixed in the spacing)
        const c = M.creatures.find((cr) => cr.tags?.includes('posted') && s.allow!.includes(cr.id))!;
        const pf = patchFor(k.x, k.piece, safe, c.minGround, clear.get(k.piece));
        if (!pf || foeInZone(sink.zones, pf.at, k.piece.y - (c.footY ?? c.h / 2))) {
          const why = !pf ? `no clear ground at x ${R(k.x)} (a safe spot's reach or the piece's jumps leave under ${c.minGround} px)` : `x ${pf.at} is in a zone`;
          postedMiss.push(`${sec.uid}/${s.id}: ${c.id} has ${why}`);
          continue;
        }
        const e = makeEnemy(c, pf.at, k.piece.y, [pf.at, pf.at], sink.nextEnemyId(), false);
        e.post = postFacing(laid.rivers, pf.at, c.extra?.post ?? -1);
        e.facing = e.post;
        posted.push({ x: pf.at, kind: c.id, e, c, sec, fill: { section: sec.uid, socket: s.id, role: 'enemy', what: c.id, x: pf.at, y: k.y } });
      } else if (s.role === 'enemy') {
        const pick = creatureBag.draw();
        // (a node whose code names its threat, nodeAsks.ts: its sockets take only the kinds it names, up to their counts, whatever the
        // threat budget and the socket's chance: the designer fixed them. The count left is checked on the built stage)
        const ask = threatLeft.get(sec.node);
        const allowed = (cr: CreatureDef) => (!s.allow?.length || s.allow.includes(cr.id) || cr.tags?.some((tg) => s.allow!.includes(tg))) && terrainOK(cr, k.piece);
        let c = ask
          ? ask.map((q) => (q.left > 0 ? rows.find((cr) => cr.id === q.kind && allowed(cr)) : undefined)).find(Boolean)
          : [pick, ...rows].find((cr) => cr && cr.threat <= Math.min(s.maxThreat ?? Infinity, threat) && allowed(cr));
        // (Easy on Normal's plan: only what Normal kept at this socket, so Easy never keeps an animal Normal's spacing dropped)
        if (normalFoes) {
          const kept = normalFoes.get(`${sec.uid}/${s.id}`);
          c = kept === undefined ? undefined : rows.find((cr) => cr.id === kept);
        }
        if (!(want || ask) || !c || (dropOnEasy && !c.easyFirst) || opening(k.x, k.y)) continue;
        // (a socket's patch bound narrows the piece the patch is cut from: its animal patrols there, or not at all)
        const pf = patchFor(k.x, k.patch ? { ...k.piece, x: k.patch[0], width: k.patch[1] - k.patch[0] } : k.piece, safe, c.minGround, clear.get(k.piece));
        if (!pf) continue;
        threat -= c.threat;
        if (ask) { const q = ask.find((x) => x.kind === c!.id); if (q) q.left--; }
        // (nothing stands in a zone: levelCheck)
        if (foeInZone(sink.zones, pf.at, k.piece.y - (c.footY ?? c.h / 2))) continue;
        const e = makeEnemy(c, pf.at, k.piece.y, pf.patch, sink.nextEnemyId(), easy && (s.easy === 'soften' || s.easy === 'stay' || s.easy === 'out'));
        // (laid as ever, so no layout changes; easyMode.ts takes it out of the finished stage)
        if (easy && s.easy === 'out') e.outOnEasy = true;
        const fill: FilledSocket = { section: sec.uid, socket: s.id, role: 'enemy', what: c.id, x: pf.at, y: k.y };
        foes.push({ x: pf.at, kind: c.id, e, fill, sec, ...(s.easy === 'stay' ? { stay: true } : {}), ...(s.group ? { group: `${sec.uid}/${s.group}` } : {}) });
      } else if (s.role === 'pickup') {
        // (a node whose code fixes its pickups (`:$8`, nodeAsks.ts): its sockets lay them in order, whatever their chance, until the
        // count is met; what its sockets cannot hold is named on the built stage)
        const pl = pickLeft.get(sec.node);
        if (!(want || pl)) continue;
        const n = pl ? Math.min(s.count ?? 1, pl.left) : s.count ?? 1;
        if (pl) { pl.left -= n; if (!n) continue; }
        // (where the socket stands, on its own piece, as main lays it: the lead's ruling INT-10d 11-15. The walked path no longer moves
        //  or drops a socket's petals; it decides only which ones the door counts, petals.ts markWalked)
        const span = Math.min(s.span ?? 0, k.piece.width - 40);
        const rowLook = lookAt(k.x, k.y);
        // (off the road pays in blooms where the brief says so: a piece the lay placed with `main` false)
        const what = brief?.offRoad === 'fruit' && sec.pieces.some((p) => p.platform === k.piece && p.main === false) ? 'fruit' : 'flower';
        for (let i = 0; i < n; i++) {
          const x = n === 1 ? k.x : k.x - span / 2 + (span * i) / (n - 1);
          flower(Math.max(k.piece.x + 20, Math.min(k.piece.x + k.piece.width - 20, x)), k.piece.y - (s.dn ?? FLOWER_UP), rowLook, what);
        }
        fills.push({ section: sec.uid, socket: s.id, role: 'pickup', what, x: k.x, y: k.y, ...(pl ? { count: n } : {}) });
      } else if (s.role === 'objective' && s.allow?.includes('mark')) {
        // (her MARK, a designed goal item (creak.ts marks): every one a section holds is laid where the designer put it, never shared
        // out by a quota; the goal is a share of those laid, goals.ts)
        C.push({ id: sink.nextCollectibleId(), type: 'relic', mark: 'meeca', x: k.x, y: k.piece.y - (s.dn ?? 30), collected: false, bobPhase: 0 });
        fills.push({ section: sec.uid, socket: s.id, role: 'objective', what: 'mark', x: k.x, y: k.y });
      } else if (s.role === 'objective' && s.allow?.includes('cage')) {
        // (a DESIGNED cage (any world's: a socket allowing 'cage' and its little one), laid where the designer put it, every one, never
        // shared out by a quota: a rolled graph's nodes carry none (missionGraph's spine alone sets them). Its little one rides on it, so a
        // stage whose little ones follow him (followPlay.ts) joins it to the line when the cage bursts; the goal is goals.ts's count)
        const critter = (['capy', 'duck', 'otter'] as const).find((k) => s.allow!.includes(k));
        C.push({ id: sink.nextCollectibleId(), type: 'cage', x: k.x, y: k.piece.y - (s.dn ?? 30), collected: false, bobPhase: 0, cageHp: 2, ...(critter ? { critter } : {}) });
        fills.push({ section: sec.uid, socket: s.id, role: 'objective', what: 'cage', x: k.x, y: k.y });
      } else if (s.role === 'objective') {
        const wantN = graphObjectives(laid, sec);
        if (objectives >= wantN) continue;
        objectives++;
        const type: Collectible['type'] = budget.archetype === 'rescue' ? 'cage' : 'relic';
        C.push({ id: sink.nextCollectibleId(), type, x: k.x, y: k.piece.y - (s.dn ?? 30), collected: false, bobPhase: 0, ...(type === 'cage' ? { cageHp: 2 } : {}) });
        fills.push({ section: sec.uid, socket: s.id, role: 'objective', what: type, x: k.x, y: k.y });
      } else if (s.role === 'decor' && s.allow?.includes('bootprint')) {
        // (1-1's clue, R-165.31: the bootprint on the end log's walking line, every roll, once; reported as dressing at its log's top,
        // which w1NewArt drawW1Clue draws flush in the moss)
        if (sink.proto.mixDress?.some((d) => d.n === 'bootprint')) continue;
        (sink.proto.mixDress ??= []).push({ n: 'bootprint', x: R(k.x), b: k.piece.y });
        fills.push({ section: sec.uid, socket: s.id, role: 'decor', what: 'bootprint', x: k.x, y: k.y });
      } else if (s.role === 'findSpot') {
        // (where the stage's find stands, finds.ts: a brick that marks it; the first met holds it, stageGenerator addFinds puts it there)
        if (!want || sink.proto.findSpot) continue;
        sink.proto.findSpot = { x: R(k.x), b: k.piece.y };
        fills.push({ section: sec.uid, socket: s.id, role: 'findSpot', what: 'find', x: k.x, y: k.y });
      } else if (s.role === 'find') {
        // (a hidden find, the golden seed: once a stage, by construction where its section's socket stands (the section is placed by
        // manifest.required, so every roll holds one))
        // (and only there when a required section holds a find, 11-06: a fork's high road has a find socket too, and the first find on
        // the stage took the one seed, 34 px over a fork log far from its perch, so the perch's own socket was never filled: the seed's
        // promise failed on Rolls A and C)
        if (seedHome && sec.uid !== seedHome) continue;
        if (C.some((c) => c.type === 'seed')) continue;
        C.push({ id: sink.nextCollectibleId(), type: 'seed', x: k.x, y: k.piece.y - (s.dn ?? 30), collected: false, bobPhase: 0 });
        fills.push({ section: sec.uid, socket: s.id, role: 'find', what: 'seed', x: k.x, y: k.y });
      }
    }
  }
  // Poisson spacing over the creatures, the props fixed first (C2): a minimum gap of a kind, any two apart, no long barren run
  const minGap: Record<string, number> = {};
  for (const c of rows) minGap[c.id] = SAME_CREATURE;
  for (const p of M.props) minGap[p.id] = p.minApart;
  // (a tower: the spacing, the opening and the quiet stretches are px of WAY, so each piece's x stands as its route px while it is
  // spaced and is put back after; a beat's from its section's leg)
  const legs = new Map((route?.legs ?? []).map((g) => [g.uid, g]));
  const beats: RoutePiece[] = laid.sections.flatMap((s) => s.beats.map((b) => ({ x: route ? legs.get(s.uid)!.s0 + Math.min(legs.get(s.uid)!.len, Math.abs(b.x - s.entry.x)) : b.x, kind: `beat:${b.letter}`, ...(b.group ? { group: b.group } : {}) })));
  const worldX = new Map<RoutePiece & { fill: FilledSocket }, number>();
  if (along) for (const p of [...foes, ...props, ...posted]) { worldX.set(p, p.x); p.x = along(p.x, p.fill.y); }
  const spaced = poissonPlace<RoutePiece>(foes, {
    rng,
    minGap,
    minGapAny: ANY_APART,
    maxGap: budget.quiet * budget.walkSpeed,
    fixed: [...props, ...beats, ...posted],
    start: route ? OPEN_SECONDS * budget.walkSpeed : laid.spawn.x + OPEN_SECONDS * budget.walkSpeed,
    end: route ? route.length - 200 : laid.exit.x - 200,
  });
  for (const [p, x] of worldX) p.x = x;
  const kept = new Set(spaced.placed);
  // Easy's enemy budget (Part 1 §3: 60%): of each kind the first stays (the stage still shows what it teaches), then 60% of the rest,
  // evenly. (Phase 2: the engine's easyStage leaves gen2's animals alone, so they are not cut twice.)
  if (easy) {
    const seen = new Map<string, number>();
    for (const f of foes) {
      // (a socket that says `stay` is neither cut nor counted: the rest of its kind is cut as if it were not there)
      if (!kept.has(f) || f.stay) continue;
      const k = seen.get(f.kind) ?? 0;
      seen.set(f.kind, k + 1);
      if (k > 0 && Math.floor(k * budget.enemyShare) === Math.floor((k - 1) * budget.enemyShare)) kept.delete(f);
    }
  }
  const byCreature = new Map(rows.map((c) => [c.id, c]));
  for (const f of foes) {
    // (an emitter may have laid a zone since the socket was filled)
    if (!kept.has(f) || foeInZone(sink.zones, f.e.x, f.e.y)) continue;
    sink.enemies.push(f.e);
    fills.push(f.fill);
    f.sec.beats.push({ x: f.x, letter: 'C' });
    kit.spawn?.(f.e, byCreature.get(f.kind)!, sink);
    // (a kit's spawn hook may seat its animal elsewhere on its own patch (World 1: a sleeper under its trap's load): the fill follows
    //  it, or keptFoes, which finds an animal by its fill's x, reads it as dropped and Easy lays none there)
    if (R(f.e.x) !== f.fill.x) f.fill.x = R(f.e.x);
  }
  // (the posted sentries, every one, after the bag's: the spacing held them fixed. One with no ground is named on the built stage)
  for (const f of posted) {
    sink.enemies.push(f.e);
    fills.push(f.fill);
    f.sec.beats.push({ x: f.x, letter: 'C' });
    kit.spawn?.(f.e, f.c, sink);
  }
  for (const m of postedMiss) fills.push({ section: m.split('/')[0], socket: m.split('/')[1].split(':')[0], role: 'enemy', what: null, x: 0, y: 0, unposted: m });
  // (a node whose code asks for creatures (`&`, `&&`, `:&kind*n`, nodeAsks.ts) that its sockets did not lay, in a world whose pieces
  // carry no socket for them (World 1 has none): the rest walk the node's own main pieces, as a purge's top-up walks the stage's,
  // under every rule a top-up keeps (the opening, a flag's lead-in, the zones, the spacing from every animal already standing). The
  // kinds it names, else the cast's walkers; what still cannot stand is named on the built stage)
  if (nodeAsks) {
    const standing = (): RoutePiece[] => [...foes.filter((f) => kept.has(f)), ...props, ...posted, ...fills.filter((f) => f.role === 'enemy' && f.socket === 'topup' && f.what).map((f) => ({ x: f.x, kind: f.what! }))];
    let salt = 0;
    for (const [node, a] of nodeAsks) {
      salt++;
      const want = a.dials?.threat ?? (a.creatures ? [{ kind: '', count: a.formation ? 2 : 1 }] : []);
      if (!want.length) continue;
      const secs = new Set(laid.sections.filter((q) => q.node === node).map((q) => q.uid));
      const here = fills.filter((f) => f.role === 'enemy' && f.what && secs.has(f.section) && sink.enemies.some((e) => e.x === R(f.x) || e.x === f.x));
      for (const k of want) {
        const have = here.filter((f) => !k.kind || f.what === k.kind).length;
        const kinds = k.kind ? rows.filter((c) => c.id === k.kind) : rows.filter((c) => c.terrain !== 'air' && !c.tags?.includes('trapped'));
        if (have >= k.count || !kinds.length) continue;
        const more = topUpFoes(laid, budget, kit, seed, sink, safe, openX, standing(), { sections: secs, kinds, need: k.count - have, salt });
        fills.push(...more);
        here.push(...more);
      }
    }
  }
  // (R-165.527: a node whose code names its threat count (`:&kind*n`, threatLeft) is laid to that count by its own sockets and its
  //  ask's top-up above; the purge's top-up to the goal never stands an animal in it, only in nodes with no threat dial. It runs AFTER
  //  the asks' top-up, so it spends exactly the lay count less every animal the stage already stands, dials and shortfalls included:
  //  the lead's ruling, ENG-LURE-c, every purge stage)
  const topped = topUpFoes(laid, budget, kit, seed, sink, safe, openX, [...foes.filter((f) => kept.has(f)), ...props, ...posted, ...fills.filter((f) => f.role === 'enemy' && f.socket === 'topup' && f.what).map((f) => ({ x: f.x, kind: f.what! }))], undefined, new Set(threatLeft.keys()));
  fills.push(...topped);
  // (rests are allowed to be quiet: only barren stretches outside them are reported, and a top-up animal fills the stretch it is in)
  const restSpans = laid.sections.filter((s) => s.phase === 'rest' || s.phase === 'start' || s.phase === 'goal').map((s) => (route ? ([legs.get(s.uid)!.s0, legs.get(s.uid)!.s0 + legs.get(s.uid)!.len] as const) : ([s.x0, s.x1] as const)));
  const wayOf = (f: { x: number; y: number }) => (along ? along(f.x, f.y) : f.x);
  const barren = spaced.unfilled
    .filter((g) => !restSpans.some(([a, b]) => g.from >= a - 60 && g.to <= b + 60))
    .filter((g) => !topped.some((f) => wayOf(f) > g.from && wayOf(f) < g.to))
    .map((g) => [R(g.from), R(g.to)] as [number, number]);

  // petal arcs over the jumps (half a beat each, E1), and a harvest's top-up to its laid count
  for (const [gi, g] of laid.gaps.entries()) {
    const arc = rngFor(seed, 31, gi)() <= 0.7;
    // (GraphBrief.petals 'low', or 'few' (fewer still): no arc over any gap; and none over a river, which is ridden, never jumped: its
    // petals ride its logs, RiverRow.petals (ENG-W2b: an arc hung three petals in the air over the water, out of every rider's reach)
    if (g.x1 - g.x0 < 90 || !arc || brief?.petals === 'low' || brief?.petals === 'few' || g.river || g.wheel) continue;
    const arcLook = lookAt(g.x0, g.y);
    for (let i = 0; i < 3; i++) {
      const tt = (i + 0.5) / 3;
      flower(g.x0 + (g.x1 - g.x0) * tt, g.y - 70 - 50 * Math.sin(Math.PI * tt), arcLook);
    }
  }
  // (the petals that ride the logs, RiverRow.petals: each laid where its log is now and set to ride it, Collectible.rides)
  for (const q of laid.riverPetals ?? []) {
    const n = C.length;
    flower(q.log.x + q.dx, q.log.y + q.dy);
    if (C.length > n) C[n].rides = { id: q.log.id, dx: q.dx, dy: q.dy };
  }
  if (budget.archetype === 'harvest') {
    const flowers = () => C.filter((c) => c.type === 'flower').length;
    // (and never under a room's kit piece: those stand on the stage only once the fill is done (addKitPlatforms, buildGen2's sink), so
    // the clear test reads them here too: 8-2's Easy top-up laid a petal row in the hammock room's well under its leaf hammock, levelCheck
    // refused the petal, the harvest could not give it up and the curated roll was lost, INT-10c)
    const roomSpecs = laid.sections.flatMap((s) => (s.room ? [s.room] : []));
    const solids: Platform[] = laid.platforms.slice();
    if (roomSpecs.length) addKitPlatforms(solids, { rooms: roomSpecs });
    for (const s of laid.sections) {
      for (const p of s.pieces) {
        if (flowers() >= budget.quota.lay) break;
        if (!p.main || p.platform.width < 200) continue;
        // (never inside a piece standing on this one, a stump or a block: levelCheck refuses the petal and a harvest at its laid count
        // cannot give it up, so the roll failed; with GraphBrief.petals and .offRoad the top-up lays most of a stage's petals)
        const y = p.platform.y - FLOWER_UP, clear = (x: number) => !solids.some((q) => x >= q.x && x <= q.x + q.width && y > q.y + 2 && y < q.y + q.height - 2);
        for (let x = p.platform.x + 60; x < p.platform.x + p.platform.width - 60 && flowers() < budget.quota.lay; x += 90) if (clear(x)) flower(x, y);
      }
    }
  }
  // water (Matt, 2026-10-28): a fall into it costs a life on Easy too, so it is warned: Dot's line WATER_WARN.lead px before the lip
  // (gone once he is past it) and a sign at the edge (proto.gen2.waterWarnings, for the world's art). Normal warns at the first water
  // only (the teaching rule); Easy at every water gap once WATER_WARN.every seconds of walking passed since the last warning.
  // (a deep chasm, a world's `void` falls on Normal, costs a life the same way: it shows the world's dirty water far below as its line,
  // painted, and is warned the same way; World 8's treetops have no water: its drop is warned by its own line, w8.ts)
  const wet = laid.gaps.filter((g) => budget.pit === 'water' || (budget.pit === 'void' && budget.world !== 8) || g.water);
  if (wet.length) {
    const every = WATER_WARN.every * budget.walkSpeed;
    const text = M.tips?.water ?? WATER_LINE;
    const signs = (sink.extras.waterWarnings ??= []) as Array<{ x: number; y: number }>;
    let last = -Infinity;
    // (in the order he MEETS them, each met at the lip he reaches first (gen2/tower.ts inMetOrder, D130): on a run that is x0, as ever;
    // on a stage with a route (a tower, a stage of legs) the px along it, so a stacked out-and-back's way home, laid under the way out
    // and running left, is warned at its near lip (x1) and after the way out, never at the least x: Normal's one line went to 2-7's last
    // river, clamped to the spawn, BUILD-27d. The line starts WATER_WARN.lead px of way before that lip, never before the spawn; a
    // leftward one is said from `beforeX` down to the lip (the engine says a line once he is past its x), and a stage with a route
    // gives each its section's height band, so a storey over the river does not say it)
    const met = along ?? ((x: number) => x);
    const from = met(laid.spawn.x, laid.spawn.y) + 40;
    const ordered = inMetOrder(met, wet, (g) => [{ x: g.x0, y: g.y }, { x: g.x1, y: g.y }]);
    for (const g of ordered) {
      if (g.x1 - g.x0 < 20) continue;
      const left = met(g.x1, g.y) < met(g.x0, g.y);
      const at = Math.min(met(g.x0, g.y), met(g.x1, g.y));
      if (signs.length && (!easy || at - last < every)) continue;
      const lead = Math.max(0, Math.min(WATER_WARN.lead, at - from));
      const sec = along ? laid.sections.find((q) => q.uid === g.section) : undefined;
      const band = sec ? { band: tipBand(sec) } : {};
      const x = R(left ? g.x1 : g.x0 - lead);
      // (a warning: Dot says it on every help setting, StageHint.warn; as plain words it read as information and Tips dropped it, R-165.412)
      hints.push(left ? { x, beforeX: R(g.x1 + lead), text, pad: text, keys: text, warn: true, ...band } : { x, text, pad: text, keys: text, passX: R(g.x1 + 80), warn: true, ...band });
      // (the sign stands on the near lip: g.y is the higher of the two lips, so where the far side stood higher the sign hung in the air)
      const sx = left ? g.x1 + 40 : g.x0 - 40;
      const lip = laid.platforms.filter((q) => q.x <= sx && q.x + q.width >= sx && q.y >= g.y - 1).reduce((m, q) => Math.min(m, q.y), Infinity);
      signs.push({ x: R(sx), y: R(Number.isFinite(lip) ? lip : g.y) });
      fills.push({ section: g.section ?? '', socket: 'water', role: 'tip', what: 'water', x, y: R(g.y) });
      last = at;
    }
  }
  // (a flag an emitter's zone has come to cover is taken down: nothing stands in a zone)
  const flags = checkpoints.filter((c) => !flagInZone(sink.zones, c.x, c.y));
  // (and a flag in the glowworms' dark lights a glow within a second of standing still there: never a blind respawn; gen2/dark.ts)
  glowFlags(sink, flags);
  // (each roof root's glowworm patches: fixed lights of the dark zone over them, ENG-ROOT)
  rootPatches(sink, laid.roots ?? []);
  return { enemies: sink.enemies, collectibles: C, checkpoints: flags, hints, fills, barren, extras: sink.extras };
}

/** levelCheck's zone rules: an animal inside a zone's box (30 px either side, 60 below), a flag inside it */
const foeInZone = (zones: readonly Zone[], x: number, y: number) => zones.some((z) => keepsClear(z) && x > z.x0 - 30 && x < z.x1 + 30 && y > z.top && y < z.bottom + 60);
const flagInZone = (zones: readonly Zone[], x: number, y: number) => zones.some((z) => keepsClear(z) && x >= z.x0 - 1 && x <= z.x1 + 1 && y > z.top && y < z.bottom);

/** the quota items a section's node asks for, shared out among the node's sections in turn */
function graphObjectives(laid: Laid, sec: PlacedSection): number {
  const meta = laid as Laid & { objectives?: Map<string, number> };
  // (a section with no share of a quota lays none: a relic socket in a sprint stays empty)
  return meta.objectives?.get(sec.uid) ?? 0;
}

const terrainOK = (c: CreatureDef, p: Platform) => (c.terrain === 'air' ? true : c.terrain === 'flat' ? p.width >= c.minGround : p.width >= c.minGround);

/**
 * Where an animal may walk on each piece, clear of the jumps (stageMetrics JUMP_CLEAR, the same jumps its clearance check finds: jumpEdges):
 * its patrol ends JUMP_CLEAR px short of a jump's take-off from that piece and starts JUMP_CLEAR px past a jump's landing on it, so he
 * never takes off into it or lands on it. By piece (the laid platforms, each piece's own object).
 */
function jumpClearance(platforms: readonly Platform[]): Map<Platform, { lo: number; hi: number }> {
  const out = new Map<Platform, { lo: number; hi: number }>();
  const of = (p: Platform) => out.get(p) ?? (out.set(p, { lo: -Infinity, hi: Infinity }), out.get(p)!);
  for (const j of jumpEdges([...platforms])) {
    const a = of(j.from);
    a.hi = Math.min(a.hi, j.takeoffX - JUMP_CLEAR);
    const b = of(j.to);
    b.lo = Math.max(b.lo, j.landX + JUMP_CLEAR);
  }
  return out;
}

/**
 * the creature's patch on its piece: the stretch around x clear of every safe spot (levelCheck SAFE_APPROACH) and of the piece's jumps
 * (`clear`, jumpClearance), or null if too short. An x the jumps leave outside the stretch is moved into it (`at`): the animal stands
 * on the clear ground of its piece, or not at all.
 */
function patchFor(x: number, p: Platform, safe: ReadonlyArray<{ x: number; y: number }>, minGround: number, clear?: { lo: number; hi: number }): { patch: [number, number]; at: number } | null {
  let lo = p.x + 24;
  let hi = p.x + p.width - 24;
  for (const s of safe) {
    if (Math.abs(s.y - p.y) >= 400) continue;
    const a = s.x - SAFE_APPROACH - 24;
    const b = s.x + SAFE_APPROACH + 24;
    if (b < lo || a > hi) continue;
    if (x < a) hi = Math.min(hi, a);
    else if (x > b) lo = Math.max(lo, b);
    else return null;
  }
  if (!(x >= lo && x <= hi)) return null;
  if (clear) {
    lo = Math.max(lo, clear.lo);
    hi = Math.min(hi, clear.hi);
  }
  if (hi - lo < minGround) return null;
  const at = Math.max(lo, Math.min(hi, x));
  return { patch: [R(lo), R(hi)], at: R(at) };
}

/** a top-up animal keeps this far from a flag it stands before (px): never waiting right at the next checkpoint */
const FLAG_BEFORE = 400;

/**
 * A purge's or gauntlet's top-up (like a harvest's): its goal counts animals (5-9: 26), and the threat budgets alone lay fewer. Adds
 * the world's creatures (those tagged `topup`, else every ground creature, from a bag) on the widest main-route pieces, round by
 * round (each piece's middle, then its quarters, then its eighths), until `budget.quota.lay` stand before the shrine: Normal the goal
 * + 2, Easy easyMode's goal (round(0.6 x the goal)) + 2. Never in the opening seconds, a rest, the start, the shrine's stretch or a
 * room; never within FLAG_BEFORE px before a flag nor within reach of a safe spot (patchFor); never under a stump standing on the
 * piece; Poisson-spaced against every animal and prop already laid. The goal stays the designed number (config.targetCount).
 */
function topUpFoes(
  laid: Laid,
  budget: StageBudget,
  kit: WorldKit,
  seed: number,
  sink: StageSink,
  safe: ReadonlyArray<{ x: number; y: number }>,
  openX: number,
  fixed: readonly RoutePiece[],
  /** a node's ask (nodeAsks.ts): only its sections, the kinds it names, as many as it lacks; its own streams (`salt`), so a stage
   *  with no ask rolls as it always did */
  ask?: { sections: ReadonlySet<string>; kinds: readonly CreatureDef[]; need: number; salt: number },
  /** nodes the top-up never stands an animal in (R-165.527: a node whose code names its threat count) */
  dialled?: ReadonlySet<string>,
): FilledSocket[] {
  if (!ask && !fightsForGoal(budget)) return [];
  const M = kit.manifest;
  const rows = castRows(M, budget.id);
  const lastX = laid.exit.x - 200;
  // (the purge's: the lay count less EVERY animal standing, wherever it stands, so the stage stands exactly its lay count when the
  //  pieces hold it: the lead's ruling, ENG-LURE-c)
  const need = ask ? ask.need : budget.quota.lay - sink.enemies.length;
  if (need <= 0) return [];
  const tagged = rows.filter((c) => c.terrain !== 'air' && c.tags?.includes('topup'));
  const kinds = ask ? ask.kinds : tagged.length ? tagged : rows.filter((c) => c.terrain !== 'air');
  if (!kinds.length) return [];
  const bag = new ShuffleBag<CreatureDef>(ask ? rngFor(seed, 37, 1000 + ask.salt) : rngFor(seed, 37), [...kinds]);
  const flags = safe.slice(1, -1);
  const pieces = laid.sections
    .filter((s) => (!ask || ask.sections.has(s.uid)) && !(s.node && dialled?.has(s.node)) && s.phase !== 'start' && s.phase !== 'rest' && s.phase !== 'goal' && !s.room)
    .flatMap((s) => s.pieces.filter((p) => p.main).map((p) => ({ s, p: p.platform })))
    .sort((a, b) => b.p.width - a.p.width || a.p.x - b.p.x);
  // (where an animal may walk on each piece: clear of the jumps on and off it)
  const clear = jumpClearance(laid.platforms);
  // (the stretch of a piece's top with nothing standing on it: a stump on a bank is a wall in a patrol)
  const freeRun = (x: number, p: Platform): [number, number] | null => {
    let lo = p.x;
    let hi = p.x + p.width;
    for (const q of laid.platforms) {
      if (q === p || q.x >= p.x + p.width || q.x + q.width <= p.x || q.y >= p.y || q.y + q.height < p.y - 4) continue;
      if (x >= q.x - 30 && x <= q.x + q.width + 30) return null;
      if (q.x + q.width <= x) lo = Math.max(lo, q.x + q.width);
      else hi = Math.min(hi, q.x);
    }
    return [lo, hi];
  };
  type Cand = RoutePiece & { c: CreatureDef; p: Platform; s: PlacedSection; patch: [number, number] };
  const cands: Cand[] = [];
  for (const ts of [[0.5], [0.25, 0.75], [0.125, 0.375, 0.625, 0.875]]) {
    for (const { s, p } of pieces) {
      for (const t of ts) {
        const x = R(p.x + t * p.width);
        const c = bag.draw()!;
        if (x < openX || x > lastX || !terrainOK(c, p) || foeInZone(sink.zones, x, p.y - (c.footY ?? c.h / 2))) continue;
        if (flags.some((f) => x <= f.x && f.x - x < FLAG_BEFORE)) continue;
        const run = freeRun(x, p);
        if (!run) continue;
        const pf = patchFor(x, { ...p, x: run[0], width: run[1] - run[0] }, safe, c.minGround, clear.get(p));
        if (pf && !foeInZone(sink.zones, pf.at, p.y - (c.footY ?? c.h / 2))) cands.push({ x: pf.at, kind: c.id, c, p, s, patch: pf.patch });
      }
    }
  }
  const minGap: Record<string, number> = {};
  for (const c of rows) minGap[c.id] = SAME_CREATURE;
  const spaced = poissonPlace<RoutePiece>(cands, { rng: ask ? rngFor(seed, 41, 1000 + ask.salt) : rngFor(seed, 41), minGap, minGapAny: ANY_APART, maxGap: Infinity, fixed });
  const ok = new Set(spaced.placed);
  const out: FilledSocket[] = [];
  for (const k of cands) {
    if (out.length >= need) break;
    if (!ok.has(k)) continue;
    const e = makeEnemy(k.c, k.x, k.p.y, k.patch, sink.nextEnemyId(), budget.difficulty === 'easy');
    sink.enemies.push(e);
    k.s.beats.push({ x: k.x, letter: 'C' });
    kit.spawn?.(e, k.c, sink);
    out.push({ section: k.s.uid, socket: 'topup', role: 'enemy', what: k.c.id, x: k.x, y: k.p.y });
  }
  return out;
}

/**
 * The creature rows a stage lays (ENG-19a, R-165.257): a brief that names a cast lays only animals of the kinds it casts, as the kit runs
 * only those (castOf; an animal of another kind would play on the old brain, predatorAI.ts), so a world's list can grow (1-9's boas,
 * w1Cast.ts W1_BOAS) without moving a stage that does not cast them: the creature bag's shuffle runs over every row it holds, so one more
 * row re-deals every socket after it. A stage whose brief names no cast lays from the whole list, as before.
 */
export function castRows(M: WorldManifest, id: string): readonly CreatureDef[] {
  const cast = M.graphs?.briefs?.[id]?.cast;
  // (a POSTED row (tag 'posted', ENG-29-e) is never in the bag: a socket that names it lays it where the designer put it, fillSockets,
  //  so a world's list can hold one without re-dealing a socket of any stage that does not name it)
  const bag = M.creatures.filter((c) => !c.tags?.includes('posted'));
  return cast?.length ? bag.filter((c) => cast.includes(c.enemy)) : bag;
}

/** the way a posted sentry laid at `x` faces: toward the nearest river's water (he guards it), else `fallback` (its row's) */
export function postFacing(rivers: readonly Pick<RiverZone, 'x0' | 'x1'>[], x: number, fallback: 1 | -1): 1 | -1 {
  let best: { d: number; way: 1 | -1 } | undefined;
  for (const r of rivers) {
    const d = x < r.x0 ? r.x0 - x : x > r.x1 ? x - r.x1 : 0;
    const way: 1 | -1 = x < r.x0 ? 1 : x > r.x1 ? -1 : fallback;
    if (!best || d < best.d) best = { d, way };
  }
  return best?.way ?? fallback;
}

/** the cast record a built stage carries: only when its brief names a cast (nothing is written on any other stage). A brief that teaches
 *  the kit's 'still' marks the stage as teaching the freeze (CastData.teachStill: its first freeze is the moment wherever he stands) */
export function castOf(brief: Pick<GraphBrief, 'cast' | 'teaches'> | undefined, proto: ProtoExtras): { cast?: NonNullable<ProtoExtras['cast']> } {
  const kinds = brief?.cast;
  if (!kinds?.length) return {};
  return { cast: { ...proto.cast, kinds: [...kinds], traps: proto.cast?.traps ?? [], ...(brief!.teaches?.includes('still') ? { teachStill: true } : {}) } };
}

function makeEnemy(c: CreatureDef, x: number, top: number, patch: [number, number], id: number, soften: boolean): Enemy {
  return {
    id,
    type: c.enemy,
    x: R(x),
    y: R(top - (c.footY ?? c.h / 2)),
    vx: 0,
    vy: 0,
    width: c.w,
    height: c.h,
    hp: c.hp,
    maxHp: c.hp,
    facing: -1,
    patrolMinX: patch[0],
    patrolMaxX: patch[1],
    attackCooldown: soften ? 1.8 : 1.2,
    telegraphTimer: 0,
    isAttacking: false,
    animTimer: 0,
    hitFlashTimer: 0,
    defeated: false,
    koTimer: 0,
    behaviorTimer: 0,
    ...c.extra,
  } as Enemy;
}

// ───────────────────────────── pass 6: dressing ─────────────────────────────

/** Pass 6: each decor job's set chosen by the roll with the stage cooldown (artRoll rollLook), laid along the main banks */
export function dress(laid: Laid, budget: StageBudget, kit: WorldKit, seed: number, sink: StageSink): Record<string, string> {
  const M = kit.manifest;
  const rng = rngFor(seed, 23);
  const looks: Record<string, string> = {};
  const jobs = [...new Set(M.decor.map((d) => d.job))];
  jobs.forEach((job, ji) => {
    const set = rollLook(M.decor.filter((d) => d.job === job), budget.stage, seed, ji + 1);
    looks[job] = set.id;
    const items: Array<{ n: string; x: number; y: number; w: number; set: string }> = [];
    for (const s of laid.sections) {
      for (const p of s.pieces) {
        if (!p.main || p.platform.width < 160) continue;
        for (let x = p.platform.x + roll(rng, set.every) / 2; x < p.platform.x + p.platform.width - 60; x += roll(rng, set.every)) {
          const it = set.items[Math.floor(rng() * set.items.length)];
          items.push({ n: it.n, x: R(x), y: p.platform.y, w: R(roll(rng, it.w)), set: set.id });
        }
      }
    }
    if (kit.decorate) kit.decorate(items, sink);
    else ((sink.extras.decor ??= []) as unknown[]).push(...items);
  });
  sink.proto.beats = laid.sections.map((s) => [R(s.x0), R(s.x1), `${s.template}:${s.phase}`]);
  return looks;
}

// ───────────────────────────── assembly, pass 5, the whole build ─────────────────────────────

interface Built {
  stage: Gen2Stage;
  laid: Laid;
}

/** the creatures a stage kept at its sockets (section uid/socket id -> creature id), after its spacing and its repairs: Easy's list */
export function keptFoes(st: Gen2Stage): Map<string, string> {
  const at = new Set(st.enemies.map((e) => e.x));
  return new Map(st.gen2.fills.filter((f) => f.role === 'enemy' && f.socket !== 'topup' && f.what && at.has(R(f.x))).map((f) => [`${f.section}/${f.socket}`, f.what!]));
}

function assemble(req: BuildRequest, budget: StageBudget, graph: MissionGraph, seed: number, opt: LayOptions, normalFoes?: ReadonlyMap<string, string>): Built {
  const laid = layStage(budget, graph, req.kit, seed, opt);
  // the quota items of each node, shared among its sections that have an objective socket
  const objectives = new Map<string, number>();
  for (const n of graph.nodes) {
    if (!n.objectives) continue;
    const secs = laid.sections.filter((s) => s.node === n.id && s.sockets.some((k) => k.socket.role === 'objective'));
    secs.forEach((s, i) => objectives.set(s.uid, Math.floor(n.objectives! / secs.length) + (i < n.objectives! % secs.length ? 1 : 0)));
  }
  (laid as Laid & { objectives?: Map<string, number> }).objectives = objectives;
  let pid = laid.nextId;
  let cid = 1;
  let eid = 500;
  const proto: ProtoExtras = { hints: [], covers: [], beats: [] };
  const sink: StageSink = {
    platforms: laid.platforms,
    enemies: [],
    collectibles: [],
    proto,
    extras: {},
    zones: [...laid.zones],
    ...(laid.padClocks?.length ? { clocks: [...laid.padClocks] } : {}),
    nextPlatformId: () => pid++,
    nextCollectibleId: () => cid++,
    nextEnemyId: () => eid++,
  };
  // (each liana's own swing, for the engine's self-swinging vines: proto.gen2.lianas, by vine id)
  const lianas = laid.sections.flatMap((s) => s.vines.flatMap((v) => (v.swing ? [{ vine: v.vine.id, amp: v.swing.amp, period: v.swing.period, ...(v.window !== undefined ? { window: Math.round(v.window * 1000) / 1000 } : {}), ...(v.gap ? { x0: v.gap[0], x1: v.gap[1] } : {}) }] : [])));
  if (lianas.length) sink.extras.lianas = lianas;
  const nodeAsks = new Map(graph.nodes.flatMap((n) => (n.asked ? [[n.id, n.asked] as const] : [])));
  const filled = fillSockets(laid, budget, req.kit, seed, sink, normalFoes, new Set(graph.nodes.filter((n) => n.job && HARD_JOBS.has(n.job)).map((n) => n.id)), nodeAsks.size ? nodeAsks : undefined);
  const looks = dress(laid, budget, req.kit, seed, sink);
  proto.hints = filled.hints;
  const rooms = laid.sections.flatMap((s) => (s.room ? [s.room] : []));
  const platforms = laid.platforms;
  if (rooms.length) addKitPlatforms(platforms, { rooms });
  // (a no-lethal stage's holes: one soft zone and one soft fall over each, lip to lip, R-165.221: softHoles)
  // (a copy: the search lays and judges `laid` again after a repair, so nothing is added to it here)
  const holes = req.kit.manifest.graphs?.briefs?.[budget.id]?.softFalls ? softHoles(platforms) : [];
  const heartFalls = [...laid.heartFalls, ...holes.filter((h) => !laid.heartFalls.some((z) => z.soft && z.x0 <= h.x0 + 4 && z.x1 >= h.x1 - 4)).map((h) => ({ x0: h.x0, x1: h.x1, soft: true }))];
  sink.collectibles.push({ id: sink.nextCollectibleId(), type: 'exit_totem', x: laid.exit.x, y: laid.exit.y - 30, collected: false, bobPhase: 0 });
  // (a floor at or under the death line (the water's 40 px under bobFoot, or the fall line 240 px under it) pulls the line down under it,
  // only for a floor it would kill on, so the shipped stages' water and views stay as curated: World 9's fix, gen2Pits.test.ts)
  const bobLow = laid.bottom;
  const floors = laid.platforms.filter((p) => !p.lift && p.type === 'solid').map((p) => p.y);
  const watery = budget.pit === 'water' || (budget.pit === 'void' && budget.world !== 8) || laid.gaps.some((g) => g.water);
  const kills = (y: number) => (watery ? y >= bobLow + 36 : y >= Math.max(req.config.levelHeight, R(bobLow + 120)) + 116);
  const bobFoot = Math.max(bobLow, ...floors.filter((y) => budget.world === 9 || kills(y)).map((y) => y + 30));
  // (a tower's travel is its flow: the engine reads which way is on from config.travel alone, stageModes.ts)
  // (a stage of legs: the travel of its LAST leg, which is where its exit wall stands; a last leg laid right names none, as a run)
  const legsTravel = (T: NonNullable<Laid['tower']>): { travel?: LevelConfig['travel'] } => {
    const t = T.flow === 'legs' ? T.legs?.[T.legs.length - 1]?.travel ?? 'right' : T.flow;
    return t === 'right' ? {} : { travel: t };
  };
  const config: LevelConfig = { ...req.config, levelWidth: laid.width, levelHeight: Math.max(req.config.levelHeight, R(bobFoot + 120)), ...(budget.doubleTaught ? { doubleTaught: true as const } : {}), ...(laid.tower ? legsTravel(laid.tower) : {}) };
  const meta: Gen2Meta = {
    seed,
    plan: laid.plan,
    rerolls: 0,
    repairs: [],
    budget,
    graph,
    ...(graph.id ? realisedCode(graph, laid, req.kit.manifest, budget) : {}),
    ...(laid.loosened ? { loosened: laid.loosened } : {}),
    ...(laid.missing ? { missing: laid.missing } : {}),
    ...(laid.rise ? { rise: laid.rise } : {}),
    // (the stage's own brief, never the world's: 1-1 alone, R-165.86)
    ...(req.kit.manifest.graphs?.briefs?.[budget.id]?.softFalls ? { softFalls: true as const } : {}),
    ...hurtMeta(laid, req.kit.manifest),
    ...(laid.tower ? { tower: { flow: laid.tower.flow, ...(laid.tower.legs ? { legs: laid.tower.legs } : {}), width: laid.tower.width, floorY: laid.tower.floorY, runouts: laid.tower.runouts, turns: laid.tower.turns.map(({ x, from, to }) => ({ x, from, to })), ...(laid.tower.sealed ? { sealed: laid.tower.sealed, ...(laid.tower.gates ? { gates: laid.tower.gates } : {}), ...(laid.tower.lay ? { lay: laid.tower.lay } : {}) } : {}), route: routeOf(laid.tower.flow, laid.sections, laid.spawn, laid.exit) } } : {}),
    sections: laid.sections.map(({ uid, template, node, phase, tension, mirrored, x0, x1, seconds }) => ({ uid, template, node, phase, tension, mirrored, x0, x1, seconds })),
    fills: filled.fills,
    ...(laid.theme ? { theme: laid.theme } : {}),
    looks,
    modelled: { typical: 0, fast: 0 },
    errors: [],
    barren: filled.barren,
    falls: [...laid.gaps.map((g) => ({ x0: R(g.x0), x1: R(g.x1), y: R(g.y), kind: (g.water ? 'water' : g.soft ? 'soft' : budget.pit) as PitKind })), ...holes.map((h) => ({ ...h, kind: 'soft' as PitKind, site: 'hole-under-route' as const }))],
  };
  const stage: Gen2Stage = {
    config,
    trees: [],
    platforms,
    vines: laid.vines,
    ropes: laid.ropes,
    // (the log rivers, place `river`; a stage with none carries no field, as before)
    ...(laid.rivers.length ? { rivers: laid.rivers } : {}),
    enemies: filled.enemies,
    boss: null,
    collectibles: sink.collectibles,
    spawnX: laid.spawn.x,
    spawnY: laid.spawn.y,
    exitTotemX: laid.exit.x,
    exitTotemY: laid.exit.y,
    checkpoints: filled.checkpoints,
    // (a deadly chasm shows the dirty water far below, World 7; World 8's treetops have none: its deadly falls drop into the dark)
    ...(watery ? { waterY: Math.max(laid.bottom, bobFoot) + 40 } : {}),
    ...(sink.zones.length ? { zones: sink.zones } : {}),
    ...(sink.clocks?.length ? { clocks: sink.clocks } : {}),
    ...(heartFalls.length ? { heartFalls } : {}),
    ...(rooms.length ? { kit: { rooms } } : {}),
    // (a brief that names a cast: the kinds the kit runs, with whatever drop traps the stage's props laid, castPlay.types.ts)
    proto: Object.assign(proto, Object.keys(filled.extras).length ? { gen2: filled.extras } : {}, castOf(req.kit.manifest.graphs?.briefs?.[budget.id], proto)),
    meta: { attempt: seed, chunks: laid.sections.map((s) => s.template), width: laid.width, pieces: laid.sections.map((s) => ({ k: s.template, x0: R(s.x0), x1: R(s.x1), beat: s.phase })) },
    gen2: meta,
  };
  ASKS.set(stage, laid.asks ?? []);
  // (each section's own pieces (never its seam: a pit's floor and walls), for a chase's lay on the built stage, chaseLay.ts)
  // (and a brief's post: its doors stand on the route's own pieces, postLay.ts)
  if (graph.nodes.some((n) => n.job === 'pressure') || req.kit.manifest.graphs?.briefs?.[budget.id]?.post) PIECES_OF.set(stage, new Map(laid.sections.map((s) => [s.uid, s.pieces.map((q) => ({ platform: q.platform, main: q.main }))])));
  // (a graph with a designer's asks: each node's sections as laid, for the check in applyVerdicts, nodeAsks.ts)
  if (graph.nodes.some((n) => n.asked)) {
    const byId = new Map(req.kit.manifest.sections.map((t) => [t.id, t]));
    LAID_NODES.set(stage, new Map(graph.nodes.map((n) => [n.id, laid.sections.filter((q) => q.node === n.id).map((q) => {
      const t = byId.get(q.template);
      const double = !!t && (t.teaches === 'double' || (t.uses ?? []).includes('double') || (t.needs ?? []).includes('double'));
      // (and whether it laid a piece on a clock, its own wood or what a lay hung on it: a wheel's buckets, a pond's beat pads; nodeAsks CLOCK_LETTER)
      const clocked = [...q.pieces.map((x) => x.platform), ...q.seam].some(onClock);
      return { ...(t?.content ? { content: t.content } : {}), double, dy: q.exit.y - q.entry.y, ...(clocked ? { clocked: true as const } : {}) };
    })])));
  }
  return { stage, laid };
}
/** a graph with chase nodes: each section's own pieces and which are the route's (PlacedPiece.main), read by layChase in buildGen2Stage */
const PIECES_OF = new WeakMap<Gen2Stage, Map<string, Array<{ platform: Platform; main: boolean }>>>();

/**
 * a built roll as buildGen2Stage lays it, for a caller's judge (BuildRequest.also) in the search: a graph with chase nodes gets its chase
 * laid on a COPY (the stage and its sections' pieces cloned together, so the pieces are the copy's own platforms: layChase cuts by
 * them), and the search keeps its own build, whose chase is laid once, after (ENG-CL (7b)). Any other roll is handed as it is.
 */
function asLaid(st: Gen2Stage, kit: WorldKit, easy: boolean): Gen2Stage {
  const pm = PIECES_OF.get(st);
  if (!pm) return st;
  const [c, m] = structuredClone([st, pm] as const);
  layChaseStage(c, (uid) => m.get(uid) ?? [], kit, easy);
  return c;
}

/** a roll's chase laid on its built stage (chaseLay.ts), then its rolling hazards (rollLay.ts rollsOf): what is wrong with either, by name */
function layChaseStage(st: Gen2Stage, piecesOf: (uid: string) => ReadonlyArray<{ platform: Platform; main: boolean }>, kit: WorldKit, easy: boolean): string[] {
  const chase = layChase(st, piecesOf);
  // (the world's settle again on the cut stage: ENG-LOOK2 (1c); it refuses nothing)
  settleLaid(st, kit.settle);
  const r = rollsOf(st as never, kit.manifest.rolls, easy);
  if (r.specs.length) st.rolling = r.specs;
  // (a brief that names a pacer: laid on the finished ground, its time from the laid race leg, pacerLay.ts)
  const table = st.gen2.brief?.pacer;
  const paced = table ? layPacer(st, table, kit.manifest.rivers ?? {}, easy) : { problems: [] };
  // (and its end lines, from the brief's tip ids, in the world's own words: said once as he reaches the dock, engine.ts sayRaceEnd)
  const endSpec = st.gen2.brief?.raceEnd;
  const ended: { ends?: RaceEnds<RaceEndSaid>; problems: string[] } = paced.pacer && endSpec ? raceEndsOf(endSpec, kit.manifest.tips ?? {}) : { problems: [] };
  if (paced.pacer) st.pacer = ended.ends ? { ...paced.pacer, ends: ended.ends } : paced.pacer;
  // (a brief that names a flood: its clock from the last cage met, its waters from the rows marked for it, floodLay.ts)
  const floodRow = st.gen2.brief?.flood;
  const flooded = floodRow ? layFlood(st, floodRow, easy) : { problems: [] };
  if (flooded.flood) st.flood = flooded.flood;
  // (a brief's post: doors on the way out, replies home, postLay.ts)
  const spec = st.gen2.brief?.post;
  const posted = spec ? layPost(st, spec, piecesOf) : { problems: [] };
  if (posted.post) st.post = posted.post;
  // (a brief's column dress: a set piece at every column's foot, behind its ledges, columnDressLay.ts; it moves nothing)
  const dressSpec = st.gen2.brief?.columnDress;
  const dressed = dressSpec ? layColumnDress(st.gen2.tower?.legs ?? [], dressSpec) : { problems: [] };
  if (dressed.dress) st.columnDress = dressed.dress;
  // (a brief's tempo, last: every liana locked to the bar, then every clock the stage laid held to it, each one off named, tempo.ts)
  const tempo = st.gen2.brief?.tempo;
  const timed = tempo ? layTempo(st, tempo, easy) : { problems: [] };
  // (the twist, ENG-29-e G1: the brief's section mark laid as the x spans where the drum doubles, tempo.ts doubleSpans)
  const doubled = tempo ? doubleSpans(tempo, st.gen2.sections) : { problems: [] };
  if (tempo) st.tempo = doubled.spans ? { ...tempo, double: doubled.spans } : tempo;
  return [...chase.problems, ...r.problems, ...paced.problems, ...ended.problems, ...flooded.problems, ...posted.problems, ...dressed.problems, ...timed.problems, ...doubled.problems];
}
/** a graph with asks: each node's sections as laid (content type, the double, exit less entry height), read by applyVerdicts */
const LAID_NODES = new WeakMap<Gen2Stage, Map<string, Array<{ content?: string; double: boolean; dy: number; clocked?: true }>>>();

/** each designer's ask the built stage did not lay, by name (nodeAsks.ts): the creatures that stayed, the finds, the pickups and the
 *  falls under each node's span, read off the finished stage */
function dialMisses(st: Gen2Stage, M: WorldManifest, easy: boolean): string[] {
  const nodes = st.gen2.graph.nodes;
  if (!nodes.some((n) => n.asked)) return [];
  const laidNodes = LAID_NODES.get(st);
  const nodeOf = new Map(st.gen2.sections.map((q) => [q.uid, q.node]));
  const at = new Set(st.enemies.map((e) => e.x));
  const sleeper = new Set(M.creatures.filter((c) => c.tags?.includes('sleeper')).map((c) => c.id));
  const byId = new Map(M.sections.map((t) => [t.id, t]));
  const tplOf = new Map(st.gen2.sections.map((q) => [q.uid, byId.get(q.template)]));
  const propTags = new Map(M.props.map((p) => [p.id, p.tags]));
  // (a node's hazard ask is a fall the node lays on its route: a hole under the route is the earth's, never the node's hazard, DropSite)
  const falls = (st.gen2.drops ?? []).filter((d) => !d.site).map((d) => ({ x0: d.x0, x1: d.x1, kind: fallHazard(d) as string }));
  const out: string[] = [];
  const reg = hazardRegistry(M.hazards);
  const zones = (st.zones ?? []).map((z) => ({ x0: z.x0, x1: z.x1, kind: z.kind as string }));
  nodes.forEach((n, k) => {
    if (!n.asked) return;
    const token = st.gen2.code?.[k] ?? n.id;
    const fills = st.gen2.fills.filter((f) => nodeOf.get(f.section) === n.id);
    const secs = st.gen2.sections.filter((q) => q.node === n.id);
    const laidNode = {
      id: n.id, token,
      sections: laidNodes?.get(n.id) ?? [],
      enemies: fills.filter((f) => f.role === 'enemy' && f.what && at.has(R(f.x))).map((f) => ({ kind: f.what!, asleep: sleeper.has(f.what!) })),
      finds: fills.filter((f) => f.role === 'find' && f.what).map((f) => f.what!),
      pickups: fills.filter((f) => f.role === 'pickup' && f.what).reduce((s, f) => s + (f.count ?? tplOf.get(f.section)?.sockets.find((q) => q.id === f.socket)?.count ?? 1), 0),
      props: fills.filter((f) => f.role === 'prop' && f.what).map((f) => propTags.get(f.what!) ?? []),
      clocked: (laidNodes?.get(n.id) ?? []).filter((q) => q.clocked).length,
    };
    if (!laidNodes && (n.asked.shape || n.asked.content || n.asked.move)) out.push(`node ${n.id} "${token}": its sections' heights were not kept for the check`);
    out.push(...askMisses(n.asked, laidNode, M.creatures, easy));
    // (a registered hazard's refusal is named whether or not the node laid a section; a fall is read under the sections, as ever)
    const span: [number, number] = secs.length ? [Math.min(...secs.map((q) => q.x0)), Math.max(...secs.map((q) => q.x1))] : [0, 0];
    const h = n.asked.dials?.hazard;
    if (secs.length || (h && (h.clock || !(HAZARDS as readonly string[]).includes(h.kind)))) out.push(...hazardMiss(n.asked, n.id, token, span, falls, reg, zones, M.sections));
  });
  return out;
}
/** each built stage's route asks (laid in world px), read by applyVerdicts; kept off gen2 so the built stage carries the verdicts only */
// (kept by the walked path's module, so the door's count on the finished stage reads the same asks: walkedSpan.ts LAID_ASKS, petals.ts markWalked)
const ASKS = LAID_ASKS as WeakMap<Gen2Stage, NonNullable<Laid['asks']>>;
/** the asks the lay laid on a built stage (world px), for the tools that read the route (reference/qa-reports/ENG-16I) */
export const laidAsks = (st: Gen2Stage): NonNullable<Laid['asks']> => ASKS.get(st) ?? [];

/**
 * levelCheck on the stage as this difficulty will play it: an Easy purge or gauntlet is held to easyMode's goal (budget.quota.check,
 * round(0.6 x the goal)), which the engine's easyStage sets at play; the stage itself keeps the designed goal in its config
 * `air`: false on a replayed proven plan only (levelCheck.ts CheckOptions.air).
 */
export function checkStage(st: GeneratedStage, budget: StageBudget, air = true): ReturnType<typeof validateStage> {
  const cfg = st.config;
  const held = budget.quota.check === cfg.targetCount ? st : { ...st, config: { ...cfg, targetCount: budget.quota.check } };
  // (a stage of legs: no run leg laid over another (legs.ts legOverlaps; 2-7's design, Pushback 1: a leg laid back left at the ground of
  // the leg before it lies on top of it). The graph's own fault: refused by name and alone, so no repair swaps a section for it (a swap
  // cannot mend it, and the swaps spent the pool: refuseNotThrow.test's rule), ENG-27)
  const legsLaid = (st as Partial<Gen2Stage>).gen2?.tower?.legs;
  const over = legsLaid ? legOverlaps(legsLaid) : [];
  if (over.length) return { ...validateStage(held, { slots: false, air }), ok: false, errors: over.map((e) => `legs: ${e}`) };
  // (1-1 links level jumps by the flown arcs too, R-165.61; every other stage exactly as before)
  // (the walk-under slot rule judges the finished stage only: slots false in the roll, levelCheck.ts CheckOptions.slots)
  const res0 = judgedOnArcs(budget.id) ? validateStage(held, { arcs: linkArcs(budget.difficulty, budget.id), slots: false, air }) : validateStage(held, { slots: false, air });
  // (every log river is held to riverLay's fairness: logs a hop apart and evenly spaced, a beat he can count, a bank to board from and the
  // next log's tell in view; riverFaults, the same rule the hand-built World 2 is held to. A stage with no log river gets nothing)
  const wet = [...riverFaults(st, budget.difficulty).map((e) => `river: ${e}`), ...padFaults(st).map((e) => `pads: ${e}`), ...snapFaults(st, budget.difficulty).map((e) => `snap: ${e}`), ...beatCastFaults(st, budget.world).map((e) => `cast: ${e}`), ...wheelFaults(st, budget.difficulty).map((e) => `wheel: ${e}`)];
  const res = wet.length ? { ...res0, ok: false, errors: [...res0.errors, ...wet] } : res0;
  // (crumbling tiles are never needed, STAGE-RULES §1: the stage with every tile gone still reaches the shrine and its goal. Only a
  // petal or a heart over a tile may be out of reach without them: it is a tile's reward)
  // (and a creaky limb laid before its lesson is over: creak.ts. One after it may be the way, Matt's rule)
  if (!st.platforms.some(needless)) return res;
  const bareSt = { ...held, platforms: held.platforms.filter((p) => !needless(p)) };
  const bare = judgedOnArcs(budget.id) ? validateStage(bareSt, { arcs: linkArcs(budget.difficulty, budget.id), slots: false, air }) : validateStage(bareSt, { slots: false, air });
  const need = bare.errors.filter((e) => !/^(flower|leaf|heart) #/.test(e)).map((e) => `crumbling tiles needed: ${e}`);
  return need.length ? { ...res, ok: false, errors: [...res.errors, ...need] } : res;
}

/**
 * The block rule (NODES.md §8.7 B1-B4, as amended at 5:44 PM): a block can't be walked round. A 'double' block's landing is reached by
 * no single jump from any platform before it (the take-off, the floor road, a pit's floor or its steps, a catch bough, a stone, a
 * stump), with 20 px to spare in height and in reach: so its rise is past a single jump's 108 + 20, or its gap past a single's reach +
 * 20, and nothing under it stairs past (a pit floor or a bough at least 128 px under it). A 'bounce' block's landing is reached by no
 * double from anything (the stump under the mushroom included), with 15 px to spare: only the bounce lands it. The mushroom itself is
 * never a take-off (no one stands on one). Each breach names the section, so the check swaps it.
 */
export function blockBreaches(laid: Laid, platforms: readonly Platform[], arcsOf?: { setting: Difficulty; stageId: string }): Array<{ uid: string; why: string }> {
  const out: Array<{ uid: string; why: string }> = [];
  // (1-1, R-165.61: the lesser move at its best, flown, with bands.md's 5 px spare: one jump's climb and its any-timing gap for a 'double'
  // block; for a 'bounce' block the plain double, held. Every other stage: the closed form below, as before)
  const L = arcsOf ? lesserArcs(arcsOf.setting, arcsOf.stageId) : undefined;
  for (const b of laid.blocks ?? []) {
    const to = b.landing, dbl = b.kind === 'bounce', spare = dbl ? 15 : 20;
    for (const from of platforms) {
      if (from === to || from.type === 'bouncy' || from.x >= to.x) continue;
      const up = from.y - to.y;
      if (L) {
        const m = dbl ? L.double : L.single, thin = !(to.type === 'solid' && to.height >= BLOCK_H.px);
        const gap = Math.max(0, to.x - (from.x + from.width));
        if (up + SPARE.px > (thin ? m.climb.thin : m.climb.block) || gap > m.gap + SPARE.px) continue;
        out.push({ uid: b.uid, why: `${b.kind} block at ${b.key} (x ${to.x}) is reached by a ${dbl ? 'double' : 'single jump'} from the platform at x ${from.x}, y ${from.y} (${up} px under, ${gap} px across; flown, reach.ts)` });
        break;
      }
      if (up + spare > (dbl ? DOUBLE_RISE : JUMP_RISE)) continue;
      const gap = Math.max(0, to.x - (from.x + from.width));
      const reach = reachJump(Math.max(0, up), dbl);
      if (reach >= 0 && gap <= reach + 20) {
        out.push({ uid: b.uid, why: `${b.kind} block at ${b.key} (x ${to.x}) is reached by a ${dbl ? 'double' : 'single jump'} from the platform at x ${from.x}, y ${from.y} (${up} px under, ${gap} px across)` });
        break;
      }
    }
  }
  return out;
}

/** what the validation pass decided */
/** (`thin`: it passes, but a purge or gauntlet holds fewer animals than it lays for, its goal + 2: worth a longer stage if there is time) */
type Verdict = { ok: true; thin?: boolean } | { ok: false; swap?: number; reroll?: boolean; short?: boolean; why?: string };

/**
 * Pass 5: levelCheck (which runs puzzleCheck on the rooms), then local repair (D3, Part 1 Pass 5's "self-healing"):
 *   a pickup the check finds out of reach, inside a platform, overlapping or past the shrine is taken out (never a quota item);
 *   an animal too close to a safe spot is taken out;
 *   an unreachable piece of the route: a stepping stone in the seam before the first section that cannot be reached;
 *   still unreachable there, or a room that cannot be solved: that one section is swapped (the caller bans it at that slot);
 *   a purge's or gauntlet's animals short of its goal: a longer stage (the caller adds a section);
 *   anything else (another quota short): a whole re-roll.
 * `air`: false on a replayed proven plan only (levelCheck.ts CheckOptions.air).
 */
export function checkAndRepair(b: Built, budget: StageBudget, repairs: Repair[], tried: Set<string>, landings = true, air = true): Verdict {
  const st = b.stage;
  // (a rolled graph's teach or test whose block can be walked round is swapped: the place rule comes before the level check)
  // (and one whose laid exit left the corridor: the way on is lost past it, whichever section comes next)
  const stray = b.laid.strays?.[0];
  if (stray) return { ok: false, swap: Number(stray.uid.slice(1)) - 1, why: `its exit at y ${stray.y} is outside the corridor` };
  // (and a designed drop not in view on the finished stage (its landing from its lip, nothing across its fall): swapped by name, never
  // laid blind, ENG-DROP; judged here, once every piece is laid, as the camera will see it)
  for (const d of b.laid.drops ?? []) {
    const why = dropSeen(d.top, d.floor, st.platforms, d.px);
    if (why) return { ok: false, swap: Number(d.uid.slice(1)) - 1, why: `${d.id}: its designed drop of ${d.px} px ${why}` };
  }
  // (R-165.226: a stone no piece and no move keeps on its ground: its section is swapped)
  const loose = b.laid.unsettled?.[0];
  if (loose) return { ok: false, swap: Number(loose.uid.slice(1)) - 1, why: `a stone at x ${loose.x} is drawn past its ground's lip` };
  const walked = blockBreaches(b.laid, st.platforms, judgedOnArcs(budget.id) ? { setting: budget.difficulty, stageId: budget.id } : undefined);
  if (walked.length) return { ok: false, swap: Number(walked[0].uid.slice(1)) - 1, why: `the block is walked round: ${walked[0].why}` };
  // (Y2, R-165.120: a judged stage's idle mushrooms are taken up and its dead-zone petals moved to a piece a clean flight reaches, inside
  // their own section, BEFORE the level check reads them: the generator stops laying what landing.dead-zone and bounce.no-purpose refuse,
  // instead of the search swapping sections for them. A build with neither changes nothing; a replay runs this same step)
  if (landings && judgedOnArcs(budget.id)) {
    // (a petal row moves inside its own section, never in or out of a room)
    const within = (x: number): readonly [number, number] | undefined => {
      const q = b.laid.sections.find((s) => x >= s.x0 && x <= s.x1);
      return q && !q.room ? [q.x0, q.x1] : undefined;
    };
    const fix = repairLandings(st.platforms, st.collectibles, budget.difficulty, within);
    if (fix.caps.length) {
      st.platforms = st.platforms.filter((p) => !fix.caps.includes(p));
      repairs.push({ kind: 'stretch', note: `landings: ${fix.caps.length} mushroom(s) with no purpose taken up (x ${fix.caps.map((p) => R(p.x)).join(', ')})` });
    }
    if (fix.moved) repairs.push({ kind: 'stretch', note: `landings: ${fix.moved} petal(s) moved off a dead zone` });
  }
  for (let it = 0; it < 8; it++) {
    const res = checkStage(st, budget, air);
    if (res.ok) {
      const fights = fightsForGoal(budget);
      const before = st.enemies.filter((e) => e.x <= st.exitTotemX - 200).length;
      return fights && before < budget.quota.lay ? { ok: true, thin: true } : { ok: true };
    }
    let fixed = false;
    let unreachable = false;
    for (const err of res.errors) {
      let m = /^enemy #(\d+) stands too close/.exec(err);
      if (m) {
        st.enemies = st.enemies.filter((e) => e.id !== Number(m![1]));
        repairs.push({ kind: 'stretch', note: `animal ${m[1]} taken out: too near a safe spot` });
        fixed = true;
        continue;
      }
      m = /^(flower|leaf|fruit|heart) #(\d+)/.exec(err);
      if (m && /out of reach|inside platform|overlap|outside the walkable|past the shrine/.test(err)) {
        const id = Number(m[2]);
        // (a bloom, GraphBrief.offRoad, is never in a harvest's count: one that cannot stand goes as a petal does outside a harvest)
        if (m[1] === 'fruit' || budget.archetype !== 'harvest' || st.collectibles.filter((c) => c.type === 'flower').length > budget.quota.lay) {
          st.collectibles = st.collectibles.filter((c) => c.id !== id);
          fixed = true;
          continue;
        }
      }
      m = /^room (s\d+)-/.exec(err);
      if (m) return { ok: false, swap: Number(m[1].slice(1)) - 1 };
      if (/not reachable|is not on a reachable platform/.test(err)) unreachable = true;
    }
    if (unreachable) {
      const reach = new Set(res.reachableIds);
      const bad = b.laid.sections.findIndex((s) => s.pieces.some((p) => p.main && !reach.has(p.platform.id)));
      if (bad < 0) return { ok: false, reroll: true };
      const sec = b.laid.sections[bad];
      const key = `stone:${sec.uid}`;
      const seam = b.laid.gaps.find((g) => g.section === sec.uid && g.from && g.to);
      // (a stone helps only when the way IN is what fails: the section's entry piece cannot be reached from the one before)
      if (!tried.has(key) && seam?.from && seam.to && reach.has(seam.from.id) && !reach.has(seam.to.id)) {
        tried.add(key);
        const stone: Platform = { id: Math.max(...st.platforms.map((p) => p.id).filter((i) => i < 900000)) + 1, x: R((seam.x0 + seam.x1) / 2 - 42), y: R((seam.from.y + seam.to.y) / 2), width: 84, height: 22, type: 'solid', style: 'moss_stone' };
        const la = judgedOnArcs(budget.id) ? linkArcs(budget.difficulty, budget.id) : undefined;
        if (jumpOK(seam.from, stone, false, la).ok && jumpOK(stone, seam.to, false, la).ok) {
          st.platforms.push(stone);
          repairs.push({ kind: 'stone', section: sec.uid, note: `a stone in the seam before ${sec.template}` });
          fixed = true;
        }
      }
      if (!fixed) return { ok: false, swap: bad };
    }
    // (a purge or gauntlet whose top-up found no room for the goal's animals: a longer stage, not a new roll)
    const fights = fightsForGoal(budget);
    if (!fixed && fights && res.errors.some((e) => /^not enough enemies/.test(e))) return { ok: false, short: true };
    if (!fixed) return { ok: false, reroll: true };
  }
  return { ok: false, reroll: true };
}

/** the swing figures of a plan's lay, while the list's writer builds it (checkReplay hands them on with the rest) */
const NOTED = new WeakMap<object, unknown[]>();
/** a proven plan's lay: from the swing figures it keeps; noting them, when the list's writer asks what to keep; or as ever */
function layReplay(R: NonNullable<BuildRequest['replay']>, lay: () => Built): Built {
  if (R.kept) return layWith(R.kept.t ?? [], lay);
  if (!listening()) return lay();
  const at: unknown[] = [];
  NOTED.set(R, at);
  return layNoting(at, lay);
}

/**
 * The check of a plan laid once, with its repair: a proven plan's own (`R`, no air judged) or the one Easy takes from Normal's build. A plan
 * that carries what the check did to it (`kept`, kept.ts) has it done again and is not checked again.
 */
function checkReplay(b: Built, budget: StageBudget, repairs: Repair[], R: BuildRequest['replay']): Verdict {
  if (R?.kept) { doKept(R.kept, b.stage); return { ok: true }; }
  const heard = R && listening(), was = heard && listsLaid(b.stage);
  const v = checkAndRepair(b, budget, repairs, new Set(), true, !R);
  if (heard && was) { const k = v.ok ? keptOf(was, b.stage) : null, t = NOTED.get(R); heard.built(k && t?.length ? { ...k, t } : k); }
  return v;
}

/**
 * Build one stage: passes 1-6, the repair loop and the length loop. Easy first lays Normal's plan (the section sequence), so the
 * two difficulties are the same stage under different rules. Deterministic: the same request gives the same stage.
 */
/**
 * A rolled stage's tip fires only while his feet are inside its section's height band (R-165.236; StageHint.band, engine.ts): from
 * `TIP_BAND.over` above the section's highest surface to `TIP_BAND.under` below its lowest. The surfaces are everything the section
 * laid that he can stand or hang on: its pieces, the stitcher's seams before it (a pit's floor), its entry and exit, its vines' tops and
 * bottoms. The reach numbers (planner.md §2): `over` BOUNCE_REACH 258 px, the highest his own moves lift his feet over a surface (a bounce
 * and the double); `under` DOUBLE_RISE 185 px, the lowest he can be and still reach the section's lowest piece with a jump and the
 * double. On a flat stage that holds every place he can be while over the section, so its tips fire at the frame x alone fired; on a
 * climbing stage the storeys stand apart, and a tip waits for his height (src/game/tipBand.test.ts).
 */
export const TIP_BAND = { over: BOUNCE_REACH, under: DOUBLE_RISE } as const;
export function tipBand(sec: Pick<PlacedSection, 'entry' | 'exit' | 'pieces' | 'seam' | 'vines'>): [number, number] {
  const ys = [sec.entry.y, sec.exit.y, ...sec.pieces.map((p) => p.platform.y), ...sec.vines.flatMap((v) => [v.vine.topY, v.vine.bottomY])];
  return [R(Math.min(...ys) - TIP_BAND.over), R(Math.max(...ys) + TIP_BAND.under)];
}

/**
 * Where on its route a rolled stage's tips can first be said (R-165.236). The route's line (tower.ts routeOf: the spawn, each section's
 * entry and exit in order, the totem) is walked in 4 px steps, his feet on it; a tip is said at the first step past its x with his feet in
 * its band (StageHint.band, the engine's rule), or failing that at its socket. `early`: route px from there to the tip's own socket (the
 * place the designer put the line, by what it teaches). A run's route is x itself, so there `early` is 0 by construction; a climbing or
 * descending stage's storeys share their x, and x alone said 1-4's teach lines 1,200-3,500 px of climb early.
 */
export function tipReach(st: Pick<Gen2Stage, 'spawnX'> & { proto?: { hints?: readonly StageHint[] }; gen2: Pick<Gen2Stage['gen2'], 'fills' | 'tower'> }): Array<{ what: string; x: number; y: number; at: number; socket: number; early: number }> {
  const route = st.gen2.tower?.route;
  const line = route ? [route.spawn, ...route.legs.flatMap((g) => [g.entry, g.exit]), route.exit] : [];
  const hints = st.proto?.hints ?? [];
  const out: Array<{ what: string; x: number; y: number; at: number; socket: number; early: number }> = [];
  for (const f of st.gen2.fills) {
    if (f.role !== 'tip' || !f.what || f.unsaid || f.socket === 'water') continue;
    const h = hints.find((q) => q.x === f.x && q.band);
    if (!h?.band) continue;
    // (a run's route is x: nothing past x is before the socket)
    const socket = route ? routeAt(route, f.x, f.y) : f.x - st.spawnX;
    let at = socket;
    walk: for (let i = 1, s = 0; i < line.length; i++) {
      const a = line[i - 1], b = line[i], len = Math.abs(b.x - a.x) + Math.abs(b.y - a.y), n = Math.max(1, Math.ceil(len / 4));
      for (let j = 0; j <= n; j++) {
        const x = a.x + ((b.x - a.x) * j) / n, y = a.y + ((b.y - a.y) * j) / n;
        if (x >= h.x && y >= h.band[0] && y <= h.band[1]) { at = Math.min(at, s + (len * j) / n); break walk; }
      }
      s += len;
    }
    out.push({ what: f.what, x: f.x, y: f.y, at: R(at), socket: R(socket), early: R(socket - at) });
  }
  return out;
}

/**
 * The tip verdict's reach (R-165.236): a tip may be said at most this many px of route before its socket. The route he runs at full
 * speed (PHYS.maxRun 285 px/s, planner.md §2's reach table) while the line is up (TIP_SAY_S 3.6 s): 1,026 px. Said further back, the
 * line is gone before he reaches what it teaches. 1-4 by x alone: 3,354-7,410 px; with the bands at most 860 (16 builds, 11-14)
 */
/** seconds a stage tip is up (engine.ts says a stage's tips for this long; TIP_NEAR is what he runs in it) */
export const TIP_SAY_S = 3.6;
export const TIP_NEAR = Math.round(PHYS.maxRun * TIP_SAY_S);
/**
 * A rolled stage's tips judged (R-165.236), each miss by name: a tip said more than TIP_NEAR px of route before its socket (tipReach),
 * and a teach tip whose section is not the first on the route to show what it teaches (its template's `teaches`: an earlier section
 * teaches or uses it, so the line comes after the thing). Every stage; on a run the first can not happen (its route is x).
 */
export function tipMisses(st: Parameters<typeof tipReach>[0] & { gen2: Pick<Gen2Stage['gen2'], 'sections'> }, M: Pick<WorldManifest, 'sections'>): string[] {
  const out = tipReach(st).filter((q) => q.early > TIP_NEAR).map((q) => `tip "${q.what}" (x ${q.x}, y ${q.y}) is said ${q.early} px of route before its socket, past TIP_NEAR ${TIP_NEAR}`);
  const tpl = new Map(M.sections.map((t) => [t.id, t]));
  const order = st.gen2.sections.map((q) => q.uid);
  for (const f of st.gen2.fills) {
    if (f.role !== 'tip' || !f.what || f.unsaid || f.socket === 'water') continue;
    const k = order.indexOf(f.section);
    const m = tpl.get(st.gen2.sections[k]?.template ?? '')?.teaches;
    if (!m) continue;
    const first = st.gen2.sections.findIndex((q) => { const t = tpl.get(q.template); return t?.teaches === m || (t?.uses ?? []).includes(m); });
    if (first >= 0 && first < k) out.push(`tip "${f.what}" teaches ${m} in ${f.section}, but ${st.gen2.sections[first].uid} shows it first`);
  }
  return out;
}

/** a Dot line's id to the words a tip says: the kit's own (manifest.tips, World 1's W1_TIPS built from dotLinesData), one source;
 *  undefined when the kit has none, and the roll fails by name (the lead, 11-06: a kit that forgets a tip fails loudly) */
export function tipWords(tips: Readonly<Record<string, string>> | undefined, id: string): string | undefined {
  return tips?.[id];
}

/** a level stage's swing (GraphBrief.trend 'level'): how far the route may stand from its starting height before the pick leans back */
const LEVEL_SWING = 110;
/** a stage's pool: its world's sections whose `feel` names the stage (or is unset) and whose `not` names nothing the stage owns */
export function stagePool(M: WorldManifest, stageId: string): SectionTemplate[] {
  const owns = new Set(M.owns?.[stageId] ?? []);
  // (a brief that picks by need, GraphBrief.pick: the world's whole library less what is parked, what the deal holds no type for and
  // what the stage refuses; `feel` names no stage there)
  const brief = M.graphs?.briefs?.[stageId], pick = brief?.pick, deal = brief?.deal ?? M.graphs?.mix;
  const fits = (t: SectionTemplate) => (pick
    ? !t.parked && !(t.own && !t.feel?.includes(stageId)) && !t.feel?.some((f) => pick.refuse?.includes(f)) && (!t.content || t.content === 'structural' || !deal || t.content in deal)
    : !t.feel || t.feel.includes(stageId));
  return M.sections.filter((t) => fits(t) && !(t.not ?? []).some((x) => owns.has(x)));
}

/**
 * A built roll's errors, everything that fails it by name: its own (a check that failed), a tip with no words, a slot filled past its rule
 * (Law 22), a required section with no node, and every V-rule breach in its realised node code (the red team's RT-ENGINE #6)
 */
export function rollErrors(g: Pick<Gen2Stage['gen2'], 'errors' | 'fills' | 'loosened' | 'missing' | 'codeErrors' | 'windowMiss' | 'flagMiss' | 'towerMiss' | 'verdicts'> & Pick<Partial<Gen2Stage['gen2']>, 'dialMiss'>): string[] {
  const st = { gen2: { ...g, errors: [...(g.errors ?? [])] } };
  // (a tip whose id has no Dot line fails the roll: it was never shown)
  const unsaid = [...new Set(st.gen2.fills.filter((f) => f.role === 'tip' && f.unsaid).map((f) => f.what))];
  if (unsaid.length) st.gen2.errors.push(...unsaid.map((m) => `tip "${m}" has no Dot line in the kit's tips`));
  // (a posted sentry's socket with no ground to stand on, ENG-29-e: named, never laid elsewhere)
  st.gen2.errors.push(...st.gen2.fills.filter((f) => f.unposted).map((f) => `posted: ${f.unposted}`));
  // (Law 22, R1 §4.1, the lead's 7:00 PM ruling: a slot its rules could not fill FAILS the roll, the missing piece named; never a looser
  // rule and never a re-roll. The stage is still returned, for the report; its errors say why it fails)
  if (st.gen2.loosened?.length) st.gen2.errors.push(...st.gen2.loosened.map((l) => `pool short at ${l.replace(/, filled by its (job|phase)\)$/, ')')}`));
  if (st.gen2.missing?.length) st.gen2.errors.push(...st.gen2.missing);
  // (the red team, RT-ENGINE #6: a V-rule breach in the realised node code fails the roll too, by name; it was only written to
  // codeErrors, so a roll breaking V1-V20 with every slot filled would have reached the game as clean)
  if (st.gen2.codeErrors?.length) st.gen2.errors.push(...st.gen2.codeErrors.map((e) => `node code: ${e}`));
  if (st.gen2.windowMiss) st.gen2.errors.push(st.gen2.windowMiss);
  if (st.gen2.flagMiss?.length) st.gen2.errors.push(...st.gen2.flagMiss);
  if (st.gen2.towerMiss?.length) st.gen2.errors.push(...st.gen2.towerMiss);
  if (st.gen2.dialMiss?.length) st.gen2.errors.push(...st.gen2.dialMiss.map((m) => `ask: ${m}`));
  // (R-165.61: a refused roll's verdicts, by name: `errors` derived from the RollVerdict, each line once, Normal's then Easy's)
  for (const d of ['normal', 'easy'] as const) for (const l of verdictLines(g.verdicts?.[d])) if (!st.gen2.errors.includes(l)) st.gen2.errors.push(l);
  return st.gen2.errors;
}

/** a stage that lays a hurt floor carries its row's lesson and clearStart, and where the lesson's showing piece ends (Gen2Meta.hurt) */
function hurtMeta(laid: Laid, M: WorldManifest): Pick<Gen2Stage['gen2'], 'hurt'> {
  const H = M.hurtFloor;
  if (!H || !laid.heartFalls.some((z) => z.y !== undefined)) return {};
  const show = laid.sections.find((s) => M.sections.find((t) => t.id === s.template)?.teaches === H.lesson)?.pieces.find((p) => p.key === 'show')?.platform;
  return { hurt: { lesson: H.lesson, clearStart: H.clearStart, ...(show ? { shown: R(show.x + show.width), ...(laid.tower ? { show: { x0: R(show.x), x1: R(show.x + show.width), y: R(show.y) } } : {}) } : {}) } };
}

/**
 * Every fall on the route as a Drop (ADR-001 decision 6), read off the built stage: what it ENDS in (the engine's rule: ground under it
 * above the death line, a floor; water, a life; a soft heart-fall zone, set back on the take-off; a void fall a life unless the brief makes
 * the stage no-lethal, A1's softFalls, where it sets him back on the last still ground) and how its bottom is DRAWN (ground; a painted pit
 * floor in a soft zone; water art (World 1 reads a floorless gap as water, w1Pits; World 7's chasm paints dirty water far below); World 8's
 * dark). A lethal drop carries Dot's line and the sign when the stage put them there (proto hints, proto.gen2.waterWarnings).
 */
export function dropsOf(st: Gen2Stage, pits: Pick<WorldManifest, 'pitPainter'> = {}): Drop[] {
  const zones = st.heartFalls ?? [];
  const extras = (st.proto as { gen2?: { waterWarnings?: Array<{ x: number; y: number }> } }).gen2;
  const signs = extras?.waterWarnings ?? [];
  const hints = ((st.proto as { hints?: Array<{ x: number; text: string; passX?: number; beforeX?: number; band?: readonly [number, number] }> }).hints ?? []);
  // (the order he meets things on this stage: x on a run, the route's px on a stage with one, gen2/tower.ts alongOf)
  const met = alongOf(st), routed = !!st.gen2.tower?.route;
  const death = st.waterY ?? st.config.levelHeight;
  const world = st.gen2.budget.world;
  // (the world's pit painter paints its pit floors, its marked drops and its hurt floors: the manifest's pit rule, never a world number)
  const painted = pits.pitPainter === 'w1Pits';
  const rivers = st.rivers ?? [];
  return (st.gen2.falls ?? []).map((f): Drop => {
    const mid = (f.x0 + f.x1) / 2;
    // (a fall inside a river ends in its water, whatever floats on it (a log is no floor: it drifts away), ENG-W2b: a deep river a life,
    // drawn as the river's deep water; a splash-back river (`safe`) sets him back on the bank he left, drawn as the shallow backwater
    // (riverArt.ts RIVER_LOOK.safe, BUILD-21: the engine paints every safe river so), and the record says so)
    // (ENG-26e: the FIRST thing under the lip, river.ts waterUnder: on a stage of storeys a river's window can share x with a storey
    // above it or below the lip's floor, so water is found by x AND y, and ground between the lip and the water ends the fall first)
    const floors = st.platforms.filter((p) => p.type !== 'bouncy' && p.type !== 'drift' && p.x <= mid && p.x + p.width >= mid && p.y > f.y && p.y < death);
    const river = waterUnder(rivers, mid, f.y, floors);
    if (river?.safe) return { x0: f.x0, x1: f.x1, lipY: f.y, ...(f.site ? { site: f.site } : {}), ends: { kind: 'putback', to: 'take-off' }, look: 'safe-water-art' } as Drop;
    const ground = river ? undefined : floors.reduce<Platform | undefined>((g, p) => (!g || p.y < g.y ? p : g), undefined);
    const zone = zones.find((z) => z.soft && mid >= z.x0 && mid <= z.x1);
    const at = { x0: f.x0, x1: f.x1, lipY: f.y, ...(f.site ? { site: f.site } : {}) };
    // (a hollow's hurt floor: a heart fall, on both settings (Easy waives the heart, never the look). Its look is the hurt look only where
    // the world's painter draws it; until then it is what is drawn there today, and drop.look-lies refuses it by name)
    if (ground?.pit === 'hurt') {
      // (or a hurt floor whose piece names an art the world-agnostic painter draws as one that hurts, hurtBeds.ts HURT_BEDS: World 3's
      // hurt floor, in a world with no painter of its own. R-165.604: before, World 3's read 'ground' and no verdict saw the lie)
      // (Easy's soft hollow under a bed that hurts nothing (HURT_BEDS hurts false: World 3's moss, 3-1.md :30) is the soft drop it is: set
      // back on the take-off, drawn as a painted pit floor. World 1's floors name no row: theirs read as they did)
      if (zone && ground.floorArt && HURT_BEDS[ground.floorArt]?.hurts === false) return { ...at, ends: { kind: 'putback', to: 'take-off' }, look: 'pit-floor-art' };
      const drawn = (painted && findW1Pits(st.platforms).some((q) => q.kind === 'hurt' && q.x0 < f.x1 && q.x1 > f.x0)) || (!!ground.floorArt && HURT_BEDS[ground.floorArt]?.hurts === true);
      return { ...at, ends: { kind: 'heart', to: 'take-off' }, look: drawn ? 'hurt-art' : painted ? 'pit-floor-art' : 'ground' } as unknown as Drop;
    }
    if (ground) return { ...at, ends: { kind: 'floor', y: R(ground.y) }, look: 'ground' };
    if (river || f.kind === 'water' || (f.kind === 'void' && !st.gen2.softFalls)) {
      // (a fall he meets at its right lip, running left on a stage with a route (fillSockets' water lines): its line is said from
      // `beforeX` down to that lip, and its sign stands right of it; every other fall, as ever)
      const left = met(f.x1, f.y) < met(f.x0, f.y);
      const inBand = (q: { band?: readonly [number, number] }) => !routed || !q.band || (f.y >= q.band[0] && f.y <= q.band[1]);
      const h = left
        ? hints.find((q) => q.beforeX !== undefined && q.x >= f.x1 - 2 && q.x <= f.x1 + 2 * WATER_WARN.lead && q.beforeX >= f.x1 && q.beforeX <= f.x1 + 2 * WATER_WARN.lead && inBand(q))
        : hints.find((q) => q.x <= f.x0 && q.x >= f.x0 - 2 * WATER_WARN.lead && (q.passX ?? Infinity) >= f.x1 && inBand(q));
      const sign = signs.some((q) => Math.abs(q.x - (left ? f.x1 + 40 : f.x0 - 40)) <= 2);
      const warn = h && sign ? { warn: { dotLine: h.text, leadPx: R(left ? h.beforeX! - f.x1 : f.x0 - h.x), sign: true as const } } : {};
      return { ...at, ends: { kind: 'life', cause: river || f.kind === 'water' ? 'water' : 'void' }, look: river || f.kind === 'water' || world !== 8 ? 'water-art' : 'void-dark', ...warn } as Drop;
    }
    if (zone) return { ...at, ends: { kind: 'putback', to: 'take-off' }, look: 'pit-floor-art' };
    // (a soft fall with nothing drawn under it: World 1's painter, w1Pits, draws it as water unless the gap is marked as a drop)
    const marked = painted && findW1Pits(st.platforms).some((q) => q.kind === 'fall' && q.drop && q.x0 < f.x1 && q.x1 > f.x0);
    return { ...at, ends: { kind: 'putback', to: 'last-still-ground' }, look: painted && !marked ? 'water-art' : 'void-dark' } as unknown as Drop;
  });
}

/** the stage as the verdicts read it (verdicts.types.ts JudgedStage), on 1-1: the brief's policy, the drops, each laid jump classified
 *  (a bounce lip in a teach node is the bounce teach) with its clear height, and the gaps the built stage shows (World 1's pits) */
function judged11(st: Gen2Stage, setting: Difficulty): Judged11 & { built: Gen2Stage } {
  const nodes = st.gen2.nodes ?? [];
  // (POLISH-8, R-165.228: a teach node's FIRST double rise block is the teach's own rise, judged on its own band, 'double-teach-first';
  //  the rises after it in the node (a second D) keep the block band)
  // (a river crossing is a ride on its logs, judged by riverFaults in the check, never a 600-800 px jump: no flown arc reads it)
  const read = (ASKS.get(st) ?? []).filter((a): a is typeof a & RouteAsk => a.move !== 'ride').map((a) => {
    const node = nodes.find((n) => a.x0 >= n.x0 - 1 && a.x0 <= n.x1 + 1);
    const teach = !!node && JOB_OF[node.token[0]] === 'teach';
    return { a, node, teach, ...classify(a, teach, setting, comboGuaranteedAt('bounce-air', missionOf(st.config.id)), bounceReusedAt(missionOf(st.config.id))) };
  });
  const first = new Map<unknown, number>();
  for (const r of read) if (r.teach && r.kind === 'double-teach-rise' && r.a.x0 < (first.get(r.node) ?? Infinity)) first.set(r.node, r.a.x0);
  const asks: JudgedStage['asks'][number][] = read.map(({ a, node, teach, kind: k, figure }) => {
    const kind: typeof k = teach && k === 'double-teach-rise' && first.get(node) === a.x0 ? 'double-teach-first' : k;
    // (a single gap down a drop carries its drop, unrounded as layLocal read it, so both pick the same row: reach.ts dropArc)
    const drop = kind === 'single-gap' && a.yLand - a.yTake > LEVEL_DROP.px ? { drop: a.yLand - a.yTake } : {};
    return { section: a.section, kind, x0: a.x0, x1: a.x1, figure, move: TAUGHT[kind], headroom: headroomOf(a, st.platforms), ...drop };
  });
  return {
    stageId: st.config.id, setting, policy: st.gen2.softFalls ? 'no-lethal' : 'per-gap', drops: st.gen2.drops ?? [], asks,
    routeGaps: realFalls(st.platforms).map((q) => [q.x0, q.x1] as const), built: st,
    ...(st.gen2.tower?.flow === 'down' ? { descents: towerDescents(st.platforms, st.gen2.tower.floorY, st.gen2.tower.width) } : {}),
  } as Judged11 & { built: Gen2Stage };
}

/** the verdicts judged on a built rolled stage by the gates' own definitions (V19b's window, a rolled stage's flags), set on its gen2 and
 *  folded by rollErrors; Easy's Normal build gets them too, so a seed is clean on both settings or on neither (proven.test) */
/** applyVerdicts on the request's own setting's dials (R-165.258: an Easy build judged Normal's verdicts on Easy's swing) */
export function applyVerdicts(st: Gen2Stage, req: BuildRequest): void {
  withSetting(req.difficulty, () => applyVerdictsOn(st, req));
}
function applyVerdictsOn(st: Gen2Stage, req: BuildRequest): void {
  // (judged afresh every call: a miss from an earlier judgement of this stage never stands. The search judges a stage (rollUnmet) before
  // buildGen2Stage's last changes, a chase lay moving its flags: ENG-B4 found 2 of 30 chase rolls refused by a flag miss their own
  // flags no longer had)
  st.gen2.windowMiss = undefined;
  st.gen2.flagMiss = undefined;
  st.gen2.towerMiss = undefined;
  // (R-165.61: every fall as a Drop record, and the roll's verdicts on this setting: judged on 1-1, every name notJudged elsewhere)
  st.gen2.drops = dropsOf(st, req.kit.manifest);
  st.gen2.verdicts = { ...st.gen2.verdicts, [req.difficulty]: judgedOnArcs(req.config.id) ? judgeRoll(judged11(st, req.difficulty), PROMISES_11) : NOT_JUDGED_ALL(req.difficulty) };
  // (V19b judged on the built stage by the gate's own definition, storyChecks endAboveWindow: the slot estimate in layStage steers the lay,
  // this is the verdict, so the pipeline and stage.ts never disagree; the lead 12:57 PM, 11-06. A window start over a gap has no height:
  // a miss, as stage.ts reads it)
  if (req.kit.manifest.graphs?.briefs?.[req.config.id]?.endHigh) {
    const w = endAboveWindow(st as never);
    if (!w.pass) st.gen2.windowMiss = `V19b: the end log at y ${w.endY} is not above y ${w.windowY}, where the bough window begins (x ${w.windowX})`;
  }
  // (a rolled stage's flags judged as the tests judge them: ROLLED_FLAGS, each miss by name)
  if (req.kit.manifest.graphs?.briefs?.[req.config.id]) {
    const hardAt = (st.gen2.nodes ?? []).filter((q) => HARD_JOBS.has(JOB_OF[q.token[0] as keyof typeof JOB_OF] ?? '')).map((q, i) => ({ id: `${q.token} #${i + 1}`, x0: q.x0 }));
    const f = st.gen2.tower ? [] : rolledFlagBreaches(st, hardAt, lethalSpans(st, st.gen2.falls ?? []));
    if (f.length) st.gen2.flagMiss = f;
  }
  // (a tower, R-165.170: its flags by the same rule measured along its route, and its falls: going up a miss is caught within a
  // trunk section, going down no drop is blind; tower.ts, each miss by name)
  const T = st.gen2.tower;
  if (T) {
    const hardNodes = new Set(st.gen2.graph.nodes.filter((n) => n.job && HARD_JOBS.has(n.job)).map((n) => n.id));
    const seen = new Set<string>();
    const hardAt = st.gen2.sections.flatMap((q, k) => (hardNodes.has(q.node) && !seen.has(q.node) && seen.add(q.node) ? [{ id: q.node, s: T.route.legs[k].s0 }] : []));
    const f = towerFlagBreaches(T.route, st.checkpoints ?? [], hardAt, ROLLED_FLAGS);
    if (f.length) st.gen2.flagMiss = f;
    // (and, going up, no storey is climbed by jumps alone: the turn's vine is the only way, tower.ts towerSkips)
    // (and no shut gate is passed without opening it: a sealed piece has nothing a hop reaches beside it, tower.ts towerGates)
    const gates = (T.sealed ?? []).flatMap((id) => st.platforms.filter((q) => q.id === id));
    // (and no wood of the lay's in a gate's band: across its section's full width, level with it up to the storey its way on climbs to,
    // tower.ts towerGateRoofs; ENG-26n, 1-4 cause C)
    const gateOwn = (T.gates ?? []).flatMap(({ id, own }) => { const g = st.platforms.find((q) => q.id === id); const ids = new Set(own); return g ? [{ g, own: st.platforms.filter((q) => ids.has(q.id)) }] : []; });
    const layOf = new Set(T.lay ?? []);
    // (a stage of legs: each column is judged by itself, its own pieces handed over moved to its frame; its walls stand outside it)
    const cols = T.flow === 'legs'
      ? (T.legs ?? []).flatMap((g) => (g.frame && upOrDown(g.travel) ? [{ flow: g.travel, x0: g.frame.x0, floorY: g.floorY ?? T.floorY, turns: g.turns ?? [], own: st.platforms.filter((q) => q.x + q.width > g.frame!.x0 && q.x < g.frame!.x1 && q.y >= g.y0 - WALL.over - 1 && q.y <= (g.floorY ?? g.y1) + 1).map((q) => ({ ...q, x: q.x - g.frame!.x0 })) }] : []))
      : [{ flow: T.flow, x0: 0, floorY: T.floorY, turns: T.turns, own: st.platforms }];
    // (and straight up at every vine's top lands him on the wood there, whichever way he faces: tower.ts towerVaults, the engine's finder)
    // (and going down, no wood lies across a climb vine: the vine stops on it, tower.ts stopVines; 'a catch crosses a vine', ENG-DOWNBOT)
    // (and going down, a stopped vine's catch hands him on to its own storey, never past it: tower.ts towerHandOns, ENG-DOWNBOT)
    // (and going down, nothing lies in his hop's room over a dip's lip or a climb vine's top: tower.ts towerLids, ENG-DOWNBOT)
    // (a river's water is what lies under the ends over it: wheelLay.ts waterFloors)
    const ponds = waterFloors(st.rivers ?? []);
    const falls = [...cols.flatMap((c) => [...towerFalls(c.flow, ponds.length ? [...c.own, ...ponds] : c.own, c.floorY, T.width), ...(c.flow === 'up' ? towerSkips(c.turns, c.own) : []), ...(c.flow === 'down' ? [...towerVineCuts(c.x0 ? st.vines.map((v) => ({ ...v, x: v.x - c.x0 })) : st.vines, c.own), ...towerLids(c.x0 ? st.vines.map((v) => ({ ...v, x: v.x - c.x0 })) : st.vines, c.own), ...towerHandOns(c.x0 ? c.turns.map((t) => ({ ...t, x: t.x - c.x0 })) : c.turns, c.own, T.width), ...mustTakeVerdicts({ setting: req.difficulty, drops: (st.gen2.drops ?? []).map((d) => ({ ...d, x0: d.x0 - c.x0, x1: d.x1 - c.x0 })) as Drop[], descents: towerDescents(c.own, c.floorY, T.width) }).map((v) => `tower: ${v.line}`)] : [])].map((m) => (c.x0 ? `${m} [the column at x ${c.x0}]` : m))), ...towerGates(gates, st.platforms, st.vines), ...towerGateRoofs(gateOwn, st.platforms.filter((q) => layOf.has(q.id)), st.vines), ...towerVaults(st.vines, st.platforms)];
    // (and its tips, R-165.236: none said more than TIP_NEAR px of climb before its socket, each in the first section to show what it
    // teaches: tipMisses. x alone said 1-4's four teach lines on the start floor)
    falls.push(...tipMisses(st, req.kit.manifest));
    if (falls.length) st.gen2.towerMiss = falls;
  }
  // (the designer's asks, nodeAsks.ts: each laid, or the roll fails by name)
  const dm = dialMisses(st, req.kit.manifest, req.difficulty === 'easy');
  if (dm.length) st.gen2.dialMiss = dm;
}

/**
 * V19b's repair, from the gate's own numbers on the built stage (storyChecks endAboveWindow: the end against the route's top where the
 * bough window begins, at WINDOW_AT of the way). The end must come up by what it lacks, 20 px clear. The LAST slot after the window
 * whose pool holds a section that climbs that much more than the one laid there takes it (`lift`: the most its exit may lie under its
 * entry): the exit's step up for a small lack, the signature's higher climb for a large one. But first, when the section the window
 * stands in sets the bar by its own high point (it climbs and comes back down), that section is swapped. With neither, nothing here
 * repairs it and the stage is rolled again.
 */
function windowFix(B: Built, plan: readonly PlanSlot[], graph: MissionGraph, M: WorldManifest, budget: StageBudget, required: ReadonlySet<string>): { slot: number; lift?: number } | undefined {
  const w = endAboveWindow(B.stage as never);
  const secs = B.laid.sections;
  let ws = secs.findIndex((q) => w.windowX >= q.x0 && w.windowX <= q.x1);
  if (ws < 0) ws = secs.findIndex((q) => q.x0 > w.windowX);
  if (w.pass || ws < 0 || !Number.isFinite(w.windowY)) return undefined;
  // (the section the window stands in climbs and comes back down: its high point is the bar, and it is swapped first)
  if (w.windowY < secs[ws].exit.y - 30 && !required.has(secs[ws].template)) return { slot: ws };
  const lack = w.endY - w.windowY + 20;
  const fits = poolFits({ M, budget, nodes: graph.nodes, stageLen: graph.nodes.every((n) => n.count) ? plan.length : 0, exitDy: (t) => t.exitDy });
  const nodeOf = new Map(graph.nodes.map((n) => [n.id, n]));
  const laidN = (id: string) => plan.filter((p) => p.template === id).length;
  for (let k = secs.length - 1; k > ws; k--) {
    const n = nodeOf.get(secs[k].node);
    if (!n || required.has(secs[k].template)) continue;
    const want = Math.round(secs[k].exit.y - secs[k].entry.y - lack);
    if (M.sections.some((t) => t.id !== secs[k].template && t.exitDy <= want && fits(t, n, k) && laidN(t.id) < (t.maxPerStage ?? M.graphs?.maxPerStage ?? Infinity))) return { slot: k, lift: want };
  }
  return undefined;
}

/** one rule a built roll breaks, and the slot to change for it when the rule names a place (a plan index) */
export interface Unmet { line: string; slot?: number }

/**
 * Everything that would refuse a built roll once the search has returned it (rollErrors: a slot filled past its rule, a required section
 * with no node, a V-rule in the node code, V19b's window, the flags, the verdicts), judged on one setting's build, each with the slot it
 * names when it names one: a verdict's by where it lies (the section over its middle, or the one a seam's gap joins), a late rise that
 * ended short by its own slot. The search reads this before it takes a plan (R-165.120: these were judged only after the search had
 * returned, so no roll was ever repaired or rolled again for them).
 */
export function rollUnmet(st: Gen2Stage, req: BuildRequest): Unmet[] {
  applyVerdicts(st, req);
  const secs = st.gen2.sections;
  const slotAt = (x0: number, x1: number): number | undefined => {
    if (x1 <= 0) return undefined;
    const mid = (x0 + x1) / 2;
    const i = secs.findIndex((q) => mid >= q.x0 && mid <= q.x1);
    if (i >= 0) return i;
    const next = secs.findIndex((q) => q.x0 > mid);
    return next >= 0 ? next : undefined;
  };
  const failed = st.gen2.verdicts?.[req.difficulty];
  const at = new Map<string, number | undefined>((failed && !failed.accepted ? failed.failed : []).map((f) => [`verdict ${f.name} (${f.setting}): ${f.line}`, slotAt(f.at.x0, f.at.x1)] as const));
  return rollErrors(st.gen2).map((line): Unmet => {
    const rise = /^pool short at slot (\d+) \(.*the late rise ended/.exec(line);
    const slot = rise ? Number(rise[1]) - 1 : at.get(line);
    return slot === undefined ? { line } : { line, slot };
  });
}

/** buildGen2Stage on the request's own setting's dials (settingDials.ts, R-165.251), the caller's put back after: a tool's build is the phone's */
export function buildGen2Stage(req: BuildRequest): Gen2Stage {
  return withSetting(req.difficulty, () => buildGen2StageOn(req));
}
function buildGen2StageOn(req: BuildRequest): Gen2Stage {
  // (the stage's own pool, cut to its tags before anything is chosen: the red team 11-05, 1-2 would have been dealt 1-1's sections)
  const M0 = req.kit.manifest;
  const pool = stagePool(M0, req.config.id);
  if (pool.length !== M0.sections.length) req = { ...req, kit: { ...req.kit, manifest: { ...M0, sections: pool } } };
  const st = buildRolled(req);
  // (the ground's look, from the kit's world data: ENG-LOOK2)
  if (req.kit.manifest.ground.look) st.groundLook = req.kit.manifest.ground.look;
  // (a graph with chase nodes, job K: its stretches laid on the built ground and its flags moved onto the forks BEFORE the verdicts, so
  // the flags are judged by the same rule as every rolled stage's; a lay that cannot run is refused by name, chaseLay.ts)
  // (and its rolling nuts and fruit once the chase is laid, before the verdicts, so the ground a by-ground lay clears is the ground judged)
  const chased = layChaseStage(st, (uid) => PIECES_OF.get(st)?.get(uid) ?? [], req.kit, req.difficulty === 'easy');
  // (a proven plan under the generator's own stamp: judged when its list was written and by CI since, with every rule below; none of them
  // changes the stage. gen2/seedList.ts GEN_STAMP)
  if (req.replay?.proven && !st.gen2.errors?.length && !chased.length) { st.gen2.errors = []; return st; }
  applyVerdicts(st, req);
  st.gen2.errors = rollErrors(st.gen2);
  st.gen2.errors.push(...chased);
  // (a stage that names a cast: every drop trap is in plain view and worth using, or the roll is refused by name, dropTrap.ts)
  const traps = st.proto.cast?.traps;
  if (traps?.length) st.gen2.errors.push(...trapFaults(traps, st.collectibles.filter((c) => c.type === 'flower' || c.type === 'fruit'), st.enemies));
  // (the caller's own rules, BuildRequest.also: their lines with the rest, each once)
  for (const u of req.also?.(st, req.difficulty) ?? []) if (!st.gen2.errors.includes(u.line)) st.gen2.errors.push(u.line);
  // (the world's own judges, named on its manifest: R-165.537, worldVerdicts.ts)
  for (const l of worldVerdictLines(req.kit.manifest.verdicts, st, req.difficulty)) if (!st.gen2.errors.includes(l)) st.gen2.errors.push(l);
  return st;
}

/** how far the game's road walks from an asked seed, and its stride (a prime) */
export const PROVEN = { walk: 24, stride: 7919 } as const;
/**
 * The game's road (the red team 11-05, RT-ENGINE #3: a failed roll was built and played without a word): a roll with gen2.errors is
 * never returned. The asked seed first, then the next on a fixed walk (asked + k x PROVEN.stride), so the same asked seed always plays
 * the same stage; none in the walk: it throws, naming the first failure (never played quietly). One build a seed: Normal's loop takes a
 * plan only when Easy lays it cleanly, and Easy carries Normal's errors, so a seed is clean on both settings or on neither, and Easy is
 * Normal's stage. buildGen2Stage stays the report's road (it hands back a failed roll with its errors).
 */
export function provenGen2Stage(req: BuildRequest, walk: number = PROVEN.walk): Gen2Stage {
  let first: string[] | undefined;
  for (let k = 0; k < walk; k++) {
    const seed = req.seed + k * PROVEN.stride;
    // (a build can throw, not only fail by name, e.g. "the pool is spent": that seed has failed too, and the walk goes on; a play is
    // never handed the throw, 11-06)
    let st: Gen2Stage;
    try { st = buildGen2Stage({ ...req, seed }); } catch (e) { first ??= [`seed ${seed} threw: ${(e as Error).message}`]; continue; }
    if (st.gen2.errors?.length) { first ??= st.gen2.errors; continue; }
    // (recorded only when the walk moved off the asked seed: a seed played as asked carries nothing new)
    if (k > 0) st.gen2.proven = { asked: req.seed, used: seed, tried: k + 1 };
    return st;
  }
  throw new Error(`gen2 ${req.config.id} (${req.difficulty}): no seed of ${walk} from ${req.seed} builds cleanly (the first: ${first?.join('; ')})`);
}

/**
 * buildRolled on its own setting's dials (settingDials.ts, R-165.258): an Easy build's Normal plan is built on Normal's swing, so it is
 * Normal's plan (on a phone the engine had set Easy's before the build, so 8-5's Normal plan was re-planned on Easy's swing and Easy lost
 * its only tayra); the caller's dials are put back after
 */
function buildRolled(req: BuildRequest): Gen2Stage {
  return withSetting(req.difficulty, () => buildRolledOn(req));
}
function buildRolledOn(req: BuildRequest): Gen2Stage {
  const M = req.kit.manifest;
  if (M.handBuilt.includes(req.config.id)) throw new Error(`gen2: ${req.config.id} is hand-built`);
  const budget = planBudget(req.config, M, req.difficulty);
  const graph = missionGraph(budget, M, req.seed);
  let best: Gen2Stage | null = null;
  // (the first roll that passed its check and was refused by a rule judged on the built stage: what a seed with no clean roll returns)
  let refused: Gen2Stage | null = null;
  /** the first roll a down tower refused (tower.ts TowerRefusal): named if no roll was laid at all */
  let towerRefused: string | undefined;
  const maxRerolls = req.maxRerolls ?? 6;
  const failedAt = new Map<string, number>();
  const versionTries = new Map<string, Set<string>>();
  if (req.difficulty === 'easy') {
    // Easy is Normal's stage under Easy's rules: Normal is built first (its repairs, swaps and length loop), and Easy lays exactly its
    // plan from its seed. Easy's own repairs are only the local ones (a stone, a stray pickup or animal); its clock is held to the
    // quick player's floor (fewer animals make the typical player's model shorter, not the stage)
    // (a replayed proven plan that carries Normal's kept animals lays Easy straight from it, no Normal build: the plan and the animals are
    // what Easy takes from Normal; the seed list's --check holds it identical to the search's Easy)
    const R = req.replay?.foes ? req.replay : undefined;
    const n = R ? undefined : buildRolled({ ...req, difficulty: 'normal' });
    // (Normal's verdicts too, folded: Easy carries every error Normal has, the flags' and the window's with the rest)
    if (n) {
      // (judged as Normal plays it: its chase laid first, as buildGen2Stage lays it, so its flags are the ones it plays (ENG-B4: Easy
      // refused 2 of 30 chase rolls on Normal's flags from before its lay))
      const nChase = withSetting('normal', () => layChaseStage(n, (uid) => PIECES_OF.get(n)?.get(uid) ?? [], req.kit, false));
      applyVerdicts(n, { ...req, difficulty: 'normal' });
      n.gen2.errors = [...rollErrors(n.gen2), ...nChase, ...withSetting('normal', () => req.also?.(n, 'normal') ?? []).map((u) => u.line),
        ...withSetting('normal', () => worldVerdictLines(req.kit.manifest.verdicts, n, 'normal'))];
    }
    const repairs: Repair[] = [...(n?.gen2.repairs ?? [])];
    // (and only the animals Normal kept: Easy's are a subset of Normal's)
    // (Normal's search took no plan its Easy tower refused; a refused roll it hands back may be refused on Easy too: by name, ENG-CATCH-e)
    let b: Built;
    try {
      b = R
        ? layReplay(R, () => assemble(req, budget, graph, R.seed, { plan: R.plan }, new Map(R.foes)))
        : assemble(req, budget, graph, n!.gen2.seed, { plan: n!.gen2.plan }, keptFoes(n!));
    } catch (e) {
      if (e instanceof TowerRefusal) throw new Error(`gen2 ${req.config.id} (easy): Normal's plan refused on Easy: ${e.message}`);
      throw e;
    }
    const v = checkReplay(b, budget, repairs, R);
    const st = b.stage;
    // (kept: judged when its list was written, its running time with the rest, a number only the judges read)
    if (R?.kept) { st.gen2.rerolls = R.rerolls; return st; }
    const fast = gen2Model(st, MODEL_FAST);
    st.gen2.modelled = { typical: Math.round(gen2Model(st, MODEL_TYPICAL) * 10) / 10, fast: Math.round(fast * 10) / 10 };
    st.gen2.rerolls = n ? n.gen2.rerolls : R!.rerolls;
    st.gen2.repairs = repairs;
    // (Easy never plans its own, the red team's #4: Normal's loop took this plan only if Easy laid it cleanly, so a failure here is
    // Normal's own failure or the clock; it fails by name, with Normal's errors)
    const errs = [...(n?.gen2.errors ?? [])];
    if (!v.ok) errs.push(`Easy could not lay Normal's plan${v.why ? `: ${v.why}` : ''}`, ...checkStage(st, budget).errors);
    if (fast < budget.seconds.fastFloor) errs.push(`Easy's quick player under the floor (${fast.toFixed(1)} s, floor ${budget.seconds.fastFloor.toFixed(1)} s)`);
    st.gen2.errors = [...new Set(errs)];
    if (n?.gen2.verdicts?.normal) st.gen2.verdicts = { normal: n.gen2.verdicts.normal };
    return st;
  }
  // (a proven plan replayed, gen2/seedList.ts: the search's own final lay, one lay and its check, as the search's last step ran them)
  if (req.replay) {
    const repairs: Repair[] = [];
    const R = req.replay;
    const b = layReplay(R, () => assemble(req, budget, graph, R.seed, { plan: R.plan, recent: req.recent, usedVersions: req.usedVersions }));
    const v = checkReplay(b, budget, repairs, req.replay);
    const st = b.stage;
    st.gen2.rerolls = req.replay.rerolls;
    if (R.kept) return st;
    st.gen2.repairs = repairs;
    st.gen2.modelled = { typical: Math.round(gen2Model(st, MODEL_TYPICAL) * 10) / 10, fast: Math.round(gen2Model(st, MODEL_FAST) * 10) / 10 };
    if (!v.ok) st.gen2.errors = [`a replayed plan failed its check${v.why ? `: ${v.why}` : ''} (the seed list is stale: tools/engine/seedlist.ts)`, ...checkStage(st, budget).errors];
    return st;
  }
  // (the stage is the same on both difficulties, so Normal's build also holds Easy's quick player to the floor: Easy lays its plan)
  const easyReq: BuildRequest = { ...req, difficulty: 'easy' };
  const easyBudget = planBudget(req.config, M, 'easy');
  const byId = new Map(M.sections.map((t) => [t.id, t]));
  const required = new Set((M.required?.[req.config.id] ?? []).map((r) => r.section));
  // (Y2, R-165.120: the search runs as it always did first, the landing repair off (checkAndRepair `landings`), so every seed it laid
  // cleanly before lays the same stage now: the proven list's seeds do not move. Only a seed with no clean roll that way is searched
  // again, on fresh rolls, with the repair on: idle mushrooms taken up and dead-zone petals moved inside a roll, instead of the swaps
  // and re-rolls those two verdicts cost. Its plan replays with the repair on, as every replay runs it. A stage the verdicts do not
  // judge has one search: the repair does nothing there)
  const phases = judgedOnArcs(budget.id) ? [false, true] : [true];
  let firstRefused: Gen2Stage | null = null;
  for (const [pi, landings] of phases.entries()) {
    if (pi) {
      firstRefused = refused ?? best;
      refused = null;
      best = null;
      failedAt.clear();
      versionTries.clear();
    }
    for (let rr = 0; rr <= maxRerolls; rr++) {
      // (the second search's rolls are fresh ones, past the first's: its roll 0 is the stage's roll maxRerolls + 1)
      const roll = rr + pi * (maxRerolls + 1);
      const seed = roll === 0 ? req.seed : req.seed * 1009 + roll * 7919;
      const repairs: Repair[] = [];
      const bans = new Map<number, Set<string>>([[-1, new Set([...failedAt].filter(([, n]) => n >= 2).map(([t]) => t))]]);
      const tried = new Set<string>();
      // The first build chooses everything; after it the plan is kept, and each change is local: a swap re-chooses one slot, and the
      // length loop adds one freshly chosen section just before the shrine's node (growPlan) or takes the last one off (trimPlan). So
      // the stage converges instead of re-picking everything after a changed node (it used to swing between two plans either side of
      // the window). Once it has grown it never trims (the floors are the rule, the ceiling is not); once it has trimmed, a grow would
      // undo it, so it goes back to the last stage that met the floors instead.
      let plan: PlanSlot[] | undefined;
      let open = new Set<number>();
      let grew = false;
      let lastMeeting: Gen2Stage | null = null;
      let swapped = false;
      const lift = new Map<number, number>();
      for (let it = 0; it < 24; it++) {
        let b: Built;
        try {
          b = assemble(req, budget, graph, seed, { bans, recent: req.recent, usedVersions: req.usedVersions, plan, open, lift, pace: !!refused });
        } catch (e) {
          // (a down tower that could not mend a miss refuses the roll by name, tower.ts TowerRefusal: the roll is skipped and the stage
          // rolled again, never thrown and never shipped with the miss, ENG-CATCH-e)
          if (e instanceof TowerRefusal) { towerRefused ??= e.message; repairs.push({ kind: 'reroll', note: `roll ${roll}: ${e.message}` }); break; }
          // (a slot the after-rules' swaps left with no section: this roll's repairs are spent, and the stage is rolled again; a build
          // that throws with no such swap behind it throws as it always did. And a slot the SEARCH's own stage-wide bans left with no
          // section (a section refused twice, bans[-1]: on a designed arc, the one brick of its beat): the roll is refused, never thrown;
          // seedlist --check and every relist crashed on 2-1 when its quiet line refused beat X twice, INT-11 11-15, refuseNotThrow.test)
          const banned = (bans.get(-1)?.size ?? 0) > 0;
          if (!swapped && !banned) throw e;
          repairs.push({ kind: 'reroll', note: `${swapped ? 'no section left for a swapped slot' : `no section left once ${[...bans.get(-1)!].join(', ')} was banned from the stage`}: ${(e as Error).message}` });
          break;
        }
        let v = checkAndRepair(b, budget, repairs, tried, landings);
        const st = b.stage;
        // (Easy is Normal's stage, the red team 11-05, RT-ENGINE #4: a plan is taken only when Easy lays it cleanly too. An Easy-only breach
        // (its kinder pads widening a take-off into a block's reach, seed 124) bans that section at that slot for both settings)
        let eb: Built | undefined;
        if (v.ok) {
          // (on Easy's dials, R-165.258: Normal's build had checked Easy's lay on Normal's swing)
          // (Easy's tower refusing its lay refuses the plan, as a failed check on Easy does: Easy is Normal's stage, ENG-CATCH-e)
          const ev = withSetting('easy', (): Verdict => {
            try { eb = assemble(easyReq, easyBudget, graph, seed, { plan: b.laid.plan }, keptFoes(st)); } catch (e) {
              if (!(e instanceof TowerRefusal)) throw e;
              return { ok: false, why: e.message };
            }
            return checkAndRepair(eb, easyBudget, [], new Set(), landings);
          });
          if (!ev.ok) v = { ...ev, why: `on Easy: ${ev.why ?? 'its check fails'}` };
        }
        st.gen2.rerolls = roll;
        st.gen2.repairs = [...repairs];
        /** the section at slot `k` is banned there and the slot chosen fresh, the rest of the plan kept */
        const swapOut = (k: number, why: string | undefined, here = false) => {
          const tpl = b.laid.plan[k].template;
          const set = bans.get(k) ?? new Set<string>();
          set.add(tpl);
          bans.set(k, set);
          // (a section that failed at two slots is kept out of the whole stage: it is the section, not the seam, and the curation
          // report names it for its author; `here`, a rule judged on the built stage, bans it at its slot only: such a rule reads the
          // section among its neighbours, the join and the ground line, so the same section may stand cleanly elsewhere)
          if (!here) failedAt.set(tpl, (failedAt.get(tpl) ?? 0) + 1);
          if (failedAt.get(tpl)! >= 2) bans.set(-1, new Set([...(bans.get(-1) ?? []), tpl]));
          repairs.push({ kind: 'swap', section: `s${k + 1}`, note: `${tpl} swapped out${why ? `: ${why}` : ''}` });
          plan = b.laid.plan;
          open = new Set([k]);
          // (audit fix 3, a rolled graph's stage: a swapped-out section that taught a move takes its lesson with it, so every later slot
          // that uses the move is chosen fresh too, under the uses rule, and nothing is laid before it is taught)
          const lost = graph.id ? byId.get(tpl)?.teaches : undefined;
          if (lost) plan.forEach((p, i) => { if (i > k && byId.get(p.template)?.uses?.includes(lost)) open.add(i); });
        };
        const grow = (note: string) => {
          if (lastMeeting) return false;
          const g = growPlan(b.laid.plan, graph, byId);
          plan = g.plan;
          open = new Set([g.open]);
          grew = true;
          repairs.push({ kind: 'length', note });
          return true;
        };
        if (!v.ok) {
          st.gen2.errors = checkStage(st, budget).errors;
          if (!st.gen2.errors.length && v.why) st.gen2.errors = [v.why];
          if (!best) best = st;
          // (a trim that broke it: the stage before the trim passed)
          if (lastMeeting) return lastMeeting;
          // (the goal's animals need room: one more section; the goal itself stays as designed)
          if (v.short && grow("room for the goal's animals: one more section")) continue;
          // (a required section is never swapped out: the whole roll goes instead)
          if (v.swap !== undefined && b.laid.plan[v.swap] && required.has(b.laid.plan[v.swap].template)) {
            repairs.push({ kind: 'reroll', note: `${b.laid.plan[v.swap].template} is required here and failed: rolled again` });
            break;
          }
          // (so is one with a stone no piece keeps on its ground, R-165.226: the version laid the stone at the lip, not the section)
          // (a section whose laid exit left the corridor is first re-laid at its slot with its other versions, one by one: the version
          // took it out, not the section (1-1 seed 5 under Round 10: the level 'short' of quiet-arrival fit where its 'step' did not, and
          // banning the template threw "no section fits the goal"). Only with every version tried is it swapped out as before)
          if (v.swap !== undefined && b.laid.plan[v.swap] && /outside the corridor|drawn past its ground's lip/.test(v.why ?? '')) {
            const slot = b.laid.plan[v.swap];
            const t = byId.get(slot.template);
            const key = `${v.swap}:${slot.template}`;
            const triedV = versionTries.get(key) ?? new Set([JSON.stringify(slot.versions ?? {})]);
            const next = t ? versionCombos(t).find((c) => !triedV.has(JSON.stringify(c))) : undefined;
            if (next) {
              triedV.add(JSON.stringify(next));
              versionTries.set(key, triedV);
              repairs.push({ kind: 'swap', section: `s${v.swap + 1}`, note: `${slot.template} re-laid with versions ${Object.values(next).join(', ')}: ${v.why}` });
              plan = b.laid.plan.map((p, k) => (k === v.swap ? { ...p, versions: next } : p));
              open = new Set();
              continue;
            }
          }
          if (v.swap !== undefined && b.laid.plan[v.swap]) {
            swapOut(v.swap, v.why);
            continue;
          }
          break;
        }
        if (v.thin) {
          if (grow('room for 2 animals over the goal: one more section')) continue;
          return lastMeeting!;
        }
        // the clock (§1: at least 2 minutes for a quick player, every roll): the time model, typical and fast, and Easy's quick player
        // on the same plan (Easy has fewer animals, so it runs shorter)
        const typical = gen2Model(st, MODEL_TYPICAL);
        const fast = gen2Model(st, MODEL_FAST);
        const easyFast = gen2Model(assemble(easyReq, easyBudget, graph, seed, { plan: b.laid.plan }, keptFoes(st)).stage, MODEL_FAST);
        st.gen2.modelled = { typical: Math.round(typical * 10) / 10, fast: Math.round(fast * 10) / 10 };
        const short = typical < budget.seconds.target || fast < budget.seconds.fastFloor || easyFast < easyBudget.seconds.fastFloor;
        // (a rolled graph's stage has no ceiling, the red team's RT-ENGINE #7; Matt: "at least 2:00, no cap": its length is its section
        // count, held to the floors only. The ceiling, target x 1.1 (153 s for 1-1, under its own floor's typical), trimmed every roll
        // toward the floor and shipped the rest "long". The curated stages keep their window)
        const over = !graph.id && typical > budget.seconds.max;
        const clock = `typical ${typical.toFixed(0)} s, fast ${fast.toFixed(0)} s, Easy fast ${easyFast.toFixed(0)} s`;
        if (short) {
          if (grow(`one more section (${clock})`)) continue;
          // (it had trimmed past the floors: back to the last stage that met them)
          return lastMeeting!;
        }
        if (over && !grew) {
          const t = trimPlan(b.laid.plan, graph, byId, required);
          if (t) {
            lastMeeting = st;
            plan = t;
            open = new Set();
            repairs.push({ kind: 'length', note: `one section fewer (${clock})` });
            continue;
          }
        }
        // (R-165.120: a rolled graph's plan is taken only when nothing would refuse the roll afterwards, on either setting: the rules judged
        // on the built stage (rollUnmet) are the search's own now. One that names a place swaps the section there, as a failed check does;
        // the rest roll the stage again. A roll with nothing to answer returns here exactly as it always did)
        if (graph.id && eb) {
          let unmet = [...rollUnmet(st, req).map((u) => ({ ...u, of: b })), ...rollUnmet(eb.stage, easyReq).map((u) => ({ ...u, of: eb! }))];
          // (the caller's own rules, asked last: of a roll nothing of the pipeline's refuses)
          const pipes = unmet.length > 0;
          // (handed the roll as laid, its chase in it, on a copy: a judge measuring the roll as played was handed a chase stage with no
          // chase, and 1-8's finish refused every roll by name: ENG-CL (7b), BUILD-18 11-14)
          if (!pipes && req.also) unmet = [...req.also(asLaid(st, req.kit, false), 'normal').map((u) => ({ ...u, of: b })), ...withSetting('easy', () => req.also!(asLaid(eb!.stage, req.kit, true), 'easy')).map((u) => ({ ...u, of: eb! }))];
          if (unmet.length) {
            if (refused) refused.gen2.repairs.push({ kind: 'reroll', note: `roll ${roll}, try ${it + 1}: ${unmet[0].line}` });
            refused ??= st;
            // (each rule's own repair: V19b by its numbers (windowFix), a rule that names a place by a swap there; a required section
            // is never swapped. One rule with no repair and the stage is rolled again: a swap would not answer it)
            const fixes = unmet.map((u) => {
              if (/^V19b/.test(u.line)) return windowFix(u.of, b.laid.plan, graph, M, budget, required);
              // (a late rise that ended short, V19: its slot is asked for what it lacked, by the lay's own numbers)
              const short = u.slot !== undefined && /the late rise ended/.test(u.line) ? u.of.laid.rise?.find((q) => q.node === b.laid.plan[u.slot!]?.node) : undefined;
              if (short && !required.has(b.laid.plan[u.slot!].template)) {
                const q = u.of.laid.sections[u.slot!];
                return { slot: u.slot!, lift: Math.round(q.exit.y - q.entry.y - (short.exitY - (short.to - 20)) - 10) };
              }
              return u.slot !== undefined && b.laid.plan[u.slot] && !required.has(b.laid.plan[u.slot].template) ? { slot: u.slot } : undefined;
            });
            const k = fixes.every((f) => f) ? 0 : -1;
            if (k >= 0) {
              const f = fixes[k]!;
              if (f.lift !== undefined) lift.set(f.slot, f.lift);
              // (a caller's rule that names a section counts against the section, as a failed check does: twice, and it is out of the
              // stage's later rolls too; the pipeline's own after-rules read the seam and ban it at its slot only)
              swapOut(f.slot, unmet[k].line, pipes);
              swapped = true;
              continue;
            }
            repairs.push({ kind: 'reroll', note: `refused after its check: ${unmet[fixes.findIndex((f) => !f)].line}` });
            break;
          }
        }
        if (over) st.gen2.repairs.push({ kind: 'length', note: `ships long: no shorter meets the floors and the goal (${clock}, ceiling ${budget.seconds.max.toFixed(0)} s)` });
        return st;
      }
      if (lastMeeting) return lastMeeting;
      repairs.push({ kind: 'reroll', note: `roll ${roll} failed` });
    }
  }
  // (no clean roll either way: the first search's refused roll, as before; every roll refused by its down tower before it was laid:
  // the refusal by name, ENG-CATCH-e)
  const last = firstRefused ?? refused ?? best;
  if (!last && towerRefused) throw new Error(`gen2 ${req.config.id} (${req.difficulty}): every roll refused: ${towerRefused}`);
  return last!;
}

/** the plan with one more slot, chosen fresh (its index is returned as `open`), at the end of the node before the shrine's */
export function growPlan(plan: readonly PlanSlot[], graph: MissionGraph, byId?: ReadonlyMap<string, SectionTemplate>): { plan: PlanSlot[]; open: number } {
  // (a rolled graph grows a working node, never a rest, the arrival, the exit or a fork (one two-road section), so its quiet end stays
  // quiet: the last one whose new
  // section leaves every windowed section inside its window on the longer stage)
  if (graph.id) {
    const inWindow = (p: readonly PlanSlot[]) => p.every((q, i) => {
      const w = byId?.get(q.template)?.window;
      return !w || ((i + 0.5) / p.length >= w[0] && (i + 0.5) / p.length <= w[1]);
    });
    const works = [...graph.nodes].reverse().filter((n) => n.role !== 'rest' && n.role !== 'start' && n.role !== 'goal' && n.job !== 'fork' && n.job !== 'reward' && plan.some((p) => p.node === n.id));
    let first: { plan: PlanSlot[]; open: number } | null = null;
    for (const work of works) {
      const at = plan.reduce((k, p, i) => (p.node === work.id ? i + 1 : k), -1);
      const grown = { plan: [...plan.slice(0, at), { template: '', mirrored: false, node: work.id, join: 'walk' as const }, ...plan.slice(at)], open: at };
      first ??= grown;
      if (inWindow(grown.plan)) return grown;
    }
    if (first) return first;
  }
  const goal = graph.nodes[graph.nodes.length - 1].id;
  let at = plan.findIndex((p) => p.node === goal);
  if (at < 0) at = plan.length;
  const node = plan[at - 1]?.node ?? graph.nodes[graph.nodes.length - 2].id;
  return { plan: [...plan.slice(0, at), { template: '', mirrored: false, node, join: 'walk' }, ...plan.slice(at)], open: at };
}

/**
 * The plan less its last section before the shrine's node, from a node that keeps another (never the start, never a section that
 * teaches what one after it uses, never a room, never one in `keep`: the stage's required sections); null when nothing can go
 */
export function trimPlan(plan: readonly PlanSlot[], graph: MissionGraph, byId: ReadonlyMap<string, SectionTemplate>, keep: ReadonlySet<string> = new Set()): PlanSlot[] | null {
  const goal = graph.nodes[graph.nodes.length - 1].id;
  const start = graph.nodes[0].id;
  let end = plan.findIndex((p) => p.node === goal);
  if (end < 0) end = plan.length;
  for (let i = end - 1; i >= 0; i--) {
    const p = plan[i];
    if (p.node === start || plan.filter((q) => q.node === p.node).length < 2) continue;
    const t = byId.get(p.template);
    if (!t || t.room || keep.has(t.id)) continue;
    if (t.teaches && plan.slice(i + 1).some((q) => byId.get(q.template)?.uses?.includes(t.teaches!))) continue;
    return [...plan.slice(0, i), ...plan.slice(i + 1)];
  }
  return null;
}

/**
 * ENG-LOOK2 (1c), any stage: the world's settle (WorldKit.settle) run again on a stage whose chase is laid. The lay's own settle ran before
 * the chase cut its banks into falling sections, so a stone at a bank's foot was kept leaning on earth that falls (1-8: 23 stones drawn
 * 54-284 px over the hole once its bank goes). A stage with no chase is not touched; a piece still on its ground keeps its piece (the
 * settle starts from the laid one). One whose piece no longer fits is given one that fits where it stands, or, when only a move or
 * nothing would keep one on its ground, NO piece (Platform.cut ''): it is drawn as its ground, like the plain steps beside it. It is never
 * moved: what stands on it is already placed, and the roll is never refused for a look. What it changed, by name, for the report.
 */
export function settleLaid(st: Gen2Stage, settle: WorldKit['settle']): string[] {
  if (!settle || !st.platforms.some((p) => p.chase)) return [];
  const out: string[] = [];
  for (const { p, dx } of settle(st.platforms)) {
    if (dx === 0) continue;
    p.cut = '';
    out.push(`x ${Math.round(p.x)}`);
  }
  return out;
}

/**
 * The bonk's landing over an animal laid on a stage clock (ENG-25c; ENG-25b's bonkFlight on the real engine with the game's InputEngine,
 * reference/qa-reports/ENG-25b/bonkFlight-normal.txt): the press held through the bonk rises `over` px over its back (107; a tap 54), and
 * a tap's bounce lands up to `past` px past its middle (176, from 50 px off). A floor inside that takes his landing before the ground he
 * must kick it from (ENG-25b's middle Normal v3: it walked to its bank's end under the next section's 48 px step).
 */
export const BONK_LANDING = { over: 107, past: 176 } as const;

/**
 * An animal laid on a stage clock (Enemy.kitBeat; gen2/worlds/w2Cast.ts) keeps one the stage has, and a fair one for its kind on the beat
 * (predators/core.ts checkOnClock: a warn before every on, at least its tell long). Its GROUND (ENG-25c): no floor stands over the ground it
 * walks within its bonk's landing (BONK_LANDING: under `over` px over its back, out to `past` px past either end of where it walks), so the
 * bounce comes down where the kick is. Any world: every clock-keeping animal, by data. What is wrong, in words; none = fair (ENG-25)
 */
export function beatCastFaults(st: { enemies: readonly Enemy[]; clocks?: readonly ClockDef[]; platforms?: readonly Platform[] }, world: number): string[] {
  const out: string[] = [];
  for (const e of st.enemies) {
    if (!e.kitBeat) continue;
    const at = `${e.type} at x=${Math.round(e.x)}`;
    // (its ground: the highest floor under its middle, its top between its middle and its feet)
    const plats = st.platforms ?? [];
    const ground = plats.filter((p) => !p.broken && e.x >= p.x && e.x <= p.x + p.width && p.y >= e.y && p.y <= e.y + e.height).sort((a, b) => a.y - b.y)[0];
    if (ground) {
      const back = ground.y - e.height;
      const x0 = e.patrolMinX - BONK_LANDING.past, x1 = e.patrolMaxX + BONK_LANDING.past;
      for (const q of plats) {
        if (q === ground || q.broken || q.y >= ground.y || q.y <= back - BONK_LANDING.over || q.x >= x1 || q.x + q.width <= x0) continue;
        out.push(`${at}: a floor at x=${Math.round(q.x)} ${Math.round(ground.y - q.y)} px over its ground, inside its bonk's landing (no floor within ${BONK_LANDING.over} px over its back, out to ${BONK_LANDING.past} px past where it walks: the bounce lands there first)`);
      }
    }
    const clock = (st.clocks ?? []).find((c) => c.id === e.kitBeat!.clock);
    if (!clock) { out.push(`${at} keeps clock ${e.kitBeat.clock}, which the stage does not have`); continue; }
    const def = castDef(e.type, world);
    if (!def) { out.push(`${at}: no creature-kit kind ${e.type} in world ${world}`); continue; }
    for (const f of checkOnClock({ ...def, onBeat: true }, clock)) out.push(`${at}: ${f}`);
  }
  return out;
}
