# World 5, the Orchid Sanctuary: the plan (Matt's main pitches + the best of the other two)

Written by the lead, 12-20 night, by Matt's 8:10 PM way: a scout's 3 games a level (w5-scout.md, t-w5-scout 39439555b), Matt's
pick of one game a level (8:39-8:45 PM), three pitchers (P1 the game, t-w5-pitch-1 614d8653d; P2 the story, t-w5-pitch-2 ae0a87505;
P3 the player, t-w5-pitch-3 193922945), Matt's main pitch a level (9:07-9:37 PM, `w5-choice/matt-mains.txt`). Then the lead adds the
best of the other two. The tag after each part says whose it is. Design only: nothing is built. This page replaces w5-mix.md (set aside
on 12-20) as the input for World 5's piece briefs.

## Rulings across the world (the lead's)
1. **The world rule** (all three pitches, from the scout): bark, stone and wood are safe to stand on forever; anything soft (cushion, moss
   bed, chair seat, cream, petals) makes Pokey's eyes droop. Walking over soft is fine. The tell is on Pokey's face, never a meter (P3),
   so it reads upright and sideways.
2. **What sitting costs (Matt, 9:42 PM): held until he wiggles.** Silk holds him in the seat until the player wiggles left and right
   (the CHAIR in puzzleKit.ts, CHAIR.wiggles, the one the player met as Meeca in 5-M), then it pops him off the way he came. Never a
   heart. Easy: he stands up on his own after 2 seconds (P2's Easy). In 5-9 a sit counts as a miss: back to that room's door.
3. **Meeca's five carvings** (`meecaLines.ts`, `meecaStage.test.ts:165`) are cut the way the player cut them in 5-M: false starts and
   the high one (`meecaCarved.ts` `carvingsForPokey()`) (P2). Each stands at the START of the level that tests its rule, so the player reads
   it, then plays it (P1): DON'T SIT 5-1, DON'T EAT 5-3, HANDS OFF THE SILK 5-4, NO TEA. BE RUDE 5-6. The last, DON'T STOP TO LOOK.
   LOVE, M., is the END of 5-8, where she was caught (P2, Matt's main there). The older notes in meecaLines.ts / meecaCarved.ts ("5-1,
   5-2, 5-4, 5-6"; "5-6 is the stage") are superseded by this list.
4. **Threads** (P2): the place cards get personal (5-2 "Do sit." -> 5-3 "For the traveller." -> 5-6 the pot's tag "Mr. Pokey" -> 5-9 his
   name, dusty); Dot's wing goes to her pouch at four moments only (5-1 first tree, 5-5 the rest, 5-7 the note, 5-9 the door); a firefly
   (Flicker) trails at the screen's edge from 5-1, comes close once in 5-8, paying off World 6's lines ("Your name's on a tree back in
   the orchids. I've been behind you ever since.", `storyWorlds.ts:280`).
5. **No story line plays twice** (World 4's rule): a chapter line (storyWorlds.ts W5, W5_MID; storyBosses.ts) stays in its chapter. The
   Queen's "There's a doily, Pokey" stays in the boss scene.
6. **Words are the lead's.** Every PROPOSED line in the pitches is a draft; the lead writes the final words before a level is briefed.
7. **The finds' hints change** with the new levels (finds.ts w5_note "right after the soft chairs", w5_book "Bloom Trees", w5_pocket
   "Where She Ran", w5_snail "The Queen's Garden"): the lead rewrites them. The note keeps the game's rule: in plain sight by a pink bell.
8. **Pieces first** (the flow): every NEW piece below is built and proven on the engine line before any level that uses it starts.

## 5-1 Arrival: Pac-Land, "stand still to find secrets" (main P1)
- Glides in on World 4's wind lane onto bare bark (P2). Nothing hurts on the first screen.
- The first tree: POKEY. DON'T SIT. M., as the player carved it; Dot's wing to the pouch, once (P2). Orchids close as he passes (P1).
- Walk-and-hop rhythm over small things: fallen orchid pots, a rolled rug, a cup on its side (P1).
- **Stand-to-find, taught**: stand against a bare stump with a sparkle and a petal pops out (P1). Two more off the road, one up a vine.
- One harmless soft cushion BESIDE the path: walk on it, his eyes droop; step off, he wakes. Nothing else (P2/P3: a preview, not the teach).
- A pond crossed on a bounce bloom (P1).
- The polite tea trolley: rolls up slowly, stops, offers a seat, rolls on; hop it or wait on bark (P1). Then two on a gentle slope.
- The firefly at the left edge at dusk, once (P2). Ends standing on a stump in front of the set table (P2), which 5-2 starts at.
- Left out: P3's cushion as a step up (5-1 stays a stroll).

## 5-2 The set table: Cuphead, "polite chairs that follow" (main P2)
- The table: "Do sit. The pot is warm. It is always warm." A chair slides out an inch; standing on the stump is safe. The teach.
- One chair hops into his path on flat ground; walk into it and he sits, held until he wiggles (ruling 2). Safe the first time.
- Three chairs bow as he passes; then chairs that shuffle after him if he dawdles, and only bow if he walks on.
- **They bob on one slow beat you can see** (P3), so a child reads when a chair will move.
- The dining room: tabletops and the chairs' hard wooden backs are safe, seats are the trap (P2 + P1's high road on chair backs).
- A cushion bounce over a gap (one beat on soft is fine).
- The full ask: tables, bowing chairs, cushion hops; Dot recites Meeca's rules faster and faster; the level never speeds up.
- Ends on a napkin card: "The cakes are fresh." (the hook into 5-3).
- Left out: P1's three-phase table boss, old-film look and title cards; P1's steam (it moves to 5-5's warm air look).

## 5-3 Don't eat anything: Castle of Illusion, "a tea party at bug size" (main P1)
- The carving DON'T EAT. M. at a trunk beside a tablecloth running into the distance; a vine up onto it (P1).
- A place card on the first plate: "For the traveller. Do help yourself." (P2).
- The feast at bug size: sugar-cube steps up a cake hill, the fork and spoon standing like trees far behind (P1).
- Wobbly jelly bridge, taught over a low gap (the bounce piece); cookie ledges that crack a moment after he stands (the creaky limb),
  whole again on respawn (P1).
- Beetles asleep where they ate: a sleeping shell is a safe step; the cream beside it is the sleepy trap (P1, P2).
- Bump a cake and Pokey stops to sniff; Dot tugs him back a step (P3): funny, never harm, and he never eats.
- A stand-to-find stump among the crumbs (P1). Jelly, cookie and shell in a row across a platter; a long icing slope down.
- Ends climbing down a hanging ribbon, a silk napkin blowing up into the trees: the first glint of 5-4 (P2).

## 5-4 Hands off the silk: Mega Man 2, "leaf pads pop in order" (main P1)
- The carving HANDS OFF THE SILK. M. (P1).
- The silk line, taught safely over a low gap with a soft landing: grab it and it holds, then drops you (P1).
- **A far bell rings whenever silk is touched**, a small ripple runs up the web: the silk is the Queen's doorbell (P2).
- Lianas and silk side by side; lianas are green and rough, silk shines (P2).
- **Leaf pads pop out of the web in a set order**, each with its own pluck sound; a bud shows just before each opens (P3). Three over a
  net first, Dot counts them aloud once (P1). Stand on bark, watch one round, walk across.
- Five pads, two at once, a bark post halfway; a liana swing that lands on a pad that just opened (P1).
- The widest gap: pads in a zigzag (P1). Easy: pads stay twice as long and a sparkle shows the next one (P3).
- Ends with a spider in the web who stops, bows to Pokey, and goes up (P2): they know he's coming.

## 5-5 The spike, to the orchid rows: Shovel Knight, "the dare, kept simple" (main P3)
- A rest post with a golden orchid on flat bark, first thing; nothing hard follows, so a child can take it and learn what it means.
  Take the orchid and that post is gone (P3).
- The spike: leaf glides over gaps between orchid rows on warm air. **World 5's warm air is steam from big teapot spouts** (P1).
- More posts before harder pieces; popping pads after a glide; a soft landing to walk straight off (P3).
- Picked orchids go into the satchel beside Meeca's notes: a present for her (P2).
- Dot touches her pouch at every post the player keeps (P3).
- Ends on the branch where the orchids hang in rows; they stand; the mid chapter plays (W5_MID). If he carries any orchids, one narration
  line before it, PROPOSED "Pokey had picked her orchids. He didn't say for whom." (P2).
- Easy: a taken post still saves him once more (P3). Left out: P1's lost petals waiting where he fell.

## 5-6 No tea, be rude: Mega Man 3, "Dot does the rude stuff" (main P1)
- Dim and quiet. The carving NO TEA. BE RUDE. M., cut up on a branch (the `high` one, P2).
- Creep low under a long tablecloth, taught with a safe gap at each end, a butler pouring above (P1).
- The butler in the path with a warm pot: "Tea, sir? It is always warm." (P1, from `meecaLines.ts:137`'s line to Meeca). Taking it is a
  sleepy moment, never harm.
- **Dot's tug**: Dot yanks a drawer out as a step, or whips a tablecloth off so the bare table is a safe step (P1). **Pokey calls her by
  standing still near the marked thing** (P3): his best move is the button.
- Butlers pour on a slow three-count; creep past between pours (P1). The polite trolley rolls through; creep under a cloth (P1).
- The pot by the carving has a tag: "Mr. Pokey" (P2). They know his name.
- **The last butler**: Dot is out of breath, and Pokey says it himself, PROPOSED "No tea. Thank you." The butler bows, a real bow (P2).

## 5-7 The note in plain sight: Sea of Stars, "a toy-box tree" (main P1)
- A huge tree, three ways up seen at once (net, vine, boughs); every way up comes back to the trunk, so nobody gets lost (P3).
- Petals tucked behind boughs you only see from the net (P1).
- A soldier asleep in a soft chair, cup halfway up, never hurt; Dot, PROPOSED "He sat. Just for a minute, probably." (P2).
- Dot's tug: a drawer from a soldier's camp chest as a step (P1). A high road and a low road that meet again (P1).
- The camp: four sleepers in a ring of soft chairs; **the note on an empty chair under a pink bell** (P1 + the finds' rule). Pokey stands
  by it and it lifts into Dot's claws (P1). Dot reads it and goes quiet, wing on the pouch (P2). The firefly on a sleeper's cap (P2).
- Ends on the top bough looking down at the moonflower valley, still closed; Dot, PROPOSED "That's where she was going." (P2).

## 5-8 Don't stop to look: Guacamelee!, "where she was caught" (main P2)
- The valley at dusk, moonflowers closed, petals falling. Bark steps over a gentle gap.
- The first breath, safe: a moonflower opens on its own slow breath and glowing petal steps appear over solid ground; it closes, they
  fade, bark steps appear. Walk with it.
- The trap is staring: in the light the view and music swell, and standing on the petals droops his eyes. Dot chatters so he won't gaze.
- The dark gap: one moonflower won't open; the firefly comes close, the only time, and lights three steps (pays off World 6).
- Teapot steam under the longest moon-step gap, so a glide carries him if the light goes (P1). A stand-to-find stump in the shade (P1).
- The full ask: light and shade steps with leaf pads, over a real drop.
- The top: the great moonflower open, trampled ground, a grey blanket thread on a root, and the last carving, the player's own:
  DON'T STOP TO LOOK. LOVE, M. Pokey stands on bark and reads it. PROPOSED Pokey "She stopped here." Dot "And you're not going to."
  He walks on.
- Left out: P3's "stand still and the flowers open" (Matt chose the flowers' own breath).

## 5-9 The climb to the Queen: Super Meat Boy, "one screen, one rule" (main P3)
- At the foot of the stairs, a menu card (P2). PROPOSED Dot "Tonight's menu. Seating. Cakes. Silk. Tea. The view." and "Her trees stop
  here, Pokey. It's just us." (no carvings past 5-8).
- Short rooms, **each fits one upright phone screen**; a miss puts him back at that room's door in under a second, no heart (P3).
- Rooms: chairs (5-2), cakes and jelly (5-3), silk and pads, the bell rings closer (5-4, P2), tea tables and a butler (5-6), moonflower
  steps (5-8), then everything once with a golden orchid post at its door (5-5).
- The top: the last table, set for one, a week's dust, his name in careful handwriting (P2).
- **Every try plays back at once at the very end**, a little crowd of Pokeys, one of them making it (P3).
- At the door, Pokey says the rules himself, PROPOSED "Don't sit. Don't eat. Hands off. No tea. Don't look." Dot's wing on the pouch (P2).
  The boss scene then opens with its own doily line.
- Left out: P1's replay after every room (once at the end is enough).

## The new pieces (each built once, on the engine line, before the first level that needs it)
| # | Piece | What it is | Levels |
|---|---|---|---|
| 1 | Sleepy soft ground + the droop tell | soft surfaces droop his eyes; stopping sits him, held until he wiggles (ruling 2); the tell is on his face | all nine |
| 2 | Stand-to-find | stand against a bare stump about a second and a hidden petal pops out | 5-1, 5-3, 5-7 (the note), 5-8 |
| 3 | Polite trolley | a slow tea cart that stops to offer a seat, then rolls on | 5-1, 5-6 |
| 4 | Bowing, following chair | a chair on the beat that bows, slides out and shuffles after a dawdling Pokey | 5-2, 5-9 |
| 5 | Set table + readable card | the set table prop with a place card that can say a line | 5-1, 5-2, 5-3, 5-6, 5-9 |
| 6 | The sniff | bumping a cake stops him to sniff; Dot tugs him back | 5-3, 5-9 |
| 7 | Sweets art set | sugar cube, jelly, cookie ledge, cake hill, cream; painted on Hugging Face over the bounce, creak and soft kinds | 5-3, 5-9 |
| 8 | Sleeping beetle as a step | a sleeping shell Pokey may stand on | 5-3, 5-9 |
| 9 | Leaf pads in order | silk-tied pads that pop out in a set order, a bud before each, a pluck sound | 5-4, 5-5, 5-8, 5-9 |
| 10 | Far bell | silk touched: a far bell and a ripple up the web | 5-4, 5-9 |
| 11 | Golden orchid post | a rest post whose orchid he may take; taken, the post is gone | 5-5, 5-9 |
| 12 | Teapot steam | World 5's look for warm air (a spout and its column) | 5-5, 5-8 |
| 13 | Long tablecloth | a low cloth to creep under (floor creep: the engine line checks it exists) | 5-6, 5-9 |
| 14 | Dot's tug | stand still near a marked drawer or cloth and Dot pulls it into a step | 5-6, 5-7 |
| 15 | Sleeping soldier in a chair | set dressing, never wakes | 5-7 |
| 16 | Light and shade steps | steps there only in a moonflower's light, or only out of it, on its own slow breath | 5-8, 5-9 |
| 17 | The firefly | a small light on a set path at the screen's edge; one close moment | 5-1, 5-7, 5-8 |
| 18 | Room-door retry | a miss in a short room puts him back at its door at once | 5-9 |
| 19 | All-tries replay | at the end every try plays back at once | 5-9 |
Have already (each to be confirmed by the engine line before its brief): the trap CHAIR with wiggle (puzzleKit.ts), beetle, plate, teapot,
basket, silk, moonflower, glow, reset post (puzzleKit.ts); swinging liana, silk line, warm air, bounce, creaky limb, crumbling floor
(mixer/catalog.ts); glide, hang and creep; the carvings (meecaCarved.ts); the blanket note (finds.ts); the mid chapter (storyWorlds.ts).
Nineteen is a lot. If pieces are tight, the first to cut: the firefly's close moment can be scenery only; the all-tries replay; the sniff.

## The ramp, one line a level
5-1 stroll, hops, standing finds secrets. 5-2 the rule taught: chairs invite, seats are the trap. 5-3 the rule on new ground, cookies
that crack. 5-4 watch, then go: pads in order, silk taught. 5-5 the spike: glides, steam, the orchid dare; the pouch. 5-6 change of pace:
creep low, Dot is rude, Pokey says no. 5-7 roam a big tree; the note. 5-8 everything on the moonflower's breath; where she was caught.
5-9 the exam: one rule a screen, instant retry, the Queen's door.
