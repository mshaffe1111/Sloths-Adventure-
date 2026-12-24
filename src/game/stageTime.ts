/**
 * How long a stage takes: a MODEL of a first-time player, not a measurement of one.
 *
 * Stage length is set in seconds, not pixels. The numbers a stage has to reach are here (targetSeconds), the model that tells how long a built
 * stage takes is here (modelStage), and both the level list (worldsData.ts) and the generator (stageGenerator.ts) use them, so what the
 * list asks for and what a test checks are the same thing.
 *
 * For a horizontal stage the model is
 *     T = walk + specials + zones + fights + collecting
 *   walk       the distance from the start to the exit, at alpha * the top running speed (a first-time player on a touch screen does not hold
 *              full speed: they stop to look at hazards, turn back and wait for animals), with every two-lane fork replaced by the time of
 *              the lane the player takes
 *   specials   swings, climbs, mushrooms, moving platforms, rivers and required ropes cost more than walking the same distance
 *   zones      waiting out clouds, gusts, vents and the tide, slowing in webs and mud
 *   fights     a few seconds for every animal on the route (less for a flier, which hovers away from the path)
 *   collecting handling time for relics and cages
 * For a vertical stage (an ascent) it is the sum of the time of every step of the climb that the generator recorded.
 *   giants     over a walking giant's stretch (gait.ts) the walk is never quicker than the giant's own script lets him by (gaitTime.ts)
 *   nets       a climb on a net at his speeds on one (net.ts NET), and his wait at each of Dot's knots (w4Kit.ts DotKnot): netSeconds, knotSeconds
 *   rooms      a level made of rooms: its route's own steps, and TIME.roomSec a room
 * Deaths and retries are not modelled: they only add time, so these are clean-run numbers.
 *
 * Three players are modelled: `typical` (takes the safe lane of every fork), `fast` (quick hands, takes the quickest lane), `slow`.
 */
import type { GeneratedStage } from './stageGenerator.ts';
import type { LaneFork, LaneRoute, ObjectiveType, Platform } from './types.ts';
import { validateStage, type CheckGraph } from './levelCheck.ts';
import { JUMP_RISE, PHYS } from './physics.ts';
import { ropeSpeed } from './rope.ts';
import { gaitFloor } from './gaitTime.ts';
import { GLIDE } from './glide.ts';
import { basketSeconds } from './basketTime.ts'; // (ENG-W6BASKET)
import { diveSeconds, diveWaitSeconds } from './diveTime.ts';
import { hornSeconds } from './hornTime.ts';
import { stretchLen } from './gait.ts';
import { PATIENCE, type PatienceSpot } from './patience.ts';
import { NET, netJoins } from './net.ts';
import { DOT_HELP, DOT_HELP_EASY, type DotKnot } from './w4Kit.ts';
import { SLIT, SLIT_EASY } from './w4Net.ts';
import { readsStates, stateRoute, type StepCosts } from './routeTime.ts';

export interface ModelParams {
  name: 'fast' | 'typical' | 'slow';
  /** the share of the top running speed the player really keeps up */
  alpha: number;
  /** seconds per animal on the ground / per flier */
  fightGround: number;
  fightFlier: number;
  /** which lane of a fork the player takes: the safe (low) one, or whichever is quicker */
  lanes: 'safe' | 'quick';
  /** the Easy setting: Dot picks a knot faster and a slit opens sooner (knotSeconds); unset is Normal */
  easy?: boolean;
}

export const MODEL_TYPICAL: ModelParams = { name: 'typical', alpha: 0.65, fightGround: 3.0, fightFlier: 2.0, lanes: 'safe' };
export const MODEL_FAST: ModelParams = { name: 'fast', alpha: 0.8, fightGround: 2.0, fightFlier: 1.0, lanes: 'quick' };
export const MODEL_SLOW: ModelParams = { name: 'slow', alpha: 0.55, fightGround: 4.0, fightFlier: 3.0, lanes: 'safe' };
export const MODELS = [MODEL_FAST, MODEL_TYPICAL, MODEL_SLOW] as const;

