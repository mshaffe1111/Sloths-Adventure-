#!/bin/bash
# lockslice.sh <i> <n>: record slice i of n on the base, check it on M1; the tool's own compare
SP=/tmp/claude-0/s/814435744300/scratchpad; i=$1; n=$2; O=${3:-$SP/q1/lock}; W=${4:-$SP/m1}
S=$(awk -v i=$i -v n=$n 'NR%n==i' $SP/stages.txt | paste -sd,)
{ echo "stages $S"; [ -s $SP/q1/lock/base-$i.json ] || { cd $SP/base && npx tsx tools/engine/lockall.ts --layouts 16 --stages $S --out $SP/q1/lock/base-$i.json 2>/dev/null | tail -1; }
cd $W && npx tsx tools/engine/lockall.ts --layouts 16 --stages $S --check $SP/q1/lock/base-$i.json 2>/dev/null; echo "EXIT $?"; } > $O/s$i.txt 2>&1
