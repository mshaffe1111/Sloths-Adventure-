# The held thumb (845372254) and the hands that play World 7 (ENG-BOTS2, 12-24 evening). CHECKED

Before = bcaac3325 (frozen World 7), after = 845372254 (DIRECT-59's cure on it). All ten levels, both settings, quick and
typical hand, 3 seeds each (`raw/put-backs.txt`): nine levels play as before (no put-back happens in them).

**7-9 no longer ends: 0 of 12 plays, 12 of 12 before.** The hand stands in the doorway of the last room for good.

Why: 7-9's doors set him down with `host.setBack` (hallPiece.ts `rest`), which goes through `softFall`, so the engine
takes a walk through a door for a put-back. A thumb held through the door is then an old push.
It is a player's matter too, not only a hand's. The same push kept for 1.5 s after a door (`raw/door.mts.txt`):
before, he goes on 276 to 322 px in every hall; after, 0 px in hall 2 (the play ends there).

Other callers of `setBack` / `lanternSetBack` I read: basketPiece, gaitPiece's knock, strokePiece's fall, 8-4's fall, the
moss valley, the priced ledge: all real set-backs. Only `rest` in hallPiece is a walk (its `missed` is a real fall).

# The second hash, bdf2b6850 (held-thumb-bots): the doors, the bots' lift, the 200 runs. CHECKED, against bcaac3325

**The doors: cured.** 7-9: 12 of 12 again. One push kept through a door: 276 to 322 px on in every hall, as before. All
120 plays of World 7 (ten levels, both settings, two hands, 3 seeds) end well.

**The bots' lift (`pushAgain`): right.** One place, every pad goes through it, its own count, both ways back. A planned jump
never lost its direction in the lift (0 times in the expert's 40 runs).

**The 200 recorded runs of 1-1.** My base run equals the committed 200, all fields. 31 of 200 move (74 have a put-back), and each of them
parts AFTER its first put-back, 0.37 s after it at the soonest; none before.

| | moved | put-backs before, after | rescues | verdict |
|---|---|---|---|---|
| child Normal | 13 | 119, 119 | 2, 2 | every check as before |
| child Easy | 1 | 6, 6 | 0, 0 | every check as before |
| middle Normal | 9 | 23, 21 | 0, 0 | every check as before |
| middle Easy | 2 | 7, 7 | 0, 0 | every check as before |
| expert Normal | 6 | 18, 25 | 0, 0 | **put-backs a run 0.63, bound 0.5: passed before, FAILS now** |

**The expert: a lucky draw before, not a fault in the lift.** The seven more come from three layouts (3, 12, 38). With his lift the
new game plays the 11 layouts that have a put-back exactly as the OLD game does with its pause at 0.38 s in place of 0.35. Shifting only that pause in
the old game (`raw/shifted-pause.txt`), his 40 runs give 16, 19, 29, 29, 18 (as shipped), 25, 22, 21, 19, 22, 19, 36 put-backs:
the middle is 21.5, the bound is 20. So his verdict hung on a frame before, too. The real weakness is older: put back at a
double jump, he misses the same one again, up to 13 times in one run (layout 38 with 0.60 s); the testers' experts have 0.2 put-backs a run.

**One test is red: hall.test.ts, "nobody is left behind", Easy** (green on bcaac3325). Not the game: the test's player holds one
push through a put-back. With a lift there (`hall-test-lifts.patch`, one line) the file is green.
