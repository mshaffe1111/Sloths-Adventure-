# Release 0.10.22: the water, and everybody in it (World 6, 6-1 to 6-9 made by hand)

**Candidate:** `t-eng-w6a`, frozen at `fa286f3ca76f8df9f06b490adce24b19d0d3108f`. Its full candidate run: 51512256159, [CI: jobs, tests]. (The checks below named `ad9b386a5` hold for it: only a report differs between the two, no file of the game, its tools or its packages. CHECKED) Built on 0.10.21 (PR #98, main `e5ffee51bfb4151fccb9281b3a3a0d6dbf02b432`).
**Merging:** please use **"Create a merge commit"** (the other two buttons would stop the live site from publishing).

## What a player gets
Nine new hand-made stages in the great swamp. They take the place of the old 6-1 to 6-9; the boss, 6-10, stays as it is. New for all of them: **he can swim** where the water is clear. Gray water costs a heart and the way back
(on Easy only the way back). Every stage has its own hour of the day, from dawn to a night with no Dot.
- **6-1, The Root Maze.** The floor breaks three times: a surprise, a choice, a danger. Otters pop up where the rings are.
- **6-2, Flat Water.** Something hungry strolls along under him. Feed it, or hang on: under a root its spear stops an inch short.
- **6-3, Root to Root.** Manatees, turtles, a heron, caimans: everybody's back is a step. Then everybody goes at once, at a stroll.
- **6-4, Low Tide.** The sea is out. He digs his way across, lets the sea in, and swims home over everything he just walked.
- **6-5, The Spear.** He follows Dot and hides with her in one basket while the otters look. Her giggle is the warning.
- **6-6, Lights in the Roots.** The roots go dark. Bump the fireflies and it gets darker; stand still and the light comes to him.
- **6-7, The Old Mill.** Three wheels, in any order. Each one moves water and makes another way easier.
- **6-8, Stilt Climb.** Bare paper and black ink: his climb paints the picture, colour where he has been.
- **6-9, Everybody Was There.** The roof of leaves is shut. He pulls, a leaf as big as a house opens, and somebody was already sitting there.
- **What's New, 0.10.22, "The water, and everybody in it"** (the lead's words): "World 6: nine new stages down in the mangroves. And I can swim!" / "6-1, 6-2: clear water is lovely. Gray water bites. So I keep my toes
  up." / "6-3: they were running! Really slowly! And I ran on their backs." / "6-4: I let the sea in. Then I swam home over everything I had just walked." / "6-5: Dot and I, two in one basket. Her giggle is the warning." /
  "6-6: the roots go dark. I stand still, and the light comes to me." / "6-7: three old wheels, and something Dot left me." / "6-8: I climb, and the picture turns to color. 6-9: everybody was there."

## What else changes
- **The last bare drawings of World 6 are painted over:** 6-8's paper bird is a heron folded out of thick paper, and its first water is brushed like the rest of the level; 6-7's water runs through the mill's old split bamboo, and its lock has
  whole boards; the lanterns of 6-6 and 6-9 are seed pods on a cord; 6-4's sand is wet sand with his prints in it; leaves cover the steps in 6-9's roof; no thin green line hangs out of an open sky any more.
- **No other level's layout moves.** Against release 0.10.21 every level outside World 6 lays exactly the same, 3,264 builds (REPORTED, ENG-W5T, `aafcbe42cd`, and ENG-W6A, `db30da2f7`, only drawings since; CHECKED, REL-52, on World 7's working base: 93 of 102 stages
  the same, the nine others are 6-1 to 6-9).
- **The General counts every fall now**, hearts and put-backs too, not lives alone. An old save's hearts are added once; nothing is taken away.
- World 6's pink-bell note lies in 6-7 now (it was in 6-2). Whoever has it keeps it. The journal lines and end cards of World 6 are new.
- **A jump pressed while the view comes home from a slow look is his now:** he stands till the picture is back, then takes off. Before, it was lost, and cost a heart in 6-1 held upright.
- A card of Dot's that must lie over him goes faint. While she is away from him, her words and her picture stay away too.

