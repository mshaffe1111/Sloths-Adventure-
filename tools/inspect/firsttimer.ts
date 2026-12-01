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
import { DT, RealPlay, levelConfig, type Pad } from '../../src/game/realPlay.ts';
import { glanceView, glancing, hurt, touches } from '../../src/game/predators/core.ts';
import type { PredatorDef, PredatorState } from '../../src/game/predators/types.ts';
import { GameEngine, STEP_UP } from '../../src/game/engine.ts';
import { frontBehind, type ChaseRun } from '../../src/game/chase.ts';
import { rollRadius } from '../../src/game/rolling.ts';
import type { Rolling } from '../../src/game/pieces/rollingPiece.ts';
import { MODES, along, reached } from '../../src/game/stageModes.ts';
import type { StageMode } from '../../src/game/stageKit.types.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { GuideQueue, type GuideLine, type MoveId, type TopicId } from '../../src/game/dotGuide.ts';
import { DotSay } from '../../src/game/dotSay.ts';
import { dotHelp, movesDone, seenSkills } from '../../src/game/dotGuideHelp.ts';
import { engineGuideLine } from '../../src/game/dotLines.ts';
import { lessonDotLine, type LessonId } from '../../src/game/lessons.ts';
import { MoveWatch, StruggleWatch, inDanger, type StruggleHelp } from '../../src/game/dotGuideWatch.ts';
import { emptyGuideView, type GuideView } from '../../src/game/dotGuideView.ts';
import { findTarget } from '../../src/game/dotGuidePerch.ts';

/** a move tip about one of these is over once none is in view (as DotGuide.tsx has it) */
const GONE_TOPICS = new Set<TopicId>(['trunk', 'vine', 'rope', 'log', 'foe']);
import { driftX, DRIFT_CATCH, lianasOver, LOG_DROP, logClock, onRiver, riverEnd, type RiverZone } from '../../src/game/river.ts';
import { RIDE } from '../../src/game/ride.ts';
import { padShows } from '../../src/game/pieces/padPiece.ts';
import { PAD_FAIR } from '../../src/game/gen2/rideLay.ts';
import { beatAt, beatOf, type Beat } from '../../src/game/clock.ts';
import { airStep, ASSIST, canGrabSwing, DOUBLE_RISE, FORGIVE, JUMP_RISE, LAND_HALF, PHYS, SWING, reachJump, reachJumpHeld, TIMED, pressLaunches, groundStep, secondJumpV, takeOffStep, vineAmp, vinePeriod } from '../../src/game/physics.ts';
import { MIN_TOUCH_JUMP_HOLD_MS } from '../../src/game/inputEngine.ts';
import { handsAlong } from '../../src/game/pieces/vineSnakePiece.ts';
import { onVine, type SnakeNow } from '../../src/game/vineSnake.ts';
import type { Enemy, Platform, PlayerState, Rope, Vine } from '../../src/game/types.ts';
import { headRect, MOVES } from '../../src/game/fight.ts';
import { runnerLip, RUNNER } from '../../src/game/runnerLiana.ts';
import { scares } from '../../src/game/dropTrap.ts';
import { engageOf, speedOf } from '../../src/game/predators/core.ts';
import type { SoundPost, TrapPost } from '../../src/game/castPlay.types.ts';
import type { LurePost } from '../../src/game/predators/lure.ts';
import { DROWSY_MIN, zoneEffect, zoneState } from '../../src/game/zones.ts';
import { landingNoise } from '../../src/game/heroNoise.ts';
import { NOISE } from '../../src/game/noise.ts';
import { findRoute } from './route.ts';
import { markUp } from './markClimb.ts';
import { FigPush, type FieldView } from './figPush.ts';
/** the objectives whose goal is a count (engine.ts isQuotaType); every other stage's goal is the shrine */
const QUOTA_TYPES = new Set(['harvest', 'purge', 'relic_hunt', 'rescue', 'gauntlet']);
import { buildRoll } from './eraRoll.ts';
import { STAGE_SECONDS } from '../../src/game/protoStage.ts';
import { sampleRoute } from './beats.ts';
import { towerRoutePts } from './towerRoute.ts';
import type { Stage } from './stages.ts';
import { liftStop } from '../../src/game/lift.ts';
import type { FollowPlay } from '../../src/game/followPlay.ts';
import { bucketAngle } from '../../src/game/wheel.ts';
import { WHEEL_FLOWN } from '../../src/game/gen2/wheelFlights.data.ts';
import { flownKey } from '../../src/game/gen2/wheelLay.ts';
import { flowerLeft, flowerOpen, moonFlowers, type Flower } from '../../src/game/moon.ts';
import { DARK_AHEAD, darkRims, litAhead, RimWatch, rimAir, runOffRims, type DarkRim, type RimCrossing } from '../../src/game/gen2/dark.ts';
import { clockLitAt, clockLitLeft, drowsyJump, litRing, type Zone } from '../../src/game/zones.ts';
import { ropeSpeed } from '../../src/game/rope.ts';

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
 */
export const LINE_SKILL = { waitTail: true, fetch: true, hopBack: true, fetchClock: true, noLineGo: true };
/**
 * The cage skill (ENG-CAGE 11-20; level.md rule 21: tools/inspect/cageBot.test.ts plants each off -> RED). PUNCH: a cage (a collectible
 * of type 'cage' a puzzle kit does not hold) within his reach ahead at his height: he stops, his tier's own hesitation, and punches until
 * it opens (its cageHp), then carries on. CLIMB: a cage hung up a climbing vine he is at the foot of: up the vine to it, the same punches
 * from the vine, then down. Any world's cage, by its data.
 */
export const CAGE_SKILL = { punch: true, climb: true };
/**
 * A cage `dx` px across from him on a climbing vine (the way he faces) is in his blow's reach: the engine's airKick box (fight.ts MOVES,
 * p.x + 4 to p.x + 78 the way he faces) against the cage's 48 px box (engine.ts strike), 8 px inside it either side. A cage on a post's
 * shelf beside the rope (2-3's mooring post, BUILD-23c: 45 px right of it) is reached as one hung on the rope itself.
 */
export function vineReaches(dx: number): boolean {
  const k = MOVES.airKick.to;
  return dx > k.x - 24 + 8 && dx < k.x + k.w + 24 - 8;
}

// a phone: the lessons and tips say "slide" and "flick", not keys (lessons.ts lessonInputMode reads pointer: coarse)
{
  const w = (globalThis as Record<string, any>).window;
  if (w) w.matchMedia = (q: string) => ({ matches: /coarse/.test(q), addEventListener() {}, removeEventListener() {} });
}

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
  /** the dark stop's turn to face the rim REMOVED (darkBots.test's give-up toy only): he stands the way he was facing (glowWait) */
  noGlowTurn?: boolean;
  /** (plant) the give-up taken on a light that has WOKEN as well (the old reading, R-165.601's give-ups): he waits out GLOW_GIVEUP s from
   *  the stop's start even when the light woke inside them and is lit DARK_AHEAD + stopReact a moment later */
  noWokeWait?: boolean;
  /** the dark stop's turn pressed at the rim's very edge again (darkBots.test's turn-room toy only): no step back first (glowWait) */
  noTurnRoom?: boolean;
  /** a seam he walks over read as a way down again (darkBots.test's seam toy only): downEnd steers him at a way-on point under a gap
   *  narrower than his body from both sides, and he walks back and forth over it */
  noSeamWalk?: boolean;
  /** under a seam run, his facing picks the end he steps off again, not the end the way on comes out past (darkBots.test's roll 11
   *  toy only): turned by anything else, he walks to and fro over the seam */
  seamByFacing?: boolean;
  /** at the lip, the way on's first point under him within 8 px of his middle read as straight under him (darkBots.test's roll 15 lip
   *  toy only): his middle past his wood's end and the engine still standing him on it, the steer drops, he is turned back and walks to
   *  and fro at the lip */
  noLipEnd?: boolean;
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
  ...KEPT_KID, name: 'CHILD', setting: 'normal', letSnap: true, upOnly: 0.16, edgeAim: 73, knowsDouble: true, readHold: 0.5, readDbl: 0.5, readGap: [0, 0.9],
  holdQ: ms([22, 49, 74, 115, 231]), aimQ: [1, 28, 73, 119, 232], lateShare: 0.121, lateQ: ms([18, 46, 83, 113, 129]),
  standShare: 0.81, standQ: ms([237, 394, 560, 740, 1131]), dblShare: 0.234, dbl2Q: ms([291, 323, 406, 530, 710]),
  steerQ: ms([56, 80, 120, 192, 524]), gapQ: ms([268, 420, 630, 1041, 1489]),
};
/** the child tier's one Easy run (P27, 37 minutes, 187 put-backs): an outlier no bot is tuned to; printed, never checked */
export const FT_CHILD_EASY: FirstTimer = {
  ...KEPT_KID, name: 'CHILD', setting: 'easy', letSnap: true, upOnly: 0.16, edgeAim: 71, knowsDouble: true, readHold: 0.5, readDbl: 0.5, readGap: [0, 0.9],
  holdQ: ms([49, 100, 219, 395, 1108]), aimQ: [0, 27, 71, 161, 245], lateShare: 0.25, lateQ: ms([65, 100, 180, 247, 362]),
  standShare: 0.663, standQ: ms([132, 263, 631, 1187, 2371]), dblShare: 0.3, dbl2Q: ms([361, 413, 543, 724, 1251]),
  steerQ: ms([64, 132, 231, 444, 931]), gapQ: ms([50, 83, 297, 717, 1708]),
};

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

/** seeded random numbers (mulberry32): the same seed plays the same run */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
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
 *  followed onto the rope's line and walked off the step toward it) */ rope?: boolean }

/**
 * Progress along the route: the route's points every ~24 px, and which one he is nearest (looked for near the last one, so a route
 * that doubles back under itself does not jump ahead). `hi` is the furthest since he last came back to life.
 */
