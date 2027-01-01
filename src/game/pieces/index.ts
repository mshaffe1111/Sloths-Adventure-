/**
 * pieces/index — the registry of runtime stage pieces and the ONE loop the engine runs them through (stagePiece.types.ts; ENGINE-678 W0).
 * A new runtime piece (a rolling nut, a sweeper's shadow, a chase, a cover's tint, a vine snake) is a `PieceKind` added to PIECE_KINDS
 * in its own file under pieces/: the engine is not edited for it. Every kind is asked to start at every stage's start; a stage whose
 * data lays none of it gets no piece. The engine then, each fixed step, steps every piece (stepPieces) and asks each whether it hurts
 * him (piecesHurt); each frame it draws every piece on each layer it names (drawPieces); on a respawn it puts each back (respawnPieces).
 *
 * Order is the registry's order, every step and every layer, so two pieces never race.
 */
import { noteScale } from '../plainDraw.ts';
import { heartRow } from '../heartRow.ts';
import { PARADE_PIECE } from './paradePiece.ts';
import { FRIENDS_PIECE } from './friendsPiece.ts';
import type { DotLight } from '../dotLight.ts';
import type { StageStats } from '../badges.ts';
import type { GeneratedStage } from '../stageGenerator.ts';
import type { PieceHost, PieceHurt, PieceKind, PieceLayer, StagePiece } from '../stagePiece.types.ts';
import { PAD_PIECE } from './padPiece.ts';
import { CHASE_PIECE } from './chasePiece.ts';
import { RIDE_PIECE } from './ridePiece.ts';
import { VINE_SNAKE_PIECE } from './vineSnakePiece.ts';
import { ROLLING_PIECE } from './rollingPiece.ts';
import { RUNNER_LIANA_PIECE } from './runnerLianaPiece.ts';
import { WHEEL_PIECE } from './wheelPiece.ts';
import { PACER_PIECE } from './pacerPiece.ts';
import { POST_PIECE } from './postPiece.ts';
import { COLUMN_DRESS_PIECE } from './columnDressPiece.ts';
import { GAIT_PIECE } from './gaitPiece.ts';
import { THREAD_PIECE } from './threadPiece.ts';
import { EYES_PIECE } from './eyesPiece.ts';
import { BEAT_SCRIPT_PIECE } from './beatScriptPiece.ts';
import { FROG_LINE_PIECE } from './frogLinePiece.ts';
import { LEDGE_PIECE } from './ledgePiece.ts';
import { BACKDROP_PIECE } from './backdropPiece.ts';
import { LAMP_PIECE } from './lampPiece.ts';
import { GLINT_PIECE } from './glintPiece.ts';
import { LET_DOWN_PIECE } from './letDownPiece.ts';
import { RIVER_DOOR_PIECE } from './riverDoorPiece.ts';
import { HUM_PIECE } from './humPiece.ts';
import { LOST_PIECE } from './lostPiece.ts';
import { CLAW_PIECE } from './clawPiece.ts';
import { HORN_PIECE } from './hornPiece.ts';
import { WINCH_PIECE } from './winchPiece.ts';
import { NOTCH_PIECE } from './notchPiece.ts';
import { VIEW_PIECE } from './viewPiece.ts';
import { GATE_PIECE } from './gatePiece.ts';
import { HUNG_PIECE } from './hungPiece.ts';
import { LINE_PIECE } from './linePiece.ts';
import { GORGE_PIECE } from './gorgePiece.ts';
import { FALLS_PIECE } from './fallsPiece.ts';
import { MOSS_PIECE } from './mossPiece.ts';
import { EDGE_EXIT_PIECE } from './edgeExitPiece.ts';
import { SHOW_PIECE } from './showPiece.ts';
import { FEATHER_PIECE } from './featherPiece.ts';
import { DIVE_PIECE } from './divePiece.ts';
import { NOOK_PIECE } from './nookPiece.ts';
import { OPEN_WATER_PIECE } from './openWaterPiece.ts'; // (ENG-SWIM)
import { RINGS_PIECE } from './ringsPiece.ts'; // (ENG-W6A)
import { FIREFLIES_PIECE } from './firefliesPiece.ts'; // (ENG-W6LIGHTS)
import { DUG_HALL_PIECE } from './dugHallPiece.ts'; // (ENG-W6LIGHTS)
import { BASKET_PIECE } from './basketPiece.ts'; // (ENG-W6BASKET)
import { PLANK_PIECE } from './plankPiece.ts'; // (ENG-W6BASKET)
import { THE_V_PIECE } from './theVPiece.ts'; // (ENG-W6A)
import { CLAW_ROOT_PIECE } from './clawRootPiece.ts'; // (ENG-W6CLAW)
import { ROOF_LEAF_PIECE } from './roofLeafPiece.ts'; // (ENG-W6LEAF: before the open water, whose lights it drives)
import { HANDS_PIECE } from './handsPiece.ts'; // (ENG-W6LEAF)
import { BENT_TREE_PIECE } from './bentTreePiece.ts'; // (ENG-STEPFOOT)
import { FIST_VINE_PIECE } from './fistVinePiece.ts'; // (ENG-W6LEAF)
import { CLIMB_STONES_PIECE } from './climbStonesPiece.ts'; // (ENG-W6LEAF)
import { GREAT_BIRD_PIECE } from './greatBirdPiece.ts'; // (ENG-W6LEAF)
import { STONE_BIRD_PIECE } from './stoneBirdPiece.ts'; // (ENG-W6LEAF)
import { MISS_FALL_PIECE } from './missFallPiece.ts'; // (ENG-W6LEAF)
import { SNEEZE_PIECE } from './sneezePiece.ts'; // (ENG-W6LEAF)
import { STICK_PIECE } from './stickPiece.ts'; // (ENG-W6LEAF)
import { HEAT_PIECE } from './heatPiece.ts'; // (ENG-W9HEAT)
import { COAT_PIECE } from './coatPiece.ts'; // (ENG-W9HEAT)
import { RISE_PIECE } from './risePiece.ts'; // (ENG-W5G)
import { WALL_WATER_PIECE } from './wallWaterPiece.ts'; // (ENG-W6LEAF)
import { STROKE_PIECE } from './strokePiece.ts'; // (ENG-W6STROKE)
import { NEIGHBOURS_PIECE } from './neighboursPiece.ts'; // (ENG-W6HERD)
import { DARE_PIECE } from './darePiece.ts'; // [ENG-W5F]
import { TANK_PIECE } from './tankPiece.ts'; // [ENG-W6TIDE]
import { BOARD_POSTS_PIECE, BOARDS_PIECE } from './boardsPiece.ts'; // [ENG-W6TIDE]
import { TROUGH_PIECE } from './troughPiece.ts'; // (ENG-W6A)
import { HULL_PIECE } from './hullPiece.ts'; // [ENG-W6TIDE]
import { MUD_PIECE } from './mudPiece.ts'; // (ENG-W6MUD)
import { FOOTPRINTS_PIECE } from './footprintsPiece.ts'; // (ENG-W6MUD)
import { DOT_PLACE_PIECE } from './dotPlacePiece.ts'; // (ENG-W6MUD)
import { JACKFRUIT_PIECE } from './jackfruitPiece.ts'; // (ENG-W6MUD)
import { BELL_PIECE } from './bellPiece.ts'; // (ENG-W6MUD)
import { TIDE_PIECE } from './tidePiece.ts'; // [ENG-W6TIDE]
import { TURN_PIECE } from './turnPiece.ts'; // [ENG-W6TIDE]
import { LOOK_ALONG_PIECE } from './lookAlongPiece.ts'; // [ENG-W6TIDE]
import { LOOK_DOWN_PIECE } from './lookDownPiece.ts';
import { FACE_PIECE } from './facePiece.ts';
import { GOLEM_HAND_PIECE } from './golemPiece.ts'; // (DIRECT-65: the giant's hand, and the one that fights)
import { CRACK_PIECE } from './crackPiece.ts';
import { COURT_WALL_PIECE } from './courtWallPiece.ts'; // (SCOUT-W6)
import { WHOLE_PIECE } from './wholePiece.ts';
import { CEILING_PIECE } from './ceilingPiece.ts'; // (ENG-W6LIGHTS)
import { BEAM_PIECE } from './beamPiece.ts'; // (ENG-W6LIGHTS)
import { SUN_PIECE } from './sunPiece.ts'; // (ENG-W5T)
import { NIGHT_TREE_PIECE } from './nightTreePiece.ts'; // (ENG-W6LIGHTS)
import { HOME_FLOWERS_PIECE } from './homeFlowersPiece.ts'; // (DIRECT-68)
import { FERRY_PIECE } from './ferryPiece.ts'; // (DIRECT-64)
import { TIPTOE_PIECE } from './tiptoePiece.ts'; // (ENG-W6LIGHTS)
import { SWOOP_PIECE } from './swoopPiece.ts'; // (ENG-SWIM)
import { GREAT_DOOR_PIECE } from './greatDoorPiece.ts';
import { TWO_BODIES_PIECE } from './twoBodiesPiece.ts';
import { STAND_IN_HEADS_PIECE } from './standInHeadsPiece.ts';
import { CHAIR_WALL_PIECE } from './chairWallPiece.ts'; // (ENG-W6LIGHTS)
import { WAYS_PIECE } from './waysPiece.ts';
import { SENTRY_PIECE } from './sentryPiece.ts'; // (ENG-W7SENTRY)
import { STONE_PRINTS_PIECE } from './stonePrintsPiece.ts'; // (ENG-W6LEAF)
import { SLAB_PIECE } from './slabPiece.ts'; // (ENG-W7SENTRY)
import { HELP_SLAB_PIECE } from './helpSlabPiece.ts'; // (ENG-W7SENTRY)
import { WOOD_VOICE_PIECE } from './woodVoicePiece.ts'; // (ENG-W6BASKET, 8-9)
import { HEAD_PIECE } from './headPiece.ts'; // (ENG-W7HEAD)
import { TWO_HANDS_PIECE } from './twoHandsPiece.ts'; // (ENG-W5D)
import { VISIT_PIECE } from './visitPiece.ts'; // (ENG-W5D)
import { BEHIND_PIECE } from './behindHimPiece.ts'; // (ENG-W5D)
import { ROLLER_PIECE } from './rollerPiece.ts'; // (ENG-W6HERD)
import { SLEEPWALK_PIECE } from './sleepwalkPiece.ts'; // (ENG-W6HERD)
import { LIT_WORD_PIECE } from './litWordPiece.ts'; // (ENG-W6HERD)
import { FLIP_PIECE } from './flipPiece.ts'; // (ENG-W5H)
import { GRAY_PIECE } from './grayPiece.ts';
import { MOTH_PIECE } from './mothPiece.ts'; // (ENG-W5F: World 8)
import { ALONG_PIECE } from './alongPiece.ts'; // (ENG-W5F)
import { MOTH_FLY_PIECE } from './mothFlyPiece.ts'; // [ENG-W5F]
import { MOTH_LIGHT_PIECE } from './mothLightPiece.ts'; // [ENG-W5F] a trial
import { ONE_MOTH_PIECE } from './oneMothPiece.ts'; // (ENG-W5F)
import { MOTH_MEET_PIECE } from './mothMeetPiece.ts'; // [ENG-W5F]
import { MOTH_QUIET_PIECE } from './mothQuietPiece.ts'; // [ENG-W5F]
import { HALL_PIECE } from './hallPiece.ts';
import { DREAM_PIECE } from './dreamPiece.ts';
import { MONARCH_PIECE } from './monarchNights.ts'; // (DIRECT-65)
import { GUARDIAN_PIECE } from './guardianPiece.ts'; // (ENG-W6HERD)
import '../teaCast.ts'; // (ENG-W89: 5-10's cast)
import '../whosHigherCast.ts'; // (ENG-W5G: 4-10's cast)
import '../lightCatCast.ts'; // (ENG-W6HERD: 3-10's cast)
import '../drakeCast.ts'; // (ENG-W5F: 9-10's cast)
import '../lunchCast.ts'; // (ENG-W6BASKET: 6-10's cast)
import { AFAR_PIECE } from './afarPiece.ts'; // (DIRECT-64)
import { PICTURE_PIECE } from './picturePiece.ts';
import { TAP_COAL_PIECE } from './tapCoalPiece.ts'; // (ENG-W9FIRE)
import { STICK_INSECT_PIECE } from './stickInsectPiece.ts'; // (ENG-W9FIRE)
import { FIRE_PIECE } from './firePiece.ts'; // (ENG-W9FIRE)
import { LAMP_ROAD_PIECE } from './lampRoadPiece.ts'; // (ENG-W9FIRE)
import { EMBER_BRANCH_PIECE } from './emberBranchPiece.ts'; // (ENG-W9FIRE)
import { TROOP_PIECE } from './troopPiece.ts'; // (ENG-W5E)
import { BABIES_PIECE } from './babiesPiece.ts'; // (ENG-W5E)
import { SMALLEST_PIECE } from './smallestPiece.ts'; // (ENG-W5E)

