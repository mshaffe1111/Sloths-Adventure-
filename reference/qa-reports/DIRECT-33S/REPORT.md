# DIRECT-33S: 3-3 "In Its Footsteps" switched onto the finished giant pieces (data only)

## DIRECT-33S3 (Mon 12-07, 8:59 AM ET): the one red on 289a5417 (CI 47832506735 test (3))
src/game/petals.test.ts "spread out": '3-3: 2140 px from 11950' (bar 2 x 840 + 400 = 2,080 px). **Fix (data):** the petal at 11950 moved on
to **12200**, 300 px short of the mark: he takes it walking to the mark, before the closing sets off (it comes when he passes 12480), so it
draws him under no foot. **The gap now: 12200 -> 14090 = 1,890 px** (the petal count unchanged). CHECKED on the new head (logs-1207b/):
tsc clean; petals.test.ts + levels.test.ts "# tests 16 # pass 16"; directLevel33.test.ts "# pass 16 # fail 0"; castBots 1-40 both
settings every tier PASS 40/40, 0 hits, 0 lives, fastest 176.4 s; the lock "101/102 stages unchanged", only 3-3; the 111-file list "# tests 1043 # pass 1043 # fail 0".
NOT run for this change: drawcheck, sayspage, stills, giant counts, paintcheck (a petal moved 250 px; no giant, flag, line or block moved).
**Learned:** petals.test.ts and levels.test.ts check every level and name none, so my 111-file list (picked by naming 3-3, the direct
levels or the giant) missed them. Next level: the affected list adds every test that loops over all stages.


## MORNING PASS: DIRECT-33S2 (Mon 12-07). Start 7:03 AM ET; FINAL: see "Hours and cost (morning)"
CHECKED = I ran it; each line is copied from the named log in `logs-1207/`. The night's pass (below this section) is history.
**Head: see the lead's note (the last push of t-direct-33s).** Merged this morning, all clean: t-eng-33k 4197b812 (ENG-33K re-final,
firsttimer.ts), 273d29160 (ENG-33L's closing-dark test only), **89f81a1e3 (ENG-33M: a closing walking off waits for him: NOSE_KEEP 400,
gait.ts + gaitPiece.ts)**. My changes: `level33.ts`, `directLevel33.test.ts`, and `tools/engine/paintcheck.known.json` (3-3's five old
ids off: the old rolled 3-3's breaches, gone with the direct level; the lead's note 7:09 AM).

