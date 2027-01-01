import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { easeRoomTop, glideCard, hopPast, newCardGlide, publishRoom, roomPush } from '../../game/dotRoomEase.ts';
import { goalDoneSaid } from '../../game/goals.ts';
import { sound } from '../../game/audio.ts';
import type { LevelConfig } from '../../game/types.ts';
import type { GameEngine, LostLine } from '../../game/engine.ts';
import type { CoachStep } from '../../game/touchCoach.ts';
import type { ControlStyle } from '../../game/controlPrefs.ts';
import { lessonDotLine, lessonOfLine, lessonSaidBy, goalNear, goalTooNear, lessonStale, lessonsSeen, type LessonId } from '../../game/lessons.ts';
import { DotSay } from '../../game/dotSay.ts';
import { PUZZLE_STEPS, laidAhead, laidSoon } from '../../game/dotTips.ts';
import { dotLine, dotText, engineGuideLine, passedKeys, swapLine } from '../../game/dotLines.ts';
import { countedText, FADE_K, GUIDE, GuideQueue, hushAll, isUrgent, repeatHoldPx, wholeHoldPx, noteSaid, roomMaySay, readMs, storyWaits, wordCount, type GuideLine, type LessonPlace, type LineMoment, type MoveId, type Showing, type TickEnv, type TopicId } from '../../game/dotGuide.ts';
import { breathFellAt } from '../../game/breathAim.ts';
import { ownLineOf } from '../../game/ownWords.ts'; // (ENG-W6MUD)
import { MoveWatch, StruggleWatch, deathCause, ropeLine, waterWarned, inDanger, needsEyes, type StruggleHelp } from '../../game/dotGuideWatch.ts';
import { SKIP_ARM_MS, SKIP_DONE, SKIP_DONE_MS, dotHelp, helpAllows, markMoveDone, markSkillSeen, markSkipOffered, markTapLearned, movesDone, offersSkip, seenSkills, skipTapCounts, skipTips, tapLearned, type DotHelp } from '../../game/dotGuideHelp.ts';
import { recorder } from '../../game/playRecorder.ts';
import { cardTrail, touchTime } from '../../game/dotCardHit.ts';
import { guideCard } from '../../game/guideShown.ts';
import { helpGuideLine, helpLadderOn, helpLineOnScreen, isHelpLine, pushHelpLine } from '../../game/helpLadder.ts';
import { dotAwayFromGuide, emptyGuideView, offScreen, toScreenX, toScreenY, viewNow, type GuidePlatform, type GuideView, type GuideW5 } from '../../game/dotGuideView.ts';
import { helpVoice, SPEAKER_KIND, SPEAKER_TAB, speakerOn, type SayWho } from '../../game/speaker.ts';
import { viewMid } from '../../game/heroPoint.ts';
import { hiddenFindX, SetDown, thingBehind, thingOff } from '../../game/dotBehind.ts';
import { unsendLine } from '../../game/tipMemory.ts';
import {
  aheadRect,
  bubbleMaxW,
  BUBBLE_TAG_H,
  choosePerch,
  comesFromLeft,
  lostPointHolds,
  noRoomPoints,
  dangerRects,
  findTarget,
  guideSafeArea,
  guideSafeVersion,
  hoverOrder,
  hoverSpot,
  onFaces,
  landingRects,
  grownRects,
  lawRects,
  softAhead,
  pickupRects,
  aheadMoveOf,
  perchPoseFor,
  placeBubble,
  besideSpot,
  boxOn,
  cardKeeps,
  cardOnHim,
  cardHidesHim,
  dotOnHim,
  easeAside,
  flyLift,
  offHim,
  KEEP_ROOM,
  nextFootholds,
  nudgeClear,
  cardOnWant,
  placeSpeaker,
  wantRects,
  popupRects,
  weakSpotRect,
  cornerBubble,
  guardianCorner,
  hidesFace,
  pokeyRect,
  type BubblePlace,
  type Perch,
  type Rect,
  type SafeArea,
  type Target,
} from '../../game/dotGuidePerch.ts';
import { LIFT, LIFT_LINE, liftGuideLine } from '../../game/liftAgain.ts';
import { HURT_WINDOW_MS, dotPresent, dueLine, isHurtFlag, markShown, wasShown, wayBox, WayPlace, wayCard, waysideApplies, waysideEnabled, type HurtThing, type WayFlag } from '../../game/wayside.ts';
import { loadFinds } from '../../game/finds.ts';
import { DOT_ATLAS_SIZE, DOT_ATLAS_URL, DOT_FRAMES, flyFrame, warmDot } from '../../game/dotSprite.ts';
import { GLOWWORM_URL } from '../../game/lampArt.ts';
import { COACH_TEXT } from '../CoachOverlay.tsx';
import { fadeCovered, measurePieces, type FadePiece } from '../hud/seeThrough.ts';
import { DOT_PERCH_FRAMES, DOT_PERCH_URL, TAIL_H, TAIL_W, drawBubble, perchArtReady, perchStyle, pieceStyle, useHudArt, type PerchPose } from '../hud/painted.tsx';
import { useTapLift } from '../tapLift.ts';
import './dotGuide.css';

warmDot();

/**
 * Dot's guide (Matt's pick C, 2026-10-26). The one teaching surface in play: every line (stage tips, the
 * lessons, the first-stage coach, the goal, story asides, journal notes, struggle help) goes through one queue (game/dotGuide.ts), one at
 * a time. Dot flies in on a sparkle trail and perches on the scenery beside the thing she is teaching (no ring, no arrow: Matt, 2026-10-29), on
 * it; her parchment bubble sits beside her, on screen and clear of the HUD, the thumbs, the animals and Pokey. For the controls, or
 * with no perch in view, she hovers beside Pokey on the empty side behind him.
 *
 * Her card takes one touch: a tap on it clears it, at the player's own pace (R-165.175), and that touch is never also a punch or a jump
 * (the card is above the touch layer and eats it). Left unread, a card fades after about 3x its reading time (dotGuide.ts FADE_K); the
 * cards waiting show as +N on it. Nothing else of hers takes a touch. It reads the stage each frame through engine.guideView (no
 * allocations), moves Dot and her bubble by writing their transforms directly, and only re-renders when
 * the line changes.
 */
/**
 * The engine's lines as the app hands them over: the newest, and the last few with their numbers. Two lines can come in one frame (a
 * room's first line and a stage tip passed on the same step), and the app's state keeps only the last, so the few before it ride along
 * and none is lost (1-6: the first seesaw room's line vanished that way).
 */
export interface GuideFeed {
  text: string;
  ms: number;
  n: number;
  passed?: boolean;
  /** the stage's own teach line (engine.ts onGuide `teach`) */
  teach?: true;
  /** the locked exit's line (engine.ts GuideOpts `lock`): said at once, whatever its words, R-165.241 */
  lock?: true;
  /** a stage's own story moment, said by this speaker (engine.ts GuideOpts `who`: a race's end) */
  who?: SayWho;
  /** a stage's warning (engine.ts GuideOpts `warn`, StageHint.warn): a must on every help setting, R-165.412 */
  warn?: true;
  /** `who`'s line is one the stage's data lays at a place (engine.ts GuideOpts `laid`, StageHint.story): it is seen, GuideLine.laid */
  laid?: true;
  /** where the thing the line is about stands (engine.ts GuideOpts `pastX`): once it is behind him the tip is old news, GuideLine.pastX */
  pastX?: number;
  /** Dot's help when he is lost (engine.ts GuideOpts `lost`; lostWatch.ts): its key, and where she flies at rung 2 */
  lost?: LostLine;
  /** the wants (ids) the line is about (engine.ts GuideOpts `about`): done when one is calmed, GuideLine.about */
  about?: readonly string[];
  /** this want (id) is calmed (engine.ts GuideOpts `closes`): its lines are done and this line is said at once, GuideQueue.closeAbout */
  closes?: string;
  /** the thing the line teaches (engine.ts GuideOpts `thing`: StageHint.thing, a kit's tip): Tips says a thing once per save, ENG-CHIME */
  thing?: string;
  /** ENG-CARDLIFE job 4: the gust lane the line is about (engine.ts GuideOpts.gustLane) */
  gustLane?: number;
  /** the moment of play the line waited on, and where that was (engine.ts GuideOpts `moment`): GuideLine.moment */
  moment?: LineMoment;
  /** the thing a lesson is about (engine.ts GuideOpts `place`): GuideLine.place */
  place?: LessonPlace;
  /** the room the line is said for (engine.ts GuideOpts `room`): GuideLine.room */
  room?: number;
  /** he is through this room's door (engine.ts GuideOpts `leaves`): GuideQueue.leaveRoom */
  leaves?: number;
  recent?: ReadonlyArray<{ text: string; ms: number; n: number; passed?: boolean; teach?: true; lock?: true; who?: SayWho; warn?: true; laid?: true; pastX?: number; lost?: LostLine; about?: readonly string[]; closes?: string; thing?: string; gustLane?: number; moment?: LineMoment; place?: LessonPlace; room?: number; leaves?: number }>;
}
/** a first-time lesson from the engine (App.tsx onLesson), numbered so each is said once, as the engine's lines are */
export interface LessonFeed {
  id: LessonId;
  n: number;
  /** where the thing it is about stands (world x; engine.ts onLesson): her line's place, GuideLine.pastX, so it is dropped once he is
   *  well past it (dotBehind.ts), never said late (ENG-CAM39 job 8) */
  x?: number;
}
export interface DotGuideProps {
  level: LevelConfig;
  engine: () => GameEngine | null;
  /** the stage is on screen and running (not the menu, not a reader) */
  playing: boolean;
  ratio: number;
  hp: number;
  guide?: GuideFeed | null;
  coachStep?: CoachStep;
  coachStyle?: ControlStyle;
  lesson?: LessonFeed | null;
  /** the goal's count (for Dot's "That's all of them!") */
  count?: { cur: number; target: number };
}

// ───────────────────────────── Dot's sprite frames, worked out once ─────────────────────────────

const FRAME_NAMES = ['fly0', 'fly1', 'fly2', 'fly3', 'perch'] as const;
interface FrameStyle {
  w: number;
  h: number;
  size: string;
  pos: string;
  f: -1 | 1;
}
function frameStyles(dotW: number): Record<string, FrameStyle> {
  const k = dotW / 128;
  const out: Record<string, FrameStyle> = {};
  for (const n of FRAME_NAMES) {
    const fr = DOT_FRAMES[n];
    if (!fr) continue;
    out[n] = { w: fr.w * k, h: fr.h * k, size: `${DOT_ATLAS_SIZE.w * k}px ${DOT_ATLAS_SIZE.h * k}px`, pos: `${-fr.x * k}px ${-fr.y * k}px`, f: fr.f };
  }
  return out;
}

const FLY_MS = GUIDE.flyMs;
const LEAVE_AFTER_MS = 1600;
/** with another line waiting, she stays this long before flying off */
const LINGER_MS = 4000;
/** a bubble fades out over this long when its line ends */
const BUBBLE_FADE_MS = 300;
/** her card put past him (dotRoomEase.ts hopPast) comes in at its new place over this */
const HOP_MS = 180;
/** ... and stays there at least this long before anything but him, what is live or what it is about moves it */
const HOP_REST_MS = 2500;
/** a guardian's face under her card for so long has come to stay: the card gives way, once */
const FACED_MS = 300;
/** ... and behind it for so long, his face or Pokey, before it turns faint */
const FAINT_MS = 400;
/** where a guardian is met: a hush this long is one for others too, and not only the end of her own line on its way to the page */
const HUSH_MS = 150;
/** 3-4's hum, at rest: her middle stays this far inside the screen's side (css px) when her place is no further out than REST_OUT */
const REST_EDGE = 30;
const REST_OUT = 70;
/** a card left unread fades slowly, over its last this-long (R-165.175: "tap to clear + slow fade") */
const SLOW_FADE_MS = 1200;
const SPARKS = 7;

/** perch: on the scenery by the thing; hover: beside Pokey; pokey: his own thought (no Dot); corner: a boss fight, out of the arena's middle */
type Mode = 'perch' | 'hover' | 'pokey' | 'corner';
/** each way of placing her card, for her card's glide (a card placed another way is a new place, not a glide: dotRoomEase.ts glideCard) */
const MODE_KEY: Record<Mode, number> = { perch: 0, hover: 1, pokey: 2, corner: 3 };
interface Plan {
  mode: Mode;
  /** perched on the thing itself (a log): she rides it, at this far from its left end */
  on?: { plat: GuidePlatform; dx: number };
  /** perch: her feet in the world; hover: her middle on screen */
  wx: number;
  wy: number;
  sx: number;
  sy: number;
  target: Target | null;
  topic?: TopicId;
  /** the bubble, relative to her (perch) or on screen (hover, Pokey's own thought) */
  bub: BubblePlace | null;
  /** Pokey's own thought: whether he was on a vine, a liana or a rope when it was placed (it moves once when he grabs or lets go) */
  bubHeld?: boolean;
  /** when Pokey's thought was last placed (performance.now ms): swinging, he may carry himself under it, and it moves at most this often */
  bubAt?: number;
  bubDx: number;
  bubDy: number;
  placedAt: number;
  /** said by somebody who stands in the stage (speaker.ts: the Butler): his face, live, where the card's tail points */
  by?: GuideW5;
  /** a perch was tried for this line and left no room for the bubble: she stays hovering */
  /** she is flying after him with her bubble up (hovering, he walked on): it stays where it is, clear, and is not put up again on landing */
  follow?: boolean;
  noPerch?: boolean;
  /** where a guardian is met: so long (ms) his face has been under her card, and it has given way to it (once for each line) */
  faced?: number;
  gave?: boolean;
  /** so long (ms) somebody has been behind it */
  hides?: number;
  /** the screen's width as its place was chosen (css px), and when the phone was turned while it was up */
  wide?: number;
  turned?: number;
  /** (Dot's lost help only, lostPointHolds) she hovers by the place the line points at (no perch by it): she IS the pointer, so she stays there for the card (her spot is
   *  screen px, held inside the safe rect) and does not fly back beside him after the settle (sideways the 22%-of-the-screen pull always undid it: ENG-37B, 3-7's lost help) */
  point?: boolean;
  /** how much of the keep-outs (the HUD, the thumbs, a carving) the bubble covered when it was placed */
  ko?: number;
  /** 3-4's hum (dotLight.ts): a line said from the light (her place, or the light's edge nearest him in view), or her REST between lines
   *  in the light he makes (no bubble; she follows her place, which may be behind him out of view) */
  lit?: boolean;
  rest?: boolean;
}

