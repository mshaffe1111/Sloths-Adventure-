/**
 * Matt's approved lines for the new look (dotLinesData.ts), and how a line about to be said is swapped for its new words.
 *
 * The game still sends its old words (the engine's tips, the story asides, the goal), so everything keyed by them keeps working: the
 * "already heard" memory (tipMemory.ts) and the journal pages a hint opens both match the OLD text. Dot's guide looks the old words up here
 * when it says a line and shows the new ones; a cut line is not said at all.
 */
import { DOT_LINES, type DotLineKind, type DotLineRow } from './dotLinesData.ts';
import { W5_DOT_LINES, W5_SCENE_IDS, W5_SPEAKERS, W5_THING_TIPS } from './w5Lines.ts';
import type { GuideKind, GuideLine, GuideWho, MoveId, TopicId } from './dotGuide.ts';
import { GUIDE, classifyLine, topicOf } from './dotGuide.ts';
import { firstOf, PUZZLE_LATER, PUZZLE_STEPS, roomLineOf } from './dotTips.ts';
import { ctestEnabled } from './playRecorder.ts';
import { goalLateCount } from './stagePlan.ts';
import type { SayWho } from './speaker.ts';

/** first-time control tips that may not wait (GuideLine.soon) */
const SOON_TIPS: ReadonlySet<string> = new Set(['w5.silk']);

export interface DotLine {
  id: string;
  stage: string;
  surface: string;
  kind: DotLineKind;
  old: string | null;
  /** null: cut (not said in the new look) */
  text: string | null;
  then: string | null;
  gesture: string | null;
  target: string | null;
}

const toLine = (r: DotLineRow): DotLine => ({ id: r[0], stage: r[1], surface: r[2], kind: r[3], old: r[4], text: r[5], then: r[6], gesture: r[7], target: r[8] });

// (World 5's lines are written alongside its stages, w5Lines.ts, and join the approved set here)
export const ALL_DOT_LINES: readonly DotLine[] = [...DOT_LINES, ...W5_DOT_LINES].map(toLine);
const BY_ID = new Map(ALL_DOT_LINES.map((l) => [l.id, l]));

/** a line by its id ('lesson.swing.grab', 'help.kickAir'), or undefined */
export function dotLine(id: string): DotLine | undefined {
  return BY_ID.get(id);
}
/** its new words, or the fallback when it is missing or cut */
export function dotText(id: string, fallback = ''): string {
  return BY_ID.get(id)?.text ?? fallback;
}

