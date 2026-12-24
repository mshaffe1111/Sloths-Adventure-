# 7-4 "THE WAY UP", Two heads, one sloth: the whole level in gray (DIRECT-58, Wed 12-23)

Design: SCOUT-W7's (`t-w7-scout`, w7-4-two-heads). Data: `src/game/direct/level74.ts`. Page: `python3 tools/testlink/build.py --toy way`; in the real game: `?fixture=level74`.
Pictures: `real-game-upright.jpg`, `real-game-sideways.jpg` (the real game, a late hand by touch, from the first head to the door).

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
