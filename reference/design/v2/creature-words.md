# The creature book and How to Play: words for 0.10.31 (W8-PITCH-1, Wed 12-30)

For ENG-W6A, fitted to the list of 12:49 PM and the answer of 12:50. To paste from: `cards.json`, `howto.json`, `more.json` in `creature-words/` (this page is made from them by `page.py`; `check.py <commit>` counts them). Tips 12 words at most, stories 2 or 3 sentences and under 45 words, counted by the script; no name is one of the old cards'.

Cards: all whose painted picture is good go in (the lead); ON THE LIST were asked for by name. How to Play: the 8 ON THE LIST go in, the spare ones are for one level each and wait.

**A card opens when its level is cleared,** so it says what happened there and nothing that comes later: *Somebody Hungry* never says he is the Reaver, the otters guard "somebody's lunch", *The Lamp Thrower* never says who throws.

**Taken from** the levels' own files and the picture sheets: READ, not played by me. Checked in the code: what a fall costs, how stars are given, that spiders and the pangolin mom can't be landed on. Whoever builds a level and finds a word untrue: say so, the word goes.

**For the lead:** the lists of the old stories and of Pokey's lines both say "Change them only with his OK". So these go to Matt first.


**For ENG-W6A:** "Not this one!" opens only when a spider or ant is near, so clearing 3-9 could open it too; "Snakes from above" is opened by nothing and could go. A line without a glyph is a lifted thumb: there is no picture for that yet.

