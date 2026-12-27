0.10.29: Almost morning (World 8 is finished: 8-5, 8-9 and the Night-Wing Monarch)
<!-- the first line is the pull request's title; the text starts under it -->

**0.10.29, "Almost morning".** Head: `t-eng-w6a`, frozen at `3c11ff9bd7c4bb7db116fc8646c9a66f16caf63a` (tree `a542c92a9831545232da9115882ae0ce485567a0`). Its full run on GitHub: 52184801592: green, 37 jobs. The run before it, 52177662744 on `7fb87697add639a0c981b6924ff722ae1c5c93da`, had six red jobs; all are cured since and named below. Built on 0.10.28 (PR #105, main `e99c7d5618a473f6ce145f4c31ded30f8db1e089`, which is in it).
**Merging:** please use **"Create a merge commit"** (the other two buttons would stop the live site from publishing).

## What a player gets
- **8-5, "Next Branch":** he grabs a moth's feet and pushes off her, across the dark, from light to light. The same moth all the way, and he says he is sorry. Matt: "I'm good with 8.5."
- **8-9, "Monarch's Wood":** Dot is asleep on his head, and three little cubs have to get home. He calls and they come; the great moths hear him too. The third star is for Dot's sleep. Matt: it "looks good".
- **8-10, the Night-Wing Monarch,** in three rounds, with no clock. She only wants to stay awake; nobody is beaten, and the old punch fight is gone. Matt: it "looks good".
- **All ten of World 8's levels are made by hand now.**
- **8-1 is kinder:** at the golden tree the leaves shake longer and wider, and the shadow waits while he reads Dot's card about the throw. On Easy the leaves give more time from the throw's lesson to the hollow, and Dot says how the throw goes before he has missed it.
- **"Not one fall" in the journal is true now:** a fall that cost no heart (8-1) counts as a fall too.
- **New medals no longer lie over a guardian's ending;** they stand on the end card, each once. In every world.
- **On a slow line** 8-9 no longer opens under a pink sky before its gray wood comes; the night skies of 8-2, 8-4, 8-5 and 8-6 have their own waiting colours too.
- **Four story lines:** Thornbark is an old sloth the roots grew over, and the Magma Drake is "he".
- **What's New** (the lead's yes): "All of World 8 is new now! And 8-1's climbs are kinder on Easy." / "8-5: grab on, push off! A moth carries me from light to light. Sorry! ...SORRY!" / "8-9: I call three little cubs home. The moths hear me too! Shh, Dot's asleep." / "8-10: the Night-Wing Monarch! It's not a fight. She only wants to stay awake."

## What changed
| From | In one line |
|---|---|
| ENG-W5F (`7162148b71`) | 8-5 |
| ENG-W89, ENG-W6BASKET (`55bfc117fe`) | 8-9 |
| DIRECT-65, DIRECT-62 (`2a3fdb9478`) | 8-10; the old fight, her old sheets and its five tests are out |
| ENG-W5T (`a219bd8222`, `4fc64eaa8d`) | 8-1's cures |
| ENG-W6MUD (`3c2865141c`) | World 8 joined; no medal card over an ending; the Monarch's clock off. The level check walks 8-10's three rounds and asks what a fall costs off every floor's end (the lead's ruling) |
| ENG-LIGHT (`92d928d021`; joined in `2ac39e2134`) | 8-10 and 8-5 lighter to draw |
| ENG-W6A | The picture list names seven pictures only World 8's old generator drew: why they wait, and that they go in the next release. In What's New a level's name no longer breaks over two lines |
| REL-52 | The clip check asks every level's end card and every guardian's ending, read out of the game, so a new world comes in by itself; every download of the repository in the two publishing files has a limit and one more try; the waiting colours of World 8's skies; version and What's New |

**Why the download has a limit now:** 0.10.28 was not published at the first attempt on 12-26. One job's download of the repository hung for 30 minutes on GitHub's machine; no test had failed. The first try is cut at 5 minutes (12 where the whole history is fetched), and a second begins from nothing with 10 (15). The gates job has 65 minutes instead of 45 for it: the clock only, no check is softer. If that fails too, the job is red, as before. A test holds every download in both files to it.

**Rules asked in another way:** all of World 8 is laid by hand, so the generator makes no stage after World 1 any more in the game. The tests of the generator roll three old World 8 stages in their own process, or they would go through an empty list and be green for nothing.

## The first run's reds
| Red | Cause | Cure |
|---|---|---|
| A petal in 8-9 lay under a low step | the level: Matt's rule of 10-23 (he could pick it up all the same) | it lies in the open now |
| The new record "falls that cost nothing" | the game: it counted a fall that cost a life as free; and the old test did not know the new line | both; the test asks for exactly the free ones |
| No dark zone in World 8 | the test: no hand-made level of World 8 lays one | it asks the ten levels as they are and the generator's old 8-1 |
| 8-10's shrine has no room to read "Touch the door!" | the test: nobody ever stands there, she ends the level | it asks that the shrine is past the last wood |
| 8-10 could not be played for its pace | the test's player walks, and nobody walks to her; her play had no row in the pace meter | a played hand for all three rounds: 143 s on Normal, 103 on Easy, never over 4 s with nothing to do; limits unchanged |
| A toy page's test had no browser | it ran in a job without one | it runs in the job that has one |
| The gates job was cut off after 45 minutes | the new limit of 8 minutes threw a slow, good download away; no check in it was red | 12 minutes, and 65 for the job |

