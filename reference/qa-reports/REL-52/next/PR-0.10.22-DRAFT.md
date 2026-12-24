# Release 0.10.22: out of the gray (World 6, 6-1 to 6-9 made by hand)

**Candidate:** `t-eng-w6a`, [HEAD: the hash that ships; this text was read against `082041f6f71d2774ff6f19977159ef4ebbc911f9`]. Its full candidate run: [CI: run, jobs, tests]. Built on 0.10.21 (PR #98, main `e5ffee51bfb4151fccb9281b3a3a0d6dbf02b432`).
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
- **What's New, 0.10.22:** [WORDS: the lead's yes to the lines in `next/WHATS-NEW-0.10.22.md`, and the version number, which still says 0.10.21]

## What else changes
- **No other level's layout moves.** Against release 0.10.21 every level outside World 6 lays exactly the same, 3,264 builds (REPORTED, ENG-W5T, `aafcbe42cd`; CHECKED, REL-52, on World 7's working base: 93 of 102 stages the same, the
  nine others are 6-1 to 6-9).
- **The General counts every fall now**, hearts and put-backs too, not lives alone. An old save's hearts are added once; nothing is taken away.
- World 6's pink-bell note lies in 6-7 now (it was in 6-2). Whoever has it keeps it. The journal lines and end cards of World 6 are new.
- A card of Dot's that must lie over him goes faint. While she is away from him, her words and her picture stay away too.

## Known, and left for later
- **6-7, two drawings:** thick roots that hang into the pool end in a round stub in open water; as the cellar fills, new blue stands beside old gray on an upright line for a third of a second.
- **6-9 on Easy:** in 360 test plays one child missed the same leap three times and was lifted over. The other 359 got home alone.
- **6-8's brave way** costs the most hearts there: a last cracked branch, 9 of 25 hearts in 72 test plays. The root over it is free.
- **6-2:** a child who trusts the wrong side of a wet root may lose about two hearts on those roots; that number is a guess, not a count.
- **6-9's goal card** has a long title: held sideways, the "Normal" chip goes to a second line.
- **Frame time was read on a machine with no graphics chip.** It can say "no dearer than before", not how a phone feels.
- [OPEN: what ENG-W6A's page still names on the day]

**Speed**, of 4-3, upright / sideways; our bar is 1.2: 6-1 0.80 / 0.92, 6-2 0.63 / 0.87, 6-3 1.05 / 1.02, 6-4 0.98 / 1.04, 6-5 1.10 / 0.93, 6-6 1.01 / 1.03, 6-7 0.93 / 0.96, 6-8 1.13 / 0.96, 6-9 1.09 / 0.99.
(REPORTED: ENG-W6MUD, DIRECT-62, ENG-W6A, ENG-LIGHT; walked before the last small changes. 6-8 upright has little room left.)

## The checks
| Check | On | By | Result |
|---|---|---|---|
| the whole test suite and every gate | [HEAD] | CI | [CI] |
| test players of every kind, both settings, all nine levels | `718559c09`, `1625f809a` | ENG-BOTS2 | 972 of 972 home; 13 plays were helped on the way, 6-8 twelve, 6-9 one (REPORTED) |
| the same again after the flags and ropes moved | `77d851ac4` | ENG-W6A | 1,296 plays with the two runs above, everybody home |
| draw check, all nine, both shapes, both seas | `da4deee8a` | ENG-W6A | PASS, 20 of 20 |
| paint check, 6-1 to 6-9 | World 7's base over `c24db5753` | REL-52 | PASS, no known breach left |
| the store build | `082041f6f` | REL-52 | "Store build check passed" (CHECKED) |
| played start to door | [HEAD] | the lead, Matt | [PLAYED: who, which levels, what they said] |

## Play Store §6
| # | Item | Proof |
|---|---|---|
| 1, 2 | Insets; Back on a new screen | [CI: clipcheck]; no new screen |
| 3, 4 | Nothing sent, nothing loaded from the web | the store build's check, above |
| 5 | Sound stops in the background | [TURN] |
| 6 | Leaving, coming back and rotating keep the place | [TURN: 6-1 to 6-9 at a flag, turned, sent away, brought back] |
| 7 | No dead ends | the test players above; [PLAYED] |
| 8 | Saves survive | [SAVE: a finished 0.10.21 save opened on the store build] |

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYNkzDVWVCfHCwa76yD
