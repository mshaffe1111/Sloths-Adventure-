# ENG-44B: the bot, respawned on a soldiers' hung deck, goes back instead of up. Branch t-eng-44b, base 3d07379e7

**CODE HEAD: b8a64c78e** (bot code and its test only; no engine or stage file). **State:** the fix and its test (RED on the base,
GREEN, five plants, all bite) are in; touched, lock and castBots 1-40 on a scratch merge of t-direct-44 run on it (rows below).
The first head, 4793bc3c7, passed castBots 360/360 but slowed kid Easy by 10 s a run: its line-up step fired on every ledge under a
line (the works' ledge under L1), moving the whole run's timing; b8a64c78e limits it to a soldiers' hung deck (its logs: 4793bc3c7/).

## (a) The cause, file:line on the base 3d07379e7
- **tools/inspect/firsttimer.ts:871** (Progress.relocate, run after every respawn and set-down): his place along the way may be any
  route point EXCEPT a rope's (`!this.pts[i].rope`, FIX-22: a kid on a step under 2-2's rope was followed onto the rope). On 4-4 every
  route point over the white is a rope point (the route is one long rope edge from the works' ledge to the far cliff, route.ts
  lineChains), so a respawn on the small deck under L11 (x 10,210) put him at point 54, x 1,436, the works' ledge 8,800 px back
  (traced: `RELOC at 10210,720 -> 54 {"x":1436,"y":700}`).
- **firsttimer.ts:919** (Progress.target): off a rope, a rope point sends him to where its run of rope points starts, "its ledge's end".
  From the deck that is back along the line.
