/**
 * What Dot's guide reads from the stage each frame : where the camera is, where Pokey is and what he is doing,
 * and the things on screen she may perch on or point at. The engine fills one of these in place (GameEngine.guideView), so reading it
 * every frame allocates nothing; the arrays are the engine's own, read-only here.
 */
import type { Travel } from './stageKit.types.ts';
import { offLight, type DotLight } from './dotLight.ts';

export interface GuideThing {
  x: number;
  y: number;
}
export interface GuideEnemy extends GuideThing {
  type: string;
  defeated: boolean;
  width?: number;
  height?: number;
}
export interface GuidePlatform {
  x: number;
  y: number;
  width: number;
  height: number;
  type: string;
  broken?: boolean;
  push?: { min: number; max: number };
  chase?: boolean;
  /** a pad and the clock it keeps (breathAim.ts reads which pond he fell in) */
  pad?: import('./types.ts').Platform['pad'];
  /** a painted piece's name ('poolLog': 4-3's floating log, a thing Dot can point at) */
  art?: string;
}
export interface GuideVine {
  x: number;
  topY: number;
  bottomY: number;
  vineType?: string;
}
export interface GuideRope {
  x0: number;
  x1: number;
  y: number;
  g0: number;
  g1: number;
}
export interface GuideCollectible extends GuideThing {
  type: string;
  collected: boolean;
  hidden?: boolean;
}
export interface GuideBush extends GuideThing {
  w: number;
  kind: string;
}
/** one of World 5's pieces Dot can point at (w5Play.ts guideThings): a cocoon's middle, a closing orchid's cup, or the Seamstress */
export interface GuideW5 extends GuideThing {
  /** ('butler': a butler's FACE, where his own line's card points, speaker.ts; 'flicker', 'otter': him, where he is now) */
  kind: 'cocoon' | 'orchid' | 'seamstress' | 'butler' | 'flicker' | 'otter';
  /** a cocoon already punched open: nothing to point at */
  done?: boolean;
}

/** the puzzle part Dot points at in a puzzle room (puzzlePlay.ts guideThings): its middle and how big a ring it wants */
export interface GuideKit extends GuideThing {
  r: number;
}

