/**
 * Dot's guide: ONE teaching surface. Her stage tips, the lessons, the first-stage coach, the goal, the story
 * asides and the journal notes all go through this one queue, so there is only ever one line on screen and none is cut short by another
 * (today the goal line got 1.1 s before a tip replaced it). Pure logic: the clock is handed in (milliseconds of play), so tests drive it.
 *
 * The rules (teaching research, section D3 and D4):
 *   - one line at a time; the highest priority waiting line goes next, oldest first within a priority;
 *   - a line on screen keeps the screen for its reading time. Only an urgent line (a danger warning, a must-know rule change) may come in
 *     over it, and the line it interrupted goes back to the front of the queue to be said again in full;
 *   - a move tip ("Flick up into the vine") stays until the move is done, or 20 s; after its reading time it steps aside for a more
 *     important line and comes back later. A move tip is never dropped before its move is done: one still waiting stays in the queue
 *     until he does the move (then it is not needed), and one that hit its 20 s comes back once more later;
 *   - a move tip for a move already done this stage is not said; one up closes as soon as its move is done;
 *   - nothing starts while the stage-start goal card is up (the two share the top-centre lane);
 *   - every line is up for at least 1.5 s, even when its move is done at once or its sender takes it down (QA, v189: "Tap to punch it
 *     when it's close" closed on the very punch it asked for, before it could be read);
 *   - an info line stays 1.5 s + 0.5 s a word, at least 4 s; on the phone (FADE_K) a card left unread stays about 3x that, and a tap on
 *     the card clears it at the player's own pace (R-165.175, Matt 11-12: "the player can get rid of it at their own pace"). The card
 *     takes that touch: a tap on it is never a punch or a jump (DotGuide.tsx). One card at a time; the view shows +N for those waiting;
 *   - no line starts while Pokey is in danger, unless it is the danger warning itself;
 *   - a story aside waits 8 s after the last line; anything else waits a short breath;
 *   - a plain information line steps aside, after a fair look, for a tip about a thing coming up now (World 5's cocoons, cakes), and
 *     comes back once after it.
 */
import type { GlyphKind } from '../components/GestureGlyph.tsx';

/** what kind of line: it sets the priority, who may silence it (the "Dot's help" setting) and how it leaves */
export type GuideKind = 'must' | 'danger' | 'teach' | 'goal' | 'struggle' | 'info' | 'story' | 'journal';
/** a move a tip asks for: the tip stays until the guide sees it done (dotGuideMoves.ts) */
export type MoveId = 'run' | 'jump' | 'double' | 'grab' | 'climb' | 'leap' | 'glide' | 'punch' | 'kick' | 'crouch' | 'push' | 'bounce';
/** the kind of thing a line is about: where Dot flies and perches to point at it (dotGuidePerch.ts) */
export type TopicId =
  | 'vine' | 'trunk' | 'rope' | 'log' | 'foe' | 'gap' | 'ledge' | 'petal' | 'cage' | 'bush' | 'fern' | 'mushroom'
  | 'crumble' | 'moving' | 'water' | 'heart' | 'power' | 'relic' | 'flag' | 'exit' | 'controls'
  // (World 5's pieces Dot points at: GuideView.w5)
  | 'cocoon' | 'orchid' | 'seamstress'
  // (a puzzle room's active part: GuideView.kit)
  | 'puzzle';
export type GuideWho = 'Dot' | 'Pokey' | 'Petal' | 'Flicker' | 'Butler' | 'Otter';

export interface GuideLine {
  /** it comes up only as he stands: what is said about a hurt, "until he's back on his feet" (wayside.ts wayCard) (ENG-W6LEAF) */
  stands?: true;
  /** the same key is never queued twice */
  key: string;
  text: string;
  kind: GuideKind;
  who: GuideWho;
  move?: MoveId;
  /** what it teaches, for "Just reminders" (a skill already seen on this phone is not taught again) */
  skill?: string;
  topic?: TopicId;
  /** a world point to ring, when the sender knows it (else the guide looks for the topic near Pokey) */
  at?: { x: number; y: number };
  /** the gesture picture (the old look's cards; the new bubble has no picture: its words carry the gesture) */
  glyph?: GlyphKind;
  /** the gesture the words name ('flick-up', 'slide'...), from the approved lines */
  gesture?: string;
  /** said after this one, once it is done or read (the next step of a lesson, a boss line's second half) */
  next?: GuideLine;
  /** a lesson and the thing it is about (world px, `x0` to `x1` at `y`): still waiting its turn once he is past the thing, or it has been on the screen and
   *  is no more, it is dropped unsaid (and stays untaught: the engine forgets `key`, tipMemory.ts unsend), so the next one teaches it; up, it goes once read (the
   *  lead, 12-22: "Watch first. They go in order." stood over the baskets, a screen past the web) */
  place?: LessonPlace;
  /** the moment of play it waited on (StageHint.on) and where that was (world px): waiting its turn it is dropped, unsaid, LATE.momentMs after its
   *  moment, or as soon as that place is off the screen; the lines of one moment follow each other (the lead, 12-22: late is worse than lost) */
  moment?: LineMoment;
  /** on a level made of one-screen rooms, the room (or the way between two) it was said for: it goes with that room, up or waiting, the moment he is
   *  through its door (GuideQueue.leaveRoom; 5-9: the leap's words stood in the empty room, and its joke went up in the next one; the lead, 12-22) */
  room?: number;
  /** the sender asked for this long on screen (ms); the reading time is the floor */
  ms?: number;
  /** it goes after this long at most (ms), done or not: a boss fight's lines, which belong to one attack (about 6 s) */
  capMs?: number;
  /** a word about what has just happened to him (a fall's, wayside.ts wayCard): it goes past a line that is only waiting out the gaps between lines, or
   *  it would be old news behind it, stands its short time (capMs) before it gives way to a lesson, and never comes back (5-6 on the page: "Hot! Hot!" died behind the pour's lesson, held 30 s by Tips) */
  brief?: true;
  /** how long it may wait in the queue before it is old news (ms) */
  waitMs?: number;
  /**
   * a tip about a new THING, not a new move (World 5's threads, cakes, the Butler's tray): "Flick up over the cakes" teaches the cake,
   * and a player who has jumped a hundred times still needs it. It is said even when its move was done earlier in the stage, waits in
   * the queue by time as a plain line does, and once up stays until the move is done again (or its reading time, if it has no move).
   * (QA, 5-2, 2026-10-26: the cake, thread and tray tips were dropped unseen because she had already jumped and punched.)
   */
  thing?: boolean;
  /** ENG-CARDLIFE job 4 (the lead 12-19 7:43 PM): the gust lane (zone index) this line is about: the lane's zone line, or a kit tip naming a
   *  thing of that lane (the chimes'). ONE card per gust: when the tip goes up, that lane's zone line still WAITING is not said (begin) */
  gustLane?: number;
  /** the wants this line is about (their ids: a want's own point line, the lines its level lays in its beat): when one is calmed the
   *  line is done, up or waiting (GuideQueue.closeAbout; engine.ts GuideOpts `about`, `closes`) */
  about?: readonly string[];
  /**
   * it names how many of the goal are still to get ("Still 65 flowers to collect!"): the number is put in as it is when the line is on
   * screen (countedText), not as it was when the engine sent it. The line can wait its turn a while, and he picks more up meanwhile:
   * the HUD said 51/116 as Dot said "Still 68" (QA, 5-3, v198)
   */
  counted?: boolean;
  /** HELP for one who struggles, and whoever sends it said so (PieceHost.help, GuideOpts.lost): Tips says it as it says help after struggle, whatever its key is called (dotGuideHelp.ts helpAllows; ENG-W6MUD, 12-26) */
  help?: true;
  /** the thing it introduces for the first time (dotTips.ts FIRST_OF): "Tips" says it once per save */
  mech?: string;
  /** its data NAMES that thing (StageHint.thing, a kit's tip: engine.ts GuideOpts.thing): it is the thing's teach, and Tips says it only
   *  while the thing is new, a stage's own teach line too (dotGuideHelp.ts helpAllows; ENG-CHIME) */
  named?: true;
  /** a puzzle's line (dotTips.ts): 'name' names the problem, 'nudge' points at the piece after struggle, 'move' says the move (Help
   *  only), 'event' is one of its moments (the log lands, the gate opens) */
  step?: 'name' | 'nudge' | 'move' | 'event';
  /** the engine's own words for it (tipMemory.ts keeps the tips it carries once it has been shown) */
  said?: string;
  /** a first-time hazard about to hit: it does not wait out the gap between lines (it never cuts in over a line, as a warning does) */
  soon?: boolean;
  /** the first line of a lesson about a HAZARD (lessons.ts HAZARD_LESSONS): it must show before the hazard, so it comes in over any card
   *  up but a must, a warning or another hazard's, once that card has had GUIDE.minShowMs; the card cut comes back to be read in full
   *  (cutsIn; ENG-QUEUE ruling 1: 4-3's crumble tip waited out the note's 27.5 s and showed on the shelf) */
  hazard?: true;
  /** ENG-QUEUE4 (the lead's ruling 12-17 6:59 PM): the stage's goal line, sent when the shrine first comes on screen. It goes NEXT: the card
   *  up keeps only its own minimum time (a must's and a hazard's first line's too), then this; nothing that comes meanwhile goes ahead */
  goalNext?: true;
  /** the stage's own teach line (StageHint.teach, dotLines.ts engineGuideLine): it outranks a stock line, so it may come in over a
   *  plain information line already up its minimum time, as a first-time lesson does (1-3's trap tip waited behind the flag's card
   *  until he had passed the first trap) */
  stageTeach?: true;
  /**
   * a story line the STAGE'S OWN DATA lays at a place (StageHint.story; dotLines.ts engineGuideLine): the level's words for this
   * moment, said once. It is SEEN: it waits as the stage's own teach line does, it goes before the asides and plain information
   * waiting with it, a card up that has had its whole reading time gives way to it (on the phone an unread card stays 3x that:
   * 3-3's reveal waited 9 s behind one and was dropped unseen, ENG-33H), and it follows the line before it after a breath, whatever
   * the gaps between lines: two laid one after the other are said one after the other
   */
  laid?: true;
  /** the stage's own warning before what costs a life (StageHint.warn, a `says` warn entry; dotLines.ts engineGuideLine): a must, and the
   *  level's own line (ownLine): read, its card gives way to the level's next line (ENG-DQ) */
  stageWarn?: true;
  /** the way on from where he stands (lessons.ts WAY_ON_LESSONS: the climb down at a way-down trunk's top, the only move that takes him
   *  on from there): it may come in over the stage's own teach line once that line has been up its whole reading time, and the cut card
   *  counts as heard (R-165.664, the lead's ruling A: 3-1's start tip 'Stand still...' held the climb down about 13 s on the phone).
   *  Every other lesson still never cuts in over a teach line (DOT-6, R-165.175) */
  wayOn?: true;
  /**
   * where the THING it is about stands (world x), when its sender knows it (a hidden find's fern): once that is behind him (TickEnv.behind,
   * DotGuide judges it by the way the stage travels) the tip is old news: dropped waiting, and one up goes once read (ENG-DQ: World 3's
   * fern card stayed up while he walked 1,400 px past the fern, and the fern tip came on screen 2,000 px past it). A line the level lays
   * and an urgent line are never dropped so
   */
  pastX?: number;
  /** starts even while he is in danger (blinking after a set-back, in the air): 1-1's help ladder line, about the move he keeps missing,
   *  said while he is set back again and again (INT-1-1, the Critic's find: at a set-back every 2 s it never started) */
  anyway?: boolean;
  /**
   * HELP FOR WHO HAS JUST FAILED (the lead, 12-25, on ENG-BOTS2's count: of 235 such lines after falls in Worlds 1 to 7, 181 were thrown away as
   * "said before" and never seen). Its sender asks for it once for each place he fails at (StruggleWatch a spot, PutBackWatch and HelpLadder a
   * piece, a stage piece's own `help`), so the asking is the proof that this is a new place, and here:
   *   - it is never a repeat, whatever was said elsewhere in the level;
   *   - it waits for neither the gap between two lines, nor the busy limit, nor his blinking, and goes before every other line but an urgent one;
   *   - lines of two helpers start FAILED.apartMs apart at the least, so that nobody drowns in words;
   *   - waiting, it is dropped once he is past the place (`pastX`; the ladders and pieces take theirs down themselves).
   */
  failed?: true;
  /** he is still at the very same place and gets nowhere, and nothing else there helps him: said again however often it was said there (HELP_MAX; the lead, 12-31) */ sits?: true;
  /** one of the control test's lines (dotLines.ts): the test itself, said whatever the help setting has heard before */
  ctest?: boolean;
  /** where it came from: an engine line can be taken down by the engine ("the moment has passed") */
  source: 'engine' | 'lesson' | 'coach' | 'story' | 'journal' | 'struggle';
}

export const PRIORITY: Record<GuideKind, number> = {
  must: 60,
  danger: 55,
  teach: 40,
  goal: 35,
  struggle: 30,
  info: 20,
  story: 10,
  journal: 5,
};
/** lines that may come in over a line still being read */
export const isUrgent = (l: GuideLine) => l.kind === 'danger' || l.kind === 'must';

export const GUIDE = {
  /** a move tip closes after this long even if the move was not done */
  moveCapMs: 20000,
  /** a story aside waits this long after the last line ended */
  storyGapMs: 8000,
  /** any other line waits this short breath */
  breathMs: 600,
  /** ENG-DOTQ (the lead's ruling 12-19 12:19 PM): a card that has landed keeps the screen at least this long before the level's new line
   *  comes in over it: it does not blink (4-2 on the page: the opening aside landed and was cut 0.03 s later). One not yet landed is cut at once */
  blinkMs: 500,
  /** Dot's flight with a card before it lands (DotGuide.tsx flies her this long; onScreen comes as she lands) */
  flyMs: 600,
  /** default queue waits by kind (ms): a tip for a spot he has run past is old news, a story line can wait a while */
  waitMs: { must: 12000, danger: 2500, teach: 12000, goal: 30000, struggle: 15000, info: 9000, story: 60000, journal: 120000 } as Record<GuideKind, number>,
  /** the pause menu shows this many of her last lines */
  historyN: 3,
  /** a story aside has had a fair look (and counts as heard) after this long, and may give way to teaching (ms) */
  storyYieldMs: 2000,
  /** a line sent back by an interruption may wait this long to be said again */
  backMs: 30000,
  /** (the phone, R-165.175) a card cut short mid-read waits this long to be read in full: the cards ahead of it stay till tapped */
  backReadMs: 90000,
  /** every line is up at least this long (a move done at once, or a sender taking it down, waits for it) */
  minShowMs: 1500,
  /** a boss fight's warning or tip is up at most this long (it belongs to one attack; QA v189: one stayed 20 s of a 26 s fight) */
  bossLineMs: 6000,
  /** a tip about a thing (GuideLine.thing) has had a fair look after this long, and gives way to the next thing's tip (ms) */
  thingYieldMs: 3000,
} as const;

