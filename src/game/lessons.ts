/**
 * lessons — the first time each new thing shows up, Dot explains it, once.
 *
 * A lesson is a few "do this, get that" lines for the way this player is controlling the game (touch
 * screen, thumb pad, or keyboard). The engine spots the first foe, the first climbable trunk, the first swinging vine and so on ahead of the hero
 * (`pickLesson`), and Dot says it as one of her lines, in play (components/dot/DotGuide.tsx; no card, no pause). A lesson counts as shown once Dot's line for it has been
 * up its minimum time (dotSay.ts), and a New Game clears what has been shown (dotMemory.ts), so it teaches it all again. `?lessons=off` skips them, `?lessons=all` shows every one again (for trying them out).
 */
import { controlStyle } from './controlPrefs.ts';
import type { GlyphKind } from '../components/GestureGlyph.tsx';
import { ctestEnabled } from './playRecorder.ts';
import type { GuideLine, TopicId } from './dotGuide.ts';
import { dotLine, gestureMove, targetTopic } from './dotLines.ts';
import { waterNear } from './river.ts';
import { wayDownTrunk } from './vinePair.ts';
import { PHYS } from './physics.ts';
import { GUIDE } from './dotGuide.ts';
import { REACH, foeAtHand } from './watchReach.ts';

export type LessonId =
  | 'foe' | 'nostomp' | 'eagle' | 'tough'
  | 'gap' | 'climb' | 'climbdown' | 'swing' | 'bounce' | 'crumble' | 'moving' | 'water'
  | 'fruit' | 'heart' | 'cage' | 'idol' | 'power' | 'checkpoint' | 'shrine' | 'rope';

export type InputMode = 'screen' | 'pad' | 'keys';

export interface LessonLine {
  /** a thumb picture, on a touch screen */
  glyph?: GlyphKind;
  how: string;
  what: string;
  sub?: string;
}
export interface Lesson {
  id: LessonId;
  title: string;
  /** which of Pokey's faces fits the news */
  face: 'face_surprised' | 'face_cheer' | 'face_happy' | 'face_calm' | 'face_wink';
  /** one or two sentences, the same for every kind of controls */
  intro: string;
  lines: Record<InputMode, LessonLine[]>;
}

const same = (l: LessonLine[]): Record<InputMode, LessonLine[]> => ({ screen: l, pad: l, keys: l });

