# ENG-MIDCAST-B: castBots for ENG-MIDPLAY-B's head, from the far end of ENG-MIDPLAY's 45-stage list (REPORT)

**STATE (4:13 PM ET): running. 30 stages done (7-8 down to 2-7), all IDENTICAL by rows. 2-6 running, 2-4 and 2-2 queued. ENG-MIDPLAY-B (4:03 PM): front still 7-9; its queue 8-3 8-5 8-8 1-4 1-10 2-1; lists not met yet.**
**NEXT STEP:** keep going backwards down the list (2-6, 2-4, 2-2, 2-1 ...), naming each stage to ENG-MIDPLAY-B before it starts.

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

## Found, not mine
- 6-10: every tier "under the floor 40" (medians 7.1-23.5 s), on base and head alike (base line: kid normal PASS 40/40; under the floor 40; time median 7.1 s).
- 5-10: every tier under the floor on 34-40 of 40 (medians 7.1-33.6 s), on base and head alike (base line: expert normal PASS 34/40; under the floor 34; time median 8.8 s).
- 5-5: every tier fails 0/40 on base and head alike, every fail at a sealed door (inherited).
- 4-10: every tier fails 0/40 on base and head alike, every run stranded, goal 0/1 (inherited).
- 3-10: every tier fails 0/40 on base and head alike, every run stranded, goal 0/1 (inherited).
- 2-10: every tier fails 0/40 on base and head alike, every run stranded, goal 0/1 (inherited).
