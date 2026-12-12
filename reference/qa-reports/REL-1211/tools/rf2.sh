#!/bin/bash
# REL-1211 refreeze checks on the merged head (petals + ENG-QUICK + R-165.698): rollGuard.test whole (+ petals, directLevel38 again),
# castBots 3-8 s1-12 both settings --par 2, rows read.
cd /home/user/Sloths-Adventure-
R=reference/qa-reports/REL-1211; L=$R/logs; T=$R/tools; H=$(git rev-parse HEAD); h=${H:0:9}
{ echo "head $H (refreeze: petals + ENG-QUICK + R-165.698) rollGuard.test whole + petals.test + directLevel38.test, conc 2"; TZ=America/New_York date; npx tsx --test --test-concurrency=2 src/game/rollGuard.test.ts src/game/petals.test.ts src/game/directLevel38.test.ts 2>&1 | grep -E "^\s*not ok|error:|^# (tests|pass|fail|todo)"; echo "EXIT ${PIPESTATUS[0]}"; TZ=America/New_York date; } > $L/rf2-rollGuard-$h.txt 2>&1
J=$L/rf2-castBots-3-8-s1-12-rows-$h.jsonl; rm -f $J
{ echo "head $H castBots 3-8 seeds 1-12 both settings --par 2"; TZ=America/New_York date; npx tsx tools/inspect/castBots.ts --stage 3-8 --seeds 1-12 --setting both --par 2 --rows $J; echo "EXIT $?"; TZ=America/New_York date; } > $L/rf2-castBots-3-8-s1-12-$h.txt 2>&1
{ echo "head $H rows of castBots 3-8 s1-12"; python3 $T/rows.py $J; echo "EXIT $?"; } > $L/rf2-castBots-3-8-s1-12-rowsread-$h.txt 2>&1
echo "rf2 done $(TZ=America/New_York date)" > $L/rf2-done-$h.txt
