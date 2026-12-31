import { isCourt } from './courtKind.ts'; // [ENG-W6MUD]
import { flowerOpen, moonFlowers, type Flower } from './moon.ts';
import { drawChimes } from './chimeArt.ts';
import { applySetting } from './settingDials.ts';
import { buzz } from './haptics.ts';
import { nativeApp } from './appShell.ts';
import { clearFlag, flagFor, saveFlag, type HeldRun } from './flagResume.ts';
import { SlowWatch } from './slowTip.ts';
import { drawW8Decor, type W8DecorSet } from './w8DecorArt.ts';
import { drawSentrySprite } from './sentrySprite.ts';
import { lastSheet } from './atlasLoader.ts';
import { skinOn, wearSkin } from './sheetSkin.ts';
import { FlipFlopWatch, frameSpread, JitterWatch } from './glitchWatch.ts';
import { goalLine, sealedLine } from './stagePlan.ts';
import { bindSent, FIRST_OF_STAGE, forgetSent, markTipHeard, tipHeard, tipKept, unsend } from './tipMemory.ts';
import { FERN, inHollow, newFernRun, thingWords, type ThingId, stepCover, stepFern, type FernRun, type FernView, type LightQuery } from './fernPiece.ts';
import { drawFoundThing, drawGlowMushrooms, drawHollowBack, drawHollowCover, drawSearchFern, settleFerns, warmFernArt } from './fernArt.ts';
import { FERN_HMM, firstOf, laidAhead, teachDue, zoneLine, zoneLineHushed, zoneLineNear, zoneLineWaits } from './dotTips.ts';
import { harmlessPass, hidden, lureShadow, newWatch, sees, shadowX as plainShadowX, stepWatch, WATCH, zoneAt, type WatchState } from './watcher.ts';
import { drawPostItem } from './postDraw.ts';
import { stretchAt } from './chase.ts';
import { newTide, onHeld, restartTide, stepTide, surging, TIDE, type TideSetting, type TideState } from './risingTide.ts';
import { drawBadWater } from './badWaterArt.ts';
import { drawStiltDecor, drawStiltLedges } from './w6StiltArt.ts';
import { recorder } from './playRecorder.ts';
import { dotLogId } from './recorderLabels.ts';
import { liftY, pickFloor } from './lift.ts';
import { StuckWatch, stuckLine } from './stuckHelper.ts';
import { ownSaid } from './ownWords.ts'; // (ENG-W6MUD)
import { cardNow, guideCard, takeGuideShown } from './guideShown.ts';
import { W5_STEP_HELP, W5_STEP_HELP_KEYS, W5_STEP_HELP_PAD } from './w5Lines.ts';
import { KICK_NEAR_PX, refinedControls } from './refinedControls.ts';
import { breathFrom, heroFeet, heroLeft, heroMid, heroRight } from './heroPoint.ts';
import { SectionTrack } from './sectionTrack.ts';
import { isGen2Stage } from './gen2/game.ts';
import { maxGap, softFallStage, TIP_SAY_S } from './gen2/pipeline.ts';
import { doorFloor, drawDoorPlate, onDoorFloor } from './sanctuaryDoor.ts';
import { dotAwayAt, dotOffBy } from './dotAway.ts';
import { MODES, reached, travelSpan, type TravelMode } from './stageModes.ts';
import { metBarOf, routeBarOf, type MetBar, type RouteBar } from './routeBar.ts';
import { postMoments } from './post.ts';
import type { PostPiece } from './pieces/postPiece.ts';
import type { DarePiece } from './pieces/darePiece.ts'; // [ENG-W5F]
import { flagFurther, towerLead } from './gen2/tower.ts';
import { VAULT, bareTop, stepOff, vaultSide as vaultSideOf } from './vineTop.ts';
import { carry as settleCarry, climbEnd, drawnOff, newSettle, settleStep } from './vineFeel.ts';
import type { Mark } from './stageKit.types.ts';
import { HelpLadder, setGrownSteps, LINE_UP_S, LINE_WAIT_S, takeHelpOnScreen, moveLine, pieceMoveLaid, rungLinesClear, rungSaid, setHelpLadder, stepPlan, stepsFor, STEP_CUT, STEP_LINE, type HelpAct, type Piece } from './helpLadder.ts';
import { PutBackWatch, rungLine, type RungPiece } from './helpRung.ts';
import { pickCut } from './w1CutArt.ts';
import { easeInShare, isEasy } from './difficulty.ts';
import { VINE_HANG } from './heroVine.ts';
import { easyStage } from './easyMode.ts';
import { countedGoal, rescueCount, withGoals } from './goals.ts';

import type {
  LevelConfig,
  PlayerState,
  Enemy,
  BossEntity,
  Collectible,
  Platform,
  Vine,
  Rope,
  Camera,
  Particle,
  FloatingText,
} from './types.ts';
import { WORLDS_DATA } from './worldsData.ts';
import type { StageStats } from './badges.ts';
import { loadCosmetic } from './badgeStore.ts';
import { setHeroCoat, setJarHero } from './heroSprite.ts';
import { generateStage, GeneratedStage } from './stageGenerator.ts';
import { coachTaught, coachWanted, firstJumpSpot, TouchCoach, type CoachStep } from './touchCoach.ts';
import { controlStyle, padSide } from './controlPrefs.ts';
import { padAside, padClear } from './padControl.ts';
import { LESSON_IDS, ropesToTeach, lessonPickedAt, cardSafe, DONE_LESSONS, GOAL_LESSONS, HARMLESS_LESSONS, lessonDone, lessonInputMode, lessonsOn, lessonMoment, lessonsSeen, lessonStale, markLessonSeen, pickLesson, setLessonLookTip, type LessonId } from './lessons.ts';
import { rockAt } from './rockfall.ts';
import { gameSpeed, startingLives } from './assist.ts';
import { ASSIST, DOUBLE_RISE, JUMP_RISE, EDGE, FORGIVE, LEAN_SPEED, LET_GO, PHYS, airCarry, pushTo, airTakeOff, blockBeside, inWall, lipHasRoom, secondJumpV, setInWall, canGrabSwing, easeAssist, inSweetSpot, knockDir, newAirDrive, releaseCall, RELEASE, swingGrab, swingLanding, SWING_LAND, swingStep, swingSetup, timedLaunch, vineAmp, vineAngle, WALL_H, type SwingState, STAND_SIDE, HERO_WIDTH, SIM_DTS, DOWN_SECS } from './physics.ts';
import { jumpHelp } from './jumpHelp.ts';
import { roofHold } from './roofHold.ts';
import { HAND_REACH, HANG_DROP, HANG_PICK, ROPE_FROM, ROPE_GRAB, ROPE_SLIDE, ropeSpeed, ropeYAt } from './rope.ts';
import { NET, netBeside, netGrab, netVault, stepNetStill, stepOnNet, type Net } from './net.ts';
import { drawnBy, newNetPic, stepNetPic } from './netPaws.ts';
import { drawNets } from './netArt.ts';
import { drawRopes, ropeDip, type RopeLoad } from './ropeArt.ts';
import { learnedSkills, type SkillId } from './skills.ts';
import { newGlide, glideStep, glideBrake, glideLift, drawGlideLeaf, GLIDE } from './glide.ts';
import { MOSS, MOSS_SETBACK_LINE, mossAt, mossFlagRide, mossJump, mossLand, mossPath, mossS, mossStep, mossValley, type MossPath, type MossRide } from './mossSlide.ts';
import { mossFaceIn, mossFaceOut, mossFaces, mossFills, type MossFace, type MossFill } from './mossBody.ts';
import { drawGlideSprite, drawLeafBit } from './leafSprites.ts';
import { renderScenery, laterSets, setHeroPoolOff, stripsFoot, stripsInkFoot, renderOverlay, vignetteRing, takeVignette, takeVignetteUnder, setVignetteOff, renderDrift, setBankCuts, setCanopy, setClimb, setLightBackdrop, lightSeen, startLightBackdrop, setBackdropStop, setHourBackdrop, setWholeBackdrop, setBackdropTravel, setBackdropStart, letBackdropDown, setReveal, setWeatherAvoid, setThunderOwned, setWeatherFloor, lookFor } from './scenery.ts';
import { stageMade } from './creatureAnim.ts';
import { lateStem, revealSet, setBackdropStage } from './paintedBackdrops.ts';
import { stageBackdropStem } from './stageBackdrops.ts'; // (ENG-W6A)
import type { NeighboursPiece } from './pieces/neighboursPiece.ts'; // (ENG-W6HERD)
import { setHangLift } from './life.ts'; // (ENG-LIGHT)
import { dropHeld } from './heldPicture.ts'; // (ENG-LIGHT)
/** a level with nothing hanging in front of its picture (ENG-SWIM) */
const NOTHING_HANGS = () => 1;
const NO_AIR = () => -Infinity;
import { hourOf, hourOver, newHour, newOut, outAt, outShown, stepHour, stepOut, type HourState, type OutState } from './hourRow.ts';
import { mixHours, setHourByPlace, setHourShown, setSkyHour, skyHour } from './skyHours.ts'; // (ENG-W6A)
import type { GroundSeen, WaterCover } from './protoArt.ts';
import { drawDarkTops } from './darkTops.ts'; // (ENG-LIGHT)
import { lightBackdrop, MOOD_LOOK } from './w5LightLook.ts'; // (ENG-LIGHT)
import { lightByOf, lightStem } from './w5LightRow.ts';
import { deepTone, drawGapMist, dropFloor, dropMist, dropSpans, gapLight, hazeBank, mistHides } from './w5GapMist.ts';
import { polishEnabled, polishTier, setPolishTier, pskip, rigFor, drawGroundShadow, topRun, drawBackGlow, drawLit, drawBloom, type Rig } from './polish.ts';
import { setSceneSeed, rollSceneSeed, getSceneSeed } from './sceneSeed.ts';
import { drawEagleSprite } from './eagleSprite.ts';
import { sovereignSprite } from './sovereignSprite.ts';
import { drawBatSweep, drawDozeZ, drawRoost, drawW8Hide } from './batArt.ts';
/**
 * World 8's dark (the Twilight Treetops at night): a violet ink a little lighter than the default, so the painted soil and bark under the
 * boughs still shows faintly (polish bar item 4: dark, never a flat void); the lantern and the fireflies are still the only real light
 */
const W8_DARK = { ink: 'rgb(12, 9, 34)', depth: 0.84 } as const;
import { startDive, stepDive, stepGlide } from './harpyDive.ts';
import { drawJennifurSprite, jennifurSpriteReady } from './jennifurSprite.ts';
import { drawSnakeSprite } from './snakeSprite.ts';
import { drawGoldSnake } from './goldSnake.ts';
import { drawTayraSprite } from './tayraSprite.ts';
import { drawHarpyFallback, drawHarpySprite } from './harpySprite.ts';
import { drawOcelotSprite } from './ocelotSprite.ts';
import { drawBoaSprite } from './boaSprite.ts';
import { drawSpiderSprite } from './spiderSprite.ts';
import { drawFrogSprite } from './frogSprite.ts';
import { drawCaimanSprite } from './caimanSprite.ts';
import { drawJaguarSprite } from './jaguarSprite.ts';
import { renderWorldObjects, drawWater, drawBounceCaps } from './terrain.ts';
import { angleAt, farness, sideX, spireCamX, type SpireSpec } from './spire/spire.ts';
import { HELD_JUMP, heldBits, lookAtPanel, PANEL_LOOK, panelLookU, startPanelLook, stepPanelLook, type PanelLook } from './pieces/lookDownPiece.ts';
import { CLIMB_TIP, drawSpireClimbs, spireClimbRelease, warmSpireClimb } from './spire/spireClimb.ts';
import { spireFernRelease, warmSpireFern } from './spire/spireFern.ts';
import { drawFarCloud, farCloudShows, FOOT_MIST, spireFootRelease } from './spire/spireFoot.ts';
import { clipOutsideRock, drawSpire, FAR_LIGHT, LEDGE_LOOK, spireArtRelease, warmSpireArt } from './spire/spireArt.ts';
import { SpireCtx } from './spire/spireCtx.ts';
import { drawSpireFalls, drawSpireSpray } from './spire/spireFalls.ts';
import { doorAt, doorFrame, type DoorRun } from './spire/spireDoor.ts';
import { ringAt, ringFallWhole } from './spire/ringFall.ts';
import { drawDoorMouth } from './spire/spireDoorArt.ts';
import { deepEnough, kitPools, poolAt, startsSwim, SWIM, SWIM_BODY, SWIM_CAM, SWIM_FIRST_LINE, SWIM_LINES, swimStep, underOf, type CalmPool, type SwimState } from './swim.ts';
import { DEEP, deepLead, deepView } from './deepDive.ts'; // (ENG-W6MUD)
import { swimPush } from './softMud.ts'; // (ENG-W6MUD)
import { drawCalmRing, drawCalmWaterBack, drawCalmWaterFront, drawCalmWaterOver, drawCalmWaterPlain } from './calmWaterArt.ts';
import { swimHeadY } from './heroSwim.ts';
import { WADE, WATER_SHAKE } from './openWater.ts'; // (ENG-SWIM)
import { DUG, dugCatch, dugGrab, dugStep, dugTurnTo, holdsOn, roofLeadsUp, type DugHall, type DugHold } from './dugHall.ts'; // (ENG-W6LIGHTS)
import { oneScreenView } from './oneScreen.ts'; // (ENG-W6LIGHTS)
import { newPullDuck, PULL, stepPull } from './pullThumb.ts'; // [ENG-W9FIRE]
import { CLAW, clawCatch, clawSpan, clawStep, clawTap, clawUnder, isTop, type ClawRoot, type ClawState } from './clawRoot.ts'; // (ENG-W6CLAW)
import type { DreamPiece } from './pieces/dreamPiece.ts'; // (DIRECT-65)
import type { OpenWaterPiece } from './pieces/openWaterPiece.ts'; // (ENG-SWIM)
import type { HeatPiece } from './pieces/heatPiece.ts'; // (ENG-W9HEAT)
import { sayLook, startTravel, stepTravel, travelEye, type Travel, type TravelRow } from './lookAlong.ts'; // [ENG-W6TIDE]
import { carry as carrySettle } from './vineFeel.ts'; // (ENG-SWIM)
import { depthAt } from './swim.ts'; // (ENG-SWIM)
import type { BasketPiece } from './pieces/basketPiece.ts'; // (ENG-W6BASKET)
import type { DugHallPiece } from './pieces/dugHallPiece.ts'; // (ENG-W6LIGHTS)
import type { PlankPiece } from './pieces/plankPiece.ts'; // (ENG-W6BASKET)
import { CLUE_NAME, clearOfHollowLogs, drawHollowLog, drawW1Clue, drawW1Dress, insideHollow } from './w1NewArt.ts';
import { drawMudSplash, drawW1Creek } from './w1Creek.ts';
import { paintedBank, setW1PitWater } from './w1Pits.ts';
import { stackZonesOf, aboveLinesPath } from './groundStack.ts';
import { HEAD as SLOPE_HEAD } from './roller.ts';
import { polygonInBox, vGradient } from './drawThrift.ts';
import { OVER_WATER_PAINTED, OVER_WATER_PLAIN } from './riverArt.ts';
import { stageClock, type StageClock } from './clock.ts';
import { moveRide } from './ridePlay.ts';
/** how far inside a bank's end the water drawn over him stays (its painted face leans up to about this far) */
const ZONE_INSET = 14;
/** a glowworm laid awake (the cave mouth's) is drawn as one awake this long (s): past its first wave, hanging lit */
const GLOW_AWAKE_AGE = 60;
import { drawLadder, drawLily, drawLogComing, drawRiverFoam, drawRiverLog, drawRiverTailEnd, TAIL_END, drawReedClump, drawRiverWater, drawSafeRiverOver, safeLogLine, riverWaterOutline, drawW2Cage, drawW2Decor, drawW2Lift, riverArtReady, RIVER_UNDER_BANK, w2Sheet, deepFillFoot, riverPaintFoot } from './riverArt.ts';
import type { RiverZone } from './river.ts';
import { rideHidden, ridersOf, stepRiders, type Riders } from './ridePickups.ts';
import { RIDE, railLaunch } from './ride.ts';
import { FloodClock, floodDeep } from './flood.ts';
import { driftCycle, driftProgress, driftX, floodLevel, lianasOver, logClock, logKnocks, LOG_DROP, DRIFT_CATCH, onRiver, riverAt, type DriftInfo } from './river.ts';
import { GLOW_SHOWN, letGoLands, letGoTable, type LetGoTable } from './letGoCue.ts';
import { heard, NOISE } from './noise.ts';
import { CRUMBLE_HOLD, mayRegrow, regrowDelay } from './regrow.ts';
import { skyWake, skyZoom, skyPull, skyBloom, skyHoles, skyLook, skyShade, skyFootings, skyLetGo, type SkyState } from './glowSky.ts';
import { drawGlowSky } from './glowSkyArt.ts';
import { glowView } from './glow.ts';
import { zoneState } from './zones.ts';
import { zoneEffect, windPush, zoneDrag, columnHit, inZone, ventLift, drowsyLevel, drowsySpeed, drowsyJump, glowHoleR, glowHoleA, GLOW_STILL, GLOW_REACH, glowReaches, clockGlow, litRing, ZONE_BODY_UP, type Zone } from './zones.ts';
import { drawGlowworm, drawThornVine, drawW3Decor, drawW3Fern, drawW3Piece, GLOWWORM_H, w3FernHeight } from './w3Art.ts';
import { inReach, VINE, vinePeriod, vinePhase, vineSees } from './thornVine.ts';
import { drawAbyss, drawLandingShadow, MIST_LOOK, W4Play } from './w4Play.ts';
import { cardScale, W5Play } from './w5Play.ts';
import { SNIFF } from './w5Feast.ts'; // (ENG-W5D)
import { ROOM } from './w5Rooms.ts'; // ENG-W5H
const ROOM_GRACE = ROOM.grace; // ENG-W5H
import { CastPlay, groundUnder, type CastHero } from './castPlay.ts';
import { WantPlay, landsOn, wantMoments } from './wantPlay.ts';
import { calmedLineUp, drawWantBody, drawWantsBack, drawWantsFront, wantBox, wantKeepOuts } from './wantArt.ts';
import { warmCubArt } from './cubArt.ts';
import { drawRailEyes, drawRailHunter, drawRailPulse, railLights, railArtReady } from './railArt.ts';
import { drawPangolinMum } from './pangolinArt.ts';
import { RIM_SIZE, wearsDangerRim } from './dangerRim.ts';
import { tellOf } from './predators/core.ts';
import { punchNoise, thrownNoise } from './heroNoise.ts';
import { DOT_LIGHT, offLight, placeOf, type DotLight, type LitThing } from './dotLight.ts';
import { HUSH, edgeGlow, lastLantern, leafStep, newLeaves, pastBorder, stepHush } from './hush.ts';
import { drawBorder, drawCurtain, drawEdgeGlow, drawHush, drawLantern, drawLeaves, drawNoiseRing, drawTangle, warmHushArt } from './hushArt.ts';
import type { PictureRun } from './pictures/pictureRun.ts';
import { FourWay } from './thumbs.ts';
import { FreshThumb, type SetDown } from './freshThumb.ts';
import { LIFT_LINE, LiftAgain } from './liftAgain.ts';
import { carryPieces, seenAfter, placePieces, piecesDrawHero, drawPieces, exitPieces, piecesGuideDangers, piecesGuideWants, piecesHoldHim, piecesHold, piecesHurt, piecesPick, piecesLift, piecesLight, piecesStats, piecesVeil, respawnPieces, skipPieces, startPieces, stepPieces } from './pieces/index.ts';
import { heroLight, lightAt as veilLightAt, type VeilLight, type VeilShade } from './lightField.ts';
import { isFalseLiana } from './vineSnake.ts';
import type { PageCount, PieceCard, PieceHost, StagePiece } from './stagePiece.types.ts';
import { scares } from './dropTrap.ts';
import { drawTraps, warmTrapArt } from './castArt.ts';
import { KitPlay, type KitHost, type WantThing } from './puzzlePlay.ts';
import { drawKitDecor } from './puzzleArt.ts';
import { isBarren, setBarren } from './groundPaint.ts'; // (ART-W6)
import { drawDress } from './dressArt.ts';
import { drawInvDress } from './art/invDress.ts';
import { drawWaterSign, signRattle } from './waterSign.ts';
import { earOf, ROOM_CAM, roomCentre, roomFloor, roomLean, roomView, roomZoomStep, type CamEar } from './puzzleCamera.ts';
/** the foot of the clear view, as a share of its height (cameraFollow.ts AHEAD.heroPad.b: the line his body is kept above) */
const FRAME_FOOT = 0.9;
/** no World 5 pieces for Dot to point at (any other world) */
const NO_W5_THINGS: readonly never[] = [];
/** over a stacked leg's earth (stackViewFloor), the lowest share of the view his feet may sit at when the view's foot is held up */
const STACK_FEET_MAX = 0.85;
import { setGuideKeepOuts, type KeepOutBox } from './guideKeepOut.ts';
import { dressSize } from './dressArt.ts'; // ENG-W5G
import { onLanding, RAIL, recordCake } from './w5Kit.ts'; // (onLanding, RAIL: ENG-W5G)
import { SILK } from './w5Pads.ts'; // (ENG-W5E)
import { newQuiet, stepQuiet, type QuietState } from './quietPlace.ts';
import { DotRun } from './dotFlightRun.ts';
import { SlideRun } from './w7SlideRun.ts';
import { hillsFoot, isOpenRock, LAND_FEET, landUpAt, openRock, setOpenRock, setRockSides } from './openRock.ts'; // (ENG-W6LEAF)
import { isLean, leanFilter, setLean } from './lean.ts'; // (ENG-LIGHT)
import { setClearNight } from './clearNight.ts'; // [ENG-W5F]
import { MeecaPlay, MEECA_REACH, type MeecaControls } from './meecaPlay.ts';
import { meecaFaceShift } from './meecaFaceDraw.ts';
import { drawMeecaBack, drawMeecaFront, drawMeecaHero, meecaReachNow, drawNightGrade, drawSay, drawSceneBox, drawThought, drawTitleCard, meecaArtReady, warmMeecaArt, wordsBox } from './meecaArt.ts';
import { roomBox, tipText } from './puzzleKit.ts';
import { dotText, isStoryRow } from './dotLines.ts';
import { DotLog } from './dotRecord.ts';
import { FALLS } from './waterfalls.ts';
import { drawCheckpointArt, GATE_H, gateWidth, setWaterSinks } from './stageArt.ts';
import { drawW4Bush } from './w4Art.ts';
import { setRestView } from './restView.ts'; // (ENG-LIGHT)
import { camAnchor, newRideCam, RIDE_CAM, rideLanding, rideStep, rideView, hurtFocus, shelterFrame, shelterRoof, camLook, camRun, roomXRange, ROOM_SEE, CAM, FRAME, framing, RUN, runOffset, snapCam, HUD_BAND, landingAhead, landingBox, REST_LAND, restFrame, showBoth, swingWideTarget, swingWideEase, SWING_CAM, swingHeroBox, AHEAD, underHud, keepHeroX, HERO_KEEP, travelFeet, newRepick, repick, markCam, HERO_HEAD, focusY, focusHero, nearAcross, WORLD_VIEW_H, PORTRAIT_VIEW_W, usualZoom, chaseBack, chaseSpan, TIP_VIEW, camXRange, type Box } from './cameraFollow.ts';
import { ArrivalWarm, warmStageSheets } from './sheetWarm.ts';
import { drawZoneBases, drawZoneEffects, drawDrowsyVeil, drawCrumbleTiles, drawDarkness, VEIL_SHADE_EDGE } from './zoneArt.ts';
import {
  drawHeroSloth,
  drawTreeSnake,
  drawHarpyEagle,
  drawOcelot,
  drawHazardEntity,
  drawGirlfriendDaisy,
  drawCollectible,
} from './vectorArt.ts';
import {
  checkAABBCollision,
  distance2D,
  isObjectiveComplete,
  calculateLevelStars,
  calculateHitScore,
  atExitDoor,
  atSealedDoor,
} from './rules.ts';
import { InputEngine } from './inputEngine.ts';
import { sound } from './audio.ts';
import type { DrumBeat } from '../audio/drum.ts';
import { drumDoubled, tempoBar, tempoBeat, type TempoSpec } from './tempo.ts';
import { onHum } from './thread.ts';
import { humScore } from './humTune.ts';
import { HumMusic } from './humMusic.ts';
import { BarRun } from './phrase.ts';
import { FIND_BY_ID } from './finds.ts';
import { bossMaterial, materialFor } from '../audio/combat.ts';
import { FEET, endStagger, isPredator, staggerPredator, stepPredator, stepSpider, turtleGuard } from './predatorAI.ts';
import { drawTurtle, drawTurtleSprite } from './turtleArt.ts';
import { drawGuardSprite } from './guardArt.ts';
import { assignTerritories, keepOnLedge, separateHunters, walkBounds } from './enemyBrain.ts';
import {
  applyHit, bodyRect, canCancel, chooseMove, contactPoint, headRect, hurtRect, isCommitted, koLaunch, moveBox, moveLength, MOVES, phaseAt,
  playerHurtRect, rectsOverlap, resolveMelee, stompSpec, stompTest, swingPose, sweptBox, TRAITS,
  type AttackWant, type MoveId, type MoveSpec, type Rect,
} from './fight.ts';
import { drawJaguar, drawBoa, drawCaiman, drawTayra } from './predators.ts';
import { drawEntrance, ENTRANCE_LONG, entranceBeat, takeEntranceLength } from './bossEntrance.ts';
import { queenTeaTableX } from './lairQueen.ts';
import { drawLairBack, drawLairFront, drawLairObjects, drawLairWorld, lairOwnsScene } from './lairArt.ts';
import { EASY_OPEN_MUL, bodyHurts, hazardBox, interruptBoss, stepBoss, stepHazards, vulnerability, weakOpen, weakRect } from './bossAI.ts';
import type { BossCtx, BossDef, BossHazard } from './bossAI.ts';
import { bossDefFor } from './bossDefs.ts';
import { hitLabel, hitsLeft } from './bossHits.ts';
import { drawBossOverDark, drawGroundCues } from './bossCues.ts';
import { prowlerGlow } from './lairProwler.ts';
import { FAR_FROM, farView } from './farView.ts';
import { baseScale, bossViewWidth, bossViewX, frameWide as frameWideOf, frameWideEase, GIANT_FRAME, keepInView, nearLimits } from './bossCamera.ts';
import { fadeShove, gustPush, makePillars, PILLAR, screechShove, type SkyPillar } from './sovereignFight.ts';
import { CHIME_POSTS, chimeAngle, drawBackCue, drawChimePost, drawScreechCue, setSovereignPillars } from './sovereignArt.ts';
import { maxHearts } from './secret.ts';
import { drawLeafCover, drawPushLog, drawSeed, markSeedFound, seedFound, waterArt, type ProtoExtras } from './protoStage.ts';
import { climbU, CHEER_SECONDS, drawArrived, drawLateOnce, footfallsBetween, hasClip, heroClipsEnabled, heroClipsLive, resetHeroClips, warmHeroClips } from './heroClips.ts';
import { releaseDecorPics } from './envKit.ts';
import { trunkHides } from './greatTreeArt.ts'; // ENG-W5G
import { setBackdropHidden, type Hidden } from './backdropOpen.ts';
import { backdropBox } from './backdrop.ts';
import { bushHeight, groundGoes, drawBranchArt, drawBushArt, drawEarthWall, earthWallCovers, setGroundSeen, setLianaTops, drawCurtainArt, drawHollowArt, drawProtoScene, hangsInColumns, hidesFloors, drawSeedArt, groundCoverTop, hasKit, releaseGroundChunks, paintedKitEnabled, setDecoTrunks, setDepthView, setGroundPaint, setGroundSlopes, setKitWorld, setOpenWaterBanks, setRockLooks, setGroundLook, setBoughJoins, paintedPlatforms, protoArtReady, type ProtoSceneState , setGroundStacks, riverLid, riverUnderside, drawKitColumn, setClimbFeet, stackViewFloor } from './protoArt.ts';
import { dressFeet } from './columnDress.ts';
import { setGrows } from './grows.ts';
import { drawPorchPosts, porchPosts, type PorchPost } from './porchPosts.ts';
import { drawFx, fxFrame, PARTICLE_TINTS } from './bossFx.ts';
import { drawGritBit, drawSoftShadow } from './w4Grit.ts';
import { drawBossFighter, drawHazards } from './bossArt.ts';
import { drawAura, drawFlagAura } from './readable.ts';
import { bounceAuraBox } from './bounceArt.ts';
import { FrameGovernor, startQuality, noteStepDown, noteStepUp } from './frameGovernor.ts';
import { gpuProfOn, profBegin, profEnd, profMark } from './gpuProf.ts';
import { perfEnabled, perfLog, perfNote } from './perfLog.ts';
import { dotHelp, seenSkills } from './dotGuideHelp.ts';
import type { GuideView } from './dotGuideView.ts';
import type { LessonPlace, LineMoment } from './dotGuide.ts';
import { fernFind, laidThings, type HurtThing, type LaidThing } from './wayside.ts';
import { aheadZone, type AheadProbe } from './dotGuidePerch.ts';
import { FONT_UI } from './fonts.ts';
import { withHurtFlash, withWash } from './hurtFlash.ts';
import { MOSS_TINT, SNAG_PERCH, sweepPose, type SweepPose } from './sweepPose.ts';
import { drawLianaMoss, drawMossCover, drawPerchedEagle, drawSnag, mossHeight } from './w17Art.ts';
import { drawEagleRoost } from './w19Art.ts';
import { shakeOffset } from './screenShake.ts';
import { POWER_UP_SECS } from './powerUps.ts';
import { climbReach, climbSpeedOf, floorTopTrunk, rustleGap, vineRank } from './vinePair.ts';
import { FeelRoom } from './feelPair.ts';
import { drawTrunkTop, throughFloor, trunkTopBox } from './w3CapsArt.ts';
import { clusterAbove, feelOf, floorUnder, handsSpan, handsSpeed, handsX, keepHands, pushClusters, stepHands, type Hands, type VineCluster } from './vineField.ts';
import { drawClusters } from './vineFieldArt.ts';
import { FieldPlay, type FieldHost } from './fieldPlay.ts';
import { beatClock } from './beat.ts';
import { FollowPlay } from './followPlay.ts';
import { drawFollowers, drawHerons } from './followArt.ts';
import { ledBox, newLed, setBackLed, stepLed, type Led, type LeadRow } from './lead.ts';
import { drawCrack, drawSalamander, CRACK } from './salamanderArt.ts';
import { W2_FRAMES } from './w2PropsData.ts';
import { drawEdgeMarks, drawThingMark, edgeMarks, safeInsets, stillMarks, thingMark, type EdgeMark, type MarkView, type ThingMark } from './edgeMarker.ts';
import { cardTrail } from './dotCardHit.ts';
import { lineFaces, type Face } from './followFaces.ts';
import { aimBreaths, breathFellAt, breathMore, noteArrivals, type BreathWatch } from './breathAim.ts';
import type { PodCost } from './podfall.ts';
import { raceEndLine } from './pacer.ts';
import { fallPriceAt, LedgeMemory } from './fallPrice.ts'; // ENG-W5T
import type { GuideW5 } from './dotGuideView.ts'; // ENG-W6LIGHTS
import { mayBeSaid, type SayWho } from './speaker.ts'; // ENG-W5T
import { waitDue, waitStep } from './waitLine.ts'; // ENG-W5T
import { hurryHold, panelDue, panelSide, startHold, stepHold, type PanelHold, type PanelSide } from './stagePanel.ts';
import { STAGE_PANELS } from './storyStage.ts';
import { introCardUp } from './introCard.ts';
import type { StoryPanel } from './story.ts';

/** how far right of the painted tea table the Queen stands for her tea (her pot hangs over it as she faces left) */
const TEA_STAND = 150;
/** how far past the view's edge a log's knock is still heard (px): the bank it slides out from is about to come into view */
const KNOCK_HEARD = 160;
/** the freeze moment's slow motion (real seconds; ENG-19a NEW 4, 1-9.md: a cast animal beaten by his stillness inside its reach) */
const FREEZE_SLOW = 0.6;
/** a landing this fast (px/s down) buzzes the phone (AN-9): a drop of about two body heights or more, not a hop */
const HARD_LAND_VY = 560;
/** the life-lost beat (AN-1): how long the world holds while he goes down and the dark closes in (s), and how long it takes to open at the flag */
export const IRIS_OPEN_SECS = 0.45;

/** the banner that dodges Pokey (markWayDodge): on for everyone since Matt approved it (2026-10-24); `?waydodge=0` turns it off */
function wayDodgeOn(): boolean {
  try {
    return !/[?&]waydodge=0\b/.test(location.search);
  } catch {
    return true;
  }
}

/** How many world units tall the screen shows. */
/** how long Pokey crouches beside a Hush Fern before it gives up what it hides */
const FIND_SEARCH_SECONDS = 0.9;
/** how near a flower must be to pick it while swinging on a vine (34 on foot) */
const SWING_PICK = 56;
/** a Jump or a direction let go this short a time before a pause still counts as held when play carries on (seconds) */
const HELD_RECENT = 0.35;
/** how fast Pokey pushes a hollow log (px/s): slower than a walk, so it reads as effort */
const PUSH_SPEED = 120;

/** world units across a portrait screen */
/**
 * In the air against a wall too tall to catch the lip of, he slides down it: his drawing stands this far off the face, so his reaching paw
 * is not planted on it and it does not read as a grab that ought to hold (QA, 2026-10-26: a first-timer kept trying to climb 1-1's stones
 * by their sides). Only the picture moves; the lip catch, his body and every reach stay as they were.
 */
const WALL_OFF = 9;
/** the play-start dolly-in: begins at this fraction of the final zoom and settles over this long */
/** how fast the shift that shows a landing across a gap eases in and out (per second), and for a landing still out of the view */
const LAND_EASE = { rate: 4.5, fast: 10 } as const;
/**
 * Meeca's thin logs (5-M): a jump whose top leaves her feet this far under a log's top, her middle this far inside its ends, and rising
 * no faster than this, lands on it (a block has its lip hoist, forgive.mantle; a 24 px log had nothing, and she fell away from it)
 */
const LIP_CATCH = { px: 22, inside: 10, v: 90 };
const INTRO_ZOOM_FROM = 0.9; // a gentle dolly: the old 0.78 opened on a wide shot full of dark ground, so every stage began noticeably darker
const INTRO_ZOOM_SECS = 1.3;
/** the fastest Meeca's stage's view moves (world px a second, across and up and down): meecaCamCap */
export const MEECA_CAM_V = { x: 900, y: 700 } as const;

/** what the card shows of a story panel holding play (GameEngineCallbacks.onStagePanel) */
export interface StagePanelView {
  id: string;
  lines: readonly StoryPanel[];
  line: number;
  side: PanelSide;
  whole: boolean;
}

export interface GameEngineCallbacks {
  onProgressUpdate: (
    current: number,
    target: number,
    score: number,
    hp: number,
    distanceRatio?: number,
    activePowerUp?: 'speed' | 'invincible' | 'magnet' | null,
    powerUpTimer?: number
  ) => void;
  onVictory: (stars: number, timeSec: number, score: number) => void;
  onDefeat: (score: number) => void;
  /** the stage ended (won or lost): what happened, for the Trophy Room. Sent just before onVictory / onDefeat, and on stop() when the
   * stage is left with the run under way (marked `left`). */
  onStageStats?: (stats: StageStats) => void;
  onLivesChange?: (lives: number, maxLives: number) => void;
  /** the game loop failed over and over: the app should leave the stage */
  onFatal?: () => void;
  /** the picture is at its lightest and still under 10 frames a second for a while: the app may show the one-time tip (slowTip.ts) */
  onSlowDevice?: () => void;
  /** a guiding line (a stage tip, the goal, a reminder, the sealed door): the app has Dot say it (Wayside.tsx) */
  /** `o.teach`: the stage's own teach line (StageHint.teach): Dot waits for a clear moment and keeps it up its reading time */
  onGuide?: (text: string, seconds: number, passed?: boolean, o?: GuideOpts) => void;
  onBossEncounter?: (boss: BossEntity) => void;
  /** Pokey stepped through the hidden Thorn Gate */
  onSecret?: () => void;
  /** Pokey picked up a note, book or keepsake (see finds.ts): sent at the touch, the app keeps it */
  onFind?: (findId: string) => void;
  /** a find picked up a moment ago can be shown now (he is safe to stop, or the stage is won): the app opens its reader */
  onFindShow?: (findId: string) => void;
  /** the boss bar: sent only when something on it changes */
  /** the first-stage lesson moved to a new step (or ended): the app shows or clears the hint */
  onCoach?: (step: CoachStep) => void;
  /** a first-time lesson is due: Dot says it as one of her lines, in play (DotGuide.tsx; the stage does not stop for it) */
  /** `x`: where the thing it is about stands (world), when it has one place (lessons.ts lessonPickedAt): her line's place, GuideLine.pastX */
  onLesson?: (id: LessonId, x?: number) => void;
  /** 1-1's help offer holds the stage (true) or has let go of it (false): the app lets the phone sleep behind it */
  onHelpOffer?: (up: boolean) => void;
  /**
   * THE IN-STAGE STORY PANEL (stagePanel.ts): a panel is holding play, showing line `line` of `lines` on the card on side `side` of the
   * screen (away from him and Dot); `whole`: a tap finished its typing. null: the hold is over and play goes on
   */
  onStagePanel?: (view: StagePanelView | null) => void;
  /** a piece's own plain words over the stage (StagePiece.words): sent only when they change; null: none */
  onPieceWords?: (text: string | null) => void;
  /** the small windows a piece has at the top (StagePiece.windows), or null */
  onWindows?: (w: PageCount | null) => void;
  /** a guardian's card (GuardCard.tsx, StagePiece.endCard), its `head` in css px, and null when it goes */
  onCard?: (c: PieceCard | null) => void;
  onBossUpdate?: (info: { name: string; hp: number; maxHp: number; phase: number; hits?: number; color?: string; entering?: boolean } | null) => void;
  /** Meeca's stage: its title card or its ending is up (the HUD steps aside), or not; or a level's own ending (StagePiece.ending) */
  onCinematic?: (on: boolean) => void;
}

/** a footstep sound on every this-many footfalls of his run frames (2026-10-30; until then one every 52 px, unsynced) */
export const STEP_EVERY = 2;

/** how far under a hurt line (a gen2 heart-fall zone's `y`, the top of the bed it lies on) his feet may be and still be AT it: one sim step's
 *  fall at full speed (the longest step, SIM_DTS[0]), so a fall onto the bed is caught the step he reaches it, while a storey further down,
 *  under a mid-tower bed inside its x, is just ground (R-165.604 (a), box 5: with no depth the line was a half-column, and a storey
 *  669 px under 3-1's toy bed cost a heart every frame) */
export const HURT_LINE_DEPTH = Math.ceil(PHYS.maxFall * SIM_DTS[0]);
/** the call a cast animal gives at its tell (the tree snake has no call of its own: it hisses like the boa, as it always has) */
const castCall = (type: Enemy['type']): Parameters<typeof sound.playPredator>[0] => (type === 'snake' ? 'boa' : type) as Parameters<typeof sound.playPredator>[0];

/** World 5's low steps for the stuck-helper (px above his feet: a face one jump climbs), and how long the stillness waits after it speaks */
export const STEP_FACE = { min: 30, max: 100 } as const;
/**
 * World 5's step help (takeOff): a step this many px above his feet (one plain jump's climb: it rises about 108), with its face no more
 * than `near` px from his body, is where a plain flick up with the thumb lifted carries him onto it
 */
export const STEP_UP = { min: 20, max: 96, near: 14 } as const;
/** how far off a face a second flick with nothing steering is still carried onto it (px: a stand two steps back, engine faceBeside) */
export const FACE_NEAR = 90;
/** World 5: a top shorter than this from its face (px: the flick's flight, about 125 past it, and his body) is narrow, and how far onto it the push goes */
export const NARROW = { top: 150, in: 40 } as const;
/** World 5: how far over a ledge's edge the lip's hoist puts his body (px past the face), so a foot is on it (the floor check wants ~8) */
export const LIP_IN = 13;

/** what the shrine says when Pokey steps into it, one line per world in its own voice (polish report ST-5: it said "SANCTUARY UNLOCKED!
 * VICTORY!" on every stage of every world, and World 10's fortress is no sanctuary) */
const SHRINE_LINE: Record<number, string> = {
  1: 'The canopy lets you through.',
  2: 'The village waves you on.',
  3: 'The glowworms light the way out.',
  4: 'Out of the mist, and on.',
  5: 'Still standing. Good.',
  6: 'Out of the gray.',
  7: 'The old stones let you pass.',
  8: 'One more branch behind you.',
  9: 'Through the heat, and on.',
  10: 'A few steps closer to her.',
};

/** the shrine's line is the level's last word: up so long (s), so much larger than the other words in play (READ-1, 8-1: small, pale, and gone in a second) */
const LAST_WORDS = { life: 2.2, scale: 1.35 } as const;

/** the swing's sweet-spot glow on the vine (a soft warm disc), painted once */
let sweetGlowCv: HTMLCanvasElement | null = null;
function sweetGlowPic(): HTMLCanvasElement | null {
  if (sweetGlowCv || typeof document === 'undefined') return sweetGlowCv;
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const g = cv.getContext('2d');
  if (!g) return null;
  const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255, 246, 200, 0.95)');
  gr.addColorStop(0.35, 'rgba(255, 214, 90, 0.55)');
  gr.addColorStop(1, 'rgba(255, 196, 40, 0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  sweetGlowCv = cv;
  return cv;
}

/** at most this many particles at once: past it the oldest is reused (AN-5: one pooled system with a cap) */
const MAX_PARTICLES = 260;
/** the colour of the bits a creature leaves when it is knocked out: its own (fur, scales, feathers), not one green for all */
const DEBRIS_COLOR: Partial<Record<string, string>> = {
  snake: '#4d7c0f', eagle: '#f59e0b', harpy: '#9ca3af', ocelot: '#e0a64b', jaguar: '#d4a03a', boa: '#65a30d', caiman: '#6b7d3a',
  tayra: '#5b3a24', frog: '#38bdf8', spider: '#6b4f3a', turtle: '#7c8a3a',
};

/**
 * A painted particle, by its type (types.ts Particle): the dust puff and the hit spark (a frame for how far through its life it is, fading
 * at the end; the spark with a brief warm glow), a leaf tumbling, a chip of grit spinning, a puff of spray, the splash crown, a feather
 * see-sawing down. Nothing is drawn while the sheets load (stagePreload has them ready before a stage starts).
 */
function drawFxParticle(ctx: CanvasRenderingContext2D, pt: Particle) {
  const u = 1 - pt.life / pt.maxLife;
  const seed = pt.seed ?? 0.5;
  const fade = Math.min(1, (1 - u) * 3);
  const spin = (seed - 0.5) * 18;
  switch (pt.type) {
    case 'puff':
      drawFx(ctx, fxFrame('dust', u), pt.x, pt.y, pt.size, { ay: 0.9, alpha: fade * 0.92, cut: true });
      return;
    case 'leaf':
      drawLeafBit(ctx, pt.color === 'warm' ? 'warm' : 'green', seed, pt.x, pt.y, pt.size * 4.2, seed * 6 + spin * 0.4 * u, Math.cos(u * 9 + seed * 6), fade);
      return;
    case 'grit':
      drawGritBit(ctx, seed, pt.x, pt.y, pt.size * 2.6, seed * 6 + spin * u, fade, pt.color || undefined);
      return;
    case 'water':
      drawFx(ctx, fxFrame('dust', Math.min(0.99, 0.2 + u * 0.8)), pt.x, pt.y, pt.size * 5, { ay: 0.5, alpha: fade * 0.75, recolor: pt.color === 'mud' ? PARTICLE_TINTS.mud : PARTICLE_TINTS.clear, flipX: seed > 0.5 });
      return;
    case 'splash':
      if (pt.color === 'mud' && drawMudSplash(ctx, pt.x, pt.y, pt.size * (0.7 + 0.45 * u), pt.size * (0.75 + 0.35 * Math.sin(Math.PI * Math.min(1, u * 1.3))) * 0.75, Math.min(1, (1 - u) * 2.2))) return;
      drawFx(ctx, 'splash', pt.x, pt.y, pt.size * (0.7 + 0.45 * u), { ay: 1, h: pt.size * (0.75 + 0.35 * Math.sin(Math.PI * Math.min(1, u * 1.3))) * 0.75, alpha: Math.min(1, (1 - u) * 2.2), cut: true, recolor: skyHour()?.clear[1] }); // (in the hour's water, skyHours.ts)
      return;
    case 'feather':
      drawFx(ctx, 'feather', pt.x, pt.y, pt.size * 4.5, { rot: seed * 6 + Math.sin(u * 8 + seed * 5) * 0.8, alpha: fade, flipX: seed > 0.5, cut: true });
      return;
    case 'flash':
      break;
    default:
      return;
  }
  if (u < 0.45) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const r = pt.size * (0.5 + u);
    const g = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, r);
    g.addColorStop(0, `rgba(255, 240, 190, ${0.55 * (1 - u / 0.45)})`);
    g.addColorStop(1, 'rgba(255, 240, 190, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(pt.x - r, pt.y - r, r * 2, r * 2);
    ctx.restore();
  }
  drawFx(ctx, fxFrame('spark', u), pt.x, pt.y, pt.size * (0.8 + 0.4 * u), { alpha: fade, cut: true });
}

/** what a burst of bits looks like for a colour: gold, yellow or bright red sparkles; green leaves; grey stone grit; anything else (wood,
 *  earth, fur) brown-tinted grit under a dust puff */
function debrisLook(color: string): 'star' | 'leaf' | 'grit' | 'earth' {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(color);
  if (!m) return 'grit';
  const [r, g, b] = [m[1], m[2], m[3]].map((h) => parseInt(h, 16) / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  const sat = mx === 0 ? 0 : (mx - mn) / mx;
  if (sat < 0.25) return 'grit';
  const hue = mx === r ? ((g - b) / (mx - mn) + 6) % 6 * 60 : mx === g ? ((b - r) / (mx - mn) + 2) * 60 : ((r - g) / (mx - mn) + 4) * 60;
  if (hue >= 70 && hue <= 170) return 'leaf';
  if (mx > 0.85 && ((hue >= 40 && hue < 70) || hue < 12 || hue > 340)) return 'star';
  return 'earth';
}

/** the most the view moves up in one frame while it keeps a bouncing or double-jumping hero under the HUD (px of world; the eased view's
 *  old worst step was 10.8, INT-1-1) */
const CAM_RISE_STEP = 11;
/** the hush fern's first words, on the thumbs and on the buttons */
const FERN_TIPS = ['That fern looks different! Stand beside it and slide your thumb down to crouch and search it', 'That fern looks different! Stand beside it and hold down to crouch and search it'] as const;
/** on a level that climbs he hears of a fern from the floor under its shelf, up to so far below it and so far to its side; the words go when he is so far over it (px) */
const FERN_UNDER = { up: 180, side: 320, leaves: 200 } as const;
/** how long the view takes to come out from under the drawn buttons, and to go back (s): PieceHost.clear */
const CLEAR_S = 0.8;

/** the loop's failed frames (audit A-12): the stage ends (onFatal) once FAIL_LIMIT of the last FAIL_WINDOW frames (2 s) have failed, a
 *  third of them: an error every other or every third frame ends it within about 2 s; one in four frames or rarer never does */
const FAIL_WINDOW = 60;
const FAIL_LIMIT = 20;

/** what the engine hands Dot with a stage's own teach line (StageHint.teach) */
/** s a piece's "the camera is showing this" (PieceHost.show) lasts past the step that asked it */
const SHOW_HOLD_S = 0.15;
const TEACH_LINE = { teach: true } as const;
/** the longest the clear card waits at the door for the level's closing lines (s): a long line's reading time, Dot's flight in and a
 *  breath (ENG-DQ, engine.linesHold); a new tap ends it sooner */
export const EXIT_LINES_MAX_S = 10;
/** a story line on a moment of play (StageHint.on) is about that moment when it falls due within this long of it (s) */
const ON_THE_MOMENT_S = 0.5;
const LOCK_LINE = { lock: true } as const;
/** what he holds, as the input says it (giveBackThumb) */
const HELD = ['left', 'right', 'up', 'down', 'jumpHeld'] as const;
const WARN_LINE = { warn: true } as const;
/** what a guiding line is, as the engine knows it (onGuide): the stage's own teach line, or the locked exit's line (`lock`: Dot says it
 *  at once, whatever its words, R-165.241), or a stage's own story moment said by the speaker its data names (`who`: a race's end,
 *  sayRaceEnd; dotLines.ts engineGuideLine makes it a story line, on the story switch like the wayside's beats) */
export interface GuideOpts { /** on a level of rooms it belongs to none: a door does not take it away (ENG-W5H: a rule for every room after it) */ stays?: true; teach?: true; lock?: true; who?: SayWho; /** a stage's warning (StageHint.warn): a must on every setting */ warn?: true; /** `who`'s line is one the stage's data lays at a place (StageHint.story): GuideLine.laid */ laid?: true; /** (ENG-W5F) a laid line's own GuideLine.waitMs */ waitMs?: number; /** where the thing the tip is about stands (world x): behind him, it is old news (GuideLine.pastX, ENG-DQ) */ pastX?: number; /** Dot's help when he is lost (lostWatch.ts, ENG-37B): its rung's key and, at rung 2, where she flies to (world px) */ lost?: LostLine; /** the wants (ids) the line is about: done when one is calmed (GuideLine.about) */ about?: readonly string[]; /** this want (id) is calmed: every line about it is done at once, and this line (when it has words) is said at once (GuideQueue.closeAbout) */ closes?: string; /** the thing the line teaches (StageHint.thing, a kit's tip: a dotTips.ts FIRST_OF thing): Tips says a thing once per save, whichever line comes first (dotLines.ts engineGuideLine) */ thing?: string; /** ENG-CARDLIFE job 4: the gust lane (zone index) the line is about: a lane's chime tip going up drops its gust line waiting (GuideLine.gustLane) */ gustLane?: number; /** the moment of play the line waited on, and where that was (GuideLine.moment) */ moment?: LineMoment; /** a lesson's thing (GuideLine.place) */ place?: LessonPlace; /** the room the line is said for (GuideLine.room; set by `guide` where the level has rooms) */ room?: number; /** he is through this room's door: its lines are over (GuideQueue.leaveRoom) */ leaves?: number }
/** a lost rung as the guide gets it (lostWatch.ts LostRung): the queue's key, and where she flies to at rung 2 */
export interface LostLine { key: string; at?: { x: number; y: number }; /** before any aside (StagePiece host.help `now`) */ now?: true }

/** Dot carrying the light (dotLamp.ts) over his front shoulder, where a find's words rise (ENG-36Z: 36L's lamp over 36F's words): the box
 *  (half width and half height, screen px) of her sprite and her glowworm's glow that no floating word is drawn on (drawPopups lifts it
 *  over her). She is a DOM sprite over the canvas, so the words cannot be drawn above her: they go clear of her */
export const DOT_WORDS_CLEAR = { w: 34, h: 30 } as const;

/** an amber glow up one edge of the screen (screen space): the eagle's warning, a lookout watching from off the screen; `k` its strength */
export function drawAmberEdge(ctx: CanvasRenderingContext2D, fromLeft: boolean, k: number, vw: number, vh: number): void {
  const width = vw * 0.22;
  const g = ctx.createLinearGradient(fromLeft ? 0 : vw, 0, fromLeft ? width : vw - width, 0);
  g.addColorStop(0, `rgba(245, 158, 11, ${0.8 * k})`);
  g.addColorStop(0.35, `rgba(251, 191, 36, ${0.35 * k})`);
  g.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(fromLeft ? 0 : vw - width, 0, width, vh);
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private input: InputEngine;
  private callbacks: GameEngineCallbacks;

  private currentStage: GeneratedStage;
  private player: PlayerState;
  private platforms: Platform[];
  private vines: Vine[];
  private ropes: Rope[];
  /** THE CLAW (clawRoot.ts, ENG-W6CLAW): the marked roots, how he holds one now, how long his thumb has been down on one, and the one just let go */
  private clawRoots: readonly ClawRoot[] = [];
  /** THE HALL HE DUG (dugHall.ts, ENG-W6LIGHTS): it, how he holds it now, the thumb's time down on a floor of it, where he was, and what he let go of */
  private dug: DugHall | null = null;
  private dugP: DugHallPiece | null = null;
  private dugAll: DugHallPiece[] = [];
  private dugHold: DugHold | null = null;
  /** where he last stood by his own digging, and the wall he will catch, having walked off there */
  private dugEdge: { x: number; y: number } | null = null;
  private dugSlip: DugHold | null = null;
  /** the way he leapt off a hold of his: he leapt AT what is there, so till his thumb says something, or he stands, it is as if it said so (0: no such leap) */
  private dugLeap: -1 | 0 | 1 = 0;
  private dugDown = 0;
  private dugFrom: { x: number; y: number } | null = null;
  private dugOff = 0;
  private claw: ClawState | null = null;
  private clawHeld = 0;
  /** [ENG-W9FIRE] a tap that waits till he is round (clawRoot.ts `tap`) */
  private clawTapped = false;
  /** ... and when a tap that may yet be taken back is certain (game time; -1: none): a finger put down to flick throws one as it lands (updateAttack, CT-17) */
  private clawTapAt = -1;
  private branchTap(): boolean {
    const inp = this.input.state;
    if (inp.punchPressed) { inp.punchPressed = false; this.clawTapAt = this.gameTime + (inp.punchHold ?? 0); inp.punchHold = 0; }
    if (inp.punchCancel) this.clawTapAt = -1;
    if (this.clawTapAt < 0 || this.gameTime < this.clawTapAt) return false;
    this.clawTapAt = -1;
    return true;
  }
  /** ... the side a thumb asked for while he was still going round, and: he has only just been let off going */
  private clawNext: 'top' | 'under' | null = null;
  /** ... a tap before he is on the branch: how long it is still kept (s) */
  private clawLater = 0;
  private clawBack = false;
  /** he stands on it with no Down held: the next is a new one, and takes him under at once */
  private clawFresh = false;
  /** hanging at its end over another branch, and his thumb says on: so long (s) */
  private clawEnd = 0;
  private clawOff = { root: -1, t: 0 };
  /** the height of the footing he last left (clawMove) */
  private clawStood = -Infinity;
  private clawFrom: { x: number; y: number } | null = null;
  /** climbable nets (net.ts): held anywhere, climbed any way (updateNet) */
  private nets: Net[] = [];
  private netCooldown = 0;
  /** the skills Pokey has (worked out from the stages he has cleared) */
  private skills: Set<SkillId>;
  /** Leaf Glide: the rules' state, and how far the leaf is spread (0 folded .. 1 open) */
  private glide = newGlide();
  /** the stage's roofs (roofHold.ts): the blocks that are stone from below; none on most stages */
  private roofs: Platform[] = [];
  /** THE GLIDE-IN (GeneratedStage.arrive, ENG-W5B): while set, he is arriving on his leaf, held gliding for him until his first touch or
   *  his landing; no lesson, tip or story line starts until it ends. `wind` the gust lane's look drawn round him (no real wind zone) */
  private arriving: { vx: number; land: number; floor: number; wind: Zone } | null = null;
  /** the glide-in ended this game time (his landing or his first touch): for the tests and the bots */
  arrivedAt = -1;
  private glideOpen = 0;
  /** for the glide sound: whether the leaf was open last frame, and the time to the next little flutter */
  private glideHeard = false;
  private glideFlutter = 0;
  private ropeCooldown = 0;
  private ropeGrace = 0;
  private ropeId = -1;
  /** where he last stood on the ground (updateRope: a required rope jumped for from its own ledge is caught falling) */
  private ropeFrom: { x: number; y: number } | null = null;
  /** he last held a soldiers' line (a Rope or Vine with the 'line' look, 4-4) and has not stood or climbed since: a line is caught falling
   *  (updateRope). Over the white he never stands, so a hop from one line to the next would otherwise need a thumb on Up (ENG-44A P1) */
  private lineHeld = false;
  /** his weight on a rope, for the drawing: the rope gives under his hands, easing in as he grabs and out as he lets go (ropeArt.ts) */
  private ropeLoad: RopeLoad = { id: -1, x: 0, amt: 0 };
  private enemies: Enemy[];
  private boss: BossEntity | null;
  /** refined controls (refinedControls.ts), fixed for the stage */
  private refined = refinedControls();
  private collectibles: Collectible[];
  /** the hand-built stage's extras (protoStage.ts): logs to push, hints, leaves over secrets */
  private proto: ProtoExtras | null = null;
  /** the stage's sheets still to arrive and be drawn once (sheetWarm.ts) */
  private arrivals = new ArrivalWarm([]);
  /** the stretches of this stage, in order (the control test's end questions list them) */
  public stretchNames(): string[] {
    return (this.proto?.beats ?? []).map((b) => b[2]);
  }
  private pushLogs: Platform[] = [];
  private drawPlats: Platform[] = [];
  /** the hand-built stage's painted props: the platforms they draw, and their state */
  private paintedPlats: Platform[] = [];
  private swingVines: Vine[] = [];
  /** the vines the scene paints (a puzzle piece's climb, a kit vine, is the kit's own to draw) */
  private plainVines: Vine[] = [];
  /** every vine the stage draws as a vine (all but a false liana, which its piece draws as the snake it is) */
  private drawnVines: Vine[] = [];
  /** which way the thumb steered before a kit trap took the steering (a trap chair counts the wiggles) */
  private kitSteer = 0;
  private paintKit = false;
  private protoScene: ProtoSceneState = { brokeAt: new Map(), movedAt: new Map() };
  /** when he came within reach of each water sign (its index), so it rattles for a moment (waterSign.ts signRattle) */
  private signNear = new Map<number, number>();
  private pushSoundT = 0;
  /** a hint that rides above Pokey for a few seconds */
  private stageHint: { text: string; life: number } | null = null;

  // --- boss fight (rules in bossAI.ts / bossDefs.ts) ---
  private hazards: BossHazard[] = [];
  /** the hazards a guardian's phase change laid for the rest of the fight (the flood, the storm, the lava), each with a copy of itself as
   *  it was laid: a lost life keeps them, and they come in again from the fences, warned, as they did when the phase began */
  private arenaHazards = new Map<BossHazard, BossHazard>();
  private bossDef: BossDef | null = null;
  private bossCtx: BossCtx | null = null;
  private bossIntro = false;
  /** a stage's own reveal (a camera move to show something, 6-8's crown) runs until this game time: Dot's lines that can wait, wait */
  public revealUntil = -1;
  /** a giant's entrance while it plays (the fight and the player wait) */
  /** `tea`: the Tarantula Queen's tea (bossDefs entrance.tea, the long version only): where the fight starts her, to walk back to */
  private entrance: { t: number; total: number; roared: boolean; named: boolean; tea: { home: number } | null } | null = null;
  private entranceDone = false;
  /** the line on screen is one of the boss fight's (bossCtx.guide) */
  private bossGuideUp = false;
  private guideN = 0;
  /** the boss's state when its line was said */
  private bossGuideIn = '';
  /** real seconds of slow motion still to play (the last hit on a giant) */
  private slowMoLeft = 0;
  /** the slow motion's push-in (a giant's last hit and the old 1-8's last liana: 1.3); a piece's moment (PieceHost.slowMo: the tip
   *  falling behind him) keeps the view as it is, or the push-in would crop what it is slowed down to show */
  private slowMoZoom = 1.3;
  /** what the slow motion playing is for: 'freeze' (a cast animal beaten by his stillness inside its reach, stepCast: cut short when a
   *  sweeper's eye comes out), null for every other moment */
  private slowMoBy: 'freeze' | null = null;
  private bossSig = '';
  private clangCd = 0;
  /** seconds the player is stuck in web or goo (he runs slower) */
  private slowTimer = 0;
  private minionSeq = 0;
  /** 1 = normal; below 1 pulls the camera back so the boss and Pokey both stay in view */
  private bossZoom = 1;

  private camera: Camera;
  /** screen pixels per world unit */
  private zoom = 1;
  /** css size of the canvas, and the seconds since play began (drives the zoom-in) */
  private viewCssW = 0;
  private viewCssH = 0;
  private introT = 0;
  private particles: Particle[] = [];
  /** spent particles kept for reuse, so a busy fight does not churn the garbage collector */
  private particlePool: Particle[] = [];
  /** where the next particle goes once the cap is reached (the oldest is reused) */
  private particleWrap = 0
  private floatingTexts: FloatingText[] = [];
  /** [ENG-W5F] a flag's word that has still to be said */
  private flagWord: { x: number; y: number } | null = null;
  /** the stage's exit (its door), as the last update found it: its plate is drawn with the words in play (drawPopups) */
  private exitItemRef: Collectible | undefined;
  /** the exit's door and all the floor it stands on, found once (sanctuaryDoor.ts doorFloor) */
  private doorStand: { of?: Collectible; floor: ReturnType<typeof doorFloor> } = { floor: null };
  /** stage tips said that go once he is past their spot (StageHint.passX), with the words they were said in */
  /** a said move tip's moment: once he stands on the ground past `x`, or (a tower's rolled tip, R-165.664) past its section's height
   *  `band` the way the stage travels, the line goes, up or waiting */
  private passTips: Array<{ x: number; text: string; band?: readonly [number, number] }> = [];
  /** the lines said that a moment makes needless (waitLine.ts): gone, up or waiting, as it comes (ENG-W5T) */
  private waitSaid: Array<{ unless: string; text: string }> = [];

  private isRunning: boolean = false;
  /** the first time a snapper hides, Dot's line says what to do about it */
  private turtleTold = false;
  /** the first time a guard of the river king blocks (2-9) */
  private guardTold = false;
  /** 2-8: when each rising river began to rise (game time), and whether Dot has warned about it */
  private floodAt = new Map<import('./river.ts').RiverZone, number>();
  private floodTold = false;
  private isPaused: boolean = false;
  private animFrameId: number | null = null;
  private lastTime: number = 0;
  /** when the last frame that ran (updated and drew) began: every frame's true gap is measured from it */
  private lastRenderTime: number = 0;
  private readonly frameIntervalMs: number = 1000 / 30; // 33.33ms fixed 30 FPS
  /** real time (ms) not yet played, carried to the next frame: the game is stepped only in whole 1/30 s steps (loop) */
  private acc = 0;
  /**
   * the swinging vines' clock (physics.ts, the self-swing): every liana's angle is worked out from it, so it swings the same on every
   * screen and frame rate, and the same whether he is on it or not. It IS the game's clock (ENG-285, R-165.295): it was its own sum, so a
   * flag resume, which puts back only the game's time, set every liana's phase against the river's logs, stones and pads (all on the
   * game's clock) unlike a straight run's. `vineShift` is a test seam only (a harness that places a swing: realPlay.ts swing, the
   * `vineClock` setter); the game never sets it.
   */
  private vineShift = 0;
  private get vineClock(): number { return this.gameTime + this.vineShift; }
  private set vineClock(t: number) { this.vineShift = t - this.gameTime; }
  /** paused, the stage has been drawn once, still: the loop leaves the canvas alone until play resumes or it must be drawn again (A-06) */
  private stillDrawn = false;
  /**
   * Automatic quality: 0 = full, 1 = lighter resolution, 2 = lightest. Only ever steps down, and only when the
   * screen genuinely cannot keep up (the simulation itself never changes).
   */
  private quality = startQuality(typeof performance !== 'undefined' ? performance.now() : 0);
  private slowWatch = new SlowWatch();
  private gov = new FrameGovernor();

  private hitstopTimer: number = 0;
  /** the stage's one clock (clock.ts), stepped on the fixed step. `gameTime` is its time, read and written through it, so every timer
   *  reads the one clock and a harness that places game time (realPlay.ts `t`, tools/perf/frozen.mjs) places the clock */
  private clock: StageClock = stageClock([], false);
  /** breathAim.ts: how much longer than the soonest he took from a put-back to each breathing row's mark (s, by clock), and the rows
   *  aimed and not yet reached */
  private readonly breathLags = new Map<string, number>();
  private breathWatch: BreathWatch[] = [];
  /** his put-backs at each breathing row, by its clock (breathAim.ts BREATH_HELP) */
  private readonly breathFalls = new Map<string, number>();
  /** the stage's bar and its phrases (phrase.ts; ENG-34A, the ONE CLOCK): made at the start of a stage with a tempo, stepped right after
   *  the clock, told of every put-back. null on a stage with no tempo */
  private bar: BarRun | null = null;
  /** one step of the bar: where he is against each listening ledge; a ledge he has just come to stand on is where a lost heart or
   *  life puts him back from now, when it is further on than the place he holds (PieceHost.respawnAt's rule) */
  private barStep() {
    const b = this.bar;
    if (!b || !b.ledges.length) return;
    const p = this.player;
    const came = b.step({ x: p.x, y: p.y, grounded: p.grounded, holding: !!(p.climbing || p.isVineSwinging || p.hanging) }, this.gameTime);
    if (came) this.pieceHost.respawnAt((came.x0 + came.x1) / 2, came.floor);
  }
  private get gameTime(): number { return this.clock.time(); }
  /** the court's drum (2-9.md NEW 2, R-165.449): the stage's beat on this run's setting, made once per tempo */
  private drumBeat: { t: TempoSpec; b: DrumBeat } | null = null;
  /** every step on a stage with a tempo (after the clock's step, and through a lost life's down, where game time stands): the drum's
   *  hits are put on the audio clock where game time will reach them (audio/drum.ts DrumSchedule) */
  private drumStep() {
    const t = this.currentStage.tempo;
    // (a hum stage is drumless: its music is his notes and the band, humMusic.ts; the lead's ruling, 12-08)
    // (nor one that keeps its bar for its lianas alone: TempoSpec.silent)
    if (!t || t.silent || this.humMusic) return;
    if (this.drumBeat?.t !== t) this.drumBeat = { t, b: { beats: t.beats, beat: tempoBeat(t, this.easy) } };
    // (the twist, ENG-29-e G1: doubled while his middle is inside a span the brief's mark laid, tempo.ts drumDoubled, on both settings)
    sound.drumTick(this.drumBeat.b, this.gameTime, drumDoubled(t, heroMid(this.player)));
  }
  private set gameTime(t: number) { this.clock.seek(t); }
  private standingOnId: number = -1;
  /** the last platform he LANDED on this stage, and the game time (kept until the next landing: a jump buffered to fire as he lands
   *  leaves standingOnId -1 by the step's end, so a reader of "did he stand on it" reads this; the bots, ENG-39C) */
  private landedOn = { id: -1, t: -1 };
  private riverHinted = false;
  /** World 3: how drowsy the spore cloud makes him right now, 0 (awake) to 1 (in the thick of it); it follows the cloud and ends with it. And how strongly the screen shows it */
  private drowsy = 0;
  /** a jump that left the ground while Pokey was awake stays full strength to the landing, even if a spore cloud wakes under him mid-air */
  private flightClear = false;
  private drowsyShow = 0;
  private zzzTimer = 0;
  /** World 4: the push the wind adds to the hero this frame, px/s */
  private windV = 0;
  /** 4-10, the Sky Sovereign: her rock pillars (sovereignFight.ts), the shove of her screech (fading) and the push of her gust, px/s */
  private skyPillars: SkyPillar[] | null = null;
  private bossShove = 0;
  private bossGust = 0;
  private chimeT = 0;
  /** Worlds 5 and 6: what webs and the mudflat do to run speed and jump this frame (1 = nothing) */
  private dragSpeed = 1;
  private dragJump = 1;
  /** World 8: how dark it is on screen, 0..1 */
  private darkShow = 0;
  /** the dark veil as last drawn (lightField.ts; the light query, lightAt): its lights in screen px, the view's left and top they were
   *  made from, its strength (0: no veil), the game time, his own light and a sky's shade. Reused frame to frame */
  private readonly veil = { lights: [] as VeilLight[], cx0: 0, cy0: 0, strength: 0, t: 0, hero: { x: 0, y: 0, r: 0 } as VeilLight, shade: undefined as VeilShade | undefined, recut: [] as VeilLight[] };
  /** what fillVeil made for render to draw this frame: the lights (screen px) and the dark's look (null lights: no veil) */
  private readonly veilDraw = { lights: null as VeilLight[] | null, dark: undefined as Parameters<typeof drawDarkness>[7] | undefined };
  /** the pieces' own veil lights this frame (world px; Dot's lamp), reused */
  private readonly pieceVeil: VeilLight[] = [];
  /** where Dot rests while she carries the light, read by drawPopups (DOT_WORDS_CLEAR); reused */
  private readonly popDot: DotLight = offLight();
  /** the QA visibility check (tools/qa/meecaVisible.cjs): leave Meeca out of the next frames drawn */
  qaHideHero = false;
  /** World 3's glowworms (zones.ts): how long he has stood still in the dark, and when each sleeping light woke (game time, by id) */
  private glowStill = 0;
  private glowWake = new Map<number, number>();
  /** the stage's moonflower steps on this setting, with their open windows (moon.ts; 3-4): solid only while open (stepMoon) */
  private moonSteps: Flower<Platform>[] = [];
  /** when a sleeping glowworm woke, by id (zones.ts litRing reads it; made once, nothing per frame) */
  private readonly wokeAt = (id: number): number | undefined => this.glowWake.get(id);
  /** THE FERNS (fernPiece.ts, ENG-36F): each search fern's run and its thing (a right fern's hidden relic), each hollow's cover shown,
   *  the light they read (the merge box: ENG-36L's light field), the fern Dot's help perches on, and the ferns whose line was said */
  private fernRuns: FernRun[] = [];
  private fernThings: Array<Collectible | undefined> = [];
  /** the right ferns' relic ids in the order he found them (the plaque's slots fill in find order: ENG-36H) */
  private fernOrder: number[] = [];
  private covers: number[] = [];
  /** THE JOIN (ENG-36Z): the ferns read ENG-36L's light query, PieceHost.lightAt (0..1, the veil last drawn: a step reads last frame's,
   *  and the glint's 0.3 s fade hides a frame); lit at FERN.litAt (fernPiece.ts, where its value is argued) */
  private readonly fernLight: LightQuery = (x, y) => this.pieceHost.lightAt(x, y);
  private readonly fernView: FernView = { x: 0, feet: 0, grounded: false, ducking: false };
  private readonly fernHelp = { x: NaN, y: NaN };
  private readonly fernSaid = new Set<number>();
  /** the glowworm SKY (glowSky.ts, 3-1.md beat 9): each sky's stop clock and the moment it woke, by its dark; and the camera's pull for it */
  private skyWoke = new Map<import('./zones.ts').Zone, SkyState>();
  private skyZ = 1;
  /** sideways, the sky's look up at its roof (glowSky.ts skyLook): how far along (0..1) and at which sky */
  private skyLookPull = 0;
  private skyLookAt: import('./glowSky.ts').GlowSky | null = null;
  /** the woken sky's footing lights, reused every frame (glowSky.ts skyFootings) */
  private skyKeep: Array<{ x: number; y: number; r: number; a: number }> = [];
  /** World 3's thorn vines: a lash under way (by vine index: when it saw him, which way, whether it has landed), and the cycle it was in */
  private vineLash = new Map<number, { at: number; dir: number; landed: boolean; cycle: number }>();
  /** and the noise (its game time) each vine last struck at (3-5's pebble lure: once per noise) */
  private vineStruck = new Map<number, number>();
  /**
   * LV-14 (polish report 2026-10-29: hits nobody teaches): when the stir warning went up (game time; -1: not yet this stage), and whether
   * a vine has lashed him yet. A stage's first lash, if the warning has not been up 2.5 s, is a swat back that costs no heart
   */
  private vineWarnAt = -1;
  private vineLashed = false;
  /** the height the camera keeps level with, and its eased look-ahead (cameraFollow.ts) */
  private camAnchorY = NaN;
  /** he has ridden rising air with the leaf open since he was last down or holding on (1) or not (0): the camera keeps his own height */
  private airRide = 0;
  /** the eased subject the camera aims at: a re-picked anchor or a snapped body eases in, never in one frame (cameraFollow.ts repick) */
  private camRepick = newRepick();
  /** how far the view is up for a pouring butler or a lip chair over him (px, 0 or less; updateCamera, ENG-W5G, ENG-W5C) */
  private camRudeY = 0;
  /** the view was lifted for a bounce (updateCamera's `lift`): its way back down is held to CAM_RISE_STEP a frame too */
  private camLifted = false;
  /** a piece's focus this step (PieceHost.focus: a threat coming at him kept in view; cleared before the pieces step, so it holds only
   *  while a piece asks), and whether the view is still easing back from one (its way back is held to CAM_RISE_STEP a frame too) */
  private camFocus: Box | null = null;
  /** the stage's hurt floors (pit 'hurt'), for the swing's view over a hollow (hurtFocus), and the platform list they were read off */
  private hurtFloors: Platform[] = [];
  private hurtOf: Platform[] | null = null;
  private camFocused = false;
  /** a piece's frame is moving the view ACROSS on an upright screen (updateCamera): there and back it is held to CAM_RISE_STEP a
   *  frame over his own move; and where he was the frame before (his own move is not the view's) */
  private camFramedX = false;
  /** the view stands over the stage's top for a frame with a foot (Box.foot), or is easing back from it */
  private camOverTop = false;
  private camHeroXWas = NaN;
  private camLookX: number = CAM.lookAhead;
  /** the way the view looks (his facing, held through a swing), and the facing he caught the swinging vine with */
  private camFacing = 1;
  private camSwingFacing = 1;
  private camSwung = false;
  /** the eased shift that shows a landing across a gap (world px; cameraFollow.ts showBoth, LAND_EASE) */
  private camLandX = 0;
  private camLandY = 0;
  /** how much of the run lead the view is taking (cameraFollow.ts camRun) */
  private camRunK = 0;
  private camRunSlow = 0;
  /** World 4's rocks, fern, falls, chimes, knots and capuchins for this run (w4Play.ts) */
  private w4: W4Play | null = null;
  /** World 5's stillness and silk, chairs, cakes, teapots, threads, sheets, orchids and cocoons for this run (w5Play.ts) */
  private w5: W5Play | null = null;
  /**
   * World 5's step and lip help (a plain flick at a one-jump step lands on it, a jump into a face carries over its lip, the lip's hoist
   * puts a foot on the ledge) is on here too: every stage of every world (QA 2026-10-28, build 39fc3db: a plain walk stopped
   * dead at 1-7's and 1-9's waist-high steps and dips, and only an up-and-over flick got out; reference/STAGE-RULES.md: rules learned
   * in one world apply to every world). Not Meeca's stage (its own helper's), the boss arenas or Dot's flight.
   */
  /** the stage's cast on the creature kit and its drop traps, when its brief names a cast (castPlay.ts); null on every other stage */
  private cast: CastPlay | null = null;
  /** the stage's wants (the want kit, wantPlay.ts; ENG-39A), when its layout lays any; null on every other stage */
  private wants: WantPlay | null = null;
  private readonly castHero: CastHero = { x: 0, y: 0, vx: 0, vy: 0, facing: 1, grounded: false, holding: false };
  /** the cast's sweepers as drawn (sweepPose.ts): the eased pose and the painted body it is drawn with, by the animal's id (never the
   *  kit's own animal: its x and y are the kit's, which the blows and stomps read) */
  private readonly sweepDrawn = new Map<number, { pose: SweepPose; body: Enemy }>();
  /** the moss over him last step (castPlay.ts calmNow), for the calm sound the step it comes all the way in */
  private mossWas = 0;
  /** his swing's rope length on the last cast step (NaN off a swing): climbing a swinging liana is moving, the swing is not */
  private swingLenWas = NaN;
  /** the platform the cast last asked about (stepCast: is the ground he stands on quiet?), and its answer: looked up only when he stands
   *  on another one */
  private quietId = -1;
  private quietWas = false;
  /** the game time the sweepers were last drawn at (their easing's step) */
  private sweepT = 0;
  /** the carved picture he is in (pictures/pictureRun.ts), or none: while it is open the stage holds and it is all that steps */
  private picture: { run: PictureRun; thumb: FourWay; wall: () => { x: number; y: number; w: number; h: number }; /** the stage as it stood, kept to lie dimmed under it: drawn once, and again when the phone is turned */ back: { cv: HTMLCanvasElement; w: number; h: number } | null } | null = null;
  /** one step of the open picture: his thumb is its, one way at a time; done with, the stage goes on where it stood */
  private stepPicture(dt: number) {
    const { run, thumb } = this.picture!, inp = this.input;
    // (said every step: his thumbs are the picture's, and Up on the keys or a stick is only up, the vine rule)
    inp.takeThumbs(thumb);
    inp.onVine = inp.onNet = true;
    inp.update(dt);
    run.step(dt, inp.pictureWay(thumb), inp.pictureTap(thumb));
    this.markPicture(run.phase !== 'out' && run.phase !== 'over');
    if (run.phase !== 'over') return;
    this.closePicture();
    inp.onVine = inp.onNet = false;
    inp.takeThumbs(null);
  }
  /** nothing lies over an open picture: the hearts, the goal and the lives fade (hud.css :root[data-picture-open]); the menu stays. A card waits (guideView storyPanel) */
  private markPicture(open: boolean) {
    if (typeof document === 'undefined' || !document.documentElement?.dataset) return;
    if (open) document.documentElement.dataset.pictureOpen = '1'; else delete document.documentElement.dataset.pictureOpen;
  }
  private closePicture() {
    this.markPicture(false);
    // (its memory given back at once: a phone's browser counts it)
    // (or lent to the hall that falls out of it, which gives it back: PictureLook.free)
    const b = this.picture?.back;
    if (b && !this.picture!.run.lent) b.cv.width = b.cv.height = 0;
    this.picture = null;
  }
  /** is the stage under the open picture kept, at this screen's size */
  private get pictureBack(): boolean { const b = this.picture?.back; return !!b && b.w === this.viewCssW && b.h === this.viewCssH; }
  private keepBack(ctx: CanvasRenderingContext2D) {
    const p = this.picture!, w = this.viewCssW, h = this.viewCssH, cv = p.back?.cv ?? document.createElement('canvas');
    // (as sharp as the screen, to two px a css px: at half a px the painted stage lay there in dots, the lead, 12-24; on a weak phone small and soft, as before)
    const k = isLean() ? 0.5 : Math.max(0.5, Math.min(2, (ctx.canvas?.width ?? 0) / w)); cv.width = Math.max(1, Math.round(w * k)); cv.height = Math.max(1, Math.round(h * k));
    if (ctx.canvas) cv.getContext('2d')?.drawImage(ctx.canvas, 0, 0, cv.width, cv.height);
    p.back = { cv, w, h };
  }
  private drawPicture(ctx: CanvasRenderingContext2D) {
    const { run, wall } = this.picture!, z = this.zoom, w = wall();
    ctx.save();
    ctx.scale(1 / z, 1 / z);
    run.draw(ctx, this.viewCssW, this.viewCssH, { x: (w.x - this.camera.x) * z, y: (w.y - this.camera.y) * z, w: w.w * z, h: w.h * z }, !this.currentStage.gray, this.pictureBack ? { cv: this.picture!.back!.cv, feet: (this.player.y - this.camera.y) * z, x: (this.player.x - this.camera.x) * z, z } : null);
    ctx.restore();
  }
  /** the stage's runtime pieces on the one hook (pieces/index.ts): every registered kind its data lays, started at the stage's start */
  private pieces: StagePiece[] = [];
  /** the race (its pacer piece) whose end line has been said: once a race. A respawn keeps the piece and its verdict, so a finish crossed
   *  again after a fall says nothing; a stage start lays a new race (startPieces), whose own finish is said once */
  private raceEndOf: StagePiece | null = null;
  /** what a piece may read of the engine (stagePiece.types.ts PieceHost): made once, it reads the engine live */
  private readonly pieceHost: PieceHost = ((e: GameEngine): PieceHost => ({
    get t() { return e.gameTime + (e.travelLook?.runs ? e.travelLook.t : 0); }, // ([ENG-W6TIDE] a wheel's look: its water goes on running, all else is held)
    get easy() { return e.easy; },
    get player() { return e.player; },
    get standingOnId() { return e.standingOnId; },
    get platforms() { return e.platforms; },
    get clock() { return e.clock; },
    get bar() { return e.bar; },
    get vineClock() { return e.vineClock; },
    slowMo: (seconds) => {
      e.slowMoLeft = Math.max(e.slowMoLeft, seconds);
      e.slowMoZoom = 1;
      e.slowMoBy = null;
    },
    letGo: () => e.letGoOfLiana(),
    focus: (b) => {
      e.camFocus = { x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1 };
    },
    frame: (b) => {
      e.camFrame = { x0: b.x0, x1: b.x1, y0: b.y0, y1: b.y1, ...(b.foot ? { foot: b.foot } : {}), ...(b.wide ? { wide: b.wide } : {}), ...(b.still ? { still: b.still } : {}), ...(b.rate ? { rate: b.rate } : {}), ...(b.close ? { close: b.close } : {}), ...(b.far ? { far: true as const } : {}), ...(b.band ? { band: b.band } : {}), ...(b.step ? { step: b.step } : {}), ...(b.low ? { low: true as const } : {}), ...(b.near ? { near: b.near } : {}), ...(b.holds ? { holds: b.holds } : {}) }; // (ENG-W6HERD: `foot`, `rate`)
    },
    clear: () => {
      e.camClear = true;
    },
    // (the guide reads it as any reveal, guideView `reveal`: held a moment past the step that asked, so a frame between two steps
    //  does not let an aside up)
    show: () => {
      e.revealUntil = Math.max(e.revealUntil, e.gameTime + SHOW_HOLD_S);
    },
    setBack: (x, y, as, paid) => { if (paid) e.heartsThen = -1; e.lanternSetBack(x, y, as); },
    fell: () => e.fellFree(),
    respawnAt: (x, y) => {
      if (flagFurther(e.currentStage, e.mode, { x, y }, e.checkpoint)) e.checkpoint = { x, y };
    },
    // (the Android app keeps it, as it keeps a flag: flagResume.ts)
    keep: (x, y, held) => { if (nativeApp()) saveFlag(e.currentStage.config.id, x, y, { ...e.heldRun(), piece: [...held] }); },
    take: (id) => {
      const c = e.collectibles.find((q) => q.type === 'find' && q.findId === id && !q.collected); if (!c) return;
      c.collected = true; e.runScore += 300; e.spawnSparkBurst(c.x, c.y, '#fde68a'); e.callbacks.onFind?.(id); e.findsAtDoor.push(id);
    },
    // (a piece's line, a must on every help setting: engine.ts GuideOpts `warn`)
    say: (text) => e.guide(text, TIP_SAY_S, WARN_LINE),
    heart: (x, y) => { const p = e.player; if (p.hp >= p.maxHp) return; p.hp++; sound.playHeartPickup(); e.spawnSparkBurst(x, y, '#f43f5e'); }, // [ENG-W9FIRE]
    petal: (x, y, row) => e.pickedSmall('flower', x, y, row),
    picks: (c) => { if (c.collected) return; c.collected = true; delete c.held; e.player.fruitsCollected++; e.runScore += 100; recorder.event('pickup', `${c.type} ${Math.round(c.x)}`); },
    // [ENG-W5F: the golden orchid posts' three words, pieces/darePiece.ts]
    tip: (key, text, seconds) => {
      const id = e.currentStage.config.id;
      if (e.arriving || tipHeard(id, key)) return;
      markTipHeard(id, key);
      e.guide(text, seconds);
    },
    passTip: (text) => e.callbacks.onGuide?.(text, 0, true),
    hush: () => e.clearGuide(), // (ENG-W6STROKE)
    moment: (name, on = true) => {
      const i = e.moments.indexOf(name);
      if (on && i < 0) e.moments.push(name);
      else if (!on && i >= 0) e.moments.splice(i, 1);
    },
    savePlace: (x, y, how) => e.savePlace(x, y, how),
    // [/ENG-W5F]
    // (Dot's help when he is lost, lostWatch.ts: struggle help in its own key; at rung 2 she flies toward the place)
    fist: () => e.input.triggerTouchPunch?.(), // (ENG-W6MUD)
    help: (text, o) => e.guide(text, TIP_SAY_S, { lost: { key: o.key, ...(o.at ? { at: { ...o.at } } : {}), ...(o.now ? { now: true as const } : {}) }, ...(o.about ? { about: [o.about] } : {}) }),
    get card() { return cardNow(); }, // (ENG-W5T)
    helped: (about) => e.callbacks.onGuide?.('', 0, undefined, { closes: about }),
    shake: (n) => {
      e.camera.trauma = Math.min(1, e.camera.trauma + n);
    },
    handOut: (squares, look, which) => { for (const q of e.pieces) q.takeSquares?.(squares, look, which); },
    openPicture: (run, wall) => {
      e.picture = { run, wall, thumb: new FourWay(), back: null };
      e.markPicture(true);
      e.player.vx = 0;
    },
    lightAt: (x, y) => e.lightAt(x, y),
    waterHushed: (x) => !!e.openW?.hushed(x), // (ENG-W6A)
    waterShiver: (x, k) => e.openW?.shiver(x, k),
    did: (what) => e.waterDid(what), // (ENG-W6BASKET)
    says: (text, who, help, waitMs) => e.saysAs(text, who, help, waitMs), // (ENG-W6BASKET)
    dangers: (out) => { e.w5?.guideDangers(out, e.player); piecesGuideDangers(e.pieces, out); }, // (ENG-W6MUD)
    // [ENG-W6TIDE]
    had: (name) => e.moments.includes(name),
    dreamer: () => (e.pieces.find((q) => q.kind === 'dream') as DreamPiece | undefined) ?? null, // (DIRECT-65)
    openWater: () => e.openW,
    heat: () => e.heatP, // (ENG-W9HEAT)
    headGiver: () => (e.pieces.find((q) => 'takeHead' in q) as unknown as import('./twoBodies.ts').HeadGiver | undefined) ?? null,
    flag: () => e.checkpoint ?? { x: e.currentStage.spawnX, y: e.currentStage.spawnY },
    flagAt: (x, y) => { e.checkpoint = { x, y }; },
    forgetGround: () => e.ledges?.forget(),
    glass: () => e.glass(),
    get steer(): -1 | 0 | 1 { return e.inputGrace > 0 ? 0 : e.input.state.left ? -1 : e.input.state.right ? 1 : 0; },
    get thumb(): boolean { const s = e.input.state; return (e.input.touchesDown ?? 0) > 0 || s.left || s.right || s.up || s.down || s.jumpHeld || !!s.hold; }, // (ENG-W6BASKET)
    get flick(): -1 | 0 | 1 { return e.flicked; },
    get tug(): boolean { return e.tugged || (e.inputGrace <= 0 && e.input.state.down); }, // (ENG-W89)
    get pull(): boolean { return e.pulled || (e.inputGrace <= 0 && e.input.state.down); },
    get flicked() { return e.gameTime - e.flickedAt; }, // [ENG-W5F]
    get held() { return e.pieceThumb; }, // (ENG-W5E)
    travel: (row) => e.startTravel(row),
    sinceSaid: (text) => { const at = e.proto?.hints.find((h) => h.text === text)?.saidAt; return at === undefined ? Infinity : e.gameTime - at; }, // (ENG-W7DIG)
    // [/ENG-W6TIDE]
    driveLight: (id, to) => e.openW?.drive(id, to), // (ENG-W6LEAF)
    thumbs: (r) => e.input.takeThumbs(r), // (ENG-W6LEAF)
    waterLit: (x) => !!e.openW?.litAt(x), // (ENG-W6LEAF)
    colourAt: (x, y) => e.stroke?.colourAt(x, y) ?? 1, // (ENG-W6STROKE)
    // [ENG-W6HERD]
    neighbourAt: (id) => (e.pieces.find((q) => q.kind === 'neighbours') as NeighboursPiece | undefined)?.where(id) ?? null,
    herdGap: (k) => (e.pieces.find((q) => q.kind === 'neighbours') as NeighboursPiece | undefined)?.gapAt(k) ?? null,
    get swings() { return e.swingId; },
    get upPush() { return e.input.state.up; }, // (ENG-W6MUD)
    get upHeld() { return e.input.state.jumpHeld; }, // (ENG-W5D; `flick` on this branch: 0.10.29 has a flick of its own, with its way)
    get turning() { const q = e.input; return !!e.player.clawSafe || (!!q.branchSide && (!!q.branchTurns?.() || (q.state.punchPressed && !q.state.punchHold))); }, // [ENG-W9FIRE]
    get pressing() { return !!e.input.branchSide && !!e.input.branchPress?.(); }, // [ENG-W9FIRE]
    get pulled() { return e.pullDuck.t >= 0; }, // [ENG-W9FIRE]
    get ordered() { return e.inputGrace > 0 ? null : e.input.state.jumpPressed ? 'hop' as const : null; }, // [ENG-W9FIRE]
    get pulling() { return e.input.pulls && !!e.input.pullBegins?.(); }, // [ENG-W9FIRE]
    setDown: (x, y, facing) => {
      Object.assign(e.player, { x, y, facing, vx: 0, vy: 0, grounded: true });
      e.setDownThumb('way');
      const fr = framing(e.viewCssW, e.viewCssH, e.camera.viewportWidth);
      e.camera.x = e.camera.targetX = Math.max(0, x - e.camera.viewportWidth * FRAME.across);
      e.camera.y = e.camera.targetY = Math.max(0, y - e.camera.viewportHeight * travelFeet(fr.feetAt, towerLead(e.currentStage, e.mode)));
      e.camCut = true;
      e.camAnchorY = NaN;
      e.airRide = 0;
    },
    shownBefore: (what) => { const was = e.shown.has(what); e.shown.add(what); return was; },
    wins: (points = 0) => { if (!this.fightWon) this.runScore += points; this.fightWon = true; }, // (DIRECT-65: a boss's level won by a piece)
    oldPush: () => e.oldThumb.holds(), // (ENG-W6LEAF)
    hands: (mine) => { // (ENG-W6LEAF)
      const s = e.input.state, down = s.down, flick = s.jumpPressed, took = e.input.glass?.takePull() ?? false, sank = !!took || (down && !e.handsDown), pulled = sank || flick;
      e.handsDown = down;
      if (mine) s.down = s.jumpPressed = false;
      return { held: s.jumpHeld || (e.input.glass?.on ?? 0) > 0, pull: pulled, hop: flick && !sank && !e.input.glass?.sank, sank, slow: took === 'slow' && !flick };
    },
    toss: (up, vx) => {
      e.player.vy = -up;
      if (vx !== undefined) e.player.vx = vx;
      e.player.grounded = false;
      e.launched = true;
    },
    // [/ENG-W6HERD]
    inked: (ctx, pic, x, y, w, h) => e.stroke?.inked(ctx, pic, x, y, w, h) ?? false,
    kitLights: () => e.kit?.lights() ?? [],
    wantOut: (id) => !!e.wants?.output(id),
    addRope: (r) => {
      // (onto the engine's own list: a stage laid with no ropes has a list of the engine's own, never the stage's)
      const rope = { ...r, id: e.ropes.reduce((m, q) => Math.max(m, q.id), 0) + 1 } as Rope;
      e.ropes.push(rope);
      return rope;
    },
    view: {
      get x() { return e.camera.x; },
      get y() { return e.camera.y; },
      get w() { return e.camera.viewportWidth; },
      get h() { return e.camera.viewportHeight; },
      get zoom() { return e.zoom; },
    },
  }))(this);
  /** the moments of play this stage run has had, each named once, in order (a story line can wait on one: wayside.ts StageWay.on).
   *  'cast:<way>': the first animal of the stage's cast that way sent off (a punch, a kick, a stomp, a trap). Emptied at the stage's start */
  readonly moments: string[] = [];
  /** where each came (world px): the thing's own place where its piece says it, else where he was */
  private readonly momentAt = new Map<string, { x: number; y: number; t: number }>();
  /** an animal a set drop trap of the stage's cast would chase off: the trap's own teach line is its lesson (lessons.ts ownTeach) */
  private readonly underTrap = (e: { x: number; y: number }): boolean => !!this.cast?.traps.some((tr) => tr.phase === 'set' && scares(tr.post, e.x, e.y));
  private stepHelp = false;
  /** the stage's puzzle rooms (puzzleKit.ts, run by puzzlePlay.ts): things to carry and throw, plates, gates, levers, lifts, beetles */
  private kit: KitPlay | null = null;
  /** a feel-test room's speed sign and climb stopwatch (feelPair.ts; the QA build's vine pair test, feelPairStage.ts) */
  private feel: FeelRoom | null = null;
  /** a vine field's hands (vineField.ts, Matt's rule): which field vines he holds while climbing one, else null */
  private hands: Hands | null = null;
  /** the side a push has just stepped his hands toward (held on, it neither steps again nor hops him off), 0 once let up */
  private sideLatch = 0;
  /** ...and how long it has been held since the last step (s) */
  private sideHold = 0;
  /** the stage's fruit clusters snagged on field vines (vineField.ts), and how many he has pushed free */
  private clusters: VineCluster[] = [];
  clustersFreed = 0;
  /** a vine field's falling pods, its torn clusters' fall and its gates (fieldPlay.ts), or null when the stage has none */
  private field: FieldPlay | null = null;
  /** THE MOSS SLIDE (mossSlide.ts): the stage's moss runs, laid out once; the run he is sliding on now (null off the moss) */
  private mossPaths: MossPath[] = [];
  private mossRide: MossRide | null = null;
  /** thrown or jumped off the moss and not down yet: his carry is not bled off by a held steer (the slide's speed is his) */
  private mossCarry = false;
  /** … and the slide's own upward speed at the throw (<= 0): a tap's short hop is cut to this plus the hop, never under the throw */
  private mossThrowVy = 0;
  /** off the moss this frame (thrown, or handed to a ground end's floor): not caught back on it before he has moved (mossFrame, the floors) */
  private mossThrown = false;
  /** a piece's played ending carries him (carryPieces): no life lost, no fall's set-back */
  private heroCarried = false;
  /** stopped in a valley of the moss this long (s): at MOSS.stuck he is set back to the last flag (mossSetBack); Dot's line said yet */
  private mossStuck = 0;
  private mossSetBackSaid = false;
  /** THE ROCK UNDER A RUN (mossBody.ts): each run's side faces; the floors that meet a lip's undercut, carried to its face; and how far
   *  he may still be into a face he came down past the corner of (it only shrinks: he slides down off the corner, never snapped) */
  private mossFaceList: MossFace[] = [];
  private mossFillList: MossFill[] = [];
  private mossGrace: { face: number; ov: number } | null = null;
  /** put back on a run at a flag and held there while the iris opens (mossPutBack, mossFrame) */
  private mossHeld = false;
  /** seconds a pod's knock keeps every climb out of his hands (he falls to the catch bough; landing ends it) */
  private knocked = 0;
  /** what the vine field asks of the engine (fieldPlay.ts FieldHost): made once, it reads the engine live */
  private readonly fieldHost: FieldHost = ((e: GameEngine): FieldHost => ({
    get t() { return e.gameTime; },
    get player() { return e.player; },
    get hands() { return e.hands; },
    beat: (clock, shift) => e.clock.read(clock, shift),
    knock: (cost, fromX) => e.podKnock(cost, fromX),
    sfx: (kind) => e.fieldSfx(kind),
    loadLands: (x, y) => e.cast?.loadLands(x, y, e.gameTime, e.player.x),
    spark: (x, y, color) => e.spawnSparkBurst(x, y, color),
  }))(this);
  private kitHostObj: KitHost | null = null;
  /** 1 = normal; below 1 pulls the camera back in a puzzle room so Pokey, the puzzle part and what it works all fit (puzzleCamera.ts:
   * never below 0.75 sideways, further upright, roomFloor) */
  private roomZoom = 1;
  /** 6-8's crown: the view pulls back as he stands on it (1: no pull; proto.reveal), and its chime has sounded */
  private revealZoom = 1;
  private revealHeard = false;
  /** the zoom a room pulls back from (css px per world px: the usual framing, applyZoom) */
  private roomUsual = 1;
  /** how far the room's framing is blended in (0 outside, 1 inside a room), and where it last aimed (the view's middle) */
  private roomK = 0;
  private roomAim: { x: number; y: number; pan: boolean } | null = null;
  /** World 5: the vines the lessons may teach (not its silk lines, which its own tip teaches) */
  private lessonVines: Vine[] | null = null;
  /** the parts of World 5's stage Dot's bubble keeps off (Meeca's carvings), in world units, then on the page (guideKeepOut.ts) */
  private keepWorld: KeepOutBox[] = [];
  private keepPage: KeepOutBox[] = [];
  /** where the canvas sits on the page (css px), for marking stage boxes there */
  private viewCssX = 0;
  private viewCssY = 0;
  /** Dot's netting flight (dotFlightRun.ts): while it is set, she is the player and it runs the stage */
  private dotRun: DotRun | null = null;
  /** 7-4's slide (w7SlideRun.ts): side-on until the crumble, then it runs the stage until he comes out in the chamber */
  private slideRun: SlideRun | null = null;
  /** 4-9's turning spire (spire/spire.ts): the stage plays flat and is drawn round, the camera's middle on him (renderSpire) */
  private spire: SpireSpec | null = null;
  /** a spire door's transit under way (spire/spireDoor.ts) */
  private doorRun: DoorRun | null = null;
  /** on a spire, the floor (y) of the last ring he stood on: a landing on a lower ring makes that ring's crumbling ledges whole (spire/ringFall.ts) */
  private ringStoodY: number | null = null;
  /** the spire's projecting context, reused every frame (spire/spireCtx.ts) */
  private readonly spireCtx = new SpireCtx();
  /** Meeca's thought cloud: her box and the way ahead of her it keeps off (the law, D10), reused every frame; and where it was drawn last (for the tests) */
  private mcLaw = { body: { x0: 0, y0: 0, x1: 0, y1: 0 }, ahead: { x0: 0, y0: 0, x1: 0, y1: 0 }, facing: 1 as 1 | -1 };
  /** (ENG-W6LEAF, stick.ts) he has a thing in his hands; and was down held as they were last read */
  private handsFull = false;
  handsDown = false;
  private mcProbe: AheadProbe = { px: 0, py: 0, pw: 0, ph: 0, zoom: 1, camX: 0, camY: 0, cssW: 0, cssH: 0, facing: 1, climbing: false, grounded: true, vy: 0, gliding: false };
  mcThoughtBox: { x: number; y: number; w: number; h: number } | null = null;
  /** Meeca's stage (5-M, meecaPlay.ts): she is the player, on his physics, with no fighting and no Dot */
  private mc: MeecaPlay | null = null;
  private mcCinematic: boolean | null = null;
  private zoneHinted: Record<string, boolean> = {};
  /** ENG-CARDLIFE job 4 (the lead 12-19 6:54 PM): ONE card per gust. The gust lanes (zone indexes) whose kit tip about them (TipOpts.lane,
   *  the chimes') has been sent this run: that lane's first zone line is not said after it (4-9's fourth ring on the page: "Chimes! Wind's
   *  coming." then "Gusts blow on a beat..."). The other order keeps both, as pinned: the gust line first, then the chime tip names the chimes
   *  (gustRow.test 4-5, chimeOnce.test 2 and 5); 4-4's storm already says one there (its zone line teaches the chimes, FIRST_OF) */
  private gustCarded = new Set<number>();
  /** true while rising from a mushroom/vine launch (those must not be cut short like a jump) */
  private launched = false;
  /** swimming (swim.ts): his dive and the first-swim moment; whether he has swum yet this stage; when Dot says how to get out */
  private swimSt: SwimState = { diveT: 0, firstLeft: 0 };
  private swamYet = false;
  /** the first swim's lines still to say, and when (game time) */
  private swimLines: Array<{ at: number; text: string; s: number }> = [];
  /** the camera's ease in on him in calm water (SWIM_CAM), times the usual zoom */
  private swimZoom = 1;
  /** how far a wide stage's view has come in to the usual one (StagePiece.comesIn; ENG-SWIM) */
  private cameIn = 0;
  private runScore: number = 0;
  // what happened this stage, for badges
  private statLivesLost = 0;
  private statHeartsLost = 0;
  /** THE GENERAL'S COUNT (ENG-W6BASKET, storyNotice.ts): a fall is a heart lost, or, where no heart went with it, the life or the put-back. Each is one, on
   *  either setting; `heartsThen`: the hearts lost as this step began */
  private statNoHeart = 0;
  private heartsThen = 0;
  private fellFree() { if (this.statHeartsLost === this.heartsThen) this.statNoHeart++; }
  /** (a room that sends him to its door, and a horn lookout's send-back, keep their own count) */
  private freeFalls(): number { return this.statNoHeart + (this.w5?.rooms?.misses ?? 0) + (this.w4?.sendBacks ?? 0); }
  private statStomps = 0;
  private statMaxStompChain = 0;
  private statMaxCombo = 0;
  private statGlideSec = 0;
  private statShimmySec = 0;
  /** vines grabbed to swing on, and punches and kicks that landed on an animal or a guardian */
  private statSwings = 0;
  private statPunches = 0;
  private statKicks = 0;
  private statKills: Record<string, number> = {};
  private statSeen = new Set<string>();
  private seenCheck = 0;
  // the reward Pokey wears
  private trailOn = false;
  private trailT = 0;
  private barrierMsgCooldown = 0;
  /** the great bud's lock line has been said (from its box or at the door): its box does not say it again (ENG-MUST) */
  private exitSpotSaid = false;
  /** the locked exit's lines said and not yet taken down (text -> it is a great bud's): engine.ts sayLock */
  private lockSaid = new Map<string, boolean>();
  /** the goal hints already shown this stage (start, and late if well short) */
  private goalSaid = { start: false, late: false };
  /** the watching eagle (1-7: watcher.ts): its rhythm, the eagle drawn for it, where it was when it saw him, and rustling bushes */
  private watch: WatchState = newWatch();
  /** the little ones that follow him home and the herons that watch them (2-3: proto.follow, followPlay.ts); null on every other stage */
  follow: FollowPlay | null = null;
  /** the little ones he leads home at their own pace (3-9's salamander: proto.leads, lead.ts); empty on every other stage */
  leads: Array<{ row: LeadRow; l: Led }> = [];
  /** a laid flood's clock (flood.ts, gen2/floodLay.ts; 2-8): started by its start cage, never reset by a respawn (nothing drains) */
  floodClock: FloodClock | null = null;
  private watchEagle: Enemy | null = null;
  private watchFrom = { x: 0, y: 0 };
  private bushRustle = new Map<number, number>();
  /** THE HUNTED GROUND (hush.ts, ENG-35G): the hush past the border (0 warm .. 1 hushed), his steps on dry leaves, the noise rings on the
   *  screen (a pool: {x, y, r, t}), the tangle under way (its start in game time, and the heart it costs), Dot's lantern places (a pool) */
  private hushK = 0;
  private leafSt = newLeaves();
  /** the puzzle kit's landing noises already handed to the cast (each heard once: stepCast) */
  private readonly castHeardKit = new WeakSet<object>();
  private rings: Array<{ x: number; y: number; r: number; t: number }> = [];
  private tangle: { t: number; heart: boolean } | null = null;
  private lanternLit: LitThing[] = [];
  /** 1-9's ring: 'idle' until he comes in, then each wave drops (snakes falling from the canopy, not yet in play), then 'open' */
  private ring = { state: 'idle' as 'idle' | 'fight' | 'open', wave: 0, ids: [] as number[] };
  /** animals coming into a ring: snakes dropping from the canopy, or (3-9) prowlers leaping in from the dark at `from` */
  private ringDrops: Array<{ e: Enemy; t: number; delay: number; from?: { x: number; y: number } }> = [];
  /** a snake that has just dropped into the ring is shaken for a moment and cannot bite yet (game time it can from, by id) */
  private harmlessUntil = new Map<number, number>();
  /** 6-8's rising tide (risingTide.ts): its state, its setting, and the flag Dot warned under (Infinity: not yet; once a stage) */
  private tide: TideState | null = null;
  private tideSet: TideSetting = TIDE.normal;
  private tideWarned = Infinity;
  private tideChurn = 0;
  /** where the eagle's shadow falls this frame (drawn after the bushes and the front grass), or null */
  private watchShadowAt: { x: number; a: number } | null = null;
  /** World 3: the watcher is a pair of eyes in the dark, not an eagle (where they are this frame, world px; drawn over the darkness) */
  private watchEyes: { x: number; y: number; s: number; a: number; narrow: number } | null = null;
  private comboCount: number = 0;
  private comboResetTimer: number = 0;
  /** the first-stage lesson for a new touch player (see touchCoach.ts), when there is one */
  private coach: TouchCoach | null = null;
  private coachWasGrounded = true;
  /** first-time lessons: a breather after each */
  private lessonQuietUntil = 0;
  /** when the last lesson (or find) was shown or closed: the swing's lesson needs only a second's breather after it */
  private lessonAt = -1e9;
  private lessonFrame = 0;
  /** the last lesson said (a harmless one, such as the petals', does not hold back the lesson for a danger ahead: HARMLESS_LESSONS) */
  private lessonLast: LessonId | null = null;
  private lessonSeen: Set<LessonId> | null = null;
  /** a lesson that came due while stopping was not safe (mid-air, mid-swing, a foe at hand): it opens once he is safe (cardSafe) */
  private lessonWaiting: { id: LessonId; at: number; x?: number } | null = null;
  /** the ropes he has hung on this run, and the ropes left to teach the rope lesson at (lessons.ts ropesToTeach; rebuilt when one is added) */
  private readonly ropesHung = new Set<number>();
  private ropesTaught: Rope[] | null = null;
  private ropesTaughtOf = -1;
  /**
   * A lesson the guide dropped before it was ever shown (DotGuide: its queue's takeDropped) was not taught: it is not seen this run any
   * more, so the next thing of its kind teaches it. Never one still waiting here to be sent. ENG-CAM39 job 8 ('taught' means SHOWN):
   * 3-9's rope lesson, sent at the bat's hook and dropped 500 px on, was never taught at the real rope
   */
  /**
   * Is the want with this id in the camera's view now (its drawn box, wantArt.ts wantBox, touching the view)? An id no want has, or a
   * want with nothing drawn at its post, is never 'out': nothing to end. Dot's guide ends a line about a want once it is out (job 10)
   */
  wantInView(id: string): boolean {
    const run = this.wants?.runs.find((q) => q.row.id === id);
    const b = run ? wantBox(run) : null;
    if (!b) return true;
    const c = this.camera;
    return b.x1 >= c.x && b.x0 <= c.x + c.viewportWidth && b.y1 >= c.y && b.y0 <= c.y + c.viewportHeight;
  }

  /** (the guide, GuideLine.place) a tip dropped before it was shown, its thing gone by: the next one teaches it */
  tipUntaught(key: string): void {
    unsend(this.currentStage.config.id, key);
  }
  lessonUntaught(id: LessonId): void {
    if (this.lessonWaiting?.id === id) return;
    this.lessonSeen?.delete(id);
  }
  /** finds picked up while stopping was not safe: the reader opens once he is (the same rule as the lesson cards) */
  private findsWaiting: string[] = [];
  /** and those that wait for the door, however long he stands still before it (PieceHost.take) */
  private findsAtDoor: string[] = [];
  /** THE IN-STAGE STORY PANEL (stagePanel.ts): the panels played this visit (a respawn never plays one again), and the one holding play */
  private panelSeen = new Set<string>();
  private panelHold: (PanelHold & { lines: readonly StoryPanel[]; side: PanelSide }) | null = null;
  private coyoteTimer: number = 0;
  /** px/s: the sideways speed of what carried him this step (a drifting log, a swaying or riding platform; 0 on still ground), which a jump
   *  off it keeps by RIDE.keep (the one carry rule for every carrier and any rider, the lead's ruling 11:36 AM ET 11-15) */
  private carryVx = 0;
  /** the floor he last stood on (platform id, -1 none) and its carryVx then: once he has left it, its lip hoist never takes him back while
   *  he goes on away from it (the solid ground blocks' lipL / lipR; ENG-LIP) */
  private leftFloorId = -1;
  /** falling fast he has come past this rock's top a few px over its end (-1 its left, 1 its right), neither on it nor outside it: pressing in, its side holds him (rockEdge.test.ts) */
  private slipId = -1;
  private slipSide = 0;
  private leftFloorVx = 0;
  /** each drifting log's clock reading last step (by platform id), for its knock as it slides out from under its bank (river.ts logKnocks) */
  private logClocks = new Map<number, number>();
  /** the stage's pickups that ride a carrier (Collectible.rides), found once per pickup and platform list (ridePickups.ts) */
  private riders?: Riders;
  /** the jump forgiveness for the difficulty (physics.ts FORGIVE): coyote time, jump buffer, ledge landing */
  private forgive: (typeof FORGIVE)['normal' | 'easy'] = FORGIVE.normal;
  private jumpBufferTimer: number = 0;
  /** what carries him through the air on a touch screen (see jumpHelp.ts): the way he was going when he left the ground, until he lands or pushes back */
  private airDrive = newAirDrive();
  private maxLives: number = startingLives();
  private lives: number = this.maxLives;
  /** what the last life was lost to, for Dot's death help (DOT-10) */
  private lostTo: '' | 'water' | 'pit' | 'hurt' = '';
  /** the run ended because the lives ran out (not a win): the one case a Continue can pick up from the checkpoint */
  private outOfLives = false;
  /** the assist speed for this stage (1 = normal), read once so a menu change mid-stage waits for the next entry */
  private readonly speedScale: number = gameSpeed();
  /** Easy's help still fading out after a switch to Normal (difficulty.ts easeInShare, LV-7), read once as the stage starts */
  private easeIn = -1;
  /** the stage is played on Easy: read once as it is built, so the pause menu's switch waits for the next stage ("It starts from the
   * next stage", menuParts.tsx) and the report, the boss's tells, the assist and the drifting logs (LV-5) all follow the build */
  private readonly easy: boolean = isEasy();
  /** how much longer a guardian's openings last on this run's mode: the fight and the weak point's closing flicker read this one */
  private get openMul(): number {
    return this.easy && this.bossDef?.openCue ? EASY_OPEN_MUL : 1;
  }
  /** Dot's help was set to Quiet when the stage was built and at every return from the menu (Quiet Wings counts only such a run) */
  private quietRun: boolean = dotHelp() === 'quiet';
  /**
   * Easy's soft falls on land (LV-4, polish report 2026-10-29: only the new generator's stages had them, so a child on Easy found Worlds
   * 1-5 harsher than World 6): on a hand-built or old-generator stage a fall off land (not into water) sets him back on the last still
   * ground he stood on, his hearts and lives kept. Water still costs a life on Easy, with its warning (waterTeach.ts), as on gen2.
   * `softAt`: that ground (null until he has stood somewhere); `softOn`: whether this stage has them.
   */
  private softOn = false;
  /** Easy's soft fall: where he is set back (feet), and the ledge's extent there (x0..x1), so he is set back clear of the edge he left by */
  private softAt: { x: number; y: number; x0?: number; x1?: number } | null = null;
  /** ENG-W5T: on a stage whose drops have a price (fallPrice.ts), the ground he may be put back on */
  private ledges: LedgeMemory | null = null;
  private checkpoint = { x: 0, y: 0 };
  /** the dark circle opening on him at the flag after a respawn (s left): it replaced a white flash (AN-1) */
  private irisOpen = 0;
  /** a life just lost: the world holds while he goes down and the dark closes in, then he comes back at the flag (AN-1; null otherwise) */
  private down: { t: number; reason: 'water' | 'pit' | 'hurt'; last: boolean } | null = null;
  /** where he stood when the exit cheer began (heroClips.ts) */
  private cheerX = 0;
  /** Seconds at the start of a stage / after a respawn where run input is ignored, so Pokey is dropped in standing still. */
  private inputGrace = 0.5;
  /** he flicked this frame, this way (PieceHost.flick): told when the press begins, before anything uses it up */
  private flicked: -1 | 0 | 1 = 0;
  private flickWas = false;
  private flickSeen = 0;
  private pulled = false; private tugged = false; private tugsSeen = 0;
  /** [ENG-W9FIRE] he is down because a thumb pulled (pullThumb.ts) */
  private readonly pullDuck = newPullDuck();
  /** (ENG-W5D) ... or, where there is nothing to duck on (in the air, on a rope or a branch, in water), told `down` so much longer (s) */
  private pullFree = 0;
  /** the way he was sent as the pull came (0: he stood) */
  private pullSteer = 0;
  /**
   * A PULL DOWN IS AS QUICK AS A FLICK UP, everywhere but on what he climbs, where every pull answers already (READ-2, 12-28: on the ground, a rope, a branch and in the air half of them did nothing). What it
   * says is the `down` all else reads: a rope lets go, a branch lets him under or off, he dives, he creeps. On the ground he is down PULL.least at the least. A lamp road (quickDown) asks for even less of it
   */
  private stepPulled(dt: number) {
    const p = this.player, I = this.input, ready = this.inputGrace <= 0 && !this.isGameOver && !p.climbing && !p.isVineSwinging, free = !!p.hanging || !!p.swim;
    const quick = this.pieces.some((q) => q.quickDown?.()), lamp = quick && ready && !free, plain = !quick && ready && p.netId === undefined && !p.dugHold;
    const took = I.takePull?.(), pull = took === 'home' ? lamp && this.pieces.some((q) => q.wantsDuck?.(this.pieceHost)) : !!took;
    I.pulls = lamp; I.downs = plain;
    // (a thumb that landed, settled, and now runs him meant the run: he is up again at once. One that ran him all along while the other pulled is another matter)
    const steer = I.state.left ? -1 : I.state.right ? 1 : 0; if (pull) this.pullSteer = steer; const sets = plain && steer !== 0 && this.pullSteer === 0 && !pull; if (steer) this.pullSteer = steer;
    const hop = !!I.state.jumpPressed, held = !!I.pullHeld?.(), was = this.pullDuck.t >= 0;
    const ducks = stepPull(this.pullDuck, dt, { pull: (lamp || (plain && !free)) && pull, hop: !(lamp || (plain && !free)) || hop || sets, grounded: p.grounded, held, comes: this.pieces.some((q) => q.ducksHim?.()) });
    if (ducks) p.ducking = true;
    // (the pull took him onto a climb: he hangs there, he is not down)
    else if (was && (p.climbing || p.isVineSwinging)) p.ducking = false;
    this.pullFree = !plain || hop || sets || p.grounded ? 0 : pull ? (p.hanging ? PULL.plain.hangs : PULL.plain.free) : Math.max(0, this.pullFree - dt);
    // (in the air and in water as long as his finger lies there; off a rope it has said all it had to say)
    if (this.pullFree > 0 && held && !p.hanging && this.pullFree < dt * 1.5) this.pullFree = dt * 2;
    // (on a marked root down held for CLAW.press takes him under: a quick pull stays a duck there, as a quick duck always did)
    const brief = this.standingOnId !== null && this.clawRoots.some((r) => isTop(r, this.standingOnId!)) && !held && this.pullDuck.t > CLAW.press / 2;
    I.pullDown?.(plain && ((ducks && !brief) || this.pullFree > 0));
  }
  /** off a climb's top to its one ledge (vaultDir): the bare side, while what his thumb kept from the climb is no push that way: a side held
   *  since before the top (`held`) does not steer him, in the air or on the ledge, until it is let go or pressed anew, and a lean is no run
   *  (InputEngine.onBareTop). Anything else he does ends it: a jump, a climb, a vine, a hit, a respawn, a door (offTopStep). ENG-VAULT */
  private offTop: { bare: -1 | 1; held: boolean; n: number; x: number; y: number } | null = null;
  /** the side held the climbing frame before, and the input's count of side presses then (inputEngine.ts sidePresses): what tells a push
   *  made at the top from one held since before it */
  private climbHeld: { side: -1 | 0 | 1; n: number } = { side: 0, n: 0 };

  // --- fight system (see fight.ts) ---
  /** the attack being played: which move, how far into it, which animals it has already hit */
  /** the swing in play. `rang`: it struck a sounding thing (its sound is the blow's only noise); `noised`: its noise went to the cast */
  private atk: { move: MoveSpec; t: number; id: number; connected: boolean; lunged: boolean; hits: Set<number>; sounded: boolean; want?: AttackWant; rang?: boolean; noised?: boolean } | null = null;
  private atkQueue: { want: AttackWant; ttl: number; face: number } | null = null;
  /** game time until which a touch jab may still be taken back, and waits in its wind-up (CT-17) */
  private jabHold = 0;
  private lastPunch: MoveId | null = null;
  private chainTimer = 0;
  /** kicks thrown close together take turns: a front snap kick, then a high side kick (only the new animation sheets show it) */
  private kickTurn = 0;
  private kickChain = 0;
  private swingId = 0;
  private megaCooldown = 0;
  /** after a stomp, a short breather where nothing can hurt Pokey (the thing he landed on is not a threat any more) */
  private stompGrace = 0;
  /** stomps in a row without touching the ground */
  private stompChain = 0;
  /** the last falling speed and feet height in the air, and how long he has been on the ground since: a landing ON an animal's back
   *  that the frame step carried straight to the ground still counts as a stomp for a moment (resolveStomps) */
  private fallVy = 0;
  private fallFeet = 0;
  private groundedFor = 0;
  /** ?hitboxes=1 draws every hit and hurt box, so you can see exactly what the game is judging */
  private debugBoxes = false;
  private dbgHurt: Rect[] = [];
  private dbgStrike: Rect | null = null;

  private exitTotemReached: boolean = false;
  /** the exit's moment a piece plays (StagePiece.exit: 3-4's replay, ENG-34D): it started (at the door), whether a tap (a punch, a jump
   *  or a kick: a still tap on the glass is a punch, touchGestures.ts) was down a step ago, so only a new one ends it (a jump still
   *  buffered from the run in is none), and the seconds the clear card has waited for it, kept out of the stage's time */
  private exitOn = false;
  private exitTap = false;
  private exitHeld = 0;
  /** a piece says its fight is won (StagePiece host `wins`: 7-10's Golem, whom nobody strikes) */
  private fightWon = false;
  /**
   * ENG-DQ (ENG-33N): the level's closing lines are an exit moment too. Dot's guide (DotGuide.tsx) sets this: true while one of the
   * level's own lines (a story line its data lays, its own teach line) is still to be said or has not had its reading time. At the door
   * the clear card waits for it, as for a piece's exit moment: he stands at the door, a new tap ends it, at most EXIT_LINES_MAX_S, and
   * the wait is kept out of the stage's time. Unset (the tools, the bots): nothing waits. On a fresh save 3-4's last line ("That was
   * YOU?") was queued at the shrine and the clear card took the screen before it showed (the lead's trace, 12-09)
   */
  public linesHold: (() => boolean) | null = null;
  /** the seconds the clear card has waited for the level's lines; whether a tap was down a step ago (only a new one ends it); ended */
  private linesWait = 0;
  private linesTap = false;
  private linesDone = false;
  /** the trunks whose top is a floor (vinePair.ts floorTopTrunk): each keeps a light at its top in the dark (R-165.662) */
  private wayDownTops?: Vine[];
  /** the stage's trunks whose top is a floor (vinePair.ts floorTopTrunk), found once a stage: the dark's light, a down tower's trunk tops
   *  (Dot's climb-down lesson asks more of a trunk: vinePair.ts wayDownTrunk, lessons.ts) */
  private wayDownTrunks(): Vine[] {
    return (this.wayDownTops ??= this.vines.filter((q) => floorTopTrunk(q, this.platforms)));
  }
  /** which way this stage travels (stageModes.ts, from config.travel): the exit wall, which flag is further on, the progress bar */
  private mode: TravelMode = MODES.right;
  /** the mode's inputs, set once a stage (travelStart): the side walls, the start, the exit (for the bar: the level's end when there is no shrine), the best place so far */
  private walls = { minX: 20, maxX: 20 };
  private startAt: Mark = { x: 0, y: 0 };
  private exitAt: Mark = { x: 0, y: 0 };
  private bestAt: Mark = { x: 0, y: 0 };
  /** a stage laid as more than one leg (out, then back): the bar is measured along its laid route, never by x alone (routeBar.ts) */
  private routeBar: RouteBar | MetBar | null = null;
  private travelStart() {
    const st = this.currentStage;
    this.mode = MODES[st.config.travel ?? 'right'];
    this.startAt = { x: st.spawnX, y: st.spawnY };
    this.bestAt = { ...this.startAt };
    this.exitAt = { x: st.exitTotemX || st.config.levelWidth, y: st.exitTotemY };
    this.walls = this.mode.bounds({ levelWidth: st.config.levelWidth, exit: { x: st.exitTotemX, y: st.exitTotemY }, spawn: this.startAt });
    // (a LOOP's bar reads the order he meets its flags in: routeBar.ts MetBar, ENG-37A)
    this.routeBar = routeBarOf(st) ?? metBarOf(st);
  }
  private daisyRescued: boolean = false;
  private isGameOver: boolean = false;
  private nearTreeVine: Vine | null = null;
  private nearSwingVine: Vine | null = null;
  private vineCooldownTimer: number = 0;
  /**
   * the liana he last let go of, until he stands, climbs, hangs or catches another: it swings on its own (physics.ts), and its swing used
   * to come round and catch him again in the air as he leapt off it
   */
  private swungOff = -1;
  /** after grabbing a trunk, the press that grabbed it is not also a leap or a hop off */
  private climbGrace = 0;
  /** how long a sideways push has been held, with no up or down, while on a trunk */
  private climbSideTimer = 0;
  /** a jump / up press a moment ago: touching a trunk in the next instant still grabs it */
  private upIntent = 0;
  /** the height he last stood at, for as long as the late-jump grace makes him still a jumper there (null: nothing left, or he took hold
   *  of something since), and the same height while he rises off a jump made from it: a climb that tops out at that ledge has nothing
   *  above it to climb to, so it takes neither the press nor him on the way up (the climb search). THE EATEN JUMP */
  private lipY: number | null = null;
  private lipJumpY: number | null = null;
  /** a quick flick that grabbed a trunk keeps the climb going for a moment, so one flick is enough to get on */
  private climbAssist = 0;
  /** same for a liana: the jump press that caught it is not also the leap off it */
  private swingGrace = 0;
  /** down and a sideways steer held together on the swing, and for how long (getting off onto a ledge beside it) */
  private swingDownHeld: { dir: number; t: number } = { dir: 0, t: 0 };
  /** seconds until the next sweet-spot glint on a swinging vine */
  private sweetGlint = 0;
  /** 0..1: the golden glow round him while he is in the sweet spot (eased in and out) */
  private sweetGlow = 0;
  /** the swing's last moment in its sweet spot (for a press to let go a beat late), and a press made a beat early that is waiting for it */
  private sweetSnap: (SwingState & { dir: -1 | 1; at: number }) | null = null;
  /** the liana he holds hangs over a log river (letGoNow): the glow goes out at once when the moment passes */
  private cueOverRiver = false;
  /** the log river under each liana (letGoNow), found once for the platforms it was found in */
  private cueRivers: { from: Platform[]; by: Map<number, { logs: DriftInfo[]; flowT: boolean } | null> } | null = null;
  /** the let-go tables flown (letGoCue.ts), by liana, facing and hold; the one in use */
  private cueTables = new Map<string, LetGoTable>();
  private cueTab: { id: number; dir: -1 | 1; len: number; tab: LetGoTable } | null = null;
  private swingLeapWait = 0;
  private lastReleasedVineId: number = -1;
  private wasQuotaMet: boolean = false;
  private treeClimbAudioTimer: number = 0;

  constructor(
    canvas: HTMLCanvasElement,
    config: LevelConfig,
    input: InputEngine,
    callbacks: GameEngineCallbacks
  ) {
    stageMade(); // (the animals asked for from here on are this stage's: creatureAnim.ts)
    this.canvas = canvas;
    // (the per-layer timing reads one pixel back each layer: told outright, the canvas stays on the GPU through it: gpuProf.ts)
    const ctx = canvas.getContext('2d', gpuProfOn() ? { alpha: false, willReadFrequently: false } : { alpha: false });
    if (!ctx) throw new Error('Could not get Canvas2D context');
    this.ctx = ctx;
    this.input = input;
    // (the input outlives each stage: its jump buffer follows this run's mode, not the menu's, inputEngine.ts pressKeep)
    input.easy = this.easy;
    this.callbacks = callbacks;
    const cosmetic = loadCosmetic();
    setHeroCoat(cosmetic.coat);
    this.trailOn = cosmetic.trail;
    try {
      this.debugBoxes = new URLSearchParams(window.location.search).get('hitboxes') === '1';
    } catch {
      /* no window.location in some test setups */
    }

    // every stage load rolls a fresh look for the backdrop and ground (the layout itself does not change)
    setSceneSeed(rollSceneSeed());

    // (a new run of a stage: tips sent but never shown in an earlier run may be said again, tipMemory.ts)
    forgetSent();
    // (and Dot's "shown" reports for the last stage's lines are not this one's, guideShown.ts)
    takeGuideShown();
    guideCard(null);
    // Generate Stage data
    // Easy (difficulty.ts): the vines' wide sweet spot, then the same stage made gentler (easyMode.ts)
    // (every per-setting dial, one helper: settingDials.ts, R-165.251; kept for the run, as the flights in play read it)
    applySetting(this.easy ? 'easy' : 'normal');
    this.forgive = this.easy ? FORGIVE.easy : FORGIVE.normal;
    // (a gen2 stage, gen2/game.ts, is laid for Easy by its own pipeline: the difficulty goes in with the build)
    // (the hour its sky stands in, before anything of it is painted: skyHours.ts, ENG-W6A)
    setSkyHour(stageBackdropStem(config.id));
    this.currentStage = this.easy ? easyStage(withGoals(generateStage(config, 'easy'))) : withGoals(generateStage(config, 'normal'));
    // (gen2 lays real soft pits on Easy; a boss's arena and 1-8's chase keep their own rules)
    // (a stage whose brief says no fall costs a life has them on both settings, from its own data: 1-1, gen2/pipeline.ts softFallStage.
    // 1-1 is not in GEN2_STAGES, so isGen2Stage('1-1') is false and Easy had them there before the brief said so)
    this.softOn = softFallStage(this.currentStage) || (this.easy && !isGen2Stage(config) && config.objectiveType !== 'boss_lair' && !this.currentStage.arena);
    if (import.meta.env?.DEV) (window as unknown as { __engine?: unknown }).__engine = this; // dev-only debug handle
    this.platforms = this.currentStage.platforms;
    this.roofs = this.platforms.filter((pl) => pl.roof);
    this.vines = this.currentStage.vines;
    this.ledges = this.currentStage.fallPrice ? new LedgeMemory(this.platforms) : null; // ENG-W5T
    // (the help ladder, helpLadder.ts: 1-1 only, its pieces as laid; off on every other stage until help.md §5 has passed)
    this.help = config.id === '1-1' && softFallStage(this.currentStage) && this.currentStage.meta?.pieces?.length ? new HelpLadder(this.easy ? 'easy' : 'normal', this.currentStage.meta.pieces, undefined, (pc) => this.canGrowAt(pc), MODES[config.travel ?? 'right']) : null;
    setHelpLadder(this.help);
    // (every other stage: the ladder's first rung, helpRung.ts: Dot's taught line for a piece after 3 put-backs at it, or the stage's own helpAt, both settings)
    const travel = MODES[config.travel ?? 'right'];
    this.rung = this.help || this.currentStage.dotAway ? null : // (dotAway: ENG-W6LIGHTS)
      new PutBackWatch(travel, travel.travel === 'up' || travel.travel === 'down' ? 'y' : 'x', this.currentStage.helpAt);
    rungLinesClear();
    // each liana's own swing: its size (neighbours' swings never meet) and its place in the swing (physics.ts swingSetup)
    swingSetup(this.vines);
    this.ropes = this.currentStage.ropes ?? [];
    this.clawRoots = this.currentStage.clawRoots ?? [];
    this.claw = null;
    this.clawFrom = null;
    this.clawHeld = 0;
    this.clawOff = { root: -1, t: 0 };
    this.clawNext = null;
    // (the engine's own copies: a knot unties one in play, net.ts Net.off, and the stage as built keeps them as laid)
    this.nets = (this.currentStage.nets ?? []).map((n) => ({ ...n, ...(n.holes ? { holes: n.holes.map((h) => ({ ...h })) } : {}) }));
    this.ropesHung.clear();
    this.ropesTaught = null;
    this.ropeLoad = { id: -1, x: 0, amt: 0 };
    this.skills = learnedSkills(config.id);
    this.enemies = this.currentStage.enemies;
    // hunters may chase past their own patch, but only along ground that is really there
    assignTerritories(this.enemies, this.platforms, (e) => e.y + (isPredator(e.type) ? FEET[e.type] : 0));
    this.boss = this.currentStage.boss;
    this.fightWon = false;
    this.arenaHazards.clear();
    if (this.boss) this.bossDef = bossDefFor(config.worldIndex);
    this.skyPillars = this.bossDef?.pillars && this.currentStage.arena ? makePillars(this.currentStage.arena.left) : null;
    setSovereignPillars(this.skyPillars);
    // Easy (difficulty.ts): a guardian takes about two thirds as many hits, each hit worth the same, and warns a little longer (tellMul)
    if (this.boss && this.bossDef?.hits && this.easy) {
      const per = this.boss.maxHp / this.bossDef.hits;
      this.bossHits = Math.max(4, Math.round(this.bossDef.hits * 0.7));
      this.boss.maxHp = Math.round(per * this.bossHits);
      this.boss.hp = this.boss.maxHp;
    } else this.bossHits = this.bossDef?.hits;
    this.collectibles = this.currentStage.collectibles;
    this.proto = (this.currentStage as GeneratedStage & { proto?: ProtoExtras }).proto ?? null;
    this.startFerns();
    // moves the stage lends him (the control test's rope), and the test's mix, logged so the run can be built again
    for (const s of this.proto?.grant ?? []) this.skills.add(s);
    if (this.proto?.mix) recorder.event('mix', this.proto.mix);
    // (a rolled stage's seed and setting, so a tester's play can be built again: gen2 1-1's Play draws a fresh one each time)
    const g2 = (this.currentStage as { gen2?: { seed?: number }; proto?: { gen2?: { seed?: number } } });
    const g2seed = (g2.gen2 ?? g2.proto?.gen2)?.seed;
    if (g2seed !== undefined) recorder.event('gen2', `${this.currentStage.config.id} seed ${g2seed} ${this.easy ? 'easy' : 'normal'}`);
    // Dot's help setting, so the QA team can compare first-timers by it
    recorder.event('look', `help ${dotHelp()}`);
    recorder.stageStart();
    this.ring = { state: 'idle', wave: 0, ids: [] };
    this.ringDrops = [];
    this.tide = this.proto?.tide ? newTide(this.proto.tide) : null;
    // (his plain frames, till a level lends him its own: jarHero.ts)
    setJarHero(null);
    this.revealZoom = 1;
    this.revealHeard = false;
    setReveal(0, null);
    this.tideSet = this.easy ? TIDE.easy : TIDE.normal;
    this.tideWarned = Infinity;
    if (this.tide) this.currentStage.waterY = this.tide.y;
    this.watch = newWatch();
    this.watch.dur = 5; // the first pass waits a little longer, for the hint to be read
    this.floodClock = this.currentStage.flood ? new FloodClock(this.currentStage.flood) : null;
    this.bushRustle.clear();
    this.hushK = 0;
    this.leafSt = newLeaves();
    this.rings.length = 0;
    this.tangle = null;
    this.lanternLit = (this.currentStage.hush?.lanterns ?? []).map((l) => ({ x: l.x, y: l.y - DOT_LIGHT.ringUp, kind: 'ring' as const }));
    if (this.currentStage.hush || this.proto?.bushes?.some((b) => b.kind === 'curtain')) warmHushArt();
    this.glowStill = 0;
    this.glowWake.clear();
    this.landedOn.id = -1;
    this.landedOn.t = -1;
    this.skyWoke.clear();
    this.skyZ = 1;
    this.panelLook = null;
    this.travelLook = null; // [ENG-W6TIDE]
    this.lookHome = null; // [ENG-W5G]
    this.frameWide = 1;
    this.camFrame = null;
    this.lookFrame = null;
    this.mistAim = null;
    this.mistU = 0;
    this.skyLookPull = 0;
    this.skyLookAt = null;
    this.moonSteps = moonFlowers(this.currentStage, this.easy ? 'easy' : 'normal');
    this.stepMoon();
    this.cueRivers = null;
    this.cueTables.clear();
    this.cueTab = null;
    this.vineLash.clear();
    this.vineStruck.clear();
    resetHeroClips();
    warmHeroClips();
    // every sheet this stage can draw starts loading now (its creatures' clips: a snake's is the golden snake's; the eagle over a
    // watched stretch, a ring's drop-ins, Pokey on a liana, the bushes), not as each first comes on screen; and each is drawn once the
    // frame it arrives, not when he meets it (sheetWarm.ts: QA's 'blank wait' lines and the freezes after a sheet)
    this.arrivals = new ArrivalWarm(warmStageSheets({ enemies: this.enemies, vines: this.vines, proto: this.proto, ropes: this.ropes, friends: this.currentStage.friends }));
    if (this.proto) for (const h of this.proto.hints) { h.shown = false; if (h.spent) h.spent = 0; }
    this.waitSaid = [];
    // (1-1: since R-165.86 every fall there is soft, so Dot's "No soft moss up here!" (gen2 w1.ts's hint.1-1.noMoss socket) is false: never
    // said, R-165.62. Marked heard, not taken out of the stage the next roll reads)
    if (this.help && this.proto) for (const h of this.proto.hints) if (h.text === 'No soft moss up here!') h.shown = true;
    if (this.currentStage.waterHint) this.currentStage.waterHint.shown = false;
    this.passTips = [];
    this.pushLogs = this.platforms.filter((pl) => !!pl.push && !pl.art); // (a pushed boulder is World 4's to paint: w4Play.ts)
    this.w4 = this.proto?.w4 ? new W4Play(this.proto.w4, this.platforms, this.vines) : null;
    // (a stage's quiet places, quietPlace.ts; ENG-W5E: the line's recording is fetched as the stage starts)
    this.quietPlaces = this.currentStage.quiet?.length ? newQuiet(this.currentStage.quiet) : null;
    if (this.quietPlaces) sound.warmQuiet();
    // (World 5's pieces, and soft ground wherever a stage lays it: w5Kit.ts SOFT)
    this.w5 = this.proto?.w5 || this.platforms.some((q) => q.soft) ? new W5Play(this.proto?.w5 ?? {}, this.platforms, this.vines) : null;
    // (ENG-W5E: the silk lines that let go are the engine's to catch, and never in the stage's own list of lianas, w5Pads.ts)
    if (this.w5?.web?.vines.length) this.vines = [...this.vines, ...this.w5.web.vines];
    this.moments.length = 0;
    this.momentAt.clear();
    this.lineThings = laidThings(this.proto?.w5);
    this.lineFern = fernFind(this.currentStage.collectibles);
    this.startCast();
    // (every world, the generated stages too, Gemini G4: not Meeca's stage, the boss arenas or Dot's flight)
    this.stepHelp = !!this.w5 || (!this.proto?.meeca && !this.currentStage.arena && !this.currentStage.dot);
    // (Meeca's stage: her night look, and Easy's stuck watch without a clock, Matt's research rule)
    this.kit = this.currentStage.kit ? new KitPlay(this.currentStage.kit, this.platforms, { zones: this.currentStage.zones, rivers: this.currentStage.rivers, collectibles: this.collectibles, world: config.worldIndex, stage: config.miniIndex, vines: this.vines, ...(this.proto?.meeca ? { noClock: true, night: true } : {}) }) : null;
    // (the want kit, after the cast and the kit: its bodies are cast animals, and a kit Wire reads its calm as `want:<id>`)
    this.wants = this.proto?.wants?.length ? new WantPlay(this.proto.wants, this.platforms, this.enemies) : null;
    // (its painted pieces load with the stage, so the first frame has them: cubArt.ts)
    if (this.wants) warmCubArt();
    if (this.kit && this.wants) this.kit.wantOut = (id) => this.wants!.output(id);
    // (a false liana is a snake, drawn by its piece (vineSnakePiece.ts): never drawn as a liana)
    this.plainVines = this.vines.filter((v) => !v.kit && !isFalseLiana(v) && !this.ownLiana(v));
    // (a soldiers' hanging line is drawn by its piece, pieces/linePiece.ts: never as a liana)
    this.drawnVines = this.vines.filter((v) => !isFalseLiana(v) && !v.line && !v.roof && !this.ownLiana(v));
    this.feel = this.currentStage.feelRoom ? new FeelRoom(this.currentStage.feelRoom, this.vines, !!this.currentStage.pods?.length) : null;
    this.clusters = (this.currentStage.clusters ?? []).map((c) => ({ ...c }));
    this.clustersFreed = 0;
    this.hands = null;
    this.knocked = 0;
    this.offTopEnd();
    const st = this.currentStage;
    // the stage's beats (beat.ts, clock.ts): every hazard on a beat reads them; the game's time is kept
    this.clock = beatClock(st.clocks ?? [], this.easy, this.clock.time());
    this.breathLags.clear();
    this.breathFalls.clear();
    this.breathWatch = [];
    // (the stage's bar on that same clock, and its listening ledges: phrase.ts)
    this.bar = st.tempo ? new BarRun(st.tempo, this.easy, st.ledges ?? []) : null;
    // (the stage's runtime pieces, once its platforms and its clock are made: pieces/index.ts)
    this.startPieces();
    this.field = st.pods?.length || st.gates?.length || this.clusters.length ? new FieldPlay(st.pods ?? [], st.gates ?? [], this.platforms, this.vines, this.clusters) : null;
    this.mossPaths = (st.moss ?? []).map(mossPath);
    this.mossFaceList = mossFaces(this.mossPaths);
    this.mossFillList = mossFills(this.mossFaceList, this.platforms);
    this.mossGrace = null;
    this.mossRide = null;
    this.mossCarry = false;
    this.mossThrowVy = 0;
    this.mossStuck = 0;
    this.mossSetBackSaid = false;
    if (this.currentStage.dot) this.startDot(this.currentStage.dot);
    this.spire = this.currentStage.spire ?? null;
    this.doorRun = null;
    this.ringStoodY = null;
    // (a crumbling ledge on the spire is stone: its look names its own tip, spireArt.ts LEDGE_LOOK; every other stage, the lesson's own)
    setLessonLookTip('crumble', this.spire ? LEDGE_LOOK.crumbleTip : null);
    // (and its way up is a ladder: spireClimb.ts CLIMB_TIP)
    setLessonLookTip('climb', this.spire ? CLIMB_TIP : null);
    if (!this.spire) { spireArtRelease(); spireFootRelease(); spireClimbRelease(); spireFernRelease(); }
    else { warmSpireArt(); warmSpireClimb(); warmSpireFern(); }
    if (this.proto?.meeca) this.startMeeca(this.proto.meeca);
    this.slideRun = null;
    // (a chase section is drawn only by its chase drawer: a laid chase's piece, pieces/chasePiece.ts)
    const slopes = this.currentStage.rollers?.flatMap((l) => [l.edges?.slope, l.edges?.arms?.way].flatMap((q) => (q ? [q] : []))) ?? [];
    // (the fine stair of a slope: the ground is painted under it whole, protoArt.ts drawSlopeGround)
    for (const q of slopes) for (const pl of this.platforms) if (pl.height <= 24 && !pl.art && pl.x >= q.x0 - SLOPE_HEAD - 1 && pl.x + pl.width <= q.x1 + 1 && pl.y >= Math.min(q.y0, q.y1) - 1 && pl.y <= Math.max(q.y0, q.y1) + 1) pl.art = 'hidden';
    this.drawPlats = this.pushLogs.length || this.platforms.some((pl) => pl.chase || pl.art)
      ? this.platforms.filter((pl) => !pl.push && !pl.chase && !pl.crown && !pl.art)
      : this.platforms;
    // Matt's painted World 1 kit: always in the hand-built 1-6, and in the rest of World 1 when switched on (off by default)
    wearSkin(this.currentStage.gray ? '' : config.id); // (its world's ground and kit, or in its own colours: sheetSkin.ts; a gray toy wears none)
    setKitWorld(config.worldIndex);
    setOpenRock(isOpenRock(config.worldIndex, this.currentStage)); // (ENG-W6LEAF: before anything of the ground is baked)
    // (each painted rock's look, from the kit world's rock pictures: never the same beside, rockLooks.ts R-165.338)
    setRockLooks(this.platforms);
    // (the ground's look from the stage's world data: The Long Branch's bough, ENG-LOOK2; what its banks join: every solid, its chase's too)
    setGroundLook(this.currentStage.groundLook);
    // (and whether its banks stand in open water: a narrow one is a pillar there, protoArt.ts pillarHold)
    setOpenWaterBanks(!!this.currentStage.openWater?.length || !!this.currentStage.sleepwalk?.ground?.water?.length, this.currentStage.platforms); // (a sleepwalk's pond too: ENG-W6HERD)
    setRockSides(hangsInColumns(this.platforms)); // (World 9: its columns' picture is fetched only where they are seen)
    // (a level whose hour turns as he goes: what is baked stands in its own place's, hourRow.ts, ENG-LIGHT)
    const hours = this.currentStage.hours, out = this.currentStage.hourOut, own = stageBackdropStem(config.id);
    this.hourSt = this.outSt = null;
    setHourByPlace(hours ? (x, coarse) => hourOver(hours, x, coarse) : out && own ? (_x, _coarse, y) => outAt(own, out, y) : null);
    setBoughJoins(this.currentStage.groundLook ? this.platforms.filter((pl) => pl.type === 'solid') : []);
    // (the mixer's stages: the kapok trunks its boughs grow from, scenery only)
    setDecoTrunks(this.proto?.trunks, this.proto?.leaves, this.platforms, this.proto?.water);
    // (the water it declares fills World 1's drops under it: w1Pits.ts paints none there)
    setW1PitWater(this.proto?.water);
    // (a leg the lay stacks under another: the upper leg's earth ends at a ceiling over it, groundStack.ts; none on any other stage)
    setGroundSlopes(slopes.map((q) => ({ ...q, head: SLOPE_HEAD })));
    setGroundStacks(stackZonesOf((this.currentStage as { gen2?: { tower?: { legs?: Array<{ travel: string; x0: number; x1: number; y0: number; y1: number }> } } }).gen2?.tower?.legs), this.currentStage.rivers);
    // (a climb standing in a column dress goes down behind its foam: columnDress.ts dressFeet, protoArt.ts; none on any other stage)
    setClimbFeet(dressFeet(this.currentStage.columnDress ?? [], this.currentStage.vines ?? []));
    // (no bank dressing stands where a hollow log lies: it drew over the log's body and in its mouths, the designer's review)
    if (this.proto?.dress && this.platforms.some((pl) => pl.hollow)) this.proto.dress = clearOfHollowLogs(this.proto.dress, this.platforms);
    // (nor a tall piece on a trolley rail's landings, w5Kit.ts RAIL.clear: ENG-W5G)
    const cars = this.proto?.w5?.trolleys;
    // (nothing grows on hot ground: what lives says where it is cool, World 9; ART-W6 for the lead, 12-25)
    const baked = this.currentStage.gray ? [] : [...(this.currentStage.hotGround ?? []), ...(this.currentStage.stick?.basin ? [this.currentStage.stick.basin].map((q) => ({ x0: q.x - 172, x1: q.x + 172, y: q.y })) : [])]; // (nor in the basin)
    setBarren(baked);
    if (this.proto?.dress && baked.length) this.proto.dress = this.proto.dress.filter((d) => !isBarren(d.x, d.b, 20));
    if (this.proto?.dress && cars?.some((q) => q.rail)) this.proto.dress = this.proto.dress.filter((d) => dressSize(d.n).h <= RAIL.low || !onLanding(cars, d.x, d.b));
    // the stage's painted backdrop (World 5's light changes through the world: w5Backdrop.ts)
    setBackdropStage(config.id);
    // (ENG-LIGHT: a level whose light passes by his x opens in its first stop's)
    const lightRow = this.proto?.w5?.light;
    const lightBy = lightRow && lightByOf(this.proto!.w5!);
    dropMist();
    this.stoodAt = -Infinity;
    this.tellClimb(); // (before its strips are fitted, under the title card)
    startLightBackdrop(config.worldIndex, lightRow ? MOOD_LOOK[lightRow[0].mood].base : null, lightRow ? lightStem(lightRow[0].mood, lightBy) : undefined, lightRow ? [...new Set(lightRow.map((q) => lightStem(q.mood, lightBy)))] : hours ? hours.slice(1).map((q) => lateStem(hours[0].set, q.set)) : out ? [out.set] : []);
    // a stage that hangs its vines from painted boughs (2-4) draws no leafy clump at each liana's top
    setLianaTops(!this.proto?.decor?.some((d) => d.n === 'canopy' || d.n === 'swingFrame'));
    this.paintKit = !!this.proto || (hasKit(config.worldIndex) && paintedKitEnabled() && config.objectiveType !== 'boss_lair');
    setGroundPaint(this.paintKit);
    if (this.paintKit) {
      const painted = paintedPlatforms(this.platforms);
      this.paintedPlats = this.platforms.filter((pl) => !painted.has(pl.id) && !pl.chase && !pl.crown && !pl.art && !isCourt(pl) /* (its own piece lays it, courtWallPiece.ts: a plain pillar was drawn under 7-6's low ones) */);
      this.swingVines = this.vines.filter((v) => v.vineType !== 'tree_climb' && !isFalseLiana(v) && !v.line && !v.roof && !this.ownLiana(v));
      this.protoScene = { brokeAt: new Map(), movedAt: new Map(), pillars: !!this.proto?.w4?.pillarTrunks, ...(this.currentStage.gorge?.faces.length ? { faces: this.currentStage.gorge.faces } : {}) };
      protoArtReady(); // start loading the props
    }
    if (perfEnabled()) {
      // a fresh frame-time log for each stage, so a slowdown that grows through the stage shows on the timeline
      perfLog.reset(performance.now());
      perfNote(`stage ${config.id} started`);
    }
    this.checkpoint = { x: this.currentStage.spawnX, y: this.currentStage.spawnY };
    setLean(!!this.currentStage.lean);
    setClearNight(!!this.currentStage.clearNight); // [ENG-W5F]
    if (this.proto?.slide) this.startSlide(this.proto.slide);
    this.camLedge = null;
    this.camRide = newRideCam();
    this.rideOn = null;
    this.rideSide = null;
    this.rideV = 0;
    this.camLand = null;
    this.travelStart();

    // Initialize Hero Sloth
    this.player = {
      x: this.currentStage.spawnX,
      y: this.currentStage.spawnY,
      vx: 0,
      vy: 0,
      width: HERO_WIDTH,
      height: 48,
      facing: 1,
      grounded: true,
      climbing: false,
      ducking: false,
      punching: false,
      punchTimer: 0,
      punchType: 'normal',
      kicking: false,
      kickTimer: 0,
      attackType: 'none',
      jumpsLeft: 2,
      isDoubleJumping: false,
      somersaultAngle: 0,
      megaCharge: 1.0,
      hp: maxHearts(),
      maxHp: maxHearts(),
      fruitsCollected: 0,
      relicsFound: 0,
      crittersRescued: 0,
      enemiesDefeated: 0,
      invincibleTimer: 0,
      walkCycle: 0,
      squashX: 1,
      squashY: 1,
      targetScaleX: 1,
      targetScaleY: 1,
    };
    // (the little ones that follow him start behind him: so once he stands at the start (BUILD-23: called before the player was made, every
    //  real stage carrying proto.follow threw in the constructor; ENG-23's toys started it again after, on a made engine)
    this.startFollow();
    this.leads = (this.proto?.leads ?? []).map((row) => ({ row, l: newLed(row) }));
    this.startArrive();

    // Initialize Camera
    this.camera = {
      x: Math.max(0, this.player.x - 300),
      y: Math.max(0, this.player.y - 300),
      targetX: this.player.x - 300,
      targetY: this.player.y - 300,
      zoom: 1.0,
      targetZoom: 1.0,
      trauma: 0,
      viewportWidth: canvas.width,
      viewportHeight: canvas.height,
    };

    this.resizeCanvas();
    window.addEventListener('resize', this.handleResize);
    // the control test: the phone took the canvas's memory away (the picture goes blank until it is given back)
    // (the stand-in canvas of the engine tests has no events)
    canvas.addEventListener?.('contextlost', this.onContextLost);
    canvas.addEventListener?.('contextrestored', this.onContextRestored);
  }

  private onContextLost = () => recorder.glitch('contextlost', `x${Math.round(this.player?.x ?? 0)} q${this.quality} ${this.canvas.width}x${this.canvas.height}`);
  private onContextRestored = () => {
    // (the restored canvas is blank: a paused stage is drawn once more)
    this.stillDrawn = false;
    recorder.glitch('contextrestored', `x${Math.round(this.player?.x ?? 0)}`);
  };

  private handleResize = () => {
    this.resizeCanvas();
    // the control test: the screen changed (turned, a bar came or went, full screen): noted once it has settled (a turn sends several)
    if (recorder.on) {
      clearTimeout(this.screenTimer);
      this.screenTimer = setTimeout(() => recorder.glitch('screen', this.screenLine()), 400);
    }
  };
  private screenTimer: ReturnType<typeof setTimeout> | undefined;
  /** the window, how the phone is held, the pixel ratio, and the canvas's own size in pixels (what it is drawn at) */
  private screenLine(): string {
    const w = Math.round(window.innerWidth), h = Math.round(window.innerHeight);
    const o = (typeof screen !== 'undefined' && screen.orientation?.type) || (w >= h ? 'landscape' : 'portrait');
    return `${w}x${h} ${o.replace('-primary', '').replace('-secondary', '2')} dpr${window.devicePixelRatio} canvas ${this.canvas.width}x${this.canvas.height} q${this.quality}`;
  }

  /** device pixels per css pixel to draw at: sharp by default, lighter when the screen is struggling */
  private renderDpr(): number {
    const native = window.devicePixelRatio || 1;
    const cap = [2, 1.5, 1][this.quality] ?? 1;
    return Math.max(1, Math.min(native, cap));
  }

  /** the screen cannot keep up: the sparkle goes first (bloom, rim light, wind, then all of the polish), and only then the resolution */
  private stepQuality() {
    // (the control test: each change of picture, with the governor's last window: LOG_EVENTS.md 'quality')
    const avg = `avg ${Math.round(this.gov.lastAvg)}ms`;
    if (polishEnabled() && polishTier() < 2) {
      if (recorder.on) recorder.glitch('quality', `polish ${polishTier()}→${polishTier() + 1} slow ${avg}`);
      setPolishTier(polishTier() + 1);
    } else if (this.quality < 2) {
      if (recorder.on) recorder.glitch('quality', `q${this.quality}→${this.quality + 1} slow ${avg}`);
      this.quality++;
      noteStepDown(this.quality, performance.now());
      // (the canvas is resized at the start of the next frame, just before it is drawn: resizing here, after this frame was drawn, cleared
      // it, and the extra render that covered that doubled the frame. The backdrop was fitted for this step under the title card, so the
      // step itself is a swap: stageReady.ts, warmup-5m 2026-11-01)
      this.resizeDue = true;
    }
    perfNote(`slow: stepped down (quality ${this.quality}, polish ${polishEnabled() ? polishTier() : 'off'})`);
  }

  public resizeCanvas() {
    // (a new size clears the canvas: a paused stage is drawn once more)
    this.stillDrawn = false;
    const dpr = this.renderDpr();
    const rect = this.canvas.getBoundingClientRect();
    const w = rect.width || window.innerWidth;
    const h = rect.height || window.innerHeight;

    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
    // (resizing resets the context: smoothing back to plain bilinear, which smears the magnified backdrops upright)
    this.ctx.imageSmoothingEnabled = true;
    this.ctx.imageSmoothingQuality = 'high';
    this.viewCssW = w;
    this.viewCssH = h;
    this.viewCssX = rect.left || 0;
    this.viewCssY = rect.top || 0;
    this.applyZoom();
    this.camCut = true;
  }

  /**
   * How much of the world fits on screen.
   *  landscape: the world is always about WORLD_VIEW_H tall, so a hero is the same share of the screen on a phone,
   *             a tablet and a desktop (like a store platformer).
   *  portrait:  the screen is narrow, so fit a fixed width of world instead (never taller than the level itself).
   * When play begins the camera dollies in from a wider shot to this framing.
   */
  private applyZoom() {
    const w = this.viewCssW;
    const h = this.viewCssH;
    if (!w || !h) return;
    const one = this.pieces?.find((q) => q.oneScreen)?.oneScreen; // (ENG-W6LIGHTS: a stage that is one picture)
    if (one) { this.zoom = oneScreenView(one, w, h).zoom; this.camera.viewportWidth = w / this.zoom; this.camera.viewportHeight = h / this.zoom; return; }
    const levelH = this.currentStage?.config.levelHeight ?? 900;
    const portrait = h > w;
    // (a stage may show more of the world than usual: 4-7, where the next ledge is far across and far below)
    // (one room is seen from wall to wall: ENG-W7DIG)
    const room = this.currentStage?.room;
    const wide = room && !room.roams ? { port: room.x1 - room.x0 + 2 * ROOM_SEE, land: room.land /* (ENG-W5D) */ } : this.proto?.view ?? this.proto?.w4?.view;
    const own = usualZoom(w, h, levelH, wide), base = this.cameIn > 0 ? own + (usualZoom(w, h, levelH) - own) * this.cameIn : own; // (ENG-SWIM: StagePiece.comesIn)
    const t = Math.min(1, this.introT / INTRO_ZOOM_SECS);
    const ease = 1 - Math.pow(1 - t, 3);
    const dolly = INTRO_ZOOM_FROM + (1 - INTRO_ZOOM_FROM) * ease;
    // never show more height than the level has
    // (a boss fight in a tall, narrow window may show some sky above the arena rather than crop the fight to the level's height)
    const bossFight = !!this.currentStage?.arena && portrait;
    // (a puzzle room pulls back from that, past the level's height if it must: upright a room never fit across a view the level's height
    // tall; the extra is the sky over the level, updateCamera. Its floor is roomFloor, puzzleCamera.ts)
    this.roomUsual = Math.max(base * dolly * this.bossZoom, bossFight ? 0.4 : h / levelH);
    this.zoom = bossFight ? Math.max(base * dolly * this.bossZoom * this.roomZoom, 0.4) : this.roomUsual * this.roomZoom * this.revealZoom * this.skyZ * this.swimZoom / this.swingWide / this.frameWide;
    this.camera.viewportWidth = w / this.zoom;
    this.camera.viewportHeight = h / this.zoom;
    // (the intro's dolly stands off too: at its end the whole first picture's ground was painted anew, six frames of 60 to 118 ms as he takes his first steps)
    setRestView(bossFight ? this.zoom : Math.max(base * this.bossZoom, h / levelH), this.zoom);
  }

  /** the stage as built, for stageReady.ts to read what it can draw before its first frame */
  public builtStage(): GeneratedStage {
    return this.currentStage;
  }

  /** where the next frame draws: the camera and the device pixels per scene unit (stageReady.ts fits the backdrop strips to them) */
  /** a quality step waits for the next frame's draw to resize the canvas */
  private resizeDue = false;

  /** the device scale (as viewNow's k) at each lighter quality step the governor could still take, where it differs from now's */
  public stepKs(): number[] {
    const now = this.renderDpr();
    const q = this.quality;
    const out: number[] = [];
    for (let n = q + 1; n <= 2; n++) {
      this.quality = n;
      const d = this.renderDpr();
      if (Math.abs(d - now) > 1e-6 && !out.some((k) => Math.abs(k - d * this.zoom) < 1e-6)) out.push(d * this.zoom);
    }
    this.quality = q;
    return out;
  }

  public viewNow(): { x: number; y: number; vw: number; vh: number; k: number } {
    return { x: this.camera.x, y: this.camera.y, vw: this.camera.viewportWidth, vh: this.camera.viewportHeight, k: this.renderDpr() * this.zoom };
  }

  /** a stage is under way (running, not yet won or lost): stagePreload.ts draws nothing on the canvas then */
  public inPlay(): boolean {
    return this.isRunning && !this.isGameOver;
  }

  public start() {
    if (this.isRunning) return;
    this.isRunning = true;
    recorder.stage(this, true);
    this.lastTime = performance.now();
    this.lastRenderTime = this.lastTime;
    this.acc = 0;
    this.callbacks.onLivesChange?.(this.lives, this.maxLives);
    const cfg = this.currentStage.config;
    // the Android app, after the phone cut the last run of this stage off: start at the flag it had reached (flagResume.ts). Not in the
    // stages with their own runs (a slide, Dot's flight, a rising tide), which keep their own flags.
    const back = !this.flagTried && nativeApp() && !this.slideRun && !this.dotRun && !this.tide ? flagFor(cfg.id) : null;
    this.flagTried = true;
    if (back) this.startAtFlag(back);
    if (coachWanted(cfg.id, cfg.secret)) {
      // (taught once its jump line has been shown, the DOT-1 rule: dotSay.ts keep; or here, once he has made the jump. Not at the start:
      // a first 1-1 left in its first seconds was never coached, audit C-07)
      this.coach = new TouchCoach(controlStyle(), (st) => this.callbacks.onCoach?.(st), coachTaught);
      this.coach.setCourse(this.player.x, firstJumpSpot(this.platforms, this.player.x, this.player.y));
      // the coach is already teaching the jump over the first gap, so the gap card would only say it twice: not this run
      this.lessonSeen = lessonsSeen();
      this.lessonSeen.add('gap');
    }
    // (started under the pause menu, the stage having loaded after a pause: the start sound waits for the Resume)
    if (this.isPaused) this.startSoundDue = true;
    else sound.playLevelStart();
    this.loop(this.lastTime);
  }
  private startSoundDue = false;

  /** a note, book or keepsake is picked up: a burst, a line of text, and the app opens it */
  private collectFind(c: Collectible) {
    c.collected = true;
    // the snail: a tiny sound and nothing else, no stopping (the app keeps him, App.tsx onFind)
    if (FIND_BY_ID[c.findId ?? '']?.kind === 'snail') {
      sound.playUiTap();
      this.callbacks.onFind?.(c.findId!);
      return;
    }
    this.runScore += 300;
    sound.playRelicFound();
    this.spawnSparkBurst(c.x, c.y, '#fde68a');
    this.addFloatingText(`FOUND: ${FIND_BY_ID[c.findId ?? '']?.title ?? 'a find'}`, c.x, c.y - 34 - (c.wordUp ?? 0) /* [ENG-W5F] */, '#fde68a');
    if (!c.findId) return;
    // the app keeps it now, however the run then ends (shown as found is found); it stops the stage to show it only once he is
    // standing or holding on, like a lesson card (lessonTick -> onFindShow)
    this.callbacks.onFind?.(c.findId);
    this.findsWaiting.push(c.findId);
  }

  /**
   * A find kept SILENTLY (a patience spot's `find`, patience.ts: a note Dot has just read off a leaf, word for word): the app keeps it in
   * the satchel (onFind), and nothing else: no bell to touch, no burst or line, and no card (it is never queued for onFindShow), so its
   * words are not shown twice
   */
  private keepFindSilently(fid: string) {
    if (!FIND_BY_ID[fid]) return;
    this.callbacks.onFind?.(fid);
  }

  /** where Pokey's middle is on the screen, in CSS px (the new HUD flies a pickup from here to its counter); null before the first frame */
  public heroScreenPoint(): { x: number; y: number } | null {
    if (!this.viewCssW) return null;
    const p = this.player;
    const run = this.dotRun;
    const wx = run ? run.fl.x : heroMid(p);
    const wy = run ? run.fl.y : p.y - 50; // (his drawing stands well above his box: head about 125 up, feet about 10 down)
    return { x: (wx - this.camera.x) * this.zoom, y: (wy - this.camera.y) * this.zoom };
  }

  public pause() {
    if (!this.isPaused) {
      // in mid-air, remember what his thumb was holding a moment ago: pressing the Menu button takes it off the glass first, and play
      // should carry on the way it was going (a glide stays open) rather than drop him (see resume)
      const p = this.player;
      const air = !p.grounded && !p.climbing && !p.isVineSwinging && !p.hanging && !this.isGameOver;
      this.pauseHeld = air ? { jump: this.gameTime - this.heldJumpAt < HELD_RECENT, dir: this.gameTime - this.heldDirAt < HELD_RECENT ? this.heldDir : 0 } : null;
    }
    this.isPaused = true;
    // (a shake under way stops here: it is drawn from the wall clock and only dies away in play, so it shook the still behind the menu)
    this.camera.trauma = 0;
    if (this.helpAsking) this.outerPause = true;
  }

  /** the presses latched while the world was held are dropped as play is handed back (the ghost press, audit A's input slice) */
  private dropPresses() {
    this.jumpBufferTimer = 0;
    (this.input as { dropPresses?: () => void }).dropPresses?.();
  }

  public resume() {
    const was = this.isPaused;
    this.outerPause = false;
    // (Dot's help can be changed only in the menu: a run is Quiet only if it was Quiet all the way)
    if (dotHelp() !== 'quiet') this.quietRun = false;
    // (Normal's help offer is up: the stage stays still until it is answered, whatever else let go of the pause)
    if (this.helpAsking) return;
    this.isPaused = false;
    // (a press made while the menu held the world is not played now)
    if (was) this.dropPresses();
    if (this.startSoundDue) {
      this.startSoundDue = false;
      sound.playLevelStart();
    }
    this.lastTime = performance.now();
    this.lastRenderTime = this.lastTime;
    this.acc = 0;
    // paused in mid-air: hold what he held until a fresh touch or key takes over, or he lands (inputEngine.ts carry)
    const h = this.pauseHeld;
    this.pauseHeld = null;
    if (was && h && (h.jump || h.dir)) {
      this.input.carry(h.jump, h.dir);
      this.carryLeft = 1.5;
    }
  }
  /** what his thumb held just before a pause in mid-air, and how long resume() may keep holding it */
  private pauseHeld: { jump: boolean; dir: -1 | 0 | 1 } | null = null;
  private carryLeft = 0;
  private heldJumpAt = -1e9;
  private heldDirAt = -1e9;
  private heldDir: -1 | 0 | 1 = 0;
  /** the respawn pause on steering lasts until the first fresh input (InputEngine.moves) */
  private graceMoves = -1;
  /** the thumb he was put back with: its push does nothing till it is a new one (freshThumb.ts) */
  private readonly oldThumb = new FreshThumb((() => { const e = this; return { get t() { return e.gameTime; }, glass: () => e.glass() }; })());
  /** he has just been set down, and why: every road there calls this (setDowns.test.ts lists them) */
  private setDownThumb(as: SetDown) {
    if (this.lift.on) this.callbacks.onGuide?.(LIFT_LINE, 0, true);
    this.lift.clear();
    if (as === 'way') { this.oldThumb.forget(); return; }
    this.oldThumb.setBack();
    this.graceMoves = this.input.moves;
  }
  /** "lift your thumb, then push again": said while that push is held for nothing, till he moves (liftAgain.ts) */
  private readonly lift = new LiftAgain();
  /** his thumbs as they are (PieceHost.glass). What a piece that holds him has taken for this frame is on the glass all the same (giveBackThumb) */
  /** (what a piece that holds him has taken for this frame is on the glass all the same: giveBackThumb) */
  private glass() {
    const i = this.input, s = i.state, has = (k: (typeof HELD)[number]) => s[k] || !!(this.thumbTaken & (1 << HELD.indexOf(k)));
    return { on: (i.thumbsDown?.() ?? i.touchesDown) > 0 || has('left') || has('right') || has('up') || has('down') || has('jumpHeld') || s.punchPressed || s.kickPressed, pushes: has('left') ? -1 as const : has('right') ? 1 as const : 0 as const, moves: i.moves, finger: i.steerFinger?.() ?? null };
  }

  public stop() {
    // (left with a picture open: its thumbs go back)
    if (this.picture) { this.closePicture(); this.input.takeThumbs(null); }
    if (this.input.thumbs) this.input.takeThumbs(null); // (ENG-W6LEAF: left with a piece owning his thumbs: they go back)
    // left with the run under way (the pause menu's exits, Restart; also in the last life's beat, before its Game Over report): what
    // it did is filed, so a medal that popped in play is kept. A run that already ended was filed then; a stopped engine is not again.
    if (this.isRunning && (!this.isGameOver || this.down?.last)) this.report(false, 0, true);
    // the stage ended the normal way (cleared, restarted, left): nothing to come back to
    clearFlag();
    if (this.quietPlaces) sound.quietPlace(false);
    this.stepWords(null, null, null);
    if (this.hears) { sound.tuneShare(1); sound.ownAir(null); this.hears = false; }
    if (this.currentStage.bells) sound.cutFarBell(); // (ENG-W6MUD)
    if (this.currentStage.faces) sound.cutBreath(); // (ENG-W6MUD)
    // (the help ladder's counts and its grown steps go with the stage)
    if (this.grown.length) {
      const gone = (q: Platform) => !this.grown.includes(q);
      this.platforms = this.platforms.filter(gone);
      this.drawPlats = this.drawPlats.filter(gone);
      this.paintedPlats = this.paintedPlats.filter(gone);
      this.grown = [];
    }
    this.help?.end();
    this.rung?.end();
    this.rungDue = null;
    rungLinesClear();
    // (and its card, if it is up or still loading: nothing else takes it off the page)
    this.helpCardDown?.();
    this.helpCardDown = null;
    if (this.helpAsking) this.callbacks.onHelpOffer?.(false);
    this.helpAsking = null;
    this.helpDue = null;
    this.helpLine = null;
    setHelpLadder(null);
    setGrownSteps([]);
    // (the banner goes back to its usual place for whatever comes next)
    if (typeof document !== 'undefined') {
      delete document.documentElement.dataset.wayLow;
      delete document.documentElement.dataset.wayBoss;
      delete document.documentElement.dataset.lookBack; // (ENG-W6STROKE)
    }
    this.wayLow = false;
    this.isRunning = false;
    setGuideKeepOuts([]);
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }
    window.removeEventListener('resize', this.handleResize);
    this.canvas.removeEventListener?.('contextlost', this.onContextLost);
    this.canvas.removeEventListener?.('contextrestored', this.onContextRestored);
    clearTimeout(this.screenTimer);
    recorder.stage(this, false);
    sound.setLowHealth(false);
    // (the painted ground squares and ground-plant pictures go with the stage)
    releaseGroundChunks();
    dropHeld();
    releaseDecorPics();
  }

  private loop = (now: number) => {
    if (!this.isRunning) return;
    this.animFrameId = requestAnimationFrame(this.loop);

    // 30 FPS cap: one steady 30 fps rhythm (every other frame on a 60 Hz screen) looks smoother than a
    // frame rate that wobbles between 30 and 60.
    // The game is played in whole steps of exactly 1/30 s (PERFORMANCE-RULES.md §3.2), from an account of real time not yet played
    // (`acc`), so the game keeps real time on any screen and any frame rate (R-165.116: the old phase line counted a late frame's
    // remainder twice, and one dropped refresh left a 30 fps phone playing at 1.5x). A frame runs only when a step is due: a vsync a
    // hair early (33.2 ms) still counts (the 2 ms), and what is left over carries, which also keeps 75 and 48 Hz screens near 30 fps.
    // A frame on time (within 0.5 ms: a 59.94 or 60.06 Hz screen) is one step and its hair is let go, so the rhythm never slips a
    // frame just to keep the account.
    const elapsed = now - this.lastRenderTime;
    let due = 1;
    if (Math.abs(elapsed - this.frameIntervalMs) > 0.5) {
      const owed = this.acc + elapsed;
      if (owed < this.frameIntervalMs - 2) return;
      due = Math.floor((owed + 2) / this.frameIntervalMs);
      this.acc = owed - due * this.frameIntervalMs;
    }
    this.lastRenderTime = now;
    // a late frame catches up in up to three steps, so a slow phone does not play slow; past three the rest is dropped (a stall is
    // not played back in a burst), and every step is the same small size, so nothing can pass through anything
    const steps = Math.min(3, due);
    const dt = 1 / 30;
    // the frame-time check (menu switch, off by default): how long this frame's update and draw took on their own
    const pl = perfEnabled() ? perfLog : null;
    // (the control test times it too: a stall line says how much of the gap was the game's own work, js below)
    const timed = !!pl || recorder.on;
    let tUpd = 0;

    try {
      for (let i = 0; i < steps && !this.isPaused && this.isRunning; i++) {
        if (this.hitstopTimer > 0) {
          // Hitstop freeze: the world holds for a few ticks; keep the camera shake settling
          this.hitstopTimer -= dt;
          this.camera.trauma = Math.max(0, this.camera.trauma - dt * 2.5);
        } else {
          // the killing blow of a giant plays in slow motion (real time runs the clock down)
          let sdt = dt * this.speedScale;
          if (this.slowMoLeft > 0) {
            this.slowMoLeft -= dt;
            sdt = dt * 0.3 * this.speedScale;
          }
          const u0 = timed ? performance.now() : 0;
          this.update(sdt);
          if (timed) tUpd += performance.now() - u0;
        }
      }
      if (!this.isPaused && this.hitstopTimer <= 0 && recorder.on) this.watchGlitches(now);
      // paused (the menu, a find's note, the help offer): the stage is drawn once, still, and then left alone until play resumes or it must
      // be drawn again (a resize, a restored canvas). PERFORMANCE-RULES §3.5; audit A-06: it was redrawn every frame behind the menu
      if (this.isPaused && this.stillDrawn && !this.resizeDue) return;

      // (a quality step from the last frame: the canvas takes its new size now, then this frame draws it)
      if (this.resizeDue) {
        this.resizeDue = false;
        this.resizeCanvas();
      }
      const r0 = timed ? performance.now() : 0;
      this.render();
      this.stillDrawn = this.isPaused;
      const tDraw = timed ? performance.now() - r0 : 0;
      if (pl) pl.record(elapsed, tUpd, tDraw, now, () => this.perfInfo());
      if (recorder.on) this.recordFrames(elapsed, now);
      this.lastJs = { upd: tUpd, draw: tDraw };
      // judge the real frame gap: too slow for a moment -> a lighter picture (never while a menu holds the game, or once at the lightest)
      if (!this.isPaused && (this.quality < 2 || (polishEnabled() && polishTier() < 2)) && this.gov.feed(elapsed)) this.stepQuality();
      else if (!this.isPaused && this.quality === 2) this.gov.feed(elapsed);
      // at the lightest picture and still under 10 frames a second for a while: the browser itself is the trouble (slowTip.ts)
      if (!this.isPaused && this.slowWatch.feed(elapsed, this.gov.lastAvg, this.quality === 2 && !(polishEnabled() && polishTier() < 2))) {
        if (recorder.on) recorder.glitch('slowtip', `avg ${Math.round(this.gov.lastAvg)}ms`);
        this.callbacks.onSlowDevice?.();
      }
      // steady for a while at a lightened picture: back up a notch (it used to stay low for good after one slow start)
      if (!this.isPaused && this.quality > 0 && this.gov.takeUp()) {
        if (recorder.on) recorder.glitch('quality', `q${this.quality}→${this.quality - 1} steady avg ${Math.round(this.gov.lastAvg)}ms`);
        this.quality--;
        noteStepUp(this.quality, performance.now());
        this.resizeDue = true;
        perfNote(`steady: stepped up (quality ${this.quality})`);
      }
      this.frameFailed(false);
    } catch (err) {
      // one bad frame must not freeze the game; frames that keep failing end the stage cleanly. Counted over the last two seconds, not
      // a run in a row (audit A-12: any good frame reset the old count, so an error every other frame never ended the stage, each
      // failed frame half-applied, and printed every time)
      if (this.failCount < 3) console.error('frame error', err);
      if (recorder.on) recorder.error(err, 'frame');
      if (this.frameFailed(true)) {
        this.stop();
        this.callbacks.onFatal?.();
      }
    }
  };
  /** the last FAIL_WINDOW frames, 1 where it failed (a ring), and how many of them failed */
  private failRing = new Uint8Array(FAIL_WINDOW);
  private failAt = 0;
  private failCount = 0;
  /** note one frame's outcome: true once FAIL_LIMIT of the last FAIL_WINDOW frames failed */
  private frameFailed(failed: boolean): boolean {
    this.failCount += (failed ? 1 : 0) - this.failRing[this.failAt];
    this.failRing[this.failAt] = failed ? 1 : 0;
    this.failAt = (this.failAt + 1) % FAIL_WINDOW;
    return this.failCount >= FAIL_LIMIT;
  }

  /**
   * the control test: every 5 s, how smooth the picture was (frames a second, the slowest tenth, the worst frame), the picture quality
   * the game settled on, the canvas size, and the sound's own line. Testers called a run choppy with the sound breaking up; this shows
   * where, on their own phones.
   */
  private frameWin: number[] = [];
  private frameWinAt = 0;
  /** the last frame's update and drawing time in ms (timed only for the control test and the frame-time check) */
  private lastJs = { upd: 0, draw: 0 };
  private recordFrames(elapsed: number, now: number) {
    if (!this.frameWinAt) this.frameWinAt = now;
    // a gap that spans the page being hidden (another app, the lock button) is time away, not a freeze ('hidden' / 'shown' say so)
    if (now - elapsed <= recorder.shownAt) return;
    if (!this.isPaused) this.frameWin.push(elapsed);
    // a hitch long enough to see (over 100 ms): noted on its own, with where he was and the last picture sheet to arrive (an atlas
    // decoding mid-play is the usual cause), so a stall can be tied to what caused it
    // (`js u<ms> d<ms>`: the frame before the gap, its update and its drawing in the game's own code; a gap much longer than both is the
    // browser's time, outside the game: putting the picture on screen, or a drawing it put off, QA 2026-10-29's 2 fps replay)
    if (!this.isPaused && elapsed > 100) recorder.glitch('stall', `${Math.round(elapsed)}ms x${Math.round(this.player.x)} q${this.quality} js u${Math.round(this.lastJs.upd)} d${Math.round(this.lastJs.draw)}${lastSheet.name && now - lastSheet.at < 1500 ? ` after ${lastSheet.name}` : ''}`);
    if (now - this.frameWinAt < 5000) return;
    // memory (Chrome and Android only: iPhones don't report it), and how many live things the game is carrying, so the QA team can see
    // memory climbing the longer someone plays
    const mem = (performance as Performance & { memory?: { usedJSHeapSize: number; totalJSHeapSize: number } }).memory;
    recorder.event('mem', `${mem ? `${Math.round(mem.usedJSHeapSize / 2 ** 20)}/${Math.round(mem.totalJSHeapSize / 2 ** 20)}MB ` : ''}parts ${this.particles.length} foes ${this.enemies.length} items ${this.collectibles.length}`);
    const f = this.frameWin.sort((a, b) => a - b);
    this.frameWinAt = now;
    if (f.length < 5) {
      f.length = 0;
      return;
    }
    const total = f.reduce((a, b) => a + b, 0);
    const p90 = f[Math.floor(f.length * 0.9)];
    // stutter: frames over 50 ms (a missed beat at 30 fps), and how uneven the frame times were (sd: a few ms is even pacing)
    const sp = frameSpread(f, 50);
    recorder.event('fps', `${(1000 * f.length / total).toFixed(1)}fps p90 ${Math.round(p90)}ms max ${Math.round(f[f.length - 1])}ms q${this.quality} ${this.canvas.width}x${this.canvas.height} slow ${sp.over} sd ${sp.sd.toFixed(1)}ms${recorder.longTasks >= 0 ? ` lt ${recorder.longTasks}` : ''} | ${sound.report()}`);
    if (recorder.longTasks > 0) recorder.longTasks = 0;
    f.length = 0;
  }

  /**
   * The control test, every frame the world moved: the camera jumping (more than 120 px in a frame, outside a respawn, a resize or a
   * teleport), the camera or Pokey shaking back and forth in a few pixels (outside an intended screen shake), and his state see-sawing in
   * one spot (standing / falling at an edge). Nothing is allocated unless a line is logged (glitchWatch.ts, LOG_EVENTS.md).
   */
  private camCut = true;
  private camGraceUntil = 0;
  private camPrevX = NaN;
  private camPrevY = NaN;
  private pPrevX = NaN;
  private pPrevY = NaN;
  private jitCX = new JitterWatch(6, 12, 1000, 0.5);
  private jitCY = new JitterWatch(6, 12, 1000, 0.5);
  private jitPX = new JitterWatch(6, 12, 1000, 0.5);
  private jitPY = new JitterWatch(6, 12, 1000, 0.5);
  private flip = new FlipFlopWatch(6, 24, 1000);
  private watchGlitches(now: number) {
    const c = this.camera;
    const p = this.player;
    const st = p.climbing ? 'c' : p.isVineSwinging ? 's' : p.hanging ? 'h' : p.grounded ? (p.ducking ? 'k' : 'g') : 'a';
    // a teleport (a door, a respawn): the view is allowed to catch up
    if (Math.abs(p.x - this.pPrevX) > 300 || Math.abs(p.y - this.pPrevY) > 300) this.camCut = true;
    this.pPrevX = p.x;
    this.pPrevY = p.y;
    if (this.camCut) {
      this.camCut = false;
      this.camGraceUntil = now + 600;
      this.jitCX.reset();
      this.jitCY.reset();
      this.jitPX.reset();
      this.jitPY.reset();
      this.flip.reset();
    }
    const dx = c.x - this.camPrevX;
    const dy = c.y - this.camPrevY;
    this.camPrevX = c.x;
    this.camPrevY = c.y;
    if (now > this.camGraceUntil && (dx > 120 || dx < -120 || dy > 120 || dy < -120)) {
      recorder.glitch('camjump', `dx${Math.round(dx)} dy${Math.round(dy)} x${Math.round(p.x)} y${Math.round(p.y)} ${st}`);
    }
    // (the screen shake is drawn on top of the camera, not in it; a shaking moment is still left out, as intended)
    if (c.trauma < 0.01) {
      if (this.jitCX.feed(c.x, now)) this.logJitter('cam-x', this.jitCX, st);
      if (this.jitCY.feed(c.y, now)) this.logJitter('cam-y', this.jitCY, st);
    } else {
      this.jitCX.reset();
      this.jitCY.reset();
    }
    if (this.jitPX.feed(p.x, now)) this.logJitter('pokey-x', this.jitPX, st);
    if (this.jitPY.feed(p.y, now)) this.logJitter('pokey-y', this.jitPY, st);
    if (this.flip.feed(st, p.x, now)) recorder.glitch('flipflop', `${this.flip.a}↔${this.flip.b} n${this.flip.changes} x${Math.round(p.x)} y${Math.round(p.y)}`);
  }
  private logJitter(axis: string, w: JitterWatch, st: string) {
    recorder.glitch('jitter', `${axis} n${w.turns} span${w.span.toFixed(1)} x${Math.round(this.player.x)} y${Math.round(this.player.y)} ${st}`);
  }

  /** what the game was doing, for the frame-time check (only built when a freeze is logged or a timeline line is due) */
  private perfInfo() {
    const p = this.player;
    const alive = this.enemies.filter((e) => !e.defeated).length;
    return {
      what: `${p.grounded ? 'ground' : 'air'} vy=${Math.round(p.vy)} x=${Math.round(p.x)} enemies=${alive}/${this.enemies.length} particles=${this.particles.length} quality=${this.quality} polish=${polishEnabled() ? polishTier() : 'off'}`,
      parts: this.particles.length,
    };
  }

  /**
   * Main Physics & Simulation Tick (30 FPS)
   */
  private update(dt: number) {
    this.heartsThen = this.statHeartsLost;
    this.updateGame(dt);
    this.giveBackThumb();
    // (drawn so his upper paw closes on a net, not over its top rope: the picture only, once he is where this frame leaves him; netPaws.ts)
    const p = this.player;
    stepNetPic(this.netPic, p.netId !== undefined ? this.nets.find((n) => n.id === p.netId) : undefined, this.netVaulted, p.y, climbU(p), dt);
    this.netVaulted = false;
  }

  /**
   * HIS THUMB, TAKEN FOR A MOMENT (a sniff, a soft seat, a trap chair, a cloth, Meeca's trunk, a slide: every step that writes into
   * input.state is asked between heldMask and takeThumb): what a scripted beat clears of what
   * he HOLDS is cleared for that frame alone and given back at its end. A finger that has not moved sends nothing again, so cleared for good
   * he stood till the child lifted and pressed once more (DIRECT-53, 5-3; heldThumb.test.ts). Between frames the input always says what is
   * really held, so a lift or a turn during the beat counts as it comes. A press (a jump, a tap) is used up as before
   */
  private thumbTaken = 0;
  /** what is held now, a bit for each of HELD */
  private heldMask(): number {
    const s = this.input.state;
    let m = 0;
    for (let i = 0; i < HELD.length; i++) if (s[HELD[i]]) m |= 1 << i;
    return m;
  }
  /** what was held before a step (its heldMask) and is not now, the step took */
  private takeThumb(before: number) {
    if (before) this.thumbTaken |= before & ~this.heldMask();
  }
  private giveBackThumb() {
    if (!this.thumbTaken) return;
    for (let i = 0; i < HELD.length; i++) if (this.thumbTaken & (1 << i)) this.input.state[HELD[i]] = true;
    this.thumbTaken = 0;
  }

  private updateGame(dt: number) {
    // (the help offer is up: nothing moves until it is answered)
    if (this.helpAsking) return;
    if (this.helpLine && !this.helpLine.shown && takeHelpOnScreen() === this.helpLine.text) {
      this.helpLine.shown = true;
      this.helpLine.until = this.gameTime + LINE_UP_S;
    }
    if (this.helpLine && this.gameTime >= this.helpLine.until) this.helpLineDown();
    this.takeShown();
    if (this.helpDue && this.irisOpen <= 0 && this.player.grounded) {
      const a = this.helpDue;
      this.helpDue = null;
      this.askHelp(a);
      return;
    }
    // a life lost: the world holds for the beat (AN-1; in update, so the bots that play the engine directly have it too)
    if (this.down) {
      this.stepDown(dt);
      this.drumStep();
      this.humStep();
      return;
    }
    // (a carved picture: the world holds while he plays it: pictures/pictureRun.ts)
    if (this.picture) {
      this.stepPicture(dt);
      this.drumStep();
      this.humStep();
      return;
    }
    // (a story panel: the world holds while its lines show, on the engine's own steps: stagePanel.ts)
    if (this.panelHold) {
      this.stepPanel(dt);
      this.drumStep();
      this.humStep();
      return;
    }
    // (and the look down it closes on: held as it was, the view alone moves: pieces/lookDownPiece.ts PANEL_LOOK)
    if (this.panelLook) {
      this.stepPanelLook(dt);
      this.drumStep();
      this.humStep();
      return;
    }
    // [ENG-W6TIDE] (the picture goes along a stretch and comes back, the world held: lookAlong.ts)
    if (this.travelLook) {
      this.stepTravel(dt);
      this.drumStep();
      this.humStep();
      return;
    }
    // (a tangle: the world holds while the tangle curls round him and the warm fade closes, then he is at his last lantern)
    if (this.tangle) {
      this.stepTangle(dt);
      this.drumStep();
      this.humStep();
      return;
    }
    // (the hush past the border, eased: hush.ts)
    if (this.currentStage.hush?.border) {
      const was = this.hushK;
      this.hushK = stepHush(was, this.currentStage.hush.border, this.player.x, dt);
      // (crossing in, the hum's cues on the audio clock are let go: it fades out, and no new one sounds while hushed, humStep)
      if (was < 0.5 && this.hushK >= 0.5) this.humDrop();
    }
    // (a piece's exit moment (3-4's replay, ENG-34D): a new tap ends it. Read before anything takes the press: a punch is used up below)
    if (this.exitOn && !this.isGameOver) {
      const tap = this.exitTapDown();
      if (tap && !this.exitTap) skipPieces(this.pieces);
      this.exitTap = tap;
    }
    // (and the wait for the level's closing lines at the door: a new tap ends it, read here too, ENG-DQ)
    if (this.exitTotemReached && !this.linesDone && !this.isGameOver) {
      const tap = this.exitTapDown();
      if (tap && !this.linesTap) this.linesDone = true;
      this.linesTap = tap;
    }
    this.clock.step(dt);
    this.drumStep();
    this.barStep();
    // (a breathing row aimed at his last put-back: when he reaches its mark, the pace he came back at is kept for the next: breathAim.ts;
    //  read from heroPoint.ts breathFrom, the live game's point 22 px ahead of his middle, on purpose: ENG-BREATH)
    if (this.breathWatch.length) this.breathWatch = noteArrivals(this.breathWatch, breathFrom(this.player), this.clock.time(), this.breathLags);
    this.irisOpen = Math.max(0, this.irisOpen - dt);
    if (this.irisOpen <= 0) this.tangleWarm = 0;
    // every liana swings on its own (the climbing vines hang still): it is drawn, and caught, where its swing puts it now
    for (const v of this.vines) {
      if (v.vineType === 'tree_climb') continue;
      v.swingAngle = vineAngle(v, this.vineClock);
      v.isSwingingVine = true;
    }
    if (this.introT < INTRO_ZOOM_SECS) {
      this.introT += dt;
      this.applyZoom();
    }
    if (this.stepEntrance(dt)) return;
    this.input.update(dt);
    if (this.dotRun) return this.stepDot(dt);
    const limp = !!this.currentStage.copies && this.pieces.some((q) => q.limp); // (ENG-W7DIG)
    const held0 = this.slideRun || this.mc || limp ? this.heldMask() : 0;
    if (limp) {
      for (const k of HELD) this.input.state[k] = false;
      this.input.state.punchPressed = this.input.state.kickPressed = this.input.state.jumpPressed = false;
      this.dropPresses();
    }
    if (this.slideRun?.sliding) {
      this.stepSlide(dt);
      this.takeThumb(held0);
      return;
    }
    if (this.slideRun) this.slideRun.side(dt, this.player, this.input.state);
    // 4-9's spire doors (spire/spireDoor.ts): in at a mouth with Up; while he is inside, the stage is held and the spire turns
    if (this.spire?.doors?.length && this.stepSpireDoor(dt)) return;
    // Meeca's stage: she cannot fight, and while the card, a catch or the ending is on, the controls are not hers
    if (this.mc) this.mc.filter(this.input.state as MeecaControls);
    this.takeThumb(held0);
    {
      // what his thumb holds, for a pause in mid-air (pause / resume)
      const inp = this.input.state;
      if (this.input.askKeys?.(this.gameTime * 1000) || inp.jumpHeld) this.heldJumpAt = this.gameTime; // (askKeys: a flight's one thumb, ENG-SWIM)
      const d = inp.left ? -1 : inp.right ? 1 : 0;
      if (d) {
        this.heldDir = d;
        this.heldDirAt = this.gameTime;
      }
      if (this.carryLeft > 0) {
        const pl = this.player;
        this.carryLeft -= dt;
        if (!this.input.carrying || this.carryLeft <= 0 || pl.grounded || pl.climbing || pl.isVineSwinging || pl.hanging) {
          this.carryLeft = 0;
          this.input.dropCarry();
        }
      }
    }

    const p = this.player;
    const groundedBefore = p.grounded;
    const vyBefore = p.vy;
    if (recorder.on) this.recordPokey();
    // the touch recogniser reads this: in the air with a second jump to spare, a shorter slide up is that jump
    this.input.airJumpReady = !p.grounded && p.jumpsLeft > 0 && !p.climbing && !p.isVineSwinging && !p.hanging && !this.isGameOver;
    if (this.refined) {
      // (carrying, a flick toward is a throw: the touch rules keep it a kick, never a run)
      this.input.kickNear = this.somethingToKick() || !!this.kit?.holding;
      const ownRoof = !!this.dugHold && !!this.dug && !!p.hanging && roofLeadsUp(this.dug, this.dugHold); // (ENG-W7DIG)
      this.input.onVine = p.climbing || !!p.isVineSwinging || ownRoof;
      this.input.onSwing = !!p.isVineSwinging;
      this.input.onRope = !!p.hanging && !ownRoof;
      this.input.onNet = p.netId !== undefined;
      this.input.onDug = !!p.dugHold;
      this.input.onField = p.climbing && !!this.hands && !!feelOf(this.hands.a).again; // (ENG-W5D; only where a push held goes on: 1-4's field stays as it is)
    }
    // (in a spire door's mouth Up goes in, never jumps: the vine rule, spire/spireDoor.ts; read by the touch layer, the keys and the stick)
    if (this.spire?.doors?.length) {
      const inMouth = p.grounded && !!doorAt(this.spire.doors, p.x, p.y);
      if (inMouth) this.input.onVine = true;
      else if (!this.refined) this.input.onVine = false;
    }
    // (Meeca never kicks: a sideways flick is a run, unless her hands are full: then it throws)
    if (this.mc) this.input.kickNear = !!this.kit?.holding;
    // (and at a trunk, a finger tracing a circle is carving, not steering: the touch controls ask. Every frame, on every stage: written
    // only in Meeca's stage it stayed true after leaving her stage on a carving spot, and later stages read curved swipes as circles, CT-20)
    (this.input as { carveSpot?: boolean }).carveSpot = !!this.mc?.carveSpot;
    // inside a bush a watcher's stretch hides him in: a slide down there hides him even mid-run (touchGestures.ts inCover)
    this.input.inCover = !!this.w5?.rude?.cover || (!!this.proto?.watch && p.grounded && (this.proto.bushes ?? []).some((b) => !b.secret && !b.hanging && p.x > b.x + 10 && p.x < b.x + b.w - 10 && Math.abs(p.y - b.y) < 10)); // (ENG-W5G: or at a World 5 cloth's mouth)
    // (ENG-SWIM: and swimming in open water, a slide down is the dive, even while the thumb steers)
    if (p.swim?.open) this.input.inCover = true;
    // (ENG-W7HEAD: and riding, leaning with one thumb, a slide down of the other ducks him)
    for (const q of this.pieces) if (q.ducks?.()) this.input.inCover = true;
    this.input.tapSlides = this.pieces.some((q) => q.tapSlides?.(this.pieceHost)); // (ENG-W6MUD)
    { const s = this.input.state, on = s.jumpPressed || s.kickPressed, way = (s.kickPressed && s.kickDir) || s.jumpLean || s.jumpSlant || (s.left ? -1 : s.right ? 1 : 0) || p.facing; this.flicked = on && !this.flickWas ? (way < 0 ? -1 : 1) : 0; this.flickWas = on; this.input.readFlicks = this.pieces.some((q) => q.wantsFlicks); this.input.readTugs = this.pieces.some((q) => q.wantsTugs); this.tugged = this.input.tugs !== undefined && this.input.tugs !== this.tugsSeen; this.tugsSeen = this.input.tugs; const f = this.input.flicks; if (f && f.n !== this.flickSeen) { this.flickSeen = f.n; this.pulled = !!f.down; this.flicked = f.down ? 0 : f.way || ((s.left ? -1 : s.right ? 1 : p.facing) < 0 ? -1 : 1); } else this.pulled = false; } // (ENG-W6BASKET)
    for (const q of this.pieces) if (q.stops?.()) this.inputGrace = Math.max(this.inputGrace, 0.05); // (ENG-W7SENTRY)
    // on a trunk, a liana or a rope nothing carries him: what he does when he lets go is his own
    if (p.climbing || p.isVineSwinging || p.hanging || p.swim?.open) this.airDrive = newAirDrive();
    if (this.offTop) this.offTopStep();
    // the glide leaf is gone the moment he lands or grabs anything
    // (ENG-SWIM: and folded away in open water, a wet leaf is no leaf)
    if (p.grounded || p.climbing || p.isVineSwinging || p.hanging || p.swim?.open) {
      this.glideOpen = 0;
      this.glide.on = false;
    }
    // the glide sound: the leaf opens, flutters now and then while he drifts, and folds away
    if (this.glide.on !== this.glideHeard) {
      this.glideHeard = this.glide.on;
      sound.playGlide(this.glide.on ? 0 : 2);
      this.glideFlutter = 0.34 + Math.random() * 0.16;
    } else if (this.glide.on) {
      this.glideFlutter -= dt;
      if (this.glideFlutter <= 0) {
        sound.playGlide(1);
        this.glideFlutter = 0.3 + Math.random() * 0.22;
      }
    }

    this.panelTick();
    // (the glide-in: no lesson starts until he has landed; his first touch or his landing ends it)
    if (this.arriving) this.stepArrive();
    if (!this.arriving) this.lessonTick();
    // the puzzle kit reads the intents again (puzzlePlay.ts control): a tap by a piece uses it, and carrying, the jump and kick throw
    const asleep = this.pieces.length > 0 && piecesHoldHim(this.pieces);
    this.pieceThumb = null;
    if (this.kit || this.w5 || asleep) {
      const held = this.heldMask();
      if (asleep) { const q = this.input.state; this.pieceThumb = { steer: q.left === q.right ? 0 : q.left ? -1 : 1, jump: q.jumpPressed }; this.stillThumbs(); } // (ENG-W5E)
      if (this.kit) this.kitControls();
      if (this.w5) this.w5Controls();
      this.takeThumb(held); // (given back as the frame ends: giveBackThumb)
    }
    // a vine field's pods, its torn clusters' fall and its gates (fieldPlay.ts)
    if (this.field) {
      if (this.knocked > 0) this.knocked = this.player.grounded ? 0 : this.knocked - dt;
      this.field.step(this.fieldHost, dt, this.currentStage.config.levelHeight);
    }
    // a feel-test room (feelPair.ts): a tap by its sign switches the pair's speed (and is no punch); its stopwatch follows the climb
    if (this.feel && this.feel.control(p, this.input.state.punchPressed, this.gameTime).took) {
      this.input.state.punchPressed = false;
      sound.playUiTap();
      this.spawnSparkBurst(this.feel.spec.sign.x, this.feel.spec.sign.y - 70, '#fde047');
    }

    if (this.coach && !this.coach.done) {
      this.coach.update(dt, p.x, this.coachWasGrounded && !p.grounded && p.vy < -200);
      this.coachWasGrounded = p.grounded;
    }

    // --- Moving platforms: slide on a sine path and carry whoever stands on them ---
    // (the stage's runtime pieces step first: a ride on a stage beat is one, pieces/ridePiece.ts, so this loop leaves its platform be)
    // (whatever he stands on as the carriers move, and where it was: its move this step is the speed a jump off it keeps, carryVx)
    const under = p.grounded ? this.platforms.find((q) => q.id === this.standingOnId) : undefined;
    const underX = under?.x;
    this.camFocus = null;
    this.camFrame = null;
    this.camClear = false;
    // (the glide-in: the view holds where he will land, framed with him, stepArrive)
    if (this.arriving) this.frameArrive();
    // (ENG-W5E: a leaf-pad tune is watched whole from its bark, and while he crosses it)
    if (this.w5?.web && !this.camFrame) this.camFrame = this.w5.web.frame(this.player);
    if (this.quietPlaces) this.stepQuietPlace(dt);
    this.stepHeard();
    this.stepWords();
    this.stepPulled(dt); // (before anything flies: a pull counts from this very step on)
    if (this.pieces.length) {
      stepPieces(this.pieces, dt, this.pieceHost);
      this.handsFull = this.pieces.some((q) => q.inHands?.()); // (ENG-W6LEAF)
      this.input.branchHot = !!this.input.branchSide && this.pieces.some((q) => q.comesAt?.(this.pieceHost)); this.input.branchComes = this.input.branchHot || (!!this.input.branchSide && this.pieces.some((q) => q.comesAt?.(this.pieceHost, 3))); this.input.duckComes = this.pieces.some((q) => q.wantsDuck?.(this.pieceHost)); // [ENG-W9FIRE]
      // (ENG-SWIM: he shakes himself dry: a moment a line may wait on, Dot's, who is beside him)
      if (this.openW && this.openW.shakeT >= 0 && !this.moments.includes(WATER_SHAKE)) this.moments.push(WATER_SHAKE);
      this.humStep();
      // (the post's letters posted so far, each a moment a story line can wait on: post.ts postMoments, wayside.ts StageWay.on)
      const post = this.pieces.find((q) => q.kind === 'post') as PostPiece | undefined;
      if (post) for (const m of postMoments(post.open)) if (!this.moments.includes(m)) this.moments.push(m);
    }
    // (a race that ends at its finish this step: its end line, once, sayRaceEnd)
    if (this.currentStage.pacer?.ends) this.sayRaceEnd();
    // (a swing over a hollow that hurts: the view keeps its floor in, him whole first, unless a piece asked for its own focus:
    // cameraFollow.ts hurtFocus; the stage's hurt floors listed once per platform list)
    if (!this.camFocus && this.player.isVineSwinging) {
      if (this.hurtOf !== this.platforms) { this.hurtOf = this.platforms; this.hurtFloors = this.platforms.filter((pl) => pl.pit === 'hurt'); }
      if (this.hurtFloors.length) this.camFocus = hurtFocus(this.hurtFloors, this.player.x, this.player.y);
    }
    // (sideways, a shelter from falling rocks he is under or coming to: its underside and lip framed under the HUD band with him, as a
    //  piece's frame is (cameraFollow.ts shelterFrame; joined to any frame a piece asked for). Upright the view already holds it.
    //  His floor is his feet's last grounded y, so a hop under the shelf holds the framing)
    if (this.player.grounded) this.shelterFeetY = this.player.y;
    const rockDrops = this.proto?.w4?.rocks;
    if (rockDrops?.length && this.viewCssW > this.viewCssH) {
      const sb = shelterFrame(this.platforms, rockDrops, this.player.x, this.shelterFeetY ?? this.player.y, this.camera.viewportWidth);
      // (a piece's step may have set the frame: PieceHost.frame)
      const cf = this.camFrame as Box | null;
      if (sb) this.camFrame = cf ? { ...cf, x0: Math.min(cf.x0, sb.x0), x1: Math.max(cf.x1, sb.x1), y0: Math.min(cf.y0, sb.y0), y1: Math.max(cf.y1, sb.y1) } : sb;
    }
    // (upright, at rest on an edge with a landing across that the narrow view cannot hold beside him: him and the landing's near part
    //  framed, the view widening for it as a piece's frame does, eased, capped at GIANT_FRAME.max; ENG-CAM39 job 17, cameraFollow.ts
    //  REST_LAND, restFrame. Sideways the view already holds it)
    // (never while a frame says where its foot stands: the web's own frame shows the way on, and the low bough under it pulled the view down)
    // (nor while a frame has its own wide view, a long run's: the place he runs to is in it already, and this one's room behind him pushed that out)
    if (this.camLandRest && this.camLand && !this.camFrame?.foot && !this.camFrame?.wide && this.viewCssH > this.viewCssW && this.player.grounded) {
      const rb = restFrame(this.player.x, this.player.y, this.player.facing, this.camLand);
      const cf = this.camFrame as Box | null;
      this.camFrame = cf ? { ...cf, x0: Math.min(cf.x0, rb.x0), x1: Math.max(cf.x1, rb.x1), y0: Math.min(cf.y0, rb.y0), y1: Math.max(cf.y1, rb.y1) } : rb;
    }
    for (const plat of this.platforms) {
      if (plat.type !== 'moving' || plat.broken || plat.ride || plat.pad || plat.wheel) continue;
      if (plat.lift) {
        // World 2's basket lift rides up and down, and carries whoever stands in it
        const ny = liftY(plat.lift, this.gameTime);
        const dy = ny - plat.y;
        plat.y = ny;
        if (p.grounded && this.standingOnId === plat.id) p.y += dy;
        continue;
      }
      const nx = (plat.baseX ?? plat.x) + Math.sin(this.gameTime * (plat.moveSpeed ?? 1) + (plat.swayOffset ?? 0)) * (plat.moveRange ?? 0);
      const dx = nx - plat.x;
      plat.x = nx;
      if (p.grounded && this.standingOnId === plat.id) p.x += dx;
    }

    // --- Drifting logs (World 2 rivers): slide with the current, carry whoever rides them, hand a rider over to the bank ---
    for (const plat of this.platforms) {
      if (plat.type !== 'drift' || !plat.drift || plat.broken) continue;
      const d = plat.drift;
      // (a river a sluice runs keeps its own clock: puzzleKit.ts 'sluice')
      const clock = logClock(this.currentStage.rivers, d, this.gameTime);
      const nx = driftX(d, clock);
      // the log's knock as it slides out from under its bank (2-1.md NEW 2: the river's own beat, heard where the bank is near the view)
      const was = this.logClocks.get(plat.id);
      this.logClocks.set(plat.id, clock);
      if (was !== undefined && logKnocks(d, was, clock) > 0 && this.onScreen(d.dir === 1 ? d.x0 : d.x1, d.baseY, KNOCK_HEARD)) sound.playLogKnock(this.easy);
      // a log that wraps from one end of the river to the other must not drag its rider across the whole window
      const dx = Math.abs(nx - plat.x) > d.width * 2 ? 0 : nx - plat.x;
      plat.x = nx;
      if (p.grounded && this.standingOnId === plat.id) {
        p.x += dx;
        // carried under a bank: step up onto it instead of riding into the wall. Walked there too: his own step this frame (p.vx, taken
        // after this loop) going past the river's end hands him over the same way; before, it took him onto the log's hidden part, which
        // is no floor (onFloor), and he dropped into the water at the bank's foot (FIX-21: 2-1 Normal kid seed 4, logHandover.test.ts)
        const step = p.x + p.vx * dt;
        const right = p.x > d.x1 || (step > d.x1 && p.vx > 0);
        // (a river with a TAIL, ENG-24e: its logs go under World 2's painted end at x1 in mid-water, with no bank there to step up onto, so
        // a rider carried (or walking) past it goes on into the water: river.ts DriftInfo.tail)
        if ((right && !d.tail) || p.x < d.x0 || (step < d.x0 && p.vx < 0)) {
          p.x = right ? d.x1 + 6 : d.x0 - 6;
          p.y = d.baseY - LOG_DROP;
          p.vy = 0;
        }
      }
    }
    // (the carrier's sideways speed this step: a log that wrapped from one end of its river to the other carried nothing, as above)
    this.carryVx = under && !under.moves && !under.relaid && underX !== undefined && dt > 0 && Math.abs(under.x - underX) <= under.width * 2 ? (under.x - underX) / dt : 0;
    // (a pickup riding a carrier goes where it went this step: a petal on a log, ridePickups.ts)
    this.riders = ridersOf(this.collectibles, this.platforms, this.riders);
    if (this.riders.list.length) stepRiders(this.riders);
    // a laid flood (flood.ts, gen2/floodLay.ts): its clock raises its waters to paddling depth; the low road turns deep at the close and the
    // little ones in it are set on its near bank (followPlay.ts floodClosed). Nothing drains, and a respawn keeps it
    if (this.floodClock) {
      const { levels, closed } = this.floodClock.step(this.gameTime);
      const rivers = this.currentStage.rivers ?? [];
      this.floodClock.f.waters.forEach((w, i) => {
        const r = rivers[w.river];
        if (r) r.surfaceY = levels[i];
      });
      for (const w of closed) this.follow?.floodClosed(w);
    }
    // 2-8: rising water. It starts once he steps in, and covers the low reed islands; out on a bank again (either one) it drains away as
    // fast as it rose, so a little one left behind can still be gone back for (every one of them is the goal)
    for (const r of this.currentStage.rivers ?? []) {
      const f = r.flood;
      if (!f) continue;
      f.y0 ??= r.surfaceY;
      let at = this.floodAt.get(r);
      const inBasin = p.x > f.trigger && p.x < r.x1 + 10;
      if (at !== undefined && !inBasin && p.grounded) {
        at = Math.min(this.gameTime, at + 2 * dt);
        if (at >= this.gameTime) {
          this.floodAt.delete(r);
          at = undefined;
        } else this.floodAt.set(r, at);
      }
      if (at === undefined && inBasin && !this.isGameOver) {
        at = this.gameTime;
        this.floodAt.set(r, at);
        if (!this.floodTold) {
          this.floodTold = true;
          this.guide('The water is rising! Free them and get back to the bank!', 4);
        }
      }
      r.surfaceY = floodLevel(f, f.y0, at === undefined ? undefined : this.gameTime - at);
    }
    if (!this.riverHinted && this.currentStage.rivers?.length) {
      const r0 = this.currentStage.rivers[0];
      if (p.x > r0.x0 - 380 && p.x < r0.x1) {
        // (no words floating in the world: the water's lesson says it in Dot's bubble, the Dot rework 2026-10-29)
        this.riverHinted = true;
      }
    }

    // --- Spore clouds and wind gusts (Worlds 3 and 4, see zones.ts) ---
    const zones = this.currentStage.zones;
    if (zones?.length) {
      const bodyY = p.y - ZONE_BODY_UP;
      const level = drowsyLevel(zoneEffect(zones, 'spore', p.x, bodyY, this.gameTime).strength);
      if (level > 0 && this.drowsy <= 0) {
        this.zoneHinted.sleepy = true;
        this.zzzTimer = 0.3;
      }
      this.drowsy = level;
      this.windV = windPush(zones, p.x, bodyY, this.gameTime, p.grounded);
      const drag = zoneDrag(zones, p.x, bodyY, this.gameTime);
      this.dragSpeed = drag.speed;
      this.dragJump = drag.jump;
      if (drag.speed < 0.5 && !this.zoneHinted.stuck && zones.some((z) => z.kind === 'web' && inZone(z, p.x, bodyY))) {
        this.zoneHinted.stuck = true;
      }
      // lava geysers and lightning (Worlds 9 and 10): a firing column burns whoever stands in it
      const hot = columnHit(zones, p.x - 14, p.y - 64, 28, 64, this.gameTime);
      if (hot && p.invincibleTimer <= 0) {
        this.damagePlayer(1);
        this.camera.trauma = Math.min(1, this.camera.trauma + 0.3);
      }
      // the first time a zone of each kind is close, say what it is (once a session)
      for (const z of zones) {
        if (this.zoneHinted[z.kind] || !zoneLineNear(z, p.x, bodyY)) continue;
        // (one line for one lesson: while the stage's own teach of this zone's thing is still to come, its fallback waits and is tried
        // again next frame; once the teach has played, zoneLine says nothing. dotTips zoneLineWaits)
        // (asked of the kind zoneLine says: a chimed lane over the soldiers' lines is the chimes' kind)
        const chimed = !!this.proto?.w4?.chimes?.some((c) => zones[c.zone] === z) && this.ropes.some((r) => r.look === 'line' && r.x1 > z.x0 && r.x0 < z.x1);
        if (zoneLineWaits(z, this.proto?.hints ?? [], p.x, chimed)) continue;
        // (a dark Dot's carried light runs through never says the "stand still" line: the lamp is its light; dotTips zoneLineHushed)
        // (nor in a bead room's dark: the glow-bead he carries is its light, ENG-BEADLINE)
        if (zoneLineHushed(z, this.currentStage.lamp, this.beadRoomBoxes()) || (z.kind === 'dark' && this.pieces.some((q) => q.ownDark))) continue; // (ownDark: ENG-W6LEAF)
        // (ENG-CARDLIFE job 4: ONE card per gust: a lane whose card was the kit's tip about it says no zone line, once the zone line's thing
        //  is already taught on this save (the lead's ruling (B), 12-19 7:55 PM: a first-time teach is never dropped, it teaches how to read
        //  the beat); the next lane of its kind still may)
        const zi = zones.indexOf(z);
        if (this.gustCarded.has(zi)) {
          const zt = zoneLine(z, this.proto?.hints ?? [], (t) => tipHeard(this.currentStage.config.id, `tip:${t}`), chimed);
          const m = zt ? firstOf(zt.text) : undefined;
          if (m && seenSkills().has(`mech:${m}`)) continue;
        }
        this.zoneHinted[z.kind] = true;
        // (said in Dot's bubble, or Pokey's thought when she is away, once a stage: no words floating in the world, the Dot rework
        // 2026-10-29. Tips says each the first time on a save, dotTips.ts)
        // (a zone line is the fallback for a lesson the stage did not teach itself: never after the stage's own teach of it, dotTips zoneLine)
        const zid = this.currentStage.config.id;
        // (a gust lane with chimes that crosses the soldiers' lines says the chimes' line, "Hold tight!" being advice for a line; every other
        //  lane the leaves' line: dotTips ZONE_LINE windChimes, the lead 12-15 4:12 PM)
        const zl = zoneLine(z, this.proto?.hints ?? [], (t) => tipHeard(zid, `tip:${t}`), chimed);
        if (zl && !tipHeard(zid, `zone:${zl.kind}`)) {
          markTipHeard(zid, `zone:${zl.kind}`);
          // (where its thing is: the zone's far end, so a first time about it waits while the zone is ahead and goes once it is behind him,
          //  never dropped by time with the zone still to come; ENG-QUEUE3, dotGuide.ts THING_AHEAD_MS)
          this.guide(zl.text, 3.6, { pastX: z.x1, gustLane: zi });
        }
      }
    } else {
      this.windV = 0;
      this.dragSpeed = 1;
      this.dragJump = 1;
      this.drowsy = 0;
    }
    {
      // World 8: the dark fades in as you reach a dark stretch and out as you leave it
      let want = 0;
      for (const z of zones ?? []) {
        if (z.kind !== 'dark') continue;
        // (by its box, up and down too: a dark stretch in a shaft darkens its own storeys, not every storey over and under it; ENG-DARK)
        const out = Math.max(z.x0 - p.x, p.x - z.x1, z.top - p.y, p.y - z.bottom, 0);
        want = Math.max(want, Math.max(0, 1 - out / 220));
      }
      this.darkShow += (want - this.darkShow) * Math.min(1, dt * 3);
      this.stepGlowworms(dt, zones);
      this.stepMoon();
      if (this.proto?.thorns) this.stepThornVines();
      if (this.w4) this.stepW4(dt);
      if (this.w5) this.stepW5(dt);
      if (this.kit) this.stepKit(dt);
      // (Meeca's stage: on tiptoe through the camp)
      if (this.mc) this.dragSpeed *= this.mc.speedK();
    }
    // (ENG-SWIM: wading knee deep he is slow, as a sloth is on his feet; then the bed drops away and he is quick)
    if (this.openW?.wading(p)) this.dragSpeed *= WADE;
    if (this.dugAll.length > 1) this.dugHere(p);
    if (this.dugP?.holds) this.dragSpeed *= this.dugP.still(this.input.state, p); // (ENG-W6LIGHTS: the hall is falling: he stands and looks)
    // [ENG-W6BASKET] (in a basket he shuffles, and a flick is him getting out of it)
    if (this.basket) this.dragSpeed *= this.basket.steer(this.input.state, this.pieceHost);
    if (p.grounded) for (const q of this.pieces) if (q.footPace) this.dragSpeed *= q.footPace(); // (ENG-W9HEAT: hot ground)
    // [/ENG-W6BASKET]
    this.drowsyShow += (this.drowsy - this.drowsyShow) * Math.min(1, dt * 4);
    if (this.drowsy > 0) {
      this.zzzTimer -= dt;
      if (this.zzzTimer <= 0) {
        this.zzzTimer = 0.9;
        this.emit({ x: p.x + p.facing * 14, y: p.y - 62, vx: p.facing * 12, vy: -30, color: '#ddd6fe', size: 3, life: 0.9, maxLife: 0.9, type: 'star' });
        this.addFloatingText('z', p.x + p.facing * 16, p.y - 66, '#ddd6fe');
      }
    }

    // --- Invincibility Timer ---
    if (p.invincibleTimer > 0) {
      p.invincibleTimer -= dt;
    }

    // --- Active Power-Up Timer & Special State Effects ---
    if (p.powerUpTimer && p.powerUpTimer > 0) {
      p.powerUpTimer -= dt;
      if (p.powerUpTimer <= 0) {
        p.activePowerUp = null;
        p.powerUpTimer = 0;
      }
    }

    if (p.activePowerUp === 'invincible') {
      p.invincibleTimer = 0.5; // continuous invulnerability while active
      // Knock out enemies on contact
      for (const e of this.enemies) {
        if (e.defeated) continue;
        if (distance2D(p.x, p.y - 20, e.x, e.y) < 54) {
          e.hp = 0;
          this.camera.trauma = Math.min(1.0, this.camera.trauma + 0.2);
          this.runScore += 300;
          this.knockOut(e, e.x >= p.x ? 1 : -1, 'STAR K.O.! +300');
          this.spawnDebrisBurst(e.x, e.y, '#facc15');
        }
      }
    }

    if (this.comboCount > this.statMaxCombo) this.statMaxCombo = this.comboCount;
    // the sparkle trail reward: stardust drifting off Pokey as he moves
    if (this.trailOn && Math.abs(this.player.vx) > 40 && (this.trailT += dt) > 0.04) {
      this.trailT = 0;
      const pl = this.player;
      const hues = ['#fbbf24', '#f9a8d4', '#6ee7b7', '#fde047'];
      this.emit({
        x: pl.x - pl.facing * (6 + Math.random() * 10),
        y: pl.y - 8 - Math.random() * 38,
        vx: -pl.facing * (10 + Math.random() * 30),
        vy: -10 - Math.random() * 40,
        color: hues[Math.floor(Math.random() * hues.length)],
        size: 4.2 + Math.random() * 3.6,
        life: 0.8 + Math.random() * 0.4,
        maxLife: 1.2,
        type: 'star',
      });
    }
    // creatures that came on screen (the journal's "met" list)
    if ((this.seenCheck += dt) > 0.4) {
      this.seenCheck = 0;
      const cam = this.camera;
      for (const e of this.enemies) {
        if (e.defeated || e.type === 'boss' || e.type === 'ant_hazard' || this.statSeen.has(e.type)) continue;
        if (e.x > cam.x - 60 && e.x < cam.x + cam.viewportWidth + 60 && e.y > cam.y - 60 && e.y < cam.y + cam.viewportHeight + 60) this.statSeen.add(e.type);
      }
    }

    // --- Combo Reset Timer ---
    if (this.comboResetTimer > 0) {
      this.comboResetTimer -= dt;
      if (this.comboResetTimer <= 0) {
        this.comboCount = 0;
      }
    }

    if (p.grounded || p.climbing || p.hanging) this.swungOff = -1;
    // --- Vine Re-grab Cooldown & Scratch Audio Timers ---
    if (this.vineCooldownTimer > 0) {
      this.vineCooldownTimer -= dt;
      if (this.vineCooldownTimer <= 0) {
        this.lastReleasedVineId = -1;
      }
    }
    if (this.treeClimbAudioTimer > 0) {
      this.treeClimbAudioTimer -= dt;
    }

    this.inputGrace = Math.max(0, this.inputGrace - dt);
    // the pause on steering after a respawn is for a thumb still held from before the fall: a fresh touch or key counts at once
    if (this.inputGrace > 0 && this.graceMoves >= 0 && this.input.moves !== this.graceMoves) this.inputGrace = 0;
    // (and it lasts as long as that thumb does not let go: in 4-4 it ran him off the same edge three times in three seconds, freshThumb.ts)
    const old = this.oldThumb.holds();
    if (old) this.inputGrace = Math.max(this.inputGrace, 0.05);
    // (and who goes on holding it is told: liftAgain.ts)
    const lift = this.lift.step(dt, old, this.player);
    if (lift === 'says') this.guide(LIFT_LINE, 6, { stays: true, ...(dotOffBy(this.currentStage, this.player.x) ? { who: 'Pokey' as const } : {}) });
    else if (lift === 'over') this.callbacks.onGuide?.(LIFT_LINE, 0, true);

    // --- Camera Trauma Shake Decay ---
    this.camera.trauma = Math.max(0, this.camera.trauma - dt * 2.2);

    // --- Squash & Stretch Restoration ---
    p.squashX += (p.targetScaleX - p.squashX) * Math.min(1, dt * 14);
    p.squashY += (p.targetScaleY - p.squashY) * Math.min(1, dt * 14);

    // --- for the drawing: is he diving onto something, and how long since a bounce ---
    p.diving = !p.grounded && !p.climbing && !p.isVineSwinging && !p.hanging && this.input.state.down && p.vy > 0;
    if (p.bounce) {
      p.bounce.t += dt;
      if (p.grounded || p.climbing || p.isVineSwinging || p.hanging || p.bounce.t > 1.6) p.bounce = undefined;
    }

    // --- Dynamic Rainforest Tree Climbing & Vine Swinging Mechanics ---
    let nearTreeVine: Vine | null = null;
    let nearSwingVine: Vine | null = null;

    // A jump pressed in the late-jump grace past a ledge's end belongs to the jump, and so does the way up: `lip` is the ledge it leaves
    if (p.climbing || p.hanging || p.isVineSwinging || p.swim) this.lipY = this.lipJumpY = null;
    if (p.grounded || p.vy >= 0) this.lipJumpY = null;
    const lip = this.lipJumpY ?? (this.input.state.jumpPressed && !p.grounded && this.coyoteTimer - dt > 0 ? this.lipY : null);

    // A liana we are already swinging on stays ours however far it carries us, and no other is in reach meanwhile: the lianas swing on
    // their own (physics.ts), and a neighbour's swing can come within reach of him; it used to be taken for his own (the first match in
    // the list), which threw him across to its swing
    const own = p.isVineSwinging ? this.vines.find((v) => v.id === p.swingVineId) : undefined;
    const carried = this.pieces.some((q) => q.carries?.(this.pieceHost)); // (ENG-W7HEAD)
    let vineBest = Infinity;
    const vineSide = this.input.state.left ? -1 : this.input.state.right ? 1 : Math.sign(this.input.state.jumpLean ?? 0) || p.facing;
    for (const v of own ? [own] : this.vines) {
      if (own) {
        nearSwingVine = v;
        break;
      }
      // Prevent instant magnetic re-grabbing when jumping off a vine!
      if ((this.vineCooldownTimer > 0 && v.id === this.lastReleasedVineId) || v.id === this.swungOff) {
        continue;
      }

      if (v.vineType === 'tree_climb') {
        if (v.off || carried || this.knocked > 0) continue;
        // (standing at a climb's very top a jump is a jump, below; so it is for a moment past the ledge's end, and all the way up: the
        // climb took it and turned it into the little vault off its top, and he fell. Down alone still takes the climb)
        if (lip !== null && !p.climbing && lip <= v.topY + 14) continue;
        // (a field vine under a shut gate is not taken from on or over the gate's bough: the wood is between, fieldPlay.ts overShut)
        if (v.field && !p.climbing && this.field?.overShut(v, p.x, p.y)) continue;
      // (a draped pair reaches from beside either strand: vinePair.ts climbReach)
      // (a field vine hangs from under a bough: it is not taken by its very top from above, unless climbing down onto it. With up held
      // after the vault onto the bough, he took the next vine's top and vaulted again, hopping along the bough vine to vine)
      const fromAbove = !!v.field && !p.climbing && !this.input.state.down && p.y < v.topY + 14;
      if (!fromAbove && Math.abs(p.x - v.x) < climbReach(v, p.climbing) && p.y >= v.topY - 12 && p.y <= v.bottomY + 25) {
          // (two in reach: the nearer, or the one he faces, vinePair.ts vineRank; as near, the first laid, as ever)
          const rank = vineRank(v.x - p.x, vineSide, p.climbing);
          if (!nearTreeVine || rank < vineBest) { nearTreeVine = v; vineBest = rank; }
          continue;
        }
      } else if (!nearTreeVine) {
        // (the timed swing's catch, physics.ts TIMED.grabX: 60 px, Easy's 76; the stage checks assume it, and it used to be a fixed 48 here)
        // (a liana that is not there now is not caught: Vine.off. protoArt.ts already left an off liana undrawn while it stayed catchable;
        // a startled false liana is the first piece to set it: vineSnakePiece.ts)
        if (!v.off && canGrabSwing(p.x, p.y, v, this.vineClock) && !this.w5?.web?.dropping && !(v.slip && Math.abs(p.x - v.x) > SILK.grab)) {
          nearSwingVine = v;
          break;
        }
      }
    }
    // in a vine field, the vines he holds are his (between two, the search finds either: vineField.ts)
    if (!p.climbing) this.hands = null;
    else if (this.hands) nearTreeVine = this.hands.a;
    // hands full (puzzlePlay.ts): no climbing a trunk, no catching a vine
    if (this.kit?.holding) {
      nearTreeVine = null;
      nearSwingVine = null;
    }
    this.nearTreeVine = nearTreeVine;
    this.nearSwingVine = nearSwingVine;

    // 1. TREE CLIMBING LOGIC (Vertical vines on tree trunks)
    // (the drawn Pokey's settle after a snap onto, between or off the top of a vine: vineFeel.ts, drawn only, FEEL-VINE)
    settleStep(this.vineSettle, dt, p.x, p.y, p.climbing);
    // a flick up is a jump press and an up press at once, and a thumb lifts again quickly: remember it for a moment
    // so a jump that touches a trunk grabs it even if the thumb has already left the glass
    if (this.input.state.jumpPressed) this.upIntent = 0.35;
    else this.upIntent = Math.max(0, this.upIntent - dt);
    // (down grabs in the air, and standing on the branch at a trunk's very top: straight down there climbs back down it, as straight up
    // climbed it. Until 2026-10-31 down on that branch did nothing, so once up a trunk the only way down was to jump off)
    const downAtTop = !!nearTreeVine && p.grounded && this.input.state.down && p.y <= nearTreeVine.topY + 14 && !this.input.state.left && !this.input.state.right;
    let wantGrab = this.input.state.up || this.upIntent > 0 || (!p.grounded && this.input.state.down) || downAtTop;
    // (only a jump straight up or toward the trunk grabs it, and not while steering away; in the air, only moving toward it or holding up
    // or down without leaning or steering away: any jump within reach grabbed it, so a leap away from beside a trunk stuck to it, CT-10)
    if (wantGrab && nearTreeVine && !p.climbing) {
      const toward = Math.abs(nearTreeVine.x - p.x) < 8 ? 0 : Math.sign(nearTreeVine.x - p.x);
      const st = this.input.state;
      const steer = st.left ? -1 : st.right ? 1 : 0;
      const lean = this.upIntent > 0 ? (st.jumpLean ?? 0) : 0;
      const aimedAway = toward !== 0 && (lean === -toward || steer === -toward);
      const movingToward = toward !== 0 && p.vx * toward > 20;
      wantGrab = p.grounded ? !aimedAway : movingToward || !aimedAway;
      // (one beside a place he jumps about in: only straight up, READ-1 on 7-4)
      if (nearTreeVine.straight && (steer || (st.jumpLean ?? 0) || Math.abs(p.vx) > 90)) wantGrab = false;
    }
    const onRope = (this.dug && this.dugMove(dt, this.input.state.up || this.upIntent > 0)) || (this.clawRoots.length > 0 && this.clawMove(dt)) || this.updateRope(dt);
    this.updateRopeLoad(dt);
    // (on a net the vine's climb below is skipped: updateNet has done all the moving, net.ts)
    const onNet = !onRope && this.updateNet(dt, wantGrab);
    if (onRope) {
      // hanging from a rope: updateRope has done all the moving
    } else if (onNet) {
      // holding a net: updateNet has done all the moving
    } else if (p.swim && !(nearTreeVine && wantGrab) && this.swimMove(dt)) {
      // swimming in calm water: swimMove (swim.ts) has done all the moving
    } else if (nearTreeVine && (p.climbing || wantGrab) && (p.climbing || downAtTop || !(p.grounded && p.y <= nearTreeVine.topY + 14))) {
      // (standing on the branch at the very top of a trunk, a jump is a jump: it used to grab the trunk and turn into the
      // little vault off its top, a 21 px hop, so nothing could be jumped to from beside a trunk's top)
      if (!p.climbing) {
        sound.playVineGrab();
        // the press that grabbed the trunk must not also leap off it or hop away with a drifting thumb
        this.climbGrace = 0.3;
        this.sideLatch = this.input.state.left ? -1 : this.input.state.right ? 1 : 0;
        this.climbSideTimer = 0;
        this.upIntent = 0;
        this.jumpBufferTimer = 0;
        this.climbAssist = 0.45;
        // (caught at its very top, walked or jumped at from the ledge with up still held: he has climbed nothing, so the side he goes is meant)
        this.climbHeld = { side: p.y <= nearTreeVine.topY + VAULT.over + 2 ? 0 : this.heldSide(), n: this.input.sidePresses ?? 0 };
      }
      // (the grab's little carry runs down even while up is held, and an explicit stop ends it: it used to be topped up to 0.25 s while
      // up was held, so he climbed 50 to 90 px past where the thumb stopped, polish report CT-4)
      if (this.input.state.down || (this.input as { takeClimbStop?: () => boolean }).takeClimbStop?.()) this.climbAssist = 0;
      else this.climbAssist = Math.max(0, this.climbAssist - dt);
      this.climbGrace = Math.max(0, this.climbGrace - dt);
      if (this.climbGrace > 0) this.input.state.jumpPressed = false;
      // a sideways push only lets go once it is clearly deliberate: held, and not while climbing up or down. By touch and with the Pad it
      // must be held longer, and on a trunk both steer only on a clearly sideways stroke (touchGestures.ts trunkSide, padControl.ts): a
      // climbing stroke that drifted a little sideways dropped him off the moment the thumb stopped (CT-4)
      const sideHeld = this.input.state.left || this.input.state.right;
      const vertHeld = this.input.state.up || this.input.state.down || this.climbAssist > 0;
      this.climbSideTimer = sideHeld && !vertHeld && this.climbGrace <= 0 ? this.climbSideTimer + dt : 0;
      // a vine field (vineField.ts, Matt's rule): a push toward a field vine in reach takes it in the other hand; again, lets go of the
      // old one. Held on after a step, it neither steps again nor hops him off; with no vine there it is a plain push (held: hop off)
      if (!nearTreeVine.field) this.hands = null;
      else if (!this.hands || (this.hands.a !== nearTreeVine && this.hands.b !== nearTreeVine)) this.hands = { a: nearTreeVine, b: null };
      if (this.hands) {
        const dir = this.input.state.left ? -1 : this.input.state.right ? 1 : 0;
        if (!sideHeld) this.sideLatch = 0;
        else if (this.sideLatch === dir) {
          this.climbSideTimer = 0;
          // (where the field says so, held on it goes on: ENG-W5D)
          const again = feelOf(nearTreeVine).again;
          if (again && (this.sideHold += dt) >= again) this.sideLatch = 0;
        }
        // (the grab's little carry and its grace are not his thumb: a push just after taking hold steps; it waited them out and was lost)
        // (a push held through the grab itself, steering a leap onto the vine, is latched there: it never steps on the catch)
        // (and it steps WHILE he climbs: Matt 11-14, the two-vine climb was "wonky" because a side push only took the other hand once he
        // stopped climbing; held, it steps once (latched) and never hops him off a field vine while up or down is held)
        else if (dir) {
          const next = stepHands(this.hands, dir, p.y, this.vines);
          if (next) {
            this.hands = next;
            this.climbAssist = 0;
            this.sideLatch = dir;
            this.sideHold = 0;
            this.climbSideTimer = 0;
            p.facing = dir;
            sound.playVineGrab();
          }
        }
        nearTreeVine = this.hands.a;
      }
      // (where he was and how he moved before the vine takes him: the drawn Pokey keeps both and settles, vineFeel.ts)
      const was = { x: p.x, y: p.y, vx: p.vx, vy: p.vy, on: p.climbing };
      p.climbing = true;
      p.isVineSwinging = false;
      p.grounded = false;
      p.vx = 0;
      p.vy = 0;
      // onto the tree trunk vine's line (a draped pair: between its two strands, a hand on each; two field vines: between them): the
      // body is there at once, every reach is measured from it; the drawn Pokey slides there (a grab carries his speed into the catch)
      p.x = this.hands ? handsX(this.hands) : nearTreeVine.x;
      p.climbPair = this.hands?.b ? Math.abs(this.hands.b.x - this.hands.a.x) : nearTreeVine.pair ?? 0;
      // (from where his own speed would have carried him this frame: the catch never holds him still for a frame)
      settleCarry(this.vineSettle, p.x - was.x - (was.on ? 0 : was.vx * dt), 0, was.on ? 0 : was.vx, 0, 0, 0);

      // Climb Up / Down, at the climb's own speed (a single 220 px/s, CLIMB_SPEED; a pair as its piece says: vinePair.ts; a field vine
      // by its hands: one slides down, two climb up quicker, a cluster pushed up is slow: vineField.ts handsSpeed)
      const climbV = climbSpeedOf(nearTreeVine);
      const hands = this.hands;
      const pushing = !!hands && !!clusterAbove(hands, p.y, this.clusters);
      if (hands && (this.input.state.up || this.climbAssist > 0)) {
        const span = handsSpan(hands);
        const top = Math.min(hands.a.topY, hands.b?.topY ?? hands.a.topY, span.top);
        // (under a shut gate his drawn head stops at the bough's underside, on every line he hangs from and between: fieldPlay.ts capY)
        const f = this.field;
        const cap = f ? Math.max(f.capY(hands.a.x, p.y), f.capY(handsX(hands), p.y), hands.b ? f.capY(hands.b.x, p.y) : -Infinity) : -Infinity;
        p.y = Math.max(top - 4, cap, p.y - handsSpeed(hands, true, pushing) * dt);
        for (const c of pushClusters(hands, p.y, this.clusters, f?.topOf)) this.clusterTorn(c);
        if (this.treeClimbAudioTimer <= 0) {
          sound.playTreeClimb();
          this.treeClimbAudioTimer = rustleGap({ climbSpeed: handsSpeed(hands, true, pushing) }, Math.random());
        }
      } else if (hands && this.input.state.down) {
        const bottom = Math.max(hands.a.bottomY, hands.b?.bottomY ?? hands.a.bottomY);
        p.y = Math.min(bottom + 4, floorUnder(hands, p.y, this.clusters), p.y + handsSpeed(hands, false, pushing) * dt);
        if (this.treeClimbAudioTimer <= 0) {
          sound.playTreeClimb();
          this.treeClimbAudioTimer = rustleGap({ climbSpeed: handsSpeed(hands, false, pushing) }, Math.random());
        }
      } else if (this.input.state.up || this.climbAssist > 0) {
        p.y = Math.max(nearTreeVine.topY - 4, this.field ? this.field.capY(nearTreeVine.x, p.y) : -Infinity, p.y - climbV * dt);
        // one soft grip per hand, a little uneven like real hands (every 0.18 s sounded like the audio skipping on an iPhone); a quicker
        // climb rustles quicker in step (rustleGap)
        if (this.treeClimbAudioTimer <= 0) {
          sound.playTreeClimb();
          this.treeClimbAudioTimer = rustleGap(nearTreeVine, Math.random());
        }
      } else if (this.input.state.down) {
        p.y = Math.min(nearTreeVine.bottomY + 4, p.y + climbV * dt);
        if (this.treeClimbAudioTimer <= 0) {
          sound.playTreeClimb();
          this.treeClimbAudioTimer = rustleGap(nearTreeVine, Math.random());
        }
      }
      // (a catch from the air: the fall or rise he had runs into the climb's own pace instead of stopping dead)
      if (!was.on) settleCarry(this.vineSettle, 0, p.y - was.y - was.vy * dt, 0, was.vy, 0, (p.y - was.y) / dt);

      // (a field vine whose span he has climbed out of lets go: a short one runs out under a long one, vineField.ts keepHands)
      if (this.hands) {
        const kept = keepHands(this.hands, p.y);
        if (kept) {
          this.hands = kept;
          nearTreeVine = kept.a;
          const kx = p.x;
          p.x = handsX(kept);
          settleCarry(this.vineSettle, p.x - kx, 0);
          p.climbPair = kept.b ? Math.abs(kept.b.x - kept.a.x) : 0;
        }
      }
      // Natural Exit A: Reached the Top of the Tree -> Vault onto Branch Platform! (not under a shut gate's bough: fieldPlay.ts, it is
      // no footing until its fruit is freed, so the climb stops at the top)
      if (p.y <= nearTreeVine.topY + 12 && (this.input.state.up || this.climbAssist > 0 || this.input.state.jumpPressed || this.input.state.left || this.input.state.right) && !nearTreeVine.ends && !this.field?.blocksTop(nearTreeVine)) {
        p.climbing = false;
        this.vineCooldownTimer = 0.35;
        this.lastReleasedVineId = nearTreeVine.id;
        const vaultLean = this.input.state.jumpPressed ? this.input.state.jumpLean ?? 0 : 0;
        this.input.state.jumpPressed = false;
        // (the climb's own pace this frame, before the vault lifts him to its start: the drawn Pokey rolls on from both, vineFeel.ts)
        const climbVy = (p.y - was.y) / dt;
        const y0 = p.y;
        p.y = nearTreeVine.topY - VAULT.over;
        p.vy = -VAULT.up;
        // (with only up held, toward the side with more ledge at the top: he used to vault the way he faced, and walking back to a trunk
        // (4-3's, after the water threw him back) he faced away from the shelf and vaulted off its short end)
        // (a ledge on one side only and nothing to catch on the other: to the ledge, whatever side he held since before the top. A thumb
        //  still running him left as the other flicked up, or one that leaned as it climbed, threw him off the bare side: ENG-VAULT. A push
        //  or a flick that way made right here is meant, and takes him there)
        p.vx = this.vaultDir(nearTreeVine, p.facing, vaultLean) * VAULT.out;
        settleCarry(this.vineSettle, 0, p.y - y0, 0, climbVy, p.vx, p.vy);
        p.grounded = true;
        p.jumpsLeft = 2;
        sound.playJump();
        this.spawnSparkBurst(p.x, p.y, '#34d399');
      }
      // Natural Exit B: Reached the Ground -> Step off smoothly!
      else if (p.y >= nearTreeVine.bottomY - 8 && this.input.state.down) {
        p.climbing = false;
        this.vineCooldownTimer = 0.30;
        this.lastReleasedVineId = nearTreeVine.id;
        p.grounded = true;
        p.vy = 0;
      }
      // Natural Exit C: Deliberate Jump off Tree Trunk!
      // (ENG-W6HERD: a `step` vine, and no room to land where he leaps: the flick takes him on up it: vineTop.ts stepOff)
      else if (this.input.state.jumpPressed && nearTreeVine.step && stepOff(nearTreeVine, this.platforms, this.leapDir(p.facing) as 1 | -1, p.y) === 'up') {
        this.input.state.jumpPressed = false;
        this.climbAssist = 0.5;
      }
      else if (this.input.state.jumpPressed) {
        p.climbing = false;
        this.input.state.jumpPressed = false;
        this.vineCooldownTimer = 0.42; // Prevent immediate re-grab!
        this.lastReleasedVineId = nearTreeVine.id;

        // (the way a leaning flick leaned first: leapDir)
        const jumpDir = this.leapDir(p.facing);
        p.facing = jumpDir as 1 | -1;
        // (ENG-W6HERD: off a `step` vine toward a ledge beside him he steps on to it: vineTop.ts stepOff)
        const step = nearTreeVine.step ? stepOff(nearTreeVine, this.platforms, jumpDir as 1 | -1, p.y) : null;
        p.vx = step && step !== 'up' ? step.vx : jumpDir * 330;
        p.vy = step && step !== 'up' ? step.vy : -PHYS.treeLeapV;
        this.launched = true;
        p.jumpsLeft = 2; // Gives double-jump in air for full player control!
        p.isDoubleJumping = false;
        p.somersaultAngle = 0;
        p.squashX = 0.8;
        p.squashY = 1.3;

        sound.playJump();
        this.spawnSparkBurst(p.x, p.y, '#34d399');
      }
      // Natural Exit D: Steer away with Left / Right (held on purpose) -> Natural graceful hop off trunk!
      else if (this.climbSideTimer >= (this.input.source === 'keys' ? 0.2 : 0.35)) {
        const steerDir = this.input.state.left ? -1 : 1;
        p.climbing = false;
        this.vineCooldownTimer = 0.35;
        this.lastReleasedVineId = nearTreeVine.id;
        p.facing = steerDir;
        p.vx = steerDir * 240;
        p.vy = -PHYS.treeHopV;
        this.launched = true;
        p.jumpsLeft = 2;
        sound.playJump();
      }
      if (p.climbing) climbEnd(this.vineSettle, p.x, p.y);
      this.climbHeld = { side: this.heldSide(), n: this.input.sidePresses ?? 0 };
    } else {
      if (p.climbing && !nearTreeVine) {
        p.climbing = false;
      }

      // 2. SWINGING LIANA LOGIC (Chasms & ravines)
      if (
        nearSwingVine &&
        !p.isVineSwinging &&
        !p.grounded &&
        (this.input.state.up || Math.abs(p.vx) > 25 || this.input.state.left || this.input.state.right) &&
        (this.vineCooldownTimer <= 0 || nearSwingVine.id !== this.lastReleasedVineId)
      ) {
        p.isVineSwinging = true;
        p.climbing = false;
        p.swingVineId = nearSwingVine.id;
        this.statSwings++;
        this.sweetSnap = null;
        this.swingLeapWait = 0;
        {
          const sw = swingGrab({ x: p.x, y: p.y, vx: p.vx, vy: p.vy }, nearSwingVine, this.vineClock);
          p.swingLength = sw.len;
          p.swingAngle = sw.angle;
          p.swingAngularVelocity = sw.omega;
        }
        p.jumpsLeft = 2;
        p.isDoubleJumping = false;
        p.somersaultAngle = 0;
        this.swingGrace = 0.25;
        this.swingDownHeld = { dir: 0, t: 0 };
        this.input.state.jumpPressed = false;
        this.jumpBufferTimer = 0;
        sound.playVineGrab();
      }

      if (p.isVineSwinging && nearSwingVine) {
        this.swingGrace = Math.max(0, this.swingGrace - dt);
        this.lineHeld = !!nearSwingVine.line;
        {
          const st = this.input.state;
          const dir = st.down ? (st.left ? -1 : st.right ? 1 : 0) : 0;
          // (only the time it is held against the swing counts, kept while the swing comes back its way: a thumb pumping the swing
          // turns round with it every stroke and starts again, a thumb holding to get off adds up over a swing or so)
          const against = dir !== 0 && dir !== Math.sign(p.swingAngularVelocity || 0);
          this.swingDownHeld = dir !== 0 && dir === this.swingDownHeld.dir ? { dir, t: this.swingDownHeld.t + (against ? dt : 0) } : { dir, t: 0 };
        }
        if (this.swingGrace > 0) this.input.state.jumpPressed = false;
        p.grounded = false;
        p.somersaultAngle = 0;
        p.jumpsLeft = 2;

        {
          // (the vine's own clock, a frame ago: the step moves it on to now, and the vine is where its swing puts it)
          const sw: SwingState = { angle: p.swingAngle || 0, omega: p.swingAngularVelocity || 0, len: p.swingLength || 100, t: this.vineClock - dt, amp: vineAmp(nearSwingVine) };
          if (this.input.state.right) p.facing = 1;
          if (this.input.state.left) p.facing = -1;
          // the self-swing (physics.ts TIMED): the vine swings itself at a steady height and rhythm; holding a direction only turns
          // him to face the way he will let go, up and down climb, and the only choice is when. A glint shows the sweet spot for letting go.
          const climb = nearSwingVine.roof?.holds ? 0 : this.input.state.up ? -1 : this.input.state.down ? 1 : 0; // (ENG-W6LEAF: a tug is no climb)
          const hold0 = sw.len;
          const r = swingStep(sw, nearSwingVine, dt, p.facing, climb);
          const sweet = inSweetSpot(sw, p.facing);
          // (with the vine's own swing, `amp`: a press a beat late leaps from this, and timedLaunch reads the swing it was on. Without it
          // the leap off a liana narrowed by its neighbour (a chain's, swingSetup's) was thrown as off the engine's full swing, a third
          // short: 1-6's chain, the kid's late press off its last liana fell short into the hollow, vx 426 where the release checks fly 520,
          // ENG-16E R-165.246)
          if (sweet) this.sweetSnap = { angle: sw.angle, omega: sw.omega, len: sw.len, amp: sw.amp, dir: p.facing, at: this.gameTime };
          // a press a beat early waits for the sweet spot, then lets go (physics.ts RELEASE)
          if (this.swingLeapWait > 0) {
            this.swingLeapWait -= dt;
            if (sweet || this.swingLeapWait <= 0) {
              this.swingLeapWait = -1; // (-1: this press has waited already, so it lets go now whatever the swing is doing)
              this.input.state.jumpPressed = true;
            }
          }
          // the glow and its glints say "let go now": the sweet spot, or over a log river only when a let-go now comes down on a log or
          // the bank ahead (letGoCue.ts, R-165.289: 2-4's "Let go when it's under you"); display only, the press is played as above
          const cue = !nearSwingVine.roof && this.letGoNow(nearSwingVine, sw, p.facing, sweet, sw.len !== hold0); // (ENG-W6LEAF: a vine that hangs still has no moment to show)
          // (it eases in; over a river it goes out the frame the moment passes, never fading over the water: World 1's still fades)
          this.sweetGlow = !cue && this.cueOverRiver ? 0 : this.sweetGlow + ((cue ? 1 : 0) - this.sweetGlow) * Math.min(1, dt * 14);
          this.sweetGlint -= dt;
          if (cue && this.sweetGlint <= 0) {
            this.sweetGlint = 0.14;
            this.spawnSparkBurst(r.x - Math.sin(sw.angle) * VINE_HANG, r.y - Math.cos(sw.angle) * VINE_HANG, '#fde68a');
          }
          p.swingAngle = sw.angle;
          p.swingAngularVelocity = sw.omega;
          p.swingLength = sw.len;
          p.x = r.x;
          p.y = r.y;
          p.vx = r.vx;
          p.vy = r.vy;
          nearSwingVine.swingAngle = sw.angle;
        }

        // (ENG-W6LEAF: while its leaf opens, and in the pull together, roofLeaf.ts, the vine keeps him and a flick is a tug; one it kept lets go when it is open)
        if (nearSwingVine.roof?.go) { nearSwingVine.roof.go = false; this.input.state.jumpPressed = true; }
        if (nearSwingVine.roof?.holds) { if (this.input.state.jumpPressed) nearSwingVine.roof.tugs++; this.input.state.jumpPressed = false; }
        // (ENG-W5E: a silk line lets go by itself, straight down, and a flick on it only lets go: w5Pads.ts SILK)
        else if (nearSwingVine.slip && this.w5?.web?.letsGo(nearSwingVine, this.input.state.jumpPressed)) {
          Object.assign(p, { isVineSwinging: false, vx: 0, vy: 60, jumpsLeft: 0 });
          this.input.state.jumpPressed = false;
          this.vineCooldownTimer = 0.5;
          this.swungOff = this.lastReleasedVineId = nearSwingVine.id;
          sound.playWhoosh();
        }
        // --- NATURAL SWING EXIT 1: DROP / LET GO (Holding Down + Jump, or Down at low speed) ---
        else if (this.input.state.down && this.input.state.jumpPressed) {
          p.isVineSwinging = false;
          this.input.state.jumpPressed = false;
          this.vineCooldownTimer = 0.45; // Prevent re-grab!
          this.swungOff = nearSwingVine.id;
          this.lastReleasedVineId = nearSwingVine.id;

          const dropDir = this.input.state.left ? -1 : this.input.state.right ? 1 : p.facing;
          p.facing = dropDir as 1 | -1;
          p.vx = dropDir * 140;
          p.vy = 80;
          p.jumpsLeft = 2;
        }
        // --- NATURAL SWING EXIT 2: HEROIC TARZAN LEAP (Jump button Pressed) ---
        // (a press a beat before the sweet spot is held until he reaches it, below)
        else if (this.input.state.jumpPressed && !this.holdLeapForSweet(this.leapDir(p.facing))) {
          p.isVineSwinging = false;
          this.input.state.jumpPressed = false;
          this.vineCooldownTimer = 0.50; // Guaranteed window to fly free from the vine!
          this.swungOff = nearSwingVine.id;
          this.lastReleasedVineId = nearSwingVine.id;

          // the way a leaning flick leaned, then the held steer, then (refined) the way he faces, toward the next vine (the swing's side
          // threw testers backward); the old rules fall back to the side of the swing he is on
          const releaseDir = this.leapDir(
            this.refined ? p.facing : (Math.sin(p.swingAngle) > 0.05 ? 1 : Math.sin(p.swingAngle) < -0.05 ? -1 : p.facing),
          );

          p.facing = releaseDir as 1 | -1;
          // Forward boost + heroic upward arc (capped so a big swing cannot rocket you off the map)
          {
            // let go in the sweet spot: the leap toward the next vine. Anywhere else he flies off the way the vine was carrying him.
            const sw = { angle: p.swingAngle || 0, omega: p.swingAngularVelocity || 0, len: p.swingLength || 100, amp: vineAmp(nearSwingVine) };
            // a press a beat after the sweet spot, while still out in front (the forward end of the swing): the leap it would have given
            const snap = this.sweetSnap;
            const call = releaseCall(sw, releaseDir as 1 | -1, snap && snap.dir === releaseDir ? this.gameTime - snap.at : Infinity);
            const l = timedLaunch(call === 'late' && snap ? snap : sw, releaseDir as 1 | -1, this.input.state.jumpLean === releaseDir);
            p.vx = l.vx;
            p.vy = l.vy;
            this.launched = l.sweet;
            this.swingLeapWait = 0;
            this.sweetSnap = null;
          }
          p.jumpsLeft = 2; // Full air control - player can double jump mid-air!
          p.isDoubleJumping = false;
          p.somersaultAngle = 0;
          p.squashX = 0.72;
          p.squashY = 1.38;

          sound.playJump();
          this.spawnSparkBurst(p.x, p.y, '#34d399');
        }
        // --- NATURAL SWING EXIT 3: AUTOMATIC PLATFORM LANDING ---
        // (only when he plausibly wants off: swingLanding. On 1-6, climbing down a liana lowered his feet past the corner of the ledge
        // beside it, and it set him down there in the middle of a pump, which read as the vine letting go, QA 2026-10-26)
        else {
          const steer = this.input.state.right ? 1 : this.input.state.left ? -1 : 0;
          const hands = { steer: steer as -1 | 0 | 1, down: this.input.state.down, held: this.swingDownHeld.t };
          for (const plat of this.platforms) {
            if (p.x >= plat.x - 10 && p.x <= plat.x + plat.width + 10 && p.vy >= 0 && p.y < plat.y + 14 && p.y > plat.y - SWING_LAND.reach) {
              const how = swingLanding({ angle: p.swingAngle || 0, omega: p.swingAngularVelocity || 0, amp: vineAmp(nearSwingVine) }, nearSwingVine.x, plat, hands, p.y - plat.y);
              if (how === 'step') {
                // down and toward a ledge just below his feet: he steps off and drops onto it
                p.isVineSwinging = false;
                p.vx = (plat.x + plat.width / 2 < nearSwingVine.x ? -1 : 1) * 140;
                p.vy = 40;
                this.vineCooldownTimer = 0.40;
                this.lastReleasedVineId = nearSwingVine.id;
                break;
              }
              if (how === 'land') {
                p.isVineSwinging = false;
                p.grounded = true;
                p.y = plat.y;
                p.vy = 0;
                // (on the ledge, not on the 10 px of air beside it, and not carried straight back off the edge he just reached)
                if (p.x < plat.x + 6 || p.x > plat.x + plat.width - 6) {
                  p.x = Math.max(plat.x + 6, Math.min(plat.x + plat.width - 6, p.x));
                  const off = p.x < plat.x + plat.width / 2 ? -1 : 1;
                  if (Math.sign(p.vx) === off) p.vx = 0;
                }
                this.vineCooldownTimer = 0.40;
                this.lastReleasedVineId = nearSwingVine.id;
                this.spawnJumpDust(p.x, p.y);
                break;
              }
            }
          }
        }
      } else {
        if (p.isVineSwinging) {
          p.isVineSwinging = false;
        }

        // THE MOSS SLIDE (mossSlide.ts): on a moss run the ground gives the speed; left and right do nothing on a slope, a tap jumps
        if (this.mossRide && !this.mossRideHere()) this.mossRide = null;
        if (this.mossRide) this.mossFrame(dt);
        else {
        // --- Standard Ground / Aerial Movement ---
        if ((this.input.state.down || this.pullDuck.t >= 0) && p.grounded && !this.w5?.rude?.ownDuck) {
          p.ducking = true;
          if (Math.abs(p.vx) <= PHYS.groundDec * dt) p.vx = 0;
          else p.vx -= Math.sign(p.vx) * PHYS.groundDec * dt;
        } else {
          p.ducking = !!this.w5?.rude?.creeping || (p.grounded && this.pieces.some((q) => q.ducksHim?.())); // (ENG-W5G: under a World 5 cloth he creeps, low: the only floor creep there is; or a piece has him duck by himself: 7-4's first club)

          // the fog only decides the take-off: awake when he leaves the ground means the whole flight is awake (so a cloud that wakes
          // mid-jump can never drop him into the gap; it only weighs on jumps that start inside it)
          if (p.grounded) this.flightClear = this.drowsy <= 0;
          const sleepy = this.drowsy > 0 && !(this.flightClear && !p.grounded);
          const speedMult = (p.activePowerUp === 'speed' ? 1.4 : 1.0) * (this.slowTimer > 0 ? 0.45 : 1) * (sleepy ? drowsySpeed(this.drowsy) : 1) * this.dragSpeed;
          let maxSpeed = PHYS.maxRun * speedMult * this.attackMoveMul();
          const steer = this.inputGrace > 0 || this.w5Looks || this.offTop?.held ? 0 : this.input.state.left ? -1 : this.input.state.right ? 1 : 0;
          // touch jump help: a second jump taken with nothing steering pushes him forward until he lands or the thumb takes over
          let dir: -1 | 0 | 1 = steer;
          let leaning = false;
          // (with Jump help off only a slanted standing flick's carry runs: CT-27)
          if ((this.touchHelp() === 'off' && this.airDrive.drive === 0) || p.grounded) {
            if (p.grounded) this.airDrive = newAirDrive();
          } else if (this.inputGrace <= 0) {
            dir = airCarry(this.airDrive, steer, this.input.state.down);
            leaning = this.airDrive.lean && steer === 0;
            // (a flick's push onto a narrow top ends over it)
            if (leaning && this.airDrive.to !== undefined) {
              p.vx = pushTo(p.vx, p.x, this.airDrive.drive, this.airDrive.to);
              if (p.vx === 0 && (this.airDrive.to - p.x) * this.airDrive.drive <= 0.5) dir = 0;
            }
          }
          // that push is gentler than a run, so a double jump does not fly off a small platform
          if (leaning) maxSpeed *= LEAN_SPEED;
          if (dir !== 0) {
            if (!this.facingLocked()) p.facing = dir as 1 | -1;
            const reversing = Math.sign(p.vx) === -dir && Math.abs(p.vx) > 20;
            const acc = (p.grounded ? PHYS.groundAcc : PHYS.airAcc) * speedMult + (reversing ? (p.grounded ? PHYS.turnBonus : PHYS.airTurn) : 0);
            if (dir * p.vx < maxSpeed) {
              p.vx += dir * acc * dt;
              if (dir * p.vx > maxSpeed) p.vx = dir * maxSpeed;
            } else {
              // launched faster than run speed (vine release, bounce): bleed off gently (never a throw off the moss: its speed is his)
              // (ENG-SWIM: nor a leap out of the water: he comes back in at the speed he left it)
              if (!((this.mossCarry || p.leapt !== undefined) && !p.grounded && Math.sign(p.vx) === dir)) p.vx -= dir * (this.atk && p.grounded ? PHYS.groundDec : PHYS.airDec) * dt;
            }
          } else {
            // refined controls: a finger lifted in mid-air no longer brakes him (holding down still does). Nor does one lifted on the frame
            // he takes off: a one-thumb flick lifts at once, and when the lift beat the frame, ground braking ran before the jump below and
            // took 113 px/s off the take-off, so the same running jump carried 93 px or 178 px by luck (polish report CT-1, touchRig.test.ts)
            const takeOff = p.grounded && this.input.state.jumpPressed;
            const dec = p.grounded ? (takeOff ? 0 : PHYS.groundDec) : this.refined && !this.input.state.down ? 0 : PHYS.airStop;
            if (Math.abs(p.vx) <= dec * dt) p.vx = 0;
            else p.vx -= Math.sign(p.vx) * dec * dt;
            // standing still past the end of a ledge: drawn a small step back, so no more than about a quarter of him is over the air (EDGE)
            if (p.vx === 0 && !takeOff && !this.atk) this.edgeTarget = this.edgeOffset();
          }
        }
        // (where he is drawn eases to that step back while he stands there, and back onto his footing within a few frames when he moves)
        {
          const cur = p.drawDx ?? 0;
          const rate = (this.edgeTarget !== 0 ? EDGE.stepV : EDGE.snapV) * dt;
          const d = this.edgeTarget - cur;
          p.drawDx = Math.abs(d) <= rate ? this.edgeTarget : cur + Math.sign(d) * rate;
          p.teeter = this.edgeTarget !== 0 && Math.abs(this.edgeTarget - p.drawDx) < 1 ? (this.edgeTarget < 0 ? 1 : -1) : 0;
          p.edgeSide = this.edgeTarget === 0 ? 0 : this.edgeTarget < 0 ? 1 : -1;
          this.edgeTarget = 0;
        }

        const assist = this.assistNow();
        if (p.grounded) {
          // (133 ms on Normal, 167 on Easy, on every stage; the early-stage help adds on top: physics.ts FORGIVE)
          // (and a hair over, so a press on the frame that reaches it, 4 frames at 30 fps for 133 ms, still counts)
          this.coyoteTimer = this.forgive.coyote + ASSIST.coyote * assist + 0.001;
          this.lipY = p.y;
        } else {
          this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
        }

        if (this.jumpBufferTimer > 0) {
          this.jumpBufferTimer -= dt;
        }

        if (this.input.state.jumpPressed) {
          if (p.grounded || this.coyoteTimer > 0) {
            this.groundJump();
          } else if (p.jumpsLeft > 0 && !p.climbing) {
            p.vy = secondJumpV(p.vy, PHYS.doubleV * (1 + ASSIST.doubleJump * assist) * (this.flightClear ? 1 : drowsyJump(this.drowsy)) * this.dragJump);
            p.jumpsLeft = 0;
            p.isDoubleJumping = true;
            recorder.moveOnce('double', p.x);
            p.somersaultAngle = 0;
            this.jumpBufferTimer = 0;
            this.input.state.jumpPressed = false;
            p.squashX = 0.80;
            p.squashY = 1.32;
            this.takeOff(true);
            sound.playDoubleJump();
            this.spawnDoubleJumpBurst(p.x, p.y);
          } else {
            this.jumpBufferTimer = this.forgive.buffer + ASSIST.buffer * assist;
            this.input.state.jumpPressed = false;
          }
        }

        if (p.isDoubleJumping) {
          p.somersaultAngle += p.facing * dt * 14;
        }

        // Variable jump height: releasing early cuts the ascent (tap = hop, hold = full)
        if (p.vy >= 0) this.launched = false;
        // (off the moss: cut to the slide's own upward speed plus the hop, never under the throw itself)
        if (!this.input.state.jumpHeld && p.vy < -PHYS.cutV + this.mossThrowVy && !this.launched) {
          p.vy = -PHYS.cutV + this.mossThrowVy;
        }

        // Gravity: lighter going up, heavier coming down, a touch of hang at the apex
        let gravity = p.vy < 0 ? PHYS.gravUp : PHYS.gravDown;
        if (Math.abs(p.vy) < 90 && this.input.state.jumpHeld) gravity *= 0.72;
        p.vy += gravity * dt;
        if (p.vy > PHYS.maxFall) p.vy = PHYS.maxFall;
        // Leaf Glide: holding Jump while falling opens the leaf and slows the fall (warm air lifts it: World 9's vents, World 4's updrafts,
        // and a piece's rising air, 4-6's wake, pieces/divePiece.ts lifts)
        const lift = (this.currentStage.config.worldIndex === 9 && ventLift(this.currentStage.zones, p.x, p.y - 32, this.gameTime)) || !!this.w4?.inUpdraft(p.x, p.y - 32) || piecesLift(this.pieces, p.x, p.y - 32);
        // (pouring water folds the leaf: World 4's falls cannot be glided through, w4Play.ts inPour)
        const glideCap = glideStep(this.glide, { has: !this.pieces.some((q) => q.noLeaf?.()) /* (ENG-W5D) */ && this.skills.has('glide') && !this.handsFull /* (ENG-W6LEAF) */ && p.leapt === undefined /* (ENG-SWIM: a leap out of the water is a leap: a thumb left up on the glass opened the leaf over it; his second flick opens it) */ && !this.w4?.inPour(p.x, p.y) && !this.kit?.holding, airborne: !p.grounded && !p.climbing, held: this.input.state.jumpHeld, vy: p.vy, lift }, dt);
        p.vy = glideBrake(p.vy, glideCap, dt);
        // (riding it: the camera keeps his own height from then until he is down or holds on, updateCamera's `riding`: the hop rule's
        //  return after a ride, the view sinking faster than his leaf, put his head over the clear view)
        if (lift && this.glide.on) this.airRide = 1;
        if (lift && this.glide.on) {
          p.vy = glideLift(p.vy, dt);
          if (!this.zoneHinted.lift) {
            this.zoneHinted.lift = true;
            // (warm air is taught in Dot's bubble by 4-7's own line)
          }
        }
        // (the glide-in: held gliding for him, at the leaf's speed, drifting on the gust lane, until his first touch or his landing)
        if (this.arriving) {
          this.glide.on = true;
          p.vy = Math.min(p.vy, GLIDE.fallSpeed);
          p.vx = this.arriving.vx;
        }
        this.glideOpen += ((this.glide.on ? 1 : 0) - this.glideOpen) * Math.min(1, dt * 16);
        if (this.glide.on) this.statGlideSec += dt;
        if (p.grounded) this.glideOpen = 0;

        const x0 = p.x;
        p.x += (p.vx + this.windV + this.bossShove + this.bossGust) * dt;
        p.y += p.vy * dt;
        // (a shut fig gate is wood from every side: its end a wall, its underside a head stop; fieldPlay.ts lid)
        this.field?.lid(p, dt, x0);
        if (this.roofs.length) roofHold(p, this.roofs, x0, p.y - p.vy * dt);
        }
      }
    }

      // Walk cycle animation
      if (p.grounded && Math.abs(p.vx) > 10) {
        p.walkCycle += Math.abs(p.vx) * dt * 0.08;
      }

      // Clamp horizontal level bounds (safely stops player right at the victory shrine altar)
      // (the walls are the travel mode's: a run stops just past its shrine, a climb at the level's sides, stageModes.ts bounds)
      p.x = Math.max(this.walls.minX, Math.min(this.walls.maxX, p.x));

      // --- Solid ground blocks: walls you cannot walk through (Mario-style) ---
      p.pushing = false;
      let wallSide = 0;
      let wallTop: Platform | null = null;
      // (ENG-SWIM: in open water the roots and banks are swimStep's own: he lies along the water, he does not stand in it)
      const openSwim = !!p.swim?.open;
      if (!p.climbing && !p.isVineSwinging && !p.hanging && !this.mossRide && !openSwim) {
        const half = 19;
        const prevX = p.x - (p.vx + this.windV + this.bossShove + this.bossGust) * dt;
        // (which way his thumb presses, for the lip of the floor he has just left, below)
        const thumb = this.input.state.left ? -1 : this.input.state.right ? 1 : 0;
        for (const plat of this.platforms) {
          if (plat.broken || plat.type !== 'solid' || plat.height < WALL_H) continue;
          // (not when he stands on it or above its top, nor when he is wholly under it: a boulder up on a shelf, World 4, is no wall to him
          // on the ground under the shelf, and he cannot push it from below)
          // (shut mud under a roof is shut all the way up through that roof: rock lets him up from below, and he went over the mud inside it. ENG-W6MUD)
          const shut = plat.mud?.over !== undefined && p.y > plat.mud.over && p.y - p.height < plat.y + plat.height;
          if (!shut && !blockBeside(p.y, p.height, plat)) continue;
          if (p.x + half <= plat.x || p.x - half >= plat.x + plat.width) continue;
          // (falling at full speed his feet go from over the top to under the hoist's reach in one step. A few px over the end he is not on
          //  the top, and he was not wholly outside the step before either: he went in, down through the rock, and lost a life. ENG-BOTS2, 12-27.
          //  From there on the end he came down over is outside; whoever does not press in falls on as ever)
          const over = p.x < plat.x + plat.width / 2 ? -1 : 1, inBy = over < 0 ? p.x + half - plat.x : plat.x + plat.width - (p.x - half);
          const slip = this.slipId === plat.id && this.slipSide === over && inBy <= LIP_IN && (!this.stepHelp || p.y > plat.y + this.forgive.mantle) && (p.x - prevX) * over < 0;
          // (told only now, for the next step: in this one the landing help, below, may still set him on the top, as it always did)
          if (!shut && p.vy > 0 && p.y - p.vy * dt <= plat.y + 6 && inBy <= LIP_IN) { this.slipId = plat.id; this.slipSide = over; }
          const fromLeft = prevX + half <= plat.x + 2 || (slip && over < 0);
          const fromRight = prevX - half >= plat.x + plat.width - 2 || (slip && over > 0);
          // World 5: a body a little way over the edge already (he came over the corner in the air, a foot short of standing) with his
          // feet just under the top is at the lip too. He used to slide down inside the face to the foot of it
          // (never the floor he has just left by that end while he goes on away from it: walked or hopped off its end, his feet are just
          //  under its top with his body still over the corner for a frame or two, and the hoist put him back on the lip, every other frame
          //  for as long as he went on; ENG-39B, 40 s at the bank's lip on the lane toy carrying the pup, ENG-LIP. Away is his own speed
          //  against that floor (p.vx less the carry it gave him as he left: a floor that moves on under a still sloth is not him going),
          //  and a thumb pressed back toward it still takes the lip: he slid a pixel off its end, turning back)
          const rel = this.leftFloorId === plat.id ? p.vx - this.leftFloorVx : 0;
          const lipL = !shut && this.stepHelp && !fromLeft && !fromRight && p.x + half - plat.x <= LIP_IN && p.x < plat.x + plat.width / 2 && !(rel < 0 && thumb !== 1);
          const lipR = !shut && this.stepHelp && !fromLeft && !fromRight && plat.x + plat.width - (p.x - half) <= LIP_IN && p.x >= plat.x + plat.width / 2 && !(rel > 0 && thumb !== -1);
          if (!fromLeft && !fromRight && !lipL && !lipR) continue;
          // (only a lip with room above it to stand: a gate's door has its wall standing on it, and hoisted onto the door's top she was
          // pushed back off by the wall, dropped and hoisted again, frame after frame, held in the air beside the Butler's arch in 5-M's
          // tea room till she slid into the floor: Matt, 2026-10-31. Such a lip is part of one wall)
          if (!shut && p.y <= plat.y + this.forgive.mantle && p.vy >= -120 && lipHasRoom(this.platforms, plat, fromLeft || lipL ? -1 : 1, p.height)) {
            // caught the lip of the ledge: hoist up onto it
            p.y = plat.y;
            p.vy = 0;
            // World 5: and far enough onto it to stand. Hoisted with only a pixel or two of him over the edge, the floor check (a foot on
            // it, about 8 px) never took him, so he hung in the air at the corner, dropped and was hoisted again, frame after frame, or
            // slid down inside the face: QA's sideways player at the soft pits' lips of 5-3, 5-4 and 5-5 "ends up hanging on its side"
            // (v198). Now the hoist puts a foot on the ledge, and he stands there.
            if (this.stepHelp) p.x = fromLeft || lipL ? Math.max(p.x, plat.x - half + LIP_IN) : Math.min(p.x, plat.x + plat.width + half - LIP_IN);
            continue;
          }
          if (lipL || lipR) continue;
          // a hollow log (protoStage.ts): walking into it pushes it along, slower than a walk
          if (plat.push && p.grounded && ((fromLeft && this.input.state.right) || (fromRight && this.input.state.left))) {
            const dir = fromLeft ? 1 : -1;
            p.pushing = true;
            const nx = Math.max(plat.push.min, Math.min(plat.push.max - plat.width, plat.x + dir * PUSH_SPEED * dt));
            if (nx !== plat.x) {
              plat.x = nx;
              // a log that was standing still gives a wooden knock as it starts to roll; then the bark scrapes along
              if (this.gameTime - (this.protoScene.movedAt.get(plat.id) ?? -9) > 0.5) sound.playLog();
              this.protoScene.movedAt.set(plat.id, this.gameTime);
              this.pushSoundT -= dt;
              if (this.pushSoundT <= 0) {
                this.pushSoundT = 0.28;
                sound.playTreeClimb();
                this.spawnJumpDust(fromLeft ? plat.x + plat.width - 6 : plat.x + 6, plat.y + plat.height);
              }
            }
            p.x = fromLeft ? plat.x - half : plat.x + plat.width + half;
            p.vx = dir * Math.min(Math.abs(p.vx), PUSH_SPEED);
            continue;
          }
          // (soft mud: his feet down and his thumb into it, he digs; softMud.ts, pieces/mudPiece.ts, ENG-W6MUD)
          if (plat.mud && p.grounded && thumb === (fromLeft ? 1 : -1)) { p.pushing = true; plat.mud.push = thumb; }
          if (plat.lean && p.grounded && thumb === (fromLeft ? 1 : -1)) { p.pushing = true; plat.lean.push = thumb; } // (a roller: his shoulder to it; roller.ts, ENG-W6HERD)
          p.x = fromLeft ? plat.x - half : plat.x + plat.width + half;
          if (fromLeft && p.vx > 0) p.vx = 0;
          if (fromRight && p.vx < 0) p.vx = 0;
          // in the air below the lip: he cannot hold on, so he is drawn a little off the face (wallOff), not with a paw on it
          if (!p.grounded) { wallSide = fromLeft ? 1 : -1; wallTop = plat; }
        }
      } else this.leftFloorId = this.slipId = -1; // (a climb, a hang or a swing: he has not just left a floor)
      // THE ROCK UNDER A RUN (mossBody.ts): what a run draws as rock is rock to him from the side and from below, as a wall is
      if (this.mossFaceList.length) this.mossBodyHold(p.y - p.vy * dt);
      if (this.pieces.length) for (const q of this.pieces) q.rock?.(this.pieceHost); // (ENG-W6LIGHTS: a ceiling that stops his head)
      // World 5, by touch: jumping into a face carries him on into it until he is over its top, unless the thumb steers away. One thumb
      // steers to the face, lifts and flicks: the face stopped him dead, and with the thumb off the glass he rose past its top and came
      // straight back down beside it (QA v198: the same flick worked one try and not the next, by whether the thumb was still on).
      // Always on for touch, whatever the Jump help setting: it fixes that misread, it is not an extra (Matt, 2026-10-30: the options start off)
      if (wallSide !== 0 && this.stepHelp && this.input.source === 'gesture') {
        const steerNow = this.input.state.left ? -1 : this.input.state.right ? 1 : 0;
        if (steerNow !== -wallSide && !this.input.state.down) this.airDrive = { drive: wallSide as -1 | 1, lean: true, ...(wallTop ? this.narrowTop(wallTop, wallSide as -1 | 1) : {}) };
      }
      // (eased, so meeting a wall and leaving it never pops the drawing sideways)
      this.wallOff += (-wallSide * WALL_OFF - this.wallOff) * Math.min(1, dt * 18);
      // (Meeca: her frames reach past her body, so beside a wall face she is drawn out of it, never half in the dirt: meecaFaceDraw.ts)
      if (this.mc) {
        const want = p.climbing ? 0 : meecaFaceShift(p.x, p.y, p.height, p.facing, meecaReachNow(p, this.mc, this.kit, this.gameTime), this.platforms);
        this.meecaOff += (want - this.meecaOff) * Math.min(1, dt * 24);
      }

      // Mushrooms spring you up when you run into them, not only when you land on them
      if (!p.climbing && !p.isVineSwinging && !p.hanging) {
        for (const plat of this.platforms) {
          if (plat.type !== 'bouncy' || plat.broken) continue;
          if (p.x + 12 > plat.x && p.x - 12 < plat.x + plat.width && p.y > plat.y && p.y <= plat.y + plat.height + 8 && p.vy >= -100) {
            p.y = plat.y;
            this.bounceOff(plat);
            break;
          }
        }
      }

      // --- Platform Collisions (with generous edge forgiveness) ---
      // (the floor he stood on until now, and its carry: once he leaves it, its lip never takes him back while he goes on away, above)
      if (p.grounded) this.slipId = -1;
      if (p.grounded && this.standingOnId >= 0) { this.leftFloorId = this.standingOnId; this.leftFloorVx = this.carryVx; }
      const wasDown = p.grounded;
      p.grounded = false;
      this.standingOnId = -1;
      const assist = this.assistNow();
      const playerFeet = p.y;
      const playerPrevFeet = p.y - p.vy * dt;

      // every floor his feet meet this frame (in stage order)
      const onFloor = (plat: Platform) => {
        if (plat.broken) return false;
        // (climbing down a trunk goes down past the branch at its top and any ledge it passes: a floor met on the way used to catch his
        // feet each frame, so he could never climb down from the top. The trunk's foot is its own way off: Natural Exit B)
        if (p.climbing && this.input.state.down) return false;
        // a log is only there between its banks; the part hidden under a bank is not standable
        if (plat.type === 'drift' && plat.drift && (p.x < plat.drift.x0 || p.x > plat.drift.x1)) return false;
        // Check if player is horizontally within platform (generous width tolerance)
        // How far the player's CENTRE may hang past a ledge and still count as standing on it. It was 0.48 (21 px), which left
        // Pokey standing in mid-air with most of his body off the cliff. 0.26 (about 11 px) keeps a foot on the ledge.
        const side = plat.type === 'drift' ? DRIFT_CATCH.side + (this.easy ? DRIFT_CATCH.easySide : 0) : STAND_SIDE + ASSIST.landSide * assist;
        const catchDrop = plat.type === 'drift' ? DRIFT_CATCH.drop : 14 + ASSIST.catchDrop * assist;
        if (!(p.x + p.width * side > plat.x && p.x - p.width * side < plat.x + plat.width)) {
          // ledge-landing forgiveness (physics.ts FORGIVE.landPx, every stage): falling onto it from above, a foot that misses its edge
          // by a few px still lands, nudged on. Never for walking off an edge (his feet were not above its top) nor a drifting log
          // (but a log too on Easy: river.ts DRIFT_CATCH, LV-5)
          if ((plat.type === 'drift' && !this.easy) || !(playerPrevFeet < plat.y - 2)) return false;
          const missL = plat.x - (p.x + p.width * side);
          const missR = p.x - p.width * side - (plat.x + plat.width);
          // (and only for a jump carrying him toward it that fell a little short: a hop straight up beside a step is not caught here,
          // the step help is for that, STEP_UP, and World 5's stuck-helper waits for a player hopping in place)
          if (Math.max(missL, missR) > this.forgive.landPx || (missL > 0 ? p.vx : -p.vx) < 30) return false;
          // (nor on to the hidden top of a shut gate, as the hoist: there he stood in the stone over it and walked on through; ENG-STEPFOOT. A gate only: a flower's own bloom that has risen over
          //  its plank is no stone over it, and 5-8's planks caught him no more; REL-52)
          if (plat.shuts && !lipHasRoom(this.platforms, plat, missL > 0 ? -1 : 1, p.height)) return false;
          // (nor into a wall that stands right at that edge; a drifting log against its bank: as ever, he is held there)
          if (plat.type !== 'drift' && setInWall(this.platforms, p.x, missL > 0 ? p.x + missL + 1 : p.x - missR - 1, plat.y, p.height, this.forgive.mantle)) return false;
        }
        // Check landing from above
        if (p.vy >= 0 && playerPrevFeet <= plat.y + catchDrop && playerFeet >= plat.y) return true;
        // Meeca's stage: a thin log (no face to hoist up, LIP_CATCH) caught at the top of a jump with her feet just under its top and her
        // middle over it. QA 2026-10-31, the blind tester sideways: "level with the top of the log, then dropped through it", twice
        return !!this.mc && plat.height < WALL_H && plat.type === 'solid' && !p.climbing && p.vy >= -LIP_CATCH.v && playerFeet > plat.y && playerFeet <= plat.y + LIP_CATCH.px && p.x > plat.x + LIP_CATCH.inside && p.x < plat.x + plat.width - LIP_CATCH.inside;
      };
      const floors = (p.hanging || this.mossRide || openSwim ? [] : this.platforms).filter(onFloor);
      // (a shut fig gate's bough, met from over it: he lands on its drawn top, never through it; fieldPlay.ts footings)
      if (this.field && !p.hanging && !this.mossRide) for (const f of this.field.footings(p.x)) if (onFloor(f)) floors.push(f);
      // (a floor that meets a lip's undercut, carried to the rock's face at its top: he stands against the rock, mossBody.ts mossFills)
      if (!p.hanging && !this.mossRide) for (const m of this.mossFillList) if (!m.floor.broken && onFloor(m.fill)) floors.push(m.fill);
      // (the moss: caught on a run from the air, or walked into a slope from its ground end; a floor over it, or level with it, wins: at
      // a ground end the run hands him to its floor, and the moss there caught him straight back, every frame, mossSlide.ts mossLand)
      const mossNew = this.mossRide || this.mossThrown || p.hanging || p.climbing || p.isVineSwinging || !this.mossPaths.length ? null
        : mossLand(this.mossPaths, p.x - (p.vx + this.windV + this.bossShove + this.bossGust) * dt, playerPrevFeet, p.x, playerFeet, p.vx, p.vy, wasDown);
      if (mossNew && !floors.some((f) => f.y <= mossAt(this.mossPaths[mossNew.run], mossNew.s).y + 1)) {
        floors.length = 0;
        this.mossRide = mossNew;
      }
      // two at the same height (a basket flush on the path at its bottom stop): the one under his middle, a moving one first (lift.ts),
      // so a lift never rises without him
      const plat = pickFloor(floors, p.x, playerPrevFeet);
      if (plat && (plat.type !== 'drift' || this.easy)) {
        // (caught by the ledge-landing forgiveness: on with a foot, as far as the usual tolerance needs)
        const side = plat.type === 'drift' ? DRIFT_CATCH.side + DRIFT_CATCH.easySide : STAND_SIDE + ASSIST.landSide * assist;
        const missL = plat.x - (p.x + p.width * side);
        const missR = p.x - p.width * side - (plat.x + plat.width);
        if (missL >= 0) p.x += missL + 1;
        else if (missR >= 0) p.x -= missR + 1;
      }
      if (plat) {
        p.y = plat.y;
        const landV = p.vy; // how hard he came down: the squash below follows it
        p.vy = 0;
        p.grounded = true;
        this.standingOnId = plat.id;
        this.landedOn.id = plat.id;
        this.landedOn.t = this.gameTime;
        // (on a spire, a fall caught by a lower ring makes the crumbling ledges of the ring he fell from whole as he lands, each one that was
        //  broken with the regrow's spark: a miss there costs no life, so no set-back runs crumbledWhole; spire/ringFall.ts)
        if (this.spire) {
          for (const q of ringFallWhole(this.spire, this.ringStoodY, plat.y, this.platforms, p)) this.spawnSparkBurst(q.x + q.width * 0.5, q.y - 6, '#86efac');
          if (ringAt(this.spire, plat.y) !== null) this.ringStoodY = plat.y;
        }
        p.jumpsLeft = 2; // Restore double jump capability on landing
        p.isDoubleJumping = false;
        p.somersaultAngle = 0;

        // what the landing does to the floor, jump or no jump (audit A-04: a jump pressed just before landing used to skip these, so a
        // crumbling platform landed on that way never started to crumble)
        if (plat.type === 'fragile') {
          if (plat.fragileTimer === undefined) {
            // generous 1.1s before breaking (ruin tiles set their own; a creaky limb holds its world's `creak` s, gen2/creak.ts; a direct floor its
            // Floor.crumbleAfter, laid as Platform.hold, direct/lay.ts)
            plat.fragileTimer = plat.crumbleAfter ?? plat.creak ?? plat.hold ?? CRUMBLE_HOLD;
            // a boss's cracking ledge: Dot says so the first time he stands on one
            if (plat.crackFrom !== undefined && this.bossDef?.crackTip) this.bossCtx?.guide?.('crack', this.bossDef.crackTip);
            if (plat.crumbleAfter !== undefined && !this.zoneHinted.crumble) {
              this.zoneHinted.crumble = true;
              // (the crumble is taught by its lesson, in Dot's bubble)
            }
          }
        }
        // Bouncy mushroom: it always throws him (a jump pressed just before landing on it is used up by the bounce, never a weaker jump)
        if (plat.type === 'bouncy') {
          this.jumpBufferTimer = 0;
          this.bounceOff(plat);
        } else if (this.jumpBufferTimer > 0) {
          // Jump Buffering: a jump tapped just before landing leaves now, the same jump as one pressed standing here (webs, spores)
          this.groundJump();
        } else {
          // Squash on landing: a hop settles lightly, a long drop flattens him more
          if (p.squashY > 0.9) {
            const hard = Math.max(0, Math.min(1, landV / PHYS.maxFall));
            p.squashX = 1.1 + 0.15 * hard;
            p.squashY = 0.9 - 0.17 * hard;
          }
          // the dust he kicks up as he lands (none for a step down that hardly falls)
          if (landV > 260) this.spawnJumpDust(p.x, p.y, landV);
        }
      }

      if (this.mossRide) this.mossHold(mossNew === this.mossRide ? playerFeet - playerPrevFeet : 0);
      else p.sliding = undefined;
      this.mossThrown = false;
      if (p.grounded) { this.mossCarry = false; this.mossThrowVy = 0; }
      // (flung off the moss until he is down, holds on, opens the leaf or jumps again in the air)
      if (p.flung && (p.grounded || p.climbing || p.hanging || p.isVineSwinging || this.glide.on || p.isDoubleJumping)) p.flung = undefined;

      // calm water (swim.ts): in deep enough, he swims; it never costs a life
      this.swimCheck(dt);

      // (ground the gray stands over is none to come back to: noted, it was the last he stood on, and he lost every heart there in a second, 6-8's rising gray)
      if (this.ledges && p.grounded && !p.climbing && !this.openW?.grayAt(p.x, p.y)) this.ledges.stand(this.platforms.find((q) => q.id === this.standingOnId), p.x); // ENG-W5T
      // (Easy's soft falls: the last still ground he stood on; World 8 Normal's heart falls set him back there too)
      if ((this.softOn || this.currentStage.heartFalls?.length) && p.grounded && !p.climbing) {
        const g = this.platforms.find((q) => q.id === this.standingOnId);
        // (a narrow piece he only reached by falling more than 100 px, a pit's catch log or a low log under the road, is never where he is set
        // back: from there the way on can be out of reach, and he walked straight off it again, the red team's F10 on gen2 1-1 Roll A Easy)
        const prev = this.softAt;
        const fellOnto = !!prev && g && g.y > prev.y + 100 && g.width < 400 && !(prev.x >= g.x && prev.x <= g.x + g.width);
        if (g && g.type === 'solid' && !g.broken && !g.push && !g.chase && !g.mud && !g.lean && g.width >= 60 && !fellOnto && g.pit !== 'hurt') {
          // (a stage with hurt floors: a pillar, a piece with a mushroom on it and hurt floor on both sides, is never the put-back spot, and
          // on a ledge with a mushroom he is put back short of it, never inside the cap, which would throw him at once)
          const hs = this.currentStage.heartFalls, r = g.x + g.width;
          const cap = hs?.some((z) => z.y !== undefined) ? this.platforms.find((q) => q.type === 'bouncy' && q.x < r && q.x + q.width > g.x && Math.abs(q.y + q.height - g.y) < 30) : undefined;
          const [a, b] = !cap ? [g.x, r] : cap.x - g.x >= 60 ? [g.x, cap.x] : [cap.x + cap.width, r];
          if (!cap || !(hs!.some((z) => z.y !== undefined && Math.abs(z.x1 - g.x) < 3) && hs!.some((z) => z.y !== undefined && Math.abs(z.x0 - r) < 3))) this.softAt = { x: Math.max(a + 30, Math.min(b - 30, p.x)), y: g.y, x0: a, x1: b };
        }
        // (standing past a piece the help ladder counts resets it: one compare, helpLadder.ts stood)
        if (g && this.help) {
          this.help.stood(p);
          this.helpLinePast();
        }
      }
      // (a hollow's hurt floor, gen2: a heart-fall zone with a hurt line `y`; his feet reaching it inside the zone is the fall, AT the line:
      // within HURT_LINE_DEPTH under it, never every storey below a mid-tower bed)
      const hz = this.isGameOver ? undefined : this.currentStage.heartFalls?.find((z) => z.y !== undefined && p.x > z.x0 && p.x < z.x1 && p.y >= z.y - 1 && p.y <= z.y + HURT_LINE_DEPTH);
      if (hz) this.heartFall(hz);
      // (the water a stage draws, proto.water: a splash where he goes in, once, then the stage's own fall)
      const zone = this.proto?.water?.find((z) => p.x > z.x0 && p.x < z.x1);
      if (zone && this.splashedIn !== zone && !p.grounded && p.vy >= 0 && p.y > zone.y + 4 && p.y < zone.y + 120) {
        this.splashedIn = zone;
        this.spawnWaterSplash(p.x, zone.y, waterArt(zone.kind) === 'pit' && this.currentStage.config.worldIndex === 1);
        sound.playSplash(1);
      }
      if (this.splashedIn && (p.grounded || p.climbing || p.y < this.splashedIn.y - 30)) this.splashedIn = null;
      // (ENG-SWIM, ENG-W6A: gray water, or a clear one the mud has turned: a drop with a price like any other, openWater.ts GRAY_PRICE)
      const gray = this.isGameOver ? undefined : this.openW?.costs(p.x, p.y, !!p.swim || this.openW.wet);
      if (gray) {
        this.spawnWaterSplash(p.x, gray.y);
        sound.playSplash(0);
        this.addFloatingText('SPLASH!', p.x, gray.y - 40, '#7dd3fc');
        if (!this.pricedFall('water')) this.loseLife('water');
      }
      // Pits and water: falling below the surface costs a life (Mario-style)
      const waterY = this.currentStage.waterY;
      const river = riverAt(this.currentStage.rivers, p.x, p.y);
      // a teaching pool under the floor (waterTeach.ts, LV-8): a splash and back on the bank, no life
      const pool = waterY !== undefined && !river ? this.currentStage.safeWater?.find((s) => p.x > s.x0 && p.x < s.x1) : undefined;
      if (pool && p.y > waterY! + 20 && !this.isGameOver) {
        this.rungPutBack(p.x);
        if (!this.misted) {
          this.spawnWaterSplash(p.x, waterY!);
          sound.playSplash(1);
          this.addFloatingText('SPLASH!', p.x, waterY! - 40, '#7dd3fc');
        }
        this.fellFree();
        p.x = pool.backX;
        p.y = pool.backY;
        this.setDownThumb('loss');
        this.follow?.setBack();
        p.vx = 0;
        p.vy = 0;
        p.grounded = true;
        p.invincibleTimer = Math.max(p.invincibleTimer, 1);
        this.splashToLedge();
      } else if (river?.safe && !this.floodDeepRiver(river) && p.y > river.surfaceY + 8 && !this.isGameOver) {
        // a teaching river (2-1): a splash and back to the bank to try again, no life lost
        this.rungPutBack(p.x);
        this.spawnWaterSplash(p.x, river.surfaceY);
        sound.playSplash(1);
        this.addFloatingText('SPLASH!', p.x, river.surfaceY - 40, '#7dd3fc');
        this.fellFree();
        p.x = river.safe.backX;
        p.y = river.safe.backY;
        this.setDownThumb('loss');
        this.follow?.setBack();
        p.vx = 0;
        p.vy = 0;
        p.grounded = true;
        p.invincibleTimer = Math.max(p.invincibleTimer, 1);
        this.splashToLedge();
        // a rising teaching river (2-8) goes back down for the next try
        if (river.flood) this.floodAt.delete(river);
      } else if (river && p.y > river.surfaceY + 8 && !this.isGameOver) {
        this.spawnWaterSplash(p.x, river.surfaceY);
        sound.playSplash(0);
        this.addFloatingText('SPLASH!', p.x, river.surfaceY - 40, '#7dd3fc');
        if (!this.pricedFall('water')) this.loseLife('water');
      } else if (waterY !== undefined && p.y > waterY + 20 && !this.isGameOver) {
        // (into the mist: nothing to splash in)
        if (this.misted) sound.playPlayerHurt();
        else {
          this.spawnWaterSplash(p.x, waterY);
          sound.playSplash(0);
          this.addFloatingText('SPLASH!', p.x, waterY - 40, '#7dd3fc');
        }
        if (!this.pricedFall('water')) this.loseLife('water');
      } else if ((p.y > this.currentStage.config.levelHeight + 120 || this.pieces.some((q) => q.swallows?.())) && !this.isGameOver) { // ([ENG-W9FIRE] or a piece has him, for good: the lava, emberBranchPiece.ts)
        if (!this.pricedFall('pit') && !this.heartFall() && !this.softFall('loss')) {
          sound.playPlayerHurt();
          this.loseLife('pit');
        }
      }

      // Checkpoints
      for (const cp of this.currentStage.checkpoints ?? []) {
        // (a flag on a shut fig gate's bough waits for the gate to open: never claimed from on or over the shut wood, fieldPlay.ts)
        // (nor one the gray stands over: touched as he sinks past it, he came back to it in the gray)
        if (!cp.reached && !cp.closed && (cp.swim || !this.openW?.drowned(cp.x, cp.y)) && Math.abs(p.x - cp.x) < 70 && ((p.y > cp.y - 150 && p.y < cp.y + 40) || (cp.swim && this.swimsUnder(cp))) && !this.field?.flagWaits(cp.x, cp.y)) {
          cp.reached = true;
          recorder.event('checkpoint', Math.round(cp.x));
          // a flag touched while backtracking never replaces a later one (a tall climb goes up, a run goes right, a descent goes down)
          if (flagFurther(this.currentStage, this.mode, cp, this.checkpoint)) {
            this.checkpoint = { x: cp.x, y: cp.y };
            // the Android app keeps it, so a run cut off by the phone comes back here (flagResume.ts)
            if (nativeApp()) saveFlag(this.currentStage.config.id, cp.x, cp.y, this.heldRun());
          }
          // (where nobody says a word no letters stand in the air either: ENG-W5D)
          if (!this.currentStage.quietDoor && !this.pieces.some((q) => q.hushFlags)) this.flagWord = { x: cp.x, y: cp.y - (cp.post ? 164 : 90) }; // (said below, once no piece speaks) [ENG-W5F] (over a post's bloom: the flower landing is the moment)
          this.spawnSparkBurst(cp.x, cp.y - 40, '#fde047');
          sound.playCheckpoint();
          buzz('checkpoint');
        }
      }
      // [ENG-W5F] (its word waits for a line of a piece's, and is dropped if he is far on by then)
      if (this.flagWord && !this.pieces.some((q) => q.hasTheWord?.(this.flagWord!.x))) { if (Math.abs(p.x - this.flagWord.x) < 420) this.addFloatingText('CHECKPOINT!', this.flagWord.x, this.flagWord.y, '#fde047'); this.flagWord = null; }

    // --- Fragile Platform Decay ---
    for (const plat of this.platforms) {
      if (plat.type === 'fragile' && plat.fragileTimer !== undefined && plat.fragileTimer > 0) {
        plat.fragileTimer -= dt;
        if (plat.fragileTimer <= 0) {
          plat.broken = true;
          plat.regrowAt = this.gameTime + regrowDelay(plat.id);
          if (!plat.ownCrumbs) this.spawnDebrisBurst(plat.x + plat.width * 0.5, plat.y, '#a16207');
          if (plat.flies) sound.playLeafPickup(); else sound.playCrumble(); // (a paper bird rustles, ENG-W6STROKE)
          // (a creaky limb that is a drop trap's load falls as the load, and chases off what it lands beside: castPlay.ts limbGone)
          this.cast?.limbGone(plat.id);
        }
      }
      // a crumbled platform is a penalty (regrow.ts): it comes back only after half a minute or so, and only off screen, so it never
      // pops back in view (no stage needs one: falling costs time, never the way on)
      if (plat.broken && plat.type === 'fragile' && plat.regrowAt !== undefined && this.gameTime >= plat.regrowAt) {
        const cam = this.camera;
        if (mayRegrow(plat, this.gameTime, { x: cam.x, y: cam.y, w: cam.viewportWidth, h: cam.viewportHeight }, p)) {
          plat.broken = false;
          plat.fragileTimer = undefined;
          plat.regrowAt = undefined;
          this.spawnSparkBurst(plat.x + plat.width * 0.5, plat.y - 6, '#86efac');
        }
      }
    }

    // --- Attacks: wind-up, strike, follow-through (see fight.ts) ---
    this.updateAttack(dt);
    this.resolveStomps(dt);
    this.watchForStuck();
    this.rungTrack();

    // --- Enemy Behavior & AI ---
    // (a stage that names a cast: those animals are the creature kit's, stepped here with his stillness and his noise)
    if (this.cast) this.stepCast(dt);
    // (the wants after the cast: a want's body has just acted, or not, this step)
    if (this.wants) this.stepWants(dt);
    // (a runtime piece that hurts him: through the one damagePlayer, its safe time and its knock away from the piece)
    if (this.pieces.length) {
      const hurt = piecesHurt(this.pieces, this.pieceHost);
      // (`toFlag`: a heart and back to the flag, heartToFlag)
      // (`toRoot`: what the gray water at that x costs, ENG-W6A)
      if (hurt?.toRoot) { if (!this.isGameOver && !this.pricedFall('water', hurt.fromX, hurt.safe)) this.loseLife('water'); }
      else if (hurt) hurt.toFlag ? this.heartToFlag() : this.damagePlayer(hurt.amount, hurt.fromX, hurt.hold);
    }
    for (const e of this.enemies) {
      if (e.defeated) {
        this.updateKo(e, dt);
        continue;
      }

      if (e.hitFlashTimer > 0) e.hitFlashTimer -= dt;
      if (e.kit) continue;
      // a hit animal flinches, slides back and may stand dazed (no moves, no damage) for a moment
      if (this.reactToHits(e, dt)) continue;

      // Distinct enemy movement & attack policies:
      if (e.type === 'eagle') {
        // Harpy Eagle aerial trajectory & swoop attack cycle (fair, telegraphed, and easy to hit!)
        e.behaviorTimer += dt;
        if (!e.swoopPhase) e.swoopPhase = 'patrol';

        if (e.swoopPhase === 'patrol') {
          // Aerial patrol
          e.x += e.vx * dt;
          if (e.x < e.patrolMinX || e.x > e.patrolMaxX) {
            e.vx = Math.abs(e.vx) * (e.x < e.patrolMinX ? 1 : -1);
            e.facing = e.vx > 0 ? 1 : -1;
          }
          if (e.attackCooldown > 0) e.attackCooldown -= dt;

          // Spot player and initiate telegraphed swoop warning (never beyond its own patch of sky, never straight after a swoop)
          const home = (e.patrolMinX + e.patrolMaxX) / 2;
          if (e.attackCooldown <= 0 && Math.abs(e.x - p.x) < 260 && Math.abs(p.x - home) < (e.patrolMaxX - e.patrolMinX) / 2 + 300) {
            e.swoopPhase = 'telegraph';
            e.telegraphTimer = 0.8; // 0.8s clear visual/sound telegraph!
            sound.playEagleScreech();
            this.addFloatingText('!', e.x, e.y - 30, '#f59e0b');
          }
        } else if (e.swoopPhase === 'telegraph') {
          // Warning windup: eagle slows and flares wings
          e.telegraphTimer -= dt;
          e.facing = p.x > e.x ? 1 : -1;
          if (e.telegraphTimer <= 0) {
            e.swoopPhase = 'swoop';
            e.isAttacking = true;
            e.dive = undefined;
          }
        } else if (e.swoopPhase === 'swoop') {
          // A homing strafing run (harpyDive.ts): it follows the player's body, locks its line a beat before contact, then glides low
          if (!e.dive) e.dive = startDive(e, p);
          const prevX = e.x;
          const step = stepDive(e, e.dive, p, dt);
          e.facing = e.dive.vx >= 0 ? 1 : -1;
          void prevX;

          if (checkAABBCollision(...this.pBox(), e.x - 24, e.y - 18, 48, 36)) {
            if (p.ducking) {
              // Successfully ducked under swoop!
              sound.playWhoosh();
              e.swoopPhase = 'hover';
              e.hoverTimer = 1.4;
              e.isAttacking = false;
              e.dive = undefined;
            } else {
              this.damagePlayer(1, e.x - (e.dive?.vx ?? 0) * 0.1);
              e.swoopPhase = 'hover';
              e.hoverTimer = 1.0;
              e.isAttacking = false;
              e.dive = undefined;
            }
          } else if (step.done === 'passed') {
            // flew past: it settles into a low glide where it can be hit
            e.swoopPhase = 'hover';
            e.hoverTimer = 1.4;
            e.isAttacking = false;
            e.dive = undefined;
            this.addFloatingText('VULNERABLE!', e.x, e.y - 25, '#fde047');
          } else if (step.done === 'timeout') {
            // the player ran off: it gives up and climbs away
            e.swoopPhase = 'ascend';
            e.isAttacking = false;
            e.dive = undefined;
          }
        } else if (e.swoopPhase === 'hover') {
          // VULNERABLE LOW GLIDE: it faces Pokey and settles at his height, within reach of a punch or kick
          e.hoverTimer = (e.hoverTimer ?? 1.4) - dt;
          e.facing = stepGlide(e, p, dt);
          if (e.hoverTimer <= 0) {
            e.swoopPhase = 'ascend';
          }
        } else if (e.swoopPhase === 'ascend') {
          // Gently ascend back to sky patrol
          e.y -= 110 * dt;
          // glide back toward its post while climbing
          const post = (e.patrolMinX + e.patrolMaxX) / 2;
          const toward = post > e.x ? 1 : -1;
          e.x += toward * Math.min(70, Math.abs(post - e.x)) * dt * 2;
          e.facing = toward;
          if (e.y <= (e.homeY ?? 310)) {
            e.y = e.homeY ?? 310;
            e.swoopPhase = 'patrol';
            e.attackCooldown = 4.0;
            e.facing = e.vx > 0 ? 1 : -1;
          }
        }
      } else if (isPredator(e.type)) {
        // Ground animals (snake, ocelot, jaguar, boa, caiman, tayra, night harpy) each hunt in their own way (enemyBrain.ts), then
        // attack: telegraph -> committed attack -> vulnerable recovery
        // a snapper hears the puzzle kit's noise (noise.ts) and goes to it
        if (e.type === 'turtle') e.lureX = this.kit ? heard(this.kit.noises, e.x, e.y, this.gameTime)?.x : undefined;
        const slid = e.type === 'turtle' && !e.royal && e.state === 'slide';
        const step = stepPredator(e, { x: p.x, y: p.y, facing: p.facing, ducking: p.ducking }, dt);
        // a kicked snapper's shell that slides to a stop is out of the fight, and counts (2-5's goal): Dot says "Kick the shell!", and a
        // shell that did as she said came back dizzy, then walking, and the goal stayed at 0 (QA 2026-10-28: "predators 0/17")
        if (slid && e.state === 'dizzy') {
          e.hp = 0;
          this.knockOut(e, (e.slideDir ?? 1) as 1 | -1, 'BONK!');
          continue;
        }
        // the tree snake has no call of its own: it hisses like the boa
        // (the night harpy chitters and thumps like the tayra)
        const call = e.type === 'snake' ? 'boa' : e.type === 'harpy' ? 'tayra' : e.type === 'turtle' ? 'caiman' : e.type;
        if (e.type === 'snake') {
          // the painted/vector snake reads these two flags for its red warning ring and its strike cycle
          e.isAttacking = e.state === 'rear' || e.state === 'strike';
          e.telegraphTimer = e.state === 'rear' ? Math.max(0, 0.38 - (e.stateT ?? 0)) : 0;
        }
        if (step.ev.notice) this.addFloatingText('?', e.x, e.y - (e.type === 'boa' ? 46 : 34), '#fde047');
        if (step.ev.telegraph) {
          sound.playPredator(call, 0);
          this.addFloatingText('!', e.x, e.y - (e.type === 'boa' ? 46 : 34), '#f97316');
        }
        if (step.ev.launch) sound.playPredator(call, 1);
        if (step.ev.impact) {
          sound.playPredator(call, 2);
          if (e.type === 'jaguar' || e.type === 'caiman') {
            this.camera.trauma = Math.min(1.0, this.camera.trauma + 0.22);
          }
          // the harpy's stomp shakes the ground, and kicks up the cave dust
          if (e.type === 'harpy') {
            this.camera.trauma = Math.min(1.0, this.camera.trauma + 0.3);
            this.spawnDebrisBurst(e.x, e.y + 22, '#8b7fb0');
          }
          if (e.type === 'jaguar' || e.type === 'tayra') this.spawnDebrisBurst(e.x, e.y + 22, '#a16207');
        }
        if (this.debugBoxes) this.dbgHurt.push(...step.hurt);
        const shaken = this.gameTime < (this.harmlessUntil.get(e.id) ?? -1);
        for (const h of shaken ? [] : step.hurt) {
          if (checkAABBCollision(...this.pBox(), h.x, h.y, h.w, h.h)) {
            this.damagePlayer(1, e.x);
            break;
          }
        }
      } else if (e.type === 'spider') {
        // a spiderling waits, then rushes in short bursts with a pause between (the pause is the moment to stomp it)
        e.animTimer += dt;
        const step = stepSpider(e, { x: p.x, y: p.y }, dt);
        if (step.ev.notice) this.addFloatingText('?', e.x, e.y - 30, '#fde047');
        // it ran onto a punch or kick already thrown at it: the blow wins, never a trade (QA v195: a heart lost on the frame he beat it)
        if (this.ranOntoBlow(e)) continue;
        for (const h of step.hurt) {
          if (checkAABBCollision(...this.pBox(), h.x, h.y, h.w, h.h)) {
            this.damagePlayer(1, e.x);
            break;
          }
        }
      } else if (e.type === 'frog') {
        // Poison frog hopping
        e.animTimer += dt;
        if (checkAABBCollision(...this.pBox(), e.x - 12, e.y - 10, 24, 20)) {
          this.damagePlayer(1, e.x);
        }
      }
    }

    // a kicked snapper shell slides along the bank and knocks over whatever it meets
    for (const s of this.enemies) {
      if (s.defeated || s.type !== 'turtle' || s.state !== 'slide') continue;
      for (const o of this.enemies) {
        if (o === s || o.defeated || o.type === 'eagle' || Math.abs(o.x - s.x) > 34 || Math.abs(o.y - s.y) > 30) continue;
        o.hp = 0;
        this.knockOut(o, (s.slideDir ?? 1) as 1 | -1, 'BOWLED OVER!');
      }
    }
    separateHunters(this.enemies, dt);
    for (const e of this.enemies) if (!e.defeated && !e.kit && isPredator(e.type)) keepOnLedge(e);

    // --- Boss fight ---
    if (this.boss && this.bossDef && !this.boss.defeated) this.updateBoss(dt);
    if (this.clangCd > 0) this.clangCd -= dt;
    if (this.slowTimer > 0) this.slowTimer -= dt;

    // --- Collectibles Magnet Attraction (when Nectar Magnet power-up is active) ---
    if (p.activePowerUp === 'magnet') {
      for (const c of this.collectibles) {
        if (c.collected || c.type === 'cage' || c.type === 'exit_totem' || c.type === 'thorn_gate' || c.type === 'find' || c.hidden || c.held) continue;
        // (a heart he cannot take yet is not dragged along after him)
        if (c.type === 'heart' && p.hp >= p.maxHp) continue;
        const dist = distance2D(p.x, p.y - 20, c.x, c.y);
        if (dist < 260 && dist > 10) {
          const pullSpeed = 460 * dt;
          c.x += ((p.x - c.x) / dist) * pullSpeed;
          c.y += ((p.y - 20 - c.y) / dist) * pullSpeed;
        }
      }
    }

    // the water warning on a stage with no hand-built hints (the old generator's: waterTeach.ts, LV-8), said as a stage hint is
    const wh = this.currentStage.waterHint;
    if (wh && !this.proto && !p.swim) {
      if (!wh.shown && p.x >= wh.x) {
        wh.shown = true;
        if (!tipHeard(this.currentStage.config.id, `tip:${wh.text}`)) {
          markTipHeard(this.currentStage.config.id, `tip:${wh.text}`);
          this.guide(wh.text, 3.6);
          this.passTips.push({ x: wh.passX, text: wh.text });
        }
      }
      for (let i = this.passTips.length - 1; i >= 0; i--) {
        const pt = this.passTips[i];
        if (p.x < pt.x || !p.grounded) continue;
        this.passTips.splice(i, 1);
        if (this.stageHint?.text === pt.text) this.stageHint = null;
        this.callbacks.onGuide?.(pt.text, 0, true);
      }
    }
    // the hand-built stage's one-time hints (protoStage.ts)
    if (this.proto) {
      // (a line that waits for his depth waits for him to stand down there: a fall into 4-7's mist, past the ledges below, used up
      // the lines meant for them)
      // (none while he swims in calm water: 6-7's warning about the dirty pit past the well came while he swam in the clean water, and
      // talked over his first-swim lines; it waits until he is out, still before the pit)
      // (several passed in one frame, as when a run starts from a later flag: only the last is said, and only it counts as heard, so a
      // line nobody saw is not lost for good)
      // (a rolled stage's tip waits for his feet inside its section's height band, in the air or not: StageHint.band, R-165.236)
      // (y IS his feet, and this reads a body's height, 48 px, under them: a rolled stage's band is deep enough either way. On a level made of rooms,
      // one room's floor is that near the next one's: 5-9's leap was spoken of in the empty room, a floor up, and its joke in the room after, at a hop.
      // There his feet are his feet (ENG-W5T, 12-22))
      const feet = this.w5?.rooms ? p.y : p.y + p.height;
      if (this.momentAt.size < this.moments.length) for (const m of this.moments) if (!this.momentAt.has(m)) this.momentAt.set(m, { x: p.x, y: p.y, t: this.gameTime });
      if ((!p.swim || p.swim.open) && !this.arriving) for (const h of this.proto.hints) if (h.after !== undefined && !h.shown) waitStep(h, p.x, feet, dt); // ENG-W5T
      const due = (p.swim && !p.swim.open) || this.arriving ? [] : this.proto.hints.filter((h) => !(h.shown || (this.lessonWaiting && h.unless === lessonMoment(this.lessonWaiting.id)) || p.x < h.x || (h.belowY !== undefined && (p.y < h.belowY || !p.grounded)) || (h.aboveY !== undefined && p.y > h.aboveY) || (h.beforeX !== undefined && p.x > h.beforeX) || (h.band !== undefined && (feet < h.band[0] || feet > h.band[1])) || (h.on !== undefined && !this.moments.includes(h.on)) || !waitDue(h, this.moments) || (h.look !== undefined && !p.grounded) || !mayBeSaid(h, this.speakers(), p.x, { x0: this.camera.x, x1: this.camera.x + this.camera.viewportWidth, y0: this.camera.y, y1: this.camera.y + this.camera.viewportHeight })));
      for (const h of due) {
        h.shown = true;
        // (but never one that waits on a moment: he is past both spots as it comes, and each is about that moment, said in turn. 5-4's end:
        //  the bow brought "It bowed. Why did it bow?" and "It knows where we're going." at once, and the first was lost)
        if (h !== due[due.length - 1] && h.on === undefined) continue;
        // said once per stage on this device: not again on a replay or a retry (tipMemory.ts)
        const id = `tip:${h.text}`;
        if (tipHeard(this.currentStage.config.id, id)) continue;
        // (a lesson line, once on this device whichever stage reaches it first: StageHint.firstOf)
        if (h.firstOf && tipHeard(FIRST_OF_STAGE, h.firstOf)) continue;
        markTipHeard(this.currentStage.config.id, id);
        if (h.firstOf) markTipHeard(FIRST_OF_STAGE, h.firstOf);
        const mode = lessonInputMode();
        const said = mode === 'pad' ? h.pad : mode === 'keys' ? h.keys : h.text;
        // (said as its moment comes, it is about the moment, GuideLine.moment. One the level lays further on is about its own spot: he had to walk
        //  there first, and the moment's place was long off the screen, so 5-4's "Hm, hm, hmm." and two of 5-6's best lines were never said, DIRECT-56)
        const mo = h.on !== undefined ? this.momentAt.get(h.on) : undefined, at = mo && this.gameTime - mo.t < ON_THE_MOMENT_S ? { x: mo.x, y: mo.y } : undefined;
        if (h.story && !h.warn && !h.teach) this.sayLaid(said, TIP_SAY_S, h.story, { ...(h.about ? { about: h.about } : {}), ...(at ? { moment: { id: h.on!, ...at } } : {}) });
        else {
          // (a line whose data names the thing it teaches, StageHint.thing: that thing's teach, said once per save on Tips, ENG-CHIME)
          const o: GuideOpts | undefined = h.warn ? WARN_LINE : h.teach ? TEACH_LINE : undefined;
          // (ENG-W6LIGHTS: a lesson of Flicker's, or of anybody's while Dot is away, is said by its speaker)
          const by = h.story && h.story !== 'Dot' && (h.story === 'Flicker' || dotOffBy(this.currentStage, p.x)) ? { who: h.story } : undefined;
          this.guide(said, TIP_SAY_S, h.thing || by ? { ...o, ...(h.thing ? { thing: h.thing } : {}), ...by } : o);
        }
        h.saidAt = this.gameTime;
        // (it speaks of something out of his picture: over to it and back, ENG-W7DIG)
        const look = h.look && sayLook(h.look, { x: this.camera.x, y: this.camera.y, w: this.camera.viewportWidth, h: this.camera.viewportHeight }, p);
        if (look) this.startTravel(look);
        if (h.unless !== undefined) {
          this.waitSaid.push({ unless: h.unless, text: said });
          // (it said what a lesson says: that lesson is not taught on top of it, this run)
          for (const id of LESSON_IDS) if (h.unless === lessonMoment(id)) (this.lessonSeen ??= lessonsSeen()).add(id);
        }
        if (h.passX !== undefined) this.passTips.push({ x: h.passX, text: said });
        // (on a tower, a rolled tip's moment is its section's storeys (StageHint.band): once he stands on the ground past them, below its
        // band going down or above it going up, it goes, up or waiting. R-165.664, 3-1 seed 7: 'Then drop!' held the bubble at the first
        // trunk-down, 1,600 px under its shelf, and the climb-down line waited behind it)
        else if (h.band && (this.mode.travel === 'down' || this.mode.travel === 'up')) this.passTips.push({ x: Infinity, text: said, band: h.band });
      }
      // (a line sent whose thing is done now goes, up or waiting its turn: StageHint.unless, ENG-W5T)
      if (this.waitSaid.length) this.waitSaid = this.waitSaid.filter((w) => {
        if (!this.moments.includes(w.unless)) return true;
        if (this.stageHint?.text === w.text) this.stageHint = null;
        this.callbacks.onGuide?.(w.text, 0, true);
        return false;
      });
      // a move tip about one spot goes once he is on the ground past it, done or not (StageHint.passX); a tower's, past its band
      for (let i = this.passTips.length - 1; i >= 0; i--) {
        const pt = this.passTips[i];
        const past = pt.band ? (this.mode.travel === 'down' ? feet > pt.band[1] : feet < pt.band[0]) : p.x >= pt.x;
        if (!past || (!p.grounded && !p.swim?.open)) continue;
        this.passTips.splice(i, 1);
        if (this.stageHint?.text === pt.text) this.stageHint = null;
        this.callbacks.onGuide?.(pt.text, 0, true);
      }
    }

    // the watching eagle (1-7): calm, a screech, then its shadow sweeps the ground; seen in the open, it dives (watcher.ts)
    // (a stage whose little ones follow him home: its watchers read THEM, never him, followPlay.ts)
    if (this.follow) this.updateFollow(dt);
    else if (this.proto?.watch) this.updateWatch(dt);
    // (the little ones he leads home at their pace, lead.ts; ENG-39B. Its own line: put between the two above it made every follow
    //  stage's watcher read him too, follow.test.ts toy 4)
    if (this.leads.length) this.updateLeads(dt);
    if (this.tide) this.updateTide(dt);
    if (this.proto?.reveal) this.updateReveal(dt);
    if (this.ringDrops.length) this.stepDrops(dt);
    if (this.proto?.ring) this.updateRing(dt);

    // --- Collectibles Pickup & Objectives ---
    for (const c of this.collectibles) {
      if (c.collected) continue;
      if (this.heroCarried && (this.exitOn || !piecesPick(this.pieces))) break; // (ENG-W6LEAF: a played ending that flies him past what he has missed hands him none of it)
      // a petal in a shut orchid (World 5) waits for it to open
      if (this.w5?.shut(c)) continue;
      // (a piece has hold of it: types.ts Collectible.held)
      if (c.held) continue;
      // (a petal riding a log under a bank is hidden with it: never picked up through the bank)
      if (c.rides && this.riderHidden(c)) continue;
      if (c.hidden && (c.type === 'flower' || c.plain)) continue; // (still in the rock of a hall that stands: dugFinds.ts)

      if (c.type === 'cage') {
        // Cage is freed when punched (handled in executePunchHitbox)
        continue;
      }

      if (c.type === 'exit_totem') {
        // Handled below after objective quota check to guarantee quota locking
        continue;
      }

      if (c.type === 'thorn_gate') {
        // the hidden gate: stepping into it leaves this stage for Thornbark's Hollow
        if (distance2D(p.x, p.y - 20, c.x, c.y) < 46 && !this.isGameOver) {
          c.collected = true;
          this.isGameOver = true;
          this.camera.trauma = 0.7;
          this.spawnSparkBurst(c.x, c.y, '#a78bfa');
          this.addFloatingText('The thorn gate opens.', c.x, c.y - 30, '#c4b5fd');
          sound.playGate();
          sound.playBossRoar(this.currentStage.config.worldIndex);
          // the run ends here, neither won nor lost: it is filed as a stage left (what popped on the way is kept), before the app
          // moves on to the Hollow
          this.report(false, 0, true);
          this.callbacks.onSecret?.();
        }
        continue;
      }

      if (c.type === 'find') {
        if (!c.hidden) {
          // a Keeper's Bell: just touch it
          if (distance2D(p.x, p.y - 20, c.x, c.y) < 40) this.collectFind(c);
          continue;
        }
        // a Hush Fern: crouch beside it for a moment and it gives something up; stand up and the search slowly fades
        const close = Math.abs(p.x - c.x) < 54 && Math.abs(p.y - (c.y + 26)) < 26 && p.grounded;
        c.near = close && !p.ducking;
        // the stage's opening line says one plant here looks different; beside it, the first time, Dot says what to do with it
        // (once the search has been taught on this save, only a "Hmm, that fern..." after he has walked past it twice: DOT-14)
        // (one that lies under a long tablecloth is in no fern: 5-6's pin)
        const cloth = this.w5?.rude?.view.w.cloths?.some((q) => c.x > q.x0 && c.x < q.x1 && Math.abs(q.y - c.y - 26) < 4);
        const by = !cloth && !close && !p.ducking && p.grounded && Math.abs(p.x - c.x) < 150 && Math.abs(p.y - (c.y + 26)) < 26;
        // (on a level that climbs the fern lies on a shelf over the floor he comes in on: he hears of it down there, as he first stands on that floor. It came as he was climbing away: 7-8, DIRECT-56, the lead, 12-24)
        const climbs = this.mode.travel === 'up' || this.mode.travel === 'down', below = p.y - (c.y + 26), under = climbs && !cloth && !close && !p.ducking && p.grounded && below >= 26 && below < FERN_UNDER.up && Math.abs(p.x - c.x) < FERN_UNDER.side;
        if (!by && c.fernBy) c.fernPasses = (c.fernPasses ?? 0) + 1;
        c.fernBy = by;
        if ((by || under) && !this.pieces.some((q) => q.lettingOut?.())) {
          const stageId = this.currentStage.config.id;
          const taught = seenSkills().has('mech:hushFern');
          if (!taught && !tipHeard(stageId, 'fern:near')) {
            markTipHeard(stageId, 'fern:near');
            const mode = lessonInputMode();
            // (with the fern's place: once it is behind him the tip is old news, ENG-DQ; 3-5's came on screen 2,000 px past it)
            this.guide(FERN_TIPS[mode === 'screen' ? 0 : 1], 4.2, { pastX: c.x });
            // (and it goes once that floor is left: up there no x ever puts the fern behind him)
            if (climbs) for (const text of FERN_TIPS) this.passTips.push({ x: Infinity, text, band: [c.y + 26 - FERN_UNDER.leaves, c.y + 26 + FERN_UNDER.leaves] });
          } else if (by && taught && (c.fernPasses ?? 0) >= 2 && !tipHeard(stageId, 'fern:hmm')) {
            markTipHeard(stageId, 'fern:hmm');
            this.guide(FERN_HMM, 3, { pastX: c.x });
          }
        }
        if (close && p.ducking) c.search = Math.min(1, (c.search ?? 0) + dt / FIND_SEARCH_SECONDS);
        else if ((c.search ?? 0) > 0) c.search = Math.max(0, (c.search ?? 0) - dt * 1.6);
        if ((c.search ?? 0) >= 1) this.collectFind(c);
        continue;
      }

      if (c.type === 'relic' && c.hidden) {
        // World 3: one of Grandma's things in a fern (Dot hid them very fast, because there were boots): crouch beside it, like a Hush Fern
        const close = Math.abs(p.x - c.x) < 64 && Math.abs(p.y - (c.y + 26)) < 26 && p.grounded;
        // (3-7's riddle fern says nothing when he is beside it: the stones in the light tell it)
        c.near = close && !p.ducking && !c.riddle;
        if (close && p.ducking) c.search = Math.min(1, (c.search ?? 0) + dt / FIND_SEARCH_SECONDS);
        else if ((c.search ?? 0) > 0) c.search = Math.max(0, (c.search ?? 0) - dt * 1.6);
        if ((c.search ?? 0) >= 1) {
          c.collected = true;
          if (c.searchFern) this.fernOrder.push(c.id);
          p.relicsFound++;
          this.runScore += 500;
          sound.playRelicFound();
          this.spawnSparkBurst(c.x, c.y, '#fde68a');
          this.addFloatingText(`GRANDMA'S ${thingWords(c.thing ?? 'keepsake').toUpperCase()}!`, c.x, c.y - 40, '#fde68a', 2);
        }
        continue;
      }

      if (c.type === 'seed') {
        // a golden seed: a secret, saved on the device (protoStage.ts)
        if (distance2D(p.x, p.y - 20, c.x, c.y) < 38) {
          c.collected = true;
          recorder.event('pickup', `seed ${Math.round(c.x)}`);
          const id = this.currentStage.config.id;
          const n = c.findId ?? 'seed';
          const again = seedFound(id, n);
          markSeedFound(id, n);
          const all = this.collectibles.filter((q) => q.type === 'seed');
          const got = all.filter((q) => seedFound(id, q.findId ?? 'seed')).length;
          this.runScore += again ? 200 : 1000;
          sound.playRelicFound();
          this.spawnSparkBurst(c.x, c.y, '#facc15');
          this.camera.trauma = Math.max(this.camera.trauma, 0.25);
          this.addFloatingText(again ? 'GOLDEN SEED (found before)' : `SECRET! GOLDEN SEED ${got} OF ${all.length}`, c.x, c.y - 34, '#facc15', 2.4);
        }
        continue;
      }

      // (hanging from a rope he reaches from his middle, not his feet: a bloom just under the rope is at his head and arms, and from
      // his feet, 86 px under the rope, it was out of reach on every rope of 8-2: w8-rope2)
      const dist = distance2D(p.x, p.y - (p.hanging ? HANG_PICK : 20), c.x, c.y);
      // swinging, he cannot steer to a flower the way he can running, so the reach is wider (the control test: flowers along the
      // vines were the hardest thing to line up, 2026-10-23)
      if (dist < (p.isVineSwinging ? SWING_PICK : 34)) {
        // a heart is for when he is hurt: at full health it stays where it is, for later (the heart card says so)
        if (c.type === 'heart' && p.hp >= p.maxHp) {
          if (!this.zoneHinted.fullHeart) {
            this.zoneHinted.fullHeart = true;
            // (the heart's lesson says when a heart can be taken)
          }
          continue;
        }
        c.collected = true;
        recorder.event('pickup', `${c.type} ${Math.round(c.x)}`);

        if (c.type === 'flower' || c.type === 'leaf' || c.type === 'fruit') {
          this.pickedSmall(c.type, c.x, c.y);
        } else if (c.type === 'relic') {
          p.relicsFound++;
          this.runScore += 500;
          sound.playRelicFound();
          this.spawnSparkBurst(c.x, c.y, '#38bdf8');
          this.addFloatingText('+500', c.x, c.y - 30, '#38bdf8');
        } else if (c.type === 'heart') {
          p.hp = Math.min(p.maxHp, p.hp + 1);
          sound.playHeartPickup();
          this.spawnSparkBurst(c.x, c.y, '#f43f5e');
        } else if (c.type === 'super_heart') {
          p.hp = p.maxHp;
          p.invincibleTimer = 3.5;
          sound.playSuperHeart();
          this.spawnSparkBurst(c.x, c.y, '#facc15');
        } else if (c.type === 'powerup_speed') {
          p.activePowerUp = 'speed';
          p.powerUpTimer = POWER_UP_SECS.speed;
          p.maxPowerUpTimer = POWER_UP_SECS.speed;
          sound.playPowerUp('speed');
          this.spawnSparkBurst(c.x, c.y, '#34d399');
        } else if (c.type === 'powerup_invincible') {
          p.activePowerUp = 'invincible';
          p.powerUpTimer = POWER_UP_SECS.invincible;
          p.maxPowerUpTimer = POWER_UP_SECS.invincible;
          sound.playPowerUp('invincible');
          this.spawnSparkBurst(c.x, c.y, '#facc15');
        } else if (c.type === 'powerup_magnet') {
          p.activePowerUp = 'magnet';
          p.powerUpTimer = POWER_UP_SECS.magnet;
          p.maxPowerUpTimer = POWER_UP_SECS.magnet;
          sound.playPowerUp('magnet');
          this.spawnSparkBurst(c.x, c.y, '#38bdf8');
        }
      }
    }

    // Meeca's stage: the line carries her, the column marches, the guards look back, and she carves
    if (this.mc) {
      this.mc.after();
      this.mc.step(dt);
    }
    // (her ending, or a level's own played by a piece, StagePiece.ending: the HUD steps aside)
    const ending = this.mc ? this.mc.cinematic : this.pieces.some((q) => q.ending?.());
    if (ending !== this.mcCinematic) {
      this.mcCinematic = ending;
      this.callbacks.onCinematic?.(ending);
    }

    if (this.currentStage.searchFerns || this.currentStage.hollows) this.stepFerns(dt);

    // --- Check Objective Completion ---
    let currentProgress = 0;
    const objType = this.currentStage.config.objectiveType;
    // (what the goal counts: a harvest's petals also on a stage whose plan gathers them, goals.ts countedGoal; the sealed line keeps objType)
    const goalType = countedGoal(this.currentStage.config);

    switch (goalType) {
      case 'harvest':
        currentProgress = p.fruitsCollected;
        break;
      case 'purge':
        currentProgress = p.enemiesDefeated;
        break;
      case 'relic_hunt':
        currentProgress = p.relicsFound;
        break;
      case 'rescue':
        currentProgress = rescueCount(p.crittersRescued, this.follow?.home());
        break;
      case 'gauntlet':
        currentProgress = p.enemiesDefeated;
        break;
      default:
        currentProgress = this.exitTotemReached ? 1 : 0;
    }
    // (Meeca's stage counts her warnings: "M. 1/5")
    if (this.mc) currentProgress = this.mc.count;

    const isQuotaType =
      goalType === 'harvest' ||
      goalType === 'purge' ||
      goalType === 'relic_hunt' ||
      goalType === 'rescue' ||
      goalType === 'gauntlet';

    const quotaMet = currentProgress >= this.currentStage.config.targetCount;
    // (World 4: a great bud before the shrine holds it shut until it has opened for him, patience.ts; Dot says why, its own words)
    const budShut = this.w4?.exitShut() ?? null;
    const isExitUnlocked = (!isQuotaType || quotaMet) && budShut === null;
    // (the locked exit's lines come down once what they say is over: a great bud's when it opens, every one once the exit unlocks (a
    //  quota door's "Sealed: ..." too). Dot's "...sitting right on the shrine door." stayed up over the open shrine while he cheered,
    //  ENG-MUST (A), the lead 12-15 6:07 PM)
    if (this.lockSaid.size && (isExitUnlocked || budShut === null)) {
      for (const [text, bud] of this.lockSaid) {
        if (!isExitUnlocked && !bud) continue;
        this.lockSaid.delete(text);
        if (this.stageHint?.text === text) this.stageHint = null;
        this.callbacks.onGuide?.(text, 0, true);
      }
    }

    // Trigger celebration announcement once quota is fulfilled!
    if (isQuotaType && quotaMet && !this.wasQuotaMet) {
      this.wasQuotaMet = true;
      sound.playShrineUnlocked();
      this.spawnSparkBurst(p.x, p.y - 40, '#facc15');
      // (Dot says it in her bubble: goal.done)
      this.camera.trauma = Math.min(1.0, this.camera.trauma + 0.25);
    }

    // the goal, said plainly (Matt, 2026-10-23: players did not know why the sanctuary stayed shut): once at the start, and once more
    // when he is most of the way along and still well short, so nobody reaches a sealed door by surprise
    if (isQuotaType && !quotaMet) {
      const need = this.currentStage.config.targetCount - currentProgress;
      const along = p.x / Math.max(1, this.currentStage.exitTotemX);
      if (!this.goalSaid.start && this.gameTime > 0.3 && !this.stageHint) {
        this.goalSaid.start = true;
        // the first time this stage is played on this device only (the yellow counter says it after that)
        const gid = `goal:${this.currentStage.config.targetCount}`;
        if (!tipHeard(this.currentStage.config.id, gid)) {
          // (the HUD's stage-start goal card says it, so Dot does not: hud/GoalCard.tsx)
          markTipHeard(this.currentStage.config.id, gid);
        }
      } else if (this.goalSaid.start && !this.goalSaid.late && along > 0.7 && need > this.currentStage.config.targetCount * 0.25 && !this.stageHint) {
        this.goalSaid.late = true;
        const line = goalLine('late', this.currentStage.config.worldIndex, goalType, need);
        if (line) this.guide(line, 4);
      }
    }

    // Update Exit Totem locked visual in collectibles list
    const exitItem = this.currentStage.endsSelf ? undefined : this.collectibles.find((c) => c.type === 'exit_totem');
    this.exitItemRef = exitItem;
    if (exitItem) {
      exitItem.isLocked = !isExitUnlocked;
      for (const q of this.pieces) if (q.doorLit) exitItem.lit = q.doorLit();
      // (its call waits till he stands on its own floor: a hop there keeps it, a climb up to it does not start it)
      if (this.doorStand.of !== exitItem) this.doorStand = { of: exitItem, floor: doorFloor(this.platforms, exitItem.x, exitItem.y) };
      // (nor before he has sat at his own table, World 5's last room: it waits till he is free to walk)
      if (p.grounded) exitItem.here = !this.currentStage.noDoorCall && onDoorFloor(this.doorStand.floor, p.x, p.y) && (this.w5?.rooms?.free ?? true) && (exitItem.lit ?? 1) >= 1 && !this.pieces.some((q) => q.exitWaits?.()); // (a door that is dark yet calls nobody: ENG-W5T)
      // a sealed door shows how many are still missing
      exitItem.missing = isQuotaType ? Math.max(0, this.currentStage.config.targetCount - currentProgress) : undefined;
    }

    if (this.barrierMsgCooldown > 0) this.barrierMsgCooldown -= dt;
    // (the great bud that holds the shrine shut: Dot says why the first time he steps into its box, not only at the door. On 4-3 it sits
    //  ~40 px short of the door, and a player who stopped at it to wait never heard why. Once, as the locked exit's line; the door's own
    //  line below is as it was. ENG-MUST, the lead 12-15 5:39 PM)
    if (budShut !== null && !this.exitSpotSaid && (!isQuotaType || quotaMet) && !this.exitTotemReached) {
      const said = this.w4?.inExitSpot(p.x, p.y) ?? null;
      if (said) {
        this.exitSpotSaid = true;
        if (this.stageHint?.text !== said) this.sayLock(said, true);
      }
    }
    // Interactive Exit Totem / Sacred Portal Encounter
    // (a level that ends by itself has no door to touch: its own piece says when, StagePiece.ends)
    if (this.currentStage.endsSelf) {
      if (!this.exitTotemReached && isExitUnlocked && this.pieces.some((q) => q.ends?.())) this.reachExit(false);
    } else if (!this.exitTotemReached && this.currentStage.exitTotemX > 0) {
      // the door only counts when his body is really at it (rules.atExitDoor): level with it on the screen, past it, or
      // on another floor does not win. A sealed door stops him at its near side.
      const doorX = this.currentStage.exitTotemX;
      const doorY = this.currentStage.exitTotemY;
      if (isExitUnlocked ? atExitDoor(p, doorX, doorY) : atSealedDoor(p, doorX, doorY)) {
        if (isExitUnlocked) {
          this.reachExit(true);
        } else {
          // Push player back gently from sealed barrier and show clear reminder
          p.x = this.currentStage.exitTotemX - 35;
          p.vx = -140;
          if (this.barrierMsgCooldown <= 0) {
          this.barrierMsgCooldown = 1.2;
          const remaining = this.currentStage.config.targetCount - currentProgress;
          // the same word the counter at the top uses, so the two always agree
          // (the story keeper's own words where a goal has them, stagePlan.ts sealedLine: 1-5's marks)
          const line = sealedLine(this.currentStage.config.worldIndex, objType) ?? goalLine('sealed', this.currentStage.config.worldIndex, goalType, remaining);
          // in the banner the stage hints use (the small red floating text was hard to read on the bright doorway)
          // (said at once, over any line still up, and marked the locked exit's, whatever its words: the keeper's own door lines read as
          // plain lines and waited behind her mark card, BUILD-16b 11-14: 34 s at 1-6's door with no word why. R-165.241, STAGE-RULES:
          // Dot explains any locked exit)
          const said = (budShut !== null && (!isQuotaType || quotaMet) ? budShut : line) || 'Finish the goal to open the sanctuary';
          if (said === budShut) this.exitSpotSaid = true;
          if (this.stageHint?.text !== said) this.sayLock(said, said === budShut);
          }
        }
      }
    }

    const bossDefeated = this.boss ? this.boss.defeated : this.fightWon;
    const isWin = isObjectiveComplete(
      objType,
      currentProgress,
      this.currentStage.config.targetCount,
      this.exitTotemReached,
      bossDefeated
    );

    // with the new clips on (heroClips.ts, test), reaching the exit plays his cheer before the stage clears
    let cheering = false;
    // (not where the level ends by itself: that ending is its piece's own, and quiet)
    if (isWin && !this.isGameOver && this.exitTotemReached && !this.currentStage.endsSelf && heroClipsEnabled() && hasClip('cheer')) {
      if (p.cheerAt === undefined) {
        p.cheerAt = this.gameTime;
        if (this.pieces.some((q) => q.softly)) p.cheerSoft = true;
        this.cheerX = p.x;
      }
      if (this.gameTime - p.cheerAt < CHEER_SECONDS) {
        cheering = true;
        p.vx = 0;
        if (p.grounded) p.x = this.cheerX; // he stays at the door while he cheers
      }
    }
    // (a piece's exit moment the card waits for (3-4's replay, at most REPLAY.most s): he stands at the door; a tap ends it, ENG-34D)
    if (isWin && !this.isGameOver && this.exitTotemReached && this.exitOn) {
      if (piecesHold(this.pieces)) {
        if (!cheering) this.exitHeld += dt;
        cheering = true;
        p.vx = 0;
      }
    }
    // (ENG-DQ: the level's closing line still to be read: the clear card waits for it, at most EXIT_LINES_MAX_S; a new tap ends it)
    if (isWin && !this.isGameOver && this.exitTotemReached && !cheering && !this.linesDone && this.linesHold) {
      if (this.linesWait >= EXIT_LINES_MAX_S || !this.linesHold()) this.linesDone = true;
      if (!this.linesDone) {
        this.linesWait += dt;
        this.exitHeld += dt;
        cheering = true;
        p.vx = 0;
      }
    }
    if (isWin && !this.isGameOver && !cheering) {
      this.isGameOver = true;
      const stars = calculateLevelStars(
        (p.cheerAt ?? this.gameTime - this.exitHeld),
        this.currentStage.config.timeLimit,
        p.hp / p.maxHp,
        // (where nothing is counted, being here is all of it: a level that ends by itself was asked before its end counted, and 7-8, with no clock either, never gave a third star)
        objType === 'boss_lair' ? (bossDefeated ? 1 : 0) : this.pieces.some((q) => q.star === false) ? 0 /* (StagePiece.star) */ : isQuotaType || this.mc ? currentProgress / Math.max(1, this.currentStage.config.targetCount) : 1,
        this.statLivesLost
      );

      this.report(true, stars);
      // a find still waiting for a safe moment is shown now (it was kept at the touch)
      for (const fid of [...this.findsWaiting.splice(0), ...this.findsAtDoor.splice(0)]) this.callbacks.onFindShow?.(fid);
      recorder.event('finish', Math.round(p.cheerAt ?? this.gameTime - this.exitHeld));
      this.callbacks.onVictory(stars, Math.round(p.cheerAt ?? this.gameTime - this.exitHeld), this.runScore);
    }

    // --- Particle System Update ---
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        // (order does not matter: the last one takes its place, and the spent one goes back to the pool)
        const last = this.particles.pop()!;
        if (last !== pt) this.particles[i] = last;
        this.particlePool.push(pt);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.type === 'puff' || pt.type === 'flash' || pt.type === 'splash') {
        // the painted puffs drift out and slow; they do not fall
        pt.vx *= Math.max(0, 1 - dt * 5);
        pt.vy *= Math.max(0, 1 - dt * 5);
      } else if (pt.type === 'leaf' || pt.type === 'feather') {
        // (leaves and feathers catch the air: they slow, and drift down gently)
        pt.vx *= Math.max(0, 1 - dt * 2.2);
        pt.vy = Math.min(pt.vy + 300 * dt, 70);
      } else pt.vy += 300 * dt; // gravity
    }

    if (this.stageHint && (this.stageHint.life -= dt) <= 0) this.stageHint = null;
    // --- Floating Texts Update ---
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) {
        this.floatingTexts.splice(i, 1);
        continue;
      }
      ft.y -= 35 * dt;
    }

    // (a piece's played ending places him after the engine's own step: 4-7's last lip, pieces/edgeExitPiece.ts)
    // (or a piece places him in play: pieces/hallPiece.ts)
    this.heroCarried = this.pieces.length > 0 && ((this.exitOn && carryPieces(this.pieces, this.pieceHost)) || placePieces(this.pieces, this.pieceHost));
    { let k = 0; for (const q of this.pieces) if (q.comesIn) k = Math.max(k, q.comesIn()); if (k !== this.cameIn) { this.cameIn = k; this.applyZoom(); } } // (ENG-SWIM)
    // --- Camera Tracking ---
    this.bossFrame(dt);
    if (this.mc) {
      // the ending comes in close on the two of them
      const z = this.mc.zoomWant();
      if (Math.abs(z - this.bossZoom) > 0.002) {
        this.bossZoom = z;
        this.applyZoom();
      }
    }
    this.homeCamera(dt); // [ENG-W5G] (updateCamera, and the picture's way home)
    if (this.heroCarried) for (const q of this.pieces) q.layView?.(this.pieceHost, this.camera); // (ENG-W6LEAF: a played ending lays its own picture)
    if (this.mc) {
      this.mc.camera(this.camera, dt);
      this.meecaCamCap(dt);
    }

    // Calculate progress ratio across the level (a climbing stage counts how high he has got, not how far along: its door is at the top)
    // (the travel mode's: a climb's best height, a way down's lowest ledge stood on, a run's x; stageModes.ts)
    // (while World 5's picture of his tries runs he is not there: the bar holds still)
    const shown = !!this.w5?.rooms?.crowd;
    if (!shown && (p.grounded || this.mode.air)) {
      const b = this.mode.best(this.bestAt, p);
      this.bestAt.x = b.x;
      this.bestAt.y = b.y;
    }
    // (a stage of legs: along its route, where he stands or climbs, never back; routeBar.ts)
    if (this.routeBar && !shown && (p.grounded || p.climbing)) this.routeBar.stood(p);
    const distanceRatio = this.mc ? this.mc.ratio() : this.routeBar ? this.routeBar.ratio() : this.pieces.find((q) => q.far)?.far?.() ?? this.mode.progress(this.startAt, this.exitAt, this.bestAt);

    // Notify HUD
    this.callbacks.onProgressUpdate(
      currentProgress,
      this.currentStage.config.targetCount,
      this.runScore,
      p.hp,
      distanceRatio,
      p.activePowerUp,
      p.powerUpTimer
    );

    this.updateSound(dt, groundedBefore, vyBefore, distanceRatio);
    this.markWayDodge(dt);
  }

  /** Dot's lines dodge Pokey: true while the banner has moved to the bottom of the screen (see markWayDodge) */
  private wayLow = false;
  /** how many hits the guardian takes in this fight (its own count, or Easy's fewer) */
  private bossHits: number | undefined;
  private wayClearT = 0;
  /**
   * Dot's banner (Wayside.tsx) sits in a band across the upper middle of the screen, which on a phone held sideways is where Pokey
   * often is (on a liana, up a tree, on a high shelf). While any part of him is in that band, the banner moves to the bottom of the
   * screen; it comes back once he has been clear of the band for a moment, so it does not flick back and forth.
   * (`?waydodge=0` turns it off, to compare)
   */
  private markWayDodge(dt: number) {
    if (!wayDodgeOn() || typeof document === 'undefined') return;
    const p = this.player;
    const w = this.viewCssW, h = this.viewCssH;
    if (!w || !h) return;
    const boss = this.markWayBoss(w, h);
    // the banner's slot (index.css .way): its top, and about two lines of height below it
    const slot = boss ? 64 : w <= 520 ? 132 : h <= 430 ? 110 : 96;
    const bandTop = slot - 12, bandBot = slot + 88;
    // (Dot is smaller than Pokey: her own body and the note under her. Upright, her nectar panel is at the bottom of the screen and
    // her camera keeps her well below the banner, so there the banner never moves down over the panel: QA, 2026-10-25)
    const dot = this.dotRun;
    const head = ((dot ? dot.fl.y - 34 : p.y - 125) - this.camera.y) * this.zoom;
    const feet = ((dot ? dot.fl.y + 40 : p.y + 10) - this.camera.y) * this.zoom;
    const under = feet > bandTop && head < bandBot && !(dot && h > w);
    if (under) {
      this.wayClearT = 0;
      if (!this.wayLow) {
        this.wayLow = true;
        document.documentElement.dataset.wayLow = '1';
      }
    } else if (this.wayLow) {
      this.wayClearT += dt;
      if (this.wayClearT > 0.8) {
        this.wayLow = false;
        delete document.documentElement.dataset.wayLow;
      }
    }
  }

  /**
   * A boss fight: Dot's banner keeps off the boss plate and off the boss herself (her weak spot shows on her body). Upright it sits at
   * the bottom (under the arena floor); held sideways it sits under the plate, narrow, on the half of the screen away from the boss
   * (index.css :root[data-way-boss]). Returns whether a fight is on.
   */
  private markWayBoss(w: number, h: number): boolean {
    const root = document.documentElement.dataset;
    const b = this.boss && !this.boss.defeated ? this.boss : null;
    if (!b) {
      if (root.wayBoss) delete root.wayBoss;
      return false;
    }
    const r = hurtRect(b);
    const sx = (r.x + r.w / 2 - this.camera.x) * this.zoom;
    let side = root.wayBoss;
    if (h > w) side = 'low';
    else if (side !== 'l' && side !== 'r') side = sx > w / 2 ? 'l' : 'r';
    // (it changes sides only once she is well over on its half, so it does not flick to and fro while she hovers in the middle)
    else if (side === 'l' && sx < w * 0.38) side = 'r';
    else if (side === 'r' && sx > w * 0.62) side = 'l';
    if (root.wayBoss !== side) root.wayBoss = side;
    return true;
  }

  /** landings, footsteps and the music's intensity (calm while exploring, fuller near danger) */
  private soundTimer = 0;
  private stepCycle = 0;
  private footfalls = 0;
  private airAt = -1;
  private updateSound(dt: number, groundedBefore: boolean, vyBefore: number, progress: number) {
    const p = this.player;
    // the stage is over (game over / victory screen up): no heartbeat, and the screen's own music intensity stands
    if (this.isGameOver) {
      sound.setLowHealth(false);
      return;
    }
    if (p.grounded && !groundedBefore && vyBefore > 140 && !p.climbing && !p.isVineSwinging) {
      sound.playLand(Math.min(1, vyBefore / 700));
      // (a hard landing buzzes: AN-9)
      if (vyBefore > HARD_LAND_VY) buzz('hardLand');
    }
    // footsteps: a soft pad as a foot comes down in his run frames (heroClips RUN_FOOTFALLS), every STEP_EVERY-th one so it stays calm
    // (Matt, 2026-10-30: about 3.3 a second at a full run). Only a footfall passed fires one, so starting or stopping adds none, and
    // none in the 0.15 s after he lands (the landing has its own sound)
    const falls = footfallsBetween(this.stepCycle, p.walkCycle);
    this.stepCycle = p.walkCycle;
    if (!p.grounded) this.airAt = this.gameTime;
    else if (falls > 0 && !p.climbing && Math.abs(p.vx) > 25 && this.gameTime - this.airAt > 0.15) {
      this.footfalls += falls;
      if (this.footfalls >= STEP_EVERY) {
        this.footfalls = 0;
        sound.playStep();
      }
    }

    this.soundTimer -= dt;
    if (this.soundTimer > 0) return;
    this.soundTimer = 0.25;
    let v = 0.3 + 0.25 * progress;
    let near = 9999;
    for (const e of this.enemies) {
      if (e.defeated) continue;
      const d = Math.hypot(e.x - p.x, (e.y - p.y) * 0.6);
      if (d < near) near = d;
    }
    if (near < 460) v += 0.32 * (1 - near / 460);
    if (this.boss && !this.boss.defeated) {
      const b = this.boss;
      v = 0.55 + 0.4 * (1 - Math.max(0, b.hp) / Math.max(1, b.maxHp)) + (b.telegraphTimer > 0 ? 0.08 : 0);
    }
    if (p.activePowerUp === 'invincible' || p.activePowerUp === 'speed') v = Math.max(v, 0.95);
    sound.setIntensity(Math.min(1, v));
    sound.setLowHealth(this.lives <= 1 && p.hp <= 1);
    sound.setMusicState(this.musicState(near));
    sound.lullaby(!!this.pieceMusic()?.lullaby);
  }

  /**
   * What is happening, for the music to follow (audio/adaptive.ts; Matt approved the music, 2026-10-29): it answers each change on its next
   * bar line, so this only has to say what is true now.
   *   danger  an animal within reach, 1-8's collapsing branch on the move, 6-8's tide close under him
   *   dark    World 3's and World 8's dark stretches (the same fade the screen uses)
   *   exit    the open exit totem coming into reach
   *   puzzle  inside a puzzle room that is not solved yet (a quiet bed to think over)
   *   boss    the fight's phase, 1 to 3 (0 when there is none, or it has fallen)
   */
  private musicState(near: number) {
    const full = this.pieceMusic()?.full ?? null;
    const p = this.player;
    const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
    let danger = clamp01((300 - near) / 120);
    if (this.tide?.on && this.tide.y - p.y < 260) danger = 1;
    const boss = this.boss && !this.boss.defeated ? Math.max(1, Math.min(3, this.boss.phase)) : 0;
    const exitItem = boss ? undefined : this.collectibles.find((c) => c.type === 'exit_totem' && !c.isLocked);
    // (ENG-W5H: and in a moonflower's light the piece fills in the same way, as far as the stare has him: w5Moon.ts)
    // (a piece that has a say in it has no way out to swell towards)
    const exit = full !== null ? 0 : Math.max(exitItem ? clamp01((900 - Math.abs(exitItem.x - p.x)) / 500) : 0, this.w5?.stare ?? 0);
    const room = this.kit?.inRoom ?? -1;
    const puzzle = room >= 0 && !this.kit!.solved(room) ? 1 : 0;
    // (a hum stage: the band's layers, and the recorded piece rests: adaptive.ts humBand)
    return { danger: boss ? 0 : danger, dark: this.darkShow, exit, puzzle, boss, band: this.humMusic ? this.humMusic.layers : null, full };
  }
  /** a piece of the stage has a say in how full the music is (StagePiece.music) */
  private pieceMusic() { for (const q of this.pieces) { const m = q.music?.(); if (m) return m; } return null; }

  // ===========================================================================================
  // The boss fight (rules live in bossAI.ts and bossDefs.ts; this is the part that touches the world)
  // ===========================================================================================

  /** what the boss may ask of the world this tick */
  private bossContext(): BossCtx {
    const p = this.player;
    const arena = this.currentStage.arena ?? { left: 0, right: this.currentStage.config.levelWidth, floor: 560 };
    if (!this.bossCtx) {
      const world = this.currentStage.config.worldIndex;
      this.bossCtx = {
        px: p.x,
        py: p.y,
        pGrounded: p.grounded,
        pDucking: p.ducking,
        arena,
        rnd: Math.random,
        hazards: this.hazards,
        minionsAlive: 0,
        spawnMinion: (kind, x, y) => this.spawnMinion(kind, x, y),
        shake: (a) => {
          this.camera.trauma = Math.min(1, Math.max(this.camera.trauma, a));
          // (a slam that shakes the arena hard buzzes: AN-9)
          if (a >= 0.5) buzz('bossSlam');
        },
        roar: () => sound.playBossRoar(world),
        thud: (heavy) => sound.playHitImpact(heavy ?? true, bossMaterial(world)),
        debris: (x, y, color) => this.spawnDebrisBurst(x, y, color),
        text: (msg, x, y, color) => this.addFloatingText(msg, x, y, color),
        dropMinion: (kind, x) => {
          const a = this.currentStage.arena;
          if (!a) return;
          const id = 9000 + this.minionSeq++;
          const e = {
            id, type: kind, x, y: a.floor - 14, vx: 28, vy: 0, width: 38, height: 22, hp: 1, maxHp: 1, facing: x > this.player.x ? -1 : 1,
            patrolMinX: Math.max(a.left + 30, x - 160), patrolMaxX: Math.min(a.right - 30, x + 160), attackCooldown: 0.9, telegraphTimer: 0,
            isAttacking: false, animTimer: 0, hitFlashTimer: 0, defeated: false, koTimer: 0, behaviorTimer: 0, minion: true,
          } as Enemy;
          this.ringDrops.push({ e, t: 0, delay: this.ringDrops.length * 0.3 });
          sound.playWhoosh();
        },
        tellMul: this.easy ? 1.3 : 1,
        openMul: this.openMul,
        dropHeart: (x) => {
          const a = this.currentStage.arena;
          if (!a) return;
          this.collectibles.push({ id: 80000 + this.minionSeq++, type: 'heart', x, y: a.floor - 40, collected: false, bobPhase: 0 });
          this.spawnSparkBurst(x, a.floor - 60, '#fda4af');
        },
        onPillar: (pl, broke) => this.pillarSlammed(pl, broke),
        guide: (key, line) => {
          const id = this.currentStage.config.id;
          if (tipHeard(id, 'boss:' + key)) return false;
          markTipHeard(id, 'boss:' + key);
          this.guide(line, 3.6);
          this.bossGuideUp = true;
          this.bossGuideIn = this.boss?.ai?.state ?? '';
          return true;
        },
        crackPerches: (phase) => {
          for (const pl of this.platforms) {
            if (pl.crackFrom === undefined || pl.crackFrom > phase || pl.type === 'fragile') continue;
            pl.type = 'fragile';
            pl.crumbleAfter = 2.0;
            this.spawnDebrisBurst(pl.x + pl.width / 2, pl.y + 4, '#a16207');
          }
        },
      };
    }
    const c = this.bossCtx;
    c.pillars = this.skyPillars ?? undefined;
    c.px = p.x;
    c.py = p.y;
    c.pGrounded = p.grounded;
    c.pDucking = p.ducking;
    c.arena = arena;
    let alive = 0;
    for (const e of this.enemies) if (e.minion && !e.defeated) alive++;
    c.minionsAlive = alive;
    return c;
  }

  /** 4-10: her dive or swoop hit a rock pillar. It shakes and cracks; the slam that breaks it knocks its top off and leaves a stump */
  private pillarSlammed(pl: SkyPillar, broke: boolean) {
    const i = this.skyPillars?.indexOf(pl) ?? -1;
    const plat = this.platforms.find((q) => q.pillar === i);
    if (!plat) return;
    const floor = plat.y + plat.height;
    for (let k = 0; k < (broke ? 5 : 2); k++) this.spawnDebrisBurst(pl.x + (Math.random() - 0.5) * pl.w, plat.y + Math.random() * plat.height, '#a8a29e');
    if (broke) {
      plat.y = floor - PILLAR.stump;
      plat.height = PILLAR.stump;
      sound.playHitImpact(true, 'armor');
      this.camera.trauma = Math.max(this.camera.trauma, 0.8);
    }
  }

  /**
   * 4-10: what the Sky Sovereign's screech and gust do to him (sovereignFight.ts), and her feathers stopping on the rocks. A screech's front
   * shoves him once as it passes (not behind a rock; crouched, much less); the gust pushes him while it blows (the leaf rides it).
   */
  private stepSkyFight(b: BossEntity, c: BossCtx, dt: number) {
    const p = this.player;
    const floor = c.arena.floor;
    const ps = this.skyPillars ?? [];
    this.bossShove = fadeShove(this.bossShove, dt);
    let gust = 0;
    const bodyTop = playerHurtRect(p).y;
    const free = !p.climbing && !p.isVineSwinging && !p.hanging;
    for (const h of this.hazards) {
      if (h.kind !== 'push') continue;
      const src = h.src ?? h.x;
      const dir: 1 | -1 = h.dir >= 0 ? 1 : -1;
      if (h.look === 'screech') {
        if (h.shoved || (p.x - src) * dir < 0 || (h.x - p.x) * dir < 0) continue;
        h.shoved = true;
        const v = free ? screechShove({ ps, srcX: src, dir, px: p.x, bodyTop, floor, ducking: p.ducking, grounded: p.grounded }) : 0;
        if (v !== 0) {
          this.bossShove = v;
          this.camera.trauma = Math.min(1, Math.max(this.camera.trauma, 0.35));
          this.addFloatingText(p.ducking && p.grounded ? 'HOLD ON!' : 'BLOWN BACK!', p.x, p.y - 80, '#bae6fd');
        }
      } else if (h.look === 'gust' && free) {
        gust = gustPush({ ps, srcX: src, dir, phase: b.phase, px: p.x, bodyTop, floor, grounded: p.grounded, gliding: this.glide.on });
      }
    }
    this.bossGust = gust;
    // the chimes ring while she winds up her wingbeats (sovereignArt.ts swings them)
    const br = b.ai;
    if (br?.move === 'wingGust' && br.state === 'tell') {
      this.chimeT -= dt;
      if (this.chimeT <= 0) {
        this.chimeT = 0.32;
        sound.playVineGrab();
      }
    } else this.chimeT = 0;
    // her feathers do not go through rock
    for (const h of this.hazards) {
      if (h.kind !== 'bolt' || h.life <= 0) continue;
      for (const pl of ps) {
        if (Math.abs(h.x - pl.x) < pl.w / 2 + h.w / 2 && h.y > floor - pl.h - h.h / 2) {
          h.life = 0;
          this.spawnSparkBurst(h.x, h.y, '#fde68a');
          break;
        }
      }
    }
  }

  /** a summoned animal joins the fight */
  private spawnMinion(kind: 'spider' | 'snake' | 'ocelot' | 'frog' | 'eagle' | 'tayra', x: number, y: number) {
    const arena = this.currentStage.arena;
    if (!arena) return;
    const f = arena.floor;
    const id = 9000 + this.minionSeq++;
    const mk = (w: number, h: number, hp: number, oy: number, vx: number): Enemy => ({
      id, type: kind, x, y: f - oy, vx, vy: 0, width: w, height: h, hp, maxHp: hp, facing: vx >= 0 ? 1 : -1,
      patrolMinX: arena.left + 30, patrolMaxX: arena.right - 30, attackCooldown: 1.2, telegraphTimer: 0, isAttacking: false,
      animTimer: 0, hitFlashTimer: 0, defeated: false, koTimer: 0, behaviorTimer: 0, minion: true,
    });
    let e: Enemy;
    if (kind === 'ocelot') e = mk(48, 28, 2, 18, x < (arena.left + arena.right) / 2 ? 55 : -55);
    else if (kind === 'tayra') e = mk(46, 26, 1, 15, 70);
    else if (kind === 'spider') {
      e = mk(34, 22, 1, 12, 0);
      (e as unknown as { noThread: boolean }).noThread = true;
    } else e = mk(38, 22, 1, 14, 30);
    e.x = Math.max(arena.left + 30, Math.min(arena.right - 30, x));
    this.enemies.push(e);
    this.spawnDebrisBurst(e.x, f - 10, '#e5e7eb');
  }

  /**
   * A boss with its own lair makes an entrance (see bossEntrance.ts): everything else holds still while the screen goes dark,
   * the eyes open, the boss is revealed, roars and its name lands. Returns true while it plays.
   */
  private stepEntrance(dt: number): boolean {
    const b = this.boss;
    const def = this.bossDef;
    if (!b || !def?.lair || b.defeated || !b.ai) return false;
    if (!this.entrance) {
      if (this.entranceDone) return false;
      const total = takeEntranceLength(this.currentStage.config.id);
      const tea = def.entrance?.tea && total >= ENTRANCE_LONG ? { home: b.x } : null;
      this.entrance = { t: 0, total, roared: false, named: false, tea };
      this.bossIntro = true; // the usual first roar is part of the entrance instead
      b.ai.alpha = 0;
      this.reportBoss();
    }
    const en = this.entrance;
    en.t += dt;
    const beat = entranceBeat(en.t, en.total, !!en.tea);
    b.ai.alpha = beat.reveal;
    b.ai.intro = beat.u;
    if (en.tea && this.currentStage.arena) {
      // her tea: at the painted table (facing it from its right, so the pot she holds is over it) until she has roared, then she
      // skitters back, still facing the sloth, to where the fight starts her
      const a = this.currentStage.arena;
      const view = { x: this.camera.x, y: this.camera.y, vw: this.camera.viewportWidth, vh: this.camera.viewportHeight };
      const home = this.teaHome();
      const at = Math.min(en.tea.home, queenTeaTableX(view, a) + TEA_STAND);
      const back = Math.max(0, Math.min(1, (beat.u - 0.7) / 0.22));
      b.x = at + (home - at) * back * back * (3 - 2 * back);
      b.facing = -1;
    }
    const world = this.currentStage.config.worldIndex;
    if (beat.roaring && !en.roared) {
      en.roared = true;
      sound.playBossRoar(world);
      this.camera.trauma = Math.max(this.camera.trauma, 0.85);
    }
    if (beat.nameAlpha > 0.5 && beat.nameIn < 0.06 && !en.named) {
      en.named = true;
      sound.playHitImpact(true, bossMaterial(world));
      this.camera.trauma = Math.max(this.camera.trauma, 0.5);
    }
    // a low rumble while it is revealed
    if (beat.reveal > 0.02 && beat.reveal < 0.98) this.camera.trauma = Math.max(this.camera.trauma, 0.22);
    this.camera.trauma = Math.max(0, this.camera.trauma - dt * 1.6);
    this.bossFrame(dt);
    this.updateCamera(dt);
    // Dot says the fight's opening tip during the entrance, before the boss wakes, so her bubble is gone by the time it moves (QA
    // v189, 1-10 upright: it filled the arena for 10-21 s of the fight)
    if (en.t >= en.total * 0.45) {
      const start = def.guide?.start;
      if (start && !tipHeard(this.currentStage.config.id, 'boss:start')) {
        markTipHeard(this.currentStage.config.id, 'boss:start');
        this.guide(start, 5);
      }
    }
    if (en.t >= en.total) {
      if (en.tea) b.x = this.teaHome();
      this.entrance = null;
      this.entranceDone = true;
      // (a tap made to skip the entrance is not played on the fight's first frame, seconds later)
      this.dropPresses();
      b.ai.intro = undefined;
      const start = def.guide?.start;
      if (start && !tipHeard(this.currentStage.config.id, 'boss:start')) {
        markTipHeard(this.currentStage.config.id, 'boss:start');
        this.guide(start, 5);
      }
      b.ai.alpha = 1;
      b.ai.state = 'roar';
      b.ai.t = 0;
      b.ai.hold = 0.35;
      b.ai.roarReason = 'enter';
      this.reportBoss();
    }
    return true;
  }

  private updateBoss(dt: number) {
    const b = this.boss!;
    const def = this.bossDef!;
    const br = b.ai;
    if (!br) return;
    const p = this.player;
    const c = this.bossContext();
    const world = this.currentStage.config.worldIndex;
    if (b.hitFlashTimer > 0) b.hitFlashTimer -= dt;
    b.behaviorTimer += dt;

    if (!this.bossIntro) {
      this.bossIntro = true;
      sound.playBossRoar(world);
      this.camera.trauma = Math.max(this.camera.trauma, 0.5);
    }

    if (br.state === 'dying') {
      this.stepBossDeath(b, def, dt);
      return;
    }

    const prevPhase = b.phase;
    const prevState = br.state;
    const wasOpen = weakOpen(b, def);
    const guideWas = this.bossGuideUp;
    const guideN = this.guideN;
    stepBoss(b, def, c, dt);
    // Dot's fight line belongs to the moment it was said: when a new move begins (or a life is lost) it goes, so "get her head" never
    // hangs over the next attack
    if (guideWas && this.bossGuideUp && br.state === 'tell' && prevState !== 'tell' && this.guideN === guideN) this.clearGuide();
    // (a warning said in a wind-up goes when that attack is over: "stay down" is not left up once the sweep has passed)
    else if (guideWas && this.bossGuideUp && this.bossGuideIn === 'tell' && prevState === 'act' && br.state !== 'act' && this.guideN === guideN) this.clearGuide();
    // the opening begins: a chime, and for a giant with a glowing spot a NOW! over it (a crash already says DIZZY!, CAUGHT! ...), so the
    // moment is heard and seen wherever the eye is
    if (def.openCue && !wasOpen && weakOpen(b, def) && b.phase === prevPhase) {
      sound.playCheckpoint();
      // (Venom's head is placed by weakAt: it gets its NOW! too)
      const wr = def.weak || def.weakAt ? weakRect(b, def, c.arena.floor) : null;
      if (wr && br.state === 'rec') this.addFloatingText('NOW!', wr.x + wr.w / 2, wr.y - 18, '#fde047');
    }

    if (b.phase !== prevPhase) {
      const laid = this.hazards.length;
      def.onPhase?.(b.phase, b, c);
      for (const h of this.hazards.slice(laid)) this.arenaHazards.set(h, { ...h });
      sound.playBossRoar(this.currentStage.config.worldIndex);
      const line = def.guide?.[b.phase as 2 | 3];
      if (line) {
        const id = this.currentStage.config.id;
        if (!tipHeard(id, 'boss:' + b.phase)) {
          markTipHeard(id, 'boss:' + b.phase);
          this.guide(line, 4);
        }
      }
    }
    // every guardian winds up with its own sound (SN-4: it was a jaguar's growl for all but Venom Fang; polish-sfx's recordings)
    if (br.state === 'tell' && prevState !== 'tell') sound.playBossTell(this.currentStage.config.worldIndex);
    if (br.state === 'act' && prevState !== 'act') {
      if (br.move === 'screech') sound.playEagleScreech();
      else sound.playWhoosh();
    }
    if (br.state === 'stun' && prevState !== 'stun') this.hitstopTimer = Math.max(this.hitstopTimer, 0.08);

    stepHazards(this.hazards, c.arena, dt, {
      land: (x, y, heavy, color) => {
        this.camera.trauma = Math.min(1, Math.max(this.camera.trauma, heavy ? 0.4 : 0.2));
        sound.playHitImpact(heavy, bossMaterial(world));
        this.spawnDebrisBurst(x, y - 6, color);
      },
    });

    if (this.skyPillars) this.stepSkyFight(b, c, dt);

    // ---- what hurts Pokey ----
    const boxes: Rect[] = [];
    if (bodyHurts(b, def)) boxes.push({ x: b.x - b.width / 2, y: b.y - b.height / 2, w: b.width, h: b.height });
    for (const r of br.hurt) boxes.push(r);
    const hz: Array<{ r: Rect; h: BossHazard }> = [];
    for (const h of this.hazards) {
      const r = hazardBox(h);
      if (r) hz.push({ r, h });
    }
    if (this.debugBoxes) {
      for (const r of boxes) this.dbgHurt.push(r);
      for (const z of hz) this.dbgHurt.push(z.r);
    }
    const pb = this.pBox();
    const bodyN = boxes.length - br.hurt.length;
    for (let i = 0; i < boxes.length; i++) {
      const r = boxes[i];
      if (checkAABBCollision(...pb, r.x, r.y, r.w, r.h)) {
        if (p.invincibleTimer <= 0) this.noteBossHurt(i < bodyN ? 'body' : 'strike', br.state, br.move, br.t);
        this.damagePlayer(1, b.x);
        break;
      }
    }
    for (const { r, h } of hz) {
      if (!checkAABBCollision(...pb, r.x, r.y, r.w, r.h)) continue;
      if (h.dmg > 0 && p.invincibleTimer <= 0 && this.stompGrace <= 0) this.noteBossHurt('hazard:' + h.kind, br.state, br.move, br.t);
      if (h.eff === 'slow') {
        if (this.slowTimer <= 0) this.addFloatingText('STUCK!', p.x, p.y - 50, '#e2e8f0');
        this.slowTimer = Math.max(this.slowTimer, h.kind === 'puddle' ? 0.4 : 2.5);
        if (h.kind !== 'puddle') h.spent = true;
      }
      if (h.dmg > 0 && p.invincibleTimer <= 0 && this.stompGrace <= 0) {
        this.damagePlayer(h.dmg, h.x);
        if (h.kind === 'glob' || h.kind === 'bolt' || h.kind === 'web') h.spent = true;
        if (h.kind === 'bolt' || h.kind === 'glob') h.life = 0;
      }
    }

    this.reportBoss();
  }

  /**
   * What hurt Pokey in a boss fight, and what the boss was doing (the last 40): read by the fairness tests (bossTells.test.ts) and by
   * tools/qa/bossReach.cjs through the harness, so every heart lost can be traced to an attack and its wind-up (QA gate: "unwarned hits?")
   */
  readonly bossHurtLog: Array<{ t: number; by: string; state: string; move: string | null; bt: number }> = [];
  private noteBossHurt(by: string, state: string, move: string | null, bt: number) {
    this.bossHurtLog.push({ t: this.gameTime, by, state, move, bt });
    // (and in the play log, for the QA team: tools/playtesters/LOG_EVENTS.md `bossHurt`)
    recorder.event('bossHurt', `${by} ${state} ${move ?? '-'} ${bt.toFixed(2)}`);
    if (this.bossHurtLog.length > 40) this.bossHurtLog.shift();
  }

  private stepBossDeath(b: BossEntity, def: BossDef, dt: number) {
    const br = b.ai!;
    const end = def.ending;
    const prevT = br.t;
    br.t += dt;
    br.air += (0 - br.air) * Math.min(1, dt * (end ? 2.6 : 5));
    b.y = (this.currentStage.arena?.floor ?? 560) - b.height / 2 - br.air;
    if (end) {
      // a guardian who is beaten, not killed (Meeca's note: be kind to them): she comes down to rest, folds her wings and stays. Feathers
      // drift off her, the shaking stops, and Dot calls it over
      if (Math.random() < dt * 5) this.spawnSparkBurst(b.x + (Math.random() - 0.5) * def.w, b.y - def.h * 0.3, '#f1e4cc');
      if (br.t < 0.6) this.camera.trauma = Math.max(this.camera.trauma, 0.3);
      if (prevT < 1.2 && br.t >= 1.2) {
        this.addFloatingText(end.text, b.x, b.y - b.height * 0.45, '#fde68a', 2.2);
        if (end.line) this.guide(end.line, 3.2);
      }
    } else {
      if (Math.random() < dt * 14) this.spawnDebrisBurst(b.x + (Math.random() - 0.5) * def.w, b.y + (Math.random() - 0.5) * def.h, '#fde68a');
      if (br.t > 0.2) this.camera.trauma = Math.max(this.camera.trauma, 0.35);
    }
    if (br.t >= (end ? 3.4 : 2.0)) {
      b.defeated = true;
      this.daisyRescued = true;
      sound.playBossVictory();
      this.camera.trauma = end ? 0.3 : 0.9;
      // (it said "VICTORY! MEECA IS SAVED!" after every guardian, World 1 on: the story only frees her at the top of the mountain)
      const won = end ? 'Victory!' : this.currentStage.config.worldIndex === 10 ? 'The General is down.' : 'The way north is open.';
      this.addFloatingText(won, b.x, b.y - 70, '#ec4899');
      if (!end) this.spawnDebrisBurst(b.x, b.y, '#dc2626');
      this.bossShove = 0;
      this.bossGust = 0;
    }
    this.reportBoss();
  }

  /** tell the HUD about the boss, only when its bar would change */
  private reportBoss() {
    const b = this.boss;
    const def = this.bossDef;
    if (!b || !def || !this.callbacks.onBossUpdate) return;
    const entering = !!this.entrance;
    const sig = `${b.hp}|${b.phase}|${b.defeated ? 1 : 0}|${entering ? 1 : 0}`;
    if (sig === this.bossSig) return;
    this.bossSig = sig;
    this.callbacks.onBossUpdate(b.defeated ? null : { name: def.name, hp: b.hp, maxHp: b.maxHp, phase: b.phase, hits: this.bossHits, color: def.color, entering });
  }

  /** while the boss lives the fight is fenced in, and the camera follows both fighters */
  private bossFrame(dt: number) {
    const b = this.boss;
    const arena = this.currentStage.arena;
    if (!b || !arena || b.defeated) {
      if (this.bossZoom !== 1) {
        this.bossZoom = 1;
        this.applyZoom();
      }
      return;
    }
    const p = this.player;
    if (p.x < arena.left + 14) {
      p.x = arena.left + 14;
      if (p.vx < 0) p.vx = 0;
    } else if (p.x > arena.right - 14) {
      p.x = arena.right - 14;
      if (p.vx > 0) p.vx = 0;
    }
    // a boss whose body is a heap at one fence (Venom's coils) is a wall: no getting behind it, where no attack reaches (QA gate)
    if (this.bossDef?.blockBody) {
      const face = b.x + (b.facing < 0 ? -1 : 1) * (b.width / 2 + 10);
      if (b.facing < 0 && p.x > face) {
        p.x = face;
        if (p.vx > 0) p.vx = 0;
      } else if (b.facing > 0 && p.x < face) {
        p.x = face;
        if (p.vx < 0) p.vx = 0;
      }
    }
    // pull back just far enough that both of them fit
    const w = this.viewCssW;
    const h = this.viewCssH;
    if (!w || !h) return;
    const levelH = this.currentStage.config.levelHeight;
    const portrait = h > w;
    // in a tall narrow window the arena is wider than the screen: the boss makes its entrance close enough to be seen
    // (not during the Queen's tea: she stands at her table and the view goes to her, teaAimK)
    if (portrait && b.ai?.state === 'roar' && b.ai.roarReason === 'enter' && !this.entrance?.tea) b.x = Math.min(b.x, p.x + 540);
    const baseViewW = w / baseScale({ w, h, levelH, worldViewH: WORLD_VIEW_H, portraitViewW: PORTRAIT_VIEW_W });
    const def = this.bossDef;
    const want = bossViewWidth({
      w, h, levelH, px: p.x, bx: b.x, bw: b.width, bh: b.height, air: b.ai?.air ?? 0, arenaW: arena.right - arena.left,
      frameArena: def?.frameArena, frameAir: def?.frameAir, floorAt: this.overPad === null ? def?.floorAt : Math.min(def?.floorAt ?? 0.7, this.overPad), worldViewH: WORLD_VIEW_H, portraitViewW: PORTRAIT_VIEW_W,
      minW: def?.frameRefuges ? def.frameRefuges[1] - def.frameRefuges[0] + 30 : undefined,
    });
    // the killing blow pushes the camera in
    const target = Math.max(0.4, (baseViewW / want) * (this.slowMoLeft > 0 ? this.slowMoZoom : 1));
    const prev = this.bossZoom;
    // (a sky boss climbs fast: the view keeps up with her)
    this.bossZoom += (target - this.bossZoom) * Math.min(1, dt * (this.bossDef?.frameAir ? 3.6 : 2.2));
    if (Math.abs(this.bossZoom - prev) > 0.001) this.applyZoom();
  }

  // ===========================================================================================
  // The fight system (rules live in fight.ts; this is the part that touches the world)
  // ===========================================================================================

  /** world rect of Pokey's hurt box, as the four numbers checkAABBCollision wants */
  private pBox(): [number, number, number, number] {
    const r = playerHurtRect(this.player);
    return [r.x, r.y, r.w, r.h];
  }

  /** while winding up or striking he cannot turn around; the follow-through can */
  private facingLocked(): boolean {
    const a = this.atk;
    return !!a && phaseAt(a.move, a.t) !== 'recovery' && phaseAt(a.move, a.t) !== 'done' && !this.tapTaker();
  }

  /** the piece his tap belongs to on this stage, or none (StagePiece.takesTap) */
  private tapTaker(): StagePiece | undefined { for (const q of this.pieces) if (q.takesTap) return q; return undefined; }
  /** the share of his running speed he keeps while a move plays on the ground (1 in the air) */
  private attackMoveMul(): number {
    const a = this.atk;
    if (!a || !this.player.grounded || this.tapTaker()) return 1;
    const m = a.move;
    const t = a.t;
    if (t < m.startup + m.active) return m.moveMul;
    const u = Math.min(1, (t - m.startup - m.active) / m.recovery);
    return m.moveMul + (1 - m.moveMul) * u;
  }

  /** read the attack buttons, advance the current move, start or chain the next one */
  private updateAttack(dt: number) {
    const p = this.player;
    const inp = this.input.state;
    if (this.megaCooldown > 0) this.megaCooldown -= dt;
    this.input.megaReady = this.megaCooldown <= 0;
    if (this.chainTimer > 0) this.chainTimer -= dt;
    if (this.kickChain > 0) this.kickChain -= dt;
    if (p.grounded) this.stompChain = 0;

    // a touch jab taken back (CT-17): the finger that pressed it turned out to be a flick or a swipe. A swing still winding up stops,
    // as if never pressed; one that has struck stays
    if (inp.punchCancel) {
      inp.punchCancel = false;
      if (this.atkQueue?.want === 'punch') this.atkQueue = null;
      if (this.atk?.want === 'punch' && this.atk.t < this.atk.move.startup) { this.atk = null; this.tapTaker()?.tapUndone?.(); }
    }
    let want: AttackWant | null = null;
    if (inp.megaPunchPressed && !this.handsFull /* (ENG-W6LEAF) */) want = 'mega';
    else if (inp.kickPressed) want = 'kick';
    else if (inp.punchPressed) want = 'punch';
    if (want === 'punch' && inp.punchHold) this.jabHold = this.gameTime + inp.punchHold;
    inp.punchHold = 0;
    const face = inp.kickPressed ? inp.kickDir : 0;
    inp.megaPunchPressed = false;
    inp.kickPressed = false;
    inp.kickDir = 0;
    inp.punchPressed = false;
    // a press is remembered until the swing it came during can give way (and a little after), so a press is never lost: a tap early in a
    // long move (the hook, the jump kick) used to run out before the move ended, and nothing came of it (testers' logs, 2026-10-24)
    if (want) {
      const busy = this.atk ? Math.max(0, moveLength(this.atk.move) - this.atk.t) : 0;
      this.atkQueue = { want, ttl: Math.max(0.32, busy + 0.15), face };
    }
    else if (this.atkQueue) {
      this.atkQueue.ttl -= dt;
      if (this.atkQueue.ttl <= 0) this.atkQueue = null;
    }

    const a0 = this.atk;
    if (a0) {
      const t0 = a0.t;
      a0.t += dt;
      // (a touch jab that may yet be taken back waits in its wind-up: CT-17)
      if (a0.want === 'punch' && this.gameTime < this.jabHold) a0.t = Math.min(a0.t, Math.max(t0, a0.move.startup - 1e-3));
      const taker = this.tapTaker();
      if (taker) { if (a0.t >= a0.move.startup) { this.atk = null; if (a0.want) taker.takesTap!(a0.want); } this.syncAttackPose(); return; }
      // (ENG-W5D: a tap a piece takes is no punch)
      if (!a0.sounded && a0.t >= a0.move.startup && a0.want === 'punch' && this.pieces.some((q) => q.tap?.(this.pieceHost))) { this.endAttack(); this.atkQueue = null; this.syncAttackPose(); return; }
      if (!a0.sounded && a0.t >= a0.move.startup) {
        a0.sounded = true;
        this.onStrikeBegin(a0.move);
      }
      this.strike(a0, t0, a0.t);
      // (his punch is heard when its strike is over: by then it is known whether it rang a sounding thing, ENG-NOISE)
      if (!a0.noised && a0.t >= a0.move.startup + a0.move.active) this.blowNoise(a0);
      if (a0.t >= moveLength(a0.move)) this.endAttack();
    }

    if (this.atkQueue) {
      const q = this.atkQueue;
      const a = this.atk;
      if (q.want === 'mega' && this.megaCooldown > 0) {
        this.atkQueue = null;
      } else if (!a || canCancel(a.move, a.t, a.connected) || (a.move.id === 'airKick' && p.grounded && a.t >= a.move.startup)) {
        // (a jump kick ends the moment he lands if another press is waiting: it used to play on along the ground and swallow the punch)
        this.atkQueue = null;
        if (a) this.endAttack();
        this.startAttack(q.want, q.face); this.tapTaker()?.tapBegins?.(q.want);
      }
    }
    this.syncAttackPose();
  }

  private startAttack(want: AttackWant, face = 0) {
    const p = this.player;
    const inp = this.input.state;
    const id = chooseMove(want, !p.grounded, this.lastPunch, this.chainTimer > 0);
    const move = MOVES[id];
    // a flicked kick goes the way the thumb flicked, even against the way the other thumb steers (QA, World 5: running right with a
    // spider rushing from behind, a kick flicked left at it went right, the way he was steering, whiffed, and the spider bit)
    if (face) p.facing = face > 0 ? 1 : -1;
    else if (inp.left && !inp.right) p.facing = -1;
    else if (inp.right && !inp.left) p.facing = 1;
    if (id === 'mega') this.megaCooldown = 1.0;
    if (id === 'kick') this.kickTurn = this.kickChain > 0 ? this.kickTurn + 1 : 0;
    this.chainTimer = 0;
    this.atk = { move, t: 0, id: ++this.swingId, connected: false, lunged: false, hits: new Set(), sounded: false, want };
  }

  private endAttack() {
    const a = this.atk;
    if (!a) return;
    // (a blow cut short inside its strike, by the next press: its noise still goes, once)
    if (a.sounded && !a.noised) this.blowNoise(a);
    const id = a.move.id;
    this.lastPunch = id === 'jab' || id === 'cross' ? id : null;
    this.chainTimer = this.lastPunch ? 0.35 : 0;
    this.kickChain = id === 'kick' ? 0.5 : 0;
    this.atk = null;
  }

  /**
   * A blow's noise into the cast's one channel (ENG-NOISE; castPlay.ts noise): his punch at his place, a kick or a mega the same: once a
   * swing, when its strike is over. A blow that rang a sounding thing makes no noise of its own: that thing's sound is the only one (its
   * own noise would call a hunter to HIM, not to the stone: 3-3.md). Heard only from the world that teaches noise (castPlay.ts)
   */
  private blowNoise(a: NonNullable<GameEngine['atk']>) {
    a.noised = true;
    if (a.rang || !this.cast) return;
    const p = this.player;
    this.cast.noise(punchNoise(p.x, p.y, this.gameTime));
  }

  /** the strike starts: the swoosh, the step forward, the shake of a mega punch */
  private onStrikeBegin(m: MoveSpec) {
    const p = this.player;
    if (m.kind === 'punch') sound.playPunch();
    else if (m.kind === 'kick') sound.playKick();
    else {
      sound.playMegaPunch();
      this.camera.trauma = Math.min(1, this.camera.trauma + 0.4);
      this.addFloatingText('MEGA PUNCH!', p.x, p.y - 50, '#fde047');
    }
    if (m.lunge && p.grounded) p.vx = Math.max(-380, Math.min(380, p.vx + p.facing * m.lunge));
  }

  /** a little one is free: out of its cage (punched open, or lifted out on its pulley, puzzlePlay.ts) */
  private freeCritter(c: Collectible) {
    if (c.collected) return;
    c.collected = true;
    c.freedAt = this.gameTime;
    // (a flood's clock starts at its start cage, the last one met: flood.ts)
    this.floodClock?.freed(c.id, this.gameTime);
    this.player.crittersRescued++;
    // (2-3: the little one drops out and follows him; the goal counts it once it is home, rescueCount)
    if (this.follow && c.critter) this.follow.free(c.critter, { x: c.x, y: c.y }, this.landUnder(c.x, c.y + 26));
    this.runScore += 400;
    sound.playCritterRescued();
    this.addFloatingText('+400', c.x, c.y - 30, '#c084fc');
  }

  /** refined controls: is an animal, the boss or a cage close enough that a sideways flick should kick? */
  private somethingToKick(): boolean {
    const p = this.player;
    const cx = p.x + p.width / 2, cy = p.y - p.height / 2;
    const near = (x: number, y: number) => Math.abs(x - cx) < KICK_NEAR_PX && Math.abs(y - cy) < KICK_NEAR_PX * 0.6;
    for (const e of this.enemies) if (!e.defeated && near(e.x + (e.width ?? 0) / 2, e.y)) return true;
    if (this.boss && near(this.boss.x, this.boss.y)) return true;
    for (const c of this.collectibles) if (c.type === 'cage' && !c.collected && !this.kit?.holdsCage(c) && near(c.x, c.y)) return true;
    return false;
  }

  /** which stretch the recorder says he is in (it changes only once he is well into the next one) */
  private sectionTrack = new SectionTrack();
  /** the control-test recorder: where Pokey is, what he is doing and which stretch of the test he is on */
  private recordPokey() {
    const p = this.player;
    const st = this.input.state;
    let s = p.climbing ? 'c' : p.isVineSwinging ? 's' : p.hanging ? 'h' : p.grounded ? (p.ducking ? 'k' : 'g') : 'a';
    if (p.attackMove) s += ':' + p.attackMove;
    // Meeca's stage: the column carrying her in line, or Pell walking her back after a catch (QA read 0.8 s of her moving with no
    // finger down as a loss of control: it was the march, meecaPlay.ts after(); the log now says so)
    if (this.mc) s += this.mc.phase !== 'play' && this.mc.phase !== 'last' ? `:${this.mc.phase}` : this.mc.carvingNow ? ':carve' : '';
    // what the controls are holding (touch, pad or keys alike)
    const held = (st.left ? 'L' : '') + (st.right ? 'R' : '') + (st.up ? 'U' : '') + (st.down ? 'D' : '');
    if (held) s += '/' + held;
    // (with hysteresis: swinging over the line between two stretches no longer flips the label back and forth, sectionTrack.ts)
    const section = this.proto ? this.sectionTrack.update(this.proto.beats, p.x, this.gameTime, !!p.isVineSwinging) : '';
    recorder.pokey(p.x, p.y, p.vx, p.vy, s, section);
  }

  /** copy the move's progress into the player state the drawing reads */
  private syncAttackPose() {
    const p = this.player;
    const a = this.atk && this.tapTaker() ? null : this.atk;
    if (!a) {
      p.punching = false;
      p.kicking = false;
      p.attackType = 'none';
      p.swingCock = 0;
      p.swingReach = 0;
      p.attackMove = undefined;
      p.attackU = undefined;
      return;
    }
    const m = a.move;
    p.attackMove = m.id === 'kick' && this.kickTurn % 2 ? 'kick2' : m.id;
    p.attackU = Math.min(1, a.t / Math.max(0.001, moveLength(m)));
    p.punching = m.kind !== 'kick';
    p.kicking = m.kind === 'kick';
    p.attackType = m.kind;
    p.punchType = m.kind === 'mega' ? 'mega' : 'normal';
    const left = Math.max(0.001, moveLength(m) - a.t);
    p.punchTimer = left;
    p.kickTimer = left;
    const sp = swingPose(m, a.t);
    p.swingCock = sp.cock;
    p.swingReach = sp.reach;
  }

  /** test everything the strike zone covered since the last tick against animals, the boss and cages (each once per swing) */
  private strike(a: NonNullable<GameEngine['atk']>, t0: number, t1: number) {
    const p = this.player;
    const m = a.move;
    const box = sweptBox(m, t0, t1, { x: p.x, y: p.y, facing: p.facing });
    if (box) this.dbgStrike = box;
    if (!box) return;

    for (const e of this.enemies) {
      if (e.defeated || a.hits.has(e.id)) continue;
      const hr = hurtRect(e);
      if (!rectsOverlap(box, hr)) continue;
      a.hits.add(e.id);
      this.hitEnemy(e, m, box, hr, a);
    }

    // a blow on a led little one that is a want's (3-9's blind salamander: lead.ts; its want is its id): the want's wrong try, never a
    // hurt (ENG-BAT job 4b: a led one has no cast body and no block, so no blow on it ever reached its want)
    if (this.wants) for (const q of this.leads) if (q.l.phase !== 'home' && rectsOverlap(box, ledBox(q.l))) this.wants.wrong(q.row.id, 'punch');
    // a blow on a want's block (the bat in its gap): the not-that, never a hurt (wantPlay.ts)
    if (this.wants?.strike(box)) {
      a.connected = true;
      sound.playWhoosh();
    }
    // a blow on a drop trap's handle lets its load go (castPlay.ts): shake the vine, cut the tendril
    const sprung = this.cast?.strike(box);
    if (sprung) {
      a.connected = true;
      this.hitstopTimer = Math.max(this.hitstopTimer, 0.04);
      sound.playWhoosh();
      this.spawnDebrisBurst(sprung.x, sprung.y - 70, '#65a30d');
      recorder.event('trap', sprung.kind);
    }

    // a blow on a sounding thing (a chime stone; castPlay.types.ts SoundPost): it rings, once a swing, and its sound is the blow's only
    // noise (blowNoise; ENG-NOISE)
    const si = this.cast && !a.rang ? this.cast.soundAt(box) : -1;
    if (si >= 0) {
      a.rang = true;
      a.connected = true;
      this.hitstopTimer = Math.max(this.hitstopTimer, 0.04);
      sound.playShrineUnlocked();
      this.cast!.ring(si, this.gameTime);
    }

    const b = this.boss;
    if (b && !b.defeated && !a.hits.has(-1)) {
      const hr = hurtRect(b);
      const wr = this.bossDef ? weakRect(b, this.bossDef, this.currentStage.arena?.floor ?? 560) : null;
      if (rectsOverlap(box, hr) || (wr && rectsOverlap(box, wr))) {
        a.hits.add(-1);
        a.connected = true;
        this.hitBoss(b, m, box, hr);
      }
    }

    for (const c of this.collectibles) {
      if (c.type !== 'cage' || c.collected || a.hits.has(1_000_000 + c.id)) continue;
      const cr: Rect = { x: c.x - 24, y: c.y - 26, w: 48, h: 52 };
      if (!rectsOverlap(box, cr)) continue;
      a.hits.add(1_000_000 + c.id);
      // (a reed cage hung over the water, World 2: too tough to break, the pulley lifts it out: puzzlePlay.ts)
      if (this.kit?.holdsCage(c)) {
        // (the cage room's own lines say the basket lifts it)
        continue;
      }
      a.connected = true;
      c.cageHp = (c.cageHp ?? 2) - m.damage;
      this.hitstopTimer = Math.max(this.hitstopTimer, 0.04);
      sound.playHitImpact(true, 'chitin');
      this.spawnDebrisBurst(c.x, c.y, '#ca8a04');
      if (c.cageHp <= 0) this.freeCritter(c);
      else {
        this.addFloatingText('CRACK!', c.x, c.y - 20, '#fef08a');
      }
    }
  }

  /**
   * A spider rushing in this frame, after the strike was tested: if it has run into the reach of a punch or kick he has already thrown
   * (winding up or striking), the blow lands now, before it can bite. The strike is tested before the animals move, so a spider stepping
   * into a fist a frame from landing used to bite first and be beaten the frame after: a trade for a well-timed tap. True when it was hit.
   */
  private ranOntoBlow(e: Enemy): boolean {
    const a = this.atk;
    if (!a || a.hits.has(e.id)) return false;
    const m = a.move;
    const ph = phaseAt(m, a.t);
    if (ph !== 'startup' && ph !== 'active') return false;
    const p = this.player;
    const box = moveBox(m, ph === 'startup' ? m.startup : a.t, { x: p.x, y: p.y, facing: p.facing });
    if (!box) return false;
    const hr = hurtRect(e);
    if (!rectsOverlap(box, hr)) return false;
    a.hits.add(e.id);
    this.hitEnemy(e, m, box, hr, a);
    return true;
  }

  private hitEnemy(e: Enemy, m: MoveSpec, box: Rect, hr: Rect, a: NonNullable<GameEngine['atk']>) {
    const p = this.player;
    const dir: 1 | -1 = m.kind === 'mega' ? (e.x >= p.x ? 1 : -1) : p.facing;
    if (e.kit) {
      this.castBlow(e, m, box, hr, a);
      return;
    }
    // a river snapper hides from a blow to its face; its shell can be kicked away (predatorAI.ts turtleGuard)
    if (e.type === 'turtle') {
      const g = turtleGuard(e, p.x, m.kind === 'kick');
      if (g !== 'hit') {
        a.connected = true;
        this.hitstopTimer = Math.max(this.hitstopTimer, 0.05);
        sound.playHitImpact(g === 'slide', 'armor');
        const cp = contactPoint(box, hr);
        this.spawnSparkBurst(cp.x, cp.y, '#e2e8f0');
        if (g === 'shell') {
          e.state = 'shell';
          e.stateT = 0;
          e.vx = 0;
          if (e.royal) {
            // the river king's guard blocks with his spear
            if (!this.guardTold) this.guide('Head-on he blocks. Flick sideways to kick!', 3);
            else this.addFloatingText('CLANK!', e.x, e.y - 50, '#cbd5e1');
            this.guardTold = true;
          } else {
            if (!this.turtleTold) this.guide('Head-on it hides. Flick sideways to kick!', 3);
            else this.addFloatingText('TINK!', e.x, e.y - 30, '#cbd5e1');
            this.turtleTold = true;
          }
        } else if (g === 'slide') {
          e.state = 'slide';
          e.stateT = 0;
          e.slideDir = dir;
          this.addFloatingText(e.royal ? 'OOF! WHOA!' : 'WHOOSH!', e.x, e.y - (e.royal ? 56 : 30), '#fef08a');
        } else {
          e.x += dir * 10;
          this.addFloatingText('TINK!', e.x, e.y - 30, '#cbd5e1');
        }
        return;
      }
    }
    const wasCommitted = isCommitted(e);
    const res = resolveMelee(e, m, dir);
    applyHit(e, res);
    a.connected = true;
    const cp = contactPoint(box, hr);
    const kick = m.kind === 'kick';
    if (kick) this.statKicks++;
    else this.statPunches++;

    // weight: the game freezes a moment, the screen shakes, and the blow sounds like what it hit
    this.hitstopTimer = Math.max(this.hitstopTimer, res.killed ? m.hitstop * 1.5 : m.hitstop);
    this.camera.trauma = Math.min(1, this.camera.trauma + m.shake * (res.armored ? 0.5 : 1));
    sound.playHitImpact(m.heavy || res.killed, materialFor(e.type));
    if (kick) this.spawnKickHitBurst(cp.x, cp.y);
    else this.spawnClawHitSparks(cp.x, cp.y, m.heavy);
    if (m.heavy) p.vx -= p.facing * 45; // a heavy blow pushes back on him a little too

    this.comboCount++;
    this.comboResetTimer = 2.0;
    const pts = calculateHitScore(e.type, m.kind === 'mega', this.comboCount) * (kick ? 2 : 1);
    this.runScore += pts;

    // a kick from the air bounces him off the animal, ready to go again
    if (m.id === 'airKick') {
      p.vy = -420;
      p.jumpsLeft = Math.max(p.jumpsLeft, 1);
      p.isDoubleJumping = false;
      this.launched = true;
    }

    if (e.type === 'eagle') {
      this.spawnEagleFeatherBurst(e.x, e.y);
      if (!res.killed && res.interrupt) {
        e.swoopPhase = 'hover';
        e.hoverTimer = 0.9;
        e.isAttacking = false;
      }
    }

    if (res.killed) {
      this.knockOut(e, dir, `+${pts}`);
      return;
    }
    if (res.interrupt && isPredator(e.type)) staggerPredator(e);
    const label = res.armored ? 'TOUGH!' : wasCommitted ? 'STOPPED!' : this.comboCount >= 3 ? `${this.comboCount} HITS!` : 'HIT!';
    this.addFloatingText(label, e.x, e.y - 24, res.armored ? '#cbd5e1' : '#fef08a');
  }

  /** the stage's runtime pieces from its own data (pieces/index.ts): every registered kind is asked; a kind it lays none of starts none */
  private startPieces() {
    this.heatP = null;
    this.pieces = startPieces(this.currentStage, this.pieceHost);
    this.handsFull = false; // (ENG-W6LEAF)
    this.stroke = (this.pieces.find((q) => q.kind === 'stroke') as import('./pieces/strokePiece.ts').StrokePiece | undefined) ?? null; // (ENG-W6STROKE)
    this.openW = (this.pieces.find((q) => q.kind === 'openWater') as OpenWaterPiece | undefined) ?? null; // (ENG-SWIM)
    this.heatP = (this.pieces.find((q) => q.kind === 'heat') as HeatPiece | undefined) ?? null; // (ENG-W9HEAT)
    for (const q of this.pieces) if (q.placed) { q.placed(this.pieceHost); this.openW?.respawn(); } // (ENG-W6LIGHTS: a stage's first picture has its lights as they are)
    this.basket = (this.pieces.find((q) => q.kind === 'basket') as BasketPiece | undefined) ?? null; // (ENG-W6BASKET)
    this.dugAll = this.pieces.filter((q) => q.kind === 'dugHall') as DugHallPiece[];
    this.dugP = this.dugAll[0] ?? null; // (ENG-W6LIGHTS: its hall as it is now)
    this.dug = this.dugP?.hall ?? null;
    this.dugHold = this.dugFrom = this.dugEdge = this.dugSlip = null;
    this.dugLeap = 0;
    this.planks = (this.pieces.find((q) => q.kind === 'planks') as PlankPiece | undefined) ?? null; // (ENG-W6BASKET)
    this.openCamK = 0; this.openCamAt = DEEP.along;
    if (this.dare && this.w5?.rooms && !this.w5.roomPieces.includes(this.dare)) this.w5.roomPieces.push(this.dare); // [ENG-W5F] (a room starts its pots again)
    this.startHum();
  }

  /** a hum stage's music (3-4, ENG-34C; humMusic.ts): its notes heard as the thread piece tells them (thread.ts onHum), its band; any
   *  other stage, none */
  private humMusic: HumMusic | null = null;
  private humOff: (() => void) | null = null;
  private startHum() {
    this.humOff?.();
    this.humOff = null;
    this.humMusic = null;
    const st = this.currentStage;
    if (!st.tempo || !st.threads?.some((t) => t.note)) return;
    const m = new HumMusic(humScore(st.threads, st.ledges ?? []), { bar: tempoBar(st.tempo, this.easy), beat: tempoBeat(st.tempo, this.easy), beats: st.tempo.beats }, this.easy);
    this.humMusic = m;
    // (the exit's replay of his song (ENG-34D, HumNote.replay) is only HEARD: rung at its time, never judged, so it never brings a band
    //  layer in or drops one, and Easy's band never answers it; every note he plays and every phrase told goes to hear. ENG-34Y)
    this.humOff = onHum(st, (e) => (e.kind === 'note' && e.replay ? m.ring(e, e.t) : m.hear(e, this.gameTime)));
  }
  /** one step of the hum's music (after the pieces': the notes they told this step are heard), on the audio clock */
  private humStep() {
    const m = this.humMusic;
    // (past the border the hum is hushed: the music steps on, and nothing sounds)
    if (m) sound.humTick(this.gameTime, this.hushK >= 0.5 ? [] : m.step(this.gameTime, this.bar));
  }
  /** a lost life or a put-back to a ledge: the band drops back to the hum, and what is on the audio clock is cut */
  private humDrop() {
    const m = this.humMusic;
    if (!m) return;
    m.drop(this.gameTime);
    sound.humHold(this.gameTime);
  }

  /** the stage's cast from its own data, at every stage start: the kit takes the animals the brief names (castPlay.ts); none named, none taken */
  private startCast() {
    const world = this.currentStage.config.worldIndex;
    // (the covers: the stage's hides, and every mossy liana as cover while he holds it, 1-7 NEW 6)
    const ropes = this.vines.filter((v) => v.mossy).map((v) => ({ x: 0, w: 0, y: 0, rope: v.id }));
    this.cast = this.proto?.cast ? new CastPlay(this.proto.cast, this.enemies, this.platforms, world, [...(this.proto.bushes ?? []), ...ropes], this.currentStage.zones ?? []) : null;
    this.swingLenWas = NaN;
    this.quietId = -1;
    this.quietWas = false;
    this.sweepDrawn.clear();
    this.mossWas = 0;
    // (its painted trap pieces load with the stage, so the first frame has them: castArt.ts)
    if (this.cast?.traps.length) warmTrapArt();
    // (and a roof-rail hunter's painted pieces: railArt.ts)
    if (this.cast?.railers.length) railArtReady();
  }

  /** the want kit's facts (wants/types.ts WantFacts): the kit's trade and carry; the led one's homecoming (ENG-39B's ledHome: until it
   *  lands, nobody is led, so nobody is home) */
  private readonly wantFacts = {
    traded: (id: string): boolean => !!this.kit?.traded(id),
    home: (id: string): boolean => !!(this as unknown as { ledHome?: (id: string) => boolean }).ledHome?.(id),
    carrying: (item: import('./puzzleKit.ts').ItemVariant): boolean => !!this.kit?.carrying(item),
  };
  private readonly wantHero = { x: 0, y: 0, vx: 0, vy: 0, grounded: false, still: false, hanging: false, rope: undefined as number | undefined };

  /**
   * One fixed step of the stage's wants (wantPlay.ts; ENG-39A): each want's tell, its calm test over him, the not-that's push (never a
   * heart), Dot's point and her line when it is calmed (the level's own words, WantRow.say), the calm's sound
   */
  private stepWants(dt: number) {
    const p = this.player;
    const h = this.wantHero;
    h.x = p.x;
    h.y = p.y;
    h.vx = p.vx;
    h.vy = p.vy;
    h.grounded = p.grounded;
    h.hanging = !!p.hanging;
    h.rope = p.hanging ? this.ropeId : undefined;
    // (coming down onto a want's BODY (the pangolin mum, the cub): its wrong try 'stomp' (the kind's notThat.on decides if it counts).
    //  Walking into one never is: walking up to her is how he brings her the pup (the lead's ruling 12-12, ENG-BAT job 4b)
    for (const run of this.wants!.runs) if (run.body && run.s.phase !== 'calm' && landsOn(p, hurtRect(run.body), dt)) this.wants!.wrong(run.row.id, 'stomp');
    const r = this.wants!.step(h, dt, this.gameTime, this.easy, this.cast, this.wantFacts);
    // (a wanting animal near him across, its want not met: its box (wantArt.ts wantBox: the cub's rim, the hanging bat) framed with him,
    //  between the HUD band and the view's foot, both settings, by the engine's own framing rule (camFrame, cleared before the pieces
    //  step: a frame a piece asked for this step is kept and grown). By HEIGHT only: across, the view follows him as anywhere. DIRECT-39:
    //  sideways, 3-9's cub on its high ledge and the bat on its root drew under the meter while he stood on the ground)
    // (and while a calmed want's own calmed line is up (the engine cannot see the card: for that line's read time after the calm,
    //  dotGuide.ts readMs), its box is framed ACROSS as well: the line is about it. When both cannot fit, his end is kept (updateCamera:
    //  a box wider than the view keeps HIS end), the HUD rule as ever. Job 7b: upright, 3-9's "Look! It's copying you." showed with the
    //  bat off the left edge: he had dropped off the hook and walked on, the view leading him)
    for (const run of this.wants!.runs) {
      const said = calmedLineUp(run, this.gameTime);
      if (run.s.phase === 'calm' && !said) continue;
      const b = wantBox(run);
      if (!b || !nearAcross(p.x, b)) continue;
      const me = this.camFrame ?? focusHero(p.x, p.y);
      this.camFrame = { ...this.camFrame, x0: said ? Math.min(me.x0, b.x0) : me.x0, x1: said ? Math.max(me.x1, b.x1) : me.x1, y0: Math.min(me.y0, b.y0), y1: Math.max(me.y1, b.y1) };
    }
    // (a 'delivered' want's trader stands where its body is, on its floor: his offer within the kit's trade reach of HER counts)
    if (this.kit) for (const run of this.wants!.runs) {
      if (run.def.test.kind !== 'delivered' || !run.body?.kit) continue;
      this.kit.moveTrader(run.row.id, run.body.kit.x, run.body.kit.y);
    }
    if (r.push) {
      // (the soft push back out of its gap: he is put just clear of it and shoved a little further; off a rope he lets go)
      // (never into a wall: the gate a want opens stands close behind it, and who was past its middle was set 15 px into the gate and could walk out behind it,
      //  the want not met (3-9's bat). Then out of its other side; with a wall there too he stays where he is)
      const to = [r.push, r.push.back].find((q) => !inWall(this.platforms, q.x, p.y, p.height));
      if (to) p.x = to.x;
      p.vx = to?.vx ?? 0;
      if (p.hanging) p.hanging = false;
    }
    // (a calmed want's steps, as moments a story line can wait on (wayside.ts StageWay.on), each once: `want:<id>:calm`, then
    //  `want:<id>:<part>` for each part of its calm it reaches (wantPlay.ts CalmPart: lie, collar, go, lift, beside, done; a want that
    //  does not walk is 'done' the step it is calmed). By the want's id: two wants of one kind are two (ENG-CAM39)
    for (const run of this.wants!.runs) {
      if (run.s.phase !== 'calm' || this.wantPartSeen.get(run) === run.part) continue;
      this.wantPartSeen.set(run, run.part);
      for (const m of wantMoments(run)) if (!this.moments.includes(m)) this.moments.push(m);
    }
    for (const { run, ev } of r.events) {
      const say = run.row.say;
      if (ev.notThat) sound.playWhoosh();
      // (the level's own words, laid by Dot (sayLaid): sent bare they were story chatter Tips, Normal's default, drops; ENG-BAT)
      // (her point is ABOUT the want: done when it is calmed, GuideLine.about)
      if (ev.point && say?.point) this.sayLaid(say.point, 4, 'Dot', { about: [run.row.id] });
      if (ev.progress) sound.playKnock();
      if (ev.calmed) {
        sound.playKnock();
        // (calmed: every line about it, up or waiting, is done at once, and its calmed line is said at once, while it is in view;
        //  a want with no calmed line still closes its lines: GuideQueue.closeAbout. ENG-CAM39)
        if (say?.calmed) this.sayLaid(say.calmed, 4, 'Dot', { closes: run.row.id });
        else this.callbacks.onGuide?.('', 0, undefined, { closes: run.row.id });
        if (!this.moments.includes(`want:${run.row.kind}`)) this.moments.push(`want:${run.row.kind}`);
        recorder.event('calmed', run.row.kind);
      }
    }
  }

  /**
   * One fixed step of the stage's cast (castPlay.ts): the kit moves every cast animal, with Pokey as stillness reads him and the
   * noise of his landings; this turns what happened into the sounds, the cues, the hurt and the count
   */
  private stepCast(dt: number) {
    const c = this.cast!;
    const p = this.player;
    // (one record, written each step: nothing is made per frame)
    const h = this.castHero;
    h.x = p.x;
    h.y = p.y;
    h.vx = p.vx;
    // (on a swinging liana the swing carries him: that is the vine moving, not him; climbing it is the rope's length changing)
    const len = p.isVineSwinging ? p.swingLength ?? 0 : NaN;
    h.vy = p.isVineSwinging ? (Number.isFinite(this.swingLenWas) ? (len - this.swingLenWas) / Math.max(dt, 1e-3) : 0) : p.vy;
    this.swingLenWas = len;
    h.facing = p.facing;
    h.grounded = p.grounded;
    // (hanging on a rope is holding too: hanging moss hides him only while he hangs in it, stillness.ts inCover; without it the drape never
    //  hid him in the game, BUILD-17's hanging-moss still: hanging true, calmNow 0. hangCover.test.ts)
    h.holding = !!(p.climbing || p.isVineSwinging || p.hanging);
    h.hanging = !!p.hanging;
    h.lit = litRing(this.currentStage.zones, p.x, p.y, this.gameTime, this.wokeAt, this.easy ? 'easy' : 'normal');
    h.rope = p.isVineSwinging ? p.swingVineId : p.climbing ? p.climbingVineId : undefined;
    // (the ground he stands on: quiet ground (moss, Platform.quiet) takes a landing without a sound, castPlay.ts; asked again only when he
    //  stands on another platform)
    if (p.grounded && this.standingOnId !== this.quietId) {
      this.quietId = this.standingOnId;
      this.quietWas = !!this.platforms.find((q) => q.id === this.standingOnId)?.quiet;
    }
    h.quiet = p.grounded && this.quietWas;
    // (dry leaves: every step on them is a noise into the channel, heard on this step: hush.ts leafStep)
    const leaves = this.currentStage.hush?.leaves;
    if (leaves?.length && !h.quiet) {
      const n = leafStep(this.leafSt, leaves, { x: p.x, y: p.y, vx: p.vx, grounded: p.grounded }, dt, this.gameTime);
      if (n) c.noise(n);
    }
    // (a thrown thing landing in the puzzle kit (a pebble, a stone, a nut: puzzlePlay.ts 'land') reaches the cast's channel ONCE, as a
    //  thrown noise (heroNoise.ts); each animal's own hearing decides. The kit's other noises (the bell) stay its watchers')
    for (const n of this.kit?.noises ?? []) {
      if (n.from !== 'land' || this.castHeardKit.has(n)) continue;
      this.castHeardKit.add(n);
      c.noise(thrownNoise(n.x, n.y, n.t));
    }
    const r = c.step(h, dt, this.gameTime, this.easy, this.clock);
    // (a noise ring where every sound he made was heard: the muted phone's sound, hushArt.ts)
    for (const n of r.heard) this.ringAt(n.x, n.y, n.r);
    // the freeze (ENG-19a NEW 4, 1-9.md): an animal beaten by his stillness with him inside its strike's reach plays FREEZE_SLOW of the
    // slow motion, the view kept as it is (a push-in would put the rearing head under the HUD sideways); never while a sweeper's eye is
    // out (its pass slowed would be a different pass), and cut short the step one comes out
    const eyeOut = c.eyeOut();
    if (r.froze.length && !eyeOut) {
      this.slowMoLeft = Math.max(this.slowMoLeft, FREEZE_SLOW);
      this.slowMoZoom = 1;
      this.slowMoBy = 'freeze';
    } else if (eyeOut && this.slowMoBy === 'freeze' && this.slowMoLeft > 0) {
      this.slowMoLeft = 0;
      this.slowMoBy = null;
    }
    // (the cues the old animals give: a '?' when it notices him, a '!' and its call when its tell begins. A sweeper's notice is its pass
    //  being called: the screech, its warn (1-7: sound comes first); its tell is the dive, its '!' where it is drawn)
    for (const e of r.noticed) {
      if (e.kit && this.isSweeper(e)) sound.playEagleScreech();
      else this.addFloatingText('?', e.x, e.y - 34, '#fde047');
    }
    for (const e of r.told) {
      sound.playPredator(castCall(e.type), 0);
      // (a sweeper's tell is its dive, drawn: no '!' over it, 1-7.md's tributes)
      if (!(e.kit && this.isSweeper(e))) this.addFloatingText('!', e.x, e.y - 34, '#f97316');
    }
    // a sweeper's free pass dove and pulled up short: Dot's line, once ever (the stage's own words, castPlay.types.ts said.spared)
    for (const e of r.spared) {
      sound.playWhoosh();
      const line = this.proto?.cast?.said?.spared;
      if (line && !tipHeard(FIRST_OF_STAGE, 'cast:spared')) {
        markTipHeard(FIRST_OF_STAGE, 'cast:spared');
        this.guide(line, 4);
      }
      recorder.event('spared', e.type);
    }
    // the moss all the way in over him, still in cover: the calm sound, once each time it comes in (1-7 NEW 3)
    const moss = c.calmNow(this.easy);
    if (moss >= 1 && this.mossWas < 1) sound.playWindChime();
    this.mossWas = moss;
    for (const e of r.struck) sound.playPredator(castCall(e.type), 1);
    for (const k of r.hurts) {
      if (this.debugBoxes) this.dbgHurt.push(k.box);
      if (this.gameTime < (this.harmlessUntil.get(k.e.id) ?? -1)) continue;
      // it ran onto a blow already thrown at it: the blow wins, never a trade
      if (this.ranOntoBlow(k.e)) continue;
      if (checkAABBCollision(...this.pBox(), k.box.x, k.box.y, k.box.w, k.box.h)) {
        // (a tangle kind's catch: the soft catch, back at the last lantern; never a hurt: hush.ts)
        if (c.catchOf(k.e) === 'tangle') {
          this.tangleStart();
          break;
        }
        const hp = p.hp;
        this.damagePlayer(1, k.e.x);
        // (one act, one heart: the act that took it pulls up, castPlay.ts struck)
        if (p.hp < hp) c.struck(k.e);
        break;
      }
    }
    // an animal that left for good (knocked off its branch, chased off by a trap) counts as one beaten: a purge's goal
    for (const e of r.cleared) {
      // Dot's line for the first of its kind (the stage's own words, castPlay.types.ts `said`): once, the first time a trap sends
      // one off, and once the first time a punch does; never again, in any stage (the first-of memory the hints use)
      const way = e.kit?.beatenBy;
      if (way && !this.moments.includes(`cast:${way}`)) this.moments.push(`cast:${way}`);
      const line = way === 'trap' || way === 'punch' ? this.proto?.cast?.said?.[way] : undefined;
      if (line && !tipHeard(FIRST_OF_STAGE, `cast:${way}`)) {
        markTipHeard(FIRST_OF_STAGE, `cast:${way}`);
        this.guide(line, 4);
      }
      // (a foe the goal does not name, Enemy.uncounted, moves no count: goals.ts goalCounts leaves him out of the total too)
      if (!e.uncounted) p.enemiesDefeated++;
      if (!e.minion && e.type !== 'boss' && e.type !== 'ant_hazard') this.statKills[e.type] = (this.statKills[e.type] ?? 0) + 1;
      recorder.event('chasedOff', e.type);
      sound.playWhoosh();
    }
    for (const t of r.fell) {
      this.camera.trauma = Math.min(1, this.camera.trauma + 0.2);
      sound.playHitImpact(true, 'generic');
      this.spawnDebrisBurst(t.loadX, t.landY - 8, t.load === 'hive' ? '#fbbf24' : '#a8a29e');
    }
    if (r.landed) recorder.event('landing', String(Math.round(r.landed.r)));
  }

  /** is this cast animal a sweeper (drawn from its eye, sweepPose.ts, not where the kit stands it)? */
  private isSweeper(e: Enemy): boolean {
    return !!this.cast?.sweepers.some((m) => m.e === e);
  }

  /**
   * The cast's sweepers (World 1's eagle, 1-7 NEW 2), drawn from the kit's state in the old watcher's language (sweepPose.ts): far off
   * between passes, in at the edge for the screech, over its eye with its shadow on the ground for the pass, the dive. The painted eagle
   * (eagleSprite.ts) and the shadow sprite (drawWatchShadow, drawn with the front layer). Eased toward the pose; a faded pose snaps.
   */
  private drawCastSky(ctx: CanvasRenderingContext2D) {
    const c = this.cast!;
    // (eased by game time: a paused game holds still)
    const dt = Math.max(0, Math.min(0.1, this.gameTime - this.sweepT));
    this.sweepT = this.gameTime;
    const cam = this.camera;
    const view = { x: cam.x, y: cam.y, w: cam.viewportWidth };
    const k = 1 - Math.exp(-14 * dt);
    if (!this.proto?.watch) this.watchShadowAt = null;
    const hidden = c.calmNow(this.easy) >= 1;
    for (const m of c.sweepers) {
      // (a perched one's snag stands behind him wherever it is, its perch branch under the eagle's feet: 1-7 beat 12)
      if (m.s.perched && this.onScreen(m.s.homeX, m.s.homeY + SNAG_PERCH / 2, 260)) drawSnag(ctx, m.s.homeX, m.s.homeY + SNAG_PERCH, m.s.facing < 0);
      const want = sweepPose(m.def, m.s, { hero: this.player, view, easy: this.easy, spared: c.spares(m, this.easy), time: this.gameTime, hidden });
      let d = this.sweepDrawn.get(m.e.id);
      if (!want) {
        if (d) d.pose.alpha = 0;
        continue;
      }
      if (!d) {
        const body = { ...m.e, id: m.e.id, defeated: false, kit: undefined } as Enemy;
        d = { pose: { ...want }, body };
        this.sweepDrawn.set(m.e.id, d);
      }
      const p = d.pose;
      // (a pose that starts faded out moves there at once: the jump is never seen; anything else eases, so a dive called off pulls up)
      const snap = want.snap && p.alpha < 0.05;
      const ease = (a: number, b: number) => (snap ? b : a + (b - a) * k);
      p.x = ease(p.x, want.x);
      p.y = ease(p.y, want.y);
      p.scale = ease(p.scale, want.scale);
      p.alpha = ease(p.alpha, want.alpha);
      p.facing = want.facing;
      p.phase = want.phase;
      p.attacking = want.attacking;
      p.shadow = want.shadow;
      p.perch = want.perch;
      if (want.shadow && (!this.watchShadowAt || want.shadow.a > this.watchShadowAt.a)) this.watchShadowAt = { x: want.shadow.x, a: want.shadow.a };
      if (p.alpha < 0.02 || !this.onScreen(p.x, p.y, 200)) continue;
      // perched on its snag: the painted perched frames (looking ahead, the head turn, looking down, the blink), its feet on the branch
      if (p.perch && drawPerchedEagle(ctx, p.x, p.y, p.perch, p.facing)) continue;
      const e = d.body;
      e.x = p.x;
      e.y = p.y;
      e.facing = p.facing;
      e.swoopPhase = p.phase;
      e.isAttacking = p.attacking;
      // (never the sprite's flare: its ring and '!' are code-drawn, and the dive is the tell)
      e.telegraphTimer = 0;
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(e.x, e.y);
      ctx.scale(p.scale, p.scale);
      ctx.translate(-e.x, -e.y);
      if (!drawEagleSprite(ctx, e, this.gameTime)) drawHarpyEagle(ctx, e, this.gameTime);
      ctx.restore();
    }
  }

  /** a punch or a kick on a cast animal: the kit says whether it works and how it ends; this is the blow's weight */
  private castBlow(e: Enemy, m: MoveSpec, box: Rect, hr: Rect, a: NonNullable<GameEngine['atk']>) {
    const p = this.player;
    const kick = m.kind === 'kick';
    const worked = this.cast!.beat(e, kick ? 'kick' : 'punch', this.gameTime, p.x);
    a.connected = true;
    const cp = contactPoint(box, hr);
    if (kick) this.statKicks++;
    else this.statPunches++;
    this.hitstopTimer = Math.max(this.hitstopTimer, m.hitstop);
    if (!worked) {
      // (an animal laid under a want: a blow is the wrong kind of try, the want's not-that; wantPlay.ts)
      if (e.kitWant) this.wants?.wrong(e.kitWant, kick ? 'touch' : 'punch');
      // not a way that works on it now: the blow glances off, as off a shell
      sound.playHitImpact(false, 'armor');
      this.spawnSparkBurst(cp.x, cp.y, '#e2e8f0');
      return;
    }
    e.hitFlashTimer = 0.12;
    this.camera.trauma = Math.min(1, this.camera.trauma + m.shake);
    sound.playHitImpact(m.heavy, materialFor(e.type));
    if (kick) this.spawnKickHitBurst(cp.x, cp.y);
    else this.spawnClawHitSparks(cp.x, cp.y, m.heavy);
    this.comboCount++;
    this.comboResetTimer = 2.0;
    // a kick from the air bounces him off the animal, ready to go again
    if (m.id === 'airKick') {
      p.vy = -420;
      p.jumpsLeft = Math.max(p.jumpsLeft, 1);
      p.isDoubleJumping = false;
      this.launched = true;
    }
  }

  private hitBoss(b: BossEntity, m: MoveSpec, box: Rect, hr: Rect) {
    const world = this.currentStage.config.worldIndex;
    const def = this.bossDef;
    const c = this.bossContext();
    const cp = contactPoint(box, hr);
    let vul = vulnerability(b);

    // roaring or dying: nothing gets through
    if (vul === 'closed') {
      this.hitstopTimer = Math.max(this.hitstopTimer, 0.03);
      sound.playHitImpact(false, 'armor');
      return;
    }

    // a giant has one weak point, up high: the body only clangs, and even the weak point is guarded unless it is glowing
    const wr = def ? weakRect(b, def, this.currentStage.arena?.floor ?? 560) : null;
    if (wr) {
      const onWeak = rectsOverlap(box, wr);
      if (!onWeak) {
        this.hitstopTimer = Math.max(this.hitstopTimer, 0.04);
        sound.playHitImpact(false, 'armor');
        this.spawnSparkBurst(cp.x, cp.y, '#e2e8f0');
        if (this.clangCd <= 0) {
          this.clangCd = 0.6;
          this.addFloatingText(def?.aimText ?? 'TOO TOUGH! AIM HIGH', cp.x, cp.y - 30, '#cbd5e1');
        }
        return;
      }
      if (!weakOpen(b, def ?? undefined)) {
        // the head is covered while it is moving or attacking: a heavy blow can still rattle it, a light one clangs
        if (vul === 'open') vul = 'armored';
      }
    }

    if (vul === 'armored') {
      if (!m.heavy) {
        // a light hit bounces off a boss that is mid-attack: wait for the opening
        this.hitstopTimer = Math.max(this.hitstopTimer, 0.04);
        sound.playHitImpact(false, 'armor');
        this.spawnSparkBurst(cp.x, cp.y, '#e2e8f0');
        if (this.clangCd <= 0) {
          this.clangCd = 0.45;
          if (def?.openCue && wr) this.addFloatingText('NOT YET!', cp.x, cp.y - 30, '#cbd5e1');
          else this.addFloatingText('CLANG!', b.x, b.y - b.height * 0.7, '#cbd5e1');
        }
        return;
      }
      // a heavy blow rattles the boss; a second one in quick succession breaks the attack
      const broke = def ? interruptBoss(b, def, c) : false;
      if (!broke) {
        // it shrugged it off (poise held): the blow still counts, but for half
        // (a covered weak point takes nothing: the glow is the only time it hurts)
        // (Venom's head is placed by weakAt, not weak: it counts as covered too, so a blow mid-lunge took hits off unseen)
        const chip = wr ? 0 : Math.max(1, Math.ceil(m.bossDamage / 2));
        b.hp = Math.max(0, b.hp - chip);
        b.hitFlashTimer = 0.1;
        this.hitstopTimer = Math.max(this.hitstopTimer, 0.05);
        sound.playHitImpact(false, 'armor');
        this.spawnSparkBurst(cp.x, cp.y, '#fde68a');
        if (this.clangCd <= 0) {
          this.clangCd = 0.45;
          // (a boss with announced openings says the head is not open yet, at the spot that was hit)
          if (def?.openCue && wr) this.addFloatingText('NOT YET!', cp.x, cp.y - 30, '#fde68a');
          else this.addFloatingText('RATTLED!', b.x, b.y - b.height * 0.7, '#fde68a');
        }
        if (b.hp <= 0) this.startBossDeath(b);
        return;
      }
    }

    let dmg = m.bossDamage;
    const crit = vul === 'stunned';
    if (crit) dmg = Math.ceil(dmg * 1.5);
    const leftBefore = hitsLeft(b.hp, b.maxHp, this.bossHits);
    b.hp = Math.max(0, b.hp - dmg);
    this.capStun(b, dmg);
    if (def?.openCap && b.ai?.state === 'rec' && b.ai.move) {
      const br = b.ai;
      br.d.taken = (br.d.taken ?? 0) + dmg;
      const rec = (def.moves[br.move!]?.rec ?? 0) * (this.bossCtx?.openMul ?? 1);
      // he has had enough: a moment to see the hit land, then he drags his head away
      if (br.d.taken >= def.openCap) br.t = Math.max(br.t, rec - 0.35);
    }
    b.hitFlashTimer = 0.15;
    this.hitstopTimer = Math.max(this.hitstopTimer, m.hitstop + 0.02);
    this.camera.trauma = Math.min(1, this.camera.trauma + 0.4);
    sound.playHitImpact(true, bossMaterial(world));
    if (m.kind === 'kick') {
      this.statKicks++;
      this.spawnKickHitBurst(cp.x, cp.y);
    } else {
      this.statPunches++;
      this.spawnClawHitSparks(cp.x, cp.y, true);
    }
    this.comboCount++;
    this.comboResetTimer = 2.0;
    const pts = calculateHitScore('boss', m.kind === 'mega', this.comboCount) * (m.kind === 'kick' ? 2 : 1);
    this.runScore += pts;
    if (def?.openCue && wr) {
      // what came off the bar (half a hit, one, two), over the spot that was hit
      this.addFloatingText(hitLabel(leftBefore, hitsLeft(b.hp, b.maxHp, this.bossHits), crit, pts), wr.x + wr.w / 2, wr.y - 12, crit ? '#fb923c' : '#facc15');
    } else this.addFloatingText(`+${pts}`, b.x, b.y - b.height * 0.7, crit ? '#fb923c' : '#facc15');
    if (b.hp <= 0) this.startBossDeath(b);
  }

  /** a boss with a stun cap (the Sovereign) shakes off a daze once it has taken that much: a moment to see the hit land, then up */
  private capStun(b: BossEntity, dmg: number) {
    const br = b.ai;
    const cap = this.bossDef?.stunCap;
    if (!cap || !br || br.state !== 'stun') return;
    br.d.stunTaken = (br.d.stunTaken ?? 0) + dmg;
    if (br.d.stunTaken >= cap) br.t = Math.max(br.t, br.hold - 0.4);
  }

  /**
   * Landing on a stunned boss's back from above (its `stompSpot`: the Sovereign's, after she slams into a rock). A stomp is a hit; floating
   * down onto it on the leaf is a big one. Returns true when he landed on it.
   */
  private stompBoss(vyNow: number, prevFeet: number): boolean {
    const b = this.boss;
    const def = this.bossDef;
    const arena = this.currentStage.arena;
    const k = def?.stompSpot;
    if (!b || !def || !k || !arena || b.defeated || b.ai?.state !== 'stun' || vyNow <= 0) return false;
    const p = this.player;
    const cx = b.x + b.facing * k.dx;
    const top = arena.floor - b.ai.air - k.dy - k.h / 2;
    if (Math.abs(p.x - cx) > k.w / 2 + 14 || prevFeet > top + k.h * 0.6 || p.y < top - 6 || p.y > top + k.h + 20) return false;
    const leaf = this.glide.on || this.glideOpen > 0.3;
    const dmg = leaf ? 4 : 2;
    b.hp = Math.max(0, b.hp - dmg);
    this.capStun(b, dmg);
    p.vy = leaf ? -680 : -600;
    p.grounded = false;
    p.jumpsLeft = Math.max(p.jumpsLeft, 1);
    p.isDoubleJumping = false;
    p.squashX = 1.3;
    p.squashY = 0.7;
    p.bounce = { kind: leaf ? 'big' : 'stomp', t: 0 };
    this.launched = true;
    this.fallVy = 0;
    this.stompGrace = 0.5;
    b.hitFlashTimer = 0.15;
    this.hitstopTimer = Math.max(this.hitstopTimer, leaf ? 0.12 : 0.08);
    this.camera.trauma = Math.min(1, this.camera.trauma + (leaf ? 0.5 : 0.35));
    sound.playHitImpact(true, bossMaterial(this.currentStage.config.worldIndex));
    this.spawnDebrisBurst(p.x, top, '#fde68a');
    this.comboCount++;
    this.comboResetTimer = 2.0;
    const pts = calculateHitScore('boss', leaf, this.comboCount) * (leaf ? 2 : 1);
    this.runScore += pts;
    this.statStomps++;
    recorder.event('stomp', 'boss');
    this.addFloatingText(`+${pts}`, b.x, b.y - b.height * 0.7, leaf ? '#86efac' : '#facc15');
    if (b.hp <= 0) this.startBossDeath(b);
    return true;
  }

  /** the last hit: the boss does not vanish, it falls apart */
  private startBossDeath(b: BossEntity) {
    const br = b.ai;
    if (br) {
      br.state = 'dying';
      br.t = 0;
      br.hurt = [];
      br.move = null;
      br.alpha = 1;
    }
    b.telegraphTimer = 0;
    b.isAttacking = false;
    this.hazards.length = 0;
    for (const e of this.enemies) if (!e.defeated && e.minion) this.knockOut(e, e.x >= b.x ? 1 : -1, 'FREE!');
    this.hitstopTimer = Math.max(this.hitstopTimer, 0.3);
    // a giant's last hit plays in slow motion, the camera pushing in
    if (this.bossDef?.lair) {
      this.slowMoLeft = 1.2;
      this.slowMoZoom = 1.3;
      this.slowMoBy = null;
    }
    this.camera.trauma = 1;
    this.spawnDebrisBurst(b.x, b.y, '#fde047');
  }

  /** an animal is beaten: it is launched away in its own style instead of vanishing */
  /** what happened this stage, for the Trophy Room */
  /** this run so far, as if it ended now without a win: App checks it every 2 s (never per frame) to pop a medal the moment it is
   * earned in play (Matt, 2026-10-31: "pop the medal at the top so the person knows that they just unlocked something") */
  liveStats(): StageStats {
    return this.buildStats(false, 0);
  }

  /** this run's last report to the app (a Game Over that a Continue may follow): every later report of the run carries it as
   * `prior`, so the lifetime records take each part of one run once (audit C things-1) */
  private filed: StageStats | null = null;

  /** the run ended (a win, the last life, or the stage left with the run under way: `left`): tell the app */
  /** THE LEVEL IS DONE: the one flag everything after a door hangs on (the record, the stars, the card, the next level). `door`: he touched it */
  private reachExit(door: boolean) {
    const p = this.player;
    this.exitTotemReached = true;
    // (he is in the door: its "Touch the door!" is done, sanctuaryDoor.ts doorCallShown; ENG-34L)
    if (this.exitItemRef) this.exitItemRef.touched = true;
    // (a short chime here; the full victory sting plays when the Stage Cleared card lands, StatusModals.tsx, SN-5)
    if (door && !this.pieces.some((q) => q.softly)) sound.playExitChime();
    buzz('clear');
    // (a piece's exit moment starts here: 3-4's replay of his song, ENG-34D; a fresh input from now is a tap that ends it)
    if (this.pieces.length) {
      exitPieces(this.pieces, this.pieceHost);
      this.exitOn = true;
      this.exitTap = this.exitTapDown();
    }
    // (a tap still down from the run in does not end the wait for the level's closing lines: only a new one, ENG-DQ)
    this.linesTap = this.exitTapDown();
    if (!door) return;
    this.spawnSparkBurst(this.currentStage.exitTotemX, p.y - 30, '#34d399');
    if (!this.currentStage.shrineQuiet && !this.currentStage.quietDoor) {
      const own = this.currentStage.doorSays; // (ENG-W6BASKET: a level's own words at its door; a piece may say them itself)
      if (own && this.pieces.some((q) => q.saysDoor)) return;
      this.addFloatingText(own ?? SHRINE_LINE[this.currentStage.config.worldIndex] ?? 'Onward.', p.x, p.y - 60, own ? '#fffbe8' : '#fff1c2', LAST_WORDS.life);
      // (beside the door, never over it or over him in it: drawPopups)
      { const ft = this.floatingTexts[this.floatingTexts.length - 1], half = gateWidth(this.currentStage.config.worldIndex) / 2 + 8; if (ft) ft.scale = LAST_WORDS.scale; if (ft) ft.off = { x0: Math.min(this.currentStage.exitTotemX - half, ...this.clawRoots.filter((r) => r.alive && !r.off && r.x1 < this.currentStage.exitTotemX && r.x1 > this.currentStage.exitTotemX - 420).map((r) => r.x0)) /* [ENG-W9FIRE] (nor over somebody who lies before it, 9-3) */, x1: this.currentStage.exitTotemX + half, top: p.y - GATE_H }; }
    }
  }

  private report(win: boolean, stars: number, left = false) {
    // a stage won is over: no flag to come back to, even if the phone closes the app under the stage-cleared card
    if (win) clearFlag();
    const s = this.buildStats(win, stars);
    if (left) s.left = true;
    const { prior: _was, ...filed } = s;
    this.filed = filed;
    this.callbacks.onStageStats?.(s);
  }

  /** a tap's press is down (a punch, a jump or a kick): what ends a piece's exit moment (ENG-34D) */
  private exitTapDown(): boolean {
    const s = this.input.state;
    return !!(s.jumpPressed || s.punchPressed || s.kickPressed);
  }

  private buildStats(win: boolean, stars: number): StageStats {
    let floraTotal = 0;
    let floraCollected = 0;
    for (const c of this.collectibles) {
      if (c.type === 'flower' || c.type === 'leaf' || c.type === 'fruit') {
        floraTotal++;
        if (c.collected) floraCollected++;
      }
    }
    return {
      win,
      stars,
      livesLost: this.statLivesLost,
      heartsLost: this.statHeartsLost,
      falls: this.statHeartsLost + this.freeFalls(),
      floraTotal,
      floraCollected,
      ...(countedGoal(this.currentStage.config) === 'harvest' ? { floraGoal: { cur: this.player.fruitsCollected, target: this.currentStage.config.targetCount } } : {}),
      ...(this.countChip() ? { found: { words: this.countChip()!.words, got: this.player.relicsFound, of: this.countChip()!.of, things: this.countChip()!.things } } : {}),
      timeSec: this.gameTime - this.exitHeld,
      timeLimit: this.currentStage.config.timeLimit,
      maxStompChain: this.statMaxStompChain,
      maxCombo: this.statMaxCombo,
      stomps: this.statStomps,
      id: this.currentStage.config.id,
      glideSec: this.statGlideSec,
      shimmySec: this.statShimmySec,
      swings: this.statSwings,
      punches: this.statPunches,
      kicks: this.statKicks,
      freed: this.player.crittersRescued,
      // (a stage's pacer, pieces/pacerPiece.ts: the race's verdict when he reached the dock; a medal's, never a fail)
      ...((v) => (v ? { race: v } : {}))((this.pieces.find((q) => q.kind === 'pacer') as { verdict?: StageStats['race'] } | undefined)?.verdict),
      ...(this.w5 ? this.w5.tally(this.collectibles, win) : {}),
      // (what the stage's pieces add: 3-4's tally per phrase, ENG-34D; nothing on a stage whose pieces add nothing)
      ...(this.pieces.length ? piecesStats(this.pieces) : {}),
      ...(this.dotRun ? { scratches: this.dotRun.fl.scratches } : {}),
      ...(this.mc ? { hints: this.mc.hintsAsked } : {}),
      difficulty: this.easy ? 'easy' : 'normal',
      quiet: this.quietRun && dotHelp() === 'quiet',
      kills: { ...this.statKills },
      seen: Array.from(this.statSeen),
      ...(this.filed ? { prior: this.filed } : {}),
    };
  }

  private knockOut(e: Enemy, dir: 1 | -1, label: string) {
    const p = this.player;
    e.defeated = true;
    if (!e.minion && e.type !== 'boss' && e.type !== 'ant_hazard') this.statKills[e.type] = (this.statKills[e.type] ?? 0) + 1;
    e.koTimer = 0;
    e.koAngle = 0;
    e.koLanded = false;
    if (!e.uncounted) p.enemiesDefeated++;
    if (e.groundY === undefined) e.groundY = e.y;
    if (isPredator(e.type)) staggerPredator(e); // open crouch pose, then the hop and flop
    const ko = koLaunch(e, dir);
    e.koVx = ko.vx;
    e.koVy = ko.vy;
    e.koSpin = ko.spin;
    e.koLife = ko.life;
    sound.playEnemyDefeated(e.type);
    this.hitstopTimer = Math.max(this.hitstopTimer, 0.1);
    this.addFloatingText(label, e.x, e.y - 25, '#86efac');
    this.spawnDebrisBurst(e.x, e.y, DEBRIS_COLOR[e.type] ?? '#22c55e');
  }

  /** a knocked-out animal tumbles (small), drops (flyers) or hops and flops belly-up (big), then fades */
  private updateKo(e: Enemy, dt: number) {
    // (gone on its own: chased off and out of the stage (castPlay), or beaten on a run a flag replays: koLife 0, no knock-out to play, so
    //  no fall and no landing burst. ENG-19c: 1-9's roost boa left a brown burst where its unplayed knock-out 'landed')
    if (e.koLife === 0) return;
    e.koTimer += dt;
    const style = TRAITS[e.type].ko;
    e.koVy = (e.koVy ?? 0) + 1500 * dt;
    e.x += (e.koVx ?? 0) * dt;
    e.y += e.koVy * dt;
    const spin = e.koSpin ?? 0;
    e.koAngle = style === 'flop' ? Math.max(-Math.PI, Math.min(Math.PI, spin * e.koTimer)) : spin * e.koTimer;
    if (style === 'flop' && e.groundY !== undefined && e.y >= e.groundY && (e.koVy ?? 0) > 0) {
      e.y = e.groundY;
      e.koVy = 0;
      e.koVx = (e.koVx ?? 0) * 0.3;
      if (!e.koLanded) {
        e.koLanded = true;
        this.camera.trauma = Math.min(1, this.camera.trauma + 0.15);
        this.spawnDebrisBurst(e.x, e.y + 20, '#a16207');
      }
    }
  }

  /** an animal that is hit flinches, slides back, and (if the hit was strong enough) stands dazed; returns true while dazed */
  private reactToHits(e: Enemy, dt: number): boolean {
    if (e.recoil) e.recoil = Math.max(0, e.recoil - dt / 0.24);
    if (e.knockVx) {
      e.x += e.knockVx * dt;
      e.knockVx *= Math.exp(-dt * 9);
      if (Math.abs(e.knockVx) < 8) e.knockVx = 0;
      if (e.type !== 'eagle') {
        const [lo, hi] = walkBounds(e);
        e.x = Math.max(lo - 14, Math.min(hi + 14, e.x));
      }
    }
    if ((e.stagger ?? 0) > 0) {
      e.stagger = (e.stagger ?? 0) - dt;
      if (isPredator(e.type)) {
        e.stateT = (e.stateT ?? 0) + dt;
        if ((e.stagger ?? 0) <= 0) endStagger(e);
      }
      return true;
    }
    return false;
  }

  /** Dot's stuck-helper (stuckHelper.ts): jumping again and again at a wall only the second jump climbs gets the second jump explained */
  private stuck = new StuckWatch();
  private wallWasAhead = false;
  /**
   * World 5's second watch, for a step ONE jump climbs: a first-timer hopping straight up beside it with the thumb lifted lands where
   * he began, again and again (QA, 5-1, 2026-10-26). There the help is to keep sliding forward through the flick.
   */
  private stuckStep = new StuckWatch();
  private stepWasAhead = false;
  /** how far (px, signed) his drawing stands off a wall he is sliding down in the air (WALL_OFF): it never moves his body */
  private wallOff = 0;
  /** the drawn Pokey's settle after a vine moves him in one frame (vineFeel.ts; drawn only, FEEL-VINE) */
  private vineSettle = newSettle();
  /** Meeca drawn this far sideways, out of a wall face beside her (meecaFaceDraw.ts) */
  meecaOff = 0;
  private watchForStuck() {
    if (this.mc) return;
    const p = this.player;
    // (no stage tips in a boss fight: Dot's lines there are the fight's own)
    if (this.boss && !this.boss.defeated && (this.entrance || this.entranceDone)) return;
    if (p.grounded) this.wallWasAhead = this.wallAhead();
    const air = !p.grounded && !p.climbing && !p.isVineSwinging;
    // (in 1-1 the help ladder's line at 3 replaces it: its "Too tall" breaks the story's first guard, help-lines.md)
    // (off 1-1, while the rung's line is up she says no second help line: the watch is not told, and speaks after 3 more, helpRung.ts)
    if (this.stuck.tick({ grounded: !air, x: p.x, y: p.y, doubleJumping: !!p.isDoubleJumping, wallAhead: this.wallWasAhead }) && !this.help && !this.helpLine) {
      this.stuckSay(this.stuck, stuckLine(lessonInputMode()), 'stuckHelp');
    }
    if (this.w5) {
      if (p.grounded) this.stepWasAhead = this.wallAhead(STEP_FACE.min, STEP_FACE.max);
      if (this.stuckStep.tick({ grounded: !air, x: p.x, y: p.y, doubleJumping: !!p.isDoubleJumping, wallAhead: this.stepWasAhead }) && !this.helpLine) {
        const mode = lessonInputMode();
        this.stuckSay(this.stuckStep, mode === 'pad' ? W5_STEP_HELP_PAD : mode === 'keys' ? W5_STEP_HELP_KEYS : W5_STEP_HELP, 'stuckStepHelp');
      }
    }
  }
  /** a stuck helper's line, sent and not yet shown: it is given (told, held, logged) only once Dot reports it shown (guideShown.ts) */
  private stuckSent: Array<{ watch: StuckWatch; text: string; ev: 'stuckHelp' | 'stuckStepHelp'; x: number }> = [];
  private stuckSay(watch: StuckWatch, text: string, ev: 'stuckHelp' | 'stuckStepHelp') {
    this.guide(text, 6);
    this.stuckSent = this.stuckSent.filter((s) => s.watch !== watch);
    this.stuckSent.push({ watch, text, ev, x: Math.round(this.player.x) });
  }
  /**
   * the engine lines Dot has shown since the last frame (guideShown.ts, audit C-03): the recorder's `dot` moment is logged for each, and
   * a stuck helper's line is given now: its watch is told (not again this stage)
   */
  private takeShown() {
    for (const text of takeGuideShown()) {
      this.w5?.feast?.heard(text); // (ENG-W5D: a sniff's line is said once it has been read)
      this.basket?.heard(text); // (ENG-W6BASKET: and an otter's)
      // (which of Dot's lines was really shown, for the testers' "did Dot's tips help?": recorderLabels.ts)
      if (recorder.on) recorder.event('dot', dotLogId(text, this.currentStage.config.id));
      const i = this.stuckSent.findIndex((s) => s.text === text);
      if (i < 0) continue;
      const s = this.stuckSent.splice(i, 1)[0];
      s.watch.told();
      recorder.event(s.ev, s.x);
    }
  }
  /** a solid face just in front of him, standing on the ground, taller than one jump climbs but one a double jump clears (or, given,
   * between `lo` and `hi` px tall): Dot's "jump twice" tip must never point at a face a double jump can't clear (QA 2026-10-29, 4-5) */
  private wallAhead(lo = 100, hi = DOUBLE_RISE + 10): boolean {
    const p = this.player;
    const f = p.facing >= 0 ? 1 : -1;
    for (const q of this.platforms) {
      if (q.type !== 'solid' || q.broken) continue;
      const near = f > 0 ? q.x - p.x : p.x - (q.x + q.width);
      if (near < 0 || near > 90) continue;
      // (a shut room gate: no second jump climbs it, its wall stands on the door; the room's own lines speak there, P-03)
      if (this.kit?.shutGate(q)) continue;
      if (q.y < p.y - lo && q.y > p.y - hi && q.y + q.height >= p.y - 12) return true;
    }
    return false;
  }

  /** landing on an animal's back from above: it takes damage and Pokey bounces; armored backs just bounce him */
  private resolveStomps(dt: number) {
    const p = this.player;
    if (this.stompGrace > 0) this.stompGrace -= dt;
    if (p.climbing || p.isVineSwinging) return;
    if (!p.grounded) {
      this.groundedFor = 0;
      if (p.vy > 0) {
        this.fallVy = p.vy;
        this.fallFeet = p.y - p.vy * dt;
      }
    } else {
      this.groundedFor += dt;
      // just touched down from a fall: check that landing once more, as if still falling
      if (this.groundedFor > 0.09 || this.fallVy <= 40) return;
    }
    const vyNow = p.grounded ? this.fallVy : p.vy;
    const prevFeet = p.grounded ? this.fallFeet : p.y - p.vy * dt;
    const diving = this.input.state.down;
    if (this.stompBoss(vyNow, prevFeet)) return;
    for (const e of this.enemies) {
      if (e.defeated) continue;
      const r = stompTest({ x: p.x, y: p.y, vy: vyNow }, prevFeet, e, diving);
      if (!r) continue;
      this.fallVy = 0;
      p.grounded = false;
      recorder.event('stomp', e.type);
      this.stompGrace = 0.3;
      p.jumpsLeft = Math.max(p.jumpsLeft, 1);
      p.isDoubleJumping = false;
      this.launched = true;
      p.squashX = 1.3;
      p.squashY = 0.7;
      p.bounce = { kind: r.kind === 'stomp' && r.damage >= 2 ? 'big' : 'stomp', t: 0 };
      const head = headRect(e);
      if (r.kind === 'bounce') {
        p.vy = -430;
        sound.playHitImpact(false, 'armor');
        this.spawnSparkBurst(p.x, head.y, '#cbd5e1');
        this.addFloatingText('ARMORED!', e.x, head.y - 14, '#cbd5e1');
        return;
      }
      if (e.kit) {
        // a cast animal: the kit says what a stomp does to it (the tree snake: he vaults it, and it leaves him be a while)
        this.cast?.beat(e, 'stomp', this.gameTime, p.x);
        p.vy = this.input.state.jumpHeld ? -620 : -460;
        this.statStomps++;
        this.hitstopTimer = Math.max(this.hitstopTimer, 0.06);
        this.camera.trauma = Math.min(1, this.camera.trauma + 0.18);
        sound.playHitImpact(false, materialFor(e.type));
        this.spawnDebrisBurst(p.x, head.y, '#fde68a');
        this.stompGrace = 0.5;
        return;
      }
      const dir: 1 | -1 = p.vx >= 0 ? 1 : -1;
      const hs = stompSpec(r.damage);
      const wasCommitted = isCommitted(e);
      const res = resolveMelee(e, hs, dir);
      applyHit(e, res);
      p.vy = r.damage >= 2 ? -700 : this.input.state.jumpHeld ? -620 : -460;
      this.stompChain++;
      this.statStomps++;
      this.statMaxStompChain = Math.max(this.statMaxStompChain, this.stompChain);
      this.hitstopTimer = Math.max(this.hitstopTimer, res.killed ? 0.1 : 0.06);
      this.camera.trauma = Math.min(1, this.camera.trauma + (r.damage >= 2 ? 0.35 : 0.18));
      sound.playHitImpact(r.damage >= 2 || res.killed, materialFor(e.type));
      this.spawnDebrisBurst(p.x, head.y, '#fde68a');
      this.comboCount++;
      this.comboResetTimer = 2.0;
      const pts = calculateHitScore(e.type, false, this.comboCount) * (1 + Math.min(3, this.stompChain - 1));
      this.runScore += pts;
      if (e.type === 'eagle') this.spawnEagleFeatherBurst(e.x, e.y);
      if (res.killed) {
        this.knockOut(e, dir, `STOMP${this.stompChain > 1 ? ` x${this.stompChain}` : ''}! +${pts}`);
      } else {
        if (res.interrupt && isPredator(e.type)) staggerPredator(e);
        if (e.type === 'eagle' && res.interrupt) {
          e.swoopPhase = 'hover';
          e.hoverTimer = 0.9;
          e.isAttacking = false;
        }
        // a tough one (the boa takes three): say how many more, so a stomp that did not finish it still reads as working
        const more = Math.max(0, Math.ceil(e.hp / Math.max(1, r.damage)));
        const word = wasCommitted && res.interrupt ? 'STOMPED!' : 'STOMP!';
        this.addFloatingText(more > 0 ? `${word} ${more} MORE` : word, e.x, head.y - 14, '#fde68a');
        // and a longer breather after bouncing off one that is still standing
        this.stompGrace = 0.5;
      }
      return;
    }
  }

  /** is a point within `pad` world units of what the camera shows? Things that are not are not drawn (a stage holds 100+ pickups and up to 40 animals) */
  private onScreen(x: number, y: number, pad: number): boolean {
    const c = this.camera;
    return x > c.x - pad && x < c.x + c.viewportWidth + pad && y > c.y - pad && y < c.y + c.viewportHeight + pad;
  }

  /** draw an animal with its hit reaction: leaning away and squashed after a blow, or tumbling and fading when beaten; a cast animal on
   *  its way out (castPlay `glide`: chased off, or an immobile one's flee past its ground's end) fades as it goes (types.ts glide; ENG-19c) */
  private drawWithReaction(ctx: CanvasRenderingContext2D, e: Enemy, paint: (c: CanvasRenderingContext2D) => void) {
    const fade = !e.defeated && e.glide ? 1 - e.glide : 1;
    if (fade <= 0.02) return;
    if (fade >= 1) return this.drawReacting(ctx, e, paint);
    ctx.save();
    ctx.globalAlpha *= fade;
    this.drawReacting(ctx, e, paint);
    ctx.restore();
  }

  private drawReacting(ctx: CanvasRenderingContext2D, e: Enemy, paint: (c: CanvasRenderingContext2D) => void) {
    // a creature just hit flashes white (hurtFlash.ts, AN-6); the box it is drawn in is its body with room for legs, tails and wings
    const draw = () => {
      const b = bodyRect(e);
      const pad = Math.max(b.w, b.h) * 0.9 + 60;
      withHurtFlash(ctx, e.hitFlashTimer > 0, b.x - pad, b.y - pad, b.w + pad * 2, b.h + pad * 2, paint);
    };
    const recoil = e.recoil ?? 0;
    if (!e.defeated && recoil < 0.02) {
      draw();
      return;
    }
    const b = bodyRect(e);
    const cx = b.x + b.w / 2;
    const feet = b.y + b.h;
    ctx.save();
    if (e.defeated) {
      const cy = b.y + b.h / 2;
      const life = e.koLife ?? 0.8;
      ctx.globalAlpha = 1 - Math.max(0, Math.min(1, (e.koTimer - (life - 0.3)) / 0.3));
      ctx.translate(cx, cy);
      ctx.rotate(e.koAngle ?? 0);
      ctx.translate(-cx, -cy);
    } else {
      ctx.translate(cx, feet);
      ctx.rotate((e.recoilDir ?? 1) * 0.24 * recoil);
      ctx.scale(1 + 0.12 * recoil, 1 - 0.16 * recoil);
      ctx.translate(-cx, -feet);
    }
    draw();
    ctx.restore();
  }

  /** ?hitboxes=1: draw what the game judges, so a hit that looks wrong can be seen */
  private drawHitboxes(ctx: CanvasRenderingContext2D) {
    const p = this.player;
    const stroke = (r: Rect, color: string, fill?: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fillRect(r.x, r.y, r.w, r.h);
      }
      ctx.strokeRect(r.x, r.y, r.w, r.h);
    };
    ctx.save();
    stroke(playerHurtRect(p), '#22d3ee');
    if (this.atk) {
      const a = this.atk;
      const now = moveBox(a.move, a.t, { x: p.x, y: p.y, facing: p.facing });
      if (now) stroke(now, '#ef4444', 'rgba(239,68,68,0.28)');
      else if (this.dbgStrike) stroke(this.dbgStrike, 'rgba(239,68,68,0.35)');
    } else if (this.dbgStrike) {
      stroke(this.dbgStrike, 'rgba(239,68,68,0.25)');
    }
    for (const e of this.enemies) {
      if (e.defeated) continue;
      stroke(hurtRect(e), '#4ade80');
      stroke(headRect(e), '#60a5fa');
    }
    if (this.boss && !this.boss.defeated) stroke(hurtRect(this.boss), '#4ade80');
    ctx.setLineDash([4, 3]);
    for (const r of this.dbgHurt) stroke(r, '#fb923c');
    ctx.restore();
    this.dbgHurt = [];
  }

  /** the rope's give under him (drawing only): the rope he hangs from takes his weight over a moment, and lets it go as he drops off */
  private updateRopeLoad(dt: number) {
    const p = this.player;
    const ld = this.ropeLoad;
    if (p.hanging) {
      if (ld.id !== this.ropeId) ld.amt = 0;
      ld.id = this.ropeId;
      ld.x = p.x;
      ld.amt = Math.min(1, ld.amt + dt * 9);
    } else {
      ld.amt = Math.max(0, ld.amt - dt * 6);
    }
    const r = p.hanging ? this.ropes.find((q) => q.id === ld.id) : undefined;
    p.hangDip = r ? ropeDip(r, p.x, p.x, ld.amt) : 0;
  }

  /**
   * A piece makes him let go of the liana he swings on (PieceHost.letGo: a vine snake reached his hands, 1-6.md): a startled hop up and
   * off, keeping a little of the swing's way, never a bite and never a heart. Like a deliberate drop (swing exit 1) his jumps are his
   * again, and that liana is not caught again until he is down or holds something else (swungOff), so he cannot fall back onto it.
   */
  private letGoOfLiana(): boolean {
    const p = this.player;
    if (!p.isVineSwinging) return false;
    const id = p.swingVineId ?? -1;
    p.isVineSwinging = false;
    this.vineCooldownTimer = LET_GO.cooldown;
    this.lastReleasedVineId = id;
    this.swungOff = id;
    this.swingLeapWait = 0;
    this.sweetSnap = null;
    p.vx *= LET_GO.keep;
    p.vy = LET_GO.hop;
    p.jumpsLeft = 2;
    p.isDoubleJumping = false;
    p.somersaultAngle = 0;
    return true;
  }

  /** let go of a rope (hurt, respawn, or a deliberate drop); `cooldown` is how long before it can be grabbed again */
  private letGoOfRope(cooldown: number) {
    const p = this.player;
    if (!p.hanging) return;
    p.hanging = false;
    this.ropeCooldown = cooldown;
  }

  /**
   * Shimmy ropes. Returns true while Pokey is hanging from one (and this has done all his moving for the frame).
   * Grab: jump up so his hands reach the rope (or press Up under it). Move: Left/Right at a deliberate creep.
   * Let go: Down drops him, Jump hops off, and walking off either end lets go onto the ledge there.
   */
  /**
   * the climbable net (net.ts): a grab (up, or down in the air, as a trunk is grabbed: `wantGrab`) with his hands inside a net takes it;
   * on it he climbs up, down and across at the net's slow speeds and stops wherever his thumb stops; a jump leaps off as off a trunk, up
   * at its top vaults onto a ledge there, down at its bottom steps off. Wind does not move him while he holds (it acts only in the air).
   * `climbing` is true on it (the camera, gravity and every "holding" check read that) and `netId` says it is a net, not a vine.
   */
  private netPic = newNetPic();
  private netVaulted = false;
  private updateNet(dt: number, wantGrab: boolean): boolean {
    const p = this.player;
    this.netCooldown = Math.max(0, this.netCooldown - dt);
    // (let go by something else: a hurt, a respawn, the stage's own moves)
    if (p.netId !== undefined && !p.climbing) p.netId = undefined;
    let net = p.netId !== undefined ? this.nets.find((n) => n.id === p.netId) : undefined;
    if (net?.off) net = undefined;
    if (!net) {
      if (p.netId !== undefined) {
        p.netId = undefined;
        p.climbing = false;
      }
      p.netStill = 0;
      if (!this.nets.length || !wantGrab || this.netCooldown > 0 || p.climbing || p.isVineSwinging || p.hanging || this.kit?.holding || this.knocked > 0 || this.isGameOver) return false;
      const g = netGrab(this.nets, p.x, p.y);
      if (!g) return false;
      net = g.net;
      p.netId = net.id;
      p.netTravel = 0;
      p.x = g.x;
      p.climbing = true;
      p.isVineSwinging = false;
      p.ducking = false;
      p.jumpsLeft = 2;
      p.isDoubleJumping = false;
      p.somersaultAngle = 0;
      this.hands = null;
      this.climbGrace = 0.3;
      this.climbAssist = 0;
      this.upIntent = 0;
      this.jumpBufferTimer = 0;
      this.input.state.jumpPressed = false;
      sound.playVineGrab();
    }
    const inp = this.input.state;
    this.climbGrace = Math.max(0, this.climbGrace - dt);
    if (this.climbGrace > 0) inp.jumpPressed = false;
    p.climbing = true;
    p.grounded = false;
    p.vx = 0;
    p.vy = 0;
    const dx = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    const dy = (inp.down ? 1 : 0) - (inp.up ? 1 : 0);
    let r = stepOnNet(net, p.x, p.y, dx, dy, dt);
    // across the side of one net onto another hung beside it: he takes the next one in the leading hand (net.ts netBeside)
    if (r.atSide !== 0 && r.atSide === dx) {
      const next = netBeside(this.nets, net, r.x, r.y, dx);
      if (next) {
        net = next;
        p.netId = next.id;
        r = { ...r, ...stepOnNet(next, r.x, r.y, dx, 0, dt) };
      }
    }
    p.x = r.x;
    p.y = r.y;
    p.netTravel = (p.netTravel ?? 0) + r.moved;
    // (holding still is his thumb off it too: pushing against a net's side, he is not moving but not waiting either)
    p.netStill = stepNetStill(p.netStill ?? 0, true, dx !== 0 || dy !== 0 ? 1 : r.moved, dt);
    if (dx !== 0) p.facing = dx as 1 | -1;
    if (r.moved > 0 && this.treeClimbAudioTimer <= 0) {
      sound.playTreeClimb();
      this.treeClimbAudioTimer = rustleGap({ climbSpeed: NET.up }, Math.random());
    }
    const off = (cool: number) => {
      p.climbing = false;
      p.netId = undefined;
      p.netStill = 0;
      this.netCooldown = cool;
    };
    if (inp.jumpPressed) {
      // a jump leaps off, as off a trunk (Natural Exit C of the climb)
      inp.jumpPressed = false;
      off(0.42);
      const jumpDir = this.leapDir(p.facing);
      p.facing = jumpDir;
      p.vx = jumpDir * 330;
      p.vy = -PHYS.treeLeapV;
      this.launched = true;
      p.jumpsLeft = 2;
      p.squashX = 0.8;
      p.squashY = 1.3;
      sound.playJump();
      return true;
    }
    // (not on the grab itself, nor before he has climbed: a grab at a net's top from the ledge beside it vaulted him straight back onto it)
    if (p.y <= net.top + NET.hands + 0.5 && (dy < 0 || dx !== 0) && this.climbGrace <= 0 && (p.netTravel ?? 0) > 4) {
      // up at the top, or across toward a ledge there: onto it, as off a trunk's top (Natural Exit A)
      const ledge = netVault(this.platforms, p.x, p.y);
      const toward = ledge ? (p.x < ledge.x ? 1 : p.x > ledge.x + ledge.width ? -1 : 0) : 0;
      if (ledge && (dy < 0 || (toward !== 0 && toward === dx))) {
        off(0.35);
        const dir = p.x < ledge.x + 8 ? 1 : p.x > ledge.x + ledge.width - 8 ? -1 : dx || p.facing;
        p.y = Math.min(p.y, ledge.y) - 12;
        this.netVaulted = true; // (his picture is drawn up over it, netPaws.ts)
        p.vy = -190;
        p.vx = dir * 160;
        p.facing = dir as 1 | -1;
        p.jumpsLeft = 2;
        sound.playJump();
        return true;
      }
    }
    if (r.atBottom && dy > 0) {
      // down at the bottom: he lets go and drops the last bit (as off a trunk's foot, Natural Exit B)
      off(0.3);
      return true;
    }
    return true;
  }

  /**
   * THE HAND HOLDS WHAT HE DUG (dugHall.ts, ENG-W6LIGHTS): true while he holds a side of the hall he dug (and this has done all his moving for the frame).
   * Under a roof he is `hanging`, as on a rope; on a wall he is `climbing`, as on a trunk: so the thumb, the view and every "holding" check read him so.
   */
  private dugHere(p: PlayerState) {
    // (the one he is in, or nearest to: a wall he holds keeps him in its own)
    if (this.dugHold) return;
    let best = Infinity, on: DugHallPiece | null = null;
    for (const q of this.dugAll) { const far = q.away(p.x, p.y); if (far < best) { best = far; on = q; } }
    if (on === this.dugP) return;
    this.dugP = on;
    this.dug = on?.hall ?? null;
    this.dugFrom = this.dugEdge = this.dugSlip = null;
    this.dugLeap = this.dugDown = 0;
  }
  private dugMove(dt: number, up: boolean): boolean {
    const p = this.player, inp = this.input.state, h = this.dug!, from = this.dugFrom ?? { x: p.x, y: p.y };
    this.dugFrom = { x: p.x, y: p.y };
    // (let go by something else: a hurt, a respawn, the stage's own moves)
    if (this.dugHold && (!(p.hanging || p.climbing) || Math.hypot(p.x - from.x, p.y - from.y) > 60)) this.dugHold = null;
    // (the rock went from under his hand)
    if (this.dugHold && !holdsOn(h, this.dugHold)) { this.dugHold = null; p.hanging = p.climbing = false; }
    if (p.grounded) this.dugOff = 0; else this.dugOff = Math.max(0, this.dugOff - dt);
    if (!this.dugHold) p.dugHold = undefined;
    const dir = ((inp.right ? 1 : 0) - (inp.left ? 1 : 0)) as -1 | 0 | 1;
    if (p.grounded || dir || inp.down) this.dugLeap = 0;
    if (!this.dugHold) {
      if (p.hanging || p.climbing || p.isVineSwinging || p.swim || this.kit?.holding || this.knocked > 0 || this.isGameOver) { this.dugDown = 0; this.dugEdge = this.dugSlip = null; return false; }
      this.dugDown = p.grounded && inp.down && !dir && !this.inputGrace ? this.dugDown + dt : 0;
      // (walked off a deep edge of his own: he slips, and once a late jump is no more forgiven he has hold of his own wall)
      if (p.grounded) { this.dugEdge = { x: p.x, y: p.y }; this.dugSlip = null; }
      else if (this.dugEdge) { const d = (dir || Math.sign(p.vx)) as -1 | 0 | 1; this.dugSlip = p.vy >= 0 && d ? dugCatch(h, this.dugEdge.x, this.dugEdge.y, d) : null; this.dugEdge = null; }
      if (p.vy < 0 || inp.jumpPressed) this.dugSlip = null;
      if (this.dugOff > 0) return false;
      const slip = this.dugSlip && this.coyoteTimer <= dt ? dugTurnTo(this.dugSlip, p.x, p.y) : null;
      if (slip) this.dugSlip = null;
      this.dugHold = slip ?? dugGrab(h, p.x, p.y, from, { x: dir || this.dugLeap, up, down: this.dugDown, grounded: p.grounded });
      if (!this.dugHold) return false;
      this.dugDown = this.dugLeap = 0;
      Object.assign(p, { isVineSwinging: false, ducking: false, grounded: false, vx: 0, vy: 0, jumpsLeft: 1, isDoubleJumping: false, somersaultAngle: 0 });
      this.standingOnId = -1;
      this.glide = newGlide();
      this.hands = null;
      this.ropeGrace = slip ? 0 : 0.25; // (the press that brought him must not also take him off it; none brought him here if he slipped)
      this.jumpBufferTimer = this.upIntent = 0;
      sound.playVineGrab();
    }
    const s = this.dugHold;
    this.ropeGrace = Math.max(0, this.ropeGrace - dt);
    const jump = inp.jumpPressed && this.ropeGrace <= 0, lean = (jump ? (this.input.source === 'keys' ? dir : inp.jumpSlant) || 0 : 0) as -1 | 0 | 1;
    inp.jumpPressed = false;
    const q = dugStep(h, s, { x: dir, y: ((inp.down ? 1 : 0) - (inp.up ? 1 : 0)) as -1 | 0 | 1, jump, lean }, dt);
    // (going round a corner he turns to the side he is coming to early on, so a hand of his is always on the rock)
    const n = s.turn && s.turn.u > 0.1 ? s.turn : null, wall = (n ? n.then !== 'roof' : s.on === 'wall');
    // (under a roof the way he goes, which is not the thumb's where up takes him along it: he went backwards)
    if (wall) p.facing = n ? n.d : s.d; else if (Math.abs(q.vx) > 1) p.facing = q.vx > 0 ? 1 : -1; else if (dir) p.facing = dir;
    // (sliding down it his paws are still: they drag. ENG-W7DIG)
    if ((s.slide ?? 0) <= DUG.climb) p.walkCycle += Math.abs(q.vx || q.vy) * dt * 0.08;
    Object.assign(p, { x: q.x, y: q.y, vx: q.vx, vy: 0, grounded: false, climbing: wall, hanging: !wall });
    p.dugHold = s;
    this.dugFrom = { x: p.x, y: p.y };
    if (!q.off) return true;
    this.dugHold = null;
    p.dugHold = undefined;
    p.climbing = p.hanging = false;
    if (q.off === 'floor') { Object.assign(p, { vx: 0, jumpsLeft: 2, y: q.y - 1 }); return false; }
    this.dugOff = CLAW.again; // (it does not take him straight back; a wall he steers into on the way down may have him after that)
    if (q.off === 'drop') { p.vy = 60; return false; }
    const jd = ((q.lean ?? lean) || (s.on === 'wall' ? -s.d : p.facing)) as -1 | 1;
    this.dugLeap = jd;
    Object.assign(p, { facing: jd, vx: jd * 230, vy: -PHYS.jumpV * 0.82, squashX: 0.8, squashY: 1.25 });
    this.launched = true;
    sound.playJump();
    return false;
  }

  /**
   * THE CLAW (clawRoot.ts): true while he holds a marked root (and this has done all his moving for the frame). He is `hanging` all the
   * while, so the view, the thumb's rules on a rope and every "holding" check read him as on a rope.
   */
  private clawMove(dt: number): boolean {
    const p = this.player, inp = this.input.state, from = this.clawFrom;
    this.clawFrom = { x: p.x, y: p.y };
    // (the footing he last left, for 'claw-below': none once he has held or swum in something)
    if (p.grounded) this.clawStood = p.y; else if (p.hanging || p.climbing || p.isVineSwinging || p.swim) this.clawStood = -Infinity;
    // (a root he let go of on purpose never takes him back: not until he has stood, or held something else)
    if (p.grounded || p.climbing || p.isVineSwinging || p.swim || (p.hanging && !this.claw)) this.clawOff.t = 0;
    else this.clawOff.t = Math.max(0, this.clawOff.t - dt);
    // (let go by something else: a hurt, a respawn, the stage's own moves)
    if (this.claw && !p.hanging) this.claw = null;
    if (!this.claw) p.clawStill = p.clawTurn = p.clawSafe = undefined;
    // [ENG-W9FIRE] (what a thumb asks on such a branch, branchThumb.ts)
    const ask = this.input.takeBranch?.() ?? null;
    this.input.branchSide = null;
    if (!this.claw) {
      if (p.hanging || p.climbing || p.isVineSwinging || p.swim || this.kit?.holding || this.knocked > 0 || this.isGameOver) { this.clawHeld = 0; return false; }
      const on = p.grounded ? this.clawRoots.find((r) => isTop(r, this.standingOnId)) : undefined;
      this.clawHeld = on && inp.down && !this.inputGrace ? this.clawHeld + dt : 0;
      // [ENG-W9FIRE] (a step between two branches: the tap that was the answer all along is a hop up it)
      const step = p.grounded && !this.inputGrace && this.pieces.some((q) => q.tapHops?.(p)); if (step && this.branchTap()) { const way = inp.left ? -1 : 1; Object.assign(p, { grounded: false, facing: way, vx: way * 230, vy: -PHYS.jumpV * 0.9, squashX: 0.8, squashY: 1.25 }); this.standingOnId = -1; this.launched = true; this.airDrive = { drive: way, lean: true }; sound.playJump(); return false; }
      // [ENG-W9FIRE] (a branch a tap flips him on: the tap is its own there, never a punch)
      const wants = !!on?.tap && !step && !this.inputGrace && (this.branchTap() || ask === 'under' || (inp.jumpPressed && this.input.branchHot && this.platforms.some((q) => q.roof && p.x > q.x && p.x < q.x + q.width && p.y - q.y - q.height < 130 && q.y < p.y)) /* (one is at him, and the leaves are too low to hop it: a flick up means the other side too) */ || ((this.clawNext === 'under' || this.clawLater > 0) && ask !== 'top' && ask !== 'stay')), keeps = wants && this.pieces.some((q) => q.keepsHim?.(this.pieceHost, -1)), tapped = wants && !keeps;
      this.clawNext = keeps ? 'under' : null; if (on?.tap && !step && !this.inputGrace) this.input.branchSide = 'top'; // (a tap that is kept is not taken back by another: he means the same)
      // [ENG-W9FIRE] (the star shows, and he is not on the branch yet: his tap is kept till he is. READ-1, 12-28: star and ember ask the same answer)
      if (on || ask === 'top' || ask === 'stay') this.clawLater = 0; else { const near = !step && !this.inputGrace && this.pieces.some((q) => q.nearBranch?.(this.pieceHost)); this.clawLater = near ? Math.max(0, this.clawLater - dt) : 0; if (near) { if (ask === 'under' || this.branchTap()) this.clawLater = CLAW.later; this.input.branchSide = this.clawLater > 0 ? 'under' : 'top'; } }
      if (!on?.tap && !step) this.clawTapAt = -1;
      const fresh = this.clawFresh;
      this.clawFresh = !!on && !inp.down; // (a Down that he brought along, letting go of the branch above, is no new one)
      if (on) this.claw = tapped ? clawTap(on, p.x) : clawUnder(on, p.x, on.tap && this.clawHeld > 0 && fresh ? CLAW.press : this.clawHeld);
      else if (!p.grounded && from && Math.abs(p.x - from.x) < 60 && Math.abs(p.y - from.y) < 60) {
        const pad = { dir: ((inp.right ? 1 : 0) - (inp.left ? 1 : 0)) as -1 | 0 | 1, down: inp.down };
        // [ENG-W9FIRE] (he ran out past a branch's end with another branch right under him: he comes down on that one, his claws do not take him back)
        const lands = (r: ClawRoot) => !!r.tap && (p.x > r.x1 || p.x < r.x0) && this.clawRoots.some((q) => q.tap && q.y > r.y + 60 && q.y < r.y + 220 && p.x > q.x0 && p.x < q.x1);
        for (const r of this.clawRoots) if (!r.off /* [ENG-W9FIRE] (it is hidden, or on its way: no claws in what is not there) */ && (r.id !== this.clawOff.root || this.clawOff.t <= 0) && !lands(r) && (this.claw = clawCatch(r, from, p, pad))) break;
        // (Dot's line about it goes as he does it: hanging, he never stands past its spot)
        if (this.claw) this.waterDid(this.clawOff.t === Infinity ? 'claw-next' : 'claw-catch');
        const held = this.claw && this.clawRoots.find((r) => r.id === this.claw!.root);
        if (held && this.clawStood > held.y + held.thick) this.waterDid('claw-below');
      }
      if (!this.claw) return false;
      this.clawHeld = 0;
      Object.assign(p, { hanging: true, climbing: false, isVineSwinging: false, ducking: false, grounded: false, vx: 0, vy: 0, jumpsLeft: 1, isDoubleJumping: false, somersaultAngle: 0 });
      this.standingOnId = -1;
      this.ropeId = -1;
      this.lineHeld = false;
      this.glide = newGlide();
      this.ropeGrace = 0.25; // (the press that brought him must not also take him off it)
      inp.jumpPressed = false;
      this.jumpBufferTimer = 0;
      this.upIntent = 0;
      sound.playVineGrab();
    }
    const root = this.clawRoots.find((r) => r.id === this.claw!.root)!;
    // [ENG-W9FIRE] (it moves, and he with it, stickInsect.ts)
    { const d = root.x0 - (this.claw.at ?? root.x0), a = this.claw.aside; this.claw.x += d; if (a && d) { a.from += d; a.to += d; } }
    this.claw.at = root.x0;
    // [ENG-W9FIRE] (from below too; one that comes while he is still going round waits till he is there)
    if (root.tap && this.branchTap()) this.clawTapped = true;
    if (root.tap && ask) {
      // (never mind: it was a flick. Hardly begun, he is where he was, and the flick's jump is his; else he goes back the way he came)
      if (ask === 'stay') { if (this.claw.mode === 'roll' && !this.claw.aside) { if (this.claw.to > 0 && this.claw.u < 0.75) { this.claw.u = 0; this.claw.to = -1; this.clawBack = true; } else this.claw.to = this.claw.to > 0 ? -1 : 1; } this.clawNext = null; this.clawTapped = false; }
      // (one that comes while he goes round is kept till he is there)
      else if (ask !== 'drop') this.clawNext = ask;
    }
    // (HE LETS GO, by one pull down, or walking on at its end over another branch: only onto something, never into the fire. The fork, 9-3: READ-1 never got down in 7 tries)
    const foot = !!root.tap && this.claw.mode === 'under' && this.platforms.some((q) => !q.broken && !isTop(root, q.id) && q.y > p.y - 4 && q.y < p.y + CLAW.lets && p.x > q.x + 4 && p.x < q.x + q.width - 4);
    { const [lo, hi] = clawSpan(root), way = inp.right ? 1 : inp.left ? -1 : 0, ends = way > 0 ? p.x >= hi - 1 : way < 0 && p.x <= lo + 1; this.clawEnd = foot && ends && this.clawRoots.some((q) => q !== root && q.tap && q.y > p.y - 4 && q.y < p.y + CLAW.lets && p.x > q.x0 && p.x < q.x1) ? this.clawEnd + dt : 0; }
    const lets = foot && (ask === 'drop' || this.clawEnd >= CLAW.ends); if (lets) { this.claw.fresh = true; this.clawEnd = 0; }
    if (this.clawNext && this.clawNext === (this.claw.mode === 'under' || this.claw.to > 0 ? 'under' : 'top')) this.clawNext = null;
    const asked = root.tap && this.claw.mode === 'under' && (this.clawTapped || ask === 'top'); if (root.tap && this.clawTapped && this.claw.mode === 'under') { this.clawTapped = false; this.clawNext = 'top'; }
    const keeps = root.tap && this.clawNext === 'top' && this.claw.mode === 'under' && this.pieces.some((q) => q.keepsHim?.(this.pieceHost, 1)), flips = root.tap && this.clawNext === 'top' && this.claw.mode === 'under' && !keeps;
    if (keeps && asked && this.claw.bump === undefined) { this.claw.bump = 0; sound.playKnock(); } // (never only silence: he puts his head up, and stays till it has gone by)
    if (flips) { this.clawTapped = false; this.clawNext = null; }
    this.ropeGrace = Math.max(0, this.ropeGrace - dt);
    if (this.ropeGrace > 0 && !this.clawBack) inp.jumpPressed = false;
    const dir = ((inp.right ? 1 : 0) - (inp.left ? 1 : 0)) as -1 | 0 | 1;
    const was = this.claw.mode;
    const q = clawStep(root, this.claw, { dir, down: root.tap ? foot && (inp.down || lets) : inp.down, jump: inp.jumpPressed || !!flips, lean: inp.jumpPressed && !flips ? (((this.input.source === 'keys' ? dir : inp.jumpSlant) || 0) as -1 | 0 | 1) : 0 }, dt, (x) => !this.platforms.some((b) => !isTop(root, b.id) && !b.broken && b.type === 'solid' && x + 19 > b.x && x - 19 < b.x + b.width && b.y < root.y && b.y + b.height > root.y - 60)
      && (!root.tap || [-8, 8].every((d) => this.platforms.some((b) => !b.broken && isTop(root, b.id) && x + d >= b.x && x + d <= b.x + b.width)) /* [ENG-W9FIRE] (and there is wood to stand on: no hole) */));
    if (q.event === 'bump') { q.event = null; this.camera.trauma = Math.min(1, this.camera.trauma + 0.12); this.spawnJumpDust(p.x, root.y + root.thick); sound.playKnock(); }
    if (!this.clawBack) inp.jumpPressed = false;
    this.clawBack = false;
    p.clawSafe = root.tap && this.claw.mode !== 'under' && !q.event ? true : undefined;
    if (root.tap) this.input.branchSide = (keeps ? 'under' : this.clawNext) ?? (q.event === 'top' ? 'top' : q.event ? null : this.claw.mode === 'under' || this.claw.to > 0 ? 'under' : 'top');
    if (dir !== 0) p.facing = dir as -1 | 1;
    p.walkCycle += Math.abs(q.vx) * dt * 0.08;
    Object.assign(p, { x: q.x, y: q.y, vx: q.vx, vy: 0, grounded: false });
    this.clawFrom = { x: p.x, y: p.y };
    p.clawTurn = this.claw.mode === 'under' ? undefined : this.claw.to > 0 ? this.claw.u : 1 - this.claw.u;
    p.clawStill = this.claw.mode !== 'under' ? undefined : Math.abs(q.vx) > 1 ? 0 : (p.clawStill ?? 0) + dt;
    if (was !== 'under' && this.claw.mode === 'under') this.waterDid('claw-under');
    if (q.event === 'top') this.waterDid(was === 'round' ? 'claw-round' : 'claw-up');
    if (!q.event) return true;
    this.clawTapped = false; // [ENG-W9FIRE]
    p.clawStill = p.clawTurn = p.clawSafe = undefined;
    this.claw = null;
    p.hanging = false;
    if (q.event === 'top') {
      Object.assign(p, { grounded: true, jumpsLeft: 2, vx: 0 });
      this.standingOnId = root.tops?.find((t) => p.x >= t.x0 - 1 && p.x <= t.x1 + 1)?.id ?? root.id;
      return true;
    }
    this.clawOff = { root: root.id, t: q.event === 'drop' ? Infinity : CLAW.again };
    p.jumpsLeft = 1;
    if (q.event === 'drop') { p.vy = 60; return false; }
    const jd = q.hop || (p.facing as -1 | 1);
    p.facing = jd;
    Object.assign(p, { vx: jd * 230, vy: -PHYS.jumpV * 0.82, squashX: 0.8, squashY: 1.25 });
    this.launched = true;
    sound.playJump();
    return false;
  }

  private updateRope(dt: number): boolean {
    const p = this.player;
    this.ropeCooldown = Math.max(0, this.ropeCooldown - dt);
    // (where he last stood: a rope jumped for from its own ledge is caught falling, below)
    if (p.grounded) this.ropeFrom = { x: p.x, y: p.y };
    if (p.grounded || p.climbing) this.lineHeld = false;
    if (!this.ropes.length || !this.skills.has('shimmy')) {
      if (p.hanging) p.hanging = false;
      return false;
    }
    const inp = this.input.state;
    let rope: Rope | undefined = p.hanging ? this.ropes.find((r) => r.id === this.ropeId) : undefined;

    if (!rope) {
      p.hanging = false;
      if (this.ropeCooldown > 0 || p.grounded || p.climbing || p.isVineSwinging || this.isGameOver || this.kit?.holding) return false;
      const handY = p.y - HAND_REACH;
      const from = this.ropeFrom;
      for (const r of this.ropes) {
        // (from beside a post, over the ledge it stands on, counts: a jump straight up next to the post catches the rope's end, and he
        // is slid onto it. Play-testers jumped up beside the post and missed, by a body's width)
        if (p.x < r.x0 - ROPE_GRAB || p.x > r.x1 + ROPE_GRAB) continue;
        // (a line a winch is jerking cannot be caught: pieces/winchPiece.ts, Rope.jerk)
        if (r.jerk || r.shut /* (ENG-W6HERD) */) continue;
        const ry = ropeYAt(r, p.x);
        // his hands are on the rope: rising through it, or falling past it with Up held. A rope over a gap (`required`) that he jumped
        // for from its own ledge is caught falling too: a flick a little early tops out short of the rope's end, and on the way down his
        // hands passed back through the rope he was drawn reaching for (8-2's first-timer, w8-rope2: every heart fall at its ropes). Only
        // from its own ledge: a fall from a shelf above, in a climb (1-4, 2-6, 3-4, 4-1), lands on the shelf below as before
        const ownJump = r.required && !!from && (Math.abs(from.y - r.g0) < 12 || Math.abs(from.y - r.g1) < 12) && from.x > r.x0 - ROPE_FROM && from.x < r.x1 + ROPE_FROM;
        // (a soldiers' line is caught falling from another line, taut or hanging: the catch is his hands', not his thumb's, 4-4)
        const fromLine = r.look === 'line' && this.lineHeld;
        if (handY > ry - 12 && handY < ry + 30 && (p.vy < 40 || inp.up || this.upIntent > 0 || ownJump || fromLine)) {
          rope = r;
          break;
        }
      }
      if (!rope) return false;
      // grab (caught past the rope's end, over its post's ledge, he slides onto it over a few frames below: set there at once, it was a
      // 30-40 px jump in one frame, w8-rope2's polish check)
      this.ropeId = rope.id;
      p.hanging = true;
      p.climbing = false;
      p.isVineSwinging = false;
      p.ducking = false;
      p.vx = 0;
      p.vy = 0;
      p.jumpsLeft = 1;
      p.isDoubleJumping = false;
      p.somersaultAngle = 0;
      this.ropeGrace = 0.25; // the press that got him up there must not also let go
      this.inputGrace = 0;
      inp.jumpPressed = false;
      this.jumpBufferTimer = 0;
      this.upIntent = 0;
      p.squashX = 1.12;
      p.squashY = 0.9;
      sound.playVineGrab();
      this.spawnSparkBurst(p.x, p.y - HAND_REACH, '#fde68a');
    }

    // hanging
    // (the line he hangs from jerks under a winch: he is shaken off, straight down, pieces/winchPiece.ts)
    if (rope.jerk) {
      p.hanging = false;
      this.ropeCooldown = 0.6;
      p.vx = 0;
      p.vy = 60;
      p.jumpsLeft = 1;
      return false;
    }
    this.ropeGrace = Math.max(0, this.ropeGrace - dt);
    if (this.ropeGrace > 0) inp.jumpPressed = false;
    const dir = (inp.right ? 1 : 0) - (inp.left ? 1 : 0);
    p.grounded = false;
    p.vy = 0;
    p.vx = dir * ropeSpeed(rope);
    if (dir !== 0) p.facing = dir as 1 | -1;
    p.x += p.vx * dt;
    if (dir !== 0) this.statShimmySec += dt;
    p.walkCycle += Math.abs(p.vx) * dt * 0.08;
    const atEnd = p.x <= rope.x0 || p.x >= rope.x1;
    // (onto the rope from past its end: at ROPE_SLIDE px/s, never a jump)
    const lo = rope.x0, hi = rope.x1, step = ROPE_SLIDE * dt;
    p.x = p.x < lo ? Math.min(lo, p.x + step) : p.x > hi ? Math.max(hi, p.x - step) : p.x;
    p.y = ropeYAt(rope, p.x) + HANG_DROP;
    this.lineHeld = rope.look === 'line';

    // let go
    const off = (vx: number, vy: number, cool: number) => {
      p.hanging = false;
      this.ropeCooldown = cool;
      p.vx = vx;
      p.vy = vy;
    };
    if (inp.jumpPressed && this.ropeGrace <= 0) {
      inp.jumpPressed = false;
      // (the way the flick leaned first, then the steer, then his facing, as off a vine or a trunk: leapDir. It took the steer only, so
      // creeping one way and flicking up and the other hopped him the way he crept, polish report CT-21)
      const jd = this.leapDir(dir !== 0 ? (dir as -1 | 1) : p.facing);
      p.facing = jd;
      off(jd * 230, -PHYS.jumpV * 0.82, 0.35);
      p.jumpsLeft = 1;
      this.launched = true;
      p.squashX = 0.8;
      p.squashY = 1.25;
      sound.playJump();
      this.spawnJumpDust(p.x, p.y);
      return false;
    }
    if (inp.down && this.ropeGrace <= 0) {
      off(0, 60, 0.4);
      p.jumpsLeft = 1;
      return false;
    }
    // (a soldiers' line has no ledge under its end: he holds on there, hanging is his rest; only a jump or Down lets go, 4-4)
    if (atEnd && dir !== 0 && rope.look !== 'line' && !rope.held /* (ENG-W6HERD) */ && ((dir < 0 && p.x <= rope.x0) || (dir > 0 && p.x >= rope.x1))) {
      // walked off the end: he lets go over the ledge and lands on it
      off(dir * 90, 0, 0.3);
      p.jumpsLeft = 2;
      return false;
    }
    return true;
  }

  /** a hit: one heart (or `amount`), a flinch and a knock back AWAY from `fromX`, where the hit came from (his back, when it is not known) */
  /** the thing that took his last heart, by its name in the lines (wayside.ts HurtThing); null: nothing a line names */
  private hurtBy: HurtThing | null = null;
  /** what this stage lays that a line after a fall may name (wayside.ts laidThings) */
  private lineThings: readonly LaidThing[] = [];
  /** the find it hides in a Hush Fern (wayside.ts fernFind) */
  private lineFern: string | undefined;
  private damagePlayer(amount: number, fromX?: number, hold: boolean | 'stands' = false, by: HurtThing | null = null) {
    const p = this.player;
    if (this.isGameOver || p.invincibleTimer > 0 || this.stompGrace > 0) return;
    if (this.w5?.miss('hurt')) return; // ENG-W5H (in a one-screen room a hurt is a miss: back at its door, no heart)

    this.statHeartsLost += amount;
    p.hp = Math.max(0, p.hp - amount);
    this.hurtBy = by;
    recorder.event('hurt', p.hp);
    p.invincibleTimer = 1.2; // 1.2s invulnerability
    p.squashX = 1.3;
    p.squashY = 0.7; // hurt flinch
    // [ENG-W9FIRE] (halfway round a branch a tap turns him on: he keeps his claws in it and goes on round. Hanging still, they have it again at once; let go halfway, he fell in the fire: a life for one ember)
    if (!(this.claw && this.claw.mode !== 'under' && this.clawRoots.find((r) => r.id === this.claw!.root)?.tap)) this.letGoOfRope(0.6);
    // (on the moss: no knock-back, the slide slows, MOSS.hurtKeep; the lead's ruling, 12-15)
    if (this.mossRide) this.mossRide.v *= MOSS.hurtKeep;
    else if (hold !== 'stands') { // (PieceHurt.hold 'stands': nothing struck him, and his legs are his own, ENG-W89)
    p.vy = -PHYS.hurtKnockV;     // small knockup
    // away from what hit him: it used to push him away from where he FACED, so a hit from behind threw him back into the foe, which
    // hit him again as soon as the 1.2 s of safety ran out (play-testers, 2026-10-25)
    // (a hurt that holds him, PieceHurt.hold: straight up and back down where he stood)
    p.vx = hold ? 0 : knockDir(p.x, p.facing, fromX) * 180;
    }
    if (hold !== 'stands') this.airDrive = newAirDrive();
    this.offTopEnd();
    this.camera.trauma = Math.min(1.0, this.camera.trauma + 0.5);
    sound.playPlayerHurt();
    buzz('hurt');
    // (no "-1 HP": the heart that empties on the HUD, the flinch and the sound say it, AN-3)

    if (p.hp <= 0 && !this.isGameOver) {
      this.loseLife('hurt');
    }
  }

  /** Lose a life and respawn at the last checkpoint, or end the run when none are left. */
  private bounceOff(plat: Platform) {
    const p = this.player;
    // (ENG-W5D: a swelling jelly, or one heaving with a broken cookie, throws higher: w5Feast.ts thrown)
    p.vy = -PHYS.bounceV * (this.w5?.feast?.thrown(plat.id, p.x) ?? 1);
    recorder.moveOnce('bounce', p.x);
    this.launched = true;
    p.grounded = false;
    p.jumpsLeft = 1;
    p.isDoubleJumping = false;
    p.squashX = 0.78;
    p.squashY = 1.38;
    p.bounce = { kind: 'spring', t: 0 };
    sound.playBounce();
    // (ENG-W5D: a bouncy piece with its own art shows the landing itself, a jelly squashing: bounce after bounce, the sparks' glows were four
    //  gradients a frame, twice drawcheck's limit)
    if (!plat.art) this.spawnSparkBurst(p.x, p.y, '#facc15');
  }

  private loseLife(reason: 'water' | 'pit' | 'hurt') {
    // (one beat at a time, and none once the run is over: under the Game Over card the engine keeps stepping, for Continue)
    // (nor while a piece's played ending carries him: its sail down past any floor is no fall, carryPieces)
    if (this.down || this.isGameOver || this.heroCarried) return;
    recorder.event('lostLife', reason);
    this.lostTo = reason;
    if (this.bossGuideUp) this.clearGuide();
    this.lives -= 1;
    this.statLivesLost++;
    this.fellFree();
    this.callbacks.onLivesChange?.(this.lives, this.maxLives);
    // the beat (AN-1): the world holds, he goes down (knocked flat by a hit; a splash or a fall is already its own picture), the dark
    // closes in on him, and only then the flag, or on the last life the Game Over card
    const last = this.lives <= 0;
    if (last) {
      this.isGameOver = true;
      this.outOfLives = true;
      sound.playDefeat();
    }
    // (a life lost to water or a pit is a put-back at the piece he was making for: counted now, its line said once he is back at his flag,
    // stepDown; after the last life, once he takes Continue, continueFromCheckpoint)
    if (reason !== 'hurt') this.rungPutBack(this.player.x, true);
    this.player.downed = reason === 'hurt';
    this.stepWords(); // (what a piece has at the top stands as it is now while the world holds)
    this.player.vx = 0;
    this.camera.trauma = Math.max(this.camera.trauma, 0.25);
    this.down = { t: 0, reason, last };
    // (game time stops here: the drum's hits not yet sounded are cut, put back on their beats when it runs again)
    if (this.currentStage.tempo) sound.drumHold(this.gameTime);
    this.humDrop();
  }

  /** the life-lost beat, one frame: when it is over, the flag (or the Game Over card) */
  private stepDown(dt: number) {
    const d = this.down!;
    d.t += dt;
    this.camera.trauma = Math.max(0, this.camera.trauma - dt * 2.5);
    if (d.t < DOWN_SECS) return;
    this.down = null;
    this.player.downed = false;
    if (d.last) {
      this.report(false, 0);
      this.callbacks.onDefeat(this.runScore);
      return;
    }
    this.respawnAtCheckpoint(d.reason, true, true, 'loss');
    if (this.rungDue) {
      this.rungSay(this.rungDue.text, this.rungDue.piece);
      this.rungDue = null;
    }
    // Dot's flight: she says a life went (QA, 2026-10-25: losing one came with no line)
    this.dotRun?.lostLife(this.lives);
  }

  /**
   * The dark circle of the beat (AN-1), over the world and under the HUD: closing on him while he is down, opening on him at the flag.
   * Centred on him, kept inside the view (a fall takes him off its bottom edge).
   */
  private drawIris(ctx: CanvasRenderingContext2D) {
    const vw = this.camera.viewportWidth;
    const vh = this.camera.viewportHeight;
    const at = this.irisAt();
    if (!at) return;
    ctx.save();
    // (a tangle's fade is warm: the lantern's dark amber, not the lost life's green-black)
    ctx.fillStyle = this.tangle || this.tangleWarm > 0 ? 'rgba(46, 26, 10, 0.97)' : 'rgba(5, 12, 9, 0.97)';
    ctx.beginPath();
    ctx.rect(0, 0, vw, vh);
    ctx.arc(at.cx, at.cy, at.r, 0, Math.PI * 2, true);
    ctx.fill('evenodd');
    ctx.restore();
  }
  /** its middle and how wide it is open (view px); null: there is none */
  private irisAt(): { cx: number; cy: number; r: number } | null {
    const vw = this.camera.viewportWidth;
    const vh = this.camera.viewportHeight;
    let k = 0;
    if (this.down) k = Math.min(1, Math.max(0, (this.down.t - DOWN_SECS * 0.3) / (DOWN_SECS * 0.7)));
    else if (this.tangle) k = Math.min(1, Math.max(0, (this.tangle.t - HUSH.tangle.curl) / DOWN_SECS));
    else if (this.irisOpen > 0) k = this.irisOpen / IRIS_OPEN_SECS;
    if (k <= 0) return null;
    const e = k * k * (3 - 2 * k);
    const p = this.player;
    const cx = Math.max(40, Math.min(vw - 40, p.x - this.camera.x));
    const cy = Math.max(40, Math.min(vh - 40, p.y - 40 - this.camera.y));
    const full = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy)) + 20;
    return { cx, cy, r: Math.max(0, full * (1 - e)) };
  }
  /** what is seen of the ground this frame, for its painter (protoArt.ts GroundSeen): in the opening iris, a little more than its circle; nothing where a piece has it all dark */
  private groundInSight(): GroundSeen | null {
    for (const q of this.pieces) if (q.allDark?.()) return { x: 0, y: 0, r: 0 };
    const at = this.irisOpen > 0 ? this.irisAt() : null;
    return at && { x: this.camera.x + at.cx, y: this.camera.y + at.cy, r: at.r + 24 };
  }

  /**
   * After Game Over: stand Pokey up at the last checkpoint with every life back. Stage progress (flowers, defeated animals, the boss's
   * hurt) is kept, which is the point. Only valid when the lives ran out; returns false otherwise so the app can start over instead.
   */
  public continueFromCheckpoint(): boolean {
    if (!this.isRunning || !this.isGameOver || !this.outOfLives) return false;
    this.isGameOver = false;
    this.outOfLives = false;
    this.maxLives = startingLives(); // picks up extra lives switched on from the Game Over card
    this.lives = this.maxLives;
    this.callbacks.onLivesChange?.(this.lives, this.maxLives);
    // the lives coming back are the sound here, not the respawn take (SN-13)
    this.respawnAtCheckpoint('hurt', false, true, 'loss');
    sound.playOneUp();
    if (this.rungDue) {
      this.rungSay(this.rungDue.text, this.rungDue.piece);
      this.rungDue = null;
    }
    return true;
  }

  // ───────────────────────────── the ladder's first rung off 1-1 (helpRung.ts) ─────────────────────────────
  /** every stage but 1-1: put-backs counted per piece; Dot's taught line at the 3rd (null on 1-1, whose ladder does all of it) */
  private rung: PutBackWatch | null = null;
  /** what he was making for since he last stood: the ground he took off from, the liana he swung on, the root he crept along */
  private aim: { from: Platform | null; vine: number; rope: number } = { from: null, vine: -1, rope: -1 };
  /** the rung's line after a lost life: said once he is back at his flag (stepDown), not over the beat */
  private rungDue: { text: string; piece: RungPiece } | null = null;

  /** once a frame: where he stands (a count he is past resets) and what he holds since */
  private rungTrack() {
    const rung = this.rung;
    if (!rung) return;
    const p = this.player;
    if (p.grounded && !p.climbing && !p.hanging && !p.isVineSwinging) {
      const a = this.aim;
      if (a.from?.id !== this.standingOnId) a.from = this.platforms.find((q) => q.id === this.standingOnId) ?? a.from;
      a.vine = -1;
      a.rope = -1;
      rung.stood(p);
      this.helpLinePast();
    } else if (p.isVineSwinging && p.swingVineId !== undefined) {
      this.aim.vine = p.swingVineId;
      this.aim.rope = -1;
    } else if (p.hanging && this.ropeId >= 0) {
      this.aim.rope = this.ropeId;
      this.aim.vine = -1;
    }
  }

  /**
   * the piece he was making for when he fell at world x (helpRung.ts): the root he crept along, the liana he swung on, the crumbling or
   * moving piece he took off from; else the gap past the ground he took off from, read from the pieces laid: a liana over it he never
   * caught is that liana's grab; a moving or drifting piece he was jumping for is its ride; else the jump the gap asks (a mushroom in it
   * the bounce; wider than a plain jump for its rise the double; else the single). Null when there is nothing ahead to make for.
   */
  private rungPiece(fx: number): RungPiece | null {
    const a = this.aim;
    const m = this.mode;
    const vert = m.travel === 'up' || m.travel === 'down';
    const fwd = m.travel === 'left' || m.travel === 'up' ? -1 : 1;
    const ax = (x: number, y: number) => (vert ? y : x);
    /** the further on of two places along the travel */
    const beyond = (u: number, v: number) => (reached(m, u, v) ? u : v);
    const from = a.from;
    const fromEnd = from ? ax(fwd > 0 ? from.x + from.width + 1 : from.x - 1, from.y + fwd) : NaN;
    const past = (u: number) => (Number.isNaN(fromEnd) ? u : beyond(u, fromEnd));
    if (a.rope >= 0) {
      const r = this.ropes.find((q) => q.id === a.rope);
      if (r) return { k: `root:${r.id}`, kind: 'root', move: 'creep', past: past(ax(fwd > 0 ? r.x1 : r.x0, r.y + fwd)) };
    }
    if (a.vine >= 0) {
      const v = this.vines.find((q) => q.id === a.vine);
      if (v) return { k: `liana:${v.id}`, kind: 'liana', move: 'leap', past: past(ax(v.x + fwd, v.topY + fwd)) };
    }
    if (!from) return null;
    const far = (q: Platform) => ax(fwd > 0 ? q.x + q.width + 1 + (q.moveRange ?? 0) : q.x - 1 - (q.moveRange ?? 0), q.y + fwd);
    if (from.type === 'fragile') return { k: `crumble:${from.id}`, kind: 'crumble', move: 'cross', past: far(from) };
    if (from.type === 'moving') return { k: `moving:${from.id}`, kind: 'moving', move: 'ride', past: far(from) };
    if (from.type === 'drift') return { k: `drift:${from.id}`, kind: 'drift', move: 'drift', past: far(from) };
    // (the way he went off it: past its end, or the way he faced when he went up from over it)
    const dir = fx >= from.x + from.width ? 1 : fx <= from.x ? -1 : this.player.facing >= 0 ? 1 : -1;
    const edge = dir > 0 ? from.x + from.width : from.x;
    // (the landing: the nearest top past the edge he could land on, never one far under the take-off: a lower road is not where he aimed)
    let land: Platform | null = null;
    let best = Infinity;
    for (const q of this.platforms) {
      if (q === from || q.push || q.chase || q.catch || q.width < 24 || this.grown.includes(q)) continue;
      const near = dir > 0 ? q.x - edge : edge - (q.x + q.width);
      if (near < -2 || near > 700 || q.y < from.y - 260 || q.y > from.y + 140) continue;
      if (near < best) {
        best = near;
        land = q;
      }
    }
    if (!land) return null;
    const lo = Math.min(edge, edge + dir * best), hi = Math.max(edge, edge + dir * best);
    const landPast = past(ax(dir > 0 ? land.x + 1 : land.x + land.width - 1, land.y + fwd));
    const liana = this.vines.find((v) => v.vineType !== 'tree_climb' && v.x > lo && v.x < hi);
    if (liana) return { k: `liana:${liana.id}`, kind: 'liana', move: 'grab', past: past(ax(liana.x + fwd, liana.topY + fwd)) };
    if (land.type === 'moving') return { k: `moving:${land.id}`, kind: 'moving', move: 'ride', past: landPast };
    if (land.type === 'drift') return { k: `drift:${land.id}`, kind: 'drift', move: 'drift', past: landPast };
    const k = `gap:${from.id}:${dir > 0 ? 'r' : 'l'}`;
    if (this.platforms.some((q) => q.type === 'bouncy' && q.x + q.width > lo && q.x < hi)) return { k, kind: 'gap', move: 'bounce', past: landPast };
    const g = this.plainGap();
    const rise = from.y - land.y;
    return { k, kind: 'gap', move: best > g(rise) || (rise > 0 && g(rise) < 0) ? 'double' : 'single', past: landPast };
  }

  /** a put-back off 1-1 at world x: counted at its piece; at the 3rd, Dot's taught line for it, once (after a lost life: `later`) */
  private rungPutBack(fx: number, later = false) {
    const breath = breathFellAt(this.platforms, fx);
    if (breath && !this.easy) {
      const n = (this.breathFalls.get(breath) ?? 0) + 1;
      this.breathFalls.set(breath, n);
      if (breathMore(n) > breathMore(n - 1)) this.clock.rest(breath, breathMore(n));
    }
    const rung = this.rung;
    // (no help in a boss fight: Dot's lines there are the fight's own)
    if (!rung || (this.boss && !this.boss.defeated)) return;
    // (somebody's doing, or a fall into somebody's water: the help is about them, StagePiece.helpFor, ENG-W6A)
    let own: { k: string; text: string; past: number } | null = null;
    for (const q of this.pieces) if ((own = q.helpFor?.(fx) ?? null)) break;
    const piece: RungPiece | null = own ? { k: own.k, kind: 'gap', move: 'single', past: own.past } : this.rungPiece(fx);
    this.aim.vine = -1;
    this.aim.rope = -1;
    if (!piece) return;
    const act = rung.putBack(piece);
    if (!act.say) return;
    // (a crumbling ledge drawn in the spire's stone look: its own words, spireArt.ts LEDGE_LOOK)
    // (nor the ride's words at a breathing pond: its pads never swing close, and Dot has just told him to keep hopping, dotGuideWatch.ts)
    const text = own ? own.text : breath && piece.move === 'ride' ? null : piece.move === 'cross' && this.spire ? dotText(LEDGE_LOOK.crumbleTip) : rungLine(piece.move, lessonInputMode());
    // (the recorder, help.md §5: the line given (or none taught), its piece's key, the put-backs there, the setting, the move)
    recorder.event('help', `${text ? 'move' : 'untaught'} ${piece.k} ${act.count} ${this.easy ? 'E' : 'N'} ${own ? 'its own' : piece.move}`);
    if (!text) return;
    if (later) this.rungDue = { text, piece };
    else this.rungSay(text, piece);
  }
  /** the rung's line in her bubble: a stuck helper's line still waiting gives way (one help line at a time), then the ladder's own way */
  private rungSay(text: string, piece: RungPiece) {
    const vert = this.mode.travel === 'up' || this.mode.travel === 'down';
    for (const st of this.stuckSent) this.callbacks.onGuide?.(st.text, 0, true);
    this.stuckSent = [];
    rungSaid(text);
    this.helpSay(text, 6, { past: (at) => reached(this.mode, vert ? at.y : at.x, piece.past), unseen: () => {
      this.rung?.unsay(piece.k);
      recorder.event('help', `unseen ${piece.k} ${this.rung?.count(piece.k) ?? 0} ${this.easy ? 'E' : 'N'}`);
    } });
  }

  // ───────────────────────────── the help ladder (R-165.62, helpLadder.ts) ─────────────────────────────
  /** 1-1's help ladder (null on every other stage) */
  private help: HelpLadder | null = null;
  /** the steps the ladder grew this run (cleared with the stage: never in the stage's own platform list) */
  private grown: Platform[] = [];
  /** Normal's offer, due once the set-back's iris has opened and he stands (asked over the closed iris, the stage behind was black) */
  private helpDue: HelpAct | null = null;
  /** Normal's offer is up: the stage holds still until it is answered */
  private helpAsking: { k: string; count: number; cut?: string; rung?: 'offer' | 'reask' } | null = null;
  /** the stage was paused from outside (the menu) while the offer was up: answering it does not start play under the menu */
  private outerPause = false;
  /** the offer's card (HelpOffer.tsx), loaded only when first asked (the tests plant a loader that fails) */
  loadHelpOffer = () => import('../components/HelpOffer.tsx');
  /** takes the offer's card down unanswered (stop(): a quit, or onFatal, under it), or stops one still loading from going up */
  private helpCardDown: (() => void) | null = null;
  /**
   * how the offer is put on screen; the tests answer it themselves. A card that fails to load lets go of the stage (it is held while the
   * offer is up, and the pause menu's Resume cannot let go of it: audit C-10, a failed chunk froze it with no card), and is no answer:
   * it is logged as a failed offer and asked again at the next put-back (helpUnshown; C-10b)
   */
  helpAsk: (o: { reask: boolean; cut?: string }, answer: (yes: boolean) => void) => void = (o, answer) => {
    let gone = false;
    this.helpCardDown = () => {
      gone = true;
    };
    this.loadHelpOffer().then(
      (m) => {
        if (gone) return;
        this.helpCardDown = m.showHelpOffer(o, (yes) => {
          this.helpCardDown = null;
          answer(yes);
        });
      },
      () => {
        if (gone) return;
        this.helpCardDown = null;
        this.helpUnshown();
      },
    );
  };

  /** a put-back in 1-1: the ladder counts it, and whatever rung it reaches happens now */
  private helpPutBack(x: number) {
    const help = this.help!;
    const s = help.setting === 'easy' ? 'E' : 'N';
    for (const a of help.putBack(x)) {
      recorder.event('help', `${a.rung} ${a.piece.k} ${a.count} ${s}`);
      if (a.rung === 'move') {
        const pc = a.piece;
        this.helpSay(moveLine(this.pieceMove(pc), lessonInputMode()), 6, {
          past: (at) => this.mode.past(at, travelSpan(this.mode, pc.x0, pc.x1)),
          unseen: () => {
            help.unsay(pc.k);
            recorder.event('help', `unseen ${pc.k} ${help.count(pc.k)} ${s}`);
          },
        });
      }
      else if (a.rung === 'step') {
        this.growSteps(a.piece);
        this.helpSay(STEP_LINE, 5);
      } else if (a.rung === 'offer' || a.rung === 'reask') this.helpDue = a;
      // ('pad': quiet, padControl reads helpLadder.padFullJump)
    }
  }

  /** the move a piece needs, from the piece as laid (helpLadder.ts pieceMoveLaid) */
  private pieceMove(piece: Piece) {
    const road = this.roadBoxes();
    return pieceMoveLaid(piece, road, road.filter((q) => q.bouncy), this.plainGap());
  }
  /**
   * the stage's standing pieces as the step code reads them: solid and bouncy, each with its mushroom and catch marks. A hollow log is
   * road like any log (INT-1-1): gen2 lays its platform the art's full height (pipeline.ts, hollowLogSize), so its inside does not let
   * him through today, and a step promised past it got him nowhere (w1-hollow-twoway on Normal, 18 of 200 listed seeds)
   */
  private roadBoxes() {
    return this.platforms
      .filter((q) => (q.type === 'solid' || q.type === 'bouncy') && !q.broken && !q.push && !q.chase && !this.grown.includes(q))
      .map((q) => ({ x: q.x, y: q.y, width: q.width, height: q.height, bouncy: q.type === 'bouncy', catch: !!q.catch }));
  }
  /** the widest gap a plain single jump makes for a rise (gen2's jump envelope at the stage's own margin) */
  private plainGap() {
    const margin = (this.currentStage as { gen2?: { budget?: { margin?: number } } }).gen2?.budget?.margin ?? (this.easy ? 0.65 : 0.82);
    return (dyUp: number) => maxGap(dyUp, false, margin);
  }

  /** the ladder's line up in her bubble, and when it comes down (game time) */
  /**
   * `past`: he stands past its piece (a line still unseen then is dropped: a late line about a piece passed is noise); `unseen`: what
   * dropping it unseen undoes (the once-a-run mark: a line she never showed is not said). The lead's ruling B, 12-09
   */
  private helpLine: { text: string; until: number; shown: boolean; past?: (at: Mark) => boolean; unseen?: () => void } | null = null;
  private helpSay(text: string, seconds: number, o: { past?: (at: Mark) => boolean; unseen?: () => void } = {}) {
    this.helpLineDown();
    // (an older line's on-screen report is stale: this one counts from its own)
    takeHelpOnScreen();
    this.guide(text, seconds);
    this.helpLine = { text, until: this.gameTime + LINE_WAIT_S, shown: false, ...o };
  }
  /** takes the help line down (DotGuide passedLine): after its time, when he stands past its piece unseen, and always when the offer opens */
  private helpLineDown() {
    const h = this.helpLine;
    if (!h) return;
    this.callbacks.onGuide?.(h.text, 0, true);
    this.helpLine = null;
    // (on Quiet she shows no help line, by his own choice: its mark stays, or it would be sent again at every put-back, never seen)
    if (!h.shown && dotHelp() !== 'quiet') h.unseen?.();
  }
  /** a grounded frame: a help line not yet on her card goes once he stands past its piece */
  private helpLinePast() {
    const h = this.helpLine;
    if (h && !h.shown && h.past?.(this.player)) this.helpLineDown();
  }

  /** the boxes the ladder would grow at a piece, from the piece as laid (helpLadder.ts stepsFor) */
  private stepBoxes(piece: Piece) {
    return stepsFor(piece, this.roadBoxes(), this.plainGap());
  }
  /** whether the ladder may promise a step at a piece: something grows, and after it every join there is a plain jump (stepPlan) */
  private canGrowAt(piece: Piece) {
    const p = stepPlan(piece, this.roadBoxes(), this.plainGap());
    return p.boxes.length > 0 && p.unsolved === 0;
  }

  /** a grown piece: a step stands on its log as a World 1 stone, a pad floats as a plank (w1CutArt.ts pickCut: art already in the atlas) */
  private stepPlatform(b: { x: number; y: number; width: number; height: number; plank?: boolean }, id: number): Platform {
    const pf: Platform = { id, x: b.x, y: b.y, width: b.width, height: b.height, type: 'solid', style: b.plank ? 'log' : 'moss_stone', ownLook: true };
    // (a step is always the one mossy rock, so the offer's YES picture is exactly what grows; a pad is a plank)
    const cut = b.plank ? pickCut(pf) : STEP_CUT;
    if (cut) pf.cut = cut;
    return pf;
  }

  /** grows a piece's steps (each one addStep) */
  private growSteps(piece: Piece) {
    let id = 1 + this.platforms.reduce((m, q) => Math.max(m, q.id), 0);
    for (const b of this.stepBoxes(piece)) this.addStep(this.stepPlatform(b, id++));
    setGrownSteps(this.grown);
  }

  /**
   * the one way a step joins the stage: into the platforms he stands on AND the list it is drawn from (a cut piece is drawn by
   * protoArt's painted pass over this.platforms; anything else by terrain from drawPlats/paintedPlats). Each list is copied, never pushed
   * into: `platforms` starts as the stage object's own array, which a restart or a later roll reads.
   */
  public addStep(pf: Platform) {
    const was = this.platforms;
    this.platforms = [...was, pf];
    this.drawPlats = this.drawPlats === was ? this.platforms : [...this.drawPlats, pf];
    if (!paintedPlatforms([pf]).has(pf.id)) this.paintedPlats = [...this.paintedPlats, pf];
    this.grown.push(pf);
  }

  /** Normal's offer (or its one re-ask): the stage holds still and the offer is shown; its answer comes to answerHelp */
  private askHelp(a: HelpAct) {
    const cut = STEP_CUT;
    // (her bubble is clear while the offer is up, and stays clear after a no)
    this.helpLineDown();
    this.helpAsking = { k: a.piece.k, count: a.count, cut, rung: a.rung === 'reask' ? 'reask' : 'offer' };
    this.outerPause = false;
    this.isPaused = true;
    recorder.event('helpOffer', `shown ${a.piece.k} ${a.count}`);
    this.callbacks.onHelpOffer?.(true);
    this.helpAsk({ reask: a.rung === 'reask', cut }, (yes) => this.answerHelp(yes));
  }

  /** the offer answered (Back is a no): a yes grows the steps; play goes on unless the menu is up */
  public answerHelp(yes: boolean) {
    const h = this.helpAsking;
    if (!h || !this.help) return;
    this.helpAsking = null;
    this.callbacks.onHelpOffer?.(false);
    recorder.event('helpOffer', `${yes ? 'yes' : 'no'} ${h.k} ${h.count}`);
    if (this.help.answer(h.k, yes)) {
      const piece = this.currentStage.meta!.pieces!.find((q) => q.k === h.k)!;
      recorder.event('help', `step ${h.k} ${h.count} N`);
      this.growSteps(piece);
    }
    if (!this.outerPause) this.resume();
  }

  /** the offer's card could not be put on screen: play goes on, and no answer is counted for him (the ladder asks again; C-10b) */
  private helpUnshown() {
    const h = this.helpAsking;
    if (!h || !this.help) return;
    this.helpAsking = null;
    this.callbacks.onHelpOffer?.(false);
    recorder.event('helpOffer', `fail ${h.k} ${h.count}`);
    this.help.unshown(h.k, h.rung);
    if (!this.outerPause) this.resume();
  }

  /** what the help ladder has done this run (the tests and the stills read it) */
  public helpState() {
    return { asking: this.helpAsking, grown: this.grown.slice(), paused: this.isPaused, on: !!this.help };
  }

  /**
   * A splash in soft water (a teaching pool, a teaching river: no life on either setting) while a phrase counts in or plays: he is set on
   * ITS listening ledge's middle, not the water's `back` spot, and the put-back hooks run (the phrase starts again on the first ONE after
   * he steps off it; the pieces put back what his try changed). One rule for the player: fall during the song, start the song again from
   * its ledge (the lead's ruling, ENG-34A, 11:16 AM ET 12-07; phrase.ts). Outside a phrase the splash is what it always was. Called just
   * after a splash has set him on `back`.
   */
  private splashToLedge() {
    // (a splash is a fall: a hum stage's band drops back to the hum, in a phrase or not)
    this.humDrop();
    const ledge = this.bar?.during(this.gameTime);
    if (!ledge) return;
    const p = this.player;
    p.x = (ledge.x0 + ledge.x1) / 2;
    p.y = ledge.floor;
    // (the ledge may be far back: the view cuts to him there, as a soft fall's does, never a long pan)
    const fr = framing(this.viewCssW, this.viewCssH, this.camera.viewportWidth);
    this.camera.x = Math.max(0, p.x - this.camera.viewportWidth * FRAME.across);
    this.camera.y = Math.max(0, p.y - this.camera.viewportHeight * travelFeet(fr.feetAt, towerLead(this.currentStage, this.mode)));
    this.camCut = true;
    this.camera.targetX = this.camera.x;
    this.camera.targetY = this.camera.y;
    this.camAnchorY = NaN;
    this.airRide = 0;
    this.bar!.putBack(p.x, p.y, this.gameTime);
    if (this.pieces.length) respawnPieces(this.pieces, this.pieceHost);
  }

  /** Easy's soft fall on land (softOn): back on the last still ground he stood on, nothing lost. False when it does not apply */
  private softFall(as: SetDown): boolean {
    const softAt = this.softAt;
    if (!this.softOn || !softAt) return false;
    this.fellFree();
    const p = this.player;
    // (a soft fall while a phrase counts in or plays puts him back on ITS listening ledge, its middle, and the put-back hooks run: the
    //  phrase starts again on the first ONE after he steps off it, and the pieces put back what his try changed. The lead's ruling,
    //  ENG-34A (phrase.ts). Outside a phrase it is the soft fall it always was)
    const ledge = this.bar?.during(this.gameTime) ?? null;
    const at = ledge ? { x: (ledge.x0 + ledge.x1) / 2, y: ledge.floor } as typeof softAt : softAt;
    recorder.event('softFall', Math.round(p.x));
    // (the x he fell at: the piece he was trying to reach, for the help ladder once he is back on his ledge)
    const fellX = p.x;
    sound.playWhoosh();
    // (set back clear of the edge he left by, 150 px or half the ledge: at the edge itself a held direction walked him straight off
    // again, 9 set-backs in 12 s on gen2 1-1 Roll A Easy, the red team's F10)
    let sx = at.x;
    if (at.x0 !== undefined && at.x1 !== undefined) {
      const back = Math.min(150, (at.x1 - at.x0) / 2);
      sx = p.x >= at.x ? Math.min(at.x, at.x1 - back) : Math.max(at.x, at.x0 + back);
    }
    p.x = sx;
    p.y = at.y;
    p.vx = 0;
    p.vy = 0;
    this.crumbledWhole();
    this.airDrive = newAirDrive();
    this.offTopEnd();
    p.grounded = false;
    p.climbing = false;
    p.isVineSwinging = false;
    this.letGoOfRope(0.5);
    p.jumpsLeft = 2;
    p.invincibleTimer = Math.max(p.invincibleTimer, 1.2);
    // (set back to a flag on a moss run, a valley's set-back: back riding it, mossPutBack)
    this.mossPutBack();
    this.irisOpen = IRIS_OPEN_SECS;
    this.inputGrace = 0.35;
    this.graceMoves = this.input.moves;
    this.setDownThumb(as);
    this.swingWideCut();
    const fr = framing(this.viewCssW, this.viewCssH, this.camera.viewportWidth);
    this.camera.x = Math.max(0, p.x - this.camera.viewportWidth * FRAME.across);
    this.camera.y = Math.max(0, p.y - this.camera.viewportHeight * travelFeet(fr.feetAt, towerLead(this.currentStage, this.mode)));
    this.camCut = true;
    this.camera.targetX = this.camera.x;
    this.camera.targetY = this.camera.y;
    this.camAnchorY = NaN;
    this.airRide = 0;
    if (this.help) this.helpPutBack(fellX);
    else this.rungPutBack(fellX);
    if (ledge) {
      this.bar!.putBack(p.x, p.y, this.gameTime);
      if (this.pieces.length) respawnPieces(this.pieces, this.pieceHost);
    }
    // (a fall: a hum stage's band drops back to the hum, in a phrase or not; every set-back that costs no life comes through here)
    this.humDrop();
    return true;
  }

  /**
   * Every crumbling platform is whole again (Matt, 2026-11-02: one may be required anywhere, pits included, "a required one is whole
   * again when he respawns"). Called by every set-back: a lost life (respawnAtCheckpoint) and a fall that costs no life (softFall, which
   * heartFall and lanternSetBack go through). Audit A-03: only the lost life did it, so after a soft fall a required plank stayed gone
   * for 30-35 s and until it was off screen (regrow.ts), and from the ledge he was set back on it could be in view for good.
   */
  private crumbledWhole() {
    // (every set-back re-forms the little ones' line behind him where he comes back, followPlay.ts)
    this.follow?.setBack();
    // (and a led little one not yet home waits where it is for him to come back, lead.ts)
    for (const q of this.leads) setBackLed(q.l);
    for (const pl of this.platforms) {
      if (pl.type === 'fragile') {
        pl.broken = false;
        pl.fragileTimer = undefined;
        pl.regrowAt = undefined;
      }
    }
  }

  /**
   * [ENG-W5F] a golden orchid post's rest (StagePiece host savePlace; pieces/darePiece.ts): 'shut', it saves him no more, and if it held his
   * place he comes back to the furthest rest he has reached before it (or the start); 'open', it can be claimed again (the flags' own loop
   * does it where he stands). The app's kept flag is written again with what he holds now, or forgotten when only the start is left
   */
  private savePlace(x: number, y: number, how: 'shut' | 'open' | 'same') {
    const st = this.currentStage, cps = st.checkpoints ?? [];
    const at = cps.find((c) => c.x === x && c.y === y);
    if (!at) return;
    if (how === 'open') {
      delete at.closed;
      at.reached = false;
      return;
    }
    if (how === 'shut') {
      at.closed = true;
      if (this.checkpoint.x === x && this.checkpoint.y === y) {
        let back = { x: st.spawnX, y: st.spawnY };
        for (const c of cps) if (c.reached && !c.closed && flagFurther(st, this.mode, c, back)) back = { x: c.x, y: c.y };
        this.checkpoint = back;
      }
    }
    if (!nativeApp()) return;
    const c = this.checkpoint;
    if (cps.some((q) => q.x === c.x && q.y === c.y)) saveFlag(st.config.id, c.x, c.y, this.heldRun());
    else clearFlag();
  }
  /** [ENG-W5F] the stage's golden orchid posts, steam and baskets, or none */
  private get dare(): DarePiece | undefined {
    return this.pieces.find((q) => q.kind === 'dare') as DarePiece | undefined;
  }

  private flagTried = false;

  /** what this run holds now, kept with a flag on the Android app (flagResume.ts) so a run the phone cut off comes back whole */
  private heldRun(): HeldRun {
    const p = this.player;
    const where = <T>(list: T[], f: (t: T) => boolean) => list.flatMap((t, i) => (f(t) ? [i] : []));
    return {
      t: this.gameTime,
      lives: this.lives,
      score: this.runScore,
      // (a find is kept by the app at the touch, App.tsx onFind, so one picked up stays picked up)
      got: where(this.collectibles, (c) => c.collected),
      beat: where(this.enemies, (e) => e.defeated),
      n: {
        fruits: p.fruitsCollected, beaten: p.enemiesDefeated, relics: p.relicsFound, freed: p.crittersRescued,
        livesLost: this.statLivesLost, heartsLost: this.statHeartsLost, stomps: this.statStomps, chain: this.statMaxStompChain,
        combo: this.statMaxCombo, glide: this.statGlideSec, shimmy: this.statShimmySec, swings: this.statSwings, punches: this.statPunches,
        kicks: this.statKicks, noHeart: this.freeFalls(),
      },
      kills: { ...this.statKills },
      seen: Array.from(this.statSeen),
      ...(this.dare ? { posts: this.dare.held() } : {}), // [ENG-W5F]
      ...((q) => (q ? { flagged: q.forFlag!() } : {}))(this.pieces.find((k) => k.forFlag)), // (ENG-W5T)
    };
  }

  /** put a held run back (startAtFlag): the stage was built fresh, so its pickups and animals are matched by their place in it */
  private restoreRun(h: HeldRun) {
    const p = this.player;
    for (const i of h.got) if (this.collectibles[i]) this.collectibles[i].collected = true;
    for (const i of h.beat) {
      const e = this.enemies[i];
      if (!e) continue;
      // beaten on that run: gone, with no knock-out to play again
      e.defeated = true;
      e.koLife = 0;
      e.koTimer = 1;
    }
    const n = (k: string) => h.n[k] ?? 0;
    p.fruitsCollected = n('fruits');
    p.enemiesDefeated = n('beaten');
    p.relicsFound = n('relics');
    p.crittersRescued = n('freed');
    this.statLivesLost = n('livesLost');
    this.statHeartsLost = n('heartsLost');
    // (a run held before this was counted: its lives at least)
    this.statNoHeart = h.n.noHeart ?? n('livesLost');
    this.statStomps = n('stomps');
    this.statMaxStompChain = n('chain');
    this.statMaxCombo = n('combo');
    this.statGlideSec = n('glide');
    this.statShimmySec = n('shimmy');
    this.statSwings = n('swings');
    this.statPunches = n('punches');
    this.statKicks = n('kicks');
    this.statKills = { ...h.kills };
    for (const k of h.seen) this.statSeen.add(k);
    this.dare?.restore(h.posts, this.pieceHost); // [ENG-W5F]
    this.gameTime = h.t;
    this.runScore = h.score;
    this.lives = Math.max(1, Math.min(this.maxLives, h.lives));
    this.callbacks.onLivesChange?.(this.lives, this.maxLives);
  }

  /** start the stage at a flag from a run the phone cut off: the flags up to it count as reached, and he appears there as after a fall */
  private startAtFlag(at: { x: number; y: number; run: HeldRun }) {
    // (a place a piece kept, with no flag: it puts him there itself, and nothing is said; ENG-SWIM)
    if (at.run.piece) { if (this.pieces.some((q) => q.resume?.(this.pieceHost, at.run.piece!))) this.restoreRun(at.run); return; }
    const cps = this.currentStage.checkpoints ?? [];
    const flag = cps.find((cp) => Math.abs(cp.x - at.x) < 2 && Math.abs(cp.y - at.y) < 2);
    if (!flag) return; // the stage changed since (a new build): start at the beginning
    for (const cp of cps) if (!flagFurther(this.currentStage, this.mode, cp, flag)) cp.reached = true;
    this.checkpoint = { x: flag.x, y: flag.y };
    // the run as it was at the flag: what he had picked up, beaten and freed, the clock, the lives and every count the report reads
    this.restoreRun(at.run);
    // (Meeca's stage: the trunks behind the flag were cut on that run)
    this.mc?.resumeAt(flag.x);
    this.respawnAtCheckpoint('pit', true, true, 'way');
    if (at.run.flagged) this.pieces.find((q) => q.restored)?.restored!(this.pieceHost, at.run.flagged); // (ENG-W5T)
    const p = this.player;
    this.floatingTexts = this.floatingTexts.filter((ft) => Math.abs(ft.x - p.x) > 160 || Math.abs(ft.y - p.y) > 220);
    this.addFloatingText('Back at your flag', p.x, p.y - 74, '#fde68a', 1.6);
  }

  /** every put-back that sets him down (a flag, a priced drop's ledge): the breathing rows ahead turned on their breath (respawnAtCheckpoint says why) */
  private aimBreathRows() {
    const p = this.player;
    this.breathWatch = aimBreaths(this.platforms, breathFrom(p), this.clock.time(), PHYS.maxRun, this.clock, this.breathLags);
  }

  private respawnAtCheckpoint(reason: 'water' | 'pit' | 'hurt', respawnTake: boolean | undefined, lifeNote: boolean | undefined, as: SetDown) {
    respawnTake ??= true;
    lifeNote ??= true;
    if (this.heroCarried) return;
    const p = this.player;
    // the rising rivers go back down: he comes back to water at its starting level
    this.floodAt.clear();
    this.ledges?.forget();
    // (the attacks in the air go, but what a phase did to the arena stays, the boss still in that phase: it comes in again, warned, so
    // he is never put back inside it)
    const arena: BossHazard[] = [];
    for (const h of this.hazards) {
      const laid = this.arenaHazards.get(h);
      if (!laid) continue;
      const again = { ...laid };
      this.arenaHazards.delete(h);
      this.arenaHazards.set(again, laid);
      arena.push(again);
    }
    this.hazards.length = 0;
    this.hazards.push(...arena);
    this.slowTimer = 0;
    this.drowsy = 0;
    this.flightClear = false;
    this.drowsyShow = 0;
    this.windV = 0;
    this.bossShove = 0;
    this.bossGust = 0;
    this.dragSpeed = 1;
    this.dragJump = 1;
    // 6-8: the tide starts again under his flag, waiting a moment (risingTide.ts)
    if (this.tide) {
      restartTide(this.tide, this.proto!.tide!, this.tideSet, this.checkpoint.y);
      this.currentStage.waterY = this.tide.y;
    }
    this.crumbledWhole();
    // every animal loses its lock on him: whatever got him goes back to its business (it re-notices if he is still in range)
    for (const e of this.enemies) e.alertT = 0;
    p.hp = p.maxHp;
    p.x = this.checkpoint.x;
    p.y = this.checkpoint.y;
    // (a lantern's checkpoint: he stands a step off the stone, the side he came from, in its light and fully seen; hush.ts)
    if (this.currentStage.hush?.lanterns.some((l) => l.x === this.checkpoint.x && l.y === this.checkpoint.y)) p.x -= (this.mode.travel === 'left' ? -1 : 1) * HUSH.lantern.stand;
    p.vx = 0;
    p.vy = 0;
    this.airDrive = newAirDrive();
    this.offTopEnd();
    p.grounded = false;
    p.climbing = false;
    p.isVineSwinging = false;
    p.swim = undefined;
    p.leapt = undefined; // (ENG-SWIM)
    this.letGoOfRope(0.5);
    p.jumpsLeft = 2;
    p.invincibleTimer = 2.0;
    // (a flag on a moss run: back riding it, mossPutBack)
    this.mossPutBack();
    this.irisOpen = IRIS_OPEN_SECS;
    // the respawn take starts with the iris opening, not before it (SN-13): the lost life's two-part sound, the hurt then this
    if (respawnTake) sound.playRespawn();
    // what he was carrying goes back to its source
    this.kit?.onRespawn();
    // World 5: no silk, sleep or stillness carried over to the flag (w5Play.ts calm, "a respawn": only the bot harness called it, so
    // a player back at a flag within 260 px of where he fell was wrapped every ~6 s before he had touched the screen, audit C)
    this.w5?.calm();
    // the cast: his stillness and his fall start over, and whatever was after him stands down (castPlay.ts)
    this.cast?.calm(this.easy);
    this.inputGrace = 0.35;
    this.graceMoves = this.input.moves;
    this.setDownThumb(as);
    // a press made while he was going down is not played at the flag (inputEngine.ts dropPresses)
    this.dropPresses();
    // nor anything under way when he went down (the beat froze it): a half-thrown or queued attack, its combo, the coyote time of the
    // ground he lost (audit A-14; realPlay.ts place() cleared these for the bots only)
    this.atk = null;
    this.atkQueue = null;
    this.chainTimer = 0;
    this.kickChain = 0;
    this.coyoteTimer = 0;
    this.launched = false;
    this.swingWideCut();
    const fr = framing(this.viewCssW, this.viewCssH, this.camera.viewportWidth);
    this.camera.x = Math.max(0, p.x - this.camera.viewportWidth * FRAME.across);
    this.camera.y = Math.max(0, p.y - this.camera.viewportHeight * travelFeet(fr.feetAt, towerLead(this.currentStage, this.mode)));
    this.camCut = true;
    this.camera.targetX = this.camera.x;
    this.camera.targetY = this.camera.y;
    this.camAnchorY = NaN;
    this.airRide = 0;
    this.camRunK = 0;
    this.camRunSlow = 0;
    // a put-back is a cut under the shut iris: nothing the last life left on the screen is there when it opens (FIX-284b: the world
    // holds through the down beat, so a drowning's "SPLASH!" and spray kept their whole life and sat on 2-2's risen pad as the iris
    // opened; only the words within 160 px of the flag went). Every word still rising and every burst (spray, sparks, puffs, feathers)
    // ends here; the lives note below is the one word at the flag.
    this.clearScreenFx();
    // one small note in place of "TRY AGAIN!" / "OH NO!" and "N LIVES LEFT" (AN-1, AN-3; a Game Over pick-up has them all back)
    // (only when a life went: a chase's catch puts him back a HEART down, and "3 lives left" over him read as a life lost, ENG-B4's clip)
    if (lifeNote) this.addFloatingText(`${this.lives} ${this.lives === 1 ? 'life' : 'lives'} left`, p.x, p.y - 74, '#fde68a', 1.6);
    // Dot's flight: she comes back at the last flower she drank at
    if (this.dotRun) this.dotRun.fl.respawn();
    if (this.slideRun?.sliding) this.slideRun.respawn();
    // a breathing row ahead never meets him in lockstep (breathAim.ts, FIX-284): each is turned on its breath to have just risen as he
    // comes to it (at the soonest the first time, then as late as he came back last time), while the iris is still fully closed
    // (nothing is seen to jump). From heroPoint.ts breathFrom, NOT his middle, on purpose (ENG-BREATH: the read BREATH_AIM was proven on)
    this.aimBreathRows();
    // (a phrase counting in or playing ends its run; it starts again on the first ONE after he steps off its ledge: phrase.ts)
    this.bar?.putBack(p.x, p.y, this.gameTime);
    // (the stage's runtime pieces put back what his run changed: pieces/index.ts)
    if (this.pieces.length) respawnPieces(this.pieces, this.pieceHost);
    this.humDrop();
    // (the hush is where he now stands, not eased from where he fell: the iris opens on the lantern warm, hush.ts)
    const bd = this.currentStage.hush?.border;
    this.hushK = bd && pastBorder(bd, p.x) ? 1 : 0;
    this.leafSt = newLeaves();
  }

  /**
   * World 2 rivers. Before the platforms: the water body between the banks, with streaks that show the flow.
   * After them (`over`): a translucent sheet across the lower half of every log, so the logs sit in the water, not on it.
   */
  /** the stage's porch posts (porchPosts.ts), found once a stage from its plank spans and rivers */
  private porchPostsFor: { stage: GeneratedStage; posts: PorchPost[] } | null = null;
  /** or the solid walls of a piece's own house (StagePiece.hides): the first piece that says so */
  private pieceHides(v: { x0: number; x1: number; y0: number; y1: number }): { x0: number; x1: number; y0: number; y1: number } | null {
    for (const q of this.pieces) { const h = q.hides?.(v); if (h) return h; }
    return null;
  }
  /** (ENG-W5G) the box of the view a great tree's solid trunk hides, on whole device pixels; null: none is in view */
  private behindTrunk(v: { x0: number; x1: number; y0: number; y1: number }, k: number): Hidden | null {
    const b = this.currentStage.backdrops?.find((q) => q.kind === 'greatTree'), h = this.stroke?.hides(v) ?? (b ? trunkHides(backdropBox(b), v) : this.pieceHides(v)); // (or solid paper, ENG-W6STROKE)
    if (!h) return null;
    // (the world is drawn snapped to the device pixel: a pixel of slack every way it does not run out of the view)
    const near = (at: number, edge: number) => (at <= edge ? 0 : Math.ceil((at - edge) * k + 1) / k), far = (at: number, edge: number, all: number) => (at >= edge + all ? all : Math.floor((at - edge) * k - 1) / k);
    const w = v.x1 - v.x0, tall = v.y1 - v.y0, q = { l: near(h.x0, v.x0), r: far(h.x1, v.x0, w), t: near(h.y0, v.y0), f: far(h.y1, v.y0, tall), w, h: tall };
    return q.r > q.l && q.f > q.t ? q : null;
  }

  private drawPorchPostsNow(ctx: CanvasRenderingContext2D) {
    const st = this.currentStage;
    if (!st.rivers?.length || !this.paintKit || !protoArtReady()) return;
    if (this.porchPostsFor?.stage !== st) this.porchPostsFor = { stage: st, posts: porchPosts(this.platforms, st.rivers) };
    const posts = this.porchPostsFor.posts;
    if (!posts.length) return;
    const view = { x0: this.camera.x, x1: this.camera.x + this.camera.viewportWidth, y0: this.camera.y, y1: this.camera.y + this.camera.viewportHeight };
    drawPorchPosts(ctx, posts, view, (c, x, top, foot, w) => drawKitColumn(c, 'trunk', x, top, foot, w));
  }

  private drawRivers(ctx: CanvasRenderingContext2D, world: (typeof WORLDS_DATA)[number], over: boolean, floodsOnly = false) {
    const rivers = floodsOnly ? this.currentStage.rivers?.filter((r) => r.flood && this.floodAt.has(r)) : this.currentStage.rivers;
    if (!rivers?.length) return;
    const cam = this.camera;
    const t = this.gameTime;
    const bottom = cam.y + cam.viewportHeight + 40;
    for (const r of rivers) {
      // (behind the banks, the water, its bed and the soil under it run on under each bank that meets the river (riverUnderBanks): a
      // bank's painted cliff tapers in below its top, and where the river stopped at the bank's edge the backdrop showed through as a
      // grey wall, a dark strip and a pale patch of the backdrop's water under every river bank, upright; BUILD-24c, 2-1, 2-2 and 2-4)
      // (a deep river's sheet over its logs (the over pass) runs on under its banks too, inside the same faces as its water, in the box's
      //  one clip: it stopped at the lip's x, and under a bank whose face slopes back in the water there showed as a lighter teal strip
      //  from the surface to the floor between the river and the wall, BUILD-27f's finding 2 at 2-7's deep river, DRESS-27c. A safe
      //  river's over pass draws only on its logs, and a flood's has no bank)
      const [ul, ur] = over && (r.safe || floodsOnly) ? [0, 0] : this.riverUnderBanks(r);
      const x0 = r.x0 - ul, x1 = r.x1 + ur;
      if (x1 < cam.x - 40 || x0 > cam.x + cam.viewportWidth + 40) continue;
      const a = Math.max(x0, cam.x - 20);
      const b = Math.min(x1, cam.x + cam.viewportWidth + 20);
      ctx.save();
      // the river's box: x0..x1, from 30 over its surface to the view's foot; over a TAIL's safe river (its over pass), each log's waterline
      // only as far as the log is drawn, behind the reeds where they go under (drawRiverTailEnd): the box ends there
      const top = r.surfaceY - 30;
      const xr = over && r.safe && r.tail ? Math.max(x0, Math.min(x1, r.x1 - r.tail + TAIL_END.hide)) : x1;
      // (a river on a leg another leg runs under: its water, bed and soil end at the ceiling as its banks' earth does, the underside on its
      // soil; they ran to the view's foot as columns of earth over the race leg's banks and planks, 2-7's re-shoot: groundStack.ts,
      // ENG-GROUND-b. None where no leg is stacked)
      const lid = riverLid(this.platforms, r.x0, r.x1, r.surfaceY);
      const lidPath = lid ? aboveLinesPath(lid, x0, x1, top) : null;
      // (under a painted bank, only as far as its face slopes back in, never behind it: riverArt.ts riverWaterOutline, ENG-24e 2c)
      let face: Array<[number, number]> | null = null;
      if ((ul || ur) && this.paintKit && protoArtReady()) {
        const bk = this.riverBanks(r);
        // (the face the bank's soil is clipped to: its own edge and top, the kit's world, protoArt.ts setKitWorld)
        const nb = ul ? bk.near : undefined, fb = ur ? bk.far : undefined;
        face = riverWaterOutline(hasKit(world.id) ? world.id : 1, nb ? nb.x + nb.width : r.x0, fb ? fb.x : r.x1, nb ? nb.y : null, fb ? fb.y : null, r.surfaceY - 40, bottom);
      }
      // (the box, the ceiling and the faces in as few clips as the same region takes: a ceiling or a face cut to the box is one clip,
      // drawThrift.ts polygonInBox; it was the box, then each in turn, 2-7's rivers 21-24 clips a frame over the limit 19, DRESS-27b. A
      // ceiling that rises over the box's top (never, riverLid) keeps the old clips)
      const clipTo = (o: ReadonlyArray<readonly [number, number]>) => {
        ctx.beginPath();
        if (o.length) ctx.moveTo(o[0][0], o[0][1]);
        for (let i = 1; i < o.length; i++) ctx.lineTo(o[i][0], o[i][1]);
        ctx.closePath();
        ctx.clip();
      };
      const lidInBox = !!lidPath && lidPath.every((p) => p[1] >= top);
      if (lidPath && lidInBox) clipTo(polygonInBox(lidPath, x0, top, xr, bottom));
      else if (face && !lidPath) clipTo(polygonInBox(face, x0, top, xr, bottom));
      else {
        ctx.beginPath();
        ctx.rect(x0, top, xr - x0, bottom - top);
        ctx.clip();
        if (lidPath) clipTo(lidPath);
      }
      if (face && lidPath) clipTo(face);
      const wave = (x: number) => r.surfaceY + Math.sin(x * 0.03 + t * 2.2 * r.dir) * 2.5 + Math.sin(x * 0.07 - t * 1.5 * r.dir) * 1.5;
      const painted = this.paintedRivers(world.id) && riverArtReady();
      if (!over) {
        if (!painted || !drawRiverWater(ctx, a, b, r.surfaceY, bottom, t, r.dir, r.speed, !!r.safe, world.id, !!lid)) drawWater(ctx, world.id, a, b, r.surfaceY, bottom, t);
        // the current: the river's own painted foam sliding along the surface the way the logs go (still water, a lily pond, has
        // none; the old pale code streaks are gone, Matt 2026-10-29: repeating effects are painted)
        if (r.speed > 0 && painted) {
          const span = 140;
          for (let k = Math.floor(a / span) - 1; k < b / span + 1; k++) {
            for (let row = 0; row < 2; row++) {
              const sx = (((k * span + row * 71 + (r.flowT ?? t) * r.speed * r.dir) % (r.x1 - r.x0 + span)) + (r.x1 - r.x0 + span)) % (r.x1 - r.x0 + span);
              const x = r.x0 + sx - span * 0.5;
              drawRiverFoam(ctx, k * 3 + row, x, wave(x) + 8 + row * 11, 62 - row * 14, 0.75 - row * 0.2, r.dir < 0);
            }
          }
        }
      } else if (r.safe) {
        // (a safe river: on each log its own waterline, low on its body, in the river's own shallow water, and the foam along it; never the
        // deep sheet below, nor a band across the open water; nothing until its strip loads: riverArt.ts drawSafeRiverOver, ENG-24e 2b)
        const logs = this.logsOf(r).filter((lg) => !lg.broken && lg.x + lg.width > a && lg.x < b);
        // (a TAIL: each log's waterline only as far as the log is drawn, behind the reeds where they go under, drawRiverTailEnd: the
        //  river's box above ends there, one clip, DRESS-27b)
        if (painted && drawSafeRiverOver(ctx, logs, r.surfaceY, t, r.dir, r.speed)) {
          for (const lg of logs) {
            if (lg.drift?.look === 'raft' || lg.drift?.look === 'barge') continue;
            const ly = safeLogLine(lg, t);
            for (let x = lg.x + 22; x < lg.x + lg.width - 8; x += 50) drawRiverFoam(ctx, Math.round(x / 50) + lg.id, x, ly + 2, 56, 0.75, (lg.id + Math.round(x / 50)) % 2 === 0);
          }
        }
      } else {
        // (the painted river's own colours when it is painted, so the logs sink into the same water; made once, drawThrift.ts, DRESS-27b)
        ctx.fillStyle = vGradient(ctx, r.surfaceY, r.surfaceY + 60, painted ? OVER_WATER_PAINTED : OVER_WATER_PLAIN);
        // (over a leg laid under it the river has a bed under its painted strip (riverArt.ts deepFillFoot): this water ends there too, or it
        //  dimmed the bed's earth to the deep colour down to the ceiling, READY-27)
        const foot = lid ? deepFillFoot(riverPaintFoot(r.surfaceY, false), bottom, true) : bottom;
        ctx.beginPath();
        ctx.moveTo(a, foot);
        ctx.lineTo(a, wave(a));
        for (let x = a; x <= b + 12; x += 12) ctx.lineTo(x, wave(x));
        ctx.lineTo(b, foot);
        ctx.closePath();
        ctx.fill();
        // foam where the logs cut the surface: the river's own painted foam along the waterline (no hard white line), over its own span
        const fa = Math.max(a, r.x0), fz = Math.min(b, r.x1);
        if (painted) for (let x = Math.floor(fa / 54) * 54; x <= fz + 54; x += 54) drawRiverFoam(ctx, Math.round(x / 54), x, wave(x) + 3, 70, 0.8, Math.round(x / 54) % 2 === 0);
      }
      ctx.restore();
      // (its underside after the clip is lifted, over the river's own span: the strip's roots hang below the line, ENG-GROUND-b)
      if (lid && !over) riverUnderside(ctx, lid, r.x0, r.x1, { x0: a, x1: b });
    }
  }

  /** the logs (or rafts) that ride river `r` (river.ts onRiver), kept while the platforms are the same list */
  private logsOf(r: RiverZone): Platform[] {
    if (this.riverLogs?.from !== this.platforms) this.riverLogs = { from: this.platforms, by: new WeakMap() };
    let l = this.riverLogs.by.get(r);
    if (!l) this.riverLogs.by.set(r, (l = this.platforms.filter((q) => q.type === 'drift' && !!q.drift && onRiver(q.drift, r))));
    return l;
  }
  private riverLogs?: { from: Platform[]; by: WeakMap<RiverZone, Platform[]> };

  /** how far a river's water, bed and soil run on under its left and right banks, behind them (drawRivers): RIVER_UNDER_BANK where a
   *  solid bank's edge meets the river's edge with its top over the water (the bank is drawn in front and hides it), else 0 */
  private riverUnderBanks(r: RiverZone): [number, number] {
    let m = this.riverUnder.get(r);
    if (!m) {
      const b = this.riverBanks(r);
      m = [b.near ? RIVER_UNDER_BANK : 0, b.far ? RIVER_UNDER_BANK : 0];
      this.riverUnder.set(r, m);
    }
    return m;
  }
  private riverUnder = new WeakMap<RiverZone, [number, number]>();
  /** the solid banks whose edge meets river `r`'s ends with their top over the water (riverUnderBanks, riverWaterOutline) */
  private riverBanks(r: RiverZone): { near?: Platform; far?: Platform } {
    let b = this.riverBankOf.get(r);
    if (!b) {
      const meets = (edge: (p: Platform) => number, at: number) => this.platforms.find((p) => p.type === 'solid' && Math.abs(edge(p) - at) <= 4 && p.y < r.surfaceY && p.y + p.height > r.surfaceY);
      b = { near: meets((p) => p.x + p.width, r.x0), far: meets((p) => p.x, r.x1) };
      this.riverBankOf.set(r, b);
    }
    return b;
  }
  private riverBankOf = new WeakMap<RiverZone, { near?: Platform; far?: Platform }>();

  /** World 2 draws its drifting logs and lily pads from Matt's painted sheet once it has loaded */
  private riverLogsPainted(worldId: number): boolean {
    return this.paintedRivers(worldId) && (!!this.currentStage.rivers?.length || this.platforms.some((p) => p.lily)) && riverArtReady();
  }
  /** World 2's painted water, logs and lily pads: World 2, the control test's river stretches (built on World 1's ground), and any stage
   *  that lays lily pads (the mixer's 1-5): with no painted pad, terrain.ts drew each as a code-drawn floating slab or earth island, three
   *  gradients a pad a frame (drawcheck) and Matt's "grey slab floating over the pond" (his stills 01, 07, 09) */
  /** where a lily pad's surface is drawn: on the water a stage declares when it floats over it (proto.water), so it sits on the surface
   *  and bobs with it, never in the air; else its own top, as World 2's river pads always were */
  private lilySurface(pl: Platform): number {
    const cx = pl.x + pl.width / 2;
    const z = this.proto?.water?.find((w) => cx >= w.x0 && cx <= w.x1 && Math.abs(w.y - (pl.y + 8)) < 40);
    return z ? z.y : pl.y + 8;
  }
  private paintedRivers(worldId: number): boolean {
    return worldId === 2 || !!this.proto?.mix || this.laysLilies();
  }
  private lilyOf: { from: Platform[]; any: boolean } | null = null;
  /** does this stage lay lily pads (kept between frames, found again when the platforms change) */
  private laysLilies(): boolean {
    if (this.lilyOf?.from !== this.platforms) this.lilyOf = { from: this.platforms, any: this.platforms.some((p) => p.lily) };
    return this.lilyOf.any;
  }
  private noLogs: { from: Platform[]; out: Platform[] } | null = null;
  /** the platforms the drawn layer paints, less the drifting logs and lily pads when the painted ones draw instead (kept between frames) */
  private withoutPaintedLogs(worldId: number, plats: Platform[]): Platform[] {
    if (!this.riverLogsPainted(worldId)) return plats;
    if (this.noLogs?.from !== plats) this.noLogs = { from: plats, out: plats.filter((p) => p.type !== 'drift' && !p.lily) };
    return this.noLogs.out;
  }

  /** Pit water (behind the ground banks) and checkpoint flags. */
  /** mark on the page what Dot's bubble must leave clear on this stage (World 5's carvings; nothing elsewhere): guideKeepOut.ts */
  private markKeepOuts() {
    const cam = this.camera;
    if (this.w5) this.w5.keepOuts({ x0: cam.x, x1: cam.x + cam.viewportWidth }, this.keepWorld);
    else this.keepWorld.length = 0;
    const out = this.keepPage;
    const z = this.zoom;
    while (out.length < this.keepWorld.length) out.push({ x0: 0, y0: 0, x1: 0, y1: 0 });
    for (let i = 0; i < this.keepWorld.length; i++) {
      const b = this.keepWorld[i];
      const o = out[i];
      o.x0 = this.viewCssX + (b.x0 - cam.x) * z;
      o.y0 = this.viewCssY + (b.y0 - cam.y) * z;
      o.x1 = this.viewCssX + (b.x1 - cam.x) * z;
      o.y1 = this.viewCssY + (b.y1 - cam.y) * z;
    }
    setGuideKeepOuts(out, this.keepWorld.length);
  }

  /** (ENG-LIGHT) how far over the spawn's ground this stage's highest floor is */
  private climbOf: { of: unknown; rise: number } | null = null;
  /** (ENG-LIGHT) the stage's climb for the backdrop: his ground stays where it is in the world (highBackdrop.ts); null on a stage with no crown row */
  /** (ENG-LIGHT) this stage's drops, where its painted bank ends (scenery.ts setBankCuts); none on a level that does not ask for it */
  private bankOf: { of: unknown; n: number; spans: Array<[number, number]> } | null = null;
  private bankCuts(): Array<[number, number]> | null {
    const s = this.currentStage;
    if (!s.boughMist) return null;
    if (this.bankOf?.of !== this.platforms || this.bankOf.n !== this.platforms.length) this.bankOf = { of: this.platforms, n: this.platforms.length, spans: dropSpans(this.platforms, dropFloor(s)) };
    return this.bankOf.spans;
  }
  /** (ENG-LIGHT) the floor he stands on, or stood on last (w5GapMist.ts BOUGHS); undefined on a level that does not ask for it */
  private stoodAt = -Infinity;
  private mistFloor(): number | undefined {
    if (!this.currentStage.boughMist) return undefined;
    if (this.player.grounded) this.stoodAt = heroFeet(this.player);
    return this.stoodAt;
  }
  /** (ENG-LIGHT) from which row down nothing of the backdrop can show between x0 and x1: the ground's soil, over World 5's drops the mist where it hides all, and over
   *  World 6's the pieces' solid water (`water`, down to the view's foot `y1`) */
  private coverTop(x0: number, x1: number, water: readonly WaterCover[], y1: number): number {
    const mist = gapLight(this.currentStage, null) ? mistHides(this.platforms, x0, x1, heroMid(this.player), this.w5?.webSpans, this.mistFloor()) : null;
    let at = x0, most = -Infinity;
    for (const [a, b, y] of mist ?? []) {
      if (a > at) most = Math.max(most, groundCoverTop(this.platforms, at, a, water, y1));
      most = Math.max(most, y);
      at = Math.max(at, b);
    }
    return at < x1 ? Math.max(most, groundCoverTop(this.platforms, at, x1, water, y1)) : most;
  }
  private tellClimb(): void {
    const s = this.currentStage;
    if (!s.crown) return setClimb(null);
    if (this.climbOf?.of !== s) this.climbOf = { of: s, rise: s.spawnY - Math.min(s.spawnY, ...this.platforms.filter((q) => q.type === 'solid').map((q) => q.y)) };
    setClimb({ floor: s.spawnY, rise: this.climbOf.rise, ...s.crown });
  }

  /** (ENG-LIGHT) every drop on this stage goes down into mist and dark (a World 5 level with a light row: w5GapMist.ts), with no water to see */
  private get misted(): boolean {
    return !!this.w5?.lightView;
  }

  /** the flags: drawn with the water, or, where a piece paints a wall, a hall or a tree over the picture later, after that (pieces/index.ts seenAfter; ENG-W6LEAF) */
  private drawFlags(ctx: CanvasRenderingContext2D, world: (typeof WORLDS_DATA)[number]) {
    const t = this.gameTime, x0 = this.camera.x - 20, x1 = this.camera.x + this.camera.viewportWidth + 20;
    for (const cp of this.currentStage.checkpoints ?? []) {
      if (cp.x < x0 - 80 || cp.x > x1 + 80) continue;
      if (cp.post || cp.own) continue; // [ENG-W5F] (a golden orchid post draws itself: pieces/darePiece.ts)
      // (a lantern is its own checkpoint's picture: no pennant over it, hushArt.ts)
      if (this.currentStage.hush?.lanterns.some((l) => l.x === cp.x && l.y === cp.y)) continue;
      // World 5: the painted lace pennant
      if (this.w5?.drawFlag(ctx, cp, t, world.id)) continue;
      // the painted leaf-pennant post (stageArt.ts): unlit, then lit and fluttering once reached; the unlit one keeps its gold rim
      // ("yours to use", readable.ts) but no dark pool under it (it read as a black hole on a bright sky: the lead 11-14, on 1-4)
      if (!cp.reached) {
        ctx.save();
        ctx.translate(cp.x + 20, cp.y - 52);
        drawFlagAura(ctx, world.id, t, cp.x * 0.01, skyHour()?.flag ?? 1);
        ctx.restore();
      }
      drawCheckpointArt(ctx, cp.x, cp.y, cp.reached, t);
    }
  }
  private drawWaterAndFlags(ctx: CanvasRenderingContext2D, world: (typeof WORLDS_DATA)[number], flags = true) {
    const waterY = this.currentStage.waterY;
    const t = this.gameTime;
    const x0 = this.camera.x - 20;
    const x1 = this.camera.x + this.camera.viewportWidth + 20;
    // (ENG-LIGHT: a misted drop has no floor and no water's line: its surface was a straight bright band across the dark. The rule of a fall is the same)
    if (waterY !== undefined && !this.misted) {
      const bottom = this.camera.y + this.camera.viewportHeight + 40;
      drawWater(ctx, world.id, x0, x1, waterY, bottom, t);
    }
    // the water a stage declares (proto.water: 1-1's creek), a body from its painted top down out of sight, behind the banks, in the art
    // its kind asks for: the world's murky pit water (deadly, teaching), or the clear swim water (calm)
    const zs = this.zonePools();
    for (let i = 0; i < zs.length; i++) {
      const w = zs[i];
      if (w.x1 < x0 || w.x0 > x1) continue;
      if (waterArt(this.proto!.water![i].kind) === 'calm') {
        if (!drawCalmWaterBack(ctx, w, t)) drawCalmWaterPlain(ctx, w, false);
      } else this.drawDeadly(ctx, world.id, Math.max(x0, w.x0), Math.min(x1, w.x1), w.surfaceY, Math.min(w.bottomY, this.camera.y + this.camera.viewportHeight + 40), t);
    }
    if (flags) this.drawFlags(ctx, world);
    // the new generator's water warnings (gen2 proto.gen2.waterWarnings): the painted warning sign at the water's edge (World 5's garden
    // sign, the jungle one in the other worlds: waterSign.ts), a plain post with a wave on it while its sheet loads
    // (and the sign at a hand-built stage's first water: waterTeach.ts, LV-8)
    [...(this.proto?.gen2?.waterWarnings ?? []), ...(this.currentStage.waterSigns ?? [])].forEach((w, i) => {
      if (w.x < x0 - 80 || w.x > x1 + 80) return;
      // (it rattles for a moment as he comes up to it: once each time he comes within reach)
      const near = Math.abs(heroMid(this.player) - w.x) < 150 && Math.abs(heroFeet(this.player) - w.y) < 200;
      if (near && !this.signNear.has(i)) this.signNear.set(i, this.gameTime);
      else if (!near) this.signNear.delete(i);
      const since = this.signNear.has(i) ? this.gameTime - this.signNear.get(i)! : undefined;
      if (drawWaterSign(ctx, this.currentStage.config.worldIndex, w.x, w.y + 3, signRattle(since))) return;
      const cy = w.y - 50;
      ctx.save();
      ctx.fillStyle = '#7c5a32';
      ctx.fillRect(w.x - 3, w.y - 40, 6, 40);
      ctx.fillRect(w.x - 18, cy - 12, 36, 24);
      ctx.strokeStyle = '#1d4ed8';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      for (const dy of [-5, 4]) {
        ctx.beginPath();
        ctx.moveTo(w.x - 12, cy + dy);
        ctx.quadraticCurveTo(w.x - 6, cy + dy - 5, w.x, cy + dy);
        ctx.quadraticCurveTo(w.x + 6, cy + dy + 5, w.x + 12, cy + dy);
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  /** deadly or teaching drawn water: World 1's painted creek (its murky body: w1Creek.ts), any other world's pit water (stageArt.ts) */
  private drawDeadly(ctx: CanvasRenderingContext2D, world: number, x0: number, x1: number, y: number, bottom: number, t: number) {
    if (world === 1 && drawW1Creek(ctx, x0, x1, y, bottom, t)) return;
    drawWater(ctx, world, x0, x1, y, bottom, t);
  }
  /** is x over a drawn water zone of the calm kind */
  private calmAt(x: number): boolean {
    return !!this.proto?.water?.some((z) => x >= z.x0 && x <= z.x1 && waterArt(z.kind) === 'calm');
  }
  private zonePoolsOf: { from: unknown; pools: CalmPool[] } | null = null;
  /** the stage's drawn water zones as bodies of water: from each surface down to well under the stage's lowest ground */
  private zonePools(): CalmPool[] {
    const zs = this.proto?.water;
    if (!zs?.length) return [];
    if (this.zonePoolsOf?.from !== zs) {
      const bottom = Math.max(this.currentStage.config.levelHeight ?? 0, ...this.platforms.map((q) => q.y + q.height)) + 400;
      this.zonePoolsOf = { from: zs, pools: zs.map((z) => ({ x0: z.x0, x1: z.x1, surfaceY: z.y, bottomY: bottom })) };
    }
    return this.zonePoolsOf.pools;
  }
  /**
   * Under a drawn water zone's top (he fell in): the water drawn again over him, in a box round him that stays inside the open water
   * between the banks (their faces lean a little: ZONE_INSET), so below the waterline he is under it; his ring and bubbles. He sinks on
   * to the stage's own fall.
   */
  private drawZoneOver(ctx: CanvasRenderingContext2D) {
    const p = this.player;
    const cx = heroMid(p);
    const zs = this.zonePools();
    const i = zs.findIndex((z) => cx > z.x0 && cx < z.x1 && p.y > z.surfaceY + 4);
    if (i < 0) return;
    const w = zs[i];
    let a = Math.max(w.x0, heroLeft(p) - 40), b = Math.min(w.x1, heroRight(p) + 40);
    for (const q of this.platforms) {
      if (!paintedBank(q) || q.y > w.surfaceY + 10 || q.y + q.height < w.surfaceY) continue;
      if (q.x + q.width <= cx) a = Math.max(a, q.x + q.width + ZONE_INSET);
      else if (q.x >= cx) b = Math.min(b, q.x - ZONE_INSET);
    }
    if (b <= a) return;
    const under = Math.max(0, Math.min(1, (p.y - p.height - w.surfaceY) / 30 + 0.5));
    if (waterArt(this.proto!.water![i].kind) === 'calm') {
      drawCalmWaterOver(ctx, w, this.gameTime, { x0: a, x1: b }, { x: cx, headY: p.y - p.height, under, stroke: 0.6 });
      return;
    }
    // (the murky pit water over him below its top: murky water hides him, as it should)
    ctx.save();
    ctx.beginPath();
    ctx.rect(a, w.surfaceY + 6, b - a, w.bottomY - w.surfaceY);
    ctx.clip();
    this.drawDeadly(ctx, this.currentStage.config.worldIndex, a, b, w.surfaceY, Math.min(w.bottomY, this.camera.y + this.camera.viewportHeight + 40), this.gameTime);
    ctx.restore();
  }
  /** the water zone he last went into (proto.water): one splash an entry */
  private splashedIn: { x0: number; x1: number; y: number } | null = null;
  /** a splash, painted: the splash crown where he went in, and puffs of spray thrown up out of it */
  /** every word still rising and every burst on the screen ends now (a put-back's cut under the shut iris, respawnAtCheckpoint) */
  private clearScreenFx() {
    this.floatingTexts.length = 0; this.flagWord = null;
    for (const pt of this.particles) this.particlePool.push(pt);
    this.particles.length = 0;
    this.particleWrap = 0;
  }

  private spawnWaterSplash(x: number, y: number, mud = false) {
    // (mud: World 1's murky creek, its muddy splash and brown spray; the clear splash is for clear water)
    this.emit({ x, y: y + 6, vx: 0, vy: 0, color: mud ? 'mud' : '', size: 96, life: 0.55, maxLife: 0.55, type: 'splash' });
    for (let i = 0; i < 9; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
      const sp = 150 + Math.random() * 220;
      this.emit({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        color: mud ? 'mud' : '', size: 3 + Math.random() * 3, life: 0.7, maxLife: 0.7, type: 'water',
      });
    }
  }

  /**
   * Camera Controller with lookahead and trauma screen shake
   */
  /** where the Queen's tea sends her home to: her fight start (upright, as close to Pokey as any entering boss is put, updateCamera) */
  private teaHome(): number {
    const home = this.entrance?.tea?.home ?? this.boss?.x ?? 0;
    return this.viewCssH > this.viewCssW ? Math.min(home, this.player.x + 540) : home;
  }

  /** how far the view is turned over to the Queen's tea table (0..1): upright only, through the pour, easing off as she walks home */
  private teaAimK(): number {
    const en = this.entrance;
    if (!en?.tea || !this.boss || this.viewCssH <= this.viewCssW) return 0;
    const u = en.t / en.total;
    const k = Math.min(1, u / 0.3) * (1 - Math.max(0, Math.min(1, (u - 0.7) / 0.2)));
    return k * k * (3 - 2 * k);
  }

  /** the swing camera's widening now and where it is easing to (cameraFollow.ts SWING_CAM; the zoom is divided by it, applyZoom) */
  private swingWide = 1;
  private swingWideWant = 1;
  /** a piece's frame this step (PieceHost.frame: a giant and him; cleared before the pieces step, so it holds only while a piece asks),
   *  and how much wider than usual the view is open for it now (1 = the usual view; eased: bossCamera.ts frameWide) */
  private camFrame: Box | null = null;
  /** ENG-SWIM: how much the open water holds the view now (0..1), and its top */
  private openCamK = 0;
  private openCamY = 0;
  private openCamBed = 0;
  private openCamAt: number = DEEP.along;
  /** his feet's last grounded y: the floor a shelter is judged over (shelterFrame) */
  private shelterFeetY: number | null = null;
  /** each calmed want's calm part its moments were last published for (stepWants: wantMoments, only when its part changes) */
  private readonly wantPartSeen = new WeakMap<object, string>();
  /** the want kit's boxes Dot's card keeps clear of (guideView: GuideView.wants), refilled in place */
  private readonly guideWants: Box[] = [];
  /** whom he must see through the HUD (StagePiece.mustSee), refilled in place */
  private readonly mustSee: Box[] = [];
  /** a guardian's face and words, that Dot keeps off (StagePiece.guideFaces), refilled in place */
  private readonly faces: Box[] = [];
  /** the guide's keep-outs when a shelter joins the wants' (guideView), refilled in place */
  private readonly guideKeep: Box[] = [];
  /** (GuideView.dangers, filled in place) */
  private readonly guideDangers: Box[] = [];
  private frameWide = 1;
  /** a mist band's run ahead and him, to frame (w4Play.ts look `ahead`; set by updateCamera's look, read by frameWideStep the next frame) */
  private lookFrame: Box | null = null;
  /** a mist's look: where it last aimed the view, and how much it holds it now (eased out as it ends: MIST_LOOK.out) */
  private mistAim: { x: number; y: number } | null = null;
  private mistU = 0;
  /** the framed view, eased: wider while a piece asks for a box the usual view cannot hold, back to the usual view when none does */
  private frameWideStep(dt: number) {
    const fb = this.camFrame ?? this.lookFrame, was = this.frameWide;
    farView.on = was > FAR_FROM && !!this.camFrame?.far; // (ENG-W5H: from so far off the small things are drawn small, farView.ts)
    if (!fb && was === 1) return;
    const upright = this.viewCssH > this.viewCssW;
    // (the USUAL view's size and band: what it shows at wide 1; the view now is `was` times that)
    const want = fb ? frameWideOf((this.camera.viewportWidth - Math.abs(this.camFree.side)) / was, this.camera.viewportHeight / was, (fb.band ?? (upright ? HUD_BAND.port : HUD_BAND.land)) / this.zoom / was, Math.min(FRAME_FOOT, this.camFree.foot), fb, fb.near && !upright ? nearLimits(this.zoom * was, this.viewCssH) : undefined) : 1; // (ENG-W6HERD: near)
    this.frameWide = frameWideEase(was, want, dt, fb?.rate);
    if (this.frameWide === was) return;
    // (the view opens about him: where he is on the screen holds as it widens, as the swing's does)
    const p = this.player, sx = p.x - this.camera.x, sy = p.y - this.camera.y;
    this.applyZoom();
    const r = this.frameWide / was;
    this.camera.x = p.x - sx * r;
    this.camera.y = p.y - sy * r;
  }
  /**
   * The swing camera (R-165.225): upright, on a swing the view eases out to show him and the whole perch it throws him onto
   * (swingWideTarget, from the landing the view showed last frame), held through the flight off it until he is down or holds on to
   * something, then back in. It widens about him: his place on the screen holds while it eases.
   */
  private swingWideStep(dt: number) {
    const p = this.player;
    const upright = this.viewCssH > this.viewCssW;
    const sv = p.isVineSwinging ? this.nearSwingVine : null;
    if (sv) this.swingWideWant = swingWideTarget(upright, true, sv.x, this.camLand, this.camera.viewportWidth / this.swingWide);
    else if (!upright || p.grounded || p.climbing || p.hanging || p.swim) this.swingWideWant = 1;
    const was = this.swingWide;
    this.swingWide = swingWideEase(was, this.swingWideWant, dt);
    if (this.swingWide === was) return;
    const sx = p.x - this.camera.x;
    const sy = p.y - this.camera.y;
    this.applyZoom();
    const r = this.swingWide / was;
    this.camera.x = p.x - sx * r;
    this.camera.y = p.y - sy * r;
  }
  /** a cut (a respawn, a stage's start): the usual view at once */
  private swingWideCut() {
    this.swingWideWant = 1;
    if (this.swingWide === 1) return;
    this.swingWide = 1;
    this.applyZoom();
  }

  /** the stage's chase span (cameraFollow.ts chaseSpan), worked out once for its chase and hazards (again if either is laid anew on the
   *  same stage: a harness swapping a stage's chase kept the stale span, B5's contrast run) */
  private chaseSpanFor: [GeneratedStage | null, unknown, unknown] = [null, undefined, undefined];
  private chaseSpanV: ReturnType<typeof chaseSpan> = null;
  private chaseSpanOf(st: GeneratedStage): ReturnType<typeof chaseSpan> {
    const k = this.chaseSpanFor;
    if (k[0] !== st || k[1] !== st.chase || k[2] !== st.rolling) {
      this.chaseSpanFor = [st, st.chase, st.rolling];
      this.chaseSpanV = chaseSpan(st);
    }
    return this.chaseSpanV;
  }

  /** THE DRAWN BUTTONS AND A FIGHT, upright: how low the view may hang so that the arena's floor stands clear over them (the highest, Kick, covered whoever stood there: 1-10 to 6-10, READ-1 on 7-10).
   *  The share of the screen the floor stands at; null: no such buttons, sideways, or no fight here */
  private get overPad(): number | null {
    const a = this.currentStage.arena, x = this.player.x;
    return a && this.viewCssH > this.viewCssW && controlStyle() === 'pad' && x > a.left - 80 && x < a.right + 80 ? padClear(this.viewCssH) : null;
  }

  /** a piece asks this step that the drawn buttons lie over nothing that matters (PieceHost.clear); how far the view has gone over to that (0..1) */
  private camClear = false;
  private camClearK = 0;
  /** the part of the view that is free of them now: down to `foot` of its height, and `side` world px less at one side of it (+ the right, - the left) */
  private camFree = { foot: AHEAD.heroPad.b as number, side: 0 };
  private camFreeStep(dt: number) {
    const on = this.camClear && !this.currentStage.arena && controlStyle() === 'pad', f = this.camFree;
    this.camClearK = Math.max(0, Math.min(1, this.camClearK + (on ? dt : -dt) / CLEAR_S));
    const k = this.camClearK * this.camClearK * (3 - 2 * this.camClearK), upright = this.viewCssH > this.viewCssW;
    f.foot = AHEAD.heroPad.b + (upright ? (padClear(this.viewCssH) - AHEAD.heroPad.b) * k : 0);
    f.side = upright || k === 0 ? 0 : ((padSide() === 'left' ? 1 : -1) * k * padAside(this.viewCssH)) / this.zoom;
  }

  /** the view hangs past the level's foot for `overPad` or `camFree`, or is on its way back */
  private camUnderFoot = false;

  private updateCamera(dt: number) {
    const p = this.player;
    const one = this.pieces.find((q) => q.oneScreen)?.oneScreen; // (ENG-W6LIGHTS: a stage that is one picture: the whole of it, and it never moves)
    if (one) { const v = oneScreenView(one, this.viewCssW, this.viewCssH); if (this.zoom !== v.zoom) this.applyZoom(); this.camera.x = this.camera.targetX = v.x; this.camera.y = this.camera.targetY = v.y; return; }
    // the swing camera first (it sets the view's size for this frame), then a piece's framed view
    this.camFreeStep(dt);
    this.swingWideStep(dt);
    this.frameWideStep(dt);
    const { viewportWidth: vw, viewportHeight: vh } = this.camera;

    // the framing for this screen's shape: less look-ahead on a narrow upright phone, his feet lower on a squat sideways one (cameraFollow.ts)
    const fr = framing(this.viewCssW, this.viewCssH, vw);
    // the way the view looks: the way he faces, but on a swinging vine the way he faced as he caught it, held for the whole swing (each
    // swing back turns him round, and the view swung back and forth with it, QA 2026-10-28 `camjump`, 1-6's swing frames)
    if (p.isVineSwinging && !this.camSwung) this.camSwingFacing = p.facing < 0 ? -1 : 1;
    this.camSwung = !!p.isVineSwinging;
    const facing = p.isVineSwinging ? this.camSwingFacing : p.facing;
    this.camFacing = facing;
    // Look-ahead tracking: eased across when he turns, and a height that ignores hops and swings (cameraFollow.ts: the screen jiggled)
    this.camLookX = camLook(this.camLookX, facing, dt, fr.look);
    // (and at a run, on a narrow view, it leads further: cameraFollow.ts runLead; it follows the look-ahead's side, so a turn eases it over)
    this.camRunK = camRun(this.camRunK, p.vx, facing, dt);
    this.camRunSlow = camRun(this.camRunSlow, p.vx, facing, dt, RUN.settle);
    const runX = runOffset(vw, this.camRunK, this.camRunSlow, dt, fr) * Math.max(-1, Math.min(1, this.camLookX / (fr.look || 1)));
    const sv = p.isVineSwinging ? this.nearSwingVine : null;
    const camSub = { y: p.y, grounded: p.grounded, climbing: p.climbing, hanging: !!p.hanging, swingBottom: sv ? sv.topY + (p.swingLength ?? 100) : undefined };
    const prevAnchor = this.camAnchorY;
    this.camAnchorY = camAnchor(prevAnchor, camSub, vh);
    // (the aim follows an eased subject: where the anchor re-picks or his body snaps, the view starts from rest; a cut stays a cut)
    const feetAt = travelFeet(fr.feetAt, towerLead(this.currentStage, this.mode));
    const roomUp = vh * feetAt - HERO_HEAD - (this.viewCssH > this.viewCssW ? HUD_BAND.port : HUD_BAND.land) / this.zoom;
    const eased = repick(this.camRepick, p.x, this.camAnchorY, prevAnchor, camSub, vw, vh, dt, this.camera.x, this.camera.y, roomUp);
    // in the chase the view looks well ahead, so what is coming is seen in time (and the break behind is just in view)
    // (a laid chase, or a stage's rolling nuts: over its span the view leads so a hazard's drop and roll are seen a second and more
    // before they reach him at a full run, cameraFollow.ts chaseSpan; the span is the stage's own data, so it holds over every fork)
    const span = this.chaseSpanOf(this.currentStage);
    // (ENG-W4MID: x + width / 2 is 22 px AHEAD of his middle (heroPoint.ts), and 1-8's chase framing rests on it: read as his middle, his
    // middle sits CHASE_VIEW.backMin (44 px upright) in from the edge as that constant says, and a dropping nut is seen 0.93 s ahead on an
    // upright phone, under the 1 s chaseCamera.test.ts holds. Kept as it was until the lead rules: backMin, or the 1 s on upright Normal)
    const mid = p.x + p.width / 2;
    // (and over a stage's tip the view leans back: the whole branch end falls behind him as he swings off it, cameraFollow.ts TIP_VIEW)
    // (from the moment he is off the ground at it, on its liana or in the air, its swing back over the tip included, until he is
    // TIP_VIEW.after past it; on the run in, the chase lead shows the liana he jumps for)
    const atTip = span?.tip !== undefined && mid <= span.tip + TIP_VIEW.after && (mid > span.tip || (!p.grounded && mid > span.tip - TIP_VIEW.after));
    this.camera.targetX = atTip ? mid - vw * TIP_VIEW.back
      : span && mid >= span.x0 && mid <= span.x1 ? mid - chaseBack(vw, span.ahead) : eased.x - vw * FRAME.across + this.camLookX + runX;
    this.camera.targetY = eased.y - vh * feetAt;
    // 4-6's mist (w4Play.ts): standing still on a mist spot, the view drifts over to the way up the settling mist is showing him
    // (a mist band's look over one stretch is OVER once its hold and ease back are (MIST_LOOK): from then on it is no look at all, so the
    //  view is the one the same stand gives with no mist, the at-rest look and the landing included (the lead's ruling 12-17, ENG-MISTREST:
    //  it stayed a look while he stood on the settled spot, and the landing look, which runs only with no look, never came back))
    // (`vw`: the view's width, so a monkey at its moment is framed whole, ENG-48A)
    const seen = this.w4?.look(p.x, p.y, vw) ?? null;
    const over = !!seen?.mist && !!seen.ahead && (seen.since ?? -1) >= MIST_LOOK.hold + MIST_LOOK.back;
    const look = over ? null : seen;
    if (!look) this.lookFrame = null;
    let aim: { x: number; y: number; u: number } | null = null;
    if (look) {
      // (a knot, on a wide view: kept 110 px in from the left edge, clear of Dot's banner across the middle of the screen)
      let lx = look.leftX !== undefined && vw > vh * 1.3 ? look.leftX - 110 : look.x - vw / 2;
      let u = look.u;
      // (a mist band over one stretch, 4-3: the run ahead, its next ledges, is FRAMED, and he is never off the screen (the lead, 12-15: he
      //  still has control while it is framed). With him where it fits, the view moved just enough to hold both; where it does not, the
      //  view opens as wide as a readable Pokey allows (frameWide, lookFrame), him at its near edge and as much of the run ahead as fits;
      //  MIST_LOOK.hold s after the mist is fully shown it eases back to the usual view: w4Play.ts MIST_LOOK, ENG-MIST)
      if (look.ahead) {
        const a = look.ahead, pad = GIANT_FRAME.padX;
        const x0 = Math.min(a.x0, p.x - HERO_KEEP), x1 = Math.max(a.x1, p.x + HERO_KEEP);
        const withHim = x1 - x0 + 2 * pad <= vw;
        if (withHim) lx = keepInView(lx, vw, x0, x1, pad);
        else lx = a.x0 + a.x1 >= 2 * p.x ? p.x - HERO_KEEP - pad : p.x + HERO_KEEP + pad - vw;
        this.lookFrame = u > 0.5 ? { x0, x1, y0: a.y0, y1: Math.max(a.y1, p.y) } : null;
        // (held MIST_LOOK.hold s after the mist is fully shown, then eased back over MIST_LOOK.back s, whether the run ahead fit beside him
        //  (the view leaned just enough) or not (the view opened): either way it then ends, `over` above)
        const since = look.since ?? -1;
        const k = since < 0 ? 0 : Math.max(0, Math.min(1, (since - MIST_LOOK.hold) / MIST_LOOK.back));
        u *= 1 - k * k * (3 - 2 * k);
        if (k >= 1) this.lookFrame = null;
      } else this.lookFrame = null;
      aim = { x: lx, y: look.y - vh / 2, u };
      if (look.mist) this.mistAim = { x: lx, y: look.y - vh / 2 };
    }
    // (a mist's look lets go gently: it ended at once as he stepped off his spot, and the view lurched 70-84 px in a frame. Its blend falls
    //  over MIST_LOOK.out s, toward where it last looked; a knot's and a tree fall's are as they were)
    if (look?.mist || (!look && this.mistAim)) {
      const want = look?.mist ? aim!.u : 0;
      this.mistU = want >= this.mistU ? want : Math.max(want, this.mistU - dt / MIST_LOOK.out);
      if (this.mistAim && this.mistU > 0) aim = { ...this.mistAim, u: this.mistU };
      if (this.mistU <= 0) this.mistAim = null;
    }
    if (aim) {
      this.camera.targetX += (aim.x - this.camera.targetX) * aim.u;
      this.camera.targetY += (aim.y - this.camera.targetY) * aim.u;
      // (never so far that he leaves the view: his feet stay above the bottom tenth)
      this.camera.targetY = Math.max(this.camera.targetY, p.y - vh * 0.9);
    }
    // a puzzle room (puzzleCamera.ts): the view leans from him toward the part of the puzzle that matters now, or goes to a far gate
    // that has just opened; outside every room this is nothing
    const kf = !look && this.kit ? this.kit.camFocus(p, vw * this.roomZoom, vh * this.roomZoom, this.roomFloorNow(), this.kitEars()) : null;
    if (kf) {
      // (moved from the lean point just enough to keep the key box in: the stone, its basket and the cage it lifts, all at once)
      const lean = roomLean(p.x, p.y - 45, kf.x, kf.y);
      this.roomAim = { ...(kf.pan ? { x: kf.x, y: kf.y } : kf.box ? roomCentre(lean, kf.box, vw, vh) : lean), pan: kf.pan };
    }
    // (the room's framing blends in over ROOM_CAM.blend s coming in, and out again leaving, from the last place it aimed: the aim no
    // longer swaps at the room's edge, which swung the view 130 px at once)
    this.roomK = Math.max(0, Math.min(1, this.roomK + (kf ? dt : -dt) / ROOM_CAM.blend));
    const ra = this.roomAim;
    if (ra && this.roomK > 0) {
      const v = ra.pan ? { x: ra.x - vw / 2, y: ra.y - vh / 2 } : roomView(ra.x, ra.y, vw, vh, p.x, p.y);
      const k = this.roomK * this.roomK * (3 - 2 * this.roomK);
      this.camera.targetX += (v.x - this.camera.targetX) * k;
      this.camera.targetY += (v.y - this.camera.targetY) * k;
    }
    if (this.roomK === 0) this.roomAim = null;
    // in calm water, zoomed in on him (SWIM_CAM): the view centres on him at the water's top, as far as it is zoomed in
    if (this.swimZoom > 1.001) {
      const k = Math.min(1, (this.swimZoom - 1) / (SWIM_CAM.swim - 1));
      const sy = p.swim?.surfaceY ?? p.y;
      this.camera.targetX += (p.x - vw / 2 - this.camera.targetX) * k;
      this.camera.targetY += (sy - vh * 0.58 - this.camera.targetY) * k;
    }
    // (ENG-SWIM: in open water, and leaping out of it: the water's top held a little over the middle, half following him down, so his
    //  dive, the bed and his leap are all in the view)
    if (p.swim?.open) this.openCamY = p.swim.surfaceY;
    this.openCamK = Math.max(0, Math.min(1, this.openCamK + (p.swim?.open || (p.leapt !== undefined && this.openCamK > 0) ? dt * 2.5 : -dt * 2.5)));
    if (this.openCamK > 0) {
      const half = this.openCamY + Math.max(-60, Math.min(260, p.y - SWIM.float - this.openCamY)) * 0.5 - vh * 0.46;
      // (ENG-W6MUD, deepDive.ts: in deep water he never leaves it at its foot, and it leads him a little the way he dives)
      if (p.swim?.open) { this.openCamBed = this.openW?.rows.find((r) => p.x >= r.x0 && p.x <= r.x1 && p.y >= r.y - 60 && p.y <= r.bed + 60)?.bed ?? this.openCamBed; this.openCamAt = deepLead(this.openCamAt, p.vy, dt); }
      const y = deepView(half, p.y, p.vy, vh, this.openCamY, this.openCamBed, this.openCamAt, 1 / RUN.follow);
      this.camera.targetY += (y - this.camera.targetY) * this.openCamK * this.openCamK * (3 - 2 * this.openCamK);
    }
    // near the end of a ledge with a gap ahead, the view shows the far side too (cameraFollow.ts landingAhead)
    let landShown: Box | null = null;
    let landX = 0;
    let landY = 0;
    // (put back at a flag, or a stage begun: nothing of the last ride is left)
    if (!Number.isFinite(prevAnchor)) { this.camRide = newRideCam(); this.rideOn = null; this.rideSide = null; }
    const rideSide = this.rideNow(dt);
    if (!look && !kf && !this.currentStage.arena && !atTip) {
      let land = this.landingToShow(dt);
      const side = span && mid >= span.x0 && mid <= span.x1 ? null : rideSide;
      if (side !== null && this.rideOn && p.grounded) {
        this.camLand = land = rideLanding(land, this.rideOn, side, p.facing);
        this.camLandRest = false;
      }
      rideStep(this.camRide, side, dt);
      this.camera.targetX = rideView(this.camRide, this.camera.targetX, p.x, this.rideV, vw, dt);
      landShown = land;
      if (land) {
        // (on a swing, upright, ALL of his drawn swing pose beside the landing: it trails 91 px behind his swing point, SWING_CAM.body)
        const v = showBoth(this.camera.targetX, this.camera.targetY, p.x, p.y, land, vw, vh, sv && this.swingWide > 1 ? swingHeroBox(p.x, p.y, facing) : undefined);
        landX = v.x - this.camera.targetX;
        landY = v.y - this.camera.targetY;
      }
    } else {
      rideStep(this.camRide, null, dt);
      this.camera.targetX = rideView(this.camRide, this.camera.targetX, p.x, this.rideV, vw, dt);
      // (no landing look here: no at-rest frame either, and the dwell starts again when it is back)
      this.camLandRest = false;
      this.camStill = 0;
    }
    // (the shift that shows the landing eases in and out, never all at once: a turn on a stone between two gaps, or a turn on a swing,
    // swapped the landing from one side to the other and the view jumped 130-200 px in a frame, QA 2026-10-28 `camjump`; a landing
    // still outside the view, as when he turns round at the end of a ledge and jumps at once for the vine he now faces, comes in faster,
    // so it is on screen as he leaves the ledge for it, QA 2026-10-26)
    const behind = !!landShown && (landShown.x0 < this.camera.x || landShown.x1 > this.camera.x + vw);
    const lk = Math.min(1, dt * (behind ? LAND_EASE.fast : LAND_EASE.rate));
    this.camLandX += (landX - this.camLandX) * lk;
    this.camLandY += (landY - this.camLandY) * lk;
    this.camera.targetX += this.camLandX;
    this.camera.targetY += this.camLandY;
    // (a pouring butler on the screen or about to be, or a lip chair on the ledge over him: up just enough that it stands clear of the progress plank, for his
    //  count must be read and its creeping seen; eased in and out, and never so far that Pokey's feet leave the bottom tenth. One easing, the higher top of the
    //  two: ENG-W5G's and ENG-W5C's)
    const view5 = { x0: this.camera.x - 40, x1: this.camera.x + vw + 160 };
    const topR = this.w5?.rude?.camTop(view5) ?? null, topC = this.w5?.chairs?.camTop(view5, p) ?? null;
    const top = topR === null ? topC : topC === null ? topR : Math.min(topR, topC);
    const lift5 = top === null ? 0 : Math.max(Math.min(0, top - (this.viewCssH > this.viewCssW ? HUD_BAND.port : HUD_BAND.land) / this.zoom - this.camera.targetY), Math.min(0, p.y - vh * 0.9 - this.camera.targetY));
    this.camRudeY += (lift5 - this.camRudeY) * Math.min(1, dt * 3.5);
    if (Math.abs(this.camRudeY) < 0.05 && lift5 === 0) this.camRudeY = 0;
    this.camera.targetY += this.camRudeY;
    // (on a widened swing the view leads him by what its easing trails a moving aim (RUN.follow, below): upright the eased view trailed
    // his forward sweep by ~60 px, and the far end of the perch SWING_SEEN promises fell out of it. It grows with the ease: no snap)
    if (sv && this.swingWide > 1) this.camera.targetX += (p.vx / RUN.follow) * Math.min(1, (this.swingWide - 1) / (SWING_CAM.out - 1));
    const bs = this.boss;
    if (bs && !bs.defeated && this.currentStage.arena) {
      // frame both fighters, but never let Pokey slip off the edge
      const arenaWide = this.bossDef?.frameArena && vw >= this.currentStage.arena.right - this.currentStage.arena.left;
      // (while the weak point glows, frame it rather than his middle: Venom's dazed head lies far from his coils, off a phone held upright)
      const def = this.bossDef;
      const wr = def?.openCue && weakOpen(bs, def) ? weakRect(bs, def, this.currentStage.arena.floor) : null;
      const fx = wr ? wr.x + wr.w / 2 : bs.x;
      let tx = arenaWide ? (this.currentStage.arena.left + this.currentStage.arena.right) / 2 - vw / 2 : bossViewX(p.x, fx, vw);
      // (upright, a boss that lists its refuges keeps them in the view: the tree, stump and vine you dodge Venom from)
      const fr = def?.frameRefuges;
      if (fr && !arenaWide && this.viewCssH > this.viewCssW) tx = keepInView(tx, vw, this.currentStage.arena.left + fr[0], this.currentStage.arena.left + fr[1]);
      tx = Math.max(p.x + 70 - vw, Math.min(p.x - 70, tx));
      this.camera.targetX = tx;
      this.camera.targetY = Math.min(this.camera.targetY, this.currentStage.arena.floor - vh * (this.bossDef?.floorAt ?? 0.7));
      // the Queen's tea, upright: the narrow view goes over to her table while she pours and eases back as she skitters home
      // (sideways, both already fit). Everything holds still in the entrance, so Pokey may be off the edge for those seconds.
      const k = this.teaAimK();
      if (k > 0) this.camera.targetX += (bs.x - TEA_STAND * 0.6 - vw / 2 - this.camera.targetX) * k;
    }

    const pad = this.overPad, free = this.camFree, low = free.foot < AHEAD.heroPad.b && Number.isFinite(this.camAnchorY);
    const clear = pad !== null ? this.currentStage.arena!.floor - vh * pad : low ? this.camAnchorY - vh * free.foot : -Infinity;
    this.camera.targetY = Math.max(this.camera.targetY, clear);
    // (sideways the whole view stands over to the buttons' side, by half their strip, whichever way he looks: nothing swings as he turns)
    this.camera.targetX += free.side / 2;

    // 6-8: the rising tide is the star: the view drops so its line sits near the bottom of the screen while he climbs (as far as his
    // head under the HUD allows, just below)
    // (not up the last root: there the view is the reveal's)
    const revealing = !!this.proto?.reveal && p.y < this.proto.reveal.from;
    if (this.tide?.on && !revealing) this.camera.targetY = Math.max(this.camera.targetY, this.tide.y - vh * 0.86);
    // (ENG-W6LEAF: a stage that says how far down the view his feet stand, upright: less ground, more sky)
    if (this.currentStage.uprightFeet && this.viewCssH > this.viewCssW && Number.isFinite(this.camAnchorY)) this.camera.targetY = Math.min(this.camera.targetY, this.camAnchorY - vh * this.currentStage.uprightFeet);
    if (this.currentStage.landUp && this.viewCssW > this.viewCssH) { const up = landUpAt(this.currentStage.landUp, p.x); if (up > 0) this.camera.targetY = Math.max(0, p.y - vh * LAND_FEET, this.camera.targetY - up); } // (ENG-W6LEAF)

    // over a leg laid under another (groundStack.ts), on the upper leg's earth: the view's foot stays in that earth, above its underside's
    // band (protoArt.ts stackViewFloor). Upright on 2-7's raised out leg it framed past the soil's end: the stand-in underside's column
    // seams over the air under the ceiling and the lower leg's backdrop (BUILD-27f's finding 1, DRESS-27c). Never so far that his feet
    // leave the view's lower part; none on the lower leg or where no leg is stacked
    const floorY = this.paintKit && protoArtReady() ? stackViewFloor(this.platforms, this.camera.targetX, this.camera.targetX + vw, p.x, p.y) : null;
    if (floorY !== null) this.camera.targetY = Math.min(this.camera.targetY, Math.max(floorY - vh, p.y - vh * STACK_FEET_MAX));
    // his head stays under the HUD along the top, whatever the view wanted (cameraFollow.ts HUD_BAND): measured from the ground he
    // stands on (in the air, the height the camera keeps level with), so a hop does not drag the view up after him
    const band = (this.camFrame?.band ?? (this.viewCssH > this.viewCssW ? HUD_BAND.port : HUD_BAND.land)) / this.zoom;
    // (in the air: up to a plain jump's rise over that height, the view stays where it is (a hop never drags it); past it (a mushroom's
    // bounce, a double) the height it keeps him under the HUD by comes up at three times his own climb, and is his own height from one and
    // a half jumps' rise up (a bounce tops out higher, about 180): bouncing up beside 1-1's high seed-perch log his hands and the petals
    // over it went under the HUD (INT-1-1, seed 4106 x29700 sideways). Continuous: at one jump's rise it is the height he left)
    // (the height he will top out at, from his climb now: the view starts toward it on the bounce's first frame, so at no more than
    // CAM_RISE_STEP a frame it is there by the top, INT-1-1 delta 2: read from where he is, it started too late to ease)
    const topY = !p.grounded && p.vy < 0 ? p.y - (p.vy * p.vy) / (2 * PHYS.gravUp) : p.y;
    // (riding rising air with the leaf open (warm air, a vent, a piece's wake: airRide) is no hop: the height kept is his own, so the view
    //  climbs with him and his head never goes under the HUD at the top of the ride. Sideways at 4-6's twist and toy 4-92 he hovered 113 px
    //  over the height he left, under a jump's rise, and the hop rule held the view: his head 74 px into the HUD band for seconds, ENG-46F)
    if (p.grounded || p.climbing || p.hanging || p.isVineSwinging || p.swim) this.airRide = 0;
    const riding = this.airRide > 0;
    // (swimming in deep water is no hop and no bounce: the height kept is his own, as its picture aims, deepDive.ts; ENG-W6MUD)
    const deep = !!p.swim?.open && this.openCamBed - this.openCamY >= DEEP.from;
    const lift = riding || (!deep && !p.grounded && Number.isFinite(this.camAnchorY) && topY + JUMP_RISE < this.camAnchorY);
    const refY = deep ? p.y + p.vy / RUN.follow : p.grounded || !Number.isFinite(this.camAnchorY) || riding ? Math.min(p.y, topY) : Math.min(this.camAnchorY, Math.max(topY, 3 * topY + 3 * JUMP_RISE - 2 * this.camAnchorY));
    this.camera.targetY = Math.min(this.camera.targetY, underHud(refY, band));
    // at a turning spire's top (on the exit's floor, or over it), what stands on that ledge stays under the HUD band: the exit's gate
    // (GATE_H over its floor), its "Touch the door!" with it; his feet kept over the view's foot first. Sideways on toy 4-76 the gate's top
    // and its call stood under the progress bar (the lead's send-back 12-19)
    const st = this.currentStage;
    if (this.spire && st.exitTotemX > 0 && p.y < st.exitTotemY + this.spire.ringH / 2) {
      this.camera.targetY = Math.min(this.camera.targetY, Math.max(st.exitTotemY - GATE_H - band, p.y - vh * AHEAD.heroPad.b));
    }
    // a piece's focus (PieceHost.focus: a vine snake on his liana, its tell and its trip down to his hands): the box between the HUD band
    // and the view's foot where it fits, him whole and as much of the threat's side as fits where not (cameraFollow.ts focusY)
    // (a framed box is kept in the clear view the same way, and across the view where it fits: bossCamera.ts keepInView)
    const fb = this.camFocus ?? this.camFrame;
    if (fb) this.camera.targetY = focusY(this.camera.targetY, fb, focusHero(p.x, p.y), low ? (vh * free.foot) / AHEAD.heroPad.b : vh, band);
    // (a frame that says where its foot stands, upright: a web of leaves over a drop, w5Pads.ts PADS.foot)
    if (this.camFrame?.foot && (this.viewCssH > this.viewCssW || this.camFrame.still === 'both')) { const y = this.camFrame.y1 - vh * this.camFrame.foot; this.camera.targetY = this.camFrame.still ? y : Math.min(this.camera.targetY, y); }
    // (what is free of the drawn buttons across the view: from `offX` on, `freeW` wide; all of it, unless a piece asks: PieceHost.clear)
    const offX = Math.max(0, -free.side), freeW = vw - Math.abs(free.side);
    if (this.camFrame) {
      // (a box wider than the view can show, at its cap or while it is still easing out: HIS end of it is kept, and as much of
      //  the rest as fits. Left unplaced, the view stayed where it was and showed neither end's far side)
      // (a px under the room there is: a box cut to exactly the room was, by a float's last bit, a hair too wide on some frames and
      //  left unplaced on those, and the view shook between the two aims)
      const room = freeW - 2 * GIANT_FRAME.padX - 1;
      let fx0 = this.camFrame.x0, fx1 = this.camFrame.x1;
      if (fx1 - fx0 > room) { if (p.x - fx0 <= fx1 - p.x) fx1 = fx0 + room; else fx0 = fx1 - room; }
      this.camera.targetX = keepInView(this.camera.targetX + offX, freeW, fx0, fx1, GIANT_FRAME.padX) - offX;
      // (a still one that fits without the room at its sides: its middle in the view's)
      const f = this.camFrame;
      if (f.still && (this.viewCssH > this.viewCssW || f.still === 'both') && f.x1 - f.x0 <= vw) this.camera.targetX = (f.x0 + f.x1 - vw) / 2;
    }
    if (free.side) this.camera.targetX = keepHeroX(this.camera.targetX + offX, p.x, freeW) - offX;
    // sideways, a woken glowworm sky: the view looks up at its roof (his feet kept well inside the view's foot), eased as the pull-out is
    if (this.skyLookPull > 0 && this.skyLookAt) this.camera.targetY = skyLook(this.camera.targetY, this.skyLookAt, p.y, vh, this.skyLookPull);

    // Smooth damp camera
    // (a room with its own light opens on what its piece shows, there from its first frame: 7-10 began on a dark floor and the giant's chin and glid up for a second, DIRECT-65)
    const opens = !!this.currentStage.ownLight && !!fb && this.gameTime < 0.3;
    const smoothFactor = opens ? 1 : Math.min(1, dt * RUN.follow);
    const y0 = this.camera.y, x0c = this.camera.x;
    this.camera.x += (this.camera.targetX - this.camera.x) * smoothFactor;
    this.camera.y += (this.camera.targetY - this.camera.y) * smoothFactor;
    // the easing never loses him off the side: the aim keeps him in the view, but on a narrow view the eased camera trailed a quick swing
    // back by 60 px or more, and on 5-4's long silk lines upright (320 x 782) he swung out past the left edge (QA v200). The framing is
    // the aim's; this only keeps his whole body (and a little room) inside while the camera catches up (cameraFollow.ts keepHeroX)
    const teaK = this.teaAimK();
    // (a puzzle room's pan to a far gate or to the far guards a bell calls goes there for a moment, leaving him: puzzlePlay.ts ring, ENG-CAM29)
    const kept = this.roomAim?.pan ? this.camera.x : keepHeroX(this.camera.x, p.x, vw);
    this.camera.x = kept + (this.camera.x - kept) * teaK;
    // (and on a widened swing the eased camera keeps ALL of his drawn pose in, behind him too: SWING_CAM.body, cameraFollow.ts)
    if (sv && this.swingWide > 1) {
      const hb = swingHeroBox(p.x, p.y, facing);
      const pad = AHEAD.heroPad.l * vw;
      this.camera.x = Math.max(hb.x1 + pad - vw, Math.min(hb.x0 - pad, this.camera.x));
    }
    // (a framed box on an upright screen turns the view across by a third of a screen and more, a follower's view toward the giant
    //  he follows, its look-back's toward its head: there and back never more than CAM_RISE_STEP a frame over his own move, the
    //  eased step alone was 39 px; he stays whole in the view first. A wide screen's view is as it was)
    if (this.camFrame && this.viewCssH > this.viewCssW) this.camFramedX = true;
    if (this.camFramedX) {
      const own = Number.isFinite(this.camHeroXWas) ? p.x - this.camHeroXWas : 0;
      const held = Math.abs(own) > 60 ? this.camera.x : Math.max(x0c + own - CAM_RISE_STEP, Math.min(x0c + own + CAM_RISE_STEP, this.camera.x));
      this.camera.x = keepHeroX(held, p.x, vw);
      if (!this.camFrame && Math.abs(this.camera.x - this.camera.targetX) < 1) this.camFramedX = false;
    }
    this.camHeroXWas = p.x;
    // (standing, never even for a moment while the view eases)
    if (p.grounded) { if (this.camFrame?.still !== 'both') this.camera.y = Math.min(this.camera.y, underHud(p.y, band)); }
    // (and rising past a plain jump's height, toward the same hold, but never more than CAM_RISE_STEP a frame: the eased view trailed a
    // bounce by 50 px and more, and a hold applied at once moved the view 44-72 px in one frame, a snap (the Critic, INT-1-1); the old
    // worst step was 10.8. It acts only once he is a jump's rise over the height he left, where refY is that height)
    else if (lift && !this.camFrame?.holds) this.camera.y = Math.max(Math.min(this.camera.y, underHud(refY, band)), y0 - (this.camFrame?.step ?? CAM_RISE_STEP));
    // (and back down after it the same way: the eased return from a lifted view stepped 15 px a frame)
    if (lift) this.camLifted = true;
    else if (this.camLifted) {
      if (this.camera.y > y0 + CAM_RISE_STEP) this.camera.y = y0 + CAM_RISE_STEP;
      if (Math.abs(this.camera.y - this.camera.targetY) < 1 || this.camera.y <= y0) this.camLifted = false;
    }
    // (a focus moves the view up to ~200 px: there and back never more than CAM_RISE_STEP a frame (the eased step alone was 40 px), but
    // never at his cost: all of him stays in the clear view, so a let-go's fall is followed at once)
    if (fb) this.camFocused = true;
    if (this.camFocused) {
      const held = opens ? this.camera.y : Math.max(y0 - (this.camFrame?.step ?? CAM_RISE_STEP), Math.min(y0 + (this.camFrame?.step ?? CAM_RISE_STEP), this.camera.y));
      const me = focusHero(p.x, p.y);
      // (a view that stands still by its own box, sideways too: he has only to be whole in it; at its foot too, where the box says `low`)
      this.camera.y = Math.max(me.y1 - vh * (this.camFrame?.low ? 1 : AHEAD.heroPad.b), Math.min(me.y0 - (this.camFrame?.still === 'both' ? 0 : band), held));
      if (!fb && Math.abs(this.camera.y - this.camera.targetY) < 1) this.camFocused = false;
    }

    const upright = this.viewCssH > this.viewCssW;
    // Clamp camera within stage bounds (on a stage laid as a tower, its climb or way down: to WALL_SEE past its wall lines, so he and the
    // trunk at a wall stay whole in the view, R-165.669 cameraFollow.ts camXRange; any other stage keeps the level's own sides)
    const towerWalls = (this.currentStage as { gen2?: { tower?: unknown } }).gen2?.tower ? this.walls : null;
    const room = this.currentStage.room; // (one room, and nothing beside it: ENG-W7DIG)
    const [camLo0, camHi0] = room ? roomXRange(room, vw, p) : [0, 0]; const far = room?.far ?? 0; // (ENG-W5G: a room with a balcony on its left: so much further on that side)
    const [camLo, camHi] = room ? [camLo0 - far, camHi0] : camXRange(this.currentStage.config.levelWidth, vw, towerWalls);
    this.camera.x = Math.max(camLo, Math.min(camHi, this.camera.x));
    // (on a turning spire the view's middle is always him: walking turns the spire, spire.ts spireCamX)
    if (this.spire) this.camera.x = spireCamX(this.doorRun ? doorFrame(this.doorRun).centre : p.x, vw);
    const maxY = this.currentStage.config.levelHeight - vh;
    // a normal stage never shows past its top; a boss arena in a tall window may (the sky simply continues), and so may a puzzle room
    // pulled back further than the level is tall (upright): its foot stays the level's foot, the extra is sky over the top
    // (and so may a swing's eased-out view upright, cameraFollow.ts SWING_CAM: on a level shorter than the wider view, the extra is sky)
    const overTop = this.currentStage.arena || this.mc || this.roomZoom < 1 || this.revealZoom < 1 || this.swingWide > 1 || this.frameWide > 1;
    const topY0 = overTop ? Math.min(0, maxY) - (this.mc ? 600 : 0) : 0;
    // (a frame with a foot, upright, may too, and comes back as it eases: never a snap as the frame lets go)
    if (this.camFrame?.foot && upright) this.camOverTop = true;
    else if (y0 >= topY0) this.camOverTop = false;
    const least = this.camOverTop ? (this.camFrame?.foot ? -Infinity : Math.min(topY0, y0)) : topY0;
    // (over the drawn buttons a fight's view may hang past the level's foot: the ground runs on under it. There and back never a snap)
    const hangs = clear > -Infinity;
    if (hangs) this.camUnderFoot = true;
    const foot = this.camUnderFoot ? Math.max(maxY, Math.min(clear, opens ? Infinity : Math.max(maxY, y0) + CAM_RISE_STEP), y0 - CAM_RISE_STEP) : maxY;
    if (!hangs && foot === maxY) this.camUnderFoot = false;
    this.camera.y = Math.max(least, Math.min(foot, this.camera.y), ...(!hangs && this.camUnderFoot ? [y0 - CAM_RISE_STEP] : []));
    markCam(this.camRepick, this.camera.x, this.camera.y);
  }

  /** the ledge he last stood on, the landing the view is showing, and how long it is kept once he has left the ground (s) */
  /** 4-7: the height the mist under the ledges starts at (eased after the ledge he stands on) */
  private abyssLip = NaN;
  private camLedge: Platform | null = null;
  /** taken over (cameraFollow.ts RIDE_CAM): the glide, what is under him, where it was last frame, how fast it goes, and the way it takes
   *  him (null: nowhere, or it has not set off yet) */
  private camRide = newRideCam();
  private rideOn: Platform | null = null;
  private rideX = NaN;
  private rideV = 0;
  private rideSide: number | null = null;
  /** the way what is under him takes him over this frame, read off the thing itself as it moves */
  private rideNow(dt: number): number | null {
    const p = this.player;
    // (a hop up and down on it: as it was. Clear of it, he is off, and the view starts back at once: held till he landed, it went back all
    //  in one)
    if (!p.grounded && !p.climbing && !p.hanging && !p.isVineSwinging && !p.swim) {
      const c = this.rideOn;
      return this.rideSide !== null && c && Math.abs(p.x - c.x - c.width / 2) < c.width / 2 + RIDE_CAM.clear ? this.rideSide : (this.rideSide = null);
    }
    if (this.rideOn?.id !== this.standingOnId || !p.grounded) {
      this.rideOn = p.grounded && this.standingOnId >= 0 ? this.platforms.find((q) => q.id === this.standingOnId) ?? null : null;
      this.rideX = this.rideOn?.x ?? NaN;
      this.rideV = 0;
      return (this.rideSide = null);
    }
    const q = this.rideOn;
    if (!q?.over) return null;
    this.rideV = dt > 0 ? (q.x - this.rideX) / dt : 0;
    this.rideX = q.x;
    // (once it has carried him it is his ride, stood at the far bank too, till he is off it)
    if (Math.abs(this.rideV) >= RIDE_CAM.least) this.rideSide = Math.sign(this.rideV);
    return this.rideSide;
  }
  private camLand: Box | null = null;
  /** the landing shown is the at-rest one (REST_LAND): upright, him and its near part are framed (restFrame) */
  private camLandRest = false;
  /** how long he has stood still on `camStillOn` (s): the at-rest look waits REST_LAND.dwell */
  private camStill = 0;
  private camStillOn = -1;
  private camLandKeep = 0;
  /**
   * The landing the view should show as well as him. A stage that runs along a set path (4-7 down the cliff: w4.route) shows the next
   * ledge on it wherever it is, above, across or straight below; any other stage, the nearest ledge or vine across the gap when he
   * stands near the end of his ledge. In the air it keeps the one he set off for a little while, so the jump ends where he saw it.
   */
  private landingToShow(dt: number): Box | null {
    const p = this.player;
    // (set again below only where the at-rest landing is the one shown)
    this.camLandRest = false;
    if (p.grounded && this.standingOnId >= 0) {
      if (this.camLedge?.id !== this.standingOnId) this.camLedge = this.platforms.find((q) => q.id === this.standingOnId) ?? null;
    }
    // swinging on a vine: where the swing will throw him, the way he faces (the way he lets go, physics.ts TIMED): the next vine or
    // ledge past this one (QA, 1-8 upright: the landing branch was off screen, and the bot let go blind)
    const sv = p.isVineSwinging ? this.nearSwingVine : null;
    if (sv) {
      const hang = { x: sv.x, width: 0, y: sv.topY + (p.swingLength ?? 100) + 30 };
      // (upright, the WHOLE perch, so the swing camera widens and leads to show where it ends: cameraFollow.ts SWING_CAM)
      this.camLand = landingAhead(sv.x, this.camFacing, hang, this.platforms, this.vines.filter((v) => v !== sv), this.viewCssH > this.viewCssW);
      this.camLandKeep = 1.2;
      this.camStill = 0;
      return this.camLand;
    }
    if (p.climbing || p.hanging) {
      this.camStill = 0;
      this.camLand = null;
      return null;
    }
    const ledge = this.camLedge;
    // (Meeca's trails have their way through too, step by step: on a log, the next log shows wherever on it she stands, not only near
    // its end. QA 2026-10-31, Matt upright: "the next log is off screen", a blind hop. Off her route, the plain look across a gap below)
    const mcRoute = this.mc?.route;
    const route = this.proto?.w4?.route ?? (mcRoute && ledge && mcRoute.indexOf(ledge.id) >= 0 && mcRoute.indexOf(ledge.id) + 1 < mcRoute.length ? mcRoute : undefined);
    if (route && ledge) {
      this.camStill = 0;
      const i = route.indexOf(ledge.id);
      const next = i >= 0 && i + 1 < route.length ? this.platforms.find((q) => q.id === route[i + 1]) : undefined;
      if (!next) return null;
      // a crossing too wide for one view (upright the view is only 620 wide): warm air in the gap is the first landing, shown from the
      // edge; once he is out over it, the ledge past it (Matt, 2026-10-26: every stage works upright too)
      const dirN = Math.sign(next.x + next.width / 2 - (ledge.x + ledge.width / 2)) || p.facing;
      const gapA = dirN > 0 ? ledge.x + ledge.width : next.x + next.width, gapB = dirN > 0 ? next.x : ledge.x;
      const across = (this.proto?.w4?.updrafts ?? []).find((u) => u.x0 >= gapA - 10 && u.x1 <= gapB + 10 && u.top < ledge.y + 40 && u.bottom > ledge.y);
      if (across && gapB - gapA > this.camera.viewportWidth * 0.75 && (dirN > 0 ? p.x < across.x0 : p.x > across.x1)) {
        return { x0: across.x0, x1: across.x1, y0: Math.min(across.top, ledge.y - 100), y1: ledge.y + 40 };
      }
      // (the near end of it, or the part right under him when it runs under his ledge: a turn)
      const x = Math.max(next.x + 40, Math.min(next.x + next.width - 40, p.x));
      const far = Math.hypot(x - p.x, next.y - p.y);
      if (far > this.camera.viewportWidth * 1.2) return null;
      return landingBox(x, next.y, Math.sign(next.x + next.width / 2 - p.x) || p.facing);
    }
    if (p.grounded && ledge && Math.abs(p.y - ledge.y) < 4) {
      // (at rest on the edge, the near part of the landing and the air over it: cameraFollow.ts REST_LAND; not on a tower stage, whose
      //  view is its climb's, towerLead.
      //  It waits REST_LAND.dwell of standing still on this ledge, so a short stop at the edge between hops moves nothing)
      const still = Math.abs(p.vx) < REST_LAND.still;
      this.camStill = still && this.camStillOn === ledge.id ? this.camStill + dt : still ? dt : 0;
      this.camStillOn = ledge.id;
      const rest = this.camStill >= REST_LAND.dwell && !(this.currentStage as { gen2?: { tower?: unknown } }).gen2?.tower;
      this.camLand = landingAhead(p.x, p.facing, ledge, this.platforms, this.vines, false, rest);
      this.camLandRest = rest && !!this.camLand;
      this.camLandKeep = 1.2;
    } else if (!p.grounded) {
      this.camLandRest = false;
      this.camStill = 0;
      this.camLandKeep -= dt;
      if (this.camLandKeep <= 0) this.camLand = null;
    }
    return this.camLand;
  }

  /**
   * which way letting go of a vine or a trunk leaps: the way the touch flick behind the press leaned, when it leaned 20 degrees or more
   * (touchGestures.ts leanSlant: one thumb flicking up and LEFT at the end of a pump to the right used to leap right, with the steer
   * still held right, and a flick up and right while he faced left threw him backward, QA 2026-10-26); then the held steer; then `fallback`
   */
  private leapDir(fallback: -1 | 1): -1 | 1 {
    const s = this.input.state;
    if (s.jumpLean) return s.jumpLean;
    return s.right ? 1 : s.left ? -1 : fallback;
  }

  /**
   * Is this the moment the swing's glow says "let go now"? On a liana over a log river (letGoCue.ts, R-165.289): a let-go pressed now,
   * toward `dir`, comes down on a log or past the water on the bank ahead (the drop judge's own flight, riverLay.ts); not while his grip
   * moves (`gripMoved`: the tables are flown at a hold, once it rests) nor over a river a sluice runs (its clock, river.ts logClock, can
   * stop). Anywhere else the sweet spot (`sweet`), as always.
   */
  private letGoNow(v: Vine, sw: SwingState, dir: -1 | 1, sweet: boolean, gripMoved: boolean): boolean {
    if (this.cueRivers?.from !== this.platforms) this.cueRivers = { from: this.platforms, by: new Map() };
    let under = this.cueRivers.by.get(v.id);
    if (under === undefined) {
      const r = (this.currentStage.rivers ?? []).find((q) => q.speed > 0 && !q.open && !q.raft && !q.flood && lianasOver([v], q).length > 0);
      const logs = r ? this.platforms.filter((q) => q.type === 'drift' && q.drift && onRiver(q.drift, r)).map((q) => q.drift!) : [];
      under = r && logs.length ? { logs, flowT: r.flowT !== undefined } : null;
      this.cueRivers.by.set(v.id, under);
    }
    this.cueOverRiver = !!under;
    if (!under) return sweet;
    if (under.flowT || gripMoved) return false;
    let at = this.cueTab;
    if (!at || at.id !== v.id || at.dir !== dir || at.len !== sw.len) {
      const key = `${v.id}:${dir}:${sw.len}`;
      let tab = this.cueTables.get(key);
      if (!tab) {
        if (this.cueTables.size >= 8) this.cueTables.clear();
        const d0 = under.logs[0];
        tab = letGoTable(v, sw.len, dir, d0);
        this.cueTables.set(key, tab);
      }
      at = this.cueTab = { id: v.id, dir, len: sw.len, tab };
    }
    const snap = this.sweetSnap;
    const lateOk = !!snap && snap.dir === dir && this.gameTime - snap.at <= RELEASE.late;
    return letGoLands(at.tab, sw.t ?? this.vineClock, under.logs, this.gameTime, this.easy, lateOk);
  }

  /** a press to let go a beat before the swing's sweet spot toward `dir`: keep it and let go when he gets there (true = held, he swings on) */
  private holdLeapForSweet(dir: -1 | 1): boolean {
    if (this.swingLeapWait !== 0) {
      // already waited once: this is that press, let go now
      if (this.swingLeapWait < 0) this.swingLeapWait = 0;
      return false;
    }
    const p = this.player;
    const own = this.vines.find((v) => v.id === p.swingVineId);
    const sw = { angle: p.swingAngle || 0, omega: p.swingAngularVelocity || 0, len: p.swingLength || 100, amp: own ? vineAmp(own) : undefined };
    if (releaseCall(sw, dir, Infinity) !== 'early') return false;
    this.swingLeapWait = RELEASE.early;
    this.input.state.jumpPressed = false;
    return true;
  }

  /** a story panel laid here, not yet played, and he is at it, standing or holding on, safe to stop: play holds for it (stagePanel.ts) */
  private panelTick() {
    const spots = this.currentStage.panels;
    // (never over the stage's intro card: the hold waits for it to finish, introCard.ts)
    if (!spots?.length || this.panelHold || this.isGameOver || this.boss || this.entrance || introCardUp()) return;
    const p = this.player;
    const spot = panelDue(spots, this.panelSeen, p.x, p.y);
    if (!spot || !this.safeToStop()) return;
    const lines = STAGE_PANELS[spot.id];
    if (!lines?.length) return;
    this.panelSeen.add(spot.id);
    p.vx = 0;
    // (the card sits away from him and Dot: the box round them both, Dot about his shoulder, in the view's own units)
    const cam = this.camera;
    const box = { x0: p.x - 110 - cam.x, x1: p.x + 110 - cam.x, y0: p.y - p.height - 140 - cam.y, y1: p.y + 10 - cam.y };
    this.panelHold = { ...startHold(spot.id, lines), lines, side: panelSide(box, cam.viewportWidth, cam.viewportHeight) };
    recorder.event('panel', spot.id);
    this.panelShow(false);
  }

  private panelShow(whole: boolean) {
    const h = this.panelHold;
    this.callbacks.onStagePanel?.(h ? { id: h.id, lines: h.lines, line: h.line, side: h.side, whole } : null);
  }

  /** one step of a story panel's hold: its line moves on by itself; the last one done, play goes on */
  private stepPanel(dt: number) {
    const h = this.panelHold!;
    const was = h.line;
    if (!stepHold(h, dt)) this.panelDone();
    else if (h.line !== was) this.panelShow(false);
  }

  /** the panel's last line is done: its card goes, and play goes on, or the look down it closes on begins */
  private panelDone() {
    const id = this.panelHold!.id;
    this.panelHold = null;
    this.panelShow(false);
    const spot = this.currentStage.panels!.find((s) => s.id === id)!, row = lookAtPanel(this.currentStage.looks, spot);
    if (!row) return;
    if (row.say) this.pieceHost.say?.(row.say);
    // (the view goes down until the row's `down` stands PANEL_LOOK.foot down it, never past the level's foot; and never up)
    const c = this.camera, vh = c.viewportHeight;
    const to = Math.max(c.y, Math.min(row.down - vh * PANEL_LOOK.foot, this.currentStage.config.levelHeight - vh));
    this.panelLook = { ...startPanelLook(stillMarks()), id, from: c.y, to, held: heldBits(this.input.state) };
  }

  /** the look down a panel closes on, under way (pieces/lookDownPiece.ts): the view's top when it began and at its lowest, and what was held
   *  down the step before */
  private panelLook: (PanelLook & { id: string; from: number; to: number; held: number; /** a jump pressed on its way home */ jump?: boolean }) | null = null;
  private stepPanelLook(dt: number) {
    const l = this.panelLook!;
    this.input.update(dt);
    const now = heldBits(this.input.state), fresh = now & ~l.held;
    l.held = now;
    // (a jump that comes after the press that ended it is his, not the look's: as in stepTravel)
    if (l.cut && fresh & HELD_JUMP) l.jump = true;
    const on = stepPanelLook(l, fresh !== 0, dt);
    this.camera.y = l.from + (l.to - l.from) * (on ? panelLookU(l) : 0);
    if (on) return;
    this.panelLook = null;
    // (the press that ended it is spent; a direction still held walks him on; a jump since then is given him now)
    this.input.dropPresses();
    if (l.jump) this.jumpBufferTimer = this.forgive.buffer;
  }

  // [ENG-W6TIDE] the picture's way along a stretch (lookAlong.ts Travel), under way: and what was held down the step before
  private travelLook: (Travel & { held: number; /** a jump pressed on its way home */ jump?: boolean }) | null = null;
  // [ENG-W5G] the picture on its way home behind a look he has ended: from where, how long, and where the camera itself is meanwhile
  private lookHome: { x: number; y: number; t: number; s: number; at: { x: number; y: number } } | null = null;
  private homeCamera(dt: number) {
    const h = this.lookHome, c = this.camera;
    if (h) { c.x = h.at.x; c.y = h.at.y; }
    this.updateCamera(dt);
    if (!h) return;
    h.t += dt; h.at.x = c.x; h.at.y = c.y;
    if (h.t >= h.s) { this.lookHome = null; return; }
    const u = h.t / h.s, k = u * u * (3 - 2 * u); c.x = h.x + (c.x - h.x) * k; c.y = h.y + (c.y - h.y) * k;
  }
  // [/ENG-W5G]
  private startTravel(row: TravelRow) {
    const c = this.camera, l = this.travelLook ? null : startTravel(row, { x: c.x + c.viewportWidth / 2, y: c.y + c.viewportHeight / 2 }, stillMarks());
    if (l) this.travelLook = { ...l, held: heldBits(this.input.state) };
  }
  private stepTravel(dt: number) {
    const l = this.travelLook!, c = this.camera, cfg = this.currentStage.config;
    this.input.update(dt);
    // (a press is a bit that was not down the step before: a thumb held since before it began is none)
    const now = heldBits(this.input.state), fresh = now & ~l.held, press = fresh !== 0;
    l.held = now;
    // (a jump that comes after the press that ended it is his, not the look's: a step and a jump are one thing to a thumb)
    if (l.cut && fresh & HELD_JUMP) l.jump = true;
    if (l.keeps && this.input.state.jumpPressed) l.flick = { lean: this.input.state.jumpLean ?? 0, slant: this.input.state.jumpSlant ?? 0 }; // (ENG-W5G: the newest one)
    if (l.runs) for (const q of this.pieces) if (q.kind === 'tide' || q.kind === 'turn') q.step(dt, this.pieceHost);
    // (Dot's cards wait for it, but not the line it goes with: ENG-W7DIG)
    if (!l.said) this.pieceHost.show();
    // [ENG-W5G] (one that keeps what he presses: whatever it is, a step or a jump, ends it for him there and then. The world goes on with his next frame; the picture alone is still on its way home)
    if (l.keeps && press) this.lookHome = { x: c.x, y: c.y, t: 0, s: l.still ? 0 : l.quick ?? 0.15, at: { x: l.from.x - c.viewportWidth / 2, y: l.from.y - c.viewportHeight / 2 } };
    const on = stepTravel(l, press, dt) && !this.lookHome, at = on ? travelEye(l) : l.from;
    c.x = Math.max(0, Math.min(Math.max(0, cfg.levelWidth - c.viewportWidth), at.x - c.viewportWidth / 2));
    c.y = Math.max(0, Math.min(Math.max(0, cfg.levelHeight - c.viewportHeight), at.y - c.viewportHeight / 2));
    if (on) return;
    this.travelLook = null;
    // (the press that ended it is spent; a direction still held walks him on; a jump since then is given him now: thrown away, it walked him off the lip)
    this.input.dropPresses();
    // (ENG-W5G: the flick that ended it is made now, as the thumb made it: whole height and lean, on the frame that follows)
    if (l.flick) { const down = this.input.state.jumpHeld; this.input.triggerTouchUp(l.flick.lean, undefined, l.flick.slant); if (!down) this.input.releaseTouchUp(); }
    else if (l.jump) this.jumpBufferTimer = this.forgive.buffer;
  }
  // [/ENG-W6TIDE]

  /** a story panel is holding play, its look down with it (the bots and the app read it) */
  public get panelHolding(): string | null {
    return this.panelHold?.id ?? this.panelLook?.id ?? null;
  }

  /** a tap on a story panel: still typing, its line shows whole; shown whole, the next line (the last one done, play goes on) */
  public hurryPanel() {
    const h = this.panelHold;
    if (!h) return;
    const was = h.line;
    if (!hurryHold(h)) this.panelDone();
    else this.panelShow(h.line === was);
  }

  /** look for the first of something new ahead of the hero a few times a second; when one is there, stop and let the app explain it */
  private lessonTick() {
    // (Meeca's stage has no Dot and no lesson cards: her own thoughts teach it, meecaPlay.ts)
    // (nor once he is at the shrine: the stage is won, and a lesson there stays up through the cheer and the exit's moment. ENG-47FIX
    //  job 2: 4-7's goal line and climb-down line were up at the shrine and in the sail)
    if (this.isGameOver || this.mc || this.exitTotemReached) return;
    if ((this.lessonFrame = (this.lessonFrame + 1) % 6) !== 0) return;
    // a find picked up a moment ago: its reader opens as soon as stopping is safe (before any lesson), and a lesson leaves it a breather
    if (this.findsWaiting.length) {
      if (!this.safeToStop()) return;
      const fid = this.findsWaiting.shift()!;
      this.lessonQuietUntil = Math.max(this.lessonQuietUntil, this.gameTime + 3);
      this.lessonAt = this.gameTime;
      this.callbacks.onFindShow?.(fid);
      return;
    }
    if (this.gameTime < 2.5) return;
    // (nor while something carries him, 7-4's rolling heads: that ride is taught by his own lines, and a first-time lesson about a vine or an edge he rolls past put them 18 s back on a
    //  brand-new save; the lead, 12-23. It comes at the next one he meets on his own feet)
    if (this.pieces.some((q) => q.carries?.())) { this.lessonWaiting = null; return; }
    // (nor where the level asks for a quiet moment, lay.ts Beat.lessonsWait: what is not said there comes at the next one he meets, or never)
    if (this.currentStage.lessonsWait?.some((q) => this.player.x >= q.x0 && this.player.x < q.x1)) { this.lessonWaiting = null; return; }
    // (the breather after a lesson: the swing's lesson cuts it short, see below)
    const quiet = this.gameTime < this.lessonQuietUntil;
    if (quiet && this.gameTime - this.lessonAt < 1) return;
    const st = this.currentStage;
    // not in a boss arena or the secret stage, and not in the middle of an entrance
    if (st.arena || st.config.secret || this.boss || this.entrance) return;
    if (!lessonsOn()) return;
    const seen = (this.lessonSeen ??= lessonsSeen());
    // a card that came due while he was busy keeps a while (after that, the next one of its kind brings it back)
    const p = this.player;
    // a lesson whose thing he has already done (a petal picked, a foe beaten) is learned: it is not said, now or later (lessons.ts
    // lessonDone); a waiting heart's lesson goes once he is back to full health
    // (a rope he hangs on is one he has used: the rope lesson is not taught at it, lessons.ts ropesToTeach; job 9b)
    if (p.hanging && this.ropeId >= 0 && !this.ropesHung.has(this.ropeId)) { this.ropesHung.add(this.ropeId); this.ropesTaught = null; }
    // (a rope the stage hung since (a friend's root, PieceHost.addRope): the list again)
    if (this.ropesTaught && this.ropesTaughtOf !== this.ropes.length) this.ropesTaught = null;
    this.ropesTaughtOf = this.ropes.length;
    const state = { enemies: this.enemies, collectibles: this.collectibles, hp: p.hp, maxHp: p.maxHp, hanging: !!p.hanging };
    for (const d of DONE_LESSONS) {
      if (!seen.has(d) && lessonDone(d, state)) {
        seen.add(d);
        markLessonSeen(d);
      }
    }
    if (this.lessonWaiting && (seen.has(this.lessonWaiting.id) || lessonStale(this.lessonWaiting.id, state) || this.gameTime - this.lessonWaiting.at > 8)) this.lessonWaiting = null;
    const cam = this.camera;
    const picked = pickLesson(
      {
        ...(st.endsSelf || st.shrineQuiet ? { noGoal: true as const } : {}), // (no shrine to walk into, or one that has nothing to say)
        px: p.x,
        py: p.y,
        view: { x0: cam.x, x1: cam.x + cam.viewportWidth, y0: cam.y, y1: cam.y + cam.viewportHeight },
        enemies: this.enemies,
        collectibles: this.collectibles,
        // (World 5's silk lines are taught by its own tip, in silk words, with the let-go said while he swings: w5Lines.ts w5.silk. The
        // vine lesson's "Flick up into the vine to grab it" came at 5-4's first silk line, QA v198)
        vines: this.w5 ? (this.lessonVines ??= this.vines.filter((v) => !v.silk)) : this.currentStage.roofLeaves ? (this.lessonVines ??= this.vines.filter((v) => !v.roof)) : this.vines, // (ENG-W6LEAF: a vine that hangs still is not taught as a swing: its level's own words are)
        // (ENG-SWIM: clear water is no gap to hop: the lesson of the gap is not taught at it)
        platforms: this.openW?.asFloors(this.currentStage) ?? this.platforms,
        checkpoints: st.checkpoints ?? [],
        rivers: st.rivers ?? [],
        ropes: this.skills.has('shimmy') ? (this.ropesTaught ??= ropesToTeach(this.ropes, this.ropesHung)) : [],
        hanging: !!p.hanging,
        hp: p.hp,
        maxHp: p.maxHp,
        rooms: this.kit?.roomSpans,
        ownTeach: this.cast?.traps.length ? this.underTrap : undefined,
        travel: this.mode.travel,
      },
      seen,
    );
    // a swinging vine within reach is taught now, ahead of a card still waiting and after only a short breather from the last lesson:
    // grabbing, pumping and letting go are all needed the moment he jumps for it (QA, 1-6, 2026-10-26: a gap card just before the vine
    // left the swing's lesson waiting until after his first let-go)
    // (and the goal's: it goes next once the shrine is on screen, ahead of a lesson waiting; ENG-QUEUE4)
    const id = picked === 'swing' || (picked && GOAL_LESSONS.has(picked)) ? picked : this.lessonWaiting?.id ?? picked;
    // (where the thing it is about stands: the picked one's, or the waiting one's as it was picked; lessons.ts lessonPickedAt)
    const thingX = id === picked && !(picked !== 'swing' && !(picked && GOAL_LESSONS.has(picked)) && this.lessonWaiting) ? lessonPickedAt() : this.lessonWaiting?.x;
    // (nor is a danger's lesson held back by the breather after a harmless one: the petals' lesson at 2.6 s held the gap's back for six
    // seconds, past the first gap of 1-8 and 2-2's first river, QA 2026-10-28)
    // (nor the goal's, the stage's last chance to be seen: GOAL_LESSONS. 1-1: the last flag's lesson's breather ran out at the shrine)
    if (!id || (quiet && id !== 'swing' && !GOAL_LESSONS.has(id) && !(this.lessonLast && HARMLESS_LESSONS.has(this.lessonLast) && !HARMLESS_LESSONS.has(id)))) return;
    // only when stopping cannot hurt him: standing or holding on, not hurt, no foe at hand, nothing falling on him (lessons.ts cardSafe).
    // The swing's lesson may also come on the vine: a liana keeps swinging with no thumb, and a lesson that waited for him to land came
    // only after his first let-go, when grabbing, pumping and letting go had all been needed already (QA, 1-6, 2026-10-26)
    // (the goal's line is a line, not a pause: it does not wait for a safe stop, ENG-QUEUE4)
    if (!GOAL_LESSONS.has(id) && !this.safeToStop(id === 'swing')) {
      this.lessonWaiting ??= { id, at: this.gameTime, ...(thingX !== undefined ? { x: thingX } : {}) };
      return;
    }
    this.lessonWaiting = null;
    // (not again this run; it is kept on the phone once Dot has shown it, DotGuide.tsx: one her help setting drops is taught later)
    seen.add(id);
    // no card and no pause: the lesson is one of Dot's lines, said in play (dotGuide.ts)
    this.lessonQuietUntil = this.gameTime + 6;
    this.lessonAt = this.gameTime;
    this.lessonLast = id;
    this.callbacks.onLesson?.(id, thingX);
    // (a level's own line that says the same waits on it: Say.unless 'lesson:crumble', 7-1's tiles, DIRECT-64)
    const m = lessonMoment(id);
    if (this.proto?.hints?.some((h) => h.unless === m || h.on === m) && !this.moments.includes(m)) this.moments.push(m);
  }

  /** what Dot's guide needs to see, filled into `out` in place (nothing is allocated: it runs every frame) */
  /** the stage's own animal, for its goal card (hud/goalInfo.ts): its cast's first kind, else the kind most of its animals are (no
   *  guardian, no minion); undefined with none */
  /** a stage that counts in its own words (fernPiece.ts: "Grandma's things"): the words and how many things it holds (its right search
   *  ferns), for the counter's chip and the end card; null elsewhere */
  public countChip(): { words: string; of: number; things: Array<{ id?: ThingId; name: string; found: boolean }>; order: Array<ThingId | undefined> } | null {
    const w = this.currentStage.countWords;
    const ferns = this.currentStage.searchFerns ?? [];
    const things: Array<{ id?: ThingId; name: string; found: boolean }> = [];
    ferns.forEach((f, i) => { if (f.holds === 'thing') things.push({ ...(f.thing ? { id: f.thing } : {}), name: thingWords(f.name ?? f.thing ?? ''), found: !!this.fernThings[i]?.collected }); });
    // (what he found, in the order he found it: the plaque's slots, ENG-36H)
    const order = this.fernOrder.map((id) => ferns.find((f) => f.relic === id)?.thing);
    return w && things.length ? { words: things.length === 1 ? w.one : w.many, of: things.length, things, order } : null;
  }

  /** how many things the stage hides for its goal, where it says (its right search ferns: fernPiece.ts); undefined elsewhere (the
   *  goal's count is all there is). Dot's "That's all of them!" waits for all of them (goals.ts goalDoneSaid, ENG-36H) */
  public goalHides(): number | undefined {
    const n = (this.currentStage.searchFerns ?? []).filter((f) => f.holds === 'thing').length;
    return n > 0 ? n : undefined;
  }

  public goalCreature(): string | undefined {
    const k = this.proto?.cast?.kinds?.[0];
    if (k) return k;
    const n = new Map<string, number>();
    for (const e of this.enemies) if (!e.minion && e.type !== 'boss') n.set(e.type, (n.get(e.type) ?? 0) + 1);
    return [...n].sort((a, b) => b[1] - a[1])[0]?.[0];
  }

  /** on a stage whose little ones follow him (followPlay.ts): each one's face for the HUD's goal slots (followFaces.ts); null elsewhere */
  /** the edge marks this frame (edgeMarker.ts), in a reused array and view: no allocation per frame */
  private marks: EdgeMark[] = [];
  private markView: MarkView = { camX: 0, camY: 0, vw: 0, vh: 0, zoom: 1, w: 0, h: 0, ins: { top: 0, right: 0, bottom: 0, left: 0 } };
  /**
   * A little one spooked back off the screen: an arrow at the edge on its side, at its height, with its face (R-165.372). How many, and
   * where (the reused array: read it before the next frame). None on a stage without a following line.
   */
  public spookMarks(): { n: number; marks: readonly EdgeMark[] } {
    return { n: this.countMarks(), marks: this.marks };
  }
  private drawSpookMarks(ctx: CanvasRenderingContext2D, dpr: number): void {
    const img = w2Sheet();
    if (!img || !this.follow) return;
    const n = this.countMarks();
    if (!n) return;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawEdgeMarks(ctx, img, W2_FRAMES, this.marks, n, this.gameTime, stillMarks());
    ctx.restore();
  }
  /** the want's things the kit lists (puzzlePlay.ts wantThings) and the one marker each, reused (ENG-CAM39 job 16) */
  private readonly thingBuf: WantThing[] = [];
  private readonly thingMk: ThingMark = { side: 1, x: 0, y: 0 };
  /** (Dot's card, read from the boxes it is drawn in: dotCardHit.ts; the marker keeps off it) */
  private readonly onCard = (x: number, y: number): boolean => cardTrail.hit(x, y, performance.now());
  /** (the marker's face: the thing's own picture, the kit's; one bound function, nothing made per frame) */
  private thingVariant: WantThing['variant'] = 'pup';
  private readonly thingFace = (c: CanvasRenderingContext2D, x: number, y: number, r: number): void => { this.kit?.drawThingIcon(c, this.thingVariant, x, y, r); };
  /**
   * the want's thing's edge marker (edgeMarker.ts thingMark): while a want waits for its thing, he is in its room and the thing is off his
   * screen, an amber marker at the edge on its side carrying its picture. Any stage with a `gives` row (never a stage id)
   */
  private drawThingMarks(ctx: CanvasRenderingContext2D, dpr: number): void {
    const kit = this.kit;
    if (!kit) return;
    const n = kit.wantThings(this.thingBuf);
    if (!n) return;
    const v = this.fillMarkView();
    const him = heroMid(this.player);
    for (let i = 0; i < n; i++) {
      const th = this.thingBuf[i];
      if (!thingMark(th, him, v, this.thingMk, this.onCard)) continue;
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.thingVariant = th.variant;
      drawThingMark(ctx, this.thingMk, this.gameTime, stillMarks(), this.thingFace);
      ctx.restore();
    }
  }
  /** the marker view (the camera, the zoom, the screen and its insets) filled for this frame */
  private fillMarkView(): MarkView {
    const v = this.markView;
    v.camX = this.camera.x;
    v.camY = this.camera.y;
    v.vw = this.camera.viewportWidth;
    v.vh = this.camera.viewportHeight;
    v.zoom = this.zoom;
    v.w = this.viewCssW || v.vw * v.zoom;
    v.h = this.viewCssH || v.vh * v.zoom;
    v.ins = safeInsets(v.w, v.h);
    return v;
  }
  /** spookMarks without the returned object (the draw's own call: nothing allocated) */
  private countMarks(): number {
    if (!this.follow) return 0;
    const v = this.markView;
    v.camX = this.camera.x;
    v.camY = this.camera.y;
    v.vw = this.camera.viewportWidth;
    v.vh = this.camera.viewportHeight;
    v.zoom = this.zoom;
    v.w = this.viewCssW || v.vw * v.zoom;
    v.h = this.viewCssH || v.vh * v.zoom;
    v.ins = safeInsets(v.w, v.h);
    return edgeMarks(this.follow.line, v, this.marks);
  }

  public lineFaces(): Face[] | null {
    return this.follow ? lineFaces(this.follow.line, this.follow.stage.covers) : null;
  }

  /** Dot is not by him now, by the story or by the level (dotAway.ts): a find opens without her words */
  public dotIsAway(): boolean { return dotAwayAt(this.currentStage.config, this.currentStage, this.player.x); }

  public guideView(out: GuideView): GuideView {
    const p = this.player;
    const cam = this.camera;
    const cfg = this.currentStage.config;
    out.live = !this.isGameOver;
    out.flight = !!this.dotRun;
    out.dotOut = !!this.w4?.dotOut() || !!this.w5?.rude?.dotOut() || this.pieces.some((q) => q.dotOut?.()); // (ENG-W5G: or at a ribbon; ENG-W6BASKET: or in a basket with him; ENG-W6LIGHTS: or over his bed)
    out.dotAway = dotOffBy(this.currentStage, p.x);
    out.slide = !!this.slideRun?.sliding;
    out.met = !!this.currentStage.guardian;
    out.ownWords = this.ownWords;
    out.lostWatch = !!this.currentStage.lostPlaces?.length || this.pieces.some((q) => q.helps);
    out.stageId = cfg.id;
    out.travel = this.mode.travel;
    out.t = this.gameTime;
    out.paused = this.isPaused;
    out.zoom = this.zoom;
    out.camX = cam.x;
    out.camY = cam.y;
    out.cssW = this.viewCssW;
    out.cssH = this.viewCssH;
    out.px = p.x;
    // (swimming, he is drawn high in the water, his head well over its top: the box the bubbles keep clear of is where he shows)
    out.py = p.swim ? p.swim.surfaceY + 2 : p.y;
    out.pw = p.width;
    out.ph = p.height;
    out.vx = p.vx;
    out.vy = p.vy;
    out.facing = p.facing;
    out.grounded = p.grounded || !!p.swim?.open; // (ENG-SWIM: at ease in open water, as on his feet: a line may start)
    out.onFeet = p.grounded && !p.swim && !p.climbing && !p.hanging && !p.isVineSwinging; // (ENG-W6LEAF)
    out.climbing = p.climbing;
    out.swinging = !!p.isVineSwinging;
    out.hanging = !!p.hanging;
    out.ducking = p.ducking;
    out.gliding = this.glide.on;
    out.pushing = !!p.pushing;
    out.doubleJumping = p.isDoubleJumping;
    out.attack = p.attackType;
    out.hurt = p.invincibleTimer > 0 && p.activePowerUp !== 'invincible';
    out.hp = p.hp;
    out.hurtBy = this.hurtBy;
    out.things = this.lineThings;
    out.fern = this.lineFern;
    out.maxHp = p.maxHp;
    out.lives = this.lives;
    out.flags = 0;
    for (const cp of this.currentStage.checkpoints ?? []) if (cp.reached) out.flags++;
    out.lostTo = this.lostTo;
    out.kickNear = this.input.kickNear;
    out.hints = this.proto?.hints ?? out.hints;
    out.boss = !!this.boss || !!this.currentStage.arena;
    // (a chase: he is on a laid chase's stretch (chase.ts ChaseLay: its front runs behind him there))
    out.chase = !!this.currentStage.chase && stretchAt(this.currentStage.chase, p.x) >= 0;
    out.reveal = !!this.kit?.panning || !!this.entrance || this.gameTime < this.revealUntil;
    out.levelH = cfg.levelHeight;
    out.enemies = this.enemies;
    out.platforms = this.platforms;
    out.vines = this.vines;
    out.ropes = this.ropes;
    out.collectibles = this.collectibles;
    out.hazards = this.hazards;
    out.bushes = this.proto?.bushes ?? out.bushes;
    out.fernHelp = this.fernHelp;
    out.w5 = this.speakers();
    out.roomDoor = !!this.w5?.rooms?.atDoor(p);
    out.door = this.exitTotemReached ? this.currentStage.exitTotemX : undefined;
    out.room = this.w5?.rooms?.here;
    // (the want kit's boxes her card keeps clear of: each wanting animal and the answer she points at, wantArt.ts wantKeepOuts)
    const wantsOut = this.wants ? wantKeepOuts(this.wants, this.gameTime, this.guideWants) : NO_W5_THINGS;
    // (and a shelter from falling rocks he is under or coming to, both shapes: her card is about it ("Under the ledge, quick!"), so it
    //  never covers the roof: cameraFollow.ts shelterRoof, the roof of the shelter the sideways view frames; ENG-CAM39 job 12b)
    const rockDrops = this.proto?.w4?.rocks;
    const shelter = rockDrops?.length ? shelterRoof(this.platforms, rockDrops, this.player.x, this.shelterFeetY ?? this.player.y, this.camera.viewportWidth) : null;
    // (and what a piece shows that the stage is about right now, 4-2's feather while it drifts: pieces/featherPiece.ts guideWants; job 15)
    const keep = this.guideKeep;
    keep.length = 0;
    if (this.pieces.length) piecesGuideWants(this.pieces, keep);
    this.mustSee.length = 0; for (const q of this.pieces) q.mustSee?.(this.mustSee); out.mustSee = this.mustSee;
    out.stand = undefined; this.faces.length = 0; for (const q of this.pieces) { out.stand ??= q.guideStand?.(); q.guideFaces?.(this.faces); } out.faces = this.faces;
    this.w5?.feast?.guideWants(this.player, keep); // (ENG-W5D: the jellies he is coming down on)
    if (shelter || keep.length) {
      for (const b of wantsOut) keep.push(b);
      if (shelter) keep.push(shelter);
      out.wants = keep;
    } else out.wants = wantsOut;
    // (World 5's butlers, their tea, the chairs that hop: what is live never stands under a card, w5Play.ts guideDangers)
    this.guideDangers.length = 0;
    this.w5?.guideDangers(this.guideDangers, p);
    if (this.pieces.length) piecesGuideDangers(this.pieces, this.guideDangers); // (ENG-W6A: rings on the water, and what comes up in them)
    out.dangers = this.guideDangers;
    // (a story panel holding play: her tips wait, and a card up steps aside until it closes: DotGuide.tsx; job 15)
    out.storyPanel = !!this.panelHolding || (!!this.travelLook && !this.travelLook.said) /* [ENG-W6TIDE] */ || !!this.picture /* [ENG-W7DIG] */ || !!this.w5?.quiet; // (ENG-W5H: and while he walks on behind the great flower's light)
    out.hushAll = !!this.w5?.hushAll || this.pieces.some((q) => q.hushes?.()); // (ENG-W5H: and there every card, up or waiting, is let go)
    out.kit = this.kit?.guideThings ?? NO_W5_THINGS;
    out.moments = this.moments;
    out.popups = this.floatingTexts;
    // (3-4's hum: what Dot reads of the light he makes, dotLight.ts; off on every other stage: she is as she always was)
    out.light ??= offLight();
    piecesLight(this.pieces, this.pieceHost, out.light);
    // (a story panel holding play: the guide's Dot is not drawn while its card is up, so she is never over the card, whatever side it
    //  takes or wherever she was. She is in the card's own picture, as the chapter drew her: ENG-42A P11, 4-84 'fall', where she flew
    //  ahead of him and the card came up over her. Her words come from her place, and she says none in a hold)
    if (this.panelHolding || (this.travelLook && !this.travelLook.said) /* [ENG-W6TIDE] */) { out.light.on = true; out.light.held = true; }
    // (ENG-W5D: while she tugs him off a cake the feast draws her at his back, w5FeastLook.ts: no second Dot)
    const sniff = this.w5?.feast?.sniffing;
    if (sniff && sniff.t > 0.2) Object.assign(out.light, { on: true, held: true, x: this.player.x - sniff.dir * SNIFF.at, y: this.player.y - 58 });
    // (3-5's lanterns: Dot will not come into the dark, she waits at the last lantern behind him, by the hum's own place rule)
    if (!out.light.on && this.lanternLit.length) {
      const at = placeOf(this.lanternLit, this.player.x, this.mode.travel === 'left' ? -1 : 1);
      out.light.on = true;
      // (beside his chest in the lantern's light; lifted over his head when he stands at it, as in a hum ring: DOT_LIGHT.ringOver)
      out.light.x = at ? at.x : NaN;
      out.light.y = at ? (Math.abs(at.x - this.player.x) < DOT_LIGHT.clear ? at.y + DOT_LIGHT.ringUp - DOT_LIGHT.ringOver : at.y) : NaN;
    }
    // (a boss's open weak spot, for Dot to keep her bubble off: copied into the view, no new object)
    const bs = this.boss;
    const bd = this.bossDef;
    const ar = this.currentStage.arena;
    const wr = bs && bd && ar && !bs.defeated && weakOpen(bs, bd) ? weakRect(bs, bd, ar.floor) : null;
    out.weakOn = !!wr;
    out.bossX = bs && !bs.defeated ? bs.x : NaN;
    if (wr) {
      out.weakX = wr.x;
      out.weakY = wr.y;
      out.weakW = wr.w;
      out.weakH = wr.h;
    }
    return out;
  }

  /**
   * THE VEIL, filled for this frame (render calls it just before it draws the dark; the light query, lightAt, reads what it leaves): the
   * lights in screen px, the dark's look, and the snapshot `veil`. Moved out of render unchanged (ENG-36Z) so a test with no canvas can fill
   * the same veil the screen shows (fernLamp.test.ts). Returns false when no veil is drawn (everything reads lit)
   */
  private fillVeil(): boolean {
    // (no veil drawn: the light query reads everything as lit)
    this.veil.strength = 0;
    this.veilDraw.lights = null;
    if (this.darkShow <= 0.01) return false;
    {
      const cx0 = this.camera.x;
      const cy0 = this.camera.y;
      const lights: VeilLight[] = [];
      for (const z of this.currentStage.zones ?? []) {
        if (z.kind !== 'dark' || !z.lights || z.x1 < cx0 - 300 || z.x0 > cx0 + this.camera.viewportWidth + 300) continue;
        for (const l of z.lights) {
          // a sleeping glowworm glimmers faintly (something is up there); awake, its light opens out; a clocked one (a spore puff,
          // ADR-004) opens on its own beat, over its warning and its cloud
          const u0 = l.clock ? clockGlow(l.clock, this.gameTime) : l.sleep ? this.glowLit(l.id ?? -1) : 1;
          // (past the border the glowworms' light goes down with the hush: the picture only, never what lights him, hush.ts)
          const u = u0 * (1 - 0.7 * this.hushK);
          lights.push({ x: l.x - cx0, y: l.y - cy0, r: glowHoleR(l.r, u), a: glowHoleA(u) });
        }
      }
      // a woken sky lifts the dark over its roof band: wide soft holes on a grid over the screen's share of it (a dozen at most), and
      // shades the grotto under the band evenly back toward the dark (glowSky.ts skyShade; zoneArt.ts drawDarkness)
      let shade: ReturnType<typeof skyShade> | undefined;
      for (const [z, st] of this.skyWoke) {
        if (st.at === undefined || !z.sky) continue;
        const bloom = skyBloom(this.gameTime - st.at);
        skyHoles(z.sky, bloom, cx0, cy0, this.camera.viewportWidth, this.camera.viewportHeight, lights);
        if (z.sky.x1 > cx0 && z.sky.x0 < cx0 + this.camera.viewportWidth && z.sky.bottom > cy0 && z.sky.top < cy0 + this.camera.viewportHeight) {
          shade = skyShade(z.sky, bloom, cy0);
          // (every standable footing in its box and on screen keeps a light of its own: pooled holes, reused frame to frame)
          shade.keep = this.skyKeep;
          shade.keepN = skyFootings(z.sky, bloom, this.platforms, cx0, cy0, this.camera.viewportWidth, this.camera.viewportHeight, this.skyKeep);
        }
      }
      // a trunk whose top is a floor is a way DOWN (3-1's tower turns at its walls by them, 2 to 8 a roll; R-165.662, Matt: "No way down I
      // could see"): a soft light breathes down the trunk's first stretch under the floor, so the shaft shows going down in the dark
      for (const v of this.wayDownTrunks()) {
        if (v.x < cx0 - 120 || v.x > cx0 + this.camera.viewportWidth + 120 || v.topY < cy0 - 320 || v.topY > cy0 + this.camera.viewportHeight + 80) continue;
        const b = 0.5 + 0.5 * Math.sin(this.gameTime * 2.4 + v.id);
        const len = Math.min(240, v.bottomY - v.topY);
        lights.push({ x: v.x - cx0, y: v.topY + len * 0.3 - cy0, r: 66 + 10 * b, a: 0.55 + 0.3 * b });
        lights.push({ x: v.x - cx0, y: v.topY + len * 0.8 - cy0, r: 56 + 8 * b, a: 0.4 + 0.3 * b });
        // (and its top on the floor, where a down tower draws the snapped trunk top: its teal-lit hollow shows in the dark, w3CapsArt.ts)
        if (this.mode.travel === 'down' && throughFloor(v, this.platforms)) lights.push({ x: v.x - cx0, y: trunkTopBox(v.x, v.topY).holeY - cy0, r: 46 + 6 * b, a: 0.6 + 0.25 * b });
      }
      // (a led little one's crack, once it is home: its light comes on and shows the way on, lead.ts / salamanderArt.ts CRACK)
      for (const q of this.leads) if (q.l.phase === 'home') lights.push({ x: q.row.home - cx0, y: q.row.floor - CRACK.h * 0.5 - cy0, r: CRACK.light });
      // the puzzle kit's glowing things (World 3's mushroom), carried or set down
      for (const l of [...(this.kit?.lights() ?? []), ...(this.kit?.decorLights() ?? [])]) lights.push({ x: l.x - cx0, y: l.y - cy0, r: l.r });
      // every flower and leaf glows a little, so a reward is never lost in the dark
      for (const c of this.collectibles) {
        if (c.collected || (c.type !== 'flower' && c.type !== 'leaf')) continue;
        if (c.x < cx0 - 80 || c.x > cx0 + this.camera.viewportWidth + 80) continue;
        lights.push({ x: c.x - cx0, y: c.y - cy0, r: 62 });
      }
      // (a roof-rail hunter's eye-light is light: railArt.ts railLights)
      if (this.cast?.railers.length) for (const m of this.cast.railers) railLights(m.def, m.s, this.gameTime, cx0, cy0, this.camera.viewportWidth, lights, groundUnder(this.platforms, { x: m.s.x, y: m.s.y + 2, height: 0 }));
      // World 3 has no lantern: Pokey is dim, but steady (a small glow of his own), and the grotto's dark is green-black
      const grotto = this.currentStage.config.worldIndex === 3;
      if (this.watchShadowAt) lights.push({ x: this.watchShadowAt.x - cx0, y: this.player.y - 40 - cy0, r: 150 * this.watchShadowAt.a * 2 });
      // (the pieces' own lights: Dot's carried lamp, pieces/lampPiece.ts; and the faint glow its stretch keeps, never fully black)
      this.pieceVeil.length = 0;
      const cap = this.pieces.length ? piecesVeil(this.pieces, this.pieceHost, this.pieceVeil) : undefined;
      for (const l of this.pieceVeil) lights.push({ ...l, x: l.x - cx0, y: l.y - cy0 });
      const dark0 = grotto ? { heroR: 125, ink: 'rgb(2, 12, 10)', fireflies: false, shade } : this.currentStage.config.worldIndex === 8 ? W8_DARK : undefined;
      const look = this.pieces.find((q) => q.veilLook)?.veilLook; // (ENG-W6LIGHTS: the fireflies' gray night)
      const dark = cap !== undefined ? { ...dark0, ...look, depth: Math.min((dark0 as { depth?: number } | undefined)?.depth ?? 0.9, cap) } : dark0;
      // (the veil as drawn, for the light query: lightAt)
      {
        const v = this.veil;
        const o = (dark ?? {}) as { heroR?: number; ring?: boolean; depth?: number };
        v.lights.length = 0;
        for (const l of lights) v.lights.push(l);
        v.cx0 = cx0;
        v.cy0 = cy0;
        v.t = this.gameTime;
        v.strength = (o.depth ?? 0.9) * this.darkShow;
        heroLight(this.player.x - cx0, this.player.y - 30 - cy0, o.heroR ?? 210, !!o.ring, this.gameTime, v.hero);
        v.recut.length = 0;
        v.shade = undefined;
        if (shade && shade.a > 0.01 && shade.y < this.camera.viewportHeight) {
          v.recut.push(v.hero);
          const keep = shade.keep;
          if (keep) for (let i = 0; i < (shade.keepN ?? keep.length); i++) v.recut.push({ x: keep[i].x, y: keep[i].y, r: keep[i].r, a: keep[i].a ?? 0.6, still: true });
          v.shade = { y: shade.y, a: shade.a, edge: VEIL_SHADE_EDGE, recut: v.recut };
        }
      }
      this.veilDraw.lights = lights;
      this.veilDraw.dark = dark;
    }
    return true;
  }

  /** THE LIGHT QUERY (PieceHost.lightAt, lightField.ts): how lit the world point (x, y) is in the veil last drawn, 0..1 */
  lightAt(x: number, y: number): number {
    const v = this.veil;
    if (v.strength <= 0) return 1;
    return veilLightAt(x - v.cx0, y - v.cy0, v.lights, v.strength, v.t, v.shade, v.hero);
  }

  /** is it safe to stop the stage for a card right now? (lessons.ts cardSafe) */
  /** `swinging`: a swinging vine counts as holding on (for the swing's own lesson) */
  private safeToStop(swinging = false): boolean {
    const p = this.player;
    let foeDx = Infinity;
    let foeDy = Infinity;
    for (const e of this.enemies) {
      if (e.defeated) continue;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      if (Math.abs(dy) < 400 && Math.abs(dx) < Math.abs(foeDx)) {
        foeDx = dx;
        foeDy = dy;
      }
    }
    let hazard = Infinity;
    for (const h of this.hazards) hazard = Math.min(hazard, Math.hypot(h.x - p.x, h.y - p.y));
    // World 4's falling rocks: one warning or falling just above him
    for (const r of this.proto?.w4?.rocks ?? []) {
      if (Math.abs(r.x - p.x) > 140) continue;
      const ph = rockAt(r, this.gameTime).phase;
      if (ph === 'warn' || ph === 'fall') hazard = 0;
    }
    // standing on a branch that has started to crumble
    if (p.grounded) {
      for (const pl of this.platforms) {
        if (pl.type === 'fragile' && pl.fragileTimer !== undefined && !pl.broken && p.x >= pl.x - 4 && p.x <= pl.x + pl.width + 4 && Math.abs(p.y - pl.y) < 6) hazard = 0;
      }
    }
    return cardSafe({
      grounded: p.grounded && Math.abs(p.vy) < 1,
      holding: ((p.climbing || !!p.hanging) && !p.isVineSwinging) || (swinging && !!p.isVineSwinging),
      hurt: p.invincibleTimer > 0,
      foeDx,
      foeDy,
      hazard,
    });
  }

  /** the touch jump help in force: only for the Screen gestures (the keyboard, a pad and the on-screen Pad keep their own exact feel) */
  private touchHelp(): 'off' | 'keep' | 'forward' {
    return this.input.source === 'gesture' ? jumpHelp() : 'off';
  }

  /** he has just jumped (`second`: double jumped). A plain jump is as it always was; a second jump taken with nothing steering pushes forward the way he faces, except where a drift would hurt (the climbing and boss stages) */
  /** ENG-SWIM: the view's y of the ground or the water at a view x (scenery.ts setWeatherFloor; made once, never a closure a frame) */
  private readonly openAirTop = (x: number): number => (this.nightPiece ? -Infinity : this.openW ? this.openW.airTop(this.camera.x + x) - this.camera.y : Infinity);
  /** ENG-LIGHT: the hour of a level where it turns as he goes (hourRow.ts), a step a frame drawn, by the game's own clock */
  private hourSt: (HourState & { t: number }) | null = null;
  /** SCOUT-W6: ... or at a moment, once and for good (hourRow.ts HourOut): a put-back leaves it as it is, only a level built anew begins again */
  private outSt: (OutState & { t: number }) | null = null;
  private turnHourOut(world: number): void {
    const out = this.currentStage.hourOut!, was = this.outSt ?? { ...newOut(), t: this.gameTime }, own = stageBackdropStem(this.currentStage.config.id)!;
    const st = stepOut(out, was, this.player.y, Math.max(0, Math.min(0.1, this.gameTime - was.t))), k = outShown(st.k), done = st.k >= 1;
    this.outSt = { ...st, t: this.gameTime };
    setHourShown(mixHours(own, out.set, k));
    // (the new one's strips are asked for when he reaches the bottom, and the first ones let go when it is over)
    setWholeBackdrop(world, done ? out.set : own, st.been && !done ? out.set : null, k, done);
  }
  private turnHour(world: number): void {
    if (this.currentStage.hourOut) return this.turnHourOut(world);
    // (ENG-W5T: or when a piece says so: 8-1's last sun)
    for (const q of this.pieces) { const h = q.hourBy?.(), own = h && stageBackdropStem(this.currentStage.config.id); if (h && own) laterSets([h.set]); if (h && own) return setWholeBackdrop(world, h.k >= 1 ? h.set : own, h.near && h.k < 1 ? h.set : null, h.k, h.k >= 1, h.lit); }
    const row = this.currentStage.hours, was = this.hourSt;
    if (!row) return;
    const st = was ? stepHour(row, was, this.player.x, Math.max(0, Math.min(0.1, this.gameTime - was.t))) : newHour(row, this.player.x), p = row[st.pair], q = st.two ? row[st.pair + 1] : null;
    this.hourSt = { ...st, t: this.gameTime };
    setHourShown(hourOf(row, st.s));
    setHourBackdrop(world, row[0].set, p.set, p.x, q?.set ?? null, q?.x ?? null, Math.max(0, Math.min(1, st.s - st.pair)));
  }
  /** ENG-LIGHT: how far what hangs at a view x is drawn up out of the picture (life.ts setHangLift) */
  private readonly openHang = (x: number, half: number): number => (this.openW ? this.openW.hangLift(this.camera.x + x, half, this.camera.y + this.camera.viewportHeight) : 0);
  /** ENG-W6LIGHTS: the stage's fireflies are its own (pieces/firefliesPiece.ts): none of the weather's float about among them */
  /** what the pieces paint over the backdrop, whole and solid (StagePiece.covers), this frame */
  private solidWater(): WaterCover[] {
    this.waterCovers.length = 0;
    for (const q of this.pieces) q.covers?.(this.pieceHost, this.waterCovers);
    return this.waterCovers;
  }
  private readonly waterCovers: WaterCover[] = [];
  /** how far down a piece hangs solid before the backdrop from the view's top (world y), or -Infinity */
  private solidRoof(): number {
    let y = -Infinity;
    for (const q of this.pieces) y = Math.max(y, q.coversTo?.(this.pieceHost) ?? -Infinity);
    return y;
  }
  private readonly litAt = (x: number, y: number): number => this.lightAt(x, y);
  private get nightPiece(): boolean { return this.pieces.some((q) => q.veilLook?.fireflies === false); }
  /** ENG-SWIM: the stage's open water (openWater.ts, its running piece), or none */
  private openW: OpenWaterPiece | null = null;
  private heatP: HeatPiece | null = null; // (ENG-W9HEAT)
  /** a liana the ink's own piece draws (pieces/strokePiece.ts) */
  private ownLiana(v: Vine): boolean { return !!this.currentStage.stroke && v.vineType === 'swing_liana' && !v.line; }
  private stroke: import('./pieces/strokePiece.ts').StrokePiece | null = null; // (ENG-W6STROKE)
  /** ENG-W6BASKET: the stage's baskets and the otters who look (pieces/basketPiece.ts), or none */
  private basket: BasketPiece | null = null;
  /** ENG-W6BASKET: the stage's plank walks (pieces/plankPiece.ts), or none */
  private planks: PlankPiece | null = null;
  /** the calm water at x he may swim in: a puzzle room's (6-7's well), or the stage's own open water */
  private swimWater(x: number): CalmPool | undefined {
    // [ENG-W6TIDE] (a channel in the air: well under its bed he is under it, not in it)
    const w = this.openW?.pool(x, !!this.player.swim || this.openW.wet), over = !!w && this.player.y > w.bottomY + 60;
    return poolAt(this.calmPools(), x) ?? (over ? undefined : w); // (ENG-W6A: a swimmer, or one who leapt out of it, swims in gray too, for the second it gives him)
  }
  /** [ENG-W6TIDE] a flag marked `swim` (direct/lay.ts): it stands at the top of the water he is in, and he passes under it, at any depth, swimming or on a floor there */
  private swimsUnder(cp: { x: number; y: number }): boolean {
    const p = this.player, w = this.swimWater(p.x);
    return !!w && p.y > w.surfaceY && p.y < w.bottomY + 8 && cp.y > w.surfaceY - 150 && cp.y < w.surfaceY + 40;
  }
  /** the calm water of this stage (swim.ts): today, the water a puzzle room's raft floats in (6-7's well) */
  private calmPools(): CalmPool[] {
    return kitPools(this.kit, this.platforms);
  }

  /**
   * One frame in calm water (swim.ts swimStep): the thumb swims him left and right, down dives, a flick up leaps out, moving into a bank
   * climbs out onto it. False (and he is out of the water) when there is no water deep enough under him any more: it drained.
   */
  private swimMove(dt: number): boolean {
    const p = this.player;
    const w = this.swimWater(p.x);
    if (!w || !deepEnough(w)) {
      p.swim = undefined;
      return false;
    }
    const inp = this.input.state;
    const steer = this.inputGrace > 0 ? 0 : inp.left ? -1 : inp.right ? 1 : 0;
    const from = { x: p.x, y: p.y };
    const r = swimStep(p, this.swimSt, w, { steer, down: inp.down, jump: inp.jumpPressed }, dt, this.platforms);
    // (soft mud digs under water too: he holds his height at it, never slides up its face as up a bank; softMud.ts, ENG-W6MUD)
    if (r.kind === 'swim' && w.feel) for (const plat of this.platforms) if (plat.mud && !plat.broken) {
      const push = swimPush(p, this.swimSt.nose ?? SWIM.half, steer, inp.down, SWIM_BODY, plat, !!plat.mud.plug);
      if (push === 0) continue;
      plat.mud.push = push; plat.mud.wet = true;
      if (push !== 2) { p.y = from.y; p.vy = 0; }
    }
    p.grounded = false;
    p.ducking = false;
    p.isDoubleJumping = false;
    p.somersaultAngle = 0;
    if (r.kind === 'leap') {
      // a full leap out (a quick thumb never cuts it short), and one more flick in the air
      inp.jumpPressed = false;
      p.swim = undefined;
      p.jumpsLeft = 1;
      this.launched = true;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      p.squashX = 0.82;
      p.squashY = 1.28;
      this.takeOff(false);
      sound.playJump();
      if (!w.feel) this.spawnWaterSplash(p.x, w.surfaceY);
      else {
        // (ENG-SWIM: a little dolphin: over in an arc, a second jump to spare; again and again on the spot, a bigger splash each time)
        p.leapt = 0;
        this.waterDid('leap');
        this.openW?.ring(p.x, w.surfaceY, this.gameTime, 1.5 + 0.4 * (this.swimSt.leaps ?? 1));
        this.openSplash(p.x, w.surfaceY, this.swimSt.leaps ?? 1);
        if ((this.swimSt.leaps ?? 1) > 1) sound.playSplash(1);
      }
    } else if (r.kind === 'out') {
      // up onto the bank he swam into
      p.swim = undefined;
      p.grounded = true;
      p.jumpsLeft = 2;
      p.squashX = 1.12;
      p.squashY = 0.88;
      sound.playTreeClimb();
      // (ENG-SWIM: drawn easing up onto it, never snapped there)
      if (w.feel) {
        carrySettle(this.vineSettle, p.x - from.x, p.y - from.y);
        this.openW?.burst(from.x, w.surfaceY, this.gameTime, 7, 190);
      } else this.spawnWaterSplash(p.x - p.facing * 24, w.surfaceY);
    } else {
      const first = p.swim?.first !== undefined && this.swimSt.firstLeft > 0 ? (w.feel?.surprise ?? SWIM.firstFor) - this.swimSt.firstLeft : undefined;
      p.swim = { surfaceY: w.surfaceY, under: underOf(w, p.y), ...(first !== undefined ? { first } : {}), ...(w.feel ? { open: this.openNow(w, p.swim?.open?.back ?? 0, dt) } : {}) };
      if (w.feel) {
        if ((this.swimSt.strokes ?? 0) >= 2) this.waterDid('swim');
        if (inp.down && p.swim.under > 0.9) this.waterDid('dive');
      }
    }
    return true;
  }

  /** ENG-SWIM: how he lies in open water now, for the drawing: his stroke, how far over onto his back he has turned (eased), a kick up */
  private openNow(w: CalmPool, back: number, dt: number): { stroke?: number; back: number; kick: boolean } {
    const s = this.swimSt, F = w.feel!, p = this.player;
    const want = (s.idle ?? 0) > F.restAfter && Math.abs(p.vx) < 90 && underOf(w, p.y) < 0.3 ? 1 : 0;
    return { ...(s.stroke !== undefined ? { stroke: s.stroke / F.every } : {}), back: Math.max(0, Math.min(1, back + (want ? 2.2 : -5) * dt)), kick: s.kick !== undefined };
  }

  /**
   * Into calm water and out of it, after the frame's moving: falling (or set down) into water deep enough, hands free, he swims; standing
   * on something, climbing, or holding something heavy, he is out. The first time a stage, the first-swim moment and Dot's lines.
   */
  private swimCheck(dt: number) {
    const p = this.player;
    while (this.swimLines.length && this.gameTime >= this.swimLines[0].at) {
      const l = this.swimLines.shift()!;
      this.guide(l.text, l.s);
    }
    // the camera eases in on him in the water (further for the first-swim moment), and back out on land
    const want = p.swim && !p.swim.open ? (p.swim.first !== undefined ? SWIM_CAM.first : SWIM_CAM.swim) : 1; // (open water: the usual view, he is quick in it)
    const was = this.swimZoom;
    this.swimZoom += (want - this.swimZoom) * Math.min(1, dt * SWIM_CAM.ease);
    if (Math.abs(want - this.swimZoom) < 0.002) this.swimZoom = want;
    if (this.swimZoom !== was) this.applyZoom();
    const busy = p.climbing || !!p.hanging || !!p.isVineSwinging || !!this.kit?.holding || this.isGameOver;
    if (p.swim) {
      if (busy || p.grounded) p.swim = undefined;
      return;
    }
    // (ENG-SWIM: a leap out of open water is over once he is down, holds on, jumps again or opens the leaf)
    if (p.leapt !== undefined) p.leapt = p.grounded || busy || p.isDoubleJumping || this.glide.on || p.punching || p.kicking ? undefined : p.leapt + dt;
    const w = this.swimWater(p.x);
    if (!startsSwim(w, p.y, p.vy, busy)) return;
    if (w.feel) {
      if (depthAt(w, p.x, this.platforms) >= SWIM.minDepth) this.openIn(w, w.feel);
      return;
    }
    const first = !this.swamYet;
    this.swamYet = true;
    p.vy *= SWIM.splash;
    // (the first time he all but stops where he splashed in: the moment plays on the spot)
    p.vx *= first ? 0.15 : 0.5;
    p.grounded = false;
    this.swimSt = { diveT: 0, firstLeft: first ? SWIM.firstFor : 0 };
    p.swim = { surfaceY: w.surfaceY, under: underOf(w, p.y), ...(first ? { first: 0 } : {}) };
    this.spawnWaterSplash(p.x, w.surfaceY);
    sound.playWhoosh();
    recorder.event('swim', Math.round(p.x));
    if (first) {
      // the moment: a big splash, a beat under it, then the flail turns into the grin (heroSwim.ts), and his line after the beat
      this.spawnWaterSplash(p.x - 18, w.surfaceY);
      this.spawnWaterSplash(p.x + 18, w.surfaceY);
      this.camera.trauma = Math.min(1, this.camera.trauma + 0.18);
      this.swimLines = [
        { at: this.gameTime + SWIM.firstLine, text: SWIM_LINES.first, s: SWIM_FIRST_LINE },
        { at: this.gameTime + SWIM.firstLine + SWIM_FIRST_LINE, text: SWIM_LINES.out, s: 3.5 },
      ];
    }
  }

  /** ENG-SWIM: the splash in open water: the painted crown, and clear drops thrown up (`k` 1 to 3: a bigger one) */
  private openSplash(x: number, y: number, k: number) {
    this.openW?.crown(x, y, this.gameTime, 76 + 26 * k);
    this.openW?.burst(x, y, this.gameTime, 6 + 5 * k, 230 + 70 * k);
  }

  /** ENG-SWIM: he has just done what a water line, or one of the Claw's, teaches (Say.does): the line goes if it is up, and is never said if it was still to come */
  private waterDid(what: NonNullable<import('./protoStage.ts').StageHint['does']>) {
    for (const h of this.proto?.hints ?? []) {
      if (h.does !== what || h.done) continue;
      h.done = true;
      if (!h.shown) { h.shown = true; continue; }
      if (this.stageHint?.text === h.text) this.stageHint = null;
      this.callbacks.onGuide?.(h.text, 0, true);
    }
  }

  /** ENG-SWIM: into open water: his speed kept, a plunge as deep as his fall, the first time a stage his surprise (never taking the thumb) */
  private openIn(w: CalmPool, F: NonNullable<CalmPool['feel']>) {
    const p = this.player, first = !this.swamYet;
    this.swamYet = true;
    const hard = p.vy;
    p.vy = Math.min(F.plunge, p.vy * F.splash);
    p.vx *= F.keep;
    p.grounded = false;
    p.leapt = undefined;
    p.jumpsLeft = 2;
    p.isDoubleJumping = false;
    this.swimSt = { diveT: 0, firstLeft: first ? F.surprise : 0, leaps: this.swimSt.leaps, inFor: 0, strokes: this.swimSt.strokes };
    p.swim = { surfaceY: w.surfaceY, under: underOf(w, p.y), ...(first ? { first: 0 } : {}), open: { back: 0, kick: false } };
    if (hard > 200) this.openSplash(p.x, w.surfaceY, hard > 520 ? 2 : 1);
    this.openW?.ring(p.x, w.surfaceY, this.gameTime, hard > 200 ? 2.2 : 1.4);
    sound.playSplash(hard > 260 ? 1 : 2);
    if (first) recorder.event('swim', Math.round(p.x));
  }

  /** the calm water: behind him (`front` false) or its veil in front of him, with the ring round him and his bubbles */
  private drawCalmWater(ctx: CanvasRenderingContext2D, front: boolean) {
    const p = this.player;
    for (const w of this.calmPools()) {
      if (w.x1 < this.camera.x - 40 || w.x0 > this.camera.x + this.camera.viewportWidth + 40) continue;
      const mine = p.swim && p.x > w.x0 && p.x < w.x1;
      const who = mine ? { x: p.x, headY: swimHeadY(p), under: p.swim!.under, stroke: Math.min(1, Math.abs(p.vx) / SWIM.speed) } : undefined;
      const drew = front ? drawCalmWaterFront(ctx, w, this.gameTime, who) : drawCalmWaterBack(ctx, w, this.gameTime);
      if (!drew) drawCalmWaterPlain(ctx, w, front);
    }
  }

  /** this frame, the drawn step back at a ledge's end (edgeOffset): applied to where he is drawn, p.drawDx */
  private edgeTarget = 0;
  /**
   * He stands still with his middle past the end of the platform under him, and nothing at that height carries on beyond it: how far to
   * DRAW him back from where he stands (px, - toward the left), so his middle shows EDGE.inset inside the end and at most about a quarter
   * of him over the air (QA, 2-6, 2026-10-29: "he stands in the air"); 0 otherwise. Only the picture moves: his footing, every jump from
   * that edge, coyote time and the landing forgiveness are exactly as before (moving him back cost 4-4 a liana jump, w4RealReach).
   */
  private edgeOffset(): number {
    const p = this.player;
    if (!p.grounded || p.climbing || p.hanging || p.isVineSwinging || p.ducking || p.pushing) return 0;
    const plat = this.platforms.find((q) => q.id === this.standingOnId);
    if (!plat || plat.type === 'drift' || plat.width < EDGE.inset * 2 + 8) return 0;
    const carriesOn = (x: number) => this.platforms.some((q) => q !== plat && !q.broken && Math.abs(q.y - plat.y) <= 3 && x >= q.x && x <= q.x + q.width);
    const r = plat.x + plat.width;
    if (p.x > r - EDGE.inset && !carriesOn(r + 2)) return r - EDGE.inset - p.x;
    if (p.x < plat.x + EDGE.inset && !carriesOn(plat.x - 2)) return plat.x + EDGE.inset - p.x;
    return 0;
  }

  /** a pickup riding a carrier, out of sight with it (its log under a bank) or its carrier gone */
  private riderHidden(c: Collectible): boolean {
    return rideHidden(c, this.riders?.list.find((r) => r.c === c)?.plat ?? this.platforms.find((q) => q.id === c.rides?.id));
  }

  /**
   * THE ROCK UNDER A RUN (mossBody.ts; ENG-MOSSBODY): his body held out of each run's side faces, as drawn, as out of a wall: pushed back
   * to the face, his speed into it stopped. Not while he rides the moss (the slide is his ground), climbs, hangs or swings (as the walls).
   * Coming down past a lip's corner already partly over the rock (thrown slowly off it), what he overlaps then may only shrink (mossGrace):
   * he slides down the corner as the undercut falls away, never snapped sideways off it, and never further in. His middle deeper in the
   * rock than half his width is the moss surface's business (over the run), not a face's.
   */
  private mossBodyHold(prevFeet: number) {
    const p = this.player;
    if (this.mossRide || p.climbing || p.isVineSwinging || p.hanging) { this.mossGrace = null; return; }
    // (his body from his head to his feet, where they were at the frame's start and where the fall has put them now: a floor sets his
    //  feet back on its top after this, and the face he stands against there is the one held out)
    const half = 19, top = Math.min(p.y, prevFeet) - p.height, feet = Math.max(p.y, prevFeet);
    let grace: { face: number; ov: number } | null = null;
    for (let i = 0; i < this.mossFaceList.length; i++) {
      const f = this.mossFaceList[i];
      if (Math.abs(p.x - f.x) > half + 140) continue;
      const F = mossFaceOut(f, top, feet);
      if (F === null || (p.x - F) * f.out < -half) continue;
      const ov = mossFaceIn(f, p.x, half, top, feet);
      if (ov <= 0) continue;
      // (what he may keep: the overlap he came down past the corner with, shrinking only, his middle never over the rock (half of him at
      //  most); none if he walked, fell or jumped into it)
      const was = this.mossGrace?.face === i ? this.mossGrace.ov : prevFeet < f.y + MOSS.step ? Math.min(ov, half) : 0;
      const keep = Math.min(was, ov);
      if (keep > 0) grace = { face: i, ov: keep };
      if (ov > keep) {
        // (out of the run, but never into a rock beside it: in the gap between the two, too narrow for him, it set him 40 px into the rock and he fell down through it, 4-7. ENG-BOTS2, 12-27)
        let to = p.x + f.out * (ov - keep);
        for (const q of this.platforms) if (q.type === 'solid' && !q.broken && q.height >= WALL_H && blockBeside(p.y, p.height, q)) {
          if (f.out > 0 && p.x + half <= q.x + 2 && to + half > q.x) to = Math.max(p.x, q.x - half);
          else if (f.out < 0 && p.x - half >= q.x + q.width - 2 && to - half < q.x + q.width) to = Math.min(p.x, q.x + q.width + half);
        }
        p.x = to;
        if (p.vx * f.out < 0) p.vx = 0;
      }
    }
    this.mossGrace = grace;
  }

  /**
   * PUT BACK ON A RUN (a flag on the moss, mossSlide.ts mossFlagRide; ENG-MOSSBODY job 4): every put-back ends the slide he was on; put
   * back where a run's surface is (a flag laid on a run, with no floor there), he comes back RIDING it at the speed a ride from the run's
   * top has at that point, so a crest or a lip after it throws him as it does on the way down; held at the flag while the iris opens
   * (mossFrame). Nowhere the ride never reaches on the moss (the level check refuses a flag there): he is left to land on it as before.
   */
  private mossPutBack() {
    const p = this.player;
    this.mossHeld = false;
    this.mossRide = null;
    this.mossGrace = null;
    this.mossStuck = 0;
    this.mossCarry = false;
    this.mossThrowVy = 0;
    p.sliding = undefined;
    p.flung = undefined;
    if (!this.mossPaths.length || this.platforms.some((q) => !q.broken && p.x >= q.x && p.x <= q.x + q.width && Math.abs(q.y - p.y) < 6)) return;
    for (let i = 0; i < this.mossPaths.length; i++) {
      const m = this.mossPaths[i];
      if (p.x < m.x0 || p.x > m.x1 || Math.abs(mossAt(m, mossS(m, p.x)).y - p.y) > 6) continue;
      const f = mossFlagRide(m, p.x, this.easy);
      if (!f) continue;
      const at = mossAt(m, f.s);
      this.mossRide = { run: i, s: f.s, v: f.v };
      p.x = at.x;
      p.y = at.y;
      p.vx = f.v * Math.cos(at.a);
      p.vy = f.v * Math.sin(at.a);
      p.grounded = true;
      p.sliding = at.a;
      if (Math.abs(f.v) > 20) p.facing = f.v > 0 ? 1 : -1;
      this.standingOnId = -1;
      this.mossHeld = true;
      return;
    }
  }

  /** he is still where his ride on the moss says (nothing else moved him: a respawn, a climb, a piece's carry ends the ride) */
  private mossRideHere(): boolean {
    const p = this.player, r = this.mossRide!;
    if (p.climbing || p.hanging || p.isVineSwinging) return false;
    const at = mossAt(this.mossPaths[r.run], r.s);
    return Math.abs(p.x - at.x) < 3 && Math.abs(p.y - at.y) < 3;
  }

  /** one frame on the moss (mossSlide.ts mossStep): a jump off its face, or the slide; thrown at a crest or a lip, handed to the ground */
  private mossFrame(dt: number) {
    const p = this.player, r = this.mossRide!;
    p.ducking = false;
    this.edgeTarget = 0;
    // (put back at a flag on the run: held there, his speed kept, while the iris opens, so he is seen at his flag before he goes; at
    //  the ride's speed he was 270 px down the slope before the screen had opened, mossPutBack)
    if (this.mossHeld) {
      if (this.irisOpen > 0) {
        const at = mossAt(this.mossPaths[r.run], r.s);
        p.x = at.x;
        p.y = at.y;
        p.vx = 0;
        p.vy = 0;
        this.jumpBufferTimer = 0;
        return;
      }
      this.mossHeld = false;
    }
    if (this.jumpBufferTimer > 0) this.jumpBufferTimer -= dt;
    if (this.input.state.jumpPressed || this.jumpBufferTimer > 0) {
      const j = mossJump(this.mossPaths, r, PHYS.jumpV * drowsyJump(this.drowsy) * this.dragJump);
      this.mossRide = null;
      p.grounded = true;
      this.groundJump();
      p.vx = j.vx;
      p.vy = j.vy;
      this.mossCarry = true;
      this.mossThrowVy = Math.min(0, r.v * Math.sin(mossAt(this.mossPaths[r.run], r.s).a));
      p.sliding = undefined;
      return;
    }
    const steer = this.inputGrace > 0 ? 0 : this.input.state.left ? -1 : this.input.state.right ? 1 : 0;
    const o = mossStep(this.mossPaths, r, { dir: steer, easy: this.easy }, dt);
    // (coyote time as on any ground: a jump pressed a moment after a lip has thrown him still leaves as a jump)
    this.coyoteTimer = this.forgive.coyote + 0.001;
    this.lipY = p.y;
    if (o.kind === 'on') {
      // (stopped in a valley, rising both ways: no way on; after MOSS.stuck he is set back to the last flag, nothing lost: ruling (A))
      if (r.v === 0 && mossValley(this.mossPaths[r.run], r.s)) {
        this.mossStuck += dt;
        if (this.mossStuck >= MOSS.stuck) {
          this.mossSetBack();
          return;
        }
      } else this.mossStuck = 0;
      const at = mossAt(this.mossPaths[r.run], r.s);
      p.x = at.x;
      p.y = at.y;
      p.vx = r.v * Math.cos(at.a);
      p.vy = r.v * Math.sin(at.a);
      if (Math.abs(r.v) > 20) p.facing = r.v > 0 ? 1 : -1;
      return;
    }
    this.mossRide = null;
    p.sliding = undefined;
    p.x = o.x;
    p.y = o.y;
    p.vx = o.vx;
    // (left the moss this frame, thrown or handed to the floor at a ground end: the moss is not to catch him back on the spot. A ground
    //  end's floor may lie a hair off the end's height (mossFaults allows 1 px); caught back there, he froze at the end, ENG-MOSSEND)
    this.mossThrown = true;
    if (o.kind === 'air') {
      // (thrown: a lip's arc; a jump a moment after is still a jump off the ground, coyote time, and the slide's speed carries)
      p.vy = o.vy;
      p.grounded = false;
      this.mossCarry = true;
      this.mossThrowVy = Math.min(0, o.vy);
      p.flung = true;
    } else p.vy = 0;
  }

  /** stuck in a valley of the moss: back to the last flag with nothing lost (a soft fall's set-back); Dot's warn line the first time */
  private mossSetBack() {
    this.mossRide = null;
    this.mossStuck = 0;
    this.player.sliding = undefined;
    this.player.flung = undefined;
    this.lanternSetBack(this.checkpoint.x, this.checkpoint.y, 'loss');
    if (!this.mossSetBackSaid) {
      this.mossSetBackSaid = true;
      this.guide(MOSS_SETBACK_LINE, TIP_SAY_S, WARN_LINE);
    }
  }

  /** on the moss after the floors: he stands on it (grounded, both jumps back); `land` how far his feet fell this frame if he just landed */
  private mossHold(land: number) {
    const p = this.player, r = this.mossRide!;
    const at = mossAt(this.mossPaths[r.run], r.s);
    p.x = at.x;
    p.y = at.y;
    p.vx = r.v * Math.cos(at.a);
    p.vy = r.v * Math.sin(at.a);
    p.grounded = true;
    p.jumpsLeft = 2;
    p.isDoubleJumping = false;
    p.somersaultAngle = 0;
    p.sliding = at.a;
    this.standingOnId = -1;
    if (land > 260 / 30) this.spawnJumpDust(p.x, p.y, land * 30);
  }

  /** The one ground take-off: a press on the ground or in coyote time, and a press buffered before landing (audit A-04: the buffered
   *  path had its own copy that left at the full jump, ignoring a web's drag and a spore cloud's drowsiness). */
  private groundJump() {
    const p = this.player;
    p.flung = undefined;
    // (the fog decides at the take-off, as the run code does for a press on the ground: a buffered jump leaves on the landing frame,
    // before that code sees him grounded, so without this it kept the awake flag of the flight that brought him down)
    if (p.grounded) this.flightClear = this.drowsy <= 0;
    p.vy = -PHYS.jumpV * drowsyJump(this.drowsy) * this.dragJump;
    // (the one carry rule, ride.ts RIDE.keep: a jump off anything that carries him keeps its sideways speed, so a hop off a drifting log
    // flies on with the log, never dropped dead behind it; still ground carries nothing. Taken once, at the take-off)
    if (p.grounded && this.carryVx) p.vx += this.carryVx * RIDE.keep.x;
    // (World 5's tray on a rail runs later in the step, so it says itself how fast. It is the way over, not a run-up: what it gives is the least he goes by, never added to his run, or a leap off its front passes the whole ride)
    else if (p.grounded && this.w5?.railVx) p.vx = railLaunch(p.vx, this.w5.railVx * RIDE.keep.x);
    if (p.grounded) this.lipY = p.y;
    this.lipJumpY = this.lipY;
    p.grounded = false;
    p.jumpsLeft = 1;
    p.isDoubleJumping = false;
    p.somersaultAngle = 0;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.input.state.jumpPressed = false;
    p.squashX = 0.82;
    p.squashY = 1.28;
    this.takeOff(false);
    sound.playJump();
    this.spawnJumpDust(p.x, p.y);
  }

  /** [ENG-W5F] when a flick of his last made a jump (game time; PieceHost.flicked) */
  private flickedAt = -9;
  private takeOff(second: boolean) {
    this.flickedAt = this.gameTime; // [ENG-W5F]
    // (a touch or Pad jump's minimum hold counts from now, in game time: CT-12)
    (this.input as { noteTakeOff?: () => void }).noteTakeOff?.();
    const help = this.touchHelp();
    const inp = this.input.state;
    const steer = this.inputGrace > 0 ? 0 : inp.left ? -1 : inp.right ? 1 : 0;
    // a standing flick that leaned 35 degrees or more carries him that way at LEAN_SPEED of a run, Jump help or not (Matt, 2026-10-29,
    // polish report CT-27: it went straight up and down)
    const slant = this.input.source === 'gesture' && !second && steer === 0 ? inp.jumpSlant ?? 0 : 0;
    // (a second jump with nothing steering keeps a carry the first set going, a step or face carry (below, and the wall carry in the
    // frame), whatever the Jump help: so a double flick into a tall stump still lands on it)
    const carry = second && steer === 0 && this.airDrive.drive !== 0 ? { ...this.airDrive } : null;
    if (help === 'off') {
      if (!second) this.airDrive = newAirDrive();
    } else {
      const kind = this.currentStage.config.objectiveType;
      airTakeOff(this.airDrive, steer, this.player.facing, second, help === 'forward' && kind !== 'ascent' && kind !== 'boss_lair');
      if (carry && this.airDrive.drive === 0) this.airDrive = carry;
    }
    // A second flick with nothing steering, beside a face the second jump climbs, carries him onto it, every touch setting (Matt,
    // 2026-10-30: no stage may need On + forward). One thumb lifts to flick, so at one of World 5's tall stumps the pair went straight up
    // and down beside it; this is aimed at that face only, not the forward push On + forward gives every second jump.
    if (second && steer === 0 && this.airDrive.drive === 0 && this.stepHelp && this.input.source === 'gesture') {
      const face: -1 | 1 = this.player.facing >= 0 ? 1 : -1;
      const q = this.faceBeside(face);
      if (q) {
        this.airDrive = { drive: face, lean: true, ...this.narrowTop(q, face) };
      }
    }
    // World 5: a plain flick up with the thumb off the glass, standing right at a step one jump climbs, lands on it. One thumb lifts
    // to flick, so he jumped straight up beside the step and came down where he began: in the soft pits' dips QA's one-thumb player
    // stayed stuck, and only an up-and-right flick now and then got out (v198, 2026-10-26). A one-step ledge takes one ordinary jump.
    // (every touch jump, Jump help or not: it fixes that misread, it is not an extra; Matt, 2026-10-30: the options start off)
    if (!second && steer === 0 && this.stepHelp && this.input.source === 'gesture') {
      const lean = inp.jumpLean ?? 0;
      const face: -1 | 1 = this.player.facing >= 0 ? 1 : -1;
      // (the way the flick leaned first; then, with no step that way, the way he faces. A thumb's flick leans 20 to 40 degrees either
      // way by chance, and one that leaned away from the step he faced went straight up and down: QA's sideways player, v198, at every
      // soft pit's lip, one try in two)
      const dir = lean !== 0 && this.stepAt(lean) ? lean : face;
      const q = this.stepAt(dir);
      if (q) {
        this.airDrive = { drive: dir, lean: true, ...this.narrowTop(q, dir) };
        this.player.facing = dir;
      }
    }
    if (slant) {
      this.airDrive = { drive: slant, lean: true };
      this.player.facing = slant;
    }
  }

  /** in the air: a face on the `dir` side, within FACE_NEAR of him, whose top is above his feet and within a second jump's reach */
  private faceBeside(dir: -1 | 1): Platform | null {
    const p = this.player;
    for (const q of this.platforms) {
      if (q.type !== 'solid' || q.broken || q.height < WALL_H) continue;
      const near = dir > 0 ? q.x - (p.x + 19) : p.x - 19 - (q.x + q.width);
      if (near < -2 || near > FACE_NEAR) continue;
      const rise = p.y - q.y;
      if (rise > 0 && rise <= DOUBLE_RISE && q.y + q.height >= p.y - 12) return q;
    }
    return null;
  }

  /** a step one plain jump climbs (STEP_UP), right against him on the `dir` side, standing on the ground */
  private stepAt(dir: -1 | 1): Platform | null {
    const p = this.player;
    for (const q of this.platforms) {
      if (q.type !== 'solid' || q.broken || q.height < WALL_H) continue;
      const near = dir > 0 ? q.x - (p.x + 19) : p.x - 19 - (q.x + q.width);
      if (near < -2 || near > STEP_UP.near) continue;
      const rise = p.y - q.y;
      if (rise >= STEP_UP.min && rise <= STEP_UP.max && q.y + q.height >= p.y - 12) return q;
    }
    return null;
  }

  /**
   * World 5's furniture has narrow tops: a chair's back, a settee's arm (30 px). The flick's push flew him clean over one and into the gap past it (5-2's
   * settee, x 8,808: a heart; the lead, 12-23). Where the top he is carried onto (with whatever joins on to it at its height) is shorter than that flight,
   * the push ends over it: its middle, or no more than NARROW.in past its face. {} on a long one, and one with a higher face behind it: as it was
   */
  private narrowTop(q: Platform, dir: -1 | 1): { to?: number } {
    if (!this.w5) return {};
    let x0 = q.x, x1 = q.x + q.width;
    for (let more = true; more; ) {
      more = false;
      for (const r of this.platforms) if (!r.broken && r.type !== 'fragile' && Math.abs(r.y - q.y) <= 8 && r.x <= x1 + 2 && r.x + r.width >= x0 - 2 && (r.x < x0 || r.x + r.width > x1)) { x0 = Math.min(x0, r.x); x1 = Math.max(x1, r.x + r.width); more = true; }
    }
    const face = dir > 0 ? q.x : q.x + q.width, on = dir > 0 ? x1 - face : face - x0;
    // (a higher face right behind it: nothing to fly off into, and a second flick goes on up it, as at a soft pit's step under its bank)
    const end = dir > 0 ? x1 : x0, wall = this.platforms.some((r) => !r.broken && r.type === 'solid' && r.y < q.y - 8 && r.y + r.height >= q.y && (dir > 0 ? r.x >= end - 2 && r.x <= end + 6 : r.x + r.width <= end + 2 && r.x + r.width >= end - 6));
    return on >= NARROW.top || wall ? {} : { to: face + dir * Math.min(on / 2, NARROW.in) };
  }

  /** how much early-stage help is in force on this stage (1 on stage 1-1, fading to 0 by stage 25) */
  private assistNow(): number {
    const c = this.currentStage.config;
    // Easy keeps the first stage's help (the longer ledge grace, the stronger second jump, the wider landing) the whole game
    if (this.easy) return 1;
    // (and just after a switch from Easy, it fades out over five stages: difficulty.ts easeInShare, LV-7)
    if (this.easeIn < 0) this.easeIn = easeInShare(c.id);
    return Math.max(easeAssist((c.worldIndex - 1) * 10 + c.miniIndex), this.easeIn);
  }

  /**
   * Main Render Pass
   */
  /** the stage's pieces make what they draw from (stageReady.ts, under the title card) */
  /** what he has been shown since the game was opened (PieceHost.shownBefore) */
  private readonly shown = new Set<string>();
  /** ... and what is too much to make in one go, a piece at a time; true while there is more */
  settleNext(): boolean { return !!this.slideRun?.settleNext(this.viewCssW, this.viewCssH, this.renderDpr()); }
  settlePieces() { for (const q of this.pieces) q.settle?.(); if (this.currentStage.searchFerns?.length) settleFerns(); }
  public render() {
    const ctx = this.ctx;
    const dpr = this.renderDpr();
    const world = WORLDS_DATA[this.currentStage.config.worldIndex - 1] || WORLDS_DATA[0];
    profBegin(ctx);
    // (a sheet of this stage's that has just arrived: drawn once into the corner, under this frame)
    this.arrivals.frame(ctx);
    drawArrived(ctx);
    drawLateOnce(ctx, this.gameTime);

    ctx.save();
    ctx.scale(dpr * this.zoom, dpr * this.zoom);

    // Clean viewport clearing to prevent any screen flicker or ghosting
    ctx.clearRect(0, 0, this.camera.viewportWidth, this.camera.viewportHeight);
    if (isLean()) ctx.imageSmoothingQuality = leanFilter(this.canvas.width / this.camera.viewportWidth); // (ENG-LIGHT's lean, DIRECT-58)
    if (this.picture?.run.full && this.pictureBack) {
      this.drawPicture(ctx);
      ctx.restore();
      return;
    }
    if (this.dotRun) {
      this.renderDot(ctx, dpr);
      ctx.restore();
      return;
    }
    if (this.slideRun?.sliding) {
      this.slideRun.draw(ctx, this.viewCssW, this.viewCssH, dpr, this.isPaused);
      ctx.restore();
      return;
    }
    if (this.spire) {
      this.renderSpire(ctx, dpr, world, this.spire);
      ctx.restore(); // end DPR transform
      profMark(ctx, 'overlay');
      profEnd(this.player.x, (what, detail) => recorder.event(what, detail));
      return;
    }

    // the screen shake: a smooth wobble that dies away with the trauma, turned down or off in the settings (screenShake.ts, AN-10)
    // (on the real clock: in a hit's freeze the game clock stops, and the shake must keep settling, not hang off to one side)
    const { x: shakeX, y: shakeY } = shakeOffset(this.camera.trauma, performance.now() / 1000, 16);

    // 1. Render Multi-Layer Parallax Background
    // a boss with its own lair: either the backdrop is darkened and re-lit, or (lairOwnsScene) the lair paints all of it itself
    const lair = this.currentStage.arena && this.bossDef?.lair ? this.bossDef.lair : null;
    const ownScene = !!lair && lairOwnsScene(lair);
    // up in the trees the backdrop is the canopy: all of 1-8's long branch, and 1-4's climb fading over to it as he goes up
    const crown = this.currentStage.crown; // (ENG-W5C: a stage's own row, its own strips)
    this.tellClimb();
    if (crown) setCanopy((this.currentStage.spawnY - this.player.y - crown.from) / Math.max(1, crown.over), true);
    else setCanopy(this.proto && this.currentStage.config.objectiveType === 'ascent' ? (this.currentStage.spawnY - this.player.y - 1200) / 2600 : 0);
    // (the backdrop shakes with the world, each layer by its own depth, so the layers never slide against each other)
    // (upright, the painted strips are drawn at the size sideways uses for the same width of world, so they are as sharp and as close
    // as sideways and not a soft, 2.2x crop of their misty middle; their painted sky fills the room above: scenery.ts stripTop)
    const vw = this.camera.viewportWidth, vh = this.camera.viewportHeight;
    const stripVh = vh > vw ? (WORLD_VIEW_H * vw) / PORTRAIT_VIEW_W : vh;
    // 2-6: when the bank's opaque earth wall fills the whole view (sheets in, past every edge by more than the shake and the snap), the
    // backdrop and the rivers under the wall are hidden under it: they are left undrawn (protoArt.ts earthWallCovers; 2-6's draw budget,
    // ENG-26r: the backdrop, its vignette and the rivers' soil were drawn in full and then covered, 4 to 6 screens of image a frame)
    const wallView = { x0: this.camera.x, x1: this.camera.x + vw, y0: this.camera.y, y1: this.camera.y + vh };
    const walled = !!this.proto?.bankWall && earthWallCovers(this.proto.bankWall, wallView, Math.max(Math.abs(shakeX), Math.abs(shakeY)) + 1);
    // (a stage with its own sky, 4-4's storm (pieces/linePiece.ts, lineArt.ts drawStorm: it covers the whole view), draws none of the
    //  world's strips under it: drawn and then covered, they cost about 3 screens of image a frame, drawcheck 4-71/4-73/4-74 land, ENG-44A)
    // (nor a room with its own light, whose piece paints the whole view: 7-10; the sky and its hills under it were 110 of 150 ms a frame on a slowed machine, DIRECT-65)
    const ownSky = !!this.currentStage.sky || !!this.currentStage.ownLight;
    if (!ownScene && !walled && !ownSky) {
      // (the backdrop stops where the painted ground's opaque soil spans the whole view: under it nothing of the backdrop can show, about
      //  0.7 of a screen of its feet and mist drawn and covered at 4-42's fall and 4-5's fall foot, ENG-47DRAW. In the view's units, the
      //  snap given as slack (the world moves against the view by under a device pixel). Not while the view shakes: the ground's squares
      //  are drawn for the view unshaken (drawGroundChunks), so a shaken frame shows the backdrop in a strip at its edge, 4-5 x 11210)
      const still = shakeX === 0 && shakeY === 0;
      setBackdropStop(still && this.paintKit && protoArtReady() ? this.coverTop(this.camera.x - 2, this.camera.x + vw + 2, this.solidWater(), this.camera.y + vh + 2) - this.camera.y + 1 : Infinity);
      setBackdropStart(still ? this.solidRoof() - this.camera.y - 1 : -Infinity);
      // (ENG-LIGHT: the backdrops the light is between, by his x)
      const lit = this.w5?.lightView;
      if (lit) {
        setLightBackdrop(world.id, lightBackdrop(this.proto!.w5!.light!, lit.pair, lit.two, lit.s, lightByOf(this.proto!.w5!)));
        this.w5!.lightSeen = lightSeen();
      }
      this.turnHour(world.id);
      // (behind a great tree's solid trunk nothing of the backdrop or its light can show: they are cut to what is open beside it. Upright the
      //  trunk is most of the view, and the forest under it was a third of 5-7's frame. Not while the view shakes, as above. ENG-W5G)
      setBankCuts(this.bankCuts()?.map(([a, b]) => [a - this.camera.x + shakeX, b - this.camera.x + shakeX] as const) ?? null, this.currentStage.boughMist ? hazeBank(gapLight(this.currentStage, this.w5?.lightDrawn) ?? { a: 'evening', b: 'evening', k: 0 }) : null);
      setBackdropHidden(still ? this.behindTrunk(wallView, dpr * this.zoom) : null);
      setBackdropTravel(this.currentStage.travel);
      setHeroPoolOff(this.pieces.some((q) => q.ownAir));
      const hills = openRock() ? stripsInkFoot(world.id, this.camera.y, vh, stripVh) : 0, down = hills && hills < vh ? (hillsFoot(this.platforms, this.camera.x, this.camera.y, vw, vh, hills) - hills) / (vh - hills) : 0; // (ENG-W6LEAF: openRock.ts)
      if (this.heroCarried || down > 0) letBackdropDown(this.pieces.reduce((k, q) => Math.max(k, this.heroCarried ? q.backdropLow?.(this.pieceHost) ?? 0 : 0), down), world.id, this.camera.y, vh, stripVh); // (ENG-W6LEAF: open air under a flight)
      renderScenery(ctx, world.id, this.camera.x - shakeX + this.pieces.reduce((k, q) => k + (q.drifts?.() ?? 0), 0) /* (DIRECT-64) */, this.camera.y - shakeY, vw, vh, this.gameTime, this.quality > 0, stripVh, true);
      letBackdropDown(0);
      setBackdropTravel(null);
      setBackdropStop(Infinity);
      setBackdropStart(-Infinity);
      if (lit) this.w5!.drawSky(ctx, vw, vh, this.gameTime); // (ENG-LIGHT)
      setBackdropHidden(null);
      // the falling petals or leaves drift behind the stage, so the ground and its soil hide them (scenery.ts renderDrift; BUILD-24c)
      setWeatherAvoid(this.player.x - this.camera.x, this.player.y - 28 - this.camera.y);
      renderDrift(ctx, world.id, this.camera.x, vw, vh, this.gameTime, this.quality > 0);
    }
    // (a far view laid by its level, pieces/viewPiece.ts: behind everything in the world, with its own parallax, after the strips)
    if (this.pieces.length) drawPieces(this.pieces, ctx, 'far', this.pieceHost);
    // 4-7: under the ledges is a long drop into the mist, never the painted ground (w4Play drawAbyss)
    if (this.proto?.w4?.deepFall !== undefined) {
      const lipY = this.camLedge?.y ?? this.player.y;
      this.abyssLip = Number.isFinite(this.abyssLip) && Math.abs(this.abyssLip - lipY) < 2000 ? this.abyssLip + (lipY - this.abyssLip) * 0.12 : lipY;
      drawAbyss(ctx, this.camera.viewportWidth, this.camera.viewportHeight, this.abyssLip - this.camera.y, this.gameTime);
    }
    const lairView = { x: this.camera.x, y: this.camera.y, vw: this.camera.viewportWidth, vh: this.camera.viewportHeight };
    if (lair && this.currentStage.arena) drawLairBack(ctx, lair, lairView, this.currentStage.arena, this.gameTime, this.boss?.x ?? this.currentStage.arena.right, this.boss?.phase ?? 1);

    profMark(ctx, 'bg');
    // 2. Render In-World Game Elements with Camera Transform
    ctx.save();
    // (snapped to whole device pixels: whole CSS pixels moved the world in steps of three on a phone while he moved smoothly)
    const snap = dpr * this.zoom;
    ctx.translate(-snapCam(this.camera.x, snap) + shakeX, -snapCam(this.camera.y, snap) + shakeY);

    if (this.pieces.length) drawPieces(this.pieces, ctx, 'wall', this.pieceHost); // (ENG-W6LEAF: behind the flags and all)
    // (none where no bank is painted over a drop: it is the shade that hides one behind a web's leaves)
    if (!this.currentStage.boughMist) this.w5?.drawAir(ctx, { x0: this.camera.x - 20, x1: this.camera.x + vw + 20, y1: this.camera.y + vh + 20 }, this.platforms, dropFloor(this.currentStage), this.currentStage.crown ? this.currentStage.spawnY - this.currentStage.crown.from : undefined); // (ENG-W5E)
    // (ENG-LIGHT: on World 5's direct levels, what is painted behind an open drop sinks into mist)
    const lightNow = gapLight(this.currentStage, this.w5?.lightDrawn);
    setWaterSinks(lightNow && this.w5?.lightView ? deepTone(lightNow, this.currentStage.boughMist) : null);
    if (lightNow) drawGapMist(ctx, this.platforms, dropFloor(this.currentStage), { x0: this.camera.x - 20, x1: this.camera.x + vw + 20, y0: this.camera.y, y1: this.camera.y + vh + 20 }, lightNow, heroMid(this.player), this.gameTime, this.w5?.webSpans, this.mistFloor());
    const seenAt = seenAfter(this.pieces, this.w5); // (ENG-W6LEAF: what he must see is drawn after the last wall, hall or tree a piece paints)
    this.drawWaterAndFlags(ctx, world, seenAt === 'wall');
    // 6-8: the root wall and the hides and arches behind the climb
    if (this.proto?.stilt) drawStiltDecor(ctx, this.proto.stilt, { x0: this.camera.x, x1: this.camera.x + this.camera.viewportWidth, y0: this.camera.y, y1: this.camera.y + this.camera.viewportHeight });
    // the posts under a plank deck over a river, drawn before the water so its surface covers their feet (porchPosts.ts, DRESS-27); both
    // left undrawn when the bank's opaque earth wall fills the view (protoArt.ts earthWallCovers, ENG-26r), as the rivers are
    if (!walled) {
      this.drawPorchPostsNow(ctx);
      this.drawRivers(ctx, world, false);
    }
    // World 5's petals drift behind the stage, as every world's weather does (w5Play drawDrift; BUILD-24c)
    this.w5?.drawDrift(ctx, this.gameTime, { x0: this.camera.x, x1: this.camera.x + this.camera.viewportWidth, y0: this.camera.y, y1: this.camera.y + this.camera.viewportHeight });
    // 2-6: the river bank the village is dug into, behind the whole climb
    if (this.proto?.bankWall) drawEarthWall(ctx, this.proto.bankWall, wallView);

    // the bounce mushrooms wear the gold rim too (they sit in the scenery's colours): about the painted cap itself, and none while the
    // cap is not in (a rim over nothing read as an empty pickup ring, F12: bounceArt.ts bounceAuraBox)
    for (const pl of this.platforms) {
      if (pl.type !== 'bouncy' || pl.broken || pl.art) continue; // (ENG-W5D: one with its own art wears no cap's rim)
      if (pl.x + pl.width < this.camera.x - 60 || pl.x > this.camera.x + this.camera.viewportWidth + 60) continue;
      const box = bounceAuraBox(pl, world.id);
      if (!box) continue;
      ctx.save();
      ctx.translate(box.cx, box.cy);
      drawAura(ctx, 'take', world.id, box.rx, box.ry, this.gameTime, pl.x * 0.013);
      ctx.restore();
    }

    // Matt's World 3 and 4 puzzle sheets set in behind the ground (artDress.ts: World 4's far rope bridge, the broken one's ends)
    if (this.proto?.kitDecor) drawKitDecor(ctx, this.proto.kitDecor, { x0: this.camera.x, x1: this.camera.x + this.camera.viewportWidth, y0: this.camera.y, y1: this.camera.y + this.camera.viewportHeight }, this.player.x, true);
    // World 4's pieces that stand back behind the ground (4-3's pool basins)
    this.w4?.drawUnder(ctx, { x0: this.camera.x, x1: this.camera.x + this.camera.viewportWidth });
    // any inventory piece the stage's data places as dressing, behind the play layer (art/invDress.ts: sized by the inventory, by Pokey)
    if (this.proto?.invDress) drawInvDress(ctx, this.proto.invDress, { x0: this.camera.x, x1: this.camera.x + this.camera.viewportWidth, y0: this.camera.y, y1: this.camera.y + this.camera.viewportHeight }, this.currentStage.config.worldIndex, 'behind');
    // (the stage's runtime pieces that stand behind the platforms: pieces/index.ts, layer 'back': a water wheel behind its jetty and street,
    //  in front of the earth. Painted ground: drawn by protoArt.ts drawProtoScene over its soil, before its trunks and ledges (the soil of a
    //  bank above runs down through the wheel's sweep); drawn ground: here, before the platforms. Once a frame either way)
    const drawBack = () => { if (this.pieces.length) drawPieces(this.pieces, ctx, 'back', this.pieceHost); if (seenAt === 'back') this.drawFlags(ctx, world); };
    const paintedGround = this.paintKit && protoArtReady();
    // (layer 'under': over the river's body, BEHIND the ground's earth and every platform, either ground: here, before the drawn
    //  platforms, the water's sheet and the painted ground (drawProtoScene, below). 2-7's mail boat passes behind the banks, ENG-27d)
    if (this.pieces.length) drawPieces(this.pieces, ctx, 'under', this.pieceHost);
    if (seenAt === 'under') this.drawFlags(ctx, world);
    if (!paintedGround) drawBack();
    // Render In-World Trees, Vines and Platforms
    // (the world's glows are drawn from the baked copy nearest their size on the screen, at this frame's scale: glow.ts)
    glowView(ctx, dpr * this.zoom);
    // (ENG-W6LEAF: a piece that paints its own floors over the whole view hides these: no ground, no ledge, no plant on it and no weather of the backdrop's is painted. A climbed tower: 100 pictures a frame)
    const ownFloors = hidesFloors(this.solidWater(), this.camera.x, this.camera.y, this.camera.viewportWidth, this.camera.viewportHeight);
    setGrows(this.currentStage.grows); // (ENG-W6BASKET)
    if (ownScene && lair) drawLairObjects(ctx, lair, this.platforms, this.vines, this.currentStage.trees, this.camera, this.gameTime);
    else renderWorldObjects(
      ctx,
      world.id,
      ownFloors ? [] : this.withoutPaintedLogs(world.id, this.paintKit && protoArtReady() ? this.paintedPlats : this.drawPlats),
      this.paintKit && protoArtReady() ? this.swingVines : this.drawnVines,
      this.paintKit && protoArtReady() ? [] : this.currentStage.trees,
      this.camera,
      this.gameTime,
      this.platforms
    );
    glowView(null);
    // the Spanish moss on a mossy liana (holding one is cover, 1-7 NEW 6), hanging from the rope where its swing puts it (w17Art.ts)
    for (const v of this.vines) {
      if (!v.mossy || v.vineType === 'tree_climb' || !this.onScreen(v.x, (v.topY + v.bottomY) / 2, (v.bottomY - v.topY) / 2 + 200)) continue;
      drawLianaMoss(ctx, { x: v.x, top: v.topY, len: v.bottomY - v.topY, angle: v.swingAngle ?? 0 }, this.gameTime);
    }

    // World 2's painted drifting logs (the drawn ones were left out above), under the water's sheet so they sit in the river
    if (this.riverLogsPainted(world.id)) {
      for (const pl of this.platforms) {
        if (pl.type !== 'drift' || pl.broken || !this.onScreen(pl.x + pl.width / 2, pl.y, pl.width)) continue;
        // (a river with a TAIL: its logs go under behind the painted reeds at the logs' window end, never drawn out over the tail where
        //  they hold no one: riverArt.ts drawRiverTailEnd, ENG-24f)
        const end = pl.drift?.tail ? pl.drift.x1 + TAIL_END.hide : undefined;
        if (end !== undefined && pl.x >= end) continue;
        if (end !== undefined && pl.x + pl.width > end) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(pl.x - 200, pl.y - 400, end - (pl.x - 200), 800);
          ctx.clip();
          drawRiverLog(ctx, pl, this.gameTime);
          ctx.restore();
        } else drawRiverLog(ctx, pl, this.gameTime);
      }
    }
    // where a river's logs go under short of its far bank (a TAIL): World 2's painted reeds standing in the water there, in front of
    // the logs and under the water's sheet (drawRivers' over pass), so what stands under the surface is in the water
    if (this.riverLogsPainted(world.id)) {
      for (const r of this.currentStage.rivers ?? []) {
        if (!r.tail || r.speed === 0) continue;
        const x1 = r.x1 - r.tail;
        if (this.onScreen(x1, r.surfaceY, 200)) drawRiverTailEnd(ctx, x1, r.surfaceY, this.gameTime, !r.safe);
      }
    }
    // a ripple where the next log is about to slide out from under the bank, so it never appears without warning
    for (const pl of this.platforms) {
      const d = pl.drift;
      if (pl.type !== 'drift' || !d || pl.broken) continue;
      const travelled = driftProgress(d, logClock(this.currentStage.rivers, d, this.gameTime)) * driftCycle(d) * d.speed;
      const lead = d.speed * 1.1;
      if (travelled > d.width || travelled < d.width - lead) continue;
      const ex = d.dir === 1 ? d.x0 + 18 : d.x1 - 18;
      if (!this.onScreen(ex, d.baseY, 80)) continue;
      drawLogComing(ctx, ex, d.baseY + LOG_DROP - 10, 1 - (d.width - travelled) / lead, this.gameTime);
    }
    this.drawRivers(ctx, world, true);
    // World 8's set dressing, behind the boughs (w8DecorArt.ts: the generator's scenery and decor, the buttress corners at the banks' ends)
    const w8set = (this.proto?.gen2 as { w8?: W8DecorSet } | undefined)?.w8;
    if (w8set) drawW8Decor(ctx, w8set, this.platforms, { x0: this.camera.x, x1: this.camera.x + this.camera.viewportWidth });
    setDepthView(this.camera.viewportHeight);
    if (this.w5) this.protoScene.barkAt = (x) => this.w5?.barkAt(x) ?? null; // (ENG-W5E: its climbs' trunks in the evening's light)
    setGroundSeen(this.groundInSight());
    if (!(paintedGround && drawProtoScene(ctx, ownFloors ? [] : this.platforms, this.currentStage.trees, this.proto?.ladders ? this.swingVines : this.plainVines, this.gameTime, { x0: this.camera.x, x1: this.camera.x + this.camera.viewportWidth, y0: this.camera.y, y1: this.camera.y + this.camera.viewportHeight + 60 }, this.protoScene, drawBack)))
      for (const lg of this.pushLogs) if (this.onScreen(lg.x + lg.width / 2, lg.y, 200)) drawPushLog(ctx, lg, this.gameTime);
    this.feel?.drawWorld(ctx, this.gameTime, { x0: this.camera.x, x1: this.camera.x + this.camera.viewportWidth });
    if (this.clusters.length) drawClusters(ctx, this.clusters, this.vines, this.camera.x, this.camera.x + this.camera.viewportWidth);
    this.field?.draw(ctx, this.gameTime, this.camera.x, this.camera.x + this.camera.viewportWidth, this.fieldHost.beat);
    // the bounce plants' caps and their cue over the painted ground, so one at a bank's end is never hidden under its lip
    if (!(ownScene && lair)) drawBounceCaps(ctx, world.id, this.withoutPaintedLogs(world.id, this.paintKit && protoArtReady() ? this.paintedPlats : this.drawPlats), this.camera, this.gameTime);
    profMark(ctx, 'ground');
    // a down tower's way-down trunks: the snapped hollow trunk top (w3-trunktop#topA) over the floor it goes down through, under Pokey, so
    // the way down reads by its shape, never a stump (R-165.663; Matt on 3-1: "I didn't know that there was things you had to climb down")
    if (this.mode.travel === 'down') {
      for (const v of this.wayDownTrunks()) if (this.onScreen(v.x, v.topY, 120) && throughFloor(v, this.platforms)) drawTrunkTop(ctx, v.x, v.topY, this.gameTime, v.id);
    }
    // World 1's new painted dressing a stage lays (proto.mixDress: 1-1's squirrels), standing on the ground behind Pokey (w1NewArt.ts)
    // (1-1's clue, the bootprint, lies flush in the end log's moss: its own picture, drawW1Clue, only where a stage reports its place)
    for (const d of this.proto?.mixDress ?? []) if (this.onScreen(d.x, d.b - 40, 160)) { if (d.n === CLUE_NAME) drawW1Clue(ctx, d.x, d.b); else drawW1Dress(ctx, d.n, d.x, d.b, d.flip); }
    // 6-8: its ledges in Matt's other World 6 pieces (over the roots that top out on them, as the kit's planks are)
    if (this.proto?.stiltLedges) drawStiltLedges(ctx, this.proto.stiltLedges, { x0: this.camera.x, x1: this.camera.x + this.camera.viewportWidth, y0: this.camera.y, y1: this.camera.y + this.camera.viewportHeight });
    // 6-8's crown: a warm light behind him as the view pulls back, so he stands out against the ruins at dusk (the lead's review)
    if (this.proto?.reveal && this.revealZoom < 1) {
      const p = this.player;
      const k = Math.min(1, (1 - this.revealZoom) / 0.1);
      const g = ctx.createRadialGradient(p.x, p.y - 34, 8, p.x, p.y - 34, 120);
      g.addColorStop(0, `rgba(255, 226, 160, ${0.7 * k})`);
      g.addColorStop(0.45, `rgba(255, 200, 120, ${0.32 * k})`);
      g.addColorStop(1, 'rgba(255, 190, 100, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(p.x - 124, p.y - 158, 248, 248);
    }
    // 2-8: a rising river's water over the reed islands it has covered (the scene above paints the islands on top of the water)
    if (this.floodAt.size) this.drawRivers(ctx, world, true, true);
    // World 2's basket lifts (2-7): the crane, the ropes and the basket where it is now (over the ground, so the basket shows at the bottom)
    for (const pl of this.platforms) if (pl.lift && this.onScreen(pl.x + pl.width / 2, (pl.lift.top + pl.lift.bottom) / 2, 400)) drawW2Lift(ctx, pl, !!pl.lift.postRight);
    // 2-6: the village's ladders where the climbs are
    if (this.proto?.ladders) {
      for (const v of this.vines) if (v.vineType === 'tree_climb' && this.onScreen(v.x, (v.topY + v.bottomY) / 2, (v.bottomY - v.topY) / 2 + 200)) drawLadder(ctx, v.x, v.topY, v.bottomY);
    }
    // World 2: lily pads on the water, then the village and the reeds behind Pokey (riverArt.ts)
    if (this.paintedRivers(this.currentStage.config.worldIndex) && riverArtReady()) {
      for (const pl of this.platforms) {
        // (a sinking pad draws itself where its clock has it: pieces/padPiece.ts)
        if (!pl.lily || pl.pad || !this.onScreen(pl.x + pl.width / 2, pl.y, pl.width)) continue;
        const sy = this.lilySurface(pl);
        // (on calm drawn water, a slow ripple ring round it; murky pit water carries its own painted rings)
        if (sy !== pl.y + 8 && this.calmAt(pl.x + pl.width / 2)) drawCalmRing(ctx, pl.x + pl.width / 2, sy, pl.width * 1.2, this.gameTime);
        drawLily(ctx, pl.x + pl.width / 2, sy, pl.width * 1.15, this.gameTime, pl.id % 2 === 1);
      }
    }
    if (this.proto?.decor) drawW2Decor(ctx, this.proto.decor, this.camera.x, this.camera.x + this.camera.viewportWidth, this.gameTime, false);
    if (this.proto?.w3decor) drawW3Decor(ctx, this.proto.w3decor, this.camera.x, this.camera.x + this.camera.viewportWidth, this.gameTime, false, (id) => this.glowLit(id), (id) => !!this.platforms.find((pl) => pl.id === id)?.broken);
    // (the hunted ground (hush.ts), behind him: the leaf strips on their floors, the lanterns, the border band; hushArt.ts)
    if (this.currentStage.hush) this.drawHushBack(ctx);
    // Matt's World 3 and 4 puzzle sheets set in as dressing (artDress.ts)
    if (this.proto?.kitDecor) drawKitDecor(ctx, this.proto.kitDecor, { x0: this.camera.x, x1: this.camera.x + this.camera.viewportWidth, y0: this.camera.y, y1: this.camera.y + this.camera.viewportHeight }, this.player.x, false, (id) => this.kit?.roomDone(id) ?? {});
    // Worlds 1, 2 and 5: the bank, hanging and clutter sets (artDress.ts dressSets)
    const dress = this.proto?.dress ?? this.currentStage.dress;
    if (dress) drawDress(ctx, dress, { x0: this.camera.x, x1: this.camera.x + this.camera.viewportWidth, y0: this.camera.y, y1: this.camera.y + this.camera.viewportHeight });
    // World 3's sleeping thorn vines (thornVine.ts)
    for (let i = 0; i < (this.proto?.thorns?.length ?? 0); i++) {
      const v = this.proto!.thorns![i];
      if (!this.onScreen(v.x, (v.top + v.bud) / 2, 400)) continue;
      const ph = vinePhase(v, this.gameTime);
      const l = this.vineLash.get(i);
      // (listening to the kit's noise, it looks toward the noise: noise.ts)
      const ear = this.kit ? heard(this.kit.noises, v.x, v.bud, this.gameTime) : null;
      // (struck at it, it hangs tangled while it listens: harmless, it sees nobody then)
      const knot = ear && !l && this.vineStruck.get(i) === ear.t ? Math.max(0, ear.t + NOISE.dur - this.gameTime) : -1;
      drawThornVine(ctx, v, ph.phase, ph.u, l ? (this.gameTime - l.at) / (VINE.windup + VINE.out) : -1, l ? l.dir : ear ? (ear.x >= v.x ? 1 : -1) : this.player.x >= v.x ? 1 : -1, this.gameTime, knot);
    }
    // 4-7: in the air, a shadow on the ledge he is coming down to
    if (this.proto?.w4?.deepFall !== undefined && !this.player.grounded && !this.player.climbing) {
      const p = this.player;
      let under = Infinity;
      for (const q of this.platforms) if (!q.broken && q.y >= p.y && q.y < under && p.x > q.x && p.x < q.x + q.width && q.y - p.y < this.proto.w4.deepFall) under = q.y;
      if (under < Infinity) drawLandingShadow(ctx, p.x, p.y, under);
    }
    this.w4?.drawBack(ctx, this.gameTime, { x0: this.camera.x, x1: this.camera.x + this.camera.viewportWidth, y0: this.camera.y, y1: this.camera.y + this.camera.viewportHeight }, this.currentStage.zones ?? [], this.platforms);
    this.w5?.drawBack(ctx, this.gameTime, { x0: this.camera.x, x1: this.camera.x + this.camera.viewportWidth, y0: this.camera.y, y1: this.camera.y + this.camera.viewportHeight });
    this.drawCalmWater(ctx, false);
    // (a pocket room's painted back wall, behind him, its things and the kit's pieces (a fern door's painted mouth): fernArt.ts)
    if (this.currentStage.hollows) for (const h of this.currentStage.hollows) if (this.onScreen((h.x0 + h.x1) / 2, h.floor, (h.x1 - h.x0) / 2 + 200)) drawHollowBack(ctx, h);
    // (a dark's glowing mushrooms, behind him and under the veil: their own light in the veil shows them, fernArt.ts)
    if (this.currentStage.glowMushrooms) drawGlowMushrooms(ctx, this.currentStage.glowMushrooms, this.camera.x - 60, this.camera.x + this.camera.viewportWidth + 60, this.gameTime);
    this.kit?.drawBack(ctx, { x0: this.camera.x, x1: this.camera.x + this.camera.viewportWidth });
    if (this.mc) drawMeecaBack(ctx, this.mc, { x0: this.camera.x, x1: this.camera.x + this.camera.viewportWidth }, this.gameTime);
    this.markKeepOuts();
    // the glowworm SKY, behind its dark's threads: one baked layer, one image a frame (glowSkyArt.ts)
    for (const [z, st] of this.skyWoke) {
      if (st.at !== undefined && z.sky) drawGlowSky(ctx, z.sky, skyBloom(this.gameTime - st.at), this.gameTime, { x: this.camera.x, y: this.camera.y, w: this.camera.viewportWidth, h: this.camera.viewportHeight });
    }
    // World 3's glowworms, hanging over the dark (asleep until he stands still: stepGlowworms); the cave mouth's are laid awake
    // (gen2/dark.ts entryPieces) and hang lit from the start
    for (const z of this.currentStage.zones ?? []) {
      if (z.kind !== 'dark' || !z.lights) continue;
      for (const l of z.lights) {
        if (l.id === undefined || !this.onScreen(l.x, l.y, 200)) continue;
        const at = l.sleep ? this.glowWake.get(l.id) : -GLOW_AWAKE_AGE;
        drawGlowworm(ctx, l.x, l.y - GLOWWORM_H / 2, at === undefined || this.gameTime < at ? -1 : this.gameTime - at, this.gameTime, l.id);
      }
    }
    // trunk hollows (1-4): over the trunk, glowing once he is close enough to see in
    for (const h of this.proto?.hollows ?? []) {
      if (this.onScreen(h.x, h.y, 260)) drawHollowArt(ctx, h.x, h.y, Math.hypot(this.player.x - h.x, this.player.y - 30 - h.y) < 230);
    }
    drawCrumbleTiles(ctx, this.platforms, { x: this.camera.x, y: this.camera.y, w: this.camera.viewportWidth, h: this.camera.viewportHeight }, this.gameTime);
    drawZoneBases(ctx, this.currentStage.zones, { x: this.camera.x, y: this.camera.y, w: this.camera.viewportWidth, h: this.camera.viewportHeight }, this.gameTime);
    if (lair && this.currentStage.arena) drawLairWorld(ctx, lair, this.currentStage.arena, lairView, this.gameTime);

    // climbable nets (behind the hero; netArt.ts: baked at the device's scale, the tiles in view stamped 1:1)
    if (this.nets.length) {
      drawNets(ctx, this.nets, { x0: this.camera.x, x1: this.camera.x + this.camera.viewportWidth, y0: this.camera.y, y1: this.camera.y + this.camera.viewportHeight });
      this.w4?.drawOverNets(ctx, this.gameTime, { x0: this.camera.x, x1: this.camera.x + this.camera.viewportWidth });
    }

    // Shimmy ropes (behind the hero)
    if (this.ropes.length) {
      drawRopes(ctx, this.ropes, this.gameTime, { load: this.ropeLoad.amt > 0 ? this.ropeLoad : undefined });
    }

    if (this.currentStage.searchFerns) this.drawFerns(ctx);
    // Render Collectibles
    this.drawCollectibles(ctx, seenAt === 'world' ? true : undefined);
    // (a great bud holding the shrine shut stands over its door, under him: w4Play.ts drawOverShrine)
    this.w4?.drawOverShrine(ctx, this.gameTime);

    // Render Meeca if present in level
    if (this.currentStage.daisyX !== undefined && this.currentStage.daisyY !== undefined) {
      // the painted Meeca (scared while she is held, cheering once rescued), else the vector one
      let paintedJen = false;
      if (jennifurSpriteReady()) {
        ctx.save();
        ctx.translate(this.currentStage.daisyX, this.currentStage.daisyY);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.3)';
        ctx.beginPath();
        ctx.ellipse(0, 0, 22, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        paintedJen = drawJennifurSprite(ctx, this.daisyRescued ? 'cheer' : 'scared', this.gameTime, 0.8);
        ctx.restore();
      }
      if (!paintedJen) {
        drawGirlfriendDaisy(
          ctx,
          this.currentStage.daisyX,
          this.currentStage.daisyY,
          this.gameTime,
          this.daisyRescued
        );
      }
    }

    // World 1's eagle roosts (1-9: the lure posts a boa fears, laid by World 1's kit into proto.gen2.roosts), behind him and the animals
    const roosts = (this.proto?.gen2 as { roosts?: Array<{ x: number; y: number }> } | undefined)?.roosts;
    if (roosts) for (const r of roosts) if (this.onScreen(r.x, r.y - 70, 220)) drawEagleRoost(ctx, r.x, r.y);
    profMark(ctx, 'decor');
    // polish prototype: this stage's lighting rig (null when the switch is off)
    const rig: Rig | null = polishEnabled() && polishTier() < 2 ? rigFor(lookFor(world.id), world.id, getSceneSeed()) : null;
    if (rig) {
      // fliers throw a shadow on the ground below them (walkers already carry their own)
      for (const e of this.enemies) {
        if (e.defeated || e.type !== 'eagle' || (e.kit && this.isSweeper(e)) || !this.onScreen(e.x, e.y, 300)) continue;
        drawGroundShadow(ctx, rig, this.platforms, e.x, e.y + e.height * 0.5, e.width * 0.45, 0.8);
      }
    }

    // the stage's drop traps (castArt.ts): behind the animals they hang over
    // the stage's chime stones (chimeArt.ts, a code-drawn stand-in): lit and humming while their call is out
    if (this.cast?.sounds.length) drawChimes(ctx, this.cast.sounds, (i) => this.cast!.hums(i), this.gameTime, (x, y) => this.onScreen(x, y, 200));
    if (this.cast?.traps.length) drawTraps(ctx, this.cast.traps, this.gameTime, (x, y) => this.onScreen(x, y, 500), this.platforms, (c, pl) => drawBranchArt(c, pl, 'creak', 0));
    // (the stage's runtime pieces that draw behind him: pieces/index.ts, layer 'world')
    if (this.pieces.length) drawPieces(this.pieces, ctx, 'world', this.pieceHost);
    if (seenAt === 'world') { this.drawFlags(ctx, world); this.drawCollectibles(ctx, false); }

    // (the roof-rail hunters, predators/rail.ts): the body along its rail, its eye-light, its tip, its head (railArt.ts)
    if (this.cast?.railers.length) {
      const view = { x0: this.camera.x, x1: this.camera.x + this.camera.viewportWidth };
      for (const m of this.cast.railers) drawRailHunter(ctx, m.def, m.s, this.gameTime, tellOf(m.def, this.easy), view, groundUnder(this.platforms, { x: m.s.x, y: m.s.y + 2, height: 0 }));
    }
    // the wants behind the animals: the roof ring, the calmed bloom, the fruit, the wall, the bat, Dot's point (wantArt.ts)
    if (this.wants) drawWantsBack(ctx, this.wants, this.gameTime, (x, y) => this.onScreen(x, y, 500));
    // Render Enemies
    this.enemies.forEach((enemy) => {
      if (enemy.defeated && enemy.koTimer > (enemy.koLife ?? 0)) return;
      if (!this.onScreen(enemy.x, enemy.y, 400)) return;
      // (a roof-rail hunter is drawn on its rail, above)
      if (enemy.kit?.rail) return;
      // (a cast sweeper is drawn from its eye, in the sky: drawCastSky)
      if (enemy.kit && this.isSweeper(enemy)) return;
      // (a cast animal gliding off for good wears no rim: it can no longer hurt)
      // (a want's body wears it only while its act can hurt him: dangerRim.ts; ENG-39B, the lead's ruling 12-12)
      const castM = enemy.kitWant ? this.cast?.members.find((m) => m.e === enemy) : undefined;
      if (wearsDangerRim(enemy, !!castM && this.cast!.spares(castM, this.easy))) {
        // the ember rim (see readable.ts): everything that can hurt you wears it (a calmed one can no longer hurt: no rim)
        ctx.save();
        ctx.translate(enemy.x, enemy.y);
        drawAura(ctx, 'danger', world.id, enemy.width * RIM_SIZE, enemy.height * RIM_SIZE, this.gameTime, enemy.id * 1.7);
        ctx.restore();
      }
      const draw = (ctx: CanvasRenderingContext2D) => {
        // (a want's body, in its own painted pictures: the cub in its iron collar, wantArt.ts; its kind's sprite while they load)
        if (enemy.kitWant && this.wants && drawWantBody(ctx, enemy, this.wants, this.gameTime)) return;
        if (enemy.type === 'snake') {
          if (!drawGoldSnake(ctx, enemy, this.gameTime) && !drawSnakeSprite(ctx, enemy, this.gameTime)) drawTreeSnake(ctx, enemy, this.gameTime);
          if (enemy.state === 'sleep') this.drawSleepZ(ctx, enemy);
        } else if (enemy.type === 'eagle') {
          if (!drawEagleSprite(ctx, enemy, this.gameTime)) drawHarpyEagle(ctx, enemy, this.gameTime);
        } else if (enemy.type === 'ocelot') {
          // (World 7's Stone Sentry: a prowler's body, the sentry's painted clips)
          if (enemy.look === 'sentry' && drawSentrySprite(ctx, enemy, this.gameTime)) return;
          if (!drawOcelotSprite(ctx, enemy, this.gameTime)) drawOcelot(ctx, enemy, this.gameTime);
        } else if (enemy.type === 'jaguar') {
          if (!drawJaguarSprite(ctx, enemy, this.gameTime)) drawJaguar(ctx, enemy, this.gameTime);
        } else if (enemy.type === 'boa') {
          if (!drawBoaSprite(ctx, enemy, this.gameTime)) drawBoa(ctx, enemy, this.gameTime);
          // (8-1's dozing boa: a slow "z" drifting up while it sleeps, batArt's roost tell)
          if (enemy.state === 'sleep') drawDozeZ(ctx, enemy.x, enemy.y - 30, this.gameTime);
        } else if (enemy.type === 'caiman') {
          if (!drawCaimanSprite(ctx, enemy, this.gameTime)) drawCaiman(ctx, enemy, this.gameTime);
        } else if (enemy.type === 'tayra') {
          if (!drawTayraSprite(ctx, enemy, this.gameTime)) drawTayra(ctx, enemy, this.gameTime);
        } else if (enemy.type === 'pangolinMum') {
          drawPangolinMum(ctx, enemy, this.gameTime);
        } else if (enemy.type === 'turtle') {
          if (enemy.royal) {
            if (!drawGuardSprite(ctx, enemy, this.gameTime)) drawTurtle(ctx, enemy, this.gameTime);
          } else if (!drawTurtleSprite(ctx, enemy, this.gameTime)) drawTurtle(ctx, enemy, this.gameTime);
        } else if (enemy.type === 'harpy') {
          if (!drawHarpySprite(ctx, enemy, this.gameTime)) drawHarpyFallback(ctx, enemy, this.gameTime);
        } else if (enemy.type === 'frog') {
          if (!drawFrogSprite(ctx, enemy, this.gameTime)) drawHazardEntity(ctx, enemy, this.gameTime);
        } else if (enemy.type === 'spider') {
          if (!drawSpiderSprite(ctx, enemy, this.gameTime, this.player.x)) drawHazardEntity(ctx, enemy, this.gameTime);
        } else {
          drawHazardEntity(ctx, enemy, this.gameTime);
        }
      };
      if (enemy.glide !== undefined) {
        // gliding off: it flattens out and thins away as it goes (castPlay.ts GLIDE)
        ctx.save();
        ctx.globalAlpha *= Math.max(0, 1 - enemy.glide * enemy.glide);
        ctx.translate(enemy.x, enemy.y);
        ctx.rotate(enemy.facing * 0.35 * enemy.glide);
        ctx.scale(1 + 0.25 * enemy.glide, 1 - 0.3 * enemy.glide);
        ctx.translate(-enemy.x, -enemy.y);
        this.drawWithReaction(ctx, enemy, draw);
        ctx.restore();
      } else this.drawWithReaction(ctx, enemy, draw);
    });
    // (the wants in front of the animals: the cub's collar, wantArt.ts)
    if (this.wants) drawWantsFront(ctx, this.wants, this.gameTime, (x, y) => this.onScreen(x, y, 400));

    // Render Boss
    if (this.skyPillars && this.currentStage.arena) {
      const a = this.currentStage.arena;
      const ang = chimeAngle(this.boss && !this.boss.defeated ? this.boss : null, this.gameTime);
      for (const dx of CHIME_POSTS) drawChimePost(ctx, a.left + dx, a.floor, ang);
    }
    if (this.boss && (!this.boss.defeated || this.bossDef?.ending) && this.bossDef) {
      const floor = this.currentStage.arena?.floor ?? 560;
      drawBossFighter(ctx, this.boss, this.bossDef, this.gameTime, this.currentStage.config.worldIndex, floor, this.openMul);
      drawGroundCues(ctx, this.boss, this.bossDef, floor, this.gameTime, 1, this.currentStage.arena ?? undefined);
      if (this.skyPillars && !this.boss.defeated && this.bossDef.stompSpot) drawBackCue(ctx, this.boss, this.bossDef.stompSpot, floor, this.gameTime);
      if (this.skyPillars && !this.boss.defeated) drawScreechCue(ctx, this.boss, floor, this.gameTime, (this.bossDef.moves.screech?.tell ?? 1) * (this.bossCtx?.tellMul ?? 1));
    }

    profMark(ctx, 'enemies');
    // Leaf Glide: he floats on a small leaf under his feet (it spreads when the glide starts and is gone after he lands)
    // (never once he stands or holds on: the frame he landed used to still draw it open under his feet)
    const gl = this.player;
    if (this.glideOpen > 0.02 && !gl.grounded && !gl.climbing && !gl.isVineSwinging && !gl.hanging) {
      const gp = this.player;
      const lean = Math.max(-1, Math.min(1, gp.vx / 285));
      const fade = this.glide.left < 0.3 ? 0.4 + this.glide.left * 2 : 1;
      if (!drawGlideSprite(ctx, gp.x, gp.y, this.glideOpen, this.gameTime, lean, fade)) drawGlideLeaf(ctx, gp.x, gp.y, this.glideOpen, this.gameTime, lean, fade);
    }
    if (this.proto?.watch && !this.follow) this.drawWatchBack(ctx);
    if (this.follow) drawHerons(ctx, this.follow, this.gameTime, this.camera.x, this.camera.x + this.camera.viewportWidth);
    if (this.cast?.sweepers.length) this.drawCastSky(ctx);
    if (this.ringDrops.length) this.drawRingDrops(ctx);
    // the swing's sweet spot: a small warm glow on the vine where he holds it while letting go now would leap to the next vine (the
    // glints along the vine as well, step), painted once (sweetGlowPic), no ring round him and no per-frame blur
    if (this.player.isVineSwinging && this.sweetGlow > GLOW_SHOWN) {
      const gp = this.player;
      const k = this.sweetGlow;
      const r = 30 * (1 + 0.08 * Math.sin(this.gameTime * 18));
      const pic = sweetGlowPic();
      if (pic) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.9 * k;
        // (at his grip: he hangs from it, his toes at his place, heroVine.ts)
        const a = gp.swingAngle ?? 0;
        const hx = gp.x - Math.sin(a) * VINE_HANG;
        const hy = gp.y - Math.cos(a) * VINE_HANG;
        ctx.drawImage(pic, hx - r, hy - r, r * 2, r * 2);
        ctx.restore();
      }
    } else if (!this.player.isVineSwinging) this.sweetGlow = 0;
    // Render Hero Sloth
    heroClipsLive(true);
    // (and in World 5 a wobble while he pulls against the silk on him: w5Play.ts wobble)
    // (and on a World 5 trolley's seat, drawn down into the cushion: w5Play.ts drawSink)
    const vs = drawnOff(this.vineSettle, this.player.x, this.player.y, this.player.climbing);
    const drawOff = (this.mc ? this.meecaOff : this.wallOff) + (this.w5?.wobble(this.gameTime) ?? 0) + vs.x;
    const drawDy = vs.y + (this.w5?.drawSink ?? 0) + (this.planks?.sink(this.pieceHost) ?? 0) + drawnBy(this.netPic); // (ENG-W6BASKET: and down with the ropes of a plank walk)
    const shiftOff = Math.abs(drawOff) > 0.3 || Math.abs(drawDy) > 0.3;
    // (ENG-W5D: sniffing a cake he leans in about his feet)
    const leanIn = this.w5?.feast?.sniffing, shift = shiftOff || !!leanIn;
    if (shift) {
      ctx.save();
      ctx.translate(drawOff, drawDy);
      if (leanIn) { ctx.translate(this.player.x, this.player.y); ctx.rotate(leanIn.dir * leanIn.lean * SNIFF.tilt); ctx.translate(-this.player.x, -this.player.y); }
    }
    // carrying, throwing or setting down: Matt's carry poses (puzzlePlay.ts drawPokey)
    // (Meeca's stage: her own sheet draws her carrying, in the chair and on the silk: meecaArt.ts meecaPose)
    // (7-4's crumble: the floor's painted break and Matt's falling poses, w7SlideRun.ts)
    // (a piece's own pose: 4-7's painted slide frames on the moss, pieces/mossPiece.ts drawHero)
    const kitPose = !!this.mc || (!!this.slideRun && this.slideRun.drawHero(ctx, this.player)) || (!!this.kit && this.kit.drawPokey(ctx, this.player))
      || (this.pieces.length > 0 && piecesDrawHero(this.pieces, ctx, this.pieceHost));
    // still in cover with the cast watching (1-7): the moss comes over him as the calm comes in, laid over only his own drawing (hurtFlash.ts
    // withWash); never outside cover (castPlay.ts calmNow), so it never says 'hidden' where the eagle sees him
    const moss = this.cast && !kitPose ? this.cast.calmNow(this.easy) : 0;
    const mossWash = moss > 0 ? `rgba(${MOSS_TINT.rgb}, ${(MOSS_TINT.alpha * moss).toFixed(3)})` : null;
    // (the little ones walk behind him, under the reeds: the bushes are drawn over them, so in a clump they are hidden)
    if (this.follow) drawFollowers(ctx, this.follow, this.gameTime, this.camera.x, this.camera.x + this.camera.viewportWidth);
    // (the led little ones and their cracks, code-drawn stand-ins: salamanderArt.ts)
    if (this.leads.length) {
      const x0 = this.camera.x - 200, x1 = this.camera.x + this.camera.viewportWidth + 200;
      for (const q of this.leads) {
        if (q.row.home > x0 && q.row.home < x1) drawCrack(ctx, q.row.home, q.row.floor, q.l.phase === 'home' ? Math.min(1, q.l.t / 0.8) : 0, this.gameTime);
        if (q.l.phase !== 'home' && q.l.x > x0 && q.l.x < x1) drawSalamander(ctx, q.l, this.gameTime);
      }
    }
    // (World 5: his shadow keeps to a top narrower than itself, a cup, a cookie, a chair's back)
    this.player.shadowRun = this.w5 && this.player.grounded ? topRun(this.platforms, this.player.x, this.player.y) : undefined;
    // (qaHideHero: the visibility check draws a frame without her to compare, tools/qa/meecaVisible.cjs)
    if (this.mc && !this.qaHideHero) drawMeecaHero(ctx, this.player, this.mc, this.kit, this.gameTime);
    else if (kitPose) { /* drawn */ }
    else if (mossWash) withWash(ctx, mossWash, this.player.x - 64, this.player.y - 120, 128, 132, (c) => drawHeroSloth(c, this.player, this.gameTime));
    else if (rig) {
      const hp = this.player;
      // (not on a World 5 trolley's seat: the cushion is narrower than the shadow, which hung in the air past it, the lead 12-21)
      if (!hp.noShadow) drawGroundShadow(ctx, rig, this.platforms, hp.x, hp.y, 30 * (hp.ducking ? 1.3 : 1.05), 1, !!this.w5); // (World 5: kept to a narrow top)
      drawBackGlow(ctx, rig, hp.x, hp.y - 38, 78, 0.13);
      if (this.quality === 0 && polishTier() === 0 && !pskip('lit')) drawLit(ctx, rig, dpr * this.zoom, hp.x, hp.y, (c) => drawHeroSloth(c, hp, this.gameTime));
      else drawHeroSloth(ctx, hp, this.gameTime);
    } else if (!kitPose) drawHeroSloth(ctx, this.player, this.gameTime);
    if (shift) ctx.restore();
    this.kit?.drawFront(ctx, this.player, kitPose);
    this.drawCalmWater(ctx, true);
    heroClipsLive(false);
    profMark(ctx, 'hero');
    // (fallen into a drawn water zone: under its top, he is under the water)
    if (this.proto?.water) this.drawZoneOver(ctx);
    // (inside a hollow log, walking through it low: the log over him, half see-through, so he reads as in it: w1NewArt.ts)
    if (this.paintKit) for (const pl of this.platforms) if (pl.hollow && this.onScreen(pl.x + pl.width / 2, pl.y, pl.width) && insideHollow(pl, this.player)) drawHollowLog(ctx, pl, 0.6);
    if (this.proto?.bushes) this.drawBushes(ctx);
    // (a hollow's cover, in front of him: it fades as he goes in, fernPiece.ts)
    if (this.currentStage.hollows) for (let i = 0; i < this.currentStage.hollows.length; i++) drawHollowCover(ctx, this.currentStage.hollows[i], this.covers[i]);
    // (a found thing's icon rising out of its fern, over the rock: fernArt.ts)
    if (this.currentStage.searchFerns) for (let i = 0; i < this.currentStage.searchFerns.length; i++) drawFoundThing(ctx, this.currentStage.searchFerns[i], this.fernRuns[i], this.gameTime);
    if (this.tangle) drawTangle(ctx, this.player.x, this.player.y, Math.min(1, this.tangle.t / HUSH.tangle.curl));
    if (this.rings.length) this.drawRings(ctx);
    // (and over him, with the bushes: layer 'front')
    if (this.pieces.length) drawPieces(this.pieces, ctx, 'front', this.pieceHost);
    // (World 8's bat roosts hang in front of the roost tree's hollows: after the hides)
    if (this.proto?.watch && this.currentStage.config.worldIndex === 8) this.drawRoosts(ctx);
    if (this.proto?.decor) drawW2Decor(ctx, this.proto.decor, this.camera.x, this.camera.x + this.camera.viewportWidth, this.gameTime, true);
    if (this.proto?.w3decor) drawW3Decor(ctx, this.proto.w3decor, this.camera.x, this.camera.x + this.camera.viewportWidth, this.gameTime, true, (id) => this.glowLit(id), (id) => !!this.platforms.find((pl) => pl.id === id)?.broken);
    if (this.watchShadowAt) this.drawWatchShadow(ctx, this.watchShadowAt.x, this.watchShadowAt.a);
    this.w4?.drawFront(ctx, this.platforms, this.gameTime);
    if (this.mc) drawMeecaFront(ctx, this.mc, this.player, this.gameTime);
    this.w5?.drawFront(ctx, this.gameTime, { x0: this.camera.x, x1: this.camera.x + this.camera.viewportWidth, y0: this.camera.y, y1: this.camera.y + this.camera.viewportHeight, zoom: this.zoom, hud: this.camera.y + (this.viewCssH > this.viewCssW ? HUD_BAND.port : HUD_BAND.land) / this.zoom });
    // leaves in front of a hidden nook part as he comes near (protoStage.ts)
    if (this.proto) {
      for (const cv of this.proto.covers) {
        if (!this.onScreen(cv.x + cv.w / 2, cv.y, 300)) continue;
        const near = Math.max(0, Math.min(1, (1 - Math.hypot(this.player.x - (cv.x + cv.w / 2), this.player.y - 30 - (cv.y + cv.h / 2)) / 260) * 1.6));
        if (!drawCurtainArt(ctx, cv.x - 20, cv.y - 40, cv.w + 40, cv.h + 60, near)) drawLeafCover(ctx, cv, this.player.x, this.player.y - 30, this.gameTime);
      }
    }
    // far-off twinkles (dressing only): a gold four-pointed star that breathes, and a faint glow under it; two paths a frame each
    for (const g of this.proto?.glints ?? []) if (this.onScreen(g.x, g.y, 120)) this.drawGlint(ctx, g.x, g.y);
    // the boss's attacks go over him, so a warning is never hidden behind Pokey
    if (this.boss && !this.boss.defeated && this.hazards.length) drawHazards(ctx, this.hazards, this.gameTime);
    if (this.debugBoxes) this.drawHitboxes(ctx);

    // Render Particles
    this.drawParticles(ctx);

    drawZoneEffects(ctx, this.currentStage.zones, { x: this.camera.x, y: this.camera.y, w: this.camera.viewportWidth, h: this.camera.viewportHeight }, this.gameTime);
    // (the glide-in's gust lane, drawn only: World 4's painted wind round him as he comes in)
    if (this.arriving) drawZoneEffects(ctx, [this.arriving.wind], { x: this.camera.x, y: this.camera.y, w: this.camera.viewportWidth, h: this.camera.viewportHeight }, this.gameTime);

    // Render Floating Combat Texts (in 3-10's dark they come after the Prowler is drawn back over it, so he never hides them)
    // (World 5's come after its golden light and the sleepy veil, below, which washed them out: "TRAY AWAY!" went unread, QA 5-2)
    if (!(lair === 'prowler' && prowlerGlow() < 0.98) && !this.w5) this.drawPopups(ctx);
    // (when the app has Dot say the hints, it draws them: this canvas banner is only the fallback)
    if (this.stageHint && !this.callbacks.onGuide) {
      const h = this.stageHint;
      const a = Math.min(1, h.life / 0.4, (3.6 - h.life) / 0.25);
      ctx.save();
      ctx.globalAlpha = Math.max(0, a);
      ctx.font = `700 17px ${FONT_UI}`;
      ctx.textAlign = 'center';
      const w = ctx.measureText(h.text).width + 28;
      // kept inside the view, so on a narrow portrait screen the bubble is never cut off at the edge
      const hx = Math.max(this.camera.x + w / 2 + 8, Math.min(this.camera.x + this.camera.viewportWidth - w / 2 - 8, this.player.x));
      const hy = Math.max(this.camera.y + 130, this.player.y - 118);
      ctx.fillStyle = 'rgba(20, 38, 26, 0.82)';
      ctx.beginPath();
      ctx.roundRect(hx - w / 2, hy - 22, w, 34, 17);
      ctx.fill();
      ctx.fillStyle = '#fff3c4';
      ctx.fillText(h.text, hx, hy);
      ctx.restore();
    }

    if (this.tide?.on) this.drawTideFront(ctx);
    profMark(ctx, 'front');
    ctx.restore(); // end world transform
    // (the stage's runtime pieces in screen px, with the chase and watch edges: layer 'screen')
    if (this.pieces.length) drawPieces(this.pieces, ctx, 'screen', this.pieceHost);
    if (this.proto?.watch && !this.follow) this.drawWatchEdge(ctx, this.camera.viewportWidth, this.camera.viewportHeight);
    // (a horn lookout watching his floor from off the screen: the edge it watches from glows, and pulses while it bristles; w4Play.ts)
    const lookEdge = this.w4?.lookEdge(this.player.x, this.camera.x, this.camera.viewportWidth, this.gameTime);
    if (lookEdge) drawAmberEdge(ctx, lookEdge.fromLeft, lookEdge.k, this.camera.viewportWidth, this.camera.viewportHeight);

    // 3. Render Foreground Foliage (Framing screen edges)
    const bloom = !!rig && this.quality === 0 && polishTier() === 0;
    let veilVignette: HTMLCanvasElement | null = null;
    let washVignette: ReturnType<typeof takeVignetteUnder> = null;
    setWeatherAvoid(this.player.x - this.camera.x, this.player.y - 28 - this.camera.y);
    if (lair) drawLairFront(ctx, lair, lairView, this.gameTime);
    // 3-10's last phase: the cave goes dark, so the Prowler (faintly, and lit as he winds up) and his eyes are drawn back over it
    if (lair === 'prowler' && this.boss && this.bossDef && !this.boss.defeated && prowlerGlow() < 0.98) {
      ctx.save();
      ctx.translate(-snapCam(this.camera.x, snap) + shakeX, -snapCam(this.camera.y, snap) + shakeY);
      drawBossOverDark(ctx, this.boss, this.bossDef, this.currentStage.config.worldIndex, this.currentStage.arena?.floor ?? 560, this.gameTime, (1 - prowlerGlow()) / (1 - 0.16), this.currentStage.arena ?? undefined, this.openMul);
      this.drawPopups(ctx);
      ctx.restore();
    }
    else {
      // (a frame the dark veil is drawn over, with nothing of the screen's own between the two but the overlay's weather: the veil carries
      // the edge vignette under it, one full-screen picture a frame where there were two; zoneArt.ts drawDarkness `under`)
      if (this.darkShow > 0.01 && !bloom && !this.w5 && this.drowsyShow <= 0.01) veilVignette = takeVignette(world.id, this.camera.viewportWidth, this.camera.viewportHeight);
      // (World 5's light, a row's or the older one, is laid straight over it: the light's pictures carry it)
      else if (!bloom && (this.w5?.lightView || this.w5?.oldLight)) washVignette = takeVignetteUnder(world.id, this.camera.viewportWidth, this.camera.viewportHeight);
      setThunderOwned(!!this.currentStage.hands); // (ENG-W6LEAF: his two hands on a wall: a flash there is the thunder's)
      if (this.openW) setWeatherFloor(this.openAirTop); // (ENG-SWIM: no firefly under the ground or the water)
      // (a gray toy has none of the world's hanging vines, leaves or shade in front of it either: pieces/grayPiece.ts)
      if (this.openW && skyHour()) setHangLift(this.openHang);
      if (this.currentStage.swoop) { setHangLift(NOTHING_HANGS); setWeatherFloor(NO_AIR); } // (ENG-SWIM: over the wood there is no light but the moon's: no glowing strands at the picture's top, no green lights about him; the lead 12-24)
      setVignetteOff(this.pieces.some((q) => q.evenLight)); // (ENG-W6HERD)
      // (nor has a level in its own colours, sheetSkin.ts; nor the dark at the edges: upright it lay over him too)
      if (!skinOn() && !this.currentStage.gray && !this.currentStage.clearNight /* [ENG-W5F] */ && !ownFloors && !this.currentStage.ownLight && !this.currentStage.bareAir && !this.stroke?.bareAir && !this.pieces.some((q) => q.ownAir)) renderOverlay(ctx, world.id, this.camera.x, this.camera.viewportWidth, this.camera.viewportHeight, this.gameTime, this.quality > 0, ownScene, false, !this.pieces.some((q) => q.noStrands)); // (noStrands: ENG-W6HERD)
      if (this.openW || this.currentStage.swoop) setWeatherFloor(null);
      setHangLift(null);
    }
    if (bloom) drawBloom(ctx, rig, this.camera.viewportWidth, this.camera.viewportHeight);
    this.w5?.drawLight(ctx, this.camera.viewportWidth, this.camera.viewportHeight, this.gameTime, this.camera, washVignette);
    drawDrowsyVeil(ctx, this.camera.viewportWidth, this.camera.viewportHeight, this.drowsyShow, this.gameTime);
    if (this.w5) {
      ctx.save();
      ctx.translate(-snapCam(this.camera.x, snap) + shakeX, -snapCam(this.camera.y, snap) + shakeY);
      this.drawPopups(ctx);
      ctx.restore();
    }
    if (this.fillVeil()) {
      const cx0 = this.camera.x;
      const cy0 = this.camera.y;
      const { lights, dark } = this.veilDraw;
      drawDarkness(ctx, this.camera.viewportWidth, this.camera.viewportHeight, this.darkShow, { x: this.player.x - cx0, y: this.player.y - 30 - cy0 }, lights!, this.gameTime, veilVignette || skyHour() ? { ...dark, under: veilVignette, even: skyHour() ? vignetteRing(this.camera.viewportWidth, this.camera.viewportHeight) : undefined } : dark);
      // (in an hour of its own: where it glows he can stand, darkTops.ts, ENG-LIGHT)
      if (skyHour()) drawDarkTops(ctx, this.platforms, { x: cx0, y: cy0, w: this.camera.viewportWidth, h: this.camera.viewportHeight }, this.litAt, this.darkShow, this.nightPiece, this.openW?.rows);
    }
    // (the stage's runtime pieces that glow in the dark and light nothing, over the veil: layer 'glow')
    if (this.pieces.length) drawPieces(this.pieces, ctx, 'glow', this.pieceHost);
    // (a carved picture growing out of its wall, or going back into it: over the stage, which stands still)
    if (this.picture) { if (!this.pictureBack) this.keepBack(ctx); this.drawPicture(ctx); }
    // a roof-rail hunter over the veil: its open eyes, and off screen and near, the jagged pulse on that edge (railArt.ts)
    if (this.cast?.railers.length) {
      const cam = { x: this.camera.x, y: this.camera.y, w: this.camera.viewportWidth, h: this.camera.viewportHeight };
      for (const m of this.cast.railers) {
        drawRailEyes(ctx, m.def, m.s, tellOf(m.def, this.easy), cam.x, cam.y, cam.w);
        drawRailPulse(ctx, m.def, m.s, this.gameTime, this.easy, cam);
      }
    }
    if (this.watchEyes) {
      // World 3's watcher: two amber eyes, over the darkness so they always show
      const e = this.watchEyes;
      const ex = e.x - this.camera.x, ey = e.y - this.camera.y;
      ctx.save();
      ctx.globalAlpha = e.a;
      // the shape of something big around them, darker than the cave, so the eyes read on a lit stretch too
      const shade = ctx.createRadialGradient(ex, ey + 8 * e.s, 4, ex, ey + 8 * e.s, 95 * e.s);
      shade.addColorStop(0, 'rgba(2, 8, 6, 0.75)');
      shade.addColorStop(1, 'rgba(2, 8, 6, 0)');
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.ellipse(ex, ey + 8 * e.s, 110 * e.s, 70 * e.s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'lighter';
      for (const side of [-1, 1]) {
        const cx = ex + side * 26 * e.s, cy = ey;
        const halo = ctx.createRadialGradient(cx, cy, 2, cx, cy, 34 * e.s);
        halo.addColorStop(0, 'rgba(253, 224, 71, 0.9)');
        halo.addColorStop(1, 'rgba(234, 88, 12, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, cy, 34 * e.s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      for (const side of [-1, 1]) {
        const cx = ex + side * 26 * e.s, cy = ey;
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        // a cat's eye: an almond, tilted up at the outside, thinner as it narrows
        ctx.ellipse(cx, cy, 15 * e.s, (8 - 5 * e.narrow) * e.s, side * -0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1c1206';
        ctx.beginPath();
        ctx.ellipse(cx, cy, 2.6 * e.s, (7 - 4 * e.narrow) * e.s, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    // (a little one spooked back off the screen: its edge marker, under the iris)
    if (this.follow) this.drawSpookMarks(ctx, dpr);
    // (a want's thing off his screen while he is in its room: its edge marker, ENG-CAM39 job 16)
    if (this.kit) this.drawThingMarks(ctx, dpr);
    // (the hunted ground on the screen: the hush's cool and vignette, and the last lantern's warm glow on its edge when it is off the view)
    if (this.currentStage.hush) this.drawHushScreen(ctx);
    this.drawIris(ctx);

    if (this.entrance && this.boss && this.bossDef && this.currentStage.arena) {
      const head = weakRect(this.boss, this.bossDef, this.currentStage.arena.floor);
      drawEntrance(
        ctx,
        {
          vw: this.camera.viewportWidth,
          vh: this.camera.viewportHeight,
          eyeX: head ? head.x + head.w / 2 - this.camera.x : this.camera.viewportWidth / 2,
          eyeY: head ? head.y + head.h / 2 - this.camera.y : this.camera.viewportHeight / 2,
          name: this.bossDef.name,
          color: this.bossDef.color,
          eyeRgb: this.bossDef.entrance?.eye,
          darkRgb: this.bossDef.entrance?.dark,
        },
        entranceBeat(this.entrance.t, this.entrance.total, !!this.entrance.tea),
        this.gameTime
      );
    }

    if (this.mc) this.renderMeecaScreen(ctx, dpr);
    if (this.slideRun) {
      const p = this.player;
      const at = (x: number, y: number): [number, number] => [(x - this.camera.x) * this.zoom, (y - this.camera.y) * this.zoom];
      this.slideRun.overlay(ctx, dpr, this.viewCssW, this.viewCssH, at, at(heroMid(p), p.y - 130));
    }

    ctx.restore(); // end DPR transform
    profMark(ctx, 'overlay');
    profEnd(this.player.x, (what, detail) => recorder.event(what, detail));
  }

  /**
   * 4-9's spire doors (spire/spireDoor.ts). Standing in a mouth, the input's vine rule is on (Up there is no jump: the touch layer's slide
   * up, the keys' Up and the stick's up all read as Up) and Up takes him in. While a transit runs the stage is held (no physics, no harm):
   * he is put at the frame's x on the door's floor, the camera's middle follows the frame (the spire turns half round), and at its end he
   * stands in the far mouth (or back out of a dead end), facing on. Returns true while a transit holds the frame.
   */
  private stepSpireDoor(dt: number): boolean {
    const p = this.player, doors = this.spire!.doors!;
    if (!this.doorRun) {
      if (!p.grounded || p.climbing || p.hanging || this.isGameOver) return false;
      const d = doorAt(doors, p.x, p.y);
      if (!d || !this.input.state.up || this.input.state.jumpPressed) return false;
      // (a dead end says nothing: its mouth's rock fall shows it, and Dot is quiet on this climb, World 4's mix 4-9)
      this.doorRun = { door: d, t: 0 };
      this.offTopEnd();
    }
    const run = this.doorRun!;
    run.t += dt;
    const f = doorFrame(run);
    Object.assign(p, { x: f.x, y: run.door.y, vx: 0, vy: 0, grounded: true });
    p.invincibleTimer = Math.max(p.invincibleTimer, 0.3);
    this.input.state.up = false;
    this.input.state.jumpPressed = false;
    if (f.done) {
      this.doorRun = null;
      p.facing = run.door.to === null ? (p.facing === 1 ? -1 : 1) as 1 | -1 : p.facing;
      this.input.onVine = false;
      return false;
    }
    this.gameTime += dt;
    this.updateCamera(dt);
    return true;
  }

  /** the stage's pickups, the exit totem among them (render's world pass; on a turning spire, renderSpire draws them through the
   *  projecting context, spire/spireCtx.ts) */
  /** (`exit`: true the way out alone, false everything but it: a turning spire stands it in its wall, renderSpire; unset, all) */
  private drawCollectibles(ctx: CanvasRenderingContext2D, exit?: boolean) {
    this.collectibles.forEach((item) => {
      if (exit !== undefined && exit !== (item.type === 'exit_totem')) return;
      if (item.type === 'exit_totem' && this.currentStage.endsSelf) return;
      if (!this.onScreen(item.x, item.y, 260)) return;
      // (a thing in a search fern: the fern draws it, fernArt.ts)
      if (item.searchFern) return;
      if (item.own) return; // (ENG-W6LEAF: its piece draws it)
      // (a petal still in the rock of a hall that has not fallen: dugFinds.ts, ENG-W7DIG)
      if (item.hidden && (item.type === 'flower' || item.plain)) return;
      // (a petal riding a log under a bank is hidden with it, never drawn over the bank's art)
      if (item.rides && this.riderHidden(item)) return;
      if (this.w5?.shut(item)) return;
      // World 5's painted pink bell (Pell's note) and the painted exit totem
      if (this.w5?.drawItem(ctx, item, this.gameTime, this.currentStage.config.worldIndex)) return;
      if (item.type === 'seed') {
        if (!item.collected && !drawSeedArt(ctx, item, this.gameTime, this.currentStage.config.worldIndex, this.currentStage.config.miniIndex)) drawSeed(ctx, item, this.gameTime);
        return;
      }
      // a reed cage hanging over the water: the kit draws it (puzzlePlay.ts), and the little one hopping home once it is free
      if (item.type === 'cage' && this.kit?.holdsCage(item)) {
        if (item.collected) drawW2Cage(ctx, item, this.gameTime, true);
        return;
      }
      // World 2's painted reed cages, and the little one hopping home once it is free
      if (item.type === 'cage' && item.critter && drawW2Cage(ctx, item, this.gameTime, false, !!this.follow)) return;
      // (the post's letters and replies, post.ts: their art, else the plain petal)
      if ((item.mark === 'letter' || item.mark === 'reply') && !item.collected && this.currentStage.post && drawPostItem(ctx, item, this.gameTime, this.currentStage.post.art)) return;
      drawCollectible(ctx, item, this.gameTime, this.currentStage.config.worldIndex, this.currentStage.config.miniIndex);
    });
  }

  /**
   * 4-9's turning spire (spire/spire.ts, spireArt.ts): the backdrop, then the spire with its ledges drawn round (the stage's platforms are
   * its ledges, every turn's copy), then him at its front in the world's own transform (at the view's middle the round draw is the flat
   * one). The pieces a spire stage may hold get their round draw as they are built (ENG-49A's plan): the bare spire draws only these.
   */
  /** the particles (the dust, the debris, the sparks: emit), in world px: the flat world pass's, and on a turning spire through the
   *  projecting context, each at its own world point round the spire (renderSpire; ENG-SPIRECRUMBLE job 4) */
  private drawParticles(ctx: CanvasRenderingContext2D) {
    this.particles.forEach((pt) => {
      if (pt.type !== 'star') return drawFxParticle(ctx, pt);
      // a four-pointed sparkle
      const r = pt.size * (pt.life / pt.maxLife);
      const k = r * 1.7;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.moveTo(pt.x, pt.y - k);
      ctx.quadraticCurveTo(pt.x, pt.y, pt.x + k, pt.y);
      ctx.quadraticCurveTo(pt.x, pt.y, pt.x, pt.y + k);
      ctx.quadraticCurveTo(pt.x, pt.y, pt.x - k, pt.y);
      ctx.quadraticCurveTo(pt.x, pt.y, pt.x, pt.y - k);
      ctx.fill();
    });
  }

  private renderSpire(ctx: CanvasRenderingContext2D, dpr: number, world: (typeof WORLDS_DATA)[number], s: SpireSpec) {
    const worldId = world.id;
    const vw = this.camera.viewportWidth, vh = this.camera.viewportHeight;
    const stripVh = vh > vw ? (WORLD_VIEW_H * vw) / PORTRAIT_VIEW_W : vh;
    // (the backdrop only round the rock: the rock is opaque, so what it covers is never drawn, spireArt.ts clipOutsideRock)
    // (how much the far face is at the front: its falls behind the spire and its own light, spire.ts farness)
    const far = farness(s, this.camera.x + vw / 2);
    // (and the backdrop's own foot is in a far bank of cloud: a spire has no ground to cover it. What that bank hides whole, the strips' foot,
    //  the mist and the falls under its line, is never painted: it was, every frame, ENG-SPIREFOOT 2)
    const cloudAt = stripsFoot(worldId, this.camera.y, vh, stripVh);
    ctx.save();
    clipOutsideRock(ctx, s, vw / 2, this.camera.y, vw, vh, farCloudShows(cloudAt, vh));
    renderScenery(ctx, worldId, this.camera.x, this.camera.y, vw, vh, this.gameTime, this.quality > 0, stripVh);
    // (a far view laid by its level, layer 'far': after the strips, behind the rock and everything in the world, as on a flat stage)
    if (this.pieces.length) drawPieces(this.pieces, ctx, 'far', this.pieceHost);
    // (the far face: the falls pour past behind the spire, World 4's own falls, faded in by the angle round)
    if (far > 0.02) drawSpireFalls(ctx, vw / 2, s.r, FAR_LIGHT.fallsOut, vh, this.gameTime, far);
    ctx.restore();
    ctx.save();
    clipOutsideRock(ctx, s, vw / 2, this.camera.y, vw, vh);
    drawFarCloud(ctx, this.camera.x, vw, vh, this.gameTime, dpr * this.zoom, cloudAt, s.top - this.camera.y < cloudAt - vh * 0.25 ? [vw / 2 - s.r + 2, vw / 2 + s.r - 2] : null);
    if (far > 0.02) drawSpireSpray(ctx, vw / 2, s.r, cloudAt - FOOT_MIST.far.over, this.gameTime, far);
    ctx.restore();
    profMark(ctx, 'bg');
    const k = dpr * this.zoom, t = this.gameTime;
    drawSpire(ctx, s, { centre: this.camera.x + vw / 2, camY: this.camera.y, axis: vw / 2, vw, vh, k, t, look: !!this.panelLook }, this.platforms);
    profMark(ctx, 'ground');
    // (the stage's own things, drawn round by their own draw code through the projecting context, spire/spireCtx.ts: World 4's pieces
    //  (its chimes, fronds and the rest: w4Play), the gusts' strips, the ropes, the flags, the pickups and the exit, the stage's pieces)
    const view = { x0: this.camera.x, x1: this.camera.x + vw, y0: this.camera.y, y1: this.camera.y + vh };
    // (first what is in the rock's own face, at the rock: the climbing vines and trunks, the doors' mouths)
    const cv = { centre: this.camera.x + vw / 2, camX: this.camera.x, camY: this.camera.y, axis: vw / 2, k };
    const face = this.spireCtx.begin(ctx, s, cv);
    glowView(ctx, k);
    renderWorldObjects(face, worldId, [], this.swingVines, [], this.camera, t, this.platforms);
    glowView(null);
    for (const d of s.doors ?? []) { drawDoorMouth(face, d.x, d.y, d.to !== null); if (d.to !== null) drawDoorMouth(face, d.to, d.y, true); }
    // (the way out is a door in the wall too: its gate stood on the ledge's front, off the tower, over a second, smaller door;
    //  its sill a few px into the ledge, as the doors' are)
    face.save();
    face.translate(0, 9);
    this.drawCollectibles(face, true);
    face.restore();
    this.spireCtx.end();
    // (then what stands on the ledges, at the ledges' front, so a thing's foot meets the ledge's top as it is drawn round: the exit too)
    const w = this.spireCtx.begin(ctx, s, { ...cv, out: s.depth });
    // (every way up, leaning on the ledges' fronts: spire/spireClimb.ts)
    drawSpireClimbs(w, this.vines, view);
    this.w4?.drawUnder(w, view);
    if (this.pieces.length) { drawPieces(this.pieces, w, 'wall', this.pieceHost); drawPieces(this.pieces, w, 'under', this.pieceHost); drawPieces(this.pieces, w, 'back', this.pieceHost); }
    this.w4?.drawBack(w, t, view, this.currentStage.zones ?? [], this.platforms);
    drawZoneBases(w, this.currentStage.zones, { x: this.camera.x, y: this.camera.y, w: vw, h: vh }, t);
    if (this.ropes.length) drawRopes(w, this.ropes, t, { load: this.ropeLoad.amt > 0 ? this.ropeLoad : undefined });
    this.drawWaterAndFlags(w, world);
    this.drawCollectibles(w, false);
    this.w4?.drawOverShrine(w, t);
    if (this.pieces.length) drawPieces(this.pieces, w, 'world', this.pieceHost);
    this.spireCtx.end();
    profMark(ctx, 'decor');
    ctx.save();
    ctx.translate(-snapCam(this.camera.x, k), -snapCam(this.camera.y, k));
    const p = this.player;
    if (this.glideOpen > 0.02 && !p.grounded && !p.climbing && !p.isVineSwinging && !p.hanging) {
      const lean = Math.max(-1, Math.min(1, p.vx / 285));
      const fade = this.glide.left < 0.3 ? 0.4 + this.glide.left * 2 : 1;
      if (!drawGlideSprite(ctx, p.x, p.y, this.glideOpen, this.gameTime, lean, fade)) drawGlideLeaf(ctx, p.x, p.y, this.glideOpen, this.gameTime, lean, fade);
    }
    // (going through a door he fades into the mouth and out of the far one: spire/spireDoor.ts doorFrame)
    const show = this.doorRun ? doorFrame(this.doorRun).show : 1;
    if (show > 0.02) {
      ctx.globalAlpha = show;
      heroClipsLive(true);
      drawHeroSloth(ctx, p, this.gameTime);
      heroClipsLive(false);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    profMark(ctx, 'hero');
    const wf = this.spireCtx.begin(ctx, s, { centre: this.camera.x + vw / 2, camX: this.camera.x, camY: this.camera.y, axis: vw / 2, k, out: s.depth });
    if (this.pieces.length) drawPieces(this.pieces, wf, 'front', this.pieceHost);
    this.w4?.drawFront(wf, this.platforms, t);
    // (the particles, as on a flat stage after him: a crumbling ledge's debris, his jump and landing dust, a re-formed ledge's spark, each at
    //  its own world point round the spire; ENG-SPIRECRUMBLE job 4: the spire drew none)
    this.drawParticles(wf);
    // (the zones' own effects over him: a gust's streaks down its lane, zoneArt.ts drawZoneEffects; the lead's send-back 12-19)
    drawZoneEffects(wf, this.currentStage.zones, { x: this.camera.x, y: this.camera.y, w: vw, h: vh }, t);
    this.spireCtx.end();
    // (the far face's own light over everything there, him too: cool and dim, faded in by the angle round)
    if (far > 0.02) {
      ctx.globalAlpha = far * FAR_LIGHT.alpha;
      ctx.fillStyle = FAR_LIGHT.tint;
      ctx.fillRect(0, 0, vw, vh);
      ctx.globalAlpha = 1;
    }
    // (the words over him, last in the world as on a flat stage, and flat: each stands where its place is seen round the spire, and goes with it round the
    //  back. The spire drew none: "CHECKPOINT!" was never seen in 4-9; DIRECT-64)
    const mid = this.camera.x + vw / 2;
    ctx.save();
    ctx.translate(-snapCam(this.camera.x, k), -snapCam(this.camera.y, k));
    this.drawPopups(ctx, (x) => {
      const a = angleAt(s, x, mid);
      return Math.abs(a) > Math.PI / 2 ? null : mid + sideX(s, a, s.depth);
    });
    ctx.restore();
    if (this.pieces.length) { drawPieces(this.pieces, ctx, 'screen', this.pieceHost); drawPieces(this.pieces, ctx, 'glow', this.pieceHost); }
    this.drawIris(ctx);
  }

  // --- Meeca's stage (meecaPlay.ts does the work; these lend it his physics, the camera, the canvas and the clear) ---
  private startMeeca(st: import('./meecaStage.ts').MeecaStage) {
    const engine = this;
    warmMeecaArt();
    // (the last path's dark has its own words: Flicker's)
    this.zoneHinted.dark = true;
    const kitOf = () => this.kit;
    this.mc = new MeecaPlay(st, {
      kit: kitOf,
      stageId: this.currentStage.config.id,
      get view() {
        const c = engine.camera;
        return { x0: c.x, x1: c.x + c.viewportWidth, y0: c.y, y1: c.y + c.viewportHeight };
      },
      get player() {
        return engine.player;
      },
      win: () => {
        if (this.isGameOver) return;
        this.isGameOver = true;
        const p = this.player;
        const stars = calculateLevelStars(this.gameTime, 0, p.hp / p.maxHp, 1, this.statLivesLost);
        this.report(true, stars);
        recorder.event('finish', Math.round(this.gameTime));
        this.callbacks.onVictory(stars, Math.round(this.gameTime), this.runScore);
      },
      score: (n) => (this.runScore += n),
      stepAt: (dir) => !!this.stepAt(dir),
      artReady: meecaArtReady,
      sfx: (kind) => {
        if (sound.playPuzzle(kind)) return;
        if (kind === 'scratch') sound.playTreeClimb();
        else if (kind === 'cut') sound.playRelicFound();
        else if (kind === 'blink') sound.playWhoosh();
        else if (kind === 'card') sound.playLevelStart();
        else if (kind === 'next' || kind === 'step') sound.playStep();
        else if (kind === 'blanket') sound.playCheckpoint();
      },
    });
  }

  /** where Meeca's stage's view was last frame (meecaCamCap) */
  private mcCam: { x: number; y: number; px: number; py: number; free: number } | null = null;
  /**
   * Meeca's stage: the view never whips. Coming into a room, a sapling's fling, a trunk's lean and the scenes' own framing each moved it
   * 40 to 93 px in a frame for several frames (QA 2026-10-31: "Meeca at the edge, then a 300 px jump" in rooms 2-3), so it moves at most
   * MEECA_CAM_V a second, unless that would leave her out of the view.
   */
  private meecaCamCap(dt: number) {
    const c = this.camera;
    const last = this.mcCam;
    const p = this.player;
    // (not when she was put somewhere: back at a flag, a room started again: the view goes there as it always has, for a second)
    const put = !last || Math.abs(p.x - last.px) >= 200 || Math.abs(p.y - last.py) >= 200;
    const free = put ? 1 : Math.max(0, (last?.free ?? 0) - dt);
    if (last && free <= 0) {
      const mx = MEECA_CAM_V.x * dt, my = MEECA_CAM_V.y * dt;
      const x = Math.max(last.x - mx, Math.min(last.x + mx, c.x));
      const y = Math.max(last.y - my, Math.min(last.y + my, c.y));
      // (she stays inside it: past the cap, it moves only as far as keeps her that far from its edge)
      const m = 60;
      const kx = Math.max(p.x + m - c.viewportWidth, Math.min(p.x - m, x));
      const ky = Math.max(p.y + 20 - c.viewportHeight, Math.min(p.y - 110, y));
      c.x = kx;
      c.y = ky;
    }
    this.mcCam = { x: c.x, y: c.y, px: p.x, py: p.y, free };
  }

  /** Meeca's stage: a hint from Flicker, asked for from the pause menu (null when he cannot be asked now) */
  meecaHint(): string | null {
    return this.mc?.canAsk ? this.mc.askHint() : null;
  }

  /** the words Meeca's stage has on the screen now (meecaPlay.ts screenWords), for the page's text; none on any other stage */
  meecaWords(): Array<{ kind: 'card' | 'thought' | 'pell' | 'scene'; text: string }> {
    return this.mc?.screenWords() ?? [];
  }

  /** Meeca's stage on top of the play, in CSS px: the night and its lights, her thought, the others' bubbles, the card, the story box, the fade */
  private renderMeecaScreen(ctx: CanvasRenderingContext2D, dpr: number) {
    const mc = this.mc!;
    const W = this.viewCssW || this.camera.viewportWidth * this.zoom;
    const H = this.viewCssH || this.camera.viewportHeight * this.zoom;
    const z = this.zoom;
    const sx = (x: number) => (x - this.camera.x) * z;
    const sy = (y: number) => (y - this.camera.y) * z;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // the night, and the close lights that bring the colour back
    const st = mc.st;
    const lights: Array<{ x: number; y: number; r: number; c: string; a: number }> = [];
    if (mc.flicker.on) lights.push({ x: sx(mc.flicker.x), y: sy(mc.flicker.y), r: 120 * z, c: 'rgba(220, 255, 170, A)', a: 0.45 * mc.flicker.show });
    // her own soft moonlight: in the camp she is one brown sloth among the sleeping soldiers, and on the trail she stood on dark dirt,
    // "almost missing" (Matt, 2026-10-31); a pale glow round her keeps her the one that reads
    lights.push({ x: sx(this.player.x), y: sy(this.player.y - 46), r: 78 * z, c: 'rgba(205, 215, 255, A)', a: 0.32 });
    // and what she carries glows a little at her hands while she holds it (QA 2026-10-31: at night the cake or pinecone in her arms
    // was hard to see, nothing said she still had it)
    if (this.kit?.heldThing()) lights.push({ x: sx(this.player.x + this.player.facing * 10), y: sy(this.player.y - 50), r: 44 * z, c: 'rgba(255, 228, 160, A)', a: 0.5 });
    for (const c of st.camp) if (c.n === 'fire' || c.n === 'stakeLit') lights.push({ x: sx(c.x), y: sy(c.y - 40), r: 170 * z, c: 'rgba(255, 170, 90, A)', a: 0.4 });
    if (mc.phase !== 'play') for (const x of st.clearing.stakes) lights.push({ x: sx(x + 14), y: sy(st.clearing.y - 78), r: 130 * z, c: 'rgba(255, 200, 120, A)', a: 0.35 });
    for (const l of this.kit?.lights() ?? []) if (l.r > 400) lights.push({ x: sx(l.x), y: sy(l.y), r: Math.min(420, l.r * 0.4) * z, c: 'rgba(225, 232, 255, A)', a: 0.35 });
    drawNightGrade(ctx, W, H, lights, Math.min(1, this.darkShow));
    // under the HUD's band at the top (the counter and the Menu)
    const top = H > W ? 96 : H <= 430 ? 66 : 84;
    const p = this.player;
    let tb: { x: number; y: number; w: number; h: number } | null = null;
    this.mcThoughtBox = null;
    if (mc.thought && mc.phase !== 'card') {
      const a = Math.min(1, (mc.t - mc.thought.at) / 0.2, (mc.thought.until - mc.t) / 0.3);
      const tr = mc.next;
      const wb = tr ? wordsBox(tr) : null;
      // (never over her or the way ahead of her: the law, D10)
      const law = this.mcLaw;
      const pv = this.mcProbe;
      law.body.x0 = sx(heroLeft(p)) - 10;
      law.body.y0 = sy(p.y - p.height) - 10;
      law.body.x1 = sx(heroRight(p)) + 10;
      law.body.y1 = sy(p.y) + 6;
      pv.px = p.x;
      pv.py = p.y;
      pv.pw = p.width;
      pv.ph = p.height;
      pv.zoom = z;
      pv.camX = this.camera.x;
      pv.camY = this.camera.y;
      pv.cssW = W;
      pv.cssH = H;
      pv.facing = p.facing;
      pv.climbing = p.climbing;
      pv.grounded = p.grounded;
      pv.vy = p.vy;
      aheadZone(pv, law.ahead);
      law.facing = p.facing;
      tb = drawThought(ctx, mc.thought.text, sx(p.x), sy(p.y - 92), W, H, top, Math.max(0, a), wb && { x0: sx(wb.x0), y0: sy(wb.y0), x1: sx(wb.x1), y1: sy(wb.y1) }, law);
      this.mcThoughtBox = tb;
    }
    if (mc.bubble) {
      const b = mc.bubble;
      const a = Math.max(0, Math.min(1, (mc.t - b.at) / 0.2, (b.until - mc.t) / 0.3));
      // (by the speaker: Flicker where he is; the Butler over his arch)
      let bx = sx(mc.flicker.x);
      let by = sy(mc.flicker.y - 26);
      if (b.who === 'butler') {
        const g = this.kit?.butlerAt();
        if (g) {
          bx = sx(g.x);
          by = sy(g.y - 130);
        }
      }
      drawSay(ctx, b.who, b.text, bx, by, W, H, top, a, tb);
    }
    const cardA = mc.phase === 'card' ? 1 : mc.cardOut >= 0 && mc.cardOut < 1 ? 1 - mc.cardOut : 0;
    drawTitleCard(ctx, W, H, cardA, mc.t, mc.cardWaiting);
    if (mc.sceneLine && mc.line >= 0) drawSceneBox(ctx, W, H, mc.scene, mc.line, Math.min(1, (mc.t - mc.lineAt) / 0.25 + 0.4), mc.t);
    if (mc.fade > 0) {
      ctx.fillStyle = 'rgba(8, 6, 22, ' + mc.fade + ')';
      ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
  }

  // --- 7-4's slide (w7SlideRun.ts does the work; these hand it the engine's hearts, platforms and canvas) ---
  private startSlide(st: import('./w7Slide.ts').SlideStage) {
    this.slideRun = new SlideRun(st, {
      easy: this.easy,
      loseHeart: () => {
        const p = this.player;
        if (this.isGameOver) return;
        this.statHeartsLost++;
        p.hp = Math.max(0, p.hp - 1);
        this.hurtBy = null;
        recorder.event('hurt', p.hp);
        if (p.hp <= 0) this.loseLife('hurt');
      },
      score: (n) => (this.runScore += n),
      shake: (n) => (this.camera.trauma = Math.min(1, this.camera.trauma + n)),
      floorGoes: groundGoes,
      dropFloor: (ids) => {
        const gone = (pl: Platform) => !ids.includes(pl.id);
        this.platforms = this.platforms.filter(gone);
        this.drawPlats = this.drawPlats.filter(gone);
        this.paintedPlats = this.paintedPlats.filter(gone);
        this.player.grounded = false;
      },
      comeOut: (x, y) => {
        const p = this.player;
        p.x = x;
        p.y = y;
        p.vx = 420;
        p.vy = -120;
        p.grounded = false;
        this.checkpoint = { x: this.slideRun!.st.chamberFlag.x, y: this.slideRun!.st.chamberFlag.y };
        this.camera.x = x - this.camera.viewportWidth * 0.3;
        this.camera.y = y - this.camera.viewportHeight * 0.5;
        this.irisOpen = IRIS_OPEN_SECS;
      },
    });
  }

  private stepSlide(dt: number) {
    const run = this.slideRun!;
    const p = this.player;
    this.input.kickNear = false;
    this.input.onVine = false;
    this.input.onRope = false;
    if (!this.isGameOver) run.step(dt, this.input.state);
    this.camera.trauma = Math.max(0, this.camera.trauma - dt * 2.5);
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
    this.callbacks.onProgressUpdate(0, 1, this.runScore, p.hp, 0.35 + 0.4 * run.sim.ratio(), null, 0);
  }

  // --- Dot's netting flight (dotFlightRun.ts does the work; these hand it the engine's input, hearts, camera and canvas) ---
  private startDot(st: import('./dotFlightStage.ts').DotStage) {
    this.dotRun = new DotRun(st, {
      stageId: this.currentStage.config.id,
      guide: (text, seconds) => this.guide(text, seconds),
      float: (text, x, y, color) => this.addFloatingText(text, x, y, color, 1.2),
      loseHeart: () => {
        const p = this.player;
        if (this.isGameOver) return;
        this.statHeartsLost++;
        p.hp = Math.max(0, p.hp - 1);
        this.hurtBy = null;
        recorder.event('hurt', p.hp);
        if (p.hp <= 0) this.loseLife('hurt');
      },
      score: (n) => (this.runScore += n),
      shake: (n) => (this.camera.trauma = Math.min(1, this.camera.trauma + n)),
      win: () => {
        if (this.isGameOver) return;
        this.isGameOver = true;
        const p = this.player;
        const stars = calculateLevelStars(this.gameTime, 0, p.hp / p.maxHp, 1, this.statLivesLost);
        this.report(true, stars);
        this.callbacks.onVictory(stars, Math.round(this.gameTime), this.runScore);
      },
    });
  }

  /** the control-test recorder in her flight: her, not Pokey (dotRecord.ts) */
  private dotLog = new DotLog();
  private recordDot(run: DotRun) {
    const st = this.input.state;
    const lines = this.dotLog.step(run.fl, run.lastEvents, { dir: (st.right ? 1 : 0) - (st.left ? 1 : 0), down: !!st.jumpHeld }, this.gameTime);
    for (const l of lines) {
      if (l.k === 'p') recorder.pokey(l.x, l.y, l.vx, l.vy, l.state, l.section);
      else if (l.k === 'i') recorder.intent(l.name, l.arg);
      else recorder.event(l.what, l.detail);
    }
  }

  private stepDot(dt: number) {
    const run = this.dotRun!;
    const p = this.player;
    // the touch recogniser reads these: a short slide up flaps while she has a flap in hand; nothing is ever a kick or a climb
    this.input.airJumpReady = run.fl.canFlap();
    this.input.kickNear = false;
    this.input.onVine = false;
    this.input.onRope = false;
    // (nor a swing, a bush or a carving spot: left set from the stage before, they bent her flaps, CT-20)
    this.input.onSwing = false;
    this.input.inCover = false;
    (this.input as { carveSpot?: boolean }).carveSpot = false;
    this.input.megaReady = true;
    if (!this.isGameOver || run.fl.through) run.step(dt, this.input.state);
    else run.lastEvents = [];
    this.checkpoint = { ...run.fl.checkpoint };
    // her flowers are the stage's checkpoints: the ones up to hers are reached (Continue after a game over comes back to hers)
    for (const cp of this.currentStage.checkpoints ?? []) if (!cp.reached && cp.x <= run.fl.checkpoint.x + 1) cp.reached = true;
    p.x = run.fl.x;
    p.y = run.fl.y + 22;
    p.vx = run.fl.vx;
    p.vy = run.fl.vy;
    p.facing = run.fl.face;
    if (recorder.on) this.recordDot(run);
    // the moment at the gap: the view closes in a touch
    const z = 1 + 0.12 * run.moment();
    if (Math.abs(z - this.bossZoom) > 0.002) {
      this.bossZoom = z;
      this.applyZoom();
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      else ft.y -= 35 * dt;
    }
    if (this.stageHint && (this.stageHint.life -= dt) <= 0) this.stageHint = null;
    this.camera.trauma = Math.max(0, this.camera.trauma - dt * 2.5);
    run.camera(this.camera, dt);
    this.callbacks.onProgressUpdate(run.fl.through ? 1 : 0, 1, this.runScore, p.hp, run.ratio(), null, 0);
    this.markWayDodge(dt);
  }

  private hudLeftAt = -1e9;
  private hudLeftY = -1;
  /** where the HUD's hearts and lives end (css px from the top), looked up twice a second; -1 when there is no HUD (tests) */
  private hudLeftBottom(): number {
    const now = performance.now();
    if (now - this.hudLeftAt < 500) return this.hudLeftY;
    this.hudLeftAt = now;
    const el = typeof document !== 'undefined' ? document.querySelector?.('.game-hud .hud-left') : null;
    const r = el?.getBoundingClientRect();
    const top = this.canvas.getBoundingClientRect?.().top ?? 0;
    this.hudLeftY = r && r.height > 0 ? r.bottom - top : -1;
    return this.hudLeftY;
  }

  private renderDot(ctx: CanvasRenderingContext2D, dpr: number) {
    const shake = shakeOffset(this.camera.trauma, performance.now() / 1000, 14);
    // her panel: held sideways it sits under the hearts and lives (GameHUD.tsx), left; upright, the top is full (the stage card, Dot's banner), so it sits bottom left
    const portrait = this.viewCssH > this.viewCssW;
    // a short landscape screen has the compact HUD (index.css): her panel shrinks too and sits right under the hearts and lives
    const compact = !portrait && this.viewCssH <= 430;
    const scale = compact ? (this.viewCssH <= 340 ? 0.72 : 0.84) : 1;
    const under = this.hudLeftBottom();
    const hudAt = { x: 12, y: portrait ? this.viewCssH - 66 : under > 0 ? under + 8 : this.viewCssH < 430 ? 112 : 124, scale };
    this.dotRun!.draw(ctx, this.camera, dpr, this.zoom, this.viewCssW, this.viewCssH, shake, hudAt);
    // the floating words (a scratch, the silk), in the world
    ctx.save();
    const snap = dpr * this.zoom;
    ctx.translate(-snapCam(this.camera.x, snap), -snapCam(this.camera.y, snap));
    ctx.textAlign = 'center';
    ctx.font = `bold 15px ${FONT_UI}`;
    for (const ft of this.floatingTexts) {
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(30, 20, 30, 0.6)';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.restore();
    this.drawIris(ctx);
  }

  /**
   * The floating words over the fight (in the world). Kept inside the view (upright, the screen is narrow and a pop-up beside Pokey ran
   * off the edge: "00 HIBISCUS!", "OMBO! +200"), outlined so they read over a boss's body, and stacked: a word that would land on one
   * already drawn this frame goes up above it (2026-10-26, QA: fast hits piled their pop-ups on top of each other).
   * `seenAt`: where a world x is seen, on a turning spire (renderSpire), or null when it is round the back; unset, where it is.
   */
  private drawPopups(ctx: CanvasRenderingContext2D, seenAt?: (x: number) => number | null) {
    if (this.travelLook) return; // [ENG-W6TIDE] (his flag's word clung to the picture's edge all along the look)
    // (the shut door's "N more" plate: words in play, over Pokey as the door holds him at it, R-165.241; sanctuaryDoor.ts)
    const door = this.exitItemRef, vc = this.camera, doorX = door ? (seenAt ? seenAt(door.x) : door.x) : null;
    if (door && doorX !== null && door.isLocked && door.missing && !door.collected && doorX > vc.x - 120 && doorX < vc.x + vc.viewportWidth + 120 && door.y > vc.y - 80 && door.y < vc.y + vc.viewportHeight + 220) drawDoorPlate(ctx, doorX, door.y, door.missing);
    ctx.save();
    ctx.textAlign = 'center';
    // (a boss fight is zoomed out to show both fighters: the words grow back to a readable size on the phone, QA gate)
    // (World 5's words, a tray knocked away or a cake eaten, are as large as upright on a short landscape screen too: cardScale)
    // (and where the view has opened, a room seen whole, a word is as large on the phone as in the level's usual view: 7-1's last words at its door, DIRECT-64)
    const open = this.roomUsual / this.zoom > 1.03 ? this.roomUsual / this.zoom : 1;
    const fs = this.boss && !this.boss.defeated && this.zoom < 1 ? Math.round(Math.max(15, (15 / this.zoom) * 0.85)) : Math.round(15 * Math.max(this.w5 ? cardScale(this.zoom) : 1, Math.min(2, open)));
    ctx.font = `bold ${fs}px ${FONT_UI}`;
    ctx.lineJoin = 'round';
    const cam = this.camera;
    const placed: Array<{ x0: number; x1: number; y: number }> = [];
    // (Dot carrying the light rests where a find's words rise: no word is drawn on her or her glowworm's glow; one that would be is
    //  lifted over her, DOT_WORDS_CLEAR. ENG-36Z: 36L's lamp over 36F's words)
    const dot = this.popDot;
    if (this.pieces.length) piecesLight(this.pieces, this.pieceHost, dot);
    else dot.on = false;
    const dotOn = dot.on && dot.lamp, dw = DOT_WORDS_CLEAR.w / this.zoom, dh = DOT_WORDS_CLEAR.h / this.zoom;
    // (newest last, so the newest climbs above the older ones)
    for (const ft of this.floatingTexts) {
      const fx = seenAt ? seenAt(ft.x) : ft.x;
      if (fx === null) continue;
      if (ft.scale !== 1) ctx.font = `bold ${Math.round(fs * ft.scale)}px ${FONT_UI}`;
      const half = ctx.measureText(ft.text).width / 2 + 6;
      const x0 = cam.x + half, x1 = cam.x + cam.viewportWidth - half;
      // (words that keep off a thing stand over it where the view has clear air there, else beside it, where they were first drawn. In an opened view on the side with more
      //  room: with less, the picture still moving pushed them back over the door)
      // (`d`: on a turning spire the thing is kept off where it is seen, as far round as the word itself; 0 on a flat stage)
      const off = ft.off, d = fx - ft.x, o0 = off ? off.x0 + d : 0, o1 = off ? off.x1 + d : 0;
      if (off) off.side ??= off.top - cam.y > cam.viewportHeight / 4 ? 0 : o0 - half >= x0 && (open === 1 || o0 - x0 >= x1 - o1) ? -1 : o1 + half <= x1 ? 1 : o0 - half >= x0 ? -1 : 0;
      const at = !off ? fx : off.side ? (off.side < 0 ? o0 - half : o1 + half) : (o0 + o1) / 2;
      const x = x0 > x1 ? cam.x + cam.viewportWidth / 2 : Math.max(x0, Math.min(x1, at));
      let y = Math.max(cam.y + 22, Math.min(cam.y + cam.viewportHeight - 8, off?.side === 0 ? Math.min(ft.y, off.top - 8) : ft.y));
      if (dotOn && x - half < dot.x + dw && x + half > dot.x - dw && y > dot.y - dh && y - fs < dot.y + dh) y = dot.y - dh - 2;
      for (let k = 0; k < 6; k++) {
        const hit = placed.find((q) => x - half < q.x1 && x + half > q.x0 && Math.abs(y - q.y) < fs + 2);
        if (!hit) break;
        y = hit.y - fs - 3;
      }
      y = Math.max(cam.y + fs + 7, y);
      placed.push({ x0: x - half, x1: x + half, y });
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(20, 14, 24, 0.7)';
      ctx.strokeText(ft.text, x, y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, x, y);
      if (ft.scale !== 1) ctx.font = `bold ${fs}px ${FONT_UI}`;
    }
    ctx.restore();
  }

  // --- Juice Helpers ---
  /** the leap of a prowler into its ring: how long it takes (s), and how high it arcs (px) */
  private static readonly RING_LEAP = { t: 0.7, h: 90 };
  /** the drop: how long a snake takes from the canopy to the branch (s), and from how high it falls (px) */
  private static readonly RING_DROP = { t: 0.55, h: 420 };

  /** 1-9's ring: drop the waves, and open the wall when every one of them is down */
  private updateRing(dt: number) {
    const ring = this.proto!.ring!;
    const r = this.ring;
    const p = this.player;
    const id = this.currentStage.config.id;
    const dropWave = (n: number) => {
      ring.waves[n].forEach((d, k) => {
        const cat = d.kind === 'ocelot' || d.kind === 'jaguar';
        const base = d.kind === 'boa'
          ? { type: 'boa', width: 58, height: 26, hp: 3, maxHp: 3, vx: 0, y: d.surface - 16, patrolMinX: d.x - 12, patrolMaxX: d.x + 12 }
          : d.kind === 'jaguar'
            ? { type: 'jaguar', width: 64, height: 38, hp: 3, maxHp: 3, vx: 42, y: d.surface - 24, patrolMinX: d.x - 90, patrolMaxX: d.x + 90, groundY: d.surface - 24 }
            : d.kind === 'ocelot'
              ? { type: 'ocelot', width: 48, height: 28, hp: 2, maxHp: 2, vx: 55, y: d.surface - 18, patrolMinX: d.x - 90, patrolMaxX: d.x + 90, groundY: d.surface - 18 }
              : { type: 'snake', width: 38, height: 22, hp: 1, maxHp: 1, vx: 28, y: d.surface - 14, patrolMinX: d.x - 70, patrolMaxX: d.x + 70 };
        const e = {
          id: 9500 + n * 10 + k, x: d.x, vy: 0, facing: d.x > p.x ? -1 : 1, attackCooldown: cat ? 1.4 : 0.9, telegraphTimer: 0, isAttacking: false,
          animTimer: 0, hitFlashTimer: 0, defeated: false, koTimer: 0, behaviorTimer: 0, ...base,
        } as Enemy;
        // a prowler comes out of the dark a little beyond its spot, on the side away from him (inside the ring, so it is in view), and
        // leaps to it
        const fx = d.x + (d.x >= p.x ? 300 : -300);
        const from = cat ? { x: Math.max(ring.x0 + 30, Math.min(ring.x1 - 30, fx)), y: e.y } : undefined;
        if (from) e.facing = d.x > from.x ? 1 : -1;
        this.ringDrops.push({ e, t: 0, delay: k * (cat ? 0.6 : 0.35), from });
        r.ids.push(e.id);
      });
      // snakes come with the rush of their fall; prowlers with a growl out of the dark
      if (ring.waves[n].some((d) => d.kind === 'ocelot' || d.kind === 'jaguar')) sound.playPredator('jaguar', 0);
      else sound.playWhoosh();
    };
    if (r.state === 'idle') {
      if (p.x > ring.x0 + 120 && p.x < ring.x1) {
        r.state = 'fight';
        r.wave = 0;
        dropWave(0);
        this.camera.trauma = Math.min(1, this.camera.trauma + 0.3);
        if (!tipHeard(id, 'ring:go')) {
          markTipHeard(id, 'ring:go');
          this.guide(ring.waves[0].some((d) => d.kind === 'ocelot' || d.kind === 'jaguar') ? 'Prowlers out of the dark! Drive them all off to open the way' : 'Snakes from above! Clear them all to open the way', 3);
        }
      }
      return;
    }
    if (r.state !== 'fight' || this.ringDrops.length) return;
    const alive = this.enemies.some((e) => r.ids.includes(e.id) && !e.defeated);
    if (alive) return;
    if (r.wave + 1 < ring.waves.length) {
      r.wave++;
      dropWave(r.wave);
      return;
    }
    // every one down: the wall gives way
    r.state = 'open';
    const wall = this.platforms.find((pl) => pl.id === ring.wallId);
    if (wall) {
      wall.broken = true;
      this.spawnSparkBurst(wall.x + wall.width / 2, wall.y + 60, '#8b5a2b');
      this.spawnSparkBurst(wall.x + wall.width / 2, wall.y + 180, '#a3d977');
    }
    this.camera.trauma = Math.min(1, this.camera.trauma + 0.45);
    sound.playShrineUnlocked();
    if (!tipHeard(id, 'ring:open')) {
      markTipHeard(id, 'ring:open');
      this.guide('The way is open!', 2.4);
    }
  }

  /** animals falling from the canopy (1-9's ring, Venom Fang's call): in play where they land */
  private stepDrops(dt: number) {
    for (const d of this.ringDrops) d.t += dt;
    const dur = (d: { from?: unknown }) => (d.from ? GameEngine.RING_LEAP.t : GameEngine.RING_DROP.t);
    const landed = this.ringDrops.filter((d) => d.t >= d.delay + dur(d));
    for (const d of landed) {
      if (d.from) {
        // landed: back to prowling where it came down
        d.e.state = 'patrol';
        d.e.stateT = 0;
        this.camera.trauma = Math.min(1, this.camera.trauma + (d.e.type === 'jaguar' ? 0.25 : 0.12));
      }
      this.enemies.push(d.e);
      this.harmlessUntil.set(d.e.id, this.gameTime + 0.6);
      this.spawnJumpDust(d.e.x, d.e.y + 14);
      sound.playLand(0.5);
    }
    this.ringDrops = this.ringDrops.filter((d) => d.t < d.delay + dur(d));
  }

  /** the snakes still falling into the ring, drawn on their way down */
  private drawRingDrops(ctx: CanvasRenderingContext2D) {
    for (const d of this.ringDrops) {
      if (d.t < d.delay) continue;
      const e = d.e;
      if (d.from) {
        // a prowler's leap in from the dark: an arc from the ring's edge to its spot, drawn in its own leap poses
        const u = Math.min(1, (d.t - d.delay) / GameEngine.RING_LEAP.t);
        const x0 = e.x, y0 = e.y, st0 = e.state, t0 = e.stateT;
        const yEnd = y0;
        e.x = d.from.x + (x0 - d.from.x) * u;
        e.y = d.from.y + (yEnd - d.from.y) * u - GameEngine.RING_LEAP.h * 4 * u * (1 - u);
        e.state = 'leap';
        e.stateT = u * (e.type === 'jaguar' ? 0.58 : 0.36);
        // two eyes in the dark first, then the cat
        if (u < 0.12) {
          // Matt's eyes in the dark (World 3's ring sheet), or two amber dots until it has loaded
          if (!drawW3Piece(ctx, 'catEyes', d.from.x, d.from.y + 4, 70, 0.6 + 3.4 * u)) {
            ctx.save();
            ctx.fillStyle = `rgba(255, 190, 60, ${0.5 + 4 * u})`;
            for (const s of [-1, 1]) {
              ctx.beginPath();
              ctx.ellipse(d.from.x + s * 7, d.from.y - 18, 4, 2.4, 0, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.restore();
          }
        } else if (e.type === 'jaguar') {
          if (!drawJaguarSprite(ctx, e, this.gameTime)) drawJaguar(ctx, e, this.gameTime);
        } else if (!drawOcelotSprite(ctx, e, this.gameTime)) drawOcelot(ctx, e, this.gameTime);
        e.x = x0;
        e.y = y0;
        e.state = st0;
        e.stateT = t0;
        continue;
      }
      const u = Math.max(0, d.t - d.delay) / GameEngine.RING_DROP.t;
      const y0 = e.y;
      // where it will land: a shadow on the branch that darkens as it comes down
      drawSoftShadow(ctx, e.x, y0 + (e.type === 'boa' ? 12 : 10), e.width * (1.5 + 0.8 * u), 20 + 8 * u, 0.4 + 0.5 * u);
      e.y = y0 - GameEngine.RING_DROP.h * (1 - u * u);
      if (e.type === 'snake') {
        if (!drawGoldSnake(ctx, e, this.gameTime) && !drawSnakeSprite(ctx, e, this.gameTime)) drawTreeSnake(ctx, e, this.gameTime);
      } else if (!drawBoaSprite(ctx, e, this.gameTime)) drawBoa(ctx, e, this.gameTime);
      e.y = y0;
    }
  }

  /** a petal, a leaf or a fruit is his: counted, its sound, its number (a piece's own petal too: PieceHost.petal). `row`: it counts plain, no chain feeds on it, and its note is its place in its row */
  private pickedSmall(type: 'flower' | 'leaf' | 'fruit', x: number, y: number, row = 0) {
    this.player.fruitsCollected++;
    if (!row) {
      this.comboCount++;
      this.comboResetTimer = 2.5;
    }
    this.runScore += 100;

    if (type === 'flower') {
      sound.playFlowerPickup(row || this.comboCount);
    } else {
      sound.playLeafPickup();
    }

    const pColor = type === 'flower' ? '#f43f5e' : '#4ade80';
    this.spawnSparkBurst(x, y, pColor);
    // one small number per pickup, the combo's bonus inside it (AN-3: no names or words over every flower)
    const comboBonus = !row && this.comboCount > 1 ? this.comboCount * 50 : 0;
    this.runScore += comboBonus;
    // (over his head, never across his face: picked at his chest it stood there; the lead, 12-29)
    this.addFloatingText(`+${100 + comboBonus}`, x, Math.abs(x - this.player.x) < 60 ? Math.min(y - 20, this.player.y - 104) : y - 20, comboBonus ? '#facc15' : pColor);
  }

  /**
   * World 8 Normal's swings and glides (gen2 heartFalls; Matt, 2026-10-31: "hurt, then cost a life"): a fall at one costs a heart, not a
   * life, and sets him back on the ledge he left (the last still ground he stood on), hurt and blinking; his last heart is a life lost as
   * any fall. False when he did not fall at one
   */
  private heartFall(at?: NonNullable<GeneratedStage['heartFalls']>[number]): boolean {
    const zs = this.currentStage.heartFalls;
    const p = this.player;
    const cx = p.x + p.width / 2;
    // (the gap he fell at, or the one he jumped for from the ledge before it: a glide carries him on past the gap's end as he sinks)
    const from = this.softAt?.x ?? -Infinity;
    const z = at ?? (!this.softAt ? undefined : zs?.find((h) => (cx > h.x0 - 160 && cx < h.x1 + 160) || (from > h.x0 - 420 && from <= h.x0 + 20 && cx > h.x0 - 160)));
    if (!z || !this.softAt) return false;
    // (a soft zone, gen2's level double-gap blocks: the planner's spec, the lead's ruling A, 11-06): back to the take-off as Easy's soft
    // falls do, the F10 back-off from the edge kept; no heart, no hurt, no blink
    if (z.soft) {
      const was = this.softOn;
      this.softOn = true;
      this.softFall('loss');
      this.softOn = was;
      // (a hurt floor on Easy: the same set-back with the hurt sound and blink, no heart)
      if (z.y !== undefined) {
        sound.playPlayerHurt();
        p.invincibleTimer = Math.max(p.invincibleTimer, 1.6);
      }
      return true;
    }
    const hp = p.hp - 1;
    this.statHeartsLost += 1;
    recorder.event('hurt', hp);
    sound.playPlayerHurt();
    this.input.triggerHaptic(80);
    if (hp <= 0) {
      this.loseLife('pit');
      return true;
    }
    this.lanternSetBack(this.softAt.x, this.softAt.y, 'loss');
    p.hp = hp;
    p.invincibleTimer = Math.max(p.invincibleTimer, 1.6);
    return true;
  }

  /**
   * A DROP WITH A PRICE (ENG-W5T; fallPrice.ts, a hand-made level's own, laid by direct/lay.ts): he fell off the world's bottom or into its
   * deadly water. 'heart': Normal one heart, back on the ledge he left; 'rest': the same, back at his last rest; his last heart is a life lost
   * as any fall; Easy the same set-back, nothing lost. False: this drop has no price of its own ('life'): the stage's old rule
   */
  private pricedFall(reason: 'water' | 'pit', x = this.player.x, safe?: (x: number, feet: number) => boolean): boolean {
    const p = this.player;
    const price = this.currentStage.fallPrice ? fallPriceAt(this.currentStage.fallPrice, x) : 'life';
    if (price === 'life') return false;
    if (this.down || this.isGameOver || this.heroCarried) return true;
    let hp = p.hp;
    if (!this.easy) {
      hp -= 1;
      this.statHeartsLost += 1;
      recorder.event('hurt', hp);
      sound.playPlayerHurt();
      this.input.triggerHaptic(80);
      if (hp <= 0) {
        this.loseLife(reason);
        return true;
      }
    }
    const lit = price === 'heart' ? this.pieces.map((q) => q.fallBack?.(p.x)).find((q) => !!q) : null; // (ENG-W6LIGHTS: back beside Flicker's lantern)
    const at = lit ?? (price === 'heart' ? this.ledges?.back(this.platforms, this.enemies, p.x, this.openW || safe ? (x, feet) => !this.openW?.grayAt(x, feet) && (safe?.(x, feet) ?? true) : undefined) ?? null : null); // (never into gray water, nor where what had him reaches: else to his flag)
    if (at) this.ledgeBack(at.x, at.y);
    else this.restBack();
    p.hp = hp;
    p.invincibleTimer = Math.max(p.invincibleTimer, 1.6);
    return true;
  }

  /** a priced drop: back at his last rest (his flag, a golden post, the start), as a lost life puts him back, with none lost */
  private restBack() {
    this.fellFree();
    this.rungPutBack(this.player.x);
    this.respawnAtCheckpoint('pit', true, false, 'loss');
  }

  /** a priced drop: back on the ledge he left. The soft fall's own set-back (every crumbled piece whole, the view cut to him), and what a
   *  respawn puts back beside it, so nothing under way meets him there: shots in the air, wind, alarm, silk, the timed pieces to their start */
  private ledgeBack(x: number, y: number) {
    const p = this.player;
    const phrase = !!this.bar?.during(this.gameTime);
    p.swim = undefined;
    this.lanternSetBack(x, y, 'loss');
    const kept = this.hazards.filter((h) => this.arenaHazards.has(h));
    this.hazards.length = 0;
    this.hazards.push(...kept);
    this.windV = 0;
    this.dragSpeed = 1;
    this.dragJump = 1;
    for (const e of this.enemies) e.alertT = 0;
    this.w5?.calm();
    this.cast?.calm(this.easy);
    this.dropPresses();
    this.atk = null;
    this.atkQueue = null;
    this.coyoteTimer = 0;
    this.offTopEnd(); // (0.10.18's kept lean off a climb's top: a put-back ends it, as a respawn does)
    this.launched = false;
    this.clearScreenFx();
    this.aimBreathRows();
    // (a phrase's ledge has put them back already: softFall)
    if (!phrase && this.pieces.length) respawnPieces(this.pieces, this.pieceHost);
  }

  /** set him down at (x, feet) as Easy's soft falls do, nothing lost */
  private lanternSetBack(x: number, y: number, as: SetDown) {
    const was = { softOn: this.softOn, softAt: this.softAt };
    this.softOn = true;
    this.softAt = { x, y };
    this.softFall(as);
    this.softOn = was.softOn;
    this.softAt = was.softAt;
  }

  /**
   * step 6-8's tide: it turns once he is up the first root (a churn, a rumble, Dot's line), then rises under him, holding while he stands
   * at a flag or on a held shelf. The water line is the stage's (drawn with the painted dirty water; under it costs a life as any water)
   */
  private updateTide(dt: number) {
    const plan = this.proto!.tide!;
    const t = this.tide!;
    const p = this.player;
    const atFlag = p.grounded && (this.currentStage.checkpoints ?? []).some((c) => Math.abs(p.y - c.y) < 6 && Math.abs(p.x - c.x) < 160);
    const resting = atFlag || onHeld(plan, p.x, p.y, p.grounded);
    // up the last root (the reveal): he has made it, and the tide drains away below him instead of rising
    const rv = this.proto?.reveal;
    if (rv && p.y < rv.from && t.on) {
      t.y = Math.min(plan.low, t.y + 140 * dt);
      this.currentStage.waterY = t.y;
      return;
    }
    const ev = stepTide(t, plan, this.tideSet, dt, p.y, resting);
    if (ev === 'surge') {
      // a surge: a pulse of foam along the line, splashes, a low rush
      for (let i = 0; i < 3; i++) this.spawnWaterSplash(this.camera.x + ((i + 0.2 + Math.random() * 0.6) / 3) * this.camera.viewportWidth, t.y);
      if (t.y - p.y < this.tideSet.band + 200) sound.playWhoosh();
    }
    if (ev === 'turned') {
      sound.playHitImpact(true);
      this.camera.trauma = Math.min(1, this.camera.trauma + 0.4);
      const id = this.currentStage.config.id;
      if (!tipHeard(id, 'tide:turn')) {
        markTipHeard(id, 'tide:turn');
        this.guide("The tide's coming in. Climb!", 3.5); // (new, needs Matt's approval)
      }
    }
    this.currentStage.waterY = t.y;
    // the churn while it turns: splashes along the line where he can see it
    if (t.on && t.warn > 0 && this.gameTime > this.tideChurn) {
      this.tideChurn = this.gameTime + 0.25;
      this.spawnWaterSplash(this.camera.x + Math.random() * this.camera.viewportWidth, t.y);
    }
    // Dot's warning the first time the water comes close under him (once a stage: STAGE-RULES §6, no repeated tips)
    if (t.on && t.warn <= 0 && t.y - p.y < this.tideSet.near && this.tideWarned === Infinity) {
      this.tideWarned = this.checkpoint.y;
      this.guide('The tide! Keep climbing.', 2.5); // (new, needs Matt's approval)
    }
  }

  /**
   * 6-8's crown: climbing the last root, the backdrop turns from the mangrove to the ruins of World 7 in golden light (scenery setReveal);
   * standing on the crown, the view pulls back to take it in
   */
  private updateReveal(dt: number) {
    const rv = this.proto!.reveal!;
    const p = this.player;
    const strips = p.y < rv.load ? revealSet(rv.strips) : null;
    setReveal((rv.from - p.y) / (rv.from - rv.full), strips);
    const onCrown = p.grounded && p.y < rv.crown + 6;
    // the first step onto the crown: a chime of discovery as the view opens (once a run)
    if (onCrown && !this.revealHeard) {
      this.revealHeard = true;
      sound.playRelicFound();
    }
    // (upright pulls back only a little: the view is narrow, and pulled far back he would be small at the top of a tall, empty screen;
    // sideways not so far that he is lost in it: the lead's review, 2026-10-29)
    const want = onCrown ? (this.viewCssH > this.viewCssW ? 0.9 : 0.8) : 1;
    const prev = this.revealZoom;
    this.revealZoom += (want - this.revealZoom) * Math.min(1, dt * 1.2);
    if (Math.abs(want - this.revealZoom) < 0.002) this.revealZoom = want;
    if (this.revealZoom !== prev) this.applyZoom();
  }

  /**
   * 6-8's tide in front of the climb: the painted dirty water again over everything under its line, a little see-through, so the roots
   * it has swallowed show dimly in it; along the line a band of foam that flares as each surge comes in (and while it turns)
   */
  private drawTideFront(ctx: CanvasRenderingContext2D) {
    const t = this.tide!;
    const x0 = this.camera.x - 20, x1 = this.camera.x + this.camera.viewportWidth + 20;
    const bottom = this.camera.y + this.camera.viewportHeight + 40;
    if (t.y > bottom) return;
    ctx.save();
    ctx.globalAlpha = 0.78;
    drawBadWater(ctx, x0, x1, t.y, bottom, this.gameTime);
    ctx.restore();
    // the foam: brightest as a surge comes in, a soft glow otherwise
    const flare = t.warn > 0 ? 0.6 + 0.4 * Math.sin(this.gameTime * 14) : surging(t, this.tideSet);
    const a = 0.18 + 0.5 * flare;
    const g = ctx.createLinearGradient(0, t.y - 16, 0, t.y + 12);
    g.addColorStop(0, 'rgba(236, 232, 214, 0)');
    g.addColorStop(0.55, `rgba(236, 232, 214, ${a})`);
    g.addColorStop(1, 'rgba(236, 232, 214, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x0, t.y - 16, x1 - x0, 28);
  }

  /** a piece's `toFlag` hurt (a laid chase's catch, or off its branch): one heart, back at the flag (respawnAtCheckpoint puts every
   *  piece back: the branch whole from there, the front waiting behind him) */
  private heartToFlag() {
    // (never under the Game Over card: the engine keeps stepping there, and the collapse caught the body again and again, audit C)
    if (this.isGameOver) return;
    const p = this.player;
    const hp = p.hp - 1;
    this.statHeartsLost += 1;
    recorder.event('hurt', hp);
    sound.playPlayerHurt();
    if (hp <= 0) this.loseLife('pit');
    else {
      // (a heart, not a life: no "lives left" note)
      this.respawnAtCheckpoint('pit', true, false, 'loss');
      p.hp = hp;
    }
  }

  // ───────────────────────────── 3-5's hunted ground (hush.ts, ENG-35G) ─────────────────────────────
  /** the iris after a tangle opens warm too (s left) */
  private tangleWarm = 0;

  /** a tangle kind caught him: the tangle closes round him (HUSH.tangle.curl), the warm fade closes, and he is back at his last lantern */
  private tangleStart() {
    if (this.tangle || this.down || this.isGameOver) return;
    const p = this.player;
    recorder.event('tangle', Math.round(p.x));
    // (Normal: a heart; Easy: none, hush.ts)
    this.tangle = { t: 0, heart: !this.easy };
    p.vx = 0;
    p.vy = 0;
    // (it counts as a put-back for the help ladder at the same x a fall would: Dot's help comes at the 3rd, said once he is back. On his
    //  last heart the life lost counts it instead, loseLife at this same x: one put-back, never two)
    if (this.easy || p.hp > 1) this.rungPutBack(p.x, true);
    sound.playWhoosh();
  }

  /** one held frame of the tangle; at its end, the hunter reset and him at the last lantern */
  private stepTangle(dt: number) {
    const g = this.tangle!;
    g.t += dt;
    if (g.t < HUSH.tangle.curl + DOWN_SECS) return;
    this.tangle = null;
    const p = this.player;
    const hp = g.heart ? p.hp - 1 : p.hp;
    if (g.heart) {
      this.statHeartsLost += 1;
      recorder.event('hurt', hp);
    }
    // (the hunter put back as it was laid, castPlay.ts tangled: ENG-35H's kind's reset)
    this.cast?.tangled(this.easy);
    if (hp <= 0) {
      this.loseLife('pit');
      return;
    }
    // (his last lantern: the furthest reached the way on; with none reached, his flag as always)
    const lanterns = (this.currentStage.hush?.lanterns ?? []).map((l) => ({ ...l, reached: (this.currentStage.checkpoints ?? []).some((c) => c.reached && c.x === l.x && c.y === l.y) }));
    const back = lastLantern(lanterns, this.mode.travel === 'left' ? -1 : 1);
    if (back) this.checkpoint = { x: back.x, y: back.y };
    this.fellFree();
    this.tangleWarm = IRIS_OPEN_SECS;
    this.respawnAtCheckpoint('pit', true, false, 'loss');
    p.hp = hp;
    if (this.rungDue) {
      this.rungSay(this.rungDue.text, this.rungDue.piece);
      this.rungDue = null;
    }
  }

  /** a noise ring where a sound was made (a pool, oldest out first) */
  private ringAt(x: number, y: number, r: number) {
    if (this.rings.length >= 8) this.rings.shift();
    this.rings.push({ x, y, r, t: this.gameTime });
  }

  private drawRings(ctx: CanvasRenderingContext2D) {
    let n = 0;
    for (const g of this.rings) {
      const u = (this.gameTime - g.t) / HUSH.ring.life;
      if (u >= 1 || u < 0) continue;
      this.rings[n++] = g;
      if (this.onScreen(g.x, g.y, 200)) drawNoiseRing(ctx, g.x, g.y, g.r, u);
    }
    this.rings.length = n;
  }

  /** behind him: the leaves on their floors, the lanterns, the border band */
  private drawHushBack(ctx: CanvasRenderingContext2D) {
    const h = this.currentStage.hush!;
    const x0 = this.camera.x;
    const x1 = x0 + this.camera.viewportWidth;
    for (const s of h.leaves) if (s.x1 > x0 - 50 && s.x0 < x1 + 50) drawLeaves(ctx, s, x0, x1);
    for (const l of h.lanterns) if (this.onScreen(l.x, l.y, 200)) drawLantern(ctx, l.x, l.y, this.gameTime);
    const b = h.border;
    if (b && this.onScreen(b.x, this.player.y, 300)) {
      const fl = this.platforms.find((q) => q.x <= b.x && q.x + q.width >= b.x && q.type === 'solid' && Math.abs(q.y - this.player.y) < 600);
      if (fl) drawBorder(ctx, b.x, fl.y);
    }
  }

  /** on the screen: the hush, and the edge glow of the nearest lantern off the view */
  private drawHushScreen(ctx: CanvasRenderingContext2D) {
    const vw = this.camera.viewportWidth;
    const vh = this.camera.viewportHeight;
    drawHush(ctx, this.hushK, vw, vh);
    const g = edgeGlow(this.currentStage.hush!.lanterns, this.camera.x, this.camera.x + vw);
    if (g) drawEdgeGlow(ctx, g.side, g.k, vw, vh, this.gameTime, g.y - HUSH.lantern.h * 0.6 - this.camera.y);
  }

  /** the eagle's warning on the screen: the edge it will come from pulses amber until the sweep starts (screen space) */
  private drawWatchEdge(ctx: CanvasRenderingContext2D, vw: number, vh: number) {
    const w = this.watch;
    if (w.phase !== 'warn') return;
    const u = Math.min(1, w.t / w.dur);
    drawAmberEdge(ctx, w.dir === 1, (0.35 + 0.65 * u) * (0.6 + 0.4 * Math.sin(this.gameTime * 11)), vw, vh);
  }

  /** does a watcher at (x, y) hear the puzzle kit's noise now (noise.ts) */
  private listens(x: number, y: number): boolean {
    return !!this.kit && !!heard(this.kit.noises, x, y, this.gameTime);
  }

  /**
   * Where the watching eagle's shadow is: sweeping across the view (watcher.ts), or, when a noise in its watched stretch draws it
   * (noise.ts), circling over the noise.
   */
  private shadowX(w: WatchState, camX: number, viewW: number): number {
    const zones = this.proto?.watch ?? [];
    for (const n of this.kit?.noises ?? []) {
      if (w.phase === 'pass' && zoneAt(zones, n.x) && heard([n], n.x, n.y, this.gameTime)) return lureShadow(n.x, this.gameTime);
    }
    return plainShadowX(w, camX, viewW);
  }

  /** step the watching eagle and its dive (1-7) */
  /** the eagle caught him out in the open on its last pass (Dot calls the next warning too) */
  private watchCaught = false;
  /** how many of the watcher's later warnings Dot has said this stage (watchCaught) */
  private watchVoiced = 0;

  /**
   * A stage whose little ones follow him home (proto.follow, 2-3): the line and its herons (followPlay.ts), started from the stage's own
   * data. Every other stage: none. (Public: a toy test sets a bare stage's proto and starts it again, follow.test.ts.)
   */
  /** has the led little one with this id come home (lead.ts; WantFacts.home: its want is 'ledHome')? */
  ledHome(id: string): boolean {
    return this.leads.some((q) => q.row.id === id && q.l.phase === 'home');
  }

  /** the led little ones, once a frame after he has moved (lead.ts): each dozes in an active spore cloud where it stands */
  private updateLeads(dt: number) {
    const p = this.player;
    const hero = { x: p.x, y: p.y, grounded: p.grounded, held: !!(p.climbing || p.hanging || p.isVineSwinging) };
    const zones = this.currentStage.zones ?? [];
    for (const q of this.leads) {
      // (coming down onto it: the want's wrong try 'stomp', never a hurt; he passes through it as ever. ENG-BAT job 4b)
      if (this.wants && q.l.phase !== 'home' && landsOn(p, ledBox(q.l), dt)) this.wants.wrong(q.row.id, 'stomp');
      const doze = zones.some((z) => z.kind === 'spore' && inZone(z, q.l.x, q.l.y - 10) && zoneState(z, this.gameTime).phase === 'active');
      const ev = stepLed(q.l, q.row, hero, dt, this.easy, doze);
      if (ev.home) {
        // (it slips into its crack, and the crack's light comes on: the warm chime of a thing put right)
        sound.playRelicFound();
        this.spawnSparkBurst(q.row.home, q.row.floor - CRACK.h * 0.5, '#fde68a');
      }
    }
  }

  startFollow() {
    const row = this.proto?.follow;
    if (!row) {
      this.follow = null;
      return;
    }
    const st = this.currentStage;
    const p = this.player;
    const safeWater = [
      // (a flood's water is splash-back for the line while it paddles, its surface read live as the clock raises it)
      ...(st.rivers ?? []).filter((r) => r.safe || r.floodMark).map((r) => (r.floodMark ? { x0: r.x0, x1: r.x1, lip: r.floodMark.lip, get y() { return r.surfaceY; } } : { x0: r.x0, x1: r.x1, y: r.surfaceY })),
      ...(st.waterY !== undefined ? (st.safeWater ?? []).map((w) => ({ x0: w.x0, x1: w.x1, y: st.waterY! })) : []),
    ];
    this.follow = new FollowPlay(row, this.easy, {
      exitX: st.exitTotemX,
      dir: this.mode.travel === 'left' ? -1 : 1,
      zones: this.proto?.watch ?? [],
      covers: this.proto?.bushes ?? [],
      platforms: this.platforms,
      safeWater,
      ...(this.floodClock ? { deep: (x: number, y: number) => this.floodClock?.deepAt(x, y, this.gameTime) ?? false } : {}),
    }, { x: p.x, y: p.y });
  }

  /** has this river turned deep on a laid flood's clock (its low road after the close): a fall into it costs a heart, never a splash-back */
  private floodDeepRiver(r: import('./river.ts').RiverZone): boolean {
    const c = this.floodClock;
    if (!c) return false;
    const i = (this.currentStage.rivers ?? []).indexOf(r);
    return c.f.waters.some((w) => w.river === i && floodDeep(c.f, w, c.since(this.gameTime)));
  }

  /** where a little one dropping from (x, y) lands: the first still ground or splash-back water under it */
  private landUnder(x: number, y: number): { x: number; y: number } {
    let best = Infinity;
    for (const pl of this.platforms) if (pl.type === 'solid' && !pl.pad && x >= pl.x && x <= pl.x + pl.width && pl.y >= y - 4 && pl.y < best) best = pl.y;
    for (const w of this.follow?.stage.safeWater ?? []) if (x >= w.x0 && x <= w.x1 && w.y >= y - 4 && w.y < best) best = w.y;
    return { x, y: best === Infinity ? y : best };
  }

  /** the line and its herons, once a frame after he has moved (followPlay.ts); the herons never read him and never cost a heart */
  private updateFollow(dt: number) {
    const f = this.follow!;
    const p = this.player;
    const on = this.platforms.find((pl) => pl.id === this.standingOnId);
    const ev = f.step(dt, p, p.grounded ? on : undefined, Math.random);
    if (ev.warned) {
      // (the heron's cry and the alarm over his head, as every watcher's warning: no words floating in the world; Dot's lines are the
      // story keeper's)
      sound.playEagleScreech();
      this.addFloatingText('!', p.x, p.y - 96, '#fbbf24');
      this.input.triggerHaptic(120);
    }
    for (const s of ev.spooked) this.addFloatingText('!', s.x, s.y - 50, '#fde68a');
    if (ev.homed) sound.playCritterRescued();
  }

  private updateWatch(dt: number) {
    const p = this.player;
    const bushes = this.proto?.bushes ?? [];
    const zone = zoneAt(this.proto!.watch!, p.x);
    const before = this.watch.diveT;
    const ev = stepWatch(this.watch, dt, zone, Math.random);
    const id = this.currentStage.config.id;
    // World 3's watcher is the eyes in the dark: a low growl, and ferns to hide in
    const grotto = this.currentStage.config.worldIndex === 3;
    // World 4's watcher is the Sky Sovereign (4-5), and the water of a pouring fall hides him from her as well as a bush does
    const cliffs = this.currentStage.config.worldIndex === 4;
    const water = !!this.w4?.behindFall(p.x, p.y);
    const cry = (phase: 0 | 2) => (grotto ? sound.playPredator('jaguar', phase) : sound.playEagleScreech());
    const hide = grotto ? 'fern' : 'bush';
    if (ev.warned) {
      cry(0);
      // every pass is called out, not only the first: an alarm mark over his head and a buzz on a phone (many play with the sound off);
      // the words are Dot's, in her bubble (no words floating in the world, the Dot rework 2026-10-29)
      this.addFloatingText('!', p.x, p.y - 96, '#fbbf24');
      this.input.triggerHaptic(120);
      if (zone?.setback !== undefined) {
        // (the bat run has nowhere to hide: Dot says to wait it out, once a stage)
        if (!tipHeard(id, 'watch:batrun')) {
          markTipHeard(id, 'watch:batrun');
          this.guide('They\'re stirring! Wait till they doze off again', 3);
        }
      } else if (!tipHeard(id, 'watch:hide')) {
        markTipHeard(id, 'watch:hide');
        const duck = lessonInputMode() === 'screen' ? `Slide down inside a ${hide}` : `Hold down inside a ${hide}`;
        this.guide(cliffs ? `Here she comes! Stand behind a waterfall, or ${duck.toLowerCase()}` : `Here it comes! ${duck} to hide`, 3);
      } else if (this.watchVoiced < 3 && !hidden(bushes, { x: p.x, y: p.y, ducking: !!p.ducking, grounded: p.grounded, hanging: !!p.hanging }) && (this.watch.passes <= 2 || this.watchCaught)) {
        // (three times a stage at most: the first-timer bot heard it six times in 1-7; the sign over his head stays every pass)
        this.watchVoiced++;
        // (the sign over his head was in the world only: Dot says it too, for the next two passes and after any pass that caught him,
        // when he is out in the open. QA 2026-10-28)
        this.guide(cliffs ? 'Hide! Water or a bush!' : `Hide! Into a ${hide}!`, 2.4);
      }
      this.watchCaught = false;
    }
    const me = { x: p.x, y: p.y, ducking: !!p.ducking, grounded: p.grounded, hanging: !!p.hanging };
    if (this.watch.phase === 'pass') {
      const sx = this.shadowX(this.watch, this.camera.x, this.camera.viewportWidth);
      if (!water && sees(this.watch, sx, bushes, me)) {
        this.watch.seen = true;
        this.watchFrom = { x: sx, y: this.camera.y + 125 };
        cry(2);
        if (!tipHeard(id, 'watch:seen')) {
          markTipHeard(id, 'watch:seen');
          this.guide(grotto ? 'It saw you! Get into a fern before it reaches you' : cliffs ? 'She saw you! Get behind the water or into a bush, quick' : 'It saw you! Get into a bush before its shadow reaches you', 3.2);
        }
      }
      // the strike: unless he made it into a bush (or behind the water) in time
      if (this.watch.seen && before < WATCH.dive && this.watch.diveT >= WATCH.dive) {
        if (water || hidden(bushes, me)) this.addFloatingText('PHEW!', p.x, p.y - 70, '#bbf7d0');
        else if (zone?.setback !== undefined) {
          // (8-1's sleeping-bat run: the bats flutter out round him and he scrambles back to the bough's start; no heart lost)
          this.addFloatingText('SHOO!', p.x, p.y - 80, '#fbbf24');
          this.fellFree();
          p.x = zone.setback;
          p.vx = 0;
          this.setDownThumb('loss');
          this.watchCaught = true;
        } else if (harmlessPass(this.watch)) {
          // (the first pass only warns: it pulls up short of him)
          this.addFloatingText('TOO CLOSE!', p.x, p.y - 80, '#fbbf24');
          this.watchCaught = true;
        } else {
          this.damagePlayer(1);
          this.watchCaught = true;
        }
      }
    }
    // a bush rustles while he moves in it
    for (let i = 0; i < bushes.length; i++) {
      const b = bushes[i];
      const inside = p.x > b.x && p.x < b.x + b.w && (b.hanging ? p.hanging && p.y > b.y : Math.abs(p.y - b.y) < 12);
      const r = this.bushRustle.get(i) ?? 0;
      this.bushRustle.set(i, inside && Math.abs(p.vx) > 15 ? 1 : Math.max(0, r - dt * 2.5));
    }
  }

  /** the watching eagle, its shadow, and (in front of Pokey) the bushes: drawn in the world's space */
  private drawWatchBack(ctx: CanvasRenderingContext2D) {
    this.watchShadowAt = null;
    this.watchEyes = null;
    const w = this.watch;
    const zone = zoneAt(this.proto!.watch!, this.player.x);
    if (this.currentStage.config.worldIndex === 3) {
      // the Mossy Grotto: something large in the dark, watching. Two eyes far back among the stalactites (calm), opening wide at the
      // edge of the view (warn), sweeping across with a pool of their amber light on the floor (pass), and if they see him, narrowing
      // and coming at him: a paw out of the dark
      const cam = this.camera;
      if (w.phase === 'calm') {
        if (!zone) return;
        const a = this.gameTime * 0.35;
        const blink = Math.sin(this.gameTime * 1.3) > 0.97 ? 0.15 : 1;
        this.watchEyes = { x: cam.x + cam.viewportWidth * (0.5 + 0.36 * Math.cos(a)), y: cam.y + 160 + 12 * Math.sin(a * 1.7), s: 0.6, a: 0.5 * blink, narrow: 0 };
      } else if (w.phase === 'warn') {
        const u = w.t / w.dur;
        this.watchEyes = { x: w.dir === 1 ? cam.x + 40 + 30 * u : cam.x + cam.viewportWidth - 40 - 30 * u, y: cam.y + 175, s: 0.8 + 0.5 * u, a: 0.5 + 0.5 * u, narrow: 0 };
        this.watchShadowAt = { x: w.dir === 1 ? cam.x + 30 : cam.x + cam.viewportWidth - 30, a: 0.18 + 0.3 * u };
      } else if (w.seen) {
        const u = Math.min(1, w.diveT / WATCH.dive);
        const k = u * u;
        this.watchEyes = { x: this.watchFrom.x + (this.player.x - this.watchFrom.x) * k, y: this.watchFrom.y + (this.player.y - 70 - this.watchFrom.y) * k, s: 1.3 + 0.5 * k, a: 1, narrow: 0.6 };
      } else {
        const sx = this.shadowX(w, cam.x, cam.viewportWidth);
        this.watchEyes = { x: sx, y: cam.y + 175, s: 1.3, a: 1, narrow: 0 };
        this.watchShadowAt = { x: sx, a: 0.5 };
      }
      return;
    }
    if (!this.watchEagle) {
      this.watchEagle = { id: 9977, type: 'eagle', x: 0, y: 0, vx: 0, vy: 0, width: 58, height: 42, hp: 1, maxHp: 1, facing: 1, patrolMinX: 0, patrolMaxX: 0, attackCooldown: 0, telegraphTimer: 0, isAttacking: false, animTimer: 0, hitFlashTimer: 0, defeated: false, koTimer: 0, behaviorTimer: 0 } as Enemy;
    }
    const e = this.watchEagle;
    const cam = this.camera;
    let scale = 1;
    let alpha = 1;
    if (w.phase === 'calm') {
      if (!zone) return;
      // far off, small, circling high over the trees
      const a = this.gameTime * 0.7;
      e.x = cam.x + cam.viewportWidth * (0.5 + 0.32 * Math.cos(a));
      e.y = cam.y + 120 + 10 * Math.sin(a * 2);
      e.facing = Math.sin(a) > 0 ? -1 : 1;
      e.swoopPhase = 'patrol';
      e.isAttacking = false;
      scale = 0.38;
      alpha = 0.55;
    } else if (w.phase === 'warn') {
      // it turns for its run: at the edge, flaring, and its shadow starts to show there
      const u = w.t / w.dur;
      // (in from the edge to well inside the view, all of it on screen by the screech's end: upright, it sat half off the edge with
      // only its "!" showing, QA 2026-10-28)
      const inX = Math.min(130, cam.viewportWidth * 0.2);
      e.x = w.dir === 1 ? cam.x - 40 + (40 + inX) * Math.min(1, u * 1.6) : cam.x + cam.viewportWidth + 40 - (40 + inX) * Math.min(1, u * 1.6);
      e.y = cam.y + 125;
      e.facing = w.dir;
      e.swoopPhase = 'telegraph';
      scale = 0.6 + 0.4 * u;
      this.watchShadowAt = { x: w.dir === 1 ? cam.x + 30 : cam.x + cam.viewportWidth - 30, a: 0.18 + 0.3 * u };
    } else {
      const sx = this.shadowX(w, cam.x, cam.viewportWidth);
      e.facing = w.dir;
      if (w.seen) {
        // the dive: from where it saw him down to him, then back up and away
        const u = Math.min(1, w.diveT / WATCH.dive);
        const k = u < 1 ? u * u : 1;
        // (the harmless first pass pulls up short of him; and after a strike it climbs away on its way, never sitting on him: QA
        // 2026-10-28, 1-7, "the eagle sits on Pokey when it hits")
        const short = harmlessPass(w) ? 70 : 0;
        const away = Math.max(0, Math.min(1, (w.diveT - WATCH.dive) / 0.7));
        e.x = this.watchFrom.x + (this.player.x - this.watchFrom.x) * k + w.dir * 320 * away;
        e.y = this.watchFrom.y + (this.player.y - 40 - short - this.watchFrom.y) * k - 300 * away * away;
        e.swoopPhase = 'swoop';
        e.isAttacking = u > 0.6 && away === 0 && !short;
      } else {
        e.x = sx;
        e.y = cam.y + 125;
        e.swoopPhase = 'patrol';
        e.isAttacking = false;
        this.watchShadowAt = { x: sx, a: 0.5 };
      }
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(e.x, e.y);
    ctx.scale(scale, scale);
    ctx.translate(-e.x, -e.y);
    const bat = this.currentStage.config.worldIndex === 8 && drawBatSweep(ctx, e.x, e.y, e.facing, this.gameTime);
    if (!bat && !(this.currentStage.config.worldIndex === 4 && this.drawSovereignWatch(ctx, e)) && !drawEagleSprite(ctx, e, this.gameTime)) drawHarpyEagle(ctx, e, this.gameTime);
    ctx.restore();
  }

  /**
   * World 8's bat roosts (batArt.ts): the bats hanging over the start of each watched stretch on screen, still while the roost is calm,
   * fluttering as it wakes (the watcher's warning) and while it sweeps
   */
  private drawRoosts(ctx: CanvasRenderingContext2D) {
    const roosts = (this.proto?.gen2 as { w8?: { roosts?: Array<{ x: number; y: number }> } } | undefined)?.w8?.roosts ?? [];
    const w = this.watch;
    const waking = w.phase === 'warn' ? Math.min(1, w.t / WATCH.warn) : w.phase === 'calm' ? 0 : 1;
    for (const r of roosts) if (this.onScreen(r.x + 120, r.y - 185, 400)) drawRoost(ctx, r.x, r.y, waking, this.gameTime);
  }

  /**
   * World 4's watcher is the Sky Sovereign herself, in her painted boss frames (sovereignSprite.ts): beating her wings while she
   * circles far off, screaming with her wings up at the edge of the view, gliding wide over the cliffs, plunging when she has seen him.
   * False until her atlas has loaded (the eagle stands in).
   */
  private drawSovereignWatch(ctx: CanvasRenderingContext2D, e: Enemy): boolean {
    const flap = ['down', 'glide', 'up', 'glide'][Math.floor(this.gameTime * 6.5) % 4];
    const name = e.swoopPhase === 'telegraph' ? 'alert' : e.swoopPhase === 'swoop' ? (e.isAttacking ? 'talon' : 'diveplunge') : this.watch.phase === 'pass' ? 'glide' : flap;
    // (she flies a little lower than the eagle, below the stage card in landscape, and comes down to him when she dives)
    const low = 50 * (e.swoopPhase === 'swoop' ? 1 - Math.min(1, this.watch.diveT / WATCH.dive) : 1);
    ctx.save();
    ctx.translate(e.x, e.y + 36 + low);
    ctx.scale(e.facing < 0 ? -1 : 1, 1);
    const ok = sovereignSprite.still(ctx, name);
    ctx.restore();
    return ok;
  }

  /** the eagle's shadow on the ground under x (the surface nearest below the middle of the view) */
  private drawWatchShadow(ctx: CanvasRenderingContext2D, x: number, a: number) {
    const top = this.camera.y + 120;
    let gy = this.player.y;
    let best = Infinity;
    for (const pl of this.platforms) {
      if (x < pl.x || x > pl.x + pl.width || pl.y < top || pl.y > this.camera.y + this.camera.viewportHeight + 60) continue;
      if (pl.y < best) { best = pl.y; gy = pl.y; }
    }
    if (this.currentStage.config.worldIndex === 3) {
      // the eyes' gaze: a pool of amber light on the floor
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(x, gy - 10, 10, x, gy - 10, 130);
      g.addColorStop(0, `rgba(251, 191, 36, ${a * 0.55})`);
      g.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, gy - 10, 130, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }
    // a dark shadow on the grass (drawn after the front grass and the bushes, so they never hide it): a wide soft halo and a firmer
    // core, plain enough to read against the dark soil at a glance; the soft shadow sprite (w4Grit.ts), so neither shows an edge
    drawSoftShadow(ctx, x, gy - 6, 280, 46, a);
    drawSoftShadow(ctx, x, gy - 6, 190, 30, a * 1.6);
    drawSoftShadow(ctx, x, gy - 6, 150, 22, a * 1.4);
  }

  /** the bushes, in front of Pokey */
  /**
   * World 3's glowworms: standing still in the dark for GLOW_STILL wakes the sleeping lights near him, the far ones a moment later, and
   * they stay lit (the story: he stopped to listen, and the glowworms noticed).
   */
  /** the moonflowers open and close on the beam's clock (moon.ts): a closed one is out of the world, as a broken crumble is (he falls
   *  through it the frame it closes; w3flight35.ts flew it so) */
  private stepMoon() {
    for (const f of this.moonSteps) f.p.broken = !flowerOpen(f.clocks, this.gameTime);
  }

  private stepGlowworms(dt: number, zones: readonly import('./zones.ts').Zone[] | undefined) {
    const p = this.player;
    // a glowing mushroom's light wakes the glowworms it reaches, carried or set down (puzzleKit.ts ITEM.mushroom)
    const lamps = this.kit?.lights() ?? [];
    if (lamps.length) {
      for (const z of zones ?? []) {
        if (z.kind !== 'dark') continue;
        for (const l of z.lights ?? []) {
          if (!l.sleep || l.id === undefined || this.glowWake.has(l.id)) continue;
          if (lamps.some((m) => Math.hypot(m.x - l.x, m.y - l.y) <= m.r + 40)) this.glowWake.set(l.id, this.gameTime);
        }
      }
    }
    // the SKY: a stop on its lip wakes the whole roof and every sleeping light in its dark at once, and the camera pulls out (glowSky.ts)
    let zoom = 1, look = 0;
    for (const z of zones ?? []) {
      if (z.kind !== 'dark' || !z.sky) continue;
      let st = this.skyWoke.get(z);
      if (!st) this.skyWoke.set(z, (st = { still: 0, at: undefined }));
      const was = st.at;
      skyWake(z.sky, st, { x: p.x, feet: p.y, still: p.grounded && Math.abs(p.vx) < 25 && !this.isGameOver }, this.gameTime, z.lights ?? [], this.glowWake, dt);
      if (was === undefined && st.at !== undefined) sound.playShrineUnlocked();
      const since = st.at === undefined ? undefined : this.gameTime - st.at;
      // (any input while it looks (a touch, or him no longer still) lets the look go: the camera is aimed home before he leaves the lip)
      if (st.at !== undefined) {
        const s = this.input.state;
        st.held = skyLetGo(st.held ?? 1, s.left || s.right || s.up || s.down || s.jumpPressed || s.jumpHeld || !(p.grounded && Math.abs(p.vx) < 25));
      }
      // upright the camera pulls out (never wider than the sky's own box); sideways it LOOKS UP at the roof instead (updateCamera,
      // glowSky.ts skyLook: painted art is never stretched and no ground past the tower shows)
      if (this.viewCssW > this.viewCssH) {
        const pull = skyPull(since) * (st.held ?? 1);
        if (pull > look) { look = pull; this.skyLookAt = z.sky; }
        continue;
      }
      const base = this.zoom / this.skyZ, cssW = this.camera.viewportWidth * this.zoom;
      zoom = Math.min(zoom, Math.max(skyZoom(since), Math.min(1, cssW / (base * (z.sky.x1 - z.sky.x0)))));
    }
    this.skyLookPull = look;
    if (zoom !== this.skyZ) {
      this.skyZ = zoom;
      this.applyZoom();
    }
    const dark = (zones ?? []).filter((z) => z.kind === 'dark' && z.lights?.some((l) => l.sleep) && p.x >= z.x0 - 120 && p.x <= z.x1 + 120 && p.y >= z.top - 120 && p.y <= z.bottom + 120);
    if (!dark.length) {
      this.glowStill = 0;
      return;
    }
    const still = p.grounded && Math.abs(p.vx) < 25 && !this.isGameOver;
    this.glowStill = still ? this.glowStill + dt : 0;
    if (this.glowStill < GLOW_STILL) return;
    let woke = 0;
    for (const z of dark) {
      for (const l of z.lights!) {
        if (!l.sleep || l.id === undefined || this.glowWake.has(l.id)) continue;
        // (in reach ahead and behind, and up and down from his feet: zones.ts glowReaches, ENG-DARK)
        if (!glowReaches(l, p.x, p.y, p.facing)) continue;
        this.glowWake.set(l.id, this.gameTime + Math.max(0, (l.x - p.x) * (p.facing < 0 ? -1 : 1)) / GLOW_REACH.speed);
        woke++;
      }
    }
    // (no line when they wake: eng.glow.woke is retired by the story keeper, lines-3-1.md:66, a second teach of the dark's lesson)
    if (woke) sound.playShrineUnlocked();
  }

  /**
   * World 3's thorn vines (thornVine.ts): a vine that is looking lashes at him if he moves within its reach; the lash lands a moment
   * later, and costs a heart if he is still in reach. One lash per look.
   */
  private stepThornVines() {
    const p = this.player;
    const vines = this.proto!.thorns!;
    const id = this.currentStage.config.id;
    for (let i = 0; i < vines.length; i++) {
      const v = vines[i];
      if (Math.abs(v.x - p.x) > 900) continue;
      const ph = vinePhase(v, this.gameTime);
      const cycle = Math.floor((this.gameTime + v.offset) / vinePeriod(v));
      // (the warning also comes walking up to one already looking, toward it: he may never be near one while it stirs, LV-14)
      const toward = (v.x - p.x) * (p.facing || 1) > 0;
      if ((ph.phase === 'stir' || (ph.phase === 'look' && toward)) && Math.abs(v.x - p.x) < v.reach + 260 && !tipHeard(id, 'vine:freeze')) {
        markTipHeard(id, 'vine:freeze');
        this.vineWarnAt = this.gameTime;
        // (3-8: on a liana the answer is to hang on, not to freeze)
        this.guide(p.isVineSwinging ? 'A thorn vine is stirring! Hang on to your liana until it sleeps' : 'A vine is stirring! Freeze until it goes back to sleep', 3.2);
      }
      const lash = this.vineLash.get(i);
      if (lash && this.gameTime - lash.at > VINE.windup + VINE.out) this.vineLash.delete(i);
      // a vine that hears the kit's noise while it looks (a pebble landing, a bell: noise.ts) strikes at the noise, once, and then
      // listens to it, seeing nobody (3-5's pebble lure: the vine strikes the clack while he slips past)
      const ear = this.kit ? heard(this.kit.noises, v.x, v.bud, this.gameTime) : null;
      if (ear && ph.phase === 'look' && !this.vineLash.has(i) && this.vineStruck.get(i) !== ear.t) {
        this.vineStruck.set(i, ear.t);
        this.vineLash.set(i, { at: this.gameTime, dir: ear.x >= v.x ? 1 : -1, landed: true, cycle });
        sound.playThorns();
      }
      if (!this.vineLash.has(i) && (lash?.cycle ?? -1) !== cycle && vineSees(v, this.gameTime, { ...p, swinging: p.isVineSwinging }, !!ear)) {
        // something flying past is struck at once (a leap is through its reach in half a second); on the ground it winds up first
        // (an awake vine swats him back the way he came)
        this.vineLash.set(i, { at: this.gameTime - (p.grounded ? 0 : VINE.windup - 0.1), dir: v.awake ? (p.facing >= 0 ? -1 : 1) : p.x >= v.x ? 1 : -1, landed: false, cycle });
        sound.playThorns();
      }
      const l = this.vineLash.get(i);
      if (l && !l.landed && this.gameTime - l.at >= VINE.windup) {
        l.landed = true;
        if (v.awake && inReach(v, p.x, p.y) && !p.isVineSwinging) {
          // the awake vine (3-5's pebble lure): a swat back out of its reach, never a heart (a puzzle never costs a life)
          p.vx = l.dir * 430;
          p.vy = -PHYS.hurtKnockV;
          p.grounded = false;
          p.squashX = 1.3;
          p.squashY = 0.7;
          this.airDrive = newAirDrive();
          // (his steering comes back a moment later, so the swat reads as a swat and carries him out of its reach)
          this.inputGrace = Math.max(this.inputGrace, 0.5);
          this.graceMoves = -1;
          this.camera.trauma = Math.min(1, this.camera.trauma + 0.3);
          if (!tipHeard(id, 'vine:awake')) {
            markTipHeard(id, 'vine:awake');
            this.guide("Swatted! This old vine doesn't sleep. It turns to any little sound, though", 3.6);
          }
          continue;
        }
        // (caught the next liana before it landed: he is out of its sight again)
        if (inReach(v, p.x, p.y) && p.invincibleTimer <= 0 && !p.isVineSwinging) {
          const flying = !p.grounded;
          // a safe first showing (LV-14): the stage's first lash, before its warning has been up 2.5 s (a kid's reaction), is a swat back (on the ground)
          // or a near miss (in a leap), never a heart
          const first = !this.vineLashed && (this.vineWarnAt < 0 || this.gameTime - this.vineWarnAt < 2.5);
          this.vineLashed = true;
          if (first) {
            if (!flying) {
              p.vx = l.dir * 360;
              p.vy = -PHYS.hurtKnockV * 0.7;
              p.grounded = false;
              this.airDrive = newAirDrive();
              this.inputGrace = Math.max(this.inputGrace, 0.4);
              this.graceMoves = -1;
            }
            p.squashX = 1.25;
            p.squashY = 0.75;
            p.invincibleTimer = Math.max(p.invincibleTimer, 1);
            this.camera.trauma = Math.min(1, this.camera.trauma + 0.25);
            // (the swat says why, in Dot's own words for a lash: a warning lost behind another line leaves it unexplained)
            const key = flying ? 'vine:hitAir' : 'vine:hit';
            if (!tipHeard(id, key)) {
              markTipHeard(id, key);
              markTipHeard(id, 'vine:freeze');
              this.guide(flying ? 'Ouch! Hang on to your liana while a thorn vine looks, and let go while it sleeps' : 'Ouch! When a vine opens an eye, stand still, or duck', 3.4);
            }
            continue;
          }
          this.damagePlayer(1);
          p.vx = l.dir * 260;
          const key = flying ? 'vine:hitAir' : 'vine:hit';
          if (!tipHeard(id, key)) {
            markTipHeard(id, key);
            this.guide(flying ? 'Ouch! Hang on to your liana while a thorn vine looks, and let go while it sleeps' : 'Ouch! When a vine opens an eye, stand still, or duck', 3.4);
          }
        }
      }
    }
  }

  /**
   * World 4 (w4Play.ts): the rocks, the fern and the mist, the falls and their pools, the chimes, Dot's knots and the capuchins. Wading
   * in pouring water slows him on top of whatever the wind is doing; a lookout's screech brings the Sovereign's pass early.
   */
  private stepW4(dt: number) {
    const p = this.player;
    const id = this.currentStage.config.id;
    const me = { x: p.x, y: p.y, ducking: !!p.ducking, grounded: p.grounded, hanging: !!p.hanging };
    const out = this.w4!.step(dt, {
      t: this.gameTime,
      player: p,
      platforms: this.platforms,
      vines: this.vines,
      collectibles: this.collectibles,
      zones: this.currentStage.zones ?? [],
      nets: this.nets,
      moment: (m) => { if (!this.moments.includes(m)) this.moments.push(m); },
      punch: p.punching && (p.attackU ?? 1) < 0.6 ? { x: p.x + p.facing * 40, y: p.y - 40 } : null,
      hidden: hidden(this.proto?.bushes ?? [], me) || this.w4!.behindFall(p.x, p.y),
      hurt: (dir) => {
        this.damagePlayer(1);
        p.vx = dir * 240;
        this.camera.trauma = Math.min(1, this.camera.trauma + 0.3);
      },
      // (a kit tip that names the thing it teaches (the chimes) is that thing's first-time teach: said once per save on Tips, whichever of it,
      //  a stage's row naming the same thing or a zone's fallback comes first; it does not wait out Tips' busy cap, ENG-CHIME)
      tip: (key, text, seconds, o) => {
        if (tipHeard(id, key)) return;
        // (a kit tip about a thing the stage teaches itself, still to come ahead of him, waits for it, and is not marked sent: one line for one
        //  lesson. 4-4's kit chime tip fired 240 px before the stage's chime row and, on Help, that row was then the same thing again)
        // (`at`: where the thing it is about stands, the ringing chime: only a teach laid at or before it is due for it)
        if (o?.thing && teachDue(o.thing, this.proto?.hints ?? [], p.x, o.at)) return;
        // (ENG-DOTQ, the lead's ruling 12-19 12:19 PM: nor while a line the level lays naming the same thing stands just ahead of him
        //  (dotTips laidAhead): the kit's line waits behind the level's, and once that has shown the thing is taught)
        if (o?.thing && laidAhead(o.thing, this.proto?.hints ?? [], p.x, this.mode.travel === 'right' ? 1 : this.mode.travel === 'left' ? -1 : 0)) return;
        markTipHeard(id, key);
        if (o?.lane !== undefined) this.gustCarded.add(o.lane);
        // (a story moment, o.story: its speaker named and held as a story line the stage lays, GuideOpts `laid`: the 60 s wait)
        // (a lesson he cannot get on without, o.must, a gatekeeper's fruit or a guard's wind, is said on every help setting: GuideOpts.warn)
        const g = {
          ...(o?.thing ? { thing: o.thing } : {}),
          ...(o?.lane !== undefined ? { gustLane: o.lane } : {}),
          ...(o?.story ? { who: o.who ?? ('Dot' as const), laid: true as const } : o?.who && o.who !== 'Dot' ? { who: o.who } : {}),
          ...(o?.teach ? { teach: true as const } : {}),
          ...(o?.must ? { warn: true as const } : {}),
        };
        this.guide(text, seconds, o?.help ? { lost: { key } } : Object.keys(g).length ? g : undefined);
      },
      // (a note Dot reads aloud, the level's own words laid at its place: her story line, on every help setting (dotLines.ts `who`). As a
      // plain line Tips never showed it: the engine said it, the screen did not; ENG-43A's stills)
      say: (text, seconds) => this.guide(text, seconds, { who: 'Dot', laid: true }),
      // (its moment has passed: the line goes, up or waiting, as a passed stage tip does (DotGuide.tsx passedLine); ENG-SLITCUE)
      unsay: (text) => {
        if (this.stageHint?.text === text) this.stageHint = null;
        this.callbacks.onGuide?.(text, 0, true);
      },
      // (a find a patience spot carries, kept as Dot reads its words off the leaf: keepFindSilently)
      keep: (fid) => this.keepFindSilently(fid),
      float: (text, x, y, color) => this.addFloatingText(text, x, y, color),
      screech: () => {
        // the monkey's shout brings the Sovereign: her warning starts now (and is as long as ever, so there is time to hide)
        if (this.proto?.watch && this.watch.phase === 'calm') {
          this.watch.phase = 'warn';
          this.watch.t = 0;
          this.watch.dur = WATCH.warn;
          sound.playEagleScreech();
          this.addFloatingText('!', p.x, p.y - 96, '#fbbf24');
          this.input.triggerHaptic(120);
        }
      },
      fellOff: () => {
        if (this.isGameOver || this.pricedFall('pit') || this.softFall('loss')) return;
        sound.playPlayerHurt();
        this.loseLife('pit');
      },
      // 4-9 The Aerie: a guard blown off its ledge while he is close counts toward the stage's goal
      defeat: () => {
        p.enemiesDefeated++;
      },
      shake: (n) => {
        this.camera.trauma = Math.min(1, Math.max(this.camera.trauma, n));
      },
      sfx: (kind) => {
        if (kind === 'cry') sound.playEagleScreech();
        else if (kind === 'rock') sound.playRock();
        else if (kind === 'rockWarn') sound.playRockWarn();
        else if (kind === 'chime') sound.playWindChime();
        else if (kind === 'monkey') sound.playPredator('tayra', 0);
        else if (kind === 'frond') sound.playShrineUnlocked();
        else if (kind === 'knot') sound.playRelicFound();
        else sound.playWhoosh();
      },
    });
    this.dragSpeed *= out.speed;
    // thrown back by pouring water: his steering comes back a moment later, so the knock reads as a knock
    if (out.knocked) this.inputGrace = Math.max(this.inputGrace, FALLS.stagger);
  }

  /** the puzzle kit's view of the engine this frame (one object, its fields kept up to date) */
  /** the boxes of this stage's bead rooms (a kit room whose item is the glow-bead): its dark's light is the bead (dotTips zoneLineHushed) */
  private beadRoomBoxes(): Array<{ x0: number; x1: number }> {
    const kit = this.currentStage.kit;
    if (!kit) return [];
    return kit.rooms.filter((r) => r.pieces.some((q) => q.kind === 'item' && q.variant === 'bead')).map((r) => roomBox(r, this.platforms));
  }

  private kitHost(): KitHost {
    const id = this.currentStage.config.id;
    const h = (this.kitHostObj ??= {
      t: 0,
      player: this.player,
      standingOn: -1,
      easy: this.easy,
      tip: (key, text, seconds) => {
        // (Meeca's stage: her own thoughts and the others' bubbles, never Dot's)
        if (this.mc) return this.mc.kitLine(key, text, seconds);
        if (tipHeard(id, key)) return;
        markTipHeard(id, key);
        // (a room tip that is one of the stage's own STORY lines (3-8's bead row `say`, "Ooh, it's warm."): said as the level's own line,
        //  sayLaid, as ENG-36K found for laid lines. Sent bare, Tips (Normal's default) dropped it as story chatter and the room hush held
        //  it; the page showed it never on Normal and at 60 s on Easy, ENG-BEADLINE. Every other room tip exactly as before)
        const said = tipText(text);
        if (isStoryRow(said, id)) this.sayLaid(said, seconds);
        else this.guide(said, seconds);
      },
      // (stuck help answers the moment: said whenever the room's watch calls it, on every run, not kept as a heard tip)
      help: (key, text, seconds) => {
        if (this.mc) return this.mc.kitLine(key, text, seconds);
        this.guide(tipText(text), seconds);
      },
      float: (text, x, y, color) => this.addFloatingText(text, x, y, color),
      passTip: (text) => this.callbacks.onGuide?.(text, 0, true),
      freeCage: (c) => this.freeCritter(c),
      // (a want's trader tapped with nothing to give: the want's wrong try, as a blow on a body is (castBlow); any other trader's id is
      //  no want's and is never read)
      askedEmpty: (tid) => this.wants?.wrong(tid, 'punch'),
      stuck: (room) => this.mc?.stuck(room),
      glowAt: () => this.mc?.flickerAt() ?? null,
      sfx: (kind) => {
        // every puzzle action has its own recorded sound (sfxGame.ts PUZZLE_KIND); the rest keep their borrowed one below
        if (sound.playPuzzle(kind)) return;
        if (kind === 'pick') sound.playVineGrab();
        else if (kind === 'drop' || kind === 'land') sound.playLand(kind === 'drop' ? 0.4 : 0.25);
        else if (kind === 'throw' || kind === 'lost') sound.playWhoosh();
        else if (kind === 'press' || kind === 'lift') sound.playTreeClimb();
        else if (kind === 'gate') sound.playShrineUnlocked();
        else if (kind === 'lever') sound.playPunch();
        else if (kind === 'munch') sound.playFruitPickup();
        else if (kind === 'reset') sound.playCheckpoint();
        else if (kind === 'ring') sound.playShrineUnlocked();
        else if (kind === 'noise') sound.playHitImpact(false);
        else if (kind === 'tilt') sound.playLand(0.3);
        else if (kind === 'trade') sound.playFruitPickup();
        else if (kind === 'sink' || kind === 'stick') sound.playLand(0.35);
        else if (kind === 'wiggle') sound.playStep();
        else if (kind === 'pop' || kind === 'bend' || kind === 'unroll') sound.playWhoosh();
        else if (kind === 'snap') sound.playPunch();
        else if (kind === 'tip' || kind === 'pour') sound.playLand(0.5);
        else if (kind === 'bloom') sound.playShrineUnlocked();
        else if (kind === 'sip') sound.playFruitPickup();
      },
    });
    h.t = this.gameTime;
    h.player = this.player;
    h.standingOn = this.standingOnId;
    h.steer = this.kitSteer;
    h.poke = this.kitPoke;
    // (Meeca's stage: a generous tap, QA 2026-10-29)
    if (this.mc) h.reachK = MEECA_REACH;
    return h;
  }
  /** a new tap, flick or press this frame (a trap chair counts it as a wiggle), and whether one was down the frame before */
  private kitPoke = false;
  private kitPokeWas = false;

  /**
   * The puzzle kit's controls, from the intents as they are (touchGestures.ts and the input are untouched): a tap with a piece in reach
   * in front of him uses it instead of punching; carrying, the jump intent throws up and forward, the kick intent throws forward and a
   * tap sets it down, and none of them is ever a jump, a kick or a punch while his hands are full.
   */
  private kitControls() {
    const inp = this.input.state;
    this.kitSteer = inp.left && !inp.right ? -1 : inp.right && !inp.left ? 1 : 0;
    const poke = inp.punchPressed || inp.jumpPressed || inp.kickPressed;
    this.kitPoke = poke && !this.kitPokeWas;
    this.kitPokeWas = poke;
    const took = this.kit!.control({ tap: inp.punchPressed, up: inp.jumpPressed, side: inp.kickPressed, sideDir: inp.kickDir }, this.kitHost(), this.platforms);
    if (took.tap) inp.punchPressed = false;
    if (took.up) {
      inp.jumpPressed = false;
      this.upIntent = 0;
    }
    if (took.side) {
      inp.kickPressed = false;
      inp.kickDir = 0;
    }
    if (this.kit!.holding) {
      inp.megaPunchPressed = false;
      inp.jumpPressed = false;
      inp.punchPressed = false;
      inp.kickPressed = false;
      this.jumpBufferTimer = 0;
      this.atkQueue = null;
    }
    // held by a trap (a soft chair, the silk line) or riding a sapling over: his steering, jumping and climbing are not his (the wiggle
    // was counted from the steering first, kitSteer)
    const hold = this.kit!.hold();
    if (hold && hold !== 'sip') {
      Object.assign(inp, { left: false, right: false, up: false, down: false, jumpPressed: false, jumpHeld: false, punchPressed: false, kickPressed: false, megaPunchPressed: false });
      this.jumpBufferTimer = 0;
      this.upIntent = 0;
      this.climbAssist = 0;
      this.atkQueue = null;
    }
    // Meeca cannot fight: what the kit did not take of a tap or a flick is nothing
    if (this.mc) {
      inp.punchPressed = false;
      inp.kickPressed = false;
      inp.megaPunchPressed = false;
      this.atkQueue = null;
    }
  }

  /** the watchers that hear the kit's noises (noise.ts: the turtles and royal guards, line 'e.lureX'), for a room's camera; none outside */
  private kitEars(): CamEar[] {
    if (!this.kit || this.kit.inRoom < 0) return [];
    return this.enemies.filter((q) => q.type === 'turtle' && !q.defeated).map((q) => earOf(q.x, q.y));
  }

  /** the most a puzzle room may pull back now, of the usual zoom (puzzleCamera.ts roomFloor: further upright than sideways) */
  private roomFloorNow(): number {
    return roomFloor(this.viewCssW, this.viewCssH, this.roomUsual);
  }

  /** the puzzle rooms, each frame (puzzlePlay.ts): carrying, he walks slower; the room's framing eases in, and out again outside it */
  private stepKit(dt: number) {
    this.dragSpeed *= this.kit!.step(dt, this.kitHost(), this.platforms);
    // (the Butler's sleepy steam: the drowsy veil, as World 5's teapots give it)
    this.drowsy = Math.max(this.drowsy, this.kit!.sleepy());
    const cam = this.camera;
    const kf = this.kit!.camFocus(this.player, cam.viewportWidth * this.roomZoom, cam.viewportHeight * this.roomZoom, this.roomFloorNow(), this.kitEars());
    const want = kf ? (kf.pan ? this.roomZoom : kf.zoom) : 1;
    const prev = this.roomZoom;
    // (eased, with the view's size changing at most ROOM_CAM.slew a second: puzzleCamera.ts roomZoomStep)
    this.roomZoom = roomZoomStep(prev, want, dt, Math.max(cam.viewportWidth, cam.viewportHeight) * prev);
    if (this.roomZoom !== prev) this.applyZoom();
  }

  /**
   * World 5 (w5Play.ts): the stillness and its silk, the soft chairs' tug, the cakes and the Butler, the teapots, the humming threads and
   * the spiders they wake, the sheets, the orchids and the cocoons. Sleepy (a cake, the steam) or silk-stuck, he walks slower; a chair's
   * tug is a push like the wind's.
   */
  /**
   * THE GLIDE-IN (GeneratedStage.arrive, direct/lay.ts ARRIVE): entered or restarted from its start (a new engine), he begins high at the
   * left edge on his open leaf, drifting right; a respawn at a flag never comes here. Any stage whose data asks for it; no stage id
   */
  private startArrive() {
    const a = this.currentStage.arrive;
    if (!a) return;
    Object.assign(this.player, { x: a.x, y: a.y, vx: a.vx, vy: GLIDE.fallSpeed, grounded: false, facing: 1, jumpsLeft: 0 });
    this.glide.on = true;
    this.glideOpen = 1;
    // (World 4's gust lane's look round him, from the edge to past the landing: drawn only, never a push)
    const wind = { kind: 'wind', arrow: false, x0: 0, x1: a.land + 260, top: a.y - 200, bottom: a.floor - 40, baseY: a.floor - 60, dir: 1, period: 1e6, warn: 0.001, active: 1e6 - 0.002, force: a.vx, offset: -1 } as unknown as Zone;
    this.arriving = { vx: a.vx, land: a.land, floor: a.floor, wind };
  }

  /** the glide-in, each frame before physics: his first touch (any thumb) or his landing ends it, and he is the player's */
  private stepArrive() {
    const a = this.arriving!;
    const s = this.input.state, p = this.player;
    if (p.grounded || s.left || s.right || s.up || s.down || s.jumpPressed || s.jumpHeld || s.punchPressed || s.kickPressed || p.climbing || p.isVineSwinging) {
      this.arriving = null;
      this.arrivedAt = this.gameTime;
      return;
    }
  }

  /** the glide-in's frame: him and the floor where he will land, together (camFrame, set after the frame's reset) */
  private frameArrive() {
    const a = this.arriving!, p = this.player;
    // (his head and the landing floor, a little under it: where both fit, both are held; sideways, the floor comes in as he comes down)
    const f = { x0: Math.max(0, Math.min(p.x, a.land) - 140), x1: a.land + 220, y0: p.y - 100, y1: a.floor + 30 };
    const cf = this.camFrame as Box | null;
    this.camFrame = cf ? { x0: Math.min(cf.x0, f.x0), x1: Math.max(cf.x1, f.x1), y0: Math.min(cf.y0, f.y0), y1: Math.max(cf.y1, f.y1) } : f;
  }

  /** his thumb this frame, for World 5's soft seats (read before a seat that holds him takes it), and whether it is a fresh tap or flick */
  private w5Steer: -1 | 0 | 1 = 0;
  private w5Poke = false;
  private w5PokeWas = false;
  /** he has stopped by himself to look (w5Pads.ts looking, ENG-W5E): his thumb is read and left alone, so one still held carries him on */
  private w5Looks = false;
  /**
   * World 5's soft seats (w5Play.ts, w5Kit.ts SOFT): the wiggle is read from his thumb first; while a seat holds him (sinking in, held,
   * popping off) his steering, jumping and attacks are not his, as in the puzzle kit's trap chair (kitControls)
   */
  /** what they said, for the piece that holds him (PieceHost.held) */
  private pieceThumb: { steer: -1 | 0 | 1; jump: boolean } | null = null;
  /** a piece holds him (StagePiece.holdsHim): nothing his thumbs do reaches him this step */
  private stillThumbs() {
    const inp = this.input.state;
    Object.assign(inp, { left: false, right: false, up: false, down: false, jumpPressed: false, jumpHeld: false, punchPressed: false, kickPressed: false, megaPunchPressed: false });
    this.jumpBufferTimer = 0;
    this.upIntent = 0;
    this.climbAssist = 0;
    this.atkQueue = null;
    this.player.vx = 0;
  }

  private w5Controls() {
    const inp = this.input.state;
    this.w5Steer = inp.left && !inp.right ? -1 : inp.right && !inp.left ? 1 : 0;
    const poke = inp.punchPressed || inp.jumpPressed || inp.kickPressed;
    this.w5Poke = poke && !this.w5PokeWas;
    this.w5PokeWas = poke;
    this.w5Looks = !!this.w5!.web?.looking(this.w5Steer, inp.jumpPressed); // (ENG-W5E: he stops, once, to watch the spider bow)
    // (ENG-W5D: sniffing a cake he is held a moment; a Jump ends it there and then, and is his)
    const feast = this.w5!.feast;
    if (feast?.held && inp.jumpPressed) feast.breakOff();
    if (!this.w5!.held && !feast?.held) {
      this.w5!.rude?.controls(inp, this.player); // ENG-W5G: under a cloth, or sat by a pour
      return;
    }
    Object.assign(inp, { left: false, right: false, up: false, down: false, jumpPressed: false, jumpHeld: false, punchPressed: false, kickPressed: false, megaPunchPressed: false });
    this.jumpBufferTimer = 0;
    this.upIntent = 0;
    this.climbAssist = 0;
    this.atkQueue = null;
  }

  /** THE QUIET PLACES (quietPlace.ts; ENG-W5E): where he is says whether the music is away, asked again every step; a lost life inside one leaves
   *  it as his place at the flag has it */
  private quietPlaces: QuietState | null = null;
  /** what a piece asks to be heard (StagePiece.soundsLike; ENG-SWIM), asked again every step, as a quiet place is */
  private hears = false;
  private stepHeard() {
    const h = this.pieces.find((q) => q.soundsLike)?.soundsLike?.();
    if (!h) return;
    this.hears = true; sound.tuneShare(h.tune); sound.ownAir(h.air ?? null);
  }
  /** the words a piece has up now (StagePiece.words) */
  private pieceWords: string | null = null;
  private windows = '';
  private cardUp = '';
  private stepWords(to = this.pieces.find((q) => q.words)?.words?.() ?? null, w = this.pieces.find((q) => q.windows)?.windows?.() ?? null, c = this.pieces.find((q) => q.endCard)?.endCard?.() ?? null) {
    if (to !== this.pieceWords) this.callbacks.onPieceWords?.((this.pieceWords = to));
    const key = w ? `${w.rounds} ${w.round} ${w.need} ${w.read} ${w.glows}` : ''; if (key !== this.windows) { this.windows = key; this.callbacks.onWindows?.(w); }
    if (!c && !this.cardUp) return;
    // (his head in css px, to the next 24: it is set anew where the phone is turned or the view still moves, and not for a breath)
    const k = this.viewCssW / this.camera.viewportWidth, on = (v: number) => Math.round((v * k) / 24) * 24, h = c?.head, head = h ? { x0: on(h.x0 - this.camera.x), x1: on(h.x1 - this.camera.x), y0: on(h.y0 - this.camera.y) } : null, at = c ? `${c.big} ${head ? `${head.x0} ${head.x1} ${head.y0}` : ''}` : '';
    if (at !== this.cardUp) { this.cardUp = at; this.callbacks.onCard?.(c && { ...c, head }); }
  }
  private stepQuietPlace(dt: number) {
    const s = this.quietPlaces!, was = s.inside, r = stepQuiet(this.currentStage.quiet!, s, { x: this.player.x, moments: this.moments }, dt);
    if (r.quiet && was < 0) sound.warmQuiet();
    sound.quietPlace(r.quiet);
    if (r.line) sound.quietLine(r.line);
  }

  private stepW5(dt: number) {
    const p = this.player;
    const id = this.currentStage.config.id;
    const s = this.input.state;
    const cam = this.camera;
    const out = this.w5!.step(dt, {
      t: this.gameTime,
      player: p,
      // (his thumb as w5Controls read it, before a seat holding him took it)
      steer: this.w5Steer,
      poke: this.w5Poke,
      easy: this.easy,
      // (the spiders crouch only in full view: the real view at every orientation, viewportWidth being the CSS width over the zoom)
      view: { x0: cam.x, x1: cam.x + cam.viewportWidth, y0: cam.y, y1: cam.y + cam.viewportHeight },
      flag: this.checkpoint.x,
      platforms: this.platforms,
      collectibles: this.collectibles,
      enemies: this.enemies,
      punch: p.punching && (p.attackU ?? 1) < 0.6 ? { x: p.x + p.facing * 40, y: p.y - 40 } : null,
      swing: this.swingId,
      tip: (key, text, seconds, who, at, stays, help) => {
        // (none while he glides in: it waits for his landing, ENG-W5B)
        if (this.w5!.rooms?.lineRoom(at) === null) return; // (its thing is in another room)
        if (this.arriving || tipHeard(id, key) || this.w5!.known.has(text)) return; // (`known`: the level takes the lesson as known, ENG-W5D)
        markTipHeard(id, key);
        if (help) this.guide(text, seconds, { lost: { key } }); // (said once after it went wrong: help, heard on Normal too, GuideLine.help)
        else if (stays) this.guide(text, seconds, { who: who ?? 'Dot', laid: true, stays });
        else if (who) this.sayLaid(text, seconds, who); // (a piece's own line from its row, by its speaker: shown on Tips too, ENG-W5C)
        // (a lesson with its thing's place: never said once the thing has gone by, GuideLine.place, where the stage is laid so)
        else this.guide(text, seconds, at && this.currentStage.lessonsInTime ? { place: { ...at, key } } : undefined);
      },
      // (ENG-W5D: the feast's story lines, each by its speaker, seen on every help setting: GuideOpts.laid)
      say: (key, text, who, seconds, again) => {
        if (again ? tipKept(id, key) : tipHeard(id, key)) return true;
        markTipHeard(id, key);
        this.guide(text, seconds, { who, laid: true });
      },
      clearTip: () => this.clearGuide(),
      clearTipIf: (text) => {
        if (this.stageHint?.text === text) this.clearGuide();
      },
      passTip: (text) => this.callbacks.onGuide?.(text, 0, true),
      // ENG-W5G: hot tea. (It falls on him from above: caught in the air he does not go up from it, or the knock is a third jump, and a ride is passed without its trolley. ENG-STEPFOOT)
      hurt: () => { const falls = p.grounded ? null : Math.max(0, p.vy); this.damagePlayer(1, undefined, false, 'tea'); if (falls !== null) p.vy = Math.max(p.vy, falls); /* (on the tray he rides on, or over it, he comes down on the tray) */ if (this.w5?.railVx) p.vx = this.w5.railVx; },
      float: (text, x, y, color, life) => this.addFloatingText(text, x, y, color, life),
      rescue: () => {
        p.crittersRescued++;
      },
      ate: () => {
        recordCake(id);
      },
      dust: (x, y) => this.spawnJumpDust(x, y), thup: (near) => sound.playLogKnock(near), // ENG-W5C
      // (ENG-W5E: the web's plucked notes on the hum's live voices, and its moments for the story lines)
      notes: (cues) => sound.humTick(this.gameTime, cues),
      moment: (m, at) => {
        if (this.moments.includes(m)) return;
        this.moments.push(m);
        if (at) this.momentAt.set(m, { ...at, t: this.gameTime });
      },
      // ── ENG-W5H ──
      standing: this.standingOnId,
      frame: (b) => this.pieceHost.frame(b),
      place: (x, y, o) => this.roomPlace(x, y, o),
      roomSay: (text, who) => this.guide(text, who ? 2.6 : 3.6, { who: who ?? 'Dot', laid: true }),
      miss: (why) => this.w5!.miss(why),
      rest: (rx, floor) => this.dare?.rest(rx, floor, this.pieceHost) ?? true, // [ENG-W5F]
      spent: (rx, floor) => this.dare?.spent(rx, floor) ?? false,
      // ── /ENG-W5H ──
      sfx: (kind) => {
        if (sound.playPuzzle(kind)) return;
        if (kind === 'hum') sound.playVineGrab();
        else if (kind === 'wrap') sound.playPlayerHurt();
        else if (kind === 'cake') sound.playFruitPickup();
        else if (kind === 'tray') sound.playHitImpact();
        else if (kind === 'crack') sound.playPunch();
        else if (kind === 'free') sound.playCritterRescued();
        else sound.playWhoosh();
      },
    });
    // (through a room's door: that room's lines go with it, GuideQueue.leaveRoom)
    const leaves = this.w5!.rooms?.takeGone();
    if (leaves !== undefined) {
      this.stageHint = null;
      this.callbacks.onGuide?.('', 0, undefined, { leaves });
    }
    this.dragSpeed *= out.speed;
    if (p.grounded) this.windV += out.pull;
  }

  // ── ENG-W5H ──
  /** set him on his feet at (x, feet y) with nothing lost and nothing of the last try left on him: a one-screen room's door the frame he
   *  misses (w5Rooms.ts), or its crowd's room and back (`cut`: the view goes there at once, the iris opening on it) */
  private roomPlace(x: number, y: number, o: { cut?: boolean; facing: 1 | -1 }) {
    const p = this.player;
    Object.assign(p, { x, y, vx: 0, vy: 0, grounded: true, climbing: false, isVineSwinging: false, hanging: false, ducking: false, diving: false, facing: o.facing, jumpsLeft: 2, isDoubleJumping: false, somersaultAngle: 0, punching: false, kicking: false, bounce: undefined, swim: undefined, squashX: 0.8, squashY: 1.24 });
    p.invincibleTimer = 0; // (no blinking: he is simply there)
    this.letGoOfRope(0.2);
    this.airDrive = newAirDrive();
    this.glide.on = false;
    this.glideOpen = 0;
    this.atk = null;
    this.atkQueue = null;
    this.chainTimer = 0;
    this.kickChain = 0;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.offTopEnd(); // (0.10.18's kept lean off a climb's top: a put-back ends it, as a respawn does)
    this.launched = false;
    this.airRide = 0;
    this.standingOnId = -1;
    this.leftFloorId = this.slipId = -1;
    this.setDownThumb('way');
    this.inputGrace = ROOM_GRACE;
    this.graceMoves = this.input.moves;
    this.dropPresses();
    if (!o.cut) return;
    this.irisOpen = IRIS_OPEN_SECS;
    const fr = framing(this.viewCssW, this.viewCssH, this.camera.viewportWidth);
    this.camera.x = this.camera.targetX = Math.max(0, x - this.camera.viewportWidth * FRAME.across);
    this.camera.y = this.camera.targetY = Math.max(0, y - this.camera.viewportHeight * travelFeet(fr.feetAt, towerLead(this.currentStage, this.mode)));
    this.camCut = true;
    this.camAnchorY = NaN;
  }
  // ── /ENG-W5H ──

  /** THE FERNS at the stage's start (fernPiece.ts): a run a fern, each right fern's thing found by its id, every cover shown */
  private startFerns() {
    const ferns = this.currentStage.searchFerns ?? [];
    this.fernRuns = ferns.map(newFernRun);
    this.fernThings = ferns.map((f) => (f.relic === undefined ? undefined : this.collectibles.find((c) => c.id === f.relic)));
    for (const c of this.fernThings) if (c) c.searchFern = true;
    this.fernOrder = [];
    this.covers = (this.currentStage.hollows ?? []).map(() => 1);
    if (ferns.length || this.currentStage.hollows?.length || this.currentStage.glowMushrooms?.length) warmFernArt();
    this.fernHelp.x = this.fernHelp.y = NaN;
    this.fernSaid.clear();
  }

  /** THE FERNS, one frame (fernPiece.ts): each hollow's cover; each fern's glint, dew, puff, door and Dot's help */
  private stepFerns(dt: number) {
    const p = this.player, st = this.currentStage;
    const hollows = st.hollows;
    if (hollows) for (let i = 0; i < hollows.length; i++) this.covers[i] = stepCover(this.covers[i], inHollow(hollows[i], p.x, p.y), dt);
    const ferns = st.searchFerns;
    if (!ferns) return;
    const v = this.fernView;
    v.x = p.x;
    v.feet = p.y;
    v.grounded = p.grounded;
    v.ducking = !!p.ducking;
    const setting = this.easy ? 'easy' : 'normal';
    for (let i = 0; i < ferns.length; i++) {
      const f = ferns[i];
      const found = !!this.fernThings[i]?.collected;
      if (found && this.fernHelp.x === f.x) this.fernHelp.x = this.fernHelp.y = NaN;
      const beat = stepFern(f, this.fernRuns[i], this.fernLight(f.x, f.y - FERN.mid), found, v, this.gameTime, dt, setting);
      if (!beat || beat === 'dew') continue;
      if (beat === 'help') {
        // Dot's help: "Hmm, that fern...", perched ON the right fern (dotGuidePerch.ts 'fern')
        this.fernHelp.x = f.x;
        this.fernHelp.y = f.y - FERN.mid;
        this.guide(FERN_HMM, 3);
        continue;
      }
      // a crouch at a wrong fern: a leaf puff; at a rude one, a sneeze (a puff of dust): never a cost. Its line once a stage
      // (the painted puff is the fern's own, fernArt.ts: here only its sound)
      if (beat === 'puff') sound.playLeafPickup();
      else sound.playWhoosh();
      if (f.say && !this.fernSaid.has(i)) {
        this.fernSaid.add(i);
        this.sayLaid(f.say, 3);
      }
    }
  }

  /** the search ferns, before the pickups (fernArt.ts): right and wrong alike, the glint and the dew the only tells */
  private drawFerns(ctx: CanvasRenderingContext2D) {
    const ferns = this.currentStage.searchFerns!;
    const p = this.player;
    for (let i = 0; i < ferns.length; i++) {
      const f = ferns[i];
      if (!this.onScreen(f.x, f.y - 40, 260)) continue;
      const c = this.fernThings[i];
      const at = Math.abs(p.x - f.x) < FERN.reach && Math.abs(p.y - f.y) < FERN.band && p.grounded;
      drawSearchFern(ctx, f, this.fernRuns[i], c && !c.collected ? c.search ?? 0 : 0, at && !p.ducking && !c?.collected, this.gameTime);
    }
  }

  /** how awake a sleeping light is: 0 asleep, rising to 1 over GLOW_REACH.fade once it wakes */
  private glowLit(id: number): number {
    const at = this.glowWake.get(id);
    if (at === undefined) return 0;
    return Math.max(0, Math.min(1, (this.gameTime - at) / GLOW_REACH.fade));
  }

  private drawBushes(ctx: CanvasRenderingContext2D) {
    const p = this.player;
    const bushes = this.proto?.bushes ?? [];
    const w8Hides = (this.proto?.gen2 as { w8?: { hides?: Array<{ x: number; y: number; look: string }> } } | undefined)?.w8?.hides;
    for (let i = 0; i < bushes.length; i++) {
      const b = bushes[i];
      if (!this.onScreen(b.x + b.w / 2, b.y, 400)) continue;
      const inside = p.x > b.x && p.x < b.x + b.w && (b.hanging ? !!p.hanging && p.y > b.y : Math.abs(p.y - b.y) < 12);
      // (3-5's moss curtain: painted, in front of him, swaying when he moves inside it; hushArt.ts)
      if (b.kind === 'curtain') {
        drawCurtain(ctx, b, inside, this.bushRustle.get(i) ?? 0, this.gameTime);
        continue;
      }
      // (World 2's reed clumps, 2-3: riverArt.ts; before the sheet loads, a low green mound)
      if (b.kind === 'reeds') {
        if (!drawReedClump(ctx, b, inside, this.bushRustle.get(i) ?? 0, this.gameTime)) {
          ctx.save();
          ctx.fillStyle = '#4d7a35';
          ctx.beginPath();
          ctx.ellipse(b.x + b.w / 2, b.y - 30, b.w / 2, 36, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        continue;
      }
      // (World 4 has its own painted cover: w4Art.ts)
      if (this.w4 && !b.hanging && b.kind !== 'moss' && b.kind !== 'mossPatch' && b.kind !== 'mossHang' && drawW4Bush(ctx, { ...b, kind: b.kind }, inside, this.bushRustle.get(i) ?? 0, this.gameTime)) continue;
      // (World 8's roost hides: the tree hollow and the leaf curtain, batArt.ts)
      const w8look = w8Hides?.find((h) => h.x === b.x && h.y === b.y)?.look;
      if (w8look && drawW8Hide(ctx, b, w8look, inside)) continue;
      const moss = inside && this.cast ? this.cast.calmNow(this.easy) : 0;
      // (World 1's moss cover, 1-7: the carpet, the mound, hanging moss; w17Art.ts)
      if (b.kind === 'moss' || b.kind === 'mossPatch' || b.kind === 'mossHang') {
        if (drawMossCover(ctx, { ...b, kind: b.kind }, inside, this.bushRustle.get(i) ?? 0, this.gameTime, moss)) continue;
      } else if (b.kind === 'grotto' ? drawW3Fern(ctx, b, inside, this.bushRustle.get(i) ?? 0, this.gameTime) : drawBushArt(ctx, { ...b, kind: b.kind }, inside, this.bushRustle.get(i) ?? 0, this.gameTime, moss)) continue;
      // before the sheet loads: a plain green mound
      const h = b.kind === 'grotto' ? w3FernHeight(b.w) : b.kind === 'moss' || b.kind === 'mossPatch' || b.kind === 'mossHang' ? mossHeight({ ...b, kind: b.kind }) : bushHeight({ ...b, kind: b.kind });
      ctx.save();
      ctx.globalAlpha = inside ? 0.8 : 1;
      ctx.fillStyle = '#2f6b2a';
      ctx.beginPath();
      if (b.hanging) ctx.ellipse(b.x + b.w / 2, b.y + h / 2, b.w / 2, h / 2, 0, 0, Math.PI * 2);
      else ctx.ellipse(b.x + b.w / 2, b.y - h / 2 + 6, b.w / 2, h / 2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  /** a sleeping animal's Z's, drifting up from its head (a stand-in until the sleeping snake art arrives) */
  private drawSleepZ(ctx: CanvasRenderingContext2D, e: Enemy) {
    ctx.save();
    ctx.font = `700 15px ${FONT_UI}`;
    ctx.textAlign = 'center';
    for (let i = 0; i < 3; i++) {
      const u = (this.gameTime * 0.45 + i / 3 + e.id * 0.13) % 1;
      ctx.globalAlpha = Math.sin(u * Math.PI) * 0.9;
      ctx.fillStyle = '#eef6ff';
      ctx.strokeStyle = 'rgba(20, 38, 26, 0.7)';
      ctx.lineWidth = 3;
      const zx = e.x + e.facing * 10 + u * 22, zy = e.y - 18 - u * 40;
      ctx.font = `700 ${11 + u * 9}px ${FONT_UI}`;
      ctx.strokeText('z', zx, zy);
      ctx.fillText('z', zx, zy);
    }
    ctx.restore();
  }

  /** a piece's own line from its row, by a speaker who stands in the stage (stagePiece.types.ts says; ENG-W6BASKET) */
  saysAs(text: string, who: SayWho, help?: true, waitMs?: number) { if (help) this.guide(text, TIP_SAY_S, { who, laid: true, ...(waitMs ? { waitMs } : {}), lost: { key: `engine:${text}` } }); else this.sayLaid(text, TIP_SAY_S, who, waitMs ? { waitMs } : undefined); }
  /**
   * A line in the stage's own words that its data lays at a place (a says row, StageHint.story; a piece's own line from its row, a
   * wrong or rude fern's `say`): said as the level's story line by its speaker, so her queue shows it on every help setting with the
   * story on (dotLines.ts engineGuideLine `who`/`laid`). Sent bare, its switchboard row made it story chatter from the engine, which
   * Tips (Normal's default) drops: 3-6's two crouch lines were called and never shown (ENG-36K, dotGuideHelp.ts helpAllows)
   */
  private sayLaid(text: string, seconds: number, who: SayWho = 'Dot', o?: { about?: readonly string[]; closes?: string; moment?: LineMoment; waitMs?: number }) {
    this.guide(text, seconds, { who, laid: true, ...(o?.waitMs ? { waitMs: o.waitMs } : {}), ...(o?.about?.length ? { about: o.about } : {}), ...(o?.closes ? { closes: o.closes } : {}), ...(o?.moment ? { moment: o.moment } : {}) });
  }

  /** the locked exit's line (a must on every help setting), remembered so it comes down once the exit unlocks (`bud`: a great bud's
   *  words, down as soon as the bud opens) */
  private sayLock(text: string, bud: boolean) {
    this.lockSaid.set(text, bud);
    this.guide(text, 3, LOCK_LINE);
  }

  /** World 5's own things to point at, or the pieces' (ENG-W6LIGHTS: Flicker, an otter) */
  private speakers(): readonly GuideW5[] {
    // (World 5's kit runs on any level with creaking wood, 6-8's too: its things AND the pieces', or Flicker is mute there. DIRECT-68)
    // (one list as it is; of several, one list filled again, never a new one a frame)
    let one: readonly GuideW5[] | null = this.w5?.guideThings.length ? this.w5.guideThings : null, all = false;
    for (const q of this.pieces) if (q.guideThings) { if (one) all = true; one ??= q.guideThings; }
    if (!all) return one ?? NO_W5_THINGS;
    this.voices.length = 0;
    if (this.w5) this.voices.push(...this.w5.guideThings);
    for (const q of this.pieces) if (q.guideThings) this.voices.push(...q.guideThings);
    return this.voices;
  }
  private readonly voices: GuideW5[] = [];

  /** a guiding line: kept as the stage hint (one at a time), and handed to the app for Dot to say */
  private get ownWords(): boolean { return this.pieces.some((q) => q.ownWords); }
  private guide(text: string, seconds: number, o?: GuideOpts) {
    // (Dot is away on this level: only its own lines, by their speakers, and the locked exit's; ENG-W6LIGHTS)
    // (nothing is said over the whole climb: ENG-W6STROKE)
    if (this.stroke && this.stroke.back >= 0) return;
    if (this.ownWords && !ownSaid(o, text)) return; // (ENG-W6MUD: ownWords.ts)
    if (dotOffBy(this.currentStage, this.player.x) && !o?.lock && !(o?.who && o.who !== 'Dot')) return;
    // (the recorder's `dot` moment is logged when she has shown it, takeShown)
    // (the tips just marked sent are kept on the phone once this line has been shown: tipMemory.ts)
    bindSent(text);
    this.stageHint = { text, life: seconds };
    this.bossGuideUp = false;
    this.guideN++;
    // (on a level made of rooms it belongs to one, and goes with it; the locked exit's never does)
    const room = o?.lock || o?.stays ? undefined : this.w5?.rooms?.lineRoom(o?.place) ?? undefined;
    this.callbacks.onGuide?.(text, seconds, undefined, room === undefined ? o : { ...o, room });
  }

  /**
   * A pacer race's END (pacer.ts Pacer.ends, from the stage's brief): the step he reaches the dock, won (before the pacer) or lost (it
   * docked first), its line is said ONCE, by the speaker the line names. Never mid-race: the pacer keeps a verdict only when HE reaches
   * the dock (pieces/pacerPiece.ts; the boat docking first says nothing until he arrives). Never twice: the verdict outlives a respawn
   * (a fall after the dock rewinds nothing), this race is marked said, and each line is a stage tip's once on this device (a retry's
   * replay of the same finish says nothing). No stage id: any stage whose brief names race-end lines
   */
  private sayRaceEnd() {
    const race = this.pieces.find((q) => q.kind === 'pacer') as (StagePiece & { verdict?: { won: boolean } | null }) | undefined;
    if (!race?.verdict || this.raceEndOf === race) return;
    this.raceEndOf = race;
    const line = raceEndLine(this.currentStage.pacer!.ends!, race.verdict);
    // (each line once a stage on this device, as a stage tip: a retry or a replay that finishes the same way says nothing; one that
    //  finishes the other way says its own line once. Kept only once shown, tipMemory.ts: a line the setting dropped is said next time)
    const id = `race:${line.text}`;
    if (tipHeard(this.currentStage.config.id, id)) return;
    markTipHeard(this.currentStage.config.id, id);
    this.guide(line.text, TIP_SAY_S, { who: line.who });
  }

  /** take Dot's line down now (an empty line clears it: Wayside.tsx) */
  private clearGuide() {
    this.stageHint = null;
    this.bossGuideUp = false;
    this.callbacks.onGuide?.('', 0);
  }

  private addFloatingText(text: string, x: number, y: number, color: string, life = 0.8) {
    if (this.w5?.quiet) return; // (ENG-W5H: nothing pops up on the walk on)
    this.floatingTexts.push({
      id: Math.random(),
      text,
      x,
      y,
      color,
      life,
      maxLife: life,
      scale: 1,
    });
  }

  /** which way off a trunk's top has more ledge to land on, so a vault with only up held lands on it; a tie keeps `facing` (vineTop.ts:
   *  the same finder the generator's verdict reads; it sees a cleared vine's bough CLIMB_CLEAR px off, which this one did not until 11-13) */
  private vaultSide(v: Vine, facing: 1 | -1): 1 | -1 {
    return vaultSideOf(v, this.platforms, facing);
  }

  /** the side held now: -1 left, 1 right, 0 none */
  private heldSide(): -1 | 0 | 1 {
    return this.input.state.left ? -1 : this.input.state.right ? 1 : 0;
  }

  /** which way the vault off the top of `v` goes (ENG-VAULT): the side he holds, or with none the side with more ledge (vaultSide); but
   *  never off a bare side (vineTop.ts bareTop) he has only held since before the top: to the ledge then, and neither that side nor a
   *  thumb's lean that way steers him off it (offTop). A side held toward the ledge runs him on along it as ever. `lean`: the lean of a
   *  flick pressed this very frame */
  private vaultDir(v: Vine, facing: 1 | -1, lean: -1 | 0 | 1): 1 | -1 {
    const held = this.heldSide(), bare = v.field ? 0 : bareTop(v, this.platforms, this.vines);
    this.offTopEnd();
    if (bare === 0) return held || this.vaultSide(v, facing);
    const anew = held === bare && (this.climbHeld.side !== held || this.climbHeld.n !== (this.input.sidePresses ?? 0));
    if (anew || lean === bare) return bare;
    this.offTop = { bare, held: held === bare, n: this.input.sidePresses ?? 0, x: this.player.x, y: this.player.y };
    this.input.onBareTop?.(bare);
    return bare === 1 ? -1 : 1;
  }

  /** each frame after a vault to a climb's one ledge: is what he kept from the climb still no push (offTop)? */
  private offTopStep() {
    const o = this.offTop!, p = this.player;
    if (o.held && (this.heldSide() !== o.bare || (this.input.sidePresses ?? 0) !== o.n)) o.held = false;
    // (moved 100 px or more in a frame: a respawn, a set-back, a door)
    if (this.input.state.jumpPressed || p.climbing || p.isVineSwinging || p.hanging || p.netId !== undefined || p.swim || Math.hypot(p.x - o.x, p.y - o.y) >= 100) return this.offTopEnd();
    o.x = p.x;
    o.y = p.y;
  }
  private offTopEnd() {
    if (!this.offTop) return;
    this.offTop = null;
    this.input.onBareTop?.(0);
  }

  /** one particle, from the pool; past the cap the oldest is reused, so a frame never holds more than MAX_PARTICLES */
  private emit(p: Particle) {
    let q: Particle;
    if (this.particles.length >= MAX_PARTICLES) {
      q = this.particles[this.particleWrap++ % MAX_PARTICLES];
    } else {
      q = this.particlePool.pop() ?? ({} as Particle);
      this.particles.push(q);
    }
    q.x = p.x;
    q.y = p.y;
    q.vx = p.vx;
    q.vy = p.vy;
    q.color = p.color;
    q.size = p.size;
    q.life = p.life;
    q.maxLife = p.maxLife;
    q.type = p.type;
    q.seed = p.seed ?? Math.random();
  }

  /** a far-off glint (protoStage.ts glints): a gold four-pointed star, its size breathing over 1.6 s, on a faint glow */
  private drawGlint(ctx: CanvasRenderingContext2D, x: number, y: number) {
    const tw = 0.6 + 0.4 * Math.sin(this.gameTime * 3.9) ** 2;
    ctx.save();
    ctx.globalAlpha = 0.22 * tw;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(x, y, 26 * tw, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = '#fff4c8';
    const k = 18 * tw;
    ctx.beginPath();
    ctx.moveTo(x, y - k);
    ctx.quadraticCurveTo(x, y, x + k, y);
    ctx.quadraticCurveTo(x, y, x, y + k);
    ctx.quadraticCurveTo(x, y, x - k, y);
    ctx.quadraticCurveTo(x, y, x, y - k);
    ctx.fill();
    ctx.restore();
  }

  /** the painted hit spark (a brief glow and the star bursting into rays), `w` wide, and a few sparkles flying off it */
  private spawnHitSpark(x: number, y: number, w: number, color: string, sparkles: number) {
    this.emit({ x, y, vx: 0, vy: 0, color, size: w, life: 0.3, maxLife: 0.3, type: 'flash' });
    for (let i = 0; i < sparkles; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = 90 + Math.random() * 120;
      this.emit({ x, y, vx: Math.cos(angle) * spd, vy: Math.sin(angle) * spd - 30, color, size: 2.6, life: 0.32, maxLife: 0.32, type: 'star' });
    }
  }

  /** a cluster pushed up to its vine's top tears free (vineField.ts): it drops down its column from here */
  private clusterTorn(c: VineCluster) {
    this.clustersFreed++;
    const v = this.vines.find((q) => q.id === c.vine);
    sound.playVineGrab();
    if (v) this.spawnSparkBurst(v.x, c.y - c.h / 2, '#c4b5fd');
    this.field?.torn(c, this.fieldHost);
    this.feel?.freed();
  }

  /**
   * A falling pod found him (fieldPlay.ts, podfall.ts): he lets go of his vine and falls to the catch bough under him, no climb taken on
   * the way down; on 'heart' (Normal's pods) it costs a heart too. The pod's own data says which (1-4.md "The cost").
   */
  private podKnock(cost: PodCost, fromX: number) {
    const p = this.player;
    if (p.climbing) {
      p.climbing = false;
      this.lastReleasedVineId = this.hands?.a.id ?? this.nearTreeVine?.id ?? this.lastReleasedVineId;
      this.hands = null;
      p.climbPair = 0;
    }
    p.grounded = false;
    this.knocked = 1.2;
    this.feel?.knocked();
    if (cost === 'heart') {
      this.damagePlayer(1, fromX);
      return;
    }
    // (a knock that costs nothing: the flinch and the fall, a moment of safety so one pod is one knock)
    p.invincibleTimer = Math.max(p.invincibleTimer, 1.0);
    p.vx = (p.x >= fromX ? 1 : -1) * 70;
    p.vy = Math.max(p.vy, 40);
    p.squashX = 1.25;
    p.squashY = 0.75;
    this.camera.trauma = Math.min(1, this.camera.trauma + 0.3);
    sound.playPlayerHurt();
    buzz('hurt');
  }

  /** a vine field's sounds (stand-ins until 1-4's own: the creak is the rockfall's trickle, the burst and the thump a log's knock, a fig
   *  locking in the puzzle kit's snap, the gate springing open its gate sound) */
  private fieldSfx(kind: 'creak' | 'burst' | 'thump' | 'lift' | 'open') {
    if (kind === 'creak') sound.playRockWarn();
    else if (kind === 'burst' || kind === 'thump') sound.playLog();
    // (a fig locked in: the puzzle kit's snap, unlike the climb's grab; the last springs the gate, its bramble drawing back: R-165.212)
    else if (kind === 'lift') sound.playPuzzle('snap');
    else sound.playGate();
  }

  private spawnSparkBurst(x: number, y: number, color: string) {
    this.spawnHitSpark(x, y, 46, color, 3);
  }

  private spawnClawHitSparks(x: number, y: number, isMega: boolean) {
    this.spawnHitSpark(x + this.player.facing * 6, y, isMega ? 74 : 50, isMega ? '#fef08a' : '#bbf7d0', isMega ? 5 : 3);
    const count = isMega ? 4 : 0;
    for (let i = 0; i < count; i++) {
      const angle = (Math.random() - 0.5) * Math.PI;
      const spd = 120 + Math.random() * 180;
      this.emit({
        x,
        y,
        vx: (this.player.facing * spd * 0.8) + (Math.random() - 0.5) * 80,
        vy: (Math.random() - 0.5) * 120,
        color: isMega ? '#fef08a' : '#86efac',
        size: 3.2,
        life: 0.35,
        maxLife: 0.35,
        type: 'star',
      });
    }
  }

  /** a burst of bits, painted (debrisLook: sparkles, leaves, stone grit, or earth-brown grit under a puff of dust) */
  private spawnDebrisBurst(x: number, y: number, color: string) {
    const look = debrisLook(color);
    if (look === 'earth') this.emit({ x, y: y + 6, vx: 0, vy: -10, color: '', size: 46, life: 0.5, maxLife: 0.5, type: 'puff' });
    const n = look === 'star' ? 8 : look === 'leaf' ? 8 : 10;
    for (let i = 0; i < n; i++) {
      this.emit({
        x: x + (Math.random() - 0.5) * 20,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 180,
        vy: -80 - Math.random() * 160,
        color: look === 'star' ? color : look === 'earth' ? color : look === 'leaf' ? 'green' : '',
        size: look === 'star' ? 2.6 + Math.random() * 1.4 : 3 + Math.random() * 3,
        life: 0.5 + Math.random() * 0.3,
        maxLife: 0.8,
        type: look === 'star' ? 'star' : look === 'leaf' ? 'leaf' : 'grit',
      });
    }
  }

  /**
   * A soft painted dust puff where he takes off or lands (the dust strip in boss-fx.webp), bigger and slower to clear the harder he came
   * down (`speed`: how fast he was falling, px/s); a hard landing throws two more puffs out to the sides.
   * (Sized against him, 2026-10-31: the hardest landing's puff was 84 wide, as wide as he is tall, and with its side puffs it hid him
   * through his new land-and-recover frames. Now 54 at most, the side puffs 30.)
   */
  private spawnJumpDust(x: number, y: number, speed = 0) {
    if (this.pieces.some((q) => q.dustless?.(x, y))) return;
    const k = Math.max(0, Math.min(1, speed / PHYS.maxFall));
    const life = 0.36 + 0.2 * k;
    this.emit({ x, y: y + 2, vx: 0, vy: -8, color: '', size: 32 + 22 * k, life, maxLife: life, type: 'puff' });
    if (k > 0.4) {
      for (const d of [-1, 1]) this.emit({ x: x + d * 10, y: y + 2, vx: d * (70 + 90 * k), vy: -6, color: '', size: 18 + 12 * k, life: life * 0.9, maxLife: life * 0.9, type: 'puff' });
    }
  }

  private spawnDoubleJumpBurst(x: number, y: number) {
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2;
      const spd = 70 + Math.random() * 90;
      this.emit({
        x: x + Math.cos(angle) * 12,
        y: y + Math.sin(angle) * 8,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd + 40,
        color: 'green',
        size: 3.5,
        life: 0.55,
        maxLife: 0.55,
        type: 'leaf',
      });
    }
  }

  private spawnKickHitBurst(x: number, y: number) {
    this.spawnHitSpark(x + this.player.facing * 8, y, 62, '#fde047', 4);
    for (let i = 0; i < 4; i++) {
      const angle = (Math.random() - 0.5) * Math.PI;
      const spd = 140 + Math.random() * 190;
      this.emit({
        x,
        y,
        vx: (this.player.facing * spd * 0.9) + (Math.random() - 0.5) * 60,
        vy: (Math.random() - 0.5) * 140,
        color: i % 2 === 0 ? '#fdba74' : '#fde047',
        size: 3.4,
        life: 0.38,
        maxLife: 0.38,
        type: 'star',
      });
    }
  }

  private spawnEagleFeatherBurst(x: number, y: number) {
    for (let i = 0; i < 14; i++) {
      const angle = (Math.random() - 0.5) * Math.PI * 2;
      const spd = 50 + Math.random() * 120;
      this.emit({
        x: x + (Math.random() - 0.5) * 24,
        y: y + (Math.random() - 0.5) * 18,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 35,
        color: '',
        size: 3.6 + Math.random() * 1.4,
        life: 0.9,
        maxLife: 0.9,
        type: 'feather',
      });
    }
  }
}
