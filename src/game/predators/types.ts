/**
 * predators — the behaviour kit (reference/design/PREDATORS.md): every predator is one small state machine read from data.
 *
 * One rhythm for all of them, so a player can learn any animal by its tell:
 *
 *   rest (its habit: walk a beat, sit at a post, sweep)  ->  hunt (it has him, or a noise)  ->  TELL  ->  act  ->  recover  ->  rest
 *
 * Only 'act' can hurt, and 'act' is only ever entered from a tell that ran its full length (core.ts `stepPredator`, one place).
 * Being beaten is data too: each way that works on a kind names how it ends, and it always ends with the animal stunned, fleeing
 * home, dozing off or chased off. Nothing here is eaten, carried off or killed.
 *
 * Built on the one clock (clock.ts), stillness (stillness.ts `watcherSees`) and noise (heroNoise.ts: a predator IS a `Listener`).
 * Pure: no canvas, no engine, no stage ids, no rolls.
 */
import type { ClockRead } from '../clock.ts';
import type { Listener } from '../heroNoise.ts';

/** the one readable habit a kind has (PREDATORS.md §5, in order of reuse) */
export type Habit =
  | 'patrol' // walks its beat; strikes what comes within reach in front of it
  | 'ambush' // sits at its post, facing both ways; strikes far, then is open for a long time
  | 'stalk' // closes in only while he gives it the chance (he moves, or his back is turned); pounces from close
  | 'charge' // sees him from far off, paws the ground, then runs its line to the end and is winded there
  | 'sweep' // its eye (a shadow, a gaze, a beam) crosses its stretch on a beat; it only gets what it sees
  | 'drop' // waits overhead; comes straight down where he was when the tell began, then has to climb back
  | 'guard' // stands in the way and cannot be hit; strikes only what comes within reach
  | 'seek'; // asleep or pacing until it hears something; goes to the noise and looks around

/** every way Pokey has to beat one. No kind is beaten only by the stomp (core.ts `checkPredator`) */
export type Way = 'stomp' | 'punch' | 'kick' | 'trap' | 'lure' | 'still' | 'drum' | 'break' | 'push' | 'light' | 'geyser' | 'wind' | 'dew'
  /** its want met (the want kit, wants/types.ts: an animal laid under a want is helped, never beaten; ways.ts underWant) */
  | 'want';

/**
 * How being beaten ends. `stunned`: it sits dazed for `seconds`, then carries on. `flees`: it gives up and goes home for `seconds`.
 * `dozes`: it falls asleep where it is (a noise can wake it again). `chasedOff`: it leaves the stage on its own legs and stays away. `when: 'open'`: the way only works while it is recovering, stunned or asleep
 * (its head is out, it has paused between bursts); `when: 'behind'`: only from its back (the turtle is all shell from the front);
 * otherwise the way works any time.
 */
export type When = 'any' | 'open' | 'behind';
export type Outcome =
  | { ends: 'stunned'; seconds: number; when?: When; /** the blow also shoves it this far (px) along its ground, away from where it came from; shoved past the end of its ground it is off it, and leaves as a chased-off animal does (the tree snake knocked off its branch end) */ knock?: number }
  | { ends: 'flees'; seconds: number; when?: When }
  | { ends: 'dozes'; when?: When }
  | { ends: 'chasedOff'; when?: When }
  /** `calmed` (the want kit, ENG-39A): its want was met. It stays where it is, and never tells, acts or hurts again (Phase 'calm') */
  | { ends: 'calmed'; when?: When };

/**
 * An act. `aim`: 'ahead' runs or strikes along the ground the way it faces; 'below' comes straight down to where he was when the tell
 * began (move on and it misses); 'him' follows him (a sweeper's dive: only hiding before the tell ends stops it); 'up' leaps from its
 * ground at the spot he hung over when the tell began, running along its ground to it (move on along the rope and it misses: the
 * mirror of 'below'). `speed` px/s for `seconds` at most; `reach` x `tall`: the box in front of it (or round it, in the air; for 'up',
 * `tall` up from its ground) that hurts while it acts
 */
export interface Act { aim: 'ahead' | 'below' | 'him' | 'up'; seconds: number; speed: number; reach: number; tall: number }

