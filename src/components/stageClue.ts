/**
 * What Pokey finds at the end of each stage, on the Stage Cleared card: `title` is the name of the find, `text` what he sees. One per
 * stage, keyed by its full id (polish report ST-4: the old nine clues repeated in every world, and one of them broke the story), in the
 * narrator's voice, in the order the story goes: Meeca's trail and the soldiers' in Worlds 1-4, her five carved warnings in World 5
 * (MEECA_WARNINGS, in the order Pokey finds them), Flicker from World 6 on, Dot gone in World 7 and back from World 8.
 */
export interface StageClue {
  title: string;
  text: string;
  /** what it says instead when he has not won every star: for a card that would not be true then */
  less?: { title: string; text: string };
  /** its own picture beside it in place of the red fruit: a kit icon, or `pic`, a part of a sheet the level has drawn already (src/assets/<sheet>.webp, `size` its px; x, y, w, h in it) */
  icon?: 'moon';
  pic?: CluePic;
}
export interface CluePic { url: string; size: readonly [number, number]; part: readonly [number, number, number, number] }
/** 8-4's jar, dark, as it hangs at his hip (w8/home.json `jar`; stageClue.test.ts holds the numbers to the sheet) */
const DARK_JAR: CluePic = { url: new URL('../assets/w8/home.webp', import.meta.url).href, size: [1358, 3299], part: [1068, 2482, 171, 300] };

const C = (title: string, text: string, less?: StageClue['less'], icon?: StageClue['icon']): StageClue => ({ title, text, ...(less ? { less } : {}), ...(icon ? { icon } : {}) });

