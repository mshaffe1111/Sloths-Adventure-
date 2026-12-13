#!/bin/bash
# usage: castAll.sh <worktree> <label> <outdir> <stage ids...>   one castBots run per stage, seeds 1-8, both settings, par 4; rows per stage
wt=$1; label=$2; out=$3; shift 3
mkdir -p $out/rows
cd $wt
echo "# castBots seeds 1-8 at $label ($(git rev-parse --short HEAD)) $(TZ=America/New_York date +'%-I:%M %p ET') stages: $*"
for id in "$@"; do
  echo "## $id"
  timeout 600 npx tsx tools/inspect/castBots.ts --stage $id --seeds 1-8 --par 4 --rows $out/rows/$id.jsonl 2>&1 | grep -vE "^(W1CAP|\s*$)" | grep -E "PASS|^castBots|rror|EXIT" 
  echo "stage-exit ${PIPESTATUS[0]}"
done
echo "# end $(TZ=America/New_York date +'%-I:%M %p ET')"
