#!/bin/bash
# REL-0109 step 6c/6f on the frozen head, after drawcheck ends (it runs alone)
S=/tmp/claude-0/s/142822886437/scratchpad; W=$S/wt-freeze; F=$S/final; H=50c78ed41
until grep -q "^EXIT" $F/drawcheck-634363850.txt; do sleep 5; done
cd $W
# 6e (2): the two new stages alone, on the same limits (the gate's list has neither): DRAWCHECK_SCENARIOS
{ TZ=America/New_York date; echo "head $(git rev-parse HEAD)"; DRAWCHECK_SCENARIOS=3-4,3-5 node tools/perf/drawcheck.mjs; echo "EXIT $?"; TZ=America/New_York date; } > $F/drawcheck-3-4-3-5-$H.txt 2>&1
# 6f: the deploy's build, chunkcheck, the store build
{ TZ=America/New_York date; echo "head $(git rev-parse HEAD)"; BASE_PATH=/Sloths-Adventure-/ npx vite build 2>&1 | tail -15; echo "vite EXIT ${PIPESTATUS[0]}"; node tools/perf/chunkcheck.mjs; echo "chunkcheck EXIT $?"; TZ=America/New_York date; } > $F/build-chunk-$H.txt 2>&1
{ TZ=America/New_York date; npm run build:store 2>&1 | tail -15; echo "EXIT ${PIPESTATUS[0]}"; TZ=America/New_York date; } > $F/buildstore-$H.txt 2>&1
# 6c: the gait bots (firsttimer.ts merged), castBots 3-3/3-4/3-5, huntedBots
{ TZ=America/New_York date; npx tsx --test tools/inspect/gaitBare.test.ts tools/inspect/gaitLearn.test.ts tools/inspect/gaitBots.test.ts; echo "EXIT $?"; TZ=America/New_York date; } > $F/gaitBots-$H.txt 2>&1 &
{ TZ=America/New_York date; npx tsx tools/inspect/castBots.ts --stage 3-4 --seeds 1-40 --setting both --par 1; echo "EXIT $?"; TZ=America/New_York date; } > $F/castBots-3-4-s1-40-$H.txt 2>&1
wait
{ TZ=America/New_York date; npx tsx tools/inspect/castBots.ts --stage 3-5 --seeds 1-40 --setting both --par 2; echo "EXIT $?"; TZ=America/New_York date; } > $F/castBots-3-5-s1-40-$H.txt 2>&1
{ TZ=America/New_York date; npx tsx tools/inspect/castBots.ts --stage 3-3 --seeds 1-12 --setting both --par 2; echo "EXIT $?"; TZ=America/New_York date; } > $F/castBots-3-3-s1-12-$H.txt 2>&1
{ TZ=America/New_York date; npx tsx tools/inspect/huntedBots.ts; echo "EXIT $?"; TZ=America/New_York date; } > $F/huntedBots-$H.txt 2>&1
{ TZ=America/New_York date; npx tsx tools/inspect/huntedBots.ts --pebbles; echo "EXIT $?"; TZ=America/New_York date; } > $F/huntedBots-pebbles-$H.txt 2>&1
echo BATCH1 DONE > $F/batch1-done.txt
