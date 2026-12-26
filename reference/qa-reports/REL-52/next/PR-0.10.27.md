<!-- the first line is the pull request's title; the text starts under it. -->
# 0.10.27: Everybody to bed (8-7 and 8-8)

**0.10.27, "Everybody to bed".** Head: `t-eng-w6a`, frozen at `59f8dc8d1f114e4e371064fdb4ef4937b34b54cf` (tree `b9e2de9951690fc97e142ccc182e2fffb06d79e1`). Its full run on GitHub: 52004268203: 37 of 37 jobs green, finished 4:15 PM ET. The run before it, 51998918387 on `4f48819113c5dd87c27eb3c493d8579a6a3bce54`, had one red: a test whose list of World 8's computer-made stages still held 8-8. The game was right, the list one too long; the frozen commit changes that one test file and nothing else. Built on 0.10.26 (PR #103, main `b1670be5fa1bc4610ffd698127ad79426233b890`, which is in it).
**Merging:** please use **"Create a merge commit"** (the other two buttons would stop the live site from publishing).

![8-7, The Tallest Tree](https://github.com/mshaffe1111/Sloths-Adventure-/blob/ace7dc148cc4a8d622c67c9ef9af3df97edcf3e9/reference/pictures/0.10.27/8-7.jpg?raw=true)

![8-8, Light Sleepers](https://github.com/mshaffe1111/Sloths-Adventure-/blob/ace7dc148cc4a8d622c67c9ef9af3df97edcf3e9/reference/pictures/0.10.27/8-8.jpg?raw=true)

## What a player gets
- **8-7, "The Tallest Tree", is a new stage.** Seven little ones have walked off in their sleep. Where Pokey stands, they turn round; where he hangs across a gap, they walk home over his tummy. He goes out for them, brings them back, and takes them up through the tree to bed. Then one more comes, eyes shut. The third star: all seven brought home by him.
- **8-8, "Light Sleepers" (it was "Night Hunters"), is a new stage.** A whole tree is up and ought to be asleep. He bumps the bough under them, over they go, and he rolls them into a hollow. Three trees, a little one carried past three doors on tiptoe, and one hollow left at the end. The third star: nine of the ten petals that hop out of the beds. World 8's photo album is under the middle tree.
- **Nobody is hurt in either of them,** no heart and no life can be lost, and there is no clock: the map gives them their own word ("Bedtime", "Lullaby") and no best time. With everyone in bed 8-8's music thins out to Meeca's lullaby, and its sounds go down with it.
- **Whoever had finished the old 8-7 and 8-8 keeps their stars,** finds and medals: a finished save of 0.10.26 opens with all of them.
- **Petals in 8-7 too:** two down the vine, five on the way out, and in six gaps one comes down on to him as the last little one steps off.
- **Dot's help after a second fall is seen.** Of 235 such lines after falls in Worlds 1 to 7, 181 were thrown away as "said before" (counted over test players; REPORTED, ENG-BOTS2). Now each new place where he loses a second life gets its help within a second, and one where a fall only sets him back at the third; who fell off a rope hears how to creep along it, who fell off a vine to let it swing. "Wait for the log" is said only where there is one.
- **1-8's rolling nuts are easier on Easy than on Normal.** They were harder: slower, they were under him longer. Now they keep Normal's pace and there is less of him to touch.
- **Worlds 3 and 4 open sooner on a slow line:** fifteen of their levels fetched a sheet of puzzle pieces, 547 KB, that they never draw. The menu's painted backdrop stops coming once he has tapped Play.
- **The world map opens with less to load:** it no longer paints ten small pictures nobody saw, one of which fetched a guardian's sheet, 495 KB.
- The line about the net tied shut with a bow stands on the old 8-9 for now (it was 8-8's), till the new 8-5 has it; the Night Harpy's card says World 9, where she is met first now.
- **What's New** (the lead's yes): "Two new stages in World 8! Nobody to fight, and I can't lose a heart there." / "8-7: seven little ones walk in their sleep. I'm the wall, and I'm the bridge!" / "8-8: the whole tree is up! I bump them from below, then roll them into bed." / "If I keep falling in one spot, Dot tells me what to do. Thank you, Dot!"

## What changed
| Commits | From | In one line |
|---|---|---|
| `6656db01a` to `09eacf288`, `ec2041f60` | ENG-W6HERD, joined by ENG-W6MUD | 8-7: the sleepwalkers, their ground and their tree, in paint; its vine in front of the bough |
| `f58df6901`, `0392e8813` | ENG-W6LIGHTS, joined by ENG-W6MUD | 8-8: the three trees, the three doors, the nest, the one who only pretends; its petals counted in the general rule |
| `ce82499d1` | ENG-LIGHT | World 8's hand-made levels are drawn lean, as World 7's |
| `f95dcd23d` | ENG-BOTS2 | The pace reader: hanging on while two bunches stand nose to nose is no deed (tests only) |
| `401ea7b88`, `3db5a590f` | ENG-W5E, ENG-W6MUD | Three tests that ask for a least number of generated stages read a second layout of each; no number is lower (the lead's ruling) |
| `b14a78012` | ENG-W6MUD | Their own word on the map, no best time where there is no clock |
| `149ccb56c` | ENG-W6MUD | The picture lists of 8-7 and 8-8 |
| `85320789c`, `668e626ab` | ENG-W6MUD | The bow's line on the old 8-9; the map without its hidden pictures |
| `78514af87` | ENG-W6MUD | 8-7 and 8-8 fetch no old dressing sheet, 587 KB |
| `b92343b8d`, `21b80a0e4` | ENG-W6HERD | 8-7: its start proved by the engine; the row at the door gets up; petals, and a petal rule that measures a road out and back |
| `410da6ead` | ENG-W6LIGHTS | A tip that belongs to a thing goes when he is set down elsewhere (8-8's fern stood over the three doors); no "Try over here." in 8-8 |
| `8bd018772` | ENG-W6MUD | The level check knows, as the engine does, that a stage that goes nowhere has no wall at its shrine |
| `23bec8023` | ENG-W6LIGHTS | As a level's music thins its sounds go down with it (8-8 alone) |
| `1bcb87737` | ENG-W6A | The small cures and World 8 joined; the picture lists level by level |
| `ba4613f1a` | REL-52's cure, ENG-W6A | The last two rules above cancelled each other: Dot's help after a fall was taken away as he was set back at his flag |
| `271755fb2`, `85cf151b3` | DIRECT-63 | The puzzle sheet only where a World 3 or 4 level draws from it |
| `2413a90c7` | DIRECT-63 | The menu's backdrop stops at his tap on Play |
| `936744af6`, `be67ed113` | ENG-BOTS2 | Help for who has just failed is seen; off a rope he hears how to creep |
| `b4d48b44e` | ENG-BOTS2 | 1-8's rolling nuts on Easy |
| `b625073ef` | ENG-W6A, DIRECT-68's guard | A carved part is never cut out of a picture that is not in yet |
| `050e10408` | ENG-W6A | The picture lists hold what any layout of a level can ask for |
| `4f4881911` | REL-52 | Version 0.10.27 and What's New |
| `59f8dc8d1` | ENG-W6A | The list of World 8's computer-made stages leaves out those laid by hand (a test) |

## The checks
| Check | On | By | Result |
|---|---|---|---|
| Every changed file read against main, every join a second time | `4f4881911` | REL-52 | nothing of 0.10.26 lost; only 8-7 and 8-8 are laid, no word, map or journal line of another World 8 level changed but the bow's; no test skipped, deleted or lowered, no known list grew (CHECKED) |
| Types, generality, known lists, picture sizes, times, roadmap, test parts | `ba4613f1a` | REL-52 | pass (CHECKED) |
| The small cures, line by line | `84c7664bd` | REL-52 | clean; one test left breathHelp.test.ts with the special rule it held, the general rule covers it; of the picture lists 79 levels to the letter, fifteen lost only the puzzle sheet, 10-7 and 10-9 gained the mushroom (CHECKED) |
| The full run of the small cures alone, 51990682836 | `84c7664bd` | GitHub | 37 of 37 green (REPORTED, ENG-W6A) |
| 115 test files round the changes; chunk sizes; the picture lists walked on 12 levels (these on `1bcb87737`); What's New looked at both ways up (with an older line 4) | `ba4613f1a` | ENG-W6A | no red (REPORTED) |
| The build, its chunk sizes, its 953 pictures | `4f4881911` | REL-52 | PASS (CHECKED) |
| The petal rule and the start rule of 8-7 | `21b80a0e4` | REL-52 | red with no petals, none on the way out, none on the way home; red with an animal planted, with the bough not holding him, with the floor below taken away (read, CHECKED) |
| The picture lists | `ba4613f1a` | REL-52 | 76 of 102 levels to the letter as in 0.10.26; fifteen of Worlds 3 and 4 lost only the puzzle sheet; 8-5, 10-7 and 10-9 gained a mushroom some of their layouts have; six are the same files in another order; 8-7 and 8-8 lost the old animals and gained their own; all 795 files are there (CHECKED) |
| No stand-in art: both levels opened with their own pictures 25 s late | `668e626ab` | REL-52 | the start card waits for them; nobody sees the gray workshop look (CHECKED) |
| No heart can be lost: wild thumbs, 24 runs of 4 minutes on 8-7 and 8-8, he can be hurt, Normal and Easy | `ba4613f1a` | REL-52 | no heart and no life lost; a hurt planted in each was seen (CHECKED) |
| Dot's help after falls, on the page, real falls 2,360 px from his flag | `ba4613f1a` | REL-52 | second life lost in one place: seen 8 of 8, upright, sideways, slowed six times, on Tips and on Help; Easy, where a fall only sets him back: at the third; before the cure 0 of 2 (CHECKED) |
| The same in 2-1, 5-1 and 5-3 | `ba4613f1a` | ENG-W6A | 6.9 to 7.8 s on the open screen; 0.0 without the cure (REPORTED) |
| 143 test files round the changes: the two levels, their rules, Dot's words, petals, starts, lists, sounds | `4f4881911` | REL-52 | 1229 of 1229 green, none red (CHECKED) |
| Paint check, three parts, 102 stages; the engine tools' tests with tierBots; the 1-1 seed check | `668e626ab`, World 8's joins before the small cures | REL-52 | PASS; 75 of 75; 161 of 161 seeds clean on both settings (CHECKED). GitHub's run has them again on the frozen commit |
| The layout lock, World 8 | before 8-7's petals | ENG-W6MUD | 8-7 and 8-8 moved, the other eight stand (REPORTED) |
| 8-7 played whole in the game, upright and sideways | `149ccb56c` | the lead | home in 2:11 and 2:15, nobody lost (REPORTED) |
| 8-8 played whole in the game by touch, upright and sideways | `149ccb56c` | the lead | home in 2:40 and 2:54, no heart lost, no page error; one fault found, the fern's tip over the three doors, cured in `410da6ead` (REPORTED) |
| Both again, whole, on the joined tree with the cure | `ba4613f1a` | the lead | "through and good" (REPORTED) |
| The whole suite and every gate, run 51998918387 | `4f4881911` | GitHub | 36 of 37 jobs green; the one red is `gen2/w8Game.test.ts`, its list with 8-8 in it (CHECKED) |
| That test's cure, read, and the World 8 generator tests | `59f8dc8d1` | REL-52 | one test file; 9 of 9; the same cure tried with a stage missing is red (CHECKED) |
| The whole suite and every gate again, run 52004268203 | `59f8dc8d1`, the frozen commit | GitHub | 37 of 37 jobs green, finished 4:15 PM ET (CHECKED) |

## Play Store §6
| # | Item | Proof |
|---|---|---|
| 1, 2 | Insets; Back on a new screen | clipcheck green on the frozen commit in run 52004268203 (CHECKED); no new screen |
| 3, 4 | Nothing sent, nothing loaded from the web | the store build of `4f4881911`: "Store build check passed", no tracking, ads, collector, service worker or outside addresses (CHECKED) |
| 5 | Sound stops in the background | 8-7, 8-8, 1-2, 4-4 and 7-8 on `ba4613f1a`: on while he plays, stopped while the app is away, on again after Resume (CHECKED) |
| 6 | Leaving, coming back and rotating keep the place | 8-7 and 8-8 on `ba4613f1a`, turned both ways, sent away, brought back: place, hearts, lives and who is in bed stay, nothing goes on while he is away, no page error (CHECKED) |
| 7 | No dead ends | 8-7 and 8-8 played home by the lead both ways up (REPORTED); a fall in 8-7 never leaves the world and 8-8 has no gap (tests, in the run) |
| 8 | Saves survive | a finished 0.10.26 save (100 stages, 48 finds, 99 trophies shown) opened on the store build of `4f4881911`: 126 keys, none lost, none changed, no page error; World 8's map shows 8-7 and 8-8 with their stars (CHECKED) |

## Not checked, and known
- **No phone:** all of it in a browser of a phone's size.
- **The frozen commit itself** differs from `ba4613f1a` only in the version, What's New and one test file; what is said of that one was not run again.
- **A lesson for the next join:** two changes to what Dot says are tried together on the page with real falls; no test of either lane could see that they cancelled each other.
- **On a slow line** 8-7 opens under World 8's pink evening sky, and the night fades in after some seconds, as the live 8-7 does today; 8-8 fetches four pictures of a sunrise (417 KB) that it never shows.
- **5-M, Meeca's stage, has no petals.** It never had; the rule had not seen it, because the stage has no exit. It stands by name among the stages without petals now (the lead's word, 12-26: a finished world is not gone back over).
- **World 8 is half old, half new till the next releases:** 8-1 to 8-6 and 8-9 are the old ones.
- **Still open from before:** 7-4's slide costs an ordinary thumb hearts, two of them about a second apart; 7-4's thin dark line sideways; "four minutes" against 7-9's card; 5-3's small flag upright; the end-of-world card over some stars.

---
_Generated by [Claude Code](https://claude.ai/code)_
