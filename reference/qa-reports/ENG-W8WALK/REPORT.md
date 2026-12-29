# ENG-W8WALK: the sleepwalk, the end without a door, and the two skies (12-23)

Built by DIRECT-59 on t-direct-59, game code of the walk, the end and the skies at 996b0e2b3b2be95fdd0542ff65f4168b11603f4d, of beats 1 and 3 at 3378c0510eebf40741577d16c1c9b54dbd151fc5 (after it only the toy's petals went). No level yet: a toy row, gray (`?fixture=walk`, and a page of
its own) and in World 8's paint (`?fixture=skies`). The lead has played the page and accepted the walk and the end. CHECKED = I ran it or looked at it.

**Play it:** `python3 tools/testlink/build.py --toy walk`, serve `tools/testlink/dist-toy-walk/`. In paint: the dev server, `/?fixture=skies`.

## Worst first
1. **No child has played it.** Whether one sees that a thumb hops him is open. My late hands miss 0.41 times a play on Normal (child), at most twice, 0 on Easy; their
   habits are guesses.
2. **The level bots cannot walk the road.** Their rule is written: `bots-rule.md`.
3. **The slow phone is a slowed-down container,** a quarter of its speed, not a phone. It is good for comparing one frame with its neighbours, not for
   absolute times.
4. **The card stays up 1 to 2 s longer on that phone** (about 5 s before, 6 to 7 s now): it waits for the night as well. A phone whose line is so slow that
   the night is not in after that wait still pays for it as he falls asleep, up to 1 s of standing still in the dark. Not cured.
5. **The sounds are not heard by me;** his walk with shut eyes, the tree and the two on the limb are stand-ins. In the paint, tree and Dot's double are still flat.
6. A new player's card says "Tap here when you've read it. I'll wait!" and at the end hers goes by itself after 4 s. By 8-1 he has learned the tap, so he
   should not see that line there. Seen only on an empty save.

## The two skies
| | CHECKED |
|---|---|
| What | awake `w8sunset`, asleep `w8night`; they change places in one frame while the picture is dark, both ways; at the top the night stays |
| The frame of the change, 1x | 2 to 19 ms of drawing, as the frames before it; no frame dropped |
| The same at a quarter of the speed | 6 to 57 ms, as the frames before it. The frame AFTER it took longer twice (36 beside 6 upright, 27 beside 10 sideways) |
| Memory, the cut strips | upright 98 MB for both, sideways 56. One sky upright is 49 |
| Never a third set | a late one of the same world is let go at once |

**What the slow phone found.** The first time he fell asleep the game stood still for 1.0 to 1.1 s, and the night came in late, in the light. World 8's own set, asked
for by the general preload, landed last and pushed the night out with all its strips, since only two sets of a world are kept. **I first blamed something else** (that I had
cut the night at one size only, to save 22 MB), wrote it into the code, and the next measurement showed the same stand-still. The false comment is out. `slow-phone.txt`
holds before and after.

**For whoever lays 8-1:** its row in `stageBackdrops.ts` says `w8dawn`; it must say `w8sunset`, or a third set is loaded and thrown away at every start.

## The lead's four, 2:31 PM
| Asked | Done |
|---|---|
| "I walked." must be his | CHECKED in the whole game: his own card, orange, his name. Her question goes by itself after 4 s; before that the answer would have come after the end |
| Next level and petals, seen | CHECKED with the row standing in for 8-1 on the page only: petals 2/2, "Next stage 8-2", tapped, 8-2 opens, both ways up (`card-petals-and-next.jpg`) |
| The bots' rule in ten lines | `bots-rule.md` |
| Sideways the whole tree as he wakes | CHECKED, and upright too |

## Beats 1 and 3: the first sleep, and the first letting go (3:15 to 3:40 PM)
Pictures: `beat1-upright.jpg`, `beat3-upright.jpg`, `beats-sideways.jpg`. Play it: `build.py --toy first`, or `/?fixture=firstsky` in paint.

**The lead asked:** the first time he lets go himself must be a choice he makes with his thumb, seen as brave.
**What was wrong:** at a bloom he only stands beside, a child lifts his thumb to STOP, and sleep happens to him.
**What it is now:** the flower stands at the brink. He runs out, catches its stem and hangs over the drop for as long as a thumb is on the glass; push on and it bends further. Lift the thumb, and the
flower opens, lights close up under his feet, his hands open. A thumb back within 2 s and he has it again. The level opens with the same picture and nobody's thumb down.

| Found by looking at the whole game | Cured |
|---|---|
| the start card was still opening as he fell asleep: nobody had seen the evening | the first flower waits 2.5 s |
| "Flick up to hop up or over." came up at a gap that no jump crosses: wrong advice | that lesson is not taught at such a gap |
| after a miss he looked away from the lights that lead him back | he looks back the way he has to go |
| a miss at the third hole meant the same 20 s again | a hole he has missed waits for him the next time. **This changes the road round the tree too** |

CHECKED: 11 of 11 tests, 17 of 17 planted faults red (`first-sleep.txt`; the first round caught 15: one planted fault showed a rule that did harm, it is out), the built page by real touches to the door
both ways up, untouched at the start (over the first gap at 15 s) and with a thumb on it from the first second (18 s).
**Not known:** whether a child lifts the thumb. That is the question to watch when somebody plays it.
**Still rough:** his hands do not open finger by finger, his vine pictures stand in; the flower and the lights are my drawing.