- The run that showed it (DIRECT-44's castBots, expert Normal 8, on db6baaa8f): respawned on the deck, he jumped up, caught L11, and
  shimmied BACK to its start at x 9,650 and hopped off it into the gust gap; four times, five lives, a rescue (logs/trace-before.txt). The same blind spot also put a relocate at x 12,842 onto the far cliff's point (x 19,970): the "fell back down
  from here 8 times" at x 19,970 in five other failing rows (child N 29, middle N 26, 13, 37, expert N 8).
- linePlan (the brief's word) is read only while he hangs; there was no step for "on ground under a line: up to it".

**Is the respawn spot fair to a person? Yes.** The deck's flag stands under L11, the line in plain view 166 px over his feet; a plain
jump catches it from the deck (hungRow.test.ts: a jump held 0.2 s from the deck catches line A), and the way on along it is the way he
was going. Nothing about the spot needs a change; the bot was wrong.

## (b) The fix (firsttimer.ts on b8a64c78e)
- **lineOverhead()** (:6017): while he is on a soldiers' HUNG DECK (Platform.art 'deck', lay.ts HungRow) or in the air over it up to the line, the
  'line' rope straight over him, at most LINE_JUMP 190 px over his feet (:779). Not on a ledge under a line: there the route's own ledge
  points lead him to its end, as before. Set as **Progress.overLine** every frame and before every relocate (the five calls).
- **Progress.relocate** (:883): under a line (overLine), his place is the nearest of that line's rope points straight over him
  (LINE_OVER: 60 across, 40 up or down, :776; rope points lie at the ledges' height, the deck 20 under it).
- **Progress.target** (:941): under a line, its points are followed as if he hung, never back to the run's start.
- **lineUp()** (:6031, called first on the ground, :4332): on ground under a soldiers' line whose points are his way on, he jumps
  STRAIGHT up to it (the bot's own jump-up-overhead, climbJump steered to his own x; its hold memory holds longer after a short tap).

## Proof (logs/ under this folder)
| bar | counts | log |
|---|---|---|
| the test (hopJudged.test.ts:864): two layouts (the hung toy 4-74, and it with line A run out to 2,600 so no ledge is within a relocate's reach, as on 4-4), every tier, both settings, seeds 1-2: a REAL death (dropped off line B into the mist; the engine's loseLife) with the deck's flag as the checkpoint; then he must catch line A from the deck, never fall off it, never go back past the flag - 60 before he hangs on line B, lose no other life, and reach the shrine unrescued | RED on the base: `# pass 0 # fail 1` (54 lines: every tier went back toward the ledge) / GREEN on b8a64c78e: `# pass 1 # fail 0` (36 runs) | red-base.txt, green.txt |
| plants on b8a64c78e: lineUp off / relocate's line branch off / target's line branch off / a jump toward the route's point, not straight up / "on the deck" only standing, not in the air over it | `# pass 0 # fail 1` each (62, 34, 24, 3, 24 lines) | plant-lineup.txt, plant-relocate.txt, plant-target.txt, plant-straight.txt, plant-air.txt |
| the 8 failing rows of DIRECT-44's castBots, re-run on its head with the fix (scratch) | all 8 PASS, 0 lives (child Easy 8 names two "on a vine with no way on" moments and still passes) | (in this report; the full sweep below) |
| castBots 4-4 seeds 1-40, every bot, both settings, on the scratch merge e44ee20f8 (t-direct-44 db6baaa8f + b8a64c78e) | **359/360** (DIRECT-44's own on db6baaa8f: 352/360). Medians as DIRECT-44's on every row (kid Easy 164.9, middle Easy 176.9). Lives: kid N 14 (14 before), child N 9 (10), child E 10 (13), middle N 4 (12), middle E 3 (3), expert N 3 (6) | castbots-1-40.txt / .jsonl |
| its one failure, kid Normal 3: INHERITED, the identical row on db6baaa8f (a rescue, hanging at x 17,482 "on a vine with no way on", 0 lives, 189.1 s): not a respawn and not a deck; a separate stuck on a hanging line late in the stage, not this brief's | db6baaa8f and e44ee20f8 rows identical | castbots-1-40.jsonl; DIRECT-44 logs/castbots-1-40.jsonl |
| (4793bc3c7, the first head: castBots 360/360, lives down on every tier, but kid Easy +10 s and middle Easy +5 s a run against DIRECT-44's own sweep) | 360/360 | 4793bc3c7/castbots-1-40.txt |
| touched on b8a64c78e. NAMED: its header reads `base ae51d398c` (my touched script kept ENG-44A's base), so its file list is the SUPERSET: every file touched from ae51d398c to b8a64c78e, 473 files, ENG-44A's and ENG-44B's (the list from 3d07379e7 alone would be a subset of it) | `# tests 3799 # pass 3791 # fail 4 # todo 4` | touched.txt (a run cut by the container restart at 373 tests, 0 not ok: touched-b8a64c78e-cut-by-restart.txt) |
| its 4 fails: INHERITED, validate.test.ts's four (route x3, beats x1), the same names and the same base counts as ENG-44A's (`# pass 39 # fail 4` on ae51d398c, ENG-44A logs/validate-base.txt); the lead accepted them at 3d07379e7 | 4 | touched.txt |
| lock on b8a64c78e | `lock: 102/102 stages unchanged` | lock-head.txt |
| tsc, generalitycheck | 0 errors; PASS (26 literals, 26 known) | (run at the commit) |

## Learned
- A bot fix is read on the WHOLE sweep, times too, not only on the rows it was for: 4793bc3c7 passed 360/360 and still moved kid Easy
  10 s a run, because its step fired wherever its test read true (every ledge under a line), not only where the brief's case lives.
- A "place along the way" rule written for one kind of ground (FIX-22: never put him on a rope's line while he stands under it) is wrong
  where the rope IS the only ground: the soldiers' lines over the white. The deck case shows first because a respawn lands there.
- Test the respawn as the game does it: killing him with loseLife while he hung carried his next planned hop through the respawn, a
  failure the game never makes; a real fall into the mist (and on Easy, the life taken while he falls) is the honest test.

## Kid Normal 3 at x 17,482: traced (the lead, 7:38 PM ET; no code change on this branch: a follow-up job if accepted)
**The trace (logs/trace-kid-normal-3.txt, on the merge e44ee20f8; the row is the same on db6baaa8f alone):** off L24's end (18,040) he
caught the hanging line at x 18,240 (165.03), rode it out to its forward end at 18,425 (166.03), and on the way back let go at
18,070 going LEFT (167.23, vx -300), onto L24 behind him at 17,806. Then he went west along L24 to its start and hopped west onto
line 23 (17,482) and line 22 (16,952), until rescued. On the swing the way he meant flipped left, right, left frame by frame.

**The cause: tools/inspect/firsttimer.ts:3157 on 3d07379e7 (:3179 on b8a64c78e), my own ENG-44A line in pastLiana.** For a soldiers'
hanging line it returns `prog.target({..., hanging: true})`: the first route point more than 90 px from him, counted from his place on
the route. His place stays at L24's end while he swings (the route's points along the swing are not followed). On the forward
swing, more than 90 px past that place, the target is L24's end, BEHIND him. That is the very fault ENG-16F fixed for lianas
(pastLiana's own comment: "a route point ON its swing passed under him as it swung him on, so the steer turned him back at the forward
end and the let-go went out facing back"). I bypassed that rule for the soldiers' line because its `on()` test (:3181) reads a point as
on the swing only within 60 px under its foot. The soldiers' route points lie at the ledges' height, 110 px under the foot (y 700,
the foot 590), so none counted as on it, and the liana rule fell through to plain `target(p)`, which sends him to the run's start. The
shortcut was the wrong fix for that. Once he was back on L24 he kept going west: hanging under a line, the way on reads as "below,
close across", so he keeps the way he was going, which was west after the let-go.

**Fair to a person: yes.** The forward end of the swing is 18,425, 15 px short of L25's start (18,440). A let-go on the forward swing
reaches L25, as 359 of 360 runs show, and the level check flies line to hanging line to line (levelCheck.ts lineLinks). A person on a
swing looks where it takes him; nothing in the layout needs a change.

**The follow-up fix I would make (not made):** in pastLiana, a soldiers' hanging line takes the liana rule, with `on()` reaching down
to the route's points at the ledges' height for a `line` vine (the foot + ROPE_RISE, or the line's own y + HANG_DROP band). Its first
point past the swing is then his way on, as on every liana. The test: the lines toy's swing (4-70), every tier, both settings: the
let-go goes out on the forward swing toward line B, never back onto line A. A plant: the shortcut back.
