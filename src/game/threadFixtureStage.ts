/**
 * The TOY ROW for the glowworm thread and the amber eye pair (W3-KIT K3, K4; ENG-33A), before 3-3 is built: a short hand-made World 3
 * stage (direct/lay.ts, as 3-3 will be) with each piece once, on the real engine, for the tests, the bots, the draw check and the stills.
 * `?fixture=thread` or `window.__play('3-96')` in a DEV build only; in no world's list, never in a shipped build's menu.
 *
 *   A 'the swing'  three threads that only hang (dark, lit, gold and knotted), swinging on the toy's step clock: four steps, then a stop;
 *                  a half-shut eye pair far back that blinks;
 *   B 'the climb'  a ledge 260 px up (over any jump): the only way is a lit, knotted thread, climbed as a vine, swinging on the same beat;
 *   C 'the fuse'   a second wall with a DARK thread that cannot be taken until its fuse has lit it: the fuse is set off as he passes its
 *                  point and runs out along two hanging threads to the climb at a set speed, so he arrives before the light and waits;
 *                  an eye pair far back at the top that opens as he comes and slides away when he is near.
 */
import { MOTH_PAINT_TOY, mothPaintLayout } from './direct/mothHarness.ts'; // (ART-W6)
import { MONARCH_THREE, MONARCH_TOY, MONARCH_TWO, monarchLayout, monarchPainted, monarchThreeLayout, monarchTwoLayout } from './direct/monarchHarness.ts'; // (DIRECT-65)
import { TEA_TOY, teaLayout } from './direct/teaHarness.ts'; // (ENG-W89)
import { REAVER_TOY, reaverLayout } from './direct/lunchHarness.ts'; // (ENG-W6BASKET)
import { LEASH_TOY, leashToyLayout } from './direct/leashHarness.ts'; // (ENG-W6LIGHTS)
import { DRAKE_TOY, drakeLayout } from './direct/drakeHarness.ts'; // (ENG-W5F)
import { GUARDIAN_TOY, GUARDIAN_WAY, guardianLayout, guardianWayLayout } from './direct/guardianHarness.ts'; // (ENG-W6HERD)
import { EAGLE_TOY, eagleLayout } from './direct/eagleHarness.ts'; // (ENG-W5G)
import { CAT_TOY, catLayout } from './direct/catHarness.ts'; // (ENG-W6HERD)
import { HEDGE_TOY, thornbarkLayout } from './direct/thornHedgeHarness.ts'; // (W8-PITCH-2)
import { DREAM_TOY, dreamLayout } from './direct/dreamHarness.ts';
import { WANT_BAT_TOY, WANT_CUB_TOY, batToyLayout, cubToyLayout } from './direct/wantHarness.ts';
import { FRIENDS_TOY, friendsToyLayout } from './direct/friendsHarness.ts';
import type { LevelConfig, Platform } from './types.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import type { ClockDef } from './stageKit.types.ts';
import { layDirect, withPatience, withRooms, withW4Extras, type DirectLayout, type Setting, type ToyPatience, withToyW4, type ToyW4 } from './direct/lay.ts';
import { generateAllLevels } from './worldsData.ts';
import { ROOT_SPEED } from './rope.ts';
import { tempoBeat, type TempoSpec } from './tempo.ts';
import { STAND_SHORT } from './phraseCheck.ts';
import { THORN_TOY, thornToyLayout, thornToyLures } from './direct/railHarness.ts';
import type { LurePost } from './predators/lure.ts';
import type { ProtoExtras } from './protoStage.ts';
import { HUSH_FIXTURE_ID, hushToyLayout } from './hushFixtureStage.ts';
import { FERN_TOY, fernToyLayout, WALL_TOY, wallToyLayout } from './direct/fernHarness.ts';
import { LEVEL_95, LEVEL_95_PAINT, level95Layout, level95PaintLayout, WORDS_95 } from './direct/level95.ts'; // (ENG-W5H)
import { LAVA_PAINT_TOY, LAVA_TOY, lavaPaintLayout, lavaToyLayout } from './direct/lavaHarness.ts'; // (ENG-W5H)
import { DOOR_TOY, doorToyLayout } from './direct/doorHarness.ts';
import { HUNTED_TOY, huntedToyLayout } from './direct/huntedHarness.ts';
import { CHOOSE_TOY, chooseRow, HANDS_TOUCH_TOY, HANDS_TOY, HANDS_WORDS, handsToyLayout } from './direct/handsHarness.ts'; // (ENG-W6LEAF)
import { LAMP_TOY, lampToyLayout } from './direct/lampHarness.ts';
import { LOOP_TOY, loopToyLayout } from './direct/loopHarness.ts';
import { LIANA_TOY, lianaToyLayout } from './direct/lianaHarness.ts';
import { BEAD_TOY, beadToyLayout } from './direct/beadHarness.ts';
import { PANGOLIN_TOY, pangolinToyLayout } from './direct/pangolinHarness.ts';
import { SALAMANDER_TOY, salamanderToyLayout } from './direct/salamanderHarness.ts';
import { PANEL_TOY, panelToyLayout } from './direct/panelHarness.ts';
import { CLAW_TOY, clawToyLayout } from './direct/clawHarness.ts';
import { HORN_TOY, hornToyLayout } from './direct/hornHarness.ts';
import { LEAF_TOY, leafToyLayout } from './direct/leafHarness.ts';
import { STEP_TOY, stepToyLayout } from './direct/stepHarness.ts';
import { DIVE_CROSS_TOY, DIVE_GREAT_TOY, DIVE_LETGO_TOY, DIVE_LINE_TOY, DIVE_WAKE_TOY, crossToyLayout, greatToyLayout, letGoToyLayout, lineToyLayout, wakeToyLayout } from './direct/diveHarness.ts';
import { SPRAY_TOY, sprayToyLayout } from './direct/sprayHarness.ts';
import { MOSS_TOY, mossToyLayout } from './direct/mossHarness.ts';
import { ROADS_TOY, roadsToyLayout } from './direct/roadsHarness.ts';
import { ROCKS_TOY, rocksToyLayout } from './direct/rocksHarness.ts';
import { MOSS_SPRAY_TOY, mossSprayToyLayout } from './direct/mossSprayHarness.ts';
import { EDGE_TOY, edgeToyLayout } from './direct/edgeHarness.ts';
import { GUST_TOY, gustToyLayout } from './direct/gustHarness.ts';
import { SPIRE_TOY, spireToyLayout } from './direct/spireHarness.ts';
import { SPIRE_CATCH_TOY, spireCatchLayout } from './direct/spireCatchHarness.ts';
import { SPIRE_MOVES_TOY, spireMovesLayout } from './direct/spireMovesHarness.ts';
import { SPIRE_DOOR_TOY, spireDoorLayout } from './direct/spireDoorHarness.ts';
import { SPIRE_TOP_TOY, spireTopLayout } from './direct/spireTopHarness.ts';
import { NET_TOY, netToyLayout } from './direct/netHarness.ts';
import { NET_KNOT_TOY, netKnotToyLayout } from './direct/netKnotHarness.ts';
import { NET_CAUGHT_TOY, netCaughtToyLayout } from './direct/netCaughtHarness.ts';
import { NET_FAR_TOY, netFarToyLayout } from './direct/netFarHarness.ts';
import { VEILED_LOOKOUT_TOY, veiledLookoutToyLayout, veiledLookoutToyW4 } from './direct/veiledLookoutHarness.ts';
import type { W4Extras } from './w4Play.ts';
import { NET_SLIT_TOY, netSlitToyLayout } from './direct/netSlitHarness.ts';
import { NET_TIME_TOY, netTimeToyLayout } from './direct/netTimeHarness.ts';
import { FEATHER_TOY, featherToyLayout } from './direct/featherHarness.ts';
import { BUD_TOY, budToyLayout } from './direct/budHarness.ts';
import { SHADE_TOY, shadeToyLayout } from './direct/shadeHarness.ts';
import { STILL_TOY, stillToyLayout } from './direct/stillHarness.ts';
import { SOFT_TOY, softToyLayout } from './direct/softHarness.ts';
import { STUMP_TOY, stumpToyLayout } from './direct/stumpHarness.ts';
import { PADS_TOY, padsToyLayout, RING_TOY, ringToyLayout, SILK_TOY, silkToyLayout, SWING_TOY, swingToyLayout, WEB_TOY, webToyLayout } from './direct/webHarness.ts'; // (ENG-W5E)
import { TROLLEY_TOY, trolleyToyLayout } from './direct/trolleyHarness.ts';
import { FALL_TOY, fallToyLayout } from './direct/fallHarness.ts'; // ENG-W5T
import { FACE_TOY, faceToyLayout } from './direct/faceHarness.ts'; // ENG-W7FACE
import { HALL3_TOY, hall3ToyLayout, HALL6_TOY, hall6ToyLayout, HALL7_TOY, hall7ToyLayout, HALL8_TOY, hall8ToyLayout, HALL1_TOY, hall1ToyLayout, HALL2_TOY, hall2ToyLayout, HALL4_TOY, hall4ToyLayout, HALLS_TOY, hallsToyLayout, BROW_TOY, browToyLayout, LEVEL_79_TOY } from './direct/hallHarness.ts';
import { CLIMB_FORK, forkLayout, CLIMB_FOURTEEN, CLIMB_THREE, CLIMB_TOY, fourteenLayout, climbToyLayout } from './direct/climbStonesHarness.ts'; // (ENG-W6LEAF)
import { layout72, WALL_TOY_72, WORDS_72 } from './direct/level72.ts'; // (DIRECT-52)
import { BIRD_TOY, GREAT_BIRD_TOY, birdToyLayout, greatBirdLayout } from './direct/stoneBirdHarness.ts'; // (ENG-W6LEAF)
import { SLIDE_TOY, slideToyLayout } from './direct/slideHarness.ts'; // (ENG-W5D)
import { BOUNCE_TOY, bounceToyLayout, PEPPER_PAINT_TOY, pepperPaintLayout } from './direct/stickHarness.ts'; // (ENG-W6LEAF)
import { SNEEZE_TOY, sneezeToyLayout } from './direct/sneezeHarness.ts'; // (ENG-W6LEAF)
import { RISE_TOY, riseLayout } from './direct/riseHarness.ts'; // (ENG-W5G)
import { HEAT_TOY, heatToyLayout } from './direct/heatHarness.ts'; // (ENG-W9HEAT)
import { COAT_PAINT_TOY, COAT_TOY, coatPaintLayout, coatToyLayout } from './direct/coatHarness.ts'; // (ENG-W9HEAT)
import { WALL_WATER_TOY, wallWaterLayout } from './direct/wallWaterHarness.ts'; // (ENG-W6LEAF)
import { FIST_TOY, fistToyLayout } from './direct/fistHarness.ts'; // (ENG-W6LEAF)
import { CRACK_TOY, crackToyLayout, WAVE_CRACK_TOY, crackWaveLayout } from './direct/crackHarness.ts';
import { LEVEL_74, WORDS_74, level74Layout } from './direct/level74.ts'; // (DIRECT-58)
import { CATCH_TOY, catchToyLayout, LEAN_TOY, leanToyLayout } from './direct/leanHarness.ts'; // ENG-W6HERD
import { BRINK_TOY, brinkToyLayout } from './direct/brinkHarness.ts'; // ENG-W6HERD
import { sleepFrom, SLEEP_TOY, sleepFixture } from './direct/sleepwalkHarness.ts'; // ENG-W6HERD
import { build71, LEVEL71_TOY } from './direct/level71.ts';
import { OPEN_DOOR_TOY, openDoorLayout } from './direct/openDoorHarness.ts';
import { litWordToyLayout, WORDS_TOY } from './direct/litWordHarness.ts'; // ENG-W6HERD
import { LEVEL_76, WORDS_76, level76Layout } from './direct/level76.ts'; // (DIRECT-58)
import { PALM_TOY, palmToyLayout } from './direct/palmHarness.ts'; // (DIRECT-58)
import { TROOP_TOY, troopWholeLayout } from './direct/troopHarness.ts'; // (ENG-W5E)
import { TWO_BODIES_TOY, twoBodiesLayout } from './direct/twoBodiesHarness.ts';
import { HEAVY_TOY, heavyLayout } from './direct/level77.ts'; // DIRECT-62
import { DIG_TOY, digToyLayout } from './direct/digHarness.ts'; // ENG-W7DIG
import { BENT_PAINT_TOY, BENT_TOY, BENT_WORDS, bentPaintLayout, bentToyLayout } from './direct/bentTreeHarness.ts'; // ENG-STEPFOOT
import { HOARD_PAINT_TOY, HOARD_TOY, hoardPaintLayout, hoardLayout } from './direct/hoardHarness.ts'; // (ENG-W5D)
import { THREAD98_TOY, behindLayout } from './direct/behindHarness.ts'; // (ENG-W5D)
import { GOLEM_TOY, golemToyLayout } from './direct/golemHarness.ts';
import { WAYS_TOY, waysToyLayout } from './direct/waysHarness.ts'; // ENG-W6MUD
import { NINE_TOY, nineLayout } from './direct/nineHarness.ts'; // DIRECT-68
import { FOOT_TOY, footLayout } from './direct/footHarness.ts'; // ENG-W78
import { STAIR_TOY, stairLayout } from './direct/stairHarness.ts'; // ENG-W78
import { GOLEM_RING_TOY, golemRingLayout } from './direct/golemRingHarness.ts'; // (DIRECT-65)
import { SENTRY_TOY, sentryToyLayout } from './direct/sentryHarness.ts'; // ENG-W7SENTRY
import { HEAD_TOY, HEADS_HARD, HEADS_TOY, headsHardLayout, headsToyLayout, headToyLayout } from './direct/headHarness.ts'; // ENG-W7HEAD
import { SLAB_TOY, slabToyLayout } from './direct/slabHarness.ts'; // ENG-W7SENTRY
import { ALONG_TOY, alongToyLayout } from './direct/alongHarness.ts'; // ENG-W7SENTRY
import { HALL75_TOY, hall75Layout } from './direct/hall75Harness.ts'; // DIRECT-63
import { WOOD_ALL_TOY, WOOD_FULL_TOY, WOOD_LAST_TOY, WOOD_LONG_TOY, WOOD_SLEEP_TOY, woodAllLayout, woodFullLayout, woodLastLayout, woodLongLayout, WOOD_PAINT_TOY, woodPaintLayout, woodSleepLayout } from './direct/woodVoiceHarness.ts'; // ENG-W6BASKET
import { VOICE_TOY, voiceToyLayout } from './direct/voiceHarness.ts'; // ENG-W5T
import * as CH from './direct/chairsHarness.ts'; // ENG-W5C
import { RUDE_TOYS } from './direct/rudeHarness.ts'; // ENG-W5G
import { ARRIVE_TOY, arriveToyLayout } from './direct/arriveHarness.ts';
import { PROPS_TOY, propsToyLayout } from './direct/propsHarness.ts';
import { CANDLES_TOY, candlesToyLayout, DUSK_TOY, duskToyLayout, HALL_TOY, hallToyLayout, LAMPS_TOY, lampsToyLayout, MOON_TOY, moonToyLayout } from './direct/lightHarness.ts';
import { COOKIE_TOY, cookieToyLayout, FEAST_TOY, feastToyLayout, HILL_TOY, hillToyLayout, JELLY_TOY, jellyToyLayout, RUN_TOY, runToyLayout, SNIFF_TOY, sniffToyLayout } from './direct/feastHarness.ts'; // (ENG-W5D)
import { SHY_TOY, shyToyLayout } from './direct/shyHarness.ts';
import { POND_TOY, pondToyLayout, POOL_TOY, poolToyLayout, ROWS_TOY, rowsToyLayout } from './direct/rowsHarness.ts';
import { BASKET_TOY, basketToyLayout, BREATH_TOY, breathToyLayout, DARE_TOY, dareToyLayout, POSTS_TOY, postsToyLayout, STEAM_TOY, steamToyLayout } from './direct/dareHarness.ts'; // [ENG-W5F]
// ── ENG-W5H ──
import { MOON_TOY as BREATH_MOON_TOY, moonToyLayout as breathMoonToyLayout, WALKON_TOY, walkOnToyLayout, WAVE_TOY, waveToyLayout } from './direct/moonHarness.ts';
import { CROWD_TOY, crowdToyLayout, ROOMS_TOY, roomsToyLayout } from './direct/roomsHarness.ts';
// ── /ENG-W5H ──
import { NOTE_TOY, noteToyLayout } from './direct/noteHarness.ts';
import { BACK_TOY, backToyLayout } from './direct/backHarness.ts';
import { MIST_TOY, mistToyLayout } from './direct/mistHarness.ts';
import { BROKEN_TOY, brokenToyLayout, HUNG_TOY, hungToyLayout, HORN_LINE_TOY, hornLineToyLayout, LINES_TOY, linesToyLayout, STORM_TOY, stormToyLayout } from './direct/linesHarness.ts';
import { FALLS_TOY, fallsToyLayout, fallsToyW4 } from './direct/fallsHarness.ts';
import { KNOT_TOY, knotToyLayout, knotToyW4 } from './direct/knotToyHarness.ts';
import { GUARD_TOY, guardToyLayout } from './direct/guardHarness.ts';
import { LOOKOUT_TOY, lookoutToyLayout } from './direct/lookoutHarness.ts';
import { TWO_TOY, twoToyLayout } from './direct/twoHarness.ts';
import { NOTCH_TOY, notchToyLayout } from './direct/notchHarness.ts';
import { VIEW_TOY, viewToyLayout } from './direct/viewHarness.ts';
import { HORN_LOOK_TOY, hornLookToyLayout } from './direct/hornLookHarness.ts';
import { GATE_TOY, gateToyLayout } from './direct/gateHarness.ts';
import { LIFT_TOY, liftToyLayout, liftToyRooms } from './direct/liftHarness.ts';
import { FROND_TOY, frondToyLayout, frondToyPatience } from './direct/frondHarness.ts';
import type { RoomSpec } from './puzzleKit.ts';
import { SHAFT_TOY, shaftToyLayout } from './direct/shaftHarness.ts';
import { MUD_TOY, mudToyLayout, SWIM_TOY, SWIM_WORDS, swimToyLayout, TWO_WATERS_TOY, twoWatersToyLayout } from './direct/swimHarness.ts'; // (ENG-SWIM)
import { RINGS_TOY, ringsToyLayout, RINGS_WORDS } from './direct/ringsHarness.ts'; // (ENG-W6A)
import { V_TOY, vToyLayout, V_WORDS } from './direct/theVHarness.ts'; // (ENG-W6A)
import { CLAW_CLIMB_TOY, CLAW_CLIMB_WORDS, clawClimbLayout, CLAW_LIANA_TOYS, CLAW_LIANA_WORDS, clawLianaLayout, CLAW_ROOT_TOY, CLAW_ROOT_WORDS, clawRootToyLayout } from './direct/clawRootHarness.ts'; // (ENG-W6CLAW)
import { STROKE_TOY, STROKE_WORDS, strokeToyLayout } from './direct/strokeHarness.ts'; // (ENG-W6STROKE)
import { HERD_TOY, HERD_WORDS, herdToyLayout, NEIGHBOURS_TOY, neighboursToyLayout } from './direct/herdHarness.ts'; // (ENG-W6HERD)
import { LIGHT_TOY, lightToyLayout, LIGHT_WORDS } from './direct/waterLightHarness.ts'; // (ENG-W6A)
import { PLANK_TOY, PLANK_WORDS, plankToyLayout } from './direct/plankHarness.ts'; // (ENG-W6BASKET)
import { CRUX_TOY, cruxToyLayout, LUNCH_TOY, BASKET_WORDS, lunchToyLayout, QUEUE_TOY, queueToyLayout, TRICKS_TOY, tricksToyLayout, DASH_TOY, dashToyLayout } from './direct/basketHarness.ts'; // (ENG-W6BASKET)
import { SOFT_MUD_TOY, softMudToyLayout, SOFT_MUD_WORDS } from './direct/softMudHarness.ts'; // (ENG-W6MUD)
import { DOT_PLACE_TOY, dotPlaceToyLayout, DOT_PLACE_WORDS } from './direct/dotPlaceHarness.ts'; // (ENG-W6MUD)
import { LEAF_WORDS, PULL_TOY, pullToyLayout, ROOF_TOY, roofToyLayout } from './direct/roofLeafHarness.ts'; // (ENG-W6LEAF)
import { LEVEL_93, LEVEL_93_PAINT, level93Layout, level93PaintLayout, WORDS_93 } from './direct/level93.ts'; // (ENG-W9FIRE)
import { LEVEL_94, LEVEL_94_PAINT, level94Layout, level94PaintLayout, WORDS_94 } from './direct/level94.ts'; // (ENG-W9FIRE)
import { COAL_TOY, COAL_WORDS, coalToyLayout } from './direct/coalHarness.ts'; // (ENG-W9FIRE)
import { CEILING_TOY, CEILING_WORDS, ceilingToyLayout } from './direct/ceilingHarness.ts'; // (ENG-W6LIGHTS)
import { HOME_TOY, HOME_WORDS, homeFlowersToyLayout } from './direct/homeFlowersHarness.ts'; // (DIRECT-68)
import { FERRY_TOY, FERRY_WORDS, ferryLayout } from './direct/ferryHarness.ts'; // (DIRECT-64)
import { SUN_PAINT_TOY, SUN_TOY, SUN_WORDS, sunPaintLayout, sunToyLayout } from './direct/sunHarness.ts'; // (ENG-W5T)
import { SWOOP_BREATH_TOY, SWOOP_LAND_TOY, SWOOP_LEVEL_TOY, SWOOP_ON_TOY, SWOOP_PAINT_TOY, SWOOP_SIX_TOY, SWOOP_TOY, SWOOP_TURNS_TOY, SWOOP_WORDS, swoopToyLayout } from './direct/swoopHarness.ts'; // (ENG-SWIM)
import { NIGHT_TREE_TOY, NIGHT_TREE_WORDS, nightTreeToyLayout } from './direct/nightTreeHarness.ts'; // (ENG-W6LIGHTS)
import { CROWNS_TOY, layout73, WORDS_73 } from './direct/level73.ts'; // (DIRECT-61)
import { CHAIR_WALL_TOY, CHAIR_WALL_WORDS, chairWallToyLayout } from './direct/chairWallHarness.ts'; // (ENG-W6LIGHTS)
import { DEEP_TOY, DEEP_WORDS, deepToyLayout, DUG_TOY, DUG_WORDS, dugToyLayout, FALLEN_TOY, FALLEN_WORDS, fallenToyLayout } from './direct/dugHarness.ts'; // (ENG-W6LIGHTS)
import { GLOW_TOY, GLOW_WORDS, glowToyLayout, REST_TOY, restToyLayout } from './direct/firefliesHarness.ts'; // (ENG-W6LIGHTS)
import { qaBuild } from './playRecorder.ts'; // (ENG-SWIM)
import { MILL_TOY, MILL_WORDS, millToyLayout } from './direct/millHarness.ts'; // [ENG-W6TIDE]
import { LOW_TOY, lowToyLayout, MARKS_TOY, marksToyLayout, TIDE_WORDS } from './direct/tideHarness.ts'; // [ENG-W6TIDE]

