# ENG-LINE31-e REPORT (t-eng-line31-e, on origin/t-eng-line31-d 2c2cacaf4): rootBots e16 traced (a BOT defect the merge exposed; the lead ruled the fix YES); darkBots #22 re-pinned BY SHAPE (roll 32). Stamped Wed Dec 2 12:10 PM ET (`TZ=America/New_York date`)

EXACT NEXT STEP (at the box line). The lead's ruling arrived as "NOT A STOP": YES to the bot fix below, test first.
1. NOT DONE (ruled YES; not started, so nothing is claimed): rootBots e16, the fix in tools/inspect/firsttimer.ts.
   - The fix: rootTake (:5228, `return this.decide(0, 'single', false, { up: true })`) records the hold the root's catch needs, as
     `this.rootHold = { hold, t }`, the same way runUpHold is set at :2955. startJump then holds at least that, as runUpHold does at
     :6403-6406 (`hold = Math.max(hold, this.rootHold.hold)` within 0.5 s).
   - It makes NO new r() draws, so every other roll's stream stays as it is.
   - The hold needed: the stand-up jump that reaches the root's hang. Pre-merge's 0.17 caught it (head to y 504); 0.07 missed (peak y 524,
     hang 507). Fly it with physics.ts from the root's up (Rope g0 to its y) for the setting; do not hard-code 0.17.
   - Test first: a planted RED (the fix's floor removed: e16 is still seen 116), then GREEN with it.
   - Then prove nothing else moved:
     - rootBots.test.ts whole (expected 3/3);
     - every bot test that uses FT_ADULT (`grep -ln FT_ADULT src tools -r --include=*.test.ts`);
     - tools/inspect/tierBots.test.ts (the lead expects 9/9; about 4 min).
   - Keep e16 in ROLLS (law 22).
2. NOT DONE: darkBots :588 ("no rescue at the walled catch", the kid on Normal roll 22).
   - It still passes, but roll 22 no longer has a walled catch, so it tests nothing.
   - Re-pinned to the shape's roll (32), it would be RED: the kid stands 20 s at 977,8059 ("the way on is 108 px down", rescued at
     t 137.3). That spot is the TOP of vine 18, the vine down to the walled catch, 78 px short of the vine at x 1055. After the rescue he
     is on y 8232 at 137.33 and on the landing y 8406 at 138.23 (probe/n32.mts `32 260`).
   - TRACE before any re-pin: is this the walled catch (the bot's open-ends read, dark.ts:160), or a vine-top defect of its own?
     - Run the kid on roll 32 with walledEnd planted false, and compare.
     - Run FT_FRAMES=116,138 on the kid.
   - If it is a defect: message '@parent' with the cause and file:line. Do not re-pin :588 onto a red roll.
   - First frames, already taken (logs/n32-kid-frames-117.txt, FT_FRAMES=116.9,117.6):
     - He runs right on piece 48 (y 8059) at 285 px/s.
     - At 117.33 he stops at x 977: pad {} while meant {"left":true}.
     - He holds there 20 s with pad {} and meant {"left":true}, still on 48.
     - So intend() turns him back 78 px short of vine 18, and something empties his pad. Suspects: a dark rim's glow stop
       (glowStop/rootHeld at firsttimer.ts:2158), or the open-ends read turning him off the walled catch below.
     - Next frames to read: FT_FRAMES=117.2,117.4 with FT_TRACE=1. Also look for what intend() returns at 977: glowWait, edgeWait or
       the dark's stop.
3. RUNNING, NOT CLAIMED: darkBots.test.ts whole on THIS head's test file (PID 2043, started 12:10 PM ET,
   logs/darkBots-whole-new.txt; about 11 min).
   - Expected: '# tests 39 # pass 39 # fail 0'.
   - Read its '# tests / # pass / # fail' when it ends. Kill by PID only.

## Step 2 of the packet (done first): rootBots e16, TRACED
- It is NOT a game fairness bug and NOT a moved row. It is a BOT defect that the merge's random-stream shift exposed. Messaged '@parent'
  before any change; the lead ruled the fix YES (step 1 above).
