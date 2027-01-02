/**
 * stagePiece.types — the hook every runtime stage piece plugs into (ENGINE-678 W0 HOOKS; R-165.198: every piece is a node building
 * block). A piece is what a stage's data lays and the engine runs while he plays: a ride, a rolling nut, a sweeper's shadow, a chase,
 * a cover's calm tint. Before this hook each one was a hand-wired field, start, step and draw in engine.ts; now a piece is a `PieceKind`
 * in pieces/index.ts's registry, and the engine runs every registered kind through ONE loop: start at the stage's start, step each
 * fixed step, draw on the layers it names, put back as it was when he respawns, and ask whether it hurts him.
 *
 * A piece reads the engine only through `PieceHost` (live reads, no copies), never a stage id, a world number, a seed or an x of its
 * own (tools/engine/generalitycheck.ts): what it is and where it sits come from the stage's data.
 */
import type { StageStats } from './badges.ts';
import type { StageClock } from './clock.ts';
import type { SetDown } from './freshThumb.ts';
import type { GeneratedStage } from './stageGenerator.ts';
import type { Platform, PlayerState, Rope, Collectible } from './types.ts';

/**
 * Where in the frame a piece draws (engine.ts render, in this order):
 *   'far'    in view px, behind EVERYTHING in the world: after the painted scenery strips, before the deep-fall mist and the world
 *            transform; a piece of far scenery with its own parallax (pieces/viewPiece.ts: 4-8's view of her spire)
 *   'wall'   in the world, before the water, the flags and all else in it: a building that is the whole view, its floors its own (StagePiece.covers `floors`; 7-8's
 *            tower): flags, finds, hearts and he stand in front of it (ENG-W6LEAF)
 *   'under'  in the world, over the river's body, BEHIND the ground's earth and every platform: a piece that passes behind the banks
 *            (2-7's mail boat, on the water of each river and out of sight behind the bank's face between them; ENG-27d, the lead's
 *            ruling 11-21). Painted ground: protoArt.ts drawProtoScene draws it just before its ground; drawn ground: before the platforms
 *   'back'   in the world, over the water's body and the bank wall, BEHIND the platforms (a water wheel turning behind its jetty and
 *            street, 2-6.md: the jetty and the street drawn in front of it). Painted ground: over the ground's earth (the wheel stands in
 *            front of the bank it is dug into)
 *   'world'  in the world, after the platforms and the cast's traps, BEHIND him (a rolling nut, a shadow on the ground)
 *   'front'  in the world, OVER him, with the bushes (cover he stands in, a sweeper's shadow passing over)
 *   'screen' after the world transform, in screen pixels, with the chase and watch edges (a calm tint, an edge warning)
 *   'glow'   after the DARK veil (zoneArt.ts drawDarkness), in view px (world px less the view's left and top): what glows in the dark
 *            and lights nothing (an eye pair far back, eyes.ts). Everything drawn before it is under the dark; this is over it
 */
export type PieceLayer = 'far' | 'wall' | 'under' | 'back' | 'world' | 'front' | 'screen' | 'glow';
export const PIECE_LAYERS: readonly PieceLayer[] = ['far', 'wall', 'under', 'back', 'world', 'front', 'screen', 'glow'];