export const THREAD_FIXTURE_ID = '3-96';

/** the floors' heights: the low floor, the ledge the lit thread climbs to, the top the fused thread climbs to */
export const TOY_Y = { low: 770, high: 510, top: 250 } as const;
/** where the toy's pieces stand (x): the tests and the stills read them here */
export const TOY_X = { hang: [520, 700, 880], eyesA: 1180, climb: 2074, fuse: 2800, burn: [2960, 3110], fused: 3274, eyesC: 3760, exit: 4000 } as const;
/** the toy's step clock: four footfalls 0.8 s apart, then a stop of 2.6 s (a thread swings as each 'on' begins) */
export const TOY_STEPS: ClockDef = {
  id: 'toy-steps',
  phases: [
    { name: 'warn', seconds: 0.1 }, { name: 'on', seconds: 0.1 }, { name: 'rest', seconds: 0.6 },
    { name: 'warn', seconds: 0.1 }, { name: 'on', seconds: 0.1 }, { name: 'rest', seconds: 0.6 },
    { name: 'warn', seconds: 0.1 }, { name: 'on', seconds: 0.1 }, { name: 'rest', seconds: 0.6 },
    { name: 'warn', seconds: 0.1 }, { name: 'on', seconds: 0.1 }, { name: 'rest', seconds: 3.2 },
  ],
  offset: 0,
  easyStretch: 1,
};
/** the toy fuse: its front runs at this speed (px/s), quicker on Easy */
export const TOY_FUSE = { speed: 150, easy: 1.25, near: 130 } as const;

