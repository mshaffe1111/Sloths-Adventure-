# World 5 pitch 3: THE PLAYER (W5-PITCH-3, started 8:45 PM ET 12-20)

Step 3 of Matt's way (Matt, 12-20 8:10 PM). One game a level, Matt's picks. Design only. My lens: a child with one thumb on a phone,
upright and sideways. Each level: show it safely, use it, turn it, then ask for it in full. Nothing here is built; nothing is decided.

**Where lines come from.** Lines quoted as game lines are from the code, file and line named. Anything new is marked PROPOSED (at most
12 words; the lead writes the final words). Dot speaks only where STAGE-RULES lets her: a first-time thing (once per save), a locked
exit, and real struggle (two misses in one spot).

## The world's one rule, as the player meets it

I take the scout's proposal and make it something a thumb can feel. **Bark is safe. Soft things make him sleepy.**
- On bark, branches, roots and stone Pokey can stand as long as he likes. Standing still stays his best move, everywhere, all world.
- On anything soft (a cushion, a moss bed, a chair seat, frosting, a heap of petals) his eyelids start to droop. Walking on soft is fine.
  Stopping on soft for about 2 seconds (Easy: about 3.5) and he sits down, and silk ties him to the seat.
- **Sitting never costs a heart.** The seat politely scoots him back to the last rest post, then lets him go. The cost is distance,
  never a life, so it never feels like a timer: you lose a little ground for stopping in the wrong place, never for being slow.
- The tell is on Pokey himself (his eyes, his head nodding), so it is seen just as well on an upright phone as sideways. No meter.
- Getting free early is the wiggle the chair already has (`puzzleKit.ts` CHAIR: slide one way and the other), so a child who sits
  by accident can always get out in a second or two, before the scoot.

Why this is fair for a child: the soft things are drawn soft (round, plump, pastel) and the safe things are drawn as bark, the same
two looks on every level. One look, one rule, nine levels. And it makes "keep moving, but not hurry": you can stand still all day,
just not on a pillow.

---

## 5-1: Pac-Land (how it moves)

**THE ONE WHERE** Pokey walks into the prettiest forest ever and finds Meeca's first carving.

**FROM THE GAME.** Pac-Land's best thing is the walk home: a little hero walking right through a bright storybook world, hopping
small things, with little secrets for anyone who pushes or hops where they shouldn't. This level carries the walk: one long, easy
storybook road, low hops only, and little things that pay a curious hop.

**THE LEVEL, beat by beat**
1. Pokey arrives from the Mist Cascades on bare bark. A flat road, nothing that can hurt him for the first screen (upright or sideways).
2. The first carving: POKEY. DON'T SIT. M. on the first tree (the world's opening chapter plays here, see THE STORY).
3. Small hops over closing orchids lying on the path, the Pac-Land rhythm: walk, hop, walk. Each hop is a plain tap; nothing to time.
4. **The first soft thing, safe.** A single plump cushion sits on flat ground with bark on both sides and nothing behind it. Stop on it
   and his eyes droop and he sits; the seat scoots him back two steps to a rest post right there. It costs nothing. Dot speaks
   (first time): PROPOSED "Soft things make you sleepy. Stand on bark."
5. Used: a row of cushions you can walk across without stopping, or hop over. Bark stumps between them to rest on.
6. Secrets, Pac-Land style: a hop at the top of a bark stump shakes a petal out of the leaves above; three of these on the road.
7. Turned: a cushion is the obvious low step up to a ledge. Stand on it to jump and you have about 2 seconds, plenty for one jump.
   A bark root beside it is the slower, safe way up. Both work; the child learns "soft is fine if you keep going".
8. Asked in full: a longer stretch of moss beds with only two bark stumps, one gentle gap between them. Walk, pause on the bark, walk on.
9. The end: orchids along the road close one by one as he passes; he reaches a bark gate post and the level ends with the next carving
   seen up the road (the set table, just in view).

