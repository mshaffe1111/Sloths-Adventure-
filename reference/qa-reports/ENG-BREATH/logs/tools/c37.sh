#!/bin/bash
# c37.sh <wt> <commit>: 4-5 child easy seed 37 at that commit; prints "commit time"
S=/tmp/claude-0/s/535105488691/scratchpad; W=$1; C=$2; cd $S/wt-$W || exit 9
git checkout -q --detach $C || exit 8
L=$S/logs/bis/c37-$C.txt; mkdir -p $S/logs/bis
{ echo "tree $(git rev-parse --short=9 HEAD)"; timeout 900 npx tsx tools/inspect/castBots.ts --stage 4-5 --seeds 37 --setting easy --bots child --par 1 --rows $S/logs/bis/c37-$C.jsonl; echo EXIT $?; } > $L 2>&1
python3 -c "
import json
for l in open('$S/logs/bis/c37-$C.jsonl'): r=json.loads(l); print('$C', r['pass'], r['time'])" 2>/dev/null || echo "$C ERROR $(tail -3 $L)"