const beat = { clock: TOY_STEPS.id } as const;

export function threadToyLayout(_setting: Setting): DirectLayout {
  const { low, high, top } = TOY_Y;
  return {
    width: 4300, height: 1000, spawn: { x: 140, floor: low }, exit: { x: TOY_X.exit, floor: top }, clocks: [TOY_STEPS],
    beats: [
      {
        name: 'A the swing', x0: 0, x1: 1500,
        floors: [{ x0: 0, x1: 1500, y: low }],
        dark: [{ x0: 0, x1: 1500, floor: low, glows: [{ x: 260, y: low - 110, awake: true }, { x: 1320, y: low - 110, awake: true }] }],
        threads: [
          { x: TOY_X.hang[0], top: low - 250, bottom: low - 96, look: 'dark', beat },
          { x: TOY_X.hang[1], top: low - 250, bottom: low - 70, look: 'lit', beat },
          { x: TOY_X.hang[2], top: low - 250, bottom: low - 84, look: 'gold', knots: 2, beat },
        ],
        eyes: [{ x: TOY_X.eyesA, y: low - 190, pose: 'half', every: 2.4 }],
      },
      {
        name: 'B the climb', x0: 1500, x1: 2700,
        floors: [{ x0: 1500, x1: 2100, y: low }, { x0: 2100, x1: 3300, y: high }],
        dark: [{ x0: 1500, x1: 2700, floor: low, glows: [{ x: 1760, y: low - 110, awake: true }, { x: 2420, y: high - 110, awake: true }] }],
        threads: [{ x: TOY_X.climb, top: high, bottom: low, look: 'lit', knots: 3, climb: true, beat }],
        flags: [{ x: 2360, floor: high }],
      },
      {
        name: 'C the fuse', x0: 2700, x1: 4300,
        floors: [{ x0: 3300, x1: 4300, y: top }],
        dark: [{ x0: 2700, x1: 4300, floor: high, glows: [{ x: 2760, y: high - 110, awake: true }, { x: 4080, y: top - 110, awake: true }] }],
        fuses: [{ id: 'toy', x: TOY_X.fuse, y: high - 150, speed: TOY_FUSE.speed, easy: TOY_FUSE.easy, on: { near: TOY_FUSE.near } }],
        threads: [
          { x: TOY_X.burn[0], top: high - 250, bottom: high - 110, look: 'dark', fuse: 'toy' },
          { x: TOY_X.burn[1], top: high - 250, bottom: high - 96, look: 'dark', fuse: 'toy', to: 'gold', knots: 1 },
          { x: TOY_X.fused, top, bottom: high, look: 'dark', knots: 3, climb: true, fuse: 'toy', needsLight: true },
        ],
        eyes: [{ x: TOY_X.eyesC, y: top - 62, appear: 440, leave: { near: 210, dx: 150, dy: -8 } }],
      },
    ],
  };
}

/**
 * THE FROG LINE'S TOY ROW (W3-KIT K7): `?fixture=frogs` or `window.__play('3-95')`, DEV only. One flat floor with sixteen prints 150 px
 * apart, a WALKER WITH NO BODY on them (beatScript.ts: the toy writes the beat itself: four steps, a stop, three steps, a stop, a stamp,
 * a stop, three steps, a long stop, and round again), and a line of four frogs behind it on slots 1, 2, 4 and 5 (the empty third is
 * his place in the line). As the walker's landing reaches the fourteenth print the line scatters to a side pool, one frog staying.
 */
export const FROG_FIXTURE_ID = '3-95';
export const FROG_TOY = {
  beat: 'toy-walker', every: 0.8, easy: 1.25, from: 5, slots: [1, 2, 4, 5], stay: 1,
  prints: Array.from({ length: 16 }, (_, i) => 400 + i * 150),
  moves: [{ stop: 1.5 }, { steps: 4 }, { stop: 2.5 }, { steps: 3 }, { stop: 1.2 }, { stamp: true }, { stop: 1.8 }, { steps: 3 }, { stop: 3 }],
  pool: { x: 1990, y: TOY_Y.low + 4 },
} as const;

export function frogToyLayout(_setting: Setting): DirectLayout {
  const low = TOY_Y.low, T = FROG_TOY;
  const prints = T.prints.map((x) => ({ x, y: low }));
  return {
    width: 3400, height: 1000, spawn: { x: 300, floor: low }, exit: { x: 3200, floor: low },
    beats: [{
      name: 'A the frog line', x0: 0, x1: 3400,
      floors: [{ x0: 0, x1: 3400, y: low }],
      walkers: [{ beat: T.beat, prints: [...T.prints], from: T.from, every: T.every, easy: T.easy, moves: [...T.moves], loop: true }],
      frogLines: [{ beat: T.beat, prints, slots: [...T.slots], from: T.from, scatter: { on: { past: T.prints[13] }, pool: { ...T.pool }, stay: T.stay } }],
    }],
  };
}

/**
 * THE HUM THREAD'S TOY ROW (3-4's piece, ENG-34B): `?fixture=hum` or `window.__play('3-93')`, DEV only. A stage with a tempo (a bar of
 * three, the liana's bar: 0.95 s a beat on Normal, 1.1 s on Easy) and hum threads judged by it:
 *
 *   A 'the bump'   three lone threads on a walk: one hangs to his body (touched), one ends over his head (crept past under its end),
 *                  one hangs too high to be met (never played);
 *   B 'the creep'  a listening ledge, then a root over soft water with six threads a beat of his creep apart (85 px/s x the beat), after
 *                  a COUNT-IN (the first thread four beats of his creep from the root's end, a bar and a beat after his ONE): set off on
 *                  ONE and a steady creep plays all six on their beats; a sloth who catches the root anywhere in its count-in stretch
 *                  still has room to stop, hear the beat and go on it (the bots' KEEP THE BEAT, firsttimer.ts HUM_SKILL);
 *   C 'the climb'  a listening ledge at a wall, and a knotted hum thread up it: a note at the grab and one at each of its three knots,
 *                  climbed a knot a beat.
 * Each phrase is a listening ledge's (phrase.ts, ENG-34A's API): `creep` runs four bars, `climb` two.
 */
export const HUM_FIXTURE_ID = '3-93';
/** the toy's tempo: a bar of three on the liana's bar (physics.ts TIMED.period: 2.85 s Normal, 3.3 s Easy) */
export const HUM_TEMPO: TempoSpec = { beats: 3, bar: 2.85, easyStretch: 3.3 / 2.85, lock: 0.9 };
export const HUM_TOY = {
  /** the lone threads (x): touched, crept past, too high */
  lone: [600, 900, 1150],
  /** the creep: its ledge, the water, the root's ends, the count-in (beats from the ONE he sets off on to the first thread), how many
   *  threads, and its phrase's length in bars */
  //  (the far bank: Easy's starts a standing reach past its last creep note, humToyWater; the lead's ruling (S), 10:13 PM 12-08)
  ledge: [1470, 1700], water: [1700, 2500], root: [1656, 2544], countIn: 4, notes: 6, bars: 4,
  /** the climb: its ledge, the thread, the wall, its knots and their gap (px) */
  climbLedge: [2700, 3090], climb: 3074, wall: 3100, knots: 3, knotGap: 62, climbBars: 2,
  /** a root's height over the floor on each setting (3-2's: a held jump catches it on Normal, a tap on Easy) */
  rootUp: { normal: 190, easy: 170 },
  exit: 3700,
} as const;
/** the toy's beat on a setting (s) and the creep's threads (x): the first its count-in of beats of his creep from the root's end */
export const humToyBeat = (setting: Setting): number => tempoBeat(HUM_TEMPO, setting === 'easy');
export const humToyNotes = (setting: Setting): number[] => Array.from({ length: HUM_TOY.notes }, (_, i) => HUM_TOY.root[0] + (HUM_TOY.countIn + i) * ROOT_SPEED * humToyBeat(setting));

/** the creep's water on a setting (x): from the ledge's lip to the far bank, which starts at HUM_TOY.water[1] or a standing reach past the last note, the later (Easy 2529.5: its last thread hangs at 2498;
 *  phraseCheck 0b, the lead's ruling (S), 10:13 PM 12-08); the root's far end stays over the far bank */
export const humToyWater = (setting: Setting): [number, number] => {
  const n = humToyNotes(setting);
  return [HUM_TOY.water[0], Math.max(HUM_TOY.water[1], n[n.length - 1] + STAND_SHORT)];
};

