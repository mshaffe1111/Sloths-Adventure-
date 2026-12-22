/**
 * What Dot may say on "Tips" (Matt, 2026-10-29: "it feels like she's constantly nagging me... As soon as they run in, Dot tells exactly
 * how to do it"). On Tips she says only:
 *   - the first appearance of each mechanic, creature and hazard, once per save (a lesson, a first-time move tip, or a stage line marked
 *     below with the thing it introduces);
 *   - a warning about a new hazard, the first time (marked below with the thing it is about): the warnings that come again (each
 *     "Hide!" as the eagle passes) are reminders;
 *   - why an exit is locked (always);
 *   - help after real struggle: two deaths in the same spot, or two failed tries in a puzzle room (a nudge that points at the piece,
 *     never the move itself: that is for "Help").
 * Everything else (reminders, "Still N to collect!", "This way, Pokey!", lines a stage says again for a thing already taught, story
 * chatter in play) is for "Help" only, and nothing is said on a clock.
 *
 * Puzzles never give the answer on entry (polish report DOT-2): a puzzle's first line names the problem, and only struggle brings the
 * next one: a nudge that points at the piece, then (Help only, after more struggle) the move.
 */
import { LATE, type TopicId } from './dotGuide.ts';

/**
 * The stage lines (dotLinesData ids) that introduce a mechanic, a creature or a hazard, by the thing they introduce. Tips says the
 * first line about each thing, once per save; the others about it (a reminder in a later stage, the same thing in other words) are for
 * Help. A stage line not listed here is a reminder or chatter on Tips.
 */
