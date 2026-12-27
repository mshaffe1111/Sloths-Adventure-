0.10.29: Almost morning (World 8 is finished: 8-5, 8-9 and the Night-Wing Monarch)
<!-- the first line is the pull request's title; the text starts under it. ___ : still to come -->

**0.10.29, "Almost morning".** Head: `___` (tree `___`). Its full run on GitHub: ___. Built on 0.10.28 (PR #105, main `e99c7d5618a473f6ce145f4c31ded30f8db1e089`, which is in it).
**Merging:** please use **"Create a merge commit"** (the other two buttons would stop the live site from publishing).

## What a player gets
- **8-5, "Next Branch":** he grabs a moth's feet and pushes off her, across the dark, from light to light. The same moth all the way, and he says he is sorry. Matt: "I'm good with 8.5."
- **8-9, "Monarch's Wood":** Dot is asleep on his head, and three little cubs have to get home. He calls and they come; the great moths hear him too. The third star is for Dot's sleep. Matt: it "looks good".
- **8-10, the Night-Wing Monarch,** in three rounds, with no clock. She only wants to stay awake; nobody is beaten, and the old punch fight is gone. Matt: it "looks good".
- **All ten of World 8's levels are made by hand now.**
- **8-1 is kinder:** at the golden tree the leaves shake longer and wider, and the shadow waits while he reads Dot's card about the throw. On Easy the leaves give more time from the throw's lesson to the hollow, and Dot says how the throw goes before he has missed it.
- **"Not one fall" in the journal is true now:** a fall that cost no heart (8-1) counts as a fall too.
- **New medals no longer lie over a guardian's ending;** they stand on the end card, each once. In every world.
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
| ENG-LIGHT (___) | 8-10 and 8-5 lighter to draw |
| REL-52 | The clip check asks every level's end card and every guardian's ending, read out of the game, so a new world comes in by itself; every download of the repository in the two publishing files has a limit and one more try; version and What's New |

**Why the download has a limit now:** 0.10.28 was not published at the first attempt on 12-26. One job's download of the repository hung for 30 minutes on GitHub's machine; no test had failed. The first try is cut at 5 minutes (8 where the whole history is fetched), and a second begins from nothing. If that fails too, the job is red, as before. A test holds every download in both files to it.

**Rules asked in another way:** all of World 8 is laid by hand, so the generator makes no stage after World 1 any more in the game. The tests of the generator roll three old World 8 stages in their own process, or they would go through an empty list and be green for nothing.

## What was checked
| What | On | Who | Result |
|---|---|---|---|
| The shared code read against 0.10.28 | `3c2865141c`, then the final tree: ___ | REL-52 | ___ |
| Quick gates, times and the picture walk, before the starting push | ___ | REL-52 | ___ |
| Own pictures late, turning, leaving, sound, Dot's help after real falls: 8-5, 8-9, 8-10 | ___ | REL-52 | ___ |
| Wild thumbs, Normal and Easy | ___ | REL-52 | ___ |
| A finished 0.10.28 save on the store build | ___ | REL-52 | ___ |
| The clip check with its new part, and its time | ___ | REL-52 | ___ |
| Draw check and paint check of World 8's ten levels, both ways up | `1c524200ee` | ENG-W6MUD | PASS (REPORTED) |
| 8-10 in the real game, from the map to World 9 | `1c524200ee` | ENG-W6MUD | upright on Normal 139 s, sideways on Easy 92 s, no heart lost, 9-1 open (REPORTED) |
| No medal card over an ending, none lost, none twice | `3c2865141c` | ENG-W6MUD | 7-10, 8-10 and 10-10 by Skip; the old code is red (REPORTED) |
| Played whole by touch, both ways up | ___ | the lead | ___ |
| The full run of the frozen commit | ___ | GitHub | ___ |

## Play Store §6
| # | Item | Proof |
|---|---|---|
| 1, 2 | Insets; Back on a new screen | clipcheck in run ___: ___; no new screen |
| 3, 4 | Nothing sent, nothing loaded from the web | the store build of ___ |
| 5 | Sound stops in the background | 8-5, 8-9, 8-10: ___ |
| 6 | Leaving, coming back and rotating keep the place | the same three: ___ |
| 7 | No dead ends | wild thumbs: ___; played home: ___ |
| 8 | Saves survive | ___ |

## Not checked, and known
- **No phone:** all of it in a browser of a phone's size.
- The download's second try has not happened on GitHub yet; it cannot be tried without a hung machine.
- 10-10's medals after its ending by taps: only by Skip (ENG-W6MUD).
- Small ones in 8-1 and 8-2 that the test players named and that are not cured by ENG-W6MUD: ___ (`reference/qa-reports/ENG-W6MUD/w8-join/TURNOVER.md`, "Open").
- ___
