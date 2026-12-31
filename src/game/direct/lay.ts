/**
 * direct/lay — a DIRECT level's plain data, and the one function that hands it to the engine as the stage it plays.
 *
 * A direct level is hand-made: one file says where every floor, root, animal, light, fern, flag, heart and line stands, beat by beat,
 * the same on every play. Nothing here rolls, searches, repairs or moves a thing: `layDirect` only turns the data's short rows into the
 * engine's own records (Platform, Rope, Zone, Enemy, ...), in the order written. The mechanics are the engine's (rope.ts, zones.ts,
 * castPlay.ts, stillness.ts); this file knows no stage.
 *
 * Heights are the y of a floor's TOP (y grows downward). A level's file gives two layouts, one a setting (Normal, Easy).
 */
import { growsFaults } from '../grows.ts';
import { layDream, type DreamLaid, type DreamRow } from '../dream.ts';
import { isCarved } from '../carvedStone.ts'; // [ENG-W6MUD]
import { CRUMBLE_HOLD } from '../regrow.ts';
import { knotMomentNames, withNets } from './netLay.ts';
import { ROOT_SPEED } from '../rope.ts';
import { GLIDE } from '../glide.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { Anchor, ItemVariant, KitExtras, RoomSpec } from '../puzzleKit.ts';
import type { StageHint } from '../protoStage.ts';
import type { Bush } from '../watcher.ts';
import { zoneState, type Zone } from '../zones.ts';
import type { Collectible, Enemy, LevelConfig, Platform, Rope, Vine } from '../types.ts';
import { checkGait, gaitsFaults, walkOffFaults, type GaitClosing, type GaitDef } from '../gait.ts';
import { seatFaults } from '../gaitDraw.ts';
import { checkThreads, vineOfThread, type Fuse, type Thread } from '../thread.ts';
import type { EyePair } from '../eyes.ts';
import { checkFrogLine, type FrogLine } from '../frogLine.ts';
import { checkBeatScript, type BeatScript } from '../beatScript.ts';
import { beatWriterFaults } from '../footBeat.ts';
import { capPlatform, dripPod, freeFaults, layBar, lianaVine, type CapRow, type DripRow, type LianaRow } from '../barRows.ts';
import type { ListeningLedge } from '../phrase.ts';
import { tempoBar, type TempoSpec } from '../tempo.ts';
import type { Winch } from '../pieces/winchPiece.ts';
import { lineHop, type HopTargets } from '../lineReach.ts';
import { MIST_SINK, postFoot } from '../lineArt.ts';
import { missionOf, skillHeldAt } from '../skills.ts';
import type { PodColumn } from '../podfall.ts';
import { phraseFaults, type CheckedLedge, type PutBack } from '../phraseCheck.ts';
import { backdropFaults, type Backdrop } from '../backdrop.ts';
import { riverDoorBoxes, type RiverDoor } from '../pieces/riverDoorPiece.ts';
import type { LostPlace } from '../lostWatch.ts';
import { railEnds, railFaults, railY } from '../predators/rail.ts';
import { HUSH, hushFaults, lanternPost, type Border, type Lantern, type LeafStrip } from '../hush.ts';
import { FIND_BY_ID } from '../finds.ts';
import type { CopyRow } from '../copyHand.ts'; // (ENG-W7DIG)
import { BEHIND, behindFaults, ownFloors, type BehindRow } from '../behindHim.ts'; // (ENG-W5D)
import { HANDS2, hoardFaults, type HoardRow } from '../twoHands.ts'; // (ENG-W5D)
import { visitFaults, type VisitRow } from '../visit.ts'; // (ENG-W5D)
import { slideFaults, slideOf, slideSlabs, type SlideRow, type SlideStage } from '../w7Slide.ts'; // (ENG-W5D)
import { DUG_MOMENTS, SHUT, dugBlocks, dugCols, dugOver, dugFaults, holeFaults, BAY as DUG_BAY, topOf as dugTop, type DugHall } from '../dugHall.ts'; // (ENG-W6LIGHTS)
import { PLAIN_FINDS } from '../plainFindArt.ts'; // (ENG-W6LIGHTS)
import { lampFaults } from '../lampCheck.ts';
import { panelFaults, type PanelSpot } from '../stagePanel.ts';
import { STAGE_PANELS } from '../storyStage.ts';
import { ROCK, rockFits, type RockDrop } from '../rockfall.ts';
import { gateFaults, layGate, layMonkeys, layVeils, notchFaults, veilFaults, type FruitRow, type GateRow, type MonkeyRow, type VeilRow } from './cliffKeep.ts';
import type { Gate } from '../pieces/gatePiece.ts';
import { FALL_PRICES, HEART_HELP_AT, WORLD_FALL, WORLD_HELP_AT, type FallPrice, type FallPrices } from '../fallPrice.ts'; // ENG-W5T
import { speakerFault, type SayWho } from '../speaker.ts'; // ENG-W5T
import { waitFault } from '../waitLine.ts'; // ENG-W5T
import { FIGURE_H, figureFaults, type Figure, type FigureRow } from '../figures.ts'; // ENG-W5T
import { butlerFaces } from '../w5Kit.ts'; // ENG-W5T
import type { Notch } from '../pieces/notchPiece.ts';
import { viewFaults, type View } from '../pieces/viewPiece.ts';
import { clawFaults, type ClawRow } from '../clawHold.ts';
import { MEECA_WARNINGS } from '../meecaLines.ts';
import { bowFaults, layPads, padPlatform, silkFaults, webMomentNames, type BowRow, type PadRoom, type PadRow, type SilkRow } from '../w5Pads.ts'; // (ENG-W5E)
import { quietFaults } from '../quietPlace.ts';
import { HOP_PROP, HOP_PROP_MAX, propSpan, SHY, softBedOf, STUMP, stumpPetalAt, TROLLEY, trolleyHomeX, type FindStump, type Carving, type HopProp, type HopPropKind, type ShyOrchid, type SoftBed, type SoftBedKind, type TeaTable, type Trolley, onLanding, RAIL } from '../w5Kit.ts';
import { crownFaults, TREE_ARCH } from '../backdrop.ts'; // ENG-W5C
import { chairFaults, CUSHION_W, DINING, diningFaults, ladderStop, newStretch, chairParts, type ChairStretch, type Cushion, type DiningPiece, type DiningTier } from '../w5Chairs.ts'; // ENG-W5C
import { layRude, rudeFaults, rudeMomentNames, type RudeBeat } from '../w5RudeLay.ts'; // ENG-W5G
// ── ENG-W5H ──
import { layMoons, moonFaults, moonMomentNames, type Moon, type MoonRow } from '../w5Moon.ts';
import { roomFaults, type CrowdRow, type RoomRow, type RoomsRow, type SharedDoorRow } from '../w5Rooms.ts';
// ── /ENG-W5H ──
import type { GorgeRow } from '../pieces/gorgePiece.ts';
import { DARE_MOMENTS, layDare, steamDraft, type BasketRow, type PostRow, type SteamRow } from '../w5Dare.ts'; // [ENG-W5F]
import type { FallsBox } from '../pieces/fallsPiece.ts';
import type { ShowSpot } from '../pieces/showPiece.ts';
import type { FeatherRow } from '../pieces/featherPiece.ts';
import { DIVE, DIVE_EASY, wakeRide, type DiveRow } from '../dive.ts';
import { GORGE_ART, LIP_ROOT } from '../gorgeArt.ts';
import { addKitPlatforms, KIT } from '../puzzleKit.ts';
import { leadFaults, type LeadRow } from '../lead.ts';
import { beadFaults } from '../beadCheck.ts';
import { heldEasyGoal } from '../goals.ts';
import { limbFaults, type Limb } from '../limbLine.ts';
import { trunkAt } from '../greatTreeArt.ts';
import { mushroomFernFaults, mushroomLight, THINGS, thingWords, type FernHolds, type Hollow, type SearchFern, type ThingId } from '../fernPiece.ts';
import type { WantRow } from '../wants/types.ts';
import { WANT_KINDS } from '../wants/kinds.ts';
import { wantFaults } from '../wants/check.ts';
import { wantMomentNames, type WantLaid } from '../wantPlay.ts';
import type { PatienceSpot } from '../patience.ts';
import { paradeFaults, type HallRow, type ParadeRow } from '../parade.ts';
import { hallFaults, layHall, type HallLaid, type HallPlace } from '../hall.ts'; // (7-9's halls: DIRECT-59)
import { friendPlatforms, friendsFaults, type FriendsLaid, type FriendsRow } from '../friends.ts';
import { layPicture, type PictureLaid, type PictureRow } from '../pieces/picturePiece.ts';
import { CEIL, ceilingFaults, type CeilingRow } from '../ceilingStone.ts'; // (ENG-W6LIGHTS)
import { tapCoalFaults } from '../tapCoal.ts'; // (ENG-W9FIRE)
import { fireFaults } from '../fireLine.ts'; // (ENG-W9FIRE)
import { roadFaults } from '../lampRoad.ts'; // (ENG-W9FIRE)
import { emberFaults } from '../emberBranch.ts'; // (ENG-W9FIRE)
import { stickFaults as insectFaults } from '../stickInsect.ts'; // (ENG-W9FIRE)
import { STICK_MOMENTS } from '../pieces/stickInsectPiece.ts'; // (ENG-W9FIRE)
import { BRANCH_MOMENTS } from '../pieces/emberBranchPiece.ts'; // (ENG-W9FIRE)
import { ROAD_MOMENTS } from '../pieces/lampRoadPiece.ts'; // (ENG-W9FIRE)
import { TAP_MOMENTS } from '../pieces/tapCoalPiece.ts'; // (ENG-W9FIRE)
import { CEILING_MOMENTS, layCeiling, type CeilingLaid } from '../pieces/ceilingPiece.ts'; // (ENG-W6LIGHTS)
import { beamFaults, type BeamRow } from '../beam.ts'; // (ENG-W6LIGHTS)
import type { HouseRow } from '../oldHouse.ts'; // (ENG-W6MUD)
import { layBeam, type BeamLaid } from '../pieces/beamPiece.ts'; // (ENG-W6LIGHTS)
import { treeFaults, type NightTreeRow } from '../nightTree.ts'; // (ENG-W6LIGHTS)
import { homeFaults, type HomeRow } from '../homeFlowers.ts'; // (DIRECT-68)
import { FERRY, ferryFaults, type FerryRow } from '../ferry.ts'; // (DIRECT-64)
import { crestsOf, petalsOf, SWOOP_VIEW, swoopFaults, type SwoopRow } from '../swoop.ts'; // (ENG-SWIM)
import { layTiptoe } from '../pieces/tiptoePiece.ts'; // (ENG-W6LIGHTS)
import { tipFaults, type TipRow } from '../tiptoe.ts'; // (ENG-W6LIGHTS)
import { layNightTree, type NightTreeLaid, TREE_MOMENTS } from '../pieces/nightTreePiece.ts'; // (ENG-W6LIGHTS)
import { sunFaults, type SunRow } from '../sunLeaves.ts'; // (ENG-W5T)
import { laySun, type SunLaid } from '../pieces/sunPiece.ts'; // (ENG-W5T)
import { CHAIR_MOMENTS, chairWallFaults, loneChairFaults, type ChairRow, type ChairWallRow, type FallenChairRow } from '../chairWall.ts'; // (ENG-W6LIGHTS)
import { layChair, layChairWall, layFallenChair, type ChairLaid, type ChairWallLaid, type FallenChairLaid } from '../pieces/chairWallPiece.ts'; // (ENG-W6LIGHTS)
import { layTwoBodies, TWO as BODIES, twoBodiesFaults, type TwoBodiesLaid, type TwoBodiesRow } from '../twoBodies.ts';
import type { StandInHead } from '../pieces/standInHeadsPiece.ts';
import { greatDoorFaults, layGreatDoor, type GreatDoorLaid, type GreatDoorRow } from '../greatDoor.ts';
import { wholeFaults, type WholeRoom } from '../pieces/wholePiece.ts';
import { afarFaults, type Afar } from '../pieces/afarPiece.ts';
import { crackFaults, layCrack, waveFaults, type CrackLaid, type CrackRow } from '../crackTile.ts';
import { LESSON_IDS, lessonMoment } from '../lessons.ts';
import { mostLumps } from '../dugLumps.ts';
import { DIG_HELD } from '../pictures/dig.ts';
import { pictureOpens } from '../pieces/picturePiece.ts'; // (ENG-W7DIG)
import { faceFaults, faceTop, layFace, type FaceLaid, type FaceRow } from '../faceStone.ts';
import { layWays, waysFaults, waysMoments, type WaysLaid, type WaysRow } from '../twoWays.ts'; // (ENG-W6MUD)
import { sentryFaults, wayFaults, type SentryRow, type SentryWay } from '../sentryMan.ts'; // (ENG-W7SENTRY)
import { slabFaults, type SlabRow } from '../slabRow.ts'; // (ENG-W7SENTRY)
import { stonePrintFaults, type StonePrints } from '../stonePrints.ts'; // (ENG-W6LEAF)
import { helpFaults, layHelp, type HelpLaid, type HelpRow } from '../helpSlab.ts'; // (ENG-W7SENTRY)
import { woodFaults, type WoodRow } from '../woodVoice.ts'; // (ENG-W6BASKET)
import { HEAVY, heavyFaults, type HeavyLaid, type HeavyRow } from '../heavyHall.ts'; // (ENG-W7SENTRY)
import { HEAD, TWO, headFaults, type HeadLaid, type HeadRow } from '../headRoll.ts';
import { HEAD_MOMENTS, headOpens } from '../headMoments.ts'; // (ENG-W7HEAD)
import { sleeperMoments, rollerFaults, type RollerLaid, type RollerRow } from '../roller.ts'; // (ENG-W6HERD)
import { layBrow, type BrowLaid, type BrowPlace } from '../brow.ts';
import type { Pool, Waterfall } from '../waterfalls.ts';
import type { Capuchin } from '../capuchin.ts';
import { mossFaults, mossPath, mossY, type MossRun } from '../mossSlide.ts';
import { EDGE_EXIT } from '../pieces/edgeExitPiece.ts';
import { slideRockFaults, type SlideRock } from '../slideRocks.ts';
import { PHYS, WALL_H } from '../physics.ts';
const PHYS_RUN = PHYS.maxRun;
import { lipFaults } from '../mossReach.ts';
import { skillGuaranteedAt } from '../skills.ts';
import { hourFaults, outFaults, type HourOut, type HourStop } from '../hourRow.ts'; // (ENG-LIGHT)
import { stageBackdropStem } from '../stageBackdrops.ts';
import { LIGHT_KIND, lightFaults, lightMoment, lightSourceFaults, type LightBy, type LightKind, type LightMoment, type LightStop } from '../w5LightRow.ts'; // (ENG-LIGHT)
import { CLAW_THICK, clawFeet, clawGrown, clawRootFaults, clawStilts, clawTops, layStilts, stiltFaults, treeUp, type ClawMove, type ClawRoot, type ClawRootRow, type StiltRow } from '../clawRoot.ts'; // (ENG-W6CLAW)
import { GRAY_PRICE, ROOT_UNDER, WATER_SHAKE, waterFaults, type OpenWaterRow } from '../openWater.ts'; // (ENG-SWIM)
import { swimsGray } from '../waterLight.ts'; // (ENG-W6A)
import { strokeFaults, type StrokeRow } from '../stroke.ts'; // (ENG-W6STROKE)
import { BIRD_UP } from '../strokeBirds.ts';
import { RINGS_SEEN, ringsFaults, type RingsRow } from '../ringsUp.ts'; // (ENG-W6A)
import { thornFaults, type ThornRow } from '../thornBed.ts'; // [ENG-W6TIDE]
import { tankBoxes, tankFaults, type TankLaid, type TankRow } from '../tank.ts'; // [ENG-W6TIDE]
import { firefliesFaults, FIREFLIES_MOMENTS, layBars, nightZone, type NightRow, type FirefliesLaid, type FirefliesRow } from '../fireflies.ts'; // (ENG-W6LIGHTS)
import { plankFault } from '../plankWalk.ts'; // (the plank walk, ENG-W6BASKET)
import { BASKET_MOMENTS, basketFaults, layQueues, NAP_PETAL, napFaults, noseOf, type LunchRow, type NapRow, type SitRow } from '../basketRow.ts'; // (ENG-W6BASKET)
import { V_MOMENTS, vFaults, type VRow } from '../theV.ts'; // (ENG-W6A)
import { digPlatform, mudFaults, mudMoments, type Dig, type DigRow } from '../softMud.ts'; // (ENG-W6MUD)
import { dotFaults, dotMoments, type DotRow } from '../dotPlace.ts'; // (ENG-W6MUD)
import { jackFaults, jackMoments, type JackRow } from '../jackfruit.ts'; // (ENG-W6MUD)
import { bellFaults, bellMoments, type BellRow } from '../lunchBell.ts'; // (ENG-W6MUD)
import { printFaults, type PrintRow } from '../footprints.ts'; // (ENG-W6MUD)
import { deedFaults } from '../teachLines.ts'; // (ENG-W6MUD)
import { alongFaults, type LookAlongRow } from '../lookAlong.ts'; // [ENG-W6TIDE]
import { boardsFault, layBoards } from '../boards.ts'; // [ENG-W6TIDE]
import { hullFault, hullsOf } from '../hull.ts'; // [ENG-W6TIDE]
import { troughFault, troughFloors, troughPosts, troughWater, type TroughRow } from '../trough.ts'; // (ENG-W6A)
import { BUCKET, bucketCount, bucketFaults, bucketY, WHEEL, wheelFaults, type BucketLaid, type BucketRow, type WheelLaid, type WheelRow } from '../wheels.ts'; // [ENG-W6TIDE]
import { dotFarFaults } from '../dotAway.ts';
import { deckAt, FLOATS, lowMark, mastFloors, rowOf, tideFaults, tideMomentNames, topMark, wheelTurned, type TideLaid, type TideRow } from '../tide.ts'; // [ENG-W6TIDE]
import { wallWays, type StageHands } from '../hands.ts'; // (ENG-W6LEAF)
import { wallWaterFaults, type WallWaterRow } from '../wallWater.ts'; // (ENG-W6LEAF)
import { greatBirdFaults, type GreatBirdRow } from '../greatBird.ts'; // (ENG-W6LEAF)
import { giftAt } from '../sleepwalk.ts'; // (ENG-W6HERD)
import { birdFaults, petalAt, newBirdRun, type BirdLaid, type BirdRow } from '../stoneBird.ts'; // (ENG-W6LEAF)
import { missFaults, type MissFloorRow } from '../missFall.ts'; // (ENG-W6LEAF)
import { BELLY, STICK_SPARES, bodyOf, stickFaults } from '../stick.ts'; // (ENG-W6LEAF)
import { NOSE, noseFaults, type NoseLaid, type NoseRow } from '../sneeze.ts'; // (ENG-W6LEAF)
import { COAT_MOMENTS, HUNTER, coatFaults, type CoatLaid, type CoatRow } from '../mudCoat.ts'; // (ENG-W9HEAT)
import { FLIP, flipFaults, type FlipRow } from '../flipStep.ts'; // (ENG-W5H)
import { roadFaults as plateFaults } from '../plateRoad.ts'; // (ENG-W5H)
import { HEAT_MOMENTS, heatFaults, type CoolRow, type HotRow } from '../heatGround.ts'; // (ENG-W9HEAT)
import { riseFaults, type RiseRow } from '../riseHeat.ts'; // (ENG-W5G)
import { layRise, RISE_MOMENTS, type RiseLaid } from '../pieces/risePiece.ts'; // (ENG-W5G)
import { STONE, climbFaults, ledgeAt, stoneMoments, type ClimbLaid, type ClimbRow } from '../climbStones.ts'; // (ENG-W6LEAF)
import { fistFaults, type FistVineLaid, type FistVineRow } from '../fistVine.ts'; // (ENG-W6LEAF)
import { lastOf, lightOf, roofFaults, roofMomentNames, vineOf, type InDark, type RoofLeaf, type RoofLeafRow } from '../roofLeaf.ts'; // (ENG-W6LEAF)
import { layArms } from '../stoneArms.ts'; // (ENG-W6HERD)
import { floorOf, slabOver, wordFaults, wordLit, wordMoments, type LitWordRow } from '../litWord.ts'; // (ENG-W6HERD)
import { layNeighbours, neighbourMoments, type HerdRow, type NeighbourRow } from '../neighbours.ts'; // (ENG-W6HERD)
// (ENG-W5D: the feast at bug size)
import { W5_TEACH } from '../w5Kit.ts'; // (ENG-W5D: DirectLayout.known)
import { CREAM, feastEmpty, feastFaults, layFeast, newFeastRow, type FeastBeat } from '../w5Feast.ts';

export type Setting = 'normal' | 'easy';
/** a patience spot as a level lays it (Beat.patience) */
export interface PatienceRow {
  id: string; kind: 'frond' | 'bud' | 'mist'; x0: number; x1: number; floor: number; fill: number;
  span?: number; dir?: 1 | -1; rise?: number; exit?: true; look?: 'bud' | 'great' | 'leaf'; say?: string;
  hides?: Array<{ x0: number; x1: number; y: number }>; shades?: string[];
  /** a mist spot's BAND (patience.ts PatienceSpot.area): one bank of mist drawn over everything in it, so the hidden ledges are not given
   *  away by a puff over each; `x0`/`x1` keep it to one stretch (fading out past its ends). Unset: a puff over each hidden ledge */
  area?: { top: number; bottom: number; x0?: number; x1?: number };
  /** a mist spot's view: where the camera drifts while he stands on it (the middle of the way it shows), so the whole way fits */
  view?: { x: number; y: number };
  /** a bud's find (a note of this level's world, finds.ts), kept silently into the satchel as it opens: Dot reads its words off the leaf
   *  (`say`), so there is no bell and no card (patience.ts PatienceSpot.find; patienceFaults) */
  find?: string;
}

/** (petals in a row stand 150+ px apart: petals.ts ROW_GAP, the game's rule against solid rows) */
/** a petal floats this far over its floor (px), a heart this far, the shrine this far */
export const PETAL_UP = 34;
const HEART_UP = 46, SHRINE_UP = 30;
/** a fern to stop in is this wide (px): taller than Pokey, so he is covered in it (w3Art.ts) */
export const FERN_W = 170;
/** a sleeping glowworm's reach and a patch's hang under its root (px) */
const GLOW_R = 190, PATCH_HANG = 10;
/** a floor pool's ring and its height over the floor (px). A light's ring is measured to his middle (zones.ts LIT_MID, 50 over his feet):
 *  hanging from Easy's lowest root (170) his feet are 74 px up, his middle 124 over the floor, 100 from the pool: outside its 80 */
const POOL = { r: 80, up: 24 } as const;
/** what a root's end is set in: a giant glow-cap at each end (World 3's fungus shelf, which the engine paints as a cap on a stalk down
 *  to the floor), the cap centred on the root's end and just over it, so the root runs in under the cap at the stalk. The cap's foot is
 *  over the root: his head, 38 px under the root as he hangs (HANG_DROP 86 less his 48), never meets it, and at this height over the
 *  floor no jump reaches its top */
export const CAP = { w: 110, h: 26, over: 30 } as const;
/** a ground block is never thinner than this (px), so a low floor still draws as ground, not as a slab */
const GROUND_MIN = 90;

/** the animals a direct level may place: the body the engine draws and hits, and how far its middle is over its floor */
const BODY = { ocelot: { width: 48, height: 28, up: 18, hp: 2 }, jaguar: { width: 64, height: 38, up: 24, hp: 3 }, /** (3-9's pangolin mum, ENG-39B: her ball 0.4 Pokey, predators/world3.ts) */ pangolinMum: { width: 52, height: 34, up: 17, hp: 2 } } as const;
/** a want's `opens` wall (the gap, the bar): this wide and, when its row says nothing, this tall (px): the painted thorn-wood post's own
 *  size (cubArt.ts, 21 x 110 world), about 1.2 Pokey. A taller wall is the post scaled, its width with it. Shut: wantFaults (a flush
 *  roof meets its top, or its top is out of every jump) */
export const WANT_WALL = { w: 22, h: 110 } as const;
/** a roof-rail hunter's head as the engine holds it (predators/rail.ts): about 1.5 Pokey tall, hung from its rail (its y is the rail's) */
const RAIL_HEAD = { width: 134, height: 134, hp: 1 } as const;
/** the roof-rail hunters a direct level may lay (predators/world3.ts) */
export type RailKind = 'oldThorn';
export type Animal = keyof typeof BODY;

export interface Floor { x0: number; x1: number; y: number; /** a piece draws it (Platform art 'kit'): 7-4's house (houseStone.ts) */ kit?: true; /** a ROOF (roofHold.ts): its underside stops his drawn head, as no other block's does */ roof?: true; style?: 'log' | 'moss_stone' | 'branch' | 'fungus_shelf'; /** a thin shelf this deep (px), not a block down to the bed */ thin?: number; /** (World 5) it hangs by silk from over the screen (Platform.hung): drawn only; 'board' (World 6): old boards on two lianas (plankWalk.ts) */ hung?: true | 'board'; /** [ENG-W6TIDE] (World 6) old boards on a thin floor, held up: by the wall beside it, or on posts down to the ground (boards.ts) */ boards?: true; /** [ENG-W6TIDE] (World 6) a wreck's wood, `thin` 90 or more: drawn as a ship's side, one with the hull it touches (hull.ts) */ hull?: true; /** a wall or the floor of a trough: laid by `troughs`, never by hand (trough.ts, ENG-W6A) */ trough?: true; /** (World 5) drawn as two old mossy stumps standing on the bough under it (Platform.art 'stumps') */ stumps?: true; /** (World 5's great tree) a limb is drawn along it (Beat.limbs, limbLine.ts): no look of its own */ limb?: true; /** (World 5) low between two banks, and plainly a floor: no pit's shade on it (Platform.lit) */ lit?: true; /** a CRUMBLING shelf (the engine's 'fragile': it breaks under him and grows back) */ crumble?: true; /** a crumbling one that is OLD PLANKS ON TWO ROPES (plankWalk.ts): looks and sound only, the hold and the rule are the same */ planks?: true; /** `planks` and a hung board: on old brown rope, never on leafy lianas (Platform.ropes). A number: tied there (y), to a wall or a wreck he can see */ ropes?: true | number; /** a crumbling shelf holds this long once he lands on it (seconds; absent: the engine's 1.1). Laid as Platform.hold (the hold only: never Platform.crumbleAfter, World 7's ruin tile). Checked: only on a crumbling shelf, more than 0, and on Easy never under 1.1 (Easy never harder) */ crumbleAfter?: number; /** a DARK LEDGE's faint glints along its lip (glint.ts, ENG-37A; 3-7): seen from afar in the dark, gone in a light */ glints?: true;
  /** SOFT ground (World 5's rule, w5Kit.ts SOFT: a cushion, a moss bed): his eyes droop on it; stopped on it, he sits until he wiggles free */ soft?: true;
  /** (World 7) an old wall, `thin` as deep as down to the ground under it, that stands on that ground: painted to its line and no further (Platform.stands) */ stands?: true;
  /** (World 7) one of the old court wall's carved stones lies on it (courtStone.ts, drawn by pieces/chairWallPiece.ts): looks only, the box is this floor's own */ stone?: 'gate' | 'shaft' | 'mass' | 'terrace' /* (ENG-W6MUD: carvedStone.ts) */ | /** (ENG-W6MUD) a doorway's lintel that came down and lies across the way (courtWall.ts) */ 'fallen' | /** (ENG-W6MUD) a wall's end that stops him, 60 wide, from floor to roof (courtWall.ts) */ 'post' | /** (ENG-W6MUD) the bed under a painted channel: nobody sees it, and nothing paints it */ 'sunk' | /** old court wall of any size, laid of single stones (courtWall.ts) */ 'court' }
/** a root under the roof: its two ends, the floor it hangs over and how far over it (the rope he hangs and creeps under) */
/** (each end is set under a giant glow-cap, CAP, unless `bare`) */
export interface Root { x0: number; x1: number; floor: number; up: number; bare?: true; /** the only way on (a root over water) */ required?: boolean; /** petals along it, this many, evenly */ petals?: number }
export interface Climb { x: number; top: number; bottom: number; /** World 5: orchids stand out of its bark where a hand goes, left and right, softly lit: the way up is the brightest upright thing there (w5RoomsLook.ts drawHolds) */ holds?: true; /** taken only by a thumb straight up (types.ts Vine.straight) */ straight?: true; /** its foot is in the air: a creeper over the end of a ledge, that end's x (hungVine.ts), never a post */ hung?: number; /** taken from this much further beside it (types.ts Vine.wide; ENG-W6HERD) */ wide?: number; /** its piece draws it (types.ts Vine.rope), not the kapok's paint (8-4: of one wood with the great tree) (DIRECT-68) */ own?: true; /** nothing at its top to land on: the climb stops there (types.ts Vine.ends; ENG-W5D) */ ends?: true; /** side by side with others: a push goes from one to the next, hand over hand (vineField.ts; ENG-W5D) */ field?: true | Partial<import('../vineField.ts').FieldFeel> }
/**
 * A SOLDIERS' TAUT LINE (World 4, 4-4 "Both Hands"; ENG-44A P1): a line strung from `x0` to `x1` at `y` (its ends' height; it sags a
 * little between them, rope.ts ROPE_SAG), the rope he hangs from and creeps along hand over hand (a Rope with look 'line', required).
 * Hanging is his rest: its end never lets him walk off it (there is no ledge under it), and a line is caught falling when he last held a
 * line, taut or hanging (LianaRow.line): a hop from one line to the next needs no thumb on Up. `foot`: the y its posts stand on (a ledge
 * under a line over ground; over the white, how far down its posts show; default LINE.post under it). Checked (lineFaults)
 */
export interface LineRow { x0: number; x1: number; y: number; foot?: number;
  /** a BROKEN LINE (ENG-44A P5): it ends short at this end, frayed, no post; the way on from it is a long let-go with the gust behind.
   *  Checked (brokenFaults): the hop off its end reaches the next catch only with the gust behind, never in the calm; on Easy a catch line
   *  under the gap catches the miss and leads back to a ledge */
  broken?: 'left' | 'right' }
/** a taut line's numbers: its posts show this far down under it when it names no foot (px, 2.2 Pokey), and it is at least this long */
export const LINE = { post: 200, min: 120 } as const;
/**
 * A WINCH ON A LINE (World 4, 4-4; ENG-44A P2, pieces/winchPiece.ts): the soldiers work the line through (`x`, `y`): a point on one of the
 * level's taut lines (LineRow) on a clock HELD TO THE BAR (the layout's tempo is needed): every `every` bars (a whole number), `warn` s of
 * the horn first (doubled on Easy: the horn warns twice as long), then `jerk` s of the line jerking and sagging (whoever hangs from it is
 * shaken off, and it cannot be caught), then calm; `shift` bars into the cycle at the stage's start. Checked (winchFaults)
 */
export interface WinchRow { x: number; y: number; every: number; warn: number; jerk: number; shift?: number }
/** a winch's numbers: its jerk is at least this long (s), and a quiet spell this long (s) is left in every cycle, on both settings */
export const WINCH_ROW = { jerkMin: 0.5, quiet: 1 } as const;
/** a laid winch's faults on its setting (none: it may be played): on a line, on the bar in whole bars, a warn of a second at the least,
 *  a jerk, and a quiet spell left in the cycle */
export function winchFaults(w: WinchRow & { beat: string }, lines: ReadonlyArray<{ x0: number; x1: number; y: number }>, tempo: TempoSpec | undefined, easy: boolean): string[] {
  const out: string[] = [];
  const at = `winch in beat '${w.beat}' at (${w.x}, ${w.y})`;
  if (!lines.some((l) => w.x >= l.x0 && w.x <= l.x1 && Math.abs(l.y - w.y) < 1)) out.push(`${at} is on no taut line`);
  if (!tempo) { out.push(`${at}: a winch is held to the bar, and the level names no tempo`); return out; }
  if (!(Number.isInteger(w.every) && w.every >= 1)) out.push(`${at}: its cycle (${w.every} bars) is not a whole number of bars`);
  if (!(w.warn >= 1)) out.push(`${at}: its horn warns ${w.warn} s, under 1 s`);
  if (!(w.jerk >= WINCH_ROW.jerkMin)) out.push(`${at}: its jerk (${w.jerk} s) is under ${WINCH_ROW.jerkMin} s`);
  const period = w.every * tempoBar(tempo, easy), warn = w.warn * (easy ? 2 : 1);
  if (!(period - warn - w.jerk >= WINCH_ROW.quiet)) out.push(`${at}: no quiet spell on ${easy ? 'Easy' : 'Normal'} (cycle ${period.toFixed(2)} s, warn ${warn} s, jerk ${w.jerk} s)`);
  return out;
}
/**
 * A laid BROKEN LINE's faults on its setting (none: it may be played), every hop flown by the engine's steps (lineReach.ts): off its
 * broken end, the way on (`dir`: the way the break faces),
 *   - in the CALM no hop (tapped or held, the leaf open) reaches a line or a ledge beyond the break: the gap is a long one;
 *   - with a GUST behind him at full force (a wind lane over the gap, blowing the way on, its gust as long as the flight) a hop reaches one;
 *   - on Easy a CATCH LINE lies under the gap: the calm hop is caught by a lower line, and a hop off that line's end (either way) lands on a
 *     ledge or catches another line (back onto the broken one): a miss costs a try again, never a life.
 */
export function brokenFaults(r: Rope, all: HopTargets, winds: readonly Zone[], easy: boolean, leaf: boolean): string[] {
  const out: string[] = [];
  const dir: -1 | 1 = r.broken === 'left' ? -1 : 1, end = dir > 0 ? r.x1 : r.x0;
  const at = `the broken line at x ${r.x0}..${r.x1} (its end at ${end})`;
  const beyond = (h: ReturnType<typeof lineHop>) => !!h && ('rope' in h ? (dir > 0 ? h.rope.x0 > end : h.rope.x1 < end) && h.rope.y <= r.y + 1 : (dir > 0 ? h.ledge.x > end : h.ledge.x + h.ledge.width < end));
  const holds = [0, 0.2, 0.4, 0.6, 3];
  if (holds.some((hold) => beyond(lineHop(r, end, dir, { hold, leaf, wind: 0 }, all)))) out.push(`${at}: a hop in the calm reaches beyond the break (it needs no gust; a broken gap is built for the leaf, so it is flown held, the leaf open)`);
  const lane = winds.find((z) => z.dir === dir && end >= z.x0 && end <= z.x1 && r.y >= z.top && r.y <= z.bottom);
  if (!lane) out.push(`${at}: no gust lane over its end blowing the way on`);
  else {
    // (a LET-GO WINDOW: some moment in BROKEN.cycles of the gust's own cycle (it keeps its own period, never the bar's) from which a hop,
    //  flown with the gust's push as it really rises and dies over the flight (zones.ts zoneState), reaches beyond the break)
    const push = (t0: number) => (s: number) => { const st = zoneState(lane, t0 + s); return st.phase === 'active' ? dir * lane.force * st.strength : 0; };
    let window = false;
    for (let t0 = 0; t0 < lane.period * BROKEN.cycles && !window; t0 += BROKEN.step) window = holds.some((hold) => beyond(lineHop(r, end, dir, { hold, leaf, wind: push(t0) }, all)));
    if (!window) out.push(`${at}: no let-go window in ${BROKEN.cycles} gusts: no moment of the gust's cycle carries a hop beyond the break (a broken gap is built for the leaf${leaf ? '' : ', and everyone here may not hold it yet'}: the leaf held, the gust behind)`);
  }
  if (easy) {
    // (every miss in the calm, tapped or held, the leaf open: each is caught by a lower line, and that line leads on)
    for (const hold of holds) {
      const miss = lineHop(r, end, dir, { hold, leaf, wind: 0 }, all);
      const net = miss && 'rope' in miss && miss.rope.y > r.y + 1 ? miss.rope : null;
      if (!net) { out.push(`${at}: on Easy no catch line under the gap catches a missed let-go (Jump held ${hold} s)`); break; }
      if (!([-1, 1] as const).some((d) => { const h = lineHop(net, d > 0 ? net.x1 : net.x0, d, { hold: 0.4, leaf, wind: 0 }, all); return !!h && ('ledge' in h || h.rope !== net); })) { out.push(`${at}: on Easy its catch line leads nowhere (a hop off either end lands on no ledge and catches no other line)`); break; }
    }
  }
  return out;
}
/** a broken line's let-go window is looked for over this many of its gust's cycles, a let-go tried every `step` s of them */
export const BROKEN = { cycles: 3, step: 0.1 } as const;
/**
 * A HUNG PLATFORM (World 4, 4-4; ENG-44A P4): the soldiers' platform hung under a taut line, a rest over the white (a flag, a heart,
 * Dot beside him). Laid as a thin shelf (`thin` deep) from `x0` to `x1`, its top at `y`; its two hangers go up from its ends to the line
 * at `line` (that line's y). Checked (hungFaults): a taut line at `line` over its middle, high enough over it for him to stand under
 * (his height and the rope's catch: HUNG.room), and a shelf thin enough to read as a hung deck
 */
export interface HungRow { x0: number; x1: number; y: number; line: number; thin?: number }
/** a hung platform's numbers: its deck (px deep, 0.3 Pokey), the room under its line (px: he stands under it without his hands on it),
 *  and how far under its top a mist band below it starts (px: a rest is never in cloud) */
export const HUNG = { deck: 28, room: 150, clear: 40 } as const;
export function hungFaults(h: HungRow & { beat: string }, lines: ReadonlyArray<{ x0: number; x1: number; y: number }>): string[] {
  const out: string[] = [];
  const at = `hung platform in beat '${h.beat}' at x ${h.x0}..${h.x1}`;
  const mid = (h.x0 + h.x1) / 2;
  if (!lines.some((l) => mid >= l.x0 && mid <= l.x1 && Math.abs(l.y - h.line) < 1)) out.push(`${at}: no taut line at y ${h.line} over its middle (it hangs from one)`);
  if (!(h.y - h.line >= HUNG.room)) out.push(`${at}: its line is ${h.y - h.line} px over its deck, under ${HUNG.room} (he would stand with his hands on it)`);
  if (!((h.thin ?? HUNG.deck) <= 40)) out.push(`${at}: a deck ${h.thin} px deep is not a hung deck (40 at most)`);
  return out;
}
/** a laid taut line's faults (none: it may be played): long enough, inside the world, its foot under it */
export function lineFaults(rows: ReadonlyArray<LineRow & { beat: string }>, world: { width: number; height: number }): string[] {
  const out: string[] = [];
  for (const r of rows) {
    const at = `line in beat '${r.beat}' at x ${r.x0}..${r.x1}`;
    if (!(r.x1 - r.x0 >= LINE.min)) out.push(`${at} is under ${LINE.min} px long`);
    if (r.x0 < 0 || r.x1 > world.width || r.y < 0 || r.y > world.height) out.push(`${at} is outside the world`);
    if (r.foot !== undefined && !(r.foot > r.y)) out.push(`${at}: its foot (${r.foot}) is not under it (${r.y})`);
  }
  return out;
}
/** a stretch of dark: sleeping glowworms (woken by a stop near them; `awake`: lit from the start) and a root's fixed lit patches */
export interface Dark {
  x0: number; x1: number; floor: number; glows?: Array<{ x: number; y: number; awake?: boolean }>; patches?: Array<{ x: number; root: number; r: number }>;
  /** small pools of glow ON the floor (their x): they show what walks the floor and never reach a sloth hanging over it (POOL) */
  pools?: number[];
  /** GLOWING MUSHROOMS on its floor (their x; fernPiece.ts MUSHROOM, ENG-36G): a trail that leads off the path to a secret. Each is
   *  painted ~0.4 Pokey tall and adds a small light of its own (it shows in the dark, never lights him, never a search fern's heart) */
  mushrooms?: number[];
  /** a plain lit place with nothing hanging in it (water catching the glow): where, and its ring */
  shine?: Array<{ x: number; y: number; r: number }>;
}
export interface Prowler { kind: Animal; x: number; floor: number; min: number; max: number; facing: 1 | -1; /** its kind plays the TANGLE catch on this stage (hush.ts; a kind whose own def has none) */ tangle?: true; /** laid free (Post.free): a charger's first run is slow and harmless (predators/core.ts sparedPass) */ free?: true }
/**
 * a ROOF-RAIL hunter and its rail (predators/rail.ts; ENG-35H): the roof path's points, left to right (its head moves only along it, and its
 * feeling tip reaches 2.5 Pokey heights under it), where its head starts (`at`, asleep) and the loop it drifts asleep (`loop`, default the
 * whole rail). Checked: two points or more, x rising, inside the world; `at` on its loop and the loop on the rail
 */
export interface RailRow { kind: RailKind; pts: Array<{ x: number; y: number }>; at: number; loop?: [number, number]; facing?: 1 | -1 }
export interface Spot { x: number; floor: number }
/**
 * a giant that walks this beat on its script (gait.ts GaitDef, its rows as written there; `floor` is the y of the floor it walks). A
 * closing names its wall by where it stands, not by an id: the packed wall is laid here, from `top` down to the giant's floor, and the
 * giant's last stamp breaks it
 */
export interface Giant extends Omit<GaitDef, 'id' | 'y' | 'closing' | 'after'> {
  floor: number;
  closing?: Omit<GaitClosing, 'wall'> & { wall: { x0: number; x1: number; top: number } };
  /**
   * ONE BODY, MORE STRETCHES: the stretches this same giant walks after its first, in order (gait.ts GaitDef.after). Each says only
   * what is its own: HIS stretch (`from`, `to`), how far it walks (`far`), and, where they differ from the stretch before, its
   * settings; `sleeps`, `band`, `prints`, `firmEvery`, and a `closing` or `intoDark` (the last stretch only) as on any giant. Where it starts is not
   * written: it gets up where the stretch before left it (that one's `x` and `far`), the same way, floor, stride and beat
   */
  then?: GiantNext[];
}
export interface GiantNext extends Pick<GaitDef, 'from' | 'to' | 'far' | 'band' | 'prints' | 'firmEvery' | 'sleeps' | 'intoDark'> {
  normal?: GaitDef['normal'];
  easy?: GaitDef['easy'];
  closing?: Giant['closing'];
}
/**
 * THE MOMENTS A LEVEL'S ROWS PUBLISH, one namer a piece (ENG-W5E, the lead 12-22): each reads the beats and names the moments its rows will push to
 * the engine's list in play (engine.ts moments), so a line may wait on one of them (Say.on) and on no other. A new piece with moments adds ONE LINE
 * here: its own function, from its own file. (The wants' names come from the level's want rows, beside these.)
 */
const MOMENT_NAMERS: ReadonlyArray<(beats: readonly Beat[]) => readonly string[]> = [
  (beats) => rudeMomentNames(beats.map(longCloths)), // a pulled tug, a cup put away, a flower standing up, the note (w5RudeLay.ts, ENG-W5G)
  webMomentNames, // the musical web: 'pads:<id>:heard', 'pads:<id>:crossed', 'silk:<id>', 'bell', 'bow' (w5Pads.ts)
  (beats) => knotMomentNames(beats), // Dot's knots
  (beats) => (beats.some((b) => b.posts?.length) ? Object.values(DARE_MOMENTS) : []), // the golden orchid posts (w5Dare.ts, ENG-W5F)
  moonMomentNames, // the breathing valley: 'moon:light-gone' (w5Moon.ts, ENG-W5H)
  (beats) => (beats.some((b) => b.water?.some((w) => w.kind === 'clear')) ? [WATER_SHAKE] : []), // he shakes himself dry (openWater.ts, ENG-SWIM)
  (beats) => (beats.some((b) => b.fireflies) ? Object.values(FIREFLIES_MOMENTS) : []), // they are home, Flicker is in the pod, he sits in the gap (fireflies.ts, ENG-W6LIGHTS)
  (beats) => (beats.some((b) => b.rings?.length) ? [RINGS_SEEN] : []), // one has come up and gone back in his sight (ringsUp.ts, ENG-W6A)
  (beats) => (beats.some((b) => b.lunch?.length || b.sits?.length) ? BASKET_MOMENTS : []), (beats) => (beats.some((b) => b.naps?.some((q) => q.petal)) ? [NAP_PETAL] : []), // in a basket, looked at, caught ... (basketRow.ts, ENG-W6BASKET)
  (beats) => (beats.some((b) => b.theV?.length) ? Object.values(V_MOMENTS) : []), // the V: seen, short of him, eating, the burp (theV.ts, ENG-W6A)
  (beats) => [...tideMomentNames(beats.flatMap((b) => b.tides ?? [])), ...beats.flatMap((b) => (b.wheels ?? []).map((w) => wheelTurned(w.id)))], // a water sets off, and rests: 'tide:<id>:0', 'tide:<id>:0:rest' (tide.ts, ENG-W6TIDE)
  () => LESSON_IDS.map(lessonMoment), // a general lesson taught here (lessons.ts)
  stoneMoments, // a stone he stood on comes out again over his head: 'stones:again:<floor>' (climbStones.ts, DIRECT-52)
  roofMomentNames, // a roof leaf open, shut, stuck, the whole roof open (roofLeaf.ts, ENG-W6LEAF)
  (beats) => (beats.some((b) => b.sentries?.length) ? ['sentry:goodbye', ...beats.flatMap((b) => b.sentries ?? []).flatMap((q) => (q.id ? ['awake', 'thanked', 'gift', ...(q.comes ? ['late'] : [])].map((w) => `sentry:${w}:${q.id}`) : [])), ...beats.flatMap((b) => (b.heavy ? [b] : [])).map((_, i) => `heavy:open:${i + 1}`)] : []), // a sentry up, thanked, his present had, their mosses; the doors, by x (ENG-W7SENTRY)
  (beats) => beats.flatMap((b) => b.flips ?? []).map((_, i) => `flips:${i + 1}`), // the crust: a wall all black (flipStep.ts, ENG-W5H)
  (beats) => (beats.some((b) => b.slabs?.length) ? ['slabs:all', ...beats.flatMap((b) => b.slabs ?? []).map((_, i) => `slab:${i + 1}`)] : []), // the stones with a letter (slabRow.ts, ENG-W7SENTRY)
  (beats) => beats.flatMap((b) => b.helps ?? []).map((_, i) => `help:${i + 1}`), // a slab that comes for whoever falls again (helpSlab.ts, ENG-W7SENTRY)
  (beats) => beats.flatMap((b) => b.heads ?? []).flatMap((h) => [HEAD_MOMENTS.heard, HEAD_MOMENTS.wrong, ...(h.second ? [HEAD_MOMENTS.met, HEAD_MOMENTS.one, HEAD_MOMENTS.missed] : []), ...h.path.filter((f) => f.land).map((_, i) => headOpens(i))]), // the rolling heads (headMoments.ts, ENG-W7HEAD)
  mudMoments, jackMoments, bellMoments, dotMoments, // mud dug through, what it held taken; the jackfruit gone, and come down (softMud.ts, jackfruit.ts, ENG-W6MUD)
  (beats) => (beats.some((b) => b.chairWalls?.some((r) => r.mode === 'asks')) ? Object.values(CHAIR_MOMENTS) : []), // (ENG-W6LIGHTS)
  (beats) => (beats.some((b) => b.hot) ? Object.values(HEAT_MOMENTS) : []), // he has sat down in the heat; something cool ended it (heatGround.ts, ENG-W9HEAT)
  (beats) => (beats.some((b) => b.coat) ? Object.values(COAT_MOMENTS) : []), // a coat of mud on, taken, somebody sleeps in it (mudCoat.ts, ENG-W9HEAT)
  (beats) => (beats.some((b) => b.rises?.length) ? Object.values(RISE_MOMENTS) : []), // a hole knocked, the heat floats him, throws him (riseHeat.ts, ENG-W5G)
  (beats) => (beats.some((b) => b.hot?.length) ? Object.values(HEAT_MOMENTS) : []), // he has sat down in the heat; something cool ended it (heatGround.ts, ENG-W9HEAT)
  wordMoments, // a lit word has lit (litWord.ts, ENG-W6HERD)
  (beats) => beats.flatMap((b) => (b.rollers ?? []).flatMap((r) => (r.edges?.arms ? [wordLit(r.edges.arms.word)] : []))), // the arms have said theirs (stoneArms.ts, ENG-W6HERD)
  sleeperMoments, // the sleeping stones: leaned on from the other side; a whole laugh is over (roller.ts)
  (beats) => (beats.some((b) => b.dug) ? Object.values(DUG_MOMENTS) : []), (beats) => (beats.some((b) => b.pictures?.some((q) => q.kind.startsWith('dig'))) ? [DIG_HELD] : []), (beats) => beats.flatMap((b) => b.faces ?? []).map((_, i) => faceTop(i)), // the hall he dug has fallen; he held a stone up and let go; a face's stone is up (dugHall.ts, pictures/dig.ts, faceStone.ts, ENG-W7DIG)
  (beats) => [...(beats.some((b) => b.tapCoals?.length) ? Object.values(TAP_MOMENTS) : []), ...(beats.some((b) => b.lampRoad) ? Object.values(ROAD_MOMENTS) : []), ...(beats.some((b) => b.emberBranch) ? Object.values(BRANCH_MOMENTS) : []), ...(beats.some((b) => b.sticks?.length) ? Object.values(STICK_MOMENTS) : [])], // (ENG-W9FIRE)
  (beats) => (beats.some((b) => b.nightTree) ? Object.values(TREE_MOMENTS) : []), // the tree that won't go to bed (ENG-W6LIGHTS)
  (beats) => (beats.some((b) => b.ceilings?.length) ? Object.values(CEILING_MOMENTS) : []), (beats) => beats.flatMap((b) => b.pictures ?? []).map((_, i) => pictureOpens(i)), // a roof he knocks on: knocked, cracked, down (pieces/ceilingPiece.ts); he is in a carving (pieces/picturePiece.ts, ENG-W7DIG)
  (beats) => waysMoments(beats.flatMap((b) => b.twoWays ?? [])), // (twoWays.ts, ENG-W6MUD)
  (beats) => neighbourMoments(beats), // the neighbours have yawned; the herd sets off, he is over it (neighbours.ts, ENG-W6HERD)
];

export interface Say { x: number; text: string; /** this line is his first meeting with an animal the game has not shown before (handMadePace.test.ts asks for one, ENG-W6MUD): its kind, as `animals` names it */ meets?: string; /** a water line (ENG-SWIM) or a Claw line (ENG-W6CLAW): it goes once he has done this, and is never said if he did it before (StageHint.does) */ does?: 'swim' | 'dive' | 'leap' | ClawMove | /* [ENG-W6BASKET] in a basket; sat out a look; out and into the next one; on down the line */ 'hide' | 'still' | 'over' | 'line'; /** a stage's own teach line */ teach?: true; /** the thing it teaches (StageHint.thing: a dotTips.ts FIRST_OF thing, 'chimes'): said once per save on Tips, whichever line comes first */ thing?: string; /** a lesson he needs to pass: a must on every help setting (protoStage.ts StageHint.warn) */ warn?: true; /** a story line, by its speaker ('Butler': the card points at the butler nearest on the screen; none there, it is not said: speaker.ts) */ story?: SayWho; /** only while his feet are in this band of height */ band?: readonly [number, number]; /** and only while he is WEST of this x too (StageHint.beforeX): a line met going west on a loop waits for him there, never fires at a start east of it. Never under `x` */ beforeX?: number; /** a line about one place (a wide gap): it goes, up or waiting, once he stands on the ground EAST of this x (StageHint.passX). Past `x`, and never short of `beforeX` */ passX?: number; /** it waits for this MOMENT too (engine.ts moments; StageHint.on): one this level's rows publish (wantPlay.ts wantMomentNames: `want:<id>:calm`, `want:<id>:collar` ...; the other pieces': MOMENT_NAMERS), its `x` a floor. Checked: a name no row here publishes is an error */ on?: string; /** A HINT AFTER A WHILE (waitLine.ts): said once he has been this many seconds in its place, x to beforeX (added up, however he moves there) ... */ after?: number; /** ... and never once this moment has come (a name as `on`'s) */ unless?: string; /** as it is said the picture goes over to this place for a moment (SAY_LOOK; ENG-W7DIG) */ look?: readonly [number, number]; /** the wants (ids) this line is ABOUT (GuideLine.about): it is done, up or waiting, when one is calmed. Only when the level says so; checked against this level's want ids */ about?: readonly string[] }

/** a beat as the feast lays it, and as the rude pieces do: each with its own kind of cloth */
const groundCloths = (b: Beat): FeastBeat => ({ ...b, cloths: b.cloths?.flatMap((c) => ('y' in c ? [c] : [])) });
const longCloths = <B extends Beat>(b: B): B & RudeBeat => ({ ...b, cloths: b.cloths?.flatMap((c) => ('floor' in c ? [c] : [])) }) as B & RudeBeat;

/** one beat of the level: its name, its stretch, and everything that stands in it */
export interface Beat extends Omit<FeastBeat, 'cloths'>, Omit<RudeBeat, 'cloths'> { // (ENG-W5D: w5Feast.ts; ENG-W5G: w5RudeLay.ts)
  /** CLOTHS, two kinds under one name (ENG-W5JOIN: both lanes chose it, and both levels' rows stand), told apart by their height's name:
   *  `{ x0, x1, y, cake? }` is TABLECLOTH GROUND, a hard floor at `y` (5-3; w5Feast.ts); `{ x0, x1, floor, id?, low? }` is a LONG CLOTH on the
   *  floor at `floor`, a table he ducks and creeps under (5-6; w5RudeLay.ts). See groundCloths, longCloths */
  cloths?: Array<NonNullable<FeastBeat['cloths']>[number] | NonNullable<RudeBeat['cloths']>[number]>;
  name: string; x0: number; x1: number;
  /** what a fall inside this beat's stretch costs, where it is not the level's (DirectLayout.fall) */
  fall?: FallPrice;
  floors?: Floor[]; roots?: Root[]; climbs?: Climb[]; dark?: Dark[]; animals?: Prowler[]; ferns?: Spot[]; flags?: Array<Spot & { /** its piece draws it, when it is there to see (ENG-W6LEAF) */ own?: true; /** [ENG-W6TIDE] over open water: whoever passes in the water under it has it too, at any depth, swimming or standing on something there. Dry, only from beside it */ swim?: true }>; hearts?: Spot[];
  /** A THING CARRIED TO A WANT (ENG-39B B2; 3-9's pangolin pup carried down to its mum): the thing (`item`, the puzzle kit's: picked up
   *  with a tap, carried, his hands full: no jump) lies at `at`; the want whose id is `id` takes it at `to` (a kept trader, PieceSpec
   *  trader.keep: its body is the cast's, so the trader moves with it, KitPlay.moveTrader). Laid as a kit room x0..x1 whose ground is every
   *  floor inside it. Checked: `at` and `to` on floors, both inside x0..x1 */
  gives?: Array<{ id: string; item: ItemVariant; at: Spot; to: Spot; x0: number; x1: number }>;
  /** little ones he LEADS home at their own pace (lead.ts; 3-9's blind salamander, ENG-39B B3): one per row, its id its want's id.
   *  Checked: it waits on a floor, its home 200 px or more away, and the walk between never steps more than LEAD.step (leadFaults) */
  leads?: LeadRow[];
  /** SPORE PUFFS (zones.ts 'spore', the engine's own clouds; ENG-39B B3): a cloud over x0..x1 on a floor, on its clock (period, then its
   *  warn and its active seconds at the cycle's end; offset staggers). Pokey grows drowsy in it; a led little one dozes in it. Checked:
   *  on a floor, the clock's warn and active inside its period */
  spores?: Array<{ x0: number; x1: number; floor: number; period: number; warn: number; active: number; offset?: number }>;
  /** petals in a row on a floor: the first one's x, how many, how far apart */
  petals?: Array<Spot & { n: number; apart?: number; /** its piece draws it (types.ts Collectible.own) */ own?: true }>;
  /** STAND-TO-FIND (World 5, ENG-W5A; w5Kit.ts FindStump, w5Play.ts): a bare stump with a sparkle on a floor at x; stand still against it
   *  about a second and its hidden petal pops out. Bark only: never laid over soft ground (stumpFaults). A secret, never the way on */
  stumps?: Array<Spot & { id?: string }>;
  /** THE POLITE TEA TROLLEY (World 5, ENG-W5B; w5Kit.ts Trolley/stepTrolley, w5Play.ts): it rolls to and fro on the floor at `floor`, its
   *  body between x0 and x1, and goes HOME into a hedge gap at one end (`home`; default: the end away from the spawn). Checked by
   *  trolleyFaults: bark under it all and beyond each end, long enough, clear over its top, no flag in its way, home away from the spawn */
  trolleys?: Array<{ x0: number; x1: number; floor: number; home?: 'left' | 'right'; start?: number; id?: string; /** ENG-W5G: its stretch crosses ONE gap on two silk threads, and he rides its tray over. 'only': the ride IS the way (no jump clears the gap: RAIL.only) */ rail?: true | 'only' }>;
  /** HOP PROPS (World 5, ENG-W5B; w5Kit.ts HOP_PROP): a fallen orchid pot, a rolled rug (SOFT), a teacup on its side, its middle at x on
   *  the floor at `floor`; each a block to the bed. Checked by propFaults: never higher than a plain hop clears, wholly on one floor, in
   *  no other piece */
  props?: Array<{ kind: HopPropKind; x: number; floor: number; flip?: true; /** a cup only: it rocks once as he lands on it (w5Kit.ts cupRock; the drawing's alone, ENG-W5T) */ rocks?: true }>;
  /** SOFT BEDS (World 5, ENG-W5B; w5Kit.ts SOFT_BED, the painted bolsters and moss beds): soft ground lying on the floor at `floor`, its
   *  middle at x, at the painted size (`take` 'A' or 'B'; default by x); a soft step he walks or hops onto (stopped on it he sits). Checked
   *  by propFaults as a prop is */
  softBeds?: Array<{ kind: SoftBedKind; x: number; floor: number; take?: 'A' | 'B' }>;
  /** SHY ORCHIDS (World 5, ENG-W5B; w5Kit.ts SHY, stepShy): roadside orchids that close as he passes and open again behind him; dressing,
   *  never a floor or a cost; each stands on a floor at its x (shyFaults). `opens`: this one opens again that far behind him (px, 40 to 220;
   *  220 without it), and pops open: 60 to 100 where he should see it, upright shows about 125 behind him */
  shyOrchids?: Array<{ x: number; floor: number; w?: number; opens?: number }>;
  /** MEECA'S CARVING on a trunk (World 5, ENG-W5B; w5Kit.ts Carving): `warn` names which warning (meecaLines.ts MEECA_WARNINGS id); its
   *  letters are the ones the player cut (meecaCarved.ts), read as the stage starts */
  carvings?: Array<{ x: number; floor: number; warn: string; size?: number }>;
  /** A FIGURE IN THE SCENE (figures.ts, ENG-W5T): somebody painted, standing on `floor` at x, scenery only: nothing to touch, behind Pokey */
  figures?: FigureRow[];
  /** THE SET TABLE with its card (World 5, ENG-W5B; w5Kit.ts TeaTable): the card says this row's line when he comes near (w5Play.ts) */
  tables?: Array<{ x: number; floor: number; card: string }>;
  /** A BOUNCE BLOOM (ENG-W5B): the engine's bouncy platform (drawn as its world's bounce cap: World 5's cap-w5), its middle at x, its top
   *  at y (over a pond: a gap with the stage's water, DirectLayout.waterY) */
  blooms?: Array<{ x: number; y: number; w?: number }>;
  /** THE FIREFLY (World 5, ENG-W5B; w5Kit.ts FIREFLY): Flicker flies once, small, at the screen's left edge when he first reaches x; no
   *  touch, no cost. One a level */
  firefly?: { x: number; /** (ENG-LIGHT) and not before this moment of the level's light */ when?: LightMoment };
  // ── ENG-W5C ── (5-2; the rules: w5Chairs.ts; checked by its chairFaults, diningFaults and lay.ts's bloomFaults)
  /** THE POLITE CHAIRS on the hard floor at `floor`, their bodies never leaving x0..x1: a chair at each `at` (its middle), beside the path
   *  till he dawdles past it (`lane`: on the road from the start, its seat opening that way). `still`: it never moves or bows, the same picture as one that does (on
   *  the road: `lane`, 'left' by default). `bow: false`: it moves but never bows as he passes. `ladder`: the stretch ends under a ledge
   *  (its face at `x`, its top at `floor`) and a chair that follows him there stops as a step up to it (`say` after a wait, `thanks` as he
   *  steps up). `carry`: once he is sat it hops back with him to where it started and tips him out there (Normal). `lip`: one chair on the
   *  ledge OVER a ladder, its seat (`lane`) toward the edge, x0 (or x1) that edge: from below he keeps it still by facing it; his back turned, it
   *  creeps to the edge, and its seat tosses him back down (`say`: Dot's line the first time). `card`: the last chair bows and holds out this card */
  chairs?: Array<{ x0: number; x1: number; floor: number; at: number[]; lane?: 'left' | 'right'; still?: true; bow?: false; carry?: true; lip?: true; say?: string; ladder?: { x: number; floor: number; say?: string; thanks?: string }; card?: string; id?: string }>;
  /** THE DINING ROOM: a tabletop x0..x1 or a carved wooden back (its middle `x`), hard, at height 1, 2 or 3 (DINING.tops); a soft trap seat
   *  (its middle `x`) between two backs */
  dining?: Array<{ kind: 'table'; x0: number; x1: number; floor: number; tier: DiningTier } | { kind: 'back'; x: number; floor: number; tier: DiningTier } | { kind: 'seat'; x: number; floor: number }>;
  /** A CUSHION BOUNCE: a bloom (Beat.blooms, its rules) with a cushion's look; never soft */
  cushions?: Array<{ x: number; y: number; w?: number }>;
  // (ENG-W5E, 5-4's musical web; the rules, the numbers and the faults: w5Pads.ts)
  /** LEAF PADS that open in a tune, in the order he walks them: 2 to 6, each its middle, top and note (0 to 9 up the web's five-note ladder; a higher pad
   *  never a lower note), `with` the one before (two at once). `echo`: another group's tune the other way round. `ring`: asleep until its silk
   *  line is pulled */
  pads?: import('../w5Pads.ts').PadRow[];
  /** SILK LINES: each holds him a moment, stretches and lets go; a floor close under it, no liana within SILK.apart */
  silkLines?: import('../w5Pads.ts').SilkRow[];
  /** THE SPIDER WHO BOWS, once, over quiet bark. One a level */
  bow?: import('../w5Pads.ts').BowRow;
  // [ENG-W5F: 5-5's pieces, src/game/w5Dare.ts; run by pieces/darePiece.ts; checked and laid by layDare]
  /** GOLDEN ORCHID POSTS: a rest that saves him, whose orchid he may pick (a crouch held there) and lose the rest; `wilted`: a rest that
   *  sleeps until he plants one back */
  posts?: PostRow[];
  /** TEAPOT STEAM: a giant teapot whose steam lifts an open leaf: steady, or breathing (`breath`) */
  steam?: SteamRow[];
  /** A BASKET ROW: hanging orchid baskets as small hard landings between glides, from a ledge's lip to the next ledge's */
  basketRows?: BasketRow[];
  // [/ENG-W5F]
  /** (ENG-LIGHT) LAMPS, LANTERNS AND CANDLES (World 5; w5LightRow.ts LIGHT_KIND): one stands on the floor at `floor` at x, or `up` px over it on a
   *  table or a post; it lights what is near as the level's light darkens. Dressing: never a floor, never a cost. Only on a level with a `light` row */
  lights?: Array<{ kind: LightKind; x: number; floor: number; up?: number }>;
  /** A QUIET PLACE (quietPlace.ts; ENG-W5E): from x0 to x1 the level's music sinks away over 2 s and the forest's sounds stay; `line` (audio/phrases.ts:
   *  'lullaby.thorn' ...) plays alone, soft, once, as he reaches `at` (default the middle) or once the moment `on` has come. At least 640 across */
  quiet?: import('../quietPlace.ts').QuietRow[];
  /** a quiet moment lies in this beat: no first-time lesson is said while he is in it. It comes at the next chance after it, or never (engine.ts lessonTick; ENG-W6A, for 7-3's ten chairs) */
  lessonsWait?: true;
  // ── ENG-W5H ──
  /** MOONFLOWERS and their LIGHT AND SHADE STEPS (World 5; w5Moon.ts MoonRow): each flower's foot, its phase in the one breath, its steps;
   *  `dark` the one the firefly lights, `follow` the great one whose light walks on with him. Checked by moonFaults */
  moons?: MoonRow[];
  /** ONE-SCREEN ROOMS (World 5; w5Rooms.ts RoomRow): a miss puts him back at the room's door at once, nothing lost. Checked by roomFaults */
  rooms?: RoomRow[];
  /** where every try of the rooms runs at once (w5Rooms.ts CrowdRow), once, as he first reaches x. One a level */
  crowd?: CrowdRow;
  // ── /ENG-W5H ──
  /** [ENG-W5F] ONE DOOR FOR SEVERAL ROOMS: this golden orchid post picked, a miss in any of these rooms sets him at the first one's door;
   *  kept, each keeps its own (w5Rooms.ts SharedDoorRow). Checked by roomFaults */
  sharedDoor?: SharedDoorRow;
  says?: Say[];
  /** water under these stretches that costs nothing: a splash, and back on the ground at `back` */
  softWater?: Array<{ x0: number; x1: number; back: Spot }>;
  /** CLAW ROOTS (clawRoot.ts, ENG-W6CLAW): a floor he may roll under, catch out of the air and go round an end of, each only as its row says */
  clawRoots?: ClawRootRow[];
  /** STILTS (clawRoot.ts, ENG-W6CLAW): great upright roots behind him, solid nowhere, from `top` down to the lowest ground or water under them; a claw root `grows` out of one */
  stiltRoots?: StiltRow[];
  /** OPEN WATER (openWater.ts, ENG-SWIM): clear, to swim in, or gray, a life; mud that turns a clear one gray; petals along a swim.
   *  Checked (waterFaults): banks and a bed, a way out at each end, never clear meeting gray, mud slower than he swims */
  water?: OpenWaterRow[];
  /** A CHANNEL IN THE AIR (trough.ts, ENG-W6A): from one row its two walls (30 px, outside x0 and x1), its floor 200 px under the rim `y`, clear water 16 px under the rim, all in old
   *  planks, on posts down to the ground. Lay no floor and no water for it yourself; what hangs into it and stands in it is yours */
  troughs?: TroughRow[];
  /** RINGS, THEN UP (ringsUp.ts, ENG-W6A): on gray water, rings for about a second, then a spear, an otter or a fish straight up at that place. Checked
   *  (ringsFaults): gray under it, time to cross, a dry place to read it from on an upright phone, never two warnings on one spot */
  rings?: RingsRow[];
  /** A RAFT THAT RISES IN A TANK (tank.ts, ENG-W6TIDE): he steps on, a gate shuts behind him, water lifts him to the rim; off it, it sinks again. Checked (tankFaults) */
  tanks?: TankRow[];
  /** THORNS on the bottom of a gap (thornBed.ts, ENG-W6TIDE): what a drop costs, once, and back on the ledge; water over them and he swims across. Checked (thornFaults) */
  thorns?: ThornRow[];
  /** FIREFLIES AND THE POD-LANTERNS (fireflies.ts, ENG-W6LIGHTS): how dark the beat is, bunches that scatter at a touch and come home to a still sloth,
   *  lanterns he calls Flicker into by standing still, Flicker going first, and the place they settle on him. Checked (firefliesFaults) */
  fireflies?: FirefliesRow;
  /** THE NIGHT over the beat (fireflies.ts, ENG-W6LIGHTS): one row, how dark it is with every firefly at home */
  nights?: NightRow[];
  /** TWO IN ONE BASKET (basketRow.ts, ENG-W6BASKET): a stretch the otters watch by turns, its open baskets, and its queue for the spear. Checked
   *  (basketFaults): hidden before the first look, somebody he can see, out and into the next one between two looks, one clock for "freeze" and "move" */
  lunch?: LunchRow[];
  /** THE OTTER WHO SITS (ENG-W6BASKET): up through rings and down ON a stump, embarrassed; then he flops off. He hurts nobody */
  sits?: SitRow[];
  /** AN OTTER ASLEEP ON HIS BACK on clear water, a clam on his chest (ENG-W6BASKET). A picture: he hurts nobody, and is no floor */
  naps?: NapRow[];
  /** THE V (theV.ts, ENG-W6A): somebody strolling along under him in a stretch of gray, poking a spear up; fruit to feed him, mud he cannot get into.
   *  Checked (vFaults): bark wet or dry, room to step aside, a hang that is an inch out of reach or clear of it, never two warnings on one water */
  theV?: VRow[];
  /** THE HAND THAT DOES WHAT HE DID (World 7's boss, copyHand.ts, ENG-W7DIG): its room, its floor, where it lies at first, the vine. One on a level. Checked */
  copies?: CopyRow;
  /** MATT'S SLIDE (7-4, w7Slide.ts; ENG-W5D): where the hall's floor breaks under him, where he comes out of the chute, and the flag that is his from there. The piece of floor
   *  that breaks is this row's own; the slide between is not the level's. In the hall's beat; one on a level. Checked (slideFaults) */
  slide?: SlideRow;
  /** THE ONE BEHIND HIM (World 9, behindHim.ts, ENG-W5D): the knots he ties, the lanterns only what follows him lights, the gates that stand open while those burn. A gate's
   *  solid is this row's own. One on a level. Checked (behindFaults) */
  behind?: BehindRow;
  /** A THING IN EACH HAND (World 9, twoHands.ts, ENG-W5D): the things, the shapes in the dust that are the locks, the doors, cracks a thing falls down. A door's solid is this row's own.
   *  One in a beat; the next one says where it begins (`from`). Checked (hoardFaults) */
  hoard?: HoardRow;
  /** SOMEBODY WHO KNOCKS (World 9, visit.ts, ENG-W5D): a door with no lock that opens to an empty hand, the page under it, a table for two. The door's solid is this row's own. One on a level. Checked (visitFaults) */
  visit?: VisitRow;
  /** THE RUNE ONLY HE CAN BREAK (7-10, golemFight.ts, DIRECT-65): in the same beat as `copies`. The wall it is in, how high, and the slab that saves him once. Checked */
  fight?: import('../golemFight.ts').FightRow;
  /** THE HALL HE DUG (World 7, dugHall.ts, ENG-W6LIGHTS): a picture dug square by square, out in the hall at its true size, a square 320 by 140. `y` is the hall's
   *  floor (the top of row 1); its solid blocks are laid here, a bank at each side of it is the level's own. One on a level. Checked (dugFaults) */
  dug?: DugHall;
  // [ENG-W6MUD]
  /** SOFT MUD he digs through (softMud.ts): a wall or a mound he walks into, a plug in a floor he stands on and holds down. Three lumps, then open for good. Checked (mudFaults) */
  digs?: DigRow[];
  /** DOT'S PLACE while he is in a stretch (dotPlace.ts): how near she stays, or the places she goes first to. One row a stretch, none over another. Checked (dotFaults) */
  dot?: DotRow[];
  /** THE JACKFRUIT (jackfruit.ts): up off a springy root as he steps on it; down, whistling, as he comes. Checked (jackFaults) */
  jackfruit?: JackRow[];
  /** THE LUNCH BELL, far off, once, as he passes or once a moment has come; `birds`: the birds go quiet with it (lunchBell.ts). Checked (bellFaults) */
  bell?: BellRow;
  /** HIS FOOTPRINTS stay in this stretch, where he really stepped (footprints.ts). Checked (printFaults) */
  prints?: PrintRow[];
  // [/ENG-W6MUD]
  /** WATER TO A MARK (tide.ts, ENG-W6TIDE): a body of water that rises or sinks to a mark because he did something, and rests there; what floats on it.
   *  Checked (tideFaults) at every mark: a way out of it, no flag left under it, no float against a roof, nobody stranded as it sinks */
  tides?: TideRow[];
  /** WHEELS HE TURNS by pushing on against them, for good (wheels.ts, ENG-W6TIDE), the picture following each one's pipe once to what it changed; and the
   *  BUCKETS one sets going, up and up, never stopping. Checked (wheelFaults, bucketFaults) */
  wheels?: WheelRow[];
  buckets?: BucketRow[];
  /** ONE SLOW LOOK ALONG IT (lookAlong.ts, ENG-W6TIDE): as he stands at this flag the picture travels a stretch once and comes back; a tap or a step ends it.
   *  Checked (alongFaults): a flag or the start there, its speed, and never over 2.6 s there and back */
  lookAlong?: LookAlongRow[];
  /** THE ROOF LEAF (roofLeaf.ts, ENG-W6LEAF): a vine that folds a leaf in the roof open; its noon clears the gray under it. And WHO SITS IN THE DARK, seen when
   *  a light falls there. Checked (roofFaults): gray under it, his feet clear of water and floor, a vine he can take, a way out before a heavy one is shut */
  roofLeaves?: RoofLeafRow[];
  /** HIS TWO HANDS (hands.ts, ENG-W6LEAF): a wall he goes up by both thumbs, each one of his hands; one a stage */
  hands?: StageHands;
  /** TREES HE BENDS AND IS THROWN BY (bentTree.ts, ENG-STEPFOOT) */
  bentTrees?: import('../bentTree.ts').BentTreeRow[];
  inDark?: InDark[];
  // [ENG-W6HERD: neighbours.ts; run by pieces/neighboursPiece.ts]
  /** THE NEIGHBOURS: a manatee, her calf, turtles, a heron, caimans in this level's open water, whose backs he stands on: still, there and back, or a
   *  ride; how long each holds him; a caiman that yawns. Checked (neighbourFaults): in the water, a hop from the next thing, no wait over 5 s */
  neighbours?: NeighbourRow[];
  /** THE HERD: lines of big backs that stroll with him from bank to bank once he steps on the first, an arch to hang from between two lines. The far
   *  bank's lip and the arches are worked out: herdPlan(row, easy). Checked with the neighbours */
  herds?: HerdRow[];
  // [/ENG-W6HERD]
  /** a story find (finds.ts id): hidden by a fern unless it is a note or the snail, by its own kind (as every generated stage lays it).
   *  `plain` (ENG-W6LIGHTS): it lies in plain sight as itself, `floor` its foot, taken at a touch: for a place where he cannot crouch, the water above all */
  finds?: Array<Spot & { id: string; plain?: true; /** [ENG-W5F] its word rises this much higher (Collectible.wordUp) */ wordUp?: number }>;
  /** THE THORN GATE (secret.ts): the way out of the level into Thornbark's Hollow, one in the whole game and off the way: `x`, `floor` where it stands. He goes in by walking to it.
   *  It leaves the level, so a flag stands before it and nothing he must do lies past it. Checked: solid ground at `floor` under it, 60 px of it to each side, no flag on its own height nearer than 200 px */
  thornGate?: Spot;
  /** the giants that walk this beat (gait.ts): move while one walks, be still when it stops */
  giants?: Giant[];
  /** glowworm threads (thread.ts: a row's `climb` makes it a climb he takes like any vine) and the fuses that light them */
  threads?: Array<Omit<Thread, 'id' | 'vineId'>>;
  fuses?: Fuse[];
  /** amber eye pairs far back (eyes.ts): scenery, no hit box */
  eyes?: Array<Omit<EyePair, 'id'>>;
  /** frog lines (frogLine.ts): small frogs that hop a walker's prints on its footfalls; scenery, no hit box */
  frogLines?: Array<Omit<FrogLine, 'id'>>;
  /** walkers with no body (beatScript.ts): a footfall beat written from a script, for what is heard and not seen */
  walkers?: BeatScript[];
  /** ON THE STAGE BAR (barRows.ts; ENG-34A, the ONE CLOCK; the layout's `tempo` is needed for each): lianas that swing the bar, fitted
   *  to their neighbours here as the engine fits them; drips down a column onto the floor on a stage beat (a pod with no vine); lit caps,
   *  beat pads that keep the bar (never turned at a put-back); and listening ledges, where a phrase starts from (phrase.ts; a HUM thread's `note.phrase` names one, thread.ts) */
  lianas?: LianaRow[];
  drips?: DripRow[];
  caps?: CapRow[];
  /** (`putBack`: stretches ahead of the ledge where a put-back to it is the level's INTENT, phraseCheck.ts: a hazard there in its phrase's
   *  reach is meant to send him back to it; anywhere else ahead in that reach a hazard is refused) */
  ledges?: Array<ListeningLedge & { putBack?: PutBack[] }>;
  /** SOLDIERS' TAUT LINES (LineRow, ENG-44A P1): the ropes he hangs from and shimmies along over the white. A hanging line he swings on
   *  is a liana with `line` (Beat.lianas, on the bar) */
  lines?: LineRow[];
  /** HUNG PLATFORMS under the level's taut lines (HungRow, ENG-44A P4): a rest over the white */
  hung?: HungRow[];
  /** WINCHES on the level's taut lines (WinchRow, ENG-44A P2): the horn, then the line jerks and sags */
  winches?: WinchRow[];
  /** roof-rail hunters, each on its rail (RailRow) */
  rails?: RailRow[];
  /** a painted BACKDROP stood in the world behind everything he touches (backdrop.ts): its kind (the 'grotto', the fall home's tall shaft),
   *  the x of its middle and the floor line its pool stands on; checked (backdropFaults: in the world, a floor under its middle, no two
   *  overlapping) */
  backdrops?: Backdrop[];
  /** THE GREAT TREE'S LIMBS (limbLine.ts; DIRECT-57): what the `limb` floors are drawn as, and what holds the rest up */
  limbs?: Limb[];
  /** the HIDDEN DOOR to the glowing river, painted (pieces/riverDoorPiece.ts; doorArt.ts): the mouth's middle and floor, its tunnel wall's
   *  end (x), and the river's middle (x). Art only: what he walks on is the beat's floors, what wakes in the tunnel its dark's glows */
  riverDoors?: RiverDoor[];
  /** THE HUNTED GROUND (hush.ts, ENG-35G): LANTERNS (a glow hollow: a checkpoint, and a lure post a hunter that fears 'lantern' will not
   *  enter; Dot waits at the last one behind him), dry LEAVES along a floor (every step on them is a noise; creeping is quieter, standing
   *  silent) and moss CURTAINS (a cover on the floor, drawn in front of him: in one and still, he is hidden from every watcher) */
  lanterns?: Spot[];
  leaves?: Array<{ x0: number; x1: number; floor: number }>;
  curtains?: Spot[];
  /**
   * PEBBLES (the puzzle kit's pebble, puzzleKit.ts ITEM.pebble: picked up with a punch, carried, thrown; noisy where it lands, and the
   * cast hears that landing: engine.ts stepCast): a pile on a floor at `x`, `n` pebbles (default 1) out of it at once. It never runs out:
   * a thrown pebble rests on the floor and is picked up again anywhere in the pile's reach (PEBBLE_REACH either side), and one lost off
   * the floor comes back to the pile (the kit's source). `say`: Dot's line the first time he holds one here (the kit's RoomTips.hold).
   * Laid as a kit room with no way on to open (a pile is all it is). Checked: on a floor, n 1..3
   */
  pebbles?: Array<Spot & { n?: number; say?: string }>;
  /**
   * THE GLOW-BEAD (World 3, 3-8; puzzleKit.ts ITEM.bead): a thread drips one bead onto the floor at `drip` (the kit's source, a fall from
   * KIT.dropFrom over it). Carried it is dim (it lights nothing: a key, not a lantern); set down, thrown or landed, its light shows the
   * `ledges` (the kit's light-only ledge: `x` its middle, `y` its top, `w` wide), each solid only while a light finds it. Lost (a throw
   * that misses, a fall into a pit) it rolls back to his feet (BEAD.roll). The room runs from `x0` to `x1`, `up` px over the drip's floor
   * (default 420) and `down` px under it (default 200: a pit's floor); a bead may rest on any floor whose top is inside it, and on the
   * ledges. `say`: Dot's line the first time he holds it. `cradles` (ENG-38B, puzzleKit.ts 'cradle'): each a stone pot on a floor at
   * `x`; the bead set or thrown into it latches it for good, the kit's latching gate at `gate` (its door's foot on `gate.floor`, default
   * the cradle's floor; `h` its wall's height, default KIT.gateH) lifts, and the bead rolls home to his feet. The room's way on is its
   * last cradle's gate. `rolled`: Dot's line the first time a bead he threw is lost and rolls home (the kit's RoomTips.roll). Checked:
   * the drip on a floor, inside x0..x1, each ledge inside the room, each cradle and gate on a floor in it
   */
  beads?: Array<{ drip: Spot; x0: number; x1: number; up?: number; down?: number; ledges?: Array<{ x: number; y: number; w: number }>; say?: string; rolled?: string;
    cradles?: Array<Spot & { gate: { x: number; floor?: number; h?: number } }> }>;
  /** DOT CARRIES THE LIGHT from x0 (to x1, default the world's end): a glowworm rides on her back and her light follows him (dotLamp.ts,
   *  pieces/lampPiece.ts); every hazard in it glows on its own or is in her full light 200 px before he reaches it (lampCheck.ts) */
  lamp?: { x0: number; x1?: number };
  /** STORY PANELS (stagePanel.ts, ENG-41A): at `x`, standing on the floor at `floor` (or holding a climb there, his feet at `floor`), play
   *  holds once while the panel's lines show (storyStage.ts STAGE_PANELS, by `id`). Checked (panelFaults): a panel that exists, laid once,
   *  on firm ground or a climb, with no foe's way or falling rock near it */
  panels?: Array<{ id: string; x: number; floor: number }>;
  /**
   * FALLING ROCKS (World 4's loose rock, rockfall.ts RockDrop; drawn with its shadow and grit, w4Grit.ts drawRockFx; ENG-41A P5): a drop
   * point at `x` lets go of a rock from `top` (default ROCK_ROW.top over the floor: high above) onto the floor at `floor`, every `every` s,
   * its shadow on the face (grit trickling, `air`: no ground under it) `warn` s first, `offset` s into its cycle. `say`: Dot's line when
   * the first one warns near him (w4Play.ts rockTip; the level's words). Checked: its cycle fits (rockFits), a floor under it (not
   * `air`), and its column clear: no shelf between `top` and its floor across it (a shelf over the column is an OVERHANG, the shelter he
   * waits under, and a rock never falls there)
   */
  /** DOT ON HIS CLAW from x0 (to x1, default the world's end): she hangs on to his front claw (clawHold.ts, pieces/clawPiece.ts) */
  claw?: { x0: number; x1?: number };
  /** THE HORN FAR ABOVE (pieces/hornPiece.ts, ENG-41A P4): heard once a visit as he passes each x. No words, no hazard, no hold */
  horns?: Array<{ x: number }>;
  /** THE GORGE FACE (gorgeArt.ts 'face', ENG-41A): painted cliff rock tiled over x0..x1 from `top` down to `bottom` (default the world's
   *  foot), behind the ground and every platform. Checked: inside the world */
  face?: { x0: number; x1: number; top: number; bottom?: number };
  /** THE CUT LEDGE's LIP (gorgeArt.ts 'lip'): art only, drawn GORGE_ART.lip big with its left at `x` and its top at `y` (its dark underside
   *  the creep's ceiling); `flip`: its break at the left. On 4-1 EVERY overhang and ledge break is drawn with it, never the kit's floating
   *  plank (the lead, 12-12). Checked: inside the world, a width cropped, never stretched */
  lips?: Array<{ x: number; y: number; /** drawn this wide, cropped keeping its break (default the whole lip) */ w?: number; flip?: true }>;
  /** THE WHITE MIST (gorgeArt.ts 'mist'): its band from `top`, across x0..x1, solid white under it to the world's foot, drawn over the
   *  platforms and him (it hides what lies in it). Checked: inside the world */
  mist?: { x0: number; x1: number; top: number };
  /** SKY-TALL FALLS (pieces/fallsPiece.ts, ENG-42A; w4FallsArt.ts, falls.webp): painted falling water across x0..x1 from `top` (0 or
   *  under: from the sky) down to where it lands at `floor`, BEHIND the ground and every platform. Art only: it pushes nothing and folds
   *  no leaf. Checked: inside the world, top over floor */
  cascades?: Array<{ x0: number; x1: number; top: number; floor: number }>;
  /** A SPRAY LIFT (pieces/fallsPiece.ts, ENG-42A P3): spray rising off a fall's foot across x0..x1 from its `floor` up to `top`, laid as
   *  World 4's warm air (w4Play.ts Updraft): an open leaf in it is lifted to its top (engine.ts glideLift, a whole glide back), and the
   *  level check rides it (levelCheck.ts drafts: in from any ledge over its foot, out onto any ledge under its top). Drawn as the falls
   *  set's rising plume over the warm air's glow. Checked (sprayFaults): a floor under it, nothing solid in its column, its top over
   *  SPRAY_MIN of rise */
  sprays?: Array<{ x0: number; x1: number; top: number; floor: number }>;
  /** THE MOSS SLIDE (mossSlide.ts, pieces/mossPiece.ts; ENG-47A): wet-moss runs he slides down, the speed from the ground. Each a line of
   *  points (x rising), its joints rounded; its ends 'ground' (a floor meets it at that height) or 'lip' (it throws him); `lips` its inner
   *  joints that are lips (two roads). Checked (mossFaults): no stretch over MOSS.steepest, a floor at every ground end, no basin */
  moss?: import('../mossSlide.ts').MossRun[];
  /** ROCKS ACROSS A SLOPE (slideRocks.ts, ENG-47A piece 4): each over a moss run at x (its landing is the moss surface there), set off by
   *  him as he comes at it; `drop` how high over the surface it lets go. Checked: a moss run under it */
  slideRocks?: Array<{ x: number; drop?: number }>;
  /** THE LAST LIP (pieces/edgeExitPiece.ts, ENG-47A piece 6): the shrine at a sheer edge: x the edge, `floor` the floor ending there,
   *  `dir` the way off it, `drop` how far he sails down into the white. Checked: a floor ending at the edge that way, the drop inside the
   *  world, nothing under the sail, and a white (mist) under it lying within EDGE_EXIT.sink over the sail's end */
  edgeExit?: import('../pieces/edgeExitPiece.ts').EdgeExit;
  /** A GUST LANE and its CHIMES (World 4's wind, zones.ts 'wind', windPush; the chimes w4Kit.ts chimeLean, w4Play.ts; ENG-42A P4): wind
   *  blowing `dir` across x0..x1 over the floor at `floor`, on its own cycle (`period` s, `warn` s of the chimes swinging and ringing first,
   *  then `active` s of gust; defaults GUST), and a chime post at each x of `chimes` on that floor, swinging before every gust and leaning
   *  with it. Checked (gustFaults): at least one chime, each on a floor and at or before the lane in the wind's way, the cycle with a warn
   *  and a quiet spell */
  /** DOT SHOWS THE WAY OVER (pieces/showPiece.ts, ENG-42A P7): the first time he stands at `x` on its `floor` (each visit), she flies
   *  across to where he will land (`to`: x, and its floor), hovers there, and flies back. No words, no hold. Checked (showFaults): both
   *  ends on a floor, the landing in view of him (SHOW_REACH) */
  shows?: ShowSpot[];
  /** THE LOOK DOWN (pieces/lookDownPiece.ts; 4-9): a spot on a floor where, standing still, the view widens down to `down` (the white far
   *  below) for a moment; `say`, the level's line as it begins */
  looks?: import('../pieces/lookDownPiece.ts').LookRow[];
  /** THE DRIFTING FEATHER (pieces/featherPiece.ts, ENG-42A P1): as he passes `x` it lets go high over the near edge (`from`) and drifts
   *  down along the leaf's line to its landing (`to`: x, and that floor), where it lies for good. Scenery: no hit box, no words. Checked
   *  (featherFaults): the landing on a floor, `from` inside the world and well over the landing, and let go before he reaches `from` */
  feathers?: FeatherRow[];
  /** THE DIVE PASS (pieces/divePiece.ts, ENG-46A): the giant eagle's dive down her line on its own clock (the mist parts along it first,
   *  her body hurts only in it and never under a rock lip), and the wake of rising air behind her that lifts an open leaf while it blows;
   *  `once`: her great dive. Easy's softer numbers are laid here (diveEasy). The level check rides each wake as warm air (it blows again
   *  every cycle, and a great dive is whole again on a respawn). Checked (diveFaults): a tell of DIVE.tellMin s or more, a quiet spell, a
   *  wake that blows long enough to ride to its top, its column clear of every solid, all inside the world */
  dives?: DiveRow[];
  gusts?: Array<{ x0: number; x1: number; floor: number; dir: 1 | -1; chimes: number[]; /** the box's height over its floor (px; default GUST.up): the level check asks it to hold his jump from the lane's footing (levelCheck.ts) */ up?: number; force?: number; period?: number; warn?: number; active?: number; offset?: number }>;
  /** THE TUG: at `x` (the first loose rock), the first time he gets there, she pulls his claw toward `toward` (the overhang's middle),
   *  once. Checked (clawFaults): inside a claw stretch, a falling rock within 400 px, an overhang over `toward` */
  tug?: { x: number; toward: number };
  rocks?: Array<{ x: number; floor: number; top?: number; every: number; warn: number; offset?: number; air?: true; say?: string }>;
  /** THE GENERAL'S CAPUCHINS (direct/cliffKeep.ts, capuchin.ts, run by w4Play.ts; ENG-48A, 4-8), each in his collar: a `guard` paces
   *  its beat (x0..x1 on `floor`) and will not let him by; a gust knocks it over and it tumbles aside along its own ledge, then gets up.
   *  A `lookout` keeps the foot of its `stair` (a climb's x), watching x0..x1: unfed it will not let him up; seen in the open it bristles
   *  (twice as long on Easy), then screeches and shoos him back a step; a fruit knocked down near it draws it off to eat. Checked
   *  (cliffKeep.ts guardFaults, lookoutFaults) */
  monkeys?: MonkeyRow[];
  /** THE FLOOR NOTCHES (pieces/notchPiece.ts; ENG-48A, 4-8): a numeral I..V (`n`) carved in the rock beside the stair whose foot is at
   *  `x` on `floor`. Checked (cliffKeep.ts notchFaults): 1..5, each beside a climb from its floor, each higher than the one before */
  notches?: Notch[];
  /** FAR VIEWS (pieces/viewPiece.ts; ENG-48C, 4-8's end: her spire across the gap): a catalog painting (`art`) drawn behind the whole
   *  playfield with its own far parallax, its foot's middle at (x, y) when the camera looks straight at it, `scale` its size. Checked
   *  (viewPiece.ts viewFaults): its art in the catalog, some camera on the stage can show it, and whole in both shapes from its stand
   *  (`at`, default the exit) */
  views?: View[];
  /** FALLING VEILS (World 4's curtain of water over the path with a hollow behind it: waterfalls.ts Waterfall.veil; ENG-48A, 4-8 floor V):
   *  standing in one he is hidden from a lookout. Checked (cliffKeep.ts veilFaults) */
  veils?: VeilRow[];
  /** WINCH-GATES (pieces/gatePiece.ts; ENG-48A, 4-8 floor III, on 4-4's horn clock): a gate across the floor that lifts after the horn and
   *  never comes down on him. Checked (cliffKeep.ts gateFaults) on its setting */
  winchGates?: GateRow[];
  /** FRUIT TREES (w4Play.ts FruitTree; ENG-48A): a punch knocks the fruit down and a lookout in reach goes to eat it (cliffKeep.ts) */
  fruit?: FruitRow[];
  /**
   * PATIENCE SPOTS (patience.ts, ENG-43A; 4-3 Not in a Hurry): places he waits on, standing still. Each has an `id` (the level's own
   * name for it: what `shades` names), its stand x0..x1 on the floor at `floor`, and `fill`, the seconds of stillness it takes (Easy's
   * layout gives Easy's, faster). The kinds:
   *   frond  a curled fern at the stand's edge unrolls a leafy bridge `span` px across, its way `dir` (default +1), level with `floor`:
   *          it lands on a floor there. Once unrolled it stays
   *   bud    a bud whose pad is the stand (laid by the row: a thin floor at `floor`); open, it lifts him `rise` px (one storey) while he
   *          keeps still, stops where it is if he moves, never sinks, stays at the top. `rise` 0: it only opens: `exit` (the great bud
   *          before the shrine: the shrine is shut until it opens, and Dot says why, `say`, required) or `look` 'leaf' (Meeca's broad
   *          leaf: `say` is her note, required, read word for word as it opens)
   *   mist   the mist settles while he stands, and the ledges it hides (`hides`, laid by the row: x0..x1 at y) show; once settled it stays
   * `shades`: the ids of the spots this one shades once grown (a spot in shade no longer fills): the order matters. The level check proves
   * no order of growing strands him (puzzleCheck.ts patienceLocks). Checked (patienceFaults): every stand on a floor, a frond's bridge
   * landing on one, a bud's top over it and in the world, a great bud before the shrine with Dot's words, a leaf with its note, shades
   * that name spots of this level
   */
  patience?: PatienceRow[];
  /**
   * SEARCH FERNS (fernPiece.ts, ENG-36F): ferns that all look alike. `holds` 'thing': one of the stage's things in it (a hidden relic,
   * crouched for, counted by the relic_hunt goal; `thing` its name on its card), and it GLINTS while a light is on it; 'wrong': nothing,
   * its dew flashes once as a light comes over it, a crouch gives a leaf puff; 'rude': the same, and a sneeze puff. `say`: Dot's line at
   * the first crouch (a wrong or rude fern; the level's words). `door`: a 'thing' fern is a FERN DOOR: the hollow whose mouth (x0) is just
   * past it (FERN_DOOR.gap) opens once it is found. Checked: on a floor; a door's fern holds a thing and has its hollow
   */
  searchFerns?: Array<Spot & { holds: FernHolds; /** which of Grandma's things (its painted icon: fernPiece.ts THINGS) */ thing?: ThingId; /** its name, the level's words (the find's pop-up, the chip, the card) */ name?: string; say?: string; door?: true }>;
  /**
   * HOLLOWS (fernPiece.ts): a pocket room, x0..x1, its floor (a floor row lays the ground under it) and its ceiling `top`; the rock over it
   * is laid from `roof` (y) down to `top`. `way`: 'fern' (a fern door at x0: a search fern with `door` stands just before it) or 'curtain'
   * (a moss curtain row stands at its mouth: walk through). `shut`: a dead end (a rock wall at x1): an optional room. Its cover (the rock
   * face, or the dark behind the curtain) hides it from outside and fades as he goes in. Checked: a floor under it, room for him to stand
   * (FERN_DOOR.room), and its way in
   */
  hollows?: Array<{ x0: number; x1: number; floor: number; top: number; roof: number; way: 'fern' | 'curtain'; shut?: true; /** its painted back wall: 'grotto' the glowworm grotto (the last, biggest hollow); unset, the small hollow */ back?: 'grotto'; /** a curtain's hollow may face back the way he came (its mouth at x1: an optional room he turns back for); a fern door's mouth is x0 */ mouth?: 'left' | 'right' }>;  /**
   * LET-DOWN ROOTS (pieces/letDownPiece.ts, ENG-37A; 3-7): a root lies ROLLED at a roof ledge's lip (`x`, its line: 24 px off the ledge's
   * end, as a climb beside a cliff; `top` the ledge's top) with its KNOT at `knot` on a root of THIS beat. Crossing the knot while he hangs
   * from that root lets it down: a climb from `top` to `bottom` (the floor under it) from then on, kept after a respawn and on a flag
   * (the flags of every LATER beat count as past it). Checked: the knot on a root of this beat, top over bottom
   */
  letDowns?: Array<{ x: number; top: number; bottom: number; knot: number }>;
  /**
   * WANTS (the want kit, wants/types.ts WantRow; ENG-39A, 3-9): creatures that want something, given with one of his own moves. Each row
   * names its kind (wants/kinds.ts); a `hook` is laid as a bare root, an `opens` as a wall (WANT_WALL) that lifts when it is calmed, and
   * a kind with a body (the jaguar cub) as that animal, laid under its want (Enemy.kitWant). Checked: wantFaults (every calm test reachable)
   */
  wants?: WantRow[];
  /**
   * THE OUTFLOW PARADE (parade.ts ParadeRow; ENG-39C, 3-9 beats 1 and 10): little animals that run past him the other way, once he passes
   * the row's trigger (and, with `on`, only while that Wire is on: `want:<id>`, only the calmed ones). Scenery: no hit box, nothing
   * reads it. Checked: paradeFaults (its run inside the world, a speed, runners)
   */
  parades?: Array<Omit<ParadeRow, 'id'>>;
  /** THE PROWLER'S HALL MOUTH far back (parade.ts HallRow): the dark he walks into at the end; the level lays its eye pair (`eyes`) in it */
  halls?: HallRow[];
  /**
   * THE FRIENDS' CHIMNEY (friends.ts FriendsRow; ENG-39C, 3-9 beat 9): the shaft's rock, floors and climbs are the beat's own rows; this
   * row is what the friends lend when he reaches its `foot`, bottom to top: the pangolins' step, the bats' root, the salamander's light
   * and the ledge it makes. Checked: friendsFaults, THE SOFTLOCK GUARD (each piece's want is one the way requires before the foot)
   */
  friends?: FriendsRow;
  /**
   * STONES WITH A FACE (faceStone.ts FaceRow): one row is one face he asks by treading on it and the stone that answers a breath later,
   * itself or another. Its floors are the beat's own rows. Checked: faceFaults (ground under both, the answer in an upright view from the ask)
   */
  faces?: FaceRow[];
  /** (ENG-W6LEAF) VINES ROLLED UP IN STONE FISTS (fistVine.ts): he treads on the toe, and a breath later the vine comes down. Checked: fistFaults */
  fists?: FistVineRow[];
  /** (ENG-W6LEAF) GREEN WATER INSIDE AN OLD WALL (wallWater.ts): look only, behind every floor. Checked: wallWaterFaults */
  wallWater?: WallWaterRow[];
  /** (ENG-W6LEAF) THE STONES THAT CLIMB WITH HIM (climbStones.ts): one row a shaft: its walls, and its stones, each a list of places. Checked: climbFaults */
  climbStones?: ClimbRow[];
  /** (ENG-W6LEAF) THE NOSE THAT SNEEZES (sneeze.ts): a great face in the wall whose nose is a ledge; a breath after he treads on it he goes up. Checked: noseFaults */
  noses?: NoseRow[];
  /** (ENG-W9HEAT) HOT GROUND, and WHAT IS COOL on it (heatGround.ts): strips on top of the beat's floors, and leaves, rocks, clouds, wings and puddles; a leaf, a cloud or a wing may move. `hot: []`: none laid, other pieces bring the heat (HeatDoor). It costs
  /** (ENG-W9HEAT) HOT GROUND, and WHAT IS COOL on it (heatGround.ts): strips on top of the beat's floors, and leaves, rocks, clouds, wings and puddles; a leaf, a cloud or a wing may move. It costs
   *  him time, never a heart. Checked over the whole level: heatFaults (from every hot place a cool one is in an upright view, at any time) */
  hot?: HotRow[]; cools?: CoolRow[];
  /** (ENG-W9HEAT) THE COAT OF WET MUD (mudCoat.ts, 9-6): puddles he gets it from, and the humps in the ash who want it: who gets it sleeps, a step and a patch of shade. One a level. Checked: coatFaults */
  coat?: CoatRow;
  /** (ENG-W5G) A SHAFT OF THIN CRUSTS WITH HEAT UNDER THEM (riseHeat.ts), one a stage: each hole he knocks lets the heat in, and two in one line throw him. Its walls are the beat's own floors. Checked: riseFaults */
  rises?: RiseRow[];
  /** CRACKED TILES (crackTile.ts CrackRow): each holds 1.1 s from his first foot, then falls whole and lies where it lands; on a face it holds it down. `home` is where he
   *  makes them whole again (a flag). Checked: crackFaults (a floor under the whole of it, nothing in its way) */
  cracks?: CrackRow[];
  /** THE FIRST DOOR (greatDoor.ts): a great face in a wall, its toe the doorstep before it. Checked: greatDoorFaults */
  greatDoor?: GreatDoorRow;
  /** TWO BODIES waiting for their heads (twoBodies.ts, 7-4): side by side, an open hand each on the floor; both whole they hold out two palms, and then a green vine that he climbs himself. Their floor and
   *  the edge he goes out by are the beat's own floors; two petals on the vine come with them. One a level. Checked: twoBodiesFaults */
  twoBodies?: TwoBodiesRow;
  /** (a toy's stand-in for the heads that roll home to them: pieces/standInHeadsPiece.ts) */
  standInHeads?: StandInHead[];
  /** A ROOM SEEN WHOLE (pieces/wholePiece.ts): while he is in this box the view opens till all of it shows. Checked: wholeFaults (no bigger than a phone holds) */
  whole?: WholeRoom;
  /** THE GOLEM'S HALLS (hall.ts HallPlace): floors that are pieces of him, and the three stone sentries that walk after him; its walls, floors and passages are laid by its row */
  golemHalls?: HallPlace[];
  /** (8-2's toy, DIRECT-59) TWO WORLDS ON ONE TREE (dream.ts): the boughs he stands on awake, those he stands on asleep, and the blooms between them. One a level */
  dreams?: DreamRow;
  /** (8-10's toy, DIRECT-65) THE NIGHT-WING MONARCH (monarch.ts): the wood she comes to him in, its boughs and her perches; the floors themselves are the beat's own. Several in one level are her rounds, in their order (pieces/monarchNights.ts) */
  monarch?: import('../monarch.ts').MonarchRow;
  /** (ENG-W6HERD) A GUARDIAN MET, NOT FOUGHT (guardian.ts, pieces/guardianPiece.ts): his three rounds, words and end. One a level */
  guardian?: import('../guardian.ts').GuardianRow;
  /** (ENG-W6LEAF) FLOORS A MISS COSTS A HEART ON (missFall.ts): whoever comes down on one from a hold more than `from` px over it. Never on Easy. Checked: missFaults */
  missFloors?: MissFloorRow[];
  /** (ENG-W6LEAF) SMALL STONE BIRDS ASLEEP ON A PETAL (stoneBird.ts): he lands on the ledge, and a breath later it flies off with it. Lays the petal too. Checked: birdFaults */
  birds?: BirdRow[];
  /** (ENG-W6LEAF) THE GREAT STONE BIRD (greatBird.ts), one a stage: it sleeps on a gate, the level's exit in it; the goal met, he leaps to its feet and it carries him off, up or along a `way`. Checked: greatBirdFaults */
  greatBird?: GreatBirdRow;
  /** (ENG-W5E) the night monkeys who play catch with him (troop.ts; pieces/troopPiece.ts) */
  troop?: import('../troop.ts').TroopRow;
  /** (ENG-W5E) ... and then their babies want it, and he is the one who throws (babies.ts; pieces/babiesPiece.ts) */
  babies?: import('../babies.ts').BabiesRow;
  /** (ENG-W5E) who watches him come in, and the smallest one with her jar of light (smallest.ts; pieces/smallestPiece.ts) */
  smallest?: import('../smallest.ts').SmallestRow;
  /** WHAT STANDS FAR OFF (pieces/afarPiece.ts): 7-1's great face asleep in its tree, the window over the ring of chairs. Checked: afarFaults */
  afar?: Afar[];
  /** (ENG-W6LIGHTS) WALLS OF CHAIRS, and CHAIRS ALONE (chairWall.ts): a wall comes out in the order he filled its carving in (`from`: the PictureRow.id, laid before it).
   *  The floor at its foot, a sill between flights and the ledge at its top are the beat's own rows. Checked: chairWallFaults, loneChairFaults */
  chairWalls?: ChairWallRow[];
  loneChairs?: ChairRow[];
  /** (ENG-W6LIGHTS) a chair lying on its back on the floor: he pushes, nothing, and a breath later it gets up where he stood */
  fallenChairs?: FallenChairRow[];
  /** (ENG-W6LIGHTS) CEILINGS THAT STOP HIS HEAD (ceilingStone.ts): a row is one floor of heavy stones, 'Fpp': p plain, F a face that opens a breath after a knock or a tread, o a hole, c cracked: it comes down.
   *  Checked: ceilingFaults (a floor under every stone, a storey he can hop or one he can't, no other floor in it) */
  ceilings?: CeilingRow[];
  // [ENG-W9FIRE: World 9's fire]
  /** THE SLOW COAL HE TAPS BACK (tapCoal.ts): it is rolled up to him, he taps it home, it comes again. Checked: tapCoalFaults */
  tapCoals?: import('../tapCoal.ts').TapCoalRow[];
  /** FIRE ALONG A LINE (fireLine.ts): a coal level along a floor's top (low: hop, high: duck) or a branch's underside (`side: -1`, `y` the underside), set off by where he is. Checked: fireFaults */
  fires?: import('../fireLine.ts').FireRow[];
  /** THE LAMP ROAD (lampRoad.ts), once a level: dark, and each coal he lets by lights the lamp behind him and so the next piece of road. Checked: roadFaults */
  lampRoad?: import('../lampRoad.ts').LampRoadRow;
  /** THE BRANCH HAS KNEES (stickInsect.ts): which of the level's marked branches are stick insects, and their steps. Checked: stickFaults */
  sticks?: import('../stickInsect.ts').StickRow[];
  /** BRANCHES OVER THE FIRE (emberBranch.ts), once a level: embers along its marked branches (Beat.clawRoots, by their place in the level), black bark, the flame that drips. Checked: emberFaults */
  emberBranch?: import('../emberBranch.ts').EmberRow;
  // [/ENG-W9FIRE]
  /** (ENG-W6LIGHTS) PLAIN BEAMS THAT STOP HIS HEAD (beam.ts), of any width; `thick` 16 to 30 a beam, deeper the wall over a doorway. Checked: beamFaults (100 px of room under it, no other floor in it) */
  beams?: BeamRow[];
  /** (ENG-W6MUD) the old building behind a beam's walls (oldHouse.ts): looks only */
  houses?: HouseRow[];
  /** (ENG-W6LIGHTS) THE TREE THAT WON'T GO TO BED (nightTree.ts), one screen, one a level. Checked: treeFaults (both ends, a gap on every storey, a hollow each and one for him, 40 px on the lowest phone) */
  nightTree?: NightTreeRow;
  /** (DIRECT-68) HOME BY THE FLOWERS HE DID NOT PICK (homeFlowers.ts): roads out and back, one after the other. Checked: homeFaults */
  homeFlowers?: readonly HomeRow[];
  /** (DIRECT-64) THE BACK THAT TIPS (ferry.ts; 2-10): one a level. Checked: ferryFaults */
  ferry?: FerryRow;
  /** (ENG-W5T) THE HILL'S SHADOW that comes after him, and the great leaves that lie open in the sun (sunLeaves.ts), one a level */
  sun?: SunRow;
  /** (ENG-W6LIGHTS, a trial) GRANDMOTHER'S FOOTSTEPS with a little one on his back (tiptoe.ts), one screen, one a level. Checked: tipFaults */
  tiptoe?: TipRow;
  /** (ENG-SWIM) LET GO TO FALL, HOLD TO FLY (swoop.ts): a flight over the treetops, one a level. Checked: swoopFaults. Its first and last tree need a floor of their own */
  swoop?: SwoopRow;
  /** THE STONE SENTRIES (sentryMan.ts SentryRow; ENG-W7SENTRY): who sleeps where, how deep the dust on his feet is, who comes along. Checked: sentryFaults */
  sentries?: SentryRow[];
  /** WHOEVER WAKES COMES ALONG (heavyHall.ts HeavyRow; ENG-W7SENTRY): cracked tiles they are heavy on, a plate that wants two of them, a door that is a face. The floors, and the sand 90 px
   *  under each tile, are the beat's own rows. One a beat. Checked: heavyFaults */
  heavy?: HeavyRow;
  /** THE SENTRIES' OWN WAY ROUND (sentryMan.ts SentryWay; ENG-W7SENTRY): a small doorway in the wall at each end, too low for Pokey: they go in, and come out late on his far side. The floor
   *  between may be missing. Checked: wayFaults */
  ways?: SentryWay[];
  /** YOU GO ONE WAY, HE GOES THE OTHER (twoWays.ts, ENG-W6MUD): a tower with a wall down its middle, the stone sentry on the other side of it, his plates and Pokey's hatches, the
   *  stones Pokey knocks on. The walls, landings and ledges are the beat's own floors, a hole left for every hatch. Checked: waysFaults */
  twoWays?: WaysRow[];
  /** PRINTS OF STONE FEET in the dust (stonePrints.ts StonePrints; ENG-W6LEAF): one row a trail: the window he looked out of, and the way he went from there to where he stands now. Only to be
   *  read. Checked: stonePrintFaults */
  stonePrints?: StonePrints[];
  /** STONES WITH A LETTER (slabRow.ts SlabRow; ENG-W7SENTRY): set flush in the floor, 220 px wide; his step shakes the dust out of the letter. They never move. Checked: slabFaults */
  slabs?: SlabRow[];
  /** (ENG-W5H) THE CRUST (flipStep.ts): a wall of steps that flip as he lands, one flick one step; one row a wall, from the bottom up. Checked: flipFaults */
  flips?: FlipRow[];
  /** (ENG-W7SENTRY) A SLAB COMES OUT OF THE WALL over a hole, from its near lip, after his `after`-th fall into it, and stays till the level begins anew (helpSlab.ts). Checked: helpFaults */
  helps?: HelpRow[];
  /** (ENG-W6BASKET) "COME... WAIT!": little ones who do what his voice says (a tap), moths who fly to where Dot talks in her sleep (woodVoice.ts); one a level. Checked: woodFaults */
  woodVoice?: WoodRow;
  /** THE HEAD (headRoll.ts HeadRow; ENG-W7HEAD): the floors it goes down, each with its open end and its bar. The floors themselves are the beat's own rows. One a level. Checked: headFaults */
  heads?: HeadRow[];
  /** ROOMS OF STONES THAT SLEEP, AND ROLL WHILE HE LEANS (roller.ts RollerRow; ENG-W6HERD): one row is a room, its floors and its holes' floors the beat's own. Checked: rollerFaults */
  rollers?: RollerRow[];
  /** the great face after the last hall (brow.ts BrowPlace): kept level it sinks on to his body, he opens his eyes, and the level ends by itself (`endsSelf`) */
  golemBrow?: BrowPlace;
  /** [ENG-W6HERD] THE LIT WORD (litWord.ts): the great voice's one word, cut in a slab, dark till he is near or a moment has come; then lit for good. It gives `word:<word>` */
  words?: LitWordRow[];
  /** CARVED WALLS he goes into and plays (pieces/picturePiece.ts PictureRow): one row is a wall, its picture (pictures/kinds.ts) and the real
   *  stone that falls when it is done */
  pictures?: PictureRow[];
  /** CLIMBABLE NETS (net.ts, ENG-45A; 4-5): a surface held anywhere and climbed any way (direct/netLay.ts withNets) */
  nets?: import('./netLay.ts').NetRow[];
  /** DOT'S KNOTS that free a net of this beat tied up out of reach (w4Kit.ts DotKnot; netLay.ts KnotRow) */
  knots?: import('./netLay.ts').KnotRow[];
  /** SLITS torn in this beat's nets: he holds one open and Dot slips through to its far knot (w4Net.ts; netLay.ts SlitRow) */
  slits?: import('./netLay.ts').SlitRow[];
}
/** a fern door: its fern stands this far before the hollow's mouth (px; the fern overlaps the passage it hides, so he crouches beside it
 *  short of the door: FERN.reach), and a hollow is at least this tall inside (px: over his head with the kit's door, KIT.doorH) */
export const FERN_DOOR = { gap: 64, room: KIT.doorH + 24, wall: 40, clear: 16 } as const;
/* (`clear`: a door fern's thing stands this far before its closed gate's near side (px, about half a pickup): the gate is the painted
 *  rock with the hole (fernArt.ts drawHollowMouth, KIT.gateW wide, its far side the hollow's mouth), and the fern overlaps that rock, so
 *  its thing, laid at the fern, sat inside the gate (pickups.test.ts: no pickup is ever inside a solid; ENG-36R, the lead's ruling 12-10).
 *  The thing is placed clear of it, still in the fern's leaves, where he crouches against the closed rock and finds it) */

/** THE GLIDE-IN (World 5's arrival, ENG-W5B; the stage's `arrive`, engine.ts startArrive): he enters at `x`, `up` over the spawn's floor,
 *  on his leaf, falling at the leaf's own speed (glide.ts GLIDE.fallSpeed) and drifting right at World 4's gust lane's force (GUST.force),
 *  so he comes down `land` in from the left. The floor under it all is one bare bark floor with nothing laid near (arriveFaults) */
export const ARRIVE = { x: 40, up: 320, clear: 900 } as const;
/** a bounce bloom's width by default (px): the engine's bounce mushroom's (stageGenerator.ts, 70) */
export const BLOOM_W = 70;
/** where the glide-in sets him down (its middle x): from ARRIVE.x, drifting GUST.force while falling ARRIVE.up at GLIDE.fallSpeed */
export const arriveLand = (): number => Math.round(ARRIVE.x + (GUST.force * ARRIVE.up) / GLIDE.fallSpeed);

/**
 * The glide-in's faults (none: it may be laid). One floor of bare bark (solid, not soft, not crumbling, no gap) at the spawn's height runs
 * from the world's left edge to ARRIVE.clear past the landing; nothing else stands over it there (no other platform, enemy, hazard zone,
 * pickup to chase, soft, trolley or stump: nothing can hurt or pull on that screen) and the spawn is on it; and there is room overhead for
 * the glide (the world's top is above where he starts)
 */
export function arriveFaults(st: Pick<GeneratedStage, 'platforms' | 'enemies' | 'zones' | 'spawnX' | 'spawnY'> & { proto?: { w5?: { trolleys?: unknown[]; stumps?: Array<{ x: number }> } } }, start: { x: number; y: number }, land: number): string[] {
  const out: string[] = [];
  const x1 = land + ARRIVE.clear;
  const y = st.spawnY;
  const floor = st.platforms.find((q) => Math.abs(q.y - y) < 1 && q.x <= 0 && q.x + q.width >= x1);
  if (!floor) out.push(`the glide-in: no one floor at ${y} from the left edge to ${x1} (its landing and ${ARRIVE.clear} px past it)`);
  else if (floor.soft || floor.type !== 'solid' || floor.broken) out.push('the glide-in: its floor is not bare bark (soft, crumbling or moving)');
  const over = st.platforms.find((q) => q !== floor && q.x < x1 && q.x + q.width > 0 && q.y < y + 1 && !q.broken);
  if (over) out.push(`the glide-in: something stands on its screen (the platform at ${over.x},${over.y})`);
  const foe = st.enemies.find((e) => e.x < x1 + 200);
  if (foe) out.push(`the glide-in: a creature on its screen (at ${Math.round(foe.x)})`);
  const zone = (st.zones ?? []).find((z) => z.x0 < x1);
  if (zone) out.push(`the glide-in: a ${zone.kind} zone on its screen`);
  if (st.proto?.w5?.stumps?.some((s) => s.x < x1)) out.push('the glide-in: a stump on its screen');
  if (st.spawnX > x1 || st.spawnX < 0) out.push(`the glide-in: the spawn (${st.spawnX}) is not on its floor`);
  if (start.y < 60) out.push(`the glide-in: no room overhead (he would start at ${start.y})`);
  return out;
}

export interface DirectLayout {
  /** (ENG-W6LEAF) THE STICK HE BOUNCES ON (stick.ts): where the earth is soft, where the ground is hot, and the stand he takes it from */
  stick?: import('../stick.ts').StickRow;
  /** (ENG-W6MUD) every teaching line here says when he has done its thing (`unless` or `does`) and where the thing is, or the level is refused (teachLines.ts) */
  deeds?: true;
  /** (ENG-LIGHT) THE LIGHT BY HIS X (World 5; w5LightRow.ts, lightFaults): the first stop at 0; at a stop's x the light is its mood, and it
   *  arrives over the 1600 px of walking before it (`over`, never under 1200), after at least 400 px of the steady light before it */
  light?: LightStop[];
  /** the light goes by how high he has CLIMBED instead of by his x, for a road that folds back over itself: each stop's `x` is then px over the
   *  spawn's floor (w5LightRow.ts RISE: dusk, evening and moon only) */
  lightBy?: LightBy;
  /** UP IN THE CROWN (ENG-W5C; 5-7): from `from` px over the spawn's floor the forest floor behind fades to the view from up in the trees over
   *  the next `over` px (the world's crown strips, paintedBackdrops.ts w<world>crown-mid/near). Unset: as the stage's type has it */
  crown?: { from: number; over: number; /** the great trees do not thin out up there: they stand on out of the forest's tops, to the door */ trees?: boolean };
  /** (ENG-LIGHT) no painted ground over this level's drops: the mossy bank behind ends at each lip, and the mist lies at the tops of the boughs that hang over them, not
   *  down at the earth. Else the bank runs on at the height he stands at, like ground (scenery.ts setBankCuts, w5GapMist.ts BOUGHS) */
  boughMist?: true;
  /** LESSONS TAKEN AS KNOWN (World 5; w5Kit.ts W5_TEACH's names: `known: ['soft']`): Dot never says them on this level, the piece itself is
   *  as ever (5-8: "Soft makes you sleepy" came in the middle of a joke; ENG-W5D) */
  known?: Array<keyof typeof W5_TEACH>;
  /** THE GLIDE-IN: the stage opens with him gliding in on the wind (ARRIVE, arriveFaults; engine.ts startArrive) */
  arrive?: 'glide';
  /** the world's width and height (px). Every ground block is drawn down to the bottom of the world. The camera never looks past the
   *  world's top or bottom, so the height sets where a floor can sit on an upright screen (it frames his feet about 71% down) */
  width: number; height: number; spawn: Spot; exit: Spot;
  /** the STORM SKY behind everything he touches, its far lightning flashing (lineArt.ts drawStorm, pieces/linePiece.ts; 4-4): the
   *  'over the white' read, with the mist band under the lines */
  sky?: 'storm';
  /** a TURNING SPIRE (spire/spire.ts, 4-9): the stage is laid round it, flat in play and drawn round by the engine; its rings are the
   *  beats' floors, laid every turn (spire.ts unroll). Carried to the stage as it is (GeneratedStage.spire) */
  spire?: import('../spire/spire.ts').SpireSpec;
  /** little ones who walk in their sleep (sleepwalk.ts, run by pieces/sleepwalkPiece.ts; ENG-W6HERD, a gray toy of 8-7): carried to the stage as it is */
  sleepwalk?: import('../sleepwalk.ts').SleepRow;
  /** the water's surface under the floors (only where a beat leaves a gap) */
  waterY?: number;
  /** the stage's beats (clock.ts ClockDef): what a thread on a clock swings on */
  clocks?: import('../stageKit.types.ts').ClockDef[];
  /** the stage's tempo (tempo.ts; the ONE CLOCK): its bar and its ONE. With it the drum plays (engine.ts drumStep), every liana swings the
   *  bar, every clock is held to it, and the phrases count in it (phrase.ts) and its HUM threads are judged by it (thread.ts). A layout with none plays as it always did */
  tempo?: TempoSpec;
  /** the BORDER of the hunted ground (hush.ts): past this x (the way `dir` says, +1 by default) the hum and the glowworm light fade out
   *  and the picture cools; back over it, warm again */
  border?: { x: number; dir?: 1 | -1 };
  /** WHAT A FALL COSTS (fallPrice.ts, ENG-W5T): every drop of the level, off its bottom or into its water. 'heart': one heart and back on the
   *  ledge he left (Easy: nothing lost); 'rest': one heart and back at his last rest; 'life': a life. Unset: the world's own (World 5 'heart',
   *  Worlds 1 to 4 'life'). A beat's own `fall` wins over its stretch */
  fall?: FallPrice;
  /** put-backs at one piece before Dot says the move it asks (helpRung.ts; both settings). Unset: the world's own (fallPrice.ts WORLD_HELP_AT: World 5, 2),
   *  else 3 */
  helpAt?: number;
  /** (ENG-W6LIGHTS) DOT IS AWAY for the whole level: she never flies in, and none of the engine's own lines are said (her move after put-backs, the first
   *  dark, a piece's tip). Only the level's lines are, each by its speaker (Say.story, never 'Dot': checked), and the locked exit's */
  dotAway?: true;
  /** (ENG-LIGHT) THE HOUR TURNS AS HE GOES (World 6; hourRow.ts, hourFaults): the first stop at 0 in the level's own set; at a stop's x it IS that hour, and it comes over the
   *  `over` px before it (2,400 unless said, never under 1,600), after at least 400 px of steady light. The same trees in a later light; no new picture */
  hours?: readonly HourStop[];
  /** (SCOUT-W6) THE HOUR TURNS AT A MOMENT, once and for good: he has been below `over` and climbs past it (hourRow.ts HourOut). Never beside `hours` */
  hourOut?: HourOut;
  /** the shrine says nothing as he steps in (engine.ts SHRINE_LINE): the level's own last line is the last word (6-8, the lead, 12-23) */
  shrineQuiet?: true;
  /** THE WORLD'S DOOR LINE IS OFF HERE, and nothing else: he is still told to reach the shrine (engine.ts SHRINE_LINE; 8-2: the eyes in the tree are its end, and nothing talks over them; the lead, 12-25) */
  quietDoor?: true;
  /** DOT IS FAR OFF, from here to here (world x; dotAway.ts): there she is as good as away: none of her general lines (a fall, a hurt, help), no line of the level's by her, and a find
   *  opens without her words. Outside it she is by him as ever. For a level where she is seen, but somewhere else (6-4: on a door 5,000 px away) */
  dotFar?: ReadonlyArray<import('../dotAway.ts').DotFar>;
  /** HIS CLIMB PAINTS THE PICTURE (stroke.ts, ENG-W6STROKE; 6-8): ink on bare paper, colour where his line has passed, the whole climb on one screen at
   *  the door. Checked by strokeFaults */
  stroke?: StrokeRow;
  beats: Beat[];
  /** the words the stage's count is said in (the counter and the end card: "Grandma's things"); unset: the world's own (stagePlan.ts) */
  count?: { one: string; many: string };
  /** the HUM COMPASS (humPoint.ts): a low hum at this point, louder as he nears it. For the ear only: nothing depends on hearing it */
  hum?: { x: number; y: number; /** how far off it is heard (world px; default humPoint.ts HUM.reach 2600): the level's own number, so
   *  its start's first line about the hum is not said in silence */ reach?: number };
  /** the level's PLACES in the order he meets them, each with the level's own words (lostWatch.ts): Dot names the next one when he has
   *  found no new ground for a while, then flies a little way toward it */
  places?: LostPlace[];
  /**
   * a LOOP (ENG-37A, 3-7's shape): the way runs both ways in x (west from the start, up, east over it, down to the exit), so its flags
   * are taken in the order he MEETS them, the order the beats list them (beats in the order he walks them, flags in each beat in its
   * order), never by x: each checkpoint carries that `order` and the stage's list is in it (gen2/tower.ts flagFurther, levelCheck).
   * Unset (every layout before 3-7): by x, as always
   */
  flagsMet?: true;
  /** STOREYS stand over one another (World 5): a thread of silk stops at the first floor over it, never drawn on through the storeys above (hungSilk.ts). A level
   *  of rooms (`rooms`) has it without asking. Unset: a thread runs on up out of the picture */
  storeys?: true;
  /** (ENG-LIGHT) DRAWN LEAN: the same picture for less work (lean.ts says what). For a level that is not live yet: a px here and there comes out a step or two different */
  lean?: true;
  /** [ENG-W5F] A CLEAR NIGHT: none of its world's lit dressing: nothing glowing on the banks' tops, no strands, no drifting lights before the picture (clearNight.ts) */
  clearNight?: true;
  /** how much of the world the picture holds, sideways its height and upright its width (protoStage.ts ProtoExtras.view); unset: the usual (DIRECT-68) */
  view?: { land: number; port: number };
  /** (ENG-W5T) how far the country behind travels with him: a level that is a journey (scenery.ts Travel: the shares of his way the far, the middle and the near strip go; 0.05, 0.2, 0.42 unset) */
  travel?: { far: number; mid: number; near: number };
  /** (ENG-W6LEAF) upright his feet stand so far down the view (a share of it; the usual is cameraFollow.ts FRAME.feetAt, 0.55): less ground under him, more sky and way over him */
  uprightFeet?: number;
  /** (ENG-W6LEAF) sideways, before a high wall: from x0 to x1 the view stands `up` px higher than it would, eased in and out over its ends, so that the way up is in it and not only rock (openRock.ts landUpAt) */
  landUp?: ReadonlyArray<{ x0: number; x1: number; up: number }>;
  /** a GRAY TOY: drawn flat with none of the world's paint (pieces/grayPiece.ts). Never a level */
  gray?: true | 'night';
  /** THE OFFENDED MOTH (moth.ts, 8-5; ENG-W5F): where each waits, her line, and where she turns back */
  moths?: import('../moth.ts').MothRow[];
  /** the great moon past the last of them: whoever jumps at it ends the stage (endsSelf) */
  greatMoth?: import('../moth.ts').GreatMoth;
  /** its own words at its door, instead of its world's line: at most eight */
  doorSays?: string;
  /** none of its world's hanging vines, leaves, drifting lights or shade before the picture: its own piece says what shines there (8-4: nothing may glow but his flowers, his jar and Flicker; DIRECT-68) */
  bareAir?: true;
  /** WHAT GROWS on its floors (grows.ts): [] nothing at all; names: only these; not said: all its world has */
  grows?: readonly string[];
  /** A ROOM WITH ITS OWN LIGHT, its whole view painted by its piece: the world's sky is not drawn under it, and none of its haze, hanging leaves or edge shade is laid over it (7-10: upright they lay brown over the giant and over his one line; DIRECT-65) */
  ownLight?: true;
  /** it ends by itself, with no door (GeneratedStage.endsSelf): its own piece says when (StagePiece.ends; 7-9's brow, 7-8's last door) */
  endsSelf?: true;
  /** the level is one room: the view never goes past its sides (cameraFollow.ts roomXRange) */
  room?: { x0: number; x1: number; /** sideways the view is this tall (ENG-W5D) */ land?: number; /** its way out at the right (cameraFollow.ts RoomOut) */ out?: import('../cameraFollow.ts').RoomOut; in?: import('../cameraFollow.ts').RoomIn; /** the picture may go so much further to the left (a balcony: ENG-W5G) */ far?: number; /** it is far wider than a view: the view goes along in it as in any level, and only stops at its sides (8-10) */ roams?: true };
}
/** a direct level: its stage id and its hand-made layouts (today one; another is one more block), each on both settings */
export interface DirectLevel {
  id: string;
  layouts: Array<Record<Setting, DirectLayout>>;
  /** a TOY's own kit rooms, laid on its floors after everything its rows lay (a room no row lays: the lift toy's, direct/liftHarness.ts,
   *  ENG-W4 1d). Never a level's: a level lays only rows */
  rooms?: (platforms: readonly Platform[]) => RoomSpec[];
  /** a TOY's own World 4 patience spots (patience.ts) and the platforms they make (a frond's bridge), laid after everything its rows lay
   *  (no row lays one on this base: the frond toy's, direct/frondHarness.ts). Never a level's: a level lays only rows */
  patience?: (platforms: readonly Platform[], firstId: number) => ToyPatience;
  /** a TOY's own World 4 pieces no row lays (a fall, a boulder plug, a pool and its log, a thief and its petal), laid after everything
   *  its rows lay (the falls toy's, direct/fallsHarness.ts). Never a level's: a level lays only rows */
  w4?: (platforms: readonly Platform[], firstId: number, firstCid: number, firstVid: number) => ToyW4;
  /** a TOY's own World 4 extras where no row lays them (a lookout capuchin, a curtain of water: w4Play.ts W4Extras), after its rows' and
   *  its `w4` pieces' (the veiled lookout's toy, direct/veiledLookoutHarness.ts, ENG-45A job 4). Never a level's: a level lays only rows */
  w4Extras?: () => Partial<import('../w4Play.ts').W4Extras>;
}
/** what a toy's patience hook lays: the platforms its spots make (their ids from `firstId` on) and the spots */
export interface ToyPatience { platforms: Platform[]; spots: PatienceSpot[] }

/**
 * The stand-to-find stumps' faults (none: they may be laid): each stands on a floor that runs under the whole of its spot (where he
 * stands against it, STUMP.reach either side), on its top, and that floor is bark: never soft (a stump on soft could never be filled:
 * stopping there sits him, w5Kit.ts SOFT)
 */
export function stumpFaults(stumps: readonly FindStump[], platforms: readonly Platform[]): string[] {
  const out: string[] = [];
  for (const s of stumps) {
    const x0 = s.x - STUMP.reach, x1 = s.x + STUMP.reach;
    const under = platforms.filter((q) => Math.abs(q.y - s.y) < 1 && q.x <= x1 && q.x + q.width >= x0);
    const covered = under.some((q) => q.x <= x0 && q.x + q.width >= x1);
    if (!covered) out.push(`the stump at ${s.x} has no floor under the whole of its spot (${x0}..${x1} at ${s.y})`);
    if (under.some((q) => q.soft)) out.push(`the stump at ${s.x} stands on soft ground: it could never be filled`);
  }
  return out;
}

/** a TOY's own World 4 extras (DirectLevel.w4) merged over what its rows laid: a fresh stage, the laid one untouched */
/**
 * The polite trolleys' faults (none: they may be laid; ENG-W5B, the lead's ruling 12-21): never a heart and never a strand. Each one's
 * stretch is at least TROLLEY.minStretch long; a non-soft floor at its height runs under the whole stretch and TROLLEY.bark beyond each
 * end (bark to wait on, and no gap or soft it can carry him to); nothing stands within TROLLEY.headroom over its top along the stretch
 * and its seat's reach (it never squeezes him, riding or beside it); no flag inside it (a respawn there could be inside its body); its
 * home (the hedge gap it parks in, out of his lane) is the end away from the spawn, inside the world, with the whole body on the floor;
 * and two trolleys on one floor never share a stretch
 */
export function trolleyFaults(trolleys: readonly Trolley[], platforms: readonly Platform[], L: { spawn: { x: number }; width: number }, flags: ReadonlyArray<{ x: number; y: number }>, pools: ReadonlyArray<{ x0: number; x1: number }> = []): string[] {
  const out: string[] = [];
  const T = TROLLEY;
  const own = new Set(trolleys.flatMap((t) => [t.body, t.seatId, t.rail?.plank]));
  for (const [i, t] of trolleys.entries()) {
    const at = `the trolley at ${t.x0}..${t.x1}`;
    if (t.x1 - t.x0 < T.minStretch) out.push(`${at}: its stretch is ${t.x1 - t.x0} px, shorter than ${T.minStretch} (it needs room to come out, offer and go home)`);
    const under = platforms.filter((q) => !own.has(q.id) && !q.broken && q.type === 'solid' && Math.abs(q.y - t.y) < 1);
    const covers = (a: number, b: number) => {
      let x = a;
      for (const q of [...under].sort((p, r) => p.x - r.x)) if (q.x <= x + 0.5 && q.x + q.width > x) x = q.x + q.width;
      return x >= b - 0.5;
    };
    if (t.rail) {
      // (a rail, ENG-W5G: one gap, bank to bank, bark on both; and a miss is never a long walk back: a teaching pool under it all, or a flag close before it)
      const g = t.rail, before = L.spawn.x <= t.x0;
      if (!(g.x1 - g.x0 > 60)) out.push(`${at}: a rail with no gap under it`);
      else if (g.only && g.x1 - g.x0 < RAIL.only) out.push(`${at}: its ride is the only way, but he can fly its gap of ${g.x1 - g.x0} px: ${RAIL.only} px or wider`);
      else if (!covers(t.x0 - T.bark, g.x0) || !covers(g.x1, t.x1 + T.bark)) out.push(`${at}: its rail crosses more than one gap, or there is no bark to wait on at an end (${T.bark} px beyond each end)`);
      else if (g.x0 - t.x0 < T.w || t.x1 - g.x1 < T.w) out.push(`${at}: its body must stand on a bank at each end (${Math.ceil(T.w)} px of it)`);
      if (!pools.some((w) => w.x0 <= g.x0 && w.x1 >= g.x1) && !flags.some((f) => Math.abs(f.y - t.y) < 4 && (before ? f.x < t.x0 && g.x0 - f.x <= BLOOM_FLAG : f.x > t.x1 && f.x - g.x1 <= BLOOM_FLAG))) out.push(`${at}: its rail has no teaching pool under it and no flag within ${BLOOM_FLAG} px before it`);
    } else if (!covers(t.x0, t.x1)) out.push(`${at}: its stretch is over a gap (no floor at ${t.y} under all of it)`);
    else if (!covers(t.x0 - T.bark, t.x0) || !covers(t.x1, t.x1 + T.bark)) out.push(`${at}: no bark to wait on at an end (a floor at ${t.y} must run ${T.bark} px beyond each end)`);
    if (under.some((q) => q.soft && q.x < t.x1 + T.bark && q.x + q.width > t.x0 - T.bark)) out.push(`${at}: its stretch (or the bark at its ends) is on soft ground`);
    const top = t.y - T.h;
    const over = platforms.find((q) => !own.has(q.id) && !q.broken && q.x < t.x1 + T.seatW && q.x + q.width > t.x0 - T.seatW && q.y < t.y - 1 && q.y + q.height > top - T.headroom);
    if (over) out.push(`${at}: something stands within ${T.headroom} px over its top (the platform at ${over.x},${over.y}): it could squeeze him`);
    const flag = flags.find((f) => f.x > t.x0 - T.reach && f.x < t.x1 + T.reach && Math.abs(f.y - t.y) < 4);
    if (flag) out.push(`${at}: a flag stands in its way (${flag.x}): a respawn there could be inside it`);
    const near = L.spawn.x < t.x0 ? 1 : L.spawn.x > t.x1 ? -1 : 0;
    if (near !== 0 && t.home !== near) out.push(`${at}: its home is on the spawn's side: waiting for it would never let him past`);
    const hx = trolleyHomeX(t);
    if (hx < 0 || hx + T.w > L.width) out.push(`${at}: its home is outside the world`);
    for (const u of trolleys.slice(i + 1)) if (Math.abs(u.y - t.y) < 1 && u.x0 < t.x1 + T.seatW && u.x1 > t.x0 - T.seatW) out.push(`${at}: it shares its stretch with the trolley at ${u.x0}..${u.x1}`);
  }
  return out;
}

/**
 * The hop props' faults (none: they may be laid; ENG-W5B): each stands no higher over its floor than HOP_PROP_MAX (a plain hop clears
 * it); a floor at its height runs under the whole of it (never in a gap, never hanging over an edge); and it sits inside no other piece:
 * no other platform's box (its own floor excepted), no other prop, no stump's spot, no trolley's stretch or home
 */
export function propFaults(props: ReadonlyArray<{ kind: string; x: number; y: number; id: number; w?: number; h?: number }>, platforms: readonly Platform[], stumps: readonly FindStump[], trolleys: readonly Trolley[]): string[] {
  const out: string[] = [];
  const own = new Set(props.map((p) => p.id));
  const tro = new Set(trolleys.flatMap((t) => [t.body, t.seatId]));
  const size = (p: { kind: string; w?: number; h?: number }) => (p.w !== undefined && p.h !== undefined ? { w: p.w, h: p.h } : HOP_PROP[p.kind as HopPropKind]);
  for (const [i, p] of props.entries()) {
    const d = size(p);
    const at = `the ${p.kind} at ${p.x}`, x0 = p.x - d.w / 2, x1 = p.x + d.w / 2;
    if (d.h > HOP_PROP_MAX) out.push(`${at}: ${d.h} px high, over a plain hop's ${HOP_PROP_MAX}`);
    const floors = platforms.filter((q) => !own.has(q.id) && !tro.has(q.id) && !q.broken && q.type === 'solid' && Math.abs(q.y - p.y) < 1);
    let x = x0;
    for (const q of [...floors].sort((a, b) => a.x - b.x)) if (q.x <= x + 0.5 && q.x + q.width > x) x = q.x + q.width;
    if (x < x1 - 0.5) out.push(`${at}: no floor under all of it (a gap or an edge)`);
    const top = p.y - d.h;
    const other = platforms.find((q) => !own.has(q.id) && !tro.has(q.id) && !q.broken && q.x < x1 && q.x + q.width > x0 && q.y < p.y - 1 && q.y + q.height > top - 2);
    if (other) out.push(`${at}: inside another piece (the platform at ${other.x},${other.y})`);
    for (const r of props.slice(i + 1)) if (Math.abs(r.y - p.y) < 1 && Math.abs(r.x - p.x) < (d.w + size(r).w) / 2) out.push(`${at}: inside the ${r.kind} at ${r.x}`);
    if (stumps.some((s) => Math.abs(s.y - p.y) < 1 && Math.abs(s.x - p.x) < STUMP.reach + d.w / 2)) out.push(`${at}: on a stump's spot`);
    if (trolleys.some((t) => Math.abs(t.y - p.y) < 1 && x1 > t.x0 - TROLLEY.seatW && x0 < t.x1 + TROLLEY.seatW)) out.push(`${at}: in a trolley's stretch`);
  }
  return out;
}

/**
 * World 5's standing blocks (a hop prop, a soft bed, the trolley's seat, a chair, a dining piece) are laid from their tops down to the
 * world's bed, as a floor is. Over a THIN floor (Floor.thin) each stops at that floor's underside instead, so the road under it stays open;
 * but never shorter than WALL_H, or he would walk through its side. Over a floor to the bed nothing changes. A piece that moves (`x0`..`x1`)
 * goes by the thinnest floor on its stretch (ENG-W5C, DIRECT-57's find 12-22; w5TwoStorey.test.ts)
 */
export function stopAtFloor(rows: ReadonlyArray<{ ids: readonly number[]; y: number; x0?: number; x1?: number }>, platforms: readonly Platform[], floors: readonly Platform[], bed: number): void {
  for (const r of rows) for (const id of r.ids) {
    const q = platforms.find((p) => p.id === id);
    if (!q) continue;
    const x0 = r.x0 ?? q.x, x1 = r.x1 ?? q.x + q.width;
    const thin = floors.filter((f) => Math.abs(f.y - r.y) < 1 && f.x < x1 && f.x + f.width > x0 && f.y + f.height < bed - 0.5);
    if (thin.length) q.height = Math.max(WALL_H, Math.min(...thin.map((f) => f.y + f.height)) - q.y);
  }
}

/** a bloom with nothing under it but the stage's water (no floor between its top and the water) */
export function overWater(b: Platform, platforms: readonly Platform[], waterY: number | undefined): boolean {
  return waterY !== undefined && b.y < waterY && !platforms.some((u) => u !== b && u.type === 'solid' && !u.broken && u.y > b.y && u.y < waterY && u.x < b.x + b.width && u.x + u.width > b.x);
}
/** how far before a bloom over water (px, its middle) a flag may stand and still be "within reach": a miss puts him back close to it */
export const BLOOM_FLAG = 700;
/**
 * The blooms' faults (none: they may be laid; ENG-W5B, the lead's ruling 12-21): a bloom over water (overWater) has a TEACHING POOL under
 * it (a softWater row whose stretch holds its middle: a splash, back on the bank, no life) or a flag within BLOOM_FLAG before it, so a miss
 * is never a long walk back. The first bloom over water a player meets is taught on a pool (the level's brief asks for it)
 */
export function bloomFaults(blooms: readonly Platform[], platforms: readonly Platform[], waterY: number | undefined, pools: ReadonlyArray<{ x0: number; x1: number }>, flags: ReadonlyArray<{ x: number; y: number }>): string[] {
  const out: string[] = [];
  for (const b of blooms) {
    if (!overWater(b, platforms, waterY)) continue;
    const mid = b.x + b.width / 2;
    const pool = pools.some((w) => mid > w.x0 && mid < w.x1);
    const flag = flags.some((f) => f.x < mid && mid - f.x <= BLOOM_FLAG);
    if (!pool && !flag) out.push(`the bloom at ${mid} is over water with no teaching pool under it and no flag within ${BLOOM_FLAG} px before it`);
  }
  return out;
}

export function withW4Extras(st: GeneratedStage, extras: Partial<import('../w4Play.ts').W4Extras>): GeneratedStage {
  const proto = (st as GeneratedStage & { proto?: { w4?: object } }).proto;
  return { ...st, proto: { ...(proto ?? {}), w4: { ...(proto?.w4 ?? {}), ...extras } } } as GeneratedStage;
}

/** a stage with a toy's own patience spots added after its rows (DirectLevel.patience): their platforms, and the spots in its World 4 extras */
export function withPatience(st: GeneratedStage, make: (platforms: readonly Platform[], firstId: number) => ToyPatience): GeneratedStage {
  const firstId = st.platforms.reduce((m, p) => Math.max(m, p.id), 0) + 1;
  const { platforms, spots } = make(st.platforms, firstId);
  st.platforms.push(...platforms);
  const proto = (st as GeneratedStage & { proto?: { w4?: { patience?: PatienceSpot[] } } }).proto!;
  proto.w4 = { ...(proto.w4 ?? {}), patience: [...(proto.w4?.patience ?? []), ...spots] };
  return st;
}

/** what a toy's World 4 hook lays (DirectLevel.w4): its platforms (ids from `firstId` on), its collectibles (ids from `firstCid` on: a
 *  thief's petal), its falls, its pools and its monkeys */
export interface ToyW4 { platforms: Platform[]; collectibles?: Collectible[]; falls?: Waterfall[]; pools?: Pool[]; monkeys?: Array<Capuchin & { petalId?: number }>; /** vines of its own (ids from `firstVid` on) */ vines?: Vine[]; /** Dot's knots (w4Kit.ts DotKnot) */ knots?: import('../w4Kit.ts').DotKnot[] }
/** a stage with a toy's own World 4 pieces added after its rows: their platforms and collectibles, and the falls, pools and monkeys in its
 *  World 4 extras */
export function withToyW4(st: GeneratedStage, make: (platforms: readonly Platform[], firstId: number, firstCid: number, firstVid: number) => ToyW4): GeneratedStage {
  const firstId = st.platforms.reduce((m, p) => Math.max(m, p.id), 0) + 1;
  const firstCid = st.collectibles.reduce((m, c) => Math.max(m, c.id), 0) + 1;
  const firstVid = st.vines.reduce((m, v) => Math.max(m, v.id), 0) + 1;
  const { platforms, collectibles = [], falls = [], pools = [], monkeys = [], vines = [], knots = [] } = make(st.platforms, firstId, firstCid, firstVid);
  st.platforms.push(...platforms);
  st.collectibles.push(...collectibles);
  st.vines.push(...vines);
  const proto = (st as GeneratedStage & { proto?: { w4?: { falls?: Waterfall[]; pools?: Pool[]; monkeys?: ToyW4['monkeys']; knots?: ToyW4['knots'] } } }).proto!;
  const w4 = proto.w4 ?? {};
  proto.w4 = { ...w4, falls: [...(w4.falls ?? []), ...falls], pools: [...(w4.pools ?? []), ...pools], monkeys: [...(w4.monkeys ?? []), ...monkeys], ...(knots.length ? { knots: [...(w4.knots ?? []), ...knots] } : {}) };
  return st;
}

/** a stage with a toy's own kit rooms added after the rooms its rows laid (theirs keep their indices, and so their kit platforms' ids) */
export function withRooms(st: GeneratedStage, make: (platforms: readonly Platform[]) => RoomSpec[]): GeneratedStage {
  const had = st.kit?.rooms ?? [], rooms = make(st.platforms);
  const kit = { ...(st.kit ?? {}), rooms: [...had, ...rooms] };
  addKitPlatforms(st.platforms, { rooms: kit.rooms.map((r, i) => (i < had.length ? { ...r, pieces: [] } : r)) });
  st.kit = kit;
  return st;
}

/** the engine's stage for a layout: every row turned into the engine's own record, where the file put it. `setting`: the setting the
 *  layout is played on (its bar's length: Easy stretches it); a layout with a tempo is refused without it */
export function layDirect(config: LevelConfig, L: DirectLayout, setting?: Setting): GeneratedStage {
  { const bad = growsFaults(L.grows ?? []); if (L.doorSays && L.doorSays.trim().split(/\s+/).length > 8) bad.push(`its door says more than eight words: "${L.doorSays}"`); if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`); }
  { const bad = dotFarFaults(L); if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`); }
  const st = withSpire(withNets(layRows(config, L, setting), L.beats), L);
  if (L.arrive !== 'glide') return st;
  // (the glide-in: from the left edge, high, to its landing on the spawn's floor; nothing near, arriveFaults)
  const start = { x: ARRIVE.x, y: L.spawn.floor - ARRIVE.up }, land = arriveLand();
  const bad = arriveFaults(st as Parameters<typeof arriveFaults>[0], start, land);
  if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`);
  return { ...st, arrive: { ...start, vx: GUST.force, land, floor: L.spawn.floor } };
}

/** a level with a turning spire carries it, and each spire door */
function withSpire(st: GeneratedStage, L: DirectLayout): GeneratedStage {
  if (!L.spire) return st;
  // (a spire door is a way on the level check walks: the floor under its mouth to the floor under its far mouth, spire/spireDoor.ts)
  const under = (x: number, y: number) => st.platforms.find((p) => p.y === y && p.x <= x && p.x + p.width >= x);
  const links = (L.spire.doors ?? []).flatMap((d) => {
    const a = d.to === null ? undefined : under(d.x, d.y), b = d.to === null ? undefined : under(d.to, d.y);
    return a && b && a !== b ? [{ from: a.id, to: b.id }] : [];
  });
  return { ...st, spire: L.spire, ...(links.length ? { links: [...(st.links ?? []), ...links] } : {}) };
}

function layRows(config: LevelConfig, L: DirectLayout, setting?: Setting): GeneratedStage {
  const platforms: Platform[] = [], vines: Vine[] = [], ropes: Rope[] = [], enemies: Enemy[] = [], collectibles: Collectible[] = [];
  const pebbleRows: Array<Spot & { n?: number; say?: string; beat: string }> = [];
  const beadRows: Array<NonNullable<Beat['beads']>[number] & { beat: string }> = [];
  const leads: Array<LeadRow & { beat: string }> = [];
  // (the level's wants, and every moment they can publish: what a line may be about, or wait on (Say.about, Say.on))
  const levelWants = L.beats.flatMap((b) => b.wants ?? []);
  // (and every named knot's moments: a snag's catch, a knot freed; netLay.ts knotMomentNames)
  const levelMoments = new Set([...levelWants.flatMap((w) => (WANT_KINDS[w.kind] ? wantMomentNames(w, WANT_KINDS[w.kind]) : [])), ...MOMENT_NAMERS.flatMap((names) => names(L.beats)), ...(L.stroke?.roots?.some((q) => q.look === 'heron') ? [BIRD_UP] : [])]); // (the first paper bird gets up: strokeBirds.ts, ENG-W6STROKE)
  for (const q of L.light ?? []) levelMoments.add(lightMoment(q.mood)); // (ENG-LIGHT: and its light's: 'light:dusk')
  const zones: Zone[] = [], hints: StageHint[] = [], bushes: Bush[] = [], checkpoints: NonNullable<GeneratedStage['checkpoints']> = [];
  // (a loop's flags carry the order he meets them in: DirectLayout.flagsMet)
  const met = (): { order?: number } => (L.flagsMet ? { order: checkpoints.length } : {});
  const safeWater: NonNullable<GeneratedStage['safeWater']> = [];
  const gaits: GaitDef[] = [];
  const kinds = new Set<string>();
  const wantRows: Array<WantLaid & { beat: string }> = [];
  const parades: ParadeRow[] = [], halls: HallRow[] = [];
  const rises: RiseLaid[] = []; // (ENG-W5G)
  let dream: DreamLaid | null = null;
  const helps: HelpLaid[] = [], friendRows: Array<FriendsRow & { beat: string }> = [], friends: FriendsLaid[] = [], golemHalls: HallLaid[] = [], pictures: PictureLaid[] = [], chairWalls: ChairWallLaid[] = [], loneChairs: ChairLaid[] = [], fallenChairs: FallenChairLaid[] = [], ceilings: CeilingLaid[] = [] /* (ENG-W6LIGHTS) */, faces: FaceLaid[] = [], cracks: CrackLaid[] = [], sentries: SentryRow[] = [], heavies: HeavyLaid[] = [], sentryWays: SentryWay[] = [], ways: WaysLaid[] = [] /* (ENG-W6MUD) */, slabs: SlabRow[] = [], heads: HeadLaid[] = [], rollers: RollerLaid[] = [], golemBrows: BrowLaid[] = [], greatDoors: GreatDoorLaid[] = [], faceIds = new Map<string, number>();
  const threads: Thread[] = [], fuses: Fuse[] = [], eyes: EyePair[] = [];
  const frogLines: FrogLine[] = [], walkers: BeatScript[] = [];
  const lianas: Vine[] = [], pods: PodColumn[] = [], caps: Platform[] = [], ledges: ListeningLedge[] = [], checked: CheckedLedge[] = [];
  const backdrops: Backdrop[] = [], limbs: Limb[] = [];
  const riverDoors: RiverDoor[] = [];
  const lamp: Array<{ x0: number; x1: number }> = [];
  const panels: PanelSpot[] = [];
  const rocks: RockDrop[] = [];
  const monkeyRows: Array<MonkeyRow & { beat: string }> = [], fruitRows: Array<FruitRow & { beat: string }> = [], notches: Notch[] = [], views: View[] = [], veilRows: VeilRow[] = [], gateRows: GateRow[] = [];
  const patienceRows: Array<PatienceRow & { beat: string }> = [];
  const claw: ClawRow = { stretches: [], tugs: [] };
  const horns: number[] = [];
  let great: GreatBirdRow | undefined; // (ENG-W6LEAF)
  const flips: FlipRow[] = []; // (ENG-W5H)
  const fists: FistVineLaid[] = [], wallWater: WallWaterRow[] = [], climbStones: ClimbLaid[] = [], noses: NoseLaid[] = []; // (ENG-W6LEAF)
  const bellyIds: number[] = [], spareIds: number[] = []; // (ENG-W6LEAF: the ledges a planted stick's crown takes; not there till then)
  // (ENG-W9HEAT: hot ground and what is cool, checked over the whole level: a shade of one beat may be the one in sight from another)
  let coat: CoatLaid | null = null;
  const hotGround: HotRow[] = L.beats.flatMap((b) => b.hot ?? []), coolPlaces: CoolRow[] = L.beats.flatMap((b) => b.cools ?? []);
  if (hotGround.length || coolPlaces.length) {
    const bad = heatFaults(hotGround, coolPlaces, L.beats.flatMap((b) => b.floors ?? []), [{ x: L.spawn.x, y: L.spawn.floor }, ...L.beats.flatMap((b) => b.flags ?? []).map((f) => ({ x: f.x, y: f.floor }))])
      // (ENG-W6LEAF; the lead, 12-25: with a stick in his hands the next cool place need not be in sight: a half worn stick has to reach it)
      .filter((q) => !L.stick || !q.includes('nothing cool is in an upright view')).concat(L.stick ? stickFaults(L.stick, hotGround, setting === 'easy') : []);
    if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`);
  }
  const gorge: GorgeRow = { faces: [], lips: [], mists: [] };
  const cascades: FallsBox[] = [], sprays: FallsBox[] = [], shows: ShowSpot[] = [], feathers: FeatherRow[] = [], dives: DiveRow[] = [];
  const moss: MossRun[] = [];
  const water: OpenWaterRow[] = []; // (ENG-SWIM)
  const clawRoots: ClawRoot[] = [], stiltRows = L.beats.flatMap((b) => b.stiltRoots ?? []); // (ENG-W6CLAW)
  const rings: RingsRow[] = []; // (ENG-W6A)
  const fireflies: FirefliesLaid[] = []; // (ENG-W6LIGHTS)
  const lunch: LunchRow[] = [], sitters: SitRow[] = [], naps: NapRow[] = []; // (ENG-W6BASKET)
  const theV: VRow[] = []; // (ENG-W6A)
  let slide: SlideRow | undefined; // (ENG-W5D)
  const hoards: Array<{ row: HoardRow; doors: number[]; ropes: number[] }> = []; let visit: { row: VisitRow; door: number } | undefined; // (ENG-W5D)
  let behind: { row: BehindRow; gates: number[] } | undefined; // (ENG-W5D)
  let fight: Beat['fight'];
  const homeRoads: HomeRow[] = []; // (DIRECT-68)
  let ferry: import('../pieces/ferryPiece.ts').FerryLaid | null = null; // (DIRECT-64)
  let nightTree: NightTreeLaid | undefined, tiptoe: TipRow | undefined; // (ENG-W6LIGHTS)
  let swoop: SwoopRow | undefined; // (ENG-SWIM)
  let sun: SunLaid | undefined; // (ENG-W5T)
  const beams: BeamLaid[] = []; // (ENG-W6LIGHTS)
  let copies: CopyRow | undefined; // (ENG-W7DIG)
  const dugs: DugHall[] = [], dugOwn: number[][] = []; // (ENG-W6LIGHTS)
  const digs: Dig[] = [], dotRows: DotRow[] = [], jacks: JackRow[] = [], bells: BellRow[] = [], prints: PrintRow[] = []; // (ENG-W6MUD)
  const troughs: TroughRow[] = L.beats.flatMap((b) => b.troughs ?? []); // (ENG-W6A)
  const boardOwn: Platform[] = [], hullOwn: Platform[] = []; // [ENG-W6TIDE]
  const tides: TideLaid[] = [], wheels: WheelLaid[] = [], buckets: BucketLaid[] = [], lookAlong: LookAlongRow[] = [], thorns: ThornRow[] = [], tanks: TankLaid[] = [], tankOwn = new Set<number>(); // [ENG-W6TIDE]
  const roofs: RoofLeaf[] = [], inDark: InDark[] = []; // (ENG-W6LEAF)
  const slideRockRows: Array<{ x: number; drop?: number; beat: string }> = [];
  let edgeExit: import('../pieces/edgeExitPiece.ts').EdgeExit | undefined;
  const looks: import('../pieces/lookDownPiece.ts').LookRow[] = [];
  const chimes: Array<{ x: number; y: number; zone: number; post?: 1 | -1 }> = [], gustRows: Array<{ zone: Pick<Zone, 'x0' | 'x1' | 'baseY' | 'dir' | 'period' | 'warn' | 'active' | 'force'>; chimes: number[]; beat: string }> = [];
  let rockTip: string | undefined;
  const lanterns: Lantern[] = [], leaves: LeafStrip[] = [], curtains: Array<{ x: number; y: number }> = [], tangle = new Set<string>();
  const mushrooms: Array<{ x: number; floor: number; beat: string }> = [];
  const lineRows: Array<LineRow & { beat: string }> = [];
  const winchRows: Array<WinchRow & { beat: string }> = [];
  const hungRows: Array<HungRow & { beat: string }> = [];
  const glints: NonNullable<GeneratedStage['glints']> = { threads: [], ledges: [] };
  const letDowns: Array<NonNullable<GeneratedStage['letDowns']>[number] & { bi: number }> = [], flagBeat: Array<{ x: number; y: number; bi: number }> = [];
  const searchFerns: Array<SearchFern & { beat: string; doorRow?: true }> = [], hollowRows: Array<NonNullable<Beat['hollows']>[number] & { beat: string }> = [];
  // (ENG-LIGHT)
  const faultsL = L.light ? lightFaults(L.light, { width: L.width, world: config.worldIndex, ...(L.lightBy ? { rise: L.spawn.floor } : {}) }) : L.lightBy ? ['lightBy with no light row'] : [];
  if (faultsL.length) throw new Error(`direct level ${config.id}: light: ${faultsL.join('; ')}`);
  const faultsH = [...(L.hours ? hourFaults(L.hours, stageBackdropStem(config.id), L.width) : []), ...(L.hourOut ? outFaults(L.hourOut, stageBackdropStem(config.id), L.height) : []), ...(L.hours && L.hourOut ? ['hours and hourOut both'] : [])];
  if (faultsH.length) throw new Error(`direct level ${config.id}: hours: ${faultsH.join('; ')}`);
  let pid = 1, cid = 1, lid = 1, eid = 500;
  if (L.stick) for (let i = 0; i < STICK_SPARES; i++) { spareIds.push(pid); platforms.push({ id: pid++, x: -4000, y: L.height, width: 100, height: 22, type: 'solid', art: 'kit', broken: true } as Platform); }
  for (const q of L.stick?.bellies ?? []) { bellyIds.push(pid); platforms.push({ id: pid++, ...bodyOf(q, hotGround), y: q.y - BELLY.h * (q.size ?? 1), height: 20, type: 'solid', art: 'kit' } as Platform); } // (ENG-W6LEAF)
  const stumps: FindStump[] = [];
  const trolleys: Trolley[] = [];
  const props: Array<HopProp & { id: number }> = [];
  const beds: Array<SoftBed & { id: number; w: number }> = [];
  const shy: ShyOrchid[] = [];
  const figures: Figure[] = [];
  const carved: Carving[] = [], tables: TeaTable[] = [];
  const bloomPlats: Platform[] = [];
  let firefly: Beat['firefly'];
  const followers: ChairStretch[] = [], dining: DiningPiece[] = [], cushions: Cushion[] = []; // ENG-W5C
  // (ENG-W5E)
  const padRows: PadRow[] = [], padPlats: Platform[][] = [], silkRows: SilkRow[] = [], bows: BowRow[] = [];
  const feast = newFeastRow(); // (ENG-W5D)
  // ── ENG-W5H ──
  const moonRows: MoonRow[] = [], roomRows: RoomRow[] = [];
  let crowd: CrowdRow | undefined;
  // ── /ENG-W5H ──
  const pick = (c: Omit<Collectible, 'id' | 'collected' | 'bobPhase'>) => collectibles.push({ ...c, id: cid, collected: false, bobPhase: (cid++ * 2.48) % 6.28 } as Collectible);
  const floorPlats: Platform[] = [];
  // ── ENG-W6STROKE ── (6-8's picture: its ink roots are floors and climbs like any, painted by their own piece)
  if (L.stroke) {
    const bad = strokeFaults(L.stroke, { width: L.width, height: L.height, exit: L.exit, spawn: L.spawn });
    if (bad.length) throw new Error(`direct level ${config.id}: stroke: ${bad.join('; ')}`);
    for (const q of L.stroke.roots ?? []) platforms.push({ id: pid++, x: q.x0, y: q.y, width: q.x1 - q.x0, height: 26, type: q.creak ? 'fragile' : 'solid', style: 'log', art: 'stilt', ...(q.creak ? { hold: q.creak } : {}), ...(q.look === 'heron' ? { ownCrumbs: true, flies: true } : {}) } as Platform);
    for (const q of L.stroke.lianas ?? []) vines.push({ id: vines.length + 1, x: q.x, topY: q.top, bottomY: q.bottom, swaySpeed: 1.1, swayPhase: (q.x * 0.013) % 6.28, vineType: 'swing_liana', isSwingingVine: true } as Vine);
    for (const c of L.stroke.climbs ?? []) vines.push({ id: vines.length + 1, x: c.x, topY: c.top, bottomY: c.bottom, swaySpeed: 0, swayPhase: 0, vineType: 'tree_climb', rope: true } as Vine);
  }
  // ── /ENG-W6STROKE ──
  for (const [bi, b] of L.beats.entries()) {
    for (const t of b.troughs ?? []) { const no = troughFault(t, troughs); if (no) throw new Error(`direct level ${config.id}: beat '${b.name}': ${no}`); } // (ENG-W6A)
    for (const f of [...(b.floors ?? []), ...(b.troughs ?? []).flatMap(troughFloors)] as Floor[]) {
      // [ENG-W6TIDE] (wood this deep has no picture: the painted earth begins at 90, a shelf ends under 50, and between them terrain.ts painted a dark box down to the foot of the view)
      if (f.thin !== undefined && f.thin >= 50 && f.thin < 90 && (f.style ?? 'log') === 'log' && !f.stumps && !f.limb && !f.hung) throw new Error(`direct level ${config.id}: beat '${b.name}': the floor at x ${f.x0}-${f.x1}, y ${f.y} is ${f.thin} px thick: under 50 (a shelf) or 90 and more (earth); between them it is drawn as a dark box down to the foot of the picture`);
      if (f.crumbleAfter !== undefined) {
        const at = `direct level ${config.id}: floor at x ${f.x0}..${f.x1} (y ${f.y}) in beat '${b.name}'`;
        if (!f.crumble) throw new Error(`${at}: crumbleAfter ${f.crumbleAfter} on a floor that does not crumble`);
        if (!(f.crumbleAfter > 0)) throw new Error(`${at}: crumbleAfter ${f.crumbleAfter} is not a time`);
        if (setting === 'easy' && f.crumbleAfter < CRUMBLE_HOLD) throw new Error(`${at}: crumbleAfter ${f.crumbleAfter} s on Easy is under the engine's ${CRUMBLE_HOLD} s (Easy is never harder)`);
      }
      if (f.boards || f.hull) { const no = f.hull ? hullFault(f) : boardsFault(f); if (no) throw new Error(`direct level ${config.id}: floor at x ${f.x0}..${f.x1} (y ${f.y}) in beat '${b.name}': ${no}`); } // [ENG-W6TIDE]
      if (f.planks || f.hung === 'board' || f.ropes !== undefined) { const no = plankFault(f); if (no) throw new Error(`direct level ${config.id}: floor at x ${f.x0}..${f.x1} (y ${f.y}) in beat '${b.name}': ${no}`); } // (the plank walk)
      platforms.push({ id: pid++, x: f.x0, y: f.y, width: f.x1 - f.x0, height: f.thin ?? Math.max(L.height - f.y, GROUND_MIN), type: f.crumble ? 'fragile' : 'solid', style: f.style ?? 'log', ...(f.planks ? { planks: true, ownCrumbs: true } : {}), ...(f.ropes !== undefined ? { ropes: f.ropes } : {}), ...(f.hung ? { hung: f.hung } : {}), ...(f.stands ? { stands: true as const } : {}), ...(f.stumps ? { art: 'stumps' } : f.limb ? { art: 'limb' } : f.boards || f.hull || f.trough ? { art: 'stilt', ...(f.hull || f.trough ? { hull: true } : {}) } : {}), ...(f.kit ? { art: 'kit' } : {}), ...(f.lit ? { lit: true } : {}), ...(f.crumble && f.crumbleAfter !== undefined ? { hold: f.crumbleAfter } : {}), ...(f.soft ? { soft: true } : {}), ...(f.roof ? { roof: true } : {}), ...(f.stone ? { stone: f.stone, ...(isCarved(f.stone) ? { art: 'kit' as const, ground: true as const } : {}) /* [ENG-W6MUD] the stone is all of it: no painted ground under it, sticking out at its sides */ } : {}) } as Platform);
      floorPlats.push(platforms[platforms.length - 1]);
      if (f.boards || f.hull) (f.hull ? hullOwn : boardOwn).push(platforms[platforms.length - 1]); // [ENG-W6TIDE]
      if (f.glints) glints.ledges.push({ x0: f.x0, x1: f.x1, y: f.y });
    }
    // (ENG-W6CLAW: its top is a floor like any other, or two with a tree between them)
    for (const { thick = CLAW_THICK, ...r } of b.clawRoots ?? []) {
      const tops = clawTops(r).map(([x0, x1]) => ({ id: pid++, x0, x1 }));
      clawRoots.push({ ...r, ...(r.stumps ? { stumps: r.stumps.map((q) => ({ ...q })) } : {}), id: tops[0]?.id ?? pid++, thick, tops });
      for (const t of tops) platforms.push({ id: t.id, x: t.x0, y: r.y, width: t.x1 - t.x0, height: thick, type: 'solid', style: 'log', art: 'claw' } as Platform);
      if (r.trunk) platforms.push({ id: pid++, x: r.trunk.x0, y: -600, width: r.trunk.x1 - r.trunk.x0, height: r.y + thick + 600, type: 'solid', style: 'log', art: 'claw' } as Platform);
      for (const q of r.stumps ?? []) platforms.push({ id: pid++, x: q.x0, y: r.y - q.up, width: q.x1 - q.x0, height: q.up + thick, type: 'solid', style: 'log', art: 'claw' } as Platform);
    }
    for (const r of b.roots ?? []) {
      const rope: Rope = { id: ropes.length + 1, x0: r.x0, x1: r.x1, y: r.floor - r.up, g0: r.floor, g1: r.floor, required: !!r.required, look: 'root', speed: ROOT_SPEED };
      ropes.push(rope);
      if (!r.bare) for (const end of [r.x0, r.x1]) platforms.push({ id: pid++, x: end - CAP.w / 2, y: rope.y - CAP.over, width: CAP.w, height: CAP.h, type: 'solid', style: 'fungus_shelf' } as Platform);
      // (petals hang where his paws pass: a reward for the roof road)
      for (let i = 0; i < (r.petals ?? 0); i++) pick({ type: 'flower', botanicalVariant: 'hibiscus', x: Math.round(r.x0 + ((i + 1) * (r.x1 - r.x0)) / (r.petals! + 1)), y: rope.y + 56 });
    }
    for (const l of b.lines ?? []) {
      const foot = l.foot ?? l.y + LINE.post;
      ropes.push({ id: ropes.length + 1, x0: l.x0, x1: l.x1, y: l.y, g0: foot, g1: foot, required: true, look: 'line', ...(l.broken ? { broken: l.broken } : {}) });
      lineRows.push({ ...l, beat: b.name });
    }
    for (const w of b.winches ?? []) winchRows.push({ ...w, beat: b.name });
    for (const h of b.hung ?? []) {
      platforms.push({ id: pid++, x: h.x0, y: h.y, width: h.x1 - h.x0, height: h.thin ?? HUNG.deck, type: 'solid', style: 'log', art: 'deck' } as Platform);
      hungRows.push({ ...h, beat: b.name });
    }
    for (const d of b.letDowns ?? []) {
      const R = (b.roots ?? []).find((r) => d.knot > r.x0 && d.knot < r.x1);
      if (!R) throw new Error(`direct level ${config.id}: let-down root in beat '${b.name}': its knot (x ${d.knot}) is on no root of the beat`);
      if (!(d.bottom > d.top)) throw new Error(`direct level ${config.id}: let-down root in beat '${b.name}': its top (${d.top}) is not over its bottom (${d.bottom})`);
      const vineId = vines.length + 1;
      vines.push({ id: vineId, x: d.x, topY: d.top, bottomY: d.bottom, swaySpeed: 0, swayPhase: 0, vineType: 'tree_climb', rope: true, off: true } as Vine);
      letDowns.push({ vineId, x: d.x, top: d.top, bottom: d.bottom, knot: d.knot, rope: { x0: R.x0, x1: R.x1, y: R.floor - R.up }, after: [], bi });
    }
    for (const c of b.climbs ?? []) vines.push({ id: vines.length + 1, x: c.x, topY: c.top, bottomY: c.bottom, swaySpeed: 1.1, swayPhase: (c.x * 0.013) % 6.28, vineType: 'tree_climb', ...(c.holds ? { holds: true as const } : {}), ...(c.field ? { field: c.field } : {}), ...(c.ends ? { ends: true as const } : {}), ...(c.straight ? { straight: true as const } : {}), ...(c.hung !== undefined ? { hung: c.hung } : {}), ...(c.wide ? { wide: c.wide } : {}), ...(c.own ? { rope: true } : {}) } as Vine);
    for (const t of b.threads ?? []) {
      const th: Thread = { ...t, id: threads.length + 1 };
      if (th.climb) vines.push(vineOfThread(th, (th.vineId = vines.length + 1)));
      threads.push(th);
      if (th.glints) glints.threads.push({ x: th.x, top: th.top, bottom: th.bottom });
    }
    for (const f of b.fuses ?? []) fuses.push({ ...f });
    for (const e of b.eyes ?? []) eyes.push({ ...e, id: eyes.length + 1 });
    for (const q of b.parades ?? []) {
      const bad = paradeFaults(q, L.width);
      if (bad.length) throw new Error(`direct level ${config.id}: parade in beat '${b.name}': ${bad.join('; ')}`);
      parades.push({ ...q, runners: q.runners.map((r) => ({ ...r })), id: parades.length + 1 });
    }
    for (const h of b.halls ?? []) halls.push({ ...h });
    for (const q of b.golemHalls ?? []) {
      const bad = hallFaults(q, `the hall at x ${q.x}`);
      if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`);
      golemHalls.push(layHall(q, (p) => { const pl = { id: pid++, ...p } as Platform; platforms.push(pl); return pl; }));
    }
    for (const f of b.faces ?? []) {
      const bad = faceFaults(f, L.beats.flatMap((q) => q.floors ?? []), L.height);
      if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`);
      if (f.after !== undefined && !faceIds.has(f.after)) throw new Error(`direct level ${config.id}: beat '${b.name}': the face at x ${f.x} waits for '${f.after}', and no face laid before it has that name`);
      if (f.id !== undefined) faceIds.set(f.id, faces.length);
      faces.push(layFace(f, (q) => { const pl = { id: pid++, ...q } as Platform; platforms.push(pl); return pl; }, f.after !== undefined ? faceIds.get(f.after) : undefined, setting === 'easy'));
    }
    // (ENG-W6LEAF: each fist's vine is a climb that is not there till it lets go: Vine.off, and `wakes`, for the level check)
    for (const f of b.fists ?? []) {
      const bad = fistFaults(f, L.beats.flatMap((q) => q.floors ?? []), L.height), vineId = vines.length + 1;
      if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`);
      vines.push({ id: vineId, x: f.vine.x, topY: f.vine.top, bottomY: f.vine.bottom, swaySpeed: 0, swayPhase: 0, vineType: 'tree_climb', rope: true, off: true, wakes: true } as Vine);
      fists.push({ ...f, vineId });
    }
    for (const w of b.wallWater ?? []) { const bad = wallWaterFaults(w, L); if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`); wallWater.push({ ...w }); } // (ENG-W6LEAF)
    if (b.coat) { // (ENG-W9HEAT: who sleeps in a coat is a thin floor, there from then on: `rises`, for the level check)
      const bad = coat ? ['a second coat of mud (one a level)'] : coatFaults(b.coat, L.beats.flatMap((q) => q.floors ?? []));
      if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`);
      const lies = (x: number, y: number, who: keyof typeof HUNTER) => { const K = HUNTER[who]; platforms.push({ id: pid++, x: x - K.w / 2 + 6, y: y - K.h, width: K.w - 12, height: 20, type: 'solid', art: 'kit', broken: true, rises: true } as Platform); return pid - 1; };
      const tails = b.coat.hunters.map((h) => { if (!h.tail) return -1; const id = vines.length + 1; vines.push({ id, x: h.tail.x, topY: h.y, bottomY: h.tail.bottom, swaySpeed: 0, swayPhase: 0, vineType: 'tree_climb', rope: true, off: true, wakes: true } as Vine); return id; });
      coat = { ...b.coat, tails, ids: b.coat.hunters.map((h) => lies(h.x, h.y, h.who)), tired: b.coat.hunters.map((h) => (h.gives === undefined ? -1 : lies(h.gives, h.y, 'small'))) };
    }
    for (const n of b.noses ?? []) { // (ENG-W6LEAF)
      // (a stone that climbs may be what catches him: its places count as thin floors)
      const stones = L.beats.flatMap((q) => (q.climbStones ?? []).flatMap((c) => c.stones.flatMap((t) => t.places.map((p) => { const at = ledgeAt(t, p); return { x0: at.x, x1: at.x + at.w, y: p.y, thin: STONE.thin }; }))));
      const bad = noseFaults(n, [...L.beats.flatMap((q) => q.floors ?? []), ...stones], L), w = n.w ?? NOSE.w;
      if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`);
      platforms.push({ id: pid++, x: n.x - w / 2, y: n.y, width: w, height: NOSE.thin, type: 'solid', art: 'kit' } as Platform);
      noses.push({ ...n, id: pid - 1 });
    }
    if (b.greatBird) { if (great) throw new Error(`direct level ${config.id}: beat '${b.name}': a second great bird (one a stage)`); great = { ...b.greatBird }; } // (ENG-W6LEAF)
    // (ENG-W6LEAF: a stone that climbs is one thin platform, at its first place)
    for (const c of b.climbStones ?? []) {
      const bad = climbFaults(c, L.beats.flatMap((q) => q.floors ?? []), L);
      if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`);
      climbStones.push({ ...c, ids: c.stones.map((s) => { const at = ledgeAt(s, s.places[0]); platforms.push({ id: pid++, x: at.x, y: s.places[0].y, width: at.w, height: STONE.thin, type: 'solid', art: 'kit', rises: true } as Platform); return pid - 1; }) });
    }
    for (const h of b.heads ?? []) { // (ENG-W7HEAD)
      const bad = [...headFaults(h, L.beats.flatMap((q) => q.floors ?? []), L.beats.flatMap((q) => q.climbs ?? [])), ...(heads.length ? ['a second head: one a level'] : [])];
      if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`);
      const laid: HeadLaid = { ...h, id: pid, ...(h.shut ? { plug: pid + 1 } : {}) }; heads.push(laid);
      platforms.push({ id: pid++, x: h.path[0].x - 42, y: h.path[0].y - 2 * HEAD.r, width: 84, height: 18, type: 'solid', art: 'kit', rises: true, moves: true } as Platform);
      if (h.shut) { const f = h.path[0], x = f.x + f.way * (HEAD.open - 6 + HEAD.plug.wide / 2); platforms.push({ id: pid++, x: x - HEAD.plug.wide / 2, y: f.y - HEAD.plug.high, width: HEAD.plug.wide, height: HEAD.plug.high + HEAD.slab, type: 'solid', art: 'kit', rises: true } as Platform); }
      if (h.second) { const f = h.path[h.second.k]; laid.id2 = pid; platforms.push({ id: pid++, x: f.x + f.way * h.second.at - 42, y: f.y - 2 * HEAD.r, width: 84, height: 18, type: 'solid', art: 'kit', rises: true, moves: true } as Platform); }
      laid.traps = h.path.flatMap((f) => { if (!f.land) return []; platforms.push({ id: pid++, x: f.land.rest - TWO.hole / 2, y: f.y, width: TWO.hole, height: HEAD.slab, type: 'solid', art: 'kit' } as Platform); return [pid - 1]; });
    }
    sentries.push(...(b.sentries ?? [])); // (ENG-W7SENTRY)
    slabs.push(...(b.slabs ?? [])); // (ENG-W7SENTRY)
    // [ENG-W5H]
    for (const c of b.flips ?? []) { const bad = flipFaults(c); if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`);
      if (!c.road) { flips.push(c); continue; }
      const no = plateFaults(c.road, L.beats.flatMap((q) => q.floors ?? [])); if (no.length) throw new Error(`direct level ${config.id}: ${no.join('; ')}`);
      flips.push({ ...c, road: { ...c.road, ids: c.road.plates.map((q, i) => { platforms.push({ id: pid++, x: q.x - FLIP.w / 2, y: q.y, width: FLIP.w, height: FLIP.thin, type: 'solid', art: 'kit', ...(c.road!.net?.plates.includes(i) ? { broken: true } : {}) /* (not up yet: plateRoad.ts) */ } as Platform); return pid - 1; }) } });
    }
    // [/ENG-W5H]
    for (const h of b.helps ?? []) { // (ENG-W7SENTRY)
      const all = L.beats.flatMap((q) => q.floors ?? []), bad = helpFaults(h, all); if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`);
      helps.push(layHelp(h, all, (p) => { platforms.push({ id: pid++, type: 'solid', art: 'kit', broken: true, rises: true, ...p } as Platform); return pid - 1; }));
    }
    sentryWays.push(...(b.ways ?? [])); // (ENG-W7SENTRY)
    for (const q of b.twoWays ?? []) { // (ENG-W6MUD)
      const bad = waysFaults(q);
      if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`);
      ways.push(layWays(q, (p) => { const pl = { id: pid++, ...p } as Platform; platforms.push(pl); return pl; }));
    }
    if (b.heavy) { // (ENG-W7SENTRY)
      const h = b.heavy, bad = heavyFaults(h, L.beats.flatMap((q) => q.floors ?? []), L.beats.flatMap((q) => q.sentries ?? []).filter((q) => q.comes && !q.dust).map((q) => q.x));
      if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`);
      const put = (x: number, y: number, width: number, height: number) => { platforms.push({ id: pid++, x, y, width, height, type: 'solid', art: 'kit', rises: true } as Platform); return pid - 1; };
      heavies.push({ ...h, ids: h.cracks.map((c) => put(c.x0, c.floor, c.x1 - c.x0, HEAVY.thick)), doorId: put(h.door, h.plate.floor - HEAVY.door.high, HEAVY.door.wide, HEAVY.door.high) });
    }
    // (ENG-W6HERD: each roller a platform he can lean on, the wall that goes down one that cannot be)
    for (const q of b.rollers ?? []) {
      const bad = rollerFaults(q, L.beats.flatMap((k) => k.floors ?? []));
      if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`);
      const ids: Record<string, number> = {}, g = q.gate ?? q.catch?.gate;
      for (const s of q.stones) platforms.push({ id: (ids[s.id] = pid++), x: s.x, y: s.floor - s.size, width: s.size, height: s.size, type: 'solid', art: 'kit', lean: { push: 0 } } as Platform);
      if (g) platforms.push({ id: pid++, x: g.x, y: g.floor - g.h, width: g.w, height: g.h, type: 'solid', art: 'kit' } as Platform);
      const gateId = pid - 1, arms = q.edges?.arms;
      const armIds = arms && layArms(arms, (box) => { platforms.push({ id: pid++, type: 'solid', art: 'kit', ...box } as Platform); return pid - 1; });
      rollers.push({ ...q, ids, ...(g ? { gateId } : {}), ...(armIds ? { armIds } : {}) });
    }
    if (b.dreams) dream = layDream(b.dreams, (p) => { const pl = { id: pid++, ...p } as Platform; platforms.push(pl); return pl; });
    if (b.golemBrow) golemBrows.push(layBrow(b.golemBrow, (p) => { const pl = { id: pid++, ...p } as Platform; platforms.push(pl); return pl; }));
    for (const q of b.pictures ?? []) pictures.push(layPicture(q, (p) => { const pl = { id: pid++, ...p } as Platform; platforms.push(pl); return pl; }));
    for (const r of b.homeFlowers ?? []) { const bad = homeFaults(r); if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`); homeRoads.push(r); } // (DIRECT-68)
    if (b.ferry) { const r = b.ferry, bad = [...ferryFaults(r), ...(ferry ? ['a second ferry'] : [])]; if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`); platforms.push({ id: pid++, type: 'solid', art: 'kit', x: r.x + FERRY.bank, y: r.bank, width: FERRY.tip - FERRY.bank, height: 30 } as Platform); ferry = { row: r, id: pid - 1 }; } // (DIRECT-64)
    // [ENG-W5T] the hill's shadow and the great leaves
    if (b.sun) {
      const bad = [...sunFaults(b.sun), ...(sun ? ['a second sun'] : [])];
      if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`);
      sun = laySun(b.sun, (p) => { platforms.push({ id: pid++, type: 'solid', art: 'kit', ...p } as Platform); return pid - 1; });
    }
    // [ENG-W6LIGHTS] grandmother's footsteps
    if (b.tiptoe) { const bad = [...tipFaults(b.tiptoe), ...(tiptoe ? ['a second one: the view holds one'] : [])]; if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`); tiptoe = b.tiptoe; layTiptoe(tiptoe, (p) => { platforms.push({ id: pid++, type: 'solid', art: 'kit', ...p } as Platform); return pid - 1; }); }
    // (ENG-SWIM: a flight over the treetops)
    if (b.swoop) {
      const bad = [...swoopFaults(b.swoop), ...(swoop ? ['a second swoop: one a level'] : [])];
      if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`);
      swoop = b.swoop;
      // (its petals hang in the air of the valleys, and the flight has hold of them: swoopPetals.ts)
      for (const q of petalsOf(b.swoop)) pick({ type: 'flower', botanicalVariant: 'hibiscus', x: Math.round(q.x), y: Math.round(q.y), held: true, own: true });
      // (what hangs on a dead top: a find in plain sight, a little beside where he stands)
      for (const c of crestsOf(b.swoop)) if (c.holds) {
        if (!c.mast || !FIND_BY_ID[c.holds] || !PLAIN_FINDS[c.holds]) throw new Error(`direct level ${config.id}: beat '${b.name}': '${c.holds}' hangs on a dead top: it needs one (mast), to be a find, and a picture of its own (plainFindArt.ts)`);
        pick({ type: 'find', findId: c.holds, hidden: false, plain: true as const, x: c.x + c.mast[0] + 19, y: c.y - c.mast[1] - 35 });
      }
    }
    // [ENG-W6LIGHTS] the tree of night animals
    if (b.nightTree) {
      const bad = [...treeFaults(b.nightTree), ...(b.nightTree.next ? treeFaults(b.nightTree.next) : []), ...(nightTree ? ['a second night tree: the view holds one'] : [])];
      if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`);
      nightTree = layNightTree(b.nightTree, (p) => { platforms.push({ id: pid++, type: 'solid', art: 'kit', ...p } as Platform); return pid - 1; }, (x, y) => { pick({ type: 'flower', botanicalVariant: 'orchid', x, y, arc: true }); const q = collectibles[collectibles.length - 1]; q.hidden = true; return q.id; });
    }
    // [ENG-W9FIRE]
    { const all = L.beats.flatMap((q) => q.floors ?? []), bad = [...(b.emberBranch ? emberFaults(b.emberBranch, L.beats.flatMap((q) => q.clawRoots ?? []).map((r) => ({ thick: CLAW_THICK, ...r }))) : []), ...(b.lampRoad ? roadFaults(b.lampRoad, all) : []), ...(b.sticks?.length ? insectFaults(L.beats.flatMap((q) => q.sticks ?? []), L.beats.flatMap((q) => q.clawRoots ?? []), all) : [])]; if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`); }
    for (const r of b.fires ?? []) { const bad = fireFaults(r); if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`); }
    for (const r of b.tapCoals ?? []) { const bad = tapCoalFaults(r, L.beats.flatMap((q) => q.floors ?? [])); if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`); }
    // [/ENG-W9FIRE]
    // (ENG-W5G) a shaft of thin crusts
    for (const r of b.rises ?? []) {
      const bad = [...riseFaults(r), ...(rises.length ? ['a second shaft: a stage holds one'] : [])];
      if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`);
      rises.push(layRise(r, (p) => { platforms.push({ id: pid++, type: 'solid', art: 'kit', ...p } as Platform); return pid - 1; }));
    }
    // [ENG-W6LIGHTS] ceilings that stop his head
    for (const r of b.ceilings ?? []) {
      const bad = ceilingFaults(r, L.beats.flatMap((q) => q.floors ?? []), L.beats.flatMap((q) => q.ceilings ?? []));
      if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`);
      ceilings.push(layCeiling(r, (p) => { platforms.push({ id: pid++, type: 'solid', art: 'kit', ...p } as Platform); return pid - 1; }, (x, y) => { pick({ type: 'flower', botanicalVariant: 'hibiscus', x, y, arc: true }); const q = collectibles[collectibles.length - 1]; q.collected = true; return q.id; }));
    }
    // [ENG-W6LIGHTS] plain beams that stop his head
    for (const r of b.beams ?? []) {
      const bad = beamFaults(r, [...L.beats.flatMap((q) => q.floors ?? []), ...L.beats.flatMap((q) => q.beams ?? []).filter((q) => q !== r && q.y !== r.y), ...L.beats.flatMap((q) => q.ceilings ?? []).map((q) => ({ x0: q.x, x1: q.x + q.stones.length * CEIL.w, y: q.y }))]);
      if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`);
      beams.push(layBeam(r, (p) => { platforms.push({ id: pid++, type: 'solid', art: 'kit', ...p } as Platform); return pid - 1; }));
    }
    // [ENG-W6LIGHTS] walls of chairs, and chairs alone
    if (b.chairWalls || b.loneChairs || b.fallenChairs) {
      const all = L.beats.flatMap((q) => q.floors ?? []), wet = L.beats.flatMap((q) => q.water ?? []), put = (p: Pick<Platform, 'x' | 'y' | 'width' | 'height'>) => { platforms.push({ id: pid++, type: 'solid', art: 'kit', broken: true, ...p } as Platform); return pid - 1; };
      const bad = [...(b.chairWalls ?? []).flatMap((r) => chairWallFaults(r, all, new Set(pictures.flatMap((q) => (q.id ? [q.id] : []))), L.beats.flatMap((q) => q.loneChairs ?? []), wet)), ...(b.loneChairs ?? []).flatMap((r) => loneChairFaults(r, all, wet))];
      if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`);
      for (const r of b.chairWalls ?? []) chairWalls.push(layChairWall(r, pictures, put, (x, y) => { pick({ type: 'flower', botanicalVariant: 'orchid', x, y, arc: true }); const q = collectibles[collectibles.length - 1]; q.collected = true; return q.id; }, all, L.beats.flatMap((q) => q.loneChairs ?? []), wet));
      for (const r of b.loneChairs ?? []) loneChairs.push(layChair(r, all, put, wet));
      for (const r of b.fallenChairs ?? []) { if (!all.some((q) => q.y === r.floor && r.x - 120 > q.x0 && r.x + 120 < q.x1)) throw new Error(`direct level ${config.id}: beat '${b.name}': the chair on its back at x ${r.x}: no floor for 120 px to both sides of it, to push it from and to stand on`); fallenChairs.push(layFallenChair(r, put)); }
    }
    if (b.friends) {
      // (its steps and its light's ledge laid now, broken: not there until each friend lands, friends.ts)
      const { laid, platforms: fp } = friendPlatforms(b.friends, () => pid++);
      platforms.push(...fp);
      friendRows.push({ ...b.friends, beat: b.name });
      friends.push({ foot: b.friends.foot, dir: b.friends.foot >= L.spawn.x ? 1 : -1, pieces: laid });
    }
    for (const f of b.frogLines ?? []) frogLines.push({ ...f, id: frogLines.length + 1 });
    for (const w of b.walkers ?? []) walkers.push({ ...w });
    for (const l of b.lianas ?? []) { const v = lianaVine(l, vines.length + 1); vines.push(v); if (!l.free) lianas.push(v); }
    for (const d of b.drips ?? []) pods.push(dripPod(d, pods.length + 1));
    for (const c of b.caps ?? []) { const q = capPlatform(c, pid++); platforms.push(q); caps.push(q); }
    limbs.push(...(b.limbs ?? []));
    for (const d of b.backdrops ?? []) {
      backdrops.push({ ...d });
      // (ENG-W5C: the hollow arch is solid over its opening, just as wide as it is drawn; its picture is the backdrop's)
      if (d.kind === 'treeArch') platforms.push({ id: pid++, x: d.x - TREE_ARCH.w / 2, y: d.floor - TREE_ARCH.high - TREE_ARCH.solid, width: TREE_ARCH.w, height: TREE_ARCH.solid, type: 'solid', style: 'log', art: 'kit' } as Platform);
    }
    for (const c of b.cascades ?? []) cascades.push({ x0: c.x0, x1: c.x1, top: c.top, bottom: c.floor });
    for (const g of b.gusts ?? []) {
      const z = { kind: 'wind' as const, x0: g.x0, x1: g.x1, top: g.floor - (g.up ?? GUST.up), bottom: g.floor + GUST.down, baseY: g.floor, dir: g.dir, period: g.period ?? GUST.period, warn: g.warn ?? GUST.warn, active: g.active ?? GUST.active, force: g.force ?? GUST.force, offset: g.offset ?? 0 };
      zones.push(z as Zone);
      gustRows.push({ zone: z, chimes: g.chimes, beat: b.name });
      for (const x of g.chimes) chimes.push({ x, y: g.floor, zone: zones.length - 1 });
    }
    for (const f of b.feathers ?? []) feathers.push({ x: f.x, from: { ...f.from }, to: { ...f.to } });
    for (const d of b.dives ?? []) dives.push(setting === 'easy' ? diveEasy(d) : structuredClone(d));
    for (const w of b.shows ?? []) shows.push({ x: w.x, floor: w.floor, to: { ...w.to } });
    for (const l of b.looks ?? []) looks.push({ ...l });
    for (const c of b.sprays ?? []) sprays.push({ x0: c.x0, x1: c.x1, top: c.top, bottom: c.floor });
    for (const k of b.slideRocks ?? []) slideRockRows.push({ ...k, beat: b.name });
    if (b.edgeExit) {
      if (edgeExit) throw new Error(`direct level ${config.id}: beat '${b.name}': a second last lip (one a stage)`);
      edgeExit = { ...b.edgeExit };
    }
    for (const m of b.moss ?? []) moss.push({ ...m, pts: m.pts.map((q) => ({ ...q })), ends: [...m.ends] as MossRun['ends'], ...(m.lips ? { lips: [...m.lips] } : {}) });
    for (const d of b.riverDoors ?? []) riverDoors.push({ ...d });
    for (const { putBack, ...l } of b.ledges ?? []) { ledges.push({ ...l }); checked.push({ ...l, ...(putBack ? { putBack } : {}) }); }
    for (const z of b.spores ?? []) {
      const bad = [
        !(z.x1 > z.x0) && `its x0..x1 (${z.x0}..${z.x1}) is empty`,
        !(z.period > 0 && z.warn >= 0 && z.active > 0 && z.warn + z.active < z.period) && `its clock (period ${z.period}, warn ${z.warn}, active ${z.active}) does not fit`,
      ].filter(Boolean);
      if (bad.length) throw new Error(`direct level ${config.id}: spore puff in beat '${b.name}': ${bad.join('; ')}`);
      zones.push({
        kind: 'spore', x0: z.x0, x1: z.x1, top: z.floor - 220, bottom: z.floor + 20, baseY: z.floor, dir: 1, period: z.period, warn: z.warn, active: z.active,
        offset: z.offset ?? 0, force: 0, emit: [Math.round((z.x0 + z.x1) / 2)],
      } as Zone);
    }
    for (const r of b.leads ?? []) leads.push({ ...r, beat: b.name });
    for (const _n of b.nights ?? []) zones.push({ kind: 'dark', ...nightZone(b, L.height) }); // (ENG-W6LIGHTS)
    for (const d of b.dark ?? []) {
      zones.push({
        kind: 'dark', x0: d.x0, x1: d.x1, top: d.floor - 320, bottom: d.floor + 260, baseY: d.floor, dir: 1, period: 1, warn: 0, active: 1, force: 0, offset: 0, glow: true,
        lights: [
          ...(d.glows ?? []).map((g) => ({ x: g.x, y: g.y, r: GLOW_R, sleep: !g.awake, id: lid++ })),
          ...(d.patches ?? []).map((p) => ({ x: p.x, y: p.root + PATCH_HANG, r: p.r, id: lid++ })),
          ...(d.pools ?? []).map((x) => ({ x, y: d.floor - POOL.up, r: POOL.r })),
          ...(d.shine ?? []).map((l) => ({ x: l.x, y: l.y, r: l.r })),
          ...(d.mushrooms ?? []).map((x) => mushroomLight(x, d.floor)),
        ],
      } as Zone);
      for (const x of d.mushrooms ?? []) mushrooms.push({ x, floor: d.floor, beat: b.name });
    }
    for (const a of b.animals ?? []) {
      const body = BODY[a.kind];
      kinds.add(a.kind);
      if (a.tangle) tangle.add(a.kind);
      enemies.push({
        id: eid++, type: a.kind, x: a.x, y: a.floor - body.up, vx: 0, vy: 0, width: body.width, height: body.height, hp: body.hp, maxHp: body.hp, facing: a.facing,
        patrolMinX: a.min, patrolMaxX: a.max, ...(a.free ? { kitFree: true } : {}), attackCooldown: 1.2, telegraphTimer: 0, isAttacking: false, animTimer: 0, hitFlashTimer: 0, defeated: false, koTimer: 0, behaviorTimer: 0,
      } as Enemy);
    }
    for (const w of b.wants ?? []) {
      const def = WANT_KINDS[w.kind];
      if (!def) throw new Error(`direct level ${config.id}: want '${w.id}' in beat '${b.name}': no want kind '${w.kind}' (wants/kinds.ts)`);
      const laid: WantLaid = { ...w };
      // (its hook: a bare root, the empty one beside it that he hangs from)
      if (w.hook) ropes.push({ id: ropes.length + 1, x0: w.hook.x0, x1: w.hook.x1, y: w.floor - w.hook.up, g0: w.floor, g1: w.floor, required: false, look: 'root', speed: ROOT_SPEED } as Rope);
      // (what it opens: a wall on its floor, drawn by the want's art, lifted when it is calmed)
      if (w.opens) {
        const h = w.opens.h ?? WANT_WALL.h;
        // (the post's picture scaled to the wall's height: its width with it, so what he bumps is what he sees)
        const ww = Math.round((WANT_WALL.w * h) / WANT_WALL.h);
        laid.wall = pid;
        platforms.push({ id: pid++, x: w.opens.x - ww / 2, y: w.opens.floor - h, width: ww, height: h, type: 'solid', style: 'log', art: 'kit' } as Platform);
      }
      // (its body: the animal it plays, laid under its want)
      if (def.body) {
        const kind = def.body as Animal;
        const body = BODY[kind];
        if (!body) throw new Error(`direct level ${config.id}: want '${w.id}' in beat '${b.name}': its body '${def.body}' is no animal a direct level lays`);
        kinds.add(kind);
        enemies.push({
          id: eid++, type: kind, x: w.x, y: w.floor - body.up, vx: 0, vy: 0, width: body.width, height: body.height, hp: body.hp, maxHp: body.hp, facing: w.facing ?? -1,
          patrolMinX: w.lane?.x0 ?? w.x, patrolMaxX: w.lane?.x1 ?? w.x, attackCooldown: 1.2, telegraphTimer: 0, isAttacking: false, animTimer: 0, hitFlashTimer: 0, defeated: false, koTimer: 0, behaviorTimer: 0, kitWant: w.id,
        } as Enemy);
      }
      wantRows.push({ ...laid, beat: b.name });
    }
    for (const r of b.rails ?? []) {
      const bad = railFaults(r.pts);
      const [a, z] = bad.length ? [0, 0] : railEnds(r.pts);
      const [l0, l1] = r.loop ?? [a, z];
      if (!bad.length && (a < 0 || z > L.width)) bad.push(`its rail (x ${a}..${z}) runs out of the world (0..${L.width})`);
      if (!bad.length && !(l0 >= a && l1 <= z && l1 >= l0)) bad.push(`its loop (${l0}..${l1}) is not on its rail (${a}..${z})`);
      if (!bad.length && !(r.at >= l0 && r.at <= l1)) bad.push(`its head starts at x ${r.at}, off its loop (${l0}..${l1})`);
      if (bad.length) throw new Error(`direct level ${config.id}: rail in beat '${b.name}': ${bad.join('; ')}`);
      kinds.add(r.kind);
      const y = railY(r.pts, r.at);
      enemies.push({
        id: eid++, type: r.kind, x: r.at, y, vx: 0, vy: 0, width: RAIL_HEAD.width, height: RAIL_HEAD.height, hp: RAIL_HEAD.hp, maxHp: RAIL_HEAD.hp, facing: r.facing ?? 1,
        patrolMinX: l0, patrolMaxX: l1, attackCooldown: 1.2, telegraphTimer: 0, isAttacking: false, animTimer: 0, hitFlashTimer: 0, defeated: false, koTimer: 0, behaviorTimer: 0,
        asleep: true, kitRail: r.pts.map((p) => ({ x: p.x, y: p.y })),
      } as Enemy);
    }
    for (const f of b.ferns ?? []) bushes.push({ x: f.x, w: FERN_W, y: f.floor, kind: 'grotto' });
    for (const f of b.flags ?? []) { checkpoints.push({ x: f.x, y: f.floor, reached: false, ...(f.swim ? { swim: true as const } : {}), ...(f.own ? { own: true as const } : {}), ...met() }); flagBeat.push({ x: f.x, y: f.floor, bi }); }
    // [ENG-W5F] (a golden orchid post is a checkpoint like a flag; a wilted one is shut until he plants: pieces/darePiece.ts)
    for (const f of b.posts ?? []) { checkpoints.push({ x: f.x, y: f.floor, reached: false, post: true, ...(f.wilted ? { closed: true as const } : {}), ...met() }); if (!f.wilted) flagBeat.push({ x: f.x, y: f.floor, bi }); }
    // (a lantern is a checkpoint like a flag, and a lure post: hush.ts)
    for (const l of b.lanterns ?? []) { lanterns.push({ x: l.x, y: l.floor }); checkpoints.push({ x: l.x, y: l.floor, reached: false, ...met() }); flagBeat.push({ x: l.x, y: l.floor, bi }); }
    for (const f of b.leaves ?? []) leaves.push({ x0: f.x0, x1: f.x1, y: f.floor });
    for (const q of b.pebbles ?? []) pebbleRows.push({ ...q, beat: b.name });
    for (const q of b.beads ?? []) beadRows.push({ ...q, beat: b.name });
    for (const c of b.curtains ?? []) { curtains.push({ x: c.x, y: c.floor }); bushes.push({ x: c.x - HUSH.curtain.w / 2, w: HUSH.curtain.w, y: c.floor, kind: 'curtain' }); }
    if (b.lamp) lamp.push({ x0: b.lamp.x0, x1: b.lamp.x1 ?? L.width });
    for (const q of b.panels ?? []) panels.push({ id: q.id, x: q.x, y: q.floor });
    if (b.claw) claw.stretches.push({ x0: b.claw.x0, x1: b.claw.x1 ?? L.width });
    if (b.tug) claw.tugs.push({ x: b.tug.x, toward: b.tug.toward });
    for (const h of b.horns ?? []) horns.push(h.x);
    if (b.face) gorge.faces.push({ x0: b.face.x0, x1: b.face.x1, top: b.face.top, bottom: b.face.bottom ?? L.height });
    for (const q of b.lips ?? []) gorge.lips.push({ x: q.x, y: q.y, ...(q.w !== undefined ? { w: q.w } : {}), ...(q.flip ? { flip: true } : {}) });
    if (b.mist) gorge.mists.push({ x0: b.mist.x0, x1: b.mist.x1, top: b.mist.top, bottom: L.height });
    for (const q of b.patience ?? []) patienceRows.push({ ...q, beat: b.name });
    for (const m of b.monkeys ?? []) monkeyRows.push({ ...m, beat: b.name });
    for (const f of b.fruit ?? []) fruitRows.push({ ...f, beat: b.name });
    for (const q of b.notches ?? []) notches.push({ ...q });
    for (const v of b.views ?? []) views.push({ ...v, at: { ...(v.at ?? L.exit) } });
    for (const v of b.veils ?? []) veilRows.push({ ...v });
    for (const g of b.winchGates ?? []) gateRows.push({ ...g });
    for (const q of b.rocks ?? []) {
      rocks.push({ x: q.x, top: q.top ?? q.floor - ROCK_ROW.top, land: q.floor, every: q.every, warn: q.warn, offset: q.offset ?? 0, ...(q.air ? { air: true } : {}) });
      rockTip ??= q.say;
    }
    for (const h of b.hearts ?? []) pick({ type: 'heart', x: h.x, y: h.floor - HEART_UP });
    // (a fern that holds a thing is a hidden relic, as the old builder's (protoStage.ts thingFern): its search, find and count are the
    //  engine's; the fern row keeps what the fern itself does: fernPiece.ts)
    for (const f of b.searchFerns ?? []) {
      const relic = f.holds === 'thing' ? cid : undefined;
      if (f.thing && !THINGS.includes(f.thing)) throw new Error(`direct level ${config.id}: search fern in beat '${b.name}': no painted thing '${f.thing}' (${THINGS.join(', ')})`);
      // (shown as text: an id becomes its words, fernPiece.ts thingWords)
      const named = f.name ?? f.thing;
      const words = named ? thingWords(named) : undefined;
      if (relic !== undefined) pick({ type: 'relic', hidden: true, x: f.x, y: f.floor - 26, ...(words ? { thing: words } : {}) });
      searchFerns.push({ x: f.x, y: f.floor, holds: f.holds, ...(relic !== undefined ? { relic } : {}), ...(f.thing ? { thing: f.thing } : {}), ...(f.name ? { name: thingWords(f.name) } : {}), ...(f.say ? { say: f.say } : {}), beat: b.name, ...(f.door ? { doorRow: true as const } : {}) });
    }
    for (const h of b.hollows ?? []) hollowRows.push({ ...h, beat: b.name });
    for (const [k, dx, dy] of b.troop?.petals ?? []) { const m = b.troop!.monkeys[k]; pick({ type: 'flower', botanicalVariant: 'hibiscus', thrown: true, x: Math.round(m.x + dx), y: Math.round(m.y + dy) }); } // (8-3: on the way of a good throw)
    for (const p of b.petals ?? []) for (let i = 0; i < p.n; i++) pick({ type: 'flower', botanicalVariant: 'hibiscus', x: p.x + i * (p.apart ?? 170), y: p.floor - PETAL_UP, ...(p.own ? { own: true as const } : {}) });
    for (const r of b.trolleys ?? []) {
      const tr: Trolley = { x0: r.x0, x1: r.x1, y: r.floor, home: r.home ? (r.home === 'left' ? -1 : 1) : L.spawn.x <= r.x0 ? 1 : -1, ...(r.start !== undefined ? { start: r.start } : {}), ...(r.id ? { id: r.id } : {}), ...(r.rail ? { rail: { x0: 0, x1: 0, plank: 0, ...(r.rail === 'only' ? { only: true as const } : {}) } } : {}) };
      const hx = trolleyHomeX(tr);
      tr.body = pid++;
      platforms.push({ id: tr.body, x: hx, y: r.floor - TROLLEY.h, width: TROLLEY.w, height: TROLLEY.h, type: 'solid', style: 'log', art: 'kit' } as Platform);
      tr.seatId = pid++;
      // (the seat: a soft step on its footplate, a block to the bed so he hops onto it, never walks into it; folded away until offered)
      platforms.push({ id: tr.seatId, x: hx - TROLLEY.seatOut, y: r.floor - TROLLEY.seatUp, width: TROLLEY.seatW, height: Math.max(L.height - (r.floor - TROLLEY.seatUp), GROUND_MIN), type: 'solid', style: 'log', art: 'kit', soft: true, broken: true } as Platform);
      trolleys.push(tr);
    }
    for (const f of b.figures ?? []) figures.push({ name: f.name, x: f.x, y: f.floor, dir: f.facing ?? (L.spawn.x <= f.x ? -1 : 1), size: f.size ?? FIGURE_H[f.name] });
    for (const o of b.shyOrchids ?? []) shy.push({ x: o.x, y: o.floor, w: o.w ?? SHY.w, ...(o.opens !== undefined ? { opens: o.opens } : {}) });
    for (const c of b.carvings ?? []) {
      const w = MEECA_WARNINGS.find((m) => m.id === c.warn);
      if (!w) throw new Error(`direct level ${config.id}: beat '${b.name}': no warning '${c.warn}' to carve (meecaLines.ts MEECA_WARNINGS)`);
      // (her own words until the stage starts and reads what the player cut; the words at his eye level, as 5-1's first tree)
      carved.push({ x: c.x, y: c.floor - 196, lines: [...w.lines], size: c.size ?? 32, trunk: { ground: c.floor, w: 128, h: 470 }, warn: c.warn });
    }
    for (const t of b.tables ?? []) tables.push({ x: t.x, y: t.floor, card: t.card });
    for (const m of b.blooms ?? []) {
      const w = m.w ?? BLOOM_W;
      platforms.push({ id: pid++, x: m.x - w / 2, y: m.y, width: w, height: 30, type: 'bouncy' } as Platform);
      bloomPlats.push(platforms[platforms.length - 1]);
    }
    // ── ENG-W5C ── (each chair's seat and back, not solid till the stage runs, w5ChairsPlay.ts; but the first of a ladder's is laid where it ends, a
    //  step, so the level check climbs by it)
    for (const m of b.cushions ?? []) {
      const w = m.w ?? CUSHION_W;
      platforms.push({ id: pid++, x: m.x - w / 2, y: m.y, width: w, height: 30, type: 'bouncy', art: 'kit' } as Platform);
      bloomPlats.push(platforms[platforms.length - 1]);
      cushions.push({ x: m.x, y: m.y, w });
    }
    for (const r of b.chairs ?? []) {
      const s: ChairStretch = { x0: r.x0, x1: r.x1, y: r.floor, at: [...r.at], ...(r.lane || r.still ? { lane: r.lane ?? 'left' } : {}), ...(r.still ? { still: true as const } : {}), ...(r.bow === false ? { bow: false as const } : {}), ...(r.carry ? { carry: true as const } : {}), ...(r.lip ? { lip: true as const } : {}), ...(r.say ? { say: r.say } : {}), ...(r.ladder ? { ladder: { x: r.ladder.x, y: r.ladder.floor, ...(r.ladder.say ? { say: r.ladder.say } : {}), ...(r.ladder.thanks ? { thanks: r.ladder.thanks } : {}) } } : {}), ...(r.card ? { card: r.card } : {}), ...(r.id ? { id: r.id } : {}), ids: [] };
      newStretch(s).chairs.forEach((c, i) => {
        const step = !!s.ladder && i === 0;
        const part = chairParts(s, step ? { x: ladderStop(s), face: s.ladder!.x > ladderStop(s) ? 1 : -1 } : c), off = step ? {} : { broken: true };
        const seat = pid++, back = pid++;
        platforms.push({ id: seat, x: part.seat.x0, y: part.seat.y, width: part.seat.x1 - part.seat.x0, height: Math.max(L.height - part.seat.y, GROUND_MIN), type: 'solid', style: 'log', art: 'kit', soft: true, ...off } as Platform);
        platforms.push({ id: back, x: part.back.x0, y: part.back.y, width: part.back.x1 - part.back.x0, height: Math.max(L.height - part.back.y, GROUND_MIN), type: 'solid', style: 'log', art: 'kit', ...off } as Platform);
        s.ids!.push({ seat, back });
      });
      followers.push(s);
    }
    for (const r of b.dining ?? []) {
      const w = r.kind === 'back' ? DINING.backW : DINING.seatW, up = r.kind === 'seat' ? DINING.seatUp : DINING.tops[r.tier - 1];
      const d: DiningPiece = { kind: r.kind, x0: r.kind === 'table' ? r.x0 : r.x - w / 2, x1: r.kind === 'table' ? r.x1 : r.x + w / 2, y: r.floor, up, id: pid++ };
      platforms.push({ id: d.id, x: d.x0, y: d.y - up, width: d.x1 - d.x0, height: Math.max(L.height - (d.y - up), GROUND_MIN), type: 'solid', style: 'log', art: 'kit', ...(r.kind === 'seat' ? { soft: true } : {}) } as Platform);
      dining.push(d);
    }
    // (ENG-W5E)
    for (const r of b.pads ?? []) { const ps = r.at.map((a) => padPlatform(a, pid++)); padRows.push(r); padPlats.push(ps); platforms.push(...ps); }
    silkRows.push(...(b.silkLines ?? []).map((r) => ({ ...r })));
    if (b.bow) bows.push({ ...b.bow });
    if (b.firefly) {
      if (firefly) throw new Error(`direct level ${config.id}: beat '${b.name}': a second firefly (one a level)`);
      // (ENG-LIGHT: `when`, a moment of the level's own light)
      if (b.firefly.when && !L.light?.some((q) => lightMoment(q.mood) === b.firefly!.when)) throw new Error(`direct level ${config.id}: beat '${b.name}': the firefly waits for '${b.firefly.when}', which its light never brings`);
      firefly = { ...b.firefly };
    }
    layFeast(feast, groundCloths(b), { nextId: () => pid++, platforms, vines, moss, petal: (x, y) => pick({ type: 'flower', botanicalVariant: 'orchid', x, y }), height: L.height, way: L.exit.x >= L.spawn.x ? 1 : -1 }); // (ENG-W5D)
    // ── ENG-W5H ──
    moonRows.push(...(b.moons ?? []));
    roomRows.push(...(b.rooms ?? []));
    if (b.crowd) {
      if (crowd) throw new Error(`direct level ${config.id}: beat '${b.name}': a second crowd (one a level)`);
      crowd = b.crowd;
    }
    // ── /ENG-W5H ──
    for (const r of b.softBeds ?? []) {
      const bed = softBedOf(r.kind, r.take ? (r.take === 'A' ? 0 : 1) : ((Math.round(r.x / 97) % 2) as 0 | 1));
      const id = pid++;
      platforms.push({ id, x: r.x - bed.w / 2, y: r.floor - bed.up, width: bed.w, height: Math.max(L.height - (r.floor - bed.up), GROUND_MIN), type: 'solid', style: 'log', art: 'kit', soft: true } as Platform);
      beds.push({ piece: bed.piece, x: r.x, y: r.floor, up: bed.up, id, w: bed.w });
    }
    for (const r of b.props ?? []) {
      const d = HOP_PROP[r.kind];
      const id = pid++;
      // (solid only where the painting stands at its top's height: w5Kit.ts propSpan)
      const sp = propSpan({ kind: r.kind, x: r.x, flip: !!r.flip });
      platforms.push({ id, x: sp.x0, y: r.floor - d.h, width: sp.x1 - sp.x0, height: Math.max(L.height - (r.floor - d.h), GROUND_MIN), type: 'solid', style: 'log', art: 'kit', ...(d.soft ? { soft: true } : {}) } as Platform);
      if (r.rocks && r.kind !== 'cup') throw new Error(`direct level ${config.id}: props: the ${r.kind} at ${r.x}: only a cup rocks`);
      props.push({ kind: r.kind, x: r.x, y: r.floor, ...(r.flip ? { flip: true } : {}), ...(r.rocks ? { rocks: true } : {}), id });
    }
    for (const s of b.stumps ?? []) {
      const at = stumpPetalAt({ x: s.x, y: s.floor, petalId: 0 });
      const petalId = cid;
      pick({ type: 'flower', botanicalVariant: 'orchid', x: at.x, y: at.y });
      stumps.push({ x: s.x, y: s.floor, petalId, ...(s.id ? { id: s.id } : {}) });
    }
    // (a keepsake or a book is hidden, crouched for beside a fern; a note or the snail lies in plain sight: the find's own kind, the same
    //  rule as stageGenerator.ts addFinds; REL-0109, 3-5's keepsake)
    for (const f of b.finds ?? []) {
      const kind = FIND_BY_ID[f.id]?.kind;
      if (f.plain && !PLAIN_FINDS[f.id]) throw new Error(`direct level ${config.id}: beat '${b.name}': the find '${f.id}' lies in plain sight and has no picture of its own (plainFindArt.ts PLAIN_FINDS: ${Object.keys(PLAIN_FINDS).join(', ')})`); // (ENG-W6LIGHTS)
      pick({ type: 'find', findId: f.id, hidden: !f.plain && kind !== undefined && kind !== 'note' && kind !== 'snail', ...(f.plain ? { plain: true as const } : {}), ...(f.wordUp ? { wordUp: f.wordUp } : {}), x: f.x, y: f.floor - 26 });
    }
    if (b.thornGate) {
      const g = b.thornGate, on = platforms.find((p) => p.type === 'solid' && !p.broken && Math.abs(p.y - g.floor) < 2 && p.x <= g.x - 60 && p.x + p.width >= g.x + 60);
      const near = L.beats.flatMap((q) => q.flags ?? []).find((f) => Math.abs(f.x - g.x) < 200 && Math.abs(f.floor - g.floor) < 120);
      const bad = !on ? 'has no solid ground of its own, 60 px to each side' : near ? `stands ${Math.round(Math.abs(near.x - g.x))} px from a flag (200): he would walk out of the level by mistake` : L.beats.filter((q) => q.thornGate).length > 1 ? 'is not the only one' : '';
      if (bad) throw new Error(`direct level ${config.id}: beat '${b.name}': the thorn gate at x ${g.x} ${bad}`);
      pick({ type: 'thorn_gate', x: g.x, y: g.floor - 40 });
    }
    for (const s of b.says ?? []) {
      if (s.beforeX !== undefined && !(s.beforeX >= s.x)) throw new Error(`direct level ${config.id}: line '${s.text}' in beat '${b.name}': its beforeX ${s.beforeX} is under its x ${s.x} (it could never be said)`);
      const past = s.passX === undefined ? '' : !(s.passX > s.x) ? `is not past its x ${s.x}` : s.beforeX !== undefined && s.passX < s.beforeX ? `is short of its beforeX ${s.beforeX}` : '';
      if (past) throw new Error(`direct level ${config.id}: line '${s.text}' in beat '${b.name}': its passX ${s.passX} ${past} (it would go before it is read)`);
    }
    // (a line about a want, and a line that waits on a moment, only as the level says (Say.about, Say.on), each checked: a name no
    //  want of this level has, or a moment none publishes, is a lay error, never silence. ENG-CAM39 job 4b: inferred from the beat,
    //  3-9's "Can we hurry?" was about the salamander laid in its beat and closed 2 s after it showed)
    for (const s of b.says ?? []) {
      for (const id of s.about ?? []) if (!levelWants.some((w) => w.id === id)) throw new Error(`direct level ${config.id}: line '${s.text}' in beat '${b.name}': it is about '${id}', no want of this level (${levelWants.map((w) => w.id).join(', ') || 'none'})`);
      if (L.dotAway && (!s.story || s.story === 'Dot')) throw new Error(`direct level ${config.id}: line '${s.text}' in beat '${b.name}': Dot is away on this level: name who says it (story)`); // (ENG-W6LIGHTS)
      const waits = waitFault(s, levelMoments); // ENG-W5T
      if (waits) throw new Error(`direct level ${config.id}: line '${s.text}' in beat '${b.name}': ${waits}`);
      if (s.on !== undefined && !levelMoments.has(s.on)) throw new Error(`direct level ${config.id}: line '${s.text}' in beat '${b.name}': it waits on '${s.on}', no moment this level's wants publish, nor its other rows (${[...levelMoments].join(', ') || 'none'})`);
      hints.push({ x: s.x, text: s.text, pad: s.text, keys: s.text, ...(s.band ? { band: s.band } : {}), ...(s.beforeX !== undefined ? { beforeX: s.beforeX } : {}), ...(s.passX !== undefined ? { passX: s.passX } : {}), ...(s.teach ? { teach: true as const } : {}), ...(s.thing ? { thing: s.thing } : {}), ...(s.warn ? { warn: true as const } : {}), ...(s.story ? { story: s.story } : {}), ...(s.about?.length ? { about: s.about } : {}), ...(s.on !== undefined ? { on: s.on } : {}), ...(s.after !== undefined ? { after: s.after } : {}), ...(s.unless !== undefined ? { unless: s.unless } : {}), ...(s.look ? { look: s.look } : {}), ...(s.does ? { does: s.does } : {}) });
    }
    // (ENG-SWIM: open water, and the petals along a swim, laid where the row puts them)
    rings.push(...(b.rings ?? [])); // (ENG-W6A)
    if (b.copies) {
      const q = b.copies;
      if (copies) throw new Error(`direct level ${config.id}: two hands that do what he did: one on a level`);
      if (!(q.x1 - q.x0 >= 300 && q.lies > q.x0 && q.lies < q.x1 && (!q.vine || (q.vine.x > q.x0 && q.vine.x < q.x1)))) throw new Error(`direct level ${config.id}: the hand that does what he did: a room 300 wide at least, and it and the vine inside`);
      copies = q;
    }
    if (b.hoard) {
      const bad = hoardFaults(b.hoard);
      if (hoards.length && !((b.hoard.from ?? 0) > (hoards.at(-1)!.row.from ?? 0))) bad.push('a second hoard that does not say where it begins, further on (`from`)');
      if (bad.length) throw new Error(`direct level ${config.id}: a thing in each hand: ${bad.join('; ')}`);
      const hoard = { row: b.hoard, doors: [] as number[], ropes: [] as number[] }; hoards.push(hoard);
      // (rolled up: their climbs are not there till he lets them down)
      for (const r of b.hoard.ropes ?? []) { const id = vines.length + 1; hoard.ropes.push(id); vines.push({ id, x: r.x, topY: r.top, bottomY: r.bottom, swaySpeed: 0, swayPhase: 0, vineType: 'tree_climb', rope: true, off: true } as Vine); }
    }
    if (b.visit) { const bad = visitFaults(b.visit); if (visit) bad.push('two doors to knock at: one on a level'); if (bad.length) throw new Error(`direct level ${config.id}: somebody who knocks: ${bad.join('; ')}`); visit = { row: b.visit, door: 0 }; }
    if (b.behind) {
      const bad = behindFaults(b.behind);
      if (behind) bad.push('two that follow him: one on a level');
      if (bad.length) throw new Error(`direct level ${config.id}: the one behind him: ${bad.join('; ')}`);
      behind = { row: b.behind, gates: [] };
    }
    if (b.slide) {
      if (slide) throw new Error(`direct level ${config.id}: two slides: one on a level`);
      slide = b.slide;
      checkpoints.push({ x: slide.flag.x, y: slide.flag.floor, reached: false, ...met() }); flagBeat.push({ x: slide.flag.x, y: slide.flag.floor, bi });
    }
    if (b.fight) {
      const q = b.fight, S = q.slab;
      if (!b.copies) throw new Error(`direct level ${config.id}: the rune only he can break: in the beat of the hand that does what he did`);
      if (!(S.x1 - S.x0 >= 100 && S.x0 > b.copies.x0 && S.x1 < b.copies.x1 && Math.min(Math.abs(S.x0 - (q.side < 0 ? b.copies.x0 : b.copies.x1)), Math.abs(S.x1 - (q.side < 0 ? b.copies.x0 : b.copies.x1))) >= 160)) throw new Error(`direct level ${config.id}: the rune only he can break: its slab, x ${S.x0}-${S.x1}, 100 wide at least and 160 px off the rune's wall`);
      if (b.copies.vine && Math.abs(b.copies.vine.x - (q.side < 0 ? b.copies.x0 : b.copies.x1)) < 120) throw new Error(`direct level ${config.id}: the rune only he can break: a vine hangs before it`);
      fight = q;
    }
    // [ENG-W6LIGHTS]
    if (b.dug) {
      const h = b.dug, bad = dugFaults(h);
      // (more than one on a level: ENG-W7DIG. He is in one of them at a time, so no two may share a place)
      const box = (q: DugHall) => [q.x0 - DUG_BAY.w, q.x0 + (dugCols(q) + 1) * DUG_BAY.w, q.y - 2 * DUG_BAY.h, dugTop(q, q.rows.length) + 400], B = box(h);
      if (dugs.some((q) => { const A = box(q); return A[0] < B[1] - 2 * DUG_BAY.w && A[1] - 2 * DUG_BAY.w > B[0] && A[2] < B[3] && A[3] > B[2]; })) bad.push('two dug halls in one place');
      // (a bank at its left; at its right one too, or, of one that falls, a floor where its way out comes through)
      const bank = (x: number, y: number) => platforms.some((p) => p.type === 'solid' && x > p.x && x < p.x + p.width && Math.abs(p.y - y) < 1 && p.y + p.height >= dugTop(h, h.rows.length)), right = h.x0 + dugCols(h) * DUG_BAY.w + 1, foot = h.falls ? dugTop(h, h.falls.door.r + 1) : h.y;
      if (!bank(h.x0 - 1, h.y)) bad.push(`the dug hall: no bank at its left, level with its floor (${h.y}) and as deep as the picture`);
      if (!bank(right, foot)) bad.push(`the dug hall: no ${h.falls ? "floor at its right where the door's way comes out" : 'bank at its right, level with its floor'} (${foot}) and as deep as the picture`);
      if (h.falls && !platforms.some((p) => p.type === 'solid' && right > p.x && right < p.x + p.width && Math.abs(p.y - h.y) < 1 && Math.abs(p.y + p.height - dugTop(h, h.falls!.door.r)) < 1)) bad.push(`the dug hall: no rock at its right over the door's way (from ${h.y} down to ${dugTop(h, h.falls.door.r)}): he would look out into the open`);
      if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`);
      const lays = (q: { x: number; y: number; w: number; h: number }, off?: true) => { platforms.push({ id: pid++, x: q.x, y: q.y, width: q.w, height: q.h, type: 'solid', style: 'moss_stone', art: 'hidden', relaid: true, ...(off ? { broken: true } : {}) } as Platform); return pid - 1; };
      lays({ x: h.x0, y: dugTop(h, h.rows.length), w: dugCols(h) * DUG_BAY.w, h: 400 });
      const ids = dugBlocks(h).map((q) => lays(q)), lumps: number[] = [];
      let shut: [number, number] | undefined;
      // (one that falls: as many blocks as any dig of it can need lie ready, off, and are laid as it goes; what stands on its bays is the stage's own)
      if (h.falls) {
        for (let k = ids.length; k < Math.ceil(dugCols(h) / 2) * (h.rows.length - 1); k++) ids.push(lays({ x: h.x0, y: dugTop(h, h.rows.length) + 40, w: 10, h: 10 }, true));
        if (h.falls.shut) shut = [h.x0 + SHUT.at, h.x0 + dugCols(h) * DUG_BAY.w].map((x) => lays({ x, y: h.y - SHUT.high, w: SHUT.wide, h: SHUT.high })) as [number, number];
        // (and the lumps of what falls: as many as any dig of it can leave, dugLumps.ts)
        for (let k = 0; k < mostLumps(h); k++) lumps.push(lays({ x: h.x0, y: dugTop(h, h.rows.length) + 40, w: 10, h: 10 }, true));
        h.falls.stands?.forEach((what, c) => { if (what) pick(what === 'heart' ? { type: 'heart', x: h.x0 + (c + 0.5) * DUG_BAY.w, y: h.y - 34 } : { type: 'flower', botanicalVariant: 'orchid', x: h.x0 + (c + 0.5) * DUG_BAY.w, y: h.y - 34 }); });
      }
      // (petals in its rock: where they come to lie is known when it has fallen, dugFinds.ts)
      const finds = Array.from({ length: (h.falls?.finds ?? 0) + (h.falls?.seeds ?? 0) }, (_, k) => { pick({ type: 'flower', botanicalVariant: 'orchid', x: h.x0 + (k + 1.5) * DUG_BAY.w, y: dugTop(h, h.rows.length) - DUG_BAY.h / 2, hidden: true }); return cid - 1; });
      if (h.falls?.prize) {
        if (!PLAIN_FINDS[h.falls.prize]) throw new Error(`direct level ${config.id}: beat '${b.name}': the find '${h.falls.prize}' in its hall's rock has no picture of its own (plainFindArt.ts PLAIN_FINDS)`);
        pick({ type: 'find', findId: h.falls.prize, plain: true, x: h.x0 + 1.5 * DUG_BAY.w, y: dugTop(h, h.rows.length) - DUG_BAY.h / 2, hidden: true }); finds.push(cid - 1);
      }
      dugs.push({ ...h, ...(h.falls ? { blocks: ids, lumps, ...(shut === undefined ? {} : { shut }) } : {}), ...(finds.length ? { finds } : {}) });
      dugOwn.push([...ids, ...lumps, ...(shut ?? [])]);
    }
    if ((b.nights?.length ?? 0) > 1) throw new Error(`direct level ${config.id}: beat '${b.name}' has ${b.nights!.length} nights: one`);
    if (b.fireflies || b.nights?.length) fireflies.push({ ...b.fireflies, ...b.nights?.[0], x0: b.x0, x1: b.x1 });
    // [/ENG-W6LIGHTS]
    lunch.push(...(b.lunch ?? [])); sitters.push(...(b.sits ?? [])); naps.push(...(b.naps ?? [])); for (const q of b.naps ?? []) if (q.petal && q.floor !== undefined) pick({ type: 'flower', botanicalVariant: 'hibiscus', ...noseOf(q), held: true }); platforms.push(...layQueues(b.lunch ?? [], () => pid++)); // (ENG-W6BASKET: and the rafts he stands on)
    theV.push(...(b.theV ?? [])); // (ENG-W6A)
    // (ENG-W6MUD: each heap of mud a platform, solid till it is dug; a petal in it is laid as any petal)
    dotRows.push(...(b.dot ?? [])); jacks.push(...(b.jackfruit ?? [])); if (b.bell) bells.push(b.bell); prints.push(...(b.prints ?? []));
    for (const r of b.digs ?? []) {
      digs.push({ ...r, plat: pid });
      platforms.push(digPlatform(r, pid++));
      if (r.holds === 'petal') pick({ type: 'flower', botanicalVariant: 'hibiscus', x: (r.x0 + r.x1) / 2, y: r.kind === 'plug' ? (r.top + r.floor) / 2 : r.floor - 46 });
    }
    inDark.push(...(b.inDark ?? [])); // (ENG-W6LEAF)
    for (const w of [...(b.water ?? []), ...(b.troughs ?? []).map(troughWater)]) {
      water.push({ ...w }); // (its own copy: a tide takes a puddle away, and the next start finds it as it was written; ENG-W6TIDE)
      for (const q of w.roots ?? []) platforms.push({ id: pid++, x: q.x0, y: w.y - q.up, width: q.x1 - q.x0, height: q.up + ROOT_UNDER, type: 'solid', style: 'log', art: 'stilt' } as Platform);
      for (const [x, y] of w.petals ?? []) pick({ type: 'flower', botanicalVariant: 'hibiscus', x, y });
    }
    // [ENG-W6TIDE: a tide is one of the open waters, laid at its highest mark, and its floats are floors on it]
    for (const t of b.tides ?? []) {
      const floatIds = (t.floats ?? []).map((f) => {
        platforms.push({ id: pid, x: f.x, y: deckAt(f, topMark(t)), width: f.w, height: FLOATS[f.kind].h, type: 'solid', style: 'log', art: 'kit', rises: true } as Platform);
        return pid++;
      });
      const mastIds = (t.masts ?? []).map((m): [number, number] => {
        const { lying, nest } = mastFloors(m);
        platforms.push({ id: pid, ...lying, type: 'solid', style: 'log', art: 'kit', rises: true } as Platform, { id: pid + 1, ...nest, type: 'solid', style: 'log', art: 'kit', rises: true, broken: true } as Platform);
        pid += 2;
        return [pid - 2, pid - 1];
      });
      tides.push({ ...t, water: -1, floatIds, ...(mastIds.length ? { mastIds } : {}) });
      for (const [x, y] of t.petals ?? []) pick({ type: 'flower', botanicalVariant: 'hibiscus', x, y });
    }
    lookAlong.push(...(b.lookAlong ?? []));
    thorns.push(...(b.thorns ?? []));
    for (const w of b.wheels ?? []) {
      platforms.push({ id: pid, x: w.x - WHEEL.w / 2, y: w.floor - WHEEL.h, width: WHEEL.w, height: WHEEL.h, type: 'solid', style: 'log', art: 'kit' } as Platform);
      wheels.push({ ...w, post: pid++ });
    }
    for (const t of b.tanks ?? []) {
      const B = tankBoxes(t), lay = (q: { x: number; y: number; width: number; height: number }, more: Partial<Platform> = {}) => { platforms.push({ id: pid, ...q, type: 'solid', style: 'log', art: 'kit', ...more } as Platform); tankOwn.add(pid); return pid++; };
      tanks.push({ ...t, raft: lay(B.raft, { rises: true } as Partial<Platform>), gate: lay(B.gate, { broken: true }) });
      for (const q of B.walls) if (q.height > 0) lay(q);
    }
    for (const c of b.buckets ?? []) {
      const w = c.w ?? BUCKET.w;
      buckets.push({ ...c, ids: Array.from({ length: bucketCount(c) }, (_, i) => {
        platforms.push({ id: pid, x: c.x - w / 2, y: bucketY(c, i, 0), width: w, height: BUCKET.h, type: 'solid', style: 'log', art: 'kit', rises: true } as Platform);
        return pid++;
      }) });
    }
    // [/ENG-W6TIDE]
    for (const w of b.softWater ?? []) safeWater.push({ x0: w.x0, x1: w.x1, backX: w.back.x, backY: w.back.floor });
    for (const g of b.giants ?? []) {
      const { floor, closing, then, ...row } = g;
      const wallOf = (c: Giant['closing']): Pick<GaitDef, 'closing'> => {
        if (!c) return {};
        const wall = pid++;
        platforms.push({ id: wall, x: c.wall.x0, y: c.wall.top, width: c.wall.x1 - c.wall.x0, height: floor - c.wall.top, type: 'solid', style: 'moss_stone' } as Platform);
        return { closing: { sniff: c.sniff, steps: c.steps, out: c.out, wall, ...(c.nose ? { nose: true as const } : {}) } };
      };
      let last: GaitDef = { ...row, id: gaits.length + 1, y: floor, ...wallOf(closing) };
      gaits.push(last);
      // (ONE BODY: each next stretch starts where the one before it ends, and is told whose body it is)
      for (const n of then ?? []) {
        const { closing: c, normal, easy, ...own } = n;
        // (the dark is each stretch's own word too: only a body's FIRST stretch comes out of it, only its last goes into it)
        const { trail: _t, sleeps: _s, band: _b, prints: _p, firmEvery: _f, closing: _c, fromDark: _d, intoDark: _i, ...kept } = last;
        last = { ...kept, ...own, normal: normal ?? last.normal, easy: easy ?? last.easy, id: gaits.length + 1, after: last.id, x: last.x + last.dir * last.far, ...wallOf(c) };
        gaits.push(last);
      }
    }
  }
  if (golemBrows.length > 1 || (golemBrows.length && !L.endsSelf)) throw new Error(`direct level ${config.id}: a brow ends its level by itself: one of them, and endsSelf`);
  const lastDoors = ways.filter((q) => q.ends.door).length; // (twoWays.ts EndDoor, ENG-W78)
  if (lastDoors > 1 || (lastDoors && !L.endsSelf)) throw new Error(`direct level ${config.id}: a tower's last door ends its level by itself: one of them, and endsSelf`);
  // (the night tree ends it as he sleeps in the last of its trees; one that begins again never does. ENG-W6LIGHTS)
  let lastTree = nightTree; while (lastTree?.next) lastTree = lastTree.next;
  if (swoop?.hill && !swoop.foot && !L.endsSelf) throw new Error(`direct level ${config.id}: a flight with a hill behind its last bed ends its level by itself: endsSelf`); // (ENG-SWIM)
  if (L.endsSelf && !L.sleepwalk && !golemBrows.length && !lastDoors && !flips.some((q) => q.short !== undefined) /* (ENG-W5H) */ && !L.greatMoth && !swoop?.hill && !homeRoads.length && !ferry && !(lastTree && !lastTree.row.again) && !L.beats.some((b) => b.guardian) /* (his last round does: pieces/guardianPiece.ts ends) */ && !L.beats.some((q) => q.bentTrees?.some((t) => t.goal || t.mouth)) /* (ENG-STEPFOOT) */) throw new Error(`direct level ${config.id}: it ends by itself, and nothing in it does`);
  // (a level that ends by itself has no shrine: nothing to reach, and nobody tells him to)
  const overIt = slabOver(L.beats.flatMap((b) => b.words ?? []), L.exit); // (ENG-W7DIG)
  if (!L.endsSelf) pick({ type: 'exit_totem', x: L.exit.x, y: L.exit.floor - SHRINE_UP, ...(great ? { own: true as const } : {}), ...(overIt === undefined ? {} : { under: overIt }) });
  const badThreads = checkThreads(threads, fuses, (L.clocks ?? []).map((c) => c.id), { ledges, tempo: !!L.tempo });
  if (badThreads.length) throw new Error(`direct level ${config.id}: ${badThreads.join('; ')}`);
  // (every writer of a footfall beat the level lays goes into this list: one writer a beat, footBeat.ts)
  // (the giants of one creature share a beat's name, a stretch each, all written by the one gait piece: ONE writer a name, 'gait'. A
  //  giant and a script on one name are two writers and are refused; two giants on one name whose stretches overlap are refused by
  //  gaitsFaults, one creature walking one stretch at a time)
  const writers = [...walkers.map((w, i) => ({ beat: w.beat, by: `walker ${i + 1}` })), ...[...new Set(gaits.map((g) => g.beat))].map((beat) => ({ beat, by: 'gait' }))];
  const badLines = [...frogLines.flatMap(checkFrogLine), ...walkers.flatMap(checkBeatScript), ...gaits.flatMap(checkGait), ...gaitsFaults(gaits), ...walkOffFaults(gaits, L.exit.x), ...seatFaults(gaits, frogLines), ...beatWriterFaults(writers)];
  if (badLines.length) throw new Error(`direct level ${config.id}: ${badLines.join('; ')}`);
  // (the stage bar last, once every floor and vine is laid: lianas fitted and locked, every clock held to the bar, each row's check)
  if (L.tempo && !setting) throw new Error(`direct level ${config.id}: a layout with a tempo is laid for a setting (its bar is Easy's or Normal's): none given`);
  const easy = setting === 'easy';
  const barred = L.tempo || lianas.length || pods.length || caps.length || ledges.length ? layBar({ platforms, vines, clocks: L.clocks }, L.tempo, easy, { lianas, pods, caps, ledges }) : [];
  barred.push(...freeFaults(L.beats.flatMap((b) => b.lianas ?? []), !!L.tempo)); // [ENG-W6TIDE]
  if (barred.length) throw new Error(`direct level ${config.id}: ${barred.join('; ')}`);
  const badBack = [...limbFaults(limbs, platforms, (y) => trunkAt(backdrops, y)), ...backdropFaults(backdrops, platforms, { width: L.width, height: L.height }), ...crownFaults(L.crown, config.worldIndex)];
  if (badBack.length) throw new Error(`direct level ${config.id}: ${badBack.join('; ')}`);
  const badDoor = riverDoorFaults(riverDoors, platforms, L);
  if (badDoor.length) throw new Error(`direct level ${config.id}: ${badDoor.join('; ')}`);
  // (the builder's phrase check, ENG-34E: every note on its beat from its ledge, and no hazard he can fail by design in a phrase's reach)
  const phrased = phraseFaults({ platforms, vines, ropes, threads, safeWater, width: L.width }, checked, L.tempo, easy);
  if (phrased.length) throw new Error(`direct level ${config.id}: ${phrased.join('; ')}`);
  // (a lantern is a glow hollow: in a dark stretch it is a light of its own, its ring under the post's reach, so it never lights him for
  //  a hunter that keeps out of its reach, hush.ts)
  for (const l of lanterns) {
    const z = zones.find((q) => q.kind === 'dark' && l.x >= q.x0 && l.x <= q.x1);
    if (z) z.lights!.push({ x: l.x, y: l.y - HUSH.lantern.h * 0.6, r: HUSH.lantern.glow } as NonNullable<Zone['lights']>[number]);
  }
  // (Dot's light: no blind jump, lampCheck.ts; both settings' lamps, the smaller on its own setting)
  const blind = lampFaults({ lamp, platforms, zones, enemies, width: L.width }, easy);
  if (blind.length) throw new Error(`direct level ${config.id}: ${blind.join('; ')}`);
  // (4-1's painted gorge: each piece inside the world, gorgeFaults)
  const badGorge = gorgeFaults(gorge, { width: L.width, height: L.height }, platforms);
  if (badGorge.length) throw new Error(`direct level ${config.id}: ${badGorge.join('; ')}`);
  // (the falls and the spray lifts: inside the world, a spray on a floor with its column clear, sprayFaults)
  const badFalls = sprayFaults(cascades, sprays, platforms, { width: L.width, height: L.height });
  if (badFalls.length) throw new Error(`direct level ${config.id}: ${badFalls.join('; ')}`);
  // (the moss runs: no stretch too steep, a floor at every ground end, no basin he stops in for good, mossFaults)
  const badMoss = mossFaults(moss, (x, y) => platforms.some((p) => p.type === 'solid' && Math.abs(p.y - y) < 1 && x >= p.x - 1 && x <= p.x + p.width + 1));
  if (badMoss.length) throw new Error(`direct level ${config.id}: ${badMoss.join('; ')}`);
  // (the rocks across a slope: each over a moss run, landing on its surface there)
  const mossPaths = moss.map(mossPath);
  const slideRocks: SlideRock[] = slideRockRows.map((k) => {
    const land = mossPaths.map((m) => mossY(m, k.x)).find((y) => Number.isFinite(y));
    if (land === undefined) throw new Error(`direct level ${config.id}: beat '${k.beat}': the rock at x ${k.x} is over no moss run`);
    return { x: k.x, land, ...(k.drop !== undefined ? { drop: k.drop } : {}) };
  });
  if (edgeExit) {
    const e = edgeExit;
    const ends = platforms.some((p) => p.type === 'solid' && Math.abs(p.y - e.floor) < 1 && Math.abs((e.dir > 0 ? p.x + p.width : p.x) - e.x) < 2);
    if (!ends) throw new Error(`direct level ${config.id}: the last lip at x ${e.x}: no floor at ${e.floor} ends there going ${e.dir > 0 ? 'right' : 'left'}`);
    if (e.floor + e.drop > L.height) throw new Error(`direct level ${config.id}: the last lip's sail down (${e.drop} px) runs out of the world`);
    // (nothing to land on in the sail's way: a ledge under it would stop the ending on a floor)
    const lo = Math.min(e.x, e.x + e.dir * 400), hi = Math.max(e.x, e.x + e.dir * 400);
    const under = platforms.find((p) => p.y > e.floor + 1 && p.y < e.floor + e.drop && p.x < hi && p.x + p.width > lo);
    if (under) throw new Error(`direct level ${config.id}: the last lip's sail down meets platform ${under.id} (x ${Math.round(under.x)}, y ${under.y})`);
    // (the white he sails into, if a mist lies under the sail: he sinks into it as the ending ends, never hidden behind it early, EDGE_EXIT.sink)
    const end = e.floor + e.drop;
    for (const m of gorge.mists) {
      if (!(m.x0 < hi && m.x1 > lo)) continue;
      if (m.top < end - EDGE_EXIT.sink || m.top > end) throw new Error(`direct level ${config.id}: the last lip's white (top ${m.top}) must lie ${EDGE_EXIT.sink} px or less over the sail's end (${end}), not under it: he sinks into it as the ending ends`);
    }
  }
  {
    const badRocks = slideRockFaults(slideRocks, mossPaths, setting === 'easy', PHYS_RUN);
    if (badRocks.length) throw new Error(`direct level ${config.id}: ${badRocks.join('; ')}`);
  }
  // (two roads at every inner lip, played on this setting: the low road never a pit, a jump at the lip reaches a high road, lipFaults)
  if (moss.some((m) => m.lips?.length)) {
    const floors = platforms.filter((p) => p.type !== 'bouncy').map((p) => ({ key: String(p.id), x: p.x, y: p.y, width: p.width }));
    const badLips = lipFaults(moss.map(mossPath), floors, { easy: setting === 'easy', leaf: skillGuaranteedAt('glide', (config.worldIndex - 1) * 10 + config.miniIndex), bodyW: 44, foot: L.height + 100, deep: Infinity });
    if (badLips.length) throw new Error(`direct level ${config.id}: ${badLips.join('; ')}`);
  }
  // (the feathers: each lands on a floor, from high over it, let go before he gets there, featherFaults)
  const badFeathers = featherFaults(feathers, platforms, { width: L.width, height: L.height });
  if (badFeathers.length) throw new Error(`direct level ${config.id}: ${badFeathers.join('; ')}`);
  // (the dives: told first, a quiet spell, a wake long enough to ride and clear to its top, diveFaults)
  const badDives = diveFaults(dives, platforms, { width: L.width, height: L.height });
  if (badDives.length) throw new Error(`direct level ${config.id}: ${badDives.join('; ')}`);
  // (Dot's shows: both ends on a floor, the landing in view, showFaults)
  const badShows = showFaults(shows, platforms);
  if (badShows.length) throw new Error(`direct level ${config.id}: ${badShows.join('; ')}`);
  // (a soldiers' post's painted mist foot always sinks into the mist band under it: a band's top is never lower than the highest post
  //  foot over it, less MIST_SINK, whatever the level asked: the post piece's own default, the lead's ruling 12-15, lineArt.ts postFoot)
  for (const m of gorge.mists) {
    const feet = lineRows.flatMap((l) => [...(l.broken === 'left' ? [] : [l.x0]), ...(l.broken === 'right' ? [] : [l.x1])].filter((x) => x >= m.x0 && x <= m.x1).map(() => postFoot(l.y) - MIST_SINK));
    if (feet.length) m.top = Math.min(m.top, ...feet);
    // (A REST STAYS CLEAR: a hung deck over the band keeps the band's top HUNG.clear under its top, he and the deck never in cloud; the
    //  posts beside it stand in clear air there, a deck hangs at their feet's height by its own room, hungFaults; the lead's ruling A)
    const decks = hungRows.filter((h) => h.x1 > m.x0 && h.x0 < m.x1).map((h) => h.y + HUNG.clear);
    if (decks.length) m.top = Math.max(m.top, ...decks);
  }
  // (the soldiers' taut lines: long enough, in the world, lineFaults)
  const badTaut = lineFaults(lineRows, { width: L.width, height: L.height });
  if (badTaut.length) throw new Error(`direct level ${config.id}: ${badTaut.join('; ')}`);
  // (the hung platforms: under a taut line, room under it, hungFaults)
  const badHung = hungRows.flatMap((h) => hungFaults(h, lineRows));
  if (badHung.length) throw new Error(`direct level ${config.id}: ${badHung.join('; ')}`);
  // (the winches: on a taut line, held to the bar, a horn and a quiet spell on this setting, winchFaults)
  const badWinch = winchRows.flatMap((w) => winchFaults(w, lineRows, L.tempo, easy));
  if (badWinch.length) throw new Error(`direct level ${config.id}: ${badWinch.join('; ')}`);
  // (the broken lines: the way on only with the gust behind, and on Easy a catch line under the gap, brokenFaults; flown)
  const hopTo: HopTargets = { ropes: ropes.filter((r) => r.look === 'line'), ledges: platforms.filter((p) => p.type === 'solid' || p.type === 'fragile') };
  // (the leaf flies a held hop where everyone who reaches this stage has learned it: skills.ts skillHeldAt)
  const leaf = skillHeldAt('glide', missionOf(config.id));
  const badBroken = ropes.filter((r) => r.broken).flatMap((r) => brokenFaults(r, hopTo, zones.filter((z) => z.kind === 'wind'), easy, leaf));
  if (badBroken.length) throw new Error(`direct level ${config.id}: ${badBroken.join('; ')}`);
  const winches: Winch[] = winchRows.map((w) => {
    const bar = tempoBar(L.tempo!, easy);
    const rope = ropes.find((r) => r.look === 'line' && w.x >= r.x0 && w.x <= r.x1 && Math.abs(r.y - w.y) < 1)!;
    return { rope: rope.id, period: w.every * bar, warn: w.warn * (easy ? 2 : 1), jerk: w.jerk, offset: (w.shift ?? 0) * bar };
  });
  // (the gusts: each shown first by its chimes, on a floor, with a warn and a quiet spell, gustFaults)
  // (a chime with no floor under it, at a soldiers' line's end, stands on that line's post: at the line's height, CHIME_POST)
  const posts = lineRows.flatMap((l) => [...(l.broken === 'left' ? [] : [{ x: l.x0, y: l.y, side: -1 as const }]), ...(l.broken === 'right' ? [] : [{ x: l.x1, y: l.y, side: 1 as const }])]);
  for (const c of chimes) {
    if (platforms.some((p) => p.x <= c.x && p.x + p.width >= c.x && Math.abs(p.y - c.y) < 1)) continue;
    const post = posts.find((q) => Math.abs(q.x - c.x) <= CHIME_POST);
    // (it hangs from that post's top on the arm of its own painting, out on the side away from the line; no frame of its own: w4Play.ts)
    if (post) { c.y = post.y; c.x = post.x; c.post = post.side; }
  }
  // (a soldiers' post over a ledge STANDS on it: the ledge's top under the post, at most LINE.post under the line; its painted mist foot
  //  sinks under that grass line, lineArt.ts drawTautLine. A post over the white has none and keeps its mist foot)
  for (const r of ropes) {
    if (r.look !== 'line') continue;
    for (const [end, x] of [['left', r.x0], ['right', r.x1]] as const) {
      if (r.broken === end) continue;
      const under = platforms.filter((p) => p.x <= x && p.x + p.width >= x && p.y > r.y && p.y <= r.y + LINE.post).map((p) => p.y);
      if (under.length) r[end === 'left' ? 'stand0' : 'stand1'] = Math.min(...under);
    }
  }
  const badGusts = gustRows.flatMap((g) => gustFaults(g.zone, g.chimes, platforms, posts).map((f) => `gust in beat '${g.beat}': ${f}`));
  if (badGusts.length) throw new Error(`direct level ${config.id}: ${badGusts.join('; ')}`);
  // (the falling rocks: each one's cycle fits, it lands on a floor, and its column is clear of every shelf, rockRowFaults)
  // (the General's capuchins and their fruit: a guard's beat over floor and under a gust lane; a lookout at its stair with fruit that draws
  // it off, cliffKeep.ts)
  const badVeils = veilRows.flatMap((v) => veilFaults(v, platforms));
  if (badVeils.length) throw new Error(`direct level ${config.id}: ${badVeils.join('; ')}`);
  const laidMonkeys = layMonkeys(monkeyRows, fruitRows, { platforms, zones, climbs: vines, easy, veils: veilRows });
  if (laidMonkeys.faults.length) throw new Error(`direct level ${config.id}: ${laidMonkeys.faults.join('; ')}`);
  const { monkeys, fruit } = laidMonkeys;
  // (the veils: World 4's falls, ids clear of any a toy's own hook lays)
  const veils = layVeils(veilRows, VEIL_ID0);
  // (the winch-gates: each a solid across its floor, on its setting's horn clock, cliffKeep.ts)
  const badGates = gateRows.flatMap((g) => gateFaults(g, platforms, easy));
  if (badGates.length) throw new Error(`direct level ${config.id}: ${badGates.join('; ')}`);
  for (const g of behind?.row.gates ?? []) { behind!.gates.push(pid); platforms.push({ id: pid++, x: g.x - BEHIND.gate / 2, y: g.top, width: BEHIND.gate, height: g.floor - g.top, type: 'solid', art: 'kit', shuts: true } as Platform); } // (ENG-W5D)
  // (its seesaws' two ends each, then its buds: thin, he hops up through them; the piece moves them and opens them, ENG-W5D)
  for (const f of behind ? ownFloors(behind.row) : []) { behind!.gates.push(pid); platforms.push({ id: pid++, x: f.x - f.w / 2, y: f.y, width: f.w, height: 12, type: 'solid', art: 'kit', broken: f.shut, ...(f.end ? { rises: true as const } : {}) } as Platform); }
  if (visit) { const d = visit.row.door; visit.door = pid; platforms.push({ id: pid++, x: d.x - HANDS2.door / 2, y: d.top, width: HANDS2.door, height: visit.row.floor - d.top, type: 'solid', art: 'kit', shuts: true } as Platform); } // (ENG-W5D)
  for (const hoard of hoards) for (const d of hoard.row.doors) { hoard.doors.push(pid); platforms.push({ id: pid++, x: d.x - HANDS2.door / 2, y: d.top, width: HANDS2.door, height: d.floor - d.top, type: 'solid', art: 'kit', shuts: true } as Platform); } // (ENG-W5D)
  const winchGates: Gate[] = [];
  for (const g of gateRows) {
    const laid = layGate(g, pid++, easy);
    platforms.push(laid.platform as Platform);
    winchGates.push(laid.gate);
  }
  const badViews = viewFaults(views, { width: L.width, height: L.height }, L.exit);
  if (badViews.length) throw new Error(`direct level ${config.id}: ${badViews.join('; ')}`);
  // (ENG-W6HERD: the lit words)
  const words = L.beats.flatMap((b) => b.words ?? []), wordFloors = L.beats.flatMap((b) => b.floors ?? []), badWords = wordFaults(words, levelMoments, wordFloors);
  if (badWords.length) throw new Error(`direct level ${config.id}: ${badWords.join('; ')}`);
  const badNotches = notchFaults(notches, vines);
  if (badNotches.length) throw new Error(`direct level ${config.id}: ${badNotches.join('; ')}`);
  const badRocks = rockRowFaults(rocks, platforms);
  if (badRocks.length) throw new Error(`direct level ${config.id}: ${badRocks.join('; ')}`);
  // (Dot on his claw: each tug at the first loose rock, toward an overhang, clawFaults)
  const badClaw = claw.stretches.length || claw.tugs.length ? clawFaults(claw, { platforms, rocks }) : [];
  if (badClaw.length) throw new Error(`direct level ${config.id}: ${badClaw.join('; ')}`);
  // (the story panels: each where play may hold, panelFaults)
  const badPanels = panelFaults(panels, { platforms, vines, enemies, rocks, known: new Set(Object.keys(STAGE_PANELS)) });
  if (badPanels.length) throw new Error(`direct level ${config.id}: ${badPanels.join('; ')}`);
  const border: Border | undefined = L.border ? { x: L.border.x, dir: L.border.dir ?? 1 } : undefined;
  const hushed = hushFaults({ lanterns, leaves, curtains, border }, platforms, L.width);
  if (hushed.length) throw new Error(`direct level ${config.id}: ${hushed.join('; ')}`);
  const lures = lanterns.map(lanternPost);
  const ferned = fernRooms(searchFerns, hollowRows, curtains, platforms, collectibles, config.id, () => pid++);
  // (the glowing mushrooms: each on its dark's floor, and none whose light gives a search fern away, fernPiece.ts mushroomFernFaults)
  for (const m of mushrooms) {
    const bad = [
      !platforms.some((p) => p.x <= m.x && p.x + p.width >= m.x && Math.abs(p.y - m.floor) < 1) && `x ${m.x} is on no floor at y ${m.floor}`,
      ...mushroomFernFaults([m], searchFerns),
    ].filter(Boolean);
    if (bad.length) throw new Error(`direct level ${config.id}: glowing mushroom in beat '${m.beat}': ${bad.join('; ')}`);
  }
  const pebbled = pebbleKit(pebbleRows, platforms, config.id);
  const beaded = beadRooms(beadRows, platforms, config.id);
  // (the bead rooms come last: every room before them keeps its index, and so its kit platforms' ids, kitPlatId)
  // (the things carried to a want come after the bead rooms: every room before them keeps its index, ENG-39B)
  const given = giveRooms(L.beats.flatMap((b) => (b.gives ?? []).map((g) => ({ ...g, beat: b.name }))), platforms, config.id);
  const kit = pebbled || ferned.rooms.length || beaded.length || given.length ? { rooms: [...(pebbled?.rooms ?? []), ...ferned.rooms, ...beaded, ...given] } : null;
  // (a fern door's gate: its door and the wall over it, a bead room's ledges, laid once, so the game and the check see the same ground;
  // a pile adds none)
  if (kit && (ferned.rooms.length || beaded.length)) addKitPlatforms(platforms, kit);
  // (the builder's check on the bead rooms: every light-only ledge is one a toss or throw lands the bead on, lit by it; beadCheck.ts)
  if (kit && beaded.length) {
    const bad = beadFaults(kit.rooms, platforms);
    if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`);
  }
  // (the led little ones: each on a floor, and its walk home one it can make, never a climb or a deep drop; lead.ts leadFaults)
  const floorAt = (x: number, near: number): number | null => {
    let best: number | null = null;
    for (const q of platforms) if (q.type !== 'bouncy' && x >= q.x && x <= q.x + q.width && q.y >= near - 60 && (best === null || Math.abs(q.y - near) < Math.abs(best - near))) best = q.y;
    return best;
  };
  for (const { beat, ...r } of leads) {
    const bad = leadFaults(r, floorAt);
    if (leads.filter((q) => q.id === r.id).length > 1) bad.push(`its id '${r.id}' is used twice`);
    if (bad.length) throw new Error(`direct level ${config.id}: led little one '${r.id}' in beat '${beat}': ${bad.join('; ')}`);
  }
  // (the builder's check on the wants: every calm test one he can meet, wants/check.ts)
  if (wantRows.length) {
    const traders = L.beats.flatMap((b) => (b.gives ?? []).map((g) => g.id)), followers = leads.map((r) => r.id);
    const bad = wantFaults(wantRows, { platforms, ropes, vines, enemies, width: L.width, world: config.worldIndex, traders, followers });
    if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`);
  }
  // (THE SOFTLOCK GUARD on the friends' chimneys: every piece on a want the way requires before its foot, friends.ts)
  for (const f of friendRows) {
    const bad = friendsFaults(f, { platforms, zones, wants: wantRows.map((w) => ({ id: w.id, ...(w.opens ? { opens: { x: w.opens.x } } : {}) })), spawnX: L.spawn.x, width: L.width }, f.beat);
    if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`);
  }
  // (a floor a laid lip's picture covers is the lip's own rock: its art, never a bank of earth; lipRocks)
  for (const q of lipRocks(floorPlats, gorge.lips)) q.art = 'lipRock';
  // (ENG-W6LEAF: his two hands: the lip can be had from every place on the wall he can get to)
  for (const b of L.beats) if (b.hands) { const bad = wallWays(b.hands).faults; if (bad.length) throw new Error(`direct level ${config.id}: ${b.name}: ${bad.join('; ')}`); }
  // (ENG-W6LEAF: each roof leaf's vine, and its light on the gray row under it, before the water is checked)
  for (const r of L.beats.flatMap((b) => b.roofLeaves ?? [])) {
    const i = water.findIndex((w) => w.kind === 'gray' && r.light.x > w.x0 && r.light.x < w.x1), id = vines.reduce((m, v) => Math.max(m, v.id), 0) + 1;
    const q: RoofLeaf = { ...r, vineId: id, lightId: `roof:${roofs.length}`, last: lastOf(r, water[i]), waterY: water[i]?.y ?? r.vine.foot };
    vines.push(vineOf(r, id));
    roofs.push(q);
    if (i >= 0 && r.kind !== 'shut') water[i] = { ...water[i], lights: [...(water[i].lights ?? []), lightOf(q)] }; // (one that stays shut lays none)
  }
  // (ENG-SWIM: the builder's check on the open water, once every floor and root in it is laid)
  for (const t of tides) t.water = water.push(rowOf(t)) - 1; // [ENG-W6TIDE] (after every other water: a puddle in its own stretch is found first while it is out)
  // (ENG-W6CLAW: a marked root he cannot use as its row says)
  // (a tall stump is a tree: its wood goes on up into the first storey over it, or as high as a trunk's; every floor is laid by now)
  for (const r of clawRoots) for (const q of r.stumps ?? []) {
    const wood = platforms.find((p) => p.art === 'claw' && p.x === q.x0 && p.y === r.y - q.up && p.y + p.height === r.y + r.thick)!;
    Object.assign(q, treeUp(r, q, platforms)); wood.y = r.y - q.up; wood.height = q.up + r.thick;
  }
  // (every water is in its place by now, the tides last: a tide at its lowest, and before the puddles in its own stretch)
  const roots0 = [...tides.map((t) => ({ ...water[t.water], y: lowMark(t), tide: t.water })), ...water.filter((_, i) => !tides.some((t) => t.water === i))];
  const stiltRoots = layStilts(stiltRows, platforms, roots0, L.height);
  for (const r of clawRoots) { if (r.grows) r.grown = clawGrown(r, stiltRoots, platforms); r.feet = clawFeet(r, platforms, roots0); if (r.trunk) r.stilts = clawStilts(r, platforms, roots0); }
  { const bad = [...stiltFaults(stiltRoots), ...clawRootFaults(clawRoots, platforms, [
    ...L.beats.flatMap((b) => [
      ...(b.flags ?? []).map((q) => ({ what: 'a flag', x0: q.x, x1: q.x, y: q.floor })), ...(b.ferns ?? []).map((q) => ({ what: 'a fern', x0: q.x, x1: q.x, y: q.floor })),
      ...(b.cloths ?? []).map((q) => ({ what: 'a cloth', x0: q.x0, x1: q.x1, y: 'floor' in q ? q.floor : q.y })),
    ]),
    ...searchFerns.map((q) => ({ what: 'a fern', x0: q.x, x1: q.x, y: q.y })), { what: 'the door', x0: L.exit.x, x1: L.exit.x, y: L.exit.floor },
  ])]; if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`); }
  if (water.length) {
    for (const p of platforms) if (p.height >= 50 && !p.mud && water.some((w) => (w.kind === 'clear' || swimsGray(w, water)) && p.y > w.y && p.y <= w.bed + 1 && p.x < w.x1 && p.x + p.width > w.x0)) p.bed = true; // (never one under its bed: a channel in the air has a floor below it; ENG-W6TIDE)
    for (const t of tides) for (const p of platforms) if (p.bed && p.x < t.x1 && p.x + p.width > t.x0) p.tide = t.from === 'dry' || p.y < t.from ? 'out' : 'under'; // [ENG-W6TIDE]
    const bad = waterFaults(water.filter((_, i) => !tides.some((t) => t.water === i)), platforms, L, setting === 'easy'); // [ENG-W6TIDE: a tide has a check of its own]
    bad.push(...tideFaults(tides, platforms, checkpoints, wheels.map((w) => w.id), setting === 'easy', water, L));
    if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`);
  }
  // [ENG-W6TIDE]
  if (lookAlong.length) {
    const bad = alongFaults(lookAlong, platforms, [...checkpoints, { x: L.spawn.x, y: L.spawn.floor }], L);
    if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`);
  }
  if (thorns.length) {
    const bad = thornFaults(thorns, platforms);
    if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`);
    // (their floor is no place to stand, wet or dry)
    for (const t of thorns) for (const p of platforms) if (p.type === 'solid' && Math.abs(p.y - t.floor) < 2 && p.x < t.x1 && p.x + p.width > t.x0) { p.bed = true; p.tide = undefined; }
  }
  if (tanks.length) {
    const bad = tankFaults(tanks, platforms, tankOwn, wheels.map((w) => w.id));
    if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`);
  }
  if (wheels.length || buckets.length) {
    const used = new Set([...tides.flatMap((t) => t.moves.flatMap((m) => ('wheel' in m.when ? [m.when.wheel] : 'wheels' in m.when ? [...m.when.wheels] : []))), ...buckets.map((c) => c.wheel), ...tanks.flatMap((t) => (t.wheel === undefined ? [] : [t.wheel]))]);
    const bad = [...wheelFaults(wheels, platforms, used, L), ...bucketFaults(buckets, platforms, wheels)];
    if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`);
  }
  // [/ENG-W6TIDE]
  if (rings.length) {
    const bad = ringsFaults(rings, water, platforms, setting === 'easy', L.beats.reduce((n, b) => n + (b.herds?.length ?? 0), 0));
    if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`);
  }
  // [ENG-W6LIGHTS: the fireflies' own check, and their dark]
  if (fireflies.length) {
    const bad = [...layBars(fireflies, platforms), ...firefliesFaults(fireflies, water, platforms, setting === 'easy', roofs.map((q) => q.lightId))]; // (a roof leaf's light is its own: SCOUT-W6)
    if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`);
  }
  // [/ENG-W6LIGHTS]
  const stonePrints = L.beats.flatMap((q) => q.stonePrints ?? []); // (ENG-W6LEAF)
  if (stonePrints.length) { const bad = stonePrintFaults(stonePrints, L.beats.flatMap((q) => q.sentries ?? []), L.beats.flatMap((q) => q.floors ?? [])); if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`); }
  if (slabs.length) { const bad = slabFaults(slabs, L.beats.flatMap((q) => (q.floors ?? []).filter((f) => !f.crumble).map((f) => ({ x0: f.x0, x1: f.x1, y: f.y, deep: f.thin ?? L.height - f.y })))); if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`); } // (ENG-W7SENTRY)
  if (sentryWays.length) { const bad = wayFaults(sentryWays, L.beats.flatMap((q) => q.floors ?? []), heavies.flatMap((h) => h.cracks)); if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`); } // (ENG-W7SENTRY)
  const wood = L.beats.find((b) => b.woodVoice)?.woodVoice; if (wood) { const bad = woodFaults(wood); if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`); } // (ENG-W6BASKET)
  if (sentries.length) { const bad = sentryFaults(sentries, L.beats.flatMap((q) => q.floors ?? [])); if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`); } // (ENG-W7SENTRY)
  if (lunch.length || sitters.length || naps.length) { // (ENG-W6BASKET)
    const bad = [...basketFaults(lunch, sitters, rings, water, platforms, setting === 'easy', checkpoints), ...napFaults(naps, water, platforms)];
    if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`);
  }
  if (theV.length) {
    const bad = vFaults(theV, water, platforms, ropes, rings, setting === 'easy', clawRoots);
    if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`);
  }
  // [ENG-W6MUD]
  if (L.deeds) {
    const bad = deedFaults(L.beats.flatMap((b) => (b.says ?? []).map((s) => ({ ...s, beat: b.name }))));
    if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`);
  }
  if (digs.length || dotRows.length || jacks.length || bells.length || prints.length) {
    const stands = [{ x: L.spawn.x, y: L.spawn.floor, what: 'the start' }, { x: L.exit.x, y: L.exit.floor, what: 'the way out' }, ...checkpoints.map((c) => ({ x: c.x, y: c.y, what: 'a flag' }))];
    const bad = [...mudFaults(digs, { platforms, stands, water }), ...dotFaults(dotRows, platforms, rings.flatMap((r) => (typeof r.at === 'string' ? [] : typeof r.at === 'number' ? [r.at] : [...r.at])), L.width, levelMoments), ...jackFaults(jacks, platforms), ...bellFaults(bells, L.width, levelMoments), ...printFaults(prints, platforms, L.width)];
    if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`);
  }
  // [/ENG-W6MUD]
  // (ENG-W6LEAF: under the shut roof the leaves set how dark it is, never the full dark (MANGROVE_DARK): every gap reads, as in a night of the fireflies')
  if (roofs.length || inDark.length) for (const z of zones) if (z.kind === 'dark') z.night = true;
  if (roofs.length || inDark.length) { const bad = roofFaults(roofs, inDark, water, platforms, setting === 'easy'); if (bad.length) throw new Error(`direct level ${config.id}: ${bad.join('; ')}`); } // (ENG-W6LEAF)
  // (the patience spots: their pads, bridges and hidden ledges laid as platforms, then checked against the floors; patienceFaults)
  const patience = patienceRows.length ? layPatience(config.id, patienceRows, platforms, () => pid++, L, config.worldIndex, L.beats.flatMap((b) => (b.finds ?? []).map((f) => f.id))) : [];
  // (a spray is World 4's warm air: the engine's and the level check's, ONE list, as 4-7 lays it)
  const updrafts = sprays.map((u) => ({ x0: u.x0, x1: u.x1, top: u.top, bottom: u.bottom }));
  const faultsS = stumpFaults(stumps, platforms);
  if (faultsS.length) throw new Error(`direct level ${config.id}: stumps: ${faultsS.join('; ')}`);
  // (ENG-W5G: a rail's gap, found now every floor is laid, and the plank the level check walks over it)
  for (const t of trolleys) if (t.rail) {
    let x = t.x0, gap = { x0: t.x0, x1: t.x0 };
    for (const q of platforms.filter((f) => !f.broken && f.type === 'solid' && Math.abs(f.y - t.y) < 1 && f.x < t.x1 && f.x + f.width > t.x0).sort((a, b) => a.x - b.x)) {
      if (q.x > x + 0.5 && gap.x1 === gap.x0) gap = { x0: x, x1: q.x };
      x = Math.max(x, q.x + q.width);
    }
    t.rail = { ...gap, plank: pid++, ...(t.rail.only ? { only: true as const } : {}) };
    if (gap.x1 > gap.x0) platforms.push({ id: t.rail.plank, x: gap.x0 - 20, y: t.y - 6, width: gap.x1 - gap.x0 + 40, height: 12, type: 'solid', style: 'log', art: 'kit' } as Platform);
  }
  const faultsT = trolleyFaults(trolleys, platforms, L, checkpoints, safeWater);
  if (faultsT.length) throw new Error(`direct level ${config.id}: trolleys: ${faultsT.join('; ')}`);
  const faultsP = propFaults([...props, ...beds.map((d) => ({ kind: d.piece, x: d.x, y: d.y, id: d.id, w: d.w, h: d.up }))], platforms, stumps, trolleys);
  if (faultsP.length) throw new Error(`direct level ${config.id}: props: ${faultsP.join('; ')}`);
  // (a bloom over water: a teaching pool under it, or a flag within reach before it: bloomFaults)
  const faultsB = bloomFaults(bloomPlats, platforms, L.waterY, safeWater, checkpoints.filter((c) => !c.post)); // [ENG-W5F: a golden post is no such flag: he may pick it away]
  if (faultsB.length) throw new Error(`direct level ${config.id}: blooms: ${faultsB.join('; ')}`);
  // ── ENG-W5C ──
  for (const s of followers) { const on = stumps.filter((q) => Math.abs(q.y - s.y) < 1 && q.x > s.x0 && q.x < s.x1).map((q) => q.x); if (on.length) s.stumps = on; }
  // (World 5's blocks laid from their tops to the bed: on a THIN floor they stop at it, never in the road under it; DIRECT-57's find)
  stopAtFloor([...props.map((q) => ({ ids: [q.id], y: q.y })), ...beds.map((q) => ({ ids: [q.id], y: q.y })), ...trolleys.map((q) => ({ ids: [q.seatId!], y: q.y, x0: q.x0 - TROLLEY.seatOut, x1: q.x1 + TROLLEY.seatOut })),
    ...followers.map((q) => ({ ids: q.ids!.flatMap((k) => [k.seat, k.back]), y: q.y, x0: q.x0, x1: q.x1 })), ...dining.map((q) => ({ ids: [q.id!], y: q.y })),
    // (ENG-W5JOIN: and the feast's blocks, ENG-W5D's; the cream's by its place, for its row keeps no id)
    ...[...feast.cubes, ...feast.beetles, ...feast.sniffs].map((q) => ({ ids: [q.id], y: q.y })),
    ...feast.cream.map((c) => ({ ids: platforms.filter((q) => q.soft && q.art === 'kit' && q.x === c.x0 && q.y === c.y - CREAM.up).map((q) => q.id), y: c.y }))], platforms, floorPlats, L.height);
  const faultsC = [...chairFaults(followers, platforms, [{ x: L.spawn.x, y: L.spawn.floor, what: 'spawn' }, ...checkpoints.map((c) => ({ x: c.x, y: c.y, what: 'flag' }))], setting === 'easy'), ...diningFaults(dining, platforms)];
  if (faultsC.length) throw new Error(`direct level ${config.id}: polite chairs: ${faultsC.join('; ')}`);
  // (a shy orchid stands on a floor at its x: dressing that floats in the air is a mistake in the row)
  const shyBad = shy.filter((o) => !platforms.some((q) => !q.broken && q.type === 'solid' && Math.abs(q.y - o.y) < 1 && o.x >= q.x && o.x <= q.x + q.width));
  // (and none on a rail's landing: it is seen, w5Kit.ts RAIL.clear, ENG-W5G)
  const shyRail = shy.filter((o) => onLanding(trolleys, o.x, o.y));
  if (shyRail.length) throw new Error(`direct level ${config.id}: shy orchids: ${shyRail.map((o) => `the orchid at ${o.x} stands within ${RAIL.clear} px of a trolley rail's gap`).join('; ')}`);
  if (shyBad.length) throw new Error(`direct level ${config.id}: shy orchids: ${shyBad.map((o) => `the orchid at ${o.x} has no floor under it`).join('; ')}`);
  const shyOff = shy.filter((o) => o.opens !== undefined && !(o.opens >= SHY.opensMin && o.opens <= SHY.behind));
  if (shyOff.length) throw new Error(`direct level ${config.id}: shy orchids: ${shyOff.map((o) => `the orchid at ${o.x} opens again at ${o.opens} px (${SHY.opensMin} to ${SHY.behind})`).join('; ')}`);
  // (the quiet places, ENG-W5E)
  const quiet = L.beats.flatMap((b) => (b.quiet ?? []).map((q) => ({ ...q })));
  const faultsQ = quietFaults(quiet, L.width, levelMoments);
  if (faultsQ.length) throw new Error(`direct level ${config.id}: ${faultsQ.join('; ')}`);
  // (ENG-W5E: the musical web, laid and checked: every group's fair walk on both settings, every silk line's floor, one bowing spider)
  const deadlyBelow = (x: number, y: number) => !platforms.some((q) => q.type === 'solid' && !q.broken && q.art !== 'kit' && x > q.x && x < q.x + q.width && q.y > y) && !safeWater.some((s) => x > s.x0 && x < s.x1);
  const laidPads = layPads(padRows, padPlats, { platforms, vines, silk: silkRows, flags: checkpoints, deadlyBelow, rooms: L.beats.flatMap((b) => (b as { rooms?: PadRoom[] }).rooms ?? []) });
  const faultsW = [...laidPads.faults, ...silkFaults(silkRows, platforms, vines), ...bows.flatMap((r) => bowFaults(r, platforms, enemies)), ...(bows.length > 1 ? ['a second bowing spider (one a level)'] : [])];
  if (faultsW.length) throw new Error(`direct level ${config.id}: the web: ${faultsW.join('; ')}`);
  const web = padRows.length || silkRows.length || bows.length ? { ...(padRows.length ? { groups: laidPads.groups } : {}), ...(silkRows.length ? { silk: silkRows } : {}), ...(bows.length ? { bow: bows[0] } : {}) } : undefined;
  const faultsF = feastFaults(feast, platforms, { way: L.exit.x >= L.spawn.x ? 1 : -1, flags: checkpoints, holds: vines }); // (ENG-W5D)
  if (faultsF.length) throw new Error(`direct level ${config.id}: the feast: ${faultsF.join('; ')}`);
  // [ENG-W5F] (the golden orchid posts, teapot steam and basket rows: laid, checked and refused in words by w5Dare.ts layDare)
  const dare = layDare(config.id, L.beats, {
    easy: setting === 'easy', world: { width: L.width, height: L.height }, platforms, flags: checkpoints.filter((c) => !c.post),
    quiet: [...stumps.map((s) => ({ x: s.x, y: s.y, what: 'stump' })), ...L.beats.flatMap((b) => [...(b.finds ?? []), ...(b.ferns ?? [])].map((f) => ({ x: f.x, y: f.floor, what: 'fern or find' })))],
    platform: (p) => { const id = pid++; platforms.push({ ...p, id } as Platform); return id; },
    petal: (x, y) => pick({ type: 'flower', botanicalVariant: 'orchid', x, y }),
  });
  // (ENG-LIGHT: the lamps, lanterns and candles)
  const lightRows = L.beats.flatMap((b) => (b.lights ?? []).map((q) => ({ kind: q.kind, x: q.x, y: q.floor - (q.up ?? 0), floor: q.floor })));
  const faultsK = [...(lightRows.length && !L.light ? ['a level with no light row has nothing to light them by'] : []), ...lightRows.filter((q) => !(q.kind in LIGHT_KIND)).map((q) => `no light '${q.kind}'`)];
  if (!faultsK.length) faultsK.push(...lightSourceFaults(lightRows, platforms, L.lightBy));
  if (faultsK.length) throw new Error(`direct level ${config.id}: lights: ${faultsK.join('; ')}`);
  // ENG-W5G: the rude pieces, after every floor is laid (w5RudeLay.ts), then checked
  const { low, ...rude } = layRude(L.beats.map(longCloths), { platforms, pid: () => pid++, pick: (c) => (pick(c), cid - 1), spawn: L.spawn, waterY: L.waterY });
  const faultsR = rudeFaults({ ...rude, low, way: L.exit.x < L.spawn.x ? -1 : 1 }, platforms, checkpoints, { trolleys, width: L.width });
  if (faultsR.length) throw new Error(`direct level ${config.id}: rude pieces: ${faultsR.join('; ')}`);
  // ── ENG-W5H ── (the moon steps' platforms last, so every row before them keeps its ids; then the rooms, over everything laid)
  const moonSet: Setting = setting === 'easy' ? 'easy' : 'normal';
  const moons: Moon[] = moonRows.length ? layMoons(moonRows, platforms, () => pid++, moonSet) : [];
  const roomOf = (x: number, y: number) => roomRows.findIndex((r) => x >= r.x0 && x <= r.x1 && y >= r.top && y <= r.bottom);
  const wayAt = (x: number, y: number): 1 | -1 => { const r = roomRows[roomOf(x, y)]; return (r ? r.out.x - r.door.x : L.exit.x - L.spawn.x) < 0 ? -1 : 1; };
  const faultsM = moons.length ? moonFaults(moons, platforms, { width: L.width }, moonSet, roomOf, wayAt, checkpoints.filter((c) => !c.post)) : [];
  if (faultsM.length) throw new Error(`direct level ${config.id}: moons: ${faultsM.join('; ')}`);
  const shared = L.beats.flatMap((b) => (b.sharedDoor ? [b.sharedDoor] : [])); // [ENG-W5F]
  const rooms: RoomsRow | undefined = roomRows.length || crowd || shared.length ? { rooms: roomRows, ...(crowd ? { crowd } : {}), ...(shared.length ? { shared } : {}) } : undefined;
  const faultsRm = rooms ? roomFaults(rooms, { platforms, enemies, flags: checkpoints, waterY: L.waterY, posts: dare?.posts }, { width: L.width, height: L.height }) : [];
  if (faultsRm.length) throw new Error(`direct level ${config.id}: rooms: ${faultsRm.join('; ')}`);
  // ── /ENG-W5H ──
  const strange = (L.known ?? []).filter((k) => !(k in W5_TEACH));
  if (strange.length) throw new Error(`direct level ${config.id}: known: no such lesson as ${strange.join(', ')} (w5Kit.ts W5_TEACH)`);
  const w5Rows = { ...(moons.length ? { moons } : {}), ...(rooms ? { rooms } : {}), ...(L.storeys ? { storeys: true as const } : {}), ...(Object.keys(rude).length ? { rude: { ...rude, way: (L.exit.x < L.spawn.x ? -1 : 1) as -1 | 1 } } : {}), ...(feastEmpty(feast) ? {} : { feast }), ...(L.light ? { light: L.light.map((q) => ({ ...q })), ...(L.lightBy ? { lightFoot: L.spawn.floor } : {}) } : {}), ...(lightRows.length ? { lights: lightRows.map(({ floor: _f, ...q }) => q) } : {}), ...(web ? { web } : {}), ...(stumps.length ? { stumps } : {}), ...(trolleys.length ? { trolleys } : {}), ...(props.length ? { props: props.map(({ id: _i, ...p }) => p) } : {}), ...(beds.length ? { beds: beds.map(({ id: _i, w: _w, ...d }) => d) } : {}), ...(shy.length ? { shy } : {}), ...(carved.length ? { carvings: carved } : {}), ...(tables.length ? { tables } : {}), ...(firefly ? { firefly } : {}), ...(followers.length ? { followers } : {}), ...(dining.length ? { dining } : {}), ...(cushions.length ? { cushions } : {}), ...(bloomPlats.length ? { blooms: bloomPlats.filter((q) => q.art !== 'kit').map((q) => ({ x: q.x + q.width / 2, y: q.y, wet: overWater(q, platforms, L.waterY) })) } : {}) };
  // (ENG-W5T: a line laid as a stage speaker's (the Butler's) has him near enough to be on the screen: below)
  const faultsG = figureFaults(figures, platforms);
  if (faultsG.length) throw new Error(`direct level ${config.id}: figures: ${faultsG.join('; ')}`);
  if (figures.length) Object.assign(w5Rows, { figures });
  for (const h of hints) {
    const bad = speakerFault(h, butlerFaces(w5Rows as Parameters<typeof butlerFaces>[0]), { flicker: fireflies.length > 0, otter: rings.some((r) => r.up === 'otter') || L.beats.some((b) => !!b.lunch?.length || !!b.sits?.length) });
    if (bad) throw new Error(`direct level ${config.id}: line '${h.text}': ${bad}`);
  }
  // (ENG-W5D: Matt's slide, asked of the whole level as laid; the check cannot see it, so its break leads on to its flag's floor)
  let slid: SlideStage | undefined, slideLinks: Array<{ from: number; to: number }> = [];
  if (slide) {
    const q = slide, bad = slideFaults(q, platforms, L);
    if (bad.length) throw new Error(`direct level ${config.id}: the slide: ${bad.join('; ')}`);
    const own = slideSlabs(q, platforms), ids = own.goes.map((s) => { platforms.push({ id: pid++, ...s }); return pid - 1; }), to = platforms.find((p) => p.type === 'solid' && Math.abs(p.y - q.flag.floor) < 1 && q.flag.x >= p.x && q.flag.x <= p.x + p.width)!;
    platforms.push({ id: pid++, ...own.under });
    slid = slideOf(q, ids); slideLinks = ids.map((from) => ({ from, to: to.id }));
  }
  const proto = {
    ...(swoop ? { view: SWOOP_VIEW } : {}), // (ENG-SWIM: a whole wave in the picture)
    ...(slid ? { slide: slid } : {}),
    ...(Object.keys(w5Rows).length || L.known?.length ? { w5: L.known?.length ? { ...w5Rows, known: [...L.known] } : w5Rows } : {}), // (`known`: no piece, so not among the rows, ENG-W5D)
    ...(leads.length ? { leads: leads.map(({ beat: _b, ...r }) => r) } : {}),
    hints: hints.sort((a, b) => a.x - b.x), covers: [], beats: L.beats.map((b) => [b.x0, b.x1, b.name] as [number, number, string]),
    ...(wantRows.length ? { wants: wantRows.map(({ beat: _b, ...w }) => w) } : {}),
    ...(rocks.length || sprays.length || chimes.length || patience.length || monkeys.length || fruit.length || veils.length ? { w4: { ...(monkeys.length ? { monkeys } : {}), ...(fruit.length ? { fruit } : {}), ...(veils.length ? { falls: veils } : {}), ...(rocks.length ? { rocks } : {}), ...(rockTip ? { rockTip } : {}), ...(sprays.length ? { updrafts } : {}), ...(chimes.length ? { chimes } : {}), ...(patience.length ? { patience } : {}) } } : {}),
    ...(kinds.size || lures.length ? { cast: { kinds: [...kinds], traps: [], ...(lures.length ? { lures } : {}), ...(tangle.size ? { tangle: [...tangle] } : {}) } } : {}), ...(bushes.length ? { bushes } : {}), ownPetals: true,
  };
  // (ENG-W5T: what a fall costs, the level's or its world's, and a beat's own; none said and none of the world's: the stage carries nothing)
  for (const [f, what] of [[L.fall, 'the level'] as const, ...L.beats.map((b) => [b.fall, `beat '${b.name}'`] as const)]) if (f !== undefined && !FALL_PRICES.includes(f)) throw new Error(`direct level ${config.id}: ${what}: a fall costs ${FALL_PRICES.join(', ')}, not '${f}'`);
  // (ENG-W6LEAF: what a miss costs, and the birds, by the floors as they lie, whatever row laid them: a floor, a beam)
  const birds: BirdLaid[] = [], tops = platforms.filter((p) => p.type === 'solid').map((p) => ({ x0: p.x, x1: p.x + p.width, y: p.y }));
  for (const b of L.beats) {
    const bad = [...(b.missFloors ?? []).flatMap((q) => missFaults(q, tops)), ...(b.birds ?? []).flatMap((q) => birdFaults(q, tops, L)), ...(b.greatBird ? greatBirdFaults(b.greatBird, tops, L) : [])];
    if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`);
    for (const q of b.birds ?? []) { const at = petalAt(newBirdRun(q)); pick({ type: 'flower', botanicalVariant: 'hibiscus', x: at.x, y: at.y, arc: true, own: true }); birds.push({ ...q, petal: collectibles[collectibles.length - 1].id }); }
  }
  // (ENG-W6HERD: a petal for him under all of them, once they are over: there, and not to be seen before)
  for (const r of [L.sleepwalk, L.sleepwalk?.ground?.up]) for (const k of r?.gifts ?? []) pick({ type: 'flower', botanicalVariant: 'hibiscus', ...giftAt(r!.gaps[k]), hidden: true });
  const fallAll = L.fall ?? WORLD_FALL[config.worldIndex], fallAt = L.beats.filter((b) => b.fall !== undefined).map((b) => ({ x0: b.x0, x1: b.x1, price: b.fall! }));
  // (ENG-W6HERD: the neighbours and the herds: their backs, floors of their own, and the arches he hangs from, once the water is right)
  const neighbours = layNeighbours(L.beats, { water, platforms, ropes, easy: setting === 'easy', id: () => pid++, level: config.id });
  // (ENG-W6A: gray water, and a clear one that can turn, has a price of its own where nobody names one: openWater.ts GRAY_PRICE. A beat's own is found first)
  const grays = fallAll === undefined ? water.filter((w, i) => w.kind === 'gray' || w.mud || tides.some((t) => t.water === i && (t.gray || t.moves.some((m) => m.mud))) /* [ENG-W6TIDE] */) : [];
  // (ENG-W6STROKE: a floor under the picture's own foot is the bed of the water it stands in: there it is paper and ink water, never the forest's ground)
  if (L.stroke) for (const p of platforms) if (!p.art && p.y >= L.stroke.foot) p.art = 'hidden';
  // (a room with its own light paints its floors and stones itself: 7-10; the ground's own tiles lay under them unseen, a hundred a frame, DIRECT-65)
  if (L.ownLight) for (const p of platforms) p.art ??= 'hidden';
  for (const w of grays) fallAt.push({ x0: w.x0, x1: w.x1, price: GRAY_PRICE });
  if (fallAll === undefined) for (const t of thorns) fallAt.push({ x0: t.x0, x1: t.x1, price: GRAY_PRICE }); // [ENG-W6TIDE]
  const helpAt = L.helpAt ?? WORLD_HELP_AT[config.worldIndex] ?? (grays.length ? HEART_HELP_AT : undefined);
  if (helpAt !== undefined && !(Number.isInteger(helpAt) && helpAt >= 1)) throw new Error(`direct level ${config.id}: helpAt ${helpAt}: a whole number of put-backs, 1 or more`);
  const fallPrice: FallPrices | null = fallAll !== undefined || fallAt.length ? { all: fallAll ?? 'life', ...(fallAt.length ? { at: fallAt } : {}) } : null;
  // (the cracked tiles after every beat's floors and faces: what lies under one may be another beat's)
  for (const b of L.beats) if (b.afar) { const bad = b.afar.flatMap(afarFaults); if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`); }
  for (const b of L.beats) if (b.whole) { const bad = wholeFaults(b.whole, L.width); if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`); }
  let twoBodies: TwoBodiesLaid | undefined;
  for (const b of L.beats) if (b.twoBodies) {
    const ground = L.beats.flatMap((q) => q.floors ?? []), bad = [...twoBodiesFaults(b.twoBodies, ground), ...(twoBodies ? ['two more bodies: one pair a level'] : [])];
    if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`);
    twoBodies = layTwoBodies(b.twoBodies, ground, (q) => { const pl = { id: pid++, ...q } as Platform; platforms.push(pl); return pl; }, (q) => { const v = { id: vines.length + 1, ...q } as Vine; vines.push(v); return v; });
    // (two petals on their vine)
    for (const [d, y] of BODIES.petals) pick({ type: 'flower', botanicalVariant: 'hibiscus', x: b.twoBodies!.x + BODIES.vine + d, y: b.twoBodies!.floor - y });
  }
  for (const b of L.beats) if (b.greatDoor) {
    const bad = greatDoorFaults(b.greatDoor, L.beats.flatMap((q) => q.floors ?? []));
    if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`);
    greatDoors.push(layGreatDoor(b.greatDoor, (q) => { const pl = { id: pid++, ...q } as Platform; platforms.push(pl); return pl; }));
  }
  for (const b of L.beats) for (const c of b.cracks ?? []) {
    // (a wave: its first tile's place among the stage's; the tiles of a beat lie there in the beat's own order)
    const row = b.cracks!, k = row.indexOf(c), base = cracks.length - k, bad = [...crackFaults(c, L.beats.flatMap((q) => q.floors ?? [])), ...(k ? [] : waveFaults(row))];
    if (bad.length) throw new Error(`direct level ${config.id}: beat '${b.name}': ${bad.join('; ')}`);
    cracks.push({ ...(c.wave ? { wave: { of: base + row.findIndex((q) => q.x0 === c.wave!.of && Math.abs(q.y - c.y) < 1), after: c.wave.after } } : {}), ...layCrack(c, (q) => { const pl = { id: pid++, ...q } as Platform; platforms.push(pl); return pl; }, faces.map((f) => platforms.find((q) => q.id === f.ask)!)) });
  }
  const made = {
    // (a goal the design sets (LevelConfig.countSet) is asked on Easy as the game asks it, round(goal x 0.6) (goals.ts heldEasyGoal,
    //  R-165.336): the Easy build writes Easy's own goal, as it writes every other Easy number, since easyMode.ts leaves a direct level whole)
    config: { ...config, levelWidth: L.width, levelHeight: L.height, ...(setting === 'easy' && config.countSet ? { targetCount: heldEasyGoal(config.targetCount) } : {}) }, trees: [], platforms, vines, ropes, enemies, boss: null, collectibles,
    spawnX: L.spawn.x, spawnY: L.spawn.floor, exitTotemX: L.exit.x, exitTotemY: L.exit.floor, checkpoints: L.flagsMet ? checkpoints : checkpoints.sort((a, b) => a.x - b.x),
    ...(quiet.length ? { quiet } : {}), ...(zones.length ? { zones } : {}), ...(lamp.length ? { lamp } : {}), ...(panels.length ? { panels } : {}), ...(claw.stretches.length ? { claw } : {}), ...(horns.length ? { horns: horns.sort((a, b) => a - b) } : {}), ...(winches.length ? { winches } : {}), ...(notches.length ? { notches } : {}), ...(views.length ? { views } : {}), ...(winchGates.length ? { winchGates } : {}), ...(L.sky ? { sky: L.sky } : {}), ...(hungRows.length ? { hung: hungRows.map((h) => ({ x0: h.x0, x1: h.x1, y: h.y, line: h.line })) } : {}), ...(gorge.faces.length || gorge.lips.length || gorge.mists.length ? { gorge } : {}), ...(cascades.length ? { cascades } : {}), ...(shows.length ? { shows } : {}), ...(feathers.length ? { feathers } : {}), ...(sprays.length ? { sprays } : {}), ...(sprays.length || dives.length ? { updrafts: dives.length ? [...updrafts, ...dives.map(wakeDraft)] : updrafts } : {}), ...(dives.length ? { dives } : {}), ...(moss.length ? { moss } : {}), ...(slideRocks.length ? { slideRocks } : {}), ...(edgeExit ? { edgeExit } : {}), ...(gaits.length ? { gaits } : {}), ...(L.waterY !== undefined ? { waterY: L.waterY } : {}), ...(safeWater.length ? { safeWater } : {}), ...(looks.length ? { looks } : {}),
    ...(L.beats.some((b) => b.tapCoals?.length) ? { tapCoals: L.beats.flatMap((b) => b.tapCoals ?? []) } : {}), ...(L.beats.some((b) => b.fires?.length) ? { fires: L.beats.flatMap((b) => b.fires ?? []) } : {}), ...(L.beats.some((b) => b.lampRoad) ? { lampRoad: L.beats.find((b) => b.lampRoad)!.lampRoad } : {}), ...(L.beats.some((b) => b.sticks?.length) ? { sticks: L.beats.flatMap((b) => b.sticks ?? []) } : {}), ...(L.beats.some((b) => b.emberBranch) ? { emberBranch: L.beats.find((b) => b.emberBranch)!.emberBranch } : {}), // [ENG-W9FIRE]
    ...(L.beats.some((b) => b.guardian) ? { guardian: L.beats.find((b) => b.guardian)!.guardian } : {}), // (ENG-W6HERD)
    ...(L.moths?.length ? { moths: L.moths, ...(L.greatMoth ? { greatMoth: L.greatMoth } : {}) } : {}), ...(L.sleepwalk ? { sleepwalk: L.sleepwalk } : {}), ...(dream ? { dream } : {}), ...(L.beats.some((b) => b.monarch) ? { monarch: L.beats.flatMap((b) => b.monarch ?? []) } : {}), ...(helps.length ? { helps } : {}), ...(wood ? { woodVoice: wood } : {}), ...(stonePrints.length ? { stonePrints } : {}), ...(L.clocks?.length ? { clocks: L.clocks } : {}), ...(threads.length ? { threads } : {}), ...(L.bareAir ? { bareAir: true as const } : {}), ...(homeRoads.length ? { homeFlowers: homeRoads } : {}), ...(fuses.length ? { fuses } : {}), ...(eyes.length ? { eyes } : {}), ...(parades.length ? { parades } : {}), ...(halls.length ? { halls } : {}), ...(golemHalls.length ? { golemHalls } : {}), ...(friends.length ? { friends } : {}), ...(faces.length ? { faces } : {}), ...(cracks.length ? { cracks } : {}), ...(greatDoors.length ? { greatDoors } : {}), ...(twoBodies ? { twoBodies } : {}), ...(L.beats.some((b) => b.standInHeads) ? { standInHeads: L.beats.flatMap((b) => b.standInHeads ?? []) } : {}), ...(L.beats.some((b) => b.whole) ? { wholes: L.beats.flatMap((b) => (b.whole ? [{ ...b.whole }] : [])) } : {}), ...(L.beats.some((b) => b.afar) ? { afar: L.beats.flatMap((b) => b.afar ?? []) } : {}), ...(chairWalls.length ? { chairWalls } : {}), ...(golemBrows.length ? { golemBrow: golemBrows[0] } : {}), ...(L.endsSelf ? { endsSelf: true as const } : {}), ...(loneChairs.length ? { loneChairs } : {}), ...(fallenChairs.length ? { fallenChairs } : {}), ...(ceilings.length ? { ceilings } : {}), ...(nightTree ? { nightTree } : {}), ...(tiptoe ? { tiptoe } : {}) /* (ENG-W6LIGHTS) */, ...(beams.length ? { beams } : {}) /* (ENG-W6LIGHTS) */, ...(L.beats.some((q) => q.houses) ? { houses: L.beats.flatMap((q) => q.houses ?? []) } : {}) /* (ENG-W6MUD) */, ...(sentries.length ? { sentries } : {}), ...(heavies.length ? { heavy: heavies } : {}), ...(sentryWays.length ? { sentryWays } : {}), ...(ways.length ? { ways } : {}), ...(slabs.length ? { slabs } : {}), ...(heads.length ? { heads } : {}), ...(rollers.length ? { rollers } : {}), ...(words.length ? { words: words.map((q) => ({ ...q, floor: floorOf(q, wordFloors) })) } : {}), ...(pictures.length ? { pictures } : {}), ...(L.gray ? { gray: L.gray } : {}), ...(L.ownLight ? { ownLight: true as const } : {}), ...(frogLines.length ? { frogLines } : {}), ...(walkers.length ? { walkers } : {}), ...(swoop ? { swoop } : {}) /* (ENG-SWIM) */, ...(sun ? { sun } : {}) /* (ENG-W5T) */, ...(L.travel ? { travel: L.travel } : {}),
    ...(ferry ? { ferry } : {}), // (DIRECT-64)
    ...(L.crown ? { crown: { ...L.crown } } : {}), ...(L.boughMist ? { boughMist: true as const } : {}), ...(L.tempo ? { tempo: L.tempo } : {}), ...(pods.length ? { pods } : {}), ...(ledges.length ? { ledges } : {}), ...(limbs.length ? { limbs } : {}), ...(backdrops.length ? { backdrops } : {}),
    ...(lanterns.length || leaves.length || border ? { hush: { lanterns, leaves, ...(border ? { border } : {}) } } : {}),
    ...(kit ? { kit } : {}),
    ...(searchFerns.length ? { searchFerns: searchFerns.map(({ beat: _b, doorRow: _d, ...f }) => f) } : {}),
    ...(ferned.hollows.length ? { hollows: ferned.hollows } : {}),
    ...(mushrooms.length ? { glowMushrooms: mushrooms.map((m) => ({ x: m.x, y: m.floor })) } : {}),
    ...(L.count ? { countWords: { ...L.count } } : {}),
    ...(riverDoors.length ? { riverDoors } : {}), ...(L.hum ? { humPoint: { ...L.hum } } : {}), ...(L.places?.length ? { lostPlaces: L.places.map((q) => ({ ...q })) } : {}),
    ...(glints.threads.length || glints.ledges.length ? { glints } : {}),
    ...(letDowns.length ? { letDowns: letDowns.map(({ bi, ...d }) => ({ ...d, after: flagBeat.filter((f) => f.bi > bi).map((f) => ({ x: f.x, y: f.y })) })) } : {}),
    ...(water.length ? { openWater: water } : {}), // (ENG-SWIM)
    ...(rings.length ? { ringsUp: rings } : {}), // (ENG-W6A)
    ...(fireflies.length ? { fireflies } : {}), // (ENG-W6LIGHTS)
    ...(dugs.length ? { dug: dugs } : {}), // (ENG-W6LIGHTS)
    ...(slideLinks.length ? { links: slideLinks } : {}), // (ENG-W5D)
    ...(behind ? { behind } : {}), ...(behind?.row.gates.some((g) => g.out) ? { quietDoor: true as const } : {}), /* (nobody says a word there) */ ...(hoards.length ? { hoards, quietDoor: true as const } : {}), ...(visit ? { visit } : {}), ...(copies ? { copies } : {}), ...(fight ? { fight } : {}), ...(L.room ? { room: L.room } : {}), // (ENG-W7DIG)
    ...(L.hours ? { hours: L.hours } : {}), // (ENG-LIGHT)
    ...(L.hourOut ? { hourOut: L.hourOut } : {}), // (SCOUT-W6)
    ...(L.dotAway ? { dotAway: true as const } : {}), // (ENG-W6LIGHTS)
    ...(L.lean ? { lean: true as const } : {}), // (ENG-LIGHT)
    ...(L.uprightFeet ? { uprightFeet: L.uprightFeet } : {}), // (ENG-W6LEAF)
    ...(L.landUp ? { landUp: L.landUp } : {}), // (ENG-W6LEAF)
    ...(L.clearNight ? { clearNight: true as const } : {}), // [ENG-W5F]
    ...(L.doorSays ? { doorSays: L.doorSays } : {}), ...(L.grows ? { grows: L.grows } : {}), // (ENG-W6BASKET)
    /* (nor in a guardian's room, as in every boss's arena: what is said there is his and Dot's. 3-10's "He's a cat. Throw it!" was cut off by the lesson of the hop, 12-30; ENG-W6HERD) */ ...(L.beats.some((b) => b.lessonsWait || b.guardian || b.ferry) ? { lessonsWait: L.beats.filter((b) => b.lessonsWait || b.guardian || b.ferry).map((b) => ({ x0: b.x0, x1: b.x1 })) } : {}), // (ENG-W6A)
    ...(L.shrineQuiet ? { shrineQuiet: true as const } : {}), // (ENG-W6A)
    ...(L.quietDoor || great ? { quietDoor: true as const } : {}),
    ...(L.dotFar?.length ? { dotFar: L.dotFar } : {}),
    ...(lunch.length ? { lunch } : {}), ...(sitters.length ? { sitters } : {}), ...(naps.length ? { naps } : {}), // (ENG-W6BASKET)
    ...(theV.length ? { theV } : {}), // (ENG-W6A)
    ...(clawRoots.length ? { clawRoots } : {}), ...(stiltRoots.length ? { stiltRoots } : {}), // (ENG-W6CLAW)
    ...(digs.length ? { softMud: digs } : {}), ...(dotRows.length ? { dotPlaces: dotRows } : {}), ...(jacks.length ? { jackfruit: jacks } : {}), ...(bells.length ? { bells } : {}), ...(prints.length ? { footprints: prints } : {}), // (ENG-W6MUD)
    ...(tides.length ? { tides } : {}), ...(wheels.length ? { wheels } : {}), ...(buckets.length ? { buckets } : {}), ...(tanks.length ? { tanks } : {}), ...(troughs.length ? { troughs: { rows: troughs, posts: troughs.flatMap((t) => troughPosts(t, platforms, L.height)) } } : {}), ...(boardOwn.length ? { boards: layBoards(boardOwn, platforms, L.height) } : {}), ...(hullOwn.length ? { hulls: hullsOf(hullOwn, platforms, [...tides.map((t) => ({ x0: t.x0, x1: t.x1, y: topMark(t) })), ...water.filter((w) => w.kind === 'clear').map((w) => ({ x0: w.x0, x1: w.x1, y: w.y }))]) } : {}), ...(lookAlong.length ? { lookAlong } : {}), ...(thorns.length ? { thorns } : {}), // [ENG-W6TIDE]
    ...(flips.length ? { flips } : {}), // (ENG-W5H)
    ...(fists.length ? { fists } : {}), ...(wallWater.length ? { wallWater } : {}), ...(climbStones.length ? { climbStones } : {}), ...(noses.length ? { noses } : {}), ...(L.stick ? { stick: { ...L.stick, spares: spareIds, bellyIds } } : {}), // (ENG-W6LEAF)
    ...(L.beats.some((b) => b.hot) ? { hotGround, coolPlaces } : {}), // (ENG-W9HEAT)
    ...(hotGround.length ? { hotGround, coolPlaces } : {}), ...(coat ? { coat } : {}), // (ENG-W9HEAT)
    ...(rises.length ? { rises } : {}), // (ENG-W5G)
    ...(L.beats.some((b) => b.missFloors?.length) ? { missFloors: L.beats.flatMap((b) => b.missFloors ?? []) } : {}), ...(birds.length ? { birds } : {}), ...(great ? { greatBird: great } : {}), ...(L.quietDoor || great ? { quietDoor: true as const } : {}), // (ENG-W6LEAF)
    ...(swoop ? { quietDoor: true as const, noDoorCall: true as const } : {}), // (ENG-SWIM: nobody says a word at its door, and the door does not call)
    ...(L.beats.some((b) => b.hands) ? { hands: L.beats.find((b) => b.hands)!.hands } : {}), ...(roofs.length ? { roofLeaves: roofs } : {}), ...(inDark.length ? { inDark } : {}), // (ENG-W6LEAF)
    ...(L.stroke ? { stroke: L.stroke } : {}), // (ENG-W6STROKE)
    ...(L.beats.some((b) => b.bentTrees?.length) ? { bentTrees: L.beats.flatMap((b) => b.bentTrees ?? []) } : {}), // (ENG-STEPFOOT)
    ...(L.beats.some((b) => b.troop) ? { troop: { ...(L.beats.some((b) => b.troop?.level) ? { level: true as const } : {}), monkeys: L.beats.flatMap((b) => b.troop?.monkeys ?? []), words: L.beats.flatMap((b) => b.troop?.words ?? []), ...(L.beats.some((b) => b.troop?.help) ? { help: L.beats.find((b) => b.troop?.help)!.troop!.help } : {}), rests: L.beats.flatMap((b) => b.troop?.rests ?? []), ...(L.beats.some((b) => b.troop?.hearts) ? { hearts: true as const } : {}), ...(L.beats.some((b) => b.troop?.shade) ? { shade: L.beats.find((b) => b.troop?.shade)!.troop!.shade } : {}), ...(L.beats.some((b) => b.troop?.trunks) ? { trunks: L.beats.flatMap((b) => b.troop?.trunks ?? []) } : {}) } } : {}), ...(L.beats.some((b) => b.smallest) ? { smallest: L.beats.find((b) => b.smallest)!.smallest } : {}), ...(L.beats.some((b) => b.babies) ? { babies: L.beats.find((b) => b.babies)!.babies } : {}), // (ENG-W5E)
    ...(neighbours ? { neighbours } : {}), // (ENG-W6HERD)
    ...(dare ? { dare, ...(dare.steams.length ? { updrafts: [...updrafts, ...dives.map(wakeDraft), ...dare.steams.map(steamDraft)] } : {}) } : {}), // [ENG-W5F]
    ...(fallPrice ? { fallPrice } : {}),
    ...(helpAt !== undefined ? { helpAt } : {}),
    direct: true, ...(config.worldIndex === 5 ? { lessonsInTime: true } : {}), proto: L.view ? { ...proto, view: L.view } : proto,
  } as GeneratedStage;
  // (asked of the whole stage as laid: whatever any row put under the hall's floor)
  const hole = dugs.flatMap((q, k) => holeFaults(q, made, dugOwn[k]));
  // (a hall that waits for a picture to say where it falls: the one that hangs over its floor, and one alone)
  if (made.pictures?.length || dugs.length > 1) for (const q of dugs) if (q.falls && !q.falls.squares) { const n = (made.pictures ?? []).filter((w) => dugOver(q, w)).length; if (n !== 1) hole.push(`the dug hall at ${q.x0}: ${n} pictures hang over its floor, and it falls by one`); }
  if (hole.length) throw new Error(`direct level ${config.id}: ${hole.join('; ')}`);
  return made;
}

/**
 * the hidden doors' checks, the hum's and the places' (ENG-37B), in lay.ts's style (what is wrong, in words): a door's mouth stands on a
 * floor laid at its x, its tunnel runs on from it (rightward), and its boxes stay inside the world; the hum and each place inside it
 */
export function riverDoorFaults(rows: readonly RiverDoor[], platforms: readonly Platform[], L: Pick<DirectLayout, 'width' | 'height' | 'hum' | 'places'>): string[] {
  const out: string[] = [];
  for (const d of rows) {
    const at = `the river door at x ${Math.round(d.x)}`;
    if (!platforms.some((q) => Math.abs(q.y - d.floor) <= 0.5 && d.x >= q.x && d.x <= q.x + q.width)) out.push(`${at}: no floor laid at y ${Math.round(d.floor)} under its mouth`);
    if (d.tunnel < d.x) out.push(`${at}: its tunnel ends at x ${Math.round(d.tunnel)}, before its mouth`);
    const b = riverDoorBoxes(d);
    for (const [name, box] of [['mouth', b.mouth], ['tunnel wall', b.tunnel], ['river', b.river]] as const) {
      if (box && (box.x < 0 || box.x + box.w > L.width || box.y < 0)) out.push(`${at}: its ${name} (x ${Math.round(box.x)} to ${Math.round(box.x + box.w)}, top y ${Math.round(box.y)}) runs out of the world (${L.width} wide)`);
    }
  }
  const inside = (p: { x: number; y: number }) => p.x >= 0 && p.x <= L.width && p.y >= 0 && p.y <= L.height;
  if (L.hum && !inside(L.hum)) out.push(`the hum at (${L.hum.x}, ${L.hum.y}) is outside the world`);
  if (L.hum?.reach !== undefined && !(L.hum.reach > 200)) out.push(`the hum's reach ${L.hum.reach} is not a distance it can be heard over (over 200 px)`);
  for (const q of L.places ?? []) {
    if (!inside(q)) out.push(`the place '${q.say}' at (${q.x}, ${q.y}) is outside the world`);
    if (!q.say.trim()) out.push(`the place at x ${q.x} has no words`);
  }
  return out;
}

/** how far either side of its pile a pebble can be picked up again (px): past a forward throw from the pile's edge (THROW.fwd ~290 px) */
export const PEBBLE_REACH = 520;

/** the pebble rows as the kit's rooms (one a pile: a source and its pebbles, the floor its ground), or none; a bad row throws */
function pebbleKit(rows: ReadonlyArray<Spot & { n?: number; say?: string; beat: string }>, platforms: readonly Platform[], id: string): KitExtras | null {
  if (!rows.length) return null;
  const rooms: RoomSpec[] = rows.map((q, i) => {
    const fl = platforms.find((p) => p.x <= q.x && p.x + p.width >= q.x && Math.abs(p.y - q.floor) < 1);
    const n = q.n ?? 1;
    const bad = [!fl && `x ${q.x} is on no floor at y ${q.floor}`, !(Number.isInteger(n) && n >= 1 && n <= 3) && `n ${n} (1..3)`].filter(Boolean);
    if (bad.length) throw new Error(`direct level ${id}: pebbles in beat '${q.beat}': ${bad.join('; ')}`);
    const f = fl!;
    const at = (x: number): Anchor => ({ on: f.id, at: Math.max(0, Math.min(1, (x - f.x) / f.width)) });
    return {
      id: `pebbles-${i + 1}`, left: at(q.x - PEBBLE_REACH), right: at(q.x + PEBBLE_REACH), above: 420, below: 40,
      pieces: [
        { kind: 'source', id: 'pile', variant: 'pebble', at: at(q.x), look: 'pile' },
        ...Array.from({ length: n }, (_, k) => ({ kind: 'item' as const, id: `pebble${k + 1}`, variant: 'pebble' as const, source: 'pile' })),
      ],
      exit: 'pile', beyond: at(q.x), ground: [f.id],
      ...(q.say ? { tips: { hold: q.say } } : {}),
    };
  });
  return { rooms };
}

/** the things carried to a want as the kit's rooms (Beat.gives): the thing at its spot and the want's kept trader at `to`; a bad row throws */
function giveRooms(rows: ReadonlyArray<NonNullable<Beat['gives']>[number] & { beat: string }>, platforms: readonly Platform[], id: string): RoomSpec[] {
  return rows.map((q) => {
    const on = (s: Spot) => platforms.find((p) => p.x <= s.x && p.x + p.width >= s.x && Math.abs(p.y - s.floor) < 1);
    const fa = on(q.at), ft = on(q.to);
    const bad = [
      !fa && `its ${q.item} at x ${q.at.x} is on no floor at y ${q.at.floor}`,
      !ft && `its want's spot at x ${q.to.x} is on no floor at y ${q.to.floor}`,
      !(q.x0 < Math.min(q.at.x, q.to.x) && Math.max(q.at.x, q.to.x) < q.x1) && `the ${q.item} and its want are not both inside ${q.x0}..${q.x1}`,
    ].filter(Boolean);
    if (bad.length) throw new Error(`direct level ${id}: the ${q.item} carried to '${q.id}' in beat '${q.beat}': ${bad.join('; ')}`);
    const at = (f: Platform, x: number): Anchor => ({ on: f.id, at: Math.max(0, Math.min(1, (x - f.x) / f.width)) });
    const ground = platforms.filter((p) => p.x < q.x1 && p.x + p.width > q.x0 && (p.type === 'solid' || p.type === 'fragile')).map((p) => p.id);
    return {
      // (its box is x0..x1, measured off the want's floor: the thing may lie on a shelf over it)
      id: `give-${q.id}`, left: { on: ft!.id, at: 0, dx: q.x0 - ft!.x }, right: { on: ft!.id, at: 1, dx: q.x1 - (ft!.x + ft!.width) }, above: 700, below: 200,
      pieces: [
        { kind: 'item' as const, id: `${q.id}-${q.item}`, variant: q.item, at: at(fa!, q.at.x) },
        { kind: 'trader' as const, id: q.id, at: at(ft!, q.to.x), wants: q.item, keep: true as const },
      ],
      exit: q.id, beyond: at(ft!, q.to.x), ground,
    };
  });
}

/** a bead room's cradles' and their gates' piece ids, in order (plain words, as the ledges') */
const BEAD_CRADLE_IDS = ['cradle1', 'cradle2', 'cradle3', 'cradle4', 'cradle5', 'cradle6'] as const;
const BEAD_GATE_IDS = ['gate1', 'gate2', 'gate3', 'gate4', 'gate5', 'gate6'] as const;
/** a bead room's ledges' piece ids, in order (plain words, never a template: tools/art/artuse.mjs reads a template as an art name) */
export const BEAD_LEDGE_IDS = ['ledge1', 'ledge2', 'ledge3', 'ledge4', 'ledge5', 'ledge6', 'ledge7', 'ledge8', 'ledge9', 'ledge10', 'ledge11', 'ledge12',
  'ledge13', 'ledge14', 'ledge15', 'ledge16', 'ledge17', 'ledge18', 'ledge19', 'ledge20', 'ledge21', 'ledge22', 'ledge23', 'ledge24',
  'ledge25', 'ledge26', 'ledge27', 'ledge28', 'ledge29', 'ledge30', 'ledge31', 'ledge32'] as const;

/** the bead rows as the kit's rooms (Beat.beads: a drip, its bead, its light-only ledges, the floors inside it as ground); a bad row throws */
function beadRooms(rows: ReadonlyArray<NonNullable<Beat['beads']>[number] & { beat: string }>, platforms: readonly Platform[], id: string): RoomSpec[] {
  return rows.map((q, i) => {
    const up = q.up ?? 420, down = q.down ?? 200;
    const fl = platforms.find((p) => p.x <= q.drip.x && p.x + p.width >= q.drip.x && Math.abs(p.y - q.drip.floor) < 1);
    const out = (l: { x: number; y: number; w: number }) => l.x - l.w / 2 < q.x0 || l.x + l.w / 2 > q.x1 || l.y < q.drip.floor - up || l.y > q.drip.floor + down;
    const floorAt = (x: number, y: number) => platforms.find((p) => p.type === 'solid' && p.x <= x && p.x + p.width >= x && Math.abs(p.y - y) < 1);
    const cradles = q.cradles ?? [];
    const bad = [
      cradles.length > BEAD_CRADLE_IDS.length && `${cradles.length} cradles (${BEAD_CRADLE_IDS.length} at most in one room)`,
      ...cradles.flatMap((c) => [
        !floorAt(c.x, c.floor) && `the cradle at x ${c.x} is on no floor at y ${c.floor}`,
        !floorAt(c.gate.x, c.gate.floor ?? c.floor) && `the cradle at x ${c.x}: its gate at x ${c.gate.x} is on no floor at y ${c.gate.floor ?? c.floor}`,
        (c.x <= q.x0 || c.x >= q.x1 || c.gate.x <= q.x0 || c.gate.x >= q.x1) && `the cradle at x ${c.x} or its gate is outside the room ${q.x0}..${q.x1}`,
        (c.floor < q.drip.floor - up || c.floor > q.drip.floor + down) && `the cradle at x ${c.x} y ${c.floor} is over or under the room`,
      ]),
      (q.ledges?.length ?? 0) > BEAD_LEDGE_IDS.length && `${q.ledges!.length} ledges (${BEAD_LEDGE_IDS.length} at most in one room)`,
      !fl && `the drip at x ${q.drip.x} is on no floor at y ${q.drip.floor}`,
      !(q.x0 < q.drip.x && q.drip.x < q.x1) && `the drip at x ${q.drip.x} is outside the room ${q.x0}..${q.x1}`,
      ...(q.ledges ?? []).filter(out).map((l) => `the ledge at x ${l.x} y ${l.y} is outside the room`),
    ].filter(Boolean);
    if (bad.length) throw new Error(`direct level ${id}: beads in beat '${q.beat}': ${bad.join('; ')}`);
    const f = fl!;
    // (an anchor on the drip's floor: `at` 0 and the rest as dx, so a point past the floor's ends is still exact)
    const at = (x: number, y = f.y): Anchor => ({ on: f.id, at: 0, dx: x - f.x, dy: y - f.y });
    // (a cradle and its gate stand on their own floor: the anchor names it, so the cradle knows its floor and the gate's door its foot)
    const on = (x: number, y: number): Anchor => { const p = floorAt(x, y)!; return { on: p.id, at: 0, dx: x - p.x }; };
    const last = cradles.length ? cradles[cradles.length - 1] : undefined;
    const ground = platforms.filter((p) => p.type === 'solid' && !p.broken && p.x < q.x1 && p.x + p.width > q.x0 && p.y >= f.y - up && p.y <= f.y + down).map((p) => p.id);
    return {
      id: `beads-${i + 1}`, left: at(q.x0), right: at(q.x1), above: up, below: down,
      pieces: [
        { kind: 'source' as const, id: 'drip', variant: 'bead' as const, at: at(q.drip.x), look: 'tree' as const },
        { kind: 'item' as const, id: 'bead', variant: 'bead' as const, source: 'drip' },
        ...(q.ledges ?? []).map((l, k) => ({ kind: 'ledge' as const, id: BEAD_LEDGE_IDS[k], at: at(l.x, l.y), w: l.w })),
        ...cradles.flatMap((c, k) => [
          { kind: 'cradle' as const, id: BEAD_CRADLE_IDS[k], at: on(c.x, c.floor) },
          { kind: 'gate' as const, id: BEAD_GATE_IDS[k], at: on(c.gate.x, c.gate.floor ?? c.floor), open: BEAD_CRADLE_IDS[k], latch: true, ...(c.gate.h ? { h: c.gate.h } : {}) },
        ]),
      ],
      // (with cradles the way on is the last one's gate, and past it; else the drip, as before)
      exit: last ? BEAD_GATE_IDS[cradles.length - 1] : 'drip',
      beyond: last ? { ...on(last.gate.x, last.gate.floor ?? last.floor), dx: on(last.gate.x, last.gate.floor ?? last.floor).dx! + 120 * Math.sign(last.gate.x - last.x || 1) } : at(q.drip.x), ground,
      ...(q.say || q.rolled ? { tips: { ...(q.say ? { hold: q.say } : {}), ...(q.rolled ? { roll: q.rolled } : {}) } } : {}),
    };
  });
}

/**
 * THE FERN DOORS and HOLLOWS (fernPiece.ts, ENG-36F): each hollow's rock (its roof, and a wall at its end when it is a dead end), and for
 * a fern door a kit room: the kit's fern piece (its output: the fern's thing found) wired to a latching gate (look 'fern') at the hollow's
 * mouth, its wall up to the hollow's ceiling. Each door's fern gets its room's id. A bad row throws, naming its beat
 */
function fernRooms(
  ferns: Array<SearchFern & { beat: string; doorRow?: true }>, rows: ReadonlyArray<NonNullable<Beat['hollows']>[number] & { beat: string }>,
  curtains: ReadonlyArray<{ x: number; y: number }>, platforms: Platform[], collectibles: Collectible[], id: string, nextPid: () => number,
): { rooms: RoomSpec[]; hollows: Hollow[] } {
  const rooms: RoomSpec[] = [], hollows: Hollow[] = [];
  const floorAt = (x: number, y: number) => platforms.find((p) => p.x <= x && p.x + p.width >= x && Math.abs(p.y - y) < 1);
  for (const f of ferns) {
    const bad = [!floorAt(f.x, f.y) && `x ${f.x} is on no floor at y ${f.y}`, f.doorRow && f.holds !== 'thing' && 'a door fern holds no thing'].filter(Boolean);
    if (bad.length) throw new Error(`direct level ${id}: search fern in beat '${f.beat}': ${bad.join('; ')}`);
  }
  for (const h of rows) {
    const fl = floorAt(h.mouth === 'right' ? h.x1 - 1 : h.x0 + 1, h.floor);
    const door = h.way === 'fern' ? ferns.find((f) => f.doorRow && !f.door && f.y === h.floor && h.x0 - f.x >= FERN_DOOR.gap - 30 && h.x0 - f.x <= FERN_DOOR.gap + 30) : undefined;
    const bad = [
      !(h.x1 > h.x0) && `x1 ${h.x1} not past x0 ${h.x0}`,
      !fl && `no floor under its mouth (y ${h.floor})`,
      !(h.floor - h.top >= FERN_DOOR.room) && `${h.floor - h.top} px inside, under ${FERN_DOOR.room}`,
      !(h.roof < h.top) && `its roof (${h.roof}) is not over its ceiling (${h.top})`,
      h.way === 'fern' && !door && `no door fern (a 'thing' fern with door) ${FERN_DOOR.gap} px before its mouth`,
      h.way === 'fern' && h.mouth === 'right' && 'a fern door\'s mouth is its left end (x0)',
      h.back !== undefined && h.back !== 'grotto' && `no painted back wall '${h.back}' (grotto, or unset: the small hollow)`,
      h.way === 'curtain' && !curtains.some((c) => Math.abs(c.x - (h.mouth === 'right' ? h.x1 : h.x0)) <= HUSH.curtain.w && Math.abs(c.y - h.floor) < 1) && 'no moss curtain at its mouth',
    ].filter(Boolean);
    if (bad.length) throw new Error(`direct level ${id}: hollow in beat '${h.beat}': ${bad.join('; ')}`);
    platforms.push({ id: nextPid(), x: h.x0, y: h.roof, width: h.x1 - h.x0, height: h.top - h.roof, type: 'solid', style: 'moss_stone' } as Platform);
    if (h.shut) platforms.push({ id: nextPid(), x: h.mouth === 'right' ? h.x0 : h.x1 - FERN_DOOR.wall, y: h.top, width: FERN_DOOR.wall, height: h.floor - h.top, type: 'solid', style: 'moss_stone' } as Platform);
    hollows.push({ x0: h.x0, x1: h.x1, top: h.top, floor: h.floor, cover: h.way === 'fern' ? 'rock' : 'curtain', mouth: h.mouth ?? 'left', ...(h.back ? { back: h.back } : {}) });
    if (!door) continue;
    const f = fl!;
    const at = (x: number): Anchor => ({ on: f.id, at: Math.max(0, Math.min(1, (x - f.x) / f.width)) });
    const room = `fern-door-${rooms.length + 1}`;
    door.door = room;
    // (its thing clear of the closed gate, the gate's near side h.x0 - KIT.gateW: FERN_DOOR.clear)
    const thing = collectibles.find((c) => c.id === door.relic);
    if (thing) thing.x = Math.min(thing.x, h.x0 - KIT.gateW - FERN_DOOR.clear);
    rooms.push({
      id: room, left: at(door.x - 220), right: at(h.x0 + 160), above: h.floor - h.top + 60, below: 40,
      pieces: [
        { kind: 'fern', id: 'fern', at: at(door.x), find: door.relic! },
        { kind: 'gate', id: 'door', at: at(h.x0 - KIT.gateW / 2), open: 'fern', latch: true, h: h.floor - h.top, look: 'fern' },
      ],
      exit: 'door', beyond: at(Math.min(h.x0 + 120, f.x + f.width)), ground: [f.id],
    });
  }
  const loose = ferns.find((f) => f.doorRow && !f.door);
  if (loose) throw new Error(`direct level ${id}: search fern in beat '${loose.beat}': a door fern with no hollow ${FERN_DOOR.gap} px past it`);
  return { rooms, hollows };
}

/** a level's veils are World 4's falls numbered from here (a toy's own falls hook numbers from 1) */
const VEIL_ID0 = 900;
/** a falling rock row's defaults (direct/lay.ts Beat.rocks): it lets go this far over its floor (px) when no `top` is given */
export const ROCK_ROW = { top: 460 } as const;

/** the builder's check on the falling rocks: why each is refused (empty when all are fine) */
export function rockRowFaults(rocks: readonly RockDrop[], platforms: ReadonlyArray<{ x: number; y: number; width: number }>): string[] {
  const out: string[] = [];
  for (const r of rocks) {
    const at = `falling rock at x ${r.x}`;
    if (!rockFits(r)) out.push(`${at}: its cycle (${r.every} s) leaves no room for the warning, the fall and the shatter (rockFits)`);
    if (r.top >= r.land) out.push(`${at}: it lets go at y ${r.top}, not over its floor at y ${r.land}`);
    const on = platforms.some((p) => p.x <= r.x - ROCK.radius && p.x + p.width >= r.x + ROCK.radius && Math.abs(p.y - r.land) < 2);
    if (!r.air && !on) out.push(`${at}: no floor under it at y ${r.land}`);
    const shelf = platforms.find((p) => p.y > r.top + 2 && p.y < r.land - 2 && p.x < r.x + ROCK.radius && p.x + p.width > r.x - ROCK.radius);
    if (shelf) out.push(`${at}: a shelf (x ${Math.round(shelf.x)}..${Math.round(shelf.x + shelf.width)}, y ${Math.round(shelf.y)}) is over its column: an overhang is shelter, a rock never falls under it`);
  }
  return out;
}

/** the floors a laid lip's picture covers (ENG-CAM39 job 14, the lead's ruling 12-14): a floor whose whole x span lies inside the lips'
 *  drawn spans (a lip pair meeting over it counts as one) and whose top lies inside one of those lips' band (its top to its bottom). That
 *  floor is the lip's own ROCK (4-1's chunk: the rock a lip pair's root ends sit in), drawn by the lip's picture: a direct row has no other
 *  way to lay it than as a floor, and as a floor 90 or more deep it was a bank of earth to the ground painter (w1Pits.ts paintedBank), soil
 *  under the picture and a WALL to the pit finder, whose shade then stood beside it as a dark see-through box with a hard top over the plain
 *  ledge. A floor no lip covers stays a floor. */
export function lipRocks<T extends { x: number; y: number; width: number }>(floors: readonly T[], lips: ReadonlyArray<{ x: number; y: number; w?: number }>): T[] {
  const H = GORGE_ART.lip.h;
  return floors.filter((f) => {
    const band = lips.filter((l) => f.y >= l.y && f.y <= l.y + H).map((l) => [l.x, l.x + (l.w ?? GORGE_ART.lip.w)] as const).sort((a, b) => a[0] - b[0]);
    // (the floor's span walked left to right through the lips' spans, which may meet or overlap)
    let at = f.x;
    for (const [a, b] of band) if (a <= at + 0.5 && b > at) at = b;
    return band.length > 0 && at >= f.x + f.width - 0.5;
  });
}

/** a lip's ROOT END rule (gorgeArt.ts LIP_ROOT, where the root cap reads it too) */
export { LIP_ROOT };

/** the builder's check on 4-1's painted gorge: every piece inside the world (a face box, a lip's box, a mist band's span), and each lip's
 *  root end in rock at its height (`platforms` given) */
export function gorgeFaults(g: GorgeRow, world: { width: number; height: number }, platforms?: ReadonlyArray<{ x: number; y: number; width: number; height: number; type?: string }>): string[] {
  const out: string[] = [];
  const inside = (x0: number, x1: number, y0: number, y1: number) => x0 >= 0 && x1 <= world.width && y0 >= 0 && y1 <= world.height && x1 > x0 && y1 > y0;
  for (const f of g.faces) if (!inside(f.x0, f.x1, f.top, f.bottom)) out.push(`gorge face ${f.x0}..${f.x1}, ${f.top}..${f.bottom}: not inside the world`);
  for (const l of g.lips) {
    const w = l.w ?? GORGE_ART.lip.w;
    if (!(w > 0 && w <= GORGE_ART.lip.w)) out.push(`ledge lip at x ${l.x}: width ${w} (1..${GORGE_ART.lip.w}: a lip is cropped, never stretched)`);
    else if (!inside(l.x, l.x + w, l.y, l.y + GORGE_ART.lip.h)) out.push(`ledge lip at x ${l.x}, y ${l.y}: not inside the world`);
    else if (platforms) {
      // (its break is at the picture's right: the root end is its left, or its right when mirrored)
      const root = l.flip ? l.x + w : l.x;
      const held = platforms.some((p) => p.type !== 'fragile' && root >= p.x - LIP_ROOT.across && root <= p.x + p.width + LIP_ROOT.across
        && p.y <= l.y + LIP_ROOT.top && p.y + p.height >= l.y + GORGE_ART.lip.h - LIP_ROOT.foot);
      if (!held) out.push(`ledge lip at x ${l.x}, y ${l.y}: its root end (x ${Math.round(root)}) floats: lay it against rock at its height (a solid from y ${Math.round(l.y + LIP_ROOT.top)} or over down to y ${Math.round(l.y + GORGE_ART.lip.h - LIP_ROOT.foot)} or under)`);
    }
  }
  for (const m of g.mists) if (!inside(m.x0, m.x1, m.top, m.bottom)) out.push(`mist ${m.x0}..${m.x1} from y ${m.top}: not inside the world`);
  return out;
}

/** a spray lift rises at least this far over its floor (px): past a double jump up (physics.ts reachJump), or it is no lift */
export const SPRAY_MIN = 220;
/**
 * the falls' and spray lifts' faults, in words (none: they may be laid): each inside the world with its top over its floor; a spray stands
 * on a floor laid under its whole width, at least SPRAY_MIN tall, with nothing solid in its column (a shelf over the spray would stop the
 * rise the engine and the check both count on)
 */
export function sprayFaults(cascades: readonly FallsBox[], sprays: readonly FallsBox[], platforms: ReadonlyArray<{ x: number; y: number; width: number; height: number; type?: string }>, world: { width: number; height: number }): string[] {
  const out: string[] = [];
  const inside = (b: FallsBox, what: string) => {
    if (b.x0 < 0 || b.x1 > world.width || b.x1 <= b.x0 || b.bottom > world.height || !(b.top < b.bottom)) out.push(`the ${what} at x ${b.x0}..${b.x1} is outside the world or upside down`);
  };
  for (const c of cascades) inside(c, 'falls');
  for (const s of sprays) {
    inside(s, 'spray');
    const at = `the spray at x ${s.x0}..${s.x1}`;
    if (s.bottom - s.top < SPRAY_MIN) out.push(`${at} rises ${s.bottom - s.top} px, under ${SPRAY_MIN} (no lift)`);
    if (!platforms.some((p) => p.type !== 'fragile' && p.x <= s.x0 && p.x + p.width >= s.x1 && Math.abs(p.y - s.bottom) < 1)) out.push(`${at} stands on no floor at y ${s.bottom}`);
    const shut = platforms.find((p) => p.x < s.x1 && p.x + p.width > s.x0 && p.y < s.bottom - 1 && p.y + p.height > s.top);
    if (shut) out.push(`${at}: a solid at x ${shut.x} y ${shut.y} stands in its column`);
  }
  return out;
}

/** a dive's wake as warm air for the level check (levelCheck.ts drafts): its upright box */
const wakeDraft = (d: DiveRow) => ({ x0: d.wake.x0, x1: d.wake.x1, top: d.wake.top, bottom: d.wake.bottom });

/** a dive on Easy (STAGE-RULES §1b: softened, never removed): the tell DIVE_EASY.tell longer, the wake DIVE_EASY.widen wider (split either
 *  side) and DIVE_EASY.wake longer, and the whole cycle DIVE_EASY.cycle longer with its start (offset) kept, so two dives laid to follow
 *  each other (4-6's twist) keep their order and their spacing after her dive, every dive slower and its quiet spell whole */
export function diveEasy(d: DiveRow): DiveRow {
  const e = structuredClone(d);
  e.period = d.period * DIVE_EASY.cycle;
  e.tell = d.tell * DIVE_EASY.tell;
  e.wake = { ...d.wake, x0: d.wake.x0 - DIVE_EASY.widen / 2, x1: d.wake.x1 + DIVE_EASY.widen / 2, time: d.wake.time * DIVE_EASY.wake };
  return e;
}

/**
 * the dives' faults, in words (none: they may be laid): her line inside the world and coming DOWN, a width; a tell of DIVE.tellMin s or
 * more (the mist parts before she comes); a cyclic dive with a quiet spell of DIVE.quietMin s after its wake; a wake inside the world that
 * blows long enough to carry an open leaf from its foot to its top (wakeRide), with nothing solid in its column (it would stop the rise the
 * engine and the check both count on); a great dive's spire and a tall fall's foot inside the world
 */
export function diveFaults(dives: readonly DiveRow[], platforms: ReadonlyArray<{ x: number; y: number; width: number; height: number; type?: string }>, world: { width: number; height: number }): string[] {
  const out: string[] = [];
  const inX = (x: number) => x >= 0 && x <= world.width, inY = (y: number) => y >= 0 && y <= world.height;
  for (const d of dives) {
    const at = `the dive from x ${d.from.x} y ${d.from.y} to x ${d.to.x} y ${d.to.y}`;
    if (!inX(d.from.x) || !inX(d.to.x) || !inY(d.from.y) || !inY(d.to.y) || !(d.from.y < d.to.y)) out.push(`${at} is outside the world or does not come down`);
    if (!(d.width > 0)) out.push(`${at} has no width`);
    if (!(d.tell >= DIVE.tellMin)) out.push(`${at}: its tell ${d.tell} s is under ${DIVE.tellMin} s (the mist has no time to part first)`);
    if (!(d.dive > 0)) out.push(`${at}: its dive ${d.dive} s is not a time`);
    if (!d.once && !(d.period - d.tell - d.dive - d.wake.time >= DIVE.quietMin)) out.push(`${at}: no quiet spell (period ${d.period}, tell ${d.tell}, dive ${d.dive}, wake ${d.wake.time})`);
    const w = d.wake;
    if (!inX(w.x0) || !inX(w.x1) || !(w.x0 < w.x1) || !inY(w.top) || !inY(w.bottom) || !(w.top < w.bottom)) out.push(`${at}: its wake x ${w.x0}..${w.x1} is outside the world or upside down`);
    const need = wakeRide(w);
    if (!(w.time >= need)) out.push(`${at}: its wake blows ${w.time} s, under the ${need.toFixed(2)} s it takes to ride ${w.bottom - w.top} px up`);
    const shut = platforms.find((p) => p.x < w.x1 && p.x + p.width > w.x0 && p.y < w.bottom - 1 && p.y + p.height > w.top);
    if (shut) out.push(`${at}: a solid at x ${shut.x} y ${shut.y} stands in its wake`);
    if (d.once && (!inX(d.once.spire.x) || !inY(d.once.spire.y))) out.push(`${at}: its spire is outside the world`);
    if (d.fall && (!inX(d.fall.x) || !inY(d.fall.bottom) || (d.fall.w !== undefined && !(d.fall.w > 0)))) out.push(`${at}: its tall fall is outside the world or has no width`);
  }
  return out;
}

/** a gust lane's defaults (World 4's kit, protoStage.ts gustZone): its cycle (s), its push (px/s, zones.ts windPush), and its box over its
 *  floor (px up, px down) */
export const GUST = { period: 6.4, warn: 1.4, active: 2.2, force: 120, up: 560, down: 40 } as const;
/** a chime stands at most this far before its lane, in the wind's way (px: in view as the gust comes) */
export const CHIME_BEFORE = 400;
/** a chime this near a soldiers' line's end (px) stands on its post, at the line's height (4-4: a chime over the white, ENG-44A P3) */
export const CHIME_POST = 24;
/** a gust lane's faults, in words (none: it may be laid): shown first by a chime (the chimes swing before every gust: the first gust is
 *  taught by them), each chime on a floor at its x (or, over the white, on the post at a soldiers' line's end, `posts`: 4-4, ENG-44A P3)
 *  and in the lane or just before it in the wind's way, and a cycle with a warn and a quiet spell between gusts */
export function gustFaults(z: Pick<Zone, 'x0' | 'x1' | 'baseY' | 'dir' | 'period' | 'warn' | 'active' | 'force'>, xs: readonly number[], platforms: ReadonlyArray<{ x: number; y: number; width: number }>, posts: ReadonlyArray<{ x: number }> = []): string[] {
  const out: string[] = [];
  const at = `the lane at x ${z.x0}..${z.x1}`;
  if (!(z.x1 > z.x0)) out.push(`${at} is empty`);
  if (!xs.length) out.push(`${at} has no chime: the chimes swing first, before any gust`);
  if (!(z.warn >= 1)) out.push(`${at}: its warn ${z.warn} s is under 1 s (the chimes have no time to swing first)`);
  if (!(z.period - z.warn - z.active >= 1)) out.push(`${at}: no quiet spell between gusts (period ${z.period}, warn ${z.warn}, active ${z.active})`);
  for (const x of xs) {
    if (!platforms.some((p) => p.x <= x && p.x + p.width >= x && Math.abs(p.y - z.baseY) < 1) && !posts.some((q) => Math.abs(q.x - x) <= CHIME_POST)) out.push(`${at}: the chime at x ${x} is on no floor at y ${z.baseY} and on no line's post`);
    const lo = z.dir > 0 ? z.x0 - CHIME_BEFORE : z.x0, hi = z.dir > 0 ? z.x1 : z.x1 + CHIME_BEFORE;
    if (x < lo || x > hi) out.push(`${at}: the chime at x ${x} is not in the lane or just before it in the wind's way`);
  }
  return out;
}

/** Dot flies at most this far across to show a landing (px: about a sideways screen, so where she hovers is in view of him) */
export const SHOW_REACH = 900;
/** Dot's shows' faults, in words (none: they may be laid): where he stands and where he will land each on a floor at its x, the landing
 *  within SHOW_REACH of him */
export function showFaults(shows: readonly ShowSpot[], platforms: ReadonlyArray<{ x: number; y: number; width: number }>): string[] {
  const on = (x: number, y: number) => platforms.some((p) => p.x <= x && p.x + p.width >= x && Math.abs(p.y - y) < 1);
  const out: string[] = [];
  for (const s of shows) {
    const at = `Dot's show at x ${s.x}`;
    if (!on(s.x, s.floor)) out.push(`${at}: he stands on no floor at y ${s.floor}`);
    if (!on(s.to.x, s.to.floor)) out.push(`${at}: its landing (x ${s.to.x}) is on no floor at y ${s.to.floor}`);
    if (Math.abs(s.to.x - s.x) > SHOW_REACH) out.push(`${at}: its landing is ${Math.abs(s.to.x - s.x)} px off, over ${SHOW_REACH} (out of his view)`);
  }
  return out;
}

/** a feather lets go at least this high over its landing (px: it drifts down, it never drops) */
export const FEATHER_HIGH = 200;
/** the feathers' faults, in words (none: they may be laid): the landing on a floor at its x, `from` inside the world and at least
 *  FEATHER_HIGH over the landing, and let go (x) at or before `from` the way he comes (it is falling as he arrives) */
export function featherFaults(rows: readonly FeatherRow[], platforms: ReadonlyArray<{ x: number; y: number; width: number }>, world: { width: number; height: number }): string[] {
  const out: string[] = [];
  for (const f of rows) {
    const at = `the feather landing at x ${f.to.x}`;
    if (!platforms.some((p) => p.x <= f.to.x && p.x + p.width >= f.to.x && Math.abs(p.y - f.to.floor) < 1)) out.push(`${at} lands on no floor at y ${f.to.floor}`);
    if (f.from.x < 0 || f.from.x > world.width || f.from.y < 0) out.push(`${at} lets go outside the world`);
    if (!(f.to.floor - f.from.y >= FEATHER_HIGH)) out.push(`${at} lets go only ${f.to.floor - f.from.y} px over it, under ${FEATHER_HIGH}`);
    const way = Math.sign(f.to.x - f.from.x) || 1;
    if ((f.from.x - f.x) * way < 0) out.push(`${at} is let go at x ${f.x}, past where it starts (x ${f.from.x}): he never sees it fall`);
  }
  return out;
}

/** a bud's pad: thin, so it is never a wall, and painted by World 4 (w4Play.ts drawBud), never drawn as a platform */
export const BUD_PAD = { h: 24 } as const;
/** a great bud's stand covers where the sealed shrine sets him back to (engine.ts: 35 px short of it) and his slide back from there: from
 *  `back` px short of the shrine to `door` px short of it, at least (and no further on than the shrine) */
export const GREAT_BUD_STAND = { back: 90, door: 30 } as const;

/** the patience rows laid: each spot's platforms (a bud's pad, a frond's bridge, the mist's ledges) and the spots, checked (throws) */
export function layPatience(id: string, rows: ReadonlyArray<PatienceRow & { beat: string }>, platforms: Platform[], nextId: () => number, L: Pick<DirectLayout, 'width' | 'height' | 'exit'>, world?: number, laidFinds: readonly string[] = []): PatienceSpot[] {
  const floors = platforms.slice();
  const bad = patienceFaults(rows, floors, L, world, laidFinds);
  if (bad.length) throw new Error(`direct level ${id}: ${bad.join('; ')}`);
  const index = new Map(rows.map((r, i) => [r.id, i]));
  return rows.map((r) => {
    const shades = (r.shades ?? []).map((n) => index.get(n)!);
    const base = { id: r.id, x0: r.x0, x1: r.x1, y: r.floor, fill: r.fill, ...(shades.length ? { shades } : {}) };
    if (r.kind === 'frond') {
      const d = r.dir ?? 1;
      const edge = d > 0 ? r.x1 : r.x0;
      const bridge = { id: nextId(), x: d > 0 ? edge : edge - r.span!, y: r.floor, width: r.span!, height: BUD_PAD.h, type: 'solid', style: 'branch', art: 'frond' } as Platform;
      platforms.push(bridge);
      return { kind: 'frond', ...base, platformId: bridge.id, dir: d } as PatienceSpot;
    }
    if (r.kind === 'mist') {
      const hides = (r.hides ?? []).map((h) => {
        const pl = { id: nextId(), x: h.x0, y: h.y, width: h.x1 - h.x0, height: BUD_PAD.h, type: 'solid', style: 'branch' } as Platform;
        platforms.push(pl);
        return pl.id;
      });
      return { kind: 'mist', ...base, hides, ...(r.area ? { area: { ...r.area } } : {}), ...(r.view ? { view: { ...r.view } } : {}) } as PatienceSpot;
    }
    const pad = { id: nextId(), x: r.x0, y: r.floor, width: r.x1 - r.x0, height: BUD_PAD.h, type: 'solid', style: 'branch', art: 'bud', ...(r.rise ? { rises: true } : {}) } as Platform;
    platforms.push(pad);
    return {
      kind: 'bud', ...base, platformId: pad.id, ...(r.rise ? { rise: r.rise } : {}), ...(r.exit ? { exit: true } : {}),
      ...(r.say ? { say: r.say } : {}), look: r.look ?? (r.exit ? 'great' : 'bud'), ...(r.find ? { find: r.find } : {}),
    } as PatienceSpot;
  });
}

/**
 * what is wrong with a level's patience rows, in words (none: they lay). `platforms`: the level's floors, before the rows lay theirs;
 * `world`: the level's world (a find must be one of its notes); `laidFinds`: the finds the level lays as things to touch (Beat.finds)
 */
export function patienceFaults(rows: ReadonlyArray<PatienceRow & { beat?: string }>, platforms: readonly Platform[], L: Pick<DirectLayout, 'width' | 'height' | 'exit'>, world?: number, laidFinds: readonly string[] = []): string[] {
  const out: string[] = [];
  const firm = platforms.filter((q) => q.type === 'solid' || q.type === 'fragile');
  /** a floor whose top is at y (within 2 px) under all of x0..x1 */
  const floorUnder = (x0: number, x1: number, y: number) => firm.some((q) => Math.abs(q.y - y) <= 2 && q.x <= x0 + 1 && q.x + q.width >= x1 - 1);
  const ids = new Set<string>();
  for (const r of rows) {
    const where = `patience spot '${r.id}'${r.beat ? ` in beat '${r.beat}'` : ''}`;
    const say = (t: string) => out.push(`${where}: ${t}`);
    if (ids.has(r.id)) say('its id is used twice');
    ids.add(r.id);
    if (!(r.x1 - r.x0 >= 40)) say(`its stand ${r.x0}..${r.x1} is under 40 px wide`);
    if (!(r.fill > 0)) say('its fill is not over 0 s');
    if (r.x0 < 0 || r.x1 > L.width || r.floor <= 0 || r.floor > L.height) say('not inside the world');
    if (r.kind !== 'bud' && !floorUnder(r.x0, r.x1, r.floor)) say(`its stand ${r.x0}..${r.x1} is on no floor at y ${r.floor}`);
    if (r.kind === 'bud' && !firm.some((q) => Math.abs(q.y - r.floor) <= 2 && q.x < r.x1 && q.x + q.width > r.x0) && !(r.rise ?? 0)) say(`it stands on no floor at y ${r.floor}`);
    if (r.kind === 'frond') {
      const d = r.dir ?? 1;
      if (!(r.span !== undefined && r.span >= 60)) say('a frond needs its span (60 px or more)');
      else {
        const far = d > 0 ? r.x1 + r.span : r.x0 - r.span;
        if (!firm.some((q) => Math.abs(q.y - r.floor) <= 2 && far >= q.x - 1 && far <= q.x + q.width + 1)) say(`its bridge ends at x ${far} on no floor at y ${r.floor}`);
      }
    }
    if (r.kind === 'bud') {
      const rise = r.rise ?? 0;
      if (rise < 0) say('its rise is under 0');
      if (r.floor - rise < 0) say('it lifts him out of the top of the world');
      if (r.exit) {
        if (rise) say('a great bud only opens (rise 0)');
        if (!r.say?.trim()) say('a great bud holds the shrine shut, so Dot says why: it needs its words (say)');
        if (!(Math.abs(r.floor - L.exit.floor) <= 2 && L.exit.x >= r.x1 && r.x1 >= L.exit.x - GREAT_BUD_STAND.door && r.x0 <= L.exit.x - GREAT_BUD_STAND.back)) say(`a great bud stands just before the shrine, on its floor: its stand covers x ${L.exit.x - GREAT_BUD_STAND.back}..${L.exit.x - GREAT_BUD_STAND.door}, where the shut shrine sets him back`);
      }
      if (r.look === 'leaf' && (rise || !r.say?.trim())) say("a leaf only opens (rise 0), and it needs Meeca's note (say)");
    }
    if (r.kind === 'mist' && !(r.hides ?? []).length) say('a mist spot hides at least one ledge');
    if ((r.area || r.view) && r.kind !== 'mist') say('only a mist spot has a band (area) or a view');
    if (r.kind === 'mist' && r.area) {
      const a = r.area;
      if (!(a.top < a.bottom)) say(`its band's top ${a.top} is not over its bottom ${a.bottom}`);
      if (a.top < 0 || a.bottom > L.height) say(`its band ${a.top}..${a.bottom} is not inside the world`);
      if ((a.x0 === undefined) !== (a.x1 === undefined)) say("its band's stretch needs both ends (x0 and x1), or neither");
      else if (a.x0 !== undefined && !(a.x0 < a.x1!)) say(`its band's stretch ${a.x0}..${a.x1} is empty`);
      // (the band is what hides the ledges: each hidden ledge's top in it, and under its stretch when it has one)
      for (const h of r.hides ?? []) {
        const inY = h.y >= a.top && h.y <= a.bottom, inX = a.x0 === undefined || (h.x0 >= a.x0 && h.x1 <= a.x1!);
        if (!(inY && inX)) say(`its band does not cover the hidden ledge ${h.x0}..${h.x1} at y ${h.y}: a ledge out of the mist is seen before it is settled`);
      }
    }
    if (r.kind === 'mist' && r.view && (r.view.x < 0 || r.view.x > L.width || r.view.y < 0 || r.view.y > L.height)) say(`its view ${r.view.x},${r.view.y} is not inside the world`);
    if (r.find !== undefined) {
      const f = FIND_BY_ID[r.find];
      if (r.kind !== 'bud') say(`only a bud gives a find as it opens (its find '${r.find}')`);
      if (!f) say(`its find '${r.find}' is no find (finds.ts)`);
      else if (f.kind !== 'note' || (world !== undefined && f.world !== world)) say(`its find '${r.find}' is not a note of this world${world !== undefined ? ` (World ${world})` : ''}: a spot gives only a note, silently, as Dot reads it`);
      if (!r.say?.trim()) say(`its find '${r.find}' is kept with no card, so Dot reads its words as it opens: it needs them (say)`);
      if (laidFinds.includes(r.find)) say(`its find '${r.find}' is laid as a thing to touch too (Beat.finds): one or the other, never both`);
    }
  }
  {
    const given = rows.filter((r) => r.find !== undefined).map((r) => r.find!);
    for (const f of new Set(given)) if (given.filter((g) => g === f).length > 1) out.push(`find '${f}' is given by ${given.filter((g) => g === f).length} patience spots: one`);
  }
  for (const r of rows) for (const n of r.shades ?? []) if (!ids.has(n) || n === r.id) out.push(`patience spot '${r.id}': it shades '${n}', ${n === r.id ? 'itself' : 'no spot of this level'}`);
  return out;
}
