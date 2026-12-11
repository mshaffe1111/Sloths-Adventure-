#!/bin/bash
# REL-1210: the local checks not yet started at the refreeze (11:52 AM), on the new frozen head, ONE AT A TIME. usage: batch-rest.sh <worktree at the frozen head>
set -o pipefail
W=$1; R=/home/user/Sloths-Adventure-/reference/qa-reports/REL-1210; F=$R/final; T=$R/tools
cd $W || exit 2
H=$(git rev-parse HEAD); h=${H:0:9}
run() { local name=$1; shift; { echo "# $name on $H"; TZ=America/New_York date; "$@"; echo "EXIT $?"; TZ=America/New_York date; } > $F/$name-$h.txt 2>&1; }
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