export interface PredatorDef {
  /** the animal, by the name the game already has for it */
  kind: string;
  habit: Habit;
  /**
   * what it sees: a box round its eye, further ahead than behind. `tall`: how far below its feet it sees, and above them too unless `up`
   * says otherwise. `up`: how far ABOVE its feet it sees (a prowler that never looks up: World 3's ocelot under a hanging sloth, 3-2.md
   * NEW 1 ENG-PROWL); absent, `tall` (every kind before it: nothing shipped changed). `seesStill`: holding still in the open does not hide
   * him from it. `remembers`: stillness in the open hides him only until it has seen him once (the Drake's gaze)
   */
  sight: { ahead: number; behind: number; tall: number; up?: number; seesStill?: boolean; remembers?: boolean };
  /**
   * the noise lure: it goes to a noise it hears and looks around there this long (s), noticing nobody. Absent: a noise only wakes it
   */
  hears?: number;
  /** asleep, it wakes when he MOVES within this far of it (px). Absent: only a noise wakes it. A still sloth never wakes anything */
  wakeAt?: number;
  /** a sweeper: seconds its eye shows at the end of its stretch before it starts across (the screech, the shadow at the edge) */
  warn?: number;
  /**
   * a sweeper: where each pass starts. 'far': the end of its stretch FARTHER from him, so its eye crosses toward him and a player who
   * walks on meets it (the eagle; ENG-WATCH F1, R-165.267). Absent: its two ends in turn, there and back (the caiman rides its river on
   * a clock; the lead's ruling 11-15: F1 is gated by data, never by kind)
   */
  passAt?: 'far';
  /** px/s at rest (its beat, or its eye for a sweeper) and on the hunt. Hunt 0: it never comes after him */
  speed: { rest: number; hunt: number };
  /** it gives ground at this speed while he is in sight and out of reach (the shy snake), until it has nowhere left to go */
  shy?: number;
  /** a stalker's speed as a fraction while he is facing it (0: it freezes when looked at). Absent: it does not care */
  watched?: number;
  /** on the hunt it comes in bursts: `go` seconds moving, `pause` seconds stopped, and it is open in the pause (the jumping spider) */
  gait?: { go: number; pause: number };
  /** a sweeper whose body IS its eye (the caiman's ripple): it travels with the eye and acts from where the eye is */
  rides?: boolean;
  /** it starts its tell from this far (px) */
  engage: number;
  /** the tell, seconds on Normal: what the player sees and hears before it can hurt. Never under TELL_MIN */
  tell: number;
  /** a tell he can call off: if it no longer sees him when the tell ends, it does not act */
  callsOff?: boolean;
  /**
   * keeps a stage clock: its tell starts only on the clock's 'warn' and its act only on the clock's 'on' (a sweeper: its pass is
   * called on the 'warn' and its eye starts across on the 'on')
   */
  onBeat?: boolean;
  /** the act (Act): what it does when its tell has run its full length */
  act: Act;
  /**
   * the LEAP: its act when the tell began on a sloth hanging over it (Prey.hanging), aim 'up' (3-2.md NEW 1 ENG-PROWL: World 3's
   * prowler under a rope). Absent: a hanging sloth gets its plain act, as before. `checkPredator` holds it to the tell's escapes on Easy
   */
  leap?: Act & { aim: 'up' };
  /** seconds it is open after acting, and seconds before it may tell again */
  recover: number;
  cool: number;
  /** seconds on the hunt without seeing him before it gives up (a sweeper: passes that found nobody) */
  giveUp: number;
  /** a charger that rolls its LANE end to end (3-9's pangolin mum, ENG-39B B1): each run goes to the end it is farther from, whichever side
   *  he is on, so its lane is a timed hazard he jumps (a run that starts winded at an end rolls back to the other). Absent: it charges
   *  at him (World 6's tayra) */
  lane?: boolean;
  /** it stands in the way: he cannot walk through it while it is up */
  blocks?: boolean;
  /** its body hurts on touch while it watches or rears (rest, hunt, tell): a box `w` wide from its post, `tall` over its ground, like
   *  every foe's (the lead's ruling 11-15 on the kit boa: the rear is the only door, on any bough). Never while it strikes (its strike's
   *  box), with its head out after (recover: the punch's window), dazed, fleeing or gone. Absent: only its strike hurts */
  coil?: { w: number; tall: number };
  /** Easy, as multiples of Normal: the tell and the cool never shorter (>= 1), the speeds never faster (<= 1); `engage` (>= 1, absent 1)
   *  how much further off it starts its tell (the lead's ruling 11:31 AM ET 11-15: a posted boa's coil hurts, so from a run he reaches it
   *  on the same frame whatever the tell's length; on Easy it notices him earlier instead) */
  easy: { tell: number; cool: number; speed: number; engage?: number };
  /** every way that works, and how each ends */
  beatenBy: Partial<Record<Way, Outcome>>;
  /** the way its world teaches first */
  first: Way;
  /** kinds it runs from (the food chain): one of them awake and near chases it off by its 'lure' outcome */
  fears?: readonly string[];
  /** how its catch plays: 'tangle' (3-5, hush.ts): soft thorns, no hurt pose, back at the last lantern (Normal a heart, Easy none),
   *  and the hunter is put back (castPlay.ts tangled). Absent: its act hurts as every act does */
  catch?: 'tangle';
  /** a sweeper's glance between its passes (red light, green light): its head turns toward him on an uneven rhythm (Glance) */
  glance?: Glance;
  /** a ROOF-RAIL hunter (predators/rail.ts): its head moves only along its roof path, in three moods, and its feeling tip is its act */
  rail?: RailDials;
}

