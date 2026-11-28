# TAIL-29d: World 2 seed lists on frozen a2d3a384b

Written Sat 11/28 12:26 PM ET. Content helper, gates only, no code.

## Setup
- Branch t-build-29-tail-d from ffed6234f; npm ci --legacy-peer-deps (tracked background task, exit 0).
- Art branches fetched as deploy.yml:37 does: art-director, art-raw-2026-11-07.
- Frozen tree: git worktree add --detach /home/user/frozen-a2d a2d3a384b (frozen-head.txt), node_modules linked,
  chattr -R +i src tools, chattr -i on src/game/gen2/proven and its files. Proof: a write to src/game/engine.ts and a touch in tools/
  were both refused ("Operation not permitted"); a touch in proven/ worked. git status on the frozen tree is clean after the runs.

## Results (npx tsx tools/engine/seedlist.ts <s> --check, one at a time)
| list | verdict | counts | time |
|---|---|---|---|
| 2-1 | PASS | 100 seeds, the verdicts refuse 0 of 100, each clean on both settings | 6 m 51 s (cold start) |
| 2-2 | PASS | 100 seeds, the verdicts refuse 0 of 100, each clean on both settings | 29 s |
| 2-3 | PASS | 100 seeds, the verdicts refuse 0 of 100, each clean on both settings | 20 s |

2-3 finished before the lead's split message arrived. It now belongs to TAIL-29e, so this result is extra; TAIL-29e may count it or re-run it.
2-4 was started and then stopped unfinished on the lead's split. It has no verdict.
I did not run 2-5, 2-6, 2-7 or 2-9 (they now belong to TAIL-29e and TAIL-29f).
There were no reds, so I made no run on main 49fdc8cb6.

Logs: seedlist-2-1.txt, seedlist-2-2.txt, seedlist-2-3.txt, summary.txt. They are saved as .txt because .gitignore:6 ignores *.log.

## Method note
The "about 2 min a list" in gates.md:30 does not hold for a first run in a fresh container. 2-1 took 6 m 51 s at 100% of one core, and the lists after it took 20-30 s each.
Most of 2-1's time is a one-time cold start (first tsx compile and cache), not the list itself. A split by list count should treat the first list in each container as about 7 minutes.

## EXACT NEXT STEP
None for this tail. 2-1 and 2-2 are done and PASS. 2-4 to 2-9 are with TAIL-29e and TAIL-29f.
