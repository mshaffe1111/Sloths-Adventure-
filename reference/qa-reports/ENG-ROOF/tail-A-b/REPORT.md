# TAIL-ROOFA-b: unit-suite shards 4-6 of 6 on (A)'s frozen head 74824212

Head: 74824212358a3f583fc010efda9ef1ff9344cc0e, a commit and the tip of origin/t-eng-roof-wip-b (ancestor check passed).
Tree: detached worktree, `npm ci --legacy-peer-deps`, then `chattr -R +i src tools`, `chattr -i src/game/gen2/proven`.
After the runs `git status --porcelain` was empty and HEAD still 74824212. No code written.
Command: `npx tsx --test --test-shard=N/6` over the CLAUDE.md suite glob, each shard its own background run.

| Shard | Tests | Pass | Fail | Todo | Log |
|---|---|---|---|---|---|
| 4/6 | 685 | 685 | 0 | 0 | shard4.txt |
| 5/6 | 725 | 725 | 0 | 0 | shard5.txt |
| 6/6 | 621 | 619 | 0 | 2 | shard6.txt |

Todo (pre-existing markers, not failures): R-165.312 roost boa flag placer (test 308); 4-3 real-engine walk, wall check with no
bottom (test 566).
Reds: none, so the ae212a7f (t-eng-w3) cross-check was not needed (a second frozen worktree was built for it and not used).
Shards 1-3 are not part of this tail.
Pushback: none. Unresolved: none.