/** help for who has just failed (GuideLine.failed): one line starts this long after the one before it, at the least (ms) */
export const FAILED = { apartMs: 6000, /** the same words by another helper within this time are the same help (ms of play) */ sameMs: 20000 } as const;
/** the help ladder's own (helpLadder.ts helpGuideLine keys it as any engine line) */
const isLadder = (l: GuideLine): boolean => !!l.failed && l.key.startsWith('engine:');

/** after a story panel closes, her card waits this breath before it comes back (ENG-CAM39 job 15b): GUIDE.breathMs, the breath she
 *  already keeps between any two of her lines, so a card back after the story reads as her next line, not a jump. Then it plays its
 *  own fade in (dotGuide.css .dg-bub.in, dg-in 0.2 s) */
export const STORY_BREATH_MS = GUIDE.breathMs;
/** her card waits (hidden, its clock still, DotGuide.tsx): a story panel is up (`up`), or it closed less than STORY_BREATH_MS ago
 *  (`endT`: the game time, s, it was last up; -1 never). `t`: the game time now, s */
export function storyWaits(up: boolean, endT: number, t: number): boolean {
  return up || (endT >= 0 && (t - endT) * 1000 < STORY_BREATH_MS);
}

/**
 * Dot toned down (Matt, 2026-10-28: "a little repetitive at times and comes in a little too soon. Tone her down a little."), for
 * Worlds 1-4 (a queue made with `calm`). Rules that stay: the first appearance of every mechanic is taught, and the locked exit is
 * always explained (a must line is never held back by any of these, nor is a warning just before a danger).
 *   - startMs: nothing in a stage's first seconds; the stage starts are built so nothing can hurt before then (stageStart.test.ts);
 *   - gapMs: at least this long from one line's start to the next's, for everything but a warning, the locked exit, a lesson's next
 *     step, a first-time lesson and a tip for a move (those need only the usual breath: a tip comes before its thing, and its thing
 *     will not wait; in 2-2 a 2.5 s gap after the opening aside kept the first river's tip back past the river);
 *   - repeatMax: the same words at most this many times a stage (a reminder once), and never again once he has done the move they ask
 *     for since they were said;
 *   - moveCapMs: a move tip goes after this long if its move is not done (it does not come back), or sooner once the thing it is about
 *     has been out of view goneMs (QA 2026-10-28, 1-7: "Flick up into the trunk to grab it" stayed 30 s with no trunk in reach).
 * A first-time lesson may also come in over a plain information line already up, and any tip over a story aside (the line cut comes
 * back once, after it): a stage's opening words held the gap's lesson back past 2-2's first river.
 */
export const CALM = { startMs: 2500, gapMs: 10000, repeatMax: 2, moveCapMs: 12000, goneMs: 2500, nearMs: 30000 } as const;
/** the same words of HELP (GuideLine.help) come again no sooner than this after they last went up (SCOUT-W6, 12-26: 8-1's throw line, heard in the lesson, was never seen in the tower, eleven misses long) */
export const HELP_AGAIN_MS = 20000;
/** ... and at most so often at the same place (its words, within LATE.px of where they went up before, along and up): the lead, 12-26 */
export const HELP_MAX = 3;
/** "Tips" (dotTips.ts): at least this long from one line's start to the next's, for everything but the urgent lines (a warning, the
 *  locked exit, a first-time hazard about to hit, a lesson's next step) */
export const TIPS_GAP_MS = 30000;
/** "Tips": the most lines that start in any 30 s (the polish target: 2 in the busiest 30 s), a warning or the locked exit aside */
export const TIPS_BUSY = 2;
/** "Help": the most in any 30 s (Help says more, but not a line every few seconds: 5-9 had 7 in 30 s) */
export const HELP_BUSY = 3;
const BUSY_WINDOW_MS = 30000;

/**
 * Lines that say the same thing as another line of the same stage in other words: once one of a pair has been said, the other is not said
 * within CALM.nearMs (a stage hint before a thing, and the engine's own tip at it). Keys are the guide's (`engine:<line id>`, dotLines.ts).
 * (QA 2026-10-29, 4-3 Easy: "The water pushes you back. Stop it at the top!" came 10 s after "The water pushes you down. Climb up and stop
 * it.") Found by comparing every pair of a stage's lines (their meaning words); the pairs that are about one thing in one place.
 */
const SAME_TIPS: readonly (readonly string[])[] = [
  ['hint.4-3.push', 'w4.fall'],
  ['hint.4-3.quiet', 'w4.surge'],
  ['hint.4-4.knot', 'w4.knot'],
  ['hint.4-5.fall', 'w4.veil'],
  // (and a watcher's pass: one call to hide is enough; 1-7 on Help said three in 15 s, in three wordings)
  ['hint.1-7.hide', 'eng.watch.hide.bush', 'eng.watch.seen.bush', 'Hide! Into a bush!'],
  ['hint.3-2.eyes', 'eng.watch.hide.fern', 'eng.watch.seen.fern', 'Hide! Into a fern!'],
  ['hint.3-6.search', 'eng.fern.near'],
  ['eng.watch.hide.cliffs', 'eng.watch.seen.cliffs', 'Hide! Water or a bush!'],
  ['hint.1-1.double', 'eng.stuck.wall'],
];
export const SAME_TIP = new Map<string, readonly string[]>();
for (const group of SAME_TIPS) for (const id of group) SAME_TIP.set(`engine:${id}`, group.filter((g) => g !== id).map((g) => `engine:${g}`));

const waitFor = (l: GuideLine) => l.waitMs ?? GUIDE.waitMs[l.kind];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]+/g, '').replace(/\s+/g, ' ').trim();
const sameWords = (a: string, b: string) => norm(a) === norm(b);

/** a counted line's words with the number still needed now (its first number swapped for `need`) */
export function countedText(text: string, need: number): string {
  return text.replace(/\d+/, String(Math.max(0, Math.round(need))));
}

export function wordCount(text: string): number {
  const m = text.trim().match(/\S+/g);
  return m ? m.length : 0;
}

/** reading time: 1.5 s + 0.5 s a word, at least 4 s (about 120 words a minute, the figure for young readers) */
export function readMs(text: string): number {
  return Math.max(4000, 1500 + 500 * wordCount(text));
}

/** how long an info line stays: its reading time, or longer if the sender asked */
export function showFor(l: GuideLine): number {
  return Math.max(readMs(l.text), l.ms ?? 0);
}

interface Waiting {
  line: GuideLine;
  /** a lesson about a thing in one place (GuideLine.place): the side of him it was on as it came, and whether it has been on the screen */
  place?: PlaceSeen;
  /** a move tip: the move counter when it was queued (it waits until the move is done, not for a time); -1 until the first tick */
  base?: number;
  /** old news after this (a line sent back by an interruption gets a longer wait: it was already said once) */
  until: number;
  /** order of arrival (an interrupted line goes back in front of its priority) */
  seq: number;
  /** (the phone) a card cut short mid-read, waiting to be read in full: it is finished even if its lesson has since gone stale */
  back?: boolean;
  /** it answers another speaker's line of the same moment (GuideLine.moment): it follows that one off the screen too */
  answers?: true;
  /** a thing's first lesson cut it (thingCutIn): how long it had been on the screen by then (ms). It owes the level's next line only the rest */
  had?: number;
  /** a first-time lesson a level's line came in over (ENG-DQ): it comes once more, right after, unless its move is done or it is stale */
  again?: boolean;
  /** ENG-CARDLIFE (3): a card a must or a warning cut short (the cutter urgent), coming back to be read in full: dropped once he is LATE.px
   *  past where it first went up (GuideQueue.firstAt). A card a first-time hazard lesson cut keeps its comeback (ENG-QUEUE ruling 1:
   *  queueBeats.test 1) */
  cutBack?: boolean;
  /** ENG-47FIX job 4: a wayside card (ruling 2's) the level's own line cut after it was on screen (ownCutIn), coming back: his x where that
   *  showing landed. LATE.px past it, its moment has gone: dropped, never said again (4-7's way.4-7 came back 9,000 px on) */
  nearX?: number;
  /** ENG-47FIX item 3: a wayside card held back for the level's own line laid just ahead (TickEnv.laidWhole): its moment is kept until
   *  that line is done */
  heldFor?: true;
  /** (ruling 2) when it was queued; how long its window clock has stood still since (the goal card, or a camera moment hushing it); and
   *  his x at its first tick: its moment */
  t0?: number;
  paused?: number;
  at?: number;
}
export interface Showing {
  /** a lesson's thing, as it is to him (GuideLine.place) */
  place?: PlaceSeen;
  line: GuideLine;
  startedAt: number;
  /** the move counter when it started (done once it goes past) */
  base: number;
  /** a new number for each line put up (the view keys on it) */
  n: number;
  /** its bubble has appeared (onScreen) */
  onScreen?: boolean;
  /** ENG-DOTQ: when it landed (onScreen): a card just landed keeps the screen GUIDE.blinkMs (ownCutIn), so it never blinks */
  landedAt?: number;
  /** and how long he had played then (ms, TickEnv.played) */
  landedPlayed?: number;
  /** ENG-CARDLIFE: his x when it landed (onScreen; the last tick's env.px): a card read in full leaves once he has moved LATE.px past it */
  landedX?: number;
  /** (ENG-W5T) his y when it landed */
  landedY?: number;
  /** (ENG-W5T; storyOver) a story card he has read and moved on from: OFF THE SCREEN (DotGuide.tsx takes it down), while the queue goes on as if it were up,
   *  so every line after it comes when it always did. (Ended outright, the next lines moved up into it: 1-4's flag tip was lost, 3-9's cut at 2.8 s) */
  away?: true;
  /** the tap's lesson rides on this card (TAP_HINT): its words are read too */
  hint?: string;
  /** its reading time already had before a thing's first lesson cut it (Waiting.had) */
  had?: number;
  /** ENG-QUEUE4: this card has been on the card before (the same key started earlier, or the same words heard this stage): a repeat. It
   *  gives way at once to a NEW teach line of the level's own (ownCutIn), never pushing it past its thing */
  rep?: boolean;
}

export interface LessonPlace { x0: number; x1: number; y: number; /** the engine's name for the tip (tipMemory.ts) */ key?: string }
interface PlaceSeen { side: 1 | -1; seen: boolean; gone: boolean }
/** he is this far past a lesson's thing when it is behind him (px) */
export const PLACE_PAST = 40;
/** a thing over [x0, x1] is not behind him the way he faces: a piece sends its lesson only then, or one dropped as gone by would come straight back */
export const notBehind = (x0: number, x1: number, p: { x: number; facing: number }): boolean => (p.facing < 0 ? x0 < p.x + PLACE_PAST : x1 > p.x - PLACE_PAST);
export interface LineMoment { id: string; x: number; y: number }
export interface TickEnv {
  /** this place is off the screen (GuideLine.moment) */
  offView?(at: { x: number; y: number }): boolean;
  /** how long he has played this stage (ms), his blinking counted: the queue's own clock stands still while he blinks, and who falls every few
   *  seconds blinks nearly all the time (GuideLine.failed). Unset: the queue's clock */
  played?: number;
  /** Pokey is in danger: an animal at hand, falling, hurt */
  danger: boolean;
  /** (job 10) the want a line is about (GuideLine.about) has been out of the camera's view a moment: the line is over */
  away?(l: GuideLine): boolean;
  /** (ENG-W5T) the line is said by somebody who stands in the stage (the Butler), and none of them is on the screen now: a waiting one is
   *  dropped unsaid (speaker.ts). A card already up keeps its reading time */
  voiceless?(l: GuideLine): boolean;
  /** how many times a move has been done in this run of the stage */
  moveCount(m: MoveId): number;
  /** he is swinging on a liana: a tip about a gap in the ground waits (heldBack) */
  swinging?: boolean;
  /** he is not on his feet (GuideView.onFeet): a line that waits till he stands (GuideLine.stands) waits (heldBack) (ENG-W6LEAF) */
  offFeet?: boolean;
  /** (a calm queue) the thing this move tip is about is nowhere in view (a trunk, a vine, a rope, a log): the tip has had its moment */
  gone?(l: GuideLine): boolean;
  /** no line starts at all, not even an urgent one (the stage-start goal card is up: they share the top-centre lane) */
  hold?: boolean;
  /** the thing this line is about (GuideLine.pastX) is behind him now: a general tip about it is old news (ENG-DQ) */
  behind?(l: GuideLine): boolean;
  /**
   * the thing this line teaches has been done already, or it no longer applies (a petal picked up while the petals' lesson waited, the
   * heart's lesson once he is back to full health): a waiting line for it is dropped unsaid, with its next step (QA 2026-10-29, 2-2)
   */
  stale?(l: GuideLine): boolean;
  /** (ENG-47FIX job 2) a line WAITING whose moment is too near its end to start whole now (the goal's lesson with him inside its floor,
   *  lessons.ts goalTooNear): dropped unsaid. A card already up keeps its time */
  late?(l: GuideLine): boolean;
  /**
   * not now: the line keeps waiting (its usual wait) but does not start. Inside a puzzle room only the room's own lines, the warnings,
   * the locked exit, a lesson and a new thing's first line are said: no chatter while he thinks (World 8 builder, 2026-10-29)
   */
  hush?(l: GuideLine): boolean;
  /** his world x now: a laid line or an aside more than LATE.px from where it was queued is past its moment (ENG-QUEUE ruling 2) */
  px?: number;
  /** his feet's world y now */
  py?: number;
  /** what he does now needs his eyes: he is on a vine or a rope, or over a drop (dotGuideWatch.ts needsEyes) */
  eyes?: boolean;
  /** ENG-DOTQ (the lead's ruling 12-19 12:19 PM): a line the level lays naming this line's thing stands just ahead of him (dotTips.ts
   *  laidAhead): this general line does not start; it waits behind the level's line, and once that has shown the thing is taught */
  laidAhead?(l: GuideLine): boolean;
  /** ENG-DOTQ (the lead's rulings 12-19 12:52 and 1:09 PM): a line the level lays, not said yet, is due within repeatHoldPx of his walk
   *  ahead (Dot's flight + the blink floor; dotTips.ts laidSoon): a REPEAT does not start now (it would yield to that line at once, and blink) */
  laidSoon?(): boolean;
  /** (ENG-47FIX item 3, the lead 3:38 PM) the level's own line is laid ahead within a WHOLE card's reach (Dot's flight + the card's
   *  minimum at his speed; dotTips.ts laidSoon, wholeHoldPx): a wayside card does not start now (it would be cut before it is seen
   *  whole); it waits, its moment held, until that line is done, then shows once */
  laidWhole?(): boolean;
  /** (ENG-47FIX item 3 guard, the lead 3:57 PM) he is within the goal lesson's ask distance of the door (lessons.ts goalNear): a held
   *  wayside card never starts there (the stage's end is the goal's) */
  nearGoal?(): boolean;
  /** he is at the way out of the one-screen room he is in: its lines do not go up now (GuideLine.room) */
  roomDoor?: boolean;
  /** the place of a level of rooms he is in now: a line said for another never starts here. (The word that he has left one comes with the lines, a frame
   *  or two after he has: 5-9's joke went up for ten frames in the next room; the lead, 12-22) */
  room?: number;
}

