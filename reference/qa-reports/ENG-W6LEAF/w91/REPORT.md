# 9-1 Pepper Air, finished for the first look (ENG-W6LEAF, Sun 12-27)

**Toy:** `w91p` (painted), `w91` (gray): `python3 tools/testlink/build.py --toy w91p`. In its place in `direct/world9.ts` since Monday evening, no pull request.

## Tuesday 12-29, 11:17 AM: a run under the second low rock, a ride home where something happens
**The second low rock** (x 19,265 to 20,694; the lead: a second small wall was the first once more). No wall. The ground there burns; three little sleepers lie on it, a low bounce apart. The last wakes as she comes into the picture, 0.9 s before she first rolls, and then rolls on under him, just ahead of him, to the rock's end (`BellyRow.rides`). Right held and no pull goes through from every start; a pull knocks him and sends him back to the canes. From his push on the crest to the rock's end it takes over six seconds, so a blind pull always falls under it. Easy: cool earth between. Blue shade lies on cool ground only: hot stone looks hot under a rock too.

**The ride to the pool** (READ-1: seven bellies all alike, a reward and then padding). About nine seconds from the rock on:
1. two sleepers, as before;
2. the next takes a deep breath as he comes, seen, and flings him 860 px up over the mountain; the volcano stays in the picture, upright too;
3. he falls past a cliff, four times a step, onto a plate 1,000 px wide. In its middle the stone is cool, with a flag and fresh canes: there he comes down who only holds on, within 120 px from every start, and there the near sleeper throws him too. The flag always lights (tested; REL-52's find: the last one stood 3,080 px from the door, the rule is 2,000, now 1,682). In the air the petals fork: straight down to the near sleeper, or out to the flag. Nobody gets both pairs;
4. one hop on, the far one laughs so hard that she rolls over and throws him sideways, long and flat, to the last;
5. she throws him into the pool.

Under it all it is a stair. Tested from seven starts, both settings, three ways (holds on, steers to the near one, lets go in the air): always in the pool, no heart lost.

**Back to the nearest canes** he came by, taken or not, never past them. **"Wait. Here she comes!"** stands only while she is in the picture and on her way.

| Hand | Where | Out |
|---|---|---|
| ordinary, real touches | page, Normal | upright 147 s, sideways 165; one knock at the first low rock, none at the second |
| child, real touches | page, Normal | upright 160 s, sideways 148; no knock |
| late, 0.3 s, real touches | page, Normal | upright 178 s, sideways 182; no knock |
| blind, 4 s and 3 s, 240 s, real touches | page, Normal, both ways up, before the flag came in (they never get that far) | 0 of 4 |
| ordinary, 0.7 to 2.2 s | engine, Normal | 16 of 16, 139 to 158 s |
| blind, 2, 3, 3.5, 4, 5 s | engine, Normal | 0 of 20; Easy 12 of 12 |
| child; ordinary, real touches | page, Easy, before the flag | 146 s both ways up; 131 and 132 s |
| child that looks | engine, before the flag | Normal 32 of 32, 143 to 203 s, set back 0 times in 23, once in 8, twice in 1; Easy 32 of 32, one set back in all |

The thumb law (`homethumb.mjs`), with spots under both rocks now: PASS both ways up.

**Checks on this state:** tsc, generality, artcheck, greencheck, knowncheck PASS; draw check 9-91 and 9-92 PASS; paintcheck 9-1 PASS; lock against main 4b212821e: 101 of 102 stages unmoved, only 9-1 moved; the tests around the stick, and 61 files that walk over every level (levels, flags, petals, footing, goals, words, helps): result in the message with the hash.
**Not checked:** the whole list (it runs once, on the joined tree), the whole game from the title, a real child, a phone, sounds by ear. zones.test is red until REL-52 settles it at the join.

Pictures: 33 the run under the second low rock; 34 the ride home.

## Monday 12-28, 7:56 PM: he answers the thumb, she comes while he waits, a longer ride (READ-1's fourth reading, the lead's five points)
| What READ-1 or the lead found | What it is now |
|---|---|
| **Dead thumb.** After a knock he trots home; right still down, or pressed on the way: he stood for good (6 of 6) | A thumb that is down when the trot ends counts, old or new, and so does it where the picture closes on him. `tools/testlink/homethumb.mjs` tries it with real touches on the built page: every hot field and both low rocks, four ways (stays down, lifted once on the way, twice, comes as he sits), both ways up. Answered after 0.03 s as a rule, 0.23 s at worst; law 0.3 |
| **The circle.** A hand that pulls after about a second of standing never got over the small wall | She rocks on her back, an eye open, from the moment he is under the rock, sets out as he comes near her, rolls nearly all the while (0.8 s a roll, 0.55 s between two) and is at the wall 2.0 s after him. What she has rolled she keeps. With the first knock she rolls on and Dot says "Wait. Here she comes!"; after the second she lies at the wall and waits for him |
| Five quiet seconds at the wall | none longer than half a second |
| Set back from the hot table he stood on hot ground | the stone there is cool on both settings; a test goes over every place with sticks |
| Not found by anyone before: **the quick player was through in 115 s** (Easy 117), the law is 120. My test hand had dawdled at one wall, so 127 was partly luck | cured in the level: the ride down to the pool has four more sleepers, the last after a drop twice as deep. 122 s on both settings |
| The ride's petals hung over whoever only holds on | they hang where that thumb flies: about 8 of the 14 instead of none |

**Proof on this state**
| Hand | Where | Out |
|---|---|---|
| ordinary (pulls after 0.7, 1, 1.5, 2.2 s of standing), 16 plays | engine, Normal | 16 of 16, 151 to 171 s; one knock at each low rock at the most |
| ordinary, 1 s, real touches | built page, Normal | upright 170 s, sideways 161; one knock at each low rock |
| child, real touches | built page, Normal | upright 172 s, sideways 149; no knock |
| late, 0.3 s, real touches | built page, Normal | upright 172 s, sideways 170; no knock |
| blind, a pull every 2, 2.5, 3, 3.2, 3.5, 3.8, 4 s, four starts each, 300 s | engine, Normal | 0 of 28 |
| blind, 4 s and 3 s, 240 s, real touches | built page, Normal, both ways up | 0 of 4: x 10,131 and 10,186 (4 s), 10,381 and 14,258 (3 s) when time was up, 26 to 44 knocks |
| blind, 2, 3, 4 s, four starts each | engine, Easy | 12 of 12 |
| child that looks, 32 plays | engine, Normal | 32 of 32; set back 0 times in 23, once in 8, twice in 1 |

To make the 4 s pull stay out I had to make both low rocks two hops longer: at the old length it slipped through in 2 of 4 starts.

**Checks on this state:** tsc, generality, artcheck, greencheck, knowncheck PASS; draw check 9-91 and 9-92 PASS; paintcheck of 9-1 PASS (32 builds); lock against main 4b212821e: 101 of 102 stages unmoved, 816 builds, the one that moved is 9-1. Tests of the stick, its reach, the sounds, set downs, pace, hand-made rules, movers, map word, goals, backdrops: green. pieceSounds.test.ts was red before (the lead saw it): the knock and the trot home say three words once more, judged now. zones.test.ts is red until REL-52 settles it at the join (known). The whole list has NOT run on this state.

**Not checked:** a real child, a phone, sounds by ear, the whole game from the title on this state.
**Next, a second hash:** no wall under the second low rock, but hot ground and three little sleepers in a row (the lead's decision).

Pictures: 31 she comes while he waits (first rock upright, second sideways); 32 the long ride to the pool.

## Monday 12-28, 5:56 PM: the second answer, DON'T PULL (the lead, after READ-1's third reading)
**What it was:** a hand that held right and pulled every three seconds, never looking, was at the door in 134.5 s. Every wall wanted a pull, and a wrong one cost nothing.

**What it is now.** A LOW ROCK hangs over cool ground. Under it he makes himself small and hops low by himself. The wall there is 112 px high: too high for that hop and for a flick. A pull brings his head to the stone: a knock, he is off his stick, sits, looks back over his shoulder and trots to the canes, on his own feet, no heart; the old thumb is dead until it lifts. The way over is the little one who lies in the rock's shade: each landing on her rolls her nearer to the wall (three landings), and off her he gets over it, low. Who only waits at the wall sees her come after six hops. After a bump she lies in her old place again: left at the wall, she let the blind hand through.
| Where (Normal x) | What |
|---|---|
| 2,500 to 2,856 | the lesson, right after the first wall that wants a pull. A pull there only sits him down; he keeps his stick. Dot, once: "Low rock. Stay low!" |
| 5,460 | a step on the second rock that right alone does not take (READ-1's second dull place) |
| 13,475 to 15,040 | the dullest twenty seconds: one earth, tree, wall stays before it; then low (the rock), low (the little one), HIGH (a big one, and a push on him) |
| 18,385 to 19,740 | the other way round: the push up on the crest, and at once under a rock |
On Easy a pull under a rock does nothing.

**Proof.** Held right, a pull every so many seconds, never looking; where it stands still for a second it lifts and flicks again.
| Hand | Where | Out |
|---|---|---|
| blind, 2, 2.5, 3, 3.5, 4 s, four starts each, 300 s | engine, Normal | 0 of 20; furthest x 14,377, the wall under the new rock |
| blind, the same | engine, Easy | 20 of 20, 111 to 142 s |
| blind, 3 s, 230 s, real touches | built page, Normal, upright and sideways | 0 of 2; at the new rock (x 14,205 and 13,946) when time was up, 21 and 22 knocks |
| child that looks, two kinds, 32 plays | engine, Normal | 32 of 32, 141 to 239 s; set back 0 times in 11, once in 16, twice in 5 |
| late, 0.3 s, real touches | built page, Normal | upright 184 s, sideways 165; no set back |
| child, real touches | built page, Normal | upright 178 s (one knock), sideways 166 (none) |
| late; blind 3 s | built page, Easy, upright (one state older) | 160 s; 138 s, out |

Out of the picture: 0.0 s in all of them. Longest place in the last four: 26 s at the wall in the field, once. That was my test hand (of two trees it steered back to the first for good); mended, eleven plays of that stretch: 8 to 22 s.
**Three faults found on the way, all cured, each with a test:** a pull of the old thumb got him up on his stick after a set back, and he hopped on the spot for good (READ-1's dead thumb, one way more); a tree in the middle of a gap held a thumb that only holds on, 9 px outside its roots; Dot's "Pull down. Higher!" could still stand when he was under the low rock, in the real game only.

**Also in this state**
- **No stick any more:** he sits without a leaf, looks back (ART-W6's picture) and trots to the last canes himself; where something higher than his two jumps is in the way he starts off and the picture closes. Twice at one place, or far from the last canes with soft earth behind him: a tree has grown there. Who pushes at a wall with nothing in his hands goes back for a stick after two seconds (four engine hands had stood under her wall for good).
- **The hot table** burns at its foot on Normal, its canes stand there; cool on Easy only.
- **In its place:** `direct/world9.ts`, LEVEL_91, under w9rose. The level check knows the stick, who lies there, the trees and the low rocks (`stickReach.ts`, with counter-tests). Flags, petals, the map word, the goal line, a played hand (`wayHands.ts`) and the pace meter (`wayMovers.ts`): 127 and 129 s for the sure hand, 162 and 182 for the ordinary one, never over 4 s with nothing to do.
- The end words are its own: "Cool feet at last.", about 48 px of air upright.
- The game shut at a flag with no canes near, and opened again: he has a stick.
- I had built the lead's older idea too (no canes after the low roof on Normal, soft earth instead). With the new places it made more than two set backs; it is out again.

**Checks on 01835b411:** tsc, generality, artcheck, greencheck, knowncheck PASS; draw check 9-91 and 9-92 PASS (run again on this state); paintcheck of 9-1 PASS; lock against main 4b212821e: 101 of 102 stages unmoved, 816 builds, the one that moved is 9-1. The whole list is running on it: one red so far, mapWord.test.ts (World 9 may have map words now, as on the 0.10.30 base), renewed in the commit after it. roadmapcheck cannot run here (shallow clone).
**Inside the whole game** (the shipping build, from the title): the late hand is at the door after 2:44, upright, no hit, 32 of 67 petals, three stars; map, card, Dot's lines, pool, door and results looked at. There "Low rock. Stay low!" still stood 700 px behind the rock; it goes with the rock now.
**Not checked:** a real child, a phone, sounds.

Pictures: 27, 28 the rough room; 29 start, lesson and rooms upright, in paint; 30 under the rock, sideways, from the plays.

---

## Monday 12-28, 3:35 PM: the lead's thirteen, after the stranger (ENG-W5T) and READ-1
| # | What | Now |
|---|---|---|
| 1 | the cliff where she has to be fetched cost him the stick | the stone from x 11,545 to the wall is cool: no landing burns there; she comes after six |
| 2, 11 | pulls that were lost | none is, see the table; standing still he pushes the stick in where he stands; on one of them a pull carries 60 px higher; his body drops at once and stays gathered till the push is spent |
| 3, 7 | "Pull down. Higher!" | only where a push helps: right before a step it gets him over, never over soft earth, never without a stick worth it (2 landings or less), at the second landing before the step (0.7 s). Whole plays: 1 time each |
| 4 | a stump under a wall | the hot table (x 6,780) has a cool foot with fresh sticks; each other wall has sticks, earth or one of them at its foot |
| 5, 10 | out of the picture | 0.0 s in all ten whole plays, measured each frame; sideways the picture looks up 170 px at the foot of twelve walls, never so far that his feet pass 84 % of its height |
| 6 | sitting with the leaf | next hash: no fanning, he looks back and trots to the sticks himself |
| 7 | a wall that wants a pull | on Normal the first step (x 1,910) is one: nobody shows it to him any more, it costs nothing there. A held right thumb comes no further. On Easy he is shown, as before |
| 8 | set back though he sat on her | who has reached something cool when the sitting ends is safe |
| 9 | dead thumb after a set-back, 51 s | he hopped on the spot at the sticks, and by that the word took him for moved. He stands now, so "Lift your thumb. Then push again." comes |
| 12 | earth, tree, wall four times | the second pillar has no earth: sticks, and a push at its lip over a shallow gap; whoever falls in finds sticks there |
| 13 | gray line in the sky | gone; my sky picture ended hard at the join (wholesky.py). The end words: 6 px from the edge by the engine's rule for all such words; not changed |

**The thumb, built page, real touches, 6 each and both ways up (thumbtime.mjs; whole table: thumb-after.txt).** Seconds from the first move.
| pull in the air | before (ba3a0ff9b) | now |
|---|---|---|
| 44 px in 0.03 s, after a rest | lost 12 of 12 | 0.06 |
| 44 px in 0.13 s | 0.13 | 0.11 |
| 44 px in 0.22 s | 0.19 | 0.17 |
| 44 px in 0.35 s | lost 12 of 12 | 0.33 |
| 70 px in 0.35 s | 0.17 | 0.14 |
| standing, 44 px | nothing (READ-1: 9 of 9) | up after 0.15 |
Off the ground by a swipe up: 0.13 to 0.34 from the touch, as before. Not answered, as before: a tap (a punch in the whole game), 25 px up, 22 px aside.
On a hot plate, while he sits and fans himself, a press waits until he is up (up to 1.4 s); it is not lost.

**Whole plays, painted page:** Normal upright late 160, 155, 165, child 155; sideways late 156, 162, 165, child 148; Easy upright late 138, child 131. All out, no stick burnt up, no set-back, longest place 20 s.
168 tests of what I touched, tsc, generality, artcheck, greencheck, knowncheck, draw check 9-91 and 9-92 PASS. Lock on 277ca1ce1: 102 of 102 live stages unmoved; not run again since.
ART-W6's c5ca53630 is in. 9-3 and 9-4 looked at with its rock (REL-52's base, before and after): no harm. 9-2 not: its branch has no shared rock yet.
**Open:** in the soft earth of the gap (x 10,100) a held thumb gets no word: a push only plants there, so ours would be wrong; lifting the thumb is enough.

---

## Monday 12-28, 2:10 PM: where the late hand stood, and the page with all its pictures
**One cause in three places: 24 to 26 px of air over an edge.** Who steers instead of only holding comes to the wall a third of a second late, and hits the rock just under its edge, each time the same.
- **The one to be fetched** (40, 48 s): what the player sees: she lies at the wall, his head is over the edge already, he aims back at the middle of her as he falls, pushes to the wall again, and hits it 26 px too low. Set up: 34 bounces in a row. Tight against the wall she throws 400 now, not 300, and all of her throws. 16 late plays there: 8 to 13 s.
- **The wall in the field**, from a full-grown crown (44 s once, on Easy): 24 px. A crown pushed in deep springs 36 px with him. 16 late plays: 8 to 24 s.
- **The pair on the stairs** (53 s once). I wrote on Sunday that this was my test hand. THAT WAS WRONG. The count of "waits at the wall" added up over the whole level, so the second one rolled off to the wall at his first touch; then the two lay 380 px apart, and every help for a pair ended at 340. Each wall counts for itself now, the helps reach 420, and once they breathe with him they keep to it while he bounces. Set up on purpose: 33 to 51 s before, 6 to 10 after (16 plays); as he comes: 6 to 12.

**The built page lacked four pictures** (touch-fx, flowers, plants, faces810); READ-2 and all of Sunday's looks were without them. They are in, `toyblank` asks for none. With them two faults came to light, both cured: sand dust on her fur and in the middle of the pool; and, my own of Sunday, **one who does not breathe had no belly for the moment he landed on her** (w9Belly.test.ts holds it).

**Whole plays, painted page, real touches.** Last code: upright late 164, 164; sideways late 201 (under the rock 26), child 156; on Easy sideways late 160, 159. One line older (without the crown's spring): 12 late plays on Normal, 153 to 185 s, longest place 24; child 136, 149, 195; Easy upright child 137, late 181 (the 44 s above). All out.
Can a sure hand pass the stairs without the pair? No: the wall is 560, the highest push from the ground 232, one full throw 300. It takes two full throws.

Pictures: 23 upright, 24 sideways, whole, with every picture in.

---

## Last state of Sunday (10:45 PM): the wall, the pair, her back, the pull
**Read this first tomorrow. OPEN:**
1. **The one to be fetched (x 10940 to 11705):** the late hand stood 40 s and 48 s there in 2 of 8 whole plays (12 at most in the others). The second of them, sideways, had not reached the door after 200 s (x 18354). Cause not looked for.
2. **`dressUse.test.ts` is red on this branch, rightly:** w9rose ships and no level stands in it yet. It turns green when 9-1 is laid in `direct/world9.ts` under w9rose. Do not touch the test. Whoever takes the shared commits before that gets the same red.
3. **The whole suite has not run on this state.** On f8cac8117 I stopped it at 3619 tests: one red, the one above.
4. The child's hand is over the stairs in 4 s now. That may be too easy for so late a place: `three.gives` 1.8 is the number.
5. w9ash and w9night with whole rock tops: `python3 tools/art/w9/wholetops.py w9ash2` (or w9night2) makes the picture, together with the level that stands in it; the names are known to paintedBackdrops.ts already.
6. The game's version is 0.10.29 (main 4b212821e is in). Words, finds, pictures and the two lines in world9.ts are still to do.

**What changed since f8cac8117:**
- **The wall (x 7610).** Old and rare, neither the kept pull nor the help I took away: with a stick almost burnt up he plants a tiny tree in the middle of the last earth, she lies down in its shade over all the rest, and he only bounces on her. Set up on purpose it held the hand on 66257dd7e just the same. Now after eight landings on her she rolls half her length back and the earth is free. And the bed before it reaches as far as he comes down off the rock (he flew over it).
  From the rock on, five plays each, seconds: upright late 9, 12, 15, 11, 12; child 15, 15, 15, 15, 17; sideways late 12, 12, 13, 12, 12; child 15, 16, 16, 15, 14. Out of the trap itself, ten plays: 6 to 27.
- **The pair on the stairs.** Two full throws are enough; who comes down on an empty one has both draw a deep breath, and then all of her throws; who falls between them twice sees the first roll up to the second. Alone: late 10 to 13, child 4. In whole plays 28 to 38 s remained, and that was my test hand: thrown over the wall it steered back. Mended, 15 and 12.
- **Her back** is closed as she rolls (22). **The pull before the hop** is kept 0.8 s. **The cloud's** small step left of the volcano is gone.
- **Sideways before the two high walls** the view stands 115 px higher (a level's own data, `landUp`): the flag is in the picture (20).

**Whole plays on the last code, painted page, real touches:** upright late 187 and 183 s, child 153; sideways late 185, and once NOT OUT in 200 (see 1). One line older: sideways child 176, upright late on Easy 150. 148 tests of what I touched, tsc, generality, artcheck, greencheck, stripink PASS; draw check 9-91 and 9-92 PASS (one line older).

---

## After READ-2 (Sunday, 8:11 to 9:00 PM): the lead's seven points of 8:02 PM
1. **The loose eye** turns with her now (stickArt.ts drawBellyTurned): it was drawn where it is when she lies still.
2. **The far landscape** ends exactly at the lowest ground in sight, in every frame. It followed him with a lag, and that lag was the smeared strip.
3. **The big cloud** has an edge. The cut was in the painting: `w9rose` has a sky of its own (tools/art/w9/wholesky.py).
4. Bellies, pale strips, rock tops: see below, in since db67e0d02.
5. **The hanging rock** breaks off in stone columns. **The tree at an edge:** its shade, its roots and the earth itself stay on the rock.
6. **A pull up to 0.4 s before the hop** counts like one after it. A flick alone does not.
7. **On Normal a held thumb stops at two places now**, on Easy it goes through as before (6 of 6 tries each, engine): a gap behind the rock (as wide as the one before it, soft earth in it), and a step on the last rock (as high as the one in the field, fresh sticks right before it). No heart, no heat, nothing new to learn. For that one help is gone on Normal: he pushed the stick in by himself after four landings on the same spot. Who has done it three times himself is told again instead: "Pull down. Higher!"

Shared drawing: `2cf1ac0ce` after `4a2a29152`, both on main alone. Live levels as before: the test over every stage finds none that has it.

**CHECKED, painted page, real touches, all out:** upright late 196 s, child 160; sideways late 181, child 151; sideways late on Easy 166. The level is 640 px longer. Pictures from the top of every ride, both ways up (16, 17). 145 tests of what I touched, tsc, generality, artcheck, stripink PASS, draw check 9-91 and 9-92 PASS. greencheck was red over the two leaves on his stick: real paint, named in greenknown.json.
**What I do not trust:** the late hand stood 32 and 33 s at the pair on the stairs in two of its plays (28 at most before). Sideways at the two high walls bare rock still fills half the picture (READ-2's still 07): not touched.
**NOT CHECKED:** a real child, a phone, the turned phone on this state, the whole suite on this state.

Pictures: 16 upright and 17 sideways from the top of the rides, 18 READ-2's stills before and after, 19 the two new places.

## The shared drawing and the belly (Sunday, 7:20 to 8:15 PM)
**`4a2a29152` is one commit on main alone**: any World 9 branch takes it with `git cherry-pick 4a2a29152`. Tried on ENG-W9FIRE's 88bd5f34a and ENG-W5D's 7bd9cd4f1: goes in without a conflict.
- In every World 9 level that is laid, without the level knowing: both sides of a rock are torn (no pale strip, no wall's picture 14 px out), a low place has no gray box, the hills go down to the lowest ground in sight. `openRock.ts`; `lit: true` and my piece's own hills are gone.
- `w9rose`: World 9's dawn with a middle strip whose rock and trees are whole to their tops. 9-1's page has it. A level asks for it by name; w9dawn stays as it is because the shipped 9-1 and 9-3 show it.
- **No live pixel moves:** every changed line is behind one question, "World 9 and laid?" `openRock.test.ts` builds every stage of the game on both settings: none is, today. No picture a shipped level uses was touched.
- **9-1's bellies** are drawn as one picture now (w9Paint.ts `belly`). The comb of white lines is gone. So is a second fault I found beside it: half full, two bellies stood in each other like glass. They now change within one outline.
- The second level: 9-8's tower and 9-4's night have no torn rock in the open, so there is nothing to see in them but that nothing broke (15).

Played again on the painted page: upright late 171 s, child 147; sideways late 177, child 153; all out. 84 tests of what I touched, tsc, generality, artcheck, stripink PASS; draw check 9-91 and 9-92 PASS.
Seen on the way, not mine: w9ash and w9night fade out at their rock's top just as w9dawn does.

Pictures: 12 sideways, 13 upright (before above, after below), 14 one belly at seven breaths, 15 the tower.

## The way, and what each place asks
bare feet · up a step: pull down · three bellies, the last a step short of the rock: come back to him · one who breathes before a rock: he must be full · two who breathe against each other: in step he goes higher each time · the field: a cub looks for shade; a rock that a worn stick does not get over, a tree does · somebody lies on the earth before the wall: give him shade somewhere else · the low roof: a worn stick fits · a gap: a pull for the distance · two under a rock: go while they are EMPTY, the third must be full again · one who has to be fetched to the wall · the gorge and a pillar: his own bridge, and on the next pillar one who must be full · the two against each other again, four in step · a tree, then one who breathes, then the peak · three bellies down, a rock that only a full throw gets him over, three more · the pool, and who comes in after him.
**Whoever he helps answers:** the cub sleeps in his shade and later lies by its mother on the way down; the one in the way rolls over to his tree; who waits long at a wall has the big one come to him.

## CHECKED, painted page, real touches, every play out
All at 66257dd7e.
| s | late (0.3 s behind) | child | quick, never stops |
|---|---|---|---|
| upright, Normal | 187 | 165 | 132 |
| sideways, Normal | 157 | 153 | 115 |
| sideways, Easy | 172 | 159 | 143 |
| upright, the phone turned every 30 s | 184 | 129 | |

Set-backs 0 or 1 a play, no heart lost (heat costs time here, never a heart). In the engine 24 random children on both settings all out.
**A still thumb to the right**, measured before the last pillar came: it stops after 1 to 5 s from most stands. Longer than 4: the field to its rock (4.6), the last three bellies (4.6), the low roof (6, he is knocking his head there); from the first stand 4.1.
40 stick tests, tsc, generality, artcheck PASS. Draw check 9-91 and 9-92 PASS at 66257dd7e. Full suite at 66257dd7e: cut off by my own limit of 90 minutes: 4638 passed, none failed (one red is the known to-do R-165.312). It did NOT finish.

## The lead's five points of 5:32 PM
1. **The late hand:** a place, not the hand. The two who breathe against each other held it 40 s. Now they fall in step with him after five or six landings, wherever on them he lands. That place went from about 45 s to 14 to 28. The level has a pillar more since then, so the whole late play is 157 to 187 s: over your 2:40 in three of four.
2. **The first touch:** the REAL game is right. Played on the dev page, stage 1-2: a thumb put down while the title card is up, as it opens, or after, counts each time. Only one put down before the level is chosen does not, and that finger belongs to the map. The toy page misses it because its glass comes a moment after its picture.
3. **The hard line over the haze and the smudged box:** a pit's shade between two rocks (protoArt.ts pitsOf). World 9's floors can say `lit` now and get none; 9-1's all do.
4. **The flat maroon under the picture:** the painted hills ended there. In a level with `uprightFeet` they go down as far as the lowest ground in sight (stickPiece.ts `lower`).
   3 and 4 are in shared drawing. Every World 9 level with rocks or deep places will have them: `lit: true` on its floors, and the hills need a home outside my piece.
5. **The pale strip at the left edge of a tall rock** (cured since, see above). Shared drawing: protoArt.ts drawWallArt (1935) hangs the wall's picture 14 px out to the left of the rock and starts it lower than the rock's lip, and the rock's own left end is cut straight. The right ends have a cliff of their own. Also there: that picture is 230 px wide and stands out behind a narrower rock, so 9-1 has none under 270.

## NOT CHECKED
A real child, a phone, sounds by ear, the live levels' lock. Whether it is harder than World 8's middle: I have no number for that.
## What I do not trust
- The quick thumb needs 115 to 143 s: once under 2:00 on this state.
- Upright on the way down a soft seam shows in the sky where the clouds' picture ends (w9dawn, ART-W6's).

Pictures: 9 before and after, 10 upright with the ground lower, 11 his own bridge.

---

# 9-1 Pepper Air, the full level (ENG-W6LEAF, Sat 12-26)

**Pages:** gray `python3 tools/testlink/build.py --toy w91`, painted `--toy w91p`. Places: `src/game/direct/level91.ts`. Still a toy page: not in `direct/world9.ts`, no pull request.

## The way, and what each place asks
| | Asks | Built on |
|---|---|---|
| Bare feet | one small hot plate before he has a stick | nothing yet |
| The stand, the high step | stay on the glass; pull down once | |
| Three bellies | steer | |
| Three who breathe | **wait** for the full one | the bellies |
| No shade | the stick is a tree; a cub on a hot plate, nobody has to | pulling down |
| The low roof | a **worn** stick is the right one | wear |
| Three under the rock | go while they are **empty**: the same rule, the other way round | the breathing, the roof |
| His own stairs, four of them | a tall tree each; one over a gorge; one after hot ground; one up to somebody who breathes. The hard place | all of it |
| The peak, six bellies down | hold on and look; the cub he helped lies by its mother | the bellies |
| The pool | the last one comes in after him; his last stick stays, small and burnt, with one leaf | |

## Four things the players taught me
- **The gorge** put my pretend children back 13 times a run. It has soft earth now: whoever falls in grows a tree there and gets up on either side. Since then nobody is put back on the stairs.
- **A tree that was too small** at a wall was a trap. A stick pushed in deep on its crown makes it shoot up a bit (8 px). A fresh stick is quicker.
- **Who goes back a step and comes again** counted as not stuck, and was not shown the pull. He does now.
- **Who walked straight on** at the pool never saw the jaguar come in. He wades in the water now, and the picture holds both, upright too (SCOUT-W7).

Also from SCOUT-W7: on foot he no longer walks through who lies there, the paws lift him onto the belly. From a high edge the picture shows who lies below.

## After READ-1's cold read (YES for Matt) and the lead's order of 2:45 PM
- **A flick over soft earth never costs him the stick.** Whoever jumps or walks off as he plants it snaps a fresh one off the tree as it shoots up. The pretend child who flicks twice a second used to end in 9 set-backs and never got out; now it gets out in 139 and 167 s with none and one. A flick burns no more than any landing.
- **The end waits.** Whoever runs straight to the door still sees the splash; the picture opens and holds him and the bathing jaguar for a moment. A tap ends it.
- **The cub stays a cub in the air**, and it is at the first patch now: as he comes it rolls to the edge of the bare earth and waits there, one eye open. Plant, and it sleeps in the shade; later it lies by its mother on the way down.
- One bounce at the foot of a tree takes him up through its leaves. Who only pushes at a wall with a stick in his hands hops onto it by himself after 2.5 s. Whoever is landed on opens an eye.
- Still open: two who breathe against each other in place of the fourth wall, and the seconds that go with it; the camera a fifth lower.

## The half minute more (Sat, after 3:20 PM; state and checks in TURNOVER.md)
The table above is the way before it. New: two who breathe against each other, full after full he goes higher (after the sleepers, and on the stairs in place of the fourth wall); somebody on the earth before the first wall, who goes where there is shade or has had enough after eight jumps; one to be fetched to the first stair's wall; a pillar in the gorge. The quick thumb needs 117 and 127 s now, the child 116 and 140, the late one 172 and 197.

## CHECKED (9ba2df9be, before these)
- Built painted page, real touches, Normal, all out: upright late 140, child 144, holds 134, steady 108 s; sideways late 176, child 113, steady 128, holds 132 s. The two late runs are from just before the door moved 170 px on. Middle: 133 s.
- In the engine, Normal and Easy: a hand that knows all of it 86 s, twelve random children each about 110 s, all out. Who only holds on and never pulls gets there in about 4.5 minutes.
- 28 tests of the stick; tsc, generality PASS; draw check 9-91 and 9-92 PASS (before the pool's last change).
- Full suite: 3212 tests passed, none failed, then stopped by my time limit; not run to its end
## NOT CHECKED
A real child, a phone, Easy on the page, sounds by ear (the knock on the rock is new), the lock of the live levels.
## What I do not trust
- Who knows it all needs under 1:30. The two minutes are a first time's.
- My random children pull often. A real one who never pulls hangs about at each wall.
- The restless thumb is still put back one to three times on the wide field.

---

# 9-1 Pepper Air, third round (ENG-W6LEAF, Fri 12-25)

**Pages:** gray `python3 tools/testlink/build.py --toy w91`, painted `--toy w91p` (ART-W6's 4e1006ea5 is in): one layout, one set of rules.

**Who is he fond of, and what does that one do?** The jaguars he bounces on. A tree beside one gives it shade: it rolls into it and sleeps there. At the end the last one, who threw him into the pool, comes in too and floats on his back; who climbs on his belly now is not thrown, he may lie there and is carried to the far rim. No word, no skill, nothing to lose.

## After SCOUT-W7's cold reads
| | |
|---|---|
| Shade for a jaguar | the nearest within 440 px of a tree. The picture shows both. With and without a tree the way on stays open (tested, both soft places) |
| The thumb while he fans himself | left on the glass, it counts as soon as he is up |
| All of him carries | head, shoulders, hind paws 130 px, the belly 300 and more; walked past on foot, he opens one eye |
| The stick's wear is seen | whole, he rides high over the ground; at the last he hops on a stump. Bits break off, it smokes, the last landing glows and cracks. Normal has 8 landings now (was 7), Easy 10 |
| "Pull down. Higher!" | stays till he is over the wall. A pull by accident had ended it |
| "Flick up and leave your thumb there." | six seconds, once, only on the first ground |
| Soil | leaves come out of it already |
| The haze | World 9's old dark patch behind him; ART-W6 made it light |
| The stairs | one mirrored, one cub (small bounce, no difference in the way). Folded paws and a tail over the nose need a drawing |
| Sideways on the way down | the picture opens 1.55 times at the most, he is 45 px high, the next belly is in it. For that the throws are a little lower: about 366, 409, 445, 475 px |

**A number put right.** Easy's reach of a half worn stick is **877 px, not 1034**: a jaguar had carried him in my measuring. The level is refused over 850 now. Normal stays 692 (refused over 660).

## CHECKED
Built painted page, real touches, Normal, both ways up: late, child, never stops, only holds: all 8 out, 42 to 61 s. Gray sideways, all four, one small merge earlier: 46 to 59 s. In the engine twelve random children on each setting, and the one that only holds, before the last merge: all out. 57 tests on the last state, 223 in 22 files just before it; tsc, generality, artcheck, draw check (both), smoke: PASS.
## NOT CHECKED
A real child, a phone, Easy on the page, sounds by ear, the full suite, the lock of the live levels.
## What I do not trust
- One jaguar only lies near soft earth. Who plants just at the wall gives shade to nobody.
- He sleeps half behind the trunk and half behind Pokey. Small trees cover only his head.
- The restless thumb is still put back three times.
