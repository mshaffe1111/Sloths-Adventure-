# ENG-WIND job 8 working notes (the lead 3:38 PM ET 12-15): the bots re-anchor to the traced route after a ride or a fall (4-3 rooms 6-7)

- Brief: DIRECT-43 head a6df18687, castBots 4-3 s1-2 both settings reach the shrine but with 1-4 rescues each.
  - (A) room 6: he rides bonus bud B up to its petal shelf (HIGH 820, x 10170..10600). prog.target says "the way on is 260 px down"; he paces 10096..10358 and never walks to the shelf end at 10600 to drop.
  - (B) room 7: off the crumbling shelf, he lands 330 px short of bud r7b, turns BACK to the near face ("the way on is 260 px up", x 12419), rescued.
- Steps:
  1. a6df18687 + job 6 (6fae6bce3, db2960184) cherry-picked: castBots 4-3 s1-2 both, counts to the lead.
  2. Fix on t-eng-bot43 from db2960184, firsttimer.ts only. Toy rows first: 4-31 shade toy (A), a toy of room 7's shape (B). RED on base, plants.
  3. castBots 4-3 s1-2 on a6df18687 + job 6 + fix: 0 rescues in rooms 6-7.
  4. Leaf and patience stages' rows vs base: no pass drops.
  5. touched + lock, accept --base db2960184. Hard stop 6:30 PM.
- Trees:
  - wbase = a6df18687 + job 6 cherry-picked (detached 656c08018, 59994ee60);
  - w42 = a6df18687;
  - main tree on t-eng-slot12 (job 7 WIP, leave it).
- Code: Progress (firsttimer.ts ~760-930: step/target/off/under/relocate), describe (~2896), stillPlan (~3753 on a6).

## 3:50 PM ET: step 1 done; the base question

- Step 1 (CHECKED, `step1-compare.txt`): job 6 moves 0 of 18 runs on 4-3; 27 rescues both ways.
- The shade toy 4-31 (`direct/shadeHarness.ts`) and room 7's pieces are DIRECT-43's.
  - They need its `lay.ts` (PatienceRow: bud/frond/mist, rise, shades), which db2960184 does not have.
  - So the toy rows cannot be RED "on db2960184". Proposed base: a6df18687 + job 6 (wbase, detached 59994ee60).
  - The fix and its test stay firsttimer.ts + one test file, so DIRECT-43 can cherry-pick them.
- Where to look (firsttimer.ts):
  - (A) Progress.target / the way-on choice when he stands on ground the route does not use, higher than the route (a ride took him up). He should head for his ground's end toward the way and drop, not pace under the target's x.
  - (B) after a fall short of r7b: the rewind (off > OFF_WAY 260 / under > UNDER_REACH 175 → relocate(level)) picks the point he fell from (260 up, a face) instead of the way on ahead at his height.

## 3:47 PM ET: the fix draft (wbase, branch t-eng-bot43b on 59994ee60; job8/fix-draft.diff)

Three rules, each its own plant (`who.noX`):

1. **downEnd off the way, any stage** (`noOffWayDown`): on wood the way never crosses, over it, he takes his wood's end toward the way.
   - Before: only on a down tower. This is A, room 6 / the shade toy 4-31.
2. **Re-anchor under the way** (`noOffWayUp`):
   - On wood the way never crosses, the way a storey over him, `Progress.via` = his wood's bud (`offWayUp`).
   - Every `prog.target` reader takes it (the steer, every jump, the stall words), kept 1.5 s through a hop; `pitWayBack` is skipped while it is set.
   - This is B, room 7 / the crumble toy 4-38.
3. **A still spot's aim drops on a let-down** (`noAimLetDown`): he fell off its height. Crumble toy child.

Toy rows, every tier, seeds 1-2, rescues:

| run | 4-31 shade | 4-38 crumble |
|---|---|---|
| base | 5 (seed 1 only) | 11 |
| fix | 0 | 0 |
| plant noOffWayDown | 9 | 0 |
| plant noOffWayUp | 0 | 11 |
| plant noAimLetDown | 0 | 2 |

- The vine half of `offWayUp` was dropped: step 3 showed new rescues at 4-3 x 7200-7900 ("a trunk beside him").
- Step 3 on 4-3 with it (step3-compare.txt): 27 → 12 rescues, with new stops at x 7200-7900. Re-run without it: step3b.

## 3:49 PM ET: code done; gates running

- Code: t-eng-bot43b 9ae9d8889 (firsttimer.ts + src/game/offWay.test.ts) on base 59994ee60.
  - offWay.test: RED on base 2/2, GREEN 2/2; plants: down → test 1 red, up → test 2 red, aim → test 2 red.
  - tsc 0; generality PASS.
- Step 3 (step3c-compare.txt): 4-3 rescues 27 → 3; rooms 6-7: 0. The 3 left: kid E s1 x 7024/7159 and expert s1 x 8081, as on base.
- Running now:
  - step 4 rows: 67 stages (4-1, 4-2, job 2's leaf list), every tier, seed 1. Base on w42 (59994ee60), head on wbase (9ae9d8889).
  - touched: 59 files, 3 chunks on wbase (same list as t-eng-accept's touched.ts).
  - lock record at 59994ee60 after the base rows; then the check at 9ae9d8889.
- Logs end up on t-eng-bot43b (copied there after the runs) for accept.ts.

## 4:04 PM ET: step 4 caught a regression in 9ae9d8889; the gate

- Step 4 rows (67 stages, every tier, seed 1): base 59994ee60 against 9ae9d8889 gave 109 of 594 rows worse and 49 better. Worst: 4-6, 8-4, 9-1. stillRow.test middle N red.
- Cause: the route draws a bud's lift or a step as a slant over the floor he walks, so the "no route point on his wood at his height" test fired while he was ON the way.
- Fix (wbase, uncommitted, job8/fix-gate.diff): also require prog.off(p) > OFF_REANCHOR (120).
  - Toys: shade 0, crumble 0; the still toy identical to base; stillRow.test 15/15.
  - Re-running the rows (gates/rows-head2-gate.txt) and 4-3 (step3d).
- 9ae9d8889 must NOT be cherry-picked alone; the lead has been told.

## 4:31 PM ET: job 8 clean at dc8402434; gates running; the 8b plan (the lead 4:12)

- Job 8: code head dc8402434 (9ae9d8889 + the gates follow-up).
  - Step 4: 594 rows, 0 worse, 0 passes dropped, 8 better.
  - Step 3: 4-3 27 → 3.
  - Running: touched (gates/touched-0..2.txt) and lock (gates/lock-dc8402434.txt). Then copy the job8 logs to t-eng-bot43b and run accept --base 59994ee60.
- 8b, on the same branch line, separate commits:
  1. stillPlan: a spot just BEHIND him counts when he has just topped out a climb at its height, within its span plus a step.
     - Toy: the mist room's stand + catch floor + trunk at the stand's end (kid E s1 at 4-3 x 7024).
  2. offWayUp's narrow climb form: a climbing vine on his wood whose top meets a way point AHEAD of the point he fell from.
     - Toy: the still toy 4-32's slip floor (child N s2, x 3561; the vine at 3150 behind him) and the mist-room toy.
     - The plant must show the general form (any trunk) stays off.
  - Then castBots 4-3 s1-2 (3 → 0) and the rows against job 8's head: no stage down.