/** every kind of runtime piece, in the order they step and draw. (The walking giant stands before everything that moves on its beat:
 *  the thread and the frog line read this step's footfall, and a beat script on another name steps beside it. The ledges' glow comes after
 *  the thread, which marks each score shown that step; the backdrops, the river door and the glints only draw; Dot's lamp after them: it
 *  reads where he ended the step; the hum and the lost watch last, reading where he ended it too: they only hear and speak) */
export const PIECE_KINDS: PieceKind[] = [RIDE_PIECE, PAD_PIECE, VINE_SNAKE_PIECE, RUNNER_LIANA_PIECE, CHASE_PIECE, ROLLING_PIECE, WHEEL_PIECE, PACER_PIECE, POST_PIECE, COLUMN_DRESS_PIECE, GAIT_PIECE, BEAT_SCRIPT_PIECE, THREAD_PIECE, LET_DOWN_PIECE, FROG_LINE_PIECE, EYES_PIECE, PARADE_PIECE, FRIENDS_PIECE, LEDGE_PIECE, BACKDROP_PIECE, GORGE_PIECE, FALLS_PIECE, MOSS_PIECE, EDGE_EXIT_PIECE, FEATHER_PIECE, DIVE_PIECE, NOOK_PIECE, RIVER_DOOR_PIECE, GLINT_PIECE, LAMP_PIECE, CLAW_PIECE, SHOW_PIECE, HORN_PIECE, WINCH_PIECE, NOTCH_PIECE, VIEW_PIECE, GATE_PIECE, HUNG_PIECE, LINE_PIECE, HUM_PIECE, LOST_PIECE, ROOF_LEAF_PIECE, HANDS_PIECE /* (ENG-W6LEAF: before the open water, whose lights it drives) */, OPEN_WATER_PIECE, NEIGHBOURS_PIECE, DUG_HALL_PIECE, FIREFLIES_PIECE, RINGS_PIECE, BASKET_PIECE, PLANK_PIECE, BOARD_POSTS_PIECE, CLAW_ROOT_PIECE, THE_V_PIECE, LOOK_DOWN_PIECE, DARE_PIECE];
PIECE_KINDS.push(STROKE_PIECE); // (ENG-W6STROKE)
PIECE_KINDS.push(HULL_PIECE, BOARDS_PIECE, TROUGH_PIECE, LOOK_ALONG_PIECE, TURN_PIECE, TANK_PIECE, TIDE_PIECE); // [ENG-W6TIDE] (after the open water, which the tide moves)
PIECE_KINDS.push(FOOTPRINTS_PIECE, MUD_PIECE, DOT_PLACE_PIECE, JACKFRUIT_PIECE, BELL_PIECE); // (ENG-W6MUD: Dot after what he digs and what is a danger this step)
PIECE_KINDS.unshift(GRAY_PIECE, AFAR_PIECE); // (a gray toy's backdrop lies under every other piece: ENG-W7FACE)
PIECE_KINDS.push(GUARDIAN_PIECE); // (ENG-W6HERD)
PIECE_KINDS.push(HALL_PIECE); // (DIRECT-59: 7-9's halls, over the gray)
PIECE_KINDS.push(BENT_TREE_PIECE); // (ENG-STEPFOOT)
PIECE_KINDS.push(SUN_PIECE, DREAM_PIECE, MONARCH_PIECE); // (8-1; 8-2; 8-10's toy)
PIECE_KINDS.push(FERRY_PIECE); // (DIRECT-64: 2-10)
PIECE_KINDS.push(COURT_WALL_PIECE, FACE_PIECE, CRACK_PIECE, WHOLE_PIECE, GREAT_DOOR_PIECE, STAND_IN_HEADS_PIECE, TWO_BODIES_PIECE, PICTURE_PIECE, CHAIR_WALL_PIECE, GOLEM_HAND_PIECE, CEILING_PIECE, BEAM_PIECE, NIGHT_TREE_PIECE, HOME_FLOWERS_PIECE, SLAB_PIECE, STONE_PRINTS_PIECE, HELP_SLAB_PIECE, SENTRY_PIECE, HEAD_PIECE); // (World 7: ENG-W7FACE, ENG-W7SENTRY, ENG-W7HEAD)
PIECE_KINDS.push(FIST_VINE_PIECE, SNEEZE_PIECE, CLIMB_STONES_PIECE, MISS_FALL_PIECE, STONE_BIRD_PIECE, GREAT_BIRD_PIECE); // (ENG-W6LEAF: World 7's)
PIECE_KINDS.unshift(WALL_WATER_PIECE); // (ENG-W6LEAF: an old wall lies under every other piece)
PIECE_KINDS.push(FLIP_PIECE); // (ENG-W5H: World 9's crust)
PIECE_KINDS.push(HEAT_PIECE, COAT_PIECE); // (ENG-W9HEAT: World 9's)
PIECE_KINDS.push(EMBER_BRANCH_PIECE, STICK_INSECT_PIECE, LAMP_ROAD_PIECE, FIRE_PIECE, TAP_COAL_PIECE); // the dark of the lamp road lies under the fire of the others // (ENG-W9FIRE)
PIECE_KINDS.push(TIPTOE_PIECE); // (ENG-W6LIGHTS)
PIECE_KINDS.push(ROLLER_PIECE, SLEEPWALK_PIECE); // (ENG-W6HERD)
PIECE_KINDS.push(MOTH_PIECE, ALONG_PIECE, ONE_MOTH_PIECE, MOTH_LIGHT_PIECE, MOTH_MEET_PIECE, MOTH_QUIET_PIECE, MOTH_FLY_PIECE); // (ENG-W5F: 8-5)
PIECE_KINDS.push(SWOOP_PIECE); // (ENG-SWIM: 8-6's flying)
PIECE_KINDS.push(BEHIND_PIECE, TWO_HANDS_PIECE, VISIT_PIECE); // (ENG-W5D: World 9's)
PIECE_KINDS.push(STICK_PIECE); // (ENG-W6LEAF: 9-1's stick; its soft earth and its trees lie on the hot ground)
PIECE_KINDS.push(RISE_PIECE); // (ENG-W5G: 9-2's)
PIECE_KINDS.push(WAYS_PIECE); // (ENG-W6MUD: 7-8's tower)
PIECE_KINDS.push(WOOD_VOICE_PIECE); // (ENG-W6BASKET: 8-9)
PIECE_KINDS.push(TROOP_PIECE, BABIES_PIECE, SMALLEST_PIECE); // (ENG-W5E: 8-3's monkeys)
PIECE_KINDS.splice(PIECE_KINDS.indexOf(GRAY_PIECE) + 1, 0, LIT_WORD_PIECE); // (ENG-W6HERD: behind what stands there, and never behind a gray toy's own backdrop)

