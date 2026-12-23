# World 6, the Deep Mangrove. Pitch 3: THE PLAYER

A child with one thumb on a phone. Design only; nothing here is built, and nothing here has been played.

## The world in five lines
- **One rule:** see the bottom, swim. Can't see it, somebody's in it.
- **One warning, all world long: RINGS MEAN UP.** Rings spread on the gray for about a second, then something comes straight up. A fish in 6-1, the spear after that.
  Learned once, it works in eight of the nine levels and at the boss.
- **No new buttons.** Every new thing is one he already does: stop, hold down, hang, push against it, keep the leaf open.
- **Each level gives him one new trick, and the next level needs it.** The trick is always a sloth's: go underneath, be patient, look like lunch, be gentle, hang on.
- **Each level ends by showing the next one's toy.** That is what makes a child press "next".

## Four promises to the thumb (they hold in every level)
1. **The phone box.** An upright phone shows 440 px of world across, a sideways one 540 px from top to bottom (`cameraFollow.ts:543,547`). So the danger, its warning and
   the safe place to read it from always fit in one box 440 wide and 450 tall. At a run he sees barely a second ahead upright, so **every warning starts when he
   arrives, never before he can see it.**
2. **Never two warnings on one spot at once.** One thing says "move", the next says "stop", at least 1.2 s apart on Normal and 2 s on Easy. Hard is reading fast, not guessing.
3. **The way on is the lightest thing in the picture**: a pale, claw-worn root, everywhere. This is my answer to "Dont know where to climb". It is paint, not a piece.
4. **Dry ground every 15 seconds at most**, and a flag right before every crux.

**The one thing the lead must ask Matt: what does gray water cost?** Today it is a whole life. The swim builder's lesson toy cost its bots 79 lives in 108 runs, all at jumps
over gray. At World 6's difficulty a child would run out of lives before learning anything. **I would charge what World 5's drops charge: one heart, and he is back on
the root he left.** And make it the joke: rings, and the flat of a spear tips him back onto the root like a bad oyster. The numbers below assume that. If gray stays a life, cut every
"tries" number by about half and widen the roots.

**"HAVE" below** means I found the file in code; I did not run it. "HAVE, swim branch" means it is on `t-eng-swim`, not joined yet. New pieces have letters (A to O); the full list is at the end.

---

## 6-1 The Root Maze
**THE ONE WHERE** you learn to look down before you step.

**FROM THE GAME: Castlevania.** Its best thing is that every step is a decision: small stones over water, a fish man bursting straight up between them, and no taking a jump back.
We carry exactly that: **stop, look down, step.** It suits a sloth better than it ever suited a vampire hunter. (The scout offered it as a touch; here it is the whole level.)

**THE LEVEL**
1. Noon. Far off, over the whole maze, stands one enormous black tree. It is on the first screen, like the castle is, and it gets nearer all level. Nothing here can hurt him.
2. **The first clear pool.** One step, another, and he floats, looks surprised, and is quick. Petals draw a dive and a leap for his thumb. Dot, PROPOSED: "I can see the bottom! That's the good kind."
3. **The jumper, behind glass.** Across a gray gap he doesn't need yet: rings, then a big cross-eyed fish shoots straight up, looks at him, and drops. It can't reach his root. He sees it twice.
4. **Knees.** Low root stumps over a gray strip, one jumper, short gaps. Rings: wait. Splash: go.
5. **The crooked stair.** Roots zigzag up and down again, and a jumper comes up through the bend. He has to pick his step and mean it. At the top, a rest, and the black tree again, bigger.
6. Clear pool and gray strip side by side. Swim low under the arches, or hop the high knees for more petals. Both get there.
7. **The turn:** a jumper misses the water and lands ON the knee he wanted. It sits there, goggling, very embarrassed, then flops off. So now he reads the stone as well as the water.
8. **The crux** (below), which ends in a big leap into the last clear pool: the reward is the dive.
9. He swims out under an arch. In the gray beside him, rings go past. Slow ones. Big ones. They go on ahead, the way he is going.

**THE CRUX, "the long knees", about 20 s.** Six knees from a flag. Two with one jumper each. Two where the jumpers take turns. One where a jumper is sitting on the stone. Then the long jump into clear
water. From the flag he sees the first two; each knee shows the next. **THE BRAVE WAY:** dive under a root wall in the clear pool into a cave nobody mentions, with its own jumper in the only doorway.

**THE PICTURE.** Straight noon light. White gold, leaf green, clear turquoise. *Poster: tiny Pokey on a tiny stump, and a fish the size of a sofa hanging in the air beside him.*

**THE STORY.** Right after the opening scene, where he hears it is noon and goes anyway (`storyWorlds.ts:244-245`). He feels impatient, then delighted: he has found something he is fast at.