export const STAGE_CLUES: Record<string, StageClue> = {
  // ── World 1 · Emerald Canopy
  '1-1': C('A Bootprint', 'One deep bootprint in the moss, pointing north. They did not stop here.'),
  '1-2': C('Low on the Bark', 'Another petal, low on the bark, where you would not have to look up.'),
  '1-3': C('A Shed Skin', 'A snake skin hangs from a branch, neatly folded. The snake here is tidy.'),
  '1-4': C('The View North', 'From the top of the kapok you can see the Highlands. They are very far.'),
  '1-5': C('Petals in a Row', 'The petals run in a straight row here. She must have been humming.'),
  '1-6': C('A Cut Liana', 'One liana hangs cut short. The soldiers did not swing. They went around.'),
  '1-7': C('A Very Good Bush', 'The bush Dot hid in. It still has a small, worried dent in it.'),
  '1-8': C('Squirrel Tracks', 'Tiny tracks run beside yours. The squirrels have been checking on you.'),
  '1-9': C('Coiled Branches', 'The branches ahead are wrapped in coils. The snake is close.'),
  '1-10': C('An Itchy Collar', 'Venom Fang is working at his knot and pretends he is not watching you go. The collar itches.'),
  // ── World 2 · Sunlit Riverbank
  '2-1': C('PLEASE BE PATIENT', 'Every door in the bank village has the same sign. You like it here already.'),
  '2-2': C('A Bare Stem', 'A flower stem with no petals left on it. She used them all on the crown.'),
  '2-3': C('Wet Footprints', 'Little wet footprints run up the jetty, very fast, very grateful.'),
  '2-4': C('Dry Bootprints', 'On the jetty the bootprints start again, perfectly dry. Somebody carried them over.'),
  '2-5': C('The Raft', 'The village has started on your raft. They have agreed on the wood.'),
  // (the story keeper's clue 6, lines-2-6.md: the sign BUILD-26 lays on the top house, w2Arc26.ts SIGN_26; held equal to CLUE_26 by w2Arc26.test.ts)
  '2-6': C('A Welcome Sign', 'A sign on the top house says TAKE YOUR TIME. They mean it.'),
  '2-7': C('Written Back', 'Every door on the mill-race stands open, and every house has written back.'),
  '2-8': C('Open Cages', 'The reed cages hang open, and the water is still rising, slowly.'),
  '2-9': C('A Crooked Crown', 'A crooked crown of petals floats past. Somebody will want that back.'),
  '2-10': C('Never Crooked', 'Crocus Rex straightens his crown with one claw, then puts it back crooked.'),
  // ── World 3 · Mossy Grotto
  '3-1': C('Glowworm Threads', 'The glowworms light up as you pass. They seem to like still visitors.'),
  '3-2': C('Never Looked Up', 'The prowlers below never once looked up. You were right there.'),
  '3-3': C('The Circle', 'The big footprints go round in a circle again, and stop where you are standing.'),
  '3-4': C('The Last Note', 'The glowworms hum the tune once more as you leave. Slower this time. Like you.'),
  '3-5': C('A Dreaming Thorn', 'One thorn vine twitches as you pass, then settles. It is dreaming.'),
  '3-6': C('A Glinting Fern', 'One fern glints in the dark. The rest only look like it.'),
  '3-7': C('The Humming Dark', 'Something past the dead end is humming. Dead ends do not hum.'),
  '3-8': C('Something Still', 'The dark ahead is very still. It is being still on purpose.'),
  '3-9': C('Claw Marks', 'Long claw marks on the rock, too high up to be friendly.'),
  '3-10': C('Sorry', 'The Prowler watches you from his ledge. He looks sorry about something.'),
  // ── World 4 · Mist Cascades
  '4-1': C('A Clean Break', 'The ledge was cut, not cracked. Somebody wanted it to fall.'),
  '4-2': C('A Long Feather', 'A feather as long as your arm, drifting down out of the mist.'),
  '4-3': C('Stopped at Every Fern', 'Boot scuffs hurry straight past the ferns. Her small prints stop beside each one.'),
  '4-4': C('The Wind Lane', 'The wind always blows the same way up here. North, mostly.'),
  '4-5': C('Two Kinds of Knot', 'One knot is a soldier\'s, tight and square. The other is loose, lazy, and somehow still holding.'),
  // Dot's netting flight: no clue of Meeca's on the way, just the note delivered
  '4-D': C('Still Here', 'Meeca\'s note came out through the gap as wide as a folded letter. A white feather stayed behind on the thorns.'),
  '4-6': C('A Silver Scale', 'A fish scale as big as your hand, stuck to the rock where she pulled out of her dive.'),
  '4-7': C('A Green Belly', 'Moss stains all down your front. The mountain came with you to the very edge.'),
  '4-8': C('Fruit Skins', 'A heap of fruit skins where the lookout sat. He wasn\'t mean. He was hungry.'),
  '4-9': C('Talon Gouges', 'Fresh talon marks on the rock. The Sovereign lands here.'),
  '4-10': C('On the Ground', 'The Sky Sovereign lies on the ground with one wing round her chick. Only for today, she says.'),
  // ── World 5 · Orchid Sanctuary: her five warnings, cut with a hairpin as she ran
  '5-1': C('A Carving', 'Cut into the bark, shaky and quick: POKEY. DON\'T SIT. M.'),
  '5-2': C('A Napkin', 'Folded into a tiny sloth. Somebody practiced.'),
  '5-3': C('A Napkin, Blown Away', 'A list in neat writing: flour, sugar, one guest.'),
  '5-4': C('A Bell Far Off', 'One small ring, far ahead. It didn\'t sound like a spider\'s.'),
  '5-5': C('An Orchid, Pressed Flat', 'On the back, in small letters: FOR LATER. M.'),
  '5-M': C('One Night Out', 'She learned every warning the hard way first, and cut it into a tree for you.'),
  '5-6': C('A Tag With His Name', 'MR. POKEY, TABLE 1. The ink is old and dry.'),
  '5-7': C('A Blanket, Folded', 'Folded in a hurry. Somebody got up in time.'),
  '5-8': C('One Grey Thread', 'Fine, strong and grey. Nothing in the valley is grey.'),
  '5-9': C('A Place Card', 'MR. POKEY, in careful writing. It took someone several tries.'),
  '5-10': C('A Full Cup', 'The cup at the head of the Queen\'s table is full. It always is.'),
  // ── World 6 · Deep Mangrove
  '6-1': C('A Fork', 'One fork, very clean, stuck in a root.'),
  '6-2': C('An Empty Rind', "The jackfruit's rind drifts by. Somebody has licked it clean."),
  '6-3': C('A Stain', 'A stain on a leaf, about the shape of lunch.'),
  '6-4': C('His Own Prints', 'Small claw marks in wet mud, heading out. None heading back.'),
  '6-5': C('Lunch, Packed', "Dusk, by lantern. The otters are packing somebody's lunch."),
  '6-6': C('A Small Light', 'A small light rides on the satchel strap. It says it is just passing.'),
  '6-7': C('The Wheel', 'Behind you the big wheel is still turning. Nobody asked it to stop.'),
  '6-8': C('Ink', 'Black footprints lead up to the door. They are yours.'),
  '6-9': C('Ripples', 'Ripples cross the gray, all of them coming from one place.'),
  '6-10': C('The Start of a Chair', 'Three planks and a hammer lie beside his table. Somebody is making something with four legs.'),
  // ── World 7 · Ancient Ruins (Dot is gone; Flicker is the light)
  '7-1': C('Heavy Footprints', 'The temple floor is scuffed by something heavy that walks very slowly.'),
  '7-2': C('Three Stones', 'They are back in the wall. One of them is looking after you.'),
  '7-3': C('In Your Order', 'Ten stone friends, in the order you chose. The crocodile looks pleased.'),
  '7-4': C('Old Words', 'Words cut into an old stone by the path: SLOW IS NOT STOPPED.'),
  '7-5': C('Room for Everybody', 'You knocked. They came along. The last one is still yawning.'),
  '7-6': C('Falling Dust', 'Dust is still falling from the ceiling. The hole up there has your shape.'),
  '7-7': C('Asleep', 'It is quiet behind you. Somebody small is asleep, and somebody big has him.'),
  '7-8': C('A Way In', 'The door at the very top of the temple leads down.'),
  '7-9': C('A Long Good Morning', 'He has said GOOD. The MORNING may take a little longer.'),
  '7-10': C('An Unfinished Sentence', 'The Golem is still working on his sentence. He waves you on, slowly.'),
  // ── World 8 · Twilight Treetops (Dot is back)
  '8-1': { ...C('Fireflies', 'The fireflies come out one by one. Flicker nods to each of them.'), less: { title: 'Held Open', text: "Somebody tied a leaf open, up high. I'd love to know who." } },
  '8-2': C('Night Blooms', 'Two big orange eyes looked at you. They have shut again.'),
  '8-3': C('Moon Shadow', 'Something passes in front of the moon, and the whole branch goes dark.'),
  '8-4': { ...C('A Dark Jar', 'The jar is dark now. It is a little heavier than an empty jar.'), pic: DARK_JAR },
  '8-5': C('Hover-Sitting', 'Dot rests on your head. She says it is hover-sitting. It is sitting.'),
  '8-6': C('Nobody Woke Up', 'I crossed a whole wood tonight, and nobody woke up. Not one.', { title: 'Almost Nobody', text: 'I crossed a whole wood tonight. Somebody opened one eye, and went back to sleep.' }, 'moon'),
  '8-7': C('Smoke in the North', 'From the top of the tallest tree you can see smoke in the north.'),
  '8-8': C('Soft Wings', 'Wingbeats overhead, very soft. Somebody up there is writing things down.'),
  '8-9': C('A Torn Page', 'A page caught in the branches, in neat writing: "He said petal again."'),
  '8-10': C('A Good Ending', 'The Monarch is writing down how the dream ends.'),
  // ── World 9 · Volcanic Jungle
  '9-1': C('Pepper Air', 'The air tastes like pepper. Dot sneezes, and pretends she did not.'),
  '9-2': C('Warm Rock', 'The rock is warm through your paws. Keep moving.'),
  '9-3': C('Embers', 'Embers drift up through the canopy and go out in the leaves.'),
  '9-4': C('A Doormat', 'A doormat at the edge of the lava. WELCOME, it says, and then, smaller, GO AWAY.', { title: 'Seven Lanterns', text: 'Seven lanterns by the road, a flower in each. It flies to whoever lights it.' }),
  '9-5': C('Cooled Steps', 'The lava cooled into steps here, as if it wanted to help.'),
  '9-6': C('A Lantern Stake', 'An old lantern stake in the ash. The soldiers camped here weeks ago.'),
  '9-7': C('The Mountain Breathes', 'The vents breathe out, and in, and out. The mountain is asleep. Mostly.'),
  '9-8': C('Too Much Thread', 'Pell\'s thread runs off toward the fortress. He bought a great deal of it.'),
  '9-9': C('One Sock', 'One very large sock, folded. Somebody started to tidy, and gave up.'),
  '9-10': C('Two Cups', 'The Drake asks you to bring tea next time. Two cups.'),
  // ── World 10 · Stormy Highlands
  '10-1': C('The Netting', 'The iron thorns hum in the wind, from the ground up into the clouds.'),
  '10-2': C('Into the Rain', 'The steps go on up into the rain. You stop trying to see the top.'),
  '10-3': C('Still Holding', 'The thunder passes. Your paws are still on the rock. That is all right.'),
  '10-4': C('A Lit Window', 'Above you, one window is lit. It is closer than it was.'),
  '10-5': C('A Song', 'Halfway up, between the thunder, someone is singing a song you know.'),
  '10-6': C('Bad Stitches', 'A place in the netting where the stitches are wrong. Very badly wrong.'),
  '10-7': C('Empty Walls', 'The guards are gone from the walls. They looked tired anyway.'),
  '10-8': C('The Gate', 'The fortress gate stands open, and the wind is not the one holding it.'),
  '10-9': C('The Last Step', 'One step left, and a door with a line of lamplight under it.'),
  '10-10': C('Lost Count', 'The General has stopped counting. Up in the tower, the song goes on.'),
};

/** a stage with no clue of its own (the secret stages): the trail goes on */
const ONWARD = C('The Trail Goes On', 'Meeca\'s trail goes on, north.');

export function getStageClue(levelId: string, stars = 3, /** the level says so itself (badges.ts StageStats.less) */ less = false): StageClue {
  const c = STAGE_CLUES[levelId] ?? ONWARD;
  return (stars < 3 || less) && c.less ? { ...c.less, ...(c.icon ? { icon: c.icon } : {}) } : c;
}

/** the card's heading. Worlds 1 to 5 are Meeca's trail; from World 6 on what he finds is mostly somebody else's, so it is the find's own name alone (the lead, 12-23): one
 *  that is hers says so in its title */
export const clueHeading = (world: number, clue: StageClue): string => (world < 6 ? `Meeca's trail: ${clue.title}` : clue.title);