export const TIME = {
  /**
   * a BEAD ROOM's work (ENG-BEADLINE, 3-8): each light-only ledge and each cradle a bead room holds costs the typical player this (s) over
   * walking: a fetch, a toss or throw, the wait while it flies and lands, the follow (scaled by the player's speed as climbs are). MEASURED,
   * never more than the bots take: castBots on 3-8 (12-11, seeds 1-4, both settings, logs ENG-BEADLINE/castbots-3-8-beads.txt), the kid's
   * quickest run 151.0 s less the model's 90.6 s without it, over its 29 pieces (26 ledges, 3 cradles) = 2.08 s, taken down to 2.0
   */
  beadPiece: 2.0,
  /**
   * a ROOM of a level made of rooms (w5Rooms.ts, 5-9; 12-23): what it costs the typical player over the steps of his way through it (s), scaled by the
   * player's speed as climbs are: the look from its door, and its own clock (a tune's leaves opening in turn, a flower breathing, a pour to let by).
   * MEASURED, never more than the bots take: the grown-up's quickest run of 5-9 (castBots, Normal, seeds 1-4: 140.9, 149.4, 145.0, 157.3 s) less the 117.2 s of
   * its route's steps, over its 14 rooms = 1.69, taken down to 1.6. (It was 2.9, measured the same way earlier on 12-23 on 13 rooms with slow flowers: 129.6 s
   * less 91.3 s. The waits at the flowers were shortened that day and the rooms are other rooms, so the old number was longer than a real play: measured again)
   * ONE level's number: 5-9 is the only level of rooms. The next one is measured too, and the smaller of the two stands here
   */
  roomSec: 1.6,
  /** the tree climb moves the hero this many px per second (engine.ts) */
  climbSpeed: 220,
  /** jumping at the trunk, grabbing, the vault onto the branch, and walking to the next edge */
  climbOverhead: 1.5,
  ropeOverhead: 1.5,
  /** grab a liana, swing, let go: seconds beyond walking the same distance */
  swingExtra: 2.5,
  /** stand on a mushroom and wait to be bounced, then line up the landing */
  bounceExtra: 1.5,
  /** waiting for a drifting log and hopping from log to log (the river's width is in the walk) */
  riverExtra: 3.0,
  /** a moving platform: the expected wait for it to swing to the near bank */
  movingExtra: 1.5,
  zoneExtra: { spore: 1.0, wind: 0.7, geyser: 1.2, bolt: 1.2, tide: 3.0, web: 0, dark: 0, crumble: 0 } as Record<string, number>,
  webSpeed: 0.4,
  tideSpeed: 0.78,
  /** handling a relic (search) and freeing a cage (two punches and the animation) */
  relicSec: 1.5,
  cageSec: 3.0,
  /** a deliberate, aimed jump between two thin platforms costs about a third of a second more than walking the same distance */
  hopSec: 0.35,
  /** a stair step (a hop up or a step down) */
  stepSec: 0.7,
  /** how fast each kind of lane can be travelled, relative to walking (a straight hollow is run flat out) */
  terrainPace: { canopy: 1, swing: 1, pillars: 1, trench: 1, hollow: 0.88 } as Record<LaneRoute['terrain'], number>,
  /** vertical stages: seconds per step, typical player */
  ascent: { hop: 1.2, hop2: 1.8, bounce: 2.0, swing: 4.0, climbOverhead: 1.5 },
} as const;

export const walkSpeed = (p: ModelParams) => p.alpha * PHYS.maxRun;

/** the floors every ordinary stage has to clear, in modelled seconds */
export const FLOOR_TYPICAL = 125;
export const FLOOR_FAST = 95;

// ---------------------------------------------------------------------------
// How long each stage should take
// ---------------------------------------------------------------------------

/** a typical stage of World 1 is about 2:15 and of World 10 about 4:00 */
const TYPICAL_W1 = 135;
const TYPICAL_W10 = 218;
/** relative length of each kind of stage (the sprint is the short one, the gauntlet the long one) */
const TYPE_FACTOR: Record<string, number> = {
  sprint: 0.97, harvest: 1.0, purge: 1.0, ascent: 1.0, stealth: 1.0, vine_runner: 1.0, relic_hunt: 1.04, rescue: 1.04, gauntlet: 1.1,
};
/** a little more or less from stage to stage, so a world is not ten stages of the same length: 1.0 to 1.07, never below the floor */
const STAGE_DRIFT = [0.0, 0.03, 0.06, 0.02, 0.07, 0.01, 0.05, 0.04, 0.0];

/** the seconds a stage must at least take for the typical player; the generator lands between this and 8% above it */
export function targetSeconds(world: number, mini: number, type: ObjectiveType | string): number {
  if (type === 'boss_lair') return 0;
  const base = TYPICAL_W1 + ((TYPICAL_W10 - TYPICAL_W1) * (world - 1)) / 9;
  const drift = 1 + STAGE_DRIFT[(mini + world * 3) % STAGE_DRIFT.length];
  const ease = world === 1 ? 0.99 + 0.01 * ((mini - 1) / 8) : 1;
  return Math.round(base * (TYPE_FACTOR[type] ?? 1) * drift * ease);
}

