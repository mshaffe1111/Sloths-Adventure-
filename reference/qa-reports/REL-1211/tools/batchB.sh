#!/bin/bash
# REL-1211 step 6d/6e/6f part B on the current freeze, ALONE (nothing else running): drawcheck (the gate's list), drawcheck on the given
# stages, clipcheck, sayspage <stage> and <stage> all. usage: batchB.sh <worktree at the frozen head> "<stages>"
set -o pipefail
W=$1; STAGES=$2; R=/home/user/Sloths-Adventure-/reference/qa-reports/REL-1211; F=$R/final
mkdir -p $F; cd $W || exit 2
H=$(git rev-parse HEAD); h=${H:0:9}
run() { local name=$1; shift; { echo "# $name on $H"; TZ=America/New_York date; "$@"; echo "EXIT $?"; TZ=America/New_York date; } > $F/$name-$h.txt 2>&1; }
run drawcheck node tools/perf/drawcheck.mjs
run drawcheck-stages env DRAWCHECK_SCENARIOS=$(echo $STAGES | tr ' ' ',') node tools/perf/drawcheck.mjs
run clipcheck node tools/perf/clipcheck.mjs
p=5271
for st in $STAGES; do
  run sayspage-$st node tools/engine/sayspage.mjs $st $p; p=$((p+1))
  run sayspage-$st-all node tools/engine/sayspage.mjs $st $p normal,easy default,tips,quiet all; p=$((p+1))
done
echo "BATCH B DONE on $H $(TZ=America/New_York date)" > $F/batchB-done-$h.txt
