# DIRECT-33S: 3-3 "In Its Footsteps" switched onto the finished giant pieces (data only)

**Start 9:08 PM ET 12-06** (`TZ=America/New_York date`). **Stop: the lead's hard stop 10:25 PM ET** (Matt closes at 10:30). Hours and
cost: see the end. CHECKED = I ran it and the line is copied from the named log in `logs/`. REPORTED = read in code or told, not run.

## STATE AT THE STOP (the morning picks up here)
- **Branch t-direct-33s**, head: see the last commit (pushed). Base: origin/t-direct-33g **d96989c7** (DIRECT-33G's 9:10 push was not
  there when I branched; the lead ruled 9:11 PM: do not merge it, lay the reveal myself). Merged: t-eng-33i **0fc73eaa7** (9:10 PM, clean),
  then t-eng-33i **cb9795b77** (33H + 33J + 33I + ENG-33L + the sayspage nose fix; 9:47 PM, clean, no conflicts in either).
- **NOT merged: t-eng-33k** (ENG-33K, the CHILD bot's dodge under a body walking toward him). The lead's ruling: only if its head is
  named before 10:15 PM.
- **Open reds, both engine-line, both named to the lead and ACCEPTED as the engine's:**
  1. CHILD Normal is stepped on under body 2 (the toy's UNDER shape, unchanged): 9/40 seeds sideways, 6/40 upright (knock-back, no
     heart). DIRECT-33G's own file on the same engine: 7/40 and 7/40 (CHECKED, `logs/base-child-normal-feet-*.txt`); the lead found
     it 8/40 on t-eng-33f's original engine too (REPORTED by the lead 9:24 PM). Fix: ENG-33K on t-eng-33k. directLevel33.test.ts's
     played test (test 10) stays RED on it, not loosened.
  2. (FIXED by ENG-33L, merged) a player who FOLLOWS a body walking into the dark his way kept it in view forever: it never went,
     body 2 was skipped and body 1 walked through the closing's unbroken wall (CHECKED on the real page and headless before the fix:
     `logs/shoot-follower-trails-body1.txt`, `stills-trail/`). The played follower test (committed red at 308723b7) is GREEN on cb9795b77.
- **Next commands, in order** (each from the repo root):
  1. When the lead names t-eng-33k's head: `git fetch origin t-eng-33k && git merge --no-edit <head>`.
  2. `npx tsc --noEmit -p .` and `HOLD_SAY=1 npx tsx --test src/game/directLevel33.test.ts` (all 16 must be green).
  3. `npx tsx tools/inspect/castBots.ts --stage 3-3 --seeds 1-40 --setting both --par 3` and the giant counts
     `npx tsx tools/inspect/_gaitCounts33s.ts` (copy at `gaitCounts.ts.txt`), and the child sweep
     `for s in $(seq 1 40); do npx tsx tools/inspect/_one33s.ts FT_CHILD side $s; done` (and `up`).
  4. Lock: `npx tsx tools/engine/lockall.ts --layouts 16 --check <record>`; the record is made at 34c13cfa0 with `--out` (a worktree;
     it takes ~15 min). Drawcheck: `DRAWCHECK_SCENARIOS=3-3 node tools/perf/drawcheck.mjs`.
  5. Stills: `node tools/inspect/_follow33s.mjs <outDir> normal|easy <port> both` (copy at `follow33s.mjs.txt`); sayspage:
     `node tools/engine/sayspage.mjs 3-3 5275`.
  6. The affected list (111 files, `logs/affected-files.txt`): NOT RUN to the end tonight (stopped when the engine head moved).
     `npx tsx --test --test-concurrency=2 $(cat reference/qa-reports/DIRECT-33S/logs/affected-files.txt)`.
