#!/bin/bash
# w9lock2.sh <tree dir> <name>: the live levels of a tree against main's (lk/base-*.json), 4 layouts, both settings
SP=/tmp/claude-0/s/814435744300/scratchpad; for i in 0 1 2; do S=$(awk -v i=$i 'NR%3==i' $SP/stages.txt | paste -sd,); (cd $1 && npx tsx tools/engine/lockall.ts --layouts 4 --stages $S --check $SP/lk/base-$i.json 2>/dev/null | grep -vE "^$|gen2 gained" | cut -c1-140) & done; wait
