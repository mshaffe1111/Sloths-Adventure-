#!/bin/bash
# FRAME TIME of 5-3 beside 4-3 (and 5-2, the witness), in the same minutes, upright then sideways, `rounds` rounds. Nothing else may run beside it.
#   bash reference/qa-reports/DIRECT-53/tools/time53.sh <worktree dir> <out dir> [rounds=2] [stages=4-3,5-3,5-2] [port=5633]
# About 4 minutes a way up a round with three stages. The spots are the harness's own (tools/perf/run.mjs: 8 evenly spaced a stage).
set -u; D=$1; O=$2; N=${3:-2}; ST=${4:-4-3,5-3,5-2}; P=${5:-5633}; H=$(cd "$(dirname "$0")" && pwd); mkdir -p "$O"; cd "$D"
for r in $(seq 1 $N); do for o in port land; do node tools/perf/run.mjs r$r-$o "$D" $P "$O" $ST $o > "$O/r$r-$o.log" 2>&1; done; done
python3 "$H/time53.py" "$O"
