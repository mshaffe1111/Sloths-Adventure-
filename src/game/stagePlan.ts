/**
 * stagePlan — what each world's ten stages are, from the story (the Sloths Stage Plan doc, approved 2026-10-23).
 *
 * Every world used to run the same nine missions in the same order. Now each world leans on the way of moving its chapter calls for
 * (World 4 climbs up from the broken ledge, World 6 swings over the black water, World 10 is the thousand steps) and its stages carry
 * the chapter's own names. Stage 10 is always the guardian. Stage 5 is followed by the halfway scene (storyWorlds WORLD_MID).
 *
 * Constraints the lineups keep (the generator and the skills rely on them):
 *   - 1-3 is a stage of World 1 that teaches the rope on clearing it (skills.ts), and 1-4 may need the rope;
 *   - no Vine Swing before mission 4 (the swing piece unlocks there, stageGenerator UNLOCK);
 *   - 7-7 holds the secret gate (secret.ts), laid by its own file.
 */
import type { ObjectiveType } from './types.ts';
import { W7_NAMES } from './w7Names.ts';

export interface StageSpec {
  type: Exclude<ObjectiveType, 'boss_lair'>;
  /** the stage's story name, shown on the map and the stage card */
  name: string;
  /**
   * the line under it. Unset = the mission's usual description. {n} is `goal`, and only a stage that holds the same count on every
   * layout roll names one (UI-22: the plan's guesses read "Free 3" where 2-3 holds 5); the HUD's goal card gives the exact count
   */
  desc?: string;
  /** the count {n} names: what the engine's goal is on every roll (stagePlanGoals.test.ts checks it) */
  goal?: number;
  /** the goal's count AS DESIGNED (R-165.336, BUILD-25 11-20: 2-5.md lays 7 snappers and asks 6): it IS the stage's targetCount (worldsData.ts),
   *  and gen2 lays the stage's own sockets' animals, never a top-up to the goal + 2 (pipeline.ts fightsForGoal; LevelConfig.countSet).
   *  Unset, the mission's formula and its top-up */
  count?: number;
  /** which way the route leads when it is not the mission's usual way (a climb goes up, the rest right): 4-7 goes down the cliff */
  travel?: import('./stageKit.types.ts').Travel;
  /** false: nobody says a wayside line there, on the way or when he is hurt (wayside.ts waysideApplies; the lead, 12-23, for 6-4) */
  asides?: false;
  /** the stage's own pictures for what it gathers (pickupSprites.ts names, src/assets/pickups): `find` its golden find, `petal` Meeca's
   *  petals; unset, the world's usual. Data, read by the draw through stageLooks: no draw line names a stage */
  looks?: { find?: string; petal?: string };
  /** a stage whose goal is ALSO a share of what it holds, though its mission is another (1-6's vine run: "Swing after her, and gather her
   *  petals"): 'petals' counts Meeca's petals as a harvest does (goals.ts goalCountsPetals: the share, the sealed exit, the counter).
   *  Unset, the mission's own goal. Data: no engine line names a stage */
  gathers?: 'petals';
  /** what he is here to do where nothing is counted, for the goal card ("This stage: find what Dot left you"). Unset, the words of its kind (goalInfo.ts DIST) */
  end?: string;
  /** no clock behind it: the third star is not for a run (rules.ts calculateLevelStars) but for what the level itself can give, which its piece says (StagePiece.star); no piece says so: for hearts and
   *  lives alone. For a level that is quiet or slow on purpose (the lead, 12-25) */
  untimed?: true;
  /** no trail in the HUD (types.ts LevelConfig.noTrail) */
  noTrail?: true;
  /** its own word and small picture on the map (types.ts LevelConfig.map). Unset, those of its kind */
  map?: import('./types.ts').MapWord;
}

const S = (type: StageSpec['type'], name: string, desc?: string, goal?: number): StageSpec => ({ type, name, desc, goal });

/** WORLD 8 ON THE MAP, 8-1 to 8-9 (the lead, 12-25): nothing in it is a sprint. A word is true of the level laid by hand (it has an `end` of its own), so the old 8-5 and 8-9 keep the word of their kind till theirs come (REL-52, 12-26) */
const W8_MAP: ReadonlyArray<import('./types.ts').MapWord> = [
  { word: 'Last light', icon: 'leaf' }, { word: 'Dreaming', icon: 'flower' }, { word: 'Catch me', icon: 'paw' },
  { word: 'Small lights', icon: 'sparkle' }, { word: 'Moth ride', icon: 'glide' }, { word: 'Long glide', icon: 'glide' },
  { word: 'Bedtime', icon: 'home' }, { word: 'Lullaby', icon: 'moon' }, { word: 'Quiet walk', icon: 'fern' },
];

