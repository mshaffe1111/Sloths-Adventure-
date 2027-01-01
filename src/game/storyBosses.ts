/**
 * The ten guardians and the secret one: what they say before the fight (every attempt, so it stays short) and after it. One with an empty
 * `intro` says nothing: his level opens on him (bossSpeaksFirst).
 * Each guardian wears an iron collar with thorns on the inside, the Iron Pact, and each one is a prisoner of a promise that was made in grief.
 * They are met, or fought hard, and forgiven: the more of them Pokey gets past, the more he learns about who put the collars on and why.
 */
import { chapter, type Beat } from './storyDsl.ts';
import type { SceneMood, StoryCue, StoryPanel, StorySting } from './story.ts';

export interface BossLine {
  speaker: string;
  text: string;
  /** Pokey's mood in this picture (defaults: talking when he speaks, calm otherwise, happy after a win) */
  pokey?: string;
  /** the boss in this picture: 'calm' stops the angry pose on a boss line */
  boss?: 'calm' | 'angry';
  cue?: StoryCue;
  intensity?: number;
  sting?: StorySting;
  /** said instead once the player has fallen (the General counts): {N} in words; dropped on a retry's short intro */
  withFalls?: string;
}

export interface BossStory {
  intro: BossLine[];
  defeat: BossLine[];
  /** what the card over his talk after the fight says, where nobody was beaten (else VICTORY). '': his name alone: his own line stood on the card at the end of the level (GuardCard.tsx; the lead, 12-29) */
  won?: string;
  /** and that scene in the list of scenes, and what opens it (else "<his name> Falls", "Beat the guardian ...") */
  scene?: { title: string; hint: string };
  tip: string;
}

