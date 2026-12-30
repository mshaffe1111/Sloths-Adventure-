export type GameScreen =
  | 'title'
  | 'world_map'
  /** Pokey's satchel: the hub for finds, medals, the journal, every scene and the creatures (Satchel.tsx) */
  | 'satchel'
  | 'story_cutscene'
  | 'playing'
  | 'paused'
  | 'victory'
  | 'game_over'
  | 'boss_intro'
  | 'story_ending'
  | 'world_story'
  /** the scene halfway through a world: Dot and a note from Meeca (once) */
  | 'world_mid'
  /** the scene at the guardian's door after a world's ninth stage (World 10: the fortress gate, once) */
  | 'world_gate'
  /** a short scene after the ending (the stopwatch, if it was found) */
  | 'ending_tag'
  | 'boss_defeat'
  | 'ending_story'
  /** a remembered scene (a flashback between worlds, or one replayed from the Library) */
  | 'memory';

export type ObjectiveType =
  | 'sprint'       // Canopy Sprint (Reach exit totem)
  | 'harvest'      // Berry Harvest / Botanical Bloom (Collect X Flowers & Leaves)
  | 'purge'        // Predator Purge (Defeat X Predators)
  | 'ascent'       // Treetop Ascent (Vertical climbing challenge)
  | 'stealth'      // Stealth Thicket (Survive aerial Eagle ambushes)
  | 'vine_runner'  // Vine Runner / Tarzan Swinger (Swing across giant chasms)
  | 'relic_hunt'   // Relic Hunt (Find 3 hidden Jungle Idols)
  | 'rescue'       // Canopy Rescue (Free trapped jungle critters)
  | 'gauntlet'     // Gauntlet Branch (High-density combat & platforming)
  | 'boss_lair';   // Stage Boss Lair (Hardcoded Boss with story)

export type EnemyType =
  | 'snake'        // Tree Snake / Emerald Boa
  | 'eagle'        // Harpy Eagle / Hawk
  | 'ocelot'       // Ocelot
  | 'pangolinMum'  // 3-9's pangolin mum: rolls her lane (predators/world3.ts PANGOLIN_MUM; pangolinArt.ts, a stand-in)
  | 'turtle'       // Snapping turtle (World 2's river snappers): hides in its shell from the front, kick the shell to send it sliding
  | 'jaguar'       // Jaguar: crouch, leap, land (the big sloth predator)
  | 'oldThorn'     // the Old Thorn (3-5): a great vine's head on its own roof rail (predators/rail.ts)
  | 'boa'          // Boa constrictor: coiled ambusher with a long strike
  | 'caiman'       // Spectacled caiman: slow armoured lunger
  | 'tayra'        // Tayra: fast low dasher
  | 'harpy'        // Night Harpy: crouches, slides, then leaps and stomps (the ground shakes)
  | 'frog'         // Poison Dart Frog
  | 'spider'       // Canopy Tarantula
  | 'ant_hazard'   // Marching Army Ants
  | 'boss';        // Hardcoded Stage Boss

export interface WorldPalette {
  skyTop: string;
  skyBottom: string;
  sunbeamColor: string;
  distantMountain: string;
  canopyFar: string;
  canopyMid: string;
  trunkColor: string;
  foliageColor: string;
  foliageHighlight: string;
  flowerColor: string;
  fogColor: string;
  waterColor: string;
}

export interface WorldInfo {
  id: number;
  name: string;
  subtitle: string;
  theme: string;
  palette: WorldPalette;
  bossName: string;
  bossTitle: string;
  bossQuote: string;
  /** its guardian's level, where nobody is to be fought: what it asks, on its card and on the map */
  lair?: { goalWords: string; description: string; /** no clock behind it either (LevelConfig.untimed) */ untimed?: true };
  ambientType: 'gentle_breeze' | 'river_flow' | 'deep_cave' | 'waterfall' | 'tropical_birds' | 'swamp_croaks' | 'ancient_echo' | 'twilight_crickets' | 'volcanic_hum' | 'thunderstorm';
}

/** a stage's own word on the map, and one of the painted icons (components/icons/PaintedIcon.tsx PAINTED_NAMES; mapWord.test.ts holds it to them) */
export interface MapWord { word: string; icon: string }

export interface LevelConfig {
  worldIndex: number; // 1-10
  miniIndex: number;  // 1-10
  id: string;         // e.g. "1-1"
  /** (gen2) an earlier stage's lesson taught the double jump, so this stage's checks count it (levelCheck.ts doubleAllowed); set only by
   *  pipeline.ts planBudget from the world's `lessons`, and only where the old rule (mission 6 on) does not already count it */
  doubleTaught?: true;
  /** the goal's count is the stage's design (stagePlan.ts StageSpec.count, R-165.336): `targetCount` is that count, and gen2 lays the
   *  stage's own sockets' animals, no top-up (pipeline.ts fightsForGoal). Data: no engine line names a stage */
  countSet?: true;
  name: string;
  objectiveType: ObjectiveType;
  /** what its card asks for in the level's own words, after "This stage:", where it is not the shrine ("all four through the hall") */
  goalWords?: string;
  /** no clock behind it (stagePlan.ts StageSpec.untimed), so the map names no best time either: nobody is told to hurry through a quiet level (the lead, 12-25) */
  untimed?: true;
  /** what the map says beside its number, where the word of its kind would be untrue ("Sprint" on a level nobody runs in): the kind goes on choosing the music and the door (the lead, 12-25) */
  map?: MapWord;
  /** (ENG-W6HERD) no trail in the HUD: nothing here is walked along to its end, the level shows itself how far he is */
  noTrail?: true;
  targetCount: number;
  timeLimit: number;  // seconds (0 = no limit)
  levelWidth: number;
  levelHeight: number;
  description: string;
  unlocked: boolean;
  completed: boolean;
  stars: number;       // 0-3
  highScore: number;
  bestTime: number;
  /** a hidden bonus level that is not part of the 100 (see secret.ts) */
  secret?: 'thornbark';
  /** the stage ends at the next one's door (4-9's climb ends at her door, the guardian's line said there, once): cleared, it goes straight on
   *  into the next stage, by that stage's own story before it, with no victory card between (screenFlow.ts straightOnTo) */
  straightOn?: true;
  /** which way the route leads (stageModes.ts); unset is 'right'. The engine reads travel only from here */
  travel?: import('./stageKit.types.ts').Travel;
}