/** ... and World 9's, for the levels laid by hand so far, by stage */
const W9_MAP: Readonly<Record<number, import('./types.ts').MapWord>> = { 1: { word: 'Pepper Air', icon: 'shake' }, 2: { word: 'Hole by hole', icon: 'ascent' }, 3: { word: 'Over or under', icon: 'leaf' }, 4: { word: 'Lamplight', icon: 'sparkle' }, 5: { word: 'Red and black', icon: 'paw' }, 6: { word: 'Muddy coat', icon: 'shield' }, 7: { word: 'Bent trees', icon: 'glide' }, 8: { word: 'Loose thread', icon: 'liana' }, 9: { word: 'Full hands', icon: 'key' } };

/** stages 1-9 of each world (the tenth is the guardian's lair) */
export const STAGE_PLAN: Record<number, StageSpec[]> = {
  // ACT I · THE TRAIL
  1: [
    S('sprint', 'Into the Canopy', 'Run the high branches of the kapok trees and reach the shrine.'),
    S('harvest', 'The Petal Trail', 'Meeca left a trail of petals. Follow it and gather them.'),
    // (the story keeper's line, 11-12 2:10 PM, naming the goal exactly, every vine: it is gen2/worlds/w1Arc13.ts MISSION_13, held equal by
    //  library13.test.ts)
    S('purge', 'Branch Snakes', 'Shake every vine, and off the snakes glide.'),
    S('ascent', 'Up the Kapok', 'Climb the giant kapok to the very top.'),
    // (the story keeper's line, approved by Matt 11-12 10:20 PM ET: the goal is HER MARKS, gen2/worlds/w1Arc15.ts MISSION_15, held equal by
    //  tools/engine/library15.test.ts; the count is the check's floor, the goal a share of the marks laid, goals.ts)
    // (her petals FOLDED, "She's making them last", and the golden find a guarana bunch: ART's pieces for 1-5, the inventory's
    //  hf1113/petal-folded and hf1113/guarana-golden)
    { ...S('relic_hunt', 'Where She Walked', 'She marked the way they took her. Follow her marks.', 8), looks: { find: 'guarana-golden', petal: 'petal-folded' } },
    // (the story keeper's line, t-keeper-16@387aeb2b8 reference/story/lines-1-6.md: gen2/worlds/w1Arc16.ts MISSION_16, held equal by
    //  w1Arc16.test.ts)
    { ...S('vine_runner', 'First Lianas', 'They took her over the gorge. Swing after her, and gather her petals.'), gathers: 'petals' },
    // (the story keeper's line, t-keeper-17@a8dd2409 reference/story/lines-1-7.md: gen2/worlds/w1Arc17.ts MISSION_17, held equal by
    //  w1Arc17.test.ts; new replaces old, the crouch line "Duck under the leaves" is gone)
    S('stealth', 'A Very Good Bush', 'An eagle is watching. Hide in the green like Dot did, and collect her petals.'),
    // (the story keeper's line 7, reference/story/lines-1-8.md (t-story@2e40e6a3): gen2/worlds/w1Arc18.ts MISSION_18, held equal by
    //  w1Arc18.test.ts; sprint, so its exit never locks (no gathers): the petals are score and medals only, the keeper's ruling)
    S('sprint', 'The Long Branch', 'Race the long branch before it gives way, and gather her petals.'),
    // (1-9 rolls on gen2 from 11-18 (BUILD-19, w1Arc19.ts): its goal is petals (1-9.md "Goal"; goals.ts goalCountsPetals), its kind kept;
    //  the story keeper's mission line (h), reference/story/lines-1-9.md: w1Arc19.ts MISSION_19, held equal by w1Arc19.test.ts)
    { ...S('gauntlet', "The Boa's Branches", 'Boas snap at anything that moves. Outsmart them, and collect her petals.'), gathers: 'petals' },
  ],
  2: [
    S('sprint', 'Down to the River', 'Hop the drifting logs down to the riverbank village.'),
    // (the river king's crown is water hyacinths, not Meeca's pink trail petals (FIX-22, lines-2-2.md fault 1): ART-22P's painted lavender
    //  hyacinth petal, the inventory's hf22p/petal-hyacinth)
    { ...S('harvest', 'Petals for the Crown', 'The river king wants admiring. Gather flowers for his crown.'), looks: { petal: 'petal-hyacinth' } },
    // (the story keeper's line 8, reference/story/lines-2-3.md (t-keeper-23-29@e5f754d8): gen2/worlds/w2Arc23.ts MISSION_23, held equal by
    //  w2Arc23.test.ts; no {n}: Normal 5, Easy 3, the HUD's card gives the count)
    S('rescue', 'Stuck in the Reeds', 'Free the little ones and walk them home, past the heron.', 5),
    // (the story keeper's line 6, reference/story/lines-2-4.md (t-keeper-24@fa3b0930): gen2/worlds/w2Arc24.ts MISSION_24, held equal by
    //  w2Arc24.test.ts; vine_runner, so its exit never locks (the keeper's conflict 4))
    S('vine_runner', 'Over the Water', 'Vines to logs, logs to vines. Cross the river to the jetty.'),
    // (the story keeper's line 7, reference/story/lines-2-5.md (t-keeper-25@a7ad4455): gen2/worlds/w2Arc25.ts MISSION_25, held equal by
    //  w2Arc25.test.ts; its goal the design's (2-5.md "Goal", every snapper laid but one: GOAL_25, R-165.336), no top-up)
    { ...S('purge', 'River Snappers', 'The stones bite on four. Hop across and send the snappers home.'), count: 8 },
    // (the story keeper's line 7, reference/story/lines-2-6.md (t-keeper-26@19f90520b): gen2/worlds/w2Arc26.ts MISSION_26, held equal by
    //  w2Arc26.test.ts; an ascent counts nothing)
    S('ascent', 'Up the Bank Houses', "Ride the village's water wheels up to the top of the bank."),
    S('sprint', "The Mailman's Route", 'Carry the post up the mill-race, then race the mail boat home.'),
    S('rescue', 'Before the Water Rises', 'Free more little ones before the water rises.'),
    // (the story keeper's mission, reference/story/lines-2-9.md (t-keeper-23-29): gen2/worlds/w2Arc29.ts MISSION_29; its goal the
    //  design's (GOAL_29: 7 seated, chase off 5; the lead's ruling A on BUILD-29-b), no top-up)
    { ...S('gauntlet', "The River King's Court", "Dance to the king's drum, chase off his snappers, reach the shrine."), count: 5 },
  ],
  3: [
    { ...S('sprint', 'Into the Grotto', 'Stand still, and the glowworms show the way down.'), travel: 'down' },
    S('stealth', 'Glowworm Path', 'Prowlers never look up. Hang high, and stay out of the light.'),
    S('stealth', 'Footprints in a Circle', 'Something huge is walking in the dark. Follow its footprints.'),
    S('sprint', 'The Humming Glowworms', 'Stand still and listen. Then creep along to the hum.'),
    S('stealth', 'Sleeping Vines', 'The old thorn vines are asleep. Do not wake them.'),
    // (3-6 is a direct level (direct/level36.ts): its goal is the two fern doors' things, so the exit is never locked once he is through
    //  them (the lead's ruling A, DIRECT-36 1:53 PM; the board's 3-6.md "the exit is never locked"); the end card still counts all five)
    { ...S('relic_hunt', "Grandma's Things", "Dot hid Grandma's things in the ferns. Find {n} of them.", 2), count: 2 },
    // (3-7 is a direct level (direct/level37.ts): a loop round a hub to the hidden door, no count)
    S('sprint', 'The Hidden Door', 'Follow the hum. The way on is the long way round.'),
    // (3-8 is a direct level (direct/level38.ts): the glow-bead, thrown up and followed)
    S('sprint', 'Throw the Light', 'Throw the glow-bead up. Then follow the light.'),
    // (3-9 is a direct level (direct/level39.ts): every creature wants something, and Pokey gives it with one of his own moves)
    S('sprint', 'Everyone Who Hurried', 'Every creature here wants something. Find out what, and help.'),
  ],
  // ACT II · THE COST
  4: [
    // (4-1 is a direct level (direct/level41.ts): the climb out of the gorge, Dot on his claw, the story on the ledges)
    S('ascent', 'Out of the Gorge', 'The ledge fell away. Climb back up out of the mist.'),
    S('sprint', 'First Glide', 'Open your leaf and drift across the falls to the shrine.'),
    // (4-3 is a direct level (direct/level43.ts): the ferns only unroll into a bridge while you stand still)
    S('sprint', 'Not in a Hurry', 'Take your time: the ferns grow for anyone who waits.'),
    // (4-4 is a direct level (direct/level44.ts): no ground, only the soldiers' lines in the storm)
    S('vine_runner', 'Both Hands', 'No ground below. Just the soldiers\' ropes, and the storm.'),
    // (4-5 is a direct level (direct/level45.ts): the soldiers' rope nets at the falls, Pokey and Dot taking turns)
    S('ascent', 'Together', 'Rope nets across the falls. Climb them together.'),
    // (4-6 is a direct level (direct/level46.ts): the giant eagle dives down her falls for fish, and he rides the wind she leaves up)
    S('ascent', 'Mid-Dive', 'Her falls, the tallest. Ride the wind she leaves.'),
    // (4-7 is a direct level (direct/level47.ts): wet moss all the way down, the speed from the ground)
    S('sprint', 'Off the Edge', 'Wet moss all the way down. The mountain does the running.'),
    // (4-8 is a direct level (direct/level48.ts): her cliff climbed floor by floor past the General's lookouts. Its goal is the shrine at
    //  the top: nobody to free on it now (a 'rescue' locks the exit behind freed animals), and its time is in the gatekeepers' waits, which
    //  the climb model (climbTime.ts, every World 3-4 'ascent') does not read)
    S('sprint', 'Her Cliff, Floor by Floor', 'Her cliff, five floors. A lookout on every one.'),
    // (4-9 is a direct level (direct/level49.ts): her spire turns as he climbs round it. Its goal is her door at the top, as 4-7's and 4-8's
    //  direct rows: no count (the old gauntlet's guards went with the old stage), and its time is in the spire's turns, which the climb
    //  model (climbTime.ts, every World 3-4 'ascent') does not read)
    S('sprint', 'Nothing Climbs My Cliffs', 'Her spire turns as you climb. Round and round, up to her door.'),
  ],
  5: [
    // (5-1 is a direct level (direct/level51.ts): a stroll over bark, soft things beside the way; the shrine alone opens its exit)
    S('sprint', "Don't Sit", 'Meeca cut a rule in the bark. Stroll on, and mind the cushions.'),
    // (5-2 is a direct level (direct/level52.ts): the polite chairs that creep up behind him; the shrine alone opens its exit)
    S('sprint', 'Manners', "The chairs have lovely manners. Don't turn your back on them."),
    // (5-3 is a direct level (direct/level53.ts): a feast at bug size; the shrine alone opens its exit)
    S('sprint', 'Not One Crumb', 'The feast is as big as a forest. Not one crumb.'),
    // (5-4 is a direct level (direct/level54.ts): leaves that open in a tune; the shrine alone opens its exit)
    S('sprint', 'The Leaf Song', 'The web has a tune in it. Listen, then walk.'),
    // (5-5 is a direct level (direct/level55.ts): the golden orchid posts; the shrine alone opens its exit)
    S('sprint', 'The Golden Dare', 'Gold orchids on the resting places. Take one if you dare.'),
    // (5-6 is a direct level (direct/level56.ts): the tables and the butlers; the shrine alone opens its exit)
    S('sprint', 'No Tea, Thank You', "Nobody can offer you tea if you're under the table."),
    // (5-7 is a direct level (direct/level57.ts): one big tree, three ways up at every storey; the road leads up)
    S('ascent', 'Just for a Minute', 'One big tree, and everyone in it is asleep. Climb quietly.'),
    S('sprint', 'Where She Stopped', 'The prettiest valley on the road. Keep walking.'),
    // (5-9 is a direct level (direct/level59.ts): one-screen rooms up the parlour stairs; no count, the shrine alone opens its exit)
    S('sprint', 'Table for One', "Five courses. Don't touch any of them."),
  ],
  6: [
    // (6-1 is a direct level (direct/level61.ts): the floor breaks, and the water is clear; the shrine alone opens its exit)
    S('sprint', 'The Root Maze', "Swim where it's clear. Hop where it's gray."),
    // (6-2 is a direct level (direct/level62.ts): somebody hungry under the roots; the shrine alone opens its exit)
    S('sprint', 'Flat Water', 'Feed him, or hang on.'),
    // (6-3 is a direct level (direct/level63.ts): the neighbours' backs and the slow stampede; the shrine alone opens its exit)
    S('sprint', 'Root to Root', 'Everyone here is a stepping stone. Say thank you.'),
    // (6-4 is a direct level (direct/level64.ts): out along the sea floor, home over the top; its door stands over the start, so the road leads up. When he is hurt nobody speaks: the lead, 12-23)
    { ...S('sprint', 'Low Tide', 'The door is up there. The sea is out.'), travel: 'up', asides: false },
    // (6-5 is a direct level (direct/level65.ts): two in one basket; the shrine alone opens its exit)
    S('sprint', 'The Spear', 'Keep up with Dot.'),
    S('sprint', 'Lights in the Roots', 'The roots go dark. Flicker doesn\'t.'),
    { ...S('vine_runner', 'The Old Mill', 'Three wheels. Find what Dot left you.'), end: 'find what Dot left you' },
    S('ascent', 'Stilt Climb', 'Climb the stilt roots up out of the swamp.'),
    // (6-9 is a direct level (direct/level69.ts): the shrine alone opens its exit)
    S('sprint', 'Everybody Was There', 'Hang on. Let the light in.'),
  ],
  7: [
    // (World 7 is direct levels: direct/world7.ts. Nothing is counted in it; what they were played with as toys, 12-24)
    // (7-1's door is back over the climb)
    { ...S('sprint', 'The Open Door', 'The temple door stands open. Go in.'), travel: 'up', end: 'the temple door stands open. Go\u00a0in.' },
    S('ascent', W7_NAMES.two, "Climb the old wall. Don't get comfortable."),
    { ...S('sprint', 'The Hollow Crowns', 'Give everybody back their chair.'), end: 'give everybody back\u00a0their\u00a0chair' },
    // (it goes down first: the card does not tell the joke before the floor does)
    { ...S('sprint', 'The Way Up', 'Climb up through the temple. Nobody here will tell you the way.'), travel: 'down', end: 'find the way\u00a0up' },
    { ...S('sprint', 'Stone Sentries', 'Find out who is awake.'), end: 'find out who is\u00a0awake' },
    { ...S('sprint', 'Falling Floors', 'Dig your way down. The floors are old.'), end: 'dig your own way\u00a0down' },
    // (the Thorn Gate stands in it: secret.ts, Beat.thornGate)
    { ...S('sprint', W7_NAMES.seven, 'Somebody small is a long way from home.'), end: 'somebody small is a\u00a0long way from\u00a0home' },
    S('ascent', W7_NAMES.eight, 'Climb the tower. He takes the other side.'),
    { ...S('sprint', "The Golem's Hall", 'Get all four of you through the hall.'), travel: 'stay', end: 'all four through the\u00a0hall' },
  ],
  // ACT III · THE IRON ROAD
  8: ([
    // (8-1 is a direct level (direct/level81.ts): the hill's shadow comes after him, and the great leaves fold in it; the shrine alone opens its exit)
    { ...S('sprint', 'As the Light Goes', 'The sun is going down. Stay in what is left of it.'), end: 'stay in the sun', untimed: true },
    // (8-2 is a direct level (direct/level82.ts): two worlds on one tree; nothing is counted. The words: the lead's pick, 12-25)
    { ...S('sprint', 'Night Blooms', 'Hold on to a flower. Then let go.'), end: 'wake up by the\u00a0door', untimed: true },
    // (direct/level83.ts: the night monkeys play catch with him; its third star: he let no little one fall, BabiesPiece.star)
    { ...S('vine_runner', 'Long Swings', 'Let the night monkeys throw you across.'), end: 'let the monkeys throw\u00a0you', untimed: true },
    // (8-4 is a direct level (direct/level84.ts), out and home again; its words and its star the lead's, 12-25)
    { ...S('sprint', 'Lights Out', "A jar of lights, and it's past their bedtime."), travel: 'stay', end: 'take the lights home\u00a0to\u00a0bed', untimed: true },
    // (direct/level85.ts: one offended moth all through; its third star is the four petals only she brings him to, OneMothPiece.star)
    { ...S('vine_runner', 'Next Branch', "Grab on to the moth. She won't like it."), end: 'cross by moth', untimed: true },
    { ...S('stealth', 'Glide by Moonlight', "Don't wake anybody."), end: "don't wake anybody", untimed: true }, // (its third star: nobody woken, SwoopPiece.star)
    // (direct/level87.ts: it ends by itself, when Dot is in bed with the seven)
    { ...S('stealth', 'The Tallest Tree', 'Get the little sleepwalkers home to bed.'), travel: 'stay', end: 'get them to\u00a0bed', untimed: true, noTrail: true, asides: false },
    // (8-8 is a direct level, direct/level88.ts: three trees put to bed, and it ends by itself when he sleeps; its third star is for the petals that hop out of the beds)
    { ...S('stealth', 'Light Sleepers', 'The whole tree is up. Put them all to bed.'), untimed: true, travel: 'stay', end: 'put the whole tree to\u00a0bed' },
    // (8-9 is a direct level, direct/level89.ts: the shrine opens when all three are home; its third star is for Dot's sleep, WoodVoicePiece.star)
    { ...S('stealth', "Monarch's Wood", "Through the Monarch's wood. Don't wake Dot."), end: "don't wake\u00a0Dot", untimed: true, travel: 'right', asides: false },
  ] as StageSpec[]).map((q, i): StageSpec => ({ ...q, ...(q.end ? { map: W8_MAP[i] } : {}) })),
  9: ([
    // (a direct level, direct/level91.ts; its words the lead's, 12-28. No clock: one of its lessons is to wait)
    { ...S('sprint', 'Pepper Air', 'The ground burns. Bounce from shade to shade.'), end: 'bounce to the\u00a0pool', untimed: true, travel: 'right', asides: false },
    // (9-2 is a direct level (direct/level92.ts): a climb of its own rules, no rolled ascent; the shrine alone opens its exit. Its words the lead's, 12-28, WORDS_92)
    { ...S('sprint', 'Rising Heat', 'Break the pale floor, climb through. The heat follows up every\u00a0hole.'), travel: 'up', end: 'up, hole by\u00a0hole' },
    // (9-3 is a direct level (direct/level93.ts): a tap flips him over a branch or under it; two rides on somebody. Its words the lead's, 12-28)
    { ...S('sprint', 'Ember Canopy', 'The branches glow from inside. Tap over the fire, or under it.'), end: 'over the fire, or under\u00a0it', untimed: true },
    // (9-4 is a direct level (direct/level94.ts): he makes them throw the fire that lights his way; its third star: a flower out of each of the seven lanterns, LampRoadPiece.star. Its words the lead's, 12-27)
    { ...S('sprint', "The Drake's Doorstep", 'Low one, hop. High one, duck.'), end: 'light your own way to the\u00a0door', untimed: true },
    // (9-5 and 9-7 changed places: the lead, 12-23. 9-5 is a direct level (direct/level95.ts): he turns a tower black, step by step, and it ends by itself beside who came after him)
    { ...S('sprint', 'Lava Steps', 'Red turns black, black turns red. Climb the tower over the lava.'), travel: 'up', end: 'turn the tower\u00a0black', untimed: true, asides: false },
    // (9-6 is a direct level (direct/level96.ts): whoever has his mud sleeps, and is a step. Its words the writers', 12-29)
    { ...S('sprint', 'Ash Fields', 'The ground is hot, and so are they. Bring everybody some mud.'), travel: 'right', end: 'cool everybody\u00a0down', untimed: true },
    // (9-7 is a direct level (direct/level97.ts): trees throw him up a mountain that is asleep, and it ends by itself in the mountain's last mouth. No clock: its lesson is to wait. Its words the lead's, 12-29)
    { ...S('sprint', 'Vent Riding', 'Bend the tree. Wait for the mountain to breathe. Let go.'), end: 'fly up, tree by\u00a0tree', untimed: true, travel: 'right', asides: false },
    { ...S('sprint', "Pell's Thread", 'One loose thread goes into the old tower. Follow it up.'), travel: 'up', end: 'follow the thread\u00a0up' },
    // (9-9 is a direct level (direct/level99.ts): a thing in each hand, and he knocks; no fight, nothing is counted. Its words the lead's, 12-29)
    { ...S('sprint', "The Drake's Hoard", 'Two hands, three things, and a door that wants all three.'), end: 'find the last\u00a0door', untimed: true },
  ] as StageSpec[]).map((q, i): StageSpec => ({ ...q, ...(W9_MAP[i + 1] ? { map: W9_MAP[i + 1] } : {}) })),
  10: [
    S('sprint', 'The Door Made for Him', 'Go through the door in the netting. It is exactly your width.'),
    S('ascent', 'The Thousand Steps', 'Climb the thousand steps toward the fortress.'),
    S('stealth', 'Thunder', 'Hold on through the storm and stay out of sight.'),
    S('ascent', 'Holding On', 'Keep climbing. Hold on when the thunder comes.'),
    S('ascent', 'Halfway Up', 'Climb halfway up the mountain. Listen.'),
    S('vine_runner', 'The Iron Netting', 'Swing along the iron netting.'),
    S('purge', 'The Walls', 'Clear the guards off the walls.'),
    S('ascent', 'The Last Steps', 'The last of the thousand steps.'),
    S('gauntlet', 'The Fortress Gate', 'Fight through the fortress gate and reach the shrine.'),
  ],
};

