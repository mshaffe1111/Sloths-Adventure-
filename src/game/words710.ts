/**
 * WORDS THAT WAIT FOR MATT (SCOUT-W7's page, design/v2/w7-10-lines.md on t-w7-scout; the lead's yes, 12-23): nobody beats the Golem of 7-10 any more, Pokey finds out what he wants. So nobody
 * may talk as if he had lost. Every such line stands here ONCE, what is said now beside what is proposed, and is said from here. HIS YES IS ONE LINE: MATT_SAID_YES to true; `now` and this switch
 * go with the release after it. World 7 does not ship before it (the lead, 12-24). The gray toy says the new talk already (LevelConfig.newTalk), so that he can see it.
 */
import type { BossLine } from './storyBosses.ts';

export const MATT_SAID_YES: boolean = false;

const HE = 'Stone Idol Golem';
/** the same in both, up to the photograph */
const FAST: BossLine[] = [
  { speaker: HE, text: 'In... under... an hour. You are... so... fast.' },
  { speaker: 'Pokey', text: 'Say that again. Slower. I want to enjoy it.', sting: 'laugh' },
];
const PHOTO = (behind: string): BossLine => ({ speaker: HE, text: `${behind} a photograph. The General asked me... to keep it... from you. I am... sorry. I do not... think... I should.`, boss: 'calm', cue: 'reveal', intensity: 0.35 });

/** the talk after the fight */
export const GOLEM_TALK: { now: BossLine[]; next: BossLine[] } = {
  now: [
    ...FAST,
    { speaker: HE, text: 'The rune... is broken. The way up... is open. Behind... the rune...' },
    { speaker: 'Pokey', text: 'Take your time.' },
    { speaker: HE, text: 'I... always... do.', boss: 'calm' },
    PHOTO('There is...'),
  ],
  next: [
    ...FAST,
    { speaker: HE, text: 'It... is gone. The way up... is open. None... may... pass... quickly.' },
    { speaker: 'Pokey', text: 'Finally. Somebody I can keep up with.' },
    { speaker: HE, text: 'I... have... waited... a thousand... years. For...' },
    { speaker: 'Pokey', text: 'Take your time.' },
    { speaker: HE, text: 'I... always... do.', boss: 'calm' },
    PHOTO('Behind... the itch... there is...'),
  ],
};

const WORDS = {
  /** the card over the talk after the fight, before his name */
  card: { now: 'VICTORY', next: 'MUCH BETTER' },
  /** the narrator, at the photograph (storyMemories.ts) */
  hollow: { now: 'Behind the broken rune there was a hollow in the stone. Inside it, wrapped in cloth, lay a single photograph.', next: 'Where it had itched, a hollow. Inside, wrapped in cloth, a photograph.' },
  /** the scene in the list, and what opens it and the photograph (sceneList.ts, storyChapters.ts) */
  scene: { now: 'Stone Idol Golem Falls', next: 'The Thousand-Year Itch' },
  hint: { now: 'Beat the guardian of World 7.', next: 'Meet the guardian of World 7.' },
  /** the next guardian has heard of it (World 8) */
  eighth: { now: 'They say you have beaten seven of us.', next: 'They say you have met seven of us.' },
  /** Pokey's journal (pokeyJournal.ts) */
  journal78: { now: 'Climbed to the top of the temple. Turned to tell Dot the view was good. Told the view instead.', next: 'Climbed to the top of the temple. Turned to tell Dot the view was good. A stone listened. Politely.' },
  journal79: { now: "Fought through the Golem's hall. Everything I've met since home was in there, and they'd all heard of me.", next: 'I walked up and down on him all evening. He says it helped.' },
} as const;

/** what is said: the live words, or with Matt's yes (or `next`: a page that shows him) the new ones */
export const word710 = (k: keyof typeof WORDS, next = MATT_SAID_YES): string => WORDS[k][next ? 'next' : 'now'];
export const golemTalk = (next = MATT_SAID_YES): BossLine[] => GOLEM_TALK[next ? 'next' : 'now'];
