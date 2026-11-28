# TAIL-ROOF-a: unit-suite shards 1-3 of 6 on R-165.594's frozen head

- Head: ba8f4b10cf1a4ee3fbd8cf764e79c576bbbeabf7 (ENG-ROOF tower fix), checked as a commit and an ancestor of origin/t-eng-roof-wip.
- Tree: detached worktree, `npm ci --legacy-peer-deps`, `chattr -R +i src tools` (proven/ left writable); `git status` clean after.
- Command: `npx tsx --test --test-shard=N/6` + the suite glob (gates.md row 2), each shard its own background run, at most two at once.

| Shard | tests | pass | fail | todo | exit | log |
|---|---|---|---|---|---|---|
| 1/6 | 758 | 757 | 0 | 1 | 0 | shard1.txt |
| 2/6 | 659 | 659 | 0 | 0 | 0 | shard2.txt |
| 3/6 | 749 | 749 | 0 | 0 | 0 | shard3.txt |

- Reds: none, so no t-eng-w3 4f49571e0 comparison was needed (step 3 only asks for it on a red).
- The one todo (shard 1, ok 720) is the known boulder wall-check todo ("walking along the floor under a boulder never moves it");
  it is marked TODO in the test itself, not a failure.
- Not run here: shards 4-6 (another tail's job) and every other gate in gates.md; this tail covers only shards 1-3.
- Code written: none. The frozen tree was not edited.
- Lessons applied: every gate runs to its end in the background, and only its own last lines are reported (gates.md "Checks
  before reporting"; LAWS 3 and 5).
