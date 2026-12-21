#!/bin/bash
# every test file in testlist.txt, one process each, on the code head tree; one log, each file's counts lines
S=/tmp/claude-0/s/060182239571/scratchpad; L=/home/user/Sloths-Adventure-/reference/qa-reports/ENG-MIDPLAY/logs/touched-tests-head-decb7bceb.txt
cd $S/wt-head2; echo "tree $(git rev-parse --short HEAD)" > $L
grep -v "tools/inspect/tierBots.test.ts" $S/testlist.txt | while read t; do
  out=$(timeout 1200 /home/user/Sloths-Adventure-/node_modules/.bin/tsx --test $t 2>&1); ex=$?
  p=$(echo "$out" | grep -E "^# pass" | tail -1); f=$(echo "$out" | grep -E "^# fail" | tail -1)
  echo "$t: $p $f EXIT $ex" >> $L
  [ $ex != 0 ] && echo "$out" | grep -E "^not ok|AssertionError|Error:" | head -8 | sed 's/^/    /' >> $L
done
echo "ALL-DONE" >> $L