export const LESSONS: Record<LessonId, Lesson> = {
  foe: {
    id: 'foe',
    title: "Somebody's in the way",
    face: 'face_surprised',
    intro: 'Touching it costs a heart. Hit it first, or land on its head.',
    lines: {
      screen: [
        { glyph: 'tap', how: 'Tap when it is close', what: 'Punch', sub: 'in the air, a tap is a jump kick' },
        { glyph: 'flick', how: 'Quick flick ← →', what: 'Kick', sub: 'it kicks the way you flick' },
        { glyph: 'hold', how: 'Press and hold', what: 'Mega punch', sub: 'slower, but it hits hard' },
        { glyph: 'up', how: 'Jump on its head', what: 'Stomp', sub: 'most foes can be stomped' },
      ],
      pad: [
        { how: 'Punch button', what: 'Punch', sub: 'tap it, or hold it for a mega punch' },
        { how: 'Kick button', what: 'Kick' },
        { how: 'Jump on its head', what: 'Stomp', sub: 'most foes can be stomped' },
      ],
      keys: [
        { how: 'J or Z', what: 'Punch' },
        { how: 'K or X', what: 'Kick' },
        { how: 'L or Shift', what: 'Mega punch', sub: 'slower, but it hits hard' },
        { how: 'Jump on its head', what: 'Stomp', sub: 'most foes can be stomped' },
      ],
    },
  },
  nostomp: {
    id: 'nostomp',
    title: 'Not that one!',
    face: 'face_surprised',
    intro: 'Spiders and ants cannot be stomped, so do not land on them. Punch or kick them, or jump right over.',
    lines: same([{ how: 'Punch or kick', what: 'Beat it', sub: 'one hit does it' }]),
  },
  eagle: {
    id: 'eagle',
    title: 'Swooping bird',
    face: 'face_surprised',
    intro: 'It circles, then dives at you. Dodge the dive, then hit it when it comes in low.',
    lines: {
      screen: [
        { glyph: 'down', how: 'Slide down', what: 'Duck', sub: 'a low duck can slip under a dive' },
        { glyph: 'up', how: 'Flick up', what: 'Jump', sub: 'or hop over it' },
      ],
      pad: [{ how: 'Pad ↓', what: 'Duck', sub: 'a low duck can slip under a dive' }, { how: 'Jump', what: 'Hop over it' }],
      keys: [{ how: 'S or ↓', what: 'Duck', sub: 'a low duck can slip under a dive' }, { how: 'Space', what: 'Hop over it' }],
    },
  },
  tough: {
    id: 'tough',
    title: 'A big one',
    face: 'face_surprised',
    intro: 'Big animals take several hits and are hard to shove. Watch for it rearing back. That is when it strikes, so step away, then hit it as it recovers.',
    lines: same([{ how: 'Keep at it', what: 'It takes a few hits', sub: 'a mega punch hits hardest, and landing on a caiman only bounces you off' }]),
  },
  gap: {
    id: 'gap',
    title: 'Mind the gap',
    face: 'face_surprised',
    intro: 'Falling into water or a pit costs a life. Run up and jump a little before the edge, not at it.',
    lines: {
      screen: [
        { glyph: 'jump', how: 'Slide up and across', what: 'Run and jump', sub: 'keep your thumb moving forward in the air' },
        { glyph: 'up', how: 'Flick up again in the air', what: 'Double jump', sub: 'it pushes you forward, for a gap that is a little too wide' },
      ],
      pad: [{ how: 'Pad → then Jump', what: 'Run and jump' }, { how: 'Jump again in the air', what: 'Double jump', sub: 'for a gap that is a little too wide' }],
      keys: [{ how: 'D or → then Space', what: 'Run and jump' }, { how: 'Space again in the air', what: 'Double jump', sub: 'for a gap that is a little too wide' }],
    },
  },
  climb: {
    id: 'climb',
    title: 'A tree to climb',
    face: 'face_cheer',
    intro: 'Pokey can scale a trunk with a vine on it. Grab on, climb to the top, and he vaults onto the branch.',
    lines: {
      screen: [
        { glyph: 'up', how: 'Jump into the trunk', what: 'Grab on', sub: 'a flick up beside it, then keep your thumb up' },
        { glyph: 'up', how: 'Hold your thumb up', what: 'Climb' },
        { glyph: 'down', how: 'Slide down', what: 'Come back down' },
        { glyph: 'jump', how: 'Flick up while climbing', what: 'Leap off', sub: 'a big jump away from the trunk' },
      ],
      pad: [
        { how: 'Jump, then hold Pad ↑', what: 'Grab on and climb' },
        { how: 'Pad ↓', what: 'Come back down' },
        { how: 'Jump', what: 'Leap off', sub: 'a big jump away from the trunk' },
      ],
      keys: [
        { how: 'Jump into it, hold W or ↑', what: 'Grab on and climb' },
        { how: 'S or ↓', what: 'Come back down' },
        { how: 'Space', what: 'Leap off', sub: 'a big jump away from the trunk' },
      ],
    },
  },
  // (a trunk whose top is the floor he stands on: its way on can be DOWN the trunk, and only the Journal and What's New said so; Matt on 3-1,
  // R-165.662: "No way down I could see". Said in play at the first one, the climb lesson's own down line, lesson.climb.down)
  climbdown: {
    id: 'climbdown',
    title: 'Down a tree',
    face: 'face_cheer',
    intro: 'A trunk can go down as well as up. At its top, slide down and Pokey climbs all the way down.',
    lines: {
      screen: [{ glyph: 'down', how: 'Slide down at the top', what: 'Climb down' }],
      pad: [{ how: 'Pad ↓ at the top', what: 'Climb down' }],
      keys: [{ how: 'S or ↓ at the top', what: 'Climb down' }],
    },
  },
  swing: {
    id: 'swing',
    title: 'A swinging vine',
    face: 'face_cheer',
    intro: 'Grab the vine, swing out over the gap, and let go to leap across.',
    lines: {
      screen: [
        { glyph: 'up', how: 'Jump into the vine', what: 'Grab on' },
        { glyph: 'run', how: 'Slide left and right', what: 'Swing harder' },
        { glyph: 'jump', how: 'Flick up and forward', what: 'Let go and leap', sub: 'let go while you are swinging forward' },
      ],
      pad: [{ how: 'Jump into the vine', what: 'Grab on' }, { how: 'Pad ← →', what: 'Swing harder' }, { how: 'Jump', what: 'Let go and leap' }],
      keys: [{ how: 'Jump into the vine', what: 'Grab on' }, { how: 'A D or ← →', what: 'Swing harder' }, { how: 'Space', what: 'Let go and leap' }],
    },
  },
  rope: {
    id: 'rope',
    title: 'A rope to hang from',
    face: 'face_calm',
    intro: 'Stand by the post at its end and jump straight up: Pokey grabs the rope and hangs on by himself. Creep along it to the far ledge.',
    lines: {
      screen: [
        { glyph: 'up', how: 'Flick up beside the post', what: 'Grab on', sub: 'then let go of the glass: he keeps hanging' },
        { glyph: 'run', how: 'Slide left or right', what: 'Creep along', sub: 'at the far end he steps off onto the ledge' },
        { glyph: 'down', how: 'Slide down', what: 'Let go', sub: 'only over something to land on' },
      ],
      pad: [{ how: 'Jump beside the post', what: 'Grab on' }, { how: 'Pad ← →', what: 'Creep along' }, { how: 'Pad down', what: 'Let go' }],
      keys: [{ how: 'Jump beside the post', what: 'Grab on' }, { how: 'A D or ← →', what: 'Creep along' }, { how: 'S or ↓', what: 'Let go' }],
    },
  },
  bounce: {
    id: 'bounce',
    title: 'A bouncy mushroom',
    face: 'face_happy',
    intro: 'Land on it and it springs you much higher than any jump. Good for reaching the high ledges.',
    lines: same([{ how: 'Land on it', what: 'Boing!', sub: 'steer in the air to aim your landing' }]),
  },
  crumble: {
    id: 'crumble',
    title: "This branch won't hold",
    face: 'face_surprised',
    intro: 'It breaks about a second after you land on it. Keep moving and do not stop on it.',
    lines: same([{ how: 'Keep moving', what: 'Cross quickly' }]),
  },
  moving: {
    id: 'moving',
    title: 'A moving platform',
    face: 'face_calm',
    intro: 'It slides back and forth and carries you with it. Wait for it to swing close, then hop on.',
    lines: same([{ how: 'Hop on when it is close', what: 'Ride it' }]),
  },
  water: {
    id: 'water',
    title: 'Water ahead!',
    face: 'face_surprised',
    intro: 'Falling in costs a life. Jump from bank to bank, or hop onto the drifting logs.',
    lines: same([{ how: 'Time your jump', what: 'Land on a log', sub: 'logs drift, so aim ahead of one' }]),
  },
  fruit: {
    id: 'fruit',
    title: 'Fruit and flowers',
    face: 'face_happy',
    intro: 'Touch them to score points. Some stages ask you to gather a number of them before the exit opens.',
    lines: same([{ how: 'Just touch them', what: 'Score points' }]),
  },
  heart: {
    id: 'heart',
    title: 'A heart',
    face: 'face_happy',
    intro: 'When you are hurt, touch it to heal one heart. At full health it stays where it is, waiting for when you need it.',
    lines: same([{ how: 'Touch it when you are hurt', what: 'Heals a heart', sub: 'at full health you cannot pick it up' }]),
  },
  cage: {
    id: 'cage',
    title: 'Someone in a cage',
    face: 'face_cheer',
    intro: 'Hit the cage a few times to crack it open and set the friend free.',
    lines: {
      screen: [{ glyph: 'tap', how: 'Tap beside it', what: 'Punch the cage', sub: 'stand close and keep punching' }],
      pad: [{ how: 'Punch button', what: 'Punch the cage', sub: 'stand close and keep punching' }],
      keys: [{ how: 'J or Z', what: 'Punch the cage', sub: 'stand close and keep punching' }],
    },
  },
  idol: {
    id: 'idol',
    title: 'Something hidden',
    face: 'face_wink',
    intro: 'Some stages hide things to find: Grandma\'s keepsakes, Meeca\'s messages, old relics. Look in the high and out-of-the-way places.',
    lines: same([{ how: 'Just touch it', what: 'Collect it' }]),
  },
  power: {
    id: 'power',
    title: 'A power-up',
    face: 'face_cheer',
    intro: 'Each one lasts a few seconds. Speed makes you run faster, the sun makes you invincible, and the nectar magnet pulls fruit and hearts to you.',
    lines: same([{ how: 'Just touch it', what: 'Take it' }]),
  },
  checkpoint: {
    id: 'checkpoint',
    title: 'A checkpoint',
    face: 'face_happy',
    intro: 'You just passed a flag, and the game remembers. If you lose a life, you start again from here, not the beginning.',
    lines: same([{ how: 'Run past a flag', what: 'Saves your place' }]),
  },
  shrine: {
    id: 'shrine',
    title: 'The exit shrine',
    face: 'face_cheer',
    intro: 'Touch it to finish the stage. If the stage asked for something first, such as fruit, foes, or friends, the shrine opens once you have done it.',
    lines: same([{ how: 'Reach it', what: 'Finish the stage' }]),
  },
};