export function humToyLayout(setting: Setting): DirectLayout {
  const low = TOY_Y.low, T = HUM_TOY, high = low - 290, water = humToyWater(setting);
  const rootY = low - T.rootUp[setting];
  return {
    width: 4200, height: 1000, spawn: { x: 140, floor: low }, exit: { x: T.exit, floor: high }, waterY: low + 50, tempo: HUM_TEMPO,
    beats: [
      {
        name: 'A the bump', x0: 0, x1: 1400,
        floors: [{ x0: 0, x1: water[0], y: low }],
        dark: [{ x0: 0, x1: 1400, floor: low, glows: [{ x: 260, y: low - 110, awake: true }, { x: 1320, y: low - 110, awake: true }] }],
        threads: [
          { x: T.lone[0], top: low - 250, bottom: low - 60, look: 'dark', note: {} },
          { x: T.lone[1], top: low - 290, bottom: low - 130, look: 'dark', note: {} },
          { x: T.lone[2], top: low - 330, bottom: low - 200, look: 'dark', note: {} },
        ],
      },
      {
        name: 'B the creep', x0: 1400, x1: 2600,
        floors: [{ x0: water[1], x1: T.wall, y: low }],
        roots: [{ x0: T.root[0], x1: T.root[1], floor: low, up: T.rootUp[setting], required: true }],
        softWater: [{ x0: water[0], x1: water[1], back: { x: T.ledge[1] - 60, floor: low } }],
        dark: [{ x0: 1400, x1: 2600, floor: low, glows: [{ x: 1560, y: low - 110, awake: true }, { x: 2460, y: low - 110, awake: true }], shine: [{ x: 2010, y: low + 30, r: 160 }] }],
        ledges: [{ id: 'creep', x0: T.ledge[0], x1: T.ledge[1], floor: low, bars: T.bars }],
        threads: humToyNotes(setting).map((x, i) => ({ x, top: rootY - 30, bottom: rootY + 112, look: 'dark' as const, note: { phrase: 'creep', beat: T.countIn + i } })),
        flags: [{ x: T.ledge[0] + 60, floor: low }],
      },
      {
        name: 'C the climb', x0: 2600, x1: 4200,
        floors: [{ x0: T.wall, x1: 4200, y: high }],
        dark: [{ x0: 2600, x1: 4200, floor: low, glows: [{ x: 2860, y: low - 110, awake: true }, { x: 3500, y: high - 110, awake: true }] }],
        ledges: [{ id: 'climb', x0: T.climbLedge[0], x1: T.climbLedge[1], floor: low, bars: T.climbBars }],
        threads: [{ x: T.climb, top: high, bottom: low, look: 'dark', knots: T.knots, knotGap: T.knotGap, climb: true, note: { phrase: 'climb', beat: 0 } }],
        flags: [{ x: T.climbLedge[0] + 60, floor: low }],
      },
    ],
  };
}

/**
 * THE GROTTO BACKDROP'S TOY ROW (3-4's fall home, ENG-34P): `?fixture=grotto` or `window.__play('3-92')`, DEV only. A ledge high in a
 * tall world, the grotto backdrop (backdrop.ts, direct/lay.ts `backdrops`) standing behind the drop off its end, three lit threads hanging
 * down the shaft (a cascade to fall past), and a floor at the foot where the grotto's pool stands. Walk off the ledge and fall in front of it.
 */
export const GROTTO_FIXTURE_ID = '3-92';
export const GROTTO_TOY = { ledge: { x1: 1000, y: 700 }, floor: 3200, backdrop: 1300, threads: [1150, 1300, 1450], exit: 2400 } as const;
export function grottoToyLayout(_setting: Setting): DirectLayout {
  const T = GROTTO_TOY;
  return {
    width: 2600, height: 3400, spawn: { x: 200, floor: T.ledge.y }, exit: { x: T.exit, floor: T.floor },
    beats: [{
      name: 'A the fall home', x0: 0, x1: 2600,
      floors: [{ x0: 0, x1: T.ledge.x1, y: T.ledge.y, thin: 120, style: 'moss_stone' }, { x0: 0, x1: 2600, y: T.floor, style: 'moss_stone' }],
      backdrops: [{ kind: 'grotto', x: T.backdrop, floor: T.floor }],
      threads: T.threads.map((x, i) => ({ x, top: 900 + i * 520, bottom: 1500 + i * 520, look: 'lit' as const })),
    }],
  };
}

function devBuild(): boolean {
  try {
    return !!import.meta.env.DEV;
  } catch {
    return false;
  }
}

/** a toy's config: 3-2's (a hand-made World 3 stage), renamed, in no world's list */
export function threadFixtureLevel(id: string = THREAD_FIXTURE_ID): LevelConfig {
  return { ...generateAllLevels().find((l) => l.id === (toyOf(id)?.from ?? '3-2'))!, id, miniIndex: 9, unlocked: true, ...toyOf(id)?.cfg } as LevelConfig;
}

