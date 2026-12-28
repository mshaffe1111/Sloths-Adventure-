#!/bin/bash
# w9lock.sh base | <level>: every live level built on 4 layouts x both settings; base records main (tree pack), a level's name checks that join (tree val) against it; three slices side by side
SP=/tmp/claude-0/s/814435744300/scratchpad; O=$SP/lk; n=3
for i in 0 1 2; do S=$(awk -v i=$i -v n=$n 'NR%n==i' $SP/stages.txt | paste -sd,)
if [ $1 = base ]; then (cd $SP/pack && npx tsx tools/engine/lockall.ts --layouts 4 --stages $S --out $O/base-$i.json 2>/dev/null | tail -1) & else (cd $SP/${2:-val} && npx tsx tools/engine/lockall.ts --layouts 4 --stages $S --check $O/base-$i.json > $O/$1-$i.txt 2>/dev/null; echo "EXIT $?" >> $O/$1-$i.txt) & fi; done; wait
[ $1 = base ] || { echo "== $1 $(git -C $SP/${2:-val} rev-parse --short=10 HEAD)"; cat $O/$1-[012].txt; }; date +%T