// ───────────────────────────── what has been shown ─────────────────────────────

const KEY = 'sloth_lessons';

function forced(): 'off' | 'all' | null {
  // the control test is about the controls: no pop-up lessons stopping the play
  if (ctestEnabled()) return 'off';
  try {
    const q = new URLSearchParams(window.location.search).get('lessons');
    return q === 'off' || q === 'all' ? q : null;
  } catch {
    return null;
  }
}

export function lessonsSeen(): Set<LessonId> {
  if (forced() === 'all') return new Set();
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    return new Set((Array.isArray(list) ? list : []).filter((id): id is LessonId => typeof id === 'string' && id in LESSONS));
  } catch {
    return new Set(Object.keys(LESSONS) as LessonId[]); // storage blocked: never nag
  }
}
export function markLessonSeen(id: LessonId) {
  try {
    const s = lessonsSeen();
    s.add(id);
    if (forced() === 'all') return;
    localStorage.setItem(KEY, JSON.stringify([...s]));
  } catch {
    /* ignore */
  }
}
export function lessonsOn(): boolean {
  return forced() !== 'off';
}

/** how this player is controlling the game right now */
export function lessonInputMode(): InputMode {
  let coarse = false;
  try {
    // (any touch screen counts: a phone whose main pointer reads as fine, a stylus say, must never be told "For your keyboard": UI-12)
    coarse = !!window.matchMedia?.('(pointer: coarse)').matches || !!window.matchMedia?.('(any-pointer: coarse)').matches || (navigator.maxTouchPoints ?? 0) > 0;
  } catch {
    /* no window */
  }
  if (!coarse) return 'keys';
  return controlStyle() === 'pad' ? 'pad' : 'screen';
}

// ───────────────────────────── noticing the first of each ─────────────────────────────

export interface LessonScene {
  /** the hero */
  px: number;
  py: number;
  /** he hangs on a rope now (the rope lesson's move is being done: it is not picked, and one waiting is stale) */
  hanging?: boolean;
  /** the part of the world on screen */
  view: { x0: number; x1: number; y0: number; y1: number };
  enemies: { type: string; x: number; y: number; defeated: boolean; stompable?: boolean; kitWant?: string }[];
  collectibles: { type: string; x: number; y: number; collected: boolean; hidden?: boolean; touched?: boolean }[];
  vines: { x: number; topY: number; bottomY: number; vineType?: string }[];
  platforms: { x: number; y: number; width: number; type: string; broken?: boolean }[];
  /** the flags; `reached` once he has run past one (the checkpoint card comes on the flag, not on the way to it) */
  checkpoints: { x: number; y: number; reached?: boolean }[];
  /** the rivers, with their surfaces: the water lesson comes at water on his storey (river.ts waterNear), never at a pond's window a
   *  storey above or below him (ENG-26e) */
  rivers: { x0: number; x1: number; surfaceY: number }[];
  /** shimmy ropes (their ends, and their height), when the stage has them and he can use them */
  ropes?: { x0: number; x1: number; g0: number; g1: number }[];
  /** his hearts now and at most: the heart's lesson ("Hurt? Grab a heart to heal.") waits until he is hurt (QA 2026-10-29, 1-7 and 3-1
   *  said it at 5 of 5 hearts). Left out: treated as full health */
  hp?: number;
  maxHp?: number;
  /** the puzzle rooms' spans: no jump's lesson at a room's set pieces (a "Flick up just before the edge" at 8-2's hammock well read
   *  as the answer to the puzzle; World 8 builder, 2026-10-29) */
  rooms?: readonly { x0: number; x1: number }[];
  /** an animal the stage teaches by its own line (one under a set drop trap: the trap's teach line, StageHint.teach): the stock foe
   *  lesson leaves it to that line, and comes at an animal the stage does not teach (1-3's bare branch). Left out: none */
  ownTeach?: (e: { x: number; y: number }) => boolean;
  /** which way the stage travels (its data, LevelConfig.travel; stageModes.ts): a trunk is a way down only where its foot's floor goes
   *  on further that way than its top's (vinePair.ts wayDownTrunk). Left out: a run right */
  travel?: 'right' | 'left' | 'up' | 'down' | 'stay';
}

/** what a lesson's done-check reads: the stage's things (their collected and defeated flags) and his hearts */
export interface LessonState extends Pick<LessonScene, 'hp' | 'maxHp' | 'hanging'> {
  enemies: readonly { type: string; defeated: boolean }[];
  /** (`touched`: the shrine he has reached, engine.ts exitTotemReached sets it on the exit's piece) */
  collectibles: readonly { type: string; collected: boolean; touched?: boolean }[];
}

const FRUIT = ['fruit', 'flower', 'leaf'];
const HEARTS = ['heart', 'super_heart'];
const POWERS = ['powerup_speed', 'powerup_invincible', 'powerup_magnet'];
const NO_STOMP = new Set(['spider', 'ant_hazard']);
const TOUGH = new Set(['jaguar', 'boa', 'caiman', 'harpy']);

