# ENG-BOTS31-f: two thorn-bed jump defects fixed toy-first (RED 78/84 -> GREEN 84/84); cause L's second shape (the middle's look past the bed) traced, NOT FIXED; C, B, A, the dip label NOT started; NOT frozen
EXACT NEXT STEP (stamped Mon 11/30 2:27 PM ET): (1) The 24 Normal life runs on da751b067's bot, NOT RUN (my box ran out): tree3 is
ready at /tmp/claude-0/tree3 (worktree of 8bb286369 + this branch's castBots.ts, firsttimer.ts, towerRoute.ts, `diff -q` identical;
remake it if the container is new). Run `GEN2_DRAFT=3-1 npx tsx tools/inspect/castBots.ts --stage 3-1 --bots child --setting normal
--seeds 1,2,17,25,35 --json` (middle: 2,11,25,27,32,38; expert: 1,4,5,9,12,15,17,20,24,25,26,27,34), check the header reads 'the floor
100 s (... a climb, 20 s short)', and set the table against ENG-BOTS31-e's AFTER (PASS 9/24, lives 0, rescues 21, stall spots 28).
(2) Then causes C, B, A and the dip label (TAIL-31-e §3 on origin/t-tail-31e 89bb0e09e), toy first each, in that order: none started.
(0) FIRST, cause L's second shape, NOT FIXED (§1): firsttimer.ts tier edge, `past` (the look past his floor's end) counts water only
(FIX-21); a thorn bed is a gap too: `past = ... && (wet(...) || this.thornsAhead(p, dir, look))`. Toy RED first: box e's fly start with
the REAL look (no `look: 0`) is RED for MIDDLE x3 (walks off at 588, t 0.97, after his 0.8 s look); my 84-run toy does not catch it (its
aim draws never passed 116 px). Then the 24 life runs. (3) x40 both settings, then the freeze.
## 1. Cause L, second shape: what it really was (box e's toy, frames by FT_FRAMES)
Box e's toy starts him in the air at t 0, so the landing comes near each bot's first look at a stage (FirstTimer.look, a blind run,
firsttimer.ts:3129; 0.8 s ADULT, expert and middle, KEPT_ADULT; 1.2 s KID and the child). ADULT ran off the lip at 592 at t 0.53: inside
his look, the toy's own. The MIDDLE is REAL, NOT FIXED: he stood at 561 (20 px short) and at t 0.97 (after his 0.8 s look) ran on at
vx 285 and walked off at 588 into bed #9002. His edge look was 148 px (a drawn 'run' press distance): 561 + 148 = 709 came down on bank
#9003 past the 96 px bed, so `ahead` read floor and no edge was seen. The look's check past his floor's end (`past`) counts water only
(FIX-21, firsttimer.ts tier edge). A probe print showed 'look 148 ahead true' at 561-588. My first verdict ('the toy's first look' for the
middle too) was wrong: I took middle's look for the kid's; FT_MIDDLE is KEPT_ADULT. Caught before the report, by reading the object.
What the mid-stage toy did show, both real and both mine to fix:
- EXPERT (3/3 thumbs): carryToLip set him down at a stand at 505, 76 px short of the lip. His edge plan drew 'run'; its press distance
  (aimQ, presses made at a run, 91+ px) fired at once, a standing jump with no run-up, short into the 96 px bed #9002.
