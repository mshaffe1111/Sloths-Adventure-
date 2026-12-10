#!/bin/bash
# REL-0109 step 6c (validate+world1), 6d (sayspage), 8 (test page, pagebot) on the frozen head, after batch 1
S=/tmp/claude-0/s/142822886437/scratchpad; W=$S/wt-freeze; F=$S/final; H=50c78ed41
until [ -f $F/batch1-done.txt ]; do sleep 5; done
cd $W
# lane A: sayspage, one at a time
( for a in "3-4" "3-5"; do
    { TZ=America/New_York date; echo "head $(git rev-parse HEAD)"; node tools/engine/sayspage.mjs $a 5271; echo "EXIT $?"; TZ=America/New_York date; } > $F/sayspage-$a-$H.txt 2>&1
  done
  for a in "3-4" "3-5"; do
    { TZ=America/New_York date; echo "head $(git rev-parse HEAD)"; node tools/engine/sayspage.mjs $a 5272 normal,easy default,tips,quiet all; echo "EXIT $?"; TZ=America/New_York date; } > $F/sayspage-$a-all-$H.txt 2>&1
  done
  echo done > $F/laneA-done.txt ) &
# lane B: validate + world1, the test page, then the lead's page player, 4 shapes x 2 stages
( { TZ=America/New_York date; echo "head $(git rev-parse HEAD)"; timeout 3000 npx tsx --test tools/validate/validate.test.ts tools/validate/world1.test.ts; echo "EXIT $?"; TZ=America/New_York date; } > $F/validate-$H.txt 2>&1
  { TZ=America/New_York date; python3 tools/testlink/build.py "0.10.9 candidate: 3-4 and 3-5"; echo "EXIT $?"; TZ=America/New_York date; } > $F/testlink-build-$H.txt 2>&1
  { TZ=America/New_York date; node tools/testlink/smoke.mjs; echo "EXIT $?"; TZ=America/New_York date; } > $F/testlink-smoke-$H.txt 2>&1
  npx vite --port=5299 --strictPort --host=127.0.0.1 > $F/pagebot-vite.txt 2>&1 &
  VP=$!
  for i in $(seq 1 120); do grep -q "Local:\|ready in" $F/pagebot-vite.txt && break; sleep 1; done
  for stg in 3-4 3-5; do
    for shape in "adult normal upright" "adult normal sideways" "kid easy upright" "middle easy sideways"; do
      set -- $shape
      O=$S/pagebot/$stg-$1-$2-$3
      { TZ=America/New_York date; timeout 700 node $S/lead/pagebot.mjs $stg $1 $2 $3 $O 5299; echo "EXIT $?"; TZ=America/New_York date; } > $F/pagebot-$stg-$1-$2-$3-$H.txt 2>&1
    done
  done
  kill $VP 2>/dev/null; pkill -f "vite --port=5299" 2>/dev/null
  echo done > $F/laneB-done.txt ) &
wait
echo BATCH2 DONE > $F/batch2-done.txt
