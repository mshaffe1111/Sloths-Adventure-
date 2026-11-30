# ENG-BOTS31-g: the tier edge's walk-off over a thorn bed FIXED toy-first; the dip label FIXED; one guard of mine taken out (it cost a real roll); C, B, A NOT started; NOT frozen
EXACT NEXT STEP (stamped Mon 11/30 2:53 PM ET): (0) tierBots on e8822cf14 was RUNNING at my line; its counts go to t-eng-bots31-late. (1) OPEN RED, inherited: padPause's flick (firsttimer.ts:3284, `!floorAt(p.x + 80)`
-> a jump from where he stands) fires over a thorn bed from 77 px short of a 97 px bed: castBots.test 'come down on a bank short of a
thorn bed', CHILD easy trial 3 x3 thumbs (186/189 on e8822cf14). My guard (no flick when thornsAhead 88 px) made the toy GREEN 189/189
but turned 3-1 expert 27 from PASS (163.1 s) into a rescue: two stalls on #62 (824-895 @9535, 71 px, 'a drop of 140 px ahead'), where
the flick was right. Taken out (§3). Next: trace #62 on expert 27 (FT_FRAMES; its stall is there on da751b067 too, 8 s) and the toy's
flick to the frame; the rule that tells them apart comes from those two traces, not a guess. (2) Causes C, B (TAIL-31-e §1 Stall B: trace
which landing re-arms padPause first), A: not started. (3) x40 both settings, `seedlist.ts 1-1 --check` (box f's never finished: the late
file is empty), then the freeze.
## 1. The middle's tier-edge walk-off (box f's open red): why box f's toy never caught it, and the fix
- The bot's own draws (edge plans) come from `this.r` (firsttimer.ts:1571, seeded by the run's seed and `trial`); the toy's thumb `k`
  seeds Math.random only. So every thumb of box f's toy drew the SAME edge plan per bot (the middle: 'stand', look 63), and the look
  that spans the bed was never drawn. downArena now takes `trial`; the 561 stand runs trials 1-5 too (7 bots x 3 thumbs x 9 = 189).
- Traced (probe at the tier edge): EXPERT trial 5, a 'run' plan, look 118 from 561 -> 679 on far bank #9003: `ahead` floor, he ran
  on and walked off at 588 at vx 285: box f's middle shape exactly (box f's had look 148). CHILD trial 3 ('run', aim 0) also fell in.
- Fix (firsttimer.ts tier edge, `past`): the look past his floor's end counts a thorn bed as it counts water (FIX-21): `wet(...) ||
  this.thornsAhead(p, dir, look)`. Thorns only: the pit-gap note above it stands.
COUNTS: RED on 3ea2c757b '# pass 0 # fail 1' 180/189 (CHILD x3, CHILD easy x3, EXPERT x3; toy-RED-3ea2c757b.out). `past` alone: 186/189
(CHILD easy trial 3 left; toy-past-only.out). With the guard of §3 too: GREEN '# pass 1 # fail 0' 189/189 (toy-GREEN-c8088ca50.out).
## 2. The dip label (TAIL-31-e §0): FIXED, label only
On a tower, wood straight over his head as low as the sides' is the storey above: no dip (dipHere). Off towers as it was, so 1-1 can
not move. Toy castBots.test 'the storey over his head on a tower is no dip; a hollow still is': RED '# fail 1' ('in a dip 174 px
deep'), GREEN '# pass 1' (dip-RED.out, dip-GREEN.out). Nothing decides on `dip` (it feeds the stall records only).
## 3. The 24 Normal life runs, tree3 (/tree3: worktree of 8bb286369 + this branch's castBots.ts, firsttimer.ts, towerRoute.ts, `diff -q`
identical), GEN2_DRAFT=3-1, --json. THE HEAD e8822cf14 (box f + `past` + the dip label), vs box e's AFTER (638ae3f6a):
| bot | PASS | lives | rescues | stall spots |
|---|---|---|---|---|
| child (5) | 2/5 -> 2/5 | 0 -> 0 | 4 -> 4 | 5 -> 5 |
| middle (6) | 0/6 -> 1/6 | 0 -> 0 | 8 -> 7 | 9 -> 11 |
| expert (13) | 7/13 -> 7/13 | 0 -> 0 | 9 -> 9 | 14 -> 15 |
| total | 9/24 -> 10/24 | 0 -> 0 | 21 -> 20 | 28 -> 31 |
Rows: life-e8822cf14-*.jsonl. The storey stalls now read 'the way on is N px down' with no false dip. Earlier, c8088ca50 (with the guard):
Under --json castBots sets the floor to 0 and prints no header (castBots.ts:139): box f's header check cannot be made that way; every
PASS time in both tables is over 100 s (lowest 152.8, 19 passes). BEFORE = box e's AFTER (638ae3f6a); box f's bot (da751b067) was never run on all 24.
PASS 9/24, lives 0, rescues 20, stall spots 33 (child 2/5 0 3 4; middle 1/6 0 7 11; expert 6/13 0 10 18).
Rows: life-c8088ca50-*.jsonl. Changed rows there vs box e: middle 27 PASS (new); expert 27 PASS -> rescued (mine, §0 (1)); a NEW stall
spot #35 (796-1011 @5803/5839, 'nothing in the way the bot can see') on middle 25, expert 25, expert 27: it is there on da751b067 too
(expert-25-27-da751b067.jsonl: expert 25 rescued there), so it is box f's, NOT traced. expert 27 with the guard out: PASS 163.1 s,
0 rescues (expert-27-noguard.jsonl), the guard's cost proven on one row.
## 4. Gates
tsc clean on e8822cf14. The importer tests (castBots.test, darkBots.test, firsttimer.test, firstTimerBot.test, --test-concurrency=1) on
e8822cf14: '# tests 86 # pass 85 # fail 1', EXIT 1 (importers-e8822cf14.out): the one fail is the bank-lip toy, CHILD easy trial 3 x3,
the OPEN defect of §0 (1), not hidden. My two earlier runs straddled edits (each file loads firsttimer.ts when it starts): stopped, no
count claimed. tierBots on e8822cf14: RUNNING at my line, late. roadmapcheck and timecheck cannot run in this shallow clone (both say
so). Not run: x40, seedlist 1-1, the full suite, draw/clip/kbd (no drawing changed).
## Polish check: bot only (no drawing, screen, stage or seed list changed); nothing to shoot.
## Learned
- A toy's "thumbs" must vary what decides: here the bot's own rng (trial), not Math.random. Box f's 84 runs were 7 runs x 12 copies.
  Method update (stage-fix.md, proposed): every downArena toy that judges a drawn plan varies `trial`, and says which rng each knob seeds.
- A toy GREEN is not a fix until the real rolls agree: my no-flick guard won the toy and lost expert 27. One row re-run with the
  change taken out proved it in 30 s. Run the life rows before calling a toy fix done.
- A gate run from the working tree while you edit belongs to no hash: run gates from a worktree or wait to edit.
Lessons applied: D15 (each red traced to its frame before its fix: the expert's look, the child easy's flick), D59 (every background
run waited for, stopped and named, or handed to late), D151 (asserted by property: no thorn bed, no life, the storey reached; dip null),
D170 (the 24 real runs judged the guard and overruled the toy), CI #93 (every number has its counts line and file).
