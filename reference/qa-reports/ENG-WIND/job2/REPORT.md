# ENG-WIND job 2: the kid's lost leaf on the real page

**ACCEPTED BY HAND by the lead, 11:24 AM ET, at code head 7275bc1c8.** The lead checked:
- the assembled touched log: 2495 tests / 2485 pass / 6 fail, the six = w4Runtime's two + validate 40-43;
- validate on 964987e89: the same four names (43/39/4);
- w4Runtime at 7275bc1c8: 16/15/0/1 todo;
- fdb709ba5..7275bc1c8 = w4Runtime.test.ts only, and the tip adds logs only.

DIRECT-42 merges 7275bc1c8. Lane DONE.

## TUE 12-15 (resumed 9:46 AM ET): ruled and committed
**Code head: fdb709ba5**, ONE code commit, ruled by the lead at 10:28 AM: (a) + (b2) + the fly fix + toy 4-79 + stepToy.test.ts.
- **(a)** `src/game/realPlay.ts` `jumpHold`: a Jump hold begins only with a press. ONE helper for both branches of `RealPlay.frame`.
- **(b2)** `tools/inspect/firsttimer.ts` `pad()`: where the bot wants the leaf and his thumb keeps no hold, he flicks.
  - Only over a real drop: `overDeep()`, LEAF_DEEP 180.
  - Mid-hop, the leaf's flick IS his planned second flick (`pressed2`).
- **The fly fix**: `RealPlay.fly` with a rising vy is a take-off, so the hold after it is kept.

**The morning order, answered (CHECKED by me; logs in job2/day/ and job2/):**
1. **4-2's four new rescues** were every one the BOT: the first version of (b) flicked where no thumb would, and the engine spent the flick as a jump (`day/firstdiff-4-2-rescues.txt`).
   - child N s1 (132.77 s): off the vine top, 16 px over the shelf.
   - child N s22 (74.97 s) and s35 (38.67 s): mid-hop, his double spent early.
   - middle E s5 (15.67 s): 15 px over the ground.
   - b' (wait for the planned second flick) was tried and rejected: child N s28 then misses and loops to the time cap.
   - With b2, 4-2 at seeds 1-40, every tier: **360/360, 0 rescues** (`day-ab3-4-2-40-summary.txt`).
2. **4-7 and 8-6, seeds 1-12, base vs (a)+(b2)** (`day-table-b2.txt`):
   - **8-6**: pass 78 -> 94, rescues 41 -> 14. Traced: kid N s7, a fast fall over a deep drop. b2 flicks (air jump, then the leaf) and he passes clean, where base needed a rescue.
   - **4-7**: pass 0 -> 0, rescues 563 -> 1075. Traced: adult E s1 (`day/traces-4-7-8-6.txt`). See the carried item below.
   - Every other leaf stage, seeds 1-2: 62 stages, 1,116 rows, pass 450 -> 450, rescues 3760 -> 3760, **0 moved** (`day-ab3-others-table.txt`).
3. **hopJudged's 2 reds**: the test flies him up with `RealPlay.fly` (no press) and holds `{jump:true}`; under jumpHold that hold was dropped. The fly fix keeps the test's meaning: hopJudged 35/35.

**b2's two rules pinned** (the lead's condition 1): stepToy.test.ts tests 14 and 15. Plants (`day/plants-b2.txt`), all reverted to 15/15:
- r1, the flick over any fall: not ok 14.
- r2, pressed2 not marked: not ok 15.
- r2b, b-prime's wait: not ok 15.

**CARRIED BOT ITEM (named, not fixed here; the lead's list): 4-7's stall at short drops on the way down.**
- Traced on adult E s1 (`day/traces-4-7-8-6.txt`). At 3.87 s he walks off the start ledge over the long drop. b2's flick inside the coyote window is a real jump (vy -577), the same on a phone, and the leaf then carries him farther east than base did.
- He lands at (13540, 2907), where the way on is back west and 94 px down. The bot stands 20 s and is rescued: "the way on is 94 px down".
- Most of 4-7's added rescues are that stall ("the way on is N px down" or "an open drop ahead", 20 s at a drop's edge). That is the bot's existing behaviour, which longer flights now expose more often. 4-7 is 0/108 at base.

