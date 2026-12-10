#!/bin/bash
# REL-0109: after DIRECT-34's ending head is merged and refrozen at $1: rerun what 3-4's data touches (the lead's ruling, 8:42 PM)
S=/tmp/claude-0/s/142822886437/scratchpad; W=$S/wt-freeze; F=$S/final; H=$1
until [ -f $F/laneB-done.txt ]; do sleep 5; done
cd $W && git checkout -q --detach $H || exit 1
# drawcheck 3-4 + 3-5, alone (nothing else running)
{ TZ=America/New_York date; echo "head $(git rev-parse HEAD)"; DRAWCHECK_SCENARIOS=3-4,3-5 node tools/perf/drawcheck.mjs; echo "EXIT $?"; TZ=America/New_York date; } > $F/drawcheck-3-4-3-5-$H.txt 2>&1
# the lock vs 0.10.8, and castBots 3-4 1-40 both settings
( { TZ=America/New_York date; npx tsx tools/engine/lockall.ts --layouts 16 --out $S/rel/lock-$H.json; echo "EXIT $?"; TZ=America/New_York date; } > $F/lockall-$H.txt 2>&1; python3 /home/user/sloths-adventure-/reference/qa-reports/REL-33B/probes/lockdiff.py $S/rel/lock-wt-0108-6cfa973e8.json $S/rel/lock-$H.json > $F/lockdiff-0108-6cfa973e8-vs-$H.txt 2>&1 ) &
{ TZ=America/New_York date; npx tsx tools/inspect/castBots.ts --stage 3-4 --seeds 1-40 --setting both --par 1; echo "EXIT $?"; TZ=America/New_York date; } > $F/castBots-3-4-s1-40-$H.txt 2>&1
wait
{ TZ=America/New_York date; echo "head $(git rev-parse HEAD)"; BASE_PATH=/Sloths-Adventure-/ npx vite build 2>&1 | tail -15; echo "vite EXIT ${PIPESTATUS[0]}"; node tools/perf/chunkcheck.mjs; echo "chunkcheck EXIT $?"; TZ=America/New_York date; } > $F/build-chunk-$H.txt 2>&1
{ TZ=America/New_York date; npm run build:store 2>&1 | tail -15; echo "EXIT ${PIPESTATUS[0]}"; TZ=America/New_York date; } > $F/buildstore-$H.txt 2>&1
{ TZ=America/New_York date; python3 tools/testlink/build.py "0.10.9 candidate: 3-4 and 3-5"; echo "EXIT $?"; TZ=America/New_York date; } > $F/testlink-build-$H.txt 2>&1
{ TZ=America/New_York date; node tools/testlink/smoke.mjs; echo "EXIT $?"; TZ=America/New_York date; } > $F/testlink-smoke-$H.txt 2>&1
npx vite --port=5298 --strictPort --host=127.0.0.1 > $F/pagebot-vite-$H.txt 2>&1 &
for i in $(seq 1 120); do grep -q "Local:\|ready in" $F/pagebot-vite-$H.txt && break; sleep 1; done
npx tsx $S/lead/says34.mts $W > $F/spots-3-4-$H.json 2>&1
for shape in "adult normal upright" "adult normal sideways" "kid easy upright" "middle easy sideways"; do
  set -- $shape
  O=$S/pagebot-$H/3-4-$1-$2-$3
  { TZ=America/New_York date; timeout 700 node $S/lead/pagebot.mjs 3-4 $1 $2 $3 $O 5298; echo "EXIT $?"; TZ=America/New_York date; } > $F/pagebot-3-4-$1-$2-$3-$H.txt 2>&1
  { echo "== 3-4 $1 $2 $3 (fresh save)"; python3 $S/lead/trace.py $O/log.json $F/spots-3-4-$H.json $2; } >> $F/trace-3-4-$H.txt 2>&1
done
pkill -f "vite --port=5298" 2>/dev/null
echo done > $F/batch3-done-$H.txt
