# World 5 pitch 2: THE STORY (W5-PITCH-2, started 8:45 PM ET 12-20)

Design only. My lens is the story: Pokey, Dot and Meeca's carvings, what happens in each part of World 5, and how the level
makes you feel it. Every level is still a whole level; the story is what I lean on.

**Where the words come from.** A line I quote is from the code, with its file. A new line is marked PROPOSED (12 words or
fewer; the lead writes the final words). STORY-REWRITE.md was read for the plot only.

---

## The spine: five carvings, one night, followed in daylight

In 5-M the player IS Meeca. In one night she carves five warnings (`src/game/meecaLines.ts` MEECA_WARNINGS):
**POKEY. DON'T SIT. M.** / **DON'T EAT. M.** / **HANDS OFF THE SILK. M.** / **NO TEA. BE RUDE. M.** / **DON'T STOP TO LOOK. LOVE, M.**
Then Pell catches her under the moonflower ("Since the first tree. I am sorry.", meecaLines.ts).

The game already keeps what the player carved as Meeca (`src/game/meecaCarved.ts`): the words, their order, how far along
she cut each one, which one is "cut up on a branch", and `caught`, how many times a guard walked her back before she finished it.
It even has a hook for this, `carvingsForPokey()`. **So the trees Pokey finds are the trees YOU carved.** A child who was caught
twice while carving DON'T EAT sees two half-cut false starts beside it, in daylight, as Pokey. Nobody explains it. It's just there.

That makes World 5 one story told twice: her night, his day. Each level walks Pokey up to the next carving:

| Level | Carving Pokey reaches | What the level is about |
|---|---|---|
| 5-1 | POKEY. DON'T SIT. M. (the first tree, shown in the world's opening scene) | arriving; she got away |
| 5-2 | none new (the first rule, played) | the chairs come alive |
| 5-3 | DON'T EAT. M. | the feast |
| 5-4 | HANDS OFF THE SILK. M. | the silk is a doorbell |
| 5-5 | none (the spike, then the pouch scene) | tired, steady, the rest standing up |
| 5-6 | NO TEA. BE RUDE. M. (the one up on a branch) | Pokey learns to say no |
| 5-7 | none; Meeca's blanket note instead (`src/game/finds.ts` w5_note) | the soldiers who sat |
| 5-8 | DON'T STOP TO LOOK. LOVE, M. (the last) | where she was caught |
| 5-9 | none: her trail ends; Pokey says the rules himself | the menu at the Queen's door |

