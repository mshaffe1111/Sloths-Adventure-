#!/bin/bash
# REL-1213 before the refreeze push, on the merged head (one at a time): the lead's quick sight + the fixed tests; coveragecheck;
# registrycheck; the lock vs main --intended 3-9 + lockdiff. Logs in the REL-1213 folder, each naming its head.
S=/tmp/claude-0/s/045477364771/scratchpad/rel; R=/home/user/Sloths-Adventure-/reference/qa-reports/REL-1213/refreeze; mkdir -p $R
cd ${1:-/home/user/Sloths-Adventure-} || exit 2
M=$(git rev-parse HEAD); m=${M:0:9}
run() { local name=$1; shift; { echo "# $name on $M"; TZ=America/New_York date; "$@"; echo "EXIT $?"; TZ=America/New_York date; } > $R/$name-$m.txt 2>&1; }
F="src/game/stageSheets.test.ts src/game/petals.test.ts src/game/zones.test.ts src/game/ringKillsCounted.test.ts src/game/directLevel39.test.ts src/game/groundwork.test.ts src/game/thread.test.ts src/game/rollGuard.test.ts src/game/wantTime.test.ts src/game/gen2/worlds/w2Arc23.test.ts src/game/pacerBehindBanks.test.ts src/game/safeRiverPreload.test.ts src/game/sheetWarm.test.ts src/game/spriteSheets.test.ts src/game/stageManifest.test.ts src/game/weatherDrift.test.ts tools/engine/registrycheck.test.ts"
for f in $F; do git cat-file -e HEAD:$f 2>/dev/null || echo "MISSING $f" >> $R/quick-missing-$m.txt; done
run tsc npx tsc --noEmit -p .
run quick npx tsx --test $(for f in $F; do [ -f $f ] && echo $f; done)
run coverage npx tsx tools/difficulty/coveragecheck.ts
run registry npx tsx tools/engine/registrycheck.ts
run lock npx tsx tools/engine/lockall.ts --layouts 16 --out $S/locks/lock-$m.json --check $S/locks/lock-main-db2b3351a.json --intended 3-9
{ echo "# lockdiff main db2b3351a vs $M"; python3 $S/lockdiff.py $S/locks/lock-main-db2b3351a.json $S/locks/lock-$m.json "main db2b3351a" "$m"; } > $R/lockdiff-$m.txt 2>&1
gzip -c $S/locks/lock-$m.json > $R/lock-$m.json.gz
echo "PREFREEZE DONE on $M $(TZ=America/New_York date)" > $R/prefreeze-done-$m.txt