export const FIRST_OF: Readonly<Record<string, string>> = {
  // World 1
  'hint.1-1.double': 'double',
  'hint.1-5.shiny': 'golden',
  'eng.watch.hide.bush': 'watcher',
  'hint.1-7.hide': 'watcher',
  'eng.watch.seen.bush': 'watcherSeen',
  // World 2
  'hint.2-1.upstream': 'upstream',
  'hint.2-2.upstream': 'upstream',
  'hint.2-2.pads': 'lilyPads',
  // World 3
  'hint.3-1.spores': 'spores',
  'hint.3-2.eyes': 'eyes',
  'eng.watch.hide.fern': 'eyes',
  'hint.3-3.prowler': 'prowler',
  'hint.3-3.jaguar': 'jaguar',
  'eng.vine.stir.ground': 'thornVine',
  'eng.vine.stir.swing': 'thornVineSwing',
  'hint.3-8.thorns': 'thornVineSwing',
  'hint.3-6.search': 'hushFern',
  'eng.fern.near': 'hushFern',
  'hint.3-9.shiny': 'golden',
  // World 4
  'hint.4-1.rocks': 'rocks',
  'hint.4-1.frond': 'frond',
  'w4.chime': 'chimes',
  'hint.4-2.head': 'headwind',
  'hint.4-3.push': 'fallPlug',
  'w4.fall': 'fallPlug',
  'hint.4-3.boulder': 'boulder',
  'hint.4-3.thiefWarn': 'thief',
  'w4.thief': 'thief',
  'hint.4-3.quiet': 'surge',
  'hint.4-3.comes': 'surge',
  'hint.4-4.knot': 'knot',
  'w4.knot': 'knot',
  'hint.4-5.hunting': 'sovereign',
  'hint.4-5.fall': 'veil',
  'w4.veil': 'veil',
  'eng.watch.hide.cliffs': 'veil',
  'w4.lookout': 'lookout',
  'hint.4-6.mist': 'mist',
  'hint.4-7.warm': 'warmAir',
  'hint.4-7.cave': 'caveDrop',
  'hint.4-7.grit': 'grit',
  'hint.4-8.guard': 'capuchin',
  'w4.guard': 'capuchin',
  'hint.4-8.knot': 'knot',
  'hint.4-8.tear': 'netting',
  // World 5 (its things, w5Lines.ts W5_THING_TIPS: a reminder of one is the same thing)
  'w5.still': 'stillness',
  'w5.chair': 'chair',
  'hint.5-2.rules': 'chair',
  'w5.cake': 'cake',
  'w5.ate': 'cake',
  'w5.butler': 'butler',
  'w5.pot': 'pot',
  'w5.thread': 'thread',
  'hint.5-2.doze': 'dozing',
  'w5.sheet': 'sheet',
  'w5.orchid': 'orchid',
  'w5.sway': 'orchid',
  'w5.cocoon': 'cocoon',
  'w5.silk': 'silk',
  'hint.5-4.chain': 'silk',
  'w5.spider': 'spider',
  'w5.seamstress': 'seamstress',
  'w5.hummed': 'hum',
  'w5.steam': 'pot',
  // World 6 (gen2: its lines have no rows, so they are keyed by their words)
  'Poison frog. Stomp it, never touch it.': 'poisonFrog',
  "The water's watching. Duck into the roots!": 'waterWatch',
  'A tayra! Quick, so punch it early.': 'tayra',
  'Mud! Cross while the tide is out.': 'tide',
  "The roots go dark. Stay in the firefly's light.": 'firefly',
  'Too high. Stay close to the firefly, Pokey.': 'firefly',
  'High water swells that root door shut.': 'w6water',
  // World 8's special, 8-4 Lantern Run (w8Lantern.ts LANTERN_LINES: no rows, keyed by their words; the lead approved them, 2026-10-29)
  'Your jar is fading. That flower glows!': 'lanternJar',
  "The jar's nearly out. Find a flower!": 'lanternLow',
  'Too dark. Back to the last flower.': 'lanternDark',
  'Moths! They want your light.': 'moth',
  "Careful! It's a long way down.": 'w8drop',
  'Let them go, Pokey. Look up!': 'fireflyTree',
  // (the zones' first lines, engine.ts ZONE_LINE: the same things the stage hints teach, so each is said once)
  'Sticky webs! They slow you down.': 'web',
  'The tide rises and falls.': 'tide',
  'So dark. Follow the fireflies.': 'firefly',
  'Too dark? Stand still. The glowworms will wake.': 'dark',
  // (the story keeper's 3-1.teach.still, World 3's kit: the dark's own teach, so the zone's fallback is never said after it, zoneLine)
  'Stand still. Glowworms wake for still sloths!': 'dark',
  'These tiles crumble!': 'crumbleTiles',
  'Sleepy spores puff out here.': 'spores',
  'Gusts blow on a beat. Watch the leaves.': 'gusts',
  // (the soldiers' chimed lane line teaches the CHIMES (the lead 12-15 9:31 PM: one chime card on 4-4's storm, this one): the kit's chime tip,
  //  which names 'chimes' (ENG-CHIME), is not said after it on Tips, nor again in that stage on Help)
  'When the chimes ring, a gust is coming. Hold tight!': 'chimes',
  'Vents erupt on a beat.': 'vents',
  'Lightning strikes where the rods charge.': 'lightning',
  'Head-on it hides. Flick sideways to kick!': 'snapper',
  'Head-on he blocks. Flick sideways to kick!': 'spearGuard',
};

/**
 * The stage lines that are reminders of a thing taught before (by the thing): Help says a reminder only for a thing taught in an
 * earlier stage, never twice in one stage (Matt, 2026-10-29); Tips never. Keyed by the line's id, or its words when it has no row.
 * A line in neither table is about the moment ("That vine is too high"): Help says it, Tips does not.
 */