**THE STORY.** The arrival. He has come off the Cascades, he is tired, and the place is lovely. The opening chapter's lines are in the code:
"On the trunk of the first tree, someone had carved a message... POKEY. DON'T SIT. M." (`storyWorlds.ts:216`), and Dot's "If she carved
one, she carved more. She never leaves just one of anything. Watch the trees." (`storyWorlds.ts:222`). Dot flies ahead to each tree,
proud. The level ends looking up the road at the little table. What the player feels: "this is nice, and something is a bit off".

**KEEP MOVING, NOT HURRY.** Nothing chases. The only cost of stopping is on soft ground, and a bark stump is always close.

**PIECES**
- HAVE: walk, hop, stand (`stillness.ts`); rest post / checkpoint (`engine.ts`); orchid shelf (`mixer/catalog.ts`, World 5's own);
  the chair's sit-and-wiggle (`puzzleKit.ts` CHAIR).
- NEW: **soft ground** (a cushion, moss bed or petal heap he can walk on; stop on it and he droops, then sits; the seat scoots him
  back to the last rest post; never a heart). Used in all nine.
- NEW: **the droop tell** (eyes and head nodding on Pokey, the only meter). All nine.

**EASY vs NORMAL.** Easy: about 3.5 s before he sits and bark every few steps; Normal: about 2 s and wider soft stretches. About 2.5 minutes.

---

## 5-2: Cuphead (its mood)

**THE ONE WHERE** the chairs are alive and very polite, and they keep trying to get Pokey to sit.

**FROM THE GAME.** Cuphead's best thing is its 1930s cartoon life: every cup, chair and pot has a face and everything bounces on
the same rubbery beat. This level carries the beat: all the furniture bobs on one slow beat you can see, so a child can read
when a chair will scoot, the way you read a cartoon's bounce.

**THE LEVEL, beat by beat**
1. The set table in the path, set for two. The card: "Do sit. The pot is warm. It is always warm." (the narration at `storyWorlds.ts:223`).
   The chapter's last lines play here: "Pokey looked at the chairs. They looked back." (`storyWorlds.ts:227`) and Dot's
   "You'd be a chair, Pokey. You'd be, forever, a very still chair." (`storyWorlds.ts:229`).
2. **The first living chair, safe.** A chair on flat bark, bobbing on the beat. Each bob it shuffles one step toward Pokey and pulls
   itself out, bowing. It can't hurt him; if it reaches him it just scoots in behind his knees and he sits, scoots back a few steps.
   Dot (first time): PROPOSED "It bows on the beat. Walk past between bows."
3. Used: three chairs along a road. Walk past each on the off-beat, while it is bowing.
4. Teacups that bow from a shelf above: scenery on the beat, to make the beat easy to see in an upright phone's narrow view.
5. Turned: a chair stands on the only bark step up. Wait on the bark for it to bob forward off the step, then climb. Standing still is the answer.
6. Turned again: two chairs bobbing on opposite beats. Stand between them (on bark) until both bow away, then go.
7. A soft settee across a short gap: you may use it as a step if you don't stop.
8. Asked in full: a long tea-party hall, chairs and a settee and bark stumps, all on one beat, in an order a child can learn in one look.
9. The end: the last chair bows him out of a doorway. Cuphead's card joke turned: the level ends on a card in the chairs' handwriting,
   PROPOSED "Thank you for not sitting. Do come again."

**THE STORY.** The temptation: the chapter's set table and the "one minute" question are here, so the player has just heard Pokey ask
how bad it would be to sit, and then the level asks him the same. Dot is reciting Meeca's rules. Polite, funny, a little creepy.

**KEEP MOVING, NOT HURRY.** The beat is slow (about 1.5 s on Normal, 2 s on Easy). Rushing gets you caught by a bow; waiting on bark for
the off-beat is right. Patience is the skill.

**PIECES**
- HAVE: the stage beat and its warning phase (`beat.ts`, `clock.ts`); soft ground and the droop (NEW in 5-1).
- NEW: **bowing chair** (a soft chair on the beat that shuffles toward a dawdling Pokey and sits him if it reaches him; never a heart).
  Used 5-2, 5-7, 5-9.

**EASY vs NORMAL.** Easy: a slower beat and chairs that shuffle a half step; Normal: chairs on opposite beats. About 2.5 minutes.

---

## 5-3: Castle of Illusion (its mood)

**THE ONE WHERE** everything is made of cake and pudding, and Pokey doesn't eat any of it.

**FROM THE GAME.** Castle of Illusion's best thing is its storybook lands, one made of sweets: Mickey walking over giant cakes and
jelly, all bright and bouncy. This level carries that land of sweets as the ground itself, and its bounce (jelly springs you up).

**THE LEVEL, beat by beat**
1. A cookie path (hard, safe) through a feast laid out on narrow ledges. Beetles asleep on plates where they ate (scenery; they
   don't move, they snore).
2. **The first jelly, safe.** A wobbling jelly on flat ground: step on it and it springs him up, gently, onto a cookie ledge.
   Dot (first time): PROPOSED "Jelly bounces. Frosting is soft. Cookies are safe."
3. **Frosting is soft.** A frosting step: walk across it, don't stop. Same rule as cushions; the child already knows it.
4. Cakes on plates sit on the path. Pokey never eats: walk into a cake and he stops to sniff, Dot tugs him back a step (a short pause,
   no harm, funny). Hop over the cakes instead. There are no cakes he has to pass through.
5. Used: jelly, cookie, jelly up a short tower of sweets.
6. Turned: a jelly that springs him onto a frosting shelf; he must walk off it straight away to a cookie.
7. Turned again: tight ground, the scout's moment: narrow cookie ledges with cakes at each end, small hops between.
8. Asked in full: a big layered cake to climb, jelly and frosting and cookie in turn, to a candle-lit top.
9. The end: a cheerful beetle at the top has eaten its cake and dozed off across the exit; Pokey steps over him. A full stop for the "don't eat" rule.

**THE STORY.** The second of Meeca's rules (DON'T EAT. M., `meecaStage.test.ts:165`). In play Dot keeps her wings clamped
and makes one joke. PROPOSED "I'm not hungry. I'm never hungry. Keep walking."

**KEEP MOVING, NOT HURRY.** Frosting asks you to keep walking; cookies let you stop. The bounce does the climbing for you.

**PIECES**
- HAVE: bouncy platform type and springy limb (`mixer/catalog.ts`, World 5 allowed); the beetle that eats and sleeps (`puzzleKit.ts` BEETLE);
  cake item (`puzzleKit.ts` ITEM); soft ground (NEW 5-1).
- NEW: **jelly and cake art** for the bouncy, soft and hard kinds (art only, the kinds exist). Used 5-3, 5-9.
- NEW: **the sniff** (walking into a cake costs a short stop; never eats it). Used 5-3, 5-9.

**EASY vs NORMAL.** Easy: wider cookie ledges, no frosting over a drop; Normal: frosting over short drops. About 2.5 minutes.

---

## 5-4: Mega Man 2 (its challenge)

**THE ONE WHERE** leaves pop out in an order, and you watch once before you cross.

**FROM THE GAME.** Mega Man 2's most remembered challenge: blocks that appear and vanish in a set order, learned by watching. This
level carries it as silk-tied leaves that unfurl and fold in an order you can see, slow enough for a child, with a tell before each one.

**THE LEVEL, beat by beat**
1. Real lianas and shining silk lines hang side by side. **First silk, safe:** a silk line over flat ground. Grab it and it holds you a
   moment, then drops you (the silk line that exists). Dot (first time): PROPOSED "Silk holds, then drops. Only grab the brown vines."
2. Used: a gap crossed on swinging lianas, with one silk line in between that you swing past.
3. **First popping leaves, safe:** three leaves over flat ground unfurl in turn (each one buds, a beat, then opens; then folds). A child
   can stand on the bark and watch a whole round. Falling costs nothing here.
4. Used: four leaves over a shallow drop onto a soft moss bed (a fall wakes you, you climb back up a bark step).
5. Turned: popping leaves in a new order, with a silk line where a liana should be.
6. Turned again: the leaves pop out of step with a swinging liana; ride the liana to the leaf that is open.
7. Asked in full: the widest gap of the world so far, leaves and lianas and silk together, a rest post before it.
8. The end: across, a carving: HANDS OFF THE SILK. M. (`meecaStage.test.ts:165`).

**THE STORY.** The silk is beautiful and it's a trap. Dot is told not to admire it and admires it. PROPOSED "It's very nice silk. I'm not admiring it."

**KEEP MOVING, NOT HURRY.** Watching a round is standing still on bark, his best move. Then one calm walk across in step.

**PIECES**
- HAVE: silk line and swinging liana (`mixer/catalog.ts`, silk line "taught 5-4"); the beat with a warning phase (`beat.ts`);
  soft ground (NEW 5-1).
- NEW: **popping leaf** (a silk-tied leaf platform on the beat: bud tell, open, fold). Used 5-4, 5-5, 5-8, 5-9.

**EASY vs NORMAL.** Easy: each leaf stays open twice as long and a slow sparkle shows the next one; Normal: shorter open time, out of step
with the liana. About 2.5 minutes.

---

## 5-5: Shovel Knight (its challenge)

**THE ONE WHERE** you can smash a rest post for a golden orchid, if you're brave enough to go on without it.

**FROM THE GAME.** Shovel Knight's best dare: break a checkpoint for treasure and lose your safety net. This level carries that choice
exactly, as golden orchids on the rest posts of the hardest stretch in the world so far.

**THE LEVEL, beat by beat**
1. A rest post with a golden orchid on it, on flat bark, first thing. Dot (first time): PROPOSED "Take the orchid and the post is gone. Your choice."
   Nothing hard follows the first one; a child can take it safely and learn what it means.
2. The spike begins: leaf glides over gaps between orchid rows, World 4's warm air lifting him (World 4 moves, now in World 5's place).
3. A second post with an orchid, before a harder glide.
4. Turned: popping leaves (from 5-4) to land on, after a glide.
5. Soft ground over a glide landing: land, keep walking.
6. A third post, before the hardest piece: glide, warm air up, leaf, liana, a bark landing.
7. The end of the spike: a branch where the orchids hang in rows, and they stand. The world's halfway chapter plays here.

