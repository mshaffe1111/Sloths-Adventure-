# TAIL-R6-a: unit-suite shards 1-3 of 6 on release 0.10.5's frozen head

- Head: 97412bf96a79f8570d139578e0ba98afbcaae82c (origin/release-0.10.5, checked by git rev-parse before the run)
- Tree: detached worktree, src/ and tools/ chattr +i (src/game/gen2/proven left writable); git status clean after all 3 runs
- Command (gates.md row 2): npx tsx --test --test-shard=N/6 <the 7 suite globs>, N = 1, 2, 3; shards 1+2 side by side, 3 after 2
- Written: Sat 11/28 3:46 PM ET (pasted from date)

| Shard | Tests | Pass | Fail | Todo | Cancelled | Duration | Exit | Log |
|---|---|---|---|---|---|---|---|---|
| 1/6 | 768 | 768 | 0 | 0 | 0 | 968 s | 0 | shard-1of6.txt |
| 2/6 | 669 | 669 | 0 | 0 | 0 | 830 s | 0 | shard-2of6.txt |
| 3/6 | 659 | 659 | 0 | 0 | 0 | 943 s | 0 | shard-3of6.txt |

Total: 2,096 tests, 2,096 pass, 0 fail, 0 todo, 0 skipped.
Failing tests: none, so no main (49fdc8cb6) comparison was needed (its worktree was made but not installed or run).
Method used: reference/methods/gates.md row 2 (6 shards side by side). Lessons applied: D36 (own worktree, ls-remote after push), D30 (time from date).
Method update: none proposed.
