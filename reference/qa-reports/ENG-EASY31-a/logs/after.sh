#!/bin/sh
S=/tmp/claude-0/-home-user-Sloths-Adventure-/5a2ecb55-8d16-5d37-9d59-c6f5092a432b/scratchpad
while [ "$(cat $S/logs/r1e-base-*.txt | grep -c '^EXIT')" -lt 3 ]; do sleep 10; done
cd $S/kitfix
for w in 0 1 2; do
  seeds=$(seq $((w*67+1)) $(( w==2 ? 200 : (w+1)*67 )) | paste -sd,)
  (SETS=easy SEEDS=$seeds npx tsx reference/qa-reports/KIT-W3a/boxak/r1e.mts > $S/logs/r1e-fix-$w.txt 2>&1; echo "EXIT $?" >> $S/logs/r1e-fix-$w.txt) &
done
wait
$S/readers.sh $S/base base &
$S/readers.sh $S/fix fix &
wait
echo "EXIT 0" > $S/logs/after-done.txt