/** he has fewer hearts than he can hold */
export const lessonHurt = (s: Pick<LessonScene, 'hp' | 'maxHp'>): boolean => s.hp !== undefined && s.maxHp !== undefined && s.hp < s.maxHp;

/**
 * The thing a lesson teaches has been done already this stage, so the lesson is not needed: a petal picked up, a heart taken, a cage
 * opened, a relic or a power-up taken, an animal of its kind beaten. (QA 2026-10-29, 2-2: "Run through flowers to pick them up." came
 * with 5 flowers already picked.) The move lessons are covered by the guide's own move count (a move tip for a move already done is
 * not said, dotGuide.ts); this is the same rule for the lessons about things.
 */
export function lessonDone(id: LessonId, s: LessonState): boolean {
  const got = (types: string[]) => s.collectibles.some((c) => c.collected && types.includes(c.type));
  const beat = (f: (type: string) => boolean) => s.enemies.some((e) => e.defeated && e.type !== 'boss' && f(e.type));
  switch (id) {
    case 'fruit': return got(FRUIT);
    case 'heart': return got(HEARTS);
    case 'cage': return got(['cage']);
    case 'idol': return got(['relic']);
    case 'power': return got(POWERS);
    case 'foe': return beat(() => true);
    case 'eagle': return beat((t) => t === 'eagle');
    case 'nostomp': return beat((t) => NO_STOMP.has(t));
    case 'tough': return beat((t) => TOUGH.has(t));
    // (the goal's: he is at the shrine (its reach, engine.ts atExitDoor: at it or past it). Its line is done there: never picked or queued,
    //  and one up comes down at once (dotGuide.ts env.stale). ENG-47FIX job 2: 4-7's "Reach the shrine to finish the stage." stayed up
    //  at the shrine and through the sail)
    case 'shrine': return s.collectibles.some((c) => c.type === 'exit_totem' && !!c.touched);
    default: return false;
  }
}

/** a lesson picked (or queued) a moment ago is no longer wanted: its thing has been done, or (the heart's) he is not hurt now */
export function lessonStale(id: LessonId, s: LessonState): boolean {
  // (a move he is doing now is not taught: the rope's while he hangs (job 9b: 'Flick up by the post to grab on.' came up with him
  //  already hanging on 3-9's root))
  return lessonDone(id, s) || (id === 'heart' && !lessonHurt(s)) || (id === 'rope' && !!s.hanging);
}

/**
 * a lesson's LINE is over: its lesson is (lessonStale). The rope's two steps are told apart (ENG-WATCH3): "Flick up by the post to grab on." is
 * over once he hangs, and "Slide your thumb to creep along." is for while he hangs: over once he is off the rope. Read by the lesson alone,
 * the second step was taken down the moment it came, every time (3-7: five showings of 0.1 to 0.4 s, on the live game)
 */
export function lessonLineStale(l: Pick<GuideLine, 'key' | 'source'>, s: LessonState): boolean {
  const id = lessonOfLine(l);
  if (!id) return false;
  if (id === 'rope') return l.key.endsWith(':0') ? !!s.hanging : !s.hanging;
  return lessonStale(id, s);
}

/** the lesson a guide line belongs to (its key is `lesson:<id>:<step>`), or null for any other line */
export function lessonOfLine(l: Pick<GuideLine, 'key' | 'source'>): LessonId | null {
  if (l.source !== 'lesson') return null;
  const id = l.key.split(':')[1];
  return id && id in LESSONS ? (id as LessonId) : null;
}

/** the lessons a done-check can close (the rest close on their move, or are about a place) */
export const DONE_LESSONS: readonly LessonId[] = ['fruit', 'heart', 'cage', 'idol', 'power', 'foe', 'eagle', 'nostomp', 'tough'];

/** how far ahead of the hero something has to be before it is "here", and how far above or below */
export const NEAR = { foe: 400, thing: 340, climb: 170, dy: 230 } as const;
/**
 * a swinging vine is "here" by the part of it he can catch: anywhere along it, down to a hand's reach (`below`) under its end, and
 * `grabX` px either side of it (physics.ts TIMED.grabX). It used to be measured to the vine's middle, which on a tall liana is more
 * than 230 px above the ground beside it, so the lesson waited until he was already swinging (QA, 1-6, 2026-10-26)
 */
export const SWING_SPAN = { grabX: 60, below: 30 } as const;

/** lessons about something that cannot hurt him: the breather after one of them does not hold back a lesson about a danger ahead */
/** the lessons that are the way on from where he stands: pickLesson asks the climb down only at a way-down trunk's top (atWayDownTop),
 *  where it is the one move that takes him on (dotGuide.ts GuideLine.wayOn, R-165.664) */
export const WAY_ON_LESSONS: ReadonlySet<LessonId> = new Set<LessonId>(['climbdown']);
export const HARMLESS_LESSONS: ReadonlySet<LessonId> = new Set<LessonId>(['fruit', 'heart', 'idol', 'power', 'checkpoint', 'shrine', 'cage']);
/** the stage's goal ("Reach the shrine"): harmless, but it is SEEN before the end of the stage or never. The lessons' breather does not
 *  hold it back (engine.ts lessonTick), and on the card it does not wait out Tips' gaps (GuideLine.soon). ENG-QUEUE4 */
export const GOAL_LESSONS: ReadonlySet<LessonId> = new Set<LessonId>(['shrine']);
/** (ENG-47FIX job 2) the goal's lesson never starts with him nearer the door than Dot's flight and the card's minimum at his top run
 *  (GUIDE.flyMs + GUIDE.minShowMs at PHYS.maxRun, ~600 px): it would land and fade at the reach. It is asked within a quarter more */
export const GOAL_FLOOR_PX = ((GUIDE.flyMs + GUIDE.minShowMs) / 1000) * PHYS.maxRun;
export const GOAL_ASK_PX = GOAL_FLOOR_PX * 1.25;
/** may the goal's lesson be asked at `d` px from the door? */
export const goalAskable = (d: number): boolean => d <= GOAL_ASK_PX && d >= GOAL_FLOOR_PX;
/** he is within the goal lesson's ask distance of the door (GOAL_ASK_PX): a wayside card held for a level line does not start there
 *  (dotGuide.ts TickEnv.nearGoal; ENG-47FIX item 3 guard) */
