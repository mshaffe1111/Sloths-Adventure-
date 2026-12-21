#!/bin/bash
# runw4.sh <tree> <tag>: castBots 4-5 and 4-9 (item 6's stages), seeds 1-40 both settings
T=$1; TAG=$2; L=/home/user/Sloths-Adventure-/reference/qa-reports/ENG-MIDPLAY/logs/cast; cd $T
for s in ${3:-4-5 4-9}; do
  f=$L/castBots-$s-s1-40-$TAG.txt; start=$(date +%s)
  timeout 3600 /home/user/Sloths-Adventure-/node_modules/.bin/tsx tools/inspect/castBots.ts --stage $s --seeds 1-40 --setting both --par 2 > $f 2>&1
  echo "EXIT $? ($(( $(date +%s) - start )) s, tree $(git rev-parse --short HEAD))" >> $f
done