export const BOSS_STORIES: Record<number, BossStory> = {
  1: {
    intro: [
      { speaker: 'Venom Fang', text: 'Ssloth. What are you doing on my branch?', boss: 'calm' },
      { speaker: 'Pokey', text: 'I\'m going to get Meeca back.', pokey: 'determined' },
      { speaker: 'Venom Fang', text: 'You\'re going to take her from him? From the General. Up there. I was told to stop anyone who followed her. I pictured a soldier. A hawk, maybe. I did not picture this.', boss: 'calm' },
      { speaker: 'Venom Fang', text: 'You\'ll have to get through me, ssloth. Take all the time you need.' },
      { speaker: 'Pokey', text: 'I usually do.', sting: 'laugh' },
    ],
    defeat: [
      { speaker: 'Venom Fang', text: 'Tied up. By the slowest sloth in the whole rainforest.' },
      { speaker: 'Pokey', text: 'Wait till the neighbors hear.', sting: 'laugh' },
      { speaker: 'Venom Fang', text: 'She thanked me, on the way past. I am not often thanked.', boss: 'calm', cue: 'tender', intensity: 0.4 },
      { speaker: 'Venom Fang', text: 'The king at the river has a crown now. Don\'t laugh.', boss: 'calm' },
      { speaker: 'Pokey', text: 'May I go past now?' },
      { speaker: 'Venom Fang', text: 'Mind the knot, little branch.', boss: 'calm' },
    ],
    // (nobody is beaten: he ties himself; direct/level110.ts, ENG-W6LIGHTS 12-29)
    won: '', // (his line stands on the card at the end of the level: level110.ts KNOT_GUARD)
    scene: { title: 'The Knot', hint: 'Meet the guardian of World 1.' },
    tip: 'He is only so long. Go round him.',
  },
  2: {
    intro: [
      { speaker: 'Crocus Rex', text: 'HALT! You stand on the bank of Crocus Rex, King of the Sunlit Riverbank! The toll is one traveler, and today, my friend, you are it. Wait. You\'re the one following her? You? I\'ve watched logs float past faster than you, and they weren\'t even trying.' },
      { speaker: 'Pokey', text: 'Nice crown.' },
      { speaker: 'Crocus Rex', text: 'Don\'t look at it. It\'s crooked. The little keeper made it for me on the way across, with a soldier on each arm, and it is crooked, and it is staying crooked.', boss: 'calm' },
      { speaker: 'Pokey', text: 'It suits you.' },
      { speaker: 'Crocus Rex', text: 'Does it? No. NO. Nice try. It is a matter of professional pride that I bite something first.' },
    ],
    defeat: [
      { speaker: 'Crocus Rex', text: 'Upside down! I, Crocus Rex, King of the Sunlit Riverbank, upside down in my own river! The village will never let me hear the end of it. They\'ll make a sign!' },
      { speaker: 'Pokey', text: 'They\'re pretty slow. You\'ve got a few years.', sting: 'laugh' },
      { speaker: 'Crocus Rex', text: 'My crown! It is crooked... I like it crooked. Fine. You may have the river. The General need not know. And tell her it was never crooked. Tell her I said so.', boss: 'calm', cue: 'tender', intensity: 0.4 },
      { speaker: 'Pokey', text: 'I\'ll tell her.' },
      { speaker: 'Crocus Rex', text: 'Now go. Before I\'m ordered to be unreasonable.', boss: 'calm' },
    ],
    // (his own line stands on the card at the end of the level: UPSIDE DOWN, direct/level210.ts)
    won: '',
    scene: { title: 'The Ferry', hint: 'Meet the guardian of World 2.' },
    tip: 'Get on his back. Mind his mouth.',
  },
  3: {
    intro: [
      { speaker: 'Shadow Prowler', text: 'Word came down the river that the snake lost to a sloth. I did not believe it. I still do not.', boss: 'calm' },
      { speaker: 'Shadow Prowler', text: 'You will not see me coming, little sloth. I am the dark between the threads. I try to be.', boss: 'calm' },
      { speaker: 'Pokey', text: 'I can wait.' },
      { speaker: 'Shadow Prowler', text: 'Everyone says that. Then they hurry. Everyone hurries. Not one has lasted me past the second hour.', boss: 'calm' },
      { speaker: 'Pokey', text: 'I never learned how to hurry.', pokey: 'determined' },
    ],
    defeat: [
      { speaker: 'Shadow Prowler', text: 'That was not a game. I was resting. I do my resting very fast.', boss: 'calm' },
      { speaker: 'Pokey', text: 'You purred.', sting: 'laugh' },
      { speaker: 'Shadow Prowler', text: 'That was the cave.', boss: 'calm' },
      { speaker: 'Shadow Prowler', text: 'My collar has gone quiet. It is never quiet for long. So listen.', boss: 'calm', cue: 'tender', intensity: 0.3 },
      { speaker: 'Shadow Prowler', text: 'Meeca went north, toward the clouds. The thorns on our necks are called the Iron Pact. Ask the others how it began. I am not permitted to say.', boss: 'calm', cue: 'reveal', intensity: 0.35 },
    ],
    // (nobody beats him: his own line stands on the card at the end of the level, direct/level310.ts)
    won: '',
    scene: { title: 'Only Resting', hint: 'Meet the guardian of World 3.' },
    tip: 'He guards the dark. He cannot leave a light alone.',
  },
  4: {
    intro: [
      { speaker: 'Sky Sovereign', text: 'Nothing climbs my cliffs. State your business, sloth, and keep it short. I was mid-dive.' },
      { speaker: 'Pokey', text: 'I\'m going to get Meeca back.', pokey: 'determined' },
      { speaker: 'Sky Sovereign', text: 'I saw her. She waved. I have orders concerning whatever follows her. You\'re the one who went off the ledge in the gorge. Nothing climbs out of that gorge. How?', boss: 'calm' },
      { speaker: 'Pokey', text: 'Slowly.', sting: 'laugh' },
      { speaker: 'Dot', text: 'He\'s very polite, he gets that from me, I mean he doesn\'t, I\'m a bird, but he gets it from me.' },
      { speaker: 'Sky Sovereign', text: 'The cat says you outwaited him. Cats lie.' },
    ],
    defeat: [
      { speaker: 'Sky Sovereign', text: 'I am never on the ground. The owls will be talking about this for a year.' },
      { speaker: 'Pokey', text: 'I won\'t tell anybody.' },
      { speaker: 'Dot', text: 'I\'m telling everybody.', sting: 'laugh' },
      { speaker: 'Sky Sovereign', text: 'The cat did not lie, then. The cliff is yours. I am relieved, if you must know. Do not repeat that. And I did not cut your ledge. I will not have it said that I did.', boss: 'calm' },
      { speaker: 'Pokey', text: 'I know. I heard who did.' },
      { speaker: 'Sky Sovereign', text: 'Good. Watch the next collar. The General\'s hand is on every one of them, and it does not ask.', boss: 'calm' },
    ],
    // (her own line stands on the card at the end of the level: COME UP ANY TIME., direct/level410.ts)
    won: '',
    scene: { title: 'Who\'s Higher?', hint: 'Meet the guardian of World 4.' },
    tip: 'Below her she dives at you. Above her she can do nothing. Ride her wind up.',
  },
  5: {
    intro: [
      { speaker: 'Tarantula Queen', text: 'Welcome, darling. Do stay awhile. Everyone does. Eventually.', boss: 'calm' },
      { speaker: 'Pokey', text: 'I can\'t stay. My friend\'s in a tower.' },
      { speaker: 'Dot', text: 'There\'s a doily, Pokey. Nothing good has ever had a doily.' },
      { speaker: 'Tarantula Queen', text: 'The eagle sent word a sloth was coming, so I set the table. A week ago. I thought, he\'ll be along any minute, darling. And then I thought, no. No, he won\'t.' }, // (her best manners: not one has come)
      { speaker: 'Pokey', text: 'Sorry I\'m late.', sting: 'laugh' },
    ],
    defeat: [
      { speaker: 'Pokey', text: 'I\'ll send a thank-you note.', sting: 'laugh' },
      { speaker: 'Tarantula Queen', text: 'Don\'t get up. The pot\'s still warm.', boss: 'calm', cue: 'tender', intensity: 0.4 },
      { speaker: 'Tarantula Queen', text: 'The cat told you to ask how it began, didn\'t he?', boss: 'calm' },
      { speaker: 'Tarantula Queen', text: 'I\'ll tell you.', boss: 'calm', cue: 'reveal', intensity: 0.35 },
    ],
    // (nobody beats her: her own line stands on the card at the end of the level, direct/level510.ts)
    won: '',
    scene: { title: 'Table for Two', hint: 'Meet the guardian of World 5.' },
    tip: 'Be where the cup is going.',
  },
  // (6-10: nobody beats him: he wants Pokey's feet for lunch, and gets fruit. The words are W8-PITCH-1's, w6-10-words.md, 12-31; the last line as it always was)
  6: {
    intro: [
      { speaker: 'Marsh Reaver', text: 'Who is walking over my water? It is NOON. It is LUNCH.', boss: 'calm' },
      { speaker: 'Pokey', text: 'I know what time it is. I\'m not waiting.', pokey: 'determined' },
      { speaker: 'Marsh Reaver', text: 'The sloth. I thought you would be taller.', boss: 'calm' },
      { speaker: 'Pokey', text: 'I\'m taller upside down.', sting: 'laugh' },
      { speaker: 'Marsh Reaver', text: 'Hold still, please. I have not eaten yet.', boss: 'calm' },
    ],
    defeat: [
      { speaker: 'Marsh Reaver', text: 'Nobody comes at lunch. I always eat alone.', boss: 'calm' },
      { speaker: 'Pokey', text: 'Is it nicer?' },
      { speaker: 'Marsh Reaver', text: 'It is quieter.', boss: 'calm', cue: 'tender', intensity: 0.35 },
      { speaker: 'Pokey', text: 'Your lunch is getting cold.' },
      { speaker: 'Marsh Reaver', text: 'It is cold now. Hrmph. Go.', boss: 'calm', sting: 'laugh' },
      { speaker: 'Narrator', text: 'When Pokey looked back, the Reaver had left half his lunch on a root, facing the path. He was pretending he hadn\'t.', boss: 'calm', cue: 'tender', intensity: 0.35 },
    ],
    // (his own line stands on the card at the end of the level, direct/level610.ts)
    won: '',
    scene: { title: 'Half a Lunch', hint: 'Meet the guardian of World 6.' },
    tip: 'He pokes up at your feet. Keep a fruit in between.',
  },
  // (7-10: nobody beats him; Pokey finds out what he wants: an itch he has had for a thousand years. So nobody talks as if he had lost, and he says nothing before it: the level opens on him, asleep.
  //  The words are SCOUT-W7's, Matt's yes 12-24; DIRECT-65)
  7: {
    intro: [],
    defeat: [
      { speaker: 'Stone Idol Golem', text: 'In... under... an hour. You are... so... fast.' },
      { speaker: 'Pokey', text: 'Say that again. Slower. I want to enjoy it.', sting: 'laugh' },
      { speaker: 'Stone Idol Golem', text: 'It... is gone. The way up... is open. None... may... pass... quickly.' },
      { speaker: 'Pokey', text: 'Finally. Somebody I can keep up with.' },
      { speaker: 'Stone Idol Golem', text: 'I... have... waited... a thousand... years. For...' },
      { speaker: 'Pokey', text: 'Take your time.' },
      { speaker: 'Stone Idol Golem', text: 'I... always... do.', boss: 'calm' },
      { speaker: 'Stone Idol Golem', text: 'Behind... the itch... there is... a photograph. The General asked me... to keep it... from you. I am... sorry. I do not... think... I should.', boss: 'calm', cue: 'reveal', intensity: 0.35 },
    ],
    won: 'MUCH BETTER',
    scene: { title: 'The Thousand-Year Itch', hint: 'Meet the guardian of World 7.' },
    tip: 'He does what you did, only later. Do it, and be gone.',
  },
  8: {
    intro: [
      { speaker: 'Night-Wing Monarch', text: 'Good evening, little climber. They say you have met seven of us. You took the long way, through the dreams. I hoped you would.', boss: 'calm' },
      { speaker: 'Pokey', text: 'I\'m going to get Meeca back.', pokey: 'determined' },
      { speaker: 'Night-Wing Monarch', text: 'I am told to stop you. I will try to do it softly. You talk in your sleep, you know. I was on the branch above you, writing it down. Then the bird woke you in the middle, and I have been wondering since where the petal was going.', boss: 'calm' },
      { speaker: 'Pokey', text: 'I hope I said something nice.', sting: 'laugh' },
    ],
    defeat: [
      { speaker: 'Night-Wing Monarch', text: 'Hm. I was asked to stop you softly. I am not sure that counts.' },
      { speaker: 'Pokey', text: 'You were very soft about it.', sting: 'laugh' },
      { speaker: 'Night-Wing Monarch', text: 'Will you tell me how it ends? The dream. The bird woke you before the petal got anywhere.', boss: 'calm' },
      { speaker: 'Pokey', text: 'It ends with me getting there.', pokey: 'determined' },
      { speaker: 'Night-Wing Monarch', text: 'Ah. A good ending. The Drake is next. He is bad at visitors. Be patient with the fire.', boss: 'calm' },
    ],
    // (nobody beats her either; the words are the lead's yes, 12-26)
    won: 'GOOD NIGHT',
    scene: { title: 'How the Dream Ends', hint: 'Meet the guardian of World 8.' },
    tip: 'Three nights, three pages. She only wants to stay awake.',
  },
  // (9-10: nobody beats him. He hides behind all he owns, and his first line there is "There is nobody here.": so nobody talks before it, and what he used to say here he says in the level itself (direct/level910.ts).
  //  After it he has his cup, and asks. The words are the game's own; ENG-W5F, 12-30)
  9: {
    intro: [],
    defeat: [
      { speaker: 'Magma Drake', text: 'Will you come back? After. Bring tea. Two cups.', boss: 'calm', cue: 'tender', intensity: 0.4 },
      { speaker: 'Pokey', text: 'Maybe. If you tidy.', sting: 'laugh' },
      { speaker: 'Magma Drake', text: 'Go. Now. Before I say something nice.', boss: 'calm' },
    ],
    won: '',
    scene: { title: 'For Visitors', hint: 'Meet the guardian of World 9.' },
    tip: 'Send them back. Let the last one come.',
  },
  10: {
    intro: [
      {
        speaker: 'General Iron-Claw', text: 'Nine hundred and ninety-nine steps. One more. The General has broken stronger things than a sloth. Still slow, boy.',
        withFalls: 'Nine hundred and ninety-nine steps. One more. {N} falls, boy. {N} times you got up. The General has broken stronger things than a sloth. Still slow, boy.',
      },
      { speaker: 'Pokey', text: 'Still here, sir. I\'ve come for Meeca. Where\'s Dot?', pokey: 'determined', cue: 'resolve', intensity: 0.5 },
      { speaker: 'General Iron-Claw', text: 'I do not know where your bird is, and I find that I mind. You stopped for tea, boy. The General counted.', cue: 'war', intensity: 0.6 },
      { speaker: 'Pokey', text: 'It was very good tea, sir.', pokey: 'determined' },
      { speaker: 'General Iron-Claw', text: 'Slow gets people killed.', cue: 'war', intensity: 0.7 },
      { speaker: 'Pokey', text: 'I know it does, sir. My folks went out in a storm when I was little. The warning came late. Tonight I found out whose.', cue: 'hush', intensity: 0.3 },
      { speaker: 'General Iron-Claw', text: 'Then you know what it costs. I buried her because help was late. Not again.' },
      { speaker: 'Pokey', text: 'I\'ve had a long time to work out who to blame, sir. It was a storm.', pokey: 'determined', cue: 'hush', intensity: 0.25 },
      { speaker: 'General Iron-Claw', text: 'The General does not lose twice.', cue: 'war', intensity: 0.8, sting: 'blow' },
    ],
    defeat: [
      { speaker: 'General Iron-Claw', text: 'You climbed every step. Why did you not turn back?', cue: 'hush', intensity: 0.2 },
      { speaker: 'Pokey', text: 'She was at the top, sir.', pokey: 'tired' },
      { speaker: 'General Iron-Claw', text: 'I left the door open. I told myself it was a trap.', cue: 'sorrow', intensity: 0.3 },
      { speaker: 'Pokey', text: 'It was a good door, sir. It fit.', pokey: 'tired' },
    ],
    tip: 'Iron-Claw has no single weak point. The glow shows where his last move left him bare. Hit the glow.',
  },
};