export function goalNear(s: { px: number; py: number; collectibles: readonly { type: string; x: number; y: number }[] }): boolean {
  for (const c of s.collectibles) if (c.type === 'exit_totem') return Math.hypot(c.x - s.px, c.y - s.py) <= GOAL_ASK_PX;
  return false;
}
/** he is inside the goal's floor now (the door nearer than GOAL_FLOOR_PX): its line, waiting, may not START (dotGuide.ts TickEnv.late) */
export function goalTooNear(s: { px: number; py: number; collectibles: readonly { type: string; x: number; y: number }[] }): boolean {
  for (const c of s.collectibles) if (c.type === 'exit_totem') return Math.hypot(c.x - s.px, c.y - s.py) < GOAL_FLOOR_PX;
  return false;
}
/** the lessons ABOUT an animal: no animal at hand holds one back (engine.ts safeToStop). A lesson no longer stops play, so there is nothing to
 *  protect him from, and it is worth most before he reaches the animal (the lead, 12-22). The pack is what it is about: 5-6's and 10-1's
 *  "Big ones take several hits" is due with a snake standing in front of the big one, and waited behind the snake until both were past */
export const ANIMAL_LESSONS: ReadonlySet<LessonId> = new Set<LessonId>(['foe', 'nostomp', 'eagle', 'tough']);
/** the lessons about a HAZARD, something that costs him (a foe, a gap, a crumbling or moving floor, the water): the first one shows before
 *  the hazard, so it comes in over a card up (dotGuide.ts GuideLine.hazard; ENG-QUEUE ruling 1). A move to learn (climb, swing, rope,
 *  bounce) is not one */
export const HAZARD_LESSONS: ReadonlySet<LessonId> = new Set<LessonId>(['foe', 'nostomp', 'eagle', 'tough', 'gap', 'crumble', 'moving', 'water']);

/**
 * The ropes the rope lesson may be taught at: not one he has hung on this run (he has done its move there: taught late at the same
 * rope it would be old news; it stays untaught for the next rope). Job 9b
 */
export function ropesToTeach<R extends { id: number }>(ropes: readonly R[], hung: ReadonlySet<number>): R[] {
  return hung.size ? ropes.filter((r) => !hung.has(r.id)) : (ropes as R[]);
}

/** where the thing the last picked lesson is about stands (world x), or undefined (a lesson with no one place): pickLesson writes it */
let pickedAt: number | undefined;
/**
 * The world x of the thing the lesson pickLesson last returned is about (the foe, the vine, the edge, the flag ...), or undefined.
 * The engine sends it with the lesson (onLesson), and her line carries it as its place (GuideLine.pastX): once he is BEHIND_PX past
 * it, the line is old news and dropped (dotBehind.ts), never said late. ENG-CAM39 job 8: 3-9's flag lesson waited behind a story line
 * and was said ~1,000 px past the flag
 */
export const lessonPickedAt = (): number | undefined => pickedAt;