**THE STORY.** The halfway chapter, from the code: "They stopped to rest on a branch where the orchids hung in rows. Pokey stood, because
the note said so." (`storyWorlds.ts:233`), up to Pokey's "Slow isn't stopped." (`storyWorlds.ts:243`). The orchid choice is the same
choice Pokey gives Dot about her pouch: "Then give it to him when you're ready. Not before." (`storyWorlds.ts:241`). Dot keeps touching
the pouch through the level; she does it at every post the player keeps.

**KEEP MOVING, NOT HURRY.** Nothing is timed. The dare is nerve and careful feet. A glide is the slowest way to cross a gap.

**PIECES**
- HAVE: Pokey's glide (`engine.ts`); warm air (`mixer/catalog.ts`); rest post (`engine.ts`); popping leaf (NEW 5-4); soft ground (NEW 5-1).
- NEW: **orchid post** (a rest post with a golden orchid; take it and the post is gone; a golden orchid counts toward a find). Used 5-5, 5-9.

**EASY vs NORMAL.** Easy: a taken post still saves you once more before it goes; Normal: gone at once. About 3 minutes.

---

## 5-6: Mega Man 3 (how it moves)

**THE ONE WHERE** Pokey creeps under the tablecloths while the spider butlers pour tea above him.

**FROM THE GAME.** Mega Man 3's best move: the slide, getting through gaps you can't fit through standing. This level carries it as
Pokey's own creep: low and sure under the long tablecloths, the gap the butlers can't see.

