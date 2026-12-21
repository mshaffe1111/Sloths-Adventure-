#!/bin/bash
# runtests.sh <list> <log>: each test file in the list, one process each, on the clean head tree (16d9d4f9d); each file's counts line
S=/tmp/claude-0/s/245656564734/scratchpad; L=$2; TO=${TO:-1800}
cd $S/wt/head; echo "tree $(git rev-parse --short HEAD) start $(TZ=America/New_York date '+%-I:%M %p') timeout ${TO}s" >> $L
n=0; P=0; F=0; X=0
while read -r t; do
  out=$(timeout $TO nice -n 10 /home/user/Sloths-Adventure-/node_modules/.bin/tsx --test $t 2>&1 < /dev/null); ex=$?
  p=$(echo "$out" | grep -E "^# pass" | tail -1); f=$(echo "$out" | grep -E "^# fail" | tail -1)
  echo "$t: $p $f EXIT $ex" >> $L
  pn=${p#\# pass }; fn=${f#\# fail }; n=$((n+1)); P=$((P+${pn:-0})); F=$((F+${fn:-0})); [ $ex != 0 ] && X=$((X+1))
  [ $ex != 0 ] && echo "$out" | grep -E "^not ok|AssertionError|Error:" | head -8 | sed 's/^/    /' >> $L
done < $1
echo "files $n pass $P fail $F nonzero exits $X end $(TZ=America/New_York date '+%-I:%M %p')" >> $L
echo "EXIT $X" >> $L
