/**
 * Pokey's Journal — How to Play that fills in as you play (Matt, 2026-10-24: "completely overhaul the how to play so that, as we
 * continue to go through, it brings in the new moves and the concepts"; he chose chapters by kind of move, mystery pages for what is
 * still to come, and Pokey doing each move on a loop).
 *
 * A page is one move or idea. It starts locked and opens the moment the game has taught it: a lesson card seen (lessons.ts), a tip
 * Dot has said in a stage (tipMemory.ts), a skill learned (skills.ts), a stage cleared, or a find picked up. All of that is already
 * kept on the device, so the journal needs no save of its own beyond which pages have been looked at (for the NEW badge) and which
 * have been announced (for the note during play).
 *
 * Every page has its moves for each kind of controls (touch screen, thumb pad, keyboard), so it always speaks to the player's own way
 * of playing.
 */
import { LESSONS, lessonsSeen, type InputMode, type LessonId, type LessonLine } from './lessons.ts';
import { learnedSkills, type SkillId } from './skills.ts';
import { tipHeard } from './tipMemory.ts';
import { loadFinds } from './finds.ts';
import { ROAD_PAGES } from './movesRoad.ts';

export type ChapterId = 'moving' | 'fighting' | 'climbing' | 'sneaking' | 'dangers' | 'finding';

export const CHAPTERS: Array<{ id: ChapterId; name: string }> = [
  { id: 'moving', name: 'Moving' },
  { id: 'fighting', name: 'Fighting' },
  { id: 'climbing', name: 'Climb & swing' },
  { id: 'sneaking', name: 'Sneaking' },
  { id: 'dangers', name: 'Dangers' },
  { id: 'finding', name: 'Finding things' },
];

/** the little scene each page plays (JournalDemo.tsx) */
export type DemoId =
  | 'run' | 'jump' | 'double' | 'duck' | 'gap' | 'glide' | 'chimes' | 'warm' | 'swim' | 'dig'
  | 'punch' | 'kick' | 'mega' | 'stomp' | 'nostomp' | 'bird' | 'big' | 'boss'
  | 'climb' | 'swing' | 'bounce' | 'shimmy' | 'under'
  | 'hide' | 'sleepers' | 'still' | 'knock'
  | 'water' | 'crumble' | 'moving' | 'collapse' | 'sit'
  | 'shrine' | 'goals' | 'heart' | 'power' | 'flag' | 'cage' | 'finds' | 'ferns';

/** Pokey's pose on the page's tile (a still from the same sprite) */
export type PoseId = 'stand' | 'run' | 'jump' | 'duck' | 'punch' | 'kick' | 'climb' | 'hang' | 'swing';

/** what opens a page: any one of these */
export interface Unlock {
  always?: boolean;
  lesson?: LessonId[];
  /** a tip Dot says in a stage, by its id there (tipMemory.ts) */
  tip?: Array<[string, string]>;
  /** a stage cleared */
  cleared?: string[];
  skill?: SkillId;
  /** a find picked up (finds.ts ids) */
  found?: (ids: string[]) => boolean;
}

export interface JournalPage {
  id: string;
  chapter: ChapterId;
  title: string;
  /** one or two sentences, the same for every kind of controls */
  intro: string;
  lines: Record<InputMode, LessonLine[]>;
  /** its little scene, or (`pic`) one picture from the stage itself: src/assets/moves/<id>.webp */
  demo?: DemoId;
  pic?: true;
  pose: PoseId;
  open: Unlock;
  /** on the locked page: where it is learned, and Dot's riddle */
  where: string;
  riddle: string;
}

const same = (l: LessonLine[]): Record<InputMode, LessonLine[]> => ({ screen: l, pad: l, keys: l });
/** a lesson card's own lines and intro, so the journal and the card never disagree */
const fromLesson = (id: LessonId) => ({ intro: LESSONS[id].intro, lines: LESSONS[id].lines });

/** a Dot tip from a hand-built stage (protoStage.ts hints are kept as `tip:<their text>`) */
const tip = (stage: string, text: string): [string, string] => [stage, `tip:${text}`];

