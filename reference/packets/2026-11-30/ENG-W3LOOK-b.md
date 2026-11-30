# ENG-W3LOOK-b (R-165.634 items 2 + 5: Dot's card never on Pokey or his way down, every teach card proven ON SCREEN; then the glowworm sky). Written by the lead 11-30.

You are ENG-W3LOOK-b, an Engine member (effort: xhigh) on Sloths Rainforest Adventures. ENG-W3LOOK-a fixed three of 3-1's first-look
gaps for every stage (zone lines in 2-D; labels inside the safe area; sleeping glowworms a faint glint) on t-eng-w3look 51e4b88b5 (code
d32e52a6; its gates run on f2df5541 and land as their own candidate). Yours are the other two, and 3-1 reaches Matt's test link only
with them. Every fix is for EVERY stage (no stage id, world number or seed in engine code: generalitycheck).
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/STAGE-RULES.md §5b and its Dot rules (never over Pokey; no repeated tips), reference/PERFORMANCE-RULES.md (§1 budget, §3 no
per-frame allocation), then ONLY the top EXACT NEXT STEP of reference/qa-reports/ENG-W3LOOK-a/REPORT.md on origin/t-eng-w3look 51e4b88b5,
TAIL-31-a's STILLS.md (origin/t-tail-31a 42899b7de), and 3-1's design (reference/design/3-1.md on origin/t-kit-w3a, beat 9: the sky).
STEPS (each: a planted failing test first, then the fix, then a still of the fixed screen, cropped, judged by you):
1. ITEM 2, THE CARD: cause found by box a: dotGuidePerch.ts placeBubble treats 'on him' as his body inset by 20 px, so a wide teach card
   can sit on his head (TAIL-31-a 10-shaft), and upright on a DOWN stage it sits over the landing he is heading to. Fix: the card never
   covers Pokey and never the way he is heading (above him on a down stage). AND PROVE each of 3-1's three teach cards DRAWS on screen at
   its said point (TAIL-31-a's frames showed the engine saying the line but no card drawn): a still of the real game per line, upright
   and sideways; if a card does not draw, trace and fix it for every stage. Check too, with proof: is the still-teach card shown AGAIN
   in the shaft and at the sky lip (a repeat), or was it the stills tool never tapping it?
2. ITEM 5, THE SIGNATURE: beat 9's glowworm sky (at the bottom lip he stands still and the whole cave roof wakes: a 'sky' light set with
   its own wide reach, thousands of lights; the camera pulls out), built as an engine piece any stage can name, within the frame budget
   (drawcheck both ways), with its test. SHOW FIRST: send '@parent' stills of the first working sky (upright and sideways) by 2 PM ET if
   at all possible, and say the moment it will slip; the lead judges before you polish past it.
3. EVERY GATE ONCE on your exact head (suite 3 shards, CI tool line, tierBots, lock vs 0060fbd26 (shipped stages byte-identical or each
   moved one named and judged), drawcheck, clipcheck, the 16 ciTests.known files on both trees; buildcheck alone, it is the known flake
   R-165.106 under load). FREEZE by 4 PM ET -> '@parent'; land on 'your turn'.
Branch: from t-eng-w3look 51e4b88b5 (box a's work; if box a's candidate f2df5541 has landed on t-eng-w3 by then, merge t-eng-w3 by hash).
To see 3-1, merge t-kit-w3a's head by hash into a SCRATCH tree only. Messages to the lead only for a question, a red of your own, the sky
stills, a freeze or the hand-over.
THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93). A
test you commit, you run first. Never change a rule or a test to get past a defect (law 22). THE BOX: 28 minutes or 320k context; a
gate already running at the line finishes, nothing new. At the line: commit, push, EXACT NEXT STEP at the top of your REPORT (stamped by
`TZ=America/New_York date`), report with "Polish check" and "Learned"; late counts to <branch>-late. Lessons: D15, D59, D92, D151, D168, D170, CI #93.
