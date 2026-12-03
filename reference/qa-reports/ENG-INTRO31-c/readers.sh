#!/bin/bash
# Runs the tower.ts/vineTop.ts readers b's run left without an EXIT line, each file alone, one at a time.
D=reference/qa-reports/ENG-INTRO31-c/logs/readers-bfda46e69
for f in "$@"; do
  n=$(basename $f .ts)
  npx tsx --test $f > $D/$n.txt 2>&1; e=$?
  echo "EXIT $e" >> $D/$n.txt
  echo "$n $(grep -E '^# (pass|fail|todo)' $D/$n.txt | tr '\n' ' ') EXIT $e" >> $D/summary.txt
done
echo "ALL DONE" >> $D/summary.txt