/** the quickest player's floor for the same stage: the fast model must still need this long */
export function fastFloor(world: number, mini: number, type: ObjectiveType | string): number {
  return Math.round(Math.max(FLOOR_FAST + 3, targetSeconds(world, mini, type) * 0.68));
}

// ---------------------------------------------------------------------------
// The model
// ---------------------------------------------------------------------------

export interface TimeBreakdown {
  total: number;
  walk: number;
  special: number;
  zone: number;
  fight: number;
  collect: number;
  /** per fork: seconds on the safe lane and on the quick lane */
  forks: Array<{ id: number; safe: number; quick: number; delta: number }>;
}

/** seconds for one lane of a fork (the fork's span included) */
export function laneSeconds(stage: GeneratedStage, fork: LaneFork, r: LaneRoute, P: ModelParams): number {
  const v = walkSpeed(P);
  const k = MODEL_TYPICAL.alpha / P.alpha;
  const span = fork.x1 - fork.x0;
  let t = ((span + r.extraPx) / v) * TIME.terrainPace[r.terrain];
  t += r.hops * TIME.hopSec * k + r.steps * TIME.stepSec * k;
  const vines = new Set(r.vines);
  for (const vn of stage.vines) {
    if (!vines.has(vn.id)) continue;
    t += vn.vineType === 'swing_liana' ? TIME.swingExtra : (vn.bottomY - vn.topY) / TIME.climbSpeed + TIME.climbOverhead * k;
  }
  const plats = new Set(r.platforms);
  for (const p of stage.platforms) {
    if (!plats.has(p.id)) continue;
    if (p.type === 'bouncy') t += TIME.bounceExtra;
    else if (p.type === 'moving') t += TIME.movingExtra;
  }
  const ropes = new Set(r.ropes);
  for (const rp of stage.ropes ?? []) {
    if (!ropes.has(rp.id) || !rp.required) continue;
    const gw = rp.x1 - rp.x0 - 88;
    t += (gw + 88) / ropeSpeed(rp) + TIME.ropeOverhead - gw / v;
  }
  const foes = new Set(r.enemies);
  for (const e of stage.enemies) if (foes.has(e.id)) t += e.type === 'eagle' ? P.fightFlier : P.fightGround;
  return t;
}