/** the guardians one has just met in their own colours: the wash made the Drake brown and the blue cat gray (the lead, 12-30: a child must see it is the same one) */
const CLEAR = new Set([3, 6, 9]);
const BOSS_MOODS: Record<number, SceneMood> = { 3: 'glow', 6: 'dusk', 8: 'night', 9: 'dusk', 10: 'storm' };
/** Dot travels with Pokey in every world except the ones where she has gone to find a way in (6 and 7) and the last, where she is lost in the thorns */
const DOT_WITH = new Set([1, 2, 3, 4, 5, 8, 9]);
/** Flicker is with him from the mangrove on (he arrives as Dot leaves, halfway through World 6) */
const FLICKER_WITH = new Set([6, 7, 8, 9, 10]);

/**
 * A long intro is played whole only the first time: on a retry, just its first lines, then the fight (lead, 2026-10-29: the General's
 * nine-line argument plays once; after that, his first line and Pokey's answer).
 */
export const RETRY_INTRO_LINES: Partial<Record<number, number>> = { 10: 2 };

/** whether a guardian's level has a scene before it, and the card after that: one who says nothing is met in the level itself */
export const bossSpeaksFirst = (lvl: { worldIndex?: number; secret?: unknown }): boolean => !!lvl.secret || (BOSS_STORIES[lvl.worldIndex ?? 1]?.intro.length ?? 1) > 0;

