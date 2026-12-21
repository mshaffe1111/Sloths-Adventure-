#!/bin/bash
# usage: run.sh <queuefile>; runs each stage on base and head side by side; logs to /home/user/runs/out
OUT=/home/user/runs/out; mkdir -p $OUT/rows
one() { # tree name hash stage
  local tree=$1 name=$2 hash=$3 s=$4 log=$OUT/castBots-$4-s1-40-$2-$3.txt
  local t0=$(date +%s)
  ( cd $tree && npx tsx tools/inspect/castBots.ts --stage $s --seeds 1-40 --setting both --par 2 --rows $OUT/rows/$s-$name.jsonl ) > $log 2>&1
  local rc=$?
  echo "EXIT $rc ($(( $(date +%s) - t0 )) s, tree $hash, base and head side by side)" >> $log
}
while true; do
  s=$(head -1 "$1"); [ -z "$s" ] && { sleep 15; continue; }
  sed -i 1d "$1"
  [ "$s" = STOP ] && break
  echo "$s start $(TZ=America/New_York date '+%-I:%M %p')" >> $OUT/progress.txt
  one /home/user/wt-base base 2b2428a60 $s & p1=$!
  one /home/user/wt-head head 16d9d4f9d $s & p2=$!
  wait $p1 $p2
  b=$OUT/castBots-$s-s1-40-base-2b2428a60.txt; h=$OUT/castBots-$s-s1-40-head-16d9d4f9d.txt
  if diff <(grep -v '^EXIT' $b) <(grep -v '^EXIT' $h) > $OUT/diff-$s.txt; then v=IDENTICAL; else v=MOVED; fi
  echo "$s $v $(tail -1 $b | cut -c1-12) $(tail -1 $h | cut -c1-12) done $(TZ=America/New_York date '+%-I:%M %p')" >> $OUT/progress.txt
done
echo "RUNNER END $(TZ=America/New_York date '+%-I:%M %p')" >> $OUT/progress.txt