/**
 * ENG-QUEUE ruling 2 (the lead, 12-15 8:15 PM): a laid line (GuideLine.laid) or a wayside aside (a `story:` line) starts within LATE.ms of
 * being queued AND within LATE.px of where he was then, or it is DROPPED unsaid: never said in another beat (4-3's molting aside showed
 * 3,052 px past its moment, over the finale). The clock stands still while the stage-start goal card holds every line (TickEnv.hold).
 * Must, warn and teach lines are outside it, and a card cut short mid-read and coming back to be finished (Waiting.back) is too.
 */
export const LATE = { ms: 8000, px: 600, momentMs: 4000 } as const;
/**
 * ENG-DOTQ (the lead's ruling 12-19 1:09 PM): how far ahead (world px, at `speed` px/s) a line the level lays holds a REPEAT from starting:
 * the whole time from a card's start to its full floor, Dot's flight and the blink floor. A repeat started nearer would land and be cut
 * by that line inside its floor: a blink. Derived from the two, so it moves with either.
 */
export const repeatHoldPx = (speed: number): number => (Math.abs(speed) * (GUIDE.flyMs + GUIDE.blinkMs)) / 1000;
/** (ENG-47FIX item 3) how far ahead (world px, at `speed` px/s) the level's own line holds a wayside card from starting: Dot's flight and
 *  the card's minimum, so the card is seen whole before that line comes in over it */
export const wholeHoldPx = (speed: number): number => (Math.abs(speed) * (GUIDE.flyMs + GUIDE.minShowMs)) / 1000;
/** a WAYSIDE card: a story aside the stage's data says at its spot (a `story:` line), not the level's own laid line */
export const waysideCard = (l: GuideLine): boolean => l.source === 'story' && l.key.startsWith('story:') && !l.laid && !isUrgent(l);
/** (ENG-QUEUE2) how much longer than its wait a first-time line about a thing still ahead of him may wait (tick): its place is known
 *  (GuideLine.pastX) and it goes the moment the thing is behind him; this bounds it where the stage does not travel sideways */
export const THING_AHEAD_MS = 60000;
/** is this line under ruling 2's window? */
/** (ruling 2) is this waiting line still IN its window: queued fresh with its moment (t0), not a card coming back to be finished, nor one that
 *  stepped aside and comes back once (those are outside the window, and keep the gaps they always had) */
const inWindow = (w: Waiting): boolean => w.t0 !== undefined && !w.back && lateWindowed(w.line);
export const lateWindowed = (l: GuideLine): boolean =>
  !isUrgent(l) && l.kind !== 'teach' && l.kind !== 'goal' && !l.step && !l.stageWarn && (!!l.laid || (l.source === 'story' && l.key.startsWith('story:')));

/** inside a puzzle room: the lines that may still be said there (the rest wait, or are old news when he leaves). The level's OWN line
 *  (ownLine: laid, its teach and warn) is said too: the level put it there on purpose (ENG-HUSH, 3-8 is one bead room from x 300 to its
 *  end); the World 8 rule keeps hushing general chatter */
export const roomMaySay = (l: GuideLine): boolean => isUrgent(l) || !!l.step || l.source === 'lesson' || !!l.mech || ownLine(l) || (l.kind === 'struggle' && l.source === 'struggle' && l.key.startsWith('struggle:death'));

/**
 * a line that must wait for now: a tip about jumping a gap in the ground while he swings on a liana. Its jump cannot be done from there,
 * so it held the screen all through the swing and the swing's own tips never came (QA, 1-6 new look, 2026-10-26). It waits in the queue
 * (until its usual wait runs out) and may come once he is off the vine.
 */
/**
 * THE LEVEL'S OWN LINE (ENG-DQ): a line the level lays at its spot, a story line its data lays (GuideLine.laid) or its own teach line
 * (GuideLine.stageTeach). It outranks a wayside line and every general tip: it goes before them waiting, it comes in over one that is up
 * once that card has had its minimum time (GuideQueue.ownCutIn), and a general line never cuts it short before its reading time. Only a
 * warning or a must line comes in over it at once. (3-5's border line, laid at x3950, came at x6089-7208 behind the fern card and tip;
 * 3-4's ending fell behind an aside until Dot's last line was queued at the shrine and lost: the lead's page traces, 12-09)
 */
export const ownLine = (l: GuideLine): boolean => !!l.laid || !!l.stageTeach || !!l.stageWarn;
const ownOf = (w: { line: GuideLine } | null | undefined): boolean => !!w && ownLine(w.line);
/** a general line: neither the level's own nor urgent (a wayside line, a lesson, a stock tip, struggle help, the goal) */
const general = (l: GuideLine): boolean => !ownLine(l) && !isUrgent(l);
/** a first-time lesson: a move or a mechanic being taught (a lesson, the first-stage coach, the first line about a new thing). Cut by the
 *  level's own line it comes once more, right after (the lead, ENG-DQ: the first appearance of every mechanic is still taught) */
const firstTime = (l: GuideLine): boolean => l.source === 'lesson' || l.source === 'coach' || !!l.mech;
/** it tells him a move he has to know, or what a thing does: never only talk */
const teaches = (l: GuideLine): boolean => firstTime(l) || !!l.move || !!l.stageTeach || l.kind === 'teach' || l.kind === 'must';
/** a waiting line's place in the order: its kind's; the level's own lines ahead of every general line (its teach line first, then the
 *  story lines its data lays) */
const rank = (l: GuideLine): number => (l.failed ? PRIORITY.teach + 5 : l.laid ? PRIORITY.teach + 0.25 : PRIORITY[l.kind] + (l.stageTeach ? 0.5 : 0));
/** ENG-CARDLIFE: he has moved on from the card up: more than LATE.px (the line's moment) from his x where it landed */
const movedOn = (s: Showing, env: TickEnv): boolean => s.landedX !== undefined && env.px !== undefined && Math.abs(env.px - s.landedX) > LATE.px;
/** (ENG-W5T; the lead, 12-23) a story card he has read leaves the screen once he is this far up or down from where it landed (px, about two of him): a climb is
 *  not sideways, and 6-8's last line, read in 7 s, stood 14 s over the last climb and beside the door */
export const STORY_UP = 160;
/** a story line asks nothing of him: read, it is over once he has climbed or dropped STORY_UP, is at something that needs his eyes, or near the door. A tip
 *  he has not followed stays for all of these */
const storyOver = (s: Showing, env: TickEnv): boolean =>
  s.line.kind === 'story' && ((s.landedY !== undefined && env.py !== undefined && Math.abs(env.py - s.landedY) > STORY_UP) || !!env.eyes || !!env.nearGoal?.());
/** how far his x is from the thing a lesson is about (px) */
const placeOff = (at: LessonPlace, px: number): number => Math.max(0, at.x0 - px, px - at.x1);
const heldBack = (l: GuideLine, env?: TickEnv): boolean => (!!env?.offFeet && !!l.stands) || (!!env?.swinging && l.topic === 'gap' && l.move === 'jump') || (!!env?.laidAhead && general(l) && env.laidAhead(l));

export type GuideEvent =
  | { type: 'start'; show: Showing }
  | { type: 'end'; show: Showing; why: 'done' | 'read' | 'cap' | 'yield' | 'cut' | 'cleared' | 'tapped' };

/**
 * R-165.175: how many reading times a card stays when it is left unread (the app's queue; DotGuide.tsx sets it). The tools' readers
 * (tools/inspect: the first-timer and cast bots, dotPace) keep 1: a reader who taps each card once read, so what they measure is unchanged.
 */
export const FADE_K = 3;
/** help said again to who stands there is up so long (ms), by its words */
export const AGAIN_UP = { least: 2500, most: 6000 } as const;
/** a tap this soon after a card opens does not clear it (a stray touch as it opens); the card still takes the touch */
export const TAP_MIN_MS = 400;
/** 1-1 teaches the tap on Dot's first card that waits to be read (the story keeper's final words, 11-13; "I'll wait!" is Dot about
 *  herself). Said once a stage until he has cleared a card with a tap on this phone (dotGuideHelp.ts tapLearned). */
export const TAP_HINT = "Tap here when you've read it. I'll wait!";

/** (ENG-W5H) the view asks for quiet (GuideView.hushAll): what is up closes at once and what waits is let go, on every frame it asks */
export function hushAll(queue: GuideQueue, v: { hushAll?: boolean }, now: number): void {
  if (v.hushAll) queue.clear(() => true, now, true);
}


/** a room's line may not go up now: he is in another room, or at this one's door (GuideLine.room) */
const roomShut = (l: GuideLine, env: TickEnv): boolean => l.room !== undefined && (!!env.roomDoor || (env.room !== undefined && env.room !== l.room));
export class GuideQueue {
  /** `calm`: Dot toned down (CALM); `gapMs`: the least time from one line's start to the next's (Tips: TIPS_GAP_MS) */
  constructor(readonly calm = false, public gapMs: number = CALM.gapMs) {}
  /** (calm) the same words at most this many times a stage, and a warning's (dotSay.ts sets them for the help setting) */
  repeatMax: number = CALM.repeatMax;
  repeatWarn = Infinity;
  /** (calm) when the last line started, and the words said this stage: how often, and the move count when last said */
  private startedAt = -1e9;
  /** when the last line for who has just failed started (GuideLine.failed) */
  private failedAt = -1e9;
  private failedLine: GuideLine | null = null;
  /** how long he has played (TickEnv.played), else the queue's clock */
  private played(now: number): number {
    return this.lastEnv?.played ?? now;
  }
  /** the card up has been on the screen its whole reading time, counted in play */
  private readInPlay(cur: Showing, now: number): boolean {
    return cur.landedPlayed !== undefined && this.played(now) - cur.landedPlayed >= readMs(cur.hint ? `${cur.line.text} ${cur.hint}` : cur.line.text);
  }
  /** a level's help whose very words went up less than HELP_AGAIN_MS ago waits (a card cut short and coming back does not) */
  private helpWaits(w: Waiting, now: number): boolean {
    return !!w.line.help && !w.back && now - (this.heard.get(norm(w.line.text))?.at ?? -Infinity) < HELP_AGAIN_MS;
  }
  private failedWaits(l: GuideLine, now: number): boolean {
    // (between two helpers, the ladder and who saw him lose a second life. The ladder's own lines are paced by his put-backs, three at a new piece
    //  at the least: held back by these 6 s, 1-1's
    //  step line came when he had got up the step, helpLadderCadence.test)
    return !!l.failed && this.played(now) - this.failedAt < FAILED.apartMs && !(isLadder(l) && !!this.failedLine && isLadder(this.failedLine));
  }
  /** when the lines of the last 30 s started (Tips' TIPS_BUSY) */
  private starts: number[] = [];
  private heard = new Map<string, { n: number; base: number; /** when it last went up (ms) */ at: number; /** help: where he was, each time (px) */ px: Array<[number, number]> }>();
  /** (calm) when each line was last started, by key (for SAME_TIP) */
  private saidAt = new Map<string, number>();
  /** ENG-CARDLIFE (3): his x where each card first went up this stage (begin; the last tick's env.px) */
  private firstAt = new Map<string, number>();
  /** (calm) since when the showing move tip's thing has been out of view (-1: in view) */
  private goneSince = -1;
  /** (calm) a line is a first-time lesson's, or the next step of one: it is never held back by the gap */
  private static lessonish = (l: GuideLine) => l.source === 'lesson' || l.source === 'coach';
  private waiting: Waiting[] = [];
  private seq = 0;
  private n = 0;
  cur: Showing | null = null;
  /** when the last line ended (for the gaps) */
  private endedAt = -1e9;
  /** (ruling 2) the clock at the last tick */
  private lastTick = -1;
  /** (ruling 2) a windowed line's moment, kept as it starts: if it steps aside, it comes back only inside its window */
  private moments = new Map<string, Pick<Waiting, 't0' | 'paused' | 'at'>>();
  /** her last lines, newest first (for the pause menu) */
  history: GuideLine[] = [];
  /** story asides that have already given way once (they come back once, not over and over) */
  private yielded = new Set<string>();
  /** move tips that have hit their cap once (they come back once more, not over and over) */
  private capped = new Set<string>();
  /** the line on screen was taken down by its sender before its minimum time: it goes when that is up */
  private clearCur = false;
  /** the line that stepped out of a reveal's way last (stepAside) */
  private steppedOut: string | null = null;
  /** what happened on the last calls (the view and the tests read it) */
  events: GuideEvent[] = [];
  /** how many reading times a card left unread stays (FADE_K on the phone; 1: a reader who taps each card once read) */
  fadeK = 1;
  /** (the phone) the view reports when each card is on screen (onScreen): a card not yet on screen has not been seen (ENG-DQ ownCutIn) */
  seesScreen = false;
  /** the tap is still to be taught: Dot's first card that waits to be read carries TAP_HINT (once a stage) */
  tapHint = false;
  /** the cards waiting when he last cleared one with a tap (their seq): he asked for them, so they come after the breath alone */
  private tapSeq = -Infinity;

