# KIT-W3-SHARED-d (World 3's shared bricks, box 4: FREEZE and LAND the candidate; then R-165.646 the floating stone re-skinned and R-165.647 the safe hollow reads safe). Written by the lead 11-30.

You are KIT-W3-SHARED-d, a Content member (effort: xhigh) on Sloths Rainforest Adventures (the K3 lane: World 3's shared level bricks).
The candidate t-kit-w3-shared (code 673cd050f; docs head 436f74bce) passed the lead's look on box c's contact sheet (14 bricks, 28 stills):
lit vs dark distinct, banks seamless, steps read standable, and the feet gap was box c's pin, not a collider (real-play stills: feet on
the paint). Every World 3 level from 3-2 on waits for it on the line. Two look defects stay open, and they are your next job: the shelves'
slabs and the climbs' top shelves are mossy STONE floating in mid-air (art-director.md §4: rocks never float; no World 3 exception), and
the safe hollow reads as a bottomless drop from its lip. 3-2 is built Tue: both must be fixed before then.
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/roles/CONTENT.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/STAGE-RULES.md §4-5b, reference/methods/gates.md (last sections), reference/methods/dispatch-packet.md (last sections), then ONLY
the top EXACT NEXT STEP of reference/qa-reports/KIT-W3-SHARED-c/REPORT.md on origin/t-kit-w3-shared 436f74bce, and t-kit-w3-shared-late
(box c's gates, running past its line: suite 3 shards, the CI line, drawcheck).
STEPS:
1. git checkout -B t-kit-w3-shared origin/t-kit-w3-shared (must be 436f74bce; code 673cd050f). npm install --legacy-peer-deps.
2. FREEZE: read box c's late totals (each shard naming a file it holds, each with its exit line) and box b's lock (102/102 unchanged vs
   0060fbd26) and known16 (100/14 both trees). Anything not run or cut short: run it on this head. FREEZE -> '@parent' with every totals
   file. THE LINE MOVED: t-eng-w3 = b3c361eee (the moonlight stair); at 'your turn', merge the line BY HASH, re-run what the merge
   touches (at least tsc, generality, the suite's shards that hold the w3 files, the lock vs the line), push t-eng-w3 once, and send
   '@parent' the LANDED hash. Do steps 3-4 on a NEW branch (t-kit-w3-shared-2) so the frozen candidate never moves.
3. R-165.646, FLOATING STONE: re-skin every floating slab (the shelves' slabs, 'branch'-style solids 24 tall painted as mossy stone, and
   the top shelf of rise-climb / rise-climb-over and their dark twins) with a piece that MAY float by its nature. Candidates in the master
   catalog (reference/art/CATALOG-MASTER.csv, column float_class): w3#branch (branch / plank platform, may float, in use), w3-new#shelf-long
   and w3-new#shelf-short (may float, World 3 best, cut but not in the build), w3-props#rootBridge (root bridge, no draw site yet). Look at
   each at Pokey's scale first; pick what reads as a hanging cave platform (slung on roots from the roof, a root bridge, a fungus bracket),
   not as a rock. NO collider moves (the lock and every R1 stay byte-identical: prove it). If none of them fits, say so to '@parent' with
   the stills; an art job is the lead's call.
4. R-165.647, THE SAFE HOLLOW (w3-fall-climb-hollow): from its lip the way down must read SAFE (its floor or a glow visible from the lip,
   or the camera's look-ahead showing it), lit and dark. A still from the lip, upright + sideways.
5. STILLS of every changed brick, lit + dark, upright + sideways, Normal AND Easy, at Pokey's scale: one contact sheet to '@parent'. Look
   at them yourself first as Matt will on a phone.
Messages to the lead only for a question, a red of your own, the freeze, the landed hash, the contact sheet, or the hand-over.
THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93). A
test you commit, you run first. Never change a rule or a test to get past a defect (law 22). THE BOX: 28 minutes or 320k context; a
gate already running at the line finishes, nothing new; the one landing push may follow green gates. At the line: commit, push, EXACT
NEXT STEP at the top of your REPORT (stamped by `TZ=America/New_York date`), report with "Polish check" and "Learned"; late counts to
<branch>-late. Lessons: D15, D40, D151, D153, D168, level.md rules 22-29.