/** everything one run of a stage keeps: the queue, the watches, the story bookkeeping and Dot's flight */
export class GuideRun {
  view: GuideView = emptyGuideView();
  /** Worlds 1-4 have Dot toned down (dotGuide.ts CALM); not Dot's own flight */
  queue: GuideQueue;
  /** the moves this phone did in earlier stages (a stage tip for one is not said again), and those marked so far */
  movesBefore = movesDone();
  movesMarked = new Set<string>();
  moves = new MoveWatch();
  struggle = new StruggleWatch();
  /** the line Dot last chirped for (SN-7: once per line) */
  chirpN = -1;
  clock = 0;
  lastT = -1;
  help = dotHelp();
  seen = seenSkills();
  /** this stage was cleared before on this save (a replay) */
  replay = false;
  /** when her bubble last moved off Pokey (performance.now ms) */
  awayAt = -1e9;
  /** ... and there was nowhere on the screen clear of him, what is live and what it is about: it is not tried again for half a second */
  awayStuck = false;
  /** ... and when it was last put past him (dotRoomEase.ts hopPast), on the guide's clock */
  hopAt = -1e9;
  /** she is moving aside: he came under her as she hovered (besideSpot) */
  aside = false;
  /** what it may not lie on or slide over this frame (dotGuidePerch.ts cardKeeps) */
  keeps: Rect[] = [];
  /** the bubble of the line that just ended fades until then (performance.now ms) */
  fadeUntil = 0;
  /** how long he has been in the air (ms of play), not holding on */
  airMs = 0;
  /** the camera was showing something last frame */
  wasReveal = false;
  /** so long (ms) it has been on */
  revealMs = 0;
  /** her card was waiting for a story panel last frame (GuideView.storyPanel, and the breath after it: dotGuide.ts storyWaits) */
  wasStory = false;
  /** the game time (s) a story panel was last up, -1 never: the breath after it is counted from here */
  storyEnd = -1;
  /** he was in a puzzle room last frame */
  wasInRoom = false;
  /** inside a puzzle room, what waits (made once: no new function each frame) */
  hushRoom = (l: GuideLine): boolean => !roomMaySay(l);
  /** while the camera shows something (a reveal), only the urgent lines: the story aside waits until after it (the lead, 2026-10-29) */
  hushReveal = (l: GuideLine): boolean => !isUrgent(l);
  /** what the setting lets her say, and what counts as heard (dotSay.ts) */
  dotSay: DotSay;
  storyOn = waysideEnabled();
  applies: boolean;
  /** she is by him at this point of the story (wayside.ts dotPresent) */
  private readonly here: boolean;
  /** and here, by the level's own word (dotAway.ts) */
  get dot(): boolean { return this.here && !this.view.dotAway; }
  world: number;
  mini: number;
  stageId: string;
  // story asides (as the old Wayside did: wayside.ts dueLine)
  L: boolean;
  H: boolean;
  I: boolean;
  J: boolean;
  K: boolean;
  M: boolean;
  N: boolean;
  P: boolean;
  F: boolean;
  hurtAt = -1;
  /** the hearts the fall waiting for its aside took, and when the last such aside was said (its clock) */
  hurtLost = 0;
  hurtSaid = -1;
  hurtBy: HurtThing | null = null;
  prevHp = -1;
  storyMarked = false;
  nextStoryCheck = 0;
  /** the place this stage's aside belongs to (wayside.ts WayBox), and when its clock last ran */
  place: WayPlace | null = null;
  placeAt = 0;
  // deaths and progress
  prevLives = -1;
  alive: { x: number; y: number; foe: boolean; falling: boolean; held: 'swing' | 'rope' | null } = { x: 0, y: 0, foe: false, falling: false, held: null };
  restartPending = true;
  prevJumpRun = 0;
  // lines from the engine
  lastGuide: number;
  /** the last lesson said (its feed number: one already said when she is put back on screen is not said again) */
  lastLesson = 0;
  // the line on screen and Dot
  show: Showing | null = null;
  plan: Plan | null = null;
  bw = 0;
  bh = 0;
  measuredN = -1;
  state: 'away' | 'flying' | 'there' | 'leaving' = 'away';
  fromX = 0;
  fromY = 0;
  flyT0 = 0;
  endedAt = -1e9;
  dsx = -100;
  dsy = -100;
  face: -1 | 1 = 1;
  sparks: { x: number; y: number }[] = Array.from({ length: SPARKS * 2 }, () => ({ x: -100, y: -100 }));
  sparkHead = 0;
  sparkFade = 0;
  nextCheck = 0;
  lastReplan = -1e9;
  rects: Rect[] = [];
  hard: Rect[] = [];
  /** the law's keep-outs (dotGuidePerch.ts lawRects, D10): Pokey, the way ahead within 1.5 jumps, the spot he acts on next */
  law: Rect[] = [];
  /** the high arc of the way ahead (dotGuidePerch.ts softAhead): gives way first on a cramped screen */
  soft: Rect[] = [];
  /** the pickups on screen (dotGuidePerch.ts pickupRects): kept clear when another spot is free */
  pick: Rect[] = [];
  /** what the card is about (dotGuidePerch.ts wantRects: the wants, the shelter's roof): covered last of all the law (job 12c) */
  must: Rect[] = [];
  touching = 0;
  coachWas: CoachStep = null;
  goalDone = false;
  /** the line (its n) that carries the Skip tips button, and where the bubble last sat (the "tips off" note goes there) */
  skipN = -1;
  /** the queue's last surroundings (the +N badge counts with them) and the count on the badge now */
  lastEnv: TickEnv | undefined = undefined;
  moreShown = -1;
  /** the move counter, for the queue (made once: no new function each frame) */
  countMove = (m: MoveId): number => this.moves.count(m);
  /** a move tip's thing is nowhere in view (made once) */
  /** a lesson's line whose thing he has done meanwhile, or the heart's once he is at full health (lessons.ts lessonStale) */
  stale = (l: GuideLine): boolean => {
    const id = lessonOfLine(l);
    return !!id && lessonStale(id, this.view);
  };
  /** the goal's lesson waiting with him already inside its floor: it may not start (lessons.ts goalTooNear; ENG-47FIX job 2) */
  late = (l: GuideLine): boolean => lessonOfLine(l) === 'shrine' && goalTooNear(this.view);
  /** he is within the goal lesson's ask distance of the door: a held wayside card does not start (lessons.ts goalNear; ENG-47FIX) */
  nearGoal = (): boolean => goalNear(this.view);
  gone = (l: GuideLine): boolean => !!l.topic && GONE_TOPICS.has(l.topic) && !findTarget(l.topic, this.view);
  /** one of the level's own lines is still to be said or read: the clear card waits for it at the door (engine.ts linesHold; ENG-DQ) */
  linesHold = (): boolean => this.queue.ownPending(this.clock);
  /** the thing a line is about (GuideLine.pastX) is behind him, the way the stage travels (dotBehind.ts; ENG-DQ) */
  behind = (l: GuideLine): boolean => l.pastX !== undefined && thingBehind(l.pastX, this.view);
  readonly setDown = new SetDown();
  linesNow = (): GuideLine[] => this.queue.lines();
  thingOff = (l: GuideLine): boolean => thingOff(l, this.view);
  /** the line's speaker stands in the stage and none of them is on the screen, or it is Dot's and she is away here (dotAway.ts): not said (TickEnv.voiceless; speaker.ts) */
  voiceless = (l: GuideLine): boolean => (l.who === 'Dot' && !!this.view.dotAway) || (!!SPEAKER_KIND[l.who] && !speakerOn(l.who, this.view.w5, this.view.px, viewNow(this.view)));
  /** a place (world px) is off the screen (GuideLine.moment) */
  offView = (at: { x: number; y: number }): boolean => offScreen(this.view, at);
  /** since when (her clock, ms) each want a line is about has been out of the camera's view (engine.ts wantInView) */
  private readonly wantOutSince = new Map<string, number>();
  /** the engine, for wantInView (DotGuide sets it each frame) */
  engineNow: (() => { wantInView(id: string): boolean } | null) | null = null;
  /** (job 10) every want this line is about has been out of the view WANT_AWAY_MS: the line is over (TickEnv.away) */
  away = (l: GuideLine): boolean => {
    if (!l.about?.length) return false;
    const e = this.engineNow?.();
    if (!e) return false;
    let out = true;
    for (const id of l.about) {
      if (e.wantInView(id)) {
        this.wantOutSince.delete(id);
        out = false;
        continue;
      }
      if (!this.wantOutSince.has(id)) this.wantOutSince.set(id, this.clock);
      if (this.clock - this.wantOutSince.get(id)! < WANT_AWAY_MS) out = false;
    }
    return out;
  };
  /** when she last landed (ms of play): she says her line from then */
  landedAt = 0;
  lastBx = 16;
  /** the card the touch layer's trail holds (dotCardHit.ts): a trail tap is for this one, not one that has just replaced it */
  trailN = -1;
  lastBy = 80;
  /** her room's top, eased (dotRoomEase.ts): she and her card stay under it; NaN until the first frame */
  roomTop = NaN;
  /** her card's place, glided when it is placed again (dotRoomEase.ts glideCard, ENG-36K); a new plan or a new way of placing it is a new card */
  glide = newCardGlide();
  glidePlan: object | null = null;
  glideN = 0;

  constructor(level: LevelConfig, guideN: number) {
    this.world = level.worldIndex;
    this.mini = level.miniIndex;
    this.stageId = level.id;
    this.replay = stageCleared(level.id);
    this.applies = waysideApplies(level);
    this.here = dotPresent(this.world, this.mini);
    const box = wayBox(this.world, this.mini);
    this.place = box ? new WayPlace(box) : null;
    this.L = wasShown(this.world, this.mini, 'L');
    this.H = wasShown(this.world, this.mini, 'H');
    this.I = wasShown(this.world, this.mini, 'I');
    this.J = wasShown(this.world, this.mini, 'J');
    this.K = wasShown(this.world, this.mini, 'K');
    this.M = wasShown(this.world, this.mini, 'M');
    this.N = wasShown(this.world, this.mini, 'N');
    this.P = wasShown(this.world, this.mini, 'P');
    this.F = wasShown(this.world, this.mini, 'F');
    this.lastGuide = guideN;
    // (calm in every world: World 5 had no calm rules, DOT-8; not Dot's own flight)
    this.queue = new GuideQueue(!/-D$/.test(level.id));
    // (R-165.175: a card stays till tapped, or about 3x its reading time; the tap is taught on her first card till he has tapped one)
    this.queue.fadeK = FADE_K;
    this.queue.readDone = true;
    this.queue.seesScreen = true;
    this.queue.tapHint = !tapLearned();
    this.dotSay = new DotSay(this.queue, this.help, this.seen, this.movesBefore, this.storyOn);
  }

  /** the setting (the menu, or Skip tips) */
  setHelp(h: DotHelp): void {
    this.help = h;
    this.dotSay.setHelp(h);
  }

  /** queue a line if Dot's help lets it through */
  say(l: GuideLine): void {
    if (l.who === 'Dot' && this.view.dotAway) return; // (she is away here, dotAway.ts)
    if (this.view.ownWords && !ownLineOf(l)) return; // (ENG-W6MUD: ownWords.ts)
    this.dotSay.storyOn = this.storyOn;
    this.dotSay.say(l, this.clock);
  }

  /** `at`: he has just failed there (world x) */
  sayHelp(h: StruggleHelp, topic: TopicId | undefined, at?: number): void {
    const v = helpVoice(h.text, this.dot, !!speakerOn('Flicker', this.view.w5, this.view.px, viewNow(this.view)));
    if (at !== undefined && this.view.lostTo === 'water' && this.help !== 'quiet') waterWarned(this.queue, this.clock);
    this.say({ key: h.key, text: v.text, kind: 'struggle', who: v.who, topic: topic ?? (h.kind === 'kicks' ? 'controls' : undefined), source: 'struggle', ...(at !== undefined ? { failed: true as const, pastX: at } : {}) });
  }

  /**
   * A line from the engine, in its old words: what it is comes from those words (a warning, the locked exit, a tip and the move that
   * closes it), and what is said is Matt's approved line for it (dotLines.ts). A cut line is not said.
   */
  engineLine(text: string, ms: number, teach?: boolean, lock?: boolean, who?: SayWho, warn?: boolean, laid?: boolean, pastX?: number, lost?: LostLine, about?: readonly string[], closes?: string, thing?: string, gustLane?: number, moment?: LineMoment, place?: LessonPlace, room?: number): void {
    // (a level that says only its own words: engine.ts guide holds the rest back, and so does this, whoever sends it: ENG-W6MUD, ownWords.ts)
    if (this.view.ownWords && text !== LIFT_LINE && !(teach || lock || who || warn || laid || lost || closes)) return;
    // (put back, and he holds his old push for nothing: liftAgain.ts. On every setting)
    if (text === LIFT_LINE) { this.queue.push(liftGuideLine(helpVoice(text, this.dot, false).who), this.clock); return; }
    // (1-1's help ladder, helpLadder.ts: its lines go straight in as struggle help, on Help and Tips, never on Quiet. Her tip rules
    // dropped them as a move already taught, R-165.62)
    const help = helpGuideLine(text, this.help, ms);
    if (help !== undefined) {
      if (help) pushHelpLine(this.queue, help as GuideLine, this.clock);
      return;
    }
    const v = this.view;
    const l0 = engineGuideLine(text, this.stageId, { boss: v.boss, flight: v.flight, dot: this.dot, ms, teach, lock, who, warn, laid, pastX, lost, thing, gustLane });
    // (a want calmed: its lines are done, and its calmed line is said at once if her settings say it, GuideQueue.closeAbout)
    if (closes) {
      this.dotSay.storyOn = this.storyOn;
      this.queue.closeAbout(closes, l0 && this.dotSay.allows(l0) ? { ...l0, about: [closes] } : null, this.clock, this.view.px);
      return;
    }
    const l = l0 && { ...l0, ...(about?.length ? { about } : {}), ...(moment ? { moment } : {}), ...(place ? { place } : {}), ...(room !== undefined ? { room } : {}) };
    if (!l) return;
    // (a replay of a stage already cleared, its goal met in full: no "Still N to collect!", DOT-17)
    if (l.counted && this.replay) return;
    // (a puzzle's first line: its next steps come on struggle there, whether or not the setting says this one, dotTips.ts)
    const steps = PUZZLE_STEPS[l.key.slice('engine:'.length)];
    if (steps) this.puzzle = { key: l.key, x: v.px, y: v.py, n: 0, nudge: steps.nudge, move: steps.move, topic: steps.topic };
    this.say(l);
  }

  /** the puzzle he is at (a stage-hint puzzle: 4-3's pool), and how far her help there has gone */
  puzzle: { key: string; x: number; y: number; n: number; nudge: string; move?: string; topic?: TopicId } | null = null;

  /** struggle at the puzzle: the nudge, then (Help only) the move */
  puzzleHelp(): boolean {
    const pz = this.puzzle;
    if (!pz || pz.n >= 2) return false;
    pz.n++;
    const text = pz.n === 1 ? pz.nudge : pz.move;
    if (!text) return true;
    this.say({ key: `${pz.key}:${pz.n === 1 ? 'nudge' : 'move'}`, text, kind: 'struggle', who: this.dot ? 'Dot' : 'Pokey', topic: pz.topic, step: pz.n === 1 ? 'nudge' : 'move', source: 'struggle' });
    return true;
  }