/** the stage's pieces: each kind its data lays, in the registry's order */
export function startPieces(stage: GeneratedStage, host: PieceHost): StagePiece[] {
  const out: StagePiece[] = [];
  heartRow.keepAway(false);
  for (const k of PIECE_KINDS) {
    const piece = k.start(stage, host);
    if (piece) out.push(piece, ...(k.more?.(stage, host) ?? []));
    // (a kind that paints the floor under a shelf itself: that shelf's painter draws its lip only, PieceKind.paintsUnder)
    for (const p of k.paintsUnder?.(stage) ?? []) p.lipOnly = true;
  }
  return out;
}

export function stepPieces(pieces: readonly StagePiece[], dt: number, host: PieceHost): void {
  for (const piece of pieces) piece.step(dt, host);
}

/** the first hurt any piece deals him this step (the engine's damagePlayer gives him his safe time after it), or null */
export function piecesHurt(pieces: readonly StagePiece[], host: PieceHost): PieceHurt | null {
  for (const piece of pieces) {
    const h = piece.hurts?.(host);
    if (h) return h;
  }
  return null;
}

/** is (x, y) in rising air any piece blows now (StagePiece.lifts: 4-6's wake); false on a stage whose pieces blow none */
export function piecesLift(pieces: readonly StagePiece[], x: number, y: number): boolean {
  for (const piece of pieces) if (piece.lifts?.(x, y)) return true;
  return false;
}