(One fix to flag: the comment in meecaLines.ts says Pokey finds them "in 5-1, 5-2, 5-4 and 5-6", and meecaCarved.ts says "5-6 is
the stage where Pokey finds them". Both are older plans. This pitch spreads them so a carving closes 5-1, 5-3, 5-4, 5-6 and 5-8.)

## Three threads that run under all nine

1. **The invitations get personal.** The Queen set the table "a week ago" for a sloth she knew was coming (her boss lines, `src/game/storyBosses.ts`
   / STORY-REWRITE). So each level's place card knows a little more about him. 5-2: "Do sit." 5-3: "For the traveller." 5-6: the pot's
   tag says "Mr. Pokey". 5-9: his name, in her hand, gone dusty. The player feels the Queen getting closer before she is seen.
2. **Dot's pouch.** Dot is loud all world, and her wing goes to the pouch at exactly four moments: the first carving (5-1), the rest on
   the orchid rows (5-5, the mid scene already in `src/game/storyWorlds.ts` W5_MID), Meeca's blanket note (5-7), the Queen's door (5-9).
   Never explained in a level. It's a small idle animation and one line of narration at most.
3. **A small light behind them.** In World 6 Flicker says: "Your name's on a tree back in the orchids. I've been behind you ever since."
   (`src/game/storyWorlds.ts`, World 6 mid scene). So from 5-1's first tree, a firefly is sometimes at the edge of the screen,
   behind Pokey. Only once does it come close (5-8). Players who played 5-M know exactly who it is. Nobody says.

**The world rule, read as story** (the scout's proposal, which I keep): standing still on bark is safe forever; anything soft
makes Pokey's eyes droop, and stepping off wakes him. Story-wise the sanctuary isn't attacking. It's being kind, and kindness
is the trap. "You'd be, forever, a very still chair." (Dot, `storyWorlds.ts` W5).

---

## 5-1: Arrival (Pac-Land, how it moves)

**THE ONE WHERE:** Pokey finds Meeca's name for him carved in a tree and walks through the prettiest place in the world without sitting down.

**FROM THE GAME:** Pac-Land's best thing is a small hero on a long, bright road home, little hops over little things, the scenery
doing the talking. This level carries it as **one long, sunny walk-right road with tiny hops and a picture on every screen**, where
Meeca's carved tree is the first thing he sees and her rule is the only thing he needs.

**THE LEVEL, beat by beat**
1. **The wind lane.** Pokey comes down World 4's last warm air into the orchids (the eagle told him "Take the wind lane to the
   orchids", STORY-REWRITE end of World 4). A gentle glide, no gaps, lands on bark. A move he already has, used as a welcome.
2. **The first tree.** The carving from the opening scene, POKEY. DON'T SIT. M., cut the way the player cut it in 5-M (false starts and all).
   Pokey stops on the bark in front of it (standing still: his move, and safe). Dot's wing touches the pouch once.
   Dot's line here is already in the opening scene: "If she carved one, she carved more. She never leaves just one of anything. Watch the trees." (`storyWorlds.ts`).
3. **The road.** A long, easy walk: stumps, low roots and fallen petals to hop. Every screen shows something new and pretty (orchids
   closing a few at a time, the light going honey-coloured). Nothing hurts in this stretch.
4. **The first soft thing, harmless.** A fat moss cushion sits beside the path, not on it. Walk onto it and Pokey's eyes droop
   (a slow blink, a yawn); walk off and he blinks awake. Nothing else happens. Dot, PROPOSED: "Off. Off. Bark is your friend."
5. **Pokey's own hops.** Low branches and bounce mushrooms over a stream, each landing on bark. One small pit with a branch over it.
6. **A table in the distance.** At the top of a rise, the little table set for two is seen far ahead, through the trees. Pokey's
   eyelids flutter just looking at it. He walks on, down the far side.
7. **The firefly.** As the sun drops, one firefly hangs back at the left edge of the screen, then goes. Never mentioned.
8. **The end.** The road ends on a bare stump in front of the table from the opening scene, cups out, card on the napkin.
   Pokey stands on the stump. The level ends there; 5-2 starts at that table.

**THE STORY:** World 5 opens on joy: Meeca got away (Pokey, opening scene: "She got away from them."). Pokey feels hope and
sleepiness at the same time. Dot is proud and loud. The player who carved that tree as Meeca has the best moment in the game:
"I made that." The level ends into 5-2 by stopping at the table.

**KEEP MOVING, NOT HURRY:** the road is the reward; every screen is new, so walking on is what you want to do. Bark stumps are
the "rest" spots, so stopping is never wrong.

**PIECES**
- Carved trunk with the player's own carving: HAVE (src/game/meecaCarved.ts `carvingsForPokey`, src/game/meecaLines.ts)
- Warm air and the leaf glide: HAVE (src/game/mixer/catalog.ts "warm air"; src/game/physics.ts GLIDE)
- Bounce mushroom: HAVE (src/game/mixer/catalog.ts "bounce mushroom")
- Soft ground that makes Pokey drowsy (eyes droop, step off to wake): NEW. Reused in 5-2 to 5-9 (the world's one rule).
- Distant set table as scenery, then the real one: NEW: a set-table prop (cloth, cups, cakes, card, two chairs). Reused in 5-2, 5-3, 5-6, 5-9.
- The firefly that follows at the edge: NEW: a small light that trails behind Pokey on a set path and leaves. Reused in 5-3, 5-5, 5-7, 5-8.

**EASY vs NORMAL:** Easy has no pit at beat 5 (a bridge branch); Normal has the one small pit. **About 2.5 minutes.**

---

## 5-2: The set table (Cuphead, its mood)

**THE ONE WHERE:** The chairs bow, slide out and follow Pokey, and he never once sits down.

**FROM THE GAME:** Cuphead's best thing is the 1930s cartoon where every object has a face and dances. This level carries it as
**furniture that is alive and terribly well-mannered**: chairs that bow, pull themselves out, and shuffle after him; cups that tip
their saucers. Nothing attacks. Everything invites. ("Pokey looked at the chairs. They looked back.", `storyWorlds.ts` W5.)

**THE LEVEL, beat by beat**
1. **The table.** 5-1's last stump. The card: "Do sit. The pot is warm. It is always warm." (`storyWorlds.ts`). Pokey stands on
   the stump. A chair slides out an inch. Standing still on bark: safe. This is the teach, and it costs nothing.
2. **Teach, safe.** One chair hops into his path on flat ground. If he walks into it, he sits: eyes droop, a slow count of
   three yawns, and a single tap stands him up and he walks off, awake. No harm the first time. Dot, PROPOSED: "Up! Chairs are for chairs!"
3. **Walk past.** Three chairs bow as he passes on a long bark branch. Walk at his own pace and they only bow.
4. **The shuffle.** Now chairs follow if he dawdles near them, sliding closer, cushions plumped. Walking on leaves them bowing behind.
5. **The dining room.** A row of tables to climb over: tabletops are hard (safe to stand on), seats are soft (the trap). The
   path goes over the tops. A chair under each gap waits politely.
6. **The cushion hop.** One gap is crossed by bouncing off a cushion (one beat on a soft seat is fine; staying is not), landing on bark.
   First time: the cushion is low and the bark is wide.
7. **The full ask.** A longer stretch of tables and bowing chairs, cushion hops between, everything learned at once. Dot recites
   Meeca's rules out loud, faster and faster (the scout's moment); the music speeds a little but nothing in the level does.
8. **The end.** The last chair holds out a napkin with a second card. Dot reads it, PROPOSED: "'The cakes are fresh.' Oh no."
   That card is the hook into 5-3.

**THE STORY:** Pokey is tempted and honest about it ("How bad would it be if I just sat for one minute?", `storyWorlds.ts`).
This level is the answer, played. Dot is the rule-keeper, scared and bossy. No new carving: the first rule is the one he's living.

**KEEP MOVING, NOT HURRY:** the chairs only shuffle after him while he lingers near them; a calm walk leaves them behind, still bowing.
Standing still on a tabletop or a stump is always safe, so the player learns: still is fine, soft is not.

**PIECES**
- Chair: HAVE (src/game/puzzleKit.ts kind 'chair'). NEW in it: the chair that bows and shuffles toward a dawdling Pokey (one behaviour). Reused in 5-6, 5-7, 5-9.
- Soft-ground drowsiness: NEW (from 5-1).
- Cushion that gives one bounce: HAVE as bounce behaviour (src/game/mixer/catalog.ts "bounce mushroom" / "springy limb"); NEW art: a cushion skin. Reused in 5-3, 5-9.
- Set-table prop with a readable card: NEW (from 5-1).

**EASY vs NORMAL:** Easy chairs only bow (never shuffle) and a sit stands up on its own after two seconds; Normal as written. **About 3 minutes.**

---

## 5-3: Don't eat anything (Castle of Illusion, its mood)

**THE ONE WHERE:** Pokey walks through a giant fairy-tale feast, and the only way through is to touch none of it.

**FROM THE GAME:** Castle of Illusion's best thing is a storybook castle of lands, one of them made all of sweets, warm and whimsical,
with smooth layered scenery. This level carries it as **a land of desserts that IS the path**: cookie steps, jelly hills, wafer
bridges, a cake the size of a hill. The trick (my own turn, for the story): the hard parts (wafer, cookie, the cake stand's china)
are safe ground; the soft parts (icing, cream, jelly) are soft seats in disguise. The feast is just chairs you can eat.

**THE LEVEL, beat by beat**
1. **The banquet starts.** A tablecloth path runs into a forest of cake stands. A card on the first plate: PROPOSED "For the traveller. Do help yourself."
2. **Hard and soft, safe.** A cookie step (hard: stand all day) next to a cream puff (soft: eyes droop). Same rule as 5-2, new clothes.
3. **The beetle.** A beetle eats a cake on a plate and falls asleep right there, snoring (it is the beetle from Meeca's room 2 in 5-M:
   "A beetle by the door eats a cake and falls asleep where it ate", meecaStage.ts head comment). Pokey walks past.
   Dot keeps her wings clamped tight. PROPOSED Dot: "I'm not looking at it. I'm looking at you."
4. **Cookie stairs.** A climb up a cake hill on wafer and cookie ledges, tight ground, with jelly in the gaps.
5. **The sleeping row.** More beetles asleep where they ate, some on the path. A sleeping beetle is hard (shell): Pokey can step
   on it like a stone. A gentle laugh, and a hint about what eating does.
6. **The firefly.** Up on the cake's top tier, the small light sits on a candle that isn't lit, then leaves.
7. **The full ask.** The jelly hills: wobbling jelly (soft) with wafer bridges across; the wafers crumble once stood on (taught
   in earlier worlds; whole again on respawn). Step, step, off.
8. **The carving.** At the foot of the feast, a real tree among sugar ones: DON'T EAT. M. (the player's own carving). Pokey stands on bark.
   Dot, PROPOSED: "She knew. She knew you'd be hungry."

**THE STORY:** Pokey's stomach is louder than he is; the feast is lovely, and every cake is a polite offer. Pokey never eats
(a rule of the game). Dot is the one who nearly gives in, and stays clamped. The carving ending the level tells Pokey: she was here, she walked this.
It ends on a silk napkin blowing off the last plate, up into the trees, the first glint of 5-4's silk.

**KEEP MOVING, NOT HURRY:** a feast is a thing you sit down to. Walking through one, at a sloth's pace, past everything, is the joke and the pride.

**PIECES**
- Beetle that sleeps where it ate, cake on a plate: HAVE (src/game/puzzleKit.ts kinds 'beetle', 'plate').
- Crumbling floor (the wafers): HAVE (src/game/mixer/catalog.ts "crumbling floor").
- Carved trunk: HAVE (meecaCarved.ts).
- Soft-ground drowsiness: NEW (from 5-1).
- Dessert ground set (cookie, wafer, cream, jelly, cake stand), painted: NEW art over existing hard/soft ground. Reused in 5-9 (the tea course).
- Sleeping beetle as a step: NEW: a sleeping creature Pokey may stand on. Reused in 5-9. (Soldiers in 5-7 are never stood on.)

**EASY vs NORMAL:** Easy has no crumbling wafers and wider cookie ledges; Normal as written. **About 3 minutes.**

---

## 5-4: Hands off the silk (Mega Man 2, its challenge)

**THE ONE WHERE:** Leaves hung on silk pop out in an order, and Pokey learns the order by standing still and watching.

**FROM THE GAME:** Mega Man 2's best challenge is the blocks that appear and vanish in a set order, which everyone remembers learning.
This level carries it as **leaf steps hung on silk that drop into place in a set order, then lift away**, because somebody above
is working the web.

**THE LEVEL, beat by beat**
1. **The silk.** Real lianas and shining silk lines hang side by side over the first, small gap. Grab a silk line and it holds a
   moment, then lets you drop gently to the ground below (as in Meeca's room 3; the first is over solid ground, so it's safe).
   Dot, PROPOSED: "Don't touch it. Don't admire it." (her silk rule, shortened from STORY-REWRITE; not in the code's opening scene)
2. **The bell.** Far off, every time silk is touched, a tiny bell rings. Story: the silk is the Queen's doorbell. Dot, PROPOSED: "Did you hear that? Something heard that."
3. **Watch the leaves.** The first silk-hung leaf steps: three leaves over a low gap drop in, one, two, three, then lift away. Pokey stands
   on the bark and watches a full round. Standing still IS the skill here. Then he walks across in step.
4. **Lianas.** A stretch of wide gaps crossed on swinging lianas, silk lines hanging between them to tell apart: lianas are green and
   rough, silk shines. A wrong grab drops him to a lower path, never a death on the first ones.
5. **Longer orders.** Leaves in two rows that answer each other; one round of watching from a bark perch shows the order.
6. **The firefly** does not appear here (silk hums; it stays away). Quiet.
7. **The widest gap.** The full ask: a long crossing that mixes a liana swing, a leaf run in order, and one more liana, over a real drop.
8. **The carving.** On a trunk past the gap: HANDS OFF THE SILK. M. Above it, in the web, a spider pauses, looks at Pokey, bows,
   and goes up. The first time the Queen's household is seen working the web. Ends into 5-5 as the silk thins and the orchid rows begin.

**THE STORY:** The silk isn't just pretty; it's how the sanctuary knows where you are. Pokey is careful and quiet; Dot keeps
saying don't admire it and keeps admiring it (the scout's moment). The bowing spider tells the player: they know he's coming.

**KEEP MOVING, NOT HURRY:** the watching is standing still; the crossing is one calm walk in step. Learn, then go.

**PIECES**
- Swinging liana, silk line: HAVE (src/game/mixer/catalog.ts "swinging liana", "silk line"; puzzleKit.ts 'silk').
- Leaf steps that appear in a set order: NEW: silk-hung leaf platforms on a timed order. Reused in 5-8 (the light-and-shade steps run on the same timer) and 5-9.
- A far bell that rings when silk is touched (sound + a small ripple along the web): NEW, small. Reused in 5-9.
- Carved trunk: HAVE.

**EASY vs NORMAL:** Easy leaves stay out twice as long and each crossing has a lower path; Normal as written. **About 3 minutes.**

---

## 5-5: The spike, to the orchid rows (Shovel Knight, its challenge)

**THE ONE WHERE:** Pokey picks golden orchids for Meeca at each rest post, but every one he picks is a rest post he gives up.

**FROM THE GAME:** Shovel Knight's best dare is the checkpoint you can break for treasure, if you're brave enough to lose it. This
level carries it as **a golden orchid at each rest post: leave it and the post is your restart; pick it and you go on without that
net.** My story turn: the orchids are a present for Meeca. He's carrying something for someone, exactly like Dot.

**THE LEVEL, beat by beat**
1. **The first post.** A lantern stake with a golden orchid on it. Stand by it: it's your restart (shown with a glow). Dot explains, PROPOSED:
   "Pick it and that post can't save you." The first post's orchid can't be picked (shown, not offered): safe teach.
2. **The spike.** The hardest stretch so far: glides over gaps between orchid rows, warm air rising under them, crumbling bark.
3. **The first choice.** The second post's orchid can be picked. Picking it pops a petal into the satchel next to Meeca's notes.
4. **Rows.** Orchids hang in rows like curtains; Pokey creeps under some, glides between others. Soft orchid beds between rows: don't land long.
5. **The firefly** sits on an unpicked orchid as Pokey passes, and flies off when he looks.
6. **The full ask.** The longest glide run of the world, warm air up, glide across, bark landings.
7. **The last post** before the rest has the biggest orchid. Leaving it is fine; taking it means the last stretch has no net.
8. **The rest.** They reach the branch where the orchids hang in rows. Pokey stands. The mid scene plays: the pouch
   ("Then give it to him when you're ready. Not before." / "Slow isn't stopped.", `storyWorlds.ts` W5_MID). If he carries any
   golden orchids, one new narration line before the scene, PROPOSED: "Pokey had picked her orchids. He didn't say for whom."

**THE STORY:** The middle of the world, and the heart of it: two friends each carrying something for someone. The level makes the
player choose to carry something too, so the pouch scene lands. Pokey is tired and steady. Dot's wing goes to the pouch here (thread 2).
The orchids picked are kept: they come back at the very end of the game if the lead wants a payoff (not in this pitch's scope).

**KEEP MOVING, NOT HURRY:** nothing is timed. The dare is nerve and careful feet, and the glides are the slowest way to cross anything.

**PIECES**
- Rest post: HAVE (src/game/puzzleKit.ts kind 'reset', the lantern stake).
- Warm air, glide, crumbling bark: HAVE (catalog.ts, physics.ts).
- Hang and creep under things: HAVE (src/game/physics.ts, hanging).
- Golden orchid you can pick at a post, which turns the post off: NEW. Reused in 5-9 (one last orchid at the Queen's door).
- Mid scene: HAVE (src/game/storyWorlds.ts W5_MID).

**EASY vs NORMAL:** Easy posts still save you after the orchid is picked (the orchid is just a keepsake); Normal as written. **About 4 minutes (the spike).**

---

## 5-6: No tea, be rude (Mega Man 3, how it moves)

**THE ONE WHERE:** Polite spider butlers keep offering tea, Pokey creeps under the tablecloths, and at the end he finally says no himself.

**FROM THE GAME:** Mega Man 3's best move is the slide, slipping through gaps you couldn't pass standing. This level carries it as
**Pokey's own hang-and-creep used as a sneak under long tablecloths**, while the butlers pour above him.

**THE LEVEL, beat by beat**
1. **The hush.** A dim, quiet tea room in the trees: long tables, white cloths to the floor. The first butler bows and holds out
   a cup on a path with a tablecloth beside it. Pokey creeps under the cloth (low and slow) and comes up past him. Safe: the
   butler only offers.
2. **Too polite.** A butler in the open, no cloth. Walk into his cup and Pokey takes it: a sleepy moment, eyes droop, then on
   (like Meeca's "manners get her a cup and a sleepy moment", meecaStage.ts). Not a death.
3. **Dot is rude.** At the next open butler, stand still beside him (Pokey's move). Dot does what Meeca's carving asks:
   PROPOSED "No. Thank. You." The butler huffs, bows stiffly, and steps aside. Standing still is the key that lets Dot speak.
4. **Under the long table.** A long creep under a whole row of tables, cloth edges hanging, the butlers' feet walking above.
5. **The teapots.** A teapot tipped (as Meeca did) pours down a trough into a hanging basket that lifts Pokey up (Meeca's room 4 trick, now as a ride).
6. **Up to the carving.** The fourth carving was cut "up on a branch" (meecaCarved.ts `high`). Pokey climbs to it: NO TEA. BE RUDE. M.
   The pot beside it has a tag: PROPOSED "Mr. Pokey". Dot goes quiet. They know his name.
7. **The full ask.** Tablecloth creeps, open butlers, a tipped pot ride, mixed.
8. **The last butler.** Blocks a narrow bark bridge, no cloth, Dot out of breath. Pokey stands still and, for the first time, says it himself.
   PROPOSED Pokey: "No tea. Thank you." The butler steps aside, and bows, a real bow this time. Ends into 5-7 as the tea room opens onto a huge tree.

**THE STORY:** Pokey is too polite to push past anyone; this is the level where he learns to refuse kindly. Dot is the rude one
until he can do it. The tag with his name tells him the Queen knows exactly who is coming.

**KEEP MOVING, NOT HURRY:** under a tablecloth nothing offers him anything; he creeps at sloth pace. Standing still is how he refuses.

**PIECES**
- Teapot that pours into a trough and a basket: HAVE (src/game/puzzleKit.ts kinds 'teapot', 'basket').
- The butler: HAVE as a character in 5-M (src/game/meecaLines.ts, Speaker 'butler'). NEW in it: a butler who walks a short beat and steps aside when Pokey stands still next to him. Reused in 5-9.
- Hang and creep: HAVE (physics.ts). NEW: a tablecloth (a low cover he must creep under). Reused in 5-9.
- Carved trunk with the high one: HAVE (meecaCarved.ts `high`).

**EASY vs NORMAL:** Easy butlers step aside after a short wait even without Dot; Normal needs the stand-still. **About 3 minutes.**

---

## 5-7: The note in plain sight (Sea of Stars, how it moves)

**THE ONE WHERE:** Pokey climbs a huge tree full of soldiers asleep in their chairs and finds Meeca's note about the kind lieutenant.

**FROM THE GAME:** Sea of Stars' best movement is climbing and clambering as part of exploring: every ledge invites you somewhere.
This level carries it as **one big tree to climb any way you like, lots of ledges and vines to poke into**, with the note hanging
where you've passed three times.

**THE LEVEL, beat by beat**
1. **The big tree.** The tea room opens onto a giant tree. Vines, branches and ledges everywhere. Three ways up.
2. **The first sleeper.** A soldier asleep in a soft chair on a branch, a cup halfway up, snoring. He's asleep, never hurt. Pokey walks past.
   Dot, PROPOSED: "He sat. Just for a minute, probably."
3. **Climb, look.** Free climbing: vines straight up (always climbs), ledges, a crawl along under a bough.
4. **The camp in the branches.** Several sleepers, their spears leaned on the trunk, blankets slipped. A sad, funny picture of what "a very still chair" really means.
5. **The note.** Under a pink bell flower in the middle of the tree, in plain sight (finds.ts hint: "World 5, in plain sight. Look for a pink bell."):
   Meeca's note, "Pokey, Lieutenant Pell brought me a blanket today..." (`src/game/finds.ts` w5_note). Dot reads it and goes quiet. Her wing goes to the pouch.
6. **The firefly** sits on the sleeping soldier's cap for a moment.
7. **The full ask.** The top of the tree: a longer climb with crumbling bark and a liana swing.
8. **The end.** At the top, a view of moonflowers in the valley below, still closed. Dot, PROPOSED: "That's where she was going." Ends into 5-8.

**THE STORY:** The soldiers become people. "I think half of them are waiting for permission to stop." (finds.ts). Pokey feels sorry
for them. Dot goes quiet: the note makes her think about her own pouch.

**KEEP MOVING, NOT HURRY:** everyone who stopped is stuck in a chair; curiosity pulls Pokey on, branch to branch, and that is how he stays awake.

**PIECES**
- Sleeping soldiers: HAVE (src/game/meecaArt.ts, the sleeping guards in 5-M's camp). NEW: a soldier asleep in a chair (pose). Reused in 5-9.
- Climbing vine, swinging liana, crumbling floor: HAVE (catalog.ts).
- Nets: per the brief Pokey climbs nets any way; my grep did not find the net-climb file, so the lead should confirm before it's counted HAVE.
- The note under the pink bell: HAVE (src/game/finds.ts w5_note).

**EASY vs NORMAL:** Easy has two of the three ways up open with no crumbling bark; Normal adds the crumbling top. **About 3.5 minutes.**

---

## 5-8: Don't stop to look (Guacamelee!, its challenge)

**THE ONE WHERE:** In the most beautiful valley, the moonflowers' light shows a prettier, sleepier path, and Pokey finds the place Meeca was caught.

**FROM THE GAME:** Guacamelee!'s best challenge is flipping between two worlds where each platform exists in only one of them. This
level carries it as **two versions of the valley: in the moonflowers' light, glowing petal steps appear; in the shade, bark ones do.**
The light world is prettier and softer (sleepier); the shade world is bark (safe to stand). The moonflowers open and close on their own slow breath.

**THE LEVEL, beat by beat**
1. **The valley.** Moonflowers, closed. Petals fall like snow. Bark steps over a gentle gap.
2. **The first breath, safe.** A moonflower opens: petal steps glow into being over solid ground. It closes: they fade, bark steps
   appear. Pokey walks with it. Nothing can drop him the first time.
3. **Walk with the breath.** The breath is slow (it never feels like a timer: the path is always somewhere). Light steps lead one way, shade steps another.
4. **The trap is staring.** In the light, the view goes gorgeous and the music swells, and his eyelids droop if he stands on the
   petals. Dot chatters on purpose so he won't gaze (the scout's moment). PROPOSED Dot: "Anyway! Did I tell you about my cousin's nest?"
5. **The dark gap.** One moonflower won't open. The small light comes close (the only time) and lights three steps. Pokey crosses.
   PROPOSED Pokey: "Dot, did you see that?" Dot: "See what?" (World 6's "You've been passing since the orchids" pays it off.)
6. **The full ask.** A long run of light and shade steps with leaf steps timed like 5-4's, over a real drop.
7. **Where she stopped.** At the top, the great moonflower, open. Trampled ground under it, and one loose
   thread of grey blanket caught on a root. The last carving, the player's own: DON'T STOP TO LOOK. LOVE, M.
8. **He doesn't stop.** Pokey stands on bark and reads it. PROPOSED Pokey: "She stopped here." Dot: "And you're not going to." He walks on. Ends into 5-9 at the parlour stairs.

**THE STORY:** This is where Meeca was caught (5-M's ending, Pell: "Since the first tree. I am sorry."). The player knows; Pokey learns.
"LOVE, M." is the only carving with love in it. It's the emotional top of the world. Pokey feels it, stands still on bark to read it
(his strength), and then does what she couldn't: keeps going.

**KEEP MOVING, NOT HURRY:** the moonflowers breathe at a calm pace; walk with them and the path is always there. The prettiest view is best seen moving through it.

**PIECES**
- Moonflower and its light radius: HAVE (src/game/puzzleKit.ts kinds 'moonflower', 'glow').
- Steps that exist only in the light, or only in the shade: NEW: light/shade platforms tied to a moonflower's open/close. Reused in 5-9 (the "view" course).
- Timed leaf steps: NEW (from 5-4).
- The firefly: NEW (from 5-1), its one close moment.
- Carved trunk: HAVE.

**EASY vs NORMAL:** Easy moonflowers breathe slower and every light step has a shade step under it; Normal as written. **About 3.5 minutes.**

---

## 5-9: The climb to the Queen (Super Meat Boy, its challenge)

**THE ONE WHERE:** Pokey goes up the Queen's parlour one short room at a time, each one a course of her dinner, and says Meeca's rules himself.

**FROM THE GAME:** Super Meat Boy's best thing is hard little rooms with an instant retry, so failing never stings. This level carries
it as **five short rooms, each a course on the Queen's menu (Meeca's five rules), where a miss puts Pokey back at that room's door at once.**
(We take the rooms and the instant retry, not the speed.)

**THE LEVEL, beat by beat**
1. **The menu.** At the foot of the stairs, a card on a stand. Dot reads it, PROPOSED: "Tonight's menu. Seating. Cakes. Silk. Tea. The view."
   Meeca never got this far: there are no more carvings. Dot, PROPOSED: "Her trees stop here, Pokey. It's just us."
2. **Course one, Seating.** A room of chairs that bow and shuffle (5-2), tight. Through to the door.
3. **Course two, Cakes.** Cookie steps and jelly (5-3), sleeping beetles as stones.
4. **Course three, Silk.** Lianas, silk lines and leaf steps in order (5-4). The far bell rings if he touches silk, closer now.
5. **Course four, Tea.** Tablecloths and butlers (5-6): stand still to refuse, creep under to pass.
6. **Course five, The view.** Light and shade steps in the moonflower light (5-8), with the grandest view in the world through the window.
7. **The place card.** At the top: the last table, set for one, a week's dust on it, his name in careful handwriting. One last golden
   orchid on a post (5-5): leave it as his restart, or pick it for Meeca.
8. **The door.** Pokey says the rules himself (all five, in order), PROPOSED: "Don't sit. Don't eat. Hands off. No tea. Don't look."
   Dot's wing is on the pouch. The door has a doily on it; the boss scene begins with Dot's "There's a doily, Pokey." (`storyBosses.ts`).

**THE STORY:** The run-up to the Queen. Her trail ends, so Pokey carries Meeca's rules on his own. The menu makes the player feel
the whole world adding up, and saying the rules at the door is the player's graduation. Dot is scared and joking.

**KEEP MOVING, NOT HURRY:** a miss costs one second, never a long walk back, so he can stay calm and try again at his own pace.

**PIECES**
- Room-door instant retry: HAVE as the rest post (src/game/puzzleKit.ts 'reset'). NEW: retry at the room's own door the moment he falls (if the reset post can't already do this). Reused nowhere else in World 5.
- Every other piece: from 5-2 to 5-8 (chairs, dessert ground, silk leaves, far bell, butler, tablecloth, light/shade steps, golden orchid, set table).
- Doily door art: NEW art, one piece.

**EASY vs NORMAL:** Easy rooms are shorter (one ask each) and the leaves and moonflowers run slower; Normal as written. **About 4 minutes.**

---

## At the end

### New pieces across all nine (built once, reused)
1. **Soft-ground drowsiness** (eyes droop on soft, step off to wake; bark is safe forever): 5-1 to 5-9.
2. **Set-table prop with a readable card**: 5-1, 5-2, 5-3, 5-6, 5-9.
3. **The firefly that trails behind** (a light on a set path, leaves; one close moment): 5-1, 5-3, 5-5, 5-7, 5-8.
4. **Chair that bows and shuffles toward a dawdling Pokey** (a behaviour on the HAVE chair): 5-2, 5-7 (sleepers' chairs, still), 5-9.
5. **Cushion skin** on the HAVE bounce: 5-2, 5-3, 5-9.
6. **Dessert ground set** (painted cookie, wafer, cream, jelly, cake stand over hard/soft ground): 5-3, 5-9.
7. **Sleeping beetle as a step**: 5-3, 5-9.
8. **Leaf steps that appear in a set order**: 5-4, 5-8, 5-9.
9. **Far bell when silk is touched**: 5-4, 5-9.
10. **Golden orchid on a rest post, picking it turns the post off**: 5-5, 5-9.
11. **Butler who steps aside when Pokey stands still** (a behaviour on the HAVE butler): 5-6, 5-9.
12. **Tablecloth** (a low cover to creep under): 5-6, 5-9.
13. **Soldier asleep in a chair** (a pose on the HAVE sleeping guards): 5-7, 5-9.
14. **Light-only and shade-only steps tied to a moonflower's breath**: 5-8, 5-9.
15. **Room-door instant retry** (only if the reset post can't already): 5-9.
16. **Doily door** (one painted piece): 5-9.

Already in code and leaned on hard: the carved trunks with the player's own 5-M carvings (`meecaCarved.ts`), the puzzle kit's
chair, beetle, plate, teapot, basket, silk, moonflower, glow and reset post (`puzzleKit.ts`), lianas, silk lines, warm air, crumbling floor,
bounce (`mixer/catalog.ts`), the glide and hanging (`physics.ts`), the blanket note (`finds.ts`), the pouch scene (`storyWorlds.ts`).

### The ramp, one line a level
- 5-1: walk, hop, one harmless soft thing; nothing hurts early.
- 5-2: the rule taught: chairs invite, sitting costs a yawn; cushion hops.
- 5-3: the rule in new clothes (cakes), tight ground, crumbling wafers.
- 5-4: watch, then go: leaves in order, liana swings, the first real drop.
- 5-5: the spike: glides and warm air, with a nerve dare at every post.
- 5-6: change of pace: creep, stand to refuse, a basket ride; slow and dim.
- 5-7: free climbing a big tree; exploring, not a test.
- 5-8: everything layered on the moonflower breath, over real drops.
- 5-9: the exam: five short rooms, every rule, instant retry.

### The one I'm proudest of
**5-8**: the player stands where their own Meeca was caught, reads the "LOVE, M." they carved themselves, and then walks on, which is the whole world's lesson done by the player's own thumb.