/**
 * A roof-rail hunter's dials (predators/rail.ts; ENG-35H, 3-5's Old Thorn). Its head moves only along the rail a stage lays (direct/lay.ts
 * `rails`). ASLEEP it drifts its loop at `speed.rest` and sees nothing; a noise in reach (x `easyHear` on Easy) makes it WARY: it goes to the
 * noise's spot at `wary` px/s and looks there with its eye-light (`cone`) for `hears` s; HUNTING (seen moving in its light, after its tell) it
 * chases at `speed.hunt` (Easy x easy.speed). It loses him in cover when he is still (stillness.ts), or in a lantern's light (a lure post it
 * fears: it never enters one's reach), then SEARCHES the last seen spot for `search` s, goes back to wary, then to sleep. While it hunts its
 * feeling tip finds a sloth still in the open: its shadow shows `shadow` s before the tip touches for the act's seconds
 */
export interface RailDials {
  /** px/s going to a noise */
  wary: number;
  /** the eye-light: a cone straight down from the head, `deep` px long, `wide` px either side at its far end (and `near` at the head) */
  cone: { deep: number; wide: number; near: number };
  /** seconds it searches the last spot it saw him (Easy's own) */
  search: { normal: number; easy: number };
  /** seconds the tip's shadow shows before it touches (Easy's own) */
  shadow: { normal: number; easy: number };
  /** how far below the rail the tip reaches (px): about 2.5 Pokey heights */
  tip: number;
  /** its hearing on Easy, as a multiple of a noise's reach (never over 1) */
  easyHear: number;
  /** the edge pulse: it shows on the screen's edge while it is off screen and within this far (px; Easy's own) */
  pulse: { normal: number; easy: number };
}

/** a roof-rail hunter's own state on top of the kit's (predators/rail.ts) */
export interface RailState {
  /** the rail's points, left to right */
  pts: ReadonlyArray<{ x: number; y: number }>;
  /** where its asleep loop runs (x) */
  loop: [number, number];
  /** the mood the art shows */
  mood: 'asleep' | 'wary' | 'hunting';
  /** where it last saw him (x) and seconds searching there (-1: not searching) */
  lastX: number;
  search: number;
  /** the feeling tip: none, its shadow on the ground, touching, or drawing back up; where it feels (x, the ground's y), seconds in it */
  tip: 'none' | 'shadow' | 'touch' | 'up';
  tipT: number;
  tipX: number;
  tipY: number;
}

/**
 * A sweeper's glance between its passes (ENG-WATCH, R-165.267; Matt 11-14: "I expected the head to be more back and forth. Every time I
 * walked, I had to be ready to be quiet"): red light, green light. Its head stays AWAY a rolled while, then turns toward him: the turn is
 * the TELL (a head-cock, tellOf: at least TELL_MIN, longer on Easy), then it LOOKS a rolled while; he MOVING inside its view while it
 * looks is seen and its dive's tell begins (hiding before that tell ends calls it off, as a pass's dive). A still sloth is not seen by a
 * glance, in the open too: freezing is the answer to a glance, cover is the answer to a pass. A share of turns are FAKE-OUTS: a half-turn
 * that stops short and turns away again without looking (never on Easy). Every roll is seeded by its post, so every run of a seed glances
 * the same. The numbers are data: the kind's own (PredatorDef.glance), and a stage's over it (Post.glance)
 */