export interface PlayerState {
  /** on a moss run (mossSlide.ts): the slope's angle under him (radians, y down); unset off the moss */
  sliding?: number;
  /** thrown into the air off the moss by a lip or a crest (engine.ts mossFrame), not by his own jump: until he lands, catches on or opens
   *  the leaf (drawn in the painted flung frame, pieces/mossPiece.ts) */
  flung?: boolean;
  /** down for a moment after losing a life (engine.ts lifeLost): drawn in his knocked-out pose (AN-1) */
  downed?: boolean;
  /** standing still right at the end of a ledge, facing out over it this way (1 its right end, -1 its left; engine.ts edgeOffset) */
  teeter?: -1 | 0 | 1;
  /** where he is drawn, px from where he stands: a step back from a ledge's end while he stands at it (engine.ts edgeOffset) */
  drawDx?: number;
  /** he hangs by his hands from a stem that leans this far (radians; a piece holds him there: pieces/dreamPiece.ts), drawn as on a vine */
  grips?: number;
  /** ... and yawns as he hangs there, so far through it (0 to 1; heroClips.ts yawnFrame) */
  yawns?: number;
  /** no ground shadow under him this frame (World 5: on a trolley's seat, narrower than the shadow: w5Play.ts) */
  noShadow?: boolean;
  /** the level top he stands on, when his shadow is to keep to it (World 5; polish.ts topRun, set by engine.ts as he is drawn) */
  shadowRun?: { x0: number; x1: number };
  /** standing still at a ledge's end, stepping back from it or settled there, the drop this way (1 its right end, -1 its left; 0 not at
   * one): the step-back and teeter clips play while he faces it (heroClips.ts) */
  edgeSide?: -1 | 0 | 1;
  /** leaning into a log that moves (the push clip, heroClips.ts) */
  pushing?: boolean;
  /** game time he reached the exit, while the cheer plays before the stage clears (heroClips.ts) */
  cheerAt?: number;
  /** ... and he waves instead, without a sound (StagePiece.softly) */
  cheerSoft?: true;
  /** World 5's soft ground on him (w5Play.ts, w5Kit.ts SOFT): his droop step (0 eyes open .. 3 heaviest) and a seat's hold (sinking in,
   *  held, popping off), for his sleepy frames (heroStandard.ts stdPick). Unset: nothing soft on him */
  sleepy?: { droop: 0 | 1 | 2 | 3; seat: 'sink' | 'held' | 'pop' | null };
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  facing: 1 | -1;
  grounded: boolean;
  climbing: boolean;
  /** on a draped pair of strands (Vine.pair): the gap between them while he climbs it, else 0 or unset (heroClips.ts: longer pulls,
   *  a sway from strand to strand) */
  climbPair?: number;
  climbingVineId?: number;
  /** on a climbable net (net.ts; `climbing` is true too): its id, seconds he has held still on it, and how far he has climbed on it
   *  (px, up, down or across: the climb clip's cycle runs on it, heroClips.ts climbU, so a climb across animates as a climb up does) */
  netId?: number;
  netStill?: number;
  netTravel?: number;
  isVineSwinging?: boolean;
  /** hanging from a rope (shimmy) */
  hanging?: boolean;
  /** swimming in calm water (swim.ts): the water's top, how far under he has dived (0..1), and seconds into his first swim's moment */
  /** (`open`, in open water (swim.ts SwimFeel, openWater.ts): how far through this stroke he is (0..1; unset: gliding), how far over onto
   *  his back he has turned (0..1), and whether he is kicking up) */
  swim?: { surfaceY: number; under: number; first?: number; open?: { stroke?: number; back: number; kick: boolean } };
  /** leapt out of open water: seconds since, until he is down, holds on, jumps again or is back in it (openWaterPiece.ts draws him over it) */
  leapt?: number;
  /** he holds a side of the hall he dug (dugHall.ts, ENG-W6LIGHTS): how */
  dugHold?: import('./dugHall.ts').DugHold;
  /** going round a marked root (clawRoot.ts): how far through that turn he is, 0..1 (for the drawing only: pieces/clawRootPiece.ts); unset: he is not */
  clawTurn?: number;
  /** [ENG-W9FIRE] he is going round a branch a tap flips him on: the fire on the side he leaves no longer has him, that on the other only once he is there (Fires, firePiece.ts) */
  clawSafe?: boolean;
  /** hanging under a marked root (clawRoot.ts): how long he has hung STILL (s), 0 while he creeps; unset: he hangs under none, or is still going round it */
  clawStill?: number;
  /** how far the rope is drawn giving under him at his hands (world units, for the drawing only: ropeArt.ts ropeDip, heroRope.ts) */
  hangDip?: number;
  swingVineId?: number;
  swingAngle?: number;          // in radians (-1.2 to 1.2)
  swingAngularVelocity?: number; // rad/s
  swingLength?: number;         // distance from vine top anchor
  ducking: boolean;
  punching: boolean;
  punchTimer: number;
  kicking: boolean;
  kickTimer: number;
  attackType: 'none' | 'punch' | 'kick' | 'mega';
  /** fight: which move is playing (jab, cross, hook, mega, kick, airKick) and how far through it (0..1), for the drawing */
  attackMove?: string;
  attackU?: number;
  /** fight: how far the claw or foot is pulled back (0..1) and thrust out (0..1) right now, for the drawing */
  swingCock?: number;
  swingReach?: number;
  /** falling with down held: a stomp dive (for the drawing only) */
  diving?: boolean;
  /** a bounce off an animal's head or a mushroom: which kind, and seconds since (for the drawing only) */
  bounce?: { kind: 'stomp' | 'big' | 'spring'; t: number };
  punchType: 'normal' | 'mega';
  jumpsLeft: number; // 2 for double jump capability
  isDoubleJumping: boolean;
  somersaultAngle: number;
  megaCharge: number; // 0 to 1
  hp: number;
  maxHp: number;
  fruitsCollected: number;
  relicsFound: number;
  crittersRescued: number;
  enemiesDefeated: number;
  invincibleTimer: number;
  walkCycle: number;
  squashX: number;
  squashY: number;
  targetScaleX: number;
  targetScaleY: number;
  activePowerUp?: 'speed' | 'invincible' | 'magnet' | null;
  powerUpTimer?: number;
  maxPowerUpTimer?: number;
}

