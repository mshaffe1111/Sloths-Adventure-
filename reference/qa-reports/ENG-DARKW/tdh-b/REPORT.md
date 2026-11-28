# TAIL-DH-b: unit shards 4 5 6 of 6 on the frozen 4c7712a9d (11-28)

Head: 4c7712a9d645412f1efd024a5d2e82dc6592b7a8 (t-eng-dark597-land, R-165.601 + R-165.597 merged onto t-eng-w3 9c01b3cc), detached
worktree ../f, `npm ci --legacy-peer-deps` exit 0, lockfile unchanged; frozen with `chattr -R +i src tools`, proven/ left writable.
Command per shard: `npx tsx --test --test-shard=N/6` over the CLAUDE.md unit globs. Logs here: shard4.log, shard5.log, shard6.log.

| Shard | # tests | # pass | # fail | # cancelled | # skipped | # todo | EXIT | duration |
|---|---|---|---|---|---|---|---|---|
| 4/6 | 671 | 670 | 0 | 0 | 0 | 1 | 0 | 1197 s |
| 5/6 | 667 | 667 | 0 | 0 | 0 | 0 | 0 | 1010 s |
| 6/6 | 801 | 801 | 0 | 0 | 0 | 0 | 0 | 1203 s |
| sum | 2139 | 2138 | 0 | 0 | 0 | 1 | | |

Todo (shard 4, log line 3816): src/game/w4Runtime.test.ts:392 "walking along the floor under a boulder never moves it, and it is no
wall down there" (todo: the wall check has no bottom, so a 50+ tall block is a wall all the way down (4-3, 4-8); left for the boulder fixer).
Fails: none, so step 3 (re-running each failing file alone on this head and on 9c01b3cc) had nothing to run, and no 9c01b3cc worktree was built.
After the runs: worktree unfrozen (`chattr -R -i`), no task left running. No product code or test changed.
Lessons applied: a long run goes in a tracked background task, never a shell `&` or wait loop; no session stops with a job running;
every claim carries its counts line.