  /**
   * how long the card up stays if it is not tapped: its reading time (its hint's words too) times fadeK, or what its sender asked. A
   * warning is about this moment: it keeps its reading time.
   */
  holdFor(s: Showing): number {
    // (help said again to who stands there, saidAgain.ts: he has had it its 3x once. Now as long as it needs to be read, and away by itself till its twenty seconds are round; it stood there 16 s of every 20: the lead, 12-31)
    if (s.line.sits) return Math.min(AGAIN_UP.most, Math.max(AGAIN_UP.least, 1500 + 500 * wordCount(s.line.text)));
    const k = s.line.kind === 'danger' ? 1 : this.fadeK;
    return Math.max(readMs(s.hint ? `${s.line.text} ${s.hint}` : s.line.text) * k, s.line.ms ?? 0);
  }
  /**
   * (the phone, R-165.175) a move tip whose move he has just done stays until it has been up its reading time: "Run through petals to
   * pick them up." went 1.5 s after it came, at the first petal, and she "didn't know what she collected" (the real 1-2, before: 4 of 6
   * cards down before their reading time). A tip with a next step goes at once: the next step is about what he is doing now.
   */
  readDone = false;

  /**
   * He tapped the card: it goes now, read (a move tip too: he has read it). A tap in its first TAP_MIN_MS does nothing. The cards waiting
   * at this moment (the +N) then come one after another, a breath apart, whatever the calm gaps: he is reading at his own pace.
   */
  tap(now: number): boolean {
    const c = this.cur;
    if (!c || c.away || now - c.startedAt < TAP_MIN_MS) return false;
    this.events.push({ type: 'end', show: c, why: 'tapped' });
    this.cur = null;
    this.clearCur = false;
    this.endedAt = now;
    this.tapSeq = this.seq;
    if (c.hint) this.tapHint = false;
    return true;
  }

  /** the +N badge: the cards still to come now (not old news, not held back here), as a tapping player would see them next */
  pending(now: number, env?: TickEnv): number {
    let n = 0;
    for (const w of this.waiting) {
      if (heldBack(w.line, env) || env?.hush?.(w.line) || (!isUrgent(w.line) && !w.back && env?.stale?.(w.line)) || env?.late?.(w.line)) continue;
      const timed = !w.line.move || w.line.thing || ((w.line.soon || w.line.mech) && w.line.mech !== w.line.move && (w.base === undefined || w.base < 0));
      if (timed ? now <= w.until : !(w.base !== undefined && w.base >= 0 && env && env.moveCount(w.line.move!) > w.base)) n++;
    }
    return n;
  }

  /** a line with this key, or these same words (a lesson and a stage tip can say the same thing), is up or waiting */
  has(key: string, text?: string): boolean {
    const same = (l: GuideLine) => l.key === key || (text !== undefined && sameWords(l.text, text));
    return (!!this.cur && same(this.cur.line)) || this.waiting.some((w) => same(w.line));
  }

  /** a line that matches is up or waiting */
  holds(match: (l: GuideLine) => boolean): boolean {
    return (!!this.cur && match(this.cur.line)) || this.waiting.some((w) => match(w.line));
  }

  /** ENG-QUEUE4: lines that match are WAITING and none of them is up or has been on the card (the level's laid line may take their place) */
  waitingUnsaid(match: (l: GuideLine) => boolean): boolean {
    if (this.cur && match(this.cur.line)) return false;
    const w = this.waiting.filter((x) => match(x.line));
    return w.length > 0 && w.every((x) => !this.saidAt.has(x.line.key));
  }

  get size(): number {
    return this.waiting.length;
  }

  /**
   * ENG-DQ (ENG-33N): one of the level's own lines (GuideLine.laid, stageTeach) is still to be said (waiting, not old news), or is up and
   * has not yet had its reading time. At the door the clear card waits for it (engine.ts linesHold, set by DotGuide.tsx): a closing
   * line queued at the shrine is said, not lost.
   */
  ownPending(now: number): boolean {
    const c = this.cur;
    if (c && ownLine(c.line) && now - c.startedAt < Math.max(GUIDE.minShowMs, readMs(c.line.text))) return true;
    return this.waiting.some((w) => ownLine(w.line) && now <= w.until);
  }

  /** queue a line. An urgent line comes in at once over a lower line, which goes back to the front of the queue. */
  /**
   * (calm) may this line come in over the one up? A first-time lesson over a plain information or story line, and any tip over a story
   * aside (in 2-2 the opening aside held the first river's tip until he was at the water); only once the line up has been read its
   * minimum time (one cut sooner came back 10-15 s later, said twice: DOT-6). Until then it waits in the queue (tick tries again).
   */
  /** (ruling 1) the first-time hazard lesson that comes in over the card up: the one ruling 1 brings forward (cutsIn) */
  private hazardCuts(line: GuideLine, now: number): boolean {
    const cur = this.cur;
    return this.calm && !!line.hazard && !!cur && !isUrgent(cur.line) && !cur.line.hazard && !cur.line.stageTeach && !this.saidAt.has(line.key) && now >= CALM.startMs && now - cur.startedAt >= GUIDE.minShowMs;
  }
  private cutsIn(line: GuideLine, now: number): boolean {
    const cur = this.cur;
    // (nothing but a must or a warning over a thing's first lesson before it has been read: firstThing)
    if (cur && this.thingHolds(cur, now)) return false;
    // (on the phone a plain lesson waits until the card up has been read; a hazard about to hit or the stage's own teach line comes in at
    // the minimum time as before, and the card it cut comes back to be read in full: push's `heard`)
    // (the way on from where he stands may come in over the stage's own teach line, never sooner than that line's whole reading time)
    const overTeach = !!line.wayOn && line.source === 'lesson' && !!cur && cur.line.kind === 'teach' && !!cur.line.stageTeach && !GuideQueue.lessonish(cur.line);
    // (ENG-QUEUE ruling 1: a first-time hazard lesson shows BEFORE the hazard: it comes in over any card up, the level's own included, but a
    //  must, a warning or another hazard's, once that card has had its minimum time. The card cut comes back to be read in full (push))
    //  Only the first time it is shown: coming back once after a level's line came in over it, it waits its turn (no taking turns)
    //  Not over the level's own TEACH card (StageHint.teach, stageTeach) either: that card is its beat's lesson, and a stock lesson cutting it
    //  was P13's defect (1-3's trap tip, cut at 1.5 s by the snake's punch lesson: dotTeach.test). A deviation from "any card" put to the lead
    // (ENG-DOTQ: no general line comes in over the card up while the level's NEW line waits: that goes first, and the general line would be
    //  cut the moment it went up; wantLines job 6's move tip was, and lost)
    if (general(line) && this.waiting.some((w) => w.line !== line && this.ownFirst(w))) return false;
    if (this.hazardCuts(line, now)) return true;
    // (ENG-QUEUE4: the goal line goes next once the shrine is on screen: over ANY card up, once that card has had its minimum time)
    // (ENG-DOTQ: over the level's NEW line, not before that line's whole reading time: the goal line came due near it and waits behind it;
    //  and not while the level's new line waits: that goes first, and the goal line would be cut the moment it went up)
    if (line.goalNext && !!cur && !this.saidAt.has(line.key) && !this.waiting.some((w) => this.ownFirst(w)) && now - cur.startedAt >= (ownLine(cur.line) && !cur.rep ? Math.max(GUIDE.minShowMs, readMs(cur.line.text)) : GUIDE.minShowMs)) return true;
    // (ENG-DQ: the level's own line over a general card comes in by ownCutIn, from tick; a general line never cuts the level's own card
    //  before its whole reading time, whatever it is, and once read that card has been heard)
    if (cur && ownLine(line) && !ownLine(cur.line)) return false;
    const overOwn = !!cur && ownLine(cur.line) && general(line);
    const floor = overTeach && cur ? this.readFloor(cur) : overOwn && cur ? Math.max(GUIDE.minShowMs, readMs(cur.line.text)) : line.soon || line.stageTeach || !cur ? GUIDE.minShowMs : this.readFloor(cur);
    return this.calm && line.kind === 'teach' && !!cur && now >= CALM.startMs && now - cur.startedAt >= floor && (overTeach || cur.line.kind === 'story' || ((line.source === 'lesson' || !!line.stageTeach) && cur.line.kind === 'info'));
  }
  /**
   * (calm) ENG-DQ: the level's own line waiting comes in over a GENERAL card up once that card has been up its minimum time (the floor
   * the stage's teach line already came in over a plain line at, cutsIn; a line up that long has been heard, DOT-1, dotSay.ts keep). Not
   * over a warning or a must line, the level's own, 1-1's help ladder line (`anyway`) or the control test; not while nothing may start
   * (the goal card, danger, a moment the camera shows). The card cut counts as seen, except a first-time lesson: it comes once more, right
   * after the level's line, unless its move is done or its lesson is stale meanwhile (the lead's ruling, 10:22 AM 12-10).
   */
  private ownCutIn(now: number, env: TickEnv): boolean {
    const cur = this.cur;
    // (on the phone a card not yet on screen, Dot still flying in with it, has not been seen: the level's line takes its place at once, and
    //  it goes back to the front of the queue, unseen. 3-4 on the page: the dark card had the screen 0.6 s before 'Ooh. They hum...' was
    //  due, and her flight plus its minimum put the level's line 701 px past its spot)
    const unseen = this.seesScreen && !cur?.onScreen;
    // (nor over a thing's first lesson before it has been read, its thing still to come: firstThing)
    if (cur && this.thingHolds(cur, now)) return false;
    // (nor over a hazard's first lesson (GuideLine.hazard) before it has been on screen its minimum time: it came in to show before the
    //  hazard; then the level's line may come in as over any general card, and the lesson comes back once. ENG-QUEUE)
    if (cur?.line.hazard && (!cur.onScreen && this.seesScreen || now - cur.startedAt < GUIDE.minShowMs)) return false;
    // (ENG-DOTQ, the lead's GO 12-19 11:50 AM: THE LEVEL'S NEW LINE GOES FIRST. Its own line not yet heard (ownFirst) comes in AT ONCE over
    //  a general card up (a kit tip, a lesson, the goal line, an aside, a help tip), seen or not, a repeat or not: a line that came due near
    //  it never goes ahead of it (4-8: the collar teach, laid at x2850, waited behind the fern clue and the keeper's must; the spire line
    //  behind the goal line). Still ahead of it: a must or a warning (urgent: push), a first-time hazard lesson in its minimum time (above),
    //  danger and the goal card (below). (The level's own line said again never reaches the card on a calm queue: tick's repeat rule drops
    //  the same words, so it never holds the new one: queueLaid 5b)
    const first = (x: Waiting): boolean => this.ownFirst(x) && !heldBack(x.line, env) && !env.hush?.(x.line);
    // (the goal line waiting holds the level's other lines (it goes next, ENG-QUEUE4), but not its NEW one)
    if (this.waiting.some((x) => x.line.goalNext) && !this.waiting.some(first)) return false;
    const early = !!cur && !unseen && now - cur.startedAt < GUIDE.minShowMs;
    // (ENG-DOTQ: a FIRST showing that has just landed keeps the screen GUIDE.blinkMs: no blink. A repeat (Showing.rep) yields at once, as
    //  QUEUE4 ruled; it does not start when the level's line it would yield to is that close ahead (mayStart, TickEnv.laidSoon))
    if (cur?.landedAt !== undefined && !cur.rep && now - cur.landedAt < GUIDE.blinkMs) return false;
    if (!this.calm || !cur || !general(cur.line) || cur.line.anyway || cur.line.ctest || env.hold || env.danger || now < CALM.startMs) return false;
    let w: Waiting | null = null;
    for (const x of this.waiting) {
      if (!ownLine(x.line) || heldBack(x.line, env) || env.hush?.(x.line)) continue;
      // (before the card up has had its minimum time only the level's NEW line comes in)
      if (early && !first(x)) continue;
      // (a card coming back to be finished does not cut a hazard's lesson: it waits its turn, ENG-QUEUE)
      if (cur.line.hazard && x.back) continue;
      if (!w || rank(x.line) > rank(w.line) || (rank(x.line) === rank(w.line) && x.seq < w.seq)) w = x;
    }
    return !!w && !roomShut(w.line, env) && this.takeOver(w, now, env);
  }
  /** the line waiting `w` takes the place of the card up, which comes back as its kind does (ownCutIn, thingCutIn) */
  private takeOver(w: Waiting, now: number, env: TickEnv): boolean {
    const cur = this.cur!, unseen = this.seesScreen && !cur.onScreen, early = !unseen && now - cur.startedAt < GUIDE.minShowMs;
    // (`place`: a thing's lesson keeps which side of him its thing was on, or one already behind him would come back as if ahead)
    this.waiting.splice(this.waiting.indexOf(w), 1);
    this.events.push({ type: 'end', show: cur, why: 'cut' });
    const l = cur.line;
    // (the tap's lesson rode on the card cut: the next card that waits to be read carries it)
    if (cur.hint) this.tapHint = true;
    // (ENG-47FIX job 4: a WAYSIDE card (ruling 2's: laid, or a story aside) SAID (on screen, if only a moment: one cut before Dot landed
    //  with it comes next, as it was) and cut by the level's own line comes back only near its moment (Waiting.nearX: where that showing
    //  landed): LATE.px past it, it is dropped, never said again. 4-7 on the page: way.4-7 up at x 25,164, cut at 25,606 by the warm-air
    //  teach, came back at 34,526 on the next climb. A card a first-time hazard lesson cuts keeps its comeback in full (ENG-QUEUE ruling
    //  1: push); a card about a thing with a place (GuideLine.pastX: the fern clue) goes when the thing is behind him, as it did (behind);
    //  on a climb x stands still)
    // (the lead 4:23 PM: only a card that has had its FULL read time on screen may be dropped so; cut half-read, it comes back once,
    //  whole, at the next quiet moment wherever he is)
    const readWhole = now - (cur.landedAt ?? cur.startedAt) >= readMs(l.text);
    const wayBack = lateWindowed(l) && l.pastX === undefined && readWhole && env.px !== undefined ? { nearX: cur.landedX ?? env.px } : {};
    if (unseen || (early && !this.shownMin.has(l.key))) {
      // (never on screen: not heard, not said; it is next after the level's line, as it was)
      // (ENG-DOTQ: nor a card cut before it has EVER had its minimum time (a first showing, or one coming back to be finished: wantLines job
      //  6's move tip): not heard (DOT-1); it comes once more, right after. A card already seen its minimum is not brought back)
      const h = this.heard.get(norm(l.text));
      if (h) h.n = Math.max(0, h.n - 1);
      this.waiting.push({ line: l, place: cur.place, until: now + Math.max(GUIDE.backMs, waitFor(l)), seq: -++this.seq, base: l.move ? -1 : undefined, ...(unseen ? {} : wayBack) });
    } else if (firstTime(l) && !this.again.has(l.key)) {
      this.again.add(l.key);
      this.waiting.push({ line: l, place: cur.place, until: now + Math.max(GUIDE.backMs, waitFor(l)), seq: -++this.seq, base: l.move ? cur.base : undefined, again: true, ...wayBack });
    } else if (this.storyBack(l, now - cur.startedAt)) {
      // (ENG-MUST (3), the lead 12-15 6:07 PM: a story card cut before its whole reading time is said again in full, once, after the
      //  level's line: 4-2's wayside card cut at 1.5 s of its 14 s was lost)
      this.waiting.push({ line: l, place: cur.place, until: now + Math.max(this.readDone ? GUIDE.backReadMs : GUIDE.backMs, waitFor(l)), seq: -++this.seq, back: true, ...(w.line.place && !unseen ? { had: now - (cur.landedAt ?? cur.startedAt) } : {}), ...wayBack });
    }
    this.cur = null;
    this.clearCur = false;
    this.begin(w.line, now, w.line.move ? env.moveCount(w.line.move) : 0);
    if (w.had !== undefined) this.cur!.had = w.had;
    return true;
  }
  /** ENG-DOTQ: the keys of the cards that have been up their minimum time this stage (seen, DOT-1): marked each tick (markShown) */
  private shownMin = new Set<string>();
  /** the env of the last tick: push's cut-in asks it whether the line is held back where he is (heldBack) */
  private lastEnv: TickEnv | undefined;
  private markShown(now: number): void {
    if (this.cur && now - this.cur.startedAt >= GUIDE.minShowMs) this.shownMin.add(this.cur.line.key);
  }
  /** ENG-DOTQ: a waiting line that is the level's own (ownLine) and not yet heard: never started this stage (its key, or its words), or cut
   *  short and coming back to be read in full (Waiting.back). It goes first (best, ownCutIn) */
  private ownFirst(w: Waiting): boolean {
    return ownLine(w.line) && (!!w.back || (!this.saidAt.has(w.line.key) && !((this.heard.get(norm(w.line.text))?.n ?? 0) > 0)));
  }
  /** story cards cut short that have come back once (ENG-MUST (3): a second cut does not bring one back again) */
  private storyCut = new Set<string>();
  /** (ENG-MUST (3)) a story card cut after `up` ms comes back to be read in full: cut before its whole reading time, and the first time it is cut short. Marks it come back */
  private storyBack(l: GuideLine, up: number): boolean {
    if (l.kind !== 'story' || this.storyCut.has(l.key) || up >= readMs(l.text)) return false;
    this.storyCut.add(l.key);
    return true;
  }
  /** (B) a line is waiting that may start once the card up has gone (the usual breath aside) */
  private handOff(now: number, env: TickEnv): boolean {
    const b = this.best(now, env);
    if (!b || env.hold || (env.danger && !isUrgent(b.line) && !b.line.anyway)) return false;
    // (ENG-QUEUE ruling 3: read in full, it gives way to ANY line waiting: those waiting count as asked, as after a tap, so only the breath
    //  applies, not the calm gaps or the busy limit. 3-9's bat card held ~10 s and 4-3's cards ~3x with a line behind them)
    this.tapSeq = Math.max(this.tapSeq, this.seq);
    return true;
  }
  /** first-time lessons a level's line has come in over once (they come back once, not again) */
  private again = new Set<string>();

