#!/bin/bash
# bar (c), order rotated: one phone load per fresh process (loadone.ts: engine.ts's own lines); for each rep, each stage and setting, the
# three versions back to back, the first one rotating rep by rep (base/head/new, head/new/base, new/base/head). barc2.sh <reps>; STAGES env
S=/tmp/claude-0/s/436324070814/scratchpad; reps=$1
V=("base 6de38171b t-base" "head d9cf32de4 t-head" "new $(git -C $S/t-new rev-parse --short=9 HEAD) t-new")
for r in $(seq $reps); do
  echo "== rep $r $(uptime)"
  for st in $STAGES; do for se in normal easy; do for k in 0 1 2; do
    set -- ${V[$(( (r + k) % 3 ))]}
    echo "$1 $2 $(cd $S/$3 && npx tsx loadone.ts $st $se)"
  done; done; done
done
echo EXIT 0