## What was checked
| What | On | Who | Result |
|---|---|---|---|
| The shared code read against 0.10.28 | `3c2865141c`, `2ac39e2134`, `a7396dba4b` | REL-52 | nothing against it; no test skipped, no list of known faults grew (CHECKED) |
| Types, generality, known lists, times, roadmap, picture sizes, coverage, build and chunk sizes, green check, 123 tests, the walk of 13 levels | `2ac39e2134` with REL-52's patch; the picture list, times, known lists and roadmap again on `a7396dba4b` | REL-52 | pass (CHECKED) |
| The clip check with its new part | `3c2865141c` | REL-52 | 102 end cards at four phone sizes, ten endings (55 pages) both ways up: no breach, the planted faults caught; about 2 minutes longer on GitHub: 1001 s against 874 s on a machine as slow (CHECKED) |
| Turning, leaving, coming back, sound: 8-5, 8-9, 8-10 | `2ac39e2134` | REL-52 | pass (CHECKED) |
| Own pictures 20 to 22 s late | `2ac39e2134` | REL-52 | 8-5 and 8-10 wait for them; 8-9 opened under the wrong sky: cured, seen before and after (CHECKED) |
| Wild thumbs, 30 runs of 4 minutes, Normal and Easy | `2ac39e2134` | REL-52 | no heart in 8-9; one in 8-5 on Normal; 8-10 costs hearts on Normal only, 88 in 20 minutes (5-10: 239, 7-10: 36), none on Easy (CHECKED) |
| Two real falls in 8-5 | `2ac39e2134` | REL-52 | a heart each, back on his bank, Dot says what the light is for (CHECKED) |
| A finished 0.10.28 save (100 stages, 48 finds, 99 trophies) on the store build | the final tree but for three tool files | REL-52 | 126 keys, none lost, none changed, no page error; the map shows all of World 8 with its stars and its new words (CHECKED) |
| The test players' record on 1-1 | `2ac39e2134` | ENG-W6A | all 320 runs replay (REPORTED) |
| Draw check and paint check of World 8's ten levels, both ways up | `1c524200ee` | ENG-W6MUD | PASS (REPORTED) |
| 8-10 in the real game, from the map to World 9 | `1c524200ee` | ENG-W6MUD | upright on Normal 139 s, sideways on Easy 92 s, no heart lost, 9-1 open (REPORTED) |
| No medal card over an ending, none lost, none twice | `3c2865141c` | ENG-W6MUD | 7-10, 8-10 and 10-10 by Skip; the old code is red (REPORTED) |
| Played by touch, both ways up | `2ac39e2134`, the built pages | the lead | 8-10, all three rounds: 36, 58 and 56, 43 s, no heart lost, the level ends 14.0 s after the last page; 8-5 whole: 128.4 s upright, 122.5 s sideways, no miss (REPORTED) |
| All 102 levels' picture lists; 103 test files this release touches | `a7396dba4b` with the last cures | ENG-W6A | pass (REPORTED) |
| The first full run, 52177662744 | `7fb87697ad` | GitHub | 31 jobs green, six red, above (CHECKED) |
| Types, known lists, generality, times, roadmap, picture sizes, coverage, build and chunk sizes, picture list, green check, 175 tests round the cures | the frozen tree but for ENG-W6A's note | REL-52 | pass (CHECKED) |
| The full run of the frozen commit, 52184801592 | `3c11ff9bd7` | GitHub | green, 37 jobs (CHECKED) |

## Play Store §6
| # | Item | Proof |
|---|---|---|
| 1, 2 | Insets; Back on a new screen | clipcheck in run 52184801592: pass, every level's end card and every guardian's ending in it; no new screen |
| 3, 4 | Nothing sent, nothing loaded from the web | the store build: "Store build check passed", no tracking, ads, collector, service worker or outside addresses (CHECKED) |
| 5 | Sound stops in the background | 8-5, 8-9 and 8-10 (CHECKED) |
| 6 | Leaving, coming back and rotating keep the place | the same three, turned both ways, sent away, brought back (CHECKED) |
| 7 | No dead ends | wild thumbs, above: nobody lost a life or left the level (hearts were given back as they went); 8-5 and 8-10 played home by the lead (REPORTED), 8-9 by its builder, 2:20 to 2:24 (REPORTED); Matt's words on all three are above |
| 8 | Saves survive | the 0.10.28 save, above (CHECKED) |

## Not checked, and known
- **No phone:** all of it in a browser of a phone's size.
- The download's second try has run once on GitHub, after a slow download, not after a hung one.
- In 8-10's third round the tune lifts as it does near an open exit whenever Pokey comes within 900 px of a leftover door high above the room (nobody can see or reach it, REPORTED by ENG-W6MUD over two whole plays); it goes with the door in the next release.
- 10-10's medals after its ending by taps: only by Skip (ENG-W6MUD).
- Speed (ENG-LIGHT's numbers, REPORTED): the Monarch's book draws at about 1.4 of the bar's measure for 5 s, the closing lids and 8-5's first seconds at 1.22 to 1.24; he stands still in all three.
- `candidate.yml` and `build-apk.yml` still download without a limit.
- Small ones the test players named, open unless ENG-W5T's last cures of 8-1 hold them (`reference/qa-reports/ENG-W6MUD/w8-join/TURNOVER.md`): in 8-2 a wall on the low road where Dot's help points the wrong way, and a sleeping friend's head he walks into; in 8-1 Dot silent after four falls at one place, "Kicking the air?" after a proper climb, dark crowns that look like floors, and no petals on the end card.
