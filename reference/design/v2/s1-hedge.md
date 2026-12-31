# S-1, THORNBARK, "One bite at a time": all three rounds and the end (W8-PITCH-2, Tue 12-29; the real level, Wed 12-30)
**NOW: this IS stage S-1** (found from 7-7): his talk, the card, the room, "FREE AT LAST", his talk, the Thorn Heart. The old fight, its brain, puppet and snarling picture are gone. Goal "Nibble a way through to him"; card "His eyes go red? Back to the old roots." The level is data in `src/game/direct/levelS1.ts`. Pictures of the real game: `pics/s1-real-up.jpg`, `pics/s1-real-side.jpg`. Where a line further down says something else, this counts:
- **Every help is Pokey's own thought.** Dot is away through World 7 and the real game says no line of hers there; on the toy page alone they were heard. The nine: "I'll nibble. Then back to the roots!" · "Red eyes? Back to the roots!" · "That hedge looks tasty. One nibble?" · "Right behind his arm: in I go!" · "I'll bite the root!" · "It's stuck! Now I bite!" · "The last bit! I'll eat it up!" · "Behind his arm! Then I bite!" · "I'll pull it out!". The lead said yes to all nine (12-30).
- **Seen, not only sent:** each of the eight that teach was read off the screen of the real game on Normal, upright and sideways, by a hand that understands nothing; asked for again it is seen again.
- **Round two:** the way stands open 4 s, every time (Easy 5). "in I go!" comes only while there is a way in, or as his eyes go red for the next. Who stands back and is never struck hears it too, after 18 s.
- **The light at the roots is true:** it ends where his claws end; a test walks Pokey through it px by px. His claws are painted where they strike.
- **The bone is gone, all of it** (who sees it asks what it is; its end stood in the open hole, and under his lifted arm it looked like the arm's own): he sits on an old mossy stone, one of ours (`free.py`). **Upright there is no veil.**
- **What holds him and comes for Pokey is painted** (ART-W6's look, 12-30): our own hanging thorn, pulled straight, three wound to a rope (`sheet.py` `strand`, `rope`), laid along the line in slices (`thornbarkArt.ts vine`). His smile no longer runs up into his eye; the thorns in a hole are none like the next.
- **The arm he lays down for Pokey is ART-W6's** (`reach.py`, needs scipy; `sheet.py` runs it): 14 pictures from tucked to lifted, his shoulder the same point in each, the claws apart, for they go before Pokey (`thornbarkArt.ts palm`, `paw`, `fingers`).
- **A careless hand pays** (the lead asked, 12-30: three sloppy plays without one hit). His eyes are red 1.3 s in round one (and longer by the way home), 1.4 s in two and three, the same every time; Easy as before. In the rule, eight tries each on Normal: who watches him loses nothing; a child about one heart, in round two; who runs 1.1 s late four, in round two; all of them win. A test holds the two ends. Whoever never runs does not get through on Normal.
- **What it draws:** at most about 290 pictures a frame, in round three with two thorns out (the limit is 400, `tools/perf/limits.json`; the draw check itself does not know secret stages).
- **"Run." has no paper, on purpose:** it is a breath, there the moment his eyes go red, and gone with them; his sentences have paper.
- **After the cold read (DIRECT-63, the lead, 12-30):** among the pairs ONE more hand comes down nearer to him (L + 246, 166, 250), so who stands where he bit last is struck twice and only the first is free; a thorn CREAKS and strains back a second before it tears loose (`LASH.creaks`; `sfx.ts thornCreak`, `nibble`, through the game's own mixer, both quieter than the hop, the crumbling step and the door: `tools/audio/s1sounds.mjs`; nobody has listened to them); at the stump a tap from anywhere takes him to it; the talk before no longer tells the rule (the card right after does) and shows his whole back upright; found and not yet free, the Hollow stands at the top of the list of worlds, after that at its foot.
- **All hearts lost** (played in the real game): a life goes, the round begins again with five hearts.
- **He says when he only winds up** (`THORNBARK_CAST.winds`): a heart goes only while his arm or the thorn is out.
- **No collar on him:** he is the one who would not kneel; the thorns are what holds him.
**Play it:** `python3 tools/testlink/build.py --toy thorns`; the page is `tools/testlink/dist-toy-thorns/index.html`. Menu: each round alone, Normal or Easy. Pictures: `pics/s1-three-rounds.jpg`, `pics/s1-freed.jpg`.
**Files:** the rules `src/game/thornHedge.ts` (one), `thornWay.ts` (two), `thornLash.ts` (three); what they do to Pokey `thornbarkRoom.ts`; the picture `thornbarkArt.ts`; row, words, hand, level `direct/levelS1.ts`; the toy page `direct/thornHedgeHarness.ts`; tests `thornHedge.test.ts`, `levelS1.test.ts`. On the guardians' base (t-eng-w6herd 411d4ee24) and main 4b212821e. Where the lines on the rounds below speak of red light, see IN PAINT: there is none any more.

## The three rounds (SCOUT-W7 played it cold, 12-29; its four points and the lead's order are in)
1. **Bite, and run.** Four bites, red eyes, "Run.", and the old roots glow warm. The arm comes out through his own hole, as high as the hole. Whoever is struck is carried back to the roots and the hole closes by one bite; struck again at once, by two; and then by all he had bitten. Through: Thornbark opens his eyes and looks at him, 1.7 s, before anything else happens. Then it all grows shut and puts him out.
2. **His arm is the way in** (`thornWay.ts`). "It grows back. Follow my arm in." A bite closes at once. Three nibbles, or 2.4 s of nothing, and the whole way through the hedge glows red. The arm tears it open; as it goes back, the way stands open behind it, 4 s (Easy 5), the same every time. At its end a root: two bites and it snaps, the hedge closes and puts him gently out. Three roots. Whoever is struck: the arm takes the thorns back with it, and no way opens. Too late costs nothing, and what is bitten stays bitten.
3. **Behind me.** The thorns let go of Thornbark, grow over the old roots and go for Pokey. Red runs along the whole floor; Thornbark's arm comes down, the red stops at it, and so does the thorn. It hangs in his arm: two bites, from as far as 78 px. Three alone, then three in pairs (one more bite, or back behind the arm?), then the stump: three bites.
- **The last thorn is the player's.** "One is left. In my paw." His paw lies open, the thorn stands in it, and nothing happens. He looks at Pokey, then at the thorn, every 6 s; after 12 s Pokey: "I'll pull it out!" A tap, a slipped tap, a flick up or sideways, or a step back from it: Pokey goes there, holds on, pulls. *Plop.*
- **The end answers:** Pokey climbs into the open paw, it lifts him and closes round him, Thornbark shuts his eyes and hums three notes. Only then the picture stops. If Pokey stands still at the roots in rounds one or two, he hums two and breaks off; the third time three.
- **A lost life:** round one keeps the holes, round two the roots he is through, round three begins again. **Easy:** no heart, more time, and after 6 misses or a minute it is given.

## The words before 12-30 (now see the top; all YES, the lead 12-29; NEW since, the lead left the first to me: "It grows back. Follow my arm in." · "Right behind his arm! Run in!" · "Pull it out!")
From the page and the story: "Nibble! Then back to the roots!", "Run.". MINE: "That was not me." · "Red eyes? Back to the roots!" · "They want you now. Get behind me." · "It's stuck! Bite it!" · "Behind his arm! Then bite the thorn!" · "That's all of it! Eat it up!" · "One is left. In my paw." · the card "FREE AT LAST · THORNBARK".

## IN PAINT, and SCOUT-W7's second play worked in (Tue 12-29, 12:16 PM; `pics/s1-in-paint.jpg`, from the running page, sideways and upright)
- **No drawn guides.** The red box is gone from all three rounds. The shadow of the arm (or of the thorns) runs out along the floor as far as it will come and lies there; dust runs with it; his eye is red, three great thorns at the near side bend outwards and tremble (the movement is the warning), then his claws come through them, farther and farther, and the thorns round the hole stand up. No red glow anywhere but his eye. A test holds it: full length at least 0.9 s before, longer on Easy.
- **The hedge** has grown: a round ragged top, bulging sides, a wide foot. A hole is a low arch, and through it one sees the hedge's own far side, dark, so it stands on the ground wherever he bites; a few thorns stand at the hole's feet, in front of Pokey.
- **Pokey bites** with `mega_1` from his own sheet (both hands and his head thrown forward), and pulls the last thorn with it. Nothing to buy.
- **`GuardTell.hush()`** (guardian.ts, new, W8-PITCH-2): what is being said is over. S-1 uses it as the paw begins to move.
- **The heap** by the roots grows with each bite, and in round three stands up against him.
- **Under his arm** a tap takes the step to the thorn by itself (up to 120 px past where a bite reaches).
- **The last thorn:** from farther off than 90 px a pull counts only 2.8 s after his paw is down and once the thumb has rested 0.3 s (or once the help has spoken, 12 s). Near the paw at once.
- **At the roots, nothing red:** after 6 s one eye opens and looks at Pokey and at the hedge; after 12 s Pokey: "That hedge looks tasty. One nibble?"
- **Round two:** his eyes go red by themselves after 2.4 s (was 4.2). Who stands at the root and does not bite: Pokey, "I'll bite the root!"
- **Pictures:** `python3 tools/art/thornbark/free.py`, then `sheet.py` (runs `parts.py`), writes `src/assets/bosses/thornhedge.webp` (2048 x 1430) and `src/game/thornhedgeFrames.ts`.

## PAINT: all ours, nothing to buy (looked at one by one, Tue 12-29, 11:40 AM)
`pics/s1-painted-from-ours.jpg` is a paste-up of our own pieces at the fight's sizes, nothing bought (`tools/art/thornbark/mock.py`): the eyes go red; behind his arm the way in; the arm that shields; the open paw. A phone shows about 2 picture px for each world px here.

**Found: Thornbark himself, sitting, old, his eyes shut, his club laid down**, 516 x 520, painted, in no level: `src/assets/w6to10/props/guardiansfree.webp`, frame `free-thornbark`. (The other guardians are in it too: worth a look for every boss.) The 25 pictures called `freed` in `thornbark-anim` are no use: red eyes and the club in each.

| What | From | How | Cost |
|---|---|---|---|
| Thornbark sitting | `free-thornbark` (thorns already cut off: `src/assets/bosses/thornbark-free.webp`) | mirrored; head, near arm and body as three parts; the fur behind the arm filled in. Shown at 600 px of its 520: a little soft | $0 |
| His thorns, rounds one and two | `w1-thorn-vine-column`, `w1-thorn-hang-a, b, c` (branch art-director, `reference/art/cut`), and the spikes he had | laid over his shoulders and feet | $0 |
| Red eyes | code | a glow in the painted sockets | $0 |
| **His face awake, and content**; asleep | his own head: bowed by 30 degrees, the neck filled with his own fur, one eye drawn open (`python3 tools/art/thornbark/parts.py` writes `tools/art/thornbark/out/`, not in git: `awake.png, content.png, asleep.png`) | carved; his lids are the closed ones he has | $0 |
| **His long arm** with claws; **the arm as a shield** | the near arm of the same painting, cut out and laid straight, three claws drawn (`out/arm-claws.png`, 470 x 170). It is his FAR arm: the far one of the painting is taken off (`-armless`), this one is drawn behind him from the shoulder | It reaches about 270 world px from the shoulder at 819, so to 581; in round one the light goes to 520: there it is stretched by 15 % or he leans | $0 |
| **The open paw** | the same arm turned over, a palm drawn in it, claws up (`out/paw.png`) | the three claws are parts of their own, so that they can close round Pokey | $0 |
| The hedge | `w1-thorn-tangle-big` three times, standing, over the dark `w1-bush-hedge-tall`: it reads as thorns, not as a bush | cut into bites by a mask with tooth marks; straw by recolouring | $0 |
| Thorns that stand up in a hole | `w1-thorn-row`, 379 x 235 | six single thorns cut out | $0 |
| The old roots | `w1-hide-root-arch`, 345 x 180 | its right half, standing. Soft (stretched about 2 times); the roots painted into World 7's middle ground (`w7dusk-mid`) are sharper and the better source | $0 |
| The thorns over the roots | `w1-thorn-mound`, 375 x 219, and the three hanging ones as stems that move | | $0 |
| The thorn that lashes | `w1-thorn-hang-b`, 72 x 427, lying | bent in code; bites by the same mask | $0 |
| The root at the end of the way (round two) | the same painted roots of `w7dusk-mid` | three, upright, with the bite mask | $0 |
| The last thorn | a spike off his own back | | $0 |
| The room | World 7 at dusk (`w7dusk-sky, -far, -mid`) and its floor | he is found from 7-7, and the story shows him in these ruins already | $0 |
| Pokey biting | today's sprite, turned in code | enough. A clip of his own would be nicer: job D, only if there is money over | D |

### To buy: nothing that must be
The three pictures (face awake, long arm, open paw, about $1.00) came out of his own painting. Only if there is money over:
- **Pokey bites** (Wan2.2 image to video, first and last frame pinned to his standing picture, 8 takes, about 15 minutes, **about $0.70, a guess** from ART-NEXT-d's). "The little orange-brown sloth leans forward, takes one big quick bite with his whole head, leans back and chews with full cheeks. His feet stay where they are. Flat background, no camera movement."

**The weak places, for whoever finishes it:** his drawn eye is code, not paint (small on a phone, but the only thing he looks with); the fur is shown at about 600 px of its 520, a little soft.

**Nothing bought.** Work for ART-W6 without buying, a guess: the cutting S to M, his three parts M.
**In the story, done, $0:** once freed he is that same sitting sloth, a sprig of leaves on his head (`thornbarkSprite.ts freedThornbark`; `pics/s1-freed.jpg`), one step lighter and warm from the left since 11:40 AM. The old fight ended on the snarling `rest`: both are gone.
**Sounds nobody has listened to:** the crunch (made in code) and all the borrowed ones.
