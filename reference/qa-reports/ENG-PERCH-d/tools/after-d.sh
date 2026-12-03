#!/bin/bash
# ENG-PERCH-d: AFTER stills of the pick on 5bf012428's dev build (fresh build, served on 8772), Pokey settled by physics, dumps beside
cd "$(dirname "$0")/.."
export PW=/opt/node-tools/node_modules/playwright/index.js
shot() { node tools/perchshot-d.mjs 8772 stills/after-$1-$2.png $3 $4 normal $2 $5 $6 $7 $8 $9 ${10} ${11} ${12} > logs/dump-after-$1-$2.txt 2>&1; echo "EXIT $?" >> logs/dump-after-$1-$2.txt; }
W1="1-4 1 30 1047 647 443 368 72 2 149"; W4="4-2 1 8 1029 0 340 425 144 101 251"; W9="9-1 1 54 1020 0 304 380 10 76 233"; W10="10-1 1 51 403 0 241 530 97 1 240"; W3="3-1 2 80 1617 0 260 366 3 67 177"
for ori in up side; do
  shot w1 $ori $W1 & shot w4 $ori $W4 & shot w9 $ori $W9 & shot w10 $ori $W10 & shot w3 $ori $W3 & wait
done
echo ALLDONE