export const REMINDS_OF: Readonly<Record<string, string>> = {
  // World 1
  'hint.1-5.creaky': 'lesson:crumble',
  'hint.1-6.shiny': 'golden',
  'Hide! Into a bush!': 'watcher',
  // World 2
  'hint.2-8.deep': 'lesson:water',
  'hint.2-9.kick': 'spearGuard',
  // World 3
  'hint.3-2.fern': 'eyes',
  'Hide! Into a fern!': 'eyes',
  'hint.3-6.dark': 'glowworms',
  'hint.3-7.eyes': 'eyes',
  'hint.3-7.still': 'thornVine',
  'hint.3-7.search': 'hushFern',
  'hint.3-8.landing': 'thornVineSwing',
  'hint.3-8.leap': 'thornVineSwing',
  'hint.3-9.two': 'prowler',
  // World 4
  'hint.4-2.ride': 'chimes',
  'hint.4-2.turn': 'chimes',
  'hint.4-4.wind': 'chimes',
  'hint.4-9.wind': 'chimes',
  'hint.4-4.head': 'headwind',
  'hint.4-4.both': 'headwind',
  'hint.4-3.another': 'fallPlug',
  'hint.4-3.rocks': 'rocks',
  'hint.4-4.rocks': 'rocks',
  'hint.4-9.rocks': 'rocks',
  'hint.4-3.comes': 'surge',
  'hint.4-3.gap': 'surge',
  'hint.4-3.twoFalls': 'surge',
  'w4.surge': 'surge',
  'hint.4-3.monkey': 'thief',
  'hint.4-4.knotSeed': 'knot',
  'hint.4-9.knotSeed': 'knot',
  'hint.4-9.knot': 'knot',
  'hint.4-8.dotFirst': 'knot',
  'hint.4-5.shadow': 'sovereign',
  'Hide! Water or a bush!': 'veil',
  'hint.4-5.two': 'lookout',
  'hint.4-6.mist2': 'mist',
  'hint.4-9.mist': 'mist',
  'hint.4-7.cave2': 'caveDrop',
  'hint.4-7.turn': 'caveDrop',
  'hint.4-7.turn2': 'caveDrop',
  'hint.4-7.rock': 'warmAir',
  'hint.4-9.warm': 'warmAir',
  'hint.4-9.grit': 'grit',
  'hint.4-8.shiny': 'golden',
  'hint.4-8.guard2': 'capuchin',
  'hint.4-8.perch': 'capuchin',
  'w4.blowOff': 'capuchin',
  'hint.4-9.back': 'capuchin',
  'hint.4-9.edge': 'capuchin',
  'hint.4-9.pacing': 'capuchin',
  'hint.4-9.topGuard': 'capuchin',
  'hint.4-9.twoGuards': 'capuchin',
  'hint.4-9.guardRocks': 'capuchin',
};

/** the thing a line is about, for Help's once-a-stage rule: what it teaches, or what it reminds of */
export function thingOf(l: { key: string; mech?: string; move?: string; kind: string; source: string; skill?: string }): string | undefined {
  if (l.mech) return `mech:${l.mech}`;
  const id = l.key.startsWith('engine:') ? l.key.slice('engine:'.length) : l.key;
  const r = REMINDS_OF[id];
  if (r) return r.startsWith('lesson:') ? r : `mech:${r}`;
  if (l.source === 'lesson') return l.skill?.split(':').slice(0, 2).join(':');
  if (l.kind === 'teach' && l.move && l.source === 'engine') return `move:${l.move}`;
  return undefined;
}

/** the first time each kind of zone is close (engine.ts): in Dot's bubble, short and in normal case, not as words floating in the world */
export const ZONE_LINE: Readonly<Record<string, string>> = {
  web: 'Sticky webs! They slow you down.',
  tide: 'The tide rises and falls.',
  dark: 'So dark. Follow the fireflies.',
  /** the story keeper's 3.dark.fallback (reference/story/lines-3-1.md, t-story 3557af5c), word for word: a dark zone whose lights sleep */
  darkStill: 'Too dark? Stand still. The glowworms will wake.',
  crumble: 'These tiles crumble!',
  spore: 'Sleepy spores puff out here.',
  wind: 'Gusts blow on a beat. Watch the leaves.',
  /** a gust lane with chimes that crosses the soldiers' lines (4-4): the lead's words, 12-15 3:46 PM (ENG-44A). "Hold tight!" is advice for a
   *  LINE (hold still on it through a gust); every other lane, chimes or none (4-2's tailwinds he glides with), keeps `wind` (the lead, 4:12 PM) */
  windChimes: 'When the chimes ring, a gust is coming. Hold tight!',
  geyser: 'Vents erupt on a beat.',
  bolt: 'Lightning strikes where the rods charge.',
};

