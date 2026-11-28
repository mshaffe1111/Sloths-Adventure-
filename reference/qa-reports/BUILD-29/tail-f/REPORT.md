# TAIL-29f: the 2-9, 2-6 and 2-7 seed lists on frozen a2d3a384b

Stamped Sat 11/28 12:31 PM ET (`TZ=America/New_York date`). Branch t-build-29-tail-f, cut from ffed6234f. No code written, nothing landed.

## Setup
- Worktree at a2d3a384b (detached), `npm ci --legacy-peer-deps` run as a tracked background task (exit 0), Node v22.23.5.
- Art branches fetched the way deploy.yml:37 does (origin/art-director, origin/art-raw-2026-11-07: both present).
- Freeze: `chattr -R +i src tools`, then `chattr -R -i src/game/gen2/proven`. Proof: creating src/game/probe.txt, appending to
  src/game/gen2/seedList.ts and creating tools/probe.txt each failed with "Operation not permitted". A file in src/game/gen2/proven could
  still be created and removed. `git status --short` was empty after all three runs; HEAD still a2d3a384b1bbf5f126fbcdf9244b4b602b06e9be.

## Results (one at a time, in this order; full output in seedlist-<stage>.log, timings in run.log)
| list | verdict | counts line | exit | wall |
|---|---|---|---|---|
| 2-9 | PASS | `seedlist 2-9: the verdicts refuse 0 of 100 listed seeds` / `PASS (100 seeds, each clean on both settings)` | 0 | 58 s |
| 2-6 | PASS | `seedlist 2-6: the verdicts refuse 0 of 100 listed seeds` / `PASS (100 seeds, each clean on both settings)` | 0 | 33 s |
| 2-7 | PASS | `seedlist 2-7: the verdicts refuse 0 of 100 listed seeds` / `PASS (100 seeds, each clean on both settings)` | 0 | 35 s |

No red, so the main 49fdc8cb6 and t-build-29 f4e77273 comparison runs were not needed and were not done.

## Notes
- Every list holds 100 seeds: that meets SEED_LIST_MIN = 100 (src/game/gen2/seedList.ts:29), but not SEED_LIST_TARGET = 300.
  gates.md row 8 still says "a list under 300" fails, which is stale against the code. That is a doc fix for the lead to decide on.
- Each list took 33-58 s here, not the 7+ minutes the brief expected. A first attempt exited 127 in 0 s because /usr/bin/time is not
  installed in this container. It was rerun with bash's own SECONDS timing, and only that run is recorded.

## Method used / lessons applied
- Method: reference/methods/gates.md row 8 (`seedlist.ts <stage> --check`); the freeze steps in the brief.
- Lessons applied: L68 (the fast gates before a docs push: roadmapcheck PASS after unshallowing, knowncheck PASS), L74 (nothing left
  running in the background at hand-over: all three runs finished before the push), the ReadNotifications line (read before the report).

## Method update
- Worked: a frozen worktree with node_modules installed inside it (node_modules is outside the chattr'd src and tools, so the install is
  not blocked).
- Failed: roadmapcheck FAILs on a shallow clone ("proofs cannot be checked"). Run `git fetch --unshallow origin` first.
- Failed: `/usr/bin/time` is missing in these containers. Time a run with bash `$SECONDS`.

## EXACT NEXT STEP
None for this tail. The lead folds the three PASS lines into the BUILD-29 gate record for frozen a2d3a384b.
