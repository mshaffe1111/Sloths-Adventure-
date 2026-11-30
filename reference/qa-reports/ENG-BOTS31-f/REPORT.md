# ENG-BOTS31-f: cause L's second shape traced (the toy's first look, not the stage); two real thorn-bed jump defects fixed toy-first (RED 6/84 -> GREEN 84/84); C, B, A, the dip label NOT started; NOT frozen

EXACT NEXT STEP (stamped STAMP): NEXT

## 1. Cause L, second shape: what it really was (box e's toy, frames by FT_FRAMES)
Box e's toy starts him in the air at t 0. Every bot's first look at a stage (FirstTimer.look: 0.8 s ADULT/expert, 1.2 s KID, the child
and the middle) is a blind run (firsttimer.ts:3129 'the first moments of a stage'), and it came while he was on the bank: ADULT ran off
the lip at 592 at t 0.53; the middle stood at 561 and ran off at 588 at t 0.97 (< his 1.2 s look). The real lay never gives a walk-off
inside the first look (box d's note on its own toy said the same). Started mid-stage (`look: 0`), and also standing at 561, where the
middle stood (9 thumbs x 7 bots), no bot walks off the lip. So box e's 'walks off the bank's lip' was the toy's own, not 3-1's.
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
  his time, jumps. Thorns only, so 1-1 (no thorn beds on its bot path) is untouched: proven by tierBots and seedlist below.

## 3. The toy (castBots.test.ts 'come down on a bank short of a thorn bed, he jumps the bed from the bank ...')
Box e's arena and fly start, `look: 0` (mid-stage), plus the standing start at 561 on thumbs k, k+10, k+20. Asserted per run: never on a
thorn bed, no life lost, reaches the vine's storey. 7 bots x 3 thumbs x 4 starts = 84 runs.
COUNTS: RED on a310b0716's bot '# pass 0 # fail 1', 78/84 (CHILD x3, EXPERT x3, fly start). GREEN on da751b067 '# pass 1 # fail 0', 84/84.
Midway (thornsAhead alone) it was RED 75/84 (CHILD easy x9 at 561), the hidden defect above; fixed, not loosened.

## 4. Gates on da751b067
GATES

## 5. The 24 Normal life runs (tree3 = worktree of origin/t-kit-w3a 8bb286369 + this branch's castBots.ts, firsttimer.ts, towerRoute.ts,
`diff -q` identical; GEN2_DRAFT=3-1)
LIFE

## Polish check
Bot only: no drawing, screen, stage or seed list changed. Nothing to shoot.

## Learned
- A toy that starts at t 0 runs inside the bots' first look at a stage (firsttimer.ts:3129). Box e's fly toy did, and half its reds
  (KID, ADULT 'no push back') and the 'L second shape' were that blind run. A mid-stage toy says `look: 0`. Method update (stage-fix.md,
  proposed): every downArena toy that judges what he does in his first 1.2 s sets `look: 0`, or starts him on the storey above.
- A 'pass' can be luck: the CHILD easy fell between bed and bank to the floor the toy counted as the way on. Fixing the jump exposed the
  stand-press defect behind it. Assert on the path, not only the end.
- Measured press distances (aimQ) are presses made moving; any rule that fires them from a stand is out of their data.
Lessons applied: D15 (each toy red traced to its frame before any fix; the first-look red thrown out as the toy's), D59 (every background
run waited for or named), D151 (asserted by property: no thorn bed, no life, reaches the storey; never x positions), D170 (judged on the
24 real runs), CI #93 (every number has its counts line).