/**
 * The zone line said the first time a zone of a kind is close (engine.ts), or undefined: a dark zone whose lights sleep says `darkStill`.
 * A zone line is the FALLBACK for a lesson the stage did not teach itself, so it is never said where the stage's own teach line
 * (StageHint.teach) about the same thing (FIRST_OF) already played on this stage (`played`: the engine's tip memory). The story keeper,
 * lines-3-1.md (t-story 3557af5c): 3.dark.fallback, "Never where 3-1.teach.still already played".
 */
export function zoneLine(z: { kind: string; lights?: readonly { sleep?: unknown }[] }, hints: readonly { text: string; teach?: true; thing?: string }[], played: (text: string) => boolean, chimed = false): { kind: string; text: string } | undefined {
  const kind = zoneKind(z, chimed);
  const text = ZONE_LINE[kind];
  if (!text) return undefined;
  const thing = FIRST_OF[text];
  if (thing && hints.some((h) => h.teach && hintThing(h) === thing && played(h.text))) return undefined;
  return { kind, text };
}

/**
 * Is this zone's fallback line SILENT (ENG-36L, the lead 12-10)? A dark that Dot's carried light runs through (dotLamp.ts:
 * GeneratedStage.lamp, a stretch over the zone) never says the dark's "stand still" line: the lamp is that dark's light, and the line
 * would come at its edge, before she takes the glowworm up. Other darks and other zones say theirs as before
 */
export function zoneLineHushed(z: { kind: string; x0?: number; x1?: number; lights?: readonly { sleep?: unknown }[] }, lamp: ReadonlyArray<{ x0: number; x1: number }> | undefined, beadRooms?: ReadonlyArray<{ x0: number; x1: number }>): boolean {
  if (z.x0 === undefined || z.x1 === undefined) return false;
  const k = zoneKind(z);
  if (k === 'darkStill' && !!lamp?.some((s) => s.x0 < z.x1! && s.x1 > z.x0!)) return true;
  // (ENG-BEADLINE: a dark a bead room's box covers says no fallback, "So dark. Follow the fireflies." is false there: the carried glow-bead
  //  is that dark's light (3-8 lays no fireflies). As the lamp above, its own room's lines teach it)
  return (k === 'dark' || k === 'darkStill') && !!beadRooms?.some((b) => b.x0 < z.x1! && b.x1 > z.x0!);
}

/** the thing these words teach the first time (FIRST_OF), or undefined */
export const firstOfText = (text: string): string | undefined => FIRST_OF[text];

/** the thing a stage's line teaches: the one its data names (StageHint.thing, ENG-CHIME), else its words' (FIRST_OF) */
const hintThing = (h: { text: string; thing?: string }): string | undefined => h.thing ?? FIRST_OF[h.text];

/** the zone's line kind: a dark zone whose lights sleep is `darkStill`, a gust lane with chimes over the soldiers' lines (`chimed`) `windChimes`, every other zone its own kind */
const zoneKind = (z: { kind: string; lights?: readonly { sleep?: unknown }[] }, chimed = false): string => (z.kind === 'dark' && z.lights?.some((l) => l.sleep) ? 'darkStill' : z.kind === 'wind' && chimed ? 'windChimes' : z.kind);

/**
 * One line for one lesson (ENG-DARKW box 2, the lead's ruling): true while a zone's fallback WAITS for the stage's own teach of the same
 * thing (StageHint.teach, keyed in FIRST_OF) that is still to come: not shown yet, its window not closed (past its StageHint.beforeX at
 * `x`). The engine's zone loop asks this BEFORE it marks the kind hinted, so the zone is tried again on the next frame; once the teach has
 * played, zoneLine says nothing. (3-1's first dark box is close on his first frame, before the kit's arrival teach: both were said.)
 */
export function zoneLineWaits(z: { kind: string; lights?: readonly { sleep?: unknown }[] }, hints: readonly { text: string; teach?: true; thing?: string; shown?: boolean; beforeX?: number }[], x: number, chimed = false): boolean {
  // (the same kind zoneLine says, `chimed` included: asked of the leaves' line, 4-4's chimed lane never waited for its own chime row,
  //  and its fallback, in the row's very words, was said first and the row dropped as the same line. DIRECT-44's page trace, 12-17)
  const text = ZONE_LINE[zoneKind(z, chimed)];
  const thing = text ? FIRST_OF[text] : undefined;
  if (!thing) return false;
  return teachDue(thing, hints, x);
}