/** how near a pin's point he stands to have reached it (px, Progress.d: the stone's half width less a step) */
const PIN_AT = 50;
/** px: how far along x a fallen bot's `level` point may be (Progress.relocate); past it, the plain nearest point (ENG-285) */
export const LEVEL_REACH = 600;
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
  /** after a respawn or a rescue: find him anywhere along the way */
  relocate(p: Pt, level = false): void {
    let bi = 0, bd = Infinity;
    // (`level`: after a fall, only the points about his height or below, and near him (LEVEL_REACH): the way back up starts where he can
    //  walk to. With no reach limit a point at his height 35,000 px on was "nearest": 1-6 kid Normal layout 13, BUILD-24b; ENG-285)
    const ok = (i: number) => this.cap(i) === i && i >= this.pinFloor && !this.pts[i].rope
      && (!level || (this.pts[i].y >= p.y - 80 && Math.abs(this.pts[i].x - p.x) <= LEVEL_REACH));
    if (level && !this.pts.some((_, i) => ok(i))) level = false;
    for (let i = 0; i < this.pts.length; i++) {
      if (!ok(i)) continue;
      const d = this.d(i, p);
      if (d < bd) {
        bd = d;
        bi = i;
      }
    }
    this.cur = bi;
    this.hi = bi;
    this.floor = 0;
  }
  /** the point he heads for: the first one ahead that is more than `far` px from him */
  target(p: Pt & { hanging?: boolean }, far = 90): Pt | null {
    if (!this.pts.length) return null;
    for (let i = this.cur; i < this.pts.length; i++) {
      const q = this.pts[i];
      // (never past a pin he has not stood at: he goes to it first)
      if (this.pin < this.pins.length && i >= this.pins[this.pin]) return this.pts[this.pins[this.pin]];
      // (a rope's line is in the air: off it, he heads for where it starts, its ledge's end, until he stands there; from a step under it
      // the line's far points pulled him off the step away from the ledge: FIX-22, 2-2's dip)
      if (q.rope && !p.hanging) {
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
  engine(text: string, seconds: number, passed: boolean | undefined, o?: { teach?: true; lock?: true }) {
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
    this.say(engineGuideLine(text, this.stageId, { dot: true, ms: seconds * 1000, teach: !!o?.teach, lock: !!o?.lock }));
  }
  lesson(id: LessonId, holding: boolean) {
    this.say(lessonDotLine(id, 'screen', holding));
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
      this.help(this.struggle.step(DT * 1000, v.px, v.py));
    }
    this.prevLives = v.lives;
    const danger = !v.flight && (inDanger(v) || v.boss || v.chase);
    this.queue.tick(this.clock, { danger, hold: t < 1, moveCount: (m) => this.moves.count(m), swinging: v.swinging, gone: (l) => !!l.topic && GONE_TOPICS.has(l.topic) && !findTarget(l.topic, v) });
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
export const SKILLS = { ride: true, upstream: true, bankUp: true, handed: true, dropOnLog: true, vineFromLog: true, vineOverTail: true, bonkAfterSnap: true, rideWheel: true, bonkBrake: true, letItSnap: true, ringToCall: true, baitAndClimb: true, waitForLight: true };
/**
 * (ENG-26, reference/design/2-6.md NEW 2) `rideWheel`, ride a water wheel (wheel.ts) as a person does: on the jetty he walks up to its lip,
 * stands, and boards with a hop toward the wheel (a tap hop off the jetty boards at every moment of the wheel: wheelFlights.data.ts); in a
 * bucket he holds still while it carries him (a missed step-off rides round again), settling in its middle on the way up (the window
 * was flown from there); he steps off when the bucket is inside the street's FLOWN window (wheelFlights.data.ts: the tap hop's window for
 * a street at the sweep's edge, the held jump's for a street above the top; a street in over the top takes him off itself), after his
 * tier's reaction to the window opening (stopReact, plus a late press as often as his tier's lateShare), and only while it is still open.
 * The hops are single (no second press): a double off the jetty or off the top is no step-off. With it off he treats the buckets as
 * ledges, scrambling bucket to bucket and into the pond (wheelRide.test.ts).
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
  rescues: number;
  /** (ENG-SNAP) snapper bonks: the hops he took as a bonk (snapperPlan), and the stomps he came down on without meaning to and took as
   *  his bonk (adoptBonk: a hop off the last snap stone onto it, the landing's re-check) */
  bonkHops?: number;
  adopted?: number;
  /** where each rescue picked him up and where each soft fall set him back (x): a gate that limits a move reads these inside a node */
  rescueXs: number[];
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
function hopFrame(b: { x: number; y: number; vx: number; vy: number }, i: number, dir: -1 | 1, hold: number): void {
  const held = i * DT < hold;
  if (!held && b.vy < -PHYS.cutV) b.vy = -PHYS.cutV;
  (i === 1 ? takeOffStep : airStep)(b, DT, dir, held);
}
/**
 * Does a hop off (x, y) toward `dir` (at `vx0`, a run by default), the jump held `hold` s, meet liana `v` where the engine catches
 * (physics.ts canGrabSwing)? (x, y) and `vx0` are where the frame BEFORE the press leaves him; `t0` is the vines' clock on the press's frame
 * (hopAim). The engine's catch reads his place after a frame against the NEXT frame's clock (engine.ts update: the clock steps, the catch
 * looks, then he moves), so his place after frame i meets the vine at t0 + i * DT. Flown frame by frame (hopFrame) until he is 200 px
 * under the take-off. (FirstTimerRun.lianaWait, vineFromLog; pitClimb.test.ts; lianaRide.test.ts pins it against the engine)
 */
export function hopCatches(v: Parameters<typeof canGrabSwing>[2], x: number, y: number, dir: -1 | 1, hold: number, t0: number, vx0 = dir * PHYS.maxRun): boolean {
  return hopCatchAt(v, x, y, dir, hold, t0, vx0) > 0;
}
/** hopCatches' hop: the frame after the press's on which the engine has him on the liana (1: the one after it), or -1 */
export function hopCatchAt(v: Parameters<typeof canGrabSwing>[2], x: number, y: number, dir: -1 | 1, hold: number, t0: number, vx0 = dir * PHYS.maxRun): number {
  const b = { x, y, vx: vx0, vy: -PHYS.jumpV };
  for (let i = 1; i < 60; i++) {
    hopFrame(b, i, dir, hold);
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
export function hopLandsOn(q: Platform, at: (t: number) => number, x: number, y: number, dir: -1 | 1, hold: number, t0: number, vx0: number, margin = 24): boolean {
  const b = { x, y, vx: vx0, vy: -PHYS.jumpV };
  for (let i = 1; i < 60; i++) {
    const prev = b.y;
    hopFrame(b, i, dir, hold);
    if (b.vy >= 0 && prev <= q.y && b.y >= q.y) {
      if (q.drift && (b.x < q.drift.x0 || b.x > q.drift.x1)) return false;
      const lx = at(t0 + i * DT);
      return b.x >= lx + margin && b.x <= lx + q.width - margin;
    }
    if (b.y > y + 200) return false;
  }
  return false;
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
 * The hold (s, as hopCatches / hopLandsOn count it: frame i is held while i * DT < hold) a press with the bot's own hold `own` gets on the
 * phone's touch layer, whose minimum `minMs` restarts at the take-off AFTER that frame's countdown (inputEngine.ts noteTakeOff, update):
 * so the press frame is held and then the minimum's frames, ceil(min / DT) in all (220 ms: 7 frames, 233 ms). It was max(own, min): a
 * frame short (ENG-285b; lianaRide.test.ts pins it against the engine).
 */
export const touchHeld = (own: number, minMs: number): number => Math.max(own, minMs / 1000 + DT);

/** px: the highest ledge over him he hops for on a tower's stair (a single jump rises 108 px, stageMetrics JUMP_RISE; a stair step is 60) */
const STAIR_HOP = 100;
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
   *  hide 1-7 taught, and Dot need not say it again). The learned words' own ids ('hide', 'still', 'double', ...) */
  knows?: readonly string[];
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

export class FirstTimerRun {
  readonly sim: RealPlay;
  readonly e: Eng;
  readonly r: () => number;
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
  private view = emptyGuideView();
  private jump: Jump | null = null;
  private lastLand = -1;
  private airFrom: { t: number; x: number; y: number; cur: number } | null = null;
  private blockedT = 0;
  private lastX = 0;
  /** a press he has decided on, and when the thumb gets there */
  private pending: { at: number; dir: -1 | 0 | 1; kind: 'single' | 'double'; off: boolean; still?: boolean; want: number } | null = null;
  /** the game time a press decided on (decide) was aimed to reach the engine (pressIn), for the press this frame's pad carries */
  private pressWant: number | undefined;

  private punchAt: number | null = null;
  /** (SKILLS.ringToCall) the stone he means to ring, the moment he saw its patch's cloud come in (-1: not seen in), and, once rung, the
   *  animal it called: he stands back until it is cleared (chased off) or back on its round at rest (ringPlan) */
  /** (SKILLS.baitAndClimb) once he has dropped loud as the bait: when, the root he goes up, the animal he called and the ground he landed on */
  private bait: { from: number; root: Vine; m: number; groundY: number } | null = null;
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
  /** a pond's pad ahead first read ready (s), or -1 (padRead's reaction) */
  private padSeen = -1;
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
  private lineLookEnd = -Infinity;
  private lineGo: unknown = null;
  private lineWait: unknown = null;
  /** when the kit eagle's look over his stretch began (its screech), or -1 */
  private castWarnAt = -1;
  /** when a watcher's head began to turn toward him (its glance), or -1 */
  private glanceAt = -1;
  /** a rear he has seen start (freezePlan): which animal, and when his thumb comes off (his reaction) */
  private rearSeen: { m: unknown; at: number } | null = null;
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
  /** this frame he lets go of the steer in the air off a walk-off, short of a thorn bed's lip (carryToLip): his late lift-off arms once */
  private airLet = false;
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
  /** LINE_SKILL.fetch: how long (s) he has stood stopped dead on his way back for a spooked little one */
  private fetchStill = 0;
  /** LINE_SKILL.fetch: on his way back for a spooked little one this frame; how many fetches since he last got further (FETCH-CLOCK) */
  private fetching = false;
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
  rescues = 0;
  readonly rescueXs: number[] = [];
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
    this.sim = new RealPlay(id, seed);
    if (opts.realInput) this.sim.useRealInput(opts.realInput === true ? undefined : opts.realInput);
    this.start = { x: this.sim.p.x };
    this.mode = MODES[this.sim.stage.config.travel ?? 'right'];
    this.sim.safe = false;
    for (const k of opts.knows ?? []) this.learned.add(k);
    const e = (this.e = this.sim.e as Eng);
    // the engine's own lessons, stuck help and camera (the harness turns them off)
    for (const m of ['lessonTick', 'watchForStuck', 'updateCamera']) delete e[m];
    // a phone held sideways (or upright)
    const vw = opts.portrait ? PHONE.h : PHONE.w, vh = opts.portrait ? PHONE.w : PHONE.h;
    const c = e.canvas;
    c.getBoundingClientRect = () => ({ width: vw, height: vh, left: 0, top: 0 });
    e.resizeCanvas();
    this.dot = new DotShadow(id, !!opts.dotSetting);
    e.callbacks.onGuide = (text: string, s: number, passed?: boolean, o?: { teach?: true; lock?: true }) => this.dot.engine(text, s, passed, o);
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
    e.loseLife = (reason: 'water' | 'pit' | 'hurt') => {
      const p = this.sim.p;
      this.harms.push({ kind: 'life', t: this.sim.t, x: p.x, y: p.y, cause: reason === 'hurt' ? this.lastCause : reason, onScreen: null });
      const j = this.jump;
      if (j) this.tries.push({ x: j.x, y: j.y, dir: j.dir, t0: j.t0, t1: this.t, kind: j.kind, ok: false, hurt: true, running: j.running, hold: j.hold });
      if (TRACE) process.stderr.write(`  ${this.t.toFixed(2)} ${j ? `${j.kind} from ${Math.round(j.x)},${Math.round(j.y)} hold ${j.hold.toFixed(2)}${j.d2 >= 0 ? ` d2 ${j.d2.toFixed(2)} 2nd ${j.pressed2}` : ''} run ${j.running}` : `no jump, ground ${Math.round(this.ground.x)},${Math.round(this.ground.y)}`} -> LIFE LOST\n`);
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
        if (!this.rescue()) this.end = 'stranded';
      }
    };
    if (typeof proto.softFall === 'function') {
      e.softFall = () => {
        const p = this.sim.p;
        const at = { t: this.sim.t, x: p.x, y: p.y };
        const best = this.prog.best;
        if (!proto.softFall.call(e)) return false;
        this.softFalls.push(at);
        const j = this.jump;
        if (j) this.tries.push({ x: j.x, y: j.y, dir: j.dir, t0: j.t0, t1: this.t, kind: j.kind, ok: false, hurt: true, running: j.running, hold: j.hold });
        if (TRACE) process.stderr.write(`  ${this.t.toFixed(2)} ${j ? `${j.kind} from ${Math.round(j.x)},${Math.round(j.y)} hold ${j.hold.toFixed(2)}${j.d2 >= 0 ? ` d2 ${j.d2.toFixed(2)} 2nd ${j.pressed2}` : ''} run ${j.running}` : `no jump, ground ${Math.round(this.ground.x)},${Math.round(this.ground.y)}`} -> PUT BACK\n`);
        const deaths = this.mem.died(this.ground.x, this.ground.y);
        this.respawned();
        if (deaths >= this.tries3 && this.prog.best <= best) {
          this.prog.hi = Math.max(this.prog.hi, this.progAt(p.x, p.y));
          if (!this.rescue()) this.end = 'stranded';
        }
        return true;
      };
    }
    let pts = opts.route;
    const st = this.sim.stage as Stage;
    this.direct = Math.hypot((st.exitTotemX || this.sim.p.x) - this.sim.p.x, (st.exitTotemY ?? this.sim.p.y) - this.sim.p.y);
    if (!pts) {
      let route = findRoute(st, [], { spurs: PAD_SKILL.outBack });
      // (the engine's own copy of a stage with puzzle rooms or Dot's pulley is changed as it loads, and the check cannot follow it: the
      // route is then traced on the stage as built, the same roll and setting, as the inspector traces it, round 5 2026-10-29)
      // (a tower the inspector cannot trace: the stage's own laid route, each turn's climb where its vine stands (towerRoute.ts), before
      // any rebuild: buildRoll's roll of a LISTED tower is not the proven variant he plays, and its route led him under the storey
      // above to dither (1-4 seed 1: 'the way on is 123 px up' at a vine he never walked to; INT-4 11-13))
      // (a way DOWN is always followed on its own route: the tracer reads a down tower as a run and traced a way that left him at the left
      //  wall of every storey, 'the way on is 120 px down', ENG-W3a's drafted 3-1, 11-19 rescues a run. A climb keeps the traced route
      //  first, as 1-4's bots were proven on it)
      const down = (st as { gen2?: { tower?: { flow?: string } } }).gen2?.tower?.flow === 'down';
      const tower = route.traced === 'failed' || down ? towerRoutePts(st, this.sim.p) : null;
      this.onTower = !!tower;
      if (route.traced === 'failed' && !tower) route = findRoute(buildRoll(levelConfig(this.id), this.seed, this.who.setting === 'easy'), [], { spurs: PAD_SKILL.outBack });
      pts = tower ?? (route.traced === 'failed' ? [] : sampleRoute(route).map((s) => ({ x: s.x, y: s.y, ...(s.seg.kind === 'rope' ? { rope: true } : {}) })));
      // (no route the inspector can trace: the straight line from the spawn to the shrine gives him a way to head, and the run is marked)
      if (!pts.length && st.exitTotemX) {
        this.noRoute = true;
        const a = { x: this.sim.p.x, y: this.sim.p.y }, b = { x: st.exitTotemX, y: st.exitTotemY ?? a.y };
        const n = Math.max(2, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 24));
        pts = Array.from({ length: n + 1 }, (_, i) => ({ x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n }));
      }
      if (route.traced !== 'failed' && this.direct > 0) this.routeRatio = +(route.segs.reduce((a, g) => a + Math.hypot(g.x1 - g.x0, g.y1 - g.y0), 0) / this.direct).toFixed(2);
    }
    this.prog = new Progress(pts);
    // (each spur's dead-end stone on his way is a pin: he stands at it before the way back counts, OUT-AND-BACK)
    if (PAD_SKILL.outBack) {
      for (const r of st.rivers ?? []) {
        if (!r.spur) continue;
        const i = pts.findIndex((q) => Math.abs(q.x - r.spur!.x) < 30 && Math.abs(q.y - r.spur!.y) < 14);
        if (i >= 0) this.prog.pins.push(i);
      }
      this.prog.pins.sort((a, b) => a - b);
    }
    this.prog.relocate(this.sim.p);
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
    this.prog.relocate(this.sim.p);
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
  private jumpFor(p: { x: number; y: number }, dir: -1 | 0 | 1, here: Platform | null): 'single' | 'double' {
    const plan = this.mem.plan(p.x, p.y);
    if (plan === 'double' || !(this.learned.has('double') || this.who.knowsDouble) || !here || dir === 0) return plan;
    const edgeX = dir > 0 ? here.x + here.width : here.x;
    let gap = Infinity;
    for (const q of this.sim.platforms) {
      if (q.broken || q === here || Math.abs(q.y - here.y) > 40) continue;
      const d = dir > 0 ? q.x - edgeX : edgeX - (q.x + q.width);
      // (a piece that starts at the edge itself carries the same ground on: not across a gap)
      if (d >= 5 && d < gap) gap = d;
    }
    const one = this.who.setting === 'easy' ? reachJumpHeld(0, false) : reachJump(0, false);
    if (gap > one && gap < 600) return 'double';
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
    const river = (this.sim.stage.rivers ?? []).find((r) => x > r.x0 && x < r.x1);
    for (const q of this.sim.platforms) {
      if (!this.solid(q)) continue;
      if (river && q.type !== 'drift' && q.y > river.surfaceY) continue;
      if (x >= q.x && x <= q.x + q.width && q.y >= y - 6 && q.y <= y + down) return q;
    }
    return null;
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
    // (on a tower, wood straight over his head as low as the sides' is the storey above, no dip: 'in a dip 173/174 px deep' was that
    //  storey on 134 of 204 dip lines on 3-1, TAIL-31-e §0; castBots.test 'the storey over his head on a tower is no dip'. A label only:
    //  nothing decides on it. Off towers, as it was)
    const over = top(p.x);
    if (this.onTower && over !== null && over >= Math.max(l, r) - 2) return null;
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
    for (const q of this.sim.platforms) {
      if (q.broken || q.width >= 220 || p.x < q.x || p.x > q.x + q.width || q.y < p.y - 2 || q.y > p.y + 140) continue;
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
    const river = (st.rivers ?? []).find((rv: any) => p.x + dir * 120 > rv.x0 && p.x + dir * 120 < rv.x1);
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

  /** stepping off the `d` end of his wood (lo-hi at his feet' height y): does the walk-off come down on a hurt piece (Platform.pit
   *  'hurt', a thorn bed)? The span his step-off can carry him past the end: full run speed for
   *  the fall to the first wood under the end (PHYS.maxRun, PHYS.gravDown), read every 8 px; the first wood under each is what he lands
   *  on (ENG-BOTS31-c, cause L) */
  private offEndHurts(lo: number, hi: number, y: number, d: -1 | 1): boolean {
    const end = d > 0 ? hi : lo;
    const firstUnder = (x: number) => {
      let best: { y: number; hurt: boolean } | null = null;
      for (const q of this.sim.platforms) if (!q.broken && q.y > y + 4 && x >= q.x && x <= q.x + q.width && (!best || q.y < best.y)) best = { y: q.y, hurt: (q as { pit?: string }).pit === 'hurt' };
      return best;
    };
    const lip = firstUnder(end + d * 8);
    const carry = lip ? Math.min(PHYS.maxRun * Math.sqrt((2 * (lip.y - y)) / PHYS.gravDown), PHYS.maxRun * 0.5) : 24;
    for (let o = 8; o <= Math.max(8, carry); o += 8) {
      // (nothing under at all is no thorn bed: the wall band past a ledge's end, a turn vine's shaft. Read as 'out of the world' it
      //  turned him away from the turn vine at the wall and he stood, child seed 2 on #9 838-1210 at y 1770, ENG-BOTS31-c's own red)
      if (firstUnder(end + d * o)?.hurt) return true;
    }
    return false;
  }

  /** in the air off a walk-off, steering the way on (`dir`): does his carry bring him down on a hurt piece (Platform.pit 'hurt', a
   *  thorn bed), or on wood within his edge aim of its lip with a hurt piece past that lip? Then the spot to come down at instead: on that
   *  wood, his edge aim and 30 px short of the lip, never behind where he left the ground; null when no steer of his can get him onto
   *  wood that does not hurt (his full push back, PHYS.airAcc + PHYS.airTurn). A person pulls the stick back there, lands on the bank and
   *  jumps the bed from it (the game's controls keep his speed when the thumb lets go: only Down or a steer back brakes him, physics.ts
   *  airStep). Off 3-1's turn vine catch #73 291-471 he walked off at vx 268, dropped 178 px onto bank #17 359-581 at 577, 4 px from its
   *  lip, and ran on into the s5 thorn bed #20 (expert seed 1, child seed 17; ENG-BOTS31-c's late trace, ENG-BOTS31-d). Read once at the
   *  walk-off's first look and kept for the fall: read again as he slowed, the carry came out short and he steered on again. Nothing
   *  under the lip is no thorn bed (ENG-BOTS31-c's own red: the wall band, a turn vine's shaft) */
  private carryToLip(dir: -1 | 0 | 1): { x: number; y: number; wait?: true } | null {
    const p = this.sim.p;
    const from = this.airFrom?.t ?? -1;
    if (from >= 0 && this.carryLet?.t === from) return this.carryLet.at;
    if (dir === 0 || p.vy < 0 || dir * p.vx <= 0) { if (from >= 0) this.carryLet = { t: from, at: null }; return null; }
    // (the wood he left: its end the way on, and whether his feet are still within the engine's reach of its top: its landing catch
    //  (engine.ts onFloor, 14 px under the top, ASSIST.catchDrop more early on) and the lip hoist (FORGIVE.mantle 26 px), so mantle + 4
    //  clears both. A push back there sets him back on its end: middle seed 27 on 3-1 walked off catch #70 at 478 at vx 58 and the next
    //  frame's push back stood him on it at 477, and he stood there 9.8 s (ENG-BOTS31-d's own red, ENG-BOTS31-e; castBots.test 'he does
    //  not push back onto the catch he left'). He coasts until he is clear, then reads the spot once, as before)
    const af = this.airFrom;
    let leftEnd: number | null = null, leftTop = 0;
    if (af) for (const q of this.sim.platforms) {
      if (q.broken || af.y - q.y < -2 || af.y - q.y > 16 || af.x < q.x - LAND_HALF || af.x > q.x + q.width + LAND_HALF) continue;
      const e = dir > 0 ? q.x + q.width : q.x;
      if (leftEnd === null || dir * (e - leftEnd) > 0) { leftEnd = e; leftTop = q.y; }
    }
    const forgive = FORGIVE[this.who.setting === 'easy' ? 'easy' : 'normal'];
    const clear = leftEnd === null || p.y > leftTop + forgive.mantle + 4;
    if (clear && from >= 0) this.carryLet = { t: from, at: null };
    const vx = Math.abs(p.vx);
    const hurts = (q: Platform | null) => (q as { pit?: string } | null)?.pit === 'hurt';
    const fallT = (h: number) => (-p.vy + Math.sqrt(p.vy * p.vy + 2 * PHYS.gravDown * Math.max(0, h))) / PHYS.gravDown;
    // (the wood he comes down on, the steer held on toward his run speed: the highest top under his feet whose span holds his x then)
    let land: { q: Platform; x: number } | null = null;
    for (const q of this.sim.platforms) {
      if (q.broken || q.y < p.y + 2) continue;
      const T = fallT(q.y - p.y);
      const x = p.x + dir * Math.min(PHYS.maxRun * T, vx * T + 0.5 * PHYS.airAcc * T * T);
      if (x >= q.x && x <= q.x + q.width && (!land || q.y < land.q.y)) land = { q, x };
    }
    if (!land) return null;
    // (the wood that does not hurt under his fall: the one he lands on, or, when that is a bed, the highest wood under his path short of it)
    let bank: Platform | null = hurts(land.q) ? null : land.q;
    const back = (T: number) => vx * T - 0.5 * (PHYS.airAcc + PHYS.airTurn) * T * T;
    if (!bank) for (const q of this.sim.platforms) {
      if (q.broken || hurts(q) || q.y < p.y + 2 || q.y >= land.q.y) continue;
      const T = fallT(q.y - p.y);
      const near = p.x + dir * back(T), far = p.x + dir * Math.min(PHYS.maxRun * T, vx * T + 0.5 * PHYS.airAcc * T * T);
      if (Math.max(near, far) >= q.x && Math.min(near, far) <= q.x + q.width && (!bank || q.y < bank.y)) bank = q;
    }
    if (!bank) return null;
    // (its lip toward the way on, flush wood counted on; past it, the first wood under)
    let lip = dir > 0 ? bank.x + bank.width : bank.x;
    for (let more = true; more; ) {
      more = false;
      for (const q of this.sim.platforms) if (!q.broken && Math.abs(q.y - bank.y) <= 2 && (dir > 0 ? q.x <= lip + 2 && q.x + q.width > lip : q.x + q.width >= lip - 2 && q.x < lip)) { lip = dir > 0 ? q.x + q.width : q.x; more = true; }
    }
    let under: Platform | null = null;
    for (const q of this.sim.platforms) if (!q.broken && q.y > bank.y + 4 && lip + dir * 8 >= q.x && lip + dir * 8 <= q.x + q.width && (!under || q.y < under.y)) under = q;
    if (!hurts(under) || (bank === land.q && dir * (lip - land.x) >= this.who.edgeAim)) return null;
    // (the spot: his edge aim and 30 px short of the lip, on the bank, never behind his take-off, and within his push back's reach)
    const T = fallT(bank.y - p.y);
    let x = lip - dir * (this.who.edgeAim + 30);
    if (dir * (x - (this.airFrom?.x ?? p.x)) < 0) x = this.airFrom?.x ?? p.x;
    // (and never where his body would touch the end of the wood he left: LAND_HALF and the landing nudge, FORGIVE.landPx, past it)
    if (leftEnd !== null && dir * (x - leftEnd) < LAND_HALF + forgive.landPx) x = leftEnd + dir * (LAND_HALF + forgive.landPx);
    x = dir > 0 ? Math.max(x, p.x + back(T), bank.x + 8) : Math.min(x, p.x - back(T), bank.x + bank.width - 8);
    if (dir * (lip - x) < 8) return null;
    // (still within the hoist's reach of the wood he left: no push back yet; he coasts, and reads it again once clear)
    if (!clear) return { x, y: bank.y, wait: true };
    if (from >= 0) this.carryLet = { t: from, at: { x, y: bank.y } };
    this.carrySet = true;
    this.carryHop = true;
    return { x, y: bank.y };
  }
  /** the walk-off (airFrom.t) carryToLip read, and the spot it chose (null: none) */
  private carryLet: { t: number; at: { x: number; y: number } | null } | null = null;
  /** carryToLip chose a spot for this fall: on landing, the just-landed beat is still */
  private carrySet = false;
  /** and his next jump, the one over the bed, is held as one that needs it (startJump's `needs`) */
  private carryHop = false;

  /** the run of wood downEndOf last read him on (lo-hi at his feet), for downEnd's look under its ends */
  private downRun: { lo: number; hi: number } | null = null;

  /** a hurt piece (Platform.pit 'hurt', a thorn bed) is the first wood under his path past the end of the wood he stands on, within
   *  `reach` px his way, read every 8 px (ENG-BOTS31-f: the jump over it is one that needs a hold, startJump's `needs`) */
  /** a thorn bed starting within 88 px of him (thornsAhead's read) whose far side, from where he stands, is past the jump jumpFor gives
   *  him (a single's reach, held on Easy, as jumpFor reads it; a double's if it gives a double) */
  private bedPastReach(p: { x: number; y: number }, dir: -1 | 1, here: Platform): boolean {
    if (!this.thornsAhead(p, dir, 88)) return false;
    const lip = dir > 0 ? here.x + here.width : here.x;
    let bed = false;
    for (let x = lip + dir * 8; Math.abs(x - lip) < 600; x += dir * 8) {
      let best: Platform | null = null;
      for (const q of this.sim.platforms) if (!q.broken && q.y > p.y + 4 && x >= q.x && x <= q.x + q.width && (!best || q.y < best.y)) best = q;
      if ((best as { pit?: string } | null)?.pit === 'hurt') bed = true;
      else if (bed) {
        const dbl = this.jumpFor(p, dir, here) === 'double';
        return Math.abs(x - p.x) > (this.who.setting === 'easy' ? reachJumpHeld(0, dbl) : reachJump(0, dbl));
      }
    }
    return true;
  }

  private thornsAhead(p: { x: number; y: number }, dir: -1 | 1, reach: number): boolean {
    const here = this.floorAt(p.x, p.y, 6);
    if (!here) return false;
    const lip = dir > 0 ? here.x + here.width : here.x;
    for (let x = lip + dir * 8; dir * (x - (p.x + dir * reach)) <= 0; x += dir * 8) {
      let best: Platform | null = null;
      for (const q of this.sim.platforms) if (!q.broken && q.y > p.y + 4 && x >= q.x && x <= q.x + q.width && (!best || q.y < best.y)) best = q;
      if ((best as { pit?: string } | null)?.pit === 'hurt') return true;
    }
    return false;
  }

  /** a way DOWN: downEndOf's end, but never an end whose step-off comes down on a hurt piece when the other end's
   *  does not: the end nearest the way on alone sent him off a shelf's left end, 32 px past the bank's lip under it, into the thorn bed
   *  beyond (by either of its reads: the point straight under him, endOf, and the point 11 px past the end, the dx read, so the look is
   *  on the answer, not on one read); a person sees the thorns under that end and steps off the other one. 3-1's s5 thorn gaps, every
   *  traced life of TAIL-31-e (seed 1 child Normal x 638 y 2766), ENG-BOTS31-c. Both ends bad, or both clear: the answer as it was */
  private downEnd(p: { x: number; y: number }): -1 | 0 | 1 {
    this.downRun = null;
    const d = this.downEndOf(p);
    if (d === 0 || !this.downRun) return d;
    const { lo, hi } = this.downRun;
    return this.offEndHurts(lo, hi, p.y, d) && !this.offEndHurts(lo, hi, p.y, d > 0 ? -1 : 1) ? (d > 0 ? -1 : 1) : d;
  }

  /** a way DOWN (gen2.tower.flow 'down', ENG-W3a): which way to step off, -1 or 1: toward the first point of the way on that lies under
   *  him (the route drops off a ledge's end there, towerRoute.ts dropTo). 0 on any other stage, or when it is straight under him */
  private downEndOf(p: { x: number; y: number }): -1 | 0 | 1 {
    if ((this.sim.stage as { gen2?: { tower?: { flow?: string } } }).gen2?.tower?.flow !== 'down') return 0;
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
    if (under.length) this.downRun = { lo, hi };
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
      // (a point at a climb vine down is the way off where the vine stands, never 'under his own run': a down tower's turn vine stands
      //  in the 70 px wall band, on the band's piece joined flush to his bough, so the seam rule below read it as a point under the run
      //  and sent him to the bough's far end; he stood 56 px from the vine (GRAB_REACH 54) until rescued, 3-1 seed 12 child Normal
      //  x 100 y 6421, the top stuck reason on 3-1 (TAIL-31-c). He walks to the vine; at its top the down press takes it)
      if (d === 0 || this.who.noSeamWalk || downVines.some((v) => Math.abs(v.x - at.x) <= 12)) return d;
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
        if (k >= 0) cb.dir = toward(cb.path[k + 1]) || cb.dir;
      }
      return cb.dir;
    }
    if (!tgt || !p.grounded || p.climbing || p.hanging || p.isVineSwinging || this.e.nearTreeVine) return 0;
    // (a way on within a double's rise is jumped for, unless it is a swinging liana's foot: that is no ledge, it is there for a moment of
    // its swing, and from a pit floor he jumped at it untimed. 1-6 Normal kid seed 5 under the first liana, its foot 179 px up: seven
    // jumps in 9 s to a rescue, the pit's stair beside him back to the bank he catches it from (ENG-16F, FT_TRACE 10.8-19.6))
    const onLiana = this.sim.vines.some((v) => (v.vineType === 'swing_liana' || v.isSwingingVine) && !v.off && vineAmp(v) > 0.05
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
      this.stuck.push({ x: Math.round(p.x), y: Math.round(p.y), t: +this.t.toFixed(1), dur: 0, what: `fell into this pit ${n} times (its far wall ${Math.round(p.y - tgt.y)} px up)`, step: null, dip: null, puzzle: false, rescued: true });
      if (!this.rescue()) this.end = 'stranded';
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
    const on = (q: Pt) => Math.abs(q.x - own.x) <= reach && q.y <= own.bottomY + 60 && q.y >= own.topY - 40;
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
    const v = this.sim.vines.find((q) => (q.vineType === 'swing_liana' || q.isSwingingVine) && !q.off && (q.id !== this.swungOn || (SKILLS.vineOverTail && q.x >= d.x1))
      && q.x > d.x0 && q.x < end && dir * (q.x - p.x) > -30 && dir * (q.x - p.x) < 420);
    if (!v) return null;
    const rivers = this.sim.stage.rivers;
    const carry = ((floatAt(rivers, here)(t + DT) - floatAt(rivers, here)(t)) / DT) * RIDE.keep.x;
    const clock = (this.e as unknown as { vineClock: number }).vineClock;
    // (the press after his thumb's lag, drawn about thumb[0] (decide): it must catch at the lag's middle and half a spread either side,
    //  as dropWaits aims; a press at the middle alone missed it on the catch toy, middle Normal variant 5)
    const [mid, sd] = this.who.thumb;
    const hold = this.pressHold();
    // (and taken off while still on the log: walking on as the press came, he stepped off its front end into the water, catch toy v3)
    // (he stands while the press comes (pending.still): flown from where the log carries him, at his speed now and at a stand)
    // (the press's frame order: hopAim, ENG-285b)
    const catches = (lag: number) => [p.vx, 0].every((vx) => {
      const aim = hopAim(lag);
      const x = p.x + (vx + carry) * aim.off, lx = floatAt(rivers, here)(t + aim.off);
      // (a tailed river's log is under past the painted end at x1: no floor to take off from there, SKILLS.vineOverTail)
      const under = SKILLS.vineOverTail && !!d.tail && x > d.x1 - 10;
      return x > lx + 10 && x < lx + here.width - 10 && !under && hopCatches(v, x, p.y, dir, hold, clock + aim.clock, vx + carry);
    });
    if (![mid, Math.max(0, mid - sd / 2), mid + sd / 2].every(catches)) return null;
    const out = this.decide(dir, 'single', true, {});
    if (this.pending) this.pending.still = true;
    return out;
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
      ? this.sim.vines.find((q) => (q.vineType === 'swing_liana' || q.isSwingingVine) && !q.off && dir * (q.x - edgeX) > -40 && dir * (q.x - edgeX) < 360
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
    const lianas = this.sim.vines.filter((v) => (v.vineType === 'swing_liana' || v.isSwingingVine) && !v.off)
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
    for (const room of e.kit?.rooms ?? []) if (x > room.box.x0 - within && x < room.box.x1 + within) return `the puzzle "${room.spec.id.replace(/-\d+$/, '')}"`;
    const w4 = e.proto?.w4;
    for (const k of w4?.knots ?? []) if (x > k.x0 - within && x < k.x1 + within) return "Dot's knot";
    for (const s of w4?.patience ?? []) if (x > s.x0 - within && x < s.x1 + within) return `a still spot (${s.kind})`;
    for (const q of this.sim.platforms as Array<Platform & { pushSaved?: unknown }>) if ((q.push || q.pushSaved) && x > q.x - within && x < q.x + q.width + within) return 'a thing to push';
    for (const m of w4?.monkeys ?? []) if (m.job === 'trade' && Math.abs(m.x - x) < within) return "the capuchin's trade";
    return null;
  }

  private sealed(): boolean {
    const st = this.sim.stage as any;
    const exit = (this.sim.collectibles as any[]).find((c) => c.type === 'exit_totem');
    return !!exit?.isLocked && Math.abs(this.sim.p.x - st.exitTotemX) < 90;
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
      if (/\b(stand still|stay still|keep still|wait (here|for|under|on)|stand (on|under|here))\b/.test(t)) this.learned.add('still');
      // (the freeze in a hunter's rear, 1-9's beat 2: told to freeze or not to move. Never 'hold / keep / stand still': 1-7's hide line
      // and the still spots say those, and a still spot's 'still' is used up at the spot (stillSpot), so the freeze has its own words)
      if (/\b(freeze|frozen|don'?t (move|budge|twitch))\b/.test(t)) this.learned.add('freeze');
    }
  }

  // ── one frame ──

  /** what he means to do this frame (before the thumb's own fumbles) */
  private intend(): Pad {
    const sim = this.sim, p = sim.p, e = this.e, t = this.t, who = this.who;
    // (a spur's dead-end stone stood on: counted, FTRun.spurs)
    if (p.grounded) for (const r of (sim.stage as Stage).rivers ?? []) if (r.spur && Math.abs(p.x - r.spur.x) < 70 && Math.abs(p.y - r.spur.y) < 10) this.spursMet.add(r.x0);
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
      if (dy > 40 && Math.abs(dx) < 120 && this.way !== 0 && !p.isVineSwinging) {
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
    const back = this.pitWayBack(tgt);
    if (back !== 0) dir = back;
    // (turned back for an animal he passed: its way, not the route's)
    const prey = this.hunt ? (e.enemies as Array<{ id: number; x: number }>).find((m) => m.id === this.hunt!.id) : undefined;
    if (prey) dir = prey.x > p.x + 16 ? 1 : prey.x < p.x - 16 ? -1 : prey.x >= p.x ? 1 : -1;
    if (dir !== 0) this.way = dir;
    const fdir: -1 | 1 = dir === 0 ? (p.facing >= 0 ? 1 : -1) : dir;
    const side = (d: -1 | 0 | 1): Pad => (d > 0 ? { right: true } : d < 0 ? { left: true } : {});
    this.takeIn();
    this.hiding = false;
    this.fetching = false;
    // the glowworms' dark: at a rim whose landing is still dark, he stands until it is lit (glowWait), before any other plan steers him
    // (placed after the freeze, a landing's own steer walked the KID straight over the next rim, 3-1 draft seed 1). Any stage by its zones
    const gw = this.glowWait(dir);
    if (gw) return gw;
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
    // (under a chime stone's ground, a step up ahead: he holds still, any press kept for after, while its animal would see him there)
    if (!this.jump && this.punchAt === null && this.ringStepHold(fdir)) return {};
    // a press he has decided on comes when his thumb gets there (the reaction noise)
    if (this.pending && t >= this.pending.at && !this.jump) {
      const q = this.pending;
      this.pending = null;
      if (p.grounded || p.climbing || p.isVineSwinging || p.hanging || t - (this.airFrom?.t ?? t) < 0.4) {
        const out = this.startJump(q.dir, q.kind, q.off);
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
        j.hold = age + flickHold(this.r, who, j.needs || j.bounced ? (who.readHold ?? 0) : 0);
      }
      if (this.learned.has('glide') && e.skills?.has('glide') && !p.grounded && p.vy > 150 && age > 0.4) out.jump = true;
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
      if (!this.pending && !wait && ((this.swingT > 1 && a * fdir > LET_GO_AT && om * fdir > 0) || (late && !(SKILLS.dropOnLog && own && this.overLogs(own))) || this.swingT > 14)) {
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
      // (or his carry brings him down at a run at the lip of a thorn bed: he steers to come down short of it, carryToLip)
      const short = this.carryToLip(fdir);
      const out = short?.wait ? {} : short ? this.steerToLand(short.x, short.y) : this.overSmall(fdir) ? {} : side(fdir);
      // (where he means to coast, his late lift-off is armed once, as at the dark's stop: KID's and ADULT's re-arming never let go)
      if (short && !short.wait && !out.left && !out.right) this.airLet = true;
      if (e.nearTreeVine && up) out.up = true;
      if (this.learned.has('glide') && e.skills?.has('glide') && p.vy > 150) out.jump = true;
      return out;
    }

    // on the ground
    // (the first moments of a stage: he holds the way on and takes nothing in yet)
    if (t < who.look) return side(dir || 1);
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
      const d: -1 | 1 = far && Math.abs(far.x - p.x) > 16 ? (far.x > p.x ? 1 : -1) : fdir;
      const toX = q ? Math.max(q.x + 30, Math.min(q.x + q.width - 30, p.x)) : null;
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
    // (after a fall he steered to come down short of a thorn bed's lip, carryToLip, the thumb comes back down still: steering on blind
    //  he ran from the spot into the bed, child Normal on the toy, ENG-BOTS31-d; the edge's own plan then takes him over it)
    if (this.carrySet && t - this.lastLand >= 0.1) this.carrySet = false;
    if (this.carrySet && t - this.lastLand < 0.1) return {};
    if (t - this.lastLand < 0.1) {
      // (landed on a small pad or ledge: he stops on it a beat, then flicks on from where he stands if its edge is close)
      const here = this.floorAt(p.x, p.y, 6);
      // (never on a sinking pad once he knows it sinks: KEEP-HOPPING, padRead; never on a drifting log running his way under a liana over
      //  its river, which the handed skill rides in (SKILLS.handed): after a let-go onto a 150 px log the pause flicked him on blind into
      //  the water, ENG-24 drop toy gap280, middle Normal 17 lives. Every other river keeps it as it was (its bots' plants are measured on
      //  it, riverRide.test; the general change is ENG-24 REPORT's suggestion)
      if (here && here.width < 220 && !this.padPause && !(PAD_SKILL.keepHopping && here.pad) && !(SKILLS.ride && SKILLS.handed && SKILLS.dropOnLog && here.drift && here.drift.dir === dir && this.lianaRiver(here))) this.padPause = { until: t + between(this.r, [0.25, 0.5]), id: here.id };
      if (!this.padPause) return side(dir);
    }
    if (this.padPause) {
      const here = this.floorAt(p.x, p.y, 6);
      if (!here || here.id !== this.padPause.id) this.padPause = null;
      else if (t < this.padPause.until) return {};
      else {
        this.padPause = null;
        // (a thorn bed whose far side is past his jump from where he stands: jumpFor reads the gap from the lip, the flick goes from his
        //  stand; 77 px short of a 97 px bed, its far side 181 px off, past a held single's 145, CHILD easy jumped into it, the bank-lip toy
        //  (castBots.test), ENG-BOTS31-h. A person walks on to the lip (the edge's own plan); from 3 px short of #16's lip (3-1 expert 27,
        //  the far side 27 px off) the flick stands)
        if (dir !== 0 && !this.floorAt(p.x + dir * 80, p.y, 40) && !this.bedPastReach(p, dir, here)) {
          const on = this.prog.target(p, 160);
          if (!(on && on.y > p.y + 50)) return this.decide(dir, this.jumpFor(p, dir, here), false, side(dir));
        }
      }
    }
    // a stage's cast: a hunter rearing at him, once told to freeze (freezePlan); a drop trap whose load hangs over an animal ahead, once
    // he has been told of it (castPlan). Any stage by its data
    const bt = this.baitPlan(fdir);
    if (bt) return bt;
    const rt = this.rootTake(fdir);
    if (rt) return rt;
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
      if (over) return Math.abs(p.vx) > 40 ? {} : this.decide(0, this.mem.plan(p.x, p.y), false, {});
    }
    if (dir !== 0) {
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
      const wet = (x0: number, x1: number) => ((this.sim.stage as { rivers?: Array<{ x0: number; x1: number }> }).rivers ?? []).some((rv) => rv.x1 > Math.min(x0, x1) && rv.x0 < Math.max(x0, x1));
      // (and over a THORN BED (pit 'hurt'), ENG-BOTS31-g: a person sees the thorns between. Standing 20 px short of a bed's lip, a run
      //  plan's look (148 px, the middle; 118, the expert on castBots.test's bank-lip toy, trial 5) came down on the far bank past the
      //  96 px bed, read as floor ahead, and he ran on and walked off the lip at 588 into it, ENG-BOTS31-f. Thorns only: the pit-gap
      //  note above stands)
      const past = under && dir * (p.x + dir * look - lip) > 0 && (wet(lip, p.x + dir * look) || this.thornsAhead(p, dir as -1 | 1, look));
      const ahead = this.floorAt(p.x + dir * look, p.y, 40) && (!past || this.floorAt(lip + dir * 24, p.y, 40));
      // (up the far bank, SKILLS.bankUp: at a river's far end the bank stands a step up from the log (river.ts LOG_DROP, 28 px), so it
      //  reads as floor ahead and the gap logic below never runs, and a log running back at him never carries him under it to be handed
      //  over. He walked into its face, stood while the log carried him off, walked off its end and splashed back, again, until rescued:
      //  2-1 child Easy seeds 20 and 23, x 19,576 and 26,074, FIX-GATES 11-15. The bank face in a hop's reach, he hops up onto it now)
      if (SKILLS.bankUp && under?.type === 'drift' && under.drift && under.drift.dir !== dir) {
        const front = dir > 0 ? under.x + under.width : under.x;
        const up = this.sim.platforms.find((q) => q.type !== 'drift' && !q.broken && q.y < p.y - 6 && q.y > p.y - 70 && (dir > 0 ? q.x >= front - 2 && q.x - p.x < 90 : q.x + q.width <= front + 2 && p.x - (q.x + q.width) < 90));
        if (up) return this.startJump(dir, this.jumpFor(p, dir, under), false);
      }
      if (!ahead) {
        const on = this.prog.target(p, 160);
        // (a ledge at about his height just across the gap is a jump, whatever the way does after it: 2-7's lifts, round 4, the kid
        // walked off a plank into the river six times because the route dropped down past the next bank)
        const across = this.sim.platforms.some((q) => !q.broken && q.type !== 'drift' && Math.abs(q.y - p.y) < 50 && (dir > 0 ? q.x > p.x && q.x - p.x < 150 + who.edgeAim : q.x + q.width < p.x && p.x - (q.x + q.width) < 150 + who.edgeAim) && !this.floorAt(p.x + dir * look, p.y, 40));
        // (a tier bot sees a pit: where nothing stands under the edge for 400 px, the way down to a lower ledge across it is a jump)
        const pit = !!who.holdQ && !this.floorAt(p.x + dir * (look + 40), p.y, 400);
        // (a way DOWN goes on by dropping: where the way on is under him he steps off, even with a catch at about his height across the
        //  gap (a catch is there for a miss; jumped onto, it left him a storey off the way, dithering, ENG-W3a's drafted 3-1). A run keeps
        //  the jump, as above)
        const wayDown = (this.sim.stage as { gen2?: { tower?: { flow?: string } } }).gen2?.tower?.flow === 'down';
        const drops = on && on.y > p.y + 50 && (!across || wayDown) && !pit;
        // (a log or a lily pad drifting across the gap: he can see it, so he waits at the edge until it is near, up to 6 s)
        const here = this.floorAt(p.x, p.y, 6);
        // (ENG-W2b: a float is near when a hop he makes now, or a beat later as his thumb gets there, comes down on it where it will be,
        // hopLandsOn; drifting logs come out from under the bank at his feet, so every log on the water is looked at, not only those ahead)
        const rivers = (this.sim.stage as { rivers?: RiverZone[] }).rivers;
        // (a hop off a log keeps the log's sideways speed, the one carry rule (engine.ts groundJump, RIDE.keep): flown with it)
        const carry = here?.drift ? ((floatAt(rivers, here)(t + DT) - floatAt(rivers, here)(t)) / DT) * RIDE.keep.x : 0;
        const lands = (q: Platform) => [0, 0.1, 0.2].some((lag) => hopLandsOn(q, floatAt(rivers, q), p.x + (p.vx + carry) * lag, p.y, dir as -1 | 1, who.hold[0], t + lag, p.vx + (Math.abs(carry) < 400 ? carry : 0)));
        if (SKILLS.ride && !drops && here && here.type !== 'drift' && here.type !== 'moving') {
          const edgeX = dir > 0 ? here.x + here.width : here.x;
          // (a lift or a lily pad, 'moving', keeps the read it always had: near the edge now)
          const ahead = (q: Platform) => (dir > 0 ? q.x + q.width > edgeX && q.x < edgeX + 320 : q.x < edgeX && q.x + q.width > edgeX - 320);
          const floats = this.sim.platforms.filter((q) => (q.type === 'drift' || q.type === 'moving') && !q.broken && Math.abs(q.y - p.y) < 70 && (q.type === 'drift' ? Math.abs(q.x + q.width / 2 - edgeX) < 400 : ahead(q)));
          const near = floats.some((q) => (q.type === 'drift' ? lands(q) : dir > 0 ? q.x - edgeX < 90 && q.x + q.width - edgeX > 40 : edgeX - (q.x + q.width) < 90 && edgeX - q.x > 40));
          if (floats.length && !near) {
            if (this.edgeWait < 0) this.edgeWait = t;
            if (t - this.edgeWait < 6) return {};
          }
        }
        // (and riding a drifting log: he waits on it until the next log or the bank is near, LV-2 round 2: he used to hop off the end
        // of the log the moment he reached it, whatever was ahead, which a person watching the river does not)
        if (SKILLS.ride && !drops && here && here.type === 'drift') {
          const edgeX = dir > 0 ? here.x + here.width : here.x;
          const bank = this.sim.platforms.some((q) => q !== here && q.type !== 'drift' && !q.broken && Math.abs(q.y - p.y) < 70 && (dir > 0 ? q.x - edgeX < 80 && q.x + q.width > edgeX : edgeX - (q.x + q.width) < 80 && q.x < edgeX));
          const next = this.sim.platforms.some((q) => q !== here && q.type === 'drift' && !q.broken && Math.abs(q.y - p.y) < 70 && Math.abs(q.x - here.x) < 600 && lands(q));
          // (handed to the bank, SKILLS.handed: a log running his way carries him onto the bank it slides under; he rides it in)
          if (SKILLS.handed && here.drift && here.drift.dir === dir) {
            this.edgeWait = -1;
            return {};
          }
          // (against the flow, SKILLS.upstream: the next log or the bank in reach, he hops now off the front end, a press made standing on
          // the log, never a late walk-off into the water; out of reach, he stands, and the log hands him back to the bank he came from)
          if (SKILLS.upstream && here.drift && here.drift.dir !== dir) {
            this.edgeWait = -1;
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
          if (tierEdge.how === 'run' && kind === 'double' && who.readAim !== undefined && !tierEdge.read) {
            tierEdge.read = true;
            const near = drawQ(this.r, who.aimQ!, 0, 0, who.readAim);
            if (near < tierEdge.aim) {
              tierEdge.aim = near;
              return side(dir);
            }
          }
          // (a run press is one made moving (aimQ, measured at a run): at a stand short of a thorn bed it fired at once, a jump from 113 px
          //  short of the lip with no run-up into the 97 px bed, CHILD easy on the bank-lip toy (castBots.test, ENG-BOTS31-f). He walks
          //  on to his stand distance (the look below, next frame), stands his time and jumps; carryToLip's spot does the same, edgePlan)
          if (tierEdge.how === 'run' && Math.abs(p.vx) < 10 && this.thornsAhead(p, dir, tierEdge.aim)) {
            tierEdge.how = 'stand';
            return side(dir);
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
      if (c.members.some((m) => holds(m, r))) return this.decide(0, 'single', false, { up: true });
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
      const done = !m || m.cleared || (t > b.from + 1.5 && m.s.phase === 'rest') || t > b.from + 10;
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
      this.bait = { from: t, root, m: mi, groundY: below.y };
      return fdir > 0 ? { right: true } : { left: true };
    }
    if (toEdge < 30) return fdir > 0 ? { left: true } : { right: true };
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
        if (this.padSeen < 0) this.padSeen = t;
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
      if (!s.solid || s.tell > 0) ready = false;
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
      if (this.padSeen < 0) this.padSeen = t;
      if (t - this.padSeen < who.stopReact) return approach();
    }
    // (the hop: he presses where a flown hop comes down on it whatever he holds, a tap or a full hold, after his thumb's lag; where no
    // press point lands both, within 40 px of the edge where his own usual hold does; at the very edge he presses whatever)
    const flies = (hold: number, lag: number) => hopLandsOn(next!, () => next!.x, p.x + p.vx * lag, p.y, dir, hold, t + lag, p.vx, 6);
    const lands = [0.03, 0.1].every((lag) => flies(0, lag) && flies(0.7, lag)) || (toEdge < 40 && [0.03, 0.1].every((lag) => flies(who.hold[0], lag)));
    // (KEEP-HOPPING: his pad shivers; he does not walk on to his usual press point, he goes now)
    const shiver = here.pad && PAD_SKILL.keepHopping && shows(here).tell > 0;
    // (a pond hop is a single, its hold his own: every water in a pond is under a held single's reach (padFaults PAD_FAIR.reach). The
    // plain edge's plan read the next floor at his height, a bank 900 px on, and the spot memory then kept the double a failed double
    // had left: a middle bot fell 8 times at one 110 px gap, 2-2 seed 6 (BUILD-22). His own second press stays, at his share (startJump))
    if (lands || toEdge < 6 || (shiver && hopLandsOn(next, () => next!.x, p.x, p.y, dir, who.hold[1] + who.hold[0], t, p.vx))) return this.decide(dir, 'single', false, go);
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
      const f = WHEEL_FLOWN[flownKey({ R: w.R, V: w.V, N: w.N, W: w.W, street: lay.street, up: lay.up }, who.setting === 'easy' ? 'easy' : 'normal')];
      const read = !f ? undefined : lay.street === 'up' ? f.jump : lay.street === 'edge' ? f.tap : undefined;
      // (a street in over the top sets him down on it: he rides; an unflown wheel he only rides)
      if (!read || read.from === undefined || read.to === undefined) { this.wheelSeen = -1; return {}; }
      const phi = bucketAngle(w, here.wheel.i, e.gameTime);
      const past = (((phi - Math.PI) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
      if (past < read.from || past > read.to) {
        this.wheelSeen = -1;
        // (riding up to it he settles in the middle of the bucket, where the window was flown from, well before it opens (a turn back for
        // it as the window opened left him still sliding back as he stepped off): a step off from its front end goes early and falls short
        // of the street, the expert on the sparse toy)
        const off = p.x - (here.x + here.width / 2);
        return past < read.from - 0.6 && Math.abs(off) > 16 ? (off > 0 ? { left: true } : { right: true }) : {};
      }
      // (the window is open: he reacts to it, as to a ride coming to a stand (clockRide), and goes only while it is still open)
      if (this.wheelSeen < 0) {
        this.wheelSeen = t;
        this.wheelDelay = who.stopReact + (who.lateQ && this.r() < (who.lateShare ?? 0) ? drawQ(this.r, who.lateQ) : 0);
      }
      if (t - this.wheelSeen < this.wheelDelay) return {};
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
    if (toLip > (who.aimQ ? who.aimQ[1] + 31 : 22 + who.edgeAim)) return w.way > 0 ? { right: true } : { left: true };
    if (Math.abs(p.vx) > 10) return {};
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
    // (brought down short of a thorn bed's lip by carryToLip, he is at a stand by the lip: a late press is a walk-off press made moving
    //  (lateQ, after he leaves the ground), and taken here it came after coyote time and dropped him into the bed, CHILD easy on the toy,
    //  ENG-BOTS31-d. He stands his time and jumps)
    //  (ENG-BOTS31-f: a run press is one made moving too (aimQ's press distances, made at a run): taken at the stand it fired at once, a
    //  jump from 76 px short of the lip with no run-up into the 96 px bed, the expert on the bank-lip toy, castBots.test. He walks up to
    //  his stand distance, stands his time and jumps)
    if (this.carryHop && this.edge.how !== 'stand') this.edge.how = 'stand';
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

  /** a tier bot's steering rhythm on open ground: a direction held its time, then let go its time (the profiles' moveHoldMs, moveGapMs) */
  private rhythm(want: Pad): Pad {
    const w = this.who, p = this.sim.p, t = this.t;
    if (!w.steerQ || !w.gapQ || this.chased()) return want;
    if (!p.grounded || this.jump || this.pending || this.standing || this.lateArmed || want.press || !(want.left || want.right)) return want;
    // (KEEP-HOPPING: on a sinking pad his thumb never lets go between steers: padRead)
    if (PAD_SKILL.keepHopping && this.floorAt(p.x, p.y, 6)?.pad) return want;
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
    if (steer !== 0 && steer === this.lastSteer) this.driftPx = Math.min(30, this.driftPx + Math.max(0, gauss(this.r, who.drift)) * DT);
    if (steer !== 0 && this.lastSteer !== 0 && steer !== this.lastSteer) {
      const lag = (2 * 16 + this.driftPx) / who.thumbSpeed;
      this.travelUntil = t + lag;
      this.turns++;
      this.turnLag += lag;
      this.driftPx = 0;
    }
    if (steer !== 0 && this.r() < who.slip * DT) this.driftUntil = t + Math.round(between(this.r, who.slipFrames)) * DT;
    // (R-165.59: lastSteer is not moved on while the late lift-off runs, so for KID and ADULT this re-arms every frame and the steer is
    // never let go once held; a tier bot arms it once per let-go, as the thumb does. At the dark's stop (glowWait) every bot arms it once:
    // he means to stand, and the KID's re-arming never let him, so he walked off every dark rim)
    if (steer === 0 && this.lastSteer !== 0 && !want.press && !((who.holdQ || this.glowStop || this.rootHeld || this.airLet) && this.releaseArmed)) {
      const [lo, hi] = who.releaseMax;
      this.releaseLeft = Math.max(lo, Math.min(hi, Math.round(Math.exp(gauss(this.r, who.release)))));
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

  private pad(): Pad {
    this.figTap = false;
    this.rollHeld = false;
    this.steady = false;
    this.rootHeld = false;
    this.airLet = false;
    const intended = this.intend();
    const want = this.rollHeld || this.steady || this.runnerAhead() ? intended : this.rhythm(intended);
    const out = this.figTap ? this.tapped(want) : this.thumbify(want);
    this.glowSteer(out);
    this.wasOnTrunk = !!this.sim.p.climbing;
    if (out.press) this.lastPress = this.t;
    return out;
  }

  /** a flick up: short, sometimes straight up for a moment; a second flick only where a single one failed before */
  private startJump(dir: -1 | 0 | 1, kind: 'single' | 'double', off: boolean): Pad {
    // (the dark: a jump toward a dark rim whose landing is still dark waits for its light, read before the jump's own state moves)
    const gj = this.glowJump(dir);
    if (gj) return gj;
    const p = this.sim.p, who = this.who;
    // (his state as the press found it: a jump held for the dark (jumpOver, below) is put back as if never begun)
    const was = { climbJump: this.climbJump, climbToX: this.climbToX, edge: this.edge, lateArmed: this.lateArmed, wheelHop: this.wheelHop, aimedDrop: this.aimedDrop, nextStop: this.nextStop, snapHop: this.snapHop, bonkHop: this.bonkHop, bonkHops: this.bonkHops, lianaHop: this.lianaHop, pending: this.pending, jump: this.jump };
    // (a tier bot: where a jump has failed him he holds on longer; any jump may get its second press, at his own delay)
    const overhead = this.climbJump;
    const toX = this.climbToX;
    this.climbJump = false;
    this.climbToX = null;
    // (and the jump over the thorn bed from the spot carryToLip brought him down on: its look past the bed's far bank read 'floor' and
    //  drew a tap's hold, short into the bed, child and middle Easy on the toy, ENG-BOTS31-d)
    const carried = this.carryHop;
    this.carryHop = false;
    // (and over a thorn bed: the one look at his press distance and 100 px on came down on the far bank past a 97 px bed and read 'floor',
    //  a tap's hold from 57 px short, into the bed, the child on the bank-lip toy (castBots.test, ENG-BOTS31-f). A person sees the thorns
    //  between and holds the jump: thornsAhead reads every 8 px past his wood's end)
    const needs = who.readHold !== undefined && (overhead || carried || dir !== 0 && (this.faceAhead(dir, 60) !== null || !this.floorAt(p.x + dir * ((this.edge?.aim ?? 0) + 100), p.y, 40) || this.thornsAhead(p, dir, (this.edge?.aim ?? 0) + 100)));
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
    const upOnly = !off && this.r() < who.upOnly ? between(this.r, who.upOnlyT) : 0;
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
    this.prog.relocate(sim.p);
    this.placed = true;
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

  /** stuck too long: on to the next place to stand along the route, a little further on */
  private rescue(): boolean {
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
      this.rescues++;
      this.rescueXs.push(Math.round(p.x));
      this.lastRescue = i;
      if (this.stuckOpen) this.stuckOpen.rescued = true;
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

  private closeStuck(_rescued: boolean) {
    this.stuckOpen = null;
    this.noProg = 0;
  }

  /** after a frame: landings, progress, stuck spots, game over */
  private after() {
    const sim = this.sim, p = sim.p, e = this.e, t = this.t;
    let more = this.prog.step(p);
    if (p.grounded && this.airFrom && this.landedAhead(p)) more = true;
    // landings: did the jump get him on?
    const held = p.climbing || p.isVineSwinging || p.hanging;
    if (!p.grounded && !held && !this.airFrom) this.airFrom = { t, x: p.x, y: p.y, cur: this.prog.cur };
    if ((p.grounded || held) && this.airFrom) {
      const j = this.jump;
      if (t - this.airFrom.t > 0.12) {
        this.lastLand = t;
        if (j) {
          // (a jump that took him on along the way but dropped him far under where he set off is a miss: he fell past the ledge,
          // round 5 2026-10-29; counted a success, the bot never tried the jump another way)
          const ok = held || p.y < j.y - 6 || (this.prog.cur > j.cur + 2 && p.y < j.y + 60);
          this.mem.result(j.x, j.y, j.kind, ok);
          const hurt = this.harms.length > j.harms;
          this.tries.push({ x: j.x, y: j.y, dir: j.dir, t0: j.t0, t1: t, kind: j.kind, ok: ok && !hurt, hurt, running: j.running, land: ok && p.grounded ? { id: this.e.standingOnId, x: p.x, y: p.y } : undefined, hold: j.hold });
          if (j.stop !== undefined && this.stops[j.stop].ok === undefined) this.stops[j.stop].ok = ok;
          if (!ok && !this.whatAt.some((w) => Math.abs(w.x - j.x) < 60 && Math.abs(w.y - j.y) < 30)) {
            const d = this.describe(j.dir === -1 ? -1 : 1);
            this.whatAt.push({ x: j.x, y: j.y, ...d });
          }
          if (TRACE) process.stderr.write(`  ${t.toFixed(2)} ${j.kind} from ${Math.round(j.x)},${Math.round(j.y)} hold ${j.hold.toFixed(2)} up ${j.upOnly.toFixed(2)}${j.d2 >= 0 ? ` d2 ${j.d2.toFixed(2)} 2nd ${j.pressed2}` : ''} -> ${Math.round(p.x)},${Math.round(p.y)} ${ok ? 'ok' : 'FELL BACK'}\n`);
        }
      }
      this.airFrom = null;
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
    if (this.prog.off(p) > 260 && !held && !onRun) {
      this.offRoute += DT;
      if (this.offRoute > 0.5 && p.grounded) {
        const top = this.prog.best;
        this.prog.relocate(p, true);
        this.offRoute = 0;
        // (the same fall three times, never getting higher: noted as a loop and he is put past it, as the same death three times is.
        // bot-fix 2026-11-01: each fall moved his place back down the way, so the climb back up counted as progress and the 20 s clock
        // never ran out: on 1-4 he climbed and fell from the same branch every 24 s until the cap, and the run read "time")
        // (a pod's knock off a vine field is a hit, counted as one, never a missed climb: figPush.ts knockedRecently)
        if (top === this.fallTop && !this.figs?.knockedRecently(t)) this.fallBacks++;
        else {
          this.fallTop = top;
          this.fallBacks = 1;
        }
        if (this.fallBacks >= this.tries3 && this.prog.best <= top) {
          this.fallBacks = 0;
          const at = this.prog.pts[top];
          this.stuck.push({ x: Math.round(at.x), y: Math.round(at.y), t: +t.toFixed(1), dur: 0, what: `fell back down from here ${this.tries3} times${process.env.FT_BROKEN ? ' broken:' + this.sim.platforms.filter((q) => q.broken).map((q) => `${Math.round(q.x)},${Math.round(q.y)}`).join(' ') : ''}`, step: null, dip: null, puzzle: false, rescued: true });
          this.prog.hi = Math.max(this.prog.hi, top);
          if (!this.rescue()) this.end = 'stranded';
        }
      }
    } else this.offRoute = 0;
    // stuck: no progress for 8 s (not while standing at a puzzle)
    // (and not while he works a vine field's gate or steps off a pod's column: figPush.ts busy, the figs are the way on)
    // (and not while he climbs back out of a pit, pitWayBack: the way back up is a person's retry, and three of them are a loop there)
    // (FETCH-CLOCK: back for a spooked little one is the line's own demand, not a spot he cannot pass: the clock HOLDS while he fetches,
    //  as it does while he hides. Three fetches with no step further are a loop, as three falls back are, and the clock runs again. The
    //  clock had run through every fetch: on 2-3's watched mud the child (his testers' steer rhythm, about 40 px a second on open ground)
    //  was rescued mid-fetch, the rescue put him past his line, the next look spooked it, and so on: child Normal 0 of 40, ENG-CAGE-b)
    if (this.fetching && !this.wasFetching) this.fetchLoops++;
    // (and the walk on again after a fetch is a fresh try, over ground he had already covered: its clock starts over)
    const fetched = LINE_SKILL.fetchClock && this.wasFetching && !this.fetching && this.fetchLoops < this.tries3;
    this.wasFetching = this.fetching;
    if (more) this.fetchLoops = 0;
    if (more || fetched || this.huntMore || this.puzzleWait || this.stillSpot || this.figs?.busy(t) || this.climbBack) {
      if (this.stuckOpen && this.noProg >= 8) this.stuckOpen.dur = +this.noProg.toFixed(1);
      this.stuckOpen = null;
      this.noProg = 0;
    } else if (this.hiding || (LINE_SKILL.fetchClock && this.fetching && this.fetchLoops < this.tries3)) {
      // (holding still for a watcher, its glance or its pass: he is waiting, not stuck. The clock HOLDS, it does not start over, so a spot
      //  he cannot get past is still a spot he cannot get past: ENG-WATCH, the glance's freezes inside 1-7's dip had read as 'stuck')
    } else {
      this.noProg += DT;
      if (this.noProg >= 8 && !this.stuckOpen) {
        // (described where he stands; in the air mid-try, as the spot he keeps falling back to was)
        const g = this.ground;
        const w = p.grounded ? null : this.whatAt.find((q) => Math.abs(q.x - g.x) < 80 && Math.abs(q.y - g.y) < 40);
        const dir = (this.prog.target(p)?.x ?? p.x + 1) >= p.x ? 1 : -1;
        const d = w ?? (p.grounded ? this.describe(dir) : null);
        if (d) {
          const at = p.grounded ? p : g;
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
      this.prog.relocate(p);
      this.climbBack = null;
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
        this.stuck.push({ x: Math.round(at.x), y: Math.round(at.y), t: +this.t.toFixed(1), dur: 0, what: `set down here ${this.tries3} times`, step: null, dip: null, puzzle: false, rescued: false });
        this.prog.hi = Math.max(this.prog.hi, top);
        if (!this.rescue()) this.end = 'stranded';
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

  play(): this {
    // (three times the stage's own length where it has one (STAGE_SECONDS), as 360 s is for a two-minute stage: World 4's longer stages ran out of time at 360 s while
    // the bot was still making its way up, round 5 2026-10-29)
    const cap = this.opts.cap ?? Math.max(360, 3 * (STAGE_SECONDS[this.id] ?? 0));
    const e = this.e;
    while (this.t < cap) {
      this.pressWant = undefined;
      const pad = this.pad();
      this.sim.frame(pad);
      this.watchRims();
      if (PRESS_TRACE.on && pad.press && this.pressWant !== undefined) PRESS_TRACE.rows.push({ want: this.pressWant, got: this.t });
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
      if (TRACE_FRAMES && this.t > TRACE_FRAMES[0] && this.t < TRACE_FRAMES[1]) process.stderr.write(`    f ${this.t.toFixed(2)} ${Math.round(this.sim.p.x)},${Math.round(this.sim.p.y)} g${+this.sim.p.grounded} vx${Math.round(this.sim.p.vx)} pad ${JSON.stringify(pad)} on ${this.e.standingOnId}\n`);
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
    rescues: run.rescues,
    bonkHops: run.bonkHops,
    adopted: run.adopted,
    rescueXs: run.rescueXs,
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