/** the plan for one stage (1-9), or null for the guardian's lair and anything out of range */
export function stageSpec(world: number, mini: number): StageSpec | null {
  return STAGE_PLAN[world]?.[mini - 1] ?? null;
}

/** World 1's harvests gather Meeca's petals, not flowers */
/** Meeca's petal is every stage's pickup (petals.ts, Matt 2026-10-29), but World 8's harvests: their night blooms are the goal's own */
/** a stage's own pictures for its pickups (StageSpec.looks), or an empty set: the world's usual */
export const stageLooks = (world: number, mini: number): NonNullable<StageSpec['looks']> => stageSpec(world, mini)?.looks ?? {};
export const isPetalStage = (world: number, mini: number) => !(world === 8 && stageSpec(world, mini)?.type === 'harvest');

/** what a search (relic hunt) turns up in a world: one of the painted keepsakes (items/<name>.webp), or the golden idol (null) */
export function relicArt(world: number, k: number): string | null {
  switch (world) {
    case 3: return ['locket', 'rattle', 'teddy', 'bell'][k % 4]; // Grandma's things, hidden in the ferns
    case 5: return 'scroll'; // Meeca's carved messages
    case 9: return 'ribbon'; // the lieutenant's dropped thread
    default: return null;
  }
}

/**
 * Dot's goal lines, said in words that fit the goal and the number (Matt's 2-3 said "Free 3 animals freed to open the sanctuary"):
 *  'start'  "Free 3 animals to open the sanctuary"
 *  'late'   "Still 2 animals to free before the sanctuary opens"
 *  'sealed' "Sealed: free 2 more animals to open it"
 * Empty for a stage with no count to reach.
 */
