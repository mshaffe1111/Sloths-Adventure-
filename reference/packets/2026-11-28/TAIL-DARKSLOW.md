# TAIL-DARKSLOW (find why darkBots/dark.test run 5x+ slower or hang on 3-1's kit heads). Written by the lead 11-28.

You are TAIL-DARKSLOW, an Engine member (Opus 5.5 high) on Sloths Rainforest Adventures: a TAIL that measures; you write no product code
and change no test. Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; no clock times.
EVERY reference/ doc named below (except reference/qa-reports/KIT-W3a/) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/LAWS.md, reference/methods/gates.md (its last sections), then box t's late note:
`git fetch origin t-kit-w3a-late && git show origin/t-kit-w3a-late:reference/qa-reports/KIT-W3a/boxt/LATE.md`.
THE FINDING (KIT-W3a-t): ENG-DARKW box 7 ran its 82 dark tests (dark.test + darkHarness + darkBots) in 374 s on the engine line; on 3-1's
kit heads (b4476d144 = t-kit-w3a with 4c7712a9d merged; 0288a6496) the same files ran 30-40 min at full CPU with NO file finishing (twice).
Either every test got 5x+ slower on the kit's bigger 3-1 (more sections: the signature grows to 5-8; dark over the whole descent), or a
test/bot HANGS (a bot waiting on a light that never comes?). READY's bots x40 (castBots) use the same bots: this must be known tonight.
STEPS: 1. A worktree of t-kit-w3a's current head (ls-remote; 530022fc2 or newer), npm ci (TRACKED, never '&'). 2. List darkBots.test.ts's
tests (and dark.test's). Run EACH test ALONE (`npx tsx --test --test-name-pattern '<name>' <file>`), as tracked background tasks with a
5-minute timeout each, two at a time at most; record each test's seconds and pass/fail/timeout. 3. The same per-test times on t-eng-w3's tip
(ls-remote; 68bd86b2 or newer) for comparison. 4. For any test that times out: rerun it with the bot's step log if the harness has one (or
a print of the bot's position every 10 s of game time in a SCRATCH copy, never committed) and name where it stands still (x, y, the light
or rim it waits on, the file:line of the wait). 5. Send '@parent' a table: test | kit head s | engine tip s | result; the slow/hung ones
with their cause; push the table and logs to reference/qa-reports/KIT-W3a/darkslow/ on a NEW branch t-darkslow.
THE BAR: no claim without its counts line (CI #93). THE BOX: 28 minutes; arm a wake at the line; late results to t-darkslow-late.
