# LANDER-e (ONE landing candidate on t-eng-w3 7004f61b9: R-165.604 (a) thorn beds + R-165.617 flag fallback + R-165.615 the clock; every gate once on the exact head; one push). Written by the lead 11-29.

You are LANDER-e, an Engine member (effort: xhigh: merges by hash, the clock's two small leftovers, every gate once, the landing) on
Sloths Rainforest Adventures. World 3's first level, 3-1, needs all three fixes on the line; they have never run together. Messages to
the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call ReadNotifications whenever
a notice says notifications are pending, at every push and before every report; a message that starts "NOT A STOP" is a delivery: read
it, then carry on.
EVERY reference/ doc named below (except the three lanes' own qa-reports) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/methods/gates.md (last sections: D168 + text-reading + harness tests; long runs 90-min timeouts, at most 2 at once),
reference/methods/dispatch-packet.md (last three sections: the lander's one push, the landing queue). Then ONLY the top EXACT NEXT STEP
section (sed from its heading to the next '## ') of each lane's report:
 - thorn beds: reference/qa-reports/ENG-THORN/REPORT.md on origin/t-eng-thorn-a-late 4d80bd9ac (head to land: t-eng-thorn-a 03b7c2f39);
 - flag fallback: reference/qa-reports/ENG-FLAGFB/REPORT.md on origin/t-eng-flagfb-late 50fc54beb (head: t-eng-flagfb 018c391e7, code 803ddd42);
 - the clock: reference/qa-reports/ENG-TIME-c/REPORT.md on origin/t-eng-time-land2-late 7c0d39912 (head: t-eng-time-land2 3db4b1181).
WHAT EACH CARRIES (their reports; check, don't trust): (a) on c020ffa31: tsc, generality, CI line 354/0, lock byte-identical; its D168
set was cut at 344 ok 0 fail. The flag fallback: CI line 354/0, lock 102/102, 3-1's n11 16/16 -> 0; its D168 run had one red,
mixer/support.test.ts:42, untriaged. The clock: the stood plant by property (2/2 on both trees); LEFT: retire roll 15's natural test
(the lead's ruling in its EXACT NEXT STEP) and the mutation.
STEPS:
1. git fetch the three heads and t-eng-w3; ls-remote t-eng-w3 (must be 7004f61b992fa0e6a1b10b18987da4196b686cee). Branch t-eng-w3-cand from it.
2. Merge BY HASH, in this order, each followed by tsc + generalitycheck + the scoped tests of the files it touched (D92), each result
   with its counts line:
   a. 03b7c2f39 (thorn beds). R-165.609's fallHazard (landed) and (a) both touch verdicts.ts and pipeline.ts and have never run
      together: confirm w3Thorns (a Normal bed reads hurt, an Easy moss bed soft), w3HurtLine, softDip.test, hurtFloor.test (it greps
      engine source text) and the verdicts tests.
   b. 018c391e7 (flag fallback).
   c. 3db4b1181 (the clock); then, in their own commit, the clock's leftovers: retire roll 15's natural test as ruled, and the mutation
      run (the plant RED with its cause, GREEN without, on the candidate).
   A conflict: resolve keeping both sides' intent and name every hunk in the report; one you cannot resolve without changing a lane's
   rule goes to '@parent' first.
3. R-165.576 check, cheap: run mixer/support.test.ts ALONE on 7004f61b9 (no merges). The same failure at :42 (LANDER-c: it starts at
   :27 and fails at :42) = R-165.576, named; a different one = a new red, traced to file:line before landing.
4. EVERY GATE ONCE on the candidate's exact head (tracked background tasks, 90-min timeouts, at most 2 long runs at once, output to
   files, summary lines only): the whole unit suite in 3 shards on an UNFROZEN copy at the hash (it holds the D168 set, the dark tests
   and the harness users), the CI tool line (gates.yml 'rolled', CI=1 FORCE_COLOR=1, set -o pipefail), tierBots, the lock vs 7004f61b9
   (every shipped stage byte-identical; a moved shipped stage gets castBots vs main, D170). 0 fail but R-165.576 (if step 3 named it)
   and the known todos.
5. FREEZE = the head's hash + every totals line -> '@parent'.
6. LAND when all are green: ls-remote t-eng-w3 (nothing else lands tonight; if it moved, merge by hash and re-check the files changed
   on both sides), fast-forward t-eng-w3 to the candidate, ls-remote equal, hash + totals to '@parent'.
THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93).
Never change a test or a rule to get past a red (law 22); a plant's intent never loosens. THE BOX: 28 minutes or 320k context; after
the line, a gate already running finishes and the landing push follows green gates (the lander's one push), nothing new. At the line
or the end: push, EXACT NEXT STEP at the top of reference/qa-reports/LANDER-e/REPORT.md (stamped by `TZ=America/New_York date`), report
with "Learned"; late counts to t-eng-w3-cand-late. Lessons: D59, D92, D151, D168, D170, CI #93.