/** draw every piece that draws on this layer (a piece is never asked to draw on a layer it does not name) */
export function drawPieces(pieces: readonly StagePiece[], ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost): void {
  noteScale(ctx);
  for (const piece of pieces) if (piece.draw && piece.layers.includes(layer)) piece.draw(ctx, layer, host);
}

/** (ENG-W6LEAF) after which layer of the pieces a stage's flags are drawn: the last one a piece paints a wall, a hall or a tree in (StagePiece.paintsOver); `also`: World 5's own painter, which lays a table far behind him (w5Play.ts). After 'world', the hearts, petals and finds too */
export function seenAfter(pieces: readonly Pick<StagePiece, 'paintsOver'>[], also?: Pick<StagePiece, 'paintsOver'> | null): 'wall' | 'under' | 'back' | 'world' {
  let at = also?.paintsOver ? SEEN.indexOf(also.paintsOver) : 0; for (const q of pieces) if (q.paintsOver) at = Math.max(at, SEEN.indexOf(q.paintsOver)); return SEEN[at];
}
const SEEN = ['wall', 'under', 'back', 'world'] as const;

export function respawnPieces(pieces: readonly StagePiece[], host: PieceHost): void {
  for (const piece of pieces) piece.respawn?.(host);
}

/** he has reached the open exit: every piece's exit moment starts (StagePiece.exit) */
export function exitPieces(pieces: readonly StagePiece[], host: PieceHost): void {
  for (const piece of pieces) piece.exit?.(host);
}