## Looked at on the built game (t-eng-w6a 9117ba4572, 12-30, 1:40 PM)
Every stage set as cleared; 45 cards opened one by one and 12 pages of How to Play, upright (390 x 844) and sideways (844 x 390). **The pictures fit the words, all of them.** Nothing runs out of its box upright. (`cards.mjs`, `howto.mjs`)
1. **Sideways Dot's tip is cut off on every card,** the old ones too: only the tops of its letters show at the lower edge (`cut-off.webp`). The picture is a strip over the text, and the text has no room. Sideways the picture belongs on the left and the words on the right.
2. **How to Play upright shows one line and hides the rest,** with about 120 px of empty screen above the card and as much under it (`cut-off.webp`, right). Nothing says that one can scroll. The card may be as tall as the screen allows.
3. **"Coming up in World 2" stands on an OPEN page** ("Water"; "Not this one!": "Coming up on your travels"). Both are open because he has been there: "Learned in World 2", "Learned in World 3". Old words, not new ones.
4. **DOT SAYS SOMETHING UNTRUE IN 4-4, in the released game:** "Soldiers' ropes! Grab on. Tap once to let go." ENG-W6A tried it: a tap does nothing there. The engine says so itself (engine.ts, at the soldiers' line: "only a jump or Down lets go, 4-4"). **New: "Soldiers' ropes! Grab on. Flick up to let go."** (`say.4-4.ropes`)
ENG-W6A's three changes to my words are right, and stay.


## World 3

**The Giant Sloth** (3-3, `giant_sloth`, ON THE LIST)  
*Tip:* Slide along while it walks. Lift your thumb when it stops.  
Its footsteps shake the whole grotto, but it is old, gentle and blind, and it was never after anybody. It only stops to listen because it hears something small. Pokey had no idea sloths came in that size.

**The Pangolin Mom** (3-9, `pangolin_mum`, ON THE LIST)  
*Tip:* Flick up over her roll. Then bring her baby down to her.  
She rolls up and down her lane in a ball and won't stop for anyone, because her baby is stuck up on the bank. Once he was back she uncurled. Then she had a good look at who had been jumping over her.


## World 5

**The Polite Chairs** (5-2, 5-8, 5-9, `polite_chairs`, ON THE LIST)  
*Tip:* Slide back to face them, and they freeze. Never sit down.  
The Queen's chairs bow when a guest goes by. They have waited years for one who stays, so they creep a little closer to be sure. No one has told them that the creeping is why guests leave.

**The Cake Beetles** (5-3, `cake_beetles`, spare)  
*Tip:* Fast asleep, and hard as a plate. Flick up and step across.  
The beetles came to the tea table for one bite of cake, and that was a while ago. They breathe slowly and don't notice feet. "Must be good cake," said Pokey, and kept walking.

**The Just-a-Minute Crowd** (5-7, `minute_sitters`, spare)  
*Tip:* They only sat down for a minute. Climb past them. Don't join.  
Everyone in this tree was on the way somewhere until they saw a cup of tea and a soft place. They sat down for just a minute. The tea is still warm, and that's the part Pokey doesn't like.


## World 6

**The Manatee and Her Calf** (6-3, 6-9, `yawning_manatee`, ON THE LIST)  
*Tip:* That gray rock is her back. Flick up and ride along.  
She looks like a rock until she yawns, and then Pokey yawns, and Dot yawns, and there goes the morning. When her whole family moves at once it's a stampede, though a slow one. Her calf is always last.

**The Cross Crab** (6-4, `cross_crab`, ON THE LIST)  
*Tip:* Slide into the mud to dig. Somebody may be home.  
The crab had a good thick wall of mud in front of him, until a sloth came through it. He snapped twice and stood his ground. Pokey asked if it was his wall, which it was, and said sorry.

**The Otter Lookouts** (6-1, 6-3, 6-5, 6-9, `otter_lookouts`, ON THE LIST)  
*Tip:* Lift your thumb while they look. Move when they turn away.  
The otters watch over somebody's lunch, by turns, so that one of them can always nap. A basket with a sloth in it is still a basket. A basket that giggles gets a second look.

**Somebody Hungry** (6-2, `somebody_hungry`, spare)  
*Tip:* Knock fruit in, or roll under a root and lift your thumb.  
Somebody strolls along under the gray water, in step with whoever is above it. He pokes at feet with a spear, misses by an inch and says excuse me. Pokey thinks that's worse.

**The Fishing Heron** (6-3, `fishing_heron`, spare)  
*Tip:* Step on while her head is down. She swallows, up you go.  
The heron keeps her head low until there is a fish, and high until it is swallowed. She has never asked who is standing on it. She may be polite, or she may not have noticed.


## World 7

**The Ten Stone Friends** (7-3, `stone_friends`, ON THE LIST)  
*Tip:* The first one you sit down is your first step up.  
Ten stone animals waited in the court for somebody to give them back their chairs. Pokey did, one by one, and the chairs made a stair. The toucan opened one eye, had a look at him, and moved over.

**The Stone Sentry** (7-5, 7-8, 7-9, 7-10, `stone_sentry`, ON THE LIST)  
*Tip:* Tap to wake him. He walks where you walked, a moment late.  
He has slept standing at the same door so long that there's dust on his feet. Knock, and he lifts his moss like a hat, bald as an egg under it. Then he comes along, politely, and doesn't ask where.

**The Stone That Laughs** (7-7, `laughing_stone`, ON THE LIST)  
*Tip:* Slide into it to push. You can't pull, so think first.  
A small round stone sleeps on the hillside. Push it off the wrong edge and it laughs, and it still doesn't wake up. Pokey is seeing it home, which isn't far, just mostly the wrong way.

**The Face That Sneezes** (7-2, `sneezing_face`, spare)  
*Tip:* Stand on its nose and lift your thumb. Wait for it.  
A face as big as a house is set in the old wall, with moss up its nose. It had held still for longer than anyone can remember. Then Pokey stood on it for one breath, and that did it.

**The Rolling Heads** (7-4, `rolling_heads`, spare)  
*Tip:* Stay on top. Slide sideways, and it leans that way next.  
Two great stone heads lost their bodies a long time ago, and rolling is all they have left. They sleep until someone leans. Then they go down through the whole temple, floor by floor, with their eyes wide open.

**The Climbing Stones** (7-2, `climbing_stones`, spare)  
*Tip:* Flick up onto one. Two eyes open where it comes out next.  
These stones have lived in the same wall forever and never once seen the top. Then a sloth started up it. They go in, they come out a little higher, and they look at him as if this was their idea.


## World 8

**The Catching Monkeys** (8-3, `night_catchers`, ON THE LIST)  
*Tip:* Hang on. Flick up when somebody holds out her hands.  
The night monkeys play catch until the moon goes down. Tonight they have Pokey, who is rounder than a mango and says thank you. If her eyes are shut, don't fly to her yet.

**The Offended Moth** (8-5, `offended_moth`, ON THE LIST)  
*Tip:* Touch her and you hold on. Flick up to push off.  
All she wants is to visit her flowers in peace, and a sloth keeps grabbing her feet and kicking off. He says sorry every time, and he means it every time. She forgets all about him when there's a lamp.

**The Seven Sleepwalkers** (8-7, `seven_sleepwalkers`, ON THE LIST)  
*Tip:* Lift your thumb in their way, they turn. Hang, they cross.  
Seven little ones share one nest. On the darkest night they all got up and walked off in their nightcaps, sound asleep, and left the beds warm. Dot counted them home, a little slower each time.

**The Dream Tapir** (8-2, `dream_tapir`, spare)  
*Tip:* It sleeps wherever you wake. Flick up onto its back.  
The tapir follows Pokey through every dream because it likes the company, though it likes fruit better. Wherever he wakes up it is already there, asleep. He tries not to take the fruit part personally.

**The Three Who Come** (8-9, `three_cubs`, spare)  
*Tip:* Tap to call. They run to you, and so do the moths.  
Three small cubs can't find their way home in the dark, so they come at a run when Pokey calls. So do the big moths. He asked the moths to stop, and they came to that too.

**The Dozer** (8-6, `the_dozer`, spare)  
*Tip:* Land softly beside her. When she turns over, up you go.  
The Dozer is the biggest sleeper in the wood, with her own wing for a blanket. When she rolls over, anybody close by goes straight up in the air. She has no idea.

**The One Who Pretends** (8-8, `the_pretender`, spare)  
*Tip:* She creeps out behind you. Turn around and walk at her.  
Everybody in the big tree is in bed, and one of them has an eye open. Look at her and she stands there asleep, with one paw in the air. Look away and she isn't there.


## World 9

**The Ocelot Who Likes It Warm** (9-2, `warm_ocelot`, ON THE LIST)  
*Tip:* He's stuck in the hole. Stand on him, and he pops out.  
Hot air comes up through every hole here, and this ocelot thinks that's the best thing about the place. He floats up on it, round as a pillow, and gets stuck. He's cross until he pops out, and then he waves.

**The Branch with Knees** (9-3, `branch_with_knees`, ON THE LIST)  
*Tip:* Tap to swing under it before an ember rolls by.  
Pokey had been walking on it for a while when it took a step. It's a stick insect, and it is so afraid of fire that it goes stiff. When he went first, it followed.

**The Long Sleepers** (9-7, `long_sleepers`, ON THE LIST)  
*Tip:* Flick up and walk over them. They sigh, and sleep on.  
The ocelots of the ash got their mud at last, lay down in it, and have been asleep ever since. They stretch out so far that Pokey crosses them like a bridge, from tail to ears. One of them sighed.

**The One Made of Smoke** (9-7, `smoke_one`, ON THE LIST)  
*Tip:* Missed a few times? Watch how it pulls, and do the same.  
Somebody made of smoke keeps turning up ahead of Pokey, about his size, with the same long arms. It flies the hard ones first, so he can see how it's done. Later it sat at a table for two, and gave him its chair.

**The Sock That Hops** (9-9, `hopping_sock`, ON THE LIST)  
*Tip:* Take it along for the hot floor. It always hops back.  
It lay in the first room, one large sock, and it was in every room after that. By the third it had eyes. At the last door it looked up at Pokey, who has hands, and it went in holding one of them.

**The Lamp Thrower** (9-4, `lamp_thrower`, spare)  
*Tip:* Flick up over a low coal. Slide down under a high one.  
Somebody in the dark throws hot coals down the road. They miss Pokey and light the lamps behind him, one after another. It's either terrible aim or the kindest thing that has happened to him all day.

**The Ocelots of the Ash** (9-6, `hot_ocelots`, spare)  
*Tip:* Stand still beside one. He takes the mud and falls asleep.  
The ground in the ash fields is too hot to lie on, and no one there has slept in days. They don't want to eat Pokey, they want his mud. The big ones ask, and the little ones grab.

**The Worn-Out Little One** (9-6, `worn_out_one`, spare)  
*Tip:* Too tired to grab. Give his mother the mud. She'll bring it.  
The other little ones pop out of the ash and snatch. This one just lies there and looks. His mother gave him the only coat of mud she had, and sat back down on the hot ground without one.

**The Light Behind Him** (9-8, `light_behind`, spare)  
*Tip:* It goes where you went. Stop at a knot, and it waits.  
It goes where Pokey went and hops where he hopped, a moment later. Every lamp he walked past, it lit. He ran from it most of the way up the tower, which is how they both got there.

**The Belly-Up Jaguars** (9-1, `belly_jaguars`, spare)  
*Tip:* Come down on a full belly. That one throws you highest.  
On hot days the jaguars lie on their backs and leave their bellies to the breeze. Breathed in, one of them can throw a sloth over a rock. Breathed out, she can't be bothered.

**The Hopping Boulder** (9-5, `hopping_boulder`, spare)  
*Tip:* It hops after you. Flick up and land on top of it.  
It's round, it's heavy, and it goes wherever Pokey goes. It turns his black steps red again and seems to think it's helping. By the top of the tower it had sat down beside him, and he was too tired to argue.


## How to Play

**Stand still** (3-3, `still`, ON THE LIST)  
Some things only happen for a sloth who waits. Glowworms light up, and curled ferns open into a bridge.
- Lift your thumb in the dark: **Glowworms wake**
- Lift your thumb by a curled fern: **It opens**
- *Locked page, Dot's hint:* Try doing nothing. You're good at it.

**Chimes, then wind** (4-4, `chimes`, ON THE LIST)  
The chimes ring before a gust comes, and they swing the way it will blow.
- Lift your thumb on a rope: **Hold tight till it's over**
- Flick up when they swing your way: **Let go of the rope and ride it** `up`
- Flick up with the wind behind you, and hold: **Open the leaf and go far** `up`
- *Locked page, Dot's hint:* Something rings before it blows.

**Don't sit** (5-1, `sit`, ON THE LIST)  
In the Queen's garden, bark holds and soft doesn't. Stop on something soft and Pokey starts to settle in.
- Keep sliding: **Walk off it in time** `run`
- Slide left and right: **Wiggle free if he sat down** `run`
- *Locked page, Dot's hint:* Bark is safe. Soft isn't.

**Warm air** (5-5, `warm`, ON THE LIST)  
Warm air and steam lift a sloth with a leaf open. Over a teapot, the lid rattles first.
- Flick up, and hold your thumb there: **Open the leaf and rise** `up`
- Slide left or right: **Steer off at the top** `run`
- *Locked page, Dot's hint:* It goes up. So could you.

**Swim** (6-1, `swim`, ON THE LIST)  
In clear water Pokey is quick, and he knows it. If you can't see the bottom, get out: that water is somebody's.
- Hold your thumb where you want to go: **Swim there** `run`
- Slide down: **Dive** (let go and he floats back up) `down`
- Flick up at the top: **Leap out** `up`
- *Locked page, Dot's hint:* Sloths are slow everywhere but here.

**Under the branch** (6-2, `under`, ON THE LIST)  
A sloth is as happy under a branch as on it. On a pale, claw-worn one he can roll right around.
- Hold down on a pale root: **Roll under and hang** `down`
- Slide left or right: **Creep along** `run`
- Flick up: **Back on top** `up`
- *Locked page, Dot's hint:* Which side of a branch is the right one? Yes.

**Dig** (6-4, `dig`, ON THE LIST)  
Soft mud gives way if he keeps at it. Three good shoves and the hole stays open.
- Slide into the mud and keep pushing: **Dig sideways** `run`
- Stand on it, slide down and hold: **Dig down** `down`
- *Locked page, Dot's hint:* That's no wall.

**Knock first** (7-5, `knock`, ON THE LIST)  
In the ruins a punch is a knock. Some stones are asleep standing up, and one who is woken politely comes along, walking where you walked.
- Tap in front of him: **Knock** `tap`
- Walk on: **He follows, a moment late** `run`
- *Locked page, Dot's hint:* He's asleep, not gone.

**In the basket** (6-5, `basket`, spare)  
Inside a basket Pokey is just a basket, as long as he holds still while the otters look.
- Slide left or right: **Shuffle** `run`
- Lift your thumb: **Sit still, like lunch**
- Flick up: **Hop out** `up`
- *Locked page, Dot's hint:* Nobody looks twice at lunch.

**Cracked tiles** (7-1, `cracked`, spare)  
A cracked tile falls a moment after the first step. Run on, and it was a road. Step back, and it drops on whatever is below.
- Keep going: **Cross it** `run`
- Step on, then step back: **Drop it** `run`
- *Locked page, Dot's hint:* It holds. For now.

**Push a stone** (7-7, `push`, spare)  
Lean on a round stone and it rolls. Pokey can push it but never pull it, so look where it will end up first.
- Slide into it and hold: **Push** `run`
- Lift your thumb: **It settles**
- *Locked page, Dot's hint:* It goes. It just doesn't come back.

**The sleepy flower** (8-2, `bloom`, spare)  
Hang from the big flower and let go, and Pokey dreams. In the dream other branches are there. Another flower wakes him up.
- Jump to the stem and keep your thumb down: **Hang on** `hold`
- Lift your thumb: **Fall asleep, or wake up**
- *Locked page, Dot's hint:* Close your eyes, and there's a branch.

**Thrown and caught** (8-3, `caught`, spare)  
The night monkeys throw Pokey from one to the next. Fly only to one whose eyes are open. Shut eyes don't catch.
- Flick up near the top of the swing: **Fly to the next one** `up`
- Hold your other thumb to one side: **Swing wider** `run`
- *Locked page, Dot's hint:* Somebody up there has her hands out.

**Swoop** (8-6, `swoop`, spare)  
The leaf folds when you let go and opens when you hold. The longer he falls, the higher he comes up.
- Lift your thumb: **Fold the leaf and dive**
- Put it down again and hold: **Open it and swoop up** `hold`
- *Locked page, Dot's hint:* To go up, go down first.

**Wall and bridge** (8-7, `bridge`, spare)  
Sleepwalkers go straight on, whatever is there. Pokey can be a wall, or he can be a bridge.
- Lift your thumb and stand in their way: **They turn around**
- Step off into the gap: **Hang there, and they cross** `run`
- *Locked page, Dot's hint:* You are the bridge.

**Call** (8-9, `call`, spare)  
The little ones run to the spot where he called. So do the big moths, so call, and then don't be there.
- Tap: **Call** `tap`
- *Locked page, Dot's hint:* Come!

**The bouncing stick** (9-1, `stick`, spare)  
Come down on the stick and it throws him up again. Hot ground burns a little off it each time.
- Jump, and keep your thumb down: **Bounce** `hold`
- Slide down in the air: **Push it in: higher off hard ground, a tree in soft earth** `down`
- Lift your thumb: **Stand**
- *Locked page, Dot's hint:* The ground is hot. The stick doesn't mind.

**Let it by** (9-4, `coals`, spare)  
A coal that flies past lights the lamp behind him, and a lit lamp opens the road.
- Flick up: **Hop a low one** `up`
- Slide down: **Duck a high one** `down`
- *Locked page, Dot's hint:* Let it by. It's not for you.

**Flip steps** (9-5, `flip`, spare)  
Black holds. Red sinks after a moment. Every landing turns a step over, so think about the way back.
- Flick to the side you want: **One flick, one step** `jump`
- *Locked page, Dot's hint:* Whatever gets landed on, flips.

**Bend the tree** (9-7, `bend`, spare)  
Hold on to the top of a tree and pull. The further it bends, the further he flies the other way.
- Slide back and hold: **Bend it** `run`
- Lift your thumb: **Let go and fly**
- *Locked page, Dot's hint:* Pull back. Wait for it.

**Two hands** (9-9, `hands`, spare)  
Pokey carries one thing in each hand and picks up what he walks over. With both full, something has to wait.
- Tap: **Put down what he picked up last** `tap`
- Tap at a shape in the dust: **Fit the thing into it** `tap`
- *Locked page, Dot's hint:* And three things.


## Put right (`creature-words/more.json`)

**How to Play, pages that are there already**

**Guardians** (`boss`)  
Every world ends with a guardian. Watch what he does, because that's what you'll use. Some are beaten that way, and some only needed somebody to work it out.
- Watch first: **See what he does** (a deep breath, a look, a light on the floor)
- When it comes: **Get out of the way, or send it back**
- When he's dizzy, or wide open: **That's your turn**
- *Dot's hint:* Every world has somebody at the far end.

**Sleeping snakes** (`sleepers`)  
Some snakes are fast asleep, right in the way. Look up. If a hive hangs over one, knock it down and he'll leave in a hurry. It only gives him a fright.
- Tap beside the vine the hive hangs on: **Drop it by the snake**
- No hive? Get beside him and tap: **Punch before he wakes**
- *Dot's hint:* Shh... zzz...

**Not this one!** (`nostomp`)  
Most animals can be landed on. Not a rolling pangolin, and not a spider. Go over them, not on them.
- Flick up as it comes: **Jump right over**
- *Dot's hint:* Some backs are not for landing on.

**Water** (`water`)  
Falling into a river costs a heart or a life. Jump from bank to bank, or ride the logs. There is water Pokey can swim in. It's clear to the bottom, and it comes later.
- Time your jump: **Land on a log** (logs drift, so aim ahead of one)
- *Dot's hint:* Sloths can swim, but not here.

**Each stage** (at the back)  
Most stages end at an **exit shrine**. Some ask for something first, like petals to gather: the yellow count at the top right shows how many. A few end by themselves, when what you came for is done. The last stage of every world has a **guardian**.

**Stars for a stage** (at the back)  
**One star** for finishing. **Two** for keeping at least half your hearts, or beating the clock where there is one. **Three** for losing no life, keeping most of your hearts, and doing it well: being quick, or gathering nearly everything, or something kind that the stage only hints at.

**Pokey's journal** (`STAGE_LINES`)

- 3-3: Something huge was walking over me, so I walked when it walked. It turned out to be a sloth. That explains the pace.
- 3-9: Everyone was running the other way. Most only needed something small. The cub needed somebody to sit with. I'm good at sitting.

**The journal's story beats** (`BEATS`)

- 5:1: Orchids everywhere. Cobwebs too. A table laid for two, and no one at it. I kept walking.
- 7:1: The stones in here have faces. They open their eyes when you step on them. I said sorry to every one.

**The card after 4-8** (`stageClue.ts`)

- Fruit Skins: A heap of fruit skins where the lookout sat. He wasn't mean. He was hungry.

**Guardians in the creature book**

- In place of "Defeated": **Settled**. True of one who was beaten, and of one who was not.
- While locked: Guardian of World {n}. Finish the 10th stage to meet it.

