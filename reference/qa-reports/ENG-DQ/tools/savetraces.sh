#!/bin/bash
# copy each finished h2 play's output (summary, SAID rows, every CARD event, the trace) into the branch's report folder
S=/tmp/claude-0/s/427511903045/scratchpad; R=/home/user/Sloths-Adventure-/reference/qa-reports/ENG-DQ/traces; HEAD=${HEAD:-9130c1c79}
for f in $S/runs/h2-*.txt; do
  grep -q "^# trace" $f || continue
  n=$(basename $f .txt); n=${n#h2-}
  { echo "# $n on $HEAD (the head), vite dev, pagebot2 (the lead's pagebot + Dot's queue's own card events + the exit scene's moment); save: $( [[ $n == *loff ]] && echo 'lessons off (&lessons=off)' || echo 'FRESH' )"; cat $f; } > $R/head-$HEAD-$n.txt
done
ls $R | wc -l