/** the pieces' own lights in the dark veil this frame (world px, onto `out`), and the strongest the veil may be while one lights
 *  (the least any piece allows), or undefined when none asks */
export function piecesVeil(pieces: readonly StagePiece[], host: PieceHost, out: import('../lightField.ts').VeilLight[]): number | undefined {
  let cap: number | undefined;
  for (const piece of pieces) {
    const c = piece.veil?.(host, out);
    if (typeof c === 'number') cap = cap === undefined ? c : Math.min(cap, c);
  }
  return cap;
}

/** what Dot reads of the light this frame (GuideView.light, dotLight.ts): off unless a piece makes her light (3-4's hum threads) */
/** the boxes (world px) the pieces show that the stage is about right now (StagePiece.guideWants), pushed onto `out` for Dot's `must` set */
export function piecesGuideWants(pieces: readonly StagePiece[], out: Array<{ x0: number; y0: number; x1: number; y1: number }>): void {
  for (const p of pieces) p.guideWants?.(out);
}

/** what the pieces have live now that may cost him (StagePiece.guideDangers), pushed onto `out` for the guide's view */
export function piecesGuideDangers(pieces: readonly StagePiece[], out: Array<{ x0: number; y0: number; x1: number; y1: number }>): void {
  for (const p of pieces) p.guideDangers?.(out);
}