export function goalLine(kind: 'start' | 'late' | 'sealed', world: number, type: string, n: number): string {
  const g = GOAL_WORDS(world, type);
  if (!g) return '';
  const noun = n === 1 ? g.one : g.many;
  const fixed = kind !== 'sealed' ? GOAL_LINES[`${world}:${type}`]?.[kind] : undefined;
  if (fixed) return fixed.replace('{n}', String(n)).replace(g.many, noun);
  if (kind === 'start') return `${g.verb} ${n} ${noun} to open the sanctuary`;
  if (kind === 'late') return `Still ${n} ${noun} to ${g.verb.toLowerCase()} before the sanctuary opens`;
  return `Sealed: ${g.verb.toLowerCase()} ${n} more ${noun} to open it`;
}
/** Dot's words at a locked exit, by world and goal, where the story keeper wrote them (1-5's marks: STORY-LINES.md 11-12, approved by Matt
 *  10:20 PM ET; held equal to w1Arc15.ts LINES_15.sealed by limbTrap.test.ts). The engine says it in place of goalLine's 'sealed' (the
 *  count is on the HUD beside it); every other goal keeps goalLine's own words */
export const SEALED_LINES: Readonly<Record<string, string>> = {
  '1:relic_hunt': "We missed some of her marks. They're back there!",
  '1:vine_runner': 'Petals still on the lianas! Back we go!',
  // (1-7, World 1's only stealth stage: the keeper's 9b, held equal to w1Arc17.ts SEALED_17. It speaks once 1-7's exit can seal: with
  //  1-6's StageSpec.gathers (merged with t-build-16 by ENG-16H) 1-7 may take `gathers: 'petals'`, the lead's call; until then its exit is never locked)
  '1:stealth': 'We left some of her petals behind. Sneak back for them!',
  // (World 1's only gauntlet is 1-9: the story keeper's (i), reference/story/lines-1-9.md, w1Arc19.ts SEALED_19)
  '1:gauntlet': 'We passed some of her petals. Back we creep!',
  // (World 2's only purge is 2-5: the story keeper's line 8, reference/story/lines-2-5.md, w2Arc25.ts SEALED_25; nobody is hurt in World 2)
  '2:purge': 'Some snappers are still back there. Send them home!',
  // (World 2's only gauntlet is 2-9: the story keeper's `sealed`, reference/story/lines-2-9.md, w2Arc29.ts LINES_29.sealed)
  '2:gauntlet': 'Snappers still on the court! Back we go!',
};
/** Dot's goal lines, 'start' and 'late', by world and goal, where the story keeper wrote them in place of goalLine's ({n} the live count,
 *  the noun said once at n = 1). World 2's only gauntlet is 2-9: reference/story/lines-2-9.md `goalStart` / `goalLate` (the template's
 *  'late' is 10 words, over the box's 10), held equal to w2Arc29.ts LINES_29 by w2Arc29.test.ts */