  /** how long a line must have been up before another may cut in over it and it counts as heard: its minimum time, or on the phone
   *  (readDone) its whole reading time: a newer line never cuts one short mid-read (R-165.175; 1-2: the petals card cut at 1.5 s) */
  private readFloor(cur: Showing): number {
    return this.readDone ? Math.max(GUIDE.minShowMs, readMs(cur.line.text)) : GUIDE.minShowMs;
  }

  /**
   * ENG-MUST (12-15): a must line not yet said comes in over another must card up (a stage warning, another locked-exit line) once that
   * card has had its minimum time. Urgent over urgent did not cut, and on the phone an untapped must card stays 3x its reading time
   * (holdFor): the locked exit's line waited it out, 11.5 s (CALM: a must line is never held back). The card cut comes back after it, to
   * be read in full (push's `heard`); a line already said (that card coming back, or the engine's line again at the door) never cuts, so
   * two must lines do not take turns. A warning (danger) is not cut: it is about this moment, and stays only its reading time.
   */
  private mustOver(line: GuideLine, now: number): boolean {
    const cur = this.cur;
    return !!cur && line.kind === 'must' && cur.line.kind === 'must' && cur.line.key !== line.key && !this.saidAt.has(line.key) && now - cur.startedAt >= GUIDE.minShowMs;
  }

  push(line: GuideLine, now: number): void {
    // (Dot's second rung, the same words with the place she flies to, waits behind the first while that is still up; it was dropped)
    if (!line.text || (line.help && line.at ? this.has(line.key, '') : this.has(line.key, line.text))) return;
    // (calm: a warning said often enough this stage, or one saying what another said a moment ago, is not said: tick's rules, here
    // too, for a warning that cuts in at once. 1-7's "Hide! Into a bush!" came 10 s after "Slide down in a bush to hide!")
    if (this.calm && line.kind === 'danger' && ((this.heard.get(norm(line.text))?.n ?? 0) >= this.repeatWarn || SAME_TIP.get(line.key)?.some((k) => now - (this.saidAt.get(k) ?? -1e9) < CALM.nearMs))) return;
    const cur = this.cur;
    // (a line held back where he is now (heldBack: on a liana, or the level's line about its thing just ahead, ENG-DOTQ) does not cut in)
    const lessonCut = !heldBack(line, this.lastEnv) && this.cutsIn(line, now);
    // (the lead's ruling (c), 12-17: a hazard lesson ruling 1 brings forward does not count toward Tips' busy limit: it is one more, as the
    //  busy rule allows a first-time hazard about to hit. 4-2's headwind teach met the limit behind the gap lesson and was lost)
    const forward = lessonCut && this.hazardCuts(line, now);
    if (cur && ((isUrgent(line) && !isUrgent(cur.line) && PRIORITY[line.kind] > PRIORITY[cur.line.kind]) || lessonCut || this.mustOver(line, now))) {
      this.events.push({ type: 'end', show: cur, why: 'cut' });
      // (it goes back in front of everything of its own priority, to be said again in full)
      // (calm: a plain line that a first-time lesson cut after it had been up its minimum time counts as heard, and is not said again)
      // (calm: and any line cut once it has been up its minimum time has been seen: it is not said twice, DOT-6. "The Sky Sovereign is
      // hunting" came again 11 s after a warning cut it)
      const up = now - cur.startedAt;
      const floor = this.readFloor(cur);
      const heard = (lessonCut && up >= floor) || (this.calm && up >= floor && !cur.line.move);
      // (on the phone it waits longer: the cards ahead of it stay till tapped, up to 3x their reading time, and it is being finished)
      // (ENG-47FIX: a WAYSIDE card with no place of its own, on screen and cut by anything but a first-time hazard lesson (ENG-QUEUE
      //  ruling 1 keeps that comeback), comes back only near where that showing landed (Waiting.nearX): 4-7's way.4-7, up 4.2 s, cut by
      //  the climb lesson at x 31,576, came again at 34,526: the lead's 3:38 ruling, whole and exactly once)
      //  (the lead 4:23 PM: only once it has had its FULL read time on screen; cut half-read (way.4-7 up 4.2 s of its 7.5 s), it comes
      //  back once, whole, wherever he is)
      const wayNear = waysideCard(cur.line) && cur.line.pastX === undefined && cur.onScreen && !line.hazard && now - (cur.landedAt ?? cur.startedAt) >= readMs(cur.line.text) && this.lastEnv?.px !== undefined ? { nearX: cur.landedX ?? this.lastEnv.px } : {};
      if (!heard && (cur.line.kind !== 'story' || this.storyBack(cur.line, up))) this.waiting.push({ line: cur.line, until: now + Math.max(this.readDone ? GUIDE.backReadMs : GUIDE.backMs, waitFor(cur.line)), seq: -++this.seq, base: cur.line.move ? cur.base : undefined, ...(this.readDone ? { back: true } : {}), ...(isUrgent(line) ? { cutBack: true } : {}), ...wayNear });
      this.cur = null;
      this.begin(line, now, 0);
      if (forward) this.starts.pop();
      return;
    }
    this.waiting.push({ line, until: now + waitFor(line), seq: ++this.seq, base: line.move ? -1 : undefined, t0: now });
  }

  /**
   * The sender says the moment has passed: take its line down (and any of its waiting lines that match). A line up less than its
   * minimum time stays until that is up, unless `now` is asked for (the player turned tips off).
   */
  clear(match: (l: GuideLine) => boolean, now: number, at = false): void {
    this.waiting = this.waiting.filter((w) => !match(w.line));
    if (this.cur && match(this.cur.line)) {
      if (!at && this.cur.line.key !== this.steppedOut && now - this.cur.startedAt < GUIDE.minShowMs) {
        this.clearCur = true;
        return;
      }
      this.clearCur = false;
      this.events.push({ type: 'end', show: this.cur, why: 'cleared' });
      this.cur = null;
      this.endedAt = now;
    }
  }

  /**
   * A reveal begins with this line up: it steps out of the way and comes back after (not one he has read and left, Showing.away; nor one whose moment has passed already, clear(): cut short by a guardian's own word it came back when nobody was left to take it down, and stood 14 to 16 s, once through the whole end of 4-10, ENG-W5G). Has it been up its minimum time, and its moment passes now, it goes at once: it counted as a new
   * line, stood there 1.5 s more, and the next one came 2 s late and was read for 1.3 s (a guardian's room: Dot's time is over and the reveal begins in one step; 1-10 on the real page, 12-30, ENG-W6LIGHTS)
   */
  stepAside(now: number): void {
    const cur = this.cur;
    if (!cur) return;
    const seen = now - cur.startedAt >= GUIDE.minShowMs;
    const over = !!cur.away || this.clearCur;
    this.clear((q) => q.key === cur.line.key, now, true);
    if (over) return;
    this.push(cur.line, now);
    if (seen) this.steppedOut = cur.line.key;
  }
  /** (WayPlace) he has left the place this line belongs to: it goes, up or waiting. True when it had not been read whole (it may be said again) */
  leave(key: string, now: number): boolean {
    const unread = this.unread(key, now);
    this.clear((l) => l.key === key, now, true);
    return unread;
  }
  /** it waits its turn, or is up and has not had its reading time */
  unread(key: string, now: number): boolean {
    const c = this.cur?.line.key === key ? this.cur : null;
    return c ? now - c.startedAt < readMs(c.line.text) || (this.seesScreen && !c.onScreen) : this.waiting.some((w) => w.line.key === key);
  }

  /**
   * A want is calmed (engine.ts GuideOpts `closes`): every line about it (GuideLine.about), up or waiting, a card that waits to be
   * tapped too, is done at once, and its calmed line (`line`, when it has one) is said AT ONCE, while the animal is in view. A line up
   * about something else (a move tip, a lesson, an aside, a story line) steps aside as a line cut in over does (push): back to the
   * front of what waits, behind the calmed line, to be said again in full: never lost while it still matters, but it waits as any line
   * does (`again`, not `back`): a lesson he has passed (env.stale), a move tip whose move he has done, a tip about a thing behind him
   * is dropped, never said again (job 6b: 3-9's "Slide your thumb down to climb down." came back with him 1,600 px past the vine); a
   * stage's move tip still ends by its own passing rule (clear); one with no place of its own keeps `at`, his x as it steps aside, as
   * its place, so walking on past it drops it too (job 7a). ENG-CAM39: 3-9's "Look! It's copying you." waited 4.7 s behind the bat's own teach card; the cub's calmed line ~3 s
   * behind a move tip he could not pass while seated on its bough (job 6)
   */
  closeAbout(id: string, line: GuideLine | null, now: number, at?: number): void {
    this.clear((l) => !!l.about?.includes(id), now, true);
    if (!line || !line.text || this.has(line.key, line.text)) return;
    const cur = this.cur;
    if (cur) {
      this.events.push({ type: 'end', show: cur, why: 'cut' });
      // (`at`: his world x as it steps aside. A line with no place of its own keeps that spot as its place (GuideLine.pastX): once he
      //  has walked on past it (dotBehind.ts BEHIND_PX) it is old news and dropped, never said again; still there, it comes back.
      //  Job 7a: 3-9's "Slide your thumb down to climb down." came back 1,373 px past the vine: he left the bough on the cub's walk,
      //  never climbing down, so its lesson never went stale)
      const back = cur.line.pastX === undefined && at !== undefined && Number.isFinite(at) ? { ...cur.line, pastX: at } : cur.line;
      // (one he has read and left, Showing.away, does not)
      if (!cur.away) this.waiting.push({ line: back, until: now + Math.max(this.readDone ? GUIDE.backReadMs : GUIDE.backMs, waitFor(cur.line)), seq: -++this.seq, base: cur.line.move ? cur.base : undefined, again: true });
      this.cur = null;
    }
    this.begin(line, now, 0);
  }

