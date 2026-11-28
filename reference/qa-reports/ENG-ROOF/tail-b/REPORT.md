# TAIL-ROOF-b: unit-suite shards 4-6 of 6 on R-165.594's frozen head

- Head: ba8f4b10cf1a4ee3fbd8cf764e79c576bbbeabf7 (a commit, ancestor of origin/t-eng-roof-wip), detached worktree, `npm ci --legacy-peer-deps`
  exit 0, src/ and tools/ frozen with `chattr -R +i` (src/game/gen2/proven left writable); `git status` clean after the runs.
- Command: `npx tsx --test --test-shard=N/6` over the CLAUDE.md suite globs, N = 4, 5, 6, at most two at once, each in the background.

| Shard | tests | pass | fail | todo | duration | log |
|---|---|---|---|---|---|---|
| 4/6 | 685 | 685 | 0 | 0 | 482 s | shard4.txt |
| 5/6 | 725 | 725 | 0 | 0 | 475 s | shard5.txt |
| 6/6 | 621 | 619 | 0 | 2 | 840 s | shard6.txt |

- Reds: none. No second worktree on t-eng-w3 4f49571e0 was needed (step 3 runs only on a red).
- The two todos in shard 6 are the existing marked ones, not failures:
  - `R-165.312: raw seed 1 keeps the roost boa on its roost (flag placer)` (TODO R-165.312)
  - `4-3 in the real engine: everything picked up, the shrine reached, nowhere he is stranded` (TODO: the boulder fixer)
- Every log ends in `EXIT 0`.
- Scope: shards 1-3 are not part of this tail (tail-a). No other gate was run. This branch adds only these four files.
- Pushback: none. Unresolved: none.
- Method update: none. Shard 6 took 840 s, the slowest of the three; start it first next time.