**PIECES**
- HAVE, swim branch: clear and gray water, the dive and leap (`openWater.ts`, `swim.ts`). HAVE: a far view for the black tree (`pieces/viewPiece.ts`).
- NEW **A, Rings, then up**: rings for about a second, then something comes straight up, at a set place or under where he stood when the rings began. S-M. Fish 6-1; spear 6-2, 6-3, 6-5 to 6-9, boss.

**EASY / NORMAL.** Easy: one jumper at a time, longer rings, wider knees; none ever lands on a stone. **Tries lost: child 3, grown-up 1. About 2 min 20 s.**

---

## 6-2 Flat Water
**THE ONE WHERE** you can walk on the top OR the bottom.

**FROM THE GAMES. Strider leads:** a hero who is as happy on the underside of a thing as on top of it. We carry it as one move: **roll under the root, roll back up.** **Earthworm Jim gives the thing in the
pit:** it is waiting, it is going to eat somebody, and it has dreadful table manners. That is what keeps this funny. (The scout worried this leans on World 3's hanging. There he hung because the
roof was low. Here he flips sides, any time he likes, and choosing is the game.)

**THE LEVEL**
1. Two in the afternoon. A long root over a clear pool, so a fall is only a swim. Hold down: he rolls under and hangs by his toes. Flick up: he rolls back on top. Petals go over, under, over.
2. **A crab comes along the top.** It will not go round him. He rolls under; it clicks past over his fingers. Still over clear water.
3. **Now gray.** He is on a high root, and beside him the low one gets rings under it, then a spear, poking up, feeling about. So hanging there would be a mistake. He sees that before he has to know it.
4. **Both, one after the other.** Crab: go under. Rings: come up. Three short roots of this.
5. A polite cough under the water. A bubble. A fishbone floats up. A spoon. Dot, PROPOSED: "It's got cutlery. Pokey, why has it got cutlery?" He knocks one fruit in; the rings rush off to it. The only time he feeds it.
6. **The bend.** The root turns up into a tree and over again. He climbs its side, goes along its underside high in the leaves, and comes down the far side. This is the way up, plain as a road.
7. **The turn: the root has gaps in it.** From hanging he lets go and catches the next one, under to under. Then under to over, because a crab is coming.
8. **The crux** (below).
9. Safe on a high root. The spear comes up one last time with a napkin on it, dabs, and sinks.

**THE CRUX, "the long table", about 20 s.** One huge root, cut in five. A crab (go under). Rings (come up). Two crabs with a space between them: under, up into the space, under again. A hand-to-hand gap. Rings
under the last piece, so the last move is up and off at a run. The whole first piece shows from the flag, and nothing moves until he steps on. **THE BRAVE WAY:** the lowest root, all of it hanging,
petals the whole length, the spear passing just under his toes.

**THE PICTURE.** Flat, bright, shadowless afternoon. Pewter water, pale sky white, one hot orange crab. *Poster: Pokey hanging upside down, calm, face to face with the tip of a spear.*

**THE STORY.** The first long look at who lives here, never seen, only heard eating. It makes his boss line true before he says it: "I'm taller upside down." (`storyBosses.ts:120`)

**PIECES**
- HAVE: hanging and creeping along a root, and catching the next line from a fall (`rope.ts`, `direct/lay.ts` LineRow); fruit that is knocked down (`w4Play.ts` FruitTree). A from 6-1, now the spear.
- NEW **B, Roll under, roll up**: hold down on a marked root and he goes to its underside; flick up and he is back on top. S-M. 6-2, 6-3, 6-8, 6-9, boss.
- NEW **C, The crab on the root**: walks its root end to end and turns. Its walk and snap are painted (`reference/animation-sheets/crab`); I found no crab in play. S. 6-2, 6-4, 6-8, 6-9.

**EASY / NORMAL.** Easy: two seconds between crab and rings, and the gaps have clear water under them. **Tries: child 4, grown-up 1 to 2. About 2 min 30 s.**

---

## 6-3 Root to Root
**THE ONE WHERE** you ride a stampede. It is very slow.

**FROM THE GAME: The Lion King.** Two things everyone remembers: the bright song level where the platforms are animals, and the stampede that beat them. We carry both in one joke: **everybody's back is a step, and
then everybody goes at once.** At two miles an hour. (The scout offered only the mood. The stampede is what makes it a whole level.)

