# TAIL-DARKW-a: unit-suite shards 1-3 of 6 on the frozen head f6c18672 (ENG-DARKW, R-165.598)
Head f6c18672204c12633c7e3d839dc7510a71321b09, a commit and an ancestor of origin/t-eng-darkw-wip (equal to its tip at fetch).
Worktree ../f detached there, `npm ci --legacy-peer-deps` exit 0, src/ and tools/ chattr +i (src/game/gen2/proven writable); git status clean.
Command: CLAUDE.md suite glob with `--test-shard=N/6`, each its own background run, at most two at once, logs here (shardN.txt).

| Shard | tests | pass | fail | todo | duration | exit |
|---|---|---|---|---|---|---|
| 1/6 | 680 | 678 | 0 | 2 | 921 s | 0 |
| 2/6 | 703 | 702 | 0 | 1 | 514 s | 0 |
| 3/6 | 642 | 642 | 0 | 0 | 377 s | 0 |

Failing tests: none. The 3 todos are the known engine todos (TAP `# TODO`, not fails):
- shard 1 #367 R-165.312 roost boa flag placer; #625 4-3 shrine reach (the boulder wall check)
- shard 2 #665 walking under a boulder never moves it (the boulder wall check)
No red, so no comparison run on t-eng-w3 dcccd1641 was needed (its frozen worktree ../w3 was made, unused).
Pushback: none. Unresolved: shards 4-6 are not in this packet (tail-b). Code written: none.
Lessons applied: LAWS 5 (every shard ran in full, nothing skipped), roles README rule 7 (hashes pasted from git, push proven by ls-remote).
Times: started 2:54 PM ET; all three shards ended by 3:10 PM ET.