export interface Enemy {
  /** not there on Easy: its section says so (gen2 Socket.easy `out`; easyMode.ts takes it out) */
  outOnEasy?: true;
  id: number;
  type: EnemyType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  /** how wide its drawing is, when that is wider than its body (World 5's jumping spider, legs out): a strike can land across it */
  hitW?: number;
  /** landing on it from above beats it, though its kind cannot be stomped elsewhere (World 5's jumping spider on the ground) */
  stompable?: boolean;
  hp: number;
  maxHp: number;
  facing: 1 | -1;
  patrolMinX: number;
  patrolMaxX: number;
  attackCooldown: number;
  telegraphTimer: number;
  isAttacking: boolean;
  animTimer: number;
  hitFlashTimer: number;
  defeated: boolean;
  /** summoned by a guardian in its fight: not a predator beaten for the records, and freed when the guardian falls */
  minion?: boolean;
  koTimer: number;
  behaviorTimer: number;
  /** fight: seconds left staggered (it does nothing while staggered) and how long the stagger was */
  stagger?: number;
  staggerMax?: number;
  /** fight: sideways shove in px/s that wears off quickly */
  knockVx?: number;
  /** fight: 1 right after a hit, fading to 0; the drawing leans and squashes with it */
  recoil?: number;
  recoilDir?: 1 | -1;
  koLanded?: boolean;
  /** an animal of a stage's cast: its creature-kit state (castPlay.ts). The kit steps it, never predatorAI.ts */
  kit?: import('./predators/types.ts').PredatorState;
  /** a cast animal's own cool (s) for the kit (predators Post.cool): a sweeper's calm over ITS stretch (w1Cast.ts eagle rows) */
  kitCool?: number;
  /** a cast sweeper laid with its first pass free (predators Post.free; w1Cast.ts eagle rows) */
  kitFree?: boolean;
  /** a cast sweeper perched on a snag at its x (predators Post.perched; w1Cast.ts eagleOver): its body stays, its gaze sweeps */
  kitPerch?: boolean;
  /** a cast sweeper that calls only this many passes, then rests on its post for good (predators Post.passes; gen2/stillFork.ts lays 1:
   *  the still fork's one pass, 1-8 NEW 7) */
  kitPasses?: number;
  /** a cast sweeper's glance dials for its stretch (predators Post.glance; the still row's, w1Cast.ts eagleOver), or false: it never glances */
  kitGlance?: import('./predators/types.ts').Glance | false;
  /** a cast animal that KEEPS a stage clock (ENG-25; 2-5.md NEW 2: the snapper on its stones' bar, gen2/worlds/w2Cast.ts): the kit runs it
   *  as an `onBeat` kind, its tell only on the clock's 'warn' and its act only on its 'on' (castPlay.ts hands it the clock's read) */
  kitBeat?: import('./beat.ts').OnBeat;
  /** a cast animal laid UNDER A WANT (the want kit, wants/types.ts WantRow.id; direct/lay.ts `wants`): it is helped, never beaten. Its
   *  want met is the only way that ends it (ways.ts underWant), into the calm (Outcome 'calmed') */
  kitWant?: string;
  /** a ROOF-RAIL hunter's rail (predators/rail.ts; direct/lay.ts `rails`): the points of the roof path its head moves along and never leaves */
  kitRail?: ReadonlyArray<{ x: number; y: number }>;
  /** a cast animal leaving for good, 0..1 through its glide away (castPlay.ts): the art fades and flattens it */
  glide?: number;
  /** a snake that starts asleep (protoStage.ts 1-3): it lies still until Pokey comes close, so the first one is a free punch */
  asleep?: boolean;
  /** seconds left of the drowsy moment just after it woke (the waking head shows) */
  wakeT?: number;
  /** fight: how a defeated animal leaves (launch velocity, spin and how long it stays on screen) */
  koVx?: number;
  koVy?: number;
  koSpin?: number;
  koLife?: number;
  koAngle?: number;
  /** fight: the swing that last hit it, so one swing never hits twice */
  lastSwing?: number;
  diveAngle?: number;
  swoopPhase?: 'patrol' | 'telegraph' | 'swoop' | 'hover' | 'ascend';
  hoverTimer?: number;
  /** the harpy's dive in progress (see harpyDive.ts) */
  dive?: import('./harpyDive.ts').DiveState;
  /** cruising altitude for fliers (eagles return here after a swoop) */
  homeY?: number;
  /** predator AI: current move (patrol, alert, windup, leap, strike, bite, recover) and seconds spent in it */
  state?: string;
  stateT?: number;
  /** predator AI: world y of the enemy's own origin while standing (leaps and lunges return to it) */
  groundY?: number;
  /** a river snapper's shell, kicked: which way it slides (predatorAI.ts) */
  slideDir?: 1 | -1;
  /** 2-9: a snapper of the river king's guard: stands upright with a spear, jabs further, blocks a blow to the front instead of hiding,
   *  and is staggered back by a kick (it shares the snapper's brain, predatorAI.ts) */
  royal?: boolean;
  /** a POSTED sentry (ENG-29-e G2; 2-9's royal guard on the barge's landing): he holds his ground while calm, facing this way (the
   *  water he guards, set where he is laid: gen2 pipeline.ts fillSockets), never patrolling; he still turns to a sloth he notices and
   *  fights where he stands (enemyBrain.ts patrolWalk) */
  post?: 1 | -1;
  /** no foe of the stage's goal: never in the goal's count (goals.ts goalCounts), and beating him moves no count (engine.ts), so the
   *  sealed exit and the HUD's counter read only the foes the goal names ("Chase off 5 snappers" stays true with the guard posted) */
  uncounted?: true;
  /** drawn as another creature than its kind: World 7's Stone Sentry fights as a prowler (an ocelot's brain, score and checks) and only
   *  looks like a sentry (sentrySprite.ts) */
  look?: 'sentry';
  /** a snapper listening to the puzzle kit's noise (noise.ts): where the noise is; it walks there along its ground and notices nobody */
  lureX?: number;
  /** predator AI: where it started this move, and where it is going */
  fromX?: number;
  toX?: number;
  /** predator AI: normal patrol speed (px/s), so a dash or leap can end by restoring it */
  speed?: number;
  /** enemy brain: seconds it stays locked on to the player (> 0 = it has noticed him and is hunting) */
  alertT?: number;
  /** enemy brain: how far it may run while hunting (a hunter can chase past its patrol patch, but never off the ground) */
  huntMinX?: number;
  huntMaxX?: number;
  /** enemy brain: the hard edges of the ground it stands on; it can never be placed past them */
  edgeMinX?: number;
  edgeMaxX?: number;
  /** drawing only: true world position when the draw call is made in a translated frame (boss props) */
  wx?: number;
  wy?: number;
  /** drawing only: separates a boss's rig from a regular enemy with the same id */
  rigKey?: string;
  /** drawing only: the draw call is scaled up by this much (bosses), so the rig can keep feet planted on screen */
  rigScale?: number;
  /** drawing only: extra art drawn in the head's own frame (crowns, horns) so it follows the head */
  headDeco?: (ctx: CanvasRenderingContext2D) => void;
}

