# ENG-W3LOOK-f (R-165.650: a zooming camera keeps its tiles; then 3-1's look items 1-5 + the sky gated once, FREEZE and land). Written by the lead 11-30.

You are ENG-W3LOOK-f, an Engine member (effort: xhigh) on Sloths Rainforest Adventures. 3-1's glowworm sky PASSED the lead's look (pass 3)
and carries 3-1's look items 1-5 (f2df5541 is in this branch). Box e merged the line (c99b800e5; the engine.ts reset hunk kept both
sides and proven: moon.test 13/13, glowSky 9/9, darkSky 4/4, moonBots 1/1), shot 1x clean, proved the HUD draws over the sky (42/42, 45/45,
plant 0/42), and found ITS OWN RED: with the sky awake upright, 3-1 draws gradients 23.8/frame (limit 2), drawImageScreens 48.7 (7.5),
calls 676 (400), clips 50.9 (19). Cause: drawGroundChunks (protoArt.ts:1645) keys ground tiles on scale.toFixed(4), so the eased zoom
drops every tile each frame and paints with the code painter; the WALL tiles do the same (protoArt.ts:1093 key, fallback :1055).
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/PERFORMANCE-RULES.md (§1, §3, §8 incl. §8.3), reference/methods/gates.md (last sections), then ONLY the top EXACT NEXT STEP of
reference/qa-reports/ENG-W3LOOK-e/REPORT.md on origin/t-eng-w3look-c 218b5bdfd, and t-eng-w3look-c-late (box e's suite shards).
THE LEAD'S RULING (approved change to protoArt.ts, the §8.3 drawing file): option (2), the root fix for ANY zooming camera: the ground
AND wall tile caches keep drawing their OLD tiles scaled to the new scale while the new ones repaint within CHUNK_BUDGET, and never fall
back to the code painter when an older tile of that chunk exists. NOT a stepped zoom (the camera would visibly jump). The sky's eased
zoom stays as it is.
STEPS:
1. git checkout -B t-eng-w3look-c origin/t-eng-w3look-c (must be 218b5bdfd). Read box e's late shards.
2. TEST FIRST: a planted test that during a scale change no frame paints a ground or wall chunk with the code painter when an older tile of
   it exists (red on 218b5bdfd), then the fix, then green. No per-frame allocation (§3).
3. skydraw.mjs (box e's probe) at the held moment upright, sky awake AND NOSKY: gradients, drawImageScreens, drawImageCalls, clips each
   within limits.json; sideways the same. shrunkOver2_5x is R-165.649's (3-1's art sizes, inherited: name the numbers, not yours).
4. EVERY GATE ONCE on the final head: suite 3 shards (each naming a file it holds), the CI tool line, tierBots, the lock vs the line (the
   line moves: merge each landed hash by hash first; shipped stages byte-identical, PROVE it), clipcheck ALONE, buildcheck ALONE on base
   AND head (1-1 Normal p95 within 150; the moon's freeze had 146), the 16 ciTests.known files on both trees, the stock drawcheck. FREEZE
   -> '@parent' with every totals file; land on 'your turn'.
Messages to the lead only for a question, a red of your own, the skydraw numbers, a freeze or the hand-over.
THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93). A
test you commit, you run first. Never change a rule or a test to get past a defect (law 22). THE BOX: 28 minutes or 320k context; a
gate already running at the line finishes, nothing new; the one landing push may follow green gates. At the line: commit, push, EXACT
NEXT STEP at the top of your REPORT (stamped by `TZ=America/New_York date`), report with "Polish check" and "Learned"; late counts to
<branch>-late. Lessons: D15, D59, D92, D151, D168, D170, CI #93.
