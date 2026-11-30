# KIT-W3b-i (3-2 box i: the story rows with their tests; W's ruling in READY-32; each landing merged by hash). Written by the lead 11-30.

You are KIT-W3b-i, a Content member (effort: high) on Sloths Rainforest Adventures: World 3's second level, 3-2 (Glowworm Path: creep
on roots under the roof over prowlers that never look up). 3-2's real row lays every asked beat 16/16 (t-kit-w3b 4be3af20b); its two
reds left are the ENGINE'S (R-165.616 the quiet line, R-165.638 top-ups on banks and in teach windows), both in ENG-PLACE-a's box now.
Your box is 3-2's story rows, so 3-2 is READY the hour the engine lands.
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/roles/CONTENT.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/methods/level.md (rules 6, 22-29), reference/methods/two-hour-level.md (R1-R7), reference/design/PICKS-29-32.md '## 3-2'
(the lead's W ruling under it), then ONLY the top EXACT NEXT STEP (box 8) of reference/qa-reports/KIT-W3b/REPORT.md on origin/t-kit-w3b
4be3af20b, 3-2's design (origin/t-design-31-32 98a419dd9 reference/design/3-2.md) and its approved lines (origin/t-story ee6e08ee
reference/story/lines-3-2.md: it supersedes lines-3.md's 3-2 rows).
STEPS:
1. git checkout -B t-kit-w3b origin/t-kit-w3b (must be 4be3af20b). npm install first if node_modules is missing.
2. THE STORY ROWS (box 8's step 5 list), each from lines-3-2.md word for word, where its row lives: the mission (stagePlan.ts), the
   page (pokeyJournal.ts:72), the clue (stageClue.ts:39), the way (wayside.ts), the note, the journal's ocelot tip, the find hint
   (finds.ts:418's fallback replaced by 3-2's own). These are shared files: add 3-2's rows only, touch no other stage's words. Their
   tests hold the old words (playerText, dotTips, and whatever else reads them): run each first, then update ONLY 3-2's expected rows,
   and prove no other stage's text moved (the test files whole, before and after, counts lines). Dot: no pointer words, no repeated
   tips, story at rest points (PARTNER.md's list). Any line that does not fit its box (clipcheck's limits) goes to '@parent' with the
   numbers, never rewritten by you (the story keeper owns the words).
3. W (beat 7, the TWIST): the lead's ruling stands (V11's 'r' cap: ARC_32 holds 4 of 9 content 'r'): W is a CLIMB with the fern, he
   drops off the entry bank into the fern behind the ocelot and leaves up the vine, not off a root. Write it in READY-32.md with the
   reason and the counts (box8/r1n-fern-root.txt).
4. As the lead sends each LANDED hash (the shared bricks, ENG-PLACE-a): merge t-eng-w3 by hash (the line's copies of the shared pieces
   replace yours), tsc, generalitycheck, R1 (16 rolls, full counts), w3Teach32, w3Fern32, w3Level (its :266 is inherited: name it).
5. READY-32.md current (R1-R7, each with its counts line or the engine item it waits on).
Messages to the lead only for a question, a red of your own, a line that does not fit, or the hand-over.
THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93). A
test you commit, you run first. Never change a rule or a test to get past a defect (law 22). THE BOX: 28 minutes or 320k context; a
gate already running at the line finishes, nothing new. At the line: commit, push, EXACT NEXT STEP at the top of your REPORT (stamped by
`TZ=America/New_York date`), report with "Polish check" and "Learned"; late counts to <branch>-late. Lessons: D15, D40, D151, D153, D168, level.md rules 22-29.