const OWN_PAGES: JournalPage[] = [
  // ───────────── Moving ─────────────
  {
    id: 'run', chapter: 'moving', title: 'Run', demo: 'run', pose: 'run', open: { always: true }, where: '', riddle: '',
    intro: 'Pokey runs whichever way you steer, and turns around in a moment.',
    lines: {
      screen: [{ glyph: 'run', how: 'Put your thumb down anywhere and slide sideways', what: 'Run', sub: 'slide the other way to turn around. Lift your thumb to stop' }],
      pad: [{ how: 'Pad ← →', what: 'Run', sub: 'the pad appears wherever your thumb lands on its side of the screen' }],
      keys: [{ how: 'A D or ← →', what: 'Run' }],
    },
  },
  {
    id: 'jump', chapter: 'moving', title: 'Jump', demo: 'jump', pose: 'jump', open: { always: true }, where: '', riddle: '',
    intro: 'Hop up onto logs and stumps, and over little gaps.',
    lines: {
      screen: [
        { glyph: 'up', how: 'A quick flick up', what: 'Jump', sub: 'standing still or running' },
        { glyph: 'jump', how: 'Slide up and across, in one move', what: 'Run and jump', sub: 'keep sliding forward in the air to go far' },
      ],
      pad: [{ how: 'Jump button', what: 'Jump', sub: 'hold it for a higher jump' }],
      keys: [{ how: 'W, ↑ or Space', what: 'Jump', sub: 'hold it for a higher jump' }],
    },
  },
  {
    id: 'double', chapter: 'moving', title: 'Double jump', demo: 'double', pose: 'jump',
    open: { lesson: ['gap'], tip: [tip('1-1', 'Flick up again in the air to jump twice')], cleared: ['1-1'] },
    where: 'Learned in World 1', riddle: 'One jump is good. What would be better?',
    intro: 'Jump again while you are still in the air. It carries you a little further, for gaps that are just too wide.',
    lines: {
      screen: [
        { glyph: 'up', how: 'Flick up again in the air', what: 'Jump again', sub: 'it pushes you forward the way you face' },
      ],
      pad: [{ how: 'Press Jump again in the air', what: 'Jump again' }],
      keys: [{ how: 'Press Space again in the air', what: 'Jump again' }],
    },
  },
  {
    id: 'duck', chapter: 'moving', title: 'Duck', demo: 'duck', pose: 'duck', open: { always: true }, where: '', riddle: '',
    intro: 'Get low. A low duck slips under a diving bird.',
    lines: {
      screen: [{ glyph: 'down', how: 'Slide down', what: 'Duck', sub: 'keep your thumb there to stay low' }],
      pad: [{ how: 'Pad ↓', what: 'Duck' }],
      keys: [{ how: 'S or ↓', what: 'Duck' }],
    },
  },
  {
    id: 'gap', chapter: 'moving', title: 'Jump a gap', demo: 'gap', pose: 'run', open: { lesson: ['gap'], cleared: ['1-10'] },
    where: 'Learned in World 1', riddle: 'Watch your step!',
    ...fromLesson('gap'),
  },
  {
    id: 'glide', chapter: 'moving', title: 'Leaf glide', demo: 'glide', pose: 'jump', open: { skill: 'glide' },
    where: 'Learned in World 4', riddle: 'Something to do with leaves, and a very long way down.',
    intro: 'Open a big leaf as you fall and drift down slowly, a long way out over the drop.',
    lines: {
      screen: [
        { glyph: 'up', how: 'Jump, then keep your thumb up as you fall', what: 'Open the leaf' },
        { glyph: 'run', how: 'Slide left and right', what: 'Steer while you drift' },
        { glyph: 'down', how: 'Lift your thumb or slide down', what: 'Drop normally' },
      ],
      pad: [{ how: 'Hold Jump as you start to fall', what: 'Open the leaf' }, { how: 'Pad ← →', what: 'Steer while you drift' }, { how: 'Let go of Jump', what: 'Drop normally' }],
      keys: [{ how: 'Hold Space as you start to fall', what: 'Open the leaf' }, { how: 'A D or ← →', what: 'Steer while you drift' }, { how: 'Let go of Space', what: 'Drop normally' }],
    },
  },
  {
    id: 'chimes', chapter: 'moving', title: 'Chimes, then wind', demo: 'chimes', pose: 'hang', open: { cleared: ['4-2', '4-3', '4-4', '4-5', '4-6', '4-8', '4-9'] },
    where: 'Learned in World 4', riddle: 'Something rings before it blows.',
    intro: 'The chimes ring before a gust comes, and they swing the way it will blow.',
    lines: {
      screen: [
        { how: 'Lift your thumb on a rope', what: 'Hold tight till it\'s over' },
        { glyph: 'up', how: 'Flick up when they swing your way', what: 'Let go of the rope and ride it' },
        { glyph: 'up', how: 'Flick up with the wind behind you, and hold', what: 'Open the leaf and go far' },
      ],
      pad: [{ how: 'Let go of the pad on a rope', what: 'Hold tight till it\'s over' }, { how: 'Jump when they swing your way', what: 'Let go of the rope and ride it' }, { how: 'Hold Jump with the wind behind you', what: 'Open the leaf and go far' }],
      keys: [{ how: 'Let go of the keys on a rope', what: 'Hold tight till it\'s over' }, { how: 'Space when they swing your way', what: 'Let go of the rope and ride it' }, { how: 'Hold Space with the wind behind you', what: 'Open the leaf and go far' }],
    },
  },
  {
    id: 'warm', chapter: 'moving', title: 'Warm air', demo: 'warm', pose: 'jump', open: { cleared: ['5-5', '5-7', '5-8'] },
    where: 'Learned in World 5', riddle: 'It goes up. So could you.',
    intro: 'Warm air and steam lift a sloth with a leaf open. Over a teapot, the lid rattles first. An eagle\'s dive leaves some behind it, too.',
    lines: {
      screen: [
        { glyph: 'up', how: 'Flick up, and hold your thumb there', what: 'Open the leaf and rise' },
        { glyph: 'run', how: 'Slide left or right', what: 'Steer off at the top' },
      ],
      pad: [{ how: 'Jump, and hold the button', what: 'Open the leaf and rise' }, { how: 'Pad ← →', what: 'Steer off at the top' }],
      keys: [{ how: 'Jump, and hold Space', what: 'Open the leaf and rise' }, { how: 'A D or ← →', what: 'Steer off at the top' }],
    },
  },
  {
    id: 'swim', chapter: 'moving', title: 'Swim', demo: 'swim', pose: 'run', open: { cleared: ['6-1', '6-2', '6-3', '6-9'] },
    where: 'Learned in World 6', riddle: 'Sloths are slow everywhere but here.',
    intro: 'In clear water Pokey is quick, and he knows it. If you can\'t see the bottom, get out: that water is somebody\'s.',
    lines: {
      screen: [
        { glyph: 'run', how: 'Hold your thumb where you want to go', what: 'Swim there' },
        { glyph: 'down', how: 'Slide down', what: 'Dive', sub: 'let go and he floats back up' },
        { glyph: 'up', how: 'Flick up at the top', what: 'Leap out' },
      ],
      pad: [{ how: 'Pad ← →', what: 'Swim' }, { how: 'Pad ↓', what: 'Dive', sub: 'let go and he floats back up' }, { how: 'Jump at the top', what: 'Leap out' }],
      keys: [{ how: 'A D or ← →', what: 'Swim' }, { how: 'S or ↓', what: 'Dive', sub: 'let go and he floats back up' }, { how: 'Space at the top', what: 'Leap out' }],
    },
  },
  {
    id: 'dig', chapter: 'moving', title: 'Dig', demo: 'dig', pose: 'punch', open: { cleared: ['6-1', '6-4', '6-9'] },
    where: 'Learned in World 6', riddle: 'That\'s no wall.',
    intro: 'Soft mud gives way if he keeps at it. Three good shoves and the hole stays open.',
    lines: {
      screen: [
        { glyph: 'run', how: 'Slide into the mud and keep pushing', what: 'Dig sideways' },
        { glyph: 'down', how: 'Stand on it, slide down and hold', what: 'Dig down' },
      ],
      pad: [{ how: 'Hold the pad into the mud', what: 'Dig sideways' }, { how: 'Stand on it and hold Pad ↓', what: 'Dig down' }],
      keys: [{ how: 'Hold A or D into the mud', what: 'Dig sideways' }, { how: 'Stand on it and hold S or ↓', what: 'Dig down' }],
    },
  },

  // ───────────── Fighting ─────────────
  {
    id: 'punch', chapter: 'fighting', title: 'Punch', demo: 'punch', pose: 'punch', open: { always: true }, where: '', riddle: '',
    intro: 'Pokey\'s Claw Punch. A few quick ones in a row make a combo.',
    lines: {
      screen: [{ glyph: 'tap', how: 'Tap beside a foe', what: 'Punch', sub: 'tap again for the next punch. In the air, a tap is a jump kick' }],
      pad: [{ how: 'Punch button', what: 'Punch' }],
      keys: [{ how: 'J or Z', what: 'Punch' }],
    },
  },
  {
    id: 'kick', chapter: 'fighting', title: 'Kick', demo: 'kick', pose: 'kick', open: { lesson: ['foe'], cleared: ['1-10'] },
    where: 'Learned in World 1', riddle: 'Hands are busy? Try your feet.',
    intro: 'A kick hits harder than a punch and reaches a little further.',
    lines: {
      screen: [{ glyph: 'flick', how: 'A quick flick ← or →', what: 'Kick', sub: 'he kicks the way you flick' }],
      pad: [{ how: 'Kick button', what: 'Kick' }],
      keys: [{ how: 'K or X', what: 'Kick' }],
    },
  },
  {
    id: 'mega', chapter: 'fighting', title: 'Mega punch', demo: 'mega', pose: 'punch', open: { lesson: ['foe'], cleared: ['1-10'] },
    where: 'Learned in World 1', riddle: 'Wind up... and...',
    intro: 'Slower to throw, but it hits hardest of all. Good for big animals.',
    lines: {
      screen: [{ glyph: 'hold', how: 'Press and hold', what: 'Mega punch', sub: 'let go to throw it' }],
      pad: [{ how: 'Hold the Punch button', what: 'Mega punch' }],
      keys: [{ how: 'L or Shift', what: 'Mega punch' }],
    },
  },
  {
    id: 'stomp', chapter: 'fighting', title: 'Stomp', demo: 'stomp', pose: 'jump', open: { lesson: ['foe'], cleared: ['1-10'] },
    where: 'Learned in World 1', riddle: 'Look out below!',
    intro: 'Land on a foe\'s head to beat it, and bounce off.',
    lines: same([{ how: 'Jump and come down on its head', what: 'Stomp', sub: 'most foes can be stomped' }]),
  },
  {
    id: 'nostomp', chapter: 'fighting', title: 'Not this one!', demo: 'nostomp', pose: 'jump', open: { lesson: ['nostomp'], cleared: ['3-9'] },
    where: 'Learned in World 3', riddle: 'Some backs are not for landing on.',
    intro: 'Most animals can be landed on. Not a rolling pangolin, and not a spider. Go over them, not on them.',
    lines: {
      screen: [
        { glyph: 'up', how: 'Flick up as it comes', what: 'Jump right over' },
      ],
      pad: [{ how: 'Jump as it comes', what: 'Jump right over' }],
      keys: [{ how: 'Space as it comes', what: 'Jump right over' }],
    },
  },
  {
    id: 'bird', chapter: 'fighting', title: 'Swooping birds', demo: 'bird', pose: 'duck', open: { lesson: ['eagle'], cleared: ['1-10'] },
    where: 'Learned in World 1', riddle: 'Keep an eye on the sky.',
    ...fromLesson('eagle'),
  },
  {
    id: 'big', chapter: 'fighting', title: 'Big animals', demo: 'big', pose: 'kick', open: { lesson: ['tough'], cleared: ['1-10'] },
    where: 'Learned in World 1', riddle: 'Some foes take more than one hit.',
    ...fromLesson('tough'),
  },
  {
    id: 'boss', chapter: 'fighting', title: 'Guardians', demo: 'boss', pose: 'punch', open: { tip: [['1-10', 'boss:start']], cleared: ['1-10'] },
    where: 'At the end of World 1', riddle: 'Every world has somebody at the far end.',
    intro: 'Every world ends with a guardian. Watch what he does, because that\'s what you\'ll use. Only the last one wants a fight. The others just needed somebody to work it out.',
    lines: same([
      { how: 'Watch first', what: 'See what he does', sub: 'a deep breath, a look, a light on the floor' },
      { how: 'When it comes', what: 'Get out of the way, or send it back' },
      { how: 'When he\'s dizzy, or wide open', what: 'That\'s your turn' },
    ]),
  },

  // ───────────── Climb & swing ─────────────
  {
    id: 'climb', chapter: 'climbing', title: 'Climb a tree', demo: 'climb', pose: 'climb', open: { lesson: ['climb', 'climbdown'], cleared: ['1-10'] },
    where: 'Learned in World 1', riddle: 'Sloths are very good at this.',
    ...fromLesson('climb'),
  },
  {
    id: 'swing', chapter: 'climbing', title: 'Swing on a liana', demo: 'swing', pose: 'swing', open: { lesson: ['swing'], cleared: ['1-10'] },
    where: 'Learned in World 1', riddle: 'Hold on tight, then let go at just the right moment.',
    ...fromLesson('swing'),
  },
  {
    id: 'bounce', chapter: 'climbing', title: 'Bouncy mushrooms', demo: 'bounce', pose: 'jump', open: { lesson: ['bounce'], cleared: ['1-10'] },
    where: 'Learned in World 1', riddle: 'Boing!',
    ...fromLesson('bounce'),
  },
  {
    id: 'shimmy', chapter: 'climbing', title: 'Shimmy rope', demo: 'shimmy', pose: 'hang', open: { skill: 'shimmy', lesson: ['rope'] },
    where: 'Learned by clearing 1-3', riddle: 'Hand over hand, all the way across.',
    intro: 'Grab a rope and creep across, hand over hand. Ropes stretch over gaps you could never jump.',
    lines: {
      screen: [
        { glyph: 'up', how: 'Flick up into the rope', what: 'Grab on' },
        { glyph: 'run', how: 'Slide left or right', what: 'Shimmy along' },
        { glyph: 'up', how: 'Flick up at the end', what: 'Leap to the next one' },
        { glyph: 'down', how: 'Slide down', what: 'Let go' },
      ],
      pad: [{ how: 'Jump up into the rope', what: 'Grab on' }, { how: 'Pad ← →', what: 'Shimmy along' }, { how: 'Jump at the end', what: 'Leap to the next one' }, { how: 'Pad ↓', what: 'Let go' }],
      keys: [{ how: 'Jump up into the rope', what: 'Grab on' }, { how: 'A D or ← →', what: 'Shimmy along' }, { how: 'Space at the end', what: 'Leap to the next one' }, { how: 'S or ↓', what: 'Let go' }],
    },
  },
  {
    id: 'under', chapter: 'climbing', title: 'Under the branch', demo: 'under', pose: 'hang', open: { cleared: ['6-1', '6-2', '6-6', '6-7', '6-8', '6-9', '9-3'] },
    where: 'Learned in World 6', riddle: 'Which side of a branch is the right one? Yes.',
    intro: 'A sloth is as happy under a branch as on it. On a pale, claw-worn one he can roll right around.',
    lines: {
      screen: [
        { glyph: 'down', how: 'Hold down on a pale root', what: 'Roll under and hang' },
        { glyph: 'run', how: 'Slide left or right', what: 'Creep along' },
        { glyph: 'up', how: 'Flick up', what: 'Back on top' },
      ],
      pad: [{ how: 'Hold Pad ↓ on a pale root', what: 'Roll under and hang' }, { how: 'Pad ← →', what: 'Creep along' }, { how: 'Jump', what: 'Back on top' }],
      keys: [{ how: 'Hold S or ↓ on a pale root', what: 'Roll under and hang' }, { how: 'A D or ← →', what: 'Creep along' }, { how: 'Space', what: 'Back on top' }],
    },
  },

  // ───────────── Sneaking ─────────────
  {
    id: 'hide', chapter: 'sneaking', title: 'Hide in the green', demo: 'hide', pose: 'stand',
    // (KEEPER-17b, R-165.249, approved by the lead 11-14 4:06 PM ET; verbatim from reference/story/lines-1-7.md "Journal (KEEPER-17b)" on
    // t-keeper-17@fdf06055. The tip is 1-7's bush line word for word: tip() keys the unlock on Dot's exact words. The pose and the demo
    // show a still Pokey in the green, never a crouch: journalScenes.ts 'hide')
    open: { tip: [tip('1-7', "When the eagle screams, get in the green and keep still. Then it can't see you!")], cleared: ['1-7'] },
    where: 'Learned in World 1', riddle: 'Dot knows a good trick for hiding from soldiers.',
    intro: 'When the eagle screams, get into a bush, onto moss or onto a mossy liana, and keep still till its shadow has gone by. On bare bark it can see you, still or not.',
    lines: {
      screen: [
        { how: 'Lift your thumb in the green', what: 'Hide', sub: 'a bush, moss or a mossy liana' },
        { glyph: 'up', how: 'Grab a mossy liana and hang on', what: 'Hide while you swing' },
      ],
      pad: [{ how: 'Let go of the pad in the green', what: 'Hide' }, { how: 'Hang on to a mossy liana', what: 'Hide while you swing' }],
      keys: [{ how: 'Let go of the keys in the green', what: 'Hide' }, { how: 'Hang on to a mossy liana', what: 'Hide while you swing' }],
    },
  },
  {
    id: 'sleepers', chapter: 'sneaking', title: 'Sleeping snakes', demo: 'sleepers', pose: 'punch',
    open: { tip: [tip('1-3', "Snake napping under a hive ahead! Punch the vine! Don't worry, it only gives him a fright.")], cleared: ['1-3'] },
    where: 'Learned in World 1', riddle: 'Shh... zzz...',
    intro: 'Some snakes are fast asleep, right in the way. Look up. If a hive hangs over one, knock it down and he\'ll leave in a hurry. It only gives him a fright.',
    lines: {
      screen: [
        { glyph: 'tap', how: 'Tap beside the vine the hive hangs on', what: 'Drop it by the snake' },
        { glyph: 'tap', how: 'No hive? Get beside him and tap', what: 'Punch before he wakes' },
      ],
      pad: [{ how: 'Punch the vine the hive hangs on', what: 'Drop it by the snake' }, { how: 'No hive? Get beside him and punch', what: 'Punch before he wakes' }],
      keys: [{ how: 'J beside the vine the hive hangs on', what: 'Drop it by the snake' }, { how: 'No hive? Get beside him and press J', what: 'Punch before he wakes' }],
    },
  },
  {
    id: 'still', chapter: 'sneaking', title: 'Stand still', demo: 'still', pose: 'stand', open: { cleared: ['3-1', '3-2', '3-3', '3-4', '3-5', '3-6', '3-7', '4-3'] },
    where: 'Learned in World 3', riddle: 'Try doing nothing. You\'re good at it.',
    intro: 'Some things only happen for a sloth who waits. Glowworms light up, and curled ferns open into a bridge.',
    lines: {
      screen: [
        { how: 'Lift your thumb in the dark', what: 'Glowworms wake' },
        { how: 'Lift your thumb by a curled fern', what: 'It opens' },
        { how: 'Lift your thumb by a hanging pod', what: 'Flicker goes and sits in it' },
      ],
      pad: [{ how: 'Let go of the pad in the dark', what: 'Glowworms wake' }, { how: 'Let go of the pad by a curled fern', what: 'It opens' }, { how: 'Let go of the pad by a hanging pod', what: 'Flicker goes and sits in it' }],
      keys: [{ how: 'Let go of the keys in the dark', what: 'Glowworms wake' }, { how: 'Let go of the keys by a curled fern', what: 'It opens' }, { how: 'Let go of the keys by a hanging pod', what: 'Flicker goes and sits in it' }],
    },
  },
  {
    id: 'knock', chapter: 'sneaking', title: 'Knock first', demo: 'knock', pose: 'punch', open: { cleared: ['7-5', '7-8', '7-9', '7-10'] },
    where: 'Learned in World 7', riddle: 'He\'s asleep, not gone.',
    intro: 'In the ruins a punch is a knock. Some stones are asleep standing up, and one who is woken politely comes along, walking where you walked.',
    lines: {
      screen: [
        { glyph: 'tap', how: 'Tap in front of him', what: 'Knock' },
        { glyph: 'run', how: 'Walk on', what: 'He follows, a moment late' },
      ],
      pad: [{ how: 'Punch button in front of him', what: 'Knock' }, { how: 'Walk on', what: 'He follows, a moment late' }],
      keys: [{ how: 'J in front of him', what: 'Knock' }, { how: 'Walk on', what: 'He follows, a moment late' }],
    },
  },

  // ───────────── Dangers ─────────────
  {
    id: 'water', chapter: 'dangers', title: 'Water', demo: 'water', pose: 'jump', open: { lesson: ['water'], cleared: ['2-10'] },
    where: 'Learned in World 2', riddle: 'Sloths can swim, but not here.',
    intro: 'Falling into a river costs a heart or a life. Jump from bank to bank, or ride the logs. There is water Pokey can swim in. It\'s clear to the bottom, and it comes later.',
    lines: same([
      { glyph: 'jump', how: 'Time your jump', what: 'Land on a log', sub: 'logs drift, so aim ahead of one' },
    ]),
  },
  {
    id: 'crumble', chapter: 'dangers', title: 'Crumbling branches', demo: 'crumble', pose: 'run', open: { lesson: ['crumble'], cleared: ['1-10'] },
    where: 'Learned in World 1', riddle: 'Creak...',
    ...fromLesson('crumble'),
  },
  {
    id: 'moving', chapter: 'dangers', title: 'Moving platforms', demo: 'moving', pose: 'stand', open: { lesson: ['moving'], cleared: ['2-10'] },
    where: 'Learned in World 2', riddle: 'Wait for it...',
    ...fromLesson('moving'),
  },
  {
    id: 'collapse', chapter: 'dangers', title: 'The collapsing branch', demo: 'collapse', pose: 'run',
    open: { tip: [tip('1-8', "It's cracking! Run, and don't look back!")], cleared: ['1-8'] },
    where: 'Found in World 1', riddle: 'Do not look back. Just run!',
    intro: 'Some branches break apart behind you. Run, and stop only on a mossy fork that holds. If it catches you, you lose a heart and go back to the last flag.',
    lines: same([{ how: 'Keep running; stop only on a mossy fork', what: 'Stay ahead of it' }]),
  },
  {
    id: 'sit', chapter: 'dangers', title: 'Don\'t sit', demo: 'sit', pose: 'duck', open: { cleared: ['5-1', '5-2', '5-5', '5-6'] },
    where: 'Learned in World 5', riddle: 'Bark is safe. Soft isn\'t.',
    intro: 'In the Queen\'s garden, bark holds and soft doesn\'t. Stop on something soft and Pokey starts to settle in.',
    lines: {
      screen: [
        { glyph: 'run', how: 'Keep sliding', what: 'Walk off it in time' },
        { glyph: 'run', how: 'Slide left and right', what: 'Wiggle free if he sat down' },
      ],
      pad: [{ how: 'Keep the pad held', what: 'Walk off it in time' }, { how: 'Pad ← → ← →', what: 'Wiggle free if he sat down' }],
      keys: [{ how: 'Keep walking', what: 'Walk off it in time' }, { how: 'A D A D', what: 'Wiggle free if he sat down' }],
    },
  },

  // ───────────── Finding things ─────────────
  {
    id: 'shrine', chapter: 'finding', title: 'The exit shrine', demo: 'shrine', pose: 'stand', open: { lesson: ['shrine'], cleared: ['1-1'] },
    where: 'Found in World 1', riddle: 'Every stage ends at one.',
    ...fromLesson('shrine'),
  },
  {
    id: 'goals', chapter: 'finding', title: 'Petals and goals', demo: 'goals', pose: 'run', open: { lesson: ['fruit'], cleared: ['1-2'] },
    where: 'Learned in World 1', riddle: 'Meeca left something behind.',
    intro: 'Some stages ask for something first: petals to gather, or snakes to beat. The yellow count at the top right shows how many. The shrine opens when you have enough.',
    lines: same([{ how: 'Watch the yellow count', what: 'Get enough, then reach the shrine' }]),
  },
  {
    id: 'heart', chapter: 'finding', title: 'Hearts', demo: 'heart', pose: 'stand', open: { lesson: ['heart'], cleared: ['1-10'] },
    where: 'Found in World 1', riddle: 'Feeling a bit hurt?',
    ...fromLesson('heart'),
  },
  {
    id: 'power', chapter: 'finding', title: 'Power-ups', demo: 'power', pose: 'run', open: { lesson: ['power'], cleared: ['3-10'] },
    where: 'Found on your travels', riddle: 'A little boost.',
    ...fromLesson('power'),
  },
  {
    id: 'flag', chapter: 'finding', title: 'Flags', demo: 'flag', pose: 'run', open: { lesson: ['checkpoint'], cleared: ['1-10'] },
    where: 'Found in World 1', riddle: 'Halfway there!',
    ...fromLesson('checkpoint'),
  },
  {
    id: 'cage', chapter: 'finding', title: 'Friends in cages', demo: 'cage', pose: 'punch', open: { lesson: ['cage'], cleared: ['2-10'] },
    where: 'Learned in World 2', riddle: 'Someone needs your help.',
    ...fromLesson('cage'),
  },
  {
    id: 'finds', chapter: 'finding', title: 'Dot\'s finds', demo: 'finds', pose: 'stand', open: { lesson: ['idol'], found: (f) => f.length > 0 },
    where: 'Found in World 1', riddle: 'Something shiny, far away...',
    intro: 'Each world hides a note from Meeca, a keepsake and a photo book. Look high up and in out-of-the-way places. You can read them again in Pokey\'s satchel.',
    lines: same([{ how: 'Touch the glowing flower', what: 'Take the find' }]),
  },
  {
    id: 'ferns', chapter: 'finding', title: 'Hidden in the ferns', demo: 'ferns', pose: 'duck',
    open: { found: (f) => f.some((id) => /_(keepsake|book)$/.test(id)), cleared: ['1-5'] },
    where: 'Found in World 1', riddle: 'All ferns look alike. Or do they?',
    intro: 'Some finds are tucked inside a Hush Fern. Crouch beside it and wait a moment while Pokey searches.',
    lines: {
      screen: [{ glyph: 'down', how: 'Slide down beside the fern and hold', what: 'Search it' }],
      pad: [{ how: 'Hold Pad ↓ beside the fern', what: 'Search it' }],
      keys: [{ how: 'Hold S or ↓ beside the fern', what: 'Search it' }],
    },
  },
];

