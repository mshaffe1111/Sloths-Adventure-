# TAIL-SLIDE-b: gate tail on R-165.580's frozen head (t-eng-slide 44e0bbbdb, bot change tools/inspect/firsttimer.ts)
Engine, attempt 1. This run wrote no code. Worktree `../f` was detached at 44e0bbbdb, `npm ci --legacy-peer-deps` was run there, and src/ and tools/ were frozen with `chattr +i` (proven/ left writable).

| Run | Command | tests | pass | fail | todo | exit | log |
|---|---|---|---|---|---|---|---|
| Shard 4/6 | `npx tsx --test --test-shard=4/6 <suite glob>` | 685 | 685 | 0 | 0 | 0 | shard4.txt |
| Shard 5/6 | `npx tsx --test --test-shard=5/6 <suite glob>` | 725 | 725 | 0 | 0 | 0 | shard5.txt |
| Shard 6/6 | `npx tsx --test --test-shard=6/6 <suite glob>` | 621 | 619 | 0 | 2 | 0 | shard6.txt |
| CI tool line | gates.yml `rolled` job line 157 (39 files, firsttimer.test.ts among them), run as written | 355 | 354 | 0 | 1 | 0 | toolline.txt |
| tierBots | `npx tsx --test tools/inspect/tierBots.test.ts` | 9 | 9 | 0 | 0 | 0 | tierbots.txt |

The three todos were already on the books before this head (they are marked TODO in the test source; none is new):
- shard 6 #308: R-165.312, the flag placer (the roost boa on raw seed 1).
- shard 6 #566: 4-3 in the real engine, the boulder fixer (the wall check has no bottom).
- tool line #170: chase bots, CHILD on Normal reaches the fork on 1 of 3 seeds (ENG-B4).

No run failed, so no single-file check against t-eng-w3 4f49571e0 was needed. That worktree (`../w3`) was set up and frozen but never used.
tierBots: all 200 calibration runs replay exactly and the tier bots still match on 1-1, so the bot change did not move 1-1.
Durations: shards 678 / 683 / 949 s, tool line 679 s, tierBots 269 s. Up to three runs went at once on 4 cores.
Scope: shards 1-3 and the other gates belong to another tail and were not run here. LESSONS.md was not read in full: the brief said to skip everything but README, LAWS and gates.md.
