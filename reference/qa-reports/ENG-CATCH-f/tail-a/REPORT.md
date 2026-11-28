# TAIL-CATCH-a: suite shards 1-3 and seedlist 1-4 on the frozen candidate 1b289d86f (ENG-CATCH-f/n head)

## EXACT NEXT STEP
(written 12:22 PM ET Sat 11-28 by `TZ=America/New_York date`; started 11:55 AM ET on d8b8a1073)
Nothing left for this tail. All four gates are GREEN on 1b289d86f. The lead puts them together with TAIL-CATCH-b (shards 4-6, the CI line,
tierBots) and ENG-CATCH-o (the lock) to rule on landing the tower on t-eng-w3. No red, so nothing was run on 7a580aefc.

## The frozen tree
`git worktree add --detach /home/user/frozen-tail-a 1b289d86f`, node_modules linked to the main checkout (`npm ci --legacy-peer-deps` on
d8b8a1073, exit 0; package.json and package-lock.json are the same on d8b8a1073 and 1b289d86f, `git diff --stat` empty), then
`chattr -R +i src tools && chattr -i src/game/gen2/proven`. Proof: `echo x > src/zz.txt` and `echo x > tools/engine/seedlist.ts` both
failed with "Operation not permitted"; a file could still be made in proven/ and was removed. The art branches were fetched the way
deploy.yml:37 does. After every run: HEAD 1b289d86f and `git status --short` shows 0 lines.

## Verdicts (logs in this folder; each has its start and end time from `date`)
| run | command | verdict | counts |
|---|---|---|---|
| shard 1/6 | deploy.yml:38's command with `--test-shard=1/6` | GREEN | tests 758, pass 757, fail 0, cancelled 0, skipped 0, todo 1 (ok 720, the boulder wall-check TODO, already there before) |
| shard 2/6 | the same with `--test-shard=2/6` | GREEN | tests 658, pass 658, fail 0, cancelled 0, skipped 0, todo 0 |
| shard 3/6 | the same with `--test-shard=3/6` | GREEN | tests 749, pass 749, fail 0, cancelled 0, skipped 0, todo 0 |
| seedlist 1-4 | `npx tsx tools/engine/seedlist.ts 1-4 --check` | PASS | 100 seeds, each clean on both settings; the verdicts refuse 0 of 100 |

Times (ET): shard 1 11:59-12:04, shard 2 12:04-12:10, shard 3 12:10-12:19 (535 s), seedlist 12:19-12:22. All ran one at a time.

## Not done by this tail (on purpose)
Shards 4-6, the CI line and tierBots belong to TAIL-CATCH-b; the lock belongs to ENG-CATCH-o. mixer/support.test.ts:27 (R-165.576) is
outside the suite globs and was not run. No code was written and nothing was landed.

## Lessons applied
Every run read a frozen worktree made immutable, and I proved a write was refused (D115). Times come from `date` (D30). After the push,
`git ls-remote` matched HEAD (D36). The deploy command was copied word for word (D31's rule: run a gate the way CI runs it).

## Method update
Nothing new. The freeze recipe (dispatch-packet.md, "Every run reads a frozen worktree") worked as written. One timing note for the next
tail: shard 3 takes about 9 minutes on 4 cores, against about 6 for shards 1 and 2. Three shards plus seedlist 1-4 took 27 minutes, so
they only just fit a 28-minute box.