/** a chapter's pages in the order the road teaches them: a page that names no world stays behind the one before it */
function inRoadOrder(own: JournalPage[], road: JournalPage[]): JournalPage[] {
  const worldOf = (p: JournalPage): number => Number(/(?:World |clearing )(\d+)/.exec(p.where)?.[1] ?? 0);
  return CHAPTERS.flatMap(({ id }) => {
    let far = 0;
    const keyed = own.filter((p) => p.chapter === id).map((p) => ({ p, w: (far = Math.max(far, worldOf(p))) }));
    return [...keyed, ...road.filter((p) => p.chapter === id).map((p) => ({ p, w: worldOf(p) }))].sort((a, b) => a.w - b.w).map((x) => x.p);
  });
}
export const PAGES: JournalPage[] = inRoadOrder(OWN_PAGES, ROAD_PAGES);

export const PAGE_BY_ID: Record<string, JournalPage> = Object.fromEntries(PAGES.map((p) => [p.id, p]));

// ───────────── what is open ─────────────

/** everything the unlock rules read, gathered once (so the rules are pure and testable) */
export interface Progress {
  lessons: ReadonlySet<string>;
  tipHeard: (stage: string, id: string) => boolean;
  cleared: (stage: string) => boolean;
  skills: ReadonlySet<string>;
  finds: string[];
}