/**
 * A stage's own teach of this thing (StageHint.teach, its thing by hintThing) is still to come: not shown yet, its window not closed (past
 * its beforeX at `x`). A fallback for the thing (a zone's line, a kit's tip) waits for it: one line for one lesson (ENG-DARKW; the kit's
 * chime tip on 4-4, DIRECT-44's page trace 12-17)
 */
export function teachDue(thing: string, hints: readonly { x?: number; text: string; teach?: true; thing?: string; shown?: boolean; beforeX?: number }[], x: number, upTo?: number): boolean {
  // (`upTo`: only a teach laid at or before this x, the thing the fallback is about: a row laid past the chime that rings now does not
  //  teach that chime, and the kit's tip says it, chimeOnce.test)
  return hints.some((h) => h.teach && hintThing(h) === thing && !h.shown && !(h.beforeX !== undefined && x > h.beforeX) && !(upTo !== undefined && h.x !== undefined && h.x > upTo));
}

/** ENG-DOTQ (the lead's ruling 12-19 12:19 PM): how far ahead of him a level's own line naming a thing holds the kit's line about it */
export const LAID_AHEAD_PX = 600;
/**
 * ENG-DOTQ: a line the level lays naming this thing (hintThing), not shown yet, stands ahead of him within LAID_AHEAD_PX of its known place
 * (`dir`: 1 when the stage travels right, -1 left, 0 up or down: within that distance either side). The kit's line about the thing waits
 * behind it: it is not sent, and once the level's line has shown the thing is taught and the kit's line is not said (DotSay). A kit line
 * already SHOWN before he comes near the level's line stays as it was: then the level's line is the repeat (the lead's 12-17 ruling).
 * 4-2: the kit's "Chimes! Wind's coming." started at x5020 for a chime ringing before the row, and "Hear the chimes? A gust is coming.
 * Ride it!" (x5500) was then refused as the same thing again.
 */
export function laidAhead(thing: string, hints: readonly { x?: number; text: string; thing?: string; shown?: boolean; beforeX?: number }[], x: number, dir: 1 | -1 | 0 = 1): boolean {
  return hints.some((h) => {
    if (h.x === undefined || h.shown || hintThing(h) !== thing || (h.beforeX !== undefined && x > h.beforeX)) return false;
    const ahead = dir === 0 ? Math.abs(h.x - x) : (h.x - x) * dir;
    return ahead >= 0 && ahead <= LAID_AHEAD_PX;
  });
}

/**
 * ENG-DOTQ (the lead's ruling 12-19 12:52 PM): a line the level lays at a place (its teach or its story line), not shown yet, is due
 * within `dist` px ahead of him (`dir` as laidAhead). A repeat of a general line does not start then: it would yield to that line at once.
 */
export function laidSoon(hints: readonly { x?: number; text: string; teach?: true; story?: string; shown?: boolean; beforeX?: number }[], x: number, dir: 1 | -1 | 0, dist: number): boolean {
  return hints.some((h) => {
    if (h.x === undefined || h.shown || !(h.teach || h.story) || (h.beforeX !== undefined && x > h.beforeX)) return false;
    const ahead = dir === 0 ? Math.abs(h.x - x) : (h.x - x) * dir;
    return ahead >= 0 && ahead <= dist;
  });
}

/**
 * ENG-WATCH3: is a stage line that has just come due still about HERE? Within LATE.px (a line's moment, dotGuide.ts) of where the stage lays
 * it: its x, and its height where it waits for one. Several lines can come due in one frame: he fell past two, or a run starts from a later
 * flag and passes every line before it at once. The ones that are here are each said (Dot's queue takes them in turn); the others are not.
 */
export function hintHere(h: { x: number; belowY?: number; aboveY?: number }, x: number, feet: number): boolean {
  return Math.abs(x - h.x) <= LATE.px && (h.belowY === undefined || feet - h.belowY <= LATE.px) && (h.aboveY === undefined || h.aboveY - feet <= LATE.px);
}

