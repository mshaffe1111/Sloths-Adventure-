# TAIL-ROOFA-a: unit-suite shards 1-3 of 6 on the tower fix (A)'s frozen head
Status: GREEN. Head 74824212358a3f583fc010efda9ef1ff9344cc0e (equals origin/t-eng-roof-wip-b's tip, a commit, `merge-base --is-ancestor` true).
Tree: `git worktree add --detach ../f 74824212`, `npm ci --legacy-peer-deps` (exit 0), `chattr -R +i src tools`, `chattr -i src/game/gen2/proven`.
After all three runs: `git status --porcelain` empty, src and tools still immutable. No code written.

| Shard | tests | pass | fail | todo | exit | log |
|---|---|---|---|---|---|---|
| 1/6 | 760 | 759 | 0 | 1 | 0 | shard1of6.txt |
| 2/6 | 662 | 662 | 0 | 0 | 0 | shard2of6.txt |
| 3/6 | 749 | 749 | 0 | 0 | 0 | shard3of6.txt |

The one todo (shard 1, ok 722): "walking along the floor under a boulder never moves it" is the existing marked TODO for the boulder
fixer (the engine's wall check has no bottom; 4-3, 4-8). It was already in the tree; this run did not add it.
No reds, so the t-eng-w3 ae212a7f comparison (a second frozen tree was ready at ../w3) was not run: nothing to compare.
Command: `npx tsx --test --test-shard=N/6 <the CLAUDE.md suite globs>`, each run in the background, at most two at once.
Not covered: shards 4-6 (another tail), and every other gate (out of scope for this packet).
Lessons applied: LAWS 3 and 5 (head and ancestry checked in git first; every shard run whole, none skipped); roles rule 7 (own worktree, pushed = ls-remote).
Method update: none. gates.md row 2's 6-shard split ran 3 shards at 8.5-9.6 min each, two at a time, on 4 cores.