/** what a piece may read of the engine: live, each read the engine's own value now */
export interface PieceHost {
  /** the game's time (s): pauses and hit-stops hold it */
  readonly t: number;
  /** Easy is on (a piece stretches its tells and beats by its own row) */
  readonly easy: boolean;
  /** Pokey: a piece may move him (a ride carries its rider) but hurts him only by returning a `PieceHurt` */
  readonly player: PlayerState;
  /** the id of the platform he stands on, -1 for none */
  readonly standingOnId: number;
  /** the stage's platforms (the same array the engine collides with) */
  readonly platforms: readonly Platform[];
  /** the stage's one clock: every piece on a beat reads it (beat.ts, clock.ts) */
  readonly clock: Pick<StageClock, 'read'>;
  /** the stage's bar on the one clock (phrase.ts StageBar; ENG-34A): bar k starts at game time k x bar, its ONE. `phraseStart(ledge)` is
   *  the game time of the ONE a listening ledge's phrase starts on (null while it is not started), `barOf(t)` and `beatOf(t)` place any
   *  game time on the bar. null on a stage with no tempo */
  readonly bar: import('./phrase.ts').StageBar | null;
  /** the vines' swing clock (s; physics.ts vineAngle reads each liana's swing from it and its phase): a piece that eases a liana's phase
   *  reads it (pieces/runnerLianaPiece.ts) */
  readonly vineClock: number;
  /**
   * play the next `seconds` of real time in slow motion (the engine's own, a giant's last hit): a moment the player should see
   * (the branch's tip breaking off as he swings away, 1-8 NEW 8). Asked again, the longer of the two holds
   */
  slowMo(seconds: number): void;
  /**
   * he lets go of the liana he swings on, now (a vine snake reached his hands, 1-6.md): a startle hop up and off, never a bite and never a
   * heart; that liana is not caught again until he is down (or on another hold). Returns false, doing nothing, when he swings on none.
   */
  letGo(): boolean;
  /**
   * keep this box in the clear view (between the HUD band and the view's foot) for this step: him and a threat coming at him (a vine
   * snake on his liana, its tell and its trip down to his hands, 1-6.md "in view 1 s+ before it reaches his grip"). Asked again every
   * step it is wanted; the view eases to it and back (cameraFollow.ts focusY, FOCUS_CAM). Where the box is taller than the clear view
   * HE stays whole and the side it reaches further from him shows as much as fits. World px; it should hold his body.
   */
  focus(box: FocusBox): void;
  /**
   * FRAME this box for this step (world px; it should hold his body): the view eases WIDER, as far as a readable Pokey allows
   * (bossCamera.ts GIANT_FRAME.max), until the box fits across it and between the HUD band and its foot, and eases back when no piece asks.
   * A walking giant five times his height asks it: its whole height under the HUD, and on its look-back its head as well as him.
   * Asked again every step it is wanted, as `focus` is
   */
  frame(box: FocusBox): void;
  /**
   * KEEP WHAT HE DOES OUT FROM UNDER THE DRAWN BUTTONS, this step (a room whose floor matters: he digs it, something comes up out of it). Upright the floor he is on, and a `frame`'s or `focus`'s foot, stand clear over
   * the highest of them; sideways he and a `frame` are kept beside them: the whole view stands that much over to their side, the same whichever way he turns. Without the buttons, and in a boss arena (which has its
   * own), nothing. Asked again every step it is wanted, as `focus` is; the view goes over to it and back slowly (engine.ts camFree)
   */
  clear(): void;
  /**
   * THE CAMERA IS SHOWING SOMETHING this step (a giant's look back along its path, its head turned to him, its stamp): a moment to
   * watch. The guide keeps its asides and its chatter off the screen until it is over, as at any reveal, and says them after
   * (DotGuide.tsx hushReveal); a warning still comes. Asked again every step it lasts, as `focus` is
   */
  show(): void;
  /**
   * set him down at (x, feet y) with nothing lost, as a soft fall does (a short safe time, the view cut to him, every crumbled platform
   * whole): a giant's stamp knocks him back to its last firm print (gait.ts). Never a heart
   */
  setBack(x: number, y: number, /** a loss, or the way on: may the thumb that is down walk him on? (freshThumb.ts SetDown) */ as: SetDown, /** a heart went for this one already: one fall, not two (engine.ts fellFree) */ paid?: boolean): void;
  /** a piece that puts him back by its own hand, not by `setBack`, says so: one more fall for the General's count (engine.ts fellFree) */
  fell?(): void;
  /** from now a lost heart or life puts him back here, when it is further on than the place he would have come back to (a firm print) */
  respawnAt(x: number, y: number): void;
  /** A PLACE KEPT WITHOUT A FLAG (ENG-SWIM, 8-6: no word and no flag up there): a run the phone cuts off comes back here (flagResume.ts), and the piece is given `held` again (StagePiece.resume). Whole numbers, 0 and up */
  keep?(x: number, y: number, held: readonly number[]): void;
  /** he has this find of the stage's (finds.ts id): kept at once, and nothing opens and nobody speaks till he is at the door (ENG-SWIM) */
  take?(findId: string): void;
  /**
   * Dot says this line now, as a must on every help setting (a giant's rule said again after his put-backs, gait.ts REMIND). Unset on
   * a host that has no guide (a test's)
   */
  say?(text: string): void;
  /** ENG-W9FIRE: he has a heart back, from somebody, at (x, y), as from one he picks up */
  heart?(x: number, y: number): void;
  /** he has caught a petal of the piece's own, at (x, y): it counts, sounds and shows its number as any petal does. `row` (1, 2, 3 …): it is one of many
   *  that hang in a row, and counts plain: 100, no chain feeds on it or is fed by it; its note is its place in the row. Unset on a test's host */
  petal?(x: number, y: number, row?: number): void;
  /** (ENG-SWIM) a petal of the stage's own that the piece has hold of (Collectible.held) is his now: it counts as any does, and nothing is shown or heard but what the piece shows and sounds */
  picks?(c: Collectible): void;
  /**
   * Dot's HELP when he is lost (lostWatch.ts, ENG-37B): struggle help in the level's own words, through her one queue (one voice at a
   * time), said on Help and Tips, never on Quiet. `key` is the rung's own (said once); `at` is where she flies to (world px), a little way
   * toward the place. SENT HERE IT IS HELP, whatever the key's name (GuideLine.help). Unset on a host that has no guide (a test's)
   */
  /** (ENG-W6MUD) his arm goes out, as at a tap of his own (9-9: he knocks) */
  fist?(): void;
  /** a puff of dust there, the one his feet make (engine.ts spawnJumpDust; 9-2's black rock over his head, ENG-W5G) */
  dust?(x: number, y: number): void;
  help?(text: string, o: { key: string; at?: { x: number; y: number }; /** what it is about, by any name: `helped` takes it back */ about?: string; /** before any aside: it does not wait out the time between two lines, and a story card that has been read makes way (a child stuck at the first new thing) */ now?: true; /** he is still at the very same place and gets nowhere, and nothing else there helps him: said again however often it was said there (HELP_MAX; the lead, 12-31) */ sits?: true; /** it shows the way to who has lost his: who stands there all the same hears it again half as often (saidAgain.ts) */ way?: true; /** the sender will say it again by himself after so long (s), if that is more than saidAgain.ts AGAIN.every */ pace?: number }): void;
  /** he has got there: the help about this is done, on the screen or still waiting its turn (late is worse than lost; DIRECT-65). Unset: no guide */
  helped?(about: string): void;
  /** [ENG-W9FIRE] a finger lies on the glass whose tap or swipe over or under a branch may yet come */
  readonly pressing?: boolean;
  /** [ENG-W9FIRE] he is going round a branch a tap flips him on, from the very press on: no fire has him till he is there */
  readonly turning?: boolean;
  /** [ENG-W9FIRE] a thumb has pulled him down (pullThumb.ts): he is ducked, or just going to be */
  readonly pulled?: boolean;
  /** [ENG-W9FIRE] ... or a finger is on its way down that may yet pull him */
  readonly pulling?: boolean;
  /** ENG-W9FIRE: a thumb has asked for a hop since the last step, and he has not begun it yet */
  readonly ordered?: 'hop' | null;
  /** shake the view (0..1 added to the camera's trauma, which dies away by itself; the player's shake setting scales it) */
  shake(n: number): void;
  /**
   * THE LIGHT QUERY (lightField.ts; ENG-36L): how lit the world point (x, y) is, 0..1, exactly as the dark veil shows it: 1 outside the
   * dark or wholly lit, 1 - the veil's strength at its darkest (0.15 in Dot's lamp's stretch). Counts Dot's lamp and every other light
   * (glowworms asleep and awake, clocked spore lights, lanterns, his own glow, the kit's, the flowers', a woken sky). It is the veil of the
   * frame last drawn: read in a 'glow' draw it is this frame's; in a step, the last frame's. 1 before any frame is drawn (and headless)
   */
  lightAt(x: number, y: number): number;
  /** no thing may come up out of the water at x now: a light clears it there, or he is being warned there already (waterLight.ts, ENG-W6A). Unset: never so */
  waterHushed?(x: number): boolean;
  /** the root standing in the water at x shivers this step, `k` 0..1: something is under it (pieces/openWaterPiece.ts draws its roots). Unset: none does */
  waterShiver?(x: number, k: number): void;
  /** the piece that brings a head home to a body waiting for it (twoBodies.ts HeadGiver). Unset, or null: none does */
  headGiver?(): import('./twoBodies.ts').HeadGiver | null;
  /** (ENG-W6LEAF) the light named `id` on gray water goes where this piece says from now (OpenWaterPiece.drive); is the water at x lit now. Unset: no open water */
  waterLit?(x: number): boolean;
  /** [ENG-W6LIGHTS] the light of this name on the gray water goes here / is this far open from now (openWaterPiece.ts drive); null: by its own row. Unset: no water */
  driveLight?(id: string, to: { x?: number; k?: number; later?: (s: number) => { x: number; k: number } } | null): void;
  /** draws a piece's own baked picture over the world box (x, y, w, h) as a stage that begins as ink shows it: in ink where he has not passed, painted where he
   *  has, and in the look back at the door too; true when it drew it. Unset, or false: a stage in colour, the piece draws it as ever (ENG-W6STROKE) */
  inked?(ctx: CanvasRenderingContext2D, pic: HTMLCanvasElement, x: number, y: number, w: number, h: number): boolean;
  /** how much colour there is at (x, y) on a stage that begins as ink (pieces/strokePiece.ts, ENG-W6STROKE): 0 ink, 1 painted. A piece on such a stage draws its
   *  ink picture under 1 (strokeArt.ts inkOf makes one from its paint). Unset, or always 1: a stage in colour */
  colourAt?(x: number, y: number): number;
  /** this line now, by a speaker who stands in the stage (speaker.ts): the level's own words for what has just happened (ENG-W6BASKET). Unset: no guide */
  says?(text: string, who: import('./speaker.ts').SayWho, /** (W8-PITCH-2) it is help for who gets nowhere: each asking is seen, never dropped as said before (GuideLine.failed) */ help?: true, /** (ENG-W5F) still waiting its turn after so long (ms) it is old news, and never said. Unset: a laid line's own time */ waitMs?: number): void;
  /** he has just done what a laid line teaches (Say.does): it goes if it is up, and is never said if it was still to come (ENG-W6BASKET). Unset: no guide */
  did?(what: NonNullable<import('./protoStage.ts').StageHint['does']>): void;
  /** the puzzle kit's glowing things this step (puzzlePlay.ts lights(): a bead set down, landed or flying, a lit cradle; a carried bead
   *  is dim and gives none): world middle and radius. Unlike lightAt it is the rooms' own state, the same headless. Unset: none */
  kitLights?(): ReadonlyArray<{ x: number; y: number; r: number }>;
  /** the want kit's output (wantPlay.ts WantPlay.output): is the want with this id calmed? Unset (a stage with no wants, a test's
   *  host): none is */
  wantOut?(id: string): boolean;
  /** hang a new rope in the stage now (the friends' chimney's root, friends.ts): pushed onto the engine's OWN list, the one its hang
   *  grab and its drawing read (never a copy), with the next free id; returned as laid. Unset on a host with no engine (a test's) */
  addRope?(r: Omit<Rope, 'id'>): Rope;
  // [ENG-W5F: the golden orchid posts, pieces/darePiece.ts]
  /** Dot's first-time line (`key` remembers it: once a stage), as World 5's own pieces say theirs (w5Play.ts W5Host.tip) */
  tip?(key: string, text: string, seconds: number): void;
  /** this line's moment has passed (he has done what it says): off the screen, up or still waiting */
  passTip?(text: string): void;
  /** no line now: what is up or waiting goes (an ending that is to be looked at) */
  hush?(): void;
  /** a moment a laid line may wait on (StageHint.on): it has come, or (`on` false) it no longer holds */
  moment?(name: string, on?: boolean): void;
  /** the rest that stands at (x, y) saves him no more ('shut': he comes back to the one before it), can save him again from now ('open':
   *  he claims it where he stands, as any flag), or still does ('same'): the app's kept flag is written again each time with what he holds */
  savePlace?(x: number, y: number, how: 'shut' | 'open' | 'same'): void;
  // [/ENG-W5F]
  /** open a carved picture (pictures/pictureRun.ts): the stage holds still while it plays. `wall`: its place in the world now, which it
   *  grows out of and goes back into. Unset on a host with no engine (a test's) */
  openPicture?(run: import('./pictures/pictureRun.ts').PictureRun, wall: () => { x: number; y: number; w: number; h: number }): void;
  /** a carved picture is done, and hands out what he did in it (pictures/picture.ts `squares`): every piece that takes it is given it (StagePiece.takeSquares) */
  handOut?(squares: ReadonlyArray<{ x: number; y: number }>, look: import('./pictures/picture.ts').PictureLook, /** which of the stage's pictures */ which: number): void;
  // [ENG-W6MUD]
  /** what may cost him now, and its warning (StagePiece.guideDangers, all of them, and the cast's of World 5): pushed onto `out`. Dot keeps off them (dotPlace.ts) */
  dangers?(out: Array<{ x0: number; y0: number; x1: number; y1: number }>): void;
  // [/ENG-W6MUD]
  // [ENG-W6TIDE: water to a mark, pieces/tidePiece.ts]
  /** has this moment come on this stage run (`moment`, above)? */
  had?(name: string): boolean;
  /** the stage's flowers and what he dreams, as they run (pieces/dreamPiece.ts), or none (8-10, DIRECT-65) */
  dreamer?(): import('./pieces/dreamPiece.ts').DreamPiece | null;
  /** the stage's open water as it runs, or none */
  openWater?(): import('./pieces/openWaterPiece.ts').OpenWaterPiece | null;
  /** the place a lost life puts him back at now (his last flag, or the start) */
  flag?(): { x: number; y: number } | null;
  /** from now a lost life puts him back here, whichever way the level runs: his old place is under water (`respawnAt` only ever moves it on) */
  flagAt?(x: number, y: number): void;
  /** the ground he stood on before now is no place to put him back on (it lies under water) */
  forgetGround?(): void;
  /** his thumbs as they are, held by a piece or not (freshThumb.ts, dream.ts): `on`, one is on the glass, or a key or button down; the way it pushes; and how many new inputs there have been
   *  (InputEngine.moves: a new touch, a new way, a flick). Unset: no input */
  glass?(): { on: boolean; pushes: -1 | 0 | 1; moves: number; /** the finger that steers and where it is, across (css px); null: none does, or it is a key */ finger?: { id: number; x: number; lean?: -1 | 0 | 1 } | null };
  /** the way his thumb is held now (pieces/turnPiece.ts: pushing on against a wheel), 0 for neither */
  readonly steer?: -1 | 0 | 1;
  /** any thumb is on the glass, still or pushing (or a key or a button is held) */
  readonly thumb?: boolean;
  /** he has flicked this frame, and this way: a sideways flick; or a jump flick, the way it leaned, else the way he steers or faces. 0: no flick */
  readonly flick?: -1 | 0 | 1;
  /** a pull or a flick straight down */
  readonly pull?: boolean;
  /** (ENG-W89) this step a finger has tugged down, a stroke of its own (inputEngine.ts TUG; never a steering thumb that slides), or down is held (StagePiece.wantsTugs) */
  readonly tug?: boolean;
  /** [ENG-W5F] s since a flick of his last made a jump, on the ground or in the air (pieces/secondFlick.ts) */
  readonly flicked?: number;
  /** (ENG-W5E) what his thumbs say while a piece holds him (StagePiece.holdsHim), read before they are taken from him; null: none does */
  readonly held?: { readonly steer: -1 | 0 | 1; readonly jump: boolean } | null;
  /** the picture leaves him, goes this way and comes back; the world is held meanwhile, and any press ends it (lookAlong.ts) */
  travel?(row: import('./lookAlong.ts').TravelRow): void;
  /** how long ago (s) this line of the level's was said, this run; Infinity: it was not (heard on another day it is not said again) (ENG-W7DIG) */
  sinceSaid?(text: string): number;
  // [/ENG-W6TIDE]
  /** both his thumbs are this reader's from now on (thumbs.ts, inputEngine.ts takeThumbs), or given back (null) (ENG-W6LEAF) */
  thumbs?(reader: import('./thumbs.ts').ThumbReader | null): void;
  /** (ENG-W9HEAT) hot ground and shade that another piece brings, moves or takes away, and how hot he is (heatGround.ts HeatDoor). Null: this stage has no heat; unset: a test's host */
  heat?(): import('./heatGround.ts').HeatDoor | null;
  // [ENG-W6HERD: pieces/neighboursPiece.ts]
  /** where the neighbour of this name is now, and whether he stands on her; null: none of that name */
  neighbourAt?(id: string): { x: number; carries: boolean } | null;
  /** the middle of the water between the last two backs of herd `k` as they stroll, while both hold; else null */
  herdGap?(k: number): number | null;
  /** set down here with nothing lost, the view on him at once: for a moment when nothing of the stage is seen (pieces/dugHallPiece.ts) */
  setDown?(x: number, y: number, facing: 1 | -1): void;
  /** has this been shown him before, since the game was opened? From now on, yes */
  shownBefore?(what: string): boolean;
  /** how many times he has swung a fist or a foot on this stage run (pieces/copyHandPiece.ts) */
  readonly swings?: number;
  /** (ENG-W5D) he flicked up, and his thumb is still there (a jump held) */
  readonly upHeld?: boolean;
  /** (ENG-W6MUD) his thumb is slid up and held there: up a vine, no hop */
  readonly upPush?: boolean;
  /** he is thrown up at `up` px/s, and across at `vx` (unset: as he goes): a launch, never cut short as a tapped jump is */
  toss?(up: number, vx?: number): void;
  /** (ENG-W5T) Dot's card that stands now, or is on its way (guideShown.ts): what says "I'll wait!" is waited for */
  readonly card?: import('./guideShown.ts').GuideCard | null;
  /** A FIGHT NOBODY IS STRUCK IN IS WON (7-10, the Golem; DIRECT-65): a boss's level with no boss to go down ends here, and his scenes begin. Any other level's door is still its door. `points`: what it is worth on the card, once (nothing was struck for it) */
  wins?(points?: number): void;
  // [/ENG-W6HERD]
  /** (ENG-W6LEAF, stick.ts) what his hands say of a thing he holds, read once a step: a thumb on the glass (or jump held), and pulled down or flicked again just now. `mine`: he is on it, and the flick and the pull are the thing's (no second jump, no duck) */
  hands?(mine: boolean): import('./stick.ts').Hands;
  /** (ENG-W6LEAF) he has been put back and the thumb that is down is still the old one: it does nothing till it lifts (freshThumb.ts), here neither */
  oldPush?(): boolean;
  /** the view: its left and top AND ITS SIZE in world px (never divide it by the zoom again), and the zoom (a 'screen' piece maps world to screen by it) */
  readonly view: { readonly x: number; readonly y: number; readonly w: number; readonly h: number; readonly zoom: number };
}