/**
 * How far above or below a zone's box (world px) he may be and still be "near" it for its zone line: a third of an upright phone's view,
 * so the zone is on his screen when Dot names it. 3-1's first look (TAIL-31-a): the line's proximity read x only, so a spore zone
 * ~3,000 px down a DOWN tower fired "Sleepy spores puff out here." at spawn.
 */
export const ZONE_LINE_REACH_Y = 300;

/** a zone's line comes this far before its left end (px) */
export const ZONE_LINE_LEAD = 420;
/** whether he is near enough a zone, on BOTH axes, for its zone line: up to ZONE_LINE_LEAD before its left end (the lead-in a flat stage always
 *  had), not past its right end, and within ZONE_LINE_REACH_Y of its box above or below (a tower's zone is said where he meets it) */
export function zoneLineNear(z: { x0: number; x1: number; top: number; bottom: number }, x: number, y: number): boolean {
  return x >= z.x0 - ZONE_LINE_LEAD && x <= z.x1 && y >= z.top - ZONE_LINE_REACH_Y && y <= z.bottom + ZONE_LINE_REACH_Y;
}

/** the Hush Fern, once its search has been taught: after he has walked past it twice (DOT-14) */
export const FERN_HMM = 'Hmm, that fern...';

/** the thing a stage line introduces (Tips says it once per save), or undefined for a reminder or chatter */
export function firstOf(lineId: string): string | undefined {
  return FIRST_OF[lineId];
}

/**
 * A puzzle's escalation (DOT-2): the line that names the problem (said on Help as he reaches it; on Tips only when the puzzle's thing
 * is brand new, `mech`), then on real struggle the nudge (both settings), then, after more struggle, the move (Help only).
 * Keyed by the approved line id of the puzzle's first line (a stage hint) or by `kit:<room id>` (a puzzle room, puzzlePlay.ts).
 */
export interface PuzzleSteps {
  /** the nudge: points at the piece, never says the move */
  nudge: string;
  /** the move itself (Help only, after more struggle) */
  move?: string;
  /** the thing this puzzle teaches for the first time (Tips says its first line once per save) */
  mech?: string;
  /** what she perches by for the nudge and the move */
  topic?: TopicId;
}

/** stage-hint puzzles (the hint's own line names the problem; dotLinesData has its new words) */
export const PUZZLE_STEPS: Readonly<Record<string, PuzzleSteps>> = {
  // 4-3, the pool: ride the log up first, then plug the fall
  'hint.4-3.pool': { nudge: 'That log floats. Could it lift you?', move: "Flick up twice from the log's near end.", topic: 'log' },
  // 4-3, the tide pool: the log at its highest is the way up
  'hint.4-3.lift': { nudge: 'The log rises while the water pours.', move: "Flick up twice when it's at the top.", topic: 'log' },
  // 4-5, two lookouts: the second can't see behind the falls
  'hint.4-5.two': { nudge: "Behind the falls, she can't see you.", move: 'Knock the second fruit down from behind the falls.' },
};

/** the lines that belong to a puzzle's later steps: they are never said as he walks up (the struggle watch says them) */
export const PUZZLE_LATER: ReadonlySet<string> = new Set(['hint.4-3.logJump', 'hint.4-3.logJump2']);

// ───────────────────────────── puzzle rooms' lines ─────────────────────────────

/** a puzzle room's line, by its words (puzzlePlay.ts notes each room's lines as it builds the room; Dot's guide reads them back) */
export interface RoomLine {
  step: 'name' | 'nudge' | 'move' | 'event';
  /** the thing the room teaches for the first time (RoomSpec.mech) */
  mech?: string;
}
const ROOM_LINES = new Map<string, RoomLine>();

/** which step a room's tip is (RoomTips key -> step) */
export const ROOM_STEP: Readonly<Record<string, RoomLine['step']>> = { enter: 'name', nudge: 'nudge', move: 'move' };

export function noteRoomLine(text: string, line: RoomLine): void {
  ROOM_LINES.set(text, line);
}
/** a puzzle room's line, by its words, or undefined for any other line */
export function roomLineOf(text: string): RoomLine | undefined {
  return ROOM_LINES.get(text);
}