/** the lesson to show now, if something new is close ahead; the foe lesson first, then the rest by how soon they matter */
export function pickLesson(s: LessonScene, seen: ReadonlySet<LessonId>): LessonId | null {
  pickedAt = undefined;
  const pin = (id: LessonId, x: number): LessonId => {
    pickedAt = x;
    return id;
  };
  const onScreen = (x: number, y: number) => x >= s.view.x0 && x <= s.view.x1 && y >= s.view.y0 - 40 && y <= s.view.y1 + 40;
  const near = (x: number, y: number, r: number) => Math.abs(x - s.px) <= r && Math.abs(y - s.py) <= NEAR.dy && onScreen(x, y);
  // (a lesson whose thing he has done already is not wanted: lessonDone)
  const want = (id: LessonId) => !seen.has(id) && !lessonDone(id, s);

  for (const e of s.enemies) {
    if (e.defeated || e.type === 'boss' || !near(e.x, e.y, NEAR.foe)) continue;
    if (s.ownTeach?.(e)) continue;
    // (an animal laid under a WANT (Enemy.kitWant: 3-9's jaguar cub, the pangolin mum) is someone to calm, never to fight: no fight lesson
    //  is about it, calmed or not. ENG-CAM39 job 5: "Big ones take several hits" came 2-3 times on the cub's vine and held her collar
    //  line ~7 s, the cub off screen by then)
    if (e.kitWant) continue;
    if (want('foe')) return pin('foe', e.x);
    if (e.type === 'eagle' && want('eagle')) return pin('eagle', e.x);
    // (not World 5's ground spiders, which a stomp does beat: Dot had just said "or stomp it" when this said "Don't stomp this one")
    if (NO_STOMP.has(e.type) && !e.stompable && want('nostomp')) return pin('nostomp', e.x);
    if (TOUGH.has(e.type) && want('tough')) return pin('tough', e.x);
  }
  // (a swinging vine before the gap: the gap it hangs over is crossed by the vine, and the lesson that crossing needs is the swing's)
  { const sv = want('swing') ? s.vines.find((v) => v.vineType !== 'tree_climb' && near(v.x, Math.max(v.topY, Math.min(v.bottomY + SWING_SPAN.below, s.py)), NEAR.thing + SWING_SPAN.grabX)) : undefined;
    if (sv) return pin('swing', sv.x); }
  if (want('gap')) {
    const ps = s.platforms.filter((p) => !p.broken && p.type !== 'drift' && Math.abs(p.y - s.py) <= 120 && p.x + p.width >= s.px - 60).sort((a, b) => a.x - b.x);
    for (let i = 0; i + 1 < ps.length; i++) {
      const edge = ps[i].x + ps[i].width;
      // (not a gap a swinging vine hangs over: that one is crossed on the vine, and its lesson is the swing's)
      if (s.vines.some((v) => v.vineType !== 'tree_climb' && v.x > edge && v.x < ps[i + 1].x)) continue;
      // (not at a puzzle room's pieces: a jump's lesson there points at the answer)
      if ((s.rooms ?? []).some((r) => edge >= r.x0 - 40 && edge <= r.x1 + 40)) continue;
      if (ps[i + 1].x - edge > 60 && edge >= s.px && edge - s.px <= NEAR.thing && onScreen(edge, s.py)) return pin('gap', edge);
    }
  }
  // (a trunk whose top is a floor, on the floor he stands on: the way on can be down it, and a top flush with the floor reads as a stump;
  // the climb down, said once at the first one. R-165.662: 3-1's tower turns at its walls by trunks, 2 to 8 of them a roll)
  const atWayDownTop = (v: LessonScene['vines'][number]) => s.py >= v.topY - 12 && s.py <= v.topY + 14 && wayDownTrunk(v, s.platforms, s.travel ?? 'right');
  // (at such a top the way on is down: the climb down first, and the grab is never asked of that trunk, there is no trunk to flick up
  // into, he stands on it. 3-1 seed 4 Easy sideways: 'Flick up into the trunk to grab it.' held the bubble at the first trunk-down)
  { const cd = want('climbdown') ? s.vines.find((v) => Math.abs(v.x - s.px) <= NEAR.climb && atWayDownTop(v) && onScreen(v.x, v.topY)) : undefined;
    if (cd) return pin('climbdown', cd.x); }
  { const cl = want('climb') ? s.vines.find((v) => v.vineType === 'tree_climb' && Math.abs(v.x - s.px) <= NEAR.climb && s.py >= v.topY - 40 && s.py <= v.bottomY + 90 && onScreen(v.x, s.py) && !atWayDownTop(v)) : undefined;
    if (cl) return pin('climb', cl.x); }
  // a rope: one of its ends (where its post stands, on a ledge) close by, at about his height
  { const rp = want('rope') && !s.hanging ? (s.ropes ?? []).find((r) => near(r.x0, r.g0, NEAR.climb + 60) || near(r.x1, r.g1, NEAR.climb + 60)) : undefined;
    if (rp) return pin('rope', near(rp.x0, rp.g0, NEAR.climb + 60) ? rp.x0 : rp.x1); }
  for (const p of s.platforms) {
    if (p.broken) continue;
    const cx = p.x + p.width / 2;
    // (measured to the platform's NEAR END, the nearest point of its span to him, never its middle: on a wide crumbling shelf the middle
    //  is past its start, so the lesson came with him already on it. ENG-QUEUE, 4-3: sent at x 14,647 for a shelf from 14,760, shown at
    //  15,122. Its place, for 'behind him' (GuideLine.pastX), stays the middle: a waiting tip is not old news any sooner)
    const nx = Math.max(p.x, Math.min(p.x + p.width, s.px));
    if (p.type === 'bouncy' && want('bounce') && near(nx, p.y, NEAR.thing)) return pin('bounce', cx);
    if (p.type === 'fragile' && want('crumble') && near(nx, p.y, NEAR.thing)) return pin('crumble', cx);
    if (p.type === 'moving' && want('moving') && near(nx, p.y, NEAR.thing)) return pin('moving', cx);
  }
  { const rv = want('water') ? s.rivers.find((r) => (r.x0 <= s.px + NEAR.thing && r.x1 >= s.px - 40) && s.py >= 0 && Math.abs(r.x0 - s.px) <= 500 && waterNear(r, s.px, s.py, s.platforms)) : undefined;
    if (rv) return pin('water', rv.x0); }
  const col = (types: string[]) => s.collectibles.find((c) => !c.collected && types.includes(c.type) && near(c.x, c.y, NEAR.thing));
  if (want('cage') && col(['cage'])) return 'cage';
  if (want('power') && col(POWERS)) return 'power';
  // (only when he is hurt: at full health a heart cannot be taken, and the lesson waits for the next heart after a hit)
  if (want('heart') && lessonHurt(s) && col(HEARTS)) return 'heart';
  // (a relic he can see, up high, as the lesson says: not one hidden in a fern, which 3-6's lesson pointed at, DOT-15)
  if (want('idol') && s.collectibles.some((c) => !c.collected && !c.hidden && c.type === 'relic' && c.y < s.py - 80 && near(c.x, c.y, NEAR.thing + 120))) return 'idol';
  if (want('fruit') && col(FRUIT)) return 'fruit';
  { const cp = want('checkpoint') ? s.checkpoints.find((c) => c.reached && near(c.x, c.y, NEAR.thing)) : undefined;
    if (cp) return pin('checkpoint', cp.x); }
  // (the goal: picked when the shrine first comes ON SCREEN, not within NEAR.thing of it. A new player must see it before he is there: on
  //  1-1 the flag lesson 1,500 px before the shrine took the last stretch and "Reach the shrine" was never sent. ENG-QUEUE4, the lead's
  //  ruling 12-17)
  // (ENG-47FIX job 2, the lead's ruling 3:41 PM: picked by his DISTANCE to the door, the same in both shapes, not by the shrine coming on
  //  screen: upright 4-7's (and 1-1's) shrine first shows ~200 px out, and the card landed and faded at the reach, a blink. It is asked
  //  within GOAL_ASK_PX, and never inside GOAL_FLOOR_PX, Dot's flight and the card's minimum at his top run: there it would blink)
  // (and "not behind him" the way the stage travels: on a climb or a way down x is not the way on, so the door may be either side; the
  //  old test, c.x >= px - 40, read a run right only, and on 2-6 (a climb) it kept the door out of the ask's band: no goal line at all)
  const notBehind = (x: number) => (s.travel === 'left' ? x <= s.px + 80 : s.travel === 'up' || s.travel === 'down' ? true : x >= s.px - 40);
  { const sh = want('shrine') ? s.collectibles.find((c) => !c.collected && c.type === 'exit_totem' && notBehind(c.x) && goalAskable(Math.hypot(c.x - s.px, c.y - s.py))) : undefined;
    if (sh) return pin('shrine', sh.x); }
  return null;
}

/** the lessons that come in over a story card before it is read (their line is `soon`, or the goal's: lessonStep): a harmless one waits
 *  for the card to be read, so it holds nothing back */