/**
 * The cutscene panels for a boss encounter (before the fight) or its defeat (after).
 * The boss stands on the right, angry while it talks before a fight and dizzy after; Pokey on the left, calm until he speaks.
 * `retry`: the player has seen this intro before (RETRY_INTRO_LINES).
 */
export function bossPanels(world: number, kind: 'intro' | 'defeat', bossName: string, retry = false): StoryPanel[] {
  const story = BOSS_STORIES[world] ?? BOSS_STORIES[1];
  const short = kind === 'intro' && retry ? RETRY_INTRO_LINES[world] : undefined;
  const lines = kind === 'intro' ? (short ? story.intro.slice(0, short) : story.intro) : story.defeat;
  const bossSpeaker = lines.find((l) => l.speaker !== 'Pokey' && l.speaker !== 'Dot')?.speaker ?? bossName;
  const beats: Beat[] = lines.map((line, i) => {
    const bossTalks = line.speaker === bossSpeaker;
    const angry = kind === 'intro' && bossTalks && line.boss !== 'calm' || line.boss === 'angry';
    const pokey = line.pokey ?? (line.speaker === 'Pokey' ? (kind === 'defeat' ? 'happy' : 'talk') : 'idle');
    const dot = (DOT_WITH.has(world) ? (world === 4 && kind === 'intro' ? ' D@.4^.25*.85' /* (over the eagle's wing, not behind it, upright: ART-W6) */ : ' D@.44^.38*.85') : '') + (FLICKER_WITH.has(world) ? ' FL@.43^.57*.8>' /* (not before Pokey's mouth, upright: ENG-W5F for 9-10, the lead for all, 12-30) */ : '');
    // (the cat of 3-10: smaller, so that all of him is in an upright picture and Dot is over neither; after his level as he is, catSmall.ts)
    // (the Monarch: before 8-10 he has only ever seen her shadow; after it nobody was beaten, she stands there as she is)
    const boss = world === 2 && kind === 'defeat' ? 'B2#@.67*.74<' /* (on his back, all four feet up: smaller, or an upright phone cut him off; ART-W6) */ : world === 8 ? `B8${kind === 'intro' ? '~' : '&'}@.6*.8<` : /* (the Drake with his cup: smaller, all of him in an upright picture; ENG-W5F) */ world === 3 ? `B3${kind === 'defeat' ? '#' : ''}@.66*.72<` : world === 9 ? `B9${kind === 'defeat' ? '#' : ''}@.66*.78<` : /* (6-10: his head out of the water, rings round it; and after it in his one chair, his lunch before him; reaverSmall.ts) */ world === 6 ? (kind === 'intro' ? 'B6!@.67<' : 'B6#@.7*.86<') : `B${world}${angry ? '!' : ''}${kind === 'defeat' ? '#' : ''}@.72<`;
    // (nobody has broken the Golem: after his fight he sits there, big and whole, behind Pokey, and looks at who speaks; 7-10, DIRECT-65)
    const giant = world === 7 && kind === 'defeat' ? `GI:${!bossTalks ? 'listens' : line.cue === 'reveal' ? 'shows' : line.boss === 'calm' ? 'happy' : 'talks'}@.54 ` : '';
    const b: Beat = { s: line.speaker, t: line.text, c: giant ? `${giant}P:${pokey}@.23 FL@.4^.5*.8>` : /* (after the General Pokey stands before the ruins he lies in: upright they lay over Pokey's face; ART-W6) */ world === 10 && kind === 'defeat' ? `${boss} P:${pokey}@.24${dot}` : `P:${pokey}@.24${world === 6 ? '|' : ''}${dot} ${boss}` }; // (6-10: both talks are on the open water; he stands on a little raft)
    if (line.cue) b.cue = line.cue;
    if (line.intensity !== undefined) b.i = line.intensity;
    if (line.sting) b.sting = line.sting;
    if (line.withFalls && !short) b.withFalls = line.withFalls;
    if (kind === 'intro' && i === lines.length - 1) b.tip = story.tip;
    return b;
  });
  return chapter(
    {
      name: [kind === 'intro' ? 'BOSS' : story.won ?? 'VICTORY', bossName.toUpperCase()].filter(Boolean).join(' · '),
      w: world,
      m: BOSS_MOODS[world] ?? 'day',
      base: { particles: world === 9 ? 'embers' : world === 10 ? 'rain' : 'sparkles', ...(CLEAR.has(world) && { clear: true as const }), ...(world === 6 && { plate: 'w6-noon' }) },
    },
    beats,
  );
}