**Gates:** (the lead's by-hand acceptance, 10:41 / 10:43 AM ET; all CHECKED by me, logs in job2/gates/)
**Code head: 7275bc1c8** = fdb709ba5 + the w4Runtime test fix. `git diff --stat fdb709ba5 7275bc1c8 -- . ':!reference'` = `src/game/w4Runtime.test.ts | 11 +++++++----` only (`gates/diff-fdb709ba5-7275bc1c8.txt`).

- **Touched set at fdb709ba5**: 304 files (touched.ts's list for 964987e89..fdb709ba5 is 302, all inside), in 16 chunks of 19, each on a clean worktree with its own log (`gates/touched-00..15.txt`). **2495 tests, 2485 pass, 6 fail.** The 6 are exactly the ruled set:
  - chunk 12: `w4Runtime.test.ts` "pouring water (4-3)" and "warm air (4-7)". Both held Jump with no press, which jumpHold drops. Fixed at 7275bc1c8.
  - chunk 15: `tools/validate/validate.test.ts` route x3 and beats x1, the inherited 40-43. **The same four on base 964987e89** (`gates/validate-base-964987e89.txt`: # tests 43, # pass 39, # fail 4).
  - The other `not ok` lines in the chunks are TODOs that were already there (4-3's boulder wall check, R-165.312's flag placer).
  - The single log accept.ts reads, `gates/touched-fdb709ba5-assembled.txt`, is ASSEMBLED from those 16 chunk logs, each verbatim and in order, under `# touched <fdb709ba5> base 964987e89` with its 304 `# file` lines. Its header says so.
- **w4Runtime.test.ts, the whole file, at 7275bc1c8**: # tests 16, # pass 15, # fail 0, # todo 1, the existing TODO (`gates/w4Runtime-head-7275bc1c8.txt`).
- **Plants** (`gates/w4Runtime-plants.txt`):
  - the flick taken out: both red;
  - **the flick KEPT and the leaf taken away** (glide skill deleted): both red ("the leaf folds in the water and opens out of it"; "the leaf rose -805 px"). They still prove the leaf.
  - Reverted, identical to HEAD.
- **Lock**: `lock: 102/102 stages unchanged` (`gates/lock-7275bc1c8.txt`).
  - It ran at a948af287, a reference-only commit on top of 7275bc1c8: the code diff between them outside reference/ is empty.
  - It was checked against the record written on 0597afad6. The stages at 964987e89 = 0597afad6's: job 1's 102/102 at 854ce2464, and 964987e89 added only the firsttimer guard.
- **realInput set**: 22 of its 23 files are in the touched chunks; the 23rd, `tools/engine/registrycheck.test.ts`, at 7275bc1c8: 15/15 (`gates/registrycheck-7275bc1c8.txt`).
- **The fly-test run** (every test file calling RealPlay.fly + RealReach's three; the lead's condition 2, darkBots' line included) on the uncommitted (a)+(b2)+fly fix: `# tests 314, # pass 310, # fail 2`, the same two w4Runtime tests, fixed since. **darkBots.test.ts's final line**: its tests are `ok 48`-`ok 53` ("the dark's skill ...") in `day/fly-tests.txt` lines 295-325, and `ok 72`-`ok 77` in `gates/touched-04.txt` at fdb709ba5, all ok.
- **tsc**: 0 at fdb709ba5 and 7275bc1c8.
- **accept.ts** (t-eng-accept b70dfd33d, run from a scratch copy, `gates/accept.txt`): FAIL, as expected for a by-hand acceptance. At 7275bc1c8 the touched log names fdb709ba5 and the lock names a948af287. At fdb709ba5 the w4Runtime test fix comes after it:
  accept.ts (t-eng-accept b70dfd33d, run from a scratch copy) at 11:16 AM ET:
  accept: FAIL ENG-WIND engine head 7275bc1c8: RED no touched log in reference/qa-reports/ENG-WIND/ whose first line is `# touched 7275bc1c8...`; RED no lock log in reference/qa-reports/ENG-WIND/ naming 7275bc1c8 on its first line with a `lock: N/M stages unchanged` line
  EXIT 1
  --- and on fdb709ba5 (the touched log's hash):
  accept: FAIL ENG-WIND engine head fdb709ba5: the branch tip changes code after fdb709ba5, so no log at that hash covers it: src/game/w4Runtime.test.ts
  EXIT 1

---

## STOPPED 12:45 AM ET (Matt, 12:07 AM: "call it a night at 12:45"). The clock pauses here.
**Code: NOT committed** (the lead's ruling). (a)+(b)+the step toy are the patch `job2/wip-a-b-toy.patch.txt`, on t-eng-wind. They apply to the code
at 964987e89: `git apply reference/qa-reports/ENG-WIND/job2/wip-a-b-toy.patch.txt`.

**Done, with counts (CHECKED by me; logs in job2/):**
- **Cause, frame by frame** (checkpoint 1): it is the page driver plus the bot, not the game. See "The cause" below.
- **(c), (a) alone, 4-2, seeds 1-12, every tier** (`cmp-base-4-2.txt`, `cmp-a-4-2.txt`): passes 108 -> 60, rescues 0 -> 58. This is castBots' over-credit on 4-2 for the first-timers.
- **Discovery** (base = t-direct-42 bd8db408b + 964987e89; seeds 1-2, all bots, both settings, every W4-W10 stage, leaf-on frames; `discover-base-{A,B,C}.txt`, 1,296 rows): 64 stages open a leaf.
- **(a)+(b) vs those base rows, row for row** (`ab-vs-base-table.txt`; logs `ab-others-1..4.txt`): `TOTAL rows 1152: pass 464 -> 459; rescues 3852 -> 3979; stages with a moved row: 2 (4-7, 8-6)`.
  - **4-7**: pass 0 -> 0, rescues 87 -> 194.
  - **8-6**: pass 14 -> 9, rescues 5 -> 25.
  - Every other stage is identical in passes and rescues.
- **4-2 with (a)+(b), seeds 1-40, every tier** (`ab-4-2-40.txt`, `ab-4-2-40-summary.txt`): **356/360**.
  - kid, adult and expert 40/40, 0 rescues.
  - child Normal 37/40 (s1, s22, s35: 1 rescue each).
  - middle Easy 39/40 (s5: 1 rescue).
- **The step toy 4-79** (4-2's config), `stepToy.test.ts`: RED at base, headless (`steptoy-RED-base.txt`: on the page's touch path the kid's leaf never opens and the adult lands in the hollow first; FakeInput passes, the over-credit). GREEN with the patch: 13/13.
- **The step toy on the REAL PAGE**, kid Easy (vite + `job2/pagebot.mjs`):
  - RED at base code, upright and sideways: stone, then hollow, with 0 leaf frames; repeated; rescued at 27.6 s.
  - GREEN with the patch, upright and sideways: leaf open 41 frames, far ledge first, shrine, 0 rescues (`page-*.txt`, `page/*/log.json`).
- **Plants** (`plants.txt`):
  - (a) undone: `not ok 12`, a press-less hold opened the leaf on FakeInput.
  - (b) undone: `not ok 2-9`, the bots on the toy lose the leaf.
  - Both reverted: 13/13.
- **realInput tests** (23 files, `realinput-tests.txt`): 327 pass, 2 fail. Both are hopJudged 12-13 and both are caused by (a) (morning order 3).

**Stopped, and where:**
- Nothing was running at 12:45: every scan, batch and test above ended with EXIT.
- **NOT run** (the lead's 12:15 order):
  - 4-7 and 8-6 alone at seeds 1-12, both sides.
  - The trace of 4-2's 4 new rescues.
  - The hopJudged fix.
  - Touched (chunked), the lock vs 964987e89's record, DIRECT-42's re-run.
- The seeds 1-4 runs of (a) alone on the other stages were stopped by the lead's order and kept: `*-STOPPED-*`.

**Morning order (the lead, 12:15 AM). No commit until the lead rules on 1 and 2:**
1. Trace the 4 new 4-2 rescues with (a)+(b) (child Normal s1, s22, s35; middle Easy s5) frame by frame. What did the bot do at the rescue spot, and would a phone player taught to flick do the same? First step: `inlog.ts.txt` (in job2/) as `inlog.ts` in a tree of t-direct-42 + 964987e89 + the patch, with the bot set to FT_CHILD (Normal) or FT_MIDDLE_EASY (Easy) and its seed. Log the frames around each `rescueWhy` x.
2. 4-7 **and 8-6** alone at seeds 1-12, both sides (base = t-direct-42 bd8db408b + 964987e89; new = the same + the patch): `npx tsx leafscan.ts 4-7,8-6 kid,adult,child,middle,expert 1-12 both` (the script: job2/leafscan.ts.txt; the table: job2/cmpab.py.txt). Say where the added rescues happen (87 -> 194 at seeds 1-2), and whether it is the same move.
3. **The realInput tests found 2 reds that (a) causes**: `tools/inspect/hopJudged.test.ts` tests 12 and 13 (the judged flight's ledge forgiveness (b), (c)). They give 14 vs 18 frames. They are 35/35 on HEAD code (`realinput-judge-HEAD.txt`) and 33/35 with the patch (`realinput-judge-AB.txt`). Cause, read from the test: it puts him in the air with `RealPlay.fly(x, y, vx, -jumpV)` (no press) and then holds `{jump: true}`. Under jumpHold that hold has no press to begin from, so it is dropped and the engine ends the jump early. Proposed fix, for the lead's ruling: `fly()` with a rising vy counts as a take-off, so the thumb that flicked is still on and the hold is kept. First audit the 52 `fly(` calls in src/ and tools/ (some fly him falling and hold Jump to test the leaf: those must stay dropped). Then rerun hopJudged and the realInput set.
4. Then finish batch 1 and batch 2 and the discovery parts, then the realInput tests, touched (chunked), the lock vs 964987e89's record, and the plant on the full set.

## The cause (CHECKED, frame by frame; checkpoint 1)
- 4-2 Easy, kid, seed 1, headless, on the page bot's own path (RealPlay.useRealInput -> the game's InputEngine). He walks off the fence's raised stone with no press (63.43 s, vy 83, 167 ...). He holds Jump with no press through the whole fall (pad `{left, jump:true}`), and `jumpHeld` stays 0. The leaf never opens and he lands on the low road. Log: `inlog-real-seed1.txt`.
- FakeInput, same kind of frame: `jumpHeld 1`, leaf open (`inlog-fake-seed1.txt:157`).
- The real branch is faithful: on the phone only a flick holds Jump (TouchController.tsx:50 -> triggerTouchUp). The fault is in two places:
  - FakeInput granted a hold that no thumb makes (realPlay.ts `s.jumpHeld = jump || press`).
  - The bot asked for that hold (firsttimer.ts LEAF_HOLD lines).

## The change (the patch, not committed)
- **(a)** `realPlay.ts`: `jumpHold(kept, pad)`. A hold begins only with a press; a hold kept from a press carries on. It is ONE helper that both branches of `RealPlay.frame` use (FakeInput and the InputEngine).
- **(b)** `tools/inspect/firsttimer.ts`: where the bot wants the leaf (the LEAF_HOLD lines and liftHold), a hold his thumb is not already keeping from a press starts with his press, a flick. There is no new skill.
- **The step toy** `src/game/direct/stepHarness.ts` (4-79, 4-2's config, `?fixture=step`): a raised stone at the lip of a gap only the leaf crosses. `src/game/stepToy.test.ts` covers the jumpHold rule, the bots on the toy on both drivers, and the raw drivers (walked off the stone, a press-less hold opens nothing and a flick then hold opens the leaf).