/** a box a piece asks the view to keep in (PieceHost.focus), world px: left, top, right, bottom */
export interface FocusBox {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** (ENG-W6HERD) `frame` only, upright: the box's foot (y1) stands at least this far down the view (0..1): what is under it is empty (cameraFollow.ts Box.foot) */
  foot?: number;
  /** (frame, with a foot) upright the view stands still on the box while he moves up and down in it (a hall whose floors ride); 'both': sideways too */
  still?: true | 'both';
  /** (DIRECT-64, 2-10) with still 'both': not even a flight higher than a jump moves it (engine.ts `lift`); he has only to be whole in it. Unset: as ever */
  holds?: true;
  /** (ENG-W6BASKET) `frame` only: the view may open this wide for it (times the usual), where the plain cap (bossCamera.ts GIANT_FRAME.max) would cut off the place he has to reach */
  wide?: number;
  /** (ENG-W5H) `frame` only: the view may move IN this far for it (times the usual, under 1): a small place where he would be tiny sideways */
  close?: number;
  /** (ENG-W5H) `frame` only: what it shows is far off: once the view is open past farView.ts FAR_FROM, plants and lights are drawn small. The last picture of a level; no piece that is played in it */
  far?: true;
  /** (ENG-W5H) `frame` only: the box keeps this far under the screen's top (css px), where the usual band (cameraFollow.ts HUD_BAND) is the corners' and it stands in the middle; his head keeps under it as under the usual one */
  band?: number;
  /** (ENG-W6HERD) `frame` only, SIDEWAYS: not only wider but nearer, too: the nearest view that holds this box, Pokey 60 px or taller on the glass, and no nearer than the paint is sharp (bossCamera.ts NEAR). `wide` says
   *  nothing then. On an 844 x 390 phone it holds a box up to about 1020 by 265 (nearHolds). Upright as ever */
  near?: true;
  /** (ENG-W6HERD) `frame` only: how fast the view opens and closes for it (1/s; unset: bossCamera.ts GIANT_FRAME's) */
  rate?: number;
  /** (ENG-STEPFOOT) `frame` only: the view may go this far up or down in one frame for it (px; unset: engine.ts CAM_RISE_STEP), where he himself goes up far faster than a jump */
  step?: number;
  /** (ENG-STEPFOOT) `frame` only, with `still` 'both': he may go down to the very foot of the picture, where he is else kept above the clear view's foot (cameraFollow.ts AHEAD.heroPad): a tree bent down there must not push the view after him */
  low?: true;
}

