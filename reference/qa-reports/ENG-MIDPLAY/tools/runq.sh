#!/bin/bash
# runq.sh <tree> <tag> : castBots seeds 1-40 both settings on every stage in order.txt, one log per stage
T=$1; TAG=$2; L=/home/user/Sloths-Adventure-/reference/qa-reports/ENG-MIDPLAY/logs/cast
mkdir -p $L; cd $T
while read s; do
  f=$L/castBots-$s-s1-40-$TAG.txt
  [ -f $f ] && grep -q '^EXIT' $f && continue
  start=$(date +%s)
  timeout 1800 /home/user/Sloths-Adventure-/node_modules/.bin/tsx tools/inspect/castBots.ts --stage $s --seeds 1-40 --setting both --par 2 > $f 2>&1
  echo "EXIT $? ($(( $(date +%s) - start )) s, tree $(git rev-parse --short HEAD))" >> $f
done < /tmp/claude-0/s/060182239571/scratchpad/order.txt
echo QUEUE-DONE
