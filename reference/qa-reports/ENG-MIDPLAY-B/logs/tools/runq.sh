#!/bin/bash
# runq.sh <queuefile>: two slots; each queue line "<tree> <stage>" (tree base|head); logs in $S/out
S=/tmp/claude-0/s/245656564734/scratchpad; OUT=$S/out; Q=$1
declare -A HASH=([base]=2b2428a60 [head]=16d9d4f9d)
one() { local t=$1 s=$2 log=$OUT/castBots-$2-s1-40-$1-${HASH[$1]}.txt t0=$(date +%s)
  ( cd $S/wt/$t && timeout 3600 npx tsx tools/inspect/castBots.ts --stage $s --seeds 1-40 --setting both --par 2 --rows $OUT/rows/$s-$t.jsonl ) > $log 2>&1
  local rc=$?; echo "EXIT $rc ($(( $(date +%s) - t0 )) s, tree $t ${HASH[$t]}, two runs at once)" >> $log
  echo "$t $s EXIT $rc $(( $(date +%s) - t0 ))s done $(TZ=America/New_York date '+%-I:%M %p')" >> $OUT/progress.txt; }
take() { flock $Q.lock bash -c 'l=$(head -1 "$0"); [ -n "$l" ] && sed -i 1d "$0"; echo "$l"' $Q; }
slot() { while true; do l=$(take); [ -z "$l" ] && break; [ "$l" = STOP ] && break; one $l; done; }
echo "RUNNER START $(TZ=America/New_York date '+%-I:%M %p')" >> $OUT/progress.txt
slot & a=$!; slot & b=$!; wait $a $b
echo "RUNNER END $(TZ=America/New_York date '+%-I:%M %p')" >> $OUT/progress.txt
