#!/bin/bash
# ENG-PERCH-d: the two-size mock (cap = the capped size; full = the largest k <= 1 that covers the box; front = W1's in-front variant)
# on the scratch build 1739e4311 (never pushed), served on 8771. Rows: name stage layout pieceId fx fy fw fh walkY x0 x1
cd "$(dirname "$0")/.."
export PW=/opt/node-tools/node_modules/playwright/index.js
shot() { # name mode ori stage layout pid fx fy fw fh wy x0 x1
  local m='{}'; [ "$2" = full ] && m='{"full":true}'; [ "$2" = front ] && m='{"front":true}'
  MOCK="$m" node tools/perchshot-d.mjs 8771 stills/mock-$1-$2-$3.png $4 $5 normal $3 $6 $7 $8 $9 ${10} ${11} ${12} ${13} > logs/dump-mock-$1-$2-$3.txt 2>&1; echo "EXIT $?" >> logs/dump-mock-$1-$2-$3.txt
}
W1="1-4 1 30 1047 647 443 368 72 2 149"; W4="4-2 1 8 1029 0 340 425 144 101 251"; W9="9-1 1 54 1020 0 304 380 10 76 233"; W10="10-1 1 51 403 0 241 530 97 1 240"
for ori in up side; do
  shot w1 cap $ori $W1 & shot w1 full $ori $W1 & shot w1 front $ori $W1 & wait
  shot w4 cap $ori $W4 & shot w4 full $ori $W4 & shot w9 cap $ori $W9 & wait
  shot w9 full $ori $W9 & shot w10 cap $ori $W10 & shot w10 full $ori $W10 & wait
done
echo ALLDONE
# (the pngs were then saved as .jpg, quality 88, to keep the branch small; sheet-d.py reads the .jpg)