- Same row on both revs: seed 16, root x 13244-14844, g0 586, ocelot #500 with patrol 13540-14548, floor #47 12944-15144.
- No real stage lays a root: "kind: 'root'" appears only in rootHarness.ts (toy 3-97) and types.ts.
- Pre-merge 0cf2f2622 (logs/e16-pre-0cf2f2622.txt): 'single from 13276,586 hold 0.17 -> 13324,504' catches the root; seen frames 0.
- Head, 4b12008e8 src (logs/e16-head-4b12008e8src.txt):
  - 'single from 13258,586 hold 0.07 -> 13381,586' misses the root (peak y 524, hang 507). The run of 285 px/s carries him 123 px into
    the ocelot's watch (ocelot at 13557, facing -1, sight 240).
  - It hunts and tells while he stands on the dark floor at its own height, lit false in every seen frame. That is the row's design
    (rootHarness.ts:21-25).
  - He then takes the root standing: 'single from 13433 hold 0.17 -> 13440,507'. Seen 116, hits 0.
- Cause:
  - rootTake presses a straight-up single at a full run with an unjudged hold.
  - startJump (:6381) flies flickHold's draw. flickHold :569 gives a 2-frame tap on r() < who.short; the ADULT's short is 0.03 (:461).
  - The merge moved the bot's stream (he reaches the row 1.37 s earlier), so e16 now draws the tap.
- The plant :83 fails the same way: the rushed run takes the root through the same rootTake.
- rootBots.test.ts alone on this head: '# tests 3 # pass 1 # fail 2', both e16 (logs/rootBots-head.txt).

## Step 1 of the packet: darkBots #22, RE-PINNED BY SHAPE
- `walledCatches()` (darkBots.test.ts) replaces n22(). Over Normal rolls 1-40 of the draft, it finds every route corner that meets all
  of these:
  - it is at a vine's foot, on a run of wood (pieces level within 4 px, joined);
  - the run has exactly ONE end walled (tower.ts walledEnd);
  - the route leaves it past an end;
  - a later corner at the landing's height lies beyond the walled end (the way on turns back under it, so dropTo reads toward the walled
    end first).
- The test asserts that at least one such corner exists, and that every one is left by the OPEN end. Assertion strength unchanged
  (law 22); the roll is found by shape (D151).
- On this head the shape is roll 32 alone: vine 18 (x 1055, 8059-8232) onto 211-1143 at y 8232, its left end walled by #176 (24-204,
  y 8212).
  - The route steps off the right end to 1173,8406, then runs left to 681 and 44 (probe/walled.mts `1 40`).
  - Rolls 12, 15, 17 and 21 have a walled catch whose way on is already the open end (no bite); rolls 4, 22, 23 and 34 go down inside
    the run.
- GREEN alone: '# tests 1 # pass 1 # fail 0' (logs/darkBots-22-shape.txt).
- PLANTED (towerRoute.ts with walledEnd read false, on a temp copy plus a temp copy of the test, both deleted; nothing committed):
  '# tests 1 # pass 0 # fail 1', with 'roll 32 vine 18 run 211-1143 y 8232 walled left: off at 181,8406' (logs/darkBots-22-shape-PLANTED.txt).
- darkBots.test.ts whole on 2c2cacaf4 (the baseline, before this re-pin): '# tests 39 # pass 38 # fail 1'; the one red is the old #22
  (logs/darkBots-whole-2c2cacaf4.txt).
- tsc: no errors (empty output).

## Gates run
- tsc: 0 errors.
- #22 alone: 1/1/0, and its plant bites (1/0/1).
- rootBots alone: 3/1/2 (e16, traced).
- darkBots whole: on 2c2cacaf4 39/38/1; on this head RUNNING (step 3).
- NOT RUN (box; this branch changes one test file): the suite shards, tierBots, paintcheck, drawcheck, clipcheck. The fix in step 1
  must run tierBots.

## Polish check
- No screen changed: one test file (darkBots.test.ts), plus this folder's probes and logs. Nothing draws differently, so there are no
  stills.

## Learned
- Before calling a seen/unseen red a moved pin, diff the BOT's jumps (FT_TRACE) between the two revs, not just the row.
  - The row was identical here; one random hold draw (0.17 -> 0.07) decided the roll.
  - A skill hop whose hold is never judged (rootTake) is a defect that a stream shift will expose sooner or later.
- A by-shape re-pin must keep the case that the PLANT changes. Requiring "the way on lies past the walled end" in the shape keeps
  roll 32 and drops the walled catches the route would leave by their open end anyway.
- The predecessor's whole-file run died with the container: node_modules was missing in the fresh container
  (`npm install --legacy-peer-deps`, as CI). Check `ls node_modules` before starting a background run.

Lessons applied:
- D151: the roll is found by shape; there is no roll number in the assertion.
- Law 22: e16 was not dropped, and :588 was not moved onto a red roll.
- Plant first: the GREEN's plant was run before the commit.
- The lead's stop rule: e16 was traced and messaged before any fix.