  /**
   * He is through a room's door (GuideLine.room): every line of that room is over. Up, it goes at once, read or not: its least time counts only
   * while he is in the room. Waiting, it is never said. One he never had time to see is handed back unseen (takeDropped), so a lesson stays untaught
   */
  leaveRoom(room: number, now: number): void {
    const c = this.cur;
    for (const w of this.waiting) if (w.line.room === room && !this.saidAt.has(w.line.key)) this.dropped.push(w.line);
    if (c?.line.room === room && (now - c.startedAt < GUIDE.minShowMs || (this.seesScreen && !c.onScreen))) this.dropped.push(c.line);
    this.clear((l) => l.room === room, now, true);
  }

  /** what is up and what waits, now */
  lines(): GuideLine[] { return [...(this.cur ? [this.cur.line] : []), ...this.waiting.map((w) => w.line)]; }
  /**
   * These lines are over, for he is somewhere else (dotBehind.ts SetDown): as in leaveRoom, up it goes at once, read or not, and waiting it is never said. The level's own lines and an urgent one stay, and so does help for
   * who has just failed (GuideLine.failed): it is about the place he fell at, and is read at his flag, a screen and more away (REL-52, 12-26: every such line was gone the moment he was set back). One he never had
   * the time to see is handed back (takeDropped, and here): its thing teaches it when he is by it again
   */
  over(those: readonly GuideLine[], now: number): GuideLine[] {
    const gone = new Set(those.filter((l) => general(l) && !l.failed)), c = this.cur, unseen: GuideLine[] = []; if (!gone.size) return unseen;
    for (const w of this.waiting) if (gone.has(w.line) && !this.saidAt.has(w.line.key)) unseen.push(w.line);
    if (c && gone.has(c.line) && (now - c.startedAt < GUIDE.minShowMs || (this.seesScreen && !c.onScreen))) unseen.push(c.line);
    this.dropped.push(...unseen); this.clear((l) => gone.has(l), now, true); return unseen;
  }

  /** the lines the queue's own rules dropped before they were ever said (tick), since the last takeDropped */
  private dropped: GuideLine[] = [];
  /** take the lines dropped unseen since the last call (DotGuide: a lesson among them is handed back to the engine as untaught) */
  takeDropped(): GuideLine[] {
    const d = this.dropped;
    this.dropped = [];
    return d;
  }

  /** drop the waiting lines that match (the line up stays) */
  dropWaiting(match: (l: GuideLine) => boolean): void {
    this.waiting = this.waiting.filter((w) => !match(w.line));
  }

  /** forget everything (a new run of the stage) */
  reset(): void {
    this.waiting = [];
    this.cur = null;
    this.clearCur = false;
    this.endedAt = -1e9;
  }

  /**
   * A THING'S FIRST LESSON GOES BEFORE EVERY OTHER CARD (GuideLine.place; the lead, 12-22): it must be up before he reaches the thing. It is
   * outside the gaps and the busy limit (mayStart), first in the queue, and comes in over the card up (thingCutIn), which comes back. Only a
   * must or a warning goes ahead of it. Two waiting: the one whose thing is nearer him, then the other. (5-1: the stump's was sent 550 px
   * short of it with no card up, and waited behind Tips' two in 30 s till he had run past: 1 page play of 16 had it in time, DIRECT-51)
   */
  private firstThing(env?: TickEnv): Waiting | null {
    if (this.waiting.some((w) => isUrgent(w.line) && !heldBack(w.line, env))) return null;
    let best: Waiting | null = null;
    for (const w of this.waiting) {
      if (!w.line.place || w.place?.gone || heldBack(w.line, env) || env?.hush?.(w.line)) continue;
      if (!best || (env?.px !== undefined && placeOff(w.line.place, env.px) < placeOff(best.line.place!, env.px))) best = w;
    }
    return best;
  }
  /** a thing's first lesson is up, its thing not yet behind him, and it has not had its reading time */
  private thingHolds(cur: Showing, now: number): boolean {
    return this.calm && !!cur.line.place && !cur.place?.gone && now - cur.startedAt < this.readFloor(cur);
  }
  /** (firstThing) it comes in over the card up: at once over one not yet on the screen, else once that one has had its minimum time. Never over
   *  a must, a warning, or another thing's first lesson whose thing is nearer him and not yet behind. The card cut comes back (takeOver) */
  private thingCutIn(now: number, env: TickEnv): boolean {
    const cur = this.cur, w = this.firstThing(env);
    if (!cur || !w || !this.calm || !this.mayStart(w, now, env)) return false;
    const l = cur.line;
    if (isUrgent(l) || l.anyway || l.ctest) return false;
    if (l.place && !cur.place?.gone && env.px !== undefined && placeOff(l.place, env.px) <= placeOff(w.line.place!, env.px)) return false;
    const unseen = this.seesScreen && !cur.onScreen;
    if (!unseen && now - cur.startedAt < GUIDE.minShowMs) return false;
    return this.takeOver(w, now, env);
  }

  private best(now: number, env?: TickEnv): Waiting | null {
    const first = this.firstThing(env);
    if (first) return first;
    let best: Waiting | null = null;
    // (ENG-QUEUE4: the goal line waiting goes before everything else waiting; ENG-DOTQ: but the level's NEW line (ownFirst) goes before it)
    const goal = this.waiting.find((w) => w.line.goalNext && !heldBack(w.line, env) && !env?.hush?.(w.line));
    if (goal && !this.waiting.some((w) => this.ownFirst(w) && !heldBack(w.line, env) && !env?.hush?.(w.line))) return goal;
    for (const w of this.waiting) {
      if (heldBack(w.line, env) || env?.hush?.(w.line) || this.failedWaits(w.line, now)) continue;
      if (this.helpWaits(w, now)) continue; // (it waits, and holds nobody up)
      // (a stage's own teach line outranks the stock lines of its priority waiting with it, R-165.147: 1-3's trap tip queued behind the
      // gap's and the foe's lessons and came after the first trap)
      // (and a story line the stage's data lays goes before the asides and the plain information waiting with it: GuideLine.laid)
      const pw = rank(w.line);
      const pb = best ? rank(best.line) : -1;
      if (!best || pw > pb || (pw === pb && w.seq < best.seq)) best = w;
    }
    return best;
  }

  private begin(line: GuideLine, now: number, base: number): void {
    // (ENG-CARDLIFE job 4: ONE card per gust. A tip about a thing of a gust lane (the chimes) going up says what that lane's zone line would:
    //  a gust is coming. Its zone line still waiting is not said after it (4-6 on the page: the gust line sent first waited behind the chime
    //  tip and came up after it). The zone line up first keeps the tip after it: they teach two things, the beat and then the chimes)
    // (the lead's ruling (B), 12-19 7:55 PM: only a gust line that is not a first-time teach: DotSay.say strips the mech of a line whose thing
    //  is already taught, so one that still carries it teaches how to read the beat, and is said: queueThree.test 1)
    if (line.gustLane !== undefined && line.named) this.waiting = this.waiting.filter((w) => !(w.line.gustLane === line.gustLane && !w.line.named && !w.line.mech));
    const rep = this.saidAt.has(line.key) || (this.heard.get(norm(line.text))?.n ?? 0) > 0;
    this.cur = { line, startedAt: now, base, n: ++this.n, ...(rep ? { rep } : {}) };
    // (the tap's lesson: on Dot's first card that waits to be read; a move tip closes when its move is done, and Pokey's own thought
    // is not hers)
    if (this.tapHint && !line.sits /* (it goes by itself: "I'll wait!" stood on it and she did not, 9-7, 12-31) */ && !line.move && !isUrgent(line) && line.who === 'Dot' && line.capMs === undefined) {
      this.cur.hint = TAP_HINT;
      this.tapHint = false;
    }
    this.startedAt = now;
    if (line.failed) { this.failedAt = this.played(now); this.failedLine = line; }
    this.starts = [...this.starts.filter((t) => now - t < BUSY_WINDOW_MS), now];
    this.goneSince = -1;
    const k = norm(line.text);
    this.heard.set(k, { n: (this.heard.get(k)?.n ?? 0) + 1, base, at: now, px: [...(this.heard.get(k)?.px ?? []), ...(line.help && !line.sits ? [[this.lastEnv?.px ?? 0, this.lastEnv?.py ?? 0] as [number, number]] : [])] });
    this.saidAt.set(line.key, now);
    if (!this.firstAt.has(line.key) && this.lastEnv?.px !== undefined) this.firstAt.set(line.key, this.lastEnv.px);
    this.history = [line, ...this.history.filter((h) => h.key !== line.key)].slice(0, GUIDE.historyN);
    this.events.push({ type: 'start', show: this.cur });
  }

  /** run the clock: ends the line on screen when it is done, and starts the next one when it may */
  /** where a lesson's thing is to him now (GuideLine.place) */
  private lookPlace(at: LessonPlace, was: PlaceSeen | undefined, env: TickEnv): PlaceSeen | undefined {
    if (env.px === undefined) return was;
    const px = env.px, side = was?.side ?? ((at.x0 + at.x1) / 2 >= px ? 1 : -1);
    const on = !env.offView?.({ x: Math.max(at.x0, Math.min(at.x1, px)), y: at.y });
    return { side, seen: on || !!was?.seen, gone: (side > 0 ? px > at.x1 + PLACE_PAST : px < at.x0 - PLACE_PAST) || (!!was?.seen && !on) };
  }