/**
 * a hurt a piece deals him this step: through the engine's one damagePlayer (its safe time, its knock away from `fromX`); or, with
 * `toFlag`, a heart and back to his last flag (no safe time asked: a chase's catch or a fall off its branch, chase.ts, Matt 2026-10-24),
 * every piece then put back by its respawn
 */
export interface PieceHurt {
  amount: number;
  fromX: number;
  toFlag?: boolean;
  /** it had him over the gray water it came out of: what that water costs, once, and never the hit too (ringsUp.ts; engine.ts pricedFall at `fromX`) */
  toRoot?: boolean;
  /** with `toRoot`: ground (his x and feet) that what had him cannot reach. He is put back on the last such place he stood on, never where it has him again (theV.ts) */
  safe?: (x: number, feet: number) => boolean;
  /** the hurt HOLDS him where he stands: a straight jolt up, no knock to the side (a snap stone's bite, 2-5.md: "it still holds him and
   *  hurts"; the side knock threw him off an 80 px stone into the river, a heart and a life for one bite) */
  hold?: boolean | /** (ENG-W89) nothing struck him, it only costs: he runs and jumps on as he was */ 'stands';
}

/** `need` in each of `rounds`; he is in `round` (0 first) and has `read` of its; so many more would be his this very moment: `glows` */
export interface PageCount { rounds: number; round: number; need: number; read: number; glows: number; /** (ENG-W6HERD) plain round windows, no page in them (guardian.ts) */ plain?: true; /** (plain) so many in each round, where they are not alike */ needs?: readonly number[] }