export const cutsStory = (id: LessonId): boolean => !HARMLESS_LESSONS.has(id) || GOAL_LESSONS.has(id);
/** lessonAhead's steps along his way (px): under the narrowest place a lesson is picked in (the goal's ask band, GOAL_ASK_PX - GOAL_FLOOR_PX) */
const AHEAD_STEP = 120;
/** how far round a spot pickLesson can see a thing (px): the far edge of its reaches, for lessonAhead's window */
const AHEAD_SEES = 900;
/**
 * ENG-WATCH3: the first lesson he has not had that comes due within `reach` px of his way on (0: none), and would come in over a story card
 * (cutsStory). It asks pickLesson itself, stood on the ground at each step ahead of him, so what is due ahead is what the game will really
 * pick there: no second list of places. His way on is the way the stage travels; on a climb up or a way down, the way he faces (World 4's
 * climbs run a long way across: 4-5, 4-6) and the floors above or below him, a climb being about half his run's speed. The ground ahead may rise or fall as fast as it runs (a slope). A wayside story card asks
 * it before it starts (dotGuide.ts TickEnv.lessonSoon): 4-7's was cut 4.1 s into its 7.5 s by the first climb's lesson.
 */
export function lessonAhead(s: LessonScene, seen: ReadonlySet<LessonId>, reach: number, facing: 1 | -1 = 1): LessonId | null {
  if (!(reach > 0)) return null;
  const skip = new Set(seen);
  for (const id of HARMLESS_LESSONS) if (!GOAL_LESSONS.has(id)) skip.add(id);
  const tower = s.travel === 'up' || s.travel === 'down';
  const dir = tower ? facing : s.travel === 'left' ? -1 : 1;
  const vdir = s.travel === 'up' ? -1 : 1;
  const x0 = Math.min(s.px, s.px + dir * reach) - AHEAD_SEES;
  const x1 = Math.max(s.px, s.px + dir * reach) + AHEAD_SEES;
  const at = (x: number) => x >= x0 && x <= x1;
  const w: LessonScene = {
    ...s,
    hanging: false,
    enemies: s.enemies.filter((e) => !e.defeated && at(e.x)),
    collectibles: s.collectibles.filter((c) => at(c.x) || c.collected),
    vines: s.vines.filter((v) => at(v.x)),
    platforms: s.platforms.filter((p) => !p.broken && p.x <= x1 && p.x + p.width >= x0),
    rivers: s.rivers.filter((r) => r.x0 <= x1 && r.x1 >= x0),
  };
  const due = (x: number, y: number): LessonId | null => {
    const dx = x - s.px, dy = y - s.py;
    const id = pickLesson({ ...w, px: x, py: y, view: { x0: s.view.x0 + dx, x1: s.view.x1 + dx, y0: s.view.y0 + dy, y1: s.view.y1 + dy } }, skip);
    return id && cutsStory(id) ? id : null;
  };
  const here = due(s.px, s.py);
  if (here) return here;
  if (tower) {
    for (const p of w.platforms) {
      const d = (p.y - s.py) * vdir;
      if (d < 0 || d > reach / 2 || p.x > s.px + AHEAD_SEES || p.x + p.width < s.px - AHEAD_SEES) continue;
      const id = due(Math.max(p.x, Math.min(p.x + p.width, s.px)), p.y);
      if (id) return id;
    }
  }
  for (let d = AHEAD_STEP; d < reach + AHEAD_STEP; d += AHEAD_STEP) {
    const far = Math.min(d, reach);
    const x = s.px + dir * far;
    for (const p of w.platforms) {
      if (p.x > x || p.x + p.width < x || Math.abs(p.y - s.py) > NEAR.dy + far) continue;
      const id = due(x, p.y);
      if (id) return id;
    }
  }
  return null;
}

// ───────────────────────────── when a card may open ─────────────────────────────

/**
 * A card pauses the stage, and closing it takes the thumb off the glass. So a card only opens when that is harmless: standing on
 * something, or holding a trunk or a rope (which he keeps hold of with no thumb), not hurt, with no animal or falling thing close
 * enough to hit him the moment play carries on. Until then the card waits (engine.ts lessonTick). The play-testers lost lives to cards
 * that opened mid-glide, mid-jump, mid-climb and with a snake already touching him (2026-10-25).
 */
export interface CardSafety {
  grounded: boolean;
  /** on a trunk, a ladder or a rope: he stays put there with no input (a swinging vine does not count: it keeps swinging) */
  holding: boolean;
  /** still blinking from a hit */
  hurt: boolean;
  /** the way he faces: the reach leans that way */
  facing: 1 | -1;
  /** an animal still in the fight, px from his middle and his feet: one at hand if any is, else the nearest (Infinity for none) */
  foeDx: number;
  foeDy: number;
  /** something already on its way to him: a rock, a spit, a dropping thorn (px from the watch's middle, watchFrom; Infinity for none) */
  hazard: number;
}
/** (the reach is the danger watch's own: watchReach.ts, 212 px the way he faces and 168 px behind; ENG-WATCH3) */
export const CARD_SAFE = REACH;

export function cardSafe(s: CardSafety): boolean {
  if (s.hurt || !(s.grounded || s.holding)) return false;
  if (foeAtHand(s.foeDx, s.foeDy, s.facing)) return false;
  return s.hazard >= CARD_SAFE.hazard;
}

// ───────────────────────────── a lesson is one of Dot's lines ─────────────────────────────

/**
 * A lesson does not stop the stage for a card: it becomes Dot's lines, said where they are needed, with her
 * ring on the thing (dotGuide.ts). The words are Matt's approved lines (dotLines.ts, by id); a move lesson stays until the move is done,
 * and the next line of the lesson follows it (grab the vine, then leap off it). The fuller wording stays in Pokey's Journal. The approved
 * lines are for a touch screen; a pad or a keyboard gets a short line of its own.
 */
