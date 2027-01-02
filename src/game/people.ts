/**
 * The FRIENDS: everybody of the story who speaks or is spoken of, with a page each in the satchel, before the creatures (Matt, 1-1-2027: "all the characters are included now"). The words are W8-PITCH-1's
 * (t-w8-pitch-1 048d2f8ec2, who.json); the pictures are our own paint, like the creatures' (creatureArt.ts). They are met as the story brings them, so the Naturalist medal does not ask for them.
 */
export interface Friend {
  id: string;
  name: string;
  /** the world he is first met in */
  world: number;
  /** the stage after which he is met; `always`: from the first scene on */
  stage: string;
  card: string;
  story: string;
  /** nothing says he is missing before he is met: no card, no shape, no number (the great secret of the story) */
  secret?: true;
}

export const FRIENDS: readonly Friend[] = [
  {
    id: 'pokey', name: "Pokey", world: 1, stage: 'always',
    card: "The slowest sloth in the canopy. He's on his way.",
    story: "He once sat on the same vine for two days, and the squirrels put up a sign. He is never in a hurry and he has never stopped. When it thunders, he holds on with both hands.",
  },
  {
    id: 'meeca', name: "Meeca", world: 1, stage: 'always',
    card: "The Heartbloom's keeper. She drops petals so he can follow.",
    story: "She keeps the flower, the kettle and everybody in line, and if she's told you once, she's told you twice. The General took her before the tea was poured. She has been leaving petals ever since.",
  },
  {
    id: 'dot', name: "Dot", world: 1, stage: 'always',
    card: "A hummingbird with the mail. Late, and sorry about it.",
    story: "Dot carries the letters, talks without breathing in, and has yet to be on time. She is usually saying sorry before she lands. Where a way is shut she goes around, because there's always a seam.",
  },
  {
    id: 'squirrels', name: "The Squirrels", world: 1, stage: '1-1',
    card: "They put up the sign. It still says THE SLOTH.",
    story: "They live under Pokey's old vine. The day he sat on it for two days without moving, they put up a sign with an arrow pointing up. They laughed when he left for the north. Nobody has taken down the sign.",
  },
  {
    id: 'gruntlewick', name: "Gruntlewick", world: 2, stage: '2-1',
    card: "The village crier. He's still on Tuesday's flood warning.",
    story: "Gruntlewick reads the news to the whole village, one word at a time. The flood came and went while he was on the word FLOOD. No one has the heart to tell him, and it would mean waiting until he's done.",
  },
  {
    id: 'mailman', name: "The Mailman", world: 2, stage: '2-1',
    card: "He has one package. It says URGENT on it.",
    story: "He has been taking it to number nine since before the rains started. Dot offered to carry it. He said thank you, and held on tighter. He and Pokey nodded to each other on the path, and it took a while.",
  },
  {
    id: 'grandma', name: "Grandma", world: 3, stage: '3-6',
    card: "She kept the Heartbloom for fifty years. Her things are in ferns.",
    story: "For fifty years the Heartbloom opened for her and for nobody else. Then it was Meeca's turn. The day they took Meeca, Pokey stood alone in the rain and could have sworn he saw an old sloth in a gardening apron.",
  },
  {
    id: 'flicker', name: "Flicker", world: 6, stage: '6-6',
    card: "A firefly. He's just passing, he says.",
    story: "He saw Pokey's name on a tree in the orchids and has been behind him ever since. He says little and lights the next branch. He says he's just passing, too, and his light stutters when he says it.",
  },
  {
    id: 'snail', name: "The Snail", world: 6, stage: '6-10',
    card: "He trained for it.",
    story: "Pokey once sat and watched him win a race. They met again on the steps past the mangrove, where he went by on the left without a nod. He had a schedule. Pokey was proud of him.",
  },
  {
    id: 'quiet_statue', name: "The Statue Who Listens", world: 7, stage: '7-5',
    card: "Ask it the way. It won't interrupt.",
    story: "Pokey asked it the way up through the temple. It said nothing, and he thanked it for not interrupting. It was the longest talk he'd had in days, and he felt better after it.",
  },
  {
    id: 'grandfather', name: "Meeca's Grandpa", world: 10, stage: '10-10', secret: true,
    card: "He has retired.",
    story: "He lost his wife in a storm, and built a fortress so that no one else could be lost. The armor is off now. He wears a rust-colored scarf, puts his feet up at tea, and is learning to knock.",
  },
];

interface Cleared {
  id: string;
  completed: boolean;
}
export const friendMet = (f: Friend, levels: readonly Cleared[]): boolean => f.stage === 'always' || levels.some((l) => l.id === f.stage && l.completed);
/** the ones his book speaks of now: a secret one only once he is met */
export const friendsShown = (levels: readonly Cleared[]): Friend[] => FRIENDS.filter((f) => !f.secret || friendMet(f, levels));