export function piecesLight(pieces: readonly StagePiece[], host: PieceHost, out: DotLight): void {
  out.on = false;
  out.lamp = false;
  out.held = false;
  for (const piece of pieces) piece.dotLight?.(host, out);
}

/** a tap during the exit's moment: every piece's exit moment ends at its end state (StagePiece.skip) */
export function skipPieces(pieces: readonly StagePiece[]): void {
  for (const piece of pieces) piece.skip?.();
}

/** a piece's played ending places him this step (StagePiece.carry): true while one does */
export function carryPieces(pieces: readonly StagePiece[], host: PieceHost): boolean {
  let any = false;
  for (const piece of pieces) if (piece.carry?.(host)) any = true;
  return any;
}

/** a piece draws him this frame in its own pose (StagePiece.drawHero): true when one did */
export function piecesDrawHero(pieces: readonly StagePiece[], ctx: CanvasRenderingContext2D, host: PieceHost): boolean {
  for (const piece of pieces) if (piece.drawHero?.(ctx, host)) return true;
  return false;
}

/** some piece holds him where he is (StagePiece.holdsHim) */
export function piecesHoldHim(pieces: readonly StagePiece[]): boolean {
  for (const piece of pieces) if (piece.holdsHim?.()) return true;
  return false;
}

/** the piece that places him lets him take what he comes by (StagePiece.picks) */
export const piecesPick = (pieces: readonly StagePiece[]): boolean => pieces.some((q) => !!q.picks?.());

/** some piece's exit moment is still playing (StagePiece.exitHolds): the clear card waits */
export function piecesHold(pieces: readonly StagePiece[]): boolean {
  for (const piece of pieces) if (piece.exitHolds?.()) return true;
  return false;
}

/** a piece places him this step, in play (StagePiece.places) */
export function placePieces(pieces: readonly StagePiece[], host: PieceHost): boolean {
  let any = false;
  for (const piece of pieces) if (piece.places?.(host)) any = true;
  return any;
}

/** what the pieces add to the stage's report (StagePiece.stats), merged in their order; {} when none adds anything */
export function piecesStats(pieces: readonly StagePiece[]): Partial<StageStats> {
  let out: Partial<StageStats> = {};
  for (const piece of pieces) {
    const s = piece.stats?.();
    if (s) out = { ...out, ...s };
  }
  return out;
}