const GOAL_LINES: Readonly<Record<string, { start: string; late: string }>> = {
  '2:gauntlet': { start: 'Chase off {n} snappers to open the sanctuary', late: 'Still {n} snappers to chase off' },
};
/** the late lines that cannot be counted: a world's own late words with no {n}. Dot's guide puts the live count in place of the line's
 *  number as it is read (dotGuide.ts countedText); with none, a stale or missing count. goalLine.test.ts refuses each by name (R-165.569) */
export function uncountedLateLines(table: Readonly<Record<string, { start: string; late: string }>> = GOAL_LINES): string[] {
  return Object.entries(table)
    .filter(([, l]) => !l.late.includes('{n}'))
    .map(([k]) => k);
}
/** the goals that count to a number: the ones with goal lines (goalLine) */
const COUNTED_GOALS = ['harvest', 'relic_hunt', 'purge', 'gauntlet', 'rescue'] as const;
/**
 * Is `text` the goal's late line ("Still {n} ..."), as goalLine lays it in this world, whoever owns its words (the stock template, a
 * world's GOAL_LINES)? Its count, or null. Dot's guide counts a late line by what it is, never by one switchboard row: marked by the
 * row's id alone, 2-9's keeper words were laid uncounted and she would have said the count it was sent with (R-165.569)
 */
