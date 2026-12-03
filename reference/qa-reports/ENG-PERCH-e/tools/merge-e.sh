#!/bin/bash
# ENG-PERCH-e: tonight's merge checks at commit $1 in clean worktree $2 (logs to $3, stills to $4, dist to $5, port $6):
# a fresh dev build, the 3-1 perch still (layout 2 piece 80, W3's kit frame 1617,0 260x366 walk 3 x 67-177) up + side,
# seedlist 3-1 --check, drawcheck; each alone
C=$1; W=$2; L=$3; ST=$4; D=$5; P=$6
cd "$W" && [ "$(git rev-parse --short=9 HEAD)" = "$C" ] || { echo "worktree not at $C"; exit 2; }
rm -rf "$D" && (NODE_ENV=development npx vite build --mode development --outDir "$D" > $L/m-devbuild-$C.txt 2>&1; echo "EXIT $?" >> $L/m-devbuild-$C.txt)
(cd "$D" && python3 -m http.server $P --bind 127.0.0.1 > /dev/null 2>&1 &) ; sleep 1
export PW=/opt/node-tools/node_modules/playwright/index.js
T=/home/user/Sloths-Adventure-/reference/qa-reports/ENG-PERCH-d/tools/perchshot-d.mjs
for o in up side; do (node $T $P $ST/m-w3-3-1-$o.png 3-1 2 normal $o 80 1617 0 260 366 3 67 177 > $L/m-dump-w3-3-1-$o.txt 2>&1; echo "EXIT $?" >> $L/m-dump-w3-3-1-$o.txt) & done; wait
(npx tsx tools/engine/seedlist.ts 3-1 --check > $L/m-seedlist-3-1-$C.txt 2>&1; echo "EXIT $?" >> $L/m-seedlist-3-1-$C.txt)
(node tools/perf/drawcheck.mjs > $L/m-drawcheck-$C.txt 2>&1; echo "EXIT $?" >> $L/m-drawcheck-$C.txt)
echo ALLDONE