/** THE CARD AS A GUARDIAN IS DONE WITH (GuardCard.tsx; DIRECT-64): the joke, big, and his or her name under it; `head`: where the head is, which it keeps clear of (px of the world; to the engine's callback, css px) */
export interface PieceCard { big: string; small: string; head: { x0: number; x1: number; y0: number } | null }

/** one piece running on this stage */
export interface StagePiece {
  /** (ENG-W6LEAF) the stage's dark is this piece's: its own words teach it, never the zone's fallback ("So dark. Follow the fireflies.") */
  readonly ownDark?: true;
  /** the kind's id (pieces/index.ts), for tests and the recorder */
  readonly kind: string;
  /** the layers it draws on; it is asked to draw only on these */
  readonly layers: readonly PieceLayer[];
  /** (ENG-W7HEAD) he may duck now with one thumb while the other steers (as in cover, or in open water) */
  ducks?(): boolean;
  /** (ENG-W6MUD) a tap is worth something to him now (he puts down, fits in, knocks): one that slid as it landed counts too (touchGestures.ts slidTap) */
  tapSlides?(host: PieceHost): boolean;
  /** he ducks now by himself, thumb or none (7-4's first hanging club: so he has seen how) */
  ducksHim?(): boolean;
  /** [ENG-W9FIRE] he stands before a step of this piece's: a tap here is a hop */
  tapHops?(p: { x: number; y: number; grounded?: boolean }): boolean;
  /** [ENG-W9FIRE] one comes at him, on the side of his branch he is on */
  /** ENG-W9FIRE: he has turned out of the way of what comes along side `to` of his branch (1: on top), and it has yet to go by: a tap that would bring him back there is kept till it has */
  keepsHim?(host: PieceHost, to: 1 | -1): boolean;
  /** ENG-W9FIRE: he is about to come onto a branch, and something comes along its top: a tap is heard already, and he goes under as he comes to it */
  nearBranch?(host: PieceHost): boolean;
  comesAt?(host: PieceHost, /** within so long (s); its own measure if not said */ soon?: number): boolean;
  /** [ENG-W9FIRE] one comes at his head, or will as he lands */
  wantsDuck?(host: PieceHost): boolean;
  /** [ENG-W9FIRE] a pull down is as quick here as a flick up (pullThumb.ts) */
  quickDown?(): boolean;
  /** (ENG-W7HEAD) he rides on it, or is in a hop that ends on it again: no vine he passes is taken */
  carries?(host?: PieceHost): boolean;
  /** (ENG-W9HEAT) the share (0..1) of his pace this piece leaves him while his feet are on the ground; his jump and his way through the air are his own (pieces/heatPiece.ts) */
  footPace?(): number;
  /** (ENG-W7SENTRY) a short moment of this piece's: his thumb does nothing while it lasts, and he stands (they hold the door for him, and he looks back) */
  stops?(): boolean;
  /** (ENG-W6LEAF) he has a thing in his hands: no leaf opens, and no big punch is thrown (stick.ts) */
  inHands?(): boolean;
  /** (ENG-W6LEAF) he stands on a thing of this piece's and not on the ground: what the ground does to his feet it does not do now (hot ground) */
  offGround?(): boolean;
  /** [ENG-W5F] somebody of this piece is saying something, or is about to: a flag's "CHECKPOINT!" waits till it is said (never over a line; READ-1 on 8-5) */
  hasTheWord?(/** the flag's x: ... or whose face the word would stand on */ x?: number): boolean;
  /** (ENG-W5T) its level has a light and an air of its own: none of the world's hanging leaves, drifting lights, haze and edge shade is laid over it (scenery.ts renderOverlay) */
  readonly ownAir?: boolean;
  /** (ENG-W5T) what stands under his feet here throws up no dust: a leaf (engine.ts spawnJumpDust) */
  dustless?(x: number, y: number): boolean;
  /** (ENG-W5T) the hour turns when this piece says, not at a place: to the painting `set`, `k` of the way (0..1), once `near` is true so far that its strips are to be fetched. Null: not this piece's */
  hourBy?(): { set: string; k: number; near: boolean; /** a light laid into the first one's paint as it is made ready, 'r, g, b, a' (scenery.ts LIT) */ lit?: string } | null;
  /** one fixed step (dt s) */
  step(dt: number, host: PieceHost): void;
  /** (ENG-W9FIRE) he has gone down in it, and is not to be seen any more: it is a fall out of the world, here and now, with the price it has on this stage */
  swallows?(): boolean;
  /** (ENG-W5D) no leaf opens over him while this is so: his hands are full of something else (hoardTools.ts: he bounces on a stick with his thumb left up) */
  noLeaf?(): boolean;
  /** (ENG-W5D) a tap of his, once it is sure to be one (no flick): true when the piece takes it, and he does not punch (pieces/twoHandsPiece.ts: he puts down what he holds) */
  tap?(host: PieceHost): boolean;
  /** it has him on his back: his thumb does nothing for this step, and what he holds is his again after (pieces/copyHandPiece.ts) */
  readonly limp?: boolean;
  /** (ENG-W6LEAF) IT PAINTS WHAT STANDS BEHIND HIM OVER THE PICTURE: a wall, a hall, a house, a great tree, a storm sky; and in which of its layers. What he must see is then drawn after that layer,
   *  whichever piece comes first (pieces/index.ts seenAfter): it hid flags in five levels, two of them live. A piece that paints such a thing on 'wall' need not say so: that lies behind the flags */
  readonly paintsOver?: 'under' | 'back' | 'world';
  /** draw on one of its layers (ctx is in world px for 'back', 'world' and 'front', screen px for 'screen') */
  draw?(ctx: CanvasRenderingContext2D, layer: PieceLayer, host: PieceHost): void;
  /** THE LINES IT TEACHES BY `host.tip`, every one: Normal's own setting says such a line only if its words stand in dotTips.ts FIRST_OF, and is silent otherwise. w8Says.test.ts holds that each is heard */
  teaches?(): readonly string[];
  /** he has respawned at a flag: put back what his run changed (a required piece is whole again, STAGE-RULES) */
  respawn?(host: PieceHost): void;
  /** what he did in a carved picture, the squares in his order, once, as it is done (PieceHost.handOut): the hall that falls where he dug (dugHallPiece.ts) */
  takeSquares?(squares: ReadonlyArray<{ x: number; y: number }>, look: import('./pictures/picture.ts').PictureLook, which: number): void;
  /** it never takes a heart on Easy (easyMode.ts handTakesHearts) */
  readonly neverOnEasy?: true;
  /** does it hurt him now; null when not. Asked once a step, after every piece has stepped */
  hurts?(host: PieceHost): PieceHurt | null;
  /** is (x, y) in rising air this piece blows now (4-6's wake, pieces/divePiece.ts): an open leaf there is lifted (engine.ts glideLift) */
  lifts?(x: number, y: number): boolean;
  /** (ENG-LIGHT) what of the view this piece paints over whole and solid, behind the ground (world px, pushed onto `out`): nothing of the backdrop is drawn under it */
  covers?(host: PieceHost, out: import('./protoArt.ts').WaterCover[]): void;
  /** the one box of this view that is solid with this piece's own walls for certain (world px), or null: the backdrop is cut to what is open beside it (backdropOpen.ts), as beside a great tree's trunk */
  hides?(view: { x0: number; x1: number; y0: number; y1: number }): { x0: number; x1: number; y0: number; y1: number } | null;
  /** (ENG-LIGHT) ... and how far down from the view's top it hangs solid before the backdrop, side to side (world y), or nothing */
  coversTo?(host: PieceHost): number | undefined;
  /** the lights this piece cuts in the dark veil this frame (world px, pushed onto `out`): Dot's lamp (pieces/lampPiece.ts). Returns the
   *  veil's strongest strength it allows while it lights (the grotto's faint glow: 1 - LAMP.ambient), or nothing */
  veil?(host: PieceHost, out: import('./lightField.ts').VeilLight[]): number | void;
  /** [ENG-W6LIGHTS] the dark veil's own look while this piece is on the stage: its ink, his own light's radius, no loose fireflies of the veil's */
  readonly veilLook?: { ink?: string; heroR?: number; fireflies?: boolean };
  /** [ENG-W6LIGHTS] who of this piece's may speak, and where he is now (GuideView.w5, speaker.ts): one list, kept up to date in place */
  readonly guideThings?: readonly import('./dotGuideView.ts').GuideW5[];
  /** (ENG-W6A) under the title card, once every sheet the stage asked for is in: what it draws from is made now, so nothing is baked in play */
  settle?(): void;
  /** WHAT IS TO BE HEARD while this piece has him (asked every step): so much of the level's tune (0 to 1), and the air round him in place of the world's own (audio/ambience.ts). Both go back when the level ends (ENG-SWIM) */
  /** Dot is out here in the stage, in this piece's own picture: no second one by him (GuideView.dotOut) */
  dotOut?(): boolean;
  /** the plain words over the stage while its own way of moving is new to him (PieceWords.tsx), or null; nobody's voice. Asked every step (ENG-SWIM) */
  words?(): string | null;
  /** small windows at the top, one for each thing he is read or given over the level's rounds (PageWindows.tsx; 8-10's nine pages), or null. Asked every step (DIRECT-62) */
  windows?(): PageCount | null;
  /** the card over the last picture (PieceCard), or null. Asked every step (DIRECT-64) */
  endCard?(): PieceCard | null;
  /** it is about to show him something at the level's start: the level's board waits till that is over (hud/GoalCard.tsx) */
  showsFirst?(): boolean;
  /** nobody says a word now: every card goes, up or waiting (GuideView.hushAll; ENG-SWIM: 8-6, in the air) */
  hushes?(): boolean;
  soundsLike?(): { tune: number; air?: 'wind_only' };
  /** the level starts, and the last run of it was cut off at a place this piece had kept (PieceHost.keep): go on from there. False: it cannot, and he starts at the beginning */
  resume?(host: PieceHost, held: readonly number[]): boolean;
  /** (ENG-W5T) what this piece holds that a flag must keep (whole numbers, 0 and up): given back by `restored` when a run the phone cut off goes on at that flag, he stands there already. One piece a level */
  forFlag?(): number[];
  restored?(host: PieceHost, held: readonly number[]): void;
  /** [ENG-W6LIGHTS] every piece of the stage has started, before its first picture */
  placed?(host: PieceHost): void;
  /** [ENG-W6LIGHTS] a priced drop at x puts him back here, not on the last ledge he left (Flicker's lantern); null: the ledge, as ever */
  fallBack?(x: number): { x: number; y: number } | null;
  /** the boxes (world px) of what this piece shows that the stage is ABOUT right now (4-2's feather while it drifts): pushed onto `out`,
   *  they join Dot's `must` set (GuideView.wants, dotGuidePerch.ts placeBubble), so her card never covers them (ENG-CAM39 job 15) */
  guideWants?(out: Array<{ x0: number; y0: number; x1: number; y1: number }>): void;
  /** the boxes (world px) of whom he must SEE now, wherever they are: the goal's sign, where it hangs over one, goes all but away till it is past (hud/seeThrough.ts; the hearts, the lives and the Menu stay). ENG-W6LIGHTS */
  mustSee?(out: Array<{ x0: number; y0: number; x1: number; y1: number }>): void;
  /** (ENG-W6BASKET) where Dot hovers while her card is up (world px); undefined: beside him, as everywhere */
  guideStand?(): { x: number; y: number } | undefined;
  /** the side of the screen that is emptiest for Dot's card (GuardianCast.corner) */
  guideCorner?(): 'left' | 'right' | undefined;
  /** (ENG-W6BASKET) whose face, and whose open words, Dot herself keeps off (world px boxes; GuideView.faces) */
  guideFaces?(out: Array<{ x0: number; y0: number; x1: number; y1: number }>): void;
  /** the boxes (world px) of what this piece has LIVE now that may cost him, and its warning (GuideView.dangers): no card is put on one, and one that comes
   *  under a card moves it (rings on the water and what comes up in them, pieces/ringsPiece.ts, ENG-W6A) */
  /**
   * he was put back from world x: is it this piece's doing, or its water he fell in? Then Dot's help after a few put-backs there (helpRung.ts) is this
   * line, about IT, and never a jump's (ENG-W6A: "Jump, then flick up again in the air!" for a spear). `k`: what they are counted at; `past`: where along
   * the way he is past it. Null: not its doing
   */
  helpFor?(x: number): { k: string; text: string; past: number } | null;
  guideDangers?(out: Array<{ x0: number; y0: number; x1: number; y1: number }>): void;
  /** what Dot reads of the light this frame (3-4's hum, dotLight.ts): a piece that makes her light writes `out` (on: true); others leave it */
  dotLight?(host: PieceHost, out: import('./dotLight.ts').DotLight): void;
  /** it helps who gets nowhere by itself, and to go to and fro is how it is played: the guide's back-and-forth watch ("Try over here.") keeps quiet on its stage */
  readonly helps?: true;
  /** (ENG-W6HERD) no dark edge round the picture on its stage: who matters is high up or far out in it, and must not lose light there (scenery.ts drawVignette) */
  readonly evenLight?: true;
  /** (ENG-W6HERD) no leaf strands swaying before the picture's top edge on its stage: they hang there as a climb does (life.ts renderSwayLeaves) */
  readonly noStrands?: true;
  /** on a stage that ends by itself (GeneratedStage.endsSelf): it ends now, where he stands. The engine then does all that a touched door does */
  ends?(): boolean;
  /**
   * HOW FULL THE MUSIC IS while this piece has a say in it, asked again and again: `full` 1 as ever, less and it gets thinner (the drums go, then the figures, the bass, the chords), 0 the tune alone
   * (adaptive.ts); `lullaby`: the stage's piece gives way to Meeca's lullaby. null: nothing to say. Said no more, or the stage left or begun again, and the whole music is back (ENG-W6LIGHTS)
   */
  music?(): { full: number; lullaby?: boolean } | null;
  /** WHAT THE THIRD STAR IS FOR on a level with no clock behind it (stagePlan.ts StageSpec.untimed): has he done it? Something the level can give, asked as it ends. A piece that has nothing of the kind
   *  leaves it out (ENG-W6MUD, the lead 12-25) */
  readonly star?: boolean;
  /** the level's own ending is playing: the HUD steps aside (hearts, sign, all of it) till it is over */
  ending?(): boolean;
  /** Dot is out in the stage itself, drawn by this piece: no second one by him (GuideView.dotOut) */
  dotOut?(): boolean;
  /** what it asked of him is done and it shows him the way out of here: no tip about anything else in the place opens now, for he is leaving it (engine.ts, the fern's; the lead, 12-26) */
  lettingOut?(): boolean;
  /** how far he is, 0 to 1, for the bar at the top, where his place cannot say it (halls one beside the other, entered by doors); unset: the travel mode's */
  far?(): number;
  /** how far the door has its light, 0 to 1, where this piece gives it that: a dark one has little glow about it and no "Touch the door!" on it [ENG-W5T] */
  doorLit?(): number;
  /** he has reached the open exit (the door's own moment begins): a piece's exit moment starts here */
  exit?(host: PieceHost): void;
  /** it says the level's own door words itself (they stand as long as its exit moment): the engine floats none (ENG-W6BASKET) */
  readonly saysDoor?: boolean;
  /** its flags light up without a word: somebody is speaking there (ENG-W6BASKET) */
  readonly hushFlags?: boolean;
  /** nobody may be woken here: at the door he does not cheer, he waves, his mouth shut; and the door does not chime, `exit` says what is heard (ENG-SWIM: pieces/swoopPiece.ts) */
  readonly softly?: true;
  /** a tap during the exit's moment: a piece's exit moment ends now, at its end state */
  skip?(): void;
  /** its exit moment is still playing: the clear card waits for it (each piece bounds its own; a tap ends it, `skip`) */
  exitHolds?(): boolean;
  /** the open door does not call him yet ("Touch the door!"): somebody he brings is still on the way; or the piece says it itself (sanctuaryDoor.ts drawDoorCall) */
  exitWaits?(): boolean;
  /** (ENG-W6MUD) in its level only the level's own words are said: none of the game's general lines (first lessons, the stuck helpers, the goal), whatever part of the code says them. Help and stories go out as ever (ownWords.ts) */
  readonly ownWords?: true;
  /**
   * its exit moment PLACES him this step (a played ending: 4-7's last lip, pieces/edgeExitPiece.ts), after the engine's own step: true while
   * it does. While any piece carries him no life is lost and no fall sets him back (the engine, carryPieces)
   */
  carry?(host: PieceHost): boolean;
  /** (DIRECT-59) it PLACES him this step, in play, after the engine's own step (7-9's halls keep him on the piece that rides): true while he is wholly its own, and no life is lost */
  places?(host: PieceHost): boolean;
  /** it wants his flicks as the fingers make them (PieceHost.flick), whichever thumb it is */
  readonly wantsFlicks?: boolean;
  /** it has a use for a tug down (PieceHost.tug) */
  readonly wantsTugs?: boolean;
  /** [ENG-W6LIGHTS] it is ROCK to him from below and from the side: asked each step once he has moved and before the floors are read (where a run's rock holds him too, mossBody.ts), it puts him
   *  out of itself: his x, y, vx, vy (pieces/ceilingPiece.ts) */
  rock?(host: PieceHost): void;
  /** [ENG-W6LIGHTS] this stage is ONE picture: the whole box in view, both ways up, and the view never moves (oneScreen.ts; pieces/nightTreePiece.ts) */
  readonly oneScreen?: FocusBox;
  /** while a piece carries him: it lays the picture's top left corner (world px) after the view has eased on, or leaves it (ENG-W6LEAF: pieces/greatBirdPiece.ts) */
  layView?(host: PieceHost, cam: { x: number; y: number }): void;
  /** a stage that shows more of the world than usual (its `view`) comes in to every level's own nearness while he goes on foot: 0 its own wide view, 1 the usual (ENG-SWIM: pieces/swoopPiece.ts) */
  comesIn?(): number;
  /** while it carries him through open air: how far the painted backdrop is let down to the bottom of the view (0..1, scenery.ts letBackdropDown) (ENG-W6LEAF) */
  backdropLow?(host: PieceHost): number;
  /**
   * draws HIM this frame in a pose of this piece's own (4-7's moss: his painted slide frames turned to the slope, pieces/mossPiece.ts), in
   * place of the standard hero: true when it drew him. Asked where the engine draws him, after a kit's own poses; the first piece that
   * draws him wins
   */
  drawHero?(ctx: CanvasRenderingContext2D, host: PieceHost): boolean;
  /** his tap is this piece's, not a punch (8-9: his voice): called once for each, when it is sure that the finger did not go on to be a flick; no arm goes up and he runs on. Every other blow is no blow either */
  takesTap?(want: 'punch' | 'kick' | 'mega'): void;
  /** (DIRECT-64) the country goes by while he is carried and the view stands: so far till now (px); every layer of the painted backdrop drifts by its own share of it. Unset: 0 (guardian.ts GuardianCast.drifts) */
  drifts?(): number;
  /** the same tap, the moment the finger comes down (S-1: a bite must be quick): `takesTap` still follows, or, if the finger went on to be a flick, `tapUndone`: then it never was */
  tapBegins?(want: 'punch' | 'kick' | 'mega'): void;
  tapUndone?(): void;
  /** he is held where he is this step: no thumb of his moves him (the engine takes what is held for the frame, and gives it back) */
  holdsHim?(): boolean;
  /** while this piece places him (`places`) he still takes what he comes by: his own flight, in play, and no played ending (8-3, ENG-W5E). Unset: he takes nothing while he is placed */
  picks?(): boolean;
  /** it has the whole picture dark this frame (a way through a door): nothing under it is seen, and the ground of the place he comes to is painted a few squares a frame */
  allDark?(): boolean;
  /** what this piece adds to the stage's report as it ends (badges.ts StageStats), or nothing */
  stats?(): Partial<StageStats> | undefined;
}

/** a kind of piece: reads the stage's data and starts its piece, or none when the stage lays none of it */
export interface PieceKind {
  readonly id: string;
  start(stage: GeneratedStage, host: PieceHost): StagePiece | null;
  /** after the first, one more for each further thing of its kind that lives by itself (ENG-W7DIG: 7-6's three halls) */
  more?(stage: GeneratedStage, host: PieceHost): readonly StagePiece[];
  /** the stage's platforms whose rock under them this kind paints itself, its own floor (the rest nook under its roof): each is marked
   *  `lipOnly` as the pieces start, so a shelf painter draws only its lip over the piece's painting, never a slab pasted on it */
  paintsUnder?(stage: GeneratedStage): readonly Platform[];
}
