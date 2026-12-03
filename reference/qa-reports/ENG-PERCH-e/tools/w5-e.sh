#!/bin/bash
# ENG-PERCH-e: W5 5-8 layout 1 piece 5 (World 1's frame, front), BEFORE on 5bf012428's dev build (8782), AFTER on cba0e0656's (8781)
S=/tmp/claude-0/s/223332844375/scratchpad
E=/home/user/Sloths-Adventure-/reference/qa-reports/ENG-PERCH-e
cd $S/wt-base && (NODE_ENV=development npx vite build --mode development --outDir $S/dist-base > $E/logs/devbuild-5bf012428.txt 2>&1; echo EXIT $? >> $E/logs/devbuild-5bf012428.txt)
cd $S/dist-base && (python3 -m http.server 8782 --bind 127.0.0.1 > $S/serve2.txt 2>&1 &)
sleep 1
cd $E && export PW=/opt/node-tools/node_modules/playwright/index.js
T=../ENG-PERCH-d/tools/perchshot-d.mjs
shot() { node $T $1 stills/$2-w5-$3.png 5-8 1 normal $3 5 1047 647 443 368 72 2 149 > logs/dump-$2-w5-$3.txt 2>&1; echo "EXIT $?" >> logs/dump-$2-w5-$3.txt; }
shot 8782 before up & shot 8782 before side & shot 8781 after-e up & shot 8781 after-e side & wait
echo ALLDONE
