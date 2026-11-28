# TAIL-603-a: unit suite shards 1-3 of 6 on R-165.603's frozen head 329b1672

Head: 329b1672 (commit; ancestor of origin/t-eng-dark603-wip, checked with `git merge-base --is-ancestor`). Worktree ../f, detached,
`npm ci --legacy-peer-deps` exit 0, then `chattr -R +i src tools` with `src/game/gen2/proven` left writable. No code written.
Command (gates.md row 2), each shard its own background run, at most two at once (shards 1+2, then 3 when 2 ended):
`npx tsx --test --test-shard=N/6 src/audio/*.test.ts src/game/*.test.ts src/components/*.test.ts src/components/**/*.test.ts src/game/gen2/*.test.ts src/game/gen2/worlds/*.test.ts src/game/art/*.test.ts`

| Shard | tests | pass | fail | todo | exit | log |
|---|---|---|---|---|---|---|
| 1/6 | 680 | 678 | 0 | 2 | 0 | shard1.txt |
| 2/6 | 703 | 702 | 0 | 1 | 0 | shard2.txt |
| 3/6 | 642 | 642 | 0 | 0 | 0 | shard3.txt |

Todo tests (marked `# TODO` in the code, already known; not counted as fail):
- s1 #367 R-165.312: raw seed 1 keeps the roost boa on its roost (flag placer), w1Arc19.test.ts:191
- s1 #625 4-3 in the real engine: everything picked up, the shrine reached, nowhere he is stranded (boulder wall check)
- s2 #665 walking along the floor under a boulder never moves it, and it is no wall down there (boulder wall check)

No red, so no file needed the cross-check on t-eng-darkw-wip's freeze f6c18672 (that worktree was made and frozen, never run).
Shards 4-6 are not in this tail. Lessons applied: D59 (no stop with a run in the background), GATE-FLAKE (two at once at most).
