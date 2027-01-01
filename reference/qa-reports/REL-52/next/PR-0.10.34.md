0.10.34: Lunch is served (6-10, the last guardian; with 0.10.33, Ready, set, go: eighteen levels start at once)

**0.10.34, "Lunch is served", and with it 0.10.33, "Ready, set, go": two versions in one merge.** Head: `release-0.10.20`, frozen at `6a7236987c8e30326c0c5069b74b5628c537b7ca` (tree `ef9cc806a4bc13fa0b7841706fc8350117f15e03`). Its full run on GitHub, [53065588998](https://github.com/mshaffe1111/sloths-adventure-/actions/runs/53065588998): green, 45 of 45 jobs (12-31, 8:41 PM ET). From its logs: 1,510 test files, each run once, 12,471 tests, none red (CHECKED). 0.10.33 was green on its own, [53057561349](https://github.com/mshaffe1111/sloths-adventure-/actions/runs/53057561349), 45 of 45 on `25a3da6bb8ed94fbce658e37c8134857560e30f1`; 0.10.34 stands on that very commit. What the team checked on `45b8da6b8c` holds for the head: on it lie only two papers. Built on 0.10.32 (PR #109, main `f0edb06f0fec355dbd51215cd0b58bdf18b86f6b`), which is joined in; merged on that main in a trial: no conflict, and the tree is the tested one to the byte.
**Merging:** please use **"Create a merge commit"** (the other two buttons would stop the live site from publishing). There will be one APK, 0.10.34's, and no 0.10.33 by itself; What's New shows a card for each.

**Changed in how the game is checked and published, please read:** `deploy.yml` and `candidate.yml` run the three test files of `tools/validate` too; two of them had been on a list of tests left out, and that list is empty now. `gates.yml` runs the drawing check on three machines, no longer two: the bosses of 7-10, 8-10 and 10-10 are played in it now, and 6-10. The seed lists are dealt over 13 jobs, no longer 7. Two new lists of known faults may only shrink. No limit and no check got weaker; every level and every seed is still asked once, and tests hold that.

## What a player gets: 0.10.34
- **6-10, the Marsh Reaver, "His own lunch": new from the ground up, and the last of the guardians.** He is an otter at lunch and wants Pokey's feet. He stabs up at where Pokey stands; if a fruit is in the way, he gets the fruit, and is glad of it. Three courses, hearts, nobody is beaten; at the end he sits down in his one chair, and Pokey hangs. Flicker helps. The old fight is out. With it every level of the ten worlds is made by hand or proven one by one.
- **The guardians move without jumps.** Things that stood in one place in one picture and in another in the next are cured in 1-10, 2-10, 4-10, 5-10, 9-10 and S-1; a test lays every two pictures side by side and holds it for every guardian.
- **Dot's help comes back by one rule:** who stands at a place and gets nowhere hears it again every 20 s, the way for who is lost every 40, till he goes or it is done. Said again it goes away by itself. 9-5 says it in two ways by turns.
- **Breaking things look it:** 5-3's hanging biscuits have a crack and a bite, 4-1's and 4-3's breaking ledge a crack.
- **Pictures made whole:** no white paper round the General in 10-10 and on his medal; no holes in the little eagles and in the butler of 5-6 and 5-9; the jaguar and the lava lizard; their cards in the satchel.
- On a slow phone a short nudge is a step, and he punches the way it went. The goal board of a second try begins with a capital.
- **What's New:** "6-10 is new! The Marsh Reaver wants lunch. He keeps looking at my feet." / "He gets fruit, not fists. He has a spear, and good manners." / "That was the last one. Every stage of my trip is ready now!" / "Guardians move smoothly now. No more hopping from one pose to the next." / "5-3: the cookies wear a crack and a bite, so I know before I step." / "The butler and the little eagles had holes in them. All patched." / "9-5: Dot knows two ways to say it now. The second one helped me!"

## What a player gets: 0.10.33
- **Eighteen levels start at once** (1-1 to 1-9, 2-1 to 2-7, 2-9, 3-1). What is worked out about such a level at its start gave the same answer every time; now it is done before the release and kept with the level. In a browser slowed down four times, as a cheap phone is, 1-6 stood still for 15 s after the tap, 2-1 and 3-1 for 7, 1-7 for 5; the check now holds the building of all eighteen to 150 ms there (REPORTED, ENG-W6A, ENG-W6MUD). The levels themselves are the same.
- **On a slow line what stands before him comes first**, the far forest after it, and nothing shares the line with it. The title card may stay up to 8 s longer for that alone, while bytes come. Filmed on eight levels: nothing of the first view comes late (5-7's soldier came 18 s after him; REPORTED, ENG-STEPFOOT). On a good line nothing changes by more than half a second.
- **Vines, for small thumbs.** Short leaning strokes climb and no longer let go; at a vine's foot a slow or a leaning flick takes hold; on 1-4 a quick or a calm little push takes the next vine, on a slow phone too.
- **Who gets nowhere at 9-5's walls or on 9-7's trees is helped again every 20 s**, as long as he does; on 9-7 every second time in other words: "Slide your thumb back. Then lift it."
- **Three taps in vain at a guardian without fists**, and Dot says so, once in the fight: "No fists, Pokey. Not with this one."
- **Where a guardian is met, Dot's card has one place for its whole line.** It gives way once, and only when it would hide a face.
- **1-1: "jump" is said only where the way on needs a hop**, and two seconds ahead, not one. It was wrong on 5 of 161 layouts on Normal and 6 on Easy.
- 9-10's end: the cold coal goes back from his fist, over the pot; it rolled off through it. 5-10: "No fists, Pokey." is said once, not after every cup.
- A scene watched from the satchel is closed with "Close"; the button said "Back" beside another one. No "FOES 0" on a goal card where no foe came.
- Smoother: 10-10's light is made before the fight, not in the frame it turns; the hit spark's glow is painted once; the flying grit is drawn from small copies.
- **What's New:** "Stages in Worlds 1 and 2 start fast now. I used to stand there. And stand there." / "Slow internet? What's right in front of me comes first now, the far trees after." / "Vines feel small thumbs now. One short pull, and up I go!" / "1-4: one quick little push, and I'm on the next vine." / "Stuck in 9-5 or 9-7? Dot helps again, and again, till I'm through." / "Tap, tap, tap at a guardian, and Dot tells me: no fists, Pokey!" / "With a guardian, Dot's card keeps still now, and out of the way." / "1-1: "jump" comes only where I really have to jump."

## What changed
| From | In one line |
|---|---|
| **0.10.34** | |
| ENG-W6MUD | the one join; our reports out of the search for class names |
| ENG-W6BASKET (words: W8-PITCH-1) | 6-10 |
| ENG-W5H, ENG-W5F | the guardians' jumps, and the test that sees them |
| ENG-STEPFOOT | help said again, by one rule |
| ENG-W5D | the short nudge on a slow phone |
| ENG-W5T | what breaks looks it; two old red test files made true and into GitHub's run |
| ART-W6 | the General, the eagles, the butler, the satchel's cards |
| W8-PITCH-2 | the capital on the goal board |
| REL-52 | second reader; the version |
| **0.10.33** | |
| ENG-W6MUD | the one join |
| ENG-W6A | the eighteen levels' start; the build-time check asks all of them now, the first build too, and is steadier |
| ENG-STEPFOOT | the first view first; help again on 9-5 and 9-7 |
| ENG-W5D | vines; pushes from vine to vine |
| ENG-W6HERD | taps in vain; "jump" on 1-1 |
| ENG-W6LIGHTS | Dot's card where a guardian is met |
| ENG-W5H | 9-10's coal; the test of all guardians really on both settings |
| ENG-W6LEAF | six pictures nobody asks for are out, with their code; the drawing check plays 7-10, 8-10 and 10-10; the hit spark, the grit |
| W8-PITCH-2 | S-1 in the tests that go over every level; the record 0.10.32 is compared by |
| REL-52 | second reader; the version; test files, seed lists and drawing check dealt anew by measured time; the level lists kept out of the search for class names |

## What was checked: 0.10.34
| What | On | Who | Result |
|---|---|---|---|
| The changed lines of the shared code since 0.10.33 (engine, input, guide, the guardians' frame, story) | `afd1d99a6a` | REL-52 | no fault found (CHECKED by reading) |
| The rule of 6-10 (lunchCast.ts), read for a place where he or Pokey could be stuck | `45b8da6b8c` | REL-52 | none found (CHECKED by reading; its drawing and the other guardians' casts not read) |
| Roadmap, time stamps, store build with its test (5 of 5), the level lists' stamp | `45b8da6b8c` | REL-52 | pass (CHECKED) |
| A finished save of 0.10.33, and one of 0.10.32, each opened straight by this version | `45b8da6b8c` | REL-52 | 120 keys, none lost, none changed, no page error (CHECKED) |
| A kept start is the slow way's level, 18 lists, 432 starts | `45b8da6b8c` | REL-52 | alike in every part (CHECKED) |
| All quick gates and the keyboard check | `cd6b8560d3` and the version on it | REL-52 | pass (CHECKED) |
| The full test list in seven shares | `45b8da6b8c` | DIRECT-61, DIRECT-63, ENG-W5F, ENG-W6LIGHTS, ENG-W6HERD, ENG-W5D, ENG-W5T | 1,575 of 1,575 green (one file, seedlist.test.ts, was red first on a full disk and green with room); the two that were red for weeks (validate, world1) are made true and green (REPORTED) |
| The clip check, whole | `45b8da6b8c` | W8-PITCH-2 | pass, nothing new (REPORTED) |
| The drawing check, all three parts | `45b8da6b8c` | ENG-W9HEAT, DIRECT-62, ENG-W6LEAF | 80 of 80 plays pass, 6-10 among them (REPORTED) |
| The paint check, all three parts | `45b8da6b8c` | ENG-W5H | pass, 103 levels (REPORTED) |
| The keyboard check | `45b8da6b8c` | ENG-STEPFOOT | pass, its first page in 16 s (REPORTED) |
| Build time of the eighteen levels; the lock against 0.10.32 | `45b8da6b8c` | ENG-W6MUD | pass, 150 ms allowed; 102 of 103 levels the same, the one that moved is 6-10 (REPORTED) |
| Played from the map by scripted touch | `45b8da6b8c` | the lead | all home, hearts left of five (REPORTED): **6-10** ordinary upright 79 s / 5, sideways 79 s / 5; 1-10 ordinary sideways 70 s / 5; 2-10 a child upright 108 s / 5; 3-10 a child upright 126 s / 4; 4-10 ordinary sideways 123 s / 4; 5-10 ordinary upright 84 s / 5; 9-10 ordinary sideways 128 s / 4. And 6-10 by ENG-W6BASKET, four players, all home with five hearts. 10-10 was not won by touch: the script cannot fight him |

## What was checked: 0.10.33
| What | On | Who | Result |
|---|---|---|---|
| The changed lines of the shared code since 0.10.32 (engine, touch, guide, loading, level start) | `41abfe22f9` | REL-52 | no fault in how the game plays (CHECKED) |
| A kept start is the slow way's level: 18 lists, 6 layouts each, both settings, three starts one after the other on the same record, 648 starts | `41abfe22f9` | REL-52 | alike in every part; the record stays as it was, nothing of it ends up in a level (CHECKED). GitHub's run compares every listed seed once |
| Does any level lay what went out (the old crumbling tile)? 350 levels built | `41abfe22f9` | REL-52 | none (CHECKED) |
| The keyboard check | `41abfe22f9`; `b835634e8c`; `25a3da6bb8` | REL-52, GitHub | red twice, both times its first page did not open within 30 s, and cured at the cause (CHECKED). The new level lists are 2 MB of numbers, and the search for class names read them for a minute at every build and at the first page of every test server. One line in `src/index.css` leaves them out; the style sheet is the same to the byte. In GitHub's job the clip check leaves a second build of the game beside it, with the same lists: that made the first full run ([53052354583](https://github.com/mshaffe1111/sloths-adventure-/actions/runs/53052354583) on `b835634e8c`) red in this one place, 44 of 45 green. That folder is on `.gitignore` now, a test holds both, and the check opens one page before its first case and says how long it took. What it asks has not changed. Players never met any of it |
| The full test list, each file on its own: 1,568 files | `41abfe22f9` | ENG-W6MUD, ENG-W9HEAT, ENG-W5T, ENG-W5F, DIRECT-61, DIRECT-62, DIRECT-63 | no new red; two old red files that are in no list of GitHub's (validate, world1), the same on 0.10.32 (REPORTED) |
| The lock against 0.10.32: 103 levels, both settings, 3,296 builds | `89d4e7a246` | ENG-W6MUD | all the same: no level has moved (REPORTED) |
| The build time of the eighteen levels, 150 ms allowed | `89d4e7a246` | ENG-W6MUD | pass (REPORTED) |
| The drawing check, all guardians but 6-10, both ways up | `89d4e7a246` | ENG-W6LEAF | 28 of 28 (REPORTED). One commit earlier 10-10 sideways was red, 2.25 gradients a frame against 2: the hit spark, cured |
| The clip check, whole | `41abfe22f9` | W8-PITCH-2 | pass, nothing new (REPORTED); and in GitHub's run |
| Paint check, all three parts | `41abfe22f9` | REL-52 | pass (CHECKED) |
| Types, roadmap, time stamps, known lists, keyboard | `25a3da6bb8` | REL-52 | pass (CHECKED) |
| Build, files, picture lists walked, store build with its test (5 of 5) | `b835634e8c`; from there to `25a3da6bb8` no line of the game has changed (`.gitignore`, the keyboard check, a test, papers) | REL-52 | pass (CHECKED) |
| Played from the map by scripted touch in a browser of a phone's size; time to the end, hearts left of five | as named | the lead | all home (REPORTED). `89d4e7a246`: 2-10 ordinary upright 101 s / 5; 3-10 a child sideways 141 s / 4. `41abfe22f9`: 1-10 a child upright 79 s / 4; 3-10 a lost player sideways 169 s / 4; 4-10 lost sideways 191 s / 2; 5-10 ordinary sideways 91 s / 5; 9-10 ordinary sideways 134 s / 4; 1-4's vines, 72 pushes of 72 heard; 9-3 on its toy page, four plays of 146 to 148 s / 5. 10-10 opened and looked at, not won: the lead's script cannot fight him |

## Play Store §6
| # | Item | Proof |
|---|---|---|
| 1, 2 | Insets; Back | no new screen; the clip check, whole: pass, nothing new (REPORTED) |
| 3, 4 | Nothing sent, nothing loaded from the web | "Store build check passed" on `45b8da6b8c`, its test 5 of 5 (CHECKED). 219.5 MB unpacked, 1.7 MB more than 0.10.32 |
| 5, 6 | Sound in the background; leaving and rotating | all eight guardians on the frame (6-10, 1-10, 2-10, 3-10, 4-10, 5-10, 9-10, S-1), in round two: turned both ways, sent away, brought back; the round, hearts and lives stay, silent while away, sound back with Resume (CHECKED on `45b8da6b8c`, REL-52) |
| 7 | No dead ends | 102 of 103 levels have not moved (the lock); 6-10 was played home by its builder's four players and by the lead, who did not build it, upright and sideways (REPORTED) |
| 8 | Saves survive | above (CHECKED) |

## Not checked, and known
- **No phone, and nobody has heard the sounds by ear:** all of it in a browser of a phone's size.
- **The title on short screens, old, live already:** in a browser of 412 x 732 and less the words under World Map, Story, Satchel and How to Play are cut off below; on 667 x 375 "Refresh game" lies over World Map. First row of the next release.
- 10-10's fight says that the glow must be hit, not that it takes a jump.
- 3-3 on Easy: its frogs may come a moment late on a slow line; the reason has not been found (REPORTED, ENG-STEPFOOT).
- Still open from before: downloads without a limit in `candidate.yml` and `build-apk.yml`; 8-10's leftover door.

---
_Generated by [Claude Code](https://claude.ai/code)_
