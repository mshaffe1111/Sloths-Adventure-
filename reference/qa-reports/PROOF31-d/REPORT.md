# PROOF31-d: registry seed lists 2-9, 2-7, 2-6, 2-5, 2-4, 2-3 on the frozen landing 5245d8535

## EXACT NEXT STEP (stamped Wed Dec  2 15:28:21 EST 2026)
None: all six runs exited (runner PID 916 gone). Every list's log ends 'EXIT 0'. Nothing is running in this container.

## Tree under test
5245d8535 (Merge commit 'a87e263c9' into t-eng-land31; ancestor of origin/t-eng-land31, whose tip had moved on to 6b2571c0b by log
commits; I tested 5245d8535 only). `git diff --name-only 5245d8535 HEAD` lists only this report and the six logs: 0 files changed outside
reference/qa-reports/PROOF31-d. Each log's first line names the branch HEAD at its start (5245d8535 plus earlier log commits only).
Deps: npm install --no-audit --no-fund --legacy-peer-deps, package-lock.json restored.

## Expected (ENG-LINE31 REPORT.md FREEZE TOTALS on origin/t-eng-line31, lines 13-14)
each list 'refuse 0', 'PASS (100 seeds, each clean on both settings)', EXIT 0. 2-8 has no list in the registry.

## Results (each run alone, in this order; `npx tsx tools/engine/seedlist.ts <id> --check`)
| list | counts line | verdict | EXIT | ET start-end | vs expected |
|---|---|---|---|---|---|
| 2-9 | the verdicts refuse 0 of 100 listed seeds | PASS (100 seeds, each clean on both settings) | 0 | 15:15:05-15:16:06 | same |
| 2-7 | the verdicts refuse 0 of 100 listed seeds | PASS (100 seeds, each clean on both settings) | 0 | 15:16:12-15:16:46 | same |
| 2-6 | the verdicts refuse 0 of 100 listed seeds | PASS (100 seeds, each clean on both settings) | 0 | 15:16:48-15:17:24 | same |
| 2-5 | the verdicts refuse 0 of 100 listed seeds | PASS (100 seeds, each clean on both settings) | 0 | 15:17:26-15:17:51 | same |
| 2-4 | the verdicts refuse 0 of 100 listed seeds | PASS (100 seeds, each clean on both settings) | 0 | 15:17:53-15:27:23 | same |
| 2-3 | the verdicts refuse 0 of 100 listed seeds | PASS (100 seeds, each clean on both settings) | 0 | 15:27:27-15:27:45 | same |

6/6 lists PASS, 600/600 seeds, refuse 0 each: matches the last freeze exactly. No red, so nothing to classify against 76570794e.
Skipped: none (before each list the runner fetched origin/t-proof31-c; it held no log for any of these six).

## Polish check
- No screen, art or code changed: a proof lane (0 files outside this folder). Nothing to shoot.
- Each claim above has its counts line, its EXIT and its log (logs/seedlist-<id>.log); each total checked against the freeze's 100.

## Learned
- reference/qa-reports/*/logs/*.log is git-ignored: a runner that commits logs needs `git add -f` (my first launch failed its commit,
  and I killed it by PID and restarted 2-9 from the start; the restarted run is the one logged).
- A REPORT commit pushed from the shell beside a runner that pushes raced it once ('cannot lock ref'); the runner's push retry caught up
  and no log was lost. Next time: let only the runner push, or commit the report between runs.
- These lists run in seconds to minutes here (2-4 the longest at about 9.5 min, the rest under 1 min), not past the box: one sequential
  runner plus one tracked waiter per list was enough.

## Lessons applied
D59 (no stop with a run alive: waited on PID 916 to exit), D87/D113 (no foreground waits: tracked background waiters, ReadNotifications
between steps), gates.md 'every total checked against its expected count', D30 (times pasted from `date`).