  tick(now: number, env: TickEnv): Showing | null {
    // old news goes first (a tip for a spot he has long run past). A move tip is not old news until its move is done: it waits for
    // that, however long, so it is never dropped unseen
    // A move tip for a move he has already done this stage is not said at all (QA v189: "Flick up again midair" came 21 s after she
    // had been double jumping)
    // (the next step of a lesson still comes, in its place)
    this.markShown(now);
    this.lastEnv = env;
    const skipped: GuideLine[] = [];
    const before = this.waiting;
    const dt = this.lastTick >= 0 ? Math.max(0, now - this.lastTick) : 0;
    this.lastTick = now;
    this.waiting.forEach((w) => { if (w.line.place) w.place = this.lookPlace(w.line.place, w.place, env); });
    const mates = new Map(this.cur?.line.moment ? [[this.cur.line.moment.id, this.cur.line.who]] : []);
    this.waiting = this.waiting.filter((w) => {
      if (w.place?.gone) return false;
      // (held till he stands: talk may fall away meanwhile, A LESSON NEVER (the lead, 12-23): its waiting starts again as he is up; ENG-W6LEAF)
      if (env.offFeet && w.line.stands && teaches(w.line)) w.until = Math.max(w.until, now + waitFor(w.line));
      // (a word about a fall, cut short: its moment has gone, it never comes back)
      if (w.line.brief && (w.back || w.again)) return false;
      // (a line on a moment, GuideLine.moment: its clock stands still behind the other lines of the same moment, and where nothing may start)
      if (w.line.moment && inWindow(w)) {
        const m = w.line.moment;
        // (an ANSWER, another speaker's line behind one of the same moment, follows that one wherever he is by then, within the same time (the lead,
        //  12-22). 5-4's end: he climbs on to the door from the bow, and Pokey's "It knows where we're going." was dropped while Dot's "It bowed.
        //  Why did it bow?" was still up)
        if (mates.has(m.id) && mates.get(m.id) !== w.line.who) w.answers = true;
        if (mates.has(m.id) || env.hold || env.hush?.(w.line)) w.paused = (w.paused ?? 0) + dt;
        if (now - w.t0! - (w.paused ?? 0) > LATE.momentMs || (!w.answers && env.offView?.(m))) return false;
        mates.set(m.id, w.line.who);
      } else
      // (ENG-QUEUE ruling 2: a laid line or an aside past its moment, LATE.ms or LATE.px, is dropped unsaid. Its clock stands still while
      //  nothing may start (the stage-start goal card) or a moment the camera shows hushes it: it is said a breath after that moment)
      if (w.t0 !== undefined && !w.back && lateWindowed(w.line)) {
        // (ENG-47FIX item 3: a wayside card held for the level's own line (laid just ahead, or up now) keeps its moment: its clock stands
        //  still and its place moves with him, so it shows once, whole, after that line)
        //  (only a card the line laid ahead held back: one queued behind a level line already up is ruling 2's, dropped past its moment)
        if (waysideCard(w.line) && env.laidWhole?.()) w.heldFor = true;
        const forOwn = !!w.heldFor && (!!env.laidWhole?.() || (!!this.cur && ownLine(this.cur.line)));
        // (and nothing may start under the goal card, nor in a stage's first seconds: a line laid at the start keeps its place with him till then.
        //  5-4's "Hands off the silk." was lost to anyone who ran from the first frame: 600 px on before Dot may speak)
        const opening = !!env.hold || (this.calm && now < CALM.startMs);
        if ((forOwn || opening) && env.px !== undefined) w.at = env.px;
        if (opening || env.hush?.(w.line) || forOwn) w.paused = (w.paused ?? 0) + dt;
        if (w.at === undefined && env.px !== undefined) w.at = env.px;
        if (now - w.t0 - (w.paused ?? 0) > LATE.ms || (w.at !== undefined && env.px !== undefined && Math.abs(env.px - w.at) > LATE.px)) return false;
      }
      // (ENG-CARDLIFE (3), the lead's GO 12-19 5:59 PM: a card a must or a warning cut short comes back to be read in full only while he is
      //  near where it first went up: LATE.px past it, its moment has gone, and it is dropped. 4-8 on the page: the rocks teach, landed x 730,
      //  cut by the rock-hit must at 1,842, came back at 3,300 and held the collar say. A must is never dropped; on a climb x stands still)
      if (w.cutBack && !isUrgent(w.line) && env.px !== undefined) {
        const at = this.firstAt.get(w.line.key);
        if (at !== undefined && Math.abs(env.px - at) > LATE.px) return false;
      }
      if (w.nearX !== undefined && env.px !== undefined && Math.abs(env.px - w.nearX) > LATE.px) return false;
      if (w.heldFor && env.nearGoal?.()) return false;
      // (a tip whose thing he has done already is not said, nor anything after it)
      if (!isUrgent(w.line) && !w.back && env.stale?.(w.line)) return false;
      if (env.late?.(w.line)) return false;
      // (calm) words said often enough this stage, or a move tip whose move he has done since it was said, are not said again
      // (calm) the same warning again and again as the eagle passes is nagging: at most repeatWarn times a stage
      if (this.calm && w.line.kind === 'danger' && (this.heard.get(norm(w.line.text))?.n ?? 0) >= this.repeatWarn) return false;
      // (nor a warning that says what another said a moment ago, in other words: SAME_TIP's watcher calls)
      if (this.calm && w.line.kind === 'danger' && SAME_TIP.get(w.line.key)?.some((k) => now - (this.saidAt.get(k) ?? -1e9) < CALM.nearMs)) return false;
      // (job 10: a line about a want that has left the view is over, waiting too)
      if (w.line.about?.length && env.away?.(w.line)) return false;
      if (env.voiceless?.(w.line)) return false;
      // (ENG-DQ: a general tip about a thing behind him is old news, waiting or cut short: dropped, with its next steps)
      if (general(w.line) && env.behind?.(w.line)) return false;
      if (this.calm && !isUrgent(w.line)) {
        const h = this.heard.get(norm(w.line.text));
        if (h && w.line.help && !w.line.sits && !w.back && h.px.filter(([x, y]) => Math.abs(x - (env.px ?? 0)) <= LATE.px && Math.abs(y - (env.py ?? 0)) <= LATE.px).length >= HELP_MAX) return false;
        // (HELP is no reminder: who misses the same thing again further on is told again, and she flies there with the same words the second time. Whoever sends it counts his misses; HELP_AGAIN_MS apart, `best`)
        // (a card cut short mid-read is the same saying, being finished: not a repeat; nor a first-time lesson a level's line came in over,
        //  said once more, unless its move has been done since)
        // (help for who has just failed is never a repeat, but for the words the other helper has only just said: at a rope both the watch and the
        //  ladder say "Slide your thumb to creep along.", at his second and his third fall there)
        const f = this.failedLine;
        if (w.line.failed && f && isLadder(f) !== isLadder(w.line) && sameWords(f.text, w.line.text) && this.played(now) - this.failedAt < FAILED.sameMs) return false;
        if (h && !w.back && !w.line.failed && ((h.n >= this.repeatMax && !w.again && !w.line.help) || (w.line.move && env.moveCount(w.line.move) > h.base))) {
          if (w.line.next) skipped.push(w.line.next);
          return false;
        }
        // (nor a stage line that says what its pair said a moment ago, in other words: SAME_TIP)
        if (SAME_TIP.get(w.line.key)?.some((k) => now - (this.saidAt.get(k) ?? -1e9) < CALM.nearMs)) return false;
      }
      const m = w.line.move;
      // (ENG-QUEUE2: a first-time line about a thing whose place is known (mech, pastX: a zone's first line) is not dropped by time while
      //  that thing is still ahead of him: it waits as long as THING_AHEAD_MS more, and goes once the thing is behind him (above). 4-6 on the
      //  page: the wind's first line waited out Pokey's aside and the chime card, 9 s as information, and was dropped with the wind ahead)
      if (!m || w.line.thing) return now <= w.until || (!!w.line.mech && w.line.pastX !== undefined && !w.back && now <= w.until + THING_AHEAD_MS);
      // (a first-time hazard or a new thing is not taught by a jump made somewhere else: 2-1's first river lost the water's lesson
      // because he had jumped a bank before it came. It waits as a line does, and once up stays until he does the move. A tip whose
      // thing is the move itself, the double jump's, is learned by doing it: QA v189)
      if ((w.line.soon || w.line.mech) && w.line.mech !== m && (w.base === undefined || w.base < 0)) return now <= w.until;
      if (w.base === undefined || w.base < 0) {
        if (env.moveCount(m) > 0) {
          if (w.line.next) skipped.push(w.line.next);
          return false;
        }
        w.base = env.moveCount(m);
      }
      return env.moveCount(m) <= w.base;
    });
    // (a line the rules above took out that was never said: handed to the guide as dropped unseen (takeDropped): a lesson among them
    //  is not taught, and the engine may teach it at the next thing of its kind. ENG-CAM39 job 8: 'taught' means SHOWN)
    if (this.waiting.length < before.length) for (const w of before) if (!this.waiting.includes(w) && !this.saidAt.has(w.line.key)) this.dropped.push(w.line);
    for (const n of skipped) this.push(n, now);
    // (ENG-MUST: a must line that came while a must card up was still new comes in once that card has had its minimum time, mustOver)
    if (this.cur) {
      const w = this.waiting.find((x) => this.mustOver(x.line, now) && !heldBack(x.line, env) && !env.hush?.(x.line));
      if (w) {
        this.waiting.splice(this.waiting.indexOf(w), 1);
        this.push(w.line, now);
      }
    }
    // (calm: a lesson that came while the line up was still new comes in once that line has had its minimum time, DOT-6)
    if (this.cur && this.calm) {
      const w = this.waiting.find((x) => !heldBack(x.line, env) && this.cutsIn(x.line, now));
      if (w) {
        this.waiting.splice(this.waiting.indexOf(w), 1);
        this.push(w.line, now);
      }
    }
    // (a line about a want whose want has left the view (env.away, about 1 s out) ends; up less than its minimum time it was not seen:
    //  dropped unseen. Job 10: 3-9's 'Look! It's copying you.' stayed up ~12 s while he walked 2,500 px on, the bat off screen)
    if (this.cur && this.cur.line.about?.length && env.away?.(this.cur.line)) {
      const c = this.cur;
      this.events.push({ type: 'end', show: c, why: 'cleared' });
      if (now - c.startedAt < GUIDE.minShowMs) this.dropped.push(c.line);
      this.cur = null;
      this.endedAt = now;
    }
    // (a lesson card up whose move he is now doing (env.stale: the rope's as he grabs it) ends at once; up less than its minimum time it
    //  was not seen: handed to the guide as dropped unseen, untaught (takeDropped). Job 9b: 3-9's 'Flick up by the post to grab on.'
    //  came up as he grabbed the root and stayed 2.5 s while he hung)
    if (this.cur && this.cur.line.source === 'lesson' && env.stale?.(this.cur.line)) {
      const c = this.cur;
      this.events.push({ type: 'end', show: c, why: 'cleared' });
      if (now - c.startedAt < GUIDE.minShowMs) this.dropped.push(c.line);
      this.cur = null;
      this.endedAt = now;
    }
    // (ENG-DQ: the level's own line comes in over a general card that has had its minimum time)
    if (this.thingCutIn(now, env) || this.ownCutIn(now, env)) return this.cur;
    const cur = this.cur;
    if (cur) {
      const age = now - cur.startedAt;
      const l = cur.line;
      if (l.place) cur.place = this.lookPlace(l.place, cur.place, env);
      let why: 'done' | 'read' | 'cap' | 'yield' | 'cleared' | null = null;
      const shown = age >= GUIDE.minShowMs;
      if (this.clearCur) {
        if (shown) why = 'cleared';
      } else if (!isUrgent(l) && !l.ctest && this.readInPlay(cur, now) && this.waiting.some((w) => w.line.failed && !heldBack(w.line, env) && !this.failedWaits(w.line, now) && !this.helpWaits(w, now))) {
        // (help for who has just failed is not kept waiting by words he has had time to read, blinking or not: 4-4 on the page, a player who fell
        //  three times had the ropes' line up 21 s and no help, for on her clock it was unread)
        why = 'read';
      } else if (l.capMs !== undefined && age >= Math.max(GUIDE.minShowMs, l.capMs)) {
        why = 'read';
      } else if (cur.place?.gone && age >= Math.max(GUIDE.minShowMs, readMs(l.text))) {
        // (a lesson read, its thing gone by: GuideLine.place)
        why = 'read';
      } else if (general(l) && env.behind?.(l) && age >= Math.max(GUIDE.minShowMs, readMs(cur.hint ? `${l.text} ${cur.hint}` : l.text))) {
        // (ENG-DQ: a general card about a thing behind him goes once read: not its unread 3x, nor a move tip's cap. It does not come back)
        why = 'read';
      } else if (l.thing && age >= GUIDE.thingYieldMs && this.best(now, env)?.line.kind === 'teach') {
        // (a tip about a thing he has had a fair look at gives way to the next thing's: that one is coming up now)
        why = 'read';
      } else if (l.move) {
        const gone = this.calm && !!env.gone?.(l);
        if (!gone) this.goneSince = -1;
        else if (this.goneSince < 0) this.goneSince = now;
        if (env.moveCount(l.move) > cur.base) {
          // (held for reading on the phone, unless the stage's own teach line or a hazard about to hit is waiting: that moment wins)
          const pressing = (b: Waiting | null) => !!b && (ownLine(b.line) || !!b.line.soon || isUrgent(b.line));
          if (shown && (!this.readDone || !!l.next || age >= readMs(l.text) || pressing(this.best(now, env)))) why = 'done';
        } else if (heldBack(l, env)) {
          if (shown) why = 'yield';
        } else if (this.calm && shown && (age >= CALM.moveCapMs || (gone && now - this.goneSince >= CALM.goneMs))) {
          // (calm: its moment has passed; it does not come back, and a lesson's next step does not follow it)
          why = 'cap';
        } else if (age >= GUIDE.moveCapMs) why = 'cap';
        else if (age >= readMs(l.text)) {
          // (read: it steps aside for a more important line, or for a puzzle's first line or a new thing's, which belong to now)
          const b = this.best(now, env);
          // (and a stock lesson's tip, read, for the stage's own teach line at its beat: it comes back once after, R-165.147)
          if (b && b.line.kind !== 'story' && (PRIORITY[b.line.kind] > PRIORITY[l.kind] || b.line.step === 'name' || (!!b.line.mech && !l.mech) || (!!b.line.stageTeach && !l.stageTeach && GuideQueue.lessonish(l)))) why = 'yield';
          // (ENG-DQ: a move tip of the level's own, read, gives way to the level's next line: it has been read, and does not come back)
          else if (ownLine(l) && ownOf(b)) why = 'read';
        }
      } else if (age >= this.holdFor(cur)) why = 'read';
      // (ENG-CARDLIFE, the lead's GO 12-19 5:58 PM: a CARD'S LIFE. On the phone a card left unread stays its 3x (holdFor) for a slow reader
      //  standing still; once it has had its whole reading time AND he has moved on, LATE.px (a line's moment) from where it landed, it has
      //  been read and leaves, so the next line waiting shows where it was laid. A must waits for its tap; nothing ends before its reading
      //  time. 4-7 on the page: the warm-air card, held its 21 s in the air (handOff waits out danger), lost the wayside behind it)
      else if (this.fadeK > 1 && !isUrgent(l) && age >= Math.max(GUIDE.minShowMs, readMs(cur.hint ? `${l.text} ${cur.hint}` : l.text)) && movedOn(cur, env)) why = 'read';
      // (a card that has had its whole reading time and stays only because it was not tapped gives way to a story line the stage's
      //  data lays: it has been read, and that line is this moment's. It does not come back)
      // (ENG-DQ: and to the level's own teach line too: on the page 3-4's "Ooh. They hum..." card, unread, held its 3x and the next teach line
      //  waited 15 s behind it, 1,228 px past its spot)
      // (and the level's own warning too, once read: it came in at once, and on the phone, unread, it held 3-3's next line 19 s, sayspage.
      //  A must-know card of the game's own, the locked exit's, still stays: storySeen.test)
      // (a line a thing's lesson cut short owes the level's next line only the rest of its reading time: 5-1's "Is something following us?", cut 2 s in
      //  and read again whole, held its answer 620 px past its spot, 2 of 16 page plays)
      else if ((!isUrgent(l) || ownLine(l)) && age >= Math.max(GUIDE.minShowMs, readMs(cur.hint ? `${l.text} ${cur.hint}` : l.text) - (cur.had ?? 0)) && ownOf(this.best(now, env))) why = 'read';
      // (ENG-MUST (B), the lead 12-15 6:43 PM: on the phone any card that has had its whole reading time gives way to a line waiting that may
      //  start; it has been read, and does not come back. It stays its untapped 3x (R-165.175, the slow reader) only while nothing waits:
      //  4-3's note, 27.5 s to read, held the panel and Dot's molting line 82.5 s. A must-know card still stays: storySeen.test)
      else if (this.fadeK > 1 && !isUrgent(l) && age >= Math.max(GUIDE.minShowMs, readMs(cur.hint ? `${l.text} ${cur.hint}` : l.text)) && this.handOff(now, env)) why = 'read';
      else if (l.kind === 'story' && !l.brief && age >= (l.laid ? readMs(l.text) : GUIDE.storyYieldMs)) {
        // a story aside gives way to teaching that is waiting (research D3), after a fair look; it comes back later, in full
        // (ENG-DQ: a story line the level lays keeps the screen its whole reading time first, and then it has been read: it does not
        //  come back)
        const b = this.best(now, env);
        if (b && PRIORITY[b.line.kind] > PRIORITY.struggle && !this.yielded.has(l.key)) why = l.laid ? 'read' : 'yield';
      } else if (l.kind === 'info' && age >= GUIDE.thingYieldMs && !this.yielded.has(l.key)) {
        // a plain information line ("A flag! Fall, and you start again here.", the fern's hint) gives way to a tip about a thing that is
        // coming up now, after a fair look, and comes back once, in full: it held the screen while he walked past the first two cocoons
        // and the cocoon's tip waited behind it (QA, 5-5, v198)
        const b = this.best(now, env);
        if (b?.line.thing && b.line.kind === 'teach') why = 'yield';
      }
      if (!why) {
        if (!cur.away && this.fadeK > 1 && age >= Math.max(GUIDE.minShowMs, readMs(cur.hint ? `${l.text} ${cur.hint}` : l.text)) && storyOver(cur, env)) cur.away = true;
        return cur;
      }
      this.events.push({ type: 'end', show: cur, why });
      this.cur = null;
      this.clearCur = false;
      this.endedAt = now;
      // (ENG-QUEUE ruling 3, every card: one that goes having had its reading time (read, its move done, or capped) gives way to the lines
      //  waiting as a tap does: they count as asked, only the breath between. A move tip ends by its own branch, not handOff, and 4-2's
      //  climb lesson left the leaf's line and the chimes' waiting out Tips' 30 s gap with nothing on the card, both lost)
      if ((why === 'read' || why === 'done' || why === 'cap') && this.fadeK > 1 && age >= Math.max(GUIDE.minShowMs, readMs(l.text))) this.tapSeq = Math.max(this.tapSeq, this.seq);
      // a move tip that ran out of time without its move comes back once more, later (it waits for the move as any other does)
      if (why === 'cap' && l.move && !this.capped.has(l.key) && !this.calm) {
        this.capped.add(l.key);
        this.waiting.push({ line: l, until: now + GUIDE.backMs, seq: ++this.seq, base: cur.base });
      }
      // a move tip that stepped aside comes back after the more important line, if it is still wanted then
      if (why === 'yield' && (l.kind !== 'story' || !this.yielded.has(l.key))) {
        this.yielded.add(l.key);
        // (ruling 2: a windowed line that steps aside keeps its moment: it comes back only inside its window. 5-2's opening aside stepped
        //  aside at 9.7 s and came back at 66 s, over the soft chairs' line)
        this.waiting.push({ line: l, until: now + Math.max(GUIDE.backMs, waitFor(l)), seq: ++this.seq, base: l.move ? cur.base : undefined, ...(this.moments.get(l.key) ?? {}) });
      }
    }
    // (1-1's help ladder line goes first, whatever waits: a line of the same kind queued before it, held back by the blink or the gaps
    // between lines, held the step line 14 s unseen when he stopped to look, INT-1-1, the Critic's delta 2)
    const any = env.hold ? undefined : this.waiting.find((w) => (w.line.anyway || w.line.failed) && !heldBack(w.line, env) && !this.failedWaits(w.line, now) && !this.helpWaits(w, now));
    if (any) {
      this.waiting.splice(this.waiting.indexOf(any), 1);
      this.begin(any.line, now, 0);
      return this.cur;
    }
    let b = this.best(now, env);
    if (!b) return null;
    if (!b.line.brief && !this.mayStart(b, now, env)) b = this.waiting.find((w) => w.line.brief && inWindow(w) && !heldBack(w.line, env) && !env.hush?.(w.line)) ?? b;
    // (an `anyway` line skips the breath too: her clock stands still while he blinks, so at a set-back every 2 s the breath never passed)
    // (ruling 2: an aside under the window takes the breath, not the story gap: 8 s of gap would spend its whole window)
    const gap = b.line.kind === 'story' && !b.line.laid && !inWindow(b) ? GUIDE.storyGapMs : isUrgent(b.line) || b.line.anyway ? 0 : GUIDE.breathMs;
    if (now - this.endedAt < gap) return null;
    if (!this.mayStart(b, now, env)) return null;
    this.waiting.splice(this.waiting.indexOf(b), 1);
    if (inWindow(b)) this.moments.set(b.line.key, { t0: b.t0, paused: b.paused, at: b.at });
    this.begin(b.line, now, b.line.move ? env.moveCount(b.line.move) : 0);
    if (b.had !== undefined && this.cur) this.cur.had = b.had;
    return this.cur;
  }

