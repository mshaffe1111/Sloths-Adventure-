#!/bin/bash
# INT-R6 lane C (the lead's lock ruling): starts when drawcheck or step 6 ends (two heavy runs at most), then one at a time:
# the lock re-checked with all four intended; castBots 2-1 and 2-4, both settings x40, every bot, candidate (f6) and main (49fdc8cb6)
O=/home/user/wt/out6; SUM=$O/fullset.txt; W=/home/user/wt/f6; M=/home/user/wt/main
grep -m1 -E "^(B drawcheck|S step6)" < <(tail -n +1 -F "$SUM" 2>/dev/null); pkill -f "tail -n [+]1 -F /home/user/wt/out6/fullset"
echo "== lane C start $(TZ=America/New_York date +'%-I:%M %p')" >> $SUM
g() { local name=$1; local dir=$2; shift 2; local t0=$SECONDS; ( cd $dir && eval "$@" ) > "$O/g-$name.log" 2>&1; local rc=$?
  echo "C $name $([ $rc = 0 ] && echo PASS || echo FAIL) (exit $rc, $((SECONDS-t0)) s) at $(TZ=America/New_York date +'%-I:%M %p')" >> $SUM; }
g lockall4 $W "npx tsx tools/engine/lockall.ts --layouts 4 --check $O/lock-main.json --intended 2-9,2-1,2-4,2-5"
B="--seeds 1-40 --bots kid,adult,child,middle,expert --setting both --par 4"
g cast21-cand $W "npx tsx tools/inspect/castBots.ts --stage 2-1 $B --rows $O/cast21-cand.jsonl"
g cast21-main $M "npx tsx tools/inspect/castBots.ts --stage 2-1 $B --rows $O/cast21-main.jsonl"
g cast24-cand $W "npx tsx tools/inspect/castBots.ts --stage 2-4 $B --rows $O/cast24-cand.jsonl"
g cast24-main $M "npx tsx tools/inspect/castBots.ts --stage 2-4 $B --rows $O/cast24-main.jsonl"
echo "== lane C done $(TZ=America/New_York date +'%-I:%M %p')" >> $SUM
