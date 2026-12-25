#!/bin/bash
# one.sh <test file>: runs it in the tree it is called from, one line into $OUT (file, PASS or FAIL, cases, reds, seconds), the red's log kept
s=$(date +%s); L=$(mktemp); timeout 3600 npx tsx --test "$1" > $L 2>&1; c=$?; n=$(grep -E "^# tests" $L | awk '{print $3}'); r=$(grep -E "^# fail" $L | awk '{print $3}')
[ $c = 0 ] && w=PASS || { w=FAIL; cp $L "$OUTDIR/red/$(echo $1 | tr / _).log"; }; echo -e "$1\t$w\t$n\t$r\t$(( $(date +%s) - s ))" >> $OUTDIR/results.tsv; rm -f $L