export function modelStage(stage: GeneratedStage, P: ModelParams = MODEL_TYPICAL): TimeBreakdown {
  // (a gen2 tower, gen2/tower.ts, a stage laid up or down storey by storey: its route's walked px stand where a run's x span does,
  // and its vines, animals and items cost what they cost anywhere, below. The old generator's ascents keep their own chain model)
  const towerWalk = (stage as { gen2?: { tower?: { route?: { walk?: number } } } }).gen2?.tower?.route?.walk;
  // (a stage whose builder recorded no route to time it by, laid by hand, is timed by the route it is PLAYED on, over the level check's
  // own reach graph (playedRoute): a climb with no chain by that route's own step costs, as the chain's are (4-1, a direct climb, read
  // 1 s on its empty chain); any other laid direct level by that route's walked px where a run's x span stands (4-2, a loop: east, back
  // west, east again, read by its spawn-to-exit x). Never a stage the generators build: they record a chain, a tower route, or neither
  // and are not laid. Where the graph does not reach the exit, the old reading stands (the level check fails such a stage))
  const laid = playedOnly(stage);
  const played = laid ? playedRoute(stage, P) : null;
  // (a level of rooms goes storey over storey through room after room, so it is timed as a climb is, by its route's steps, and each room's own time:
  //  by the px walked alone 5-9 read 70 s, and its bots take 130 and more)
  // (and so is a level with claw roots or moving water, by the way he really goes through it, routeTime.ts: by the px alone a root he creeps under was run over, and a wheel he
  //  must turn first was never gone to)
  const rooms = roomsOf(stage), states = !!played && readsStates(stage);
  if ((stage.config.objectiveType === 'ascent' || (rooms > 0 && played) || states) && towerWalk === undefined) {
    if (!played) return modelAscent(stage, P);
    const fight = stage.enemies.reduce((acc, e) => acc + (e.type === 'eagle' ? 0 : P.fightGround), 0);
    // (his wait at the patience spots on the route (4-3), at Dot's knots (4-5) and at her dives (4-6): each its own term, 0 where the
    //  stage has none)
    const wait = patienceSeconds(stage, played.through) + playedKnotSeconds(stage, P) + playedDiveSeconds(stage, P) + rooms * TIME.roomSec * (MODEL_TYPICAL.alpha / P.alpha)
      + (states ? basketSeconds(stage.lunch, walkSpeed(P), P.name === 'fast', P.easy) : 0);
    return { total: played.seconds + wait + fight, walk: played.seconds, special: wait, zone: 0, fight, collect: 0, forks: [] };
  }
  const v = walkSpeed(P);
  const forks = stage.lanes ?? [];
  const inLane = { vines: new Set<number>(), plats: new Set<number>(), ropes: new Set<number>(), foes: new Set<number>() };
  const forkOut: TimeBreakdown['forks'] = [];
  let laneTotal = 0;
  let laneSpan = 0;
  for (const f of forks) {
    for (const r of [f.high, f.low]) {
      r.vines.forEach((i) => inLane.vines.add(i));
      r.platforms.forEach((i) => inLane.plats.add(i));
      r.ropes.forEach((i) => inLane.ropes.add(i));
      r.enemies.forEach((i) => inLane.foes.add(i));
    }
    const hi = laneSeconds(stage, f, f.high, P);
    const lo = laneSeconds(stage, f, f.low, P);
    const safe = lo;
    const quick = Math.min(hi, lo);
    forkOut.push({ id: f.id, safe, quick, delta: Math.abs(hi - lo) });
    laneTotal += P.lanes === 'safe' ? safe : quick;
    laneSpan += f.x1 - f.x0;
  }
  const route = towerWalk ?? played?.px ?? stage.exitTotemX - stage.spawnX;
  // (behind a walking giant he is no quicker than its script: over each giant's stretch, the longer of his walk there and its own time)
  const walk = Math.max(0, route - laneSpan) / v + laneTotal + gaitFloor(stage.gaits, (g) => stretchLen(g) / v);

  let special = 0;
  for (const vn of stage.vines) {
    if (inLane.vines.has(vn.id)) continue;
    special += vn.vineType === 'swing_liana' ? TIME.swingExtra : (vn.bottomY - vn.topY) / TIME.climbSpeed + TIME.climbOverhead * (MODEL_TYPICAL.alpha / P.alpha);
  }
  for (const p of stage.platforms) {
    if (inLane.plats.has(p.id)) continue;
    if (p.type === 'bouncy') special += TIME.bounceExtra;
    else if (p.type === 'moving') special += TIME.movingExtra;
  }
  for (const r of stage.ropes ?? []) {
    if (!r.required || inLane.ropes.has(r.id)) continue;
    const gw = r.x1 - r.x0 - 88;
    special += (gw + 88) / ropeSpeed(r) + TIME.ropeOverhead - gw / v;
  }
  special += (stage.rivers ?? []).length * TIME.riverExtra;
  special += patienceSeconds(stage, played?.through);
  special += playedKnotSeconds(stage, P);

  let zone = 0;
  for (const z of stage.zones ?? []) {
    zone += TIME.zoneExtra[z.kind] ?? 0;
    const len = z.x1 - z.x0;
    if (z.kind === 'web') zone += len * (1 / (v * TIME.webSpeed) - 1 / v);
    if (z.kind === 'tide') zone += len * (1 / (v * TIME.tideSpeed) - 1 / v);
  }

  let fight = 0;
  for (const e of stage.enemies) {
    if (inLane.foes.has(e.id)) continue;
    fight += e.type === 'eagle' ? P.fightFlier : P.fightGround;
  }

  // (a bead room's ledges and cradles: TIME.beadPiece each, the typical player's, scaled by speed as climbs are)
  special += beadRoomSeconds(stage, P);
  // (her dives: each ride's rise and a great dive's forced wait, diveTime.ts; read alike in every branch, as Dot's knots are)
  special += playedDiveSeconds(stage, P);
  // (two in one basket: the shuffle and the looks he stands through, basketTime.ts; ENG-W6BASKET)
  special += basketSeconds(stage.lunch, v, P.name === 'fast', P.easy);
  // (a horn lookout's stretch, World 4's keep: each open leg veil to veil inside one of its turn-aways, his wait behind the water the rest
  //  of it, hornTime.ts; the typical player meets its clock anywhere in it: the mean over arrivals, less the walk counted above; ENG-48D)
  special += hornSeconds(stage as never, (a, b) => (b - a) / v, 'mean');

  let collect = 0;
  for (const c of stage.collectibles) {
    if (c.type === 'relic') collect += TIME.relicSec;
    else if (c.type === 'cage') collect += TIME.cageSec;
  }
  return { total: walk + special + zone + fight + collect, walk, special, zone, fight, collect, forks: forkOut };
}

