# ENG-WIND job 2: the kid's lost leaf on the real page

## STOPPED 12:45 AM ET (Matt, 12:07 AM: "call it a night at 12:45"). The clock pauses here.
**Code: NOT committed** (the lead's ruling). (a)+(b)+the step toy are the patch `job2/wip-a-b-toy.patch.txt`, on t-eng-wind. They apply to the code
at 964987e89: `git apply reference/qa-reports/ENG-WIND/job2/wip-a-b-toy.patch.txt`.

**Done, with counts (CHECKED by me; logs in job2/):**
DONE_LINES

**Stopped, and where:**
STOPPED_LINES

**Morning order (the lead, 12:15 AM). No commit until the lead rules on 1 and 2:**
1. Trace the 4 new 4-2 rescues with (a)+(b) (child Normal s1, s22, s35; middle Easy s5) frame by frame. What did the bot do at the rescue spot, and would a phone player taught to flick do the same? First step: `inlog.ts.txt` (in job2/) as `inlog.ts` in a tree of t-direct-42 + 964987e89 + the patch, with the bot set to FT_CHILD (Normal) or FT_MIDDLE_EASY (Easy) and its seed. Log the frames around each `rescueWhy` x.
2. 4-7 alone at seeds 1-12, both sides (base = t-direct-42 bd8db408b + 964987e89; new = the same + the patch): `npx tsx leafscan.ts 4-7 kid,adult,child,middle,expert 1-12 both`. Say where the added rescues happen (87 -> 194 at seeds 1-2), and whether it is the same move.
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
