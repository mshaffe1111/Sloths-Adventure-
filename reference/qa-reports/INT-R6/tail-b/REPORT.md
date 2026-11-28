# TAIL-R6-b: unit-suite shards 4, 5, 6 of 6 on release 0.10.5's frozen head (Engine, 2026-11-28)

Head: 97412bf96 (origin/release-0.10.5 checked equal before the run). The tree was a detached worktree with
`chattr -R +i src tools` (only src/game/gen2/proven left writable), installed with `npm ci --legacy-peer-deps`.
Command, per shard N: `npx tsx --test --test-shard=N/6` plus the seven suite globs (gates.md row 2). Each shard ran in the background, at most two at once.

| Shard | tests | pass | fail | todo | cancelled | duration | log |
|---|---|---|---|---|---|---|---|
| 4/6 | 778 | 777 | 0 | 1 | 0 | 843 s | shard4.txt |
| 5/6 | 733 | 732 | 0 | 1 | 0 | 913 s | shard5.txt |
| 6/6 | 664 | 663 | 0 | 1 | 0 | 582 s | shard6.txt |

Failing tests: none. So there was nothing to re-run on main 49fdc8cb6. That worktree was built and frozen but never needed.
The todos are known and marked as todo in the code (they do not count as fails):
- shard 4, test 723: "4-3 in the real engine: everything picked up..." (the boulder wall check has no bottom).
- shard 5, test 695: "walking along the floor under a boulder never moves it..." (the same wall-check todo).
- shard 6, test 308: "R-165.312: raw seed 1 keeps the roost boa on its roost (flag placer)" (an engine job after release 1).

Verdict: shards 4-6 are GREEN on 97412bf96. Shards 1-3 are tail-a's. This branch is off 97412bf96 and adds only this folder.
Release-0.10.5 is untouched. No code was written and the frozen tree was never edited.
