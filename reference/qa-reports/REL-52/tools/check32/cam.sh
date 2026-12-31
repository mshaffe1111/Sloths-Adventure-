#!/bin/bash
# cam.sh <new tree> <tag>: the camera step by step, both ways up, on every level that is not one of the new guardians': 0.10.31 (val) against it
SP=/tmp/claude-0/s/814435744300/scratchpad; N=$1; T=$2; O=$SP/cmp32; cd $O
IDS=$(for w in 1 2 3 4 5 6 7 8 9 10; do for s in 1 2 3 4 5 6 7 8 9 10; do case $w-$s in 1-10|2-10|3-10|4-10|5-10|6-10|9-10|10-10) ;; *) echo $w-$s;; esac; done; done)
for i in 0 1 2; do S=$(echo "$IDS" | awk -v i=$i 'NR%3==i' | paste -sd,)
 ( for t in old:$SP/val new:$N; do n=${t%%:*}; d=${t#*:}; f=$O/cam-$n-$([ $n = old ] && echo base || echo $T)-$i.json; [ -s $f ] && continue; (cd $d; npx tsx $SP/split/camAB.mts $d $f $S 2 45 > $f.log 2>&1); done ) & done; wait
for i in 0 1 2; do python3 -I $SP/split/camdiff.py $O/cam-old-base-$i.json $O/cam-new-$T-$i.json; done > $O/cam-$T.txt; grep -v '^the same' $O/cam-$T.txt | cut -c1-160 | head -60; tail -qn1 $O/cam-$T.txt