export function goalLateCount(text: string, world: number): number | null {
  const m = /\d+/.exec(text);
  if (!m) return null;
  const n = Number(m[0]);
  return COUNTED_GOALS.some((t) => goalLine('late', world, t, n) === text) ? n : null;
}
export const sealedLine = (world: number, type: string): string | null => SEALED_LINES[`${world}:${type}`] ?? null;
/** a world whose purge animals are only chased off, never beaten (World 2: nobody is hurt; the story keeper's conflicts 1 and 4, KEEPER-25):
 *  its animal's word, one and many. Dot's goal lines, the counter and the purge card (hud/goalInfo.ts) all say it */
const PURGE_WORDS: Readonly<Record<number, readonly [string, string]>> = { 2: ['snapper', 'snappers'] };
/** the purge card's noun for this world's own purge animal, or null where the stage's animal names itself (hud/goalInfo.ts) */
export const purgeNoun = (world: number, n: number): string | null => (PURGE_WORDS[world] ? PURGE_WORDS[world][n === 1 ? 0 : 1] : null);
function GOAL_WORDS(world: number, type: string): { verb: string; one: string; many: string } | null {
  if (type === 'harvest') {
    const [one, many] = world === 8 ? ['night bloom', 'night blooms'] : ['petal', 'petals'];
    return { verb: 'Collect', one, many };
  }
  if (type === 'relic_hunt') {
    const w = ({ 1: ['mark', 'marks'], 3: ['keepsake', 'keepsakes'], 5: ['message', 'messages'] } as Record<number, string[]>)[world] ?? ['relic', 'relics'];
    return { verb: 'Find', one: w[0], many: w[1] };
  }
  // (World 2's purge, 2-5: nobody is hurt in World 2, the snappers are only chased off (the story keeper's conflict 1, KEEPER-25))
  const own = PURGE_WORDS[world];
  // (and its gauntlet, 2-9's court: the snappers are chased off there too, the story keeper's lines-2-9.md)
  if ((type === 'purge' || type === 'gauntlet') && own) return { verb: 'Chase off', one: own[0], many: own[1] };
  if (type === 'purge' || type === 'gauntlet') return { verb: 'Defeat', one: 'predator', many: 'predators' };
  if (type === 'rescue') return { verb: 'Free', one: 'animal', many: 'animals' };
  return null;
}

/** the word the HUD counts in: what this world's harvest gathers and its searches find */
export function countWord(world: number, type: string): string {
  if (type === 'harvest') return world === 1 ? 'petals' : world === 8 ? 'night blooms' : 'flowers';
  if (type === 'relic_hunt') return ({ 1: 'marks', 3: 'keepsakes', 5: 'messages' } as Record<number, string>)[world] ?? 'relics';
  // (World 2's gauntlet, 2-9, counts its snappers: the story keeper's countWord, lines-2-9.md)
  if ((type === 'purge' || type === 'gauntlet') && PURGE_WORDS[world]) return PURGE_WORDS[world][1];
  if (type === 'purge' || type === 'gauntlet') return 'predators';
  if (type === 'rescue') return 'animals freed';
  return '';
}