**The three data changes (the lead's rulings 7:09-7:33 AM):**
1. **Corridor -2,200 px** (ENG-33L: a body walking off his way is gone ~2 s after its path's end, 9416): body 2 from 9710 / x 11210 / to
   11610; the closing from 12480, x 12164, mark 12500, wall 13424-13480; Dot 13490, Pokey 13590, **shrine 15100; width 15,500** (was
   18,120; DIRECT-33G's 18,900).
4. **No checkpoint pop while a reveal card is up** (the lead's bars 8:08 / 8:14 AM, GO 8:19): a fast player reaches the shrine 10.8 s
   after Dot's line, so any flag past the wall pops while Pokey's card is up. The last flag stands BEFORE the wall at 13110 (he passes
   it following the giant out ~4 s before Dot's line; its CHECKPOINT text lasts 0.8 s, engine.ts:10055); levels.test.ts's "last flag
   under 2,000 px from the shrine" then puts the shrine at Dot + 1,610 (quiet floor 1,610: PIECES 1d asks 1,600-2,400). Flags 8000 /
   10000 / 11750 / 13110. `out` 18 -> 16 (the lay refuses a walk off past the shrine).
2. **The wait on the mark** (arrival on it -> its head over him), every tier: **sideways 10.0 s on both settings, upright 6.4 s**
   (before: 12.8-14.9 s / 9.6-11.1 s, `wait-before.txt`). The closing's `from` is 20 px short of the mark: a body from BEHIND sets off
   outside the view behind him, and sideways that is 11 footfalls at 0.9 s: the piece's floor (the lead's ruling: keep it from behind, bar
   10 s). **He hears it coming:** one run each (`footfalls-in-the-wait.txt`), adult Normal and kid Easy sideways: 11 footfalls in the
   wait, one every 0.9 s from +0.1 s to +9.1 s after he steps on the mark.
3. **The reveal in view:** `out` 6 -> 18 footfalls after the stamp, Dot's line 10 px past the wall, Pokey's 100 px on, and the closing at
   0.9 s a footfall on BOTH settings (the toy's flown Easy pace: Easy is never harder, equal). With ENG-33M it waits for him. The played
   test asserts, every tier and shape: in the frame Dot's line is said its body is drawn and inside the view.

**The bar on the final head:**
| Item | Result | Log (logs-1207/) |
|---|---|---|
| directLevel33.test.ts | CHECKED "# pass 16 # fail 0": the wait (10.0 s sideways / 6.4 s upright, bar 10), the reveal in view 14/14, NO flag or heart reached from Dot's line to 21 s on (14/14), the hold 6.00 / 4.00 s, the follower test, one body drawn at a time | test-directLevel33.txt |
| castBots 3-3, seeds 1-40, both settings | CHECKED every tier PASS 40/40, 0 hits, 0 lives, none under 2:00; fastest 176.4 s (kid N). Medians adult 180.3 N / 182.8 E, kid 180.4 / 182.9, middle 199.6 / 195.8, expert 192.4, child 299.4 / 222.4 | castBots-3-3.txt |
| Giant counts, 7 tiers x 2 shapes (seed 1) | CHECKED 0 misses, 0 spared, 0 stamps, 0 feet on all 56 bodies; 0 knocks, 0 rescues, 0 harms, 0 stuck; wall broken 14/14 | gait-skill.txt |
| The follower played test (walks only while it walks) | CHECKED green (in the 16) | test-directLevel33.txt |
| sayspage 3-3, every setting (final data) | CHECKED EXIT 0: walked to the end on all four (Normal Tips / Skip tips, Easy Help / Skip tips), stood on the mark, wall broken, 0 misses; both reveal lines ON THE CARD on all four. Skip tips: Dot's 0.1 s after it is said, Pokey's 10.8 s. Normal Tips: Dot's 6.6 s late and Pokey's 13.3 s, because the game's first-flag lesson ("A flag! Fall, and you start again here.") is up: the tool puts him down at the mark, so the 13,110 flag is the first he has touched; in a played run that lesson fires at the level's first flag on the ledge. Easy Help: Dot's 1.8 s, Pokey's 8.6 s. (Its "body came 35.3 s after he was put down" is the tool's own leg, which sets him down and lets the earlier bodies go first: real play is the 10.0 s above) | sayspage-3-3.txt |
| Drawcheck 3-3 alone, both ways | CHECKED "played 2 of 2 asked", ✓ 3-3 port ✓ 3-3 land, PASS (178 s) | drawcheck-3-3.txt |
| Lock vs 34c13cfa0's record (3264 builds) | CHECKED "lock: 101/102 stages unchanged"; the one listed is 3-3 (exit 1 = a stage moved, as expected) | lock-check-head.txt |
| paintcheck --part 1/3 | CHECKED "paintcheck: PASS, no new painted style falls through to code terrain" (2,196 builds of 34 stages, both settings), with 3-3's five old ids taken off the known list (run on this engine head before the flag move; a flag adds no block) | paintcheck-part1.txt |
| The affected list (111 files, `logs/affected-files.txt`) | CHECKED on 99ba833f (the lead: the flag move does not touch it): "# tests 1043 # pass 1043 # fail 0" | affected-tests.txt |
| tsc | CHECKED clean on the final head | |
| Stills, every beat, 390x844 and 844x390, both settings, real game (reshot after the flag move) | CHECKED 80 (19 beats + the lead's "stands still 8 s after the wall breaks" pair, x 2 shapes x 2 settings), looked at by me: 9e2 both shapes (it stands, four feet down, waiting), 9f upright and Easy sideways (Dot's card with the giant on screen), 9f/9g: no CHECKPOINT text on any of the 8 reveal stills; on Easy the heart by the 13,110 flag shows behind him (the follower moves him by position and takes no pickup; a player takes it ~3 s before Dot's line). 9e's trigger never fired (with ENG-33M its phase clock holds while it waits), so 9e was shot at its 40 s cap, wall broken, giant standing: logged as TIMED OUT, the picture is right | stills/, shoot-{normal,easy}-{upright,sideways}.txt |

**Rough spots, plainly (morning):**
1. The giant, its prints, the mark, the wall and the rubble are still the CODE-DRAWN stand-ins.
2. The wait on the mark is 10.0 s sideways: AT the bar, set by the piece (a body from behind sets off outside a sideways view).
3. Upright, Dot's reveal card sits low and covers part of the giant's body (9f upright); sideways it is clear (9f Easy sideways).
4. **Pokey's card before the shrine** (the lead's measured fact, 8:19 AM; DERIVED: each tier's Dot-line-to-shrine time, CHECKED in the
   played test, against each help setting's card delay, CHECKED by sayspage on the real page: Pokey's line is said ~0.5 s after Dot's,
   its card comes 6.9 s later on Tips, 10.9 s on Skip tips, 12.6 s on Easy Help: the run before the flag move, with no first-flag
   lesson in the way; the final run's Skip tips 10.8 s agrees). With default Tips on Normal it is up before the shrine
   on every tier (+3.4 s or more). The "NO"s (a fast player on Skip tips or Easy Help reaches the shrine first) go to Matt; the cure is
   engine-side (the clear waits for the level's last story card):

| Tier, setting, shape | Dot's line -> shrine | Normal Tips (+7.4 s) | Normal Skip tips (+11.4 s) | Easy Help (+13.1 s) | Easy Skip tips (+11.4 s) |
|---|---|---|---|---|---|
| ADULT normal sideways | 10.8 s | yes (+3.4 s) | NO (-0.6 s) | - | - |
| KID easy sideways | 11.0 s | - | - | NO (-2.1 s) | NO (-0.4 s) |
| CHILD normal sideways | 19.9 s | yes (+12.5 s) | yes (+8.5 s) | - | - |
| CHILD easy sideways | 17.4 s | - | - | yes (+4.3 s) | yes (+6.0 s) |
| MIDDLE normal sideways | 11.4 s | yes (+4.0 s) | yes (+0.0 s) | - | - |
| MIDDLE easy sideways | 12.3 s | - | - | NO (-0.8 s) | yes (+0.9 s) |
| EXPERT normal sideways | 11.7 s | yes (+4.3 s) | yes (+0.3 s) | - | - |
| ADULT normal upright | 10.8 s | yes (+3.4 s) | NO (-0.6 s) | - | - |
| KID easy upright | 11.0 s | - | - | NO (-2.1 s) | NO (-0.4 s) |
| CHILD normal upright | 21.2 s | yes (+13.8 s) | yes (+9.8 s) | - | - |
| CHILD easy upright | 17.0 s | - | - | yes (+3.9 s) | yes (+5.6 s) |
| MIDDLE normal upright | 11.8 s | yes (+4.4 s) | yes (+0.4 s) | - | - |
| MIDDLE easy upright | 12.3 s | - | - | NO (-0.8 s) | yes (+0.9 s) |
| EXPERT normal upright | 10.8 s | yes (+3.4 s) | NO (-0.6 s) | - | - |

5. Upright, the giant waiting for him (9e2) shows its hind half only; its head is off the upright screen.
6. sayspage's own leg puts him down at the mark, so it reports 35.3 s for the body to come; real play is 10.0 s.

**Hours and cost (morning):** start 7:03 AM ET; this report 8:40 AM ET (`date`): 1 h 37 min, inside the morning's 8:45 FINAL. get_session gives no cost field: not known.

---

**Start 9:08 PM ET 12-06** (`TZ=America/New_York date`). **Stop: the lead's hard stop 10:25 PM ET** (Matt closes at 10:30). Hours and
cost: see the end. CHECKED = I ran it and the line is copied from the named log in `logs/`. REPORTED = read in code or told, not run.

## STATE AT THE STOP (the morning picks up here)
- **Branch t-direct-33s**, head: see the last commit (pushed). Base: origin/t-direct-33g **d96989c7** (DIRECT-33G's 9:10 push was not
  there when I branched; the lead ruled 9:11 PM: do not merge it, lay the reveal myself). Merged: t-eng-33i **0fc73eaa7** (9:10 PM, clean),
  then t-eng-33i **cb9795b77** (33H + 33J + 33I + ENG-33L + the sayspage nose fix; 9:47 PM), then t-eng-33k **3eaf0058** (ENG-33K, the
  bots' dodge, firsttimer.ts only; named by the lead 9:50 PM; merged 9:51 PM). All three merges clean, no conflicts.
- **No open red.** directLevel33.test.ts 16/16 on the merged head. The two faults found tonight, both the engine line's, both FIXED there:
  1. CHILD Normal is stepped on under body 2 (the toy's UNDER shape, unchanged): 9/40 seeds sideways, 6/40 upright (knock-back, no
     heart). DIRECT-33G's own file on the same engine: 7/40 and 7/40 (CHECKED, `logs/base-child-normal-feet-*.txt`); the lead found
     it 8/40 on t-eng-33f's original engine too (REPORTED by the lead 9:24 PM). Fixed by ENG-33K (merged): test 10 GREEN, 0 feet on
     every tier and shape (giant counts below).
  2. (FIXED by ENG-33L, merged) a player who FOLLOWS a body walking into the dark his way kept it in view forever: it never went,
     body 2 was skipped and body 1 walked through the closing's unbroken wall (CHECKED on the real page and headless before the fix:
     `logs/shoot-follower-trails-body1.txt`, `stills-trail/`). The played follower test (committed red at 308723b7) is GREEN on cb9795b77.
- **LEFT FOR THE MORNING, with the command for each** (from the repo root; the `_*.ts` / `_follow33s.mjs` probes are kept here as
  `.txt` copies: copy one back to `tools/inspect/` without the `.txt` and with a leading `_` to run it):
  1. Lock on the FINAL head (tonight's lock ran on 0fc73eaa7 + my data; ENG-33L/33K moved engine code since): make the record at
     34c13cfa0 in a worktree, `npx tsx tools/engine/lockall.ts --layouts 16 --out <record>` (~15 min), then on the head
     `npx tsx tools/engine/lockall.ts --layouts 16 --check <record>`: expect "101/102 stages unchanged", only 3-3.
  2. Drawcheck on the final head: `DRAWCHECK_SCENARIOS=3-3 node tools/perf/drawcheck.mjs` (tonight's PASS was on 0fc73eaa7).
  3. The affected list (111 files, `logs/affected-files.txt`; DIRECT-33G's exact 66 are not written anywhere, so this is every test
     file naming 3-3, the direct levels or the giant's pieces): NOT RUN (stopped when the engine head moved).
     `npx tsx --test --test-concurrency=2 $(cat reference/qa-reports/DIRECT-33S/logs/affected-files.txt)`.
  4. The lead plays it to the exit; the corridor proposal below needs a GO or a no.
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
| castBots 3-3, seeds 1-40, both settings, ON THE MERGED HEAD | CHECKED: every tier PASS 40/40, 0 hits, 0 lives, none under 2:00 (fastest 180.9 s, kid Normal). Medians: adult 185.1 N / 191.4 E, kid 185.2 / 191.6, middle 209.3 / 207.7, expert 198.4, child 328.5 / 238.4 | castBots-3-3.txt |
| Why ~50 s slower than DIRECT-33G (134 s) on a shorter level | CHECKED by trace (adult N, sideways, on 0fc73eaa7): the closing walks in from behind him out of view (16 strides, ~15 s), the hold 6 s, sniff, 12 steps over him (~10 s), then he follows it out; and he lets body 1 walk off | `probe33s3.ts.txt` |
| Giant counts, 7 tiers x 2 shapes, ON THE MERGED HEAD | CHECKED: 0 misses, 0 spared, 0 stamps, 0 feet on him, 0 knocks, 0 rescues, 0 harms, 0 stuck, wall broken 14/14. MIDDLE Normal's old red (DIRECT-33G NEXT STEP 4) and tonight's CHILD red: both GREEN | gait-skill.txt |
| Under its head, measured, every tier, both shapes | CHECKED (on 0fc73eaa7; held again on the head by test 10, which asserts it for every tier and shape): still at the mark 6.00 s Normal / 4.00 s Easy before it sniffs, 0.8-11.3 px off the mark | hold-under-head.txt |
| Never two bodies drawn | CHECKED: 0 frames with two drawn, every tier, both shapes (test 11) | test-directLevel33.txt |
| directLevel33.test.ts, ON THE MERGED HEAD | CHECKED: "# pass 16 # fail 0" | test-directLevel33.txt |
| tsc | CHECKED clean on the merged head | |
| Lock vs 34c13cfa0's record (3264 builds) | CHECKED on 0fc73eaa7 + my data: "lock: 101/102 stages unchanged", only 3-3 moved | lock-base-record.txt, lock-check-head.txt |
| Drawcheck 3-3 alone, both ways (on 0fc73eaa7; NOT rerun on the head) | CHECKED: "played 2 of 2 asked", ✓ port ✓ land, PASS (61 s) | drawcheck-3-3.txt |
| sayspage 3-3, every setting (on cb9795b77 + my data: the game code of the head; 33K changed only the bots) | CHECKED, EXIT 0: he walked to the end on all four (Normal Tips, Normal Skip tips, Easy Help, Easy Skip tips): stood on the mark, the wall broke. Dot's "Pokey... it's a sloth..." ON THE CARD at once; Pokey's "Standing still runs in the family." 6.8 s after (Tips/Help) and 10.8 s after (Skip tips). Before the tool fix (0fc73eaa7) it never reached the end (reported 9:35 PM) | sayspage-3-3.txt |
| Stills, every beat, 390x844 and 844x390, both settings, from the real game on the merged head | CHECKED: 76 stills (19 beats x 2 shapes x 2 settings), no shot timed out, looked at by me (7, 7b, 7c, 8a, 8b, 9b both shapes, 9e, 9f, 9g). Shot by an in-page follower that moves only while the giant ahead walks, stands and lets a body walking into the dark go, and waits at the mark until the wall breaks (`follow33s.mjs.txt`). Earlier rounds' mis-timed stills were deleted, not kept | stills/, shoot-{normal,easy}-{upright,sideways}.txt |

## Rough spots, plainly
0. The reveal: when Dot says "Pokey... it's a sloth. A really, really big sloth." the giant has already walked on into the dark and is
   NOT on screen upright (9f, 9g). Sideways (9e) it is still walking off as he passes the wall. It reads as said to an empty path.
   A level-side fix would move the reveal nearer the wall or slow the walk off; both change data and need the lead's GO.
0b. With ENG-33L the dark closes over body 1 in the open middle of a sideways screen (7b): the body fades where nothing looks dark.
1. The giant, its prints, the mark, the wall and the rubble are the CODE-DRAWN stand-ins.
2. Upright, body 2's first stops show its prints and a thread but not its body (~680 px ahead): the piece's view for a body walking
   toward him (PIECES 1c), not the level's.
3. The closing's walk-in from behind him takes ~15 s of footfalls before it stands (the piece sets off out of view, 16 strides back
   sideways). It reads as the moment, but it is long; and he must find the mark (a pale ring) himself: Dot's wall line is said before it.
4. The 3,300 px walk before body 2 (proposal above). Child Normal is slow (median 340 s), no miss.

## Hours and cost
Start 9:08 PM ET; this report 10:06 PM ET (`date`): about 58 min, inside the 2 h budget. get_session returns no cost field for
this session: not known.

## Learned
- A follower that does what the level TEACHES (walk while it walks) is a test the bots are not: it found ENG-33L's fault in one run.
  Make "follow it at its pace" a played test on every giant level.
- Kill a background loop by its script, not its child: twice a killed child let the loop start its next step on the same log.
