#!/bin/bash
# INT-R6 lane A (CPU gates, one at a time) on a FROZEN worktree $1, main base worktree $2, out $3. PASS/FAIL lines to $3/fullset.txt
S=$(cd "$(dirname "$0")" && pwd); W=$1; M=$2; O=$3; mkdir -p $O; SUM=$O/fullset.txt; cd "$W" || exit 9
echo "== lane A on $(git rev-parse --short=9 HEAD) (main base $(git -C $M rev-parse --short=9 HEAD)) start $(TZ=America/New_York date +'%-I:%M %p')" >> $SUM
g() { local name=$1; shift; local t0=$SECONDS; ( eval "$@" ) > "$O/g-$name.log" 2>&1; local rc=$?
  if [ $rc -eq 0 ]; then v=PASS; else v=FAIL; fi; echo "A $name $v (exit $rc, $((SECONDS-t0)) s) at $(TZ=America/New_York date +'%-I:%M %p')" >> $SUM; }
g tsc "npx tsc --noEmit -p ."
g vitebuild "BASE_PATH=/Sloths-Adventure-/ npx vite build"
g chunkcheck "node tools/perf/chunkcheck.mjs"
g shipcheck "bash $S/shipcheck.sh origin/main dist"
g artcheck "node tools/perf/artcheck.mjs"
g knowncheck "node tools/perf/knowncheck.mjs"
g generalitycheck "npx tsx tools/engine/generalitycheck.ts"
g coveragecheck "npx tsx tools/difficulty/coveragecheck.ts"
g unshallow "git fetch -q --unshallow origin || git fetch -q origin"
g roadmapcheck "node tools/roadmapcheck.mjs"
g timecheck "node tools/timecheck.mjs"
g seedlist11 "npx tsx tools/engine/seedlist.ts 1-1 --check"
g lockall "npx tsx tools/engine/lockall.ts --layouts 4 --check $O/lock-main.json --intended 2-9"
g shardplan 'P=$(npx tsx tools/engine/registrycheck.ts --shards --print); echo "plan $P"; npx tsx tools/engine/registrycheck.ts'
g funcheck "npx tsx tools/validate/funcheck.ts"
g fundiff "bash $W/reference/qa-reports/INT-R5/tools/fundiff.sh $O/g-funcheck.log $W"
g buildstore "npm run build:store"
g tierbots "npx tsx --test tools/inspect/tierBots.test.ts"
g storytipscan "npx tsx tools/engine/storyTipScan.ts --check"
g tipwalk "npx tsx tools/engine/tipwalk.ts --layouts 4"
g teachfirst "npx tsx tools/engine/teachFirstScan.ts --check"
TL=$(grep -m1 'run: npx tsx --test tools/engine/library.test.ts' .github/workflows/gates.yml | sed 's/^ *- run: //')
g toolline "$TL"
g paint0 "npx tsx tools/engine/paintcheck.ts --part 0/3"
g paint1 "npx tsx tools/engine/paintcheck.ts --part 1/3"
g paint2 "npx tsx tools/engine/paintcheck.ts --part 2/3"
echo "== lane A done $(TZ=America/New_York date +'%-I:%M %p')" >> $SUM