export interface BossEntity extends Enemy {
  phase: number;
  phaseMax: number;
  specialAttackTimer: number;
  shieldActive: boolean;
  dialogueIntro: string;
  /** the move-by-move brain (bossAI.ts) */
  ai?: import('./bossAI.ts').BossBrain;
}

export interface Platform {
  /** a gate that lies shut under the stone over it (faceStone.ts, greatDoor.ts): a jump that falls a little short of its top is not nudged on to it, or he stood in that stone */
  shuts?: true;
  /** the laid section's uid and the piece's key it came from (`s4:gate`; gen2 pipeline): what a stage's own finish finds it by */
  tag?: string;
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'solid' | 'fragile' | 'bouncy' | 'moving' | 'drift';
  fragileTimer?: number;
  /** ENG-W5D: a bouncy platform's own throw (px/s up), where it is not the plain bounce: `throwV` one its piece proves every player gets
   *  (LET IT BREAK's big jelly, w5Feast.ts dropFaults: the level check climbs by it); `swellV` one only a well-timed hop gets (a jelly's
   *  swell: it may take a pickup, never the way on) */
  throwV?: number;
  /** (ENG-W6LEAF) the level check's alone (climbView.ts): it throws him this far up (px), with no second jump on the way */
  throwUp?: number;
  swellV?: number;
  /** World 7 ruin tiles: seconds the tile holds once stepped on (instead of the usual 1.1) */
  crumbleAfter?: number;
  /** a creaking limb (1-4 on, the mixer's creaky boughs; World 1's own branch art): seconds it holds once stepped on (instead of the usual
   *  1.1); unlike crumbleAfter it keeps the branch's look (the notch and the shake), not World 7's tiles */
  creak?: number;
  /** how long a crumbling platform holds once he lands on it (seconds; the engine's 1.1 when absent): the hold ONLY, with no look of its
   *  own (crumbleAfter is World 7's ruin tile and creak World 1's branch; both carry their look). A direct level's Floor.crumbleAfter
   *  (direct/lay.ts) is laid here */
  hold?: number;
  /** QUIET ground (moss; ENG-NOISE, 3-5.md): a landing on it makes no noise however far he fell (heroNoise.ts landingNoise reads it).
   *  Play only: its look is the piece's own art, never this field (World 1's 'moss_stone' style is a look, and it is not quiet) */
  quiet?: boolean;
  /** SOFT ground (World 5's rule, w5Kit.ts SOFT): a cushion, a moss bed: his eyes droop on it, and stopped on it he sits, held in silk
   *  until he wiggles free (w5Play.ts). Play only: its look is the piece's own art */
  soft?: true;
  /** a MOONFLOWER step (3-4, ENG-MOON; moon.ts): solid only while the moon zone's beam has it open (it opens BLOOM s after the band
   *  reaches it, droops after the band leaves, then closes: the engine reads it as broken, and he falls through) */
  moonflower?: true;
  /** SOFT MUD he digs through (softMud.ts, ENG-W6MUD): the way he pushes into its side this step (the engine's wall loop; 0: nobody). Never a place a fall sets him back on */
  mud?: { push: -1 | 0 | 1 | 2; /** pushed by a swimmer this step */ wet?: boolean; /** it fills a hole in a floor */ plug?: boolean; /** a shut wall that hangs from rock: it is a wall up to here (that rock's top), and has no lip: he came up through the rock and over it */ over?: number };
  /** A ROLLER he leans on (roller.ts, ENG-W6HERD): the way his shoulder is to it this step (the engine's wall loop; 0: not) */
  lean?: { push: -1 | 0 | 1 };
  /** the bed of a clear water (openWater.ts, ENG-SWIM): sand lies on it, so nothing that grows on land grows on it (draw only) */
  bed?: true;
  /** [ENG-W6TIDE] a floor a tide comes over (tide.ts): ground like any while the water is out, and no place to put him back on while it is under */
  tide?: 'out' | 'under';
  /** a wall of root bars (fireflies.ts layBars): its top is over his reach, so nothing there may tell him to stand on it */
  bars?: true;
  /** drawn as bare bark: the branch picture without its bromeliad and moss (draw only) */
  bare?: boolean;
  /** a painted piece draws the rock under this shelf itself (its own floor: the rest nook under its roof): the shelf painter draws its
   *  lip only, no body of soil (lipShelf.ts; set as the pieces start, from PieceKind.paintsUnder; draw only) */
  lipOnly?: true;
  /** the branch picture drawn this much thicker or thinner (0.8-1.3; draw only, the walkable top is unchanged) */
  thick?: number;
  /** draw only: the painted bough cut at these world x (a neighbour's end a hop away: their painted ends overlapped) */
  drawX0?: number;
  drawX1?: number;
  /** a boss ledge that starts cracking (becomes fragile) from this phase of the fight */
  crackFrom?: number;
  broken?: boolean;
  /** a stone that leaves by itself: it goes when he has trodden on it or his friend lets go, and waits again within his reach wherever he comes down (climbStones.ts, twoWays.ts); 'home': it goes too, but only ever comes back where it was (a fork's wrong one): no hold to count on. Set only in the
   *  level check's view of a stage (climbView.ts, waysCheck.ts), for its walk-under rule */
  leaves?: true | 'home';
  /** what flies up as it breaks is drawn by its own piece (a cookie's crumbs, w5FeastLook.ts): the engine throws no earth there */
  ownCrumbs?: true;
  /** it gets up and flies when its time is out (a paper bird, strokeBirds.ts): wings are heard, no crumbling */
  flies?: true;
  /** a broken crumbling platform grows back at this game time (engine.ts), so nothing that breaks can ever be needed to finish */
  regrowAt?: number;
  moveRange?: number;
  moveSpeed?: number;
  baseX?: number;
  swayOffset?: number;
  /** 'drift' platforms: a log carried across a river (see river.ts) */
  drift?: import('./river.ts').DriftInfo;
  /** it takes him over, one way, while he stands on it (a trolley on its rail), said by the piece that moves it: the view shows the way over (cameraFollow.ts
   *  RIDE_CAM) */
  over?: true;
  /** 'roost_branch': World 8's painted roost branch as the bough (8-1's roost loft, batArt.ts drawRoostBough).
   *  'fungus_shelf': a bracket of the world's fungus, a set piece (World 8's fungus steps and knot perches): its look is never swapped */
  style?: 'branch' | 'log' | 'moss_stone' | 'ruin' | 'canopy_bridge' | 'fungus_shelf' | 'roost_branch';
  /** a hollow log Pokey pushes by walking into it (protoStage.ts): it slides between these x bounds */
  push?: { min: number; max: number };
  /** a section of 1-8's long branch: it falls when the collapse passes (chase.ts), drawn from Matt's long-branch sheet; `chaseTip`: the end */
  chase?: boolean;
  chaseTip?: boolean;
  /** a tree's crown to stand on, high in the canopy (Matt's crown painting: the end of 1-8) */
  crown?: boolean;
  /** World 2: a cluster of lily pads floating on still water (painted from Matt's river sheet, riverArt.ts) */
  lily?: boolean;
  /** a hollow log (World 1, Matt's painted hollowlog-moss / -plain, w1NewArt.ts): the platform is its shell's top (HOLLOW_SHELL tall), the
   *  painted log hanging from it to the floor, its inside clear to walk through: w1NewArt.ts hollowLogSize gives its height and clearance */
  hollow?: 'moss' | 'plain';
  /** a ride on a stage beat (a 'moving' platform: ride.ts; ridePlay.ts moves it by the stage's clock; gen2/rideLay.ts lays it) */
  ride?: import('./ride.ts').Ride;
  /** a sinking pad (ride.ts Pad; pieces/padPiece.ts runs it, gen2/rideLay.ts layPads lays it): a 'moving' platform that never moves, which
   *  sinks by its clock (a weight pad while he stands on it, a beat pad on the stage's beat) and is no floor while it is down */
  pad?: import('./ride.ts').Pad;
  /** a water wheel's bucket (wheel.ts WheelSeat: its wheel, shared by its buckets, and its index; pieces/wheelPiece.ts turns it, gen2/wheelLay.ts
   *  lays it): a 'moving' platform carried round the wheel's rim, level, carrying whoever stands in it */
  wheel?: import('./wheel.ts').WheelSeat;
  /** World 2's rope-and-basket lift (a 'moving' platform that rides up and down: lift.ts) */
  lift?: import('./lift.ts').LiftInfo;
  /** a floor that lifts whoever stands on it out of the ground it rests flush on (a bud's pad, patience.ts): of two floors level under his
   *  feet it is the one he stands on, as a moving one is (lift.ts pickFloor), so it never rises without him */
  rises?: true;
  /** (ENG-W7HEAD) its piece moves him with it itself, his speed too: a jump off it is given none of its move again */
  moves?: true;
  /** (ENG-W7DIG) a block of a dug hall (dugHallPiece.ts): laid anew somewhere else as the hall changes, it was never a floor on the move, and a jump off it that very step keeps nothing of it */
  relaid?: true;
  /** drawn by a painted piece instead of the platform look: the lift's basket, a step of the carved steps, a porch deck (riverArt.ts), World 4's fern bridge, a bud's pad (patience.ts), a pushed boulder and a pool's floating log (w4Play.ts), and World 4's little mossy rocks to hop (`rock`, protoArt drawRockArt), the mailbox post at a porch's dead end in 2-6 (`post`, a knot: `lip`), and 6-8's ledges in World 6's pieces (`stilt`, w6StiltArt.ts), and a direct level's lip rock under a laid lip's picture (`lipRock`, direct/lay.ts lipRocks) */
  art?: 'lift' | 'steps' | 'porch' | 'frond' | 'boulder' | 'poolLog' | 'orchid' | 'kit' | 'rock' | 'post' | 'stilt' | 'hidden' | 'crownLily' | 'snapStone' | 'lipRock' | 'bud' | 'deck' | 'stumps' | 'limb' | 'claw';
  /** (World 7) one of the old court wall's carved stones lies on it (courtStone.ts): looks only */
  /** (World 7, DIRECT-52) an old wall that STANDS ON THE GROUND right under it: its paint ends at that ground's line, not a way down in the earth (w7TempleArt.ts groundUnder). Looks only */
  stands?: true;
  stone?: 'gate' | 'shaft' | 'mass' | 'terrace' /* (ENG-W6MUD: carvedStone.ts) */ | /** (ENG-W6MUD) a doorway's lintel that came down and lies across the way (courtWall.ts) */ 'fallen' | /** (ENG-W6MUD) a wall's end that stops him, 60 wide, from floor to roof (courtWall.ts) */ 'post' | /** (ENG-W6MUD) the bed under a painted channel: nobody sees it, and nothing paints it */ 'sunk' | /** old court wall of any size, laid stone by stone (courtWall.ts) */ 'court';
  /** a piece's own block that IS the level's ground (the feast's tablecloth and cake, w5Feast.ts): a fall may set him back on it (fallPrice.ts), though a
   *  piece draws it (`art` 'kit') */
  ground?: true;
  /** one of the Sky Sovereign's rock pillars in 4-10 (sovereignFight.ts): its index. It is a wall with a top to stand on; it cracks, and broken it is a stump */
  pillar?: number;
  /** a knot of wood standing at the end of a high branch (4-6; a mailbox post on 2-6's porches): a little wall, so he cannot walk off it
   *  into a very long fall */
  lip?: boolean;
  /** a small piece of the ground under 90 tall (a soft pit's low step, or its walls under the banks): painted as the soil like a bank, or
   *  (a wall under a bank) left to that bank's soil, never drawn as a platform (protoArt.ts drawProtoScene, terrain.ts) */
  soil?: boolean;
  /** World 1: a floorless gap beside this bank is a painted drop, a fall, not water (w1Pits.ts: a builder sets it on either bank; the mixer
   *  marks every bank) */
  /** `'hurt'` (gen2): this piece is a hollow's hurt floor (WorldManifest.hurtFloor); the world's painter draws it, the engine never sets
   *  him back on it */
  pit?: 'drop' | 'hurt';
  /** a hurt floor's own look (gen2 WorldManifest.hurtLooks art, e.g. 'w15-creek'); absent, the world's hurt floor (the thorn bed) */
  floorArt?: string;
  /** a catch a builder lays under a gap (the mixer's 'catch' piece): a fall's floor, left with a hop */
  catch?: boolean;
  /** drawn as its own kind, never given another look for variety (platformPlan.ts planThin): a world whose painted kit draws its pieces,
   *  where variety comes from the sections (W1-ART-AUDIT §3.1, Matt's approval 11-05: gen2 World 1) */
  ownLook?: boolean;
  /** (World 5) a floor low between two banks that is there to be landed on: no pit's shade is laid on it (protoArt.ts drawGround) */
  lit?: boolean;
  /** (World 5) a thin bough that hangs by silk threads from over the screen (protoArt.ts): drawn only; 'board' (World 6): old boards
   *  on two lianas from over the screen (pieces/plankPiece.ts draws it, and it gives a little, in the picture only) */
  hung?: boolean | 'board';
  /** THE FLOOR THAT BREAKS: old planks on two ropes (plankWalk.ts; pieces/plankPiece.ts draws and sounds it): a 'fragile' floor in every rule (draw only) */
  planks?: true;
  /** [ENG-W6TIDE] a wreck's wood (hull.ts): no sand and no weed lies on it under water (draw only) */
  hull?: true;
  /** planks, or a hung board, that hang on OLD BROWN ROPE, never on lianas (a leaf means: climb this). A number: tied there (y), to something painted that he can see */
  ropes?: true | number;
  /** A ROOF (roofHold.ts, World 7): stone from below too. Every other block lets him rise up through its underside; this one stops his drawn
   *  head there, and its end stops him in the air */
  roof?: true;
  /** a cracked tile where it fell (crackTile.ts): the stone with a face it lies on, by its platform's id: a foot that never leaves it */
  weighs?: number;
  /** the art director's cut World 1 piece it is drawn as (w1CutArt.ts W1_CUT; gen2 World 1's w1Finish picks it) */
  cut?: string;
}

