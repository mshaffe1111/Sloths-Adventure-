# Release 0.10.20: her tower, and the orchids, done properly (4-9 rebuilt; 5-1 to 5-4 repaired)

**Candidate:** `release-0.10.20`, NOT FROZEN YET: the frozen head and its full candidate run go here. Built on 0.10.19 (PR #96, main `88d80496dd59e30cd42f8ec00318cedcddba80fa`).
**Merging:** please use **"Create a merge commit"** (the other two buttons would stop the live site from publishing).

## What a player gets
- **4-9, Nothing Climbs My Cliffs: the tower looks like one place.** It is round, its ledges run all the way around it, and each ring has a face of
  its own: moss, flowers, broken rooms, banners, barred windows, her nest. Every way up is a braided vine ladder with red rungs. What stops him is a wall
  of the tower's own stone standing on the ledge. The fern bridges are as long as their gaps, and the last door sits in the wall.
- **5-1 and 5-2: the light and the mist.** The drops go down into mist, and the evening comes in slowly.
- **5-2: the chairs are carved chairs**, in a dining room. An armchair he stands on no longer sinks under him (it did on 0.10.19 too).
- **5-3: the feast is baked again**: jellies, cookies and cake on laid tables, in three cloths.
- **5-4: his next leaf has a gold rim and a soft gold light**, the web he is at is lit, and the boughs hang by silk.
- **5-1 to 5-4: a flag he has not reached glows with a plain gold rim**, as in every other world; on 0.10.19 it had a dark hole in the middle.
- **World 5's ground**: the rock beside the pits goes over softly into the earth.
- **What's New, 0.10.20, "Her tower, and the orchids, done properly"** (the lead's words): "Her tower is round now, and the ledges go all the way
  around it." / "On her tower I can see where to climb next." / "5-1: the drops go down into mist, and the evening comes in slowly." / "5-2: the chairs
  are proper carved chairs. Still creepy." / "5-3: jellies, cookies and cake, all baked again." / "5-4: my next leaf glows gold." / "5-1 and 5-2 run
  smoother."

## What else changes
- **No other level's layout moves.** The layout lock, 3,264 builds against 0.10.19: 99 of 102 stages identical. The three that differ:
  - 4-9: 18 ledges moved an edge. Eleven are longer behind a wall he cannot pass. Seven are 70 px longer at the top of a ladder, so he can step off to the left too. No gap, jump, ladder or timer changed.
  - 5-4: which floors are lit or hang by silk, one lump of earth that is now two mossy stumps. No floor moved.
  - 5-3: a drawing mark on its 20 cookies, so a breaking cookie throws its own crumbs and no brown earth. No position, size, type or count differs on any of the 16 layouts, both settings.
- **In every world** the ground just off the screen is painted a little at a time as he runs, and a stage's first earth is painted under its title card.

## Known, and left for later
Frame times are a software renderer's, with no phone behind them: read one side against the other, never the milliseconds alone. Whole walks, full picture size, live and new in turns (`tools/perf/pairwalk.mjs`).
- **Over our bar of 1.2 times 4-3's middle frame:** 5-4 at 1.52 upright and 1.29 sideways, 5-1 upright at 1.27, 5-3 upright at 1.22. Against 0.10.19: 5-1 is
  3 to 4% faster at the middle, 5-3 is 3 to 6% slower and 5-4 is 3 to 9% slower; 5-1, 5-2 and 5-4 have a clearly lower p95, 5-3 the same.
- **4-9 upright is over the bar and slower than 0.10.19's:** 1.32 times 4-3's middle frame (29.8 ms against 22.5; 19.0 on 0.10.19), p95 1.07 times;
  929 of its 3,689 frames over 33 ms (0.10.19: 40), 32 over 50 ms (0.10.19: 2). (Measured by ENG-SPIREFOOT on its own cut, REPORTED; this lane's walk on the candidate goes beside it.)
- **4-9's far cloud:** nothing is drawn under its solid part any more; 12 of 241 million pixels differ, by 1 of 255, inside the cloud: no difference a person can see. (REPORTED by ENG-SPIREFOOT, accepted by the lead.)
- **Single slow frames, over 85 ms, are still there in 5-1 and 5-2**, one each at the same places as on 0.10.19: 5-1 upright near x 24,500 (the longest), 1,720 and 2,100, sideways at 1,355, 1,754 and 31,670; 5-2 at 2,152 upright and 1,753 sideways. Their cause is not found.

## Merged into this branch
- ENG-W5E `f0c7c1936af189a595b405e5384be6ddd3c9670f` (with ENG-LIGHT's light and mist), ENG-SPIREFOOT `aac81adbc6ee79581d049d29a62e3939037aa78f` (one clash, an import line, both names kept),
  ENG-STEPFOOT `5881719cb0a7f4ebf9a8906677d94d52b683d898` and `5109c5df7a6bb2037b5a0097d86d08414afe9501`, ENG-W5D `2e2493dc2eddcead30631e7397d20510aa1485c4` `b43dfa2ae161fdac002edc1e2ef851165da71c71` (the armchair)
  and `46e91ba5b6a53b2c485e8c7242a83bc9876647f4` (floorsee, a tool), ENG-W5E `e2f01183a27e82c5639c5b1e9c963613d6713ea3` (World 5's light laid once, not stretched every frame),
  ENG-SPIREFOOT `dfdd7742c1aa9899e382d0da7659143222f3202d` (the far cloud).
- Picked: ENG-SPIREFOOT `893164eb2595884e3abbbb7270786eb4ae918f6f` (the buttress picture and one value).
- Mine: one drawing of the silk (protoArt.ts uses hungSilk.ts), two descriptions put right, the unlit flag's glow with its test,
  the version and the words, the walk tool.

## The checks
To be filled from the candidate's run.

`tools/perf/floorsee.mjs` (can every floor be seen where he stands?) is new and is NOT in CI yet: it is run by hand on 4-9 and 5-1 to 5-4, both settings, both shapes.

## Play Store §6
To be filled on the frozen head.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01FhBbYNkzDVWVCfHCwa76yD
