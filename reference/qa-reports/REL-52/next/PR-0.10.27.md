<!-- the first line is the pull request's title; the text starts under it. ___ : still to come -->
# 0.10.27: "Everybody to bed": 8-7 and 8-8 made by hand, the first two of World 8's new nights

**0.10.27, "Everybody to bed".** Head: `t-eng-w6a`, frozen at `___` (tree `___`). Its full run on GitHub: ___. Built on 0.10.26 (PR #103, main `b1670be5fa1bc4610ffd698127ad79426233b890`, which is in it).
**Merging:** please use **"Create a merge commit"** (the other two buttons would stop the live site from publishing).

## What a player gets
- **8-7, "The Tallest Tree", is a new stage.** Seven little ones have walked off in their sleep. Where Pokey stands, they turn round; where he hangs across a gap, they walk home over his tummy. He goes out for them, brings them back, and takes them up through the tree to bed. Then one more comes, eyes shut. The third star: all seven brought home by him.
- **8-8, "Light Sleepers" (it was "Night Hunters"), is a new stage.** A whole tree is up and ought to be asleep. He bumps the bough under them, over they go, and he rolls them into a hollow. Three trees, a little one carried past three doors on tiptoe, and one hollow left at the end. The third star: nine of the ten petals that hop out of the beds. World 8's photo album is under the middle tree.
- **Nobody is hurt in either of them,** no heart and no life can be lost, and there is no clock: the map gives them their own word ("Bedtime", "Lullaby") and no best time. With everyone in bed 8-8's music thins out to Meeca's lullaby.
- **Whoever had finished the old 8-7 and 8-8 keeps their stars,** finds and medals. ___
- **Petals in 8-7 too:** two down the vine, five on the way out, and in six gaps one comes down on to him as the last little one steps off.
- **Dot's help after a second fall is seen.** Of 235 such lines after falls in Worlds 1 to 7, 181 were thrown away as "said before" (counted over test players; REPORTED, ENG-BOTS2). Now each new place where he fails twice gets its help within a second; who fell off a rope hears how to creep along it, who fell off a vine to let it swing. "Wait for the log" is said only where there is one.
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
| ___ | ENG-W6LIGHTS | 8-8: the fern's tip over the three doors |
| `271755fb2`, `85cf151b3` | DIRECT-63 | The puzzle sheet only where a World 3 or 4 level draws from it |
| `2413a90c7` | DIRECT-63 | The menu's backdrop stops at his tap on Play |
| `936744af6`, `be67ed113` | ENG-BOTS2 | Help for who has just failed is seen; off a rope he hears how to creep |
| `b4d48b44e` | ENG-BOTS2 | 1-8's rolling nuts on Easy |
| `b625073ef` | ENG-W6A, DIRECT-68's guard | A carved part is never cut out of a picture that is not in yet |
| `050e10408` | ENG-W6A | The picture lists hold what any layout of a level can ask for |
| ___ | REL-52 | Version 0.10.27 and What's New |

## The checks
| Check | On | By | Result |
|---|---|---|---|
| Every changed file read against main, every join a second time | `668e626ab` | REL-52 | nothing of 0.10.26 lost; only 8-7 and 8-8 are laid, no word, map or journal line of another World 8 level changed but the bow's; no test skipped, deleted or lowered, no known list grew (CHECKED) |
| Types, generality, known lists, picture sizes, times, roadmap, test parts | `668e626ab` | REL-52 | pass (CHECKED) |
| The small cures, line by line | `84c7664bd` | REL-52 | clean; one test left breathHelp.test.ts with the special rule it held, the general rule covers it; of the picture lists 79 levels to the letter, fifteen lost only the puzzle sheet, 10-7 and 10-9 gained the mushroom (CHECKED) |
| The full run of the small cures alone, 51990682836 | `84c7664bd` | GitHub | ___ |
| The petal rule and the start rule of 8-7 | `21b80a0e4` | REL-52 | red with no petals, none on the way out, none on the way home; red with an animal planted, with the bough not holding him, with the floor below taken away (read, CHECKED) |
| The picture lists | `668e626ab` | REL-52 | 100 of the 102 levels to the letter as in 0.10.26; 8-7 and 8-8 lost the old animals' sheets and gained their own; all 795 files are there (CHECKED) |
| No stand-in art: both levels opened with their own pictures 25 s late | `668e626ab` | REL-52 | the start card waits for them; nobody sees the gray workshop look (CHECKED) |
| No heart can be lost: wild thumbs, 24 runs of 4 minutes, he can be hurt, Normal and Easy | ___ | REL-52 | ___ |
| Tests round the two levels | ___ | REL-52 | ___ |
| Paint check, three parts, 102 stages; engine tools' tests, tierBots, the 1-1 seed check | ___ | REL-52 | ___ |
| The layout lock | ___ | ENG-W6MUD | ___ |
| 8-7 played whole in the game, upright and sideways | `149ccb56c` | the lead | home in 2:11 and 2:15, nobody lost (REPORTED) |
| 8-8 played whole in the game by touch, upright and sideways | `149ccb56c` | the lead | home in 2:40 and 2:54, no heart lost, no page error; one fault found, the fern's tip over the three doors, cured in ___ (REPORTED) |
| The whole suite and every gate | ___ | GitHub | ___ |

## Play Store §6
| # | Item | Proof |
|---|---|---|
| 1, 2 | Insets; Back on a new screen | ___; no new screen |
| 3, 4 | Nothing sent, nothing loaded from the web | ___ |
| 5 | Sound stops in the background | ___ |
| 6 | Leaving, coming back and rotating keep the place | ___ |
| 7 | No dead ends | ___ |
| 8 | Saves survive | ___ |

## Not checked, and known
- **No phone:** all of it in a browser of a phone's size.
- **On a slow line** 8-7 opens under World 8's pink evening sky, and the night fades in after some seconds, as the live 8-7 does today; 8-8 fetches four pictures of a sunrise (417 KB) that it never shows.
- **5-M, Meeca's stage, has no petals.** It never had; the rule had not seen it, because the stage has no exit. It stands by name among the stages without petals now (the lead's word, 12-26: a finished world is not gone back over).
- **World 8 is half old, half new till the next releases:** 8-1 to 8-6 and 8-9 are the old ones.
- **Still open from before:** 7-4's slide costs an ordinary thumb hearts, two of them about a second apart; 7-4's thin dark line sideways; "four minutes" against 7-9's card; 5-3's small flag upright; the end-of-world card over some stars.

---
_Generated by [Claude Code](https://claude.ai/code)_
