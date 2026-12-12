#!/bin/bash
# REL-1210: the local checks on the frozen head, ONE AT A TIME (drawcheck first, alone). usage: batch-final.sh <worktree at the frozen head>
set -o pipefail
W=$1; R=/home/user/Sloths-Adventure-/reference/qa-reports/REL-1210; F=$R/final; T=$R/tools
cd $W || exit 2
H=$(git rev-parse HEAD); h=${H:0:9}
run() { local name=$1; shift; { echo "# $name on $H"; TZ=America/New_York date; "$@"; echo "EXIT $?"; TZ=America/New_York date; } > $F/$name-$h.txt 2>&1; }
# 6e drawcheck ALONE, the gate's list; then 3-6 and 3-5 alone (the gate's list may not hold them)
run drawcheck node tools/perf/drawcheck.mjs
run drawcheck-3-6-3-5 env DRAWCHECK_SCENARIOS=3-6,3-5 node tools/perf/drawcheck.mjs
# 6c castBots 3-6 and 3-5 seeds 1-40 both settings, every tier; rows read
for st in 3-6 3-5; do
  run castBots-$st-s1-40 npx tsx tools/inspect/castBots.ts --stage $st --seeds 1-40 --setting both --par 4 --rows $F/castBots-$st-s1-40-rows-$h.jsonl
  { echo "# rows of castBots $st s1-40 on $H"; python3 $T/rows.py $F/castBots-$st-s1-40-rows-$h.jsonl 3-6; echo "EXIT $?"; } > $F/castBots-$st-s1-40-rowsread-$h.txt 2>&1
done
run huntedBots npx tsx tools/inspect/huntedBots.ts
run huntedBots-pebbles npx tsx tools/inspect/huntedBots.ts --pebbles
# 6c the pinned-roll files CI does not run (validate, world1), and the gait trio + castBots.test as the brief names
run validate-world1 npx tsx --test tools/validate/validate.test.ts tools/validate/world1.test.ts
grep "^not ok" $F/validate-world1-$h.txt | sed -E 's/^not ok [0-9]+ - //' | sort > $F/validate-world1-fails-$h.txt
run gait npx tsx --test tools/inspect/gaitBare.test.ts tools/inspect/gaitLearn.test.ts tools/inspect/gaitBots.test.ts
run castBots-test npx tsx --test tools/inspect/castBots.test.ts
# 6f the deploy's build + chunkcheck, the store build, clipcheck
{ echo "# BASE_PATH vite build + chunkcheck on $H"; TZ=America/New_York date; BASE_PATH=/Sloths-Adventure-/ npx vite build 2>&1 | tail -15; echo "vite EXIT ${PIPESTATUS[0]}"; node tools/perf/chunkcheck.mjs; echo "chunkcheck EXIT $?"; TZ=America/New_York date; } > $F/build-chunk-$h.txt 2>&1
{ echo "# npm run build:store on $H"; TZ=America/New_York date; npm run build:store 2>&1 | tail -15; echo "EXIT ${PIPESTATUS[0]}"; TZ=America/New_York date; } > $F/buildstore-$h.txt 2>&1
run clipcheck node tools/perf/clipcheck.mjs
# 6d sayspage
run sayspage-3-6 node tools/engine/sayspage.mjs 3-6 5271
run sayspage-3-5 node tools/engine/sayspage.mjs 3-5 5272
run sayspage-3-6-all node tools/engine/sayspage.mjs 3-6 5273 normal,easy default,tips,quiet all
run sayspage-3-5-all node tools/engine/sayspage.mjs 3-5 5274 normal,easy default,tips,quiet all
echo "BATCH DONE on $H" > $F/batch-done-$h.txt
