#!/bin/bash
# bisect test: 4-5 child easy 37 time == 151.8 (good, as main and the line's base) -> 0; any other time -> 1; no row -> 125 (skip)
S=/tmp/claude-0/s/535105488691/scratchpad; C=$(git rev-parse --short=9 HEAD); mkdir -p $S/logs/bis
timeout 900 npx tsx tools/inspect/castBots.ts --stage 4-5 --seeds 37 --setting easy --bots child --par 1 --rows $S/logs/bis/b-$C.jsonl > $S/logs/bis/b-$C.txt 2>&1
T=$(python3 -c "
import json
for l in open('$S/logs/bis/b-$C.jsonl'): r=json.loads(l); print(r['time'])" 2>/dev/null)
echo "$C time=$T $(TZ=America/New_York date '+%-I:%M:%S %p')" >> $S/logs/bis/steps.txt
[ -z "$T" ] && exit 125
[ "$T" = "151.8" ] && exit 0 || exit 1
