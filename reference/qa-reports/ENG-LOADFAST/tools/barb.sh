#!/bin/bash
# bar (b): lcdump --layouts 4 timed ALONE, base 6de38171b (the head's lcdump.ts copied in: base has none) and new, interleaved, 3 runs each
S=/tmp/claude-0/s/436324070814/scratchpad
for r in 1 2 3; do for v in "base 6de38171b t-base" "new $(git -C $S/t-new rev-parse --short=9 HEAD) t-new"; do
  set -- $v; echo "== run $r $1 $2 $(uptime)"
  (cd $S/$3 && npx tsx tools/engine/lcdump.ts --layouts 4 2>/dev/null | tail -1)
done; done
echo EXIT 0
