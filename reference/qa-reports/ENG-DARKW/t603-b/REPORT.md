# TAIL-603-b: unit-suite shards 4-6 of 6 on R-165.603's frozen head

Head: 329b16729c2361fa3d7870d1e62187d9c1dae59f (commit; ancestor of origin/t-eng-dark603-wip, checked with merge-base --is-ancestor).
Tree: detached worktree, `npm ci --legacy-peer-deps` exit 0, src/ and tools/ chattr +i (src/game/gen2/proven left writable);
after the runs: still +i, `git status --porcelain` empty, HEAD unchanged.
Command: `npx tsx --test --test-shard=N/6 <the CLAUDE.md suite globs>`, each shard its own background task (at most two at once).

| Shard | tests | pass | fail | todo | cancelled | exit | log |
|---|---|---|---|---|---|---|---|
| 4/6 | 756 | 756 | 0 | 0 | 0 | 0 | shard4.txt |
| 5/6 | 732 | 732 | 0 | 0 | 0 | 0 | shard5.txt |
| 6/6 | 696 | 696 | 0 | 0 | 0 | 0 | shard6.txt |

Total 2184 / 2184 pass. No failing test, so step 3's comparison against t-eng-darkw-wip's freeze f6c18672 was not needed (worktree
made and frozen, not run).
Pushback: none. Unresolved: none. Scope: shards 1-3 are not part of this task.
Lessons applied: frozen tree read-only (LAWS 5, roles rule 7), long runs to files with only the tails read (lean output rule 3).
