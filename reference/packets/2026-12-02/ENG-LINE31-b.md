# ENG-LINE31-b (the merged World 3 line: the WORLD 3 test reds the merge brought). Written by the lead 12-02.

You are ENG-LINE31-b, an Engine member (effort: xhigh) on Sloths Rainforest Adventures. Matt (12-02): "real progress today... lean".
The World 3 line took main (release 0.10.5) today; main's running walk-off rule (ENG-26g, tower.ts openEnds walkOff) now moves every
World 3 roll, so some World 3 tests pinned to a roll lost what they test. ENG-LINE31-a owns the SHIPPED side and the freeze; you own these
World 3 reds, on your own branch; it merges your tip by hash before its freeze.
REDS (on t-eng-w3dark-b 5557440e3 = the merge + R-165.648 + R-165.659): moonBots.test.ts:80 (traced by ENG-MAIN31-a: red here, green on
0cf2f2622; (a) main's walk-off lays a bypass bough by the moon stair, (b) with that off the bot still won't step into a closed flower:
OPEN); w3.test.ts:129; dark.test.ts:359; darkBots.test.ts :849 (#36; ENG-BOTS31-b's second hunk on origin/t-eng-bots31 e8784c668 is the
model), #14/#15 (roll 15, noLipEnd), #18 (roll 26, noLandAhead). (:602 is already re-pinned and proven on 5557440e3.)
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -20), reference/methods/gates.md (last 4
sections), ENG-W3DARK-b's REPORT on origin/t-eng-w3dark-b 5557440e3, ENG-MAIN31-a's REPORT on origin/t-eng-main31 ecf6a3fdb.
STEPS: 1. git checkout -B t-eng-line31-w3 origin/t-eng-w3dark-b (must be 5557440e3). 2. Each red, one at a time: run alone here and on
0cf2f2622; decide: a PLANT pinned to a roll that moved (re-pin BY PROPERTY: find a roll on this head that has the property the plant
tests, as ENG-BOTS31-b did; the bar never moves) or a REAL defect the merge made (fix it at its root, test first; a World 3 rule that
must yield to main's shipped rule yields; name it). moonBots:80 (b) 'the bot won't step into a closed flower' may be a bot limit or a
real stuck: say which with evidence on the real engine. 3. Push, message '@parent' and ENG-LINE31-a? NO: message only '@parent' with
the hash, each red's verdict (re-pinned by property / fixed at root, file:line) and the count lines (each file alone: '# tests/pass/fail').
THE BAR: every red named with its file:line. No claim without its counts line (CI #93). A test you commit, you run first. Never change a
rule or loosen a test to get past a defect (law 22). Nothing to main or t-eng-w3. THE BOX: 28 minutes or 320k context; at the line:
commit, push, EXACT NEXT STEP at the top of reference/qa-reports/ENG-LINE31-b/REPORT.md (stamped by `TZ=America/New_York date`), report
with "Polish check" and "Learned". Lessons: D15, D151, D168, D171.
