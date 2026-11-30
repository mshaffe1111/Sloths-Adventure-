# KIT-W3-SHARED-c: late counts on head 673cd050f (gates started 12:20 PM ET, before the 12:32 line). Branch t-kit-w3-shared-late only. Written 1:10 PM ET.

Each line read from its own file; a file without its `exit N` line is NOT a result. 'todo' rows are open TODO tests, not fails.
## FREEZE: every gate on 673cd050f GREEN except the 14 inherited reds (known16, named by file:line in box b's LATE.md). NOT landed.
- **Suite shard 1/3**: box b's `../../KIT-W3-SHARED-b/gates/suite1of3-673cd050f.txt` (holds src/audio/acts.test.ts): tests 1403, pass 1403,
  fail 0, todo 0, exit 0. Mine (`suite1of3-673cd050f.txt`) was STOPPED as a duplicate after 1306+ ok / 0 not ok: not a result.
- **Suite shard 2/3**: mine `suite2of3-673cd050f.txt` (holds src/audio/adaptive.test.ts): tests 1505, pass 1504, fail 0, todo 1, exit 0;
  box b's file reads the same.
- **Suite shard 3/3**: mine `suite3of3-673cd050f.txt` (holds src/audio/assetFetch.test.ts): tests 1357, pass 1355, fail 0, todo 2, exit 0;
  box b's file reads the same.
- **CI tool line** (gates.yml:157): mine `ciline-673cd050f.txt` (holds tools/difficulty/cageChannel.test.ts): tests 355, pass 354, fail 0,
  todo 1, exit 0; box b's file reads the same.
- **drawcheck**: box b's `../../KIT-W3-SHARED-b/gates/drawcheck-673cd050f.txt`: 'PASS (970 s)', exit 0 (mine was queued, never started).
- **Lock** (box b): 'lock: 102/102 stages unchanged' vs 0060fbd26, `--layouts 16`, exit 0.
- **known16** (box b): base 0060fbd26 114/100/14, head 114/100/14, the same 14 reds by file:line on both trees (inherited).