**THE LEVEL, beat by beat**
1. A slow, quiet, dim stretch. **First butler, safe:** a polite spider butler on flat bark, holding a warm pot. Walk up to him and he
   offers a cup; take it (bump into him) and Pokey gets very sleepy, droops, sits, scoots back a few steps. The line already in the game
   for him: "Tea, Miss? It is always warm." (`meecaLines.ts:137`, Meeca's), here PROPOSED "Tea, sir? It is always warm."
2. **First tablecloth, safe:** a long table with a cloth hanging low. Grab the table's edge from below and creep along it, hanging, to
   the far side. Dot (first time): PROPOSED "Under, Pokey. Nobody offers tea down there."
3. Used: tables with butlers on top, pouring; creep under each.
4. **Dot is rude, the carving's rule.** Stand still near a butler and Dot flies at him and is rude; he turns to scold her and the path
   past him opens. Standing still is how you call her. PROPOSED Dot: "No tea. No thank you. Go away. Please."
5. Turned: a table too short to creep all the way; drop off, stand, let Dot be rude, walk past.
6. Turned again: two butlers on one stretch, one on top of the table, one beside it.
7. Asked in full: a long tea hall, tables and butlers and soft chairs (5-2's) in one quiet line.
8. The end: the carving NO TEA. BE RUDE. M. (`meecaStage.test.ts:165`).

**THE STORY.** A change of pace after the spike. Pokey is too polite to push past anyone; Dot is not. Dot's job in the level is the rude one.

**KEEP MOVING, NOT HURRY.** Under a table nothing offers him anything; he creeps at sloth pace. Standing still calls Dot. The quiet music carries him.

**PIECES**
- HAVE: hang and creep along a rope (`engine.ts:5483`, "Move: Left/Right at a deliberate creep"); the butler and the teapot
  (`puzzleKit.ts` gate look 'butler', teapot; `meecaLines.ts`); stillness (`stillness.ts`).
- NEW: **tea table** (a table whose underside edge is a creep rope, with a low cloth). Used 5-6, 5-9.
- NEW: **butler on the path** (offers tea; tea sits Pokey; turns away when Dot is rude, which she does when he stands still near).
  Used 5-6, 5-9.

**EASY vs NORMAL.** Easy: Dot is rude after 1 s of standing; Normal: after 2 s, and two butlers together. About 2.5 minutes.

---

## 5-7: Sea of Stars (how it moves)

**THE ONE WHERE** Pokey climbs all over a giant tree and finds Meeca's note sitting right out in the open.

**FROM THE GAME.** Sea of Stars' best thing: climbing and clambering are part of exploring; every ledge and net invites you somewhere.
This level carries it as one big tree, with nets climbed any way, that a child can explore without ever being lost or stuck.

**THE LEVEL, beat by beat**
1. The foot of a huge tree. Nets up its side; a bark path round it. Every way up comes back to the trunk.
2. Soldiers who sat down are asleep in soft chairs (asleep, never hurt). They show the player what sitting does. Nobody attacks.
3. Used: climb nets any way, out along boughs, back in. Petals on the branches reward poking about.
4. The note, in plain sight on the trunk at a landing everyone reaches. Optional, but hard to miss.
5. Turned: a sleeping soldier's chair blocks a bough; bowing chairs (from 5-2) on an upper floor.
6. Asked in full: the top of the tree, a long net climb with soft moss ledges and bark rests, to the exit branch.
7. The end: out along the top bough, where the moonflower valley (5-8) shows ahead.

**THE STORY.** The hidden note, from the code: "Pokey, Lieutenant Pell brought me a blanket today..." (`finds.ts:153`). Dot reads it
and goes quiet. The sleepers are the soldiers who stopped; the player sees, without words, why the carvings say DON'T SIT.

**KEEP MOVING, NOT HURRY.** There's always another net to try. Curiosity pulls him on; nothing pushes.

**PIECES**
- HAVE: climb vines and nets any way (`engine.ts`; nets on `puzzlePlay.ts`); the note (`finds.ts`); bowing chair (NEW 5-2); soft ground (NEW 5-1).
- NEW: **sleeping soldier in a chair** (scenery, asleep, a silk blanket; never moves or hurts). Used 5-7, 5-8.

**EASY vs NORMAL.** Easy: the note on the main path; Normal: one bough off it. About 3 minutes (exploring).

---

## 5-8: Guacamelee! (its challenge)

**THE ONE WHERE** standing still makes the moonflowers open and light up a second path.

**FROM THE GAME.** Guacamelee!'s best challenge: flipping between two worlds where each platform exists in only one. I take it
another way than the scout: the swap is in the player's thumb, not on a clock. **Stand still and the moonflowers open**; their light
shows petal steps that aren't there in the shade, and hides the bark steps that are. Walk, and the flowers slowly fold back.
No new button: lifting your thumb IS the swap. I chose this because a child can control it, and it uses his best move.

**THE LEVEL, beat by beat**
1. The most beautiful stretch: painted moonflowers, closed. **First flower, safe:** stand still on bark beside one and it opens, and a
   petal step lights up over flat ground. Dot (first time): PROPOSED "They open when you stand still. They close when you walk."
2. Used: stand, the petal steps show; walk across them before they fold (about 3 s, the folding is seen).
3. **The other way round:** a bark step that is there only in the shade. Walk on, the flowers fold, the bark comes back.
4. Turned: petal steps are soft (they are petals): cross, don't stop on them. Bark steps come back for resting.
5. Turned again: light, shade, light, in one stretch: stand, cross the light; walk on, the shade path; stand again.
6. The view: a wide open vista with nothing to do, and a bark ledge to stand and look. Stand too long and nothing bad happens, but Dot
   chatters to keep him walking. PROPOSED Dot: "It's lovely. I know. Keep walking, please."
7. Asked in full: a layered climb using everything so far (soft, leaves, silk, glide) with the light-and-shade swap through it.
8. The end: the carving where Pell found her: DON'T STOP TO LOOK. LOVE, M. (`meecaStage.test.ts:165`).

**THE STORY.** Meeca's last rule and the place she was caught. Pokey sees why she stopped. Dot makes herself chatter so he won't stand
gazing. The player feels it: the prettiest world is the one you only see by stopping.

**KEEP MOVING, NOT HURRY.** Stopping opens the pretty world; walking brings back the safe one. Both are his choice, at his pace.

**PIECES**
- HAVE: the moonflower and the light-only ledge (`puzzleKit.ts` 'moonflower', 'ledge'); the dark zone (`zones.ts`); stillness
  (`stillness.ts`); soft ground (NEW 5-1); popping leaf (NEW 5-4); glide (`engine.ts`); silk line (`mixer/catalog.ts`).
- NEW: **still-flower** (a moonflower that opens while Pokey stands still near it and folds slowly when he walks; its light shows
  light-only steps). Used 5-8, 5-9.
- NEW: **shade step** (a bark step there only when no flower is open: the light-only ledge turned round). Used 5-8, 5-9.

**EASY vs NORMAL.** Easy: flowers fold in about 5 s and one stand opens a long stretch; Normal: about 3 s, shorter stretches. About 3 minutes.

---

## 5-9: Super Meat Boy (its challenge)

**THE ONE WHERE** you go up the Queen's parlour one small room at a time, and a miss puts you right back at that room's door.

**FROM THE GAME.** Super Meat Boy's best thing: short, hard rooms with an instant retry, so failing never stings. This level carries
the instant retry and the short rooms, not the speed. And its best ending: at the end, every try you made plays back at once.

**THE LEVEL, beat by beat**
1. The parlour stairs. A door: a room. Every room fits one upright phone screen. A miss puts Pokey back at that room's door in under
   a second, no walk back, no heart.
2. Room: soft chairs (5-2) on the beat.
3. Room: cakes and jelly (5-3).
4. Room: silk and popping leaves (5-4).
5. Room: tea tables and a butler (5-6).
6. Room: still-flowers (5-8).
7. Room: everything once; an orchid post (5-5) at its door, to take or keep.
8. The end: the Queen's door. Every try plays back at once: a little crowd of Pokeys falling, sitting, sniffing cakes, and one of them
   making it. Then the door, and the Queen. Dot's line at the door is the game's: "There's a doily, Pokey. Nothing good has ever had a
   doily." (`storyBosses.ts:104`).

**THE STORY.** The run-up to the boss, every one of Meeca's rules in a row. Pokey is calm. Dot is scared, joking, wing on the pouch.

**KEEP MOVING, NOT HURRY.** A miss costs a second, never a walk back, so a child stays calm and tries again at their own pace.

**PIECES**
- HAVE: rest post (`engine.ts`); every piece from 5-1 to 5-8.
- NEW: **room door retry** (a miss in a room puts you back at its door at once; costs no heart). Used 5-9; any later "exam" level.
- NEW: **all-tries replay** (at the end, every try plays back at once, a crowd of Pokeys). Used 5-9; could end any world's last level.

**EASY vs NORMAL.** Easy: wider rooms and the slower beats from earlier levels; Normal: tighter rooms, two rules a room. About 3 minutes.

---

## The new pieces (and the levels that use them)

1. **Soft ground** (cushion, moss bed, frosting, petals; stop on it and he sits and is scooted back; never a heart): 5-1 to 5-9.
2. **The droop tell** (Pokey's eyes and nodding head, the only meter): 5-1 to 5-9.
3. **Bowing chair** (shuffles toward a dawdling Pokey on the beat): 5-2, 5-7, 5-9.
4. **Jelly and cake art** for the bouncy, soft and hard kinds: 5-3, 5-9.
5. **The sniff** (walking into a cake costs a short stop): 5-3, 5-9.
6. **Popping leaf** (silk-tied leaf on the beat, bud tell, open, fold): 5-4, 5-5, 5-8, 5-9.
7. **Orchid post** (rest post with a golden orchid; take it and lose the post): 5-5, 5-9.
8. **Tea table** (underside edge is a creep rope): 5-6, 5-9.
9. **Butler on the path** (tea sits him; turns away when Dot is rude, called by standing still): 5-6, 5-9.
10. **Sleeping soldier in a chair** (scenery): 5-7, 5-8.
11. **Still-flower** (opens while he stands still near it): 5-8, 5-9.
12. **Shade step** (there only when no flower is open): 5-8, 5-9.
13. **Room door retry**: 5-9.
14. **All-tries replay**: 5-9. (The one I'd cut first if pieces are tight.)

## The ramp, one line a level
- 5-1: meet soft ground; it costs nothing; bark is always near.
- 5-2: soft things come to you, on a slow beat; wait on bark for the off-beat.
- 5-3: soft, bouncy and hard ground mixed in tight spaces.
- 5-4: watch a pattern once, then cross; tell silk from vine.
- 5-5: the world's spike: World 4's glide and warm air on World 5's ground, and the dare of the orchid posts.
- 5-6: breather: creep low and slow; standing still calls Dot.
- 5-7: explore a big tree, no hurry, no dead ends.
- 5-8: stillness changes the world; everything layered.
- 5-9: every rule, one short room each, instant retry.

## The one I'm proudest of
5-8: lifting your thumb opens a hidden world, so the prettiest thing in the game is something a child makes happen with his best move.