export interface GuideView {
  /** a stage is running at all (false before the engine exists, and in Dot's own flight stage) */
  live: boolean;
  stageId: string;
  /** which way the stage travels (its data, LevelConfig.travel; unset is 'right'): on a way down the way on is BELOW him, so her words
   *  keep off the drop and sit above him (R-165.456, 3-1 upright: the card under him covered the ledge and the glowworm he reads) */
  travel: Travel;
  /** seconds of play (stands still while paused) */
  t: number;
  paused: boolean;
  /** css px per world unit, the camera's top-left in world units, and the canvas in css px */
  zoom: number;
  camX: number;
  camY: number;
  cssW: number;
  cssH: number;
  /** Pokey: px is his MIDDLE (the engine's player x: heroSprite.ts draws him round it), py his feet, pw and ph his box's size. Never
   *  px + pw / 2: read him through heroPoint.ts viewMid / viewLeft / viewRight (ENG-W4MID, the lead 12-20; this line said "left edge",
   *  and Dot's perch was placed 22 px ahead of him) */
  px: number;
  py: number;
  pw: number;
  ph: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  grounded: boolean;
  /** he STANDS: on a floor, not in water, not in the air, not hanging or climbing (`grounded` counts the open water as well) (ENG-W6LEAF) */
  onFeet: boolean;
  climbing: boolean;
  swinging: boolean;
  hanging: boolean;
  ducking: boolean;
  gliding: boolean;
  pushing: boolean;
  doubleJumping: boolean;
  attack: 'none' | 'punch' | 'kick' | 'mega';
  /** still blinking from a hit (not the sun power-up) */
  hurt: boolean;
  hp: number;
  /** what took his last heart, where a line names it (wayside.ts HurtThing) */
  hurtBy?: import('./wayside.ts').HurtThing | null;
  /** what the stage lays that a line after a fall may name */
  things?: readonly import('./wayside.ts').LaidThing[];
  /** the find it hides in a Hush Fern, by its id (wayside.ts fernFind); undefined: none, and nobody says one is there */
  fern?: string;
  /** the most hearts he can hold (the heart's lesson only while hp is below it) */
  maxHp: number;
  lives: number;
  /** the flags he has reached in this run (StruggleWatch: a new one is progress, whichever way the level went to get there) */
  flags: number;
  /** what the last life was lost to (engine.ts loseLife): water, a pit or a hit; '' before any */
  lostTo: '' | 'water' | 'pit' | 'hurt';
  /** something is close enough to kick (the engine works it out for the touch rules) */
  kickNear: boolean;
  /** ENG-DOTQ: the stage's own lines (proto.hints: each one's place, words, the thing it names, shown yet): a kit line about a thing that one of
   *  them names just ahead of him waits behind it (DotGuide.tsx TickEnv.laidAhead, dotTips.ts laidAhead) */
  hints: ReadonlyArray<{ x?: number; text: string; thing?: string; teach?: true; story?: string; shown?: boolean; beforeX?: number; after?: number }>;
  boss: boolean;
  chase: boolean;
  /** the camera is showing something (a puzzle room's far gate, a boss's entrance, a stage's reveal): lines that can wait, wait */
  reveal: boolean;
  /** Dot's own flight stage (she is the player: no perch, no ring, and Pokey's state means nothing) */
  flight: boolean;
  /** Dot is out in the stage itself (World 4: by him asking for a knot, flying to it, picking it, caught, slipping through a slit, scouting a hold;
   *  w4Play.ts dotOut): her line is said from there, with no second Dot by him (DotGuide.tsx, as in her flight stage) */
  dotOut?: boolean;
  /** the level says she is away, or far off where he is now (dotAway.ts): nothing of hers is said */
  dotAway?: boolean;
  /** 7-4's slide (w7SlideRun.ts): the view is behind Pokey's back, and no story aside covers the flume ahead */
  slide?: boolean;
  /** the stage names its places and the lost watch helps (lostWatch.ts, ENG-37B): the back-and-forth stuck watch keeps quiet (one voice); so it does where a piece
   *  helps him itself (StagePiece.helps) */
  lostWatch?: boolean;
  /** only the level's own words are said (ownWords.ts; ENG-W6MUD) */
  ownWords?: boolean;
  /** (ENG-W6BASKET) he is met by a guardian (guardian.ts), whose rounds have help of their own: the page's own for a second death in one spot, for going to and fro and for kicks in the air keeps quiet
   *  ("That spot again. Slow down and look first." stood 11 s over 5-10, 12-30) */
  met?: boolean;
  levelH: number;
  enemies: readonly GuideEnemy[];
  platforms: readonly GuidePlatform[];
  vines: readonly GuideVine[];
  ropes: readonly GuideRope[];
  collectibles: readonly GuideCollectible[];
  hazards: readonly GuideThing[];
  bushes: readonly GuideBush[];
  /** the right fern Dot's "Hmm, that fern..." perches on (fernPiece.ts help: world px), NaN with none */
  fernHelp: { x: number; y: number };
  /** World 5's cocoons and closing orchids (empty elsewhere) */
  w5: readonly GuideW5[];
  /** on a level made of one-screen rooms: he is at the way out of the one he is in, so no card of it goes up now (w5Rooms.ts atDoor) */
  roomDoor?: boolean;
  /** ... and which of its places he is in now, as its lines name it (GuideLine.room) */
  room?: number;
  /** in a puzzle room, the part of the puzzle that matters now (empty elsewhere) */
  kit: readonly GuideKit[];
  /** the moments of play this stage run has had (engine.ts `moments`, e.g. 'cast:punch'): a story line can wait on one */
  moments: readonly string[];
  /** the score pop-ups floating up ("+100 FLOWER!"): Dot keeps off them */
  popups: readonly (GuideThing & { /** its words */ text?: string })[];
  /** the want kit (world px boxes): every wanting animal's drawn box, a bodyless one too, and the answer Dot points at while her ring
   *  shows (wantArt.ts wantKeepOuts): her card is about them, so it never covers them (dotGuidePerch.ts dangerRects). Empty elsewhere */
  wants: readonly { x0: number; x1: number; y0: number; y1: number }[];
  /** whom he must see now (world px boxes; StagePiece.mustSee): the goal's sign over one goes all but away (hud/seeThrough.ts). Unset or empty elsewhere */
  mustSee?: readonly { x0: number; x1: number; y0: number; y1: number }[];
  /** what is LIVE and may cost him, where it is now (world px boxes; w5Play.ts guideDangers): no card lies on one, one that comes under a card moves it,
   *  and a card is put with DANGER_ROOM to walk in beside it (dotGuidePerch.ts wantRects). Empty elsewhere */
  dangers: readonly { x0: number; x1: number; y0: number; y1: number }[];
  /** 3-4's hum: the light he makes, which Dot keeps to (dotLight.ts; filled in place by the engine; `on` false on every other stage) */
  light?: DotLight;
  /** (ENG-W6BASKET) her own place while a card is up, in a room that is wanted whole (StagePiece.guideStand; world px): she stays there, and comes and goes on that side. Unset: beside him */
  stand?: { x: number; y: number };
  /** where a guardian is met: the side of the screen he leaves most room on for her card (StagePiece.guideCorner; dotGuidePerch.ts guardianCorner). Unset: wherever there is most just then */
  corner?: 'left' | 'right';
  /** (ENG-W6BASKET; the lead 12-30, for every guardian by itself) a guardian's face, and his words while they are up (StagePiece.guideFaces; world px): she never hovers on one, and goes off one that comes under her. Unset or empty elsewhere */
  faces?: readonly { x0: number; x1: number; y0: number; y1: number }[];
  /** (ENG-W5T) he has reached the way out: its middle (world x). Dot is beside him, on his free side of it (dotGuidePerch.ts besideSpot) */
  door?: number;
  /** a story panel is holding play (stagePanel.ts, StagePanel.tsx): her tips WAIT while it is up, and a card up when it comes steps aside
   *  and comes back after it closes: never over the story's words (ENG-CAM39 job 15; 4-84's "A f... drifted down out of the mist") */
  storyPanel?: boolean;
  /** (ENG-W5H) every card goes now, up or waiting, and none comes back: World 5's walk on behind the great flower's light (dotGuide.ts hushAll) */
  hushAll?: boolean;
  /** a boss's weak spot while it is open (world units; the NOW! marker sits on it): Dot's bubble never covers it */
  weakOn: boolean;
  /** the boss's middle (world x), while one is up */
  bossX: number;
  weakX: number;
  weakY: number;
  weakW: number;
  weakH: number;
}

