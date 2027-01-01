0.10.33: Ready, set, go (eighteen levels start at once; what stands before him comes first; vines for small thumbs)

**0.10.33, "Ready, set, go".** Head: `release-0.10.20`, frozen at `25a3da6bb8ed94fbce658e37c8134857560e30f1` (tree `bd87d00b55638652abffba0a0997747658aba1eb`). Its full run on GitHub, [53057561349](https://github.com/mshaffe1111/sloths-adventure-/actions/runs/53057561349): green, 45 of 45 jobs (12-31, 7:30 PM ET). From its logs: 1,502 test files, each run once, 12,359 tests, none red (CHECKED). Built on 0.10.32 (PR #109, main `f0edb06f0fec355dbd51215cd0b58bdf18b86f6b`), which is joined in; merged on that main in a trial: no conflict, and the tree is the tested one to the byte.
**Merging:** please use **"Create a merge commit"** (the other two buttons would stop the live site from publishing).

**Changed in how the game is checked, please read:** `gates.yml` runs the drawing check on three machines, no longer two: the bosses of 7-10, 8-10 and 10-10 are played in it now, and 10-10's fight alone takes as long as fifteen ordinary levels. The seed lists are dealt over 13 jobs, no longer 7: each kept start is compared with its slow one there, and the old table of minutes was of 12-05. No limit and no check got weaker; every level and every seed is still asked once, and tests hold that. `deploy.yml` itself has not changed.

## What a player gets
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

## What was checked
| What | On | Who | Result |
|---|---|---|---|
| The changed lines of the shared code since 0.10.32 (engine, touch, guide, loading, level start) | `41abfe22f9` | REL-52 | no fault in how the game plays (CHECKED) |
| A kept start is the slow way's level: 18 lists, 6 layouts each, both settings, three starts one after the other on the same record, 648 starts | `41abfe22f9` | REL-52 | alike in every part; the record stays as it was, nothing of it ends up in a level (CHECKED). GitHub's run compares every listed seed once |
| Does any level lay what went out (the old crumbling tile)? 350 levels built | `41abfe22f9` | REL-52 | none (CHECKED) |
| The keyboard check | `41abfe22f9`; `b835634e8c`; the head | REL-52, GitHub | red twice, both times its first page did not open within 30 s, and cured at the cause (CHECKED). The new level lists are 2 MB of numbers, and the search for class names read them for a minute at every build and at the first page of every test server. One line in `src/index.css` leaves them out; the style sheet is the same to the byte. In GitHub's job the clip check leaves a second build of the game beside it, with the same lists: that made the first full run ([53052354583](https://github.com/mshaffe1111/sloths-adventure-/actions/runs/53052354583) on `b835634e8c`) red in this one place, 44 of 45 green. That folder is on `.gitignore` now, a test holds both, and the check opens one page before its first case and says how long it took. What it asks has not changed. Players never met any of it |
| The full test list, each file on its own: 1,568 files | `41abfe22f9` | ENG-W6MUD, ENG-W9HEAT, ENG-W5T, ENG-W5F, DIRECT-61, DIRECT-62, DIRECT-63 | no new red; two old red files that are in no list of GitHub's (validate, world1), the same on 0.10.32 (REPORTED) |
| The lock against 0.10.32: 103 levels, both settings, 3,296 builds | `89d4e7a246` | ENG-W6MUD | all the same: no level has moved (REPORTED) |
| The build time of the eighteen levels, 150 ms allowed | `89d4e7a246` | ENG-W6MUD | pass (REPORTED) |
| The drawing check, all guardians but 6-10, both ways up | `89d4e7a246` | ENG-W6LEAF | 28 of 28 (REPORTED). One commit earlier 10-10 sideways was red, 2.25 gradients a frame against 2: the hit spark, cured |
| The clip check, whole | `41abfe22f9` | W8-PITCH-2 | pass, nothing new (REPORTED); and in GitHub's run |
| Paint check, all three parts | `41abfe22f9` | REL-52 | pass (CHECKED) |
| Types, roadmap, time stamps, known lists, keyboard | the head | REL-52 | pass (CHECKED) |
| Build, files, picture lists walked, store build with its test (5 of 5) | `b835634e8c`; from there to the head no line of the game has changed (`.gitignore`, the keyboard check, a test, papers) | REL-52 | pass (CHECKED) |
| Played from the map by scripted touch in a browser of a phone's size; time to the end, hearts left of five | as named | the lead | all home (REPORTED). `89d4e7a246`: 2-10 ordinary upright 101 s / 5; 3-10 a child sideways 141 s / 4. `41abfe22f9`: 1-10 a child upright 79 s / 4; 3-10 a lost player sideways 169 s / 4; 4-10 lost sideways 191 s / 2; 5-10 ordinary sideways 91 s / 5; 9-10 ordinary sideways 134 s / 4; 1-4's vines, 72 pushes of 72 heard; 9-3 on its toy page, four plays of 146 to 148 s / 5. 10-10 opened and looked at, not won: the lead's script cannot fight him |

## Play Store §6
| # | Item | Proof |
|---|---|---|
| 1, 2 | Insets; Back | no new screen; the clip check, whole: pass |
| 3, 4 | Nothing sent, nothing loaded from the web | "Store build check passed" on `b835634e8c`, its test 5 of 5 (CHECKED). 218.5 MB unpacked, 0.7 MB more than 0.10.32: the kept starts |
| 5, 6 | Sound in the background; leaving and rotating | all seven guardians of 0.10.32, in round two: turned both ways, sent away, brought back; the round, hearts and lives stay, silent while away, sound back with Resume (CHECKED on `b835634e8c`) |
| 7 | No dead ends | no level has moved (the lock) |
| 8 | Saves survive | a finished 0.10.32 save (100 stages, 48 finds, medals, scenes), written by 0.10.32's own store build, then opened by this one's: 120 keys, none lost, none changed, no page error (CHECKED on `b835634e8c`) |

## Not checked, and known
- **No phone:** all of it in a browser of a phone's size.
- **10-10** was not won by touch on this version. In the drawing check a scripted fighter plays it to its end. The fight says that the glow must be hit, not that it takes a jump.
- Old, and cured for 0.10.34: white paper round the General in 10-10; holes in the little eagles and in 5-6's butler; one picture in six of the seven guardians jumps a little.
- What 6-10 draws a frame is still guarded by no check: its fight is being made anew.
- 3-3 on Easy: its frogs may come a moment late on a slow line; the reason has not been found (REPORTED, ENG-STEPFOOT).
- Still open from before: downloads without a limit in `candidate.yml` and `build-apk.yml`; 8-10's leftover door.