/**
 * One of the two routes through a two-lane fork (see `chunkFork` in stageGenerator.ts). A fork has a shared platform where it splits, a HIGH lane
 * (branches, pillars, a swing: quick, risky, few flowers and one special reward) and a LOW lane (ground, trench, a hollow: safe, usually longer, animals
 * on patrol, many flowers), and a shared platform where the two meet again. Reversed forks swap the roles: the low lane is a quick hollow and the high lane the long way round.
 */
export interface LaneRoute {
  /** what the lane is made of; it sets how fast it can be travelled and how the lane looks */
  terrain: 'canopy' | 'swing' | 'pillars' | 'trench' | 'hollow';
  /** everything that belongs to this lane and no other: the platforms, vines and ropes of it, and the animals that patrol it */
  platforms: number[];
  vines: number[];
  ropes: number[];
  enemies: number[];
  /** pickups that lie on this lane (flowers and leaves) */
  flowers: number[];
  /** jumps between the lane's own platforms, stair steps on it, and the path walked beyond the straight span (a trench is walked down and back up) */
  hops: number;
  steps: number;
  extraPx: number;
  /** the height of the lane's walking surface where it leaves the shared split platform (px above the split platform's top; negative = below) */
  entryRise: number;
}

export interface LaneFork {
  id: number;
  /** where the lanes part (the right end of the shared split platform) and where they meet (the left end of the shared join platform) */
  x0: number;
  x1: number;
  /** the tops of the shared platforms at each end */
  splitY: number;
  joinY: number;
  /** false: the high lane is the quick one. true: the low lane is a hollow shortcut and the high lane the scenic long way */
  reversed: boolean;
  high: LaneRoute;
  low: LaneRoute;
  /** the one special reward on the high lane (a heart or a power-up) and the bigger cluster of flowers that goes with it */
  reward: { x: number; y: number } | null;
}

