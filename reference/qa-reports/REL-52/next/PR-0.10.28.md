<!-- the first line is the pull request's title; the text starts under it. ___ : still to come -->
# 0.10.28: Up past bedtime (8-1, 8-2, 8-3, 8-4 and 8-6)

**0.10.28, "Up past bedtime".** Head: `t-eng-w6a`, frozen at `___` (tree `___`). Its full run on GitHub: ___. Built on 0.10.27 (PR #104, main `b0cafde91458c9e906c05f05bcfc17f74ac251ad`, which is in it).
**Merging:** please use **"Create a merge commit"** (the other two buttons would stop the live site from publishing).

## What a player gets
- **8-1, "As the Light Goes":** the sun is going down and the hill's shadow comes after him; the great leaves hold him only while the sun is on them.
- **8-2, "Night Blooms":** one tree, two worlds. He holds on to a flower, lets go, falls asleep, and wakes up somewhere else.
- **8-3, "Long Swings":** the night monkeys play catch, and he is the ball.
- **8-4, "Lights Out" (it was "Lantern Run"):** seven lights in a jar, out to their bed in the great tree, and home again by the flowers.
- **8-6, "Glide by Moonlight":** let go to fall, hold to fly, over a wood where everybody is asleep.
- None of the five has a clock: each third star is for something the level itself can give. Seven of World 8's ten are made by hand now; 8-5, 8-9 and 8-10 are still the old ones, and say so on the map.
- **8-7** opens under its night sky on a slow line too, answers a second flick, and a petal that hopped away comes back; **8-8**'s Dot says "Hop under them!".
- **He no longer sinks into thin floors.** Where a thin floor had a wall close under it he came to stand 14 to 29 px deep in the wood: 5-1, 5-2, 5-3, 7-1, 7-2 and 7-5.
- **Dot's help is heard on Normal** wherever a level sends it, the same words again after 20 seconds at the earliest and three times at one place at the most. Five lines after something went wrong now come on Normal too (a falling rock hit him in 4-1, 4-5 and 4-8, a lookout saw him in 4-8, the drawer she won't open in 5-7).
- The end card on the lowest phones held sideways: Dot is clear of the stars, and the praise is off the medals. The shrine's last line is gold, larger and longer up in every world.
- **What's New** (the lead's yes): "Five more new stages in World 8! 8-1, 8-2, 8-3, 8-4 and 8-6 are all new." / "8-1: stay in the sun! 8-2: I fall asleep, and wake up somewhere else." / "8-3: the monkeys play catch, and I'm the ball! 8-4: seven lights want their bed." / "8-6: I let go to fall, and hold on to fly. Shh, everybody is asleep!"

## What changed
| From | In one line |
|---|---|
| ENG-W5T, DIRECT-65, ENG-W5E, DIRECT-68, ENG-SWIM; joined by ENG-W6MUD (`9433c005b`, `525a79249`) | 8-1, 8-2, 8-3, 8-4, 8-6; the old lantern run is out |
| ENG-W6HERD, ENG-W6LIGHTS | 8-7's and 8-8's small ones |
| ENG-W5D | He is put on the floor he came down on, never on the wall under it |
| ENG-W6A (`1ee700cc5`) | A dressing sheet back on 38 levels' picture lists, 8-3's jar, 4-D's Dot; the tool asks a level's fixed sheets too |
| ENG-W6MUD | 8-5's computer-made layouts chosen anew (___) |
| REL-52 | Version, What's New, two clock times in a report |

## The checks
| Check | On | By | Result |
|---|---|---|---|
| The shared code read against 0.10.27: the engine, Dot's words, the glass and the pad, the floors, the end card, saves | `cdd625b62` | REL-52 | nothing against it; no test skipped, no known list of faults grew (two bright leaves, looked at, are in the green list) (CHECKED) |
| Types, generality, known lists, times, roadmap, picture sizes, test parts, inventory, coverage | `cdd625b62` with the two clock times put right | REL-52 | pass (CHECKED) |
| The picture lists | `cdd625b62` | REL-52 | 94 of 102 levels to the letter as in 0.10.27; the five new levels have their own; 8-7, 8-8 and 4-D gained one sheet each (CHECKED) |
| No stand-in art: each of the five opened with its own pictures 22 s late | `cdd625b62` | REL-52 | the start card waits for them all (CHECKED) |
| Dot's help after real falls on the page, with this release's new rules for it | `cdd625b62` | REL-52 | second life lost: seen 2 of 2; on Easy at the third fall (CHECKED) |
| The same, seven falls in one place, in 8-1 and 8-3, Normal and Easy | `e9c212d65` | ENG-W6A | at the third fall, 7.8 s on the open screen (REPORTED) |
| The build, chunk sizes, 970 pictures; What's New looked at both ways up | `e9c212d65`, `cdd625b62` | ENG-W6A | PASS (REPORTED) |
| Old against new, 94 plays, for the thin floors | ENG-W5D's `ee3d7f4b8` | ENG-W5D | nothing else moved (REPORTED) |
| Played whole | ___ | the lead | ___ |
| The first full run, 52013691171 | `cdd625b62` | GitHub | ___ |
| The full run of the frozen commit, ___ | ___ | GitHub | ___ |

## Play Store §6
| # | Item | Proof |
|---|---|---|
| 1, 2 | Insets; Back on a new screen | clipcheck: ___; no new screen |
| 3, 4 | Nothing sent, nothing loaded from the web | store build: ___ |
| 5 | Sound stops in the background | 8-1, 8-2, 8-3, 8-4 and 8-6 on `cdd625b62` (CHECKED) |
| 6 | Leaving, coming back and rotating keep the place | the same five, turned both ways, sent away, brought back (CHECKED). In the app, a place kept in an old layout of these levels is not used: the level begins at its start (read) |
| 7 | No dead ends | ___ |
| 8 | Saves survive | ___ |

## Not checked, and known
- **No phone:** all of it in a browser of a phone's size.
- The clip check has not seen 8-3's new card (ENG-W6MUD).
- 8-10's new boss stands in the code as a workshop toy and in no level.
- **Still open from before:** 7-4's slide costs an ordinary thumb hearts, two of them about a second apart; 7-4's thin dark line sideways; "four minutes" against 7-9's card; 5-3's small flag upright; 8-8 fetches four sunrise pictures it never shows (417 KB).

---
_Generated by [Claude Code](https://claude.ai/code)_
