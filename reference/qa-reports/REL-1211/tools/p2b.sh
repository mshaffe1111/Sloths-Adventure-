#!/bin/bash
# REL-1211 phase 2b pre-freeze checks on the merged head (after the What's New commit): registrycheck; the delta's critical files
# (directLevel37/38, beadLine, thread, levels, stageQuality, dotLines, dotTips, playerText, whatsNew, the six W4) conc 2;
# castBots 3-7 and 3-8 seeds 1-12 both settings --par 2, rows read.
cd /home/user/Sloths-Adventure-
R=reference/qa-reports/REL-1211; L=$R/logs; T=$R/tools; H=$(git rev-parse HEAD); h=${H:0:9}
{ echo "head $H (phase 2b) registrycheck"; TZ=America/New_York date; npx tsx tools/engine/registrycheck.ts; echo "EXIT $?"; TZ=America/New_York date; } > $L/p2b-registrycheck-$h.txt 2>&1
F="src/game/directLevel37.test.ts src/game/directLevel38.test.ts src/game/beadLine.test.ts src/game/thread.test.ts src/game/levels.test.ts src/game/stageQuality.test.ts src/game/dotLines.test.ts src/game/dotTips.test.ts src/game/playerText.test.ts src/game/whatsNew.test.ts src/game/w4Catch.test.ts src/game/w4Puzzles.test.ts src/game/w4RealReach.test.ts src/game/w4Stage46.test.ts src/game/w4Stages.test.ts src/game/w4Water.test.ts"
for f in $F; do git cat-file -e HEAD:$f || echo "MISSING $f"; done
{ echo "head $H (phase 2b) the delta's critical files: $(echo $F | wc -w), conc 2"; TZ=America/New_York date; npx tsx --test --test-concurrency=2 $F 2>&1 | grep -E "^\s*not ok|error:|^# (tests|pass|fail|todo)"; echo "EXIT ${PIPESTATUS[0]}"; TZ=America/New_York date; } > $L/p2b-critical-$h.txt 2>&1
for st in 3-8 3-7; do
  J=$L/p2b-castBots-$st-s1-12-rows-$h.jsonl; rm -f $J
  { echo "head $H castBots $st seeds 1-12 both settings --par 2"; TZ=America/New_York date; npx tsx tools/inspect/castBots.ts --stage $st --seeds 1-12 --setting both --par 2 --rows $J; echo "EXIT $?"; TZ=America/New_York date; } > $L/p2b-castBots-$st-s1-12-$h.txt 2>&1
  { echo "head $H rows of castBots $st s1-12"; python3 $T/rows.py $J; echo "EXIT $?"; } > $L/p2b-castBots-$st-s1-12-rowsread-$h.txt 2>&1
done
echo "p2b done $(TZ=America/New_York date)" > $L/p2b-done-$h.txt