export interface TreeStructure {
  id: number;
  x: number;
  groundY: number;
  topY: number;
  trunkWidth: number;
  hasClimbVine: boolean;
  canopyRadius: number;
}

export interface Vine {
  /** it ends in the air, with nothing at its top to land on: the climb stops there, he is never thrown off over it (ENG-W5D) */
  ends?: true;
  /** [ENG-W6HERD] a leap off it toward a ledge beside him is a step on to that ledge, never a flight over it (vineTop.ts stepOff) */
  step?: boolean;
  /** phased to a runner's arrival (1-8 NEW 4; the `s` letter's dial phase: runner): its swing is eased to meet him at a full run off its
   *  lip, so he catches it in stride (runnerLiana.ts, pieces/runnerLianaPiece.ts). Unset: its plain self-swing */
  runner?: boolean;
  /** thick with Spanish moss (1-7 NEW 6): holding it is cover from a cast watcher wherever it swings (castPlay.ts, stillness.ts Cover.rope) */
  mossy?: boolean;
  /** the laid section's uid and the piece's key it came from (`s4:f2`; gen2 pipeline): what a stage's own finish finds it by */
  tag?: string;
  id: number;
  x: number;
  topY: number;
  bottomY: number;
  swaySpeed: number;
  swayPhase: number;
  vineType?: 'tree_climb' | 'swing_liana';
  /** a SOLDIERS' HANGING LINE (World 4, 4-4; direct/lay.ts LianaRow.line): a swing liana drawn as a rope hung from a pulley. Its swing is a
   *  liana's; a 'line' rope (Rope.look) is caught falling from it (engine.ts updateRope, lineHeld) */
  line?: true;
  treeId?: number;
  isSwingingVine?: boolean;
  /** where its swing has it now (radians; the engine sets it every frame from the vines' clock: physics.ts vineAngle) */
  swingAngle?: number;
  /** its own swing (physics.ts, the self-swing): radians either side (0 hangs still), seconds there and back, share of a period at clock 0 */
  swingAmp?: number;
  swingPeriod?: number;
  swingPhase?: number;
  /** a liana's grip dial (gen2 LianaSwing.grip, levelCheck gripsOf): the level check flies him climbing to that hold before he lets go,
   *  with the double jump where the stage allows it; absent, only where a running jump catches it (every liana laid before the dial) */
  grip?: 'low' | 'high';
  /** a vine snake that rides this liana's grip line on the stage's clock (vineSnake.ts; pieces/vineSnakePiece.ts runs it): 1-6.md NEW 2 */
  snake?: import('./vineSnake.ts').VineSnake;
  /** a climbing vine hanging down a cliff (4-8's knotted vines), not a tree's trunk: its stage draws it (w4Play.ts), not the kapok art */
  rope?: boolean;
  /** a silk line in World 5 (w5Kit.ts silkLine): it swings like a liana and is drawn as shining silk (terrain.ts) */
  silk?: boolean;
  /** a climb whose foot is in the air, drawn as a creeper over the end of a ledge: that end's x (hungVine.ts) */
  hung?: number;
  /** World 5: a climb laid with orchids for holds (direct/lay.ts Climb.holds) */
  holds?: true;
  /** (ENG-W5E) a silk line that LETS GO (w5Pads.ts SILK): it holds him a moment, stretches and drops him, and never throws him; never one of
   *  the stage's own vines, so no reach check credits it. `thin`: how near it is to letting go (0..1), drawn */
  slip?: { thin: number };
  /** (ENG-W6LEAF) a ROOF LEAF's vine (roofLeaf.ts): it hangs still, sinks under him, and its piece draws it. `holds`: it keeps him (its leaf is still opening, or
   *  the pull together is on): a flick is a tug, never a let-go; `tugs`: those since the piece last looked; `go`: he lets go now, a flick it has kept */
  roof?: { holds: boolean; tugs: number; go?: boolean };
  /**
   * a puzzle piece's climb (puzzleKit.ts: a sapling, a silk line, a vine ladder): the kit draws it and says what climbing it does, and
   * the level check leaves it out (a room's own check puts it in when it is there: puzzleCheck.ts)
   */
  kit?: boolean;
  /** not there now (a ladder still rolled up, a sapling bent over): it cannot be grabbed */
/** (7-4: a vine beside a place he jumps about in) taken only by a thumb straight up: a jump with any lean to a side goes past it */
  straight?: true;
  off?: boolean;
  /** `off` now, and a piece of the stage's own turns it on in play (a dark glowworm thread its fuse lights: thread.ts `needsLight`): the
   *  level check counts it as the climb it will be (levelCheck.ts); that the light reaches it is the bots' to prove on the stage */
  wakes?: true;
  /**
   * a climb (`tree_climb`) that is ONE liana draped over a bough, its two ends hanging side by side this many px apart (1-4.md piece 4;
   * `x` is between them): one grab takes both strands, from beside either (vinePair.ts climbReach). Unset: a single climb
   */
  pair?: number;
  /** a climb held out to him (twoBodies.ts: two friends hold it over the palm he stands on): it is taken from this much further beside it (px), so that straight up takes it from anywhere on
   *  what he stands on. Unset: a climb's own reach */
  wide?: number;
  /** how fast a climb is climbed, up or down (px/s; vinePair.ts climbSpeedOf). Unset: CLIMB_SPEED, 220, every single climb */
  climbSpeed?: number;
  /**
   * a climb (`tree_climb`) in a vine field (1-4.md, R-165.177; vineField.ts): a push toward a field vine in reach takes it in the other
   * hand, again lets go of the old one (Matt's rule); one hand slides down, two climb up quicker. `true`: the field's default numbers
   * (vineField.ts FIELD_FEEL), or the piece's own. Unset: a climb as it always was
   */
  field?: true | Partial<import('./vineField.ts').FieldFeel>;
}