/**
 * a stage's BEAD ROOMS' work over walking (s, ENG-BEADLINE): each light-only ledge and cradle of a room whose item is the glow-bead costs
 * TIME.beadPiece for the typical player, scaled by the player's speed as climbs are. The one count both clocks read: this model and the
 * inspector's route clock (tools/inspect/eraRoll.ts variantRoute, the roll guard's quick time; ENG-QUICK)
 */
export function beadRoomSeconds(stage: Pick<GeneratedStage, 'kit'>, P: ModelParams): number {
  let n = 0;
  for (const r of stage.kit?.rooms ?? []) {
    if (!r.pieces.some((q) => q.kind === 'item' && q.variant === 'bead')) continue;
    n += r.pieces.filter((q) => q.kind === 'ledge' || q.kind === 'cradle').length;
  }
  return n * TIME.beadPiece * (MODEL_TYPICAL.alpha / P.alpha);
}

function modelAscent(stage: GeneratedStage, P: ModelParams): TimeBreakdown {
  const v = walkSpeed(P);
  const k = MODEL_TYPICAL.alpha / P.alpha;
  const a = TIME.ascent;
  let t = a.hop * k; // the first hop up from the floor
  for (const s of stage.meta?.ascentChain ?? []) {
    t += (0.5 * s.w) / v;
    if (s.kind === 'hop') t += a.hop * k;
    else if (s.kind === 'hop2') t += a.hop2 * k;
    else if (s.kind === 'bounce') t += a.bounce * k;
    else if (s.kind === 'swing') t += a.swing * k;
    else if (s.kind === 'climb') t += s.rise / TIME.climbSpeed + a.climbOverhead * k;
    else if (s.kind === 'cross') t += s.w / v;
  }
  const fight = stage.enemies.reduce((acc, e) => acc + (e.type === 'eagle' ? 0 : P.fightGround), 0);
  const wait = patienceSeconds(stage) + playedKnotSeconds(stage, P);
  return { total: t + wait + fight, walk: t, special: wait, zone: 0, fight, collect: 0, forks: [] };
}

// ───────────────────────────── nets and Dot's knots: the one place their time is reckoned ─────────────────────────────

/**
 * A climb on a net from the ledge he takes it from to the ledge he leaves it onto (levelCheck.ts 3c, net.ts netJoins), at his speeds on one
 * (net.ts NET: up 110, down 130, across 90 px/s). He moves both ways at once on a diagonal (net.ts stepNet), so the longer of the two
 * counts, plus the grab and the vault (a climb's overhead, TIME.ascent) and half the landing walked, as every step of a route is
 */
export function netSeconds(from: Pick<Platform, 'x' | 'y' | 'width'>, to: Pick<Platform, 'x' | 'y' | 'width'>, P: ModelParams): number {
  const rise = from.y - to.y;
  const upDown = rise >= 0 ? rise / NET.up : -rise / NET.down;
  const across = Math.max(0, to.x - (from.x + from.width), from.x - (to.x + to.width)) / NET.side;
  return Math.max(upDown, across) + TIME.ascent.climbOverhead * (MODEL_TYPICAL.alpha / P.alpha) + (0.5 * to.width) / walkSpeed(P);
}

/**
 * His wait at Dot's knots (w4Kit.ts DotKnot), from the pieces' own times (DOT_HELP, w4Net.ts SLIT; Easy's DOT_HELP_EASY and SLIT_EASY): at
 * each, he keeps still for her to ask (or holds a slit open and she slips through it, a far knot: DotKnot.from), she flies up and picks it;
 * a snag (DotKnot.snag) catches her and he keeps still beside her until she is free. A timed trip turned back is a mistake, not modelled
 * (as deaths are not)
 */
export function knotSeconds(knots: readonly DotKnot[], easy = false): number {
  const T = easy ? DOT_HELP_EASY : DOT_HELP;
  const S = easy ? SLIT_EASY : SLIT;
  let t = 0;
  for (const k of knots) t += (k.from ? S.hold + S.through : T.ask) + T.fly + T.pick + (k.snag ? T.free : 0);
  return t;
}

/** the stage's knots (World 4: protoStage.ts W4Extras, direct/netLay.ts withNets) */
const knotsOf = (stage: GeneratedStage): readonly DotKnot[] => (stage as { proto?: { w4?: { knots?: DotKnot[] } } }).proto?.w4?.knots ?? [];

