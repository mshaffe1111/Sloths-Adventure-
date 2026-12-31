0.10.31: Full hands (World 9's last four hand-made levels: 9-5, 9-6, 9-7 and 9-9)

**0.10.31, "Full hands".** Head: `release-0.10.20`, frozen at `8780c023446374840c58f2f5d58d9e104c985cd2` (tree `41ca310b15e213ffddf4910bde63dd095bfcd685`). Its full run on GitHub, [52893274947](https://github.com/mshaffe1111/sloths-adventure-/actions/runs/52893274947): green, 37 of 37 jobs. It is `f0f7c66c3fc2e5a3fc9520f8bba84c5425e1c4d8`, green 37 of 37 in [52848805617](https://github.com/mshaffe1111/sloths-adventure-/actions/runs/52848805617), with one line more: the date in What's New. Built on 0.10.30 (PR #107, main `0086639ac0a55f69699938d1d214acb3de90a13c`, which is in it). Merged on that main in a trial: no conflict, and the tree is the tested one to the byte.
**Merging:** please use **"Create a merge commit"** (the other two buttons would stop the live site from publishing).

## What a player gets
- **9-5, "Lava Steps":** a tower over the lava. Every step he lands on turns: red to black, black to red. A round, heavy somebody hops after him and turns them back. The first lava is free; Dot says from where a fall costs a heart.
- **9-6, "Ash Fields":** the ground is too hot to lie on, and nobody there has slept in days. They don't want him, they want his coat of mud. Whoever gets some sleeps, and is a step.
- **9-7, "Vent Riding":** he bends a tree, waits for the sleeping mountain to breathe, lets go and flies to the next one. No clock: its lesson is to wait. (9-5 and 9-7 changed places.)
- **9-9, "The Drake's Hoard":** somebody's house. Two hands, three things, and at the end a door that wants him to knock. No fight.
- **The creature book:** 34 new cards, everybody who lives in the hand-made Worlds 3 to 9, laid out world by world, each with its short story. `Defeated` is now `Settled`.
- **How to Play:** eight new pages (Chimes, then wind; Warm air; Swim; Dig; Under the branch; Stand still; Knock first; Don't sit), "Snakes from above" is gone, and the pages use the whole height and fade out where there is more.
- **What's New:** "Four more new stages in World 9! 9-5, 9-6, 9-7 and 9-9 are all new." / "9-5: red turns black, black turns red. Up the tower, over the lava!" / "9-6: hot ground, hot animals, and one coat of mud. Everybody gets some!" / "9-7: the tree bends, the mountain breathes out... and I fly!" / "9-9: two hands, three things, and a door that wants all three." / "My creature book knows 34 new faces, and How to Play has eight new pages."

### Also changed, in levels that are out already
- The +100 of a pickup stands over his head, no longer across his face. In every level.
- 4-4: Dot says "Flick up to let go." It said "Tap once", and a tap does not let go.
- 4-8: the clue on the map is the fruit skins of the lookout who was hungry.
- 5-7 and the book: the sleeper in his chair is cut round, not along a ruled line.
- 9-1: at the edge of hot ground no stump of a cut bloom is left, and a narrow hot strip shows whole stones, not squeezed ones.
- 1-9 on Easy has one snake fewer: the second one on the stair is gone, ten are left of eleven. It still asks for 21 petals. On Normal it is the same, point for point.
- On a slow phone the first picture of any level has its ground at once; it could come in square by square under grass that already stood there.
- **The Naturalist medal asks for 51 creatures; it was 17.** Whoever has the medal keeps it. Whoever stood at 16 of 17 reads a new sum; a level already finished counts at once.

## What changed
| From | In one line |
|---|---|
| ENG-W5H | 9-5; the one join |
| ENG-W9HEAT | 9-6; the first frame has its ground |
| ENG-STEPFOOT | 9-7 |
| ENG-W6MUD | 9-9 |
| ENG-W6A | the creature book, How to Play, the menus |
| ART-W6 | the four skies, the floors of ash and flagstones, the paint of all four |
| REL-52 | second reader; the version; GitHub's whole list cut into eight parts for eight machines |

**Rules asked in another way** (each by the lead's ruling of 12-29 and 12-30): 9-9's four long rooms may be longer than 2,300 px from flag to flag, because nothing in them can cost him anything: each is played late, sloppy and wild, on both settings. 9-9's one quiet room before the knock may be quiet for 6 s where 4 is the bar. 9-5's first road lies over lava within the first 1,300 px, because that lava is free: measured at every plate. 9-7 stands on the list of riddle levels, whose quick hand may be home in 90 s; a first player takes 142 to 157 s, whoever knows every tree 112 s. The flowers-in-a-row test draws from a third fixed layout, as fewer levels are rolled now; its bar is the same. No test skipped; the clip check's list of known faults shrank by six entries, from 19 to 13.

## What was checked
`2346e69546` is the frozen join; `9ad51c7c10` is it with one line cured (1-9's goal on Easy) and three times in reports; `f0f7c66c3f` is that with the version; the head is that with the day it ships in What's New, and nothing else.

| What | On | Who | Result |
|---|---|---|---|
| Every changed line of the shared code (engine, touch controls, camera, ground, sky, terrain, Easy) and of the changed old tests | `8e1bfb9bec` to the head | REL-52 | five finds, all cured: the camera of 8-1 and 9-2, ground missing under grass in World 9 on a slow phone, an old list in a test, 1-9 asking for 12 petals on Easy instead of 21, three times in reports (CHECKED) |
| GitHub's whole list in nine parts on nine machines: 1,514 test files and 28 other jobs | `2346e69546` | REL-52, ENG-STEPFOOT, ENG-W9HEAT, ENG-W6A, ENG-W6MUD, ENG-W5T, DIRECT-61, ENG-W5JOIN, ENG-W5H | 1,542 of 1,542 answered, 12,151 tests; two red: the three times (cured), and 1-1's build time, 165 ms where 150 is the bar: the machine, next line (REPORTED; mine CHECKED) |
| The 134 test files that read a goal, or 1-9 | `9ad51c7c10` | REL-52 | no red (CHECKED) |
| 1-1's build time, the live game, 0.10.30 and this one in turns on one quiet machine | main `4b212821e6`, `55f250b7e4`, `9ad51c7c10` | ENG-W6A | the check wavers on that machine: in six rounds over the bar once, twice and three times; the same 30 stages timed on 12 fresh pages each: 2,043, 2,051 and 2,052 ms together, so the game is not slower (REPORTED). In GitHub's run on `f0f7c66c3f`: pass, 111 ms; on the head: pass |
| The same by the processor's own clock, 1,536 builds each | 0.10.30 and the head | REL-52 | the same to about 1 in 100 (CHECKED) |
| All 102 stages built, four layouts, both settings, against 0.10.30 | `9ad51c7c10` | REL-52 | only 9-5, 9-6, 9-7, 9-9, 1-9 on Easy, and Dot's words in 4-4 (CHECKED) |
| The goals of all levels, both settings, two layouts | `9ad51c7c10` | REL-52 | other than in 0.10.30 only in the new levels (CHECKED) |
| The camera, step by step, against 0.10.30: 87 levels, both ways up, both settings, 412 runs; 8-10 by picture | `2346e69546` | REL-52 | not one step differs (CHECKED) |
| The same thumbs on 98 levels that stay as they are, 0.10.30's five among them; the guardians of Worlds 1, 8, 9 and 10 once more by themselves | `2346e69546` | REL-52 | not one run differs (CHECKED) |
| The same pictures of 9-1 to 9-4, 9-8, 1-9, 4-4, 7-10, 8-1 and 8-10 | `0a58a76833`, `2346e69546` | REL-52 | the same, but for the edge of hot ground in 9-1, better in all places but one (below) (CHECKED) |
| Every picture a level draws is asked for before its title card goes: all nine of World 9's hand-made levels, both settings, the camera following him | `f0f7c66c3f` | REL-52 | nothing late (CHECKED). The tool as it was in 0.10.30 drew every place from the level's first view (ENG-STEPFOOT's find); its five levels asked again on `55f250b7e4` the right way: nothing late |
| A finished 0.10.29 save (100 stages, 48 finds, 99 trophies) on the store build | `9ad51c7c10` | REL-52 | 126 keys, none lost, none changed, no page error (CHECKED) |
| Played by touch on Normal, by scripted fingers in a browser of a phone's size | 9-5 on `2346e69546` and `49046f165a`; 9-6 on `e8c43f72c0`; 9-7 on `2346e69546`; 9-9 on `49046f165a`, and once more on `9ad51c7c10` | the lead | all home. 9-5: a child upright 166 s, no heart lost, sideways 253 s, two hearts; a late finger sideways 145 s. 9-6: a sloppy child upright 230 and 235 s, two hearts each, sideways 228 s, one. 9-7: both ways up, 190 and 181 s. 9-9: a child sideways 201 s, upright 207 s, no heart; on Easy 205 s twice; once more on `9ad51c7c10`: a child sideways 200 s, upright 207 s, no heart, all three things in at the first try (REPORTED) |

## Play Store §6
| # | Item | Proof |
|---|---|---|
| 1, 2 | Insets; Back on a new screen | clipcheck in run 52893274947: pass; every page of How to Play is opened by it now |
| 3, 4 | Nothing sent, nothing loaded from the web | the store build: "Store build check passed" (CHECKED) |
| 5 | Sound stops in the background | all four: silent when away, back with Resume (CHECKED) |
| 6 | Leaving, coming back and rotating keep the place | all four, turned both ways, sent away, brought back (CHECKED) |
| 7 | No dead ends | looked for, without knowing the levels: SCOUT-W7 (9-5, 9-7 and 9-9 whole), DIRECT-62 (9-5 on Easy), DIRECT-53 (9-6 on Easy), ENG-W5T (9-9); what each found is closed, and all said yes at the end (REPORTED) |
| 8 | Saves survive | the 0.10.29 save, above (CHECKED) |

## Not checked, and known
- **No phone:** all of it in a browser of a phone's size.
- **The 34 stories in the book:** they wait for Matt's yes.
- 9-5 held sideways, walls 4 to 8: the lump is half out of the picture while it hangs over him.
- 9-7: the pull is made easier in the next release.
- The build-time check of 1-1 can turn red by chance, on GitHub too; its bar stays 150 ms, the way it measures is to be made steadier.
- 9-1 held sideways, its first screen: at the right end of the first hot strip the ground's top is cut off straight, 2 to 3 px high, where a brown stump was. For the next release.
- Still open from 0.10.30: seven levels that ask for a picture only once play has begun (3-9, 5-2, 7-2, 7-8, 8-2, 8-3, 8-8); downloads without a limit in `candidate.yml` and `build-apk.yml`; 8-10's leftover door; 9-8's lantern thought in the room without one, and the seesaw's right end.
