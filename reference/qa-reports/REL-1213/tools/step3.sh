#!/bin/bash
# REL-1213 steps 2-3 after M3, one at a time: registrycheck; seedlist 3-9 --check; directLevel39.test; lock vs main --intended 3-9
S=/tmp/claude-0/s/045477364771/scratchpad/rel; cd /home/user/Sloths-Adventure- || exit 2
M=$(git rev-parse HEAD); m=${M:0:9}
run() { local name=$1; shift; { echo "# $name on $M"; TZ=America/New_York date; "$@"; echo "EXIT $?"; TZ=America/New_York date; } > $S/$name-$m.txt 2>&1; }
run registry npx tsx tools/engine/registrycheck.ts
run seedlist-3-9 npx tsx tools/engine/seedlist.ts 3-9 --check
run directLevel39 npx tsx --test src/game/directLevel39.test.ts
run lock-m3 npx tsx tools/engine/lockall.ts --layouts 16 --out $S/locks/lock-m3-$m.json --check $S/locks/lock-main-db2b3351a.json --intended 3-9
{ echo "# lockdiff main db2b3351a vs M3 $M"; python3 $S/lockdiff.py $S/locks/lock-main-db2b3351a.json $S/locks/lock-m3-$m.json "main db2b3351a" "M3 $m"; } > $S/lockdiff-m3-$m.txt 2>&1
echo "STEP3 DONE on $M ($(TZ=America/New_York date))" > $S/step3-done-$m.txt
