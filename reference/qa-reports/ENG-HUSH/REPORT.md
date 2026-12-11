# ENG-HUSH: a level's own lines are said inside a puzzle room

Base f55b1115bb9a46461768f9b19358912cc3b1e89c. Branch t-eng-hush. Opus 5.5, high. Same session as ENG-SLOT (run alongside it).
Start 4:03 PM ET (date). Report 4:42 PM (date): 39 min against 40. Final pushed 4:46 PM (the lead's word: it does not wait on ENG-SLOT). Budget 40 min, hard stop 1 h 20. Checkpoint 747efce35 at 4:04 PM. FINAL CODE HEAD: 747efce35 (code unchanged since; the final commit adds only the report and logs, without [skip ci]).

## What changed
- `src/game/dotGuide.ts:291` `roomMaySay` also passes `ownLine(l)` (laid, stageTeach, stageWarn). Nothing else. The page's room hush
  (DotGuide.tsx:218 hushRoom) and its drop/clear on entering a room (:1062-1063) read roomMaySay, so a laid line now survives both.
- `src/game/dotGuideRoom.test.ts` (new): own lines pass, a wayside line and a stock tip are still hushed; in a room a laid line is said
  while a tip and a wayside line wait; entering a room (DotGuide.tsx's dropWaiting + clear) keeps a laid line up and a teach line
  waiting, and drops the tip.

## Proof (logs in `reference/qa-reports/ENG-HUSH/logs/`)
| bar item | counts line | log |
|---|---|---|
| tsc | exit 0 | inline |
| dotGuideRoom.test.ts | `# pass 3 # fail 0` EXIT 0 | dotGuideRoom.txt |
| PLANTED: the fix reverted | `# pass 0 # fail 3` EXIT 1 | planted-fix-reverted.txt |
| touched.ts (28 files, every test importing dotGuide) | `# tests 257 # pass 257 # fail 0` EXIT 0 | touched-run.txt, touched-list.txt |
| lock --layouts 16 vs f55b1115 (the release lock's) | `lock: 102/102 stages unchanged` EXIT 0 | lock16-head.txt |
| DIRECT-38's page probe, 3-8, my head merged into t-direct-38 (1c72048f0 + 747efce35, scratch merge 43cac59dc) | 9 SEEN, 1 MISSING (below); `no page errors` | probe-3-8-merge.txt |
| the same probe, 3-6 control | 7/7 SEEN, `no page errors` | probe-3-6-merge.txt |
| World 8: own lines inside a room (layout 1, Normal) | 8-1..8-10: 0 in a room (nothing changes there); 3-6: 1 ("It's a door.", x 5900, now said in its room) | world8-own-lines-in-rooms.txt |

## Still MISSING on 3-8 (not this fix; the lead's ruling 4:26 PM: DIRECT-38 traces it with the fixed pagebot on the merged head)
"Did... the dark just blink?" (says row x 10860, beat 5): MISSING walked in from 10700 (the probe's own start, inside soft2's water
10500-10760) and from 10780 (past it; probe-3-8-blink-from-10780.txt). Not the room hush (a laid line passes roomMaySay now) and not the
reveal hush (scratch experiment, not committed: DotGuide.tsx hushReveal letting own lines through, still MISSING;
experiment-reveal-hush-blink.txt). Cause NOT found. The eye pair eyes2 stands at 10630 beside it.

## Learned
- RealPlay's sim.said skips the page's hushes, so a played test can be green while the page shows nothing (the lead's next-list item).

Cost: ENG-SLOT and ENG-HUSH ran side by side in one session: $14.32 together (get_session usage.cost_usd $14.81 at ENG-SLOT's start,
$29.13 at 4:42 PM); not split per job.
