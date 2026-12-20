#!/bin/bash
# usage: qrun.sh <tree> <label> <listfile> : each test file in its own process; one line per file; EXIT at end
W=$1; LBL=$2; LIST=$3; OUT=/home/user/cl-out/q-$LBL; mkdir -p $OUT; cd $W
echo "# $LBL on $(git rev-parse --short HEAD) $(TZ=America/New_York date '+%-I:%M %p')" > $OUT/SUMMARY.txt
while read f; do
  n=$(echo $f | tr / _); timeout 1800 nice -n 5 npx tsx --test $f > $OUT/$n.txt 2>&1; rc=$?
  p=$(grep -E "^# pass" $OUT/$n.txt | awk '{print $3}'); fl=$(grep -E "^# fail" $OUT/$n.txt | awk '{print $3}')
  echo "$f rc=$rc pass=$p fail=$fl" >> $OUT/SUMMARY.txt
done < $LIST
echo "DONE $(TZ=America/New_York date '+%-I:%M %p') EXIT 0" >> $OUT/SUMMARY.txt