export function isOpen(p: JournalPage, g: Progress): boolean {
  const o = p.open;
  if (o.always) return true;
  if (o.lesson?.some((l) => g.lessons.has(l))) return true;
  if (o.tip?.some(([s, id]) => g.tipHeard(s, id))) return true;
  if (o.cleared?.some((s) => g.cleared(s))) return true;
  if (o.skill && g.skills.has(o.skill)) return true;
  if (o.found?.(g.finds)) return true;
  return false;
}

function clearedOnDevice(stage: string): boolean {
  try {
    const raw = localStorage.getItem(`sloth_lvl_${stage}`);
    return !!raw && !!JSON.parse(raw)?.completed;
  } catch {
    return false;
  }
}

/** this device's progress, now. `?journal=all` opens every page (for trying it out) */
export function deviceProgress(): Progress {
  let all = false;
  try {
    all = new URLSearchParams(location.search).get('journal') === 'all';
  } catch {
    /* no window */
  }
  if (all) return { lessons: new Set(Object.keys(LESSONS)), tipHeard: () => true, cleared: () => true, skills: new Set(['shimmy', 'glide']), finds: ['w1_note', 'w1_keepsake'] };
  return { lessons: lessonsSeen(), tipHeard, cleared: clearedOnDevice, skills: learnedSkills(), finds: loadFinds() };
}

