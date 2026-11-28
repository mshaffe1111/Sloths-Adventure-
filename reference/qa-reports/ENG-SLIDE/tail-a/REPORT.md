# ENG-SLIDE tail-a (R-165.580): unit-suite shards 1-3 of 6 on the frozen head

Stamped Sat 11-28 1:29 PM ET (`TZ=America/New_York date`). Gate tail only: no code written, the frozen tree never edited.
- Head: `git rev-parse origin/t-eng-slide` = 44e0bbbdbdb375faa787686d4248ec5c71242a76 (matches the packet's 44e0bbbdb).
- Tree: `git worktree add --detach ../f 44e0bbbdb`, `npm ci --legacy-peer-deps` exit 0, then `chattr -R +i src tools` with
  `src/game/gen2/proven` writable (a `touch src/x` was refused: frozen).
- Command (gates.md row 2, sharded): `npx tsx --test --test-shard=N/6 <the seven suite globs>`, each its own background run, two at once.

| Shard | tests | pass | fail | todo | cancelled | duration | exit | log |
|---|---|---|---|---|---|---|---|---|
| 1/6 | 760 | 759 | 0 | 1 | 0 | 654.9 s | 0 | shard1.txt |
| 2/6 | 658 | 658 | 0 | 0 | 0 | 723.5 s | 0 | shard2.txt |
| 3/6 | 749 | 749 | 0 | 0 | 0 | 658.9 s | 0 | shard3.txt |

- Reds: none (`grep -c "not ok"` = 0 in all three logs), so there was no single test file to re-run on t-eng-w3 4f49571e0.
- The one todo (shard 1, ok 722): "walking along the floor under a boulder never moves it..." with its standing TODO (the wall check
  has no bottom, 4-3/4-8, for the boulder fixer). It is marked todo in the code, not a new red.
- Not covered here: shards 4-6 (not in this packet), and every other gate (tsc, build, perf gates, CI tool line, tierBots).
- Reading: the packet scoped it to roles/README.md, LAWS.md and gates.md; LESSONS.md was not read (packet: "skip the rest").
