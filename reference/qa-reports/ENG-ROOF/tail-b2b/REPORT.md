# TAIL-ROOFB-b: unit-suite shards 4-6 of 6 on ae212a7f (tower fix part b)

Candidate: ae212a7f0622e5eb7c583f60487e7ac4fdd8704b, a commit and an ancestor of origin/t-eng-roof-wip-b (checked by `git merge-base --is-ancestor`).
Tree: detached worktree, `npm ci --legacy-peer-deps` (exit 0), frozen with `chattr -R +i src tools` and src/game/gen2/proven left writable.
The tree was unchanged after all three runs (`git status --porcelain` empty, HEAD still ae212a7f). Node v22.23.5, tsx v4.23.15, 4 cores.
Command: `npx tsx --test --test-shard=N/6 <the gate 2 glob>`. Shards 4 and 5 ran side by side, then shard 6 ran with nothing beside it.

| Shard | tests | pass | fail | todo | exit | duration | log |
|---|---|---|---|---|---|---|---|
| 4/6 | 685 | 685 | 0 | 0 | 0 | 414 s | shard4.txt |
| 5/6 | 725 | 725 | 0 | 0 | 0 | 404 s | shard5.txt |
| 6/6 | 621 | 619 | 0 | 2 | 0 | 722 s | shard6.txt |

Shards 4-6 total: 2031 tests, 2029 pass, 0 fail, 2 todo.

The two todos are marked `# TODO` in the code. Each is tied to a roadmap item, and neither is a failure:
- `R-165.312: raw seed 1 keeps the roost boa on its roost (flag placer)` (R-165.312, the flag placer).
- `4-3 in the real engine: everything picked up, the shrine reached, nowhere he is stranded` (the engine's wall check has no bottom).

No red, so step 3's check against t-eng-w3 dcccd1641 was not needed and was not run.
This covers shards 4, 5 and 6 only. Shards 1, 2 and 3 are not covered here.
