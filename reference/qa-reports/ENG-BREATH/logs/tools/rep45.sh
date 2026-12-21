#!/bin/bash
# rep45.sh <wt> <label>: the three moved 4-5 Easy rows only
S=/tmp/claude-0/s/535105488691/scratchpad; W=$1; L=$S/logs/rep45-$2.txt; cd $S/wt-$W
{ echo "$2: tree $(git rev-parse --short=9 HEAD) changed lines: $(git diff -U0 -- src | grep -c '^[-+][^-+]')"; git diff -U0 -- src | grep '^[-+][^-+]';
  timeout 900 npx tsx tools/inspect/castBots.ts --stage 4-5 --seeds 37 --setting easy --bots child --par 1 --rows $S/logs/rep45-$2-child.jsonl; echo EXIT $?;
  timeout 900 npx tsx tools/inspect/castBots.ts --stage 4-5 --seeds 4,34 --setting easy --bots middle --par 1 --rows $S/logs/rep45-$2-middle.jsonl; echo EXIT $?; } > $L 2>&1