/** the same words, whatever the punctuation, quotes or spacing */
export const normWords = (s: string) =>
  s
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[^a-z0-9' ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

// the plain lines, by their old words (a few old lines are said in more than one stage: those keep a list, the stage's own first)
const PLAIN = new Map<string, DotLine[]>();
// the templated ones ("{Verb} {n} {noun} to open the sanctuary"): a pattern for the old words, and the names in order
const TEMPLATED: { line: DotLine; re: RegExp; names: string[] }[] = [];
const HOLE = /\$?\{(\w+)\}/g;
// (only the surfaces whose words reach the guide as plain text: the cards, floats and flight read theirs by id or keep their own)
const SAID = new Set(['stage hint', 'wayside', 'guide', 'boss', 'flight', 'coach']);
for (const l of ALL_DOT_LINES) {
  if (!l.old || !SAID.has(l.surface)) continue;
  if (/\$?\{\w+\}/.test(l.old)) {
    const names: string[] = [];
    const marked = l.old.replace(HOLE, (_m, n: string) => {
      names.push(n);
      return ' qqhole ';
    });
    const parts = normWords(marked)
      .split('qqhole')
      .map((p) => p.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    // (a hole is one or more whole words: "14", "night blooms")
    const tokens: string[] = [];
    parts.forEach((p, i) => {
      if (p) tokens.push(p);
      if (i < parts.length - 1) tokens.push('(\\S+(?: \\S+)*?)');
    });
    TEMPLATED.push({ line: l, re: new RegExp(`^${tokens.join(' ')}$`), names });
    continue;
  }
  const k = normWords(l.old);
  const list = PLAIN.get(k) ?? [];
  list.push(l);
  PLAIN.set(k, list);
}

export interface Swapped {
  line: DotLine;
  /** the new words, with any {holes} filled from the old line; null when the line is cut */
  text: string | null;
  then: string | null;
}

function fill(t: string | null, names: string[], vals: string[]): string | null {
  if (t === null) return null;
  return t.replace(HOLE, (_m, name: string) => {
    const i = names.findIndex((n) => n.toLowerCase() === name.toLowerCase());
    if (i < 0) return '';
    const v = vals[i].trim();
    // {Verb} takes a capital, {verb} none, as the old words had it
    return name[0] === name[0].toUpperCase() && name[0] !== name[0].toLowerCase() ? v.charAt(0).toUpperCase() + v.slice(1) : v.toLowerCase();
  });
}

/** the approved line for these old words (said in this stage), or null when the review does not have it (it is said as it is) */
/** is this line one of a stage's STORY lines (its switchboard row a story line: 3-8's bead row's say), not a tip? (ENG-BEADLINE) */
export const isStoryRow = (text: string, stage = ''): boolean => swapLine(text, stage)?.line.kind === 'story';

export function swapLine(old: string, stage = ''): Swapped | null {
  const k = normWords(old);
  const list = PLAIN.get(k);
  if (list) {
    const l = list.find((x) => x.stage === stage) ?? list.find((x) => !x.stage) ?? list[0];
    return { line: l, text: l.text, then: l.then };
  }
  for (const t of TEMPLATED) {
    const m = t.re.exec(k);
    if (!m) continue;
    // the holes come back lower-cased from the match: take the words from the old line itself where it can
    const vals = m.slice(1);
    return { line: t.line, text: fill(t.line.text, t.names, vals), then: fill(t.line.then, t.names, vals) };
  }
  return null;
}

/** what Dot's ring points at, from the review's target words */
export function targetTopic(target: string | null): TopicId | undefined {
  if (!target) return undefined;
  const s = target.toLowerCase();
  if (/^pokey$|card's gesture/.test(s)) return 'controls';
  if (/goal card/.test(s)) return undefined;
  if (/shrine|thorn gate|sanctuary/.test(s)) return 'exit';
  if (/far side|landing|gap edge|\bgap\b|edge/.test(s)) return 'gap';
  if (/\blog\b|logs/.test(s)) return 'log';
  if (/stump|step|ledge|branch beside/.test(s)) return 'ledge';
  if (/heart/.test(s)) return 'heart';
  if (/power/.test(s)) return 'power';
  if (/hidden find|relic/.test(s)) return 'relic';
  if (/flag/.test(s)) return 'flag';
  if (/moving platform/.test(s)) return 'moving';
  if (/mushroom/.test(s)) return 'mushroom';
  if (/crumbl|shaky/.test(s)) return 'crumble';
  if (/bird|eagle|spider|ant|big animal|foe|snake|guard|monkey|prowler|jaguar/.test(s)) return 'foe';
  // (World 5's cocoons and closing orchids: rung where they are, GuideView.w5. The orchid's tip rang Pokey: QA, 5-3, v198)
  if (/cocoon/.test(s)) return 'cocoon';
  if (/orchid/.test(s)) return 'orchid';
  return topicOf(s);
}

/** the move that closes a move tip, from the gesture it names (and what it points at); undefined: it is not one the guide can see */
export function gestureMove(gesture: string | null, topic: TopicId | undefined): MoveId | undefined {
  switch (gesture) {
    case 'slide':
      return topic === 'log' ? 'push' : topic === 'vine' || topic === 'rope' ? undefined : 'run';
    case 'flick-up':
      // (onto a mushroom: the tip is done when he bounces, not on any jump)
      if (topic === 'mushroom') return 'bounce';
      return topic === 'vine' || topic === 'rope' || topic === 'trunk' ? 'grab' : 'jump';
    case 'double-jump':
      return 'double';
    case 'tap':
      return 'punch';
    case 'flick-side':
      return 'kick';
    case 'flick-hold':
      return 'glide';
    case 'climb-up':
      return 'climb';
    case 'slide-down':
      return 'crouch';
    default:
      // (climb-down, lift, hold-still: shown for their reading time)
      return undefined;
  }
}

/** how long a puzzle's first line may wait its turn (ms) */
export const PUZZLE_NAME_WAIT_MS = 45000;
/** how long a line of a scene played in a stage (5-5's pouch scene) may wait its turn (ms) */
export const SCENE_WAIT_MS = 150000;
/** a stage's own story moment from the engine (a race's end, GuideOpts `who`): news for seconds, not a minute; a line up may hold it this long */
export const RACE_END_WAIT_MS = 9000;
/** how long Dot's help when he is lost may wait its turn (ms): he is lost until he finds new ground, so it keeps a while (lostWatch.ts) */
export const LOST_WAIT_MS = 20000;
/** a tip about a new thing rather than a new move (dotGuide.ts GuideLine.thing): World 5's first-time tips */
/** how long a thing's tip stays up at most (ms): read, then gone, done or not */
export const THING_CAP_MS = 6000;
export const isThingTip = (id: string): boolean => W5_THING_TIPS.has(id);

/**
 * A line from the engine, in its old words, as the new look's guide queues it (components/dot/DotGuide.tsx engineLine): what it is
 * comes from those words (a warning, the locked exit, a tip and the move that closes it), and what is said is Matt's approved line for
 * it. Null: a cut line, not said. (Here, not in the component, so the tests queue exactly what the game does.)
 */
/** the keys a line of the engine's may have been queued under, for taking it down by its words ("its moment has passed"): its row's in the
 *  switchboard, or, laid with its speaker (GuideOpts.who), its own words (5-6's flower line, once it had a row, was never found again) */
export function passedKeys(text: string, stageId: string, dot: boolean): ReadonlySet<string> {
  const l = engineGuideLine(text, stageId, { dot });
  return new Set([`engine:${text}`, ...(l ? [l.key] : [])]);
}

/** how long a stage's own teach line (StageHint.teach) may wait for a clear moment: it is the lesson for its beat, never old news */
export const TEACH_WAIT_MS = 60000;
export function engineGuideLine(text: string, stageId: string, o: { boss?: boolean; flight?: boolean; dot?: boolean; ms?: number; teach?: boolean; lock?: boolean; who?: SayWho; warn?: boolean; laid?: boolean; pastX?: number; lost?: { key: string; at?: { x: number; y: number } }; thing?: string; gustLane?: number } = {}): GuideLine | null {
  // (a stage's own story moment, its speaker named by its data (engine.ts GuideOpts `who`: a race's end): a story line in those words,
  // on the story switch on every help setting, as the wayside's beats are (dotGuideHelp.ts helpAllows). Dot's words are never put in
  // Pokey's mouth: with her away, her line is not said)
  // (a story line the stage's data LAYS at a place, StageHint.story (`laid`), is the level's own words for that moment: it waits as the
  // stage's own teach line does and the queue sees that it is shown, GuideLine.laid. A race's end keeps its 9 s: it is old news after)
  if (o.who) return o.who === 'Dot' && o.dot === false ? null : { key: `engine:${text}`, text, kind: 'story', who: o.who, source: 'story', waitMs: o.laid ? TEACH_WAIT_MS : RACE_END_WAIT_MS, ...(o.laid ? { laid: true as const } : {}) };
  // (Dot's help when he is lost (lostWatch.ts, ENG-37B): the level's own words for the next place, struggle help in its own key, so Tips
  // says it as it says help after struggle (dotGuideHelp.ts helpAllows) and Quiet does not; at rung 2 she flies to `at`, a little way
  // toward the place (DotGuide.tsx: a struggle line with a point is flown to). Dot's words are never put in Pokey's mouth)
  if (o.lost) return o.dot === false ? null : { key: o.lost.key, text, kind: 'struggle', who: 'Dot', source: 'struggle', waitMs: LOST_WAIT_MS, ...(o.ms ? { ms: o.ms } : {}), ...(o.lost.at ? { at: { ...o.lost.at } } : {}) };
  const sw = swapLine(text, stageId);
  if (sw && sw.text === null) return null;
  // (a puzzle's later step, the move itself, is never said as he walks up: only after struggle there, dotTips.ts)
  if (sw && PUZZLE_LATER.has(sw.line.id)) return null;
  const c = classifyLine(text, !!o.boss);
  const said = sw?.text ?? text;
  let kind: GuideKind = c.kind;
  let move = c.move;
  let topic = c.topic;
  const thing = !!sw && isThingTip(sw.line.id) && kind !== 'must' && kind !== 'danger';
  if (sw && kind !== 'must' && kind !== 'danger') {
    const k = sw.line.kind;
    kind = k === 'move' || thing ? 'teach' : k === 'story' ? 'story' : k === 'help' ? 'struggle' : k === 'lock' ? 'must' : k === 'goal' ? 'goal' : 'info';
    topic = targetTopic(sw.line.target) ?? c.topic;
    // (only a move row asks for a move: a thing's tip that names the thing and its rule, never the move, is read and goes)
    move = k === 'move' ? c.move ?? gestureMove(sw.line.gesture, topic) : undefined;
  }
  // (the goal's late line, "Still {n} ...", by what it is: goalLine's late words for this stage's world, whoever owns them (the switchboard's
  // goal.late row, a world's own GOAL_LINES: 2-9's keeper words). It is the goal, and its number is put in live as it is read (counted,
  // dotGuide.ts countedText). Marked by the row's id alone, 2-9's line was laid as plain information with the count it was sent with: the
  // 5-3 bug again, R-165.569)
  const late = goalLateCount(text, Number.parseInt(stageId, 10)) !== null;
  if (late && kind !== 'must' && kind !== 'danger') {
    kind = 'goal';
    move = undefined;
  }
  // (a stage's own teach line, its data says so: taught, not passing information. It waits its turn and stays its reading time; a
  // stock lesson never cuts in over a teach line, GuideQueue.cutsIn)
  if (o.teach && kind !== 'must' && kind !== 'danger') kind = 'teach';
  // (and a line whose data names the thing it teaches (a kit's tip, GuideOpts.thing): a teach, ahead of plain information. ENG-CHIME)
  if (o.thing && !o.boss && !o.flight && (kind === 'info' || kind === 'goal')) kind = 'teach';
  // (the locked exit's line, the engine says so (GuideOpts.lock): a must, whatever its words. The keeper's own door lines ("We missed
  // some of her marks...") read as information and waited behind her mark card at the door, BUILD-16b 11-14; R-165.241)
  if (o.lock) {
    kind = 'must';
    topic = 'exit';
    move = undefined;
  }
  // (a stage's warning before what costs a life, its data says so (StageHint.warn, the pipeline's water line): a must, whatever its words,
  // on every help setting. Read as information, World 2's "This river's deep." was dropped on Tips, Normal's default: Dot never warned a
  // Normal player before the first deep river, R-165.412)
  if (o.warn && !o.lock) {
    kind = 'must';
    move = undefined;
  }
  // Dot's own flight: she is the one flying, so her tips are read, not watched for
  if (o.flight && kind !== 'must') {
    kind = 'info';
    move = undefined;
  }
  // (a scene's line says who speaks it: 5-5's pouch scene is Pokey, Dot and the narrator in turn, w5Lines.ts)
  const who: GuideWho = (sw && W5_SPEAKERS.get(sw.line.id)) ?? (o.dot === false ? 'Pokey' : 'Dot');
  const scene = !!sw && W5_SCENE_IDS.has(sw.line.id);
  const key = `engine:${late ? 'goal.late' : sw?.line.id ?? text}`;
  // (what Tips says, dotTips.ts: the first line about a new thing, and a puzzle's steps)
  const room = roomLineOf(text);
  const id = sw?.line.id ?? '';
  const step: GuideLine['step'] = room?.step ?? (PUZZLE_STEPS[id] ? 'name' : PUZZLE_LATER.has(id) ? 'move' : undefined);
  // (a boss's line is about that boss's attack: Tips says each one the first time, as a new hazard)
  // (a line whose data names the thing it teaches (StageHint.thing, a kit's tip: engine.ts GuideOpts.thing) is that thing's teach, whatever
  //  its words: no FIRST_OF entry per level. ENG-CHIME: 4-2's gust row named nothing, so the kit's chime tip after it was a first time too)
  const named = !room && !!o.thing && !o.lock && !o.warn && !o.boss && !o.flight;
  const mech = room?.mech ?? (named ? o.thing : undefined) ?? firstOf(id || text) ?? PUZZLE_STEPS[id]?.mech ?? (o.boss && !o.flight ? `boss:${id || text}` : undefined);
  if (room) {
    // (a room's lines are about its pieces: she perches by the one that matters now, or by the log a line names)
    topic = topicOf(said) === 'log' ? 'log' : 'puzzle';
    if (room.step === 'nudge' || room.step === 'move') kind = 'struggle';
    move = undefined;
  }
  // (a puzzle's first line is said as he walks in, ahead of a plain line: waiting behind one, it was taken down when he left the room
  // unsaid, 1-6 on Help)
  if (step === 'name') kind = 'teach';
  // (World 5's let-go on the silk follows the grab at once, with no breath: a quick thumb let go in the first sweet spot, and the line
  // came after it, QA v198 sideways. It is said while he swings, before he needs it)
  const thenNow = sw?.line.id === 'w5.silk';
  const then: GuideLine | undefined = sw?.then ? { key: `${key}:then`, text: sw.then, kind: thenNow ? 'must' : kind === 'teach' ? 'info' : kind, who, topic, source: 'engine' } : undefined;
  return {
    key,
    text: said,
    kind,
    who,
    move,
    topic,
    gesture: sw?.line.gesture ?? undefined,
    // (a thing's tip is taught once per thing, whatever moves this phone has seen: "Just reminders" still says it the first time)
    skill: thing ? sw!.line.id : kind === 'teach' && move ? `move:${move}` : c.skill,
    ...(thing ? { thing: true } : {}),
    // (a scene's lines are sent one after another, and may wait behind tips and the moments a spider is near: they keep their place)
    ...(scene ? { scene: true, waitMs: SCENE_WAIT_MS } : {}),
    // (the goal's "Still {n}" line, whoever owns its words: its number as it is when read, dotGuide.ts countedText)
    ...(late ? { counted: true } : {}),
    // (the engine's own time is for its old, longer words: the reading time of the new ones is the floor)
    ms: sw || o.boss ? undefined : o.ms,
    // a boss fight's warning or tip goes when its attack ends (the engine says so), or after about 6 s
    // (a thing's tip is read, not held for its move: one the player never does, a punch, kept the screen 20 s and the next tips waited)
    capMs: o.boss && kind !== 'must' ? GUIDE.bossLineMs : thing ? THING_CAP_MS : undefined,
    next: then,
    ...(mech ? { mech } : {}),
    // (a puzzle's first line belongs to the puzzle, not to a spot he runs past: it may wait its turn while he is there; the room takes
    // it down when he leaves, puzzlePlay.ts passTip)
    ...(step ? { step, ...(step === 'name' ? { waitMs: PUZZLE_NAME_WAIT_MS, soon: true } : {}) } : {}),
    // (and it belongs to its beat, just ahead: it skips the calm gap between lines as a first-time hazard does, `soon`, never cutting in
    // over a line up. Held by the 10 s gap, 1-3's trap tip came after he had walked past the first trap)
    ...(o.teach && kind === 'teach' && !step ? { waitMs: TEACH_WAIT_MS, soon: true, stageTeach: true as const } : {}),
    // (a line that names its thing is that thing's teach (GuideLine.named): Tips says it only while the thing is new (dotGuideHelp.ts
    // helpAllows), so whichever line about it comes first teaches it. A kit's tip so named is a first-time teach for its beat: it waits
    // as a teach line does and skips Tips' busy cap. ENG-CHIME: 4-2's chime tip waited out the cap, 9 s as information, and was dropped)
    ...(named ? { named: true as const, ...(o.teach ? {} : { waitMs: TEACH_WAIT_MS, soon: true }) } : {}),
    // (the control test's lines are the test itself: each is said, every run, and none is dropped for a move he made before it came.
    // Seed 7920 said nothing for 24 s: "Run to the flowers" and "Turn around" went because he was already running at 2.5 s)
    // (only while the control test runs: a stage's own words can match a test row, "Flick up onto the mushroom to bounce" in 1-3)
    ...(sw?.line.id.startsWith('ctest.') && ctestEnabled() ? { soon: true, ctest: true } : {}),
    // (a control taught the first time it is needed, where the thing is right there: it may not wait out the busy cap. 5-5's silk line
    // came 255 px late once the spiders' and the threads' first lines named the danger instead of the move, the lead's sweep)
    ...(sw && SOON_TIPS.has(sw.line.id) ? { soon: true } : {}),
    // (where the thing it is about stands, when the engine knows it (a hidden find's fern): behind him, the tip is old news, ENG-DQ)
    ...(o.pastX !== undefined ? { pastX: o.pastX } : {}),
    // (ENG-CARDLIFE job 4: the gust lane it is about: its chime tip going up drops its gust line waiting, dotGuide.ts begin)
    ...(o.gustLane !== undefined ? { gustLane: o.gustLane } : {}),
    // (the stage's own warning is the level's own line too, ENG-DQ dotGuide.ts ownLine)
    ...(o.warn && !o.lock ? { stageWarn: true as const } : {}),
    said: text,
    source: 'engine',
  };
}
