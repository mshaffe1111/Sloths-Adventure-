# TAIL-DARKW-b: unit-suite shards 4, 5, 6 of 6 on the frozen head f6c18672
Status: GREEN. 2182 tests, 2182 pass, 0 fail, 0 todo, 0 cancelled, 0 skipped.
Head: f6c18672204c12633c7e3d839dc7510a71321b09 (a commit and an ancestor of origin/t-eng-darkw-wip; checked with git merge-base --is-ancestor).
Tree: `git worktree add --detach ../f f6c18672`, `npm ci --legacy-peer-deps` (exit 0), then frozen: `chattr -R +i src tools`,
`chattr -i src/game/gen2/proven`. After all three runs, `git status --porcelain` was empty and HEAD was still f6c18672.
Command (each shard on its own, in the background, at most two at once):
`npx tsx --test --test-shard=N/6 <the gate-2 glob from CLAUDE.md "Checks">`

| Shard | Tests | Pass | Fail | Todo | Duration | Log |
|---|---|---|---|---|---|---|
| 4/6 | 756 | 756 | 0 | 0 | 744.6 s | shard4.txt |
| 5/6 | 732 | 732 | 0 | 0 | 503.6 s | shard5.txt |
| 6/6 | 694 | 694 | 0 | 0 | 428.7 s | shard6.txt |

Failing tests: none. Step 3 (re-running a failing file on t-eng-w3 dcccd1641) was not needed, so no second worktree was made.
Not covered here: shards 1-3 (TAIL-DARKW-a) and every gate other than gate 2. This run checks the unit tests only.
Lessons applied: D36 (my own worktrees, never a checkout in a shared tree; git status -sb before the commit; ls-remote equal after the push).
Method update: none. Two shards at once on 4 cores took 744 s at the most; shard 6 alone took 429 s.
Turnover note: not rewritten. This was a run-only tail and wrote no code.
