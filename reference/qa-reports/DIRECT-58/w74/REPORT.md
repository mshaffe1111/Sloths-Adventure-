# 7-4 "THE WAY UP", Two heads, one sloth: the whole level in gray (DIRECT-58, Wed 12-23)

Design: SCOUT-W7's (`t-w7-scout`, w7-4-two-heads). Data: `src/game/direct/level74.ts`. Page: `python3 tools/testlink/build.py --toy way`; in the real game: `?fixture=level74`.
Pictures: `real-game-upright.jpg`, `real-game-sideways.jpg` (the real game, a late hand by touch, from the first head to the door).

## In paint, and nobody past the two friends (12-24, 7f99f0352)

**The find:** whoever held right, or up, in the fall through the last hole landed on the broken edge 380 px under it and walked out by the door, without ever meeting the two friends: 30 of 36 ways of falling, both settings. It had been so from the first layout. The hands and the test thumb mostly fell straight, so no play had shown it; seen in a still, by the clock (door 6 s after the hole, not 22).
**The cure:** loose stones, the first floor's painted ones, stand from the landing down to the edge (`twoBodies.shut`) and crumble when the big friend stands up, once Pokey has been down there. The curled vine cannot be taken and is gray; it turns green as it comes down. `stones.jpg`, `paint-upright-end.jpg`.
**For the next level: let a hand hold the way to the door through every fall and every opening. A hand that knows the way does not find the way past it.**

Also in this version: the four flags stand before the house's wall (the wall had hidden three); Easy's heart on the first landing out of the bed; one last petal on the slide (longest time with nothing to do 3.4 s, was 4.6); every wall 48 px wide, the yard's floor 50 thick (paintcheck 82 lines, now none); flags count in the order he meets them (by x, floor 17's would never have been taken); a flag in the hall.

| Checked on 7f99f0352 | |
|---|---|
| 7-4's tests, the heads', bodies', slide's, house's, levels.test.ts | 115 green |
| paintcheck, pace (both settings), thingsee, draw check | pass |
| lock against the common tree 4390a914c, 8 layouts, both settings | 101 of 102 the same; 7-4: its stones |
| whole level by touch in paint, late thumb | upright 204 s, 2 hearts; sideways 212 s, 1 heart; all on the slide; 0 page errors |

**Not done:** the whole suite was never finished on any version (stopped at 3,094 green, 0 red, on an older one); clipcheck; the speed with the house on. The word THE hangs on nothing until ENG-W6MUD's columns are in the common tree (ENG-W6A has the line).

## Speed, the seven spots and the vine (12-24)

