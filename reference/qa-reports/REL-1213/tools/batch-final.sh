#!/bin/bash
# REL-1213 step 6c-6f on the frozen head, ONE AT A TIME (drawcheck first, alone). usage: batch-final.sh <worktree at the frozen head>
set -o pipefail
W=$1; R=/home/user/Sloths-Adventure-/reference/qa-reports/REL-1213; F=$R/final; T=/tmp/claude-0/s/045477364771/scratchpad/rel
mkdir -p $F; cd $W || exit 2
H=$(git rev-parse HEAD); h=${H:0:9}
run() { local name=$1; shift; { echo "# $name on $H"; TZ=America/New_York date; "$@"; echo "EXIT $?"; TZ=America/New_York date; } > $F/$name-$h.txt 2>&1; }
# 6e drawcheck ALONE, the gate's list; then 3-9 alone (the gate's list may not hold it)
run drawcheck node tools/perf/drawcheck.mjs
run drawcheck-3-9 env DRAWCHECK_SCENARIOS=3-9 node tools/perf/drawcheck.mjs
# 6c castBots 3-9 seeds 1-40 both settings, every tier; then 2-1 and 2-7 seeds 1-12 both (ENG-LIP + ENG-BAT moved them); rows read
for spec in "3-9 1-40" "2-1 1-12" "2-7 1-12"; do
  set -- $spec; st=$1; sd=$2
  run castBots-$st-s$sd npx tsx tools/inspect/castBots.ts --stage $st --seeds $sd --setting both --par 4 --rows $F/castBots-$st-s$sd-rows-$h.jsonl
  { echo "# rows of castBots $st s$sd on $H"; python3 $T/rows39.py $F/castBots-$st-s$sd-rows-$h.jsonl; echo "EXIT $?"; } > $F/castBots-$st-s$sd-rowsread-$h.txt 2>&1
done
# 6c release.md step 6's pinned-roll files CI does not run (= ciTests.known.json: validate, world1)
run validate-world1 npx tsx --test tools/validate/validate.test.ts tools/validate/world1.test.ts
grep "^not ok" $F/validate-world1-$h.txt | sed -E 's/^not ok [0-9]+ - //' | sort > $F/validate-world1-fails-$h.txt
# 6f the deploy's build + chunkcheck, the store build, clipcheck
{ echo "# BASE_PATH vite build + chunkcheck on $H"; TZ=America/New_York date; BASE_PATH=/Sloths-Adventure-/ npx vite build 2>&1 | tail -15; echo "vite EXIT ${PIPESTATUS[0]}"; node tools/perf/chunkcheck.mjs; echo "chunkcheck EXIT $?"; TZ=America/New_York date; } > $F/build-chunk-$h.txt 2>&1
{ echo "# npm run build:store on $H"; TZ=America/New_York date; npm run build:store 2>&1 | tail -15; echo "EXIT ${PIPESTATUS[0]}"; TZ=America/New_York date; } > $F/buildstore-$h.txt 2>&1
run clipcheck node tools/perf/clipcheck.mjs
# 6d sayspage 3-9 and 'all'
run sayspage-3-9 node tools/engine/sayspage.mjs 3-9 5371
run sayspage-3-9-all node tools/engine/sayspage.mjs 3-9 5372 normal,easy default,tips,quiet all
echo "BATCH DONE on $H $(TZ=America/New_York date)" > $F/batch-done-$h.txt