/**
 * His wait at a stage's own knots, in the setting P plays (P.easy): the one place every time model takes it from (modelStage's every
 * branch, and climbTime.ts modelPlayed, which held none until ENG-45B: a laid climb with knots read 24 s short of the model on 4-5)
 */
export const playedKnotSeconds = (stage: GeneratedStage, P: ModelParams = MODEL_TYPICAL): number => knotSeconds(knotsOf(stage), P.easy);

/** how many rooms a level made of rooms holds (w5Kit.ts W5Extras.rooms); 0 on every other stage */
const roomsOf = (stage: GeneratedStage): number => (stage as { proto?: { w5?: { rooms?: { rooms: readonly unknown[] } } } }).proto?.w5?.rooms?.rooms.length ?? 0;

/** all three players at once */
export function modelAll(stage: GeneratedStage) {
  return { fast: modelStage(stage, MODEL_FAST), typical: modelStage(stage, MODEL_TYPICAL), slow: modelStage(stage, MODEL_SLOW) };
}

/**
 * Is this stage timed by the route it is played on (modelStage, playedRoute)? One its builder recorded no route for and that is laid by
 * hand: a climb with no chain of steps and no gen2 tower (a laid climb: a direct one, or the hand-built ones of protoStage.ts), or any other
 * DIRECT level (direct/lay.ts: laid row by row, its way not spawn-to-exit in x). The generators' stages never are
 */
export function playedOnly(stage: GeneratedStage): boolean {
  if ((stage as { gen2?: { tower?: unknown } }).gen2?.tower !== undefined) return false;
  if (stage.config.objectiveType === 'ascent') return !stage.meta?.ascentChain?.length;
  return !!stage.direct;
}

/** how far the exit's piece may stand from the totem's foot (px) */
const EXIT_ON = 40;
const walked = new WeakMap<GeneratedStage, CheckGraph>();

/**
 * The quickest route of a stage from its start to its exit over the level check's OWN reach graph (levelCheck.ts validateStage,
 * opts.inspect: the jumps, vines and reach the check accepts), each step costed as the old builder's chain costs its own (TIME.ascent: a
 * hop, a hop a double jump needs, a climb at the climb speed and its overhead, a swing) and the walk at the model's pace: its seconds, and
 * the px walked along it (from the start across each piece to where he leaves it, the gaps between; a vine's foot). Null when the graph
 * does not reach the exit. Moved here from climbTime.ts (ENG-GROW 12-09), which reads it still; ENG-43A job 3 added the px
 */
