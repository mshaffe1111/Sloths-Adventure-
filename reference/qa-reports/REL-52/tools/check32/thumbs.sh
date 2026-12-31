#!/bin/bash
# run.sh <new tree> <tag>: 0.10.31 (val) against it: the same thumbs, both settings, on every level that is not one of the six new guardians'; three shares side by side
SP=/tmp/claude-0/s/814435744300/scratchpad; N=$1; T=$2; O=$SP/cmp32; cd $O
IDS=$(for w in 1 2 3 4 5 6 7 8 9 10; do for s in 1 2 3 4 5 6 7 8 9 10; do case $w-$s in 1-10|2-10|3-10|4-10|5-10|9-10) ;; *) echo $w-$s;; esac; done; done)
for i in 0 1 2; do S=$(echo "$IDS" | awk -v i=$i 'NR%3==i' | paste -sd,)
 ( for t in old:$SP/val new:$N; do n=${t%%:*}; d=${t#*:}; f=$O/$n-$([ $n = old ] && echo base || echo $T)-$i.json; [ -s $f ] && continue; cp $O/samePlay.mts $d/zzSame$i.mts; (cd $d; npx tsx zzSame$i.mts $f $S 3 50 > $f.log 2>&1); rm -f $d/zzSame$i.mts; done ) & done; wait
for i in 0 1 2; do python3 -I $SP/samecmp.py $O/old-base-$i.json $O/new-$T-$i.json; done | tee $O/same-$T.txt | grep DIFFERS | awk '{print $2,$3}' | sort | uniq -c; tail -qn1 $O/same-$T.txt; grep -c DIFFERS $O/same-$T.txt