/** A rope stretched across a gap. Pokey can hang from it and shimmy along it once he has learned the skill (see rope.ts). */
export interface Rope {
  id: number;
  /** the two ends (x), and the rope's height (y) at its ends */
  x0: number;
  x1: number;
  y: number;
  /** the ground height under each end (the ledges the rope joins) */
  g0: number;
  g1: number;
  /** true when the stage cannot be finished without it (only ever in stages where everyone has the skill) */
  required: boolean;
  /** how it is drawn (only the drawing; it is the same rope to hang on): 'vine', a painted vine tied to the arms of two living trees
   *  (World 1, where nothing is made: castArt.ts vineTile and drawTrunk); unset, World 2's twisted rope between posts (ropeArt.ts);
   *  'line', a SOLDIERS' LINE over the white (World 4, 4-4; direct/lay.ts Beat.lines): also how it holds him. Its end never lets him walk
   *  off (there is no ledge under it), and it is caught falling when he last held a line (engine.ts updateRope, lineHeld) */
  look?: 'vine' | 'root' | 'line';
  /** how fast he creeps along it (px/s; rope.ts ropeSpeed): unset is ROPE_SPEED (120), every rope laid before roots; a root under a cave
   *  roof creeps at ROOT_SPEED (85, Matt's B 'slower and tense', R-165.452). The hand-over-hand cycle is paced by distance (heroRope.ts),
   *  so it slows with it */
  speed?: number;
  /** a winch is working it NOW (pieces/winchPiece.ts, 4-4): its drawn sag at the middle (px). While it is over 0 the rope shakes off whoever
   *  hangs from it and cannot be caught (engine.ts updateRope); 0 or unset, a rope as any other */
  jerk?: number;
  /** a BROKEN soldiers' line (4-4, direct/lay.ts LineRow.broken): it ends short at this end, frayed, with no post (drawing only) */
  broken?: 'left' | 'right';
  /** a soldiers' line's post that STANDS ON GROUND (direct/lay.ts): the top of the ledge under its left / right post. Its painted foot (the
   *  post picture's mist puff) sinks under that grass line and is clipped there (lineArt.ts drawTautLine); a post over the white keeps it */
  stand0?: number;
  stand1?: number;
  /** (ENG-W6HERD) there is no ledge under its ends: he holds on there, as on a soldiers' line; only a jump or Down lets go (a herd's arch, neighbours.ts) */
  held?: true;
  /** (ENG-W6HERD) not to be caught now: he has let go of it onto the back that waited, and is on his way (pieces/neighboursPiece.ts) */
  shut?: boolean;
}

