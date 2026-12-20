# ENG-47FIX report: four engine faults that held 4-7 back

**STATE (DRAFT, being filled):** code head **fce91d967** on t-eng-47fix (base edbc43824). Jobs 1, 2, 4 fixed in engine code; job 3 was not
an engine fault (the stills read the card mid count-up). Pending at this draft: castBots 4-7 fake + touch, the lock check, the test files
on fce91d967, the sideways adult-N stills on fce91d967.
**NEXT STEP (exact):** the lead rules on job 1's rule (the table below, 13 "dead-end foot" readings) and on the near-blink goal line (Found).

Times Eastern, from `date`. Started 2:38 PM (brief read, branch made). Frame numbers and page timings are a software renderer's
(headless Chromium in a cloud container), not a phone's.

## What changed (file:line, on fce91d967)
- **Job 1** `src/game/vinePair.ts:56` `wayDownTrunk(v, platforms, travel)`: a trunk is a WAY DOWN only where (a) its top is a floor
  (the old test, kept as `floorTopTrunk` :35 for the dark's light, so nothing drawn changes), (b) a floor lies within `FOOT_FLOOR_DROP`
  (120 px, :41) under its foot, and (c) that floor reaches further along the stage's travel (stageModes, the stage's data) than the
  floor at its top: run right, its far right end past the top floor's; run left, mirrored; way down, always; climb up or room, never.
  `lessons.ts` reads `LessonScene.travel` (engine.ts:8369 passes `this.mode.travel`). Callers updated: climbDownLesson.test,
  tools/engine/climbDownWait.ts.
- **Job 2** `src/game/lessons.ts:387` `lessonDone('shrine')` = the exit's piece is touched (engine.ts sets `touched` at the reach): never
  picked or queued there, and a card up or waiting is stale (DotGuide.tsx stale -> dotGuide.ts ends it at once).
  `src/game/engine.ts:8312` lessonTick asks nothing once `exitTotemReached` (the stage is won; a card there stays up through the cheer
  and the exit's moment).
- **Job 3** no engine change. Cause: `StageCleared.tsx:250` counts the TIME chip up from 0 (`countUp.ts`: 650 ms wait + 800 ms ease-out).
  DIRECT-47B's 'clear' still was taken 2.5 s after the shrine, mid-count (stars still empty, petals 44/57 and 53/57 of 55, score at the
  same 0.80 as 114/142); its end text's 2:22 was ~1.2 s into the count. The engine sends `round(cheerAt)` (page, clips on) or
  `round(gameTime - exitHeld)` (clips off): both the reach's game time.
- **Job 4** `src/game/dotGuide.ts:627` (ownCutIn) + `:864` (tick's waiting filter) + `Waiting.nearX` :285: a wayside card (ruling 2's:
  laid, or a story aside) with no place of its own (no `pastX`), cut by the level's own line after it was on screen, comes back only
  while he is within LATE.px (600) of where that showing landed; past it, dropped, never said again. Kept as before: a card cut before
  Dot landed with it (queueThree 4c), a card about a thing with a place (the fern clue: `behind`, queueLaid 5a), a card a first-time
  hazard lesson cut (ENG-QUEUE ruling 1, queueBeats 1). CARDLIFE job 4 (5a1648f77) does NOT fix it (below).
- Tests: `src/game/wayDownGoal.test.ts` (jobs 1-3, 5 tests), `src/game/waysideOnce.test.ts` (job 4, 3 tests); `lessons.test.ts`'s two
  3-1-tower scenes carry the stage's travel and the storey under the trunk's foot (the facts the rule now reads; every assertion as it was).
</content>
</invoke>
<invoke name="Bash">
<parameter name="command">SP=/tmp/claude-0/s/125141740634/scratchpad; R=/home/user/Sloths-Adventure-/reference/qa-reports/ENG-47FIX/logs; tail -2 $R/castbots/castbots-fake-fce91d967.txt 2>/dev/null | cut -c1-200; tail -2 $R/lock-record-edbc43824.txt | cut -c1-80; grep -E "^VICTORY|^EXIT" $SP/G-aNs.txt 2>/dev/null | cut -c1-120; cat $SP/G-aNs/live.json 2>/dev/null | cut -c1-60