export interface Glance {
  /** seconds its head stays away before it turns again, rolled each time in this range (Easy: x easy.cool) */
  away: [number, number];
  /**
   * the RE-CHECK: seconds its head stays away after a look that saw nobody and after a pass, rolled short in this range (Easy: x easy.cool),
   * so walking out the moment its head turns away is met by a quick, told second look. The look after a re-check is followed by a full
   * `away` again, so the rhythm stays uneven (ENG-WATCH2, the lead's ruling B 11-15; Matt 11-14: "once it moved its head, you could
   * literally just walk right up to it"). Never longer than its shortest away
   */
  recheck: [number, number];
  /** seconds a look lasts, rolled each time in this range */
  look: [number, number];
  /** share of turns after a full away (0..1) that are a fake-out half-turn; never a re-check's, none on Easy */
  fake: number;
  /** a perched one sees him move within this far of its post (px): no further than its post shows on his upright screen */
  reach: number;
}

/** where its head is in its glance */
export interface GlanceState {
  phase: 'away' | 'cock' | 'fake' | 'look';
  t: number;
  dur: number;
  /** turns so far (each roll is the post's seed and this count) */
  n: number;
  seed: number;
  /** where it looks (world x): his spot when the look began, held through the look */
  at: number;
  /** this away is a re-check (Glance.recheck): the look after it is followed by a full away */
  re?: boolean;
}

/** where a stage puts one (the stage's data, never the kit's) */
export interface Post {
  x: number;
  y: number;
  /** the ends of its ground or its stretch */
  minX: number;
  maxX: number;
  /** the ends of the floor it stands on (the one piece under it): a bell's call walks it along its floor past its round's ends, never off
   *  it (THE CALL's rule, ENG-LINE31-k: the animal is only ever CALLED into the cloud). Unset: the call stays on its round */
  floorMinX?: number;
  floorMaxX?: number;
  facing?: 1 | -1;
  asleep?: boolean;
  /** left out on Easy (Easy has fewer) */
  normalOnly?: boolean;
  /** this one's own cool between acts (s), over the kind's: a sweeper's calm for ITS stretch (1-7 NEW 7: 5-6 s where taught, 4-5 in a finale) */
  cool?: number;
  /** a sweeper whose first pass over him cannot hurt: it dives and pulls up short (watcher.ts freeFirst's rule, in the kit: 1-7 NEW 4).
   *  On Easy every sweeper's first pass is free */
  free?: boolean;
  /** a sweeper perched at (x, y) (1-7 beat 12, the eagle lands on a snag): its body stays there, never riding its eye, while its gaze
   *  sweeps the stretch; it acts (the dive) from its perch and flies back to it */
  perched?: boolean;
  /** a sweeper that calls only this many passes, then rests on its post for good (1-8 NEW 7, the still fork: ONE pass as he arrives, so
   *  no second look follows him off the fork onto the next stretch). Unset: it calls a pass whenever it is cool and he is in its stretch */
  passes?: number;
  /** this one's glance over its kind's (Glance), or false: it never glances (a stage's own dial, the still row's) */
  glance?: Glance | false;
  /** a roof-rail hunter's rail (its points, left to right): its head is on it, its loop is minX..maxX */
  rail?: ReadonlyArray<{ x: number; y: number }>;
}

export type Phase = 'rest' | 'hunt' | 'tell' | 'act' | 'recover' | 'stunned' | 'flee' | 'gone'
  /** calmed (Outcome 'calmed'): it stays, never tells, acts or hurts again; the want kit moves it after (wantPlay.ts) */
  | 'calm';