| whole level beside 4-3, `walk7.mjs` (ENG-LIGHT), late hand, gray on | upright | sideways |
|---|---|---|
| 1108e965c (ENG-LIGHT's number) | 1.36 | not walked |
| with ENG-LIGHT's ca020147f | 1.26 | |
| and the world through the plain filter | 1.18 | |
| and the slide's dark edges laid into its light, every wall one piece (003b47bdb) | **1.15** | **0.92** |

Bar 1.2. By place, upright: the slide 32 to 33 ms for 4-3's 23.5, the tower 23 to 28, the last look 37. The picture, gray OFF, finest filter against plain: at most 0.16 % of px differ by more than 8 of 255 where the plain one is used; Pokey keeps the finest. The slide against the old way: under 1 %.
**Not hidden in this number:** World 7's painted ground and backdrop are drawn under the gray, about 14 ms a frame in the tower. They are left in. Measure again when the paint is on.
Lock against 1108e965c, 8 layouts, both settings: 102 of 102 the same. Draw check: pass.

**Seven "walk-under slots" (ENG-W6A's level check):** each was the seam between two blocks of one wall, with stone on it: nobody can stand there. Every wall is one piece now: 7 and 7 before, OK and OK after.
**The first vine** ran through the loose stones that stop the first floor's end; it hangs beside them (x 5838).

## The lead's playthrough of e38068ff39: two finds (12-23, 11:38 PM ET)

**1. Upright he never got out of the bottom.** The lead's run itself (seed 5) got out here both ways up, so it hangs on timing. With every touch coming up to 0.3 s late it stood still here too, CHECKED step by step: the thumb of the test script lay on the glass, thought it was steering, the game had no direction from it, and it never moved again. The low palm was held out all that time. That this is what happened to the lead is LIKELY, not proven: their log was not seen. Cure: after half a second of no answer the script lifts the thumb and puts it down afresh (level74play.mjs).
Found by the same question: after a fall the low palm came back only after 3.4 s (Easy more). Now he is on their floor for 0.3 s and they let go of the vine: palm out again within 2 s (twoBodies.ts `falls`, ENG-STEPFOOT's file). Test: from 11 spots of the whole floor, off the palm and off the vine, four hands (the three and the slow one), both settings: palm within 2 s, all out.
NOT done as asked: the palm stays where it is, in the middle left; it does not come to where he stands. The second palm and the vine are measured from that place.

**2. In the hall he stood at the left edge.** The first head asked for the picture from the hall already, 5000 px away, because its floor is at nearly the same height. Now it asks only once he has come to it (headPiece.ts, ENG-W6BASKET's file). He stands 0.3 in from the left upright, 0.37 sideways: `hall-after.jpg`. Test: no head asks in the hall; on the ledge over them it does.

Bottom floor by touch in the real game, touches late by up to 0, 0.15 and 0.3 s: out, both ways up. Up to 0.5 s late: upright out in 78 s, sideways not out in 80 s (the script's jumps miss at that lag). One run (0.3 s, seed 5) died here for lack of memory and was not repeated.

**The whole level by touch on this version (1108e965c, the lead's seed 5, late, flick, Normal):** out both ways up, 224 s upright, 232 s sideways, 0 hearts, 0 page errors. Draw check: pass. **Not run on it:** the whole suite, clip and paint checks.

**Next, not taken yet:** ENG-LIGHT's ca020147f (`lean: true`): his slide 32 -> 25 ms a frame upright, 40 -> 28 sideways; the whole level still 1.33 over the 1.2 bar upright.

## Slow players on floor 18 (ENG-BOTS2's find, 12-23)

ENG-BOTS2 found that whoever thinks two seconds before every lean never leaves floor 18 on Normal. **That was my scripted hand, not the floor.** To hop over to the other head it leaned and jumped, but the lean woke the head it stood on, it thought afresh at that and let go after one step (1/30 s), so it never got across, and with slow answers it did so for ever. The hand now holds the hop for up to 0.4 s, as a thumb does. Nothing in the game was changed.

New hand `slow`: two to four seconds before every word, one in five on a landing the wrong way; it is in the level's test (3 rides a setting).

| first head to the door, 40 rides each, all 40 out | time | on floor 18 | he takes them back there |
|---|---|---|---|
| Normal: sure / ordinary / child | 121 / 132 / 167 s | 8 / 12 / 22 s | 0 / 0.6 / 1.1 |
| Easy: ordinary / child | 140 / 163 s | 12 / 16 s | 0.2 / 0.5 |
| **Normal, slow** | 292 s | **139 s** | **7.3** |
| Easy, slow | 211 s | 57 s | 2.4 |

ENG-BOTS2 ran theirs again on 36609a460: 264 of 264 out; the word trap is taken back.

**The giant's patience grows (the lead's yes, 12-23):** the first miss keeps his eye open 0.5 s longer as before, the second 1.5 more, the third 2.5 more, and so on (headRoll.ts `stays`, ENG-W6BASKET's file, a commit of its own with its test).

| Normal, 16 rides a row, all out | whole ride | he takes them back | most |
|---|---|---|---|
| 1 s before every word | 136 s | 0.4 | 2 |
| 2 s | 193 s | 3.1 | 4 |
| 2 to 4 s | 214 s | 3.2 | 5 |
| 2.5 to 5 s | 241 s | 3.7 | 4 |
| 5 s | 267 s | 4.1 | 5 |

Easy: 142 to 258 s, 0.1 to 3.3, at most 5. The level's test holds it: 0.3 to 5 s, even and uneven, both settings, a hand that is always right and one that is now and then wrong: out of every floor, no heart, five yawns at the most.

## After READ-1's cold play: the lead's six (1ac4612d5)

| | What stands now | Proof |
|---|---|---|
| 1 | Once both heads lie at home the giant cannot breathe any more; both eyes open, and the floor opens after 0.8 s, as in the room above. He takes them back only if one lies there alone for 4.2 s (Easy 6.3) | test: every distance between the two, by 0.3 s |
| 2 | The head he rides waits, eyes half shut, looking to one side and the other, on every new floor he gave no word for. A press since the floor above, or a thumb that is on as it lands, is a word and costs no wait | test: a minute with no thumb never gets past floor 2, both settings, three ways of letting go |
| 3 | The club hangs with a gap under it and a petal in the gap: he ducks (as under the slide's low beam) or hops, and it swings away. The first one Pokey ducks by himself. Who does nothing is knocked off, no heart, and it hangs swung out till he is past | `club.jpg`: the first; a thumb that does nothing (it stops just before it hits); thumb down |
| 4 | The vines into the two rooms are taken only by a thumb straight up; any lean goes past | test: 48 leaning jumps a room, none caught |
| 5 | Both rooms stand in the middle of the picture | measured on the page at every step of a whole ride, upright and sideways: no nest under a button |
| 6 | Both friends and he are in one picture from the vine to the door (ENG-STEPFOOT) | `page-whole-*.jpg`, the last stills. He is about 22 px high just before the door on a 390 px phone |

Also: a waiting head that he leaves shuts its eyes and comes after him (ENG-W6BASKET's find: it would have asked for ever). 2,000 of 2,000 random hands bring both home.

| Normal, first head to the door | plays | out | time | in the giant's room | he takes them back |
|---|---|---|---|---|---|
| sure | 10 | 10 | 121 s | 8 s | 0 |
| ordinary | 40 | 40 | 128 and 136 s | 12 and 11 s | 0.7 and 0.4 |
| child | 20 | 20 | 167 s | 20 s | 1.1 |

Wrong ends, ordinary: 1.95 a ride, 35 of 40 at least one (the lead's aim 1.5 to 2). Whole level by touch, flick, late hand on the floors: 224 s upright, 215 sideways, 0 hearts, 0 page errors. Draw check: 7-4 and 7-6 pass.

**Left out or not known:** nobody has played this version; floors, long walls and the house's vines are gray; a punch does nothing to a club; the speed ENG-LIGHT measured (the slide and the tower are over the bar upright) is not touched; the whole suite is running on this hash; clip and paint checks neither.

---
# Before READ-1 (kept as it was written)

**Worst first**
- **No person has played it.** Every hand below is a program.
- **A scripted touch on the painted slide says nothing about hearts:** this machine draws it so slowly that the touch comes late. On 8ac105c35 with the pictures, both ways up, all 8 hearts of the two runs went on the slide, none on the floors. A late thumb is measured below instead.
- **A brand-new save** (opened by the link, no first-time lessons had): the lessons now wait while a head carries him, so his own lines have the ride; on his own feet they still come, and by the door "Reach the shrine to finish the stage." lies over THE. Whoever comes to World 7 by playing has had them all.
- Some walls of floors 4 to 7 hang in the air: gray, for whoever paints it.

| Normal, from the first head to the door (80371a524) | plays | out | time | the hard face yawns |
|---|---|---|---|---|
| sure | 10 | 10 | 125 s | 0.1 |
| ordinary | 40 | 40 | 135 and 146 s (two times 20) | 0.8 and 1.0 (the lead's limit: 1.2) |
| child | 20 | 20 | 192 s | 2.6 |

Wrong ends, ordinary: 1.95 a ride, 36 of 40 meet at least one; none on floor 14 (was: nearly everybody one). Older counts, before the heads' last rules: never changes heads by itself 20 of 20 out, 187 s; forgets a head 20 of 20 out; Easy, ordinary 20 of 20 out, 147 s.

All CHECKED on the real engine by the pad (`tools/difficulty/level74Hand.ts`). Hearts lost on the floors: 0.1 a play at most.

**What was changed by a finding**
- Floor 17 goes on the way of 16. Turned against it, the empty head fell asleep right before the hard face (even the sure hand met one yawn every time, 10 of 10; now 0 to 1).
- Floor 7's closed end stands 100 px from where they come down, not 180: 22 of 40 ordinary hands had lost the second head there. With ENG-W6BASKET's new rules the ride went from 199 to 149 s.
- His slide: 61 s on Normal, 60 on Easy, was 110 (the lead). Each lesson with its line, one more of its kind after it, the climax but for its last three things. The live 7-4 is untouched.
- THE hangs 150 px over the floor: at 215 the bar at the top covered it, sideways.

**By touch on the page, the whole level from the hall to the door, Normal, a late hand on the floors** (his slide is played by one sure hand whichever is asked for; its pictures plain, see above)

| input | upright | sideways | hearts | page errors |
|---|---|---|---|---|
| flick (7600ca10d) | 226 s | 208 s | 0, 0 | 0 |
| the on-screen Jump button (cd3fb5367, painted heads and friends) | 232 s | 229 s | 0, 0 | 0 |
| flick (73d19fe7e, everything painted, still palms) | 230 s | 254 s | 3 (all on the slide), 0 | 0 |
| in the real game, from the first head, the Jump button (9dbd201c3) | 146 s | 135 s | 0, 0 | 0 |

`page-whole-upright.jpg`, `page-whole-sideways.jpg`. Draw check: 7-4 and 7-6 pass, both ways up, on 73d19fe7e.

**A late thumb on his slide** (`npx tsx tools/difficulty/slide74Thumb.ts 300`; hearts a slide, of five; 300 slides each)

| thumb | Normal, whole (110 s) | Normal, now (61 s) | Easy, whole | Easy, now |
|---|---|---|---|---|
| grown (30 ms late, the house's) | 1.5 | 0.2 | 0.0 | 0.0 |
| child (90 ms late, the house's) | 2.1 | 0.6 | 0.6 | 0.3 |
| late (150 ms, a guess) | 3.9, a life in 27 of 100 | 1.2 | 2.1, a life in 5 of 100 | 1.0 |

On the half-length slide nobody loses a life. What costs is a gap or a plank wall. No thumb here does the wrong thing or learns, so read it as rough.

**The whole suite** on 314e8f975, stopped before its last few files: 2,803 green, 7 red seen, none from this level: 5 from the base's thumbs line (REL-52 has the cure), 1 World 5's pictures (the same), 1 the heads' font (cured since by ENG-W6BASKET). NOT run again on the last hash.

**Not run:** clipcheck, paintcheck.
