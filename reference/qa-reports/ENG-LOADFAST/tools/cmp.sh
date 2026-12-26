#!/bin/bash
# interleaved fresh-process loads: cmp.sh <reps> <stage> <setting> <worktree>...
S=/tmp/claude-0/s/436324070814/scratchpad; reps=$1; st=$2; se=$3; shift 3
for r in $(seq $reps); do for w in "$@"; do echo "$w $(cd $S/$w && npx tsx loadone.ts $st $se)"; done; done
