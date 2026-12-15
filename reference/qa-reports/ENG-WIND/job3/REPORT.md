# ENG-WIND job 3: 4-2's way-back spray door: the bot's leaf flick inside a lift

**Code head 422016f6c** on t-eng-wind, from 7275bc1c8: one code commit, `tools/inspect/firsttimer.ts` + `src/game/stepToy.test.ts`. **accept.ts: PASS** (`gates/accept.txt`):
`accept: PASS ENG-WIND engine head 422016f6c: touched job3/gates/touched-422016f6c-assembled.txt (57 files, # tests 625 # pass 624 # fail 0); lock job3/gates/lock-422016f6c.txt (lock: 102/102 stages unchanged)`

**The fault.** DIRECT-42 at b3bd26dec (its 4-2 merged with 7275bc1c8): castBots 4-2 seeds 1-40 both = 146/360, with 214 rescued, all at the way-back spray door's near edge (x 8186-8207).
- The door, Normal: near shelf at y 1800; a basin 60 deep under the gap; far shelf 160 higher (y 1640); spray box x 7810-8160, y 1500-1860.
- b2 flicks for the leaf only over a real drop (overDeep, 180+). Inside the spray he is 60 over the basin, so the bot never flicked. The leaf never opened, and the spray had nothing to lift.

**Step 1, the truth first** (CHECKED; `step1-thumbs.txt`). Scripted thumbs on the game's own InputEngine (RealPlay.useRealInput, the page's touch path), headless at b3bd26dec. Running west off the near shelf, a flick then the held thumb lands him on the far shelf:
- at the lip, early (8320) and at the lift's edge (8170), on both settings;
- walk off, then flick in the air: Easy yes, Normal no (it rose only to 1765).

So a thumb can do it: a bot fault, not the level's shape. The lead accepted the InputEngine proof (11:37 AM).

**The fix** (ruled 11:37 AM). The leaf's flick also comes inside a lift: `overDeep() || inLift()`. `inLift()` is liftHold's own check (w4 inUpdraft at his body), one helper for both.
- Pinned by stepToy.test.ts test 16: on the spray toy 4-86, already registered, so no new toy. He is placed low in its spray, 50 over its basin, and must flick.
- Plant: `|| inLift()` taken out gives not ok 16; reverted, 16/16 (`plant-lift.txt`).

**Results, CHECKED:**
- **4-2 seeds 1-40 both, every tier, on b3bd26dec + the fix: 360/360 pass, 0 rescues** (`fix-4-2-40-summary.txt`). Every bot and setting is 40/40; before, 146/360 with 214 rescued.
- **Every other leaf stage, seeds 1-2, all bots, both settings, BOTH sides on b3bd26dec.** Its own bot vs + the fix, because b3bd26dec also changes engine.ts, cameraFollow and dotGuide against older trees. `TOTAL rows 1152: pass 466 -> 466; rescues 3947 -> 3947; stages with a moved row: 0` (`others-table.txt`).
- **Gates at 422016f6c:**
  - Touched set: touched.ts's list for 7275bc1c8..422016f6c is 57 files, in 3 chunks (`gates/touched-0..2.txt`): 212/212, 206 tests 205 pass 0 fail 1 todo, 207/207. The assembled log for accept.ts is `gates/touched-422016f6c-assembled.txt`, the chunks verbatim; its header says so.
  - Lock 102/102 (`gates/lock-422016f6c.txt`).
  - tsc 0 (`gates/tsc.txt`).

**Learned:** a "real drop" rule for a bot's flick has to know about lifts. A lift is where the leaf matters most, and it can stand over a shallow floor.
