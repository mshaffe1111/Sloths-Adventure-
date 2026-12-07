# ENG-33K: the bots' dodge under a giant that walks TOWARD him

Engine builder ENG-33K. Start 9:25 PM ET Sun 12-06 (TZ date). Head: `t-eng-33k` = origin/t-eng-33i `cb9795b77` + three code commits
(`4d85fc5a` the red test alone, `3eaf0058` the fix and its plant, `0c841e96` one line taken from 33J's patch: the ADDENDUM). Every line below is CHECKED by me unless it says REPORTED.
The pushed branch then merges origin/t-eng-33i `d397d24e` (three docs-only commits after cb9795b77: `git diff cb9795b77 d397d24e --
src tools package.json` is empty, CHECKED), so the code the proof ran on (3eaf0058) is the code of the branch's head.

## MORNING JOB, 7:08 AM ET Mon 12-07: ENG-33L's closing-dark test onto t-eng-33k (test only)
All CHECKED by me, two clean worktrees of `6179388a` (4197b812 + the test, applied with `git am` from
origin/t-eng-33j `reference/qa-reports/ENG-33L/closing-dark-test.patch.txt`; it adds one test to src/game/gaitDark.test.ts, nothing else).
| Item | Result | Log (`logs/morning-closing-dark/`) |
|---|---|---|
| gaitDark.test.ts whole, no plant | tests 25, pass 25, fail 0 | gaitDark-green.txt |
| The plant ENG-33L names (plant 6: gait.ts `advance`, the closing's dark line taken out), same file | tests 25, pass 24, fail 1: the new test `a CLOSING that goes into the dark, kept in view the whole way` is the one red. Its count matches ENG-33L's | gaitDark-plant6.txt |
| gaitBots.test.ts whole | tests 11, pass 11, fail 0 | gaitBots.txt |
| tsc | EXIT 0 | tsc.txt |
| `node tools/timecheck.mjs` on the pushed head | PASS, exit 0 (before this report was committed: 96 commits, 90 stamps; with it: 97 commits, 93 stamps) | run in the main tree after a full-history fetch |
The time check's red on 0c841e96 (ENG-33I/REPORT.md line 3, "10:25 PM" typed at 9:56 PM): I did NOT hand-edit that line. ENG-33I
had already corrected it in its own last commit, 357d9912 ("stopped at 10:17 PM for the 10:25 PM hard stop"), which was not on
this branch. I merged origin/t-eng-33i 357d9912 (docs only since d397d24e: `git diff d397d24e 357d9912 -- src tools package.json`
is empty), so the proof above, run on 6179388a, is on the head's code. The check itself is untouched.

## ADDENDUM, 10:16 PM ET: the ENG-33J builder's patch, and the head is now `0c841e96`'s code
**A correction first.** I told the lead that 33J's patch never arrived. It had: it was in my message queue from 9:36 PM ET and I did
not read the queue until 10:02 PM, after my final message. My miss. I then compared it (the lead's rule: five minutes, take what
mine lacks, say what I took).
- Same cause: its 1, 2 and 3 are my A and B. No fault in src/game in either's traces.
- **TAKEN, one line (commit 0c841e96):** standing still for a giant's stop sets `this.hiding` (he is waiting, not stuck: the stuck
  clock holds). Its finding, and it is right: the child's stand through a stop plus his own pause ran past the clock's 8 s. I had not
  counted stuck flags at all. They are INHERITED, not brought by my fix (base cb9795b77, child Normal: toy seeds 21-40 s21 s28 s31
  s39; 33S's 3-3 side s39, up s6 s8 s13 s23 s31 s33 s34: logs/base-wide/), and my fix alone left a few (33S's 3-3 s15 s39 side, s27
  up; toy s28 s35). With the line: 0 stuck, 0 rescues, everywhere below.
- **TRIED AND NOT TAKEN:** its "thumb steady on a print its feet have not left" (so his rhythm's pauses fall between prints). With it
  the seeds test went red on EXPERT Normal seed 14 (1 spared miss: logs/tried-steady-line-gaitBots-FAIL.txt). Without it no foot
  comes down on any bot in any run below, so it buys nothing here and costs a miss. The morning may want to look at why.
- Not needed: its stand-short number (frontStandPx + 10); mine is his own stop, stepped frame by frame.

**The bar again, on 0c841e96's code** (firsttimer.ts as committed, CHECKED identical by diff in each worktree; the sweeps now also
fail a run for a stuck flag or a rescue; logs in `logs/final-0c841e96/`):
| Item | Result | Log |
|---|---|---|
| gaitBots.test.ts whole | tests 11, pass 11, fail 0 | gaitBots.txt |
| 3-3, 33G's file, 7 bots, seeds 1-40, both shapes | 560 runs: knocks 0, trod 0, stuck 0, rescues 0, shrine 560/560, shortest 165 s; the 2 inherited spared misses (CHILD normal s10 s23) | sweep-33g.txt |
| 3-3, 33S's head files, same | 560 runs: knocks 0, trod 0, stuck 0, rescues 0, shrine 560/560, shortest 182 s; the same 2 inherited spared misses | sweep-33s.txt |
| Toy row and dark row, seeds 1-40, KID easy, CHILD normal, EXPERT normal, both shapes | 480 runs: 0 feet, 0 knocks, 0 stuck, 0 rescues, all to the shrine; 2 spared misses on the dark row (CHILD normal s24 side, s23 up), INHERITED: the base has both on the same seeds (base-wide/BASE-dark-21-40-child.txt) | toy-dark-1-40-kid-child-expert.txt |
| The giant's test files whole (10 gait files + frogLine) | tests 136, pass 136, fail 0 | giant-tests.txt |
| tierBots.test.ts | tests 9, pass 9, fail 0 | tierBots.txt |
| tsc; generalitycheck | EXIT 0; PASS | tsc.txt, generality.txt |
The lock was NOT run again for this one line: it is in tools/inspect, which lockall.ts does not import (the two runs below stand).
The other four tiers on the toy and dark rows at seeds 21-40 with this line: toy ran clean on the fix before the line
(the line moves no roll: every time in the 3-3 sweeps is the same to the second); dark 21-40 for those four tiers was not run.

All four inherited spared misses are the thumb fault under "Found, not mine" by my reading; only 3-3 seed 10 is traced.

## NEXT STEP
Nothing of the bar is left open. One thing waits on the lead: the inherited spared misses (CHILD Normal seeds 10 and 23, the FIRST
body, the one he follows) are a fault in the thumb model, not in gaitWait: see "Found, not mine". Its cure changes every
calibrated replay, so it needs a ruling before anyone touches it.

## The fault, in the code (tools/inspect/firsttimer.ts gaitWait; nothing in src/game)
It is a bot fault in three parts. Line numbers are the base's (45c1b1fb9 / cb9795b77, before the fix).
- **A. He stood short of a shadowed print by a fixed 34 px** (`if (toNear < 34 && need > land.left)`, ~5183). The adult family's own
  stop is 31 px; the kid's and the child's is 50 (releaseMax [1, 4]: the thumb lifts up to 4 frames late = 38 px, then 12 px of
  braking). Trace, 33G's 3-3 seed 7: he meant to stand 30 px short, his thumb held 4 frames more, he was ON the shadowed print, and
  "go on through" then chose forward with 0.03 s left.
- **B. In a stop he came to rest wherever he was, on a print as well** (the gaitStill stand, ~5165-5172). Under a body he does not
  follow, every print its hindmost foot has not left takes a foot again: a hind foot lands on its front foot's print, and at its path's
  end each foot comes down on its own. From a stand, the shadow (0.6 s on Normal) less his stopReact (0.4 s and a frame) leaves
  0.13-0.17 s: not enough from the middle of a print. Trace, 33S's 3-3 seed 1, both knocks (x 12646 on print 12654; x 12155 on the
  lead print 12150 as it marked time).
