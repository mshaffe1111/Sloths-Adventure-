#!/bin/bash
# bar19.sh <outdir>: the bar before 0.10.19's freeze, on the main checkout's exact head, one part after another so no timed check shares the box. Every part keeps its own log ending EXIT n.
S=/tmp/claude-0/s/948420356233/scratchpad; O=$1; R=/home/user/Sloths-Adventure-; mkdir -p $O/tests $O/lock; cd $R || exit 2; H=$(git rev-parse HEAD); echo "$H" > $O/head.txt; export O
now(){ TZ=America/New_York date '+%-I:%M %p'; }
run(){ n=$1; shift; { echo "HEAD $H"; echo "\$ $*"; "$@"; echo "EXIT $?"; } > $O/$n.txt 2>&1; echo "$(now) $n $(tail -1 $O/$n.txt)" | tee -a $O/bar.txt; }; export -f run now; export H
run tsc npx tsc --noEmit -p .
# 1. the short gates, four at a time
printf '%s\n' "artcheck node tools/perf/artcheck.mjs" "knowncheck node tools/perf/knowncheck.mjs" "greencheck node tools/perf/greencheck.mjs" "generality npx tsx tools/engine/generalitycheck.ts" "coverage npx tsx tools/difficulty/coveragecheck.ts" "registry npx tsx tools/engine/registrycheck.ts" "timecheck node tools/timecheck.mjs" "roadmap node tools/roadmapcheck.mjs" | xargs -P 4 -I{} bash -c 'run {}'
# 2. the store build, its chunks, and the test page
run build env BASE_PATH=/Sloths-Adventure-/ npx vite build --outDir dist
run chunk env CHUNKCHECK_BASE=/Sloths-Adventure-/ node tools/perf/chunkcheck.mjs
run testpage python3 tools/testlink/build.py "0.10.19 bar"
# 3. the named and World 5 tests, each file its own process
{ cat $S/logs/r19/named3.txt; git diff --name-only a22f556fa HEAD -- 'src/**/*.test.ts'; } | sort -u | while read f; do [ -f $f ] && echo $f; done > $O/named.txt
xargs -a $O/named.txt -P 4 -I{} $S/tools/one.sh $R $O/tests {}
echo "$(now) tests: $(wc -l < $O/named.txt) files, green $(grep -c '^0 ' $O/tests/results.txt)" | tee -a $O/bar.txt; grep -v '^0 ' $O/tests/results.txt | tee -a $O/bar.txt
# 4. the layout lock against 0.10.18
$S/tools/lockslice.sh check $R $O/lock 4 $S/lock/fz2/all.json > $O/lock.txt 2>&1; echo "$(now) lock EXIT $?" | tee -a $O/bar.txt; grep '^lock\|^  \|^only\|RED' $O/lock.txt | tee -a $O/bar.txt
# 5. the canvas limits on the four levels, two at a time
for s in 5-1 5-2 5-3 5-4; do echo "drawcheck-$s env DRAWCHECK_SCENARIOS=$s node tools/perf/drawcheck.mjs"; done | xargs -P 2 -I{} bash -c 'run {}'
echo "$(now) BAR DONE" | tee -a $O/bar.txt
