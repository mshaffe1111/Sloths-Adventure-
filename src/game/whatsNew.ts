/**
 * What's New (Settings > About > What's New): every release, newest first.
 *
 * Adding a release: put one entry at the TOP of the list, with `version` set to package.json's new version.
 * whatsNew.test.ts fails if the top entry's version is not package.json's, so no release can forget it.
 *
 * Words are for players (a kid can read them): short lines, no workshop words.
 * Releases from before the game had a version number (Oct 28-31) are one entry per day, with no version.
 */
export interface Release {
  /** "0.9.3"; none for the day releases before version numbers began */
  version?: string;
  /** ISO day, Eastern time: "2026-11-01" */
  date: string;
  /** when in the day, for days with more than one release */
  part?: 'morning' | 'evening' | 'night';
  title: string;
  items: string[];
}

export const WHATS_NEW: Release[] = [
  {
    version: '0.10.36',
    date: '2027-01-01',
    title: 'Say cheese!',
    items: [
      'The home page is our picture now. After every guardian, one more friend hops in!',
      'Stories: scared looks scared, sad looks sad, and slow internet gets whole pictures.',
      'All the menus are new, big and clear, with a card for everybody. Friends first!',
      'Games we love: all the old games we learned from, and the stages to find them in.',
      'How to Play has 24 new pages for the moves of Worlds 4 to 9, each with a picture.',
      'Pause and every button answer at once, even when my other thumb is still down.',
      'Playing with the pad or the keys? Now 9-5 and 9-7 listen to them too.',
      'A loaded save opens all its How to Play pages. "Yes, start over" is whole again.',
    ],
  },
  {
    version: '0.10.35',
    date: '2027-01-01',
    title: 'Quick feet',
    items: [
      'The front page fits short screens now.',
      'Stages open a little faster. My feet hardly cool off.',
      'After a guardian, everybody is on time for the talk. Even me.',
    ],
  },
  {
    version: '0.10.34',
    date: '2027-01-01',
    title: 'Lunch is served',
    items: [
      '6-10 is new! The Marsh Reaver wants lunch. He keeps looking at my feet.',
      'He gets fruit, not fists. He has a spear, and good manners.',
      'That was the last one. Every stage of my trip is ready now!',
      'Guardians move smoothly now. No more hopping from one pose to the next.',
      '5-3: the cookies wear a crack and a bite, so I know before I step.',
      'The butler and the little eagles had holes in them. All patched.',
      '9-5: Dot knows two ways to say it now. The second one helped me!',
    ],
  },
  {
    version: '0.10.33',
    date: '2026-12-31',
    title: 'Ready, set, go',
    items: [
      'Stages in Worlds 1 and 2 start fast now. I used to stand there. And stand there.',
      'Slow internet? What\'s right in front of me comes first now, the far trees after.',
      'Vines feel small thumbs now. One short pull, and up I go!',
      '1-4: one quick little push, and I\'m on the next vine.',
      'Stuck in 9-5 or 9-7? Dot helps again, and again, till I\'m through.',
      'Tap, tap, tap at a guardian, and Dot tells me: no fists, Pokey!',
      'With a guardian, Dot\'s card keeps still now, and out of the way.',
      '1-1: "jump" comes only where I really have to jump.',
    ],
  },
  {
    version: '0.10.32',
    date: '2026-12-31',
    title: 'No punches needed',
    items: [
      'Six guardians, six new ways past them: 1-10, 2-10, 3-10, 4-10, 5-10 and 9-10!',
      '1-10: a very long snake chases me. Round and round and... oh. A knot!',
      '2-10: a crocodile king bites everything but his own back. Guess where I\'m standing!',
      '3-10: a big scary cat. But he IS a cat, and I have a little light.',
      '4-10: excuse me, may I stand on your back? And whose egg is this?',
      '5-10: tea with a spider. The cups come faster and faster. Catch!',
      '9-10: the Drake throws hot coals. Nobody ever knocked one BACK before.',
      'I duck right away now. And somebody is waiting in a very hidden place!',
    ],
  },
  {
    version: '0.10.31',
    date: '2026-12-31',
    title: 'Full hands',
    items: [
      'Four more new stages in World 9! 9-5, 9-6, 9-7 and 9-9 are all new.',
      '9-5: red turns black, black turns red. Up the tower, over the lava!',
      '9-6: hot ground, hot animals, and one coat of mud. Everybody gets some!',
      '9-7: the tree bends, the mountain breathes out... and I fly!',
      '9-9: two hands, three things, and a door that wants all three.',
      'My creature book knows 34 new faces, and How to Play has eight new pages.',
    ],
  },
  {
    version: '0.10.30',
    date: '2026-12-30',
    title: 'Hot feet',
    items: [
      'Five new stages in World 9! 9-1, 9-2, 9-3, 9-4 and 9-8 are all new.',
      '9-1: hot, hot, HOT! I bounce on my stick from shade to shade.',
      '9-2: every hole lets the heat in! 9-3: over the fire, or under it?',
      '9-4: low one, hop! High one, duck! 9-8: somebody does just what I did...',
      'I don\'t slip into the side of a rock any more when I land on its edge.',
    ],
  },
  {
    version: '0.10.29',
    date: '2026-12-27',
    title: 'Almost morning',
    items: [
      'All of World 8 is new now! And 8-1\'s climbs are kinder on Easy.',
      '8-5: grab on, push off! A moth carries me from light to light. Sorry! ...SORRY!',
      '8-9: I call three little cubs home. The moths hear me too! Shh, Dot\'s asleep.',
      '8-10: the Night-Wing Monarch! It\'s not a fight. She only wants to stay awake.',
    ],
  },
  {
    version: '0.10.28',
    date: '2026-12-26',
    title: 'Up past bedtime',
    items: [
      'Five more new stages in World 8! 8-1, 8-2, 8-3, 8-4 and 8-6 are all new.',
      '8-1: stay in the sun! 8-2: I fall asleep, and wake up somewhere else.',
      '8-3: the monkeys play catch, and I\'m the ball! 8-4: seven lights want their bed.',
      '8-6: I let go to fall, and hold on to fly. Shh, everybody is asleep!',
    ],
  },
  {
    version: '0.10.27',
    date: '2026-12-26',
    title: 'Everybody to bed',
    items: [
      'Two new stages in World 8! Nobody to fight, and I can\'t lose a heart there.',
      '8-7: seven little ones walk in their sleep. I\'m the wall, and I\'m the bridge!',
      '8-8: the whole tree is up! I bump them from below, then roll them into bed.',
      'If I keep falling in one spot, Dot tells me what to do. Thank you, Dot!',
    ],
  },
  {
    version: '0.10.26',
    date: '2026-12-25',
    title: 'Three stars at the top',
    items: [
      'After a fall I wait till you push again. I don\'t run off the same edge twice!',
      '7-8 can give all three stars now. Every heart kept, all the way to the top!',
      'At 2-2\'s ponds the lily pads wait for me now, if I keep falling in!',
      'When the internet is slow, stages open a bit sooner again.',
    ],
  },
  {
    version: '0.10.25',
    date: '2026-12-25',
    title: 'Up and over, in one stroke',
    items: [
      'One stroke up and over steers me from anywhere. And a quick flick is never lost!',
      '7-4 sets off smoothly now. No more stutter in my first steps!',
      'World 4\'s monkeys, and Meeca on the title, are whole again. No forest shines through!',
      'When the internet is slow, stages open sooner. The floor first, the forest after!',
    ],
  },
  {
    version: '0.10.24',
    date: '2026-12-24',
    title: 'Into the old ruins',
    items: [
      'World 7: ten new stages in the old ruins. The temple door stands open!',
      '7-3: everybody there has lost their chair. I bring the chairs back!',
      '7-6: the floors are old. So I dig my way down!',
      '7-7: somebody small is a long way from home.',
      '7-9: four of us have to get through the hall. All four!',
      'Flags that hid behind trees and walls in Worlds 3, 4 and 5 can be seen now.',
      'Quick flicks are heard more often.',
    ],
  },
  {
    version: '0.10.23',
    date: '2026-12-24',
    title: 'A few bumps, smoothed out',
    items: [
      'My jump sounds like a jump again. Everything has its own sound!',
      'Both my thumbs listen now, even the one that rests on a card of words.',
      'Walls are walls again. A short jump or a bat can\'t pop me inside one.',
      'In a boss fight, the floor stays up above the buttons. I can see my feet!',
      'In 6-7 I can\'t get stuck beside the first raft any more.',
      'On her round tower, the words over my head show up at last. CHECKPOINT!',
      'My map fits! No name is cut off, and held sideways it is one long road.',
      'When I use my last life and continue, I\'m right back. No more waiting behind a sign!',
    ],
  },
  {
    version: '0.10.22',
    date: '2026-12-23',
    title: 'The water, and everybody in it',
    items: [
      'World 6: nine new stages down in the mangroves. And I can swim!',
      '6-1, 6-2: clear water is lovely. Gray water bites. So I keep my toes up.',
      '6-3: they were running! Really slowly! And I ran on their backs.',
      '6-4: I let the sea in. Then I swam home over everything I had just walked.',
      '6-5: Dot and I, two in one basket. Her giggle is the warning.',
      '6-6: the roots go dark. I stand still, and the light comes to me.',
      '6-7: three old wheels, and something Dot left me.',
      '6-8: I climb, and the picture turns to color. 6-9: everybody was there.',
    ],
  },
  {
    version: '0.10.21',
    date: '2026-12-23',
    title: 'All the way up to her parlour',
    items: [
      'World 5 goes on: five new stages, all the way up to her parlour.',
      '5-5: I can pick the golden orchid, but then my resting place is gone. Do I dare?',
      '5-6: I creep under the tablecloths. Dot does the rude bits.',
      '5-7: a whole tree of hiding places. Everyone in it sat down for just a minute.',
      '5-8: the moonflowers breathe. I walk when they do, and I don\'t stop to stare.',
      '5-9: tiny rooms up the stairs, one rule in each. If I miss, I start that room again.',
      'On a slow phone, a level now waits for its trees. It never opens on an empty sky.',
      '5-4: the evening woods don\'t flash up in the afternoon any more.',
    ],
  },
  {
    version: '0.10.20',
    date: '2026-12-22',
    title: 'Her tower, and the orchids, done properly',
    items: [
      'Her tower is round now, and the ledges go all the way around it.',
      'On her tower I can see where to climb next.',
      '5-1: the drops go down into mist, and the evening comes in slowly.',
      '5-2: the chairs are proper carved chairs. Still creepy.',
      '5-3: jellies, cookies and cake, all baked again.',
      '5-4: my next leaf glows gold.',
      '5-1 and 5-2 run smoother.',
    ],
  },
  {
    version: '0.10.19',
    date: '2026-12-22',
    title: 'Do not sit down',
    items: [
      'World 5! The orchids are lovely. I must not sit down.',
      '5-1: soft things make me very, very sleepy.',
      '5-2: the chairs only creep up when I look away.',
      '5-3: I cross a feast the size of a hill. Not one crumb.',
      "5-4: I listen first, then I walk the web's tune.",
      "There's mist in the deep places and lamps at dusk.",
      "Dot says less now. She says that's not true.",
    ],
  },
  {
    version: '0.10.18',
    date: '2026-12-22',
    title: 'Round and round her tower',
    items: [
      'New stage: Nothing Climbs My Cliffs. Her tower turns as I climb, all the way to her door.',
      "On her tower, the view looks down to show me how high I've climbed.",
      'At the top of a vine, I step onto the ledge I was heading for.',
      "When I jump off a ledge by the top of a vine, the vine doesn't grab me now.",
      'Tidied the ground: no more little gaps where a bank meets a step.',
    ],
  },
  {
    version: '0.10.17',
    date: '2026-12-21',
    title: 'Down the wet moss',
    items: [
      'New stage: Off the Edge. I slide down the mountain on wet moss and jump the rocks.',
      'A glowing spot shows me where to hang or stand still, and Dot flies there if I miss it.',
      "Dot's tip to reach the shrine now comes early enough for me to read it.",
    ],
  },
  {
    version: '0.10.16',
    date: '2026-12-19',
    title: 'Five floors up her cliff',
    items: [
      "New stage: Her Cliff, Floor by Floor. I climb five floors past the General's lookouts.",
      'When Dot has something new to tell me about a place, she says it right there.',
      'When the horn lookout watches me from off the screen, that edge of the screen glows.',
    ],
  },
  {
    version: '0.10.15',
    date: '2026-12-19',
    title: 'Nets, knots and her wind',
    items: [
      "New stage: Together. I climb the soldiers' nets and hang still while Dot unties knots.",
      'New stage: Mid-Dive. When the Sky Sovereign dives, I jump into her wind and ride it up.',
      'Riding warm air, the view now rises with me instead of falling behind.',
      "Dot's tip about something new now waits until I get there, instead of getting lost.",
    ],
  },
  {
    version: '0.10.14',
    date: '2026-12-17',
    title: 'Slow down, then hold on',
    items: [
      'New stage: Not in a Hurry. When I wait, ferns unroll, buds lift me and the mist settles.',
      "New stage: Both Hands. No ground at all, just the soldiers' ropes in a storm. I hang on.",
      'When something new can hurt me, Dot warns me before I get there.',
      'If Dot has to stop a story, she tells me the whole thing after.',
    ],
  },
  {
    version: '0.10.13',
    date: '2026-12-15',
    title: 'Off the edge, leaf open',
    items: [
      'New stage: First Glide. A feather shows me how, and I glide over the gaps I walked past.',
      "When I stand still at a gap's edge, I can see where I'll land.",
      "When a story picture is up, Dot waits until it's gone before she talks.",
    ],
  },
  {
    version: '0.10.12',
    date: '2026-12-15',
    title: 'Up out of the mist',
    items: [
      'New stage: Out of the Gorge. I climb out of the mist with Dot hanging on my claw.',
      "Where a low ledge meets a higher one, I step up. I don't slip under it and fall.",
      'When I learn a new skill, its sign sits on a carved log and is easy to read.',
    ],
  },
  {
    version: '0.10.11',
    date: '2026-12-14',
    title: 'Everyone wants something',
    items: [
      'New stage: Everyone Who Hurried. Every animal wants something, and I help.',
      "I hang by a lonely bat, carry a pup to its mum, and walk slow for one who can't see.",
      "When I walk off the end of a ledge, I step down. I don't get pulled back up.",
    ],
  },
  {
    version: '0.10.10',
    date: '2026-12-11',
    title: 'Deeper into the dark',
    items: [
      "New stage: Grandma's Things. Dot hid them in the ferns, deep in the dark.",
      'A glowworm rides on Dot. In her light, the right fern glints, and I crouch to look.',
      "Dot says her words at the right spot now, not after I've walked past.",
      'New stage: The Hidden Door. I follow the hum the long way round.',
      'Dark threads and ledges were there all along. Faint glints show me where.',
      'New stage: Throw the Light. I carry a warm glow-bead.',
      'I throw it up or across, then follow its light. If I miss, it rolls back to me.',
    ],
  },
  {
    version: '0.10.9',
    date: '2026-12-09',
    title: 'Glowworms and sleeping vines',
    items: [
      'New stage: The Humming Glowworms. They hum when I bump them.',
      'I stand still on a glowing ledge, and they show me their tune.',
      'Then I creep along and play it back. Hum it right and they turn gold.',
      'New stage: Sleeping Vines. An old thorn vine sleeps on the cave roof.',
      'I hide in the moss, creep over dry leaves and run to the light.',
      'I toss a pebble, and the vine goes to look where it landed.',
      'If I slip up three times in one spot, Dot reminds me how to get past it.',
    ],
  },
  {
    version: '0.10.8',
    date: '2026-12-08',
    title: 'Right behind it',
    items: [
      'In Footprints in a Circle, I stay right behind the huge thing in the dark.',
      'When it walks, I walk behind it. When it stops, I wait by its back foot.',
      'If it walks my way and I kept still, it holds its foot up high so I can walk under.',
    ],
  },
  {
    version: '0.10.7',
    date: '2026-12-08',
    title: 'Something huge in the dark',
    items: [
      'New stage: Footprints in a Circle. Something huge is walking in the dark.',
      'I follow its footprints. When it walks, I walk. When it stops to listen, I hold still.',
      'If it hears me, it stamps, and I land back on an old footprint. No hearts lost.',
      'Little cave frogs hop along in its footprints and freeze when it stops.',
      'Its last big stamp breaks the mud wall, and the way out opens.',
    ],
  },
  {
    version: '0.10.6',
    date: '2026-12-05',
    title: 'Down into the dark',
    items: [
      'New world: the Mossy Grotto. It opens with a new stage, Into the Grotto.',
      'This time I go down, down, down into the dark.',
      'When I stand still, the glowworms wake up and light the way down.',
      'Dot shows me how to climb down a tree: slide down at its top.',
      'Mushroom puffs light up too, but their sleepy cloud makes my jumps weak.',
      'New stage: Glowworm Path. I grab the roots and creep over the prowlers.',
      'Prowlers never look up. But in the glow they see me, so I hold still.',
      'On Easy, a ledge near the grotto wall runs right up to it, so I never drop blind.',
    ],
  },
  {
    version: '0.10.5',
    date: '2026-11-28',
    title: 'The King’s Drum',
    items: [
      'New stage: The River King’s Court, the end of World 2.',
      'The logs, the stones and the vines all move to the king’s drum.',
      'I hop to the king’s drum and chase off the king’s snappers.',
      'Then I ride his barge to the shrine.',
    ],
  },
  {
    version: '0.10.4',
    date: '2026-11-27',
    title: 'Water wheels and the mail boat',
    items: [
      'New stage: Up the Bank Houses. I ride the water wheels up to the top of the bank.',
      'New stage: The Mailman’s Route. I post the letters, then race the mail boat home.',
      'Dot warns me before deep water, on every setting.',
      'The rivers run smoother, and the bouncy plants’ stems reach the ground they grow from.',
    ],
  },
  {
    version: '0.10.3',
    date: '2026-11-25',
    title: 'Two little fixes',
    items: [
      'Fixed: a wall I couldn’t see in First Lianas.',
      'The two tall posts in First Lianas now look like posts wrapped in vines.',
      'Fixed: a dark column of soil at the start of Up the Kapok.',
    ],
  },
  {
    version: '0.10.2',
    date: '2026-11-23',
    title: 'Walk them home',
    items: [
      'New stage: Stuck in the Reeds. I free the little ones and lead them home past the heron.',
      'If a little one runs off the screen, an arrow with its face points the way.',
      'I look the same in every move now: the same soft fur, climbing, swimming or swinging.',
      'When I cheer, no ghostly second sloth shows behind me.',
    ],
  },
  {
    version: '0.10.1',
    date: '2026-11-21',
    title: 'Count to four',
    items: [
      'River Snappers is rebuilt: the stones bite on four, so I hop off before four.',
      'The snappers snap on four too. Right after one snaps, a kick sends it home.',
      'No snapper is ever hurt: a kicked one just hurries off, grumpy.',
      'The river’s rocks come in three painted shapes now, and no two in a row look alike.',
      'The ground under the forest’s stones and stumps is tidy now, with no stray grass.',
      'When I stand still to yawn, wave or scratch, I stay solid: nothing shows through me.',
      'The riverbanks grow painted flowers and plants now, in place of the old bright stems.',
    ],
  },
  {
    version: '0.10.0',
    date: '2026-11-20',
    title: 'Across the river',
    items: [
      'The Boa’s Branches is rebuilt: boas snap at what moves, so I keep still and outsmart them.',
      'Over the Water is rebuilt: vines to logs, logs to vines, all the way across the river.',
      'The fallen logs and stones in the forest are painted now, flat on top where I stand.',
      'First Lianas and A Very Good Bush mix it up: fewer repeats, more kinds of climbs and hops.',
      'Petals for the Crown: the lily pads are bigger, and a quick tap is a little hop.',
      'If I fall in at Petals for the Crown, I come back safe on a pad.',
      'The river king’s crown is water hyacinths now: the petals I gather for it are purple.',
      'The riverbanks are solid rock and soil now.',
    ],
  },
  {
    version: '0.9.9',
    date: '2026-11-15',
    title: 'Down to the river',
    items: [
      'First Lianas is rebuilt: new swings, and petals that show me where to jump.',
      'A Very Good Bush: I hide in the green, and only move while the eagle looks away.',
      'Run! The old limb gives way behind me now, all the way to the far tree.',
      'World 2 begins! New stage, Down to the River: the trees stop, and the river is my road.',
      'Listen for the knock: a drifting log is coming to carry me.',
      'Shallow water just splashes me back. Deep water costs a heart, so I stay on the logs.',
      'At the end, a whole village of sloths lives right in the riverbank.',
      'New stage, Petals for the Crown: lily pads sink if I stand, then come back up.',
    ],
  },
  {
    version: '0.9.8',
    date: '2026-11-13',
    title: 'Two new stages',
    items: [
      'New stage, Up the Kapok: I climb a whole field of vines to the top of the giant tree.',
      'Fig bunches block my way up. I push them free from below, and the bough lifts.',
      'New stage, Where She Walked: over or under, Meeca’s marks show me which way she went.',
      'Creaky limbs give way under me, but they never drop me far.',
      'My paws catch vines more smoothly now, and every stage starts faster.',
    ],
  },
  {
    version: '0.9.7',
    date: '2026-11-13',
    title: 'Petals and snakes, rebuilt',
    items: [
      'The Petal Trail is rebuilt: mushroom bounces over the thorns, following Meeca’s petals.',
      'Touch a thorn and you only go back a little. Something is hidden down by the roots.',
      'The snake stage is rebuilt: punch a vine, a hive drops, and the snake glides off unhurt.',
      'Into the Canopy has fairer landings.',
      'Quieter sound, and volume sliders that go all the way down.',
      'Smoother on phones, with lots of small fixes.',
    ],
  },
  {
    version: '0.9.6',
    date: '2026-11-11',
    title: 'Into the Canopy, rebuilt',
    items: [
      'Into the Canopy, the first stage, is rebuilt with new paths to explore.',
      'Play it again and the paths change, so each run is a new one.',
      'Stuck on a jump? Dot can help with a little step up.',
      'The camera follows Pokey smoothly on his big bounces.',
    ],
  },
  {
    version: '0.9.5',
    date: '2026-11-06',
    title: 'A brand-new first stage',
    items: [
      'Into the Canopy, the very first stage, is built all over again.',
      'It’s laid out a little differently every time you play.',
      'Dot has new things to say as you climb.',
    ],
  },
  {
    version: '0.9.4',
    date: '2026-11-04',
    title: 'Painted all over',
    items: [
      'Painted icons on every menu, the map, the satchel and your hearts while you play.',
      'Locked stages on the map show a little brass padlock.',
      'How to Play has painted tabs, and moves you haven’t learned yet stay locked.',
      'New painted badges when Pokey learns a move.',
      'Crocus Rex looks like himself again when he is beaten.',
    ],
  },
  {
    version: '0.9.3',
    date: '2026-11-01',
    part: 'evening',
    title: 'Fresh paint',
    items: [
      'New painted skies and backgrounds across the worlds.',
      'Pokey’s journal has a new line for every stage, in his own words.',
      'Every hidden find now has its own hint.',
      'Painted icons on the start screen.',
      'The ropes are back in 8-2, and they are fairer.',
      'In 1-2, slip off a high bough and a mushroom bounces you back up.',
      'Dot’s tips stay out of your way, and older phones run smoother.',
      'This What’s New page!',
    ],
  },
  {
    version: '0.9.2',
    date: '2026-11-01',
    title: 'Meeca’s stage fixed, new menus and the Satchel',
    items: [
      'Meeca no longer goes invisible, and other creatures stop vanishing too.',
      'Meeca glows softly in the moonlight, so she is easy to follow at night.',
      'No more unfair falls in Meeca’s stage, and her hints come sooner.',
      'Every screen has a Back button in the same top-left spot.',
      'Every pop-up closes with the X, a tap outside it, or Back.',
      'The World Map is redone. Tap the leaf arrows to change worlds.',
      'New: the Satchel! Your finds, trophies, Pokey’s journal and every story scene.',
      'A medal pops up the moment you earn it.',
    ],
  },
  {
    version: '0.9.1',
    date: '2026-10-31',
    part: 'night',
    title: 'Faster stages and new skies',
    items: [
      'Stages get ready much faster.',
      'World 2 cages: flick a stone up near a high basket and it drops right in.',
      'New painted pictures in the story scenes, and some scenes now move.',
      'Worlds 7 to 10 get dawn, dusk, sunset and night skies.',
      'Lots of new painted plants and props in Worlds 1 to 7.',
      'A hidden hole in 8-6 is fixed.',
    ],
  },
  {
    version: '0.9.0',
    date: '2026-10-31',
    part: 'evening',
    title: 'World 8 rebuilt',
    items: [
      'World 8 is all new, with a puzzle room and a dozing boa in 8-1.',
      'In World 8, a missed swing or glide costs a heart, not a life.',
      'The start screen shows the game’s version number.',
      'New Check for updates and Refresh game buttons.',
      'A Special thanks row in About.',
    ],
  },
  {
    date: '2026-10-31',
    part: 'morning',
    title: 'Pokey moves better than ever',
    items: [
      'A new game asks “Who’s exploring?” Pick Little explorer or Big explorer.',
      'Pokey has lots of new moves: turning, skidding, landing, ducking and climbing.',
      'Hold down at the top of a tree and Pokey climbs all the way down.',
      'Meeca’s petals now light the way in every world.',
      'Meeca’s stage: no more snapping back, and a finger shows how to carve.',
      'World 5 stages play differently each time.',
      'Worlds 8 to 10 start on safe ground.',
    ],
  },
  {
    date: '2026-10-30',
    title: 'Smoother, with a new look and new sounds',
    items: [
      'Much smoother on phones, with no stalls near the snake and the eagle.',
      'A new app icon with Pokey’s face.',
      'A new Settings card with painted tabs and sliders.',
      '“How to Play” replaces “Pokey’s Journal”.',
      'Jump help works in every mode.',
      'New sound effects, and footsteps that match Pokey’s feet.',
      'More story moments between stages, and better cutscenes.',
    ],
  },
  {
    date: '2026-10-29',
    title: 'World 6, two special stages and boss art',
    items: [
      'World 6 is rebuilt, with swings, creeks and puzzle rooms.',
      'Two new special stages: 6-8 Stilt Climb and 7-4 The Slide.',
      'Painted boss lairs, and a gold ring shows where to hit.',
      'New painted exit gates, checkpoints, hearts and water.',
      'Better touch controls, with a sensitivity slider.',
      'Music on the start screen, the menus and the map.',
      'Easy is gentler.',
    ],
  },
  {
    date: '2026-10-28',
    title: 'Worlds 1 to 4 rebuilt',
    items: [
      'Worlds 1 to 4 are rebuilt, with new puzzles to solve.',
      'Stages play a little differently each time you replay them.',
      'Meeca’s stage, “On the March North”, is all new, with Flicker the firefly.',
      'Jumps are more forgiving, and Easy never needs a full-length jump.',
      'Vines swing on their own, slower and calmer.',
      'Seven new Jungle Cards.',
      'Sound works properly on iPhones.',
      'Pictures load at the start, so nothing pops in mid-stage.',
    ],
  },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Nov 1, 2026" from "2026-11-01" */
export function formatReleaseDay(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

/** the small line under a release's title: "Version 0.9.3 · Nov 1, 2026, evening" */
export function releaseLine(r: Release): string {
  const day = formatReleaseDay(r.date) + (r.part ? `, ${r.part}` : '');
  return r.version ? `Version ${r.version}  ·  ${day}` : day;
}
