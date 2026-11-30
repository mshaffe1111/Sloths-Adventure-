# ENG-PLACE-b (the pipeline's placement rules, box b: topUpFoes' teach window and banks (R-165.638), sectionSeconds by the lead's ruling (R-165.640), every gate once, FREEZE and land). Written by the lead 11-30.

You are ENG-PLACE-b, an Engine member (effort: xhigh) on Sloths Rainforest Adventures. Box a (t-eng-place 6c217e9e8, code 75c9b6771, base
t-eng-w3 0060fbd26) fixed two of four placement faults for every level, with plants: R-165.616 growPlan never doubles the signature
(growSpread 1/3 -> 3/3) and R-165.640 Easy's cut passes asked animals (easyAsk red -> green). 3-2 is blocked ONLY by this box's work
now: a top-up ocelot 116 px after its glow teach line (8/16 rolls). Fix it once, for the whole game.
Messages to the lead go to session_id '@parent' (send_message), never to a name in a file; they carry no clock times. Call
ReadNotifications whenever a notice says notifications are pending, at every push, between steps and before every report; a message
that starts "NOT A STOP" is a delivery: read it, then carry on.
EVERY reference/ doc named below (except your own qa-reports folder) is read from the LEAD'S BRANCH:
`git fetch origin ccr-44890de1-9ymp4v && git show origin/ccr-44890de1-9ymp4v:<path>`.
READ FIRST (lean): reference/roles/README.md, reference/roles/ENGINE.md, reference/LAWS.md, reference/LESSONS.md (tail -40),
reference/methods/level.md (rule 6), reference/methods/gates.md (last sections: a shard's totals name a file it holds),
reference/methods/dispatch-packet.md (last sections), then ONLY the top EXACT NEXT STEP of reference/qa-reports/ENG-PLACE-a/REPORT.md on
origin/t-eng-place 6c217e9e8, and t-eng-place-late (box a's suite shards and castBots 1-9 head vs base, running at its line).
THE LEAD'S RULINGS on box a's designs:
- FAULT 2 (R-165.638, topUpFoes pipeline.ts:4127): YES as designed. Pass the stage's TEACH hints in; refuse a top-up x in [hint x, end],
  end = max(hint x + 800, the first standing socketed animal at or past hint x), CAPPED at hint x + 2400. And no top-up on a section's
  ENTRY or EXIT piece (types.ts:825-826) while that section has a main piece that is neither. The plant is a TOY (entry bank + middle
  floor + exit bank, and a toy teach tip), red first, then the fix; not the mixKit foe brick (its spiders are allowed by the rule).
- FAULT 4 (R-165.640, sectionSeconds :2154): YES, your 'could fill' rule: count a socket's fight only if some creature in the stage's
  cast (castRows) passes its allow and maxThreat, AND its node is dialled (threatLeft) or the socket's chance > 0. A toy each way + plant.
  3-3's shelves (chance 0 since 00ed7ea06) keep working; prove it.
- ADDED (box a's late counts, after the packet): castBots 1-9 head vs base PASS 40/40 every tier both settings, Normal identical,
  Easy hits move a little (adult 222 vs 213, middle 47 vs 56, child 99 vs 104), no floor breach: 1-9's move is JUDGED OK by the lead.
  But fault 1 (growPlan) moves the FULL SEARCH on seeds that grow: seedList.test.ts:49 ('1-1 seed 769 / 47629: replay differs from its
  search: rebuild the list') and yield.test.ts:67 (the planted case gone). Play replays stored plans, so the lock shows 1-1 unchanged.
  RULING: first run both ALONE on the base 0060fbd26 (are they fault 1's? name it). If they are: rebuild the 1-1 proven list with
  tools/engine/seedlist.ts (release.md step 6's widened pin grep, D151), with the before/after list diff in your REPORT (seeds kept,
  dropped, added, and why each dropped seed no longer replays); `seedlist.ts 1-1 --check` green; tierBots green (if any 1-1 PLAY change
  shows, re-run the calibration and recommit calibration-main.jsonl, BOTS.md); re-pin yield.test's plant BY PROPERTY, its intent unchanged.
  Never loosen either test (law 22). w1Arc19.test.ts:191 is the R-165.312 TODO, inherited.
STEPS:
1. git checkout -B t-eng-place origin/t-eng-place (must be 6c217e9e8; code 75c9b6771). npm install --legacy-peer-deps first. Read box a's
   late counts (t-eng-place-late: the 3 shards with their totals lines, castBots 1-9 head vs base). Judge 1-9's move (box a's fault 3) by
   castBots head vs base (D170; the lead judged it OK from box a's late counts: name it in your REPORT). THE LINE MOVED: t-eng-w3 =
   b3c361eee (the moonlight stair landed); merge it by hash before you freeze, and run the lock against it.
2. Fault 2, then fault 4, test first each.
3. PROVE ON 3-2's REAL ROW (on a scratch merge of origin/t-kit-w3b f3ab61d16 (3-2 with its story rows), never pushed there): fault 1 (S laid once, no empty copy;
   KIT-W3b box7/grow32.txt's probe) and fault 2 (w3Teach32 glow: no top-up between the line and its thing, 16/16). R1 on that scratch
   (16 rolls, full counts): the quiet line family should be gone. Send '@parent' that R1 line.
4. EVERY GATE ONCE on the final head: suite 3 shards, the CI tool line, tipwalk, registrycheck, tierBots, the lock vs 0060fbd26 (every
   moved stage named and judged by castBots head vs base), the 16 ciTests.known files on both trees, drawcheck. FREEZE -> '@parent' with
   every totals file; land on 'your turn' (the queue is ahead of you; merge the line by hash when it moves).
Messages to the lead only for a question, a red of your own, the 1-9 judgement, the 3-2 R1 line, a freeze or the hand-over.
THE BAR: every red named with its file:line, yours or inherited (run alone on the base). No claim without its counts line (CI #93). A
test you commit, you run first. Never change a rule or a test to get past a defect (law 22). THE BOX: 28 minutes or 320k context; a
gate already running at the line finishes, nothing new; the one landing push may follow green gates. At the line: commit, push, EXACT
NEXT STEP at the top of your REPORT (stamped by `TZ=America/New_York date`), report with "Polish check" and "Learned"; late counts to
<branch>-late. Lessons: D15, D59, D92, D151, D153, D168, D170, CI #93.