**THE LEVEL**
1. Late afternoon, clear water, narrow channel. A gray rock breathes out. It is a manatee, old and enormous. He steps on; she drifts him across, chewing. Dot, PROPOSED: "Finally. Somebody slower than you."
2. **Turtles.** Each holds him a moment, shivers, and sinks. Over clear water, so he can learn it wet.
3. **The heron.** Her head goes down to fish and up to swallow. Step on low, step off high. She has never been so insulted.
4. **Caimans, asleep in a row.** Their backs are a fine road. Then one yawns, slowly, wide: do not be on that end.
5. Now over gray: turtle, heron, turtle, caiman. Each one he knows, in an order he has to read.
6. **The rest.** He rides one manatee under low arches and hangs from an arch while she passes beneath, then drops on the next one. Calm, clear, safe. It is the crux's lesson in disguise.
7. The water starts to tremble. Lots of rings, small ones, everywhere. The birds go up. Dot, PROPOSED: "Is that... are they RUNNING?"
8. **The crux** (below).
9. The last and biggest manatee takes a breath and lets it out: *whoosh*. Leaf open, he goes up on it to the high bank. The herd can't fit through the roots here. One calf waits, looking back at him, until he is out of sight.

**THE CRUX, "the stampede", about 22 s.** It starts when he steps on the first back. The herd goes down the gray channel at a stroll. Each back sinks after about four seconds, bubbles at the nose first, and the next back is
always already there. Three hops. A low arch: catch it, hang, let two go under, drop onto the third. A gap where the calf is: small, and quick to sink. Rings between the last two. Upright shows the
back he's on and the next one; that is all he ever needs. **THE BRAVE WAY:** ride the calf from the arch to the end. It bobs, it wanders, and it has the best petals.

**THE PICTURE.** Low honey light. Amber, warm gray, rose. *Poster: thirty manatees, thundering along at a stroll, and a sloth standing on the front one like a general.*

**THE STORY.** The warmest level, just before the world goes empty. He feels at home among slow people. The calf at the gap is the first goodbye; Dot's is two levels away.

**PIECES**
- HAVE: things that carry him (`ride.ts`); things that shiver and sink under him, and things that bite on a beat (`ride.ts`, `beatBrick.ts`, `pieces/padPiece.ts`); turtle and caiman art (`turtleArt.ts`, `caimanSprite.ts`);
  a rising spray that lifts his leaf (`pieces/fallsPiece.ts`); arches to hang from (`rope.ts`). A from 6-1, for the last two backs. B from 6-2, for the arch.
- NEW **D, The herd**: painted manatees, big and calf, each a ride that also sinks after a warning; the line of them starts when he steps on. M, mostly paint. 6-3 only.
- NEW **E, The heron**: a painted neck that goes down and up, on the lift that exists. S. 6-3 only.

**EASY / NORMAL.** Easy: backs stay up twice as long, the calf stays out of the line, and the channel is clear water, so a miss is a swim. **Tries: child 5, grown-up 2. About 2 min 30 s.**

---

## 6-4 Low Tide
**THE ONE WHERE** you dig a hole, and later you swim through it.

**FROM THE GAMES. Symphony of the Night leads:** you think you know the place, and then you get the whole of it again upside down. Here: out along the sea floor, home along its ceiling. **Terraria gives the digging, and what every
Terraria child finds out the hard way: water goes where you dug.** Together they are one idea: **what he opens dry, he swims wet.**

