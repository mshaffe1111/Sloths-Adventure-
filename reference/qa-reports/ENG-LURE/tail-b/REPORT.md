# TAIL-LURE-b: unit-suite shards 4-6 of 6 on b03cb2c64 (Engine, gate tail, no code)

1. **Done-items (4/4):**
   - b03cb2c64 is a commit and an ancestor of origin/t-eng-lure-wip-f (tip 84792385c); `git merge-base --is-ancestor` exit 0.
   - It was frozen in a detached worktree (`npm ci --legacy-peer-deps`, `chattr -R +i src tools`, with only `src/game/gen2/proven` left writable). `git status` there was empty after all three runs.
   - The suite ran with `--test-shard=N/6` (CLAUDE.md glob), each shard its own background run, never more than two at once:

| Shard | tests | pass | fail | todo | cancelled | duration |
|---|---|---|---|---|---|---|
| 4/6 | 620 | 620 | 0 | 0 | 0 | 640 s |
| 5/6 | 827 | 827 | 0 | 0 | 0 | 634 s |
| 6/6 | 667 | 667 | 0 | 0 | 0 | 557 s |

   - No shard went red, so no file needed the cross-check on t-eng-w3 dcccd1641. That tree was frozen and ready but not run.
   - Logs: shard4.txt, shard5.txt and shard6.txt in this folder (full TAP).
2. **Polish check:** n/a (gate tail, no screens).
3. **Pushback:** none.
4. **Suggestions:** none.
5. **Unresolved:** shards 1-3 are not in this task.
6. **Method update:** none. The 6-shard, two-at-a-time background run took about 21 minutes for three shards here.
7. **Turnover note:** not touched. This task changed no engine state (a gate tail only).