  /** may the line waiting `b` start now (all but the breath after the last line): not under the goal card, nor in danger unless it is
   *  urgent; (calm) not in the stage's first seconds, and the gaps and the busy limit between lines. tick starts it by this; a card read
   *  in full gives way to it by this too (ENG-MUST (B)) */
  private mayStart(b: Waiting, now: number, env: TickEnv): boolean {
    if (env.hold || roomShut(b.line, env)) return false;
    if (b.line.failed) return !this.failedWaits(b.line, now) && !this.helpWaits(b, now);
    // (ENG-DOTQ: a repeat, a general line said before, does not start with the level's own line due a blink away ahead: it would be cut
    //  at once. It waits and comes after that line)
    if (general(b.line) && !b.back && (this.saidAt.has(b.line.key) || (this.heard.get(norm(b.line.text))?.n ?? 0) > 0) && env.laidSoon?.()) return false;
    // (ENG-47FIX item 3: nor a wayside card with the level's own line laid within a whole card's reach ahead: it waits for that line)
    if (waysideCard(b.line) && !b.back && env.laidWhole?.()) return false;
    // (and a wayside card held back so never starts within the goal lesson's ask distance of the door, the lead 3:57 PM)
    if (b.heldFor && env.nearGoal?.()) return false;
    if (env.danger && !isUrgent(b.line) && !b.line.anyway) return false;
    // (the cards he asked for by tapping: only the breath, R-165.175; on the phone, a card a warning cut short too: it comes back to be
    // read in full, not 30 s later)
    const asked = b.seq <= this.tapSeq || (this.readDone && b.seq < 0);
    if (this.calm && !isUrgent(b.line) && !asked) {
      // (calm) nothing in the stage's first seconds; then the gaps between lines
      if (now < CALM.startMs) return false;
      const teach = GuideQueue.lessonish(b.line) || b.line.kind === 'teach' || !!b.line.soon;
      // (Tips: only a first-time hazard about to hit, the coach, a lesson's next step or a first move skips the long gap)
      // (and the first line about a new thing: the first appearance of a mechanic is always taught, so it may not be held back past it)
      // (nor a story line the stage's data lays: it is said at its place, once)
      // (ENG-QUEUE: nor an aside under ruling 2's window: it is said at its moment or never, so the calm gaps that would only make it never
      //  do not hold it. 4-3's molting aside, queued with nothing up, waited out Tips' 30 s gap after the crumble tip and was dropped)
      if (b.line.place) return true; // (a thing's first lesson: firstThing)
      const tipsFirst = !!b.line.soon || !!b.line.mech || !!b.line.laid || b.line.source === 'coach' || (b.line.kind === 'teach' && !!b.line.move) || inWindow(b);
      // (on Tips a harmless lesson, the flag's or the heart's, waits too: it is not a hazard about to hit)
      const exempt = this.gapMs >= TIPS_GAP_MS ? tipsFirst : tipsFirst || teach;
      const gap = exempt ? 0 : this.gapMs;
      if (now - this.startedAt < gap) return false;
      // (at most TIPS_BUSY lines start in any 30 s on Tips, HELP_BUSY on Help; only a first-time hazard about to hit may make one more)
      const busy = this.gapMs >= TIPS_GAP_MS ? TIPS_BUSY : HELP_BUSY;
      // (and the first line about a new THING may make one more: its first appearance is taught. 5-1's bloom took both of Tips' two, its own line and
      //  the bounce lesson's, and the trolley's "How polite. Flick up and hop over it." 10 s on waited out its 12 s and was never said: DIRECT-51)
      if (!b.line.soon && !b.line.laid && !inWindow(b) && this.starts.filter((t) => now - t < BUSY_WINDOW_MS).length >= busy + (b.line.thing ? 1 : 0)) return false;
    }
    return true;
  }

  /**
   * The line's bubble is on screen now (she has landed beside the thing): its reading time counts from here, not from when it left the
   * queue, so her flight does not eat into it (DOT-7: a 4 s line showed for about 3 s). Once per line.
   */
  onScreen(now: number): void {
    const c = this.cur;
    if (!c || c.onScreen) return;
    c.onScreen = true;
    c.landedAt = now;
    c.landedPlayed = this.played(now);
    if (this.lastEnv?.px !== undefined) c.landedX = this.lastEnv.px;
    if (this.lastEnv?.py !== undefined) c.landedY = this.lastEnv.py;
    // (on the phone, R-165.175: from the moment it is on screen, however long her flight; 1-2 measured 3.7 s on screen of a 5 s line)
    if (now > c.startedAt) c.startedAt = this.readDone ? now : Math.min(now, c.startedAt + 1500);
  }

  /** take the events since the last call */
  drain(): GuideEvent[] {
    const e = this.events;
    this.events = [];
    return e;
  }
}

// ───────────────────────────── her last lines, for the pause menu ─────────────────────────────

let lastLines: { text: string; who: GuideWho }[] = [];
/** the pause menu's "Dot said": her last three lines, newest first */
export function dotSaid(): readonly { text: string; who: GuideWho }[] {
  return lastLines;
}
/** a New Game: the last adventure's lines are not this one's (dotMemory.ts forgetDotSession, audit C-09) */
export function forgetSaid(): void {
  lastLines = [];
}
export function noteSaid(l: GuideLine): void {
  if (l.kind === 'journal') return;
  lastLines = [{ text: l.text, who: l.who }, ...lastLines.filter((s) => s.text !== l.text)].slice(0, GUIDE.historyN);
}

// ───────────────────────────── what a line from the engine is ─────────────────────────────

/**
 * The engine hands over a stage line as plain words (engine.ts guide). This works out what it is, from the words: a locked exit or a
 * sudden rule change (must), a warning about what is happening right now (danger), a move to do (teach, with the move that closes it),
 * the goal, or plain information. The topic is what the ring points at.
 */
export function classifyLine(text: string, inBoss = false): Pick<GuideLine, 'kind' | 'move' | 'topic' | 'glyph' | 'skill'> {
  const t = text.trim();
  if (/^Sealed:|Finish the goal|^The shrine's shut/i.test(t)) return { kind: 'must', topic: 'exit' };
  if (/The water is rising|breaking behind us|The ring!|Drive them all off|Clear them all to open the way/i.test(t)) return { kind: 'must' };
  if (inBoss) return { kind: 'danger' };
  // (World 5: held in a soft seat, the wiggle line, and a thread's hum come in at once, over whatever is being read: held, the way out is
  // told the moment he sits; ENG-W5A, the soft rule)
  // (and the water warning, LV-8: worded "Flick up and over", it read as a jump tip and was dropped unsaid once he had jumped)
  if (/^(It saw you|She saw you|Here (she|it) comes|Hide! |Hide in the bush|Ouch!|A (thorn )?vine is stirring|Her shadow!|Eyes in the dark|The eyes are back|The glowworms noticed|Wiggle! Left|It hummed!|Careful, water|Careful! That water)/i.test(t)) {
    return { kind: 'danger', topic: /bush/i.test(t) ? 'bush' : /fern/i.test(t) ? 'fern' : undefined };
  }
  if (/to open the sanctuary|before the sanctuary opens/i.test(t)) return { kind: 'goal' };
  const r = moveOf(t);
  if (r) return { kind: 'teach', ...r };
  return { kind: 'info', topic: topicOf(t) };
}

/** the move a tip asks for, from its words (the first gesture it names), with the topic and the gesture picture */
export function moveOf(t: string): Pick<GuideLine, 'move' | 'topic' | 'glyph' | 'skill'> | null {
  const s = t.toLowerCase();
  // (a puzzle room's lines name a tap or a flick, but what closes them is the puzzle, not a punch or a jump: they are read)
  if (PUZZLE_WORDS.test(s)) return null;
  if (/\bleaf\b|glide|thumb on the glass as you fall|hold (jump|space) as you fall/.test(s)) return { move: 'glide', topic: 'controls', glyph: 'up', skill: 'glide' };
  // ("This one takes two. Jump, and jump again.", 5-2's: the double too, and its card closes as he does it. Not "jump again to let go" of a vine)
  if (/again in the air|jump twice|second jump|jump again as you fly|press (jump|space) again|\bjump,? (and|then) jump again\b/.test(s)) return { move: 'double', topic: topicOf(s) ?? 'controls', glyph: 'up', skill: 'double' };
  if (/swing forward|let go (while|when|as)|leap off/.test(s)) return { move: 'leap', topic: 'vine', glyph: 'jump', skill: 'leap' };
  if (/into the vine|grab (it|the vine|on)|jump into the vine/.test(s)) return { move: 'grab', topic: 'vine', glyph: 'up', skill: 'swing' };
  if (/trunk|climb the/.test(s)) return { move: 'climb', topic: 'trunk', glyph: 'up', skill: 'climb' };
  if (/into the log|push it/.test(s)) return { move: 'push', topic: 'log', glyph: 'run', skill: 'push' };
  if (/\bkick\b/.test(s) && !/punch/.test(s)) return { move: 'kick', topic: 'foe', glyph: 'flick', skill: 'kick' };
  if (/tap (to|twice|beside)|to punch|press punch|press j\b|knock the fruit/.test(s)) return { move: 'punch', topic: /netting|cage/.test(s) ? 'cage' : 'foe', glyph: 'tap', skill: 'punch' };
  if (/slide down|hold down|crouch|duck/.test(s)) return { move: 'crouch', topic: /fern/.test(s) ? 'fern' : /bush/.test(s) ? 'bush' : undefined, glyph: 'down', skill: 'crouch' };
  if (/\bjump the|hop (up|from)|jump the gaps|flick up/.test(s)) return { move: 'jump', topic: /stump|stone|up/.test(s) ? 'ledge' : 'gap', glyph: 'jump', skill: 'jump' };
  return null;
}

/** what an information line is about, for the ring */
/** the words of a puzzle room's lines (kitStage.ts tips): Dot's ring goes on the puzzle's active part */
export const PUZZLE_WORDS = /\bacorn|\bthe plates?\b|far plate|two plates|basket to|flick up to throw|beetle|love cake|cake on the|signpost|\blever/;

export function topicOf(t: string): TopicId | undefined {
  const s = t.toLowerCase();
  if (PUZZLE_WORDS.test(s)) return 'puzzle';
  if (/petal|flower|bloom/.test(s)) return 'petal';
  if (/\bvine\b|liana/.test(s)) return 'vine';
  if (/tree|trunk/.test(s)) return 'trunk';
  if (/\brope\b/.test(s)) return 'rope';
  if (/\blog\b/.test(s)) return 'log';
  if (/snake|guard|prowler|jaguar|foe|monkey|lookout|predator/.test(s)) return 'foe';
  if (/mushroom/.test(s)) return 'mushroom';
  if (/creaky|crumbl|shaky/.test(s)) return 'crumble';
  if (/\bfern\b/.test(s)) return 'fern';
  if (/\bbush/.test(s)) return 'bush';
  if (/netting|cage|chick/.test(s)) return 'cage';
  if (/gap|edge|ledge|stump|stone/.test(s)) return 'gap';
  return undefined;
}