## Known, and left for later
- **6-7:** as the cellar fills, new blue stands beside old gray on an upright line for a third of a second.
- **6-8:** one story line (Flicker's "That bit of paper just flew off.") is read whole in 6 plays of 8: a first lesson about a crumbling floor may come in over it, as in every world.
- **6-9 on Easy:** in 360 test plays one child missed the same leap three times and was lifted over. The other 359 got home alone.
- **6-8 may be a little easy now.** Two traps were cured last (a longer ledge at the lianas, a longer last cracked branch): 72 test plays lost 8 hearts where they had lost 25. How many tries an ordinary hand needs was not counted again.
  (REPORTED, DIRECT-68)
- **6-6:** one group of roots near the end (x 16,588) is still drawn as plain dark bars. Small; it is cured in 0.10.23. (REPORTED, ENG-W6A)
- **6-2:** a child who trusts the wrong side of a wet root may lose about two hearts on those roots; that number is a guess, not a count.
- **6-9's goal card** has a long title: held sideways, the "Normal" chip goes to a second line.
- **Frame time was read on a machine with no graphics chip.** It can say "no dearer than before", not how a phone feels.
- **buildcheck may go red by chance:** 1-1's build time stands at its line on the live game too, red about one time in five; run it once more before hunting. (REPORTED, ENG-W6A)

**Speed**, of 4-3, upright / sideways; our bar is 1.2: 6-1 0.80 / 0.92, 6-2 0.63 / 0.87, 6-3 1.05 / 1.02, 6-4 0.98 / 1.04, 6-5 1.10 / 0.93, 6-6 1.01 / 1.03, 6-7 0.93 / 0.96, 6-8 1.13 / 0.96, 6-9 1.09 / 0.99.
(REPORTED: ENG-W6MUD, DIRECT-62, ENG-W6A, ENG-LIGHT; walked before the last changes: since then new drawings came into 6-4, 6-6, 6-7, 6-8 and 6-9, and nobody has walked those again. 6-8 upright has little room left.)

## The checks
| Check | On | By | Result |
|---|---|---|---|
| the whole test suite and every gate, CI 51512256159 | `fa286f3ca` | CI | [CI] |
| the same before it, CI 51504999277 | `6a5229191` | CI | 29 of 31 jobs green; test part 6 was cancelled when the last run started and says nothing; one red, greencheck: 6-9's far forest had been painted over and its line still named the old count; looked at and named, green on `ad9b386a5` (CHECKED) |
| the same before it, CI 51483423177 | `228fb277e` | CI | 29 of 31 jobs green; the two reds were named beforehand: artUse (cured by 0.10.21 under it) and vineSelfSwing (the test learned which way a level goes, the lead's yes) (REPORTED, ENG-W6A) |
| test players of every kind, both settings, all nine levels | `718559c09`, `1625f809a` | ENG-BOTS2 | 972 of 972 home; 13 plays were helped on the way, 6-8 twelve, 6-9 one (REPORTED) |
| the same again after the last changes: all nine, then 6-2 and 6-8 | `77d851ac4`, `082041f6f` | ENG-W6A, ENG-BOTS2 | everybody home, 216 of 216 on the last; five plays of 6-8 were helped once (REPORTED) |
| 6-8 once more with its two last cures, child and kid, Normal | `f4a43dfe4` | DIRECT-68 | 72 of 72 home, 8 hearts lost (REPORTED) |
| the layout lock against 0.10.21 | `db30da2f7`, only drawings since | ENG-W6A | 93 of 102 stages the same, 2,976 of 3,264 builds; only 6-1 to 6-9 differ (REPORTED) |
| draw check, all nine, both shapes, both seas | `1101ee5f4` | ENG-W6A | PASS, 22 of 22; then 6-1, 6-4 and 6-7 again on `d90dd59fb`, PASS (REPORTED); all of it once more in the CI run |
| paint check, 6-1 to 6-9 | World 7's base over `c24db5753` | REL-52 | PASS, no known breach left |
| the store build | `ad9b386a5` | REL-52 | "Store build check passed" (CHECKED) |
| played start to door | `fa286f3ca` | the lead, Matt | [PLAYED: who, which levels, what they said] |

## Play Store §6
| # | Item | Proof |
|---|---|---|
| 1, 2 | Insets; Back on a new screen | clipcheck PASS on `6a5229191`, every menu, both ways up, three kinds of save (CI 51504999277, its log read) [CI: the same in the last run]; no new screen |
| 3, 4 | Nothing sent, nothing loaded from the web | the store build's check, above |
| 5 | Sound stops in the background | 6-1 to 6-9 on the page of `ad9b386a5`: on while he plays, stopped while the app is away, on again after Resume (`play-store/sound22.txt`) (CHECKED) |
| 6 | Leaving, coming back and rotating keep the place | 6-1 to 6-9 at a flag, turned sideways and back, sent away, brought back: place, flag, lives, hearts, score and petals stay in all nine, no page error (`play-store/turned22.txt`) (CHECKED) |
| 7 | No dead ends | the test players above; [PLAYED] |
| 8 | Saves survive | a finished 0.10.21 save (100 stages, 47 finds, 100 trophies) opened on the store build of `ad9b386a5`: World 6 reads 10 of 10 cleared, every find and medal is there, no key lost, no page error (`play-store/oldsave22.txt`) (CHECKED) |

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYN8wYBCXvN3ZxMVwY8
