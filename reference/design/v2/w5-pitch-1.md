# World 5 pitch 1: THE GAME (W5-PITCH-1, started 8:45 PM ET 12-20)

Lens: the truest carrying of each picked game's best thing into a rainforest sloth level. What a player of that game would
recognise and smile at, never a copy: no names, characters, art, music or levels from it. Design only.

**Built on:** the lead's base `5f2f0f18537066d3573ccdf04c0f14b921a1ac1b`; the scout's page (t-w5-scout); Matt's picks (8:40-8:48 PM).

**Where lines come from.** Every quoted line says its file. Lines marked PROPOSED are mine, 12 words or fewer; the lead writes the final words.
Note for the lead: the game's own 5-1 opening (`src/game/storyWorlds.ts`, chapter W5) differs from STORY-REWRITE: in the code Pokey
says "She got away from them." and Dot ends with "If she carved one, she carved more. She never leaves just one of anything. Watch
the trees." This pitch builds on the code's version: the world is a trail of Meeca's carvings, and each rule's carving sits in the
level that tests that rule (the five carvings are in `src/game/meecaLines.ts` and `src/game/meecaStage.test.ts:165`).

**The world rule I use (the scout's proposal, taken as is):** soft things make Pokey sleepy, bare bark never does. On a cushion, a
moss bed, a silk rug or a chair seat his eyelids droop; at full droop he sits and is held, like Meeca's trap chair, until he wiggles
free (no life lost). One step onto bark and he is wide awake at once. Standing still on bark is always safe, so it is never a timer.

---

## 5-1: Pac-Land, the walk in (how it moves)

**THE ONE WHERE:** Pokey strolls into the prettiest garden ever and finds secrets by standing still next to things.

**FROM THE GAME.** Pac-Land's best thing is a little hero let loose on a long, bright, storybook road: hop the little things in the
way, bounce over a lake on a springboard, and every so often lean on an ordinary object and a hidden prize pops out. A Pac-Land
player smiles at three things here: the steady walk-and-hop rhythm, the bouncy crossing over water, and the prize that appears when
you push against a plain thing. **The one way this level carries it:** Pac-Land's "push against it and a prize appears" becomes
Pokey's own signature: **stand still against a bare stump and something hidden comes out.** His best move pays from the first minute.

**THE LEVEL, beat by beat**
1. Off the wind lane onto the sanctuary floor. Wide, flat, bare bark, nothing that hurts. Orchids close one by one as he passes.
2. The first carving on a trunk: POKEY. DON'T SIT. M. (`meecaLines.ts`). Dot: "If she carved one, she carved more... Watch the
   trees." (`storyWorlds.ts`, said here as a reminder on the stage).
3. Small hops: fallen orchid pots, a rolled-up rug, a teacup on its side. Low, easy, one after another, like Pac-Land's hydrants.
4. **The first secret, taught.** A bare stump right on the path with a little sparkle. Pokey stops against it, and after a breath
   a petal pops out. Dot: PROPOSED "She hid things for you. Stand still and look."
5. A pond with lily pads and a springy bounce bloom on the bank: bounce, sail over, land on the far bank (the soft landing is grass).
6. **The polite trolley.** A tea trolley with a soft seat rolls slowly along the path from the right, stops in front of him, offers
   ("A seat, sir?"), then rolls on. Hop over it, or stand on bark and let it go by. The first one comes on a long flat stretch with
   plenty of room.
7. Two bark stumps hide secrets off the main road; one is up a short vine. The careful walker finds both.
8. Two trolleys at once on a gentle slope, one going each way; the bark stump between them is the safe place to stand and wait.
9. Last pond, a bigger bounce, then the trunk of the next carving's tree in sight as the stage ends.

**THE STORY.** The first afternoon in the sanctuary. Pokey is tired, sore from the fall, and amazed she got away. Dot is proud
and chatty about Meeca, and keeps looking at the trees for more carvings. Nothing in this level wants him yet except to offer him a seat.

**KEEP MOVING, NOT HURRY.** The road is a stroll. The trolleys only roll slowly and stop to offer. The reward for stopping is real
(secrets), but only on bark, so stopping is never the trap; sitting is. This sets the world's rule before it is taught in full.

**PIECES**
- Bounce bloom: HAVE (bounce mushroom, `src/game/mixer/catalog.ts`; a World 5 look may be new art).
- Swinging and climbing vines, orchid shelves: HAVE (`catalog.ts`).
- NEW: **stand-to-find**: stand still against a bare bark stump for about a second and a hidden petal pops out. Reused 5-3, 5-7, 5-8.
- NEW: **polite trolley**: a slow tea cart with a soft seat that rolls, stops to offer, rolls on; touching its seat makes him sleepy.
  Reused 5-6, 5-9.

**EASY vs NORMAL.** Easy: trolleys roll slower and wait longer between; the secrets sparkle more. **About 2.5 minutes.**

---

## 5-2: Cuphead, the set table (its mood)

**THE ONE WHERE:** All the chairs and teacups come alive and dance, and Pokey has to walk past them without sitting down.

**FROM THE GAME.** Cuphead's best thing is a 1930s cartoon come to life: everything bobs on the beat with rubber-hose arms and a
face, and the whole game is a string of big, bouncy set-piece encounters with title cards before and after. **The one way this level
carries it:** the set table is a **cartoon "boss" that never fights**. It has three dancing phases, like a Cuphead boss, but every phase
only *invites*. Pokey wins by walking through it without sitting. The scene has a slightly warm, old-film look (soft grain and a
sepia edge) only while the table is on screen, and a little title card of our own before and after it. A Cuphead player will grin the
moment the teapot starts bobbing on the beat.

**THE LEVEL, beat by beat**
1. A walk in. Furniture lines the path: still, ordinary, a bit too neat.
2. **The rule, taught safely.** A single cushion lies on a low step in the path. Stepping on it, Pokey's eyelids droop (a slow
   lid line across his face); step off onto bark and he blinks awake. Nothing can go wrong: there is bark on both sides. Dot: "Don't sit."
   (her rule list, STORY-REWRITE; the code's list may differ, the lead picks the words).
3. The second cushion: stay on it and he sits and is held, then wiggles free (the trap chair Meeca met). No life lost. Dot:
   PROPOSED "Off the soft stuff. Bark is safe. Bark is always safe."
4. **The table's title card**, then **phase 1: the chairs.** The set table from the story stands in the path. As he comes close the
   chairs wake, bob on the beat, and scoot out to block the low road. The way through is the high road: up on the bark backs of the
   chairs (the hard wooden tops are safe; the seats are not).
5. **Phase 2: the cups.** The teacups hop off the table in a little line dance across the tabletop. Each cup's saucer is a hard step;
   each cup's cushion-soft napkin is the trap. Step on the saucers in the gaps of the dance.
6. **Phase 3: the pot.** The teapot bows, pours, and its soft warm steam drifts down over the far end of the table in slow waves.
   Steam makes him sleepy; standing tall on the bark rim between waves is safe.
7. Off the far end. The table sags, bows, and its chairs push themselves back in, beaten by good manners. Our own end card.
8. A short cool-down walk with one last cushion step to show the rule again, then the exit.

**THE STORY.** This is the table from the chapter (`storyWorlds.ts`: "Do sit. The pot is warm. It is always warm."; "Pokey looked at
the chairs. They looked back."). Pokey is tempted and tired; Dot recites rules faster and faster. When the chairs push themselves in,
Dot: PROPOSED "That was the most polite thing that ever tried to eat us."

**KEEP MOVING, NOT HURRY.** The table never runs a clock. Each phase loops slowly, and the bark parts (chair backs, saucers, the rim)
are always safe to stand on and watch. Only the soft parts are the trap, so he waits on bark and walks in the gap.

**PIECES**
- Trap chair (held, wiggle free): HAVE (`src/game/puzzleKit.ts`, `chair`).
- Teapot: HAVE (`puzzleKit.ts`, `teapot`), here as a dancing prop with its steam.
- Stage clock for the dance beats: HAVE as a type (`src/game/stageKit.types.ts`, `ClockPhase`); the pieces on it are new.
- NEW: **sleepy soft ground** (the world rule): soft things droop his lids; bark wakes him. Every level from here.
- NEW: **cartoon furniture art**: chairs, cups and a pot with faces that bob on the beat, painted on Hugging Face. Reused 5-6, 5-9.
- NEW: **set-piece cards and warm old-film look** for a set piece (on only while it is on screen). Reused 5-9.
- NEW: **warm steam**: soft drifting steam that makes him sleepy, in slow waves. Reused 5-6, 5-9.

**EASY vs NORMAL.** Easy: his lids droop half as fast and each phase's gaps are wider. **About 3 minutes.**

---

## 5-3: Castle of Illusion, the land of sweets (its mood)

**THE ONE WHERE:** Pokey crosses a giant tea party as tall as a forest, and doesn't eat a single crumb.

**FROM THE GAME.** Castle of Illusion's best thing is walking *into* a fairy-tale picture: whole lands made of one thing (toys, books,
sweets), smooth layered scrolling, and a dessert land with jelly that wobbles, cake you stand on and cookies that crumble. **The one
way this level carries it:** Pokey steps through a storybook door into a feast **seen at bug size**: the cakes are hills, sugar
cubes are steps, a spilled jelly is a wobbly bridge, and the far-off fork and spoon stand in the background like trees. A Castle of
Illusion player would recognise the wobble of the jelly and the slow, deep layers of the scenery straight away.

**THE LEVEL, beat by beat**
1. The carving DON'T EAT. M. (`meecaLines.ts`) on a trunk beside a tablecloth that runs off into the distance. He climbs a vine up onto it.
2. Sugar-cube steps up the first cake hill. Hard and safe, nothing soft. The first look across the feast.
3. **The wobbly jelly**, taught over a low gap: it bounces him like the bounce bloom, wobbling after. Safe landing below if missed.
4. **Cookie crumbs**: cookie ledges crack and give way a moment after he stands on them (the creaky limb's job, in cookie). First one
   over a low drop; whole again when he comes back.
5. **Sleeping beetles.** Beetles asleep where they ate, in the path (as in Meeca's room 2). A sleeping beetle's shell is hard: a safe
   step. The cream-soft cake top beside it is the sleepy trap. Dot: PROPOSED "Shells, yes. Cream, no. That's the whole rule."
6. A hidden bark stump among the crumbs: stand-to-find from 5-1, a petal for the patient.
7. Jelly, cookie and shell together across a wide platter, each easy alone, put in a row.
8. A long icing slope down to the table edge; climb down a hanging ribbon (a vine) to the forest floor.

**THE STORY.** Pokey's stomach is louder than he is. Dot keeps her wings clamped tight and does her sugar jokes. The beetles show what
a cake does. He never eats; the level gives him no way to.

**KEEP MOVING, NOT HURRY.** The cookies give way slowly; jelly is a bounce, not a dash. The level is full of offers to stop and have
one, and passing every plate feels proud. Standing on a shell or a sugar cube is always safe.

**PIECES**
- Bounce behaviour for the jelly: HAVE (bounce mushroom, `catalog.ts`). Giving-way behaviour for cookies: HAVE (creaky limb, `catalog.ts`).
- Beetle asleep where it ate: HAVE (`puzzleKit.ts`, `beetle`); here as a hard step.
- Stand-to-find: NEW in 5-1.
- NEW: **sweets art set**: jelly bridge, cookie ledge, sugar-cube step, cake hill, the fork-and-spoon background, painted on Hugging Face.
  Reused 5-9 (the Queen's table).

**EASY vs NORMAL.** Easy: cookies hold twice as long and the jelly lands wider. **About 3 minutes.**

---

## 5-4: Mega Man 2, the silk pads (its challenge)

**THE ONE WHERE:** Leaves tied with silk pop out over a big gap one after another, and Pokey learns the order, then walks across.

**FROM THE GAME.** Mega Man 2's best-remembered challenge is the blocks that pop in and out in a set order over a long drop: watch them
once, learn the pattern, then step across in time. Every player remembers that "aha". **The one way this level carries it:** over the
widest gaps, **leaf pads tied by silk pop out of a web in a set order**, each with its own pluck sound, stay a while, then fold away.
Pokey stands on bark and watches one round (standing still, his best move, is the studying), then walks across in step. The order is
slow enough for a sloth, and the pads are leaf, not silk, so stepping on them is allowed; grabbing the silk is not.

**THE LEVEL, beat by beat**
1. The carving HANDS OFF THE SILK. M. (`meecaLines.ts`).
2. **The silk line, taught safely**: a shining silk line hangs beside a real liana over a low gap with a soft landing. Grab the silk
   and it holds you, then drops you (Meeca's room 3). Dot: "Don't touch the silk. Don't admire the silk. It takes it as a compliment."
   (STORY-REWRITE's rule list; I did not find it in `src/game/story*.ts`, so the lead places it).
3. Swing on lianas across two gaps, silk lines hanging between them that look almost the same.
4. **The pads, taught.** Three pads over a short drop with a net under it: pop, pop, pop, in the same order every time. Stand, watch,
   go. Dot counts them out loud the first time.
5. A longer row of five pads, two of them popping at once, over a real gap. A bark post halfway lets him stop and watch again.
6. A liana swing that lands on a pad that only just popped: the two old skills together.
7. The widest gap: pads that pop in a zigzag (up, down, up), the full Mega Man moment.
8. A last calm stretch of bark and a vine climb out.

**THE STORY.** Dot keeps telling him not to admire the silk, and keeps admiring it. The web is being tugged somewhere above: the Queen
is near, and knows he is coming.

**KEEP MOVING, NOT HURRY.** Each pad stays long enough for a sloth to step on and off. Watching on bark is always free. The skill is
patience: learn first, then go, in one calm walk.

**PIECES**
- Silk line: HAVE (`catalog.ts`, "silk line (taught 5-4)"; `puzzleKit.ts`, `silk`).
- Swinging liana: HAVE (`catalog.ts`).
- Stage clock: HAVE as a type (`stageKit.types.ts`).
- NEW: **beat pads**: silk-tied leaf pads that pop out and fold away in a set order on the stage clock. Reused 5-6, 5-9.

**EASY vs NORMAL.** Easy: pads stay out twice as long and a net catches every first-row miss. **About 3 minutes.**

---

## 5-5: Shovel Knight, the golden posts (its challenge)

**THE ONE WHERE:** Pokey finds golden orchids that keep him safe, and has to choose whether to pick them.

**FROM THE GAME.** Shovel Knight's best-known dare is the checkpoint you can smash for treasure: keep it and you restart there; smash
it and you're richer, with no net. When you fall, your lost treasure floats where you fell, waiting for you to come back for it. **The
one way this level carries it:** the hardest stretch of the world so far has **golden orchid posts**. Leave the orchid and it is your
restart. Pick it and you get its petals, and you go on without that restart. If he falls after picking, his petals wait in the air
right where he fell, glowing, so one more careful try gets them back. It is the same choice Pokey gives Dot about the pouch: when
you're ready, not before.

**THE LEVEL, beat by beat**
1. A safe stretch: one golden orchid post on flat ground. Dot explains it. Picking it costs nothing here.
2. Rising warm steam from a big teapot spout: ride it up with the leaf glide (World 4's moves, World 5's look). First one is short and
   low, with a floor under it.
3. **The first real choice.** A golden post before a run of glides over orchid rows with a drop below. Pick or leave.
4. Glide, steam, glide: three gaps in a row between orchid rows, each one a little wider.
5. A soft cushion ledge you must cross quickly but not hurriedly: walk straight over, don't stop on it. (The world rule, under pressure.)
6. **The lost petals**: if he picked and fell, his petals float where he fell. Coming back for them is its own little dare.
7. Beat pads (from 5-4) high over a long drop, the hardest use yet, with a golden post just before.
8. The last glide lands on the branch where the orchids hang in rows. Nothing moves. They stand.
9. The pouch scene plays here (`storyWorlds.ts`, chapter W5_MID: "Then give it to him when you're ready. Not before." ... "Slow isn't stopped.").

**THE STORY.** Halfway through the world. Pokey is tired and steady; Dot keeps touching the pouch. The level's choice (keep the safe
thing, or take what it holds) is Dot's choice in small. At the last post, Dot: PROPOSED "You can keep it. Nobody says you have to pick it."

**KEEP MOVING, NOT HURRY.** Nothing is timed; the dare is nerve and careful feet. The steam is slow and floating. The only "keep
moving" is the cushion ledge, and walking over it at sloth pace is enough.

**PIECES**
- Warm air and leaf glide: HAVE (`catalog.ts` "warm air", `src/game/skills.ts` Leaf Glide); World 5 has no warm-air art yet.
- Beat pads: NEW in 5-4.
- NEW: **golden orchid post**: a restart post he can pick for petals; picked, it no longer restarts him. Reused 5-9.
- NEW: **lost petals wait**: petals picked and then lost on a fall float where he fell until he comes back. Reused 5-9.
- NEW: **teapot steam as warm air**: World 5's look for rising air (a spout and its steam column). Reused 5-8, 5-9.

**EASY vs NORMAL.** Easy: an extra plain post between golden ones, so picking is never a long walk back. **About 4 minutes.**

---

## 5-6: Mega Man 3, under the tablecloths (how it moves)

**THE ONE WHERE:** Pokey sneaks under the tablecloths while the spider butlers pour tea, and Dot is rude for him.

**FROM THE GAME.** Mega Man 3 added two things everyone remembers: the slide, which slips you through gaps too low to walk through,
and the robot dog who turns into the thing you need (a spring, a ride). **The one way this level carries it:** both, the sloth way.
The slide becomes **creeping low under long tablecloths**, the only place nobody can offer him anything; slow, but it fits where
walking can't. And Dot is the friend who becomes the tool: **Dot does the rude things Pokey can't**, tugging a drawer out into a step,
or yanking a tablecloth off a table so the bare wood is safe to stand on. That is NO TEA. BE RUDE. made into a move.

**THE LEVEL, beat by beat**
1. Dim and quiet. The carving NO TEA. BE RUDE. M. (`meecaLines.ts`).
2. **Creep, taught**: a long tablecloth hangs low over the path, with a safe gap at each end. Pokey drops low and creeps through;
   above him, a butler pours for nobody.
3. **The butler.** A polite spider butler stands in the path with a warm pot: "Tea, sir? It is always warm." (the Butler's line to
   Meeca, `meecaLines.ts:137`: "Tea, Miss? It is always warm."; "sir" is mine for Pokey). Talking to him gets a cup and a sleepy moment.
4. **Dot's first tug, taught.** A high cupboard; Dot flies up and yanks the drawer out ("Excuse me!" PROPOSED, very loud) and the drawer
   is a step up. Dot: PROPOSED "Somebody has to be rude. You're terrible at it."
5. Butlers pour in a slow three-count on the stage clock; the warm steam drifts down; creep past between pours.
6. **The tablecloth trick.** Dot grabs a cloth and pulls it out from under the china (the cups stay; the soft cloth is gone); the bare
   tabletop becomes a safe bark-hard step over a gap.
7. A row of tables: creep under one, climb onto the bare top of the next, creep again.
8. The polite trolley (from 5-1) rolls through the dim hall; creep under a cloth to let it pass.
9. A last butler bows them out. Dot, pleased with herself, takes a bow back.

**THE STORY.** Pokey is too polite to push past anyone. Dot, who is not, plays the rude one the carving asks for, and loves it. A
change of pace: hushed, dim, funny.

**KEEP MOVING, NOT HURRY.** Under a cloth nothing offers him anything, so he creeps on at sloth pace. The pours are slow; between them
there is always time.

**PIECES**
- Hang and creep: HAVE as his move (`src/game/stillness.ts` hanging creep; `src/game/hangCover.test.ts`); low-under-a-cloth creeping
  on the floor may be new: the engine line checks.
- Butler (blocks with tea): HAVE (`puzzleKit.ts` gate `look: 'butler'`, `meecaLines.ts`).
- Web zone: HAVE (`catalog.ts`, "web (5-6)").
- Cartoon furniture, warm steam, polite trolley, beat clock: NEW in 5-1, 5-2, 5-4.
- NEW: **Dot's tug**: Dot pulls one marked thing (a drawer, a tablecloth) and it becomes a step. Reused 5-7, 5-9.
- NEW: **long tablecloth**: a low cloth he can creep under, that hides him from offers. Reused 5-9.

**EASY vs NORMAL.** Easy: pours slower and the steam spreads less. **About 3 minutes.**

---

## 5-7: Sea of Stars, the big tree (how it moves)

**THE ONE WHERE:** Pokey climbs all over a huge tree, past sleeping soldiers, looking for a note hidden in plain sight.

**FROM THE GAME.** Sea of Stars moves like a toy box: almost everything you see, you can climb onto, hop down from or walk along, so
exploring is the fun, and there's always a little treasure tucked on a ledge you only reach by looking around. **The one way this
level carries it:** one **big tree to roam**, with many ways up (nets any way, vines, boughs, drawer steps from Dot) and treasures
tucked on its ledges, ending at a quiet camp where the soldiers who sat down are asleep in their chairs. The note is the treasure in
plain sight.

**THE LEVEL, beat by beat**
1. The foot of a huge tree. Three ways up are visible at once: a net, a vine, a stair of boughs.
2. The net, climbed any way, up and sideways. A petal tucked behind a bough you only see from the net.
3. A sleeping soldier in a soft chair on a bough, snoring, his cup halfway up. Asleep, never hurt. Walk quietly past.
4. Dot's tug (from 5-6): she pulls a drawer from a soldier's camp chest for a step to a high ledge.
5. A fork: the high road (nets, a stand-to-find stump with a petal) or the low road (boughs and a vine). Both meet again.
6. The camp: four soldiers asleep in silk blankets in a ring of soft chairs. A lantern on bark in the middle. The note sits on an
   empty chair, in plain sight, where nobody looked because nobody stands up here.
7. **The note.** Pokey stands by it and it lifts into Dot's claws (stand-to-find, the big one). Dot reads it and goes quiet.
8. Climb on up and out, past one last sleeper who mutters in his sleep.

**THE STORY.** The hidden note: Lieutenant Pell's blanket (STORY-REWRITE "Hidden note"; I did not find this note's text in
`src/game/story*.ts`, the lead places it). The sleepers show what a very still chair means. Dot reads the note out, then is quiet for
the rest of the climb. Dot: PROPOSED "Half of them are waiting for permission to stop."

**KEEP MOVING, NOT HURRY.** Curiosity pulls; nothing pushes. Every ledge is a choice, and the sleepers are the reason to keep going.

**PIECES**
- Nets: HAVE in the puzzle rooms (`src/game/puzzlePlay.ts`); a big level-sized net I did not find: the engine line checks.
- Climbing vine, boughs: HAVE (`catalog.ts`). Stand-to-find, Dot's tug, sleepy soft chair: NEW in 5-1, 5-2, 5-6.
- NEW: **sleeping soldier in a chair**: a guard asleep in a soft chair, set dressing that never wakes. Reused 5-9.

**EASY vs NORMAL.** Easy: the note glows a little from further off. **About 3.5 minutes.**

---

## 5-8: Guacamelee!, moon and shade (its challenge)

**THE ONE WHERE:** When the moonlight comes, some steps appear and others vanish, and Pokey walks with the light.

**FROM THE GAME.** Guacamelee!'s best dare is two versions of the same place laid on top of each other: some platforms are only there
in one world, some only in the other, and the fun is switching between them mid-jump. **The one way this level carries it:** the
moonflower light **swings slowly in and out on its own**, and there are two kinds of step: **moon steps**, there only in the light,
and **shade steps**, there only in the dark. Pokey can't flip it himself (no new powers); he reads the light's slow breathing and
walks with it. The prettier moonlit world is the softer, sleepier one; the bark is always in the shade.

**THE LEVEL, beat by beat**
1. Dusk. The carving DON'T STOP TO LOOK. LOVE, M. (`meecaStage.test.ts:165`), cut where Pell found her.
2. **Moon steps, taught.** A moonflower opens and closes on a slow breath; in its light, glowing petal steps appear over a short safe
   drop. Stand, watch, go.
3. **Shade steps, taught.** In the dark, a row of bark steps is there; when the light comes, they fade. Over a safe floor.
4. Both kinds in one row: step from shade to moon as the light swells.
5. **The view.** A stretch of the most beautiful painted moonflower valley. Standing still to gaze lets the moonlit soft moss creep
   round him and he gets sleepy; walking through it is lovely and safe. Dot chatters so he won't stand and stare.
6. Teapot steam (warm air) under a moon-step gap, so a glide carries him if the light goes.
7. A stand-to-find stump in the shade, for those who stop at the right place (bark, never moss).
8. The longest crossing: three breaths of light, moon and shade steps in turn, all of World 5's moves together.
9. Down out of the valley, back into ordinary dark.

**THE STORY.** Where Meeca stopped to look and was caught. Pokey sees why she stopped. Dot is quiet, then makes herself chatter.
Dot: PROPOSED "Don't look. I mean look. Look later. Walk now."

**KEEP MOVING, NOT HURRY.** The light breathes on its own slow cycle; walk with it and a path is always there. Waiting on bark in the
shade is always safe. Only gazing on the soft moonlit moss is the trap.

**PIECES**
- Moonflower and light: HAVE (`puzzleKit.ts`, `moonflower`, `glow`). Dark zone with World 5 art: HAVE (`catalog.ts`, "dark", art in 5).
- Steam as warm air, stand-to-find, sleepy soft ground: NEW in 5-1, 5-2, 5-5.
- NEW: **moon and shade steps**: steps that are there only in the moonflower's light, or only out of it, on the stage clock. Reused 5-9.

**EASY vs NORMAL.** Easy: the light breathes slower, and moon and shade overlap a beat so both are briefly there. **About 3.5 minutes.**

---

## 5-9: Super Meat Boy, the climb to the Queen (its challenge)

**THE ONE WHERE:** Pokey climbs the Queen's parlour one small room at a time, and at the end he sees every try he made, all at once.

**FROM THE GAME.** Super Meat Boy's best thing is short, sharp rooms with an instant retry, so failing never stings, and the moment at
the end of each room when **every attempt you made plays back at once**, a swarm of little yous, all but one falling. Every player
remembers laughing at that. **The one way this level carries it:** the climb is a stack of short rooms, each testing one of Meeca's
rules; a miss puts Pokey back at that room's door at once; and at each room's end, **all his tries play back together as see-through
sloths**, slowly, the one who made it in front. Because Pokey is slow, the replay is slow too: a little parade of patient sloths. It
turns "you failed nine times" into a gentle joke about trying again.

**THE LEVEL, beat by beat**
1. The Queen's parlour door: a doily, a lot of doilies. A short first room teaches the instant retry and shows the replay of two tries.
2. **Room: don't sit.** Chairs and cushions; bark chair backs only. (5-2)
3. **Room: don't eat.** A sweets table: jelly, cookies, sleeping beetles. (5-3)
4. **Room: hands off the silk.** Beat pads and silk lines over a drop. (5-4)
5. A rest landing with a golden orchid post (5-5): pick or keep, before the hard rooms.
6. **Room: no tea.** Tablecloths, a butler, Dot's tug, the trolley. (5-6)
7. **Room: don't stop to look.** Moon and shade steps under a web chandelier. (5-8)
8. The last room: every rule in one short climb, steam carrying him up past the table "set a week ago".
9. The replay of the last room, then the Queen's door. Dot, at the door: "There's a doily, Pokey. Nothing good has ever had a doily."
   (`src/game/storyBosses.ts:104`; it is the Queen scene's line, so the lead decides if it moves here or stays there).

**THE STORY.** The exam of the world. Pokey is calm and set; Dot is scared and joking, wing on the pouch. Every room is one of
Meeca's carvings in order, so the climb is her trail, all of it, before the Queen.

**KEEP MOVING, NOT HURRY.** A miss costs one second, never a long walk back, so there's no reason to rush. The rooms are tight, never
fast. The replay makes slow, careful tries the hero.

**PIECES**
- Reset post: HAVE (`puzzleKit.ts`, lantern-stake reset post). Every piece from 5-1 to 5-8.
- NEW: **room-door instant retry**: a miss in a short room puts him back at its door at once, no life lost. Reused: the Queen fight could.
- NEW: **all-tries replay**: at a room's end, every try plays back at once as see-through sloths. Only 5-9 (a later world's exam could).

**EASY vs NORMAL.** Easy: each room has one more bark rest spot, and the steam rises slower. **About 4 minutes.**

---

## Across all nine

**New pieces (each built once):**
| New piece | What it is | Levels |
|---|---|---|
| Sleepy soft ground | soft things droop his lids, bark wakes him (the world rule) | 5-2 taught; 5-3 to 5-9 |
| Stand-to-find | stand still against a bare stump and a hidden thing comes out | 5-1 taught; 5-3, 5-7, 5-8 |
| Polite trolley | slow tea cart that stops to offer a seat | 5-1, 5-6, 5-9 |
| Cartoon furniture art | chairs, cups and pot with faces, bobbing on the beat (Hugging Face) | 5-2, 5-6, 5-9 |
| Set-piece cards and old-film look | title cards and a warm grain, only while a set piece is on screen | 5-2, 5-9 |
| Warm steam | drifting steam that makes him sleepy | 5-2, 5-6, 5-9 |
| Sweets art set | jelly, cookie, sugar cube, cake hill (Hugging Face) | 5-3, 5-9 |
| Beat pads | silk-tied leaf pads popping in a set order | 5-4 taught; 5-5, 5-6, 5-9 |
| Golden orchid post | a restart post you may pick for petals | 5-5, 5-9 |
| Lost petals wait | picked petals lost on a fall float where he fell | 5-5, 5-9 |
| Teapot steam as warm air | World 5's look for rising air | 5-5, 5-8, 5-9 |
| Dot's tug | Dot pulls a drawer or tablecloth into a step | 5-6 taught; 5-7, 5-9 |
| Long tablecloth | a low cloth to creep under | 5-6, 5-9 |
| Sleeping soldier in a chair | set dressing: a guard asleep, never waking | 5-7, 5-9 |
| Moon and shade steps | steps there only in the light or only in the dark | 5-8, 5-9 |
| Room-door instant retry | a miss puts him back at the room door at once | 5-9 |
| All-tries replay | every try plays back at once at a room's end | 5-9 |

Seventeen is a lot. If the lead wants fewer: the cards and old-film look, the lost petals and the sleeping soldier are the easiest
to cut without losing a game's best thing. The other fourteen each carry one picked game's core, so cutting one cuts a game.

**The ramp, one line a level:**
- 5-1: walk, hop, bounce; standing still finds secrets. Nothing hurts.
- 5-2: the rule taught (soft is sleepy, bark is safe), then a three-phase dance that only invites.
- 5-3: the rule under your feet on new sweets ground; things that give way and wobble.
- 5-4: patience as skill: watch the order, then walk the pads; silk taught.
- 5-5: the spike: glides over drops, with a choice of safety or reward. The pouch.
- 5-6: change of pace: creep low, let Dot be rude; quiet and funny.
- 5-7: freedom: roam a big tree; the note.
- 5-8: everything layered on a breathing light; the most beautiful level.
- 5-9: the exam: every rule in short rooms, instant retry, then the Queen.

**The one I'm proudest of: 5-2.** Cuphead is all boss fights, Pokey never fights, and the set table turns that into a boss that only
invites: three dancing phases you beat by not sitting down. That is World 5 in one scene.