- CHILD (3/3): over the second bed (#9004, 97 px) at a run, `needs` (firsttimer.ts startJump) read one point, his press distance + 100 px,
  which came down on the far bank and read 'floor': a tap's hold from 57 px short, into the bed. Box d fixed the same read only for the
  carried jump.
- Hidden under the CHILD fix: CHILD easy (9/9 from 561) had 'passed' by luck, a tap short that dropped him between the bed and the bank
  to the storey floor. Held, he cleared bed 1, stood 113 px short of bed 2 and fired a 'run' press from the stand: the EXPERT's defect
  outside the carry.
## 2. The fixes (tools/inspect/firsttimer.ts)
- edgePlan: at carryToLip's spot every non-stand edge is a stand (box d turned 'late' only); he walks to his stand distance, stands, jumps.
- thornsAhead (new): a thorn bed (pit 'hurt') is the first wood under his path past his wood's end, every 8 px, to his press distance
  + 100 px. startJump's `needs` reads it (a person sees thorns between and holds the jump).
- The tier edge: a 'run' press at a stand (|vx| < 10) with thorns ahead becomes a stand: he walks on (next frame's stand look), stands
  his time, jumps. Thorns only; 1-1's bots did not move (tierBots replays all 200 calibration runs exactly, §4).
## 3. The toy (castBots.test.ts 'come down on a bank short of a thorn bed, he jumps the bed from the bank ...')
Box e's arena and fly start, `look: 0` (mid-stage), plus the standing start at 561 on thumbs k, k+10, k+20. Asserted per run: never on a
thorn bed, no life lost, reaches the vine's storey. 7 bots x 3 thumbs x 4 starts = 84 runs.
COUNTS: RED on a310b0716's bot '# pass 0 # fail 1', 78/84 (CHILD x3, EXPERT x3, fly start; the toy file and arena the same, only firsttimer.ts swapped back). GREEN on da751b067 '# pass 1 # fail 0', 84/84.
Midway (thornsAhead alone): RED 75/84 (CHILD easy x9 at 561), the hidden defect above; fixed, not loosened.
## 4. Gates on da751b067
- The importer tests (castBots.test, src/game/gen2/darkBots.test, firsttimer.test, src/game/firstTimerBot.test, --test-concurrency=1):
  '# tests 85 # pass 85 # fail 0', EXIT 0 (box e's 84 plus my toy). importers-da751b067.out.
- tierBots: '# tests 9 # pass 9 # fail 0', EXIT 0: the 200 calibration runs replay exactly, so 1-1's bots did not move. tierBots-da751b067.out.
- `seedlist.ts 1-1 --check`: RUNNING at my line (started 2:21 PM ET after tierBots); NOT counted here. Its totals go to t-eng-bots31-late
  (seedlist-1-1-da751b067.out) when it ends; until then 1-1's seed list is unproven on this hash.
- tsc clean. Not run: the full suite, drawcheck/clipcheck/kbdcheck (no drawing or screen changed), x40, the freeze shards.
## 5. The 24 Normal life runs (tree3 = worktree of origin/t-kit-w3a 8bb286369 + this branch's castBots.ts, firsttimer.ts, towerRoute.ts,
`diff -q` identical; GEN2_DRAFT=3-1)
NOT RUN (the box ran out before it; the EXACT NEXT STEP has the recipe). No life-run number in this report is mine.
## Polish check: bot only (no drawing, screen, stage or seed list changed); nothing to shoot.
## Learned
- A toy that starts at t 0 runs into the bots' first look at a stage (firsttimer.ts:3129): ADULT's walk-off and likely box e's KID/ADULT
  'no push back' were that blind run. Read each bot's own look from its object, never by analogy (my own miss above). A mid-stage toy says `look: 0`. Method update (stage-fix.md,
  proposed): every downArena toy that judges what he does in his first 1.2 s sets `look: 0`, or starts him on the storey above.
- A 'pass' can be luck (CHILD easy fell between bed and bank to the toy's floor); fixing the jump exposed the stand press behind it.
  Measured press distances (aimQ) are presses made moving: a rule that fires one from a stand is out of their data.
Lessons applied: D15 (each toy red traced to its frame before any fix; the first-look red thrown out as the toy's), D59 (every background
run waited for or named), D151 (asserted by property: no thorn bed, no life, reaches the storey; never x positions), D170 (judged on the
24 real runs), CI #93 (every number has its counts line).
