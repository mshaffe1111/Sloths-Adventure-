# ENG-MIDCAST: castBots for ENG-MIDPLAY's change, from the far end of its list (REPORT)

**STATE (9:26 PM ET, final): 24 stages run, 10-10 down to 7-10 in the brief's order. 12 IDENTICAL, 3 moved but not worse, 9 moved with a worse tier. Every worse tier traced to ONE reader, Dot's danger watch (dotGuideWatch.ts:95), alone: accepted under the lead's 7:52 PM ruling. Nothing sent to the lead as a stop. Every program I started is stopped.**

**NEXT STEP:** the 36 stages below under "Stages not run" need the same run (ENG-MIDPLAY stopped at 6-6; our lists did not meet). The tools are in `logs/tools/`: two worktrees at 2b2428a60 and decb7bceb plus a scratch one, a queue file of stages, `run.sh <queue>`, then `analyze.sh <stage>` for each one (it replays any worse tier one reader at a time on its own).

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
| 9-5 | moved; WORSE child E (lives 172->183, seed 24; median 229.1->230 s) | middle E seed 20: hits 328->327, lives 236->230. Passes unchanged (child E 36/40, middle E 33/40) | danger watch ALONE returns seed 24 to base (others 0 of 1). ACCEPTED |
| 9-4 | moved; WORSE middle N only (seed 22: hits 4->10, lives 2->3, 160.9->182.4 s, still passes; tier hits 445->451, lives 432->433) | pass 27/40 and median 211.2 s unchanged | danger watch ALONE returns seed 22 to base (others 0 of 1). ACCEPTED |
| 9-3 | IDENTICAL | every bot, setting, seed | - |
| 9-2 | moved; WORSE expert N only (seed 3: hits 8->15, lives 1->3, rescues 6->5, a rescued finish on both; tier hits 757->764, lives 133->135) | pass 0/40 both trees | danger watch ALONE returns seed 3 to base (others 0 of 1). ACCEPTED |
| 9-1 | moved; WORSE kid N (seed 3: tier hits 533->536, lives 274->277, rescues 92->93) and child N (seed 5: tier hits 951->966, lives 601->605) | passes and medians unchanged (kid N 2/40 121.9 s, child N 30/40 396.2 s) | danger watch ALONE returns both runs to base (others 0 of 2). ACCEPTED |
| 8-10 | IDENTICAL | every bot, setting, seed | - |
| 8-7 | moved; not worse | adult E seed 15 only: hits 214->210; pass 0/40 both trees | not replayed (no tier worse) |
| 8-1 | IDENTICAL (by rows; the text logs differ only in run order) | every bot, setting, seed | - |
| 7-10 | IDENTICAL | every bot, setting, seed | - |

## Summary
- IDENTICAL by rows (12): 10-10 10-8 10-6 10-5 10-4 10-3 9-10 9-7 9-3 8-10 8-1 7-10.
- Moved, no tier worse (3): 10-2, 9-8, 8-7.
- Moved, a tier worse (9): 10-9 10-7 10-1 9-9 9-6 9-5 9-4 9-2 9-1. On every one: passes unchanged; pass medians unchanged except 10-1 child N
  (411.4 -> 407.3 s) and 9-5 child E (229.1 -> 230 s); the worse counts are hits and lives on runs that fail on base too, or still pass. Replays: the danger watch switched
  back ALONE returned every moved run of every worse tier to base (23 runs of 23); heart-fall, kick, tip band and dotBehind switched back
  alone returned none of them. The moved runs of the 3 not-worse stages were not replayed (the brief asks it for worse tiers only).

## Stages not run (36, by me; ENG-MIDPLAY's own report says which of them it ran)
7-8 7-6 7-2 6-10 6-8 6-7 6-3 6-2 6-1 5-10 5-8 5-7 5-6 5-5 5-4 5-3 5-2 5-1 4-10 4-6 4-2 4-1 3-10 3-9 3-7 3-5 3-2 2-10 2-8 2-7 2-6 2-4 2-2 2-1
1-10 1-4. Why: 3-8 min a stage with both trees side by side on 4 cores; I stopped at 9:25 PM to finish inside the 2 h hard stop.

## Found, not mine
- 10-9 fails on base for every bot (0-1 of 40 pass, sealed doors); 10-10's runs are 7-20 s (under the 120 s floor on base). Both as on base.

## Learned
- castBots' text summary lists seeds and hit causes in run order, which changes between runs at --par 2: a plain diff of two logs says
  "moved" on stages that did not move (9-10, 8-1). Compare the --rows files per bot, setting and seed (`logs/tools/cmp.mjs`).
- Every worse move in this half came through the bots' copy of Dot's tip queue (firsttimer.ts keeps GuideQueue and inDanger): a change to
  when a tip starts moves bot runs even where no play reader changed.

## Hours and cost
Clock from GO 7:51 PM to 9:26 PM ET, 1 h 35 (budget 1 h 45). get_session (CHECKED): model as configured, effort high; it gives no dollar figure.
