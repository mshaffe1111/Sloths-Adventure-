#!/bin/bash
# ENG-DQ: the 12 page plays on the head (vite on PORT), two at a time; each: pagebot2 output, then trace.py
S=/tmp/claude-0/s/427511903045/scratchpad; PORT=${PORT:-5302}; TAG=${TAG:-head}
cd $S/pb
play() { # stage bot setting orient save
  local name="$TAG-$1-$2-$3-$4-$5"; local out=$S/runs/$name
  if [ "$5" = loff ]; then export PB_Q='&lessons=off'; else unset PB_Q; fi
  node pagebot2.mjs $1 $2 $3 $4 $out $PORT > $out.txt 2>&1; echo "EXIT $?" >> $out.txt
  local spots=$S/runs/spots35.json; [ "$1" = 3-4 ] && spots=$S/runs/spots34.json
  { echo "# trace.py ($3)"; python3 trace.py $out/log.json $spots $3; } >> $out.txt 2>&1
  echo "$name $(tail -1 $out.txt)" >> $S/runs/$TAG-summary.txt
}
for save in loff fresh; do
  for stage in 3-4 3-5; do
    play $stage adult normal upright $save &
    play $stage kid easy sideways $save &
    wait
    play $stage middle easy sideways $save
  done
done
echo ALLDONE >> $S/runs/$TAG-summary.txt
