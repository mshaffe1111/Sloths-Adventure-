# 7-5 "Stone Sentries", after Zelda II: the plan (DIRECT-63, Wed 12-23), as laid in gray

Stands on `w7-5-shared.md` (SCOUT-W7, accepted) and `w7-words.md`. It takes the place of `w7-5-plan.md`, which was for Lode Runner. RULED = the lead. Matt picked **"Whoever wakes comes along"** at 6:43 PM. The whole level stands in gray: `src/game/direct/hall75Harness.ts`, opened with `window.__play('7-55')` or `?fixture=whoawake`. "By script" means no human thumb has played it yet.

**A child says:** "No dust on his feet. THIS one's awake!"
**The goal line** (ruled): Find out who is awake.

## Where it stands (Thu 12-24, 5:33 PM ET)
**Painted, and GO** by its builder on `ef60c93915ed4a848073e39802a50ab76a91089a` (ENG-W6BASKET's, on World 7's one tree t-eng-w6a, with SCOUT-W6's paint); the lead took the go and plays it whole. The layout is `src/game/direct/hall75Harness.ts`.
**Changed since the numbers below were taken (they are the gray level's of 12-23):**
- The first dark hole is 40 px shorter (Easy 34): one early flick now works there for 0.35 s, not 0.21. Everything after it stands that much further left.
- A flag on the island between holes 2 and 3 (widest gap 2,245 px); four petals over fallen blocks, three moved.
- Whoever forgets a friend waits however he likes at the door, standing, hopping, punching, wandering: he comes. The sentries never speak: the late one only yawns. The tip is Pokey's: "In here, a punch is a knock."
- The slabs of the fallen wall are lower: 66, 142 and 218, the top at 290.
- THE GOODBYE waits for no look: the three set out for the sill at once and lift their moss as soon as he and they are in one picture, once. Before, whoever ran on got none (0 of 48), and whoever stopped over them only if he happened to look right. Now 48 of 48.
- `keeps` on the friend with the flower: whoever was thanked finds him awake in 7-8.
**The play that stood on an island for good (12-23)** was the controls, not the level: a right thumb that rests on the glass and then slides up was taken for the steering thumb. ENG-W6LIGHTS cured it.
**The tools (`tools/engine/`):** `d75fingers` (whole plays by touch; `--end` only the last steps), `d75runner` and `d75end` and `d75bye` (the goodbye), `d75hop`, `d75missed`, `d75doors`, `d75tiles` (is anybody ever held), `d75window` (how wide each first leap is), `d75flicks` (the shared hand), `d75looks` (a still at every flag, heart, hole, tile and door), `d75remembers` (7-5 into 7-8), `d75sandhand`.
- The slab after the goodbye begins 55 px sooner (`b285c59c5`; in World 7's tree since `4ba7ad7df`): one flick has 0.37 s there, not 0.18.
**A slowed page (`--slow 4`)** is only a fair test with the thumbs inside the page (`--inpage`, now always on with `--slow`): with it 2 of 2 whole plays are out, 2:14 and 2:27. Every slow play before 12-24, 5:30 PM, measured the script's own detour through node.
**Not done:** a human thumb, the sound heard by anybody.

## The numbers it stands on
| | |
|---|---|
| Pokey runs | 285 px a second |
| A sentry walks | 190, to where Pokey was half a second ago, 32 px behind the one before him (built) |
| A sentry answers a knock, and takes his first step after waking | 2.0 s late, Easy 2.5 |
| A cracked tile holds (ruled) | 1.1 s |
| Upright he sees (measured in the game today) | 310 px ahead of him, 130 behind; 270 the other way once he has turned round |
| Sideways | 300 to 465 px behind him, the rest ahead |
| Nothing to do (the pace test) | never over 4 s. Walking one way counts as nothing: so never over 1,100 px of flat floor |

## The beats, as laid (Normal; the clock is a quick player's, by script)
| | Clock | Floor | What he does | New |
|---|---|---|---|---|
| 1 | 0:00 | 3,110 px, one hall | "I'm the loudest thing in these ruins. That has never happened before." It is read over the first 700 px. Then his loud step shakes the dust out of a letter in each of five slabs: F, L, O, O, R. Four fallen blocks to hop between them | the hall; the floor has something to say |
| 2 | 0:11 | 330 px | One sleeper, thick dust. He knocks, a breath, the present drops one step beside him (ruled) | the knock |
| 3 | 0:15 | 1,690 px, four cracked tiles, 110 px each, over soft sand; then a pit of the same sand, 370 px, one slab over it | Runs over the tiles, alone. Then **the leap, once where it costs nothing**: whoever falls walks out under the slab. FLAG | cracks; the leap |
| 4 | 0:22 | 2,580 px, three sleepers, all dusty, two blocks, a flag, a second sand pit with a small hill of five slabs | The narrator, read walking: "Every statue faces the temple, waiting for someone to finish a sentence." Nobody has to knock. The pit comes when the line has been read | the way they look |
| 5 | 0:36 | 485 px | Two, 175 px apart, in one upright picture: one dusty, one clean. The clean one opens his eyes, the moss goes up. "Good afternoon. Don't get up." **From here he comes along** | who is awake |
| 6 | 0:41 | 3,010 px: three tiles, a dusty sleeper, **a fallen wall**, a dark hole | The wall: up on a slab, right, back left, and over. His friend walks through it by a small doorway: seen here first, where nothing is lost. Then the first dark hole, **a stair**. **A door for one** | friends at a tile; the way round |
| 7 | 1:03 | 3,350 px: three stand there, one is clean; a tile, two holes and an island | He reads feet, wakes one. **A hill**, then **down into the dark and up again**. **A door for two** | a wrong knock costs time |
| 8 | 1:26 | 4,110 px: **the prints** (SCOUT-W7's second reading): a window, all feet blown clean, prints that go to it and come back, three blocks, a bare stretch, two who stand there; a heart, two holes | He follows the prints to the one who walks. Then **a wide leap first and a short one last**, and **up, low, up, low** | feet say nothing here, the floor does |
| 9 | 1:46 | 2,480 px: a flag, a heart, two holes and in the middle an island with **one tile and three friends** | **The way that is not plain:** the next post is 206 px up and his best leap 169; three petals lead him back up to a slab, and from there he is over. The judged tile. Then **hanging slabs**. A fall is back at the flag. **A door for three** | |
| 10 | 2:05 | the sill, nine steps that **turn back over the hall**, 580 px up | They stop at the sill. He climbs back over their heads, so all three stand in his picture both ways up. He looks: three mosses go up, the flower first. Then on: right, back out over them once more, and right to the door | the goodbye |

**The scripted player: 2:17 on Normal, 2:24 on Easy, 4 s more if he looks at his friends; who waits for nobody, 2:10 and 2:15.** The quickest real fingers there are, who never wait and never look back: 2:13. 22,267 px, 14 flags, two hearts, seven holes, each of its own shape (the lead, 8:57 PM).

**Changed from the plan, and why.** The greeting moved from before the three sleepers to after them: a friend climbs no block, and two lines near each other cut each other off. Two sand pits are new: his first leap that needs both jumps stood over a dark hole that cost a heart. The door at the top does not yet answer his knock, and the word on the wall behind it is not built. The third reading (feet to be read only in the light) stays out.

**In since 9:40 PM:** the gallery behind the holes, where they trot along and he sees them, the sill with 80 px between them, the put-back in the valley (ENG-W6BASKET 5a4e6ea24); the prints, the window and the sleepers with clean feet (ENG-W6LEAF 62d279795). Prints, dust and window are code-drawn, for the gray hall only: they need painting before Matt sees them.

**The leap:** 140 px across, 84 up, a ledge 90 wide; it needs both jumps. By the shared hand an ordinary player misses one in ten, a child one in six. No other shape tried costs an ordinary player more.

## The first 20 seconds, and why they are quiet
7-4 ends loud, so 7-5 starts with nothing but his own steps. There is no way to go wrong before 0:15. By 0:18 he has been given something and has run over cracks. The greeting, and with it the first laugh, comes at 0:35.

## The five slabs of beat 1 (ENG-W6BASKET builds them; the lead, 6:05 PM)
- **Size:** 220 px wide, the front face 110 px high, flush with the floor: nothing to trip over. As laid, 300 to 430 px apart, after his line has been read. At a run he is on one for 0.8 s.
- **The letter is on the FRONT face, under his feet, 80 px high.** The hall is seen from the side: a letter in the top would never be read. F, L, O, O, R, left to right.
- **Before:** packed with dust, a pale shape and no more. **As he lands on it:** the dust runs out in about 0.6 s and lies in a small heap below; the letter stays clean and dark, on every try after too.
- **It does not dip** (ruled, 6:08 PM). World 7's law: a face answers, a crack gives, plain stone never moves. A slab that dips would teach "this one may fall" just before the cracks in beat 3. His loud step shakes the dust out, and that is enough.

## Read, then knock
- **The pair in beat 5 is the whole level in one picture.** Dust is a heap round the feet, with a shape. Clean feet stand on bare stone and throw a sharp shadow. A child who sees no colors sees it too.
- **A knock takes 2 s, and in that time he reads the next pair of feet.** So the next sentry stands 150 to 200 px on, never over 310: beyond that he is not in the upright picture.
- **Nobody is punished for knocking in beats 1 to 4.** From beat 6 on a wrong knock costs time.

## With his friends: what the floor must obey
He runs 285, they walk 190, they stand still while he stands higher than they do, and they go round a hole by their own way.
- Whatever he leaps begins where they have gathered: right behind a tile, or behind a knock. No tile right behind a door: they start 2 s late there.
- A tile with three friends stands once in the level, at the judged place. A second one in beat 8 held a late hand 5.2 s, and is gone.
- From one tile to the next no more than 700 px of floor. Every 100 px more he waits half a second longer.
- A climb without a way of theirs under it leaves them standing where they are. So the wall's way begins before its first slab.
- As laid a sure hand waits 3.8 s at the most on Normal; a late one, and Easy, 5.1 to 5.5 s at the judged tile. The lead, 9:25 PM: leave it, he watches what the level is about; but he may not be HELD. He is not: who runs on has all three with him at the last door, 24 runs of 24.

## Hardness, tries lost in a whole run (the shared hand, 200 crossings of each hole, Normal)
| hole | 1 stair | 2 hill | 3 valley | 4 wide, short | 5 up, low | 6 back and over | 7 slabs | in all |
|---|---|---|---|---|---|---|---|---|
| ordinary | 0.27 | 0.22 | 0.32 | 0.08 | 0.17 | 0.12 | 0.32 | **1.5** |
| child | 0.60 | 0.49 | 0.54 | 0.52 | 0.41 | 0.18 | 1.63 | **4.7** |

Six and seven count together, a fall in either is back at the flag. The sure player loses 0; Easy: ordinary 0, child 0.2.

## Ruled by the lead, 4:57 PM
1. The moss goes up 0.8 s after the eyes open, not a whole breath: two breaths in a row make 4 s of standing still, the limit.
2. He is thanked if Pokey is within 130 px when the moss goes up: as far back as an upright phone shows. If he has run off, 7-8's sentry is there all the same (SCOUT-W7).
3. The stairs turn back over the hall, and he looks down at all three. (Not "everything of the hall in one picture": upright is 440 px wide.)
4. The narrator's line is read walking.
5. Beat 1 gives him something small to do that is also reading; beat 4 is shorter than I had it.

**For 7-8 and 7-9** (SCOUT-W7): the one with the white flower is the first he meets awake, in beat 5. The moss goes up only as a greeting there and as the goodbye in beat 10, nowhere between.

## Held against the built hall (toy 7-95 at 27e77de2b, ONE AT A TIME; played by script on the engine, no thumb)
| Asked | Answer |
|---|---|
| My first plan had three cracked tiles in one run | **Cannot be laid:** the hall's check wants 110 px of sound floor between two. Now 120 |
| The cracks stood after the greeting | **Wrong order** (SCOUT-W7 agrees). He who wakes never hops: at a tile Pokey ran over he has to wait until it is whole. So the cracks come first, with nobody behind Pokey. It holds for all three ideas |
| Beat 9: three friends over one tile | 90 px: 2.8 s with the thumb still if he hops it, 3.4 if he runs over it. 110 px: 3.1 and 3.6. Nobody goes down |
| Beat 9: three friends over two or three tiles | 3.1 to 3.2 s if he stops after each; **4.5 to 8.7 s if he doesn't,** and with three tiles two of them go down. So one tile, no more |
| The greeting, if he waits for all of it | 3.9 s on Normal; **4.4 on Easy, over the 4 s limit.** The moss 0.4 s sooner there (SCOUT-W7 agrees; the lead to rule) |
| At the door for two | At most 4.0 s now for whoever runs. The toy's child still stands 5.9 s at a tile, waiting for one who went down |

**Ruled:** soft sand under a tile costs nothing, a dark hole costs a heart; sand first. The two look different at a glance: pale sand close under the one, dark under the other.

## Pieces
The sentry asleep, awake, moss up, walking late, BUILT (ENG-W6BASKET) · dust and clean feet, art S · a present that drops, HAVE by SCOUT-W7's list · a cracked tile, from 7-1 · a door with a face, from 7-1 · five slabs whose letters lose their dust, BUILT (ENG-W6BASKET) · the hall with its stripes, art. **A test player who reads feet, and one who knocks on everybody:** the second one is not built yet: today whoever knocks on everybody gets through, only later (about 2 s a knock).

## What could be wrong
- **Beats 1 and 4 are 21 s, most of it walking and reading.** If the slabs and his echo don't carry it, it is empty.
- **F, L, O, O, R at the start may give away the word at the end.** I think it makes the end land: he has read it without knowing. The words are the lead's.
- **The goodbye can be missed** by whoever runs up without looking back. It waits until he turns (built); the door's own breath, which would keep him there 2 s, is not built.
- **Three dusty sleepers in a row** may teach "never knock". So the clean one stands right after them, in beat 5, and answers at once.