  /** the engine says he is past the spot an engine line was about (StageHint.passX): that line goes, done or not */
  passedLine(text: string): void {
    // (1-1's help ladder: its line is keyed by its own words, and goes at once: her clock stands still while he blinks, so a "passed"
    // that waited for its minimum time held it up, and the step line behind it, for good: INT-1-1 in the browser)
    if (isHelpLine(text) || text === LIFT_LINE) {
      this.queue.clear((q) => q.key === `engine:${text}`, this.clock, true);
      return;
    }
    const keys = passedKeys(text, this.stageId, this.dot);
    this.queue.clear((q) => keys.has(q.key), this.clock);
  }
}

const storyKey = (f: WayFlag) => `story:${f}`;
/** cleared on this save (`sloth_lvl_<id>` holds { completed: true }) */
function stageCleared(id: string): boolean {
  try {
    const raw = localStorage.getItem(`sloth_lvl_${id}`);
    return !!raw && !!JSON.parse(raw)?.completed;
  } catch {
    return false;
  }
}
/** the thing she is pointing at, when it is a platform she can sit on (a log he pushes, or one floating in a pool) */
function thingUnder(v: GuideView, t: Target): GuidePlatform | null {
  for (const p of v.platforms) if ((p.push || p.art === 'poolLog') && !p.broken && t.x >= p.x && t.x <= p.x + p.width && Math.abs(t.y - p.y) < 60) return p;
  return null;
}

/** room kept clear round Pokey when her bubble is placed (px): it sat a hair over his head, upright at 2-1's river (the rework's
 *  Polish check); "on him" for moving it away is still his own outline (pokeyRect 4) */
const POKEY_ROOM = 24;

/** a line where she points at the thing after struggle (she goes right by it; nothing is drawn on it) */
const pointing = (l: GuideLine) => l.kind === 'struggle' || l.step === 'nudge' || l.step === 'move';
/** a struggle within this far of a puzzle's first line is struggle at the puzzle (px) */
const PUZZLE_NEAR = 900;

/** a move tip about one of these is over once none of them is in view (dotGuide.ts CALM.goneMs) */
/** how long (ms) the want a line is about must be out of the camera's view before the line is over (job 10: within about 1 s) */
const WANT_AWAY_MS = 1000;
const GONE_TOPICS = new Set<TopicId>(['trunk', 'vine', 'rope', 'log', 'foe']);
const MOVE_IDS: MoveId[] = ['run', 'jump', 'double', 'grab', 'climb', 'leap', 'glide', 'punch', 'kick', 'crouch', 'push', 'bounce'];
/** the goals with a count to fill */
const QUOTA = new Set(['harvest', 'relic_hunt', 'purge', 'gauntlet', 'rescue']);

/** the glowworm on her back (css px; its painting 163 x 96): its size, and where its middle sits in her frame (shares of the frame) */
const WORM = { w: 24, h: 14, x: 0.46, y: 0.3 } as const;

