# TAIL-29: 2-9's gates on frozen a2d3a384b (src 496271e74), in parallel with BUILD-29-r

Frozen tree: `git worktree add --detach /home/user/wt-tail a2d3a384b`; `npm ci --legacy-peer-deps` (tracked background, EXIT 0);
art branches fetched as deploy.yml does; `chattr -R +i src tools; chattr -i src/game/gen2/proven`. Proof: `echo x > src/zz` and
`echo x > tools/zz` both "Operation not permitted"; a write in src/game/gen2/proven succeeded (and was removed).
deploy.yml:38 and gates.yml:157 on the frozen tree are byte-identical to the copies on ffed6234f (diffed).
Lists (`npx tsx tools/engine/registrycheck.ts --lists` on the frozen tree): 1-1 1-2 1-3 1-4 1-5 1-6 1-7 1-8 1-9 2-1 2-2 2-3 2-4 2-5 2-6 2-7 2-9 (17).

## Results (each log in this folder; progress.txt has every start and end)

| gate | verdict | counts |
|---|---|---|
| shard 4/6 (deploy.yml:38, --test-shard=4/6) | PASS | tests 778, pass 777, fail 0, todo 1, 353.8 s |
| shard 5/6 | PASS | tests 733, pass 732, fail 0, todo 1, 393.6 s |
| shard 6/6 | PASS | tests 664, pass 663, fail 0, todo 1, 441.6 s |
| CI tool line (gates.yml:157) | RED, KNOWN ONLY | tests 457, pass 455, fail 1, todo 1, 480.8 s (started inside the box 12:06:34, ended 12:14:35 PM ET, recorded past the line). The one fail: `not ok 367` at tools/inspect/riverRide.test.ts:278:1 = R-165.574 (named, not traced) |
| seedlist --check x17 | UNRUN | not started (box) |
| tierBots.test.ts | UNRUN | not started (box) |

The todos are the suite's own declared TODO markers, not failures: shard 4 `not ok 723 ... # TODO` (4-3 boulder fixer, expected red),
shard 5 `ok 695 ... # TODO` (the wall-check TODO, passing), shard 6 `not ok 308 ... # TODO R-165.312` (the flag placer, expected red).

No red other than the TODO markers and R-165.574, so nothing was run alone on main 49fdc8cb6.

## Why the tail is unrun (said plainly)

The three shards on this 4-core container took about 6-7 minutes each, so the box (start 11:44:57 AM ET, report by 12:10 PM ET)
held the three shards and the start of the tool line, nothing more. The sequential runner was stopped (kill of the runner shell only; shard 6/6 kept running and
finished) so that no new gate would start past the line. Shard 6/6 ended before the line, so the tool line started inside the box and was finished past it. Nothing is left running.

## EXACT NEXT STEP

Hand-over at the line: 12:11:05 PM ET Sat 11/28 (by `TZ=America/New_York date`). Head = this commit on t-build-29-tail. The tool line, started inside the box, is finished and recorded past the line (its row above is updated when it ends).

On a frozen tree of a2d3a384b (the recipe above), run one at a time:
1. (DONE here: the tool line, above.)
2. `npx tsx tools/engine/seedlist.ts <s> --check` for each of the 17 lists above.
3. `npx tsx --test tools/inspect/tierBots.test.ts`.
The runner script used here (steps 1-3 sequential, logs + progress.txt) can be rebuilt from progress.txt's step names.