const NONE: readonly never[] = [];

export function emptyGuideView(): GuideView {
  return {
    live: false,
    stageId: '',
    travel: 'right',
    t: 0,
    paused: true,
    zoom: 1,
    camX: 0,
    camY: 0,
    cssW: 0,
    cssH: 0,
    px: 0,
    py: 0,
    pw: 40,
    ph: 60,
    vx: 0,
    vy: 0,
    facing: 1,
    grounded: true,
    onFeet: true,
    climbing: false,
    swinging: false,
    hanging: false,
    ducking: false,
    gliding: false,
    pushing: false,
    doubleJumping: false,
    attack: 'none',
    hurt: false,
    hp: 1,
    maxHp: 1,
    lives: 1,
    flags: 0,
    lostTo: '',
    kickNear: false,
    hints: [],
    boss: false,
    chase: false,
    reveal: false,
    flight: false,
    levelH: 900,
    enemies: NONE,
    platforms: NONE,
    vines: NONE,
    ropes: NONE,
    collectibles: NONE,
    hazards: NONE,
    bushes: NONE,
    fernHelp: { x: NaN, y: NaN },
    kit: NONE,
    wants: NONE,
    dangers: NONE,
    moments: NONE,
    w5: NONE,
    popups: NONE,
    light: offLight(),
    weakOn: false,
    bossX: NaN,
    weakX: 0,
    weakY: 0,
    weakW: 0,
    weakH: 0,
  };
}

/** the stretch of the world on the screen now (world px) */
export const viewNow = (v: Pick<GuideView, 'camX' | 'camY' | 'cssW' | 'cssH' | 'zoom'>): { x0: number; x1: number; y0: number; y1: number } => ({ x0: v.camX, x1: v.camX + v.cssW / v.zoom, y0: v.camY, y1: v.camY + v.cssH / v.zoom });
/** world to screen (css px) */
export const toScreenX = (v: GuideView, x: number) => (x - v.camX) * v.zoom;
export const toScreenY = (v: GuideView, y: number) => (y - v.camY) * v.zoom;
/** this place (world px) is not on the screen */
export const offScreen = (v: GuideView, at: { x: number; y: number }): boolean => {
  const x = toScreenX(v, at.x), y = toScreenY(v, at.y);
  return x < 0 || x > v.cssW || y < 0 || y > v.cssH;
};

/** Is Dot away from the guide's place by him: flying her own stage (GuideView.flight), or out in the stage itself (World 4's nets and knots,
 *  GuideView.dotOut)? A line begun then is said from the band under the top HUD with no Dot by him (DotGuide.tsx planFor); while she is
 *  out in the stage the guide draws no Dot of its own at all, card or not (DotGuide.tsx, ENG-45A B) */
export const dotAwayFromGuide = (v: Pick<GuideView, 'flight' | 'dotOut'>): boolean => !!(v.flight || v.dotOut);
