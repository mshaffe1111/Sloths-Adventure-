/**
 * The first-timer bot: a new player on a phone, played in the REAL engine (src/game/realPlay.ts runs engine.ts one 30 fps frame at a
 * time), on Easy and on Normal, for the pre-QA pass (Matt, 2026-10-28: "before we turn it over to the QA-ers, we're doing a first pass").
 * The route bots (jumps.ts) prove a stage can be finished by a good thumb; this one plays the way someone who has never seen the stage
 * does, and reports what such a player runs into first.
 *
 * How he plays:
 *   - He goes the way the stage leads (along the inspector's main route, route.ts: right on a run, up on a climb) and holds that way.
 *   - When he is stopped (a step, a wall) or comes to an edge, he tries a plain jump: a short flick up (the thumb is down 0.06-0.25 s,
 *     so the jump is often cut short), sometimes a little early or late at an edge, and now and then the flick goes straight up and the
 *     steer lets go for a moment. Never a run-up and never the full held jump; he never backs up to try again from further away.
 *   - He double jumps only at a spot where a single jump has already failed him.
 *   - He climbs straight up a trunk he touches when the way goes up (or when he is stopped beside it), lets go of a liana on the swing
 *     forward, and jumps off a rope at its end.
 *   - He does not know puzzles: at a puzzle room's entrance he stands a moment ("stopped at a puzzle", not a failure) and is then put
 *     past it, at the room's way on.
 *   - He knows nothing the stage has not told him: he hides from a watching eagle only once Dot's hide tip has been on screen, punches
 *     only once a tip or lesson has said to, glides only once told. Every reaction to a warning or a tip comes about a second late.
 *   - He picks up whatever lies in his way, and loses hearts and lives for real (respawning at the flag, continuing after a game over).
 *   - Stopped with no forward progress for 20 s (or falling back into the same spot 5 times), he is put a little further along the route
 *     (a "rescue", counted), so the rest of the stage is still played.
 *
 * Dot is followed as the phone shows her: every engine line, lesson and struggle line goes through the game's own guide queue
 * (dotGuide.ts GuideQueue with dotLines.ts engineGuideLine, the moves seen by dotGuideWatch.ts MoveWatch), so "when a tip is on screen"
 * is when the player could read it, not when the engine sent it. Story asides are left out.
 *
 * Nothing here changes the engine: it uses realPlay.ts's harness, puts back the engine's own lessonTick, watchForStuck, updateCamera,
 * loseLife and damagePlayer (the harness stubs them), and sizes the view to a phone held sideways (844 x 390).
 */
import { FRIENDS } from '../../src/game/friends.ts';
// ── ENG-W5H ──
import { breathOf, MOON5_STEP, stepThere, type Moon, type MoonStep, type W5Moon } from '../../src/game/w5Moon.ts';
import type { W5Rooms } from '../../src/game/w5Rooms.ts'; // ENG-W5H
// ── /ENG-W5H ──
import { DT, RealPlay, jumpHold, levelConfig, type Pad } from '../../src/game/realPlay.ts';
import { PushAgain } from '../../src/game/pushAgain.ts';
import { phonePointer } from '../../src/game/phonePointer.ts';
import { glanceView, glancing, hurt, reachBox, sparedPass, tellOf, touches } from '../../src/game/predators/core.ts';
import type { PredatorDef, PredatorState } from '../../src/game/predators/types.ts';
import { LEAD, leashOf, type Led, type LeadRow } from '../../src/game/lead.ts';
import { GameEngine, STEP_UP, LIP_IN } from '../../src/game/engine.ts';
import { frontBehind, type ChaseRun } from '../../src/game/chase.ts';
import { rollRadius } from '../../src/game/rolling.ts';
import type { Rolling } from '../../src/game/pieces/rollingPiece.ts';
import { MODES, along, reached } from '../../src/game/stageModes.ts';
import type { StageMode } from '../../src/game/stageKit.types.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { GuideQueue, moveOf, type GuideLine, type MoveId, type TopicId } from '../../src/game/dotGuide.ts';
import { generateStage } from '../../src/game/stageGenerator.ts';
import { generateAllLevels } from '../../src/game/worldsData.ts';
import { DotSay } from '../../src/game/dotSay.ts';
import { dotHelp, movesDone, seenSkills } from '../../src/game/dotGuideHelp.ts';
import { engineGuideLine } from '../../src/game/dotLines.ts';
import { lessonDotLine, type LessonId } from '../../src/game/lessons.ts';
import { MoveWatch, StruggleWatch, inDanger, type StruggleHelp } from '../../src/game/dotGuideWatch.ts';
import { emptyGuideView, type GuideView } from '../../src/game/dotGuideView.ts';
import { findTarget } from '../../src/game/dotGuidePerch.ts';

/** the next friend's piece he waits for is over him by no more than `up` (a double jump's rise and a hand's catch) and within `along` px */
const FRIEND_REACH = { up: 240, along: 300 } as const;
/** a friends' chimney as the bot reads it off the engine's piece (pieces/friendsPiece.ts) */
type FriendsChimney = {
  f: { foot: number; pieces: Array<({ kind: 'steps'; x: number; floor: number } | { kind: 'root'; x0: number; x1: number; floor: number; up: number } | { kind: 'light'; x: number; floor: number; ledge?: { x: number; y: number } }) & { plat?: number }> };
  run: { started: boolean; pieces: Array<{ phase: string }> };
  ropes: Array<{ id: number } | undefined>;
};

/** a move tip about one of these is over once none is in view (as DotGuide.tsx has it) */
const GONE_TOPICS = new Set<TopicId>(['trunk', 'vine', 'rope', 'log', 'foe']);
import { driftCycle, driftX, DRIFT_CATCH, lianasOver, LOG_DROP, logClock, onRiver, riverAt, riverEnd, type RiverZone } from '../../src/game/river.ts';
import { pacerOff, type Pacer } from '../../src/game/pacer.ts';
import { RIDE } from '../../src/game/ride.ts';
import { padShows } from '../../src/game/pieces/padPiece.ts';
import { PAD_FAIR } from '../../src/game/gen2/rideLay.ts';
import { beatAt, beatOf, type Beat } from '../../src/game/clock.ts';
import { POD, fallSeconds } from '../../src/game/podfall.ts';
import { PATIENCE, spotY, type PatienceSpot, type PatienceState } from '../../src/game/patience.ts';
import { CAP, awayLeft, looking, type CapState, type Capuchin } from '../../src/game/capuchin.ts';
import { inFall, type Waterfall } from '../../src/game/waterfalls.ts';
import { SwimThumb, waterDeck } from './swimSkill.ts'; // (ENG-SWIM)
import { ringsBotStep } from './ringsSkill.ts'; // (ENG-W6A)
import { vBotStep } from './vSkill.ts'; // (ENG-W6A)
import { roofBotStep } from './roofLeafSkill.ts'; // (ENG-W6LEAF)
import { lightBotStep } from './lightSkill.ts'; // (ENG-W6A)
import { basketBotStep } from './basketSkill.ts'; // (ENG-W6BASKET)
import { clawBotStep } from './clawSkill.ts'; // (ENG-W6CLAW)
import { mudBotStep } from './mudSkill.ts'; // (ENG-W6MUD)
import { tideBotStep, TIDE_SKILL } from './tideSkill.ts'; // [ENG-W6TIDE]
import { waysBotStep } from './waysSkill.ts'; // (ENG-BOTS2)
import { tideDeck, tideStops, tideWay } from './tideWay.ts'; // [ENG-W6TIDE]
import { firefliesBotStep, notIn } from './firefliesSkill.ts'; // (ENG-W6LIGHTS)
import { herdBotStep } from './herdSkill.ts'; // (ENG-W6HERD)
import { pictureBotStep } from './pictureSkill.ts'; // (ENG-W6LIGHTS)
import { chairBotStep } from './chairSkill.ts'; // (ENG-W6LIGHTS)
import { fireBotStep } from './fireSkill.ts'; // (ENG-W9FIRE)
import type { OpenWaterPiece } from '../../src/game/pieces/openWaterPiece.ts'; // (ENG-SWIM)
import type { FruitTree } from '../../src/game/w4Play.ts';
import { airStep, ASSIST, blockBeside, canGrabSwing, lipHasRoom, WALL_H, DOUBLE_RISE, FORGIVE, secondJumpV, JUMP_RISE, PHYS, SWING, reachJump, reachJumpHeld, TIMED, pressLaunches, groundStep, takeOffStep, vineAmp, vinePeriod, LAND_HALF } from '../../src/game/physics.ts';
import { GLIDE, glideBrake } from '../../src/game/glide.ts';
import { MOSS, mossAt, mossJump, mossS, mossStep, type MossPath, type MossRide } from '../../src/game/mossSlide.ts';
import { mossFlight } from '../../src/game/mossReach.ts';
import { CRADLE, KIT, flyAll, flyStep, throwStart, type FlightWorld, type ThrowKind } from '../../src/game/puzzleKit.ts';
import { MIN_TOUCH_JUMP_HOLD_MS } from '../../src/game/inputEngine.ts';
import { handsAlong } from '../../src/game/pieces/vineSnakePiece.ts';
import { HERO_CORE, rearmost, type GaitPiece } from '../../src/game/pieces/gaitPiece.ts';
import { FOOT_HALF } from '../../src/game/gait.ts';
import { aheadOf, along as gaitAlong, frontDown, headOf, noseRoom, stretchLen } from '../../src/game/gait.ts';
import { onVine, type SnakeNow } from '../../src/game/vineSnake.ts';
import type { Enemy, LevelConfig, Platform, PlayerState, Rope, Vine } from '../../src/game/types.ts';
import { headRect, MOVES } from '../../src/game/fight.ts';
import { runnerLip, RUNNER } from '../../src/game/runnerLiana.ts';
import { scares } from '../../src/game/dropTrap.ts';
import { engageOf, speedOf } from '../../src/game/predators/core.ts';
import type { SoundPost, TrapPost } from '../../src/game/castPlay.types.ts';
import type { LurePost } from '../../src/game/predators/lure.ts';
import { HUSH } from '../../src/game/hush.ts';
import { hearOf } from '../../src/game/predators/rail.ts';
import { DROWSY_MIN, zoneEffect, zoneState } from '../../src/game/zones.ts';
import { landingNoise } from '../../src/game/heroNoise.ts';
import { NOISE } from '../../src/game/noise.ts';
import { FERN } from '../../src/game/fernPiece.ts';
import { DOOR, type SpireDoor } from '../../src/game/spire/spireDoor.ts';
import { findRoute } from './route.ts';
import { markUp } from './markClimb.ts';
import { FigPush, type FieldView } from './figPush.ts';
/** s the figs' work keeps the no-progress clock off with nothing moving (no fig freed, no gate opened, no step further on): the bot's
 *  own stuck rule, RULES.wayOn ('never stopped 8 s with no progress'), read where it is used (the lead's ruling, D116: no number by eye) */
const figGrace = () => RULES.wayOn.stuckSecs;
/** the objectives whose goal is a count (engine.ts isQuotaType); every other stage's goal is the shrine */
const QUOTA_TYPES = new Set(['harvest', 'purge', 'relic_hunt', 'rescue', 'gauntlet']);
import { buildRoll } from './eraRoll.ts';
import { STAGE_SECONDS } from '../../src/game/protoStage.ts';
import { sampleRoute } from './beats.ts';
import { towerCorners, towerRoutePts } from './towerRoute.ts';
import type { Stage } from './stages.ts';
import { liftStop } from '../../src/game/lift.ts';
import type { FollowPlay } from '../../src/game/followPlay.ts';
import { highRoad, type FloodClock } from '../../src/game/flood.ts';
import { FLOOD_HOP, FLOOD_STEP } from '../../src/game/gen2/floodLay.ts';
import { bucketAngle, bucketAt, bucketPeriod, type Wheel } from '../../src/game/wheel.ts';
import { WHEEL_FLOWN } from '../../src/game/gen2/wheelFlights.data.ts';
import { BOARD_BACK } from '../../src/game/gen2/wheelFlights.ts';
import { flownKey } from '../../src/game/gen2/wheelLay.ts';
import { flowerLeft, flowerOpen, moonFlowers, type Flower } from '../../src/game/moon.ts';
import { DARK_AHEAD, darkRims, litAhead, RimWatch, rimAir, runOffRims, type DarkRim, type RimCrossing } from '../../src/game/gen2/dark.ts';
import { clockLitAt, clockLitLeft, drowsyJump, litRing, type Zone } from '../../src/game/zones.ts';
import { HAND_REACH, ROPE_RISE, ropeSpeed } from '../../src/game/rope.ts';
import { winchPhase, type Winch } from '../../src/game/pieces/winchPiece.ts';
import { LINE_HOP } from '../../src/game/lineReach.ts';
import { missionOf, skillHeldAt } from '../../src/game/skills.ts';
import { rudeBotStep, treeOf } from './rudeBot.ts'; // ENG-W5G
import { floorAt, treeRoutePts } from './treePlan.ts'; // ENG-W5G
import { netBotStep } from './netBot.ts';
import { padBotStep } from './padBot.ts'; // (ENG-W5E)
import { wayOn } from './wayOn.ts'; // ENG-BOTS2
import { laidWay } from './laidWays.ts'; // ENG-BOTS2
import { eyeOf } from './timingEye.ts'; // a human eye on World 5's timed pieces (ENG-BOTS2)
import { dareBotStep, inSteamLift } from './dareBot.ts'; // [ENG-W5F]
import { asIfThere } from '../../src/game/comesAndGoes.ts'; // (ENG-W5H)
import { DIRECT_LEVELS } from '../../src/game/direct/registry.ts'; // (ENG-W5H)
import { carriedOver, leapable, LEAST, tallBetween } from './leap.ts'; // (ENG-W5H)
import { HUM, threadHang } from '../../src/game/thread.ts';
import { climbReach } from '../../src/game/vinePair.ts';
import { chairParts, CHAIRS, ladderDir, type ChairStretch, type StretchState } from '../../src/game/w5Chairs.ts'; // ENG-W5C
import { DIVE, bodyMeets, diveBody, underLip, type DivePhase, type DiveRow } from '../../src/game/dive.ts';

/** how far ahead along a roof root a creeping first-timer looks for a watched glowworm ring (px): he stops just short of its edge, in the dark
 *  (rootPlan; at the root's 85 px/s a thumb off stops him on the frame) */
const ROOT_LOOK = 30;
/** px of light ahead along a roof root that rootPlan measures (a patch's ring is 90 px across its middle at most, either way) */
const ROOT_LIGHT_MAX = 240;
/** s from his let-go at a root's end until he has walked out of a watcher's sight (the 104 px fall, then a walk of about 100 px) */
const ROOT_DROP_S = 1;
/** px before a roof root's end where he checks the floor below before going on to his let-go (the engine lets go at the end itself) */
const ROOT_END = 40;

/**
 * Does a leaper of the cast watch x, now or within `within` s (rootPlan, the hold at a root's end): facing him, its sight ahead plus what
 * its patrol's walk (speed.rest) closes in that time; facing away, its sight behind. 3-2.md beat 9: "creeps through each lit patch while
 * both look away".
 */
function rootWatched(members: ReadonlyArray<{ def: PredatorDef; s: RootWatcher }>, x: number, within: number): boolean {
  return members.some((m) => {
    if (!m.def.leap || m.s.leaving) return false;
    const dx = x - m.s.x, v = m.def.speed.rest;
    if (dx * m.s.facing >= 0) return Math.abs(dx) <= m.def.sight.ahead + v * within;
    // (facing away: it turns at its patrol's end; turning inside the time, it faces him from that far off)
    const turn = v > 0 ? (m.s.facing > 0 ? m.s.maxX - m.s.x : m.s.x - m.s.minX) / v : Infinity;
    if (turn < within) return Math.abs(dx) + v * turn <= m.def.sight.ahead + v * (within - turn);
    return Math.abs(dx) <= m.def.sight.behind;
  });
}
type RootWatcher = { x: number; y: number; minX: number; maxX: number; facing: 1 | -1; leaving?: boolean };

/** px his late lift-off and a ring's edge add either way to a watcher's sight in rootSeen (ADULT's release runs a few frames at 85 px/s) */
const ROOT_PAD = 20;

/**
 * Would a leaper of the cast see him in the lit stretch ahead if he creeps on now (rootPlan; 3-2.md beat 9, "creeps through each lit patch
 * while both look away")? He goes from x along `fdir` at `speed` px/s, in the light from `d0` to `d1` px on; each animal walks its patrol
 * as core.ts's rest does (at its Easy speed on Easy, turning at its ends) and sees him by its facing (sight ahead, or behind), ROOT_PAD
 * wider. Over the whole stretch, not its first point: on Easy he closes on a slowed watcher walking away and came inside its sight behind
 * halfway through the light (Easy roll 1, ENG-ROOT box 3). Once in the light he creeps on (stopping there is the worst place), so the
 * stretch is judged before it, whole. Its data only: no stage, kind or x.
 */
function rootSeen(members: ReadonlyArray<{ def: PredatorDef; s: RootWatcher }>, x: number, fdir: -1 | 1, d0: number, d1: number, speed: number, easy: boolean): boolean {
  const T = (d1 + ROOT_PAD) / speed;
  return members.some((m) => {
    if (!m.def.leap || m.s.leaving) return false;
    const v = m.def.speed.rest * speedOf(m.def, easy);
    let ox = m.s.x;
    let f = m.s.facing;
    for (let t = 0; t <= T; t += DT) {
      const d = speed * t;
      if (d >= d0 - ROOT_PAD) {
        const dx = x + fdir * d - ox;
        if (Math.abs(dx) <= (dx * f >= 0 ? m.def.sight.ahead : m.def.sight.behind) + ROOT_PAD) return true;
      }
      if (v > 0 && m.s.maxX > m.s.minX) {
        ox += f * v * DT;
        if (ox <= m.s.minX) f = 1;
        else if (ox >= m.s.maxX) f = -1;
        ox = Math.max(m.s.minX, Math.min(m.s.maxX, ox));
      }
    }
    return false;
  });
}

/** px into a roof root's span from its near end from where he jumps up for it (rootTake): under it, never short of its end; up to half
 *  its length (a jump into the row can land him past its end; off it at its far end he is past the half, so he never takes it back) */
const ROOT_TAKE_IN = 10;
/**
 * rootTake's hold (ENG-LINE31-g, the lead's ruling on rootBots e16): the shortest press, held from a stand on root `r`'s floor at height
 * `y`, whose hop brings his hands into the engine's rope catch (engine.ts: his hands HAND_REACH over his feet, rising through the band
 * from 12 px over the rope to 30 px under it). Flown as the engine flies it (hopFrame: takeOffStep, airStep, the cut at PHYS.cutV), with
 * no steer and no run (the vertical flight does not read them), and judged against the root's HIGHEST point (r.y, its ends: ropeYAt only
 * sags below it), so the hold catches wherever along the span his thumb's lag lets the press land. Holds are whole frames: the engine
 * holds the press's own frame too (frames with (i - 1) * DT < hold), so a hold of (k - 0.5) DT holds frames 1..k, and hopFrame flies it
 * with hold + DT (as vineFromLog's judge, runPress). null: no press up to the flick's top (0.45 s, flickHold) reaches it.
 */
export function rootHoldFor(r: Pick<Rope, 'y'>, y: number): number | null {
  for (let k = 2; (k - 0.5) * DT <= 0.45; k++) {
    const hold = (k - 0.5) * DT;
    const b = { x: 0, y, vx: 0, vy: -PHYS.jumpV };
    for (let i = 1; i < 60; i++) {
      hopFrame(b, i, 1, hold + DT, 60);
      const hand = b.y - HAND_REACH;
      if (hand > r.y - 12 && hand < r.y + 30) return hold;
      if (b.vy >= 0) break;
    }
  }
  return null;
}
/** the most times he went over one rim in the dark (climbs not counted; FTRun.dark.loop): a walk back and forth over one rim (ENG-DARK box 12,
 *  the seam toy's record: since RimWatch reads a grounded step over a seam as on the piece, the loop shows here, lit or not) */
const rimLoop = (cs: readonly RimCrossing[]) => Math.max(0, ...[...cs.filter((c) => !c.climbed).reduce((m, c) => m.set(c.rim, (m.get(c.rim) ?? 0) + 1), new Map<DarkRim, number>()).values()]);

/**
 * The bot's clock-read skill (METER-2a, R-165.272; METER-COVERAGE §2a "read a stage clock", board + step-off half). A toy test switches
 * it off to prove the bot needs it (level.md rule 21: clockRide.test.ts goes RED with it off). Always on outside a test.
 */
export const CLOCK_SKILL = { read: true };

/**
 * The bot's pad skills (ENG-22; 2-2.md NEW 5; level.md rule 21, toys first: tools/inspect/padRide.test.ts plants each off -> RED). Read off
 * what a person sees of a pad (pieces/padPiece.ts padShows: down, or its shiver) and of a beat row's breath (the stage clock). Always on
 * outside a test. OUT-AND-BACK (FIX-22): a spur pond's dead-end stone (gen2/rideLay.ts PadRow.spur) is on his way, out for its flower and
 * back to the near bank before the way on (route.ts findRoute `spurs`); on the stone WAIT-FOR-THE-RISE holds him till the pads he sank
 * are up (padRide.test.ts 'the spur'). OFF-BEFORE-FOUR (ENG-25; 2-5.md NEW 1): snap stones bite on four (gen2/rideLay.ts 'snap' rows); he
 * reads each stone's count (its jaw's notches, the stage clock) and hops onto a run only when he can be off every stone before its four,
 * waiting on a stone that has counts left while the next bites (riding the wave); off (snapRide.test.ts plants it), he treats a snap
 * stone as any plain stone.
 */
export const PAD_SKILL = { keepHopping: true, waitRise: true, breath: true, outBack: true, offBefore4: true };
/** OFF-BEFORE-FOUR's hop: the spread of a single's air (s) from a tap (13 frames, 2-5.md's flight through InputEngine) to his held press,
 *  and how long he stands on a stone before the next hop leaves it (s) */
const SNAP_HOP = [0.3, 0.5] as const;
/** BAR_SKILL.dripWait's numbers: how far ahead a drip is read (px), the margin beyond the pod's reach (px), the fall's span widened before
 *  and after (s: a thumb a little early or late), and the room to spare in his stop (px) */
const DRIP_WAIT = { look: 520, margin: 10, early: 0.15, late: 0.15, stop: 24 } as const;
const SNAP_STAND = 0.15;
/** he presses for a snap stone within this far of his floor's lip (px): the short hop the plan counts on */
const SNAP_PRESS = 50;
/** his hop for a snap stone: a tap (s held; InputEngine's 80 ms minimum, 2-5.md's flown hop) */
const SNAP_TAP = 0.08;
/**
 * BONK-AFTER-THE-SNAP's numbers (px, s), each from ENG-25b's flight on the real engine (reference/qa-reports/ENG-25b/bonkFlight.ts):
 *   half       his half-body against its bite's box (predators/core.ts touches: halfW 14)
 *   margin     past its reach (act.reach + half): the snapper's 46 + 14 + 12 = 72 px, inside its engage (85): it rears at him there
 *   band       how far inside that he may stand while it can bite (the creak and the bite) before he steps back
 *   from       the bonk from a stand, flown clean from 50, 60, 70, 80 and 90 px (bonkFlight-*.txt): where he waits and goes from
 *   kick       the kick's distance from its middle: the kick's box (fight.ts MOVES.kick 8..84 ahead) on its body (+-28), with room;
 *              its middle is also where the bonk's bounce is steered back to (kick[1] / 2 his side of it)
 *   dazedLeft  he walks in to kick only while its daze has this long left (the stomp's 1.8 s; the tap's bounce is ~0.6 s in the air)
 *   still      he goes from a stand (px/s): a tap from a stand is the flown bonk (106 px along); at a run the hop sails over its back
 *   clear      no floor over its back this high (a tap rises 62 px, its back 24: a floor there takes his landing first)
 *   sameGround its feet within this of his (it stands on his ground)
 *   sees       he deals with it from this far (an upright phone shows ~270 px ahead of him)
 *   behind     or this far behind him (he landed past it)
 */
// (`restomp`: how far past the edge of its head a landing still counts as a stomp, fight.ts stompTest's own 18 px: a dazed snapper is still
//  stomped, so a bounce that comes down that near it bounces him again, ENG-SNAP)
const BONK = { half: 14, margin: 12, band: 8, from: [50, 90], kick: [0, 58], dazedLeft: 0.3, still: 20, clear: 100, sameGround: 24, sees: 220, behind: 200, restomp: 18, lastPush: 0.15, landTol: 3 } as const;
/** his thumb: from deciding to the press leaving the floor (s) */
const SNAP_THUMB = 0.1;
/** the dark's stop (glowWait): he means to stand within this many px of a dark rim (his late lift-off carries him a little nearer), and
 *  a light that has not woken this many s into his stop he gives up on (GLOW_STILL 0.7 s + the wake's travel is well under it) */
const GLOW_NEAR = 90;
const GLOW_GIVEUP = 4;
/** the moon's stair (waitForLight; moon.ts, 3-4.md NEW 2): the next step is a flower one rise over his feet (px, 3-4's rise is 100) within
 *  MOON_REACH px across; each step still to climb is MOON_STEP_T s of his (a hop up 100 on 120 and its landing); a flower that does not
 *  open this many s into his wait he gives up on (a stopped beam: the moon's verdict refuses that roll; the bot never hangs) */
const MOON_UP = [60, 140] as const;
const MOON_REACH = 260;
const MOON_STEP_T = 0.8;
const MOON_GIVEUP = 20;
/** a clocked light's window must stay open this long past the way over (s): the step from his stand to the rim (3-1.md: from a stand
 *  30 px from the rim) */
const CLOCK_SPARE = 0.25;
/** ...and the stop's turn to face the rim is pressed only this far in from it: a turn press his thumb holds TURN_FRAMES frames from a
 *  standstill, and the slide after it (traced on the 3-1 draft, middle Normal roll 16: pressed 2.4 px from rim x 920, the press turned
 *  him AND carried him off it). Nearer, he steps back first (the lead's ruling 4, 11-25) */
const TURN_FRAMES = 3;
const GLOW_TURN_ROOM = Math.ceil(((PHYS.groundAcc / 30) * (TURN_FRAMES * (TURN_FRAMES + 1)) / 2) / 30 + (PHYS.groundAcc * TURN_FRAMES / 30) ** 2 / (2 * PHYS.groundDec));
/** ...and a running jump over a dark rim is pressed up to this many px before it (traced on the 3-1 draft: the expert pressed 94 px out,
 *  just past GLOW_NEAR, and jumped into the dark): a jump toward a dark rim on his piece within a jump's carry stops him first (glowJump) */
const GLOW_JUMP = 200;

/**
 * The bot's skills with the little ones that follow him home (ENG-23; 2-3.md "Bot skills"; level.md rule 21, toys first:
 * tools/inspect/lineBot.test.ts plants each off -> RED). Read off what a person sees: the heron's warning and its look (followPlay.ts
 * Heron, its '!' and the pale wash on the ground) and where the little ones are. WAIT-FOR-THE-TAIL: on a watched stretch, in the reeds he
 * walks to their far end and stands while a heron warns or looks, and goes on only right after a look has ended with the whole line in
 * the reeds and still (2-3.md: "go right after a look"). FETCH-THE-SPOOKED: one the heron spooked, hiding where it ran to, he walks back
 * to (within its rejoin reach) before he goes on; and at a sealed door he waits while any little one is still on its way home. HOP-BACK:
 * on that walk back, stopped dead against a face (a boulder on the mud), a plain hop over it (ENG-CAGE). FETCH-CLOCK: the stuck clock holds
 * while he walks back for a spooked one and starts over when he has it; three fetches with no step further are a loop (ENG-CAGE-b).
 * NO-LINE-GO: with nobody following him (none freed yet, or all home) there is nothing for a look to catch: he does not wait in the reeds
 * for one (BUILD-23e; a heron's calm runs only with him or a follower on its stretch, so in a clump's first 40 px before it he waited
 * for a look that never came: cageBot's skill-off run timed out at 900 s instead of reaching the sealed door).
 * LEAD-THE-LINE (2-8.md "Bots"; ENG-28): at a flood's fork (FORK_READ before the roads part, once its clock runs) he reads the low road's
 * water: when the time left before it turns deep is under the line's tail-off of the rest of it (the rear-most little one's px to off the
 * low road at the laid flood's flown rate, flood.ts Flood px / tailOff), he leads them round by the high road (flood.ts highRoad) instead.
 * KEEP-THE-ROAD (the lead's ruling on ENG-28e's pushback): once he has his road at a fork (the low road, the way's own, unless the read
 * sends him round), the edge press does not jump onto a ledge of the OTHER road; with no fork read nothing changes. Today the only fork
 * read is the flood's, so on a stage with no flood it never trips (ROAD_TRIPS: 0 on every listed stage, ENG-28e's count).
 */
/**
 * WAIT BEHIND THE FUSE (W3-KIT K3, the glowworm thread's bot skill; thread.ts, pieces/threadPiece.ts): the climb up from his feet is a
 * glowworm thread still DARK (`needsLight`: it cannot be taken) and its fuse is burning toward it. A person sees the light coming along
 * the threads and waits for it; so does he: he stands (no jumping at the wall) and takes the climb when it is lit, and the wait is no
 * 'stuck' (the clock holds, as it does while he hides). A fuse that has not been set off is no wait: nothing is coming, and standing there
 * is a spot he cannot pass, named as one. Off: he jumps at the wall until the light or the rescue (the plant: src/game/thread.test.ts).
 */
export const THREAD_SKILL = { fuseWait: true };
/**
 * KEEP THE BEAT (3-4's hum thread, ENG-34B; thread.ts `note`, pieces/threadPiece.ts): a hum thread is TRUE when he plays it on its beat of
 * the stage's bar (the one clock, PieceHost.bar). His creep on a root is one speed, so his only say is WHEN: hanging on a rope with a
 * phrase's thread ahead of him on his creep, he stops still and sets off at the moment that brings his middle to that thread's line on its
 * beat (a person counts the beat in from the drum and goes on it); set off, he creeps on steadily (not stopped since) through the phrase,
 * and only if he is stopped again (a slip of his thumb) does he stop and wait for the next thread's beat. At the foot of a knotted hum
 * CLIMB of a phrase he walks into his grab's reach (no jump at it: HUM_CLIMB_NEAR), stands still and takes it on its beat (a knot a beat
 * after that is the climb's own speed).
 * `rush` (s; the plant, 0 in play):
 * he sets off this long after his moment, the same steady creep a step out of time (src/game/hum.test.ts: TRUE kept, then SOFT).
 */
export const HUM_SKILL = { keepBeat: true, rush: 0 };
/** px from a hum climb's line (on its floor) inside which he walks to its foot to take it on the beat, rather than jump at it */
const HUM_CLIMB_NEAR = 240;
/** ENG-34A, the bar's rows in a direct level (barRows.ts). `dripWait`: a DRIP on the floor (a pod with no vine, podfall.ts): he stands
 *  short of one whose fall his run would meet, and goes once it has fallen (dripWait). `inStep`: on a pad that keeps the stage bar
 *  (Pad.bar, a lit cap) IN STEP with the next (one clock, one stagger), the next one's shiver is his own pad's, so WAIT-FOR-THE-RISE
 *  does not wait it out (padRead).
 *  Off: the plants (tools/inspect/barBots.test.ts) */
export const BAR_SKILL = { dripWait: true, inStep: true };
/** the soldiers' lines (linePlan, ENG-44A): a hop from one line to the next takes about this long (s), and a broken end's let-go flies
 *  about this long on the gust (s: lineReach.ts's held hop with the leaf, 360 px at the gust's push); a hanging line this near a line's
 *  end (px, its anchor) is the next hold */
export const SOLDIER = { hop: 0.7, flight: 1.0, swingReach: 420, margin: 3 } as const;
export const LINE_SKILL = { waitTail: true, fetch: true, leadLine: true, keepRoad: true, hopBack: true, fetchClock: true, noLineGo: true };
/** the edge-press jumps KEEP-THE-ROAD changed (a ledge of the other road in reach, not taken): the proof it touches no shipped stage */
export const ROAD_TRIPS = { n: 0 };

/** px before the roads part (the high road's first piece) that he reads a flood's low road: a stride and a half, still on the near bank */
export const FORK_READ = 300;
/**
 * The cage skill (ENG-CAGE 11-20; level.md rule 21: tools/inspect/cageBot.test.ts plants each off -> RED). PUNCH: a cage (a collectible
 * of type 'cage' a puzzle kit does not hold) within his reach ahead at his height: he stops, his tier's own hesitation, and punches until
 * it opens (its cageHp), then carries on. CLIMB: a cage hung up a climbing vine he is at the foot of: up the vine to it, the same punches
 * from the vine, then down. Any world's cage, by its data.
 */
export const CAGE_SKILL = { punch: true, climb: true };
/**
 * The fern skill (ENG-36F; src/game/fernPiece.ts; fernBot.test.ts plants it off -> RED): a search fern that GLINTS (its glint shown: the
 * light on it, what the screen shows) ahead of him at his height, its thing not yet found: he walks to it, his tier's own hesitation, and
 * holds down beside it until it gives its thing up, then on (through its door when it is a fern door). A fern that does not glint he
 * walks past. Any stage's search ferns, by their data.
 */
export const FERN_SKILL = { search: true };
/**
 * The patience skill (ENG-43A; src/game/patience.ts; stillRow.test.ts plants it off -> RED): a patience spot ahead of him at his height
 * (where its ground is now: a bud's pad as high as it has lifted) that has not done its work (a frond to unroll, a bud to open and lift
 * him, the mist to settle) and is not in the shade of one grown: he walks onto its middle and takes his thumb off, standing still until
 * it is full (a bud: open and at its top), then goes on. The great bud before a shut shrine the same. Any stage's spots, by their data.
 */
export const STILL_SKILL = { wait: true };
/**
 * SOFT_SKILL (ENG-W5A; World 5's soft ground, w5Kit.ts SOFT, run by w5Play.ts; softRow.test.ts plants each off -> RED), any stage's by
 * its data: `keepMoving` on soft ground he never takes his thumb off (a stop there sits him): where his plan would stand him still on
 * soft, he walks on the way he faces instead, and waits only once he is off it; `wiggle` held in a soft seat he slides left, right, left,
 * right (his own pace between slides), as Dot says, until it lets him go.
 */
export const SOFT_SKILL = { keepMoving: true, wiggle: true };
/**
 * TROLLEY_SKILL (ENG-W5B; World 5's polite tea trolley, w5Kit.ts stepTrolley, run by w5Play.ts; trolleyRow.test.ts plants it off -> RED),
 * any stage's by its data. Every bot already hops a trolley as it hops any block on its way (onto its top, or over). `wait`: on an even
 * seed a bot takes the other way past instead: a trolley out of its home between him and the exit, near on his floor, he stands still on
 * the bark (short of its reach and its seat) until it has gone home, then walks on past its mouth. (Its seat is soft: SOFT_SKILL keeps him
 * moving on it and wiggles him free if he sits.)
 */
export const TROLLEY_SKILL = { wait: true };
/**
 * BLOOM_SKILL (ENG-W5B job 6; a bounce bloom over water: the engine's bouncy platform in a gap over the stage's water, lay.ts
 * Beat.blooms; rowsRow.test.ts / bloomRow.test.ts plant it off -> RED), any stage's by its data: a bloom ahead in the gap at the end of his
 * floor, nothing under it but water, the far bank beyond it: he runs to the lip and leaves it on a full hop aimed at the cap, steers onto
 * its middle as he comes down, and once it has thrown him steers on for the far bank, holding the leaf open if he would fall short.
 */
export const BLOOM_SKILL = { cross: true };
/**
 * CHAIR_SKILL (ENG-W5C; World 5's polite chairs, w5Chairs.ts, run by w5ChairsPlay.ts; w5ChairsBots.test.ts plants each off -> RED), any
 * stage's by its data: `look` standing still with a chair of his stretch creeping up behind him, he taps his thumb toward it, as Dot says
 * ("Look at it and it stops"); so a find stump on a chair's stretch fills too. `ladder` at a ledge too high to jump that a stretch of chairs
 * ends under: he walks up to it and stands with his back to the chair till it is there, hops onto its wooden back, and double jumps up.
 */
export const CHAIR_SKILL = { look: true, ladder: true };
// ── ENG-W5H ──
/**
 * MOON_SKILL (ENG-W5H; World 5's light and shade steps, src/game/w5Moon.ts; moonRow.test.ts plants it off -> RED), any stage's by its data.
 * A step that is there in the light only (or the shade only), or one the firefly has yet to light, is timed as a child told "Walk with it"
 * times it: at the last place that stays he waits (on a petal he walks to and fro, never still) until every step from here to the next place
 * that stays will be there when he comes to it, then hops across without stopping. Onto and between steps with both a petal and a bark he hops without waiting.
 */
export const MOON_SKILL = { off: true, walk: true, /** a ledge's side that stops him short of the lip: he hops from there */ wall: true, /** in a room, small steps before one tall jump (roomPad) */ steps: true };
/** the time he gives each hop, landing to landing (s), how long a step must be there round it, and where he leaves a lip (px before it) */
const MOON_HOP = { beat: 0.78, quick: 0.6, before: 0.2, after: 0.5, lip: 12, aim: 9 } as const;
/** stepOff: a floor up to this far past a moon step (px, edge to edge) and this high over it, by two jumps */
const MOON_OFF = { gap: 150, up: 175 } as const;
/**
 * LEAP_SKILL (ENG-W5H 12-22; leap.test.ts plants it off -> RED): THE FULL LEAP. A gap the route's tracer finds no jump for, nor a second
 * jump, only the leaf (route.ts kind 'glide'; nothing easier leads over, or it would have traced that): he takes a few steps back if he
 * stands at the lip, runs, jumps, jumps again at the top of the first jump and holds Jump to the far side. FLOWN (REPORT, tools/engine
 * /w5hleap.ts): 274 px across and 125 up wants the second press 0.20 to 0.53 s after the first; the top is at about 0.4. Each bot's thumb has its
 * own error: the child, middle and expert press as the testers of their tier did (dbl2Q, measured); the kid and the adult miss the top by `err` (s, one
 * standard deviation: a GUESS, no tester stands behind it), the kid sometimes too much, the adult seldom. A leap missed once is timed better.
 * ON ONLY for hand-laid levels from World 5 on (`from`): shipped levels have gaps of this shape too, and their bots' runs are calibrated without
 * it (the lead: it changes no live run). `most`: the widest it tries (px); `least`: a shorter gap is a jump's business
 */
export const LEAP_SKILL = { on: true, from: 5 };
const LEAP = { least: LEAST, most: 720, top: 0.4, hold: 0.3, run: 120, lip: 10, err: { KID: 0.12, ADULT: 0.05 } } as const;
/** roomPad: a next place this far up (px) is a tall jump; a plain hop's height, drop and gap (px; flown: logs/rise.txt) */
const ROOM_HOP = { step: 16, tall: 105, up: 102, down: 170, gap: 90, /** how far round him he looks for steps (px) */ near: 460 } as const;
// ── /ENG-W5H ──
/** how far before the lip (px, his middle) he leaves it, and how near the cap's middle he steers (px) */
const BLOOM_HOP = { lip: 14, aim: 8 } as const;
/**
 * DROP_SKILL (ENG-W5D; LET IT BREAK: a cookie over a big jelly under a cliff no jump climbs, w5Feast.ts CookieDrop, laid by lay.ts
 * Beat.cookieDrops; feastRow.test.ts plants it off -> RED), any stage's by its data: on the ledge before one he walks onto the cookie, stops
 * over its middle and takes his thumb off till it breaks under him; thrown, he steers for the cliff. The cookie already broken (its jelly
 * heaving), he walks off the ledge onto the jelly.
 */
export const DROP_SKILL = { letBreak: true };
/** how far short of a trolley's side a waiting bot stands (px): past its reach and its seat, with a step to spare */
const TROLLEY_WAIT = 200;
/**
 * KEEP_SKILL (ENG-48A; 4-8's gatekeeper lookout, capuchin.ts, direct/cliffKeep.ts), any stage's by its data, once Dot has said it:
 *   fruit  a gatekeeper lookout ahead on his floor, not eating (told to knock some fruit down): to its fruit tree, stood beside it outside
 *          the lookout's watch, facing it; his hesitation, punches till the fruit falls; still till it has gone to eat; then on, up its stair.
 *   hide   a horn lookout watching his floor (told to hide behind the falling water): he goes from veil to veil only while it is turned away
 *          with time to reach the next cover; while it watches he stays in his veil, or out in the open makes for the nearest one.
 * (A guard needs no skill of its own: every bot pushing on into it is let by when a gust knocks it over, measured on toy 4-61 both winds,
 * ENG-48A REPORT.) keepBots.test.ts plants it off -> RED.
 */
export const KEEP_SKILL = { fruit: true, hide: true };
/** KEEP: how far ahead a gatekeeper is his business (px); how long he tries its tree before he gives up (s) */
const KEEP_BOT = { ahead: 700, tree: 14, walk: 170, spare: 0.4, before: 160 } as const;
/**
 * The spire door skill (ENG-49B; src/game/spire/spireDoor.ts; spireDoors.test.ts plants it off -> RED): a door on his route (route.ts
 * 'door': the mouth to the far mouth, half a turn round): he walks into its mouth and presses Up (the vine rule there: no jump), and the
 * spire takes him through. Any spire's doors, by their data.
 */
export const DOOR_SKILL = { use: true };
/** how far ahead a spot is gone to (px, from his middle to its middle), and how far behind him it still counts (he stopped a little past it) */
const STILL_AHEAD = 220;
const STILL_BEHIND = 70;
/**
 * A cage `dx` px across from him on a climbing vine (the way he faces) is in his blow's reach: the engine's airKick box (fight.ts MOVES,
 * p.x + 4 to p.x + 78 the way he faces) against the cage's 48 px box (engine.ts strike), 8 px inside it either side. A cage on a post's
 * shelf beside the rope (2-3's mooring post, BUILD-23c: 45 px right of it) is reached as one hung on the rope itself.
 */
export function vineReaches(dx: number): boolean {
  const k = MOVES.airKick.to;
  return dx > k.x - 24 + 8 && dx < k.x + k.w + 24 - 8;
}

// a phone: the lessons and tips say "slide" and "flick", not keys (lessons.ts lessonInputMode reads pointer: coarse); every other query says
// no in Node and keeps a real page's own answer when a page player imports this bot into the game (phonePointer.ts, ENG-CARD)
phonePointer(false);

// ───────────────────────────── who plays ─────────────────────────────

/**
 * The thumb is modelled on Matt's Gemini research (reference/GEMINI-PCG-RESEARCH.md, part 3, "Stage B: Monte Carlo Noisy-Bot
 * Simulation" and the 4-channel "touch-fumble state machine"), tuned for a first-timer's plain flicks:
 *   - every press comes late (or now and then early) by the reaction noise: N(+90 ms, 65 ms) for the Easy kid, N(+30 ms, 30 ms) for the
 *     Normal adult;
 *   - the thumb stays down N(t, 80 ms) (kid) or N(t, 35 ms) (adult) around his idea of a jump, which is a flick, not the full held jump,
 *     and 8% (kid) / 3% (adult) of flicks are cut to a 2-frame tap (Channel 3);
 *   - 0.4 s (kid) / 0.2 s (adult) of hesitation before a punch, and 133-200 ms from a jump press to a tap (Channel 4, one thumb);
 *   - the steering thumb drifts outward ~N(+4, 2) px/s while he holds one way, capped where the game's anchor follows the thumb
 *     (Channel 1: the research says a floating anchor halves the error), and turning round costs the thumb's travel back across the
 *     dead zone and the drift (about 0.2-0.35 s for the kid, 0.1-0.2 s for the adult); now and then it slips into the dead zone;
 *   - lifting off to stop comes late by a log-normal 1-4 frames (kid) / 0-2 (adult) (Channel 2), so he runs on past where he meant to.
 */
/** a distribution as the tester profiles keep it (tools/playtesters/profiles/README.md "Distributions"): [p10, p25, p50, p75, p90] */
export type Q5 = [number, number, number, number, number];

export interface FirstTimer {
  /** KID and ADULT: the hand-tuned first-timers; CHILD, MIDDLE and EXPERT: the tier bots built from the testers' saved numbers (R-165.59) */
  name: 'KID' | 'ADULT' | 'CHILD' | 'MIDDLE' | 'EXPERT';
  setting: 'easy' | 'normal';
  /** s at the stage start before he takes in anything (the goal card, finding his thumb): he holds the way on, nothing else */
  look: number;
  /** s from a warning or a tip on screen to acting on it (a human's ~1 s) */
  heed: number;
  /** s from being stopped dead to deciding to jump */
  stopReact: number;
  /** he freezes when a watcher's head turns toward him (its glance's tell, core.ts stepGlance), his stopReact after it began; false: never
   *  (the plant: eagleGlance.test.ts's toy goes red without it) */
  freeze?: boolean;
  /** thumb latency on every press: N(mean, sd) s */
  thumb: [number, number];
  /** how long the thumb stays down on a flick: N(his idea of a jump, sd) s, never under 2 frames */
  hold: [number, number];
  /** chance a flick is cut to a 2-frame tap */
  short: number;
  /** chance a flick goes straight up and the steer lets go for a moment, and for how long (s) */
  upOnly: number;
  upOnlyT: [number, number];
  /** how far before an edge (px) he means to jump; the latency then moves it */
  edgeAim: number;
  /** the second flick comes when he is rising slower than this (px/s, negative is up): a range around the top of the jump */
  dblAt: [number, number];
  /** chance he jumps an animal walking at him (else he walks into it) */
  hopFoe: number;
  /** s he stops before a punch (or a pick-up) */
  hesitate: number;
  /** s from a jump press to the next tap at least (one thumb), a range */
  swap: [number, number];
  /**
   * Channel 1: the steering thumb drifts outward N(mean, sd) px/s while he holds one way (the game's anchor follows the thumb past
   * touchGestures.ts TUNING.reanchor, 30 px, so the drift never builds past that); turning round, the thumb travels back across the
   * dead zone (2 x TUNING.moveDead) and the drift at `thumbSpeed` px/s, with no steer meanwhile
   */
  drift: [number, number];
  thumbSpeed: number;
  /** and now and then (chance a second) it slips into the dead zone for a few frames anyway */
  slip: number;
  slipFrames: [number, number];
  /** Channel 2: frames of late lift-off when he means to stop: round(exp(N(mu, sd))), clipped to the range */
  release: [number, number];
  releaseMax: [number, number];
  // ── the tier bots' own fields (R-165.59): each one is drawn from a tester profile distribution; KID and ADULT have none of them,
  // so they play exactly as before. Every value and its source: reference/qa-reports/R-165.59/BOTS.md ──
  /** the jump press held, press to release (s): replaces `hold` and `short` (profiles jumpHoldMs) */
  holdQ?: Q5;
  /** where a running ground jump is pressed, px before the lip (Pokey's middle to the end of the ground): replaces `edgeAim`, and the
   *  press then comes at once (the measured distance already has the thumb's latency in it) (profiles groundPressToLipPx) */
  aimQ?: Q5;
  /** chance an edge jump is pressed late, after walking off (coyote), and how late (s) (latePressShareOfLipJumps, latePressAfterLeavingLedgeMs) */
  lateShare?: number;
  lateQ?: Q5;
  /** chance he stops at an edge and jumps from standing, and how long he stands (s) (groundPressFromStandstillShare, steering.standStillMs) */
  standShare?: number;
  standQ?: Q5;
  /** chance any jump gets a second press, and the second press's delay after the first (s) (secondPressDelayMs: its n over the first presses) */
  dblShare?: number;
  dbl2Q?: Q5;
  /** the steering rhythm on open ground: a direction held (s), then let go (s) (steering.moveHoldMs, steering.moveGapMs) */
  steerQ?: Q5;
  gapQ?: Q5;
  /** the share of those let-go spells he takes on open ground (the rest the testers took in the air, at a stop or on a landing, where the
   *  bot steers by need): a tuning field, fitted to the tier's finish time */
  gapShare?: number;
  /** where a jump has failed him before, his hold is drawn from this quantile of holdQ up (he holds on longer): a tuning field, no profile */
  retryHold?: number;
  /** he knows the double jump from the start (doubleUsedShare 1.0: every tester run used it): a gap one jump does not cross gets one */
  knowsDouble?: boolean;
  /** the chase skill REMOVED (level.md rule 21's planted toy test only, tools/inspect/chaseBots.test.ts): on a running chase he stands at
   *  an edge and lets go of the thumb as anywhere else. Every bot has the skill: with the branch breaking behind him (the crack, the
   *  creak, the ember at the edge) he keeps his thumb down and takes each edge in stride (1-8.md: every chase beat passable IN STRIDE) */
  noChaseStride?: boolean;
  /** the rolling nut and bouncing fruit's reading REMOVED (level.md rule 21's planted toy test only, chaseBots.test.ts): he runs on as
   *  if neither were there. Every bot has it: a small nut rolling at him, a hop as it closes; a big fruit bouncing at him, he stays down
   *  and runs on under it (1-8.md: "small and rolling = hop; big and bouncing = stay down") */
  noRollRead?: boolean;
  /** the freeze REMOVED (level.md rule 21's planted toy test only, tools/inspect/boaBots.test.ts): an animal of the cast rears at him
   *  and he walks on into its strike. Every bot has it once told (1-9.md "be the bait"): a rear starts within its engage, and after his
   *  reaction (stopReact, then the thumb's lag: BOTS.md keeps both from KID / ADULT, no profile measures reaction) the thumb comes off
   *  and stays off until it is beaten (it flees) or its strike is over */
  noFreeze?: boolean;
  /** (ENG-SNAP, R-165.339; SKILLS.letItSnap) an awake snapper on a clock he plays the TAUGHT way (Dot's line: stand back, let it snap,
   *  then kick; the lead's ruling 11-18): the child and the kid. Unset, he bonks it (BONK-AFTER-THE-SNAP), as middle, expert and adult */
  letSnap?: boolean;
  /** (ENG-BOT27b, SKILLS.reAim; the lead's ruling 11-23: the CHILD bot's skill only, R-165.413) at the upstream gate, standing on a log, a
   *  held aim the gate refuses for his stopReact ends its wait and is drawn again. Unset, he holds the aim (the middle, expert, adult and
   *  kid, as before): the race is calibrated on the careful middle (pacerLay), so the middle's play changes only by its own ruling */
  reAim?: boolean;

  /** the runner liana's held thumb REMOVED (level.md rule 21's planted toy test only, chaseBots.test.ts): on open ground he lifts his
   *  thumb by his rhythm (gapQ) on the run to a liana phased to a runner too, stops short and waits for it. Every bot has it: running at
   *  a runner liana's lip (1-8 NEW 4: it swings to meet a full run), his thumb stays down, as on a chase and under a fruit */
  noRunnerHold?: boolean;
  /** the dark's stop REMOVED (level.md rule 21's planted toy test only, src/game/gen2/dark.test.ts): at a rim in the glowworms' dark he
   *  walks on over it with its landing still dark. Every bot has it (3-1.md: "Stand still, and the glowworms show the way down"; the
   *  tag line and Dot teach it): glowWait */
  noGlowWait?: boolean;
  /** creep under a watcher REMOVED (ENG-ROOT's planted toy only, src/game/gen2/rootBots.test.ts): on a roof root he creeps on into a lit
   *  patch an animal watches. Every bot has it (3-2.md beat 9): rootPlan */
  noRootWait?: boolean;
  /** step when it steps REMOVED (the planted toy only, tools/inspect/gaitBots.test.ts): on a walking giant's stretch he walks on through
   *  its stops. Every bot has it (the stage's one rule, watched from a safe place before it can cost: gait.ts): gaitWait */
  noGaitWait?: boolean;
  /** keeping off a shadowed print REMOVED (the planted toy only, tools/inspect/gaitBots.test.ts): he ignores the shadow, does not keep
   *  behind a giant he follows, and walks into the next landing. Every bot has it (the shadow shows on the print before the foot lands): gaitWait */
  noFootDodge?: boolean;
  /** standing clear of a print a foot may yet come down on REMOVED (the planted toy only, tools/inspect/gaitBots.test.ts): under a
   *  giant he does not follow he comes to a stand wherever he is, on a print as well. Every bot has it (the prints are drawn on the
   *  floor): gaitWait */
  noPrintGap?: boolean;
  /** waiting for a nose-to-nose closing to come to him REMOVED (tools/inspect/gaitBots.test.ts): he reads that closing as any other,
   *  runs on to its wall and is still only where its sign shows. Every by-the-rule bot has it (it reads the giant's walk toward him: a
   *  new player, gaitLearn and gaitBare, does not): gaitWait */
  noNoseWait?: boolean;
  /**
   * A NEW PLAYER (ENG-33Q, the lead's bar for 3-3): he knows nothing of a walking giant's rule until Dot's card with it has been on his
   * screen (the line a giant's data names, gait.ts GaitDef.remind: said on its ledge and again after his put-backs). Until then he
   * holds on as he would anywhere (step when it steps reads nothing). From then he stands and walks by THE SIGN NEAR HIM alone
   * (gait.ts hushOf, read as the piece draws it, GaitPiece.hush), never the giant's head or its phase; the rest of the skill (the
   * prints and the shadows drawn on the floor, the mark) is every bot's. gaitWait
   */
  gaitLearn?: boolean;
  /**
   * A TRUE NEW PLAYER (ENG-33R, the lead's bar for 3-3's closing, 12-07: Matt stuck against the wall): he holds on his way, and once
   * Dot's card with the rule has been on his screen (on a row that names no rule line, a toy, he knows it from the start) he stands
   * ONLY while THE SIGN shows over him (GaitPiece.hush), his stopReact late, and goes on the moment it is gone. Nothing else of a
   * giant: no mark, no shadow, no prints, no pace behind it, never its phase or its head. Blocked, he jumps, as anywhere. gaitWait
   */
  gaitBare?: boolean;
  /** (with gaitBare) he holds on to this x on a giant's stretch, whatever is shown, and STOPS there, still, until its sign has shown
   *  over him and gone again (it came to him, stood over him and walked on), then goes on as gaitBare: one who stops early, one who
   *  stops against the wall */
  gaitStopAt?: number;
  /** the sign near him REMOVED (the plant, with gaitLearn): the rule is said, and he has nothing on his screen to keep it by */
  noHush?: boolean;
  /** the dark stop's turn to face the rim REMOVED (darkBots.test's give-up toy only): he stands the way he was facing (glowWait) */
  noGlowTurn?: boolean;
  /** (plant) the dark's hold on a JUMP by its distance REMOVED (darkBots.test's hop-rim toy only): a jump pressed toward a dark rim on
   *  his piece within GLOW_JUMP is no longer stopped first (startJump's glowJump not read; the planned flight, jumpOver, still is) */
  noGlowJump?: boolean;
  /** (plant) the give-up taken on a light that has WOKEN as well (the old reading, R-165.601's give-ups): he waits out GLOW_GIVEUP s from
   *  the stop's start even when the light woke inside them and is lit DARK_AHEAD + stopReact a moment later */
  noWokeWait?: boolean;
  /** the dark stop's turn pressed at the rim's very edge again (darkBots.test's turn-room toy only): no step back first (glowWait) */
  noTurnRoom?: boolean;
  /** a seam he walks over read as a way down again (darkBots.test's seam toy only): downEnd steers him at a way-on point under a gap
   *  narrower than his body from both sides, and he walks back and forth over it */
  noSeamWalk?: boolean;
  /** a PLANT for downEnd's climb vine down (ENG-LINE31-g): the way on's first point at a climb vine down from his wood is read through the
   *  seam rule like any point under his run (it sent him to the run's far end; he turned to and fro at the vine's top until rescued) */
  noVineDown?: boolean;
  /** under a seam run, his facing picks the end he steps off again, not the end the way on comes out past (darkBots.test's roll 11
   *  toy only): turned by anything else, he walks to and fro over the seam */
  seamByFacing?: boolean;
  /** at the lip, the way on's first point under him within 8 px of his middle read as straight under him (darkBots.test's roll 15 lip
   *  toy only): his middle past his wood's end and the engine still standing him on it, the steer drops, he is turned back and walks to
   *  and fro at the lip */
  noLipEnd?: boolean;
  /** PLANT (ENG-WIND job 8): off the way (on wood the route never crosses, over it, after a ride or a fall), no way down off his wood's
   *  end toward the way: he paces under the way's x, as before (the shade toy 4-31's petal shelf) */
  noOffWayDown?: boolean;
  /** PLANT (ENG-WIND job 8): off the way and under it (a fall onto wood the route never crosses), no heading for his wood's way up (a
   *  bud): he walks back into the face under the way's point, as before (the crumble toy 4-38) */
  noOffWayUp?: boolean;
  /** PLANT (ENG-WIND job 8): a still spot's aim is kept when a fall takes him off its height: he stands under it until its time runs out */
  noAimLetDown?: boolean;
  /** with the way on straight under his run and never coming out past it, no end of the run picked (darkBots.test's roll 15 toy only):
   *  he stands over it turning, by a side wall, until stranded */
  noOpenEnd?: boolean;
  /** landed ahead on the way's own floor, still followed by the point over his head (darkBots.test's roll 26 toy only): he climbs the
   *  trunk beside him back up and falls again until rescued */
  noLandAhead?: boolean;
  /** going down, a ledge over him read as a step up whatever way the route runs (darkBots.test's roll 19 toy only): at a dip's lip with a
   *  bough overhead and the way on level across the dip, he doubles at the bough */
  noLevelRead?: boolean;
  /** his dark stop held only while his middle is over the rim's piece (darkBots.test's lip toy only): at the lip, his middle past the
   *  end and the engine still standing him on it, the stop drops and he walks over the rim dark */
  noLipHold?: boolean;
  /** no dark stop from the air (darkBots.test's slide-off toy only, R-165.580): coming down onto a dark rim's piece at his run inside his
   *  own stopping distance of the rim, his stop is taken only on landing, and his late lift-off and the slide run him over it dark */
  noAirStop?: boolean;
  /** (plant) a jump toward a dark rim judged by its distance alone again (darkBots.test's double toy only, R-165.597): a double pressed
   *  past GLOW_JUMP carries him over the rim with its landing dark (startJump's jumpOver not read) */
  noJumpFlight?: boolean;
  /** at a gap or a face he must clear, his hold is drawn from this quantile of holdQ up (he reads the jump): a tuning field */
  readHold?: number;
  /** and a double up a step gets its second press from dbl2Q's quantiles up to this one (early enough to climb): a tuning field */
  readDbl?: number;
  /** a double across a gap, from the first of these quantiles to the second (late enough to carry him, before he has fallen past the
   *  far ledge): a tuning field */
  readGap?: [number, number];
  /** at a gap that needs his double, his press distance is drawn again up to this quantile of aimQ, if it was further out (aimQ counts
   *  every moving ground press near an edge, hops along flat ground among them): a tuning field */
  readAim?: number;
}
/** whether a bot follows the tower's own laid route (towerRoute.ts): on any stage laid as a tower, and wherever the inspector cannot
 * trace the stage; a tower's trace slants each turn's climb through the floors (2-6, BUILD-26c) */
export const takesTowerRoute = (stage: Parameters<typeof towerCorners>[0], spawn: { x: number; y: number }, traced: string): boolean =>
  traced === 'failed' || !!towerCorners(stage, spawn);
export const FT_KID: FirstTimer = {
  name: 'KID', setting: 'easy', look: 1.2, heed: 1.1, stopReact: 0.4, thumb: [0.09, 0.065], hold: [0.16, 0.08], short: 0.08, upOnly: 0.45,
  upOnlyT: [0.08, 0.2], edgeAim: 32, dblAt: [-260, 160], hopFoe: 0.55, hesitate: 0.4, swap: [0.133, 0.2], drift: [4, 2], thumbSpeed: 180,
  slip: 0.03, slipFrames: [3, 6], release: [0.7, 0.5], releaseMax: [1, 4], letSnap: true,
};
export const FT_ADULT: FirstTimer = {
  name: 'ADULT', setting: 'normal', look: 0.8, heed: 0.9, stopReact: 0.3, thumb: [0.03, 0.03], hold: [0.2, 0.035], short: 0.03, upOnly: 0.25,
  upOnlyT: [0.06, 0.14], edgeAim: 22, dblAt: [-200, 90], hopFoe: 0.8, hesitate: 0.2, swap: [0.133, 0.2], drift: [4, 2], thumbSpeed: 320,
  slip: 0.01, slipFrames: [2, 3], release: [0, 0.5], releaseMax: [0, 2],
};
/**
 * The tier bots (R-165.59): child, middle and expert, built from the testers' saved numbers (tools/playtesters/profiles/tiers/<tier>.json,
 * `all.<setting>`: P-numbers only), calibrated on 0.9.5's gen2 1-1 (reference/qa-reports/R-165.59/BOTS.md: every field, its value and its
 * source; tools/inspect/tierBots.test.ts pins both). Times are the profiles' ms / 1000. The fields no profile measures are kept from FT_KID
 * (child) or FT_ADULT (middle, expert). FT_<TIER> plays Normal; FT_<TIER>_EASY is the same player on Easy, from that setting's numbers.
 */
const ms = (q: Q5): Q5 => q.map((v) => v / 1000) as Q5;
const KEPT_KID = { look: FT_KID.look, heed: FT_KID.heed, stopReact: FT_KID.stopReact, thumb: FT_KID.thumb, hold: FT_KID.hold, short: 0, upOnly: FT_KID.upOnly, upOnlyT: FT_KID.upOnlyT, dblAt: FT_KID.dblAt, hopFoe: FT_KID.hopFoe, hesitate: FT_KID.hesitate, swap: FT_KID.swap, drift: FT_KID.drift, thumbSpeed: FT_KID.thumbSpeed, slip: FT_KID.slip, slipFrames: FT_KID.slipFrames, release: FT_KID.release, releaseMax: FT_KID.releaseMax };
const KEPT_ADULT = { look: FT_ADULT.look, heed: FT_ADULT.heed, stopReact: FT_ADULT.stopReact, thumb: FT_ADULT.thumb, hold: FT_ADULT.hold, short: 0, upOnly: FT_ADULT.upOnly, upOnlyT: FT_ADULT.upOnlyT, dblAt: FT_ADULT.dblAt, hopFoe: FT_ADULT.hopFoe, hesitate: FT_ADULT.hesitate, swap: FT_ADULT.swap, drift: FT_ADULT.drift, thumbSpeed: FT_ADULT.thumbSpeed, slip: FT_ADULT.slip, slipFrames: FT_ADULT.slipFrames, release: FT_ADULT.release, releaseMax: FT_ADULT.releaseMax };
export const FT_EXPERT: FirstTimer = {
  ...KEPT_ADULT, name: 'EXPERT', setting: 'normal', gapShare: 0.5, upOnly: 0.2, edgeAim: 61, knowsDouble: true, readHold: 0.5, readDbl: 0.75, readGap: [0.4, 0.9], readAim: 0.5,
  holdQ: ms([84, 125, 180, 278, 701]), aimQ: [17, 36, 61, 91, 131], lateShare: 0.073, lateQ: ms([17, 41, 92, 157, 259]),
  standShare: 0.206, standQ: ms([100, 133, 200, 300, 500]), dblShare: 0.236, dbl2Q: ms([284, 329, 441, 559, 683]),
  steerQ: ms([137, 267, 563, 1128, 1853]), gapQ: ms([50, 230, 328, 469, 763]),
};
export const FT_MIDDLE: FirstTimer = {
  ...KEPT_ADULT, name: 'MIDDLE', setting: 'normal', gapShare: 0.5, upOnly: 0.02, edgeAim: 58, knowsDouble: true, readHold: 0.5, readDbl: 0.75, readGap: [0.4, 0.9], readAim: 0.5,
  holdQ: ms([50, 82, 118, 181, 329]), aimQ: [11, 32, 58, 92, 156], lateShare: 0.123, lateQ: ms([16, 37, 99, 152, 234]),
  standShare: 0.524, standQ: ms([133, 200, 292, 401, 601]), dblShare: 0.262, dbl2Q: ms([250, 319, 416, 517, 650]),
  steerQ: ms([104, 164, 333, 712, 1303]), gapQ: ms([164, 266, 473, 719, 1033]),
};
export const FT_MIDDLE_EASY: FirstTimer = {
  ...KEPT_ADULT, name: 'MIDDLE', setting: 'easy', gapShare: 0.5, upOnly: 0.02, edgeAim: 61, knowsDouble: true, readHold: 0.5, readDbl: 0.75, readGap: [0.4, 0.9],
  holdQ: ms([51, 91, 135, 202, 467]), aimQ: [8, 30, 61, 106, 182], lateShare: 0.11, lateQ: ms([16, 34, 66, 117, 216]),
  standShare: 0.483, standQ: ms([115, 158, 235, 335, 468]), dblShare: 0.255, dbl2Q: ms([249, 317, 383, 484, 627]),
  steerQ: ms([107, 169, 367, 767, 1401]), gapQ: ms([102, 233, 393, 615, 863]),
};
export const FT_CHILD: FirstTimer = {
  ...KEPT_KID, name: 'CHILD', setting: 'normal', letSnap: true, reAim: true, upOnly: 0.16, edgeAim: 73, knowsDouble: true, readHold: 0.5, readDbl: 0.5, readGap: [0, 0.9],
  holdQ: ms([22, 49, 74, 115, 231]), aimQ: [1, 28, 73, 119, 232], lateShare: 0.121, lateQ: ms([18, 46, 83, 113, 129]),
  standShare: 0.81, standQ: ms([237, 394, 560, 740, 1131]), dblShare: 0.234, dbl2Q: ms([291, 323, 406, 530, 710]),
  steerQ: ms([56, 80, 120, 192, 524]), gapQ: ms([268, 420, 630, 1041, 1489]),
};
/** the child tier's one Easy run (P27, 37 minutes, 187 put-backs): an outlier no bot is tuned to; printed, never checked */
export const FT_CHILD_EASY: FirstTimer = {
  ...KEPT_KID, name: 'CHILD', setting: 'easy', letSnap: true, reAim: true, upOnly: 0.16, edgeAim: 71, knowsDouble: true, readHold: 0.5, readDbl: 0.5, readGap: [0, 0.9],
  holdQ: ms([49, 100, 219, 395, 1108]), aimQ: [0, 27, 71, 161, 245], lateShare: 0.25, lateQ: ms([65, 100, 180, 247, 362]),
  standShare: 0.663, standQ: ms([132, 263, 631, 1187, 2371]), dblShare: 0.3, dbl2Q: ms([361, 413, 543, 724, 1251]),
  steerQ: ms([64, 132, 231, 444, 931]), gapQ: ms([50, 83, 297, 717, 1708]),
};

/** (baitPlan) while the patch is dark he walks on toward the drop until his middle is within this of the edge (px), and stands */
const BAIT_EDGE = 40;
/** (baitPlan) nearer the edge than this (px) he steps back while he waits: his stop's slide never takes him off before the glow */
const BAIT_EDGE_MIN = 8;
/** a rolling nut this near in front of him (px, its near side to his), closing: he hops (a full run closes about 405 px/s: 0.15 s) */
const HOP_AT = 60;
/** (ringPlan) a chime stone on a ground up to this far above his (px) is still his goal: his walk takes him up the step to it */
const RING_STEP = 80;
/** (ringPlan) past its sight, this much more (px) between the animal and the stone before he walks up to ring it: a step's walk */
const RING_SEEN_MARGIN = 30;
/** (ringPlan) the animal would see him standing at the stone: its own sight ahead if it faces the stone, behind if not, plus the margin */
const ringSeen = (def: PredatorDef, s: { x: number; facing: number }, stoneX: number) =>
  Math.abs(s.x - stoneX) <= (Math.sign(stoneX - s.x) === Math.sign(s.facing) ? def.sight.ahead : def.sight.behind) + RING_SEEN_MARGIN;
/** a bouncing fruit within twice this ahead (px), dropping in or bouncing: he keeps his thumb down and runs on under it, no stop */
const UNDER_AT = 240;
/** a chased player's stand at an edge leaves this much of the front's stop budget (s): his jump and the step after it still to come */
const CHASE_MARGIN = 0.8;

/** seeded random numbers (mulberry32): the same seed plays the same run. `fork()` is a copy of the stream from where it stands: its draws
 *  are the stream's next draws, and drawing from it consumes nothing of the stream (a judge peeks the draw a decision will make: padRead) */
export type Rng = (() => number) & { fork: () => () => number };
const mulberry = (a: number): number => {
  let t = a;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export function rng(seed: number): Rng {
  let a = seed >>> 0;
  const r = (() => {
    a = (a + 0x6d2b79f5) >>> 0;
    return mulberry(a);
  }) as Rng;
  r.fork = () => {
    let b = a;
    return () => {
      b = (b + 0x6d2b79f5) >>> 0;
      return mulberry(b);
    };
  };
  return r;
}
const between = (r: () => number, [a, b]: [number, number]) => a + (b - a) * r();
/** a normal draw (Box-Muller) */
export const gauss = (r: () => number, [mu, sd]: [number, number]) => mu + sd * Math.sqrt(-2 * Math.log(Math.max(1e-9, r()))) * Math.cos(2 * Math.PI * r());
/** the random streams' salt: KID and ADULT keep theirs (kid, adult); each tier bot has its own */
function salt(who: FirstTimer, kid: number, adult: number): number {
  return who.name === 'KID' ? kid : who.name === 'ADULT' ? adult : kid * 100 + ({ CHILD: 11, MIDDLE: 13, EXPERT: 17 } as const)[who.name];
}
/**
 * a draw from a profile distribution: the inverse of the piecewise-linear curve through its five points (u = 0.10 .. 0.90), the tails
 * carried on at the slope of the last span to u = 0 and 1 (not under `min`); `lo` draws from that quantile up
 */
export function drawQ(r: () => number, q: Q5, min = 0, lo = 0, hi = 1): number {
  const u = lo + (hi - lo) * r();
  const P = [0.1, 0.25, 0.5, 0.75, 0.9];
  const v0 = q[0] - ((q[1] - q[0]) * 0.1) / 0.15, v1 = q[4] + ((q[4] - q[3]) * 0.1) / 0.15;
  const xs = [0, ...P, 1], ys = [v0, ...q, v1];
  let i = 0;
  while (i < xs.length - 2 && u > xs[i + 1]) i++;
  const f = (u - xs[i]) / (xs[i + 1] - xs[i]);
  return Math.max(min, ys[i] + f * (ys[i + 1] - ys[i]));
}
/** the thumb's hold on one flick */
export function flickHold(r: () => number, who: FirstTimer, lo = 0): number {
  // (a tier bot: the testers' own holds, one frame at least, as a press and its release can fall in one 30 fps frame)
  if (who.holdQ) return Math.min(1.5, drawQ(r, who.holdQ, DT, lo));
  if (r() < who.short) return 2 * DT;
  return Math.max(2 * DT, Math.min(0.45, gauss(r, who.hold)));
}

// ───────────────────────────── what he remembers about a spot ─────────────────────────────

/**
 * The jumps he tried at each spot (a spot: within 60 px across and 30 px up of where a jump first took off there), and how they went.
 * A spot where a single jump failed gets a double next time; a landing back at or below where he took off, with no progress, is a
 * fall back (the same spot twice is a loop).
 */
export class SpotMemory {
  private list: Array<{ x: number; y: number; singles: number; doubles: number; fails: number; deaths: number }> = [];
  private find(x: number, y: number) {
    return this.list.find((s) => Math.abs(s.x - x) < 60 && Math.abs(s.y - y) < 30);
  }
  private get(x: number, y: number) {
    let s = this.find(x, y);
    if (!s) this.list.push((s = { x, y, singles: 0, doubles: 0, fails: 0, deaths: 0 }));
    return s;
  }
  /**
   * a double where a single has failed here: fallen back, or died (LV-2 round 2: a death never counted, so at 1-8's 212 px gap mid-chase
   * he tried singles to the end; and his take-off moves from try to try, so a death within 160 px before counts for this spot)
   */
  plan(x: number, y: number): 'single' | 'double' {
    const s = this.find(x, y);
    if (s && s.fails > 0) return 'double';
    return this.list.some((q) => q.deaths > 0 && Math.abs(q.y - y) < 30 && q.x - x >= -40 && q.x - x < 160) ? 'double' : 'single';
  }
  /** a jump from (x, y) ended: `ok` when it got him on */
  result(x: number, y: number, kind: 'single' | 'double', ok: boolean): void {
    const s = this.get(x, y);
    if (kind === 'single') s.singles++;
    else s.doubles++;
    if (!ok) s.fails++;
  }
  /** he lost a life here (a drowning loop counts as falling back too) */
  died(x: number, y: number): number {
    const s = this.get(x, y);
    s.deaths++;
    return s.deaths;
  }
  fails(x: number, y: number): number {
    return this.find(x, y)?.fails ?? 0;
  }
  /** spots he fell back at (or died at) 2 or more times */
  loops(): Array<{ x: number; y: number; n: number; doubles: number; deaths: number }> {
    return this.list.filter((s) => s.fails + s.deaths >= 2).map((s) => ({ x: Math.round(s.x), y: Math.round(s.y), n: s.fails + s.deaths, doubles: s.doubles, deaths: s.deaths }));
  }
}

// ───────────────────────────── how far along the way he is ─────────────────────────────

export interface Pt { x: number; y: number; /** a point along a shimmy rope (route.ts 'rope'): it lies at the ledges' height, in the air over
 *  whatever lies under the rope, so he is followed onto it only while he hangs from it (FIX-22: a kid on a step under 2-2's rope was
 *  followed onto the rope's line and walked off the step toward it) */ rope?: boolean;
  /** a spire door's way through (route.ts 'door'): he goes in at its mouth (DOOR_SKILL) */ door?: boolean }

/**
 * Progress along the route: the route's points every ~24 px, and which one he is nearest (looked for near the last one, so a route
 * that doubles back under itself does not jump ahead). `hi` is the furthest since he last came back to life.
 */
/** how near a pin's point he stands to have reached it (px, Progress.d: the stone's half width less a step) */
const PIN_AT = 50;
/** off the way: further than this from his place along it (Progress.off), he has fallen off it (the fall-back rewind; relocate's pin floor) */
const OFF_WAY = 260;
/** px: off the way for the bots' re-plan on a let-down (FirstTimerRun.offWayUp, downEnd off a tower; ENG-WIND job 8): further than this
 *  from the point he is at along the way. A route that rises through a bud's lift or a step is drawn as a slant over the floor he walks,
 *  so its points ahead are over his head while he is ON the way (the still toy 4-32's bud: 32 px off); a ride or a fall sets him a storey
 *  off it (the shade toy's shelf 168+, the crumble toy's lower floor 182+). Read by the route's points alone, the slant was a let-down:
 *  on every stage with one, the re-plan sent him at the bud early, ENG-WIND job 8 step 4 (109 of 594 rows worse) */
export const OFF_REANCHOR = 120;
/** s: off the way OVER it is read only on the wood a bud's ride set him on, for this long after it filled (downEnd; ENG-WIND job 8 step 4:
 *  read anywhere, a perch up a trunk over the way (4-2's glide climbs) was 'off the way' and he walked off it, 0 -> 4 rescues, middle N 1) */
export const RIDE_REANCHOR_S = 30;
/** px: how far along x a fallen bot's `level` point may be (Progress.relocate); past it, the plain nearest point (ENG-285) */
export const LEVEL_REACH = 600;
/** a bough over the road (FirstTimerRun.followOver): how far on along the way it is looked for (points), how far under his feet the road
 *  lies at least (px: less is a step or a ledge he drops to), and how near under him in x a point of it is (px, half a route step and more) */
const OVER_ROAD = { look: 80, under: 100, across: 24 } as const;
/** px: more than a double's reach under the point he is at along the way: he fell off it (Progress.under, BUILD-26f) */
export const UNDER_REACH = 175;
/** a rewind's reach across from a climbing vine at his feet (Progress.relocate's `climb`): a field's vines stand 80 px apart, one step */
export const CLIMB_ACROSS = 90;
/** a soldiers' line's route points over him (Progress.overLine): rope points lie at the ledges' height under their line (route.ts); a hung
 *  deck stands 20 px under that (4-4: the deck's top 720, the ledges 700). Within this across and up or down, a point is over him */
export const LINE_OVER = { x: 60, y: 40 } as const;
/** he is within a jump of a soldiers' line over him: its rope this far over his feet at most (px; ROPE_RISE 146 from a ledge, 166 from
 *  4-4's hung deck: a plain jump catches it from there, hungRow.test.ts) */
export const LINE_JUMP = 190;
export class Progress {
  cur = 0;
  hi = 0;
  best = 0;
  /** the way back he can be followed no further than (set when he is put past a puzzle room; a respawn or rescue clears it) */
  floor = 0;
  /** points he must stand at before the way on past them counts (a spur's dead-end stone, OUT-AND-BACK, FIX-22): the route goes out
   *  and back over the same ground, so without them the nearest point ahead jumped to the way back before he went out. Indices into
   *  pts, in order; `pin` is the next one not reached */
  pins: number[] = [];
  private pin = 0;
  /** the last pin he stood at: the way back over the same ground lies past it, so he is never followed back before it (the out-and-back
   *  ground's outbound points lie beside its return points, and the nearer one pulled him back out to the stone: a middle bot hopped
   *  stone to pad and back for 20 s, 2-2 Easy seed 12, FIX-22). Kept through a respawn */
  private pinFloor = 0;
  /** a way on set for this frame by the run, over the route's (the run's re-anchor off the way: FirstTimerRun.offWayUp, ENG-WIND job 8) */
  via: Pt | null = null;
  /** he stands under a soldiers' line, within a jump of it (the bot's lineOverhead, set each frame and before a relocate): the line's own
   *  rope points are his way on from where he stands, a hung deck's (4-4, ENG-44B) */
  overLine = false;
  constructor(readonly pts: Pt[]) {}
  /** the furthest point he may be followed to: up to the next pin he has not stood at */
  private cap(i: number): number {
    return this.pin < this.pins.length ? Math.min(i, this.pins[this.pin]) : i;
  }
  private d(i: number, p: Pt) {
    const q = this.pts[i];
    return Math.abs(q.x - p.x) + Math.abs(q.y - p.y) * 0.7;
  }
  /** follow him: true when he got further than he has been since he came back */
  step(p: Pt & { hanging?: boolean }): boolean {
    if (!this.pts.length) return false;
    // (DIRECT-56: hanging under a marked root his place is on it, not on the storey under him; half way round he has not moved)
    const c = p as { clawStill?: number; clawTurn?: number };
    if (c.clawTurn !== undefined) return false;
    if (c.clawStill !== undefined) p = { x: p.x, y: p.y - 124, hanging: true };
    let bi = this.cur, bd = this.d(this.cur, p);
    const lo = Math.max(this.floor, this.pinFloor, this.cur - 25), hi = this.cap(Math.min(this.pts.length - 1, this.cur + 40));
    for (let i = lo; i <= hi; i++) {
      if (this.pts[i].rope && !p.hanging && i !== this.cur) continue;
      const d = this.d(i, p);
      if (d < bd - 1e-6 || (Math.abs(d - bd) < 1e-6 && i > bi)) {
        bd = d;
        bi = i;
      }
    }
    if (bd < 160) this.cur = bi;
    // (a pin is reached when he stands at it: on its stone, within PIN_AT of its middle, whichever route point is nearest)
    if (this.pin < this.pins.length && this.d(this.pins[this.pin], p) < PIN_AT) { this.cur = this.pinFloor = this.pins[this.pin]; this.pin++; }
    const more = this.cur > this.hi;
    if (more) this.hi = this.cur;
    if (this.cur > this.best) this.best = this.cur;
    return more;
  }
  /** put him at point `k` ahead (up to the next pin he has not stood at), never followed back before it (`floor`): he came down on
   *  the way's own ground further on. False when `k` is not ahead or lies past that pin */
  ahead(k: number): boolean {
    if (k <= this.cur || this.cap(k) !== k) return false;
    this.cur = this.floor = k;
    if (k > this.hi) this.hi = k;
    if (k > this.best) this.best = k;
    return true;
  }
  /** how far he stands from the point he is at along the way (0 with no route) */
  off(p: Pt): number {
    return this.pts.length ? this.d(this.cur, p) : 0;
  }
  /** the way on from `from` takes another road (lead-the-line: the high road round a flood's low road): the route's points from the first
   *  one at or past `a` (along `dir` in x) to the last one before `b` are replaced by `road`; every index past them moves on (his place,
   *  the pins, the floors). False: the route does not reach that stretch ahead of him */
  reroute(from: number, a: number, b: number, dir: 1 | -1, road: Pt[]): boolean {
    const P = this.pts;
    let i0 = -1;
    for (let i = from; i < P.length; i++) if ((P[i].x - a) * dir >= 0) { i0 = i; break; }
    if (i0 < 0) return false;
    let i1 = P.length;
    for (let i = i0; i < P.length; i++) if ((P[i].x - b) * dir > 0) { i1 = i; break; }
    const d = road.length - (i1 - i0);
    const mv = (i: number) => (i >= i1 ? i + d : i >= i0 ? i0 : i);
    const gone = this.pins.slice(0, this.pin).filter((q) => q >= i0 && q < i1).length;
    P.splice(i0, i1 - i0, ...road);
    this.cur = mv(this.cur);
    this.hi = mv(this.hi);
    this.best = mv(this.best);
    this.floor = mv(this.floor);
    this.pinFloor = mv(this.pinFloor);
    this.pins = this.pins.filter((q) => q < i0 || q >= i1).map(mv);
    this.pin -= gone;
    return true;
  }
  /** he stands more than a double's reach under the point he is at, and the way has a point about his height near him to go back to:
   *  he fell off the leg he was on, and the way on starts back at his height (the climb that leads up). BUILD-26f, 2-6 adult N 26 and 33:
   *  he fell from the leg at y 3741 to the floor at y 4118; his hops along the floor kept `off` under 260 in the air, so the fall-back
   *  rewind never fired, cur stayed on the leg 379 px over his head and he jumped to and fro under it, never to the vine at x 1587 */
  under(p: Pt): boolean {
    if (!this.pts.length || p.y - this.pts[this.cur].y <= UNDER_REACH) return false;
    return this.pts.some((q, i) => i !== this.cur && this.cap(i) === i && i >= this.pinFloor && !q.rope && Math.abs(q.y - p.y) <= 80 && Math.abs(q.x - p.x) <= LEVEL_REACH);
  }
  /** after a respawn or a rescue: find him anywhere along the way */
  relocate(p: Pt, level = false, band = Infinity, climb?: { x: number; topY: number }): void {
    let bi = 0, bd = Infinity;
    // (`climb`: a climbing vine that rises from his feet (climbUpVine). After a fall, the points he can reach from where he stands come
    //  first: the way on his own floor (about his height) and up that vine (within CLIMB_ACROSS of it, to its top); only with none of
    //  those, the points under him. Ranked by distance alone, a leg 320 px UNDER the floor he stood on (y weighs 0.7) beat the way along
    //  that floor 325 px off: a pod's knock off 1-4's vine field left him standing over a leg he could not drop to, each rewind a 'fall',
    //  to a rescue (child N 8 and 14, BUILD-26k))
    // (under a soldiers' line, within a jump of it (overLine): the line's points straight over him are his place, LINE_OVER. A hung deck
    //  over the white has no point of its own; with rope points never his place, a respawn on 4-4's deck under L11 put him at the works'
    //  ledge 8,800 px back, and he went back along the line and off its start into the gust gap, five lives: ENG-44B, expert Normal 8)
    const over = (i: number) => this.overLine && !!this.pts[i].rope && Math.abs(this.pts[i].x - p.x) <= LINE_OVER.x && Math.abs(this.pts[i].y - p.y) <= LINE_OVER.y;
    if (this.overLine && this.pts.some((_, i) => this.cap(i) === i && i >= this.pinFloor && over(i))) {
      let oi = -1, od = Infinity;
      for (let i = 0; i < this.pts.length; i++) if (this.cap(i) === i && i >= this.pinFloor && over(i) && this.d(i, p) < od) { od = this.d(i, p); oi = i; }
      this.cur = oi;
      this.hi = oi;
      this.floor = 0;
      return;
    }
    const ok = (i: number) => this.cap(i) === i && i >= this.pinFloor && !this.pts[i].rope
      && (!level || (this.pts[i].y >= p.y - 80 && this.pts[i].y <= p.y + band && Math.abs(this.pts[i].x - p.x) <= LEVEL_REACH));
    // (`band`: a rewind by `under` takes only the points about his own height: with the plain 'his height or below' it took a point
    //  500 px under him (2-6 adult N 3 at x 1023, y 1076 -> 1024,1577), and the far-off rewinds from there were three falls and a rescue)
    const reach = (i: number) => { const q = this.pts[i]; return this.cap(i) === i && i >= this.pinFloor && !q.rope && Math.abs(q.x - p.x) <= LEVEL_REACH
      && (Math.abs(q.y - p.y) <= 80 || (!!climb && Math.abs(q.x - climb.x) <= CLIMB_ACROSS && q.y >= climb.topY - 40 && q.y < p.y)); };
    let pick = ok;
    if (level && this.pts.some((_, i) => reach(i))) pick = reach;
    else if (level && !this.pts.some((_, i) => ok(i))) level = false;
    for (let i = 0; i < this.pts.length; i++) {
      if (!pick(i)) continue;
      const d = this.d(i, p);
      if (d < bd) {
        bd = d;
        bi = i;
      }
    }
    // (set down BEHIND the last pin he stood at: a respawn at a flag before the spur's out-and-back ground. The floor keeps him from
    //  being followed back out over that ground (kept through a respawn); with no point at or past it within the off-way reach
    //  (OFF_WAY, the fall-back rewind's own test) it kept him off the way for good, and every rewind from there counted as a fall from
    //  one top: 2-2 middle Normal 7 (R-165.465 C6), a life lost past the stone pin at x 9,242 and the flag 1,895 px behind it, 8 'fell
    //  back down' and a rescue. The pins past the point nearest him are his to stand at again; the floor drops to the last one before it)
    if (this.pin > 0 && bd > OFF_WAY) {
      let near = 0, nd = Infinity;
      for (let i = 0; i < this.pts.length; i++) {
        if (this.pts[i].rope) continue;
        const d = this.d(i, p);
        if (d < nd) { nd = d; near = i; }
      }
      if (near < this.pinFloor) {
        while (this.pin > 0 && this.pins[this.pin - 1] > near) this.pin--;
        this.pinFloor = this.pin > 0 ? this.pins[this.pin - 1] : 0;
        return this.relocate(p, level, band, climb);
      }
    }
    this.cur = bi;
    this.hi = bi;
    this.floor = 0;
  }
  /** which way in x the way runs on from point `q` (one of its points): the sign of the first point past it more than `by` px across from
   *  it; 0 where it runs straight up or down to its end, or `q` is not on it */
  runsFrom(q: Pt, by = 16): -1 | 0 | 1 {
    const i = this.pts.indexOf(q);
    if (i < 0) return 0;
    for (let k = i + 1; k < this.pts.length; k++) {
      const dx = this.pts[k].x - q.x;
      if (Math.abs(dx) > by) return dx > 0 ? 1 : -1;
    }
    return 0;
  }
  /** the point he heads for: the first one ahead that is more than `far` px from him */
  target(p: Pt & { hanging?: boolean }, far = 90): Pt | null {
    if (this.via) return this.via;
    if (!this.pts.length) return null;
    for (let i = this.cur; i < this.pts.length; i++) {
      const q = this.pts[i];
      // (never past a pin he has not stood at: he goes to it first)
      if (this.pin < this.pins.length && i >= this.pins[this.pin]) return this.pts[this.pins[this.pin]];
      // (a rope's line is in the air: off it, he heads for where it starts, its ledge's end, until he stands there; from a step under it
      // the line's far points pulled him off the step away from the ledge: FIX-22, 2-2's dip)
      // (under a soldiers' line, overLine: its points over him are the way on, up to it, never back along it to its start: ENG-44B)
      if (q.rope && !p.hanging && !this.overLine) {
        let k = i;
        while (k > 0 && this.pts[k - 1].rope) k--;
        const at = this.pts[k];
        if (Math.abs(at.y - p.y) > 20 || Math.abs(at.x - p.x) > 60) return at;
      }
      if (Math.hypot(q.x - p.x, q.y - p.y) > far) return q;
    }
    return this.pts[this.pts.length - 1];
  }
  get share(): number {
    return this.pts.length ? this.best / (this.pts.length - 1) : 0;
  }
}

// ───────────────────────────── Dot, as the phone shows her ─────────────────────────────

export interface Shown {
  key: string;
  text: string;
  kind: string;
  source: string;
  topic?: TopicId;
  move?: MoveId;
  /** s of play it went up and came down (null: still up at the end) */
  t0: number;
  t1: number | null;
  why?: string;
  /** of the frames it was up, how many had what it is about out of reach (more than 400 px away), and how many had it near */
  far: number;
  near: number;
  /** its move had already been done in this run when it went up */
  doneBefore?: boolean;
}

/** Dot's guide for one run: the game's queue, fed what the engine, the lessons and the struggle watch send */
class DotShadow {
  /** (Worlds 1-4 have Dot toned down, as the app has her: dotGuide.ts CALM, components/dot/DotGuide.tsx) */
  readonly queue: GuideQueue;
  readonly moves = new MoveWatch();
  readonly struggle = new StruggleWatch();
  clock = 0;
  readonly shown: Shown[] = [];
  private open = new Map<number, Shown>();
  private prevLives = -1;
  private alive = { x: 0, y: 0, foe: false, falling: false };
  private restart = true;
  private prevJR = 0;
  /** Dot's setting as the game applies it (DotSay.allows, the phone's default: Tips on Normal, Help on Easy), when the run asks for it */
  private sayer: DotSay | null = null;
  constructor(readonly stageId: string, setting = false) {
    const w = Number(stageId.split('-')[0]);
    this.queue = new GuideQueue(w >= 1 && w <= 4 && !/-D$/.test(stageId));
    if (setting) this.sayer = new DotSay(this.queue, dotHelp(), seenSkills(), movesDone());
  }
  private say(l: GuideLine | null | undefined) {
    if (!l) return;
    if (this.sayer) this.sayer.say(l, this.clock);
    else this.queue.push(l, this.clock);
  }
  engine(text: string, seconds: number, passed: boolean | undefined, o?: { teach?: true; lock?: true; warn?: true; thing?: string }) {
    if (passed) {
      const l = engineGuideLine(text, this.stageId, { dot: true });
      if (l) this.queue.clear((q) => q.key === l.key, this.clock);
      return;
    }
    if (!text) {
      this.queue.clear((l) => l.source === 'engine' && l.kind === 'danger', this.clock);
      return;
    }
    // (the locked exit's line as the phone takes it: a must, whatever its words, DotGuide.tsx engineLine; R-165.241)
    // (a stage's warning, a must on every setting: engine.ts GuideOpts `warn`, as the phone takes it)
    // (the thing a line names, engine.ts GuideOpts `thing`: that thing's teach, said once per save on Tips, as the phone takes it, ENG-CHIME)
    this.say(engineGuideLine(text, this.stageId, { dot: true, ms: seconds * 1000, teach: !!o?.teach, lock: !!o?.lock, warn: !!o?.warn, thing: o?.thing }));
  }
  lesson(id: LessonId, holding: boolean) {
    this.say(lessonDotLine(id, 'screen', holding, Number(this.stageId.split('-')[0])));
  }
  private help(h: StruggleHelp | null, topic?: TopicId) {
    if (h) this.say({ key: h.key, text: h.text, kind: 'struggle', who: 'Dot', topic, source: 'struggle' });
  }
  /** one frame: `t` s of play, `far` says whether a topic's thing is out of reach now */
  tick(v: GuideView, t: number, far: (topic: TopicId | undefined) => boolean | null) {
    if (!v.hurt) this.clock += DT * 1000;
    this.moves.step(v);
    // (the struggle watch, as DotGuide.tsx perceive does it: two deaths at one spot, no progress for 15 s with a thumb down)
    if (this.prevLives < 0) this.prevLives = v.lives;
    if (this.restart) {
      this.struggle.restart(v.px, v.py);
      this.restart = false;
    }
    if (!v.boss) {
      if (v.hp > 0 && v.py < v.levelH - 10) {
        let foe = false;
        for (const en of v.enemies) if (!en.defeated && Math.abs(en.x - v.px) < 150 && Math.abs(en.y - v.py) < 160) foe = true;
        this.alive = { x: v.px, y: v.py, foe: foe || v.hurt, falling: !v.grounded && v.vy > 400 };
      }
      if (v.lives < this.prevLives) {
        const fell = this.alive.y > v.levelH - 140 || (this.alive.falling && !this.alive.foe);
        const h = this.struggle.death(this.alive.x, this.alive.y, fell ? 'fall' : this.alive.foe ? 'foe' : 'other');
        this.help(h, h?.cause === 'fall' ? 'gap' : h?.cause === 'foe' ? 'foe' : undefined);
        this.restart = true;
      }
      const jr = this.moves.count('jump') + this.moves.count('run') + this.moves.count('grab');
      if (jr !== this.prevJR) {
        this.prevJR = jr;
        this.struggle.otherMove();
      }
      this.help(this.struggle.step(DT * 1000, v.px, v.py, v.flags, v.swinging));
    }
    this.prevLives = v.lives;
    const danger = !v.flight && (inDanger(v) || v.boss || v.chase);
    this.queue.tick(this.clock, { danger, hold: t < 1, moveCount: (m) => this.moves.count(m), swinging: v.swinging, gone: (l) => !!l.topic && GONE_TOPICS.has(l.topic) && !findTarget(l.topic, v), px: v.px });
    for (const ev of this.queue.drain()) {
      const l = ev.show.line;
      if (ev.type === 'start') {
        const s: Shown = { key: l.key, text: l.text, kind: l.kind, source: l.source, topic: l.topic, move: l.move, t0: t, t1: null, far: 0, near: 0, doneBefore: !!l.move && this.moves.count(l.move) > 0 };
        this.shown.push(s);
        this.open.set(ev.show.n, s);
      } else {
        const s = this.open.get(ev.show.n);
        if (s) {
          s.t1 = t;
          s.why = ev.why;
          this.open.delete(ev.show.n);
        }
        if (l.next && (ev.why === 'done' || ev.why === 'read')) this.say(l.next);
      }
    }
    for (const s of this.open.values()) {
      const f = far(s.topic);
      if (f === true) s.far++;
      else if (f === false) s.near++;
    }
  }
  /** lines on screen now, and since when */
  up(): Shown[] {
    return [...this.open.values()];
  }
}

// ───────────────────────────── what the run reports ─────────────────────────────

export interface Harm {
  kind: 'hit' | 'life';
  t: number;
  x: number;
  y: number;
  cause: string;
  /** what hurt him was on the screen when it did (null: no one thing to see, a fall) */
  onScreen: boolean | null;
  /** he was heading for a bush, or down in one, when it hit */
  hiding?: boolean;
  /** the watching eagle: how far the nearest bush at his level was (px), and which of its passes this was */
  bush?: number | null;
  pass?: number;
}
export interface StuckSpot {
  x: number;
  y: number;
  t: number;
  /** s with no progress */
  dur: number;
  what: string;
  /** the face in front of him (px), or the dip he is in (px deep), when there is one */
  step: number | null;
  dip: number | null;
  /** at a puzzle or a piece the stage teaches (a knot, a still spot): stopped there, not a failure */
  puzzle: boolean;
  rescued: boolean;
}
export interface FirstHarm {
  cause: string;
  t: number;
  x: number;
  kind: 'hit' | 'life';
  /** Dot's first line on screen that teaches it, if any came before the end of the run */
  tip: { t: number; text: string } | null;
  /** the tip was up (for a reaction's worth) before the harm */
  ok: boolean;
}
export interface DotReport {
  heard: number;
  lines: Array<{ t: number; dur: number | null; text: string; kind: string; source: string }>;
  repeats: Array<{ text: string; n: number; at: number[] }>;
  /** a line started under 10 s after the one before it started */
  quick: Array<{ t: number; gap: number; text: string; after: string }>;
  /** up 20 s or more */
  long: Array<{ t: number; dur: number; text: string; outOfReach: boolean | null }>;
  /** a tip that teaches a move he had already done in this run */
  reteach: Array<{ t: number; text: string }>;
  /** lines of more than 10 words */
  wordy: Array<{ t: number; text: string; words: number }>;
}
/**
 * The rules the bot checks, by their names in reference/STAGE-RULES.md (section 2's rows and section 6's lessons), with the thresholds
 * used. A finding names the rule it breaks.
 */
/**
 * The bot's skills a toy test switches off to prove the bot needs them (level.md rule 21: the plant goes RED with the skill off). `ride`:
 * he boards a drifting log (or a lily pad) only when a hop from where he stands, flown as the engine flies it, comes down on it where it
 * will be (hopLandsOn), and on a log he rides it until such a hop takes him to the next log, or the bank is near (riverRide.test.ts: with
 * it off, he hops at a river's edge whatever the logs are doing). Always on outside a test.
 */
/** the log a racing hop wants on each side of where it lands (px): the flights' careful middle player (2-7.md FLOWN) */
const RACE_MARGIN = 50;
/** the roof-rail hunter skill (railPlan): a hunter this near (px along the way) is the one he answers; his creep presses only under this
 *  speed (px/s), one frame's push (~87 px/s) over it stays under the leaves' creep speed (hush.ts HUSH.leaves.creepV 120) */
const RAIL_NEAR = 900;
const RAIL_CREEP_PRESS = 30;
/** the pebble (pebblePlan): a sleeping head this far ahead is one he throws past; a pebble this far from him he fetches; he throws from
 *  this far short of the head (outside its light at the floor: rail.ts inLight, ~116 px); he goes on while it is this far ahead of him;
 *  one try each this many s */
const RAIL_PEBBLE_AHEAD = 700;
const RAIL_PEBBLE_FETCH = 600;
const RAIL_THROW = 150;
const RAIL_PEBBLE_GAP = 170;
const RAIL_PEBBLE_AGAIN = 12;
/** the glow-bead's follow (beadFollow): a run at a ledge no standing hop reaches starts this far back from his ground's lip (px) */
const BEAD_RUNUP = 140;
// (and from a ledge narrower than that, its whole width); going back to that spot he lets go this far short of it (px: his slide)
const BEAD_BRAKE = 34;
/** a throw at a ledge is aimed to land the bead at least this far inside its ends (px), where one can be */
const BEAD_IN = 30;
/** a throw into a cradle across a gap counts when it drops through the mouth this near its middle (px; the game takes 30: CRADLE.mouth) */
const CRADLE_IN = 26;
/** hiding from a hunt (railPlan): he stops this far inside a cover's edge (px), so his late lift-off still ends inside it */
const RAIL_COVER_IN = 40;
/** waiting out a sleeping head (railPlan, ENG-RAIL): he holds still on the leaves while his creep, carried on, would come within a sleeping
 *  head's hearing of it (HUSH.leaves.creep x hearOf) and this much more (px) in the next RAIL_WAIT_LOOK s, the head drifting its loop
 *  as it does (its facing, turning at the loop's ends), he at any creep pace from RAIL_CREEP_PACE (px/s: his taps' measured pace is
 *  41-50); at most RAIL_WAIT_PERIODS of its loop's drift (a head parked on his way could hold him for ever) */
const RAIL_WAIT_MARGIN = 20;
const RAIL_WAIT_LOOK = 0.6;
const RAIL_CREEP_PACE = [25, 65] as const;
const RAIL_WAIT_PERIODS = 2;
/** ...and his creep's pace (px/s) when he judges going on in past a loop's near end before its head comes (the measured 41-50, rounded down) */
const RAIL_ADVANCE_PACE = 40;
/** a led little one (SKILLS.lead): he waits when it is this share of its leash behind him, and goes on when it is within this share again */
const LEAD_WAIT = 0.55;
const LEAD_GO = 0.3;
/** a lane roller's ball (SKILLS.jumpRoll) is jumped when its near edge is this many seconds of its speed from his body, and the jump held */
const ROLL_JUMP_AT = 0.22;
const ROLL_JUMP_HOLD = 0.25;
/** ...and a ball from behind, this many seconds off, stops him first (it passes under a jump straight up at its own speed) */
const ROLL_STOP_AT = 0.9;
/**
 * (ENG-39B) `deliver`, a thing carried to a want (puzzleKit.ts trader.keep; 3-9's pup carried down to its mum, direct/lay.ts Beat.gives):
 * in such a room (never put past it, as a bead room) with the want not yet given its thing: lying on his own ground (within a step of his
 * feet) he walks to it and picks it up (a tap); holding it (hands full: no jump is ever pressed) he walks to the want (its trader, where its
 * body is) and gives it (a tap within the trade reach). Off his ground (a shelf), the way on brings him to it. Counted (FTRun.gives).
 * With it off he is put past the room and the want is never given (helpBots.ts --off deliver: the planted run).
 */
/**
 * (ENG-39B) `lead`, a little one he leads home at its pace (lead.ts; 3-9's blind salamander, direct/lay.ts Beat.leads): read off what a
 * person sees. While one he has met is not home: it follows him and has fallen more than LEAD_WAIT of its leash behind, he stops and waits
 * until it is within LEAD_GO of it; it dozes (the "z"), he waits; it has turned back or waits where a set-back left it (the "?"), he walks
 * back to it. Counted (FTRun.leads: home and met). With it off he walks on at his own pace (helpBots.ts --off lead: it turns back, is
 * never home, and the run fails).
 */
/**
 * (ENG-39B) `jumpRoll`, a lane roller's ball (predators/core.ts PredatorDef.lane; 3-9's pangolin mum): standing on the ground he walks,
 * a ball of the cast rolling on that ground toward him (in its act, not its free run: sparedPass) is jumped. He watches the ball, as a
 * person does: when its near edge is ROLL_JUMP_AT seconds from his body (its speed and his own toward it) he jumps, a single held at least
 * ROLL_JUMP_HOLD s: head-on the way he is going; a ball from behind stops him (ROLL_STOP_AT) and he jumps straight up; it rolls under him. Any stage by its data. With it off he walks on into the ball
 * (helpBots.ts --off jumpRoll: the planted run, hit).
 */
export const SKILLS = { railHunter: true, trunkCatch: true, ride: true, upstream: true, bankUp: true, handed: true, dropOnLog: true, vineFromLog: true, vineOverTail: true, bonkAfterSnap: true, rideWheel: true, boardWatch: true, waitOutSleeper: true, railReact: true, stepOff: true, bonkBrake: true, letItSnap: true, race: true, rideOnly: false, fromTakeoff: true, boardLog: true, boardHop: true, floatSure: true, reAim: true, runUp: true, ringToCall: true, baitAndClimb: true, waitForLight: true, bead: true, want: true, jumpRoll: true, lead: true, deliver: true, friends: true, leafStepOff: true, diveStand: true, ropeAlong: true };
/**
 * (ENG-BOTLEAF) `leafStepOff`, a known leaf over a plain step down: walked off a ledge (no jump of his own in flight), with the floor a
 * fall lands him on carrying his way on (fallsOntoWay: the route's next points lie on its top), he lets himself fall onto it, as a player
 * walks off a step; the leaf is not wanted there (inside a lift it still is). With it off, overDeep's hold fires the frame he leaves the
 * lip: the leaf's press comes inside the engine's coyote time and is a full jump UP, he glides out past the route's line down the wall,
 * steers back for it, the leaf carries him back to the wall and he grabs the ledge he left (4-5's two walk-off steps, 380 and 400 px:
 * every tier but the kid rescued at both, REL-45 12-19). A gap crossing keeps the leaf: the floor under it (a pit's) is not on his route.
 * (ENG-BOTLEAF) `diveStand`, the dive pass's wait for her wake (diveStep): while it is not blowing long enough to carry him, he waits AT
 * the lip (DIVE_SKILL.edge), not up to DIVE_SKILL.stop back. With it off he stands where he stopped, and a blow is spent on his walk.
 * (ENG-BOTLEAF2) `ropeAlong`, on a rope the way along it is the route's own x: 'the way on is below, close across' (keep the way he was
 * going) is not read while he hangs, where the rope's points lie under his hands. With it off a stale way sends him back along the line.
 */
/**
 * (ENG-39C) `friends`, the friends' chimney (friends.ts; pieces/friendsPiece.ts; direct/lay.ts Beat.friends): read off what a person
 * sees, the friends coming. Grounded in a chimney he has reached the foot of, with the next piece over him (a step's top, the root, the
 * lit ledge: inside a double jump's rise and 300 px along) not landed yet, he stands until it lands (friendsWait); then he climbs it as
 * any ground. FTRun.friends counts the pieces landed, the pieces he used and his longest stand. With it off he never waits.
 */
/**
 * (ENG-39A) `want`, the want kit (wants/types.ts; wantPlay.ts; direct/lay.ts Beat.wants): read off what a person sees, a creature that
 * wants something and what its tell shows. Near a want not yet calmed:
 *   hangNear (the bat): he walks under its hook, jumps for it and hangs there, still, until it is calmed; then lets go;
 *   endured (the cub): with no drop since his last sit, he goes down to the floor under it and waits there inside its reach; the
 *     moment its tell starts (its crouch, the '!') he steps back out of its reach and waits out its drop; then he climbs back up to
 *     its seat beside it and sits, still, until the round is counted, again until it is calmed.
 * Moves counted (FTRun.wants). With it off he walks on as if it were not there (wantBots.ts: the planted run, every run fails).
 */
/**
 * (ENG-38A) `bead`, the glow-bead (puzzleKit.ts ITEM.bead; direct/lay.ts Beat.beads): in a bead room with a light-only ledge still dark
 * ahead of him, the way on hangs on the bead's light. He fetches it (a tap beside it, facing it) when it lies on his own ground; holding
 * it (his hands full: no jumping) he walks to the nearest spot on his ground from which the game's own flight (flyAll from throwStart,
 * the kit's flight world) lands it on that dark ledge, and tosses it (the flick: up) or throws it (the double tap: forward) from there;
 * with no such spot, to the nearest spot that lands it on other ground ahead (a ledge or a shelf over him: throw it up, follow it up);
 * with no dark ledge ahead, or nowhere to send it, he sets it down and goes on with his hands free. While it flies or rolls home he
 * stands; a miss that rolled home is fetched again. Moves counted (FTRun.beads). With it off he walks the room as if the bead were not
 * there (beadBots.ts: the bead hall's planted run).
 */
/**
 * (ENG-26e) `trunkCatch`, a thumb gone to the climb: a jump that catches a trunk straight off the ground (no frame in the air, so no landing
 * ends it) is over the frame he holds the trunk, its hold and its second press with it; the climb is his. With it off the jump runs on
 * and a double's second press flicks him off the trunk (2-6's draft tower: every tier, the expert too, off the turn's vine onto the catch
 * bough under it, to a rescue; trunkCatch.test.ts). Always on outside a test.
 */
/**
 * (ENG-26, reference/design/2-6.md NEW 2) `rideWheel`, ride a water wheel (wheel.ts) as a person does: on the jetty he walks up to its lip,
 * stands, and boards with a hop toward the wheel (a tap hop off the jetty boards at every moment of the wheel: wheelFlights.data.ts); in a
 * bucket he holds still while it carries him (a missed step-off rides round again), settling in its middle on the way up (the window
 * was flown from there); he steps off when the bucket is inside the street's FLOWN window (wheelFlights.data.ts: the tap hop's window for
 * a street at the sweep's edge, the held jump's for a street above the top; a street in over the top takes him off itself), after his
 * tier's reaction to the window opening (stopReact, plus a late press as often as his tier's lateShare), and only while it is still open.
 * The hops are single (no second press): a double off the jetty or off the top is no step-off. With it off he treats the buckets as
 * ledges, scrambling bucket to bucket and into the pond (wheelRide.test.ts).
 * `boardWatch` (LAND-26c, R-165.478): stopped nearer the jetty's lip than the board was flown (wheelFlights.ts BOARD_BACK), he hops in
 * only when his own hop (hopBoards: every lag and hold it can have) comes down inside a bucket, up to a bucket period; with it off he hops
 * at once, and from 17 px short of the lip the hop can carry past the bucket's end (wheelBoard.test.ts). Always on outside a test.
 * `stepOff` (LAND-26d, R-165.478): the step-off window was flown from the bucket's middle; in it he goes only when his own hop from where
 * he stands (stepOffLands: every lag and hold, the bucket's carry kept) comes down on the street, else he waits in the window, or rides on
 * and settles (behind the middle, he walks up to it); with it off he goes at the window from wherever he stands, and from a bucket's
 * trailing end the hop falls short (2-6 adult Easy 12 and 13: wheelStepOff.test.ts). Always on outside a test.
 */
/**
 * (ENG-24, reference/design/2-4.md NEW 2) `dropOnLog`, drop on a log: on a liana hung over a log river, he lets go at the swing's forward
 * end only when that let-go comes down on a log (or past the water on the far bank), flown as the engine flies it (timedLaunch and the air
 * tick with the engine's turn), the logs where they will be on their clock; otherwise he rides the swing round and waits for the logs, as
 * a person watching both clocks does ("not yet... NOW"). `vineFromLog`, a vine from a log: riding a drifting log under a liana hung over
 * the river ahead (not the one he just left), he jumps for it the moment a jump off the moving log (its carry his, RIDE.keep) catches it
 * where it will be on the vines' clock (hopCatches), after his thumb's lag. Both fly the press as the phone's touch layer holds it (at
 * least MIN_TOUCH_JUMP_HOLD_MS from the take-off, inputEngine.ts), never FakeInput's bare one-frame press. Always on outside a test.
 * `vineOverTail` (ENG-24g, level.md rule 21): the liana he looks for from a log is any hung over the river's WATER, its TAIL too (river.ts
 * riverEnd: a liana past where the logs go under, World 1's swing over open water, riverLay.ts tailLianaFaults; logCatches says a jump off
 * a log catches it), and on a tailed river he takes off only from the log's part short of the painted end (past it the log is under, no
 * floor: engine.ts drift loop); a tail liana he let go of short is tried again (never 'the one he just left': no let-go from it lands on
 * a log). With it off he looks only over the logs' window (x0..x1, the old reach) and rides into the tail every time (lianaRide.test.ts
 * 'A VINE OVER THE TAIL'). Always on outside a test.
 *
 * (ENG-25b, 2-5.md NEW 2) `bonkAfterSnap`, BONK-AFTER-THE-SNAP: an animal of the cast that a kick chases off (its kit's beatenBy.kick ends
 * 'chasedOff') and that keeps a stage clock (Enemy.kitBeat: World 2's snapper rows on their stones' bar, awake or the lesson's sleeper),
 * on his ground ahead. Only a clock keeper: World 1's snake is also chased off by a kick and sleeps, and its bots must not move. Asleep:
 * he walks up and kicks it. Awake: he stands just off its bite (its act's reach, his half-body and a margin), still, watching the count
 * (the stage clock, as a person counts the stones' notches and its jaw), and right after four (the bar's 'on' ends) goes, after his own
 * hesitation: a tap hop steered onto its back (the bonk: a stomp stuns it, castPlay.ts), the bounce steered back to land on his own side,
 * then a kick while it is dazed. Nothing here names a stage, a kind or an x: all of it is the kit's data and the stage's clock. With it
 * off, he passes it as any animal (hops it or walks on), and it is never cleared (snapperBonk.test.ts).
 */
/**
 * (BUILD-21, 2-1.md NEW 4) `upstream`, against the flow: on a log carrying him back the way he came (a river flowing back at him), every
 * log runs at the river's one speed, so the gap to the next never closes while he waits: waiting at the front end only carries him back.
 * He hops from the log's front end as soon as the next log (or the far bank) is in reach of a hop, flown as the engine flies it, and never
 * walks off a log's end to press late (a ground edge's late press: off a log the water is 14 px under him, river.ts LOG_DROP - LOG_HEIGHT/2,
 * so there is no fall to press in; riverRide.test.ts, measured 11-15: the child on Easy walked off and drowned 4 times). `handed`, handed to
 * the bank: on a log carrying him on toward the bank ahead, he stands and rides it in (engine.ts drift loop: carried under a bank he steps
 * up onto it), never a hop at the water off its front end. (FIX-GATES 11-15) `bankUp`, up the far bank: on a log running back at him, the far
 * bank's face (a step of LOG_DROP up) in a hop's reach, he hops up onto it now; it reads as floor ahead, so no gap rule ran there (2-1
 * child Easy seeds 20, 23). Always on outside a test.
 */

export const RULES = {
  opening: { name: 'Opening seconds', ref: 'STAGE-RULES §2', rule: 'Nothing can hurt in the first ~3-5 s of plain walking; the first tip comes before the first hazard it teaches.', secs: 5 },
  plainWalk: { name: 'Plain walk', ref: 'STAGE-RULES §2', rule: 'No step, lip or dip that stops a plain walk dead; every dip has a one-jump way out; a jump into a face carries over its lip.', stuckSecs: 8, loops: 2 },
  eagle: { name: "1-7's eagle", ref: 'STAGE-RULES §6', rule: 'The first swoop must be a harmless warning; swoops come from on screen or with a clear tell; hiding works the way a thumb naturally does it.' },
  dot: { name: 'Dot pacing', ref: 'STAGE-RULES §6', rule: 'A gap of ~10-12 s between her lines (a warning just before a danger and a locked-exit explanation aside); no repeating a tip once done; no re-teaching moves already used; under 10 words.', gap: 10, words: 10, long: 20 },
  wayOn: { name: 'Way on', ref: 'first-timer bot', rule: 'A first-timer going the way the stage leads is never stopped 8 s with no progress (outside a puzzle).', stuckSecs: 8 },
  outcome: { name: 'First-timer outcome', ref: 'first-timer bot', rule: 'A first-timer reaches the shrine without losing lives over and over.', hitsPerMin: 2, livesPerMin: 0.6 },
  survival: { name: 'Hotspots (survival per jump)', ref: 'STAGE-RULES §2; Gemini Part 2 §8; GEMINI-LEDGER F3', rule: 'Every jump edge is crossed without a fall or a hit by 85% of tries on Easy, 70% on Normal (Worlds 1-5).' },
  window: { name: 'Minimum input window', ref: 'Gemini Part 2 §8; GEMINI-LEDGER F5', rule: 'No jump needs its press within less than 300 ms on Easy (9 frames), 167 ms on Normal (5 frames).' },
  stress: { name: 'Peak stress per burst', ref: 'Gemini Part 2 §8; GEMINI-LEDGER F5', rule: 'The risk of the jumps in one burst before a rest adds up to 2.5 at most on Easy, 5.5 on Normal.' },
  backtrack: { name: 'Backtracking ratio', ref: 'Gemini Part 2 §8; GEMINI-LEDGER F5', rule: 'The path is 1.0-1.25 times the straight line from start to shrine on Easy, 1.15-1.6 on Normal.' },
} as const;
export type RuleId = keyof typeof RULES;

export interface Flag {
  /** higher is worse */
  sev: number;
  kind: 'opening' | 'before-tip' | 'eagle' | 'stuck' | 'loop' | 'harm-rate' | 'unfinished' | 'dot-long' | 'dot-repeat' | 'dot-quick' | 'dot-reteach' | 'dot-words'
    | 'gate-survival' | 'gate-window' | 'gate-stress' | 'gate-backtrack';
  /** the rule it breaks (RULES) */
  rule: RuleId;
  x: number | null;
  t: number | null;
  what: string;
}
export interface FTRun {
  who: FirstTimer['name'];
  setting: FirstTimer['setting'];
  seed: number;
  end: 'shrine' | 'sealed door' | 'time' | 'stranded';
  /** s of play */
  time: number;
  x: number;
  /** how far along the route he got (0-1) */
  progress: number;
  goal: { got: number; need: number } | null;
  /** holding the way on from the first frame, no jumps: the first hit and life lost in 5 s */
  holdOn: { hit: Harm | null; life: Harm | null };
  /** a tangle kind's catches this run (hush.ts; absent: none) */
  catches?: number;
  /** where the game dropped a direction he was holding (FirstTimerRun.heldLost; absent: nowhere, or not played on the game's own input) */
  heldLost?: Array<{ t: number; x: number; dir: -1 | 1; frames: number }>;
  /** waiting out a sleeping roof-rail head (railPlan, ENG-RAIL): his seconds held still so, in all and the longest one (absent: none) */
  railHeld?: { total: number; longest: number };
  /** hits and lives lost in the bot's own first 5 s */
  opening: Harm[];
  harms: Harm[];
  /** Easy's soft falls on land (no life lost: engine.ts softFall) */
  softFalls?: number;
  /** the dark (gen2/dark.ts; any stage with a lit dark): the rims he went over, and each one whose landing was not lit DARK_AHEAD s
   *  before he went ('every gap lit 1 s ahead', litAhead's names; empty: GREEN), and each stop he waited out GLOW_GIVEUP s unlit (the rim
   *  and when he gave up; a give-up lasts the visit, so a rim waited out on two visits is named twice); `climbed`: rims he passed on a
   *  climb (a trunk grab past the end: RimCrossing.climbed, its own kind; `crossed` counts the ones he went over) */
  dark?: { crossed: number; climbed: number; unlit: string[]; gaveUp: string[]; edgeTurns: string[]; loop: number };
  /** the spur stones he stood on (a spur pond's dead-end stone, RiverZone.spur: OUT-AND-BACK, FIX-22) */
  spurs?: number;
  /** times a log carried him under a bank and he stepped up onto it, never in the air between (engine.ts drift loop; SKILLS.handed) */
  handed?: number;
  /** let-gos of a liana that came down on a drifting log (SKILLS.dropOnLog), and lianas caught by a jump off one (SKILLS.vineFromLog) */
  ontoLog?: number;
  fromLog?: number;
  perMin: { hits: number; lives: number };
  gameOvers: number;
  firstHarm: FirstHarm[];
  stuck: StuckSpot[];
  loops: Array<{ x: number; y: number; n: number; doubles: number; deaths: number; what: string; step: number | null; dip: number | null; puzzle: boolean }>;
  /** times a face stopped his walk dead, and how many of those a first plain jump did not get over */
  stops: { n: number; firstJumpFailed: number; heights: number[] };
  puzzles: Array<{ id: string; x: number; t: number }>;
  /** the glow-bead's moves (SKILLS.bead): fetched (refetched after a miss rolled home), set down, tossed up, thrown forward; absent: none */
  beads?: { fetch: number; refetch: number; set: number; toss: number; throw: number; /** put in a cradle (ENG-38B) */ cradle: number };
  /** the things carried to a want (SKILLS.deliver): the wants he met, and how many were given theirs by the run's end; absent: none */
  gives?: { met: number; done: number };
  /** the led little ones (SKILLS.lead): how many he met, and how many were home at the run's end; absent: none */
  leads?: { met: number; home: number };
  /** the want kit's moves (SKILLS.want): hangs on a hook, sits beside a cub, drops stepped out of, wants calmed; absent: none */
  wants?: { hangs: number; sits: number; dodges: number; calmed: number };
  /** the friends' chimney (SKILLS.friends): pieces landed, pieces he used (stood on a step or the lit ledge, hung on the root), and his
   *  longest stand at a piece not yet come (s); absent: none */
  friends?: { landed: number; used: number; longest: number; /** which pieces he used, 'chimney:piece' */ which?: string[]; /** the frame each was first used: the engine's contact */ on?: Array<{ piece: string; t: number; how: 'grounded' | 'landed' | 'hanging' }> };
  /** each toss and throw of the bead: where he stood (his middle, his feet), which, and the way he faced; absent: none */
  beadThrows?: Array<{ x: number; y: number; kind: ThrowKind; facing: -1 | 1 }>;
  rescues: number;
  /** (ENG-SNAP) snapper bonks: the hops he took as a bonk (snapperPlan), and the stomps he came down on without meaning to and took as
   *  his bonk (adoptBonk: a hop off the last snap stone onto it, the landing's re-check) */
  bonkHops?: number;
  adopted?: number;
  /** where each rescue picked him up and where each soft fall set him back (x): a gate that limits a move reads these inside a node */
  rescueXs: number[];
  /** why each rescue fired, in rescueXs' order: the stuck note's own words, or the loop that ended it (ENG-43A-BOTS) */
  rescueWhat: string[];
  softFallXs: number[];
  dot: DotReport;
  flags: Flag[];
  /** every jump he tried (left out of the report: the gates are worked out from them) */
  tries: Try[];
  /** the steering thumb's turns, and the s of no steer they cost (reversal lag, GEMINI-LEDGER G7) */
  turns: { n: number; lag: number };
  /** path length over the straight line from spawn to shrine: the main route's, and the bot's own walk (when he got there) */
  backtrack: { route: number | null; bot: number | null };
  /** no route could be traced, so he headed straight for the shrine (his findings there say more about the bot than the stage) */
  noRoute: boolean;
  frames: number;
  /** a tier bot's double jumps: each second press, ms after the first (R-165.59) */
  secondPressMs?: number[];
  /** the furthest right he got (px) */
  maxX?: number;
  /** times he turned back from a sealed shrine for an animal he passed (a purge, Dot having said why) */
  turnBacks?: number;
  /** a stage whose data names a cast (castPlay.ts): its animals, how each one he cleared went (the kit's way: punch, kick, stomp,
   *  trap), those left, and its drop traps, how many he sprung (castTally) */
  cast?: CastTally;
  /** the furthest on he got along the stage's travel (px: x in a run, y in a climb or a way down, stageModes.ts): which pieces he entered */
  far?: number;
  /** where he was every 0.5 s of play (px): the seconds he spent in each piece */
  xTrace?: number[];
  ms: number;
}

// ───────────────────────────── reading Dot's lines ─────────────────────────────

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, '').replace(/\s+/g, ' ').trim();

/** Dot's lines, judged: repeats, lines too close together, lines up 20 s or more */
export function dotReport(shown: Shown[], end: number): DotReport {
  const lines = shown.map((s) => ({ t: +s.t0.toFixed(1), dur: s.t1 === null ? null : +(s.t1 - s.t0).toFixed(1), text: s.text, kind: s.kind, source: s.source }));
  const by = new Map<string, { text: string; at: number[] }>();
  for (const s of shown) {
    const k = norm(s.text);
    const e = by.get(k) ?? { text: s.text, at: [] };
    e.at.push(+s.t0.toFixed(1));
    by.set(k, e);
  }
  const repeats = [...by.values()].filter((e) => e.at.length > 1).map((e) => ({ text: e.text, n: e.at.length, at: e.at }));
  // (a warning just before a danger and a locked-exit explanation may come at once: STAGE-RULES §6)
  const exempt = (s: Shown) => s.kind === 'danger' || s.kind === 'must';
  const quick: DotReport['quick'] = [];
  for (let i = 1; i < shown.length; i++) {
    const gap = shown[i].t0 - shown[i - 1].t0;
    if (gap < RULES.dot.gap && !exempt(shown[i])) quick.push({ t: +shown[i].t0.toFixed(1), gap: +gap.toFixed(1), text: shown[i].text, after: shown[i - 1].text });
  }
  const long: DotReport['long'] = [];
  for (const s of shown) {
    const dur = (s.t1 ?? end) - s.t0;
    if (dur < RULES.dot.long) continue;
    const seen = s.far + s.near;
    long.push({ t: +s.t0.toFixed(1), dur: +dur.toFixed(1), text: s.text, outOfReach: seen ? s.far > s.near : null });
  }
  const reteach = shown.filter((s) => s.doneBefore && s.kind === 'teach').map((s) => ({ t: +s.t0.toFixed(1), text: s.text }));
  const words = (t: string) => (t.trim().match(/\S+/g) ?? []).length;
  const seenW = new Set<string>();
  const wordy: DotReport['wordy'] = [];
  for (const s of shown) {
    const n = words(s.text);
    if (n > RULES.dot.words && !seenW.has(s.text)) {
      seenW.add(s.text);
      wordy.push({ t: +s.t0.toFixed(1), text: s.text, words: n });
    }
  }
  return { heard: shown.length, lines, repeats, quick, long, reteach, wordy };
}

/** the words that teach how to deal with a cause of harm */
export function teaches(cause: string, s: Pick<Shown, 'text' | 'topic' | 'source' | 'key' | 'kind'>): boolean {
  // (the goal and the story are not teaching: "the river king's crown" says nothing about jumping the river)
  if (s.kind === 'goal' || s.kind === 'story') return false;
  const t = s.text.toLowerCase();
  if (cause === 'water' || cause === 'pit') return s.topic === 'gap' || s.topic === 'water' || s.topic === 'ledge' || s.topic === 'moving' || /\b(jump|flick up|leap|gap|water|river|edge|hop|log|raft|over)\b/.test(t);
  if (cause === 'watcher') return /\b(hide|bush|fern|waterfall)\b/.test(t);
  if (cause === 'thorn') return /\b(thorn|vines?|freeze|eye)\b/.test(t);
  if (cause.startsWith('foe:')) {
    const type = cause.slice(4).toLowerCase();
    return s.topic === 'foe' || /lesson:foe/.test(s.key) || (type.length > 2 && t.includes(type.replace(/_/g, ' ')));
  }
  if (cause === 'rock' || cause.startsWith('hazard')) return /\b(rock|rocks|stone|falling|thorn|spike|spores?|careful|watch out|look up)\b/.test(t);
  return false;
}

/** for each kind of harm, the first time it happened against the first time Dot taught it (on screen a reaction's worth before) */
export function firstHarms(harms: Harm[], shown: Shown[], react: number): FirstHarm[] {
  const out: FirstHarm[] = [];
  const done = new Set<string>();
  for (const h of harms) {
    // (a life lost to a hit is judged by its first hit)
    if (done.has(h.cause)) continue;
    done.add(h.cause);
    const tip = shown.find((s) => teaches(h.cause, s));
    out.push({ cause: h.cause, t: +h.t.toFixed(1), x: Math.round(h.x), kind: h.kind, tip: tip ? { t: +tip.t0.toFixed(1), text: tip.text } : null, ok: !!tip && tip.t0 + react <= h.t });
  }
  return out;
}

// ───────────────────────────── the run ─────────────────────────────

type Eng = Record<string, any>;
const proto = GameEngine.prototype as unknown as Eng;
const PHONE = { w: 844, h: 390 };
/** FT_TRACE=1: every jump and how it went, on stderr */
const TRACE = typeof process !== 'undefined' && !!process.env.FT_TRACE;
/** FT_FRAMES=a,b: every frame between a and b s of play, on stderr */
/** the share of a liana's swing out in front at which he decides to let go (his thumb's lag on top): the forward end (intend, on a liana) */
export const LET_GO_AT = 0.75;
/** the highest a hold on a liana goes (physics.ts SWING.minLen: px under the anchor) */
const SWING_TOP = SWING.minLen;
const side1 = (d: -1 | 1): Pad => (d > 0 ? { right: true } : { left: true });
/**
 * One frame of a hop off the ground (frame i = 1 is the press's), the jump held `hold` s (then the engine's cut, PHYS.cutV): the press frame
 * steered on the ground (physics.ts takeOffStep), the rest with the engine's air tick (airStep). (hopCatches, hopLandsOn: one flight)
 */
function hopFrame(b: { x: number; y: number; vx: number; vy: number }, i: number, dir: -1 | 1, hold: number, free = 0, carry = 0): void {
  const held = i * DT < hold;
  if (!held && b.vy < -PHYS.cutV) b.vy = -PHYS.cutV;
  if (i === 1) takeOffStep(b, DT, i <= free ? 0 : dir, held, carry);
  else airStep(b, DT, i <= free ? 0 : dir, held);
}
/**
 * Does a hop off (x, y) toward `dir` (at `vx0`, a run by default), the jump held `hold` s, meet liana `v` where the engine catches
 * (physics.ts canGrabSwing)? (x, y) and `vx0` are where the frame BEFORE the press leaves him; `t0` is the vines' clock on the press's frame
 * (hopAim). The engine's catch reads his place after a frame against the NEXT frame's clock (engine.ts update: the clock steps, the catch
 * looks, then he moves), so his place after frame i meets the vine at t0 + i * DT. Flown frame by frame (hopFrame) until he is 200 px
 * under the take-off. (FirstTimerRun.lianaWait, vineFromLog; pitClimb.test.ts; lianaRide.test.ts pins it against the engine)
 */
export function hopCatches(v: Parameters<typeof canGrabSwing>[2], x: number, y: number, dir: -1 | 1, hold: number, t0: number, vx0 = dir * PHYS.maxRun, free = 0, carry = 0): boolean {
  return hopCatchAt(v, x, y, dir, hold, t0, vx0, free, carry) > 0;
}
/** hopCatches' hop: the frame after the press's on which the engine has him on the liana (1: the one after it), or -1; the first `free`
 *  frames (the press's is 1) flown with no steer (the thumb still travelling or slipped: FirstTimerRun.steerFrom, SKILLS.runUp) */
export function hopCatchAt(v: Parameters<typeof canGrabSwing>[2], x: number, y: number, dir: -1 | 1, hold: number, t0: number, vx0 = dir * PHYS.maxRun, free = 0, carry = 0): number {
  const b = { x, y, vx: vx0 - carry, vy: -PHYS.jumpV };
  for (let i = 1; i < 60; i++) {
    hopFrame(b, i, dir, hold, free, carry);
    if (canGrabSwing(b.x, b.y, v, t0 + i * DT)) return i;
    if (b.y > y + 200) return -1;
  }
  return -1;
}
/**
 * Does a hop from (x, y) at game time t0, held `hold` s, come down on the float `q` where it will be (`at(t)`: a drifting log on its
 * river's clock), `margin` px in from either end, inside its river's window (a log hidden under a bank is no floor: engine.ts onFloor)?
 * Flown frame by frame as the engine flies it (airStep), as hopCatches flies a hop to a liana (ENG-W2b: the old "a log is near" read a log
 * within 90 px of the edge as boardable ~90% of its cycle, and the middle bot drowned 5 times in one deep river on Normal).
 */
export function hopLandsOn(q: Platform, at: (t: number) => number, x: number, y: number, dir: -1 | 1, hold: number, t0: number, vx0: number, margin = 24, carry = 0): boolean {
  const b = { x, y, vx: vx0 - carry, vy: -PHYS.jumpV };
  for (let i = 1; i < 60; i++) {
    const prev = b.y;
    hopFrame(b, i, dir, hold, 0, carry);
    if (b.vy >= 0 && prev <= q.y && b.y >= q.y) {
      if (q.drift && (b.x < q.drift.x0 || b.x > q.drift.x1)) return false;
      const lx = at(t0 + i * DT);
      return b.x >= lx + margin && b.x <= lx + q.width - margin;
    }
    if (b.y > y + 200) return false;
  }
  return false;
}
/** the platforms as a bead's flight meets them: the target ledge solid (its own light will make it), and every other light-only ledge
 *  near enough to the flight to be lit by it too (ENG-38B: a toss up a shaft came down on the ledge over the one aimed at, lit as it
 *  passed): all the room's ledges solid, so a throw counted as landing on the target lands there whatever its light finds on the way */
function beadSolid(plats: readonly Platform[], room: { ledges: Array<{ plat: Platform }> }, target: number): Platform[] {
  const ids = new Set(room.ledges.map((l) => l.plat.id));
  return plats.map((q) => (q.id === target || ids.has(q.id) ? { ...q, broken: false } : q));
}
/**
 * hopLandsOn with a SECOND PRESS (ENG-38B: a shaft's next ledge over a single jump): the first press held `hold` s, the second `d2` s
 * after it (the engine's secondJumpV at `v2`), held `hold2` s from there; steered `dir` throughout. Lands `margin` px or more inside `q`.
 */
export function hopDblLandsOn(q: Platform, x: number, y: number, dir: -1 | 1, hold: number, d2: number, hold2: number, vx0: number, v2: number, margin = 24, steerFor = Infinity): boolean {
  const b = { x, y, vx: vx0, vy: -PHYS.jumpV };
  let until = hold;
  for (let i = 1; i < 75; i++) {
    const age = (i - 1) * DT;
    const prev = b.y;
    if (i > 1 && age >= d2 - 1e-6 && age < d2 + DT - 1e-6) { b.vy = secondJumpV(b.vy, v2); until = age + hold2; }
    const held = age < until;
    if (!held && b.vy < -PHYS.cutV) b.vy = -PHYS.cutV;
    // (steered `dir` for its first `steerFor` s, then the thumb lifted: a short way across, straight up a shaft)
    const st: -1 | 0 | 1 = age < steerFor ? dir : 0;
    if (i === 1) takeOffStep(b, DT, st, held);
    else airStep(b, DT, st, held);
    if (b.vy >= 0 && prev <= q.y && b.y >= q.y) return b.x >= q.x + margin && b.x <= q.x + q.width - margin;
    if (b.y > y + 200) return false;
  }
  return false;
}
/**
 * SKILLS.rideWheel's board (LAND-26c, R-165.478): a hop pressed from (x, y) toward `dir`, held `hold` s and steered `dir` through the
 * flight, comes down IN a bucket of wheel `w` (each bucket's floor where it is on the wheel's clock, bucketAt: frame i at t0 + i * DT),
 * his middle `margin` px or more inside its ends. False when it comes down on a bucket's end (he slides off it, as 2-6 child Normal v2 did
 * at the top wheel from 17 px short of the jetty's lip) or into no bucket. wheelFlights' board (a tap hop boards at every moment) was
 * flown from 30 px back of the lip: from nearer, at some moments the hop carries past the bucket coming up.
 */
export function hopBoards(w: Wheel, x: number, y: number, dir: -1 | 1, hold: number, t0: number, vx0 = 0, margin = 24): boolean {
  const b = { x, y, vx: vx0, vy: -PHYS.jumpV };
  const seats = (k: number) => Array.from({ length: w.N }, (_, j) => bucketAt(w, j, t0 + k * DT));
  for (let i = 1; i < 60; i++) {
    const py = b.y;
    hopFrame(b, i, dir, hold);
    const now = seats(i);
    // (the engine's catch, engine.ts onFloor: falling, his feet last frame no more than 14 px under the floor's top and on or under it now,
    // his middle within about a quarter of his width (and the ledge forgiveness) of its ends)
    if (b.vy >= 0) for (let j = 0; j < w.N; j++) {
      const q = now[j];
      if (py <= q.y + 14 && b.y >= q.y && b.x > q.x - 20 && b.x < q.x + w.W + 20) return b.x >= q.x + margin && b.x <= q.x + w.W - margin;
    }
    if (b.y > y + 200) return false;
  }
  return false;
}
/**
 * A hop as the bot will press it (level.md rule 28, the hop judged is the hop flown; the lead's ruling 11-21, ENG-27n): its kind, the
 * first press's hold, the second press (`d2` s after the first, a tier bot's dbl2Q; -1: at `dblAt`, falling past it) and its hold
 * (`hold2`), and the beat with no steer (`upOnly`). Drawn once per wait (FirstTimerRun.drawHop, by the testers' habit), judged by
 * hopFlies from where he stands, and flown unchanged by startJump.
 */
export type DrawnHop = { kind: 'single' | 'double'; hold: number; d2: number; dblAt: number; hold2: number; upOnly: number; thumb?: DrawnThumb };
/**
 * The thumb's fumbles for a gate's hop (ENG-27o; ENG-27n's root for 2-7 home middle Normal 2 x 14674's lost double: the steer back came
 * the thumb's travel late, which the judge did not fly), pre-drawn on the judge's own stream (rHop) with the hop, one entry per frame
 * from the press (index 0: the press frame): `drift`, the px the thumb drifts held the same way; `slip`, a slip's frames with no steer
 * (-1: none); `release`, the late lift-off's frames at a let-go (clamped to releaseMax). hopFlies flies them; thumbify, on the gate hop's
 * frames, uses them in place of its own draws (still made, so the main stream is as ever).
 */
/** what else a judged flight may come down on first (hopFlies): the platforms near, where each is at a game time, his width, Easy, the help */
/** (`h`, `mantle`, `stepHelp`: his height, forgive.mantle and the engine's step help, for a block's lip hoist: hopFlight) */
export type FlightOthers = { list: Platform[]; at: (q: Platform) => (t: number) => number; w: number; easy: boolean; assist: number; land: number; glide?: boolean; h?: number; mantle?: number; stepHelp?: boolean; /** he has been told of the leaf and keeps Jump held as he falls (LEAF_HOLD): the judge flies that hold too */ leaf?: boolean };
/**
 * Once told of the leaf (a tip or lesson naming it), he keeps Jump held whenever he is falling faster than `vy` (px/s) at least `age` s
 * after a press: the leaf opens and carries him (the bot's pad, intend; ENG-42A P8: the flight judge, hopFlight, flies the same hold, so a
 * gap only the leaf crosses is one he sets off for, where it had judged no hop lands and he walked off into 4-2's moss hollows)
 */
export const LEAF_HOLD = { vy: 150, age: 0.4 } as const;
/* (and once it is open he KEEPS it held to the ground, as a player does: the open leaf brakes his fall to GLIDE.fallSpeed, under `vy`, and
 *  the rule alone let go, folded it, and opened it again, frame after frame: 4-85's kid fluttered down short into the moss, ENG-42A P8) */
/** a far side at most this far under his ledge (px) is read for a double by a bot that knows the leaf (jumpFor) */
const LEAF_LOW = 200;
/** riding moss (mossRide): faster than this (px/s) along the route's way is a ride, never a fall back */
const MOSS_RIDE_MOVING = 60;
/** a crumble keeps the pad pause (padPause) only when it still has this long (s) past the beat before it gives */
const CRUMBLE_BEAT = 0.4;
/** a vine he holds (followVine): a route point within `across` px of its x is on it; one at most `below` px under his feet is not behind
 *  him; the next `look` points are searched; a point within `topBand` px of its top's height is the way on from its top */
const VINE_FOLLOW = { across: 40, below: 40, look: 200, topBand: 80 } as const;
/** backing out of a soft pit (backOutStep): the way on at least `deep` px over him, a climb in the stretch he is shut in on his floor
 *  (backStretch: to its drop or to a wall over a double's rise, either way) whose top is a ledge's (within `ledge` px of its end), reached
 *  within `at` px; given up after `give` s. (`reach` was a flat 500 px: 4-9's walled ring zones keep their vine 741-1,451 px from where a
 *  miss sets him down, so he hopped at the pillar ahead until rescued, ENG-BOTS1 job 1) */
const BACK_OUT = { deep: 200, ledge: 40, at: 8, give: 12 } as const;
/** a drop under him this deep or more (px) is one a bot that knows the leaf keeps Jump held over (overDeep) */
const LEAF_DEEP = 180;
/** a rock across a slope is jumped when he is this many seconds from it at his speed (the window that clears it on both settings, 4-41: 0.15-0.35 s Normal, 0.2-0.35 Easy; aimed at its far end, so a thumb a frame or two late still clears it: child Easy seed 12 pressed at 0.22 and was late) */
const MOSS_ROCK_JUMP = [0.26, 0.32] as const;
/** … and Jump held that long (s): a full jump's rise */
const MOSS_ROCK_HOLD = 0.3;
/** a walk-off's floor carries his way on when a route point within this far of him (px, along x) lies on its top (fallsOntoWay) */
const LEAF_STEP = 400;
/** riding a lift, a rise faster than this (px/s) is still rising: he keeps off a ledge still over him (liftHold) */
const LIFT_STEADY = 30;
/**
 * THE DIVE PASS's skills (ENG-46A; 4-6, pieces/divePiece.ts): he reads her line as the mist parts along it, as a player sees it. `look`:
 * how far ahead (px) a told or diving line stops his walk (he waits it out); `scan`: how far along his floor (px) he looks for a stand out
 * of her reach (or under a rock lip in it); `reach`: how far (px) from his floor's end a wake's column may stand for him to wait there for
 * it; `stop`: within this (px) of his floor's end he stops for it (short of a running jump's take-off), and `edge`: he goes to the lip till
 * his floor's end is this near (px) as it blows; `spare`: the wake must still blow his climb's time and this (s) for him
 * to go; `over`: a line crossing his column at most this far over him (px) is one the wake would carry him into; `fold`: once he lets go,
 * he keeps off the leaf this long (s) inside the lift, or until he stands; `seek`: in the air with the leaf, a blowing wake's column this near
 * (px, at his height) is one he steers into; `topNear`: within this (px) of a wake's top, a spent rise hands his steer back to his route;
 * `jumpIn`: for this long (s) after he jumps into a blowing wake from its lip or its foot, he steers for its column until it holds him
 */
export const DIVE_SKILL = { look: 70, scan: 420, reach: 300, edge: 90, stop: 260, spare: 0.5, over: 520, fold: 1.6, seek: 220, topNear: 120, jumpIn: 1.2 } as const;
/** the dive piece as the bot reads it (pieces/divePiece.ts DivePiece) */
interface DiveSight { rows: readonly DiveRow[]; phase(i: number): { phase: DivePhase; u: number; since: number }; lifts(x: number, y: number): boolean; wakeMiddle(i: number, y: number): number }
export type DrawnThumb = { drift: number[]; slip: number[]; release: number[] };
/** the thumb at a judgment (FirstTimerRun.thumbify's state): the steer it holds, its drift, the late lift-off armed and left, and when
 *  the travel and a slip end (s from the judgment), with the habit (thumbSpeed, a tier bot's one lift-off per let-go) */
export type ThumbAt = { last: -1 | 0 | 1; driftPx: number; armed: boolean; releaseLeft: number; travel: number; slip: number; speed: number; once: boolean };
/**
 * Does the drawn hop `h`, pressed from (x, y) at game time t0 (at `vx0`), come down on float `q` (`at(t)`: where it is), `margin` px in
 * from either end, inside its river's window? hopLandsOn's flight, flown as FirstTimerRun's jump steer flies it: no steer for the first
 * `upOnly` s; the second press on its frame (the engine's secondJumpV at `v2`, engine.ts), held `hold2` s from there (counted from its
 * own frame, a frame longer than the first press's count, as the engine flies it); and, falling over the small float he comes down on, the
 * thumb's let-go short of its middle and steer back past it (overSmall, read for `q` only).
 */
export function hopFlies(q: Platform, at: (t: number) => number, x: number, y: number, dir: -1 | 1, h: DrawnHop, t0: number, vx0: number, margin = 24, v2: number = PHYS.doubleV, thumb?: ThumbAt, others?: FlightOthers, carry = 0): boolean {
  return hopFlight(q, at, x, y, dir, h, t0, vx0, margin, v2, thumb, others, carry) !== null;
}
/** hopFlies' flight, read for its AIRTIME (ENG-27w, E's order as the lead ruled it): the s from the take-off to his landing on `q` with
 *  `margin`, or null where hopFlies says false (short, past it, or something else catches him first) */
export function hopFlight(q: Platform, at: (t: number) => number, x: number, y: number, dir: -1 | 1, h: DrawnHop, t0: number, vx0: number, margin = 24, v2: number = PHYS.doubleV, thumb?: ThumbAt, others?: FlightOthers, carry = 0): number | null {
  // (`vx0` is his speed as he leaves, the floor's `carry` in it; the take-off steers his own and then adds the carry, as the engine does)
  const b = { x, y, vx: vx0 - carry, vy: -PHYS.jumpV };
  let until = h.hold;
  let pressed2 = false;
  // (the thumb's own state, flown frame by frame as thumbify plays it: a copy, so each float judged starts from the same thumb)
  const th = thumb && h.thumb ? { ...thumb } : null;
  // (the Leaf Glide, as the engine flies it (engine.ts update: glideStep after gravity, glideBrake before the move): a fresh leaf at the
  //  take-off; falling past GLIDE.minFall for GLIDE.onset with Jump held, his fall is braked to GLIDE.fallSpeed)
  let fallT = 0, leaf: number = GLIDE.maxTime, leafOpen = false;
  for (let i = 1; i < 75; i++) {
    const age = (i - 1) * DT;
    const prev = b.y;
    // (the steer the bot reads before frame i: off for upOnly; over the small float, overSmall's let-go (1) and steer back (2))
    let steer: -1 | 0 | 1 = age < h.upOnly ? 0 : dir;
    const lx0 = at(t0 + age);
    if (steer !== 0 && b.vy >= -60 && q.width < 220 && b.x >= lx0 && b.x <= lx0 + q.width && q.y >= b.y - 2 && q.y <= b.y + 140) {
      const past = dir * (b.x - (lx0 + q.width / 2));
      if (past > q.width * 0.15) steer = dir === 1 ? -1 : 1;
      else if (past > -q.width * 0.25) steer = 0;
    }
    let press = i === 1;
    if (h.kind === 'double' && !pressed2 && i > 1 && (h.d2 >= 0 ? age >= h.d2 - 1e-6 : age > h.hold + DT && b.vy > h.dblAt)) {
      pressed2 = true;
      press = true;
      b.vy = secondJumpV(b.vy, v2);
      until = age + h.hold2;
    }
    // (ENG-27o: what the engine gets is the steer after the thumb's fumbles, thumbify's order: the drift held the same way, the travel
    //  when turning, a slip, the late lift-off at a let-go (not on a press frame))
    if (th && h.thumb) {
      const k = i - 1, w = h.thumb;
      if (steer !== 0 && steer === th.last) th.driftPx = Math.min(30, th.driftPx + w.drift[k]);
      if (steer !== 0 && th.last !== 0 && steer !== th.last) {
        th.travel = age + (2 * 16 + th.driftPx) / th.speed;
        th.driftPx = 0;
      }
      if (steer !== 0 && w.slip[k] >= 0) th.slip = age + w.slip[k] * DT;
      if (steer === 0 && th.last !== 0 && !press && !(th.once && th.armed)) {
        th.releaseLeft = w.release[k];
        th.armed = true;
      }
      if (steer !== 0) {
        th.releaseLeft = 0;
        th.armed = false;
      }
      if (age < th.travel || age < th.slip) {
        th.last = steer;
        steer = 0;
      } else if (steer === 0 && th.releaseLeft > 0) {
        th.releaseLeft--;
        steer = th.last;
      } else th.last = steer;
    }
    // (each press is held on every frame whose pad carries jump, the press frame included (engine.ts, the cut reads this frame's
    //  jumpHeld; the bot's jump pad: age < hold): ENG-27o, 2-7 home middle Easy 5: a one-frame tap judged cut on its press frame flew
    //  20 px higher in the engine and came down past the log's end (x 15540, o/diag-easy5-q11-27o.txt); a 0.185 s hold cut a frame early
    //  (x 13811, q49). The second press was already counted this way, ENG-27n)
    const held = age < until;
    if (!held && b.vy < -PHYS.cutV) b.vy = -PHYS.cutV;
    if (i === 1) takeOffStep(b, DT, steer, held, carry);
    else airStep(b, DT, steer, held);
    // (his thumb back on the glass for the leaf as he falls, LEAF_HOLD: the bot's own rule, intend)
    const leafHeld: boolean = held || (!!others?.leaf && ((b.vy > LEAF_HOLD.vy && age > LEAF_HOLD.age) || leafOpen));
    // (ENG-27v: the judge flew no leaf. 2-7 home middle Normal 2 x 8256 (ENG-27q's double off log #68): held after the second press, the
    //  engine braked his fall to 125 px/s two frames and he came down on bank #66, 6 px past its end; the judge, no leaf, came down 30 px
    //  past it, on log #69 (v/hf-n2-8256.txt, frame by frame). airStep has moved him already: the brake's change to vy moves y back)
    if (others?.glide) {
      if (b.vy <= -GLIDE.refillUp) leaf = GLIDE.maxTime;
      fallT = b.vy > GLIDE.minFall ? fallT + DT : 0;
      leafOpen = leafHeld && fallT >= GLIDE.onset - 1e-9 && leaf > 0;
      if (leafOpen) {
        leaf = Math.max(0, leaf - DT);
        const vy = glideBrake(b.vy, GLIDE.fallSpeed, DT);
        b.y += (vy - b.vy) * DT;
        b.vy = vy;
      }
    }
    // (ENG-PLANT-CI red 4: and a block's lip hoist, the engine's walls (engine.ts, before the floors): a solid WALL_H or taller beside him
    //  (blockBeside; his body, 19 px each side of his centre, into it), his feet at most forgive.mantle under its top, not rising faster than
    //  120 px/s, met at its face from outside (his x before the move 2 px clear of it) or, with the step help, his body at most LIP_IN into
    //  the face on its near half, and room on its top there (lipHasRoom): hoisted onto it. 2-7 home middle Easy 2 t 121.97 (bank #76, hoisted
    //  to x 6094) and Normal 2 t 156.80 (bank #87, to x 3216), each falling past the face of the bank he hopped from, the body 1.5 / 4.3 px
    //  into it (data/ci/red4-hoist.txt): the old forgiveness ("taken either way he moves") had stood in for this catch)
    if (others?.mantle !== undefined && others.h !== undefined && b.vy >= -120) {
      for (const o of others.list) {
        if (o === q || o.broken || o.type !== 'solid' || o.height < WALL_H) continue;
        if (!blockBeside(b.y, others.h, o) || b.x + 19 <= o.x || b.x - 19 >= o.x + o.width) continue;
        const px = b.x - b.vx * DT;
        const fromL = px + 19 <= o.x + 2, fromR = px - 19 >= o.x + o.width - 2;
        const lipL = !!others.stepHelp && !fromL && !fromR && b.x + 19 - o.x <= LIP_IN && b.x < o.x + o.width / 2;
        const lipR = !!others.stepHelp && !fromL && !fromR && o.x + o.width - (b.x - 19) <= LIP_IN && b.x >= o.x + o.width / 2;
        if ((fromL || fromR || lipL || lipR) && b.y <= o.y + others.mantle && lipHasRoom(others.list, o, fromL || lipL ? -1 : 1, others.h)) return null;
      }
    }
    // (ENG-27o: anything else he comes down on first catches him there, by the engine's own catch (engine.ts onFloor: the side a centre
    //  may hang past it, a log's wider on Easy, and the drop it catches from): 2-7 home middle Easy 5 x 13811 judged through the bank he
    //  hopped from onto the log under its lip (came down on the bank, o/diag-easy5-q49-27o.txt); Easy 5 x 12053 and Easy 2 x 13569 judged
    //  over a log above the one judged (came down on #53, #47; o/diag-easy5-q55-27o.txt, o/diag-easy2-q52-27o.txt))
    if (others && b.vy >= 0) {
      for (const o of others.list) {
        if (o === q || o.broken) continue;
        const drift = o.type === 'drift';
        if (drift && o.drift && (b.x < o.drift.x0 || b.x > o.drift.x1)) continue;
        const ox = others.at(o)(t0 + i * DT);
        const side = drift ? DRIFT_CATCH.side + (others.easy ? DRIFT_CATCH.easySide : 0) : 0.26 + ASSIST.landSide * others.assist;
        const drop = drift ? DRIFT_CATCH.drop : 14 + ASSIST.catchDrop * others.assist;
        // (and the ledge-landing forgiveness, a foot short by up to landPx (a log's too on Easy), by the engine's own three conditions
        //  (engine.ts onFloor): never a drifting log on Normal; his feet at least 2 px above its top before the frame (prev; the engine's
        //  playerPrevFeet, p.y - p.vy * dt, is the same y); and the jump carrying him toward it at 30 px/s or more (b.vx after the move).
        //  ENG-PLANT-CI red 4, 2-7 home middle Easy 5 (hopJudged): "taken either way he moves" caught him on bank #14 with his feet 0.3 px above its
        //  top before the frame (720.7 vs 721), centre 23.8 px past its end; the engine does not, and he lands on #18 (data/ci/red4-flight.txt))
        const sx = others.w * side;
        if (!(b.x + sx > ox && b.x - sx < ox + o.width)) {
          if ((drift && !others.easy) || !(prev < o.y - 2)) continue;
          const missL = ox - (b.x + sx);
          const missR = b.x - sx - (ox + o.width);
          if (Math.max(missL, missR) > others.land || (missL > 0 ? b.vx : -b.vx) < 30) continue;
        }
        if (prev <= o.y + drop && b.y >= o.y) return null;
      }
    }
    if (b.vy >= 0 && prev <= q.y && b.y >= q.y) {
      if (q.drift && (b.x < q.drift.x0 || b.x > q.drift.x1)) return null;
      const lx = at(t0 + i * DT);
      return b.x >= lx + margin && b.x <= lx + q.width - margin ? i * DT : null;
    }
    if (b.y > y + 200) return null;
  }
  return null;
}
/** where a float's left edge is at game time t: a drifting log on its river's clock (river.ts logClock), anything else where it stands */
const floatAt = (rivers: readonly RiverZone[] | undefined, q: Platform) => (t: number): number => (q.drift ? driftX(q.drift, logClock(rivers, q.drift, t)) : q.x);
/**
 * s from now (read after a frame) to the game-time of the frame a press decided on now with thumb lag `lag` reaches the engine (ENG-285,
 * R-165.294): decide() presses at once when the lag is at most half a frame, else when the bot's clock first reaches now + lag; either way
 * the press rides the NEXT frame's pad, and that frame's update steps the game's clock (and the lianas', engine.ts update) before he reads
 * it. The drop aim read the press `lag` on, one frame early (and the logs with it).
 */
/** TEST: when on, every decided press the bot makes: the game time it aimed it at (pressIn, what the drop aim reads) and the game time
 *  of the frame it reached the engine on (tools/inspect/lianaRide.test.ts, ENG-285) */
/** TEST (level.md rule 28, the hop judged is the hop flown, ENG-27m): when on, every hop a gate judged with hopLandsOn and the press
 *  that followed it: the gate (`site`), the float or bank it judged he comes down on (`q`), the frame, x, hold and thumb lag it judged
 *  from, the hop flown (the press's frame, x, hold and kind) and where he came down (a platform id, or 'lost'). Records only: no draw,
 *  no decision reads it (tools/inspect/hopJudged.test.ts) */
/**
 * The aim of a wait at a drawn-hop gate (edgeStand, edgeWait, race, upstream; rule 28): the hop he will press, drawn by the testers'
 * habit (drawHop) when the wait begins (a target comes in reach: the lead's ruling, ENG-27s, R-165.59: a player picks his hop when he
 * sees the log) and HELD until he presses or the target leaves reach (end(), or a frame the gate is not reached, or he turns). No redraw
 * inside a wait (D's 0.5 s beat had no source, D116), except SKILLS.reAim's at the upstream gate (the child only, FirstTimer.reAim): an aim refused for his stopReact on a
 * log ends its wait (the gap to the next log never changes on a river). The decision reads the aim only (gateLands); its thumb noise is flown, never read.
 */
export class WaitAim {
  private hop: DrawnHop | null = null;
  private dir = 0;
  private last = -1;
  /** draws made (the toy reads it) */
  draws = 0;
  /** when the held aim was drawn (SKILLS.reAim reads its age) */
  since = -1;
  /** (ENG-PLANT-CI, rule 28, SKILLS.reAim's honest aim: on a log a re-draw never comes inside his stopReact) set every frame by the run:
   *  the log he stands on (null: none) and his reaction (0: the tier has no reAim). A new wait opened on the SAME log inside his
   *  reaction from the last draw there keeps that aim (no draw): padPause's flick refused, then the upstream gate's wait 0.2 s later
   *  drew afresh (riverRide's honest-aim toy, phase 0 on candidate 2, traced) */
  onLog: number | null = null;
  react = 0;
  private drawn: { hop: DrawnHop; dir: number; t: number; log: number } | null = null;
  /** his reaction has not passed since the last draw on the log he stands on (the reAim tier only) */
  fresh(t: number): boolean {
    return this.react > 0 && this.onLog !== null && !!this.drawn && this.drawn.log === this.onLog && t - this.drawn.t < this.react - 1e-9;
  }
  at(dir: -1 | 1, t: number, draw: (dir: -1 | 1) => DrawnHop): DrawnHop {
    if (!this.hop || this.dir !== dir || t - this.last > 1.5 * DT) {
      if (this.fresh(t) && this.drawn!.dir === dir) { this.hop = this.drawn!.hop; this.dir = dir; this.since = this.drawn!.t; }
      else {
        this.hop = draw(dir); this.dir = dir; this.draws++; this.since = t;
        if (this.onLog !== null) this.drawn = { hop: this.hop, dir, t, log: this.onLog };
      }
    }
    this.last = t;
    return this.hop;
  }
  /** a draw made outside a wait (tablePick's thumb) on the log he stands on: the reaction counts from it too */
  note(dir: -1 | 1, t: number, hop: DrawnHop): void { if (this.onLog !== null) this.drawn = { hop, dir, t, log: this.onLog }; }
  /** the wait is over: he pressed, or the target left reach */
  end(): void { this.hop = null; }
}

/**
 * E, the honest middle at the race gate (the lead's ruling, ENG-27t/u/v): the hops he could aim, from the tier's calibrated tables with no
 * noise (drawHop's own: the singles at holdQ's five quantiles, then, if the tier presses doubles (dblShare), a double at each of dbl2Q's
 * quantiles with its first press held the median hold, cut a frame short of the second press as drawHop cuts it), smallest first. A tier
 * with no holdQ has no table: [] (the gate keeps the drawn aim).
 */
export function raceCandidates(who: FirstTimer): DrawnHop[] {
  if (!who.holdQ) return [];
  const dblAt = (who.dblAt[0] + who.dblAt[1]) / 2;
  const mid = Math.min(1.5, Math.max(DT, who.holdQ[2]));
  const out: DrawnHop[] = who.holdQ.map((h) => ({ kind: 'single' as const, hold: Math.min(1.5, Math.max(DT, h)), d2: -1, dblAt, hold2: mid, upOnly: 0 }));
  if (who.dbl2Q && (who.dblShare ?? 0) > 0) {
    for (const d of who.dbl2Q) { const d2 = Math.max(2 * DT, d); out.push({ kind: 'double', hold: Math.min(mid, d2 - DT), d2, dblAt, hold2: mid, upOnly: 0 }); }
  }
  return out;
}
/**
 * E's decision (no foresight), as the lead ruled "smallest" (ENG-27w): the candidate whose AIMED flight comes down safe (`air` reads the aim
 * only, gateAirtime: the s from the take-off to the landing with the gate's margin, null for none) in the SHORTEST airtime; ties: the
 * smaller hold (then the table's order). It was kind-then-hold (ENG-27v: the first that lands, singles before doubles), which picked the
 * expert's 0.70 s glide single over a quicker safe double once the judge flew the leaf. None lands: null (he rides on). The press flies
 * the pick with the thumb's noise drawn at the press, never read here.
 */
export function racePick(cands: DrawnHop[], air: (h: DrawnHop) => number | null): DrawnHop | null {
  let best: DrawnHop | null = null, bestAir = Infinity;
  for (const h of cands) {
    const a = air(h);
    if (a === null) continue;
    if (a < bestAir - 1e-9 || (Math.abs(a - bestAir) <= 1e-9 && best && h.hold < best.hold - 1e-9)) {
      best = h;
      bestAir = a;
    }
  }
  return best;
}

/**
 * What a drawn-hop gate (edgeStand, edgeWait, race, upstream; rule 28) reads when it decides to press (ENG-27r, the lead's concern: a
 * player cannot see his thumb slip before he presses). The hop AS AIMED: its kind, holds, second press and beat with no steer (the
 * tier's draws, his plan), the log and the gap; never the thumb's noise drawn for it (drift, slip, late let-go) nor the thumb's state now.
 * The press then flies the aim WITH that noise (startJump's flyThumb), and judge() records the flown draw's prediction, a fall included.
 */
export function gateLands(q: Platform, at: (t: number) => number, x: number, y: number, dir: -1 | 1, h: DrawnHop, t0: number, vx0: number, margin: number, v2: number, _thumb?: ThumbAt, others?: FlightOthers, carry = 0): boolean {
  return gateAirtime(q, at, x, y, dir, h, t0, vx0, margin, v2, _thumb, others, carry) !== null;
}
/** gateLands read for the aimed flight's airtime (s from the take-off to the landing with `margin`; null: it does not land): E's order */
export function gateAirtime(q: Platform, at: (t: number) => number, x: number, y: number, dir: -1 | 1, h: DrawnHop, t0: number, vx0: number, margin: number, v2: number, _thumb?: ThumbAt, others?: FlightOthers, carry = 0): number | null {
  return hopFlight(q, at, x, y, dir, { ...h, thumb: undefined }, t0, vx0, margin, v2, undefined, others, carry);
}

export type HopRow = { site: string; q: number; t: number; x: number; hold: number; lag: number; kind?: 'single' | 'double'; flown?: { t: number; x: number; hold: number; kind: 'single' | 'double' }; landed?: number | 'lost'; landedType?: string };
export const HOP_TRACE: { on: boolean; rows: HopRow[] } = { on: false, rows: [] };
/** hops off a carrier refused at startJump because no gate judged them (ENG-PLANT-e, the lead's ruling 1: zero on every row) */
export const UNJUDGED = { n: 0 };
/** TEST (c27, the lead's ruling's NO DEADLOCK): when on, every by-choice stand past W1's cap (the bank-edge float wait's 6 s): the cap's
 *  game time (t0), his x, the longest it lasted (dur, s) and the longest drift cycle of the logs in view (cycle, s, driftCycle). Records
 *  only: no decision reads it (castBots --json writes it to stderr per row under W1CAP=1) */
export const W1_CAP: { on: boolean; rows: { t0: number; x: number; dur: number; cycle: number }[] } = { on: false, rows: [] };
export const PRESS_TRACE: { on: boolean; rows: Array<{ want: number; got: number }> } = { on: false, rows: [] };
export const pressIn = (lag: number): number => (lag <= DT / 2 ? 1 : Math.max(1, Math.ceil(lag / DT - 1e-9)) + 1) * DT;
/**
 * A hop off the ground pressed now with thumb lag `lag`, as the engine plays it (ENG-285b, R-165.297; the drop aim's frame order, pressIn):
 * `off`, s from now to the end of the frame before the press (where he takes off from: hopCatches' and hopLandsOn's x, and the log he
 * stands on then), and `clock`, s from now to the press's frame (the vines' clock hopCatches reads from). Both aims read `clock + lag`, a
 * frame early on the vine (and the lag never rounded to the frame the press reaches the engine on).
 */
export const hopAim = (lag: number): { off: number; clock: number } => ({ off: pressIn(lag) - DT, clock: pressIn(lag) });
/**
 * CI-12 (the lead's ruling (b), ENG-PLANT-CI session 9's (A)): every lag a thumb N(mid, sd) presses at, as decide draws it (the full
 * gauss; a draw <= DT/2 pressed at once, pressIn), over its whole spread: from that clip (or mid - 3 sd) to mid + 3 sd (the process spread,
 * 99.7% of draws), one lag per press frame (pressIn bins the lag to its frame, and the judges read only the frame: hopAim). Fixed by the
 * thumb, never a draw. The KID's thumb [0.09, 0.065] presses at 10 frames (take-off 0 to 0.300 s); the ADULT's [0.03, 0.03] at 5
 */
export const thumbLags = ([mid, sd]: [number, number]): number[] => {
  const lo = Math.round(pressIn(mid - 3 * sd) / DT), hi = Math.round(pressIn(mid + 3 * sd) / DT);
  return Array.from({ length: hi - lo + 1 }, (_, i) => (lo + i === 1 ? 0 : (lo + i - 1) * DT));
};
/**
 * The hold (s, as hopCatches / hopLandsOn count it: frame i is held while i * DT < hold) a press with the bot's own hold `own` gets on the
 * phone's touch layer, whose minimum `minMs` restarts at the take-off AFTER that frame's countdown (inputEngine.ts noteTakeOff, update):
 * so the press frame is held and then the minimum's frames, ceil(min / DT) in all (220 ms: 7 frames, 233 ms). It was max(own, min): a
 * frame short (ENG-285b; lianaRide.test.ts pins it against the engine).
 */
export const touchHeld = (own: number, minMs: number): number => Math.max(own, minMs / 1000 + DT);

/** px: the highest ledge over him he hops for on a tower's stair (a single jump rises 108 px, stageMetrics JUMP_RISE; a stair step is 60) */
const STAIR_HOP = 100;
/** a step UP at a lip (stepUpAtLip): a ledge whose near end is within `seam` px of the lip (jumpFor's own 'a piece that starts at the
 *  edge itself carries the same ground on', d < 5 there) and whose top is over `low` px up (the tower stop's 'higher than a seam',
 *  q.y < p.y - 30 in intend) and under STAIR_HOP: the floor goes on a step up with no face to walk into (1-4 Easy 10 s14:b -> s14:c,
 *  Easy 37 #44 -> #45, each a thin bough 40 px up starting at the lip, BUILD-26j) */
const LIP_STEP = { seam: 5, low: 30 };
const TRACE_FRAMES = typeof process !== 'undefined' && process.env.FT_FRAMES ? process.env.FT_FRAMES.split(",").map(Number) : null;

interface Jump {
  t0: number;
  x: number;
  y: number;
  cur: number;
  kind: 'single' | 'double';
  hold: number;
  upOnly: number;
  dir: -1 | 0 | 1;
  pressed2: boolean;
  dblAt: number;
  /** a tier bot's second press: s after the first (dbl2Q), or -1 */
  d2: number;
  /** the second press's hold, drawn with the hop a gate judged (DrawnHop.hold2; the mid-air draw is still made, so the stream is as ever) */
  hold2?: number;
  /** a tier bot's hop back onto a bounce mushroom: the way on, steered once the bounce throws him up (0: none) */
  back?: -1 | 0 | 1;
  /** the mushroom's middle: he steers back until he is over it, then lets go */
  backX?: number;
  /** thrown up by the mushroom: the second press that follows is not a double's delay */
  bounced?: boolean;
  /** a hop off a lip for a liana (lianaWait): held toward it all the way, never steered back onto a small landing below */
  liana?: boolean;
  /** a jump he read (a gap or a face): the second press is held as the first */
  needs?: boolean;
  /** a jump up for a way on over his head: he steers to this x, then lets go */
  toX?: number;
  /** BONK-AFTER-THE-SNAP: the animal (Enemy id) this hop comes down on, and the way he went at it: steered onto its back, then the bounce
   *  steered back to his own side of it */
  bonk?: number;
  bonkDir?: -1 | 1;
  /** (bonkBrake) a bonk hopped straight up from beside it (bonkBeside): no steer until it is dazed */
  bonkUp?: boolean;
  /** OFF-BEFORE-FOUR (ENG-25c): the snap stone this hop leaves (Platform id): coming down, he never steers back onto it as a small
   *  landing (overSmall). A straight-up flick from its far lip steered back onto it, twice, until he stood on it into four (the step
   *  toy's middle-Normal v1 trace on the level 30 px lay) */
  snapFrom?: number;
  left: boolean;
  /** the face stop (stops[]) this jump answers */
  stop?: number;
  /** harms so far when it began */
  harms: number;
  running: boolean;
}

/** one jump he tried */
export interface Try {
  x: number;
  y: number;
  dir: -1 | 0 | 1;
  t0: number;
  t1: number;
  kind: 'single' | 'double';
  ok: boolean;
  /** hurt or killed during it */
  hurt: boolean;
  /** running when he took off (a jump over a gap or onto a ledge, not a hop from a standstill) */
  running: boolean;
  /** where an ok jump landed: the platform and his feet */
  land?: { id: number; x: number; y: number };
  hold: number;
}

export interface RunOptions {
  /** s of play at most */
  cap?: number;
  /** drive the engine through the game's own InputEngine (RealPlay.useRealInput: the touch layer's calls and minimum hold), never FakeInput's
   *  bare press: true for the touch's hold, a number for another (ms, the Pad button's PAD_HOP_MS) (ENG-24) */
  realInput?: true | number;
  /** with realInput: his punches and kicks reach the engine as the touch layer's tap and double tap (RealPlay.useRealInput taps); unset,
   *  they are dropped, as before */
  taps?: boolean;
  /** called after every frame with the run's sim (a clip's recording, ENG-24 lianaClip) and the bot (a hand-built toy's press, ENG-DARK) */
  onFrame?: (sim: RealPlay, bot: object) => void;
  /** the route's points; default: the inspector's main route on the engine's own stage */
  route?: Pt[];
  /** stuck this long (s) without progress: put him further on */
  rescueAfter?: number;
  /** a phone held upright instead of sideways */
  portrait?: boolean;
  /** which run of several (a different thumb on the same layout) */
  trial?: number;
  /** Dot says only what the phone's default setting lets through (Tips on Normal, Help on Easy: DotSay.allows), as the game does.
   *  Off by default: the tier bots are calibrated to the testers without it (tierBots.test) */
  dotSetting?: boolean;
  /** moves an earlier stage of the world taught him, known from the start (a player plays a world in order: 1-8's still fork asks the
   *  hide 1-7 taught, and Dot need not say it again). The learned words' own ids ('hide', 'still', 'double', ...). Unset, he
   *  knows the moves the world's earlier stages taught (taughtBefore); set, exactly these */
  knows?: readonly string[];
}

/**
 * THE SAVE HE BRINGS (ENG-46A fault job, 12-17): a player plays a world in order, so a move an earlier stage of this stage's world taught
 * is in his hands from the start, as the double is for a bot that knowsDouble. Read from those stages' own lines (their hints, every one he
 * passed) by the game's own move words (dotGuide.ts moveOf: the `move` the queue gives a line, which takeIn adds), never from an id: 4-2's
 * leaf line teaches the leaf, and a later stage of its world that never says "leaf" (4-6) still rides on it. Only moves: a stage's own
 * situational words (hide, still, freeze, low, trap) stay its own, said where they are needed. The stage that teaches a move still learns
 * it from its own line (nothing before it in its world names it). Cached per stage and setting.
 *
 * FROM WORLD 5 ON he also brings the jumps and the leaf the worlds BEFORE his taught (`EARLIER_WORLDS_FROM`, `EARLIER_MOVES`; the lead, 12-22): a person at 5-1 has played four of
 * them. By his own world's lines alone the double was his only while an earlier level of World 5 happened to say it in words moveOf knows; 5-1 to
 * 5-4 were rewritten, and every bot came to 5-3 not knowing the double (5 tries lost there for the adult, 1.5 with it). Worlds 1 to 4 read their
 * own world only, as before: their runs are the ones calibrated to the testers, and not one moves. A piece's toy (no level of the game's list, laid
 * on a world's numbers) has the two jumps and nothing else: it proves what the piece asks. It read World 5's own lines before, so a new level's words
 * changed what every toy's bot could do, and turned the toys' tests red with no toy touched (the join of 5-3, then of 5-5). A level
 * played on a toy's number until it has its own passes `knows: taughtBefore('5-9', setting)`.
 */
const TAUGHT = new Map<string, readonly string[]>();
const EARLIER_WORLDS_FROM = 5;
/** fallsOntoFooting: how far inside a footing's ends he must come down, and how far under his feet it may lie (px): further is a drop,
 *  unless his way goes on from it or close over it (`look` points of it ahead, up to `under`), to `deep`; how near a liana's middle he can catch it (it swings) */
const FOOTING = { in: 8, down: 170, deep: 600, look: 60, under: 90, rope: 60 } as const;
/** stepAhead: a plain jump's height with something to spare, how far down a step may lie, and what is left of its reach (px) */
const ONTO = { up: 85, down: 130, spare: 10 } as const;
/** of what they taught, the moves he is handed: the jumps and the leaf (which he opens only for what he cannot reach without it: fallsOntoFooting) */
const EARLIER_MOVES: ReadonlySet<string> = new Set(['double', 'jump', 'glide']);
/** and on a piece's toy: the jumps, no leaf (it would fly him over what the toy takes away, and its bars were all proven so) */
const TOY_MOVES: ReadonlySet<string> = new Set(['double', 'jump']);
/** the moves these stages' own lines teach (firsttimerKnows.test.ts) */
function movesSaid(cs: readonly LevelConfig[], setting: 'easy' | 'normal', out: Set<string>): void {
  for (const c of cs) {
    const st = generateStage({ ...c, unlocked: true }, setting) as { proto?: { hints?: readonly { text: string }[] } };
    for (const h of st.proto?.hints ?? []) {
      const m = moveOf(h.text)?.move;
      if (m) out.add(m);
    }
  }
}
/** what a whole world teaches, once a run of the tools */
function worldTeaches(world: number, setting: 'easy' | 'normal'): readonly string[] {
  const key = `world ${world}|${setting}`, hit = TAUGHT.get(key);
  if (hit) return hit;
  const out = new Set<string>();
  movesSaid(generateAllLevels().filter((c) => c.worldIndex === world && !c.secret), setting, out);
  const list = [...out].sort();
  TAUGHT.set(key, list);
  return list;
}
export function taughtBefore(id: string, setting: 'easy' | 'normal'): readonly string[] {
  const key = `${id}|${setting}`;
  const hit = TAUGHT.get(key);
  if (hit) return hit;
  let me: LevelConfig | undefined;
  try { me = levelConfig(id); } catch { me = undefined; }
  const out = new Set<string>();
  if (me && !me.secret) {
    const { worldIndex, miniIndex } = me;
    // (a piece's toy: the jumps and nothing else, whatever World 5's own lines say that day)
    const toy = worldIndex >= EARLIER_WORLDS_FROM && !generateAllLevels().some((c) => c.id === id), bring = toy ? TOY_MOVES : EARLIER_MOVES;
    if (!toy) movesSaid(generateAllLevels().filter((c) => c.worldIndex === worldIndex && !c.secret && c.miniIndex < miniIndex), setting, out);
    if (worldIndex >= EARLIER_WORLDS_FROM) for (let w = 1; w < worldIndex; w++) for (const m of worldTeaches(w, setting)) if (bring.has(m)) out.add(m);
  }
  const list = [...out].sort();
  TAUGHT.set(key, list);
  return list;
}

/** a fresh phone: no lessons, tips or settings from the last run (a first-timer's own lessons carry over within one pass) */
export function freshPhone(setting: FirstTimer['setting']) {
  try {
    localStorage.clear();
  } catch {
    /* none */
  }
  setDifficulty(setting);
}

/** the nearest ground cover at his level within 600 px (a bush, a moss carpet or patch: not hanging, not the dressing in front of a
 *  hollow), the one a player heads for when the eagle screams (1-7) */
export function stillCoverNear(bushes: ReadonlyArray<{ x: number; w: number; y: number; hanging?: boolean; secret?: boolean }>, x: number, y: number): { x: number; w: number; y: number } | null {
  let best: { x: number; w: number; y: number } | null = null;
  const d = (b: { x: number; w: number }) => (x >= b.x + 16 && x <= b.x + b.w - 16 ? 0 : Math.min(Math.abs(b.x + 16 - x), Math.abs(b.x + b.w - 16 - x)));
  for (const b of bushes) if (!b.secret && !b.hanging && Math.abs(b.y - y) < 14 && (!best || d(b) < d(best))) best = b;
  return best && d(best) < 600 ? best : null;
}

/** px short of a log's front he lets go of a walk to it (c26, the front stand): his run-on after a let-go at full run, the 12 px slide to a
 *  stop (maxRun^2 / 2 groundDec) and his OWN latest lift-off (releaseMax[1] frames at full run, as the stop read at the bonk does); he
 *  rests at the front, the furthest-forward take-off the gate judges from (p.x), never past it (session 13's experiment walked to 30).
 *  (ENG-PLANT-CI, rule 28: c26 read 2 frames (19 px) for every tier, 31 px; the kid and the child lift off up to 4 frames late (38 px), so the
 *  child walked past a log's front and stood 9 px beyond its end, where no gate is reached: riverRide's reAim toy phase 1.5, traced. The
 *  adult family (releaseMax [0, 2]) keeps 31; the kid and the child 50) */
export const frontStandPx = (who: { releaseMax: [number, number] }): number => Math.round(PHYS.maxRun * PHYS.maxRun / (2 * PHYS.groundDec) + who.releaseMax[1] * PHYS.maxRun * DT);

/** px short of a log's front he lets go of the RACE LEG's front-stand walk (CI-3/CI-4's places only; the lead's ruling, D133 narrow):
 *  frontStandPx plus the DECISION frame (the walk is judged once a frame, so he lets go up to one frame's run inside the number), and
 *  the stand there is a stop he MEANS (a bare stand, let go: thumbify, R-165.465; once the stopMeant line). ENG-PLANT-CI-c,
 *  rule 28: racefront adult phase 0 on CI-4 let go 23 px from #10's front at 260 px/s, held {right} 3 frames, ran 5 px past it, and the
 *  edge's blind press (no floor at p.x) fired into the water. Adult 41, kid and child 60 */
export const raceStandPx = (who: { releaseMax: [number, number] }): number => frontStandPx(who) + Math.round(PHYS.maxRun * DT);

/** px short of a log's front he lets go of a walk at c26's three front stands (the bank's float wait at the cap, the refused log running
 *  back at him, nothing in reach): frontStandPx for the CHILD (SKILLS.reAim's tier: CI-1's traced case, riverRide's reAim toy phase 1.5),
 *  c26's 31 for every other tier (the lead's ruling, D133 narrow; ENG-PLANT-CI-d, rule 28: the kid's 50 is a let-go at FULL run, but on
 *  2-1 kid Normal 19 (f2981, t 99.37) he stood still 40 px behind log #86's front (a log running back at him), inside 50, so he never
 *  walked to the front and no hop was judged landing; c27 walked to 31 and hopped on to #85. No kid case was traced) */
export const c26StandPx = (who: { releaseMax: [number, number]; reAim?: boolean }): number => frontStandPx(SKILLS.reAim && who.reAim ? who : { releaseMax: [0, 2] });

export class FirstTimerRun {
  readonly sim: RealPlay;
  readonly e: Eng;
  readonly r: Rng;
  readonly prog: Progress;
  readonly mem = new SpotMemory();
  readonly dot: DotShadow;
  readonly harms: Harm[] = [];
  /** Easy's soft falls on land (engine.ts softFall, LV-4): no life, but a setback like one (three at a spot is a loop, and he is put past) */
  readonly softFalls: Array<{ t: number; x: number; y: number }> = [];
  /** the spur ponds (by their near end, RiverZone.x0) whose dead-end stone he has stood on */
  readonly spursMet = new Set<number>();
  /** handed to a bank by a log (FTRun.handed): counted where the frame after a log is a bank and he never left the ground */
  handed = 0;
  private wasOnLog = false;
  /** let-gos onto a log and catches off one (FTRun.ontoLog, fromLog): his last floor a log, his last hold a liana */
  ontoLog = 0;
  fromLog = 0;
  private lastFloorLog = false;
  /** the let-go coming is aimed at a log (SKILLS.dropOnLog): a drop, no second press after it */
  private aimedDrop = false;
  /** a liana's let-gos at a grip (physics.ts pressLaunches), kept by vine, grip and swing (SKILLS.dropOnLog) */
  private launches = new Map<string, ReturnType<typeof pressLaunches>>();
  private lastSwung = false;
  private wasSwinging = false;
  readonly stuck: StuckSpot[] = [];
  readonly puzzles: Array<{ id: string; x: number; t: number }> = [];
  /** the glow-bead's moves (beadPlan) */
  readonly beads = { fetch: 0, refetch: 0, set: 0, toss: 0, throw: 0, cradle: 0 };
  /** the want kit's moves (wantPlan) */
  readonly wants = { hangs: 0, sits: 0, dodges: 0, calmed: 0 };
  readonly friends: NonNullable<FTRun['friends']> = { landed: 0, used: 0, longest: 0 };
  private readonly friendsUsed = new Set<string>();
  private friendsSince = -1;
  /** the game time friendsSeen last read (a landing after it is this frame's) */
  private friendsLastT = -1;
  /** wantPlan: what he did last frame (each move counted once as it starts), and the wants he has seen calmed */
  private wantDoing = '';
  private readonly wantsCalmed = new Set<string>();
  /** wantPlan: he is working a want this frame (the stall clock holds, as it does while he hides), and a want moved on (a drop, a
   *  round, a hang's count, the calm: the stall clock starts over, as at any step further); each want's last progress key */
  private wantWorking = false;
  private wantMore = false;
  private readonly wantKeys = new Map<string, string>();
  readonly beadThrows: Array<{ x: number; y: number; kind: ThrowKind; facing: -1 | 1 }> = [];
  /** beadPlan: a throw of his on its way (a miss that comes home is fetched again), and the spot he walks to with it */
  private beadOut: 'none' | 'thrown' | 'missed' = 'none';
  private beadSpot: { on: number; target: number; x: number; kind: ThrowKind; land?: number; f: -1 | 1 } | null = null;
  /** beadPlan's follow: a hop to the ground the bead lit and lies on (the way it goes, its frames held, the frame it began) */
  private beadHop: { dir: -1 | 1; hold: number; t: number; /** a double (ENG-38B: a shaft's ledge over a single jump): its second press, s after the first, and that press's hold */ d2?: number; hold2?: number; pressed2?: boolean; /** steered only this long (s), then the thumb up */ steer?: number } | null = null;
  /** beadFollow's run-up: the spot it starts from, and whether he is going back to it or running */
  private beadRunAt: { back: number; phase: 'back' | 'run' } | null = null;
  /** beadPlan: the last one-frame step toward the bead (a nudge), so each is followed by a stop */
  private beadNudge = -Infinity;
  /** beadPlan's cradle across a gap: the spot on his ground (`on`) to throw it in from, and how (none found: x undefined) */
  private cradleSpot: { on: number; x?: number; kind?: ThrowKind } | null = null;
  /** beadPlan's cradle: when he last tapped for the bead (a pick-up or putting it in), so the next tap is a fresh one */
  private beadTapT = -Infinity;
  private view = emptyGuideView();
  private jump: Jump | null = null;
  private lastLand = -1;
  private airFrom: { t: number; x: number; y: number; cur: number } | null = null;
  private blockedT = 0;
  private lastX = 0;
  /** a press he has decided on, and when the thumb gets there */
  private pending: { at: number; dir: -1 | 0 | 1; kind: 'single' | 'double'; off: boolean; still?: boolean; want: number; judged?: boolean } | null = null;
  /** the press now coming is one its own catch judge passed (vineFromLog's liana catch): startJump's one-gate check lets it through */
  private pressJudged = false;
  /** ruling 2 (ENG-PLANT-g): the log running his way he landed on (its id): he rides it, never the default walk, while on it */
  private landRide: number | null = null;
  /** SKILLS.runUp: the run-up vineFromLog sent him on, on this log (its id), last judged at this game time */
  private runUp: { id: number; t: number } | null = null;
  /** SKILLS.runUp: the hold the run-up's jump was judged with (runPress: who.hold[0]), and when; startJump holds at least that */
  private runUpHold: { hold: number; t: number } | null = null;
  /** rootTake's jump: the hold its catch needs (rootHoldFor), and when; startJump holds at least that, as it does runUpHold */
  private rootHold: { hold: number; t: number } | null = null;
  /** CI-11: vineFromLog's standing press, judged with this hold at this game time; startJump flies it single, held exactly that */
  private standHold: { hold: number; t: number } | null = null;
  /** the game time a press decided on (decide) was aimed to reach the engine (pressIn), for the press this frame's pad carries */
  private pressWant: number | undefined;

  private punchAt: number | null = null;
  /** (SKILLS.ringToCall) the stone he means to ring, the moment he saw its patch's cloud come in (-1: not seen in), and, once rung, the
   *  animal it called: he stands back until it is cleared (chased off) or back on its round at rest (ringPlan) */
  /** (SKILLS.baitAndClimb) once he has dropped loud as the bait: when, the root he goes up, the animal he called, the ground he lands on
   *  and when he landed there (-1: not yet; the wait for the animal runs from his landing, ENG-LINE31-p) */
  private bait: { from: number; root: Vine; m: number; groundY: number; landed: number } | null = null;
  private ringGoal: SoundPost | null = null;
  private cloudInAt = -1;
  private callWait: { m: number; from: number; until: number; back: Pad } | null = null;
  private ringRunUp = false;
  private ringOvershot = false;
  private ringSide: -1 | 1 = 1;
  /** a drop trap he has just hit: he stands until it is down (castPlan) */
  private trapWait: { post: TrapPost; until: number } | null = null;
  /** the drop trap he means to use (castPlan): kept until it is sprung, so he walks back to it when his thumb carries him past */
  private trapGoal: TrapPost | null = null;
  /** (a first-timer past the handle: backing off for a run-up at it) */
  private trapRunUp = false;
  /** the shrine sealed with the goal short, and Dot has said why: he turns back for an animal he passed, as a player told so does
   *  (`id` the animal, `best` the nearest he has come to it, `since` when he turned, `more` when he last came nearer: 20 s
   *  with no nearer and he gives it up); `turnBacks` how often */
  private hunt: { id: number; best: number; since: number; more: number } | null = null;
  turnBacks = 0;
  private huntMore = false;
  /** back from a turn: the nearest he has come to the shrine since (his walk back to it is progress, not a stuck spot) */
  private home: number | null = null;
  private swapGap = 0.15;
  private lastPress = -1;
  private lastSteer: -1 | 0 | 1 = 0;
  /** the way he last went */
  private way: -1 | 0 | 1 = 1;
  private travelUntil = -1;
  private driftUntil = -1;
  private releaseLeft = 0;
  /** a tier bot's late lift-off has been drawn for this let-go */
  private releaseArmed = false;
  /** this frame's empty steer is a stop he means (the tower's rise over him, "stopped first"): the thumb lifts off once, late by the
   *  calibrated release draw, as a tier bot's does; every other let-go keeps KID and ADULT's held steer (thumbify, R-165.59) */
  /** FT_FRAMES only: what intend() asked for this frame, before the thumb (the frame trace's 'meant') */
  private meantPad: Pad = {};
  private driftPx = 0;
  /** waiting at an edge for something drifting across since (s), or -1 */
  private edgeWait = -1;
  /** riding a moving floor: when the next floor first came in reach (s), or -1, and how long his reaction to it takes (clockRide) */
  private offSeen = -1;
  /** SKILLS.rideWheel: when he saw the step-off window open (game time, -1: not open), his reaction to it, and a wheel hop's own press
   *  (single, held as long as `wheelHop` s; 0: no wheel hop) */
  private wheelSeen = -1;
  private wheelDelay = 0;
  private wheelHop = 0;
  /** SKILLS.rideWheel: when he first stood at a jetty's lip waiting for a bucket his hop boards (game time, -1: not waiting) */
  private wheelBoardWait = -1;
  /** a pond's pad ahead first read ready (s), or -1 (padRead's reaction) */
  private padSeen = -1;
  /** he has hopped since padSeen was set (CI-14: the next floor that stays he reaches is a new edge, read afresh) */
  private padSeenHop = false;
  /** with KEEP-HOPPING off: the pad he stops on and until when (padRead) */
  private padStop: { id: number; until: number } | null = null;
  private offDelay = 0;
  /** waiting at an edge for a ride on a stage clock to stand at his end, since (s), or -1 */
  private clockWait = -1;
  /** the last frame's clockRide held him by choice (a wait, not a block: blockedT does not count it) */
  private clockHeld = false;
  /** stopped on a small pad a beat after landing on it */
  private padPause: { until: number; id: number } | null = null;
  /** turns of the steering thumb, and the s of no steer they cost */
  turns = 0;
  turnLag = 0;
  /** every jump he tried: where, how it went, and the ground it was meant for */
  readonly tries: Try[] = [];
  /** how far he moved under his own steam (px; respawns and rescues are not moves) */
  walked = 0;
  /** the straight line from spawn to shrine, and the main route's length over it */
  direct = 0;
  routeRatio: number | null = null;
  /** the inspector traced no route: he headed straight for the shrine */
  noRoute = false;
  /** heading for a bush, or down in one, this frame */
  hiding = false;
  /** what was at each spot he fell back at */
  private whatAt: Array<{ x: number; y: number; what: string; step: number | null; dip: number | null; puzzle: boolean }> = [];
  /** where he last stood */
  private ground = { x: 0, y: 0 };
  /** every time a face stopped his walk dead: where, and how tall (px) */
  readonly stops: Array<{ x: number; y: number; h: number; t: number; ok?: boolean }> = [];
  /** the stop the next jump is the answer to */
  private nextStop: number | null = null;
  private foeSeen = new Map<number, boolean>();
  private stillT = 0;
  private hideFrom = -1;
  private warnSeenAt = -1;
  /** the little ones' herons: whether one warned or looked last frame, when the last look ended, and the reeds he decided to leave */
  private lineLooking = false;
  /** lead-the-line read the fork (once a run: the clock never resets) */
  private roadRead = false;
  /** KEEP-THE-ROAD: the pieces of the road he did not take at the fork he read (null: no fork read) */
  private otherRoad: Set<Platform> | null = null;
  private lineLookEnd = -Infinity;
  private lineGo: unknown = null;
  private lineWait: unknown = null;
  /** when the kit eagle's look over his stretch began (its screech), or -1 */
  private castWarnAt = -1;
  /** when a watcher's head began to turn toward him (its glance), or -1 */
  private glanceAt = -1;
  /** a rear he has seen start (freezePlan): which animal, and when his thumb comes off (his reaction) */
  private rearSeen: { m: unknown; at: number } | null = null;
  /** the roof-rail hunter (railPlan): the mood he last saw it in, and when his thumb answers it (his reaction) */
  private railSeen: { mood: 'hunting' | 'awake' | 'asleep'; at: number } | null = null;
  /** his last rail answer (railPlan): held still, a creep, a run one way, or none; his reaction delay carries it on (ENG-RAIL b) */
  private railLast: { kind: 'still' | 'creep' | 'run'; pad: Pad } | null = null;
  /** waiting out a sleeping head (ENG-RAIL a): which head, and since when; and his seconds held so in this run (a toy reads them) */
  private railWait: { head: unknown; since: number } | null = null;
  railHeld = 0;
  railHeldLongest = 0;
  /** this frame he waits out a sleeping head (its pass): the no-progress clock holds, as for a watcher's pass (ENG-WATCH) */
  private railWaiting = false;
  /** he stands waiting at a ride for her next blow (diveStep): the stuck clock HOLDS, as for a rail head or a hide, for at most one of
   *  her cycles from when he began (diveWait); a ride no blow of hers lets him take in that long is a stall again (ENG-46A fault job D) */
  private diveWaiting = false;
  private diveWait: { row: number; since: number } | null = null;
  /** the pebble past a sleeping head (railPlan): fetching one, carrying it to the throw, or thrown (when, and the head it was for) */
  private pebble: { phase: 'fetch' | 'carry' | 'thrown'; t: number; head: unknown } | null = null;
  /** when he last threw past a head (one try each RAIL_PEBBLE_AGAIN s) */
  private pebbleAt = -Infinity;
  /** a tangle under way (a tangle kind's catch, hush.ts): a life it costs is filed under 'tangle'; and how many catches this run */
  private tangleOpen = false;
  catches = 0;
  /** the dark's rims (gen2/dark.ts darkRims, read once), the stop he is making at one, and the rims whose light he waited out unlit */
  private glowRims: DarkRim[] | null = null;
  /** the stage's moonflowers on his setting (waitForLight), read once; when his wait for the next one began (-1: not waiting) */
  private moonFl: Flower[] | null = null;
  private moonSince = -1;
  /** his waits on the moon's stair, frames (waitForLight's count: a toy proves he waited) */
  moonWaitFrames = 0;
  private glowStop: { rim: DarkRim; since: number; turn?: 1 | 2; air?: boolean } | null = null;
  /** this frame he holds still on a roof root (rootPlan's wait, the hold before its end): his thumb comes off armed once, as at the
   *  dark's stop (thumbify; re-armed every frame, KID's and ADULT's late lift-off never let go and he crept on into the light) */
  private rootHeld = false;
  private readonly glowGaveUp = new Set<DarkRim>();
  /** each stop waited out unlit: the rim and the time (FTRun.dark.gaveUp) */
  readonly glowGiveUps: string[] = [];
  /** each dark stop's turn press made nearer the rim than its turn room, min(GLOW_TURN_ROOM, half the piece) (FTRun.dark.edgeTurns:
   *  the press that turns him also moves him, so a press there can carry him off; ENG-DARK box 12, the turn-room toy's record) */
  readonly glowEdgeTurns: string[] = [];
  /** the dark's rim crossings of this run (gen2/dark.ts RimWatch; null: no lit dark on the stage): FTRun.dark reads them */
  rimWatch: RimWatch | null | undefined;
  private swingT = 0;
  private ropeStill = 0;
  private climbStill = 0;
  /** falls back down the way from the same best point, and that point */
  private fallBacks = 0;
  private fallTop = -1;
  /** the route point the last rescue put him at */
  private lastRescue = -1;
  /** s he has stood far off the way (after a fall) */
  private offRoute = 0;
  /** he was on a trunk last frame */
  private wasClimbing = false;
  /** s he has held up beside a trunk standing still, and till when he lets it be */
  private trunkUpT = 0;
  private trunkIgnoreUntil = -1;
  /** CAGE_SKILL: the cage he is opening (its id), when his next blow comes (Infinity: not stood at it yet), the climbing vine it hangs
   *  up (its x; null: at his height on the ground), and whether he is on his way back down that vine after it opened */
  private cageAim: { id: number; at: number; vineX: number | null; down: boolean } | null = null;
  /** the glinting fern he is searching (its index on the stage) and when his hesitation is over */
  private fernAim: { i: number; at: number } | null = null;
  /** KEEP_SKILL fruit: the gatekeeper (monkey index) and its tree he is working, when his next blow comes, when he gives it up */
  private keeperAim: { i: number; tree: number; at: number; until: number; placed?: boolean } | null = null;
  /** KEEP_SKILL hide: the cover he set off for while the horn lookout looked away (x): he keeps going to it, as a player who has set off does */
  private hideGo: number | null = null;
  /** KEEP_SKILL hide: the horn lookouts' send-backs he has seen (one more: he was sent back, and his cover ahead is forgotten) */
  private hideSent = 0;
  /** STILL_SKILL: the patience spot he is going to or standing on, and when he gives it up (it never filled); the spots he is done with */
  private stillAim: { i: number; until: number } | null = null;
  private stillDone = new Set<number>();
  /** LINE_SKILL.fetch: how long (s) he has stood stopped dead on his way back for a spooked little one */
  private fetchStill = 0;
  /** LINE_SKILL.fetch: on his way back for a spooked little one this frame; how many fetches since he last got further (FETCH-CLOCK) */
  private fetching = false;
  /** (ENG-39B) doing a want's own work this frame (deliverPlan's carry back to it, leadPlan's wait or walk back): the stuck clock HOLDS, as
   *  it does while he hides: the want's demand, not a spot he cannot pass */
  private helpWorking = false;
  /** the furthest he stood while a want's work took him back (deliverPlan, leadPlan): until he is there again the clock holds too */
  private wantBack: number | null = null;
  private wasFetching = false;
  private fetchLoops = 0;
  /** where the game last set him down (a splash-back, a put-back), his best progress then, and how often in a row at that place */
  private setDowns: { x: number; y: number; top: number; n: number } | null = null;
  /** when he was last put past each puzzle room */
  private roomAt = new Map<number, number>();
  /** the trunk he is on, and whether climbing down it got him nowhere */
  private climbVine: unknown = null;
  /** in a vine field: the figs under a shut gate pushed free, a pod's column stepped off (figPush.ts) */
  private figs: FigPush | null = null;
  /** the figs' work: when its stretch began, his best place and when it last rose (the no-progress clock's bound on it, figsWork) */
  private figFrom = 0;
  private figBest = 0;
  private figBestAt = 0;
  /** this frame's want is a fig push's tap (or its let-go): kept as it is, never run through the thumb (tapped) */
  private figTap = false;
  /** he follows a tower's own route (towerRoute.ts): corners, no jump arcs, so he reads a stair of ledges himself */
  private onTower = false;
  private climbDown = false;
  /** the way-down plan caught a trunk mid-way with UP to climb DOWN it (the next climb's way is down, once) */
  private grabDown = false;
  private climbTurned = false;
  /** he was on a trunk when the last choice was made */
  private wasOnTrunk = false;
  /** how far he moved in the last frame */
  private moveX = 0;
  private moveY = 0;
  private lastY = 0;
  private visited = new Set<number>();
  private puzzleWait: { until: number; room: number } | null = null;
  private stillSpot: { until: number } | null = null;
  /** ENG-W5G: a rude piece's skill has him until then (rudeBot.ts) */
  private rudeUntil = -1;
  /** he waits on purpose at one of 5-5's pieces: on a pot's own bark, far under the way, or at a post (dareBot.ts) [ENG-W5F] */
  private dareWait = false;
  /** off the way and under it, the way to his wood's way up he last chose standing (offWayUp), kept through a hop */
  private upHold: { x: number; y: number; t: number } | null = null;
  /** the last bud he filled, when, and the height its lift sets him at (a ride: downEnd's off-the-way end reads only that wood) */
  private rode: { t: number; top: number } | null = null;
  /** this frame's way off his wood is downEnd's off-the-way end (a step off it, never a jump) */
  private offWayDown = false;
  /** when he last stood at a still spot: only a line put up after it teaches 'still' again (takeIn re-reads the last lines each frame) */
  private stillUsedAt = -Infinity;
  rescues = 0;
  readonly rescueXs: number[] = [];
  readonly rescueWhat: string[] = [];
  /** times he turned round to climb back out of a pit the way on could not be reached from (pitWayBack; pitClimb.test.ts) */
  climbBacks = 0;
  /** climbing back out of such a pit: the ledges from the pit's floor up to the route, in order, and the way he heads now */
  private climbBack: { path: Platform[]; dir: -1 | 1; t: number } | null = null;
  /** the bot itself set him down since the last frame (placeAt: a rescue, a put past a puzzle room): that jump in his place is its own,
   *  his place along the way already found (pastRoom's is never the nearest point, so it must not be found again) */
  private placed = false;
  /** how often he has climbed back out of each pit (its floor): the same pit `tries3` times is a loop, and he is put past it */
  private pitFalls = new Map<Platform, number>();
  /** when he last let go of a liana (s of play): a pit he falls into soon after was a let-go that fell short, and he learns to hang low */
  private letGoAt = -Infinity;
  /** the liana he last swung on (its id): out of a pit, a liana further along the route than it is a way on, not the way back (pitWayUp) */
  private swungOn: number | null = null;
  /** the ledge pitWayUp last chose for a liana ahead of that one (a climb toward it is followed even when it heads the way on) */
  private catchAhead: Platform | null = null;
  /** seconds he has stood at an edge waiting for a liana to swing to him (lianaWait) */
  private lianaWaitT = 0;
  /** the press decided on is a hop for a liana (lianaWait; startJump marks the jump) */
  private lianaHop = false;
  /** SKILLS.floatSure (rule 28, the lead's ruling): the hop a wait drew, kept until a gate presses it (drawn once per wait, drawHop) */
  private readonly aim = new WaitAim();
  /** the hop a gate judged and is pressing now: startJump flies it unchanged (its own draws are still made, so the stream is as ever) */
  private gateHop: DrawnHop | null = null;
  /** the gate hop's pre-drawn thumb (DrawnHop.thumb) and the frame of it thumbify is on, from the press until he is down (ENG-27o) */
  private flyThumb: { th: DrawnThumb; k: number } | null = null;
  /** drawHop's own stream: a hop drawn ahead for a gate never moves the bot's other draws (rule 28's row diff stays readable) */
  private readonly rHop: () => number;
  /** HOP_TRACE: the latest hop a gate judged, waiting for the press; the hop in the air, waiting for its landing */
  private judged: (HopRow & { on: number }) | null = null;
  private hopOpen: { row: HopRow; air: boolean; lives: number } | null = null;
  gameOvers = 0;
  frames = 0;
  private lastCause = 'other';
  private stuckOpen: StuckSpot | null = null;
  private noProg = 0;
  end: FTRun['end'] = 'time';
  private goal: { got: number; need: number } | null = null;
  private sealedT = 0;
  private learned = new Set<string>();
  /** what he has been told (takeIn), for the report */
  knows(what: string): boolean {
    return this.learned.has(what);
  }
  /** where he started (the report's "first" trap is the nearest to it) */
  start = { x: 0 };
  // ── a tier bot's own state (R-165.59; KID and ADULT never touch it) ──
  /** how he takes the next edge: where he presses (px before the lip), and run / late (walk off, then press) / stand (stop, then press) */
  private edge: { aim: number; how: 'run' | 'late' | 'stand'; stand: number; late: number; read?: boolean } | null = null;
  /** walking off for a late press, the way he goes */
  private lateArmed: { dir: -1 | 1; t: number; here: Platform | null } | null = null;
  /** stopped at an edge to jump from standing: till when he stands (-1: still slowing) */
  private standing: { dir: -1 | 1; until: number } | null = null;
  /** the steering rhythm: the direction held till, then let go till */
  private steerUntil = -1;
  private gapUntil = -1;
  /** each double's second press, ms after the first (the profiles' secondPressDelayMs) */
  readonly secondPressMs: number[] = [];
  /** the furthest right he got (px) */
  maxX = -Infinity;
  /** the stage's travel, and the furthest on he got along it (px: x in a run, y in a climb or a way down) */
  readonly mode: StageMode;
  farOn = NaN;
  /** where he was every 15 frames (0.5 s) */
  readonly xTrace: number[] = [];
  /** the same loss at one spot this many times and he is put past it: 3 for KID and ADULT; a tier bot is a player, who tries again (8, a
   *  stop for a spot he cannot pass, counted as a rescue) */
  private get tries3(): number {
    return this.who.holdQ ? 8 : 3;
  }
  /** the ledge he is walking off the far end of, away from its mushroom, and which way */
  private dropOff: { id: number; dir: -1 | 1; t: number } | null = null;
  /** climbing back out of a soft pit by the climb behind him (backOutStep): the climb, the ledge's side at its top, the phase, its start */
  private backOut: { x: number; top: number; bottom: number; ledge: -1 | 1; phase: 'walk' | 'climb' | 'off'; t0: number } | null = null;
  /** how many times he set off to back out by each climb (by its x), backOutStep's loop */
  private backOutAt = new Map<number, number>();
  /** how many times he climbed back out of a soft pit (FTRun.backOuts) */
  backOuts = 0;
  /** the jump coming is for a way on over his head: read as a climb, steered to this x */
  private climbJump = false;
  private climbToX: number | null = null;
  /** BONK-AFTER-THE-SNAP: the animal he is at, whether he has seen its bar's four since he last went, and when he may go */
  private bonk: { id: number; sawFour: boolean; goAt: number } | null = null;
  /** his next jump is a bonk at this animal (snapperPlan) */
  private bonkHop: { id: number; dir: -1 | 1; beside?: boolean } | null = null;
  bonkHops = 0;
  adopted = 0;
  /** (letItSnap) when the creak he is hearing began, and the last moment he heard it */
  private creakAt = -1;
  private creakSeen = -1;
  /** (bonkBrake) this frame's steer is a step or two in to kick a dazed snapper: no pause between steers (rhythm), as in a chase */
  private steady = false;
  /** (bonkBrake) the side of the snapper his bonk's hop left from: his side, where the bounce comes down */
  private bonkSide: -1 | 1 | null = null;
  /** getting ready to kick (a moment's hesitation, as a punch) */
  private kickAt: number | null = null;
  /** when he was last put back (a tier bot does not read the set-back's stillness as being stopped dead) */
  private backAt = -Infinity;

  constructor(readonly id: string, readonly seed: number, readonly who: FirstTimer, readonly opts: RunOptions = {}) {
    this.r = rng(seed * 7919 + (opts.trial ?? 0) * 104723 + salt(who, 1, 2));
    this.rHop = rng(seed * 7919 + (opts.trial ?? 0) * 104723 + salt(who, 1, 2) + 50021);
    this.sim = new RealPlay(id, seed);
    if (opts.realInput) this.sim.useRealInput(opts.realInput === true ? undefined : opts.realInput, !!opts.taps);
    this.start = { x: this.sim.p.x };
    this.mode = MODES[this.sim.stage.config.travel ?? 'right'];
    this.sim.safe = false;
    for (const k of opts.knows ?? taughtBefore(id, who.setting)) this.learned.add(k);
    const e = (this.e = this.sim.e as Eng);
    // the engine's own lessons, stuck help and camera (the harness turns them off)
    for (const m of ['lessonTick', 'watchForStuck', 'updateCamera']) delete e[m];
    // a phone held sideways (or upright)
    const vw = opts.portrait ? PHONE.h : PHONE.w, vh = opts.portrait ? PHONE.w : PHONE.h;
    const c = e.canvas;
    c.getBoundingClientRect = () => ({ width: vw, height: vh, left: 0, top: 0 });
    e.resizeCanvas();
    this.dot = new DotShadow(id, !!opts.dotSetting);
    e.callbacks.onGuide = (text: string, s: number, passed?: boolean, o?: { teach?: true; lock?: true; warn?: true }) => this.dot.engine(text, s, passed, o);
    e.callbacks.onLesson = (lid: LessonId) => this.dot.lesson(lid, !!(this.sim.p.climbing || this.sim.p.isVineSwinging || this.sim.p.hanging));
    e.callbacks.onProgressUpdate = (cur: number, target: number) => {
      this.goal = { got: cur, need: target };
    };
    // real harm: hits and lives, with what did it
    e.damagePlayer = (amount: number, fromX?: number, hold?: boolean) => {
      const hp = this.sim.p.hp;
      const cause = this.causeNow();
      proto.damagePlayer.call(e, amount, fromX, hold);
      if (this.sim.p.hp < hp) {
        this.lastCause = cause.cause;
        const h: Harm = { kind: 'hit', t: this.sim.t, x: this.sim.p.x, y: this.sim.p.y, cause: cause.cause, onScreen: cause.onScreen, hiding: this.hiding };
        if (cause.cause === 'watcher') {
          h.bush = this.bushNear();
          h.pass = this.e.watch?.passes;
        }
        this.harms.push(h);
      }
    };
    // (a tangle kind's catch (hush.ts tangleStart): no hurt pose; on Normal a heart at its end, on a last heart a life: filed as 'tangle')
    const tangleStart = (proto as unknown as { tangleStart: () => void }).tangleStart;
    (e as unknown as { tangleStart: () => void }).tangleStart = () => {
      const eng = e as unknown as { tangle: { heart: boolean } | null };
      const was = !!eng.tangle;
      tangleStart.call(e);
      if (was || !eng.tangle) return;
      this.tangleOpen = true;
      this.catches++;
      if (eng.tangle.heart) this.harms.push({ kind: 'hit', t: this.sim.t, x: this.sim.p.x, y: this.sim.p.y, cause: 'tangle', onScreen: true, hiding: this.hiding });
    };
    e.loseLife = (reason: 'water' | 'pit' | 'hurt') => {
      const p = this.sim.p;
      this.harms.push({ kind: 'life', t: this.sim.t, x: p.x, y: p.y, cause: this.tangleOpen ? 'tangle' : reason === 'hurt' ? this.lastCause : reason, onScreen: null });
      this.tangleOpen = false;
      const j = this.jump;
      if (j) this.tries.push({ x: j.x, y: j.y, dir: j.dir, t0: j.t0, t1: this.t, kind: j.kind, ok: false, hurt: true, running: j.running, hold: j.hold });
      if (TRACE) process.stderr.write(`  ${this.t.toFixed(2)} ${j ? `${j.kind} from ${Math.round(j.x)},${Math.round(j.y)} hold ${j.hold.toFixed(2)}${j.d2 >= 0 ? ` d2 ${j.d2.toFixed(2)} 2nd ${j.pressed2}` : ''} run ${j.running}` : `no jump, ground ${Math.round(this.ground.x)},${Math.round(this.ground.y)}`} -> LIFE LOST\n`);
      this.learnWidth(j);
      const deaths = this.mem.died(this.ground.x, this.ground.y);
      if (!this.whatAt.some((w) => Math.abs(w.x - this.ground.x) < 60 && Math.abs(w.y - this.ground.y) < 30)) {
        this.whatAt.push({ x: this.ground.x, y: this.ground.y, what: `${reason === 'water' ? 'drowned' : reason === 'pit' ? 'fell' : 'lost a life'} going on from here`, step: null, dip: null, puzzle: false });
      }
      const best = this.prog.best;
      proto.loseLife.call(e, reason);
      this.respawned();
      if (deaths >= this.tries3 && this.prog.best <= best) {
        // (the same death three times: it is noted as a loop, and he is put past it, so the rest of the stage is played)
        this.prog.hi = Math.max(this.prog.hi, this.progAt(p.x, p.y));
        if (!this.rescue(`the same death ${deaths} times`)) this.end = 'stranded';
      }
    };
    // (every put-back that costs no life: Easy's soft fall, a priced drop's ledge (engine.ts pricedFall, through softFall) and its 'rest'
    //  (restBack: back at his last rest, ENG-W5T))
    for (const put of ['softFall', 'restBack'] as const) if (typeof proto[put] === 'function') {
      e[put] = (...as: unknown[]) => {
        // (a door sets him down the same way, and is no put-back: freshThumb.ts SetDown)
        if (as[0] === 'way') return proto[put].call(e, ...as);
        const p = this.sim.p;
        const at = { t: this.sim.t, x: p.x, y: p.y };
        const best = this.prog.best;
        if (proto[put].call(e, ...as) === false) return false;
        this.softFalls.push(at);
        const j = this.jump;
        if (j) this.tries.push({ x: j.x, y: j.y, dir: j.dir, t0: j.t0, t1: this.t, kind: j.kind, ok: false, hurt: true, running: j.running, hold: j.hold });
        if (TRACE) process.stderr.write(`  ${this.t.toFixed(2)} ${j ? `${j.kind} from ${Math.round(j.x)},${Math.round(j.y)} hold ${j.hold.toFixed(2)}${j.d2 >= 0 ? ` d2 ${j.d2.toFixed(2)} 2nd ${j.pressed2}` : ''} run ${j.running}` : `no jump, ground ${Math.round(this.ground.x)},${Math.round(this.ground.y)}`} -> PUT BACK\n`);
        this.learnWidth(j);
        const deaths = this.mem.died(this.ground.x, this.ground.y);
        this.respawned();
        if (deaths >= this.tries3 && this.prog.best <= best) {
          this.prog.hi = Math.max(this.prog.hi, this.progAt(p.x, p.y));
          if (!this.rescue(`the same death ${deaths} times`)) this.end = 'stranded';
        }
        return true;
      };
    }
    const tideW = !opts.route && TIDE_SKILL.on && tideStops(this.sim.stage as never).length /* (a tide with nothing to do changes no way: the bots keep their own) */ ? tideWay(this.sim.stage as never, TIDE_SKILL.order, { spurs: PAD_SKILL.outBack, ...(this.leapsHere() ? { leaps: true } : {}) }) : null; // [ENG-W6TIDE]
    const laid = opts.route ?? tideW?.pts /* [ENG-W6TIDE] */ ?? laidWay(this.id, who.setting); // (a level that marks its own way: laidWays.ts, ENG-BOTS2)
    let pts = laid;
    const st = this.sim.stage as Stage;
    this.direct = Math.hypot((st.exitTotemX || this.sim.p.x) - this.sim.p.x, (st.exitTotemY ?? this.sim.p.y) - this.sim.p.y);
    // (a tree whose storeys fold back: the way on by its own nets, vines and floors, treePlan.ts, ENG-W5G)
    const tree = pts ? null : treeOf(this);
    if (tree) pts = treeRoutePts((this.treeRead = tree), this.sim.platforms, this.sim.p) ?? undefined;
    if (!pts) {
      let route = findRoute(asIfThere(st), [], { spurs: PAD_SKILL.outBack, ...(this.leapsHere() ? { leaps: true } : {}) }); // (asIfThere: steps and pads that come and go are a way on, ENG-W5H)
      // (the engine's own copy of a stage with puzzle rooms or Dot's pulley is changed as it loads, and the check cannot follow it: the
      // route is then traced on the stage as built, the same roll and setting, as the inspector traces it, round 5 2026-10-29)
      // (a tower the inspector cannot trace: the stage's own laid route, each turn's climb where its vine stands (towerRoute.ts), before
      // any rebuild: buildRoll's roll of a LISTED tower is not the proven variant he plays, and its route led him under the storey
      // above to dither (1-4 seed 1: 'the way on is 123 px up' at a vine he never walked to; INT-4 11-13))
      // (a way DOWN is always followed on its own route: the tracer reads a down tower as a run and traced a way that left him at the left
      //  wall of every storey, 'the way on is 120 px down', ENG-W3a's drafted 3-1, 11-19 rescues a run. A climb keeps the traced route
      //  first, as 1-4's bots were proven on it)
      const down = (st as { gen2?: { tower?: { flow?: string } } }).gen2?.tower?.flow === 'down';
      // (and a tower the inspector DOES trace: its trace draws each turn's climb as a slant from the vine's foot to a point on the storey
      // above, through the floors, and he stood under the slant short of the vine: 2-6 adult Easy 2 at x 1527 under 1612,4315->1346,4034,
      // kid and adult 0/40, BUILD-26c. A tower's own laid route is the way on whenever the stage has one)
      // (a stage of LEGS (gen2 legs.ts): the stage's own laid route too, leg by leg. The inspector links one run leg to another under it
      // and drops through a column's storeys and walls (ENG-27: the toy's route hopped from the out leg's end to the column's floor,
      // 742 px down through its wall, and he stood at the top until rescued)
      const legsLaid = (st as { gen2?: { tower?: { flow?: string } } }).gen2?.tower?.flow === 'legs';
      const tower = takesTowerRoute(st, this.sim.p, route.traced) || legsLaid || down ? towerRoutePts(st, this.sim.p) : null;
      this.onTower = !!tower;
      if (route.traced === 'failed' && !tower) route = findRoute(asIfThere(buildRoll(levelConfig(this.id), this.seed, this.who.setting === 'easy')), [], { spurs: PAD_SKILL.outBack, ...(this.leapsHere() ? { leaps: true } : {}) });
      pts = tower ?? (route.traced === 'failed' ? [] : sampleRoute(route).map((s) => ({ x: s.x, y: s.y, ...(s.seg.kind === 'rope' ? { rope: true } : {}), ...(s.seg.kind === 'door' ? { door: true } : {}) })));
      // (no route the inspector can trace: the straight line from the spawn to the shrine gives him a way to head, and the run is marked)
      if (!pts.length && st.exitTotemX) {
        this.noRoute = true;
        const a = { x: this.sim.p.x, y: this.sim.p.y }, b = { x: st.exitTotemX, y: st.exitTotemY ?? a.y };
        const n = Math.max(2, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 24));
        pts = Array.from({ length: n + 1 }, (_, i) => ({ x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n }));
      }
      this.leapsOf(route.traced === 'failed' || tower ? [] : route.segs); // ENG-W5H
      if (route.traced !== 'failed' && this.direct > 0) this.routeRatio = +(route.segs.reduce((a, g) => a + Math.hypot(g.x1 - g.x0, g.y1 - g.y0), 0) / this.direct).toFixed(2);
    }
    if (laid) this.leapsOf(tideW?.segs ?? this.laidLeaps(laid)); // ENG-BOTS2 [ENG-W6TIDE: and the leaps on the legs the route-finder laid]
    this.prog = new Progress(pts);
    if (tideW) this.prog.pins.push(...tideW.pins); // [ENG-W6TIDE] (each wheel is a place he must stand at)
    // (each spur's dead-end stone on his way is a pin: he stands at it before the way back counts, OUT-AND-BACK)
    if (PAD_SKILL.outBack) {
      for (const r of st.rivers ?? []) {
        if (!r.spur) continue;
        const i = pts.findIndex((q) => Math.abs(q.x - r.spur!.x) < 30 && Math.abs(q.y - r.spur!.y) < 14);
        if (i >= 0) this.prog.pins.push(i);
      }
      this.prog.pins.sort((a, b) => a - b);
    }
    (this.prog.overLine = !!this.lineOverhead(), this.prog).relocate(this.sim.p);
    this.lastX = this.sim.p.x;
    this.lastY = this.sim.p.y;
  }

  private respawned() {
    this.backAt = this.t;
    this.dropOff = null;
    this.edge = null;
    this.lateArmed = null;
    this.standing = null;
    this.padPause = null;
    this.pending = null;
    this.punchAt = null;
    this.bonk = null;
    this.bonkHop = null;
    this.bonkSide = null;
    this.kickAt = null;
    this.jump = null;
    this.airFrom = null;
    this.blockedT = 0;
    this.hideFrom = -1;
    (this.prog.overLine = !!this.lineOverhead(), this.prog).relocate(this.sim.p);
    this.closeStuck(false);
  }

  get t(): number {
    return this.sim.t;
  }

  /** what is hurting him right now, and whether it is on the screen */
  private causeNow(): { cause: string; onScreen: boolean | null } {
    const e = this.e, p = this.sim.p, cam = e.camera;
    const on = (x: number, y: number) => x >= cam.x - 10 && x <= cam.x + cam.viewportWidth + 10 && y >= cam.y - 40 && y <= cam.y + cam.viewportHeight + 40;
    if (e.proto?.watch && e.watch?.seen && e.watch.phase === 'pass') {
      const from = e.watchFrom as Pt | undefined;
      return { cause: 'watcher', onScreen: from ? on(from.x, from.y) : null };
    }
    // (a cast animal in its act whose box is on him: the kit's eagle dives from its eye or its post, often more than 160 px from where the
    //  nearest-foe rule below looks, so its hits were counted 'other': ENG-WATCH, eagleGlance.test.ts holds the count)
    for (const m of (e.cast?.members ?? []) as any[]) if (m.s.phase === 'act' && touches(hurt(m.def, m.s), p, 20, 52)) return { cause: `foe:${m.e.type}`, onScreen: on(m.e.x, m.e.y) };
    let best: { e: any; d: number } | null = null;
    for (const m of e.enemies as any[]) {
      if (m.defeated) continue;
      const d = Math.hypot(m.x - p.x, (m.y ?? p.y) - p.y);
      if (d < 160 && (!best || d < best.d)) best = { e: m, d };
    }
    if (best) return { cause: `foe:${best.e.type}`, onScreen: on(best.e.x, best.e.y) };
    for (const h of e.hazards as any[]) if (Math.hypot(h.x - p.x, h.y - p.y) < 120) return { cause: `hazard:${h.type ?? 'thing'}`, onScreen: on(h.x, h.y) };
    for (const r of e.proto?.w4?.rocks ?? []) if (Math.abs(r.x - p.x) < 140) return { cause: 'rock', onScreen: on(r.x, p.y) };
    // (World 3's thorn vines: a lash within its reach, LV-14)
    for (const v of e.proto?.thorns ?? []) if (Math.abs(v.x - p.x) < v.reach + 80) return { cause: 'thorn', onScreen: on(v.x, v.bud) };
    if (e.w5) return { cause: 'silk', onScreen: true };
    return { cause: 'other', onScreen: null };
  }

  // ── looking at the ground ──

  private solid(q: Platform) {
    return !q.broken;
  }
  /** a floor under x near his feet (from a little above to `down` px below) */
  /**
   * The jump for the edge ahead: a double where he failed before (SpotMemory), and once Dot's double-jump tip has been on screen for his
   * read time (takeIn: learned 'double'), a double at a gap wider than one jump on his setting (Easy: a thumb that lets go at about 70%).
   * Before this the bot never doubled at a gap it had not missed, so a tip teaching the second jump could not change what it did.
   */
  /** the gaps he has missed (the floor he left and the way he went, `id:dir`): which side of the far floor he came down on, the last time */
  private missed = new Map<string, 'short' | 'over'>();
  /**
   * ONE GAP MISSED SHORT TEACHES THE NEXT (ENG-BOTS2, 12-22; DIRECT-56, 5-6's broken boughs). The narrowest gap he has come down short of:
   * from then on a gap as wide gets the second jump at once. He remembered a miss by its own gap only, so along a row of 150 px gaps he tried
   * the same short single at each, a heart a time; a person who fell short once gives the next one more. World 5's levels only: on the
   * stages before it the recorded runs stand as they are
   */
  private shortGap = Infinity;
  /** the lips (floor and way) he flew right over the next floor from with two jumps: one, from now on */
  private flownOver = new Set<string>();
  /** the lip he last gave two jumps because of a wider gap missed short (asWide): only that lesson is taken back, never another skill's */
  private wideFrom = '';
  private learnsWidths(): boolean {
    return (this.sim.stage as { config?: { worldIndex?: number } }).config?.worldIndex === 5;
  }
  /** the gap ahead is as wide as one he fell short of, and still one a single could cross (a wider one he reads by eye: a double, or a
   *  liana to catch half way, which a double flies past: 5-4's 325 px) */
  private asWide(here: Platform, dir: -1 | 1): boolean {
    if (this.shortGap === Infinity) return false;
    const w = this.gapPast(here, dir);
    return w >= this.shortGap - 8 && w <= reachJump(0, false);
  }
  /** the gap past the floor `here` going `dir` (px, to the nearest floor within 40 px of its height; Infinity: none within 600) */
  private gapPast(here: Platform, dir: -1 | 1): number {
    const lip = dir > 0 ? here.x + here.width : here.x;
    let gap = Infinity;
    for (const q of this.sim.platforms) {
      if (q === here || Math.abs(q.y - here.y) > 40) continue;
      const d = dir > 0 ? q.x - lip : lip - (q.x + q.width);
      if (d >= 5 && d < gap && d < 600) gap = d;
    }
    return gap;
  }
  /** (from World 5 on) the way goes on a step down across a gap that walking off the lip does not cross and a plain hop does: he hops it. Read as a
   *  plain drop, he ran off 5-7's bough toward one 95 px out and 55 down and fell under it, every lap (ENG-WATCH3's and DIRECT-57's find) */
  private walkOffShort(p: { x: number; y: number }, dir: -1 | 1, on: { x: number; y: number }): boolean {
    const here = this.floorAt(p.x, p.y, 6);
    if (!here || ((this.sim.stage as { config?: { worldIndex?: number } }).config?.worldIndex ?? 0) < EARLIER_WORLDS_FROM) return false;
    const lip = dir > 0 ? here.x + here.width : here.x;
    const to = this.sim.platforms.filter((q) => q !== here && !q.broken && q.type === 'solid' && q.y - p.y > 0 && q.y - p.y <= 130 && Math.abs(q.y - on.y) < 40 && (dir > 0 ? q.x : q.x + q.width) * dir > lip * dir)
      .sort((a, b) => ((dir > 0 ? a.x : a.x + a.width) - (dir > 0 ? b.x : b.x + b.width)) * dir)[0];
    if (!to) return false;
    const gap = ((dir > 0 ? to.x : to.x + to.width) - lip) * dir, b = { x: lip, y: p.y, vx: dir * PHYS.maxRun, vy: 0 };
    if (gap > reachJump(p.y - to.y, false) - ONTO.spare) return false;
    while (b.y < to.y) airStep(b, DT, dir);
    return (b.x - lip) * dir < gap + 4;
  }
  /** a floor past the lip, nearer than `gap`, that one plain jump comes down on: a step up (ONTO.up over his at most) or a
   *  step down (ONTO.down), its reach at that height to spare */
  private stepAhead(here: Platform, dir: -1 | 1, edgeX: number, gap: number): boolean {
    if (((this.sim.stage as { config?: { worldIndex?: number } }).config?.worldIndex ?? 0) < EARLIER_WORLDS_FROM) return false;
    return this.sim.platforms.some((q) => {
      const up = here.y - q.y, d = dir > 0 ? q.x - edgeX : edgeX - (q.x + q.width);
      return q.type === 'solid' && !q.broken && q !== here && (up > 40 ? up <= ONTO.up : up < -40 && up >= -ONTO.down) && d >= 5 && d < gap && d <= reachJump(up, false) - ONTO.spare;
    });
  }
  /** where he came back down past the height he jumped from (x), this flight: past there he drifts on under the far floor as he falls */
  private dropX: number | null = null;
  /** his single ended in a fall (a life, a put-back, down under the gap): short of the far floor, the gap's width is learned. Not from a
   *  double's miss (it has nothing more to give), nor from a gap past one jump (that he reads by eye: a double already) */
  private learnWidth(j: Jump | null): void {
    const x = this.dropX;
    if (!j || j.dir === 0 || x === null || !this.learnsWidths()) return;
    const g = this.ground, from = this.sim.platforms.find((q) => Math.abs(q.y - g.y) <= 8 && g.x >= q.x - LAND_HALF && g.x <= q.x + q.width + LAND_HALF);
    if (!from) return;
    const gap = this.gapPast(from, j.dir), lip = j.dir > 0 ? from.x + from.width : from.x;
    // (and two jumps that went right OVER the far floor teach him one is enough there: 5-3's step 92 px wide, 87 px out, flown over three times running
    //  because a wider gap before it had been missed short. ENG-WATCH3's find)
    if (j.kind === 'double') {
      const far = this.sim.platforms.find((q) => q !== from && Math.abs(q.y - from.y) <= 40 && Math.abs((j.dir > 0 ? q.x - lip : lip - (q.x + q.width)) - gap) < 1);
      if (far && this.wideFrom === `${from.id}:${j.dir}` && gap <= reachJump(0, false) && (x - (j.dir > 0 ? far.x + far.width : far.x)) * j.dir > 0) this.flownOver.add(`${from.id}:${j.dir}`);
      return;
    }
    // (a narrow gap missed is a weak tap from a stand, not a width: he doubled at every 60 px gap after it, over the shelf past it. ENG-W5H's find and cure)
    if (gap >= reachJump(0, false) / 2 && gap <= reachJump(0, false) && (x - lip) * j.dir < gap + LAND_HALF) this.shortGap = Math.min(this.shortGap, gap);
  }
  /** a jump over a gap ended under it, at `p`: short of the far floor's far end (into the gap or under that floor), or over it (missed) */
  private missSide(dir: -1 | 0 | 1, p: { x: number; y: number }): void {
    if (dir === 0) return;
    // (by his feet: at the very lip his middle is already past the floor's end)
    const g = this.ground, from = this.sim.platforms.find((q) => Math.abs(q.y - g.y) <= 8 && g.x >= q.x - LAND_HALF && g.x <= q.x + q.width + LAND_HALF);
    if (!from || p.y < from.y + 60) return;
    const lip = dir > 0 ? from.x + from.width : from.x;
    let far: Platform | null = null, gap = Infinity;
    for (const q of this.sim.platforms) {
      if (q === from || Math.abs(q.y - from.y) > 40) continue;
      const d = dir > 0 ? q.x - lip : lip - (q.x + q.width);
      if (d >= 5 && d < gap && d < 600) { gap = d; far = q; }
    }
    if (far) this.missed.set(`${from.id}:${dir}`, dir * (p.x - (dir > 0 ? far.x + far.width : far.x)) > 0 ? 'over' : 'short');
  }
  private jumpFor(p: { x: number; y: number }, dir: -1 | 0 | 1, here: Platform | null): 'single' | 'double' {
    // (told of the leaf: a miss is answered by the side it missed on, and remembered by its GAP (missSide): short of the far floor, more next
    //  time (a double); over it, never more (the gap's own read below). By the spot alone (SpotMemory, 60 px from the take-off) a press late
    //  off the lip was not found from where he decides the next one, 79 px back, and he took the same single short three times: 4-9 kid
    //  Normal 14 at the 380 px glide gap, x 27,950; and a miss over got a double, which goes further over. ENG-BOTS2)
    const side = here && dir !== 0 && this.leafKnown() ? this.missed.get(`${here.id}:${dir}`) : undefined;
    if (here && dir !== 0 && this.flownOver.has(`${here.id}:${dir}`)) return 'single';
    const plan = side === 'short' ? 'double' : side === 'over' ? 'single' : this.mem.plan(p.x, p.y);
    if (side === undefined && here && dir !== 0 && this.asWide(here, dir)) { this.wideFrom = `${here.id}:${dir}`; return 'double'; }
    if (plan === 'double' || !(this.learned.has('double') || this.who.knowsDouble) || !here || dir === 0) return plan;
    const edgeX = dir > 0 ? here.x + here.width : here.x;
    // (SKILLS.boardHop: a log drifting his way across the lip, a step down (river.ts LOG_DROP), is the floor the boarding hop is for
    //  (SKILLS.boardLog waits at the lip until a hop comes down on a log): where a single from here comes down on a log, it is a single.
    //  Read past it, as a piece that starts behind the edge, the gap was the next log's: 2-2 child Normal seed 36 stood at the lip with log
    //  79 under it, read the 214 px to log 80 as a double, flew over 79 and came down in the 72 px of water between them (x 20212;
    //  trace-27h.txt 9). Only where the single lands: with log 79 only 75 px out, middle Normal seed 17's single from a stand 35 px back
    //  came down 20 px past its front, in the water, where the gap read's double reached log 80 (x 20114; rule 28 for it, ENG-27h))
    if (SKILLS.boardHop && SKILLS.boardLog && here.type !== 'drift' && this.logAcross(here, dir) && this.singleLands(p, dir)) {
      if (HOP_TRACE.on) this.judge('boardHop', this.sim.platforms.filter((q) => q.type === 'drift' && !q.broken), [0], dir, this.who.hold[0], this.sim.p.vx, 0);
      return 'single';
    }
    let gap = Infinity;
    for (const q of this.sim.platforms) {
      if (q.broken || q === here || Math.abs(q.y - here.y) > 40) continue;
      const d = dir > 0 ? q.x - edgeX : edgeX - (q.x + q.width);
      // (a piece that starts at the edge itself carries the same ground on: not across a gap)
      if (d >= 5 && d < gap) gap = d;
    }
    const one = this.who.setting === 'easy' ? reachJumpHeld(0, false) : reachJump(0, false);
    // (from World 5 on: a landing nearer than that and higher than the 40 px this read looks at, which one jump comes up onto, is what he jumps for.
    //  (or a step down, more than 40 under: 5-7's bough 95 px out and 55 down, doubled over at every lap by a bot without the leaf.)
    //  Unread, 5-1's first bough, 75 px out and 50 up, was a 570 px gap to the next bank: he doubled right over it, three times, till he was put past
    //  it. ENG-W5C's find; Worlds 1 to 4 read as they were calibrated)
    if (gap > one && this.stepAhead(here, dir, edgeX, gap)) return 'single';
    // (SKILLS.fromTakeoff: a jump from a STAND over WATER is flown from where he stands, so the gap is read from there, his own ground to
    //  the lip included: he stood 165 px before a 133 px safe pond and took a single, eight splashes (2-7's toy, post Normal seed 5,
    //  x 6591), and stood 107 px back on a log toward the next 72 px past its front and fell in (post Normal seed 4, x 2749), ENG-27f.
    //  Narrowed to where that cause lives (rule 28, ENG-27g): counted on every jump it moved 183 of 360 of 2-3's rows and flipped child
    //  Normal seed 30 to a rescue (x 20968, castdiff-2-3-27f.txt). So only from a stand (under 10 px/s, as `standing` reads one): a
    //  running single carries farther than this lip read's 175 px (207 px from a press 70 px before the lip, flownArcs.ts single-hold
    //  from70, reach.md §2), and 2-3's running singles carried. Only over water (wetBetween, FIX-21's read), the two misses: a dry pit
    //  the same width is left to the lip read, as before. And only a run-up a single can carry: from farther back a single comes down on
    //  his own ground before the lip, so the gap is not this jump's (2-3, every tier: a stand 330 px before a 60 px pond))
    const stood = SKILLS.fromTakeoff && Math.abs(this.sim.p.vx) < 10 && gap < 600 && this.wetBetween(edgeX, edgeX + dir * gap) ? Math.max(0, (edgeX - p.x) * dir) : 0;
    const run = stood < one ? stood : 0;
    if (gap + run > one && gap < 600) return 'double';
    // (LEAF_LOW: told of the leaf, he reads a far side LOWER than his ledge too (the leaf's gaps on 4-2 come down a step on their far side,
    //  60 px): past a single's reach at that drop it is a double, and his leaf carries the rest. Read only by a bot that knows the leaf, so
    //  no stage before the leaf moves; ENG-42A P8: every tier took a single at 4-85's real gap, 480 px and 60 down, and came down in the moss)
    if (this.leafKnown()) {
      for (const q of this.sim.platforms) {
        const down = q.y - here.y;
        if (q.broken || q === here || down <= 40 || down > LEAF_LOW) continue;
        const d = dir > 0 ? q.x - edgeX : edgeX - (q.x + q.width);
        const reach = this.who.setting === 'easy' ? reachJumpHeld(-down, false) : reachJump(-down, false);
        if (d >= 5 && d < 600 && d + run > reach && !this.sim.platforms.some((o) => o !== here && !o.broken && Math.abs(o.y - here.y) <= 40 && (dir > 0 ? o.x - edgeX : edgeX - (o.x + o.width)) >= 5 && (dir > 0 ? o.x - edgeX : edgeX - (o.x + o.width)) < d)) return 'double';
      }
    }
    // (a tier bot reads a step up as well: the next ledge ahead over a single jump's height (about 108 px; 90 with his margin) gets a double)
    // (going down a tower, only where the way on rises ahead of him (wayRises): at a 97 px dip's lip with a bough 188 px over his floor
    //  and the way on level across the dip, the bough read as a step up; the child stood his time, pressed a standing double whose
    //  second press came after the flick's hop had landed, was steered back and went back up the vine, 8.7 s at the lip, 3-1 Normal 19,
    //  ENG-DARK box 21. That bough is the catch of the end over the dip, on every storey of the way down: 622 of them over 80 rolls)
    return this.who.knowsDouble && this.stepUp(here, dir) && this.wayRises(p) ? 'double' : 'single';
  }

  /** a step up is a way on only where the way rises: going down a tower (gen2.tower.flow 'down'), the route's points ahead of him, within
   *  a step up's read (stepUp: 260 px past the edge, 300 px from him), rise past a single's height with his margin (90 px) before they
   *  drop away (40 px under his feet); off a way down (or noLevelRead) every ledge over him is read as before */
  private wayRises(p: { x: number; y: number }): boolean {
    if (this.who.noLevelRead || (this.sim.stage as { gen2?: { tower?: { flow?: string } } }).gen2?.tower?.flow !== 'down') return true;
    const pts = this.prog.pts;
    for (let i = this.prog.cur; i < pts.length; i++) {
      const q = pts[i];
      if (Math.abs(q.x - p.x) > 300 || q.y > p.y + 40) break;
      if (p.y - q.y > 90) return true;
    }
    return false;
  }

  /** a log drifting `dir`'s way that crosses the lip of `here` (its back behind the lip, its front past it), a step down (6-40 px):
   *  SKILLS.boardHop's floor ahead */
  private logAcross(here: Platform, dir: -1 | 1): boolean {
    const edgeX = dir > 0 ? here.x + here.width : here.x;
    return this.sim.platforms.some((q) => q.type === 'drift' && !q.broken && q.drift?.dir === dir && q.y - here.y > 6 && q.y - here.y <= 40
      && (dir > 0 ? q.x < edgeX && q.x + q.width > edgeX : q.x + q.width > edgeX && q.x < edgeX));
  }

  /** W1_CAP (records only): a by-choice stand past W1's cap at game time t, x, with these logs in view */
  private capNote(t: number, x: number, drifts: Platform[]) {
    const t0 = this.edgeWait + 6, dur = t - t0, cycle = Math.max(0, ...drifts.map((q) => (q.drift ? driftCycle(q.drift) : 0)));
    const last = W1_CAP.rows[W1_CAP.rows.length - 1];
    if (last && last.t0 === t0) { last.dur = Math.max(last.dur, dur); last.cycle = Math.max(last.cycle, cycle); } else W1_CAP.rows.push({ t0, x, dur, cycle });
  }

  /** the gate's read (gateLands, ENG-27r) */
  private gateSees(q: Platform, at: (t: number) => number, x: number, y: number, dir: -1 | 1, h: DrawnHop, t0: number, vx0: number, margin: number, carry = 0): boolean {
    return this.gateAir(q, at, x, y, dir, h, t0, vx0, margin, carry) !== null;
  }
  /** the gate's read of the aimed flight's airtime (gateAirtime; null: it does not land with `margin`) */
  private gateAir(q: Platform, at: (t: number) => number, x: number, y: number, dir: -1 | 1, h: DrawnHop, t0: number, vx0: number, margin: number, carry = 0): number | null {
    return gateAirtime(q, at, x, y, dir, h, t0, vx0, margin, this.v2(), this.thumbAt(), this.flightOthers(), carry);
  }

  /** HOP_TRACE: a gate judged a hop: the first platform of `qs` the hop comes down on, at the first lag of `lags` that lands */
  private judge(site: string, qs: Platform[], lags: number[], dir: -1 | 1, hold: number, vx: number, carry: number, margin = 24, h?: DrawnHop) {
    if (!HOP_TRACE.on) return;
    const p = this.sim.p, rivers = (this.sim.stage as { rivers?: RiverZone[] }).rivers;
    // (the log's carry inside `vx`, as the gates sum it: the take-off adds it after his own steer, as the engine does)
    const cv = Math.abs(carry) < 400 ? carry : 0;
    // (a drawn hop, rule 28: judged as flown, at lag 0 from where he stands; the row carries its kind and hold)
    if (h) {
      for (const q of qs) {
        if (hopFlies(q, floatAt(rivers, q), p.x, p.y, dir, h, this.t, vx, margin, this.v2(), this.thumbAt(), this.flightOthers(), cv)) {
          this.judged = { site, q: q.id, t: this.t, x: p.x, hold: h.hold, lag: 0, kind: h.kind, on: this.sim.standingOn };
          return;
        }
      }
      // (ENG-27v: none with the gate's margin: where the engine catches the flown draw, by its own side catch (engine.ts onFloor, the
      //  centre past the end by up to 0.26 w on solid, DRIFT_CATCH.side on a log), on anything near; ENG-27q's red row: the double off
      //  log #68 came down on bank #66 6 px past its end, inside the catch, with no log or bank judged with the margin)
      const fo = this.flightOthers();
      for (const q of fo.list) {
        const side = q.type === 'drift' ? DRIFT_CATCH.side + (fo.easy ? DRIFT_CATCH.easySide : 0) : 0.26 + ASSIST.landSide * fo.assist;
        if (hopFlies(q, floatAt(rivers, q), p.x, p.y, dir, h, this.t, vx, -side * fo.w, this.v2(), this.thumbAt(), fo, cv)) {
          this.judged = { site, q: q.id, t: this.t, x: p.x, hold: h.hold, lag: 0, kind: h.kind, on: this.sim.standingOn };
          return;
        }
      }
      // (ENG-27r: the gate pressed on the aim; the flown draw, its thumb noise included, comes down on none of them: predicted a fall, q -2)
      this.judged = { site, q: -2, t: this.t, x: p.x, hold: h.hold, lag: 0, kind: h.kind, on: this.sim.standingOn };
      return;
    }
    for (const lag of lags) for (const q of qs) {
      if (hopLandsOn(q, floatAt(rivers, q), p.x + (p.vx + carry) * lag, p.y, dir, hold, this.t + lag, vx, margin, cv)) {
        this.judged = { site, q: q.id, t: this.t, x: p.x, hold, lag, on: this.sim.standingOn };
        return;
      }
    }
  }

  /** rule 28, the lead's ruling A (ENG-27p): standing on a river's bank (not a float) facing `dir`, the drifting logs near its edge
   *  (edgeWait's window: within 400 px of the edge, within 70 px of his feet), else null. NOT edgeWait's `near` read (a single held
   *  who.hold[0], lags 0..0.2): at 2-7 home middle Normal 2 x 15632 that read was false on the stand's press frame and he flew a double
   *  onto log #40. Draws nothing, moves nothing: the edge stand's gate and hopJudged's invariant read it */
  private edgeFloats(dir: -1 | 1): Platform[] | null {
    const p = this.sim.p;
    if (!p.grounded) return null;
    const here = this.floorAt(p.x, p.y, 6);
    if (!here || here.type === 'drift' || here.type === 'moving') return null;
    const edgeX = dir > 0 ? here.x + here.width : here.x;
    const drifts = this.sim.platforms.filter((q) => q.type === 'drift' && !q.broken && Math.abs(q.y - p.y) < 70 && Math.abs(q.x + q.width / 2 - edgeX) < 400);
    return drifts.length ? drifts : null;
  }

  /** SKILLS.floatSure (ENG-PLANT-c, the lead's packet: a refused hop leaves a WAY ON): at a log gate the drawn aim (his habit) was
   *  refused; the tier's own table (raceCandidates: his calibrated holds and doubles, no noise) is asked for the hop whose AIMED flight
   *  comes down on one of `targets` with `margin` soonest (racePick, as the race's honest middle picks), its thumb noise drawn at the
   *  press and flown (gateHop). A player who sees his hop will not reach presses harder; he never stands at a bank in reach until a
   *  rescue: 2-1 child Normal seed 1, refused twice at the far bank 28 px up (x 19,890), stood 6 s and 5 s as the log carried him back,
   *  rescued (candidate 2, ea573b4e4). null: no hop of his lands (a tier with no table, kid and adult, keeps the drawn aim only) */
  private tablePick(targets: Platform[], dir: -1 | 1, vx: number, margin: number, carry = 0): DrawnHop | null {
    const cands = raceCandidates(this.who);
    if (!cands.length || !targets.length) return null;
    const p = this.sim.p, t = this.t, rivers = (this.sim.stage as { rivers?: RiverZone[] }).rivers;
    const air = (c: DrawnHop): number | null => {
      let a: number | null = null;
      for (const q of targets) { const v = this.gateAir(q, floatAt(rivers, q), p.x, p.y, dir, c, t, vx, margin, carry); if (v !== null && (a === null || v < a)) a = v; }
      return a;
    };
    // (ENG-PLANT-CI, rule 28, SKILLS.reAim's honest aim: a player who sees his hop will not reach presses harder only once he has SEEN it
    //  refused, his reaction after the aim was drawn on this log; inside it the child keeps the aim (the gates' reAim decides after it).
    //  c3b drew the pick's thumb in the same frame as the refused aim: riverRide's honest-aim toy, phase 0, a re-draw 0.000 s apart, traced)
    if (this.aim.fresh(t)) return null;
    const pick = racePick(cands, air);
    if (!pick) return null;
    const drawn = this.drawHop(dir);
    this.aim.note(dir, t, drawn);
    return { ...pick, thumb: drawn.thumb };
  }

  /** a single pressed now from (p.x, p.y) comes down on a drifting log, where the log will be then (hopLandsOn): SKILLS.boardHop's test */
  private singleLands(p: { x: number; y: number }, dir: -1 | 1): boolean {
    const rivers = (this.sim.stage as { rivers?: RiverZone[] }).rivers;
    return this.sim.platforms.some((q) => q.type === 'drift' && !q.broken && hopLandsOn(q, floatAt(rivers, q), p.x, p.y, dir, this.who.hold[0], this.t, this.sim.p.vx));
  }

  /** water (a river or a pond, safe or not) anywhere between two x: FIX-21's read of a gap over a creek, and SKILLS.fromTakeoff's.
   *  (ENG-W6A: and gray water, open: he looked clean over a 60-112 px strip onto the root past it and walked in, the expert more often the
   *  narrower it was; 6-61's 79 lives) */
  private wetBetween(x0: number, x1: number): boolean {
    if (this.sim.stage.openWater?.some((w) => w.kind === 'gray' && w.x1 > Math.min(x0, x1) && w.x0 < Math.max(x0, x1))) return true;
    return ((this.sim.stage as { rivers?: Array<{ x0: number; x1: number }> }).rivers ?? []).some((rv) => rv.x1 > Math.min(x0, x1) && rv.x0 < Math.max(x0, x1));
  }

  /** a tier bot's read of a step up: a ledge ahead of the edge of `here` (within 260 px) over a single jump's height (90 px with margin) */
  private stepUp(here: Platform, dir: -1 | 1): boolean {
    const edgeX = dir > 0 ? here.x + here.width : here.x;
    for (const q of this.sim.platforms) {
      if (q.broken || q === here || q.type === 'bouncy') continue;
      const d = dir > 0 ? q.x - edgeX : edgeX - (q.x + q.width);
      // (from 150 px back over his own ground: a block standing on it, against his face, counts as well as a ledge past its end)
      if (d > -150 && d < 260 && here.y - q.y > 90 && here.y - q.y < 260) return true;
    }
    return false;
  }

  floorAt(x: number, y: number, down = 40): Platform | null {
    // (a top under the water is no floor to him: a cage's lift resting in its pool, 10 px under the surface, round 5 2-8, read as a
    // step down and was walked onto, a drowning, again and again; a person sees it is under water)
    // (the river is the one whose WATER the top is in, read by x and the top's y as the engine reads him, river.ts riverAt: read by x
    //  alone, a climb's river high up the stage put every branch under its window 'under water', 2,500 px down, so he saw no floor under
    //  him or ahead, jumped short of lips and ran off them in the landing's beat: 2-6's climb loop, R-165.390, BUILD-26p)
    const rivers = this.sim.stage.rivers;
    for (const q of this.sim.platforms) {
      if (!this.solid(q)) continue;
      const river = rivers?.length ? riverAt(rivers, x, q.y) : undefined;
      if (river && q.type !== 'drift' && q.y > river.surfaceY) continue;
      if (x >= q.x && x <= q.x + q.width && q.y >= y - 6 && q.y <= y + down && (!q.bed || q.tide === 'out' /* [ENG-W6TIDE] a sea floor while the sea is out */)) return q;
    }
    // (ENG-SWIM: clear water is a floor to him, gray never)
    if (this.sim.stage.tides) { const q = tideDeck(this.sim.stage as never, this.sim.platforms, x, y, down); if (q) return q; } // [ENG-W6TIDE]
    return this.sim.stage.openWater ? waterDeck(this.sim.stage as never, this.openPiece(), x, y, down) : null;
  }
  /** the face just in front of him (its height over his feet), or null */
  faceAhead(dir: -1 | 1, reach = 40): number | null {
    const p = this.sim.p;
    let best: number | null = null;
    for (const q of this.sim.platforms) {
      if (!this.solid(q) || q.type !== 'solid') continue;
      const near = dir > 0 ? q.x - (p.x + 22) : p.x - 22 - (q.x + q.width);
      if (near < -4 || near > reach) continue;
      if (q.y < p.y - 8 && q.y > p.y - 1200 && q.y + q.height > p.y - 4) {
        const h = p.y - q.y;
        if (best === null || h < best) best = h;
      }
    }
    return best;
  }
  /** how deep the dip he stands in is: the lower of the floors either side over him (px), or null */
  dipHere(): number | null {
    const p = this.sim.p;
    const top = (x: number) => {
      let y: number | null = null;
      for (const q of this.sim.platforms) if (this.solid(q) && x >= q.x && x <= q.x + q.width && q.y < p.y - 12 && q.y > p.y - 420) y = y === null ? q.y : Math.max(y, q.y);
      return y;
    };
    const l = top(p.x - 110), r = top(p.x + 110);
    if (l === null || r === null) return null;
    return Math.round(p.y - Math.max(l, r));
  }

  /**
   * Coming down over a small ledge or pad (under 220 px across), past its near quarter: he lets go of the steer to land on it (the
   * research's Channel 2: the lift-off then comes late, thumbify, so he may still run off its far side)
   */
  /** over a small landing, falling to it: 1 near its middle (let go of the steer), 2 past it (steer back), 0 not over one */
  private overSmall(dir: -1 | 0 | 1, leaving?: number): 0 | 1 | 2 {
    const p = this.sim.p;
    // (on a tower's stair of short steps he is already over the next step on the way up: he lets go there, as a thumb does, not at the
    // top of the arc; waiting for the fall carried him off a 100 px rotten step's far end at a run (1-4's crown, POLISH-1 11-13))
    const rising = p.vy < -60;
    if (dir === 0 || (rising && !this.onTower)) return 0;
    // (rising, only a step higher than the one he jumped from: the step under his take-off is behind him)
    const from = this.airFrom?.y ?? p.y;
    // (the strip just past a small landing's end where the engine still sets a falling foot on it (FORGIVE landPx) counts as over it: his
    //  middle crossing its end dropped the steer back a frame before the thumb's reversal arrived, so he came down on its last inch at a
    //  run and ran off (the wheel toy, sparse middle Easy v1, bucket #9 at 9.0 s; ENG-26t, R-165.398's lip family). Only while he comes
    //  down on it now, within two frames: a landing 40 px under him as he sails past its end is not where he lands (v2: steered back over
    //  bucket #9's strip, he fell short of #8 into the pond). Never a log's strip: on the river toy it did the ride skill's job (ENG-26t))
    const strip = FORGIVE[this.who.setting === 'easy' ? 'easy' : 'normal'].landPx;
    const now = Math.max(0, p.vy) * 2 * DT + 0.5 * PHYS.gravDown * (2 * DT) ** 2;
    for (const q of this.sim.platforms) {
      if (q.broken || q.width >= 220 || p.x < q.x - strip || p.x > q.x + q.width + strip || q.y < p.y - 2 || q.y > p.y + 140) continue;
      if ((p.x < q.x || p.x > q.x + q.width) && (q.y - p.y > now || q.type === 'drift' || !!q.drift)) continue;
      // (never the snap stone a snap hop leaves: he is going on, not back; ENG-25c)
      if (leaving !== undefined && q.id === leaving) continue;
      if (rising && q.y > from - 20) continue;
      // (a tier bot does not aim to land on a bounce mushroom: on w1-twin-mushroom-fork he steered back onto one until rescued)
      if (this.who.holdQ && q.type === 'bouncy') continue;
      const past = dir * (p.x - (q.x + q.width / 2));
      if (past > q.width * 0.15) return 2;
      if (past > -q.width * 0.25) return 1;
    }
    return 0;
  }

  /** how far the nearest bush at his level is (px), or null */
  bushNear(): number | null {
    const p = this.sim.p;
    let d: number | null = null;
    for (const b of this.e.proto?.bushes ?? []) {
      if (b.secret || b.hanging || Math.abs(b.y - this.ground.y) > 14) continue;
      const dd = Math.max(0, Math.abs(b.x + b.w / 2 - this.ground.x) - b.w / 2);
      if (d === null || dd < d) d = Math.round(dd);
    }
    return d;
  }

  /** what is at a spot, in words */
  /** a story panel is holding play now (engine.ts panelHolding, stagePanel.ts): the stage stands still for it */
  private storyHeld(): boolean {
    return !!(this.e as unknown as { panelHolding?: string | null }).panelHolding;
  }

  describe(dir: -1 | 1): { what: string; step: number | null; dip: number | null; puzzle: boolean } {
    const p = this.sim.p, e = this.e;
    const step = this.faceAhead(dir, 60);
    const dip = this.dipHere();
    const parts: string[] = [];
    const puzzle = this.nearPuzzle(p.x, 220);
    if (puzzle) parts.push(puzzle);
    if (step !== null) parts.push(`a ${Math.round(step)} px ${step <= 75 ? 'waist-high step' : step <= 110 ? 'chest-high step' : 'wall'} ahead`);
    if (dip !== null) parts.push(`in a dip ${dip} px deep`);
    if (!this.floorAt(p.x + dir * 50, p.y, 40)) {
      let top: number | null = null;
      for (const q of this.sim.platforms) if (this.solid(q) && p.x + dir * 70 >= q.x && p.x + dir * 70 <= q.x + q.width && q.y > p.y + 30 && q.y < p.y + 500) top = top === null ? q.y : Math.min(top, q.y);
      parts.push(top === null ? 'an open drop ahead' : `a drop of ${Math.round(top - p.y)} px ahead`);
    }
    const st = this.sim.stage as any;
    const river = riverAt(st.rivers as RiverZone[] | undefined, p.x + dir * 120, p.y);
    if (river) parts.push('water ahead');
    const foe = (e.enemies as any[]).find((m) => !m.defeated && Math.abs(m.x - p.x) < 200 && Math.abs(m.y - p.y) < 160);
    if (foe) parts.push(`a ${foe.type} near`);
    if (e.nearTreeVine) parts.push('a trunk beside him');
    if (this.sealed()) parts.push('the sealed shrine');
    const on = this.prog.target(p, 120);
    if (on && on.y < p.y - 60) parts.push(`the way on is ${Math.round(p.y - on.y)} px up`);
    else if (on && on.y > p.y + 60) parts.push(`the way on is ${Math.round(on.y - p.y)} px down`);
    if (p.hanging) parts.push('on a rope');
    if (p.climbing) parts.push('on a trunk');
    if (!parts.length) parts.push(p.grounded ? 'nothing in the way the bot can see' : 'in the air');
    return { what: parts.join(', '), step: step === null ? null : Math.round(step), dip, puzzle: !!puzzle };
  }

  /**
   * Fallen into a pit whose far wall is over any jump (1-6's moss pits under a liana: the far bank 225 px up, the pit's stair of 56 px
   * steps back up to the bank he swung from), he turns round and climbs back to the ledge the route left from, as a person does, and
   * tries the way on again (BUILD-16c, the lead's 11:43 AM ET ruling 11-14: he walked into the far wall until the 20 s rescue, so every
   * run read "rescued"). Only when he stands off the route, under it, with the way on over a double's rise (DOUBLE_RISE), and the way up
   * he can walk and hop (pitWayUp) starts back the other way: a dip he can hop out of forward is left forward, by the steer as before.
   * Returns the way to head (0: not climbing back).
   */
  /** the vine snake on liana `id` (`len` px) as the screen shows it now, if it is coming at his hands (`swingLength` px down): 'up' when
   *  it comes up from the foot under them (he climbs high), 'down' when it comes down from the anchor over them (he slides low); null
   *  when none shows or it is past him. Read from the snake piece's own place this step (vineSnakePiece.ts now[i]): what he can see */
  private snakeAhead(id: number, len: number, swingLength: number): 'up' | 'down' | null {
    const piece = ((this.e as unknown as { pieces?: Array<{ kind: string; vines?: Array<{ id: number }>; now?: SnakeNow[] }> }).pieces ?? []).find((q) => q.kind === 'vine-snake');
    const i = piece?.vines?.findIndex((v) => v.id === id) ?? -1;
    const n = i >= 0 ? piece!.now?.[i] : undefined;
    if (!n || !n.shown) return null;
    const hands = handsAlong(swingLength, len);
    // (its tell: reared at the end it starts from, head onto the vine; its trip: the part of it on the vine, the way its head leads)
    const on = onVine(n, len) ?? { from: n.head, to: n.head };
    if (n.dir < 0 && on.to > hands) return 'up';
    if (n.dir > 0 && on.from < hands) return 'down';
    return null;
  }

  /** OFF THE WAY, UNDER IT (ENG-WIND job 8, the lead 12-15: castBots re-plans on a let-down, for every level): a fall (or a ride) has set
   *  him on wood the way never crosses, the way on above him. Read only by the route's point, the way on was back up the face he fell
   *  from ('the way on is 260 px up') and he walked into it until rescued, every tier (4-3's room 7: off the crumbling shelf, 330 px short
   *  of bud r7b; the crumble toy). His way up is on his own wood: a bud (patience 'bud', which lifts the floor he stands on), the
   *  nearest: its x (null on the way, or with no bud on his wood). Standing at it, the bud's own wait (stillPlan) takes it from there.
   *  (Buds only: a climbing vine read the same way sent him up trunks off the way on 4-3's x 7,200-7,900, new rescues, step 3) */
  private offWayUp(p: { x: number; y: number }): number | null {
    if (this.who.noOffWayUp) return null;
    const feet = this.sim.platforms.filter((q) => !q.broken && q.type !== 'bouncy' && Math.abs(q.y - p.y) <= 4);
    const under = feet.filter((q) => p.x >= q.x - 24 && p.x <= q.x + q.width + 24);
    if (!under.length) return null;
    let lo = Math.min(...under.map((q) => q.x)), hi = Math.max(...under.map((q) => q.x + q.width));
    for (let grew = true; grew; ) {
      grew = false;
      for (const q of feet) if (q.x <= hi + 2 && q.x + q.width >= lo - 2 && (q.x < lo || q.x + q.width > hi)) { lo = Math.min(lo, q.x); hi = Math.max(hi, q.x + q.width); grew = true; }
    }
    const pts = this.prog.pts;
    if (this.prog.off(p) <= OFF_REANCHOR || pts.slice(this.prog.cur, this.prog.cur + 160).some((q) => !q.rope && Math.abs(q.y - p.y) <= 30 && q.x >= lo - 8 && q.x <= hi + 8)) return null;
    const ups: number[] = [];
    for (const s of (this.e.proto?.w4?.patience ?? []) as PatienceSpot[]) if (s.kind === 'bud' && Math.abs(s.y - p.y) < 26 && s.x1 >= lo && s.x0 <= hi) ups.push((s.x0 + s.x1) / 2);
    if (!ups.length) return null;
    return ups.reduce((m, x) => (Math.abs(x - p.x) < Math.abs(m - p.x) ? x : m));
  }

  /** a way DOWN (gen2.tower.flow 'down', ENG-W3a): which way to step off, -1 or 1: toward the first point of the way on that lies under
   *  him (the route drops off a ledge's end there, towerRoute.ts dropTo). 0 on any other stage, or when it is straight under him */
  private downEnd(p: { x: number; y: number }): -1 | 0 | 1 {
    const tower = (this.sim.stage as { gen2?: { tower?: { flow?: string } } }).gen2?.tower?.flow === 'down';
    const pts = this.prog.pts;
    // (the run of wood he stands on: the way on under it is no way off it. On wood that lies over the way on (a catch run on over the
    //  storey under it) the first point under him was straight under, and he stood there turning until rescued: he walks off the end
    //  where the way comes out from under his wood, ENG-DOWNBOT)
    const feet = this.sim.platforms.filter((q) => !q.broken && q.type !== 'bouncy' && Math.abs(q.y - p.y) <= 4);
    // (seeded from the wood under his feet, a half body either side of his middle: at the lip his middle is past the end, the run came
    //  out empty, and the answer flipped with each step, to and fro at a shelf's end, ENG-DOWNBOT)
    const under = feet.filter((q) => p.x >= q.x - 24 && p.x <= q.x + q.width + 24);
    let lo = under.length ? Math.min(...under.map((q) => q.x)) : p.x, hi = under.length ? Math.max(...under.map((q) => q.x + q.width)) : p.x;
    for (let grew = true; grew; ) {
      grew = false;
      for (const q of feet) if (q.x <= hi + 2 && q.x + q.width >= lo - 2 && (q.x < lo || q.x + q.width > hi)) { lo = Math.min(lo, q.x); hi = Math.max(hi, q.x + q.width); grew = true; }
    }
    // (OFF THE WAY, any stage (ENG-WIND job 8, the lead 12-15: 4-3's room 6, castBots re-plans on a let-down): a bud's ride has set him
    //  on wood the way never crosses, over it (a bud's lift to a petal shelf the route goes under; RIDE_REANCHOR_S, its height). The way on lies below, and its x lay
    //  under his wood, so he paced to and fro under that x and never walked off an end: rescued, every tier (the shade toy 4-31). Off
    //  the way, his wood's end toward the way is his way down, as on a down tower. Wood the way runs along is left as it was)
    this.offWayDown = false;
    if (!tower && (this.who.noOffWayDown || !this.rode || this.t - this.rode.t > RIDE_REANCHOR_S || Math.abs(p.y - this.rode.top) > 40 || !under.length || this.prog.off(p) <= OFF_REANCHOR || pts.slice(this.prog.cur, this.prog.cur + 160).some((q) => !q.rope && Math.abs(q.y - p.y) <= 30 && q.x >= lo - 8 && q.x <= hi + 8))) return 0;
    // (and at that end he steps off, as down a tower (the edge's `drops`): a jump off a petal shelf 260 px up carried him past the floor
    //  under it into the gap beyond, 4-3 child Easy 2's room 6, a rescue)
    if (!tower) this.offWayDown = true;
    // (a climb vine down from his wood's height is a way off it too: read as under his wood, he went for the far end of wall-to-wall
    //  wood and stood turning over the bottom storey, 'the way on is 93 px down')
    const downVines = this.sim.vines.filter((v) => v.vineType === 'tree_climb' && !v.off && Math.abs(v.topY - p.y) <= 20 && v.bottomY > p.y + 40);
    const offWood = (q: Pt) => q.x <= lo + 8 || q.x >= hi - 8 || downVines.some((v) => Math.abs(v.x - q.x) <= 12);
    // (the end of his wood a point off it lies past, the nearer one; 0 for a point at a climb vine down: lipEnd's note below)
    const endOf = (q: Pt): -1 | 0 | 1 => (this.who.noLipEnd || downVines.some((v) => Math.abs(v.x - q.x) <= 12) ? 0 : q.x - lo <= hi - q.x ? -1 : 1);
    for (let j = this.prog.cur; j < Math.min(pts.length, this.prog.cur + 160); j++) {
      if (pts[j].y <= p.y + 40 || !offWood(pts[j])) continue;
      const at = pts[j], dx = at.x - p.x;
      // (lipEnd: a point past an END of his wood is off that end however near his middle it lies: at the lip the engine stands him to STAND_SIDE
      //  past the end, his middle over the drop's first point (362 under a lip at 367), and read as straight under him (0) the steer
      //  dropped, he was turned back, and 4 px on it said the end again: to and fro at the lip for 22 s, the expert on Normal roll 15
      //  (367, y 7063), ENG-DARK box 24. Straight under him is a point over his own wood or a climb vine down)
      const d = dx > 8 ? 1 : dx < -8 ? -1 : endOf(at);
      // (a point at a climb vine down from his wood is a way off it where it stands, never a point under his run: read through the seam
      //  rule below, vine 18's foot (x 1055) past his own piece's end (#48 to 1029) but under his run (136-1280) sent him to the run's far
      //  end, the way on coming out past it (44, 8406); 85 px on, the route's own steer turned him back: to and fro 953-977 at the vine's
      //  top for 20 s, rescued, the kid on the 3-1 draft's Normal roll 32, ENG-LINE31-g. noVineDown is its plant)
      if (d === 0 || this.who.noSeamWalk || (!this.who.noVineDown && downVines.some((v) => Math.abs(v.x - at.x) <= 12))) return d;
      // (a hop across is no way down: his ledge runs on over every gap narrower than his body to a piece at his height (he cannot fall
      //  through one; the engine lands him within LAND_HALF of an edge), so a way-on point past his own piece's end but under that run
      //  is no way off that end. Read as a way down, the seam's two sides each pointed him at the point under it, and he walked back and
      //  forth over it, a dark rim each pass: 3-1 draft adult and kid Normal 32, 31 and 26 crossings, ENG-DARK. Then the steer keeps
      //  him the way he was going. A point under his own piece is left as it was)
      const end = this.ledgeEnds(p, d);
      if (!end || (at.x - end.own) * d <= 0 || (at.x - end.run) * d > 0) return d;
      // (then he steps off the end of the whole run (both ways over every seam) that the way on comes out from under: its first later
      //  point past either end. Kept the way he was facing, any other turn (a dark stop, the route's x) flipped him and the next pass
      //  kept the new facing: the adult Normal on roll 11 walked to and fro over a 13 px seam to a piece 13 px up 11 times, the way on
      //  dropping through it and out past the far end, ENG-DARK box 15. His facing only when the way on never comes out in reach)
      const back = this.who.seamByFacing ? null : this.ledgeEnds(p, d > 0 ? -1 : 1);
      if (this.who.seamByFacing) return this.sim.p.facing < 0 ? -1 : 1;
      const lo = Math.min(end.run, back ? back.run : p.x), hi = Math.max(end.run, back ? back.run : p.x);
      for (let k = j + 1; k < Math.min(pts.length, this.prog.cur + 160); k++) {
        if (pts[k].x < lo - 8) return -1;
        if (pts[k].x > hi + 8) return 1;
      }
      return this.sim.p.facing < 0 ? -1 : 1;
    }
    // (the way on straight UNDER his run, never coming out past it in reach (the route's end, the shrine, under wood that runs on to a
    //  side wall): no point above was off his wood, and with 0 the route's x held him over it, turning and hopping. Carried past the
    //  piece the way drops onto, the expert on Normal roll 15 landed on 826-1280 (y 11320) by the right wall with the shrine 347 px under
    //  it, and stood there until stranded (child and middle too, and Easy 27), ENG-DARK box 16. He steps off an OPEN end of the run (one
    //  his middle can pass before the side wall stops him), the one nearer the way on)
    const wayOn = this.who.noOpenEnd ? null : this.downPt(p);
    if (wayOn && wayOn.x >= lo - 8 && wayOn.x <= hi + 8) {
      const walls = (this.e as unknown as { walls?: { minX: number; maxX: number } }).walls;
      const openL = !walls || lo - LAND_HALF > walls.minX, openR = !walls || hi + LAND_HALF < walls.maxX;
      if (openL && openR) return wayOn.x - lo <= hi - wayOn.x ? -1 : 1;
      if (openL) return -1;
      if (openR) return 1;
    }
    return 0;
  }
  /**
   * Landed AHEAD on the way's own ground (a way down): run past the piece the way drops onto, he came down on the floor the way reaches
   * further on, under the point he was at. Followed by the nearest point, that point over his head pulled him up the trunk beside him,
   * and he climbed, ran off and fell back again until rescued: the middle on Normal 26 off 5 (y 1188) past 6 (224-460, y 1469) onto
   * 0-703 (y 1599), the way's floor 15 points on ('a trunk beside him, on a trunk', 6 rows of the 3-1 x40 on 89ef9a985), ENG-DARK box 16.
   * He is put at the first point ahead (of the next 80) on the run of wood he stands on (both ways over every seam, ledgeEnds), when the
   * point he was at is 60+ px over him and the way does not go under his floor before it
   */
  /** the floor he was put on the way at by landedAhead, and the point: walking it to that point he is not off the way */
  private aheadRun: { k: number; y: number; lo: number; hi: number } | null = null;
  private landedAhead(p: { x: number; y: number }): boolean {
    if (this.who.noLandAhead || (this.sim.stage as { gen2?: { tower?: { flow?: string } } }).gen2?.tower?.flow !== 'down') return false;
    const pts = this.prog.pts, cur = this.prog.cur;
    if (!pts.length || pts[cur].y >= p.y - 60) return false;
    const r = this.ledgeEnds(p, 1), l = this.ledgeEnds(p, -1);
    if (!r || !l) return false;
    for (let k = cur + 1; k < Math.min(pts.length, cur + 80); k++) {
      if (pts[k].y > p.y + 40) return false;
      if (Math.abs(pts[k].y - p.y) <= 4 && pts[k].x >= l.run && pts[k].x <= r.run) {
        if (!this.prog.ahead(k)) return false;
        this.aheadRun = { k, y: p.y, lo: l.run, hi: r.run };
        return true;
      }
    }
    return false;
  }
  /** going `d`: the end of the piece under his feet (`own`) and of the ledge it runs on into over every seam he walks over (`run`: a gap
   *  narrower than his body to a piece within a step of his height, STEP_UP.min); null: no piece under his feet */
  private ledgeEnds(p: { x: number; y: number }, d: -1 | 1): { own: number; run: number } | null {
    const at = (q: Platform, y: number) => this.solid(q) && q.type !== 'bouncy' && Math.abs(q.y - y) <= 8;
    const end = (q: Platform) => (d > 0 ? q.x + q.width : q.x);
    const first = this.sim.platforms.find((q) => at(q, p.y) && p.x >= q.x - LAND_HALF && p.x <= q.x + q.width + LAND_HALF);
    if (!first) return null;
    let cur: Platform = first;
    const own = end(cur);
    for (let n = 0; n < 40; n++) {
      const e = end(cur), y = cur.y, from: Platform = cur;
      const gap = (q: Platform) => ((d > 0 ? q.x : q.x + q.width) - e) * d;
      // (across the gap, a piece within a step he walks over (under STEP_UP.min, the rise a plain walk takes with no jump), not within 8 px:
      //  a 22 px gap to a piece 15 px lower was no seam to the 8 px test, and the adult Normal on rolls 6, 11 and 35 walked to and fro over
      //  it 17-30 times, the way on under the gap (ENG-DARK box 14))
      const next: Platform | undefined = this.sim.platforms.find((q) => q !== from && this.solid(q) && q.type !== 'bouncy' && Math.abs(q.y - y) < STEP_UP.min && gap(q) >= -1 && gap(q) < 2 * LAND_HALF && (end(q) - e) * d > 0);
      if (!next) break;
      cur = next;
    }
    return { own, run: end(cur) };
  }
  /** the way on's first point (of the next 80) that lies under him (40+ px down) */
  private downPt(p: { x: number; y: number }): Pt | null {
    const pts = this.prog.pts;
    for (let j = this.prog.cur; j < Math.min(pts.length, this.prog.cur + 80); j++) if (pts[j].y > p.y + 40) return pts[j];
    return null;
  }
  private pitWayBack(tgt: Pt | null): -1 | 0 | 1 {
    const p = this.sim.p;
    const toward = (q: Platform): -1 | 0 | 1 => {
      const x = Math.min(Math.max(p.x, q.x + 24), q.x + q.width - 24);
      return x > p.x + 4 ? 1 : x < p.x - 4 ? -1 : 0;
    };
    const cb = this.climbBack;
    if (cb) {
      // (a liana took him on the way back (its foot swinging back over the stair): the climb back is over and the route steers him on.
      // Kept, he held back on it and leapt back over the gone limb into the pit before, round and round: 1-6's gorge, castBots adult
      // Normal seed 4 and kid seed 3, six rescues each; ENG-16E, R-165.246)
      if (p.isVineSwinging) {
        this.climbBack = null;
        return 0;
      }
      if (p.grounded) {
        const on = this.floorAt(p.x, p.y, 6);
        const k = on ? cb.path.indexOf(on) : -1;
        // (up on the route's ledge, or 20 s gone: the route steers again)
        if (k === cb.path.length - 1 || this.t - cb.t > 20) {
          this.climbBack = null;
          return 0;
        }
        // (or out of the pit by another way, and on his way again: over it. Kept, he stood on the far bank he had been trying for and went back
        //  into the web for the stair, five times, till he was put past it: 5-4 at x 5,374. From World 5 on: the runs before it are calibrated)
        const at = this.prog.pts[this.prog.cur];
        if (k < 0 && on && at && Math.abs(at.y - on.y) <= 4 && at.x >= on.x && at.x <= on.x + on.width && ((this.sim.stage as { config?: { worldIndex?: number } }).config?.worldIndex ?? 0) >= EARLIER_WORLDS_FROM) {
          this.climbBack = null;
          return 0;
        }
        if (k >= 0) cb.dir = toward(cb.path[k + 1]) || cb.dir;
      }
      return cb.dir;
    }
    if (!tgt || !p.grounded || p.climbing || p.hanging || p.isVineSwinging || this.e.nearTreeVine) return 0;
    // (a way on within a double's rise is jumped for, unless it is a swinging liana's foot: that is no ledge, it is there for a moment of
    // its swing, and from a pit floor he jumped at it untimed. 1-6 Normal kid seed 5 under the first liana, its foot 179 px up: seven
    // jumps in 9 s to a rescue, the pit's stair beside him back to the bank he catches it from (ENG-16F, FT_TRACE 10.8-19.6))
    const onLiana = this.sim.vines.some((v) => (v.vineType === 'swing_liana' || v.isSwingingVine) && !v.off && !v.slip && vineAmp(v) > 0.05
      && Math.abs(tgt.x - v.x) <= (v.bottomY - v.topY) * Math.sin(vineAmp(v)) + 40 && tgt.y >= v.topY - 40 && tgt.y <= v.bottomY + 60);
    if (this.prog.off(p) < 120) return 0;
    // (the way the route travels from his place on it, not where its nearest point is: under the far wall that point is straight over him)
    const pts = this.prog.pts, i = this.prog.cur, run = pts[Math.min(i + 10, pts.length - 1)].x - pts[Math.max(i - 10, 0)].x;
    const ahead = run >= 0 ? 1 : -1;
    // (out of reach forward: the way on over a double's rise, OR the face in front of him over one. 1-7's SHORT liana pit is 179 px under
    //  the bank, so the route over it is inside a double, but its far wall is the perch 80 px over the bank: 259 px, and he stood facing
    //  it until the rescue (BUILD-17, 1-7 Easy seed 11; pitClimb.test.ts "shallow pit"))
    const face = this.faceAhead(ahead, 60);
    if (!onLiana && tgt.y > p.y - (DOUBLE_RISE + 10) && !(face !== null && face > DOUBLE_RISE + 10)) return 0;
    const from = this.floorAt(p.x, p.y, 6);
    const path = from ? this.pitWayUp(from) : null;
    if (!path) return 0;
    const dir = toward(path[1]);
    // (a climb that heads the way on is left to the steer, unless it climbs to a liana ahead: from the pit under the first liana the way
    // up to the next one runs forward under the crumbled limb, and the steer walked him into the far wall for 20 s; ENG-16I)
    if (dir === 0 || (dir === ahead && path[path.length - 1] !== this.catchAhead)) return 0;
    // (the same pit `tries3` times, no further on: a loop, as the same fall three times is (fallBacks); he is put past it)
    const n = (this.pitFalls.get(from!) ?? 0) + 1;
    this.pitFalls.set(from!, n);
    if (n >= this.tries3) {
      this.pitFalls.delete(from!);
      const note = { x: Math.round(p.x), y: Math.round(p.y), t: +this.t.toFixed(1), dur: 0, what: `fell into this pit ${n} times (its far wall ${Math.round(p.y - tgt.y)} px up)`, step: null, dip: null, puzzle: false, rescued: true };
      this.stuck.push(note);
      if (!this.rescue(note)) this.end = 'stranded';
      return 0;
    }
    this.climbBacks++;
    this.climbBack = { path, dir, t: this.t };
    // (fallen short off a liana, a few seconds ago: next time he hangs low, as a person tries the grip Dot showed)
    if (this.t - this.letGoAt < 5) this.learned.add('low');
    return dir;
  }

  /**
   * On a liana, the way on is the first route point past that liana's own swing (ENG-16F, R-165.246). A route point ON its swing (where
   * the route caught it, or a cut liana hanging inside it) passed under him as it swung him on, so the steer turned him back at the forward
   * end and the let-go went out facing back with no leap: 1-6 Normal kid seed 6, the gorge's first liana, its route point the cut liana's
   * foot 85 px behind the anchor (FT_FRAMES 247.5-248.4): he fell into the pit short of the creaky limb, twice, to a rescue. A person on a
   * liana looks at where it is taking him.
   */
  private pastLiana(p: PlayerState): Pt | null {
    const own = this.sim.vines.find((q) => q.id === p.swingVineId);
    if (!own) return this.prog.target(p);
    const reach = (own.bottomY - own.topY) * Math.sin(Math.max(vineAmp(own), 0.1)) + 40;
    // (a soldiers' hanging line (Vine.line, 4-4): the route's points along it lie at the ledges' height, ROPE_RISE under the lines and so
    //  110 px under its foot, never within 60: none read as on it, so it takes this rule only reaching that far. ENG-44A gave it a
    //  shortcut instead, the first route point 90 px from his place, and his place stays at the last line's end while he swings: on the
    //  forward swing that point was BEHIND him, he steered back and let go back onto the line he came from, then went west to a rescue
    //  (4-4 kid Normal 3, x 17,482, ENG-44C). The liana rule's own fault, ENG-16F's, all over again)
    const on = (q: Pt) => Math.abs(q.x - own.x) <= reach && q.y <= own.bottomY + (own.line ? ROPE_RISE : 60) && q.y >= own.topY - 40;
    const pts = this.prog.pts;
    // (where the route crosses this liana, from his place on the route on: a liana the route does not cross steers as before)
    let i = this.prog.cur;
    while (i < pts.length && !on(pts[i])) i++;
    if (i >= pts.length) return this.prog.target(p);
    for (; i < pts.length; i++) if (!on(pts[i])) return pts[i];
    return this.prog.target(p);
  }

  /**
   * Near the end of his ledge with a liana on the way ahead to catch, the catch is his own act (null: not here, the steer as before; {}:
   * stand and watch it swing; a press). A liana swings itself (physics.ts, the self-swing), its foot 180 px either way, so a jump at it
   * as it swings away falls short into the pit under it (the kid's short flick, 1-6 Easy seed 1: three misses, no grab, BUILD-16c). He
   * flies the hop he can make from where he stands, as the engine flies it (hopCatches: airStep, his own flick's hold, the engine's cut),
   * after his thumb's lag, and presses when the engine's own catch (canGrabSwing on the vines' clock) takes him on the way; the hop is
   * held toward the liana (Jump.liana: never steered back onto a small landing below). A liana no moment of whose swing his hop from
   * here catches: on to the lip, then the steer's own jump. 4 s is the most he waits. Measured on 1-6 seeds 1-6: these hops catch 99%
   * (adult) and 85-89% (kid) of the time.
   */
  /** the press he makes, held (s): his own hold, and on the phone's touch layer never under its minimum (RunOptions.realInput) */
  private pressHold(): number {
    const own = this.who.hold[0];
    const real = this.opts.realInput;
    return real ? touchHeld(own, real === true ? MIN_TOUCH_JUMP_HOLD_MS : real) : own;
  }

  /**
   * SKILLS.dropOnLog: on liana `v`, hung over a log river, would a let-go now (after his thumb's lag) MISS the logs? Read as the engine
   * plays it: the swing where it will be on the vines' clock, its leap (timedLaunch), the air tick with the engine's turn (airStep), the
   * logs where they will be on their own clock as his feet come down through their top inside the river's window (margin 12 px in from a
   * log's end); past the water on the far bank is a landing too. Not over a log river: never waits.
   */
  /** his press, made now, reaches the engine on the drum's ONE (a bar of game time: the court's liana swings the bar, its ONE where its
   *  clock is a whole bar, tempo.ts layTempo), his thumb's lag (its middle) ahead of it: the frame whose press lands on ONE */
  private onOne(v: Vine): boolean {
    const P = vinePeriod(v), clock = (this.e as unknown as { vineClock: number }).vineClock + pressIn(this.who.thumb[0]);
    return ((clock % P) + P) % P < DT;
  }

  private dropWaits(v: Vine, dir: -1 | 1, t: number): boolean {
    const rivers = this.sim.stage.rivers ?? [];
    const r = rivers.find((q) => q.speed > 0 && !q.open && lianasOver([v], q).length);
    if (!r) return false;
    const logs = this.sim.platforms.filter((q) => q.type === 'drift' && q.drift && onRiver(q.drift, r) && !q.broken);
    if (!logs.length) return false;
    // (his press comes after his thumb's lag, drawn about thumb[0] (decide): he lets go only when the press lands at the lag's middle and
    //  half a spread either side, as a person aims for the middle of the moment, never its edge)
    const [mid, sd] = this.who.thumb;
    return [mid, Math.max(0, mid - sd / 2), mid + sd / 2].some((lag) => this.dropMisses(v, dir, t, lag, r, logs, rivers));
  }

  /** the drifting log `q` is on a river with a liana hung over it (ENG-24's skills' ground) */
  private lianaRiver(q: Platform): boolean {
    return !!q.drift && (this.sim.stage.rivers ?? []).some((r) => r.speed > 0 && r.x0 === q.drift!.x0 && lianasOver(this.sim.vines, r).length);
  }

  /** liana `v` hangs over a log river with logs on it (SKILLS.dropOnLog's ground) */
  private overLogs(v: Vine): boolean {
    return (this.sim.stage.rivers ?? []).some((q) => q.speed > 0 && !q.open && lianasOver([v], q).length && this.sim.platforms.some((d) => d.type === 'drift' && d.drift?.x0 === q.x0));
  }

  /** does a let-go of liana `v` pressed `lag` s from now miss the logs of river `r` (dropWaits)? The press as the engine plays it: the
   *  let-go of that moment of the swing at his grip (physics.ts pressLaunches: the sweet spot's leap, a press a beat late leaping from the
   *  sweet spot, a beat early waiting for it), the one gen2's drop judge flies (riverLay lianaDrops) */
  private dropMisses(v: Vine, dir: -1 | 1, t: number, lag: number, r: RiverZone, logs: readonly Platform[], rivers: readonly RiverZone[]): boolean {
    const clock = (this.e as unknown as { vineClock: number }).vineClock;
    const p = this.sim.p;
    const vlen = v.bottomY - v.topY;
    const grip = Math.min(1, (p.swingLength ?? vlen) / vlen);
    const key = `${v.id}:${grip.toFixed(2)}:${vinePeriod(v)}`;
    let L = this.launches.get(key);
    if (!L) this.launches.set(key, (L = pressLaunches(v, grip)));
    // (the frame order: the press he decides on now reaches the engine with the next frame's pad, whose step moves both clocks on first)
    const at0 = pressIn(lag);
    const P = vinePeriod(v), mod = (x: number) => ((x % P) + P) % P, ph = mod(clock + at0);
    let l = L[0];
    for (const q of L) if (Math.min(Math.abs(mod(q.pt) - ph), P - Math.abs(mod(q.pt) - ph)) < Math.min(Math.abs(mod(l.pt) - ph), P - Math.abs(mod(l.pt) - ph))) l = q;
    if (dir < 0) return true;
    const b = { x: l.x, y: l.y, vx: l.vx, vy: l.vy };
    // (flown as the drop judge flies it, the jump held: a flick lands the same within a point, swingLog.ts)
    const top = logs[0].y, bankTop = top - LOG_DROP;
    const leaves = t + at0 + (l.t - l.pt);
    for (let i = 1; i < 90; i++) {
      const prev = b.y;
      airStep(b, DT, dir, true);
      if (b.vy < 0) continue;
      const inWindow = b.x >= r.x0 && b.x <= r.x1;
      // (the far bank: his middle well onto it, 16 px past its lip; one just past the lip met the bank's face and fell, catch toy v3)
      if (!inWindow && prev <= bankTop + 14 && b.y >= bankTop) return b.x < r.x1 + 16;
      if (inWindow && prev <= top + DRIFT_CATCH.drop && b.y >= top) {
        const at = leaves + i * DT;
        return !logs.some((q) => { const x = floatAt(rivers, q)(at); return b.x > x + 12 && b.x < x + q.width - 12; });
      }
      if (b.y > top + 60) return true;
    }
    return true;
  }

  /**
   * SKILLS.vineFromLog: standing on a drifting log under a liana hung over its river ahead (never the one he just left), does a jump now
   * (after his thumb's lag, the log's carry his) catch it where it will be? Then the press.
   */
  private vineFromLog(p: RealPlay['p'], dir: -1 | 1, t: number): Pad | null {
    if (!p.grounded) return null;
    const here = this.sim.platforms.find((q) => q.id === this.sim.standingOn);
    if (!here?.drift) return null;
    const d = here.drift;
    // (over the river's water, its tail too: SKILLS.vineOverTail. Never the liana he just left, a let-go onto a log under it, except one
    //  over the tail: no let-go from it lands on a log, so a log under it means a let-go that fell short, a splash-back or a life, and he
    //  tries it again as a person does; kept as 'just left', he rode into the tail to the 1200 s cap, castBots 2-4 child seed 8, ENG-24g)
    const end = SKILLS.vineOverTail ? riverEnd(d) : d.x1;
    const v = this.sim.vines.find((q) => (q.vineType === 'swing_liana' || q.isSwingingVine) && !q.off && !q.slip && (q.id !== this.swungOn || (SKILLS.vineOverTail && q.x >= d.x1))
      && q.x > d.x0 && q.x < end && dir * (q.x - p.x) > -30 && dir * (q.x - p.x) < 420);
    if (!v) return null;
    const rivers = this.sim.stage.rivers;
    const carry = ((floatAt(rivers, here)(t + DT) - floatAt(rivers, here)(t)) / DT) * RIDE.keep.x;
    const clock = (this.e as unknown as { vineClock: number }).vineClock;
    // (the press after his thumb's lag, drawn from the thumb's gauss (decide): it must catch at every lag of the thumb's whole spread (CI-12;
    //  it was the middle and half a spread either side, as dropWaits aims; a press at the middle alone missed it on the catch toy, middle
    //  Normal variant 5)
    const [mid, sd] = this.who.thumb;
    const hold = this.pressHold();
    // (and taken off while still on the log: walking on as the press came, he stepped off its front end into the water, catch toy v3)
    // (he stands while the press comes (pending.still): flown from where the log carries him, at his speed now and at a stand)
    // (the press's frame order: hopAim, ENG-285b)
    // (CI-11, rule 28, the lead's ruling: the standing press flown as the engine plays it. Its first frames unsteered while his thumb
    //  still travels (thumbify drops the steer until travelUntil / driftUntil; from a stand a turn from lastSteer -dir arms more): every
    //  count he can play, from the travel already running (the still frames before the press put lastSteer at 0) to steerFrom's (the
    //  turn armed too). Its hold as pressed: startJump flies it single, held exactly `hold` (standHold), and the engine holds the press's
    //  own frame too (age 0: frames with (i - 1) * DT < hold held; hopFrame's i * DT < hold + DT). 2-4 kid Easy 35 on CI-10: judged
    //  free 0 and hold 0.16 (cut at frame 5); flown free 2 and a drawn 0.097 (cut at frame 4), never in reach of liana #4, in the water)
    const frees = (lag: number): number[] => {
      const tp = t + Math.round(hopAim(lag).off / DT) * DT;
      const n = (from: number) => Math.max(0, Math.ceil((from - tp) / DT - 1e-6));
      return [...new Set([n(Math.max(tp, this.travelUntil, this.driftUntil)), n(this.steerFrom(dir, t))])];
    };
    const catches = (lag: number) => [p.vx, 0].every((vx) => {
      const aim = hopAim(lag);
      const x = p.x + (vx + carry) * aim.off, lx = floatAt(rivers, here)(t + aim.off);
      // (a tailed river's log is under past the painted end at x1: no floor to take off from there, SKILLS.vineOverTail)
      const under = SKILLS.vineOverTail && !!d.tail && x > d.x1 - 10;
      return x > lx + 10 && x < lx + here.width - 10 && !under
        && frees(lag).every((free) => hopCatches(v, x, p.y, dir, hold + DT, clock + aim.clock, vx + carry, free, carry));
    });
    // (CI-12, the lead's ruling (b): judged over the thumb's whole spread (thumbLags), the lags decide draws from. The three lags mid and
    //  mid -+ sd/2 covered 56% of the kid's draws: 2-4 kid Easy 19 at t 97.700 on CI-11, judged 'catches' at take-off 0.067 / 0.100 /
    //  0.133 s, drew 0.033 s (a frame before the earliest judged), took off at 0.033 and came down on log #74, never in reach of liana #6)
    const lags = thumbLags([mid, sd]);
    // (SKILLS.runUp, ENG-PLANT-g: a run-up he is on (sent last frame, this log); else none)
    const running = SKILLS.runUp && !!this.runUp && this.runUp.id === here.id && t - this.runUp.t < DT * 1.5;
    this.runUp = null;
    if (!running && !lags.every(catches)) {
      // (SKILLS.runUp, ENG-PLANT-g: from a stand a PERFECT thumb catches 2-4's tailed-river liana 0 of ~560 frames; a running jump off the
      //  same log catches it (2-4 adult Normal 6, 52 of 541 frames; main crossed by an unjudged full-run leap). The hop he can make is
      //  judged: a run along the log (groundStep, his own thumb lag and spread on the run press and the jump press, the take-off still on
      //  the log and before a tailed river's x1 - 10), then a jump, catches it at all three lags: he runs. Else the stand and hop-back stay)
      // (and with the steer held from now, as the bot plays it (no lag on a steer from a stand, thumbify): judged from a stand alone, the
      //  next frame's judge on the run refused it and he flickered run / stand / run on #104 (2-4 adult Normal 6 on candidate 15, t 147.27-
      //  147.47) until his let-go ran him off the front, x 24,872)
      if (!SKILLS.runUp || !this.runUpCatches(p, dir, here, v, lags, carry, hold, clock, t, false) || !this.runUpCatches(p, dir, here, v, lags, carry, hold, clock, t, true)) return null;
      this.runUp = { id: here.id, t };
      return side1(dir);
    }
    if (running) {
      // (on the run-up: the press now, judged at his running speed, the run kept through his thumb's lag (no pending.still)); else
      //  on while a later press catches; else the stand and hop-back stay)
      if (!this.runUpCatches(p, dir, here, v, lags, carry, hold, clock, t, true)) {
        // (a run-up given up: a stop he means (a bare stand, let go: thumbify, R-165.465), and inside
        //  his run-out of the front he pulls the thumb back (a turn drops the press at once), as the landing stop does (c9); a bare null
        //  fell to a stand his let-go ran on, off #104's front (2-4 adult Normal 6 on candidate 15, x 24,872))
        const front = dir > 0 ? here.x + here.width : here.x;
        if (dir * (front - p.x) < this.runOut()) return side1((-dir) as -1 | 1);
        return {};
      }
      if (!lags.every((lag) => this.runPress(p.x, p.vx, 0, lag, p, dir, here, v, carry, hold, clock, t))) {
        this.runUp = { id: here.id, t };
        return side1(dir);
      }
      this.runUpHold = { hold, t };
      this.standHold = null;
      this.pressJudged = true;
      const go = this.decide(dir, 'single', true, side1(dir));
      this.pressJudged = false;
      if (this.pending) this.pending.judged = true;
      return go;
    }
    // (judged here: decide's immediate press (a lag under half a frame) reaches startJump now, so the flag is up for it too; candidate
    //  10 marked only the queued press and 2-4 adult Normal 6 had two liana presses refused, x 21,600 and 24,700, UNJUDGED)
    this.pressJudged = true;
    this.standHold = { hold, t };
    const out = this.decide(dir, 'single', true, {});
    this.pressJudged = false;
    // (ENG-PLANT-e: a judged catch, so startJump's one-gate check (no unjudged hop off a carrier) lets it through when it comes;
    //  without it candidates 5-9 refused every liana hop off a log, and the tailed river's only way on was gone)
    if (this.pending) { this.pending.still = true; this.pending.judged = true; }
    return out;
  }

  /**
   * SKILLS.runUp (vineFromLog): a jump decided `s0` s from now at (x0, vx0) (x0 as if the log stood still), pressed after his thumb's
   * `lag` with the run held through it (groundStep): taken off still on the log (10 px in, never past a tailed river's x1 - 10) and
   * catching liana `v`?
   */
  private runPress(x0: number, vx0: number, s0: number, lag: number, p: RealPlay['p'], dir: -1 | 1, here: Platform, v: Parameters<typeof canGrabSwing>[2], carry: number, hold: number, clock: number, t: number): boolean {
    const rivers = this.sim.stage.rivers;
    const at = floatAt(rivers, here), d = here.drift!;
    const aim = hopAim(lag);
    const b = { x: x0, y: p.y, vx: vx0, vy: 0 };
    // (c25: his steer only from steerFrom (the thumb's travel and slip still to run): before it he brakes on the log and flies the
    //  hop's first frames unsteered, as thumbify drops them; 2-4 kid Easy 35 flew on the carry alone, judged 'held from now')
    const from = this.steerFrom(dir, t), n = Math.round(aim.off / DT);
    for (let j = 0; j < n; j++) groundStep(b, DT, t + s0 + j * DT >= from - 1e-6 ? dir : 0);
    const when = t + s0 + aim.off;
    const free = Math.max(0, Math.ceil((from - (t + s0 + n * DT)) / DT - 1e-6));
    const x = b.x + at(when) - at(t), lx = at(when);
    const under = SKILLS.vineOverTail && !!d.tail && x > d.x1 - 10;
    return x > lx + 10 && x < lx + here.width - 10 && !under && hopCatches(v, x, p.y, dir, hold, clock + s0 + aim.clock, b.vx + carry, free, carry);
  }

  /**
   * SKILLS.runUp (vineFromLog): does a run along this log, then a jump, catch liana `v` at every lag of `lags`? One plan (run k frames,
   * then press), flown at each lag of `lags`, his thumb's lag and spread on both presses: from a stand the run press comes after the lag
   * (braking meanwhile), on the run (`running`) it is held now; then k frames of run on the log, then the jump press after the lag
   * (runPress). Some k at which every lag catches.
   */
  private runUpCatches(p: RealPlay['p'], dir: -1 | 1, here: Platform, v: Parameters<typeof canGrabSwing>[2], lags: number[], carry: number, hold: number, clock: number, t: number, running: boolean): boolean {
    const rivers = this.sim.stage.rivers;
    const at = floatAt(rivers, here), d = here.drift!;
    const from = this.steerFrom(dir, t);
    const runs = lags.map((lag) => {
      const b = { x: p.x, y: p.y, vx: p.vx, vy: 0, s: 0 };
      for (let f = running ? 0 : Math.round(hopAim(lag).off / DT); f > 0; f--) { groundStep(b, DT, 0); b.s += DT; }
      return b;
    });
    for (let k = 0; k < 45; k++) {
      const on = runs.map((b) => {
        const x = b.x + at(t + b.s) - at(t), lx = at(t + b.s);
        return x > lx + 10 && x < lx + here.width - 10 && !(SKILLS.vineOverTail && !!d.tail && x > d.x1 - 10);
      });
      if (!on.some(Boolean)) return false;
      if (on.every(Boolean) && runs.every((b, i) => this.runPress(b.x, b.vx, b.s, lags[i], p, dir, here, v, carry, hold, clock, t))) return true;
      // (c25: the run press steers only from steerFrom: the thumb still travelling, he brakes)
      for (const b of runs) { groundStep(b, DT, t + b.s >= from - 1e-6 ? dir : 0); b.s += DT; }
    }
    return false;
  }

  /**
   * SKILLS.runUp, c25 (the lead's GO, rule 28: the judged hop is the hop flown): the game time from which a steer `dir` wanted at `t`
   * reaches the stick: the thumb's travel still to run (travelUntil: a turn already made; a turn this want makes now, from lastSteer the
   * other way, arms (2 * 16 + driftPx) / thumbSpeed, as thumbify does) and any slip already drawn (driftUntil). 2-4 kid Easy 35 on c24: a
   * run / pull-back / run flicker on log #48 left travelUntil at 47.711 when the judge pressed at 47.567 'with the steer held from now';
   * he flew on the log's carry alone and came down in the water short of swing #4.
   */
  private steerFrom(dir: -1 | 1, t: number): number {
    const turn = !this.figTap && this.lastSteer === -dir ? t + (2 * 16 + this.driftPx) / this.who.thumbSpeed : -1;
    return Math.max(t, this.travelUntil, this.driftUntil, turn);
  }

  private lianaWait(dir: -1 | 1): Pad | null {
    const p = this.sim.p;
    const here = p.grounded ? this.floorAt(p.x, p.y, 6) : null;
    // (never off a drifting log under a liana over its river: its front end is no ledge to wait at (it moves), and a vine from a log is
    //  SKILLS.vineFromLog's (ENG-24))
    if (SKILLS.vineFromLog && here?.drift && this.lianaRiver(here)) return null;
    const edgeX = here ? (dir > 0 ? here.x + here.width : here.x) : NaN;
    // (160 px out: from a run he slides about 75 px once the steer is let go, and from 70 px he slid off the lip, BUILD-16c's toy)
    const dist = here ? dir * (edgeX - p.x) : Infinity;
    const near = here && dist < 160 && !this.floorAt(edgeX + dir * 24, p.y, 40);
    const pts = this.prog.pts;
    const v = near
      ? this.sim.vines.find((q) => (q.vineType === 'swing_liana' || q.isSwingingVine) && !q.off && !q.slip && dir * (q.x - edgeX) > -40 && dir * (q.x - edgeX) < 360
        && q.bottomY >= p.y - 140 && q.topY < p.y - 100 && pts.some((r) => Math.abs(r.x - q.x) < 60 && r.y >= q.topY && r.y <= q.bottomY + 60))
      : undefined;
    if (!v || this.lianaWaitT > 4) {
      if (!near) this.lianaWaitT = 0;
      return null;
    }
    const clock = (this.e as unknown as { vineClock: number }).vineClock;
    const lag = this.who.thumb[0];
    // (held as the press is played: never under the touch layer's minimum, as vineFromLog's, pressHold)
    const hold = this.pressHold();
    // (the hop he can make from where the press lands, after his thumb's lag: does the engine's catch take him on the way? KID and
    // ADULT never let go of a held steer (thumbify, R-165.59), so they cannot stand and wait: on the run, the press is the only choice,
    // and they keep running to the lip unless it is now. The press's frame order: hopAim, ENG-285b)
    const from = (x: number, t0: number, vx = p.vx) => hopCatches(v, x, p.y, dir, hold, t0, vx);
    // (the steer held while the press comes, pending: run on as the engine runs him, physics.ts groundStep)
    const aim = hopAim(lag);
    const run = { x: p.x, y: p.y, vx: p.vx, vy: 0 };
    for (let f = Math.round(aim.off / DT); f > 0; f--) groundStep(run, DT, dir);
    if (dir * (edgeX - run.x) >= 0 && from(run.x, clock + aim.clock, run.vx)) {
      this.lianaWaitT = 0;
      this.lianaHop = true;
      return this.decide(dir, 'single', true, {});
    }
    if (!this.who.holdQ) return dist > 20 ? side1(dir) : null;
    const per = vinePeriod(v);
    let any = false;
    for (let i = 0; i < 24 && !any; i++) any = from(p.x, clock + (per * i) / 24);
    if (!any) {
      // (no moment of its swing is caught from here: on toward the lip, a step at a time from a stand (braking between), and from the
      // lip the steer's own jump)
      if (dist <= 30) return null;
      return Math.abs(p.vx) < 60 ? side1(dir) : {};
    }
    this.lianaWaitT += DT;
    return {};
  }

  /**
   * The way up out of a pit over the stage's ledges, with plain hops only (a step up to JUMP_RISE - 8 px, a step down, a gap of 90 px or
   * less), from the ledge he stands on to the nearest ledge higher than it that the route walks on or that a liana on the route can be
   * caught from: the ledges in order, or null.
   */
  private pitWayUp(from: Platform): Platform[] | null {
    const pts = this.prog.pts;
    const P = this.sim.platforms.filter((q) => !q.broken && q.width >= 40 && q.type !== 'bouncy' && q.type !== 'moving' && q.type !== 'drift' && !q.push && Math.abs(q.x - from.x) < 2400);
    // (back on the way: a ledge the route walks on; failing that (a creaky limb crumbled, 1-6's creaky landing: the pit's stair tops out
    // under the next liana with no bank left), a ledge a liana on the route can be caught from by the hop he makes (hopCatches, at some
    // moment of its swing). The nearest catch ledge first was a low stair step he could not reach the liana from: he jumped, missed and
    // fell back in, three times, rescued (BUILD-16c: most of the Normal kid's pit falls))
    const lianas = this.sim.vines.filter((v) => (v.vineType === 'swing_liana' || v.isSwingingVine) && !v.off && !v.slip)
      .filter((v) => pts.some((r) => Math.abs(r.x - v.x) < 60 && r.y >= v.topY && r.y <= v.bottomY + 60));
    const walked = (q: Platform) => q.y < from.y - 60 && pts.some((r) => r.x >= q.x && r.x <= q.x + q.width && Math.abs(r.y - q.y) < 12);
    // (how many of 24 moments of a liana's swing his hop off the lip catches: he climbs to the ledge it is caught from most often, as a
    // person climbs to the top of a stair under a liana, not the first step that catches it at some moment. 1-6 Normal adult seed 1, the
    // gorge: the second step caught gl2 at 14 of 48 moments, the top one at 29; he hopped from the second three times and was rescued, ENG-16F)
    const catches = (q: Platform, of = lianas) => q.y < from.y - 60 ? Math.max(0, ...of.map((v) => {
      const d: -1 | 1 = v.x >= q.x + q.width / 2 ? 1 : -1;
      const lip = d > 0 ? q.x + q.width - 12 : q.x + 12;
      const per = vinePeriod(v);
      let n = 0;
      for (let i = 0; i < 24; i++) if (hopCatches(v, lip, q.y, d, this.who.hold[0], (per * i) / 24, 0)) n++;
      return n;
    })) : 0;
    const prev = new Map<Platform, Platform>();
    const seen = new Set<Platform>([from]);
    const reached: Platform[] = [];
    let line: Platform[] = [from];
    while (line.length) {
      const next: Platform[] = [];
      for (const a of line) {
        for (const b of P) {
          if (seen.has(b)) continue;
          const rise = a.y - b.y;
          const gap = Math.max(0, b.x - (a.x + a.width), a.x - (b.x + b.width));
          if (rise > JUMP_RISE - 8 || rise < -300 || gap > 90) continue;
          seen.add(b);
          prev.set(b, a);
          reached.push(b);
          next.push(b);
        }
      }
      line = next;
    }
    let goal = reached.find(walked);
    // (a liana further along the route than the one he last swung on, caught from a ledge of this pit at a quarter of its swing or more,
    // beats a walk back to a ledge the route reaches before it: the creaky limb crumbled under him, and since soft-pit floors join under a
    // perch (ENG-16H pitFloorJoin) the pit past it is open to the pit before, so the walk back led him to the first liana again and off the
    // limb again, three times, to a rescue (castBots 1-6 Normal kid 33 of 40, the creaky landing and the gorge; ENG-16I). A person in
    // that pit climbs the stair and jumps for the next liana over its top step (pitClimb.test.ts "crumbled creaky limb")
    const along = (x: number, y0: number, y1: number) => pts.findIndex((r) => Math.abs(r.x - x) < 60 && r.y >= y0 && r.y <= y1 + 60);
    const last = this.sim.vines.find((v) => v.id === this.swungOn);
    const lastAt = last ? along(last.x, last.topY, last.bottomY) : -1;
    if (goal && lastAt >= 0) {
      const goalAt = Math.max(-1, ...pts.map((r, i) => (r.x >= goal!.x && r.x <= goal!.x + goal!.width && Math.abs(r.y - goal!.y) < 12 ? i : -1)));
      const on = lianas.filter((v) => v !== last && along(v.x, v.topY, v.bottomY) > Math.max(lastAt, goalAt));
      let most = 5, ahead: Platform | undefined;
      if (on.length) for (const q of reached) { const n = catches(q, on); if (n > most) { most = n; ahead = q; } }
      if (ahead) goal = ahead;
    }
    this.catchAhead = goal && goal !== reached.find(walked) ? goal : null;
    if (!goal) {
      let most = 0;
      for (const q of reached) {
        const n = catches(q);
        if (n > most) { most = n; goal = q; }
      }
    }
    if (!goal) return null;
    const path = [goal];
    for (let q = prev.get(goal)!; q !== from; q = prev.get(q)!) path.unshift(q);
    path.unshift(from);
    return path;
  }


  /** a puzzle room or a piece Dot teaches near x */
  nearPuzzle(x: number, within: number): string | null {
    const e = this.e;
    const y = this.sim.p.y;
    for (const room of e.kit?.rooms ?? []) if (x > room.box.x0 - within && x < room.box.x1 + within && y > room.box.y0 - 40 && y < room.box.y1 + 40) return `the puzzle "${room.spec.id.replace(/-\d+$/, '')}"`;
    const w4 = e.proto?.w4;
    for (const k of w4?.knots ?? []) if (x > k.x0 - within && x < k.x1 + within && Math.abs(k.ground - y) < 60) return "Dot's knot";
    for (const s of w4?.patience ?? []) if (x > s.x0 - within && x < s.x1 + within && Math.abs(s.y - y) < 60) return `a still spot (${s.kind})`;
    for (const q of this.sim.platforms as Array<Platform & { pushSaved?: unknown }>) if ((q.push || q.pushSaved) && x > q.x - within && x < q.x + q.width + within) return 'a thing to push';
    for (const m of w4?.monkeys ?? []) if (m.job === 'trade' && Math.abs(m.x - x) < within) return "the capuchin's trade";
    return null;
  }

  private sealed(): boolean {
    const st = this.sim.stage as any;
    const exit = (this.sim.collectibles as any[]).find((c) => c.type === 'exit_totem');
    // (shut only by a great bud (patience.ts; no goal short): a bud to wait with, not a sealed door, for a sloth who knows to stand still
    //  with it, STILL_SKILL; one in shade will never open, and that is a sealed door)
    if (exit?.isLocked && STILL_SKILL.wait && !(exit.missing > 0) && this.budHolds()) return false;
    return !!exit?.isLocked && Math.abs(this.sim.p.x - st.exitTotemX) < 90;
  }

  /** a great bud holds the shrine shut, and it can still open (not in shade) */
  private budHolds(): boolean {
    const w4 = this.sim.w4 as unknown as { exitShut(): string | null; shaded(i: number): boolean } | null;
    const spots: PatienceSpot[] = this.e.proto?.w4?.patience ?? [];
    return !!w4 && w4.exitShut() !== null && spots.some((s, i) => s.kind === 'bud' && s.exit && !w4.shaded(i));
  }

  /** how far the nearest thing a topic is about is from him (null: no such things to measure) */
  private far(topic: TopicId | undefined): boolean | null {
    if (!topic) return null;
    const p = this.sim.p, e = this.e;
    const xs: Pt[] = [];
    const things: Partial<Record<TopicId, () => void>> = {
      vine: () => this.sim.vines.forEach((v) => xs.push({ x: v.x, y: (v.topY + v.bottomY) / 2 })),
      trunk: () => this.sim.vines.forEach((v) => xs.push({ x: v.x, y: (v.topY + v.bottomY) / 2 })),
      rope: () => (this.sim.ropes as any[]).forEach((r) => xs.push({ x: (r.x0 + r.x1) / 2, y: r.y ?? p.y })),
      foe: () => (e.enemies as any[]).forEach((m) => !m.defeated && xs.push(m)),
      bush: () => (e.proto?.bushes ?? []).forEach((b: any) => xs.push({ x: b.x + b.w / 2, y: b.y })),
      puzzle: () => (e.kit?.rooms ?? []).forEach((room: any) => xs.push({ x: (room.box.x0 + room.box.x1) / 2, y: room.box.y1 })),
      petal: () => (this.sim.collectibles as any[]).forEach((c) => !c.collected && (c.type === 'flower' || c.type === 'leaf') && xs.push(c)),
      cage: () => (this.sim.collectibles as any[]).forEach((c) => !c.collected && c.type === 'cage' && xs.push(c)),
      log: () => this.sim.platforms.forEach((q) => q.push && xs.push({ x: q.x + q.width / 2, y: q.y })),
    };
    const f = things[topic];
    if (!f) return null;
    f();
    if (!xs.length) return true;
    let d = Infinity;
    for (const q of xs) d = Math.min(d, Math.hypot(q.x - p.x, (q.y - p.y) * 0.8));
    return d > 400;
  }

  /**
   * LEAD-THE-LINE (LINE_SKILL.leadLine): at a flood's fork, once its clock runs, he reads the low road's water once; when the line can't
   * make it (the time left is under the rear-most one's tail-off of the rest of the low road) the way on goes round by the high road.
   */
  private floodRoad(p: PlayerState): void {
    const c = (this.e as unknown as { floodClock: FloodClock | null }).floodClock;
    const fp = this.e.follow as FollowPlay | null | undefined;
    if (this.roadRead || !c || !fp || c.at === undefined || !p.grounded) return;
    const low = c.f.waters.find((w) => w.deep);
    if (!low?.deep) return;
    const dir: 1 | -1 = low.deep.near.x < low.x0 ? 1 : -1;
    const [edge, far] = dir > 0 ? [low.x0, low.x1] : [low.x1, low.x0];
    const tops = this.sim.platforms.filter((q) => q.type === 'solid' && !q.pad && !q.broken && q.y < low.lip - 1).map((q) => ({ x: q.x, w: q.width, y: q.y, h: q.height, q }));
    const road = highRoad(tops, { x0: low.x0, x1: low.x1, from: { x: edge, y: low.lip }, to: { x: far, y: low.lip } }, FLOOD_STEP, FLOOD_HOP);
    if (road.faults.length || !road.chain.length) return;
    const nearOf = (q: { x: number; w: number }) => (dir > 0 ? q.x : q.x + q.w);
    const farOf = (q: { x: number; w: number }) => (dir > 0 ? q.x + q.w : q.x);
    const fork = nearOf(road.chain[0]);
    // (at the fork: on the near bank, a stride and a half before the roads part, not yet past it)
    const before = (fork - p.x) * dir;
    if (before > FORK_READ || before < 0 || Math.abs(p.y - low.lip) > 20) return;
    this.roadRead = true;
    // (his road from here is the way's own, the low road, unless the read below sends him round: the high road's pieces are the other's)
    this.otherRoad = new Set(road.chain.map((t) => t.q));
    if (!LINE_SKILL.leadLine) return;
    const left = c.f.close - (c.since((this.e as unknown as { gameTime: number }).gameTime) ?? 0);
    const going = fp.line.filter((f) => f.state === 'follow' || f.state === 'join');
    const tail = going.length ? Math.min(...going.map((f) => f.x * dir)) * dir : p.x;
    const rate = c.f.tailOff > 0 ? c.f.px / c.f.tailOff : Infinity;
    if (left >= ((far - tail) * dir) / rate) return;
    // (they can't make it: round by the high road, its pieces' tops every 24 px)
    const pts: Pt[] = [];
    for (const q of road.chain) for (let x = nearOf(q); (farOf(q) - x) * dir >= 0; x += 24 * dir) pts.push({ x, y: q.y });
    this.prog.reroute(this.prog.cur, fork, farOf(road.chain[road.chain.length - 1]), dir, pts);
    // (round by the high road: the other road is the low road's own pieces, laid under the banks within its span)
    this.otherRoad = new Set(this.sim.platforms.filter((q) => q.y > low.lip + 1 && q.x >= low.x0 - 1 && q.x + q.width <= low.x1 + 1));
  }

  /**
   * CAGE_SKILL (any world's cage, by its data): a cage a puzzle kit does not hold, in his reach at his height ahead (PUNCH), or hung up the
   * climbing vine at whose foot he stands (CLIMB): he stops (on the vine: up to it first), waits his tier's hesitation, and punches until
   * it opens (its cageHp), a press at a time at his own swap gap; then on (down the vine first). His blow's reach is the engine's own:
   * engine.ts strike, the cage's 48 x 52 box against fight.ts sweptBox (on the ground a cage 10-85 px ahead of him at his height; from a
   * climbing vine 0-80 px above him: proved through the Pad's punch, InputEngine.triggerTouchPunch, ENG-CAGE). Null: no cage his business.
   */
  private cagePlan(p: PlayerState, t: number, fdir: -1 | 1, side: (d: -1 | 0 | 1) => Pad): Pad | null {
    if (!CAGE_SKILL.punch) {
      this.cageAim = null;
      return null;
    }
    const kit = this.e.kit as { holdsCage?: (c: unknown) => boolean } | null | undefined;
    type CageItem = { id: number; x: number; y: number; type: string; collected: boolean };
    const shut = (c: CageItem) => c.type === 'cage' && !c.collected && !kit?.holdsCage?.(c);
    const cages = (this.sim.collectibles as unknown as CageItem[]).filter(shut);
    const aim = this.cageAim;
    // (opened from a vine: down it to its foot, then on, and the trunk let be a moment so the way on does not take him back up it)
    if (aim?.down) {
      if (p.climbing) return { down: true };
      this.cageAim = null;
      this.trunkIgnoreUntil = t + 2;
      return null;
    }
    // (p.y is his feet: stood on a floor, p.y is the floor's top)
    const feet = p.y;
    /** the climbing vine a cage hangs up, too high to punch from the ground (CLIMB) */
    const postOf = (c: CageItem) => (CAGE_SKILL.climb ? this.sim.vines.find((v) => !v.isSwingingVine && v.vineType !== 'swing_liana' && vineReaches(c.x - v.x) && c.y > v.topY && c.y < v.bottomY - 60) : undefined);
    let c = aim ? cages.find((q) => q.id === aim.id) : undefined;
    if (aim && !c) {
      // (it opened: on, down the vine first when he is on one)
      if (aim.vineX !== null && p.climbing) {
        this.cageAim = { ...aim, down: true };
        return { down: true };
      }
      this.cageAim = null;
      return null;
    }
    if (!p.grounded && !p.climbing) return null;
    // (a blow lands on the cage at this place of his: the engine's strike box (p.x + 4 to p.x + 78 the way he faces) against the cage's
    // 48 px box, a margin inside it either side; either way he faces on a vine)
    const onGround = (q: CageItem) => {
      const d = (q.x - p.x) * p.facing;
      return d > -8 && d < 80 && q.y - p.y > -50 && q.y - p.y < 40;
    };
    const onVine = (q: CageItem) => vineReaches((q.x - p.x) * p.facing) && p.y - q.y > 0 && p.y - q.y < 65;
    if (!c) {
      // (a cage ahead at his height, on his way (or one just behind him he has walked or hopped past), or one up the vine he is at)
      c = cages.find((q) => {
        const ahead = (q.x - p.x) * fdir;
        if (p.grounded && ahead > -60 && ahead < 140 && q.y - p.y > -50 && q.y - p.y < 40) return true;
        const v = postOf(q);
        return !!v && Math.abs(v.x - p.x) < 140 && Math.abs(v.bottomY - feet) < 40 && (v.x - p.x) * fdir > -40;
      });
      if (!c) return null;
      const v = postOf(c);
      this.cageAim = { id: c.id, at: Infinity, vineX: v && c.y - p.y < -50 ? v.x : null, down: false };
    }
    const a = this.cageAim!;
    const toward: -1 | 1 = c.x >= p.x ? 1 : -1;
    let there = false;
    if (a.vineX !== null) {
      if (!p.climbing) {
        // (to the post's foot, then up it: holding up at a climbing vine catches it)
        if (Math.abs(a.vineX - p.x) > 14 && !this.e.nearTreeVine) return side(a.vineX > p.x ? 1 : -1);
        return { up: true };
      }
      if (p.y - c.y >= 50) return { up: true };
      if (p.y - c.y < 5) return { down: true };
      there = onVine(c);
    } else {
      if (!p.grounded) return null;
      there = onGround(c);
      // (not yet where his blow reaches it: a step toward it; carried past it by his thumb's late lift, he turns to face it)
      if (!there) return side(toward);
    }
    if (!there) return {};
    // (stood at it: his own hesitation first, then a tap at a time, never right on top of a jump press)
    if (a.at === Infinity) a.at = t + this.who.hesitate;
    if (t < a.at || t - this.lastPress < this.swapGap) return {};
    a.at = t + 0.2 + between(this.r, this.who.swap);
    this.lastPress = t;
    return { punch: true };
  }

  /** FERN_SKILL: a glinting fern ahead at his height, its thing not found: beside it, his hesitation, hold down till it is found */
  private fernPlan(p: PlayerState, t: number, fdir: -1 | 1, side: (d: -1 | 0 | 1) => Pad): Pad | null {
    if (!FERN_SKILL.search) return null;
    const e = this.e as unknown as { currentStage: { searchFerns?: Array<{ x: number; y: number; holds: string }> }; fernRuns: Array<{ glint: number }>; fernThings: Array<{ collected: boolean } | undefined> };
    const ferns = e.currentStage.searchFerns;
    if (!ferns?.length) return null;
    let a = this.fernAim;
    if (a && e.fernThings[a.i]?.collected) {
      this.fernAim = null;
      return null;
    }
    if (!p.grounded) return null;
    if (!a) {
      const i = ferns.findIndex((f, k) => f.holds === 'thing' && !e.fernThings[k]?.collected && e.fernRuns[k].glint > 0.5 && Math.abs(f.y - p.y) < 26 && (f.x - p.x) * fdir > -60 && (f.x - p.x) * fdir < 160);
      if (i < 0) return null;
      a = this.fernAim = { i, at: Infinity };
    }
    const dx = ferns[a.i].x - p.x;
    if (Math.abs(dx) > FERN.stand && !p.ducking) return side(dx > 0 ? 1 : -1);
    if (a.at === Infinity) a.at = t + this.who.hesitate;
    if (t < a.at) return {};
    return { down: true };
  }

  /** the World 4 capuchins in play (w4Play.ts): their data, their states, the fruit trees and their fruit's states; null: none */
  private capsNow(): { ms: Capuchin[]; ss: CapState[]; trees: FruitTree[]; fruit: Array<{ state: string }> } | null {
    const w4 = this.sim.w4 as unknown as { w4: { monkeys?: Capuchin[]; fruit?: FruitTree[] }; monkeys: CapState[]; fruit: Array<{ state: string }> } | null;
    if (!w4?.w4.monkeys?.length) return null;
    return { ms: w4.w4.monkeys, ss: w4.monkeys, trees: w4.w4.fruit ?? [], fruit: w4.fruit };
  }

  /** KEEP_SKILL hide: a horn lookout watching the floor he is on: veil to veil while it is turned away; in cover, or to cover, while it
   *  watches. Null: no horn lookout his business (the route goes on) */
  private hidePlan(p: PlayerState, t: number, fdir: -1 | 1, side: (d: -1 | 0 | 1) => Pad): Pad | null {
    if (!KEEP_SKILL.hide || !this.learned.has('hide') || !p.grounded) return null;
    const c = this.capsNow();
    if (!c) return null;
    const k = c.ms.findIndex((m, j) => !!m.horn && !c.ss[j].fumbled && Math.abs(m.horn.ground - p.y) < 30 && p.x > (m.x0 ?? 0) - KEEP_BOT.before && p.x < (m.x1 ?? 0));
    if (k < 0) return null;
    const m = c.ms[k], st = c.ss[k];
    const w4 = this.sim.w4 as unknown as { w4: { falls?: Waterfall[] }; sendBacks: number; scoot: unknown };
    // (sent back behind the water (w4Play.ts sendBack): the cover he had set off for is behind him now; he waits there, as a player does)
    if (w4.scoot || w4.sendBacks !== this.hideSent) {
      this.hideSent = w4.sendBacks;
      this.hideGo = null;
    }
    const veils = (w4.w4.falls ?? []).filter((w) => w.veil && w.x + w.width > (m.x0 ?? 0) && w.x < (m.x1 ?? 0));
    const inCover = veils.some((w) => inFall(w, p.x, p.y, 64)) || p.x < (m.x0 ?? 0) - 10;
    // (the next cover the way on: the next veil's near edge, or past the stretch's end)
    const ahead = veils.filter((w) => (fdir > 0 ? w.x > p.x : w.x + w.width < p.x)).sort((a, b) => (a.x - b.x) * fdir)[0];
    const nextAt = ahead ? (fdir > 0 ? ahead.x + 12 : ahead.x + ahead.width - 12) : fdir > 0 ? (m.x1 ?? 0) + 20 : (m.x0 ?? 0) - 20;
    const need = Math.abs(nextAt - p.x) / KEEP_BOT.walk + KEEP_BOT.spare;
    // (set off for a cover: he keeps going to it (its bristle gives him the time to get there); a slow thumb turning back each time it
    // looked round never got across, child seeds 2, 10, 11)
    if (this.hideGo !== null) {
      if ((this.hideGo - p.x) * fdir > 0) return null;
      this.hideGo = null;
    }
    if (awayLeft(m, t, st) >= need) {
      this.hideGo = nextAt;
      return null;
    }
    // (in a veil, he waits at its FAR side, the start of his next dash, as a person does: stopped at its near edge, 4-8's floor V had a
    //  dash of 609 px to the next veil (17153 -> 17762), need 3.98 s against the lookout's 4.0 s turn-away read a frame in (3.97 s): the
    //  kid on Easy 39 stood there 37 s to a rescue, the page's own player went through (ENG-BOTS1 job 5). The far side is still in its
    //  cover (w4Play.ts noteCover, inFall: strictly inside the veil) by his run-on after he lets go (runOut), never short of its middle:
    //  12 px in, the child's late lift-off ran him 47 px out of the veil's far side into the open, 4-8 child Easy 22 at x 17,305)
    const mine = veils.find((w) => inFall(w, p.x, p.y, 64));
    if (mine) {
      const far = fdir > 0 ? Math.max(mine.x + mine.width / 2, mine.x + mine.width - 12 - this.runOut()) : Math.min(mine.x + mine.width / 2, mine.x + 12 + this.runOut());
      if ((far - p.x) * fdir > 6) return side(fdir);
    }
    if (inCover) return {};
    // (out in the open with no time: the nearest cover, either way)
    const near = veils.map((w) => w.x + w.width / 2).sort((a, b) => Math.abs(a - p.x) - Math.abs(b - p.x))[0];
    if (near === undefined) return null;
    if (looking(m, t, st) || Math.abs(near - p.x) / KEEP_BOT.walk < need) return side(near > p.x ? 1 : -1);
    return null;
  }

  /** KEEP_SKILL fruit: a gatekeeper ahead, not eating: knock its fruit down from outside its watch, and wait till it goes to eat */
  private keeperPlan(p: PlayerState, t: number, fdir: -1 | 1, side: (d: -1 | 0 | 1) => Pad): Pad | null {
    if (!KEEP_SKILL.fruit) return null;
    const c = this.capsNow();
    if (!c) return null;
    const eating = (k: number) => c.ss[k].mode === 'eat' || c.ss[k].mode === 'lured';
    let a = this.keeperAim;
    if (a && (eating(a.i) || t > a.until)) {
      this.keeperAim = null;
      return null;
    }
    if (!a) {
      if (!p.grounded || !this.learned.has('fruit')) return null;
      const i = c.ms.findIndex((m, k) => {
        const ahead = (c.ss[k].x - p.x) * fdir;
        return m.job === 'lookout' && m.stair !== undefined && Math.abs(m.y - p.y) < 30 && ahead > -20 && ahead < KEEP_BOT.ahead && !eating(k);
      });
      if (i < 0) return null;
      const m = c.ms[i];
      const tree = c.trees.findIndex((f) => Math.abs(f.ground - m.y) < 1 && Math.abs(f.x - m.x) < CAP.lure);
      if (tree < 0) return null;
      a = this.keeperAim = { i, tree, at: Infinity, until: t + KEEP_BOT.tree };
    }
    // (knocked down: he stands still while it goes for it)
    if (c.fruit[a.tree]?.state !== 'hang') return {};
    const m = c.ms[a.i], f = c.trees[a.tree];
    if (!p.grounded) return {};
    // (his blow lands on the fruit from here, facing it (the engine's: 40 px ahead and 40 up, within 70 px of the fruit; 60 kept), out of
    // the lookout's watch: a blow; else to the stand beside the tree outside its watch, the nearer side, and turned to face it)
    // (one side of the tree, kept: under the fruit itself the way to face it flips at every step, and a kid's thumb turned him for ever)
    const outside = (x: number) => x < (m.x0 ?? m.x) || x > (m.x1 ?? m.x);
    const stand = [f.x - 45, f.x + 45].filter(outside).sort((u, v) => Math.abs(u - p.x) - Math.abs(v - p.x))[0] ?? f.x - 45 * fdir;
    const face: -1 | 1 = f.x >= stand ? 1 : -1;
    const off = (f.x - p.x) * face;
    const lands = Math.hypot(p.x + face * 40 - f.x, p.y - 40 - f.y) < 60;
    // (placed once well inside his reach, he stays placed while the blow still lands: the step that turns him to face it moves him a
    // few px, and a hard edge sent him back and forth across it for ever, adult seed 7 and kid seed 8)
    a.placed = outside(p.x) && lands && off <= 90 && (a.placed ? off >= -10 : off >= 10);
    if (!a.placed) return side(stand > p.x ? 1 : -1);
    if (a.at === Infinity) a.at = t + this.who.hesitate;
    if (p.facing !== face) return side(face);
    // (his hesitation over, the blow comes on the first frame he faces it: a kid's thumb turned him back and forth inside his swap gap
    // and the blow never came, kid seed 8)
    if (t < a.at) return {};
    a.at = t + 0.2 + between(this.r, this.who.swap);
    this.lastPress = t;
    return { punch: true };
  }

  /** STILL_SKILL: a patience spot ahead at his height, not full and not in shade: onto its middle, then no thumb till it is full */
  /** DOOR_SKILL: the door the route goes through next (within its next 40 points), walked into and taken with Up; null when none is near */
  private doorPlan(p: PlayerState, side: (d: -1 | 0 | 1) => Pad): Pad | null {
    if (!DOOR_SKILL.use || !p.grounded) return null;
    const doors = (this.sim.stage as { spire?: { doors?: SpireDoor[] } }).spire?.doors;
    if (!doors?.length) return null;
    const pts = this.prog.pts;
    let at: { x: number; y: number } | null = null;
    for (let i = this.prog.cur; i < Math.min(pts.length, this.prog.cur + 40); i++) if (pts[i].door) { at = pts[i]; break; }
    if (!at) return null;
    const d = doors.find((q) => q.to !== null && Math.abs(q.x - at!.x) < 2 && q.y === at!.y);
    if (!d || Math.abs(p.y - d.y) > 2 || Math.abs(p.x - d.x) > 260) return null;
    if (Math.abs(p.x - d.x) <= DOOR.half - 8) return { up: true };
    return side(p.x < d.x ? 1 : -1);
  }
  /** between his feet and `x` at his height, a gap he cannot walk over: a stretch as wide as his body with nothing within a step to stand on */
  private gapTo(p: { x: number; y: number }, x: number): boolean {
    const d = x > p.x ? 1 : -1;
    let open = 0;
    for (let u = p.x; (x - u) * d > 0; u += 4 * d) {
      open = this.floorAt(u, p.y - 26, 58) ? 0 : open + 4;
      if (open >= 2 * LAND_HALF) return true;
    }
    return false;
  }

  private stillPlan(p: PlayerState, t: number, fdir: -1 | 1, side: (d: -1 | 0 | 1) => Pad): Pad | null {
    if (!STILL_SKILL.wait) return null;
    // (World 4's spots, or World 5's find stumps: the same kind of spot, patience.ts, read the same way: w5Play.ts stumpView)
    type Spots = { spot(i: number): PatienceState; spotFull(i: number): boolean; shaded(i: number): boolean };
    const w4spots: PatienceSpot[] | undefined = this.e.proto?.w4?.patience;
    const w5v = (this.e.w5 as { stumpView?: Spots & { spots: readonly PatienceSpot[] } } | null | undefined)?.stumpView;
    const spots: readonly PatienceSpot[] | undefined = w4spots?.length ? w4spots : w5v?.spots;
    const w4 = (w4spots?.length ? this.sim.w4 : w5v) as unknown as Spots | null;
    if (!spots?.length || !w4) return null;
    let a = this.stillAim;
    // (a let-down (ENG-WIND job 8): the spot he aimed at is no longer at his height (he fell off its shelf as it crumbled: 4-3's room 7,
    //  the frond on the crumbling shelf), so its wait is over; a bud's own lift keeps him at its height (spotY), so a ride is not one.
    //  Kept, he stood on the floor under it until its time ran out, 11 s, the child on the crumble toy)
    if (a && !this.who.noAimLetDown && p.grounded && Math.abs(spotY(spots[a.i], w4.spot(a.i)) - p.y) > 26) {
      this.stillAim = null;
      a = null;
    }
    if (a && (w4.spotFull(a.i) || w4.shaded(a.i) || t > a.until)) {
      // (a bud he filled lifts him its rise: a RIDE, which may set him on wood the way never crosses (downEnd's off-the-way end))
      if (spots[a.i].kind === 'bud' && w4.spotFull(a.i)) this.rode = { t, top: spots[a.i].y - (spots[a.i].rise ?? 0) };
      this.stillDone.add(a.i);
      this.stillAim = null;
      return null;
    }
    // (a spot across a gap is not one he can walk onto: the way on's own jump takes him over first, and his wait starts there. Walked at
    //  over the gap, the walk took the steer from a jump he had already decided on and ran him off the lip with no press; the aim, kept
    //  while he backed out of the zone under it, did it again each time he came back up: 4-9 kid Normal 10, the lip x 5320, the frond's
    //  ledge 120 px across, three times, rescued. ENG-BOTS2)
    if (a && p.grounded && this.gapTo(p, (spots[a.i].x0 + spots[a.i].x1) / 2)) {
      this.stillAim = null;
      a = null;
    }
    if (!a) {
      if (!p.grounded) return null;
      const i = spots.findIndex((s, k) => {
        if (this.stillDone.has(k) || w4.spotFull(k) || w4.shaded(k)) return false;
        const ahead = ((s.x0 + s.x1) / 2 - p.x) * fdir;
        return Math.abs(spotY(s, w4.spot(k)) - p.y) < 26 && ahead > -STILL_BEHIND && ahead < STILL_AHEAD && !this.gapTo(p, (s.x0 + s.x1) / 2);
      });
      if (i < 0) return null;
      const s = spots[i];
      // (given up past what filling it takes, a walk on and some: a spot that never fills is not one to stand on all day)
      a = this.stillAim = { i, until: t + PATIENCE.settle + s.fill + (s.kind === 'bud' ? (s.rise ?? 0) / PATIENCE.lift : 0) + 10 };
    }
    const s = spots[a.i];
    const dx = (s.x0 + s.x1) / 2 - p.x;
    // (onto its middle, a little either side is on it: he lets go of the thumb in time to stop there)
    if (Math.abs(dx) > Math.max(6, Math.min(26, (s.x1 - s.x0) / 2 - 18))) return p.grounded ? side(dx > 0 ? 1 : -1) : {};
    return {};
  }

  /**
   * The little ones (followPlay.ts), LINE_SKILL: a spooked one hiding where it ran to, he goes back for; in the reeds on a watched
   * stretch he waits for the tail and goes right after a look. Null: nothing to do with them this frame (the route goes on).
   */
  private lineMove(p: PlayerState, t: number, fdir: -1 | 1, side: (d: -1 | 0 | 1) => Pad): Pad | null {
    const fp = this.e.follow as FollowPlay | null | undefined;
    if (!fp) return null;
    const mine = fp.herons.filter((h) => p.x >= h.z.x0 - 40 && p.x <= h.z.x1 + 40);
    // (a warning or a look over his stretch: he does not leave the reeds; while it LOOKS he stands still, as the line must)
    const warned = mine.some((h) => h.s.phase === 'warn' || h.s.phase === 'pass');
    const look = mine.some((h) => h.s.phase === 'pass');
    if (this.lineLooking && !warned) this.lineLookEnd = t;
    this.lineLooking = warned;
    if (LINE_SKILL.fetch) {
      // (back for it once the heron has looked away: walking back under its look, the line he leads back is seen moving)
      const lost = fp.line.find((f) => f.state === 'spooked' && f.back);
      if (lost && Math.abs(lost.x - p.x) > fp.row.rejoin - 20) {
        this.fetching = true;
        this.lineGo = null;
        this.lineWait = null;
        if (look && LINE_SKILL.waitTail) return {};
        const back: -1 | 1 = lost.x > p.x ? 1 : -1;
        // (a boulder on the way back (2-3's 50 px moss stone on the mud between clumps): stopped dead against its face, after his stop
        // reaction a plain hop over it, as on the way on. He stood against it until rescued: castBots 2-3 middle Normal seed 1 x 20828,
        // child Normal seeds 5 x 11590 and 8 x 11841, ENG-CAGE)
        this.fetchStill = p.grounded && Math.abs(this.moveX) < 0.8 ? this.fetchStill + DT : 0;
        if (LINE_SKILL.hopBack && this.fetchStill >= this.who.stopReact && !this.pending && !this.jump) {
          this.fetchStill = 0;
          return this.decide(back, 'single', false, side(back));
        }
        return side(back);
      }
    }
    if (!LINE_SKILL.waitTail || !p.grounded) return null;
    if (!mine.length) return null;
    // (no line, no wait: nobody freed yet, or all home, so no look can catch one; he walks on through the reeds and the stretch. A line
    // all spooked and running back is still his line: he waits for it as before, so no other run moved, castBots 2-3 BUILD-23e)
    if (LINE_SKILL.noLineGo && !fp.line.some((f) => f.state !== 'home')) {
      this.lineGo = null;
      this.lineWait = null;
      return null;
    }
    const inner = (b: { x: number; w: number }) => p.x > b.x + 10 && p.x < b.x + b.w - 10;
    const here = fp.stage.covers.find((b) => !b.secret && !b.hanging && inner(b) && Math.abs(b.y - p.y) < 14);
    // (his thumb came off late and he slid out past the reeds he meant to wait in: back into them)
    const wait = this.lineWait as { x: number; w: number } | null;
    if (!here && wait && this.lineGo !== wait) {
      const past = fdir > 0 ? p.x - (wait.x + wait.w - 10) : wait.x + 10 - p.x;
      if (past > 0 && past < 150 && !look) return side(fdir > 0 ? -1 : 1);
      this.lineWait = null;
    }
    if (!here) {
      this.lineGo = null;
      return null;
    }
    // (he decided to go from these reeds: on, until he is out of them)
    if (this.lineGo === here && !warned) return null;
    this.lineGo = null;
    this.lineWait = here;
    if (look) {
      this.hiding = true;
      return {};
    }
    const inLine = fp.line.filter((f) => f.state === 'follow' || f.state === 'join');
    const allIn = inLine.every((f) => f.state === 'follow' && !f.moved && f.x > here.x + 10 && f.x < here.x + here.w - 10);
    if (!warned && allIn && t - this.lineLookEnd <= 1.2 + this.who.heed) {
      this.lineGo = here;
      this.lineWait = null;
      return null;
    }
    // (far enough into the reeds that the whole line fits in behind him, and no further: his thumb comes off late, and every step back
    // he takes the line walks too, to where he turned; there he stands)
    const n = fp.line.filter((f) => f.state !== 'home').length;
    const fit = Math.min(here.w - 60, 10 + fp.row.gap * n + 10);
    const lo = fdir > 0 ? here.x + fit : here.x + here.w - fit;
    if ((lo - p.x) * fdir > 0) return side(fdir);
    this.hiding = true;
    return {};
  }

  /** what Dot has had on screen long enough for him to take in */
  private takeIn() {
    for (const s of [...this.dot.up(), ...this.dot.shown.slice(-4)]) {
      const upFor = (s.t1 ?? this.t) - s.t0;
      if (upFor < this.who.heed) continue;
      const t = s.text.toLowerCase();
      if (s.move) this.learned.add(s.move);
      // (1-7's words for the kit's eagle are moss and green, held still: 'get into the green and hold still')
      if (/\b(hide|bush|fern|moss|green)\b/.test(t) && /\b(down|slide|hold|duck|into|inside|behind|still)\b/.test(t)) this.learned.add('hide');
      if (/\b(punch|tap)\b/.test(t)) this.learned.add('punch');
      if (/\bkick\b/.test(t)) this.learned.add('kick');
      // (a drop trap, castPlay.ts: told to shake its vine or cut its tendril, or to punch or hit one)
      if (/\b(vine|tendril)s?\b/.test(t) && /\b(shake|cut|punch|hit|pull)\b/.test(t)) this.learned.add('trap');
      if (/\b(glide|leaf)\b/.test(t)) this.learned.add('glide');
      // (World 8's glide line, "Jump twice, then hold to glide": the second jump first, then the glide, at a gap one jump does not cross)
      if (/\bjump twice\b/.test(t)) this.learned.add('double');
      // (1-6's "Hang low, fly far!": a lower grip on a liana throws him further, so he climbs down it before he lets go, swingLow)
      if (/\b(hang|hold on|grip|climb down)\b/.test(t) && /\blow(er)?\b/.test(t)) this.learned.add('low');
      if (/\b(stand still|stay still|keep still|wait (here|for|under|on)|stand (on|under|here))\b/.test(t) && s.t0 > this.stillUsedAt) this.learned.add('still');
      // (the freeze in a hunter's rear, 1-9's beat 2: told to freeze or not to move. Never 'hold / keep / stand still': 1-7's hide line
      // and the still spots say those, and a still spot's 'still' is used up at the spot (stillSpot), so the freeze has its own words)
      if (/\b(freeze|frozen|don'?t (move|budge|twitch))\b/.test(t)) this.learned.add('freeze');
      // (4-8's gatekeeper lookout: its fruit knocked down, KEEP_SKILL)
      if (/\bfruit\b/.test(t) && /\b(knock|drop|shake)\b/.test(t)) this.learned.add('fruit');
    }
  }

  // ── one frame ──

  /** what he means to do this frame (before the thumb's own fumbles) */
  /** ENG-SWIM: his thumb in open water, and the stage's running water (none on any other stage) */
  private swimThumb: SwimThumb | null = null;
  private openPiece(): OpenWaterPiece | null {
    return (this.e as unknown as { openW: OpenWaterPiece | null }).openW;
  }
  private intend(): Pad {
    const sim = this.sim, p = sim.p, e = this.e, t = this.t, who = this.who;
    // (the moss: a rock coming while he is still in the air, mossAirRock)
    const airRock = this.mossAirRock();
    if (airRock) return airRock;
    // (SKILLS.reAim's honest aim, the child only: the log he stands on and his reaction, read by every wait's draw (WaitAim.fresh))
    {
      const on = p.grounded ? sim.platforms.find((q) => q.id === e.standingOnId) : undefined;
      this.aim.onLog = on && on.type === 'drift' ? on.id : null;
      this.aim.react = SKILLS.reAim && who.reAim ? who.stopReact : 0;
    }
    // (ENG-SWIM: in clear water, the swim: swimSkill.ts)
    if (p.swim?.open) {
      const to = this.prog.target(p, 200), sdir = to && Math.abs(to.x - p.x) > 16 ? (to.x > p.x ? 1 : -1) : this.way || 1;
      const swim = (this.swimThumb ??= new SwimThumb(rng(this.seed * 6151 + salt(who, 7, 11)))).step(p, t, DT, sdir as 1 | -1, sim.stage as never, this.openPiece());
      if (swim) return swim;
    }
    // (4-6's dive: out of her told line, wait one out ahead, wait at the lip for her wake and go as it blows, DIVE_SKILL)
    const dive = this.diveStep(p);
    if (dive) return dive;
    // (down in a soft pit with the way on far over him: back out by the climb behind him, BACK_OUT)
    const backOut = this.backOutStep(p);
    if (backOut) return backOut;
    // (a spur's dead-end stone stood on: counted, FTRun.spurs)
    if (p.grounded) for (const r of (sim.stage as Stage).rivers ?? []) if (r.spur && Math.abs(p.x - r.spur.x) < 70 && Math.abs(p.y - r.spur.y) < 10) this.spursMet.add(r.x0);
    // (at a flood's fork, the road the line can make, read before the way on is: lead-the-line)
    this.floodRoad(p);
    // (the friends' chimney: what has come, and what he has used of it, FTRun.friends)
    this.friendsSeen();
    // (RE-ANCHORED off the way, under it (ENG-WIND job 8, the lead 12-15: castBots re-plans on a let-down, every level): a fall set him on
    //  wood the way never crosses, the way on a storey over him. Every reader of the way on (the steer, each jump, the stall's words)
    //  took the route's point overhead: back up the face he fell from, 'the way on is 260 px up', until rescued (4-3's room 7; the
    //  crumble toy). Until a lift takes him off that wood, the way on is his wood's way up (offWayUp: a bud), kept
    //  through a hop (1.5 s), as the way on was before)
    this.prog.via = null;
    this.offWayDown = false;
    if (!p.isVineSwinging) {
      if (p.grounded) {
        const raw = this.prog.target(p);
        const lift = raw && raw.y < p.y - 40 ? this.offWayUp(p) : null;
        this.upHold = lift !== null ? { x: lift, y: p.y, t } : null;
      } else if (this.upHold && t - this.upHold.t >= 1.5) this.upHold = null;
      if (this.upHold) this.prog.via = { x: this.upHold.x, y: this.upHold.y };
    }
    const tgt = p.isVineSwinging ? this.pastLiana(p) : this.prog.target(p);
    if (p.isVineSwinging && p.swingVineId != null) this.swungOn = p.swingVineId;
    if (this.dropOff && ((p.grounded && e.standingOnId !== this.dropOff.id) || t - this.dropOff.t > 6)) this.dropOff = null;
    // which way: along the route; with no route, right
    let dir: -1 | 0 | 1 = 1;
    let up = false;
    if (tgt) {
      const dx = tgt.x - p.x, dy = tgt.y - p.y;
      dir = dx > 16 ? 1 : dx < -16 ? -1 : 0;
      up = dy < -40;
      // (on a liana the way on is the side its point past the swing lies (pastLiana), never the way he was going: ENG-16H, R-165.246.
      // Back up a pit's stair the way was BACK; caught again, with the perch below him and close across, the rule below kept that way,
      // so he let go at the back end of the swing, into the same pit: 1-6 Normal kid seeds 14, 20 and 21, "fell into this pit 3 times",
      // each let-go on the backswing (f3603 vx -294). pitClimb.test.ts 'a stale way back')
      if (p.isVineSwinging) dir = dx >= 0 ? 1 : -1;
      if (dir === 0) {
        const far = this.prog.target(p, 200);
        if (far) dir = far.x > p.x + 16 ? 1 : far.x < p.x - 16 ? -1 : 0;
      }
      // (the way on is below, close across: he keeps going the way he was until he finds the edge, never turns back for it)
      // (a tier bot heads the way the route goes on from there, not back the way a bounce threw him, which on w1-twin-mushroom-fork put
      // him on the mushroom again and again)
      // (not hanging on a rope (SKILLS.ropeAlong): the route's rope points lie under his hands by the line's own drop (58 px on 4-4's
      //  soldiers' lines), so on a line the way on read as 'below, close across' every frame and a stale way steered him: respawned on
      //  L11's hung deck, the kid's hop up to the line flicked the way back once, and on the line he went back along it to its start,
      //  2,000 px, a rescue (hopJudged 'hung deck', long line A, kid seed 2, once 4-2's leaf was known: ENG-BOTLEAF2). On a rope the way
      //  along it is the route's own x)
      if (dy > 40 && Math.abs(dx) < 120 && this.way !== 0 && !p.isVineSwinging && !(SKILLS.ropeAlong && p.hanging)) {
        const far = who.holdQ ? this.prog.target(p, 240) : null;
        dir = far && Math.abs(far.x - p.x) > 40 ? (far.x > p.x ? 1 : -1) : this.way;
        // (and not over a bounce mushroom on his own ledge: off the other end. v16 middle Easy: up on a ledge over the route, he
        // walked into its mushroom and bounced on it until rescued)
        const here = who.holdQ && p.grounded ? this.floorAt(p.x, p.y, 6) : null;
        if (here) {
          const inWay = (d: number) => this.sim.platforms.some((b) => b.type === 'bouncy' && !b.broken && Math.abs(b.y + b.height - here.y) < 6 && (d > 0 ? b.x > p.x && b.x < here.x + here.width : b.x + b.width < p.x && b.x + b.width > here.x));
          // (and once he has picked the end, he keeps to it until he is off that ledge: the route's point pulled him back at the end, v16)
          // (an end with a bounce mushroom under it, within 100 px, throws him back up: v1 expert, off the left end onto the floor's)
          const below = (d: number) => {
            const ex = d > 0 ? here.x + here.width : here.x;
            return this.sim.platforms.some((b) => b.type === 'bouncy' && !b.broken && b.y > here.y && b.x + b.width > ex - 100 && b.x < ex + 100);
          };
          const bad = (d: number) => inWay(d) || below(d);
          // (only off a ledge well over the way on, 100+ px: on a 42 px block (v18 seed-perch) the way is over the mushroom)
          if (!this.dropOff && dy > 100 && inWay(dir) && !bad(-dir)) this.dropOff = { id: here.id, dir: dir > 0 ? -1 : 1, t };
        }
        // (kept until he stands on other ground (the engine's standingOnId) or 6 s pass: at the lip his middle is past the ledge and it
        // no longer reads as his floor)
        if (who.holdQ && this.dropOff) dir = this.dropOff.dir;
      }
      // (a way DOWN: the end of his ledge to step off is the one whose landing lies nearest the way on, never just the way he was
      //  going: the run's rule walked him off the far end of a shelf into the storey under the way, and he stood there, ENG-W3a.
      //  Whenever the way on is below him, not only close across: read only close across, the route's x walked him back toward a way
      //  on under his wood each time he was 120 px from it, and he went to and fro on a catch over the storey, ENG-DOWNBOT)
      const end = p.grounded && dy > 40 && !p.isVineSwinging ? this.downEnd(p) : 0;
      if (end) dir = end;
    }
    // (fallen into a pit the way on cannot be reached from: back up its stair the way he came, pitWayBack)
    // (not off the way with a way up on his own wood (offWayUp): the lower storey he fell to read as a pit, and its way back sent him
    //  back to the face he fell from, to and fro under the way, the child on the crumble toy)
    const back = this.prog.via ? 0 : this.pitWayBack(tgt);
    if (back !== 0) dir = back;
    // (turned back for an animal he passed: its way, not the route's)
    const prey = this.hunt ? (e.enemies as Array<{ id: number; x: number }>).find((m) => m.id === this.hunt!.id) : undefined;
    if (prey) dir = prey.x > p.x + 16 ? 1 : prey.x < p.x - 16 ? -1 : prey.x >= p.x ? 1 : -1;
    // (the way he was going is the way he steered: in the air on a jump the jump's own way steers him (j.dir), never the route's point,
    //  which lags under a high flight (step() follows him only within 160 px). 2-1 kid Easy 25, the hop off the liana at x 4,017: over
    //  the route's floor 238 px down, its point fell behind him and the way turned LEFT in the air; down on #13 (the way on below, close
    //  across) he kept that stale way and walked back off #13's left end into the pit, three set-downs. R-165.465 step 1)
    const going = this.jump && !p.grounded && this.jump.dir !== 0 ? this.jump.dir : dir;
    if (going !== 0) this.way = going;
    const fdir: -1 | 1 = dir === 0 ? (p.facing >= 0 ? 1 : -1) : dir;
    const side = (d: -1 | 0 | 1): Pad => (d > 0 ? { right: true } : d < 0 ? { left: true } : {});
    this.takeIn();
    // THE MOSS SLIDE (ENG-47A; mossSlide.ts): on a moss run the slide is the ground's; thrown off a lip over a gap, the leaf (rideMoss)
    const rm = this.rideMoss(fdir) ?? this.dropToMoss(tgt, fdir);
    if (rm) return rm;
    this.hiding = false;
    this.fetching = false;
    this.helpWorking = false;
    // the glow-bead: fetching it, carrying it to a throw, waiting while it flies, setting it down (beadPlan). Any stage by its bead rooms
    const bp = this.beadPlan(fdir);
    if (bp) return bp;
    // the friends' chimney: at its foot or on a piece it lent, the next friend over him not come yet, he stands (friendsWait)
    const fw = this.friendsWait();
    if (fw) return fw;
    // the want kit's own work (ENG-39B): a thing carried to its want (deliverPlan), a little one led home at its pace (leadPlan). Any
    // stage by its kit rooms and its leads
    const dv = this.deliverPlan();
    const ld = dv ? null : this.leadPlan();
    if (dv || ld) {
      // (where the want's work took him back from: walking that ground again after it is the want's demand too, wantBack)
      if (this.wantBack === null || (p.x - this.wantBack) * fdir > 0) this.wantBack = p.x;
      this.helpWorking = true;
      return (dv ?? ld)!;
    }
    if (this.wantBack !== null && (this.wantBack - p.x) * fdir > 40) this.helpWorking = true;
    else this.wantBack = null;
    // the want kit: a creature that wants something, given with one of his moves (wantPlan). Any stage by its wants
    const wp = this.wantPlan();
    if (wp) return wp;
    // the glowworms' dark: at a rim whose landing is still dark, he stands until it is lit (glowWait), before any other plan steers him
    // (placed after the freeze, a landing's own steer walked the KID straight over the next rim, 3-1 draft seed 1). Any stage by its zones
    const gw = this.glowWait(dir);
    if (gw) return gw;
    // a walking giant's stretch: he moves only while it walks (gaitWait). Any stage by its gaits
    const gs = this.gaitWait(fdir);
    if (gs) return gs;
    // a drip on the floor ahead (a pod with no vine) whose fall his run would meet: he stands short of it till it has fallen (dripWait)
    const dw = this.dripWait(fdir);
    if (dw) return dw;
    // the moon's stair: on stone or a flower, the next flower not yet open long enough for the steps left, he stands (waitForLight)
    const mw = this.moonWait(dir);
    if (mw) return mw;

    // a puzzle room: stand at its entrance a moment, then on past it
    if (this.puzzleWait) {
      if (t < this.puzzleWait.until) return {};
      const room = e.kit.rooms[this.puzzleWait.room];
      this.puzzleWait = null;
      if (room.beyond) {
        this.placeAt(room.beyond.x, room.beyond.y);
        this.pastRoom(room.box, room.beyond);
      }
      return {};
    }
    for (const room of e.kit?.rooms ?? []) {
      // (a room he comes back to after a fall, its lift wound back down: worked again, as a person works it again, round 5 2026-10-29;
      // counted once)
      // (a room with nothing to open, a pile of pebbles (direct/lay.ts Beat.pebbles: its exit is its source): no puzzle; his pebble is
      //  railPlan's)
      if (room.spec.pieces.find((q: { id: string }) => q.id === room.spec.exit)?.kind === 'source') continue;
      // (a fern door (fernPiece.ts): no puzzle to pass over: his fern skill finds its thing and he walks through it)
      if (room.spec.pieces.some((q: { kind: string }) => q.kind === 'fern')) continue;
      // (a glow-bead room, its cradles and their gates too (ENG-38B): his bead skill works it, no puzzle to pass over; with the skill
      //  off he is put past it, which the bead bots count as a fail)
      if (SKILLS.bead && room.spec.pieces.some((q: { kind: string; variant?: string }) => q.kind === 'item' && q.variant === 'bead')) continue;
      // (a thing carried to a want (ENG-39B): his deliver skill works it, no puzzle to pass over)
      if (SKILLS.deliver && room.spec.pieces.some((q: { kind: string; keep?: true }) => q.kind === 'trader' && q.keep)) continue;
      const again = this.visited.has(room.ri);
      const b = room.box;
      // (and only fallen back down into it, under the spot he is put at: 1-4's lift puts him on its own top, inside its box, and the way
      // on crosses back over it; standing there 12 s later started the room again, every 12 s until the cap, with his stuck clock wound
      // back each time, bot-fix 2026-11-01)
      if (again && (t - (this.roomAt.get(room.ri) ?? -Infinity) < 12 || (room.beyond && p.y < room.beyond.y + 40))) continue;
      if (p.x > b.x0 - 40 && p.x < b.x1 && p.y > b.y0 - 40 && p.y < b.y1 + 40 && p.grounded) {
        this.visited.add(room.ri);
        this.roomAt.set(room.ri, t);
        if (!again) this.puzzles.push({ id: room.spec.id, x: Math.round(p.x), t: +t.toFixed(1) });
        this.puzzleWait = { until: t + 3, room: room.ri };
        this.closeStuck(false);
        return {};
      }
    }

    // (he has just caught a trunk: a press he decided on before it is dropped, as a thumb that has gone to the climb does; one still on
    // its way threw him off halfway up, round 5 2026-10-29)
    if (p.climbing && !this.wasClimbing) this.pending = null;
    this.wasClimbing = !!p.climbing;
    // a cage within his reach, or hung up the climbing vine he stands at (CAGE_SKILL): stop, his own hesitation, punch it open. Ahead of
    // the line's reeds and the heron (a cage stands in 2-3's last clump: hopping in past it he stood hiding beside it and was rescued past
    // it, middle Normal seed 1), never in a jump he has begun
    const cg = this.jump ? null : this.cagePlan(p, t, fdir, side);
    if (cg) return cg;
    // a glinting fern ahead (FERN_SKILL): beside it, crouch till its thing is found
    const fn = this.jump ? null : this.fernPlan(p, t, fdir, side);
    if (fn) return fn;
    // a spire door on his route (DOOR_SKILL): into its mouth, and Up
    const dp = this.jump ? null : this.doorPlan(p, side);
    if (dp) return dp;
    // a patience spot ahead (STILL_SKILL): onto it, and still till it is full
    const sp = this.jump ? null : this.stillPlan(p, t, fdir, side);
    if (sp) return sp;
    // a gatekeeper lookout ahead (KEEP_SKILL fruit): its fruit knocked down, then on while it eats
    const kp = this.jump ? null : this.keeperPlan(p, t, fdir, side);
    if (kp) return kp;
    // a horn lookout watching his floor (KEEP_SKILL hide): veil to veil while it looks away
    const hp = this.jump ? null : this.hidePlan(p, t, fdir, side);
    if (hp) return hp;
    // (under a chime stone's ground, a step up ahead: he holds still, any press kept for after, while its animal would see him there)
    if (!this.jump && this.punchAt === null && this.ringStepHold(fdir)) return {};
    // a press he has decided on comes when his thumb gets there (the reaction noise)
    if (this.pending && t >= this.pending.at && !this.jump) {
      const q = this.pending;
      this.pending = null;
      if (p.grounded || p.climbing || p.isVineSwinging || p.hanging || t - (this.airFrom?.t ?? t) < 0.4) {
        this.pressJudged = !!q.judged;
        const out = this.startJump(q.dir, q.kind, q.off);
        this.pressJudged = false;
        this.pressWant = q.want;
        return out;
      }
    }

    // the rolling nut and the bouncing fruit, read at a glance as they come at him
    const rolled = this.rollPlan(dir, side);
    if (rolled) return rolled;

    // the little ones following him home (2-3): back for a spooked one, and the tail waited for in the reeds (LINE_SKILL)
    const line = this.lineMove(p, t, fdir, side);
    if (line) return line;

    // the watching eagle: once told how to hide, he heads for the nearest bush a second after its cry, and stays down until it has gone
    const w = e.proto?.watch ? e.watch : null;
    if (w) {
      if (w.phase === 'warn' && this.warnSeenAt < 0) this.warnSeenAt = t;
      if (w.phase === 'calm') this.warnSeenAt = -1;
      if (this.learned.has('hide') && this.warnSeenAt >= 0 && t >= this.warnSeenAt + who.heed && (w.phase === 'warn' || w.phase === 'pass') && !this.jump) {
        const bushes = (e.proto.bushes ?? []).filter((b: any) => !b.secret && !b.hanging && Math.abs(b.y - p.y) < 14);
        let best: any = null;
        for (const b of bushes) if (!best || Math.abs(b.x + b.w / 2 - p.x) < Math.abs(best.x + best.w / 2 - p.x)) best = b;
        if (best && Math.abs(best.x + best.w / 2 - p.x) < 600) {
          this.hiding = true;
          const cx = best.x + best.w / 2;
          if (p.x > best.x + 16 && p.x < best.x + best.w - 16 && p.grounded) return { down: true };
          return side(cx > p.x ? 1 : -1);
        }
      }
    }

    // the kit watcher's glance (core.ts stepGlance: red light, green light): its head turns toward him (the head-cock, its tell); his
    // stop reaction after it began, he takes his thumb off and holds still until its head is away again (a fake-out too: he cannot tell
    // one from a real turn until it turns away). In the air or on a liana he cannot stop: he lands, or swings on
    const turned = who.freeze !== false && ((e.cast?.sweepers ?? []) as any[]).some((m) => m.s.phase === 'rest' && glancing(m.s) && glanceView(m.s, p));
    if (!turned) this.glanceAt = -1;
    else {
      if (this.glanceAt < 0) this.glanceAt = t;
      // (a jump he has begun, its run-up and its press, he finishes, as he does when the eagle screams: a thumb mid-jump does not freeze)
      if (t >= this.glanceAt + who.stopReact && p.grounded && !this.jump && !p.isVineSwinging && !p.climbing && !p.hanging) {
        this.hiding = true;
        return {};
      }
    }

    // the kit's eagle (1-7, castPlay's sweepers: no proto.watch): once told how to hide, a second after its screech (a look starting over
    // the stretch he is in) he heads for the nearest cover at his level (a bush, a moss carpet or patch) and, inside it, takes his thumb
    // off: the kit hides a STILL sloth in cover, no crouch (stillness.ts). He holds still until its look, or its dive, is over
    const looking = ((e.cast?.sweepers ?? []) as any[]).some((m) => p.x >= m.s.minX - 40 && p.x <= m.s.maxX + 40 && (m.s.phase === 'hunt' || m.s.phase === 'tell' || m.s.phase === 'act'));
    if (!looking) this.castWarnAt = -1;
    else if (this.castWarnAt < 0) this.castWarnAt = t;
    // (on a liana he never lets go toward ground cover: that drops him into the gap (BUILD-17: every rescue on 1-7 was a bot letting go
    // of a mossy liana mid-swing when the eagle looked). A MOSSY liana is cover while it swings him (1-7 beat 10, stillness.ts inCover's
    // rope rule): told how to hide, he holds on, no input, until the look is over; on any other liana his swing goes on as before)
    if (p.isVineSwinging) {
      const held = (e.vines ?? []).find((v: any) => v.id === p.swingVineId);
      if (looking && this.learned.has('hide') && t >= this.castWarnAt + who.heed && held?.mossy) {
        this.hiding = true;
        return {};
      }
    } else if (looking && this.learned.has('hide') && t >= this.castWarnAt + who.heed && !this.jump) {
      const cover = stillCoverNear(e.proto?.bushes ?? [], p.x, p.y);
      if (cover) {
        this.hiding = true;
        if (p.x > cover.x + 16 && p.x < cover.x + cover.w - 16 && p.grounded) return {};
        return side(cover.x + cover.w / 2 > p.x ? 1 : -1);
      }
    }

    // a still spot Dot has explained: he stands there a while
    if (this.stillSpot) {
      if (t < this.stillSpot.until) return {};
      this.stillSpot = null;
    } else if (this.learned.has('still') && p.grounded && this.nearPuzzle(p.x, 0)?.startsWith('a still spot')) {
      this.stillSpot = { until: t + 6 };
      this.learned.delete('still');
      this.stillUsedAt = this.t;
      return {};
    }

    // a jump in progress: the thumb down for its hold, the steer back after a straight-up flick, a second flick near the top
    const j = this.jump;
    if (j) {
      const age = t - j.t0;
      if (j.back && p.vy < -700) {
        // (thrown up: the way on, as the route has it now, or the way he named)
        const far = this.prog.target(p, 200);
        j.dir = far && Math.abs(far.x - p.x) > 16 ? (far.x > p.x ? 1 : -1) : j.back;
        j.back = 0;
        // (and a second press near the bounce's top, his second-press delay drawn up to readDbl's quantile; not counted as a double's delay)
        j.kind = 'double';
        j.pressed2 = false;
        j.bounced = true;
        j.d2 = age + drawQ(this.r, who.dbl2Q!, 2 * DT, 0, who.readDbl ?? 1);
      }
      // (a bonk: onto its back, then, once it is dazed, back to his own side of it to kick it: snapperPlan)
      if (j.bonk === undefined) this.adoptBonk(j);
      if (j.bonk !== undefined) j.toX = this.bonkAim(j);
      const aimX = j.back && j.backX !== undefined ? j.backX : j.toX;
      if (aimX !== undefined) {
        const out: Pad = j.bonk !== undefined && SKILLS.bonkBrake ? this.bonkSteer(j.bonk, aimX, j.hold - age, j.bonkUp) : Math.abs(p.x - aimX) > 6 ? side(aimX > p.x ? 1 : -1) : {};
        if (age < j.hold) out.jump = true;
        // (the second press on the way up to a high mushroom)
        if (j.kind === 'double' && !j.pressed2 && j.d2 >= 0 && age >= j.d2 - 1e-6 && !p.grounded && p.jumpsLeft > 0) {
          j.pressed2 = true;
          out.press = true;
          out.jump = true;
          this.lastPress = t;
          j.hold = age + flickHold(this.r, who, who.readHold ?? 0);
        }
        return out;
      }
      // (past the middle of a small landing, a log or a pad, the thumb steers back onto it: round 2 of LV-2, 2-1's drownings were the bot
      // landing on a log's far end at a run and running off it)
      const small = age < j.upOnly || j.liana ? 0 : this.overSmall(j.dir, j.snapFrom);
      const out: Pad = age < j.upOnly || small === 1 ? {} : small === 2 ? side(j.dir === 1 ? -1 : 1) : side(j.dir);
      if (age < j.hold) out.jump = true;
      if (j.kind === 'double' && !j.pressed2 && (j.d2 >= 0 ? age >= j.d2 - 1e-6 : age > j.hold + DT && p.vy > j.dblAt) && !p.grounded && p.jumpsLeft > 0) {
        if (j.d2 >= 0 && !j.bounced) this.secondPressMs.push(Math.round(age * 1000));
        j.pressed2 = true;
        out.press = true;
        out.jump = true;
        this.lastPress = t;
        const h2 = flickHold(this.r, who, j.needs || j.bounced ? (who.readHold ?? 0) : 0);
        j.hold = age + (j.hold2 !== undefined && !j.bounced ? j.hold2 : h2);
      }
      const turned = p.vy > -120 && this.turnsOnto(out);
      if (!turned && this.learned.has('glide') && e.skills?.has('glide') && !p.grounded && ((p.vy > LEAF_HOLD.vy && age > LEAF_HOLD.age) || this.leafOpen() || this.overDeep()) && !this.fallsOntoFooting(out)) out.jump = this.leafWant = true;
      // (the jump's own hold over, the leaf is let go over the floor he means to land on: a short drop under him (not overDeep) on the
      //  way on (fallsOntoWay). Kept open to the ground, it floated him on over 4-9 ring 2's 130 px crumbling stones at a run (kid Easy 7:
      //  x 10,162 still 11 px over the first stone's top past its end at 10,150) into the zone, three times, rescued. A person hopping
      //  stones lets go over the stone; DIRECT-49's scripted thumb (runC-thumb.txt: hold right, jump at each edge) crosses them. ENG-BOTS1 job 6)
      if (this.leafWant && age >= j.hold && this.leafDrop()) out.jump = this.leafWant = false;
      return out;
    }

    // (bonkBrake: bounced again off a dazed snapper's back with no jump of his own: he steers for his side, clear of it)
    const ba = this.bonkAir();
    if (ba) return ba;


    // in a vine field (figPush.ts): under a shut gate, the figs pushed free; a pod's tell on his column, a vine over
    if (p.climbing) {
      const fig = (this.figs ??= new FigPush(who.stopReact)).step(e as unknown as FieldView, p, t);
      if (fig) {
        this.figTap = true;
        return fig;
      }
    }
    // (SKILLS.baitAndClimb: up the root beside his loud landing he climbs over the animal's sight and holds there, never the trunk's own
    // way on: baitPlan was asked only below, after this, so its climb never ran and the trunk logic took him back down and off the bank
    // onto the animal's floor (the bait toy, the child on Normal, lureBots :186, ENG-LINE31-p))
    if (p.climbing && this.bait) {
      const bc = this.baitPlan(fdir);
      if (bc) return bc;
    }
    // on a trunk: straight up to its top (down where the way goes down), then off it with a flick the way on
    if (p.climbing) {
      // (round 5, 2026-10-29: measured against lastY, which after() has already moved to where he is, this read 0 every frame, and he
      // flicked off every trunk about 90 px up: the tall climbs ran out the clock)
      const moved = Math.abs(this.moveY);
      this.climbStill = moved < 0.5 ? this.climbStill + DT : 0;
      // (the way up or down a trunk is chosen as he catches it and kept: chosen afresh every frame, it flipped with the point he
      // headed for, up one frame and down the next, at a trunk's foot for half a minute; and when it gets him nowhere, the other way,
      // once, before he flicks off, round 5 2026-10-29)
      if (this.climbVine !== e.nearTreeVine || !this.wasOnTrunk) {
        this.climbVine = e.nearTreeVine;
        // (never down a trunk whose top is where her mark stands: he caught it to go up for it, markClimb.ts)
        this.climbDown = this.grabDown || !!(tgt && tgt.y > p.y + 40 && Math.abs(tgt.x - p.x) < 60) && !(e.nearTreeVine && markUp(e.nearTreeVine, p, this.sim.collectibles as never, dir));
        this.climbTurned = false;
        this.grabDown = false;
      }
      if (this.climbStill < 0.4) return this.climbDown ? { down: true } : { up: true };
      this.climbStill = 0;
      if (!this.climbTurned) {
        this.climbTurned = true;
        this.climbDown = !this.climbDown;
        return this.climbDown ? { down: true } : { up: true };
      }
      return this.decide(fdir, 'single', true, side(fdir));
    }
    // on a liana: the vine swings itself (physics.ts, the self-swing), so he only holds the way on (that just turns him) and lets go as
    // it swings forward: a moment to pick in each swing, never a pump
    if (p.isVineSwinging) {
      this.swingT += DT;
      const own = this.sim.vines.find((q) => q.id === p.swingVineId);
      // (hanging low, once he knows to (Dot's line, or a let-go that dropped him short into a pit, pitWayBack): down to the liana's foot
      // first, the thumb on down alone (down with the press is the engine's drop, not the leap; down with a steer can step him off), then
      // the let-go as below. BUILD-16c: 1-6's LONG gaps fly only from a low grip, by design, and the bot never climbed down)
      // (and only once clear of the ledge he caught it from: half a second on it, no ledge just under his feet. Down at a lip, his feet at
      // its top, the engine set him down or dropped him (engine.ts swing exits): 1-6 Normal seed 2 x 14029, a catch lost at once)
      // (a vine snake on HIS liana, as the screen shows it (the snake piece's own place this step: its tell or its trip): he climbs ahead
      // of it, away from the end it comes from, as Dot's lines say (1-6: "If one heads down your liana, climb down ahead of it"; "Snakes
      // coming UP the lianas now! Climb high, ahead of them"). BUILD-16d: knowing nothing of snakes, the kid slid to the foot he had
      // learned to hang from, met a riser there, was let go into the pit and looped on its stair to a rescue (1-6 Normal seed 3, x 32439).
      // Up: never down to the foot while it shows; down: to the foot, the same clear-of-the-ledge rule as hanging low)
      const len = own ? own.bottomY - own.topY : 0;
      const ahead = own && !this.pending ? this.snakeAhead(own.id, len, p.swingLength ?? 0) : null;
      if (ahead === 'up' && (p.swingLength ?? 0) > SWING_TOP + 4) return { up: true };
      if (ahead === 'down' && this.swingT > 0.5 && !this.floorAt(p.x, p.y, 80) && (p.swingLength ?? 0) < len - 4) return { down: true };
      if (own && ahead !== 'up' && this.learned.has('low') && !this.pending && this.swingT > 0.5 && !this.floorAt(p.x, p.y, 80) && (p.swingLength ?? 0) < own.bottomY - own.topY - 4) return { down: true };
      // (how far forward, as a share of the vine's own swing: physics.ts swingSetup sizes each one)
      const a = (p.swingAngle ?? 0) / Math.max(0.05, own ? vineAmp(own) : TIMED.amp), om = p.swingAngularVelocity ?? 0;
      // (the let-go at the swing's forward end, as the testers let go (physics.ts RELEASE: "the natural moment, just past the sweet
      // spot", which the engine gives the sweet spot's leap): decided at 3/4 of the way out, the thumb's lag on top. Decided at 0.4 it
      // came at about half way, a lower, shorter leap: 1-6's LONG gaps (laid at the far end of the low holds' band, W1_LIANA_GAP) fell
      // short every time, Easy too (BUILD-16c: castBots 1-6 seeds 1-6, adult Easy 0/6 at 0.4, 6/6 at 0.75))
      // (on a liana 7 s (a snake climbed away from and back, a swing he never liked): he lets go as it next carries him out in front,
      // never at the back of the swing, which dropped him into the pit he hung over: 1-6 Normal kid seed 4, the risers' liana, round
      // and round to a rescue (ENG-16F, FT_FRAMES 187-208). A liana that never swings him (no swing of its own) is let go at 7 s as
      // before; nothing holds him past 14 s)
      const still = !own || vineAmp(own) < 0.05;
      const late = this.swingT > 7 && (still || (a * fdir > 0.3 && om * fdir > 0));
      // (drop on a log, SKILLS.dropOnLog: over a log river he lets go only when the let-go comes down on a log, after his thumb's lag)
      // (his 7 s "late" let-go too: over the logs he waits for them up to the 14 s cap, as a person watching the river does; the late
      //  let-go at the forward end then drowned the child on Normal, ENG-24 drop toy gap280)
      const wait = SKILLS.dropOnLog && own && this.swingT <= 14 && this.dropWaits(own, fdir, t);
      // (on a court that keeps a drum (the stage's tempo, tempo.ts): the liana and the river are one clock, so a forward end whose let-go
      //  misses the logs misses on every bar, and he hung there to a rescue (the tempo toy, middle Easy, ENG-29d). After a whole swing
      //  he presses on the drum's ONE, as its beat teaches (2-9.md "let go on ONE"), his thumb's lag ahead of it, when that press lands)
      // (never on a soldiers' hanging line, 4-4: its stage keeps a tempo only because every liana swings the bar; the ONE came at the back of
      //  its swing and he let go back the way he came, ENG-44A's lines toy)
      const one = !!own && !own.line && !!(this.sim.stage as { tempo?: unknown }).tempo && this.swingT > vinePeriod(own) && this.onOne(own);
      if (!this.pending && !wait && ((this.swingT > 1 && a * fdir > LET_GO_AT && om * fdir > 0) || one || (late && !(SKILLS.dropOnLog && own && this.overLogs(own))) || this.swingT > 14)) {
        this.swingT = 0;
        this.letGoAt = t;
        // (a let-go aimed at a log is a drop: no second press after it, which threw the middle bot past his log into the water)
        this.aimedDrop = SKILLS.dropOnLog && !!own && this.overLogs(own);
        return this.decide(fdir, 'single', true, side(fdir));
      }
      return side(fdir);
    }
    this.swingT = 0;
    // on a rope: along it the way on, off at its end
    if (p.hanging) {
      // (on a roof root: creep under a watcher first (rootPlan), then along the root his way to its end, and down off it there: the root
      //  is a hiding place over walkable floor, never a gap's crossing, so the route's rope points do not name it)
      const rw = this.rootPlan(fdir);
      if (rw) return rw;
      const root = this.onRoot();
      if (root) {
        const left = fdir > 0 ? root.x1 - p.x : p.x - root.x0;
        if (left > ROOT_END) return side(fdir);
        // (near its end, before the engine lets him go at it: on only while no leaper on the floor below watches where he lands (on the
        //  floor the dark does not hide him); held there till it looks away; down at its end)
        const c = this.e.cast as { members: Array<{ def: PredatorDef; s: RootWatcher }> } | null;
        const below = (c?.members ?? []).filter((m) => Math.abs(m.s.y - root.g0) < 40);
        if (rootWatched(below, p.x + fdir * left, this.who.stopReact + ROOT_DROP_S)) {
          this.rootHeld = true;
          return {};
        }
        return left > 12 ? side(fdir) : { down: true };
      }
      // (caught a rope his way does not take yet (a hop down the steps under 2-2's rope, before the spur's stone): he drops off it (down,
      // the engine's let-go), as a person drops off a rope he grabbed by mistake; hanging on, he shimmied to and fro under the way out
      // until rescued, and a jump off it caught it again: FIX-22)
      // (on a soldiers' line, 4-4: a horn ahead or a broken end has him hold still, or go, linePlan)
      const ln = this.linePlan(fdir);
      if (ln === 'hold') { this.ropeStill = 0; return {}; }
      if (ln === 'go') { this.ropeStill = 0; return this.decide(fdir, 'single', true, side(fdir)); }
      const along = this.prog.pts.slice(this.prog.cur, this.prog.cur + 6).some((q) => q.rope);
      if (!along) return { down: true };
      this.ropeStill = Math.abs(this.moveX) < 0.5 ? this.ropeStill + DT : 0;
      if (this.ropeStill > 0.5 && !this.pending) {
        this.ropeStill = 0;
        return this.decide(fdir, 'single', true, side(fdir));
      }
      return side(fdir);
    }
    if (!p.grounded) {
      // (a tier bot walking off for a late press: the press comes his late-press time after he left the ground; the engine's coyote time
      // decides whether it is still a jump)
      if (this.lateArmed && this.edge && this.airFrom && t >= this.airFrom.t + this.edge.late) {
        const d = this.lateArmed.dir, here = this.lateArmed.here;
        this.lateArmed = null;
        return this.startJump(d, this.jumpFor(this.ground, d, here), true);
      }
      // in the air off a ledge he walked off: steer the way on; grab a trunk if he touches one on the way up
      const out = this.overSmall(fdir) ? {} : side(fdir);
      if (e.nearTreeVine && up) out.up = true;
      // (a late press still to come, lateArmed: his thumb is off the glass until it, or the press is no press and the jump is lost)
      // (a plain step down, the floor his fall lands on carrying the way on: no leaf, he falls onto it (SKILLS.leafStepOff, fallsOntoWay))
      const stepDown = SKILLS.leafStepOff && !this.lateArmed && !this.inLift() && this.fallsOntoWay();
      // (nor while the press he has decided on is still on its way, `pending`: it is the same late press. Run a frame past a stone's end,
      //  the leaf's own flick took his ground jump and his press, a frame later, his air jump: a single flown as a double, over the next
      //  stone and off on the leaf into the zone, 4-9's crumbling stones, kid Normal 7 at x 8,512, 12, 14, 16, 24, ENG-BOTS2)
      if (!stepDown && !this.pending && this.learned.has('glide') && e.skills?.has('glide') && (p.vy > LEAF_HOLD.vy || this.leafOpen() || (this.overDeep() && !this.lateArmed)) && !this.fallsOntoFooting(out) && !this.turnsOnto(out)) out.jump = this.leafWant = true;
      return out;
    }

    // on the ground
    // (the first moments of a stage: he holds the way on and takes nothing in yet)
    if (t < who.look) return side(dir || 1);
    // (under a soldiers' line on a hung deck, the line his way on: he jumps up to it, lineUp)
    { const up = this.lineUp(); if (up) return up; }
    // (a vine from a log, SKILLS.vineFromLog: riding a log under a liana ahead, he jumps for it when the jump catches it)
    if (SKILLS.vineFromLog && dir !== 0 && !this.jump && !this.pending) {
      const go = this.vineFromLog(p, dir, t);
      if (go) return go;
    }
    // (a water wheel, SKILLS.rideWheel: board off the jetty, ride, step off inside the flown window: wheelRide)
    if (SKILLS.rideWheel && !this.jump) {
      const held = this.wheelRide(p, dir, t);
      if (held) return held;
    }
    // (a ride on a stage clock, a lift, a drifting log: he reads its clock as a person watching it does, before any other ground move:
    // clockRide. Its edge is the plain look ahead, 22 px and his edgeAim, the float-wait's own)
    // (a pond of sinking pads: he reads each pad's state and a beat row's breath as a person watching does, padRead)
    if (dir !== 0 && !this.jump && !this.pending) {
      const held = this.padRead(p, dir, t);
      if (held) {
        this.clockHeld = !held.left && !held.right && !held.jump;
        // (c11's piece kept in the lean candidate (ENG-PLANT-i): a stand on a ride read is a stop he MEANS (a bare stand, let go:
        //  thumbify, R-165.465; once this line's stopMeant): 2-2 adult Normal 24 landed on lift #117, padRead
        //  stood him and his thumb ran him off its front, rescued; it fails on the lean candidate with c5's pieces alone and passes with this)
        return held;
      }
    }
    if (CLOCK_SKILL.read && dir !== 0 && !this.jump && !this.pending && !this.standing) {
      const held = this.clockRide(p, dir, t, this.floorAt(p.x + dir * (22 + who.edgeAim), p.y, 40));
      this.clockHeld = !!held && !held.left && !held.right && !held.jump;
      if (held) return held;
    }
    // (a liana to catch off this edge: he stands at the edge until it swings to him, as a person watches a swing come, lianaWait)
    if (dir !== 0 && !this.jump && !this.pending && !this.standing) {
      const lw = this.lianaWait(dir);
      if (lw) return lw;
    }
    // (a tier bot stopped at an edge: he lets go, comes to a stand, stands his time, then jumps from there)
    if (this.standing) {
      const s = this.standing;
      if (s.until < 0 && Math.abs(p.vx) < 10) s.until = t + (this.edge?.stand ?? 0.2);
      if (s.until < 0 || t < s.until) return {};
      // (the lead's ruling A, ENG-27p (rule 28: every bot gate that judges a hop): at a river's edge with a float within reach, the
      //  stand's jump goes through edgeWait's drawn-hop gate: the hop he will fly, drawn once for the wait by the testers' habit, judged
      //  from where he stands at lag 0 and pressed when it lands. When it does not, the stand's own press as before: from these banks
      //  13 of 14 such presses over the four hopJudged runs were bank-to-bank hops (came down on solid), and hopJudged fails any that
      //  comes down on a log unjudged. 2-7 home middle Normal 2 x 15632: the stand pressed its own jumpFor hop 0.37 s after the gate
      //  refused, a double no gate judged (it came down on log #40 by luck), ENG-27o)
      const drifts = SKILLS.floatSure ? this.edgeFloats(s.dir) : null;
      if (drifts) {
        const rivers = (this.sim.stage as { rivers?: RiverZone[] }).rivers, dir1 = s.dir;
        const h = this.aim.at(dir1, t, (d) => this.drawHop(d));
        if (drifts.some((q) => this.gateSees(q, floatAt(rivers, q), p.x, p.y, dir1, h, t, p.vx, 24))) {
          this.standing = null;
          if (HOP_TRACE.on) { this.judged = null; this.judge('edgeStand', drifts, [0], dir1, h.hold, p.vx, 0, 24, h); }
          this.gateHop = h;
          this.aim.end();
          return this.startJump(dir1, 'single', false);
        }
        if (HOP_TRACE.on) this.judged = null;
        // (and no bank in reach past the edge (within 400 px, -120..+300 px of his feet): the stand's own hop, drawn in startJump and
        //  flown unjudged, could only come down on a log or in the water, so he stands by choice (the lead: 'stands by choice only when the
        //  trace shows the fallback cannot know'), the drawn hop drawn anew each 0.5 s beat as edgeWait's. Traced, ENG-27p: of the twelve
        //  refused stands over the four hopJudged runs, eleven had a bank 300-430 px on (all came down on it); x 15632 had none (logs #39,
        //  #40 only) and its drawn hop was a 0.033 s tap)
        const here = this.floorAt(p.x, p.y, 6), edgeX = here ? (dir1 > 0 ? here.x + here.width : here.x) : p.x;
        const bank = this.sim.platforms.some((q) => q.type !== 'drift' && q !== here && !q.broken && q.y - p.y > -120 && q.y - p.y < 300 && (dir1 > 0 ? q.x - edgeX : edgeX - (q.x + q.width)) > -10 && (dir1 > 0 ? q.x - edgeX : edgeX - (q.x + q.width)) < 400);
        if (!bank) {
          this.pending = null; this.lateArmed = null; this.clockHeld = true; this.blockedT = 0;
          return {};
        }
        this.aim.end();
      }
      this.standing = null;
      return this.startJump(s.dir, this.jumpFor(p, s.dir, this.floorAt(p.x, p.y, 6)), false);
    }
    // (a tier bot: the way on far over him and a bounce mushroom just ahead on his floor: he hops onto it)
    if (who.holdQ && dir !== 0 && !this.jump && tgt) {
      const hi = this.prog.target(p, 320);
      if (hi && hi.y < p.y - 100) {
        const b = this.sim.platforms.find((q) => q.type === 'bouncy' && !q.broken && q.y < p.y && p.y - q.y < 110 && (dir > 0 ? q.x - p.x > 10 && q.x - p.x < 160 : p.x - (q.x + q.width) > 10 && p.x - (q.x + q.width) < 160));
        if (b) return this.hopOnto(b, dir, dir);
      }
      // (and the way on over a double's reach (170 px) with a bounce mushroom within 220 px either side, on his floor or on a block up
      // to 110 px over it: he goes back for it. A1 v4 middle: put back right of a block whose mushroom sits 73 px over the floor, the way
      // on 250 px up, he made 9 standing doubles into the pit)
      if (hi && hi.y < p.y - 170 && p.grounded) {
        let best: Platform | null = null;
        for (const q of this.sim.platforms) {
          if (q.type !== 'bouncy' || q.broken || q.y > p.y + 10 || p.y - q.y > 110) continue;
          const d = Math.abs(q.x + q.width / 2 - p.x);
          if (d < 220 && (!best || d < Math.abs(best.x + best.width / 2 - p.x))) best = q;
        }
        if (best) {
          const to: -1 | 1 = best.x + best.width / 2 > p.x ? 1 : -1;
          return this.hopOnto(best, to, hi.x > p.x ? 1 : -1);
        }
      }
    }
    // (a tier bot with the way on straight over his head, over his reach on foot: he jumps up for it, a double over one jump's height,
    // read as a climb; the route's point flips side to side over him and a first-timer only dithers there)
    // (within 40 px across; within 80 when the ledge the way goes up to spans over him, give or take 40 px)
    // (and only within a double's reach, 175 px: from w1-backstep-twist's right block, 211 px under the ledge, he doubled straight up 14
    // times; the way round is the route's)
    // (the ledge: the lowest one 60-260 px over him that the route's point stands under or on)
    let q: Platform | undefined;
    if (who.holdQ && tgt && tgt.y < p.y - 60) {
      for (const u of this.sim.platforms) {
        if (u.broken || u.y > p.y - 60 || u.y < p.y - 260 || u.y > tgt.y + 30 || tgt.x <= u.x - 40 || tgt.x >= u.x + u.width + 40) continue;
        if (!q || u.y > q.y) q = u;
      }
    }
    const over = !!q && p.x > q.x - 40 && p.x < q.x + q.width + 40;
    const reach = !q || p.y - q.y <= 175;
    // (out of reach, the way on straight over him: he hops up onto the nearest step (20-100 px up, within 160 px) first. v30 expert: in
    // a dip between two 50 px blocks under a ledge 196 px up, he stood 20 s)
    if (who.holdQ && tgt && q && !reach && !this.pending && p.grounded && Math.abs(tgt.x - p.x) < 40) {
      let st: Platform | null = null;
      for (const u of this.sim.platforms) {
        if (u.broken || u.y < p.y - 100 || u.y > p.y - 20) continue;
        const d = Math.abs(Math.max(u.x, Math.min(u.x + u.width, p.x)) - p.x);
        if (d < 160 && (!st || d < Math.abs(Math.max(st.x, Math.min(st.x + st.width, p.x)) - p.x))) st = u;
      }
      if (st) {
        const to: -1 | 1 = st.x + st.width / 2 > p.x ? 1 : -1;
        return this.decide(to, 'single', false, side(to));
      }
    }
    if (who.holdQ && tgt && !this.pending && reach && Math.abs(tgt.x - p.x) < (over ? 80 : 40) && tgt.y < p.y - 60) {
      // (he steers for a spot 30 px inside the ledge the way goes up to, then lets go: w1-backstep-twist's way up through two thin
      // ledges, 137 and 142 px, from a block's corner; steering on the whole way he flew off the block, 8 times)
      // (no ledge there, the route's point in the air on a way down: he goes on the way the route does, as before)
      const far = this.prog.target(p, 200);
      // (no ledge, and the way up is a climbing vine beside him: he jumps for the vine, toward it or straight up, never his facing.
      // A jump away from a trunk never grabs it (engine.ts wantGrab), and his facing ran off the ledge's end: 2-6 child Normal 3, 5,
      // 7, 8, 18, from x 235 on the edge-wheel turn's ledge (x 225-465), 15 px left of its vine (x 250), a double left off the end,
      // 351 px down to the street, 8 times, rescued (BUILD-26d))
      // (and he steers to the vine's x and lets go there, as for a ledge: held the whole double he flew past it, off the ledge's far
      // end: 2-6 child Normal 4, 8, 23, 24, middle Normal 27, from x 1497 on #66 (x 1327-1547), the vine at 1529, a double right to the
      // floor 175 px down, 8 times, rescued (BUILD-26e))
      const trunk = q ? undefined : this.climbUpVine(p);
      const d: -1 | 1 = far && Math.abs(far.x - p.x) > 16 ? (far.x > p.x ? 1 : -1) : fdir;
      const toX = q ? Math.max(q.x + 30, Math.min(q.x + q.width - 30, p.x)) : trunk ? trunk.x : null;
      this.climbJump = true;
      this.climbToX = toX;
      return this.decide(toX === null ? d : toX > p.x + 6 ? 1 : toX < p.x - 6 ? -1 : 0, tgt.y < p.y - 90 ? 'double' : this.mem.plan(p.x, p.y), false, {});
    }
    // (walking off for a late press that never came: the ground went on after all)
    if (this.lateArmed && t - this.lateArmed.t > 1) {
      this.lateArmed = null;
      this.edge = null;
    }
    // (a late walk-off that came down on a drifting log: the ground went on after all, and off a log there is no fall to press in, so he
    // never walks on off its end with the old press armed: SKILLS.upstream; riverRide.test.ts, the child on Easy, 11-15)
    if (SKILLS.upstream && this.lateArmed && p.grounded) {
      const on = this.floorAt(p.x, p.y, 6);
      if (on?.type === 'drift' && on !== this.lateArmed.here) {
        this.lateArmed = null;
        this.edge = null;
      }
    }
    if (this.lateArmed) return side(this.lateArmed.dir);
    // (a press on its way: he keeps going until it comes; a jump off a log for a vine he waits for standing, the log carrying him, as it
    //  was judged (SKILLS.vineFromLog): walking on, he ran off the log's front end before it came, catch toy v3)
    // (a bonk's press comes from a stand: he holds still through his thumb's lag, never walks on into a running hop, snapperPlan)
    if (this.pending) return this.pending.still ? {} : side(this.pending.dir);
    // (just landed: the thumb comes back down before the next flick)
    if (t - this.lastLand < 0.1) {
      // (SKILLS.floatSure, ENG-PLANT-i (the lean candidate, the lead's ruling 1): landed on a log running his way whose front goes under
      //  or leaves no floor ahead (rideCase), he stops pressing on landing; the walk-on below kept him running 0.1 s, and his thumb's
      //  let-go (releaseMax frames, the testers' own) ran him on: 2-1 child Normal 11 landed 40 px from #137's front (x 30,394 on
      //  30,194-30,434) and ran off it 4+ times, rescued. Where the front is inside that run-out he pulls the thumb back (a turn drops the
      //  press at once, thumbify), never off. On EVERY log running his way only that pull-back is kept (c5's landing stop narrowed): the
      //  lean candidate c19 fails 2-1 child Normal 11, 2-2 adult Normal 4 and 2-4 child Easy 11 at c4's own x, and each passes with it;
      //  the stand itself stays only in rideCase (c21 stood on every such log and broke 2-1 child Easy 6, middle Normal 7 and 10 at the
      //  back river, x 25,840-26,040; c5's other piece, the river block's standingOn 'here', broke 2-1 adult Normal 1/2/4/6/8/9: not kept).
      //  Off rideCase the pull-back comes only where he would walk on (no pad pause below; ENG-PLANT-j, c23): pulled back on landing on a
      //  small log he pauses on anyway (2-1 child Easy 2, #43 at x 8,565), the turn skipped the pause and its draw, and his path drowned
      //  him at the back river (26,069); c19 passes it, and the three flips the pull-back is kept for still pass with it narrowed
      const ridden = SKILLS.floatSure && SKILLS.handed && p.grounded ? this.sim.platforms.find((q) => q.id === this.sim.standingOn) : undefined;
      let pullBack = false;
      if (ridden?.drift && dir !== 0 && ridden.drift.dir === dir) {
        const inRide = this.rideCase(ridden, dir);
        if (inRide) this.landRide = ridden.id;
        const front = dir > 0 ? ridden.x + ridden.width : ridden.x;
        pullBack = dir * (front - p.x) < this.runOut();
        if (inRide) {
          if (pullBack) return side(-dir as -1 | 1);
          return {};
        }
      }
      // (landed on a small pad or ledge: he stops on it a beat, then flicks on from where he stands if its edge is close)
      // (the floor he landed on is the one his feet are on (the engine's standingOn) where his middle is already past its end: read by
      //  his middle alone it was no floor, so the walk-on below ran him off the end he stood on. 2-1 middle Normal 17 (R-165.465 step
      //  3): stepped from #85 onto log #90's last px (its end 5 px behind his middle, the log going under the bank), walked on off it,
      //  LIFE LOST at 111.47, rescued at x 19,869. Read by his feet, the pause is started and the walk-on skipped; the pause's own block
      //  reads his middle and drops it that frame, so the edge plan below decides (N 17: it jumps him on from #90's end at 111.33, the
      //  next log reached, 0 lives). hopJudged.test.ts 'landed on the very end of a small log'. The pause's length is drawn from the
      //  run's random stream even when it is dropped, so every firing moves the run after it.
      //  Only where that walk-on would run him off: his middle past the end IN HIS WAY (short of the back end the walk-on runs him onto
      //  the floor: read as a pause there, a 116 px ledge held 2-1 kid Normal 29 0.3 s at x 5,695 and the shifted run lost 3 lives at
      //  the upstream river, 'set down here 3 times') and no pull-back due (the pull-back already turns him back from a log running his
      //  way; the pause read by his middle drops at once and the stand let his run carry him off its front: 2-1 child Normal 20 off #41
      //  at x 8,634 and 2-5 child Normal 34 off #42 at x 8,655, 'water ahead'. hopJudged.test.ts 'a pull-back due on a log running his
      //  way is kept' and 'landed short of a small floor')
      const feet = p.grounded && dir !== 0 && !pullBack ? this.sim.platforms.find((q) => q.id === this.sim.standingOn) : undefined;
      const here = this.floorAt(p.x, p.y, 6) ?? (feet && dir * (p.x - (dir > 0 ? feet.x + feet.width : feet.x)) > 0 ? feet : null);
      // (never on a sinking pad once he knows it sinks: KEEP-HOPPING, padRead; never on a drifting log running his way under a liana over
      //  its river, which the handed skill rides in (SKILLS.handed): after a let-go onto a 150 px log the pause flicked him on blind into
      //  the water, ENG-24 drop toy gap280, middle Normal 17 lives. Every other river keeps it as it was (its bots' plants are measured on
      //  it, riverRide.test; the general change is ENG-24 REPORT's suggestion)
      if (here && here.width < 220 && !this.padPause && !(PAD_SKILL.keepHopping && here.pad) && !(SKILLS.ride && SKILLS.handed && SKILLS.dropOnLog && here.drift && here.drift.dir === dir && this.lianaRiver(here))) this.padPause = { until: t + between(this.r, [0.25, 0.5]), id: here.id };
      // (never a beat on a CRUMBLE that gives before it is over: a person sees it shaking and walks on off it. The beat let 4-9's
      //  crumbling ledge at a vine's top, already cracking from his touch at the top before, give under the kid, who had been set on it
      //  by the vine's own top-out (ENG-SPIRECRUMBLE's 'a bot weakness', ENG-BOTS1 job 4). A fresh one (4-1's, 1.1 s) outlasts the beat
      //  and keeps it: dropped there, 4-1's child Normal met its rocks on other beats and lost lives (seeds 1, 7))
      if (this.padPause && here?.type === 'fragile' && (here.fragileTimer ?? here.crumbleAfter ?? 1.1) < this.padPause.until - t + CRUMBLE_BEAT) this.padPause = null;
      if (!this.padPause) return side(pullBack ? (-dir as -1 | 1) : dir);
    }
    if (this.padPause) {
      const here = this.floorAt(p.x, p.y, 6);
      if (!here || here.id !== this.padPause.id) this.padPause = null;
      // (CI-15, rule 28: the pause is a stop he MEANS (a bare stand, let go: thumbify, R-165.465; once this line's stopMeant): a bare {} was never let
      //  go by a bot with no holdQ (the kid, the adult; thumbify's late lift-off re-arms every frame, R-165.59), so 'he stops on it a beat'
      //  ran him on at 285 px/s off the small log's front into the water. 2-1 kid Easy 10 on CI-14: landed on upstream log #116 56 px from
      //  its front at 117.100, ran off it at 117.367, his 3rd life at one flag, rescued; the same off #85 / #86 / #87 at x 19,4xx (2-1 kid
      //  Normal 2 and 7) and off #68 at x 15,0xx (2-1 kid Normal 10, CI-10): ENG-PLANT-CI session 12)
      else if (t < this.padPause.until) return {};
      else {
        this.padPause = null;
        if (dir !== 0 && !this.floorAt(p.x + dir * 80, p.y, 40)) {
          const on = this.prog.target(p, 160);
          // (SKILLS.floatSure, ENG-PLANT (the lead's ruling A, rule 28): off a drifting log the flick after the pause is the hop judged:
          //  drawn once, pressed only when gateSees lands it on a log (24 px) or the bank ahead; refused, no flick: the ride's own gates
          //  (edgeWait, upstream, handed) decide from where he stands. Flicked blind (jumpFor, after his thumb's lag) it came down in the
          //  water: 2-1 adult Normal seed 12, x 24,631 and 24,301 on the river running his way, the rescue's last two lives)
          if (!(on && on.y > p.y + 50) && SKILLS.floatSure && here.type === 'drift' && here.drift) {
            const rv = (this.sim.stage as { rivers?: RiverZone[] }).rivers;
            const cr = ((floatAt(rv, here)(t + DT) - floatAt(rv, here)(t)) / DT) * RIDE.keep.x;
            const cv = Math.abs(cr) < 400 ? cr : 0, vx = p.vx + cv;
            const edgeX = dir > 0 ? here.x + here.width : here.x;
            const to = this.sim.platforms.filter((q) => q !== here && !q.broken && Math.abs(q.y - p.y) < 70 && (q.type === 'drift' ? Math.abs(q.x - here.x) < 600 : (dir > 0 ? q.x - edgeX < 80 && q.x + q.width > edgeX : edgeX - (q.x + q.width) < 80 && q.x < edgeX)));
            const h = this.aim.at(dir as -1 | 1, t, (d) => this.drawHop(d));
            if (to.some((q) => this.gateSees(q, floatAt(rv, q), p.x, p.y, dir as -1 | 1, h, t, vx, 24, cv))) {
              if (HOP_TRACE.on) { this.judged = null; this.judge('padPause', to, [0], dir as -1 | 1, h.hold, vx, cr, 24, h); }
              this.gateHop = h;
              this.aim.end();
              return this.startJump(dir, 'single', false);
            }
            // (ENG-PLANT-c, the lead's packet: a refused hop leaves a WAY ON. Refused here, the ride's gates below judged the same held aim
            //  and refused it too: on 2-1's back river (logs 150 px, gaps 80 px, running back at him) the middle on Normal, seed 25, landed
            //  on a log 59 px from its front, the flick refused, stood 4.5 s while the log carried him back to the bank, three boardings,
            //  rescued at x 19,674 (candidate 3 before this line; the release head flicked blind and crossed). The hop of his own table that
            //  the gate lands on the next log or the bank is pressed (tablePick); none: the ride's gates decide as before)
            const alt = this.tablePick(to, dir as -1 | 1, vx, 24, cv);
            if (alt) {
              if (HOP_TRACE.on) { this.judged = null; this.judge('padPause', to, [0], dir as -1 | 1, alt.hold, vx, cr, 24, alt); }
              this.gateHop = alt;
              this.aim.end();
              return this.startJump(dir, alt.kind, false);
            }
          } else if (!(on && on.y > p.y + 50)) return this.decide(dir, this.jumpFor(p, dir, here), false, side(dir));
        }
      }
    }
    // a stage's cast: a hunter rearing at him, once told to freeze (freezePlan); a drop trap whose load hangs over an animal ahead, once
    // he has been told of it (castPlan). Any stage by its data
    const rh = this.railPlan(fdir);
    if (rh) return rh;
    const bt = this.baitPlan(fdir);
    if (bt) return bt;
    const rt = this.rootTake(fdir);
    if (rt) return rt;
    const jr = this.ballPlan(fdir);
    if (jr) return jr;
    const fz = this.freezePlan();
    if (fz) return fz;
    if (this.punchAt === null) {
      const b = this.snapperPlan(fdir);
      if (b) return b;
      const rc = this.ringPlan(fdir);
      if (rc) return rc;
      const c = this.castPlan(fdir);
      if (c) return c;
    }
    // (getting ready to punch: a moment's hesitation, then the tap, never right on top of a jump press)
    if (this.punchAt !== null) {
      if (t < this.punchAt || t - this.lastPress < this.swapGap) return {};
      this.punchAt = null;
      return { punch: true };
    }
    // (a way DOWN turns on a vine whose top stands at his ledge's end (or that runs past a catch he landed on): with the way on under
    //  him, straight down takes it, as the plain
    //  action does (STAGE-RULES §1: straight down on a vine always climbs; towerFly.ts presses the same); without it he hopped off the
    //  end past the vine, ENG-W3a's drafted 3-1. A climb never comes here. The top must be AT his feet, both ways, as the engine's
    //  downAtTop asks (engine.ts: from the ground only the vine's very top climbs down): one-sided, he held down mid-trunk 20 s beside a
    //  vine whose top stood 281 px above him and never moved, ENG-DARK child Easy 25)
    if (this.onTower && e.nearTreeVine && p.grounded && !p.climbing && tgt && tgt.y > p.y + 60 && e.nearTreeVine.bottomY > p.y + 60 && (this.sim.stage as { gen2?: { tower?: { flow?: string } } }).gen2?.tower?.flow === 'down') {
      if (Math.abs(e.nearTreeVine.topY - p.y) <= 14) return { down: true };
      // (a trunk that runs on up past his ledge, the way on going down it (the route's next point under him on the trunk): from the
      //  ground mid-trunk only UP takes a trunk (engine.ts wantGrab), and the climb then goes down; without it the route's point under
      //  him turned him at the trunk, left and right, until rescued, ENG-DARK child Easy 25)
      const under = this.downPt(p);
      if (e.nearTreeVine.topY < p.y - 14 && under && Math.abs(under.x - e.nearTreeVine.x) <= 16) {
        this.grabDown = true;
        return { up: true };
      }
    }
    // a trunk he is touching, and the way goes up (or he is stopped beside it): straight up
    // (holding up at the top of the trunk he just came up takes him nowhere: after a moment he lets the trunk be and goes on as on
    // open ground, a hop up to the ledge above, round 5 2026-10-29)
    this.trunkUpT = e.nearTreeVine && !p.climbing && p.grounded && Math.abs(this.moveY) < 0.5 ? this.trunkUpT + DT : 0;
    if (this.trunkUpT > 0.6) this.trunkIgnoreUntil = t + 2;
    // (and where one of her marks stands up on the high road this climb leads to: he goes up for it, markClimb.ts)
    if (e.nearTreeVine && t >= this.trunkIgnoreUntil && (up || this.blockedT > who.stopReact || markUp(e.nearTreeVine, p, this.sim.collectibles as never, dir))) return { up: true };
    // stopped dead against something: a plain jump
    // (bot-fix, 2026-11-01: measured against lastX, which after() has already moved to where he is, this read 0 every frame, as the
    // trunk's lastY did in round 5: every 0.3 s of walking was a "stop", so he hopped along flat ground and took off ~110 px before a
    // ledge's end instead of edgeAim's 22-44. The frame's own movement, moveX, is what it means)
    const moved = Math.abs(this.moveX);
    // (a tier bot's thumb lifting for a moment (rhythm, gapQ) holds the count, never starts it over: against a log's face his short
    // pushes between lifts each fell under stopReact, so he stood at it until rescued (P13 11-12, 1-3's logs). P13 held it only on a stage
    // that names a cast, which left 1-6 (its snakes are pieces, no cast): the child stood 20 s at a 53 px stump's face to a rescue,
    // 1-6 Normal seed 2 (ENG-16F, frames 370.4-372.6). On every stage now (level.md rule 22); 1-1's calibration re-run with it)
    const lifted = t < this.gapUntil, holdCount = lifted && moved < 0.8;
    // (and never while the game itself holds his steer: after a put-back or a respawn the engine ignores a thumb still held from before
    // the fall for 0.35 s (engine.ts inputGrace). A person sees he was set back, not a wall. POLISH-9, R-165.228: ADULT's stopReact 0.3
    // read that hold as being stopped dead on every put-back, so at 1-1's 255 px double test he jumped where he was set down, 116 px short
    // of the lip with no run-up, and missed until rescued (6 of 10 layouts); the tier bots already waited, backAt below)
    const graceHeld = (e.inputGrace ?? 0) > 0;
    // (nor while he waits on a clock by choice: for a ride to stand at his end, or riding one, clockRide; he is not stopped dead)
    this.blockedT = moved < 0.8 && dir !== 0 && !p.pushing && !lifted && !graceHeld && !this.clockHeld && !(who.holdQ && t - this.backAt < 1) ? this.blockedT + DT : holdCount ? this.blockedT : 0;
    this.clockHeld = false;
    if (this.blockedT >= who.stopReact) {
      this.blockedT = 0;
      const face = this.faceAhead(fdir, 30);
      if (face !== null) {
        this.stops.push({ x: p.x, y: p.y, h: face, t });
        this.nextStop = this.stops.length - 1;
      }
      // (a tier bot under a wall taller than his double (about 185 px), a bounce mushroom just behind him: he hops back onto it and lets
      // it throw him up, as every tester did at w1-hop-bounce (38 expert runs, no life or put-back there))
      const back = face !== null ? this.bounceBack(fdir, face) : null;
      if (back) return back;
      // (a tier bot stopped at a face reads it as he reads an edge: a step over one jump's height gets a double)
      return this.decide(fdir, who.holdQ ? this.jumpFor(p, fdir, this.floorAt(p.x, p.y, 6)) : this.mem.plan(p.x, p.y), false, side(dir));
    }
    // the way goes up right here (a ledge over him): jump for it
    if (up && dir === 0 && tgt && tgt.y < p.y - 60) return this.decide(fdir, this.mem.plan(p.x, p.y), false, {});
    // (on a tower's own route, which has corners and no jump arcs (towerRoute.ts): the way rises across a stair of ledges over him, each
    // a hop up, and he walked under all three and jumped for the top one, 240 px, 1-4 Easy: he jumps for the ledge over him that the way
    // goes onto, as he does for one straight over him. Towers only: a traced route draws its own hops)
    // (read 240 px along the way, as a player sees the stair rise ahead: the near point rises too little to call while he steps under the
    // first ledge, and he jumped late, from under its far end, clean over it)
    const rise = this.onTower && dir !== 0 && p.grounded ? this.prog.target(p, 240) : null;
    // (and straight up through it, stopped first: a jump on the run carried him past the step's far end, the thumb's latency on top)
    if (rise && rise.y < p.y - 40) {
      const over = this.sim.platforms.some((q) => this.solid(q) && q.y < p.y - 30 && q.y > p.y - STAIR_HOP && p.x >= q.x + 12 && p.x <= q.x + q.width - 12 && rise.y <= q.y + 20);
      // (BUILD-26g, 1-4 A/B: KID and ADULT's held steer re-armed its late lift-off every frame, so this stop never let go of the run, he
      // walked on under the raised row and off its floor's end; the stop is a lift a real thumb makes, once)
      if (over) return Math.abs(p.vx) > 40 ? {} : this.decide(0, this.mem.plan(p.x, p.y), false, {});
    }
    if (dir !== 0) {
      // (the ride-only player, SKILLS.rideOnly, off unless a test asks: the race's planted loser (2-7.md FLOWN: he boards, then lets the
      // current carry him; he walks the banks): on a log running his way he stands, never walks along it or hops on)
      if (SKILLS.rideOnly && p.grounded) {
        const on = this.floorAt(p.x, p.y, 6);
        if (on?.drift && on.drift.dir === dir) return {};
      }
      // an edge coming: he means to jump `edgeAim` px before it (the thumb's latency moves it), unless the way on drops down
      // (a tier bot looks his own press distance ahead, drawn afresh for each edge; a stand lets go at the press distance's p25 and
      // 31 px more (his lift-off up to 2 frames late, 19 px, and the 12 px Pokey slides to a stop), so he stands about p25 before the lip:
      // groundPressToLipPx counts only presses made moving)
      const tierEdge = who.aimQ ? this.edgePlan() : null;
      const look = tierEdge ? (tierEdge.how === 'stand' ? who.aimQ![1] + 31 : tierEdge.aim) : 22 + who.edgeAim;
      // (and a gap between: a look past the end of the floor he stands on sees the gap only if nothing stands just past that end. A
      // tier bot's press distance (aimQ, up to ~270 px) looked clean over 2-1's 110 px splash creeks onto the far bank, so he walked into
      // the creek, was splashed back and walked in again until rescued: child Easy seed 10, x 2,063, FIX-21)
      const under = p.grounded ? this.floorAt(p.x, p.y, 6) : null;
      const lip = under ? (dir > 0 ? under.x + under.width : under.x) : NaN;
      // (only over WATER: the creek he walked into. A pit gap the same width is left to the edge's own press, as before: with this look
      //  on every gap the middle bot jumped 1-8's 120 px chase gaps from his full press distance and fell in, chaseBots, INT-11 11-15)
      const past = under && dir * (p.x + dir * look - lip) > 0 && this.wetBetween(lip, p.x + dir * look);
      // (SKILLS.boardLog: a log drifting his way that is still mostly under the bank's lip is no floor ahead until he can stop on it,
      //  so he waits at the lip and hops on as at any river (the ride wait below). Read as floor, 28 px down (river.ts LOG_DROP) inside
      //  this look's 40, he ran off the lip at full speed, came down a few px from its front and ran off it into the water: 2-7's toy,
      //  home Easy seed 1, the careful middle player, x 7650 onto a log 64 px out (of 240), again at x 5788 and 3191; 2-4 of the 4-8
      //  lives every home race lost (trace-27g.txt 5; the lead's GO, ENG-27g). "Mostly under": less than half its length past the lip)
      // (KEEP-THE-ROAD, LINE_SKILL.keepRoad: once he has read his road at a fork, a piece of the OTHER road is neither his floor ahead nor
      //  his jump across: at 2-8's fork, with time enough, the porch level off the wall-step read as floor ahead and he hopped onto it on
      //  the low road (ENG-28e's pushback; the lead's ruling). ROAD_TRIPS counts the reads it changed: none where no fork was read)
      const kept = (q: Platform) => LINE_SKILL.keepRoad && q !== under && !!this.otherRoad?.has(q);
      const seen = this.floorAt(p.x + dir * look, p.y, 40);
      const fa = seen && kept(seen) ? null : seen;
      if (seen && !fa) ROAD_TRIPS.n++;
      const underLip = SKILLS.boardLog && !!under && under.type !== 'drift' && fa?.type === 'drift' && fa.drift?.dir === dir && fa.y > p.y + 6 && (dir > 0 ? fa.x + fa.width - lip : lip - fa.x) < fa.width / 2;
      const ahead = fa && !underLip && (!past || this.floorAt(lip + dir * 24, p.y, 40));
      // (up the far bank, SKILLS.bankUp: at a river's far end the bank stands a step up from the log (river.ts LOG_DROP, 28 px), so it
      //  reads as floor ahead and the gap logic below never runs, and a log running back at him never carries him under it to be handed
      //  over. He walked into its face, stood while the log carried him off, walked off its end and splashed back, again, until rescued:
      //  2-1 child Easy seeds 20 and 23, x 19,576 and 26,074, FIX-GATES 11-15. The bank face in a hop's reach, he hops up onto it now)
      if (SKILLS.bankUp && under?.type === 'drift' && under.drift && under.drift.dir !== dir) {
        const front = dir > 0 ? under.x + under.width : under.x;
        const up = this.sim.platforms.find((q) => q.type !== 'drift' && !q.broken && q.y < p.y - 6 && q.y > p.y - 70 && (dir > 0 ? q.x >= front - 2 && q.x - p.x < 90 : q.x + q.width <= front + 2 && p.x - (q.x + q.width) < 90));
        // (SKILLS.floatSure, ENG-PLANT (the lead's ruling A, rule 28): the hop up the face is the hop judged, as the race judges its
        //  bank hop: drawn once for the wait, pressed only when gateSees lands it on the bank with the gate's 24 px; refused, he stands and
        //  the log hands him back. Pressed blind (jumpFor) off a log running back at him, the log carried him away through his thumb's lag
        //  and he came down short of the face: 2-1 adult Normal seed 12, three lives at the both-ways back river and rescued (riverRide.test))
        if (up && SKILLS.floatSure) {
          const rv = (this.sim.stage as { rivers?: RiverZone[] }).rivers;
          const cr = ((floatAt(rv, under)(t + DT) - floatAt(rv, under)(t)) / DT) * RIDE.keep.x;
          const cv = Math.abs(cr) < 400 ? cr : 0, vx = p.vx + cv;
          const h = this.aim.at(dir as -1 | 1, t, (d) => this.drawHop(d));
          if (this.gateSees(up, floatAt(rv, up), p.x, p.y, dir as -1 | 1, h, t, vx, 24, cv)) {
            if (HOP_TRACE.on) { this.judged = null; this.judge('bankUp', [up], [0], dir as -1 | 1, h.hold, vx, cr, 24, h); }
            this.gateHop = h;
            this.aim.end();
            return this.startJump(dir, 'single', false);
          }
          // (ENG-PLANT-c, the lead's packet: a refused hop leaves a WAY ON, never a stand until rescued. Standing, the log running back at
          //  him carries him away from the face, so a refused aim is refused for the whole ride: 2-1 child Normal seed 1 stood 6 s, rode
          //  back, boarded, stood 5 s and was rescued at x 19,576 (candidate 2). (1) the hop of his own table that the gate lands on the
          //  bank (tablePick); (2) none yet and the face still ahead with log under his feet: he walks on toward it, nearer each frame,
          //  and the gate asks again; (3) at the face with no hop of his that lands: he stands, and the log hands him back)
          const alt = this.tablePick([up], dir as -1 | 1, vx, 24, cv);
          if (alt) {
            if (HOP_TRACE.on) { this.judged = null; this.judge('bankUp', [up], [0], dir as -1 | 1, alt.hold, vx, cr, 24, alt); }
            this.gateHop = alt;
            this.aim.end();
            return this.startJump(dir, alt.kind, false);
          }
          if (HOP_TRACE.on) this.judged = null;
          const face = dir > 0 ? up.x : up.x + up.width;
          this.pending = null; this.lateArmed = null; this.clockHeld = true; this.blockedT = 0;
          return dir * (face - p.x) > 30 && dir * (front - p.x) > 30 ? side(dir) : {};
        }
        if (up) return this.startJump(dir, this.jumpFor(p, dir, under), false);
      }
      if (!ahead) {
        const on = this.prog.target(p, 160);
        // (a ledge at about his height just across the gap is a jump, whatever the way does after it: 2-7's lifts, round 4, the kid
        // walked off a plank into the river six times because the route dropped down past the next bank)
        const ledge = (q: Platform) => !q.broken && q.type !== 'drift' && Math.abs(q.y - p.y) < 50 && (dir > 0 ? q.x > p.x && q.x - p.x < 150 + who.edgeAim : q.x + q.width < p.x && p.x - (q.x + q.width) < 150 + who.edgeAim);
        // (and KEEP-THE-ROAD: a ledge of the other road is not his jump, above)
        const across = this.sim.platforms.some((q) => ledge(q) && !kept(q)) && !fa;
        if (this.otherRoad && !across && !fa && this.sim.platforms.some(ledge)) ROAD_TRIPS.n++;
        // (a tier bot sees a pit: where nothing stands under the edge for 400 px, the way down to a lower ledge across it is a jump)
        const pit = !!who.holdQ && !this.floorAt(p.x + dir * (look + 40), p.y, 400);
        // (a way DOWN goes on by dropping: where the way on is under him he steps off, even with a catch at about his height across the
        //  gap (a catch is there for a miss; jumped onto, it left him a storey off the way, dithering, ENG-W3a's drafted 3-1). A run keeps
        //  the jump, as above)
        const wayDown = (this.sim.stage as { gen2?: { tower?: { flow?: string } } }).gen2?.tower?.flow === 'down';
        const drops = on && on.y > p.y + 50 && (!across || wayDown || this.offWayDown) && (!pit || this.offWayDown) && (wayDown || this.offWayDown || !this.walkOffShort(p, dir as -1 | 1, on));
        // (KEEP-THE-ROAD's STEP-OFF: dropping where the other road's ledge is in reach, he goes at a stand, never at a run: Pokey is 44 px
        //  wide, so at a run a 60 px level gap is 16 px of air and he came down on the porch, ENG-28e. Slowed under 30 px/s, he steps off)
        if (drops && this.otherRoad && Math.abs(p.vx) > 30 && this.sim.platforms.some((q) => ledge(q) && kept(q))) return {};
        // (a log or a lily pad drifting across the gap: he can see it, so he waits at the edge until it is near, up to 6 s)
        // (the drifting log he stands on, read by his feet (the engine's standingOn) where his middle is already past its end in his way,
        //  counts for ONE thing: the upstream gate's judged hop to the next log, pressed from where he stands (below, after `lands`).
        //  2-1 child Easy 3 (R-165.465 C12): read by his middle alone #86 (running back at him) was no floor, the gate never judged the
        //  hop to #87, and the edge plan's late press (a look of 0 px) walked him off its front at x 19,993 into the water, splashed
        //  back to #81 and the same front again until rescued. C12 read it as his floor for every river block: on a log running HIS way
        //  the ride wait ran where the edge plan had flown him to the liana (lianaRide's catch toy, middle Easy v2: 1,1,1,1,0 to
        //  1,0,1,1,0); on one running at him, where the gate refused or nothing was in reach, its stand gave no input at a lip he had
        //  already passed, and his walk slid him off it with no press (2-1 kid Normal 13 at 102.47, #72, x 19,928: drowned; C11's edge
        //  plan had a press pending and flew him off the lip). So (C14) the floor stays the one by his middle, and the log by his feet
        //  only adds that judged hop; refused, he goes on exactly as before. hopJudged.test.ts 'his middle past a drifting log's front')
        const feetOn = p.grounded ? this.sim.platforms.find((q) => q.id === this.sim.standingOn) : undefined;
        const here = this.floorAt(p.x, p.y, 6);
        const feetLog = !here && feetOn?.type === 'drift' && feetOn.drift && feetOn.drift.dir !== dir && dir * (p.x - (dir > 0 ? feetOn.x + feetOn.width : feetOn.x)) > 0 ? feetOn : null;
        // (ENG-W2b: a float is near when a hop he makes now, or a beat later as his thumb gets there, comes down on it where it will be,
        // hopLandsOn; drifting logs come out from under the bank at his feet, so every log on the water is looked at, not only those ahead)
        const rivers = (this.sim.stage as { rivers?: RiverZone[] }).rivers;
        // (a hop off a log keeps the log's sideways speed, the one carry rule (engine.ts groundJump, RIDE.keep): flown with it)
        const carry = here?.drift ? ((floatAt(rivers, here)(t + DT) - floatAt(rivers, here)(t)) / DT) * RIDE.keep.x : 0;
        const lands = (q: Platform) => [0, 0.1, 0.2].some((lag) => hopLandsOn(q, floatAt(rivers, q), p.x + (p.vx + carry) * lag, p.y, dir as -1 | 1, who.hold[0], t + lag, p.vx + (Math.abs(carry) < 400 ? carry : 0), 24, Math.abs(carry) < 400 ? carry : 0));
        // (the log by his feet, his middle past its front: the upstream gate's judged hop to the next log, as the gate below flies it from
        //  a log he stands on (SKILLS.floatSure's `next`: lands at lag 0, 0.1 or 0.2; the aim held for the wait; gateSees with 24 px))
        if (feetLog && SKILLS.ride && !drops && SKILLS.upstream && SKILLS.floatSure) {
          const fc = ((floatAt(rivers, feetLog)(t + DT) - floatAt(rivers, feetLog)(t)) / DT) * RIDE.keep.x, cv = Math.abs(fc) < 400 ? fc : 0, vx = p.vx + cv;
          const logs = this.sim.platforms.filter((q) => q !== feetLog && q.type === 'drift' && !q.broken && Math.abs(q.y - p.y) < 70 && Math.abs(q.x - feetLog.x) < 600);
          if (logs.some((q) => [0, 0.1, 0.2].some((lag) => hopLandsOn(q, floatAt(rivers, q), p.x + (p.vx + fc) * lag, p.y, dir as -1 | 1, who.hold[0], t + lag, vx, 24, cv)))) {
            const h = this.aim.at(dir as -1 | 1, t, (d) => this.drawHop(d));
            if (logs.some((q) => this.gateSees(q, floatAt(rivers, q), p.x, p.y, dir as -1 | 1, h, t, vx, 24, cv))) {
              if (HOP_TRACE.on) { this.judged = null; this.judge('upstream', logs, [0], dir as -1 | 1, h.hold, vx, fc, 24, h); }
              this.gateHop = h;
              this.aim.end();
              this.edgeWait = -1;
              return this.startJump(dir, 'single', false);
            }
          }
        }
        if (SKILLS.ride && !drops && here && here.type !== 'drift' && here.type !== 'moving') {
          const edgeX = dir > 0 ? here.x + here.width : here.x;
          // (a lift or a lily pad, 'moving', keeps the read it always had: near the edge now)
          const ahead = (q: Platform) => (dir > 0 ? q.x + q.width > edgeX && q.x < edgeX + 320 : q.x < edgeX && q.x + q.width > edgeX - 320);
          const floats = this.sim.platforms.filter((q) => (q.type === 'drift' || q.type === 'moving') && !q.broken && Math.abs(q.y - p.y) < 70 && (q.type === 'drift' ? Math.abs(q.x + q.width / 2 - edgeX) < 400 : ahead(q)));
          const near = floats.some((q) => (q.type === 'drift' ? lands(q) : dir > 0 ? q.x - edgeX < 90 && q.x + q.width - edgeX > 40 : edgeX - (q.x + q.width) < 90 && edgeX - q.x > 40));
          if (HOP_TRACE.on && near) this.judge('edgeWait', floats.filter((q) => q.type === 'drift'), [0, 0.1, 0.2], dir as -1 | 1, who.hold[0], p.vx + (Math.abs(carry) < 400 ? carry : 0), carry);
          // (SKILLS.floatSure, ENG-27m M2, the hop judged is the hop flown (level.md rule 28): the wait ended on a hop at lag 0, 0.1 OR
          //  0.2 s from where he stands, held who.hold[0], and the edge code below then pressed another hop (its aim point, his thumb lag, a
          //  hold drawn from holdQ, kind drawn): later, from another x, held shorter, and he came down behind a log drifting away (2-7 home
          //  middle Normal 5: judged x 8990 lag 0.1, flown 0.7 s later from x 8964 held 0.169, lost; judged x 4833 lag 0.2, flown x 4825
          //  held 0.137, lost; hopJudged.test.ts). Now the hop is pressed only on the frame it lands from where he stands (lag 0), a single
          //  held exactly the hold judged; a hop that lands only a beat later is waited for, standing, and judged again next frame)
          if (SKILLS.floatSure && near) {
            const cv = Math.abs(carry) < 400 ? carry : 0, vx = p.vx + cv;
            const drifts = floats.filter((q) => q.type === 'drift');
            if (drifts.some((q) => lands(q))) {
              // (the lead's ruling: the hop he will fly, drawn once for the wait by the testers' habit, judged from where he stands)
              const h = this.aim.at(dir as -1 | 1, t, (d) => this.drawHop(d));
              if (drifts.some((q) => this.gateSees(q, floatAt(rivers, q), p.x, p.y, dir as -1 | 1, h, t, vx, 24, cv))) {
                this.edgeWait = -1;
                if (HOP_TRACE.on) { this.judged = null; this.judge('edgeWait', drifts, [0], dir as -1 | 1, h.hold, vx, carry, 24, h); }
                this.gateHop = h;
                this.aim.end();
                return this.startJump(dir, 'single', false);
              }
              // (the gate refused: the `near` probe's judgment above is no judgment of a hop he will press (the lead's ruling A, ENG-27p:
              //  left in place, the edge stand's press 0.37 s later picked it up, 2-7 home middle Normal 2 x 15632))
              if (HOP_TRACE.on) this.judged = null;
              // (refused with the target in reach (lands): he stands by choice (clockHeld), holding the aim drawn when the wait began, and the
              //  gate judges it again next frame as the logs move; a press decided before (a pending thumb, a late walk-off armed) is dropped,
              //  so the stopped-dead read never decides a hop no gate judged (seed 2 x 11408; home middle Normal 2 t 20.17 x 14674, ENG-27n).
              //  The 0.5 s beat and its redraw are deleted (the lead's ruling, ENG-27s): a wait has one aim)
              if (this.edgeWait < 0) this.edgeWait = t;
              this.pending = null; this.lateArmed = null; this.clockHeld = true; this.blockedT = 0; return {};
            } else this.aim.end();
          }
          if (floats.length && !near) {
            if (this.edgeWait < 0) this.edgeWait = t;
            // (SKILLS.floatSure: he stands by choice, clockHeld, so the stopped-dead read never decides a hop no gate judged)
            if (t - this.edgeWait < 6) { if (SKILLS.floatSure) { this.clockHeld = true; this.blockedT = 0; this.pending = null; } return {}; }
            // (c27, the lead's ruling (A)+(B) (SKILLS.floatSure, rule 28: the judged hop is the hop flown): at the wait's 6 s cap he went
            //  BLIND (the fall-through to the edge's own press: a bank hop no gate judged, from wherever the wait stood him, 46-81 px back
            //  of the lip), fell short, was set back by the water and waited 6 s again, three rounds (2-7 c26 race home middle Normal 1 at
            //  bank f83, post middle Normal 5 at f78: WON -> LOST). The logs W1 waits for there run under the banks and never bridge the
            //  gap: the way on is the far bank. Now, at the cap only: (B) he walks to his take-off point at the lip (FRONT_STAND_PX, the
            //  front stand's on a log); then (A) the gate judges the far bank in view and the logs in view with the hop he will press (the
            //  aim drawn by the testers' habit, held for the wait: a double only when his own habit draws one) from where he stands; judged
            //  -> pressed as judged; refused -> he stands by choice and the gate judges again next frame (the `near` gate above as a log
            //  comes near). The wait and its 6 s are untouched; a lift or a lily pad alone keeps the old go)
            const drifts = floats.filter((q) => q.type === 'drift');
            if (SKILLS.floatSure && drifts.length) {
              if (dir * (edgeX - p.x) > c26StandPx(who)) { this.pending = null; this.lateArmed = null; return side(dir); }
              const banks = this.sim.platforms.filter((q) => q !== here && q.type !== 'drift' && q.type !== 'moving' && !q.broken && Math.abs(q.y - p.y) < 70 && (dir > 0 ? q.x >= edgeX && q.x - edgeX < 400 : q.x + q.width <= edgeX && edgeX - (q.x + q.width) < 400));
              const to = [...banks, ...drifts];
              const cv = Math.abs(carry) < 400 ? carry : 0, vx = p.vx + cv;
              const h = this.aim.at(dir as -1 | 1, t, (d) => this.drawHop(d));
              if (to.some((q) => this.gateSees(q, floatAt(rivers, q), p.x, p.y, dir as -1 | 1, h, t, vx, 24, cv))) {
                this.edgeWait = -1;
                if (HOP_TRACE.on) { this.judged = null; this.judge('edgeCap', to, [0], dir as -1 | 1, h.hold, vx, carry, 24, h); }
                this.gateHop = h;
                this.aim.end();
                return this.startJump(dir, h.kind, false);
              }
              // (the held aim was drawn for the logs when the wait began, a short single by his habit; refused, the hop of his own table
              //  the gate lands (tablePick, bankUp's step 1, ENG-PLANT-c: a refused hop leaves a WAY ON; a double only where his own table
              //  has one): c27 (A)+(B) with the held aim alone stood 21 s at the lip of 2-7's home f71 and post f78 (the far bank ~150 px,
              //  the aim 0.111-0.159), rescued, while his single 0.329 and doubles 0.118 landed every frame)
              const alt = this.tablePick(to, dir as -1 | 1, vx, 24, cv);
              if (alt) {
                this.edgeWait = -1;
                if (HOP_TRACE.on) { this.judged = null; this.judge('edgeCap', to, [0], dir as -1 | 1, alt.hold, vx, carry, 24, alt); }
                this.gateHop = alt;
                this.aim.end();
                return this.startJump(dir, alt.kind, false);
              }
              if (HOP_TRACE.on) this.judged = null;
              if (W1_CAP.on) this.capNote(t, p.x, drifts);
              this.pending = null; this.lateArmed = null; this.clockHeld = true; this.blockedT = 0; return {};
            }
          }
        }
        // (and riding a drifting log: he waits on it until the next log or the bank is near, LV-2 round 2: he used to hop off the end
        // of the log the moment he reached it, whatever was ahead, which a person watching the river does not)
        if (SKILLS.ride && !drops && here && here.type === 'drift') {
          const edgeX = dir > 0 ? here.x + here.width : here.x;
          const bank = this.sim.platforms.some((q) => q !== here && q.type !== 'drift' && !q.broken && Math.abs(q.y - p.y) < 70 && (dir > 0 ? q.x - edgeX < 80 && q.x + q.width > edgeX : edgeX - (q.x + q.width) < 80 && q.x < edgeX));
          const next = this.sim.platforms.some((q) => q !== here && q.type === 'drift' && !q.broken && Math.abs(q.y - p.y) < 70 && Math.abs(q.x - here.x) < 600 && lands(q));
          // (racing, SKILLS.race: on a stage's race leg with its pacer off (pacer.ts, 2-7's mail boat) a log running his way is ridden only
          // while nothing is in reach: the next log or the far bank in a hop, he hops now off its front end, as the flights' careful middle
          // player does (2-7.md FLOWN: a hop the first frame its landing is sure, wanting 50 px of log each side); riding every log in is
          // the ride-only player, who loses the race by its rule)
          const pacer = (this.sim.stage as { pacer?: Pacer }).pacer;
          const bankIn = (q: Platform) => q !== here && q.type !== 'drift' && !q.broken && Math.abs(q.y - p.y) < 70 && (dir > 0 ? q.x - edgeX < 80 && q.x + q.width > edgeX : edgeX - (q.x + q.width) < 80 && q.x < edgeX);
          // (SKILLS.floatSure, the lead's ruling (rule 28): the hop he will fly, drawn once for the ride by the testers' habit (a double
          //  as often as they press one), is the hop judged, from where he stands, onto the bank or the next log; not sure, he rides on.
          //  It was judged a single held who.hold[0] and flown as jumpFor and the draws made it: every race row a double, hopJudged.test)
          const raceLegal = SKILLS.race && pacer && here.drift && here.drift.dir === dir && pacerOff(pacer, p.x, p.y);
          if (SKILLS.floatSure && raceLegal) {
            const cv = Math.abs(carry) < 400 ? carry : 0, vx = p.vx + cv;
            const banks = this.sim.platforms.filter(bankIn);
            const logs = this.sim.platforms.filter((q) => q !== here && q.type === 'drift' && !q.broken && Math.abs(q.y - p.y) < 70 && Math.abs(q.x - here.x) < 600);
            const seesBank = (c: DrawnHop) => banks.some((q) => this.gateSees(q, floatAt(rivers, q), p.x, p.y, dir as -1 | 1, c, t, vx, 24, cv));
            const sees = (c: DrawnHop) => seesBank(c) || logs.some((q) => this.gateSees(q, floatAt(rivers, q), p.x, p.y, dir as -1 | 1, c, t, vx, RACE_MARGIN, cv));
            // (the aimed flight's airtime to its safe landing: on a bank with 24 px, on a log with RACE_MARGIN, as `sees` reads it; one
            //  flight comes down once, so the first it lands on)
            const air = (c: DrawnHop): number | null => {
              let a: number | null = null;
              for (const q of banks) { const v = this.gateAir(q, floatAt(rivers, q), p.x, p.y, dir as -1 | 1, c, t, vx, 24, cv); if (v !== null && (a === null || v < a)) a = v; }
              for (const q of logs) { const v = this.gateAir(q, floatAt(rivers, q), p.x, p.y, dir as -1 | 1, c, t, vx, RACE_MARGIN, cv); if (v !== null && (a === null || v < a)) a = v; }
              return a;
            };
            // (E, the honest middle (the lead's ruling): he picks, from the tier's calibrated tables with no noise, the hop whose AIMED
            //  flight comes down safe SOONEST (the shortest airtime; ties: the smaller hold; the lead's ruling on "smallest", ENG-27w), and
            //  only then is the thumb's noise drawn for it (drawHop at the press: its drift, slip and late let-go flown, never read by the
            //  pick). A tier with no table keeps the held drawn aim (D'))
            const cands = raceCandidates(who);
            const pick = cands.length ? racePick(cands, air) : null;
            const h = cands.length ? (pick ? { ...pick, thumb: this.drawHop(dir as -1 | 1).thumb } : null) : this.aim.at(dir as -1 | 1, t, (d) => this.drawHop(d));
            const onBank = !!h && seesBank(h);
            if (h && (cands.length || onBank || sees(h))) {
              this.edgeWait = -1;
              if (HOP_TRACE.on) {
                this.judged = null;
                if (onBank) this.judge('race', banks, [0], dir as -1 | 1, h.hold, vx, 0, 24, h);
                else this.judge('race', logs, [0], dir as -1 | 1, h.hold, vx, 0, RACE_MARGIN, h);
              }
              this.gateHop = h;
              this.aim.end();
              return this.startJump(dir, this.jumpFor(p, dir, here), false);
            }
            // (ENG-PLANT-CI, rule 28, the race's FRONT STAND (c26's front stand, the lead's ruling (A), on the race leg's log running HIS
            //  way): refused mid-log, he walks to the log's front before he rides, where the hop onto the next log lands ("he hops now off
            //  its front end"), never where his landing set him down. 2-7 post middle Normal 5 (CI-2): down on #51 143 px behind its front,
            //  every pick refused for 4.3 s, ridden to the far bank, the race LOST by 3.20 s; from the front the double onto #52 lands.
            //  Only where the log is handed on to a floor, or he can walk back from its front before it goes under (the handed stand's own
            //  rule below: a bot never stands on a carrier until it carries him into a rescue))
            if (here.drift && dir * (edgeX - p.x) > raceStandPx(who)) {
              const d = here.drift, endX = dir > 0 ? d.x1 : d.x0, fx = edgeX - dir * raceStandPx(who), rear = dir > 0 ? here.x : here.x + here.width;
              const handedOn = this.sim.platforms.some((q) => q.type !== 'drift' && !q.broken && Math.abs(q.y - p.y) < 70 && q.x - 80 < endX && q.x + q.width + 80 > endX);
              if (handedOn || ((endX - dir * 10) - fx) * dir / d.speed >= who.stopReact + Math.abs(fx - rear) / PHYS.maxRun) { this.pending = null; this.lateArmed = null; return side(dir); }
            }
          }
          // (handed to the bank, SKILLS.handed: a log running his way carries him onto the bank it slides under; he rides it in)
          if (SKILLS.handed && here.drift && here.drift.dir === dir) {
            this.edgeWait = -1;
            // (SKILLS.floatSure, ENG-PLANT-d, the lead's invariant: a bot that refuses a hop never stands on a carrier until it is carried
            //  into a rescue. A log is handed on only where its run ends under a floor; a tailed river's log goes under at its run's end
            //  with the bank `tail` px on (riverEnd), so the stand rides him into the water: 2-4 adult Normal 30, x 10,766, set down 3
            //  times, rescued (vineFromLog refused the liana over the tail each ride). He waits while the hop stays open; before his feet
            //  reach the under point (his stopReact plus the walk back to the log's rear end), he steps back: the hop onto the log behind
            //  him when the gate lands it (gateSees, the aim he draws for it), else the walk back toward the log's rear end, never off it)
            const d = here.drift, endX = dir > 0 ? d.x1 : d.x0;
            const handedOn = this.sim.platforms.some((q) => q.type !== 'drift' && !q.broken && Math.abs(q.y - p.y) < 70 && q.x - 80 < endX && q.x + q.width + 80 > endX);
            if (SKILLS.floatSure && !handedOn) {
              const back = (-dir) as -1 | 1, rear = dir > 0 ? here.x : here.x + here.width;
              const left = ((endX - dir * 10) - p.x) * dir / d.speed;
              const walk = Math.abs(p.x - rear) / PHYS.maxRun;
              if (left < who.stopReact + walk) {
                const cv = Math.abs(carry) < 400 ? carry : 0, vx = p.vx + cv;
                const behind = this.sim.platforms.filter((q) => q !== here && q.type === 'drift' && !q.broken && q.drift?.dir === dir && Math.abs(q.y - p.y) < 70 && back * (q.x + q.width / 2 - (here.x + here.width / 2)) > 0 && Math.abs(q.x - here.x) < 600);
                const h = this.aim.at(back, t, (k) => this.drawHop(k));
                if (behind.some((q) => this.gateSees(q, floatAt(rivers, q), p.x, p.y, back, h, t, vx, 24, cv))) {
                  if (HOP_TRACE.on) { this.judged = null; this.judge('stepBack', behind, [0], back, h.hold, vx, carry, 24, h); }
                  this.gateHop = h;
                  this.aim.end();
                  return this.startJump(back, 'single', false);
                }
                if (Math.abs(p.x - rear) > 20) return side(back);
              }
            }
            // (CI-13, rule 28: the ride is a stop he MEANS (a bare stand, let go: thumbify, R-165.465; once this line's stopMeant): a bare {} was
            //  never let go by a bot with no holdQ (the kid, the adult; thumbify's late lift-off re-arms every frame, R-165.59). 2-4 kid Easy
            //  19 on CI-12: handed this stand on log #48 52 px from its front at 47.833, ran on at 285 px/s and off the front into the water
            //  at 48.100, set down; on CI-11 the same off #75 at 77.633)
            return {};
          }
          // (against the flow, SKILLS.upstream: the next log or the bank in reach, he hops now off the front end, a press made standing on
          // the log, never a late walk-off into the water; out of reach, he stands, and the log hands him back to the bank he came from)
          if (SKILLS.upstream && here.drift && here.drift.dir !== dir) {
            this.edgeWait = -1;
            if (HOP_TRACE.on && next) {
              this.judged = null;
              this.judge('upstream', this.sim.platforms.filter((q) => q !== here && q.type === 'drift' && !q.broken && Math.abs(q.y - p.y) < 70 && Math.abs(q.x - here.x) < 600), [0, 0.1, 0.2], dir as -1 | 1, who.hold[0], p.vx + (Math.abs(carry) < 400 ? carry : 0), carry);
            }
            // (SKILLS.floatSure, ENG-27m: the next log judged (lands: lag 0, 0.1 or 0.2) is hopped to on the frame the hop lands from
            //  where he stands, a single held exactly as judged; a beat later is stood for on the log, which carries him as lands reads.
            //  The press drew its own hold (as short as 0.034 s) and kind: 2-7 home middle Normal 2 x 14902, judged lag 0.1, flown at once
            //  as a double, lost; hopJudged.test.ts)
            if (SKILLS.floatSure && next) {
              const cv = Math.abs(carry) < 400 ? carry : 0, vx = p.vx + cv;
              const logs = this.sim.platforms.filter((q) => q !== here && q.type === 'drift' && !q.broken && Math.abs(q.y - p.y) < 70 && Math.abs(q.x - here.x) < 600);
              const h = this.aim.at(dir as -1 | 1, t, (d) => this.drawHop(d));
              if (logs.some((q) => this.gateSees(q, floatAt(rivers, q), p.x, p.y, dir as -1 | 1, h, t, vx, 24, cv))) {
                if (HOP_TRACE.on) { this.judged = null; this.judge('upstream', logs, [0], dir as -1 | 1, h.hold, vx, carry, 24, h); }
                this.gateHop = h;
                this.aim.end();
                return this.startJump(dir, 'single', false);
              }
              // (refused with the next log in reach: he stands on the log holding the aim (the log hands him on); the 0.5 s beat and its
              //  redraw deleted, ENG-27s. The old press here fired a hop no gate judged, home middle Normal 2 t 21.67, 36.47, 39.33, ENG-27n)
              // (SKILLS.reAim, ENG-BOT27: on a river every log runs at one speed, so from a log the gap to the next never changes while he
              //  waits: a held aim the gate refuses now is refused for the whole ride. Seen refused for his tier's reaction (stopReact), the
              //  wait ends and he picks again, as a player who sees his hop will not reach does. Held, the child stood at an at-him log's
              //  front end with a 0.033 s tap the gate never saw reach the next log 80 px off, rode back to the bank and boarded again until
              //  rescued: 2-7 draft child Normal seeds 6 x 9412 and 8 x 8702, the stage's 'water ahead' stall (seeds 1-20 rescues 11 -> 3)
              //  The child's skill only (FirstTimer.reAim, ENG-BOT27b, the lead's ruling): on every bot it moved pacerLay's careful middle)
              // (c26, the FRONT STAND (the lead's ruling (A), rule 28: the judged hop is the hop flown, from where he actually stands): on a log
              //  running back at him, refused mid-log, he walks to the front before he stands. The gap branch fires where his tier's press
              //  distance reaches past the lip, and gateSees judges from p.x, so from mid-log no hop ever landed and the log handed him back
              //  until rescued: 2-7 c25 expert Normal 29 on #37 76 px behind its front (x 13,079), five hand-backs; handBack toy, riverRide.test)
              // (ENG-PLANT-CI, rule 28: the reAim expiry comes BEFORE the front stand's walk. On c26 the walk returned first, so a refused aim
              //  was never ended while the walk was asked for; the child's rhythm (intend -> rhythm) eats that walk, so he stood mid-log with the
              //  stale aim and rode back to the bank: riverRide's reAim toy, phases 0.5 and 1.5 'back' (traced: intend {right}, rhythm {}, no
              //  re-draw for 1.2 s at 46 px from the front; base re-drew at +0.467 s and hopped). The child's skill only, as before)
              if (SKILLS.reAim && who.reAim && t - this.aim.since > who.stopReact) this.aim.end();
              if (dir * (edgeX - p.x) > c26StandPx(who)) { this.pending = null; this.lateArmed = null; return side(dir); }
              this.pending = null; this.lateArmed = null; this.clockHeld = true; this.blockedT = 0; return {};
            }
            // (SKILLS.floatSure, ENG-PLANT (the lead's ruling A, rule 28): the far bank in reach and no log, the hop onto the bank is the hop
            //  judged, as the race judges its bank hop: pressed only when gateSees lands it on the bank with the gate's 24 px; refused,
            //  he stands and the log hands him back. Pressed blind (jumpFor) off a log running back at him, the log carried him away through
            //  his thumb's lag and he came down short of the bank: 2-1 adult Normal seed 12, x 25,440 -> 25,607 into the water, three lives
            //  at the both-ways back river and rescued (riverRide.test; it crossed clean only by the phase the run reached it at))
            if (SKILLS.floatSure && bank) {
              const cv = Math.abs(carry) < 400 ? carry : 0, vx = p.vx + cv;
              const banks = this.sim.platforms.filter((q) => q !== here && q.type !== 'drift' && !q.broken && Math.abs(q.y - p.y) < 70 && (dir > 0 ? q.x - edgeX < 80 && q.x + q.width > edgeX : edgeX - (q.x + q.width) < 80 && q.x < edgeX));
              const h = this.aim.at(dir as -1 | 1, t, (d) => this.drawHop(d));
              if (banks.some((q) => this.gateSees(q, floatAt(rivers, q), p.x, p.y, dir as -1 | 1, h, t, vx, 24, cv))) {
                if (HOP_TRACE.on) { this.judged = null; this.judge('upstream', banks, [0], dir as -1 | 1, h.hold, vx, carry, 24, h); }
                this.gateHop = h;
                this.aim.end();
                return this.startJump(dir, 'single', false);
              }
              // (ENG-PLANT-c, the lead's packet: a refused hop leaves a WAY ON. The log runs back at him, so the bank he stands refused at
              //  only draws away: the hop of his own table that the gate lands on it (tablePick) is pressed; none: he stands at the log's
              //  front, and the log hands him back to the bank behind, a new boarding and a new aim)
              const alt = this.tablePick(banks, dir as -1 | 1, vx, 24, cv);
              if (alt) {
                if (HOP_TRACE.on) { this.judged = null; this.judge('upstream', banks, [0], dir as -1 | 1, alt.hold, vx, carry, 24, alt); }
                this.gateHop = alt;
                this.aim.end();
                return this.startJump(dir, alt.kind, false);
              }
              if (HOP_TRACE.on) this.judged = null;
              this.pending = null; this.lateArmed = null; this.clockHeld = true; this.blockedT = 0; return {};
            }
            this.aim.end();
            // (c26, the front stand: nothing in reach, he stands at the log's front, where a hop lands when the next log comes round, not
            //  where his look stopped him: 2-7 c25 middle Easy 11 stood on #19 37 px from its rear (x 9,379), handed back to #16, rescued)
            if (!next && !bank && dir * (edgeX - p.x) > c26StandPx(who)) return side(dir);
            // (ENG-BAT job 6, a refused hop leaves a WAY ON (ENG-PLANT-c) here too: at the front of a log running back at him, the next log
            //  and the far bank out of his MEAN hop's reach (who.hold[0], `next` and `bank` above), the hop of his own table that the gate
            //  lands on one of them (tablePick: the next log as it slides out from under the bank, or the bank's step) is pressed; none,
            //  he stands, and the log hands him back. With the stand alone, 2-1 child Normal 11 stood at #88's front 43 px back from it
            //  (x 19,842, t 233.4) while the log behind slid out 80 px off, its mean hop never landing, rode back 5.9 s to the near bank,
            //  five times, rescued (riverRide.test 'against the flow' and 'never runs off the front'; ENG-LIP's trace))
            if (!next && !bank && SKILLS.floatSure) {
              const cv = Math.abs(carry) < 400 ? carry : 0, vx = p.vx + cv;
              const on = this.sim.platforms.filter((q) => q !== here && !q.broken && Math.abs(q.y - p.y) < 70 && (q.type === 'drift' ? Math.abs(q.x - here.x) < 600
                : dir > 0 ? q.x >= edgeX - 2 && q.x - edgeX < 200 : q.x + q.width <= edgeX + 2 && edgeX - (q.x + q.width) < 200));
              const alt = this.tablePick(on, dir as -1 | 1, vx, 24, cv);
              if (alt) {
                if (HOP_TRACE.on) { this.judged = null; this.judge('upstream', on, [0], dir as -1 | 1, alt.hold, vx, carry, 24, alt); }
                this.gateHop = alt;
                this.aim.end();
                return this.startJump(dir, alt.kind, false);
              }
            }
            return next || bank ? this.startJump(dir, this.jumpFor(p, dir, here), false) : {};
          }
          if (!bank && !next) {
            if (this.edgeWait < 0) this.edgeWait = t;
            if (t - this.edgeWait < 6) return {};
          }
        }
        this.edgeWait = -1;
        const wall = tierEdge ? this.faceAhead(dir, 60) : null;
        const back = wall !== null ? this.bounceBack(dir, wall) : null;
        if (back) return back;
        if (!drops && tierEdge) {
          // (the measured press distance already holds his thumb's latency: the press comes now)
          const kind = this.jumpFor(p, dir, here);
          // (a late press is a walk-off: with a face ahead (a stump at a log's end, middle v3 on 164e4cf8: 9.4 s pressed against it,
          // the plan re-armed every second) there is no lip to walk off, so he jumps)
          if (tierEdge.how === 'late' && this.faceAhead(dir, 40) !== null) tierEdge.how = 'run';
          // (nor where the floor goes on a step UP from the lip with no face: a thin bough starting at the lip a hop up. A late press there
          // walks him off under it: middle Easy 10 dropped 320 px under s14:c (BUILD-26g); child Easy 37, once the way is read as one
          // slant (C), walked off #44 at 360 under #45 and fell back 8 times, rescued (BUILD-26j b26j/c37-lip.txt). He presses on the run,
          // as at a face; measured from the LIP, not from him: he presses `look` px before it)
          // (bounded by the jump's own reach: the run press comes only where a jump from where he stands lands on the step, reachJump /
          // reachJumpHeld (src/game/physics.ts:477, :485, jumpFor's own pick by setting) at the step's height; out of it he walks on to
          // it. Unbounded, child Normal 1-4 seed 8 pressed 227 px out from lip 955, a single reaching 156 there, BUILD-26j)
          const stepUp = tierEdge.how === 'late' ? this.stepUpAtLip(lip, p, dir) : null;
          if (stepUp) {
            const reach = this.who.setting === 'easy' ? reachJumpHeld(p.y - stepUp.y, kind === 'double') : reachJump(p.y - stepUp.y, kind === 'double');
            if (Math.abs(lip - p.x) > reach) return side(dir);
            tierEdge.how = 'run';
          }
          if (tierEdge.how === 'run' && kind === 'double' && who.readAim !== undefined && !tierEdge.read) {
            tierEdge.read = true;
            const near = drawQ(this.r, who.aimQ!, 0, 0, who.readAim);
            if (near < tierEdge.aim) {
              tierEdge.aim = near;
              return side(dir);
            }
          }
          if (tierEdge.how === 'run') return this.startJump(dir, kind, false);
          // (KEEP-HOPPING: on a sinking pad he never stops at its edge to stand his time: he goes)
          if (tierEdge.how === 'stand' && PAD_SKILL.keepHopping && here?.pad) return this.startJump(dir, kind, false);
          if (tierEdge.how === 'stand') {
            this.standing = { dir, until: -1 };
            return {};
          }
          this.lateArmed = { dir, t, here };
          return side(dir);
        }
        if (!drops) return this.decide(dir, this.jumpFor(p, dir, here), false, side(dir));
      }
      // an animal walking at him: hop it (or punch it, once told how), or walk on into it
      for (const m of e.enemies as any[]) {
        if (m.defeated) continue;
        // (an animal of the cast whose coil hurts on touch (PredatorDef.coil: the boa on its bough) never walks at him: the freeze is his
        // answer once told (freezePlan), else he walks on into it. Hopping a rearing coil is the expert's move, not a tier bot's yet:
        // ENG-19b, the lead 11:20 AM. 1-3's snakes have no coil: hopped or punched as before)
        if (m.kit && (e.cast?.members as Array<{ e: unknown; def: PredatorDef }> | undefined)?.some((q) => q.e === m && !!q.def.coil)) continue;
        const dx = (m.x - p.x) * dir;
        if (dx < 20 || dx > 130 || Math.abs(m.y + 12 - p.y) > 60) continue;
        if (!this.foeSeen.has(m.id)) this.foeSeen.set(m.id, this.r() < who.hopFoe);
        // (an animal of a stage's cast up on a low log he can walk into, R-165.150: from below his punch only shoves it, so he hops up
        // onto its log first, as a player standing in the log under it does; 1-3's finale, the kid's strands at c925d4e6)
        if (m.kit && p.grounded && p.y - (m.y + 14) > 15 && dx < 100) return this.decide(dir, 'single', false, side(dir));
        if (this.learned.has('punch') && dx < 110) {
          this.punchAt = t + who.hesitate;
          this.swapGap = between(this.r, who.swap);
          return {};
        }
        if (this.foeSeen.get(m.id) && dx < 90) return this.decide(dir, 'single', false, side(dir));
      }
    }
    // (ENG-PLANT-i, the lean candidate (the lead's ruling 1; c18's ride narrowed): landed on a log running his way whose front goes under
    //  or leaves no floor ahead (rideCase), he rides it (a stop he means) instead of this walk while that holds; the ride never carries
    //  him into a rescue (c4's handed check: a floor within 80 px of the run's end, else the walk back to its rear in time). The landing
    //  stop held only 0.1 s, then this walk ran him along #65 at a full run and his let-go ran him off its front: 2-1 adult Easy 5 on
    //  candidate 12, x 14,766, set down 3 times, rescued. c18 rode every log with no bank ahead and broke 7 of 2-1's 8 BAR rows)
    if (this.landRide !== null && SKILLS.floatSure && SKILLS.handed && p.grounded && dir !== 0) {
      const lr = this.sim.platforms.find((q) => q.id === this.sim.standingOn);
      if (!lr || lr.id !== this.landRide || !this.rideCase(lr, dir)) this.landRide = null;
      else {
        const d = lr.drift!, endX = dir > 0 ? d.x1 : d.x0;
        if (!this.handedAt(endX, p.y)) {
          const rear = dir > 0 ? lr.x : lr.x + lr.width;
          const left = ((endX - dir * 10) - p.x) * dir / d.speed;
          if (left < who.stopReact + Math.abs(p.x - rear) / PHYS.maxRun && Math.abs(p.x - rear) > 20) return side((-dir) as -1 | 1);
        }
        // (ENG-PLANT-CI, rule 28, the race's FRONT STAND, the second place that held him: on the race leg the log is ridden from its front,
        //  where the race gate's look reaches past it, never where the landing stop set him down. 2-7 post middle Normal 5 (CI-2): down on
        //  #51 at a run, the landing stop held him 143 px behind its front for 4.3 s (the race gate never looked), ridden to the far bank:
        //  the race LOST by 3.20 s. Only where the log is handed on to a floor or he can walk back from its front before it goes under)
        const pacer = (this.sim.stage as { pacer?: Pacer }).pacer, front = dir > 0 ? lr.x + lr.width : lr.x, fs = raceStandPx(who);
        if (SKILLS.race && pacer && d.dir === dir && pacerOff(pacer, p.x, p.y) && dir * (front - p.x) > fs) {
          const fx = front - dir * fs, rear = dir > 0 ? lr.x : lr.x + lr.width;
          if (this.handedAt(endX, p.y) || ((endX - dir * 10) - fx) * dir / d.speed >= who.stopReact + Math.abs(fx - rear) / PHYS.maxRun) return side(dir);
        }
        return {};
      }
    }
    return side(dir);
  }

  /** BONK-AFTER-THE-SNAP (SKILLS.bonkAfterSnap): the animal ahead he deals with this way, and what he does now (null: not his business) */
  private snapperPlan(fdir: -1 | 1): Pad | null {
    if (!SKILLS.bonkAfterSnap) { this.bonk = null; return null; }
    const c = this.e.cast as { members: Array<{ e: { id: number; kitBeat?: { clock: string; shift?: number } }; def: PredatorDef; s: PredatorState; cleared: boolean }> } | null;
    const p = this.sim.p, t = this.t, who = this.who;
    if (!c || !p.grounded || p.climbing) return null;
    const out = (q: { cleared: boolean; s: PredatorState }) => q.cleared || !!q.s.leaving || q.s.phase === 'gone';
    // (dazed with time left to run back and kick it: he knows it is there however far his bounce carried him. A bounce off its back at a
    // run (the hop off the last stone came down on it) carried him 220 px past, outside `behind`, with 1.2 s of its daze left, and he ran
    // on: middle Easy v2 on the level 30 px lay, ENG-25c). Once he has turned for it he keeps it while it is dazed (and after: it wakes near)
    const dazedReach = (q: { s: PredatorState }) => q.s.phase === 'stunned' && Math.max(0, Math.abs(q.s.x - p.x) - BONK.kick[1]) / PHYS.maxRun < q.s.stunUntil - (this.e as any).gameTime - BONK.dazedLeft;
    let m = this.bonk ? c.members.find((q) => q.e.id === this.bonk!.id) : undefined;
    if (m && (out(m) || Math.abs(m.s.y - p.y) > BONK.sameGround || (Math.abs(m.s.x - p.x) > BONK.sees && m.s.phase !== 'stunned'))) m = undefined;
    if (!m) {
      this.bonk = null;
      this.bonkSide = null;
      this.kickAt = null;
      m = c.members.find((q) => !out(q) && q.def.beatenBy.kick?.ends === 'chasedOff' && !!q.e.kitBeat
        && Math.abs(q.s.y - p.y) <= BONK.sameGround && (((q.s.x - p.x) * fdir > -BONK.behind && (q.s.x - p.x) * fdir < BONK.sees) || dazedReach(q)));
      if (!m) return null;
      this.bonk = { id: m.e.id, sawFour: false, goAt: -1 };
    }
    const toward: -1 | 1 = m.s.x >= p.x ? 1 : -1;
    const dx = Math.abs(m.s.x - p.x);
    const side = (d: -1 | 1): Pad => (d > 0 ? { right: true } : { left: true });
    // asleep, or dazed by his bonk with time left to reach it: walk in and kick it (a kick ends it 'chasedOff', the kit's data)
    const dazed = m.s.phase === 'stunned' && m.s.stunUntil - (this.e as any).gameTime > BONK.dazedLeft;
    if (m.s.asleep || dazed) {
      // (bonkBrake: dazed by his bonk, he means to kick from the moment it is dazed: his hesitation counts from then (m.s.t, its time
      //  dazed), so it is spent in the bounce's air; on the ground he steps in, never pausing between steers (rhythm), and the kick goes
      //  as he arrives. Begun only once in reach, a thumb that cannot let go at once (KID and ADULT's late lift-off re-arms, R-165.59)
      //  walked him on through it to its far side, adult Normal v3, v4)
      const lined = dazed && SKILLS.bonkBrake;
      if (dx > BONK.kick[1]) {
        if (!lined) { this.kickAt = null; return side(toward); }
        if (this.kickAt === null) this.kickAt = t - m.s.t + who.hesitate;
        if (t < this.kickAt) return {};
        this.steady = true;
        return side(toward);
      }
      // (close in is fine: the kick's box starts 8 px ahead of him and its body is 28 px either side of its middle; the flick turns him
      //  to it, engine.ts kickDir. Stepping back to a 'right' distance had him dither on the spot, middle Normal v3)
      if (this.kickAt === null) this.kickAt = (lined ? t - m.s.t : t) + who.hesitate;
      if (t < this.kickAt || t - this.lastPress < this.swapGap) return {};
      this.kickAt = null;
      this.swapGap = between(this.r, who.swap);
      return { kick: toward };
    }
    if (m.s.phase === 'stunned') return {};
    // awake on a clock: just off its bite (its act's reach from its middle, his half-body, a margin), still, counting to four
    const kb = m.e.kitBeat;
    if (!kb) return null;
    const bk = this.bonk!;
    const hold = m.def.act.reach + BONK.half + BONK.margin;

    const now = (this.e as any).clock.read(kb.clock, kb.shift ?? 0).phase as string;
    // (letItSnap waits on firm ground: on a snap stone (or any pad) the crossing is his business first; waiting on one in its creak, the
    //  stone bit him, kid Easy v2 on the toy, whose stones lie level with the banks)
    if (SKILLS.letItSnap && who.letSnap) return this.floorAt(p.x, p.y, 6)?.pad ? null : this.letItSnap(m as never, toward, dx, hold, now);
    // (four seen, then his own hesitation; a go not taken before the next creak waits for the next four)
    if (now === 'on') { bk.sawFour = true; bk.goAt = -1; }
    else if (now === 'off' && bk.sawFour && bk.goAt < 0) bk.goAt = t + who.hesitate;
    else if (now !== 'off') { bk.sawFour = false; bk.goAt = -1; }
    const go = bk.goAt >= 0 && t >= bk.goAt && now === 'off';
    // (bonkBrake, a slow thumb: in the quiet he walks right up beside it, inside its stomp's reach, and hops straight up onto its back:
    //  bonkBeside)
    const beside = this.bonkBeside(m.e as unknown as Enemy);
    if (beside !== null && go && dx > beside) { this.steady = true; return side(toward); }
    // (the bonk is flown clean from a stand anywhere in BONK.from; outside the bar's quiet he keeps off its bite)
    if (dx > BONK.from[1]) return side(toward);
    if ((dx < BONK.from[0] && !(beside !== null && go)) || (!go && dx < hold - BONK.band && now !== 'off')) return side(toward === 1 ? -1 : 1);
    if (!go) return {};
    // (from a stand, as flown: a hop at a run carries him over its back, middle Normal v3's trace, onto the ledge past it)
    if (Math.abs(p.vx) > BONK.still) return {};
    // (and only with its back clear: a floor over it within his hop takes the landing first, middle Normal v3: it had walked to the end
    //  of its bank under the next section's 48 px step; a person waits for it to come out)
    if (this.sim.platforms.some((q) => !q.broken && q.y < m!.s.y - 2 && q.y > m!.s.y - BONK.clear && q.x < m!.s.x + BONK.kick[1] && q.x + q.width > m!.s.x - BONK.kick[1])) return {};
    bk.sawFour = false;
    bk.goAt = -1;
    this.bonkHop = { id: m.e.id, dir: toward, beside: beside !== null };
    this.bonkSide = toward === 1 ? -1 : 1;
    const press = this.decide(beside !== null ? 0 : toward, 'single', false, {});
    if (this.pending) this.pending.still = true;
    return press;
  }

  /**
   * (ENG-SNAP, R-165.339) `letItSnap`, the TAUGHT way with an awake snapper (Dot's line: stand back, let it snap, then kick; the lead's
   * ruling 11-18; TURTLE's kick is `when: 'open'`, predators/world2.ts): the child and the kid (FirstTimer.letSnap). He stands just off
   * its bite (its act's reach, his half-body and a margin: `hold`) and inside the distance at which it starts its tell (engageOf, less a
   * margin), still, so it creaks and snaps at nothing on four; from its snap (the act) his own hesitation, then he steps in (no pause
   * between steers) and kicks while it recovers. Its recovery over before the kick lands, he backs off to his stand again. With it off he
   * bonks it as the others do, and BUILD-25's child looped there (snapperTaught.test.ts (b)). Nothing here names a stage or an x.
   */
  private letItSnap(m: { e: Enemy & { id: number }; def: PredatorDef; s: PredatorState }, toward: -1 | 1, dx: number, hold: number, now: string): Pad {
    const t = this.t, who = this.who;
    // (when its creak began, as he heard it: his reaction to it runs from then)
    if (now === 'warn') {
      if (this.creakAt < 0 || t - this.creakSeen > 1.5 * DT) this.creakAt = t;
      this.creakSeen = t;
    } else this.creakAt = -1;
    const back = side1(toward === 1 ? -1 : 1), on = side1(toward);
    const ph = m.s.phase;
    if (ph === 'act' || ph === 'recover') {
      // (his hesitation from the snap he saw: the act began m.s.t ago, or the act's length and its recovery's time ago)
      const snapAt = ph === 'act' ? t - m.s.t : t - m.s.t - m.def.act.seconds;
      if (ph === 'act' || t < snapAt + who.hesitate) return dx < hold - BONK.band ? back : {};
      this.steady = true;
      if (dx > BONK.kick[1]) return on;
      if (t - this.lastPress < this.swapGap) return {};
      this.swapGap = between(this.r, who.swap);
      return { kick: toward };
    }
    // (out of its reach, inside where it starts its tell: it comes to him and snaps on four. He walks in only in the bar's quiet, never
    //  in its creak or its tell (walked in from 97 px in its tell, the child's step carried him into its bite on four, child Easy v3),
    //  and lets go of the steer a stop short of the band: the ground's braking and his thumb's late lift-off at its longest carried the
    //  child on 35 px, into its bite in the tell, child Easy v2)
    const engage = engageOf(m.def, who.setting === 'easy') - BONK.band / 2;
    const p = this.sim.p;
    const stop = (p.vx * p.vx) / (2 * PHYS.groundDec) + Math.abs(p.vx) * DT * who.releaseMax[1];
    const closing = p.vx * toward > 0, opening = p.vx * toward < 0;
    const quiet = now === 'off';
    // (inside its bite he backs off at once, no pause between steers: crept in on him in its creak while his thumb's rhythm held the
    //  step, child Easy L35 on 2-5)
    if (dx < hold - BONK.band) {
      if (opening && dx + stop > hold) return {};
      this.steady = true;
      return back;
    }
    if (dx > Math.max(hold, engage)) return quiet && ph !== 'tell' && !(closing && dx - stop < engage) ? on : {};
    // (at its creak, inside where it tells and not yet telling: he steps back, "stand back". It sees only what moves (TURTLE's sight
    //  has no seesStill; stillness.ts: still for calmIn and he is lost to it), so standing still in the band it never told and he stood
    //  there until the help ladder put him past it, child Normal v4; the step is the movement it sees, it tells on that frame, inside
    //  its engage, and snaps on four at the spot he left)
    //  A first-timer's thumb (the kid's) never lets a steer go (its late lift-off re-arms every frame, R-165.59): a step back ran him
    //  back onto the snap stones, kid Easy v2, so only a thumb that lets go steps)
    //  The step comes after his own reaction to the creak (stopReact: no reflex his tier's calibration does not have, the lead 11-20),
    //  and is one move, made then: no pause between steers (rhythm) holds it past the creak, child Normal L30 on 2-5)
    if (now === 'warn' && t >= this.creakAt + who.stopReact && ph !== 'tell' && Math.abs(p.vx) <= BONK.still && !!who.holdQ) { this.steady = true; return back; }
    return {};
  }

  /**
   * (ENG-SNAP, R-165.339) `bonkBrake`: a bonk's hop and its bounce steered as a person steers a hop: by where it will come down. The game's
   * controls keep his speed when the thumb lets go in mid-air (engine.ts, refined: only Down brakes), so he steers toward the spot only
   * while a coast from here would come down short of it, counting the frames his thumb's late lift-off adds (`release`, its mean), and
   * pushes back (a turn: his thumb's travel) only when the coast would carry him past. Before the bonk the spot is its middle (onto its
   * back); once it is dazed, his own side clear of its back (offItsBack). Steered at full run onto its back instead (the old aim: toward
   * the spot until there), he reached it at 268-285 px/s, the bounce carried him on while his thumb turned (0.18-0.35 s for the child),
   * he came down on or past its far side, bonked it again from there once it woke, and looped (2-5's child, BUILD-25
   * trace-child-N-L4.txt; the toy, snapperTaught.test.ts (a): child 2-6 bonks, 66-211 px past; middle Easy and adult the same).
   */
  private bonkSteer(id: number, aimX: number, holdLeft: number, up = false): Pad {
    const c = this.e.cast as { members: Array<{ e: Enemy & { id: number }; s: PredatorState }> } | null;
    const m = c?.members.find((q) => q.e.id === id);
    if (!m) return {};
    // (a hop from beside it goes straight up and comes down on its back where it stands: no steer until it is dazed)
    if (up && m.s.phase !== 'stunned') return {};
    // (where he comes down: onto its back before the bonk, the ground it stands on after; the bounce off its back is a launch, which a
    //  let-go of the jump does not cut short, engine.ts `launched`)
    const dazed = m.s.phase === 'stunned';
    return this.steerToLand(aimX, dazed ? m.s.y : headRect(m.e).y, dazed ? Infinity : holdLeft, dazed ? BONK.landTol : 6);
  }

  /** steer so a coast comes down at `x` on a floor at `y` (feet), from where he is in the air now: see bonkSteer. `holdLeft`: the seconds
   *  his thumb still holds the jump; after that the engine cuts his rise to PHYS.cutV (a tap hop), which the estimate must see coming or
   *  it judged the long held rise, let go, and then steered on again at full run once the cut came (adult Normal v1) */
  private steerToLand(x: number, y: number, holdLeft = Infinity, tol = 6): Pad {
    const p = this.sim.p, who = this.who;
    // (the time to come down to y: the engine's own gravity, up and down; already under it, now)
    let vy = p.vy, py = p.y, T = 0;
    for (let i = 0; i < 90 && !(vy > 0 && py >= y); i++) {
      if (T >= holdLeft && vy < -PHYS.cutV) vy = -PHYS.cutV;
      vy = Math.min(PHYS.maxFall, vy + (vy < 0 ? PHYS.gravUp : PHYS.gravDown) * DT);
      py += vy * DT;
      T += DT;
    }
    const lift = Math.min(who.releaseMax[1], Math.max(who.releaseMax[0], Math.exp(who.release[0])));
    const d: -1 | 1 = x >= p.x + p.vx * T ? 1 : -1;
    // (on toward it while even the frames his thumb lifts late would not get the coast there; push back only once the coast with no
    //  steer at all carries him past it by more than BONK.band: between the two he lets the coast run. Read either way every frame, the
    //  estimate flipped with his own steer and he wagged left-right in the air, child Easy v1)
    // (no new steer in his last moment in the air either way: it reaches the ground as a run, and a thumb whose lift-off re-arms ran
    //  him on through it, adult Normal v4)
    if (T <= BONK.lastPush) return {};
    // (the lift-off only runs on a steer he is making: not steering, it is no part of a coast, and counted anyway he judged a nudge he
    //  never made would get him there and bounced on its back, still, until the help ladder came, middle Normal L4 on 2-5)
    const vLet = this.lastSteer === d ? Math.max(-PHYS.maxRun, Math.min(PHYS.maxRun, p.vx + d * PHYS.airAcc * DT * lift)) : p.vx;
    if ((x - (p.x + vLet * T)) * d > tol) return d > 0 ? { right: true } : { left: true };
    const over = (p.x + p.vx * T - x) * (p.vx >= 0 ? 1 : -1);
    if (over > BONK.band && Math.abs(p.vx) > 20) return p.vx > 0 ? { left: true } : { right: true };
    return {};
  }

  /**
   * (bonkBrake) a jump that was not a bonk came down on a snapper's back and dazed it (a hop off the last snap stone onto it, middle
   * Easy v2 on the toy: the hop came down on the far bank at a run, the engine's landing re-check took the next frame as a stomp, 228 px
   * on with the way on steering, and it looped from the far side): he takes it as his bonk from there, his side the one he came from,
   * and steers the bounce back to it as a bonk's (in a jump, or in the air with none: bonkAir)
   */
  private adoptBonk(j: Jump | null): boolean {
    if (!SKILLS.bonkBrake || !SKILLS.bonkAfterSnap) return false;
    const p = this.sim.p;
    const c = this.e.cast as { members: Array<{ e: { id: number; kitBeat?: unknown }; def: PredatorDef; s: PredatorState }> } | null;
    // (just dazed under him; or, with no jump of his own, any dazed one he is bouncing on: on its back, over it, a stomp again each
    //  time he comes down, middle Normal L4 on 2-5 bounced so 13 s, still, until the help ladder came)
    const m = c?.members.find((q) => q.s.phase === 'stunned' && !!q.e.kitBeat && q.def.beatenBy.kick?.ends === 'chasedOff'
      && Math.abs(q.s.x - p.x) < BONK.from[0] && Math.abs(q.s.y - p.y) < BONK.clear && (q.s.t < 0.2 || (!j && q.s.y > p.y)));
    if (!m) return false;
    // (the way he went at it: from the jump's take-off; with no jump, the side he is over now is his)
    const dir: -1 | 1 = j ? (m.s.x >= j.x ? 1 : -1) : m.s.x >= p.x ? 1 : -1;
    if (j) {
      j.bonk = m.e.id;
      j.bonkDir = dir;
    }
    this.bonk = { id: m.e.id, sawFour: false, goAt: -1 };
    this.bonkSide = dir === 1 ? -1 : 1;
    this.adopted++;
    return true;
  }

  /**
   * (bonkBrake) a thumb too slow to place a steered hop on its back hops from beside it instead: how near he stands (px from its middle),
   * or null for a thumb that steers the hop from BONK.from. The shortest steer a thumb makes is one frame and its late lift-off: for a
   * lift-off of up to 4 frames (KID's thumb: the child and the kid) that alone runs him up to 228-285 px/s, and a tap hop's coast then
   * carries 80-105 px, past its back from any stand in BONK.from (the toy's child: stunned on its near edge at full run, 41 px short of
   * its middle, and the bounce took him to its far side, v3, v5). Not the adult's thumb (its lift-off re-arms every frame, R-165.59):
   * walking in beside it, it could not stop and ran on through it, then met its bite coming back on the creak (2-5's adult took 61
   * snapper bites against 46 before, all on seeds that had none); it keeps its steered hop. Beside it, inside its stomp's reach (fight.ts stompTest) by the band,
   * a hop straight up comes down on its back with no speed to carry him on. Only in the bar's quiet, as any bonk.
   */
  private bonkBeside(e: Enemy): number | null {
    // (a first-timer's thumb, no measured hold, KID's and ADULT's: its late lift-off re-arms every frame, R-165.59, so its steer runs on)
    if (!SKILLS.bonkBrake || this.who.releaseMax[1] <= 2) return null;
    return headRect(e).w / 2 + BONK.restomp - BONK.band;
  }

  /** where a bonk's hop steers: over the animal's back until his bonk has dazed it, then back to his own side of it, kick range off it */
  private bonkAim(j: Jump): number | undefined {
    const c = this.e.cast as { members: Array<{ e: Enemy & { id: number }; s: PredatorState }> } | null;
    const m = c?.members.find((q) => q.e.id === j.bonk);
    if (!m) return undefined;
    if (m.s.phase !== 'stunned') return m.s.x;
    if (SKILLS.bonkBrake) return this.offItsBack(m, j.bonkDir ?? 1);
    return m.s.x - (j.bonkDir ?? 1) * (BONK.kick[0] + BONK.kick[1]) / 2;
  }

  /**
   * (ENG-SNAP, bonkBrake) where his bounce comes down: his own side, clear of its back. A dazed snapper is still stomped (fight.ts stompTest
   * takes any landing within its head's half-width and 18 px of its middle), so the old aim, half the kick's reach off it (29 px), came
   * down on its back again: a second bounce with no plan of his own, and the way on steered it over to its far side (the toy's child
   * Normal v6). Just clear of its stomp's reach (6 px, steered to within BONK.landTol: with 5 px and the 6 px of an ordinary steer he
   * hung at 48 px, the reach's very edge, and bounced there until the help ladder came, middle Normal L6 on 2-5) and inside the kick's
   * (BONK.kick): a landing farther out needed a walk in, which his
   * thumb's measured pauses between steers (rhythm) held up until it woke (middle Normal v1: a 1 s gap). He holds still as he lands (the
   * engine checks a landing once more as a stomp for 0.09 s, engine.ts groundedFor: a step in then bounced him again, adult Normal v3).
   */
  private offItsBack(m: { e: Enemy; s: PredatorState }, dir: -1 | 1): number {
    return m.s.x - dir * (headRect(m.e).w / 2 + BONK.restomp + 6);
  }

  /** (bonkBrake) in the air off its back with no jump of his own (bounced again), he steers for his side, clear of its back */
  private bonkAir(): Pad | null {
    if (!SKILLS.bonkBrake || this.jump) return null;
    const p = this.sim.p;
    if (p.grounded || p.climbing || p.isVineSwinging || p.hanging) return null;
    if (!this.bonk || this.bonkSide === null) this.adoptBonk(null);
    if (!this.bonk) return null;
    const c = this.e.cast as { members: Array<{ e: Enemy & { id: number }; s: PredatorState }> } | null;
    const m = c?.members.find((q) => q.e.id === this.bonk!.id);
    if (!m || m.s.phase !== 'stunned' || Math.abs(m.s.y - p.y) > BONK.clear) return null;
    const mine: -1 | 1 = this.bonkSide ?? (p.x < m.s.x ? -1 : 1);
    return this.steerToLand(this.offItsBack(m, mine === -1 ? 1 : -1), m.s.y, Infinity, BONK.landTol);
  }

  /**
   * The dark (gen2/dark.ts; 3-1.md "Stand still, and the glowworms show the way down"; any stage by its zones): grounded on a piece with
   * a rim in the dark he is heading over, within GLOW_NEAR px of it, its landing's light asleep or lit under DARK_AHEAD[setting] s ago,
   * the thumb comes off: he stands, still facing the rim (the wake reaches ahead and below, zones.ts glowReaches), until the light has
   * been lit DARK_AHEAD + his reaction (stopReact); then he goes on. A light that never wakes he waits out GLOW_GIVEUP s, then goes
   * (litAhead names that crossing). Off the piece, the stop is over. noGlowWait removes the skill (rule 21's plant).
   * He stands FACING the rim: the stop is taken the frame his way turns toward it, often still facing away (the wake reaches only
   * GLOW_REACH.back behind him; child Normal on the 3-1 draft's roll 19 stood 40 px in from a rim, its light 357 px behind him, and waited it
   * out dark), so he first presses toward the rim until he faces it (his thumb's own travel), then a clean let-go (tapped: no late lift-off
   * walks him on to the rim). A give-up ends with the visit: grounded off that rim's piece (a rescue, a fall, the way on), he stops at it
   * again (kept for the run, the same child came back to that rim and went over it 0.34 s after its light woke, with no stop).
   */
  /**
   * The moon's stair (SKILLS.waitForLight; 3-4.md NEW 2, moon.ts; any stage by its zones): grounded, with a moonflower one rise over his
   * feet within MOON_REACH px on his way, he steps up only once that flower is open with time left for every step still to climb of its
   * storey (MOON_STEP_T s a step, plus his reaction): on stone he waits until the storey blooms; on a rising band, on a flower, he jumps
   * only to an open one. Until then the thumb is off and he stands. A flower that has not opened MOON_GIVEUP s into his wait he gives up
   * on. SKILLS.waitForLight off (the plant): he climbs into a closed flower and falls through it.
   */
  private moonWait(dir: -1 | 0 | 1): Pad | null {
    if (!SKILLS.waitForLight) return null;
    this.moonFl ??= moonFlowers(this.sim.stage as unknown as Parameters<typeof moonFlowers>[0], this.who.setting);
    const p = this.sim.p;
    if (!this.moonFl.length || !p.grounded) return null;
    const t = (this.e as unknown as { gameTime: number }).gameTime;
    const mid = (f: Flower) => f.p.x + f.p.width / 2;
    const ways = (f: Flower) => dir === 0 || Math.abs(mid(f) - p.x) <= f.p.width / 2 || Math.sign(mid(f) - p.x) === dir;
    const next = this.moonFl
      .filter((f) => p.y - f.p.y >= MOON_UP[0] && p.y - f.p.y <= MOON_UP[1] && Math.abs(mid(f) - p.x) <= MOON_REACH && ways(f))
      .sort((a, b) => Math.abs(mid(a) - p.x) - Math.abs(mid(b) - p.x))[0];
    if (!next) { this.moonSince = -1; return null; }
    const steps = this.moonFl.filter((f) => f.zone === next.zone && f.p.y <= next.p.y).length;
    if (flowerOpen(next.clocks, t) && flowerLeft(next.clocks, t) >= steps * MOON_STEP_T + this.who.stopReact) { this.moonSince = -1; return null; }
    if (this.moonSince < 0) this.moonSince = t;
    if (t - this.moonSince > MOON_GIVEUP) return null;
    this.moonWaitFrames++;
    return {};
  }

  /** the rims his dark stop is made at (glowWait): every dark rim whose landing's light sleeps, and every lit edge in the dark whose RUN
   *  off comes down within his stopping distance of a sleeping rim a stop there wakes (runOffRims, marked runOff: he stands there until
   *  that rim's light is lit DARK_AHEAD, ENG-DARK box 14; never a jump's stop, glowJump) */
  private glowRimsOf(): DarkRim[] {
    const st = this.sim.stage as Parameters<typeof darkRims>[0];
    // (a clocked light, a spore puff (ADR-004): he stands for it as for a sleeping one, until its window has been lit long enough)
    const own = darkRims(st).filter((r) => (r.light?.sleep && r.light.id !== undefined) || !!r.light?.clock);
    // (an edge with its own rim keeps its run-off rim too: he waits there for both lights, ENG-DARK box 16)
    return own.concat(runOffRims(st, this.who.setting).filter((r) => (r.light?.id !== undefined || !!r.light?.clock) && !own.some((o) => o.piece === r.piece && o.dir === r.dir && o.light === r.light)));
  }
  /** from the air on his steer `dir`: does his fall come down on the rim's piece, short of its end, inside his stopping distance of it?
   *  His fall is the engine's air step (airStep) on his steer; his stopping distance at the speed he lands with is his longest late
   *  lift-off at that speed, then the ground's slide (groundStep): his own constants, R-165.580 */
  private overStop(r: DarkRim, dir: -1 | 0 | 1): boolean {
    const p = this.sim.p, pc = r.piece;
    if (p.y > pc.y) return false;
    const b = { x: p.x, y: p.y, vx: p.vx, vy: p.vy };
    // (the first piece his fall comes down on must be the rim's: one over it, under his way (a jump to a higher ledge), is where he lands)
    const tops = (this.sim.platforms as Array<{ x: number; y: number; width: number; broken?: boolean }>).filter((q) => q !== pc && !q.broken && q.y >= p.y && q.y < pc.y);
    for (let n = 0; n < 90 && b.y < pc.y; n++) {
      const was = b.y;
      airStep(b, DT, dir);
      if (b.vy > 0 && tops.some((q) => was <= q.y && b.y >= q.y && b.x >= q.x && b.x <= q.x + q.width)) return false;
    }
    if (b.y < pc.y || b.x < pc.x || b.x > pc.x + pc.width || (r.x - b.x) * r.dir < 0) return false;
    const g = { x: b.x, y: 0, vx: b.vx, vy: 0 }, way: -1 | 1 = b.vx >= 0 ? 1 : -1;
    for (let i = 0; i < this.who.releaseMax[1] && g.vx * way > 0; i++) groundStep(g, DT, way);
    for (let n = 0; n < 30 && g.vx * way > 0; n++) groundStep(g, DT, 0);
    return (g.x - r.x) * r.dir > 0;
  }
  /** what a giant's head last showed him (it means to be still: lifting, up, or standing for its closing), since when, and what he does */
  private gaitShows = false;
  private gaitSince = -Infinity;
  private gaitStill = false;
  /**
   * STEP WHEN IT STEPS (gait.ts; pieces/gaitPiece.ts): on a walking giant's stretch he moves only while it walks. He reads what the
   * screen shows, each change his stopReact late: its head lifting before a stop (the announce, gait.ts headUp; headOf, a nose closing's as it comes to him) and up through it, he
   * stands; its first foot lifting, he goes on. While it stands for its closing he stands too, and goes on once its head is down to
   * sniff. In the air he finishes the jump he is in (it is forgiven until he lands). Off every stretch: nothing. noGaitWait removes it.
   *
   * AND HE KEEPS OFF A SHADOWED PRINT (the lead's ruling, 12-05: the prints ARE the marks, the line stops at the next print; the only
   * danger is the print a foot is about to land on, gait.ts GaitSet.shadow). Following a giant that walks his way he keeps behind its
   * hindmost foot, as the frogs do, and stops ON the prints it has left; passing under one he does not walk onto a shadowed print he
   * cannot be off again before the foot is down, and standing on one as its shadow shows he steps off it, his stopReact late.
   * noFootDodge removes that half (the plant: he ignores the shadow and walks into the next landing).
   *
   * AND UNDER ONE HE DOES NOT FOLLOW (the one that walks toward him; ENG-33K) he stands short of a shadowed print by his own stop (his
   * thumb's latest lift-off, then the ground's braking), runs through one only with room for his thumb's slip, and never comes to
   * rest on a print its hindmost foot has not left: he walks on to the bare floor between two prints while there is time before it
   * listens. All of it from what is drawn (the prints, the shadow) and his own thumb's measures (releaseMax, slipFrames): his
   * reaction is as it was. noPrintGap removes the standing clear (the plant: feet come down on the child over the seeds).
   */
  private gaitFootSince = -Infinity;
  /** where he comes to rest if he presses `d` this frame and lets go the next: his thumb's latest lift-off (releaseMax), then the
   *  ground's braking (world x) */
  private gaitRest(d: -1 | 1): number {
    const p = this.sim.p, g = { x: p.x, y: 0, vx: p.vx, vy: 0 };
    for (let i = 0; i <= this.who.releaseMax[1]; i++) groundStep(g, DT, d);
    for (let n = 0; n < 30 && Math.abs(g.vx) > 1; n++) groundStep(g, DT, 0);
    return g.x;
  }
  /** walking `d` to be at rest past `x`: does he still press (`go`: let go now, his thumb's soonest lift-off would leave him short of
   *  it), the s until he is at rest there with its latest lift-off, and where that is. `k`: let go now, where its lift-off `k` frames
   *  late leaves him. `run`: the s to be past `x` with his thumb held down, never letting go */
  private gaitOff(x: number, d: -1 | 1, k?: number, run = false): { go: boolean; s: number; x: number } {
    const p = this.sim.p, [lo, hi] = this.who.releaseMax, g = { x: p.x, y: 0, vx: p.vx, vy: 0 };
    const rest = (f: number): { x: number; n: number } => {
      const q = { x: g.x, y: 0, vx: g.vx, vy: 0 };
      let n = 0;
      for (; n < f; n++) groundStep(q, DT, d);
      for (; n < f + 30 && Math.abs(q.vx) > 1; n++) groundStep(q, DT, 0);
      return { x: q.x, n };
    };
    // (`run`: the s to be PAST `x` at his run, his thumb held down)
    if (run) { let f = 0; for (; f < 90 && (g.x - x) * d < 0; f++) groundStep(g, DT, d); return { go: f > 0, s: f * DT, x: g.x }; }
    if (k !== undefined) return { go: false, s: rest(k).n * DT, x: rest(k).x };
    let n = 0, go = false;
    for (; n < 60 && (rest(lo).x - x) * d < 0; n++) { groundStep(g, DT, d); go = true; }
    const end = rest(hi);
    return { go, s: (n + end.n) * DT, x: end.x };
  }
  /** the stand he is coming to by a giant he does not follow (gaitWait): the bare floor he walks on to, and what he has decided */
  private gaitGap: { run: object; x: number; d: -1 | 1; walks: boolean; moving: boolean; still: boolean } | null = null;
  /** the nose-to-nose closings whose giant has walked on over him and left him behind its hindmost foot (he follows it now) */
  private readonly noseLeft = new WeakSet<object>();
  /** A NEW PLAYER (FirstTimer.gaitLearn): the giant's rule has been on Dot's card on his screen (from then on he knows it) */
  private gaitKnown = false;
  /** (gaitStopAt) he has stopped at his place; its sign has shown over him there; and it has gone again (he goes on) */
  private gaitStopped = false;
  private gaitStopSign = false;
  private gaitStopDone = false;
  /** A TRUE NEW PLAYER (FirstTimer.gaitBare): the sign over him and nothing else. In the air he finishes the jump he is in */
  private gaitBareWait(piece: GaitPiece): Pad | null {
    const p = this.sim.p, t = this.e.gameTime as number;
    if (!this.gaitKnown) this.gaitKnown = !piece.runs.some((r) => !!r.def.remind) || this.dot.shown.some((c) => piece.runs.some((r) => !!r.def.remind && r.def.remind === c.text));
    if (!this.gaitKnown) return null;
    const footing = p.grounded || p.climbing || p.hanging || p.isVineSwinging;
    // (one who stops: he holds on to his place whatever is shown, and stands there until its sign has come over him and gone)
    const stop = this.who.gaitStopAt;
    if (stop !== undefined && !this.gaitStopDone) {
      // (only on a nose closing's stretch: before it he is the bare player)
      const onClose = piece.runs.some((r) => !!r.def.closing?.nose && gaitAlong(r.def, p.x) >= 0 && gaitAlong(r.def, p.x) <= stretchLen(r.def));
      if (!this.gaitStopped && p.x >= stop && onClose) this.gaitStopped = true;
      if (!this.gaitStopped && onClose) return { right: true };
      const sign = piece.hush(p.x).n > 0;
      if (sign) this.gaitStopSign = true;
      else if (this.gaitStopSign) this.gaitStopDone = true;
      if (this.gaitStopped && !this.gaitStopDone) {
        if (!footing) return null;
        this.hiding = true;
        return {};
      }
    }
    const still = piece.hush(p.x).n > 0;
    if (still !== this.gaitShows) { this.gaitShows = still; this.gaitSince = t; }
    if (t - this.gaitSince >= this.who.stopReact) this.gaitStill = still;
    if (!this.gaitStill) return null;
    if (!footing) return null;
    this.hiding = true;
    return {};
  }
  private gaitWait(way: -1 | 1 = 1): Pad | null {
    if (this.who.noGaitWait) return null;
    const piece = (this.e.pieces as Array<{ kind: string }> | undefined)?.find((q) => q.kind === 'gait') as GaitPiece | undefined;
    if (!piece) return null;
    if (this.who.gaitBare) return this.gaitBareWait(piece);
    const learn = !!this.who.gaitLearn;
    if (learn && !this.gaitKnown) this.gaitKnown = this.dot.shown.some((c) => piece.runs.some((r) => !!r.def.remind && r.def.remind === c.text));
    if (learn && !this.gaitKnown) return null;
    const p = this.sim.p, t = this.e.gameTime as number;
    for (const r of piece.runs) {
      const ph = r.s.phase;
      // (asleep or lying down it hears nothing and no foot moves: he walks by it; getting up, it has not set off: he may move)
      if (ph === 'wait' || ph === 'rest' || ph === 'gone' || ph === 'settle' || ph === 'asleep') continue;
      // (INTO THE DARK: one that walks off ahead of him, the way he goes, with his stretch behind him: he lets it go, and goes on
      //  when it is gone. Its feet still fall, and under them is no place to follow it)
      //  (he is waiting, not stuck: the stuck clock holds, as it does while he hides from a watcher)
      if (ph === 'home' && r.def.intoDark && r.def.dir === way && (rearmost(r) - p.x) * way > 0 && p.grounded) { this.steady = true; this.hiding = true; return {}; }
      const a = gaitAlong(r.def, p.x);
      // (PAST ITS STRETCH while it WALKS ON, to its bed or into the dark, and he is still by it: its feet still fall, each with its
      //  shadow first, so he goes on keeping behind its hindmost foot and off a shadowed print until it is down or he is clear of it.
      //  Reading nothing past `to`, a bot under its belly as its stretch ended walked on into its next hind foot, DIRECT-33G)
      //  (and a nose-to-nose closing's walk off, on past its wall: a falling foot counts there too)
      const rearX = rearmost(r), byIt = (ph === 'home' || (ph === 'off' && !!r.def.closing?.nose)) && p.x > Math.min(rearX, r.lead) - 200 && p.x < Math.max(rearX, r.lead) + 200;
      if (a < 0 || (a > stretchLen(r.def) && !byIt)) continue;
      // (NOSE TO NOSE, gait.ts GaitClosing.nose: it comes from behind him, TO HIM, wherever he is (ENG-33R). Once it is on its way
      //  he stands where he is and lets it come, under its nose through its stand and its sniff, and as it walks on over him until its
      //  hindmost foot has passed him: no foot comes down on one who stands still. Then he follows its prints out as he follows any
      //  giant. He is waiting, not stuck: the stuck clock holds. A NEW PLAYER (gaitLearn) knows none of this: he reads its sign, below)
      //  (once its hindmost foot has passed him as it walks off, it is behind him for good: coming up close behind that foot again does
      //  not stop him under it)
      if (ph !== 'off') this.noseLeft.delete(r);
      else if ((rearmost(r) - p.x) * r.def.dir > FOOT_HALF * r.tall + HERO_CORE + 52) this.noseLeft.add(r);
      if (r.def.closing?.nose && !learn && !this.who.noNoseWait && ph !== 'stop' && !this.noseLeft.has(r)) {
        if (!(p.grounded || p.climbing || p.hanging || p.isVineSwinging)) return null;
        this.steady = true;
        this.hiding = true;
        // (put back behind it, or behind its nose as it stands: it waits for him there, so he walks up under its nose)
        const a = aheadOf(r.def, r.s, p.x);
        if (ph === 'stand' && (frontDown(r.s) ? a < -noseRoom(r.def) + 12 : a <= 0)) return r.def.dir > 0 ? { right: true } : { left: true };
        return {};
      }
      // (OUT OF THE DARK: one that is wholly out of his view shows him nothing to read, and hears nothing: he walks on until he sees it)
      // (A NEW PLAYER: the sign over him and nothing else, GaitPiece.hush: as soon as it shows he stands, his stopReact late)
      const sign = learn ? (this.who.noHush ? 0 : piece.hush(p.x).n) : 0;
      // (its head as the drawer draws it, gait.ts headOf: a nose closing's is up as it comes to him, ENG-33R)
      //  (and a nose closing standing with its head over another place, he behind its nose: it waits for him, so he walks on under it)
      const still = learn ? sign > 0 : !r.link.unseen && (ph === 'stop' || ph === 'tell' || ph === 'stamp' || (ph === 'stand' && (!r.def.closing?.nose || piece.hush(p.x).n > 0)) || ((ph === 'walk' || ph === 'off') && headOf(r.def, r.set, r.s) > 0));
      if (still !== this.gaitShows) { this.gaitShows = still; this.gaitSince = t; }
      if (t - this.gaitSince >= this.who.stopReact) this.gaitStill = still;
      if (!this.gaitStill) this.gaitGap = null;
      // (the reach of a print's foot of his middle, with a step's slack)
      const reach = FOOT_HALF * r.tall + HERO_CORE + 12;
      const onFloor = p.grounded && Math.abs(p.y - r.def.y) <= 40;
      // (NOSE TO NOSE: a falling foot counts in that closing as on any stretch)
      const dodge = !this.who.noFootDodge && (!r.def.closing || !!r.def.closing.nose) && onFloor;
      // (the foot in the air, once its shadow shows on the print it will land on)
      const air = dodge ? piece.landing(r) : null;
      const land = air && air.left <= r.set.shadow ? air : null;
      const side = (d: number): Pad => ((this.steady = true), d > 0 ? { right: true } : { left: true });
      // (FOLLOWING: where it walks the way he goes and he is behind it, he keeps behind its hindmost foot, as the frogs do: every print
      //  back there is one it has left, and no foot comes down on those again)
      const rear = rearmost(r);
      const follows = dodge && r.def.dir === way && (rear - p.x) * way > 0;
      // (ON A SHADOWED PRINT while it walks: the one place he must leave, whatever else he meant to do, the announced stop's stand
      //  included: a half-step's foot comes back down on its own print as its head is already lifting)
      const onShadow = !!land && (land.x - way * reach - p.x) * way <= 0 && (land.x + way * reach - p.x) * way > 0;
      if (this.gaitStill && !onShadow) {
        if (!(p.grounded || p.climbing || p.hanging || p.isVineSwinging)) return null;
        // (THE LINE STOPS AT THE NEXT PRINT: coming to a stand with a print it has left a step ahead of him, and time to reach it (it
        //  still walks, or its stop's grace has room), he walks on to that print and stands on it)
        // (A NEW PLAYER reads it from the sign: still growing in, the stop is only announced)
        const mayMove = learn ? sign < 1 : ph === 'walk' || (ph === 'stop' && r.s.t < r.s.listenFrom - 0.3);
        if (follows && mayMove && r.used.some((ux) => (ux - p.x) * way > 8 && (ux - p.x) * way <= 90 && (rear - ux) * way > reach)) return side(way);
        // (NEVER AT REST ON A PRINT A FOOT MAY YET COME DOWN ON: under one he does not follow, the one that walks toward him above
        //  all, every print its hindmost foot has not left takes a foot again: a hind foot lands on its front foot's print, and at
        //  its path's end each foot comes down on its own. Its shadow shows `shadow` s ahead, and from a stand that is his stopReact
        //  and no more: the child stood on such a print through a stop and was under the foot as he set off, DIRECT-33S. So coming
        //  to a stand on one he walks on to the bare floor between two prints, the way he goes or back, whichever he can be at rest
        //  on before it listens (its last step and the stop's grace); with no time for either he stands where he is)
        if (dodge && !follows && !this.who.noPrintGap && p.grounded) {
          const gap = this.gaitGap?.run === r ? this.gaitGap : (this.gaitGap = { run: r, x: 0, d: way, walks: false, moving: false, still: false });
          const left = ph === 'walk' ? Math.max(0, r.set.stepS - r.s.t) + r.set.grace : ph === 'stop' ? r.s.listenFrom - r.s.t : 0;
          if (gap.walks) {
            // (on only while he can still be AT REST there before it listens, as when he chose it: a plan made before a back-step off a
            //  shadowed print ran on into the listen window from further back, heard (EXPERT toy seed 8, ENG-33V))
            const on = this.gaitOff(gap.x, gap.d);
            if (on.go && on.s + 0.1 <= left) return side(gap.d);
            gap.walks = false;
            return {};
          }
          // (he makes up his mind once as the stand comes, on the run: only on the way he is going; and once more at rest, either way.
          //  Never back and forth: a steer he takes back is still pressed by his thumb's late lift-off, and that is heard)
          const atRest = Math.abs(p.vx) < 5;
          if (atRest ? !gap.still : !gap.moving) {
            if (atRest) gap.still = true; else gap.moving = true;
            // (where his thumb, let go now, leaves him: from its soonest lift-off to its latest)
            const mv: -1 | 1 = p.vx * way >= 0 ? way : (-way as -1 | 1), [lo, hi] = this.who.releaseMax;
            const r0 = atRest ? p.x : this.gaitOff(p.x, mv, lo).x, r1 = atRest ? p.x : this.gaitOff(p.x, mv, hi).x;
            const on = r.used.find((ux) => (ux - rear) * r.def.dir > -reach && Math.min(r0, r1) < ux + reach && Math.max(r0, r1) > ux - reach);
            if (on !== undefined) for (const d of (atRest ? [way, -way] : [mv]) as Array<-1 | 1>) {
              const x = on + d * (reach + 4), off = this.gaitOff(x, d);
              if (off.go && off.s + 0.1 <= left) { gap.x = x; gap.d = d; gap.walks = true; return side(d); }
            }
          }
        }
        // (standing still for it he is WAITING, not stuck: the stuck clock holds, as it does while he hides from a watcher. A stop
        //  or a closing's hold and his own pause after it ran past the clock's 8 s on a few of the child's rolls: the ENG-33J
        //  builder's finding and its line, taken)
        this.hiding = true;
        return {};
      }
      // (it walks, and so may he. Following, he does not come up under its hindmost foot: he waits a pace behind it)
      if (!onShadow && follows && (rear - p.x) * way <= reach + 40) { this.steady = true; return {}; }
      if (!land) { this.gaitFootSince = -Infinity; return null; }
      // (A SHADOWED PRINT: the one place a foot is about to come down)
      const toNear = (land.x - way * reach - p.x) * way, toFar = (land.x + way * reach - p.x) * way;
      // (the s he needs to be past its far side at his run, and a beat to spare)
      const need = toFar / PHYS.maxRun + 0.12;
      if (toNear > 0) {
        this.gaitFootSince = -Infinity;
        // (ahead of him: he walks on only if he will be through before it lands; else he stands short of it, his thumb steady)
        // (short of it by HIS OWN stop: a step more and his thumb's latest lift-off, then the ground's braking, must still end short
        //  of the print. A fixed 34 px held the adult family (their stop is 31) and not the kid or the child (50): let go 30 px
        //  short, his thumb ran him on 38 px onto the shadowed print and he went on under the foot, DIRECT-33S)
        //  (and through it only with room for HIS OWN thumb's slip: it drifts off the pad for up to slipFrames now and then, and a
        //  run timed to a beat's spare stood him under the foot for those frames: one child run in 80 on DIRECT-33S's 3-3)
        const through = this.gaitOff(land.x + way * reach, way, 0, true).s + 0.12 + this.who.slipFrames[1] * DT;
        if (through > land.left && (toNear < 34 || (land.x - way * reach - this.gaitRest(way)) * way < 6)) { this.steady = true; return {}; }
        if (toNear < 120) this.steady = true;
        return null;
      }
      if (toFar <= 0) { this.gaitFootSince = -Infinity; return null; }
      // (he is ON the shadowed print: moving, he goes on through if there is time; else off it the quicker way, a standing start his
      //  stopReact late)
      this.steady = true;
      if (Math.abs(p.vx) > 60 && need <= land.left) return side(way);
      if (this.gaitFootSince === -Infinity) this.gaitFootSince = t;
      // (until he has read the shadow he does what he was doing: standing for its stop, he stands; free to walk, it walking again
      //  and its lift read, he walks on as he would have. Held still for the shadow's own reaction as well, the child left a print
      //  he had stood on through a stop 0.6 s into a 0.8 s step, DIRECT-33S)
      if (Math.abs(p.vx) <= 60 && t - this.gaitFootSince < this.who.stopReact) return this.gaitStill || this.who.noPrintGap ? {} : null;
      const fwd = toFar, back = -toNear, v = p.vx * way;
      const tF = fwd / PHYS.maxRun + (v > 60 ? 0 : v < -60 ? 0.3 : 0.15), tB = back / PHYS.maxRun + (v < -60 ? 0 : v > 60 ? 0.3 : 0.15);
      return side(tF <= tB ? way : -way);
    }
    this.gaitShows = false;
    this.gaitStill = false;
    return null;
  }
  private glowWait(dir: -1 | 0 | 1): Pad | null {
    if (this.who.noGlowWait) return null;
    this.glowRims ??= this.glowRimsOf();
    if (!this.glowRims.length) return null;
    const p = this.sim.p;
    const e = this.e as unknown as { gameTime: number; glowWake: Map<number, number>; standingOnId: number };
    const on = (r: DarkRim) => p.grounded && p.x >= r.piece.x && p.x <= r.piece.x + r.piece.width && Math.abs(p.y - r.piece.y) <= 4;
    // (a stop is held while the engine stands him on the rim's piece (standingOnId), his middle past its end at the lip as well: the
    //  engine keeps him standing to STAND_SIDE of his width past an end (more with Easy's assist), and the span alone dropped the stop
    //  there, 8-15 px past the end: he walked over the rim dark. 7 of the 9 unlit crossings of c15's 3-1 x40, ENG-DARK box 22)
    const held = (r: DarkRim) => on(r) || (!this.who.noLipHold && p.grounded && e.standingOnId === r.piece.id);
    const ahead = DARK_AHEAD[this.who.setting];
    const unlitNow = (r: DarkRim) => !this.glowGo(r, ahead);
    if (this.glowGaveUp.size && p.grounded) for (const r of this.glowGaveUp) if (!held(r)) this.glowGaveUp.delete(r);
    if (this.glowStop?.air) {
      // (the stop from the air: steering back until his fall, let go, comes down where he can stop short of the rim; on the ground it is
      //  the stop as any other, held on the rim's piece)
      const stop = this.glowStop, { rim } = stop;
      if (!p.grounded && !p.climbing && !p.isVineSwinging) {
        if (this.glowGo(rim, ahead + this.who.stopReact)) { this.glowStop = null; return null; }
        return this.overStop(rim, 0) && p.vx * rim.dir > 0 ? (rim.dir > 0 ? { left: true } : { right: true }) : {};
      }
      stop.air = false;
    }
    if (this.glowStop) {
      const stop = this.glowStop, { rim, since } = stop;
      if (held(rim) && !this.glowGo(rim, ahead + this.who.stopReact)) {
        // (a clocked light comes on by itself: he waits for it, however long (its light off, he waits forever: a stage RED, never a blind
        //  drop); the give-up is a sleeping light's)
        // (a light that has WOKEN is waited for until it has been lit his lead (glowGo), never given up: the give-up is for a light that
        //  never wakes. A stop that must step back and turn first (a run-off rim landed on facing away) wakes it 2.1-2.3 s in, lit enough
        //  ~4.3 s in, and the 4 s give-up fired 0.3 s before it on 3 child Easy rolls of 3-1 x40: R-165.601, ENG-DARKW box 6)
        const woke = !this.who.noWokeWait && rim.light!.id !== undefined && e.glowWake.has(rim.light!.id);
        if (rim.light!.clock || woke || e.gameTime - since <= GLOW_GIVEUP) {
          if (p.facing !== rim.dir && stop.turn !== 2 && !this.who.noGlowTurn) {
            // (never a turn press within its own slide of the edge: he steps back from the rim first (no further than the piece's
            //  middle), stands still, then turns: the press that turns him also moves him)
            if (!this.who.noTurnRoom && stop.turn !== 1) {
              if ((rim.x - p.x) * rim.dir < Math.min(GLOW_TURN_ROOM, rim.piece.width / 2)) return rim.dir > 0 ? { left: true } : { right: true };
              if (Math.abs(p.vx) > 5) return {};
            }
            stop.turn = 1;
            if ((rim.x - p.x) * rim.dir < Math.min(GLOW_TURN_ROOM, rim.piece.width / 2)) this.glowEdgeTurns.push(`the rim at x ${rim.x}, y ${Math.round(rim.y)}, ${Math.round((rim.x - p.x) * rim.dir)} px in at ${e.gameTime.toFixed(2)} s`);
            return rim.dir > 0 ? { right: true } : { left: true };
          }
          if (stop.turn === 1) {
            stop.turn = 2;
            this.figTap = true;
          }
          return {};
        }
        this.glowGaveUp.add(rim);
        this.glowGiveUps.push(`the rim at x ${rim.x}, y ${Math.round(rim.y)} at ${e.gameTime.toFixed(2)} s`);
      }
      this.glowStop = null;
      return null;
    }
    // (R-165.580, from the air: coming down onto a dark rim's piece heading at the rim, a stop taken on landing cannot hold where he lands
    //  inside his own stopping distance of it (draft 3-1 child Easy roll 74: down at his run 6 px inside the rim at x 514, his stop taken
    //  on his first grounded frame, his late lift-off ran him on over it dark). So the stop starts in the air, while his fall on his
    //  steer comes down on that piece inside his stopping distance of the rim (overStop): he steers back until it does not)
    if (!p.grounded && !p.climbing && !p.isVineSwinging && !this.who.noAirStop && Math.abs(p.vx) > 0) {
      const mv: -1 | 1 = p.vx > 0 ? 1 : -1;
      const airRim = this.glowRims.find((r) => r.dir === mv && !r.runOff && !this.glowGaveUp.has(r) && unlitNow(r) && this.overStop(r, dir));
      if (airRim) {
        this.glowStop = { rim: airRim, since: e.gameTime, air: true };
        return airRim.dir > 0 ? { left: true } : { right: true };
      }
    }
    if (dir === 0) return null;
    // (the first rim there whose light is not yet lit DARK_AHEAD: an edge can hold two (its own landing's and a run-off's), and taking
    //  the first alone, its light lit, he ran off without the second's, ENG-DARK box 16)
    const unlit = (r: DarkRim) => !this.glowGo(r, ahead);
    const rim = this.glowRims.find((r) => r.dir === dir && on(r) && !this.glowGaveUp.has(r) && (r.x - p.x) * r.dir >= 0 && (r.x - p.x) * r.dir <= GLOW_NEAR && unlit(r));
    if (!rim) return null;
    this.glowStop = { rim, since: e.gameTime };
    return {};
  }

  /**
   * The dark's stop on the steer his thumb actually presses (glowWait's third half): glowWait starts the stop for a rim in the ROUTE's way,
   * but the thumb can carry him the other way: the KID's late lift-off re-arms every frame (thumbify, R-165.59), so a steer he let go is
   * still pressed. On the 3-1 draft's roll 16 he landed on a piece steering left in the air, meant to stand (intended {}), and his held
   * thumb ran him 90 px left over the dark rim at its left end, no stop at all. A press toward a dark rim on his piece within GLOW_NEAR, its
   * landing not yet lit DARK_AHEAD: the stop starts; this frame's press stands (the thumb is down), and from the next frame glowWait holds
   * him: the thumb comes off with its own lag, armed once (thumbify's glowStop clause). A jump press is glowJump's.
   */
  private glowSteer(out: Pad): void {
    if (this.glowStop || out.press || !out.left === !out.right) return;
    this.glowWait(out.right ? 1 : -1);
  }

  /**
   * The dark's stop for a JUMP (glowWait's other half): a running jump over a dark rim is pressed before he is within GLOW_NEAR of it (the
   * expert pressed 94 px out and went over with its landing dark, 3-1 draft). Grounded on a dark rim's piece, about to jump toward that rim
   * within GLOW_JUMP, its landing's light asleep or lit under DARK_AHEAD[setting] s: the jump is not pressed; the stop starts (glowWait
   * holds him until the landing has been lit DARK_AHEAD + stopReact), then the jump is planned again. noGlowWait removes it with the rest.
   */
  private glowJump(dir: -1 | 0 | 1): Pad | null {
    if (this.who.noGlowWait || dir === 0 || this.glowStop || !this.sim.p.grounded) return null;
    this.glowRims ??= this.glowRimsOf();
    const p = this.sim.p;
    const e = this.e as unknown as { gameTime: number; glowWake: Map<number, number>; standingOnId: number };
    // (on the rim's piece as the engine stands him (standingOnId), his middle past its end at the lip as well: there the rim is behind
    //  his middle and a jump toward it goes over it; glowWait holds the stop the same way, ENG-DARK box 22)
    const lip = (r: DarkRim) => !this.who.noLipHold && e.standingOnId === r.piece.id;
    const rim = this.glowRims.find((r) => !r.runOff && r.dir === dir && !this.glowGaveUp.has(r) && (lip(r) || (p.x >= r.piece.x && p.x <= r.piece.x + r.piece.width
      && Math.abs(p.y - r.piece.y) <= 4 && (r.x - p.x) * r.dir >= 0)) && (r.x - p.x) * r.dir <= GLOW_JUMP);
    if (!rim) return null;
    if (this.glowGo(rim, DARK_AHEAD[this.who.setting])) return null;
    this.glowStop = { rim, since: e.gameTime };
    return {};
  }

  /**
   * The jump he is about to press (startJump, every draw made), flown as planned: does it carry him over a dark rim of the piece he stands
   * on, toward it, whose landing's light is not lit DARK_AHEAD[setting] s (glowJump's rims, any distance)? The flight is the engine's: the
   * launch -PHYS.jumpV x the fog's and the web's factors (engine.ts groundJump), the press frame's ground steer (takeOffStep), then the air
   * tick (airStep) on his steer (none for an upOnly flick; to toX for a jump up), the cut PHYS.cutV once the thumb is off; the second
   * press as the bot makes it (at d2, or for a double with no d2 past hold + DT and falling faster than dblAt) at the engine's secondJumpV
   * (doubleV x Easy's ASSIST.doubleJump x the fog x the web), its hold drawn then: both ends of that draw are flown. Going over is
   * RimWatch's (gen2/dark.ts): past the piece's end, then below its height + 4 before coming down on it again or on higher ground past
   * the rim. The rim it goes over, or null.
   */
  private jumpOver(j: Jump): DarkRim | null {
    if (this.who.noGlowWait || this.who.noJumpFlight || j.dir === 0 || this.glowStop || !this.sim.p.grounded) return null;
    this.glowRims ??= this.glowRimsOf();
    const p = this.sim.p, who = this.who, dir = j.dir;
    const e = this.e as unknown as { gameTime: number; standingOnId: number; drowsy: number; dragJump: number; flightClear: boolean; assistNow(): number };
    const lip = (r: DarkRim) => !this.who.noLipHold && e.standingOnId === r.piece.id;
    const rims = this.glowRims.filter((r) => !r.runOff && r.dir === dir && !this.glowGaveUp.has(r) && (lip(r) || (p.x >= r.piece.x && p.x <= r.piece.x + r.piece.width
      && Math.abs(p.y - r.piece.y) <= 4 && (r.x - p.x) * r.dir >= 0)) && !this.glowGo(r, DARK_AHEAD[who.setting]));
    if (!rims.length) return null;
    const v1 = PHYS.jumpV * drowsyJump(e.drowsy) * e.dragJump;
    const v2 = PHYS.doubleV * (1 + ASSIST.doubleJump * e.assistNow()) * drowsyJump(e.drowsy) * e.dragJump;
    // (the second press's hold, drawn at that press: its two ends, as flickHold draws it there)
    const lo2 = j.toX !== undefined || j.needs ? (who.readHold ?? 0) : 0;
    const ends = j.kind === 'double' ? [flickHold(() => 0, who, lo2), flickHold(() => 1 - 1e-9, who, lo2)] : [0];
    const solid = (this.sim.platforms as Array<{ id: number; x: number; y: number; width: number; broken?: boolean }>).filter((q) => !q.broken);
    for (const rim of rims) {
      const pc = rim.piece;
      for (const h2 of ends) {
        const b = { x: p.x, y: p.y, vx: p.vx, vy: -v1 };
        let hold = j.hold, pressed2 = false, past = false, overIt = false;
        for (let i = 1; i <= 120; i++) {
          const age = (i - 1) * DT;
          if (j.kind === 'double' && !pressed2 && i > 1 && (j.d2 >= 0 ? age >= j.d2 - 1e-6 : age > hold + DT && b.vy > j.dblAt)) {
            pressed2 = true;
            b.vy = secondJumpV(b.vy, v2);
            hold = age + h2;
          }
          const held = age < hold;
          if (!held && b.vy < -PHYS.cutV) b.vy = -PHYS.cutV;
          const steer: -1 | 0 | 1 = j.toX !== undefined ? (Math.abs(b.x - j.toX) > 6 ? (j.toX > b.x ? 1 : -1) : 0) : age < j.upOnly ? 0 : dir;
          const was = b.y;
          (i === 1 ? takeOffStep : airStep)(b, DT, steer, held);
          past ||= rim.dir > 0 ? b.x > pc.x + pc.width : b.x < pc.x;
          if (past && b.y > pc.y + 4) { overIt = true; break; }
          // (down on ground: back on the piece, or on higher ground past the rim, is no going over)
          if (b.vy > 0 && solid.some((q) => was <= q.y && b.y >= q.y && b.x >= q.x && b.x <= q.x + q.width)) break;
        }
        if (overIt) return rim;
      }
    }
    return null;
  }

  /** may he go over this dark rim now? Its landing's light lit at least `lead` s (the engine's glowWake for a sleeping light; a clocked
   *  one's current window, ADR-004), and a clocked light still lit for the way over (gen2/dark.ts rimAir) and the step to the rim
   *  (CLOCK_SPARE): he never drops into a window about to close (3-1.md: a press that sees the landing lit lands in light) */
  private glowGo(r: DarkRim, lead: number): boolean {
    const e = this.e as unknown as { gameTime: number; glowWake: Map<number, number> };
    const l = r.light!;
    if (l.clock) {
      const at = clockLitAt(l.clock, e.gameTime);
      return at !== undefined && e.gameTime >= at + lead && clockLitLeft(l.clock, e.gameTime) >= rimAir(r) + CLOCK_SPARE;
    }
    // (any other light as before ENG-SPORE, bit for bit: lit once the engine woke it (a light laid awake is never in glowWake))
    const woke = e.glowWake.get(l.id!);
    return woke !== undefined && e.gameTime >= woke + lead;
  }

  /** creep under a watcher (rootPlan): when the stretch ahead was last seen watched, and when he may go on (his reaction after it cleared) */
  private rootWatch: { watched: boolean; go: number } | null = null;

  /** the roof root he hangs on (Rope.look 'root'), or none */
  private onRoot(): Rope | undefined {
    const e = this.e as unknown as { ropes: Rope[]; ropeId: number };
    const r = this.sim.p.hanging ? e.ropes.find((q) => q.id === e.ropeId) : undefined;
    return r?.look === 'root' ? r : undefined;
  }

  /**
   * Take the root (ENG-ROOT item 3; 3-2.md W: "the root IS the hiding place"): on the ground just inside a roof root's near end his way
   * (Rope.look 'root', its floor his floor; ROOT_TAKE_IN to half its length), with an animal of the cast that leaps (PredatorDef.leap) on that floor whose
   * patrol (minX..maxX) or its sight from it reaches the root's span, he jumps straight up under the root and catches it (the engine's rope catch, hands rising
   * through it). Then rootPlan and the hanging branch take him along it. No leaper there: he walks the floor. Its data only.
   */
  private rootTake(fdir: -1 | 1): Pad | null {
    const c = this.e.cast as { members: Array<{ def: PredatorDef; s: { x: number; y: number; minX: number; maxX: number; leaving?: boolean } }> } | null;
    const p = this.sim.p;
    if (!c || !p.grounded || this.pending || this.jump) return null;
    // (the stretch it holds: its whole patrol, as far as it sees from either end; never where it happens to stand this frame)
    const holds = (m: (typeof c.members)[number], r: Rope) => {
      const see = Math.max(m.def.sight.ahead, m.def.sight.behind);
      return !!m.def.leap && !m.s.leaving && Math.abs(m.s.y - r.g0) < 40 && Math.min(m.s.minX, m.s.x) - see < r.x1 && Math.max(m.s.maxX, m.s.x) + see > r.x0;
    };
    for (const r of (this.e as unknown as { ropes: Rope[] }).ropes) {
      if (r.look !== 'root' || Math.abs(r.g0 - p.y) > 6) continue;
      const d = (p.x - (fdir > 0 ? r.x0 : r.x1)) * fdir;
      if (d < ROOT_TAKE_IN || d > (r.x1 - r.x0) / 2) continue;
      if (c.members.some((m) => holds(m, r))) {
        // (held as the catch needs, rootHoldFor; no draw made here. Unjudged, the flick's own draw flew it: a 2-frame tap (who.short)
        //  peaked with his hands 3 px under the catch, ran on 123 px into the ocelot's watch and was seen; rootBots e16 after the merge)
        const hold = rootHoldFor(r, p.y);
        if (hold !== null) this.rootHold = { hold, t: this.t };
        return this.decide(0, 'single', false, { up: true });
      }
    }
    return null;
  }

  /**
   * Creep under a watcher (ENG-ROOT item 3; 3-2.md beat 9: "waits in the dark, creeps through each lit patch while both look away"). Hanging
   * on a roof root (Rope.look 'root'), when the next stretch of his creep (ROOT_LOOK px his way) enters a LIT glowworm ring (zones.ts
   * litRing: 'lit = seen') that an animal of the cast with a leap (PredatorDef.leap) has inside its sight by its facing (its ahead, or its
   * behind), he takes his thumb off in the dark (still on a rope wakes nothing) until no such animal watches it; then, his reaction later
   * (stopReact), he creeps on. Already in the light he creeps on (stopping there is the worst place). Its data only: no stage, kind or x.
   */
  /**
   * ON A SOLDIERS' LINE (Rope.look 'line', 4-4 "Both Hands"; ENG-44A P6): his two line skills, read only while he hangs from a line, so no
   * other stage can move. Its data only: no stage, kind or x.
   *   - THE HORN: the next line his way is on a winch (pieces/winchPiece.ts): he creeps to his own line's end (it never jerks) and holds
   *     still there (hanging is his rest) while the next one warns or jerks, going only when its calm will outlast his reaction, the hop
   *     and that line's whole length ('hold' until then);
   *   - THE SWING: at his line's end, a hanging line (a swing liana) next his way: he holds still until a hop pressed now (his thumb's
   *     lag, pressIn) meets it where the engine catches it (canGrabSwing on the vines' clock; the hop off a line flown as the engine's:
   *     lineReach.ts LINE_HOP, airStep), then goes;
   *   - THE CHIMES: at his line's BROKEN end his way (Rope.broken), he holds still until the gust behind him (a wind lane over that end,
   *     blowing his way) is at full strength with SOLDIER.flight s still to blow after his reaction, then lets go ('go': the jump, held,
   *     the leaf carrying him); short of the end he creeps on (null).
   * null: neither (the rope's own way, below).
   */
  /** a soldiers' line straight over him, within a jump (LINE_JUMP), while he is on or just over a soldiers' HUNG DECK (Platform.art 'deck',
   *  direct/lay.ts HungRow): the deck is ground with no route point of its own, the line its only way on. Not on a ledge under a line
   *  (4-4's works' ledge under L1): there the route's own ledge points lead him to its end, as before (on every ledge, lineUp sent the
   *  kid up early off the works and the whole run's timing moved: +10 s a run, castBots kid Easy). Null hanging, swinging, climbing */
  private lineOverhead(): Rope | null {
    const p = this.sim.p;
    if (p.hanging || p.isVineSwinging || p.climbing) return null;
    // (on it, or in the air over it up to the line: his jump up from it. Off it mid-jump, the route's point turned him back along the line)
    const onDeck = this.sim.platforms.some((q) => q.art === 'deck' && p.x >= q.x && p.x <= q.x + q.width && p.y <= q.y + 4 && q.y - p.y <= LINE_JUMP);
    if (!onDeck) return null;
    const ropes = (this.e as unknown as { ropes?: Rope[] }).ropes ?? [];
    return ropes.find((r) => r.look === 'line' && p.x >= r.x0 && p.x <= r.x1 && p.y - r.y > 0 && p.y - r.y <= LINE_JUMP) ?? null;
  }
  /** on ground under a soldiers' line whose points are his way on (Progress.overLine: put on a hung deck by a respawn, or come down onto
   *  it): he jumps STRAIGHT up to the line, as a person under it does (the jump up overhead, climbJump, steered to his own x), never
   *  walks off the deck's end to reach it (ENG-44B: 4-4's deck under L11). Straight up, the way he was going stays the way on: a jump
   *  toward the route's point drifted past the line and down onto the deck again, and the next one, back, left him going back along
   *  the line (hanging, the way on 50 px under him reads as 'below, close across': keep going the way he was) */
  private lineUp(): Pad | null {
    if (!this.prog.overLine || this.jump || this.pending || !this.sim.p.grounded) return null;
    const ahead = this.prog.pts.slice(this.prog.cur, this.prog.cur + 6);
    if (!ahead.some((q) => q.rope)) return null;
    const p = this.sim.p;
    this.climbJump = true;
    this.climbToX = p.x;
    return this.decide(0, this.mem.plan(p.x, p.y), false, {});
  }

  private linePlan(fdir: -1 | 1): 'hold' | 'go' | null {
    const e = this.e as unknown as { ropes: Rope[]; ropeId: number; currentStage: { winches?: Winch[]; zones?: Zone[] }; gameTime: number };
    const p = this.sim.p;
    const rope = p.hanging ? e.ropes.find((r) => r.id === e.ropeId) : undefined;
    if (!rope || rope.look !== 'line') return null;
    const t = e.gameTime, react = this.who.stopReact;
    const end = fdir > 0 ? rope.x1 : rope.x0, left = Math.max(0, (end - p.x) * fdir);
    const next = e.ropes.filter((r) => r !== rope && r.look === 'line' && (fdir > 0 ? r.x0 >= end - 40 : r.x1 <= end + 40) && Math.abs(r.y - rope.y) < 120)
      .sort((a, b) => (fdir > 0 ? a.x0 - b.x0 : b.x1 - a.x1))[0];
    const w = next && (e.currentStage.winches ?? []).find((q) => q.rope === next.id);
    if (w) {
      // (his own line never jerks: he creeps to its end, then goes only when the next line's calm will outlast his reaction, the hop and
      //  that line's whole length at its creep)
      if (left > 12) return null;
      const need = react + SOLDIER.hop + (next.x1 - next.x0) / ropeSpeed(next);
      const { phase, since } = winchPhase(w, t);
      const calmLeft = phase === 'calm' ? w.period - w.warn - w.jerk - since : 0;
      return calmLeft < need ? 'hold' : 'go';
    }
    // (the next hold his way: a hanging line nearer than the next taut line is the one he hops for)
    const v = this.sim.vines.filter((q) => q.isSwingingVine && (q.x - end) * fdir > 0 && Math.abs(q.x - end) < SOLDIER.swingReach)
      .sort((a, b) => Math.abs(a.x - end) - Math.abs(b.x - end))[0];
    const swingFirst = !!v && (!next || Math.abs(v.x - end) < Math.abs((fdir > 0 ? next.x0 : next.x1) - end));
    if (left <= 12 && swingFirst && v) {
      {
        // (the press in the middle of the swing's window, as a person times it: a hop pressed SOLDIER.margin frames earlier or later
        //  catches it too. Pressed on the window's first frame the adult's thumb came late and fell past it, ENG-44A's lines toy)
        const t0 = (this.e as unknown as { vineClock: number }).vineClock + pressIn(this.who.thumb[0]);
        const meets = (dt: number) => {
          const b = { x: p.x, y: p.y, vx: fdir * LINE_HOP.vx, vy: -PHYS.jumpV * LINE_HOP.up };
          for (let i = 1; i < 45; i++) {
            airStep(b, DT, fdir, true);
            if (canGrabSwing(b.x, b.y, v, t0 + dt + i * DT)) return true;
            if (b.y > p.y + 200) return false;
          }
          return false;
        };
        return [-SOLDIER.margin, 0, SOLDIER.margin].every((k) => meets(k * DT)) ? 'go' : 'hold';
      }
    }
    if (rope.broken === (fdir > 0 ? 'right' : 'left')) {
      if (left > 12) return null;
      const lane = (e.currentStage.zones ?? []).find((z) => z.kind === 'wind' && z.dir === fdir && end >= z.x0 && end <= z.x1 && rope.y >= z.top && rope.y <= z.bottom);
      if (!lane) return null;
      const st = zoneState(lane, t + react);
      const go = st.phase === 'active' && st.strength > 0.99 && zoneState(lane, t + react + SOLDIER.flight).phase === 'active';
      // (the long let-go is flown with the leaf, as lay.ts brokenFaults flies it: a broken line is laid only where everyone who reaches the
      //  stage has learned it, skills.ts skillHeldAt. A first-timer there has had it since its own stage, whether or not Dot named it
      //  on this run)
      if (go && skillHeldAt('glide', missionOf(this.sim.stage.config.id))) this.learned.add('glide');
      return go ? 'go' : 'hold';
    }
    return null;
  }

  private rootPlan(fdir: -1 | 1): Pad | null {
    const c = this.e.cast as { members: Array<{ def: PredatorDef; s: RootWatcher }> } | null;
    const p = this.sim.p, t = this.t;
    const rope = p.hanging ? (this.e as unknown as { ropes: Rope[]; ropeId: number }).ropes.find((r) => r.id === (this.e as unknown as { ropeId: number }).ropeId) : undefined;
    if (this.who.noRootWait || !c || !rope || rope.look !== 'root') {
      this.rootWatch = null;
      return null;
    }
    const zones = this.e.currentStage.zones;
    const wake = (this.e as unknown as { glowWake: Map<number, number> }).glowWake;
    const woke = (id: number) => wake.get(id);
    const lit = (x: number) => litRing(zones, x, p.y, this.e.gameTime, woke, this.who.setting);
    if (lit(p.x)) {
      this.rootWatch = null;
      return null;
    }
    // (the lit stretch ahead from x, along the root: how long he is in the light if he creeps on now)
    let lightPx = 0;
    for (let d = 10; d <= ROOT_LIGHT_MAX; d += 10) {
      const x = p.x + fdir * d;
      if (x < rope.x0 || x > rope.x1 || (d > ROOT_LOOK && !lit(x))) break;
      if (lit(x)) lightPx = d;
    }
    let d0 = 0;
    for (let d = 10; d <= ROOT_LOOK && !d0; d += 10) {
      const x = p.x + fdir * d;
      if (x < rope.x0 || x > rope.x1) break;
      if (lit(x)) d0 = d;
    }
    const ahead = d0 > 0 && rootSeen(c.members, p.x, fdir, d0, lightPx, ropeSpeed(rope), this.who.setting === 'easy');
    if (ahead) {
      this.rootWatch = { watched: true, go: Infinity };
      this.rootHeld = true;
      return {};
    }
    // (it has just looked away: his reaction before the thumb goes back on)
    if (this.rootWatch?.watched) this.rootWatch = { watched: false, go: t + this.who.stopReact };
    if (this.rootWatch && t < this.rootWatch.go) {
      this.rootHeld = true;
      return {};
    }
    this.rootWatch = null;
    return null;
  }

  /**
   * The freeze (1-9.md "be the bait"; any stage by its cast's data): an animal of the cast that is not a sweeper starts its rear (the kit's
   * 'tell') with him within its engage on its ground; once told to freeze, after his reaction (stopReact, then a thumb's lag) he takes
   * the thumb off, and keeps it off while it rears and strikes, until it is beaten (it leaves) or its strike is over. By a lure post it
   * fears (1-9's roost) it leaves in its first rear frame (lure.ts), before any reaction, so he walks on: no reading of the post is
   * needed (boaBots.test's roost toy, planted with the post removed).
   */
  /**
   * THE ROOF-RAIL HUNTER (predators/rail.ts; 3-5's Old Thorn; the lead's ruling 12-09, ENG-35Z). Any stage by its cast's data:
   *   - it HUNTS (both eyes: its tell, its chase): after his reaction he runs to a lantern (a lure post of a kind it fears: its light ends
   *     the hunt and the chase never enters it), the nearest the way on, else the nearest; in its light he stands;
   *   - it is AWAKE, not hunting (wary at a noise, searching): after his reaction he holds still until it sleeps (a still sloth is not seen,
   *     and its tip reaches only while it hunts);
   *   - ASLEEP, he on a strip of dry leaves (hush.ts) near it: he creeps (under the leaves' creep speed), so a step carries less far.
   * Each tier answers on its own reaction (stopReact, then its thumb's lag): the child stays slow.
   */
  private railPlan(fdir: -1 | 1): Pad | null {
    type R = { def: PredatorDef; s: PredatorState };
    const eng = this.e as unknown as { tangle: unknown; cast: { railers?: R[]; lures?: readonly LurePost[] } | null; currentStage: { hush?: { leaves?: Array<{ x0: number; x1: number; y: number }> } } };
    if (this.tangleOpen && !eng.tangle) this.tangleOpen = false;
    const rs = SKILLS.railHunter ? eng.cast?.railers ?? [] : [];
    const p = this.sim.p, t = this.t;
    const near = rs.filter((m) => m.s.phase !== 'gone' && m.s.rail && Math.abs(m.s.x - p.x) <= RAIL_NEAR);
    if (!near.length || eng.tangle) {
      this.railSeen = null;
      this.railLast = null;
      this.railWait = null;
      return null;
    }
    const mood = near.some((m) => m.s.rail!.mood === 'hunting') ? 'hunting' : near.some((m) => m.s.rail!.mood !== 'asleep') ? 'awake' : 'asleep';
    if (!this.railSeen || this.railSeen.mood !== mood) this.railSeen = { mood, at: t + (mood === 'asleep' ? 0 : this.who.stopReact + Math.max(0, gauss(this.r, this.who.thumb))) };
    // (ENG-RAIL b: through his reaction delay his thumb does what it was doing: held still stays still (a sleeper near: the wait), a creep
    //  stays a creep, a run for the light runs on; never his ordinary walk, which took him 70-80 px on under a waking head (3-5 roll 32,
    //  middle Easy, f1930 and f2292). Nothing new is answered before the delay is out: a walk it wakes over walks on)
    if (t < this.railSeen.at) {
      const l = SKILLS.railReact ? this.railLast : null;
      if (!l) return null;
      this.steady = true;
      if (l.kind === 'creep') {
        this.figTap = true;
        return Math.abs(p.vx) < RAIL_CREEP_PRESS ? l.pad : {};
      }
      return l.pad;
    }
    this.railLast = null;
    const out = this.railAnswer(near, fdir);
    return out;
  }

  /** the longest he waits out one head: RAIL_WAIT_PERIODS of its loop's drift there and back */
  private railWaitCap(m: { def: PredatorDef; s: PredatorState }, easy: boolean): number {
    const [a, b] = m.s.rail!.loop;
    const v = m.def.speed.rest * speedOf(m.def, easy);
    return v > 0 ? RAIL_WAIT_PERIODS * 2 * Math.max(0, b - a) / v : 0;
  }

  /** railPlan's answer once his reaction is out (ENG-RAIL: it notes what it chose, so the next delay carries it on) */
  private railAnswer(near: Array<{ def: PredatorDef; s: PredatorState }>, fdir: -1 | 1): Pad | null {
    type R = { def: PredatorDef; s: PredatorState };
    const eng = this.e as unknown as { cast: { railers?: R[]; lures?: readonly LurePost[] } | null; currentStage: { hush?: { leaves?: Array<{ x0: number; x1: number; y: number }> } } };
    const p = this.sim.p, t = this.t;
    const mood = near.some((m) => m.s.rail!.mood === 'hunting') ? 'hunting' : near.some((m) => m.s.rail!.mood !== 'asleep') ? 'awake' : 'asleep';
    const note = (kind: 'still' | 'creep' | 'run', pad: Pad): Pad => ((this.railLast = { kind, pad }), pad);
    if (mood !== 'asleep') this.railWait = null;
    const lights = (eng.cast?.lures ?? []).filter((l) => near.some((m) => m.def.fears?.includes(l.fear)));
    if (mood === 'hunting') {
      if (lights.some((l) => Math.abs(l.x - p.x) <= l.reach - 40)) return note('still', {});
      const by = (a: LurePost, b: LurePost) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x);
      const go = lights.filter((l) => (l.x - p.x) * fdir > 0).sort(by)[0] ?? [...lights].sort(by)[0];
      // (a ground cover nearer than that lantern (a moss curtain, a fern: stillness.ts Cover, on his ground): into it, thumb off, and
      //  hidden there until the head has gone (the lead's ruling, 12-09 5:52 PM: "In the moss! Hold still!"); still and covered, it loses
      //  him (hunted.test.ts b))
      const covers = ((this.e as unknown as { proto?: { bushes?: Array<{ x: number; w: number; y: number; hanging?: boolean; secret?: boolean }> } }).proto?.bushes ?? [])
        .filter((c) => !c.secret && !c.hanging && Math.abs(c.y - p.y) < 14);
      const mid = (c: { x: number; w: number }) => c.x + c.w / 2;
      // (only one he reaches without passing under the head: on his side of it, away from it (the way on when it is over him), or the
      //  one he is in)
      const hx = near.find((m) => m.s.rail!.mood === 'hunting')!.s.x;
      const away: -1 | 1 = Math.abs(p.x - hx) < 30 ? fdir : p.x > hx ? 1 : -1;
      const cover = covers.filter((c) => Math.abs(mid(c) - p.x) <= c.w / 2 || (mid(c) - p.x) * away > 0)
        .sort((a, b) => Math.abs(mid(a) - p.x) - Math.abs(mid(b) - p.x))[0];
      if (cover && (!go || Math.abs(mid(cover) - p.x) < Math.abs(go.x - p.x))) {
        if (Math.abs(mid(cover) - p.x) <= cover.w / 2 - RAIL_COVER_IN) return note('still', {});
        this.steady = true;
        return note('run', mid(cover) > p.x ? { right: true } : { left: true });
      }
      if (!go) return null;
      // (a run for the light is one steady hold: none of his walk's own pauses, rhythm)
      this.steady = true;
      return note('run', go.x > p.x ? { right: true } : { left: true });
    }
    // (a pebble thrown past it: while it goes to the sound, away from him and not too near, he goes on)
    if (this.pebble?.phase === 'thrown') {
      const m = near.find((q) => q.s === this.pebble!.head);
      if (!m || t - this.pebble.t > 8 || m.s.rail!.mood === 'asleep' && t - this.pebble.t > 1) this.pebble = null;
      else if ((m.s.x - p.x) * fdir > RAIL_PEBBLE_GAP) return null;
      else return note('still', {});
    }
    if (mood === 'awake') return note('still', {});
    const pb = this.pebblePlan(near, fdir);
    if (pb) return pb;
    // (ENG-RAIL: the lead-in grows with his speed, so a walk brakes to a creep before its first step sounds: the first step onto a strip
    //  sounds at once, and at a walk it carries the walk's reach (3-5 roll 32, middle Easy: in from 9999 at 285 px/s, his first step at
    //  10153 at 173 px/s woke a head 136 px on). His stop from a walk is ~30 px and his late lift-off up to 3 frames: 0.3 s of his speed)
    const lead = 40 + (SKILLS.waitOutSleeper ? Math.abs(p.vx) * 0.3 : 0);
    const on = (eng.currentStage.hush?.leaves ?? []).some((l) => p.grounded && Math.abs(p.y - l.y) < 12 && (fdir > 0 ? p.x >= l.x0 - lead && p.x < l.x1 : p.x <= l.x1 + lead && p.x > l.x0));
    if (!on) {
      this.railWait = null;
      return null;
    }
    // (ENG-RAIL a, waiting it out: a sleeping head his creep would come within its hearing of (HUSH.leaves.creep, x hearOf on Easy) in
    //  the next few seconds, as it drifts its loop, is one his steps would wake. He holds still (asleep, it sees nothing, even passing over
    //  him) until his creep would keep clear of it: once it has passed him and drifts on away, or turns back behind him slower than he
    //  creeps, he goes; ahead and drifting away, he follows short of its reach. A plain distance (its reach and 40 px) held him at a loop's
    //  end while the head passed, turned and passed again, 32 s still, to the no-progress rescue: 3-5 kid Easy 2 at x10379, 2 s each way.
    //  Going the moment it slept, 160 px short of it, his creep (~50 px/s) caught its drift (23 px/s, Easy) inside the 105 px it hears:
    //  3-5 roll 32, middle Easy, woken at f3287 and f3670, the hunt, back to cover, and round again to a rescue. At most
    //  RAIL_WAIT_PERIODS of its loop's drift (a parked head is waited no longer). Any stage by its heads' data)
    const easy = this.who.setting === 'easy';
    const wakes = (m: (typeof near)[number]): boolean => {
      const [a, b] = m.s.rail!.loop;
      const v = m.def.speed.rest * speedOf(m.def, easy), reach = HUSH.leaves.creep * hearOf(m.def, easy) + RAIL_WAIT_MARGIN;
      let hx = m.s.x, f = m.s.facing >= 0 ? 1 : -1;
      for (let k = 0; k <= Math.round(RAIL_WAIT_LOOK * 10); k++) {
        if (RAIL_CREEP_PACE.some((pace) => Math.abs(hx - (p.x + fdir * pace * k / 10)) <= reach)) return true;
        if (b > a) {
          hx += f * v / 10;
          if (hx <= a) { hx = a; f = 1; } else if (hx >= b) { hx = b; f = -1; }
        }
      }
      return false;
    };
    // (and where he waits: a head coming at him turns at its loop's near end (the one behind him). Waiting less than its reach past that
    //  end, it passes, turns inside his hearing and passes again (3-5 kid Easy 2: 106 px past it, 20 s still to the rescue), so while it
    //  comes he waits short of that end by its reach, stepping back there while it is still out of reach, and goes in behind it once it
    //  has turned away. Waiting deeper in, it passes once and he goes)
    const band = SKILLS.waitOutSleeper ? near.find((m) => {
      if (m.s.rail!.mood !== 'asleep' || (m.s.x - p.x) * fdir <= 0 || (m.s.facing >= 0 ? 1 : -1) !== -fdir) return false;
      const back = fdir > 0 ? m.s.rail!.loop[0] : m.s.rail!.loop[1];
      const reach = HUSH.leaves.creep * hearOf(m.def, easy) + RAIL_WAIT_MARGIN;
      const into = (p.x - back) * fdir;
      if (into >= reach) return false;
      // (it is far enough that he creeps in past the band (its reach past that end) before it comes within its reach: he goes on in)
      const need = reach - into, v = m.def.speed.rest * speedOf(m.def, easy);
      if ((m.s.x - p.x) * fdir - need - v * need / RAIL_ADVANCE_PACE > reach + RAIL_WAIT_MARGIN) return false;
      return into > -reach;
    }) : undefined;
    const hold = band ?? (SKILLS.waitOutSleeper ? near.find((m) => m.s.rail!.mood === 'asleep' && wakes(m)) : undefined);
    if (band && Math.abs(band.s.x - p.x) > HUSH.leaves.creep * hearOf(band.def, easy) + RAIL_WAIT_MARGIN && Math.abs(band.s.x - p.x) > 200) {
      // (back out of the band at a creep, quiet while it is well out of reach and he goes away from it)
      if (!this.railWait || this.railWait.head !== band.s) this.railWait = { head: band.s, since: t };
      this.railWaiting = t - this.railWait.since <= this.railWaitCap(band, easy);
      this.steady = true;
      this.figTap = true;
      const back: Pad = fdir > 0 ? { left: true } : { right: true };
      note('creep', back);
      return Math.abs(p.vx) < RAIL_CREEP_PRESS ? back : {};
    }
    if (hold) {
      if (!this.railWait || this.railWait.head !== hold.s) this.railWait = { head: hold.s, since: t };
      if (t - this.railWait.since <= this.railWaitCap(hold, easy)) {
        this.railWaiting = true;
        this.railHeld += 1 / 30;
        this.railHeldLongest = Math.max(this.railHeldLongest, t - this.railWait.since);
        // (held as a tap ends: no late lift-off runs his last creep tap on into a second frame, 173 px/s, over the creep's speed and so a
        //  walk's step, its reach 225 px on Easy: f2520, woken 128 px on)
        this.steady = true;
        this.figTap = true;
        return note('still', {});
      }
    } else this.railWait = null;
    // (the creep: a press only while he is near standing, so his speed stays under the leaves' creep speed; each press a tap, kept as it
    //  is (tapped: no late lift-off running taps together), and none of his walk's pauses)
    this.steady = true;
    this.figTap = true;
    note('creep', fdir > 0 ? { right: true } : { left: true });
    return Math.abs(p.vx) < RAIL_CREEP_PRESS ? (fdir > 0 ? { right: true } : { left: true }) : {};
  }

  /**
   * THE PEBBLE (the lead's ruling 12-09, ENG-35Z): a roof-rail head ASLEEP over the way on (ahead, within RAIL_PEBBLE_AHEAD px) and a
   * pebble at rest within his reach behind it (a pile's, direct/lay.ts Beat.pebbles; the puzzle kit's item): he fetches it (a punch beside
   * it), carries it on (creeping on leaves) to RAIL_THROW px short of the head, outside its light, and throws it forward, past the head;
   * then he goes when it moves to the sound (railPlan). Any stage by its data.
   */
  private pebblePlan(near: Array<{ s: PredatorState }>, fdir: -1 | 1): Pad | null {
    const kit = (this.e as unknown as { kit: { holding: boolean; rooms: Array<{ items: Array<{ variant: string; mode: string; x: number; y: number }> }> } | null }).kit;
    const p = this.sim.p, t = this.t;
    if (!kit || !p.grounded) return null;
    const head = near.filter((m) => m.s.rail!.mood === 'asleep' && (m.s.x - p.x) * fdir > 0 && (m.s.x - p.x) * fdir <= RAIL_PEBBLE_AHEAD)
      .sort((a, b) => Math.abs(a.s.x - p.x) - Math.abs(b.s.x - p.x))[0];
    if (!head) {
      if (this.pebble?.phase !== 'carry') this.pebble = null;
      return null;
    }
    const tap = (d: number): Pad => {
      this.steady = true;
      this.figTap = true;
      return Math.abs(p.vx) < RAIL_CREEP_PRESS ? (d > 0 ? { right: true } : { left: true }) : {};
    };
    if (kit.holding) {
      this.pebble = { phase: 'carry', t, head: head.s };
      const short = (head.s.x - p.x) * fdir - RAIL_THROW;
      if (short > 12) return tap(fdir);
      if (Math.abs(p.vx) > 20 || (p.facing >= 0 ? 1 : -1) !== fdir) return fdir > 0 && p.facing < 0 ? { right: true } : fdir < 0 && p.facing > 0 ? { left: true } : {};
      this.pebble = { phase: 'thrown', t, head: head.s };
      this.pebbleAt = t;
      return { kick: fdir };
    }
    if (t - this.pebbleAt < RAIL_PEBBLE_AGAIN) return null;
    const it = kit.rooms.flatMap((r) => r.items).filter((q) => q.variant === 'pebble' && q.mode === 'rest' && Math.abs(q.y - p.y) < 24 &&
      Math.abs(q.x - p.x) <= RAIL_PEBBLE_FETCH && (head.s.x - q.x) * fdir > RAIL_THROW).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
    if (!it) return null;
    this.pebble = { phase: 'fetch', t, head: head.s };
    const d = it.x - p.x;
    // (beside it, facing it: a punch picks it up)
    if (Math.abs(d) > 30) return tap(Math.sign(d));
    const toward: -1 | 1 = d >= 0 ? 1 : -1;
    if (Math.abs(p.vx) > 20) return {};
    if ((p.facing >= 0 ? 1 : -1) !== toward) return toward > 0 ? { right: true } : { left: true };
    this.steady = true;
    return { punch: true };
  }

  /** the friends' chimneys as the engine runs them (pieces/friendsPiece.ts), or none */
  private chimneys(): FriendsChimney[] {
    const ps = (this.e as unknown as { pieces?: Array<{ kind: string; chimneys?: FriendsChimney[] }> }).pieces ?? [];
    return ps.find((q) => q.kind === 'friends')?.chimneys ?? [];
  }

  /** FTRun.friends: the pieces landed, and each he has used (stood on its platform, hung on its root) */
  private friendsSeen(): void {
    const cs = this.chimneys();
    if (!cs.length) return;
    const p = this.sim.p, e = this.e as unknown as { standingOnId: number; ropeId: number; landedOn: { id: number; t: number }; gameTime: number };
    let landed = 0;
    for (const [ci, c] of cs.entries()) c.f.pieces.forEach((q, i) => {
      if (c.run.pieces[i].phase !== 'landed') return;
      landed++;
      // (a step or a ledge is used when the ENGINE grounded him on it: he stands on it now (standingOnId), or it is the platform he last
      //  landed on and that landing came since the last frame (landedOn: a jump buffered to fire as he lands leaves him off it by the
      //  frame's end, Easy's buffer); the root when he hangs on it)
      const justLanded = q.plat !== undefined && e.landedOn.id === q.plat && e.landedOn.t > this.friendsLastT;
      const used = (q.plat !== undefined && p.grounded && e.standingOnId === q.plat) || justLanded || (q.kind === 'root' && p.hanging && c.ropes[i]?.id === e.ropeId);
      if (used && !this.friendsUsed.has(`${ci}:${i}`)) (this.friends.on ??= []).push({ piece: `${ci}:${i}`, t: +e.gameTime.toFixed(2), how: q.kind === 'root' ? 'hanging' : p.grounded && e.standingOnId === q.plat ? 'grounded' : 'landed' });
      if (used) this.friendsUsed.add(`${ci}:${i}`);
    });
    this.friendsLastT = e.gameTime;
    this.friends.landed = Math.max(this.friends.landed, landed);
    this.friends.used = this.friendsUsed.size;
    this.friends.which = [...this.friendsUsed];
  }

  /**
   * The friends' chimney (SKILLS.friends; friends.ts, pieces/friendsPiece.ts; any stage by its friends row): read off what a person sees,
   * the friends coming. Grounded at a chimney he has reached the foot of (in its span, from the foot to its last piece), with the lowest
   * piece not yet landed OVER his feet (a step's top, the root, the lit ledge), he stands: it is coming. Its longest stand is counted
   * (FTRun.friends.longest: the 2 s rule). SKILLS.friends off: he never waits (he jumps at the empty shaft)
   */
  private friendsWait(): Pad | null {
    if (!SKILLS.friends) return null;
    const p = this.sim.p, t = this.t;
    let wait = false;
    for (const c of this.chimneys()) {
      if (!c.run.started) continue;
      const xs = c.f.pieces.map((q) => (q.kind === 'root' ? q.x0 : q.kind === 'light' ? q.ledge?.x ?? q.x : q.x));
      const lo = Math.min(c.f.foot, ...xs) - 60, hi = Math.max(...xs) + 60;
      if (!p.grounded || p.x < lo || p.x > hi) continue;
      const i = c.run.pieces.findIndex((q) => q.phase !== 'landed');
      if (i < 0) continue;
      const q = c.f.pieces[i];
      // (only the piece he would take next from where he stands: over him, inside a double jump's reach and its catch, near along the way)
      const top = q.kind === 'steps' ? q.floor - FRIENDS.step.h : q.kind === 'root' ? q.floor - q.up : q.ledge?.y ?? q.floor;
      const qx = q.kind === 'root' ? q.x0 : q.kind === 'light' ? q.ledge?.x ?? q.x : q.x;
      if (top < p.y - 10 && p.y - top <= FRIEND_REACH.up && Math.abs(qx - p.x) <= FRIEND_REACH.along) wait = true;
    }
    if (!wait) {
      this.friendsSince = -1;
      return null;
    }
    if (this.friendsSince < 0) this.friendsSince = t;
    this.friends.longest = Math.max(this.friends.longest, +(t - this.friendsSince).toFixed(2));
    return {};
  }

  /** SKILLS.want: the want kit's moves (see SKILLS), or null when no want near him asks anything of him */
  private wantPlan(): Pad | null {
    type Run = {
      row: { id: string; x: number; floor: number; hook?: { x0: number; x1: number; up: number }; seat?: { x0: number; x1: number; y: number }; teach?: { at: number }; opens?: { x: number } };
      def: { test: { kind: string } };
      s: { phase: string; acts: number };
      acts: number;
      body?: { kit?: { phase: string; x: number; homeX: number; homeY: number; y: number } };
    };
    const w = (this.e as unknown as { wants: { runs: Run[] } | null }).wants;
    if (!SKILLS.want || !w) return null;
    const p = this.sim.p;
    const doing = (what: string): void => {
      this.wantWorking = true;
      if (what !== this.wantDoing) {
        if (what === 'hang') this.wants.hangs++;
        if (what === 'dodge') this.wants.dodges++;
      }
      this.wantDoing = what;
    };
    for (const r of w.runs) {
      // (a want moving on is progress: its body's drops, its rounds, a hang's count, its calm)
      const key = `${r.acts}|${(r.s as unknown as { rounds: number }).rounds}|${Math.floor((r.s as unknown as { held: number }).held * 4)}|${r.s.phase === 'calm'}`;
      const was = this.wantKeys.get(r.row.id);
      if (was !== key) {
        if (was !== undefined) this.wantMore = true;
        // (a round counted: a sit of his beside it)
        if (was !== undefined && Number(was.split('|')[1]) < (r.s as unknown as { rounds: number }).rounds) this.wants.sits++;
        this.wantKeys.set(r.row.id, key);
      }
      if (r.s.phase === 'calm') {
        if (!this.wantsCalmed.has(r.row.id)) {
          this.wantsCalmed.add(r.row.id);
          this.wants.calmed++;
        }
        // (calmed with him still on its hook: he lets go and goes on)
        const k = r.row.hook;
        if (k && p.hanging && p.x >= k.x0 - 4 && p.x <= k.x1 + 4) return { down: true };
        continue;
      }
      const t = r.def.test.kind;
      if (t === 'hangNear' && r.row.hook) {
        const k = r.row.hook;
        // (near it: from a little before its hook to its post)
        if (p.x < k.x0 - 320 || p.x > r.row.x + 60) continue;
        const hx = (k.x0 + k.x1) / 2;
        if (p.hanging) {
          doing('hang');
          // (anywhere on the hook, its ends too: hold still, never creep for its middle (a slow thumb carries a creep end to end, the
          //  kid's); off it, creep to it. Steady: held still by intent, as railPlan's wait)
          if (p.x >= k.x0 - 2 && p.x <= k.x1 + 2) {
            this.steady = true;
            return {};
          }
          return p.x < hx ? { right: true } : { left: true };
        }
        doing('to hook');
        if (!p.grounded) return { jump: true, up: true };
        if (Math.abs(p.x - hx) > 10) return p.x < hx ? { right: true } : { left: true };
        return { jump: true, press: true, up: true };
      }
      if (t === 'endured' && r.row.seat && r.body?.kit) {
        const seat = r.row.seat, b = r.body.kit, R = r.row;
        // (the arena: from its taught drop's start to its bar)
        const x0 = Math.min(R.teach?.at ?? R.x - 400, seat.x0 - 300), x1 = R.opens ? R.opens.x : R.x + 120;
        if (p.x < x0 || p.x > x1 + 20) continue;
        const owed = r.acts > r.s.acts;
        const onBough = p.grounded && Math.abs(p.y - seat.y) < 3;
        if (owed) {
          // a drop since his last sit: back up beside it, and sit still
          if (onBough) {
            const mid = (seat.x0 + seat.x1) / 2;
            // (on the seat, well inside its ends: sit still; anywhere else on the bough, to its middle)
            const on = p.x >= seat.x0 + 6 && p.x <= seat.x1 - 6;
            if (!on || (this.wantDoing !== 'sit' && Math.abs(p.x - mid) > 8)) {
              doing('to seat');
              return p.x < mid ? { right: true } : { left: true };
            }
            doing('sit');
            this.steady = true;
            return {};
          }
          // (up the climb nearest the seat)
          const vines = this.sim.vines as Array<{ x: number; topY: number; bottomY: number; off?: boolean }>;
          const v = vines.filter((q) => !q.off && Math.abs(q.topY - seat.y) < 40).sort((a, c) => Math.abs(a.x - seat.x0) - Math.abs(c.x - seat.x0))[0];
          if (!v) return null;
          doing('climb');
          if (p.climbing) return p.y > seat.y + 2 ? { up: true } : { right: v.x < seat.x0, left: v.x > seat.x1, up: true };
          if (!p.grounded) return {};
          if (Math.abs(v.x - p.x) > 12) return v.x > p.x ? { right: true } : { left: true };
          return { up: true };
        }
        // no drop yet: down to the floor under it, inside its reach; step back out the moment its tell starts
        if (onBough || p.climbing) {
          doing('down');
          if (p.climbing) return { down: true };
          return { left: true };
        }
        if (!p.grounded) return {};
        const out = b.homeX - 110;
        if (b.phase === 'tell' || b.phase === 'act') {
          doing('dodge');
          return p.x > out ? { left: true } : {};
        }
        // (it is climbing back up, or not ready: wait out of its reach)
        const home = Math.abs(b.x - b.homeX) < 6 && Math.abs(b.y - b.homeY) < 6;
        if (!home || b.phase === 'recover') {
          doing('wait');
          return p.x > out ? { left: true } : {};
        }
        doing('under');
        const under = b.homeX + 20;
        if (Math.abs(p.x - under) > 6) return p.x < under ? { right: true } : { left: true };
        return {};
      }
    }
    if (this.wantDoing) this.wantDoing = '';
    return null;
  }

  /** SKILLS.bead: the glow-bead's moves (see SKILLS), or null when no bead room asks anything of him */
  private beadPlan(fdir: -1 | 1): Pad | null {
    type It = { variant: string; mode: string; x: number; y: number; plat: number };
    type Rm = { ri: number; box: { x0: number; x1: number; y0: number; y1: number }; items: It[]; ground: Set<number>; ledges: Array<{ lit: boolean; plat: Platform }>; cradles: Array<{ x: number; y: number; plat: number; lit: boolean }> };
    const kit = (this.e as unknown as { kit: { rooms: Rm[]; flightWorld(room: Rm, plats: readonly Platform[]): FlightWorld } | null }).kit;
    if (!SKILLS.bead || !kit) return null;
    const p = this.sim.p;
    const room = kit.rooms.find((r) => r.items.some((q) => q.variant === 'bead') && p.x >= r.box.x0 - 40 && p.x <= r.box.x1 + 40 && p.y >= r.box.y0 - 40 && p.y <= r.box.y1 + 40);
    if (!room) return null;
    const bead = room.items.find((q) => q.variant === 'bead')!;
    const holding = bead.mode === 'held';
    const on: number = (this.e as unknown as { standingOnId: number }).standingOnId;
    const plats = this.sim.platforms as Platform[];
    // (the dark ledges still ahead of him, nearest first: over his ground, either side (a shaft climbs left and right, ENG-38B), or level
    //  with it and ahead)
    const gy = plats.find((q) => q.id === on)?.y ?? p.y;
    // (never over his double jump's reach (DOUBLE_RISE): a ledge two steps up a shaft is a throw he could not follow)
    const upOrAhead = (q: Platform) => (q.y < gy - 4 && q.y >= gy - DOUBLE_RISE) || (q.y <= gy + 4 && q.y >= gy - 4 && (q.x + q.width / 2 - p.x) * fdir > 0);
    //  (the lowest first, the next step up a stair or a shaft, then the nearest across: a ledge two steps up is out of his hop)
    const dark = room.ledges.filter((l) => !l.lit && upOrAhead(l.plat))
      .sort((a, b) => b.plat.y - a.plat.y || Math.abs(a.plat.x + a.plat.width / 2 - p.x) - Math.abs(b.plat.x + b.plat.width / 2 - p.x));
    // (a cradle not yet latched on his own ground ahead (ENG-38B): the bead goes into it first, its gate lifts, the bead rolls home)
    const cradle = (room.cradles ?? []).find((c) => !c.lit && c.plat === on && (c.x - p.x) * fdir > -30);
    // (a cradle not yet latched ACROSS a gap ahead (3-8 beat 6: on the far lip of a pit, ENG-38B): thrown in from his ground before he
    //  crosses, when a throw from it drops through the mouth; its gate lifts and the bead rolls home to him)
    const across = cradle ? undefined : (room.cradles ?? []).find((c) => !c.lit && c.plat !== on && (c.x - p.x) * fdir > 0 && Math.abs(c.x - p.x) < 700 && Math.abs(c.y - gy) < 60);
    // (his follow hop, in the air: the jump held its frames, steered its way, until he stands)
    if (this.beadHop) {
      if (p.grounded && this.t - this.beadHop.t > 0.1) this.beadHop = null;
      else {
        const hp = this.beadHop, age = this.t - hp.t;
        const pad: Pad = age >= (hp.steer ?? Infinity) ? {} : hp.dir > 0 ? { right: true } : { left: true };
        // (a double's second press on its frame, then held its own hold)
        if (hp.d2 !== undefined && !hp.pressed2 && age >= hp.d2 - 1e-6) { hp.pressed2 = true; return { ...pad, press: true, jump: true }; }
        if (hp.d2 !== undefined && hp.pressed2) return age < hp.d2 + (hp.hold2 ?? 0) ? { ...pad, jump: true } : pad;
        return age < hp.hold ? { ...pad, jump: true } : pad;
      }
    }
    // in the air, or it is on its way (flying, rolling home, dripping fresh): he stands, his hands as they are
    if (!p.grounded) return holding ? {} : null;
    if (bead.mode === 'fly' || bead.mode === 'roll' || bead.mode === 'wait') {
      if (bead.mode === 'roll' && this.beadOut === 'thrown') this.beadOut = 'missed';
      return holding || this.beadOut !== 'none' || dark.length ? {} : null;
    }
    if (this.beadOut === 'thrown' && bead.mode === 'rest') this.beadOut = 'none';
    const toward = (x: number): Pad => (x > p.x ? { right: true } : { left: true });
    const face = (d: -1 | 1): Pad | null => (Math.abs(p.vx) > 20 ? {} : (p.facing >= 0 ? 1 : -1) !== d ? (d > 0 ? { right: true } : { left: true }) : null);
    if (!holding) {
      // (it lies on other ground ahead of him, sent there by him (a ledge its own light shows, or the far floor past one): he follows it
      //  there, a hop flown as the engine flies it; the route was planned before those ledges were lit, and does not know them)
      if (bead.mode !== 'rest' || bead.plat === on) this.beadRunAt = null;
      const lies = bead.mode === 'rest' ? plats.find((q) => q.id === bead.plat) : undefined;
      if (bead.mode === 'rest' && bead.plat !== on && lies && (upOrAhead(lies) || (bead.x - p.x) * fdir > -40) && this.beads.toss + this.beads.throw > 0) {
        const to = plats.find((q) => q.id === bead.plat);
        const here = plats.find((q) => q.id === on);
        if (to && here) return this.beadFollow(here, to);
      }
      // (fetched when a ledge ahead is still dark, or when he and it are on a light-only ledge: from there it goes on with him)
      if (!(dark.length || cradle || across || room.ledges.some((l) => l.plat.id === on)) || bead.mode !== 'rest' || bead.plat !== on) return null;
      // (it lies on his own ground and a ledge ahead is still dark: he fetches it, beside it, facing it)
      // (walking up to it he lets go BEAD_BRAKE px out and slides in; inside the tap's reach (KIT.reach, x1.25 on Normal) he stands,
      //  turns to it and taps: no overstepping it off a narrow ledge's end)
      const d = bead.x - p.x;
      if (Math.abs(d) > 40 + BEAD_BRAKE) return toward(bead.x);
      if (Math.abs(p.vx) > 5) return {};
      if (Math.abs(d) > 40) return this.t - this.beadNudge > 0.2 ? ((this.beadNudge = this.t), toward(bead.x)) : {};
      // (just behind him is in the tap's reach too, KIT.behind 18 px: no turn, which on a ledge's edge steps him off it)
      const f = Math.abs(d) <= 16 ? null : face(d >= 0 ? 1 : -1);
      if (f) return f;
      this.steady = true;
      if (this.beadOut === 'missed') this.beads.refetch++;
      else this.beads.fetch++;
      this.beadTapT = this.t;
      this.beadOut = 'none';
      this.beadSpot = null;
      return { punch: true };
    }
    const here = plats.find((q) => q.id === on);
    const setDown = (): Pad => {
      const f = face(fdir);
      if (f) return f;
      this.beads.set++;
      this.beadSpot = null;
      return { punch: true };
    };
    if (!here) return setDown();
    // (a cradle ahead on his ground: up to it, facing it, and a tap puts the bead in (the game snaps a set-down to it, as to a plate))
    if (cradle) {
      const at = cradle.x - fdir * 40;
      if (Math.abs(at - p.x) > 10 + BEAD_BRAKE) return toward(at);
      if (Math.abs(p.vx) > 5) return {};
      if (Math.abs(at - p.x) > 10) return this.t - this.beadNudge > 0.2 ? ((this.beadNudge = this.t), toward(at)) : {};
      const f = face(fdir);
      if (f) return f;
      // (a fresh tap: his thumb up a moment after the tap that picked it up, or the game reads one long press)
      if (this.t - this.beadTapT < 0.25) return {};
      this.beadTapT = this.t;
      this.beads.cradle++;
      this.beadSpot = null;
      this.steady = true;
      return { punch: true };
    }
    // (the cradle across the gap: the nearest spot on his ground whose throw (the game's flight) drops through its mouth, within
    //  CRADLE_IN of its middle; walked to, faced, thrown. None from this ground: on with the rest of the plan)
    if (across) {
      if (!this.cradleSpot || this.cradleSpot.on !== on) this.cradleSpot = { on, ...this.cradleThrow(kit, room, here, across, fdir, plats) };
      const cs = this.cradleSpot;
      if (cs.x !== undefined && cs.kind) {
        if (Math.abs(cs.x - p.x) > 10 + BEAD_BRAKE) return toward(cs.x);
        if (Math.abs(p.vx) > 5) return {};
        const f = face(fdir);
        if (f) return f;
        if (!this.dropsIn(kit, room, here, across, cs.kind, p.x, fdir, plats)) return Math.abs(cs.x - p.x) > 1 && this.t - this.beadNudge > 0.2 ? ((this.beadNudge = this.t), toward(cs.x)) : {};
        this.cradleSpot = null;
        this.steady = true;
        this.beadOut = 'thrown';
        this.beads.cradle++;
        if (cs.kind === 'up') { this.beads.toss++; return { press: true, jump: true }; }
        this.beads.throw++;
        return { kick: fdir };
      }
    }
    // (nothing dark ahead: set down, his hands free for the jumps on; but on a light-only ledge, which the route was planned without, he
    //  sends it on to the next ground ahead and follows it there, as over the pit's middle ledge)
    const onLedge = room.ledges.some((l) => l.plat.id === on);
    if (!dark.length && !onLedge) return setDown();
    const target = dark.length ? dark[0].plat : here;
    // the spot: the nearest on his ground from which the game's own flight lands it on the dark ledge ahead, else on other ground ahead
    if (!this.beadSpot || this.beadSpot.on !== on || (this.beadSpot.target !== target.id && !dark.some((l) => l.plat.id === this.beadSpot!.target))) {
      this.beadSpot = this.beadSpotFor(kit, room, here, target, fdir, plats);
      // (the nearest dark ledge out of every throw's reach (a shaft's high ledge seen from its foot, ENG-38B): the next one that a
      //  throw reaches, nearest first; never 'other ground' while a dark ledge is in reach)
      if (!this.beadSpot || this.beadSpot.land !== undefined) {
        for (const l of dark.slice(1, 8)) {
          const sp = this.beadSpotFor(kit, room, here, l.plat, fdir, plats);
          if (sp && sp.land === undefined) { this.beadSpot = sp; break; }
        }
      }
    }
    const sp = this.beadSpot;
    if (!sp) return setDown();
    if (Math.abs(sp.x - p.x) > 14) return toward(sp.x);
    // (facing the way the throw goes: on up the way, or back across a shaft to its next ledge)
    const f = face(sp.f);
    if (f) return f;
    if (Math.abs(p.vx) > 5) return {};
    // (stood still near the spot: the flight from where he truly stands, the same game flight; short of it, a nudge toward the spot)
    const lands = this.beadLands(kit, room, here, sp, sp.f, plats);
    if (!lands) return Math.abs(sp.x - p.x) > 1 ? toward(sp.x) : setDown();
    this.beadOut = 'thrown';
    this.beadSpot = null;
    this.steady = true;
    this.beadThrows.push({ x: Math.round(p.x * 10) / 10, y: p.y, kind: sp.kind, facing: sp.f });
    if (sp.kind === 'up') {
      this.beads.toss++;
      return { press: true, jump: true };
    }
    this.beads.throw++;
    return { kick: sp.f };
  }

  /** a hop from his ground `here` onto `to` (where the bead lies): flown as the engine flies it (hopLandsOn: his speed as he leaves, the
   *  jump held 0.2-0.4 s), landing 16 px in. Standing, from the nearest take-off on `here` outside `to`'s span on his side; with no such
   *  take-off, a run at it: back BEAD_RUNUP px from the lip, then running on, pressing on the first frame his speed then carries him on */
  private beadFollow(here: Platform, to: Platform): Pad {
    const p = this.sim.p;
    const dir: -1 | 1 = to.x + to.width / 2 > p.x ? 1 : -1;
    const side: Pad = dir > 0 ? { right: true } : { left: true };
    // (a single hop first; else a double (ENG-38B): the second press at the top of the first, held)
    const DBL = [0.45, 9].flatMap((sf) => ([[0.2, 0.3], [0.2, 0.36], [0.27, 0.36], [0.27, 0.43], [0.33, 0.43]] as const).map(([h1, d2]) => [h1, d2, sf] as const));
    const v2 = this.v2();
    const lands = (x: number, vx: number): number | undefined => {
      const one = [0.2, 0.3, 0.4].find((hold) => hopLandsOn(to, () => to.x, x, here.y, dir, hold, this.t, vx, 16));
      // (a double when no single lands: up a shaft, or across a gap from a narrow ledge that has no room for a run-up)
      if (one !== undefined) return one;
      // (a double comes down fast and slides: well inside, never on the lip)
      const k = DBL.findIndex(([hold, d2, sf]) => hopDblLandsOn(to, x, here.y, dir, hold, d2, 0.3, vx, v2, Math.min(34, to.width / 2 - 8), sf));
      return k < 0 ? undefined : 10 + k;
    };
    const press = (hold: number): Pad => {
      this.beadHop = hold >= 10 ? { dir, hold: DBL[hold - 10][0], d2: DBL[hold - 10][1], hold2: 0.3, steer: DBL[hold - 10][2], t: this.t } : { dir, hold, t: this.t };
      this.beadRunAt = null;
      this.steady = true;
      return { press: true, jump: true, ...side };
    };
    const xs: number[] = [];
    for (let x = here.x + 14; x <= here.x + here.width - 14; x += 6) if (dir > 0 ? x <= to.x - 8 : x >= to.x + to.width + 8) xs.push(x);
    if (!this.beadRunAt) {
      xs.sort((a, b) => Math.abs(a - p.x) - Math.abs(b - p.x));
      for (const x of xs) {
        const hold = lands(x, 0);
        if (hold === undefined) continue;
        // (walking up to it he lets go BEAD_BRAKE px out and slides in, then steps in a frame at a time: never over a narrow ledge's lip)
        if (Math.abs(x - p.x) > 8 + BEAD_BRAKE) return x > p.x ? { right: true } : { left: true };
        if (Math.abs(p.vx) > 5) return {};
        if (Math.abs(x - p.x) > 8 && lands(p.x, 0) === undefined) return this.t - this.beadNudge > 0.2 ? ((this.beadNudge = this.t), x > p.x ? { right: true } : { left: true }) : {};
        const now = lands(p.x, 0);
        return now === undefined ? (x > p.x ? { right: true } : { left: true }) : press(now);
      }
      // (no standing hop reaches it: a run at it, from BEAD_RUNUP px back from his ground's lip toward it)
      const lip = dir > 0 ? here.x + here.width : here.x;
      // (never further back than his own ground's far end: a narrow ledge's whole width is the run)
      this.beadRunAt = { back: dir > 0 ? Math.max(here.x + 14, lip - BEAD_RUNUP) : Math.min(here.x + here.width - 14, lip + BEAD_RUNUP), phase: 'back' };
    }
    const run = this.beadRunAt;
    if (run.phase === 'back') {
      // (going back he lets go BEAD_BRAKE px short of the spot: his slide stops him there, never off a narrow ledge's far end)
      if ((p.x - run.back) * dir > BEAD_BRAKE) return dir > 0 ? { left: true } : { right: true };
      if (Math.abs(p.vx) > 5) return {};
      run.phase = 'run';
    }
    const hold = p.vx * dir > 0 ? lands(p.x, p.vx) : undefined;
    if (hold !== undefined) return press(hold);
    // (past the lip with nothing found: back for another run)
    const lip = dir > 0 ? here.x + here.width : here.x;
    if ((p.x - lip) * dir > -6) run.phase = 'back';
    return side;
  }

  /** does a throw of `kind` from x on his ground drop through cradle `c`'s mouth (within CRADLE_IN of its middle; the game's flight) */
  private dropsIn(kit: { flightWorld(room: never, plats: readonly Platform[]): FlightWorld }, room: { ground: Set<number>; ledges: Array<{ plat: Platform }> }, here: Platform, c: { x: number; y: number }, kind: ThrowKind, x: number, fdir: -1 | 1, plats: readonly Platform[]): boolean {
    const world = kit.flightWorld(room as never, beadSolid(plats, room, -1));
    const b = throwStart(kind, x, here.y, fdir), my = c.y - CRADLE.mouthY;
    for (let i = 0; i < 400; i++) {
      const py = b.y;
      const end = flyStep(b, world, undefined, 12);
      if (b.vy > 0 && py <= my && b.y >= my) return Math.abs(b.x - c.x) <= CRADLE_IN;
      if (end.kind !== 'flying') return false;
    }
    return false;
  }

  /** the nearest spot on his ground to throw the bead into cradle `c` from (dropsIn), and the throw */
  private cradleThrow(kit: { flightWorld(room: never, plats: readonly Platform[]): FlightWorld }, room: { ground: Set<number>; ledges: Array<{ plat: Platform }> }, here: Platform, c: { x: number; y: number }, fdir: -1 | 1, plats: readonly Platform[]): { x?: number; kind?: ThrowKind } {
    const xs: number[] = [];
    for (let x = here.x + 8; x <= here.x + here.width - 8; x += 2) xs.push(x);
    xs.sort((a, b) => Math.abs(a - this.sim.p.x) - Math.abs(b - this.sim.p.x));
    for (const x of xs) for (const kind of ['fwd', 'up'] as const) if (this.dropsIn(kit, room, here, c, kind, x, fdir, plats)) return { x, kind };
    return {};
  }

  /** from where he stands now, does the planned throw land where the spot was chosen for (the target, or other ground ahead) */
  private beadLands(kit: { flightWorld(room: never, plats: readonly Platform[]): FlightWorld }, room: { ground: Set<number>; ledges: Array<{ plat: Platform }> }, here: Platform, sp: { target: number; kind: ThrowKind; land?: number }, fdir: -1 | 1, plats: readonly Platform[]): boolean {
    const world = kit.flightWorld(room as never, beadSolid(plats, room, sp.target));
    const { end } = flyAll(throwStart(sp.kind, this.sim.p.x, here.y, fdir), world, 12);
    return end.kind === 'ground' && end.plat === (sp.land ?? sp.target);
  }

  /** where on his ground (`here`) to send the bead from, facing the way on: onto `target` (forced lit, as its own light will make it),
   *  else onto other ground of the room ahead of `here` (the nearest such landing); nearest to him first. The game's own flight */
  private beadSpotFor(kit: { flightWorld(room: never, plats: readonly Platform[]): FlightWorld }, room: { ri: number; ground: Set<number>; ledges: Array<{ plat: Platform }> }, here: Platform, target: Platform, fdir: -1 | 1, plats: readonly Platform[]): { on: number; target: number; x: number; kind: ThrowKind; land?: number; f: -1 | 1 } | null {
    // (a ledge back across a shaft (ENG-38B) is thrown at facing back; the way on otherwise)
    const back: -1 | 1 = fdir > 0 ? -1 : 1;
    const tdir: -1 | 1 = target !== here && target.y < here.y - 4 && (target.x + target.width / 2 - this.sim.p.x) * fdir < 0 ? back : fdir;
    const sp = this.beadSpotFacing(kit, room, here, target, tdir, plats);
    return sp ? { ...sp, f: tdir } : null;
  }

  private beadSpotFacing(kit: { flightWorld(room: never, plats: readonly Platform[]): FlightWorld }, room: { ri: number; ground: Set<number>; ledges: Array<{ plat: Platform }> }, here: Platform, target: Platform, fdir: -1 | 1, plats: readonly Platform[]): { on: number; target: number; x: number; kind: ThrowKind; land?: number } | null {
    const p = this.sim.p;
    const world = kit.flightWorld(room as never, beadSolid(plats, room, target.id));
    const xs: number[] = [];
    for (let x = here.x + 8; x <= here.x + here.width - 8; x += 4) xs.push(x);
    xs.sort((a, b) => Math.abs(a - p.x) - Math.abs(b - p.x));
    let other: { x: number; kind: ThrowKind; ahead: number; land: number; inner: boolean } | null = null;
    // (a landing BEAD_IN px or more inside the target is taken first; an edge landing only when none is)
    let edge: { x: number; kind: ThrowKind } | null = null;
    for (const x of xs) for (const kind of ['up', 'fwd'] as const) {
      const { end } = flyAll(throwStart(kind, x, here.y, fdir), world, 12);
      if (end.kind !== 'ground') continue;
      // (sent on from a ledge to other ground (the target is his own ground): back down on his own ledge is no throw, ENG-38B)
      if (end.plat === target.id && target.id !== here.id) {
        if (end.x >= target.x + BEAD_IN && end.x <= target.x + target.width - BEAD_IN) return { on: here.id, target: target.id, x, kind };
        edge ??= { x, kind };
        continue;
      }
      const ahead = (end.x - (fdir > 0 ? here.x + here.width : here.x)) * fdir;
      // (never down onto lower ground: from a shaft's ledge that is back to its foot, ENG-38B)
      const endP = plats.find((q) => q.id === end.plat), endY = endP?.y ?? Infinity;
      // (and well inside it, as a target is: a bead on a narrow ledge's lip is a follow hop that slides off it, ENG-38B)
      const inner = !!endP && end.x >= endP.x + BEAD_IN && end.x <= endP.x + endP.width - BEAD_IN;
      if (end.plat !== here.id && room.ground.has(end.plat) && endY <= here.y + 4 && ahead > 0 && (!other || (inner && !other.inner) || (inner === other.inner && ahead < other.ahead))) other = { x, kind, ahead, land: end.plat, inner };
    }
    if (edge) return { on: here.id, target: target.id, x: edge.x, kind: edge.kind };
    return other ? { on: here.id, target: target.id, x: other.x, kind: other.kind, land: other.land } : null;
  }

  /** SKILLS.deliver: the wants he has met with a thing to carry to them (their ids), and the last tap */
  readonly gaveMet = new Set<string>();
  private giveTap = -Infinity;
  private deliverPlan(): Pad | null {
    type It = { variant: string; mode: string; x: number; y: number; taken?: boolean };
    type Tr = { spec: { id: string; wants: string; keep?: true }; x: number; y: number; done: boolean };
    const kit = (this.e as unknown as { kit: { rooms: Array<{ box: { x0: number; x1: number }; items: It[]; traders: Tr[] }> } | null }).kit;
    if (!SKILLS.deliver || !kit) return null;
    const p = this.sim.p, t = this.t;
    const tap = (): Pad => {
      if (Math.abs(p.vx) > 20 || t - this.giveTap < 0.5) return {};
      this.giveTap = t;
      return { punch: true };
    };
    for (const room of kit.rooms) {
      const tr = room.traders.find((q) => q.spec.keep && !q.done);
      if (!tr || p.x < room.box.x0 - 40 || p.x > room.box.x1 + 40) continue;
      const it = room.items.find((q) => q.variant === tr.spec.wants && !q.taken);
      if (!it) continue;
      this.gaveMet.add(tr.spec.id);
      if (it.mode === 'held') {
        if (!p.grounded) return {};
        // (his hands full he cannot jump: a lane roller rolling his way near him, he waits outside its lane until it is winded; inside
        //  its lane carrying its want's thing, the want holds it)
        //  its lane carrying its want's thing, the want holds it). Her reach runs past her lane's ends (her act's box): he keeps clear of it
        //  while she curls or rolls, stepping back out of it, and goes in when she is winded or resting
        const c = this.e.cast as { members: Array<{ def: PredatorDef; s: PredatorState }> } | null;
        for (const m of c?.members ?? []) {
          if (!m.def.lane || (m.s.phase !== 'act' && m.s.phase !== 'tell') || (p.x >= m.s.minX && p.x <= m.s.maxX)) continue;
          const clear = m.def.act.reach + p.width / 2 + 24;
          if (p.x > m.s.maxX && p.x < m.s.maxX + clear) return { right: true };
          if (p.x < m.s.minX && p.x > m.s.minX - clear) return { left: true };
          if (p.x >= m.s.maxX + clear - 30 && p.x <= m.s.maxX + clear + 30) return {};
          if (p.x <= m.s.minX - clear + 30 && p.x >= m.s.minX - clear - 30) return {};
        }
        const dx = tr.x - p.x;
        if (Math.abs(dx) > KIT.tradeReach - 30) return dx > 0 ? { right: true } : { left: true };
        return tap();
      }
      if (it.mode === 'rest') {
        if (!p.grounded || Math.abs(it.y - p.y) > 40) return null;
        const dx = it.x - p.x;
        if (Math.abs(dx) > 16) return dx > 0 ? { right: true } : { left: true };
        return tap();
      }
      // (it is on its way somewhere, flying or coming back: he stands)
      return p.grounded ? {} : null;
    }
    return null;
  }

  /** SKILLS.lead: the led little ones he has met (lead.ts), and whether he is waiting for one now */
  readonly ledMet = new Set<string>();
  private leadWaiting = false;
  private leadPlan(): Pad | null {
    const leads = (this.e as unknown as { leads?: Array<{ row: LeadRow; l: Led }> }).leads;
    if (!leads?.length) return null;
    const p = this.sim.p;
    for (const q of leads) if (q.l.phase !== 'wait' || q.l.trail) this.ledMet.add(q.row.id);
    if (!SKILLS.lead || !p.grounded) return null;
    const easy = this.who.setting === 'easy';
    for (const q of leads) {
      const l = q.l;
      if (l.phase === 'home' || !this.ledMet.has(q.row.id)) continue;
      const far = Math.hypot(l.x - p.x, l.y - p.y);
      // (it turned back, or waits where a set-back left it: he goes back to it, until it hears him)
      const homeward = q.row.home >= q.row.x ? 1 : -1;
      if (l.phase === 'back' || (l.phase === 'wait' && (far > LEAD.hear - 30 || (p.x - l.x) * homeward < 0))) return l.x < p.x ? { left: true } : { right: true };
      if (l.phase === 'doze') return {};
      const leash = leashOf(q.row, easy);
      if (far > leash * LEAD_WAIT) this.leadWaiting = true;
      else if (far < leash * LEAD_GO) this.leadWaiting = false;
      if (this.leadWaiting) return {};
    }
    return null;
  }

  /** SKILLS.jumpRoll: a lane roller's ball coming at him on his ground is jumped (its act's own box and speed, read off the cast): a
   *  plain jump the way he goes, held at least ROLL_JUMP_HOLD (startJump reads ballHold, as rootTake's rootHold) */
  private ballHold: { t: number; hold: number } | null = null;
  private ballPlan(dir: -1 | 0 | 1): Pad | null {
    const c = this.e.cast as { members: Array<{ def: PredatorDef; s: PredatorState }> } | null;
    const p = this.sim.p;
    // (his hands full, a jump press would throw what he holds: never)
    const holding = !!(this.e as unknown as { kit?: { heldThing(): unknown } | null }).kit?.heldThing();
    if (!SKILLS.jumpRoll || !c || !p.grounded || p.climbing || p.hanging || this.jump || holding) return null;
    const easy = this.who.setting === 'easy';
    const half = p.width / 2;
    for (const m of c.members) {
      // (rolling, or curling for its roll: its tell has set the way it will go; the free run harms nobody)
      if (!m.def.lane || (m.s.phase !== 'act' && m.s.phase !== 'tell') || m.s.leaving || sparedPass(m.def, m.s, easy) || Math.abs(m.s.y - p.y) > 40) continue;
      const box = reachBox(m.def, m.s);
      // (the ball's near edge and his body's, along its way, and how fast they close: its speed and his own toward it; curling, the
      //  rest of its tell comes first: walked up to her as she curls, the roll began on him, adult Easy seed 2 on the lane toy)
      const gap = m.s.facing > 0 ? p.x - half - (box.x + box.w) : box.x - (p.x + half);
      const speed = m.def.act.speed * speedOf(m.def, easy);
      const closing = Math.max(1, speed - m.s.facing * p.vx);
      const wait = m.s.phase === 'tell' ? Math.max(0, tellOf(m.def, easy) - m.s.t) : 0;
      // (it has passed him when his body is wholly behind its box's back edge; standing on her as she curls is not passed, kid Easy seed 7)
      const passed = m.s.facing > 0 ? p.x + half < box.x : p.x - half > box.x + box.w;
      if (passed) continue;
      const until = wait + Math.max(0, gap) / closing;
      // (a ball from behind: he stops before he jumps, so it passes under him at its own speed; jumping on the move he drifted on with it
      //  and it caught him coming down, child Normal seeds 2, 3 on the lane toy)
      const behind = dir !== -m.s.facing;
      if (behind && Math.abs(p.vx) > 20 && until <= ROLL_STOP_AT) return {};
      if (until > ROLL_JUMP_AT) continue;
      this.ballHold = { t: this.t, hold: ROLL_JUMP_HOLD };
      // (head-on he jumps the way he goes; a ball from behind, straight up)
      return this.startJump(behind ? 0 : dir, 'single', false);
    }
    return null;
  }

  private freezePlan(): Pad | null {
    const c = this.e.cast as { members: Array<{ def: PredatorDef; s: { phase: string; x: number; y: number; leaving?: boolean } }> } | null;
    if (!c || this.who.noFreeze || !this.learned.has('freeze')) {
      this.rearSeen = null;
      return null;
    }
    const p = this.sim.p, t = this.t;
    // (the kit reads him as castPlay's CastHero does: x his middle, y his feet)
    const mid = p.x, feet = p.y;
    const rearing = (m: (typeof c.members)[number]) => m.def.habit !== 'sweep' && !m.s.leaving && (m.s.phase === 'tell' || m.s.phase === 'act') &&
      Math.abs(m.s.x - mid) <= engageOf(m.def, this.who.setting === 'easy') + 20 && Math.abs(m.s.y - feet) <= 60;
    if (this.rearSeen && !c.members.some((m) => m === this.rearSeen!.m && rearing(m))) this.rearSeen = null;
    if (!this.rearSeen) {
      const m = c.members.find((q) => q.s.phase === 'tell' && rearing(q));
      if (!m) return null;
      this.rearSeen = { m, at: t + this.who.stopReact + Math.max(0, gauss(this.r, this.who.thumb)) };
    }
    return t >= this.rearSeen.at ? {} : null;
  }

  /**
   * A drop trap (dropTrap.ts) on his way, once told of traps: its handle ahead on the ground he stands on and its load over an animal of
   * the cast not yet cleared (the trap is the safe way: the handle stands outside the animal's strike). He walks to the handle, a
   * moment's hesitation, punches it, and stands until the load is down. A trap over nothing he passes; an animal with no trap over it
   * is the walk's own business (a punch or a hop, intend). Nothing here names a stage, a kind or an x: all of it is the stage's data.
   */
  /**
   * RING TO CALL (ENG-LURE, R-165.502; 3-3.md beat 8; SKILLS.ringToCall): a chime stone (cast.sounds) on his ground, ahead within 260 px
   * (or a step behind his middle), with an animal of the cast not yet cleared past it whose fear is a lure post laid on its side of the
   * stone (the spore patch): he walks into the stone's reach, stands, and rings it with a punch when he sees the patch's cloud come in
   * (it puffs: what a person watches for), then stands until the animal it called is cleared (chased off) or back on its round at rest,
   * and goes on. Any stage by its data (cast.sounds, cast.lures, the stage's zones); a humming stone is never his goal.
   */
  /**
   * BE THE BAIT (ENG-LURE-e, R-165.502; 3-3.md beat 6 and its bait row; SKILLS.baitAndClimb): on a high ground whose edge ahead drops
   * onto a ground where an animal of the cast (not cleared, at rest on its round) fears a lure post laid between his landing and it,
   * with a vine (a root) beside where he will land and no stone to ring: he stands back from the edge until the animal is in hearing of
   * his landing (landingNoise for that fall) and the post's patch begins to glow (its zone's warn), then walks off LOUD, goes to the root
   * and up it over the animal's sight, and holds still until it is cleared or back at rest, then goes on. Any stage by its data.
   */
  private baitPlan(fdir: -1 | 1): Pad | null {
    if (!SKILLS.baitAndClimb) return null;
    type M = { cleared: boolean; def: PredatorDef; s: PredatorState & { drawn?: boolean; minX?: number; maxX?: number } };
    const c = this.e.cast as unknown as { lures?: readonly LurePost[]; members: M[] } | null;
    if (!c || !c.lures?.length) return null;
    // (his feet: p.y is where he stands, read off the toy: on a bank at y 443 he stands at p.y 443)
    const p = this.sim.p, t = this.t, mid = p.x + p.width / 2, feet = p.y;
    const now = (this.e as unknown as { gameTime: number }).gameTime;
    const zones = (this.sim.stage as { zones?: [] }).zones ?? [];
    if (this.bait) {
      const b = this.bait, m = c.members[b.m];
      // (he waits on what he watches: the animal taking the bait, which can only begin once he has landed loud. Timed from his decision,
      // a slow walk to the edge (the child, 140 px back: 1.5 s still on the ledge, the bait toy) ended the wait before he dropped, the
      // animal at rest because nothing had called it yet. lureBots :186, ENG-LINE31-p)
      if (b.landed < 0 && p.grounded && !p.climbing && Math.abs(feet - b.groundY) < 12) b.landed = t;
      const done = !m || m.cleared || (b.landed >= 0 && t > b.landed + 1.5 && m.s.phase === 'rest') || t > b.from + 10;
      if (done) {
        this.bait = null;
        return null;
      }
      // (to the root, then up it until his feet are well over its sight (the ground he landed on less its tallest look), then still)
      if (!p.climbing) {
        if (p.grounded && Math.abs(b.root.x - mid) > 6) return b.root.x > mid ? { right: true } : { left: true };
        return p.grounded ? { up: true } : {};
      }
      return feet > b.groundY - 110 && p.y > b.root.topY + 10 ? { up: true } : {};
    }
    if (!p.grounded || p.climbing) return null;
    // (the edge ahead: his ground ends within 140 px and the fall off it is a loud one onto a ground below)
    const here = this.floorAt(p.x, p.y, 6);
    if (!here) return null;
    const edge = fdir > 0 ? here.x + here.width : here.x;
    const toEdge = (edge - mid) * fdir;
    if (toEdge < 0 || toEdge > 140) return null;
    const landX = edge + fdir * 60;
    const below = this.sim.stage.platforms.filter((q) => q.x <= landX && q.x + q.width >= landX && q.y > feet + 200).sort((a, b) => a.y - b.y)[0];
    if (!below) return null;
    const n = landingNoise(landX, below.y, 0, below.y - feet);
    if (!n) return null;
    // (a root beside his landing, never in his fall line: 30-160 px from where he lands, standing on that ground)
    const root = (this.sim.stage.vines ?? []).find((v) => Math.abs(v.bottomY - below.y) < 12 && Math.abs(v.x - landX) >= 30 && Math.abs(v.x - landX) <= 160 && below.y - v.topY >= 120);
    if (!root) return null;
    const mi = c.members.findIndex((m) => !m.cleared && m.s.phase !== 'gone' && Math.abs(m.s.y - below.y) < 40
      && c.lures!.some((l) => (m.def.fears ?? []).includes(l.fear as never) && Math.abs(l.y - below.y) < 40 && (l.x - landX) * (m.s.x - landX) > 0 && Math.abs(l.x - landX) < Math.abs(m.s.x - landX) + 60));
    if (mi < 0) return null;
    const m = c.members[mi];
    const post = c.lures.find((l) => (m.def.fears ?? []).includes(l.fear as never) && Math.abs(l.y - below.y) < 40)!;
    // (back from the edge a step while he waits: he goes when it is at rest in hearing of his landing and the patch begins to glow)
    const z = zoneEffect(zones, 'spore', post.x, post.y - 10, now).zone ?? (zones as Array<{ kind: string; x0: number; x1: number }>).find((q) => q.kind === 'spore' && q.x0 <= post.x && post.x <= q.x1) ?? null;
    // (read for the moment he will land: the walk off the edge and a 400 px fall, ~0.85 s: the patch glowing and its cloud about to come
    //  in or in with a second left, and the animal at rest within his landing's reach less the ground it covers meanwhile)
    const lead = 0.6 + Math.max(0, toEdge) / 150;
    const at = z ? zoneState(z as never, now + lead) : null;
    const zz = z as unknown as { active: number } | null;
    const glow = !!at && !!zz && ((at.phase === 'warn' && at.untilActive <= 0.5) || (at.phase === 'active' && (1 - at.u) * zz.active >= 1.0));
    const hears = m.s.phase === 'rest' && Math.abs(m.s.x - landX) <= n.r - 60;
    const go = glow && hears;
    if (go) {
      this.bait = { from: t, root, m: mi, groundY: below.y, landed: -1 };
      return fdir > 0 ? { right: true } : { left: true };
    }
    // (he waits AT the edge, never back from it: decided 140 px back, a slow walk (the child's thumb lifts: 1.36 s and 1.0 s stands on
    //  that walk, ENG-LINE31-q probe/bait186) landed him 3.8 s after the glow he chose, with 0.8 s of it left, and the patch shut before
    //  the animal reached it (lureBots :186). So while the patch is dark he walks to within BAIT_EDGE of the edge and stands; the go then
    //  leaves only a step and the fall, which the read above times)
    if (toEdge > BAIT_EDGE) return fdir > 0 ? { right: true } : { left: true };
    if (toEdge < BAIT_EDGE_MIN) return fdir > 0 ? { left: true } : { right: true };
    return {};
  }

  /**
   * (SKILLS.ringToCall) standing on a ground a step under a chime stone's (24 to RING_STEP px), the stone ahead within 260 px and an
   * animal it would call (its round reaching the far side), not drawn, wherever it is now: true while it would see him at the stone
   * (ringSeen), or would see him move where he stands (93.0 on that roll: it turned at its round's end 48 px from him). One who can stand
   * (holdQ) holds still there until it walks on; then his walk takes him up the step and ringPlan has him ring.
   */
  private ringStepHold(fdir: -1 | 1): boolean {
    if (!SKILLS.ringToCall || !this.who.holdQ) return false;
    type M = { cleared: boolean; def: PredatorDef; s: PredatorState & { drawn?: boolean; minX?: number; maxX?: number } };
    const c = this.e.cast as unknown as { sounds?: readonly SoundPost[]; lures?: readonly LurePost[]; members: M[]; hums(i: number): boolean } | null;
    const p = this.sim.p;
    if (!c || !c.sounds?.length || !c.lures?.length || !p.grounded || p.climbing) return false;
    const mid = p.x + p.width / 2;
    return c.sounds.some((s, i) => {
      const up = p.y - s.y, ahead = (s.x - mid) * fdir;
      if (up <= 24 || up > RING_STEP || ahead < 0 || ahead > 260 || c.hums(i)) return false;
      return c.members.some((m) => !m.cleared && !m.s.drawn && m.s.phase !== 'gone' && ((fdir > 0 ? m.s.maxX : m.s.minX) ?? m.s.x) * fdir > s.x * fdir
        && (m.s.maxX ?? m.s.x) >= s.x - NOISE.bellHear && (m.s.minX ?? m.s.x) <= s.x + NOISE.bellHear
        && c.lures!.some((l) => (m.def.fears ?? []).includes(l.fear as never) && (l.x - s.x) * fdir > 0 && Math.abs(l.y - s.y) <= 40)
        && (ringSeen(m.def, m.s, s.x) || ringSeen(m.def, m.s, mid)));
    });
  }

  private ringPlan(fdir: -1 | 1): Pad | null {
    if (!SKILLS.ringToCall) return null;
    type M = { cleared: boolean; def: PredatorDef; s: PredatorState & { drawn?: boolean } };
    const c = this.e.cast as unknown as { sounds?: readonly SoundPost[]; lures?: readonly LurePost[]; members: M[]; hums(i: number): boolean } | null;
    if (!c || !c.sounds?.length || !c.lures?.length) return null;
    const p = this.sim.p, t = this.t, mid = p.x + p.width / 2;
    const now = (this.e as unknown as { gameTime: number }).gameTime;
    if (this.callWait) {
      const w = this.callWait, m = c.members[w.m];
      const home = !!m && t > w.from + 1.5 && m.s.phase === 'rest' && !m.s.drawn;
      // (a thumb that never lets go (no holdQ, thumbify R-165.59) cannot stand: he backs off the way he came until the call ends)
      if (t < w.until && m && !m.cleared && !home) return this.who.holdQ ? {} : w.back;
      this.callWait = null;
      this.ringGoal = null;
      return null;
    }
    if (!p.grounded || p.climbing) return null;
    // (the animal a stone would call off: not cleared, its round reaching the stone's far side from him within the bell's reach, and
    //  fearing a lure post on that far side, the stone and the post on its ground. Wherever on its round it is now: on his side of the
    //  stone he holds back until it walks on past it, as a player waits for it to turn away)
    type S = { minX?: number; maxX?: number };
    //  The far side is the one he came from: kept with the goal, so a thumb that carries him past the stone keeps it)
    const callee = (s: SoundPost, side: number = Math.sign(s.x - mid) || 1) => c.members.findIndex((m) => !m.cleared
      && ((m.s as S).maxX ?? m.s.x) >= s.x - NOISE.bellHear && ((m.s as S).minX ?? m.s.x) <= s.x + NOISE.bellHear
      && (side > 0 ? ((m.s as S).maxX ?? m.s.x) > s.x : ((m.s as S).minX ?? m.s.x) < s.x)
      && c.lures!.some((l) => (m.def.fears ?? []).includes(l.fear as never) && (l.x - s.x) * side > 0 && Math.abs(l.y - s.y) <= 40));
    // (the stone's ground: his own, or a step up ahead that his walk takes him up (a dip before it: middle Easy stood 60 px under it))
    const level = (sy: number) => sy - p.y <= 24 && p.y - sy <= RING_STEP;
    let si = this.ringGoal ? c.sounds.indexOf(this.ringGoal) : -1;
    if (si < 0 || !level(c.sounds[si].y) || Math.abs(c.sounds[si].x - mid) > 420 || c.hums(si) || callee(c.sounds[si], this.ringSide) < 0) {
      this.ringGoal = null;
      this.cloudInAt = -1;
      this.ringOvershot = this.ringRunUp = false;
      si = c.sounds.findIndex((s, i) => {
        if (!level(s.y) || c.hums(i)) return false;
        // (or one he just passed, up to 200 px behind: a hop carries a first-timer over the stone (child Easy: airborne 13342-13789
        //  over a stone at 13695); its animal still un-called, he turns back for it, its far side the way he was going)
        const ahead = (s.x - mid) * fdir;
        return ahead >= -200 && ahead <= 260 && callee(s, ahead >= -40 ? Math.sign(s.x - mid) || 1 : fdir) >= 0;
      });
      if (si < 0) return null;
      this.ringGoal = c.sounds[si];
      this.ringSide = (c.sounds[si].x - mid) * fdir >= -40 ? (c.sounds[si].x >= mid ? 1 : -1) : fdir;
    }
    const s = c.sounds[si], toward = this.ringSide, mi = callee(s, toward), m = c.members[mi];
    // (it is on his side of the stone: he stops, and backs off when it comes within 160 px of him, until it is past the stone)
    if ((m.s.x - s.x) * toward < 0) {
      if (Math.abs(m.s.x - mid) < 160) return toward > 0 ? { left: true } : { right: true };
      return {};
    }
    // (into the stone's reach on his own side of it, facing the animal's way: a blow's box reaches it from 50 px short to 10 px over)
    const short = (s.x - mid) * toward;
    // (on his way to the stone, one who can stand holds still while the animal it would call would see him at the stone (its own sight:
    //  ahead if it faces the stone, behind if not, plus a step's margin): it loses a still sloth (3-2's lesson), and waits for it to walk
    //  on, as 3-3.md beat 3's player waits in the fern. Else it sees him come, hunts, and a cloud that happens to be out sends it off with
    //  no ring: middle Easy's clear by luck (box 5, t 88.80). Once it is drawn it notices nobody)
    if (this.who.holdQ && short > 50 && !m.s.drawn && ringSeen(m.def, m.s, s.x)) return {};
    if (p.y - s.y > 24) return null;
    const post = c.lures.find((l) => (m.def.fears ?? []).includes(l.fear as never) && (l.x - s.x) * toward > 0)!;
    const inNow = zoneEffect((this.sim.stage as { zones?: [] }).zones ?? [], 'spore', post.x, post.y - 10, now).strength >= DROWSY_MIN;
    const hears = Math.abs(m.s.x - s.x) <= NOISE.bellHear;
    // (a thumb that never lets go cannot stand at the stone: he rings it on the move while the cloud is in and it hears, the tap timed by
    //  his own hesitation, and otherwise backs off a run-up and comes again, as castPlan's trap; then backs off until the call ends. He
    //  tries to stand first: only once his thumb has carried him past the stone does he switch (the adult stands; the kid never does))
    if (!this.who.holdQ && this.ringOvershot) {
      const away: Pad = toward > 0 ? { left: true } : { right: true }, go: Pad = toward > 0 ? { right: true } : { left: true };
      if (this.ringRunUp) {
        if (short < 170) return away;
        this.ringRunUp = false;
      }
      if (short < -4 || (short < 120 && !(inNow && hears))) {
        this.ringRunUp = true;
        return away;
      }
      const coming = p.vx * toward;
      if (inNow && hears && coming > 100 && short <= 40 + coming * this.who.hesitate) {
        this.punchAt = t + this.who.hesitate;
        this.swapGap = between(this.r, this.who.swap);
        this.callWait = { m: mi, from: t, until: t + 12, back: away };
      }
      return go;
    }
    if (short > 50 || short < -10) {
      if (short < -10 && !this.who.holdQ) this.ringOvershot = true;
      const go = (short > 0) === (toward > 0) ? { right: true } : { left: true };
      return Math.abs(short) > 150 || Math.abs(p.vx) < 20 ? go : {};
    }
    if (Math.abs(p.vx) > 20) return {};
    if ((p.facing >= 0 ? 1 : -1) !== toward) return toward > 0 ? { right: true } : { left: true };
    // (the patch's cloud: he rings as he sees it come in, after his own reaction; never on a cloud already half gone. And it must hear
    //  the ring: at the far end of its round it can be past the bell's reach (14468 vs a stone at 13749: 719 px))
    if (!inNow || !hears) { this.cloudInAt = -1; return {}; }
    if (this.cloudInAt < 0) this.cloudInAt = t;
    if (t - this.cloudInAt > 0.9) return {};
    if (t - this.cloudInAt < this.who.hesitate) return {};
    this.punchAt = t + 0.01;
    this.swapGap = between(this.r, this.who.swap);
    this.callWait = { m: mi, from: t, until: t + 12, back: {} };
    return {};
  }

  private castPlan(fdir: -1 | 1): Pad | null {
    const c = this.e.cast as { traps: Array<{ post: TrapPost; phase: string }>; members: Array<{ cleared: boolean; s: { x: number; y: number } }> } | null;
    if (!c) return null;
    const p = this.sim.p, t = this.t;
    if (this.trapWait) {
      const tr = c.traps.find((q) => q.post === this.trapWait!.post);
      if (t < this.trapWait.until && tr && tr.phase !== 'down') return {};
      this.trapWait = null;
    }
    if (!this.learned.has('trap') || !p.grounded || p.climbing) {
      this.trapGoal = null;
      return null;
    }
    const mid = p.x + p.width / 2;
    // (armed: an animal of the cast not yet cleared under its load, on the far side of the handle from him: he meets the handle first,
    // the safe way. Coming back along the branch, he meets the animal first, and the walk's own punch or hop is his)
    const armed = (h: TrapPost, from: number) => c.members.some((m) => !m.cleared && scares(h, m.s.x, m.s.y) && (m.s.x - h.x) * (h.x - from) > 0);
    // (a trap he has picked stays his goal until it is sprung or no longer worth it: his thumb carries him on 200 px and more after he
    // means to stop (W1C's trace, 1-3 adult Easy seed 1), and he turns back for the vine he was just told to punch, as a player does)
    let goal = this.trapGoal ? c.traps.find((q) => q.post === this.trapGoal && q.phase === 'set') : undefined;
    if (goal && (Math.abs(goal.post.y - p.y) > 24 || Math.abs(goal.post.x - mid) > 420 || !armed(goal.post, goal.post.x - Math.sign(goal.post.loadX - goal.post.x)))) goal = undefined;
    if (!goal) {
      this.trapGoal = null;
      goal = c.traps.find((tr) => {
        if (tr.phase !== 'set') return false;
        const h = tr.post;
        // (on the ground he stands on, ahead of him, or just behind his middle: he went a step past it)
        if (Math.abs(h.y - p.y) > 24) return false;
        const ahead = (h.x - mid) * fdir;
        return ahead >= -40 && ahead <= 260 && armed(h, mid);
      });
      if (!goal) return null;
      this.trapGoal = goal.post;
    }
    const h = goal.post;
    // (he punches from anywhere in the blow's reach of the handle, on the side away from the load, facing it: measured in the real
    // engine, a punch springs the vine from 10 px past it to 85 px short of it (P13 11-12); he aims for -4 to 80. A point to stand on was too fine for a
    // first-timer's thumb, which runs him to full speed at every nudge: he rocked either side of it until rescued, 1-3 kid seed 6)
    const toLoad: -1 | 1 = h.loadX >= h.x ? 1 : -1;
    const short = (h.x - p.x) * toLoad;
    const toward: Pad = toLoad > 0 ? { right: true } : { left: true }, away: Pad = toLoad > 0 ? { left: true } : { right: true };
    // (the first-timers' thumbs, KID and ADULT, never let go once held, thumbify R-165.59: they cannot stop at a spot, so they punch on
    // the move, the tap timed by their own hesitation to land mid-reach; past the handle, they back off a run-up and come again)
    if (!this.who.holdQ) {
      if (this.trapRunUp) {
        if (short < 170) return away;
        this.trapRunUp = false;
      }
      if (short < -4) {
        this.trapRunUp = true;
        return away;
      }
      const coming = p.vx * toLoad;
      if (coming > 100 && short <= 40 + coming * this.who.hesitate) {
        this.punchAt = t + this.who.hesitate;
        this.swapGap = between(this.r, this.who.swap);
        this.trapWait = { post: h, until: this.punchAt + 1.5 };
        return toward;
      }
      return toward;
    }
    // (a tier bot's thumb lets go: far off he runs at it; within 150 px of the reach he taps, one press from a standstill, then lets the
    // slide stop him and looks again)
    const off = short > 80 ? short - 80 : short < -4 ? short + 4 : 0;
    if (off !== 0) {
      const go = (off > 0) === (toLoad > 0) ? { right: true } : { left: true };
      if (Math.abs(off) > 150) return go;
      return Math.abs(p.vx) > 20 ? {} : go;
    }
    // (stopped: the thumb is off; he waits for himself to stand still before he turns and punches)
    if (Math.abs(p.vx) > 20) return {};
    if ((p.facing >= 0 ? 1 : -1) !== toLoad) return toLoad > 0 ? { right: true } : { left: true };
    this.punchAt = t + this.who.hesitate;
    this.swapGap = between(this.r, this.who.swap);
    this.trapWait = { post: h, until: this.punchAt + 2.5 };
    this.trapGoal = null;
    return {};
  }

  /** a tier bot under a wall `face` px tall, over his double (about 185 px), with a bounce mushroom just behind him: he hops back onto it
   *  and lets it throw him up the way on, as every tester did at w1-hop-bounce (38 expert runs, no life or put-back there) */
/**
   * THE PAD SKILLS (ENG-22; 2-2.md NEW 5): a pond of sinking pads (pieces/padPiece.ts), read off what a person sees.
   *   KEEP-HOPPING   on a pad that sinks under him (or rides a breath), he never stands: no pause on landing, no standing his time at
   *                  its edge (those two are where the hooks above check PAD_SKILL.keepHopping), and once it shivers he goes now.
   *   WAIT-FOR-THE-RISE  at an edge with the next pad down or still shivering (a beat row under, a pad he just sank on a there-and-back),
   *                  he holds on the floor he is on until it is up and still, then goes after his own reaction.
   *   CROSS-ON-THE-BREATH  at an edge before a beat row, he goes only on a breath that has time left to cross the whole run to the next
   *                  floor that stays (padFaults' pace): he waits for the next rise rather than start late in one.
   * Returns a pad to hold (or a jump), or null to let the edge's own walk or jump go.
   */
  private padRead(p: PlayerState, dir: -1 | 1, t: number): Pad | null {
    const who = this.who;
    const e = this.e as any;
    // (the floor his feet are on: a point read at his middle loses it once he has slid a pixel past its end while still standing on it, and
    // the plain edge's jump then went blind onto a beat pad; BUILD-22, the rise toy's child-Normal trace)
    const here = (p.grounded ? this.sim.platforms.find((q) => q.id === this.sim.standingOn) : undefined) ?? this.floorAt(p.x, p.y, 6);
    if (!here) { this.padSeen = -1; return null; }
    // (CI-14, rule 28: 'once he has seen it ready he is going' holds from the floor where he saw it, over the pads he hops; a NEW floor that
    //  stays is a new edge and its breath is read afresh. Carried from #108 (set 133.733) over weight pads #113 and #114 to #109, the stale
    //  read skipped CROSS-ON-THE-BREATH there and he started beat row #115 / #116 with 1.3 s of breath left for a 500 px run that needs
    //  2.47 s (PAD_FAIR); it went under with him on #115: 2-2 adult Normal 4, ENG-PLANT-CI session 11, s11/)
    //  (a hop, not a seam: walking from one floor piece onto the next is the same edge)
    if (!here.pad && this.padSeen >= 0 && this.padSeenHop) this.padSeen = -1;
    const shows = (q: Platform) => padShows(q) ?? { solid: !q.broken, tell: 0 };
    const edgeX = dir > 0 ? here.x + here.width : here.x;
    const toEdge = dir > 0 ? edgeX - p.x : p.x - edgeX;
    // (the next floor across the water ahead, within a held jump's reach, at his height: a pad (up or down), a stone, the far bank)
    let next: Platform | null = null;
    for (const q of this.sim.platforms) {
      if (q === here || (q.broken && !q.pad) || Math.abs(q.y - p.y) > 70) continue;
      const off = dir > 0 ? q.x - edgeX : edgeX - (q.x + q.width);
      if (off < 2 || off > PAD_FAIR.reach) continue;
      if (!next || (dir > 0 ? q.x < next.x : q.x > next.x)) next = q;
    }
    // (a pond crossing is a hop from a pad or onto one; any other edge is the edge's own)
    if (!next || (!here.pad && !next.pad)) { this.padSeen = -1; return null; }
    const go: Pad = dir > 0 ? { right: true } : { left: true };
    // (he lets go where he comes to a stand before a lip, the clock-ride wait's own distance (clockRide): at 30 px the kid's late lift-off
    // and his slide ran him off a stone into the breath row while it was under, 2-2 Easy seed 3 (BUILD-22))
    const stand = who.aimQ ? who.aimQ[1] + 31 : 22 + who.edgeAim;
    const approach = (): Pad => (toEdge > stand ? go : {});
    // (a person who does not know pads sink treats one as any small floor: he stops on it a beat when he lands, and stands his time at its
    // edge when his tier stands; KEEP-HOPPING is knowing not to)
    // (OFF-BEFORE-FOUR, ENG-25: a snap stone is a floor that bites on four, read by its count, never as a pad that sinks. Without the
    // skill he does not know stones bite: a plain floor, the edge's own walk and jump)
    const snap = here.pad?.on === 'bites' || next.pad?.on === 'bites';
    if (snap && !PAD_SKILL.offBefore4) { this.padSeen = -1; return null; }
    if (snap) {
      // (from a floor that never bites he goes after his own reaction and his walk to where he presses, planned with both and planned
      // again every frame: a way that closes while he reacts is let go, and he waits for the next bar, as a person counting does)
      const stay = here.pad?.on !== 'bites';
      const react = stay ? (this.padSeen >= 0 ? Math.max(0, who.stopReact - (t - this.padSeen)) : who.stopReact) : 0;
      const lag = react + (stay ? Math.max(0, toEdge - 40) / PHYS.maxRun : 0) + SNAP_THUMB;
      if (!this.snapGo(p, dir, here, next, lag)) { this.padSeen = -1; return approach(); }
      if (stay) {
        if (this.padSeen < 0) { this.padSeen = t; this.padSeenHop = false; }
        if (t - this.padSeen < who.stopReact) return approach();
      }
      // (the hop: as soon as his own press, or a tap, from where he stands comes down on the next floor; never a walk to the lip first)
      const flies1 = (hold: number) => hopLandsOn(next!, () => next!.x, p.x + p.vx * 0.03, p.y, dir, hold, t + 0.03, p.vx, 6);
      // (near the lip only: a long held hop from far back flies longer than the hop his count is planned on, ENG-25's wave trace)
      // (at the lip he presses whatever and stands still while his thumb lags: walking on, the lag walked him off into the water, the
      // wave toy's middle-Normal trace)
      // (and at the lip the stand holds through the lag (pending.still): only the decision's frame stood, then the press on its way walked him
      // on 17 px at a run and the tap skipped the next stone onto the one after it on its four, the wave toy's child Easy v2, ENG-25c)
      if ((toEdge < SNAP_PRESS && flies1(SNAP_TAP)) || toEdge < 12) {
        this.snapHop = true;
        const out = this.decide(dir, 'single', false, toEdge < 12 ? {} : go);
        if (toEdge < 12 && this.pending) this.pending.still = true;
        return out;
      }
      return go;
    }
    if (here.pad && !PAD_SKILL.keepHopping) {
      if (this.padStop?.id !== here.id) this.padStop = { id: here.id, until: t + between(this.r, [0.25, 0.5]) + (this.edgePlan().how === 'stand' ? this.edgePlan().stand : 0) };
      if (t < this.padStop.until) return approach();
    }
    let ready = true;
    // (WAIT-FOR-THE-RISE: a pad down, or still shivering, is no pad to hop for)
    if (next.pad && PAD_SKILL.waitRise) {
      const s = shows(next);
      // (BAR_SKILL.inStep, ENG-34A: on a pad that keeps the stage bar (Pad.bar, a lit cap) in step with the next, its shiver is his own
      //  pad's: waiting it out waited his own pad under, barBots kid Normal seed 8 on the lit caps. Bar pads only: a breathing row is
      //  turned to meet him just risen (breathAim.ts) and its wait is tuned to that; on 2-2 the same read cost the child (padRide.test's
      //  waitRise plant, seed 1: as many lives with the skill as without))
      const inStep = BAR_SKILL.inStep && !!here.pad?.bar && !!next.pad.bar && here.pad.clock === next.pad.clock && (here.pad.shift ?? 0) === (next.pad.shift ?? 0);
      if (!s.solid || (s.tell > 0 && !inStep)) ready = false;
    }
    // (CROSS-ON-THE-BREATH: from a floor that stays, the run of beat pads to the next floor that stays, and the breath left to cross it)
    // (read at the rise; once he has seen it ready he is going, through his reaction: padSeen)
    // (he reads the breath standing at the edge, never on his walk up to it: read from afar, the breath he saw was spent on the walk and
    // a stretched one (Easy) was under by the time he hopped; BUILD-22, the rise toy's child-Easy trace)
    if (ready && this.padSeen < 0 && PAD_SKILL.breath && next.pad?.by === 'beat' && here.pad?.by !== 'beat' && toEdge > stand) ready = false;
    if (ready && this.padSeen < 0 && PAD_SKILL.breath && next.pad?.by === 'beat' && here.pad?.by !== 'beat') {
      const row = this.sim.platforms.filter((q) => Math.abs(q.y - p.y) < 90 && (dir > 0 ? q.x >= edgeX - 4 : q.x + q.width <= edgeX + 4)).sort((a, b) => (dir > 0 ? a.x - b.x : b.x - a.x));
      let to = NaN;
      for (const q of row) if (q.pad?.by !== 'beat') { to = dir > 0 ? q.x : q.x + q.width; break; }
      // (the run as the stage's own fairness measures it, padFaults: edge to the floor after, at its pace after its reaction)
      const across = Math.abs(to - edgeX);
      const r = e.clock.read(next.pad.clock, next.pad.shift);
      const def = (((this.sim.stage as any).clocks ?? []) as any[]).find((c) => c.id === next!.pad!.clock);
      const stretch = who.setting === 'easy' ? Math.max(1, def?.easyStretch ?? 1) : 1;
      const warn = (def?.phases.find((ph: any) => ph.name === 'warn')?.seconds ?? 0) * stretch;
      const left = r.phase === 'off' ? r.left + warn : r.phase === 'warn' ? r.left : 0;
      if (!Number.isFinite(across) || r.phase !== 'off' || left < across / PAD_FAIR.pace + PAD_FAIR.react - DT) ready = false;
    }
    if (!ready) { this.padSeen = -1; return approach(); }
    // (from a floor that stays, he goes after his own reaction to it being ready; on a pad he is already going)
    if (!here.pad) {
      if (this.padSeen < 0) { this.padSeen = t; this.padSeenHop = false; }
      if (t - this.padSeen < who.stopReact) return approach();
    }
    // (the hop: he presses where a flown hop comes down on it whatever he holds, a tap or a full hold, after his thumb's lag; where no
    // press point lands both, within 40 px of the edge where his own usual hold does; at the very edge he presses whatever)
    // (R-165.465 step 2, the lead's ruling; rule 28, the hop judged is the hop flown: the lag is the one decide() draws next, peeked on a
    //  fork of his stream (nothing consumed: every draw as ever), and the hop is flown from where he takes off after it, hopAim's frame,
    //  his run on through the lag as the engine runs it (groundStep: from a stand he speeds up; a thumb's travel or slip already running
    //  steers nothing). Judged at fixed lags 0.03 and 0.1 s at his speed then, while decide drew 0.167-0.187 s and a run from a stand
    //  sped up, the press on its way walked him off a pad's front into the water, 2-2 kid Normal 15 (#116) and 40 (#113, #112). Where
    //  that run has him off the front before the press comes, the flight leaves the lip: he stands while it comes (pending.still), his
    //  thumb's late lift-off first (the release thumbify draws next, on this frame, when it arms one), then the engine's brake; judged
    //  as that stood hop, never as the run's: a stand at the lip decided at once for every run that overshot (C5) hopped short of
    //  #114 from 49 px back, 2-2 kid Normal 27)
    const f = this.r.fork();
    const off = hopAim(gauss(f, who.thumb)).off;
    const frames = Math.round(off / DT);
    // (`steer`: his steer on each frame his thumb is free; `n` frames of it, then none (Infinity: all of them))
    const fly = (steer: -1 | 1, n: number) => {
      const b = { x: p.x, y: p.y, vx: p.vx, vy: 0 };
      for (let i = 0; i < frames; i++) {
        const free = t + i * DT >= Math.max(this.travelUntil, this.driftUntil);
        groundStep(b, DT, free && n > 0 ? steer : 0);
        if (free) n--;
      }
      return b;
    };
    const ran = fly(dir, Infinity);
    const onRun = dir * (edgeX - ran.x) >= 0;
    let late = this.releaseLeft;
    if (!onRun && this.lastSteer !== 0 && !((who.holdQ || p.grounded) && this.releaseArmed)) {
      const [lo, hi] = who.releaseMax;
      late = Math.max(lo, Math.min(hi, Math.round(Math.exp(gauss(f, who.release)))));
    }
    const stood = onRun ? ran : fly(this.lastSteer > 0 ? 1 : -1, late);
    const x0 = stood.x, v0 = stood.vx;
    const lead = dir * (edgeX - x0);
    const flies = (hold: number) => hopLandsOn(next!, () => next!.x, x0, p.y, dir, hold, t + off, v0, 6);
    const lands = (flies(0) && flies(0.7)) || (lead < 40 && flies(who.hold[0]));
    // (KEEP-HOPPING: his pad shivers; he does not walk on to his usual press point, he goes now)
    const shiver = here.pad && PAD_SKILL.keepHopping && shows(here).tell > 0;
    // (a pond hop is a single, its hold his own: every water in a pond is under a held single's reach (padFaults PAD_FAIR.reach). The
    // plain edge's plan read the next floor at his height, a bank 900 px on, and the spot memory then kept the double a failed double
    // had left: a middle bot fell 8 times at one 110 px gap, 2-2 seed 6 (BUILD-22). His own second press stays, at his share (startJump))
    // (at the very edge he presses whatever: the last frame the flight leaves from the pad, his run's front or his stand's lip, a frame's
    //  run on from where he is (at 6 px from his feet the run at 285 px/s carried him past it before the next frame))
    const last = lead < 6 + Math.max(0, dir * p.vx) * DT;
    if (lands || last || (shiver && hopLandsOn(next, () => next!.x, p.x, p.y, dir, who.hold[1] + who.hold[0], t, p.vx))) {
      const out = this.decide(dir, 'single', false, onRun ? go : {});
      if (!onRun && this.pending) this.pending.still = true;
      return out;
    }
    return go;
  }

  /**
   * OFF-BEFORE-FOUR (ENG-25): may he leave `here` for `next` in `lag` s and cross the run of snap stones ahead to a floor that never bites,
   * never standing on a stone while it bites? He reads each stone's count off its jaw (the stage clock, as a person counting the notches),
   * hops in SNAP_HOP's spread of a single's air (a tap to a held press) and stands SNAP_STAND before the next hop, and may wait on a stone
   * that is not biting (riding a wave). A plan over the frames of two bars, stone by stone.
   */
  /** his next jump is a snap stone's tap (OFF-BEFORE-FOUR) */
  private snapHop = false;

  private snapGo(p: PlayerState, dir: -1 | 1, here: Platform, next: Platform, lag: number): boolean {
    const e = this.e as any;
    const easy = this.who.setting === 'easy';
    const defs = new Map<string, Beat>();
    for (const c of ((this.sim.stage as any).clocks ?? []) as any[]) defs.set(c.id, beatOf(c, easy));
    const edgeX = dir > 0 ? here.x + here.width : here.x;
    const row = this.sim.platforms.filter((q) => q !== here && (q.pad || q.type === 'solid') && Math.abs(q.y - p.y) < 90 && (dir > 0 ? q.x >= edgeX - 4 : q.x + q.width <= edgeX + 4)).sort((a, b) => (dir > 0 ? a.x - b.x : b.x - a.x));
    const i0 = row.indexOf(next);
    if (i0 < 0) return true;
    const stones: Platform[] = [];
    for (let i = i0; i < row.length && row[i].pad?.on === 'bites'; i++) stones.push(row[i]);
    const t0 = e.clock.time();
    const F = DT;
    const bitesAt = (q: Platform, f: number) => {
      const b = q.pad ? defs.get(q.pad.clock) : undefined;
      return !!b && beatAt(b, t0 + f * F, q.pad!.shift ?? 0).phase === 'on';
    };
    const safe = (q: Platform, f0: number, f1: number) => { for (let f = Math.floor(f0); f <= Math.ceil(f1); f++) if (bitesAt(q, f)) return false; return true; };
    const [hMin, hMax] = SNAP_HOP.map((s) => Math.round(s / F));
    const stand = Math.round(SNAP_STAND / F);
    const horizon = Math.round(((stones.length ? defs.get(stones[0].pad!.clock)?.period ?? 3 : 3) * 2) / F);
    const memo = new Map<string, boolean>();
    // (standing on stone k from frame f: can he get off the run? He may wait while it does not bite, then hop to the next)
    const from = (k: number, f: number): boolean => {
      if (k >= stones.length) return true;
      const key = `${k} ${f}`;
      const m = memo.get(key);
      if (m !== undefined) return m;
      let ok = false;
      for (let w = f; w <= horizon && !ok; w++) {
        if (bitesAt(stones[k], w)) break;
        const nx = stones[k + 1];
        if (!nx || safe(nx, w + hMin, w + hMax + stand)) ok = from(k + 1, w + hMax + stand);
      }
      memo.set(key, ok);
      return ok;
    };
    const go = Math.round(lag / F);
    // (here a snap stone: it must hold him safely until he leaves. It has him only with his middle over it, padPiece.ts hurts: standing
    // across the water on its lip it cannot bite him, and fleeing it hopped him into the next stone on its four, the wave toy's child Easy
    // v2 on the level 30 px lay, ENG-25c)
    if (here.pad?.on === 'bites' && p.x >= here.x && p.x <= here.x + here.width && !safe(here, 0, go)) return true;
    if (!stones.length) return true;
    return safe(stones[0], go + hMin, go + hMax + stand) && from(0, go + hMax + stand);
  }

  /**
   * READ A STAGE CLOCK (METER-2a): the float-wait at an edge made a skill for any floor that moves by a clock. A ride on a stage beat
   * (ride.ts; gen2/rideLay.ts lays it) and a basket lift (lift.ts) move by the stage's clock and stand at each end; he reads it the way
   * a person watching does, from whether it stands and where:
   *   BOARD     at an edge with one across the gap (at his height, within the float-wait's 320 px), he waits until it stands at his end
   *             (its near side within 90 px of the edge, as the float-wait's "near"), then goes; never onto one that is moving. He waits
   *             at most two of its cycles.
   *   RIDE      on it, he holds still while it moves: he never walks off its end into the gap.
   *   STEP OFF  when it stands with a floor in reach ahead, he goes after his own reaction to it stopping: his tier's stopReact, plus a
   *             late press as often and as late as his tier's lateShare / lateQ. Too late and it leaves again and carries him back,
   *             the miss a person makes (the meter's FB step-off, score.ts rideChallenges).
   * A drifting log never stands (river.ts): on one, once the bank or the next log is near (the float-wait's own "near"), he goes after
   * the same reaction; too late and it carries him toward the bank it slides under.
   * Returns a pad to hold (wait), or null to let the edge's own walk or jump go.
   */
  private clockRide(p: PlayerState, dir: -1 | 1, t: number, ahead: Platform | null): Pad | null {
    const who = this.who;
    const e = this.e as any;
    const here = this.floorAt(p.x, p.y, 6);
    const clocked = (q: Platform | null | undefined): boolean => !!q && q.type === 'moving' && (!!q.ride || !!q.lift);
    // (at an edge: nothing under his look ahead, or only the ride itself, which he must not walk onto while it moves)
    const atEdge = !ahead || (clocked(ahead) && ahead !== here);
    // (does it stand now: a ride outside its 'on' (ride.ts rideAt: off, warn and rest stand at an end), a lift at a stop (lift.ts liftStop))
    const stands = (q: Platform) => (q.ride ? e.clock.read(q.ride.clock, q.ride.shift).phase !== 'on' : liftStop(q.lift!, e.gameTime) !== 0);
    const edgeOf = (q: Platform) => (dir > 0 ? q.x + q.width : q.x);
    // (a floor in reach across from an edge: the float-wait's "near", 90 px across and 40 px of footing; a lift's ledge a step above)
    const inReach = (q: Platform, edgeX: number) => Math.abs(q.y - p.y) < 70 && (dir > 0 ? q.x - edgeX < 90 && q.x + q.width - edgeX > 40 : edgeX - (q.x + q.width) < 90 && edgeX - q.x > 40);
    const reaction = () => {
      if (this.offSeen >= 0) return t - this.offSeen >= this.offDelay;
      this.offSeen = t;
      this.offDelay = who.stopReact + (who.lateQ && this.r() < (who.lateShare ?? 0) ? drawQ(this.r, who.lateQ) : 0);
      return this.offDelay <= 0;
    };
    if (here && (clocked(here) || here.type === 'drift')) {
      this.clockWait = -1;
      const edgeX = edgeOf(here);
      const next = this.sim.platforms.some((q) => q !== here && !q.broken && inReach(q, edgeX) && (here.type === 'drift' || q.type !== 'moving'));
      if (here.type === 'drift') {
        // (a drifting log is the river bot's: its float-wait, against-the-flow and handed-to-the-bank skills (ENG-W2b, FIX-GATES b58ec0e6,
        // riverRide.test). A reaction here before each step-off, never planted, stood the child on Easy 8 s+ at 2-1's river edge and stopped
        // four of riverRide's plants biting once both lines met (FIX-22; METER-2a's EXACT NEXT STEP 2 named the join))
        this.offSeen = -1;
        return null;
      }
      // (a ride or a lift: hold still while it moves, and while it stands with nothing in reach ahead, it is about to carry him)
      if (!stands(here) || !next) { this.offSeen = -1; return {}; }
      return reaction() ? null : {};
    }
    this.offSeen = -1;
    if (!here) { this.clockWait = -1; return null; }
    const edgeX = edgeOf(here);
    const toEdge = dir > 0 ? edgeX - p.x : p.x - edgeX;
    // (a ride that docks at this edge: one end of its path (a lift: where it stands) across from it within the float-wait's 90 px, at
    // his height. Within his longest look of it (320 px), the approach is the skill's: the crack a docked ride leaves (RIDE_LAY.gap) is
    // no pit, and a ride away from the dock is no floor to jump for)
    const off = (x: number, w: number) => (dir > 0 ? x - edgeX : edgeX - (x + w));
    const docks = (q: Platform) => (q.ride ? q.ride.path.some((pt) => Math.abs(pt.y - here.y) < 70 && off(pt.x, q.width) > -40 && off(pt.x, q.width) < 90) : off(q.x, q.width) > -40 && off(q.x, q.width) < 90);
    const rides = toEdge >= -4 && toEdge < 320 ? this.sim.platforms.filter((q) => clocked(q) && !q.broken && docks(q)) : [];
    if (!rides.length) { this.clockWait = -1; return null; }
    const boardable = rides.find((q) => stands(q) && inReach(q, edgeX));
    if (boardable) {
      this.clockWait = -1;
      // (standing flush at his edge, a step across and level, he walks onto it: the crack is no gap to jump, and a jump over it
      // overshoots a ride 140 px long. Standing a hop off, the edge's own jump goes)
      const crack = off(boardable.x, boardable.width);
      return crack <= 12 && Math.abs(boardable.y - p.y) <= 16 ? (dir > 0 ? { right: true } : { left: true }) : atEdge ? null : dir > 0 ? { right: true } : { left: true };
    }
    // (away, or moving: he walks up to the edge and waits there for it, at most two of its cycles. He lets go where a tier bot comes to a
    // stand before a lip, his press distance's p25 and 31 px (the edge stand above), so his thumb's lag and the slide never take him off)
    if (toEdge > (who.aimQ ? who.aimQ[1] + 31 : 22 + who.edgeAim)) return dir > 0 ? { right: true } : { left: true };
    if (this.clockWait < 0) this.clockWait = t;
    // (a ride stands at his end once in two of its periods, rideAt; a lift once a round trip, lift.ts liftCycle)
    const period = (id: string) => {
      const def = (((this.sim.stage as any).clocks ?? []) as any[]).find((c) => c.id === id);
      return def ? def.phases.reduce((s: number, ph: any) => s + ph.seconds, 0) * (this.who.setting === 'easy' ? Math.max(1, def.easyStretch ?? 1) : 1) : 6;
    };
    const cycle = Math.max(...rides.map((q) => (q.ride ? 2 * period(q.ride.clock) : 2 * ((q.lift!.bottom - q.lift!.top) / q.lift!.speed + q.lift!.wait))));
    return t - this.clockWait < Math.max(6, 2 * cycle) ? {} : null;
  }

  /**
   * SKILLS.rideWheel (ENG-26): the jetty, the bucket and the step-off as a person who has watched the wheel plays them. Returns a pad to
   * hold, or null when he is on neither a wheel's jetty (going its way) nor in a bucket.
   */
  /** SKILLS.stepOff (LAND-26d, R-165.478): his hop off bucket `i` toward the wheel's way, pressed at every lag his thumb presses at
   *  (thumbLags, hopAim's clock: the bucket carries him meanwhile) and held every hold the press can have (at least `hop`, wheelRide's
   *  wheelHop), keeping the bucket's sideways speed (RIDE.keep), comes down on the street (hopLandsOn, the engine's catch, no margin) */
  private stepOffLands(w: Wheel, i: number, streetId: number | undefined, hop: number, now: number): boolean {
    const street = this.sim.platforms.find((q) => q.id === streetId);
    if (!street) return true;
    const p = this.sim.p, who = this.who, b0 = bucketAt(w, i, now);
    const min = Math.max(hop, this.pressHold());
    const holds = [min, ...(who.holdQ ? who.holdQ.map((h) => Math.min(1.5, h)) : [who.hold[0] + 1.5 * who.hold[1], Math.min(0.45, who.hold[0] + 3 * who.hold[1])]).filter((h) => h > min)];
    return thumbLags(who.thumb).every((lag) => {
      const t1 = now + hopAim(lag).clock, b1 = bucketAt(w, i, t1), b2 = bucketAt(w, i, t1 + DT);
      const way = w.way as -1 | 1;
      return holds.every((hold) => hopLandsOn(street, () => street.x, p.x + b1.x - b0.x, p.y + b1.y - b0.y, way, hold, t1, 0, 0, (b2.x - b1.x) / DT));
    });
  }

  private wheelRide(p: PlayerState, dir: -1 | 0 | 1, t: number): Pad | null {
    if (!p.grounded) return null;
    // (the floor the engine has him on: at a bucket's front end his middle is past it, and the look under his middle finds none)
    const here = this.sim.platforms.find((q) => q.id === this.sim.standingOn) ?? this.floorAt(p.x, p.y, 6);
    if (!here) return null;
    const e = this.e as unknown as { gameTime: number };
    const who = this.who;
    // (a press decided before he came down in a bucket, at the edge he was walking to, is no step-off: dropped; his own wheel hop stays)
    if (this.pending && !(this.wheelHop > 0)) {
      if (!here.wheel) return null;
      this.pending = null;
    }
    if (this.pending) return null;
    if (here.wheel) {
      const w = here.wheel.w, lay = w.lay;
      if (!lay) return null;
      // (a thumb that does not let go (no holdQ: the kid, R-165.59) keeps his last press held through a `{}`: in a bucket every stand is a
      // brake for him, a press against his motion while he moves, nothing once still; else he runs on off the bucket's end (2-6 kid E 22,
      // bucket #51; the wheel toy, sparse kid Easy v1, boarding by the window). BUILD-26m/n)
      const stand = (): Pad => !who.holdQ && Math.abs(p.vx) > BONK.still ? (p.vx > 0 ? { left: true } : { right: true }) : {};
      const f = WHEEL_FLOWN[flownKey({ R: w.R, V: w.V, N: w.N, W: w.W, street: lay.street, up: lay.up }, who.setting === 'easy' ? 'easy' : 'normal')];
      const read = !f ? undefined : lay.street === 'up' ? f.jump : lay.street === 'edge' ? f.tap : undefined;
      // (a street in over the top sets him down on it: he rides; an unflown wheel he only rides)
      if (!read || read.from === undefined || read.to === undefined) { this.wheelSeen = -1; return stand(); }
      const phi = bucketAngle(w, here.wheel.i, e.gameTime);
      const past = (((phi - Math.PI) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
      if (past < read.from || past > read.to) {
        this.wheelSeen = -1;
        // (riding up to it he settles in the middle of the bucket, where the window was flown from, well before it opens (a turn back for
        // it as the window opened left him still sliding back as he stepped off): a step off from its front end goes early and falls short
        // of the street, the expert on the sparse toy)
        const off = p.x - (here.x + here.width / 2);
        if (past >= read.from - 0.6) return stand();
        // (the kid: toward the middle from outside his stand distance of it, a brake inside it (a press toward the middle carried him past it
        // and off the far end, a full swing every ~0.9 s))
        if (!who.holdQ) {
          // (and behind the middle, where the step-off falls short, he goes up to it: the step-off, SKILLS.stepOff)
          if (Math.abs(off) > 22 + who.edgeAim || (SKILLS.stepOff && off * w.way < -16)) return off > 0 ? { left: true } : { right: true };
          return stand();
        }
        return Math.abs(off) > 16 ? (off > 0 ? { left: true } : { right: true }) : {};
      }
      // (the window is open: he reacts to it, as to a ride coming to a stand (clockRide), and goes only while it is still open)
      if (this.wheelSeen < 0) {
        this.wheelSeen = t;
        this.wheelDelay = who.stopReact + (who.lateQ && this.r() < (who.lateShare ?? 0) ? drawQ(this.r, who.lateQ) : 0);
      }
      if (t - this.wheelSeen < this.wheelDelay) return stand();
      // (the kid's step-off waits for the brake to have him still: a hop decided while a brake's press still carried him went off the wrong
      // end (the wheel toy, top kid Normal v2, 15.4 s))
      if (!who.holdQ && Math.abs(p.vx) > BONK.still) return stand();
      // (the window was flown from the bucket's middle: from where he stands it may fall short (2-6 adult Easy 12, the top wheel: off -37
      // at the window where off +36 made the street; back in a bucket, round and round to a rescue. LAND-26d, R-165.478). The hop judged is
      // the hop flown (level.md rule 28): he goes while the window is open when his own hop, at every lag his thumb presses at and every
      // hold it can have, comes down on the street (stepOffLands); none in the window and he rides on and settles)
      if (SKILLS.stepOff && !this.stepOffLands(w, here.wheel.i, lay.streetId, lay.street === 'edge' ? who.hold[0] : 0.5, e.gameTime)) return stand();
      this.wheelSeen = -1;
      // (a street at the sweep's edge: a hop off toward it, the flight's tap; off the top: a single jump held to its top, the way on held,
      // the flight's jump)
      this.wheelHop = lay.street === 'edge' ? who.hold[0] : 0.5;
      const out = this.decide(w.way, 'single', true, {});
      const pend = this.pending as { still?: boolean } | null;
      if (pend) pend.still = true;
      return out;
    }
    // on a wheel's jetty, going its way: up to the lip, a stand, then the hop in
    const w = this.sim.platforms.find((q) => q.wheel?.w.lay?.jetty === here.id)?.wheel?.w;
    if (!w || dir !== w.way) return null;
    const lip = w.way > 0 ? here.x + here.width : here.x;
    const toLip = (lip - p.x) * w.way;
    if (toLip > (who.aimQ ? who.aimQ[1] + 31 : 22 + who.edgeAim)) { this.wheelBoardWait = -1; return w.way > 0 ? { right: true } : { left: true }; }
    // (the stand at the lip: a thumb that does not let go (no holdQ) keeps the walk-up press held through a `{}` and walks off the lip
    // into the pond (the wheel toy, sparse kid Normal v2, 6.1 s): for him the stand is a brake, a press against his motion. BUILD-26n)
    if (Math.abs(p.vx) > 10) return who.holdQ ? {} : p.vx > 0 ? { left: true } : { right: true };
    // (the board was flown from BOARD_BACK px back of the lip, where a tap hop boards at every moment (wheelFlights.ts); stopped nearer it,
    // at some moments the hop carries past the bucket's end and he slides off it (2-6 child Normal v2, the top wheel: 17 px short of the
    // lip, in at its end, 2 scrambles. LAND-26c, R-165.478). There he hops when a bucket coming up takes the hop, as a person who has
    // watched the wheel does, at every lag his thumb presses at (thumbLags, hopAim's clock); every moment comes round once a bucket
    // period: none in one, and he hops as before)
    // (and at every hold the press can have: the wheel hop is held at least who.hold[0] (wheelHop), his draw above it as drawn)
    const min = Math.max(who.hold[0], this.pressHold());
    const holds = [min, ...(who.holdQ ? who.holdQ.map((h) => Math.min(1.5, h)) : [who.hold[0] + 1.5 * who.hold[1], Math.min(0.45, who.hold[0] + 3 * who.hold[1])]).filter((h) => h > min)];
    if (this.wheelBoardWait < 0) this.wheelBoardWait = e.gameTime;
    const boards = !SKILLS.boardWatch || toLip >= BOARD_BACK || thumbLags(who.thumb).every((lag) => holds.every((hold) => hopBoards(w, p.x, p.y, w.way, hold, e.gameTime + hopAim(lag).clock)));
    if (!boards && e.gameTime - this.wheelBoardWait < bucketPeriod(w)) return !who.holdQ && Math.abs(p.vx) > BONK.still ? (p.vx > 0 ? { left: true } : { right: true }) : {};
    this.wheelBoardWait = -1;
    this.wheelHop = who.hold[0];
    const out = this.decide(w.way, 'single', true, {});
    // (decide may have set a press to come: he stands while it comes, as off a log, vineFromLog)
    const pend = this.pending as { still?: boolean } | null;
    if (pend) pend.still = true;
    return out;
  }

  private bounceBack(fdir: -1 | 1, face: number): Pad | null {
    const p = this.sim.p;
    if (!this.who.holdQ || face <= 170) return null;
    const b = this.sim.platforms.find((q) => q.type === 'bouncy' && !q.broken && Math.abs(q.y - p.y) < 60 && (fdir > 0 ? q.x + q.width <= p.x + 10 && p.x - (q.x + q.width) < 160 : q.x >= p.x - 10 && q.x - p.x < 160));
    if (!b) return null;
    return this.hopOnto(b, fdir > 0 ? -1 : 1, fdir);
  }
  /** a short hop onto a bounce mushroom `b`, going `dir`; once it throws him up he steers the way on (the route; else `then`) */
  private hopOnto(b: Platform, dir: -1 | 1, then: -1 | 1): Pad {
    // (a mushroom up on a block over a single's reach of his feet (80 px) gets a double, read as a climb)
    const high = this.sim.p.y - b.y > 80;
    if (high) this.climbJump = true;
    const out = this.startJump(dir, high ? 'double' : 'single', true);
    this.jump!.back = then;
    this.jump!.backX = b.x + b.width / 2;
    return out;
  }

  /**
   * the rolling nut and the bouncing fruit (pieces/rollingPiece.ts; 1-8.md NEW 9): what is in view coming at him on the ground. A NUT
   * (small, rolling): a hop when its near side is HOP_AT px or less in front of his and it is closing; a FRUIT (big, bouncing): within
   * UNDER_AT px he stays down, thumb on, no jump started, while the ground goes on ahead (one threat at a time: never at a gap, 1-8.md)
   */
  /** the ground goes on under his way for the next UNDER_AT px (no gap whose edge his own edge plan must take first) */
  private groundOn(p: { x: number; y: number }, way: -1 | 1): boolean {
    for (let d = 40; d <= UNDER_AT; d += 40) if (!this.floorAt(p.x + way * d, p.y, 40)) return false;
    return true;
  }

  /** this frame his thumb is held for a fruit (rollPlan): no thumb gap (rhythm), as on a chase */
  private rollHeld = false;
  private rollPlan(dir: -1 | 0 | 1, side: (d: -1 | 0 | 1) => Pad): Pad | null {
    if (this.who.noRollRead) return null;
    const e = this.sim.e as unknown as { pieces?: Array<{ kind: string; list?: Rolling[] }> };
    const list = e.pieces?.find((q) => q.kind === 'rolling')?.list;
    if (!list?.length) return null;
    const p = this.sim.p;
    if (!p.grounded || p.climbing) return null;
    // (his way on: the route's, or the way he faces; a step back the route asks for is not his way on)
    const way: -1 | 1 = dir === 0 ? (p.facing >= 0 ? 1 : -1) : dir;
    for (const h of list) {
      if (h.phase === 'wait' || h.phase === 'gone' || h.spent) continue;
      const ahead = (h.x - p.x) * way;
      if (h.spec.kind === 'high') {
        // (a fruit dropping in or bouncing on his way: he keeps his thumb down toward it and runs on under it, no stop to look and no
        // thumb lifted, as on a chase: its shadow says where it lands; one stops and starts again under it as it comes down)
        if (ahead > -40 && ahead < UNDER_AT * 2 && this.groundOn(p, way)) {
          this.rollHeld = true;
          return side(way);
        }
        continue;
      }
      if (h.phase === 'drop') continue;
      if (h.spec.kind === 'low') {
        const closing = (p.vx - h.vx) * way;
        const near = ahead - rollRadius('low') - p.width / 2;
        if (near > -6 && near <= HOP_AT && closing > 0 && this.groundOn(p, way)) {
          // (a hop he means: held two frames at least, 47 px up, never the shortest tap's 30)
          const out = this.startJump(way, 'single', false);
          if (this.jump) this.jump.hold = Math.max(this.jump.hold, 2 * DT + 0.001);
          return out;
        }
      }
    }
    return null;
  }

  /** a chase runs behind him (the engine's guide view: the hand-built 1-8, or a laid stretch) and he has the skill to keep moving */
  private chased(): boolean {
    return this.view.chase && !this.who.noChaseStride;
  }

  /** the seconds he could stand before a laid chase's front reaches him (what the screen tells him: the crack, the creak, the ember
   *  at the edge growing as it closes), at its own row's speed; Infinity with no laid chase running behind him */
  private chaseRoom(): number {
    const e = this.sim.e as unknown as { pieces?: Array<{ kind: string; run?: ChaseRun }> };
    const run = e.pieces?.find((q) => q.kind === 'chase')?.run;
    const x = this.sim.p.x;
    const f = run ? frontBehind(run, x) : null;
    if (!run || f === null) return Infinity;
    return (x - f - run.row.catchAt) / run.row.base;
  }

  /** a tier bot's next edge: drawn once, kept until he jumps or is put back */
  private edgePlan(): NonNullable<FirstTimerRun['edge']> {
    if (!this.edge) {
      const r = this.r, w = this.who;
      const u = r();
      const how = u < (w.lateShare ?? 0) ? 'late' : r() < (w.standShare ?? 0) ? 'stand' : 'run';
      this.edge = { aim: drawQ(r, w.aimQ!, 0), how, stand: w.standQ ? drawQ(r, w.standQ, DT) : 0.2, late: w.lateQ ? drawQ(r, w.lateQ, 0) : 0.05 };
    }
    // (on a running chase he stands at an edge only as long as the front leaves him: the stand he drew must fit the stop budget it
    // leaves now, with a margin; else he takes the edge in stride)
    if (this.chased() && this.edge.how === 'stand' && !this.standing && this.edge.stand > this.chaseRoom() - CHASE_MARGIN) this.edge.how = 'run';
    return this.edge;
  }

  /** each runner liana's lip (its far end), by the vine's id, found once (runnerLiana.ts runnerLip, the piece's own) */
  private readonly runnerLips = new Map<number, number | null>();
  /**
   * He is on the ground running at a runner liana's lip, within the run it is eased over (runnerLiana.ts RUNNER.from): a liana phased to
   * meet a full run (1-8 NEW 4), seen swinging toward him, so his thumb stays down: no rhythm lift on the way (ENG-B6: the MIDDLE tier's
   * gapQ lift 200 px before the lip stopped him dead, and the liana, eased for a run that stopped coming, made him wait at the lip)
   */
  private runnerAhead(): boolean {
    if (this.who.noRunnerHold) return false;
    const p = this.sim.p;
    if (!p.grounded) return false;
    for (const v of this.sim.vines as Vine[]) {
      if (!v.runner || v.vineType === 'tree_climb') continue;
      let lip = this.runnerLips.get(v.id);
      if (lip === undefined) {
        const l = runnerLip(v, this.sim.platforms);
        this.runnerLips.set(v.id, (lip = l ? l.x + l.width : null));
      }
      if (lip !== null && p.x <= lip && p.x >= lip - RUNNER.from) return true;
    }
    return false;
  }

  /** KEEP THE BEAT (HUM_SKILL): he hangs still on a rope until his moment to set off for the next hum thread ahead, then creeps on; at a
   *  hum climb he walks to its foot and stands still until its beat (true: the skill has his thumb this frame) */
  humWaiting = false;
  /** set off on this rope at this game time, and not stopped since (null: not set off) */
  private humGo: { rope: number; at: number } | null = null;
  /** frames he has been stopped since he set off */
  private humStill = 0;
  private humHold(): Pad | null {
    const p = this.sim.p;
    const e = this.e as unknown as { ropes: Rope[]; ropeId: number; gameTime: number; pieceHost: { bar: import('../../src/game/phrase.ts').StageBar | null }; pieces?: Array<{ kind: string }> };
    const bar = e.pieceHost?.bar;
    const rope = p.hanging && bar ? e.ropes.find((q) => q.id === e.ropeId) : undefined;
    const tp = bar ? (e.pieces?.find((q) => q.kind === 'thread') as import('../../src/game/pieces/threadPiece.ts').ThreadPiece | undefined) : undefined;
    // (the moment to play beat `b` of the bar arriving `lead` s after he sets off: the first from now, any bar, a moment up to half a step
    //  gone being now, so a bar a whole number of steps long is never skipped; true: wait for it)
    const wait = (b: number, lead: number): boolean => {
      const at = (((b % bar!.beats) + bar!.beats) % bar!.beats) * bar!.beat, t = e.gameTime;
      const due = Math.ceil((t + lead - HUM_SKILL.rush - DT / 2 - at) / bar!.bar - 1e-9) * bar!.bar + at;
      return due - lead + HUM_SKILL.rush - t > DT / 2 + 1e-9;
    };
    if (tp && bar && p.grounded && !p.climbing && !this.jump && !this.pending) {
      // (near the foot of a hum climb of a phrase: he walks into his grab's reach, then takes it on its beat)
      for (const r of tp.runs) {
        const h = r.hum, v = r.vine;
        if (!h || !h.armed || !r.th.climb || !r.th.note?.phrase || h.beats[0] === undefined || !v || v.off) continue;
        if (!(Math.abs(p.x - v.x) < HUM_CLIMB_NEAR && v.topY <= p.y - 60 && v.bottomY >= p.y - 12)) continue;
        if (Math.abs(p.x - v.x) >= climbReach(v, false) - 8) return v.x > p.x ? { right: true } : { left: true };
        // (on its beat he takes it: up, the grab itself, not left to the way's steering, which may walk him past its foot first)
        return wait(h.beats[0], 0) ? {} : { up: true };
      }
    }
    if (!rope || !tp || !bar) {
      this.humGo = null;
      return null;
    }
    // (the next thread of a phrase ahead on his creep, on this rope, low enough to meet him and not yet played this pass)
    const dir = this.way || 1, reach = p.y - HUM.tall;
    let next: (typeof tp.runs)[number] | undefined, d = Infinity;
    for (const r of tp.runs) {
      const h = r.hum, th = r.th;
      if (!h || !h.armed || !th.note?.phrase || h.beats[0] === undefined || th.x < rope.x0 || th.x > rope.x1) continue;
      if (!(th.top - threadHang(th) <= p.y && th.bottom >= reach - HUM.under)) continue;
      const dx = (th.x - p.x) * dir;
      if (dx > 0 && dx < d) {
        d = dx;
        next = r;
      }
    }
    if (!next) {
      this.humGo = null;
      return null;
    }
    const t = e.gameTime;
    if (this.humGo?.rope === rope.id) {
      // set off: creep on, unless he has stopped since (his thumb slipped for more than a moment): then he times the next thread again
      this.humStill = Math.abs(this.moveX) < 0.5 && t - this.humGo.at > 3 * DT ? this.humStill + 1 : 0;
      if (this.humStill < 3) return null;
      this.humGo = null;
    }
    // his moment: the first time from now that brings his middle to its line on its beat of the bar (any bar: the judge is bar-relative)
    if (!wait(next.hum!.beats[0]!, d / ropeSpeed(rope))) {
      this.humGo = { rope: rope.id, at: t };
      this.humStill = 0;
      return null;
    }
    return {};
  }

  /** WAIT BEHIND THE FUSE (THREAD_SKILL): he stands at a dark thread's foot, the climb up from his feet, while its lit fuse runs to it */
  fuseWaiting = false;
  private fuseHold(): boolean {
    const p = this.sim.p;
    if (!p.grounded || this.jump || this.pending) return false;
    const tp = (this.e.pieces as Array<{ kind: string }> | undefined)?.find((q) => q.kind === 'thread') as import('../../src/game/pieces/threadPiece.ts').ThreadPiece | undefined;
    if (!tp) return false;
    for (const r of tp.runs) {
      const v = r.vine;
      if (!v?.off || !r.th.needsLight || !r.fuse || !tp.litAt.has(r.fuse.id)) continue;
      // (climbUpVine's own reach: the climb he would take this frame were it lit)
      if (Math.abs(v.x - p.x) <= 60 && v.topY <= p.y - 60 && v.bottomY >= p.y - 12) return true;
    }
    return false;
  }

  /**
   * BAR_SKILL.dripWait (ENG-34A): on the ground, the nearest drip ahead (a pod down no vine: podfall.ts) that his run on would meet as it
   * falls. He reads its creak as anyone reads a tell, on the stage's beat (the pod's clock: beatAt, as the engine reads it): his run is
   * flown frame by frame (groundStep, the engine's own ground tick; from a stand his thumb's lag first, hopAim), and the span he is in
   * its column (POD.body either side of it, a margin more) is held against each fall's span (its letting go to its burst, a margin either
   * side). If they meet, he stands: once he is within the distance he needs to stop (frontStandPx, his late lift-off included), so he
   * stops short of the column and never in it. Standing, he goes as soon as the run he would make now meets no fall: the one that was
   * coming has fallen. Inside the column already with a fall to come: on, out of it, his steer held (`steady`: no pause of his own
   * there; the child's pause stood him under one as it fell, ENG-34A barBots child Easy seed 4). Past it: no wait.
   */
  private dripWait(dir: -1 | 1): Pad | null {
    if (!BAR_SKILL.dripWait) return null;
    const p = this.sim.p;
    if (!p.grounded || this.jump || this.pending || p.climbing || p.isVineSwinging) return null;
    const st = this.sim.stage;
    const pods = (st.pods ?? []).filter((q) => q.vine === undefined && Math.abs(q.land - p.y) <= 8);
    if (!pods.length) return null;
    const zone = POD.body + DRIP_WAIT.margin;
    if (pods.some((q) => Math.abs(q.x - p.x) <= zone)) {
      this.steady = true;
      return dir > 0 ? { right: true } : { left: true };
    }
    let pod: (typeof pods)[number] | undefined;
    for (const q of pods) {
      const d = dir * (q.x - p.x);
      if (d <= zone || d > DRIP_WAIT.look) continue;
      if (!pod || d < dir * (pod.x - p.x)) pod = q;
    }
    if (!pod) return null;
    const def = (st.clocks ?? []).find((c) => c.id === pod!.clock);
    if (!def) return null;
    const b = beatOf(def, this.who.setting === 'easy');
    const now = (this.e as unknown as { gameTime: number }).gameTime;
    const r = beatAt(b, now, pod.shift ?? 0);
    const fallT = fallSeconds(pod);
    const first = r.phase === 'on' ? now - r.into : now + r.toOn;
    const falls = [0, 1, 2].map((k) => first + k * b.period).map((s0) => [s0 - DRIP_WAIT.early, s0 + fallT + DRIP_WAIT.late] as const);
    // (his run from here, flown: from a stand his thumb's lag before it moves him)
    const run = { x: p.x, y: p.y, vx: p.vx, vy: 0 };
    let f = 0, enter = NaN, leave = NaN;
    if (Math.abs(p.vx) < 30) for (let i = Math.round(hopAim(this.who.thumb[0]).off / DT); i > 0; i--) { groundStep(run, DT, 0); f++; }
    for (; f < 240 && Number.isNaN(leave); f++) {
      groundStep(run, DT, dir);
      const d = dir * (pod.x - run.x);
      if (Number.isNaN(enter) && d < zone) enter = now + (f + 1) * DT;
      if (d < -zone) leave = now + (f + 1) * DT;
    }
    if (Number.isNaN(enter)) return null;
    if (Number.isNaN(leave)) leave = now + f * DT;
    if (!falls.some(([a, z]) => enter < z && leave > a)) return null;
    // (it would meet a fall: he stands, once the column's edge is within his stop)
    return dir * (pod.x - p.x) - zone <= frontStandPx(this.who) + DRIP_WAIT.stop ? {} : null;
  }

  /** the climbing vine within 60 px across that leads up from his feet (its foot at or under them, its top a hop over them), nearest first */
  climbUpVine(p: { x: number; y: number }): Vine | undefined {
    let best: Vine | undefined;
    for (const v of this.sim.vines as Vine[]) {
      if (v.vineType !== 'tree_climb' || v.off || Math.abs(v.x - p.x) > 60 || v.topY > p.y - 60 || v.bottomY < p.y - 12) continue;
      if (!best || Math.abs(v.x - p.x) < Math.abs(best.x - p.x)) best = v;
    }
    return best;
  }

  /** a tier bot's steering rhythm on open ground: a direction held its time, then let go its time (the profiles' moveHoldMs, moveGapMs) */
  private rhythm(want: Pad): Pad {
    const w = this.who, p = this.sim.p, t = this.t;
    if (!w.steerQ || !w.gapQ || this.chased()) return want;
    if (!p.grounded || this.jump || this.pending || this.standing || this.lateArmed || want.press || !(want.left || want.right)) return want;
    // (KEEP-HOPPING: on a sinking pad his thumb never lets go between steers: padRead)
    if (PAD_SKILL.keepHopping && this.floorAt(p.x, p.y, 6)?.pad) return want;
    // (nor on a dash to the next cover while a horn lookout is turned away (hidePlan's hideGo): told to wait behind the water and go, a
    //  child holds the stick across. With the open ground's let-go he made about 50 px/s, 500 px to the first veil in a 4 s turn-away
    //  was out of reach, and he was blown back three times to a rescue: 4-8 child Normal 22 at x 14,810, ENG-BOTS1 job 5)
    if (this.hideGo !== null) return want;
    if (t < this.gapUntil) {
      const out = { ...want };
      delete out.left;
      delete out.right;
      return out;
    }
    if (this.steerUntil < 0 || this.steerUntil < this.gapUntil) this.steerUntil = t + drawQ(this.r, w.steerQ, DT);
    if (t < this.steerUntil) return want;
    if (this.r() >= (w.gapShare ?? 1)) {
      this.steerUntil = t + drawQ(this.r, w.steerQ, DT);
      return want;
    }
    this.gapUntil = t + drawQ(this.r, w.gapQ, DT);
    const out = { ...want };
    delete out.left;
    delete out.right;
    return out;
  }

  /** the ledge the floor steps UP onto at `lip` on `dir`'s side (LIP_STEP: its near end at the lip, its top a hop up), or null */
  stepUpAtLip(lip: number, p: { y: number }, dir: -1 | 1): Platform | null {
    if (!Number.isFinite(lip)) return null;
    return this.sim.platforms.find((q) => this.solid(q) && q.y < p.y - LIP_STEP.low && q.y > p.y - STAIR_HOP &&
      Math.abs((dir > 0 ? q.x : q.x + q.width) - lip) < LIP_STEP.seam) ?? null;
  }

  /** he decides to flick: it comes after the thumb's latency (N(mean, sd); an early one comes at once) */
  private decide(dir: -1 | 0 | 1, kind: 'single' | 'double', off: boolean, meanwhile: Pad): Pad {
    const lag = gauss(this.r, this.who.thumb);
    const want = this.t + pressIn(lag);
    if (lag <= DT / 2) {
      const out = this.startJump(dir, kind, off);
      this.pressWant = want;
      return out;
    }
    this.pending = { at: this.t + lag, dir, kind, off, want };
    return meanwhile;
  }

  /** the thumb's own fumbles on top of what he means: drift into the dead zone, travel when turning, a late lift-off */
  /** a fig push (figPush.ts) is a tap and a let-go, each kept as it is: the thumb's late lift-off re-arms every frame for KID and ADULT
   *  (thumbify, R-165.59), so their taps ran together into one long hold, the engine saw one press (sideLatch), and under 1-4's shut gate
   *  he held on a field vine until the clock ran out (INT-4, 11-13). A tap game is played with taps: none of his thumb's drift here. */
  private tapped(want: Pad): Pad {
    this.lastSteer = want.right ? 1 : want.left ? -1 : 0;
    this.releaseLeft = 0;
    this.releaseArmed = false;
    return want;
  }

  private thumbify(want: Pad): Pad {
    const who = this.who, t = this.t;
    const steer: -1 | 0 | 1 = want.right ? 1 : want.left ? -1 : 0;
    const out: Pad = { ...want };
    const drop = () => {
      delete out.right;
      delete out.left;
    };
    // (ENG-27o: on a gate hop's frames, the fumbles hopFlies judged it with, pre-drawn on rHop (DrawnHop.thumb); this.r's draws are
    //  still made, so the main stream is as ever)
    const ft = this.flyThumb;
    const k = ft ? ft.k++ : 0;
    if (ft && (k >= ft.th.drift.length || (k > 0 && this.sim.p.grounded))) this.flyThumb = null;
    const pre = this.flyThumb ? ft!.th : null;
    if (steer !== 0 && steer === this.lastSteer) {
      const g = Math.max(0, gauss(this.r, who.drift)) * DT;
      this.driftPx = Math.min(30, this.driftPx + (pre ? pre.drift[k] : g));
    }
    if (steer !== 0 && this.lastSteer !== 0 && steer !== this.lastSteer) {
      const lag = (2 * 16 + this.driftPx) / who.thumbSpeed;
      this.travelUntil = t + lag;
      this.turns++;
      this.turnLag += lag;
      this.driftPx = 0;
    }
    if (steer !== 0) {
      const n = this.r() < who.slip * DT ? Math.round(between(this.r, who.slipFrames)) : -1;
      const m = pre ? pre.slip[k] : n;
      if (m >= 0) this.driftUntil = t + m * DT;
    }
    // (R-165.59: lastSteer is not moved on while the late lift-off runs, so for KID and ADULT this re-arms every frame and the steer is
    // never let go once held; a tier bot arms it once per let-go, as the thumb does. R-165.465, the root fix: a BARE STAND (intend's {}
    // with his feet on a floor: nothing steered, pressed, held or climbed) is a stop he means, so every bot's thumb lifts once with its
    // late lift-off there; the per-stand stopMeant lines (c11's ride read, CI-13's handed ride, CI-15's pad pause and the five like them)
    // each patched one {}. In the air a {} is no stand: the kid's thumb rides the jump on as it always has)
    // (and at the dark's stop (glowWait, or a root held) every bot arms it once: he means to stand, and the KID's re-arming never let
    //  him, so he walked off every dark rim)
    const bare = this.sim.p.grounded && !Object.values(want).some(Boolean);
    if (steer === 0 && this.lastSteer !== 0 && !want.press && !((who.holdQ || bare || this.glowStop || this.rootHeld) && this.releaseArmed)) {
      const [lo, hi] = who.releaseMax;
      const n = Math.max(lo, Math.min(hi, Math.round(Math.exp(gauss(this.r, who.release)))));
      this.releaseLeft = pre ? pre.release[k] : n;
      this.releaseArmed = true;
    }
    if (steer !== 0) {
      this.releaseLeft = 0;
      this.releaseArmed = false;
    }
    if (t < this.travelUntil || t < this.driftUntil) drop();
    else if (steer === 0 && this.releaseLeft > 0 && !want.down) {
      this.releaseLeft--;
      if (this.lastSteer > 0) out.right = true;
      else out.left = true;
      return out;
    }
    this.lastSteer = steer;
    return out;
  }

  /** SOFT_SKILL.wiggle: held in a soft seat, a slide one way, then the other, at his own pace */
  private softWig = { dir: 1 as -1 | 1, until: 0 };
  private softPad(): Pad | null {
    const w5 = this.e.w5 as { held?: boolean; softNow?: { phase: string } } | null | undefined;
    if (!w5?.held) return null;
    if (!SOFT_SKILL.wiggle || w5.softNow?.phase !== 'held') return {};
    const t = this.t;
    if (t >= this.softWig.until) {
      this.softWig = { dir: (this.softWig.dir * -1) as -1 | 1, until: t + 0.12 + between(this.r, this.who.swap) };
    }
    return this.softWig.dir > 0 ? { right: true } : { left: true };
  }

  /** TROLLEY_SKILL.wait: on an even seed, a trolley out of its home between him and the exit, near on his floor: no thumb till it is home */
  private trolleyPad(): Pad | null {
    if (!TROLLEY_SKILL.wait || this.seed % 2 !== 0) return null;
    const tv = (this.e.w5 as { trolleyView?: ReadonlyArray<{ tr: { y: number; home: -1 | 1 }; st: { x: number; phase: string } }> } | null | undefined)?.trolleyView;
    const p = this.sim.p;
    if (!tv?.length || !p.grounded || p.climbing) return null;
    const way = Math.sign(((this.sim.stage as { exitTotemX?: number }).exitTotemX ?? p.x) - p.x) || 1;
    for (const { tr, st } of tv) {
      if (st.phase === 'home' || Math.abs(p.y - tr.y) > 3 || (tr as { rail?: unknown }).rail) continue; // (a rail's is ridden, rudeBot.ts: ENG-W5G)
      // (the bark between him and its near side, the way he is going: 96 its body, 19 his half)
      const gap = way > 0 ? st.x - (p.x + 19) : p.x - 19 - (st.x + 96);
      if (gap >= -2 && gap <= TROLLEY_WAIT) return {};
    }
    return null;
  }
  /** BLOOM_SKILL: the crossing under way (the bloom, the far bank, whether it has thrown him yet), or null */
  private bloomRun: { b: Platform; far: Platform; bounced: boolean; lip: number } | null = null;
  private bloomPad(): Pad | null {
    if (!BLOOM_SKILL.cross) return null;
    const p = this.sim.p;
    const plats = this.sim.platforms;
    const water = (this.sim.stage as { waterY?: number }).waterY;
    if (water === undefined || p.climbing || p.hanging || p.isVineSwinging) { this.bloomRun = null; return null; }
    const way = Math.sign(((this.sim.stage as { exitTotemX?: number }).exitTotemX ?? p.x) - p.x) || 1;
    if (!this.bloomRun) {
      if (!p.grounded) return null;
      // (his floor, its lip the way he goes, and a bloom in the gap past it with nothing under it but water, then the far bank)
      const here = plats.find((q) => !q.broken && q.type === 'solid' && Math.abs(q.y - p.y) < 3 && p.x >= q.x - 4 && p.x <= q.x + q.width + 4);
      if (!here) return null;
      const lip = way > 0 ? here.x + here.width : here.x;
      if ((lip - p.x) * way < 0 || Math.abs(lip - p.x) > 420) return null;
      const b = plats.find((q) => q.type === 'bouncy' && !q.broken && ((q.x + q.width / 2 - lip) * way) > 0 && Math.abs(q.x + q.width / 2 - lip) < 320 && q.y >= p.y - 60 && q.y < water
        && !plats.some((u) => u !== q && u.type === 'solid' && !u.broken && u.y > q.y && u.y < water && u.x < q.x + q.width && u.x + u.width > q.x));
      if (!b) return null;
      const bx = b.x + b.width / 2;
      const far = plats.filter((q) => q.type === 'solid' && !q.broken && q !== here && ((way > 0 ? q.x : q.x + q.width) - bx) * way > 0 && Math.abs(q.y - p.y) < 160)
        .sort((u, v) => Math.abs((way > 0 ? u.x : u.x + u.width) - bx) - Math.abs((way > 0 ? v.x : v.x + v.width) - bx))[0];
      if (!far) return null;
      this.bloomRun = { b, far, bounced: false, lip };
    }
    const run = this.bloomRun;
    const bx = run.b.x + run.b.width / 2;
    const toward = (x: number, near: number): Pad => (x - p.x > near ? { right: true } : p.x - x > near ? { left: true } : {});
    // (down on the far bank: done)
    if (p.grounded && Math.abs(p.y - run.far.y) < 3 && p.x >= run.far.x && p.x <= run.far.x + run.far.width) { this.bloomRun = null; return null; }
    if (p.grounded && Math.abs(p.y - run.b.y) > 3) {
      // (on his own bank: to the lip at a run, and off it on a full hop)
      if ((run.lip - p.x) * way > BLOOM_HOP.lip) return way > 0 ? { right: true } : { left: true };
      return { ...(way > 0 ? { right: true } : { left: true }), jump: true, press: true };
    }
    if (!p.grounded && p.vy < -400 && Math.abs(p.x - bx) < run.b.width) run.bounced = true;
    if (!run.bounced) {
      // (on the way to the cap: the hop held while rising, then steered onto its middle)
      return { ...toward(bx, BLOOM_HOP.aim), ...(p.vy < 0 ? { jump: true } : {}) };
    }
    // (thrown: on for the far bank, its near part, the leaf held open as he comes down so he carries)
    const land = way > 0 ? run.far.x + 60 : run.far.x + run.far.width - 60;
    return { ...toward(land, 10), ...(p.vy > 0 ? { jump: true } : {}) };
  }

  // ── ENG-W5C ── CHAIR_SKILL
  private chairsNow() {
    return (this.e.w5 as { chairs?: { view: ReadonlyArray<{ row: ChairStretch; st: Readonly<StretchState> }> } | null } | null | undefined)?.chairs?.view;
  }
  /** `ladder`: his jump off a chair's back under way: which stretch's, and when he left it (for the double), or null. One stretch never
   *  touches another's (two on a stage: DIRECT-52's find) */
  private ladderAt: { row: ChairStretch; t: number } | null = null;
  private ladderPad(): Pad | null {
    if (!CHAIR_SKILL.ladder) return null;
    const p = this.sim.p, t = this.t;
    const exit = (this.sim.stage as { exitTotemX?: number }).exitTotemX ?? p.x;
    for (const { row, st } of this.chairsNow() ?? []) {
      const L = row.ladder;
      if (!L) continue;
      const d = ladderDir(row), mine = this.ladderAt?.row === row;
      // (the ledge is on his way, and he is under it, short of its face, on the stretch itself: the road up to it is his own router's, any
      //  step on it too)
      if ((p.x - (d > 0 ? row.x0 : row.x1)) * d < 0 || (L.x - p.x) * d < -4 || (exit - L.x) * d < 0 || p.y < L.y + 4 || p.y > row.y + 6 || p.climbing) { if (mine) this.ladderAt = null; continue; }
      const go = (way: number): Pad => (way > 0 ? { right: true } : { left: true });
      const i = st.chairs.findIndex((c) => c.latched);
      if (i < 0) {
        // (the chair stands on his road, between him and the ledge: past it first, as over any chair, his own router's hop)
        if (st.chairs.some((c) => (c.x - p.x) * d > -CHAIRS.w)) return null;
        // (no chair there yet: up to the ledge's face, and there he stands with his back to the road)
        if (!p.grounded) return null;
        if (Math.abs(p.y - row.y) > 4) return go(d);
        return (L.x - p.x) * d > CHAIRS.half + 14 ? go(d) : {};
      }
      const { back } = chairParts(row, st.chairs[i]), mid = (back.x0 + back.x1) / 2;
      if (p.grounded && Math.abs(p.y - back.y) < 3) {
        // (on the wood: up for the ledge)
        this.ladderAt = { row, t };
        return { ...go(d), jump: true, press: true };
      }
      if (mine) {
        const u = t - this.ladderAt!.t;
        if (!p.grounded) return { ...go(d), jump: u < 0.26 || u > 0.31, press: u > 0.31 && u < 0.31 + DT * 1.5 };
        this.ladderAt = null;
      }
      // (onto the wood: near enough, a full hop steered onto its middle, from whichever side of it he is)
      const dx = mid - p.x;
      if (!p.grounded) return { ...(Math.abs(dx) > 8 ? go(dx) : {}), ...(p.vy < 0 ? { jump: true } : {}) };
      return Math.abs(dx) < 110 ? { ...go(dx), jump: true, press: true } : go(dx);
    }
    return null;
  }
  /** `look`: his thumb is off, he stands, and the nearest chair of his stretch is out behind his back: a tap toward it */
  private chairLook(out: Pad): void {
    const p = this.sim.p;
    if (!CHAIR_SKILL.look || !p.grounded || out.left || out.right || out.jump || out.up || out.down || Math.abs(p.vx) > 20) return;
    for (const { row, st } of this.chairsNow() ?? []) {
      if (Math.abs(p.y - row.y) > 4 || p.x < row.x0 || p.x > row.x1) continue;
      const near = st.chairs.filter((c) => !c.latched && Math.abs(c.x - p.x) < CHAIRS.follow).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
      if (!near || (near.x - p.x) * p.facing > 0) continue;
      if (near.x < p.x) out.left = true;
      else out.right = true;
    }
  }

  /** (ENG-W5E) the web skill has him this frame: on the leaves he is on his way, however far under them the route's own floor runs */
  private webOn = false;
  /** DROP_SKILL.letBreak (ENG-W5D): onto the cookie, still till it breaks, then for the cliff */
  private dropPad(): Pad | null {
    if (!DROP_SKILL.letBreak) return null;
    const drops = (this.e.w5 as { feast?: { row: { drops: ReadonlyArray<{ x0: number; x1: number; y: number; cliff: number; dir: 1 | -1; cookie: number }>; cookies: ReadonlyArray<{ x: number; id: number }> } } } | null | undefined)?.feast?.row.drops;
    if (!drops?.length) return null;
    const p = this.sim.p;
    if (p.climbing || p.hanging || p.isVineSwinging) return null;
    for (const d of drops) {
      const u = (p.x - d.x0) * d.dir, w = (d.x1 - d.x0) * d.dir;
      if (p.y <= d.cliff + 2 && p.grounded) continue;
      const on = d.dir > 0 ? { right: true } : { left: true }, back = d.dir > 0 ? { left: true } : { right: true };
      // (over the pair, in the air or on the jelly: down onto it, then on for the cliff)
      if (!p.grounded) { if (u < -20 || u > w + 120 || p.y > d.y + 200) continue; return p.y > d.cliff - 400 ? on : null; }
      if (Math.abs(p.y - d.y) > 4 || u < -260 || u > w) continue;
      const q = this.sim.platforms.find((k) => k.id === d.cookie);
      if (!q || q.broken) return on;
      const mid = (q.x + q.width / 2 - p.x) * d.dir;
      return mid > 12 ? on : mid < -12 ? back : {};
    }
    return null;
  }
  // ── ENG-W5H ──
  /** MOON_SKILL: the crossing under way: the steps still to come (by their middles and tops), and when he may set off (his own beat) */
  private moonRun: { to: { x: number; y: number; w: number; st: MoonStep | null; m: Moon | null }; go: number; air: boolean; /** two jumps (stepOff): when he left, when his second press comes (s after), whether it has */ two?: { at: number; second: number; done: boolean } } | null = null;
  /** the floor he waits on for a flower, since when, and when he last did */
  private flowerWait: { spot: string; from: number; last: number; till: number } | null = null;
  /** he waits by a flower for its time, now, and has not waited past any reason */
  private byFlower(): boolean {
    const w = this.flowerWait;
    return !!w && this.t - w.last < 0.2 && this.t < w.till;
  }
  /** his tries at each two-jump crossing by a moon step, by where it leads: his second press is better timed each time, as leapPad's */
  private offTries = new Map<string, number>();
  private moonPad(): Pad | null {
    if (!MOON_SKILL.walk) return null;
    const run = (this.e.w5 as { moon?: W5Moon | null } | null | undefined)?.moon;
    const p = this.sim.p;
    if (!run || p.climbing || p.hanging || p.isVineSwinging) { this.moonRun = null; return null; }
    const plats = this.sim.platforms;
    const way = wayOn(this.sim); // ENG-BOTS2: in a room, from its door in to its door out
    const all = run.moons.flatMap((m, i) => (m.follow ? [] : m.steps.map((st, k) => ({ m, st, k, dark: run.dark[i] }))));
    // (a room he is not in holds still: there is nothing to time from outside it, so he goes in first)
    const rooms = (this.e.w5 as { rooms?: W5Rooms | null }).rooms;
    const steps = rooms ? all.filter(({ st }) => { const i = rooms.roomAt(st.x, st.y); return i < 0 || i === rooms.at; }) : all;
    const own = new Set(all.flatMap(({ st }) => [st.petal, st.bark]));
    const toward = (x: number, near: number): Pad => (x - p.x > near ? { right: true } : p.x - x > near ? { left: true } : {});
    const s = run.setting;
    const stays = (q: { st: MoonStep; dark: unknown }) => !q.dark && q.st.petal !== undefined && q.st.bark !== undefined;
    // (A HUMAN EYE, timingEye.ts, ENG-BOTS2: World 5's own levels. He watches a flower breathe once round, then goes on his own count of it)
    const eye = eyeOf(this), flower = (m: Moon) => `moon ${m.x}`;
    const there = (q: (typeof steps)[number], at: number): boolean => {
      if (q.dark) return q.k < (q.dark as { lit: number }).lit;
      if (stays(q)) return true;
      for (let u = at - MOON_HOP.before; u <= at + MOON_HOP.after; u += 0.1) if (!stepThere(q.st, q.m.phase, run.clock(q.m) + Math.max(0, u) + (eye?.err(flower(q.m)) ?? 0), q.m.turn ?? s)) return false;
      return true;
    };
    if (!p.grounded) {
      const r = this.moonRun;
      if (!r) return null;
      r.air = true;
      if (r.two) {
        // (up, again at the top of it, and the leaf held to where he is going: leapPad's thumb)
        const age = this.t - r.two.at, steer = toward(r.to.x, MOON_HOP.aim);
        if (!r.two.done && age >= r.two.second) { r.two.done = true; return { ...steer, jump: true, press: true }; }
        return { ...steer, ...(r.two.done || age < Math.min(LEAP.hold, r.two.second - 2 * DT) ? { jump: true } : {}) };
      }
      // (held while he has the way to go, or the height: a petal comes up as he comes)
      const top = r.to.st && r.to.m ? r.to.y - (r.to.st.petal !== undefined ? MOON5_STEP.rise * run.breath(r.to.m).up : 0) : r.to.y;
      return { ...toward(r.to.x, MOON_HOP.aim), ...(p.vy < 0 && (Math.abs(r.to.x - p.x) > 46 || p.y > top - 22) ? { jump: true } : {}) };
    }
    // (where he stands: a moon step or a floor, and the next place the way he goes)
    const here = plats.find((q) => !q.broken && q.type !== 'bouncy' && Math.abs(q.y - p.y) < 4 && p.x >= q.x - 12 && p.x <= q.x + q.width + 12);
    if (!here) return null;
    const lip = way > 0 ? here.x + here.width : here.x;
    const mine = steps.find((q) => q.st.petal === here.id || q.st.bark === here.id);
    const nextOf = (fromLip: number, y: number, not?: MoonStep) => steps
      .filter((q) => q.st !== not && (q.st.x - fromLip) * way > 0 && (q.st.x - (way * q.st.w) / 2 - fromLip) * way < 125 && Math.abs(q.st.y - y) < 90)
      .sort((a, b) => (a.st.x - b.st.x) * way)[0];
    // (the chain from here to the next place that stays)
    const chain: Array<(typeof steps)[number]> = [];
    let from = { lip, y: mine ? mine.st.y : here.y }, last = mine?.st, far: Platform | undefined;
    for (let k = 0; k < 8; k++) {
      const n = nextOf(from.lip, from.y, last);
      far = plats.find((q) => !q.broken && q.type === 'solid' && !own.has(q.id) && q !== here && ((way > 0 ? q.x : q.x + q.width) - from.lip) * way > -4 && ((way > 0 ? q.x : q.x + q.width) - from.lip) * way < 125 && Math.abs(q.y - from.y) < 100);
      if (!n) break;
      chain.push(n);
      if (stays(n)) break;
      from = { lip: n.st.x + (way * n.st.w) / 2, y: n.st.y };
      last = n.st;
    }
    // (STEP OFF, ENG-BOTS2 for DIRECT-59's rooms 4, 7 and 13: the last step leads to a floor over a plain hop, two jumps up, and he takes them off it
    //  at once, before it goes; or from a floor the only thing within the long leap is a step, and he leaps when it will be there)
    const long = MOON_SKILL.off && this.leapsHere() && !!this.e.skills?.has('glide');
    let high: Platform | undefined, leapTo: (typeof steps)[number] | undefined;
    if (long && !chain.length && far && this.webLeaf(far)) far = undefined; // (the web's leaf he has just come off is no way on)
    if (long && !far && (mine || chain.length) && !(chain.length && stays(chain[chain.length - 1]))) {
      const gapTo = (q: Platform) => ((way > 0 ? q.x : q.x + q.width) - from.lip) * way;
      high = plats.filter((q) => !q.broken && !q.soft && q.type === 'solid' && !own.has(q.id) && q !== here && gapTo(q) > -4 && gapTo(q) < MOON_OFF.gap && from.y - q.y >= 100 && from.y - q.y <= MOON_OFF.up).sort((a, b) => gapTo(a) - gapTo(b))[0];
    }
    if (long && !far && !mine && !chain.length && here.type === 'solid' && !here.soft && !this.webLeaf(here)) {
      leapTo = steps.filter((q) => { const g = (q.st.x - (way * q.st.w) / 2 - lip) * way; return !stays(q) && g >= 125 && leapable(g, here.y - q.st.y); }).sort((a, b) => (a.st.x - b.st.x) * way)[0];
      if (leapTo) chain.push(leapTo);
    }
    // (no moon step under him or next to come: his own way of hopping does it)
    if (!mine && !chain.length) { this.moonRun = null; return null; }
    if ((lip - p.x) * way > 420) return null;
    const run0 = Math.max(0, (lip - p.x) * way) / 285;
    // (a moment that carries him at a quick hop and at a slow one: his own varies)
    const ready = chain.every((q, k) => [MOON_HOP.quick, MOON_HOP.beat].every((beat) => there(q, run0 + (leapTo ? Math.abs(q.st.x - lip) / 285 : 0.55) + k * beat))) && (!eye || chain.map((q) => !!q.dark || stays(q) || eye.watched('moon', flower(q.m), breathOf(q.m.turn ?? s))).every(Boolean)); // (every flower before him watched at once: one after another, he stood a whole breath for each. ENG-BOTS2)
    const onTimed = !!mine && !stays(mine);
    if (!ready && !onTimed) {
      // (he waits a step back from the lip: still on bark, to and fro on a petal)
      this.moonRun = null;
      // (waiting for a flower to come round is not being stuck: 11 s a breath on Easy, and he watches one through first. For two breaths and a bit;
      //  a flower that has not let him go by then is a stop like any other. DIRECT-58's find, 5-8's kid on Easy, put past it in 8 plays of 12)
      const spot = `${here.id}`;
      if (this.flowerWait?.spot !== spot || this.t - this.flowerWait.last > 3) this.flowerWait = { spot, from: this.t, last: this.t, till: 0 };
      this.flowerWait.last = this.t;
      this.flowerWait.till = this.flowerWait.from + 2.2 * Math.max(...chain.map((q) => breathOf(q.m.turn ?? s)), 0);
      if (this.byFlower()) this.stillSpot = { until: this.t + DT };
      const at = here.width > 200 ? lip - way * 60 : here.x + here.width / 2;
      if (!here.soft) return toward(at, 14);
      return p.x > at + 8 ? { left: true } : p.x < at - 8 ? { right: true } : p.vx > 0 ? { right: true } : { left: true };
    }
    if (ready && !onTimed && !this.moonRun) this.moonRun = { to: { x: 0, y: 0, w: 0, st: null, m: null }, go: this.t + between(this.r, [0.02, 0.12]), air: false };
    if (this.moonRun && this.t < this.moonRun.go && !here.soft) return {};
    const n = chain[0];
    const to = n ? { x: n.st.x, y: n.st.y, w: n.st.w, st: n.st, m: n.m } : (far ??= high) ? { x: way > 0 ? far.x + 45 : far.x + far.width - 45, y: far.y, w: far.width, st: null, m: null } : null;
    if (!to) return null;
    this.moonRun = { to, go: this.moonRun?.go ?? this.t, air: false };
    const on: Pad = way > 0 ? { right: true } : { left: true };
    // (a wall just past the step, the side of the ledge it leads to, stops his body short of the lip: from there he hops too)
    const wall = MOON_SKILL.wall && plats.some((q) => q !== here && !q.broken && q.type === 'solid' && !own.has(q.id) && q.y < p.y - 14 && q.y + q.height > p.y - 60 && (way > 0 ? q.x - p.x : p.x - q.x - q.width) >= 0 && (way > 0 ? q.x - p.x : p.x - q.x - q.width) < 24);
    if ((lip - p.x) * way > MOON_HOP.lip && !wall) return on;
    if ((!n && high) || leapTo) {
      const key = `${Math.round(to.x)},${Math.round(to.y)}`, tries = this.offTries.get(key) ?? 0;
      this.offTries.set(key, tries + 1);
      this.moonRun.two = { at: this.t, second: this.secondPress(tries), done: false };
    }
    if (n && !onTimed && !n.dark && !stays(n)) eye?.went([...new Set(chain.filter((q) => !q.dark && !stays(q)).map((q) => flower(q.m)))]); // (every flower he counted on: ENG-BOTS2)
    return { ...on, jump: true, press: true };
  }
  /**
   * AMONG ROOMS HE TAKES THE SMALL STEPS (MOON_SKILL.steps; moonRow.test.ts 'a room up and back left' plants it off -> RED), on a stage that has
   * one-screen rooms, or a full leap on its way (a miss is a climb back out of the hollow under it). The traced way goes straight up where a second jump reaches: 150 px beside three ledges 70 px apart, or 120 px through a
   * bough at a landing whose steps lead round to it; and a child who does not trust that jump stood under it for good. Where the next floor on
   * his way is over a plain hop up (or the room turns back on itself: any step up) and plain hops lead to it by other floors, he goes by those;
   * where none do (he fell into a hollow), back by them to the last floor of his way. Under a thin one he hops up through it, a thick one from
   * beside it.
   */
  private roomSteps: { from: number; way: Platform[]; aim: number; up: boolean } | null = null;
  private roomPad(): Pad | null {
    // (down at a cloth's mouth or under it, the creep has him till he is out: a step taken here stood him up at the mouth, against the
    //  table's side, for good. ENG-BOTS2, wayOn.test.ts)
    if (((this.e.w5 as { rude?: { view: { under: number } } | null } | null | undefined)?.rude?.view.under ?? -1) >= 0) { this.roomSteps = null; return null; }
    const rooms = (this.e.w5 as { rooms?: W5Rooms | null } | null | undefined)?.rooms;
    const p = this.sim.p;
    // (DIRECT-56: where there are marked roots and no rooms the Claw's skill and the tide's know the way; the small steps took him back, over and over)
    if (!rooms && (this.sim.stage as { clawRoots?: readonly unknown[] }).clawRoots?.length) { this.roomSteps = null; return null; }
    if (!MOON_SKILL.steps || (!rooms && !this.leaps.some((q) => p.x > Math.min(q.x0, q.x1) - LEAP.most && p.x < Math.max(q.x0, q.x1) + LEAP.most)) || rooms?.crowd || p.climbing || p.hanging || p.isVineSwinging) { this.roomSteps = null; return null; }
    const r = rooms?.row.rooms[rooms.at];
    const toward = (x: number, near: number): Pad => (x - p.x > near ? { right: true } : p.x - x > near ? { left: true } : {});
    const run = this.roomSteps;
    if (!p.grounded) return run?.up ? { ...toward(run.aim, 8), ...(p.vy < 0 ? { jump: true } : {}) } : null;
    const F = ROOM_HOP, P = this.prog.pts;
    // (a step that comes and goes is no plain floor: moonPad times those, and where his way goes on by one, this leaves him to it)
    const steps = ((this.e.w5 as { moon?: W5Moon | null } | null | undefined)?.moon?.moons ?? []).flatMap((m) => m.steps), timed = new Set(steps.flatMap((q) => [q.petal, q.bark]));
    const stays = new Set(steps.flatMap((q) => (q.petal !== undefined && q.bark !== undefined ? [q.petal, q.bark] : [])));
    const onStep = (q: { x: number; y: number }) => steps.some((st) => Math.abs(q.x - st.x) <= st.w / 2 + 4 && Math.abs(q.y - st.y) < MOON5_STEP.rise + 4);
    // (a floor under the room's own foot is no floor of his: down on it is a miss, and back to the door. Nor is a web's leaf: it folds, and padBot
    //  times it. Taken for a step, he hopped at a shut one eight times running. ENG-BOTS2, for DIRECT-59's rooms 11 and 12)
    const leaves = new Set(((this.e.w5 as { web?: { groups: ReadonlyArray<{ pads: ReadonlyArray<{ plat: number }> }> } | null } | null | undefined)?.web?.groups ?? []).flatMap((g) => g.pads.map((q) => q.plat)));
    const plats = this.sim.platforms.filter((q) => !q.broken && !(r && q.y > r.bottom) && !leaves.has(q.id) && (stays.has(q.id) || (!q.soft && !timed.has(q.id))) && q.type === 'solid' && q.x < p.x + F.near && q.x + q.width > p.x - F.near && q.y > p.y - F.near && q.y < p.y + F.down);
    const here = plats.find((q) => q.id === this.sim.standingOn);
    if (!here) return null;
    const hosts = (f: Platform, q: { x: number; y: number }) => Math.abs(f.y - q.y) < 3 && q.x >= f.x && q.x <= f.x + f.width;
    // (up on a floor his way goes on from, by another road than the traced one: his place on the way is there now, however far along that
    //  floor he came up. Left behind, it called him back down, and he hopped at the room's side)
    const cur = P[this.prog.cur];
    if (cur && cur.y - here.y > 60) {
      const k = P.findIndex((q, i) => i > this.prog.cur && i < this.prog.cur + 90 && hosts(here, q));
      if (k > 0) this.prog.ahead(k);
    }
    // (the steps under way: from each floor of them on to the next)
    if (run && run.from !== here.id) this.roomSteps = run.way[0]?.id === here.id && run.way.length > 1 ? { from: here.id, way: run.way.slice(1), aim: 0, up: false } : null;
    else if (run?.up) this.roomSteps = { ...run, up: false };
    if (!this.roomSteps) {
      // (on the way's floor but far from where the way goes on, he walks there)
      const on = P[this.prog.cur];
      if (on && hosts(here, on) && Math.abs(on.x - p.x) > 160) return toward(on.x, 20);
      const floors: Platform[] = [], add = (i: number) => { const f = P[i] && plats.find((q) => q !== here && hosts(q, P[i])); if (f && !floors.includes(f)) floors.push(f); };
      for (let i = this.prog.cur; i < this.prog.cur + 60 && P[i]; i++) {
        if (!floors.length && onStep(P[i]) && !hosts(here, P[i])) return null;
        add(i);
      }
      const next = floors[0], turns = !!r && (r.out.x < r.door.x || !!r.out.up);
      if (!next || here.y - next.y <= (turns ? F.step : F.tall)) return null;
      const ahead = floors.length;
      for (let i = this.prog.cur - 1; i > Math.max(0, this.prog.cur - 60); i--) add(i);
      const gap = (a: Platform, b: Platform) => Math.max(0, b.x - a.x - a.width, a.x - b.x - b.width);
      const back = new Map<Platform, Platform | null>([[here, null]]), line = [here];
      while (line.length) {
        const a = line.shift()!;
        for (const b of plats) if (!back.has(b) && a.y - b.y <= F.up && b.y - a.y <= F.down && gap(a, b) <= F.gap) { back.set(b, a); line.push(b); }
      }
      // (or up onto a moon step that is always there, the one nearest the floor he wants: from it moonPad has him)
      const step = plats.filter((f) => stays.has(f.id) && f !== here && back.has(f) && here.y - f.y > F.step && f.y > next.y).sort((a, b) => a.y - b.y)[0];
      const to = back.has(next) ? next : step ?? floors.slice(ahead).find((f) => back.has(f) && here.y - f.y > F.step);
      if (!to) {
        // (nothing but a vine leads up there: he walks to its foot. The traced climb slants from the foot to where the way goes on above,
        //  and he turned back under the slant 78 px short of the vine)
        const v = this.sim.vines.find((q) => q.vineType !== 'swing_liana' && !q.isSwingingVine && !q.off && Math.abs(q.x - p.x) < 300 && q.x > here.x && q.x < here.x + here.width && q.bottomY > p.y - 60 && q.topY < next.y + 40);
        return v && Math.abs(v.x - p.x) > 14 ? toward(v.x, 14) : null;
      }
      const way: Platform[] = [];
      for (let q: Platform | null | undefined = to; q && q !== here; q = back.get(q)) way.unshift(q);
      this.roomSteps = { from: here.id, way, aim: 0, up: false };
    }
    const to = this.roomSteps!.way[0], thin = to.height < 50, lo = Math.max(here.x + 14, to.x + 24), hi = Math.min(here.x + here.width - 14, to.x + to.width - 24);
    const aim = Math.max(to.x + 24, Math.min(to.x + to.width - 24, p.x));
    // (up through a thin one from under it; else from the lip, or from beside a thick one)
    if (thin && lo <= hi && to.y < here.y) {
      const at = Math.max(lo, Math.min(hi, p.x));
      if (Math.abs(at - p.x) > 6) return toward(at, 6);
      this.roomSteps = { ...this.roomSteps!, aim: at, up: true };
      return { jump: true, press: true };
    }
    const dir = to.x + to.width / 2 >= p.x ? 1 : -1, near = dir > 0 ? to.x : to.x + to.width, lip = dir > 0 ? here.x + here.width : here.x;
    const on: Pad = dir > 0 ? { right: true } : { left: true };
    // (level with it, or down to it, and touching: he walks)
    if (to.y >= here.y - 4 && Math.abs(near - lip) < 4) return on;
    const from = dir > 0 ? Math.min(lip - 14, near - 40) : Math.max(lip + 14, near + 40);
    if ((from - p.x) * dir > 6) return on;
    this.roomSteps = { ...this.roomSteps!, aim: dir > 0 ? Math.max(aim, to.x + 30) : Math.min(aim, to.x + to.width - 30), up: true };
    return { ...on, jump: true, press: true };
  }
  /** LEAP_SKILL: the leaps on his traced way (from a lip to where it lands), and the one he is on: when he left (his clock), when his second
   *  press comes (s after), whether it has, and the way */
  private leaps: Array<{ x0: number; y0: number; x1: number; y1: number }> = [];
  private leap: { q: { x0: number; y0: number; x1: number; y1: number }; dir: -1 | 1; at: number; second: number; two: boolean; back: boolean; since: number } | null = null;
  private leapFrom: object | null = null;
  private leapTries = 0;
  /** LEAP_SKILL is on for this stage: a hand-laid one, from World 5 on */
  private leapsHere(): boolean {
    return LEAP_SKILL.on && !!(DIRECT_LEVELS as Record<string, unknown>)[this.id] && (this.sim.stage.config as { worldIndex: number }).worldIndex >= LEAP_SKILL.from;
  }
  private leapsOf(segs: ReadonlyArray<{ kind: string; x0: number; y0: number; x1: number; y1: number }>): void {
    this.leaps = this.leapsHere()
      ? segs.filter((s) => (s.kind === 'glide' || s.kind === 'presumed') && Math.abs(s.x1 - s.x0) >= LEAP.least && Math.abs(s.x1 - s.x0) <= LEAP.most).map(({ x0, y0, x1, y1 }) => ({ x0, y0, x1, y1 }))
        .filter((q) => { const f = this.sim.platforms.find((g) => Math.abs(g.y - q.y0) < 4 && q.x0 >= g.x - 4 && q.x0 <= g.x + g.width + 4); return !!f && this.leapOver(q, this.lipOf(f, q.x1 > q.x0 ? 1 : -1)); })
      : [];
  }
  /** the lip he leaves floor `f` from, over any floor that goes on level from it (the traced leap starts where he came onto the ledge) */
  private lipOf(f: Platform, dir: -1 | 1): number {
    const end = (g: Platform) => (dir > 0 ? g.x + g.width : g.x);
    let lip = end(f), more: Platform | undefined;
    while ((more = this.sim.platforms.find((g) => !g.broken && g.type === 'solid' && Math.abs(g.y - f.y) < 2 && g.x <= lip + 1 && g.x + g.width >= lip - 1 && (end(g) - lip) * dir > 1))) lip = end(more);
    return lip;
  }
  /** from that lip it is within the leap's reach, nothing tall stands in it and nothing that comes and goes carries him over instead (leap.ts) */
  private leapOver(q: { y0: number; x1: number; y1: number }, lip: number): boolean {
    const a = { x: lip, y: q.y0 }, b = { x: q.x1, y: q.y1 };
    return leapable(Math.abs(b.x - a.x), a.y - b.y) && !tallBetween(this.sim.platforms, a, b) && !carriedOver(this.sim.stage, a, b);
  }
  /**
   * THE LEAPS ON A WAY THAT IS LAID, not traced (a level of rooms gives its own: 5-9). The tracer names them; a laid way is only points, so he knew
   * of none, and took 5-9's last leap as any second jump: short, down to the foot of the room, the whole tune again, 158 s and not one miss to
   * show for it. A leap is where the way leaves one floor and next comes to another across a gap only the leaf crosses, with nothing laid in it to
   * carry him (a web's leaf, a moonflower's step, a cookie). ENG-BOTS2
   */
  private laidLeaps(way: ReadonlyArray<{ x: number; y: number }>): Array<{ kind: string; x0: number; y0: number; x1: number; y1: number }> {
    if (!this.leapsHere()) return [];
    const w5 = this.e.w5 as { moon?: W5Moon | null; web?: { groups: ReadonlyArray<{ pads: ReadonlyArray<{ x: number; y: number; plat: number }> }> } | null } | null | undefined;
    const steps = (w5?.moon?.moons ?? []).flatMap((m) => m.steps), pads = (w5?.web?.groups ?? []).flatMap((g) => g.pads);
    const come = new Set([...steps.flatMap((q) => [q.petal, q.bark]), ...pads.map((q) => q.plat)]), there = [...steps, ...pads];
    const floors = this.sim.platforms.filter((q) => q.type === 'solid' && !come.has(q.id));
    const out: Array<{ kind: string; x0: number; y0: number; x1: number; y1: number }> = [];
    let from: Platform | null = null, over = false;
    for (const q of way) {
      const f = floors.find((o) => Math.abs(o.y - q.y) < 3 && q.x >= o.x && q.x <= o.x + o.width);
      if (!f) { over ||= there.some((o) => Math.hypot(o.x - q.x, o.y - q.y) < 40); continue; }
      if (from && f !== from && !over) {
        const d = f.x > from.x ? 1 : -1, x0 = d > 0 ? from.x + from.width : from.x, x1 = d > 0 ? f.x : f.x + f.width;
        // (a cookie, a crumbling step or a cap in the gap is there to carry him: that is the easy way, and he takes it)
        const carried = this.sim.platforms.some((o) => o.type !== 'solid' && o.x < Math.max(x0, x1) && o.x + o.width > Math.min(x0, x1) && o.y > Math.min(from!.y, f.y) - 60 && o.y < Math.max(from!.y, f.y) + 100);
        if (!carried && (x1 - x0) * d >= LEAP.least && leapable((x1 - x0) * d, from.y - f.y)) out.push({ kind: 'glide', x0, y0: from.y, x1, y1: f.y });
      }
      from = f; over = false;
    }
    return out;
  }
  /** when his second press comes in a leap (s after the first), the `tries`th time he makes it */
  private secondPress(tries: number): number {
    const slip = this.who.dbl2Q ? drawQ(this.r, this.who.dbl2Q, 3 * DT) - LEAP.top : (this.r() + this.r() + this.r() + this.r() - 2) * Math.sqrt(3) * (this.who.name === 'KID' ? LEAP.err.KID : LEAP.err.ADULT);
    return Math.max(3 * DT, LEAP.top + slip * 0.5 ** tries);
  }
  /** this floor is a leaf of a web (it folds: padBot's) */
  private webLeaf(q: Platform): boolean {
    return !!(this.e.w5 as { web?: { groups: ReadonlyArray<{ pads: ReadonlyArray<{ plat: number }> }> } | null } | null | undefined)?.web?.groups.some((g) => g.pads.some((o) => o.plat === q.id));
  }
  private leapPad(): Pad | null {
    if (!this.leaps.length) return null;
    const p = this.sim.p, L = this.leap;
    // (the leaf is his by now, taught worlds ago: no line on this stage need name it first, as leafKnown asks)
    // (nor in open water: he has come down in it, and it is never `grounded`; he hung there steering for the leap's end till the mud had him, 6-62, ENG-W6A)
    if (p.climbing || p.hanging || p.isVineSwinging || p.swim || !this.e.skills?.has('glide')) { this.leap = null; return null; }
    const on = (d: -1 | 1): Pad => (d > 0 ? { right: true } : { left: true });
    if (!p.grounded) {
      if (!L || L.at < 0) return null;
      const age = this.t - L.at, over = (p.x - L.q.x1) * L.dir;
      const steer: Pad = over < 30 ? on(L.dir) : over > 60 ? on(-L.dir as -1 | 1) : {};
      if (!L.two && age >= L.second) { L.two = true; return { ...steer, jump: true, press: true }; }
      return { ...steer, ...(L.two || age < Math.min(LEAP.hold, L.second - 2 * DT) ? { jump: true } : {}) };
    }
    // (down again, or set back at a door: whatever that was is over)
    if (L && L.at >= 0) { if (this.t - L.at < 3 * DT) return { ...on(L.dir), jump: true }; this.leap = null; }
    const here = this.sim.platforms.find((q) => q.id === this.sim.standingOn);
    if (!here) return null;
    const q = this.leaps.find((s) => Math.abs(here.y - s.y0) < 4 && s.x0 >= here.x - 4 && s.x0 <= here.x + here.width + 4);
    if (!q) return null;
    const dir: -1 | 1 = q.x1 > q.x0 ? 1 : -1, lip = this.lipOf(here, dir), left = (lip - p.x) * dir;
    if (left > 300 || !this.leapOver(q, lip)) return null;
    // (a few steps back, as far as the ledge and a room's side let him)
    const run = Math.min(LEAP.run, here.width - 44);
    // (one he meant at another lip and never made, the bough gone from under him first, is forgotten: kept, he steered this one for the old far side,
    //  turned back in the air and fell. DIRECT-55's find and cure, 5-5's last dare)
    if (this.leap && this.leap.q !== q) this.leap = null;
    this.leap ??= { q, dir, at: -1, second: 0, two: false, back: left < run * 0.6 && p.vx * dir < 200, since: this.t };
    const me = this.leap;
    // (something stands behind him, a parked trolley: he goes from where he is)
    if (me.back) { if (left < run && !(this.t - me.since > 0.4 && Math.abs(p.vx) < 5)) return on(-dir as -1 | 1); me.back = false; }
    if (left > LEAP.lip) return on(dir);
    // (a tier bot presses as the testers of its tier did, dbl2Q, their own spread; the kid and the adult miss the top by `err`. A leap he has missed he
    //  times better: each miss halves the error)
    this.leapTries = this.leapFrom === q ? this.leapTries + 1 : 0;
    this.leapFrom = q;
    Object.assign(me, { at: this.t, second: this.secondPress(this.leapTries) });
    return { ...on(dir), jump: true, press: true };
  }
  // ── /ENG-W5H ──

  private pad(): Pad {
    eyeOf(this); // (ENG-BOTS2: his count of the timed pieces is kept up every frame, a miss seen as it happens)
    const held = this.softPad();
    if (held) return this.thumbOn(held);
    const rings = ringsBotStep(this); if (rings) { if (rings.wait) this.stillSpot = { until: this.t + DT }; return this.thumbOn(rings.pad); } // rings, then up (ringsSkill.ts, ENG-W6A)
    const glow = firefliesBotStep(this); if (glow) { if (glow.wait) this.stillSpot = { until: this.t + DT }; return this.thumbOn(glow.pad); } // fireflies and pod-lanterns (firefliesSkill.ts, ENG-W6LIGHTS)
    const v = vBotStep(this); if (v) { if (v.wait) this.stillSpot = { until: this.t + DT }; return this.thumbOn(v.pad); } // the V under him (vSkill.ts, ENG-W6A)
    const claw = clawBotStep(this); if (claw) { if (claw.wait) this.stillSpot = { until: this.t + DT }; return this.thumbOn(claw.pad); } // the Claw's marked roots (clawSkill.ts, ENG-W6CLAW)
    const roof = roofBotStep(this); if (roof) { if (roof.wait) this.stillSpot = { until: this.t + DT }; return this.thumbOn(roof.pad); } // the roof leaf (roofLeafSkill.ts, ENG-W6LEAF)
    const light = notIn(this) ? null : lightBotStep(this); if (light) { if (light.wait) this.stillSpot = { until: this.t + DT }; return this.thumbOn(light.pad); } // light on gray water (lightSkill.ts, ENG-W6A)
    const lunch = basketBotStep(this); if (lunch) { if (lunch.wait) this.stillSpot = { until: this.t + DT }; return this.thumbOn(lunch.pad); } // two in one basket (basketSkill.ts, ENG-W6BASKET)
    const mud = mudBotStep(this); if (mud) return this.thumbOn(mud); // soft mud (mudSkill.ts, ENG-W6MUD)
    const tide = tideBotStep(this); if (tide) { if (tide.wait) this.stillSpot = { until: this.t + DT }; return this.thumbOn(tide.pad); } // water that moves, and the wheels that move it (tideSkill.ts, ENG-W6TIDE)
    const ways = waysBotStep(this); if (ways) { this.rudeUntil = this.t + 1; if (ways.wait) this.stillSpot = { until: this.t + DT }; return this.thumbOn(ways.pad); } // the tower with two ways up (waysSkill.ts, ENG-BOTS2)
    const herd = herdBotStep(this); if (herd) { if (herd.wait) this.stillSpot = { until: this.t + DT }; return this.thumbOn(herd.pad); } // the neighbours' backs and the herd (herdSkill.ts, ENG-W6HERD)
    const pic = pictureBotStep(this) ?? chairBotStep(this) ?? fireBotStep(this); if (pic) { this.rudeUntil = this.t + 1; if (pic.wait) this.stillSpot = { until: this.t + DT }; return this.thumbOn(pic.pad); } // a carving he goes into, and the chairs that come of it (pictureSkill.ts, chairSkill.ts, ENG-W6LIGHTS)
    const moon = this.moonPad(); // ENG-W5H
    if (moon) return this.thumbOn(moon); // ENG-W5H
    const step = this.roomPad(); // ENG-W5H
    if (step) return this.thumbOn(step); // ENG-W5H
    const leap = this.leapPad(); // ENG-W5H
    if (leap) return this.thumbOn(leap); // ENG-W5H
    const bloom = this.bloomPad();
    if (bloom) return this.thumbOn(bloom);
    const wait = this.trolleyPad();
    if (wait) return this.thumbOn(wait);
    const up = this.ladderPad(); if (up) { this.webOn = false; return this.thumbOn(up); } // ENG-W5C
    const web = padBotStep(this); this.webOn = !!web; if (web) { if (web.wait) this.stillSpot = { until: this.t + DT }; return this.thumbOn(web.pad); } // the web skills (padBot.ts, ENG-W5E)
    const drop = this.dropPad(); // (ENG-W5D)
    if (drop) return this.thumbOn(drop);
    const dare = treeOf(this) ? null : dareBotStep(this); this.dareWait = !!dare?.wait; if (dare) { if (dare.wait) this.stillSpot = { until: this.t + DT }; return this.thumbOn(dare.pad); } // [ENG-W5F] 5-5's posts and steam (dareBot.ts)
    const rude = rudeBotStep(this); if (rude) { this.rudeUntil = this.t + 1; this.stillSpot = { until: this.t + DT }; return this.thumbOn(rude); } // World 5's rude pieces (rudeBot.ts, ENG-W5G)
    const net = treeOf(this) ? null : netBotStep(this); if (net) { if (net.wait) this.stillSpot = { until: this.t + DT }; return this.thumbOn(net.pad); } // the net skills (netBot.ts, ENG-45A)
    this.fuseWaiting = THREAD_SKILL.fuseWait && this.fuseHold();
    if (this.fuseWaiting) return this.thumbOn({});
    const hum = HUM_SKILL.keepBeat ? this.humHold() : null;
    this.humWaiting = !!hum;
    if (hum) return this.thumbOn(hum);
    this.leafWant = false;
    this.figTap = false;
    this.rollHeld = false;
    this.steady = false;
    this.railWaiting = false;
    this.diveWaiting = false;
    this.rootHeld = false;
    const intended = this.intend();
    if (TRACE_FRAMES) this.meantPad = intended;
    const want = this.rollHeld || this.steady || this.runnerAhead() ? intended : this.rhythm(intended);
    const out = this.figTap ? this.tapped(want) : this.thumbify(want);
    this.glowSteer(out);
    this.liftHold(out);
    this.wakeSteer(out);
    this.softSteer(out);
    this.chairLook(out); // ENG-W5C
    this.wasOnTrunk = !!this.sim.p.climbing;
    // (the leaf as a thumb opens it, "Flick up, keep your thumb on the glass": Jump held only begins with a flick (realPlay.ts jumpHold, the
    //  touch layer's rule on both drivers), so a leaf hold his thumb is not already keeping from a press starts with his press: off a lip
    //  he walked off, or in the air after letting go, a flick (his air jump if he has one, as on the glass) and then the hold. ENG-WIND j2)
    // (only over a real drop (overDeep): no thumb flicks for a leaf over a floor he is about to land on, and a flick just off a vine or a
    //  ledge is spent as his jump. Mid-hop, with his own second flick still to come, the leaf's flick IS that second flick (on the glass a
    //  hold before it opens nothing): it comes now and is not pressed again. 4-2's four new rescues, ENG-WIND j2 day: flicks spent there)
    // (inside a lift (a spray or warm air), whatever the depth: the leaf is how it carries him up, and a lift can stand over a shallow
    //  basin: 4-2's way-back spray door, 60 over its basin, every bot rescued there, ENG-WIND job 3)
    if (this.leafWant && out.jump && !out.press && !this.jumpOn && (this.overDeep() || this.inLift())) {
      out.press = true;
      if (this.jump && this.jump.kind === 'double' && !this.jump.pressed2) this.jump.pressed2 = true;
    }
    // (let go of the leaf in a wake (wakeSteer): his thumb stays off the glass while he is still in rising air)
    if (this.t < this.foldUntil && this.inLift()) { out.jump = false; out.press = false; }
    if (out.press) this.lastPress = this.t;
    return this.thumbOn(out);
  }

  /** he wants the leaf this frame (LEAF_HOLD, liftHold): its hold starts with a press if his thumb is not keeping Jump already */
  private leafWant = false;
  /** his thumb keeps Jump held (realPlay.ts jumpHold over his pads) */
  private jumpOn = false;
  private thumbOn(out: Pad): Pad {
    this.jumpOn = jumpHold(this.jumpOn, out);
    return out;
  }

  /**
   * RIDING WARM AIR (World 4's spray and mist updrafts, w4Play.ts inUpdraft; ENG-42A P8): told of the leaf, in the air inside a lift, he
   * keeps his thumb on the glass so the leaf stays open and the lift carries him up (LEAF_HOLD lets go as the lift slows his fall, and the
   * leaf folded and opened again at the column's foot: 4-86's spray, every tier "fell back down from here" at its wall). While it lifts he
   * leaves the stick alone unless the way on is level with him or under him: then his steer stands, and he drifts off onto it
   */
  /**
   * BACK OUT OF A SOFT PIT (ENG-42A P8; 4-2's moss hollows: "a miss lands soft on the moss, and a vine on the near wall climbs him back
   * up"): told of the leaf, down on a floor with the way on (the route's next point) BACK_OUT.deep or more over him, and a climb from his
   * floor up to a ledge in the stretch he is shut in (backStretch; behind him, at the pit's near wall), he walks back to it, climbs it, steps off onto that ledge
   * and goes on from there (he tries the gap again). He stood at the pit's far wall till the rescue. Read only by a bot that knows the
   * leaf, so no stage before the leaf moves
   */
  private backOutStep(p: PlayerState): Pad | null {
    const side = (d: -1 | 1): Pad => (d > 0 ? { right: true } : { left: true });
    const b = this.backOut;
    if (b) {
      if (this.t - b.t0 > BACK_OUT.give) { this.backOut = null; return null; }
      // (walking back along his floor to the climb takes him off the way overhead (far, Progress.under), and each half second of it was
      //  a fall back to the off-route rewind: 4-9's ring zone, its vine 741 px behind, rescued him mid-walk, ENG-BOTS1 job 1. It is a
      //  person's retry, as pitWayBack's is; its own loop guard (backOutAt) ends one that never gets him further)
      this.offRoute = 0;
      if (b.phase === 'walk') {
        // (the give runs again from his hands on the climb: the walk back across a long stretch is not the climb's time)
        if (p.climbing) { b.phase = 'climb'; b.t0 = this.t; }
        else if (Math.abs(p.x - b.x) > BACK_OUT.at) return side(b.x > p.x ? 1 : -1);
        else return { up: true };
      }
      if (b.phase === 'climb') {
        // (he leans to the ledge he is climbing to: with a stick held at the top the vault goes the way it is held (engine.ts, Natural
        //  Exit A). He walked back to this climb from the ledge's side, and the kid's and the adult's late lift-off re-arms every frame
        //  (thumbify), so that walk's steer was held all the way up and threw him off the climb's far side, back down to its foot: the
        //  tower's moves toy, x 4141, three times, rescued; 4-9 kid Normal 8. The steer to the ledge came only after the vault: ENG-BOTS2)
        if (p.climbing) return { up: true, ...side(b.ledge) };
        b.phase = 'off';
      }
      // (off the top: onto the ledge, then he is back on it and goes on)
      if (p.grounded && Math.abs(p.y - b.top) < 4) { this.backOut = null; this.backOuts++; return null; }
      if (p.grounded && p.y > b.top + 40) { this.backOut = null; return null; }
      return side(b.ledge);
    }
    if (!this.leafKnown() || !p.grounded || p.climbing) return null;
    const tgt = this.prog.target(p);
    if (!tgt || p.y - tgt.y < BACK_OUT.deep) return null;
    // (either side: his route's next point can sit just behind him at the pit's far wall, 4-85 middle Normal 2 x 2341 under 2338. Any
    //  climb he can walk to on his own floor, the nearest first: the stretch he is shut in, never past a wall he cannot jump, which a
    //  person sees as the zone's end. A flat 500 px left 4-9's ring zones' vines out of his reach, ENG-BOTS1 job 1)
    const [lo, hi] = this.backStretch(p);
    let best: { v: Vine; q: Platform } | null = null;
    for (const v of this.sim.vines) {
      if (v.vineType !== 'tree_climb' || (v as { off?: boolean }).off || Math.abs(v.bottomY - p.y) > 14 || p.y - v.topY < BACK_OUT.deep) continue;
      if (v.x < lo || v.x > hi || (best && Math.abs(v.x - p.x) >= Math.abs(best.v.x - p.x))) continue;
      // (the ledge at its top, beside it)
      const q = this.sim.platforms.find((o) => !o.broken && Math.abs(o.y - v.topY) < 3 && v.x >= o.x - BACK_OUT.ledge && v.x <= o.x + o.width + BACK_OUT.ledge);
      if (q) best = { v, q };
    }
    if (!best) return null;
    const { v, q } = best;
    // (the same climb back `tries3` times, no further on: a loop, as the same pit three times is (pitWayBack); he is put past it. The
    //  clock holds while he backs out (a person's retry), so without this a jump he always misses was tried to the cap)
    const n = (this.backOutAt.get(v.x) ?? 0) + 1;
    this.backOutAt.set(v.x, n);
    if (n >= this.tries3) {
      this.backOutAt.delete(v.x);
      const note = { x: Math.round(p.x), y: Math.round(p.y), t: +this.t.toFixed(1), dur: 0, what: `backed out by the climb at x ${Math.round(v.x)} ${n} times`, step: null, dip: null, puzzle: false, rescued: true };
      this.stuck.push(note);
      if (!this.rescue(note)) this.end = 'stranded';
      return null;
    }
    this.backOut = { x: v.x, top: v.topY, bottom: v.bottomY, ledge: q.x + q.width / 2 > v.x ? 1 : -1, phase: 'walk', t0: this.t };
    return side(v.x > p.x ? 1 : -1);
  }

  /** the stretch of floor he is shut in where he stands (backOutStep): each way, to the end of the floor he walks on (over every seam,
   *  ledgeEnds) or to the first wall rising from it over a double's rise (DOUBLE_RISE: a face he cannot jump), whichever comes first */
  private backStretch(p: { x: number; y: number }): [number, number] {
    const end = (d: -1 | 1): number => {
      let x = this.ledgeEnds(p, d)?.run ?? p.x;
      for (const o of this.sim.platforms) {
        if (o.broken || o.y > p.y - (DOUBLE_RISE + 10) || o.y + o.height < p.y - 10) continue;
        const face = d > 0 ? o.x : o.x + o.width;
        if ((face - p.x) * d >= 0 && (face - x) * d < 0) x = face;
      }
      return x;
    };
    return [end(-1), end(1)];
  }

  /** he has been told of the leaf and has it (LEAF_HOLD, LEAF_LOW) */
  private leafKnown(): boolean {
    const e = this.e as unknown as { skills?: { has: (k: string) => boolean } };
    return this.learned.has('glide') && !!e.skills?.has('glide');
  }

  /** over a deep drop (the nearest floor under him LEAF_DEEP or more below his feet, or none): told "keep your thumb on the glass", he
   *  keeps Jump held from the press on, as the lesson says, never a short flick let go and the leaf found again at LEAF_HOLD's age (4-84's
   *  kid let go at 0.12 s, opened the leaf at 0.43 s and came down 50 px under the far side, ENG-42A P8) */
  private overDeep(): boolean {
    const p = this.sim.p;
    let below = Infinity;
    for (const q of this.sim.platforms) if (!q.broken && q.x <= p.x && q.x + q.width >= p.x && q.y >= p.y - 1) below = Math.min(below, q.y - p.y);
    // (a moss run's surface under him is ground he comes down on, as a floor is: over a slope he is not over a drop. Read as a drop, the
    //  leaf's flick off the moss's run-up was spent as his second jump and set him down a rock's window late: 4-41 middle Easy seed 1, once
    //  the leaf was his from the start (taughtBefore), ENG-47B)
    for (const m of (this.e as unknown as { mossPaths?: MossPath[] }).mossPaths ?? []) {
      if (p.x < m.x0 || p.x > m.x1) continue;
      const y = mossAt(m, mossS(m, p.x)).y;
      if (y >= p.y - 1) below = Math.min(below, y - p.y);
    }
    return below >= LEAF_DEEP;
  }

  /** over the floor he means to land on (job 6): no deep drop under him, and that floor carries his way on */
  private leafDrop(): boolean {
    return !this.overDeep() && this.fallsOntoWay();
  }

  /** a plain fall from here lands him on his way on (SKILLS.leafStepOff): the nearest floor under him, and the route's next points (within
   *  LEAF_STEP px of him along x) lie on its top. A pit's floor under a gap is not on the route: the way on is across it */
  private fallsOntoWay(): boolean {
    const p = this.sim.p;
    let under: Platform | null = null;
    for (const q of this.sim.platforms) if (!q.broken && q.x <= p.x && q.x + q.width >= p.x && q.y >= p.y - 1 && (!under || q.y < under.y)) under = q;
    if (!under) return false;
    const pts = this.prog.pts;
    for (let i = this.prog.cur; i < pts.length; i++) {
      const r = pts[i];
      if (Math.abs(r.x - p.x) > LEAF_STEP) break;
      if (Math.abs(r.y - under.y) <= 4 && r.x >= under.x && r.x <= under.x + under.width) return true;
    }
    return false;
  }

  /** his leaf is open now (engine.ts glide: held Jump on a fall): he keeps it held to the ground (LEAF_HOLD) */
  /** pressed and held at a lip over a gap (rideMoss): kept held to the ground, the leaf open over the gap */
  private mossLeaf = false;
  /** a rock's jump held until (game time, s): rideMoss */
  private mossHoldTill = -1;

  /**
   * RIDING THE MOSS (ENG-47A piece 1's bot skill). On a slope he presses nothing (left and right do nothing there; the slope is his
   * speed). Stopped, or at walking pace, on level moss (a rest pool) he walks the way on. At a LIP (the step that throws him off the run)
   * with a drop under the throw deeper than LEAF_DEEP, a bot told of the leaf presses Jump there and keeps it held to the ground, as the
   * lesson says ("flick up, then keep your thumb on the glass"); one not told rides off. At a lip where a jump comes down on a ledge with
   * pickups still lying on it (the HIGH ROAD, ENG-47A piece 2: he sees the petals up there), he presses Jump at the lip and holds it.
   * Null off the moss and not in a lip's flight.
   */
  private rideMoss(fdir: -1 | 1): Pad | null {
    const e = this.e as unknown as { mossRide?: MossRide | null; mossPaths?: MossPath[]; easy?: boolean };
    const p = this.sim.p;
    // (a rock's jump: the thumb kept on the glass a moment, a full jump: a tap's short hop does not clear a rock lying on the slope)
    if (this.t < this.mossHoldTill && !p.grounded && !p.climbing && !p.hanging) return { jump: true };
    if (this.mossLeaf) {
      if (p.grounded || p.climbing || p.hanging) this.mossLeaf = false;
      else return { jump: true, ...(p.vx > 20 ? { right: true } : p.vx < -20 ? { left: true } : {}) };
    }
    const r = e.mossRide, paths = e.mossPaths;
    if (!r || !paths) return null;
    this.jump = null;
    // (a rock across the slope ahead, its shadow seen or the rock down: a tap as it comes within MOSS_ROCK_JUMP of him, ENG-47A piece 4)
    const rocks = (this.e as unknown as { pieces?: Array<{ kind: string; rocksNow?: (t: number, easy: boolean) => Array<{ x: number; phase: string; hit: boolean }> }> }).pieces?.find((k) => k.kind === 'moss')?.rocksNow?.(this.sim.t, !!e.easy) ?? [];
    for (const k of rocks) {
      if (k.hit || !(k.phase === 'warn' || k.phase === 'fall' || k.phase === 'lie')) continue;
      const tta = (k.x - p.x) / (p.vx || 1e-9);
      if (tta >= MOSS_ROCK_JUMP[0] && tta <= MOSS_ROCK_JUMP[1]) { this.mossHoldTill = this.t + MOSS_ROCK_HOLD; return { press: true, jump: true }; }
    }
    const here = mossAt(paths[r.run], r.s);
    // (the next step on a copy: does it throw him?)
    const next = mossStep(paths, { ...r }, { dir: 0, easy: !!e.easy }, DT);
    // (the high road: a lip a few steps ahead, and a jump from here comes down on the ledge: pressed on the run-up, where the jump is
    //  still a full one; from the crest's own arc it falls short)
    let soon = false;
    { const c = { ...r }; for (let k = 0; k < 4 && !soon; k++) soon = mossStep(paths, c, { dir: 0, easy: !!e.easy }, DT).kind === 'air'; }
    if (soon && this.highRoad(paths, r, !!e.easy)) {
      this.mossLeaf = true;
      this.lastPress = this.t;
      return { press: true, jump: true };
    }
    if (next.kind === 'air' && this.leafKnown()) {
      const lx = next.x + Math.sign(next.vx) * 60;
      let below = Infinity;
      for (const q of this.sim.platforms) if (!q.broken && q.x <= lx && q.x + q.width >= lx && q.y >= next.y - 1) below = Math.min(below, q.y - next.y);
      // (a moss run under the throw is ground he comes down on, as a floor is: a fork's inner lip, the run carrying on below it, is no lip
      //  over a drop. Read as one, the leaf was pressed and held there and carried him over the low road, ENG-MOSSBODY; overDeep's rule)
      for (const m of paths) if (lx >= m.x0 && lx <= m.x1) { const y = mossAt(m, mossS(m, lx)).y; if (y >= next.y - 1) below = Math.min(below, y - next.y); }
      if (below >= LEAF_DEEP) {
        this.mossLeaf = true;
        this.lastPress = this.t;
        return { press: true, jump: true };
      }
    }
    if (Math.abs(Math.sin(here.a)) < MOSS.flat && Math.abs(r.v) < PHYS.maxRun) return fdir > 0 ? { right: true } : { left: true };
    return {};
  }

  /**
   * OFF A LEDGE ONTO THE MOSS (ENG-47A piece 2: the high road's ledge drops back onto the slide): standing on a ledge with the way on
   * under it, he walks off the end that has a moss run under it nearer the way on, as a player does onto ground he can see. (The moss is
   * no platform, so the bot's own drop rules saw an open drop there and hopped at its end; and the way on's point, on the route's line
   * through the slope's rock under the ledge, turned him to and fro over it till he was rescued: 4-40's child, middle and expert bots.)
   */
  private dropToMoss(tgt: Pt | null, _fdir: -1 | 1): Pad | null {
    const e = this.e as unknown as { mossRide?: unknown; mossPaths?: MossPath[] };
    const p = this.sim.p, paths = e.mossPaths;
    if (!paths?.length || e.mossRide || !p.grounded || !tgt || tgt.y < p.y + 60) return null;
    const q = this.sim.platforms.find((r) => r.id === this.e.standingOnId);
    if (!q) return null;
    const ends = ([1, -1] as const).filter((d) => {
      const past = (d > 0 ? q.x + q.width : q.x) + d * 30;
      return paths.some((m) => past >= m.x0 && past <= m.x1 && mossAt(m, mossS(m, past)).y > q.y + 20);
    });
    if (!ends.length) return null;
    // (the end his route LEADS to: the way it goes on from its point under him, past the ledge's length. The end nearest the route's point
    //  under the ledge was the wrong one where the route runs on under it: 4-7's high shelf over the fork's low road, the point under its
    //  left end; he walked off the left end, came down by the slope's foot under the shelf, and was flung back up onto it, 20 s a loop
    //  till rescued, every bot (DIRECT-47, ENG-MOSSBODY))
    const lead = this.routeLeads(q.width);
    const near = (d: 1 | -1) => Math.abs((d > 0 ? q.x + q.width : q.x) - tgt.x);
    const d = lead !== 0 && ends.includes(lead) ? lead : ends.reduce((a, b) => (near(b) < near(a) ? b : a));
    // (and once off that end he goes on down to the moss: no jump back up to the ledge in the air, mossAirRock)
    this.mossDrop = { dir: d, end: d > 0 ? q.x + q.width : q.x };
    return d > 0 ? { right: true } : { left: true };
  }
  /** walked off a ledge's end down onto the moss (dropToMoss): the way he went and the end's x; cleared on the ground */
  private mossDrop: { dir: 1 | -1; end: number } | null = null;

  /** which way his route goes on from its point now: the first point after it more than `past` px away across (0: none that far) */
  private routeLeads(past: number): -1 | 0 | 1 {
    const pts = this.prog.pts, at = pts[this.prog.cur];
    if (!at) return 0;
    for (let i = this.prog.cur + 1; i < pts.length; i++) if (Math.abs(pts[i].x - at.x) > past) return pts[i].x > at.x ? 1 : -1;
    return 0;
  }

  /**
   * A ROCK COMING WHILE HE IS STILL IN THE AIR off the last one (rideMoss's rock skill, the second jump): low over the moss with the next
   * rock lying in his way, the thumb off the glass a frame, then the second jump in the same window. (A long leaf off one rock set him
   * down just short of the next, too late to jump it from the ground: 4-41 child Easy seed 12.) Asked first in intend: the air's own
   * rules return before rideMoss is asked
   */
  private mossAirRock(): Pad | null {
    const e = this.e as unknown as { mossPaths?: MossPath[]; easy?: boolean };
    const p = this.sim.p;
    if (!e.mossPaths?.length) return null;
    // (off a ledge's end down to the moss, dropToMoss: on down, the way he walked off until he is clear of the end, then nothing pressed;
    //  never the second jump back up onto the ledge toward the route's point under it: 4-7's high shelves, ENG-MOSSBODY)
    if (this.mossDrop) {
      const on = !!(this.e as unknown as { mossRide?: unknown }).mossRide;
      if (p.grounded || p.climbing || p.hanging || on) this.mossDrop = null;
      else {
        const clear = (p.x - this.mossDrop.end) * this.mossDrop.dir > 30;
        return clear ? {} : this.mossDrop.dir > 0 ? { right: true } : { left: true };
      }
    }
    // (a rock's jump, held a moment from its press, in the air too)
    if (this.t < this.mossHoldTill && !p.grounded && !p.climbing && !p.hanging) return { jump: true };
    if (!p.grounded && !p.climbing && !p.hanging && p.jumpsLeft > 0) {
      const rocks = (this.e as unknown as { pieces?: Array<{ kind: string; rocksNow?: (t: number, easy: boolean) => Array<{ x: number; land: number; phase: string; hit: boolean }> }> }).pieces?.find((k) => k.kind === 'moss')?.rocksNow?.(this.sim.t, !!e.easy) ?? [];
      for (const k of rocks) {
        const tta = (k.x - p.x) / (p.vx || 1e-9);
        if (k.hit || !['warn', 'fall', 'lie'].includes(k.phase) || k.land - p.y >= 90) continue;
        // (the thumb off the glass first, a frame before: a press is a new touch, never one held on from the leaf)
        if (tta > MOSS_ROCK_JUMP[1] && tta <= MOSS_ROCK_JUMP[1] + 0.06) { this.mossLeaf = false; return {}; }
        if (tta >= MOSS_ROCK_JUMP[0] - 0.04 && tta <= MOSS_ROCK_JUMP[1]) { this.mossHoldTill = this.t + MOSS_ROCK_HOLD; this.mossLeaf = false; return { press: true, jump: true }; }
      }
    }
    // (in the air low over a slope, off a rock's jump: the thumb off the glass, he comes down on the moss; no second jump, no leaf: over
    //  a slope they only carry him past the next rock's window, in the air with nothing left: 4-41 child Easy seed 12)
    if (!p.grounded && !p.climbing && !p.hanging && !this.mossLeaf && p.vy > 0) {
      const under = (e.mossPaths ?? []).some((m) => p.x >= m.x0 && p.x <= m.x1 && mossAt(m, mossS(m, p.x)).y - p.y < 160);
      if (under) return p.vx > 20 ? { right: true } : p.vx < -20 ? { left: true } : {};
    }
    return null;
  }

  /** a jump off the moss here comes down on a ledge with a pickup still on it (rideMoss: the high road at a lip) */
  private highRoad(paths: MossPath[], r: MossRide, easy: boolean): boolean {
    const sim = this.sim, here = mossAt(paths[r.run], r.s), j = mossJump(paths, r, PHYS.jumpV);
    const floors = sim.platforms.filter((q) => !q.broken && q.type !== 'bouncy').map((q) => ({ key: String(q.id), x: q.x, y: q.y, width: q.width }));
    const f = mossFlight(paths, floors, here.x, here.y, j.vx, j.vy, true, -PHYS.cutV + Math.min(0, j.vy), { easy, leaf: this.leafKnown(), bodyW: sim.p.width, foot: sim.stage.config.levelHeight + 100, deep: Infinity });
    if (!f || !('floor' in f)) return false;
    const q = sim.platforms.find((p) => String(p.id) === f.floor)!;
    return sim.collectibles.some((c) => !c.collected && c.type !== 'exit_totem' && c.x >= q.x && c.x <= q.x + q.width && q.y - c.y >= -10 && q.y - c.y <= 120);
  }

  private leafOpen(): boolean {
    return !!(this.e as unknown as { glide?: { on?: boolean } }).glide?.on;
  }

  /**
   * THE LEAF ONLY FOR WHAT HE CANNOT REACH WITHOUT IT (from World 5 on; the lead, 12-22). With the leaf his from the worlds before, he opened it at
   * every let-go and every hop over a drop, and sailed over the very leaves he was hopping onto (5-4: put past a spot in 8 plays of 8, 0 without
   * it; ENG-WATCH3). A person sees his jump come down on the next footing and keeps the leaf shut. True: shut, and the thumb where `out` has it, he
   * comes down on a footing, FOOTING.in inside its ends: one no more than FOOTING.down under his feet now, or, further down, one that carries his
   * way on; or he passes a liana he can catch. Once the leaf is open it stays his way down
   */
  private fallsOntoFooting(out: Pad): boolean {
    if (((this.sim.stage as { config?: { worldIndex?: number } }).config?.worldIndex ?? 0) < EARLIER_WORLDS_FROM || this.leafOpen() || this.inLift()) return false;
    const p = this.sim.p, b = { x: p.x, y: p.y, vx: p.vx, vy: p.vy }, dir = out.right ? 1 : out.left ? -1 : 0;
    const pts = this.prog.pts.slice(this.prog.cur, this.prog.cur + FOOTING.look);
    // (a web's leaf counts folded too: padBot has timed his hop to it)
    const on = this.sim.platforms.filter((q) => (q.type === 'solid' || q.type === 'bouncy' || q.type === 'fragile') && (!q.broken || this.webLeaf(q)) && q.y > p.y - 60 && q.y < p.y + FOOTING.deep && Math.abs(q.x + q.width / 2 - p.x) < 500 + q.width / 2
      && (q.y < p.y + FOOTING.down || pts.some((o) => q.y - o.y >= -4 && q.y - o.y <= FOOTING.under && o.x >= q.x && o.x <= q.x + q.width)));
    const ropes = this.sim.vines.filter((v) => v.isSwingingVine && !v.off && Math.abs(v.x - p.x) < 500 && v.id !== this.swungOn);
    for (let u = 0; u < 1.5; u += DT) {
      const y0 = b.y;
      airStep(b, DT, dir);
      if (b.y > p.y + FOOTING.deep) return false;
      if (ropes.some((v) => Math.abs(v.x - b.x) < FOOTING.rope && b.y > v.topY + 80 && b.y < v.bottomY)) return true;
      if (b.vy > 0 && on.some((q) => y0 <= q.y + 1 && b.y >= q.y && b.x > q.x + FOOTING.in && b.x < q.x + q.width - FOOTING.in)) return true;
      // (solid ground under him that is not his way: down there he has fallen)
      if (b.vy > 0 && this.sim.platforms.some((q) => q.type === 'solid' && !q.broken && y0 <= q.y + 1 && b.y >= q.y && b.x > q.x && b.x < q.x + q.width)) return false;
    }
    return false;
  }
  /**
   * WHERE THE WAY TURNS BACK HE STEERS, he does not sail (from World 5 on). Past the far end of the step he meant by a few px, with the way going on
   * behind him, the leaf took him 300 px the wrong way and down to the foot, eight times (botsRoomSkills.test.ts 'goes back left', once the
   * leaf was his). Seen as soon as he is about at the top. True, and `out` turned: with his thumb the other way his fall comes down on a footing
   */
  private turnsOnto(out: Pad): boolean {
    if (((this.sim.stage as { config?: { worldIndex?: number } }).config?.worldIndex ?? 0) < EARLIER_WORLDS_FROM || this.leafOpen() || !this.leafKnown() || this.fallsOntoFooting(out)) return false;
    const p = this.sim.p, d = out.right ? 1 : out.left ? -1 : 0, pts = this.prog.pts, on = pts[Math.min(this.prog.cur + 6, pts.length - 1)];
    if (d === 0 || !on || (on.x - p.x) * d >= 0) return false;
    if (!this.fallsOntoFooting(d > 0 ? { left: true } : { right: true })) return false;
    out.left = d > 0;
    out.right = d < 0;
    return true;
  }
  /** he is inside a lift now (World 4's spray and mist updrafts, w4Play.ts inUpdraft), as liftHold reads it */
  private inLift(): boolean {
    const p = this.sim.p;
    const w4 = (this.sim as unknown as { w4?: { inUpdraft?: (x: number, y: number) => boolean } | null }).w4;
    // (and 4-6's wake while it blows: pieces/divePiece.ts lifts)
    return !!w4?.inUpdraft?.(p.x, p.y - 32) || !!this.diveSight()?.lifts(p.x, p.y - 32) || inSteamLift(this.sim); // [ENG-W5F: inSteamLift]
  }

  // ── THE DIVE PASS (ENG-46A; 4-6 Mid-Dive: pieces/divePiece.ts, dive.ts; DIVE_SKILL) ──

  /** the stage's dive piece, if it has one */
  private diveSight(): DiveSight | null {
    const ps = (this.e as unknown as { pieces?: Array<{ kind: string }> }).pieces;
    return (ps?.find((q) => q.kind === 'dive') as unknown as DiveSight | undefined) ?? null;
  }

  /** the wake he last jumped into from its lip or its foot (diveStep), and when: in the air he steers for its column (wakeSteer) */
  private rideJump: { row: number; t: number } | null = null;
  /** he lets go of the leaf in a wake until this game time (wakeSteer) */
  private foldUntil = -1;
  /** times he let go of the leaf in a wake, out of her line (FTRun.letGo) */
  letGos = 0;
  /** times he stepped out of a told line, and stood waiting for a dive or a wake (the report) */
  diveDodges = 0;

  /** her body somewhere along line d meets him at (x, feet): the whole lane she will come down */
  private inHerLane(d: DiveRow, x: number, feet: number): boolean {
    const h = this.sim.p.height;
    for (let u = 0; u <= 1.0001; u += 0.05) if (bodyMeets(d, diveBody(d, u), x, feet, h)) return true;
    return false;
  }

  /** a line told or diving now has him at (x, feet) in its lane, out from under any rock lip */
  private herLineAt(ds: DiveSight, x: number, feet: number): boolean {
    const h = this.sim.p.height;
    return ds.rows.some((d, i) => {
      const ph = ds.phase(i).phase;
      return (ph === 'tell' || ph === 'dive') && this.inHerLane(d, x, feet) && !underLip(this.sim.platforms, x, feet, h);
    });
  }

  /**
   * On the ground: (1) STEP OUT / TUCK: in a told or diving line, to the nearest stand on his floor out of her reach (a rock lip that juts
   * into her lane is such a stand); (2) WAIT THE TELL: a told or diving line just ahead on his way, he stands till it has passed; (3) WAIT
   * FOR THE WAKE: his way on is up, a wake's column stands just past his floor's end (or he stands at its foot): he waits at the lip till it
   * blows with time to carry him up, then jumps in (the leaf held by liftHold, kept over the column by wakeSteer)
   */
  private diveStep(p: PlayerState): Pad | null {
    const ds = this.diveSight();
    if (!ds || !p.grounded || p.climbing) return null;
    const side = (d: number): Pad => (d > 0 ? { right: true } : { left: true });
    const on = this.sim.platforms.find((q) => q.id === this.e.standingOnId);
    if (this.herLineAt(ds, p.x, p.y)) {
      for (let dx = 8; dx <= DIVE_SKILL.scan; dx += 8) {
        for (const s of [1, -1] as const) {
          const x = p.x + s * dx;
          if (on && (x < on.x + 12 || x > on.x + on.width - 12)) continue;
          if (!this.herLineAt(ds, x, p.y)) { this.diveDodges++; return side(s); }
        }
      }
      return null;
    }
    const tgt = this.prog.target(p);
    let dir = tgt ? (tgt.x > p.x + 16 ? 1 : tgt.x < p.x - 16 ? -1 : 0) : 1;
    // (the way on rises over him, a ride's line up out of the flat: the point he heads for is in the air over him, or just behind him once
    //  he has walked on under the line, so its x says nothing of his way along the floor; the way the route runs on from it does. Read
    //  from that point alone, he walked back from the lip each time her wake began: 4-6 Normal and Easy, kid and adult, 0/40, ENG-46B)
    if (tgt && tgt.y < p.y - 40) dir = this.prog.runsFrom(tgt) || dir;
    if (dir && this.herLineAt(ds, p.x + dir * DIVE_SKILL.look, p.y)) return {};
    // (her wake: a column whose top is far over him, standing just past his floor's end, or he is down at its foot; two dives may share
    //  one column: he goes on whichever blows long enough, and waits while none does)
    let wait: Pad | null = null;
    let waitRow = -1;
    for (let i = 0; i < ds.rows.length; i++) {
      const w = ds.rows[i].wake;
      // (a great dive not yet armed comes only when he walks on to its mark: he never waits for it)
      if (w.top > p.y - 150 || ds.phase(i).phase === 'wait') continue;
      const atFoot = Math.abs(p.y - w.bottom) < 4 && p.x >= w.x0 - DIVE_SKILL.reach / 2 && p.x <= w.x1 + DIVE_SKILL.reach / 2;
      const ahead = dir >= 0 ? w.x0 - p.x : p.x - w.x1;
      if (!atFoot && (ahead < 0 || ahead > DIVE_SKILL.reach)) continue;
      // (near his floor's end he stops (DIVE_SKILL.stop: short of where a running jump would set off), and goes to the lip as it blows)
      let end = 0;
      if (!atFoot && on) {
        end = dir >= 0 ? on.x + on.width - p.x : p.x - on.x;
        if (end > DIVE_SKILL.stop) continue;
      }
      // (it must blow long enough to carry him from here to its top)
      const ph = ds.phase(i), need = (p.y - w.top) / GLIDE.liftMax + DIVE_SKILL.spare;
      const left = ph.phase === 'wake' ? w.time * (1 - ph.u) : 0;
      const mid = (w.x0 + w.x1) / 2, into = mid > p.x ? 1 : -1;
      if (left >= need + (end > DIVE_SKILL.edge ? (end - DIVE_SKILL.edge) / 200 : 0)) {
        if (end > DIVE_SKILL.edge) return side(dir || 1);
        // (he jumps in: in the air he steers for her column until it holds him (wakeSteer, rideJump))
        this.rideJump = { row: i, t: this.t };
        return { press: true, jump: true, ...side(atFoot ? into : dir || 1) };
      }
      // (WAIT AT THE LIP: while it is not blowing long enough to carry him, he walks on to the lip (DIVE_SKILL.edge; his look ahead is
      //  clear of her line, read above) and waits there, as a player stands at the lip while her wake is quiet: when it blows he jumps in
      //  at once, with no walk to pay out of the blow. Standing up to DIVE_SKILL.stop back, a blow begun was spent on the walk: 970 px of
      //  rise from 256 px back needed 5.37 s of a 5.4 s blow, first seen at 5.367 s, and he stood to the rescue (4-6 middle Normal seed 3,
      //  x 16444); a child whose first steps came late lost each blow 35 px at a time (4-6 child Normal seed 7, x 18052). ENG-BOTLEAF)
      if (SKILLS.diveStand && !atFoot && end > DIVE_SKILL.edge) {
        if (!wait) waitRow = i;
        wait ??= side(dir || 1);
        continue;
      }
      // (at its foot, out of her lane, he stands under it: a step toward its middle, never into her line)
      if (!wait) waitRow = i;
      wait ??= atFoot && Math.abs(mid - p.x) > (w.x1 - w.x0) / 2 - 20 && !this.herLineAt(ds, p.x + into * 30, p.y) ? side(into) : {};
    }
    // (waiting at a ride for her next blow is a wait, not a stall: the stuck clock holds for one of her cycles from when he began.
    //  Without it the tier bots were put forward at 4-6's ride lips, 'nothing in the way the bot can see', 6 of 360 runs, ENG-46A job D)
    if (wait && waitRow >= 0) {
      const d = ds.rows[waitRow];
      if (!this.diveWait || this.diveWait.row !== waitRow) this.diveWait = { row: waitRow, since: this.t };
      this.diveWaiting = this.t - this.diveWait.since <= (d.period > 0 ? d.period : d.tell + d.dive + d.wake.time + DIVE.again) + d.tell + d.dive;
    } else this.diveWait = null;
    return wait;
  }

  /**
   * In a wake: RIDE (keep over the column's middle as it lifts him and leans with a gust; once the rise is spent his steer stands) and LET GO EARLY
   * (a line told or diving crosses his column over him, DIVE_SKILL.over at most, and the wake rises past it: it would carry him into her:
   * he lets go of the leaf and drops out, foldUntil)
   */
  /** SOFT_SKILL.keepMoving: on soft ground his thumb never comes off (a stop there sits him): with no steer, on he walks the way he faces */
  private softSteer(out: Pad): void {
    if (!SOFT_SKILL.keepMoving) return;
    const w5 = this.e.w5 as { onSoft?: boolean } | null | undefined;
    const p = this.sim.p;
    if (!w5?.onSoft || !p.grounded || out.left || out.right) return;
    if (p.facing < 0) out.left = true;
    else out.right = true;
  }

  private wakeSteer(out: Pad): void {
    const ds = this.diveSight(), p = this.sim.p;
    if (!ds || p.grounded || p.climbing) return;
    // (the wake that holds him: the row whose own column, at his height, he is in. Not the first row blowing anywhere: on a stage with
    //  many dives (4-6 has nine) another wake far off blows while he rides, and he steered for its middle, out of his own. ENG-46A, 12-17)
    const holds = (k: number) => {
      const w = ds.rows[k].wake, y = p.y - 32;
      return ds.phase(k).phase === 'wake' && y >= w.top && y <= w.bottom && Math.abs(ds.wakeMiddle(k, y) - p.x) <= (w.x1 - w.x0) / 2;
    };
    const i = ds.rows.findIndex((_d, k) => holds(k));
    // (JUMPED IN: just off the lip or its foot for a wake that blows, before the leaf opens in it, he steers for its column at his height.
    //  His route's point there rises straight over the lip, so his steer stood and a jump from standing came down on the lip, short of the
    //  column, blow after blow: 4-6's twist after a let-go, back up its basin's vine, kid Normal seeds 1, 14, 19, 39 rescued, ENG-46B (2))
    const jr = this.rideJump;
    if (i < 0 && jr && this.t - jr.t <= DIVE_SKILL.jumpIn && this.t >= this.foldUntil && ds.phase(jr.row).phase === 'wake') {
      const w = ds.rows[jr.row].wake, mid = ds.wakeMiddle(jr.row, Math.min(w.bottom, Math.max(w.top, p.y - 32)));
      out.left = p.x > mid + 15;
      out.right = p.x < mid - 15;
      return;
    }
    if (i < 0) {
      // (SEEK: in the air with the leaf by a wake that blows, the way on up, he steers into the column where it stands at his height: a
      //  gust leans it off his lip, so jumped straight in he came down short of it and his route turned him back: 4-93 touch, ENG-46A)
      if (this.t < this.foldUntil || !(this.e as unknown as { glide?: { on?: boolean } }).glide?.on) return;
      const tgt = this.prog.target(p);
      if (tgt && tgt.y > p.y - 40) return;
      for (let k = 0; k < ds.rows.length; k++) {
        const w = ds.rows[k].wake;
        if (ds.phase(k).phase !== 'wake' || p.y - 32 < w.top || p.y - 32 > w.bottom) continue;
        const mid = ds.wakeMiddle(k, p.y - 32);
        if (Math.abs(mid - p.x) > DIVE_SKILL.seek) continue;
        out.left = p.x > mid + 15;
        out.right = p.x < mid - 15;
        return;
      }
      return;
    }
    for (let j = 0; j < ds.rows.length; j++) {
      const ph = ds.phase(j).phase;
      if (ph !== 'tell' && ph !== 'dive') continue;
      const d = ds.rows[j];
      let cross = -Infinity;
      for (let u = 0; u <= 1.0001; u += 0.05) {
        const b = diveBody(d, u);
        if (Math.abs(b.x - p.x) <= d.width / 2 + p.width && b.y < p.y - p.height && b.y > p.y - DIVE_SKILL.over) cross = Math.max(cross, b.y);
      }
      // (the wake rises past her line: it would carry him into her)
      if (cross > -Infinity && ds.rows[i].wake.top < cross) {
        if (this.t >= this.foldUntil) this.letGos++;
        this.foldUntil = this.t + DIVE_SKILL.fold;
        out.jump = false;
        out.press = false;
        this.leafWant = false;
        return;
      }
    }
    // (at the top, the rise spent: his steer stands, onto the ledge it carried him to. Only near its top: just in at its foot or its edge
    //  he is still falling, and his route turned him back out of it: 4-93 touch, ENG-46A)
    if (p.vy >= -LIFT_STEADY && p.y - 32 < ds.rows[i].wake.top + DIVE_SKILL.topNear) return;
    const mid = ds.wakeMiddle(i, p.y - 32);
    out.left = p.x > mid + 15;
    out.right = p.x < mid - 15;
  }

  private liftHold(out: Pad): void {
    const p = this.sim.p;
    const e = this.e as unknown as { skills?: { has: (k: string) => boolean } };
    if (!this.learned.has('glide') || !e.skills?.has('glide') || p.grounded || p.climbing || !this.inLift()) return;
    // (let go of the leaf in a wake, out of her line: he keeps off it, wakeSteer)
    if (this.t < this.foldUntil) return;
    out.jump = this.leafWant = true;
    // (still rising: whatever floor his steer makes for is still over him; let the lift carry him clear of it first)
    if (p.vy < -LIFT_STEADY && (out.left || out.right)) {
      const dir = out.right ? 1 : -1;
      const above = this.sim.platforms.some((q) => !q.broken && q.y < p.y - 4 && q.y > p.y - 400 && (dir === 1 ? q.x >= p.x - 30 && q.x <= p.x + 120 : q.x + q.width <= p.x + 30 && q.x + q.width >= p.x - 120));
      if (above) { out.left = false; out.right = false; }
    }
  }

  /** a flick up: short, sometimes straight up for a moment; a second flick only where a single one failed before */
  /**
   * The hop he will press at a gate, drawn by the testers' habit as startJump draws it (the hold, the double's share and second press,
   * the beat with no steer, then the second press's hold), from its own stream (rHop), once per wait: kept until a gate presses it, so
   * the hop judged frame to frame is one hop and no other draw of the bot's moves (level.md rule 28; the lead's ruling, ENG-27n).
   */
  /** the engine's second-jump speed now (engine.ts, the air press: the early-stage and Easy help, a drag zone, the spore cloud's drowse) */
  private v2(): number {
    const e = this.e as unknown as { assistNow?: () => number; dragJump?: number; flightClear?: boolean; drowsy?: number };
    return PHYS.doubleV * (1 + ASSIST.doubleJump * (e.assistNow?.() ?? 0)) * (e.flightClear ? 1 : drowsyJump(e.drowsy ?? 0)) * (e.dragJump ?? 1);
  }

  private drawHop(dir: -1 | 1): DrawnHop {
    const p = this.sim.p, who = this.who, r = this.rHop;
    const needs = who.readHold !== undefined && (this.faceAhead(dir, 60) !== null || !this.floorAt(p.x + dir * ((this.edge?.aim ?? 0) + 100), p.y, 40));
    const lo = who.retryHold && this.mem.fails(p.x, p.y) > 0 ? who.retryHold : needs ? (who.readHold ?? 0) : 0;
    let hold = flickHold(r, who, lo);
    let kind: 'single' | 'double' = 'single';
    let d2 = -1;
    if (who.dbl2Q) {
      if (r() < (who.dblShare ?? 0)) kind = 'double';
      const here = this.floorAt(p.x, p.y, 6);
      const climb = needs && !!here && this.stepUp(here, dir);
      const [a, b] = climb ? [0, who.readDbl ?? 1] : needs ? (who.readGap ?? [0, 1]) : [0, 1];
      d2 = drawQ(r, who.dbl2Q, 2 * DT, a, b);
      if (kind === 'double') hold = Math.min(hold, d2 - DT);
    }
    const upOnly = r() < who.upOnly ? between(r, who.upOnlyT) : 0;
    const dblAt = between(r, who.dblAt);
    const hold2 = flickHold(r, who, needs ? (who.readHold ?? 0) : 0);
    // (ENG-27o: the thumb's fumbles for the flight, one per frame, drawn after the hop's own so its draws are as they were)
    const thumb: DrawnThumb = { drift: [], slip: [], release: [] };
    const [rlo, rhi] = who.releaseMax;
    for (let k = 0; k < 75; k++) {
      thumb.drift.push(Math.max(0, gauss(r, who.drift)) * DT);
      thumb.slip.push(r() < who.slip * DT ? Math.round(between(r, who.slipFrames)) : -1);
      thumb.release.push(Math.max(rlo, Math.min(rhi, Math.round(Math.exp(gauss(r, who.release))))));
    }
    return { kind, hold, d2, dblAt, hold2, upOnly, thumb };
  }

  /** the platforms a judged hop from here may come down on first (hopFlies, ENG-27o) */
  private flightOthers(): FlightOthers {
    const p = this.sim.p, rivers = (this.sim.stage as { rivers?: RiverZone[] }).rivers;
    const e = this.e as unknown as { assistNow?: () => number; easy?: boolean; stepHelp?: boolean; forgive?: { landPx: number; mantle: number }; skills?: { has: (k: string) => boolean }; kit?: { holding?: unknown } };
    const list = this.sim.platforms.filter((o) => !o.broken && o.y > p.y - 160 && o.y < p.y + 220 && (o.drift ? o.drift.x1 > p.x - 700 && o.drift.x0 < p.x + 700 : o.x < p.x + 700 && o.x + o.width > p.x - 700));
    return { list, at: (o) => floatAt(rivers, o), w: p.width, easy: !!e.easy, assist: e.assistNow?.() ?? 0, land: e.forgive?.landPx ?? 0, glide: !!e.skills?.has('glide') && !e.kit?.holding, h: p.height, mantle: e.forgive?.mantle, stepHelp: !!e.stepHelp, leaf: this.learned.has('glide') && !!e.skills?.has('glide') && !e.kit?.holding };
  }

  /** the thumb now, for hopFlies (ENG-27o): thumbify's state, its ends counted from now */
  private thumbAt(): ThumbAt {
    const t = this.t;
    return { last: this.lastSteer, driftPx: this.driftPx, armed: this.releaseArmed, releaseLeft: this.releaseLeft, travel: this.travelUntil - t, slip: this.driftUntil - t, speed: this.who.thumbSpeed, once: !!this.who.holdQ };
  }

  /** a floor (not a log) within 80 px of x at his height: a log's run ending there hands him on (c4's handed check) */
  private handedAt(x: number, y: number): boolean {
    return this.sim.platforms.some((b) => b.type !== 'drift' && !b.broken && Math.abs(b.y - y) < 70 && b.x - 80 < x && b.x + b.width + 80 > x);
  }

  /**
   * The lean ride's case (ENG-PLANT-i, the lead's ruling 1): log `lr` runs his way (`dir`), no bank stands within 80 px of its front, and
   * either its front goes under (its run ends with no floor to hand him on: handedAt) or no floor at all (bank or another log) is within
   * 80 px ahead of its front. Every other log: main's walk.
   */
  private rideCase(lr: Platform, dir: -1 | 1): boolean {
    if (lr.type !== 'drift' || !lr.drift || lr.drift.dir !== dir) return false;
    const p = this.sim.p;
    const front = dir > 0 ? lr.x + lr.width : lr.x;
    const near = (b: Platform): boolean => b !== lr && !b.broken && Math.abs(b.y - p.y) < 70 && (dir > 0 ? b.x - front < 80 && b.x + b.width > front : front - (b.x + b.width) < 80 && b.x < front);
    if (this.sim.platforms.some((b) => b.type !== 'drift' && near(b))) return false;
    const goesUnder = !this.handedAt(dir > 0 ? lr.drift.x1 : lr.drift.x0, p.y);
    return goesUnder || !this.sim.platforms.some(near);
  }

  /** px he runs on after he lets go at a full run (a walk he starts from a stand reaches it in a few frames, so his speed NOW is no
   *  bound: candidate 6, 2-4 adult Normal 6, stood at vx 0 81 px from #47's front, looked 24 px, ran on and off it): his thumb's
   *  longest let-go (releaseMax) and the 3 frames he slides to a stop, and the gate's 24 px (ENG-PLANT-e: the stand on a log running his
   *  way comes at least this far from its front) */
  private runOut(): number {
    return PHYS.maxRun * DT * (this.who.releaseMax[1] + 3) + 24;
  }

  /**
   * startJump's gate (SKILLS.floatSure, the lead's steer, D133): does hop `h` toward `dir` off drifting log `here`, flown as drawn
   * (gateSees, his thumb and the floors it may meet first), come down on another drifting log that goes under before it can hand him on:
   * no floor (not a log) within 80 px of the end of that log's run (the handed check, c4)?
   */
  private hopOntoSinker(here: Platform, dir: -1 | 1, h: DrawnHop): boolean {
    const p = this.sim.p, t = this.t;
    const rv = this.sim.stage.rivers;
    const cr = ((floatAt(rv, here)(t + DT) - floatAt(rv, here)(t)) / DT) * RIDE.keep.x;
    const cv = Math.abs(cr) < 400 ? cr : 0, vx = p.vx + cv;
    return this.sim.platforms.some((q) => {
      if (q === here || q.type !== 'drift' || !q.drift || q.broken || Math.abs(q.y - p.y) >= 70 || Math.abs(q.x - here.x) >= 600) return false;
      const endX = q.drift.dir > 0 ? q.drift.x1 : q.drift.x0;
      return !this.handedAt(endX, p.y) && this.gateSees(q, floatAt(rv, q), p.x, p.y, dir, h, t, vx, 0, cv);
    });
  }

  private startJump(dir: -1 | 0 | 1, kind: 'single' | 'double', off: boolean): Pad {
    // (the dark: a jump toward a dark rim whose landing is still dark waits for its light, read before the jump's own state moves)
    const gj = this.who.noGlowJump ? null : this.glowJump(dir);
    if (gj) return gj;
    const p = this.sim.p, who = this.who;
    // (his state as the press found it: a jump held for the dark (jumpOver, below) is put back as if never begun)
    const was = { padSeenHop: this.padSeenHop, climbJump: this.climbJump, climbToX: this.climbToX, edge: this.edge, lateArmed: this.lateArmed, wheelHop: this.wheelHop, aimedDrop: this.aimedDrop, nextStop: this.nextStop, snapHop: this.snapHop, bonkHop: this.bonkHop, bonkHops: this.bonkHops, lianaHop: this.lianaHop, pending: this.pending, jump: this.jump };
    if (this.padSeen >= 0) this.padSeenHop = true;
    // (a tier bot: where a jump has failed him he holds on longer; any jump may get its second press, at his own delay)
    const overhead = this.climbJump;
    const toX = this.climbToX;
    this.climbJump = false;
    this.climbToX = null;
    const needs = who.readHold !== undefined && (overhead || dir !== 0 && (this.faceAhead(dir, 60) !== null || !this.floorAt(p.x + dir * ((this.edge?.aim ?? 0) + 100), p.y, 40)));
    let hold = flickHold(this.r, who, who.retryHold && this.mem.fails(p.x, p.y) > 0 ? who.retryHold : needs ? (who.readHold ?? 0) : 0);
    let d2 = -1;
    if (who.dbl2Q) {
      if (kind === 'single' && !this.aimedDrop && this.r() < (who.dblShare ?? 0)) kind = 'double';
      // (up a step, the second press early enough to climb: from dbl2Q's quantiles up to readDbl; across a gap, his own delay)
      const here = this.floorAt(p.x, p.y, 6);
      const climb = overhead || (needs && dir !== 0 && !!here && this.stepUp(here, dir));
      const [lo, hi] = climb ? [0, who.readDbl ?? 1] : needs ? (who.readGap ?? [0, 1]) : [0, 1];
      d2 = drawQ(this.r, who.dbl2Q, 2 * DT, lo, hi);
      if (kind === 'double') hold = Math.min(hold, d2 - DT);
      this.edge = null;
      this.lateArmed = null;
    }
    // (a wheel's hop, SKILLS.rideWheel: single, held at least as long as the skill asked; the draws above are kept, so the stream is as ever)
    if (this.wheelHop > 0) {
      kind = 'single';
      hold = Math.max(hold, this.wheelHop);
      d2 = -1;
      this.wheelHop = 0;
    }
    // (the run-up's jump, SKILLS.runUp: held at least as long as runPress judged it (who.hold[0]), as the race's, the liana's and the
    //  wheel's hops are; a shorter draw (0.093 s on 2-4 child Normal 8, t 120.77) peaked at y 895 under liana #4's foot (859) and fell in)
    if (this.runUpHold) {
      if (this.t - this.runUpHold.t < 0.5) {
        hold = Math.max(hold, this.runUpHold.hold);
        if (kind === 'double') hold = Math.min(hold, d2 - DT);
      }
      this.runUpHold = null;
    }
    // (rootTake's jump straight up for a root: held at least as long as its catch needs (rootHoldFor); the draws above are kept, so the
    //  stream is as ever. A drawn 2-frame tap missed the root on rootBots e16 by 3 px)
    if (this.rootHold) {
      if (this.t - this.rootHold.t < 0.5) {
        hold = Math.max(hold, this.rootHold.hold);
        if (kind === 'double') hold = Math.min(hold, d2 - DT);
      }
      this.rootHold = null;
    }
    // (a lane roller's ball, SKILLS.jumpRoll: held at least ROLL_JUMP_HOLD, single; the draws above are kept, so the stream is as ever)
    if (this.ballHold) {
      if (this.t - this.ballHold.t < 0.5) { kind = 'single'; hold = Math.max(hold, this.ballHold.hold); d2 = -1; }
      this.ballHold = null;
    }
    // (CI-11: vineFromLog's standing press, single and held exactly as it was judged (catches: the engine's held frames); the draws above
    //  are kept, so the stream is as ever. On CI-10 it flew its own draw, 0.097 s on 2-4 kid Easy 35 at t 47.600, judged at 0.16)
    if (this.standHold) {
      const its = this.pressJudged || (!!this.pending?.still && !!this.pending?.judged);
      if (its && this.t - this.standHold.t < 0.5) { kind = 'single'; hold = this.standHold.hold; d2 = -1; }
      this.standHold = null;
    }
    let upOnly = !off && this.r() < who.upOnly ? between(this.r, who.upOnlyT) : 0;
    // (a hop a gate judged, SKILLS.floatSure (rule 28, the lead's ruling): flown as drawn and judged, kind, holds, second press and the
    //  beat with no steer; the draws above (and dblAt's below) are still made, so the stream is as ever)
    const gate = this.gateHop;
    this.gateHop = null;
    if (gate) { kind = gate.kind; hold = gate.hold; d2 = gate.d2; upOnly = gate.upOnly; }
    // (SKILLS.floatSure, ENG-PLANT-g, the lead's steer (D133, inverted): an unjudged hop off a drifting log is refused ONLY in the traced
    //  bad case: flown as drawn, it comes down on another log that goes under before it can hand him on (no floor within 80 px of its
    //  run's end: the handed check, c4). 2-4 adult Normal 6 on candidate 4: the edge code's hop back onto #46, a log going under before
    //  the bank, set down 3 times, rescued. Every other press goes as main's does; refused, counted (UNJUDGED) and dropped, and the
    //  river block judges him again next frame. c5-c16 refused every unjudged press off a log and needed an exception per kind (D133))
    if (SKILLS.floatSure && !gate && !this.pressJudged && p.grounded && dir !== 0) {
      const here = this.sim.platforms.find((q) => q.id === this.sim.standingOn);
      if (here?.type === 'drift' && this.hopOntoSinker(here, dir, { kind, hold, d2, dblAt: (who.dblAt[0] + who.dblAt[1]) / 2, hold2: hold, upOnly })) {
        UNJUDGED.n++;
        this.pending = null; this.lateArmed = null;
        return {};
      }
    }
    this.pending = null;
    // (OFF-BEFORE-FOUR: a hop for a snap stone is a tap, one stone at a time, never a double; after his own draws, so no other jump moves)
    const snapFrom = this.snapHop ? this.sim.standingOn : undefined;
    if (this.snapHop) { this.snapHop = false; kind = 'single'; hold = Math.min(hold, SNAP_TAP); d2 = -1; }
    // (BONK-AFTER-THE-SNAP: a tap onto its back, never a double)
    const bonk = this.bonkHop;
    if (bonk) { this.bonkHop = null; this.bonkHops++; kind = 'single'; hold = Math.min(hold, SNAP_TAP); d2 = -1; }
    this.jump = { t0: this.t, x: p.x, y: p.y, cur: this.prog.cur, kind, hold, upOnly, dir, pressed2: false, dblAt: between(this.r, who.dblAt), d2, needs: needs || undefined, toX: overhead && toX !== null ? toX : undefined, left: false, stop: this.nextStop ?? undefined, harms: this.harms.length, running: p.grounded && Math.abs(p.vx) > 150 };
    this.aimedDrop = false;
    this.nextStop = null;
    if (bonk) { this.jump.bonk = bonk.id; this.jump.bonkDir = bonk.dir; if (bonk.beside) this.jump.bonkUp = true; }
    if (snapFrom !== undefined && snapFrom >= 0) this.jump.snapFrom = snapFrom;
    // (ENG-PLANT-CI, rule 28, the hop judged is the hop flown: a hop a gate judged off a drifting log is flown as the judge flies it
    //  (hopFlight reads overSmall for the judged landing only), so in the air he never steers back onto the log he leaves, as a snap
    //  stone's hop never does. 2-7 home middle Normal 2 (c26 on): padPause judged a double off #49 onto #50 at t 83.97; at t 84.33 overSmall
    //  read #49 under him past its middle and steered back (right), and he came down on #49's end, traced frame by frame)
    else if (gate && this.sim.platforms.find((q) => q.id === this.sim.standingOn)?.type === 'drift') this.jump.snapFrom = this.sim.standingOn;
    if (gate) { this.jump.dblAt = gate.dblAt; this.jump.hold2 = gate.hold2; }
    this.flyThumb = gate?.thumb ? { th: gate.thumb, k: 0 } : null;
    if (this.lianaHop) {
      this.jump.liana = true;
      this.lianaHop = false;
      // (held at least as long as the hop lianaWait judged would catch it (hopCatches with who.hold[0]): a tier bot's drawn press (holdQ,
      // 22-231 ms) was often shorter than the hop it decided on, so a hop judged to catch fell short onto the lip's end and he walked off
      // it into the gap (ENG-B6, the MIDDLE strider at a runner liana, trace in chaseBots.test). The decision and the act now agree)
      this.jump.hold = Math.max(this.jump.hold, this.who.hold[0]);
    }
    // (the dark, R-165.597: judged after every draw, so a jump it does not hold is bit for bit as before. glowJump reads a press within
    //  GLOW_JUMP of the rim; a double pressed 208 px out carried the middle on Easy over the rim dark (3-1 draft, roll 13). His planned
    //  flight is flown: over a dark rim whose landing is not lit DARK_AHEAD, the press is not made, his state is put back, and the stop
    //  starts as glowJump's)
    const over = this.jumpOver(this.jump);
    if (over) {
      Object.assign(this, was);
      this.glowStop = { rim: over, since: (this.e as unknown as { gameTime: number }).gameTime };
      return {};
    }
    if (HOP_TRACE.on) {
      const j = this.judged;
      this.judged = null;
      // (the lead's ruling A's invariant (D112): a press at a river's edge with a float within reach flies on a judgment made at its OWN
      //  press frame; one with none ('unjudged') or one left from an earlier frame or another branch ('stale') is a row the test fails.
      //  2-7 home middle Normal 2 x 15632: the edge stand pressed 0.37 s after the edgeWait probe's judgment, ENG-27o)
      const fresh = !!j && j.on === this.sim.standingOn && Math.abs(this.t - j.t) < DT / 2;
      if (dir !== 0 && !fresh && this.edgeFloats(dir)) {
        const row: HopRow = { site: j ? `stale ${j.site}` : 'unjudged', q: j?.q ?? -1, t: j?.t ?? this.t, x: j?.x ?? p.x, hold: j?.hold ?? this.jump.hold, lag: j?.lag ?? 0, kind: j?.kind, flown: { t: this.t, x: p.x, hold: this.jump.hold, kind: this.jump.kind } };
        HOP_TRACE.rows.push(row);
        this.hopOpen = { row, air: false, lives: this.e.lives };
      } else if (j && j.on === this.sim.standingOn && this.t - j.t <= 1) {
        const row: HopRow = { site: j.site, q: j.q, t: j.t, x: j.x, hold: j.hold, lag: j.lag, kind: j.kind, flown: { t: this.t, x: p.x, hold: this.jump.hold, kind: this.jump.kind } };
        HOP_TRACE.rows.push(row);
        this.hopOpen = { row, air: false, lives: this.e.lives };
      }
    }
    const out: Pad = upOnly > 0 ? {} : dir > 0 ? { right: true } : dir < 0 ? { left: true } : {};
    out.press = true;
    out.jump = true;
    return out;
  }

  /** put him somewhere along the way (a puzzle passed, a rescue) */
  private placeAt(x: number, y: number) {
    const sim = this.sim;
    const lives = this.e.lives;
    sim.stand(x, y);
    this.e.lives = lives;
    this.e.checkpoint = { x, y };
    this.sim.p.invincibleTimer = 0;
    this.jump = null;
    this.airFrom = null;
    this.blockedT = 0;
    (this.prog.overLine = !!this.lineOverhead(), this.prog).relocate(sim.p);
    this.placed = true;
    // (a put-somewhere ends a puzzle room's wait still pending: a rescue 0.2 s after he dropped into a room's box set him at the shrine's
    //  ledge, and the stale wait put him back past the room 3 s later, 3,700 px down, then stranded him: 4-1 expert Normal seed 10,
    //  ENG-TOOLS 12-12, tools/inspect/rescueWait.test.ts. The room's own put-past clears the wait before it calls this)
    this.puzzleWait = null;
    // (a put-back is no crossing of the rim he was put away from: gen2/dark.ts RimWatch.put)
    this.rimWatch?.put();
  }

  /** the route point nearest a spot */
  private progAt(x: number, y: number): number {
    let bi = 0, bd = Infinity;
    this.prog.pts.forEach((q, i) => {
      const d = Math.abs(q.x - x) + Math.abs(q.y - y) * 0.7;
      if (d < bd) {
        bd = d;
        bi = i;
      }
    });
    return bi;
  }

  /** stood at (x, y), part of his body is inside a wall the engine holds him out of (engine.ts, the solid ground blocks: its half-width
   *  and blockBeside). Set down there he walked on inside it and fell out of the world, a life lost to a 'pit' (DIRECT-53, child Normal 7) */
  private inBlock(x: number, y: number): boolean {
    return this.sim.platforms.some((b) => !b.broken && b.type === 'solid' && b.height >= WALL_H && blockBeside(y, this.sim.p.height, b) && x + 19 > b.x && x - 19 < b.x + b.width);
  }

  /** stuck too long: on to the next place to stand along the route, a little further on. `why`: what ended in it, the note it pushed
   *  (a loop's: a pit, a fall back, a set-down) or words (the same death three times); none: the no-progress clock's open note
   *  (ENG-43A-BOTS: each rescue says why, so its note is never taken for one beside it) */
  /** ENG-W5G: the furthest place he had got to when he last fell on a tree, and how many times he has fallen from it */
  private treeTop: { x: number; y: number; n: number } | null = null;
  /** the plan his road was read off (another once a bough has broken) */
  private treeRead: ReturnType<typeof treeOf> = null;
  private treeFell(tree: NonNullable<ReturnType<typeof treeOf>>) {
    const g = this.prog, p = this.sim.p, f = floorAt(this.sim.platforms, p);
    if (!f || !g.pts.length) return;
    const same = this.treeRead === tree;
    this.treeRead = tree;
    if (same) for (let i = Math.max(0, g.cur - 25); i <= Math.min(g.pts.length - 1, g.cur + 40); i++) if (Math.abs(g.pts[i].y - f.y) < 4 && g.pts[i].x > f.x - 30 && g.pts[i].x < f.x + f.width + 30) return;
    const road = treeRoutePts(tree, this.sim.platforms, p);
    if (!road) return;
    const top = g.pts[g.best], fell = p.y - g.pts[g.cur].y > 100;
    g.pts.splice(0, g.pts.length, ...road);
    g.cur = g.hi = g.best = g.floor = 0;
    this.lastRescue = -1;
    this.figBest = 0;
    this.aheadRun = null;
    if (!fell) return;
    const again = this.treeTop && Math.hypot(top.x - this.treeTop.x, top.y - this.treeTop.y) < 90;
    this.treeTop = again ? { ...this.treeTop!, n: this.treeTop!.n + 1 } : { x: top.x, y: top.y, n: 1 };
    if (this.treeTop.n < this.tries3) return;
    this.treeTop = null;
    const d = (q: { x: number; y: number }) => Math.hypot(q.x - top.x, q.y - top.y);
    g.hi = road.reduce((k, q, i) => (d(q) < d(road[k]) ? i : k), 0);
    const note = { x: Math.round(top.x), y: Math.round(top.y), t: +this.t.toFixed(1), dur: 0, what: `fell back down from here ${this.tries3} times`, step: null, dip: null, puzzle: false, rescued: true };
    this.stuck.push(note);
    if (!this.rescue(note)) this.end = 'stranded';
  }

  private rescue(why?: { what: string; rescued: boolean } | string): boolean {
    const pts = this.prog.pts;
    const p = this.sim.p;
    // (not back to where the last rescue put him when he is no further on than that: he failed the same way from there, and was put
    // there again, four times running on 1-4's climb; each time a little further on, bot-fix 2026-11-01)
    const from = this.lastRescue >= this.prog.hi ? this.lastRescue + 8 : this.prog.hi + 4;
    for (let i = from; i < pts.length; i++) {
      const q = pts[i];
      if (Math.hypot(q.x - p.x, q.y - p.y) < 160) continue;
      const f = this.floorAt(q.x, q.y - 2, 8);
      if (!f || f.type === 'fragile') continue;
      if (this.inBlock(q.x, f.y)) continue;
      this.rescues++;
      this.rescueXs.push(Math.round(p.x));
      const note = typeof why === 'object' ? why : typeof why === 'string' ? null : this.stuckOpen;
      if (note) note.rescued = true;
      this.rescueWhat.push(typeof why === 'string' ? why : note?.what ?? 'no note open');
      this.lastRescue = i;
      this.closeStuck(true);
      this.placeAt(q.x, f.y);
      return true;
    }
    return false;
  }

  /**
   * Put past a puzzle room: his place along the way is the first point past the room on the side he was put (bot-fix 2026-11-01: the
   * nearest point could be one the route traced through the room's far wall, behind him, and he walked straight back into the room; on
   * 6-3's seesaw he did that until the cap)
   */
  private pastRoom(box: { x0: number; x1: number; y0: number; y1: number }, beyond: { x: number; y: number }) {
    const pts = this.prog.pts;
    const right = beyond.x >= (box.x0 + box.x1) / 2;
    // (and not one inside a solid piece: the route is traced on the stage as built, and through a room's far wall it can run inside it)
    const inside = (q: Pt) => this.sim.platforms.some((b) => !b.broken && q.x > b.x && q.x < b.x + b.width && q.y > b.y + 8 && q.y < b.y + (b.height ?? 0));
    let bi = -1;
    for (let i = 0; i < pts.length; i++) {
      if ((right ? pts[i].x > box.x1 : pts[i].x < box.x0) && !inside(pts[i])) {
        bi = i;
        break;
      }
    }
    if (bi < 0 || bi <= this.prog.cur) return;
    this.prog.cur = bi;
    this.prog.hi = bi;
    this.prog.floor = bi;
    this.prog.best = Math.max(this.prog.best, bi);
  }

  /**
   * RIDING MOSS FORWARD (ENG-BOTS1 job 7): grounded on a moss run (the engine's mossPaths, World 4's slide), still moving the way the route
   * runs from his place on it. The off-route rewind read the ride through a dip as falls back where the route's next point past the dip
   * sits lower (4-7's last run, ending on lip F over a catch: kid and adult Easy 0/40, 'fell back down from here 3 times' at x ~47,074,
   * rescued at 47,853, riding at vx 509 -> 476 with no input). A person just rides it. Only the COUNT is skipped: the rewind still finds his
   * place again (holding the rewind itself left his place behind a lip on Normal: every bot rescued at x ~40,355, 'an open drop ahead').
   * Read structurally: a stage with no moss never has it
   */
  private mossRiding = false;
  private mossRide(p: PlayerState): boolean {
    if (!p.grounded || Math.abs(p.vx) < MOSS_RIDE_MOVING) return false;
    const runs = (this.e as unknown as { mossPaths?: ReadonlyArray<{ x0: number; x1: number }> }).mossPaths ?? [];
    if (!runs.some((m) => p.x >= m.x0 && p.x <= m.x1)) return false;
    const pts = this.prog.pts, i = this.prog.cur;
    if (!pts.length) return false;
    const run = pts[Math.min(i + 10, pts.length - 1)].x - pts[Math.max(i - 10, 0)].x;
    return run !== 0 && Math.sign(run) === Math.sign(p.vx);
  }

  /**
   * HIS PLACE FOLLOWS HIM UP A VINE (ENG-BOTS1 jobs 2-4). Progress.step follows him only VINE_FOLLOW.window points on, so a vine caught in
   * the AIR past that (4-7's 1,800 px catch vines: thrown off a lip, caught 46+ points on, cur 1310 at the lip x 30445 while he climbed at
   * 31426) or a vine the route does not run up (it arcs from the vine's foot to the ledge beside: 4-9's x 6000) left his place behind:
   * the climb counted no progress ('on a vine ... with no way on', 13-20 s) and at the top the way on read behind and below him, so he
   * jumped off LEFT (4-7 adult Normal 1, child Normal 17) or stepped onto the crumble on the wrong side (4-9 kid Normal 1). While he holds
   * a climbing vine and the point he is at is not on it at or over his feet, he is put at the first point ahead that is: on the vine's
   * column at or over his feet, or at its top's height within LEVEL_REACH (the way on from its top). Only points of the way's own,
   * ahead of him, never past a pin (Progress.ahead): he is where he is, on the vine, and the way on from there is what a person sees
   */
  private followVine(p: PlayerState): boolean {
    if (!p.climbing) return false;
    // (the trunk in his hands: the engine's own (nearTreeVine, kept while he climbs); PlayerState.climbingVineId is not set on a climb)
    const v = (this.e as unknown as { nearTreeVine?: Vine | null }).nearTreeVine;
    if (!v || v.vineType !== 'tree_climb') return false;
    const pts = this.prog.pts, cur = this.prog.cur;
    if (!pts.length) return false;
    const col = (q: Pt) => Math.abs(q.x - v.x) <= VINE_FOLLOW.across && q.y >= v.topY - VINE_FOLLOW.across && q.y <= v.bottomY + 10;
    // (a point on the vine at or over his feet, or the way on at its top's height: where his place belongs while he holds it)
    const fits = (q: Pt) => (col(q) && q.y <= p.y + VINE_FOLLOW.below) || (Math.abs(q.y - v.topY) <= VINE_FOLLOW.topBand && Math.abs(q.x - v.x) <= LEVEL_REACH);
    if (fits(pts[cur])) return false;
    for (let k = cur + 1; k < Math.min(pts.length, cur + VINE_FOLLOW.look); k++) {
      if (!pts[k].rope && fits(pts[k])) return this.prog.ahead(k);
    }
    return false;
  }

  /**
   * ON A BOUGH OVER THE ROAD HIS PLACE IS THE ROAD UNDER HIM (ENG-BOTS2, 12-22; DIRECT-52 and DIRECT-54 found it on 5-2 and 5-4). Run off
   * a lip onto wood the way never stands on, his nearest point stayed the lip behind him, and further on the road was out of
   * Progress.step's reach (160, a storey's 230 px and more): the way on read as behind him, and he turned back. A person runs on: the road
   * goes his way, under him. So while he stands on such wood and the way goes on under his feet the way he is going, his place is the
   * point under him, and he goes on to the wood's end. Not where the way uses that wood itself (a storey of a switchback), nor where the
   * road under him runs the other way, nor on a piece that carries him, nor on a tower's way DOWN (landedAhead and downEnd have him there:
   * the end to step off is the one nearer the way on, not the way he was going). `overRoad`: he stands so now: over the way, never fallen off it
   */
  private overRoad = false;
  private followOver(p: PlayerState): boolean {
    this.overRoad = false;
    const pts = this.prog.pts, cur = this.prog.cur;
    if (!p.grounded || !pts.length || this.way === 0 || (this.sim.stage as { gen2?: { tower?: { flow?: string } } }).gen2?.tower?.flow === 'down') return false;
    const on = this.sim.platforms.find((q) => q.id === this.e.standingOnId);
    if (!on || on.type === 'moving' || on.type === 'drift' || (on as { wheel?: unknown }).wheel) return false;
    // (the road's points under him, the nearest in x: the cheap look first, every other frame of a run ends here)
    let k = -1;
    for (let i = cur; i < Math.min(pts.length, cur + OVER_ROAD.look); i++) {
      const q = pts[i];
      if (q.rope || q.y < p.y + OVER_ROAD.under || Math.abs(q.x - p.x) > OVER_ROAD.across) continue;
      if (k < 0 || Math.abs(q.x - p.x) < Math.abs(pts[k].x - p.x)) k = i;
      else break;
    }
    if (k < 0 || this.prog.runsFrom(pts[k]) !== this.way) return false;
    const r = this.ledgeEnds(p, 1), l = this.ledgeEnds(p, -1);
    if (!r || !l) return false;
    for (let i = Math.max(0, cur - OVER_ROAD.look); i < Math.min(pts.length, k + OVER_ROAD.look); i++) if (Math.abs(pts[i].y - p.y) <= 8 && pts[i].x >= l.run && pts[i].x <= r.run) return false;
    this.overRoad = true;
    return this.prog.ahead(k);
  }

  private closeStuck(_rescued: boolean) {
    this.stuckOpen = null;
    this.noProg = 0;
  }

  /** after a frame: landings, progress, stuck spots, game over */
  private after() {
    const sim = this.sim, p = sim.p, e = this.e, t = this.t;
    // (on a soldiers' hanging line he still holds a line: the route's rope points along the chain are his to follow, 4-4, ENG-44A)
    const onLine = p.isVineSwinging && !!sim.vines.find((q) => q.id === p.swingVineId)?.line;
    let more = this.prog.step(onLine ? { x: p.x, y: p.y, hanging: true } : p);
    if (this.followVine(p)) more = true;
    if (this.followOver(p)) more = true;
    // (riding moss forward is never a fall back: job 7, mossRide. His place is still found again (the rewind), it is only not counted)
    this.mossRiding = this.mossRide(p);
    if (p.grounded && this.airFrom && this.landedAhead(p)) more = true;
    // landings: did the jump get him on?
    const held = p.climbing || p.isVineSwinging || p.hanging;
    if (!p.grounded && !held && !this.airFrom) { this.airFrom = { t, x: p.x, y: p.y, cur: this.prog.cur }; this.dropX = null; }
    if (!p.grounded && this.jump && this.dropX === null && p.vy > 0 && p.y >= this.jump.y) this.dropX = p.x;
    if ((p.grounded || held) && this.airFrom) {
      const j = this.jump;
      if (t - this.airFrom.t > 0.12) {
        this.lastLand = t;
        if (j) {
          // (a jump that took him on along the way but dropped him far under where he set off is a miss: he fell past the ledge,
          // round 5 2026-10-29; counted a success, the bot never tried the jump another way)
          // (a landing the GAME made, a put-back with no life lost (a soft water's or a teaching river's splash-back: moved 100 px or more
          //  in one frame, the set-down test below), is no landing: the jump FAILED, and is remembered as a soft fall's is (the ground
          //  he left, mem.died: its window makes the next take-off there a double). Judged by height it read as a success when the
          //  set-down spot lay over a take-off pressed late off the lip: 3-9's kid Normal 29 at the chimney's lit ledge pressed the same
          //  short single three times, set down 3 times, put past (ENG-BAT job 5, the lead's verdict 12-12))
          const putBack = !this.placed && this.frames > 1 && Math.hypot(p.x - this.lastX, p.y - this.lastY) >= 100;
          const ok = !putBack && (held || p.y < j.y - 6 || (this.prog.cur > j.cur + 2 && p.y < j.y + 60));
          this.mem.result(j.x, j.y, j.kind, ok);
          if (putBack) this.mem.died(this.ground.x, this.ground.y);
          if (!ok && !putBack) this.missSide(j.dir, p);
          if (!ok && (putBack || p.y > j.y + 60)) this.learnWidth(j);
          const hurt = this.harms.length > j.harms;
          this.tries.push({ x: j.x, y: j.y, dir: j.dir, t0: j.t0, t1: t, kind: j.kind, ok: ok && !hurt, hurt, running: j.running, land: ok && p.grounded ? { id: this.e.standingOnId, x: p.x, y: p.y } : undefined, hold: j.hold });
          if (j.stop !== undefined && this.stops[j.stop].ok === undefined) this.stops[j.stop].ok = ok;
          if (!ok && !this.whatAt.some((w) => Math.abs(w.x - j.x) < 60 && Math.abs(w.y - j.y) < 30)) {
            const d = this.describe(j.dir === -1 ? -1 : 1);
            this.whatAt.push({ x: j.x, y: j.y, ...d });
          }
          if (TRACE) process.stderr.write(`  ${t.toFixed(2)} ${j.kind} from ${Math.round(j.x)},${Math.round(j.y)} hold ${j.hold.toFixed(2)} up ${j.upOnly.toFixed(2)}${j.d2 >= 0 ? ` d2 ${j.d2.toFixed(2)} 2nd ${j.pressed2}` : ''} -> ${Math.round(p.x)},${Math.round(p.y)} ${ok ? 'ok' : putBack ? 'SET DOWN' : 'FELL BACK'}\n`);
        }
      }
      this.airFrom = null;
      this.jump = null;
    }
    // (a jump that caught a trunk straight off the ground, no frame in the air, is over as a landing ends one: its hold and its second
    // press, still to come, are a thumb that has gone to the climb. ENG-26e: a double's second press 0.43 s on flicked him off 2-6's
    // tower vines (the turn at x 1369, every tier, the expert too) onto the catch bough under them, to a rescue)
    if (SKILLS.trunkCatch && this.jump && !this.airFrom && p.climbing) {
      this.mem.result(this.jump.x, this.jump.y, this.jump.kind, true);
      this.jump = null;
    }
    if (this.jump && !this.airFrom && t - this.jump.t0 > 0.5) {
      // (the flick never left the ground: a jump under a ceiling, or eaten)
      this.mem.result(this.jump.x, this.jump.y, this.jump.kind, false);
      this.jump = null;
    }
    // fallen off the way (a miss in a climb drops him to a branch or the floor far under where he was): once he stands there a moment,
    // he finds his place along the way again and heads back to the way up, as a person climbs back (round 5, 2026-10-29: the bot kept
    // heading for the point straight over his head, never walked back to the trunk, and the tall climbs ran out the clock)
    // (and not while he walks his own floor to the point he was put at on landing ahead (landedAhead): 452 px from it on roll 26, he
    //  read as off the way, was put back at the point over his head and counted a fall back, ENG-DARK box 16)
    const onRun = this.aheadRun && this.prog.cur === this.aheadRun.k && Math.abs(p.y - this.aheadRun.y) <= 4 && p.x >= this.aheadRun.lo - 24 && p.x <= this.aheadRun.hi + 24;
    if (!onRun) this.aheadRun = null;
    // (or he stands more than a double's reach under it, hopping or not: Progress.under, BUILD-26f; his hops took `off` under 260)
    // (a pod's knock ends the climb in the frame it lands, so the field's own step, run only while he climbs, never saw it: read it here)
    this.figs?.sawKnock((this.e as unknown as FieldView).knocked, t);
    const far = this.prog.off(p) > OFF_WAY;
    // (never on a moving piece: riding a wheel's car he is under the route over the wheel by design; the rewind pulled him off it at the
    //  car's bottom, 2-6 adult N 3 at x 1023 y 1076 on the great wheel, then three far-off falls and a rescue. BUILD-26f)
    const rides = this.sim.platforms.find((q) => q.id === this.e.standingOnId);
    const under = !(p.grounded && rides && (rides.type === 'moving' || rides.type === 'drift' || (rides as { wheel?: unknown }).wheel)) && this.prog.under(p);
    // (nor while he stands on a patience spot waiting for it, STILL_SKILL: a bud's pad lifts him onto the way, from under it)
    // (nor on a ledge over the route he is walking off down onto the moss, dropToMoss: a high road's shelf over the low road is off the
    //  way by its height, and each half second up there was counted a fall back; the slow child dawdling to its end was rescued at the
    //  eighth, 4-7's second shelf, child Normal seed 8, ENG-MOSSBODY)
    // (nor on a bough over the road, followOver: he is over the way, however high, never fallen off it)
    const leaving = p.grounded && (!!this.mossDrop || this.overRoad);
    // (nor while a rude piece has him, ENG-W5G: a way on a flower or a drawer has yet to open is no fall back from it)
    // (nor while he waits on a pot's own bark for its next pour: the way on is far over him, and each half second there was counted a fall
    //  back, a rescue after 1.5 s; DIRECT-55's last crossing. ENG-W5F)
    // (nor while he waits by a flower for its next breath, byFlower: ENG-BOTS2, 5-8)
    // (on a tree whose storeys fold back a fall sets him on a floor his way does not pass: his way is read again from that floor, and the
    //  fall counted once, by the place he had got up to; three from one place are a loop, as below. ENG-W5G)
    const tree = treeOf(this);
    if (tree && !held && p.grounded && !this.stillAim) this.treeFell(tree);
    else if (!tree && (far || under) && !held && !onRun && !this.stillAim && !leaving && !this.webOn && !this.dareWait && !this.byFlower() && !(t < this.rudeUntil)) {
      this.offRoute += DT;
      if (this.offRoute > 0.5 && p.grounded) {
        const top = this.prog.best;
        (this.prog.overLine = !!this.lineOverhead(), this.prog).relocate(p, true, far ? Infinity : 80, far ? this.climbUpVine(p) : undefined);
        this.offRoute = 0;
        // (a rewind by `under` alone is never counted as a fall-back: a hop's top pulls his place back up onto the leg over him
        //  (Progress.step), and counted, three hops were 'fell back down from here 3 times' and a rescue (2-6 adult N 33 -> 23); counted
        //  after a takeoff over 175 px up, falls the old rewind never saw (off under 260) became rescues (kid E 15 rows moved). BUILD-26f)
        const fell = far && !this.mossRiding;
        // (the same fall three times, never getting higher: noted as a loop and he is put past it, as the same death three times is.
        // bot-fix 2026-11-01: each fall moved his place back down the way, so the climb back up counted as progress and the 20 s clock
        // never ran out: on 1-4 he climbed and fell from the same branch every 24 s until the cap, and the run read "time")
        // (a pod's knock off a vine field is a hit, counted as one, never a missed climb: figPush.ts knockedRecently)
        if (fell && top === this.fallTop && !this.figs?.knockedRecently(t)) this.fallBacks++;
        else if (fell) {
          this.fallTop = top;
          this.fallBacks = 1;
        }
        if (this.fallBacks >= this.tries3 && this.prog.best <= top) {
          this.fallBacks = 0;
          const at = this.prog.pts[top];
          const note = { x: Math.round(at.x), y: Math.round(at.y), t: +t.toFixed(1), dur: 0, what: `fell back down from here ${this.tries3} times${typeof process !== 'undefined' && process.env.FT_BROKEN ? ' broken:' + this.sim.platforms.filter((q) => q.broken).map((q) => `${Math.round(q.x)},${Math.round(q.y)}`).join(' ') : ''}`, step: null, dip: null, puzzle: false, rescued: true };
          this.stuck.push(note);
          this.prog.hi = Math.max(this.prog.hi, top);
          if (!this.rescue(note)) this.end = 'stranded';
        }
      }
    } else this.offRoute = 0;
    // stuck: no progress for 8 s (not while standing at a puzzle)
    // (and not while he works a vine field's gate or steps off a pod's column: figPush.ts busy, the figs are the way on)
    // (and not while he climbs back out of a pit, pitWayBack: the way back up is a person's retry, and three of them are a loop there)
    // (the figs' work is the way on only while it gets somewhere: a fig freed, a gate opened, his best place further on; with none of
    //  those for RULES.wayOn.stuckSecs (8 s) the clock runs as at any stall, so a miss ends in a rescue, never a silent cap. BUILD-26l: 1-4 adult N 39
    //  was pushed left, let go, right, let go between two field vines from t 110 to the 1200 s cap with every clock off)
    if (this.prog.best > this.figBest) {
      this.figBest = this.prog.best;
      this.figBestAt = t;
    }
    const figsWork = this.figs?.busy(t) ? t - Math.max(this.figFrom, this.figs.changedAt, this.figBestAt) < figGrace() : ((this.figFrom = t), false);
    // (FETCH-CLOCK: back for a spooked little one is the line's own demand, not a spot he cannot pass: the clock HOLDS while he fetches,
    //  as it does while he hides. Three fetches with no step further are a loop, as three falls back are, and the clock runs again. The
    //  clock had run through every fetch: on 2-3's watched mud the child (his testers' steer rhythm, about 40 px a second on open ground)
    //  was rescued mid-fetch, the rescue put him past his line, the next look spooked it, and so on: child Normal 0 of 40, ENG-CAGE-b)
    if (this.fetching && !this.wasFetching) this.fetchLoops++;
    // (and the walk on again after a fetch is a fresh try, over ground he had already covered: its clock starts over)
    const fetched = LINE_SKILL.fetchClock && this.wasFetching && !this.fetching && this.fetchLoops < this.tries3;
    this.wasFetching = this.fetching;
    if (more) this.fetchLoops = 0;
    const wantMore = this.wantMore;
    this.wantMore = false;
    if (more || fetched || this.huntMore || this.puzzleWait || this.stillSpot || figsWork || this.climbBack || this.backOut || wantMore) {
      if (this.stuckOpen && this.noProg >= 8) this.stuckOpen.dur = +this.noProg.toFixed(1);
      this.stuckOpen = null;
      this.noProg = 0;
    } else if (this.hiding || this.fuseWaiting || this.railWaiting || this.diveWaiting || this.wantWorking || this.helpWorking || this.storyHeld() || (LINE_SKILL.fetchClock && this.fetching && this.fetchLoops < this.tries3)) {
      // (working a want, wantPlan: hanging for the bat, waiting out the cub's drop, sitting beside it; or the want's carry and lead,
      //  helpWorking: the clock holds, as for hiding)
      // (a STORY PANEL holds play, ENG-41A P6, stagePanel.ts: the stage itself stands still while its lines show and his thumbs do nothing;
      //  he is waiting it out, as a player reads it, never stuck. The clock HOLDS, so a real stall after it still counts from where it was)
      // (holding still for a watcher, its glance or its pass (or a sleeping roof-rail head's drift over him, railPlan: ENG-RAIL): he is
      //  waiting, not stuck. The clock HOLDS, it does not start over, so a spot
      //  he cannot get past is still a spot he cannot get past: ENG-WATCH, the glance's freezes inside 1-7's dip had read as 'stuck')
    } else {
      this.noProg += DT;
      if (this.noProg >= 8 && !this.stuckOpen) {
        // (described where he stands; in the air mid-try, as the spot he keeps falling back to was)
        const g = this.ground;
        const w = p.grounded ? null : this.whatAt.find((q) => Math.abs(q.x - g.x) < 80 && Math.abs(q.y - g.y) < 40);
        const dir = (this.prog.target(p)?.x ?? p.x + 1) >= p.x ? 1 : -1;
        // (on a vine, his hands on it and no way on: named too, so a stall there is never a run with no stuck spot. BUILD-26l)
        const d = w ?? (p.grounded ? this.describe(dir) : held ? { what: `on a vine at ${Math.round(p.x)},${Math.round(p.y)} with no way on`, step: null, dip: null, puzzle: false } : null);
        if (d) {
          const at = p.grounded || held ? p : g;
          this.stuckOpen = { x: Math.round(at.x), y: Math.round(at.y), t: +(t - this.noProg).toFixed(1), dur: 8, what: d.what, step: d.step, dip: d.dip, puzzle: d.puzzle, rescued: false };
          this.stuck.push(this.stuckOpen);
        }
      }
      if (this.stuckOpen) this.stuckOpen.dur = +this.noProg.toFixed(1);
      const fallbacks = this.mem.fails(p.x, p.y);
      if (this.noProg >= (this.opts.rescueAfter ?? 20) || (fallbacks >= (this.who.holdQ ? 8 : 5) && this.noProg > 8.5)) {
        if (!this.rescue()) this.end = 'stranded';
      }
    }
    // out of lives: Continue, as a player does
    if (e.isGameOver && e.outOfLives) {
      this.gameOvers++;
      e.isRunning = true;
      e.continueFromCheckpoint();
      this.respawned();
    }
    // the sealed shrine: once Dot has said why (a 'must' line: "It's sealed. Defeat ... first."), he turns back for the nearest animal
    // still out (a purge on a stage that names a cast, by its own goal and animals); with none to find, or after 12 turns, he stands a moment and gives up
    this.huntMore = false;
    if (this.hunt) {
      const m = (e.enemies as Array<{ id: number; x: number; y: number; defeated?: boolean; kit?: { leaving?: unknown } }>).find((q) => q.id === this.hunt!.id);
      if (!m || m.defeated || m.kit?.leaving || t - this.hunt.more > 20) {
        this.hunt = null;
        this.home = Infinity;
      } else {
        const d = Math.abs(m.x - p.x) + Math.abs(m.y - p.y);
        if (d < this.hunt.best - 2) {
          this.hunt.best = d;
          this.hunt.more = t;
          this.huntMore = true;
        }
      }
    }
    if (this.home !== null && !this.hunt) {
      const d = Math.abs((this.sim.stage as { exitTotemX: number }).exitTotemX - p.x);
      if (d < this.home - 2) {
        this.home = d;
        this.huntMore = true;
      }
    }
    if (this.sealed()) {
      this.home = null;
      const told = this.dot.shown.some((q) => q.kind === 'must' && t - q.t0 < 12);
      // (only on a stage whose data names a cast, castPlay.ts: elsewhere the bot's runs are measurements that set game numbers, 5-9's
      // Easy goal from the kid's runs, firstTimerBot.test.ts, and stay as they were measured)
      if (!this.hunt && told && e.cast && this.turnBacks < 12 && this.goal && this.goal.got < this.goal.need) {
        const left = (e.enemies as Array<{ id: number; x: number; y: number; defeated?: boolean; type: string; kit?: { leaving?: unknown } }>)
          .filter((q) => !q.defeated && !q.kit?.leaving && q.type !== 'boss')
          .sort((a, b) => Math.abs(a.x - p.x) + Math.abs(a.y - p.y) - (Math.abs(b.x - p.x) + Math.abs(b.y - p.y)));
        if (left.length) {
          this.hunt = { id: left[0].id, best: Infinity, since: t, more: t };
          this.turnBacks++;
        }
      }
      // (a door that opens on the little ones home: while one is still on its way to it, he waits for it, LINE_SKILL.fetch)
      const coming = LINE_SKILL.fetch && ((this.e.follow?.line ?? []) as Array<{ state: string }>).some((f) => f.state === 'follow' || f.state === 'join');
      if (!this.hunt && !coming) this.sealedT += DT;
    }
    if (p.grounded) this.ground = { x: p.x, y: p.y };
    if (p.x > this.maxX) this.maxX = p.x;
    const on = along(this.mode, p);
    if (Number.isNaN(this.farOn) || reached(this.mode, on, this.farOn)) this.farOn = on;
    if (this.who.holdQ && this.frames % 15 === 0) this.xTrace.push(Math.round(p.x));
    // (the frame's own movement, for the next frame's choices: by then lastX and lastY are where he already is)
    this.moveX = p.x - this.lastX;
    this.moveY = p.y - this.lastY;
    const step = Math.hypot(p.x - this.lastX, p.y - this.lastY);
    if (step < 100) this.walked += step;
    // (set down by the GAME: a respawn at a flag, a river's splash-back, a put-back; a jump in his place no move of his makes. His place
    //  along the way is found where he now stands, and a climb back read off where he was is over. BUILD-24b, 2-4: the respawn's relocate
    //  (respawned, called from loseLife) read the spot he drowned at, a frame before the game moved him to the flag, and Easy's splash-back
    //  never relocated at all; 900 px off the way, under a liana's catch, pitWayBack set a 20 s climb back the wrong way, and 8 runs of
    //  the calibrated tiers were rescued for it. pitClimb.test.ts 'set down by the game'. Not on the run's first frame: its last place is
    //  wherever the run was made, and a harness that stands him after (pitClimb's shallow pit) has already found his place)
    if (step >= 100 && !this.placed && this.frames > 1) {
      const top = this.prog.best;
      (this.prog.overLine = !!this.lineOverhead(), this.prog).relocate(p);
      this.climbBack = null;
      // (a put-back by the game spends the edge he drew for the lip he left and the late press armed for it: edgePlan's 'kept until he
      //  jumps or is put back'. A teaching river's splash-back (engine.ts river.safe, safeWater) moves him with no loseLife or softFall,
      //  so respawned() never ran for it: 2-2 child Easy 21 (R-165.465 C6) walked off #92 on a late press, splashed back, and walked off
      //  the same lip again on the press armed before the splash, 8 times, rescued. hopJudged.test.ts 'a put-back by the game')
      //  The edge plan's stand is that plan too ('stand', held in `standing` until he jumps): kept, it held him wherever the game set
      //  him down, the lip he stood for left behind. 2-1 child Normal 20 on C10 (R-165.465): stood for #41's front, splashed back to
      //  x 8,424, and the stand held him there until rescued. hopJudged.test.ts 'a put-back by the game spends the edge plan's stand')
      this.edge = null;
      this.lateArmed = null;
      this.standing = null;
      // (set down at the same place again and again, never getting further: three are a loop, as three falls back are, and he is put
      // past. A splash-back costs no life, and each relocate wound his progress back, so the walk on to the same pond counted as
      // progress and no rescue ever came: 2-3's sinking-pad pond, the kid Normal set down at its near bank every 20 s to the 1200 s cap,
      // 34 of 40 seeds, ENG-CAGE)
      const sd = this.setDowns;
      // ("no further": within two route points, about a step, of his best at the first set-down; the frame he is caught on varies)
      if (sd && Math.abs(sd.x - p.x) < 80 && Math.abs(sd.y - p.y) < 40 && top <= sd.top + 2) sd.n++;
      else this.setDowns = { x: p.x, y: p.y, top, n: 1 };
      if (this.setDowns!.n >= this.tries3) {
        this.setDowns = null;
        const at = this.prog.pts[top] ?? p;
        const note = { x: Math.round(at.x), y: Math.round(at.y), t: +this.t.toFixed(1), dur: 0, what: `set down here ${this.tries3} times`, step: null, dip: null, puzzle: false, rescued: false };
        this.stuck.push(note);
        this.prog.hi = Math.max(this.prog.hi, top);
        if (!this.rescue(note)) this.end = 'stranded';
      }
    }
    this.placed = false;
    this.lastX = p.x;
    this.lastY = p.y;
  }

  /** the whole run, until the shrine, a sealed shrine, or the time cap */
  /** one frame of the dark's watch: the rims he goes over, with when each landing's light woke (the engine's own glowWake) */
  private watchRims() {
    if (this.rimWatch === undefined) {
      const rims = darkRims(this.sim.stage as Parameters<typeof darkRims>[0]);
      // (the dark's lights: a crossing is lit if the light he comes down in is lit, R-165.598)
      const lights = ((this.sim.stage as { zones?: readonly Zone[] }).zones ?? []).filter((z) => z.kind === 'dark').flatMap((z) => z.lights ?? []);
      this.rimWatch = rims.length ? new RimWatch(rims, lights) : null;
    }
    if (!this.rimWatch) return;
    const e = this.e as unknown as { gameTime: number; glowWake: Map<number, number> };
    this.rimWatch.step(e.gameTime, this.sim.p, (l) => e.glowWake.get(l.id ?? -1));
  }

  /**
   * THE HELD THUMB (ENG-BOTS2, 12-22; ENG-W5D's shape, DIRECT-53's find). A finger sends its direction once, when it goes down or turns, and
   * nothing while it is held; a sim that sets the pad afresh each frame put back whatever the game had wiped, so no bot saw a child stand still
   * after a soft seat until he lifted his thumb. With the game's own input (RunOptions.realInput) every frame is checked: what he holds left or
   * right, the input must still say. A spell where it does not is written down (castBots.ts fails the run). Put back or started again, his
   * presses are dropped on purpose: not looked at till he next turns his thumb
   */
  readonly heldLost: Array<{ t: number; x: number; dir: -1 | 1; frames: number }> = [];
  private thumb: { dir: -1 | 0 | 1; free: boolean; lost: boolean; lives: number } = { dir: 0, free: false, lost: false, lives: -1 };
  private thumbKept(pad: Pad): void {
    if (!this.opts.realInput) return;
    const p = this.sim.p, w = this.thumb, st = this.e.input.state;
    const dir = pad.left && !pad.right ? -1 : pad.right && !pad.left ? 1 : 0;
    if (dir !== w.dir) w.free = false;
    w.dir = dir;
    if (w.lives < 0) w.lives = this.e.lives;
    if (this.placed || this.e.lives !== w.lives || (this.frames > 1 && Math.hypot(p.x - this.lastX, p.y - this.lastY) >= 100)) w.free = true;
    w.lives = this.e.lives;
    const lost = dir !== 0 && !w.free && !(dir > 0 ? st.right && !st.left : st.left && !st.right);
    if (lost && !w.lost) this.heldLost.push({ t: +this.t.toFixed(1), x: Math.round(p.x), dir: dir as -1 | 1, frames: 0 });
    if (lost) this.heldLost[this.heldLost.length - 1].frames++;
    w.lost = lost;
  }

  play(): this {
    // (three times the stage's own length where it has one (STAGE_SECONDS), as 360 s is for a two-minute stage: World 4's longer stages ran out of time at 360 s while
    // the bot was still making its way up, round 5 2026-10-29)
    const cap = this.opts.cap ?? Math.max(360, 3 * (STAGE_SECONDS[this.id] ?? 0));
    const e = this.e, again = new PushAgain(this.e, this.who.stopReact);
    while (this.t < cap) {
      this.pressWant = undefined;
      this.prog.overLine = !!this.lineOverhead();
      const pad = again.pad(this.pad());
      this.sim.frame(pad);
      this.thumbKept(pad);
      this.watchRims();
      if (PRESS_TRACE.on && pad.press && this.pressWant !== undefined) PRESS_TRACE.rows.push({ want: this.pressWant, got: this.t });
      if (this.hopOpen) {
        const o = this.hopOpen;
        if (e.lives < o.lives) { o.row.landed = 'lost'; this.hopOpen = null; }
        else if (!this.sim.p.grounded) o.air = true;
        else if (o.air) { o.row.landed = this.sim.standingOn; o.row.landedType = (this.sim.platforms.find((q) => q.id === this.sim.standingOn) ?? this.floorAt(this.sim.p.x, this.sim.p.y, 6))?.type; this.hopOpen = null; }
      }
      if (HOP_TRACE.on && !this.sim.p.grounded && !this.hopOpen) this.judged = null;
      this.opts.onFrame?.(this.sim, this);
      { const on = this.sim.p.grounded ? this.sim.platforms.find((q) => q.id === this.sim.standingOn) : undefined; if (this.wasOnLog && on && on.type !== 'drift') this.handed++; this.wasOnLog = !!on && on.type === 'drift'; }
      {
        const p = this.sim.p, sw = !!p.isVineSwinging;
        if (sw && !this.wasSwinging && this.lastFloorLog) this.fromLog++;
        if (sw) this.lastSwung = true;
        if (p.grounded) {
          const log = this.wasOnLog;
          if (this.lastSwung && log) this.ontoLog++;
          this.lastSwung = false;
          this.lastFloorLog = log;
        }
        this.wasSwinging = sw;
      }
      if (TRACE_FRAMES && this.t > TRACE_FRAMES[0] && this.t < TRACE_FRAMES[1]) process.stderr.write(`    f ${this.t.toFixed(2)} ${Math.round(this.sim.p.x)},${Math.round(this.sim.p.y)} g${+this.sim.p.grounded} vx${Math.round(this.sim.p.vx)} pad ${JSON.stringify(pad)} meant ${JSON.stringify(this.meantPad)} on ${this.e.standingOnId}\n`);
      this.frames++;
      e.guideView(this.view);
      this.dot.tick(this.view, this.t, (tp) => this.far(tp));
      this.after();
      if (e.exitTotemReached) {
        this.end = 'shrine';
        // (a stage with no quota (an ascent, a sprint: engine.ts's progress `default`) counts its goal as the shrine itself; the engine
        // reports that a frame after the one that reaches it, which the loop never plays, so the goal reads 0 of 1 at the shrine)
        if (this.goal && !QUOTA_TYPES.has(String(this.sim.e.currentStage.config.objectiveType))) this.goal.got = Math.max(this.goal.got, this.goal.need);
        break;
      }
      if (this.sealedT > 3) {
        this.end = 'sealed door';
        break;
      }
      if (this.end === 'stranded') break;
    }
    return this;
  }

  /** the faces that stopped his walk dead: one per spot, and whether the first plain jump there got him over */
  stopsReport(): FTRun['stops'] {
    const firsts: Array<{ x: number; y: number; h: number; ok?: boolean }> = [];
    for (const st of this.stops) if (!firsts.some((q) => Math.abs(q.x - st.x) < 60 && Math.abs(q.y - st.y) < 30)) firsts.push(st);
    return { n: firsts.length, firstJumpFailed: firsts.filter((q) => q.ok === false).length, heights: [...new Set(firsts.filter((q) => q.ok === false).map((q) => Math.round(q.h)))].sort((a, b) => a - b) };
  }

  loopsReport() {
    return this.mem.loops().map((l) => {
      const near = this.whatAt.find((w) => Math.abs(w.x - l.x) < 80 && Math.abs(w.y - l.y) < 40) ?? this.stuck.find((s) => Math.abs(s.x - l.x) < 160) ?? null;
      return { ...l, what: near?.what ?? '', step: near?.step ?? null, dip: near?.dip ?? null, puzzle: !!near?.puzzle };
    });
  }

  goalNow() {
    return this.goal;
  }
}

/** hold the way on from the very first frame for 5 s (no jumps at all): what costs a heart or a life before anyone could react */
export function holdOn(id: string, seed: number, who: FirstTimer): { hit: Harm | null; life: Harm | null } {
  // (on a fresh phone, and the phone as it was is put back after: this probe is not part of the player's own play)
  const saved = phoneState();
  freshPhone(who.setting);
  try {
    return holdOnHere(id, seed);
  } finally {
    restorePhone(saved);
    setDifficulty(who.setting);
  }
}

/** what the phone remembers (lessons seen, tips heard, settings) */
export function phoneState(): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k !== null) out.push([k, localStorage.getItem(k) ?? '']);
    }
  } catch {
    /* none */
  }
  return out;
}
export function restorePhone(st: Array<[string, string]>): void {
  try {
    localStorage.clear();
    for (const [k, v] of st) localStorage.setItem(k, v);
  } catch {
    /* none */
  }
}

function holdOnHere(id: string, seed: number): { hit: Harm | null; life: Harm | null } {
  const sim = new RealPlay(id, seed);
  sim.safe = false;
  const e = sim.e as Eng;
  sim.p.invincibleTimer = 0;
  let life: Harm | null = null;
  e.loseLife = (reason: string) => {
    life ??= { kind: 'life', t: +sim.t.toFixed(1), x: Math.round(sim.p.x), y: Math.round(sim.p.y), cause: reason === 'hurt' ? 'hit' : reason, onScreen: null };
    sim.died = true;
  };
  let hit: Harm | null = null;
  let hp = sim.p.hp;
  for (let i = 0; i < 5 * 30 && !sim.died; i++) {
    sim.frame({ right: true });
    if (sim.p.hp < hp && !hit) hit = { kind: 'hit', t: +sim.t.toFixed(1), x: Math.round(sim.p.x), y: Math.round(sim.p.y), cause: 'hit', onScreen: null };
    hp = sim.p.hp;
  }
  return { hit, life };
}

/** one stage, one setting: the run, judged */
export function firstTimer(id: string, seed: number, who: FirstTimer, opts: RunOptions & { fresh?: boolean; trial?: number } = {}): FTRun {
  const t0 = Date.now();
  const hold = holdOn(id, seed, who);
  if (opts.fresh !== false) freshPhone(who.setting);
  else setDifficulty(who.setting);
  // (the engine's own chances, the eagle's passes and the like, are seeded too: the same seed plays the same run)
  const mr = Math.random;
  Math.random = rng(seed * 104729 + (opts.trial ?? 0) * 31 + salt(who, 3, 5));
  let run: FirstTimerRun;
  try {
    run = new FirstTimerRun(id, seed, who, opts).play();
  } finally {
    Math.random = mr;
  }
  const end = run.t;
  // (FT_MISSED=1: the goal's pickups he never took, by x and what carried them, to trace a sealed door: BUILD-22)
  if (typeof process !== 'undefined' && process.env.FT_MISSED) {
    const cs = (run.sim.e as unknown as { collectibles: Array<{ type: string; x: number; y: number; collected: boolean; rides?: { id: number } }> }).collectibles;
    const left = cs.filter((c) => (c.type === 'flower' || c.type === 'leaf') && !c.collected);
    process.stderr.write(`  missed ${left.length}: ${left.map((c) => `${Math.round(c.x)},${Math.round(c.y)}${c.rides ? `@${c.rides.id}` : ''}`).join(' ')}\n`);
  }
  const harms = run.harms.map((h) => ({ ...h, t: +h.t.toFixed(1), x: Math.round(h.x), y: Math.round(h.y) }));
  const mins = Math.max(0.25, end / 60);
  const shown = run.dot.shown;
  const dot = dotReport(shown, end);
  const fh = firstHarms(run.harms, shown, who.heed);
  const loops = run.loopsReport();
  const out: FTRun = {
    who: who.name,
    setting: who.setting,
    seed,
    end: run.end,
    time: +end.toFixed(1),
    x: Math.round(run.sim.p.x),
    progress: +run.prog.share.toFixed(3),
    goal: run.goalNow(),
    holdOn: hold,
    ...(run.catches ? { catches: run.catches } : {}),
    ...(run.heldLost.length ? { heldLost: run.heldLost } : {}),
    ...(run.railHeld > 0 ? { railHeld: { total: +run.railHeld.toFixed(1), longest: +run.railHeldLongest.toFixed(1) } } : {}),
    opening: harms.filter((h) => h.t < 5),
    harms,
    perMin: { hits: +(harms.filter((h) => h.kind === 'hit').length / mins).toFixed(2), lives: +(harms.filter((h) => h.kind === 'life').length / mins).toFixed(2) },
    softFalls: run.softFalls.length,
    spurs: run.spursMet.size,
    handed: run.handed,
    ontoLog: run.ontoLog,
    fromLog: run.fromLog,
    gameOvers: run.gameOvers,
    firstHarm: fh,
    stuck: run.stuck,
    loops,
    stops: run.stopsReport(),
    puzzles: run.puzzles,
    ...(Object.values(run.beads).some((n) => n > 0) ? { beads: { ...run.beads } } : {}),
    ...(Object.values(run.wants).some((n) => n > 0) ? { wants: { ...run.wants } } : {}),
    ...(run.friends.landed > 0 ? { friends: { ...run.friends } } : {}),
    ...(run.beadThrows.length ? { beadThrows: [...run.beadThrows] } : {}),
    ...(run.gaveMet.size ? { gives: { met: run.gaveMet.size, done: ((run.e as unknown as { kit?: { rooms: Array<{ traders: Array<{ spec: { keep?: true }; done: boolean }> }> } | null }).kit?.rooms ?? []).flatMap((r) => r.traders).filter((q) => q.spec.keep && q.done).length } } : {}),
    ...(run.ledMet.size ? { leads: { met: run.ledMet.size, home: ((run.e as unknown as { leads?: Array<{ l: Led }> }).leads ?? []).filter((q) => q.l.phase === 'home').length } } : {}),
    rescues: run.rescues,
    bonkHops: run.bonkHops,
    adopted: run.adopted,
    rescueXs: run.rescueXs,
    rescueWhat: run.rescueWhat,
    softFallXs: run.softFalls.map((f) => Math.round(f.x)),
    dot,
    flags: [],
    tries: run.tries,
    noRoute: run.noRoute,
    turns: { n: run.turns, lag: +run.turnLag.toFixed(1) },
    backtrack: { route: run.routeRatio, bot: run.end === 'shrine' && run.direct > 0 && run.rescues === 0 ? +(run.walked / run.direct).toFixed(2) : null },
    frames: run.frames,
    ...(who.holdQ ? { secondPressMs: run.secondPressMs, maxX: Math.round(run.maxX), far: Math.round(run.farOn), xTrace: run.xTrace } : {}),
    ...(run.sim.e.cast ? { cast: castTally({ cast: run.sim.e.cast, player0: run.start }, run.knows('trap')) } : {}),
    ...(run.turnBacks ? { turnBacks: run.turnBacks } : {}),
    ...(run.rimWatch ? { dark: { crossed: run.rimWatch.crossings.filter((c) => !c.climbed).length, climbed: run.rimWatch.crossings.filter((c) => c.climbed).length, unlit: litAhead(run.rimWatch.crossings, who.setting), gaveUp: run.glowGiveUps, edgeTurns: run.glowEdgeTurns, loop: rimLoop(run.rimWatch.crossings) } } : {}),
    ms: Date.now() - t0,
  };
  out.flags = flagsFor(out);
  return out;
}

export interface CastTally { animals: number; cleared: Record<string, number>; left: number; traps: number; sprung: number; firstSprung: boolean; told: boolean }
/** the cast at the run's end, from the engine's own state (any stage that names a cast: no stage, kind or way is named here) */
/** (`told`: he learned the trap from Dot; `firstSprung`: the trap he comes to first, the nearest to the stage's start, is sprung) */
export function castTally(e: { cast: { members: Array<{ cleared: boolean; s: { beatenBy?: string | null } }>; traps: Array<{ phase: string; post: { x: number } }> }; player0?: { x: number } }, told = false): CastTally {
  const c = e.cast;
  const cleared: Record<string, number> = {};
  for (const m of c.members) if (m.cleared) cleared[m.s.beatenBy ?? '?'] = (cleared[m.s.beatenBy ?? '?'] ?? 0) + 1;
  const x0 = e.player0?.x ?? 0;
  const first = [...c.traps].sort((a, b) => Math.abs(a.post.x - x0) - Math.abs(b.post.x - x0))[0];
  return { animals: c.members.length, cleared, left: c.members.filter((m) => !m.cleared).length, traps: c.traps.length, sprung: c.traps.filter((t) => t.phase !== 'set').length, firstSprung: !!first && first.phase !== 'set', told };
}

/** what the run says needs looking at, worst first; each names the rule it breaks (RULES, from reference/STAGE-RULES.md) */
export function flagsFor(r: FTRun): Flag[] {
  const f: Flag[] = [];
  const add = (rule: RuleId, kind: Flag['kind'], sev: number, x: number | null, t: number | null, what: string) => f.push({ sev, kind, rule, x, t, what });
  const cause = (c: string) => (c === 'water' ? 'drowned' : c === 'pit' ? 'fell' : c === 'watcher' ? 'the watching eagle' : c.startsWith('foe:') ? `a ${c.slice(4)}` : c);
  const S = RULES.opening.secs;
  // Opening seconds: holding the way on from the first frame, and the bot's own first seconds
  if (r.holdOn.life) add('opening', 'opening', 100, r.holdOn.life.x, r.holdOn.life.t, `holding the way on from the start costs a life at ${r.holdOn.life.t} s (${cause(r.holdOn.life.cause)})`);
  else if (r.holdOn.hit) add('opening', 'opening', 85, r.holdOn.hit.x, r.holdOn.hit.t, `holding the way on from the start costs a heart at ${r.holdOn.hit.t} s`);
  for (const h of r.opening) add('opening', 'opening', h.kind === 'life' ? 95 : 80, h.x, h.t, `${h.kind === 'life' ? 'life lost' : 'hit'} in the first ${S} s (${cause(h.cause)}${h.onScreen === false ? ', from off screen' : ''})`);
  // ... and the first tip comes before the first hazard it teaches
  for (const h of r.firstHarm) {
    if (h.ok) continue;
    add('opening', 'before-tip', h.kind === 'life' ? 72 : 62, h.x, h.t, `${cause(h.cause)} ${h.kind === 'life' ? 'costs a life' : 'hits him'} at ${h.t} s; ${h.tip ? `Dot's tip that teaches it is on screen at ${h.tip.t} s ("${h.tip.text}")` : 'no tip of Dot teaches it'}`);
  }
  // 1-7's eagle: the first swoop must be harmless; swoops from on screen; hiding must work
  const eagle = r.harms.filter((h) => h.cause === 'watcher' && h.kind === 'hit');
  if (eagle.length) {
    const h = eagle[0];
    add('eagle', 'eagle', 68, h.x, h.t, `the watching eagle's first strike hurts (pass ${(h.pass ?? 0) + 1}, at ${h.t} s)${h.bush === null || h.bush === undefined ? ', no bush at his level' : h.bush > 150 ? `, the nearest bush ${h.bush} px away` : ''}${h.hiding ? ', while he was going for a bush' : ''}`);
    const off = eagle.filter((e) => e.onScreen === false).length;
    if (off) add('eagle', 'eagle', 64, null, null, `${off} of the eagle's ${eagle.length} strikes come from off screen`);
    const gaps = eagle.slice(1).map((e, i) => e.t - eagle[i].t);
    if (eagle.length > 1) add('eagle', 'eagle', 52 + Math.min(10, eagle.length), null, null, `the eagle hits him ${eagle.length} times (every ${Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length)} s on average; ${eagle.filter((e) => e.hiding).length} while he was hiding or going for a bush)`);
  }
  // Plain walk: a face or dip that stops a plain walk dead, a dip with no one-jump way out
  for (const l of r.loops) {
    // (a step or dip a jump should carry: waist to chest high; a taller face is a wall, a question of the way on)
    // (Plain walk: a dip (higher ground both sides) he cannot get out of, or a step up to chest height a plain jump does not carry; a
    // taller face on its own, or a fall, is a question of the way on)
    const dipOrStep = l.dip !== null || (l.step !== null && l.step <= 110);
    add(l.puzzle ? 'wayOn' : dipOrStep ? 'plainWalk' : 'wayOn', 'loop', (l.puzzle ? 30 : 50) + 4 * Math.min(6, l.n), l.x, null,
      `${l.deaths ? `lost ${l.deaths} lives${l.n > l.deaths ? ` and fell back ${l.n - l.deaths} times` : ''} at the same spot` : `fell back into the same spot ${l.n} times`} (${l.doubles} double jumps tried)${l.what ? `: ${l.what}` : ''}`);
  }
  if (r.stops.firstJumpFailed) add('plainWalk', 'stuck', 46, null, null, `${r.stops.firstJumpFailed} of the ${r.stops.n} faces that stopped his walk dead were not got over by his first plain jump (heights ${r.stops.heights.join(', ')} px)`);
  for (const s of r.stuck) {
    if (s.puzzle) continue;
    const plain = s.dip !== null || (s.step !== null && s.step <= 110);
    add(plain ? 'plainWalk' : 'wayOn', 'stuck', 44 + Math.min(16, s.dur / 2), s.x, s.t, `no progress for ${Math.round(s.dur)} s: ${s.what}${s.rescued ? ' (the bot was put further on)' : ''}`);
  }
  // the outcome
  if (r.noRoute) add('outcome', 'unfinished', 20, null, null, 'the inspector traced no route here, so the bot headed straight for the shrine: check this stage by hand');
  if (r.end !== 'shrine') add('outcome', 'unfinished', r.end === 'sealed door' ? 30 : 66, r.x, r.time, r.end === 'sealed door' ? `reached the shrine short of the goal (${r.goal?.got ?? '?'} of ${r.goal?.need ?? '?'})` : `did not reach the shrine (${r.end}, ${Math.round(r.progress * 100)}% along the way)`);
  const hits = r.harms.filter((h) => h.kind === 'hit').length, lives = r.harms.filter((h) => h.kind === 'life').length;
  if (r.perMin.hits > RULES.outcome.hitsPerMin || r.perMin.lives > RULES.outcome.livesPerMin) add('outcome', 'harm-rate', 40 + Math.min(15, r.perMin.lives * 10 + r.perMin.hits), null, null, `${hits} hits and ${lives} lives lost in ${Math.round(r.time)} s (${r.perMin.hits} hits, ${r.perMin.lives} lives a minute)${r.gameOvers ? `, ${r.gameOvers} game overs` : ''}`);
  // Dot pacing
  for (const l of r.dot.long) add('dot', 'dot-long', l.outOfReach ? 36 : 28, null, l.t, `"${l.text}" up ${Math.round(l.dur)} s${l.outOfReach ? ' with its thing out of reach' : ''}`);
  for (const p of r.dot.repeats) add('dot', 'dot-repeat', 20 + 2 * p.n, null, p.at[1], `"${p.text}" said ${p.n} times (at ${p.at.join(', ')} s)`);
  for (const p of r.dot.reteach) add('dot', 'dot-reteach', 24, null, p.t, `"${p.text}" teaches a move he had already done`);
  if (r.dot.quick.length) add('dot', 'dot-quick', 14 + Math.min(10, r.dot.quick.length), null, r.dot.quick[0].t, `${r.dot.quick.length} of her ${r.dot.heard} lines start under ${RULES.dot.gap} s after the one before (first at ${r.dot.quick[0].t} s: "${r.dot.quick[0].text}", ${r.dot.quick[0].gap} s after "${r.dot.quick[0].after}")`);
  for (const p of r.dot.wordy) add('dot', 'dot-words', 12, null, p.t, `"${p.text}" is ${p.words} words (under ${RULES.dot.words})`);
  return f.sort((a, b) => b.sev - a.sev);
}

// ───────────────────────────── the Gemini gates (Part 2 §8; GEMINI-LEDGER F3, F5) ─────────────────────────────

/** one jump edge: every try he made from one spot (60 px across, 30 px up), across all runs */
export interface Edge {
  x: number;
  y: number;
  tries: number;
  ok: number;
  /** survival rate: tries that got him on without a hit or a lost life */
  sr: number;
  /** first try (s) */
  t: number;
  /** the first good try, when there was one */
  good?: Try;
}

export function edgesOf(tries: Try[]): Edge[] {
  const out: Edge[] = [];
  for (const tr of [...tries].sort((a, b) => a.t0 - b.t0)) {
    let e = out.find((q) => Math.abs(q.x - tr.x) < 60 && Math.abs(q.y - tr.y) < 30);
    if (!e) out.push((e = { x: Math.round(tr.x), y: Math.round(tr.y), tries: 0, ok: 0, sr: 0, t: +tr.t0.toFixed(1) }));
    e.tries++;
    if (tr.ok) {
      e.ok++;
      e.good ??= tr;
    }
  }
  for (const e of out) e.sr = +(e.ok / e.tries).toFixed(2);
  return out;
}

/**
 * Peak consecutive stress: an edge's risk is the share of his tries there that failed or hurt (0-1); edges with less than a rest pad of
 * plain going between them (2.0 s Easy, 1.0 s Normal: the research's T_min_recovery) are one burst; the peak is the burst with the most.
 */
export function peakStress(edges: Edge[], rest: number): { peak: number; at: { x: number; t: number } | null; bursts: number } {
  const passed = edges.filter((e) => e.good).sort((a, b) => a.good!.t0 - b.good!.t0);
  let peak = 0, at: { x: number; t: number } | null = null, bursts = 0;
  let sum = 0, start: Edge | null = null, lastEnd = -1e9;
  for (const e of passed) {
    const g = e.good!;
    if (g.t0 - lastEnd > rest) {
      if (start) bursts++;
      sum = 0;
      start = e;
    }
    sum += 1 - e.sr;
    if (sum > peak) {
      peak = sum;
      at = { x: start!.x, t: +start!.good!.t0.toFixed(1) };
    }
    lastEnd = g.t1;
  }
  if (start) bursts++;
  return { peak: +peak.toFixed(2), at, bursts };
}

/**
 * The input window of a jump, in the real engine: from a short walk-up to where he took off, the press is moved a frame earlier or later
 * at a time (with his own flick and his own second flick) until it no longer lands where his good try did. The window is how many
 * frames work in a row around his own take-off, at 30 fps. Only jumps he took running (a gap, a ledge), on still ground to still ground
 * (a moving platform's timing is not the press's); the world around it (an animal walking) is as it is at that moment of a fresh run.
 */
export function inputWindows(id: string, seed: number, who: FirstTimer, edges: Edge[], max = 12): Array<{ x: number; y: number; frames: number; ms: number; wide: boolean }> {
  setDifficulty(who.setting);
  const sim = new RealPlay(id, seed);
  const still = (pid: number) => {
    const q = sim.platforms.find((pl) => pl.id === pid);
    return !!q && q.type !== 'moving' && q.type !== 'drift' && q.type !== 'fragile';
  };
  const floorAt = (x: number, y: number) => sim.platforms.find((q) => !q.broken && x >= q.x && x <= q.x + q.width && Math.abs(q.y - y) < 3);
  const out: Array<{ x: number; y: number; frames: number; ms: number; wide: boolean }> = [];
  const pick = edges.filter((e) => e.good && e.good.running && e.good.land && still(e.good.land.id) && e.good.dir !== 0).sort((a, b) => a.sr - b.sr || a.t - b.t).slice(0, max);
  for (const e of pick) {
    const g = e.good!;
    const dir = g.dir as -1 | 1;
    const from = floorAt(g.x, g.y);
    if (!from || !still(from.id)) continue;
    const run = Math.min(150, dir > 0 ? g.x - from.x - 4 : from.x + from.width - g.x - 4);
    if (run < 40) continue;
    const sx = g.x - dir * run;
    const side: Pad = dir > 0 ? { right: true } : { left: true };
    // frames of walking until he is where he took off
    sim.stand(sx, from.y);
    let n0 = 0;
    while (n0 < 45 && (sim.p.x - g.x) * dir < 0) {
      sim.frame(side);
      n0++;
    }
    const holdF = Math.max(2, Math.round(g.hold / DT));
    const tryAt = (n: number): boolean => {
      if (n < 1) return false;
      sim.stand(sx, from.y);
      for (let i = 0; i < n; i++) sim.frame(side);
      let air = false, pressed2 = false;
      for (let i = 0; i < 90; i++) {
        const pad: Pad = { ...side };
        if (i === 0) pad.press = true;
        if (i < holdF) pad.jump = true;
        if (g.kind === 'double' && !pressed2 && i > holdF && !sim.p.grounded && sim.p.vy > -80) {
          pressed2 = true;
          pad.press = true;
          pad.jump = true;
        }
        sim.frame(pad);
        if (sim.died) return false;
        if (!sim.p.grounded) air = true;
        else if (air) return sim.standingOn === g.land!.id || (Math.abs(sim.p.y - g.land!.y) < 6 && Math.abs(sim.p.x - g.land!.x) < 160);
      }
      return false;
    };
    if (!tryAt(n0)) continue; // (not reproduced from a fresh start: left out)
    let lo = 0, hi = 0;
    while (hi < 8 && tryAt(n0 + hi + 1)) hi++;
    while (lo < 10 && tryAt(n0 - lo - 1)) lo++;
    const frames = lo + hi + 1;
    out.push({ x: e.x, y: e.y, frames, ms: Math.round(frames * DT * 1000), wide: hi >= 8 || lo >= 10 });
  }
  return out;
}

export interface Gates {
  survival: { gate: number; edges: number; min: number | null; below: Array<{ x: number; y: number; sr: number; tries: number }> };
  window: { gate: number; measured: number; min: { x: number; ms: number } | null; below: Array<{ x: number; ms: number }> };
  stress: { gate: number; peak: number; at: { x: number; t: number } | null; bursts: number };
  backtrack: { gate: [number, number]; route: number | null; bot: number | null };
  turns: { n: number; lag: number };
}

/** the gates for one stage and setting, over all its runs */
export function gatesFor(setting: FirstTimer['setting'], tries: Try[], windows: Array<{ x: number; ms: number }>, route: number | null, bot: number | null, turns: { n: number; lag: number }): Gates {
  const G = GATES[setting];
  const edges = edgesOf(tries);
  // (the research flies 20 bots over each edge; with a few runs an edge needs 3 tries before its rate means anything)
  const counted = edges.filter((e) => e.tries >= 3);
  const below = counted.filter((e) => e.sr < G.survival).map((e) => ({ x: e.x, y: e.y, sr: e.sr, tries: e.tries }));
  const wmin = windows.length ? windows.reduce((a, b) => (b.ms < a.ms ? b : a)) : null;
  return {
    survival: { gate: G.survival, edges: counted.length, min: counted.length ? Math.min(...counted.map((e) => e.sr)) : null, below },
    window: { gate: G.windowMs, measured: windows.length, min: wmin ? { x: wmin.x, ms: wmin.ms } : null, below: windows.filter((w) => w.ms < G.windowMs).map((w) => ({ x: w.x, ms: w.ms })) },
    stress: { gate: G.stress, ...peakStress(edges, G.rest) },
    backtrack: { gate: G.backtrack, route, bot },
    turns,
  };
}

/** Part 2 §8's numbers (Normal's survival is for Worlds 1-5) */
export const GATES = {
  easy: { survival: 0.85, windowMs: 300, stress: 2.5, rest: 2.0, backtrack: [1.0, 1.25] as [number, number] },
  normal: { survival: 0.7, windowMs: 167, stress: 5.5, rest: 1.0, backtrack: [1.15, 1.6] as [number, number] },
} as const;

// ───────────────────────────── one stage, several runs ─────────────────────────────

export interface FTStage {
  id: string;
  who: FirstTimer['name'];
  setting: FirstTimer['setting'];
  seed: number;
  trials: number;
  /** each run (thumb seeds differ), without its tries */
  runs: Array<Omit<FTRun, 'tries'>>;
  gates: Gates;
  windows: Array<{ x: number; y: number; frames: number; ms: number; wide: boolean }>;
  /** the runs' findings, one per spot and kind, worst first, with how many runs had it */
  flags: Array<Flag & { runs: number }>;
  ms: number;
}

/** a stage on one setting: `trials` runs (the same layout, different thumbs), the gates over all of them, the findings merged */
export function firstTimerStage(id: string, seed: number, who: FirstTimer, o: RunOptions & { trials?: number; fresh?: boolean; windows?: number } = {}): FTStage {
  const t0 = Date.now();
  const n = Math.max(1, o.trials ?? 2);
  const runs: FTRun[] = [];
  // (every run starts from the phone as it was: what the first run learned, lessons seen and tips heard, is kept for the next stage)
  if (o.fresh !== false) freshPhone(who.setting);
  const before = phoneState();
  let after = before;
  for (let i = 0; i < n; i++) {
    restorePhone(before);
    runs.push(firstTimer(id, seed, who, { ...o, trial: i, fresh: false }));
    if (i === 0) after = phoneState();
  }
  restorePhone(after);
  const tries = runs.flatMap((r) => r.tries);
  const windows = o.windows === 0 ? [] : inputWindows(id, seed, who, edgesOf(tries), o.windows ?? 12);
  const done = runs.filter((r) => r.backtrack.bot !== null);
  const gates = gatesFor(who.setting, tries, windows, runs[0].backtrack.route, done.length ? +(done.reduce((a, r) => a + r.backtrack.bot!, 0) / done.length).toFixed(2) : null, {
    n: Math.round(runs.reduce((a, r) => a + r.turns.n, 0) / n),
    lag: +(runs.reduce((a, r) => a + r.turns.lag, 0) / n).toFixed(1),
  });
  // the findings: the same kind at the same spot (within 200 px) in several runs is one finding
  const merged: Array<Flag & { runs: number }> = [];
  runs.forEach((r) => {
    const mine = new Set<Flag & { runs: number }>();
    for (const f of r.flags) {
      const textKey = f.what.replace(/[\d.]+/g, '#');
      const m = merged.find((q) => !mine.has(q) && q.rule === f.rule && q.kind === f.kind && (f.x === null || q.x === null ? f.x === q.x && (f.x !== null || q.what.replace(/[\d.]+/g, '#') === textKey || f.kind.startsWith('dot') || f.kind === 'harm-rate' || f.kind === 'unfinished') : Math.abs(q.x - f.x) < 200));
      if (m) {
        m.runs++;
        mine.add(m);
        if (f.sev > m.sev) Object.assign(m, f, { runs: m.runs });
      } else {
        const q = { ...f, runs: 1 };
        merged.push(q);
        mine.add(q);
      }
    }
  });
  for (const f of gateFlags(gates, who.setting)) merged.push({ ...f, runs: n });
  const score = (f: Flag & { runs: number }) => f.sev * (0.6 + 0.4 * (f.runs / n));
  merged.sort((a, b) => score(b) - score(a));
  // (at most 4 of one kind: the rest are named in one line)
  const flags: Array<Flag & { runs: number }> = [];
  const byKind = new Map<string, Array<Flag & { runs: number }>>();
  for (const f of merged) {
    const k = `${f.rule}|${f.kind}`;
    const list = byKind.get(k) ?? [];
    list.push(f);
    byKind.set(k, list);
    if (list.length <= 4) flags.push(f);
  }
  for (const list of byKind.values()) {
    if (list.length <= 4) continue;
    const rest = list.slice(4);
    const xs = rest.map((f) => f.x).filter((x): x is number => x !== null);
    flags.push({ ...rest[0], sev: rest[0].sev - 5, x: null, t: null, what: `and ${rest.length} more like that${xs.length ? ` (x ${xs.slice(0, 8).join(', ')}${xs.length > 8 ? '...' : ''})` : ''}` });
  }
  flags.sort((a, b) => score(b) - score(a));
  return { id, who: who.name, setting: who.setting, seed, trials: n, runs: runs.map(({ tries: _t, ...r }) => r), gates, windows, flags, ms: Date.now() - t0 };
}

/** findings from the gates */
export function gateFlags(g: Gates, setting: FirstTimer['setting']): Flag[] {
  const f: Flag[] = [];
  const pct = (v: number) => `${Math.round(v * 100)}%`;
  for (const b of g.survival.below.slice(0, 6)) f.push({ sev: 40 + 20 * (1 - b.sr / g.survival.gate), kind: 'gate-survival', rule: 'survival', x: b.x, t: null, what: `a jump he gets over ${pct(b.sr)} of the time (${b.tries} tries; gate ${pct(g.survival.gate)} on ${setting === 'easy' ? 'Easy' : 'Normal'})` });
  for (const w of g.window.below.slice(0, 4)) f.push({ sev: 38 + Math.min(12, (g.window.gate - w.ms) / 20), kind: 'gate-window', rule: 'window', x: w.x, t: null, what: `a jump whose press works only within ${w.ms} ms (gate ${g.window.gate} ms)` });
  if (g.stress.peak > g.stress.gate) f.push({ sev: 36, kind: 'gate-stress', rule: 'stress', x: g.stress.at?.x ?? null, t: g.stress.at?.t ?? null, what: `a burst of jumps with stress ${g.stress.peak} before a rest (gate ${g.stress.gate})` });
  const r = g.backtrack.route;
  // (only too long a path is a finding: a straight run under Normal's 1.15 is shown, not flagged)
  if (r !== null && r > g.backtrack.gate[1] + 0.005) f.push({ sev: 18, kind: 'gate-backtrack', rule: 'backtrack', x: null, t: null, what: `the main route is ${r} times the straight line from start to shrine (gate ${g.backtrack.gate[0]}-${g.backtrack.gate[1]})` });
  return f;
}