- **C. On a shadowed print from a stand he was held still for the shadow's own reaction** even when he had already read the walk and
  was free to go on (~5193): he left 0.6 s into a 0.8 s step.
- And once in 80 child runs: his thumb slipped off the pad for 6 frames while he ran through a shadowed print timed to 0.12 s spare.

Why it hid: every played test and every giant count ran seed 1. On the toy row seed 1 is clean; seeds 3, 4, 10, 12, 15, 17 are not.

## What changed
- `tools/inspect/firsttimer.ts`
  - `gaitWait` (5145): A: he stands short by HIS OWN stop (`gaitRest`, 5115: his latest lift-off, then the ground's braking, stepped
    with the engine's groundStep), line 5258-5259. He runs through a shadowed print only with room for his own thumb's slip
    (`slipFrames`), 5258.
  - B: coming to a stand on a print its hindmost foot has not left, he walks on to the bare floor between two prints, if he can be
    at rest there before it listens (its last step and the stop's grace); he decides once on the run (the way he is going) and once
    at rest (either way), never back and forth (5222-5241; `gaitOff`, 5124; `gaitGap`).
  - C: until his reaction to the shadow is due he does what he was doing: standing for its stop he stands, free to walk he walks on
    (5272).
  - `noPrintGap` (447): the plant's switch (removes B and C).
- `tools/inspect/gaitBots.test.ts`: `play(who, portrait, seed)`; the test over seeds 1-16 for every bot (71); the plant (81).

**The bots' limits are unchanged.** stopReact, releaseMax, slipFrames, every skill knob: as they were. The fix reads only what is
drawn (the prints, `r.used`; the shadow) and his own thumb's measures. Nothing a child could not see: no stop was needed for the
design question in the brief.

## The proof (clean worktrees; logs in `logs/`)
| Bar item | Result | Log |
|---|---|---|
| The fault reproduced (lead's script, 0fc73eaa7) | 33G file: side 33/40, up 33/40 clean (s7 s10 s15 s16 s22 s23 s28). 33S head: side 31/40, up 34/40 | repro-0fc73eaa7-33g-childbis.txt, repro-0fc73eaa7-33s-childbis.txt |
| The toy row shows it, base 45c1b1fb9, seeds 1-20, 7 bots x 2 shapes | CHILD normal 14/20 both shapes (s3 s4 s10 s12 s15 s17), KID easy 19/20 (s15); all others 20/20 (the dark row did not run in that sweep: my script's fault, fixed after) | toy-seeds1-20-base-45c1b1fb9.txt |
| RED on the base, committed alone (4d85fc5a = cb9795b77 + the test) | `over the seeds` FAILS: 6 of 112 runs: KID easy s15; CHILD normal s3 s4 s10 (2 feet) s12 s15: all "under it", knocked, end shrine | red-base-4d85fc5a.txt |
| GREEN after: gaitBots.test.ts whole, head 3eaf0058 | tests 11, pass 11, fail 0 (holds the seeds test and the plant) | gaitBots-head.txt |
| The plant (noPrintGap: feet on the child over seeds 1-16) | passes inside the file above (at least 2 feet on at least 2 runs) | gaitBots-head.txt |
| 3-3, DIRECT-33G's file (bd9ff2776's level33/registry/stagePlan/stageSheets on the head), 7 bots, seeds 1-40, both shapes | 560/560 runs: knocks 0, trod 0, stamps 0, shrine 560/560, shortest 165 s | sweep-33g-a.txt, sweep-33g-b.txt |
| 3-3, DIRECT-33S's head (149f6358's four level files on the head), same | 560/560 runs: knocks 0, trod 0, stamps 0, shrine 560/560, shortest 182 s | sweep-33s-a.txt, sweep-33s-b.txt |
| None under 2:00 | shortest of 1,120 runs: 165 s | the four sweep logs |
| Spared misses | CHILD normal seeds 10 and 23, one each, both files, both shapes: INHERITED (the base has the same two seeds: base-45c1b1fb9-33g/33s-child-normal.txt). 0 on every other bot | the sweep logs |
| The giant's test files whole (gait, gaitCamera, gaitDark, gaitDraw, gaitFlight, gaitFollowCam, gaitNose, gaitRest, gaitRow, gaitTime, frogLine) | tests 136, pass 136, fail 0 | giant-tests-head.txt |
| tsc | EXIT 0, no output | tsc-head.txt |
| generalitycheck | PASS: 26 literals, 26 known | generality-head.txt |
| The toy row AND the dark row over seeds 1-20, 7 bots x 2 shapes, head | 560/560 runs clean (no knock, no foot, no miss, no stamp, every run to the shrine) | toy-dark-seeds1-20-head.txt |
| tierBots.test.ts (the 200 calibrated runs replay exactly; the tiers still match the testers on 1-1), head | tests 9, pass 9, fail 0 | tierBots-head.txt |
| The lock, two runs, base 34c13cfa0 and head 3eaf0058, 16 layouts x both settings | base 3264 builds of 102 stages, head 3264 builds of 102 stages; 3264 the same; stages moved: 0 | lock-compare-34c13cfa0-vs-head.txt, lock-base-34c13cfa0.txt, lock-head-out.txt |

The "bots" in the sweeps: ADULT normal, KID easy, CHILD normal, CHILD easy, MIDDLE normal, MIDDLE easy, EXPERT normal (the seven of
gaitBots.test.ts). The scripts: `_sweep33.ts.txt` (3-3), `_toysweep.ts.txt` (the toy rows), `_trace.ts.txt` (the frame trace);
copy one to `tools/inspect/` to run it.

What the bots read that moved: nothing in src/game and no stage's build (the lock above). Only the bots' own conduct by a giant
they do not follow: where they stand short of a shadowed print, where they come to rest in its stops, and when they leave a
shadowed print from a stand.

NOT RUN: the other test files that import firsttimer.ts (travelBots, castBots and the rest: 22 in tools/inspect, 10 in src/game),
beyond gaitBots, tierBots, gaitTime and frogLine above. gaitWait returns at its first lines on a stage with no giant and the new
helpers are called only from inside it, so a stage without a giant cannot read differently; that is reasoning, not a run. The
release's full set runs them.

## Found, not mine
- **The thumb presses the wrong way after a slip (thumbify, firsttimer.ts 6536-6541).** When his thumb has slipped off the pad
  (driftUntil) or is travelling (travelUntil) on the frame he lets go, `lastSteer` is set to 0 while the late lift-off is armed; when
  the slip ends the lift-off's frames are pressed by `if (this.lastSteer > 0) right; else left`, so they are pressed LEFT whatever
  way he was going. A phantom 2-4 frame step back, some 0.2-0.4 s after he stood. Under a listening giant that is heard: it is both
  inherited spared misses (trace: 3-3 child Normal seed 10, the first body, t 29.90: pad left, meant {}, heard at the grace's end).
  I did not touch it: thumbify is every stage's thumb, and tierBots.test.ts replays 200 calibrated runs exactly. The lead's call.
- A body that comes OUT OF THE DARK lays its prints only as its feet land, so the print its next FRONT foot will land on is not
  drawn. The bots now read drawn prints only, and came through 560/560 on 33S's file; if a level ever shows feet on a bot standing
  just ahead of such a body's lead foot, that is this, and it is a design question (show the line ahead), not a bot fix.

## Learned
- Prove a bot skill over seeds, never on seed 1: the bot's thumb and pauses are drawn per seed. Sixteen toy seeds cost 40 s and
  would have caught this five rounds ago.
- Any "stand short of X by N px" in a bot must be HIS stop (releaseMax frames at his speed, then the braking), never one number:
  the adult family stops in 31 px, the kid and the child in 50.

## Hours and cost
Start 9:25 PM ET, code pushed 9:49 PM ET, report pushed 10:00 PM ET. One session, no helpers. get_session gives no dollar figure.
