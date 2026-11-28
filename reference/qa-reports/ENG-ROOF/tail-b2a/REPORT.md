# TAIL-ROOFB-a: unit-suite shards 1-3 of 6 on ae212a7f (tower fix part b: a catch beside a bounce's throw)
Head: ae212a7f0622e5eb7c583f60487e7ac4fdd8704b, a commit and an ancestor of origin/t-eng-roof-wip-b (checked with merge-base --is-ancestor).
Frozen worktree: `git worktree add --detach ../f ae212a7f`, `npm ci --legacy-peer-deps` (exit 0), `chattr -R +i src tools`, with only
src/game/gen2/proven left writable. After the runs, HEAD was still ae212a7f, `git status --porcelain` was empty and src was still +i.
Command: `npx tsx --test --test-shard=N/6 <gates.md row 2 globs>`; each shard was its own background run, at most two at once (2 beside 1, then 3 after 1 ended).

| Shard | tests | pass | fail | todo | exit | log |
|---|---|---|---|---|---|---|
| 1/6 | 760 | 759 | 0 | 1 | 0 | shard-1of6.txt |
| 2/6 | 661 | 661 | 0 | 0 | 0 | shard-2of6.txt |
| 3/6 | 749 | 749 | 0 | 0 | 0 | shard-3of6.txt |
| sum | 2170 | 2169 | 0 | 1 | | |

The todo (shard 1, ok 722) was already marked todo on this head; it is not new: "walking along the floor under a boulder never moves
it" (the engine's wall check has no bottom; it belongs to the boulder fixer). cancelled 0 and skipped 0 on every shard.
Red check against t-eng-w3 dcccd1641: not needed, since no file failed. A second frozen worktree was prepared (same lockfile, shared node_modules) and not used.
Not covered here: shards 4-6 of 6 and every other gate (another tail's job).
Lessons applied: D36 (own worktrees, never a checkout in the shared tree; status -sb before the commit; ls-remote after the push);
GATE-FLAKE (at most two shards at once, so load does not decide a verdict).