export const LESSON_DOT: Record<LessonId, { ids: string[]; topic: TopicId; pad?: string; keys?: string; padHeld?: string; keysHeld?: string; waitMs?: number }> = {
  foe: { ids: ['lesson.foe.punch'], topic: 'foe', pad: 'Press Punch when it\'s close.', keys: 'Press J to punch it when it\'s close.' },
  nostomp: { ids: ['lesson.nostomp'], topic: 'foe', pad: 'Punch this one. Don\'t stomp it.', keys: 'Press J. Don\'t stomp this one.' },
  eagle: { ids: ['lesson.eagle.duck'], topic: 'foe', pad: 'Pad down to duck its dive.', keys: 'Press S to duck its dive.' },
  tough: { ids: ['lesson.tough'], topic: 'foe' },
  gap: { ids: ['lesson.gap.jump'], topic: 'gap', pad: 'Press Jump to hop up or over.', keys: 'Press Space to hop up or over.' },
  climb: { ids: ['lesson.climb.grab', 'lesson.climb.up'], topic: 'trunk', pad: 'Jump at the trunk, hold Pad up.', keys: 'Jump at the trunk, hold W.' },
  // (it waits its turn up to 30 s, not 9: a player who cannot see a way down stands at the trunk, and on 3-1 seed 7 the stage's own teach
  // lines still queued ahead of it, 'Stand still...' and 'Then drop!...', ran past 9 s and dropped it unseen; box aj, the built page)
  climbdown: { ids: ['lesson.climb.down'], topic: 'trunk', pad: 'Hold Pad down to climb down it.', keys: 'Hold S to climb down the trunk.', waitMs: 30000 },
  swing: {
    ids: ['lesson.swing.grab', 'lesson.swing.leap'], topic: 'vine', pad: 'Jump into the vine to grab it.', keys: 'Jump into the vine to grab it.',
    // (already on the vine: the stage hints' words for letting go, protoStage.ts)
    padHeld: 'Press Jump as you swing forward.', keysHeld: 'Press Space as you swing forward.',
  },
  rope: { ids: ['lesson.rope.grab', 'lesson.rope.creep'], topic: 'rope', pad: 'Jump by the post to grab on.', keys: 'Jump by the post to grab on.' },
  bounce: { ids: ['lesson.bounce'], topic: 'mushroom' },
  crumble: { ids: ['lesson.crumble'], topic: 'crumble' },
  moving: { ids: ['lesson.moving'], topic: 'moving' },
  water: { ids: ['lesson.water'], topic: 'gap' },
  fruit: { ids: ['lesson.fruit'], topic: 'petal' },
  heart: { ids: ['lesson.heart'], topic: 'heart' },
  cage: { ids: ['lesson.cage'], topic: 'cage', pad: 'Press Punch beside the cage.', keys: 'Press J beside the cage.' },
  idol: { ids: ['lesson.idol'], topic: 'relic' },
  power: { ids: ['lesson.power'], topic: 'power' },
  checkpoint: { ids: ['lesson.checkpoint'], topic: 'flag' },
  shrine: { ids: ['lesson.shrine'], topic: 'exit' },
};

/** one approved line as a guide line (a move line stays until its move; `next`: what follows it once done) */
function lessonStep(lesson: LessonId, ids: string[], i: number, mode: InputMode): GuideLine | undefined {
  const d = LESSON_DOT[lesson];
  const l = dotLine(ids[i]);
  if (!l || !l.text) return i + 1 < ids.length ? lessonStep(lesson, ids, i + 1, mode) : undefined;
  const topic = targetTopic(l.target) ?? d.topic;
  // (the first line of a lesson on a pad or keyboard: its own words, and nothing after it; the approved lines name touch gestures)
  const own = mode === 'pad' ? d.pad : mode === 'keys' ? d.keys : undefined;
  const move = l.kind === 'move' ? (/\.leap$/.test(l.id) ? 'leap' : gestureMove(l.gesture, topic)) : undefined;
  return {
    key: `lesson:${lesson}:${i}`,
    text: mode !== 'screen' && i === 0 ? own ?? l.text : l.text,
    kind: l.kind === 'move' ? 'teach' : 'info',
    who: 'Dot',
    move,
    topic: i === 0 ? d.topic : topic,
    gesture: l.gesture ?? undefined,
    skill: `lesson:${lesson}${i ? `:${i}` : ''}`,
    source: 'lesson',
    // (a first-time hazard about to hit does not wait out the Tips gap: dotGuide.ts TIPS_GAP_MS)
    // (and the goal's, which must be seen before the stage ends: GOAL_LESSONS)
    ...(HARMLESS_LESSONS.has(lesson) && !GOAL_LESSONS.has(lesson) ? {} : { soon: true }),
    // (the way on from where he stands: pickLesson asks it only there, dotGuide.ts GuideLine.wayOn)
    ...(i === 0 && WAY_ON_LESSONS.has(lesson) ? { wayOn: true as const } : {}),
    // (a hazard's first line: it shows before the hazard, coming in over a card up, dotGuide.ts cutsIn; ENG-QUEUE ruling 1)
    ...(i === 0 && HAZARD_LESSONS.has(lesson) ? { hazard: true as const } : {}),
    // (the goal's: it goes NEXT, over whatever is up once that has had its minimum time: dotGuide.ts GuideLine.goalNext, ENG-QUEUE4)
    ...(i === 0 && GOAL_LESSONS.has(lesson) ? { goalNext: true as const } : {}),
    waitMs: d.waitMs ?? 9000,
    next: mode === 'screen' && i + 1 < ids.length ? lessonStep(lesson, ids, i + 1, mode) : undefined,
  };
}

/**
 * the lesson as Dot's line(s), for the way this player is controlling the game. `holding`: he already has hold of the thing (the swing's
 * lesson can come once he is on the vine, engine.ts lessonTick), so a first "grab it" step is skipped: it would wait for a grab that has
 * happened already
 */
export function lessonDotLine(id: LessonId, mode: InputMode = lessonInputMode(), holding = false): GuideLine | undefined {
  const d = LESSON_DOT[id];
  if (holding && /\.grab$/.test(d.ids[0]) && d.ids.length > 1) {
    if (mode === 'screen') return lessonStep(id, d.ids, 1, mode);
    const own = mode === 'pad' ? d.padHeld : d.keysHeld;
    const l = lessonStep(id, d.ids, 1, 'screen');
    if (own && l) return { ...l, text: own, next: undefined };
  }
  return lessonStep(id, d.ids, 0, mode);
}

/**
 * the lesson said by whoever is with Pokey: Dot's lines are hers while she is there, his own thought while she is away (wayside.ts
 * dotPresent: the second half of World 6, all of World 7, World 10). A lesson card said by Dot in World 7 broke Matt's rule (STAGE-RULES §1)
 */
export function lessonSaidBy(l: GuideLine, dot: boolean): GuideLine {
  if (dot) return l;
  return { ...l, who: 'Pokey', next: l.next ? lessonSaidBy(l.next, dot) : undefined };
}