export interface Collectible {
  id: number;
  /** (8-3) it hangs on the way of a throw from hands to hands (troop.ts TroopRow.petals): the reach check of who walks and jumps is not its judge, troopView.ts onAThrow is */
  thrown?: true;
  /** a petal laid on a required hop's arc (petals.ts arcPetals, by the stage's brief): shown and picked like any petal, never counted
   *  by a share goal (goals.ts goalCounts), as a crumbling limb's petal is not: a bonus over the hop, never what the door asks for */
  arc?: true;
  /** the walked path's verdict on a gen2 stage's petal (petals.ts markWalked, ENG-PETAL's model with rule A; the lead's ruling INT-10d
   *  11-15): true where every run passes it, false where a run need not (cleared in the air, stood on only after a miss, past a span's
   *  end). Placement never reads it; the door does: a share goal counts only the petals not marked false (goals.ts goalCounts) */
  walked?: boolean;
  type: 'fruit' | 'flower' | 'leaf' | 'relic' | 'cage' | 'heart' | 'super_heart' | 'powerup_speed' | 'powerup_invincible' | 'powerup_magnet' | 'exit_totem' | 'thorn_gate' | 'find' | 'seed';
  botanicalVariant?: 'orchid' | 'hibiscus' | 'monstera' | 'fern' | 'lotus' | 'cheetah_flower' | 'solar_bloom' | 'nectar_spore';
  x: number;
  y: number;
  collected: boolean;
  bobPhase: number;
  cageHp?: number;
  isLocked?: boolean;
  /** the open door has been touched (he is in it): its "Touch the door!" is no longer drawn (ENG-34L) */
  touched?: boolean;
  /** a slab with a word lies on its lintel, from so far over its floor on (px; litWord.ts slabOver): what the open door calls stands under it */
  under?: number;
  /** he stands on the door's own floor, or took off from it (sanctuaryDoor.ts onDoorFloor): only then does the open door call */
  here?: boolean;
  /** exit_totem: how far it has its light, 0 to 1 (StagePiece.doorLit); unset: all of it */
  lit?: number;
  /** the sanctuary door, sealed, with the new HUD (beta): how many of the goal are still missing (the door shows it) */
  missing?: number;
  /** a relic drawn as one of Meeca's trail marks (the mixer's 1-5 marks goal): her M cut in a slab of bark, glowing; or a petal drawn
   *  as the post (post.ts; 2-7): a letter in a door's slot, a reply on a river step */
  mark?: 'meeca' | 'letter' | 'reply';
  /** her mark's arrow (World 1's finish, gen2/worlds/w1Marks.ts): 'up' where her road climbs next, 'on' along it */
  arrow?: 'up' | 'on';
  /** a story find (note, book or keepsake): which one (see finds.ts) */
  findId?: string;
  /** World 3: one of Grandma's things hidden in a fern (a relic with `hidden`): what it is, for the words when it turns up */
  thing?: string;
  /** a hidden relic laid in a SEARCH FERN (fernPiece.ts, ENG-36F): the fern piece draws it, alike with the wrong ferns */
  searchFern?: true;
  /** a hidden find sits in a Hush Fern and is found by crouching beside it; otherwise it is a Keeper's Bell flower you just touch */
  hidden?: boolean;
  /** [ENG-W6LIGHTS] a find that lies in plain sight, as itself (plainFindArt.ts), where nobody could crouch: in the water, say. Taken at a touch. With `hidden` too: buried in the rock of a hall till he digs it up (dugHall.ts DugFalls.prize): not drawn, not taken */
  plain?: true;
  /** [ENG-W5F] a find's word ("FOUND: ...") rises this much higher (px): where he sits in its ferns it stood across him */
  wordUp?: number;
  /** how far the search has got, 0..1 (hidden finds) */
  search?: number;
  /** a Hush Fern: he is walking by it now, and how many times he has walked past it (Dot's "Hmm, that fern...", DOT-14) */
  fernBy?: boolean;
  fernPasses?: number;
  /** Pokey stands close but is not crouching: draws the hint */
  near?: boolean;
  /**
   * 3-7's "Which fern?" (a hidden relic among ferns that look and rustle alike): no "hold down" over it when he is beside it, so the
   * carved stones in the mushroom's light are what tell the right fern, not walking past it
   */
  riddle?: boolean;
  /**
   * World 2's reed cages: the little one inside (Matt's sheet: a baby capybara, duckling or otter), and when it was freed (game time).
   */
  critter?: 'capy' | 'duck' | 'otter';
  freedAt?: number;
  /** a pickup ON a carrier (a drifting log, a lily pad; ENG-W2b, the lead's sign-off 11:38 AM ET 11-15): the platform it sits on and where
   *  from that platform's left end and top; the engine sets it there every step (ridePickups.ts), so it goes where the platform goes, and
   *  while its log is under a bank it is hidden with it, never drawn or picked up */
  rides?: { id: number; dx: number; dy: number };
  /** a piece of the stage has hold of it (a petal on a sleeper's nose, basketRow.ts NapRow): shown where the piece puts it, not to be picked up or drawn to him until it lets go */
  held?: true;
  /** its piece draws it, lying under something or carried off (pieces/stoneBirdPiece.ts, ENG-W6LEAF); taken as ever */
  own?: true;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
  maxLife: number;
  /**
   * puff: a frame of the painted dust strip (size = its width); flash: the painted hit spark with a brief glow (size = its width);
   * leaf: a painted leaf (green, or warm when `color` is 'warm'); grit: a painted chip of stone (multiplied by `color` unless it is
   * ''); water: a puff of painted spray; splash: the painted splash crown (size = its width); feather: the painted feather; star: a
   * small four-pointed sparkle (the one code-drawn touch)
   */
  type: 'leaf' | 'star' | 'water' | 'feather' | 'puff' | 'flash' | 'grit' | 'splash';
  /** 0..1, fixed for the particle's life: which painted piece, which way it spins */
  seed?: number;
}

export interface FloatingText {
  id: number;
  text: string;
  x: number;
  y: number;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
  /** a thing it is never drawn over (world px): it stands beside it, `side` chosen as it is first drawn */
  off?: { x0: number; x1: number; top: number; side?: -1 | 0 | 1 };
}

export interface Camera {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  zoom: number;
  targetZoom: number;
  trauma: number; // 0 to 1 for screen shake
  viewportWidth: number;
  viewportHeight: number;
}

export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jumpPressed: boolean;
  /**
   * which way the touch flick behind this jump press leaned (-1 left, 1 right), when it leaned 20 degrees or more off straight up
   * (touchGestures.ts); 0 or unset for a straight-up flick, a key or the pad. Letting go of a vine or a trunk leaps that way.
   */
  jumpLean?: -1 | 0 | 1;
  /** … and leaned 35 degrees or more, this way: a standing jump carries him that way (touchGestures.ts slantOf, CT-27) */
  jumpSlant?: -1 | 0 | 1;
  jumpHeld: boolean;
  punchPressed: boolean;
  /** take back a punch pressed a moment ago, if its swing has not struck yet (a touch jab the finger outran, CT-17) */
  punchCancel?: boolean;
  /** … and the punch just pressed may be taken back for this long (s): its swing waits in its wind-up until then */
  punchHold?: number;
  kickPressed: boolean;
  /** which way a touch kick was flicked (-1 left, 1 right, 0 = no preference) */
  kickDir: number;
  megaPunchPressed: boolean;
  layerSwitchPressed: boolean;
  touchJoystickAngle: number | null; // 0..360 deg or null
  touchJoystickMagnitude: number;    // 0..1
  /**
   * a thumb held still on the glass (TouchController.tsx), the hold key (L or Shift), the Pad's punch button or a pad's bumper held down:
   * Meeca's stage carves while it is held (meecaPlay.ts). Unset = not held.
   */
  hold?: boolean;
  /** how far a finger has traced round a circle since the engine last took it (radians: Meeca carves with it, circleTrace.ts) */
  circle?: number;
  /**
   * a finger held still on the glass at Meeca's carving spot (TouchController.tsx): after a few tries that carved nothing, it carves too
   * (meecaPlay.ts HOLD_AFTER_TRIES, the accessible way). Unset = not held.
   */
  touchHold?: boolean;
  /**
   * tries at Meeca's carving that carved nothing, since the engine last took them (TouchController.tsx: a short still tap, or a finger
   * held still, at the carving spot; never a slide, a flick or a circle)
   */
  carveTry?: number;
}

export interface MissionProgress {
  currentCount: number;
  targetCount: number;
  isComplete: boolean;
  elapsedTime: number;
  score: number;
}
