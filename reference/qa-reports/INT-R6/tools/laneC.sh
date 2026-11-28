#!/bin/bash
# INT-R6 lane C (the lead's lock ruling): starts when drawcheck or step 6 ends (two heavy runs at most), then the lock re-checked with
# all four intended. (castBots 2-1/2-4 vs main moved to the lead's TAIL-R6-g.)
O=/home/user/wt/out6; SUM=$O/fullset.txt; W=/home/user/wt/f6
grep -m1 -E "^(B drawcheck|S step6)" < <(tail -n +1 -F "$SUM" 2>/dev/null); pkill -f "tail -n [+]1 -F /home/user/wt/out6/fullset"
echo "== lane C start $(TZ=America/New_York date +'%-I:%M %p')" >> $SUM
t0=$SECONDS; ( cd $W && npx tsx tools/engine/lockall.ts --layouts 4 --check $O/lock-main.json --intended 2-9,2-1,2-4,2-5 ) > $O/g-lockall4.log 2>&1; rc=$?
echo "C lockall4 $([ $rc = 0 ] && echo PASS || echo FAIL) (exit $rc, $((SECONDS-t0)) s) at $(TZ=America/New_York date +'%-I:%M %p')" >> $SUM