/** The secret guardian, bound by thorns (S-1). Freed, he is himself again. */
/** the talk after a guardian's fight (App.tsx `boss_defeat`): his world's, or Thornbark's */
export const talkAfter = (l: { secret?: string; worldIndex: number }, bossName: string): StoryPanel[] => (l.secret ? thornbarkPanels('defeat') : bossPanels(l.worldIndex, 'defeat', bossName));
export function thornbarkPanels(kind: 'intro' | 'defeat'): StoryPanel[] {
  const intro: BossLine[] = [
    { speaker: 'Thornbark', text: 'Leave my hollow, little sloth. The thorns do not like visitors. Today, neither do I.' },
    { speaker: 'Pokey', text: 'Meeca\'s grandma told me about you. The thorns did this, didn\'t they?' },
    { speaker: 'Thornbark', text: 'I would not kneel. The others did. So the thorns came to teach me how.', boss: 'calm' },
    { speaker: 'Thornbark', text: 'I cannot hold them much longer. Run. Please.' },
  ];
  const defeat: BossLine[] = [
    { speaker: 'Thornbark', text: 'They are gone. I can hear myself think. It is very loud in here.' },
    { speaker: 'Thornbark', text: 'A sloth. They sent a sloth? No. Nobody sent you.' },
    { speaker: 'Pokey', text: 'I didn\'t beat them. I just kept coming back until they got tired of me.' },
    { speaker: 'Pokey', text: 'You were right, you know. Not to kneel.' },
    { speaker: 'Thornbark', text: 'I have not heard that since the Pact. The keeper before her sat beside me through the long afternoons, humming. We sat so still that the roots grew over my feet. Your Meeca hums the same song. Tell her an old sloth is listening.' },
    { speaker: 'Thornbark', text: 'Take this Thorn Heart. Go and bring your Meeca home.' },
  ];
  const lines = kind === 'intro' ? intro : defeat;
  const beats: Beat[] = lines.map((line, i) => {
    const talks = line.speaker === 'Thornbark';
    const angry = kind === 'intro' && talks && line.boss !== 'calm';
    const pokey = line.speaker === 'Pokey' ? (kind === 'defeat' ? 'happy' : 'talk') : 'idle';
    const b: Beat = { s: line.speaker, t: line.text, c: `P:${pokey}@.24 T${angry ? '!' : ''}${kind === 'defeat' ? '#' : ''}@.66<` }; // (his whole back in the picture, upright too. And no tip under "Run. Please.": the card right after says it, and Pokey as it begins; DIRECT-63 heard it four times)
    return b;
  });
  return chapter(
    { name: /* (freed, his line has just stood on the card over the last picture: here his name alone) */ kind === 'intro' ? 'THE HOLLOW · THORNBARK' : 'THORNBARK', w: 7, m: 'night', base: { particles: 'sparkles', clear: true /* (his level is in broad daylight, and he is brown there) */ } },
    beats,
  );
}
