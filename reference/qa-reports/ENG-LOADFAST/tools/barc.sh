#!/bin/bash
# bar (c): one phone load per fresh process (loadone.ts: engine.ts's own lines, ENG-AIRFAST2), reps interleaved base / head / new, uptime
# before each rep. barc.sh <reps> <stages...>
S=/tmp/claude-0/s/436324070814/scratchpad; reps=$1; shift
for r in $(seq $reps); do
  echo "== rep $r $(uptime)"
  for v in "base 6de38171b t-base" "head d9cf32de4 t-head" "new $(git -C $S/t-new rev-parse --short=9 HEAD) t-new"; do
    set -- $v; tag=$1; hash=$2; wt=$3; shift 3
    for st in $STAGES; do for se in normal easy; do echo "$tag $hash $(cd $S/$wt && npx tsx loadone.ts $st $se)"; done; done
  done
done
echo EXIT 0
