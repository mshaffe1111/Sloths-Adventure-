# TAIL-DH-a: unit shards 1, 2 and 3 of 6 on the frozen head 4c7712a9d (2026-11-28)

**Head:** 4c7712a9d645412f1efd024a5d2e82dc6592b7a8, a detached worktree at ../f. `npm ci --legacy-peer-deps` exited 0.
The tree was frozen with `chattr -R +i src tools` (except src/game/gen2/proven) for the whole run, then unfrozen afterwards.
**Command:** `npx tsx --test --test-shard=N/6` plus the CLAUDE.md unit globs. The three shards ran side by side in the background.
Each shard has its own log here (shardN.log).

| Shard | # tests | # pass | # fail | # cancelled | # skipped | # todo | duration_ms | EXIT |
|---|---|---|---|---|---|---|---|---|
| 1/6 | 730 | 730 | 0 | 0 | 0 | 0 | 1131360 | 0 |
| 2/6 | 702 | 701 | 0 | 0 | 0 | 1 | 1002569 | 0 |
| 3/6 | 661 | 660 | 0 | 0 | 0 | 1 | 1517155 | 0 |

**Fails:** none, so step 3 (re-running each failing file on 4c7712a9d and on 9c01b3cc) was not needed. No 9c01b3cc worktree was built.
**Todos** (they are counted under # todo, not # fail; each is marked in code with its R-id or job):
- src/game/gen2/worlds/w1Arc19.test.ts:191: "R-165.312: raw seed 1 keeps the roost boa on its roost (flag placer)". Fails as a todo with
  "raw seed 1 normal: the roost's boa 13300 in its roost's reach".
- src/game/w4RealReach.test.ts:26: "4-3 in the real engine: everything picked up...". Todo: the engine's wall check has no bottom (the boulder fixer).

**Scope:** this covers shards 1-3 only. Shards 4-6, the D168 set, the CI tool line and tierBots belong to other members.
**Note:** origin/t-eng-dark597-land has moved on to efa949df (a WIP safe-keeping commit). These counts are for 4c7712a9d only.
**Lessons applied:** no claim without its counts line (CI #93). Read the logs' # lines, not the run's exit. Nothing is left running.
