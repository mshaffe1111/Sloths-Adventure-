#!/bin/bash
# REL-1211 phase 2a checks on the new-3-7 merge: registrycheck, the delta's touched files + the three CI files the old 3-7 turned red
# (levels, stageQuality, thread) + directLevel37, then castBots 3-7 s1-12 both settings, rows read.
cd /home/user/Sloths-Adventure-
R=reference/qa-reports/REL-1211; L=$R/logs; T=$R/tools; H=$(git rev-parse HEAD); h=${H:0:9}
{ echo "head $H (phase 2a: new 3-7 merged) registrycheck"; TZ=America/New_York date; npx tsx tools/engine/registrycheck.ts; echo "EXIT $?"; TZ=America/New_York date; } > $L/p2a-registrycheck-$h.txt 2>&1
F="src/game/directLevel37.test.ts src/game/thread.test.ts src/game/levels.test.ts src/game/stageQuality.test.ts"
{ echo "head $H (phase 2a) the delta's touched (directLevel37, thread) + levels + stageQuality (the old 3-7's CI reds), conc 2"; TZ=America/New_York date; npx tsx --test --test-concurrency=2 $F 2>&1 | grep -E "^\s*not ok|error:|^# (tests|pass|fail|todo)"; echo "EXIT ${PIPESTATUS[0]}"; TZ=America/New_York date; } > $L/p2a-tests-$h.txt 2>&1
J=$L/p2a-castBots-3-7-s1-12-rows-$h.jsonl; rm -f $J
{ echo "head $H castBots 3-7 seeds 1-12 both settings --par 2"; TZ=America/New_York date; npx tsx tools/inspect/castBots.ts --stage 3-7 --seeds 1-12 --setting both --par 2 --rows $J; echo "EXIT $?"; TZ=America/New_York date; } > $L/p2a-castBots-3-7-s1-12-$h.txt 2>&1
{ echo "head $H rows of castBots 3-7 s1-12"; python3 $T/rows.py $J; echo "EXIT $?"; } > $L/p2a-castBots-3-7-s1-12-rowsread-$h.txt 2>&1
echo "p2a done $(TZ=America/New_York date)" > $L/p2a-done-$h.txt
