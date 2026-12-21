#!/bin/bash
# every test file in testlist.txt but tierBots (run whole for bar b), one process each, on the clean head tree; each file's counts lines
S=/tmp/claude-0/s/245656564734/scratchpad; L=$S/out/touched-tests-head-16d9d4f9d.txt
cd $S/wt/head; echo "tree $(git rev-parse --short HEAD) start $(TZ=America/New_York date '+%-I:%M %p')" > $L
n=0; P=0; F=0; X=0
for t in $(grep -v "tools/inspect/tierBots.test.ts" $S/testlist.txt); do
  out=$(timeout 1800 nice -n 10 /home/user/Sloths-Adventure-/node_modules/.bin/tsx --test $t 2>&1); ex=$?
  p=$(echo "$out" | grep -E "^# pass" | tail -1); f=$(echo "$out" | grep -E "^# fail" | tail -1)
  echo "$t: $p $f EXIT $ex" >> $L
  n=$((n+1)); P=$((P+${p#\# pass })); F=$((F+${f#\# fail })); [ $ex != 0 ] && X=$((X+1))
  [ $ex != 0 ] && echo "$out" | grep -E "^not ok|AssertionError|Error:" | head -8 | sed 's/^/    /' >> $L
done
echo "files $n pass $P fail $F nonzero exits $X end $(TZ=America/New_York date '+%-I:%M %p')" >> $L
echo "EXIT $X" >> $L