/** World 3's toy rows by the page's `?fixture=` word and by stage id */
const TOYS: Record<string, { id: string; layout: (s: Setting) => DirectLayout; lures?: () => LurePost[]; /** the toy's own kit rooms, laid on its floors (a room no direct row lays: the lift toy's) */ rooms?: (platforms: readonly Platform[]) => RoomSpec[]; /** the toy's own patience spots, after its rows (lay.ts DirectLevel.patience) */ patience?: (platforms: readonly Platform[], firstId: number) => ToyPatience; /** the toy's own World 4 pieces no row lays (the falls toy's falls and thief) */ w4?: (platforms: readonly Platform[], firstId: number, firstCid: number, firstVid: number) => ToyW4; /** the toy's own World 4 extras where no direct row lays them (a capuchin, a curtain of water: w4Play.ts W4Extras), after its rows' and its World 4 pieces' */ w4Extras?: () => Partial<W4Extras>; /** the toy's own goal, where it is not 3-2's; `asides: false` no wayside asides (wayside.ts waysideApplies) */ cfg?: Partial<LevelConfig> & { asides?: false }; /** the stage whose config the toy plays on (its world's look; default 3-2) */ from?: string ; /** the test link's build opens it too (ENG-SWIM) */ qa?: true }> = {
  thread: { id: THREAD_FIXTURE_ID, layout: threadToyLayout },
  'moth-paint': { id: MOTH_PAINT_TOY, layout: (s) => mothPaintLayout('whole', s), from: '8-5', cfg: { asides: false, miniIndex: 5, objectiveType: 'sprint' } }, // (ART-W6: 8-5 in its paint)
  frogs: { id: FROG_FIXTURE_ID, layout: frogToyLayout },
  hum: { id: HUM_FIXTURE_ID, layout: humToyLayout },
  grotto: { id: GROTTO_FIXTURE_ID, layout: grottoToyLayout },
  thorn: { id: THORN_TOY, layout: thornToyLayout, lures: thornToyLures },
  hush: { id: HUSH_FIXTURE_ID, layout: hushToyLayout },
  hunted: { id: HUNTED_TOY, layout: huntedToyLayout },
  lamp: { id: LAMP_TOY, layout: lampToyLayout },
  ferns: { id: FERN_TOY, layout: fernToyLayout, cfg: { objectiveType: 'relic_hunt', targetCount: 1 } },
  walls: { id: WALL_TOY, layout: wallToyLayout },
  door: { id: DOOR_TOY, layout: doorToyLayout },
  // (no asides: on 3-2's config at mini 9 it said 3-9's wayside line once its bar passed half: wayside.ts waysideApplies)
  loop: { id: LOOP_TOY, layout: loopToyLayout, cfg: { asides: false } },
  liana: { id: LIANA_TOY, layout: lianaToyLayout },
  beads: { id: BEAD_TOY, layout: beadToyLayout },
  pangolin: { id: PANGOLIN_TOY, layout: pangolinToyLayout },
  salamander: { id: SALAMANDER_TOY, layout: salamanderToyLayout },
  // (World 4's toys, ENG-41A: on 4-1's config, its world's look)
  panels: { id: PANEL_TOY, layout: panelToyLayout, from: '4-1', cfg: { asides: false } },
  claw: { id: CLAW_TOY, layout: clawToyLayout, from: '4-1', cfg: { asides: false } },
  horn: { id: HORN_TOY, layout: hornToyLayout, from: '4-1', cfg: { asides: false } },
  // (4-2's toys, ENG-42A: on 4-1's config too)
  leaf: { id: LEAF_TOY, layout: leafToyLayout, from: '4-1', cfg: { asides: false } },
  // (the leaf off a raised step, ENG-WIND job 2: on 4-2's config)
  step: { id: STEP_TOY, layout: stepToyLayout, from: '4-2', cfg: { asides: false } },
  spray: { id: SPRAY_TOY, layout: sprayToyLayout, from: '4-1', cfg: { asides: false } },
  gust: { id: GUST_TOY, layout: gustToyLayout, from: '4-1', cfg: { asides: false } },
  // (4-9's turning spire, bare: ENG-49A's first proof)
  spire: { id: SPIRE_TOY, layout: spireToyLayout, from: '4-1', cfg: { asides: false } },
  // (4-9's piece 2: a miss lands on the ring below, ENG-49B: spire/ringCatch.ts)
  spireCatch: { id: SPIRE_CATCH_TOY, layout: (s) => spireCatchLayout(s), from: '4-1', cfg: { asides: false } },
  // (4-9's piece 7: one World 4 move per ring on the turning wall, ENG-49B: spire/spireCtx.ts draws them round)
  spireMoves: { id: SPIRE_MOVES_TOY, layout: spireMovesLayout, from: '4-1', cfg: { asides: false } },
  // (4-9's piece 3: doors through to the far face, and a dead end, ENG-49B: spire/spireDoor.ts)
  spireDoors: { id: SPIRE_DOOR_TOY, layout: spireDoorLayout, from: '4-1', cfg: { asides: false } },
  // (4-9's pieces 5 and 6: the look down near the top, her door and the feather, ENG-49B)
  spireTop: { id: SPIRE_TOP_TOY, layout: spireTopLayout, from: '4-1', cfg: { asides: false } },
  net: { id: NET_TOY, layout: netToyLayout, from: '4-1', cfg: { asides: false } },
  netKnot: { id: NET_KNOT_TOY, layout: netKnotToyLayout, from: '4-1', cfg: { asides: false } },
  netCaught: { id: NET_CAUGHT_TOY, layout: netCaughtToyLayout, from: '4-1', cfg: { asides: false } },
  netFar: { id: NET_FAR_TOY, layout: netFarToyLayout, from: '4-1', cfg: { asides: false } },
  // (the veiled lookout, ENG-45A job 4: its own World 4 extras, no direct row lays a capuchin or a veil)
  veiledLookout: { id: VEILED_LOOKOUT_TOY, layout: veiledLookoutToyLayout, w4Extras: veiledLookoutToyW4, from: '4-1', cfg: { asides: false } },
  netSlit: { id: NET_SLIT_TOY, layout: netSlitToyLayout, from: '4-1', cfg: { asides: false } },
  netTime: { id: NET_TIME_TOY, layout: netTimeToyLayout, from: '4-1', cfg: { asides: false } },
  feather: { id: FEATHER_TOY, layout: featherToyLayout, from: '4-1', cfg: { asides: false } },
  back: { id: BACK_TOY, layout: backToyLayout, from: '4-1', cfg: { asides: false } },
  // (4-3's toys, ENG-43A: on 4-1's config too)
  bud: { id: BUD_TOY, layout: budToyLayout, from: '4-1', cfg: { asides: false } },
  shade: { id: SHADE_TOY, layout: shadeToyLayout, from: '4-1', cfg: { asides: false } },
  still: { id: STILL_TOY, layout: stillToyLayout, from: '4-1', cfg: { asides: false } },
  note: { id: NOTE_TOY, layout: noteToyLayout, from: '4-1', cfg: { asides: false } },
  // (4-6's dive pass, ENG-46A: on 4-1's config too)
  diveLine: { id: DIVE_LINE_TOY, layout: lineToyLayout, from: '4-1', cfg: { asides: false } },
  diveWake: { id: DIVE_WAKE_TOY, layout: wakeToyLayout, from: '4-1', cfg: { asides: false } },
  diveLetGo: { id: DIVE_LETGO_TOY, layout: letGoToyLayout, from: '4-1', cfg: { asides: false } },
  diveCross: { id: DIVE_CROSS_TOY, layout: crossToyLayout, from: '4-1', cfg: { asides: false } },
  diveGreat: { id: DIVE_GREAT_TOY, layout: greatToyLayout, from: '4-1', cfg: { asides: false } },
  // (the mist's foot seen from above in a tall world, ENG-W4 1b)
  mist: { id: MIST_TOY, layout: mistToyLayout, from: '4-1', cfg: { asides: false } },
  // (World 4's pieces no level lays now 4-3 is hand-made: a pouring fall, a plugged fall and its pool, a surge, the thief; ENG-43A-toys)
  falls: { id: FALLS_TOY, layout: fallsToyLayout, w4: fallsToyW4, from: '4-1', cfg: { asides: false } },
  knot: { id: KNOT_TOY, layout: knotToyLayout, w4: knotToyW4, from: '4-1', cfg: { asides: false } },
  // (4-4's toys, ENG-44A: on 4-1's config too)
  lines: { id: LINES_TOY, layout: linesToyLayout, from: '4-1', cfg: { asides: false } },
  hornline: { id: HORN_LINE_TOY, layout: hornLineToyLayout, from: '4-1', cfg: { asides: false } },
  storm: { id: STORM_TOY, layout: (s) => stormToyLayout(s), from: '4-1', cfg: { asides: false } },
  broken: { id: BROKEN_TOY, layout: brokenToyLayout, from: '4-1', cfg: { asides: false } },
  hung: { id: HUNG_TOY, layout: hungToyLayout, from: '4-1', cfg: { asides: false } },
  // (4-8's toys, ENG-48A: on 4-1's config too)
  lookout: { id: LOOKOUT_TOY, layout: lookoutToyLayout, from: '4-1', cfg: { asides: false } },
  guard: { id: GUARD_TOY, layout: (s) => guardToyLayout(s), from: '4-1', cfg: { asides: false } },
  two: { id: TWO_TOY, layout: twoToyLayout, from: '4-1', cfg: { asides: false } },
  notches: { id: NOTCH_TOY, layout: notchToyLayout, from: '4-1', cfg: { asides: false } },
  view: { id: VIEW_TOY, layout: viewToyLayout, from: '4-1', cfg: { asides: false } },
  hornlook: { id: HORN_LOOK_TOY, layout: hornLookToyLayout, from: '4-1', cfg: { asides: false } },
  winchgate: { id: GATE_TOY, layout: gateToyLayout, from: '4-1', cfg: { asides: false } },
  // (the old 4-1 builder's knot pulley lift room, held on a toy for the first-timer bot's rule, ENG-W4 1d)
  lift: { id: LIFT_TOY, layout: liftToyLayout, rooms: liftToyRooms, from: '4-1', cfg: { asides: false } },
  // (the frond, held on a toy for its runtime test now that 4-1 is a direct level with none, ENG-43A job 2)
  frond: { id: FROND_TOY, layout: frondToyLayout, patience: frondToyPatience, from: '4-1', cfg: { asides: false } },
  shaft: { id: SHAFT_TOY, layout: shaftToyLayout },
  // (the want kit's toys, ENG-39A: the bat that wants company, the cub's endure arena; no asides, their own pieces only)
  bat: { id: WANT_BAT_TOY, layout: batToyLayout, cfg: { asides: false } },
  cub: { id: WANT_CUB_TOY, layout: cubToyLayout, cfg: { asides: false } },
  // (3-9's last two pieces, ENG-39C: the outflow parade and the friends' chimney, on the bat's want)
  friends: { id: FRIENDS_TOY, layout: friendsToyLayout, cfg: { asides: false } },
  // (4-7's pieces, ENG-47A: on 4-1's config too)
  moss: { id: MOSS_TOY, layout: mossToyLayout, from: '4-1', cfg: { asides: false } },
  roads: { id: ROADS_TOY, layout: roadsToyLayout, from: '4-1', cfg: { asides: false } },
  rocks: { id: ROCKS_TOY, layout: rocksToyLayout, from: '4-1', cfg: { asides: false } },
  mossSpray: { id: MOSS_SPRAY_TOY, layout: mossSprayToyLayout, from: '4-1', cfg: { asides: false } },
  edge: { id: EDGE_TOY, layout: edgeToyLayout, from: '4-1', cfg: { asides: false } },
  // (ENG-SWIM: World 6's open water, on 6-1's config, where 6-1 stands, so Dot is still with him; `qa`: Matt's test-link build opens them too)
  swim: { id: SWIM_TOY, layout: swimToyLayout, from: '6-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...SWIM_WORDS.gift }, qa: true },
  'clear-gray': { id: TWO_WATERS_TOY, layout: twoWatersToyLayout, from: '6-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...SWIM_WORDS.two }, qa: true },
  rings: { id: RINGS_TOY, layout: ringsToyLayout, from: '6-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...RINGS_WORDS.rings }, qa: true }, // (ENG-W6A)
  'the-v': { id: V_TOY, layout: vToyLayout, from: '6-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...V_WORDS.v }, qa: true }, // (ENG-W6A)
  'claw-root': { id: CLAW_ROOT_TOY, layout: clawRootToyLayout, from: '6-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...CLAW_ROOT_WORDS.claw }, qa: true }, // (ENG-W6CLAW)
  'claw-climb': { id: CLAW_CLIMB_TOY, layout: clawClimbLayout, from: '6-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...CLAW_CLIMB_WORDS.climb }, qa: true }, // (ENG-W6CLAW)
  'claw-liana': { id: CLAW_LIANA_TOYS[0], layout: (s) => clawLianaLayout(s, 1), from: '6-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...CLAW_LIANA_WORDS.liana }, qa: true }, // (ENG-W6CLAW)
  'claw-liana-left': { id: CLAW_LIANA_TOYS[1], layout: (s) => clawLianaLayout(s, -1), from: '6-1', cfg: { travel: 'left', asides: false, miniIndex: 1, objectiveType: 'sprint', ...CLAW_LIANA_WORDS.liana }, qa: true }, // (ENG-W6CLAW)
  waterlight: { id: LIGHT_TOY, layout: lightToyLayout, from: '6-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...LIGHT_WORDS.light }, qa: true }, // (ENG-W6A)
  // [ENG-W6BASKET]
  lunch: { id: LUNCH_TOY, layout: lunchToyLayout, from: '6-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...BASKET_WORDS.basket }, qa: true },
  queue: { id: QUEUE_TOY, layout: queueToyLayout, from: '6-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...BASKET_WORDS.queue }, qa: true },
  crux: { id: CRUX_TOY, layout: cruxToyLayout, from: '6-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...BASKET_WORDS.crux }, qa: true },
  tricks: { id: TRICKS_TOY, layout: tricksToyLayout, from: '6-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...BASKET_WORDS.tricks }, qa: true },
  dash: { id: DASH_TOY, layout: dashToyLayout, from: '6-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...BASKET_WORDS.tricks }, qa: true },
  planks: { id: PLANK_TOY, layout: plankToyLayout, from: '6-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...PLANK_WORDS }, qa: true },
  // [/ENG-W6BASKET]
  softmud: { id: SOFT_MUD_TOY, layout: softMudToyLayout, from: '6-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...SOFT_MUD_WORDS.mud }, qa: true }, // (ENG-W6MUD)
  dotplace: { id: DOT_PLACE_TOY, layout: dotPlaceToyLayout, from: '6-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...DOT_PLACE_WORDS.dot }, qa: true }, // (ENG-W6MUD)
  lowtide: { id: LOW_TOY, layout: lowToyLayout, from: '6-1', cfg: { travel: 'up', asides: false, miniIndex: 1, objectiveType: 'sprint', ...TIDE_WORDS.low }, qa: true }, // [ENG-W6TIDE]
  marks: { id: MARKS_TOY, layout: marksToyLayout, from: '6-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...TIDE_WORDS.marks }, qa: true }, // [ENG-W6TIDE]
  mill: { id: MILL_TOY, layout: millToyLayout, from: '6-1', cfg: { travel: 'up', asides: false, miniIndex: 1, objectiveType: 'sprint', ...MILL_WORDS.mill }, qa: true }, // [ENG-W6TIDE]
  hands: { id: HANDS_TOY, layout: (q) => handsToyLayout(q), from: '10-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...HANDS_WORDS }, qa: true }, // (ENG-W6LEAF)
  handschoose: { id: CHOOSE_TOY, layout: (q) => handsToyLayout(q, 'rest', chooseRow()), from: '10-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...HANDS_WORDS }, qa: true }, // (ENG-W6LEAF)
  handstouch: { id: HANDS_TOUCH_TOY, layout: (q) => handsToyLayout(q, 'touch'), from: '10-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...HANDS_WORDS }, qa: true }, // (ENG-W6LEAF)
  roofleaf: { id: ROOF_TOY, layout: roofToyLayout, from: '6-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...LEAF_WORDS.leaf }, qa: true }, // (ENG-W6LEAF)
  pulltogether: { id: PULL_TOY, layout: pullToyLayout, from: '6-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...LEAF_WORDS.pull }, qa: true }, // (ENG-W6LEAF)
  'level93-paint': { id: LEVEL_93_PAINT, layout: level93PaintLayout, from: '9-3', cfg: { asides: false, miniIndex: 3, objectiveType: 'sprint', ...WORDS_93 } }, // (ART-W6: 9-3 in its paint)
  level93: { id: LEVEL_93, layout: level93Layout, from: '9-3', cfg: { asides: false, miniIndex: 3, objectiveType: 'sprint', ...WORDS_93 }, qa: true }, // (ENG-W9FIRE)
  'level94-paint': { id: LEVEL_94_PAINT, layout: level94PaintLayout, from: '9-4', cfg: { asides: false, miniIndex: 4, objectiveType: 'sprint', ...WORDS_94 } }, // (ART-W6: 9-4 in its paint)
  level94: { id: LEVEL_94, layout: level94Layout, from: '9-4', cfg: { asides: false, miniIndex: 4, objectiveType: 'sprint', ...WORDS_94 }, qa: true }, // (ENG-W9FIRE)
  coal: { id: COAL_TOY, layout: coalToyLayout, from: '9-4', cfg: { asides: false, miniIndex: 4, objectiveType: 'sprint', ...COAL_WORDS }, qa: true }, // (ENG-W9FIRE)
  ceiling: { id: CEILING_TOY, layout: ceilingToyLayout, from: '7-2', cfg: { asides: false, miniIndex: 2, objectiveType: 'sprint', ...CEILING_WORDS }, qa: true }, // (ENG-W6LIGHTS)
  'home-flowers': { id: HOME_TOY, layout: homeFlowersToyLayout, from: '8-8', cfg: { asides: false, miniIndex: 4, objectiveType: 'sprint', travel: 'stay', ...HOME_WORDS }, qa: true }, // (DIRECT-68)
  ferry: { id: FERRY_TOY, layout: ferryLayout, from: '2-9', cfg: { asides: false, miniIndex: 9, objectiveType: 'sprint', travel: 'stay', ...FERRY_WORDS }, qa: true }, // (DIRECT-64)
  sun: { id: SUN_TOY, layout: sunToyLayout, from: '8-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...SUN_WORDS }, qa: true }, // (ENG-W5T)
  'sun-paint': { id: SUN_PAINT_TOY, layout: sunPaintLayout, from: '8-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...SUN_WORDS }, qa: true }, // (ENG-W5T)
  swoop: { id: SWOOP_TOY, layout: (s) => swoopToyLayout(s), from: '8-6', cfg: { asides: false, miniIndex: 6, objectiveType: 'sprint', ...SWOOP_WORDS }, qa: true }, // (ENG-SWIM)
  'swoop-painted': { id: SWOOP_PAINT_TOY, layout: (s) => swoopToyLayout(s, 'painted'), from: '8-6', cfg: { asides: false, miniIndex: 6, objectiveType: 'sprint', ...SWOOP_WORDS }, qa: true }, // (ENG-SWIM)
  'swoop-six': { id: SWOOP_SIX_TOY, layout: (s) => swoopToyLayout(s, 'six'), from: '8-6', cfg: { asides: false, miniIndex: 6, objectiveType: 'sprint', ...SWOOP_WORDS }, qa: true }, // (ENG-SWIM)
  'swoop-breath': { id: SWOOP_BREATH_TOY, layout: (s) => swoopToyLayout(s, 'breath'), from: '8-6', cfg: { asides: false, miniIndex: 6, objectiveType: 'sprint', ...SWOOP_WORDS }, qa: true }, // (ENG-SWIM)
  'swoop-turns': { id: SWOOP_TURNS_TOY, layout: (s) => swoopToyLayout(s, 'turns'), from: '8-6', cfg: { asides: false, miniIndex: 6, objectiveType: 'sprint', ...SWOOP_WORDS }, qa: true }, // (ENG-SWIM)
  'swoop-level': { id: SWOOP_LEVEL_TOY, layout: (s) => swoopToyLayout(s, 'level'), from: '8-6', cfg: { asides: false, miniIndex: 6, objectiveType: 'sprint', ...SWOOP_WORDS }, qa: true }, // (ENG-SWIM)
  'swoop-land': { id: SWOOP_LAND_TOY, layout: (s) => swoopToyLayout(s, 'land'), from: '8-6', cfg: { asides: false, miniIndex: 6, objectiveType: 'sprint', ...SWOOP_WORDS }, qa: true }, // (ENG-SWIM)
  'swoop-on': { id: SWOOP_ON_TOY, layout: (s) => swoopToyLayout(s, 'on'), from: '8-6', cfg: { asides: false, miniIndex: 6, objectiveType: 'sprint', ...SWOOP_WORDS }, qa: true }, // (ENG-SWIM)
  'night-tree': { id: NIGHT_TREE_TOY, layout: nightTreeToyLayout, from: '8-8', cfg: { asides: false, miniIndex: 8, objectiveType: 'sprint', ...NIGHT_TREE_WORDS }, qa: true }, // (ENG-W6LIGHTS)
  // (the whole of 7-3, till it takes its own number in the registry; DIRECT-61)
  crowns: { id: CROWNS_TOY, layout: (s) => layout73(s), from: '7-3', cfg: { asides: false, miniIndex: 3, objectiveType: 'sprint', name: WORDS_73.name, description: WORDS_73.goal }, qa: true },
  'chair-wall': { id: CHAIR_WALL_TOY, layout: chairWallToyLayout, from: '7-3', cfg: { asides: false, miniIndex: 3, objectiveType: 'sprint', ...CHAIR_WALL_WORDS }, qa: true }, // (ENG-W6LIGHTS)
  'dug-falls': { id: FALLEN_TOY, layout: fallenToyLayout, from: '7-6', cfg: { asides: false, miniIndex: 6, objectiveType: 'sprint', ...FALLEN_WORDS }, qa: true }, // (ENG-W6LIGHTS)
  'dug-deep': { id: DEEP_TOY, layout: deepToyLayout, from: '7-6', cfg: { asides: false, miniIndex: 6, objectiveType: 'sprint', ...DEEP_WORDS }, qa: true }, // (ENG-W6LIGHTS)
  dug: { id: DUG_TOY, layout: dugToyLayout, from: '7-6', cfg: { asides: false, miniIndex: 6, objectiveType: 'sprint', ...DUG_WORDS }, qa: true }, // (ENG-W6LIGHTS)
  fireflies: { id: GLOW_TOY, layout: glowToyLayout, from: '6-6', cfg: { asides: false, miniIndex: 6, objectiveType: 'sprint', ...GLOW_WORDS.gray }, qa: true }, // (ENG-W6LIGHTS)
  'fireflies-rest': { id: REST_TOY, layout: restToyLayout, from: '6-6', cfg: { asides: false, miniIndex: 6, objectiveType: 'sprint', ...GLOW_WORDS.rest }, qa: true }, // (ENG-W6LIGHTS)
  // [ENG-W6HERD]
  neighbours: { id: NEIGHBOURS_TOY, layout: neighboursToyLayout, from: '6-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...HERD_WORDS.neighbours }, qa: true },
  herd: { id: HERD_TOY, layout: herdToyLayout, from: '6-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...HERD_WORDS.herd }, qa: true },
  // [/ENG-W6HERD]
  stroke: { id: STROKE_TOY, layout: (s) => strokeToyLayout(s), from: '6-1', cfg: { asides: false, travel: 'up', miniIndex: 1, objectiveType: 'sprint', ...STROKE_WORDS.stroke }, qa: true }, // (ENG-W6STROKE)
  mud: { id: MUD_TOY, layout: mudToyLayout, from: '6-1', cfg: { asides: false, miniIndex: 1, objectiveType: 'sprint', ...SWIM_WORDS.mud }, qa: true },
  // (World 5's soft ground, ENG-W5A: on 5-1's config, its world's look)
  soft: { id: SOFT_TOY, layout: softToyLayout, from: '5-1', cfg: { asides: false } },
  stumps: { id: STUMP_TOY, layout: stumpToyLayout, from: '5-1', cfg: { asides: false } },
  // (5-1's other pieces, ENG-W5B: on 5-1's config too)
  trolley: { id: TROLLEY_TOY, layout: trolleyToyLayout, from: '5-1', cfg: { asides: false } },
  glide: { id: ARRIVE_TOY, layout: arriveToyLayout, from: '5-1', cfg: { asides: false } },
  props: { id: PROPS_TOY, layout: propsToyLayout, from: '5-1', cfg: { asides: false } },
  orchids: { id: SHY_TOY, layout: shyToyLayout, from: '5-1', cfg: { asides: false } },
  rows: { id: ROWS_TOY, layout: rowsToyLayout, from: '5-1', cfg: { asides: false } },
  pond: { id: POND_TOY, layout: pondToyLayout, from: '5-1', cfg: { asides: false } },
  pool: { id: POOL_TOY, layout: poolToyLayout, from: '5-1', cfg: { asides: false } },
  // ── ENG-W5C ── (5-2's pieces: the polite chairs, the dining room, the cushion, bring a chair)
  chair: { id: CH.CHAIR_TOY, layout: CH.chairToyLayout, from: '5-1', cfg: { asides: false } },
  chairs: { id: CH.CHAIRS_TOY, layout: CH.chairsToyLayout, from: '5-1', cfg: { asides: false } },
  dining: { id: CH.DINING_TOY, layout: CH.diningToyLayout, from: '5-1', cfg: { asides: false } },
  cushion: { id: CH.CUSHION_TOY, layout: CH.cushionToyLayout, from: '5-1', cfg: { asides: false } },
  ladder: { id: CH.LADDER_TOY, layout: (s) => CH.ladderToyLayout(s), from: '5-1', cfg: { asides: false } },
  // (5-4's musical web, ENG-W5E: on 5-1's config too)
  pads: { id: PADS_TOY, layout: padsToyLayout, from: '5-1', cfg: { asides: false } },
  silkline: { id: SILK_TOY, layout: silkToyLayout, from: '5-1', cfg: { asides: false } },
  web: { id: WEB_TOY, layout: webToyLayout, from: '5-1', cfg: { asides: false } },
  swingpad: { id: SWING_TOY, layout: swingToyLayout, from: '5-1', cfg: { asides: false } },
  ring: { id: RING_TOY, layout: ringToyLayout, from: '5-1', cfg: { asides: false } },
  // (ENG-LIGHT: the light by his x)
  dusk: { id: DUSK_TOY, layout: duskToyLayout, from: '5-1', cfg: { asides: false } },
  // (ENG-W5T: what a fall costs)
  falls5: { id: FALL_TOY, layout: fallToyLayout, from: '5-1', cfg: { asides: false } },
  // (5-3's feast at bug size, ENG-W5D: on 5-1's config too)
  jelly: { id: JELLY_TOY, layout: jellyToyLayout, from: '5-1', cfg: { asides: false } },
  hill: { id: HILL_TOY, layout: hillToyLayout, from: '5-1', cfg: { asides: false } },
  cookies: { id: COOKIE_TOY, layout: cookieToyLayout, from: '5-1', cfg: { asides: false } },
  sniff: { id: SNIFF_TOY, layout: sniffToyLayout, from: '5-1', cfg: { asides: false } },
  feast: { id: FEAST_TOY, layout: feastToyLayout, from: '5-1', cfg: { asides: false } },
  // [ENG-W5F] (5-5's pieces, on 5-1's config too)
  posts: { id: POSTS_TOY, layout: postsToyLayout, from: '5-1', cfg: { asides: false } },
  steam: { id: STEAM_TOY, layout: steamToyLayout, from: '5-1', cfg: { asides: false } },
  breath: { id: BREATH_TOY, layout: breathToyLayout, from: '5-1', cfg: { asides: false } },
  baskets: { id: BASKET_TOY, layout: basketToyLayout, from: '5-1', cfg: { asides: false } },
  dare: { id: DARE_TOY, layout: dareToyLayout, from: '5-1', cfg: { asides: false } },
  lamplight: { id: LAMPS_TOY, layout: lampsToyLayout, from: '5-1', cfg: { asides: false } },
  hall: { id: HALL_TOY, layout: hallToyLayout, from: '5-1', cfg: { asides: false } },
  moonlight: { id: MOON_TOY, layout: moonToyLayout, from: '5-1', cfg: { asides: false } },
  candles: { id: CANDLES_TOY, layout: candlesToyLayout, from: '5-1', cfg: { asides: false } },
  // (ENG-W5G: 5-6's and 5-7's rude pieces, 5-50 to 5-54)
  ...Object.fromEntries(Object.entries(RUDE_TOYS).map(([k, t]) => [k, { id: t.id, layout: t.layout, from: '5-1', cfg: { asides: false, ...('travel' in t ? { travel: t.travel } : {}) } }])),
  carry: { id: CH.CARRY_TOY, layout: (s) => CH.carryToyLayout(s), from: '5-1', cfg: { asides: false } },
  lip: { id: CH.LIP_TOY, layout: (s) => CH.lipToyLayout(s), from: '5-1', cfg: { asides: false } },
  // ── ENG-W5H ── (5-8's moon steps and 5-9's rooms, on 5-1's config too)
  moon: { id: BREATH_MOON_TOY, layout: breathMoonToyLayout, from: '5-1', cfg: { asides: false } },
  wave: { id: WAVE_TOY, layout: waveToyLayout, from: '5-1', cfg: { asides: false } },
  walkon: { id: WALKON_TOY, layout: walkOnToyLayout, from: '5-1', cfg: { asides: false } },
  rooms: { id: ROOMS_TOY, layout: (s) => roomsToyLayout(s), from: '5-1', cfg: { asides: false } },
  crowd: { id: CROWD_TOY, layout: crowdToyLayout, from: '5-1', cfg: { asides: false } },
  // ── /ENG-W5H ──
  cookierun: { id: RUN_TOY, layout: (s) => runToyLayout(s), from: '5-1', cfg: { asides: false } },
  // (ENG-W5T: a line said by the Butler who stands there)
  voice: { id: VOICE_TOY, layout: voiceToyLayout, from: '5-1', cfg: { asides: false } },
  // (ENG-W7FACE: three stones with a face, on 7-1's config)
  // (ENG-W7DIG: the carved wall he goes into and digs)
  // (7-1's own door is back over its climb, so it travels up: a toy on its ground says its own way)
  'bent-paint': { id: BENT_PAINT_TOY, layout: (s) => bentPaintLayout(s), from: '9-1', cfg: { travel: 'right', asides: false, miniIndex: 1, objectiveType: 'sprint', ...BENT_WORDS } }, // (ART-W6: 9-7 in its paint)
  bent: { id: BENT_TOY, layout: (s) => bentToyLayout(s), from: '9-1', cfg: { travel: 'right', asides: false, miniIndex: 1, objectiveType: 'sprint', ...BENT_WORDS } }, // ENG-STEPFOOT
  dig: { id: DIG_TOY, layout: (s) => digToyLayout(s), from: '7-1', cfg: { travel: 'right', asides: false } },
  'climb-stones': { id: CLIMB_TOY, layout: (s) => climbToyLayout(s), from: '7-2', cfg: { asides: false } }, // (ENG-W6LEAF)
  'stone-birds': { id: BIRD_TOY, layout: birdToyLayout, from: '7-2', cfg: { asides: false } }, // (ENG-W6LEAF)
  'great-bird': { id: GREAT_BIRD_TOY, layout: greatBirdLayout, from: '7-2', cfg: { asides: false } }, // (ENG-W6LEAF)
  'climb-fork': { id: CLIMB_FORK, layout: forkLayout, from: '7-2', cfg: { asides: false } }, // (ENG-W6LEAF)
  'climb-fourteen': { id: CLIMB_FOURTEEN, layout: fourteenLayout, from: '7-2', cfg: { asides: false } }, // (ENG-W6LEAF)
  // (the whole of 7-2, till it takes its own number in the registry; DIRECT-52)
  climb: { id: WALL_TOY_72, layout: (s) => layout72(s), from: '7-2', cfg: { asides: false, description: WORDS_72.goal } },
  'climb-three': { id: CLIMB_THREE, layout: (s) => climbToyLayout(s, 'three'), from: '7-2', cfg: { asides: false } }, // (ENG-W6LEAF)
  hoard: { id: HOARD_TOY, layout: (s) => hoardLayout(s), from: '7-1', cfg: { objectiveType: 'sprint', targetCount: 0, travel: 'stay', asides: false } }, // (ENG-W5D)
  'hoard-paint': { id: HOARD_PAINT_TOY, layout: (s) => hoardPaintLayout(s), from: '9-1', cfg: { objectiveType: 'sprint', targetCount: 0, travel: 'right', asides: false } }, // (ART-W6: 9-9 in its paint)
  behind: { id: THREAD98_TOY, layout: (s) => behindLayout(s), from: '7-1', cfg: { objectiveType: 'sprint', targetCount: 0, travel: 'stay', asides: false } }, // (ENG-W5D)
  slide: { id: SLIDE_TOY, layout: (s) => slideToyLayout(s), from: '7-1', cfg: { objectiveType: 'sprint', targetCount: 0, travel: 'stay', asides: false } }, // (ENG-W5D)
  'pepper-paint': { id: PEPPER_PAINT_TOY, layout: (q) => pepperPaintLayout(q), from: '9-1', cfg: { objectiveType: 'sprint', targetCount: 0, travel: 'right', asides: false } }, // (ART-W6: 9-1 in its paint)
  bounce: { id: BOUNCE_TOY, layout: (s) => bounceToyLayout(s), from: '9-1', cfg: { objectiveType: 'sprint', targetCount: 0, travel: 'right', asides: false } }, // (ENG-W6LEAF)
  w92: { id: RISE_TOY, layout: (s: Setting) => riseLayout('all', s), from: '9-2', cfg: { asides: false } }, // (ENG-W5G: every hole lets the heat in)
  w9heat: { id: HEAT_TOY, layout: heatToyLayout, from: '9-1', cfg: { travel: 'right', asides: false } }, // (ENG-W9HEAT: hot ground with shade)
  'w96-paint': { id: COAT_PAINT_TOY, layout: (s) => coatPaintLayout(s), from: '9-1', cfg: { travel: 'right', asides: false } }, // (ART-W6: 9-6 in its paint)
  w96: { id: COAT_TOY, layout: (s) => coatToyLayout(s), from: '9-1', cfg: { travel: 'right', asides: false } }, // (ENG-W9HEAT: 9-6 in gray)
  sneeze: { id: SNEEZE_TOY, layout: (s) => sneezeToyLayout(s), from: '7-2', cfg: { asides: false } }, // (ENG-W6LEAF)
  'wall-water': { id: WALL_WATER_TOY, layout: wallWaterLayout, from: '7-2', cfg: { asides: false } }, // (ENG-W6LEAF)
  fists: { id: FIST_TOY, layout: (s) => fistToyLayout(s), from: '7-1', cfg: { travel: 'right', asides: false } }, // (ENG-W6LEAF)
  // (ENG-W7DIG: the giant whose hand does what he did)
  golem: { id: GOLEM_TOY, layout: golemToyLayout, from: '7-1', cfg: { travel: 'right', asides: false } },
  // (DIRECT-65: the Golem's whole fight, on the live 7-10's own row: his level, his scenes after it)
  golemring: { id: GOLEM_RING_TOY, layout: golemRingLayout, from: '7-10', cfg: { asides: false, miniIndex: 10, goalWords: 'Find out what the big one wants' } },
  head: { id: HEAD_TOY, layout: headToyLayout, from: '7-1', cfg: { travel: 'right', asides: false } },
  heads: { id: HEADS_TOY, layout: headsToyLayout, from: '7-1', cfg: { travel: 'right', asides: false } },
  'heads-hard': { id: HEADS_HARD, layout: (s) => headsHardLayout(s), from: '7-1', cfg: { travel: 'right', asides: false } },
  nine: { id: NINE_TOY, layout: nineLayout, from: '7-1', cfg: { asides: false, travel: 'up' } }, // (DIRECT-68: 7-8's storey 9 alone)
  foot: { id: FOOT_TOY, layout: footLayout, from: '7-1', cfg: { asides: false, travel: 'up' } }, // (ENG-W78: the tower's storey 400 high)
  stair: { id: STAIR_TOY, layout: stairLayout, from: '7-1', cfg: { asides: false, travel: 'up' } }, // (ENG-W78: a window he is taken up behind, and the last stair side by side)
  ways: { id: WAYS_TOY, layout: waysToyLayout, from: '7-1', cfg: { asides: false, travel: 'up' } }, // (ENG-W6MUD: you go one way, he goes the other)
  sentry: { id: SENTRY_TOY, layout: sentryToyLayout, from: '7-1', cfg: { travel: 'right', asides: false } },
  whoawake: { id: HALL75_TOY, layout: hall75Layout, from: '7-1', cfg: { travel: 'right', asides: false } }, // (DIRECT-63: 7-5 in gray, without its heart)
  lava: { id: LAVA_TOY, layout: lavaToyLayout, from: '7-1', cfg: { asides: false, travel: 'up' } }, // (ENG-W5H: 9-5 in gray)
  level95: { id: LEVEL_95, layout: level95Layout, from: '9-5', cfg: { asides: false, travel: 'up', objectiveType: 'sprint', goalWords: WORDS_95.end, ...WORDS_95 } }, // (ENG-W5H: the whole of 9-5, in gray)
  'level95-paint': { id: LEVEL_95_PAINT, layout: level95PaintLayout, from: '9-5', cfg: { asides: false, travel: 'up', objectiveType: 'sprint', goalWords: WORDS_95.end, ...WORDS_95 } }, // (ENG-W5H: ... in ART-W6's paint)
  'lava-paint': { id: LAVA_PAINT_TOY, layout: (q) => lavaPaintLayout(q), from: '9-1', cfg: { asides: false, travel: 'up' } }, // (ART-W6: 9-5 in paint, at noon)
  slab: { id: SLAB_TOY, layout: slabToyLayout, from: '7-1', cfg: { travel: 'right', asides: false } },
  along: { id: ALONG_TOY, layout: alongToyLayout, from: '7-1', cfg: { travel: 'right', asides: false } },
  woodall: { id: WOOD_ALL_TOY, layout: woodAllLayout, from: '7-1', cfg: { travel: 'right', asides: false } }, // (ENG-W6BASKET: 8-9, whoever speaks, everybody comes)
  woodsleep: { id: WOOD_SLEEP_TOY, layout: woodSleepLayout, from: '7-1', cfg: { travel: 'right', asides: false } },
  woodfull: { id: WOOD_FULL_TOY, layout: woodFullLayout, from: '7-1', cfg: { travel: 'right', asides: false } },
  woodlong: { id: WOOD_LONG_TOY, layout: woodLongLayout, from: '7-1', cfg: { travel: 'right', asides: false } },
  woodpaint: { id: WOOD_PAINT_TOY, layout: woodPaintLayout, from: '8-9', cfg: { objectiveType: 'sprint', targetCount: 0, travel: 'right', asides: false } },
  woodlast: { id: WOOD_LAST_TOY, layout: woodLastLayout, from: '7-1', cfg: { travel: 'right', asides: false } },
  faces: { id: FACE_TOY, layout: faceToyLayout, from: '7-1', cfg: { travel: 'right', asides: false } },
  dream: { id: DREAM_TOY, layout: (s) => dreamLayout(s), from: '8-2', cfg: { objectiveType: 'sprint', targetCount: 0, travel: 'stay', asides: false } }, // (DIRECT-59: 8-2 in gray)
  reaver: { id: REAVER_TOY, layout: reaverLayout, from: '6-1', cfg: { asides: false, miniIndex: 9, objectiveType: 'sprint' } }, // (ENG-W6BASKET: 6-10's toy, his own lunch)
  tea: { id: TEA_TOY, layout: teaLayout, from: '8-10', cfg: { asides: false } }, // (ENG-W89: 5-10 in gray, her three tables)
  leash: { id: LEASH_TOY, layout: leashToyLayout, from: '1-2', cfg: { asides: false, miniIndex: 8, objectiveType: 'sprint', targetCount: 0, travel: 'stay', name: 'The Knot', description: 'He is only so long.' } }, // (ENG-W6LIGHTS)
  guardian: { id: GUARDIAN_TOY, layout: guardianLayout, from: '8-10', cfg: { asides: false } }, // (ENG-W6HERD: the guardians' base, a gray watchman)
  eagle: { id: EAGLE_TOY, layout: eagleLayout, from: '4-9', cfg: { asides: false } }, // (ENG-W5G: 4-10 anew)
  cat: { id: CAT_TOY, layout: catLayout, from: '8-10', cfg: { asides: false } }, // (ENG-W6HERD: 3-10 anew)
  drake: { id: DRAKE_TOY, layout: drakeLayout, from: '8-10', cfg: { asides: false } }, // (ENG-W5F: 9-10 anew, gray)
  thorns: { id: HEDGE_TOY, layout: thornbarkLayout, from: '7-10', cfg: { asides: false } }, // (W8-PITCH-2: S-1 anew, in paint)
  guardianway: { id: GUARDIAN_WAY, layout: guardianWayLayout, from: '8-10', cfg: { asides: false } },
  monarch: { id: MONARCH_TOY, layout: (s) => monarchPainted(monarchLayout(s)), from: '8-10', cfg: { asides: false } }, // (8-10, painted: DIRECT-62; the gray one is the toy page w810)
  monarch3: { id: MONARCH_THREE, layout: (s) => monarchPainted(monarchThreeLayout(s)), from: '8-10', cfg: { asides: false } },
  monarch2: { id: MONARCH_TWO, layout: (s) => monarchPainted(monarchTwoLayout(s)), from: '8-10', cfg: { asides: false } },
  hall3: { id: HALL3_TOY, layout: hall3ToyLayout, from: '7-1', cfg: { objectiveType: 'sprint', targetCount: 0, travel: 'stay', asides: false } },
  hall6: { id: HALL6_TOY, layout: hall6ToyLayout, from: '7-1', cfg: { objectiveType: 'sprint', targetCount: 0, travel: 'stay', asides: false } },
  brow: { id: BROW_TOY, layout: browToyLayout, from: '7-1', cfg: { objectiveType: 'sprint', targetCount: 0, travel: 'stay', asides: false } },
  hall1: { id: HALL1_TOY, layout: hall1ToyLayout, from: '7-1', cfg: { objectiveType: 'sprint', targetCount: 0, travel: 'stay', asides: false } },
  hall2: { id: HALL2_TOY, layout: hall2ToyLayout, from: '7-1', cfg: { objectiveType: 'sprint', targetCount: 0, travel: 'stay', asides: false } },
  hall4: { id: HALL4_TOY, layout: hall4ToyLayout, from: '7-1', cfg: { objectiveType: 'sprint', targetCount: 0, travel: 'stay', asides: false } },
  'golem-hall': { id: LEVEL_79_TOY, layout: hallsToyLayout, from: '7-9', cfg: { objectiveType: 'sprint', goalWords: 'all four through the\u00a0hall', targetCount: 0, travel: 'stay', asides: false } }, // (7-9 whole)
  halls: { id: HALLS_TOY, layout: hallsToyLayout, from: '7-1', cfg: { objectiveType: 'sprint', targetCount: 0, travel: 'stay', asides: false } },
  hall7: { id: HALL7_TOY, layout: hall7ToyLayout, from: '7-1', cfg: { objectiveType: 'sprint', targetCount: 0, travel: 'stay', asides: false } },
  hall8: { id: HALL8_TOY, layout: hall8ToyLayout, from: '7-1', cfg: { objectiveType: 'sprint', targetCount: 0, travel: 'stay', asides: false } },
  // (ENG-STEPFOOT: 7-1's hardest beats: a cracked tile, a gate that answers late)
  opendoor: { id: OPEN_DOOR_TOY, layout: (s) => openDoorLayout(s), from: '7-1', cfg: { travel: 'right', asides: false } },
  crackwave: { id: WAVE_CRACK_TOY, layout: (s) => crackWaveLayout(s), from: '7-1', cfg: { travel: 'right', asides: false } },
  // (DIRECT-58: 7-6's last floor: a finger, his tiles, and the palm that comes a breath late)
  level74: { id: LEVEL_74, layout: level74Layout, from: '7-4', cfg: { asides: false, miniIndex: 4, objectiveType: 'sprint', travel: 'down', ...WORDS_74 }, qa: true }, // (DIRECT-58: 7-4 in gray)
  level76: { id: LEVEL_76, layout: level76Layout, from: '7-6', cfg: { asides: false, miniIndex: 6, objectiveType: 'sprint', ...WORDS_76 }, qa: true }, // (DIRECT-58: 7-6 in gray)
  troop: { id: TROOP_TOY, layout: troopWholeLayout, from: '8-1', cfg: { travel: 'right', asides: false } }, // (ENG-W5E: 8-3's monkeys)
  palm: { id: PALM_TOY, layout: (s) => palmToyLayout(s), from: '7-1', cfg: { travel: 'right', asides: false } },
  bodies: { id: TWO_BODIES_TOY, layout: (s) => twoBodiesLayout(s), from: '7-1', cfg: { travel: 'right', asides: false } },
  cracks: { id: CRACK_TOY, layout: (s) => crackToyLayout(s), from: '7-1', cfg: { asides: false, travel: 'up' } },
  // (ENG-W6HERD: he leans, and the row goes)
  lean: { id: LEAN_TOY, layout: leanToyLayout, from: '7-1', cfg: { travel: 'right', asides: false } },
  catch: { id: CATCH_TOY, layout: catchToyLayout, from: '7-1', cfg: { travel: 'right', asides: false } },
  words: { id: WORDS_TOY, layout: litWordToyLayout, from: '7-1', cfg: { travel: 'right', asides: false } }, // ENG-W6HERD
  sleepwalk: { id: SLEEP_TOY, layout: (s) => sleepFixture(s), get from() { return sleepFrom(); }, cfg: { objectiveType: 'sprint', name: 'The Tallest Tree', noTrail: true, goalWords: 'get them all to\u00a0bed', targetCount: 0, travel: 'stay', asides: false } },
  brink: { id: BRINK_TOY, layout: brinkToyLayout, from: '7-1', cfg: { travel: 'right', asides: false } },
  // (DIRECT-64: 7-1 whole, one road in gray; its door is back over the climb, so it travels up, as 6-4)
  road71: { id: LEVEL71_TOY, layout: (s) => build71(s), from: '7-1', cfg: { asides: false, travel: 'up' }, qa: true },
  // (DIRECT-62: 7-7 whole, in gray)
  heavy: { id: HEAVY_TOY, layout: (s) => heavyLayout(s), from: '7-1', cfg: { travel: 'right', asides: false } },
};
/** may this build open this toy: every one in a DEV build, a `qa` one in the test link's build too; none in the shipped game */
const opens = (t: { qa?: true } | undefined): boolean => !!t && (devBuild() || (!!t.qa && qaBuild()));
const toyOf = (id: string) => Object.values(TOYS).find((t) => t.id === id);
/** THE WHOLE LEVELS that are played by a toy's number till they stand in their own place, by the level they will be: the rules every level is held to are asked of them from the first day (levels.test.ts). ENG-W9FIRE, 12-27: 9-3 went two reads with
 *  no flag for 5,870 px, for the rule was asked only of levels in their place. A builder sets his level's row here with the commit that makes it whole */
export const WHOLE_TOYS: Readonly<Record<string, string>> = { '9-3': LEVEL_93, '9-4': LEVEL_94_PAINT };
/** every toy's number (toyNumbers.test.ts: none twice) */
export const toyNumbers = (): string[] => Object.values(TOYS).map((t) => t.id);
/** a toy's layout by its id, or null (heldThumb.test.ts plays every one; ENG-W5D) */
export const toyLayoutOf = (id: string): ((s: Setting) => DirectLayout) | null => toyOf(id)?.layout ?? null;

/** the fixture config when the page asks for it (`?fixture=thread`, `?fixture=frogs`, `?fixture=hum`, `?fixture=grotto`, `?fixture=thorn`, `?fixture=hush`, `?fixture=hunted`, `?fixture=lamp`, `?fixture=loop`), or null (always null in a shipped build) */
export const threadFixtureConfig = (which: string | null): LevelConfig | null => (which && opens(TOYS[which]) ? threadFixtureLevel(TOYS[which].id) : null);
/** the fixture config for one of its ids (window.__play), or null */
export const threadFixtureFor = (id: string): LevelConfig | null => (opens(toyOf(id)) ? threadFixtureLevel(id) : null);

/** a toy as the engine's stage on a setting (the tests build it by this; the page through generateStage in a DEV build) */
export function buildThreadFixtureStage(config: LevelConfig, difficulty: Setting): GeneratedStage {
  const toy = toyOf(config.id);
  const st = layDirect(config, (toy?.layout ?? threadToyLayout)(difficulty), difficulty);
  // (a toy's lure posts into its cast: the roof-rail toy's lantern, until ENG-35G's lantern row lays them)
  const cast = (st as GeneratedStage & { proto?: ProtoExtras }).proto?.cast;
  if (toy?.lures && cast) cast.lures = [...(cast.lures ?? []), ...toy.lures()];
  // (a toy's own kit rooms, patience spots and World 4 falls pieces, after its rows': lay.ts DirectLevel.rooms and .patience; withToyW4)
  const roomed = toy?.rooms ? withRooms(st, toy.rooms) : st;
  const patient = toy?.patience ? withPatience(roomed, toy.patience) : roomed;
  // (a toy's own World 4 extras, after its rows' and its World 4 pieces': the veiled lookout's capuchin and curtain)
  const toyed = toy?.w4 ? withToyW4(patient, toy.w4) : patient;
  return toy?.w4Extras ? withW4Extras(toyed, toy.w4Extras()) : toyed;
}