**THE LEVEL**
1. Low sun. The door is on the first screen, straight above him, far too high. Dot lands on it. PROPOSED: "It's up here! I'll wait. I'm very good at waiting." (She isn't.) The water is out, and the floor is mud and boats.
2. **Digging.** A soft, bubbly mound against a wall. Push against it and keep pushing: scoop, scoop, scoop, through. A petal. Next mound: a spoon. Next: a very cross crab.
3. Into the first wreck, lying on its side. Dig from cabin to cabin, hop the old planks that creak.
4. Out on the flats: long jumps over the gray puddles the tide forgot, crabs in between. Fall and it costs.
5. **Look up.** Petals on the ceiling. A lantern on a mast lying down. Things nobody could reach. He starts to notice; nobody tells him.
6. Two soft walls, high and low. He can dig one or both. It doesn't matter now. It will.
7. The far end: a canoe on the mud, and one last soft wall, dark and wet. He digs. A trickle. He climbs into the canoe and stands still. **The tide comes, because he let it in.** The canoe lifts him past everything he walked under. (The level's one long rest.)
8. **The turn, home over the top.** The boats have stood up. He dives through his own holes and leaps over what he left shut. Then the crux.
9. He floats up to that first door. Dot, who has been waiting for ages, is asleep.

**THE CRUX, "the mud wakes up", about 20 s.** All that digging stirred the bottom, and behind him the clear water starts to go gray, slowly. From the canoe: dive through his hole, up, leap the keel, down through the second hole, over
two floating barrels, one long leap to the mast, now standing up. He has walked every bit of it, so he is reading, not guessing. The mud never catches a child who keeps going; it catches one who goes back.
**THE BRAVE WAY:** dig both walls in beat 6. The low one is now a long tunnel with the lantern in it, and the mud behind.

**THE PICTURE.** Long low light, long shadows. Copper, wet violet, shell pink. *Poster: the same shipwreck twice, one above the other. Pokey walks under it; Pokey swims over it.*

**THE STORY.** The last level where everything is all right. He is showing off for Dot a little. His patience works perfectly: he stands still, and the sea picks him up.

**PIECES**
- HAVE, swim branch: clear water, and mud that spreads from one end once he passes a mark (`openWater.ts` mudStep). HAVE: creaking planks and crumbling floors (`mixer/catalog.ts`); a raft that floats up in a well, a start for the canoe
  (`puzzleKit.ts:102`); a painted canoe (`w6c#canoe` in `art/inventory/w6.json`). C from 6-2.
- NEW **F, Soft mud**: a wall that goes in three scoops while he pushes, and stays gone. S-M. 6-4, and one plug in 6-7.
- NEW **G, The tide he lets in**: water that rises to a mark and stays; boats and barrels float up with it. M. 6-4, 6-8, boss.

**EASY / NORMAL.** Easy: puddles are shallow and clear, and the mud wakes later and slower. **Tries: child 5, grown-up 2. About 3 min.**

---

## 6-5 The Spear (the spike; Dot's last level)
**THE ONE WHERE** you are lunch.

**FROM THE GAMES. Super Mario Bros. Wonder leads:** the flower that turns you into the snack, so you tiptoe past the mouths. The rules flip and you giggle. Here: **put the basket on, and you're not a sloth, you're lunch.**
**Sonic the Hedgehog 2 gives the friend who flies ahead and then drops out of the sky.** All level Dot lands on the next safe place. The thumb learns to follow her. Then she stops.

**THE LEVEL**
1. Dusk. Dot lands on a root ahead. He jumps to her. She flies to the next. Three, four, five, quick and easy. The child is now following her without thinking.
2. **The dock.** A row of lunch baskets, one otter soldier fast asleep. He walks into an open basket and stops: the lid drops, and he is a basket. He walks: he is a basket with feet. Dot is laughing too hard to breathe.
3. **The otter wakes.** His ears go up first. Then he turns. Stop, and you're lunch. Move, and he comes to see.
4. Real now: a jetty with gaps, gray below. Basket hops are short, so he goes between looks. Or he can climb out and be quick, and be seen.
5. **The raft.** Two otters, one each end, taking turns to look. He learns the space between them.
6. **The turn.** They pick him up. "This one's heavy," PROPOSED. They throw him, raft to raft to raft, and through the slats the child sees the night go round. Nothing to do but not sneeze. (The rest. And a laugh.)
7. The front raft. Rings. **The spear comes up and takes the basket in front.** Only tasting. There is a bite noise. He is second in the queue.
8. **The crux** (below).
9. Out of the basket, up the roots, both of them giggling in the dark. Dot lands ahead. He jumps to her. She lands ahead. He jumps to her. She lands on the last root. **She doesn't fly on.** The scene begins: "Pokey. I have to tell you something." (`storyWorlds.ts:249`)

**THE CRUX, "the queue", about 24 s.** Three rafts nose to tail, a dozen baskets, two otters. The front basket goes about every four seconds, so standing still is not safe for ever. Rings in front say *move back one*. Ears up say
*freeze*. Never both within 1.2 s. Two baskets back, over the gap to the next raft, freeze, over the last gap to the dock. The whole raft shows from the flag. Caught: the lid lifts, they stare. "This one's gone fuzzy," PROPOSED. A heart, and back to the last raft.
**THE BRAVE WAY:** the very front basket, the one that is next, has the best find in it.

**THE PICTURE.** Dusk on wide black water. Plum, ink, orange lantern light. *Poster: a long row of baskets on a raft. One has two eyes, and feet.*

**THE STORY.** The halfway chapter plays straight after: the last note, and Dot goes. The biggest laugh in the world, half a minute before the saddest talk. Nobody warns the child. The feet know first: she always flew on.

**PIECES**
- HAVE: rafts that carry him (`ride.ts`); "is he still?" (`stillness.ts`); a woven basket (`w3-new#root-basket` in the inventory); otter soldiers scampering, swimming and jabbing, painted and unused (`reference/animation-sheets/runners`).
  A from 6-1. Dot flying across once to show a landing (`pieces/showPiece.ts`).
- NEW **H, The basket he wears**: walk in and stop to shut the lid, short hops, flick up to climb out. S-M. 6-5, boss.
- NEW **I, The runners**: otters who look by turns, ears first. Needs a painted look and a turn. M. 6-5, boss.
- NEW **J, Dot goes first**: she lands on each next safe place and waits for him. S. 6-5, and I would use it again when she comes back in World 8.

**EASY / NORMAL.** Easy: one otter at a time, the spear takes a basket half as often, and being caught costs nothing. **Tries: child 6 to 7, grown-up 3. About 2 min 45 s.**

---

## 6-6 Lights in the Roots (alone)
**THE ONE WHERE** the light is shy.

**FROM THE GAMES. Super Metroid leads:** nobody tells you anything. You are alone, and small shy creatures teach you by doing it in front of you; you copy them. And light is a living thing that leaves if you're rough with it.
**Prince of Persia: The Lost Crown gives the thing you leave behind on purpose, because you'll need it there later.** Here: **Flicker's light makes the water clear, and he stays where you leave him.** (The scout's version is "run and the
lights fly off". I left that: it is World 3's listening for noise, and a level of only creeping is a slow walk.)

**THE LEVEL**
1. Night. The same kind of root Dot always landed on. Nobody on it. No tips. Flicker is on the strap, where the chapter left him (`storyWorlds.ts:275`). A spear rises, close. He bolts, up onto a bare twig. And under that twig, the water has a bottom.
2. So Pokey swims there. It is the only clear water in the picture; nobody needs to say it. A root to climb out on. Flicker flies to the next twig.
3. **He won't come if you rush him.** Stop beside a twig, and he comes and sits on it. That is the whole rule: stop, and the light comes to you. Taught over solid ground.
4. **One light, two waters.** He goes on: the pool behind goes dark. So hop everything you can in the dark, on pale roots, over rings that shine faintly, and save the light for the swim.
5. Longer: a pool, jumping roots, a pool. Where he stops decides which one is lit. Every twig can be used again, so he can't get stuck.
6. **The turn: leave him behind.** The way on is a drop from high up into a dark pool. So first leave the light at that pool, then climb round without it, in the dark, over the jumpers, to the high root. Look down. There he is, one small warm circle. **Let go.**
7. The quiet. A root, the night, the water. He looks to his shoulder, where she'd be. Nothing. Five seconds, no words.
8. **The crux** (below): now the light goes first.
9. Flicker sits down on the strap by himself. PROPOSED, Flicker: "You're slow. I like it."

**THE CRUX, "follow the light", about 22 s.** The widest water in the mangrove, all gray but one clear circle, and the circle is Flicker, flying. He dives under a root: dive. He hops it: leap. He weaves. He looks back, and he waits if you
fall behind. Drift out of the circle and rings start round you: one second to get back in. The circle fits an upright phone, so there is always enough to see. The child is copying, not being told.
**THE BRAVE WAY:** petals just outside the circle. In and out in under a second.

**THE PICTURE.** True night. Blue-black, moss, one drop of warm gold. No other lights at all. *Poster: black water from edge to edge, and one small gold circle with a sloth swimming in the middle.*

**THE STORY.** The loneliest level. Nobody explains, nobody jokes, nobody lands ahead. By the end he hasn't got Dot back; he has got somebody else who is shy. It is a slower, easier level on purpose: the child needs it too.

**PIECES**
- HAVE: a dark with holes of light in it, and "how lit is this spot?" (`lightField.ts`, `pieces/darkLights.ts`); Flicker's painted moves (`flickerClips.ts`); "is he still?" (`stillness.ts`). A from 6-1.
- NEW **K, Light makes it clear**: gray water that is clear, and safe, wherever a light falls on it; at the edge, rings and one second's grace. M, and the most important piece in the world. 6-6 to 6-9, boss.
- NEW **L, Flicker, who waits**: goes to the twig Pokey stops beside, stays there, and can lead along a path at Pokey's pace. S-M. 6-6; on the strap 6-7 to 6-9.

**EASY / NORMAL.** Easy: a wider circle, two seconds' grace, and the drop has a lit root under it. **Tries: child 4, grown-up 1 to 2. About 2 min 45 s.**

---

## 6-7 Through the Roots
**THE ONE WHERE** the bad water has to go somewhere.

**FROM THE GAMES. Ori and the Will of the Wisps leads:** you turn the old mill, the foul water runs clean, and you swim where you were afraid to. Here: **one wheel, three pools, and only enough bad water for one of them. You choose which.**
**Mega Man X gives the surprise that what you did over there changed it over here:** the pool you crossed on foot is a lake now, and it was you.

**THE LEVEL**
1. Before dawn, mist. A wheel, and a gray pool in the way. He turns the wheel. Gurgle: the gray goes up a fat root pipe, over his head, and away, Flicker flying along beside it. The pool fills up clear. He swims it.
2. Next pool: gray. It's *that* gray. PROPOSED, Pokey: "Oh. It was me."
3. **Neither kind is wrong.** Clear: he can dive, and go under. Gray: the logs float high, and he can go over. Both ways, tried once each, where a miss is a paddle.
4. **Trip one, under.** Gray sent right. Down through the left pool, a dive between roots, a soft mud plug to dig, up to a gate that opens for good.
5. **Trip two, over.** Gray sent left. The same pool, now logs and jumpers, up to hanging roots and a second gate.
   It swings open right across the left pipe and blocks it, so the gray slides away to the last pool, by the door. He watches it go.
6. The middle pool, the one with flowers and the little fish that follow him. A good minute's play in half a minute. Nothing to do but leap. (The rest. He will like this pool. That matters.)
7. **The turn.** The last pool is gray, the left pipe is blocked, and the only place left to send it is the pool he likes best. He can stand there as long as he wants. He turns the wheel. The little fish go up the pipe with the clear water. They're fine.
8. **The crux** (below), across his favourite pool.
9. The last pool is empty now: nothing left to fill it. On its floor, in plain sight by a pink bell, is the note Dot said he would find "by accident" (`storyWorlds.ts:255`). Meeca's letter to Grandma. The door, and the first light.

**THE CRUX, "the pool he liked", about 20 s.** The same pool, same shape, same flowers, and now it is gray. Everything he swam under, he goes over: log, log, a jumper between, hang under the arch, rings, the long jump out.
He knows the place by heart, so it reads before he starts, and it is a bit sad, which it should be. Flag at the wheel. **THE BRAVE WAY:** one more log, off to the side over two jumpers, has floated up to a ledge no dive could ever reach.

**THE PICTURE.** The gray hour before sunrise, all mist. Slate teal, silver, one line of peach. *Poster: a wheel twice his size, and three round pools like three moons, one of them dark.*

**THE STORY.** He gives up something nice to get on, on the night he lost somebody, and that is what turns up the letter. The note must move here from 6-2 (`finds.ts:451`): before the chapter, nobody has hidden it yet.

**PIECES**
- HAVE: a wheel to turn, painted (`puzzleKit.ts:94`, `w6WheelArt.ts`); a lift that floats up with water (`puzzleKit.ts:102`); the reset post and the "nobody gets stuck" proof (`puzzleKit.ts:105`, `puzzleCheck.ts`). A, F, K, L.
- NEW **M, One gray, three pools**: a wheel sends the gray to one of three pools along a pipe you can watch; logs rise with gray, gates drop with clear. M. 6-7 only.

**EASY / NORMAL.** Easy: two pools until the last part, and a sparkle on the wheel if he is lost. The puzzle itself never costs a heart; the crossings do. **Tries: child 4, grown-up 2. About 3 min 15 s.**

---

## 6-8 Stilt Climb
**THE ONE WHERE** you wait at the end of a branch, and a wave comes for you.

**FROM THE GAME: Muramasa: The Demon Blade.** Its best thing is that you are running through a painting, and the painting is alive: great curling waves, paper mist, a gold moon. I know that from memory and from Matt's own line, "hand-painted"; I checked no one scene.
Here: **one tall scroll, black ink at the foot, gold at the top, and the painted wave is his lift.** He climbs a picture. When he stands still at the tip of a branch, the wave gathers, and carries him up into the next one.

**THE LEVEL**
1. Black ink roots, white paper mist. A short, easy climb to a branch that sticks out over the water. He stands at the tip. The water draws back, holds its breath, curls. **A small wave breaks under him, its spray opens his leaf, and up he goes, one storey.** Over solid roots, so a miss is a soft drop.
2. **What a wave costs:** the water stays up where the wave left it. Gray, one storey higher. He brought it. So every wave takes him up, and takes the ground away.
3. The first real climb: ledges, a trunk, over and under the roots as in 6-2, with a crab on one.
4. **Second wave**, over a drop now. Two trunks to steer for; one has petals, one has the heart.
5. Violet mist. Swinging vines, one to the next. Rings on the high water, and the spear picks at the lowest ledges, so he stays off those.
6. A wide shelf and the view: the whole world he came through, small and dark below. Flicker is getting hard to see, which means it is morning. (The rest.)
7. **The crux** (below).
8. **The turn: the sun gets there.** It comes down the trunks from the top, and where it touches the water, the gray goes clear. All the way up it was chasing him. Now it's gold.
9. The last branch, right out over everything. He stands still. It draws back a long, long way. **The great wave.** Leaf open, eight seconds, up past the hardest climb he ever saw, through a flock of birds, steering for petals.
10. The top of the scroll. Dry stone, dry grass. The ruins.

**THE CRUX, "the black to the gold", about 25 s.** From the shelf: a swinging vine, a root to go under (crab on top), a second vine, two creaking limbs, a root to come over (rings below), and a last vine to the tip. The water comes up behind him but waits
whenever he rests at a flag, as today. Upright shows two holds ahead; sideways always shows the next hold and the water. **THE BRAVE WAY:** on the second wave, steer to the bare trunk on the far side, and climb it on creaking limbs alone.

**THE PICTURE.** Sunrise, bottom to top. Ink black, violet, gold. *Poster: one enormous curling golden wave, every claw of foam painted, and on top of it, on a leaf, a very small sloth.*

**THE STORY.** He is alone, he is tired, and this one morning is just beautiful. Nobody talks after the first wave. He gets here by standing still, and it is the most powerful he ever looks.

**PIECES**
- HAVE: a rising column that lifts an open leaf (`direct/lay.ts` sprays, `pieces/fallsPiece.ts`); a place that fills while he stands still (`patience.ts`); water that follows him up and rests at flags (`risingTide.ts`); swinging vines, creaking limbs (`mixer/catalog.ts`). A, B, C, G, K.
- NEW **N, The painted wave**: gathers while he stands at a branch tip, breaks, lifts, and leaves the water higher. Code S-M on the lift above; the painting is the real work, M. 6-8; I would keep it for this one level.
- Painted backdrops that change with height: art, M.

**EASY / NORMAL.** Easy: catch ledges under the vines, and the water stops a storey lower. **Tries: child 7, grown-up 3. About 3 min.**

---

## 6-9 Blackwater
**THE ONE WHERE** you hang on the leaf and let the noon in.

**FROM THE GAMES. Sonic & Knuckles leads:** the dark pyramid. You hang on the switch, the lights come up, the ghosts back off, and then, slowly, it starts to get dark again. **Demon's Crest gives the way across:** hover, catch the wall, rest, hover on. One move:
**glide to a vine; your weight pulls a giant leaf open; the light it lets in is your next safe place.**

**THE LEVEL**
1. Nearly noon, and pitch dark: the leaves have shut the roof. One vine with one thread of sun on it. He hangs on it. Far above, a leaf as big as a house folds back. A white shaft drops in, the water under it goes clear, and a spear he hadn't seen slides away from the edge.
2. He swims the lit pool. This leaf stays open. The next vine is past it.
3. **Glide and catch.** Leap, leaf open, drift, and the vine is in his hands, and *his weight opens the next one*. The first two are over lit water: a miss is a swim.
4. **Stiff leaves.** These swing shut again, slowly, after he lets go. The shaft gets thinner like a closing door. He sees one do it from a solid root before he needs to beat one.
5. Two stiff ones, over the dark. Miss while it's light: clear water, a swim, a root, go again. Miss in the dark: rings.
6. **The turn: light has a price.** In the shafts the crabs wake up and walk the roots. In the dark the roots are empty and the water isn't. Swim in light, walk in dark. He opens what he needs, and not everything.
7. A last root to stand on. In the bright, Flicker can't be seen at all. PROPOSED, Flicker: "You can't see me in this. I'm still here." (The rest. Four levels ago he lost Dot. He isn't alone.)
8. **The crux** (below).
9. **The biggest leaf of all**, over the biggest pool. He hangs on it. It creaks. He hangs. It goes. Noon comes down like a waterfall, all of it, everywhere, and there under the clear water is something the size of a ship, with nowhere left to hide. A lunch bell rings.

**THE CRUX, "four doors", about 25 s.** Four stiff leaves in a row. Pull, leap, glide down the closing shaft, catch the next, pull. The third vine is lower, so he has to let the leaf shut early and drop. The fourth is round a hanging root he must roll under. Each vine
is a rest: he can hang as long as he likes, and the light stays while he does. Only letting go starts the door. So a careful child can stop, look and breathe four times. **THE BRAVE WAY:** one leaf off to the side, over gray with no lit water at all, opens onto a high nest nobody else will ever see.

**THE PICTURE.** Late morning, locked out. Bottle green, near black, hard white shafts. (6-6 is blue-black and one soft gold circle; this is green and knife-edged. Side by side nobody mixes them up.) *Poster: a sloth hanging from a vine, pulling the lid off the dark.*

**THE STORY.** He is worn out and hasn't noticed. The note said not at noon, and he brings the noon himself. It teaches the boss without a fight: light, and he can't hide. Then straight in: "Nobody wades at noon. It is LUNCH." (`storyBosses.ts:117`)

**PIECES**
- HAVE: the glide (`glide.ts`); vines he catches in the air (`physics.ts` canGrabSwing, asked at `engine.ts:2610`: from reading it, a glide does not stop the catch, **not tried**). A, B, C, K, L.
- NEW **O, The pull-vine**: his weight opens a great leaf and its shaft; the leaf stays, or swings shut slowly once he lets go. S-M on top of K, plus the painted leaf. 6-9, boss.

**EASY / NORMAL.** Easy: leaves shut half as fast, and there is a lit pool under all but one glide. **Tries: child 8, grown-up 3 to 4. About 3 min.**

---

# At the end

## The new pieces, one list
| | Piece | Size | Levels |
|---|---|---|---|
| A | Rings, then up (fish, then spear) | S-M | 6-1, 6-2, 6-3, 6-5 to 6-9, boss |
| B | Roll under, roll up | S-M | 6-2, 6-3 (one arch), 6-8, 6-9, boss |
| C | The crab on the root (art exists) | S | 6-2, 6-4, 6-8, 6-9 |
| D | The manatee herd | M, mostly paint | 6-3 |
| E | The heron's neck | S | 6-3 |
| F | Soft mud he digs | S-M | 6-4, 6-7 |
| G | The tide he lets in, and boats that rise | M | 6-4, 6-8, boss |
| H | The basket he wears | S-M | 6-5, boss |
| I | The runners, who look by turns | M | 6-5, boss |
| J | Dot goes first | S | 6-5 (World 8 again) |
| K | Light makes gray water clear | M | 6-6, 6-7, 6-8, 6-9, boss |
| L | Flicker, who waits | S-M | 6-6, then on the strap 6-7 to 6-9 |
| M | One gray, three pools | M | 6-7 |
| N | The painted wave | S-M code, M paint | 6-8 |
| O | The pull-vine and its leaf | S-M | 6-9, boss |

Fifteen, where World 5 listed nineteen. The sizes are my guess from reading code, not an engine builder's word. **Build A and K first:** eight levels stand on one or the other. **If money is short, cut E first, then the crab waking in 6-9.** Joining the swim branch comes before any of it.

## The ramp, one line a level (Normal; tries lost = hearts, falls and put-backs)
| Level | Child | Grown-up | What the thumb learns |
|---|---|---|---|
| 6-1 | 3 | 1 | Look down, then step. Rings mean up. |
| 6-2 | 4 | 1 to 2 | Top or bottom: two warnings, two answers. |
| 6-3 | 5 | 2 | The ground is alive and leaving. Keep hopping, calmly. |
| 6-4 | 5 | 2 | What I do now changes what I can do later. |
| 6-5 | 6 to 7 | 3 | THE SPIKE: stop for ears, move for rings. |
| 6-6 | 4 | 1 to 2 | The breath: be gentle, copy the light. |
| 6-7 | 4 | 2 | Think, then cross. |
| 6-8 | 7 | 3 | Everything so far, going up. |
| 6-9 | 8 | 3 to 4 | Glide, catch, choose: the exam before the boss. |

World 5 ended at 5 to 6 for a child and 2 to 3 for a grown-up. World 6 opens gentler than that because a new world should, passes it at 6-5, and ends clearly above it. The middle dips on purpose, right where the story is saddest. These are targets, to be measured with the
bots, not measured numbers. Nothing in any level is a straight run longer than about two and a half seconds; the named rests are the only quiet spots.

## Why he presses "next"
6-1 ends with big rings going on ahead. 6-2 with a napkin: who IS that? 6-3 with a calf who can't follow. 6-4 with Dot asleep at the door, the last nice evening. 6-5 with Dot gone. 6-6 with a new friend on the strap. 6-7 with a letter and the first light.
6-8 with the ruins in sight. 6-9 with a lunch bell.

## Where a lead's ruling pinches
- **"Every tide moves because he did something"** helps everywhere. In 6-8 the crux also uses the water that follows him and rests at flags, which the ruling allows; if it plays like a race, take it out and let the waves alone raise it.
- **World 5 did rising steam and World 4 did spray lifts.** 6-8's wave uses the same lift underneath. What is different is that he calls it by standing still, and that it is a wave. If it looks like a puff of mist, it has failed.
- **Hiding from eyes** was 1-7. In 6-5 the hiding place walks, and standing still too long gets you eaten.

## Proudest of: 6-9
One move does everything: the vine is his rest, his switch, his light and his launching pad. A child learns it in one try with no words, it is hard because of the child's own nerve and never because of a clock running over their head, and he arrives at the boss having already learned how to beat him.
(6-3 is the one I'd most like to see a five-year-old play.)

## Trust least: 6-6
It asks a child to understand "the light stays where I leave it" with nobody explaining, in the dark, on a small upright screen. Beat 6, the drop into the pool he lit earlier, is the best moment in it and the likeliest to be missed. **Before anything is painted, build it as a gray-box toy and hand it to a child.** If they don't get it by the
third twig, drop the leaving-behind and keep the following: the crux still works, but The Lost Crown would then be down to a touch, and Matt should hear that. Second least: 6-5's crux, two warnings that mean opposite things. It lives or dies on that 1.2 seconds.
