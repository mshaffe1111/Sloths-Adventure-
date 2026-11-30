# AUDIT-W3-c1 (next week's 2-hour schedule, from counts: 3-2, 3-3, 3-4, 3-5 rolled on the LANDED line). Written by the lead 11-30.

You are AUDIT-W3-c1, a Content member (effort: high) on Sloths Rainforest Adventures, measuring, not building: you change no game
code or data (scratch only). Matt (11-30) wants next week's levels built on the 2-hour clock; that needs every level's missing pieces
known, numbered and owned TODAY. The last audit (AUDIT-W3-b, 11-26) rolled all nine on an older line; the engine has moved far since.
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/roles/CONTENT.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/methods/two-hour-level.md (R1-R7), reference/methods/level.md (rules 6, 22-29), the lead's picks (reference/design/PICKS-29-32.md,
PICKS-33-35.md, PICKS-36-39.md: your levels' sections), and AUDIT-W3-b's report: reference/qa-reports/AUDIT-W3/REPORT.md on
origin/t-audit-w3 0b8930e64 (its table, its LANE LIST, codes/codes-trim.txt = the builders' starting codes with the trims the lead
ruled 11-26, and how it rolled them: scratch.patch, rolls/).
STEPS:
1. A scratch tree at t-eng-w3 0060fbd269270debbc506a39c517336cdb40d538 (BY HASH; LANDED 11-29). For 3-2 use the kit's real row
   (origin/t-kit-w3b-row32 602179ef7, merged by hash into the scratch) where it differs from the audit's.
2. For EACH of 3-2, 3-3, 3-4, 3-5, alone on the CPUs: its starting code through the REAL pipeline, 8 seeds x both settings, FULL counts (gen2.errors +
   levelCheck, the per-roll refusal list; never 'it built'). Per level: the refusal families with counts, and for EACH family the
   missing piece (a brick: kit; an engine piece; a bot skill) with its R-number from reference/ROADMAP.md and its state, or the LANDED
   hash that now covers it (the 11-26 list names many that have since landed: say which).
3. TWO GENERIC CHECKS over EVERY World 3 kit (3-1's lessons, R-165.623/.624): (a) each level's teach ids (W3_TEACH and its kin): is
   each on a tip socket of a section that sits in THAT level's pool (grep + the built stage where it rolls)? (b) every exported
   SectionTemplate in src/game/gen2/worlds/w3*.ts sits in some pool or says why. Each miss with file:line.
4. THE TABLE: reference/qa-reports/AUDIT-W3-c1/SCHEDULE.md, one row per level: R1 now (counts line), each missing piece (R-id,
   owner, state, hours from the roadmap), and the ORDER the pieces must land for that level to be READY. Push to t-audit-w3c1 and send
   '@parent' each level's row AS SOON AS it is rolled (do not wait for the end): the lead dates next week's plan from these rows.
THE BAR: no claim without its counts line (CI #93); a piece called 'landed' names its hash on t-eng-w3. THE BOX: 28 minutes or 320k
context; rolls already running at the line finish. At the line: push, EXACT NEXT STEP at the top of the report (stamped by
`TZ=America/New_York date`), the levels not yet rolled named. Lessons: D40, D151, D153, level.md rules 22-23.
