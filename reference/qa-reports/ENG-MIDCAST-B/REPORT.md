# ENG-MIDCAST-B: castBots for ENG-MIDPLAY-B's head, from the far end of ENG-MIDPLAY's 45-stage list (REPORT)

**STATE (4:38 PM ET, final): all 36 stages of my half run, base 2b2428a60 vs head 16d9d4f9d: 36 of 36 IDENTICAL by rows (every bot, setting and seed); 32 of them byte-identical as text, 4 (6-10 5-5 3-10 1-10) differ only in the order of a printed list. No tier worse, so no trace or replay was needed and nothing went to the lead as a stop. 5 inherited (every tier 0/40 on base too): 5-5 4-10 3-10 2-10 1-10. Every program I started is stopped (RUNNER END 4:38 PM, WATCH END 4:38 PM).**
**NEXT STEP:** none for this lane. The 45-stage list is covered by the two lanes (agreed with ENG-MIDPLAY-B, 4:17 PM): ENG-MIDPLAY-B runs 6-9 7-1 7-3 7-5 7-7 7-9 8-3 8-5 8-8 (its report); this lane ran the other 36. The lists met between 1-4 (mine, last) and 8-3/8-5/8-8 (its). **Stages not run by this lane: none of my 36**; the 9 above are ENG-MIDPLAY-B's, not run here.

Base tree 2b2428a60, head tree 16d9d4f9d (t-eng-midplay-b, ruling B: the danger watch back on the base's read). Branch t-eng-midcast-b
from 16d9d4f9d: logs and this report only, no code.

## How (CHECKED by ENG-MIDCAST-B)
- Each stage: `npx tsx tools/inspect/castBots.ts --stage <s> --seeds 1-40 --setting both --par 2 --rows <rows>` on the base tree and the
  head tree, **side by side** (two worktrees, both at once, 4 cores). Logs `logs/cast/castBots-<s>-s1-40-{base-2b2428a60,head-16d9d4f9d}.txt`.
- The whole text logs are diffed (`logs/cast/diff-<s>.txt`, kept where they differ) and the rows compared per bot, setting and seed
  (`logs/tools/cmp.mjs`, ENG-MIDCAST's tool: end, pass, time, goal, rescues, hits, lives, turn-backs): `logs/cast/cmp-<s>.txt`.
- A tier WORSE: its moved seeds replayed on a scratch copy of 16d9d4f9d (never committed) with ONE reader switched back to base at a
  time: heart-fall (engine.ts:10305), kick (engine.ts:5074), tip band (engine.ts:3762), Dot-behind (dotBehind.ts:18-19), plus an untouched
  head control (`logs/tools/replay.sh`; each switch-back dry-run checked to change exactly its line(s)). The danger watch is already the base's read on this head.

## The table
| Stage | Verdict | What moved (base -> head) |
|---|---|---|
| 7-8 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 7-6 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 7-2 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 6-10 | IDENTICAL by rows | the text logs differ only in the order of the hit-cause list (child N, middle N) |
| 6-8 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 6-7 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 6-3 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 6-2 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 6-1 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 5-10 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 5-8 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 5-7 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 5-6 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 5-5 | IDENTICAL by rows; INHERITED (every tier 0/40 on base) | the text logs differ only in the order of seed and rescue-place lists. Base line: kid normal PASS 0/40 (sealed door) |
| 5-4 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 5-3 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 5-2 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 5-1 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 4-10 | IDENTICAL; INHERITED (every tier 0/40 on base) | every bot, setting, seed (text logs identical too). Base line: kid normal PASS 0/40, fail 40: stranded goal 0/1 |
| 4-6 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 4-2 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 4-1 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 3-10 | IDENTICAL by rows; INHERITED (every tier 0/40 on base) | the text logs differ only in seed order. Base line: kid normal PASS 0/40, fail 40: stranded goal 0/1 |
| 3-9 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 3-7 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 3-5 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 3-2 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 2-10 | IDENTICAL; INHERITED (every tier 0/40 on base) | every bot, setting, seed (text logs identical too). Base line: kid normal PASS 0/40, fail 40: stranded goal 0/1 rescued x1 |
| 2-8 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 2-7 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 2-6 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 2-4 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 2-2 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 2-1 | IDENTICAL | every bot, setting, seed (text logs identical too) |
| 1-10 | IDENTICAL by rows; INHERITED (every tier 0/40 on base) | the text logs differ only in seed order. Base line: kid normal PASS 0/40, fail 40: shrine rescued x3 |
| 1-4 | IDENTICAL | every bot, setting, seed (text logs identical too) |

## Summary (counts from `logs/cast/cmp-<s>.txt` and `logs/progress.txt`)
- IDENTICAL by rows: 36 of 36 (`cmp.mjs` printed "IDENTICAL (every bot, setting and seed: end, pass, time, goal, rescues, hits, lives, turn-backs)" for each).
- Whole text logs: 32 identical; 4 differ only in list order (6-10 hit causes; 5-5, 3-10, 1-10 seed and rescue-place order): `logs/cast/diff-<s>.txt`.
- Every castBots run EXIT 0 on both trees (36 x 2).
- Traces and one-reader replays: none needed (no tier worse). The replay tools were set up and each switch-back dry-run checked
  (heart-fall, kick, tip band: 1 line each; Dot-behind: 2 lines), never run.

## Found, not mine
- 6-10: every tier "under the floor 40" (medians 7.1-23.5 s), on base and head alike (base line: kid normal PASS 40/40; under the floor 40; time median 7.1 s).
- 5-10: every tier under the floor on 34-40 of 40 (medians 7.1-33.6 s), on base and head alike (base line: expert normal PASS 34/40; under the floor 34; time median 8.8 s).
- 5-5: every tier fails 0/40 on base and head alike, every fail at a sealed door (inherited).
- 4-10: every tier fails 0/40 on base and head alike, every run stranded, goal 0/1 (inherited).
- 3-10: every tier fails 0/40 on base and head alike, every run stranded, goal 0/1 (inherited).
- 2-10: every tier fails 0/40 on base and head alike, every run stranded, goal 0/1 (inherited).
- 1-10: every tier fails 0/40 on base and head alike, every run "shrine rescued x3" (inherited).

## Learned
- With the danger watch back on the base's read, the remaining MIDPLAY readers (kick reach, heart-fall gap, tip band, Dot-behind) moved
  no run on any of these 36 stages: the per-seed rows are the honest test (the text summary reorders lists between runs at --par 2).
- Keep one stage queued ahead and name it to the partner lane when it is queued, not when it starts: no idle gap, no double run.

## Hours and cost
Start line 2:30 PM ET to final 4:38 PM ET: about 2 h 8 min (budget 2 h, inside the 2 h 45 hard stop; castBots on both trees took
about 2 h 7 min of it). get_session (CHECKED): model as configured, effort high, cost_usd 9.63.
