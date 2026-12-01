# ENG-BOTS31-i (STOPPED by the lead, usage limit): cause C (#62) FIXED toy-first, its step-up refinement PARTIAL (gates not rerun); #35 REPRODUCED (toy RED) and traced to the dark's air stop, NOT fixed; B, A NOT started; NOT frozen
EXACT NEXT STEP (stamped Tue 12/1 10:39 AM ET): (0) on the head (step-up refinement, §1b): the importer set (expect '# tests 88'), tierBots,
`seedlist.ts 1-1 --check` (stopped UNRUN this box); trace child 25 (PASS on ff6e08f64, rescues 1 on the refinement). (1) #35, toy35.ts.txt (RED: child 10.4 s, child Easy 10.4 s, expert 12.2 s): the fix is the
dark's stop taken BEFORE the mushroom, not in its bounce (§2). On #35 short of the bounce mushroom with the way on over it, a walk into
it is a jump he does not press (glowJump's pattern, firsttimer.ts:4010): his bounce's landing (#88 609-789 @5950, its rim 609 dark,
light 1159 asleep) is read as that jump's landing, and he stands on #35 right of the mushroom until it is lit. Then GREEN with the toy's
end at x < 834 and no to-and-fro (the steer-off try below made one). Cause A (when light 1159 wakes: ~81.9 s on expert 27) decides
whether that stand ends. (2) B (padPause re-arm + wrong-way dir). (3) the 24 life runs, then x40 both settings, tierBots, seedlist.
## 1. Cause C (#62): FIXED, toy-first (towerRoute.ts dropTo)
- Traced (probe62.mts.txt, scratch tree = t-kit-w3a 8bb286369 + t-eng-w3 0cf2f2622 + this branch's bot files, GEN2_DRAFT=3-1, seed 27):
  from #59 (895-1082 @9465) the way dropped off its left end onto #62 (824-895 @9535); from #62 both ends are shut (#60's block
  683-824 @9420 h90 is 25 px over it, gen2 tower.ts walledEnd; #59's face on the right), dropTo broke, and the leg's exit was pushed
  as a slant (865,9535) -> (458,9675) through #62 and the 25 px slot.
- Rule (what a person does): a drop toward the way on that lands on wood with no way off (both ends walled or over nothing) is a
  pocket: he jumps from where he stands onto wood toward the way on, up to a single's rise (JUMP_RISE - 8) across a gap <= ACROSS, and
  goes on from it. Corners now: (903,9465) -> (816,9420) on #60 -> (691,9420) -> (653,9675) on #61 -> (458,9675).
- COUNTS: toy (castBots.test 'the route never runs through a slot lower than his body') RED on 96fdfc859 '# tests 1 # pass 0 # fail 1',
  EXIT 1 (toyC-RED.out); GREEN on ff6e08f64 '# tests 1 # pass 1 # fail 0', EXIT 0 (toyC-GREEN.out). Expert 27 Normal: PASS 163.1 s with
  #62's stall -> PASS 148.8 s, #62 gone (expert-27-before/afterC.jsonl). The w3 merge alone moved nothing on that row (same 163.1 s row).
## 1b. PARTIAL: the pocket rule misfired on seed 25 (my own regression) and was refined
- ff6e08f64 read #50's left end (870-1049 @8059) as shut: #138 (672-852 @8035) is a 24 px step up whose body lies inside his height; the
  way went up onto #101 and 800 px round (expert 25: stalls 2 -> 5, 218.3 -> 257.7 s). Refined: an end walled only by a step up within
  HOP (60 px) is a way off. Toy (castBots.test '...a step up within a hop is no pocket') RED on ff6e08f64 '# tests 1 # pass 0 # fail 1'
  EXIT 1 (toyStep-RED-ff6e08f64.out); GREEN '# tests 1 # pass 1 # fail 0' EXIT 0 (toyStep-GREEN.out); the 4 route toys 4/4 in scratch.
  Corners: seed 27 #62 fix kept; seed 25 #50 detour gone, the 10156 pocket kept. Importers/tierBots NOT rerun on it.
## 2. #35: reproduced, traced to the frame, NOT fixed
- probe35c.mts.txt on expert 27: at t73.10 (his first bounce off #36's right edge, x 905.1 y 5773, v -172,-830) glowWait (firsttimer.ts:3977) takes the
  dark's stop FROM THE AIR (R-165.580) for #88's left rim (609 @5950, light 1159 asleep, landing 555,6090): his steered fall would land
  on #88 past where he can stop. The air stop then returns {} (let go) every frame; a let-go over a bounce mushroom bounces him, he is
  never grounded, so the stop never turns into the ground stop: 9 s of bounces until the light wakes. ('nothing in the way the bot can
  see' was the stop's {}, not overSmall: overSmall was never reached.)
- Toy (toy35.ts.txt, castBots.test shape, NOT in the suite): the real pieces, the rim and its sleeping light, started at the traced
  frame. RED '# tests 1 # pass 0 # fail 1', EXIT 1 (toy35-RED.out): child 10.4 s, child Easy 10.4 s, expert 12.2 s; middle 1.0 s.
  Box h's draft lacked the dark rim, which is why it never reproduced.
- Tried and REVERTED (not committed): in the air stop, over a mushroom, steer off it away from the rim. Bounce gone (max 0.8 s) but the
  child then went to and fro (DBG35 trace): off right, onto #35, the stop dropped (#88 is not his piece), walked left into the mushroom,
  bounced, the air stop again, off right... 15 s at x 946. Not a fix: the stop belongs on #35 before the mushroom (EXACT NEXT STEP).
## 3. The 24 Normal life runs (scratch tree as §1; before = box h's bot files, after = + C), rows life-{before,afterC}-*.jsonl, each '# EXIT 0'
| bot | PASS | lives | rescues | stall spots |
|---|---|---|---|---|
| child (5) | 2/5 -> 3/5 | 0 -> 0 | 4 -> 2 | 5 -> 3 |
| middle (6) | 1/6 -> 1/6 | 0 -> 0 | 7 -> 7 | 11 -> 10 |
| expert (13) | 7/13 -> 7/13 | 0 -> 0 | 9 -> 8 | 17 -> 16 |
| total | 10/24 -> 11/24 | 0 -> 0 | 20 -> 17 | 33 -> 29 |
| refined (life-afterC2-*.jsonl, each '# EXIT 0') | 10/24 (child 2/5, middle 1/6, expert 7/13) | 0 | 18 (3, 7, 8) | 28 (4, 11, 13) |
Better: child 25 (rescues 2 -> 0, PASS), expert 9 (2 -> 1), expert 24 and 27 (stalls gone). WORSE, NOT traced: expert 25 (rescues 1 -> 1,
stalls 2 -> 5: #138 672-852@8035, #53 x2, #58 817-1036@9430 new; 218.3 -> 257.7 s); expert 20's stall moved #57 -> #100. The 'before'
column is this tree (w3 merged): it equals box h's table (10/24, 20, 33). Refined: expert 25 back to 2 stalls (215.2 s); child 25 lost
its PASS (rescues 1): NOT traced.
## 4. Gates (ff6e08f64; only tools/inspect/towerRoute.ts and its test changed)
On ff6e08f64: importers (castBots.test, darkBots.test, firsttimer.test, firstTimerBot.test, --test-concurrency=1) '# tests 87 # pass 87
# fail 0', EXIT 0 (86 + the C toy; importers-ff6e08f64.out). tierBots '# tests 9 # pass 9 # fail 0', EXIT 0 (tierBots-ff6e08f64.out). tsc EXIT 0.
seedlist 1-1 --check: STOPPED by the lead's stop, UNRUN. On the refined head: tsc only.
Not run: x40 (#35, B, A open), the full suite, draw/clip/kbd. Polish check: bot only (no drawing/screen/stage/seed list); nothing to shoot.
## Learned
- Probe the branch, not the guess: three toys of #35 passed until a one-run probe of glowWait/overStop named the rim (#88's, a piece he
  never stood on) and its light. Start a stall's toy from the traced frame's state (fly x,y,vx,vy) with every input that branch reads.
- A rule that sends him off a spot is judged for where it sends him next: the steer-off cured the bounce and made a to-and-fro.
Lessons applied: D15 (both spots traced to the frame first), D59 (every background run waited for), D151 (toys assert by property),
D170 (the 24 real rows judged the toy fix; the one worse row named), CI #93 (every number with its counts file).