- **One data change I propose, NOT made (the lead's rule: say so first):** with ENG-33L a body walking off his way is gone ~2 s after
  its path's end, whatever he does (PIECES.md 1e rule 1, new). The 3,300 px corridor before body 2 (8,610 -> 11,910) was ENG-33J's
  old rule and is no longer needed: body 2's `from` could come to ~9,700 (x ~11,200) and the level ~2,200 px shorter. Every tier is
  far over 2:00 (fastest median 204 s), so time is not a reason against it. It needs a GO, then the bots, the played tests and stills again.

## What changed (src/game/direct/level33.ts and src/game/directLevel33.test.ts only; no engine file)
| | Before (DIRECT-33G) | Now |
|---|---|---|
| Body 1 | follow, sleeps at the breather, rhythm, sleeps again at 9416 | follow, sleeps at the breather (kept), rhythm, then `intoDark`: walks off ahead into the dark |
| Body 2 (toward him) | waits in view at 13200, from 11700 | `fromDark` + `intoDark`, x 13410, from 11910 (3,300 px past body 1's `to`), to 13810; threads moved with it |
| Body 3 (closing) | waits in view, stands, hold behind its rump, 4 steps to the wall | `fromDark` + `intoDark` + `nose: true`: comes from BEHIND him out of the dark, 3 strides (odd), stands with its head over THE MARK (14700, one stride past its lead); hold 6 s N / 4 s E; sniff; 12 steps over him; the 12th breaks the wall (15624-15680) |
| Reveal | Dot 17600, Pokey 17750, shrine 18500 | Dot 15770 (90 px past the wall), Pokey 15870, shrine 17720 (1,950 px of quiet floor after Dot, PIECES 1d); width 18,120 (was 18,900) |
| Flags | ... 12000, 14000, 16000, 17550 | ... 12100, 13950 (before the closing), 15800 (past the wall; 1,920 px from the shrine) |
Matt's words unchanged and verbatim (LINES_33; the wall line now said 50 px before the closing's `from`).

Tests: "never two bodies" became stricter (never two DRAWN in any frame, every tier, both shapes); the hold test became the nose
rule (flown with the game's input and the real camera, both settings, both shapes: still for the hold and it sniffs, walks over
him, breaks the wall, no foot on him; a twitch a second before the end is a SPARED miss and the whole hold starts again); the played
test now MEASURES the time he stands still at the mark under its head; new: "without its idea, from body 2 on" (a runner is stamped
under its belly 5-13 times and never gets the wall broken) and the follower test. The plant test's under-the-belly line takes the
same form as its rhythm line (the rescue carries the plant past body 2 before it may come); the direct test above proves that stretch.

## The bar
| Item | Result | Log |
|---|---|---|
| castBots 3-3, seeds 1-40, both settings (on 0fc73eaa7) | CHECKED: every tier PASS 40/40, 0 hits, 0 lives, none under 2:00. Medians: adult 204.1 N / 214.1 E, kid 204.4 / 214.5, middle 224.2 / 227.8, expert 216.5, child 339.7 / 253.4. NOT rerun on cb9795b77 or with ENG-33K | castBots-3-3.txt |
| Why 70 s slower than DIRECT-33G (134 s) on a shorter level | CHECKED by trace (adult N, sideways): ~8 s letting body 1 walk off; the closing walks in from behind him out of view (16 strides, ~15 s), the hold 6 s, sniff, 12 steps over him (~10 s), then he follows it out | probe output in this session; `_probe33s3.ts` |
| Giant counts, 7 tiers x 2 shapes (on 0fc73eaa7) | CHECKED: 0 misses, 0 stamps, 0 rescues, wall broken 14/14; feet on him 0 except CHILD Normal sideways 2 (red 1). MIDDLE Normal's old red (DIRECT-33G NEXT STEP 4) is GREEN | gait-skill.txt |
| Under its head, measured, every tier, both shapes | CHECKED: still at the mark 6.00 s Normal / 4.00 s Easy before it sniffs, 0.8-11.3 px off the mark | hold-under-head.txt |
| Never two bodies drawn | CHECKED: 0 frames with two drawn, every tier, both shapes (test 11) | test-directLevel33.txt |
| directLevel33.test.ts | see the log at the head (filled in below) | test-directLevel33.txt |
| tsc | CHECKED clean on 0fc73eaa7 and cb9795b77 | |
| Lock vs 34c13cfa0's record (3264 builds) | CHECKED on 0fc73eaa7 + my data: "lock: 101/102 stages unchanged", only 3-3 moved | lock-base-record.txt, lock-check-head.txt |
| Drawcheck 3-3 alone, both ways (on 0fc73eaa7) | CHECKED: "played 2 of 2 asked", ✓ port ✓ land, PASS (61 s) | drawcheck-3-3.txt |
| sayspage 3-3, every setting | on 0fc73eaa7: "DID NOT reach the end" x4: the tool stood him at the closing's from, not the mark (a tool gap, reported 9:35 PM, fixed in cb9795b77). On cb9795b77: filled in below | sayspage-3-3.txt |
| Stills, every beat, 390x844 and 844x390, both settings | see below | stills/, shoot-*.txt |

## Rough spots, plainly
1. The giant, its prints, the mark, the wall and the rubble are the CODE-DRAWN stand-ins.
2. Upright, body 2's first stops show its prints and a thread but not its body (~680 px ahead): the piece's view for a body walking
   toward him (PIECES 1c), not the level's.
3. The closing's walk-in from behind him takes ~15 s of footfalls before it stands (the piece sets off out of view, 16 strides back
   sideways). It reads as the moment, but it is long; and he must find the mark (a pale ring) himself: Dot's wall line is said before it.
4. The 3,300 px walk before body 2 (proposal above). Child Normal is slow (median 340 s), no miss.

## Learned
- A follower that does what the level TEACHES (walk while it walks) is a test the bots are not: it found ENG-33L's fault in one run.
  Make "follow it at its pace" a played test on every giant level.
- Kill a background loop by its script, not its child: twice a killed child let the loop start its next step on the same log.
