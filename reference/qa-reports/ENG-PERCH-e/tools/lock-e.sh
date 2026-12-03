#!/bin/bash
# ENG-PERCH-e: at commit $1 in clean worktree $2 (logs to $3): the lock vs ENG-PERCH-d's base (1451a3bfa), seedlist --check 1-4, drawcheck; each alone
C=$1; W=$2; L=$3
cd "$W" && git checkout -q --detach "$C" || exit 2
(npx tsx tools/engine/lockall.ts --layouts 16 --check /home/user/Sloths-Adventure-/reference/qa-reports/ENG-PERCH-d/logs/lock-1451a3bfa.txt --out $L/lock-$C.txt > $L/lock-run-$C.txt 2>&1; echo "EXIT $?" >> $L/lock-run-$C.txt)
(npx tsx tools/engine/seedlist.ts 1-4 --check > $L/seedlist-1-4-$C.txt 2>&1; echo "EXIT $?" >> $L/seedlist-1-4-$C.txt)
(node tools/perf/drawcheck.mjs > $L/drawcheck-$C.txt 2>&1; echo "EXIT $?" >> $L/drawcheck-$C.txt)