export function playedRoute(stage: GeneratedStage, P: ModelParams = MODEL_TYPICAL): { seconds: number; px: number; through: ReadonlySet<number> } | null {
  // (a level whose water moves is walked once for every order of its wheels, 6-7 for 20 s: one check serves every player it is timed for)
  let g: CheckGraph | null = readsStates(stage) ? (walked.get(stage) ?? null) : null;
  if (!g) validateStage(stage, { inspect: (x) => { g = x; }, rooms: false, slots: false });
  const graph = g as CheckGraph | null;
  if (graph && readsStates(stage)) walked.set(stage, graph);
  if (!graph) return null;
  const v = walkSpeed(P);
  const k = MODEL_TYPICAL.alpha / P.alpha;
  const A = TIME.ascent;
  if (readsStates(stage)) {
    // (a jump costs what an aimed one does over walking its way, a climb as well as a run: the chain's hop, 1.2 s, holds the walk to the next ledge in it, and that is walked here)
    const c: StepCosts = { hop: TIME.hopSec * k, hop2: TIME.stepSec * k, swing: TIME.swingExtra, climb: A.climbOverhead * k, climbSpeed: TIME.climbSpeed, walk: v, easy: !!P.easy };
    return stateRoute(stage, graph, c, P);
  }
  const byKey = new Map<string, Platform>(graph.plats.map((p) => [graph.key(p), p]));
  const vines = new Map(stage.vines.map((q) => [`v${q.id}`, q]));
  const spans = (p: Platform, x: number) => x >= p.x - 4 && x <= p.x + p.width + 4;
  // (he starts on the piece under his spawn; the exit is the piece the totem stands on, or any piece across its x when it has no height)
  const under = (x: number, y: number) => graph.plats.filter((p) => spans(p, x) && p.y >= y - 4).sort((p, q) => p.y - q.y)[0];
  const start = under(stage.spawnX, stage.spawnY);
  const exitY = (stage as { exitTotemY?: number }).exitTotemY;
  // (the totem stands ON its piece, at its top: a piece further under it is somewhere else, not the exit; 12-09, every climb: 0 px)
  const goals = new Set(exitY !== undefined
    ? graph.plats.filter((p) => spans(p, stage.exitTotemX) && Math.abs(p.y - exitY) <= EXIT_ON)
    : graph.plats.filter((p) => spans(p, stage.exitTotemX)));
  if (!start || !goals.size) return null;
  const gapX = (p: Platform, q: Platform) => Math.max(0, q.x - (p.x + p.width), p.x - (q.x + q.width));
  const off = (p: Platform, x: number) => Math.max(0, p.x - x, x - (p.x + p.width));
  /** a jump or a drop from p to q: the old chain's hop (a hop2 where one jump, physics.ts JUMP_RISE, does not lift him that high), half a second for a step
   *  down, and the walk across the gap and half the landing (the chain walks half of each landing) */
  const hop = (p: Platform, q: Platform) => {
    const rise = p.y - q.y;
    return (rise > JUMP_RISE ? A.hop2 * k : rise > 0 ? A.hop * k : 0.5 * k) + (gapX(p, q) + 0.5 * q.width) / v;
  };
  // (a link only a net makes, levelCheck.ts 3c: one the same stage with no nets does not have. It is climbed, netSeconds; a link a jump
  //  makes too stays a hop)
  const nets = stage.nets ?? [];
  let byNet: (a: string, b: string) => boolean = () => false;
  if (nets.length) {
    let g0: CheckGraph | null = null;
    validateStage({ ...stage, nets: [] }, { inspect: (x) => { g0 = x; }, rooms: false, slots: false });
    const jumps = (g0 as CheckGraph | null)?.adj;
    const climbs = new Set(netJoins(nets, graph.plats).map(([a, b]) => `${graph.key(a)}>${graph.key(b)}`));
    byNet = (a, b) => climbs.has(`${a}>${b}`) && !jumps?.get(a)?.has(b);
  }
  const dist = new Map<string, number>([[graph.key(start), 0]]);
  /** how each piece was reached: the piece before it, and the vine on the way (if any) */
  const prev = new Map<string, { from: string; vine?: number }>();
  const done = new Set<string>();
  let end: string | null = null;
  for (;;) {
    let at: string | null = null;
    for (const [key, d] of dist) if (!done.has(key) && (at === null || d < dist.get(at)!)) at = key;
    if (at === null) return null;
    const p = byKey.get(at)!;
    if (goals.has(p)) { end = at; break; }
    done.add(at);
    const base = dist.get(at)!;
    const relax = (key: string, c: number, vine?: number) => {
      if (byKey.has(key) && base + c < (dist.get(key) ?? Infinity)) {
        dist.set(key, base + c);
        prev.set(key, { from: at!, ...(vine !== undefined ? { vine } : {}) });
      }
    };
    for (const n of graph.adj.get(at) ?? []) {
      const q = byKey.get(n);
      if (q) { relax(n, byNet(at, n) ? netSeconds(p, q, P) : hop(p, q)); continue; }
      // (her wake (node u<i>: the level check's drafts are the stage's own updrafts, in order, and direct/lay.ts lays her wakes among
      //  them): glide in, rise to its top with the open leaf, drift out onto the next piece. Without it a laid climb of rides, 4-6, had no
      //  route at all (NaN); ENG-46A fault job F2. World 4's warm air is not routed here, as before: routed, 4-2's loop read 258 s against
      //  its bots' 144-196 s, so it keeps its own reading until a job times it truly)
      const u = /^u\d+$/.test(n) ? stage.updrafts?.[Number(n.slice(1))] : undefined;
      if (u && !(stage.dives ?? []).some((d) => d.wake.x0 === u.x0 && d.wake.x1 === u.x1 && d.wake.top === u.top && d.wake.bottom === u.bottom)
        && !(stage.dare?.steams ?? []).some((s) => s.x0 === u.x0 && s.x1 === u.x1 && s.high === u.top && s.floor === u.bottom)) continue; // [ENG-W5F: a ride on teapot steam is routed as her wake's is]
      if (u) {
        for (const m of graph.adj.get(n) ?? []) {
          const r = byKey.get(m);
          if (r) relax(m, (gapX(p, r) + 0.5 * r.width) / v + Math.max(0, Math.min(p.y, u.bottom) - u.top) / GLIDE.liftMax);
        }
        continue;
      }
      const vn = vines.get(n);
      if (!vn) continue;
      // (a vine: walk to it, climb from where he grabs it to the piece he leaves it for, or swing across)
      for (const m of graph.adj.get(n) ?? []) {
        const r = byKey.get(m);
        if (!r) continue;
        relax(m, vn.vineType === 'swing_liana'
          ? A.swing * k + (gapX(p, r) + 0.5 * r.width) / v
          : off(p, vn.x) / v + Math.max(0, Math.min(p.y, vn.bottomY) - r.y) / TIME.climbSpeed + A.climbOverhead * k + (0.5 * r.width) / v, vn.x);
      }
    }
  }
  // the px he walks along it: from where he stands on each piece to where he leaves it for the next (its nearest point to the next, or
  // the vine he takes), and across each gap; from the start, to the exit
  const path: Array<{ key: string; vine?: number }> = [{ key: end! }];
  for (let c = end!; prev.has(c); c = prev.get(c)!.from) path.unshift({ key: prev.get(c)!.from, vine: prev.get(c)!.vine });
  const clampTo = (p: Platform, x: number) => Math.max(p.x, Math.min(p.x + p.width, x));
  let x = stage.spawnX;
  let px = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const p = byKey.get(path[i].key)!, q = byKey.get(path[i + 1].key)!;
    const via = path[i].vine;
    const leave = via !== undefined ? clampTo(p, via) : clampTo(p, clampTo(q, x));
    const land = via !== undefined ? clampTo(q, via) : clampTo(q, leave);
    px += Math.abs(leave - x) + Math.abs(land - leave);
    x = land;
  }
  px += Math.abs(stage.exitTotemX - x);
  return { seconds: A.hop * k + dist.get(end!)!, px, through: new Set(path.map((q) => byKey.get(q.key)!.id)) };
}