export const DotGuide: React.FC<DotGuideProps> = (props) => {
  const { level, guide, coachStep, lesson } = props;
  const [run] = useState(() => {
    const r = new GuideRun(level, guide?.n ?? 0);
    r.lastLesson = lesson?.n ?? 0;
    return r;
  });
  // (dev only: the guide's state, for the placement shooter tools/dotbox/shoot.mjs)
  if (import.meta.env.DEV && typeof window !== 'undefined') (window as unknown as { __dotRun?: unknown }).__dotRun = run;
  // (the dev build lets the screenshot tools look inside: window.__dotGuide())
  useEffect(() => {
    if (import.meta.env?.DEV) (window as unknown as { __dotGuide?: () => GuideRun }).__dotGuide = () => run;
  }, [run]);
  const [show, setShow] = useState<Showing | null>(null);
  const latest = useRef(props);
  latest.current = props;

  const rootRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const flipRef = useRef<HTMLDivElement>(null);
  /** her wings' count-in glow (3-4's hum, dotLight.ts) */
  const wingRef = useRef<HTMLSpanElement>(null);
  /** the glowworm riding on her back while she carries the light (dotLamp.ts; DotLight.lamp) */
  const wormRef = useRef<HTMLSpanElement>(null);
  const sprRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sparkRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const bubRef = useRef<HTMLDivElement>(null);
  // the painted pieces (hud/painted.tsx), once their sheet has loaded: the 9-slice bubble and its tail, and Dot's perched poses. The
  // drawn stand-ins (the CSS bubble, her old perch frame) until then.
  const art = useHudArt();
  const bubArt = useRef<HTMLCanvasElement>(null);
  const tailRef = useRef<HTMLSpanElement>(null);
  const perchRef = useRef<HTMLDivElement>(null);
  const toastRef = useRef<HTMLDivElement>(null);
  const toastArt = useRef<HTMLCanvasElement>(null);
  const [toast, setToast] = useState<{ x: number; y: number; n: number } | null>(null);

  // Skip tips (her very first tip on this phone): Dot's help goes to Quiet, the rest of this line goes at once, and a short note says
  // how to turn tips back on. The button swallows its touch: it is never also a punch or a jump. It needs a deliberate tap: for its
  // first SKIP_ARM_MS it is faded and lets touches through to the game, and only a touch that went down on it counts (QA: a
  // first-timer on Quiet from his first second). Pressing it is logged for the QA team.
  const swallow = (e: React.SyntheticEvent) => e.stopPropagation();
  // R-165.175: a tap on her card clears it (the card is above the touch layer, so the touch never reaches the game: not a punch, not
  // a jump). Only a touch that went down on the card counts; the queue ignores one in the card's first moments (dotGuide.ts TAP_MIN_MS).
  const moreRef = useRef<HTMLSpanElement>(null);
  const cardDown = useRef(false);
  const onCardDown = (e: React.SyntheticEvent) => {
    e.stopPropagation();
    cardDown.current = true;
  };
  const onCard = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const down = cardDown.current || e.detail === 0;
    cardDown.current = false;
    const c = run.queue.cur;
    // (the card he touched, not one that has just replaced it)
    if (!down || !c || c.n !== show?.n) return;
    const upMs = run.clock - c.startedAt;
    if (!run.queue.tap(run.clock)) return;
    markTapLearned();
    recorder.event('dotTap', `${(upMs / 1000).toFixed(1)}s ${c.line.key}`);
  };
  // a finger that landed on the card, or where it just was (it slid from under it: the touch layer gave it to the card, dotCardHit.ts R-165.201)
  useEffect(() => {
    // (no tap any more, the finger is the game's: a click the browser may still send for it is none either)
    cardTrail.setGiven(() => {
      cardDown.current = skipDown.current = false;
    });
    cardTrail.setTap((n) => {
      // (the click that follows this lift has nothing left to do)
      cardDown.current = false;
      const c = run.queue.cur;
      // (a card that has gone, or been replaced since the finger went down on it: the finger was its, and it does nothing)
      if (!c || c.n !== n) return;
      const upMs = run.clock - c.startedAt;
      if (!run.queue.tap(run.clock)) return;
      markTapLearned();
      recorder.event('dotTap', `${(upMs / 1000).toFixed(1)}s ${c.line.key} trail`);
    });
    return () => {
      cardTrail.setTap(null);
      cardTrail.setGiven(null);
      cardTrail.clear();
    };
  }, [run]);
  /**
   * A finger goes down on her card (or on its Skip tips button: `still`, which may be pressed as long as he likes; only a slide off it is the game's). Whether it is a tap or his
   * steering thumb the trail decides (dotCardHit.ts). The glass tells the rest of it to the very element it went down on, also once that is gone from the page (a line's time is up
   * under his resting thumb): so the listeners sit on that element.
   */
  const cardTouch = (n: number, still = false) => (e: React.TouchEvent) => {
    e.stopPropagation();
    const el = e.target, at = (ev: { timeStamp: number }) => touchTime(ev.timeStamp, performance.now()), mine = new Set<number>();
    for (const t of Array.from(e.changedTouches)) {
      mine.add(t.identifier);
      cardTrail.take(t.identifier, n, t.clientX, t.clientY, at(e), still);
    }
    const on = (ev: Event) => {
      for (const t of Array.from((ev as TouchEvent).changedTouches)) {
        if (!mine.has(t.identifier)) continue;
        if (ev.type === 'touchmove') { cardTrail.move(t.identifier, t.clientX, t.clientY, at(ev)); continue; }
        mine.delete(t.identifier);
        if (ev.type === 'touchend') cardTrail.up(t.identifier, t.clientX, t.clientY, at(ev));
        else cardTrail.cancel(t.identifier, at(ev));
      }
      if (!mine.size) for (const k of ['touchmove', 'touchend', 'touchcancel']) el.removeEventListener(k, on);
    };
    for (const k of ['touchmove', 'touchend', 'touchcancel']) el.addEventListener(k, on, { passive: true });
  };
  const skipAt = useRef(0);
  const skipDown = useRef(false);
  const [skipArmed, setSkipArmed] = useState(false);
  const skipShown = run.skipN >= 0 && show?.n === run.skipN;
  useEffect(() => {
    if (!skipShown) return;
    skipAt.current = performance.now();
    skipDown.current = false;
    setSkipArmed(false);
    recorder.event('skipOffer', show!.line.key);
    const t = window.setTimeout(() => setSkipArmed(true), SKIP_ARM_MS);
    return () => window.clearTimeout(t);
  }, [skipShown]); // eslint-disable-line react-hooks/exhaustive-deps
  const onSkipDown = (e: React.SyntheticEvent) => {
    e.stopPropagation();
    skipDown.current = true;
  };
  const onSkip = (e: React.TouchEvent | React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const shownMs = performance.now() - skipAt.current;
    // (a click with no pointer behind it, detail 0, is a key: Enter or Space on the focused button)
    if (!skipTapCounts(shownMs, skipDown.current, e.type === 'click' && e.detail === 0)) {
      recorder.event('skipIgnored', `${(shownMs / 1000).toFixed(1)}s${skipDown.current ? '' : ' not down here'}`);
      return;
    }
    recorder.event('skipTips', `${(shownMs / 1000).toFixed(1)}s ${show?.line.key ?? ''}`);
    run.setHelp(skipTips());
    run.skipN = -1;
    // (what Quiet would not have said goes too; the locked-exit lines stay)
    run.queue.clear((l) => !helpAllows(l, 'quiet', run.seen, run.storyOn), run.clock, true);
    setToast({ x: run.lastBx, y: run.lastBy, n: performance.now() });
  };
  const skipLift = useTapLift<HTMLButtonElement>(onSkip);
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), SKIP_DONE_MS + 300);
    return () => window.clearTimeout(t);
  }, [toast]);
  useLayoutEffect(() => {
    const el = toastRef.current;
    if (!toast || !el || !toastArt.current || !art) return;
    drawBubble(toastArt.current, el.offsetWidth, el.offsetHeight);
  }, [toast, art]);

  // a line from the engine (a stage tip, the goal, the sealed door, a warning); an empty one says the moment has passed
  useEffect(() => {
    if (!guide || guide.n <= run.lastGuide) return;
    // (every line since the last one seen, in order: two in one frame are both said)
    for (const g of guide.recent ?? [guide]) {
      if (g.n <= run.lastGuide) continue;
      run.lastGuide = g.n;
      // (a move tip about a spot he is now past: it goes, up or waiting, done or not)
      if (g.passed) run.passedLine(g.text);
      // (through a room's door: that room's lines are over, up or waiting, GuideQueue.leaveRoom)
      else if (g.leaves !== undefined) run.queue.leaveRoom(g.leaves, run.clock);
      // (a want calmed with no calmed line of its own: its lines are done, up or waiting, GuideQueue.closeAbout)
      else if (!g.text && g.closes) run.queue.closeAbout(g.closes, null, run.clock);
      // (in a boss fight every line of hers belongs to an attack: its end takes it down)
      else if (!g.text) run.queue.clear((l) => l.source === 'engine' && (l.kind === 'danger' || run.view.boss), run.clock);
      else run.engineLine(g.text, g.ms, g.teach, g.lock, g.who, g.warn, g.laid, g.pastX, g.lost, g.about, g.closes, g.thing, g.gustLane, g.moment, g.place, g.room);
    }
    run.lastGuide = guide.n;
  }, [guide?.n]); // eslint-disable-line react-hooks/exhaustive-deps

  // a first-time lesson: one of Dot's lines, or Pokey's while she is away (the engine did not stop for it)
  useEffect(() => {
    // (already on the vine or the trunk: the lesson starts after its "grab it" step)
    if (!lesson || lesson.n <= run.lastLesson) return;
    run.lastLesson = lesson.n;
    const l0 = lessonDotLine(lesson.id, undefined, run.view.swinging || run.view.climbing || run.view.hanging, run.world);
    const l = l0 && lesson.x !== undefined && l0.pastX === undefined ? { ...l0, pastX: lesson.x } : l0;
    // (Dot's while she is with him; his own thought while she is away, World 7 above all)
    if (l) run.say(lessonSaidBy(l, run.dot));
  }, [lesson?.n, run]); // eslint-disable-line react-hooks/exhaustive-deps

  // the first-stage coach: each step is a line that stays until its move is done; a step that moves on takes its line down
  useEffect(() => {
    const key = coachStep ? `coach:${coachStep}` : '';
    const was = run.coachWas;
    run.coachWas = coachStep ?? null;
    run.queue.clear((l) => l.source === 'coach' && l.key !== key && l.key !== 'coach:runKick', run.clock);
    if (!coachStep) return;
    const style = latest.current.coachStyle ?? 'screen';
    // (the approved lines are for the touch screen; the on-screen pad keeps the coach card's own words)
    const t = COACH_TEXT[style][coachStep];
    const text = style === 'screen' ? dotLine(`coach.${coachStep}`)?.text ?? null : coachStep === 'nice' ? null : t.title;
    // right after the run step, before the jump: slide slowly to run, flick fast to kick (Matt's added line)
    if (was === 'run' && coachStep !== 'run' && style === 'screen') {
      const rk = dotLine('coach.runKick')?.text;
      if (rk) run.say({ key: 'coach:runKick', text: rk, kind: 'teach', who: 'Dot', topic: 'controls', gesture: 'slide', skill: 'coach:runKick', source: 'coach' });
    }
    if (!text) return;
    run.say({
      key,
      text,
      kind: coachStep === 'nice' ? 'info' : 'teach',
      who: 'Dot',
      move: coachStep === 'run' ? 'run' : coachStep === 'jump' ? 'jump' : undefined,
      topic: coachStep === 'jump' ? 'gap' : 'controls',
      skill: `coach:${coachStep}`,
      source: 'coach',
    });
  }, [coachStep, run]);

  // a thumb on the glass (the stuck help only counts time he is trying)
  useEffect(() => {
    const on = (e: TouchEvent) => {
      run.touching = e.touches.length;
    };
    window.addEventListener('touchstart', on, { passive: true, capture: true });
    window.addEventListener('touchend', on, { passive: true, capture: true });
    window.addEventListener('touchcancel', on, { passive: true, capture: true });
    return () => {
      window.removeEventListener('touchstart', on, true);
      window.removeEventListener('touchend', on, true);
      window.removeEventListener('touchcancel', on, true);
    };
  }, [run]);

  // the bubble is measured once, when its line goes up (its spot is worked out from its size)
  useLayoutEffect(() => {
    const el = bubRef.current;
    if (!show || !el) return;
    run.bw = el.offsetWidth;
    run.bh = el.offsetHeight;
    run.measuredN = show.n;
    // the painted bubble body, drawn once for this line at its size (crisp at the screen's pixel ratio)
    if (art && bubArt.current) drawBubble(bubArt.current, run.bw, run.bh);
  }, [show, run, art]);

  // the frame loop
  useEffect(() => {
    let raf = 0;
    let frame: FrameStyle | null = null;
    let frameName = '';
    let flip = 0;
    let wings = false;
    let dotOn = false;
    let dotCut = false;
    let bubIn = false;
    let bubOut = false;
    let bubSlow = false;
    let styles: Record<string, FrameStyle> | null = null;
    let stylesFor = 0;
    let off = true;
    const v = run.view;
    // the painted pieces: what is on, and what was last written (so a frame writes only what changed)
    let perchOn = false;
    // her wings' count-in glow, as last written (3-4's hum: a frame writes it only when it changes)
    let wingO = -1;
    let wingS = '';
    let worm = false;
    let wormT = '';
    /** her rest in the light between lines (3-4's hum), made once */
    const restPlan: Plan = { mode: 'hover', wx: 0, wy: 0, sx: 0, sy: 0, target: null, bub: null, bubDx: 0, bubDy: 0, placedAt: 0, lit: true, rest: true };
    const lightAt = { x: 0, y: 0 };
    /**
     * 3-4's hum (dotLight.ts): her spot on screen in the light he makes. Her place (the lit thing nearest him at or behind him) or, with
     * nothing lit behind him or the door touched, his shoulder (hoverSpot); in the exit replay her flight, blended home to his shoulder.
     * `inView`: a line's spot, kept on screen (the light's edge nearest him when her place is out of view)
     */
    const lightSpot = (out: { x: number; y: number }, inView: boolean) => {
      const L = v.light!;
      const h = hoverSpot(v);
      if (L.fly) {
        const fx = toScreenX(v, L.fx), fy = toScreenY(v, L.fy);
        out.x = fx + (h.x - fx) * L.home;
        out.y = fy + (h.y - fy) * L.home;
      } else if (!Number.isNaN(L.x)) {
        out.x = toScreenX(v, L.x);
        out.y = toScreenY(v, L.y);
      } else {
        out.x = h.x;
        out.y = h.y;
      }
      if (inView) {
        const r = safeNow().rect;
        out.x = Math.max(r.x0 + 30, Math.min(r.x1 - 30, out.x));
        out.y = Math.max(r.y0 + 40, Math.min(r.y1 - 30, out.y));
      } else if (!L.fly) {
        // (at rest, a place just over the screen's side (a thread behind him, upright: the view shows about 150 px behind him) keeps her
        // whole at the side, toward him and in the light he made; a place well out of view (a road's gap) is where she waits, unseen)
        if (out.x < REST_EDGE && out.x > -REST_OUT) out.x = REST_EDGE;
        else if (out.x > v.cssW - REST_EDGE && out.x < v.cssW + REST_OUT) out.x = v.cssW - REST_EDGE;
      }
      return out;
    };
    let perchPose = '';
    let perchK = 0;
    let tailL = NaN;
    let tailT = NaN;
    let tailF = '';
    let tailFor = -1;
    // the new HUD's pieces, faded while something he needs is under one (hud/seeThrough.ts): measured every 0.4 s, checked each frame
    const fades: FadePiece[] = [];
    let fadesAt = -1e9;

    /**
     * The safe area (the HUD's own helper, or the fallback band), plus whatever HUD pieces are on screen right now: the old HUD's glass
     * plates, and anything the new HUD marks with data-hud-keepout. Read from the page at most every 0.4 s.
     */
    let safeCache: SafeArea | null = null;
    let safeAt = -1e9;
    /** the stage's own keep-outs among them (World 5's carvings): words to read, so her bubble keeps off them as hard as off Pokey */
    const stageKo: Rect[] = [];
    let safeVerAt = -1;
    const safeNow = (): SafeArea => {
      const t = performance.now();
      // (and at once when the HUD hands her a new room: the count's box after a find, ENG-36H)
      if (safeCache && t - safeAt < 400 && safeVerAt === guideSafeVersion()) return safeCache;
      safeVerAt = guideSafeVersion();
      const base = guideSafeArea(v.cssW, v.cssH);
      const keepOut = base.keepOut.slice();
      const never: Rect[] = [];
      stageKo.length = 0;
      document.querySelectorAll('.hud-glass, [data-hud-keepout]').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (!(r.width > 0 && r.height > 0)) return;
        const k = { x0: r.left - 6, y0: r.top - 6, x1: r.right + 6, y1: r.bottom + 6 };
        keepOut.push(k);
        if (el.getAttribute('data-hud-keepout') === 'stage') stageKo.push(k);
        // (the HUD's own pieces: never under a bubble or its name tag)
        else never.push(k);
      });
      safeCache = { rect: base.rect, keepOut, never };
      safeAt = t;
      return safeCache;
    };

    const setFrame = (name: string) => {
      if (name === frameName || !styles) return;
      frameName = name;
      frame = styles[name] ?? styles.fly1;
      const els = sprRefs.current;
      for (let i = 0; i < els.length; i++) {
        const el = els[i];
        if (!el) continue;
        const fs = i === 0 ? frame : styles[i === 1 ? 'fly3' : 'fly0'] ?? frame;
        el.style.width = `${fs.w}px`;
        el.style.height = `${fs.h}px`;
        el.style.backgroundSize = fs.size;
        el.style.backgroundPosition = fs.pos;
      }
    };
    let flipW = 0;
    const setFace = (face: -1 | 1) => {
      const f = frame ? (face === frame.f ? 1 : -1) : 1;
      if ((f === flip && (!frame || frame.w === flipW)) || !flipRef.current) return;
      flip = f;
      flipW = frame?.w ?? 0;
      // (mirrored about her own middle: the box is as wide as the frame)
      flipRef.current.style.transform = f < 0 ? `translateX(${flipW.toFixed(1)}px) scaleX(-1)` : '';
    };
    const toggle = (el: Element | null, cls: string, on: boolean, was: boolean): boolean => {
      if (on !== was && el) el.classList.toggle(cls, on);
      return on;
    };

    /** she hovers just above the thing a pointing line is about, a little to the side (she is the pointer: no ring, no arrow) */
    const pointBy = (p: Plan, target: Target, safe: SafeArea, holds: boolean) => {
      const tx = toScreenX(v, target.x);
      const ty = toScreenY(v, target.y);
      const side = tx > v.cssW / 2 ? -1 : 1;
      p.sx = Math.max(safe.rect.x0 + 30, Math.min(safe.rect.x1 - 30, tx + side * 46));
      p.sy = Math.max(safe.rect.y0 + 40, Math.min(safe.rect.y1 - 30, ty - 56));
      // (held there, Plan.point: Dot's lost help only, lostPointHolds; every other pointing line keeps the follow pull as before)
      if (holds) p.point = true;
    };
    /** where she goes for this line, and where her bubble sits */
    const planFor = (l: GuideLine): Plan => {
      const safe = safeNow();
      const target = l.at ? { x: l.at.x, y: l.at.y, r: 30 } : findTarget(l.topic, v);
      const p: Plan = { mode: 'hover', wx: 0, wy: 0, sx: 0, sy: 0, target, topic: l.topic, bub: null, bubDx: 0, bubDy: 0, placedAt: run.clock };
      // (the Butler's own line: no Dot, the bubble by him, its tail at his face; ENG-W5T)
      const by = speakerOn(l.who, v.w5, v.px, viewNow(v));
      if (by) {
        p.mode = 'pokey';
        p.target = null;
        p.by = by;
        p.sx = toScreenX(v, by.x);
        p.sy = toScreenY(v, by.y);
        return p;
      }
      if (v.met && l.who === 'Dot' && !v.flight) {
        // (met by a guardian: her card has its one place for this line, guardianCorner, once it is measured; and she by it, or where she has a place of her own)
        p.mode = 'corner';
        p.target = null;
        p.sx = v.facing > 0 ? 40 : v.cssW - 40;
        p.sy = safe.rect.y0 + 70;
        return p;
      }
      if (dotAwayFromGuide(v)) {
        // Dot's own flight: she is the one flying, so her line sits in the band under the top HUD, with no ring
        // (and Dot out in the stage itself, World 4's nets: she is at the knot, so no second Dot by him: GuideView.dotOut)
        p.mode = 'pokey';
        p.target = null;
        p.sx = v.cssW / 2;
        p.sy = safe.rect.y0;
        return p;
      }
      if (l.who !== 'Dot') {
        // Pokey's own thought, or the petal: no Dot, the bubble beside his head
        p.mode = 'pokey';
        const r = pokeyRect(v, 0);
        p.sx = (r.x0 + r.x1) / 2;
        p.sy = r.y0 + 10;
        return p;
      }
      if (v.boss) {
        // a boss fight: her bubble in a corner band away from the boss, Dot by it (cornerBubble, once the bubble is measured)
        p.mode = 'corner';
        p.target = null;
        p.sx = v.facing > 0 ? 40 : v.cssW - 40;
        p.sy = safe.rect.y0 + 70;
        return p;
      }
      if (v.light?.on) {
        // 3-4's hum: she says it from the light he makes, never flying into the dark: her place when it is in view, else the light's
        // edge nearest him, in view (dotLight.ts)
        lightSpot(lightAt, true);
        p.sx = lightAt.x;
        p.sy = lightAt.y;
        p.lit = true;
        return p;
      }
      let perch: Perch | null = null;
      // pointing after struggle: she perches on the thing itself when it is something to stand on (the log), at its far end from him
      const on = target && pointing(l) ? thingUnder(v, target) : null;
      if (on) {
        const dx = v.px < on.x + on.width / 2 ? on.width - 26 : 26;
        p.on = { plat: on, dx };
        perch = { x: on.x + dx, y: on.y };
      } else if (target && l.topic !== 'controls') perch = choosePerch(v, target, safe);
      if (perch) {
        p.mode = 'perch';
        p.wx = perch.x;
        p.wy = perch.y;
      } else if (target && l.topic !== 'controls' && pointing(l)) {
        // no perch by it: she hovers just above the thing itself, a little to the side (she is the pointer: no ring, no arrow)
        pointBy(p, target, safe, lostPointHolds(l));
      } else if (l.anyway) {
        // (1-1's help ladder lines point at nothing: she hovers in the band under the top HUD, over the middle, and her bubble finds room
        // there. Beside him it sat over the step it names, sideways (the Critic, INT-1-1 delta 3); the grown steps are hard keep-outs)
        p.sx = v.cssW / 2;
        p.sy = safe.rect.y0 + 40;
      } else {
        const h = hoverSpot(v);
        p.sx = h.x;
        p.sy = h.y;
      }
      return p;
    };

    /** her spot on screen now (a perch moves with the scenery) */
    const spotNow = (p: Plan, out: { x: number; y: number }) => {
      if (p.mode === 'perch') {
        // (on the thing itself: it may move, a log being pushed, and she rides it)
        if (p.on) {
          p.wx = p.on.plat.x + p.on.dx;
          p.wy = p.on.plat.y;
        }
        out.x = toScreenX(v, p.wx);
        out.y = toScreenY(v, p.wy);
      } else {
        out.x = p.sx;
        out.y = p.sy;
      }
      return out;
    };
    const spot = { x: 0, y: 0 };
    const asideAt = { x: 0, y: 0 };
    let lift = 0, liftDt = 0;
    /** in flight, `u` of the way: she goes over him, never across him (dotGuidePerch.ts flyLift, ENG-W5T) */
    const overHim = (toX: number, u: number) => {
      if (v.flight) return;
      if (run.dsx < -20 || run.dsx > v.cssW + 20) lift = 0;
      lift = flyLift(v, run.dsx, run.dsy, toX, lift, liftDt);
      // (she comes down on to her place: no lift is left as she lands)
      asideAt.x = run.dsx;
      asideAt.y = run.dsy - lift * Math.min(1, (1 - u) * 5);
      offHim(v, asideAt);
      run.dsx = asideAt.x;
      run.dsy = asideAt.y;
      if (u >= 1) lift = 0;
    };

    /** what her bubble must cover least of all: Pokey, and a boss's open weak spot with its NOW! marker */
    const hardNow = (p?: Plan) => {
      // (the way ahead has the shape of the move the line is about: a glide's cone, a climb, a swing's arc)
      const mv = aheadMoveOf(run.show?.line);
      run.law.length = 0;
      lawRects(v, run.law, POKEY_ROOM, mv);
      run.soft.length = 0;
      softAhead(v, run.soft, mv);
      run.pick.length = 0;
      pickupRects(v, run.pick);
      run.must.length = 0;
      wantRects(v, run.must);
      run.hard.length = 0;
      run.hard.push(pokeyRect(v, POKEY_ROOM));
      safeNow();
      for (const k of stageKo) run.hard.push(k);
      const w = weakSpotRect(v);
      if (w) run.hard.push(w);
      // the way forward (the platform tops ahead and the next landing, QA v189: it sat along a pillar's top in 4-2) and the thing she
      // points at
      landingRects(v, run.hard);
      // (and 1-1's grown steps: where he must act)
      grownRects(v, run.hard);
      const t = p?.target;
      if (t) {
        const tx = toScreenX(v, t.x);
        const ty = toScreenY(v, t.y);
        const r = Math.max(18, Math.min(40, t.r * v.zoom)) + 22;
        run.hard.push({ x0: tx - r, y0: ty - r - 16, x1: tx + r, y1: ty + r });
      }
    };

    /** how much of the keep-outs a bubble at (x, y) covers, its name tag included: a carving that scrolls under it since is news */
    const koCover = (x: number, y: number): number => {
      let a = 0;
      for (const k of safeNow().keepOut) {
        const w = Math.min(x + run.bw, k.x1) - Math.max(x, k.x0);
        const h = Math.min(y + run.bh, k.y1) - Math.max(y - BUBBLE_TAG_H, k.y0);
        if (w > 0 && h > 0) a += w * h;
      }
      return a;
    };

    /** a boss fight: the corner band (and her spot beside it) */
    const placeCorner = (p: Plan, again = false) => {
      // (where a guardian is met: once for each line. Her card is up before she is, and as she came down by it another place was chosen, right across the screen; only a phone that is turned asks again)
      if (v.met && p.bub && p.wide === v.cssW && !again) return;
      p.wide = v.cssW;
      hardNow();
      const c = v.met ? guardianCorner(v, run.bw, run.bh, safeNow()) : cornerBubble(v, run.bw, run.bh, safeNow(), run.hard);
      p.bub = c.bub;
      const own = v.met && v.stand ? hoverSpot(v) : c.dot;
      p.sx = own.x;
      p.sy = own.y;
      p.placedAt = run.clock;
    };

    /** `moving`: the bubble is up already and only moves off something that has come under it (it never goes away and back meanwhile) */
    const placeBub = (p: Plan, moving = false) => {
      if (!run.bw) return;
      if (p.mode === 'corner') {
        placeCorner(p);
        return;
      }
      const safe = safeNow();
      spotNow(p, spot);
      const rects = dangerRects(v, run.rects);
      rects.push(pokeyRect(v));
      if (p.mode !== 'perch') rects.push(aheadRect(v));
      // the landings ahead of him (the block he must jump to) and the score pop-ups
      landingRects(v, rects);
      grownRects(v, rects);
      popupRects(v, rects);
      // her middle: a perched Dot stands on her spot, so her middle is a little above it
      const my = p.mode === 'perch' ? spot.y - 22 : spot.y;
      const order = p.mode === 'perch' ? (['above', 'left', 'right', 'below'] as const) : hoverOrder(v);
      hardNow(p);
      // (Pokey himself, never under it while anywhere else is free: QA v200 upright)
      p.bub = placeBubble(spot.x, my, run.bw, run.bh, safe, rects, order, frame ? frame.w / 2 + 6 : 28, run.hard, frame ? frame.h / 2 : 18, pokeyRect(v, POKEY_ROOM), run.law, run.soft, run.pick, run.must);
      // (once it is up, it moves and she stays: flying off her perch took it down and put it up again elsewhere, a blink in the reading,
      // 8-2 sideways as he walked up to the rope post)
      if (p.mode === 'perch' && (p.bub.cost ?? 0) > 0 && !moving) {
        // no room for her bubble beside this perch without covering Pokey, an animal or the HUD: she hovers beside him instead; Dot's
        // LOST help keeps pointing, hovering by the place (noRoomPoints; ENG-37B: sideways, 3-7's rung 2 perched on the floor ahead, found
        // no room for its card, and came back beside him: her flight toward the place never showed). Every other line as before
        p.mode = 'hover';
        p.noPerch = true;
        if (p.target && run.show && noRoomPoints(run.show.line)) pointBy(p, p.target, safe, true);
        else {
          const h = hoverSpot(v);
          p.sx = h.x;
          p.sy = h.y;
        }
        p.bub = null;
        run.state = 'flying';
        run.flyT0 = performance.now();
        run.fromX = run.dsx;
        run.fromY = run.dsy - (frame ? frame.h / 2 : 0);
        run.lastReplan = run.clock;
        return;
      }
      p.bubDx = p.bub.x - spot.x;
      p.bubDy = p.bub.y - spot.y;
      p.ko = koCover(p.bub.x, p.bub.y);
      p.placedAt = run.clock;
    };

    const startLine = (s: Showing) => {
      const p = planFor(s.line);
      run.plan = p;
      run.show = s;
      if (p.mode === 'pokey') {
        // (3-4's hum: she stays in the light he makes while he thinks, dotLight.ts)
        if (v.light?.on && !v.flight) return;
        run.state = run.state === 'away' ? 'away' : 'leaving';
        run.flyT0 = performance.now();
        run.fromX = run.dsx;
        run.fromY = run.dsy;
        return;
      }
      // fly in from where she is, or from the top corner behind him
      if (run.state === 'away' || run.dsx < -50) {
        run.fromX = comesFromLeft(v) ? -30 : v.cssW + 30;
        run.fromY = safeNow().rect.y0 - 10;
      } else {
        run.fromX = run.dsx;
        run.fromY = run.dsy;
      }
      run.state = 'flying';
      run.flyT0 = performance.now();
      run.sparkFade = 1;
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const P = latest.current;
      const e = P.engine();
      if (e) e.guideView(v);
      // (the clear card waits at the door for a line of the level's own still to be said or read: ENG-DQ, engine.ts linesHold)
      if (e && e.linesHold !== run.linesHold) e.linesHold = run.linesHold;
      const live = !!e && v.live && P.playing && v.cssW > 0;
      if (!live) {
        if (!off && rootRef.current) rootRef.current.dataset.off = '1';
        off = true;
        cardTrail.clear();
        if (e) run.lastT = v.t;
        return;
      }
      if (off) {
        if (rootRef.current) delete rootRef.current.dataset.off;
        // (back from the menu: Dot's help or the story switch may have changed there)
        run.setHelp(dotHelp());
        run.storyOn = waysideEnabled();
      }
      off = false;
      // (a thumb resting on a card longer than a tap lasts is his steering thumb: dotCardHit.ts)
      cardTrail.tick(now);
      if (now - fadesAt > 400) {
        fadesAt = now;
        measurePieces(document, fades);
      }
      fadeCovered(v, fades);
      if (!styles || stylesFor !== v.cssH) {
        const dotW = v.cssH < 430 && v.cssW > v.cssH ? 44 : 52;
        styles = frameStyles(dotW);
        stylesFor = v.cssH;
        frameName = '';
        // (her painted perched poses are at twice her flight sheet's scale: drawn at half, she is the same size sitting as flying)
        perchK = (dotW / 128) * 0.5;
        perchPose = '';
      }

      // (a story panel up, or closed under a breath ago: her card waits, hidden, and comes back after the breath with its own fade,
      //  never a snap; dotGuide.ts storyWaits, STORY_BREATH_MS; ENG-CAM39 job 15b)
      if (v.storyPanel) run.storyEnd = v.t;
      const storyWait = storyWaits(!!v.storyPanel, run.storyEnd, v.t);
      // the guide's clock: milliseconds of play (it stands still while paused, and holds while he is hurt)
      const dt = run.lastT < 0 ? 0 : Math.max(0, Math.min(100, (v.t - run.lastT) * 1000));
      run.lastT = v.t;
      if (dt > 0) {
        // (and while a story panel holds play, and a breath after it: a card waiting keeps its time, ENG-CAM39 jobs 15 and 15b)
        if (!v.hurt && !storyWait) run.clock += dt;
        run.moves.step(v);
        if (!v.flight) perceive(dt);
      }
      // her room's top, eased (dotRoomEase.ts, ENG-36H): when the HUD's band grows for a moment (the count's box after a find) she and
      // her card glide down under it at her rest ease and back up after it, never a jump; held while he presses her card
      const roomY0 = safeNow().rect.y0;
      run.roomTop = easeRoomTop(run.roomTop, roomY0, dt, cardDown.current);
      // (the HUD's count box waits for her: which room she has seen, and how far her eased top still has to go; dotRoomEase.ts)
      publishRoom(guideSafeVersion(), roomY0 - run.roomTop, performance.now());
      let roomDy = 0;
      liftDt = dt;

      // the queue
      // (no line starts while the stage-start goal card is up: the two share the top-centre lane, QA v189)
      // (nor while a story panel holds play: the story's words are never under her card. A card up when the panel comes WAITS: hidden at
      //  once, in the frame the panel comes (dotGuide.css .dg-root[data-story]: a fade would lie over its words, her layer being over the
      //  panel's), its clock standing still, and shown again as it was when the panel closes; it is not dropped. ENG-CAM39 job 15, 4-84's
      //  narrator line cut by "Flick up, keep your thumb on the glass.")
      const story = storyWait;
      hushAll(run.queue, v, run.clock); // (ENG-W5H)
      if (story !== run.wasStory && rootRef.current) rootRef.current.dataset.story = story ? '1' : '';
      run.wasStory = story;
      const cardUp = document.documentElement.dataset.hudCard === '1' || story;
      // (and not mid-jump: a line that can wait waits until he is down, or has been in the air under 0.3 s, DOT-17)
      const holding = v.climbing || v.swinging || v.hanging || v.gliding;
      run.airMs = v.grounded || holding ? 0 : run.airMs + dt;
      const danger = !v.flight && (inDanger(v) || v.boss || v.chase || run.airMs > 300);
      // (in a puzzle room: the room's lines win, and no chatter while he thinks; walking in, chatter up for its minimum time goes)
      const inRoom = v.kit.length > 0;
      if (inRoom && !run.wasInRoom) {
        run.queue.dropWaiting((l) => !roomMaySay(l) && l.kind !== 'story');
        run.queue.clear((l) => !roomMaySay(l), run.clock);
      }
      run.wasInRoom = inRoom;
      // (a reveal begins with a story aside up: it steps out of the way, and comes back after)
      // (one he has read and left, Showing.away, does not)
      // (where a guardian is met every line of hers ends so: the room is hushed for his next word a moment before the page hears that hers is over. Put back in front then, it came up once more for up to 0.1 s: the blink of
      //  2-10 and 1-10, the lead, 12-31. So there it steps aside only when the hush has lasted)
      run.revealMs = v.reveal ? run.revealMs + dt : 0;
      const hushed = v.reveal && (!v.met || run.revealMs > HUSH_MS);
      if (hushed && !run.wasReveal && run.queue.cur?.line.kind === 'story') run.queue.stepAside(run.clock);
      run.wasReveal = hushed;
      run.engineNow = latest.current.engine;
      run.lastEnv = { played: v.t * 1000, danger, hold: cardUp, roomDoor: run.view.roomDoor, room: run.view.room, moveCount: run.countMove, swinging: run.view.swinging, offFeet: !v.onFeet, gone: run.gone, stale: run.stale, late: run.late, nearGoal: run.nearGoal, behind: run.behind, away: run.away, voiceless: run.voiceless, offView: run.offView, hush: v.reveal ? run.hushReveal : inRoom ? run.hushRoom : undefined, px: run.view.px, py: run.view.py, eyes: needsEyes(run.view),
        // (ENG-DOTQ: a kit line about a thing a line the level lays names just ahead waits behind it, dotTips laidAhead)
        laidAhead: (l) => !!l.mech && laidAhead(l.mech, v.hints, v.px, v.travel === 'right' ? 1 : v.travel === 'left' ? -1 : 0),
        // (and a repeat does not start with the level's own line due within her flight and the blink floor's walk ahead, the lead 12:52 and
        //  1:09 PM: dotTips laidSoon, dotGuide repeatHoldPx)
        laidSoon: () => laidSoon(v.hints, v.px, v.travel === 'right' ? 1 : v.travel === 'left' ? -1 : 0, repeatHoldPx(v.vx)),
        // (ENG-47FIX item 3: a wayside card waits for the level's own line laid within a whole card's reach, dotGuide wholeHoldPx)
        laidWhole: () => laidSoon(v.hints, v.px, v.travel === 'right' ? 1 : v.travel === 'left' ? -1 : 0, wholeHoldPx(v.vx)) };
      // (set down in another place: a tip whose thing is not to be seen there is over, dotBehind.ts SetDown)
      for (const l of run.queue.over(run.setDown.step(v, run.clock, run.linesNow, run.thingOff), run.clock)) if (l.said) unsendLine(l.said);
      run.queue.tick(run.clock, run.lastEnv);
      // (a line up its minimum time is heard: its tip, its lesson and its thing are kept, DOT-1)
      run.dotSay.keep(run.clock);
      // (the moves he has done, kept for later stages)
      if (run.queue.calm && run.movesMarked.size < MOVE_IDS.length) {
        for (const m of MOVE_IDS) if (!run.movesMarked.has(m) && run.moves.count(m) > 0) {
          run.movesMarked.add(m);
          markMoveDone(m);
        }
      }
      // (a lesson the queue dropped before it was ever shown (he went past its thing, its move done, its moment gone) was not taught:
      //  the engine is told, and the next thing of its kind teaches it; one shown on this phone stays taught. ENG-CAM39 job 8)
      for (const l of run.queue.takeDropped()) {
        if (l.place?.key) latest.current.engine()?.tipUntaught(l.place.key);
        const id = lessonOfLine(l);
        if (id && !lessonsSeen().has(id)) latest.current.engine()?.lessonUntaught(id);
      }
      const takeDown = (gone: Showing) => {
        run.show = null;
        run.endedAt = run.clock;
        // (its bubble fades out over 0.3 s, a move tip's too, rather than vanishing: DOT-17; a new line replaces it at once)
        run.fadeUntil = now + BUBBLE_FADE_MS;
        window.setTimeout(() => setShow((s) => (s && s.n === gone.n ? null : s)), BUBBLE_FADE_MS);
      };
      for (const ev of run.queue.drain()) {
        if (ev.type === 'start') {
          noteSaid(ev.show.line);
          // her very first tip on this phone carries the Skip tips button (once per device)
          if (!v.flight && !ev.show.hint && offersSkip(ev.show.line, run.help, run.stageId)) {
            markSkipOffered();
            run.skipN = ev.show.n;
          }
          run.storyMarked = false;
          run.moreShown = -1;
          startLine(ev.show);
          setShow(ev.show);
        } else {
          const l = ev.show.line;
          const read = ev.why === 'read' || ev.why === 'tapped';
          if (l.skill && (ev.why === 'done' || (read && !l.move))) {
            markSkillSeen(l.skill);
            run.seen.add(l.skill);
          }
          // what follows it: the next step of a lesson once this one is done, a second half once read
          if (l.next && (ev.why === 'done' || read)) run.say(l.next);
          if (run.show === ev.show) takeDown(ev.show);
        }
      }
      // (a story card read and left: off the screen, its place in the queue kept, Showing.away)
      if (run.show?.away) takeDown(run.show);
      const cur = run.show;
      // (a piece whose world runs on under her card holds still for it: guideShown.ts; ENG-W5T)
      guideCard(cur ? { n: cur.n, text: cur.line.said ?? cur.line.text, waits: !!cur.hint, lies: !!cur.onScreen } : null);
      // a story line counts as heard (and is not said again on a replay) once it has been up 1.5 s
      if (cur && cur.line.source === 'story' && !run.storyMarked && run.clock - cur.startedAt >= 1500) {
        run.storyMarked = true;
        const f = cur.line.key.slice(-1) as WayFlag;
        if (isHurtFlag(f)) run.hurtSaid = cur.startedAt;
        markShown(run.world, run.mini, f);
        run[f] = true;
      }

      // Dot's flight
      // (3-4's hum: she never leaves; between lines she rests in the light he makes, dotLight.ts)
      const lit = !!v.light?.on && !v.flight;
      // (her rest: no line of hers is up (none, or Pokey's own thought: his bubble keeps its plan), or the exit replay's flight)
      const resting = lit && (!cur || run.plan?.mode === 'pokey' || v.light!.fly);
      if (resting) {
        if (!cur && run.plan !== restPlan) run.plan = restPlan;
        if (run.state === 'away' || run.state === 'leaving' || run.dsx < -50) {
          // (from away: she flies in from the top corner behind him)
          run.dsx = v.facing > 0 ? -30 : v.cssW + 30;
          run.dsy = safeNow().rect.y0 - 10;
        }
        if (run.state !== 'flying' || !cur || v.light!.fly) run.state = 'there';
      }
      // (Dot out in the stage itself, World 4's knots and nets: the guide draws no Dot of its own, sprite or painting, whatever line is up,
      //  and a line up with her placed by him is placed again in the top band, as one begun while she is out is (planFor). ENG-45A B: a
      //  knot's teach begins the frame he reaches the spot, while she is still by him, and stayed placed there: two Dots while she flew up
      //  and picked it. Her flight stage plans every line in the band from its start: unchanged)
      const away = !!v.dotOut;
      // (where a guardian is met it has its one place already, whether she is by it or out in the picture: begun anew here, it chose again in every frame of her flight, 1-10)
      if (away && cur && run.plan && run.plan.mode !== 'pokey' && !(v.met && run.plan.mode === 'corner')) startLine(cur);
      const p = run.plan;
      // (where a guardian is met her card stays where it is, for all the time of its line: guardianCorner)
      // (and Pokey's own thoughts there: S-1, where she is away, has nothing else, and they went to and fro as hers did, up to 428 px; 12-31)
      const stays = !!v.met && !v.flight && !!p && (p.mode === 'corner' || (p.mode === 'pokey' && !p.by));
      // (she stays on her perch a little longer when another line is waiting: not away and back again, DOT-17)
      if (!lit && !cur && run.state === 'there' && run.clock - run.endedAt > (run.queue.size > 0 ? LINGER_MS : LEAVE_AFTER_MS)) {
        run.state = 'leaving';
        run.flyT0 = now;
        run.fromX = run.dsx;
        run.fromY = run.dsy - (p?.mode === 'perch' && frame ? frame.h / 2 : 0);
      }
      const vis = run.state !== 'away' && !away;
      // perched, with her painted poses loaded: the posed painting stands in for the sprite
      const perched = run.state === 'there' && p?.mode === 'perch' && perchArtReady() && !away;
      // (she holds his claw: the stage draws her at his paw, pieces/clawPiece.ts; here no second Dot)
      dotCut = toggle(dotRef.current, 'cut', away, dotCut);
      dotOn = toggle(dotRef.current, 'on', vis && !perched && !v.light?.held, dotOn);
      if (run.state === 'flying' && p) {
        // (to one who holds his old push for nothing she is quick: her words are up 1.2 s after his put-back, liftAgain.ts)
        const u = Math.min(1, (now - run.flyT0) / (cur?.line.text === LIFT_LINE ? LIFT.flyMs : FLY_MS));
        const k = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
        spotNow(p, spot);
        // (a perch is her feet; in flight she is drawn from her middle)
        const ty = p.mode === 'perch' ? spot.y - (frame ? frame.h / 2 : 20) + 4 : spot.y;
        run.dsx = run.fromX + (spot.x - run.fromX) * k;
        run.dsy = run.fromY + (ty - run.fromY) * k - Math.sin(Math.PI * u) * 46;
        overHim(p.mode === 'perch' ? spot.x : p.sx, u);
        run.face = spot.x >= run.fromX ? 1 : -1;
        if (u >= 1) {
          run.state = 'there';
          run.landedAt = run.clock;
          if (p.follow && p.bub) p.follow = false;
          else placeBub(p);
        }
      } else if (run.state === 'leaving') {
        const u = Math.min(1, (now - run.flyT0) / FLY_MS);
        const ex = comesFromLeft(v) ? -60 : v.cssW + 60;
        run.dsx = run.fromX + (ex - run.fromX) * u;
        run.dsy = run.fromY - 140 * u * u;
        overHim(ex, 0);
        run.face = ex >= run.fromX ? 1 : -1;
        if (u >= 1) {
          run.state = 'away';
          run.dsx = -100;
        }
      } else if (run.state === 'there' && resting) {
        // 3-4's hum: at rest she follows her place in the light (it moves up a thread as he plays it, back to a ring on a put-back);
        // in the exit replay she flies its lit path, home at his shoulder as it ends (dotLight.ts flightAt: her path is whole, so it is
        // set, not followed)
        lightSpot(spot, false);
        const bob = Math.sin(now / 260) * 3;
        const wasX = run.dsx;
        if (v.light!.fly) {
          run.dsx = spot.x;
          run.dsy = spot.y + bob;
        } else {
          const k = 1 - Math.exp(-dt / 160);
          run.dsx += (spot.x - run.dsx) * k;
          run.dsy += (spot.y + bob - run.dsy) * k;
        }
        // (in flight she faces the way she flies; at rest she faces him, waiting and watching)
        const him = toScreenX(v, viewMid(v));
        run.face = v.light!.fly && Math.abs(run.dsx - wasX) > 0.6 ? (run.dsx > wasX ? 1 : -1) : him >= run.dsx ? 1 : -1;
      } else if (run.state === 'there' && p) {
        spotNow(p, spot);
        const bob = p.mode === 'hover' ? Math.sin(now / 260) * 3 : 0;
        // he has come under her, or he is at the way out: she moves aside, beside him (dotGuidePerch.ts besideSpot, ENG-W5T). From her
        // perch too, when he stands on it; her card stays where it is
        const out = v.door !== undefined;
        if (p.mode === 'perch' && !v.flight && (dotOnHim(v, spot.x, spot.y - 22, out ? 6 : 0) || onFaces(v, spot.x, spot.y - 22))) {
          p.mode = 'hover';
          p.noPerch = true;
          p.sx = spot.x;
          p.sy = spot.y - 22;
          if (p.bub) p.bub = { ...p.bub, x: run.lastBx, y: run.lastBy };
        }
        if ((p.mode === 'hover' || (stays && p.mode === 'corner')) && (!(p.point || p.lit) || out) && !v.flight) {
          if (out || dotOnHim(v, p.sx, p.sy)) run.aside = true;
          // (or a guardian's face, or his words, have come under her)
          if (onFaces(v, p.sx, p.sy)) run.aside = true;
          if (run.aside) {
            const card = cur && p.bub ? { x0: run.lastBx, y0: run.lastBy - BUBBLE_TAG_H, x1: run.lastBx + run.bw, y1: run.lastBy + run.bh } : null;
            const to = besideSpot(v, p.sx, p.sy, card);
            asideAt.x = p.sx;
            asideAt.y = p.sy;
            easeAside(v, asideAt, to, dt);
            p.sx = asideAt.x;
            p.sy = asideAt.y;
            if (!out && p.sx === to.x && p.sy === to.y) run.aside = false;
          }
          spot.x = p.sx;
          spot.y = p.sy;
        }
        run.dsx = spot.x;
        run.dsy = spot.y + bob;
        // a perch scrolled off screen, or Pokey (or an animal) under the bubble: move once, then settle (0.8 s)
        if (run.clock >= run.nextCheck) {
          run.nextCheck = run.clock + 250;
          if (p.topic && p.topic !== 'controls') {
            // (an animal moves: follow it; a thing that has scrolled away is swapped for the next one of its kind on screen, and one
            // not in view when the line began is picked up when it comes into view)
            const t2 = findTarget(p.topic, v);
            const tx = p.target ? toScreenX(v, p.target.x) : -1;
            const gone = tx < 0 || tx > v.cssW;
            if (t2 && (gone || Math.hypot(t2.x - p.target!.x, t2.y - p.target!.y) < 140)) p.target = t2;
          }
          if (run.clock - run.lastReplan > 800 && cur) {
            const safe = safeNow().rect;
            const offScreen = p.mode === 'perch' && (spot.x < safe.x0 || spot.x > safe.x1 || spot.y < safe.y0 + 30 || spot.y > safe.y1);
            const b = p.bub;
            const bx = b ? (p.mode === 'perch' ? spot.x + p.bubDx : b.x) : 0;
            const by = b ? (p.mode === 'perch' ? spot.y + p.bubDy : b.y) : 0;
            // (Pokey, the open weak spot, the way ahead, the thing she points at: whatever has come under it since it was placed)
            let covered = false;
            // (him: every frame, below, where the card goes up; so the room round him, first in each list, moves nothing here. And a card that
            //  has just been put past him is read a while before the way ahead moves it again, ENG-W5T)
            if (b && !stays && run.clock - run.hopAt > HOP_REST_MS) {
              const ty = by - BUBBLE_TAG_H;
              hardNow(p);
              for (const h of run.hard) if (h !== run.hard[0] && bx < h.x1 && bx + run.bw > h.x0 && ty < h.y1 && by + run.bh > h.y0) covered = true;
              // (the way ahead and the spot he acts on next: only news when the spot it has was clear of them, so a bubble with nowhere
              // clear to go does not hop about)
              if (!covered && (b.cost ?? 0) < 1e6) for (const h of run.law) if (h !== run.law[0] && bx < h.x1 && bx + run.bw > h.x0 && ty < h.y1 && by + run.bh > h.y0) covered = true;
              // (a carving has scrolled in under it since it was placed: QA v194, 5-1's first tree)
              if (!covered && p.ko !== undefined && koCover(bx, by) > p.ko + 400) covered = true;
            }
            // hovering for want of a perch: one may have come into view since (the camera moves on with him)
            // (not once her card is up: flying to the perch took the card down mid-read and put it up again, R-165.175's measure on 1-2
            // and 1-3; she stays hovering for this card)
            const perch = p.mode === 'hover' && !p.noPerch && p.target && p.topic !== 'controls' && run.clock - run.lastReplan > 1000 && !cur.onScreen ? choosePerch(v, p.target, safeNow()) : null;
            // an animal has walked up to her perch: she moves off it
            let crowded = false;
            if (p.mode === 'perch') for (const en of v.enemies) if (!en.defeated && Math.abs(en.x - p.wx) < 100 && Math.abs(en.y - p.wy) < 100) crowded = true;
            if (offScreen || crowded) {
              run.lastReplan = run.clock;
              startLine(cur);
            } else if (perch) {
              run.lastReplan = run.clock;
              p.mode = 'perch';
              p.wx = perch.x;
              p.wy = perch.y;
              run.state = 'flying';
              run.flyT0 = now;
              run.fromX = run.dsx;
              run.fromY = run.dsy;
            } else if (covered) {
              run.lastReplan = run.clock;
              placeBub(p, true);
            }
          }
        }
      }
      // (not while she hovers as the pointer, Plan.point: her spot is held inside the safe rect, so she never leaves the screen; the card's
      // end ends it)
      if (p && p.mode === 'hover' && !p.point && v.door === undefined && run.state === 'there' && p.bub && run.clock - p.placedAt > 2000 && cur && !(lit && v.light!.fly)) {
        // hovering: she stays beside him even when he walks on (her bubble moves with her, once, after a settle; 3-4's hum: in the light)
        const h = p.lit ? lightSpot(lightAt, true) : hoverSpot(v);
        if (Math.abs(h.x - p.sx) > v.cssW * 0.22 || Math.abs(h.y - p.sy) > v.cssH * 0.2) {
          p.sx = h.x;
          p.sy = h.y;
          // (her bubble stays up while she flies to him: it went down and came up again, a blink in the reading, 8-2 at the rope post)
          p.follow = true;
          run.state = 'flying';
          run.flyT0 = now;
          run.fromX = run.dsx;
          run.fromY = run.dsy;
        }
      }

      // her sprite: wings blur while she flies or hovers, the perch painting when she sits
      const sitting = run.state === 'there' && p?.mode === 'perch';
      setFrame(sitting ? 'perch' : flyFrame(now / 1000));
      if (sitting && p?.target) run.face = toScreenX(v, p.target.x) >= run.dsx ? 1 : -1;
      else if (run.state === 'there' && p?.mode === 'hover' && !resting) run.face = v.facing;
      setFace(run.face);
      wings = toggle(dotRef.current, 'wings', !sitting, wings);
      if (dotRef.current && frame) {
        // (a perched Dot stands on her spot; a flying one is centred on it)
        const ox = frame.w / 2;
        const oy = sitting ? frame.h - 4 : frame.h / 2;
        // (kept under her eased room's top: dotRoomEase.ts)
        roomDy = roomPush(run.dsy - oy, run.roomTop);
        dotRef.current.style.transform = `translate3d(${(run.dsx - ox).toFixed(1)}px, ${(run.dsy + roomDy - oy).toFixed(1)}px, 0)`;
        // 3-4's hum: her wings flash the count-in on the stage's beat, bigger on ONE (dotLight.ts wingFlash; Quiet does not stop it: it
        // is the beat, not a tip). A glow behind her wings: written only when it changes
        const wg = wingRef.current;
        const L = v.light;
        const wo = L?.on && vis && !perched ? Math.round(L.flash * 20) / 20 : 0;
        if (wg && wo !== wingO) {
          wingO = wo;
          wg.style.opacity = wo > 0 ? wo.toFixed(2) : '0';
        }
        const ws = wo > 0 ? `translate3d(${(ox - 38).toFixed(1)}px, ${(oy - 32).toFixed(1)}px, 0) scale(${L!.one ? 1.35 : 1})` : '';
        if (wg && ws && ws !== wingS) {
          wingS = ws;
          wg.style.transform = ws;
        }
        // Dot carries the light (dotLamp.ts): the glowworm rides on her back, its tail light glowing; in her flipped box, so it turns
        // with her (painted facing right: mirrored on a frame painted facing left)
        const wm = wormRef.current;
        const wormOn = !!L?.lamp && vis && !perched;
        worm = toggle(wm, 'on', wormOn, worm);
        if (wm && wormOn) {
          const wt = `translate3d(${(frame.w * WORM.x - WORM.w / 2).toFixed(1)}px, ${(frame.h * WORM.y - WORM.h / 2).toFixed(1)}px, 0)${frame.f < 0 ? ' scaleX(-1)' : ''}`;
          if (wt !== wormT) {
            wormT = wt;
            wm.style.transform = wt;
          }
        }
      }
      const pe = perchRef.current;
      perchOn = toggle(pe, 'on', perched, perchOn);
      if (perched && pe) {
        // her pose: talking while she says it, then pointing at the thing (ahead, up or down); her feet on the same spot in every pose
        const tg = cur && p?.target ? p.target : null;
        const tdx = tg ? toScreenX(v, tg.x) - run.dsx : null;
        const tdy = tg ? toScreenY(v, tg.y) - (run.dsy - 20) : 0;
        const pose = perchPoseFor(cur ? run.clock - Math.max(cur.startedAt, run.landedAt) : -1, cur ? wordCount(cur.line.text) : 0, !!cur?.line.move, tdx, tdy, now) as PerchPose;
        if (pose !== perchPose) {
          perchPose = pose;
          const ps = perchStyle(pose, perchK);
          pe.style.width = `${ps.w.toFixed(1)}px`;
          pe.style.height = `${ps.h.toFixed(1)}px`;
          pe.style.backgroundSize = ps.size;
          pe.style.backgroundPosition = ps.pos;
        }
        // (painted facing left; mirrored to face right, about her own middle)
        const f = DOT_PERCH_FRAMES[pose];
        const flipR = run.face > 0 ? 1 : 0;
        const fx = flipR ? f.w - f.fx : f.fx;
        pe.style.transform = `translate3d(${(run.dsx - fx * perchK).toFixed(1)}px, ${(run.dsy + roomDy + 3 - f.fy * perchK).toFixed(1)}px, 0)${flipR ? ' scaleX(-1)' : ''}`;
      }

      // the sparkle trail she flies in on
      const flying = run.state === 'flying' || run.state === 'leaving';
      if (flying) {
        run.sparkHead = (run.sparkHead + 1) % run.sparks.length;
        const sp = run.sparks[run.sparkHead];
        sp.x = run.dsx - run.face * 18;
        sp.y = run.dsy + 6;
        run.sparkFade = 1;
      } else run.sparkFade = Math.max(0, run.sparkFade - dt / 400);
      const sEls = sparkRefs.current;
      for (let i = 0; i < SPARKS; i++) {
        const el = sEls[i];
        if (!el) continue;
        const sp = run.sparks[(run.sparkHead - i * 2 + run.sparks.length * 4) % run.sparks.length];
        const o = run.sparkFade * (1 - i / SPARKS) * 0.9;
        el.style.opacity = o > 0.02 ? o.toFixed(2) : '0';
        if (o > 0.02) el.style.transform = `translate3d(${sp.x.toFixed(1)}px, ${sp.y.toFixed(1)}px, 0) scale(${(1 - i / (SPARKS + 2)).toFixed(2)})`;
      }

      // the bubble: placed once she has landed, beside her
      const bub = bubRef.current;
      if ((p?.mode === 'corner' || (p && stays)) && cur && !p.bub && run.measuredN === cur.n) placeCorner(p);
      const there = run.state === 'there' || ((p?.mode === 'pokey' || p?.mode === 'corner') && !!cur) || (run.state === 'flying' && !!p?.follow);
      if (p?.mode === 'pokey' && cur && !p.bub && run.measuredN === cur.n && v.flight) {
        p.bub = { x: Math.max(16, (v.cssW - run.bw) / 2), y: p.sy, tail: 'b', at: 0 };
      }
      const held = !!(v.climbing || v.swinging || v.hanging);
      // (on a liana he swings under a bubble placed when he grabbed: it moves off him, now and then, never every frame)
      const onHim = (b: BubblePlace) => {
        const r = pokeyRect(v, 0);
        return b.x < r.x1 && b.x + run.bw > r.x0 && b.y - BUBBLE_TAG_H < r.y1 && b.y + run.bh > r.y0;
      };
      if (p?.mode === 'pokey' && !stays && p.bub && !v.flight && (p.bubHeld !== held || (held && onHim(p.bub) && now - (p.bubAt ?? 0) > 700))) {
        const r = pokeyRect(v, 0);
        p.sx = p.by ? toScreenX(v, p.by.x) : (r.x0 + r.x1) / 2;
        p.sy = p.by ? toScreenY(v, p.by.y) : r.y0 + 10;
        p.bub = null;
      }
      if (p?.mode === 'pokey' && cur && !p.bub && run.measuredN === cur.n) {
        const safe = safeNow();
        const rects = dangerRects(v, run.rects);
        rects.push(pokeyRect(v, 12));
        landingRects(v, rects);
        grownRects(v, rects);
        popupRects(v, rects);
        hardNow();
        // (on a vine, a liana or a rope what he needs to see is above him: his thought goes under him first, World 7's climbs above all)
        const side = v.facing > 0 ? 'left' : 'right';
        const order: Parameters<typeof placeBubble>[6] = held ? ['below', side, 'above'] : ['above', side, 'below'];
        // (held, the bubble hangs from his feet: measured from his head, every spot under him lies on him)
        const ay = held ? pokeyRect(v, 0).y1 - 10 : p.sy;
        // (the Butler's own line: his card by him, speaker.ts, ENG-W5T)
        if (p.by) p.bub = placeSpeaker(v, p.by, run.bw, run.bh, safe, rects, run.hard, pokeyRect(v, POKEY_ROOM), run.law, run.soft, run.pick, run.must);
        else p.bub = placeBubble(p.sx, ay, run.bw, run.bh, safe, rects, order, 26, run.hard, 26, pokeyRect(v, POKEY_ROOM), run.law, run.soft, run.pick, run.must);
        p.bubHeld = held;
        p.bubAt = now;
      }
      if (bub && cur && p?.bub && there && run.measuredN === cur.n) {
        // (its place, glided: placed again while up (off something that came under it, off Pokey) it eases there at her rest ease,
        // never a jump; beside her perch the place is its offset from her, so the stage scrolling under her carries it with her as
        // before. A new plan, or a new way of placing it, is put at once: dotRoomEase.ts glideCard, ENG-36K)
        if (run.glidePlan !== p) {
          run.glidePlan = p;
          run.glideN++;
        }
        const perchCard = p.mode === 'perch';
        // (never across him, what is live or what it is about: put past them, and in there as a new card: hopPast, ENG-W5T)
        const gKey = run.glideN * 8 + MODE_KEY[p.mode], gox = perchCard ? run.dsx : 0, goy = perchCard ? run.dsy : 0;
        const safe = safeNow().rect;
        const keeps = cardKeeps(v, run.keeps);
        if (stays) {
          keeps.length = 0;
          // (the phone turned: at once, and again when the page has laid its own things anew)
          if (p.wide !== v.cssW) {
            p.turned = run.clock;
            placeCorner(p);
          } else if (p.turned !== undefined && run.clock - p.turned > 300) {
            p.turned = undefined;
            placeCorner(p, true);
          }
          // (it gives way to his face, or his open words, once: when they have come to stay under it, and are not only passing; and it glides. After that it turns faint while they are there)
          p.faced = hidesFace(v, run.lastBx, run.lastBy, run.bw, run.bh) && run.trailN === cur.n ? (p.faced ?? 0) + dt : 0;
          if (!p.gave && p.faced > FACED_MS) {
            const to = guardianCorner(v, run.bw, run.bh, safeNow(), p.bub);
            p.gave = true;
            p.hides = 0;
            if (to.clear) p.bub = to.bub;
          }
        }
        const solid = keeps.length;
        if (!stays) nextFootholds(v, keeps);
        let bx = 0, by = 0, hopped = false;
        const showCard = (ms: number) => {
          const x = perchCard ? p.bubDx : p.bub!.x, y = perchCard ? p.bubDy : p.bub!.y;
          if (hopPast(run.glide, gKey, x, y, gox, goy, run.bw, run.bh, BUBBLE_TAG_H, keeps, cardDown.current)) hopped = true;
          const gl = glideCard(run.glide, gKey, x, y, ms, cardDown.current);
          bx = Math.max(safe.x0, Math.min(safe.x1 - run.bw, gox + gl.x));
          // (under her eased room's top, not the room's own: a card already up glides out from under the count's box and back, never
          // jumps: dotRoomEase.ts, ENG-36H)
          by = Math.max(Number.isFinite(run.roomTop) ? run.roomTop : safe.y0, Math.min(safe.y1 - run.bh, goy + gl.y));
        };
        showCard(dt);
        // never on Pokey (the lead, 2026-10-29: a story box sat on him at 6-8's crown): if he has come under it, or the camera has
        // carried him there, it moves to the nearest place clear of him, in that same frame
        // (and never on a want's animal or the answer she points at (job 9a): placed clear, a view that then moves (job 7b's frame,
        //  his run) can carry one under it: it is placed again, over the whole safe area, the want boxes in its law)
        const onWant = !stays && cardOnWant(v, bx, by, run.bw, run.bh);
        const onHimNow = !stays && cardOnHim(v, bx, by, run.bw, run.bh);
        // (nor on what is live: World 5's butlers walk their boughs, and one walked in under a card already up; nor, at the door, on its words)
        const onKeep = boxOn(keeps, bx, by, run.bw, run.bh, solid);
        // (nor on his next foothold: it gives way before it; put elsewhere for it only when it has been read a while where it is)
        const onFoot = boxOn(keeps, bx, by, run.bw, run.bh) && !boxOn(keeps, bx, by, run.bw, run.bh, solid);
        // (job 10: a card whose want has left the view never moves: it is over, so it ends instead (the moves seen sideways were it being
        //  placed again off him as the view came back to him after the bat's frame))
        const subjectGone = !!cur.line.about?.length && cur.line.about.every((id) => !(latest.current.engine()?.wantInView(id) ?? true));
        // (twice a second at most only while there is nowhere clear to put it: with a clear place it goes at once, ENG-W5T)
        if (subjectGone && (onWant || onHimNow)) run.queue.clear((l) => l.key === cur.line.key, run.clock, true);
        else if ((onKeep || onFoot) && !cardDown.current && (!run.awayStuck || now - run.awayAt > 500)) {
          // (it gives way before him a little where that is enough, and is read on; else it is placed again)
          let nb: { x: number; y: number; cost?: number } | null = nudgeClear(bx, by, run.bw, run.bh, keeps, safe);
          if (nb && koCover(nb.x, nb.y) > koCover(bx, by) + 400) nb = null;
          if (nb) {
            run.glide.x = nb.x - gox;
            run.glide.y = nb.y - goy;
          } else if (onKeep || run.clock - run.hopAt > HOP_REST_MS) {
            run.awayAt = now;
            hardNow(p);
            // (with room round him and what is live: it is not under him again at his next jump)
            for (const k of keeps) run.law.push({ x0: k.x0 - KEEP_ROOM, y0: k.y0 - KEEP_ROOM, x1: k.x1 + KEEP_ROOM, y1: k.y1 + KEEP_ROOM });
            // (to the nearest place clear of all that, on the ground behind him or the earth under him as well as over the way ahead: a place at
            //  the other end of the screen was under the next thing within a few frames, and it went to and fro)
            nb = placeBubble(bx + run.bw / 2, by + run.bh / 2, run.bw, run.bh, safeNow(), [], ['above', 'below', 'left', 'right'], 0, run.hard, 0, pokeyRect(v, POKEY_ROOM), run.law, run.soft, run.pick, run.must);
          }
          if (nb) {
            run.awayStuck = boxOn(keeps, nb.x, nb.y, run.bw, run.bh, solid);
            if (p.mode === 'perch') {
              p.bubDx = nb.x - run.dsx;
              p.bubDy = nb.y - run.dsy;
            } else p.bub = { ...p.bub, ...nb };
          }
          showCard(0);
        } else if (!onKeep && !onFoot) run.awayStuck = false;
        // (put past something again at once, as he runs by one thing after another: it stays out of sight a moment and comes in where it stays)
        if (hopped && !bubOut) bub.animate?.([{ opacity: 0, scale: '.94' }, { opacity: 1, scale: '1' }], { duration: HOP_MS, delay: run.clock - run.hopAt < 900 ? 400 : 0, fill: 'backwards', easing: 'ease-out' });
        if (hopped) run.hopAt = run.clock;
        bub.style.transform = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(1)}px, 0)`;
        // (nowhere on the screen was clear of him: faint till it is off him, never a card between him and where he comes down; ENG-W6BASKET)
        // (where it stays, a guardian's room: his face too; and only for one who stays there, not for one who passes: that was a blink in the reading)
        const hides = cardHidesHim(v, bx, by, run.bw, run.bh) || (stays && hidesFace(v, bx, by, run.bw, run.bh));
        p.hides = hides ? (p.hides ?? 0) + dt : 0;
        bub.classList.toggle('faint', hides && (!stays || p.hides > FAINT_MS));
        run.lastBx = bx;
        run.lastBy = by;
        run.trailN = cur.n;
        cardTrail.note(bx, by, run.bw, run.bh, now, cur.n);
        bubIn = toggle(bub, 'in', true, bubIn);
        // (its reading time counts from now, not from when it left the queue: DOT-7)
        run.queue.onScreen(run.clock);
        // (1-1's help ladder: its line's 8 s count from now, helpLadder.ts helpLineOnScreen)
        helpLineOnScreen(cur.line.text);
        // and Dot chirps as her bubble opens, once per line (SN-7, Polish A2's sound)
        if (cur.line.who === 'Dot' && run.chirpN !== cur.n) {
          run.chirpN = cur.n;
          sound.dotChirp();
        }
        // a card left unread stays fully readable until its last SLOW_FADE_MS, then fades slowly (a tapped one goes at once)
        const left = cur.line.move ? Infinity : run.queue.holdFor(cur) - (run.clock - cur.startedAt);
        bubOut = toggle(bub, 'out', left < SLOW_FADE_MS, bubOut);
        bubSlow = toggle(bub, 'slow', left < SLOW_FADE_MS, bubSlow);
        // (+N: the cards waiting behind this one, written straight to the badge: no re-render)
        const more = run.queue.pending(run.clock, run.lastEnv);
        if (more !== run.moreShown && moreRef.current) {
          run.moreShown = more;
          moreRef.current.textContent = more > 0 ? `+${more}` : '';
          moreRef.current.hidden = more <= 0;
        }
        const pt = tailRef.current;
        if (pt && tailFor !== cur.n) {
          tailFor = cur.n;
          tailF = '';
        }
        if (pt) {
          // the painted tail (it points down-left as painted): along the bottom edge under her, or the top edge when she is above the
          // bubble; beside her, at the end nearest her. Mirrored to point the other way.
          // (what it points at: Dot, or the stage's speaker, his face as the view carries him: ENG-W5T)
          const tipX = p.by ? toScreenX(v, p.by.x) : run.dsx;
          const tipY = p.by ? toScreenY(v, p.by.y) : run.dsy - 20;
          const side = p.by ? (tipY < by ? 't' : tipY > by + run.bh ? 'b' : p.bub.tail) : p.bub.tail;
          const up = side === 't' || ((side === 'l' || side === 'r') && tipY < by + run.bh / 2);
          let right: boolean;
          let left: number;
          if (side === 'b' || side === 't') {
            // (a speaker's card under his feet: its tail on the top edge, clear of the name tab that stands there)
            const at = Math.max(p.by && side === 't' ? SPEAKER_TAB : 18, Math.min(run.bw - 18, tipX - bx));
            right = at > run.bw / 2;
            left = right ? at - TAIL_W + 5 : at - 5;
          } else {
            right = side === 'r';
            left = right ? run.bw - TAIL_W - 12 : 12;
          }
          left = Math.round(Math.max(10, Math.min(run.bw - TAIL_W - 10, left)));
          const top = Math.round(up ? -TAIL_H + 2 : run.bh - 2);
          const fl = (p.by ? tipX < 0 || tipX > v.cssW : p.mode === 'pokey') ? 'none' : `${right ? -1 : 1},${up ? -1 : 1}`;
          if (left !== tailL || top !== tailT || fl !== tailF) {
            tailL = left;
            tailT = top;
            tailF = fl;
            pt.style.left = `${left}px`;
            pt.style.top = `${top}px`;
            pt.style.display = fl === 'none' ? 'none' : '';
            pt.style.transform = fl === 'none' ? '' : `scale(${fl})`;
          }
        }
        const tail = pt ? null : bub.querySelector<HTMLElement>('.dg-tail');
        if (tail) {
          tail.className = `dg-tail ${p.bub.tail}`;
          const at = p.bub.tail === 'b' || p.bub.tail === 't' ? Math.max(14, Math.min(run.bw - 30, (p.by ? toScreenX(v, p.by.x) : run.dsx) - bx - 8)) : Math.max(12, Math.min(run.bh - 28, (p.by ? toScreenY(v, p.by.y) : run.dsy - 20) - by));
          if (p.bub.tail === 'b' || p.bub.tail === 't') {
            tail.style.left = `${at.toFixed(0)}px`;
            tail.style.top = '';
          } else {
            tail.style.top = `${at.toFixed(0)}px`;
            tail.style.left = '';
          }
          tail.style.display = p.mode === 'pokey' && !p.by ? 'none' : '';
        }
      } else if (bub && bubIn && !cur && now < run.fadeUntil && !boxOn(cardKeeps(v, run.keeps), run.lastBx, run.lastBy, run.bw, run.bh)) {
        // (its line is over, so it moves off nobody: fading, it is gone at once if he, or what is live, comes under it, ENG-W5T)
        bubOut = toggle(bub, 'out', true, bubOut);
        // (still on screen while it fades where it last stood: a finger aimed at it is its, not a punch; dotCardHit.ts)
        cardTrail.note(run.lastBx, run.lastBy, run.bw, run.bh, now, run.trailN);
      } else {
        bubIn = toggle(bub, 'in', false, bubIn);
        bubOut = toggle(bub, 'out', false, bubOut);
        bubSlow = toggle(bub, 'slow', false, bubSlow);
        bub?.classList.remove('faint');
        // (its last boxes age out of the trail on their own, TRAIL_MS after it was last on screen)
      }

      // nothing drawn on the thing: no ring, no arrow, no sparkle (Matt, 2026-10-29: "that horrible blue pointer, the helper, I want that
      // out"). After struggle she flies to the thing and perches by it; the words do the rest
    };

    /** what the guide notices each frame of play: story lines due, deaths, being stuck, kicking the air, new journal pages */
    const perceive = (dt: number) => {
      const q = run.queue;
      // a respawn (or the first frame): progress counts from where he stands
      if (run.prevLives < 0) run.prevLives = v.lives;
      if (run.prevHp < 0) run.prevHp = v.hp;
      if (run.restartPending) {
        run.struggle.restart(v.px, v.py);
        run.restartPending = false;
      }
      if (!v.boss) {
        if (v.hp > 0 && v.py < v.levelH - 10) {
          let foe = false;
          for (const en of v.enemies) if (!en.defeated && Math.abs(en.x - v.px) < 150 && Math.abs(en.y - v.py) < 160) foe = true;
          run.alive.x = v.px;
          run.alive.y = v.py;
          // (an animal close by, not any hit: still blinking from a falling rock or a thorn is not a foe, and the punch tip after it
          // made no sense; World 4's builder, 2026-10-28: 4-7 has nothing to punch)
          run.alive.foe = foe;
          run.alive.falling = !v.grounded && v.vy > 400;
          // (what he held last, till he stands again: who fell off a vine or a rope is told about that, not about an edge)
          run.alive.held = v.grounded || v.climbing ? null : v.swinging ? 'swing' : v.hanging ? 'rope' : run.alive.held;
        }
        if (v.lives < run.prevLives) {
          const fell = run.alive.y > v.levelH - 140 || (run.alive.falling && !run.alive.foe);
          const pond = v.lostTo === 'water' ? breathFellAt(v.platforms, run.alive.x) ?? undefined : undefined;
          const own = run.alive.held === 'rope' ? ropeLine(v) : undefined;
          const h = v.met ? null : run.struggle.death(run.alive.x, run.alive.y, deathCause(v, run.alive, fell), run.help === 'teach', pond, own && engineGuideLine(own.text, run.stageId, { dot: true, teach: own.teach })?.text);
          // (two deaths at a puzzle are its two failed tries: the puzzle's own next step, not the death help)
          const atPuzzle = !!run.puzzle && Math.abs(run.alive.x - run.puzzle.x) < PUZZLE_NEAR;
          if (h && !(atPuzzle && run.puzzleHelp())) run.sayHelp(h, h.cause === 'fall' || h.cause === 'gapWide' ? 'gap' : h.cause === 'foe' ? 'foe' : h.cause === 'pushLog' || h.cause === 'water' ? 'log' : h.cause === 'crumble' ? 'crumble' : undefined, run.alive.x);
          run.restartPending = true;
        }
        const k = run.moves.kicked;
        if (k) {
          const h = v.met ? null : run.struggle.kick(k.near);
          if (h) run.sayHelp(h, 'controls');
        }
        const jr = run.moves.count('jump') + run.moves.count('run') + run.moves.count('grab');
        if (jr !== run.prevJumpRun) {
          run.prevJumpRun = jr;
          run.struggle.otherMove();
        }
        // back and forth with no progress (never a clock, DOT-11); not in a puzzle room (the room's own watch helps there)
        if (run.puzzle && Math.abs(v.px - run.puzzle.x) > PUZZLE_NEAR) run.puzzle = null;
        // (not in 1-1 while its help ladder is on: the ladder is the one place that decides help there, helpLadder.ts; "This way,
        // Pokey!" came 2.5 s after the steps grew, before her step line, the Critic's delta 2)
        // (nor where the stage's lost watch helps, lostWatch.ts: on a loop going back is the way, and Dot names the places there)
        const s = v.kit.length || helpLadderOn() || v.lostWatch || v.met ? null : run.struggle.step(dt, v.px, v.py, v.flags, v.swinging);
        if (s && !run.puzzleHelp()) {
          // (she flies to the way on: the next trunk, vine or ledge ahead; with none in view she says nothing, no promise of an arrow)
          const tp: TopicId | undefined = findTarget('trunk', v) ? 'trunk' : findTarget('vine', v) ? 'vine' : findTarget('ledge', v) ? 'ledge' : undefined;
          if (tp) run.sayHelp(s, tp);
        }
      }
      run.prevLives = v.lives;

      // a fall: the story's reply comes a beat later (wayside.ts)
      if (v.hp < run.prevHp && v.hp > 0) {
        run.hurtLost = (run.hurtAt < 0 ? 0 : run.hurtLost) + run.prevHp - v.hp;
        run.hurtBy = v.hurtBy ?? null;
        if (run.hurtAt < 0) run.hurtAt = run.clock;
      }
      if (v.hp <= 0) run.hurtAt = -1;
      run.prevHp = v.hp;

      // story asides (the "Story lines in stages" switch; Dot's help does not silence them)
      // (not on 7-4's slide: an aside in the banner would cover the flume ahead; its line is in the hall, before it)
      if (run.applies && run.storyOn && !v.slide && run.clock >= run.nextStoryCheck) {
        // (the place this stage's line belongs to: left, it and the fern's go, and are said again there if they had not been read)
        if (run.place?.step(v.py, run.clock - run.placeAt)) for (const f of ['L', 'F'] as const) if (q.leave(storyKey(f), run.clock)) run[f] = false;
        run.placeAt = run.clock;
        run.nextStoryCheck = run.clock + 200;
        if (run.hurtAt >= 0 && run.clock - run.hurtAt > HURT_WINDOW_MS) run.hurtAt = -1;
        const due = dueLine({
          world: run.world,
          mini: run.mini,
          ratio: latest.current.ratio,
          playedMs: run.clock,
          hurtAgoMs: run.hurtAt >= 0 ? run.clock - run.hurtAt : undefined,
          offFeet: !v.onFeet,
          px: v.px,
          py: v.py,
          lineUnread: q.unread(storyKey('L'), run.clock),
          lost: run.hurtLost,
          by: run.hurtBy,
          things: v.things,
          dotAway: v.dotAway,
          lastHurtMs: run.hurtSaid >= 0 ? run.clock - run.hurtSaid : undefined,
          shownL: run.L,
          shownH: run.H,
          shownI: run.I,
          shownJ: run.J,
          shownK: run.K,
          shownM: run.M,
          shownN: run.N,
          shownP: run.P,
          fernOpen: !!v.fern && !loadFinds().includes(v.fern),
          shownF: run.F,
          moments: v.moments,
        });
        if (due && !q.has(storyKey(due.flag))) {
          if (isHurtFlag(due.flag)) {
            run.hurtAt = -1;
            run.hurtSaid = run.clock;
          }
          // (a line already heard is marked as soon as it is; one cut short comes back by itself, from the queue)
          run[due.flag] = true;
          // Matt's approved words for it (a cut line is not said: it counts as said, so it does not come back)
          const sw = swapLine(due.line.text);
          if (sw?.text === null) markShown(run.world, run.mini, due.flag);
          else {
            // (an exchange, wayside.ts `more`: each reply is its own bubble, said once the one before it has been read)
            const reply = (i: number): GuideLine | undefined => {
              const m = due.line.more?.[i];
              if (!m) return undefined;
              return { key: `${storyKey(due.flag)}:${i + 1}`, text: swapLine(m.text)?.text ?? m.text, kind: 'story', who: m.who, source: 'story', waitMs: 60000, next: reply(i + 1) };
            };
            // (the fern card is about the stage's hidden find: once its fern is behind him the card is old news, ENG-DQ)
            const fernX = due.flag === 'F' && !run.place ? hiddenFindX(v.collectibles) : undefined;
            run.say({ key: storyKey(due.flag), text: sw?.text ?? due.line.text, kind: due.flag === 'F' ? 'info' : 'story', who: due.line.who, source: 'story', ...wayCard(due.flag), next: reply(0), ...(fernX !== undefined ? { pastX: fernX } : {}) });
          }
        }
      }

      // (new journal pages: the approved lines cut the note; the new HUD marks the Menu button instead, research D8)

      // the last one of the goal's count is in: Dot closes the loop (research D9)
      const cnt = latest.current.count;
      // (only when the goal is all the stage hides for it: goals.ts goalDoneSaid, ENG-36H)
      if (!run.goalDone && cnt && goalDoneSaid(cnt.cur, cnt.target, latest.current.engine()?.goalHides()) && QUOTA.has(latest.current.level.objectiveType ?? '')) {
        run.goalDone = true;
        // (a "Still {n}" line still waiting, or up, is old news now)
        q.clear((l) => !!l.counted, run.clock, true);
        const t = dotText('goal.done');
        if (t) run.say({ key: 'goal:done', text: t, kind: 'goal', who: run.dot ? 'Dot' : 'Pokey', topic: 'exit', source: 'engine' });
      }
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run]);

  const l = show?.line;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 800;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 400;
  const tag = l?.who === 'Petal' ? null : l?.who;
  return (
    <div ref={rootRef} className="dg-root" data-off="1" aria-hidden={!l && !toast}>
      {Array.from({ length: SPARKS }, (_, i) => (
        <span
          key={i}
          ref={(el) => {
            sparkRefs.current[i] = el;
          }}
          className="dg-spark"
        />
      ))}
      <div ref={perchRef} className="dg-perch" style={{ backgroundImage: `url(${DOT_PERCH_URL})` }} />
      <div ref={dotRef} className="dg-dot">
        <span ref={wingRef} className="dg-wing" aria-hidden="true" />
        <div ref={flipRef} style={{ position: 'relative' }}>
          {[1, 2, 0].map((i) => (
            <div
              key={i}
              ref={(el) => {
                sprRefs.current[i] = el;
              }}
              className={`dg-spr ${i === 0 ? 'main' : 'blur'}`}
              style={{ backgroundImage: `url(${DOT_ATLAS_URL})`, transform: i === 1 ? 'translate(-3px,-2px)' : i === 2 ? 'translate(-2px,3px)' : undefined }}
            />
          ))}
          <span ref={wormRef} className="dg-worm" aria-hidden="true" style={{ backgroundImage: `url(${GLOWWORM_URL})`, width: WORM.w, height: WORM.h }} />
        </div>
      </div>
      {l && (
        <div
          key={show!.n}
          ref={bubRef}
          className={`dg-bub ${l.kind === 'story' ? 'story' : ''} ${l.who === 'Petal' ? 'narr' : ''}${art ? ' painted' : ''}`}
          role="status"
          aria-live="polite"
          style={{ maxWidth: bubbleMaxW(vw, vh) }}
          onClick={onCard}
          onPointerDown={onCardDown}
          onPointerUp={swallow}
          onTouchStart={cardTouch(show!.n)}
          onTouchEnd={swallow}
          onMouseDown={swallow}
        >
          {art && <canvas ref={bubArt} className="dg-bub-art" aria-hidden="true" />}
          {art ? <span ref={tailRef} className="dg-ptail" aria-hidden="true" style={pieceStyle('tail', TAIL_W)} /> : <span className="dg-tail b" />}
          {tag && <span className={`dg-tag ${tag === 'Pokey' ? 'pokey' : tag === 'Flicker' ? 'flicker' : tag === 'Butler' ? 'butler' : tag === 'Otter' ? 'otter' : ''}`}>{tag}</span>}
          <span ref={moreRef} className="dg-more" hidden aria-label="More from Dot after this" />
          <div className="dg-bub-body">
            <p>{l.counted && props.count ? countedText(l.text, props.count.target - props.count.cur) : l.text}</p>
            {show!.hint && <p className="dg-hint">{show!.hint}</p>}
            {run.skipN === show!.n && (
              <button
                type="button"
                className={`dg-skip${skipArmed ? '' : ' unarmed'}`}
                {...skipLift}
                onPointerDown={onSkipDown}
                onPointerUp={swallow}
                onTouchStartCapture={skipLift.onTouchStart}
                onTouchStart={cardTouch(-1, true)}
                onTouchEnd={(e) => { swallow(e); skipLift.onTouchEnd(e); }}
                onMouseDown={swallow}
                aria-label="Skip tips: Dot only speaks when she must"
              >
                <span>Skip tips</span>
              </button>
            )}
          </div>
        </div>
      )}
      {toast && (
        <div ref={toastRef} key={toast.n} className={`dg-bub dg-toast${art ? ' painted' : ''}`} role="status" aria-live="polite" style={{ transform: `translate3d(${toast.x.toFixed(1)}px, ${toast.y.toFixed(1)}px, 0)`, maxWidth: bubbleMaxW(vw, vh) }}>
          {art && <canvas ref={toastArt} className="dg-bub-art" aria-hidden="true" />}
          <div className="dg-bub-body">
            <p>{SKIP_DONE}</p>
          </div>
        </div>
      )}
    </div>
  );
};

/** for the tests and tools: how long a line stays (re-exported so a probe can check a screenshot's timing) */
export const lineReadMs = readMs;
