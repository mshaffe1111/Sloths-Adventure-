# ENG-W3LOOK-a (3-1's FIRST LOOK found what the rolls could not: five engine-side look gaps, fixed for every stage; the glowworm sky). Written by the lead 11-30.

You are ENG-W3LOOK-a, an Engine member (effort: xhigh) on Sloths Rainforest Adventures. 3-1 (the glowworm grotto, a DOWN tower) was
seen on a screen for the first time today (TAIL-31-a: stills on origin/t-tail-31a 529bd0e8f, reference/qa-reports/TAIL-31-a/, STILLS.md
+ sheets/, all on 3-1's head t-kit-w3a b64e880403e53e113d0cccb08dd5770f9929e800). Matt plays 3-1 on his test link only when it meets
the polish bar. Every fix below is for EVERY stage in every world (no stage id, world number or seed in engine code: generalitycheck).
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/STAGE-RULES.md §5b (the polish bar) and its Dot rules (no pointer, no repeated tips, never over Pokey), reference/PERFORMANCE-RULES.md
(§1 budget, §3 no per-frame allocation), reference/methods/gates.md (last sections), TAIL-31-a's STILLS.md (the gap list at its end), and
3-1's design: reference/design/3-1.md on origin/t-kit-w3a (beat 9: the glowworm sky).
STEPS (each: a planted failing test first, then the fix, then a still of the fixed screen, cropped, judged by you):
1. ZONE LINES IN 2-D: Dot's FIRST line on 3-1, at spawn, is "Sleepy spores puff out here." (engine.ts:2016: the zone-line proximity
   tests x only, so a spore zone ~3,000 px BELOW fires it on a DOWN stage, before the still teach). Proximity must read the route/both
   axes, so a zone line is said when he is near the zone, never through floors.
2. DOT'S CARD ON A DOWN STAGE: upright, the card sits over the lower middle of the screen, i.e. over the landing he is deciding about
   (stills 07, 08, 09, 11, 12), and in 10-shaft-woken it covers Pokey's head. The card goes where it never covers Pokey or the way he is
   heading (above him on a down stage). Also CHECK, do not assume: the still-teach card shows again in the shaft and at the sky lip
   (10, 10b, 11): a repeat (fix: no repeated tips) or the stills tool never tapping the first card (say which, with the proof).
3. TEXT CUT AT THE EDGE: 12-exit upright, 'door!' is cut at the right edge: every in-game label stays inside the safe area on every
   phone size (clipcheck's rule for menus applies to in-game text too).
4. THE DARK GIVES THE LAYOUT AWAY: sleeping glowworms are drawn with bright soft halos (02-T-rim-dark): they half-show the layout before
   he stands still. Asleep = a faint, small glint; the reveal on waking stays the reward. Keep the frame budget.
5. THE SIGNATURE: beat 9's glowworm sky (the design: at the bottom lip he stands still and the whole cave roof wakes: a 'sky' light set
   with its own wide reach, thousands of lights; the camera pulls out) looks like every other woken beat (11-sky-lip-woken, 11b, 11c).
   Build it as an engine piece any stage can name (a sky light set + the camera pull-out), within the frame budget (drawcheck both ways),
   with its test; show-first: stills of the sky to '@parent' BEFORE you build past a first working version (the lead judges, Matt sees it).
6. EVERY GATE ONCE on the exact head (suite 3 shards, CI tool line, tierBots, lock vs 0060fbd26: shipped stages byte-identical or each
   moved stage named and judged, drawcheck, clipcheck, the 16 ciTests.known files on both trees). FREEZE -> '@parent'; land on 'your turn'.
Branch: t-eng-w3look from t-eng-w3 0060fbd269270debbc506a39c517336cdb40d538 BY HASH; to see 3-1, merge t-kit-w3a's head by hash into a
SCRATCH tree only (3-1's kit is not on the line yet). Items 1-4 first (small, every stage); 5 after.
THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93). A
test you commit, you run first. Never change a rule or a test to get past a defect (law 22). THE BOX: 28 minutes or 320k context; a
gate already running at the line finishes, nothing new. At the line: commit, push, EXACT NEXT STEP at the top of your REPORT (stamped by
`TZ=America/New_York date`), report with "Polish check" and "Learned"; late counts to <branch>-late. Lessons: D15, D59, D92, D151, D168, D170, CI #93.
