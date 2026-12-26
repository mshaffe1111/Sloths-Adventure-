#!/bin/bash
# bar (c): one phone stage load per fresh process (loadone.ts: engine.ts:1340-1343's own lines), 5 reps, base / 1234a6a7a / head interleaved
S=/tmp/claude-0/s/318955028029/scratchpad
for r in 1 2 3 4 5; do
  echo "== rep $r $(uptime)"
  for v in "base 6de38171b wt-base" "spire 1234a6a7a wt-1234" "head d9cf32de4 wt-h3"; do
    set -- $v
    for st in 4-9 4-5 1-1 3-1 9-3; do for se in normal easy; do echo "$1 $2 $(cd $S/$3 && npx tsx loadone.ts $st $se)"; done; done
  done
done
echo EXIT 0