// ───────────────────────────── World 4's patience spots: the one place their wait is reckoned ─────────────────────────────

/**
 * His wait at the patience spots he must grow on his way (patience.ts; ENG-R5, 4-3 read 123 s with about a minute of waiting uncounted):
 * at each, he keeps still PATIENCE.settle s before it starts and its `fill` s while it fills; a bud that lifts carries him its `rise` at
 * PATIENCE.lift px/s while he keeps still (the route itself costs only the step up). The same for every player and setting: it is the
 * spot's clock, not his thumb. A spot is on his way when the played route (playedRoute `through`, the platforms it crosses) stands on
 * what it makes: a frond's bridge or a bud's pad (`platformId`), a ledge a mist shows (`hides`); a great bud before the exit always (the
 * shrine is shut until it opens). A bud that only opens (no `rise`, no `exit`: Meeca's leaf, a find) is never on the way. With no route
 * (a stage not timed by one), every spot that does its work on the way: each frond, mist, lifting bud and great bud
 */
export function patienceSeconds(stage: GeneratedStage, through?: ReadonlySet<number> | null): number {
  let t = 0;
  for (const s of spotsOf(stage)) if (patienceOnWay(s, through)) t += PATIENCE.settle + s.fill + (s.kind === 'bud' && s.rise ? s.rise / PATIENCE.lift : 0);
  return t;
}

/** is this spot one he must grow on his way? (patienceSeconds) */
export function patienceOnWay(s: PatienceSpot, through?: ReadonlySet<number> | null): boolean {
  if (s.kind === 'bud' && s.exit) return true;
  if (s.kind === 'bud' && !s.rise) return false;
  if (!through) return true;
  if (s.kind === 'mist') return (s.hides ?? []).some((id) => through.has(id));
  return s.platformId !== undefined && through.has(s.platformId);
}

/** the stage's patience spots (World 4: protoStage.ts, direct/lay.ts PatienceRow) */
const spotsOf = (stage: GeneratedStage): readonly PatienceSpot[] => (stage as { proto?: { w4?: { patience?: PatienceSpot[] } } }).proto?.w4?.patience ?? [];

/**
 * His time at her dives (dive.ts: World 4's rides), in the setting the stage was built for (its rows carry Easy's longer clock): every
 * ride's rise and a great dive's forced wait, diveTime.ts diveSeconds, and his mean wait at a ride on her cycle for a usable blow,
 * diveWaitSeconds (ENG-46E: a separate wait, never the rise again). The one place every time model takes it from (modelStage's played
 * and run branches, climbTime.ts modelPlayed), as playedKnotSeconds is for Dot's knots (ENG-45B). ENG-46A fault job C, 12-17
 */
export const playedDiveSeconds = (stage: GeneratedStage, P: ModelParams = MODEL_TYPICAL): number =>
  diveSeconds(stage.dives ?? [], walkSpeed(P)) + diveWaitSeconds(stage.dives ?? []);
