#!/bin/bash
# what has to be seen before the word for the full run: first27.sh <hash>, in the worktree w7
SP=/tmp/claude-0/s/814435744300/scratchpad; cd $SP/w7; git reset -q --hard; git checkout -q --detach $1 || exit 1; git log -1 --format='%H tree %T'; ls node_modules > /dev/null || exit 1
npx tsc --noEmit -p . | head -5; echo "tsc $?"; for c in "npx tsx tools/engine/generalitycheck.ts" "node tools/perf/knowncheck.mjs" "node tools/timecheck.mjs" "node tools/perf/artcheck.mjs" "node tools/roadmapcheck.mjs" "bash tools/team/shardproof.sh"; do echo "$c: $($c 2>&1 | tail -1 | cut -c1-140)"; done
git show b1670be5f:src/game/stageFiles.json > /tmp/sfa.json; node $SP/lists.cjs /tmp/sfa.json src/game/stageFiles.json $SP/w7 | cut -c1-260
cp $SP/hearts27.mts ./hearts27.mts; npx tsx hearts27.mts 6; rm -f hearts27.mts
(npx vite --port 5193 --strictPort > $SP/r27/vite.log 2>&1 & echo $! > $SP/r27/vite.pid); sleep 6
node $SP/help27/help.mjs 5193 2-1 1 2; node $SP/help27/help.mjs 5193 2-1 6 2; HELP=teach node $SP/help27/help.mjs 5193 2-1 1 2; SIDE=1 node $SP/help27/help.mjs 5193 2-1 1 2; TZ=America/New_York date '+%-I:%M %p'