## Dot's round, and the evening as one page (3:40 to 4:10 PM)
Pictures: `beat5-upright.jpg`, `beat5-sideways.jpg`, `way-of-lights.jpg`, `evening-played.jpg`. **Play it: `python3 tools/testlink/build.py --toy evening`, then `tools/testlink/dist-toy-evening/`** (91 files, 30 MB, in
World 8's paint), or the dev server, `/?fixture=evening`. The four sleeps one after another: about 1:40 for a quick grown-up. Beats 2, 4 and 6 are only floor.

- **The first time** she is out already. He is half way over when she finds him: "Pokey? Pokey, I found a..." He wakes, stands on nothing for a second while the lights flicker, and drops soft.
- **Then** she sits by the flower, quite still, wings folded. She leaves when he has hold of it again, so he always sees her go. Up to 4 s after that he may let go; later, and she is back too soon.
- **Beside her he cannot nod off:** his eyes open and his hands hold on. A thumb must come down again before he can let go.
- **Woken again,** she stays away 3 s longer the next time, 12 at most. Nobody is told.
- **One Dot, never two:** her real picture, out in the stage; the guide draws none by him meanwhile.
- **The way of lights** (the lead, 3:38 PM): fireflies of two kinds and two brightnesses, a little sag, brighter where he treads, an unbroken shimmer under them so only a hole is dark. The same lights
  rise as the stars. Alone it costs 2.1 ms a frame in this container.

CHECKED: 9 of 9 tests and 15 of 15 planted faults (three got past the first round; the tests hold them now); lock 816 of 816 on 70a758399a; the page to the end by real touches, both ways up, once untouched at
the start and once with a thumb from the first second and 6 s late at Dot's round (`round-and-evening.txt`).
**Not known:** whether a child sees that it is about WHEN. **The whole evening at a quarter of the speed** (both ways up at once, the test set beside it, so on the harsh side): to the end, the middle frame after 50 ms, one in twenty over 117. The longest waits are 550 ms: upright as the first flower opens, 2.4 s in, sideways at 51 s, awake. The first black costs 383. Looked into since, with a profile at that moment: it is not the flower. The view opens there, and World 8's ground plants are painted as each first comes into sight (`drawW8Stones`, about 60 ms of drawing code at a quarter of the speed, so about 15 at full); most of the rest is this container drawing without a graphics chip. Every World 8 level pays it; not cured here. **Stand-ins:** the tall tree (in the skies' colours now), the flower, his hands.

**The two drawing faults the lead found, 4:16 PM, mended:** the square patch in the evening's trees was in the painting (`w8sunset-mid.webp`, a crown cut off at the strip's seam); ART-W6 had it mended already
(705ab482c3), in as its own commit 5b2fc1d6df, **which must wait for World 8's release, since live 8-2 and 8-5 use the same strip.** The tall tree has roots and grass over its foot.

## The engine lines for ENG-W6A to read, one commit each
| Commit | What |
|---|---|
| 7a67921631110cf6094f0b3f29a01fc6b7af5d4f | a level may end by itself |
| 78c0f854a33d25732e0d0204f080516b11a0e316 | a piece's line may be Pokey's |
| 3a7379ea89637a61df221404416a727b49d08075 | a framed box may say where its foot stands upright |
| 093a612fca677950d5e77d831c7de8ac97fe8b47 | the two skies (engine, scenery, backdrops, the card's wait) |
| 54c825e1f56201a20873bd4adaf274235677111a | the gap lesson is not taught where a gap is crossed asleep |
| in c72f0e0afc4b150b48d7d7d3363b289010062448 | he may be drawn holding something upright of a piece's own (`PlayerState.grips`, one line in heroSprite.ts). Cut out at the join |
| in 666d6f0ceae51b25429246067d8d3de577798118 | a piece may have Dot out in the stage (`StagePiece.dotOut`, one line in guideView). Cut out at the join |
| in c163e23f772e92a35b1308e889b21994d26f6fdc | a piece may place him, and says he dreams. Not yet a commit of its own: I cut it out at the join |

## Checks
| Check | Result |
|---|---|
| Own tests | 64 of 64: the walk 16, the skies 5, the bloom 43 |
| Planted faults | 33 of 33 red (18 on the walk, `planted.txt`; 15 on the skies and the end, `planted-skies.txt`) |
| The lock against 9c81fa891c | 816 of 816 builds, 102 of 102 stages unchanged, on 996b0e2b3b and again on 3378c0510e |
| Hands | 600 of 600 plays to the top (`hand.txt`), run again with the missed hole that waits: the longest child's play 54 s, it was 69 |
| The built page by real touches | to the end both ways up, Normal, one miss at the third hole, no page error; on 996b0e2b3b |
| tsc, generality | PASS |
| The whole test set | on 996b0e2b3b (before beats 1, 3 and 5), still running: over 2,500 green, 3 red, all three as red on 9c81fa891c, before my work. `artUse.test.ts` (eight World 5 pieces nobody draws), `fallEnds.test.ts` and `flowerReach.test.ts` (both 5-7). The two of 5-7 are green on the release line, t-eng-w5join bdbf0bddee |
| NOT RUN | drawcheck, paintcheck, clipcheck: no live level changed. They belong to the join |

## Learned
- **Measure on the slow phone before leaning on it.** At full speed the skies looked perfect; the fault showed only at a quarter of the speed.
- **A cause is a guess until the cure moves the number.** Say which number it should move before writing it down.
- **Look at the end in the whole game, not on the toy's page.** The page has no Dot: the answer that never came was invisible there.
