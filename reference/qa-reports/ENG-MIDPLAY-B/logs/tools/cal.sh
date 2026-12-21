#!/bin/bash
# cal.sh: bar (b) on the head tree: 1-1 calibration re-recorded and compared byte for byte with the committed one; tierBots.test.ts whole
S=/tmp/claude-0/s/245656564734/scratchpad; O=$S/out; cd $S/wt/head
nice -n 5 npx tsx tools/inspect/tierBots.ts --stage 1-1 --tiers child,middle,expert --seeds 1-40 --setting both --calibrate > $O/calibration-head-16d9d4f9d.jsonl 2> $O/calibration-head-16d9d4f9d.err.txt; echo "EXIT $?" >> $O/calibration-head-16d9d4f9d.err.txt
{ cmp reference/qa-reports/R-165.59/calibration-main.jsonl $O/calibration-head-16d9d4f9d.jsonl && echo "cmp: byte-identical"; echo "cmp EXIT $?"; python3 /home/user/Sloths-Adventure-/reference/qa-reports/ENG-MIDPLAY/tools/calcmp.py reference/qa-reports/R-165.59/calibration-main.jsonl $O/calibration-head-16d9d4f9d.jsonl | head -3; } > $O/calcmp-committed-vs-head-16d9d4f9d.txt 2>&1
( nice -n 5 npx tsx --test tools/inspect/tierBots.test.ts 2>&1; echo "EXIT $?" ) > $O/tierBots-test-head-16d9d4f9d.txt
