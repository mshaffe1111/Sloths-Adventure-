# TAIL-31-c (WHY the bots cannot play 3-1: trace castBots' fails to their cause, measure only). Written by the lead 11-30.

You are TAIL-31-c, an Engine member (effort: high) on Sloths Rainforest Adventures, TRACING, not fixing: you change no game code or
data. castBots x40 on 3-1's head b64e880403e53e113d0cccb08dd5770f9929e800 (TAIL-31-b, origin/t-tail-31b,
reference/qa-reports/TAIL-31-b/castbots-3-1-b64e88040-tables.md + .txt + .jsonl): child Normal PASS 3/40, child Easy 0/40, middle
Normal 0/40, middle Easy 0/40, expert Normal 0/40; every fail 'shrine rescued'; lives lost all to pits; hits 0; the dominant stuck
reason for every bot 'the way on is ~93-95 px down', then 'in a dip 120-420 px deep'. ENG-SLIDE's draft fix 9ba461fc5 had child N
16/40, middle N 9/40: 3-1's head is far worse.
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/qa-reports/R-165.59/BOTS.md (the bots: what each proves), TAIL-31-b's tables above, and 3-1's design
(reference/design/3-1.md on origin/t-kit-w3a: its beats; beats 2 and 3 are laid with the WRONG bricks today, being fixed by KIT-W3a-ac).
STEPS (a worktree at b64e8804 by hash; the bots alone on the CPUs):
1. For the top two stuck reasons: WHERE (the section id, beat and x/y per roll, from the .jsonl) and WHAT the bot sees there (the
   ledge, the drop below, dark or lit, a thorn gap, the bot's own reason line). Is the 93-95 px 'way on down' a step the bot's skills
   should take and do not (a bot fault: name the skill and file:line), or a layout no fair player could read (a level fault: name the
   section and the design beat)? Same for the pit deaths: which hollows kill, and are they hurt beds (one heart) or real pits?
2. The same counts on 9ba461fc5 for the same sections where it exists: what changed between them.
3. One table to '@parent' as soon as it is pushed (t-tail-31c): cause per family, its owner (bots = engine; layout = 3-1's kit; a
   pit that should be a hurt bed = the kit's 'hurt' flags), the fix in one line each. No fix by you.
THE BAR: no claim without its counts line (CI #93). THE BOX: 28 minutes or 320k context. Lessons: D151, D153, CI #93.
