# ENG-MIDCAST: castBots for ENG-MIDPLAY's change, from the far end of its list (REPORT)

**STATE (8:55 PM ET, draft): running. Done: 10-10 to 10-1, 9-10 to 9-6 (15 stages). Running: 9-5. No stop: every worse tier so far is the danger watch alone.**

**NEXT STEP:** keep the queue going (`/home/user/runs/queue.txt`, runner `run.sh`, analyzer `watch.sh`); stop where ENG-MIDPLAY's list meets mine.

Base tree 2b2428a60, head tree decb7bceb (t-eng-midplay). Branch t-eng-midcast from decb7bceb: logs and this report only, no code.

## How (CHECKED by ENG-MIDCAST)
- Each stage: `npx tsx tools/inspect/castBots.ts --stage <s> --seeds 1-40 --setting both --par 2 --rows <rows>` on the base tree and on
  the head tree, **side by side** (two worktrees, both at once, 4 cores). Logs: `logs/cast/castBots-<s>-s1-40-{base-2b2428a60,head-decb7bceb}.txt`.
- The text summaries print seeds and hit causes in run order, which differs between runs at --par 2, so a plain diff of the logs is noisy.
  The verdict is from the rows instead: `logs/tools/cmp.mjs` compares every bot, setting and seed (end, pass, time, goal, rescues, hits,
  lives, turn-backs) and prints each moved tier: pass, median, hits, lives, rescues, goal got, and the seeds that moved. `logs/cast/cmp-<s>.txt`.
- A tier WORSE (fewer passes, more lives or more hits): its rows kept (`logs/trace/<s>-<bot>-<setting>-{base,head}.jsonl`), then the moved
  seeds replayed on a scratch copy of decb7bceb (never committed) with ONE reader switched back to base at a time: heart-fall
  (engine.ts:10305), kick (engine.ts:5074), tip band (engine.ts:3762), danger watch (dotGuideWatch.ts:95), dotBehind (dotBehind.ts:18-19);
  plus an untouched head run as the control. `logs/tools/replay.sh`, `logs/replay/<s>-<reader>-<bots>.txt`, verdict `logs/replay/<s>-verdict.txt`
  (`cmpsub.mjs`: each moved run, back to BASE, as head, or neither).

## The table
| Stage | Verdict | What moved (base -> head) | Cause (one-reader replay) |
|---|---|---|---|
| 10-10 | IDENTICAL | every bot, setting, seed | - |
| 10-9 | moved; WORSE kid normal, adult normal, adult easy (hits only) | kid N hits 833->838 (seeds 21,30); adult N hits 546->553 (seed 28); adult E hits 326->327 (seed 28); child N hits 1840->1812, lives 369->365; child E hits 618->613, lives 72->71; expert N hits 559->556, lives 84->83. Passes and medians unchanged (kid 0/40, adult 1/40 both trees) | danger watch ALONE returns all 4 worse runs to base (heart-fall, kick, tip band, dotBehind: 0 of 4). ACCEPTED (lead 7:52 PM) |
| 10-8 | IDENTICAL | every bot, setting, seed | - |
| 10-7 | moved; WORSE kid normal (hits 791->797, lives 122->123, seed 2), adult normal (hits 477->480, seed 12; lives 79->78) | child N hits 1591->1583, lives 354->346 (seed 30); middle N hits 596->592, lives 154->140 (seeds 12,21). Passes unchanged (0/40 every tier, both trees) | danger watch ALONE returns both worse runs to base (others 0 of 2). ACCEPTED |
| 10-6 | IDENTICAL | every bot, setting, seed | - |
| 10-5 | IDENTICAL | every bot, setting, seed | - |
| 10-4 | IDENTICAL | every bot, setting, seed | - |
| 10-3 | IDENTICAL | every bot, setting, seed | - |
| 10-2 | moved; not worse | child N only, seed 35: hits 969->956, lives 178->175, rescues 718->721, goal got 19->18; pass 0/40 both trees | not replayed (no tier worse by the brief's test) |
| 10-1 | moved; WORSE child normal (hits 994->998, seed 25: 25->29 hits, but lives 20->11, 411.4->391.6 s; still passes) | kid N seed 10: hits 502->501, lives 304->298, rescues 122->121. Passes unchanged (kid 1/40, child 28/40) | danger watch ALONE returns seed 25 to base (others 0 of 1). ACCEPTED |
| 9-10 | IDENTICAL (by rows; the text logs differ only in run order) | every bot, setting, seed | - |
| 9-9 | moved; WORSE kid N (hits 884->887, seed 21), kid E (lives 58->59, seeds 17,21), child N (lives 308->313, seeds 13,17,24,35), expert N (hits 549->550, seed 14; lives 89->87) | passes unchanged (0/40 every tier, both trees); child N goal got 539->515 | danger watch ALONE returns all 8 moved runs to base (others 0 of 8). ACCEPTED |
| 9-8 | moved; not worse | kid E seed 17 only: hits 388->385, lives 70->69; pass 1/40 both trees | not replayed (no tier worse) |
| 9-7 | IDENTICAL | every bot, setting, seed | - |
| 9-6 | moved; WORSE child N (hits 1397->1420, lives 272->274, seeds 23,36,37) | kid E seed 25 hits 459->456; adult E seed 35 hits 291->290, lives 36->35; expert N seed 11 hits 477->475, lives 65->64. Passes unchanged (kid E 0/40, adult E 2/40, child N 0/40) | danger watch ALONE returns all 3 child runs to base (others 0 of 3). ACCEPTED |

## Stages not run
(filled at the end)

## Found, not mine
- 10-9 fails on base for every bot (0-1 of 40 pass, sealed doors); 10-10's runs are 7-20 s (under the 120 s floor on base). Both as on base.

## Learned

## Hours and cost
