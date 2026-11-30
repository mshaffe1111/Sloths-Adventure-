# TAIL-31-e (R-165.643: why the bots still stall in 3-1's DIPS after the turn-vine fix; trace, measure only). Written by the lead 11-30.

You are TAIL-31-e, an Engine member (effort: high) on a TAIL: you trace and measure, you change NO game or bot code. ENG-BOTS31-a fixed
the bots on down-tower turns (code cef58fe2e; ENG-BOTS31-b re-pinned two plants, t-eng-bots31 a605804ff). castBots x40 on 3-1 went from
3/200 passes to child N 7/40, child E 12/40, middle N 8/40, middle E 8/40, expert N 4/40, wall-turn stalls 0 (t-eng-bots31-late
2917eb175, rows castbots-3-1-after-cef58fe2e.jsonl). Every fail is still 'shrine rescued': the stall is now in the DIPS ('in a dip N px
deep, the way on is N px down', x 200-999), and 8 lives are lost on seeds 1, 3 and 17. 3-1 cannot be READY until the bots play it
(two-hour-level.md R6): the engine fix waits on your trace.
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/qa-reports/R-165.59/BOTS.md, the rows R-165.637, R-165.641, R-165.643 in reference/ROADMAP.md, then ENG-BOTS31-a's REPORT
('LATE COUNTS') on origin/t-eng-bots31-late 2917eb175 and ENG-BOTS31-b's REPORT on origin/t-eng-bots31 a605804ff.
STEPS:
1. A scratch tree: origin/t-kit-w3a a406a4462 (3-1's clean head) + origin/t-eng-bots31 a605804ff merged by hash (never pushed to either).
   npm install --legacy-peer-deps.
2. Re-run castBots x40 on 3-1 there (the same command as BOTS31-b's REPORT: GEN2_DRAFT=3-1 ... --seeds 1-40 --bots child,middle,expert
   --setting both), so the numbers are on 3-1's CURRENT head, not b64e88040. The before/after table to '@parent' the moment it lands.
3. THE DIP STALL: pick the 3 commonest stall spots by count; for each, the section template, the dip's shape (depth, width, the way on:
   where and how far down), what the bot tries and why it stops, to file:line in the bot (tools/inspect/firsttimer.ts and its readers) or
   in the lay. Say plainly which it is: the bot cannot read a way a person would take, or the lay asks something a person could not see
   or do (then it is a level defect: name the brick). A still of each spot upright at Pokey's scale, so the lead can see the dip.
4. THE 8 LIVES (seeds 1, 3, 17): each one's cause to file:line (what hurt him, where, what the bot did), the same way.
5. A proposed fix for each cause, with its toy (red then green), sized in hours. NO CODE.
Messages to the lead only for a question, the castBots table, or the hand-over.
THE BAR: no claim without its counts line (CI #93); every cause to file:line; a still beats a sentence. THE BOX: 28 minutes or 320k
context; a run already going at the line finishes, nothing new. At the line: commit to t-tail-31e, push, EXACT NEXT STEP at the top of
your REPORT (stamped by `TZ=America/New_York date`), report with "Learned". Lessons: D15, D151, D170, CI #93.
