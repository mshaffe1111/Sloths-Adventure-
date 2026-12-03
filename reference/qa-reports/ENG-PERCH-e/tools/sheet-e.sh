#!/bin/bash
# ENG-PERCH-e: the climb-top sheet. BEFORE = 82fd17510 (dist-fix, 8781) and the merge 38960e4a7 (dist-m, 8783) for 3-1;
# AFTER = 6b0455673 (dist-g, 8785) and a LOCAL merge of the final head into t-kit-w3a (dist-m2, 8786; never pushed) for 3-1.
S=/tmp/claude-0/s/223332844375/scratchpad; E=/home/user/Sloths-Adventure-/reference/qa-reports/ENG-PERCH-e; L=$E/logs
cd $S/wt-fix && [ "$(git rev-parse --short=9 HEAD)" = 6b0455673 ] || exit 2
(NODE_ENV=development npx vite build --mode development --outDir $S/dist-g > $L/devbuild-6b0455673.txt 2>&1; echo "EXIT $?" >> $L/devbuild-6b0455673.txt)
cd $S/wt-m && git reset -q --hard && git checkout -q --detach origin/t-kit-w3a && git merge --no-ff --no-commit 8c34e999c > /dev/null 2>&1
git checkout -q --ours reference/art/CATALOG-MASTER.csv src/game/art/inventory/w1.json src/game/art/inventory/w6.json src/game/art/inventory/w8.json
git -C /home/user/Sloths-Adventure- show 8c34e999c:reference/art/CATALOG-MASTER.csv > $S/master-perch2.csv
python3 -I $E/tools/carry-picks.py $S/master-perch2.csv reference/art/CATALOG-MASTER.csv > $L/m2-carry.txt 2>&1 && python3 tools/art/catalog_master.py --emit >> $L/m2-carry.txt 2>&1; echo "EXIT $?" >> $L/m2-carry.txt
(NODE_ENV=development npx vite build --mode development --outDir $S/dist-m2 > $L/m2-devbuild.txt 2>&1; echo "EXIT $?" >> $L/m2-devbuild.txt)
git reset -q --hard && git checkout -q --detach origin/t-kit-w3a
for pd in "8781 dist-fix" "8783 dist-m" "8785 dist-g" "8786 dist-m2"; do set -- $pd; (cd $S/$2 && python3 -m http.server $1 --bind 127.0.0.1 > /dev/null 2>&1 &); done; sleep 2
export PW=/opt/node-tools/node_modules/playwright/index.js; T=$E/../ENG-PERCH-d/tools/perchshot-d.mjs
shot() { node $T $1 $E/stills/sheet-$2-$3-$4.png $5 $6 normal $4 $7 $8 $9 ${10} ${11} ${12} ${13} ${14} > $L/dump-sheet-$2-$3-$4.txt 2>&1; echo "EXIT $?" >> $L/dump-sheet-$2-$3-$4.txt; }
W1="1-4 1 30 1047 647 443 368 72 2 149"; W5="5-8 1 5 1047 647 443 368 72 2 149"; W4="4-2 1 8 1029 0 340 425 144 101 251"; W9="9-1 1 54 1020 0 304 380 10 76 233"; W10="10-1 1 51 403 0 241 530 97 1 240"; W3="3-1 2 80 1617 0 260 366 3 67 177"
for ab in "8781 before" "8785 after"; do set -- $ab; P=$1; N=$2
  shot $P $N w1 up $W1 & shot $P $N w1 side $W1 & shot $P $N w5 up $W5 & wait
  shot $P $N w4 up $W4 & shot $P $N w9 up $W9 & shot $P $N w10 up $W10 & wait
done
shot 8783 before w3 up $W3 & shot 8786 after w3 up $W3 & wait
for p in $(ps -eo pid,cmd | grep -E "http.server 878[1356]" | grep -v grep | awk '{print $1}'); do kill $p; done
echo ALLDONE
