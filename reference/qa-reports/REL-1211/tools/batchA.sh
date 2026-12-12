#!/bin/bash
# REL-1211 step 6c/6f part A on the current freeze (not timing-sensitive; may share the CPU): castBots s1-40 for the given stages, rows
# read; huntedBots (+ --pebbles); validate + world1 (the pinned-roll files no workflow runs); the gait trio; castBots.test; the deploy's
# build + chunkcheck; npm run build:store. usage: batchA.sh <worktree at the frozen head> "<stages>" <par>
set -o pipefail
W=$1; STAGES=$2; PAR=${3:-2}; R=/home/user/Sloths-Adventure-/reference/qa-reports/REL-1211; F=$R/final; T=$R/tools
mkdir -p $F; cd $W || exit 2
H=$(git rev-parse HEAD); h=${H:0:9}
run() { local name=$1; shift; { echo "# $name on $H"; TZ=America/New_York date; "$@"; echo "EXIT $?"; TZ=America/New_York date; } > $F/$name-$h.txt 2>&1; }
for st in $STAGES; do
  run castBots-$st-s1-40 npx tsx tools/inspect/castBots.ts --stage $st --seeds 1-40 --setting both --par $PAR --rows $F/castBots-$st-s1-40-rows-$h.jsonl
  { echo "# rows of castBots $st s1-40 on $H"; python3 $T/rows.py $F/castBots-$st-s1-40-rows-$h.jsonl; echo "EXIT $?"; } > $F/castBots-$st-s1-40-rowsread-$h.txt 2>&1
done
run huntedBots npx tsx tools/inspect/huntedBots.ts
run huntedBots-pebbles npx tsx tools/inspect/huntedBots.ts --pebbles
run validate-world1 npx tsx --test tools/validate/validate.test.ts tools/validate/world1.test.ts
grep "^not ok" $F/validate-world1-$h.txt | sed -E 's/^not ok [0-9]+ - //' | sort > $F/validate-world1-fails-$h.txt
run gait npx tsx --test tools/inspect/gaitBare.test.ts tools/inspect/gaitLearn.test.ts tools/inspect/gaitBots.test.ts
run castBots-test npx tsx --test tools/inspect/castBots.test.ts
{ echo "# BASE_PATH vite build + chunkcheck on $H"; TZ=America/New_York date; BASE_PATH=/Sloths-Adventure-/ npx vite build 2>&1 | tail -15; echo "vite EXIT ${PIPESTATUS[0]}"; node tools/perf/chunkcheck.mjs; echo "chunkcheck EXIT $?"; TZ=America/New_York date; } > $F/build-chunk-$h.txt 2>&1
{ echo "# npm run build:store on $H"; TZ=America/New_York date; npm run build:store 2>&1 | tail -15; echo "EXIT ${PIPESTATUS[0]}"; TZ=America/New_York date; } > $F/buildstore-$h.txt 2>&1
echo "BATCH A DONE on $H $(TZ=America/New_York date)" > $F/batchA-done-$h.txt
