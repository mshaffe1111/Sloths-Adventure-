#!/bin/bash
# bar (b): lcdump --layouts 4 alone, 2 runs each (3 did not fit the hard stop), base / head interleaved, uptime before each
S=/tmp/claude-0/s/318955028029/scratchpad
for r in 1 2; do
  for v in "base 6de38171b wt-base" "head d9cf32de4 wt-h3"; do
    set -- $v
    echo "== run $r $1 $2 $(uptime)"
    (cd $S/$3 && npx tsx tools/engine/lcdump.ts --layouts 4 2>/dev/null | tail -1)
  done
done
echo EXIT 0
