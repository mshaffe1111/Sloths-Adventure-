# TAIL-LURE-a: unit-suite shards 1-3 of 6 on the LURE head (11/28 3:00 PM ET)
Head: b03cb2c64d8e8c21e67db64ad2f5641f4fc55608 (ENG-LURE box 6), a commit and an ancestor of origin/t-eng-lure-wip-f (checked).
Tree: detached worktree, `npm ci --legacy-peer-deps`, src/ and tools/ frozen with `chattr -R +i` (only src/game/gen2/proven left
writable for seedListChunk.test). After the runs, `git status --porcelain` was empty and HEAD was still b03cb2c64. No code written.
Command (gates.md row 2, sharded as CI shards it): `npx tsx --test --test-shard=N/6 <the seven suite globs>`, N = 1, 2, 3, each its
own background run, at most two at once (1 and 2 together, then 3 beside 2). Node v22.23.5.

| Shard | tests | pass | fail | todo | exit | log |
|---|---|---|---|---|---|---|
| 1/6 | 759 | 758 | 0 | 1 | 0 | shard-1-of-6.txt |
| 2/6 | 678 | 677 | 0 | 1 | 0 | shard-2-of-6.txt |
| 3/6 | 663 | 662 | 0 | 1 | 0 | shard-3-of-6.txt |

Todos (marked TODO in the code already, not failures):
- 1/6: R-165.312 "raw seed 1 keeps the roost boa on its roost (flag placer)".
- 2/6: "4-3 in the real engine: everything picked up, the shrine reached, nowhere he is stranded" (the boulder fixer).
- 3/6: "walking along the floor under a boulder never moves it, and it is no wall down there" (the boulder fixer).

Reds: none, so step 3's cross-check against t-eng-w3 dcccd1641 was not needed and not run.
Not covered here: shards 4-6 (the other tail) and every other gate.
Lessons applied: D36 (own worktree, ls-remote after the push), D59 (no run left in the background at the report), D30 (time from `date`).
