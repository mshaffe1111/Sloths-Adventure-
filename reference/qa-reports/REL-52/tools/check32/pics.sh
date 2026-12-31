#!/bin/bash
# pics.sh <new tree> <tag> <up|side> <n>: the same picture from 0.10.31 (val) and the new tree, every level that is not a new guardian's; two browsers a tree
SP=/tmp/claude-0/s/814435744300/scratchpad; N=$1; T=$2; W=$3; K=$4; O=$SP/cmp32/pics; mkdir -p $O; TOOL=$SP/pap/reference/qa-reports/REL-52/tools/check31/samepics.mjs
IDS=$(for w in 1 2 3 4 5 6 7 8 9 10; do for s in 1 2 3 4 5 6 7 8 9 10; do case $w-$s in 1-10|2-10|3-10|4-10|5-10|9-10) ;; *) echo $w-$s;; esac; done; done)
(cd $SP/val; exec npx vite --port 5441 --strictPort --host 127.0.0.1) > $O/v1.log 2>&1 & A=$!; (cd $N; exec npx vite --port 5442 --strictPort --host 127.0.0.1) > $O/v2.log 2>&1 & B=$!; sleep 12
for i in 0 1; do S=$(echo "$IDS" | awk -v i=$i 'NR%2==i' | paste -sd,); node $TOOL 5441 $O/old-$W $W $K $S > $O/old-$W-$i.log 2>&1 & P1[$i]=$!; node $TOOL 5442 $O/$T-$W $W $K $S > $O/$T-$W-$i.log 2>&1 & P2[$i]=$!; done; wait ${P1[@]} ${P2[@]}
for p in 5441 5442; do pkill -f "vite --port $p" ; done
python3 -I $SP/pap/reference/qa-reports/REL-52/tools/check31/picdiff.py $O/old-$W $O/$T-$W > $O/$T-$W.diff; grep -v ' 0.00%' $O/$T-$W.diff; echo "$(grep -c ' 0.00%' $O/$T-$W.diff) pictures the same of $(wc -l < $O/$T-$W.diff)"; grep -h -v "no errors" $O/*-$W-?.log | cut -c1-200 | head
