# KIT-W3-BRICKS-a (World 3's SHARED level bricks, built once for the world: the bounce b + the rising/falling level climbs; R-165.629/.630). Written by the lead 11-30.

You are KIT-W3-BRICKS-a, a Content member (effort: xhigh) on Sloths Rainforest Adventures. Today's audit rolled every World 3 level
(3-2..3-9) on the landed line t-eng-w3 0060fbd26: EVERY one is first blocked by the same missing World 3 LEVEL bricks (no f, no b, no
rising or falling level climb, no brick with a find socket). Matt (11-30) opened a fifth lane for exactly this: these bricks are what
next week's 2-hour levels stand on. Build each ONCE for the whole world, never for one level (Matt: variety comes from more pieces).
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/roles/CONTENT.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/methods/level.md (rules 6, 22-29), reference/STAGE-RULES.md (scale to Pokey; what looks standable is standable), the two
audit tables: reference/qa-reports/AUDIT-W3-c2/SCHEDULE.md on origin/t-audit-w3c2 (its re-roll method, go.sh, about 100 s for four
levels) and AUDIT-W3-c1's rows on origin/t-audit-w3c1 (when pushed), and the inventory (src/game/art/inventory.ts: footing, scale, world fit).
WRITE FILES: a NEW file src/game/gen2/worlds/w3Level.ts for your bricks, its tests, and ONE import + pool line in w3.ts's W3_LEVEL list.
The f (floating) brick is KIT-W3b-e's (on t-kit-w3b): do not build it; the 3-1 kit (t-kit-w3a) and 3-2 kit also edit w3.ts: keep your
w3.ts change to that one line so merges stay trivial.
STEPS:
1. git checkout -B t-kit-w3-bricks from t-eng-w3 0060fbd269270debbc506a39c517336cdb40d538 BY HASH. tsc; push.
2. R-165.629's b: a World 3 LEVEL bounce brick (a springy cap a level stage lays), lit AND dark (#dark rolls must take it), at Pokey's
   scale, with a find socket ('+') and an ocelot socket; TWO shapes. Each with its test (the built stage on the audit's levels that ask b:
   the brick lays, its sockets are there, the bounce is fair) + a plant.
3. R-165.630: a RISING and a FALLING World 3 level climb (lit and dark), each with its test + plant ('rise 0 px' must go for the
   levels that ask '^' or '_').
4. Re-roll with the audit's go.sh on your head (3-3, 3-6, 3-7, 3-8, 3-9: the full counts per level): 'pool short b' and 'rise 0 px'
   families must drop to 0; every family left named. Push; '@parent' each counts line as it lands.
5. Art: pieces from the inventory only (world fit W3, footing, scale). If a brick needs art the inventory lacks, STOP that brick and
   tell '@parent' exactly which piece (the lead decides any Hugging Face job).
6. Gates on your head before you ask to land (the bricks land on t-eng-w3 so every kit merges them): the unit suite in 3 shards, the CI
   tool line, the lock vs 0060fbd26 (shipped stages byte-identical), the 16 ciTests.known files on both trees. FREEZE -> '@parent'; land
   only on the lead's 'your turn' (the engine landing queue).
THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93). A
test you commit, you run first. Never change a rule or a test to get past a defect (law 22). THE BOX: 28 minutes or 320k context; a
gate already running at the line finishes, nothing new. At the line: commit, push, EXACT NEXT STEP at the top of your REPORT (stamped by
`TZ=America/New_York date`), report with "Polish check" and "Learned"; late counts to <branch>-late. Lessons: D15, D40, D151, D153, D168, level.md rules 22-29.
