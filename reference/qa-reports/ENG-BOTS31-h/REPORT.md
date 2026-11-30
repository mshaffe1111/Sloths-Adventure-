# ENG-BOTS31-h: padPause's flick over a thorn bed FIXED toy-first (expert 27 still a PASS); #62 is cause C, not the flick; #35 traced, NOT fixed; C, B, A NOT started; NOT frozen
EXACT NEXT STEP (stamped Mon 11/30 3:11 PM ET): (1) #35 (box f's spot, middle/expert 25, expert 27): toy first. A floor with a bounce mushroom on it
(#36: 834-904 @5773 on #35 796-1011 @5803), a ledge 129 px over it to the right, the route along the floor through the mushroom; he
runs off the ledge's end. RED: bounces > 2 s on its edge with pad {} (expert 27: 9 s, 73.0-81.9); then find why the air steer gives 0
(the route's next point, 603 at 910,5799, is straight under him) and fix it the way a person does (steer over it to the way on, or off
it). (2) Cause C at #62 (§2): towerRoute.ts's leg from #59 onto #62 then left through the 25 px slot under #60's block; toy-first as
TAIL-31-e §3 C. (3) B, A. (4) x40 both settings, tierBots, `seedlist.ts 1-1 --check`, the freeze when the lead says.
## 1. padPause's flick over a thorn bed (the inherited red): FIXED, toy-first
- Toy trace (CHILD easy trial 3, thumbs 1-3, the same each): the flick fires at t1.30 from 804,500 on 9003 (677-881): the lip 77 px
  off, the bed 96 px, its far side 181 px from him; jumpFor gives a single (its gap, 97 px, is read from the LIP, firsttimer.ts:1752-1760),
  and a held single reaches 145 (reachJumpHeld(0)). He comes down in the bed at 957. The root: the flick jumps from his STAND with a
  jump judged from the lip.
- Expert 27 trace (probe on every flick): box g's guard (`!thornsAhead(p, dir, 88)`) changed ONE flick: t36.73 from 603,2349 on #16
  (600-683), 3 px from its lip, the bed's far side 27 px off. Taking that right flick away diverted the run; the #62 loop is there
  either way (§2), so box g's "rescue at #62" was downstream of #16, not of #62.
- Rule (what a person sees: how far the far side of the thorns is from where he stands): `bedPastReach` (firsttimer.ts, by
  thornsAhead): a thorn bed starting within 88 px whose far side, measured from HIS x, is past the jump jumpFor gives him (single or
  double; held on Easy) = no flick from here; he walks on and the edge's own plan takes the lip. Thorns only: a short jump over a plain
  drop lands lower on the way down (#62's flicks go down), which is not a hurt.
COUNTS: toy RED on 126bd5197 '# tests 2 # pass 1 # fail 1', EXIT 1, CHILD easy thumbs 1-3 trial 3 'on a thorn bed'
(toy-RED-126bd5197.out); GREEN on 84d35c21b '# tests 2 # pass 2 # fail 0', EXIT 0 (toy-GREEN-bedPastReach.out). 3-1 expert 27: PASS
163.1 s, 0 rescues, 0 lives (expert-27-fix.jsonl; box g's no-guard row was the same).
## 2. #62 (expert 27, 7 flick-pauses 138.9-151.5 s): cause C, the route, not padPause
#62 is a thin ledge (824-895 @9535) in a pocket: #60's block (683-824, 9420-9510) is 25 px over it on the left, #59's face (895, top
9465) on the right. Route points 997-1012: 875,9518 -> 865,9535 (on #62) -> 842,9543 -> 820,9551 ... 571,9636: the leg slants left
through the 25 px slot under #60's block. He presses left (vx 0, the block), hops up onto #60 (830,9420), downEndOf takes the first route
point under him off the wood (on #62, to his right) and steps off #60's RIGHT end back into the pocket; about 1.6 s a loop. The flick
there never fires (the route target is 62 px down). Fix belongs to towerRoute.ts (TAIL-31-e §3 C). NOT FIXED.
## 3. #35 (box f's new spot): traced, NOT fixed
Expert 27: he runs off #34's left end (1011, vx -285) and comes down at 920,5799 on the right edge of #36, a BOUNCY mushroom (834-904
@5773) standing on #35; he bounces 5799 <-> 5605 for 9 s (73.0-81.9) with pad {} and drifts 903 -> 917, then lands on #35 and goes on.
The route (599-618) runs left along #35 at ~5800 through the mushroom's body. 'nothing in the way the bot can see' is the bounce.
A draft toy of it (toy35-draft.ts.txt, NOT a test) does NOT reproduce: 30 runs (5 bots x trials 0-5), longest bounce 0.4 s, every
run ended on its catch floor: the arena is not yet the real one (the mushroom's bounce data, his take-off). Next box starts there.
## 4. The 24 Normal life runs (GEN2_DRAFT=3-1; tree3 = worktree of 8bb286369 + this branch's castBots.ts, firsttimer.ts, towerRoute.ts,
`diff -q` identical to 84d35c21b), vs box g's head e8822cf14 (ENG-BOTS31-g/life-e8822cf14-*.jsonl):
| bot | PASS | lives | rescues | stall spots |
|---|---|---|---|---|
| child (5) | 2/5 -> 2/5 | 0 -> 0 | 4 -> 4 | 5 -> 5 |
| middle (6) | 1/6 -> 1/6 | 0 -> 0 | 7 -> 7 | 11 -> 11 |
| expert (13) | 7/13 -> 7/13 | 0 -> 0 | 9 -> 9 | 15 -> 17 |
| total | 10/24 -> 10/24 | 0 -> 0 | 20 -> 20 | 31 -> 33 |
Rows: life-fix-*.jsonl (each ends '# EXIT 0'). One row moved: expert 4 (rescues 3 -> 3, no life): the new rule fired there once (t83.73,
330,6263 on #41 223-403, a bed whose far side was past his reach: he walked on, no hurt); after it the run's stalls read #96, #56, #59,
#59, #111 (was #56, #59, #111). #96 (8008) is 1,700 px further down: downstream of the changed path, NOT traced to its frame.
## 5. Gates (84d35c21b, worktree)
tsc EXIT 0. Importers (castBots.test, src/game/gen2/darkBots.test, firsttimer.test, src/game/firstTimerBot.test, --test-concurrency=1):
'# tests 86 # pass 86 # fail 0', EXIT 0, 464 s (importers-84d35c21b.out): box g's one fail (86/85/1) is gone. My first importer run had two wrong paths (tools/inspect/ for both): node ran the two it found, '# tests 36 # pass 36', EXIT 0;
it is NOT a count, overwritten by the run above. tierBots: '# tests 9 # pass 9 # fail 0', EXIT 0 (tierBots-84d35c21b.out). Not run: x40 (steps 2-3 not all green: #35, C, B, A open), seedlist 1-1, the full
suite, draw/clip/kbd (no drawing changed).
## Polish check: bot only (no drawing, screen, stage or seed list changed); nothing to shoot.
## Learned
- Trace the guard's every firing on the row it broke before naming where it broke: box g's guard changed one flick (#16, 3 px from a
  lip) and the rescue came 100 s later at #62, a route defect. A FLICK_PROBE line at the decision (env-gated, scratch only) found it in
  one 10 s run.
- `node --test` with a path that does not exist runs the rest and exits 0: every test count is checked against the expected total
  (here 86) before it is a count. Method update (gates.md, proposed): the importer set's paths written once, with its test total.
- jumpFor's gap is read from the lip: any jump fired from a stand short of the lip needs the distance from his x (bedPastReach).
Lessons applied: D15 (both flicks traced to the frame before the rule), D59 (every background run waited for or named), D151 (the toy
asserts by property: no thorn bed, no life, the storey reached), D170 (the 24 real rows judged the toy fix: 23 unchanged, the one
changed row named), CI #93 (every number with its counts line and file).
