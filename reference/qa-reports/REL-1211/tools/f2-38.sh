#!/bin/bash
# REL-1211 on freeze 2: 3-8's own checks: drawcheck 3-8 (both ways) first, then castBots 3-8 s1-40 (rows read) beside the page batch.
set -o pipefail
W=$1; R=/home/user/Sloths-Adventure-/reference/qa-reports/REL-1211; F=$R/final; T=$R/tools
cd $W || exit 2
H=$(git rev-parse HEAD); h=${H:0:9}
run() { local name=$1; shift; { echo "# $name on $H"; TZ=America/New_York date; "$@"; echo "EXIT $?"; TZ=America/New_York date; } > $F/$name-$h.txt 2>&1; }
run drawcheck-3-8 env DRAWCHECK_SCENARIOS=3-8 node tools/perf/drawcheck.mjs
$T/batch-page.sh $W 5301 "3-8" "0.10.10 candidate: 3-6, 3-7, 3-8" &
run castBots-3-8-s1-40 npx tsx tools/inspect/castBots.ts --stage 3-8 --seeds 1-40 --setting both --par 3 --rows $F/castBots-3-8-s1-40-rows-$h.jsonl
{ echo "# rows of castBots 3-8 s1-40 on $H"; python3 $T/rows.py $F/castBots-3-8-s1-40-rows-$h.jsonl; echo "EXIT $?"; } > $F/castBots-3-8-s1-40-rowsread-$h.txt 2>&1
wait
echo "F2-38 DONE on $H $(TZ=America/New_York date)" > $F/f2-38-done-$h.txt