export function openPages(g: Progress = deviceProgress()): Set<string> {
  return new Set(PAGES.filter((p) => isOpen(p, g)).map((p) => p.id));
}

// ───────────── looked at, and announced ─────────────

const LOOKED = 'sloth_journal_looked';
const TOLD = 'sloth_journal_told';

function readSet(key: string): Set<string> | null {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return null;
    const v = JSON.parse(raw);
    return new Set(Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);
  } catch {
    return null;
  }
}
function writeSet(key: string, s: Set<string>) {
  try {
    localStorage.setItem(key, JSON.stringify([...s]));
  } catch {
    /* no storage: badges and notes may repeat, which is harmless */
  }
}

/** a page is NEW until its page has been opened once (the pages everyone starts with are never NEW) */
export function isNew(id: string, open: ReadonlySet<string>): boolean {
  if (!open.has(id) || PAGE_BY_ID[id]?.open.always) return false;
  return !(readSet(LOOKED)?.has(id) ?? false);
}
export function markLooked(id: string) {
  const s = readSet(LOOKED) ?? new Set<string>();
  if (s.has(id)) return;
  s.add(id);
  writeSet(LOOKED, s);
}

/**
 * Pages opened since they were last announced, to show the "new page" note during play, and remember them as announced.
 * The first time on a device (an older save meeting the journal) everything already open is taken as announced, so nobody gets a
 * flood of notes; those pages still show NEW in the journal.
 */
export function takeNewlyOpened(open: ReadonlySet<string> = openPages()): JournalPage[] {
  const told = readSet(TOLD);
  if (told === null) {
    writeSet(TOLD, new Set(open));
    return [];
  }
  const fresh = PAGES.filter((p) => open.has(p.id) && !told.has(p.id) && !p.open.always);
  if (fresh.length) {
    for (const p of fresh) told.add(p.id);
    writeSet(TOLD, told);
  }
  return fresh;
}

/** pages of a chapter, in order */
export function chapterPages(ch: ChapterId): JournalPage[] {
  return PAGES.filter((p) => p.chapter === ch);
}