/** one predator in a running stage. It is a heroNoise `Listener`: a noise wakes it and the drum stuns it by the same rule as everything else */
export interface PredatorState extends Listener {
  phase: Phase;
  /** seconds in the phase */
  t: number;
  facing: 1 | -1;
  homeX: number;
  homeY: number;
  minX: number;
  maxX: number;
  /** the ends of the floor it stands on (Post.floorMinX/floorMaxX): where a bell's call may walk it */
  floorMinX?: number;
  floorMaxX?: number;
  /** drawn by a bell (a call): it walks to the bell along its floor, past its round's ends (core.ts drawn) */
  called?: boolean;
  /** a sweeper's eye (its shadow, its gaze): where it looks from. Everything else looks from its body */
  eyeX: number;
  /** where the act is going: set when the tell begins and not changed after, so a dodge is a dodge (but an act that aims 'him' follows him) */
  aimX: number;
  aimY: number;
  /** the act under way (or told) is its leap (PredatorDef.leap): set when the tell begins, from whether he hung over it then */
  leaping?: boolean;
  /** where it is heading on the hunt: him, or a noise */
  goalX: number;
  /** it is following a noise, not him, and has looked at the spot for `look` seconds */
  drawn: boolean;
  look: number;
  /** it has seen him once (a kind that `remembers`) */
  knows: boolean;
  /** chased off: it is on its way out of the stage */
  leaving: boolean;
  /** seconds hunting without seeing him; a sweeper: passes that found nobody */
  lost: number;
  /** seconds before it may tell again */
  cool: number;
  /** its own cool (Post.cool), when it has one: coolOf reads it over the kind's */
  ownCool?: number;
  /** a sweeper: passes it has ended with him in its stretch (the first is the free one, Post.free) */
  passes: number;
  /** Post.free */
  free: boolean;
  /** Post.perched: a sweeper whose body stays at its post (it does not ride its eye, whatever its kind) */
  perched?: boolean;
  /** Post.passes: the passes it may still call (every pass it ends counts, with him in its stretch or not); at 0 it never calls again */
  passesLeft?: number;
  /** game time its flight home ends */
  awayUntil: number;
  /** it saw him at some point in this act (a sweeper's pass) */
  saw: boolean;
  /** the last way that beat it, for the art and the sounds */
  beatenBy: Way | null;
  /** a sweeper's glance dials (Post.glance over PredatorDef.glance), and where its head is in it */
  glance?: Glance;
  gl?: GlanceState;
  /** a roof-rail hunter's own state (predators/rail.ts) */
  rail?: RailState;
  /** its act now is the want kit's TAUGHT act (core.ts tellAt; WantRow.teach): it comes down on the fallen fruit it was aimed at and hurts
   *  nobody, so its first drop is seen and never felt (3-9: the cub's first drop lands on a fruit). Cleared as the act ends */
  taught?: boolean;
  /** HELD by its want (the want kit, wants/types.ts WantState.hold; set only by wantPlay.ts): its tell runs, and never becomes its act */
  held?: boolean;
}

/** what a predator reads of Pokey on a frame */
export interface Prey {
  x: number;
  y: number;
  facing: 1 | -1;
  /** stillness.ts `isStill` */
  still: boolean;
  /** stillness.ts `inCover` */
  covered: boolean;
  /** stillness.ts `moving` on this frame (what a glance sees: a step, a hop, a climb). Unset: read as not still */
  moving?: boolean;
  /** hanging from a rope by his hands (castPlay.ts CastHero.hanging): a kind with a leap answers him with it. Unset: not hanging */
  hanging?: boolean;
  /** inside a lit light's ring (zones.ts litRing; 'lit = seen', 3-2.md NEW 1, R-165.529): seen at any height over its feet (core.ts upOf).
   *  Unset: dark, today's sight. The ONE definition: ENG-LIGHT's carried light (3-6, 3-9) feeds this same field, never a second one */
  lit?: boolean;
}

/** one fixed step of the stage, as a predator sees it */
export interface Scene {
  /** game time (s) and the step */
  t: number;
  dt: number;
  hero: Prey;
  easy: boolean;
  /** the clock an `onBeat` kind keeps */
  beat?: ClockRead;
}

export interface Box { x: number; y: number; w: number; h: number }

/** what happened on a step, for the sounds, the art and the guide */
export interface PredatorEvents {
  /** it just noticed him, or a sweeper's pass was just called (the first, far cue) */
  notice?: boolean;
  /** the tell just began (the cue the player learns) */
  tell?: boolean;
  /** the act just began */
  act?: boolean;
  /** it just lost him and stood down */
  lostHim?: boolean;
  /** it was just beaten this way (stillness is the one way the machine finds by itself) */
  beaten?: Way;
  /** a sweeper's head just began to turn toward him (its glance's tell: a real turn or a fake-out look the same) */
  glance?: boolean;
}
