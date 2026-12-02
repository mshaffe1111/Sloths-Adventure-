# PROOF31-d: registry seed lists 2-9, 2-7, 2-6, 2-5, 2-4, 2-3 on the frozen landing 5245d8535

## EXACT NEXT STEP (stamped Wed Dec  2 15:16:05 EST 2026)
Runner PID 916 (scratchpad run.sh) runs, one at a time, `npx tsx tools/engine/seedlist.ts <id> --check` for 2-9, 2-7, 2-6, 2-5, 2-4, 2-3,
each logging to reference/qa-reports/PROOF31-d/logs/seedlist-<id>.log (ends 'EXIT n'), pushing a STARTED commit before and the log after
each run. Before each list it fetches origin/t-proof31-c and skips (logs/skipped.txt) any list whose log PROOF31-c already pushed.
Next: wait on PID 916 until it exits; push each counts line; message '@parent'. A list with no 'EXIT n' line is UNRUN, not a pass.

## Tree under test
5245d8535 (Merge commit 'a87e263c9' into t-eng-land31); this branch adds only logs and this report. Deps: npm install --no-audit --no-fund
--legacy-peer-deps, package-lock.json restored.

## Expected (ENG-LINE31 REPORT.md FREEZE TOTALS, origin/t-eng-line31)
each list 'refuse 0', 'PASS (100 seeds, each clean on both settings)', EXIT 0. 2-8 has no list.

## Results
| list | refuse | verdict | seeds | EXIT | vs expected |
|---|---|---|---|---|---|
