#!/bin/bash
# ENG-PERCH-e: the lock at f8e9a5d18 vs ENG-PERCH-d's base (1451a3bfa), then seedlist --check 1-4, then drawcheck; each alone, clean worktree
cd /tmp/claude-0/s/223332844375/scratchpad/wt-l
L=/home/user/Sloths-Adventure-/reference/qa-reports/ENG-PERCH-e/logs
(npx tsx tools/engine/lockall.ts --layouts 16 --check /home/user/Sloths-Adventure-/reference/qa-reports/ENG-PERCH-d/logs/lock-1451a3bfa.txt --out $L/lock-f8e9a5d18.txt > $L/lock-run-f8e9a5d18.txt 2>&1; echo "EXIT $?" >> $L/lock-run-f8e9a5d18.txt)
(npx tsx tools/engine/seedlist.ts 1-4 --check > $L/seedlist-1-4-f8e9a5d18.txt 2>&1; echo "EXIT $?" >> $L/seedlist-1-4-f8e9a5d18.txt)
(node tools/perf/drawcheck.mjs > $L/drawcheck-f8e9a5d18.txt 2>&1; echo "EXIT $?" >> $L/drawcheck-f8e9a5d18.txt)
